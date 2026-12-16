import type { Module, Lesson, SqlCtx, ApiCtx } from './types.ts';
import { KIT_SQL, KIT_ROUTES, KIT_HTML, KIT_CSS, KIT_JS } from './kit.ts';

/** Il ne reste plus de ___ à remplacer */
const filled = (code: string) => !code.includes('___');
const NO_BLANK = { label: 'Tu as remplacé tous les ___', test: (c: SqlCtx) => filled(c.sql) };

const AIRCRAFT_NAMES = ['Faucon Rouge', 'Libellule', 'Grand Voyageur', 'Vieux Baron', 'Éclair Bleu', 'Colibri', 'Pixel Express', 'Comète'];

const TOWER_ROUTES = `// Le serveur de la tour de contrôle 🗼 (déjà écrit pour toi)

// Tous les appareils
app.get('/api/aircraft', async (req, res) => {
  const aircraft = await db.all('SELECT * FROM aircraft');
  res.json(aircraft);
});

// Un seul appareil, avec son numéro (id)
app.get('/api/aircraft/:id', async (req, res) => {
  const plane = await db.get('SELECT * FROM aircraft WHERE id = ?', [req.params.id]);
  if (!plane) return res.status(404).json({ erreur: 'Appareil introuvable' });
  res.json(plane);
});
`;

const tested = (c: ApiCtx, url: string, ok = true) => c.history.some((h) => h.url === url && (ok ? h.status < 300 : h.status >= 400));

