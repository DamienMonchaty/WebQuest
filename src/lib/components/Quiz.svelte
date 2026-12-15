<script lang="ts">
	import type { Quiz } from '#lib/content/types.ts';
	import { progress } from '#lib/progress.svelte.ts';

	let { quiz, id }: { quiz: Quiz; id: string } = $props();

	let picked = $state<number | null>(null);
	let gained = $state(0);
	const correct = $derived(picked === quiz.answer);

	function pick(i: number) {
		if (picked === quiz.answer) return;
		picked = i;
		if (i === quiz.answer) gained = progress.answerQuiz(id);
	}
</script>

<div class="card border-2 border-info/40 bg-base-100">
	<div class="card-body gap-3">
		<h3 class="card-title text-lg">🤔 Petit quiz</h3>
		<p class="font-bold">{quiz.question}</p>
		<div class="grid gap-2 sm:grid-cols-2">
			{#each quiz.options as option, i}
				<button
					class="btn justify-start font-mono normal-case"
					class:btn-success={picked !== null && i === quiz.answer && correct}
					class:btn-error={picked === i && !correct}
					class:btn-outline={picked !== i && !(correct && i === quiz.answer)}
					onclick={() => pick(i)}
				>
					{String.fromCharCode(65 + i)}. {option}
				</button>
			{/each}
		</div>
		{#if picked !== null}
			<div class="alert animate-pop" class:alert-success={correct} class:alert-warning={!correct}>
				{#if correct}
					<span>🎉 Bravo ! {quiz.explain} {#if gained}<strong>+{gained} XP</strong>{/if}</span>
				{:else}
					<span>😅 Pas tout à fait… essaie une autre réponse !</span>
				{/if}
			</div>
		{/if}
	</div>
</div>
