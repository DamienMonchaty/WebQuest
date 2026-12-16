/**
 * Protège contre les boucles infinies : on ajoute un petit contrôle au début de chaque
 * boucle for / while / do. Au bout de 2 secondes, la boucle s'arrête avec une erreur claire.
 * (Comme sur CodePen : ça évite de bloquer tout l'onglet.)
 */
export function guardLoops(code: string): string {
	let out = '';
	let i = 0;
	const n = code.length;
	const GUARD = 'if(__wqLoop())break;';
	while (i < n) {
		const c = code[i];
		// On saute les chaînes et les commentaires
		if (c === '"' || c === "'" || c === '`') {
			let j = i + 1;
			while (j < n && code[j] !== c) j += code[j] === '\\' ? 2 : 1;
			out += code.slice(i, j + 1);
			i = j + 1;
			continue;
		}
		if (c === '/' && code[i + 1] === '/') {
			const j = code.indexOf('\n', i);
			const end = j < 0 ? n : j;
			out += code.slice(i, end);
			i = end;
			continue;
		}
		if (c === '/' && code[i + 1] === '*') {
			const j = code.indexOf('*/', i + 2);
			const end = j < 0 ? n : j + 2;
			out += code.slice(i, end);
			i = end;
			continue;
		}
		const m = /^(for|while)\b\s*\(/.exec(code.slice(i, i + 12));
		const before = i === 0 ? '' : code[i - 1];
		if (m && !/[\w$.]/.test(before)) {
			// Trouve la parenthèse fermante de la condition
			let j = i + m[0].length;
			let depth = 1;
			while (j < n && depth > 0) {
				if (code[j] === '(') depth++;
				else if (code[j] === ')') depth--;
				j++;
			}
			let k = j;
			while (k < n && /\s/.test(code[k])) k++;
			if (code[k] === '{') {
				out += code.slice(i, k + 1) + GUARD;
				i = k + 1;
				continue;
			}
			// boucle sans accolades : on en ajoute
			if (code[k] !== ';') {
				const end = code.indexOf(';', k);
				if (end > 0) {
					out += code.slice(i, k) + '{' + GUARD + code.slice(k, end + 1) + '}';
					i = end + 1;
					continue;
				}
			}
		}
		const d = /^do\b\s*\{/.exec(code.slice(i, i + 8));
		if (d && !/[\w$.]/.test(before)) {
			out += d[0] + GUARD;
			i += d[0].length;
			continue;
		}
		out += c;
		i++;
	}
	return out;
}

/** Code à mettre avant le code de l'élève : définit __wqLoop */
export const LOOP_RUNTIME = `
var __wqLoopStart = 0, __wqLoopCount = 0;
function __wqLoop(){
  if (++__wqLoopCount % 1000 === 0) {
    if (!__wqLoopStart) __wqLoopStart = Date.now();
    if (Date.now() - __wqLoopStart > 2000) throw new Error("Boucle infinie ! Ta boucle tourne depuis plus de 2 secondes, je l'ai arrêtée. Vérifie sa condition de fin.");
  }
  return false;
}
setTimeout(function(){ __wqLoopStart = 0; __wqLoopCount = 0; }, 0);
`;