export const sqlModule: Module = {
	id: 'sql',
	title: 'SQL : la mémoire',
	emoji: '🗄️',
	color: 'info',
	description: 'Range des données dans une base SQLite (des avions et leurs pilotes !) et apprends à les retrouver.',
	lessons: [
		{
			id: 'tables',
			title: 'C’est quoi une base de données ?',
			emoji: '🗄️',
			minutes: 6,
			difficulty: 1,
			intro:
				'Une **base de données**, c’est comme un classeur Excel géant et super rapide. Toutes les applis en ont une : la liste de tes amis, tes scores, tes messages…',
			sections: [
				{
					title: 'Des tables, des lignes, des colonnes',
					text: `Une base contient des **tables** (comme les feuilles d’un classeur). Notre base « aviation » en a deux :
- \`aircraft\` : les appareils (avions, hélicoptères…)
- \`pilot\` : les pilotes
Chaque **colonne** est une information (\`name\`, \`color\`, \`max_speed\`…) et chaque **ligne** est un appareil. Chaque ligne a un \`id\` unique, comme un numéro de carte d’identité.`
				},
				{
					title: 'Parler à la base avec SQL',
					text: `Pour demander quelque chose à la base, on écrit une **requête** en **SQL** (c’est presque de l’anglais) :
\`SELECT * FROM aircraft;\`
veut dire « **montre-moi tout** (\`*\`) **de la table** aircraft ». Le \`;\` termine la requête.
Astuce : à droite de l’éditeur, clique sur le nom d’une table pour voir ce qu’il y a dedans.`
				}
			],
			quiz: {
				question: 'Que veut dire * dans SELECT * FROM aircraft ?',
				options: ['Multiplier', 'Toutes les colonnes', 'La première ligne', 'Une étoile filante'],
				answer: 1,
				explain: '* veut dire « toutes les colonnes ».'
			},
			sql: {
				instructions:
					'Clique sur **▶ Exécuter** pour voir tous les appareils. Ensuite, remplace `aircraft` par `pilot` pour afficher **tous les pilotes**, et exécute à nouveau.',
				starter: 'SELECT * FROM aircraft;',
				checks: [{ label: 'Ta requête affiche tous les pilotes', test: (c) => c.expect('SELECT * FROM pilot') }],
				hints: ['Change juste le dernier mot : SELECT * FROM pilot;'],
				solution: 'SELECT * FROM pilot;'
			}
		},
		{
			id: 'filtrer',
			title: 'Choisir et filtrer',
			emoji: '🔍',
			minutes: 7,
			difficulty: 1,
			intro: 'Souvent, on ne veut pas tout voir : juste certaines colonnes, et seulement les lignes qui nous intéressent.',
			sections: [
				{
					title: 'Choisir des colonnes',
					text: `Au lieu de \`*\`, écris le nom des colonnes que tu veux, séparées par des virgules :
\`SELECT name, color FROM aircraft;\``
				},
				{
					title: 'Filtrer avec WHERE',
					text: `\`WHERE\` garde seulement les lignes qui respectent une condition :
- \`WHERE type = 'avion'\` : le texte se met entre apostrophes
- \`WHERE max_speed > 500\` : les nombres, sans apostrophes
On peut utiliser \`=\`, \`>\` (plus grand), \`<\` (plus petit).`
				}
			],
			quiz: {
				question: 'Comment n’afficher que les appareils bleus ?',
				options: ['SELECT bleu FROM aircraft;', "SELECT * FROM aircraft WHERE color = 'bleu';", 'SELECT * WHERE bleu;', 'FILTER aircraft bleu;'],
				answer: 1,
				explain: "WHERE color = 'bleu' garde seulement les lignes dont la couleur est bleu."
			},
			sql: {
				instructions: 'Affiche **le nom et la vitesse** des **hélicoptères** seulement. Remplace le `___`, puis exécute.',
				starter: "SELECT name, max_speed\nFROM aircraft\nWHERE type = '___';",
				checks: [
					NO_BLANK,
					{ label: 'On voit le nom et la vitesse des hélicoptères', test: (c) => c.expect("SELECT name, max_speed FROM aircraft WHERE type = 'hélicoptère'") }
				],
				hints: ["Le type s’écrit exactement comme dans la table : 'hélicoptère' (avec l’accent !)", "WHERE type = 'hélicoptère';"],
				solution: "SELECT name, max_speed\nFROM aircraft\nWHERE type = 'hélicoptère';"
			}
		},
		{
			id: 'trier',
			title: 'Trier : le podium des plus rapides',
			emoji: '🏁',
			minutes: 6,
			difficulty: 1,
			intro: 'Qui est le plus rapide ? Pour le savoir, on va **trier** les appareils.',
			sections: [
				{
					title: 'ORDER BY et LIMIT',
					text: `- \`ORDER BY max_speed\` trie du plus petit au plus grand
- \`ORDER BY max_speed DESC\` trie du plus grand au plus petit (DESC = descendant)
- \`LIMIT 3\` garde seulement les 3 premières lignes`
				}
			],
			quiz: {
				question: 'Que fait DESC ?',
				options: ['Ça supprime les lignes', 'Ça trie du plus grand au plus petit', 'Ça décrit la table', 'Ça désactive la requête'],
				answer: 1,
				explain: 'DESC = descendant : du plus grand au plus petit.'
			},
			sql: {
				instructions: 'Fais le **podium** : les **3 appareils les plus rapides**, du plus rapide au moins rapide. Remplace les `___`.',
				starter: 'SELECT name, max_speed\nFROM aircraft\nORDER BY ___ DESC\nLIMIT ___;',
				checks: [
					NO_BLANK,
					{ label: 'Les 3 plus rapides, dans le bon ordre', test: (c) => c.expect('SELECT name, max_speed FROM aircraft ORDER BY max_speed DESC LIMIT 3', true) }
				],
				hints: ['On trie sur la vitesse : ORDER BY max_speed DESC', 'Pour garder 3 lignes : LIMIT 3;'],
				solution: 'SELECT name, max_speed\nFROM aircraft\nORDER BY max_speed DESC\nLIMIT 3;'
			}
		},
		{
			id: 'ajouter',
			title: 'Ajouter ton avion',
			emoji: '✈️',
			minutes: 7,
			difficulty: 1,
			intro: 'Lire, c’est bien. Maintenant, on va **écrire** dans la base : ajoute ton propre appareil à la flotte !',
			sections: [
				{
					title: 'INSERT INTO',
					text: `\`INSERT INTO aircraft (name, color) VALUES ('Fusée', 'rouge');\`
- entre les premières parenthèses : les **colonnes**
- après \`VALUES\` : les **valeurs**, dans le même ordre
Pas besoin de donner l’\`id\` : la base choisit le numéro suivant toute seule.`
				}
			],
			quiz: {
				question: 'Où met-on les valeurs dans un INSERT ?',
				options: ['Après FROM', 'Après VALUES', 'Après WHERE', 'Après SELECT'],
				answer: 1,
				explain: 'INSERT INTO table (colonnes) VALUES (valeurs);'
			},
			sql: {
				instructions: 'Ajoute **ton propre avion** : invente-lui un nom et une couleur (remplace les `___`). Le `SELECT` en dessous affiche la flotte pour vérifier.',
				starter: "INSERT INTO aircraft (name, type, color, max_speed, seats)\nVALUES ('___', 'avion', '___', 500, 2);\n\nSELECT * FROM aircraft;",
				checks: [
					NO_BLANK,
					{ label: 'La flotte a maintenant 9 appareils', test: (c) => c.count('aircraft') === 9 },
					{ label: 'Ton avion a un nom', test: (c) => String(c.rows('SELECT name FROM aircraft WHERE id = 9')[0]?.name ?? '').trim().length > 0 },
					{ label: 'Le SELECT montre ton avion dans la liste', test: (c) => c.last?.rows.length === 9 }
				],
				hints: ["Remplace les ___ entre les apostrophes, par exemple 'Super Faucon' et 'noir'", 'Garde bien les apostrophes autour du texte et le ; à la fin'],
				solution: "INSERT INTO aircraft (name, type, color, max_speed, seats)\nVALUES ('Super Faucon', 'avion', 'noir', 500, 2);\n\nSELECT * FROM aircraft;"
			}
		},
		{
			id: 'liaison',
			title: 'Relier les pilotes et les avions',
			emoji: '🔗',
			minutes: 10,
			difficulty: 2,
			intro: 'Les deux tables sont **reliées** : chaque pilote pilote un appareil. C’est LE super-pouvoir des bases de données.',
			sections: [
				{
					title: 'La liaison',
					text: `Dans la table \`pilot\`, la colonne \`aircraft_id\` contient l’**id** d’un appareil de la table \`aircraft\`.
Exemple : Lina a \`aircraft_id = 1\`, donc elle pilote l’appareil n°1, le Faucon Rouge.
Ça s’appelle une **clé étrangère** : un lien d’une table vers une autre. Comme ça, on ne recopie pas toutes les infos de l’avion dans chaque pilote.`
				},
				{
					title: 'JOIN : coller deux tables',
					text: `\`SELECT pilot.name, aircraft.name FROM pilot JOIN aircraft ON pilot.aircraft_id = aircraft.id;\`
Pour chaque pilote, la base va chercher l’appareil dont l’\`id\` est égal à son \`aircraft_id\`.
On écrit \`table.colonne\` (par exemple \`pilot.name\`) parce que les deux tables ont une colonne \`name\`.
Max n’a pas encore d’appareil (son \`aircraft_id\` est vide : NULL), donc il n’apparaît pas.`
				}
			],
			quiz: {
				question: 'Que contient la colonne pilot.aircraft_id ?',
				options: ['Le nom de l’avion', 'L’id d’un appareil de la table aircraft', 'L’âge du pilote', 'Le mot de passe du pilote'],
				answer: 1,
				explain: 'aircraft_id contient le numéro (id) de l’appareil : c’est la liaison entre les deux tables.'
			},
			sql: {
				instructions: 'Affiche chaque pilote avec **le nom de son appareil** et **son type**. Complète la liaison après `ON`.',
				starter: 'SELECT pilot.name, aircraft.name, aircraft.type\nFROM pilot\nJOIN aircraft ON pilot.aircraft_id = ___;',
				checks: [
					NO_BLANK,
					{
						label: 'Chaque pilote est affiché avec son appareil',
						test: (c) => c.expect('SELECT pilot.name, aircraft.name, aircraft.type FROM pilot JOIN aircraft ON pilot.aircraft_id = aircraft.id')
					}
				],
				hints: ['La liaison relie aircraft_id (dans pilot) à id (dans aircraft)', 'ON pilot.aircraft_id = aircraft.id;'],
				solution: 'SELECT pilot.name, aircraft.name, aircraft.type\nFROM pilot\nJOIN aircraft ON pilot.aircraft_id = aircraft.id;'
			}
		},
		{
			id: 'mon-pilote',
			title: 'Bonus : toi, pilote de ton avion',
			emoji: '🧑‍✈️',
			minutes: 8,
			difficulty: 3,
			intro: '🌶️ **Leçon bonus.** On combine tout : ajoute ton avion, puis ajoute-toi comme pilote de cet avion !',
			sections: [
				{
					title: 'Deux INSERT reliés',
					text: `D’abord on ajoute l’avion : comme il y a déjà 8 appareils, le tien aura l’**id 9**.
Ensuite on ajoute le pilote avec \`aircraft_id = 9\` : c’est la liaison vers ton avion.
Les lignes qui commencent par \`--\` sont des **commentaires** : la base les ignore.`
				}
			],
			sql: {
				instructions: 'Remplace les `___` : le nom de ton avion, ton prénom, ton surnom de pilote, et le numéro de ton avion pour la liaison.',
				starter:
					"-- 1. Ton avion (il aura l'id 9)\nINSERT INTO aircraft (name, type, color, max_speed, seats)\nVALUES ('___', 'avion', 'noir', 600, 2);\n\n-- 2. Toi, pilote de l'avion n°9\nINSERT INTO pilot (name, nickname, age, aircraft_id)\nVALUES ('___', '___', 14, ___);\n\n-- 3. La preuve !\nSELECT pilot.name, aircraft.name\nFROM pilot\nJOIN aircraft ON pilot.aircraft_id = aircraft.id;",
				checks: [
					NO_BLANK,
					{ label: 'Ton avion est dans la table aircraft', test: (c) => c.count('aircraft') === 9 },
					{ label: 'Tu es dans la table pilot', test: (c) => c.count('pilot') === 9 },
					{ label: 'Ton pilote est relié à ton avion (aircraft_id = 9)', test: (c) => c.rows('SELECT aircraft_id FROM pilot WHERE id = 9')[0]?.aircraft_id === 9 },
					{ label: 'La jointure t’affiche avec ton avion', test: (c) => c.last?.rows.length === 8 }
				],
				hints: ['Pour aircraft_id, mets le numéro de ton avion : 9 (sans apostrophes, c’est un nombre)', "VALUES ('Lina', 'Ace', 14, 9);"],
				solution:
					"-- 1. Ton avion (il aura l'id 9)\nINSERT INTO aircraft (name, type, color, max_speed, seats)\nVALUES ('Super Faucon', 'avion', 'noir', 600, 2);\n\n-- 2. Toi, pilote de l'avion n°9\nINSERT INTO pilot (name, nickname, age, aircraft_id)\nVALUES ('Lina', 'Ace', 14, 9);\n\n-- 3. La preuve !\nSELECT pilot.name, aircraft.name\nFROM pilot\nJOIN aircraft ON pilot.aircraft_id = aircraft.id;"
			}
		}
	]
};

