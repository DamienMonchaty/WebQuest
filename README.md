# 🚀 WebQuest – Apprendre le HTML et le CSS

Application web interactive pour découvrir le **HTML** et le **CSS**, pensée pour un·e stagiaire de 14 ans
(inspirée des cours [W3Schools HTML](https://www.w3schools.com/html/) et [CSS](https://www.w3schools.com/css/)).

Construite avec **SvelteKit**, **Tailwind CSS** et **daisyUI**. L’éditeur de code utilise **CodeMirror**.

## Contenu

| Module | Leçons |
| --- | --- |
| 🦴 HTML : le squelette | balises, titres et textes, listes, liens, images, structure d’une page, tableaux, formulaires, zones de page (header/main/footer) |
| 🎨 CSS : le style | syntaxe, couleurs, texte, classes et id, modèle de boîte, coins arrondis et ombres, flexbox, survol et transitions |
| 🏆 Projet final | « Ma page fan » : une page complète sur le sujet de son choix |

Chaque leçon contient :

- des explications courtes au tutoiement, avec des **exemples modifiables en direct** ;
- un **quiz** (+10 XP) ;
- une **mission** avec un éditeur HTML/CSS, un aperçu en direct et une **vérification automatique**
  (liste de missions ✅/❌), des **indices** et la solution (+50 XP, 150 pour le projet).

Et aussi : un pseudo et un avatar, des **XP**, des **niveaux**, des **badges**, des confettis 🎉,
un **bac à sable** libre (avec modèles et téléchargement de la page en `.html`), un **mémo** (antisèche),
et un thème clair/sombre.

La progression est enregistrée dans le navigateur (`localStorage`) : rien n’est envoyé à un serveur.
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

Le site statique est généré dans `build/` et peut être hébergé n’importe où (GitHub Pages, Netlify, un serveur nginx…).
C’est une SPA : le serveur doit renvoyer `index.html` pour les routes inconnues.

## Ajouter ou modifier une leçon

Les leçons sont dans `src/lib/content/` (`html.ts`, `css.ts`). Chaque leçon est un objet avec :

- `sections` : du texte (mini-markdown : `` `code` ``, `**gras**`, lignes `- ` pour les listes) et un `example` optionnel ;
- `quiz` : question, options, index de la bonne réponse ;
- `exercise` : consigne, code de départ, `checks` (fonctions qui inspectent le document de l’aperçu), indices et solution.

Les fonctions utilitaires pour écrire les vérifications sont dans `src/lib/content/helpers.ts`.
