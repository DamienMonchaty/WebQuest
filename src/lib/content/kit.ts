/** Le kit « site complet » du projet final : tout marche déjà, l'élève personnalise. */

export const KIT_SQL = `-- 🗄️ La base de données de ton site
-- Elle est créée à chaque visite. Ajoute tes appareils et tes pilotes en bas !

CREATE TABLE aircraft (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  type      TEXT NOT NULL,   -- 'avion', 'hélicoptère', 'avion de ligne' ou 'biplan'
  color     TEXT,
  max_speed INTEGER,
  seats     INTEGER
);

CREATE TABLE pilot (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  nickname    TEXT,
  age         INTEGER,
  aircraft_id INTEGER REFERENCES aircraft(id)  -- la liaison vers l'appareil
);

INSERT INTO aircraft (id, name, type, color, max_speed, seats) VALUES
  (1, 'Faucon Rouge',   'avion',          'rouge',  420,   2),
  (2, 'Libellule',      'hélicoptère',    'bleu',   260,   4),
  (3, 'Grand Voyageur', 'avion de ligne', 'blanc',  910, 180),
  (4, 'Vieux Baron',    'biplan',         'jaune',  210,   2),
  (5, 'Éclair Bleu',    'avion',          'bleu',   560,   1),
  (6, 'Colibri',        'hélicoptère',    'vert',   240,   2);

INSERT INTO pilot (name, nickname, age, aircraft_id) VALUES
  ('Lina', 'Ace',     28, 1),
  ('Sam',  'Tornade', 35, 3),
  ('Inès', 'Colibri', 24, 6),
  ('Noah', 'Baron',   52, 4);

-- ✏️ À toi ! Ajoute ton appareil (il aura l'id 7) puis ton pilote :
-- INSERT INTO aircraft (name, type, color, max_speed, seats) VALUES ('Mon Bolide', 'avion', 'noir', 700, 2);
-- INSERT INTO pilot (name, nickname, age, aircraft_id) VALUES ('Moi', 'Le Boss', 14, 7);
`;

export const KIT_ROUTES = `// 🛰️ L'API de ton site

// 1. Tous les appareils
app.get('/api/aircraft', async (req, res) => {
  const aircraft = await db.all('SELECT * FROM aircraft ORDER BY name');
  res.json(aircraft);
});

// 2. Les équipages : chaque pilote avec son appareil (la liaison !)
app.get('/api/equipages', async (req, res) => {
  const equipages = await db.all(\`
    SELECT pilot.name AS pilot, pilot.nickname, aircraft.name AS aircraft
    FROM pilot
    JOIN aircraft ON pilot.aircraft_id = aircraft.id
  \`);
  res.json(equipages);
});

// 3. Ajouter un appareil (utilisé par le formulaire de la page)
app.post('/api/aircraft', async (req, res) => {
  const { name, type, color, max_speed } = req.body;
  if (!name) return res.status(400).json({ erreur: 'Il faut un nom !' });
  const result = await db.run(
    'INSERT INTO aircraft (name, type, color, max_speed, seats) VALUES (?, ?, ?, ?, 2)',
    [name, type, color, max_speed]
  );
  res.status(201).json({ id: result.lastId, name });
});
`;

export const KIT_HTML = `<header>
  <h1>✈️ Ma compagnie aérienne</h1>
  <p>Notre flotte et nos pilotes, en direct de notre base de données !</p>
</header>

<main>
  <h2>🛩️ La flotte</h2>
  <div id="filtres">
    <button data-type="">Tous</button>
    <button data-type="avion">Avions</button>
    <button data-type="hélicoptère">Hélicos</button>
    <button data-type="avion de ligne">Avions de ligne</button>
    <button data-type="biplan">Biplans</button>
  </div>
  <div id="flotte"></div>

  <h2>👩‍✈️ Les équipages</h2>
  <ul id="equipages"></ul>

  <h2>➕ Ajouter un appareil</h2>
  <form id="ajout">
    <input name="name" placeholder="Nom de l'appareil" required>
    <select name="type">
      <option>avion</option>
      <option>hélicoptère</option>
      <option>avion de ligne</option>
      <option>biplan</option>
    </select>
    <input name="color" placeholder="Couleur">
    <input name="max_speed" type="number" placeholder="Vitesse (km/h)">
    <button>Ajouter</button>
  </form>
</main>

<footer>Fait par moi, avec HTML, CSS, JavaScript, une API et SQLite 💪</footer>
`;

