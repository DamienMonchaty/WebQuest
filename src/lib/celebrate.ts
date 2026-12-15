import { confetti } from './confetti.ts';

/** Confettis + avion à banderole (three.js chargé à la demande) */
export function celebrate(message = 'BRAVO !', amount = 90) {
	confetti(amount);
	import('./three/flyby.ts')
		.then(({ flyby }) => flyby(message))
		.catch(() => {});
}
