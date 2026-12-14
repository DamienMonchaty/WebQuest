<script lang="ts">
	import CodeEditor from './CodeEditor.svelte';
	import Preview from './Preview.svelte';
	import type { Example } from '#lib/content/types.ts';

	let { example }: { example: Example } = $props();

	// svelte-ignore state_referenced_locally
	let html = $state(example.html);
	// svelte-ignore state_referenced_locally
	let css = $state(example.css ?? '');
	// svelte-ignore state_referenced_locally
	let tab = $state<'html' | 'css'>(example.css !== undefined ? 'css' : 'html');
	const hasCss = $derived(example.css !== undefined);

	function reset() {
		html = example.html;
		css = example.css ?? '';
	}
</script>

<div class="mt-3 grid gap-3 md:grid-cols-2">
	<div class="flex flex-col">
		<div class="flex items-center justify-between rounded-t-box bg-neutral px-2 py-1 text-neutral-content">
			<div role="tablist" class="flex gap-1">
				<button role="tab" class="btn btn-xs border-none" class:btn-primary={tab === 'html'} class:btn-ghost={tab !== 'html'} class:text-neutral-content={tab !== 'html'} onclick={() => (tab = 'html')}>HTML</button>
				{#if hasCss}
					<button role="tab" class="btn btn-xs border-none" class:btn-primary={tab === 'css'} class:btn-ghost={tab !== 'css'} class:text-neutral-content={tab !== 'css'} onclick={() => (tab = 'css')}>CSS</button>
				{/if}
			</div>
			<span class="text-xs opacity-70">✏️ Modifie-moi !</span>
			<button class="btn btn-ghost btn-xs text-neutral-content" onclick={reset} title="Remettre l'exemple">↺</button>
		</div>
		<div class="flex-1" class:hidden={tab !== 'html'}>
			<CodeEditor bind:value={html} lang="html" minHeight="160px" />
		</div>
		{#if hasCss}
			<div class="flex-1" class:hidden={tab !== 'css'}>
				<CodeEditor bind:value={css} lang="css" minHeight="160px" />
			</div>
		{/if}
	</div>
	<Preview {html} {css} title="Résultat" minHeight="160px" />
</div>
