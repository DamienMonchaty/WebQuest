<script lang="ts">
	import { modules, lessonKey, totalLessons } from '#lib/content/index.ts';
	import { progress, AVATARS, LEVELS } from '#lib/progress.svelte.ts';

	let nameInput = $state('');

	const doneCount = $derived(Object.keys(progress.done).length);

	// Prochaine leçon à faire
	const next = $derived.by(() => {
		for (const m of modules) for (const l of m.lessons) if (!progress.done[lessonKey(m, l)]) return { m, l };
		return null;
	});

	const moduleDone = (id: string) => {
		const m = modules.find((x) => x.id === id)!;
		return m.lessons.every((l) => progress.done[lessonKey(m, l)]);
	};

	const badges = $derived([
		{ emoji: '👣', name: 'Premiers pas', desc: 'Réussir une première mission', ok: doneCount >= 1 },
		{ emoji: '🧠', name: 'Cerveau', desc: 'Réussir 5 quiz', ok: Object.keys(progress.quiz).length >= 5 },
		{ emoji: '🦴', name: 'Pro du HTML', desc: 'Finir le module HTML', ok: moduleDone('html') },
		{ emoji: '🎨', name: 'Artiste CSS', desc: 'Finir le module CSS', ok: moduleDone('css') },
		{ emoji: '🏆', name: 'Créateur·rice', desc: 'Finir le projet final', ok: moduleDone('projet') },
		{ emoji: '🦸', name: 'Sans filet', desc: '5 missions sans indice', ok: Object.keys(progress.done).filter((k) => !progress.hintsUsed[k]).length >= 5 }
	]);

	function start() {
		if (!nameInput.trim()) return;
		progress.pseudo = nameInput.trim();
		progress.save();
	}
</script>

{#if !progress.pseudo}
	<!-- Écran d'accueil : choix du pseudo et de l'avatar -->
	<div class="hero min-h-[70vh]">
		<div class="hero-content text-center">
			<div class="max-w-xl">
				<div class="animate-bounce text-7xl">🚀</div>
				<h1 class="mt-4 text-5xl font-bold">Bienvenue dans <span class="text-primary">WebQuest</span>&nbsp;!</h1>
				<p class="py-6 text-lg">
					Ici tu vas apprendre à créer tes propres pages web avec le <strong>HTML</strong> et le <strong>CSS</strong>. Des leçons
					courtes, des missions, des quiz, des XP… et à la fin, <strong>ta propre page</strong> !
				</p>
				<div class="card bg-base-100 shadow-xl">
					<div class="card-body items-center gap-4">
						<p class="font-bold">Choisis ton avatar</p>
						<div class="flex flex-wrap justify-center gap-2">
							{#each AVATARS as a}
								<button
									class="btn btn-square btn-lg text-3xl"
									class:btn-primary={progress.avatar === a}
									class:btn-ghost={progress.avatar !== a}
									onclick={() => (progress.avatar = a)}>{a}</button
								>
							{/each}
						</div>
						<form class="join w-full max-w-sm" onsubmit={(e) => { e.preventDefault(); start(); }}>
							<input class="input join-item input-bordered w-full" placeholder="Ton prénom ou pseudo" maxlength="20" bind:value={nameInput} />
							<button class="btn join-item btn-primary" disabled={!nameInput.trim()}>C’est parti !</button>
						</form>
					</div>
				</div>
			</div>
		</div>
	</div>
{:else}
	<!-- Tableau de bord -->
	<section class="grid gap-4 md:grid-cols-3">
		<div class="card bg-gradient-to-br from-primary to-secondary text-primary-content shadow-lg md:col-span-2">
			<div class="card-body">
				<div class="flex items-center gap-4">
					<div class="text-6xl">{progress.avatar}</div>
					<div>
						<h1 class="text-3xl font-bold">Salut {progress.pseudo} !</h1>
						<p class="opacity-90">Niveau {progress.level.index} · {progress.level.emoji} {progress.level.name}</p>
					</div>
				</div>
				<div class="mt-3">
					<div class="mb-1 flex justify-between text-sm font-bold">
						<span>⭐ {progress.xp} XP</span>
						{#if progress.level.next}<span>Prochain niveau : {progress.level.next.emoji} {progress.level.next.xp} XP</span>{:else}<span>Niveau max ! 🏆</span>{/if}
					</div>
					<progress class="progress h-4 w-full bg-white/30" value={progress.level.pct} max="100"></progress>
				</div>
				{#if next}
					<div class="card-actions mt-2">
						<a href="/cours/{next.m.id}/{next.l.id}" class="btn btn-lg bg-base-100 text-base-content border-none">
							{doneCount === 0 ? '▶ Commencer' : '▶ Continuer'} : {next.l.emoji} {next.l.title}
						</a>
					</div>
				{:else}
					<p class="mt-2 text-xl font-bold">🎉 Tu as tout terminé ! Tu es une vraie légende du Web.</p>
				{/if}
			</div>
		</div>
		<div class="stats stats-vertical bg-base-100 shadow-lg">
			<div class="stat">
				<div class="stat-title">Missions réussies</div>
				<div class="stat-value text-primary">{doneCount}/{totalLessons}</div>
			</div>
			<div class="stat">
				<div class="stat-title">Quiz réussis</div>
				<div class="stat-value text-secondary">{Object.keys(progress.quiz).length}</div>
			</div>
		</div>
	</section>

	<h2 class="mt-8 mb-3 text-2xl font-bold">🗺️ Ton parcours</h2>
	<section class="grid gap-4 md:grid-cols-3">
		{#each modules as m}
			{@const done = m.lessons.filter((l) => progress.done[lessonKey(m, l)]).length}
			<a href="/cours/{m.id}" class="card bg-base-100 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
				<div class="card-body">
					<div class="text-5xl">{m.emoji}</div>
					<h3 class="card-title">{m.title}</h3>
					<p class="text-sm opacity-80">{m.description}</p>
					<div class="mt-2 flex items-center gap-2">
						<progress
							class="progress w-full"
							class:progress-primary={m.color === 'primary'}
							class:progress-secondary={m.color === 'secondary'}
							class:progress-accent={m.color === 'accent'}
							value={done}
							max={m.lessons.length}
						></progress>
						<span class="text-sm font-bold whitespace-nowrap">{done}/{m.lessons.length}</span>
					</div>
				</div>
			</a>
		{/each}
	</section>

	<h2 class="mt-8 mb-3 text-2xl font-bold">🏅 Tes badges</h2>
	<section class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
		{#each badges as b}
			<div class="card bg-base-100 text-center shadow-sm" class:opacity-40={!b.ok} class:grayscale={!b.ok}>
				<div class="card-body items-center p-4">
					<div class="text-4xl">{b.ok ? b.emoji : '🔒'}</div>
					<div class="font-bold">{b.name}</div>
					<div class="text-xs opacity-70">{b.desc}</div>
				</div>
			</div>
		{/each}
	</section>

	<h2 class="mt-8 mb-3 text-2xl font-bold">🪜 Les niveaux</h2>
	<ul class="steps steps-vertical w-full sm:steps-horizontal">
		{#each LEVELS as lv, i}
			<li class="step" class:step-primary={progress.level.index > i} data-content={lv.emoji}>
				<span class="text-xs">{lv.name}<br />{lv.xp} XP</span>
			</li>
		{/each}
	</ul>

	<div class="mt-10 text-center">
		<button
			class="btn btn-ghost btn-xs opacity-50"
			onclick={() => confirm('Effacer toute ta progression ? (XP, badges, codes…)') && progress.reset()}
		>
			Effacer ma progression
		</button>
	</div>
{/if}
