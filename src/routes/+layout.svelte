<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { progress } from '#lib/progress.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect(() => {
		document.documentElement.dataset.theme = progress.theme;
	});

	function toggleTheme() {
		progress.theme = progress.theme === 'synthwave' ? 'cupcake' : 'synthwave';
		progress.save();
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>WebQuest – Apprends le HTML et le CSS</title>
</svelte:head>

<div class="flex min-h-screen flex-col bg-base-200">
	<header class="navbar sticky top-0 z-40 bg-base-100/90 shadow-sm backdrop-blur">
		<div class="navbar-start">
			<div class="dropdown">
				<div tabindex="0" role="button" class="btn btn-ghost lg:hidden" aria-label="Menu">☰</div>
				<ul class="menu dropdown-content menu-sm z-50 mt-3 w-52 rounded-box bg-base-100 p-2 shadow">
					<li><a href="/">🏠 Accueil</a></li>
					<li><a href="/cours/html">🦴 HTML</a></li>
					<li><a href="/cours/css">🎨 CSS</a></li>
					<li><a href="/cours/projet">🏆 Projet</a></li>
					<li><a href="/bac-a-sable">🧪 Bac à sable</a></li>
					<li><a href="/memo">📒 Mémo</a></li>
				</ul>
			</div>
			<a href="/" class="btn btn-ghost font-display text-xl">🚀 WebQuest</a>
		</div>
		<nav class="navbar-center hidden lg:flex">
			<ul class="menu menu-horizontal gap-1 font-bold">
				<li><a href="/cours/html">🦴 HTML</a></li>
				<li><a href="/cours/css">🎨 CSS</a></li>
				<li><a href="/cours/projet">🏆 Projet</a></li>
				<li><a href="/bac-a-sable">🧪 Bac à sable</a></li>
				<li><a href="/memo">📒 Mémo</a></li>
			</ul>
		</nav>
		<div class="navbar-end gap-2">
			<div class="tooltip tooltip-bottom" data-tip="Niveau {progress.level.index} : {progress.level.name}">
				<div class="badge badge-lg gap-1 badge-warning font-bold">⭐ {progress.xp} XP</div>
			</div>
			<button class="btn btn-circle btn-ghost text-xl" onclick={toggleTheme} title="Changer de thème">
				{progress.theme === 'synthwave' ? '☀️' : '🌙'}
			</button>
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl flex-1 p-4 md:p-6">
		{@render children()}
	</main>

	<footer class="p-4 text-center text-sm text-base-content/60">
		<p>Fait avec ❤️ pour ton stage • Pour aller plus loin : <a class="link" href="https://www.w3schools.com/html/" target="_blank" rel="noopener">W3Schools HTML</a> et <a class="link" href="https://www.w3schools.com/css/" target="_blank" rel="noopener">CSS</a></p>
	</footer>
</div>
