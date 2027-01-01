// Jefes 15-18: Maki, Amamana, Monculian, Solnol.
import { THREE, GEO, TAU, add, group, mat, glowMat, glowSprite, orb, mb, mFinish, bossTick, orbiter, mixHex } from './bosses_core.js';

// 15. MAKI — monje del horizonte de sucesos
export function buildMaki() {
  const B = mb('Maki', ['#7a5cff', '#55e0ff', '#1a1040'], 3.7);
  const { body, rig, c1, c2, c3 } = B;
  const robe = mat('#3a2a8a', { roughness: 0.72, side: THREE.DoubleSide, emissive: '#1a0e52', emissiveIntensity: 0.35 });
  const robeL = mat('#6a52e0', { roughness: 0.65, side: THREE.DoubleSide });
  const gold = mat('#e8c877', { roughness: 0.3, metalness: 0.85 });
  const skin = mat('#c89a78', { roughness: 0.65 });
  const glowC = mat(c2, { emissive: c2, emissiveIntensity: 2.5, roughness: 0.25 });
  // Torso y piernas cruzadas (loto)
  const torso = group(body, [0, 1.9, 0]);
  add(torso, GEO.cyl(0.34, 0.5, 0.95, 12), robe, { pos: [0, 0.05, 0], cast: true });
  add(torso, GEO.sphere(0.44, 16, 12), robe, { pos: [0, 0.36, 0.02], scale: [1.2, 0.7, 0.82], cast: true });
  add(torso, GEO.box(0.24, 0.95, 0.06), robeL, { pos: [0.14, 0.02, 0.36], rot: [0.12, 0, -0.25] });
  add(torso, GEO.box(0.2, 0.9, 0.06), robeL, { pos: [-0.14, 0.02, 0.34], rot: [0.12, 0, 0.25] });
  add(torso, GEO.torus(0.34, 0.07, 6, 22), gold, { pos: [0, -0.32, 0], rot: [Math.PI / 2, 0, 0] });
  // Piernas cruzadas flotantes
  for (const sx of [-1, 1]) {
    add(body, GEO.capsule(0.2, 0.62, 4, 8), robe, { pos: [sx * 0.56, 1.02, 0.18], rot: [1.2, sx * 0.9, sx * 0.5], cast: true });
    add(body, GEO.sphere(0.2, 12, 8), robeL, { pos: [sx * 0.3, 0.92, 0.56], scale: [1.2, 0.7, 1.3] });
    add(body, GEO.sphere(0.16, 10, 8), skin, { pos: [-sx * 0.1, 0.98, 0.66], scale: [1.3, 0.55, 0.75] });
  }
  // Cabeza calva y tercer ojo
  const head = group(torso, [0, 0.92, 0.05]);
  add(head, GEO.sphere(0.28, 18, 14), skin, { scale: [0.94, 1.08, 0.96], cast: true });
  for (const sx of [-1, 1]) { add(head, GEO.sphere(0.15, 10, 8), skin, { pos: [sx * 0.27, -0.02, 0], scale: [0.45, 0.9, 0.7] }); add(head, GEO.torus(0.08, 0.022, 5, 14), gold, { pos: [sx * 0.3, -0.16, 0], rot: [0, 0, sx * 0.2] }); }
  for (const sx of [-1, 1]) add(head, GEO.box(0.12, 0.025, 0.04), mat('#2a1a3a'), { pos: [sx * 0.1, 0.04, 0.26], rot: [0, 0, sx * 0.12] });
  add(head, GEO.sphere(0.045, 10, 8), glowC, { pos: [0, 0.2, 0.25], scale: [1, 1.35, 0.5] });
  add(head, GEO.torus(0.07, 0.018, 5, 16), gold, { pos: [0, 0.2, 0.24], scale: [1, 1.35, 0.8] });
  add(head, GEO.sphere(0.49, 22, 10), glowMat(c1, 0.22), { pos: [0, 0.05, -0.1], scale: [1.15, 0.42, 1.15] });
  // Halo de gravedad
  const halo = group(torso, [0, 1.42, -0.08], [Math.PI / 2, 0, 0]);
  halo.add(new THREE.Mesh(GEO.torus(0.56, 0.045, 8, 58), mat(c2, { emissive: c2, emissiveIntensity: 2.4, roughness: 0.2 })));
  halo.add(new THREE.Mesh(GEO.torus(0.74, 0.018, 6, 58), glowMat(c1, 0.7)));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(halo, GEO.octa(0.07), glowC, { pos: [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0] }); }
  // Brazos en mudra
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 0.46, 0.42, 0.05]);
    add(arm, GEO.capsule(0.115, 0.4, 4, 8), robe, { pos: [sx * 0.26, -0.2, 0.1], rot: [0.5, 0, sx * -0.9], cast: true });
    add(arm, GEO.sphere(0.16, 12, 9), robeL, { pos: [sx * 0.5, -0.36, 0.28], scale: [1, 0.8, 1.1] });
    add(arm, GEO.sphere(0.1, 10, 8), skin, { pos: [sx * 0.42, -0.5, 0.56] });
    for (let k = -1; k <= 1; k++) add(arm, GEO.capsule(0.035, 0.16, 3, 6), skin, { pos: [sx * 0.42 + k * 0.07, -0.44, 0.66], rot: [0.9, 0, k * 0.2] });
    // esfera de meditación
    add(arm, GEO.ico(0.12, 1), glowC, { pos: [sx * 0.42, -0.68, 0.7] });
    add(arm, GEO.torus(0.19, 0.025, 5, 20), gold, { pos: [sx * 0.42, -0.68, 0.7], rot: [0.6, sx * 0.4, 0] });
    arms.push({ arm, sx });
  }
  // Cuentas de oración
  for (let i = 0; i < 11; i++) { const a = -0.9 + i * 0.18; add(torso, GEO.sphere(0.075, 10, 8), i === 5 ? glowC : mat('#6a2a4a', { roughness: 0.35, metalness: 0.4 }), { pos: [Math.sin(a) * 0.42, 0.45 - Math.cos(a) * 0.62, 0.4 + Math.abs(Math.sin(a)) * 0.1] }); }
  // Planetas en miniatura orbitando
  const planets = [];
  const pDefs = [[0.5, c1, 1.9, 2.3, 0.7, 0], [0.36, c2, 2.3, 1.5, 0.9, 1.4], [0.3, '#ff7ad9', 1.65, 1.0, 1.1, 2.8], [0.26, '#ffd166', 2.05, 2.9, 0.8, 4.0]];
  pDefs.forEach(([r, col, dist, h, spd, ph], i) => {
    const pg = group(body, [0, 0, 0]);
    add(pg, GEO.sphere(r, 18, 14), mat(col, { roughness: 0.45, metalness: 0.25, emissive: col, emissiveIntensity: 0.35 }), { cast: true });
    add(pg, GEO.sphere(r * 1.06, 14, 8), mat(mixHex(col, '#ffffff', 0.4), { roughness: 0.5, transparent: true, opacity: 0.45 }), { rot: [0.3, 0, 0.4], scale: [1, 0.35, 1] });
    add(pg, GEO.torus(r * 1.65, r * 0.12, 6, 28), mat(mixHex(col, '#ffe9b0', 0.4), { roughness: 0.5 }), { rot: [1.25, 0, i * 0.5], scale: [1, 1, 0.25] });
    rig.orbiters.push({ obj: pg, r: dist, h, speed: spd * (i % 2 ? -1 : 1), phase: ph, spin: 0.8 });
    planets.push(pg);
  });
  const gl = glowSprite(c1, 5.0, 0.28); gl.position.set(0, 2.2, -0.2); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.halo = halo; rig.parts.arms = arms;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.12, sway: 0.018 });
    torso.rotation.y = Math.sin(t * 0.55) * 0.12; head.rotation.y = Math.sin(t * 0.75 + 0.4) * 0.16; head.rotation.x = Math.sin(t * 0.6) * 0.05;
    halo.rotation.z = t * 0.45; halo.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.12;
    planets.forEach((p, i) => { p.rotation.y = t * (0.6 + i * 0.2); });
    arms.forEach((a, i) => { a.arm.rotation.x = Math.sin(t * 1.1 + i * 2) * 0.06; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'rain' || pr.type === 'cast') { arms.forEach(a => { a.arm.rotation.x = -1.4 * b; }); halo.scale.setScalar(1 + b * 0.55); head.rotation.x = -0.35 * b; }
      else if (pr.type === 'spiral') { halo.rotation.z += p * 18; planets.forEach((pg, i) => { pg.position.y += b * 0.3; }); arms.forEach(a => { a.arm.rotation.z = a.sx * 0.7 * b; }); }
      else if (pr.type === 'slam') { body.position.y += b * 0.35; halo.scale.setScalar(1 + b * 0.9); }
      else if (pr.type === 'hurt') { body.rotation.x = -0.2 * b; body.position.z = -b * 0.25; }
    } else { body.rotation.x *= 0.86; body.position.z *= 0.86; halo.scale.setScalar(1); arms.forEach(a => { a.arm.rotation.x *= 0.86; a.arm.rotation.z *= 0.86; }); head.rotation.x *= 0.88; }
  });
}

