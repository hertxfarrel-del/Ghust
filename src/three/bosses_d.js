// Jefes 19-21: Posteaspo, Hexider, Maik y Podion.
import { THREE, GEO, TAU, add, group, mat, glowMat, glowSprite, orb, mb, mFinish, bossTick, orbiter, mixHex } from './bosses_core.js';

// 19. POSTEASPO — ballena del vacío
export function buildPosteaspo() {
  const B = mb('Posteaspo', ['#3557ff', '#ff6fe0', '#060a2c'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const skin = mat('#1c2f9a', { roughness: 0.42, metalness: 0.35, emissive: '#0c1450', emissiveIntensity: 0.45 });
  const skinL = mat('#2f4ad0', { roughness: 0.45, metalness: 0.3, emissive: c1, emissiveIntensity: 0.25 });
  const belly = mat('#8fa6ff', { roughness: 0.5, metalness: 0.2, emissive: '#33479a', emissiveIntensity: 0.3 });
  const starM = mat('#fff3c4', { emissive: '#ffe9a8', emissiveIntensity: 2.6, roughness: 0.2 });
  const pink = mat(c2, { emissive: c2, emissiveIntensity: 2.2, roughness: 0.3 });
  const glowB = glowMat(c2, 0.55);
  // Cuerpo masivo de ballena (eje Z)
  const whale = group(body, [0, 2.1, 0]);
  add(whale, GEO.sphere(1.05, 26, 18), skin, { scale: [0.92, 0.88, 1.72], cast: true });
  add(whale, GEO.sphere(0.92, 22, 14), skinL, { pos: [0, 0.22, 0.12], scale: [0.82, 0.6, 1.55] });
  add(whale, GEO.sphere(0.95, 22, 14), belly, { pos: [0, -0.3, 0.18], scale: [0.86, 0.62, 1.62] });
  // Surcos ventrales
  for (let i = -2; i <= 2; i++) add(whale, GEO.torus(0.9, 0.025, 5, 40, Math.PI * 1.05), mat('#3c55c8', { roughness: 0.6, metalness: 0.3 }), { pos: [i * 0.26, -0.34 + Math.abs(i) * 0.05, 0.16], rot: [Math.PI / 2 + 0.05, 0, Math.PI * 1.02 - 0.05], scale: [0.62, 1.7, 1] });
  // Cabeza / frente abultada
  add(whale, GEO.sphere(0.7, 20, 14), skin, { pos: [0, 0.14, 1.25], scale: [0.95, 0.75, 0.85] });
  add(whale, GEO.sphere(0.6, 16, 12), belly, { pos: [0, -0.2, 1.28], scale: [0.9, 0.5, 0.8] });
  // Ojos y boca
  for (const sx of [-1, 1]) {
    add(whale, GEO.sphere(0.13, 12, 10), mat('#040614', { roughness: 0.15, metalness: 0.4 }), { pos: [sx * 0.66, -0.02, 1.22], scale: [0.6, 1, 1] });
    add(whale, GEO.sphere(0.06, 10, 8), pink, { pos: [sx * 0.7, 0, 1.3], scale: [0.5, 1, 1] });
    add(whale, GEO.sphere(0.04, 8, 6), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 2.4 }), { pos: [sx * 0.72, 0.03, 1.36] });
    add(whale, GEO.sphere(0.07, 10, 8), starM, { pos: [sx * 0.5, 0.22, 1.48] });
  }
  const mouth = add(whale, GEO.torus(0.5, 0.045, 6, 36, Math.PI), mat('#1a0a3a', { roughness: 0.5 }), { pos: [0, -0.2, 1.6], rot: [0, Math.PI / 2, Math.PI], scale: [0.85, 1.4, 1] });
  for (let i = 0; i < 6; i++) { const a = Math.PI + 0.3 + i * 0.5; add(whale, GEO.cone(0.035, 0.26, 4), mat('#e8e0ff', { roughness: 0.4 }), { pos: [Math.cos(a) * 0.48, -0.24 + Math.sin(a) * 0.42, 1.6], rot: [0, 0, a] }); }
  // Aletas laterales
  const fins = [];
  for (const sx of [-1, 1]) {
    const fin = group(whale, [sx * 0.86, -0.32, 0.5], [0, 0, sx * -0.35]);
    add(fin, GEO.sphere(0.5, 16, 10), skin, { pos: [sx * 0.62, -0.12, -0.18], rot: [0.25, sx * 0.35, sx * 0.22], scale: [1.45, 0.16, 0.62], cast: true });
    add(fin, GEO.sphere(0.34, 12, 8), skinL, { pos: [sx * 0.84, -0.18, -0.34], rot: [0.25, sx * 0.35, sx * 0.22], scale: [1.3, 0.14, 0.5] });
    for (let k = 0; k < 3; k++) add(fin, GEO.sphere(0.055, 8, 6), starM, { pos: [sx * (0.45 + k * 0.3), -0.05 - k * 0.05, -0.12 - k * 0.1] });
    fins.push({ fin, sx });
  }
  // Cola con aleta caudal
  const tail = group(whale, [0, 0, -1.55]);
  add(tail, GEO.capsule(0.42, 0.6, 4, 12), skin, { pos: [0, 0.06, -0.3], rot: [Math.PI / 2, 0, 0], scale: [0.86, 1, 0.8], cast: true });
  const flukes = group(tail, [0, 0.1, -0.86]);
  for (const sx of [-1, 1]) {
    add(flukes, GEO.sphere(0.55, 16, 10), skin, { pos: [sx * 0.62, 0.05, -0.2], rot: [0.15, sx * 0.35, sx * -0.45], scale: [1.55, 0.14, 0.78], cast: true });
    add(flukes, GEO.sphere(0.36, 12, 8), skinL, { pos: [sx * 0.8, 0.02, -0.34], rot: [0.15, sx * 0.35, sx * -0.45], scale: [1.3, 0.12, 0.6] });
    add(flukes, GEO.sphere(0.07, 8, 6), pink, { pos: [sx * 0.95, 0.12, -0.5] });
  }
  add(flukes, GEO.sphere(0.4, 14, 10), skin, { pos: [0, 0.08, -0.16], scale: [0.6, 0.15, 0.9] });
  // Estrellas y constelaciones incrustadas
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, zz = -1.2 + (i % 7) * 0.36, yy = 0.35 + Math.sin(i * 1.7) * 0.3, xx = Math.cos(a) * 0.62;
    add(whale, GEO.octa(0.06 + (i % 3) * 0.02), i % 4 === 0 ? pink : starM, { pos: [xx, yy, zz] });
  }
  // Anillos de constelación / burbujas cósmicas
  const rings = [];
  for (let i = 0; i < 2; i++) {
    const rg = group(whale, [0, 0.2, 0.1], [0.4 + i * 0.5, i * 0.7, 0.2]);
    rg.add(new THREE.Mesh(GEO.torus(1.75 + i * 0.3, 0.022, 6, 72), glowMat(i ? c2 : c1, 0.5)));
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; add(rg, GEO.octa(0.07), i ? pink : starM, { pos: [Math.cos(a) * (1.75 + i * 0.3), Math.sin(a) * (1.75 + i * 0.3), 0] }); }
    rings.push(rg);
  }
  for (let i = 0; i < 7; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.ico(0.07 + (i % 3) * 0.03, 1), i % 2 ? starM : pink, {});
    add(g, GEO.sphere(0.2, 10, 8), glowMat(i % 2 ? c2 : '#ffe9a8', 0.22), {});
    rig.orbiters.push({ obj: g, r: 1.6 + (i % 3) * 0.32, h: 0.9 + i * 0.42, speed: (i % 2 ? -1 : 1) * (0.6 + i * 0.1), phase: i * 0.95, spin: 1.6 });
  }
  const gl = glowSprite(c1, 5.4, 0.26); gl.position.set(0, 2.2, 0); body.add(gl);
  const gl2 = glowSprite(c2, 4.0, 0.26); gl2.position.set(0, 1.9, 1.4); body.add(gl2);
  rig.parts.whale = whale; rig.parts.fins = fins; rig.parts.tail = tail; rig.parts.flukes = flukes; rig.parts.rings = rings; rig.parts.mouth = mouth; rig.parts.gl2 = gl2;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.05, float: 0.12, sway: 0.025 });
    whale.rotation.y = Math.sin(t * 0.45) * 0.16; whale.rotation.x = Math.sin(t * 0.7) * 0.05;
    tail.rotation.y = Math.sin(t * 1.3) * 0.3; tail.rotation.x = Math.sin(t * 1.1) * 0.12; flukes.rotation.x = Math.sin(t * 1.6 + 0.6) * 0.22;
    fins.forEach((f, i) => { f.fin.rotation.z = f.sx * -0.35 + Math.sin(t * 1.2 + i * 2.2) * 0.18; f.fin.rotation.x = Math.sin(t * 1.0 + i) * 0.1; });
    rings.forEach((rg, i) => { rg.rotation.z = t * (0.3 + i * 0.25) * (i ? -1 : 1); rg.rotation.y = i * 0.7 + Math.sin(t * 0.4) * 0.2; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'rain' || pr.type === 'cast') { whale.rotation.x = -0.28 * b; flukes.rotation.x = -0.5 * b; fins.forEach(f => { f.fin.rotation.z = f.sx * (-0.35 - b * 0.5); }); rings.forEach((rg, i) => rg.scale.setScalar(1 + b * 0.25)); tail.rotation.x = -0.3 * b; }
      else if (pr.type === 'spiral') { whale.rotation.y = p * TAU * 1.2; rings.forEach((rg, i) => { rg.rotation.z += p * (i ? -10 : 10); }); tail.rotation.y = Math.sin(p * 24) * 0.6; }
      else if (pr.type === 'charge') { whale.rotation.x = 0.32 * b; tail.rotation.x = 0.35 * b; fins.forEach(f => { f.fin.rotation.x = 0.5 * b; }); }
      else if (pr.type === 'volley') { mouth.scale.set(1 + b * 0.18, 1.4 + b * 0.5, 1); whale.rotation.x = -0.14 * b; }
      else if (pr.type === 'hurt') { body.rotation.z = Math.sin(p * 36) * 0.08 * b; body.position.z = -b * 0.3; whale.rotation.z = 0.2 * b; }
    } else { whale.rotation.x *= 0.88; whale.rotation.y *= 0.9; whale.rotation.z *= 0.85; body.rotation.z *= 0.85; body.position.z *= 0.86; tail.rotation.x *= 0.86; flukes.rotation.x *= 0.86; rings.forEach(rg => rg.scale.setScalar(1)); mouth.scale.set(1, 1.4, 1); }
  });
}

