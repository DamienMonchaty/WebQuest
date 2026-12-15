import * as THREE from 'three';

export type PlaneColors = { body: number; wings: number; accent: number };

export const PALETTES: PlaneColors[] = [
	{ body: 0xff4d6d, wings: 0xfff1e6, accent: 0xffbe0b },
	{ body: 0x3a86ff, wings: 0xffffff, accent: 0xff006e },
	{ body: 0x06d6a0, wings: 0xfff3b0, accent: 0x8338ec },
	{ body: 0xfb5607, wings: 0xffffff, accent: 0x3a86ff }
];

const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
	new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.6, ...extra });

const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

export type Plane = { group: THREE.Group; propeller: THREE.Object3D; tail: THREE.Object3D };

/**
 * Petit avion à hélice « cartoon » construit avec des formes simples.
 * Il regarde vers +Z (comme ça Object3D.lookAt l'oriente dans le sens du vol).
 */
export function createPlane(c: PlaneColors = PALETTES[0]): Plane {
	const group = new THREE.Group();
	const body = mat(c.body);
	const wings = mat(c.wings);
	const accent = mat(c.accent);

	// Fuselage : un cylindre couché, plus fin vers la queue
	const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 2.2, 8), body);
	fuselage.rotation.x = Math.PI / 2;
	group.add(fuselage);

	// Capot moteur + hélice
	const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.35, 8), accent);
	engine.rotation.x = Math.PI / 2;
	engine.position.z = 1.2;
	group.add(engine);

	const propeller = new THREE.Group();
	propeller.position.z = 1.45;
	const hub = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 8), mat(0xdddddd));
	hub.rotation.x = Math.PI / 2;
	hub.position.z = 0.1;
	propeller.add(hub);
	const blade = box(0.12, 1.5, 0.04, mat(0x333344));
	propeller.add(blade);
	const blade2 = blade.clone();
	blade2.rotation.z = Math.PI / 2;
	propeller.add(blade2);
	group.add(propeller);

	// Ailes principales avec des bouts colorés
	const wing = box(3.4, 0.08, 0.75, wings);
	wing.position.set(0, -0.05, 0.35);
	group.add(wing);
	for (const side of [-1, 1]) {
		const tip = box(0.35, 0.1, 0.77, accent);
		tip.position.set(side * 1.6, -0.05, 0.35);
		group.add(tip);
	}

	// Cockpit vitré
	const cockpit = new THREE.Mesh(
		new THREE.SphereGeometry(0.28, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2),
		mat(0x9bf6ff, { metalness: 0.3, roughness: 0.15 })
	);
	cockpit.position.set(0, 0.28, 0.25);
	cockpit.scale.set(1, 0.9, 1.5);
	group.add(cockpit);

	// Empennage
	const tailplane = box(1.3, 0.06, 0.4, wings);
	tailplane.position.set(0, 0.02, -1.0);
	group.add(tailplane);
	const fin = box(0.06, 0.55, 0.45, accent);
	fin.position.set(0, 0.3, -1.0);
	group.add(fin);

	// Roues
	for (const side of [-1, 1]) {
		const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10), mat(0x222222));
		wheel.rotation.z = Math.PI / 2;
		wheel.position.set(side * 0.35, -0.48, 0.55);
		group.add(wheel);
		const leg = box(0.04, 0.3, 0.04, mat(0x555555));
		leg.position.set(side * 0.3, -0.32, 0.55);
		group.add(leg);
	}

	const tail = new THREE.Object3D();
	tail.position.z = -1.2;
	group.add(tail);

	group.traverse((o) => {
		if ((o as THREE.Mesh).isMesh) o.castShadow = false;
	});
	return { group, propeller, tail };
}

/** Un nuage « low poly » fait de quelques boules */
export function createCloud(rand = Math.random) {
	const g = new THREE.Group();
	const m = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.45, flatShading: true, roughness: 1, transparent: true, opacity: 0.85 });
	const n = 3 + Math.floor(rand() * 3);
	for (let i = 0; i < n; i++) {
		const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + rand() * 0.5, 0), m);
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
		const map = (m as THREE.MeshBasicMaterial).map;
		if (map) map.dispose();
		m.dispose();
	}
}
