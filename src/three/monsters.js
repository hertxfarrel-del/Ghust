import * as THREE from 'three';
import { GEO, TAU, add, group, mat, glowMat, glowSprite, orb, clamp, pick } from './utils.js';
import { mixHex } from '../data.js';

// ---------------------------------------------------------------------------
// Utilidades de figuras
// ---------------------------------------------------------------------------
export function computeFigureBounds(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const tmp = new THREE.Box3();
  root.traverse(o => {
    if (!o.isMesh || o.isSprite || o.isPoints) return;
    if (!o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    box.union(tmp);
  });
  return box;
}

export function normalizeFigure(root, targetHeight, opts = {}) {
  const { minY = 0 } = opts;
  const box = computeFigureBounds(root);
  const h = Math.max(0.05, box.max.y - box.min.y);
  const s = targetHeight / h;
  root.scale.multiplyScalar(s);
  root.position.y -= box.min.y * s - minY;
  root.updateMatrixWorld(true);
  return { scale: s, height: targetHeight, width: (box.max.x - box.min.x) * s, depth: (box.max.z - box.min.z) * s };
}

export function newRig(root) {
  return {
    root, t: Math.random() * 10, phase: Math.random() * TAU, anim: null, orbiters: [], spinners: [], floaters: {},
    setAnim(type, dur = 0.7) { this.anim = { type, t: 0, dur }; },
  };
}

export function animProgress(rig, dt) {
  const a = rig.anim;
  if (!a) return null;
  a.t += dt;
  const p = clamp(a.t / a.dur, 0, 1);
  if (a.t >= a.dur) rig.anim = null;
  return { ...a, p, bell: Math.sin(p * Math.PI) };
}

// Hoja curva tipo guadaña / mantis. Se extiende desde el origen hacia -Y.
export function scytheGeo(len = 1.5, curve = 0.55, width = 0.28, thick = 0.045) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.25, 0);
  s.quadraticCurveTo(width * 0.55, -len * 0.45, width * 0.25 + curve, -len);
  s.quadraticCurveTo(-width * 0.1 + curve * 0.35, -len * 0.72, -width * 0.55, -len * 0.22);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.018, bevelSegments: 1 });
  g.translate(0, 0, -thick / 2);
  return g;
}

function auraRune(parent, radius, color, opacity = 0.55) {
  const g = group(parent, [0, 0.03, 0]);
  const r1 = new THREE.Mesh(GEO.torus(radius, radius * 0.022, 5, 64), glowMat(color, opacity)); r1.rotation.x = Math.PI / 2; g.add(r1);
  const r2 = new THREE.Mesh(GEO.torus(radius * 0.78, radius * 0.014, 5, 48), glowMat(color, opacity * 0.6)); r2.rotation.x = Math.PI / 2; g.add(r2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const tick = new THREE.Mesh(GEO.box(radius * 0.16, radius * 0.015, 0.03), glowMat(color, opacity));
    tick.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius); tick.rotation.y = -a; g.add(tick);
  }
  return g;
}

