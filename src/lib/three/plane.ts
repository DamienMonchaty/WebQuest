import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type PlaneColors = { body: number; wings: number; accent: number };
export type PlaneType = 'mono' | 'biplane';

export const PALETTES: PlaneColors[] = [
	{ body: 0xef233c, wings: 0xfdf0d5, accent: 0xffb703 },
	{ body: 0x1d6fe0, wings: 0xffffff, accent: 0xff006e },
	{ body: 0x2ec4b6, wings: 0xfff3b0, accent: 0x6a4c93 },
	{ body: 0xfb8500, wings: 0xffffff, accent: 0x023e8a }
];

export type Spinner = { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number };

/** Un appareil volant : avion, avion de ligne ou hélicoptère */
export type Aircraft = {
	kind: 'plane' | 'airliner' | 'helicopter';
	group: THREE.Group;
	/** Pièces qui tournent (hélices, rotors) */
	spinners: Spinner[];
	/** Points d'où sort la fumée / la traînée */
	emitters: THREE.Object3D[];
	/** Écharpe du pilote (si visible) */
	scarf?: THREE.Object3D;
};
/** @deprecated ancien nom */
export type Plane = Aircraft;

// Matériaux brillants « jouet »
const glossy = (color: number) =>
	new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.25 });
const matte = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

// --- Fuselage : un profil de rayon le long de l'axe avant/arrière, tourné autour de l'axe (tour de potier)
const PROFILE = new THREE.SplineCurve(
	[
		[-1.38, 0.04],
		[-1.15, 0.12],
		[-0.6, 0.25],
		[0, 0.36],
		[0.6, 0.42],
		[1.0, 0.42],
		[1.2, 0.39],
		[1.28, 0.33]
	].map(([z, r]) => new THREE.Vector2(z, r))
);
const PROFILE_PTS = PROFILE.getPoints(48);
/** Rayon du fuselage à la position z */
const rAt = (z: number) => {
	for (let i = 1; i < PROFILE_PTS.length; i++) {
		const a = PROFILE_PTS[i - 1];
		const b = PROFILE_PTS[i];
		if (z <= b.x) return a.y + ((z - a.x) / (b.x - a.x || 1)) * (b.y - a.y);
	}
	return PROFILE_PTS[PROFILE_PTS.length - 1].y;
};

function fuselageGeometry() {
	const pts = [new THREE.Vector2(0, -1.39), ...PROFILE_PTS.map((p) => new THREE.Vector2(p.y, p.x)), new THREE.Vector2(0, 1.29)];
	const g = new THREE.LatheGeometry(pts, 32);
	g.rotateX(Math.PI / 2); // l'axe du tour devient l'axe avant/arrière (+Z)
	g.scale(1, 0.94, 1);
	return g;
}

const EXTRUDE = (depth: number, bevel = 0.025): THREE.ExtrudeGeometryOptions => ({
	depth,
	bevelEnabled: true,
	bevelThickness: bevel,
	bevelSize: bevel,
	bevelSegments: 3,
	curveSegments: 14
});

/** Demi-aile vue de dessus : x = envergure, y = avant/arrière, bout arrondi */
function wingGeometry(span: number, rootLE: number, rootTE: number, tipLE: number, tipTE: number, side: 1 | -1, depth = 0.06) {
	const s = new THREE.Shape();
	s.moveTo(0, rootTE);
	s.lineTo(0, rootLE);
	s.lineTo(side * span, tipLE);
	s.bezierCurveTo(side * (span + 0.22), tipLE, side * (span + 0.22), tipTE, side * span, tipTE);
	s.lineTo(0, rootTE);
	const g = new THREE.ExtrudeGeometry(s, EXTRUDE(depth));
	g.rotateX(Math.PI / 2); // à plat : y du dessin → avant (+Z), épaisseur → vers le bas
	g.translate(0, depth / 2, 0);
	return g;
}

/** Dérive (aileron vertical), vue de côté : x = avant/arrière, y = hauteur */
function finGeometry() {
	const s = new THREE.Shape();
	s.moveTo(-0.72, 0.08);
	s.lineTo(-1.1, 0.66);
	s.bezierCurveTo(-1.18, 0.76, -1.36, 0.74, -1.36, 0.6);
	s.lineTo(-1.38, 0.06);
	s.lineTo(-0.72, 0.08);
	const depth = 0.04;
	const g = new THREE.ExtrudeGeometry(s, EXTRUDE(depth, 0.02));
	g.rotateY(-Math.PI / 2); // x du dessin → avant/arrière, épaisseur → côté
	g.translate(depth / 2, 0, 0);
	return g;
}

