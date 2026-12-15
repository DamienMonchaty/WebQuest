/** Mini-markdown maison pour les textes des leçons (contenu écrit par nous, pas par l'élève). */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const inline = (s: string) =>
	esc(s)
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
		.replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>')
		.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a class="link link-primary" href="$2" target="_blank" rel="noopener">$1</a>');

export function md(text: string): string {
	const blocks = text.trim().split(/\n\s*\n/);
	return blocks
		.map((block) => {
			const out: string[] = [];
			let para: string[] = [];
			let list: string[] = [];
			const flush = () => {
				if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`);
				if (list.length) out.push('<ul>' + list.map((l) => `<li>${inline(l)}</li>`).join('') + '</ul>');
				para = [];
				list = [];
			};
			for (const raw of block.split('\n')) {
				const l = raw.trim();
				if (l.startsWith('- ')) {
					if (para.length) flush();
					list.push(l.slice(2));
				} else {
					if (list.length) flush();
					para.push(l);
				}
			}
			flush();
			return out.join('');
		})
		.join('');
}
