<script lang="ts">
	import CodeEditor from '#lib/components/CodeEditor.svelte';
	import Preview from '#lib/components/Preview.svelte';
	import { progress } from '#lib/progress.svelte.ts';

	const DEFAULT = {
		html: '<h1>Mon bac à sable 🧪</h1>\n<p>Ici, pas de mission : teste tout ce que tu veux !</p>\n<button>Clique-moi</button>\n',
		css: 'body {\n  background-color: #fdf6e3;\n}\n\nh1 {\n  color: #d33682;\n}\n\nbutton {\n  padding: 10px 20px;\n  border-radius: 8px;\n}\n'
	};

	const TEMPLATES = [
		{ name: '🎴 Carte de profil', html: '<div class="carte">\n  <img src="https://picsum.photos/id/64/120/120" alt="Photo">\n  <h2>Sam</h2>\n  <p>Gameuse · Dessinatrice · 14 ans</p>\n  <button>Suivre</button>\n</div>\n', css: 'body {\n  display: flex;\n  justify-content: center;\n  background: linear-gradient(135deg, #a18cd1, #fbc2eb);\n  min-height: 90vh;\n  align-items: center;\n}\n\n.carte {\n  background: white;\n  padding: 25px;\n  border-radius: 20px;\n  text-align: center;\n  box-shadow: 0 10px 30px rgba(0,0,0,0.2);\n}\n\n.carte img {\n  border-radius: 50%;\n}\n\nbutton {\n  background: #8338ec;\n  color: white;\n  border: none;\n  padding: 10px 30px;\n  border-radius: 20px;\n  cursor: pointer;\n}\n' },
		{ name: '🌌 Bouton néon', html: '<button class="neon">PLAY</button>\n', css: 'body {\n  background: #0d0d1a;\n  display: flex;\n  justify-content: center;\n  padding-top: 80px;\n}\n\n.neon {\n  font-size: 32px;\n  padding: 15px 50px;\n  color: #0ff;\n  background: transparent;\n  border: 3px solid #0ff;\n  border-radius: 12px;\n  box-shadow: 0 0 15px #0ff;\n  transition: 0.3s;\n  cursor: pointer;\n}\n\n.neon:hover {\n  background: #0ff;\n  color: #0d0d1a;\n  box-shadow: 0 0 40px #0ff;\n}\n' },
		{ name: '🍔 Menu de resto', html: '<h1>🍔 Burger Club</h1>\n<div class="menu">\n  <div class="plat"><span>Classic</span><span>8 €</span></div>\n  <div class="plat"><span>Cheese</span><span>9 €</span></div>\n  <div class="plat"><span>Veggie</span><span>9 €</span></div>\n</div>\n', css: 'body {\n  font-family: Georgia, serif;\n  background: #fff8e7;\n  text-align: center;\n}\n\n.menu {\n  max-width: 300px;\n  margin: auto;\n}\n\n.plat {\n  display: flex;\n  justify-content: space-between;\n  border-bottom: 2px dotted #c47f17;\n  padding: 10px;\n}\n' }
	];

	// svelte-ignore state_referenced_locally
	let html = $state(progress.playground?.html ?? DEFAULT.html);
	// svelte-ignore state_referenced_locally
	let css = $state(progress.playground?.css ?? DEFAULT.css);
	let layout = $state<'cote' | 'dessous'>('cote');

	let t: ReturnType<typeof setTimeout>;
	$effect(() => {
		const d = { html, css };
		clearTimeout(t);
		t = setTimeout(() => {
			progress.playground = d;
			progress.save();
		}, 600);
		return () => clearTimeout(t);
	});

	function load(tpl: { html: string; css: string }) {
		if (confirm('Remplacer ton code actuel par ce modèle ?')) {
			html = tpl.html;
			css = tpl.css;
		}
	}

	function download() {
		const page = `<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<title>Ma page</title>\n<style>\n${css}\n</style>\n</head>\n<body>\n${html}\n</body>\n</html>\n`;
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([page], { type: 'text/html' }));
		a.download = 'ma-page.html';
		a.click();
		URL.revokeObjectURL(a.href);
	}
</script>

<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
	<div>
		<h1 class="text-4xl font-bold">🧪 Bac à sable</h1>
		<p class="opacity-70">Ton terrain de jeu libre. Ton code est sauvegardé automatiquement.</p>
	</div>
	<div class="flex flex-wrap gap-2">
		<div class="dropdown dropdown-end">
			<div tabindex="0" role="button" class="btn btn-secondary">✨ Modèles</div>
			<ul class="menu dropdown-content z-50 w-56 rounded-box bg-base-100 p-2 shadow">
				{#each TEMPLATES as tpl}
					<li><button onclick={() => load(tpl)}>{tpl.name}</button></li>
				{/each}
				<li><button onclick={() => load(DEFAULT)}>🧹 Page de départ</button></li>
			</ul>
		</div>
		<button class="btn" onclick={() => (layout = layout === 'cote' ? 'dessous' : 'cote')}>
			{layout === 'cote' ? '⬇️ Aperçu en dessous' : '➡️ Aperçu à côté'}
		</button>
		<button class="btn btn-primary" onclick={download}>💾 Télécharger ma page</button>
	</div>
</div>

<div class="grid gap-3" class:lg:grid-cols-2={layout === 'cote'}>
	<div class="grid gap-3">
		<div>
			<div class="rounded-t-box bg-neutral px-3 py-1.5 text-sm font-bold text-neutral-content">📄 index.html</div>
			<CodeEditor bind:value={html} lang="html" minHeight="260px" />
		</div>
		<div>
			<div class="rounded-t-box bg-neutral px-3 py-1.5 text-sm font-bold text-neutral-content">🎨 style.css</div>
			<CodeEditor bind:value={css} lang="css" minHeight="260px" />
		</div>
	</div>
	<Preview {html} {css} title="Ma page" minHeight="560px" />
</div>
