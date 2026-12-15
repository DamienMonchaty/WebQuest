<script lang="ts">
	import CodeEditor from './CodeEditor.svelte';
	import Preview from './Preview.svelte';
	import type { Lesson } from '#lib/content/types.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { celebrate } from '#lib/celebrate.ts';
	import { md } from '#lib/md.ts';
	import { downloadIndex } from '#lib/download.ts';

	let { lesson, id, onsuccess }: { lesson: Lesson; id: string; onsuccess?: () => void } = $props();

	// svelte-ignore state_referenced_locally
	const ex = lesson.exercise!;
	// svelte-ignore state_referenced_locally
	const draft = progress.drafts[id];
	let html = $state(draft?.html ?? ex.starterHtml);
	let css = $state(draft?.css ?? ex.starterCss ?? '');
	let tab = $state<'html' | 'css'>(ex.mode);
	let results = $state<(boolean | null)[]>(ex.checks.map(() => null));
	let hintsShown = $state(0);
	let checking = $state(false);
	let showSolution = $state(false);
	let gained = $state(0);
	let preview: Preview;

	const passed = $derived(results.every((r) => r === true));
	const score = $derived(results.filter((r) => r === true).length);
	const xp = $derived(ex.xp ?? 50);

	// Sauvegarde automatique du brouillon
	let saveTimer: ReturnType<typeof setTimeout>;
	$effect(() => {
		const d = { html, css };
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => progress.saveDraft(id, d), 600);
		return () => clearTimeout(saveTimer);
	});

	async function check() {
		checking = true;
		const { doc, win } = await preview.freshDocument();
		results = ex.checks.map((c) => {
			try {
				return c.test({ doc, win, html, css });
			} catch {
				return false;
			}
		});
		checking = false;
		if (results.every((r) => r)) {
			gained = progress.completeLesson(id, xp);
			celebrate('BRAVO !');
			onsuccess?.();
		}
	}

	function hint() {
		if (hintsShown < ex.hints.length) {
			hintsShown++;
			progress.useHint(id);
		}
	}

	function reset() {
		if (!confirm('Tout effacer et recommencer cet exercice ?')) return;
		html = ex.starterHtml;
		css = ex.starterCss ?? '';
		results = ex.checks.map(() => null);
		progress.clearDraft(id);
	}

	function useSolution() {
		progress.useHint(id);
		html = ex.solutionHtml;
		css = ex.solutionCss ?? '';
		showSolution = false;
	}
</script>

<div class="card border-2 border-primary/40 bg-base-100 shadow-lg">
	<div class="card-body gap-4">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h2 class="card-title text-2xl">🎯 Mission</h2>
			<div class="badge badge-lg badge-primary">+{xp} XP</div>
		</div>
		<div class="lesson-text text-lg">{@html md(ex.instructions)}</div>

		<!-- Liste des missions -->
		<ul class="space-y-1.5">
			{#each ex.checks as c, i}
				<li class="flex items-start gap-2">
					<span class="text-lg leading-6">
						{#if results[i] === true}✅{:else if results[i] === false}❌{:else}⬜{/if}
					</span>
					<span class:line-through={results[i] === true} class:opacity-60={results[i] === true}>{c.label}</span>
				</li>
			{/each}
		</ul>

		<div class="grid gap-3 lg:grid-cols-2">
			<div class="flex min-h-[320px] flex-col">
				<div class="flex items-center justify-between rounded-t-box bg-neutral px-2 py-1.5 text-neutral-content">
					<div role="tablist" class="flex gap-1">
						<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'html'} class:btn-ghost={tab !== 'html'} class:text-neutral-content={tab !== 'html'} onclick={() => (tab = 'html')}>📄 index.html</button>
						{#if ex.mode === 'css'}
							<button role="tab" class="btn btn-sm border-none" class:btn-primary={tab === 'css'} class:btn-ghost={tab !== 'css'} class:text-neutral-content={tab !== 'css'} onclick={() => (tab = 'css')}>🎨 style.css</button>
						{/if}
					</div>
					<button class="btn btn-ghost btn-xs text-neutral-content" onclick={reset} title="Recommencer">↺ Recommencer</button>
				</div>
				<div class="flex-1" class:hidden={tab !== 'html'}>
					<CodeEditor bind:value={html} lang="html" minHeight="300px" />
				</div>
				{#if ex.mode === 'css'}
					<div class="flex-1" class:hidden={tab !== 'css'}>
						<CodeEditor bind:value={css} lang="css" minHeight="300px" />
					</div>
				{/if}
			</div>
			<Preview bind:this={preview} {html} {css} title="Ta page" minHeight="300px" />
		</div>

		<div class="flex flex-wrap gap-2">
			<button class="btn btn-primary btn-lg" onclick={check} disabled={checking}>
				{#if checking}<span class="loading loading-spinner"></span>{/if}
				🚀 Vérifier
			</button>
			<button class="btn btn-outline btn-warning" onclick={hint} disabled={hintsShown >= ex.hints.length}>
				💡 Un indice ({ex.hints.length - hintsShown})
			</button>
			<button class="btn btn-ghost" onclick={() => (showSolution = !showSolution)}>👀 Solution</button>
			{#if ex.downloadable}
				<button class="btn btn-secondary sm:ml-auto" onclick={() => downloadIndex(html, css, lesson.title)}>💾 Télécharger index.html</button>
			{/if}
		</div>

		{#each ex.hints.slice(0, hintsShown) as h, i}
			<div class="alert alert-warning animate-pop">
				<span>💡 <strong>Indice {i + 1} :</strong> <code class="whitespace-pre-wrap font-mono">{h}</code></span>
			</div>
		{/each}

		{#if showSolution}
			<div class="alert animate-pop flex-col items-start">
				<p>🤫 Tu es sûr·e ? Essayer par soi-même, c’est comme ça qu’on apprend le mieux ! Utilise d’abord les indices.</p>
				<button class="btn btn-sm btn-neutral" onclick={useSolution}>Oui, montre-moi la solution</button>
			</div>
		{/if}

		{#if results.some((r) => r !== null)}
			{#if passed}
				<div class="alert alert-success animate-pop text-lg">
					<span>🎉 <strong>Mission réussie !</strong> {#if gained}Tu gagnes <strong>+{gained} XP</strong> !{:else}Toujours aussi fort·e 😎{/if}</span>
				</div>
			{:else}
				<div class="alert alert-info animate-pop">
					<span>💪 {score}/{ex.checks.length} missions réussies. Regarde les ❌ et réessaie, tu y es presque !</span>
				</div>
			{/if}
		{/if}
	</div>
</div>
