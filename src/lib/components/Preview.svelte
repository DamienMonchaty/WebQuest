<script lang="ts">
	let {
		html = '',
		css = '',
		title = 'Aperçu',
		delay = 250,
		minHeight = '220px'
	}: { html?: string; css?: string; title?: string; delay?: number; minHeight?: string } = $props();

	let iframe: HTMLIFrameElement;
	let srcdoc = $state('');
	let timer: ReturnType<typeof setTimeout>;

	// Style de base (avant le CSS de l'élève pour qu'il puisse tout écraser)
	const BASE = `<style>body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;margin:12px;line-height:1.4}img{max-width:100%}</style>`;

	export function build(h = html, c = css) {
		return `${h}\n${BASE}<style>${c}</style>`;
	}

	$effect(() => {
		const next = build(html, css);
		clearTimeout(timer);
		timer = setTimeout(() => (srcdoc = next), delay);
		return () => clearTimeout(timer);
	});

	/** Force l'aperçu à jour puis renvoie son document (pour vérifier l'exercice) */
	export function freshDocument(): Promise<{ doc: Document; win: Window }> {
		clearTimeout(timer);
		const next = build(html, css);
		return new Promise((resolve) => {
			const done = () => resolve({ doc: iframe.contentDocument!, win: iframe.contentWindow! });
			if (srcdoc === next && iframe.contentDocument?.readyState === 'complete') {
				done();
				return;
			}
			iframe.addEventListener('load', done, { once: true });
			srcdoc = next;
		});
	}
</script>

<div class="flex h-full flex-col overflow-hidden rounded-box border border-base-300 bg-white">
	<div class="flex items-center gap-1.5 border-b border-base-300 bg-base-200 px-3 py-1.5">
		<span class="size-3 rounded-full bg-error/70"></span>
		<span class="size-3 rounded-full bg-warning/70"></span>
		<span class="size-3 rounded-full bg-success/70"></span>
		<span class="ml-2 text-xs font-bold text-base-content/60">{title}</span>
	</div>
	<!-- sandbox sans allow-scripts : le code de l'élève ne peut pas exécuter de JavaScript -->
	<iframe
		bind:this={iframe}
		{srcdoc}
		{title}
		sandbox="allow-same-origin allow-popups"
		class="w-full flex-1 bg-white"
		style:min-height={minHeight}
	></iframe>
</div>