// 20. HEXIDER — archimaga de las siete tormentas
export function buildHexider() {
  const B = mb('Hexider', ['#a55cff', '#72ff9c', '#1c0d38'], 3.9);
  const { body, rig, c1, c2, c3 } = B;
  const robe = mat('#3a1a6e', { roughness: 0.68, side: THREE.DoubleSide, emissive: '#1c0a3a', emissiveIntensity: 0.4 });
  const robeL = mat('#7040c8', { roughness: 0.6, side: THREE.DoubleSide });
  const gold = mat('#e8c877', { roughness: 0.28, metalness: 0.86 });
  const skin = mat('#d8b8e8', { roughness: 0.6 });
  const crystal = mat(c2, { roughness: 0.15, metalness: 0.35, emissive: c2, emissiveIntensity: 1.8, transparent: true, opacity: 0.9 });
  const glowP = mat(c1, { emissive: c1, emissiveIntensity: 2.3, roughness: 0.25 });
  // Túnica larga con cola de maga
  add(body, GEO.cone(0.36, 2.5, 14, 1), robe, { pos: [0, 1.28, 0], cast: true });
  add(body, GEO.cone(0.26, 2.2, 12, 1), robeL, { pos: [0, 1.32, 0.1], rot: [-0.08, 0, 0], scale: [1, 1, 0.62] });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; add(body, GEO.cone(0.14, 0.6 + (i % 2) * 0.25, 5), i % 2 ? robeL : robe, { pos: [Math.cos(a) * 0.42, 0.3, Math.sin(a) * 0.42], rot: [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55], scale: [1, 1, 0.45] }); }
  for (let i = 0; i < 5; i++) add(body, GEO.torus(0.2 - i * 0.025, 0.03, 5, 22), gold, { pos: [0, 0.5 + i * 0.42, 0], rot: [Math.PI / 2, 0, 0] });
  // Torso
  const torso = group(body, [0, 2.42, 0]);
  add(torso, GEO.cyl(0.26, 0.36, 0.72, 12), robe, { cast: true });
  add(torso, GEO.sphere(0.3, 16, 12), robeL, { pos: [0, 0.28, 0.04], scale: [1.18, 0.72, 0.82], cast: true });
  add(torso, GEO.torus(0.3, 0.05, 6, 22), gold, { pos: [0, -0.24, 0], rot: [Math.PI / 2, 0, 0] });
  add(torso, GEO.octa(0.1), crystal, { pos: [0, 0.26, 0.32], scale: [1, 1.3, 0.5] });
  // Cabeza y capucha
  const head = group(torso, [0, 0.75, 0.04]);
  add(head, GEO.sphere(0.24, 16, 12), skin, { scale: [0.9, 1.1, 0.95], cast: true });
  add(head, GEO.cone(0.36, 1.05, 10), robe, { pos: [0, 0.52, -0.06], rot: [-0.22, 0, 0], cast: true });
  add(head, GEO.torus(0.38, 0.08, 8, 26), robeL, { pos: [0, 0.08, -0.04], rot: [Math.PI / 2 - 0.22, 0, 0] });
  add(head, GEO.torus(1.0, 0.15, 8, 26, Math.PI * 1.35), robeL, { pos: [0, 0.6, -0.4], rot: [Math.PI / 2 + 0.35, 0, Math.PI * 0.82], scale: [1, 1, 0.5] });
  // Ojos luminosos y marca mágica
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.05, 10, 8), mat(c2, { emissive: c2, emissiveIntensity: 2.6, roughness: 0.2 }), { pos: [sx * 0.09, 0.03, 0.22], scale: [1.3, 0.65, 0.5] });
    add(head, GEO.box(0.11, 0.025, 0.04), mat('#2a1240'), { pos: [sx * 0.09, 0.09, 0.23], rot: [0, 0, sx * -0.3] });
    add(head, GEO.torus(0.05, 0.014, 5, 14), gold, { pos: [sx * 0.24, -0.08, 0.02] });
  }
  add(head, GEO.octa(0.035), glowP, { pos: [0, 0.12, 0.235], scale: [0.7, 1.5, 0.5] });
  add(head, GEO.box(0.1, 0.025, 0.04), mat('#6a1a7a'), { pos: [0, -0.1, 0.23] });
  // Corona de cristales
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; add(head, GEO.octa(0.07 + (i === 2 ? 0.04 : 0), 0), crystal, { pos: [Math.sin(a) * 0.3, 0.36 + Math.cos(a) * 0.1, 0.1], rot: [0, 0, -a], scale: [0.6, 1.7, 0.6] }); }
  // Brazos y bastón
  const armR = group(torso, [-0.42, 0.3, 0.02]);
  add(armR, GEO.capsule(0.08, 0.36, 4, 8), robeL, { pos: [-0.18, -0.2, 0.08], rot: [0.4, 0, 0.55], cast: true });
  add(armR, GEO.capsule(0.075, 0.36, 4, 8), robe, { pos: [-0.34, -0.5, 0.36], rot: [1.15, 0, 0.1], cast: true });
  add(armR, GEO.sphere(0.085, 10, 8), skin, { pos: [-0.38, -0.74, 0.58] });
  const staff = group(armR, [-0.38, -0.74, 0.6], [0.06, 0, 0.05]);
  add(staff, GEO.cyl(0.035, 0.045, 2.3, 8), mat('#3a2440', { roughness: 0.7 }), { pos: [0, 0.5, 0], cast: true });
  add(staff, GEO.torus(0.24, 0.045, 7, 24, Math.PI * 1.45), gold, { pos: [0, 1.8, 0], rot: [0, 0, Math.PI * 0.78] });
  add(staff, GEO.octa(0.17), crystal, { pos: [0, 1.82, 0], scale: [0.8, 1.5, 0.8] });
  const staffGlow = glowSprite(c2, 2.6, 0.6); staffGlow.position.set(0, 1.82, 0); staff.add(staffGlow);
  // Diestro abierto
  const armL = group(torso, [0.42, 0.3, 0.02]);
  add(armL, GEO.capsule(0.08, 0.36, 4, 8), robeL, { pos: [0.2, -0.16, 0.1], rot: [0.6, 0, -0.7], cast: true });
  add(armL, GEO.capsule(0.075, 0.34, 4, 8), robe, { pos: [0.46, -0.42, 0.36], rot: [1.25, 0, -0.15], cast: true });
  add(armL, GEO.sphere(0.085, 10, 8), skin, { pos: [0.52, -0.64, 0.62] });
  for (let k = -1; k <= 1; k++) add(armL, GEO.capsule(0.025, 0.16, 3, 6), skin, { pos: [0.52 + k * 0.06, -0.6, 0.74], rot: [1.0, 0, k * 0.35] });
  // Grimorio flotante con páginas
  const book = group(torso, [0.86, 0.18, 0.6], [-0.2, -0.3, 0.15]);
  add(book, GEO.box(0.46, 0.6, 0.09), mat('#2a1240', { roughness: 0.6 }), { rot: [0, 0, 0], cast: true });
  add(book, GEO.box(0.38, 0.52, 0.11), mat('#f0e6c8', { roughness: 0.7 }), { pos: [0, 0, 0.01] });
  add(book, GEO.box(0.47, 0.08, 0.1), gold, { pos: [0, 0.32, 0] });
  add(book, GEO.octa(0.11), glowP, { pos: [0, 0.1, 0.08], scale: [1, 1.3, 0.4] });
  add(book, GEO.torus(0.13, 0.025, 5, 18), gold, { pos: [0, 0.1, 0.07] });
  for (let i = 0; i < 3; i++) add(book, GEO.box(0.24, 0.03, 0.02), mat('#7a4a9a'), { pos: [0, -0.12 - i * 0.08, 0.075] });
  // Siete orbes de tormenta
  const storms = [];
  for (let i = 0; i < 7; i++) {
    const g = group(body, [0, 0, 0]);
    const col = ['#ff5f7a', '#ffa94d', '#ffe66b', '#72ff9c', '#55e0ff', '#7a7aff', '#d07aff'][i];
    const o = orb(col, '#ffffff', 0.17, 1.5);
    g.add(o);
    g.add(new THREE.Mesh(GEO.torus(0.32, 0.028, 5, 24), glowMat(col, 0.65)));
    g.children[1].rotation.x = 1.1; g.children[1].rotation.y = i * 0.5;
    rig.orbiters.push({ obj: g, r: 1.45 + (i % 2) * 0.35, h: 1.1 + i * 0.36, speed: (i % 2 ? -1 : 1) * (0.75 + i * 0.1), phase: i * 0.9, spin: 2.2 });
    storms.push({ g, o, col });
  }
  const gl = glowSprite(c1, 4.8, 0.26); gl.position.set(0, 2.4, 0.2); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.staff = staff; rig.parts.staffArm = armR; rig.parts.staffGlow = staffGlow; rig.parts.book = book; rig.parts.freeArm = armL; rig.parts.storms = storms;
  const headBaseY = head.position.y;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.08, sway: 0.022 });
    torso.rotation.y = Math.sin(t * 0.55) * 0.12; head.rotation.y = Math.sin(t * 0.8 + 0.4) * 0.2;
    book.rotation.y = -0.3 + Math.sin(t * 1.1) * 0.2; book.position.y = 0.18 + Math.sin(t * 1.6) * 0.06;
    staff.rotation.z = 0.05 + Math.sin(t * 0.9) * 0.03;
    for (const a of [armL]) { a.rotation.x = Math.sin(t * 1.2) * 0.06; }
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { armR.rotation.x = -1.2 * b; armL.rotation.x = -1.5 * b; armL.rotation.z = -0.4 * b; book.rotation.y = -0.3 - b * 0.5; staffGlow.scale.setScalar(2.6 + b * 2.2); storms.forEach(s => { s.o.scale.setScalar(1 + b * 0.9); }); }
      else if (pr.type === 'rain') { armR.rotation.x = -2.2 * b; armL.rotation.x = -2.4 * b; head.rotation.x = -0.45 * b; staff.rotation.x = -0.5 * b; book.position.y = 0.18 + b * 0.5; staffGlow.scale.setScalar(2.6 + b * 2.8); }
      else if (pr.type === 'spiral') { body.rotation.y = p * TAU * 2; body.rotation.y = 0; torso.rotation.y = p * TAU * 2; armL.rotation.z = 0.7 * b; armR.rotation.z = -0.5 * b; storms.forEach(s => { s.o.scale.setScalar(1 + b * 0.7); }); }
      else if (pr.type === 'slam') { staff.rotation.x = 0.6 * b; armR.rotation.x = -0.8 * b; body.position.y += b * 0.3; }
      else if (pr.type === 'hurt') { body.rotation.x = -0.24 * b; body.position.z = -b * 0.26; body.rotation.z = Math.sin(p * 42) * 0.05 * b; }
    } else { body.rotation.x *= 0.86; body.rotation.z *= 0.85; body.position.z *= 0.86; torso.rotation.x *= 0.86; torso.rotation.z *= 0.86; head.rotation.x *= 0.86; armR.rotation.x *= 0.86; armR.rotation.z *= 0.86; armL.rotation.x *= 0.86; armL.rotation.z *= 0.86; staff.rotation.x *= 0.86; staffGlow.scale.setScalar(2.6); book.position.y = 0.18 + (book.position.y - 0.18) * 0.86; storms.forEach(s => s.o.scale.setScalar(1)); }
  });
}

