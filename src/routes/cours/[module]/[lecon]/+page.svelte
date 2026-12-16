<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { findLesson, nextLesson, previousLesson, lessonKey } from '#lib/content/index.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { md } from '#lib/md.ts';
	import TryIt from '#lib/components/TryIt.svelte';
	import Quiz from '#lib/components/Quiz.svelte';
	import Exercise from '#lib/components/Exercise.svelte';
	import PublishMission from '#lib/components/PublishMission.svelte';
	import SqlMission from '#lib/components/SqlMission.svelte';
	import ApiMission from '#lib/components/ApiMission.svelte';

	const found = $derived(findLesson(page.params.module ?? '', page.params.lecon ?? ''));
	const key = $derived(found ? lessonKey(found.mod, found.lesson) : '');
	const next = $derived(found ? nextLesson(found.mod.id, found.lesson.id) : null);
	const prev = $derived(found ? previousLesson(found.mod.id, found.lesson.id) : null);
	const done = $derived(!!progress.done[key]);
</script>

{#if !found}
	<div class="alert alert-error">Cette leçon n’existe pas. <a class="link" href={resolve('/')}>Retour à l’accueil</a></div>
{:else}
	{@const { mod, lesson, index } = found}
	{#key key}
		<div class="breadcrumbs text-sm">
			<ul>
				<li><a href={resolve('/')}>Accueil</a></li>
				<li><a href={resolve('/cours/[module]', { module: mod.id })}>{mod.emoji} {mod.title}</a></li>
				<li>Leçon {index + 1}</li>
			</ul>
		</div>

		<header class="mb-6">
			<div class="flex flex-wrap items-center gap-3">
				<span class="text-5xl">{lesson.emoji}</span>
				<h1 class="text-4xl font-bold">{lesson.title}</h1>
				{#if done}<span class="badge badge-success badge-lg">✅ Terminée</span>{/if}
			</div>
			<p class="mt-1 text-sm opacity-70">⏱️ ~{lesson.minutes} min · {['', '⭐ Facile', '⭐⭐ Moyen', '🌶️ Bonus'][lesson.difficulty ?? 1]} · Leçon {index + 1}/{mod.lessons.length}</p>
			<div class="lesson-text mt-4 text-lg">{@html md(lesson.intro)}</div>
		</header>

		<div class="space-y-5">
			{#each lesson.sections as s, i}
				<section class="card bg-base-100 shadow-sm">
					<div class="card-body">
						<h2 class="card-title text-2xl"><span class="badge badge-neutral">{i + 1}</span> {s.title}</h2>
						<div class="lesson-text text-[1.05rem]">{@html md(s.text)}</div>
						{#if s.example}<TryIt example={s.example} />{/if}
					</div>
				</section>
			{/each}

			{#if lesson.quiz}
				<Quiz quiz={lesson.quiz} id={key} />
			{/if}

			{#if lesson.exercise}
				<Exercise {lesson} id={key} />
			{:else if lesson.publish}
				<PublishMission publish={lesson.publish} id={key} />
			{:else if lesson.sql}
				<SqlMission ex={lesson.sql} id={key} />
			{:else if lesson.api}
				<ApiMission ex={lesson.api} id={key} />
			{/if}

			<nav class="flex flex-wrap justify-between gap-2 pt-4">
				{#if prev}
					<a class="btn btn-ghost" href={resolve('/cours/[module]/[lecon]', { module: prev.mod.id, lecon: prev.lesson.id })}>← {prev.lesson.title}</a>
				{:else}<span></span>{/if}
				{#if next}
					<a class="btn" class:btn-primary={done} href={resolve('/cours/[module]/[lecon]', { module: next.mod.id, lecon: next.lesson.id })}>
						{next.lesson.emoji} {next.lesson.title} →
					</a>
				{:else}
					<a class="btn btn-accent" href={resolve('/')}>🏆 Retour à l’accueil</a>
				{/if}
			</nav>
		</div>
	{/key}
{/if}