function bladeGeometry() {
	const s = new THREE.Shape();
	s.moveTo(0.06, -0.05);
	s.quadraticCurveTo(0.45, -0.12, 0.74, -0.04);
	s.quadraticCurveTo(0.8, 0, 0.74, 0.05);
	s.quadraticCurveTo(0.45, 0.1, 0.06, 0.05);
	s.lineTo(0.06, -0.05);
	return new THREE.ExtrudeGeometry(s, EXTRUDE(0.015, 0.008));
}

/** Petite étiquette dessinée (numéro de course, cocarde) */
function decal(draw: (ctx: CanvasRenderingContext2D, size: number) => void, size = 128) {
	const c = document.createElement('canvas');
	c.width = c.height = size;
	draw(c.getContext('2d')!, size);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
}

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

function roundelMaterial(c: PlaneColors) {
	return decal((ctx, s) => {
		const r = s / 2;
		for (const [rad, col] of [
			[0.98, hex(c.accent)],
			[0.66, '#ffffff'],
			[0.34, hex(c.body)]
		] as const) {
			ctx.beginPath();
			ctx.arc(r, r, r * rad, 0, Math.PI * 2);
			ctx.fillStyle = col;
			ctx.fill();
		}
	});
}

function numberMaterial(c: PlaneColors, n: number) {
	return decal((ctx, s) => {
		const r = s / 2;
		ctx.beginPath();
		ctx.arc(r, r, r * 0.92, 0, Math.PI * 2);
		ctx.fillStyle = '#ffffff';
		ctx.fill();
		ctx.lineWidth = s * 0.07;
		ctx.strokeStyle = hex(c.accent);
		ctx.stroke();
		ctx.fillStyle = '#1b1b2f';
		ctx.font = `bold ${s * 0.52}px 'Arial Black', Arial, sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(String(n), r, r * 1.06);
	});
}

function cylinder(r: number, len: number, mat: THREE.Material, seg = 12) {
	const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
	return m;
}

/** Une jambe/entretoise entre deux points */
function strut(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
	const len = a.distanceTo(b);
	const m = cylinder(r, len, mat, 8);
	m.position.copy(a).add(b).multiplyScalar(0.5);
	m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
	return m;
}

/**
 * Petit avion « jouet » construit entièrement en code (aucun modèle à télécharger).
 * Il regarde vers +Z, le haut est +Y.
 */
export function createPlane(c: PlaneColors = PALETTES[0], type: PlaneType = 'mono', number = 7): Aircraft {
	const group = new THREE.Group();
	const body = glossy(c.body);
	const wings = glossy(c.wings);
	const accent = glossy(c.accent);
	const metal = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.8, roughness: 0.3 });
	const dark = matte(0x22252e, 0.5);

	// Fuselage + bande décorative
	group.add(new THREE.Mesh(fuselageGeometry(), body));
	const stripeZ = -0.45;
	const stripeR = rAt(stripeZ) * 1.015;
	const stripe = new THREE.Mesh(new THREE.CylinderGeometry(stripeR, rAt(stripeZ - 0.07) * 1.015, 0.14, 32, 1, true), accent);
	stripe.rotation.x = Math.PI / 2;
	stripe.position.z = stripeZ;
	stripe.scale.set(1, 1, 0.94);
	group.add(stripe);

	// Capot moteur, pots d'échappement
	const cowl = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.06, 14, 36), accent);
	cowl.position.z = 1.2;
	group.add(cowl);
	for (const side of [-1, 1]) {
		const pipe = cylinder(0.035, 0.28, metal);
		pipe.rotation.x = Math.PI / 2;
		pipe.position.set(side * 0.36, -0.12, 0.85);
		group.add(pipe);
	}

	// Hélice : cône + 2 pales profilées + disque flou
	const propeller = new THREE.Group();
	propeller.position.z = 1.3;
	const spinnerPts = [
		[0.17, 0],
		[0.16, 0.08],
		[0.12, 0.17],
		[0.05, 0.24],
		[0, 0.26]
	].map(([r, y]) => new THREE.Vector2(r, y));
	const spinnerGeo = new THREE.LatheGeometry(spinnerPts, 24);
	spinnerGeo.rotateX(Math.PI / 2);
	propeller.add(new THREE.Mesh(spinnerGeo, accent));
	const bladeGeo = bladeGeometry();
	for (const a of [0, Math.PI]) {
		const holder = new THREE.Group();
		holder.rotation.z = a;
		const blade = new THREE.Mesh(bladeGeo, dark);
		blade.rotation.x = 0.35; // pale vrillée
		blade.position.z = 0.05;
		holder.add(blade);
		const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.03), glossy(0xffd60a));
		tip.position.set(0.72, 0, 0.06);
		tip.rotation.x = 0.35;
		holder.add(tip);
		propeller.add(holder);
	}
	group.add(propeller);
	const disc = new THREE.Mesh(
		new THREE.CircleGeometry(0.8, 40),
		new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide })
	);
	disc.position.z = 1.37;
	group.add(disc);

	// Ailes (avec un léger dièdre) + cocardes
	const roundel = roundelMaterial(c);
	const addWing = (y: number, z: number, span: number, withRoundel: boolean) => {
		for (const side of [1, -1] as const) {
			const half = new THREE.Mesh(wingGeometry(span, 0.42, -0.36, 0.3, -0.16, side), wings);
			half.position.set(0, y, z);
			half.rotation.z = side * 0.06;
			if (withRoundel) {
				const r = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), roundel);
				r.rotation.x = -Math.PI / 2;
				r.position.set(side * span * 0.68, 0.058, 0.04);
				half.add(r);
			}
			group.add(half);
		}
	};

	// Pilote : tête, casque en cuir, lunettes, écharpe
	const { pilot, scarf } = createPilot(metal);
	group.add(pilot);

	if (type === 'mono') {
		addWing(-0.13, 0.25, 1.75, true);
		pilot.position.set(0, 0.45, 0.12);
		// Verrière transparente
		const canopy = new THREE.Mesh(
			new THREE.SphereGeometry(0.3, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
			new THREE.MeshPhysicalMaterial({ color: 0xbfefff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false })
		);
		canopy.scale.set(0.82, 0.95, 1.45);
		canopy.position.set(0, 0.3, 0.12);
		group.add(canopy);
		const frame = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.018, 8, 28, Math.PI), accent);
		frame.position.set(0, 0.3, 0.12);
		frame.rotation.y = Math.PI / 2;
		frame.scale.set(1.45, 0.95, 0.82);
		group.add(frame);
	} else {
		// Biplan : aile basse + aile haute reliées par des mâts, cockpit ouvert
		addWing(-0.24, 0.3, 1.6, false);
		addWing(0.72, 0.42, 1.85, true);
		pilot.position.set(0, 0.5, -0.2);
		for (const side of [-1, 1]) {
			for (const dz of [0.15, 0.55]) {
				group.add(strut(new THREE.Vector3(side * 1.3, -0.17, dz), new THREE.Vector3(side * 1.38, 0.66, dz + 0.08), 0.022, metal));
				group.add(strut(new THREE.Vector3(side * 0.18, 0.33, dz), new THREE.Vector3(side * 0.32, 0.68, dz + 0.04), 0.02, metal));
			}
		}
		const windscreen = new THREE.Mesh(
			new THREE.PlaneGeometry(0.32, 0.16),
			new THREE.MeshPhysicalMaterial({ color: 0xbfefff, transparent: true, opacity: 0.4, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })
		);
		windscreen.position.set(0, 0.45, 0.05);
		windscreen.rotation.x = -0.5;
		group.add(windscreen);
	}

	// Empennage
	for (const side of [1, -1] as const) {
		const h = new THREE.Mesh(wingGeometry(0.62, -0.92, -1.28, -1.08, -1.26, side, 0.04), wings);
		h.position.y = 0.05;
		group.add(h);
	}
	group.add(new THREE.Mesh(finGeometry(), accent));

	// Numéros de course sur les flancs
	const numMat = numberMaterial(c, number);
	for (const side of [1, -1]) {
		const z = -0.05;
		const d = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), numMat);
		d.position.set(side * (rAt(z) + 0.012), 0.02, z);
		d.rotation.y = side * (Math.PI / 2);
		group.add(d);
	}

	// Train d'atterrissage caréné
	const wheelY = type === 'mono' ? -0.58 : -0.62;
	for (const side of [-1, 1]) {
		group.add(strut(new THREE.Vector3(side * 0.22, -0.2, 0.55), new THREE.Vector3(side * 0.42, wheelY, 0.5), 0.025, metal));
		const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.05, 10, 20), dark);
		wheel.rotation.y = Math.PI / 2;
		wheel.position.set(side * 0.44, wheelY, 0.5);
		group.add(wheel);
		const fairing = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), body);
		fairing.scale.set(0.6, 0.9, 1.6);
		fairing.position.set(side * 0.44, wheelY - 0.01, 0.5);
		group.add(fairing);
	}
	const tailWheel = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.025, 8, 14), dark);
	tailWheel.rotation.y = Math.PI / 2;
	tailWheel.position.set(0, -0.12, -1.25);
	group.add(tailWheel);

	const tail = new THREE.Object3D();
	tail.position.z = -1.4;
	group.add(tail);

	return { kind: 'plane', group, spinners: [{ obj: propeller, axis: 'z', speed: 38 }], emitters: [tail], scarf };
}

/** Petit pilote : tête, casque en cuir, lunettes, écharpe qui flotte */
function createPilot(metal: THREE.Material) {
	const pilot = new THREE.Group();
	pilot.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), matte(0xffd6a5, 0.6)));
	const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI / 1.9), matte(0x8d5524, 0.55));
	helmet.position.y = 0.01;
	pilot.add(helmet);
	for (const side of [-1, 1]) {
		const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.013, 8, 18), metal);
		ring.position.set(side * 0.055, 0.035, 0.115);
		pilot.add(ring);
		const lens = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), glossy(0x7fdbff));
		lens.position.set(side * 0.055, 0.035, 0.12);
		pilot.add(lens);
	}
	const scarf = new THREE.Group();
	scarf.position.set(0, -0.07, -0.08);
	const scarfMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.36), matte(0xe63946, 0.8));
	scarfMesh.position.z = -0.18;
	scarf.add(scarfMesh);
	pilot.add(scarf);
	return { pilot, scarf };
}

const glass = () =>
	new THREE.MeshPhysicalMaterial({ color: 0xbfefff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38, clearcoat: 1, depthWrite: false });

/** Compagnies aériennes imaginaires (aucune vraie marque) */
const AIRLINES = [
	{ name: 'WEBQUEST AIR', color: 0x1d6fe0, accent: 0xffb703 },
	{ name: 'PIXEL JET', color: 0xef233c, accent: 0x1b1b2f },
	{ name: 'CSS AIRWAYS', color: 0x6a4c93, accent: 0x2ec4b6 }
];

/** Avion de ligne biréacteur, regarde vers +Z */
export function createAirliner(variant = 0): Aircraft {
	const al = AIRLINES[variant % AIRLINES.length];
	const group = new THREE.Group();
	const white = glossy(0xf8f9fb);
	const livery = glossy(al.color);
	const accent = glossy(al.accent);
	const grey = new THREE.MeshStandardMaterial({ color: 0xb8c0cc, metalness: 0.6, roughness: 0.35 });
	const dark = matte(0x1b1e27, 0.4);

	// Fuselage long : nez arrondi, queue qui s'affine
	const prof = new THREE.SplineCurve(
		[
			[-3.1, 0.05],
			[-2.6, 0.22],
			[-1.9, 0.42],
			[-1.2, 0.5],
			[1.6, 0.5],
			[2.4, 0.46],
			[2.85, 0.32],
			[3.05, 0.12],
			[3.1, 0.02]
		].map(([z, r]) => new THREE.Vector2(z, r))
	).getPoints(60);
	const lathe = new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.y, p.x)), 36);
	lathe.rotateX(Math.PI / 2);
	group.add(new THREE.Mesh(lathe, white));

	// Hublots + bande aux couleurs de la compagnie, dessinés sur une texture
	const winMat = decal((ctx, sz) => {
		ctx.clearRect(0, 0, sz, sz);
		ctx.fillStyle = hex(al.color);
		ctx.fillRect(0, sz * 0.62, sz, sz * 0.16);
		ctx.fillStyle = '#23304a';
		const n = 22;
		for (let i = 0; i < n; i++) {
			ctx.beginPath();
			ctx.ellipse(sz * 0.04 + (i * sz * 0.92) / (n - 1), sz * 0.4, sz * 0.012, sz * 0.05, 0, 0, Math.PI * 2);
			ctx.fill();
		}
		// porte avant
		ctx.strokeStyle = '#9aa4b2';
		ctx.lineWidth = sz * 0.006;
		ctx.strokeRect(sz * 0.945, sz * 0.24, sz * 0.035, sz * 0.36);
	}, 512);
	for (const side of [1, -1]) {
		const strip = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.5), winMat);
		strip.position.set(side * 0.505, 0.02, 0.15);
		strip.rotation.y = side * (Math.PI / 2);
		if (side < 0) strip.scale.x = -1; // hublot de la porte toujours à l'avant
		group.add(strip);
	}
	// Vitres du cockpit, de chaque côté du nez
	const cockpitMat = decal((ctx, sz) => {
		ctx.clearRect(0, 0, sz, sz);
		ctx.fillStyle = '#1e2a40';
		const w = [
			[0.08, 0.3],
			[0.38, 0.3],
			[0.66, 0.3]
		];
		for (const [x] of w) {
			ctx.beginPath();
			ctx.moveTo(sz * x, sz * 0.65);
			ctx.lineTo(sz * (x + 0.26), sz * 0.65);
			ctx.lineTo(sz * (x + 0.22), sz * 0.35);
			ctx.lineTo(sz * (x + 0.04), sz * 0.35);
			ctx.closePath();
			ctx.fill();
		}
	});
	for (const side of [1, -1]) {
		const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), cockpitMat);
		cw.position.set(side * 0.37, 0.2, 2.62);
		cw.rotation.set(0, side * (Math.PI / 2 - 0.45), 0);
		if (side < 0) cw.scale.x = -1;
		group.add(cw);
	}

	// Ailes en flèche + winglets
	for (const side of [1, -1] as const) {
		const w = new THREE.Mesh(wingGeometry(3.2, 0.9, -0.55, -0.75, -1.15, side, 0.08), white);
		w.position.set(0, -0.28, 0.5);
		w.rotation.z = side * 0.09;
		group.add(w);
		const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.34), livery);
		winglet.position.set(side * 3.28, 0.02, -0.38);
		winglet.rotation.set(-0.35, 0, side * -0.25);
		group.add(winglet);
	}
	// Réacteurs sous les ailes
	const emitters: THREE.Object3D[] = [];
	const spinners: Spinner[] = [];
	for (const side of [1, -1]) {
		const nacelle = new THREE.Group();
		nacelle.position.set(side * 1.15, -0.55, 0.75);
		const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.95, 28, 1, true), livery);
		shell.rotation.x = Math.PI / 2;
		shell.material.side = THREE.DoubleSide;
		nacelle.add(shell);
		const lip = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.03, 10, 28), grey);
		lip.position.z = 0.47;
		nacelle.add(lip);
		const fan = new THREE.Group();
		fan.position.z = 0.32;
		const hub = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 16), grey);
		hub.rotation.x = Math.PI / 2;
		fan.add(hub);
		for (let i = 0; i < 10; i++) {
			const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.01), dark);
			blade.position.y = 0.11;
			const holder = new THREE.Group();
			holder.rotation.z = (i / 10) * Math.PI * 2;
			blade.rotation.y = 0.5;
			holder.add(blade);
			fan.add(holder);
		}
		nacelle.add(fan);
		const back = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), dark);
		back.position.z = -0.47;
		back.rotation.y = Math.PI;
		nacelle.add(back);
		const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.25, 0.6), white);
		pylon.position.set(0, 0.22, -0.05);
		nacelle.add(pylon);
		group.add(nacelle);
		spinners.push({ obj: fan, axis: 'z', speed: 30 });
		const e = new THREE.Object3D();
		// Les traînées naissent derrière la queue, dans l'axe des réacteurs (pas autour de l'avion)
		e.position.set(side * 1.15, -0.45, -3.6);
		group.add(e);
		emitters.push(e);
	}

	// Empennage : stabilisateurs + grande dérive aux couleurs de la compagnie
	for (const side of [1, -1] as const) {
		const h = new THREE.Mesh(wingGeometry(1.15, -2.2, -2.75, -2.75, -3.05, side, 0.05), white);
		h.position.y = 0.15;
		h.rotation.z = side * 0.08;
		group.add(h);
	}
	const fs = new THREE.Shape();
	fs.moveTo(-1.95, 0.3);
	fs.lineTo(-2.85, 1.55);
	fs.lineTo(-3.25, 1.55);
	fs.lineTo(-3.05, 0.2);
	fs.lineTo(-1.95, 0.3);
	const finGeo = new THREE.ExtrudeGeometry(fs, EXTRUDE(0.06, 0.02));
	finGeo.rotateY(-Math.PI / 2);
	finGeo.translate(0.03, 0, 0);
	group.add(new THREE.Mesh(finGeo, livery));
	// Logo inventé sur la dérive : un cercle avec un avion en papier
	const logoMat = decal((ctx, sz) => {
		const r = sz / 2;
		ctx.fillStyle = hex(al.accent);
		ctx.beginPath();
		ctx.arc(r, r, r * 0.9, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#ffffff';
		ctx.beginPath();
		ctx.moveTo(r * 0.45, r * 1.05);
		ctx.lineTo(r * 1.6, r * 0.5);
		ctx.lineTo(r * 1.05, r * 1.55);
		ctx.lineTo(r * 0.95, r * 1.15);
		ctx.closePath();
		ctx.fill();
	});
	for (const side of [1, -1]) {
		const logo = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), logoMat);
		logo.position.set(side * 0.07, 0.95, -2.65);
		logo.rotation.y = side * (Math.PI / 2);
		group.add(logo);
	}
	// Nom de la compagnie à l'avant
	const nameMat = decal((ctx, sz) => {
		ctx.clearRect(0, 0, sz, sz);
		ctx.fillStyle = hex(al.color);
		ctx.font = `bold ${sz * 0.11}px 'Arial Black', Arial, sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(al.name, sz / 2, sz / 2, sz * 0.96);
	}, 512);
	for (const side of [1, -1]) {
		const name = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), nameMat);
		name.position.set(side * 0.508, 0.3, 0.9);
		name.rotation.y = side * (Math.PI / 2);
		if (side < 0) name.rotation.y = -Math.PI / 2;
		group.add(name);
	}

	// Train d'atterrissage rentré : rien à montrer, on est en vol ✈️
	return { kind: 'airliner', group, spinners, emitters };
}

