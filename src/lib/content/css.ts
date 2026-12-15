import type { Module, CheckCtx } from './types.ts';
import { qa, style, colored, bg, px, hasRule, has, hasText, count, src } from './helpers.ts';

const anyEl = (c: CheckCtx, test: (cs: CSSStyleDeclaration) => boolean) =>
	qa(c, 'body *').some((el) => test(c.win.getComputedStyle(el)));

/** rgb(r, g, b) « plutôt rouge » : red, crimson, tomato, #e00… */
const isRed = (color: string) => {
	const [r, g, b] = (color.match(/\d+/g) ?? []).map(Number);
	return r >= 150 && g <= 110 && b <= 110;
};

export const cssModule: Module = {
	id: 'css',
	title: 'CSS : le style',
	emoji: '🎨',
	color: 'secondary',
	description: 'Couleurs, polices, boîtes, mise en page, animations… Rends tes pages magnifiques !',
	lessons: [
		{
			id: 'premiers-pas',
			difficulty: 1,
			title: 'C’est quoi le CSS ?',
			emoji: '💅',
			minutes: 6,
			intro:
				'Si le HTML est le **squelette** de la page, le **CSS** c’est les vêtements, la coiffure et le maquillage ! Il dit **à quoi ressemble** chaque élément.',
			sections: [
				{
					title: 'Une règle CSS',
					text: `Une règle CSS a 3 parties :
- le **sélecteur** : quel élément on veut styliser (ex : \`h1\`)
- la **propriété** : ce qu’on veut changer (ex : \`color\`)
- la **valeur** : comment on le change (ex : \`red\`)
On écrit : \`h1 { color: red; }\`. N’oublie pas les **deux-points** et le **point-virgule** !
Clique sur l’onglet **CSS** de l’exemple pour voir le code.`,
					example: { html: '<h1>Je suis un titre</h1>\n<p>Et moi un paragraphe.</p>', css: 'h1 {\n  color: red;\n}\n\np {\n  color: blue;\n}' }
				},
				{
					title: 'Plusieurs propriétés',
					text: `On peut mettre autant de propriétés qu’on veut dans une règle, une par ligne.`,
					example: { html: '<h1>Stylé !</h1>', css: 'h1 {\n  color: white;\n  background-color: purple;\n  font-size: 50px;\n}' }
				}
			],
			quiz: {
				question: 'Quelle règle CSS est correctement écrite ?',
				options: ['h1 = color: red', 'h1 { color: red; }', '<h1 color="red">', 'h1 ( color red )'],
				answer: 1,
				explain: 'Sélecteur, accolades, propriété, deux-points, valeur, point-virgule : h1 { color: red; }'
			},
			exercise: {
				instructions: 'Dans l’onglet **CSS**, change la couleur du titre `h1` et celle du paragraphe `p` (deux couleurs **différentes**). Idées : `red`, `green`, `orange`, `hotpink`, `teal`…',
				mode: 'css',
				starterHtml: '<h1>Mon super titre</h1>\n<p>Un paragraphe tout simple.</p>\n',
				starterCss: '/* Écris ton CSS ici 👇 */\n',
				checks: [
					{ label: 'Le titre h1 a une couleur', test: (c) => colored(c, 'h1') },
					{ label: 'Le paragraphe p a une couleur', test: (c) => colored(c, 'p') },
					{ label: 'Les deux couleurs sont différentes', test: (c) => style(c, 'h1', 'color') !== style(c, 'p', 'color') }
				],
				hints: ['Pour le titre : h1 { color: orange; }', 'Ajoute une deuxième règle en dessous pour p.'],
				solutionHtml: '<h1>Mon super titre</h1>\n<p>Un paragraphe tout simple.</p>\n',
				solutionCss: 'h1 {\n  color: orange;\n}\n\np {\n  color: teal;\n}\n'
			}
		},
		{
			id: 'couleurs',
			difficulty: 1,
			title: 'Les couleurs',
			emoji: '🌈',
			minutes: 7,
			intro: 'Il existe plein de façons d’écrire une couleur en CSS. Les pros utilisent surtout les codes **hexadécimaux**.',
			sections: [
				{
					title: '3 façons d’écrire une couleur',
					text: `- par son **nom** : \`tomato\`, \`gold\`, \`navy\`… (il y en a 140 !)
- en **hexadécimal** : \`#ff6347\` (un # suivi de 6 caractères : rouge, vert, bleu)
- en **rgb** : \`rgb(255, 99, 71)\` (rouge, vert, bleu entre 0 et 255)`,
					example: {
						html: '<p class="a">tomato</p>\n<p class="b">#ff6347</p>\n<p class="c">rgb(255, 99, 71)</p>',
						css: '.a { color: tomato; }\n.b { color: #ff6347; }\n.c { color: rgb(255, 99, 71); }'
					}
				},
				{
					title: 'Couleur du texte vs couleur du fond',
					text: `- \`color\` change la couleur du **texte**
- \`background-color\` change la couleur du **fond**
Astuce : mets \`background-color\` sur \`body\` pour colorer toute la page.`,
					example: { html: '<h1>Mode nuit 🌙</h1>\n<p>Plus reposant pour les yeux.</p>', css: 'body {\n  background-color: #1e1e2e;\n  color: #cdd6f4;\n}\n\nh1 {\n  color: #f5c2e7;\n}' }
				}
			],
			quiz: {
				question: 'Quelle propriété change la couleur du FOND ?',
				options: ['color', 'background-color', 'fill', 'font-color'],
				answer: 1,
				explain: 'background-color = couleur de fond. color = couleur du texte.'
			},
			exercise: {
				instructions:
					'Crée le thème de ton équipe préférée : un **fond** de page (`body`), une couleur pour le `h1` et un **fond coloré** pour le `p`. Utilise au moins **un code hexadécimal** (`#...`).',
				mode: 'css',
				starterHtml: '<h1>Allez les bleus !</h1>\n<p>Le meilleur club de tous les temps.</p>\n',
				starterCss: 'body {\n  \n}\n',
				checks: [
					{ label: 'La page (body) a une couleur de fond', test: (c) => bg(c, 'body') },
					{ label: 'Le h1 a une couleur', test: (c) => colored(c, 'h1') },
					{ label: 'Le p a une couleur de fond', test: (c) => bg(c, 'p') },
					{ label: 'Au moins un code hexadécimal (#...)', test: (c) => src(c.css, /#[0-9a-f]{3,8}\b/i) }
				],
				hints: ['body { background-color: #0055a4; }', 'Pour le paragraphe : p { background-color: white; }'],
				solutionHtml: '<h1>Allez les bleus !</h1>\n<p>Le meilleur club de tous les temps.</p>\n',
				solutionCss: 'body {\n  background-color: #0055a4;\n}\n\nh1 {\n  color: white;\n}\n\np {\n  background-color: #ef4135;\n  color: white;\n}\n'
			}
		},
		{
			id: 'texte',
			difficulty: 1,
			title: 'Styliser le texte',
			emoji: '🔤',
			minutes: 7,
			intro: 'Taille, police, alignement… On va donner du caractère à ton texte.',
			sections: [
				{
					title: 'Les propriétés du texte',
					text: `- \`font-size\` : la taille (ex : \`32px\`)
- \`font-family\` : la police (ex : \`Arial\`, \`'Comic Sans MS'\`, \`monospace\`, \`cursive\`)
- \`font-weight\` : l’épaisseur (\`bold\` = gras)
- \`text-align\` : l’alignement (\`left\`, \`center\`, \`right\`)
- \`text-transform: uppercase\` : TOUT EN MAJUSCULES`,
					example: {
						html: '<h1>Game Over</h1>\n<p>Appuie sur Start pour rejouer</p>',
						css: 'h1 {\n  font-size: 60px;\n  font-family: monospace;\n  text-align: center;\n  color: crimson;\n}\n\np {\n  text-align: center;\n  text-transform: uppercase;\n}'
					}
				}
			],
			quiz: {
				question: 'Comment centrer un texte ?',
				options: ['align: middle;', 'text-align: center;', 'center: true;', 'font-align: center;'],
				answer: 1,
				explain: 'text-align: center; centre le texte horizontalement.'
			},
			exercise: {
				instructions:
					'Fais une affiche de film : le titre `h1` doit être **centré** et faire **au moins 40px**, et le paragraphe `p` doit être **en majuscules** (`text-transform`).',
				mode: 'css',
				starterHtml: '<h1>L’Attaque des Pizzas Géantes</h1>\n<p>Bientôt au cinéma… si tu oses.</p>\n',
				starterCss: '',
				checks: [
					{ label: 'Le h1 est centré', test: (c) => style(c, 'h1', 'text-align') === 'center' },
					{ label: 'Le h1 fait au moins 40px', test: (c) => px(style(c, 'h1', 'font-size')) >= 40 },
					{ label: 'Le p est en majuscules', test: (c) => style(c, 'p', 'text-transform') === 'uppercase' }
				],
				hints: ['h1 { text-align: center; font-size: 48px; }', 'p { text-transform: uppercase; }'],
				solutionHtml: '<h1>L’Attaque des Pizzas Géantes</h1>\n<p>Bientôt au cinéma… si tu oses.</p>\n',
				solutionCss: 'h1 {\n  text-align: center;\n  font-size: 48px;\n}\n\np {\n  text-transform: uppercase;\n  text-align: center;\n}\n'
			}
		},
		{
			id: 'polices',
			title: 'Les polices',
			emoji: '🔠',
			minutes: 7,
			difficulty: 1,
			intro: 'La police (la forme des lettres), ça change TOUT : une page de jeu d’horreur ne ressemble pas à une page de pâtisserie !',
			sections: [
				{
					title: 'font-family',
					text: `\`font-family\` choisit la police. Quelques polices présentes sur presque tous les ordis :
- \`Arial\`, \`Verdana\` : simples et lisibles
- \`Georgia\`, \`'Times New Roman'\` : style journal
- \`'Courier New'\`, \`monospace\` : style machine à écrire / code
- \`'Comic Sans MS'\`, \`cursive\` : style BD
- \`Impact\` : gros et épais
Si le nom contient des espaces, on le met **entre guillemets**.`,
					example: {
						html: '<h1>Bienvenue au manoir</h1>\n<p class="a">Arial</p>\n<p class="b">Georgia</p>\n<p class="c">Courier New</p>\n<p class="d">Comic Sans MS</p>\n<p class="e">Impact</p>',
						css: 'h1 { font-family: Impact; color: darkred; }\n.a { font-family: Arial; }\n.b { font-family: Georgia; }\n.c { font-family: \'Courier New\'; }\n.d { font-family: \'Comic Sans MS\'; }\n.e { font-family: Impact; }'
					}
				},
				{
					title: 'Des polices de pro avec Google Fonts',
					text: `Sur [fonts.google.com](https://fonts.google.com) il y a plus de 1 500 polices gratuites ! On en charge une avec \`@import\` tout en haut du CSS, puis on l’utilise avec \`font-family\`.
Essaie de remplacer **Bangers** par **Pacifico**, **Press Start 2P** ou **Creepster** (et pareil dans l’URL, avec des + à la place des espaces).`,
					example: {
						html: '<h1>BOOM ! POW !</h1>\n<p>Le super-héros arrive…</p>',
						css: "@import url('https://fonts.googleapis.com/css2?family=Bangers&display=swap');\n\nh1 {\n  font-family: 'Bangers', cursive;\n  font-size: 60px;\n  color: crimson;\n  letter-spacing: 3px;\n}"
					}
				},
				{
					title: 'Gras, italique, espacement',
					text: `- \`font-weight: bold;\` met en gras
- \`font-style: italic;\` met en italique
- \`letter-spacing: 5px;\` espace les lettres`
				}
			],
			quiz: {
				question: 'Quand faut-il mettre le nom d’une police entre guillemets ?',
				options: ['Jamais', 'Toujours', 'Quand il contient des espaces', 'Quand il est en anglais'],
				answer: 2,
				explain: "Par exemple font-family: 'Comic Sans MS'; car le nom contient des espaces."
			},
			exercise: {
				instructions:
					'Crée l’affiche d’un **concert** : le `h1` et le `p` doivent avoir chacun une police (`font-family`), **différentes** l’une de l’autre. Bonus : essaie une police Google Fonts !',
				mode: 'css',
				starterHtml: '<h1>🎸 Rock Festival</h1>\n<p>Samedi 20h • Entrée gratuite</p>\n',
				starterCss: '',
				checks: [
					{ label: 'Le h1 a une police choisie', test: (c) => !style(c, 'h1', 'font-family').startsWith('system-ui') },
					{ label: 'Le p a une police choisie', test: (c) => !style(c, 'p', 'font-family').startsWith('system-ui') },
					{ label: 'Les deux polices sont différentes', test: (c) => style(c, 'h1', 'font-family') !== style(c, 'p', 'font-family') }
				],
				hints: ['h1 { font-family: Impact; }', "p { font-family: 'Courier New'; }"],
				solutionHtml: '<h1>🎸 Rock Festival</h1>\n<p>Samedi 20h • Entrée gratuite</p>\n',
				solutionCss: "h1 {\n  font-family: Impact;\n  font-size: 50px;\n}\n\np {\n  font-family: 'Courier New';\n}\n"
			}
		},
		{
			id: 'images-css',
			title: 'Styliser les images',
			emoji: '📸',
			minutes: 7,
			difficulty: 1,
			intro: 'Les images aussi peuvent être stylisées en CSS : taille, cadre, coins arrondis… et même des **filtres** comme sur Insta !',
			sections: [
				{
					title: 'Taille et cadre',
					text: `- \`width: 200px;\` fixe la largeur (la hauteur suit toute seule)
- \`border: 5px solid white;\` ajoute un cadre
- \`border-radius: 15px;\` arrondit les coins`,
					example: {
						html: '<img class="photo" src="https://picsum.photos/id/1025/400/300" alt="Un carlin">',
						css: 'body {\n  background-color: #eee;\n}\n\n.photo {\n  width: 220px;\n  border: 6px solid white;\n  border-radius: 15px;\n}'
					}
				},
				{
					title: 'Les filtres',
					text: `\`filter\` applique un effet :
- \`grayscale(100%)\` : noir et blanc
- \`sepia(100%)\` : photo ancienne
- \`blur(3px)\` : flou
- \`brightness(150%)\` : plus lumineux
- \`hue-rotate(90deg)\` : change les couleurs 🌈`,
					example: {
						html: '<img class="a" src="https://picsum.photos/id/1080/200/150" alt="Fraises">\n<img class="b" src="https://picsum.photos/id/1080/200/150" alt="Fraises">\n<img class="c" src="https://picsum.photos/id/1080/200/150" alt="Fraises">',
						css: 'img { width: 150px; }\n.a { filter: grayscale(100%); }\n.b { filter: sepia(100%); }\n.c { filter: hue-rotate(120deg); }'
					}
				}
			],
			quiz: {
				question: 'Quel filtre met une image en noir et blanc ?',
				options: ['blur(100%)', 'grayscale(100%)', 'black-white', 'color: gray'],
				answer: 1,
				explain: 'filter: grayscale(100%); retire toutes les couleurs.'
			},
			exercise: {
				instructions:
					'Fais un **cadre photo** : l’image `.photo` doit faire **250px de large maximum**, avoir une **bordure** et des **coins arrondis**. Bonus : ajoute un filtre !',
				mode: 'css',
				starterHtml: '<h2>Photo de vacances 🏖️</h2>\n<img class="photo" src="https://picsum.photos/id/1043/600/400" alt="Paysage de montagne">\n',
				starterCss: '.photo {\n  \n}\n',
				checks: [
					{ label: 'L’image fait 250px de large maximum', test: (c) => { const w = px(style(c, '.photo', 'width')); return w > 0 && w <= 250; } },
					{ label: 'L’image a une bordure', test: (c) => px(style(c, '.photo', 'border-top-width')) > 0 && style(c, '.photo', 'border-top-style') !== 'none' },
					{ label: 'L’image a des coins arrondis', test: (c) => px(style(c, '.photo', 'border-top-left-radius')) > 0 || style(c, '.photo', 'border-top-left-radius').includes('%') }
				],
				hints: ['.photo { width: 250px; }', 'Ajoute border: 5px solid gold; et border-radius: 20px;'],
				solutionHtml: '<h2>Photo de vacances 🏖️</h2>\n<img class="photo" src="https://picsum.photos/id/1043/600/400" alt="Paysage de montagne">\n',
				solutionCss: '.photo {\n  width: 250px;\n  border: 5px solid gold;\n  border-radius: 20px;\n  filter: sepia(60%);\n}\n'
			}
		},
		{
			id: 'fonds',
			title: 'Fonds et dégradés',
			emoji: '🌅',
			minutes: 6,
			difficulty: 1,
			intro: 'Un fond uni, c’est bien. Un **dégradé** ou une **image de fond**, c’est encore mieux !',
			sections: [
				{
					title: 'Les dégradés',
					text: `\`background: linear-gradient(couleur1, couleur2);\` fait un dégradé de haut en bas.
On peut choisir la direction (\`to right\`, \`45deg\`…) et mettre autant de couleurs qu’on veut.`,
					example: {
						html: '<h1>Coucher de soleil</h1>',
						css: 'body {\n  background: linear-gradient(to bottom, #ff7e5f, #feb47b, #ffde59);\n  min-height: 200px;\n}\n\nh1 {\n  color: white;\n  text-align: center;\n}'
					}
				},
				{
					title: 'Une image en fond',
					text: `\`background-image: url(...)\` met une image derrière le contenu. Ajoute \`background-size: cover;\` pour qu’elle remplisse tout l’espace.`,
					example: {
						html: '<div class="banniere">\n  <h1>Aventure 🏔️</h1>\n</div>',
						css: ".banniere {\n  background-image: url('https://picsum.photos/id/1036/800/300');\n  background-size: cover;\n  padding: 60px 20px;\n  text-align: center;\n  color: white;\n}"
					}
				}
			],
			quiz: {
				question: 'Que fait linear-gradient(red, blue) ?',
				options: ['Un fond rouge', 'Un fond qui passe du rouge au bleu', 'Un texte violet', 'Une bordure rouge et bleue'],
				answer: 1,
				explain: 'linear-gradient crée un dégradé qui passe progressivement d’une couleur à l’autre.'
			},
			exercise: {
				instructions:
					'Fais l’écran d’accueil d’un jeu : mets un **dégradé** en fond de la page (`body`), et un titre `h1` **coloré** et **centré**.',
				mode: 'css',
				starterHtml: '<h1>🕹️ PIXEL QUEST</h1>\n<p>Appuie sur Start</p>\n',
				starterCss: 'body {\n  min-height: 250px;\n}\n',
				checks: [
					{ label: 'Le body a un dégradé (linear-gradient)', test: (c) => style(c, 'body', 'background-image').includes('gradient') },
					{ label: 'Le h1 a une couleur', test: (c) => colored(c, 'h1') },
					{ label: 'Le h1 est centré', test: (c) => style(c, 'h1', 'text-align') === 'center' }
				],
				hints: ['body { background: linear-gradient(purple, black); }', 'h1 { color: yellow; text-align: center; }'],
				solutionHtml: '<h1>🕹️ PIXEL QUEST</h1>\n<p>Appuie sur Start</p>\n',
				solutionCss: 'body {\n  min-height: 250px;\n  background: linear-gradient(purple, black);\n  color: white;\n  text-align: center;\n}\n\nh1 {\n  color: yellow;\n  text-align: center;\n}\n'
			}
		},
		{
			id: 'classes',
			difficulty: 2,
			title: 'Classes et id',
			emoji: '🏷️',
			minutes: 8,
			intro: 'Et si on veut styliser **un seul** paragraphe, et pas tous ? On lui donne une **étiquette** !',
			sections: [
				{
					title: 'Les classes',
					text: `En HTML on ajoute \`class="nom"\` à une balise. En CSS, on la sélectionne avec un **point** : \`.nom\`.
Plusieurs éléments peuvent avoir la même classe.`,
					example: {
						html: '<p>Paragraphe normal</p>\n<p class="alerte">Attention, danger !</p>\n<p class="alerte">Encore un danger !</p>',
						css: '.alerte {\n  color: white;\n  background-color: red;\n}'
					}
				},
				{
					title: 'Les id',
					text: `Un \`id\` est **unique** : un seul élément de la page peut l’avoir. En CSS, on le sélectionne avec un **dièse** : \`#nom\`.`,
					example: { html: '<h1 id="logo">MonSite</h1>', css: '#logo {\n  color: gold;\n  background-color: black;\n}' }
				}
			],
			quiz: {
				question: 'Comment sélectionner la classe « bonus » en CSS ?',
				options: ['#bonus', 'bonus', '.bonus', '<bonus>'],
				answer: 2,
				explain: 'Un point pour une classe (.bonus), un dièse pour un id (#bonus).'
			},
			exercise: {
				instructions:
					'Dans le HTML, il y a déjà des classes et un id. Écris le CSS pour que : les éléments `.important` soient en **rouge**, les `.bonus` aient un **fond** coloré, et le titre `#titre` ait une **couleur**.',
				mode: 'css',
				starterHtml:
					'<h1 id="titre">Règles du jeu</h1>\n<p class="important">Ne jamais toucher la lave.</p>\n<p>Tu as 3 vies.</p>\n<p class="bonus">Les étoiles donnent une vie en plus !</p>\n<p class="important">Le boss arrive au niveau 5.</p>\n',
				starterCss: '',
				checks: [
					{ label: 'Les .important sont rouges', test: (c) => qa(c, '.important').length > 0 && qa(c, '.important').every((e) => isRed(c.win.getComputedStyle(e).color)) },
					{ label: 'Le .bonus a une couleur de fond', test: (c) => bg(c, '.bonus') },
					{ label: 'Le #titre a une couleur', test: (c) => colored(c, '#titre') },
					{ label: 'Le paragraphe sans classe n’a pas changé', test: (c) => !colored(c, 'p:not([class])') }
				],
				hints: ['.important { color: red; }', 'Pour l’id : #titre { color: purple; }'],
				solutionHtml:
					'<h1 id="titre">Règles du jeu</h1>\n<p class="important">Ne jamais toucher la lave.</p>\n<p>Tu as 3 vies.</p>\n<p class="bonus">Les étoiles donnent une vie en plus !</p>\n<p class="important">Le boss arrive au niveau 5.</p>\n',
				solutionCss: '#titre {\n  color: purple;\n}\n\n.important {\n  color: red;\n}\n\n.bonus {\n  background-color: gold;\n}\n'
			}
		},
		{
			id: 'liens-listes',
			title: 'Liens et listes stylés',
			emoji: '💫',
			minutes: 6,
			difficulty: 2,
			intro: 'Les liens bleus soulignés et les puces noires, c’est un peu 1995… On va les relooker !',
			sections: [
				{
					title: 'Relooker les liens',
					text: `- \`text-decoration: none;\` enlève le soulignement
- \`color\` change leur couleur (par défaut ils sont bleus)`,
					example: {
						html: '<a href="#">Lien normal</a><br>\n<a class="joli" href="#">Lien relooké</a>',
						css: '.joli {\n  color: hotpink;\n  text-decoration: none;\n  font-weight: bold;\n}'
					}
				},
				{
					title: 'Changer les puces',
					text: `\`list-style-type\` change les puces : \`square\` (carré), \`circle\` (rond vide), \`none\` (rien), ou même un emoji avec \`'⭐ '\` !`,
					example: {
						html: '<ul class="a"><li>Carré</li><li>Carré</li></ul>\n<ul class="b"><li>Étoile</li><li>Étoile</li></ul>',
						css: ".a { list-style-type: square; }\n.b { list-style-type: '⭐ '; }"
					}
				}
			],
			quiz: {
				question: 'Comment enlever le soulignement d’un lien ?',
				options: ['underline: no;', 'text-decoration: none;', 'link-style: none;', 'border: none;'],
				answer: 1,
				explain: 'text-decoration: none; retire le soulignement.'
			},
			exercise: {
				instructions:
					'Relooke la liste de tes chaînes préférées : change les **puces** de la liste (`list-style-type`), et pour les liens `a` : enlève le **soulignement** et change leur **couleur**.',
				mode: 'css',
				starterHtml: '<h2>Mes chaînes préférées</h2>\n<ul>\n  <li><a href="#">Chaîne de jeux vidéo</a></li>\n  <li><a href="#">Chaîne de dessin</a></li>\n  <li><a href="#">Chaîne de sciences</a></li>\n</ul>\n',
				starterCss: '',
				checks: [
					{ label: 'Les puces ont changé', test: (c) => style(c, 'ul', 'list-style-type') !== 'disc' },
					{ label: 'Les liens ne sont plus soulignés', test: (c) => !style(c, 'a', 'text-decoration-line').includes('underline') },
					{ label: 'Les liens ont une nouvelle couleur', test: (c) => !['rgb(0, 0, 238)', 'rgb(0, 0, 0)'].includes(style(c, 'a', 'color')) }
				],
				hints: ["ul { list-style-type: '🔥 '; }", 'a { color: purple; text-decoration: none; }'],
				solutionHtml: '<h2>Mes chaînes préférées</h2>\n<ul>\n  <li><a href="#">Chaîne de jeux vidéo</a></li>\n  <li><a href="#">Chaîne de dessin</a></li>\n  <li><a href="#">Chaîne de sciences</a></li>\n</ul>\n',
				solutionCss: "ul {\n  list-style-type: '🔥 ';\n}\n\na {\n  color: purple;\n  text-decoration: none;\n  font-weight: bold;\n}\n"
			}
		},
		{
			id: 'boites',
			difficulty: 2,
			title: 'Le modèle de boîte',
			emoji: '📦',
			minutes: 9,
			intro: 'Secret de pro : en CSS, **tout est une boîte** ! Et chaque boîte a 3 couches autour de son contenu.',
			sections: [
				{
					title: 'padding, border, margin',
					text: `- \`padding\` : l’espace **à l’intérieur** de la boîte (entre le contenu et la bordure)
- \`border\` : la **bordure** (ex : \`3px solid black\` = épaisseur, style, couleur)
- \`margin\` : l’espace **à l’extérieur** (entre la boîte et ses voisins)
Joue avec les valeurs pour bien voir la différence !`,
					example: {
						html: '<div class="boite">Je suis une boîte</div>\n<div class="boite">Moi aussi</div>',
						css: '.boite {\n  background-color: lightblue;\n  padding: 20px;\n  border: 4px solid navy;\n  margin: 15px;\n}'
					}
				},
				{
					title: 'Largeur et styles de bordure',
					text: `\`width\` fixe la largeur. Pour la bordure, essaie les styles \`solid\`, \`dashed\`, \`dotted\`, \`double\`.`,
					example: { html: '<div class="ticket">🎟️ Ticket VIP</div>', css: '.ticket {\n  width: 200px;\n  padding: 15px;\n  border: 3px dashed hotpink;\n}' }
				}
			],
			quiz: {
				question: 'Quelle propriété ajoute de l’espace À L’INTÉRIEUR de la boîte ?',
				options: ['margin', 'padding', 'border', 'space'],
				answer: 1,
				explain: 'padding = rembourrage intérieur. margin = marge extérieure.'
			},
			exercise: {
				instructions:
					'Crée une **carte de joueur** : la `.carte` doit avoir un **fond**, un `padding` d’au moins **15px**, une **bordure** et une **largeur** (`width`) de 300px maximum.',
				mode: 'css',
				starterHtml: '<div class="carte">\n  <h2>⚡ Pikachu</h2>\n  <p>Type : Électrique</p>\n  <p>Attaque : Éclair</p>\n</div>\n',
				starterCss: '.carte {\n  \n}\n',
				checks: [
					{ label: 'La carte a un fond', test: (c) => bg(c, '.carte') },
					{ label: 'Un padding d’au moins 15px', test: (c) => px(style(c, '.carte', 'padding-top')) >= 15 && px(style(c, '.carte', 'padding-left')) >= 15 },
					{ label: 'Une bordure', test: (c) => px(style(c, '.carte', 'border-top-width')) > 0 && style(c, '.carte', 'border-top-style') !== 'none' },
					{ label: 'Une largeur de 300px maximum', test: (c) => { const w = px(style(c, '.carte', 'width')); return w > 0 && w <= 300; } }
				],
				hints: ['border: 3px solid gold;', '.carte { width: 250px; padding: 20px; background-color: lightyellow; }'],
				solutionHtml: '<div class="carte">\n  <h2>⚡ Pikachu</h2>\n  <p>Type : Électrique</p>\n  <p>Attaque : Éclair</p>\n</div>\n',
				solutionCss: '.carte {\n  width: 250px;\n  padding: 20px;\n  background-color: lightyellow;\n  border: 4px solid gold;\n}\n'
			}
		},
		{
			id: 'arrondis-ombres',
			difficulty: 2,
			title: 'Coins arrondis et ombres',
			emoji: '✨',
			minutes: 7,
			intro: 'Deux propriétés magiques pour un look moderne, comme dans les applis de ton téléphone.',
			sections: [
				{
					title: 'border-radius',
					text: `\`border-radius\` arrondit les coins. Avec \`50%\` sur un carré, on obtient un **rond** !`,
					example: {
						html: '<div class="carre"></div>\n<div class="rond"></div>',
						css: 'div {\n  width: 100px;\n  height: 100px;\n  background-color: orange;\n  margin: 10px;\n  display: inline-block;\n}\n\n.carre { border-radius: 20px; }\n.rond { border-radius: 50%; }'
					}
				},
				{
					title: 'box-shadow',
					text: `\`box-shadow: 0 4px 12px gray;\` ajoute une ombre : décalage horizontal, décalage vertical, flou, couleur.`,
					example: {
						html: '<button class="btn-jeu">JOUER ▶</button>',
						css: '.btn-jeu {\n  font-size: 24px;\n  padding: 15px 30px;\n  color: white;\n  background-color: #8338ec;\n  border: none;\n  border-radius: 12px;\n  box-shadow: 0 6px 0 #4c1d95;\n}'
					}
				}
			],
			quiz: {
				question: 'Quelle valeur de border-radius transforme un carré en cercle ?',
				options: ['100px', 'circle', '50%', 'round'],
				answer: 2,
				explain: 'border-radius: 50%; arrondit tellement les coins qu’on obtient un cercle.'
			},
			exercise: {
				instructions:
					'Rends ce bouton irrésistible : un **fond** coloré, des **coins arrondis**, une **ombre**, et du `padding`. Ensuite, transforme la photo de profil `.avatar` en **rond**.',
				mode: 'css',
				starterHtml: '<img class="avatar" src="https://picsum.photos/id/1025/150/150" alt="Avatar">\n<br><br>\n<button class="cta">S’abonner</button>\n',
				starterCss: '.cta {\n  \n}\n',
				checks: [
					{ label: 'Le bouton a un fond coloré', test: (c) => bg(c, '.cta') },
					{ label: 'Le bouton a des coins arrondis', test: (c) => px(style(c, '.cta', 'border-top-left-radius')) > 0 },
					{ label: 'Le bouton a une ombre', test: (c) => style(c, '.cta', 'box-shadow') !== 'none' },
					{ label: 'Le bouton a du padding', test: (c) => px(style(c, '.cta', 'padding-left')) >= 8 },
					{ label: 'L’avatar est rond (border-radius: 50%)', test: (c) => style(c, '.avatar', 'border-top-left-radius') === '50%' }
				],
				hints: ['.cta { background-color: red; color: white; border-radius: 20px; padding: 10px 25px; }', 'L’ombre : box-shadow: 0 4px 10px gray;   et l’avatar : .avatar { border-radius: 50%; }'],
				solutionHtml: '<img class="avatar" src="https://picsum.photos/id/1025/150/150" alt="Avatar">\n<br><br>\n<button class="cta">S’abonner</button>\n',
				solutionCss: '.cta {\n  background-color: red;\n  color: white;\n  font-size: 18px;\n  border: none;\n  border-radius: 20px;\n  padding: 10px 25px;\n  box-shadow: 0 4px 10px gray;\n}\n\n.avatar {\n  border-radius: 50%;\n}\n'
			}
		},
		{
			id: 'survol',
			difficulty: 2,
			title: 'Survol et animations',
			emoji: '🎬',
			minutes: 9,
			intro: 'Le moment le plus fun : rendre ta page **vivante** quand on passe la souris dessus !',
			sections: [
				{
					title: ':hover',
					text: `\`:hover\` s’applique **seulement quand la souris est au-dessus** de l’élément. Passe ta souris sur le bouton !`,
					example: {
						html: '<button class="b">Survole-moi</button>',
						css: '.b {\n  font-size: 20px;\n  padding: 10px 20px;\n  background-color: dodgerblue;\n  color: white;\n  border: none;\n  border-radius: 8px;\n}\n\n.b:hover {\n  background-color: orange;\n}'
					}
				},
				{
					title: 'transition et transform',
					text: `- \`transition: 0.3s;\` rend le changement **progressif** (au lieu d’être brutal)
- \`transform: scale(1.2)\` agrandit, \`rotate(10deg)\` tourne, \`translateY(-5px)\` fait monter`,
					example: {
						html: '<div class="carte">🃏</div>',
						css: '.carte {\n  font-size: 60px;\n  width: 100px;\n  text-align: center;\n  background-color: white;\n  border-radius: 12px;\n  box-shadow: 0 2px 8px gray;\n  transition: 0.3s;\n}\n\n.carte:hover {\n  transform: rotate(10deg) scale(1.2);\n}'
					}
				}
			],
			quiz: {
				question: 'Que fait transition: 0.5s; ?',
				options: ['Attend 0.5s avant d’afficher la page', 'Rend le changement de style progressif', 'Fait clignoter l’élément', 'Rien du tout'],
				answer: 1,
				explain: 'transition anime le passage d’un style à l’autre (par exemple au survol) pendant la durée indiquée.'
			},
			exercise: {
				instructions:
					'Rends les cartes de jeu interactives : au **survol** (`.jeu:hover`), elles doivent changer (couleur, taille, rotation… à toi de choisir) et le changement doit être **progressif** grâce à `transition`.',
				mode: 'css',
				starterHtml: '<div class="jeux">\n  <div class="jeu">🏎️ Course</div>\n  <div class="jeu">⚔️ Aventure</div>\n  <div class="jeu">🧩 Puzzle</div>\n</div>\n',
				starterCss: '.jeux {\n  display: flex;\n  gap: 15px;\n}\n\n.jeu {\n  padding: 20px;\n  background-color: #ffd6e8;\n  border-radius: 12px;\n}\n',
				checks: [
					{ label: 'Une règle .jeu:hover existe', test: (c) => hasRule(c, (s) => /\.jeu:hover/.test(s)) },
					{ label: 'La règle :hover change au moins une propriété', test: (c) => hasRule(c, (s, r) => /\.jeu:hover/.test(s) && r.style.length > 0) },
					{ label: 'Les .jeu ont une transition', test: (c) => style(c, '.jeu', 'transition-duration').split(',').some((d) => parseFloat(d) > 0) }
				],
				hints: ['.jeu:hover { transform: scale(1.1); background-color: hotpink; }', 'Dans la règle .jeu (pas celle du hover), ajoute : transition: 0.3s;'],
				solutionHtml: '<div class="jeux">\n  <div class="jeu">🏎️ Course</div>\n  <div class="jeu">⚔️ Aventure</div>\n  <div class="jeu">🧩 Puzzle</div>\n</div>\n',
				solutionCss: '.jeux {\n  display: flex;\n  gap: 15px;\n}\n\n.jeu {\n  padding: 20px;\n  background-color: #ffd6e8;\n  border-radius: 12px;\n  transition: 0.3s;\n}\n\n.jeu:hover {\n  background-color: hotpink;\n  transform: translateY(-8px) rotate(-3deg);\n}\n'
			}
		},
		{
			id: 'flexbox',
			difficulty: 3,
			title: 'Bonus : Flexbox',
			emoji: '🧲',
			minutes: 10,
			intro: '🌶️ **Leçon bonus**, un peu plus difficile ! Mettre des éléments **côte à côte**, les centrer, les espacer… Flexbox est LA technique des pros. Pas de panique si ça ne marche pas du premier coup.',
			sections: [
				{
					title: 'display: flex',
					text: `On met \`display: flex;\` sur le **parent** (la boîte qui contient les autres). Ses enfants se mettent alors **en ligne** !
- \`gap\` : l’espace entre les enfants
- \`justify-content\` : comment les répartir (\`center\`, \`space-between\`, \`space-around\`…)
- \`align-items: center\` : les centrer verticalement`,
					example: {
						html: '<div class="rangee">\n  <div class="item">🍎</div>\n  <div class="item">🍌</div>\n  <div class="item">🍇</div>\n</div>',
						css: '.rangee {\n  display: flex;\n  gap: 10px;\n  justify-content: center;\n  background-color: #eee;\n  padding: 10px;\n}\n\n.item {\n  font-size: 40px;\n  background-color: white;\n  padding: 10px;\n  border-radius: 10px;\n}'
					}
				},
				{
					title: 'En colonne ou en ligne ?',
					text: `\`flex-direction: column;\` empile les enfants verticalement. \`flex-wrap: wrap;\` les fait passer à la ligne s’il n’y a plus de place. Essaie de changer \`justify-content\` dans l’exemple du dessus !`
				}
			],
			quiz: {
				question: 'Sur quel élément met-on display: flex ?',
				options: ['Sur chaque enfant', 'Sur le parent qui contient les éléments', 'Sur le body uniquement', 'Sur le <head>'],
				answer: 1,
				explain: 'display: flex se met sur le conteneur (le parent). Ce sont ses enfants qui se placent.'
			},
			exercise: {
				instructions:
					'Fais un menu de navigation : les liens dans `.menu` doivent être **côte à côte** (flex), avec un **espace** entre eux (`gap`) et **centrés** (`justify-content`). Le menu doit avoir un **fond**.',
				mode: 'css',
				starterHtml: '<nav class="menu">\n  <a href="#">🏠 Accueil</a>\n  <a href="#">🎮 Jeux</a>\n  <a href="#">🎵 Musique</a>\n  <a href="#">📞 Contact</a>\n</nav>\n',
				starterCss: '.menu {\n  \n}\n\n.menu a {\n  color: white;\n  text-decoration: none;\n}\n',
				checks: [
					{ label: 'Le menu est en display: flex', test: (c) => style(c, '.menu', 'display') === 'flex' },
					{ label: 'Il y a un espace (gap) entre les liens', test: (c) => px(style(c, '.menu', 'column-gap')) > 0 },
					{ label: 'Les liens sont centrés (justify-content)', test: (c) => ['center', 'space-around', 'space-evenly', 'space-between'].includes(style(c, '.menu', 'justify-content')) },
					{ label: 'Le menu a une couleur de fond', test: (c) => bg(c, '.menu') }
				],
				hints: ['.menu { display: flex; gap: 20px; }', 'Ajoute justify-content: center; et background-color: #222; et un peu de padding.'],
				solutionHtml: '<nav class="menu">\n  <a href="#">🏠 Accueil</a>\n  <a href="#">🎮 Jeux</a>\n  <a href="#">🎵 Musique</a>\n  <a href="#">📞 Contact</a>\n</nav>\n',
				solutionCss: '.menu {\n  display: flex;\n  gap: 20px;\n  justify-content: center;\n  background-color: #222;\n  padding: 15px;\n  border-radius: 10px;\n}\n\n.menu a {\n  color: white;\n  text-decoration: none;\n}\n'
			}
		},
	]
};

export const projetModule: Module = {
	id: 'projet',
	title: 'Projet final',
	emoji: '🏆',
	color: 'accent',
	description: 'Crée TA page fan de A à Z, puis publie-la sur Internet avec Git et GitHub !',
	lessons: [
		{
			id: 'page-fan',
			difficulty: 2,
			title: 'Ma page fan',
			emoji: '🌟',
			minutes: 30,
			intro: 'Le boss final ! Crée une page sur ce que tu adores : un jeu, un sport, un·e artiste, un manga, un animal… **Tout est permis**.',
			sections: [
				{
					title: 'Le plan de bataille',
					text: `- Choisis ton sujet 🎯
- Écris d’abord le **HTML** : un \`<header>\` avec un titre, une image, une liste, un lien…
- Puis passe au **CSS** : couleurs, polices, flexbox, coins arrondis, effets au survol…
- Clique sur **💾 Télécharger index.html** : dans la leçon suivante, tu vas la mettre **en ligne** pour de vrai ! 🌍
Tu peux à tout moment revenir aux leçons ou regarder le **Mémo**.`
				}
			],
			exercise: {
				instructions: 'Construis ta page fan. Chaque mission validée te rapproche du titre de **Légende du Web** !',
				mode: 'css',
				xp: 150,
				downloadable: true,
				starterHtml: '<header>\n  <h1>Mon sujet préféré</h1>\n</header>\n\n<main>\n  \n</main>\n',
				starterCss: 'body {\n  \n}\n',
				checks: [
					{ label: 'HTML : un <header> avec un <h1>', test: (c) => hasText(c, 'header h1') },
					{ label: 'HTML : au moins une image avec alt', test: (c) => qa(c, 'img').some((i) => (i.getAttribute('alt') ?? '').trim()) },
					{ label: 'HTML : une liste avec au moins 3 éléments', test: (c) => count(c, 'ul > li') >= 3 || count(c, 'ol > li') >= 3 },
					{ label: 'HTML : au moins un lien', test: (c) => has(c, 'a[href]') },
					{ label: 'CSS : un fond pour la page', test: (c) => bg(c, 'body') },
					{ label: 'CSS : une police choisie (font-family)', test: (c) => anyEl(c, (s) => !s.fontFamily.startsWith('system-ui')) || !style(c, 'body', 'font-family').startsWith('system-ui') },
					{ label: 'CSS : des coins arrondis quelque part', test: (c) => anyEl(c, (s) => parseFloat(s.borderTopLeftRadius) > 0) },
					{ label: 'CSS : un effet au survol (:hover)', test: (c) => hasRule(c, (s) => s.includes(':hover')) }
				],
				hints: [
					'Commence simple : un titre, une image, une liste de 3 faits sur ton sujet.',
					'Pour la police : body { font-family: Verdana; } (ou une police Google Fonts !)',
					'Pour le hover : img:hover { transform: scale(1.05); }'
				],
				solutionHtml:
					'<header>\n  <h1>🐉 Les dragons</h1>\n  <p>Tout sur les créatures les plus cool de l’univers</p>\n</header>\n\n<main>\n  <section class="galerie">\n    <img src="https://picsum.photos/id/1039/250/160" alt="Une cascade">\n    <img src="https://picsum.photos/id/1043/250/160" alt="Une montagne">\n  </section>\n\n  <h2>3 faits incroyables</h2>\n  <ul>\n    <li>Ils crachent du feu 🔥</li>\n    <li>Ils gardent des trésors 💎</li>\n    <li>Ils volent super vite 🌪️</li>\n  </ul>\n\n  <a href="https://fr.wikipedia.org/wiki/Dragon" target="_blank">En savoir plus</a>\n</main>\n',
				solutionCss:
					'body {\n  background-color: #1a1a2e;\n  color: #eee;\n  font-family: Verdana, sans-serif;\n  padding: 20px;\n}\n\nheader {\n  text-align: center;\n  background-color: #e94560;\n  padding: 20px;\n  border-radius: 16px;\n}\n\n.galerie {\n  display: flex;\n  gap: 15px;\n  justify-content: center;\n  margin: 20px 0;\n}\n\n.galerie img {\n  border-radius: 12px;\n  transition: 0.3s;\n}\n\n.galerie img:hover {\n  transform: scale(1.08) rotate(2deg);\n}\n\na {\n  color: #ffd166;\n}\n'
			}
		},
		{
			id: 'publier',
			difficulty: 2,
			title: 'Mettre ma page en ligne',
			emoji: '🌍',
			minutes: 30,
			intro: 'Dernière étape : publier ta page sur Internet, avec une **vraie adresse** que tu pourras envoyer à tes potes et à ta famille ! Pour ça, on va utiliser **Git** et **GitHub**, les outils de tous les développeurs du monde.',
			sections: [
				{
					title: 'Git, c’est quoi ?',
					text: `**Git** est une machine à remonter le temps pour ton code. 🕰️
Chaque fois que tu enregistres une étape de ton travail, Git garde une **photo** de tes fichiers. Si tu casses tout, tu peux revenir en arrière !
Le vocabulaire à connaître :
- **dépôt** (en anglais : repository, ou repo) : le dossier de ton projet, suivi par Git
- **commit** : une sauvegarde, avec un petit message qui dit ce que tu as changé (ex : « Ajout de la galerie »)
- **push** : envoyer tes commits sur Internet
- **main** : la branche principale, la version « officielle » de ton projet`
				},
				{
					title: 'GitHub et GitHub Pages',
					text: `**GitHub** est un site qui garde tes dépôts Git en ligne. Plus de 100 millions de développeurs l’utilisent !
Et il a un super pouvoir : **GitHub Pages**. Il transforme un dépôt qui contient un fichier \`index.html\` en un **vrai site web**, gratuitement, à l’adresse :
\`https://ton-pseudo.github.io/nom-du-depot/\`
Pourquoi \`index.html\` ? Parce que c’est le nom de la page que les navigateurs ouvrent **par défaut** quand on arrive sur un site.`
				},
				{
					title: 'Modifier ta page plus tard',
					text: `Tu as amélioré ta page ? Télécharge le nouveau \`index.html\`, puis dans ton dépôt sur GitHub : **Add file → Upload files**, glisse le fichier, écris un message de commit et clique **Commit changes**.
Ta page se met à jour toute seule en une minute ou deux.
Dans l’onglet **Commits** de ton dépôt, tu vois toutes tes versions : c’est l’historique de Git ! 📜`
				},
				{
					title: 'Bonus : Git comme les pros',
					text: `Les développeurs utilisent souvent Git **en ligne de commande**, dans un terminal. Voici les commandes de base (demande à ton tuteur ou ta tutrice de te montrer !) :
- \`git clone https://github.com/ton-pseudo/ma-page\` : copier un dépôt sur ton ordi
- \`git add index.html\` : préparer un fichier pour le prochain commit
- \`git commit -m "Ajout de la galerie"\` : faire un commit
- \`git push\` : envoyer tes commits sur GitHub
- \`git log\` : voir l’historique

Astuce de pro : si tu appelles ton dépôt \`ton-pseudo.github.io\`, ton site sera directement à l’adresse \`https://ton-pseudo.github.io/\` 😎`
				}
			],
			quiz: {
				question: 'Qu’est-ce qu’un commit ?',
				options: ['Un bug dans le code', 'Une sauvegarde de ton travail avec un message', 'Un site web', 'Un mot de passe GitHub'],
				answer: 1,
				explain: 'Un commit est une sauvegarde (une « photo » de tes fichiers) avec un message qui explique ce qui a changé.'
			},
			publish: {
				xp: 100,
				steps: [
					{
						title: 'Récupère ton fichier index.html',
						text: 'Dans la leçon **Ma page fan** (ou dans le **Bac à sable**), clique sur **💾 Télécharger index.html**. Le fichier arrive dans ton dossier Téléchargements.'
					},
					{
						title: 'Crée ton compte GitHub',
						text: 'Va sur [github.com](https://github.com/signup) et crée un compte, **avec l’aide de ton tuteur ou ta tutrice**. Choisis bien ton pseudo : il sera dans l’adresse de ton site !'
					},
					{
						title: 'Crée un dépôt',
						text: 'En haut à droite, clique sur **+** puis **New repository**. Nom : `ma-page` (sans espaces ni accents). Coche **Public**, puis clique **Create repository**.'
					},
					{
						title: 'Envoie ton fichier (ton premier commit !)',
						text: 'Clique sur le lien **uploading an existing file**, glisse ton `index.html` dans la page. En bas, écris un message de commit, par exemple « Ma première page », puis clique **Commit changes**. 🎉'
					},
					{
						title: 'Active GitHub Pages',
						text: 'Dans ton dépôt, va dans **Settings** puis **Pages** (menu de gauche). Dans **Source**, choisis **Deploy from a branch**, puis la branche **main** et le dossier **/ (root)**. Clique **Save**.'
					},
					{
						title: 'Attends une à deux minutes…',
						text: 'GitHub construit ton site ⏳. Recharge la page **Settings → Pages** : l’adresse de ton site apparaît en haut, avec un bouton **Visit site**.'
					}
				]
			}
		},
	]
};
