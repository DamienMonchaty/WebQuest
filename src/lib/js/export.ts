import { AVIATION_SEED } from '../sql/seed.ts';

const SQLJS = 'https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/';

/**
 * Fabrique un index.html autonome : la page de l'élève + SQLite (chargé depuis un CDN)
 * + la base aviation + ses routes d'API. Publié sur GitHub Pages, il marche pour de vrai.
 * (Chaque visiteur a sa propre copie de la base : les ajouts restent dans son navigateur.)
 */
export function buildSite(opts: { routes: string; html: string; js: string; css?: string; seed?: string; title?: string }) {
	const esc = (code: string) => code.replace(/<\/script/gi, '<\\/script');
	return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${opts.title ?? 'Mon site'}</title>
<!-- SQLite qui tourne dans le navigateur -->
<script src="${SQLJS}sql-wasm.js"></script>
<script>
// ===== Mini serveur d'API qui tourne dans la page (fait avec WebQuest) =====
(function () {
  var SEED = ${JSON.stringify(opts.seed ?? AVIATION_SEED)};
  // Les ajouts des visiteurs sont gardés dans leur navigateur (la clé change si la base de départ change)
  var KEY = 'site-db-' + SEED.length + '-' + SEED.split('').reduce(function (h, c) { return (h * 31 + c.charCodeAt(0)) | 0; }, 0);
  function save(d) {
    try {
      var bytes = d.export(), bin = '';
      for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      localStorage.setItem(KEY, btoa(bin));
    } catch (e) {}
  }
  var base = initSqlJs({ locateFile: function (f) { return '${SQLJS}' + f; } }).then(function (SQL) {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved) return new SQL.Database(Uint8Array.from(atob(saved), function (c) { return c.charCodeAt(0); }));
    } catch (e) {}
    var d = new SQL.Database(); d.exec(SEED); return d;
  });
  function rows(d, sql, params) {
    var st = d.prepare(sql); st.bind(params || []); var out = [];
    while (st.step()) out.push(st.getAsObject()); st.free(); return out;
  }
  window.db = {
    all: function (sql, p) { return base.then(function (d) { return rows(d, sql, p); }); },
    get: function (sql, p) { return base.then(function (d) { return rows(d, sql, p)[0] || null; }); },
    run: function (sql, p) { return base.then(function (d) { d.run(sql, p || []); var out = { changes: d.getRowsModified(), lastId: rows(d, 'SELECT last_insert_rowid() AS id')[0].id }; save(d); return out; }); }
  };
  var routes = [];
  function add(method) {
    return function (path, handler) {
      var keys = [];
      var src = path.replace(/\\/+$/, '').replace(/:(\\w+)/g, function (_, k) { keys.push(k); return '([^/]+)'; });
      routes.push({ method: method, re: new RegExp('^' + src + '/?$'), keys: keys, handler: handler });
    };
  }
  window.app = { get: add('GET'), post: add('POST'), put: add('PUT'), delete: add('DELETE') };
  var realFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : input.url;
    var u = new URL(url, location.href);
    var path = u.pathname.replace(/^.*?(\\/api(\\/|$))/, '$1').replace(/\\/+$/, '');
    if (!/^\\/api(\\/|$)/.test(path)) return realFetch.apply(this, arguments);
    init = init || {};
    var method = (init.method || 'GET').toUpperCase();
    var body = {}; try { body = init.body ? JSON.parse(init.body) : {}; } catch (e) {}
    return new Promise(function (resolve) {
      function send(status, data) { resolve(new Response(JSON.stringify(data), { status: status, headers: { 'Content-Type': 'application/json' } })); }
      for (var i = 0; i < routes.length; i++) {
        var r = routes[i], m = r.re.exec(path);
        if (!m || r.method !== method) continue;
        var params = {}; r.keys.forEach(function (k, j) { params[k] = decodeURIComponent(m[j + 1]); });
        var code = 200;
        var res = { status: function (c) { code = c; return res; }, json: function (d) { send(code, d); return res; } };
        Promise.resolve().then(function () { return r.handler({ params: params, body: body, query: Object.fromEntries(u.searchParams) }, res); })
          .catch(function (e) { send(500, { erreur: String(e && e.message || e) }); });
        return;
      }
      send(404, { erreur: 'Route introuvable : ' + method + ' ' + path });
    });
  };
})();
</script>
<!-- ===== Mes routes d'API (server.js) ===== -->
<script>
${esc(opts.routes)}
</script>
</head>
${opts.css ? `<style>\n${opts.css}\n</style>\n` : ''}<body>
${opts.html}
<!-- ===== Le JavaScript de ma page (script.js) ===== -->
<script>
${esc(opts.js)}
</script>
</body>
</html>
`;
}

export function downloadSite(opts: Parameters<typeof buildSite>[0]) {
	const a = document.createElement('a');
	a.href = URL.createObjectURL(new Blob([buildSite(opts)], { type: 'text/html' }));
	a.download = 'index.html';
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
