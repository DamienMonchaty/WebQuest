import type { Module } from './types.ts';
import { q, qa, txt, has, hasText, count, src } from './helpers.ts';

export const htmlModule: Module = {
	id: 'html',
	title: 'HTML : le squelette',
	emoji: '🦴',
	color: 'primary',
	description: 'Apprends à construire le contenu d’une page web : titres, textes, images, liens, listes…',
	lessons: [
		{
			id: 'premiers-pas',
			difficulty: 1,
			title: 'C’est quoi le HTML ?',
			emoji: '👋',
			minutes: 5,
			intro:
				'Toutes les pages web que tu visites (YouTube, Wikipédia, ton jeu préféré…) sont écrites en **HTML**. C’est le langage qui dit au navigateur **ce qu’il y a** sur la page.',
			sections: [
				{
					title: 'Des balises partout',
					text: `Le HTML utilise des **balises**. Une balise, c’est un mot entre chevrons : \`<p>\`.
La plupart vont par deux : une balise **ouvrante** \`<p>\` et une balise **fermante** \`</p>\` (avec un « / »).
Le texte entre les deux, c’est le **contenu**.`,
					example: { html: '<h1>Salut le monde !</h1>\n<p>Ceci est mon tout premier paragraphe.</p>' }
				},
				{
					title: 'À toi de jouer',
					text: `Change le texte dans l’éditeur ci-dessous et regarde le résultat changer **en direct** à droite. 🪄
- \`<h1>\` = un gros titre
- \`<p>\` = un paragraphe (du texte normal)`,
					example: { html: '<h1>Je m’appelle ...</h1>\n<p>J’ai 14 ans et j’adore ...</p>' }
				}
			],
			quiz: {
				question: 'Comment s’écrit la balise fermante d’un paragraphe ?',
				options: ['<p>', '</p>', '<p/>', '<\\p>'],
				answer: 1,
				explain: 'La balise fermante a un « / » juste après le « < » : </p>.'
			},
			exercise: {
				instructions:
					'Crée ta carte de présentation : un **titre** `<h1>` avec ton prénom (ou ton pseudo) et un **paragraphe** `<p>` qui dit ce que tu aimes.',
				mode: 'html',
				starterHtml: '<!-- Écris ton code ici 👇 -->\n',
				checks: [
					{ label: 'Il y a un titre <h1> avec du texte', test: (c) => hasText(c, 'h1') },
					{ label: 'Il y a un paragraphe <p> avec du texte', test: (c) => hasText(c, 'p') },
					{ label: 'Les balises sont bien fermées (</h1> et </p>)', test: (c) => src(c.html, /<\/h1>/i) && src(c.html, /<\/p>/i) }
				],
				hints: [
					'Un titre s’écrit comme ça : <h1>Ton texte</h1>',
					'Pour le paragraphe, c’est pareil avec p : <p>J’aime le foot et les jeux vidéo</p>'
				],
				solutionHtml: '<h1>Alex</h1>\n<p>J’adore le basket, les mangas et les jeux vidéo !</p>'
			}
		},
		{
			id: 'titres-textes',
			difficulty: 1,
			title: 'Titres et textes',
			emoji: '✍️',
			minutes: 8,
			intro: 'Une page bien organisée, c’est comme un exposé : un grand titre, des sous-titres, et du texte.',
			sections: [
				{
					title: '6 niveaux de titres',
					text: `Il existe 6 tailles de titres : de \`<h1>\` (le plus important) à \`<h6>\` (le plus petit).
En général, il n’y a **qu’un seul** \`<h1>\` par page, puis des \`<h2>\` pour les parties.`,
					example: { html: '<h1>Titre h1</h1>\n<h2>Titre h2</h2>\n<h3>Titre h3</h3>\n<h4>Titre h4</h4>\n<h5>Titre h5</h5>\n<h6>Titre h6</h6>' }
				},
				{
					title: 'Mettre en valeur',
					text: `- \`<strong>\` met un mot en **gras** (important !)
- \`<em>\` met en *italique* (on insiste)
- \`<br>\` fait un retour à la ligne (elle n’a pas de balise fermante !)`,
					example: {
						html: '<p>Le HTML c’est <strong>super facile</strong>.</p>\n<p>Il faut <em>vraiment</em> essayer.<br>Promis !</p>'
					}
				}
			],
			quiz: {
				question: 'Quelle balise donne le titre le PLUS important ?',
				options: ['<h6>', '<title>', '<h1>', '<big>'],
				answer: 2,
				explain: '<h1> est le titre principal. Plus le chiffre est grand, moins le titre est important.'
			},
			exercise: {
				instructions:
					'Écris un mini-article sur ton animal préféré : un `<h1>`, au moins **deux** sous-titres `<h2>`, un paragraphe, et un mot important en `<strong>`.',
				mode: 'html',
				starterHtml: '<h1>Mon animal préféré : </h1>\n\n',
				checks: [
					{ label: 'Un titre <h1> avec le nom de ton animal', test: (c) => hasText(c, 'h1') && !/:\s*$/.test(txt(q(c, 'h1'))) },
					{ label: 'Au moins deux sous-titres <h2>', test: (c) => qa(c, 'h2').filter((e) => txt(e)).length >= 2 },
					{ label: 'Au moins un paragraphe <p>', test: (c) => hasText(c, 'p') },
					{ label: 'Un mot en gras avec <strong>', test: (c) => hasText(c, 'strong') }
				],
				hints: [
					'Un sous-titre : <h2>Où il vit</h2>',
					'Le <strong> se met à l’intérieur du paragraphe : <p>Le panda mange du <strong>bambou</strong>.</p>'
				],
				solutionHtml:
					'<h1>Mon animal préféré : le panda</h1>\n\n<h2>Où il vit</h2>\n<p>Le panda vit dans les forêts de <strong>Chine</strong>.</p>\n\n<h2>Ce qu’il mange</h2>\n<p>Il mange surtout du bambou, jusqu’à 12 heures par jour !</p>'
			}
		},
		{
			id: 'mise-en-forme',
			title: 'Du texte qui claque',
			emoji: '🖍️',
			minutes: 6,
			difficulty: 1,
			intro: 'Surligner, barrer, écrire en tout petit… Le HTML a plein de petites balises rigolotes pour le texte.',
			sections: [
				{
					title: 'Les petites balises du texte',
					text: `- \`<mark>\` = **surligné** comme au fluo
- \`<del>\` = barré (on a changé d’avis !)
- \`<small>\` = écrit en petit
- \`<sup>\` = en haut, en petit (pour « 1er », « 2e »…)
- \`<sub>\` = en bas, en petit (pour le 2 de H2O)`,
					example: {
						html: '<p>Le <mark>contrôle de maths</mark> est demain !</p>\n<p>Prix : <del>60 €</del> 45 € 🔥</p>\n<p>Je suis arrivé 1<sup>er</sup> à la course.</p>\n<p>L’eau, c’est H<sub>2</sub>O.</p>\n<p><small>Petit texte en bas de page</small></p>'
					}
				}
			],
			quiz: {
				question: 'Quelle balise surligne un texte comme au fluo ?',
				options: ['<strong>', '<mark>', '<fluo>', '<em>'],
				answer: 1,
				explain: '<mark> surligne le texte en jaune (on pourra changer la couleur en CSS).'
			},
			exercise: {
				instructions:
					'Fais une **pub** pour un jeu en promo : surligne le nom du jeu avec `<mark>`, barre l’ancien prix avec `<del>`, et écris le « er » de « 1er » en haut avec `<sup>`.',
				mode: 'html',
				starterHtml: '<h1>🎮 SUPER PROMO</h1>\n<p>Le jeu Super Kart est à 30 € au lieu de 50 € !</p>\n<p>Le 1er arrivé gagne un cadeau.</p>\n',
				checks: [
					{ label: 'Un texte surligné avec <mark>', test: (c) => hasText(c, 'mark') },
					{ label: 'Un ancien prix barré avec <del>', test: (c) => hasText(c, 'del') },
					{ label: 'Un « er » écrit en haut avec <sup>', test: (c) => hasText(c, 'sup') }
				],
				hints: ['Entoure le nom du jeu : <mark>Super Kart</mark>', 'Pour le prix : <del>50 €</del> et pour « 1er » : 1<sup>er</sup>'],
				solutionHtml: '<h1>🎮 SUPER PROMO</h1>\n<p>Le jeu <mark>Super Kart</mark> est à 30 € au lieu de <del>50 €</del> !</p>\n<p>Le 1<sup>er</sup> arrivé gagne un cadeau.</p>\n'
			}
		},
		{
			id: 'emojis-commentaires',
			title: 'Emojis et commentaires',
			emoji: '😎',
			minutes: 5,
			difficulty: 1,
			intro: 'Bonne nouvelle : tu peux mettre des **emojis** directement dans ton HTML ! Et laisser des notes secrètes dans ton code.',
			sections: [
				{
					title: 'Les emojis',
					text: `Copie-colle un emoji ou utilise le raccourci de ton ordi :
- sur Windows : touche **Windows + .** (point)
- sur Mac : **Ctrl + Cmd + Espace**`,
					example: { html: '<h1>🍕 Mon menu préféré 🍔</h1>\n<p>Pizza 🍕, burger 🍔 et glace 🍦 !</p>' }
				},
				{
					title: 'Les commentaires',
					text: `Un **commentaire** s’écrit entre \`<!--\` et \`-->\`. Il est **invisible** sur la page : c’est une note pour toi (ou pour les autres développeurs).`,
					example: { html: '<!-- Ceci est un commentaire, il ne s’affiche pas ! -->\n<p>Ce texte, lui, s’affiche.</p>\n<!-- TODO : ajouter une image ici -->' }
				},
				{
					title: 'Les caractères spéciaux',
					text: `Comment écrire \`<\` sans que le navigateur croie que c’est une balise ? On utilise un **code** :
- \`&lt;\` donne <   et   \`&gt;\` donne >
- \`&copy;\` donne ©
- \`&hearts;\` donne ♥`,
					example: { html: '<p>3 &lt; 5 et 10 &gt; 2</p>\n<p>&copy; 2026 Mon site &hearts;</p>' }
				}
			],
			quiz: {
				question: 'Que fait <!-- Bonjour --> sur la page ?',
				options: ['Il affiche « Bonjour »', 'Il n’affiche rien', 'Il affiche une erreur', 'Il met Bonjour en gras'],
				answer: 1,
				explain: 'C’est un commentaire : il reste dans le code mais n’apparaît pas sur la page.'
			},
			exercise: {
				instructions:
					'Écris ta bio façon réseau social : un `<h1>` avec ton pseudo, un paragraphe avec **au moins 3 emojis**, un **commentaire** caché dans le code, et le symbole **©** en bas (avec `&copy;`).',
				mode: 'html',
				starterHtml: '',
				checks: [
					{ label: 'Un titre <h1> avec ton pseudo', test: (c) => hasText(c, 'h1') },
					{ label: 'Au moins 3 emojis', test: (c) => (c.doc.body.textContent?.match(/\p{Extended_Pictographic}/gu) ?? []).length >= 3 },
					{ label: 'Un commentaire <!-- ... -->', test: (c) => src(c.html, /<!--[\s\S]*?-->/) },
					{ label: 'Le symbole ©', test: (c) => (c.doc.body.textContent ?? '').includes('©') }
				],
				hints: ['Un paragraphe avec des emojis : <p>Fan de foot ⚽, de musique 🎧 et de chats 🐱</p>', 'Le commentaire : <!-- ma bio --> et le copyright : <p>&copy; 2026</p>'],
				solutionHtml: '<!-- Ma bio de stagiaire -->\n<h1>Lina_42</h1>\n<p>Fan de foot ⚽, de musique 🎧 et de chats 🐱</p>\n<p><small>&copy; 2026 Lina</small></p>\n'
			}
		},
		{
			id: 'listes',
			difficulty: 1,
			title: 'Les listes',
			emoji: '📋',
			minutes: 7,
			intro: 'Top 3, liste de courses, étapes d’une recette… Les listes sont partout sur le web.',
			sections: [
				{
					title: 'Liste à puces',
					text: `\`<ul>\` (*unordered list*) crée une liste à puces. Chaque élément est dans un \`<li>\` (*list item*).`,
					example: { html: '<ul>\n  <li>Pizza</li>\n  <li>Burger</li>\n  <li>Sushi</li>\n</ul>' }
				},
				{
					title: 'Liste numérotée',
					text: `\`<ol>\` (*ordered list*) numérote automatiquement les éléments. Parfait pour un classement !`,
					example: { html: '<h2>Mon top 3 des films</h2>\n<ol>\n  <li>Spider-Verse</li>\n  <li>Le Voyage de Chihiro</li>\n  <li>Avengers</li>\n</ol>' }
				}
			],
			quiz: {
				question: 'Quelle balise crée une liste NUMÉROTÉE ?',
				options: ['<ul>', '<li>', '<ol>', '<list>'],
				answer: 2,
				explain: '<ol> = ordered list, liste ordonnée, donc numérotée. <ul> fait des puces.'
			},
			exercise: {
				instructions:
					'Fais ton **top 3 des jeux vidéo** dans une liste numérotée `<ol>`, puis une liste à puces `<ul>` avec **au moins 2** choses que tu emporterais sur une île déserte.',
				mode: 'html',
				starterHtml: '<h2>Mon top 3 des jeux</h2>\n\n<h2>Sur une île déserte, j’emporte…</h2>\n\n',
				checks: [
					{ label: 'Une liste numérotée <ol> avec 3 éléments <li>', test: (c) => count(c, 'ol > li') >= 3 },
					{ label: 'Une liste à puces <ul> avec au moins 2 éléments', test: (c) => count(c, 'ul > li') >= 2 },
					{ label: 'Tous les <li> contiennent du texte', test: (c) => qa(c, 'li').length > 0 && qa(c, 'li').every((li) => txt(li)) }
				],
				hints: [
					'Les <li> doivent être À L’INTÉRIEUR de <ol> … </ol>.',
					'Structure : <ol>\n  <li>Minecraft</li>\n  <li>…</li>\n  <li>…</li>\n</ol>'
				],
				solutionHtml:
					'<h2>Mon top 3 des jeux</h2>\n<ol>\n  <li>Minecraft</li>\n  <li>Mario Kart</li>\n  <li>Fortnite</li>\n</ol>\n\n<h2>Sur une île déserte, j’emporte…</h2>\n<ul>\n  <li>Mon chien</li>\n  <li>Une console solaire</li>\n  <li>Des chips</li>\n</ul>'
			}
		},
		{
			id: 'liens',
			difficulty: 1,
			title: 'Les liens',
			emoji: '🔗',
			minutes: 6,
			intro: 'Le web s’appelle « web » (toile d’araignée) parce que toutes les pages sont reliées entre elles par des **liens** !',
			sections: [
				{
					title: 'La balise <a>',
					text: `Un lien s’écrit avec \`<a>\`. L’adresse de destination se met dans un **attribut** : \`href\`.
Un attribut, c’est une info en plus qu’on écrit **dans la balise ouvrante** : \`<a href="https://...">\`.`,
					example: { html: '<p>Va voir <a href="https://www.w3schools.com/html/">le cours W3Schools</a> !</p>' }
				},
				{
					title: 'Ouvrir dans un nouvel onglet',
					text: `Ajoute l’attribut \`target="_blank"\` pour que le lien s’ouvre dans un **nouvel onglet**.`,
					example: { html: '<a href="https://fr.wikipedia.org" target="_blank">Wikipédia (nouvel onglet)</a>' }
				}
			],
			quiz: {
				question: 'Dans quel attribut met-on l’adresse d’un lien ?',
				options: ['src', 'link', 'href', 'url'],
				answer: 2,
				explain: 'href = « hypertext reference ». Exemple : <a href="https://...">'
			},
			exercise: {
				instructions:
					'Crée une liste de tes **2 sites préférés** : chaque élément de la liste contient un lien `<a>` avec une adresse qui commence par `https://`. Bonus : fais-les s’ouvrir dans un nouvel onglet.',
				mode: 'html',
				starterHtml: '<h2>Mes sites préférés</h2>\n<ul>\n  \n</ul>\n',
				checks: [
					{ label: 'Au moins 2 liens <a>', test: (c) => count(c, 'a') >= 2 },
					{ label: 'Chaque lien a un href qui commence par https://', test: (c) => qa(c, 'a').length > 0 && qa(c, 'a').every((a) => /^https:\/\//i.test(a.getAttribute('href') ?? '')) },
					{ label: 'Chaque lien a un texte cliquable', test: (c) => qa(c, 'a').length > 0 && qa(c, 'a').every((a) => txt(a)) },
					{ label: 'Les liens sont dans des <li>', test: (c) => count(c, 'li a') >= 2 }
				],
				hints: [
					'Un élément de liste avec un lien : <li><a href="https://www.youtube.com">YouTube</a></li>',
					'Le bonus : <a href="…" target="_blank">'
				],
				solutionHtml:
					'<h2>Mes sites préférés</h2>\n<ul>\n  <li><a href="https://www.youtube.com" target="_blank">YouTube</a></li>\n  <li><a href="https://scratch.mit.edu" target="_blank">Scratch</a></li>\n</ul>\n'
			}
		},
		{
			id: 'images',
			difficulty: 1,
			title: 'Les images',
			emoji: '🖼️',
			minutes: 6,
			intro: 'Une page sans images, c’est un peu triste. On va en ajouter !',
			sections: [
				{
					title: 'La balise <img>',
					text: `\`<img>\` affiche une image. Elle n’a **pas de balise fermante**.
- \`src\` = l’adresse de l’image
- \`alt\` = une description de l’image (pour les personnes aveugles qui utilisent un lecteur d’écran, ou si l’image ne charge pas)`,
					example: { html: '<img src="https://picsum.photos/id/237/400/250" alt="Un chiot noir">' }
				},
				{
					title: 'Changer la taille',
					text: `On peut donner une largeur avec l’attribut \`width\` (en pixels). La hauteur s’adapte toute seule.`,
					example: { html: '<img src="https://picsum.photos/id/1025/400/300" alt="Un carlin" width="150">\n<img src="https://picsum.photos/id/1074/400/300" alt="Un lion" width="250">' }
				}
			],
			quiz: {
				question: 'À quoi sert l’attribut alt ?',
				options: ['À changer la taille', 'À décrire l’image', 'À faire un lien', 'À rien'],
				answer: 1,
				explain: 'alt décrit l’image : c’est important pour l’accessibilité et si l’image ne s’affiche pas.'
			},
			exercise: {
				instructions:
					'Fais une mini-galerie : un titre `<h2>` puis **2 images** avec un `src` et une description `alt`. Tu peux utiliser `https://picsum.photos/300/200` (image au hasard) ou `https://picsum.photos/id/1084/300/200` (un nombre différent = une image différente).',
				mode: 'html',
				starterHtml: '<h2>Ma galerie</h2>\n',
				checks: [
					{ label: 'Au moins 2 images <img>', test: (c) => count(c, 'img') >= 2 },
					{ label: 'Chaque image a un src', test: (c) => qa(c, 'img').length > 0 && qa(c, 'img').every((i) => (i.getAttribute('src') ?? '').trim()) },
					{ label: 'Chaque image a une description alt', test: (c) => qa(c, 'img').length > 0 && qa(c, 'img').every((i) => (i.getAttribute('alt') ?? '').trim()) }
				],
				hints: ['Une image : <img src="https://picsum.photos/id/1084/300/200" alt="Des morses">', 'Pas besoin de </img> !'],
				solutionHtml:
					'<h2>Ma galerie</h2>\n<img src="https://picsum.photos/id/1084/300/200" alt="Des morses sur la plage">\n<img src="https://picsum.photos/id/1080/300/200" alt="Des fraises">\n'
			}
		},
		{
			id: 'images-cliquables',
			title: 'Images cliquables et légendes',
			emoji: '🖱️',
			minutes: 6,
			difficulty: 1,
			intro: 'On combine ce que tu sais déjà : une image **dans** un lien, ça fait une image cliquable !',
			sections: [
				{
					title: 'Une image dans un lien',
					text: `Mets la balise \`<img>\` **entre** \`<a>\` et \`</a>\` : toute l’image devient cliquable.`,
					example: { html: '<a href="https://fr.wikipedia.org/wiki/Lion" target="_blank">\n  <img src="https://picsum.photos/id/1074/250/160" alt="Un lion" width="250">\n</a>\n<p>👆 Clique sur l’image</p>' }
				},
				{
					title: 'Une légende avec <figure>',
					text: `\`<figure>\` regroupe une image et sa **légende** \`<figcaption>\`, comme dans un magazine.`,
					example: { html: '<figure>\n  <img src="https://picsum.photos/id/237/250/160" alt="Un chiot" width="250">\n  <figcaption>Mon chien, Pixel 🐶</figcaption>\n</figure>' }
				}
			],
			quiz: {
				question: 'Comment rendre une image cliquable ?',
				options: ['<img href="...">', 'Mettre <img> dans <a>', '<img click="yes">', 'Mettre <a> dans <img>'],
				answer: 1,
				explain: 'On met l’image à l’intérieur du lien : <a href="..."><img ...></a>.'
			},
			exercise: {
				instructions:
					'Crée une **image cliquable** (une `<img>` dans un `<a>` avec un `href`), puis une autre image avec une **légende** grâce à `<figure>` et `<figcaption>`.',
				mode: 'html',
				starterHtml: '<h2>Mes photos</h2>\n',
				checks: [
					{ label: 'Une image à l’intérieur d’un lien <a href="...">', test: (c) => has(c, 'a[href] img') },
					{ label: 'Une <figure> avec une image', test: (c) => has(c, 'figure img') },
					{ label: 'Une légende <figcaption> avec du texte', test: (c) => hasText(c, 'figure figcaption') },
					{ label: 'Toutes les images ont un alt', test: (c) => qa(c, 'img').length > 0 && qa(c, 'img').every((i) => (i.getAttribute('alt') ?? '').trim()) }
				],
				hints: ['<a href="https://www.google.com"><img src="https://picsum.photos/200" alt="Photo"></a>', '<figure>\n  <img src="…" alt="…">\n  <figcaption>Ma légende</figcaption>\n</figure>'],
				solutionHtml: '<h2>Mes photos</h2>\n<a href="https://picsum.photos" target="_blank">\n  <img src="https://picsum.photos/id/1084/250/160" alt="Des morses">\n</a>\n\n<figure>\n  <img src="https://picsum.photos/id/1080/250/160" alt="Des fraises">\n  <figcaption>Mon goûter préféré 🍓</figcaption>\n</figure>\n'
			}
		},
		{
			id: 'structure',
			difficulty: 2,
			title: 'La structure d’une page',
			emoji: '🏗️',
			minutes: 8,
			intro: 'Jusqu’ici on écrivait des bouts de page. Une vraie page HTML a toujours le même **squelette**.',
			sections: [
				{
					title: 'Le squelette',
					text: `- \`<!DOCTYPE html>\` dit au navigateur : « c’est du HTML moderne »
- \`<html>\` entoure toute la page
- \`<head>\` contient les infos **invisibles** (comme le titre de l’onglet avec \`<title>\`)
- \`<body>\` contient tout ce qu’on **voit** sur la page`,
					example: {
						html: '<!DOCTYPE html>\n<html lang="fr">\n  <head>\n    <meta charset="utf-8">\n    <title>Ma super page</title>\n  </head>\n  <body>\n    <h1>Bienvenue !</h1>\n    <p>Tout ce qui est visible va ici.</p>\n  </body>\n</html>'
					}
				},
				{
					title: 'L’indentation',
					text: `Tu as vu les espaces au début des lignes ? C’est l’**indentation**. Le navigateur s’en fiche, mais ça rend le code **beaucoup plus lisible** : on voit tout de suite quelle balise est dans quelle autre.
Astuce : dans l’éditeur, la touche **Tab** décale la ligne.`
				}
			],
			quiz: {
				question: 'Où mettre le texte qui doit être VISIBLE sur la page ?',
				options: ['Dans <head>', 'Dans <title>', 'Dans <body>', 'Avant <!DOCTYPE html>'],
				answer: 2,
				explain: '<body> = le corps de la page, tout ce qui s’affiche. <head> contient les infos invisibles.'
			},
			exercise: {
				instructions:
					'Écris une page **complète** : `<!DOCTYPE html>`, `<html>`, un `<head>` avec un `<title>`, et un `<body>` qui contient un `<h1>` et un `<p>`.',
				mode: 'html',
				starterHtml: '',
				checks: [
					{ label: 'La page commence par <!DOCTYPE html>', test: (c) => /^\s*<!doctype html>/i.test(c.html) },
					{ label: 'Il y a les balises <html>, <head> et <body>', test: (c) => src(c.html, /<html[\s>]/i) && src(c.html, /<head[\s>]/i) && src(c.html, /<body[\s>]/i) },
					{ label: 'Un <title> rempli dans le <head>', test: (c) => txt(q(c, 'head title')).length > 0 },
					{ label: 'Un <h1> et un <p> dans le <body>', test: (c) => hasText(c, 'body h1') && hasText(c, 'body p') }
				],
				hints: [
					'Regarde bien l’exemple au-dessus : tu peux t’en inspirer (mais essaie de le taper toi-même, ça aide à retenir !).',
					'Le <title> va DANS le <head>, le <h1> va DANS le <body>.'
				],
				solutionHtml:
					'<!DOCTYPE html>\n<html lang="fr">\n  <head>\n    <meta charset="utf-8">\n    <title>Ma page</title>\n  </head>\n  <body>\n    <h1>Ma première vraie page</h1>\n    <p>Je l’ai codée toute seule !</p>\n  </body>\n</html>'
			}
		},
		{
			id: 'tableaux',
			difficulty: 2,
			title: 'Les tableaux',
			emoji: '📊',
			minutes: 8,
			intro: 'Un emploi du temps, des scores, des stats de joueurs… Pour ranger des données, on fait un **tableau**.',
			sections: [
				{
					title: 'Lignes et cases',
					text: `- \`<table>\` entoure tout le tableau
- \`<tr>\` (*table row*) = une **ligne**
- \`<th>\` (*table header*) = une case de **titre** (en gras)
- \`<td>\` (*table data*) = une case normale
Ajoute l’attribut \`border="1"\` pour voir les bordures (on fera plus joli en CSS !).`,
					example: {
						html: '<table border="1">\n  <tr>\n    <th>Joueur</th>\n    <th>Score</th>\n  </tr>\n  <tr>\n    <td>Léa</td>\n    <td>1200</td>\n  </tr>\n  <tr>\n    <td>Sam</td>\n    <td>950</td>\n  </tr>\n</table>'
					}
				}
			],
			quiz: {
				question: 'Quelle balise crée une nouvelle LIGNE dans un tableau ?',
				options: ['<td>', '<tr>', '<th>', '<line>'],
				answer: 1,
				explain: '<tr> = table row = une ligne. Les cases (<td> ou <th>) vont dedans.'
			},
			exercise: {
				instructions:
					'Fais l’emploi du temps de ton stage : une ligne de titres `<th>` (Jour, Matin, Après-midi) et **au moins 2 lignes** de cases `<td>`.',
				mode: 'html',
				starterHtml: '<h2>Mon stage</h2>\n<table border="1">\n  \n</table>\n',
				checks: [
					{ label: 'Un tableau <table>', test: (c) => has(c, 'table') },
					{ label: 'Au moins 3 cases de titre <th>', test: (c) => count(c, 'th') >= 3 },
					{ label: 'Au moins 3 lignes <tr> en tout', test: (c) => count(c, 'tr') >= 3 },
					{ label: 'Au moins 6 cases <td> remplies', test: (c) => qa(c, 'td').filter((td) => txt(td)).length >= 6 }
				],
				hints: [
					'Commence par la ligne de titres : <tr><th>Jour</th><th>Matin</th><th>Après-midi</th></tr>',
					'Puis une ligne par jour : <tr><td>Lundi</td><td>HTML</td><td>CSS</td></tr>'
				],
				solutionHtml:
					'<h2>Mon stage</h2>\n<table border="1">\n  <tr>\n    <th>Jour</th>\n    <th>Matin</th>\n    <th>Après-midi</th>\n  </tr>\n  <tr>\n    <td>Lundi</td>\n    <td>Découverte</td>\n    <td>HTML</td>\n  </tr>\n  <tr>\n    <td>Mardi</td>\n    <td>CSS</td>\n    <td>Mon projet</td>\n  </tr>\n</table>\n'
			}
		},
		{
			id: 'formulaires',
			difficulty: 2,
			title: 'Les formulaires',
			emoji: '📝',
			minutes: 8,
			intro: 'Connexion, recherche, inscription… Dès qu’un site te demande quelque chose, c’est un **formulaire**.',
			sections: [
				{
					title: 'Les champs',
					text: `- \`<form>\` entoure le formulaire
- \`<label>\` = le texte qui explique le champ
- \`<input>\` = le champ où on écrit (pas de balise fermante). Son attribut \`type\` change tout : \`text\`, \`email\`, \`password\`, \`number\`, \`color\`, \`date\`, \`checkbox\`…
- \`<button>\` = le bouton`,
					example: {
						html: '<form>\n  <label>Pseudo : <input type="text" placeholder="DarkNinja42"></label><br><br>\n  <label>Mot de passe : <input type="password"></label><br><br>\n  <label>Couleur préférée : <input type="color"></label><br><br>\n  <button>Valider</button>\n</form>'
					}
				},
				{
					title: 'Menu déroulant',
					text: `\`<select>\` crée un menu déroulant, chaque choix est une \`<option>\`.`,
					example: { html: '<label>Ta classe :\n  <select>\n    <option>4e</option>\n    <option>3e</option>\n    <option>2nde</option>\n  </select>\n</label>' }
				}
			],
			quiz: {
				question: 'Quel type d’input cache ce qu’on tape ?',
				options: ['type="hidden"', 'type="secret"', 'type="password"', 'type="text"'],
				answer: 2,
				explain: 'type="password" remplace les caractères par des points.'
			},
			exercise: {
				instructions:
					'Crée un formulaire d’inscription à un tournoi : un champ **pseudo** (`type="text"`), un champ **email** (`type="email"`), un **label** pour chacun, et un **bouton**.',
				mode: 'html',
				starterHtml: '<h2>Inscription au tournoi 🎮</h2>\n<form>\n  \n</form>\n',
				checks: [
					{ label: 'Un formulaire <form>', test: (c) => has(c, 'form') },
					{ label: 'Un champ <input type="text">', test: (c) => has(c, 'form input[type="text" i]') },
					{ label: 'Un champ <input type="email">', test: (c) => has(c, 'form input[type="email" i]') },
					{ label: 'Au moins 2 <label>', test: (c) => count(c, 'label') >= 2 },
					{ label: 'Un bouton <button> avec du texte', test: (c) => hasText(c, 'form button') || has(c, 'input[type="submit" i]') }
				],
				hints: [
					'Un champ avec son label : <label>Pseudo : <input type="text"></label>',
					'Le bouton : <button>Je m’inscris</button>'
				],
				solutionHtml:
					'<h2>Inscription au tournoi 🎮</h2>\n<form>\n  <label>Pseudo : <input type="text"></label><br><br>\n  <label>Email : <input type="email"></label><br><br>\n  <button>Je m’inscris</button>\n</form>\n'
			}
		},
		{
			id: 'semantique',
			difficulty: 2,
			title: 'Ranger sa page',
			emoji: '🧱',
			minutes: 7,
			intro: 'Pour organiser une page, on la découpe en grandes **zones**, comme les pièces d’une maison.',
			sections: [
				{
					title: 'Les zones d’une page',
					text: `- \`<header>\` = l’en-tête (logo, titre du site)
- \`<nav>\` = le menu de navigation
- \`<main>\` = le contenu principal
- \`<section>\` = une partie du contenu
- \`<footer>\` = le pied de page (contact, copyright…)
Ces balises ne changent rien visuellement, mais elles aident Google et les lecteurs d’écran à comprendre ta page.`,
					example: {
						html: '<header>\n  <h1>🍕 Pizza Club</h1>\n  <nav>\n    <a href="#">Accueil</a> | <a href="#">Menu</a> | <a href="#">Contact</a>\n  </nav>\n</header>\n<main>\n  <section>\n    <h2>Nos pizzas</h2>\n    <p>Les meilleures de la ville !</p>\n  </section>\n</main>\n<footer>\n  <p>© 2026 Pizza Club</p>\n</footer>'
					}
				},
				{
					title: '<div> et <span>',
					text: `\`<div>\` est une **boîte** sans signification particulière, qui sert à regrouper des éléments (on l’utilise beaucoup avec le CSS).
\`<span>\` fait pareil mais **dans une ligne de texte**.`
				}
			],
			quiz: {
				question: 'Quelle balise contient le contenu principal de la page ?',
				options: ['<header>', '<main>', '<footer>', '<body>'],
				answer: 1,
				explain: '<main> contient le contenu principal. <body> contient TOUTE la page visible, y compris header et footer.'
			},
			exercise: {
				instructions:
					'Organise la page de ton club imaginaire avec un `<header>` (avec un `<h1>` et un `<nav>`), un `<main>` qui contient au moins une `<section>`, et un `<footer>`.',
				mode: 'html',
				starterHtml: '',
				checks: [
					{ label: 'Un <header> qui contient un <h1>', test: (c) => hasText(c, 'header h1') },
					{ label: 'Un <nav> avec au moins un lien', test: (c) => has(c, 'nav a') },
					{ label: 'Un <main> avec une <section> dedans', test: (c) => has(c, 'main section') },
					{ label: 'Un <footer> avec du texte', test: (c) => hasText(c, 'footer') }
				],
				hints: ['Regarde l’exemple de la pizzeria et change le thème : un club de foot, de danse, de dessin…', 'Le <nav> va À L’INTÉRIEUR du <header>.'],
				solutionHtml:
					'<header>\n  <h1>⚽ FC Code</h1>\n  <nav>\n    <a href="#">Accueil</a> | <a href="#">Équipe</a>\n  </nav>\n</header>\n<main>\n  <section>\n    <h2>Prochain match</h2>\n    <p>Samedi à 14h au stade.</p>\n  </section>\n</main>\n<footer>\n  <p>© 2026 FC Code</p>\n</footer>'
			}
		}
	]
};