export const KIT_CSS = `/* 🎨 Change les couleurs, les polices… c'est ton site ! */
body {
  font-family: Verdana, sans-serif;
  margin: 0;
  background: linear-gradient(#8fd3fe, #eaf6ff 300px);
  color: #1b2a41;
}

header {
  text-align: center;
  padding: 30px 15px 10px;
}

h1 { font-size: 40px; margin: 0; }

main { max-width: 900px; margin: auto; padding: 0 15px 30px; }

#filtres { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 15px; }

button {
  background: #1d6fe0;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 20px;
  cursor: pointer;
}
button:hover { background: #0d4fb0; }

#flotte { display: flex; flex-wrap: wrap; gap: 12px; }

.carte {
  background: white;
  width: 160px;
  padding: 14px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 4px 12px #0002;
  transition: 0.2s;
}
.carte:hover { transform: translateY(-5px) rotate(-2deg); }
.carte .emoji { font-size: 40px; }
.carte h3 { margin: 6px 0; }
.carte .vitesse { font-weight: bold; color: #ef233c; }

#equipages { background: white; border-radius: 16px; padding: 15px 35px; }

form { display: flex; flex-wrap: wrap; gap: 8px; }
input, select { padding: 8px; border-radius: 10px; border: 1px solid #aac; }

footer { text-align: center; padding: 20px; opacity: 0.6; }
`;

export const KIT_JS = `// ⚡ Le JavaScript de ton site : il parle à ton API avec fetch()

const EMOJIS = { 'avion': '✈️', 'hélicoptère': '🚁', 'avion de ligne': '🛫', 'biplan': '🛩️' };
let filtre = ''; // le type choisi avec les boutons ('' = tous)

// 1. Afficher la flotte
async function afficherFlotte() {
  const reponse = await fetch('/api/aircraft');
  const avions = await reponse.json();
  const flotte = document.querySelector('#flotte');
  flotte.innerHTML = '';
  for (const avion of avions) {
    if (filtre && avion.type !== filtre) continue;
    const carte = document.createElement('div');
    carte.className = 'carte';
    carte.innerHTML = \`
      <div class="emoji">\${EMOJIS[avion.type] ?? '✈️'}</div>
      <h3>\${avion.name}</h3>
      <p>\${avion.type} · \${avion.color || '?'}</p>
      <p class="vitesse">\${avion.max_speed || '?'} km/h</p>\`;
    flotte.append(carte);
  }
}

// 2. Afficher les équipages (pilote + appareil)
async function afficherEquipages() {
  const reponse = await fetch('/api/equipages');
  const equipages = await reponse.json();
  const liste = document.querySelector('#equipages');
  liste.innerHTML = '';
  for (const e of equipages) {
    const li = document.createElement('li');
    li.textContent = e.pilot + ' « ' + e.nickname + ' » pilote ' + e.aircraft;
    liste.append(li);
  }
}

// 3. Les boutons de filtre
for (const bouton of document.querySelectorAll('#filtres button')) {
  bouton.addEventListener('click', () => {
    filtre = bouton.dataset.type;
    afficherFlotte();
  });
}

// 4. Le formulaire : on envoie le nouvel appareil à l'API (POST)
document.querySelector('#ajout').addEventListener('submit', async (event) => {
  event.preventDefault(); // on reste sur la page
  const donnees = Object.fromEntries(new FormData(event.target));
  await fetch('/api/aircraft', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(donnees)
  });
  event.target.reset();
  afficherFlotte();
});

afficherFlotte();
afficherEquipages();
`;
