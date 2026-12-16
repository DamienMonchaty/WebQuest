<script lang="ts">
	const html = [
		['<h1> … <h6>', 'Titres (h1 = le plus important)'],
		['<p>', 'Paragraphe'],
		['<strong> / <em>', 'Gras / italique'],
		['<br>', 'Retour à la ligne'],
		['<a href="…">', 'Lien'],
		['<img src="…" alt="…">', 'Image'],
		['<ul> / <ol> + <li>', 'Liste à puces / numérotée'],
		['<table> <tr> <th> <td>', 'Tableau, ligne, titre, case'],
		['<form> <label> <input> <button>', 'Formulaire'],
		['<div> / <span>', 'Boîte / morceau de texte'],
		['<header> <nav> <main> <section> <footer>', 'Zones de la page']
	];
	const css = [
		['color', 'Couleur du texte', 'color: tomato;'],
		['background-color', 'Couleur de fond', 'background-color: #222;'],
		['font-size', 'Taille du texte', 'font-size: 24px;'],
		['font-family', 'Police', 'font-family: Arial;'],
		['text-align', 'Alignement', 'text-align: center;'],
		['padding', 'Espace intérieur', 'padding: 20px;'],
		['margin', 'Espace extérieur', 'margin: 10px;'],
		['border', 'Bordure', 'border: 2px solid black;'],
		['border-radius', 'Coins arrondis', 'border-radius: 12px;'],
		['box-shadow', 'Ombre', 'box-shadow: 0 4px 10px gray;'],
		['width / height', 'Largeur / hauteur', 'width: 300px;'],
		['display: flex', 'Enfants côte à côte', 'display: flex; gap: 10px;'],
		['justify-content', 'Répartition (flex)', 'justify-content: center;'],
		[':hover', 'Au survol de la souris', 'a:hover { color: red; }'],
		['transition', 'Changement progressif', 'transition: 0.3s;'],
		['transform', 'Agrandir, tourner…', 'transform: scale(1.2);']
	];
	const git = [
		['dépôt (repo)', 'Le dossier de ton projet, suivi par Git'],
		['commit', 'Une sauvegarde avec un message'],
		['push', 'Envoyer tes commits sur GitHub'],
		['main', 'La branche principale'],
		['GitHub Pages', 'Transforme un dépôt avec un index.html en site web'],
		['git add / commit / push', 'Les 3 commandes du quotidien']
	];
	const sql = [
		['SELECT * FROM aircraft;', 'Tout afficher'],
		['SELECT name, color FROM aircraft;', 'Choisir des colonnes'],
		["WHERE type = 'avion'", 'Filtrer (texte entre apostrophes)'],
		['ORDER BY max_speed DESC', 'Trier du plus grand au plus petit'],
		['LIMIT 3', 'Garder 3 lignes'],
		["INSERT INTO aircraft (name) VALUES ('Fusée');", 'Ajouter une ligne'],
		['JOIN aircraft ON pilot.aircraft_id = aircraft.id', 'Relier deux tables']
	];
	const api = [
		['GET /api/aircraft', 'Lire des données'],
		['POST /api/aircraft', 'Ajouter des données'],
		['200 / 404 / 500', 'OK / Introuvable / Erreur du serveur'],
		["app.get('/api/...', async (req, res) => {...})", 'Créer une route'],
		["await db.all('SELECT ...')", 'Lire dans la base depuis une route'],
		['res.json(donnees)', 'Renvoyer la réponse en JSON'],
		["await fetch('/api/aircraft')", 'Appeler l’API depuis la page']
	];
	const selectors = [
		['p', 'Tous les paragraphes'],
		['.ma-classe', 'Les éléments avec class="ma-classe"'],
		['#mon-id', 'L’élément avec id="mon-id"'],
		['nav a', 'Les liens qui sont DANS un nav'],
		['h1, h2', 'Les h1 ET les h2']
	];
</script>

<h1 class="mb-2 text-4xl font-bold">📒 Mémo</h1>
<p class="mb-6 opacity-70">L’antisèche officielle (autorisée !). Garde-la ouverte dans un onglet.</p>

<div class="grid gap-6 lg:grid-cols-2">
	<div class="card bg-base-100 shadow">
		<div class="card-body">
			<h2 class="card-title text-2xl">🦴 Balises HTML</h2>
			<table class="table table-sm">
				<tbody>
					{#each html as [tag, desc]}
						<tr><td><code class="font-mono text-primary">{tag}</code></td><td>{desc}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<div class="space-y-6">
		<div class="card bg-base-100 shadow">
			<div class="card-body">
				<h2 class="card-title text-2xl">🎯 Sélecteurs CSS</h2>
				<table class="table table-sm">
					<tbody>
						{#each selectors as [s, d]}
							<tr><td><code class="font-mono text-secondary">{s}</code></td><td>{d}</td></tr>
						{/each}
					</tbody>
				</table>
				<div class="mockup-code mt-2 text-sm">
					<pre data-prefix="1"><code>sélecteur {'{'}</code></pre>
					<pre data-prefix="2"><code>  propriété: valeur;</code></pre>
					<pre data-prefix="3"><code>{'}'}</code></pre>
				</div>
			</div>
		</div>
	</div>

	<div class="card bg-base-100 shadow lg:col-span-2">
		<div class="card-body">
			<h2 class="card-title text-2xl">🎨 Propriétés CSS</h2>
			<div class="overflow-x-auto">
				<table class="table table-sm">
					<thead><tr><th>Propriété</th><th>À quoi ça sert</th><th>Exemple</th></tr></thead>
					<tbody>
						{#each css as [p, d, e]}
							<tr><td><code class="font-mono text-secondary">{p}</code></td><td>{d}</td><td><code class="font-mono opacity-70">{e}</code></td></tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>

<div class="card mt-6 bg-base-100 shadow">
	<div class="card-body">
		<h2 class="card-title text-2xl">🌍 Git et GitHub</h2>
		<table class="table table-sm">
			<tbody>
				{#each git as [w, d]}
					<tr><td><code class="font-mono text-accent">{w}</code></td><td>{d}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<div class="mt-6 grid gap-6 lg:grid-cols-2">
	<div class="card bg-base-100 shadow">
		<div class="card-body">
			<h2 class="card-title text-2xl">🗄️ SQL</h2>
			<table class="table table-sm">
				<tbody>
					{#each sql as [w, d]}
						<tr><td><code class="font-mono text-info">{w}</code></td><td>{d}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
	<div class="card bg-base-100 shadow">
		<div class="card-body">
			<h2 class="card-title text-2xl">🛰️ API</h2>
			<table class="table table-sm">
				<tbody>
					{#each api as [w, d]}
						<tr><td><code class="font-mono text-success">{w}</code></td><td>{d}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<div class="alert mt-6">
	<span>📚 Pour aller plus loin : <a class="link link-primary" href="https://www.w3schools.com/html/" target="_blank" rel="noopener">W3Schools HTML</a> · <a class="link link-primary" href="https://www.w3schools.com/css/" target="_blank" rel="noopener">W3Schools CSS</a> · <a class="link link-primary" href="https://developer.mozilla.org/fr/docs/Learn" target="_blank" rel="noopener">MDN (en français)</a></span>
</div>
