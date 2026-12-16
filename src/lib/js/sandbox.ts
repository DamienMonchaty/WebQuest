import type { Database, SqlValue } from 'sql.js';
import { all, run, friendlyError } from '../sql/engine.ts';
import { guardLoops, LOOP_RUNTIME } from './loopGuard.ts';

/**
 * Exécution du JavaScript de l'élève dans une iframe isolée :
 * sandbox="allow-scripts" SANS allow-same-origin → le code ne peut pas toucher l'application.
 * On communique uniquement par messages (postMessage).
 */

export type LogLine = { level: 'log' | 'info' | 'warn' | 'error'; text: string };

export type PageReport = {
	logs: LogLine[];
	errors: string[];
	/** Contenu de <body> à la fin de l'exécution */
	html: string;
	/** Valeurs renvoyées par le code de test (__wqTest) */
	tests: Record<string, { value?: unknown; error?: string }>;
	/** Appels fetch vers /api faits par la page */
	fetches: { method: string; url: string; status: number }[];
};

export type ApiResponse = { status: number; body: unknown; ms: number };

const BASE_STYLE = `<style>body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;margin:12px;line-height:1.4}img{max-width:100%}</style>`;

const newToken = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

/** Console, erreurs, alert() : tout est renvoyé à l'application */
const consoleBridge = (token: string) => `
var __T=${JSON.stringify(token)};
function __send(m){ m.__wq=__T; parent.postMessage(m,'*'); }
function __fmt(v){
  if(typeof v==='string') return v;
  if(v===undefined) return 'undefined';
  if(typeof v==='function') return 'ƒ '+(v.name||'fonction')+'()';
  if(v instanceof Error) return v.name+': '+v.message;
  if(typeof Node!=='undefined' && v instanceof Node) return '<'+String(v.nodeName).toLowerCase()+'>';
  try{ var s=JSON.stringify(v,null,2); return s===undefined?String(v):s; }catch(e){ return String(v); }
}
['log','info','warn','error'].forEach(function(l){
  var o=console[l];
  console[l]=function(){ var a=[].slice.call(arguments); __send({type:'log',level:l,text:a.map(__fmt).join(' ')}); try{o.apply(console,a)}catch(e){} };
});
window.alert=function(m){ __send({type:'log',level:'info',text:'🔔 alert : '+__fmt(m)}); };
window.prompt=function(m){ __send({type:'log',level:'warn',text:'prompt() ne marche pas ici, utilise un <input> !'}); return ''; };
window.addEventListener('error',function(e){ __send({type:'error',message:e.message,line:e.lineno}); });
window.addEventListener('unhandledrejection',function(e){ var r=e.reason; __send({type:'error',message:(r&&r.message)||String(r)}); });
`;

/** Remplace fetch('/api/...') par un appel au serveur de l'élève */
const pageBridge = `
window.__wqTest=function(name,fn){
  try{ var v=fn(); __send({type:'test',name:name,value:JSON.parse(JSON.stringify(v===undefined?null:v))}); }
  catch(e){ __send({type:'test',name:name,error:e.message}); }
};
var __pending=0,__last=Date.now(),__seq=0,__waits={},__realFetch=window.fetch;
window.fetch=function(input,init){
  var url=typeof input==='string'?input:(input&&input.url)||'';
  var path=url.replace(/^https?:\\/\\/[^/]+/,'');
  if(!/^\\/?api(\\/|\\?|$)/.test(path)) return __realFetch.apply(this,arguments);
  init=init||{}; var id=++__seq; __pending++; __last=Date.now();
  var body=init.body; if(typeof body==='string'){ try{ body=JSON.parse(body); }catch(e){} }
  return new Promise(function(res){
    __waits[id]=res;
    __send({type:'fetch',id:id,method:String(init.method||'GET').toUpperCase(),url:path.charAt(0)==='/'?path:'/'+path,body:body});
  });
};
window.addEventListener('message',function(e){
  var m=e.data; if(!m||m.__wq!==__T||m.type!=='fetch-response') return;
  var r=__waits[m.id]; if(!r) return; delete __waits[m.id]; __pending--; __last=Date.now();
  var st=m.status||503;
  r(new Response(st===204?null:JSON.stringify(m.body),{status:st,headers:{'Content-Type':'application/json'}}));
});
window.addEventListener('load',function(){
  var start=Date.now();
  (function tick(){
    var now=Date.now();
    if((__pending===0&&now-__last>250&&now-start>150)||now-start>4000){ __send({type:'done',html:document.body?document.body.innerHTML:''}); }
    else setTimeout(tick,60);
  })();
});
`;