// 21. MAIK Y PODION — hadas gemelas del polen y el aguijón
export function buildMaikPodion() {
  const B = mb('MaikPodion', ['#ff72c8', '#a6ff6b', '#452061'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const pink = mat(c1, { roughness: 0.5, emissive: '#7a1a56', emissiveIntensity: 0.5 });
  const pinkL = mat('#ffb3e0', { roughness: 0.45, emissive: '#ff72c8', emissiveIntensity: 0.45 });
  const green = mat(c2, { roughness: 0.5, emissive: '#2e6a14', emissiveIntensity: 0.45 });
  const greenD = mat('#3a8a3a', { roughness: 0.55, emissive: '#144a1a', emissiveIntensity: 0.4 });
  const skin = mat('#ffe0cc', { roughness: 0.6 });
  const gold = mat('#ffe27a', { roughness: 0.3, metalness: 0.85 });
  const glowP = mat(c1, { emissive: c1, emissiveIntensity: 2.4, roughness: 0.25 });
  const glowG = mat(c2, { emissive: c2, emissiveIntensity: 2.4, roughness: 0.25 });
  const wingP = new THREE.MeshStandardMaterial({ color: '#ffd0f0', roughness: 0.2, transparent: true, opacity: 0.62, side: THREE.DoubleSide, emissive: '#ff72c8', emissiveIntensity: 0.5, depthWrite: false });
  const wingG = new THREE.MeshStandardMaterial({ color: '#d8ffb0', roughness: 0.2, transparent: true, opacity: 0.62, side: THREE.DoubleSide, emissive: '#a6ff6b', emissiveIntensity: 0.5, depthWrite: false });
  // Cuerpo central: capullo de luz que las une
  const heart = group(body, [0, 2.1, 0]);
  add(heart, GEO.ico(0.34, 1), glowMat('#ffffff', 0.75), {});
  add(heart, GEO.ico(0.46, 1), glowMat(c1, 0.25), {});
  const heartGlow = glowSprite('#fff0fa', 3.6, 0.5); heartGlow.position.set(0, 2.1, 0); body.add(heartGlow);
  // --- MAIK (hada de las flores) ---
  const maik = group(body, [-1.25, 2.2, 0.35]);
  add(maik, GEO.sphere(0.22, 16, 12), pink, { scale: [0.9, 1.2, 0.85], cast: true });
  add(maik, GEO.cone(0.32, 0.62, 12), pinkL, { pos: [0, -0.38, 0], rot: [Math.PI, 0, 0], scale: [1, 1, 0.9] });
  add(maik, GEO.torus(0.2, 0.045, 6, 20), green, { pos: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(maik, GEO.sphere(0.11, 8, 6), i % 2 ? glowP : pinkL, { pos: [Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.24], scale: [1, 0.4, 1], rot: [0, -a, 0] }); }
  const mHead = group(maik, [0, 0.42, 0.02]);
  add(mHead, GEO.sphere(0.24, 16, 12), skin, { scale: [0.94, 1.02, 0.94], cast: true });
  add(mHead, GEO.sphere(0.25, 14, 10), pinkL, { pos: [0, 0.1, -0.06], scale: [1.02, 0.8, 0.98] });
  add(mHead, GEO.sphere(0.15, 10, 8), pinkL, { pos: [0, -0.1, -0.24], scale: [1.1, 1.3, 0.7] });
  for (const sx of [-1, 1]) { add(mHead, GEO.sphere(0.04, 8, 6), mat('#3a1030'), { pos: [sx * 0.085, 0.02, 0.21] }); add(mHead, GEO.sphere(0.016, 6, 5), glowMat('#ffffff', 0.95), { pos: [sx * 0.075, 0.05, 0.24] }); add(mHead, GEO.sphere(0.035, 8, 6), mat('#ff8ab0'), { pos: [sx * 0.15, -0.06, 0.17], scale: [1, 0.6, 0.4] }); }
  add(mHead, GEO.torus(0.05, 0.016, 5, 12, Math.PI), mat('#b02a6a'), { pos: [0, -0.08, 0.215], rot: [0, 0, Math.PI] });
  // Flor en el pelo
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(mHead, GEO.sphere(0.06, 8, 6), mat('#fff3c4', { roughness: 0.4, emissive: '#ffe9a8', emissiveIntensity: 0.5 }), { pos: [0.19 + Math.cos(a) * 0.07, 0.2 + Math.sin(a) * 0.07, 0.04], scale: [1, 1, 0.4] }); }
  add(mHead, GEO.sphere(0.04, 8, 6), glowG, { pos: [0.19, 0.2, 0.07] });
  // Varita de polen
  const mArm = group(maik, [-0.2, 0.05, 0.05]);
  add(mArm, GEO.capsule(0.035, 0.2, 3, 6), skin, { pos: [-0.1, -0.06, 0.08], rot: [0.5, 0, 0.8] });
  const wand = group(mArm, [-0.2, -0.12, 0.16], [0.2, 0, 0.35]);
  add(wand, GEO.cyl(0.025, 0.03, 0.7, 7), gold, { pos: [0, 0.24, 0], rot: [0, 0, -0.2] });
  add(wand, GEO.sphere(0.1, 12, 8), glowP, { pos: [-0.08, 0.6, 0] });
  add(wand, GEO.torus(0.15, 0.022, 5, 20, Math.PI * 1.4), gold, { pos: [-0.08, 0.6, 0], rot: [0, 0, 0.8] });
  const mWings = [];
  for (const sx of [-1, 1]) {
    const up = group(maik, [sx * 0.1, 0.16, -0.12], [0, sx * 0.4, sx * 0.45]);
    add(up, GEO.sphere(0.34, 14, 8), wingP, { pos: [sx * 0.3, 0.22, 0], rot: [0.2, 0, sx * 0.45], scale: [1.35, 0.7, 0.08] });
    add(up, GEO.sphere(0.1, 8, 6), glowP, { pos: [sx * 0.44, 0.36, 0.02], scale: [1, 1, 0.2] });
    const lo = group(maik, [sx * 0.1, 0.02, -0.1], [0, sx * 0.4, sx * -0.3]);
    add(lo, GEO.sphere(0.24, 12, 8), wingP, { pos: [sx * 0.22, -0.12, 0], rot: [0.2, 0, sx * -0.4], scale: [1.2, 0.62, 0.08] });
    add(lo, GEO.sphere(0.06, 8, 6), glowP, { pos: [sx * 0.36, -0.24, 0.02], scale: [1, 1, 0.2] });
    mWings.push({ up, lo, sx });
  }
  // --- PODION (hada avispa) ---
  const podion = group(body, [1.25, 2.2, -0.35]);
  // Tórax y aguijón
  add(podion, GEO.sphere(0.24, 16, 12), greenD, { scale: [0.92, 1.1, 0.95], cast: true });
  add(podion, GEO.torus(0.19, 0.05, 6, 18), glowG, { pos: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] });
  const abdomen = group(podion, [0, -0.34, -0.08], [0.45, 0, 0]);
  for (let i = 0; i < 4; i++) add(abdomen, GEO.sphere(0.25 - i * 0.05, 14, 10), i % 2 ? mat('#2a5a1a', { roughness: 0.45, emissive: '#123a0a', emissiveIntensity: 0.4 }) : green, { pos: [0, -0.14 - i * 0.12, -0.06 - i * 0.08], scale: [1, 0.82, 1.12] });
  add(abdomen, GEO.cone(0.09, 0.55, 6), glowG, { pos: [0, -0.72, -0.4], rot: [2.3, 0, 0] });
  add(abdomen, GEO.sphere(0.07, 8, 6), mat('#efffcf', { emissive: '#c6ff80', emissiveIntensity: 2.2 }), { pos: [0, -0.96, -0.58] });
  const pHead = group(podion, [0, 0.4, 0.04]);
  add(pHead, GEO.sphere(0.23, 16, 12), green, { scale: [0.96, 1.0, 0.94], cast: true });
  for (const sx of [-1, 1]) {
    add(pHead, GEO.sphere(0.09, 12, 10), mat('#143a0e', { roughness: 0.15, metalness: 0.3 }), { pos: [sx * 0.11, 0.04, 0.16], scale: [1.05, 1.25, 0.8] });
    add(pHead, GEO.sphere(0.04, 8, 6), glowG, { pos: [sx * 0.12, 0.05, 0.23] });
    add(pHead, GEO.torus(0.08, 0.02, 5, 14, Math.PI), mat('#1f4a14'), { pos: [sx * 0.12, 0.16, 0.19], rot: [0.3, 0, sx * 0.2] });
    // antenas
    const an = group(pHead, [sx * 0.1, 0.18, 0.08], [0.5, 0, sx * -0.4]);
    add(an, GEO.capsule(0.022, 0.3, 3, 6), greenD, { pos: [0, 0.18, 0], cast: false });
    add(an, GEO.sphere(0.05, 8, 6), glowG, { pos: [0, 0.42, 0] });
  }
  add(pHead, GEO.sphere(0.18, 12, 10), mat('#d8ffb0', { roughness: 0.55 }), { pos: [0, 0.14, -0.08], scale: [1.1, 0.6, 1.2] });
  // Lanza de aguijón
  const spear = group(podion, [-0.26, 0.05, 0.08], [0.15, 0, 0.25]);
  add(spear, GEO.cyl(0.03, 0.035, 1.5, 7), greenD, { pos: [0, 0.45, 0] });
  add(spear, GEO.cone(0.09, 0.5, 6), glowG, { pos: [0, 1.42, 0] });
  add(spear, GEO.torus(0.1, 0.03, 5, 16), mat('#1f4a14'), { pos: [0, 1.14, 0], rot: [Math.PI / 2, 0, 0] });
  // Alas de insecto (4)
  const pWings = [];
  for (const sx of [-1, 1]) {
    const up = group(podion, [sx * 0.1, 0.22, -0.12], [0, sx * 0.5, sx * 0.5]);
    add(up, GEO.sphere(0.4, 14, 8), wingG, { pos: [sx * 0.36, 0.26, 0], rot: [0.1, 0, sx * 0.42], scale: [1.55, 0.5, 0.07] });
    add(up, GEO.sphere(0.09, 8, 6), glowG, { pos: [sx * 0.56, 0.44, 0.02], scale: [1.3, 0.5, 0.18] });
    const lo = group(podion, [sx * 0.1, 0.06, -0.1], [0, sx * 0.5, sx * -0.25]);
    add(lo, GEO.sphere(0.26, 12, 8), wingG, { pos: [sx * 0.26, -0.16, 0], rot: [0.1, 0, sx * -0.35], scale: [1.35, 0.46, 0.07] });
    pWings.push({ up, lo, sx });
  }
  // Orbitadores: polen y aguijones
  for (let i = 0; i < 6; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, i % 2 ? GEO.sphere(0.05, 8, 6) : GEO.cone(0.05, 0.22, 5), i % 2 ? glowP : glowG, { rot: [i, i * 0.6, 0] });
    add(g, GEO.sphere(0.16, 8, 6), glowMat(i % 2 ? c1 : c2, 0.2), {});
    rig.orbiters.push({ obj: g, r: 1.5 + (i % 3) * 0.3, h: 1.0 + i * 0.4, speed: (i % 2 ? -1 : 1) * (0.95 + i * 0.12), phase: i * 1.0, spin: 2 });
  }
  const mGlow = glowSprite(c1, 2.8, 0.45); mGlow.position.set(0, 0.2, 0); maik.add(mGlow);
  const pGlow = glowSprite(c2, 2.8, 0.45); pGlow.position.set(0, 0.2, 0); podion.add(pGlow);
  rig.parts.maik = maik; rig.parts.podion = podion; rig.parts.mWings = mWings; rig.parts.pWings = pWings; rig.parts.abdomen = abdomen; rig.parts.mArm = mArm; rig.parts.spear = spear; rig.parts.heart = heart; rig.parts.mHead = mHead; rig.parts.pHead = pHead; rig.parts.wand = wand;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.02, float: 0.06, sway: 0.0 });
    // Las gemelas orbitan alrededor del capullo
    maik.position.set(Math.cos(t * 0.8) * 1.25, 2.15 + Math.sin(t * 2.1) * 0.22, Math.sin(t * 0.8) * 0.75);
    podion.position.set(Math.cos(t * 0.8 + Math.PI) * 1.25, 2.05 + Math.sin(t * 2.3 + 1.4) * 0.22, Math.sin(t * 0.8 + Math.PI) * 0.75);
    const face = (g, cx, cz) => { g.rotation.y = Math.atan2(cx - g.position.x, cz - g.position.z); };
    face(maik, 0, 0); face(podion, 0, 0);
    heart.rotation.y = t * 1.1; heart.rotation.x = t * 0.7; heart.scale.setScalar(1 + Math.sin(t * 3) * 0.1);
    mWings.forEach(w => { w.up.rotation.z = w.sx * (0.45 + Math.sin(t * 16) * 0.42); w.lo.rotation.z = w.sx * (-0.3 - Math.sin(t * 16 + 0.6) * 0.38); });
    pWings.forEach(w => { w.up.rotation.z = w.sx * (0.5 + Math.sin(t * 22 + 1) * 0.45); w.lo.rotation.z = w.sx * (-0.25 - Math.sin(t * 22 + 1.6) * 0.4); });
    mHead.rotation.z = Math.sin(t * 1.8) * 0.12; pHead.rotation.z = Math.sin(t * 2.1 + 1) * 0.1;
    wand.rotation.z = 0.35 + Math.sin(t * 1.5) * 0.15; spear.rotation.x = 0.15 + Math.sin(t * 1.3) * 0.06;
    abdomen.rotation.x = 0.45 + Math.sin(t * 2.4) * 0.1;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'spiral' || pr.type === 'cast') { maik.position.x *= 1 + b * 0.25; maik.position.z *= 1 + b * 0.25; podion.position.x *= 1 + b * 0.25; podion.position.z *= 1 + b * 0.25; mWings.forEach(w => { w.up.rotation.z = w.sx * (0.45 + b * 0.9); }); wand.rotation.x = -0.8 * b; spear.rotation.x = -0.9 * b; heart.scale.setScalar(1 + b * 0.8); }
      else if (pr.type === 'volley' || pr.type === 'rain') { wand.rotation.x = -1.4 * b; spear.rotation.x = -1.6 * b; mArm.rotation.x = -1.1 * b; abdomen.rotation.x = 0.45 - b * 0.6; heart.scale.setScalar(1 + b * 0.5); }
      else if (pr.type === 'charge') { podion.rotation.x = 0.6 * b; spear.rotation.x = -0.3 * b; maik.rotation.z = -0.3 * b; heart.scale.setScalar(1 + b * 0.4); }
      else if (pr.type === 'hurt') { body.position.z = -b * 0.25; heart.scale.setScalar(1 - b * 0.25); maik.rotation.z = 0.4 * b; podion.rotation.z = -0.4 * b; }
    } else { body.position.z *= 0.86; mArm.rotation.x *= 0.86; spear.rotation.x = 0.15 + (spear.rotation.x - 0.15) * 0.86; wand.rotation.x *= 0.86; heart.scale.setScalar(1 + Math.sin(t * 3) * 0.1); maik.rotation.x *= 0.86; maik.rotation.z *= 0.86; podion.rotation.x *= 0.86; podion.rotation.z *= 0.86; }
  });
}

