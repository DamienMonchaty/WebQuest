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
					'Fais une affiche de film : le titre `h1` doit être **centré** et faire **au moins 40px**, et le paragraphe `p` doit avoir une **autre police** (`font-family`).',
				mode: 'css',
				starterHtml: '<h1>L’Attaque des Pizzas Géantes</h1>\n<p>Bientôt au cinéma… si tu oses.</p>\n',
				starterCss: '',
				checks: [
					{ label: 'Le h1 est centré', test: (c) => style(c, 'h1', 'text-align') === 'center' },
					{ label: 'Le h1 fait au moins 40px', test: (c) => px(style(c, 'h1', 'font-size')) >= 40 },
					{ label: 'Le p a une autre police (font-family)', test: (c) => !style(c, 'p', 'font-family').startsWith('system-ui') }
				],
				hints: ['h1 { text-align: center; font-size: 48px; }', 'p { font-family: cursive; }'],
				solutionHtml: '<h1>L’Attaque des Pizzas Géantes</h1>\n<p>Bientôt au cinéma… si tu oses.</p>\n',
				solutionCss: 'h1 {\n  text-align: center;\n  font-size: 48px;\n}\n\np {\n  font-family: cursive;\n  text-align: center;\n}\n'
			}
		},
		{
			id: 'classes',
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
			id: 'boites',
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
			id: 'flexbox',
			title: 'Mise en page avec Flexbox',
			emoji: '🧲',
			minutes: 10,
			intro: 'Mettre des éléments **côte à côte**, les centrer, les espacer… Flexbox est LA technique des pros.',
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
		{
			id: 'survol',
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
		}
	]
};

export const projetModule: Module = {
	id: 'projet',
	title: 'Projet final',
	emoji: '🏆',
	color: 'accent',
	description: 'Utilise tout ce que tu as appris pour créer TA page fan, de A à Z.',
	lessons: [
		{
			id: 'page-fan',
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
- Montre le résultat à ton tuteur ou ta tutrice de stage ! 😎
Tu peux à tout moment revenir aux leçons ou regarder le **Mémo**.`
				}
			],
			exercise: {
				instructions: 'Construis ta page fan. Chaque mission validée te rapproche du titre de **Légende du Web** !',
				mode: 'css',
				xp: 150,
				starterHtml: '<header>\n  <h1>Mon sujet préféré</h1>\n</header>\n\n<main>\n  \n</main>\n',
				starterCss: 'body {\n  \n}\n',
				checks: [
					{ label: 'HTML : un <header> avec un <h1>', test: (c) => hasText(c, 'header h1') },
					{ label: 'HTML : au moins une image avec alt', test: (c) => qa(c, 'img').some((i) => (i.getAttribute('alt') ?? '').trim()) },
					{ label: 'HTML : une liste avec au moins 3 éléments', test: (c) => count(c, 'ul > li') >= 3 || count(c, 'ol > li') >= 3 },
					{ label: 'HTML : au moins un lien', test: (c) => has(c, 'a[href]') },
					{ label: 'CSS : un fond pour la page', test: (c) => bg(c, 'body') },
					{ label: 'CSS : au moins un élément en display: flex', test: (c) => anyEl(c, (s) => s.display === 'flex') },
					{ label: 'CSS : des coins arrondis quelque part', test: (c) => anyEl(c, (s) => parseFloat(s.borderTopLeftRadius) > 0) },
					{ label: 'CSS : un effet au survol (:hover)', test: (c) => hasRule(c, (s) => s.includes(':hover')) }
				],
				hints: [
					'Commence simple : un titre, une image, une liste de 3 faits sur ton sujet.',
					'Pour le flex : mets plusieurs images dans une <div class="galerie"> et .galerie { display: flex; gap: 10px; }',
					'Pour le hover : img:hover { transform: scale(1.05); }'
				],
				solutionHtml:
					'<header>\n  <h1>🐉 Les dragons</h1>\n  <p>Tout sur les créatures les plus cool de l’univers</p>\n</header>\n\n<main>\n  <section class="galerie">\n    <img src="https://picsum.photos/id/1039/250/160" alt="Une cascade">\n    <img src="https://picsum.photos/id/1043/250/160" alt="Une montagne">\n  </section>\n\n  <h2>3 faits incroyables</h2>\n  <ul>\n    <li>Ils crachent du feu 🔥</li>\n    <li>Ils gardent des trésors 💎</li>\n    <li>Ils volent super vite 🌪️</li>\n  </ul>\n\n  <a href="https://fr.wikipedia.org/wiki/Dragon" target="_blank">En savoir plus</a>\n</main>\n',
				solutionCss:
					'body {\n  background-color: #1a1a2e;\n  color: #eee;\n  font-family: Verdana, sans-serif;\n  padding: 20px;\n}\n\nheader {\n  text-align: center;\n  background-color: #e94560;\n  padding: 20px;\n  border-radius: 16px;\n}\n\n.galerie {\n  display: flex;\n  gap: 15px;\n  justify-content: center;\n  margin: 20px 0;\n}\n\n.galerie img {\n  border-radius: 12px;\n  transition: 0.3s;\n}\n\n.galerie img:hover {\n  transform: scale(1.08) rotate(2deg);\n}\n\na {\n  color: #ffd166;\n}\n'
			}
		}
	]
};