export const apiModule: Module = {
	id: 'api',
	title: 'API : le serveur',
	emoji: '🛰️',
	color: 'success',
	description: 'Crée un mini serveur qui envoie les données de ta base à ta page web.',
	lessons: [
		{
			id: 'c-est-quoi',
			title: 'C’est quoi une API ?',
			emoji: '🛰️',
			minutes: 8,
			difficulty: 1,
			intro:
				'Quand une appli météo affiche la température, elle la demande à un **serveur** grâce à une **API**. Une API, c’est comme un serveur au restaurant : tu passes commande (la **requête**), il va en cuisine (la base de données) et te rapporte ton plat (la **réponse**). 🍽️',
			sections: [
				{
					title: 'Requête et réponse',
					text: `Une **requête**, c’est :
- une **méthode** : \`GET\` pour lire, \`POST\` pour ajouter
- une **adresse** : par exemple \`/api/aircraft\`
La **réponse**, c’est :
- un **code** : \`200\` = OK, \`404\` = introuvable, \`500\` = le serveur a planté
- des **données**, en général au format **JSON**`
				},
				{
					title: 'Le JSON',
					text: `Le JSON est le format préféré des API :
\`{ "name": "Faucon Rouge", "max_speed": 420 }\`
Des accolades, des \`"clés": valeurs\`. Une liste se met entre crochets : \`[ ... ]\`.
C’est exactement ce que tu vas voir dans le testeur !`
				}
			],
			quiz: {
				question: 'Que veut dire le code 404 ?',
				options: ['Tout va bien', 'Introuvable', 'Le serveur est en feu', 'Il y a 404 avions'],
				answer: 1,
				explain: '404 = la chose demandée n’existe pas. Tu l’as sûrement déjà vu sur des sites !'
			},
			api: {
				mode: 'tester',
				instructions:
					'Le serveur de la tour de contrôle est déjà prêt (son code est à gauche, juste à lire). Clique sur les **3 requêtes** du testeur et regarde les réponses.',
				starterRoutes: TOWER_ROUTES,
				solutionRoutes: TOWER_ROUTES,
				buttons: [
					{ method: 'GET', url: '/api/aircraft' },
					{ method: 'GET', url: '/api/aircraft/3' },
					{ method: 'GET', url: '/api/aircraft/99' }
				],
				checks: [
					{ label: 'Demander la liste de tous les appareils', test: (c) => tested(c, '/api/aircraft') },
					{ label: 'Demander l’appareil n°3', test: (c) => tested(c, '/api/aircraft/3') },
					{ label: 'Provoquer une erreur 404 (un appareil qui n’existe pas)', test: (c) => c.history.some((h) => h.status === 404) }
				],
				hints: ['Clique simplement sur les 3 boutons du testeur, à droite !', 'L’appareil n°99 n’existe pas : c’est lui qui donne l’erreur 404'],
				xp: 50
			}
		},
		{
			id: 'premiere-route',
			title: 'Ma première route',
			emoji: '✍️',
			minutes: 8,
			difficulty: 1,
			intro: 'À toi de jouer : tu vas compléter une **route**, c’est-à-dire une adresse de ton API et ce qu’elle doit renvoyer.',
			sections: [
				{
					title: 'Lire une route comme une phrase',
					text: `Le code d’une route est en **JavaScript**. Pas besoin de tout comprendre, lis-le comme une phrase :
- \`app.get('/api/pilots', ...)\` : « quand quelqu’un demande GET /api/pilots… »
- \`await db.all('SELECT ...')\` : « …va chercher les lignes dans la base (ta requête SQL !)… »
- \`res.json(pilots)\` : « …et renvoie-les en JSON. »`
				}
			],
			quiz: {
				question: 'Que fait res.json(pilots) ?',
				options: ['Ça supprime les pilotes', 'Ça renvoie la réponse en JSON', 'Ça crée une table', 'Ça éteint le serveur'],
				answer: 1,
				explain: 'res.json(...) envoie la réponse au client, au format JSON.'
			},
			api: {
				mode: 'routes',
				instructions: 'Complète la requête SQL pour que la route renvoie **tous les pilotes**. Le serveur redémarre tout seul. Puis teste ta route avec le bouton.',
				starterRoutes: `// Quand on demande GET /api/pilots, on renvoie tous les pilotes
app.get('/api/pilots', async (req, res) => {
  const pilots = await db.all('SELECT * FROM ___');
  res.json(pilots);
});
`,
				solutionRoutes: `// Quand on demande GET /api/pilots, on renvoie tous les pilotes
app.get('/api/pilots', async (req, res) => {
  const pilots = await db.all('SELECT * FROM pilot');
  res.json(pilots);
});
`,
				buttons: [{ method: 'GET', url: '/api/pilots' }],
				checks: [
					{ label: 'Tu as remplacé le ___', test: (c) => filled(c.code) },
					{
						label: 'GET /api/pilots renvoie les 8 pilotes',
						test: async (c) => {
							const r = await c.request('GET', '/api/pilots');
							return r.status === 200 && Array.isArray(r.body) && r.body.length === 8;
						}
					},
					{ label: 'Tu as testé ta route avec le testeur', test: (c) => tested(c, '/api/pilots') }
				],
				hints: ['La table des pilotes s’appelle pilot', "db.all('SELECT * FROM pilot')"]
			}
		},
		{
			id: 'route-liaison',
			title: 'Une route avec la liaison',
			emoji: '🔗',
			minutes: 10,
			difficulty: 2,
			intro: 'Tu te souviens de ta jointure entre `pilot` et `aircraft` ? On va la mettre dans une route : l’API renverra chaque pilote avec son appareil.',
			sections: [
				{
					title: 'Renommer avec AS',
					text: `Les deux tables ont une colonne \`name\`. Pour que le JSON soit clair, on les renomme avec \`AS\` :
\`pilot.name AS pilot, aircraft.name AS aircraft\`
Résultat : \`{ "pilot": "Lina", "aircraft": "Faucon Rouge", ... }\``
				}
			],
			quiz: {
				question: 'À quoi sert AS dans une requête ?',
				options: ['À supprimer une colonne', 'À renommer une colonne dans le résultat', 'À trier', 'À rien'],
				answer: 1,
				explain: 'AS donne un nouveau nom à une colonne dans le résultat.'
			},
			api: {
				mode: 'routes',
				instructions: 'Complète la liaison après `ON` (comme dans la leçon SQL), puis teste la route `/api/equipages`.',
				starterRoutes: `// GET /api/equipages : chaque pilote avec son appareil
app.get('/api/equipages', async (req, res) => {
  const equipages = await db.all(\`
    SELECT pilot.name AS pilot, aircraft.name AS aircraft, aircraft.type
    FROM pilot
    JOIN aircraft ON pilot.aircraft_id = ___
  \`);
  res.json(equipages);
});
`,
				solutionRoutes: `// GET /api/equipages : chaque pilote avec son appareil
app.get('/api/equipages', async (req, res) => {
  const equipages = await db.all(\`
    SELECT pilot.name AS pilot, aircraft.name AS aircraft, aircraft.type
    FROM pilot
    JOIN aircraft ON pilot.aircraft_id = aircraft.id
  \`);
  res.json(equipages);
});
`,
				buttons: [{ method: 'GET', url: '/api/equipages' }],
				checks: [
					{ label: 'Tu as remplacé le ___', test: (c) => filled(c.code) },
					{
						label: 'La route renvoie les 7 équipages (pilote + appareil)',
						test: async (c) => {
							const r = await c.request('GET', '/api/equipages');
							return r.status === 200 && Array.isArray(r.body) && r.body.length === 7;
						}
					},
					{
						label: 'Lina est bien avec le Faucon Rouge',
						test: async (c) => {
							const r = await c.request('GET', '/api/equipages');
							return Array.isArray(r.body) && r.body.some((e: Record<string, unknown>) => e.pilot === 'Lina' && e.aircraft === 'Faucon Rouge');
						}
					},
					{ label: 'Tu as testé ta route avec le testeur', test: (c) => tested(c, '/api/equipages') }
				],
				hints: ['Comme dans la leçon SQL : la liaison relie aircraft_id à l’id de l’appareil', 'ON pilot.aircraft_id = aircraft.id']
			}
		},
		{
			id: 'ma-page',
			title: 'Afficher la flotte sur ma page',
			emoji: '🖥️',
			minutes: 15,
			difficulty: 2,
			intro:
				'Le grand final : ta **page web** va demander les données à **ton API**, qui les prend dans **ta base**. Comme un vrai site ! 🚀',
			sections: [
				{
					title: 'fetch : la page appelle l’API',
					text: `Dans \`script.js\` (déjà écrit, lis les commentaires) :
- \`fetch('/api/aircraft')\` envoie la requête à l’API
- \`await reponse.json()\` récupère le JSON
- la boucle \`for\` fabrique une carte pour chaque avion et l’ajoute dans la page
Tu n’as que 2 \`___\` à remplacer !`
				},
				{
					title: 'Mettre ton site en ligne',
					text: `Clique sur **💾 Télécharger mon site complet** : tu obtiens un \`index.html\` qui contient ta page, ton API **et** la base SQLite.
Publie-le sur GitHub Pages comme dans la leçon « Mettre ma page en ligne » : il marche pour de vrai ! 🌍
⚠️ Chaque visiteur reçoit sa propre copie de la base : s’il ajoute un avion, il ne le verra que chez lui. Pour une base partagée par tout le monde, il faut un vrai serveur… ce sera le niveau suivant 😉`
				}
			],
			api: {
				mode: 'fullstack',
				exportable: true,
				xp: 100,
				instructions:
					'Remplace le `___` du titre (dans `index.html`) par le nom de ta compagnie aérienne, et le `___` de l’adresse (dans `script.js`) pour que la page affiche tous les appareils.',
				starterRoutes: `// L'API de ta compagnie aérienne
app.get('/api/aircraft', async (req, res) => {
  const aircraft = await db.all('SELECT * FROM aircraft');
  res.json(aircraft);
});
`,
				solutionRoutes: `// L'API de ta compagnie aérienne
app.get('/api/aircraft', async (req, res) => {
  const aircraft = await db.all('SELECT * FROM aircraft');
  res.json(aircraft);
});
`,
				starterHtml: `<h1>✈️ ___</h1>
<p>Les appareils de notre flotte :</p>
<div id="flotte"></div>

<style>
  body { font-family: sans-serif; background: #eaf6ff; }
  #flotte { display: flex; flex-wrap: wrap; gap: 10px; }
  .carte { background: white; padding: 12px; border-radius: 12px; box-shadow: 0 2px 6px #0002; }
</style>
`,
				solutionHtml: `<h1>✈️ WebQuest Airlines</h1>
<p>Les appareils de notre flotte :</p>
<div id="flotte"></div>

<style>
  body { font-family: sans-serif; background: #eaf6ff; }
  #flotte { display: flex; flex-wrap: wrap; gap: 10px; }
  .carte { background: white; padding: 12px; border-radius: 12px; box-shadow: 0 2px 6px #0002; }
</style>
`,
				starterJs: `async function afficherFlotte() {
  // 1. On demande la liste des appareils à l'API
  const reponse = await fetch('/api/___');
  const avions = await reponse.json();

  // 2. Pour chaque avion, on fabrique une carte
  for (const avion of avions) {
    const carte = document.createElement('div');
    carte.className = 'carte';
    carte.textContent = avion.name + ' — ' + avion.max_speed + ' km/h';
    document.querySelector('#flotte').append(carte);
  }
}

afficherFlotte();
`,
				solutionJs: `async function afficherFlotte() {
  // 1. On demande la liste des appareils à l'API
  const reponse = await fetch('/api/aircraft');
  const avions = await reponse.json();

  // 2. Pour chaque avion, on fabrique une carte
  for (const avion of avions) {
    const carte = document.createElement('div');
    carte.className = 'carte';
    carte.textContent = avion.name + ' — ' + avion.max_speed + ' km/h';
    document.querySelector('#flotte').append(carte);
  }
}

afficherFlotte();
`,
				checks: [
					{ label: 'Tu as remplacé les ___ (titre et adresse)', test: (c) => filled(c.html) && filled(c.js) },
					{ label: 'Ta page appelle l’API /api/aircraft', test: (c) => !!c.page?.report.fetches.some((f) => f.url.startsWith('/api/aircraft') && f.status === 200) },
					{ label: 'Les 8 appareils s’affichent sur ta page', test: (c) => AIRCRAFT_NAMES.every((n) => c.page?.doc.body.textContent?.includes(n)) },
					{ label: 'Ta page a un titre', test: (c) => (c.page?.doc.querySelector('h1')?.textContent ?? '').replace(/[✈️\s_]/gu, '').length > 0 }
				],
				hints: ["L'adresse de l'API est /api/aircraft → fetch('/api/aircraft')", 'Remplace le ___ du titre par le nom de ta compagnie, par exemple « WebQuest Airlines »']
			}
		}

	]
};

