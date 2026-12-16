/**
 * La base « aviation » utilisée dans les modules SQL et API.
 * Deux tables reliées : chaque pilote (pilot) pilote un appareil (aircraft).
 */
export const AVIATION_SEED = `
PRAGMA foreign_keys = ON;

CREATE TABLE aircraft (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  type      TEXT NOT NULL,
  color     TEXT,
  max_speed INTEGER,
  seats     INTEGER
);

CREATE TABLE pilot (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  nickname    TEXT,
  age         INTEGER,
  aircraft_id INTEGER REFERENCES aircraft(id)
);

INSERT INTO aircraft (id, name, type, color, max_speed, seats) VALUES
  (1, 'Faucon Rouge',    'avion',          'rouge',  420,   2),
  (2, 'Libellule',       'hélicoptère',    'bleu',   260,   4),
  (3, 'Grand Voyageur',  'avion de ligne', 'blanc',  910, 180),
  (4, 'Vieux Baron',     'biplan',         'jaune',  210,   2),
  (5, 'Éclair Bleu',     'avion',          'bleu',   560,   1),
  (6, 'Colibri',         'hélicoptère',    'vert',   240,   2),
  (7, 'Pixel Express',   'avion de ligne', 'violet', 870, 150),
  (8, 'Comète',          'avion',          'orange', 640,   2);

INSERT INTO pilot (id, name, nickname, age, aircraft_id) VALUES
  (1, 'Lina',  'Ace',        28, 1),
  (2, 'Sam',   'Tornade',    35, 3),
  (3, 'Inès',  'Colibri',    24, 6),
  (4, 'Noah',  'Baron',      52, 4),
  (5, 'Jade',  'Fusée',      31, 5),
  (6, 'Tom',   'Hélico',     40, 2),
  (7, 'Zoé',   'Étoile',     27, 8),
  (8, 'Max',   'Le Nouveau', 19, NULL);
`;

export const SEED_COUNTS = { aircraft: 8, pilot: 8 };