/** Les lignes avant le code de l'élève, pour donner le bon numéro de ligne dans les erreurs */
/** Empêche le code de l'élève de fermer la balise <script> par accident */
const safe = (code: string) => code.replace(/<\/script/gi, '<\\/script');

const lineOf = (doc: string, marker: string) => doc.slice(0, doc.indexOf(marker)).split('\n').length;

function errorText(message: string, line: number | undefined, offset: number, what: string) {
	const l = line && line >= offset ? line - offset + 1 : undefined;
	const msg = message
		.replace(/^Uncaught /, '')
		.replace(/(\w+) is not defined/, '« $1 » n’existe pas (faute de frappe ? variable pas encore créée ?)')
		.replace(/Unexpected token/, 'Symbole inattendu')
		.replace(/Unexpected end of input/, 'Fin du code inattendue : il manque sans doute une accolade } ou une parenthèse )')
		.replace(/Cannot read properties of (null|undefined) \(reading '(.+?)'\)/, 'Impossible de lire « $2 » : l’élément vaut $1 (le querySelector n’a peut-être rien trouvé)')
		.replace(/Assignment to constant variable\./, 'On ne peut pas changer une variable « const ». Utilise « let » si elle doit changer.')
		.replace(/(\S+) is not a function/, '« $1 » n’est pas une fonction')
		.replace(/(\S+) is not iterable/, '« $1 » n’est pas une liste : l’API a sans doute renvoyé une erreur (vérifie l’adresse dans le fetch)');
	return l ? `${what} ligne ${l} : ${msg}` : msg;
}

