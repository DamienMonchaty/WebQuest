export type CheckCtx = {
	/** Le document affiché dans l'aperçu */
	doc: Document;
	/** La fenêtre de l'aperçu (pour getComputedStyle) */
	win: Window;
	/** Le code HTML tapé par l'élève */
	html: string;
	/** Le code CSS tapé par l'élève */
	css: string;
};

export type Check = {
	/** Ce qui est vérifié, affiché comme une petite mission */
	label: string;
	test: (ctx: CheckCtx) => boolean;
};

export type Example = { html: string; css?: string };

export type Section = {
	title: string;
	/** Texte façon mini-markdown : `code`, **gras**, lignes « - » pour les listes */
	text: string;
	/** Un exemple modifiable en direct */
	example?: Example;
};

export type Quiz = {
	question: string;
	options: string[];
	answer: number;
	explain: string;
};

export type Exercise = {
	instructions: string;
	/** html : seul l'éditeur HTML compte. css : on travaille surtout le CSS (onglets HTML + CSS). */
	mode: 'html' | 'css';
	starterHtml: string;
	starterCss?: string;
	checks: Check[];
	hints: string[];
	solutionHtml: string;
	solutionCss?: string;
	xp?: number;
	/** Affiche un bouton « Télécharger index.html » */
	downloadable?: boolean;
};

/** Mission de publication : des étapes à cocher puis l'adresse de la page en ligne */
export type Publish = {
	steps: { title: string; text: string }[];
	xp: number;
};

export type Lesson = {
	id: string;
	title: string;
	emoji: string;
	minutes: number;
	/** 1 = facile, 2 = moyen, 3 = bonus (plus dur) */
	difficulty?: 1 | 2 | 3;
	intro: string;
	sections: Section[];
	quiz?: Quiz;
	/** Une leçon a soit un exercice de code, soit une mission de publication */
	exercise?: Exercise;
	publish?: Publish;
};

export type Module = {
	id: string;
	title: string;
	emoji: string;
	/** classes daisyUI pour la couleur du module */
	color: 'primary' | 'secondary' | 'accent';
	description: string;
	lessons: Lesson[];
};
