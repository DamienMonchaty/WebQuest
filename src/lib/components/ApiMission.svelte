<script lang="ts">
	import { onMount } from 'svelte';
	import type { Database } from 'sql.js';
	import CodeEditor from './CodeEditor.svelte';
	import ConsolePanel from './ConsolePanel.svelte';
	import MissionShell from './MissionShell.svelte';
	import type { ApiExercise, ApiCtx } from '#lib/content/types.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { createDb } from '#lib/sql/engine.ts';
	import { ApiServer, PageRunner, type LogLine, type ApiResponse, type PageReport } from '#lib/js/sandbox.ts';
	import { downloadSite } from '#lib/js/export.ts';

	let { ex, id }: { ex: ApiExercise; id: string } = $props();

	// svelte-ignore state_referenced_locally
	const saved = progress.codes[id];
	// svelte-ignore state_referenced_locally
	let routes = $state(saved?.routes ?? ex.starterRoutes);
	// svelte-ignore state_referenced_locally
	let html = $state(saved?.html ?? ex.starterHtml ?? '');
	// svelte-ignore state_referenced_locally
	let js = $state(saved?.js ?? ex.starterJs ?? '');
	// svelte-ignore state_referenced_locally
	let seed = $state(saved?.sql ?? ex.starterSql ?? '');
	// svelte-ignore state_referenced_locally
	let css = $state(saved?.css ?? ex.starterCss ?? '');
	// svelte-ignore state_referenced_locally
	const mode = ex.mode;
	// svelte-ignore state_referenced_locally
	const hasSql = ex.starterSql !== undefined;
	// svelte-ignore state_referenced_locally
	const hasCss = ex.starterCss !== undefined;
	// svelte-ignore state_referenced_locally
	let downloaded = $state(saved?.downloaded === '1');
	type Tab = 'routes' | 'html' | 'js' | 'sql' | 'css';
	let tab = $state<Tab>(mode === 'fullstack' ? (hasSql ? 'html' : 'js') : 'routes');
	let seedError = $state('');
	/** La page + sa feuille de style */
	const pageHtml = () => (hasCss ? `${html}\n<style>\n${css}\n</style>` : html);

	let db: Database | null = null;
	let server: ApiServer | null = null;
	let status = $state<{ ok: boolean; routes: string[]; errors: string[] } | null>(null);
	let serverLogs = $state<LogLine[]>([]);
	let pageLogs = $state<LogLine[]>([]);

	// Testeur d'API
	let method = $state('GET');
	// svelte-ignore state_referenced_locally
	let url = $state(ex.buttons?.[0]?.url ?? '/api/aircraft');
	let response = $state<(ApiResponse & { method: string; url: string }) | null>(null);
	let sending = $state(false);
	let history = $state<{ method: string; url: string; status: number }[]>([]);

	let frame: HTMLIFrameElement | undefined = $state();
	let runner: PageRunner | null = null;

	/** La base : celle de l'élève (database.sql) ou la base aviation */
	async function makeDb() {
		if (!hasSql) return createDb();
		try {
			const d = await createDb(seed);
			seedError = '';
			return d;
		} catch (e) {
			seedError = 'Erreur dans database.sql : ' + (e as Error).message;
			return createDb('');
		}
	}

	async function startServer() {
		if (!server) return;
		const r = await server.start(routes);
		status = { ok: r.errors.length === 0, routes: r.routes, errors: r.errors };
	}

	async function runPage() {
		if (!runner || !server) return;
		pageLogs = [];
		await runner.run({ html: pageHtml(), js, api: server, onLog: (l) => (pageLogs = [...pageLogs, l]) });
	}

	onMount(() => {
		let alive = true;
		(async () => {
			db = await makeDb();
			if (!alive) return;
			server = new ApiServer(db);
			server.onLog = (l) => (serverLogs = [...serverLogs, l]);
			await startServer();
			if (mode === 'fullstack' && frame) {
				runner = new PageRunner(frame);
				runPage();
			}
		})();
		return () => {
			alive = false;
			runner?.stop();
			server?.dispose();
			db?.close();
		};
	});

	// Redémarrage automatique du serveur (et de la page) quand on modifie le code
	let t: ReturnType<typeof setTimeout>;
	let first = true;
	let lastSeed = '';
	$effect(() => {
		const code: Record<string, string> = { routes, html, js, sql: seed, css, downloaded: downloaded ? '1' : '' };
		if (first) {
			first = false;
			return;
		}
		clearTimeout(t);
		t = setTimeout(async () => {
			progress.saveCode(id, code);
			if (hasSql && server && code.sql !== lastSeed) {
				lastSeed = code.sql;
				const old = db;
				db = await makeDb();
				server.db = db;
				old?.close();
			}
			await startServer();
			if (mode === 'fullstack') runPage();
		}, 800);
		return () => clearTimeout(t);
	});

	async function send(m = method, u = url) {
		if (!server) return;
		method = m;
		url = u;
		sending = true;
		const r = await server.request(m, u);
		response = { ...r, method: m, url: u };
		history = [...history, { method: m, url: u, status: r.status }];
		sending = false;
	}

	const statusColor = (s: number) => (s < 300 ? 'badge-success' : s < 500 ? 'badge-warning' : 'badge-error');
	const statusText: Record<number, string> = { 200: 'OK', 201: 'Créé', 400: 'Mauvaise demande', 404: 'Introuvable', 405: 'Méthode refusée', 500: 'Erreur du serveur', 504: 'Pas de réponse' };

	async function verify() {
		const fresh = hasSql ? await createDb(seed) : await createDb();
		const srv = new ApiServer(fresh);
		const hidden = document.createElement('iframe');
		hidden.style.display = 'none';
		try {
			const started = await srv.start(routes);
			let page: ApiCtx['page'];
			if (mode === 'fullstack') {
				document.body.appendChild(hidden);
				const r = new PageRunner(hidden);
				const report: PageReport = await r.run({ html: pageHtml(), js, api: srv });
				r.stop();
				page = { report, doc: new DOMParser().parseFromString(`<body>${report.html}</body>`, 'text/html') };
			}
			const ctx: ApiCtx = {
				request: (m, u, b) => srv.request(m, u, b),
				db: fresh,
				routes: started.routes,
				code: routes,
				history,
				page,
				html,
				js,
				downloaded
			};
			const results: boolean[] = [];
			for (const c of ex.checks) {
				try {
					results.push(!!(await c.test(ctx)));
				} catch {
					results.push(false);
				}
			}
			return results;
		} finally {
			srv.dispose();
			hidden.remove();
			fresh.close();
		}
	}
