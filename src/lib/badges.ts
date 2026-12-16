import { modules, lessonKey, totalLessons } from './content/index.ts';
import type { progress as P } from './progress.svelte.ts';

export type Badge = { id: string; emoji: string; name: string; desc: string };
type Rule = Badge & { test: (p: typeof P) => boolean };

const doneIn = (p: typeof P, moduleId: string, filter: (d?: number) => boolean = () => true) => {
	const m = modules.find((x) => x.id === moduleId)!;
	return m.lessons.filter((l) => filter(l.difficulty)).every((l) => p.done[lessonKey(m, l)]);
};
const missions = (p: typeof P) => Object.keys(p.done).length;
const totalQuiz = modules.reduce((n, m) => n + m.lessons.filter((l) => l.quiz).length, 0);

const RULES: Rule[] = [
	{ id: 'premiers-pas', emoji: '👣', name: 'Premiers pas', desc: 'Réussir une première mission', test: (p) => missions(p) >= 1 },
	{ id: 'cerveau', emoji: '🧠', name: 'Cerveau', desc: 'Réussir 5 quiz', test: (p) => Object.keys(p.quiz).length >= 5 },
	{ id: 'sans-filet', emoji: '🦸', name: 'Sans filet', desc: '5 missions sans indice ni solution', test: (p) => Object.keys(p.done).filter((k) => !p.hintsUsed[k]).length >= 5 },
	{ id: 'mi-parcours', emoji: '🚀', name: 'Mi-parcours', desc: `Réussir ${Math.ceil(totalLessons / 2)} missions`, test: (p) => missions(p) >= Math.ceil(totalLessons / 2) },
	{ id: 'html', emoji: '🦴', name: 'Pro du HTML', desc: 'Finir le module HTML', test: (p) => doneIn(p, 'html') },
	{ id: 'css', emoji: '🎨', name: 'Artiste CSS', desc: 'Finir le module CSS (hors bonus)', test: (p) => doneIn(p, 'css', (d) => d !== 3) },
	{ id: 'piment', emoji: '🌶️', name: 'Ça pique !', desc: 'Réussir la leçon bonus Flexbox', test: (p) => !!p.done['css/flexbox'] },
	{ id: 'quiz-master', emoji: '🎓', name: 'Quiz master', desc: 'Réussir tous les quiz', test: (p) => Object.keys(p.quiz).length >= totalQuiz },
	{ id: 'createur', emoji: '🏆', name: 'Créateur·rice', desc: 'Réussir ta page fan', test: (p) => !!p.done['projet/page-fan'] },
	{ id: 'sql', emoji: '🗄️', name: 'Maître des données', desc: 'Finir le module SQL (hors bonus)', test: (p) => doneIn(p, 'sql', (d) => d !== 3) },
	{ id: 'api', emoji: '🛰️', name: 'Créateur·rice d’API', desc: 'Finir le module API', test: (p) => doneIn(p, 'api') },
	{ id: 'full-stack', emoji: '🦸', name: 'Full-stack', desc: 'Finir le projet final : site + API + base', test: (p) => !!p.done['projet/mon-site'] },
	{ id: 'en-ligne', emoji: '🌍', name: 'En ligne', desc: 'Publier ta page sur GitHub Pages', test: (p) => !!p.done['projet/publier'] },
	{ id: 'bac-a-sable', emoji: '🧪', name: 'Explorateur·rice', desc: 'Bricoler dans le bac à sable', test: (p) => p.playground !== null }
];

export function badges(p: typeof P) {
	return RULES.map(({ test, ...b }) => ({ ...b, ok: test(p) }));
}