// 16. AMAMANA — tejedora de espejismos
export function buildAmamana() {
  const B = mb('Amamana', ['#ff5fd2', '#7af7ff', '#3b1554'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const robeD = mat('#2a1548', { roughness: 0.72, side: THREE.DoubleSide, emissive: '#170a2a', emissiveIntensity: 0.4 });
  const robeM = mat('#5a2a8a', { roughness: 0.6, side: THREE.DoubleSide });
  const gold = mat('#e8c877', { roughness: 0.3, metalness: 0.85 });
  const porcelain = mat('#f6efe4', { roughness: 0.35, metalness: 0.12 });
  const thread = glowMat(c2, 0.55);
  const threadP = glowMat(c1, 0.55);
  // Túnica larga acampanada con cola de encaje
  const skirt = group(body, [0, 0, 0]);
  add(skirt, GEO.cone(0.42, 2.3, 12, 1), robeD, { pos: [0, 1.25, 0], cast: true });
  add(skirt, GEO.cone(0.3, 2.0, 12, 1), robeM, { pos: [0, 1.35, 0.05], scale: [1, 1, 0.7], rot: [-0.06, 0, 0] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    add(skirt, GEO.cone(0.16, 0.7 + (i % 2) * 0.25, 5), i % 2 ? robeM : robeD, { pos: [Math.cos(a) * 0.48, 0.36, Math.sin(a) * 0.48], rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6], scale: [1, 1, 0.45] });
  }
  for (let i = 0; i < 5; i++) add(skirt, GEO.box(0.06, 0.3, 0.05), gold, { pos: [Math.cos(i / 5 * Math.PI + 0.3) * 0.38, 0.5 + i * 0.35, Math.sin(i / 5 * Math.PI + 0.3) * 0.38 + 0.12], rot: [0, 0, 0.1] });
  // Torso estrecho con joyas
  const torso = group(body, [0, 2.25, 0]);
  add(torso, GEO.cyl(0.28, 0.36, 0.82, 12), robeD, { cast: true });
  add(torso, GEO.sphere(0.32, 16, 12), robeM, { pos: [0, 0.3, 0.02], scale: [1.15, 0.72, 0.8], cast: true });
  add(torso, GEO.torus(0.36, 0.055, 6, 22), gold, { pos: [0, -0.32, 0], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) add(torso, GEO.sphere(0.055, 8, 6), i === 1 ? mat(c2, { emissive: c2, emissiveIntensity: 1.6 }) : gold, { pos: [0, 0.22 - i * 0.17, 0.35 - i * 0.02] });
  for (let i = 0; i < 4; i++) add(torso, GEO.box(0.28, 0.045, 0.05), gold, { pos: [0, 0.02 - i * 0.12, 0.34 - i * 0.025] });
  // Cabeza con máscara principal
  const head = group(torso, [0, 0.86, 0.05]);
  add(head, GEO.sphere(0.28, 18, 14), porcelain, { scale: [0.9, 1.1, 0.92], cast: true });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.07, 10, 8), mat('#1a0a26', { roughness: 0.25 }), { pos: [sx * 0.11, 0.06, 0.25], scale: [1.2, 0.6, 0.4] });
    add(head, GEO.sphere(0.03, 8, 6), mat(c2, { emissive: c2, emissiveIntensity: 2.4 }), { pos: [sx * 0.11, 0.06, 0.29] });
    add(head, GEO.cone(0.055, 0.24, 4), gold, { pos: [sx * 0.11, 0.25, 0.24], rot: [0.25, 0, sx * -0.4] });
  }
  const smile = add(head, GEO.torus(0.09, 0.022, 5, 16, Math.PI), mat('#3a0d2e'), { pos: [0, -0.1, 0.27], rot: [0, 0, Math.PI] });
  add(head, GEO.cone(0.1, 0.3, 5), porcelain, { pos: [0, -0.01, 0.31], rot: [1.35, 0, 0], scale: [0.7, 1, 0.8] });
  // Tocado de hilos y velo
  for (let i = 0; i < 5; i++) add(head, GEO.cone(0.05, 0.54 - Math.abs(i - 2) * 0.1, 4), gold, { pos: [(i - 2) * 0.11, 0.36 + (2 - Math.abs(i - 2)) * 0.07, -0.05], rot: [-0.25, 0, (i - 2) * 0.24], scale: [1, 1, 0.5] });
  for (const sx of [-1, 1]) add(head, GEO.torus(0.09, 0.022, 5, 14), gold, { pos: [sx * 0.29, -0.12, 0], rot: [0, 0, sx * 0.2] });
  // Seis máscaras flotantes alrededor (abanico)
  const masks = [];
  const mCols = [porcelain, porcelain, porcelain, mat('#ffe1a8', { roughness: 0.4 }), porcelain, mat('#f0d8ff', { roughness: 0.4 })];
  for (let i = 0; i < 6; i++) {
    const a = -1.35 + i * 0.54;
    const mg = group(body, [Math.sin(a) * 1.15, 2.9 + Math.cos(a) * 0.72, 0.15 + (i % 2) * 0.1], [0, Math.sin(a) * 0.5, -a * 0.55]);
    add(mg, GEO.sphere(0.22, 14, 10), mCols[i], { scale: [0.8, 1.18, 0.5], cast: true });
    for (const sx of [-1, 1]) add(mg, GEO.sphere(0.05, 8, 6), mat('#1a0a26'), { pos: [sx * 0.08, 0.07, 0.1], scale: [1.3, i % 2 ? 0.25 : 0.7, 0.4] });
    const mm = add(mg, GEO.box(0.12, i % 2 ? 0.035 : 0.07, 0.04), mat(i === 1 || i === 4 ? '#7a1a4a' : '#2a1020'), { pos: [0, -0.11, 0.1], rot: [0, 0, i % 2 ? 0.25 : 0] });
    add(mg, GEO.cone(0.035, 0.16, 4), i % 2 ? gold : mat(c1, { emissive: c1, emissiveIntensity: 1.2 }), { pos: [0, 0.3, 0], rot: [0, 0, 0] });
    add(mg, GEO.box(0.025, 0.4, 0.025), i % 2 ? thread : threadP, { pos: [0, -0.35, -0.06] });
    masks.push({ mg, a, ph: i * 1.1 });
  }
  // Cuatro brazos largos con dedos de hilo
  const arms = [];
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
    const arm = group(torso, [sx * 0.34, 0.36 - k * 0.28, 0]);
    add(arm, GEO.capsule(0.07, 0.46, 4, 8), robeM, { pos: [sx * 0.34, 0.06, 0.12], rot: [0.35 + k * 0.25, 0, sx * -1.2 + k * 0.2], cast: true });
    add(arm, GEO.capsule(0.06, 0.44, 4, 8), robeD, { pos: [sx * 0.72, k * 0.08, 0.36 + k * 0.1], rot: [1.0 + k * 0.3, 0, sx * -0.3], cast: true });
    add(arm, GEO.sphere(0.085, 10, 8), porcelain, { pos: [sx * 0.8, k * 0.1, 0.62 + k * 0.1] });
    for (let f = -1; f <= 1; f++) add(arm, GEO.capsule(0.022, 0.34, 3, 6), f === 0 ? thread : threadP, { pos: [sx * 0.8 + f * 0.07, k * 0.1 - 0.05, 0.86 + k * 0.1], rot: [1.2, 0, f * 0.25] });
    arms.push({ arm, sx, k });
  }
  // Espejismos: fragmentos de espejo orbitando
  for (let i = 0; i < 6; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.octa(0.18, 0), mat(i % 2 ? c2 : c1, { roughness: 0.12, metalness: 0.9, emissive: i % 2 ? c2 : c1, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), { scale: [0.7, 1.5, 0.12] });
    rig.orbiters.push({ obj: g, r: 1.55 + (i % 3) * 0.28, h: 1.0 + i * 0.44, speed: (i % 2 ? -1 : 1) * (0.9 + i * 0.12), phase: i * 1.05, spin: 1.8 });
  }
  const gl = glowSprite(c1, 4.4, 0.22); gl.position.set(0, 2.4, 0.1); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.masks = masks; rig.parts.arms = arms; rig.parts.skirt = skirt;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.07, sway: 0.025 });
    torso.rotation.y = Math.sin(t * 0.6) * 0.14; head.rotation.y = Math.sin(t * 0.85 + 0.4) * 0.2;
    masks.forEach((m, i) => { m.mg.position.y = 2.9 + Math.cos(m.a) * 0.72 + Math.sin(t * 1.4 + m.ph) * 0.07; m.mg.rotation.y = Math.sin(m.a) * 0.5 + Math.sin(t * 0.8 + m.ph) * 0.14; });
    arms.forEach((a, i) => { a.arm.rotation.x = Math.sin(t * 1.3 + i * 1.4) * 0.1; a.arm.rotation.z = Math.sin(t * 1.0 + i * 0.8) * 0.07; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { arms.forEach(a => { a.arm.rotation.x = -1.3 * b; a.arm.rotation.z = a.sx * 0.45 * b; }); masks.forEach((m, i) => { m.mg.position.z = 0.15 + b * 0.35 + (i % 2) * 0.1; }); }
      else if (pr.type === 'rain') { arms.forEach(a => { a.arm.rotation.x = -2.4 * b; }); torso.rotation.x = -0.25 * b; head.rotation.x = -0.4 * b; masks.forEach(m => { m.mg.rotation.x = -0.5 * b; }); }
      else if (pr.type === 'spiral') { body.rotation.y = p * TAU * 2; arms.forEach(a => { a.arm.rotation.z = a.sx * (0.5 + b); a.arm.rotation.x = -0.6 * b; }); }
      else if (pr.type === 'hurt') { body.rotation.x = -0.22 * b; body.position.z = -b * 0.25; torso.rotation.z = Math.sin(p * 44) * 0.08 * b; }
    } else { body.rotation.x *= 0.86; body.rotation.y *= 0.85; body.position.z *= 0.86; torso.rotation.x *= 0.86; torso.rotation.z *= 0.86; head.rotation.x *= 0.86; arms.forEach(a => { a.arm.rotation.x *= 0.86; a.arm.rotation.z *= 0.86; }); masks.forEach((m, i) => { m.mg.position.z = 0.15 + (i % 2) * 0.1; m.mg.rotation.x *= 0.86; }); }
  });
}