/** Hélicoptère, regarde vers +Z */
export function createHelicopter(c: PlaneColors = PALETTES[0]): Aircraft {
	const group = new THREE.Group();
	const body = glossy(c.body);
	const accent = glossy(c.accent);
	const metal = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.8, roughness: 0.3 });
	const dark = matte(0x22252e, 0.5);

	// Cabine : arrière peint, avant vitré (on voit le pilote !)
	const cabinGeo = (phiStart: number, phiLen: number, thStart: number, thLen: number, r = 0.6) =>
		new THREE.SphereGeometry(r, 32, 24, phiStart, phiLen, thStart, thLen);
	const shell = new THREE.Group();
	shell.scale.set(0.85, 0.8, 1.15);
	shell.add(new THREE.Mesh(cabinGeo(Math.PI, Math.PI, 0, Math.PI), body)); // moitié arrière
	shell.add(new THREE.Mesh(cabinGeo(0, Math.PI, Math.PI * 0.58, Math.PI * 0.42), body)); // bas de l'avant
	shell.add(new THREE.Mesh(cabinGeo(0, Math.PI, 0, Math.PI * 0.58, 0.605), glass())); // bulle vitrée
	group.add(shell);
	const seat = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.08), matte(0x3d405b));
	seat.position.set(0, -0.02, -0.05);
	group.add(seat);
	const { pilot, scarf } = createPilot(metal);
	pilot.position.set(0, 0.08, 0.12);
	pilot.scale.setScalar(1.1);
	group.add(pilot);
	const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 40), accent);
	band.rotation.x = Math.PI / 2;
	band.scale.set(1, 1.35, 1);
	band.position.y = -0.18;
	group.add(band);

	// Poutre de queue
	const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.06, 1.9, 16), body);
	boom.rotation.x = Math.PI / 2;
	boom.position.set(0, 0.12, -1.3);
	group.add(boom);
	const finS = new THREE.Shape();
	finS.moveTo(-2.05, 0.05);
	finS.lineTo(-2.3, 0.6);
	finS.lineTo(-2.42, 0.6);
	finS.lineTo(-2.35, 0.0);
	finS.lineTo(-2.05, 0.05);
	const finGeo = new THREE.ExtrudeGeometry(finS, EXTRUDE(0.04, 0.015));
	finGeo.rotateY(-Math.PI / 2);
	finGeo.translate(0.02, 0, 0);
	group.add(new THREE.Mesh(finGeo, accent));
	const stab = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.18), accent);
	stab.position.set(0, 0.12, -1.95);
	group.add(stab);

	// Rotor de queue (tourne autour de l'axe X)
	const tailRotor = new THREE.Group();
	tailRotor.position.set(0.09, 0.4, -2.3);
	for (const a of [0, Math.PI / 2]) {
		const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.06), dark);
		b.rotation.x = a;
		tailRotor.add(b);
	}
	group.add(tailRotor);

	// Rotor principal (tourne autour de l'axe Y) + disque flou
	const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.3, 12), metal);
	mast.position.y = 0.58;
	group.add(mast);
	const rotor = new THREE.Group();
	rotor.position.y = 0.74;
	rotor.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), metal));
	for (let i = 0; i < 3; i++) {
		const holder = new THREE.Group();
		holder.rotation.y = (i / 3) * Math.PI * 2;
		const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 2.0), dark);
		blade.position.z = 1.0;
		blade.rotation.z = 0.08;
		holder.add(blade);
		rotor.add(holder);
	}
	group.add(rotor);
	const disc = new THREE.Mesh(
		new THREE.CircleGeometry(2.05, 48),
		new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })
	);
	disc.rotation.x = -Math.PI / 2;
	disc.position.y = 0.75;
	group.add(disc);

	// Patins
	for (const side of [-1, 1]) {
		const skid = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 1.5, 4, 10), metal);
		skid.rotation.x = Math.PI / 2;
		skid.position.set(side * 0.42, -0.72, 0.05);
		group.add(skid);
		for (const z of [-0.35, 0.4]) group.add(strut(new THREE.Vector3(side * 0.25, -0.35, z), new THREE.Vector3(side * 0.42, -0.72, z), 0.025, metal));
	}

	return {
		kind: 'helicopter',
		group,
		spinners: [
			{ obj: rotor, axis: 'y', speed: 22 },
			{ obj: tailRotor, axis: 'x', speed: 45 }
		],
		emitters: [],
		scarf
	};
}

