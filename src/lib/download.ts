/** Télécharge le code de l'élève sous forme d'un fichier index.html prêt à publier (GitHub Pages…) */
export function downloadIndex(html: string, css: string, title = 'Ma page') {
	let page: string;
	if (/<html[\s>]/i.test(html)) {
		// L'élève a déjà écrit une page complète : on glisse juste le CSS dans le <head>
		const style = `<style>\n${css}\n</style>\n`;
		page = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${style}</head>`) : html.replace(/<html([^>]*)>/i, `<html$1>\n<head>\n<meta charset="utf-8">\n${style}</head>`);
	} else {
		page = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${css}
</style>
</head>
<body>
${html}
</body>
</html>
`;
	}
	const a = document.createElement('a');
	a.href = URL.createObjectURL(new Blob([page], { type: 'text/html' }));
	a.download = 'index.html';
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
