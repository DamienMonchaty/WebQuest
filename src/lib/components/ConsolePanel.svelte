<script lang="ts">
	import type { LogLine } from '#lib/js/sandbox.ts';
	let { logs, title = 'Console', onclear }: { logs: LogLine[]; title?: string; onclear?: () => void } = $props();
	let box: HTMLDivElement;
	$effect(() => {
		void logs.length;
		box?.scrollTo({ top: box.scrollHeight });
	});
	const color = { log: '', info: 'text-info', warn: 'text-warning', error: 'text-error' };
</script>

<div class="flex flex-col overflow-hidden rounded-box bg-[#1e1f29] text-[#e6e6f0]">
	<div class="flex items-center justify-between border-b border-white/10 px-3 py-1 text-xs font-bold">
		<span>🖥️ {title}</span>
		{#if onclear}<button class="btn btn-ghost btn-xs text-[#e6e6f0]" onclick={onclear}>Effacer</button>{/if}
	</div>
	<div bind:this={box} class="max-h-48 min-h-20 overflow-auto p-2 font-mono text-[13px]">
		{#each logs as l}
			<pre class="whitespace-pre-wrap border-b border-white/5 py-0.5 {color[l.level]}">{l.text}</pre>
		{:else}
			<p class="opacity-50">Rien pour l’instant… utilise console.log("coucou") !</p>
		{/each}
	</div>
</div>