/** Le projet final « site complet » : rangé dans le module Projet */
export const monSiteLesson: Lesson = {
			id: 'mon-site',
			title: 'Projet final : mon site complet',
			emoji: '🏆',
			minutes: 45,
			difficulty: 2,
			intro:
				'Le boss final ! Voici un **site complet qui marche déjà** : une base SQLite, une API, et une page avec des filtres et un formulaire. Ta mission : le **personnaliser**, puis le **publier sur GitHub Pages** pour de vrai. 🌍',
			sections: [
				{
					title: 'Ton kit de démarrage',
					text: `Ton site est fait de 5 fichiers (les onglets de l’éditeur) :
- \`index.html\` : le contenu de la page
- \`style.css\` : les couleurs et la mise en forme
- \`script.js\` : le JavaScript qui appelle ton API avec \`fetch()\`
- \`database.sql\` : ta base de données (tables \`aircraft\` et \`pilot\`, reliées)
- \`server.js\` : ton API (les routes)
Tout est commenté : lis les commentaires, ils t’expliquent chaque partie.`
				},
				{
					title: 'Idées pour le personnaliser',
					text: `- Change le **nom de ta compagnie** dans \`index.html\`
- Ajoute **tes appareils et ton pilote** à la fin de \`database.sql\` (enlève les \`--\` devant les exemples)
- Change les **couleurs** et la **police** dans \`style.css\`
- Essaie le **formulaire** et les **boutons de filtre** dans l’aperçu !
Si quelque chose casse, pas de panique : regarde la console, ou clique sur ↺ Recommencer.`
				},
				{
					title: 'Le mettre en ligne',
					text: `1. Clique sur **💾 Télécharger mon site complet** : tu obtiens un seul fichier \`index.html\` qui contient tout.
2. Sur GitHub, crée un nouveau dépôt (par exemple \`ma-compagnie\`), coche **Public**.
3. **Add file → Upload files**, glisse ton \`index.html\`, puis **Commit changes**.
4. **Settings → Pages** : choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
5. Une minute plus tard, ton site est en ligne ! (Même méthode que dans la leçon « Mettre ma page en ligne ».)
Les appareils ajoutés par un visiteur avec le formulaire restent enregistrés **dans son navigateur**. Pour qu’ils soient visibles par tout le monde, il faudrait un vrai serveur : c’est le niveau suivant 😉`
				}
			],
			api: {
				mode: 'fullstack',
				exportable: true,
				xp: 150,
				instructions:
					'Personnalise ton site (titre, appareils, couleurs…), vérifie qu’il marche dans l’aperçu, puis télécharge-le pour le publier sur GitHub Pages.',
				starterSql: KIT_SQL,
				solutionSql: KIT_SQL.replace("-- INSERT INTO aircraft", 'INSERT INTO aircraft').replace('-- INSERT INTO pilot', 'INSERT INTO pilot'),
				starterCss: KIT_CSS,
				starterRoutes: KIT_ROUTES,
				solutionRoutes: KIT_ROUTES,
				starterHtml: KIT_HTML,
				solutionHtml: KIT_HTML.replace('Ma compagnie aérienne', 'WebQuest Airlines'),
				starterJs: KIT_JS,
				solutionJs: KIT_JS,
				checks: [
					{
						label: 'Tu as donné un nom à ta compagnie (le titre h1)',
						test: (c) => {
							const t = c.page?.doc.querySelector('h1')?.textContent ?? '';
							return t.trim().length > 2 && !t.includes('Ma compagnie aérienne');
						}
					},
					{ label: 'Tu as ajouté au moins un appareil dans database.sql', test: (c) => Number(c.db.exec('SELECT COUNT(*) FROM aircraft')[0]?.values[0][0]) >= 7 },
					{
						label: 'Ta page affiche toute ta flotte depuis ton API',
						test: (c) => {
							const names = (c.db.exec('SELECT name FROM aircraft')[0]?.values ?? []).map((r) => String(r[0]));
							const text = c.page?.doc.body.textContent ?? '';
							return names.length > 0 && names.every((n) => text.includes(n));
						}
					},
					{ label: 'Les équipages s’affichent (la liaison pilot ↔ aircraft)', test: (c) => (c.page?.doc.querySelectorAll('#equipages li').length ?? 0) >= 1 },
					{
						label: 'Ton API sait ajouter un appareil (POST /api/aircraft)',
						test: async (c) => (await c.request('POST', '/api/aircraft', { name: 'Test', type: 'avion' })).status === 201
					},
					{ label: 'Tu as téléchargé ton site complet 💾', test: (c) => c.downloaded }
				],
				hints: [
					"Pour le titre : dans index.html, remplace « Ma compagnie aérienne » par le nom de ta compagnie",
					"Pour ajouter un appareil : à la fin de database.sql, enlève les -- devant la ligne INSERT INTO aircraft…",
					'Le téléchargement : clique sur le bouton 💾 Télécharger mon site complet, en bas à droite'
				]
			}
		};
