import initSqlJs, { type Database, type SqlJsStatic, type SqlValue } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { AVIATION_SEED } from './seed.ts';

let loading: Promise<SqlJsStatic> | null = null;

/** Charge SQLite (WebAssembly) une seule fois, seulement quand on en a besoin */
export function loadSql() {
	loading ??= initSqlJs({ locateFile: () => wasmUrl });
	return loading;
}

/** Une nouvelle base en mémoire, remplie avec les données de départ */
export async function createDb(seed = AVIATION_SEED): Promise<Database> {
	const SQL = await loadSql();
	const db = new SQL.Database();
	db.exec(seed);
	return db;
}

export type QueryResult = { columns: string[]; rows: SqlValue[][] };

export type RunOutput = {
	/** Résultats des requêtes qui renvoient des lignes (SELECT…) */
	results: QueryResult[];
	/** Nombre de lignes modifiées par la dernière instruction INSERT/UPDATE/DELETE */
	changes: number;
	error?: string;
};

/** Exécute le SQL tapé par l'élève (plusieurs instructions possibles) */
export function runSql(db: Database, sql: string): RunOutput {
	try {
		const res = db.exec(sql);
		return { results: res.map((r) => ({ columns: r.columns, rows: r.values })), changes: db.getRowsModified() };
	} catch (e) {
		return { results: [], changes: 0, error: friendlyError((e as Error).message) };
	}
}

/** Lignes sous forme d'objets { colonne: valeur } */
export function all(db: Database, sql: string, params: SqlValue[] = []): Record<string, SqlValue>[] {
	const stmt = db.prepare(sql);
	try {
		stmt.bind(params);
		const rows: Record<string, SqlValue>[] = [];
		while (stmt.step()) rows.push(stmt.getAsObject());
		return rows;
	} finally {
		stmt.free();
	}
}

export function run(db: Database, sql: string, params: SqlValue[] = []) {
	db.run(sql, params);
	const id = all(db, 'SELECT last_insert_rowid() AS id')[0]?.id as number;
	return { changes: db.getRowsModified(), lastId: id };
}

/** Compare le résultat de l'élève avec celui de la requête attendue */
export function sameResult(a: QueryResult | undefined, b: QueryResult | undefined, ordered = false) {
	if (!a || !b) return false;
	if (a.rows.length !== b.rows.length || a.columns.length !== b.columns.length) return false;
	const key = (r: SqlValue[]) => JSON.stringify(r);
	const ra = a.rows.map(key);
	const rb = b.rows.map(key);
	if (ordered) return ra.every((r, i) => r === rb[i]);
	return JSON.stringify([...ra].sort()) === JSON.stringify([...rb].sort());
}

/** Traduit les erreurs SQLite les plus courantes en français */
export function friendlyError(msg: string): string {
	const rules: [RegExp, (m: RegExpMatchArray) => string][] = [
		[/no such table: (\S+)/, (m) => `La table « ${m[1]} » n’existe pas. Vérifie l’orthographe (les tables sont : aircraft, pilot…).`],
		[/no such column: (\S+)/, (m) => `La colonne « ${m[1]} » n’existe pas. Regarde la liste des colonnes à droite.`],
		[/near "(.+?)": syntax error/, (m) => `Erreur de syntaxe près de « ${m[1]} ». Il manque peut-être une virgule, une parenthèse ou un guillemet.`],
		[/incomplete input/, () => `La requête est incomplète : il manque peut-être une parenthèse ou un guillemet fermant.`],
		[/table (\S+) already exists/, (m) => `La table « ${m[1]} » existe déjà. Clique sur « Réinitialiser la base » pour recommencer.`],
		[/NOT NULL constraint failed: (\S+)/, (m) => `La colonne « ${m[1]} » est obligatoire (NOT NULL) : donne-lui une valeur.`],
		[/UNIQUE constraint failed: (\S+)/, (m) => `Cette valeur existe déjà dans « ${m[1]} » (elle doit être unique).`],
		[/FOREIGN KEY constraint failed/, () => `Cette liaison ne marche pas : l’id que tu utilises n’existe pas dans l’autre table.`],
		[/(\d+) values for (\d+) columns/, (m) => `Tu donnes ${m[1]} valeurs pour ${m[2]} colonnes : il en faut autant de chaque côté.`]
	];
	for (const [re, fn] of rules) {
		const m = msg.match(re);
		if (m) return fn(m);
	}
	return msg;
}