</script>

<MissionShell
	{id}
	instructions={ex.instructions}
	labels={ex.checks.map((c) => c.label)}
	hints={ex.hints}
	xp={ex.xp ?? 50}
	{verify}
	onsolution={() => {
		routes = ex.solutionRoutes;
		if (ex.solutionHtml !== undefined) html = ex.solutionHtml;
		if (ex.starterSql !== undefined) seed = ex.solutionSql ?? ex.starterSql;
		if (ex.solutionJs !== undefined) js = ex.solutionJs;
	}}
	onreset={() => {
		routes = ex.starterRoutes;
		html = ex.starterHtml ?? '';
		js = ex.starterJs ?? '';
		seed = ex.starterSql ?? '';
		css = ex.starterCss ?? '';
		downloaded = false;
		history = [];
		response = null;
		progress.clearCode(id);
	}}
>
	{#snippet editor()}
		<div class="grid gap-3 lg:grid-cols-2">
			<!-- Le code -->
			<div class="flex min-h-[300px] flex-col">
				<div class="flex items-center justify-between rounded-t-box bg-neutral px-2 py-1.5 text-neutral-content">
					<div role="tablist" class="flex flex-wrap gap-1">
						{#if hasSql}
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'html'} class:btn-ghost={tab !== 'html'} class:text-neutral-content={tab !== 'html'} onclick={() => (tab = 'html')}>📄 index.html</button>
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'css'} class:btn-ghost={tab !== 'css'} class:text-neutral-content={tab !== 'css'} onclick={() => (tab = 'css')}>🎨 style.css</button>
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'js'} class:btn-ghost={tab !== 'js'} class:text-neutral-content={tab !== 'js'} onclick={() => (tab = 'js')}>⚡ script.js</button>
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'sql'} class:btn-ghost={tab !== 'sql'} class:text-neutral-content={tab !== 'sql'} onclick={() => (tab = 'sql')}>🗄️ database.sql</button>
						{:else if mode === 'fullstack'}
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'js'} class:btn-ghost={tab !== 'js'} class:text-neutral-content={tab !== 'js'} onclick={() => (tab = 'js')}>⚡ script.js</button>
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'html'} class:btn-ghost={tab !== 'html'} class:text-neutral-content={tab !== 'html'} onclick={() => (tab = 'html')}>📄 index.html</button>
						{/if}
						<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'routes'} class:btn-ghost={tab !== 'routes'} class:text-neutral-content={tab !== 'routes'} onclick={() => (tab = 'routes')}>🛰️ server.js</button>
					</div>
					{#if status}
						<span class="badge badge-sm {status.ok ? 'badge-success' : 'badge-error'}">{status.ok ? '● serveur en marche' : '● erreur'}</span>
					{/if}
				</div>
				<div class="flex-1" class:hidden={tab !== 'routes'}>
					<CodeEditor bind:value={routes} lang="js" minHeight="280px" readonly={mode === 'tester'} />
				</div>
				{#if mode === 'fullstack'}
					<div class="flex-1" class:hidden={tab !== 'js'}><CodeEditor bind:value={js} lang="js" minHeight="280px" /></div>
					<div class="flex-1" class:hidden={tab !== 'html'}><CodeEditor bind:value={html} lang="html" minHeight="280px" /></div>
				{/if}
				{#if hasCss}
					<div class="flex-1" class:hidden={tab !== 'css'}><CodeEditor bind:value={css} lang="css" minHeight="280px" /></div>
				{/if}
				{#if hasSql}
					<div class="flex-1" class:hidden={tab !== 'sql'}><CodeEditor bind:value={seed} lang="sql" minHeight="280px" /></div>
				{/if}
				{#if seedError}<div class="alert alert-error mt-2 text-sm"><span>❌ {seedError}</span></div>{/if}
				{#if status && !status.ok}
					{#each status.errors as e}<div class="alert alert-error mt-2 text-sm"><span>❌ {e}</span></div>{/each}
				{:else if status && mode !== 'fullstack'}
					<p class="mt-2 text-xs opacity-70">Routes disponibles : {#each status.routes as r}<code class="badge badge-ghost badge-sm mx-0.5 font-mono">{r}</code>{:else}aucune pour l’instant{/each}</p>
				{/if}
			</div>

			<!-- À droite : testeur d'API ou aperçu de la page -->
			{#if mode === 'fullstack'}
				<div class="flex flex-col gap-2">
					<div class="flex flex-1 flex-col overflow-hidden rounded-box border border-base-300 bg-white">
						<div class="flex items-center gap-1.5 border-b border-base-300 bg-base-200 px-3 py-1.5">
							<span class="size-3 rounded-full bg-error/70"></span><span class="size-3 rounded-full bg-warning/70"></span><span class="size-3 rounded-full bg-success/70"></span>
							<span class="ml-2 text-xs font-bold text-base-content/60">Ta page</span>
							<button class="btn btn-ghost btn-xs ml-auto" onclick={runPage}>↻ Recharger</button>
						</div>
						<iframe bind:this={frame} title="Ta page" class="min-h-56 w-full flex-1 bg-white"></iframe>
					</div>
					<ConsolePanel logs={[...serverLogs, ...pageLogs]} onclear={() => { serverLogs = []; pageLogs = []; }} />
				</div>
			{:else}
				<div class="flex flex-col gap-2 rounded-box border border-base-300 bg-base-200 p-3">
					<div class="font-bold">🧪 Testeur d’API</div>
					{#if ex.buttons?.length}
						<div class="flex flex-wrap gap-2">
							{#each ex.buttons as b}
								<button class="btn btn-sm btn-secondary font-mono normal-case" onclick={() => send(b.method, b.url)} disabled={sending}>{b.method} {b.url}</button>
							{/each}
						</div>
						<div class="text-xs opacity-60">… ou tape ta propre adresse :</div>
					{/if}
					<form class="join w-full" onsubmit={(e) => { e.preventDefault(); send(); }}>
						<select class="select select-bordered join-item select-sm w-24 font-mono" bind:value={method}>
							<option>GET</option><option>POST</option><option>DELETE</option>
						</select>
						<input class="input input-bordered join-item input-sm w-full font-mono" bind:value={url} aria-label="Adresse" />
						<button class="btn btn-primary join-item btn-sm" disabled={sending}>Envoyer</button>
					</form>
					{#if response}
						<div class="animate-pop rounded-box bg-base-100 p-2">
							<div class="mb-1 flex items-center gap-2 text-sm">
								<span class="font-mono">{response.method} {response.url}</span>
								<span class="badge {statusColor(response.status)}">{response.status} {statusText[response.status] ?? ''}</span>
								<span class="ml-auto text-xs opacity-60">{response.ms} ms</span>
							</div>
							<pre class="max-h-64 overflow-auto rounded bg-[#1e1f29] p-2 font-mono text-xs text-[#e6e6f0]">{JSON.stringify(response.body, null, 2)}</pre>
						</div>
					{:else}
						<p class="text-sm opacity-60">Clique sur une requête pour voir la réponse du serveur 👆</p>
					{/if}
					{#if serverLogs.length}<ConsolePanel logs={serverLogs} title="Console du serveur" onclear={() => (serverLogs = [])} />{/if}
				</div>
			{/if}
		</div>
	{/snippet}
	{#snippet tools()}
		{#if ex.exportable}
			<button
				class="btn btn-secondary"
				onclick={() => {
					downloadSite({ routes, html, js, css: hasCss ? css : undefined, seed: hasSql ? seed : undefined, title: 'Mon site' });
					downloaded = true;
				}}>💾 Télécharger mon site complet</button
			>
		{/if}
	{/snippet}
</MissionShell>
