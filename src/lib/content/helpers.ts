import type { CheckCtx } from './types.ts';

export const q = (c: CheckCtx, sel: string) => c.doc.querySelector(sel);
export const qa = (c: CheckCtx, sel: string) => Array.from(c.doc.querySelectorAll(sel));
export const txt = (el: Element | null | undefined) => el?.textContent?.trim() ?? '';
export const has = (c: CheckCtx, sel: string) => !!q(c, sel);
export const hasText = (c: CheckCtx, sel: string) => txt(q(c, sel)).length > 0;
export const count = (c: CheckCtx, sel: string) => qa(c, sel).length;

/** Valeur calculée d'une propriété CSS sur le premier élément trouvé */
export const style = (c: CheckCtx, sel: string, prop: string) => {
	const el = q(c, sel);
	if (!el) return '';
	return c.win.getComputedStyle(el).getPropertyValue(prop).trim();
};

const DEFAULT_TEXT = ['rgb(0, 0, 0)', 'rgba(0, 0, 0, 0)', ''];
const TRANSPARENT = ['rgba(0, 0, 0, 0)', 'transparent', ''];

/** La couleur du texte a été changée (pas noire) */
export const colored = (c: CheckCtx, sel: string) => !DEFAULT_TEXT.includes(style(c, sel, 'color'));

/** Un fond a été mis (pas transparent) */
export const bg = (c: CheckCtx, sel: string) => {
	const color = style(c, sel, 'background-color');
	const image = style(c, sel, 'background-image');
	return !TRANSPARENT.includes(color) || (image !== '' && image !== 'none');
};

export const px = (v: string) => parseFloat(v) || 0;

/** Le CSS contient une règle dont le sélecteur correspond */
export const hasRule = (c: CheckCtx, test: (selector: string, rule: CSSStyleRule) => boolean) => {
	for (const sheet of Array.from(c.doc.styleSheets)) {
		let rules: CSSRule[] = [];
		try {
			rules = Array.from(sheet.cssRules);
		} catch {
			continue;
		}
		for (const r of rules) {
			if ('selectorText' in r && test((r as CSSStyleRule).selectorText, r as CSSStyleRule)) return true;
		}
	}
	return false;
};

/** Le code source (sans tenir compte des majuscules) contient ce motif */
export const src = (code: string, re: RegExp) => re.test(code);
