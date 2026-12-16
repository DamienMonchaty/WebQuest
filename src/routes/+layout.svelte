<script lang="ts">
	import { resolve } from '$app/paths';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { progress } from '#lib/progress.svelte.ts';
	import { badges, type Badge } from '#lib/badges.ts';
	import { confetti } from '#lib/confetti.ts';
	import PlanesSky from '#lib/components/PlanesSky.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect(() => {
		document.documentElement.dataset.theme = progress.theme;
	});

	// 🏅 Notification quand un nouveau badge est débloqué
	let toasts = $state<Badge[]>([]);
	$effect(() => {
		const fresh = badges(progress).filter((b) => b.ok && !progress.badgesSeen[b.id]);
		if (!fresh.length) return;
		for (const b of fresh) progress.badgesSeen[b.id] = true;
		progress.save();
		toasts = [...toasts, ...fresh];
		confetti(60);
		const ids = fresh.map((b) => b.id);
		setTimeout(() => (toasts = toasts.filter((t) => !ids.includes(t.id))), 5000);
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

<div class="isolate flex min-h-screen flex-col bg-base-200">
	<!-- Ciel bleu plein écran avec les avions 3D, derrière le contenu de toutes les pages -->
	<div class="sky-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
		<PlanesSky options={{ planes: 6, area: 'full', clouds: 12, size: 0.5 }} />
	</div>

	<header class="navbar sticky top-0 z-40 bg-base-100/90 shadow-sm backdrop-blur">
		<div class="navbar-start">
			<div class="dropdown">
				<div tabindex="0" role="button" class="btn btn-ghost lg:hidden" aria-label="Menu">☰</div>
				<ul class="menu dropdown-content menu-sm z-50 mt-3 w-52 rounded-box bg-base-100 p-2 shadow">
					<li><a href={resolve('/')}>🏠 Accueil</a></li>
					<li><a href={resolve('/cours/[module]', { module: 'html' })}>🦴 HTML</a></li>
					<li><a href={resolve('/cours/[module]', { module: 'css' })}>🎨 CSS</a></li>
					<li><a href={resolve('/cours/[module]', { module: 'sql' })}>🗄️ SQL</a></li>
					<li><a href={resolve('/cours/[module]', { module: 'api' })}>🛰️ API</a></li>
					<li><a href={resolve('/cours/[module]', { module: 'projet' })}>🏆 Projet</a></li>
					<li><a href={resolve('/bac-a-sable')}>🧪 Bac à sable</a></li>
					<li><a href={resolve('/memo')}>📒 Mémo</a></li>
				</ul>
			</div>
			<a href={resolve('/')} class="btn btn-ghost font-display text-xl">🚀 WebQuest</a>
		</div>
		<nav class="navbar-center hidden lg:flex">
			<ul class="menu menu-horizontal gap-1 font-bold">
				<li><a href={resolve('/cours/[module]', { module: 'html' })}>🦴 HTML</a></li>
				<li><a href={resolve('/cours/[module]', { module: 'css' })}>🎨 CSS</a></li>
				<li><a href={resolve('/cours/[module]', { module: 'sql' })}>🗄️ SQL</a></li>
				<li><a href={resolve('/cours/[module]', { module: 'api' })}>🛰️ API</a></li>
				<li><a href={resolve('/cours/[module]', { module: 'projet' })}>🏆 Projet</a></li>
				<li><a href={resolve('/bac-a-sable')}>🧪 Bac à sable</a></li>
				<li><a href={resolve('/memo')}>📒 Mémo</a></li>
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
		<p>Pour aller plus loin : <a class="link" href="https://www.w3schools.com/html/" target="_blank" rel="noopener">W3Schools HTML</a> et <a class="link" href="https://www.w3schools.com/css/" target="_blank" rel="noopener">W3Schools CSS</a></p>
	</footer>

	{#if toasts.length}
		<div class="toast toast-end toast-bottom z-50">
			{#each toasts as t (t.id)}
				<div class="alert alert-warning animate-pop shadow-xl">
					<span class="text-3xl">{t.emoji}</span>
					<div>
						<div class="font-bold">Nouveau badge : {t.name} !</div>
						<div class="text-xs">{t.desc}</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
