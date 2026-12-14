import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Site 100 % statique : s'héberge n'importe où (GitHub Pages, Netlify, un simple serveur…)
			adapter: adapter({ fallback: 'index.html' }),
			// Sur GitHub Pages le site vit dans un sous-dossier (/nom-du-depot) : BASE_PATH est fourni par la CI
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` },
			// Routage par « # » : aucune page 404 possible sur un hébergement statique
			router: { type: 'hash' }
		})
	]
});
