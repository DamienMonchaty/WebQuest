<script lang="ts">
	import { onMount } from 'svelte';
	import type { Database } from 'sql.js';
	import CodeEditor from './CodeEditor.svelte';
	import SqlTable from './SqlTable.svelte';
	import MissionShell from './MissionShell.svelte';
	import type { SqlExercise, SqlCtx } from '#lib/content/types.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { createDb, runSql, all, sameResult, type RunOutput } from '#lib/sql/engine.ts';

	let { ex, id }: { ex: SqlExercise; id: string } = $props();

	// svelte-ignore state_referenced_locally
	let code = $state(progress.codes[id]?.sql ?? ex.starter);
	let db: Database | null = null;
	let out = $state<RunOutput | null>(null);
	let ready = $state(false);
	let loadError = $state('');
	let schema = $state<{ name: string; columns: string[]; count: number }[]>([]);

	function refreshSchema() {
		if (!db) return;
		schema = all(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map((t) => {
			const name = String(t.name);
			return {
				name,
				columns: all(db!, `PRAGMA table_info("${name}")`).map((c) => String(c.name)),
				count: Number(all(db!, `SELECT COUNT(*) AS n FROM "${name}"`)[0].n)
			};
		});
	}

	async function resetDb() {
		db?.close();
		db = await createDb();
		out = null;
		refreshSchema();
	}

	onMount(() => {
		resetDb()
			.then(() => (ready = true))
			.catch((e) => (loadError = 'Impossible de charger SQLite : ' + (e as Error).message));
		return () => db?.close();
	});

	let t: ReturnType<typeof setTimeout>;
	$effect(() => {
		const sql = code;
		clearTimeout(t);
		t = setTimeout(() => progress.saveCode(id, { sql }), 600);
		return () => clearTimeout(t);
	});

	function execute() {
		if (!db) return;
		out = runSql(db, code);
		refreshSchema();
	}

	function peek(table: string) {
		if (!db) return;
		out = runSql(db, `SELECT * FROM ${table};`);
	}

	/** Vérification : base neuve + code de l'élève exécuté une fois */
	async function verify() {
		const fresh = await createDb();
		const ref = await createDb();
		try {
			const res = runSql(fresh, code);
			const last = res.results.at(-1);
			const ctx: SqlCtx = {
				db: fresh,
				sql: code,
				out: res,
				last,
				expect: (q, ordered = false) => {
					const r = runSql(ref, q);
					return !res.error && sameResult(last, r.results.at(-1), ordered);
				},
				rows: (q) => {
					try {
						return all(fresh, q);
					} catch {
						return [];
					}
				},
				count: (table) => {
					try {
						return Number(all(fresh, `SELECT COUNT(*) AS n FROM "${table}"`)[0].n);
					} catch {
						return -1;
					}
				},
				tableExists: (table) => all(fresh, "SELECT name FROM sqlite_master WHERE type='table' AND name = ?", [table]).length > 0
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
			fresh.close();
			ref.close();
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
		code = ex.solution;
		out = null;
	}}
	onreset={() => {
		code = ex.starter;
		progress.clearCode(id);
		resetDb();
	}}
>
	{#snippet editor()}
		<div class="grid gap-3 lg:grid-cols-[1fr_16rem]">
			<div class="flex flex-col">
				<div class="flex items-center justify-between rounded-t-box bg-neutral px-2 py-1.5 text-neutral-content">
					<span class="px-2 text-sm font-bold">🗄️ requete.sql</span>
					<span class="text-xs opacity-70">Ctrl + Entrée pour exécuter</span>
				</div>
				<CodeEditor bind:value={code} lang="sql" minHeight="180px" onrun={execute} />
				<div class="mt-2 flex flex-wrap gap-2">
					<button class="btn btn-secondary" onclick={execute} disabled={!ready}>▶ Exécuter</button>
					<button class="btn btn-ghost btn-sm self-center" onclick={resetDb} disabled={!ready} title="Remet les données de départ">♻️ Réinitialiser la base</button>
				</div>
			</div>
			<aside class="rounded-box border border-base-300 bg-base-200 p-3 text-sm">
				<div class="mb-2 font-bold">📚 Les tables</div>
				{#if loadError}
					<p class="text-error">{loadError}</p>
				{:else if !ready}
					<span class="loading loading-dots loading-sm"></span>
				{/if}
				{#each schema as t}
					<div class="mb-3">
						<button class="link link-primary font-mono font-bold" onclick={() => peek(t.name)} title="Voir les données">{t.name}</button>
						<span class="opacity-60">({t.count} lignes)</span>
						<div class="mt-0.5 flex flex-wrap gap-1">
							{#each t.columns as c}<span class="badge badge-ghost badge-sm font-mono">{c}</span>{/each}
						</div>
					</div>
				{/each}
			</aside>
		</div>

		{#if out}
			<div class="space-y-2">
				{#if out.error}
					<div class="alert alert-error"><span>❌ {out.error}</span></div>
				{:else}
					{#each out.results as r}<SqlTable result={r} />{/each}
					{#if out.results.length === 0}
						<div class="alert alert-success"><span>✅ Requête exécutée. {out.changes} ligne{out.changes > 1 ? 's' : ''} modifiée{out.changes > 1 ? 's' : ''}.</span></div>
					{/if}
				{/if}
			</div>
		{/if}
		<p class="text-xs opacity-60">ℹ️ Pour vérifier, je repars d’une base toute neuve et j’exécute ton code une seule fois.</p>
	{/snippet}
</MissionShell>
