import * as THREE from 'three';
import { createPlane, disposeScene, addStudioLight, PALETTES } from './plane.ts';

let running = false;

/** Un avion traverse l'écran en tirant une banderole (pour fêter une réussite) */
export function flyby(message = 'BRAVO !') {
	if (running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	running = true;

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	const canvas = renderer.domElement;
	canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998';
	canvas.setAttribute('aria-hidden', 'true');
	document.body.appendChild(canvas);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
	camera.position.set(0, 0, 14);
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	const env = addStudioLight(renderer, scene);

	const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
	const plane = createPlane(palette, Math.random() < 0.5 ? 'mono' : 'biplane', 1);
	plane.group.scale.setScalar(0.8);
	scene.add(plane.group);

	// Banderole : un texte dessiné sur un canvas, collé sur un rectangle qui ondule
	const tc = document.createElement('canvas');
	tc.width = 1024;
	tc.height = 256;
	const ctx = tc.getContext('2d')!;
	ctx.fillStyle = '#ffffff';
	ctx.beginPath();
	ctx.roundRect(8, 8, 1008, 240, 40);
	ctx.fill();
	ctx.lineWidth = 12;
	ctx.strokeStyle = '#' + palette.body.toString(16).padStart(6, '0');
	ctx.stroke();
	ctx.fillStyle = ctx.strokeStyle;
	ctx.font = "bold 150px Fredoka, 'Arial Black', sans-serif";
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText(message, 512, 136, 960);
	const tex = new THREE.CanvasTexture(tc);
	tex.colorSpace = THREE.SRGBColorSpace;
	const bannerGeo = new THREE.PlaneGeometry(4.8, 1.2, 32, 1);
	const base = Float32Array.from(bannerGeo.attributes.position.array);
	const banner = new THREE.Mesh(bannerGeo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }));
	scene.add(banner);

	const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
	const rope = new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: 0x555555 }));
	scene.add(rope);

	const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(20));
	const halfW = (visH * camera.aspect) / 2;
	const startX = -halfW - 2;
	const endX = halfW + 9; // la banderole doit sortir aussi
	const DURATION = 3.6;
	const clock = new THREE.Clock();
	const tailPos = new THREE.Vector3();

	renderer.setAnimationLoop(() => {
		const time = clock.getElapsedTime();
		const k = time / DURATION;
		const x = startX + (endX - startX) * k;
		const y = 1.8 + Math.sin(k * Math.PI * 2) * 0.6;
		const dy = Math.cos(k * Math.PI * 2) * 0.6 * Math.PI * 2 / (endX - startX);

		plane.group.position.set(x, y, 0);
		plane.group.rotation.set(0, Math.PI / 2, 0);
		plane.group.rotateX(-dy * 0.8); // nez qui suit la courbe
		plane.group.rotateZ(Math.sin(time * 3) * 0.12);
		for (const sp of plane.spinners) sp.obj.rotation[sp.axis] += sp.speed / 45;
		if (plane.scarf) plane.scarf.rotation.y = Math.sin(time * 16) * 0.4;

		// La banderole suit, en ondulant
		plane.emitters[0].getWorldPosition(tailPos);
		const bx = tailPos.x - 0.8 - 2.4;
		banner.position.set(bx, tailPos.y - 0.05, -0.2);
		const pos = bannerGeo.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			const ox = base[i * 3];
			const fromRope = (2.4 - ox) / 4.8; // 0 près de la corde, 1 au bout
			pos.setZ(i, Math.sin(ox * 2.2 + time * 9) * 0.25 * fromRope);
			pos.setY(i, base[i * 3 + 1] + Math.sin(ox * 1.5 + time * 6) * 0.08 * fromRope);
		}
		pos.needsUpdate = true;
		rope.geometry.setFromPoints([tailPos.clone(), new THREE.Vector3(bx + 2.4, tailPos.y - 0.05, -0.2)]);

		renderer.render(scene, camera);

		if (k >= 1) {
			renderer.setAnimationLoop(null);
			disposeScene(scene);
			env.dispose();
			renderer.dispose();
			canvas.remove();
			running = false;
		}
	});
}
