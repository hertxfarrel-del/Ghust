import * as THREE from 'three';
import { GEO, TAU, add, group, mat, glowMat, glowSprite, glowTexture, orb, clamp } from './utils.js';
import { mixHex, shadeHex } from '../data.js';

// ---------------------------------------------------------------------------
// Espadas y capa
// ---------------------------------------------------------------------------
function bladeGeometry(width, length, thick = 0.055) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.lineTo(width * 0.5, 0);
  s.lineTo(width * 0.42, length * 0.78);
  s.lineTo(0, length);
  s.lineTo(-width * 0.42, length * 0.78);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.018, bevelSegments: 1 });
  geo.translate(0, 0, -thick / 2);
  return geo;
}

function buildSword(kind, c1, c2) {
  const g = new THREE.Group();
  const steel = mat('#dfe6f2', { metalness: 0.95, roughness: 0.18 });
  const dark = mat('#2b3042', { metalness: 0.7, roughness: 0.4 });
  const gold = mat('#e8c877', { metalness: 0.9, roughness: 0.25 });
  const edge = mat(c2, { emissive: c2, emissiveIntensity: 0.9, metalness: 0.35, roughness: 0.3 });
  const isGreat = kind === 'guerrero';
  // Empuñadura
  add(g, GEO.cyl(0.045, 0.05, 0.46, 8), mat('#3c2a22', { roughness: 0.8 }), { pos: [0, 0, 0] });
  for (let i = 0; i < 4; i++) add(g, GEO.torus(0.055, 0.018, 5, 12), gold, { pos: [0, -0.15 + i * 0.1, 0], rot: [Math.PI / 2, 0, 0] });
  add(g, GEO.octa(0.09), edge, { pos: [0, -0.3, 0], scale: [1, 1.2, 1] });
  const guardY = 0.26;
  const blade = add(g, bladeGeometry(isGreat ? 0.3 : 0.16, isGreat ? 1.48 : 1.22), steel, { pos: [0, guardY + 0.06, 0], cast: true });
  add(g, bladeGeometry(isGreat ? 0.085 : 0.045, isGreat ? 1.18 : 0.98, 0.02), edge, { pos: [0, guardY + 0.14, 0.04] });
  // Guarda
  if (isGreat) {
    add(g, GEO.box(0.62, 0.1, 0.17), gold, { pos: [0, guardY, 0], cast: true });
    add(g, GEO.cone(0.085, 0.3, 6), gold, { pos: [-0.38, guardY + 0.07, 0], rot: [0, 0, 1.0] });
    add(g, GEO.cone(0.085, 0.3, 6), gold, { pos: [0.38, guardY + 0.07, 0], rot: [0, 0, -1.0] });
    add(g, GEO.octa(0.11), mat(c1, { emissive: c1, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.2 }), { pos: [0, guardY, 0.12] });
  } else {
    add(g, GEO.torus(0.25, 0.045, 6, 24, Math.PI), gold, { pos: [0, guardY - 0.02, 0], rot: [0, 0, Math.PI] });
    add(g, GEO.octa(0.085), mat(c1, { emissive: c1, emissiveIntensity: 1, metalness: 0.6, roughness: 0.2 }), { pos: [0, guardY, 0.1] });
    add(g, GEO.cone(0.06, 0.26, 6), gold, { pos: [0, guardY - 0.04, -0.04], rot: [0.4, 0, 0] });
  }
  const glow = glowSprite(c2, isGreat ? 2.4 : 1.9, 0.35);
  glow.position.set(0, guardY + 0.85, 0.05);
  g.add(glow);
  g.userData = { blade, glow, steel, edge, guardY };
  return g;
}

function makeCape(width, length, fmt) {
  const segX = 6, segY = 10;
  const geo = new THREE.PlaneGeometry(width, length, segX, segY);
  geo.translate(0, -length / 2, 0);
  const pos = geo.attributes.position;
  const base = new Float32Array(pos.array);
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const v = clamp(-y / length, 0, 1);
    base[i * 3] = x * (1 - 0.22 * v);
  }
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(fmt.color), roughness: 0.82, metalness: 0.12,
    side: THREE.DoubleSide, emissive: new THREE.Color(fmt.emissive), emissiveIntensity: 0.22,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  const g = new THREE.Group();
  g.add(mesh);
  function update(t, wind = 1) {
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const v = clamp(-by / length, 0, 1);
      const x = bx * (1 - 0.22 * v);
      const wave = Math.sin(v * 5.2 - t * 2.6 + bx * 2.2) * 0.075 * v * wind;
      const swell = Math.sin(t * 1.35 + v * 2.4) * 0.035 * v * wind;
      pos.setXYZ(i, x, by, wave + swell - v * 0.06);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  update(0);
  return { group: g, mesh, update };
}