/** Fabrique le document de la page (HTML + JS de l'élève + éventuel code de test) */
function buildPage(token: string, html: string, js: string, test = '') {
	const MARK = '/*__WQ_USER_CODE__*/';
	const doc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${BASE_STYLE}<script>${consoleBridge(token)}${pageBridge}</script></head><body>
${html}
<script>${LOOP_RUNTIME}</script>
<script>${MARK}
${safe(guardLoops(js))}
</script>
<script>${safe(test)}</script>
</body></html>`;
	return { doc, offset: lineOf(doc, MARK) + 1 };
}

/** Lance la page de l'élève dans une iframe et attend la fin de l'exécution */
export class PageRunner {
	private token = '';
	private listener?: (e: MessageEvent) => void;
	constructor(private iframe: HTMLIFrameElement) {
		// allow-forms : sinon le navigateur bloque les formulaires avant même l'événement « submit »
		iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
	}

	run(opts: { html: string; js: string; test?: string; api?: ApiServer | null; onLog?: (l: LogLine) => void }): Promise<PageReport> {
		this.stop();
		const token = (this.token = newToken());
		const { doc, offset } = buildPage(token, opts.html, opts.js, opts.test);
		const report: PageReport = { logs: [], errors: [], html: '', tests: {}, fetches: [] };
		return new Promise((resolve) => {
			const finish = () => {
				clearTimeout(timeout);
				resolve(report);
			};
			const timeout = setTimeout(finish, 6000);
			this.listener = async (e: MessageEvent) => {
				const m = e.data;
				if (!m || m.__wq !== token || e.source !== this.iframe.contentWindow) return;
				if (m.type === 'log') {
					const l = { level: m.level, text: String(m.text) } as LogLine;
					report.logs.push(l);
					opts.onLog?.(l);
				} else if (m.type === 'error') {
					const t = errorText(String(m.message), m.line, offset, 'Erreur');
					report.errors.push(t);
					opts.onLog?.({ level: 'error', text: '❌ ' + t });
				} else if (m.type === 'test') {
					report.tests[m.name] = { value: m.value, error: m.error };
				} else if (m.type === 'fetch') {
					const r = opts.api
						? await opts.api.request(m.method, m.url, m.body)
						: { status: 503, body: { erreur: 'Pas de serveur d’API dans cette leçon' }, ms: 0 };
					report.fetches.push({ method: m.method, url: m.url, status: r.status });
					opts.onLog?.({ level: 'info', text: `🌐 fetch ${m.method} ${m.url} → ${r.status}` });
					this.iframe.contentWindow?.postMessage({ __wq: token, type: 'fetch-response', id: m.id, status: r.status, body: r.body }, '*');
				} else if (m.type === 'done') {
					report.html = String(m.html ?? '');
					finish();
				}
			};
			window.addEventListener('message', this.listener);
			this.iframe.srcdoc = doc;
		});
	}

	stop() {
		if (this.listener) window.removeEventListener('message', this.listener);
		this.listener = undefined;
	}
}

/** Le code qui fait tourner les routes de l'élève (façon Express) */
const serverRuntime = `
var __routes=[],__dbSeq=0,__dbWait={};
function __compile(path){
  var keys=[];
  var src=String(path).replace(/\\/+$/,'').replace(/[.*+?^\${}()|[\\]\\\\]/g,'\\\\$&').replace(/:(\\w+)/g,function(_,k){ keys.push(k); return '([^/]+)'; });
  return {re:new RegExp('^'+src+'/?$'),keys:keys};
}
function __add(method){
  return function(path,handler){
    if(typeof path!=='string'||typeof handler!=='function') throw new Error('app.'+method.toLowerCase()+'(chemin, fonction) : il faut un chemin entre guillemets et une fonction');
    __routes.push({method:method,path:path,handler:handler,c:__compile(path)});
  };
}
var app={get:__add('GET'),post:__add('POST'),put:__add('PUT'),patch:__add('PATCH'),delete:__add('DELETE')};
function __rpc(op,sql,params){
  if(typeof sql!=='string') return Promise.reject(new Error('db.'+op+'() : la requête SQL doit être un texte entre guillemets'));
  if(params===undefined) params=[]; if(!Array.isArray(params)) params=[params];
  return new Promise(function(res,rej){ var id=++__dbSeq; __dbWait[id]={res:res,rej:rej}; __send({type:'db',id:id,op:op,sql:sql,params:params}); });
}
var db={all:function(s,p){return __rpc('all',s,p)},get:function(s,p){return __rpc('get',s,p)},run:function(s,p){return __rpc('run',s,p)}};
function __reply(id,status,body){
  var b=body; try{ b=JSON.parse(JSON.stringify(body===undefined?null:body)); }catch(e){ b=String(body); }
  __send({type:'response',id:id,status:status,body:b});
}
async function __handle(m){
  var u=new URL(m.url,'http://api.local'); var path=u.pathname.replace(/\\/+$/,'')||'/';
  var found=null,params={},wrongMethod=false;
  for(var i=0;i<__routes.length;i++){
    var r=__routes[i]; var mm=r.c.re.exec(path); if(!mm) continue;
    if(r.method!==m.method){ wrongMethod=true; continue; }
    found=r; r.c.keys.forEach(function(k,j){ params[k]=decodeURIComponent(mm[j+1]); }); break;
  }
  if(!found) return __reply(m.id,wrongMethod?405:404,{erreur:wrongMethod?('Cette route existe, mais pas avec la méthode '+m.method):('Route introuvable : '+m.method+' '+path)});
  var done=false;
  var req={method:m.method,path:path,url:m.url,params:params,query:Object.fromEntries(u.searchParams),body:m.body==null?{}:m.body};
  var res={statusCode:200,
    status:function(c){ this.statusCode=c; return this; },
    json:function(d){ fin(this.statusCode,d); return this; },
    send:function(d){ fin(this.statusCode,d); return this; },
    sendStatus:function(c){ fin(c,null); return this; }};
  function fin(s,b){ if(done) return; done=true; __reply(m.id,s,b); }
  try{
    await found.handler(req,res);
    setTimeout(function(){ if(!done) fin(500,{erreur:"Ta route n'a rien renvoyé. As-tu oublié res.json(...) ?"}); },1500);
  }catch(err){ if(!done) fin(500,{erreur:'Erreur dans ta route : '+((err&&err.message)||err)}); }
}
window.addEventListener('message',function(e){
  var m=e.data; if(!m||m.__wq!==__T) return;
  if(m.type==='db-result'){ var w=__dbWait[m.id]; if(!w) return; delete __dbWait[m.id]; if(m.error) w.rej(new Error(m.error)); else w.res(m.result); }
  else if(m.type==='request'){ __handle(m); }
});
`;

const toSql = (v: unknown): SqlValue => {
	if (v === undefined || v === null) return null;
	if (typeof v === 'boolean') return v ? 1 : 0;
	if (typeof v === 'number' || typeof v === 'string') return v;
	return JSON.stringify(v);
};

/** Le serveur d'API de l'élève : ses routes tournent dans une iframe cachée, la base est en SQLite */
export class ApiServer {
	private iframe: HTMLIFrameElement;
	private token = newToken();
	private seq = 0;
	private waits = new Map<number, (r: ApiResponse) => void>();
	private listener: (e: MessageEvent) => void;
	routes: string[] = [];
	errors: string[] = [];
	onLog?: (l: LogLine) => void;

	constructor(public db: Database) {
		this.iframe = document.createElement('iframe');
		this.iframe.setAttribute('sandbox', 'allow-scripts');
		this.iframe.setAttribute('aria-hidden', 'true');
		this.iframe.style.display = 'none';
		this.listener = (e) => this.onMessage(e);
		window.addEventListener('message', this.listener);
	}

	private offset = 0;

	/** Démarre (ou redémarre) le serveur avec le code des routes */
	start(code: string): Promise<{ routes: string[]; errors: string[] }> {
		this.token = newToken();
		this.routes = [];
		this.errors = [];
		const MARK = '/*__WQ_ROUTES__*/';
		const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>
<script>${consoleBridge(this.token)}${serverRuntime}</script>
<script>${LOOP_RUNTIME}</script>
<script>${MARK}
${safe(guardLoops(code))}
</script>
<script>__send({type:'ready',routes:__routes.map(function(r){return r.method+' '+r.path;})});</script>
</body></html>`;
		this.offset = lineOf(doc, MARK) + 1;
		return new Promise((resolve) => {
			const t = setTimeout(() => resolve({ routes: this.routes, errors: this.errors }), 3000);
			this.readyCb = () => {
				clearTimeout(t);
				resolve({ routes: this.routes, errors: this.errors });
			};
			if (!this.iframe.isConnected) document.body.appendChild(this.iframe);
			this.iframe.srcdoc = doc;
		});
	}
	private readyCb?: () => void;

	request(method: string, url: string, body?: unknown): Promise<ApiResponse> {
		const id = ++this.seq;
		const t0 = performance.now();
		return new Promise((resolve) => {
			const timer = setTimeout(() => {
				this.waits.delete(id);
				resolve({ status: 504, body: { erreur: 'Le serveur ne répond pas (boucle infinie ? route bloquée ?)' }, ms: 3000 });
			}, 3000);
			this.waits.set(id, (r) => {
				clearTimeout(timer);
				resolve({ ...r, ms: Math.round(performance.now() - t0) });
			});
			this.iframe.contentWindow?.postMessage({ __wq: this.token, type: 'request', id, method: method.toUpperCase(), url, body: body ?? null }, '*');
		});
	}

	private onMessage(e: MessageEvent) {
		const m = e.data;
		if (!m || m.__wq !== this.token || e.source !== this.iframe.contentWindow) return;
		if (m.type === 'ready') {
			this.routes = (m.routes ?? []).map(String);
			this.readyCb?.();
		} else if (m.type === 'response') {
			this.waits.get(m.id)?.({ status: m.status, body: m.body, ms: 0 });
			this.waits.delete(m.id);
		} else if (m.type === 'db') {
			let result: unknown = null;
			let error: string | undefined;
			try {
				const params = Array.isArray(m.params) ? m.params.map(toSql) : [];
				if (m.op === 'all') result = all(this.db, m.sql, params);
				else if (m.op === 'get') result = all(this.db, m.sql, params)[0] ?? null;
				else result = run(this.db, m.sql, params);
			} catch (err) {
				error = friendlyError((err as Error).message);
				this.onLog?.({ level: 'error', text: '🗄️ SQL : ' + error });
			}
			this.iframe.contentWindow?.postMessage({ __wq: this.token, type: 'db-result', id: m.id, result, error }, '*');
		} else if (m.type === 'log') {
			this.onLog?.({ level: m.level, text: String(m.text) });
		} else if (m.type === 'error') {
			const t = errorText(String(m.message), m.line, this.offset, 'Erreur dans tes routes,');
			this.errors.push(t);
			this.onLog?.({ level: 'error', text: '❌ ' + t });
		}
	}

	dispose() {
		window.removeEventListener('message', this.listener);
		this.iframe.remove();
	}
}