// ---------------------------------------------------------------------------
// DEADPIS — pequeño monstruo vegetal de cuatro patas
// ---------------------------------------------------------------------------
export function buildDeadpis(variant = 0) {
  const root = new THREE.Group(); root.name = 'Deadpis';
  const rig = newRig(root);
  const body = group(root, [0, 0, 0], [0, 0, 0], 'body'); rig.body = body;
  const accent = ['#ff8a3d', '#ffd166', '#ff6fb5', '#b58cff', '#7ff5c4'][variant % 5];
  const green = mat('#417d3a', { roughness: 0.7, metalness: 0.08 });
  const greenDark = mat('#234729', { roughness: 0.82, metalness: 0.06 });
  const belly = mat('#a7d66a', { roughness: 0.72, metalness: 0.03 });
  const leaf = mat('#5fbf57', { roughness: 0.62, metalness: 0.08, side: THREE.DoubleSide });
  const leafLight = mat('#a7e66f', { roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide });
  const spikeMat = mat(accent, { roughness: 0.4, metalness: 0.2, emissive: accent, emissiveIntensity: 0.45 });
  const bone = mat('#e9dfbf', { roughness: 0.55, metalness: 0.1 });
  const dark = mat('#120d12', { roughness: 0.5 });
  const glow = glowMat('#ffe57a', 0.95);

  // Cuerpo bulboso
  add(body, GEO.sphere(0.44, 22, 16), green, { pos: [0, 0.62, -0.02], scale: [1.04, 0.94, 1.18], cast: true });
  add(body, GEO.sphere(0.34, 18, 12), belly, { pos: [0, 0.52, 0.24], scale: [0.92, 0.8, 0.6] });
  // lomo con bultos
  for (let i = 0; i < 4; i++) {
    const x = [-0.2, 0.2, -0.12, 0.12][i], z = [-0.16, -0.12, 0.16, 0.18][i];
    const sh = 0.16 + (i % 2) * 0.05 + variant * 0.012;
    add(body, GEO.cone(sh, 0.22 + variant * 0.03, 6), spikeMat, { pos: [x, 0.95 - Math.abs(x) * 0.35, z], rot: [0.15, 0, x * 0.9], cast: true });
  }
  // hojas del lomo
  for (const [x, z, rz, s] of [[-0.3, -0.18, 0.7, 0.9], [0.3, -0.18, -0.7, 0.9], [0, -0.34, 0.05, 1.0]]) {
    add(body, GEO.sphere(0.22, 12, 8), leaf, { pos: [x, 0.82, z - 0.08], rot: [0.5, 0, rz], scale: [0.55 * s, 1.25 * s, 0.14], cast: true });
  }
  // cola
  const tail = group(body, [0, 0.56, -0.48], [0.4, 0, 0]);
  add(tail, GEO.cone(0.13, 0.46, 8), greenDark, { pos: [0, 0.06, -0.2], rot: [1.15, 0, 0], cast: true });
  add(tail, GEO.sphere(0.1, 10, 8), leafLight, { pos: [0, 0.2, -0.42], scale: [1, 1.1, 0.25], rot: [0.6, 0, 0] });
  rig.tail = tail;

  // cabeza
  const head = group(body, [0, 0.72, 0.3]); rig.head = head;
  add(head, GEO.sphere(0.36, 20, 14), green, { scale: [1.06, 0.92, 0.95], cast: true });
  add(head, GEO.sphere(0.25, 16, 10), belly, { pos: [0, -0.1, 0.2], scale: [1.0, 0.62, 0.55] });
  // ojos
  for (const side of [-1, 1]) {
    add(head, GEO.sphere(0.105, 14, 10), glow, { pos: [side * 0.17, 0.055, 0.255], scale: [0.92, 1.08, 0.55] });
    add(head, GEO.sphere(0.05, 10, 8), dark, { pos: [side * 0.16, 0.05, 0.31], scale: [0.55, 1.25, 0.45] });
    add(head, GEO.sphere(0.02, 8, 6), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8 }), { pos: [side * 0.145 + 0.012, 0.085, 0.335] });
    // cejas hojas
    add(head, GEO.sphere(0.15, 10, 6), leafDarkMat(leaf), { pos: [side * 0.19, 0.19, 0.18], rot: [0.2, 0, side * -0.55], scale: [1.1, 0.3, 0.55] });
  }
  // boca y colmillos
  add(head, GEO.sphere(0.17, 14, 8), dark, { pos: [0, -0.14, 0.27], scale: [1.0, 0.42, 0.32] });
  for (const side of [-1, 1]) {
    add(head, GEO.cone(0.045, 0.15, 6), bone, { pos: [side * 0.09, -0.085, 0.31], rot: [0.1, 0, side * 0.1] });
    add(head, GEO.cone(0.035, 0.1, 6), bone, { pos: [side * 0.05, -0.185, 0.3], rot: [Math.PI - 0.05, 0, 0] });
  }
  // cuernos de rama
  for (const side of [-1, 1]) {
    const hg = group(head, [side * 0.23, 0.24, -0.02]);
    add(hg, GEO.cyl(0.035, 0.055, 0.24, 6), mat('#5a3c2a', { roughness: 0.8 }), { pos: [side * 0.05, 0.06, 0], rot: [0, 0, -side * 0.55], cast: true });
    add(hg, GEO.cone(0.035, 0.22, 6), mat('#5a3c2a', { roughness: 0.8 }), { pos: [side * 0.14, 0.2, 0.02], rot: [0.2, 0, -side * 0.25] });
    add(hg, GEO.sphere(0.055, 8, 6), leafLight, { pos: [side * 0.09, 0.1, 0.03], rot: [0, 0, -side * 0.9], scale: [1.15, 0.45, 0.25] });
  }
  // hoja corona
  add(head, GEO.sphere(0.2, 12, 8), leafLight, { pos: [0, 0.32, 0.02], rot: [0.2, 0, 0.1], scale: [0.95, 0.35, 0.25] });
  add(head, GEO.sphere(0.16, 12, 8), leaf, { pos: [0, 0.34, -0.08], rot: [-0.5, 0, 0], scale: [0.9, 0.35, 0.3] });

  // cuatro patas
  const legs = [];
  for (const [sx, sz, i] of [[-1, 1, 0], [1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
    const lg = group(body, [sx * 0.29, 0.3, sz * 0.22 + (sz > 0 ? 0.12 : -0.14)]);
    add(lg, GEO.capsule(0.095, 0.15, 4, 8), greenDark, { pos: [0, -0.1, 0], cast: true });
    add(lg, GEO.sphere(0.115, 10, 8), green, { pos: [0, -0.22, 0.04], scale: [1.05, 0.6, 1.25], cast: true });
    for (let c = -1; c <= 1; c++) add(lg, GEO.cone(0.03, 0.1, 5), bone, { pos: [c * 0.055, -0.26, 0.15], rot: [1.1, 0, 0] });
    legs.push({ g: lg, phase: i * 1.6, baseY: lg.position.y });
  }
  rig.legs = legs;

  // aura y halo
  rig.aura = auraRune(root, 0.72, accent, 0.4);
  const halo = glowSprite(accent, 2.0, 0.3); halo.position.set(0, 0.8, -0.25); body.add(halo);
  rig.halo = halo;
  rig.update = (dt, t) => {
    rig.t += dt; const time = t ?? rig.t;
    const b = Math.sin(time * 2.2 + rig.phase);
    body.position.y = 0.02 + b * 0.025;
    body.rotation.z = Math.sin(time * 1.1 + rig.phase) * 0.035;
    head.rotation.x = Math.sin(time * 1.7 + 0.6) * 0.07 + b * 0.025;
    head.rotation.y = Math.sin(time * 0.8 + rig.phase) * 0.1;
    tail.rotation.z = Math.sin(time * 3.2 + rig.phase) * 0.4;
    legs.forEach(l => { l.g.rotation.x = Math.sin(time * 2.2 + l.phase) * 0.14; });
    rig.aura.rotation.y = time * 0.3;
    const pr = animProgress(rig, dt);
    if (pr) { body.position.y += pr.bell * 0.25 * (pr.type === 'leap' ? 1.4 : 0.5); body.rotation.x = pr.type === 'slam' ? pr.bell * 0.35 : 0; }
    else body.rotation.x += (0 - body.rotation.x) * Math.min(1, dt * 8);
  };
  root.userData.rig = rig;
  normalizeFigure(root, 1.28);
  return root;
}

function leafDarkMat(m) { return m; }

// ---------------------------------------------------------------------------
// DEADTOUCHERS — espectro de ramas retorcidas
// ---------------------------------------------------------------------------
export function buildDeadtouchers(variant = 0) {
  const root = new THREE.Group(); root.name = 'Deadtouchers';
  const rig = newRig(root);
  const body = group(root, [0, 0.12, 0], [0, 0, 0], 'body'); rig.body = body;
  const accents = ['#7dffb0', '#8be9ff', '#d1a0ff', '#ffcf6e', '#ff8fb5'];
  const accent = accents[variant % accents.length];
  const robe = mat('#2b2249', { roughness: 0.86, metalness: 0.06, side: THREE.DoubleSide });
  const robeMid = mat('#46366f', { roughness: 0.8, metalness: 0.08, side: THREE.DoubleSide });
  const wood = mat('#3d2b27', { roughness: 0.85, metalness: 0.05 });
  const bone = mat('#ddd4bc', { roughness: 0.6, metalness: 0.08 });
  const glow = glowMat(accent, 0.95);
  const glowSoft = glowMat(accent, 0.45);

  // Túnica inferior deshilachada
  add(body, GEO.cone(0.5, 0.95, 9, 1, true), robe, { pos: [0, 1.0, 0], cast: true });
  add(body, GEO.cone(0.38, 0.7, 8, 1, true), robeMid, { pos: [0, 1.2, 0.02], cast: true });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.2;
    const len = 0.32 + (i % 3) * 0.1;
    const strip = add(body, GEO.cone(0.085, len, 4), i % 2 ? robe : robeMid, { pos: [Math.cos(a) * 0.34, 0.5 - len * 0.2, Math.sin(a) * 0.34], rot: [Math.PI + Math.sin(a) * 0.25, 0, Math.cos(a) * 0.28], cast: true });
  }
  // Torso
  add(body, GEO.sphere(0.4, 20, 14), robe, { pos: [0, 1.35, 0], scale: [0.95, 0.95, 0.72], cast: true });
  // costillas de madera
  for (let i = 0; i < 4; i++) {
    const y = 1.2 + i * 0.11;
    const rib = new THREE.Mesh(GEO.torus(0.25 - Math.abs(i - 1.5) * 0.025, 0.022, 5, 22, Math.PI), wood);
    rib.position.set(0, y, 0.23); rib.rotation.set(0.1, 0, Math.PI + 0.12); body.add(rib);
  }
  const core = orb(accent, '#ffffff', 0.13, 1.7); core.position.set(0, 1.34, 0.25); body.add(core);
  rig.core = core;
  // hombreras de rama
  for (const side of [-1, 1]) {
    add(body, GEO.sphere(0.2, 12, 8), robeMid, { pos: [side * 0.42, 1.55, 0], scale: [1.15, 0.6, 0.95], cast: true });
    add(body, GEO.cone(0.07, 0.34, 6), wood, { pos: [side * 0.52, 1.78, -0.02], rot: [0.1, 0, -side * 0.6] });
    add(body, GEO.sphere(0.13, 10, 6), robeMid, { pos: [side * 0.47, 1.62, 0.02], rot: [0, 0, -side * 0.45], scale: [1.25, 0.5, 0.7] });
  }
  // Capucha y máscara
  const head = group(body, [0, 1.86, 0.03]); rig.head = head;
  add(head, GEO.sphere(0.33, 20, 14), robe, { scale: [1.0, 1.06, 0.98], cast: true });
  add(head, GEO.cone(0.22, 0.5, 8), robe, { pos: [0, 0.28, -0.14], rot: [-0.75, 0, 0], scale: [1, 1, 0.85], cast: true });
  // máscara pálida
  add(head, GEO.sphere(0.23, 18, 12), bone, { pos: [0, 0.02, 0.23], scale: [0.95, 1.18, 0.3], cast: true });
  for (const side of [-1, 1]) {
    add(head, GEO.sphere(0.07, 12, 8), glow, { pos: [side * 0.085, 0.055, 0.31], scale: [1.0, 1.35, 0.4] });
    add(head, GEO.sphere(0.075, 10, 8), mat('#120c18', { roughness: 0.6 }), { pos: [side * 0.085, 0.055, 0.29], scale: [1.0, 1.35, 0.35] });
    add(head, GEO.sphere(0.032, 8, 6), glow, { pos: [side * 0.08, 0.055, 0.335], scale: [1, 1.2, 0.4] });
  }
  add(head, GEO.box(0.08, 0.14, 0.04), mat('#1a1220', { roughness: 0.7 }), { pos: [0, -0.08, 0.305], scale: [0.7, 1.25, 1] });
  for (let i = -1; i <= 1; i++) add(head, GEO.box(0.018, 0.1, 0.03), bone, { pos: [i * 0.038, -0.085, 0.327] });
  // Astas
  for (const side of [-1, 1]) {
    const ag = group(head, [side * 0.18, 0.2, 0]);
    add(ag, GEO.cyl(0.035, 0.06, 0.42, 6), wood, { pos: [side * 0.12, 0.16, 0], rot: [0.1, 0, -side * 0.7], cast: true });
    add(ag, GEO.cyl(0.022, 0.04, 0.34, 6), wood, { pos: [side * 0.28, 0.39, 0.02], rot: [0.25, 0, -side * 0.25], cast: true });
    add(ag, GEO.cyl(0.022, 0.032, 0.28, 6), wood, { pos: [side * 0.23, 0.23, -0.04], rot: [-0.5, 0, side * 0.15], cast: true });
    add(ag, GEO.cone(0.035, 0.18, 6), wood, { pos: [side * 0.12, 0.23, 0.12], rot: [0.7, 0, -side * 0.6] });
    add(ag, GEO.sphere(0.045, 8, 6), glow, { pos: [side * 0.33, 0.55, 0.05], scale: [1, 1.2, 1] });
  }
  // Brazos largos
  const armL = group(body, [0.44, 1.5, 0]), armR = group(body, [-0.44, 1.5, 0]);
  rig.armL = armL; rig.armR = armR;
  for (const [arm, side] of [[armL, 1], [armR, -1]]) {
    arm.rotation.set(-0.35, 0, side * 0.55);
    add(arm, GEO.capsule(0.085, 0.34, 4, 8), robeMid, { pos: [0, -0.25, 0], cast: true });
    add(arm, GEO.sphere(0.095, 10, 8), wood, { pos: [0, -0.48, 0] });
    const fore = group(arm, [0, -0.48, 0]); fore.rotation.x = -0.55;
    add(fore, GEO.capsule(0.07, 0.38, 4, 8), wood, { pos: [0, -0.26, 0], cast: true });
    // mano con dedos
    const hand = group(fore, [0, -0.52, 0]);
    for (let f = -1; f <= 1; f++) add(hand, GEO.cone(0.032, 0.3, 5), bone, { pos: [f * 0.075, -0.14, f * 0.02], rot: [0.3 + f * 0.1, 0, f * 0.35] });
    add(hand, GEO.cone(0.032, 0.24, 5), bone, { pos: [side * -0.11, -0.07, 0.03], rot: [0.2, 0, side * -0.95] });
  }
  // farol colgante en la mano izquierda
  const lantern = group(armL, [0, -1.05, 0.1]);
  add(lantern, GEO.cyl(0.012, 0.012, 0.3, 5), wood, { pos: [0, 0.3, 0] });
  add(lantern, GEO.torus(0.11, 0.02, 5, 16), wood, { pos: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0] });
  add(lantern, GEO.sphere(0.085, 12, 8), glow, { pos: [0, 0.0, 0], scale: [0.9, 1.15, 0.9] });
  add(lantern, GEO.cyl(0.09, 0.11, 0.04, 8), wood, { pos: [0, -0.1, 0] });
  const lglow = glowSprite(accent, 1.3, 0.6); lglow.position.set(0, 0, 0); lantern.add(lglow);
  rig.lantern = lantern;
  // Raíces inferiores
  const tendrils = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.4;
    const tg = group(body, [Math.cos(a) * 0.24, 0.48, Math.sin(a) * 0.24]);
    add(tg, GEO.capsule(0.03, 0.35, 3, 6), wood, { pos: [0, -0.2, 0], rot: [Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25] });
    add(tg, GEO.cone(0.03, 0.18, 5), wood, { pos: [0, -0.46, 0], rot: [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5 + Math.PI] });
    tendrils.push({ g: tg, phase: i * 1.3 });
  }
  rig.tendrils = tendrils;
  rig.aura = auraRune(root, 0.8, accent, 0.42);
  // motas orbitando
  for (let i = 0; i < 3; i++) { const o = orb(accent, '#ffffff', 0.045, 1.2); body.add(o); rig.orbiters.push({ obj: o, r: 0.66 + i * 0.12, h: 1.1 + i * 0.25, speed: 0.8 + i * 0.2, phase: i * 2.1 }); }

  rig.update = (dt, t) => {
    rig.t += dt; const time = t ?? rig.t;
    const b = Math.sin(time * 1.45 + rig.phase);
    body.position.y = 0.14 + b * 0.07;
    body.rotation.z = Math.sin(time * 0.9 + rig.phase) * 0.035;
    head.rotation.y = Math.sin(time * 0.7 + 1.1) * 0.16;
    head.rotation.x = Math.sin(time * 1.2) * 0.05;
    armL.rotation.x = -0.35 + Math.sin(time * 1.4 + 0.5) * 0.12;
    armR.rotation.x = -0.35 + Math.sin(time * 1.4 + 2.1) * 0.12;
    armL.rotation.z = 0.55 + Math.sin(time * 1.1) * 0.06;
    armR.rotation.z = -0.55 - Math.sin(time * 1.1) * 0.06;
    lantern.rotation.z = Math.sin(time * 2.0) * 0.14;
    lantern.rotation.x = Math.cos(time * 1.6) * 0.1;
    tendrils.forEach((td, i) => { td.g.rotation.x = Math.sin(time * 1.7 + td.phase) * 0.22; td.g.rotation.z = Math.cos(time * 1.4 + td.phase) * 0.22; });
    rig.core.scale.setScalar(1 + Math.sin(time * 3.2) * 0.12);
    rig.aura.rotation.y = time * 0.25;
    rig.orbiters.forEach(o => { const a = time * o.speed + o.phase; o.obj.position.set(Math.cos(a) * o.r, o.h + Math.sin(time * 2 + o.phase) * 0.1, Math.sin(a) * o.r); });
    const pr = animProgress(rig, dt);
    if (pr) {
      body.position.y += pr.bell * 0.35;
      armR.rotation.x += -pr.bell * 1.3; armL.rotation.x += -pr.bell * 1.1;
      if (pr.type === 'slam') body.rotation.x = pr.bell * 0.25;
      if (pr.type === 'cast') { core.scale.setScalar(1 + pr.bell * 0.8); lantern.scale.setScalar(1 + pr.bell * 0.6); }
    } else body.rotation.x += (0 - body.rotation.x) * Math.min(1, dt * 8);
  };
  root.userData.rig = rig;
  normalizeFigure(root, 2.25);
  return root;
}

