import { htmlModule } from './html.ts';
import { cssModule, projetModule } from './css.ts';
import { sqlModule, apiModule } from './data.ts';
import type { Lesson, Module } from './types.ts';

export const modules: Module[] = [htmlModule, cssModule, projetModule, sqlModule, apiModule];

/** XP d'une leçon, quel que soit son type de mission */
export const lessonXp = (l: Lesson) => l.exercise?.xp ?? l.publish?.xp ?? l.sql?.xp ?? l.api?.xp ?? 50;

export const lessonKey = (m: Module | string, l: Lesson | string) =>
	`${typeof m === 'string' ? m : m.id}/${typeof l === 'string' ? l : l.id}`;

export function findLesson(moduleId: string, lessonId: string) {
	const mod = modules.find((m) => m.id === moduleId);
	if (!mod) return null;
	const index = mod.lessons.findIndex((l) => l.id === lessonId);
	if (index < 0) return null;
	return { mod, lesson: mod.lessons[index], index };
}

/** La leçon suivante, en passant au module suivant si besoin */
export function nextLesson(moduleId: string, lessonId: string) {
	const mi = modules.findIndex((m) => m.id === moduleId);
	const li = modules[mi].lessons.findIndex((l) => l.id === lessonId);
	if (li + 1 < modules[mi].lessons.length) return { mod: modules[mi], lesson: modules[mi].lessons[li + 1] };
	if (mi + 1 < modules.length) return { mod: modules[mi + 1], lesson: modules[mi + 1].lessons[0] };
	return null;
}

export function previousLesson(moduleId: string, lessonId: string) {
	const mi = modules.findIndex((m) => m.id === moduleId);
	const li = modules[mi].lessons.findIndex((l) => l.id === lessonId);
	if (li > 0) return { mod: modules[mi], lesson: modules[mi].lessons[li - 1] };
	if (mi > 0) {
		const pm = modules[mi - 1];
		return { mod: pm, lesson: pm.lessons[pm.lessons.length - 1] };
	}
	return null;
}

export const totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);
export type { Lesson, Module } from './types.ts';