// 20b. AKANIDABI — búho del reloj eterno (autómata de relojería)
export function buildAkanidabi() {
  const B = mb('Akanidabi', ['#e8b04b', '#fff2b0', '#3a2a12'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const brass = mat('#c8923a', { roughness: 0.32, metalness: 0.88 });
  const brassL = mat('#f0cc78', { roughness: 0.25, metalness: 0.86, emissive: '#5a3c0e', emissiveIntensity: 0.3 });
  const bronze = mat('#5a3c1c', { roughness: 0.4, metalness: 0.82 });
  const cream = mat('#fff2cf', { roughness: 0.42, metalness: 0.25, emissive: '#6a5428', emissiveIntensity: 0.25 });
  const amber = mat('#ffb23e', { roughness: 0.2, metalness: 0.3, emissive: '#ff9a1e', emissiveIntensity: 2.2, transparent: true, opacity: 0.94 });
  const white = mat(c2, { emissive: c2, emissiveIntensity: 2.4, roughness: 0.2 });
  const dark = mat('#1c140a', { roughness: 0.5, metalness: 0.6 });
  // Cuerpo / caja de reloj
  const core = group(body, [0, 2.25, 0]);
  add(core, GEO.sphere(0.86, 22, 16), brass, { scale: [1.0, 1.08, 0.86], cast: true });
  add(core, GEO.sphere(0.74, 20, 14), cream, { pos: [0, -0.06, 0.26], scale: [1.0, 1.02, 0.62] });
  add(core, GEO.torus(0.8, 0.075, 8, 44), brassL, { pos: [0, 0, 0.34] });
  // Esfera de reloj en el pecho
  const dial = group(core, [0, -0.06, 0.72]);
  add(dial, GEO.cyl(0.4, 0.4, 0.06, 26), cream, { rot: [Math.PI / 2, 0, 0] });
  add(dial, GEO.torus(0.42, 0.045, 7, 34), brassL, {});
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(dial, GEO.box(0.035, i % 3 === 0 ? 0.1 : 0.06, 0.03), i % 3 === 0 ? dark : bronze, { pos: [Math.sin(a) * 0.32, Math.cos(a) * 0.32, 0.045], rot: [0, 0, -a] }); }
  const hourHand = group(dial, [0, 0, 0.06]); add(hourHand, GEO.box(0.055, 0.22, 0.035), dark, { pos: [0, 0.09, 0] });
  const minHand = group(dial, [0, 0, 0.085]); add(minHand, GEO.box(0.04, 0.32, 0.035), brass, { pos: [0, 0.14, 0] });
  add(dial, GEO.sphere(0.06, 10, 8), amber, { pos: [0, 0, 0.1] });
  // Cabeza de búho
  const head = group(body, [0, 3.12, 0.1]);
  add(head, GEO.sphere(0.56, 22, 16), brass, { scale: [1.16, 0.92, 0.92], cast: true });
  add(head, GEO.sphere(0.44, 18, 12), cream, { pos: [0, -0.06, 0.26], scale: [1.2, 0.9, 0.66] });
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eg = group(head, [sx * 0.28, 0.05, 0.46], [0, sx * -0.18, 0]);
    add(eg, GEO.torus(0.19, 0.055, 8, 28), brassL, {});
    add(eg, GEO.cyl(0.17, 0.17, 0.05, 22), amber, { rot: [Math.PI / 2, 0, 0] });
    add(eg, GEO.cyl(0.085, 0.085, 0.06, 18), dark, { pos: [0, 0, 0.04], rot: [Math.PI / 2, 0, 0] });
    add(eg, GEO.sphere(0.03, 8, 6), white, { pos: [sx * -0.035, 0.045, 0.09] });
    for (let k = 0; k < 5; k++) { const a = 0.45 + k * 0.56; add(eg, GEO.box(0.03, 0.14, 0.03), bronze, { pos: [Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.11], rot: [0, 0, -a] }); }
    eyes.push(eg);
    // Penachos de "cejas" y orejas
    add(head, GEO.sphere(0.2, 10, 6), brassL, { pos: [sx * 0.32, 0.34, 0.3], rot: [0.2, 0, sx * 0.75], scale: [1.2, 0.26, 0.5] });
    const tuft = group(head, [sx * 0.44, 0.34, -0.02], [0, 0, sx * -0.55]);
    add(tuft, GEO.cone(0.14, 0.56, 7), brass, { pos: [0, 0.2, 0], cast: true });
    add(tuft, GEO.cone(0.06, 0.3, 5), amber, { pos: [0, 0.36, 0.06] });
  }
  add(head, GEO.cone(0.12, 0.34, 4), brassL, { pos: [0, -0.14, 0.62], rot: [1.35, 0, 0], scale: [0.95, 1, 0.9] });
  add(head, GEO.sphere(0.07, 10, 8), amber, { pos: [0, -0.1, 0.72] });
  // Alas de relojería (placas metálicas en abanico)
  const wings = [];
  for (const sx of [-1, 1]) {
    const wg = group(core, [sx * 0.72, 0.15, -0.15], [0.1, sx * 0.4, sx * 0.55]);
    for (let k = 0; k < 7; k++) {
      const len = 1.95 - Math.abs(k - 2.2) * 0.2;
      const a = 0.1 + k * 0.21;
      add(wg, GEO.sphere(0.24, 10, 6), k % 3 === 0 ? brassL : (k % 2 ? brass : bronze), { pos: [sx * (0.25 + k * 0.16), 0.2 + k * 0.25, 0], rot: [0, sx * -0.2, sx * a], scale: [len, 0.3, 0.08], cast: true });
      add(wg, GEO.cyl(0.11, 0.11, 0.1, 12), k % 2 ? amber : cream, { pos: [sx * (0.25 + k * 0.16 + len * 0.42 * Math.cos(a)), 0.2 + k * 0.25 + len * 0.42 * Math.sin(a), 0.01], rot: [Math.PI / 2, 0, 0] });
      add(wg, GEO.torus(0.11, 0.03, 5, 16), brassL, { pos: [sx * (0.25 + k * 0.16 + len * 0.42 * Math.cos(a)), 0.2 + k * 0.25 + len * 0.42 * Math.sin(a), 0.04] });
    }
    add(wg, GEO.sphere(0.34, 14, 10), brass, { pos: [sx * 0.12, 0.38, 0.05], scale: [1.2, 0.8, 0.5] });
    wings.push({ wg, sx });
  }
  // Patas con garras y péndulo-cola
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = group(core, [sx * 0.3, -0.82, 0.12]);
    add(leg, GEO.capsule(0.1, 0.3, 4, 8), brass, { pos: [0, -0.18, 0.04], rot: [0.25, 0, 0], cast: true });
    add(leg, GEO.sphere(0.13, 10, 8), bronze, { pos: [0, -0.4, 0.06] });
    add(leg, GEO.box(0.3, 0.1, 0.34), brassL, { pos: [0, -0.5, 0.18] });
    for (let k = -1; k <= 1; k++) add(leg, GEO.cone(0.055, 0.3, 5), dark, { pos: [k * 0.1, -0.56, 0.38], rot: [1.9, 0, k * 0.3] });
    legs.push(leg);
  }
  const pendulum = group(core, [0, -0.62, -0.42], [0.3, 0, 0]);
  add(pendulum, GEO.cyl(0.035, 0.035, 1.0, 7), brassL, { pos: [0, -0.5, 0] });
  add(pendulum, GEO.cyl(0.24, 0.24, 0.07, 22), brass, { pos: [0, -1.05, 0], rot: [Math.PI / 2, 0, 0], cast: true });
  add(pendulum, GEO.cyl(0.16, 0.16, 0.09, 20), amber, { pos: [0, -1.05, 0], rot: [Math.PI / 2, 0, 0] });
  const pGlow = glowSprite(c1, 2.2, 0.5); pGlow.position.set(0, -1.05, 0); pendulum.add(pGlow);
  // Engranajes orbitando
  for (let i = 0; i < 6; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.torus(0.16 + (i % 2) * 0.05, 0.045, 6, 18), i % 2 ? brass : brassL, {});
    add(g, GEO.cyl(0.05, 0.05, 0.08, 8), bronze, { rot: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; add(g, GEO.box(0.07, 0.07, 0.07), brass, { pos: [Math.cos(a) * (0.2 + (i % 2) * 0.05), Math.sin(a) * (0.2 + (i % 2) * 0.05), 0], rot: [0, 0, a] }); }
    rig.orbiters.push({ obj: g, r: 1.55 + (i % 3) * 0.28, h: 1.15 + i * 0.4, speed: (i % 2 ? -1 : 1) * (0.8 + i * 0.11), phase: i * 1.0, spin: 0 });
    g.userData.spinAxis = 'z';
  }
  const gl = glowSprite(c1, 4.2, 0.24); gl.position.set(0, 2.4, 0.3); body.add(gl);
  rig.parts.core = core; rig.parts.head = head; rig.parts.eyes = eyes; rig.parts.wings = wings; rig.parts.legs = legs; rig.parts.pendulum = pendulum; rig.parts.hourHand = hourHand; rig.parts.minHand = minHand; rig.parts.pGlow = pGlow;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.07, sway: 0.02 });
    core.rotation.y = Math.sin(t * 0.5) * 0.1;
    head.rotation.y = Math.sin(t * 0.85 + 0.4) * 0.3; head.rotation.z = Math.sin(t * 1.1) * 0.08;
    eyes.forEach(e => { e.scale.setScalar(1 + Math.sin(t * 2.2 + (e.position.x > 0 ? 0 : 1)) * 0.04); });
    minHand.rotation.z = -t * 1.6; hourHand.rotation.z = -t * 0.16;
    pendulum.rotation.z = Math.sin(t * 2.0) * 0.32; pendulum.rotation.x = 0.3 + Math.sin(t * 1.0) * 0.06;
    wings.forEach((w, i) => { w.wg.rotation.z = w.sx * (0.55 + Math.sin(t * 1.6 + i * 0.5) * 0.12); w.wg.rotation.x = 0.1 + Math.sin(t * 1.2) * 0.06; });
    legs.forEach(l => { l.rotation.x = Math.sin(t * 1.4 + l.position.x) * 0.05; });
    for (const ob of rig.orbiters) { ob.obj.rotation.z = t * (1 + ob.r); }
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { wings.forEach(w => { w.wg.rotation.z = w.sx * (0.55 + b * 0.85); w.wg.rotation.x = -0.45 * b; }); head.rotation.x = -0.25 * b; core.rotation.x = -0.16 * b; eyes.forEach(e => e.scale.setScalar(1 + b * 0.25)); }
      else if (pr.type === 'rain' || pr.type === 'spiral') { core.position.y = 2.25 + b * 0.4; wings.forEach(w => { w.wg.rotation.z = w.sx * (0.55 + b * 0.6); w.wg.rotation.x = -0.6 * b; }); pendulum.rotation.x = 0.3 - 0.9 * b; head.rotation.x = 0.35 * b; }
      else if (pr.type === 'charge') { body.rotation.x = 0.38 * b; wings.forEach(w => { w.wg.rotation.x = 0.7 * b; w.wg.rotation.z = w.sx * (0.55 - 0.35 * b); }); pendulum.rotation.x = 0.3 + 0.7 * b; }
      else if (pr.type === 'hurt') { body.position.z = -b * 0.28; core.rotation.z = Math.sin(p * 44) * 0.1 * b; wings.forEach(w => { w.wg.rotation.z = w.sx * (0.55 + 0.5 * b); }); }
    } else { body.rotation.x *= 0.88; body.position.z *= 0.86; core.rotation.x *= 0.86; core.rotation.z *= 0.86; core.position.y = 2.25 + (core.position.y - 2.25) * 0.86; wings.forEach(w => { w.wg.rotation.x *= 0.86; }); head.rotation.x *= 0.88; pendulum.rotation.x = 0.3 + (pendulum.rotation.x - 0.3) * 0.86; }
  });
}