/** Éclairage « studio » doux pour que les avions brillent comme des jouets */
export function addStudioLight(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
	const pmrem = new THREE.PMREMGenerator(renderer);
	const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = env;
	scene.environmentIntensity = 0.6;
	pmrem.dispose();
	scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb4d9, 1.3));
	const sun = new THREE.DirectionalLight(0xfff2d6, 2.2);
	sun.position.set(5, 8, 6);
	scene.add(sun);
	return env;
}

/** Un nuage « low poly » fait de quelques boules */
export function createCloud(rand = Math.random) {
	const g = new THREE.Group();
	const m = new THREE.MeshStandardMaterial({
		color: 0xffffff,
		emissive: 0xffffff,
		emissiveIntensity: 0.45,
		flatShading: true,
		roughness: 1,
		transparent: true,
		opacity: 0.85
	});
	const n = 3 + Math.floor(rand() * 3);
	for (let i = 0; i < n; i++) {
		const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + rand() * 0.5, 1), m);
		s.position.set(i * 0.7 - n * 0.35, rand() * 0.3, rand() * 0.4);
		s.rotation.set(rand() * 3, rand() * 3, rand() * 3);
		g.add(s);
	}
	return g;
}

/** Libère la mémoire GPU d'une scène */
export function disposeScene(root: THREE.Object3D) {
	const mats = new Set<THREE.Material>();
	root.traverse((o) => {
		const m = o as THREE.Mesh;
		if (m.geometry) m.geometry.dispose();
		if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.add(x));
	});
	for (const m of mats) {
		const map = (m as THREE.MeshStandardMaterial).map;
		if (map) map.dispose();
		m.dispose();
	}
}