// ---------------------------------------------------------------------------
// DELPIDOS — caballero escarabajo acorazado
// ---------------------------------------------------------------------------
export function buildDelpidos(variant = 0) {
  const root = new THREE.Group(); root.name = 'Delpidos';
  const rig = newRig(root);
  const body = group(root, [0, 0, 0], [0, 0, 0], 'body'); rig.body = body;
  const accents = ['#5fffe0', '#ffd166', '#ff76d7', '#a7ff6a'];
  const accent = accents[variant % accents.length];
  const shellDark = mat('#112e3d', { roughness: 0.3, metalness: 0.72 });
  const shellMid = mat('#1d6b78', { roughness: 0.28, metalness: 0.68 });
  const shellLight = mat(mixHex('#2bb3a8', accent, 0.35), { roughness: 0.22, metalness: 0.62, emissive: accent, emissiveIntensity: 0.12 });
  const gold = mat('#e8c877', { roughness: 0.25, metalness: 0.94 });
  const bladeMat = mat('#e6f7f3', { roughness: 0.12, metalness: 1.0, emissive: accent, emissiveIntensity: 0.25 });
  const biolum = glowMat(accent, 0.95);
  const eyeMat = glowMat('#ffd166', 0.95);
  const bone = mat('#dcd6c2', { roughness: 0.55, metalness: 0.1 });

  // Patas traseras / abdomen
  add(body, GEO.sphere(0.58, 20, 14), shellDark, { pos: [0, 1.12, -0.25], scale: [0.95, 0.95, 1.08], cast: true });
  // Placas del abdomen
  for (let i = 0; i < 3; i++) {
    add(body, GEO.sphere(0.42 - i * 0.05, 16, 10), shellMid, { pos: [0, 1.0 + i * 0.1, -0.62 - i * 0.02], scale: [1.1, 0.62, 0.5], cast: true });
  }
  // Torso / peto
  add(body, GEO.sphere(0.52, 22, 16), shellMid, { pos: [0, 1.62, 0.02], scale: [1.0, 0.92, 0.76], cast: true });
  add(body, GEO.sphere(0.4, 18, 12), shellLight, { pos: [0, 1.66, 0.22], scale: [0.9, 0.8, 0.45], cast: true });
  add(body, GEO.torus(0.3, 0.045, 6, 26), gold, { pos: [0, 1.55, 0.18], rot: [Math.PI / 2, 0, 0], scale: [0.95, 1, 0.7] });
  const core = add(body, GEO.octa(0.13), mat(accent, { emissive: accent, emissiveIntensity: 1.8, roughness: 0.2, metalness: 0.5 }), { pos: [0, 1.63, 0.43], scale: [1, 1.25, 0.6] });
  const coreGlow = glowSprite(accent, 1.4, 0.75); coreGlow.position.set(0, 1.63, 0.52); body.add(coreGlow); rig.coreGlow = coreGlow;

  // Piernas gruesas
  const legs = [];
  for (const side of [-1, 1]) {
    const lg = group(body, [side * 0.3, 1.03, 0]);
    add(lg, GEO.capsule(0.19, 0.3, 4, 10), shellDark, { pos: [side * 0.03, -0.2, 0], rot: [0, 0, side * 0.18], cast: true });
    add(lg, GEO.sphere(0.2, 14, 10), shellMid, { pos: [side * 0.09, -0.42, 0.06], scale: [1, 0.9, 1.1], cast: true });
    const shin = group(lg, [side * 0.1, -0.45, 0.02]); shin.rotation.x = -0.12;
    add(shin, GEO.capsule(0.15, 0.26, 4, 10), shellMid, { pos: [0, -0.2, 0], cast: true });
    add(shin, GEO.sphere(0.19, 14, 8), shellLight, { pos: [0, -0.42, 0.08], scale: [1.05, 0.72, 1.35], cast: true });
    for (let c = -1; c <= 1; c++) add(shin, GEO.cone(0.055, 0.22, 6), bone, { pos: [c * 0.1, -0.5, 0.28], rot: [1.3, 0, 0] });
    legs.push({ g: lg, phase: side * 1.5 });
  }
  rig.legs = legs;

  // Élitros / alas blindadas
  const wings = [];
  for (const side of [-1, 1]) {
    const wg = group(body, [side * 0.3, 1.98, -0.3], [0.35, side * 0.5, side * 0.3]);
    add(wg, GEO.sphere(0.55, 18, 12), shellLight, { pos: [side * 0.25, 0.1, -0.2], scale: [0.62, 1.25, 0.28], cast: true });
    add(wg, GEO.torus(0.42, 0.035, 6, 24), gold, { pos: [side * 0.25, 0.1, -0.02], rot: [0, 0, side * 0.15], scale: [0.62, 1.2, 0.5] });
    add(wg, GEO.sphere(0.14, 12, 8), biolum, { pos: [side * 0.22, 0.2, -0.05], scale: [1.3, 1.8, 0.2] });
    wings.push(wg);
  }
  rig.wings = wings;

  // Hombros con pinchos
  for (const side of [-1, 1]) {
    add(body, GEO.sphere(0.34, 16, 10), shellDark, { pos: [side * 0.6, 1.86, 0], scale: [1.0, 0.8, 1.05], cast: true });
    add(body, GEO.sphere(0.25, 14, 8), shellLight, { pos: [side * 0.62, 1.99, 0.02], scale: [0.95, 0.6, 0.95], cast: true });
    add(body, GEO.cone(0.12, 0.44, 6), gold, { pos: [side * 0.76, 2.23, -0.02], rot: [0, 0, -side * 0.55], cast: true });
    add(body, GEO.cone(0.08, 0.3, 6), bone, { pos: [side * 0.84, 2.04, 0.06], rot: [0.1, 0, -side * 1.15] });
  }

  // Cabeza
  const head = group(body, [0, 2.26, 0.12]); rig.head = head;
  add(head, GEO.sphere(0.33, 20, 14), shellMid, { scale: [1.02, 1.02, 0.98], cast: true });
  add(head, GEO.sphere(0.27, 18, 12), shellLight, { pos: [0, 0.09, 0.11], scale: [0.92, 0.7, 0.86], cast: true });
  // mandíbulas / cuernos de ciervo volante
  for (const side of [-1, 1]) {
    const mg = group(head, [side * 0.19, -0.02, 0.2]);
    add(mg, GEO.capsule(0.075, 0.36, 4, 8), gold, { pos: [side * 0.05, 0.2, 0.1], rot: [-0.35, 0, side * 0.25], cast: true });
    add(mg, GEO.cone(0.085, 0.42, 7), gold, { pos: [side * 0.04, 0.47, 0.17], rot: [Math.PI + 0.25, 0, side * -0.45], cast: true });
    add(mg, GEO.cone(0.05, 0.22, 6), bone, { pos: [side * 0.13, 0.34, 0.12], rot: [Math.PI + 0.4, 0, side * -0.85] });
    // ojos (dos por lado)
    add(head, GEO.sphere(0.062, 10, 8), eyeMat, { pos: [side * 0.17, 0.085, 0.275], scale: [1.0, 0.82, 0.5] });
    add(head, GEO.sphere(0.042, 10, 8), eyeMat, { pos: [side * 0.255, 0.005, 0.205], scale: [0.8, 0.8, 0.5] });
    // antenas
    add(head, GEO.cyl(0.018, 0.026, 0.42, 5), shellDark, { pos: [side * 0.16, 0.36, 0.1], rot: [-0.5, 0, side * -0.35] });
    add(head, GEO.sphere(0.04, 8, 6), biolum, { pos: [side * 0.24, 0.56, 0.21] });
  }
  add(head, GEO.cone(0.085, 0.36, 7), gold, { pos: [0, 0.3, 0.04], rot: [-0.15, 0, 0], cast: true });
  add(head, GEO.sphere(0.13, 12, 8), shellDark, { pos: [0, -0.14, 0.21], scale: [1.1, 0.55, 0.7] });
  for (let i = -1; i <= 1; i++) add(head, GEO.cone(0.035, 0.16, 5), bone, { pos: [i * 0.085, -0.22, 0.27], rot: [0.4, 0, 0] });

  // Brazos con guadañas
  const armL = group(body, [0.58, 1.8, 0.05]), armR = group(body, [-0.58, 1.8, 0.05]);
  rig.armL = armL; rig.armR = armR;
  for (const [arm, side] of [[armL, 1], [armR, -1]]) {
    arm.rotation.set(-0.55, 0, side * 0.55);
    add(arm, GEO.capsule(0.135, 0.3, 4, 10), shellDark, { pos: [0, -0.24, 0], cast: true });
    add(arm, GEO.sphere(0.16, 12, 8), gold, { pos: [0, -0.44, 0], scale: [1, 0.85, 1] });
    const fore = group(arm, [0, -0.44, 0]); fore.rotation.x = -1.15;
    add(fore, GEO.capsule(0.15, 0.34, 4, 10), shellMid, { pos: [0, -0.24, 0], scale: [1.1, 1, 1], cast: true });
    add(fore, GEO.cyl(0.17, 0.15, 0.1, 10), gold, { pos: [0, -0.08, 0] });
    const blade = group(fore, [0, -0.46, 0]);
    add(blade, scytheGeo(1.45, side * 0.4, 0.34, 0.055), bladeMat, { rot: [0, side * 0.25, side * 0.25], cast: true });
    add(blade, scytheGeo(1.15, side * 0.32, 0.1, 0.07), biolum, { pos: [0, -0.02, 0.03], rot: [0, side * 0.25, side * 0.25] });
    add(blade, GEO.cone(0.08, 0.3, 6), gold, { pos: [0, 0.05, 0] });
    rig[side > 0 ? 'bladeL' : 'bladeR'] = blade;
  }

  rig.aura = auraRune(root, 1.0, accent, 0.42);
  rig.update = (dt, t) => {
    rig.t += dt; const time = t ?? rig.t;
    const b = Math.sin(time * 1.7 + rig.phase);
    body.position.y = 0.015 + b * 0.022;
    body.rotation.z = Math.sin(time * 0.8 + rig.phase) * 0.025;
    head.rotation.x = Math.sin(time * 1.4 + 0.5) * 0.045;
    head.rotation.y = Math.sin(time * 0.65 + 1) * 0.11;
    armL.rotation.x = -0.55 + Math.sin(time * 1.4 + 0.3) * 0.07;
    armR.rotation.x = -0.55 + Math.sin(time * 1.4 + 1.6) * 0.07;
    wings.forEach((w, i) => { w.rotation.y = (i === 0 ? 0.5 : -0.5) + Math.sin(time * 2.1 + i) * 0.09; });
    legs.forEach(l => { l.g.rotation.x = Math.sin(time * 1.5 + l.phase) * 0.025; });
    rig.aura.rotation.y = time * 0.25;
    rig.coreGlow.material.opacity = 0.65 + Math.sin(time * 3) * 0.16;
    const pr = animProgress(rig, dt);
    if (pr) {
      body.position.y += pr.bell * 0.12;
      armR.rotation.x += -pr.bell * 1.35; armL.rotation.x += -pr.bell * 0.9;
      if (pr.type === 'slam') body.rotation.x = pr.bell * 0.22;
      if (pr.type === 'charge') body.rotation.x = 0.25 * pr.bell;
    } else body.rotation.x += (0 - body.rotation.x) * Math.min(1, dt * 8);
  };
  root.userData.rig = rig;
  normalizeFigure(root, 2.65);
  return root;
}

