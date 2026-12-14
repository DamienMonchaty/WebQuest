const COLORS = ['#ff4d6d', '#ffbe0b', '#3a86ff', '#8338ec', '#06d6a0', '#fb5607'];

export function confetti(amount = 90) {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	for (let i = 0; i < amount; i++) {
		const p = document.createElement('div');
		p.className = 'confetti-piece';
		p.style.left = Math.random() * 100 + 'vw';
		p.style.background = COLORS[i % COLORS.length];
		p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
		p.style.setProperty('--dx', (Math.random() - 0.5) * 300 + 'px');
		p.style.setProperty('--rot', Math.random() * 900 + 'deg');
		p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
		p.style.animationDelay = Math.random() * 0.3 + 's';
		document.body.appendChild(p);
		setTimeout(() => p.remove(), 4000);
	}
}
