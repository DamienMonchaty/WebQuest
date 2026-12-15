import * as THREE from 'three';
import { createPlane, createAirliner, createHelicopter, createCloud, disposeScene, addStudioLight, PALETTES, type Aircraft } from './plane.ts';

type Flyer = Aircraft & {
	emitTimer?: number;
	curve: THREE.CatmullRomCurve3;
	t: number;
	speed: number;
	roll: number;
	trick: number; // progression d'un tonneau (0 = aucun)
	puffTimer: number;
};

type Puff = { mesh: THREE.Mesh; life: number };

export type SkyOptions = {
	/** Nombre d'avions */
	planes?: number;
	/** 'right' : les avions restent à droite (texte à gauche) ; 'full' : partout */
	area?: 'right' | 'full';
	/** Nuages en plus */
	clouds?: number;
	/** Taille des avions */
	size?: number;
	/** Hauteur de vol : 'top' = moitié haute seulement */
	band?: 'top' | 'full';
};

/**
 * Lance un ciel animé avec des avions 3D dans le conteneur donné.
 * Renvoie une fonction pour tout arrêter et libérer la mémoire.
 */
export function startSky(container: HTMLElement, opts: SkyOptions = {}) {
	const { planes = 5, area = 'full', clouds = 6, size = 0.55, band = 'full' } = opts;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	const canvas = renderer.domElement;
	canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
	container.appendChild(canvas);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
	camera.position.set(0, 0.5, 12);

	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const env = addStudioLight(renderer, scene);

	// Zone de vol (en unités 3D) selon la largeur visible
	let halfW = 8;
	let halfH = 2.5;
	const xRange = () => (area === 'right' ? [halfW * 0.15, halfW * 0.92] : [-halfW * 0.9, halfW * 0.9]);

	const rand = Math.random;
	// depth : profondeur moyenne (les avions de ligne volent plus loin, plus haut)
	const makeCurve = (kind: Aircraft['kind'] = 'plane') => {
		const [x0, x1] = xRange();
		const far = kind === 'airliner';
		const pts: THREE.Vector3[] = [];
		const n = 5;
		for (let i = 0; i < n; i++) {
			// Points répartis en cercle déformé pour une boucle fluide
			const a = (i / n) * Math.PI * 2;
			const cx = (x0 + x1) / 2;
			const rx = (x1 - x0) / 2;
			pts.push(
				new THREE.Vector3(
					cx + Math.cos(a) * rx * (0.6 + rand() * 0.4),
					band === 'top' || far ? halfH * (far ? 0.35 + rand() * 0.4 : 0.15 + rand() * 0.45) : (rand() - 0.4) * halfH * 1.1,
					(far ? -9 : -2.5) + Math.sin(a) * (far ? 2 : 3) * (0.6 + rand() * 0.4)
				)
			);
		}
		return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
	};

	// La flotte : petits avions, biplans, avions de ligne et hélicoptères
	const FLEET: (() => Aircraft)[] = [
		() => createPlane(PALETTES[0], 'mono', 7),
		() => createAirliner(0),
		() => createHelicopter(PALETTES[1]),
		() => createPlane(PALETTES[2], 'biplane', 23),
		() => createPlane(PALETTES[3], 'mono', 42),
		() => createAirliner(1),
		() => createHelicopter(PALETTES[2]),
		() => createPlane(PALETTES[1], 'biplane', 99)
	];
	const SPEED = { plane: 0.05, airliner: 0.018, helicopter: 0.03 };
	const SIZE = { plane: 1, airliner: 0.75, helicopter: 0.95 };
	const flyers: Flyer[] = [];
	for (let i = 0; i < planes; i++) {
		const a = FLEET[i % FLEET.length]();
		a.group.scale.setScalar(size * SIZE[a.kind]);
		scene.add(a.group);
		flyers.push({
			...a,
			curve: makeCurve(a.kind),
			t: i / planes,
			speed: SPEED[a.kind] * (0.85 + rand() * 0.35),
			roll: 0,
			trick: 0,
			puffTimer: 0
		});
	}

	const cloudObjs: THREE.Group[] = [];
	for (let i = 0; i < clouds; i++) {
		const c = createCloud(rand);
		// Nuages loin derrière, plutôt en haut et en bas pour laisser le texte lisible
		const up = rand() > 0.35 ? 1 : -1;
		c.position.set((rand() * 2 - 1) * halfW * 1.1, up * halfH * (0.55 + rand() * 0.45), -8 - rand() * 6);
		c.scale.setScalar(0.5 + rand() * 0.5);
		c.userData.speed = 0.15 + rand() * 0.25;
		scene.add(c);
		cloudObjs.push(c);
	}

	// Petits nuages de fumée derrière les avions
	const puffGeo = new THREE.IcosahedronGeometry(0.12, 0);
	const puffs: Puff[] = [];
	type PuffStyle = { scale: number; grow: number; alpha: number; seconds: number };
	const SMOKE: PuffStyle = { scale: 1, grow: 2.5, alpha: 0.6, seconds: 1.2 };
	// Traînée de condensation : fine au départ, s'élargit doucement, plus transparente
	const CONTRAIL: PuffStyle = { scale: 2.4, grow: 1.3, alpha: 0.5, seconds: 2.4 };
	const spawnPuff = (pos: THREE.Vector3, style: PuffStyle) => {
		const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: style.alpha, depthWrite: false }));
		m.position.copy(pos);
		m.userData.style = style;
		m.scale.setScalar(style.scale);
		scene.add(m);
		puffs.push({ mesh: m, life: 1 });
	};

	// Redimensionnement
	const resize = () => {
		const w = container.clientWidth || 1;
		const h = container.clientHeight || 1;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
		const newHalfW = (visH * camera.aspect) / 2;
		const changed = Math.abs(newHalfW - halfW) > 0.5;
		halfW = newHalfW;
		halfH = visH / 2;
		if (changed) for (const f of flyers) f.curve = makeCurve(f.kind);
	};
	const ro = new ResizeObserver(resize);
	ro.observe(container);
	resize();

	// Souris : léger effet de profondeur + clic = tonneau !
	const mouse = new THREE.Vector2();
	const target = { x: 0, y: 0 };
	const onMove = (e: PointerEvent) => {
		const r = canvas.getBoundingClientRect();
		target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
		target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
	};
	const raycaster = new THREE.Raycaster();
	const hitPlane = (e: PointerEvent) => {
		const r = canvas.getBoundingClientRect();
		mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
		raycaster.setFromCamera(mouse, camera);
		for (const f of flyers) if (raycaster.intersectObject(f.group, true).length) return f;
		return null;
	};
	// Clic sur un avion = tonneau (sauf si on clique sur un bouton, un lien, un champ…)
	const onClick = (e: PointerEvent) => {
		if ((e.target as Element | null)?.closest?.('a, button, input, textarea, select, label, .card')) return;
		const f = hitPlane(e);
		if (f && f.trick === 0) f.trick = 0.0001;
	};
	window.addEventListener('pointermove', onMove);
	window.addEventListener('pointerdown', onClick);

	// Boucle d'animation
	const clock = new THREE.Clock();
	const ahead = new THREE.Vector3();
	const t1 = new THREE.Vector3();
	const t2 = new THREE.Vector3();
	const tailPos = new THREE.Vector3();

	const frame = () => {
		const dt = Math.min(clock.getDelta(), 0.05);

		camera.position.x += (target.x * 0.6 - camera.position.x) * 0.03;
		camera.position.y += (0.5 - target.y * 0.3 - camera.position.y) * 0.03;
		camera.lookAt(0, 0, -2);

		for (const f of flyers) {
			f.t = (f.t + f.speed * dt) % 1;
			const pos = f.curve.getPointAt(f.t);
			f.curve.getPointAt((f.t + 0.01) % 1, ahead);
			f.group.position.copy(pos);
			f.group.lookAt(ahead);

			// Inclinaison dans les virages
			f.curve.getTangentAt(f.t, t1);
			f.curve.getTangentAt((f.t + 0.03) % 1, t2);
			const turn = t1.x * t2.z - t1.z * t2.x;
			const maxRoll = f.kind === 'airliner' ? 0.35 : f.kind === 'helicopter' ? 0.3 : 0.9;
			f.roll += (THREE.MathUtils.clamp(-turn * 6, -maxRoll, maxRoll) - f.roll) * 0.05;
			let roll = f.roll;
			if (f.trick > 0) {
				f.trick += dt / 0.9;
				roll += THREE.MathUtils.smoothstep(f.trick, 0, 1) * Math.PI * 2;
				if (f.trick >= 1) f.trick = 0;
			}
			f.group.rotateZ(roll);
			if (f.kind === 'helicopter') f.group.rotateX(0.18); // un hélico penche le nez en avançant
			for (const sp of f.spinners) sp.obj.rotation[sp.axis] += dt * sp.speed;
			// L'écharpe du pilote flotte au vent 🧣
			if (f.scarf) {
				f.scarf.rotation.y = Math.sin(clock.elapsedTime * 14 + f.t * 50) * 0.35;
				f.scarf.rotation.x = 0.15 + Math.sin(clock.elapsedTime * 9 + f.t * 30) * 0.1;
			}
			// Petit tangage doux
			f.group.position.y += Math.sin(clock.elapsedTime * 1.6 + f.t * 20) * 0.05;

			f.puffTimer += dt;
			if (f.emitters.length && f.puffTimer > (f.kind === 'airliner' ? 0.05 : 0.07)) {
				f.puffTimer = 0;
				for (const e of f.emitters) {
					e.getWorldPosition(tailPos);
					spawnPuff(tailPos, f.kind === 'airliner' ? CONTRAIL : SMOKE);
				}
			}
		}

		for (let i = puffs.length - 1; i >= 0; i--) {
			const p = puffs[i];
			const st = p.mesh.userData.style as PuffStyle;
			p.life -= dt / st.seconds;
			const m = p.mesh.material as THREE.MeshBasicMaterial;
			m.opacity = Math.max(0, p.life * st.alpha);
			p.mesh.scale.setScalar(st.scale * (1 + (1 - p.life) * st.grow));
			if (p.life <= 0) {
				scene.remove(p.mesh);
				m.dispose();
				puffs.splice(i, 1);
			}
		}

		for (const c of cloudObjs) {
			c.position.x += c.userData.speed * dt;
			if (c.position.x > halfW * 1.4) c.position.x = -halfW * 1.4;
		}

		renderer.render(scene, camera);
	};

	// On met en pause quand l'onglet est caché ou que le ciel n'est pas visible
	let visible = true;
	const update = () => {
		const run = visible && !document.hidden && !reduced;
		renderer.setAnimationLoop(run ? frame : null);
		if (run) clock.getDelta();
	};
	const io = new IntersectionObserver(([e]) => {
		visible = e.isIntersecting;
		update();
	});
	io.observe(container);
	document.addEventListener('visibilitychange', update);
	if (reduced) frame();
	update();

	return () => {
		renderer.setAnimationLoop(null);
		ro.disconnect();
		io.disconnect();
		document.removeEventListener('visibilitychange', update);
		window.removeEventListener('pointermove', onMove);
		window.removeEventListener('pointerdown', onClick);
		disposeScene(scene);
		env.dispose();
		puffGeo.dispose();
		renderer.dispose();
		canvas.remove();
	};
}
