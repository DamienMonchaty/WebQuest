import type { Database } from 'sql.js';
import type { RunOutput } from '../sql/engine.ts';
import type { PageReport, ApiResponse } from '../js/sandbox.ts';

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
	/** Une leçon a un seul type de mission : HTML/CSS, publication, SQL, JavaScript ou API */
	exercise?: Exercise;
	publish?: Publish;
	sql?: SqlExercise;
	api?: ApiExercise;
};

type Mission<Ctx> = {
	instructions: string;
	checks: { label: string; test: (c: Ctx) => boolean | Promise<boolean> }[];
	hints: string[];
	xp?: number;
};

/** SQL : on repart d'une base neuve, on exécute le code de l'élève, puis on vérifie */
export type SqlCtx = {
	db: Database;
	sql: string;
	out: RunOutput;
	/** Dernier résultat (SELECT) de l'élève */
	last: RunOutput['results'][number] | undefined;
	/** Le dernier résultat de l'élève est-il identique à celui de cette requête (sur une base neuve) ? */
	expect: (query: string, ordered?: boolean) => boolean;
	/** Lignes d'une requête lancée sur la base de l'élève (après son code) */
	rows: (query: string) => Record<string, unknown>[];
	count: (table: string) => number;
	tableExists: (table: string) => boolean;
};
export type SqlExercise = Mission<SqlCtx> & { starter: string; solution: string };

/** API : on démarre le serveur de l'élève sur une base neuve et on lui envoie des requêtes */
export type ApiCtx = {
	request: (method: string, url: string, body?: unknown) => Promise<ApiResponse>;
	db: Database;
	routes: string[];
	code: string;
	/** Requêtes envoyées avec le testeur pendant la leçon */
	history: { method: string; url: string; status: number }[];
	/** Page exécutée (mode « fullstack ») */
	page?: { report: PageReport; doc: Document };
	html: string;
	js: string;
	/** Le site complet a été téléchargé (bouton 💾) */
	downloaded: boolean;
};
export type ApiExercise = Mission<ApiCtx> & {
	/** tester : on clique sur des requêtes toutes prêtes ; routes : on complète une route ; fullstack : routes + page */
	mode: 'tester' | 'routes' | 'fullstack';
	starterRoutes: string;
	solutionRoutes: string;
	starterHtml?: string;
	starterJs?: string;
	solutionHtml?: string;
	solutionJs?: string;
	/** Boutons de requêtes toutes prêtes dans le testeur */
	buttons?: { method: string; url: string }[];
	/** Bouton « Télécharger mon site complet » (pour GitHub Pages) */
	exportable?: boolean;
	/** Projet : la base de départ est modifiable (onglet database.sql) */
	starterSql?: string;
	solutionSql?: string;
	/** Projet : feuille de style à part (onglet style.css) */
	starterCss?: string;
};

export type Module = {
	id: string;
	title: string;
	emoji: string;
	/** classes daisyUI pour la couleur du module */
	color: 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning';
	description: string;
	lessons: Lesson[];
};