// 17. MONCULIAN — corcel de las pesadillas (centauro)
export function buildMonculian() {
  const B = mb('Monculian', ['#5d2a8a', '#ff3d8a', '#10061f'], 4.0);
  const { body, rig, c1, c2, c3 } = B;
  const hide = mat('#2c1548', { roughness: 0.62, metalness: 0.15, emissive: '#170a2a', emissiveIntensity: 0.35 });
  const hideL = mat('#4a2472', { roughness: 0.55, metalness: 0.2 });
  const bone = mat('#d8cde6', { roughness: 0.45, metalness: 0.15 });
  const glow = mat(c2, { emissive: c2, emissiveIntensity: 2.5, roughness: 0.25 });
  const mane = mat('#14081f', { roughness: 0.9, side: THREE.DoubleSide });
  // Cuerpo de caballo (horizontal)
  const horse = group(body, [0, 1.55, 0]);
  add(horse, GEO.sphere(0.62, 20, 14), hide, { scale: [0.8, 0.86, 1.75], cast: true });
  add(horse, GEO.sphere(0.56, 18, 12), hideL, { pos: [0, 0.18, 0.1], scale: [0.72, 0.55, 1.55] });
  // Patas traseras
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = group(horse, [sx * 0.3, -0.2, -0.56]);
    add(leg, GEO.capsule(0.16, 0.56, 4, 10), hide, { pos: [0, -0.34, -0.1], rot: [-0.35, 0, 0], cast: true });
    add(leg, GEO.capsule(0.11, 0.44, 4, 8), hideL, { pos: [0, -0.74, -0.28], rot: [0.15, 0, 0], cast: true });
    add(leg, GEO.cyl(0.14, 0.17, 0.2, 8), bone, { pos: [0, -1.06, -0.16] });
    add(leg, GEO.cone(0.06, 0.36, 5), glow, { pos: [0, -1.08, 0.06], rot: [Math.PI / 2, 0, 0] });
    add(leg, GEO.sphere(0.2, 12, 8), hideL, { pos: [0, 0, 0], scale: [0.8, 1.1, 1.3] });
    legs.push(leg);
  }
  // Cuello y cabeza de caballo sin ojos
  const neck = group(horse, [0, 0.25, 0.92], [-0.62, 0, 0]);
  add(neck, GEO.capsule(0.3, 0.62, 4, 10), hide, { pos: [0, 0.34, 0], cast: true });
  const hhead = group(neck, [0, 0.92, 0.08], [0.72, 0, 0]);
  add(hhead, GEO.sphere(0.3, 16, 12), hideL, { scale: [0.86, 0.86, 1.15], cast: true });
  add(hhead, GEO.box(0.32, 0.3, 0.66), hide, { pos: [0, -0.1, 0.42], rot: [0.15, 0, 0], cast: true });
  add(hhead, GEO.box(0.28, 0.22, 0.36), hideL, { pos: [0, -0.12, 0.8], rot: [0.2, 0, 0] });
  for (const sx of [-1, 1]) {
    add(hhead, GEO.sphere(0.1, 10, 8), mat('#06030c', { roughness: 0.2 }), { pos: [sx * 0.17, 0.12, 0.3], scale: [1.15, 0.8, 0.6] });
    add(hhead, GEO.sphere(0.045, 8, 6), glow, { pos: [sx * 0.2, 0.08, 0.36], scale: [1, 1, 0.6] });
    add(hhead, GEO.cone(0.07, 0.38, 5), mat('#1a0e26', { roughness: 0.6 }), { pos: [sx * 0.16, 0.34, -0.08], rot: [-0.3, 0, sx * -0.2] });
  }
  for (let i = 0; i < 4; i++) add(hhead, GEO.box(0.05, 0.16, 0.05), bone, { pos: [0.08, -0.26, 0.68 + i * 0.09] });
  // Melena de llamas oscuras
  const flames = [];
  for (let i = 0; i < 6; i++) {
    const fg = group(horse, [0, 0.35 + Math.sin(i * 0.5) * 0.3, 0.82 - i * 0.24], [0.7, 0, 0]);
    add(fg, GEO.cone(0.16, 0.5 + (i % 2) * 0.22, 5), i % 2 ? mane : mat(c1, { roughness: 0.7, emissive: c1, emissiveIntensity: 0.7 }), { pos: [0, 0.34, -0.1], rot: [-0.4, 0, 0] });
    add(fg, GEO.cone(0.07, 0.3, 5), glowMat(c2, 0.75), { pos: [0, 0.38, -0.14], rot: [-0.4, 0, 0] });
    flames.push({ fg, ph: i * 0.9 });
  }
  // Cola de humo
  const tail = [];
  for (let i = 0; i < 4; i++) { const t = group(horse, [0, 0.3 - i * 0.16, -1.12 - i * 0.2], [0.7 + i * 0.2, 0, 0]); add(t, GEO.cone(0.16 - i * 0.025, 0.5, 5), i % 2 ? mane : mat(c1, { roughness: 0.7, emissive: c1, emissiveIntensity: 0.6 }), { pos: [0, -0.2, -0.1], rot: [Math.PI - 0.4, 0, 0] }); tail.push({ t, ph: i * 0.8 }); }
  // Torso demoníaco sobre el lomo
  const torso = group(horse, [0, 0.46, -0.24]);
  add(torso, GEO.cyl(0.3, 0.38, 1.05, 12), hideL, { pos: [0, 0.6, 0], cast: true });
  add(torso, GEO.cyl(0.26, 0.34, 0.24, 12), hide, { pos: [0, 0.06, 0] });
  add(torso, GEO.sphere(0.44, 16, 12), hide, { pos: [0, 1.02, 0.02], scale: [1.22, 0.8, 0.82], cast: true });
  add(torso, GEO.octa(0.16), glow, { pos: [0, 0.9, 0.36], scale: [1, 1.4, 0.4] });
  add(torso, GEO.torus(0.22, 0.045, 6, 20), bone, { pos: [0, 0.9, 0.34], scale: [1, 1.4, 0.5] });
  for (let i = 0; i < 3; i++) add(torso, GEO.box(0.32 - i * 0.03, 0.05, 0.06), bone, { pos: [0, 0.56 - i * 0.15, 0.33 - i * 0.02] });
  // Cabeza demoníaca con cuernos
  const head = group(torso, [0, 1.56, 0.06]);
  add(head, GEO.sphere(0.27, 16, 12), hideL, { scale: [0.92, 1.08, 0.96], cast: true });
  add(head, GEO.box(0.26, 0.2, 0.2), hide, { pos: [0, -0.1, 0.16] });
  add(head, GEO.box(0.34, 0.06, 0.06), glow, { pos: [0, 0.04, 0.24] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.055, 10, 8), glow, { pos: [sx * 0.12, 0.05, 0.22] });
    const c1g = group(head, [sx * 0.2, 0.2, 0], [0, 0, sx * -0.55]);
    add(c1g, GEO.cyl(0.05, 0.09, 0.46, 7), bone, { pos: [0, 0.23, 0], cast: true });
    const c2g = group(c1g, [0, 0.46, 0], [0, 0, sx * 0.6]);
    add(c2g, GEO.cone(0.05, 0.46, 6), bone, { pos: [0, 0.2, 0] });
    for (let k = 0; k < 3; k++) add(c1g, GEO.cone(0.035, 0.16, 4), glowMat(c2, 0.8), { pos: [sx * 0.07, 0.18 + k * 0.12, 0], rot: [0, 0, sx * -0.7] });
    add(head, GEO.cone(0.14, 0.36, 5), hideL, { pos: [sx * 0.27, -0.02, 0], rot: [0, 0, sx * -1.25], scale: [1, 1, 0.5] });
  }
  for (let i = 0; i < 4; i++) add(head, GEO.sphere(0.1, 8, 6), mane, { pos: [0, 0.38 - i * 0.07, -0.16 - i * 0.06], scale: [1.1, 0.9, 1.2] });
  // Brazos largos con garras
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 0.52, 1.02, 0.02], [-0.35, 0, sx * -0.55]);
    add(arm, GEO.capsule(0.14, 0.56, 4, 10), hideL, { pos: [0, -0.34, 0], cast: true });
    add(arm, GEO.sphere(0.17, 12, 8), hide, { pos: [0, -0.68, 0.08] });
    add(arm, GEO.capsule(0.12, 0.62, 4, 10), hide, { pos: [0, -1.02, 0.26], rot: [0.55, 0, 0], cast: true });
    add(arm, GEO.sphere(0.17, 12, 9), hideL, { pos: [0, -1.36, 0.5], scale: [1, 0.8, 1.2] });
    for (let f = -1; f <= 1; f++) add(arm, GEO.cone(0.065, 0.44, 5), glow, { pos: [f * 0.11, -1.48, 0.62], rot: [2.1, 0, f * 0.25] });
    add(arm, GEO.cone(0.07, 0.3, 5), bone, { pos: [sx * 0.08, -0.68, 0.02], rot: [0, 0, sx * -1.0] });
    arms.push({ arm, sx });
  }
  for (let i = 0; i < 6; i++) orbiter(rig, i % 2 ? c2 : c1, 1.7 + (i % 3) * 0.28, 1.1 + i * 0.42, (i % 2 ? -1 : 1) * (0.9 + i * 0.13), 0.08, i * 1.1);
  const gl = glowSprite(c2, 4.6, 0.24); gl.position.set(0, 2.1, 0.3); body.add(gl);
  rig.parts.horse = horse; rig.parts.legs = legs; rig.parts.torso = torso; rig.parts.head = head; rig.parts.arms = arms; rig.parts.flames = flames; rig.parts.tail = tail; rig.parts.hhead = hhead; rig.parts.neck = neck;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.045, bobSpd: 2.4, sway: 0.02 });
    torso.rotation.y = Math.sin(t * 0.7) * 0.13; head.rotation.y = Math.sin(t * 1.0) * 0.22; head.rotation.x = Math.sin(t * 1.5) * 0.06;
    neck.rotation.x = -0.62 + Math.sin(t * 1.6) * 0.07; hhead.rotation.x = 0.72 + Math.sin(t * 1.9 + 0.7) * 0.1; hhead.rotation.z = Math.sin(t * 0.9) * 0.08;
    flames.forEach(f => { f.fg.scale.set(1 + Math.sin(t * 8 + f.ph) * 0.15, 0.9 + Math.sin(t * 10 + f.ph) * 0.25, 1); f.fg.rotation.z = Math.sin(t * 6 + f.ph) * 0.15; });
    tail.forEach(s => { s.t.rotation.x = 0.7 + Math.sin(t * 2 + s.ph) * 0.18; });
    legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 2.2 + i) * 0.09; });
    arms.forEach((a, i) => { a.arm.rotation.x = -0.35 + Math.sin(t * 1.2 + i * 2) * 0.1; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'charge') { body.rotation.x = 0.3 * b; body.position.z += b * 0.3; legs.forEach((l, i) => { l.rotation.x = Math.sin(p * 32 + i * 2) * 0.5 * b; }); arms.forEach(a => { a.arm.rotation.x = -1.4 * b; }); neck.rotation.x = -0.4 - 0.3 * b; }
      else if (pr.type === 'slam') { torso.rotation.x = 0.5 * b; arms.forEach(a => { a.arm.rotation.x = -2.3 * b; }); body.position.y += b * 0.3; neck.rotation.x = -0.9 * b; }
      else if (pr.type === 'rain' || pr.type === 'cast') { torso.rotation.x = -0.3 * b; arms.forEach(a => { a.arm.rotation.x = -2.6 * b; a.arm.rotation.z = a.sx * -0.9 * b; }); neck.rotation.x = -1.2 * b; hhead.rotation.x = 1.2 * b; }
      else if (pr.type === 'hurt') { torso.rotation.x = -0.3 * b; body.position.z = -b * 0.3; body.rotation.z = Math.sin(p * 44) * 0.05 * b; }
      flames.forEach(f => f.fg.scale.multiplyScalar(1 + b * 0.5));
    } else { body.rotation.x *= 0.88; body.rotation.z *= 0.85; body.position.z *= 0.86; torso.rotation.x *= 0.86; arms.forEach(a => { a.arm.rotation.x = -0.35 + (a.arm.rotation.x + 0.35) * 0.86; a.arm.rotation.z = (a.sx * -0.55) + (a.arm.rotation.z - a.sx * -0.55) * 0.86; }); head.rotation.x *= 0.88; neck.rotation.x = -0.62 + (neck.rotation.x + 0.62) * 0.86; hhead.rotation.x = 0.72 + (hhead.rotation.x - 0.72) * 0.86; }
  });
}

