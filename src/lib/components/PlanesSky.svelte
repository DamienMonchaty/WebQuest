<script lang="ts">
	import { onMount } from 'svelte';
	import type { SkyOptions } from '#lib/three/sky.ts';

	let { options = {}, class: klass = '' }: { options?: SkyOptions; class?: string } = $props();
	let el: HTMLDivElement;

	onMount(() => {
		let stop: (() => void) | undefined;
		let cancelled = false;
		// three.js n'est chargé que quand ce composant s'affiche
		import('#lib/three/sky.ts')
			.then(({ startSky }) => {
				if (!cancelled) stop = startSky(el, options);
			})
			.catch(() => {
				/* pas de WebGL : tant pis, pas d'avions */
			});
		return () => {
			cancelled = true;
			stop?.();
		};
	});
</script>

<div bind:this={el} class="absolute inset-0 {klass}" aria-hidden="true"></div>
