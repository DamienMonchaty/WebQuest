# 🚀 WebQuest – Apprendre le HTML et le CSS

Application web interactive pour découvrir le **HTML** et le **CSS**, pensée pour un·e stagiaire de 14 ans
(inspirée des cours [W3Schools HTML](https://www.w3schools.com/html/) et [CSS](https://www.w3schools.com/css/)).

Construite avec **SvelteKit**, **Tailwind CSS** et **daisyUI**. L’éditeur de code utilise **CodeMirror**.

## Contenu

| Module | Leçons |
| --- | --- |
| 🦴 HTML : le squelette (12) | balises, titres et textes, mise en forme (mark, del, sup…), emojis et commentaires, listes, liens, images, images cliquables et légendes, structure d’une page, tableaux, formulaires, zones de page |
| 🎨 CSS : le style (12) | syntaxe, couleurs, texte, polices (dont Google Fonts), images et filtres, fonds et dégradés, classes et id, liens et listes, modèle de boîte, coins arrondis et ombres, survol et transitions, 🌶️ bonus Flexbox |
| 🗄️ SQL (5 + 1 bonus) | base SQLite dans le navigateur avec deux tables reliées `aircraft` ↔ `pilot` : SELECT, WHERE, ORDER BY, INSERT, JOIN (textes à trous) |
| 🛰️ API (4 + projet final) | testeur d’API, routes GET qui interrogent la base, page qui affiche les données avec `fetch()`, puis **projet final** : un kit de site complet (database.sql, server.js, index.html, style.css, script.js) à personnaliser et à publier sur GitHub Pages en un seul `index.html` |
| 🏆 Projet final (2) | « Ma page fan » : une page complète sur le sujet de son choix, puis « Mettre ma page en ligne » : Git et GitHub expliqués simplement, et publication de sa page sur GitHub Pages par l’élève lui-même |

Chaque leçon contient :

- des explications courtes au tutoiement, avec des **exemples modifiables en direct** ;
- un **quiz** (+10 XP) ;
- une **mission** avec un éditeur HTML/CSS, un aperçu en direct et une **vérification automatique**
  (liste de missions ✅/❌), des **indices** et la solution (+50 XP, 150 pour le projet).

Chaque leçon affiche sa difficulté : ⭐ facile, ⭐⭐ moyen, 🌶️ bonus.

Et aussi : un **ciel 3D** sur toutes les pages avec three.js (petits avions, biplans, avions de ligne et hélicoptères, plus une banderole « BRAVO ! » à chaque réussite), un pseudo et un avatar, des **XP**, des **niveaux**, **11 badges** (avec une notification quand on en gagne un), des confettis 🎉,
un **bac à sable** libre (avec modèles et téléchargement de la page en `index.html`, prête à publier), un **mémo** (antisèche),
et un thème clair/sombre.

La progression (pseudo, XP, missions, quiz, badges, code en cours de chaque exercice, bac à sable) est enregistrée
dans le navigateur (`localStorage`) : après un rafraîchissement ou le lendemain, on reprend là où on en était.
Rien n’est envoyé à un serveur. ⚠️ Elle est liée au navigateur et à l’ordinateur utilisés.
Le code de l’élève s’affiche dans une iframe `sandbox` sans JavaScript.

## Lancer le projet

```bash
npm install
npm run dev -- --open
```

## Construire le site

```bash
npm run build
```

Le site statique est généré dans `build/`. Les pages utilisent des adresses en `#/…`, donc il s’héberge n’importe où
sans configuration serveur.

## Publication sur GitHub Pages

Le workflow `.github/workflows/deploy.yml` construit et publie le site à chaque push sur `main`.
À faire une seule fois dans le dépôt GitHub : **Settings → Pages → Source : GitHub Actions**.
Le site est ensuite disponible sur `https://<compte>.github.io/<nom-du-depot>/`.

## Ajouter ou modifier une leçon

Les leçons sont dans `src/lib/content/` (`html.ts`, `css.ts`). Chaque leçon est un objet avec :

- `sections` : du texte (mini-markdown : `` `code` ``, `**gras**`, lignes `- ` pour les listes) et un `example` optionnel ;
- `quiz` : question, options, index de la bonne réponse ;
- `exercise` : consigne, code de départ, `checks` (fonctions qui inspectent le document de l’aperçu), indices et solution.

Les fonctions utilitaires pour écrire les vérifications sont dans `src/lib/content/helpers.ts`.