// ---------------------------------------------------------------------------
// Héroe / heroína
// ---------------------------------------------------------------------------
export function buildHero(kind, el, opts = {}) {
  const { preview = false } = opts;
  const c1 = el.c1, c2 = el.c2;
  const hero = new THREE.Group();
  hero.name = `hero-${kind}`;
  const body = group(hero, [0, 0, 0], [0, 0, 0], 'body');
  // Materiales
  const armorDark = mat(mixHex(c1, '#161a2b', 0.76), { metalness: 0.82, roughness: 0.36 });
  const armorMid = mat(mixHex(c1, '#39415a', 0.42), { metalness: 0.82, roughness: 0.32 });
  const armorLight = mat('#d5dceb', { metalness: 0.92, roughness: 0.24 });
  const gold = mat('#eccb7c', { metalness: 0.94, roughness: 0.24 });
  const accent = mat(c1, { metalness: 0.5, roughness: 0.32, emissive: c1, emissiveIntensity: 0.45 });
  const accentGlow = glowMat(c2, 0.95);
  const leather = mat('#39271f', { roughness: 0.82, metalness: 0.12 });
  const cloth = mat(mixHex(c1, '#1a1226', 0.48), { roughness: 0.86, metalness: 0.08, side: THREE.DoubleSide });
  const skin = mat(kind === 'guerrera' ? '#eec19a' : '#c98f65', { roughness: 0.72, metalness: 0.02 });
  const hair = mat('#4b2419', { roughness: 0.66, metalness: 0.12 });
  const glove = mat('#2a2a36', { roughness: 0.6, metalness: 0.3 });
  const bootMat = mat('#2f2630', { roughness: 0.55, metalness: 0.35 });
  const rig = {
    root: hero, body, kind, el, t: Math.random() * 10, action: null, orbiters: [], phase: Math.random() * TAU,
    baseArmR: null, baseArmL: null,
  };

  // Aura de runas en el suelo
  const aura = group(hero, [0, 0.028, 0]);
  const ringA = new THREE.Mesh(GEO.torus(0.95, 0.022, 6, 80), glowMat(c2, 0.6)); ringA.rotation.x = Math.PI / 2; aura.add(ringA);
  const ringB = new THREE.Mesh(GEO.torus(0.74, 0.012, 6, 64), glowMat(c1, 0.5)); ringB.rotation.x = Math.PI / 2; aura.add(ringB);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const tick = new THREE.Mesh(GEO.box(0.16, 0.02, 0.035), glowMat(c2, 0.62));
    tick.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95);
    tick.rotation.y = -a;
    aura.add(tick);
  }
  rig.aura = aura;

  // Resplandor trasero
  const backGlow = glowSprite(c1, 3.6, 0.2);
  backGlow.position.set(0, 1.25, -0.75);
  body.add(backGlow);

  // ----------------------------------------------------------------- Piernas
  const legR = group(body, [-0.2, 1.0, 0]);
  const legL = group(body, [0.2, 1.0, 0]);
  rig.legR = legR; rig.legL = legL;
  const thighR = kind === 'guerrero' ? 0.155 : 0.132;
  const shinR = kind === 'guerrero' ? 0.13 : 0.108;
  for (const [side, leg] of [[-1, legR], [1, legL]]) {
    add(leg, GEO.capsule(thighR, 0.26, 4, 10), armorDark, { pos: [0, -0.24, 0], cast: true });
    // muslera
    add(leg, GEO.sphere(thighR * 1.08, 12, 8), armorMid, { pos: [0, -0.2, 0.02], scale: [1, 1.3, 1.05], cast: true });
    // rodilla
    add(leg, GEO.sphere(0.14, 12, 8), armorLight, { pos: [0, -0.49, 0.07], scale: [1, 1.05, 0.9], cast: true });
    add(leg, GEO.octa(0.065), gold, { pos: [0, -0.49, 0.2] });
    const shin = group(leg, [0, -0.5, 0]);
    add(shin, GEO.capsule(shinR, 0.2, 4, 10), armorMid, { pos: [0, -0.18, 0], cast: true });
    add(shin, GEO.cyl(shinR * 0.92, shinR * 1.02, 0.16, 10), armorLight, { pos: [0, -0.16, 0.01], scale: [1, 1, 0.92], cast: true });
    // bota
    add(shin, GEO.box(shinR * 1.9, 0.2, 0.36, 2), bootMat, { pos: [0, -0.38, 0.06], cast: true });
    add(shin, GEO.sphere(shinR * 1.0, 12, 8), armorLight, { pos: [0, -0.4, 0.22], scale: [0.95, 0.72, 1.2], cast: true });
    add(shin, GEO.box(0.08, 0.05, 0.1), accentGlow, { pos: [0, -0.36, 0.24] });
  }

  // ----------------------------------------------------------------- Cadera
  add(body, GEO.cyl(0.34, 0.29, 0.3, 12), armorDark, { pos: [0, 1.05, 0], scale: [1, 1, 0.8], cast: true });
  add(body, GEO.torus(0.335, 0.052, 6, 28), leather, { pos: [0, 1.13, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.8] });
  add(body, GEO.octa(0.11), mat(c2, { emissive: c2, emissiveIntensity: 1.1, metalness: 0.5, roughness: 0.2 }), { pos: [0, 1.13, 0.27], scale: [1.25, 1, 0.6] });
  if (kind === 'guerrera') {
    // Falda de placas
    for (const [x, rz, w, h] of [[-0.22, 0.2, 0.24, 0.42], [0.22, -0.2, 0.24, 0.42], [0, 0, 0.28, 0.34]]) {
      const plate = add(body, GEO.box(w, h, 0.055, 1), armorMid, { pos: [x, 0.93, 0.23 - Math.abs(x) * 0.25], rot: [-0.16, 0, rz], cast: true });
      add(plate, GEO.box(w * 0.9, 0.055, 0.068), gold, { pos: [0, -h / 2 + 0.04, 0] });
      add(plate, GEO.octa(0.045), accent, { pos: [0, -0.02, 0.05] });
    }
    for (const side of [-1, 1]) {
      const plate = add(body, GEO.box(0.28, 0.46, 0.055), armorMid, { pos: [side * 0.34, 0.92, -0.01], rot: [0, side * Math.PI / 2, side * 0.24], cast: true });
      add(plate, GEO.box(0.24, 0.055, 0.068), gold, { pos: [0, -0.2, 0] });
    }
    // Faldón trasero
    add(body, GEO.box(0.46, 0.55, 0.05), cloth, { pos: [0, 0.8, -0.27], rot: [0.12, 0, 0], cast: true });
  } else {
    const plate = add(body, GEO.box(0.34, 0.3, 0.006), armorMid, { pos: [0, 0.93, 0.25], rot: [-0.14, 0, 0], cast: true, scale: [1, 1, 9] });
    add(plate, GEO.box(0.3, 0.055, 0.07), gold, { pos: [0, -0.14, 0.0] });
    for (const side of [-1, 1]) {
      add(body, GEO.box(0.22, 0.34, 0.34), armorDark, { pos: [side * 0.34, 0.93, -0.02], rot: [0, 0, side * 0.14], cast: true });
    }
  }

  // ----------------------------------------------------------------- Torso
  const torso = group(body, [0, 1.16, 0]);
  rig.torso = torso;
  const chestW = kind === 'guerrero' ? 1.02 : 0.9;
  add(torso, GEO.cyl(0.31, 0.27, 0.32, 12), armorDark, { pos: [0, 0.1, 0], scale: [1, 1, 0.8], cast: true });
  add(torso, GEO.box(0.26, 0.2, 0.06), armorMid, { pos: [0, 0.16, 0.22], cast: true });
  add(torso, GEO.sphere(0.5, 20, 14), armorMid, { pos: [0, 0.43, 0], scale: [chestW, 0.84, 0.62], cast: true });
  add(torso, GEO.sphere(0.38, 20, 14), armorLight, { pos: [0, 0.45, 0.13], scale: [chestW * 0.78, 0.7, 0.44], cast: true });
  // Detalle pectoral
  add(torso, GEO.box(0.34, 0.035, 0.05), gold, { pos: [0, 0.55, 0.27] });
  for (const side of [-1, 1]) add(torso, GEO.box(0.04, 0.3, 0.055), gold, { pos: [side * 0.19, 0.42, 0.255], rot: [0, 0, side * 0.22] });
  // Núcleo elemental
  add(torso, GEO.torus(0.17, 0.025, 6, 28), gold, { pos: [0, 0.43, 0.3] });
  const core = add(torso, GEO.octa(0.105), mat(c2, { emissive: c2, emissiveIntensity: 1.6, metalness: 0.35, roughness: 0.15 }), { pos: [0, 0.43, 0.33], scale: [1, 1.25, 0.7] });
  const coreGlow = glowSprite(c2, 1.1, 0.75); coreGlow.position.set(0, 0.43, 0.42); torso.add(coreGlow);
  rig.core = core; rig.coreGlow = coreGlow;
  // Cuello / collar
  add(torso, GEO.torus(0.25, 0.055, 6, 24), armorLight, { pos: [0, 0.74, 0.01], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.85] });
  add(torso, GEO.cyl(0.12, 0.14, 0.18, 10), skin, { pos: [0, 0.82, 0] });
  // Hombreras
  const sx = kind === 'guerrero' ? 0.57 : 0.5;
  for (const side of [-1, 1]) {
    const pg = group(body, [side * sx, 1.62, 0]);
    if (kind === 'guerrero') {
      add(pg, GEO.sphere(0.36, 16, 10), armorMid, { scale: [1.0, 0.7, 1.05], cast: true });
      add(pg, GEO.sphere(0.28, 16, 10), armorLight, { pos: [side * 0.04, 0.06, 0.02], scale: [0.9, 0.52, 0.98], cast: true });
      add(pg, GEO.torus(0.3, 0.035, 6, 22), gold, { pos: [side * 0.05, 0.03, 0], rot: [Math.PI / 2, 0, 0], scale: [0.95, 1, 0.98] });
      // pincho
      add(pg, GEO.cone(0.11, 0.38, 6), gold, { pos: [side * 0.15, 0.26, 0], rot: [0, 0, -side * 0.55], cast: true });
      add(pg, GEO.cone(0.07, 0.24, 6), accent, { pos: [side * 0.28, 0.12, 0], rot: [0, 0, -side * 1.1], cast: true });
    } else {
      add(pg, GEO.sphere(0.25, 16, 10), armorMid, { scale: [1.0, 0.72, 1.0], cast: true });
      add(pg, GEO.torus(0.19, 0.032, 6, 22), gold, { pos: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.98] });
      // hoja alada
      add(pg, GEO.cone(0.11, 0.44, 5), armorLight, { pos: [side * 0.14, 0.22, -0.02], rot: [0, 0, -side * 0.7], scale: [1.5, 1, 0.45], cast: true });
      add(pg, GEO.cone(0.075, 0.36, 5), accent, { pos: [side * 0.26, 0.1, -0.02], rot: [0, 0, -side * 1.15], scale: [1.4, 1, 0.4], cast: true });
      add(pg, GEO.octa(0.075), gold, { pos: [0, 0.09, 0.14] });
    }
  }

  // ----------------------------------------------------------------- Brazos
  function buildArm(side) {
    // side = -1 => brazo derecho (empuña el arma), +1 => izquierdo
    const arm = group(body, [side * (sx + 0.015), 1.56, 0]);
    add(arm, GEO.capsule(0.108, 0.2, 4, 10), armorDark, { pos: [0, -0.18, 0], cast: true });
    add(arm, GEO.sphere(0.13, 12, 8), armorLight, { pos: [0, -0.35, 0.01], scale: [1, 0.95, 0.95], cast: true });
    const fore = group(arm, [0, -0.37, 0]);
    add(fore, GEO.capsule(0.095, 0.18, 4, 10), armorDark, { pos: [0, -0.17, 0], cast: true });
    add(fore, GEO.cyl(0.12, 0.105, 0.22, 10), armorMid, { pos: [0, -0.19, 0], cast: true });
    add(fore, GEO.torus(0.112, 0.022, 5, 16), gold, { pos: [0, -0.085, 0], rot: [Math.PI / 2, 0, 0] });
    add(fore, GEO.octa(0.05), accent, { pos: [side * -0.105, -0.2, 0.05] });
    const hand = group(fore, [0, -0.38, 0]);
    add(hand, GEO.sphere(0.12, 12, 8), glove, { scale: [0.95, 1.05, 1.0], cast: true });
    return { arm, fore, hand };
  }
  const armRdata = buildArm(-1), armLdata = buildArm(1);
  const armR = armRdata.arm, armL = armLdata.arm;
  rig.armR = armR; rig.armL = armL; rig.foreR = armRdata.fore; rig.foreL = armLdata.fore;
  rig.baseArmR = { x: -0.5, y: 0.0, z: -0.28 };
  rig.baseArmL = { x: -0.2, y: 0.0, z: 0.3 };
  armR.rotation.set(rig.baseArmR.x, rig.baseArmR.y, rig.baseArmR.z);
  armL.rotation.set(rig.baseArmL.x, rig.baseArmL.y, rig.baseArmL.z);
  armRdata.fore.rotation.x = -0.32;
  armLdata.fore.rotation.x = -0.52;

  // ----------------------------------------------------------------- Arma / orbe
  const weapon = buildSword(kind, c1, c2);
  weapon.position.set(0, -0.05, 0);
  weapon.rotation.set(0.1, 0, kind === 'guerrero' ? 0.3 : 0.24);
  armRdata.hand.add(weapon);
  rig.weapon = weapon;
  let offhand = null;
  if (kind === 'guerrera') {
    offhand = orb(c1, c2, 0.13, 1.5);
    offhand.position.set(0, -0.16, 0.06);
    armLdata.hand.add(offhand);
    const halo = new THREE.Mesh(GEO.torus(0.24, 0.015, 5, 32), glowMat(c2, 0.75));
    halo.rotation.x = Math.PI / 2.4; offhand.add(halo);
    rig.orbHalo = halo;
  } else {
    // Guantelete con mini escudo/emblema flotante en la mano libre
    const glyph = new THREE.Mesh(GEO.torus(0.14, 0.022, 5, 24), glowMat(c2, 0.8));
    glyph.position.set(0, -0.2, 0.08); armLdata.hand.add(glyph);
    rig.glyph = glyph;
  }
  rig.offhand = offhand;

  // ----------------------------------------------------------------- Cabeza
  const head = group(body, [0, kind === 'guerrero' ? 2.0 : 1.97, 0]);
  rig.head = head;
  add(head, GEO.sphere(0.25, 20, 16), skin, { scale: [0.93, 1.06, 0.94], cast: true });
  // orejas
  for (const side of [-1, 1]) add(head, GEO.sphere(0.055, 8, 6), skin, { pos: [side * 0.235, 0.0, 0.0], scale: [0.55, 1, 0.7] });
  if (kind === 'guerrera') {
    // Pelo
    add(head, GEO.sphere(0.272, 20, 14), hair, { pos: [0, 0.055, -0.045], scale: [1.02, 1.03, 1.0], cast: true });
    // flequillo
    for (const [x, y, rz, s] of [[-0.13, 0.16, 0.5, 1.2], [0.0, 0.19, 0.05, 1.3], [0.13, 0.16, -0.5, 1.2]]) {
      add(head, GEO.sphere(0.115, 12, 8), hair, { pos: [x, y, 0.19], rot: [0, 0, rz], scale: [s, 0.6, 0.55] });
    }
    // mechones laterales
    for (const side of [-1, 1]) add(head, GEO.capsule(0.055, 0.24, 4, 8), hair, { pos: [side * 0.235, -0.13, 0.07], rot: [0.1, 0, side * 0.08], cast: true });
    // coleta
    const pony = group(head, [0, 0.18, -0.22]);
    rig.pony = pony;
    add(pony, GEO.torus(0.06, 0.025, 5, 14), gold, { pos: [0, 0, 0.02], rot: [Math.PI / 2, 0, 0] });
    let py = -0.05, pz = -0.05, pr = 0.105;
    for (let i = 0; i < 5; i++) {
      add(pony, GEO.sphere(pr, 12, 8), hair, { pos: [0, py, pz], scale: [1, 1.35, 1], cast: true });
      py -= pr * 1.75; pz -= 0.065; pr *= 0.84;
    }
    add(pony, GEO.cone(0.055, 0.24, 8), hair, { pos: [0, py + 0.06, pz - 0.03], rot: [0.55, 0, 0] });
    // diadema
    add(head, GEO.torus(0.24, 0.027, 6, 32), gold, { pos: [0, 0.16, 0.0], rot: [1.28, 0, 0] });
    add(head, GEO.octa(0.08), mat(c2, { emissive: c2, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.2 }), { pos: [0, 0.25, 0.21], scale: [1, 1.3, 0.6] });
    // ojos
    for (const side of [-1, 1]) {
      add(head, GEO.sphere(0.046, 12, 8), mat('#f7f3ea', { roughness: 0.5 }), { pos: [side * 0.088, 0.015, 0.225], scale: [1, 0.86, 0.4] });
      add(head, GEO.sphere(0.027, 10, 8), mat(c1, { emissive: c1, emissiveIntensity: 0.7, roughness: 0.3 }), { pos: [side * 0.088, 0.015, 0.246], scale: [1, 1, 0.4] });
      add(head, GEO.sphere(0.014, 8, 6), mat('#0c0a12', { roughness: 0.3 }), { pos: [side * 0.088, 0.015, 0.256], scale: [1, 1, 0.4] });
      add(head, GEO.box(0.085, 0.018, 0.02), hair, { pos: [side * 0.092, 0.085, 0.225], rot: [0, 0, side * -0.16] });
    }
    add(head, GEO.box(0.055, 0.018, 0.02), mat('#b55a5a', { roughness: 0.6 }), { pos: [0, -0.095, 0.228] });
    // aretes
    for (const side of [-1, 1]) add(head, GEO.octa(0.035), accent, { pos: [side * 0.245, -0.11, 0.02] });
  } else {
    // Yelmo del guerrero
    add(head, GEO.sphere(0.292, 20, 14), armorMid, { pos: [0, 0.075, -0.005], scale: [1.02, 1.02, 1.04], cast: true });
    add(head, GEO.sphere(0.265, 20, 14), armorLight, { pos: [0, 0.115, 0.07], scale: [0.9, 0.76, 0.92], cast: true });
    // visor
    add(head, GEO.box(0.45, 0.13, 0.13, 2), armorDark, { pos: [0, 0.015, 0.2], cast: true });
    add(head, GEO.box(0.075, 0.28, 0.12), armorLight, { pos: [0, -0.08, 0.235], cast: true });
    for (const side of [-1, 1]) {
      add(head, GEO.sphere(0.065, 12, 8), armorDark, { pos: [side * 0.09, 0.035, 0.262], scale: [1, 0.8, 0.5] });
      add(head, GEO.box(0.085, 0.032, 0.035), accentGlow, { pos: [side * 0.092, 0.035, 0.292] });
      add(head, GEO.box(0.17, 0.26, 0.09), armorMid, { pos: [side * 0.215, -0.08, 0.14], rot: [0.08, side * 0.35, 0], cast: true });
      add(head, GEO.box(0.13, 0.04, 0.1), gold, { pos: [side * 0.225, -0.2, 0.15], rot: [0.08, side * 0.35, 0] });
    }
    // Cresta
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const h = 0.22 + Math.sin(t * Math.PI) * 0.22;
      add(head, GEO.cone(0.085, h, 5), cloth, { pos: [0, 0.31 + h * 0.28, 0.21 - t * 0.46], rot: [-0.18 - t * 0.45, 0, 0], scale: [0.55, 1, 1.25], cast: true });
      add(head, GEO.cone(0.035, h * 0.7, 5), accent, { pos: [0, 0.33 + h * 0.36, 0.215 - t * 0.46], rot: [-0.18 - t * 0.45, 0, 0], scale: [0.6, 1, 1.1] });
    }
    // Cuernos
    for (const side of [-1, 1]) {
      const hg = group(head, [side * 0.255, 0.12, -0.02]);
      add(hg, GEO.cyl(0.05, 0.085, 0.22, 8), mat('#d9c8a3', { roughness: 0.6, metalness: 0.2 }), { pos: [side * 0.06, 0.06, 0], rot: [0, 0, -side * 0.85], cast: true });
      add(hg, GEO.cone(0.07, 0.34, 8), mat('#d9c8a3', { roughness: 0.6, metalness: 0.2 }), { pos: [side * 0.26, 0.17, 0], rot: [0, 0, -side * 0.35], cast: true });
      add(hg, GEO.torus(0.09, 0.028, 5, 14), gold, { pos: [side * 0.02, 0.02, 0], rot: [0, 0, -side * 0.85] });
    }
    add(head, GEO.octa(0.09), mat(c2, { emissive: c2, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.2 }), { pos: [0, 0.25, 0.235], scale: [1, 1.25, 0.55] });
  }

  // ----------------------------------------------------------------- Capa
  const cape = makeCape(kind === 'guerrero' ? 1.02 : 0.94, kind === 'guerrero' ? 0.94 : 1.48, {
    color: mixHex(c1, '#120d20', 0.5), emissive: c1,
  });
  cape.group.position.set(0, 1.72, -0.27);
  cape.group.rotation.x = -0.13;
  body.add(cape.group);
  rig.cape = cape;
  // broche de capa
  for (const side of [-1, 1]) add(body, GEO.sphere(0.08, 12, 8), gold, { pos: [side * 0.36, 1.7, -0.25], scale: [1, 1, 0.6] });
  if (kind === 'guerrera') {
    // capa corta delantera / faldón lateral
    const sash = add(body, GEO.capsule(0.055, 0.62, 4, 8), cloth, { pos: [0.3, 0.7, 0.2], rot: [0.1, 0, 0.14], cast: true });
  }

  // ----------------------------------------------------------------- Orbitadores
  const orbitColors = [c1, c2, mixHex(c1, c2, 0.5), c2];
  for (let i = 0; i < 4; i++) {
    const o = orb(orbitColors[i], orbitColors[(i + 1) % 4], 0.045, 1.2);
    o.position.set(0, 1.2, 0);
    hero.add(o);
    rig.orbiters.push({ obj: o, radius: 0.82 + (i % 2) * 0.18, height: 1.15 + i * 0.25, speed: 0.65 + i * 0.12, phase: i * 1.9 + rig.phase });
  }

  // Chispas alrededor
  const sparkCount = 16;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkSeed = [];
  for (let i = 0; i < sparkCount; i++) { sparkSeed.push({ a: Math.random() * TAU, r: 0.65 + Math.random() * 0.7, y: 0.2 + Math.random() * 2.0, s: 0.3 + Math.random() * 0.7, p: Math.random() * TAU }); }
  const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ color: new THREE.Color(c2), size: 0.095, map: glowTexture(), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const sparks = new THREE.Points(sparkGeo, sparkMat); sparks.frustumCulled = false; hero.add(sparks);
  rig.sparks = { points: sparks, seed: sparkSeed, pos: sparkPos };
  rig.sparkMat = sparkMat;

  rig.update = (dt, t) => updateHeroRig(rig, dt, t);
  hero.userData.rig = rig;
  updateHeroRig(rig, 0.016, 0);
  return hero;
}

