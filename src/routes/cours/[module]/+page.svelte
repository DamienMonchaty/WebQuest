<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { modules, lessonKey } from '#lib/content/index.ts';
	import { progress } from '#lib/progress.svelte.ts';

	const mod = $derived(modules.find((m) => m.id === page.params.module));
</script>

{#if !mod}
	<div class="alert alert-error">Ce module n’existe pas. <a class="link" href={resolve('/')}>Retour à l’accueil</a></div>
{:else}
	<div class="breadcrumbs text-sm">
		<ul>
			<li><a href={resolve('/')}>Accueil</a></li>
			<li>{mod.title}</li>
		</ul>
	</div>
	<div class="mb-6 flex items-center gap-4">
		<div class="text-6xl">{mod.emoji}</div>
		<div>
			<h1 class="text-4xl font-bold">{mod.title}</h1>
			<p class="opacity-80">{mod.description}</p>
		</div>
	</div>

	<ul class="timeline timeline-vertical timeline-snap-icon max-md:timeline-compact">
		{#each mod.lessons as l, i}
			{@const ok = !!progress.done[lessonKey(mod, l)]}
			<li>
				{#if i > 0}<hr class:bg-success={ok} />{/if}
				<div class="timeline-middle text-2xl">{ok ? '✅' : '⚪'}</div>
				<a
					href={resolve('/cours/[module]/[lecon]', { module: mod.id, lecon: l.id })}
					class="card mb-6 w-full bg-base-100 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg {i % 2 === 0 ? 'timeline-start md:text-end' : 'timeline-end'}"
				>
					<div class="card-body p-4">
						<h2 class="text-xl font-bold">{l.emoji} {i + 1}. {l.title}</h2>
						<p class="text-sm opacity-70">⏱️ ~{l.minutes} min · {['', '⭐ Facile', '⭐⭐ Moyen', '🌶️ Bonus'][l.difficulty ?? 1]} · +{l.exercise?.xp ?? l.publish?.xp ?? 50} XP</p>
					</div>
				</a>
				{#if i < mod.lessons.length - 1}<hr class:bg-success={ok} />{/if}
			</li>
		{/each}
	</ul>
{/if}
