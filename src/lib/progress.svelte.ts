const KEY = 'webquest-progress-v1';

type Draft = { html: string; css: string };

type Saved = {
	pseudo: string;
	avatar: string;
	xp: number;
	done: Record<string, true>;
	quiz: Record<string, true>;
	hintsUsed: Record<string, number>;
	drafts: Record<string, Draft>;
	playground: Draft | null;
	theme: string;
	badgesSeen: Record<string, true>;
	siteUrl: string;
	stepsDone: Record<string, true>;
	codes: Record<string, Record<string, string>>;
};

export const LEVELS = [
	{ xp: 0, name: 'Petit poussin', emoji: '🐣' },
	{ xp: 150, name: 'Apprenti·e codeur·se', emoji: '🛠️' },
	{ xp: 400, name: 'Codeur·se en herbe', emoji: '🌱' },
	{ xp: 700, name: 'Ninja du HTML', emoji: '🥷' },
	{ xp: 1000, name: 'Magicien·ne du CSS', emoji: '🪄' },
	{ xp: 1500, name: 'Légende du Web', emoji: '🏆' },
	{ xp: 1850, name: 'Dompteur·se de données', emoji: '🗄️' },
	{ xp: 2300, name: 'Architecte du Web', emoji: '🛰️' }
];

export const AVATARS = ['🦊', '🐱', '🐼', '🦄', '🐸', '🐙', '🤖', '👾', '🐲', '🦖', '🐧', '🦁'];

class Progress {
	pseudo = $state('');
	avatar = $state('🦊');
	xp = $state(0);
	done = $state<Record<string, true>>({});
	quiz = $state<Record<string, true>>({});
	hintsUsed = $state<Record<string, number>>({});
	drafts = $state<Record<string, Draft>>({});
	playground = $state<Draft | null>(null);
	theme = $state('cupcake');
	badgesSeen = $state<Record<string, true>>({});
	/** Adresse de la GitHub Page de l'élève */
	siteUrl = $state('');
	stepsDone = $state<Record<string, true>>({});
	/** Code en cours des missions SQL / JS / API */
	codes = $state<Record<string, Record<string, string>>>({});

	level = $derived.by(() => {
		let i = 0;
		while (i + 1 < LEVELS.length && this.xp >= LEVELS[i + 1].xp) i++;
		const cur = LEVELS[i];
		const next = LEVELS[i + 1];
		const pct = next ? Math.round(((this.xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
		return { index: i + 1, ...cur, next, pct };
	});

	constructor() {
		if (typeof localStorage === 'undefined') return;
		try {
			const raw = localStorage.getItem(KEY);
			if (raw) {
				const s = JSON.parse(raw) as Partial<Saved>;
				this.pseudo = s.pseudo ?? '';
				this.avatar = s.avatar ?? '🦊';
				this.xp = s.xp ?? 0;
				this.done = s.done ?? {};
				this.quiz = s.quiz ?? {};
				this.hintsUsed = s.hintsUsed ?? {};
				this.drafts = s.drafts ?? {};
				this.playground = s.playground ?? null;
				this.theme = s.theme ?? 'cupcake';
				this.badgesSeen = s.badgesSeen ?? {};
				this.siteUrl = s.siteUrl ?? '';
				this.stepsDone = s.stepsDone ?? {};
				this.codes = s.codes ?? {};
			}
		} catch {
			/* données corrompues : on repart de zéro */
		}
	}

	save() {
		const s: Saved = {
			pseudo: this.pseudo,
			avatar: this.avatar,
			xp: this.xp,
			done: this.done,
			quiz: this.quiz,
			hintsUsed: this.hintsUsed,
			drafts: this.drafts,
			playground: this.playground,
			theme: this.theme,
			badgesSeen: this.badgesSeen,
			siteUrl: this.siteUrl,
			stepsDone: this.stepsDone,
			codes: this.codes
		};
		localStorage.setItem(KEY, JSON.stringify(s));
	}

	/** Valide un exercice. Renvoie l'XP gagnée (0 si déjà fait). */
	completeLesson(id: string, xp: number) {
		if (this.done[id]) return 0;
		this.done[id] = true;
		this.xp += xp;
		this.save();
		return xp;
	}

	answerQuiz(id: string, xp = 10) {
		if (this.quiz[id]) return 0;
		this.quiz[id] = true;
		this.xp += xp;
		this.save();
		return xp;
	}

	useHint(id: string) {
		this.hintsUsed[id] = (this.hintsUsed[id] ?? 0) + 1;
		this.save();
	}

	saveDraft(id: string, draft: Draft) {
		this.drafts[id] = draft;
		this.save();
	}

	saveCode(id: string, code: Record<string, string>) {
		this.codes[id] = code;
		this.save();
	}

	clearCode(id: string) {
		delete this.codes[id];
		this.save();
	}

	clearDraft(id: string) {
		delete this.drafts[id];
		this.save();
	}

	reset() {
		localStorage.removeItem(KEY);
		this.pseudo = '';
		this.avatar = '🦊';
		this.xp = 0;
		this.done = {};
		this.quiz = {};
		this.hintsUsed = {};
		this.drafts = {};
		this.playground = null;
		this.badgesSeen = {};
		this.siteUrl = '';
		this.stepsDone = {};
		this.codes = {};
	}
}

export const progress = new Progress();
