<script lang="ts">
	import type { Publish } from '#lib/content/types.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { celebrate } from '#lib/celebrate.ts';
	import { md } from '#lib/md.ts';

	let { publish, id }: { publish: Publish; id: string } = $props();

	// svelte-ignore state_referenced_locally
	let url = $state(progress.siteUrl);
	let status = $state<'idle' | 'checking' | 'ok' | 'bad-format' | 'not-online' | 'unknown'>(
		// svelte-ignore state_referenced_locally
		progress.done[id] ? 'ok' : 'idle'
	);
	let gained = $state(0);

	const stepsDone = $derived(publish.steps.filter((_, i) => progress.stepsDone[`${id}#${i}`]).length);
	const allSteps = $derived(stepsDone === publish.steps.length);

	function toggle(i: number) {
		const k = `${id}#${i}`;
		if (progress.stepsDone[k]) delete progress.stepsDone[k];
		else progress.stepsDone[k] = true;
		progress.save();
	}

	/** https://pseudo.github.io/ ou https://pseudo.github.io/nom-du-depot/ */
	const VALID = /^https:\/\/[a-z0-9-]+\.github\.io(\/[\w.-]*)*\/?$/i;

	function success(u: string) {
		progress.siteUrl = u;
		gained = progress.completeLesson(id, publish.xp);
		progress.save();
		status = 'ok';
		celebrate('EN LIGNE !', 150);
	}

	async function check() {
		let u = url.trim();
		if (u && !/^https?:\/\//.test(u)) u = 'https://' + u;
		u = u.replace(/^http:/, 'https:');
		url = u;
		if (!VALID.test(u)) {
			status = 'bad-format';
			return;
		}
		status = 'checking';
		try {
			// GitHub Pages autorise les requêtes depuis d'autres sites : on vérifie que la page existe vraiment
			const r = await fetch(u, { cache: 'no-store' });
			if (r.ok) success(u);
			else status = 'not-online';
		} catch {
			status = 'unknown';
		}
	}
</script>

<div class="card border-2 border-accent/50 bg-base-100 shadow-lg">
	<div class="card-body gap-4">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h2 class="card-title text-2xl">🚀 Mission : publie ta page !</h2>
			<div class="badge badge-lg badge-accent">+{publish.xp} XP</div>
		</div>
		<p>Suis les étapes une par une et coche-les au fur et à mesure. ({stepsDone}/{publish.steps.length})</p>
		<progress class="progress progress-accent w-full" value={stepsDone} max={publish.steps.length}></progress>

		<ul class="space-y-3">
			{#each publish.steps as step, i}
				{@const checked = !!progress.stepsDone[`${id}#${i}`]}
				<li class="flex gap-3 rounded-box border p-3 transition {checked ? 'border-success bg-success/10' : 'border-base-300'}">
					<input type="checkbox" class="checkbox checkbox-accent checkbox-lg mt-1" {checked} onchange={() => toggle(i)} aria-label="Étape {i + 1} faite" />
					<div>
						<div class="text-lg font-bold" class:line-through={checked}>Étape {i + 1} · {step.title}</div>
						<div class="lesson-text">{@html md(step.text)}</div>
					</div>
				</li>
			{/each}
		</ul>

		<div class="divider">Dernière étape</div>

		<label class="form-control w-full">
			<span class="mb-1 font-bold">Colle ici l’adresse de ta page en ligne 👇</span>
			<form class="join w-full" onsubmit={(e) => { e.preventDefault(); check(); }}>
				<input class="input input-bordered join-item w-full font-mono" placeholder="https://ton-pseudo.github.io/ma-page/" bind:value={url} />
				<button class="btn btn-accent join-item" disabled={!url.trim() || status === 'checking'}>
					{#if status === 'checking'}<span class="loading loading-spinner"></span>{/if}
					Vérifier
				</button>
			</form>
		</label>
		{#if !allSteps && status === 'idle'}
			<p class="text-sm opacity-70">Astuce : coche d’abord toutes les étapes ci-dessus.</p>
		{/if}

		{#if status === 'bad-format'}
			<div class="alert alert-warning animate-pop">
				<span>🤔 Ça ne ressemble pas à une adresse GitHub Pages. Elle doit ressembler à <code class="font-mono">https://ton-pseudo.github.io/ma-page/</code></span>
			</div>
		{:else if status === 'not-online'}
			<div class="alert alert-info animate-pop">
				<span>⏳ La page n’est pas encore en ligne (ou l’adresse a une faute). Vérifie l’étape 5, attends une minute et réessaie !</span>
			</div>
		{:else if status === 'unknown'}
			<div class="alert alert-warning animate-pop flex-col items-start">
				<span>🔌 Je n’arrive pas à vérifier l’adresse (le réseau bloque peut-être). Ouvre-la pour voir si ta page s’affiche :</span>
				<div class="flex gap-2">
					<a class="btn btn-sm" href={url} target="_blank" rel="noopener">Ouvrir {url}</a>
					<button class="btn btn-sm btn-accent" onclick={() => success(url)}>Oui, ma page s’affiche !</button>
				</div>
			</div>
		{:else if status === 'ok'}
			<div class="alert alert-success animate-pop text-lg">
				<span>
					🌍 <strong>Ta page est en ligne !</strong>
					{#if gained}Tu gagnes <strong>+{gained} XP</strong>.{/if}
					Partage ton lien :
					<a class="link font-mono" href={progress.siteUrl} target="_blank" rel="noopener">{progress.siteUrl}</a>
				</span>
			</div>
		{/if}
	</div>
</div>