// ---------------------------------------------------------------------------
// REGILOUS MANTIS CROMOPLANTE — jefe final del Bosque Eutanio
// ---------------------------------------------------------------------------
function petalGeo(len = 1, width = .34) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width, len * 0.25, width * 0.95, len * 0.72, 0, len);
  s.bezierCurveTo(-width * 0.95, len * 0.72, -width, len * 0.25, 0, 0);
  const g = new THREE.ShapeGeometry(s, 10);
  return g;
}

export function buildRegilousMantis(opts = {}) {
  const root = new THREE.Group(); root.name = 'RegilousMantisCromoplante';
  const rig = newRig(root);
  const body = group(root, [0, 0, 0], [0, 0, 0], 'body'); rig.body = body;
  const leaf = mat('#2e7b4f', { roughness: 0.4, metalness: 0.42, emissive: '#0d3b2a', emissiveIntensity: 0.35 });
  const leafLight = mat('#7cd68c', { roughness: 0.38, metalness: 0.35, emissive: '#2b7a4d', emissiveIntensity: 0.25 });
  const chrome = mat('#d9f1ec', { roughness: 0.1, metalness: 1.0, emissive: '#173b3c', emissiveIntensity: 0.25 });
  const chromeDark = mat('#547877', { roughness: 0.18, metalness: 0.92 });
  const pink = mat('#ff5fd2', { roughness: 0.22, metalness: 0.45, emissive: '#ff2fc0', emissiveIntensity: 0.65 });
  const purple = mat('#7b46ff', { roughness: 0.3, metalness: 0.5, emissive: '#4316c9', emissiveIntensity: 0.45 });
  const gold = mat('#ffd166', { roughness: 0.24, metalness: 0.9 });
  const eyePink = glowMat('#ff7ae6', 0.98);
  const eyeCyan = glowMat('#5fffe0', 0.98);
  const glowPink = glowMat('#ff5fd2', 0.9);
  const glassA = new THREE.MeshPhysicalMaterial({ color: '#ff73dc', transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.2, emissive: '#ff3ec8', emissiveIntensity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const glassB = new THREE.MeshPhysicalMaterial({ color: '#63ffe6', transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.2, emissive: '#2de6cf', emissiveIntensity: 0.28, side: THREE.DoubleSide, depthWrite: false });

  // Abdomen segmentado
  const abdomen = group(body, [0, 1.72, -0.48], [0.26, 0, 0]); rig.abdomen = abdomen;
  add(abdomen, GEO.sphere(0.54, 20, 14), leaf, { pos: [0, 0.0, -0.3], scale: [0.92, 0.82, 1.25], cast: true });
  add(abdomen, GEO.sphere(0.45, 18, 12), leafLight, { pos: [0, 0.06, -0.9], scale: [0.88, 0.78, 1.1], cast: true });
  add(abdomen, GEO.sphere(0.34, 16, 10), leaf, { pos: [0, 0.11, -1.38], scale: [0.84, 0.74, 1.0], cast: true });
  add(abdomen, GEO.cone(0.2, 0.7, 8), chrome, { pos: [0, 0.16, -1.76], rot: [-1.25, 0, 0], cast: true });
  for (const z of [-0.45, -0.9, -1.32]) {
    add(abdomen, GEO.torus(0.5, 0.04, 6, 24), chrome, { pos: [0, 0.02, z], rot: [0, 0, 0], scale: [0.92, 0.8, 1] });
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) add(abdomen, GEO.cone(0.085, 0.36, 6), i % 2 ? pink : chrome, { pos: [side * 0.42, 0.26 - i * 0.05, -0.35 - i * 0.42], rot: [0.2, 0, -side * 1.0], cast: true });
    // manchas bioluminiscentes
    add(abdomen, GEO.sphere(0.12, 10, 8), glowPink, { pos: [side * 0.34, 0.25, -0.62], scale: [0.9, 0.3, 1.6] });
  }

  // Tórax
  add(body, GEO.cyl(0.38, 0.46, 1.35, 12), leaf, { pos: [0, 2.05, 0], scale: [1, 1, 0.8], cast: true });
  add(body, GEO.sphere(0.46, 20, 14), chrome, { pos: [0, 2.08, 0.16], scale: [0.82, 0.95, 0.52], cast: true });
  add(body, GEO.sphere(0.33, 18, 12), leafLight, { pos: [0, 2.42, 0.16], scale: [0.95, 0.62, 0.68], cast: true });
  add(body, GEO.torus(0.36, 0.05, 6, 28), gold, { pos: [0, 1.95, 0.02], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.8] });
  add(body, GEO.torus(0.33, 0.04, 6, 28), chrome, { pos: [0, 2.48, 0.02], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.8] });
  // Núcleo
  const core = add(body, GEO.sphere(0.23, 20, 14), mat('#ff7ae6', { emissive: '#ff3ec8', emissiveIntensity: 2.2, roughness: 0.15, metalness: 0.3 }), { pos: [0, 2.12, 0.43] });
  const coreRing = new THREE.Mesh(GEO.torus(0.32, 0.03, 6, 32), glowMat('#5fffe0', 0.8)); coreRing.position.set(0, 2.12, 0.41); coreRing.rotation.x = 0.1; body.add(coreRing);
  const coreGlow = glowSprite('#ff5fd2', 2.3, 0.8); coreGlow.position.set(0, 2.12, 0.55); body.add(coreGlow);
  rig.core = core; rig.coreRing = coreRing; rig.coreGlow = coreGlow;
  // orbes de energía orbitando el torso
  for (let i = 0; i < 4; i++) {
    const o = orb(i % 2 ? '#5fffe0' : '#ff5fd2', '#ffffff', 0.08, 1.6);
    body.add(o); rig.orbiters.push({ obj: o, r: 0.78 + (i % 2) * 0.16, h: 2.2 + i * 0.16, speed: 0.7 + i * 0.17, phase: i * 1.5 });
  }

  // Cabeza
  const head = group(body, [0, 2.94, 0.22], [0.14, 0, 0]); rig.head = head;
  add(head, GEO.sphere(0.42, 22, 16), leaf, { scale: [1.08, 0.92, 0.95], cast: true });
  add(head, GEO.sphere(0.35, 20, 12), chrome, { pos: [0, 0.14, 0.12], scale: [0.95, 0.62, 0.86], cast: true });
  add(head, GEO.cone(0.16, 0.44, 8), chrome, { pos: [0, 0.36, 0.05], rot: [-0.2, 0, 0], cast: true });
  add(head, GEO.sphere(0.11, 12, 8), pink, { pos: [0, 0.53, 0.12], scale: [1, 1.4, 1] });
  for (const side of [-1, 1]) {
    // ojos compuestos grandes
    add(head, GEO.sphere(0.22, 18, 14), side > 0 ? eyeCyan : eyePink, { pos: [side * 0.25, 0.04, 0.19], scale: [0.8, 1.1, 0.72], cast: false });
    add(head, GEO.sphere(0.145, 16, 12), mat('#170c24', { roughness: 0.2, metalness: 0.4 }), { pos: [side * 0.275, 0.04, 0.33], scale: [0.62, 1.15, 0.55] });
    add(head, GEO.sphere(0.055, 10, 8), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1.4 }), { pos: [side * 0.25, 0.12, 0.4], scale: [0.8, 1.4, 0.5] });
    // ojos pequeños frontales
    for (let k = 0; k < 2; k++) add(head, GEO.sphere(0.045, 8, 6), k % 2 ? eyePink : eyeCyan, { pos: [side * (0.09 + k * 0.06), 0.25 - k * 0.05, 0.36 - k * 0.02], scale: [1, 1.2, 0.5] });
    // mandíbulas
    const mg = group(head, [side * 0.12, -0.27, 0.26]);
    add(mg, GEO.cone(0.075, 0.38, 6), chrome, { pos: [side * 0.03, -0.12, 0.08], rot: [Math.PI + 0.35, 0, side * -0.35], cast: true });
    add(mg, GEO.cone(0.04, 0.22, 5), gold, { pos: [side * 0.11, -0.2, 0.16], rot: [Math.PI + 0.7, 0, side * -0.8] });
    // antenas largas
    const ant = group(head, [side * 0.14, 0.33, 0.06]);
    add(ant, GEO.cyl(0.022, 0.034, 0.62, 6), leaf, { pos: [side * 0.12, 0.3, -0.06], rot: [-0.3, 0, -side * 0.5] });
    add(ant, GEO.cyl(0.014, 0.022, 0.56, 6), chrome, { pos: [side * 0.36, 0.85, -0.14], rot: [-0.35, 0, -side * 0.22] });
    add(ant, GEO.sphere(0.055, 10, 8), side > 0 ? eyePink : eyeCyan, { pos: [side * 0.43, 1.15, -0.2] });
    rig[side > 0 ? 'antennaL' : 'antennaR'] = ant;
  }

  // Corona de pétalos cromoplante
  const petalMats = [pink, purple, leafLight, chrome, gold];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.2;
    const pg = group(body, [Math.cos(a) * 0.26, 2.76 + (i % 2) * 0.07, Math.sin(a) * 0.2 - 0.02]);
    pg.rotation.y = -a + Math.PI / 2;
    pg.rotation.x = -0.95 - (i % 2) * 0.22;
    const petal = add(pg, petalGeo(1.25 + (i % 3) * 0.22, 0.34), petalMats[i % petalMats.length], { pos: [0, 0, 0], rot: [0.2, 0, 0], cast: true });
    add(petal, GEO.cone(0.055, 1.1, 5), glowMat(i % 2 ? '#ff8fe6' : '#8ffff0', 0.55), { pos: [0, 0.62, 0.02], scale: [0.3, 1, 0.25] });
    pg.userData.baseX = pg.rotation.x; pg.userData.phase = i * 0.7;
    rig['petal' + i] = pg;
  }
  // Hojas del cuello
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.45;
    const lg = group(body, [Math.cos(a) * 0.38, 2.56, Math.sin(a) * 0.3]);
    lg.rotation.y = -a + Math.PI / 2; lg.rotation.x = -1.75;
    add(lg, petalGeo(0.95 + (i % 2) * 0.2, 0.28), i % 2 ? leafLight : leaf, { rot: [0.4, 0, 0], cast: true });
    add(lg, petalGeo(0.75, 0.12), i % 2 ? glowPink : chrome, { pos: [0, 0.05, 0.01], rot: [0.4, 0, 0] });
  }

  // Hombros / brazos segadores
  const scytheArm = (side) => {
    const arm = group(body, [side * 0.5, 2.5, 0.02], [0.15, 0, side * 0.62]);
    add(arm, GEO.sphere(0.25, 16, 10), chrome, { pos: [side * 0.04, 0.02, 0], scale: [1.1, 0.8, 1.1], cast: true });
    add(arm, GEO.cone(0.11, 0.44, 6), pink, { pos: [side * 0.2, 0.22, -0.02], rot: [0, 0, -side * 0.8], cast: true });
    add(arm, GEO.capsule(0.13, 0.55, 4, 10), leaf, { pos: [side * 0.07, -0.4, 0.02], cast: true });
    add(arm, GEO.sphere(0.18, 14, 10), chromeDark, { pos: [side * 0.1, -0.78, 0.04], scale: [1, 0.9, 1] });
    const fore = group(arm, [side * 0.1, -0.78, 0.04]);
    fore.rotation.set(-1.05, side * -0.25, side * -1.0);
    add(fore, GEO.capsule(0.115, 0.42, 4, 10), chrome, { pos: [0, -0.3, 0], cast: true });
    add(fore, GEO.cyl(0.14, 0.11, 0.12, 10), pink, { pos: [0, -0.56, 0] });
    const blade = group(fore, [0, -0.6, 0]);
    add(blade, scytheGeo(2.2, side * 0.62, 0.52, 0.07), chrome, { rot: [0, 0, side * 0.12], cast: true });
    add(blade, scytheGeo(1.85, side * 0.5, 0.18, 0.085), glowMat(side > 0 ? '#ff6bdd' : '#62ffe6', 0.9), { pos: [0, -0.04, 0.045], rot: [0, 0, side * 0.12] });
    add(blade, scytheGeo(1.5, side * 0.42, 0.26, 0.05), leafLight, { pos: [side * 0.14, -0.08, -0.03], rot: [0, 0, side * 0.35] });
    // espinas del filo
    for (let i = 1; i <= 4; i++) add(blade, GEO.cone(0.055, 0.26, 5), gold, { pos: [side * (0.15 + i * 0.12), -0.35 - i * 0.36, 0], rot: [0, 0, side * -1.1] });
    rig[side > 0 ? 'scytheArmL' : 'scytheArmR'] = arm;
    rig[side > 0 ? 'scytheForeL' : 'scytheForeR'] = fore;
    rig[side > 0 ? 'scytheBladeL' : 'scytheBladeR'] = blade;
    rig[side > 0 ? 'scytheArmLBase' : 'scytheArmRBase'] = { x: 0.15, y: 0, z: side * 0.62 };
    return arm;
  };
  const scytheL = scytheArm(1), scytheR = scytheArm(-1);

  // Brazos medios con garras
  for (const side of [-1, 1]) {
    const arm = group(body, [side * 0.42, 2.02, 0.2], [-0.5, 0, side * 0.8]);
    add(arm, GEO.capsule(0.095, 0.34, 4, 8), leafLight, { pos: [0, -0.24, 0], cast: true });
    add(arm, GEO.sphere(0.11, 10, 8), chrome, { pos: [0, -0.46, 0] });
    const fore = group(arm, [0, -0.46, 0]); fore.rotation.x = -1.2;
    add(fore, GEO.capsule(0.08, 0.3, 4, 8), chromeDark, { pos: [0, -0.2, 0], cast: true });
    const claw = group(fore, [0, -0.42, 0]);
    for (let f = -1; f <= 1; f++) add(claw, GEO.cone(0.04, 0.36, 5), chrome, { pos: [f * 0.07, -0.14, f * 0.03], rot: [0.35, 0, f * 0.32] });
    rig[side > 0 ? 'midArmL' : 'midArmR'] = arm; rig[side > 0 ? 'midForeL' : 'midForeR'] = fore;
  }

  // Patas
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = group(body, [side * 0.36, 1.42, -0.04]);
    add(leg, GEO.capsule(0.17, 0.42, 4, 10), leaf, { pos: [side * 0.08, -0.28, 0], rot: [0, 0, side * 0.3], cast: true });
    add(leg, GEO.sphere(0.22, 14, 10), chrome, { pos: [side * 0.22, -0.62, 0.08], scale: [1, 0.95, 1.05], cast: true });
    const shin = group(leg, [side * 0.22, -0.64, 0.06]); shin.rotation.x = -0.2;
    add(shin, GEO.capsule(0.13, 0.46, 4, 10), chromeDark, { pos: [0, -0.3, -0.02], rot: [0.35, 0, 0], cast: true });
    add(shin, GEO.sphere(0.17, 14, 8), leafLight, { pos: [0, -0.66, 0.16], scale: [1.2, 0.62, 1.55], cast: true });
    for (let c = -1; c <= 1; c++) add(shin, GEO.cone(0.06, 0.26, 6), chrome, { pos: [c * 0.1, -0.76, 0.4], rot: [1.35, 0, 0] });
    add(leg, GEO.cone(0.1, 0.5, 6), pink, { pos: [side * 0.26, -0.2, -0.1], rot: [0.2, 0, side * 1.1], cast: true });
    legs.push({ g: leg, phase: side * 1.5, shin });
  }
  rig.legs = legs;

  // Alas cromáticas
  const wings = [];
  for (const side of [-1, 1]) {
    const upper = group(body, [side * 0.25, 2.62, -0.32], [0.15, side * 0.35, side * 0.25]);
    const ug = new THREE.Shape();
    ug.moveTo(0, 0); ug.bezierCurveTo(side * 0.8, 0.7, side * 1.9, 0.7, side * 2.5, 0.1); ug.bezierCurveTo(side * 2.0, -0.6, side * 0.8, -0.55, 0, 0);
    const uMesh = new THREE.Mesh(new THREE.ShapeGeometry(ug, 16), side > 0 ? glassB : glassA); upper.add(uMesh);
    const uEdge = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 5, 40, Math.PI * 0.9), glowMat(side > 0 ? '#6bffe8' : '#ff7ae6', 0.8));
    uEdge.position.set(side * 1.15, 0.32, 0.02); uEdge.rotation.z = side > 0 ? -0.25 : 0.25; upper.add(uEdge);
    for (let v = 0; v < 3; v++) add(upper, GEO.capsule(0.022, 1.15, 3, 6), glowMat(side > 0 ? '#8ffbee' : '#ffa1eb', 0.55), { pos: [side * (0.8 + v * 0.42), 0.28 - v * 0.12, 0.01], rot: [0, 0, Math.PI / 2 + side * (-0.18 - v * 0.08)] });
    wings.push({ g: upper, base: { x: 0.15, y: side * 0.35, z: side * 0.25 }, phase: side * 0.8, kind: 'upper' });
    const lower = group(body, [side * 0.22, 2.35, -0.3], [0.4, side * 0.55, side * -0.1]);
    const lg = new THREE.Shape();
    lg.moveTo(0, 0); lg.bezierCurveTo(side * 0.5, -0.25, side * 1.4, -0.5, side * 1.85, -1.0); lg.bezierCurveTo(side * 1.1, -1.1, side * 0.35, -0.7, 0, 0);
    lower.add(new THREE.Mesh(new THREE.ShapeGeometry(lg, 16), side > 0 ? glassA : glassB));
    wings.push({ g: lower, base: { x: 0.4, y: side * 0.55, z: side * -0.1 }, phase: side * 0.8 + 1.2, kind: 'lower' });
  }
  rig.wings = wings;

  rig.aura = auraRune(root, 1.55, '#ff7ae6', 0.55);
  const aura2 = auraRune(root, 1.9, '#62ffe6', 0.25); rig.aura2 = aura2; root.add(aura2);
  const halo = glowSprite('#ff5fd2', 6.5, 0.22); halo.position.set(0, 3.0, -1.2); body.add(halo);

  rig.update = (dt, t) => {
    rig.t += dt; const time = t ?? rig.t;
    const b = Math.sin(time * 1.35 + rig.phase);
    body.position.y = 0.06 + b * 0.055;
    body.rotation.z = Math.sin(time * 0.75 + rig.phase) * 0.018;
    head.rotation.y = Math.sin(time * 0.6 + 0.3) * 0.12;
    head.rotation.x = 0.14 + Math.sin(time * 1.1 + 0.6) * 0.045;
    // alas
    wings.forEach(w => {
      w.g.rotation.y = w.base.y + Math.sin(time * 1.9 + w.phase) * 0.12 + (w.kind === 'lower' ? 0.2 * Math.sin(time * 1.3 + w.phase) : 0);
      w.g.rotation.x = w.base.x + Math.sin(time * 1.6 + w.phase + 0.8) * 0.06;
    });
    // pétalos
    for (let i = 0; i < 9; i++) {
      const pg = rig['petal' + i];
      if (pg) { pg.rotation.x = pg.userData.baseX + Math.sin(time * 1.5 + pg.userData.phase) * 0.09; pg.rotation.z = Math.sin(time * 1.2 + pg.userData.phase) * 0.08; }
    }
    // brazos segadores
    scytheL.rotation.x = 0.15 + Math.sin(time * 1.3 + 0.4) * 0.07; scytheR.rotation.x = 0.15 + Math.sin(time * 1.3 + 2.0) * 0.07;
    rig.scytheForeL.rotation.x = -1.05 + Math.sin(time * 1.1 + 0.7) * 0.07; rig.scytheForeR.rotation.x = -1.05 + Math.sin(time * 1.1 + 2.3) * 0.07;
    rig.midArmL.rotation.x = -0.5 + Math.sin(time * 1.7 + 0.5) * 0.12; rig.midArmR.rotation.x = -0.5 + Math.sin(time * 1.7 + 1.8) * 0.12;
    rig.midForeL.rotation.x = -1.2 + Math.sin(time * 1.9 + 1) * 0.16; rig.midForeR.rotation.x = -1.2 + Math.sin(time * 1.9 + 2.5) * 0.16;
    rig.core.scale.setScalar(1 + Math.sin(time * 3.4) * 0.1);
    rig.coreGlow.material.opacity = 0.68 + Math.sin(time * 3.4) * 0.12;
    rig.coreRing.rotation.z = time * 0.8;
    rig.aura.rotation.y = time * 0.18; rig.aura2.rotation.y = -time * 0.12;
    rig.orbiters.forEach(o => { const a = time * o.speed + o.phase; o.obj.position.set(Math.cos(a) * o.r, o.h + Math.sin(time * 1.7 + o.phase) * 0.14, Math.sin(a) * o.r); });
    abdomen.rotation.z = Math.sin(time * 0.9 + 0.5) * 0.03;
    const pr = animProgress(rig, dt);
    if (pr) {
      const bell = pr.bell;
      if (pr.type === 'slam') {
        body.position.y += bell * 0.45;
        scytheL.rotation.x = 0.15 - bell * 1.9; scytheR.rotation.x = 0.15 - bell * 1.9;
        body.rotation.x = bell * 0.24;
      } else if (pr.type === 'cast') {
        body.position.y += bell * 0.34;
        scytheL.rotation.z = 0.62 + bell * 0.5; scytheR.rotation.z = -0.62 - bell * 0.5;
        scytheL.rotation.x = 0.15 - bell * 0.6; scytheR.rotation.x = 0.15 - bell * 0.6;
        core.scale.setScalar(1 + bell * 0.55);
        coreGlow.material.opacity = 0.75 + bell * 0.25;
        if (p > 0.75) { scytheL.rotation.z += (0.62 - scytheL.rotation.z) * (p - 0.75) * 4; scytheR.rotation.z += (-0.62 - scytheR.rotation.z) * (p - 0.75) * 4; }
      } else if (pr.type === 'charge') {
        body.rotation.x = 0.32 * bell;
        scytheL.rotation.x = 0.15 - bell * 0.9; scytheR.rotation.x = 0.15 - bell * 0.9;
      } else if (pr.type === 'hurt') {
        body.position.z -= bell * 0.3;
        body.rotation.x = -bell * 0.16;
        head.rotation.x = -bell * 0.25;
      } else if (pr.type === 'rain') {
        scytheL.rotation.x = 0.15 - bell * 2.2; scytheR.rotation.x = 0.15 - bell * 2.2;
      } else if (pr.type === 'volley') {
        scytheL.rotation.x = 0.15 - bell * 1.2; scytheR.rotation.x = 0.15 - bell * 1.2;
      }
      if (pr.type !== 'hurt') body.rotation.x = (pr.type === 'slam' ? bell * 0.24 : pr.type === 'charge' ? bell * 0.32 : 0);
    } else {
      body.rotation.x += (0 - body.rotation.x) * Math.min(1, dt * 8);
    }
  };
  root.userData.rig = rig;
  normalizeFigure(root, 4.7);
  return root;
}

// ---------------------------------------------------------------------------
// Fábrica de monstruos del mapa
// ---------------------------------------------------------------------------
export function buildMonster(kind, variant = 0, opts = {}) {
  let model;
  if (kind === 'deadpis') model = buildDeadpis(variant);
  else if (kind === 'deadtouchers') model = buildDeadtouchers(variant);
  else if (kind === 'delpidos') model = buildDelpidos(variant);
  else if (kind === 'regilous') model = buildRegilousMantis(opts);
  else model = buildDeadpis(variant);
  return model;
}