// 18. SOLNOL — devorador de eclipses
export function buildSolnol() {
  const B = mb('Solnol', ['#ff7a2f', '#7a3cff', '#0c0714'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const voidM = mat('#08040e', { roughness: 0.35, metalness: 0.6, emissive: '#000000' });
  const fireA = mat(c1, { emissive: c1, emissiveIntensity: 2.0, roughness: 0.35 });
  const fireB = mat(c2, { emissive: c2, emissiveIntensity: 1.9, roughness: 0.35 });
  const glowO = glowMat(c1, 0.75), glowP = glowMat(c2, 0.7);
  const disc = group(body, [0, 2.25, 0]);
  // Disco negro central con relieve
  add(disc, GEO.sphere(0.85, 26, 18), voidM, { scale: [1, 1, 0.62], cast: true });
  add(disc, GEO.torus(0.86, 0.06, 10, 70), fireA, { pos: [0, 0, 0.1] });
  add(disc, GEO.torus(0.94, 0.03, 8, 70), glowO, { pos: [0, 0, 0.14] });
  // Corona solar: anillos y llamaradas radiales
  const corona = group(disc, [0, 0, -0.05]);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU, len = 0.5 + (i % 3) * 0.24 + (i % 2) * 0.18;
    const fl = group(corona, [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0], [0, 0, a - Math.PI / 2]);
    add(fl, GEO.cone(0.17, len, 6), i % 2 ? fireA : fireB, { pos: [0, len * 0.42, 0], scale: [1, 1, 0.55] });
    add(fl, GEO.cone(0.08, len * 0.7, 5), i % 2 ? fireB : glowO, { pos: [0, len * 0.34, 0.02], scale: [1, 1, 0.6] });
  }
  add(disc, GEO.torus(1.38, 0.035, 6, 72), glowP, { pos: [0, 0, -0.1] });
  add(disc, GEO.torus(1.62, 0.02, 6, 72), glowO, { pos: [0, 0, -0.14] });
  // Ojo-singularidad
  add(disc, GEO.sphere(0.2, 16, 12), mat('#fff3c4', { emissive: '#ffcf6b', emissiveIntensity: 2.8, roughness: 0.2 }), { pos: [0, 0, 0.5], scale: [1.7, 0.55, 0.35] });
  add(disc, GEO.sphere(0.085, 12, 10), mat('#1a0410', { roughness: 0.2 }), { pos: [0, 0, 0.62], scale: [1.1, 1.6, 0.4] });
  add(disc, GEO.sphere(0.3, 16, 10), glowMat(c1, 0.25), { pos: [0, 0, 0.54], scale: [1.8, 0.8, 0.4] });
  // Tentáculos de eclipse
  const arms = [];
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
    const arm = group(disc, [sx * 0.62, -0.55 + k * 0.22, -0.05], [0, 0, sx * (0.45 - k * 0.2)]);
    add(arm, GEO.capsule(0.11, 0.5, 4, 8), voidM, { pos: [sx * 0.16, -0.3, 0], rot: [0, 0, sx * 0.25], cast: true });
    add(arm, GEO.capsule(0.085, 0.5, 4, 8), mat('#241038', { roughness: 0.5, emissive: '#3a1660', emissiveIntensity: 0.5 }), { pos: [sx * 0.36, -0.86, 0.08], rot: [0.3, 0, sx * -0.45], cast: true });
    add(arm, GEO.cone(0.1, 0.38, 5), fireB, { pos: [sx * 0.5, -1.3, 0.14], rot: [0.3, 0, sx * 2.7] });
    add(arm, GEO.sphere(0.09, 8, 6), glowO, { pos: [sx * 0.58, -1.46, 0.16] });
    arms.push({ arm, sx, k });
  }
  // Fragmentos rocosos ardiendo
  const rocks = [];
  for (let i = 0; i < 7; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.dodeca(0.14 + (i % 3) * 0.05, 0), mat('#1c0f24', { roughness: 0.9, flatShading: true }), { cast: true });
    add(g, GEO.sphere(0.2 + (i % 3) * 0.04, 8, 6), glowMat(i % 2 ? c1 : c2, 0.3), {});
    rig.orbiters.push({ obj: g, r: 1.35 + (i % 3) * 0.3, h: 2.25 + Math.sin(i * 1.7) * 1.15, speed: (i % 2 ? -1 : 1) * (0.7 + i * 0.12), phase: i * 0.9, spin: 1.5 });
    rocks.push(g);
  }
  // Anillo de acreción
  const acc = group(body, [0, 0.3, 0], [0.18, 0, 0.12]);
  acc.add(new THREE.Mesh(GEO.torus(1.55, 0.07, 8, 72), mat(c1, { roughness: 0.4, metalness: 0.3, emissive: c1, emissiveIntensity: 1.4, transparent: true, opacity: 0.85 })));
  acc.add(new THREE.Mesh(GEO.torus(1.78, 0.035, 6, 72), glowP));
  acc.scale.set(1, 1, 0.55);
  const gl = glowSprite(c1, 5.4, 0.32); gl.position.set(0, 2.25, 0); body.add(gl);
  const gl2 = glowSprite(c2, 4.4, 0.34); gl2.position.set(0, 2.25, -0.2); body.add(gl2);
  rig.parts.disc = disc; rig.parts.corona = corona; rig.parts.arms = arms; rig.parts.acc = acc;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.1, sway: 0.012 });
    disc.rotation.y = Math.sin(t * 0.5) * 0.14; disc.rotation.x = Math.sin(t * 0.7) * 0.06;
    corona.rotation.z = t * 0.22;
    acc.rotation.y = t * 0.5; acc.rotation.z = Math.sin(t * 0.6) * 0.08;
    arms.forEach((a, i) => { a.arm.rotation.x = Math.sin(t * 1.3 + i * 1.2) * 0.14; a.arm.rotation.z = a.sx * (0.45 - a.k * 0.1) + Math.sin(t * 1.1 + i) * 0.1; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'spiral') { corona.rotation.z += p * 16; acc.rotation.y += p * 12; disc.scale.setScalar(1 + b * 0.12); }
      else if (pr.type === 'rain' || pr.type === 'cast') { disc.scale.setScalar(1 + b * 0.2); arms.forEach(a => { a.arm.rotation.x = -1.5 * b; a.arm.rotation.z = a.sx * (0.45 + b * 0.8); }); corona.rotation.z += p * 6; }
      else if (pr.type === 'volley') { disc.scale.setScalar(1 + b * 0.15); arms.forEach(a => { a.arm.rotation.x = -1.9 * b; }); }
      else if (pr.type === 'hurt') { body.position.z = -b * 0.3; disc.rotation.z = Math.sin(p * 40) * 0.12 * b; }
    } else { body.position.z *= 0.86; disc.rotation.z *= 0.86; disc.scale.setScalar(1); arms.forEach(a => { a.arm.rotation.x *= 0.88; a.arm.rotation.z = a.sx * (0.45 - a.k * 0.1) + (a.arm.rotation.z - a.sx * (0.45 - a.k * 0.1)) * 0.88; }); }
  });
}
