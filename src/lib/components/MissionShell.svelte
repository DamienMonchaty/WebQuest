<script lang="ts">
	import type { Snippet } from 'svelte';
	import { progress } from '#lib/progress.svelte.ts';
	import { celebrate } from '#lib/celebrate.ts';
	import { md } from '#lib/md.ts';

	/**
	 * Cadre commun des missions SQL / JavaScript / API :
	 * consigne, liste des missions ✅/❌, vérification, indices, solution, XP.
	 */
	let {
		id,
		instructions,
		labels,
		hints,
		xp = 50,
		verify,
		onsolution,
		onreset,
		editor,
		tools
	}: {
		id: string;
		instructions: string;
		labels: string[];
		hints: string[];
		xp?: number;
		/** Lance les vérifications, renvoie un booléen par mission */
		verify: () => Promise<boolean[]>;
		onsolution: () => void;
		onreset: () => void;
		editor: Snippet;
		tools?: Snippet;
	} = $props();

	// svelte-ignore state_referenced_locally
	let results = $state<(boolean | null)[]>(labels.map(() => null));
	let hintsShown = $state(0);
	let checking = $state(false);
	let showSolution = $state(false);
	let gained = $state(0);
	let failure = $state('');
	const passed = $derived(results.every((r) => r === true));
	const score = $derived(results.filter((r) => r === true).length);

	async function check() {
		checking = true;
		failure = '';
		try {
			results = await verify();
		} catch (e) {
			results = labels.map(() => false);
			failure = (e as Error).message;
		}
		checking = false;
		if (results.every((r) => r)) {
			gained = progress.completeLesson(id, xp);
			celebrate('BRAVO !');
		}
	}

	function hint() {
		if (hintsShown < hints.length) {
			hintsShown++;
			progress.useHint(id);
		}
	}

	function reset() {
		if (!confirm('Tout effacer et recommencer cette mission ?')) return;
		results = labels.map(() => null);
		onreset();
	}

	function useSolution() {
		progress.useHint(id);
		onsolution();
		showSolution = false;
	}
</script>

<div class="card border-2 border-primary/40 bg-base-100 shadow-lg">
	<div class="card-body gap-4">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h2 class="card-title text-2xl">🎯 Mission</h2>
			<div class="badge badge-lg badge-primary">+{xp} XP</div>
		</div>
		<div class="lesson-text text-lg">{@html md(instructions)}</div>

		<ul class="space-y-1.5">
			{#each labels as label, i}
				<li class="flex items-start gap-2">
					<span class="text-lg leading-6">{#if results[i] === true}✅{:else if results[i] === false}❌{:else}⬜{/if}</span>
					<span class:line-through={results[i] === true} class:opacity-60={results[i] === true}>{label}</span>
				</li>
			{/each}
		</ul>

		{@render editor()}

		<div class="flex flex-wrap items-center gap-2">
			<button class="btn btn-primary btn-lg" onclick={check} disabled={checking}>
				{#if checking}<span class="loading loading-spinner"></span>{/if}
				🚀 Vérifier
			</button>
			<button class="btn btn-outline btn-warning" onclick={hint} disabled={hintsShown >= hints.length}>💡 Un indice ({hints.length - hintsShown})</button>
			<button class="btn btn-ghost" onclick={() => (showSolution = !showSolution)}>👀 Solution</button>
			<button class="btn btn-ghost btn-sm" onclick={reset}>↺ Recommencer</button>
			{#if tools}<div class="sm:ml-auto">{@render tools()}</div>{/if}
		</div>

		{#each hints.slice(0, hintsShown) as h, i}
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

		{#if failure}
			<div class="alert alert-error animate-pop"><span>😬 {failure}</span></div>
		{/if}

		{#if results.some((r) => r !== null)}
			{#if passed}
				<div class="alert alert-success animate-pop text-lg">
					<span>🎉 <strong>Mission réussie !</strong> {#if gained}Tu gagnes <strong>+{gained} XP</strong> !{:else}Toujours aussi fort·e 😎{/if}</span>
				</div>
			{:else}
				<div class="alert alert-info animate-pop">
					<span>💪 {score}/{labels.length} missions réussies. Regarde les ❌ et réessaie, tu y es presque !</span>
				</div>
			{/if}
		{/if}
	</div>
</div>