export function updateHeroRig(rig, dt, t) {
  rig.t += dt;
  const time = t !== undefined ? t : rig.t;
  const { body, torso, head, armR, armL, cape, orbiters, kind } = rig;
  const breathe = Math.sin(time * 1.85 + rig.phase);
  body.position.y = 0.015 + breathe * 0.022;
  torso.scale.set(1 + breathe * 0.008, 1 + breathe * 0.012, 1 + breathe * 0.008);
  head.rotation.y = Math.sin(time * 0.62 + rig.phase) * 0.14;
  head.rotation.z = Math.sin(time * 0.84 + rig.phase * 0.5) * 0.028;
  head.rotation.x = Math.sin(time * 0.7 + 1.2) * 0.025;
  if (rig.pony) { rig.pony.rotation.x = 0.28 + Math.sin(time * 1.8 + rig.phase) * 0.09; rig.pony.rotation.z = Math.sin(time * 1.25 + 0.4) * 0.07; }

  // Pose base con respiración
  let rArmX = rig.baseArmR.x + Math.sin(time * 1.85 + 0.4) * 0.035;
  let rArmZ = rig.baseArmR.z + Math.sin(time * 0.95) * 0.025;
  let lArmX = rig.baseArmL.x + Math.sin(time * 1.85 + 1.1) * 0.045;
  let lArmZ = rig.baseArmL.z + Math.sin(time * 0.98 + 0.8) * 0.035;
  let foreRX = -0.32 + Math.sin(time * 1.5 + 0.8) * 0.03;
  let foreLX = -0.52 + Math.sin(time * 1.5 + 1.6) * 0.04;
  let orbScale = 1;

  const act = rig.action;
  if (act) {
    act.t += dt;
    const p = clamp(act.t / act.dur, 0, 1);
    const bell = Math.sin(Math.min(1, p) * Math.PI);
    if (act.type === 'swing') {
      // Tajo amplio con la gran espada / filo
      const swing = Math.sin(p * Math.PI);
      rArmX = rig.baseArmR.x - swing * 2.05;
      rArmZ = rig.baseArmR.z - swing * 0.55;
      foreRX = -0.32 + swing * 0.55;
      torso.rotation.y = -bell * 0.35;
      torso.rotation.x = bell * 0.15;
    } else if (act.type === 'swing2') {
      rArmX = rig.baseArmR.x - bell * 1.55;
      rArmZ = rig.baseArmR.z + bell * 0.85;
      torso.rotation.y = bell * 0.28;
    } else if (act.type === 'cast') {
      lArmX = rig.baseArmL.x - bell * 1.75;
      lArmZ = rig.baseArmL.z + bell * 0.55;
      foreLX = -0.52 + bell * 0.4;
      rArmX = rig.baseArmR.x - bell * 0.3;
      torso.rotation.x = -bell * 0.08;
      orbScale = 1 + bell * 0.85;
      if (rig.glyph) rig.glyph.scale.setScalar(1 + bell * 0.9);
    } else if (act.type === 'hurt') {
      torso.rotation.x = bell * 0.25;
      torso.rotation.z = Math.sin(p * 38) * 0.06 * (1 - p);
      head.rotation.x = -bell * 0.25;
    } else if (act.type === 'heal') {
      lArmX = rig.baseArmL.x - bell * 1.2;
      rArmX = rig.baseArmR.x - bell * 0.8;
      lArmZ = rig.baseArmL.z + bell * 0.35;
      torso.rotation.x = -bell * 0.1;
      orbScale = 1 + bell * 0.6;
    } else if (act.type === 'dash') {
      torso.rotation.x = 0.28;
      rArmX = rig.baseArmR.x - 0.5;
      lArmX = rig.baseArmL.x - 0.5;
    }
    if (act.t >= act.dur) {
      rig.action = null;
      torso.rotation.y = 0;
      if (!act.type || act.type === 'swing' || act.type === 'swing2' || act.type === 'cast' || act.type === 'hurt') { torso.rotation.x = 0; torso.rotation.z = 0; }
    }
  } else {
    torso.rotation.y += (0 - torso.rotation.y) * Math.min(1, dt * 8);
    torso.rotation.x += (0 - torso.rotation.x) * Math.min(1, dt * 8);
    torso.rotation.z += (0 - torso.rotation.z) * Math.min(1, dt * 8);
  }
  armR.rotation.set(rArmX, 0, rArmZ);
  armL.rotation.set(lArmX, 0, lArmZ);
  rig.foreR.rotation.x = foreRX;
  rig.foreL.rotation.x = foreLX;
  if (rig.offhand) rig.offhand.scale.setScalar(orbScale * (1 + Math.sin(time * 3.1) * 0.06));
  if (rig.orbHalo) rig.orbHalo.rotation.z = time * 0.9;
  if (rig.glyph && !act) rig.glyph.scale.setScalar(1 + Math.sin(time * 3) * 0.06);
  rig.glyph && (rig.glyph.rotation.z = time * 0.8);
  if (rig.weapon) { rig.weapon.userData.glow.material.opacity = 0.28 + Math.sin(time * 2.6) * 0.08; }
  if (rig.core) { rig.core.rotation.y = time * 1.2; rig.coreGlow.material.opacity = 0.6 + Math.sin(time * 3.2) * 0.15; }
  if (cape) cape.update(time);
  for (const o of orbiters) {
    const a = time * o.speed + o.phase;
    o.obj.position.set(Math.cos(a) * o.radius, o.height + Math.sin(time * 1.7 + o.phase) * 0.13, Math.sin(a) * o.radius);
    o.obj.userData.core.scale.setScalar(1 + Math.sin(time * 4 + o.phase) * 0.12);
  }
  if (rig.aura) rig.aura.rotation.y = time * 0.22;
  const sp = rig.sparks;
  if (sp) {
    for (let i = 0; i < sp.seed.length; i++) {
      const s = sp.seed[i];
      const a = s.a + time * s.s * 0.45;
      sp.pos[i * 3] = Math.cos(a) * s.r;
      sp.pos[i * 3 + 1] = s.y + Math.sin(time * s.s * 1.5 + s.p) * 0.22 + ((time * 0.12 * s.s) % 0.4);
      sp.pos[i * 3 + 2] = Math.sin(a) * s.r;
    }
    sp.points.geometry.attributes.position.needsUpdate = true;
  }
}
