// Jefes 10-14: Uku, Koilichi, Estomgher, Polmi, Gear T-999.
import { THREE, GEO, TAU, add, group, mat, glowMat, glowSprite, orb, mb, mFinish, bossTick, orbiter, mixHex } from './bosses_core.js';

// 10. UKU — tótem de los antepasados
export function buildUku() {
  const B = mb('Uku', ['#8f6bff', '#5fffe0', '#1c1233'], 3.9);
  const { body, rig, c1, c2 } = B;
  const wood = mat('#4a2f2a', { roughness: 0.85 }), woodD = mat('#2a191a', { roughness: 0.9 });
  const paintA = mat('#7a3a8a', { roughness: 0.62, emissive: '#3a1650', emissiveIntensity: 0.35 });
  const paintB = mat('#2a8a7a', { roughness: 0.62, emissive: '#0d4a40', emissiveIntensity: 0.35 });
  const bone = mat('#f0e6cf', { roughness: 0.6 });
  const glow = mat(c2, { emissive: c2, emissiveIntensity: 2.5, roughness: 0.3 });
  add(body, GEO.cyl(0.34, 0.44, 3.4, 10), wood, { pos: [0, 1.75, 0], cast: true });
  add(body, GEO.dodeca(0.62, 0), woodD, { pos: [0, 0.25, 0], scale: [1.3, 0.62, 1.15], cast: true });
  add(body, GEO.cyl(0.72, 0.85, 0.22, 10), mat('#22152e', { roughness: 0.85 }), { pos: [0, 0.55, 0] });
  const tiers = [[1.18, 0.46, paintA, bone, c2], [2.12, 0.45, paintB, glow, '#ffd166'], [3.04, 0.42, paintA, glow, c2]];
  const faces = [];
  tiers.forEach(([y, w, m, eyeM, eyeCol], ti) => {
    const f = group(body, [0, y, 0.08]);
    add(f, GEO.box(w * 2.05, 0.8, 0.64), m, { cast: true });
    add(f, GEO.box(w * 1.45, 0.16, 0.5), woodD, { pos: [0, 0.44, 0.05] });
    add(f, GEO.box(0.16, 0.44, 0.32), wood, { pos: [0, -0.02, 0.36] });
    for (const sx of [-1, 1]) {
      add(f, GEO.box(0.3, 0.11, 0.14), paintA, { pos: [sx * 0.3, 0.22, 0.3], rot: [0, 0, sx * -0.24] });
      add(f, GEO.sphere(0.1, 12, 8), eyeM, { pos: [sx * 0.3, 0.06, 0.33], scale: [1.1, 0.75, 0.6] });
      add(f, GEO.cone(0.1, 0.3, 5), mat(eyeCol, { emissive: eyeCol, emissiveIntensity: 1.6, roughness: 0.3 }), { pos: [sx * 0.36, 0.06, 0.38], rot: [0, 0, sx * -1.57] });
      add(f, GEO.cone(0.07, 0.24, 5), bone, { pos: [sx * 0.2, -0.24, 0.42], rot: [0, 0, sx * 0.2] });
      add(f, GEO.box(0.09, 0.5, 0.14), ti === 1 ? bone : paintB, { pos: [sx * (w * 1.12), -0.05, 0.2], rot: [0.2, 0, sx * 0.2] });
    }
    const mouth = add(f, GEO.box(w * 1.1, 0.3, 0.12), mat('#140b1c', { roughness: 0.8 }), { pos: [0, -0.2, 0.31] });
    if (ti === 1) add(f, GEO.box(w * 0.9, 0.18, 0.1), glow, { pos: [0, -0.2, 0.33] });
    for (let k = -2; k <= 2; k++) add(f, GEO.box(0.06, 0.14, 0.1), bone, { pos: [k * w * 0.22, -0.14, 0.38] });
    faces.push({ f, ti });
  });
  // Alas y plumas tribales laterales
  const wings = [];
  for (const sx of [-1, 1]) {
    const wg = group(body, [sx * 0.95, 2.35, -0.05]);
    for (let k = 0; k < 4; k++) {
      add(wg, GEO.sphere(0.16, 10, 6), new THREE.MeshStandardMaterial({ color: new THREE.Color(k % 2 ? '#ffd166' : c1), roughness: 0.55, side: THREE.DoubleSide, emissive: new THREE.Color(k % 2 ? '#7a5410' : '#3a1e7a'), emissiveIntensity: 0.4 }), { pos: [sx * (0.25 + k * 0.16), 0.28 - k * 0.16, -0.05], rot: [0.1, 0, sx * (0.45 + k * 0.24)], scale: [0.9, 0.18, 0.42 + k * 0.1] });
    }
    add(wg, GEO.torus(0.3, 0.05, 6, 20), mat('#5a3a22', { roughness: 0.7 }), { pos: [sx * 0.15, 0.12, 0], rot: [Math.PI / 2, 0, 0], scale: [0.8, 1, 0.6] });
    wings.push(wg);
  }
  // Lanzas fantasma flotantes
  const spears = [];
  for (let i = 0; i < 2; i++) {
    const sx = i ? 1 : -1;
    const sp = group(body, [sx * 1.5, 1.6, 0.3], [0, 0, sx * -0.1]);
    add(sp, GEO.cyl(0.035, 0.04, 2.0, 7), mat('#6a4a36', { roughness: 0.7 }), { pos: [0, 0.6, 0] });
    add(sp, GEO.cone(0.11, 0.46, 5), glow, { pos: [0, 1.82, 0] });
    add(sp, GEO.box(0.26, 0.05, 0.08), glowMat(c2, 0.75), { pos: [0, 1.56, 0] });
    add(sp, GEO.sphere(0.2, 10, 8), glowMat(c2, 0.25), { pos: [0, 1.84, 0], scale: [0.7, 1.6, 0.7] });
    spears.push({ sp, sx, ph: i * 2.2 });
  }
  for (let i = 0; i < 5; i++) orbiter(rig, i % 2 ? c2 : '#ffd166', 1.45 + (i % 3) * 0.25, 0.9 + i * 0.62, 0.8 + i * 0.14, 0.075, i * 1.25);
  const gl = glowSprite(c1, 4.6, 0.25); gl.position.set(0, 2.2, 0); body.add(gl);
  rig.parts.faces = faces; rig.parts.wings = wings; rig.parts.spears = spears;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.08, sway: 0.02 });
    faces.forEach((f, i) => { f.f.rotation.y = Math.sin(t * 0.8 + i * 1.4) * 0.12; });
    wings.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.3 + i * Math.PI) * 0.1; });
    spears.forEach((s, i) => { s.sp.position.y = 1.6 + Math.sin(t * 1.6 + s.ph) * 0.18; s.sp.rotation.z = s.sx * -0.1 + Math.sin(t * 1.2 + s.ph) * 0.08; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'slam') { spears.forEach((s, i) => { s.sp.position.y = 1.6 - b * 0.3; s.sp.rotation.z = s.sx * (0.5 + b * 0.7); }); }
      else if (pr.type === 'volley' || pr.type === 'cast') { wings.forEach(w => { w.rotation.z = Math.sin(t * 1.3) * 0.1 + (w.position.x < 0 ? 1 : -1) * b * 0.6; }); faces[1].f.scale.setScalar(1 + b * 0.1); }
      else if (pr.type === 'rain') { faces.forEach(f => { f.f.rotation.x = -0.22 * b; }); spears.forEach((s, i) => { s.sp.rotation.x = 0.5 * b; }); }
      else if (pr.type === 'hurt') { body.rotation.x = -0.26 * b; body.position.z = -b * 0.3; }
      faces.forEach(f => { f.f.position.z = 0.08 + b * 0.12 * (f.ti + 1) * 0.3; });
    } else { body.rotation.x *= 0.86; body.position.z *= 0.86; faces.forEach((f, i) => { f.f.position.z = 0.08; f.f.rotation.x *= 0.85; f.f.scale.setScalar(1); }); spears.forEach(s => { s.sp.rotation.x *= 0.85; }); }
  });
}

// 11. KOILICHI — serpiente armaíris / prisma del cielo
export function buildKoilichi() {
  const B = mb('Koilichi', ['#ff5fa2', '#5fe8ff', '#ffe66b'], 3.9);
  const { body, rig, c1, c2, c3 } = B;
  const RCOL = ['#ff4d6d', '#ff9a3d', '#ffe66b', '#62e05a', '#33d6ff', '#5a7dff', '#c06bff'];
  const segs = [];
  const N = 13;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const r = 0.42 * (1 - u * 0.62) + 0.1;
    const x = Math.sin(u * Math.PI * 2.2 + 0.4) * 0.78 * (u < 0.7 ? 1 : 0.55);
    const y = 0.42 + u * 2.25;
    const z = Math.cos(u * Math.PI * 2.2 + 0.4) * 0.46 - 0.5;
    const s = group(body, [x, y, z]);
    const col = RCOL[i % 7];
    add(s, GEO.sphere(r, 16, 12), mat(col, { roughness: 0.28, metalness: 0.42, emissive: col, emissiveIntensity: 0.3 }), { scale: [1, 1.12, 1.05], cast: true });
    add(s, GEO.sphere(r * 0.68, 12, 8), mat(mixHex(col, '#ffffff', 0.55), { roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.25 }), { pos: [0, -0.03, r * 0.45], scale: [0.82, 1.0, 0.5] });
    // Penacho de plumas
    for (let k = -1; k <= 1; k++) add(s, GEO.sphere(0.2, 8, 6), mat(RCOL[(i + k + 7) % 7], { roughness: 0.5, side: THREE.DoubleSide, emissive: RCOL[(i + k + 7) % 7], emissiveIntensity: 0.3 }), { pos: [k * 0.16, r * 1.0 + 0.12, -0.06], rot: [0.5, 0, k * 0.35], scale: [0.34, 1.05, 0.1] });
    segs.push({ s, baseX: x, ph: u * 4.6 });
  }
  // Cabeza
  const head = group(body, [Math.sin(0.4) * 0.78, 3.0, 0.1]);
  add(head, GEO.sphere(0.5, 20, 14), mat(c1, { roughness: 0.26, metalness: 0.45, emissive: c1, emissiveIntensity: 0.3 }), { scale: [0.88, 0.72, 1.22], cast: true });
  add(head, GEO.sphere(0.33, 16, 12), mat(c2, { roughness: 0.28, metalness: 0.4, emissive: c2, emissiveIntensity: 0.3 }), { pos: [0, -0.08, 0.6], scale: [0.95, 0.64, 1.15] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.085, 10, 8), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 2.6, roughness: 0.2 }), { pos: [sx * 0.3, 0.14, 0.3] });
    add(head, GEO.sphere(0.038, 8, 6), mat('#3a0a2a'), { pos: [sx * 0.33, 0.14, 0.37] });
    add(head, GEO.cone(0.06, 0.5, 5), mat(c3, { emissive: c3, emissiveIntensity: 0.9, roughness: 0.4 }), { pos: [sx * 0.28, 0.5, -0.05], rot: [-0.3, 0, sx * -0.35] });
    add(head, GEO.cyl(0.03, 0.03, 0.7, 6), mat(c3, { emissive: c3, emissiveIntensity: 1.2 }), { pos: [sx * 0.52, -0.16, -0.28], rot: [0.6, 0, sx * 1.0] });
  }
  for (let i = 0; i < 5; i++) add(head, GEO.sphere(0.19 - i * 0.02, 8, 6), mat(RCOL[(i + 2) % 7], { roughness: 0.5, side: THREE.DoubleSide, emissive: RCOL[(i + 2) % 7], emissiveIntensity: 0.4 }), { pos: [0, 0.42 + i * 0.05, 0.1 - i * 0.22], rot: [-0.4 - i * 0.1, 0, 0], scale: [0.4, 1.15 - i * 0.08, 0.1] });
  // Gran abanico de alas multicolor
  const wings = [];
  for (const sx of [-1, 1]) {
    const wg = group(body, [sx * 0.5, 2.75, -0.55], [0.25, sx * 0.5, sx * 0.35]);
    for (let k = 0; k < 7; k++) {
      const col = RCOL[k];
      const len = 1.75 - Math.abs(k - 2.5) * 0.15;
      add(wg, GEO.sphere(0.22, 10, 6), mat(col, { roughness: 0.48, side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.45 }), { pos: [sx * (0.35 + k * 0.13), 0.3 + k * 0.27, 0], rot: [0.15, sx * -0.2, sx * (0.25 + k * 0.13)], scale: [len, 0.22, 0.09] });
      add(wg, GEO.sphere(0.1, 8, 5), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8, roughness: 0.4 }), { pos: [sx * (0.42 + k * 0.13), 0.36 + k * 0.27, 0.02], rot: [0.15, sx * -0.2, sx * (0.25 + k * 0.13)], scale: [len * 0.7, 0.07, 0.09] });
    }
    add(wg, GEO.sphere(0.28, 12, 8), mat(c3, { roughness: 0.35, metalness: 0.5, emissive: c3, emissiveIntensity: 0.6 }), { pos: [sx * 0.1, 0.3, 0.05], scale: [1, 1.2, 0.4] });
    wings.push({ wg, sx });
  }
  // Aleta caudal prismática
  const tail = group(body, [-0.25, 0.35, 0.0]);
  for (let k = 0; k < 5; k++) add(tail, GEO.sphere(0.26, 10, 6), mat(RCOL[k + 2], { roughness: 0.48, side: THREE.DoubleSide, emissive: RCOL[k + 2], emissiveIntensity: 0.5 }), { pos: [(k - 2) * 0.28, 0.25 + (2 - Math.abs(k - 2)) * 0.18, -0.1], rot: [0.2, 0, (k - 2) * 0.42], scale: [0.34, 1.35 - Math.abs(k - 2) * 0.2, 0.08] });
  for (let i = 0; i < 7; i++) orbiter(rig, RCOL[i], 1.45 + (i % 3) * 0.3, 1.0 + i * 0.38, 0.9 + i * 0.11, 0.065, i * 0.9);
  const gl = glowSprite(c1, 4.4, 0.22); gl.position.set(0, 2.2, 0); body.add(gl);
  rig.parts.head = head; rig.parts.segs = segs; rig.parts.wings = wings; rig.parts.tail = tail;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, float: 0.09 });
    segs.forEach(sg => { sg.s.position.x = sg.baseX + Math.sin(t * 1.9 + sg.ph) * 0.16; });
    head.rotation.y = Math.sin(t * 0.9) * 0.26; head.rotation.x = Math.sin(t * 1.3) * 0.08;
    wings.forEach(w => { w.wg.rotation.z = w.sx * 0.35 + Math.sin(t * 1.7 + (w.sx > 0 ? 0 : 1)) * 0.14; w.wg.rotation.y = w.sx * 0.5 + Math.sin(t * 1.2) * 0.12; });
    tail.rotation.y = Math.sin(t * 1.5) * 0.3;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'spiral') { body.rotation.y = p * TAU * 1.5; wings.forEach(w => { w.wg.rotation.z = w.sx * (0.35 + b * 0.5); }); }
      else if (pr.type === 'volley' || pr.type === 'cast') { wings.forEach(w => { w.wg.rotation.z = w.sx * (0.35 + b * 0.7); w.wg.rotation.x = -0.25 * b; }); head.rotation.x = -0.3 * b; }
      else if (pr.type === 'charge') { body.rotation.x = 0.55 * b; wings.forEach(w => { w.wg.rotation.x = 0.6 * b; }); }
      else if (pr.type === 'hurt') { body.rotation.x = -0.3 * b; body.position.z = -b * 0.3; }
    } else { body.rotation.x *= 0.86; body.rotation.y *= 0.85; body.position.z *= 0.86; wings.forEach(w => { w.wg.rotation.x *= 0.86; }); }
  });
}

// 12. ESTOMGHER — ogro puño de la montaña negra
export function buildEstomgher() {
  const B = mb('Estomgher', ['#ff4747', '#ffb347', '#2e0c0c'], 4.0);
  const { body, rig, c1, c2, c3 } = B;
  const skin = mat('#a8352c', { roughness: 0.72 }), skinD = mat('#6e1e1c', { roughness: 0.8 });
  const iron = mat('#3a3a46', { roughness: 0.35, metalness: 0.85 }), gold = mat(c2, { roughness: 0.3, metalness: 0.8, emissive: '#6a3a08', emissiveIntensity: 0.3 });
  const glow = mat(c2, { emissive: c2, emissiveIntensity: 2.4, roughness: 0.3 });
  const cloth = mat('#3a1a14', { roughness: 0.9, side: THREE.DoubleSide });
  // Piernas cortas y enormes
  for (const sx of [-1, 1]) {
    add(body, GEO.capsule(0.3, 0.45, 4, 12), skin, { pos: [sx * 0.48, 0.62, 0], cast: true });
    add(body, GEO.box(0.56, 0.3, 0.8), iron, { pos: [sx * 0.48, 0.17, 0.12], cast: true });
    add(body, GEO.box(0.6, 0.1, 0.84), gold, { pos: [sx * 0.48, 0.3, 0.12] });
    add(body, GEO.torus(0.33, 0.07, 6, 18), cloth, { pos: [sx * 0.48, 0.82, 0], rot: [Math.PI / 2, 0, 0] });
  }
  // Barriga y torso gigantes
  const torso = group(body, [0, 1.9, 0]);
  add(torso, GEO.sphere(0.86, 22, 16), skin, { pos: [0, -0.32, 0.08], scale: [1.12, 1.02, 0.95], cast: true });
  add(torso, GEO.sphere(0.56, 16, 12), skinD, { pos: [0, -0.45, 0.55], scale: [1.02, 0.76, 0.5] });
  add(torso, GEO.torus(0.3, 0.05, 6, 22), gold, { pos: [0, -0.62, 0.76], scale: [1, 1, 0.25] });
  add(torso, GEO.sphere(0.82, 20, 14), skin, { pos: [0, 0.34, -0.02], scale: [1.25, 0.85, 0.86], cast: true });
  // Arnés y pieles
  add(torso, GEO.torus(0.78, 0.09, 8, 28), mat('#2a1a16', { roughness: 0.85 }), { pos: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0], scale: [1.05, 1, 0.88] });
  add(torso, GEO.box(0.28, 1.25, 0.12), cloth, { pos: [-0.46, -0.05, 0.72], rot: [0.15, 0, -0.42] });
  add(torso, GEO.sphere(0.2, 12, 8), gold, { pos: [-0.3, 0.42, 0.66] });
  for (let i = 0; i < 3; i++) add(torso, GEO.box(0.34, 0.06, 0.05), glow, { pos: [0.42, -0.1 - i * 0.2, 0.74], rot: [0.1, 0, 0.35] });
  // Cabeza con colmillos y moño
  const head = group(torso, [0, 0.98, 0.32]);
  add(head, GEO.sphere(0.36, 18, 14), skin, { scale: [1.05, 0.92, 0.95], cast: true });
  add(head, GEO.sphere(0.4, 16, 10), skinD, { pos: [0, -0.14, 0.06], scale: [1.08, 0.6, 0.95] });
  add(head, GEO.box(0.5, 0.13, 0.2), skinD, { pos: [0, 0.14, 0.3], rot: [-0.1, 0, 0] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.06, 10, 8), glow, { pos: [sx * 0.15, 0.06, 0.33] });
    add(head, GEO.box(0.2, 0.06, 0.08), mat('#2a0808'), { pos: [sx * 0.15, 0.16, 0.33], rot: [0, 0, sx * 0.3] });
    add(head, GEO.cone(0.075, 0.34, 6), mat('#f4ead2', { roughness: 0.45 }), { pos: [sx * 0.22, -0.16, 0.34], rot: [0.15, 0, sx * -0.2] });
    add(head, GEO.cone(0.16, 0.5, 6), skin, { pos: [sx * 0.36, 0.08, 0], rot: [0, 0, sx * -1.35], scale: [1, 1, 0.5] });
    add(head, GEO.torus(0.075, 0.025, 5, 14), gold, { pos: [sx * 0.54, 0.15, 0.05], rot: [Math.PI / 2, 0, 0] });
  }
  add(head, GEO.sphere(0.2, 12, 10), skin, { pos: [0, -0.02, 0.36], scale: [1.1, 0.9, 0.9] });
  for (let i = 0; i < 3; i++) add(head, GEO.sphere(0.17 - i * 0.02, 10, 8), mat('#1c0a0a', { roughness: 0.9 }), { pos: [0, 0.36 + i * 0.14, -0.12 - i * 0.06], scale: [1, 0.9, 1] });
  add(head, GEO.torus(0.1, 0.035, 5, 14), gold, { pos: [0, 0.48, -0.1], rot: [Math.PI / 2, 0, 0] });
  // Brazos gigantes con guanteletes
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 1.0, 0.5, 0.02]);
    add(arm, GEO.sphere(0.46, 16, 12), skin, { pos: [sx * 0.12, 0.08, 0], scale: [1.05, 1, 1], cast: true });
    add(arm, GEO.sphere(0.36, 14, 10), iron, { pos: [sx * 0.26, 0.26, 0], scale: [1.25, 0.75, 1.2], cast: true });
    for (let k = 0; k < 3; k++) add(arm, GEO.cone(0.1, 0.4, 5), iron, { pos: [sx * (0.3 + k * 0.14), 0.5, (k - 1) * 0.2], rot: [0, 0, sx * -0.35] });
    add(arm, GEO.capsule(0.3, 0.5, 4, 12), skin, { pos: [sx * 0.42, -0.36, 0.16], rot: [0.3, 0, sx * -0.5], cast: true });
    add(arm, GEO.torus(0.3, 0.075, 6, 18), gold, { pos: [sx * 0.52, -0.7, 0.28], rot: [0.3, 0, sx * -0.5] });
    // Guantelete gigante
    add(arm, GEO.dodeca(0.56, 0), iron, { pos: [sx * 0.64, -1.04, 0.44], scale: [1.1, 1.0, 1.15], cast: true });
    add(arm, GEO.box(0.94, 0.24, 0.86), iron, { pos: [sx * 0.64, -0.82, 0.44], rot: [0, 0, sx * -0.2] });
    for (let k = -1; k <= 1; k++) add(arm, GEO.sphere(0.17, 10, 8), mat('#2a2a34', { roughness: 0.4, metalness: 0.85 }), { pos: [sx * 0.64 + k * 0.24, -1.24, 0.74 - Math.abs(k) * 0.08], scale: [1, 0.85, 1.25] });
    for (let k = 0; k < 3; k++) add(arm, GEO.box(0.12, 0.42, 0.1), glow, { pos: [sx * (0.42 + k * 0.2), -1.06, 0.98 - Math.abs(k - 1) * 0.08], rot: [0.15, 0, sx * (k - 1) * 0.25 - 0.1] });
    add(arm, GEO.cyl(0.15, 0.2, 0.1, 10), glowMat(c2, 0.6), { pos: [sx * 0.64, -0.78, 0.36], rot: [Math.PI / 2, 0, 0] });
    arms.push({ arm, sx });
  }
  for (let i = 0; i < 4; i++) orbiter(rig, i % 2 ? c2 : c1, 1.8 + (i % 2) * 0.3, 1.2 + i * 0.55, 0.8 + i * 0.15, 0.12, i * 1.4);
  const gl = glowSprite(c1, 4.2, 0.18); gl.position.set(0, 1.8, 0.4); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.arms = arms;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.04, bobSpd: 1.5, sway: 0.045 });
    torso.rotation.y = Math.sin(t * 0.7) * 0.12; torso.rotation.x = Math.sin(t * 1.2) * 0.03;
    head.rotation.y = Math.sin(t * 0.9 + 0.6) * 0.2;
    for (const a of arms) a.arm.rotation.x = Math.sin(t * 1.3 + (a.sx > 0 ? 0.5 : 0)) * 0.12;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'slam') { const lift = p < 0.5 ? Math.sin(p / 0.5 * Math.PI / 2) : 1 - Math.max(0, p - 0.55) / 0.25 * 0.6; arms.forEach(a => { a.arm.rotation.x = -2.4 * clampN(lift); a.arm.rotation.z = a.sx * 0.3 * lift; }); torso.rotation.x = -0.25 * b + (p > 0.6 ? 0.55 * b : 0); }
      else if (pr.type === 'charge') { torso.rotation.x = 0.55 * b; torso.rotation.z = Math.sin(p * 22) * 0.06 * b; arms.forEach(a => { a.arm.rotation.x = 0.9 * b; }); }
      else if (pr.type === 'rain') { arms.forEach(a => { a.arm.rotation.x = -2.8 * b; }); torso.rotation.x = -0.3 * b; head.rotation.x = -0.3 * b; }
      else if (pr.type === 'hurt') { torso.rotation.x = -0.3 * b; body.position.z = -b * 0.28; }
    } else { torso.rotation.x *= 0.86; body.position.z *= 0.86; arms.forEach(a => { a.arm.rotation.z *= 0.85; }); }
  });
}
const clampN = (v) => Math.max(0, Math.min(1, v));

// 13. POLMI — autómata magnético
export function buildPolmi() {
  const B = mb('Polmi', ['#8fa9c2', '#d9f2ff', '#ffd166'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const steel = mat(c1, { roughness: 0.3, metalness: 0.9 }), dark = mat('#2a3446', { roughness: 0.4, metalness: 0.85 });
  const red = mat('#d64040', { roughness: 0.35, metalness: 0.6 }), blue = mat('#3a6fe0', { roughness: 0.35, metalness: 0.6 });
  const glow = mat(c3, { emissive: c3, emissiveIntensity: 2.4, roughness: 0.25 });
  // Piernas robustas
  for (const sx of [-1, 1]) {
    add(body, GEO.cyl(0.2, 0.24, 0.7, 10), dark, { pos: [sx * 0.36, 0.6, 0], cast: true });
    add(body, GEO.sphere(0.24, 12, 10), steel, { pos: [sx * 0.36, 0.96, 0.04], cast: true });
    add(body, GEO.box(0.4, 0.26, 0.62), steel, { pos: [sx * 0.36, 0.16, 0.1], cast: true });
    add(body, GEO.box(0.42, 0.08, 0.66), red, { pos: [sx * 0.36, 0.08, 0.1] });
    add(body, GEO.torus(0.2, 0.04, 5, 16), glowMat(c3, 0.7), { pos: [sx * 0.36, 0.5, 0.1] });
  }
  // Cadera y torso: gran herradura imán
  add(body, GEO.cyl(0.5, 0.4, 0.32, 12), dark, { pos: [0, 1.15, 0], cast: true });
  const torso = group(body, [0, 2.05, 0]);
  add(torso, GEO.box(0.42, 0.9, 0.5), dark, { pos: [0, -0.2, 0], cast: true });
  // Herradura (toro parcial) alrededor del torso, abierta hacia abajo
  const horse = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.28, 12, 28, Math.PI * 1.38), steel);
  horse.rotation.z = Math.PI - 0.19 * Math.PI; horse.position.set(0, -0.1, 0); horse.castShadow = true; torso.add(horse);
  add(torso, GEO.box(0.56, 0.64, 0.58), red, { pos: [-0.84, -0.42, 0], rot: [0, 0, 0.1], cast: true });
  add(torso, GEO.box(0.56, 0.64, 0.58), blue, { pos: [0.84, -0.42, 0], rot: [0, 0, -0.1], cast: true });
  for (const sx of [-1, 1]) {
    add(torso, GEO.box(0.4, 0.5, 0.06), mat('#f4f7ff', { emissive: '#cfe4ff', emissiveIntensity: 0.5, roughness: 0.4 }), { pos: [sx * 0.84, -0.42, 0.3], rot: [0, 0, 0] });
    add(torso, GEO.box(0.26, 0.08, 0.09), mat(sx < 0 ? '#ffffff' : '#0a1630'), { pos: [sx * 0.84, -0.3, 0.31] });
    add(torso, GEO.box(0.08, 0.26, 0.09), mat(sx < 0 ? '#ffffff' : '#0a1630'), { pos: [sx * 0.84, -0.42, 0.31] });
  }
  for (let i = 0; i < 5; i++) add(torso, GEO.box(0.08, 0.3, 0.5), dark, { pos: [-0.2 + i * 0.1, 0.38 - Math.abs(i - 2) * 0.08, 0], rot: [0, 0, 0] });
  add(torso, GEO.cyl(0.42, 0.42, 0.14, 18), glowMat(c3, 0.8), { pos: [0, 0.34, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.8, 1] });
  // Cabeza: yunque con visor
  const head = group(torso, [0, 0.92, 0.02]);
  add(head, GEO.box(0.62, 0.34, 0.46), dark, { pos: [0, 0.08, 0], cast: true });
  add(head, GEO.box(0.94, 0.2, 0.42), steel, { pos: [0, 0.28, 0], cast: true });
  add(head, GEO.box(0.3, 0.16, 0.34), steel, { pos: [0.58, 0.28, 0], rot: [0, 0, -0.08] });
  add(head, GEO.box(0.42, 0.1, 0.06), glow, { pos: [0, 0.06, 0.24] });
  for (const sx of [-1, 1]) add(head, GEO.sphere(0.06, 10, 8), glow, { pos: [sx * 0.15, 0.06, 0.25] });
  // Brazos con electroimanes
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 1.12, 0.1, 0]);
    add(arm, GEO.sphere(0.28, 14, 10), steel, { pos: [sx * 0.1, 0.06, 0], cast: true });
    add(arm, GEO.cyl(0.17, 0.2, 0.62, 10), dark, { pos: [sx * 0.36, -0.26, 0.12], rot: [0.4, 0, sx * -0.75], cast: true });
    add(arm, GEO.torus(0.26, 0.07, 8, 20, Math.PI * 1.45), red, { pos: [sx * 0.66, -0.65, 0.3], rot: [0.4, 0, Math.PI * 0.26], cast: true });
    const tipL = add(arm, GEO.box(0.28, 0.3, 0.3), red, { pos: [sx * 0.5, -0.92, 0.3] });
    const tipR = add(arm, GEO.box(0.28, 0.3, 0.3), blue, { pos: [sx * 0.86, -0.76, 0.3] });
    add(arm, GEO.sphere(0.1, 10, 8), glowMat(c3, 0.7), { pos: [sx * 0.68, -0.86, 0.36] });
    arms.push({ arm, sx });
  }
  // Chatarra metálica orbitando
  const scrap = [];
  for (let i = 0; i < 8; i++) {
    const g = group(body, [0, 0, 0]);
    if (i % 3 === 0) add(g, GEO.torus(0.16, 0.05, 6, 14, Math.PI * 1.3), steel, { rot: [i, i * 0.5, 0] });
    else if (i % 3 === 1) add(g, GEO.box(0.3, 0.12, 0.2), i % 2 ? steel : dark, { rot: [i * 0.7, i, i * 0.3] });
    else add(g, GEO.cone(0.13, 0.32, 5), steel, { rot: [i, i * 1.2, 0.5] });
    if (i % 2 === 0) add(g, GEO.sphere(0.06, 6, 5), glow, {});
    rig.orbiters.push({ obj: g, r: 1.7 + (i % 3) * 0.28, h: 0.9 + i * 0.36, speed: 1.1 + i * 0.14, phase: i * 0.85, spin: 2.2 });
    scrap.push(g);
  }
  add(torso, GEO.torus(1.55, 0.025, 5, 64), glowMat(c3, 0.35), { pos: [0, -0.9, 0], rot: [Math.PI / 2, 0, 0] });
  const gl = glowSprite(c3, 4.0, 0.22); gl.position.set(0, 1.6, 0.3); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.arms = arms;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.03, float: 0.04, sway: 0.015 });
    torso.rotation.y = Math.sin(t * 0.8) * 0.12; head.rotation.y = Math.sin(t * 1.1 + 0.5) * 0.22;
    for (const a of arms) a.arm.rotation.x = Math.sin(t * 1.4 + (a.sx > 0 ? 0.6 : 0)) * 0.07;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { arms.forEach(a => { a.arm.rotation.x = -1.5 * b; a.arm.rotation.z = a.sx * 0.35 * b; }); scrap.forEach((g, i) => { g.position.y += b * 0.4; }); }
      else if (pr.type === 'slam') { arms.forEach(a => { a.arm.rotation.x = -2.3 * b; }); torso.rotation.x = 0.3 * b; }
      else if (pr.type === 'spiral') { scrap.forEach((g, i) => { g.rotation.y += p * 3; }); arms.forEach(a => { a.arm.rotation.z = a.sx * (0.6 + b); }); }
      else if (pr.type === 'charge') { body.rotation.x = 0.42 * b; arms.forEach(a => { a.arm.rotation.x = 1.0 * b; }); }
      else if (pr.type === 'hurt') { body.rotation.x = -0.26 * b; body.position.z = -b * 0.26; torso.rotation.z = Math.sin(p * 42) * 0.08 * b; }
    } else { body.rotation.x *= 0.86; body.position.z *= 0.86; torso.rotation.x *= 0.86; torso.rotation.z *= 0.86; arms.forEach(a => { a.arm.rotation.x *= 0.86; a.arm.rotation.z *= 0.86; }); }
  });
}

// 14. GEAR T-999 — máquina de guerra escorpión
export function buildGearT999() {
  const B = mb('GearT999', ['#23d5ff', '#ff8a3d', '#1b2440'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const steel = mat(c3, { roughness: 0.35, metalness: 0.88 }), plate = mat('#3a4668', { roughness: 0.3, metalness: 0.9 });
  const hazard = mat('#e8a52e', { roughness: 0.45, metalness: 0.6 }), dark = mat('#0f1424', { roughness: 0.5, metalness: 0.8 });
  const cyan = mat(c1, { emissive: c1, emissiveIntensity: 2.6, roughness: 0.25 }), orange = mat(c2, { emissive: c2, emissiveIntensity: 2.2, roughness: 0.3 });
  // Cuerpo blindado
  const core = group(body, [0, 1.55, 0]);
  add(core, GEO.box(1.05, 0.62, 1.25), steel, { cast: true });
  add(core, GEO.box(0.84, 0.34, 1.0), plate, { pos: [0, 0.4, 0], cast: true });
  add(core, GEO.cyl(0.36, 0.36, 1.3, 10), dark, { rot: [Math.PI / 2, 0, 0], pos: [0, 0.02, -0.08], scale: [1, 1, 0.55] });
  for (let i = 0; i < 4; i++) add(core, GEO.torus(0.36, 0.05, 6, 18), hazard, { pos: [0, 0.04, -0.42 + i * 0.24] });
  // Ojo central / sensor frontal
  add(core, GEO.cyl(0.24, 0.24, 0.18, 16), dark, { pos: [0, 0.02, 0.62], rot: [Math.PI / 2, 0, 0] });
  add(core, GEO.cyl(0.17, 0.17, 0.1, 16), cyan, { pos: [0, 0.02, 0.7], rot: [Math.PI / 2, 0, 0] });
  add(core, GEO.sphere(0.08, 10, 8), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 2.5 }), { pos: [0, 0.02, 0.76] });
  // Patas robóticas (3 por lado)
  const legs = [];
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const z = 0.4 - i * 0.4;
    const leg = group(core, [sx * 0.52, -0.08, z]);
    add(leg, GEO.cyl(0.075, 0.09, 0.62, 8), plate, { pos: [sx * 0.36, 0.12, 0], rot: [0, 0, sx * -1.1], cast: true });
    add(leg, GEO.sphere(0.12, 10, 8), hazard, { pos: [sx * 0.64, 0.28, 0] });
    add(leg, GEO.cyl(0.065, 0.03, 1.05, 8), dark, { pos: [sx * 0.92, -0.18, 0], rot: [0, 0, sx * 0.32], cast: true });
    add(leg, GEO.cone(0.075, 0.34, 6), steel, { pos: [sx * 1.04, -0.72, 0], rot: [Math.PI, 0, sx * -0.2] });
    legs.push({ leg, i, sx });
  }
  // Pinzas-cañón
  const claws = [];
  for (const sx of [-1, 1]) {
    const armG = group(core, [sx * 0.72, 0.08, 0.5]);
    add(armG, GEO.cyl(0.13, 0.15, 0.66, 10), plate, { pos: [sx * 0.28, 0.12, 0.34], rot: [1.1, 0, sx * -0.55], cast: true });
    add(armG, GEO.sphere(0.2, 12, 10), steel, { pos: [sx * 0.5, 0.26, 0.68] });
    const pincer = group(armG, [sx * 0.5, 0.26, 0.68]);
    add(pincer, GEO.box(0.3, 0.34, 0.7), steel, { pos: [0, 0, 0.46], cast: true });
    const up = add(pincer, GEO.box(0.2, 0.2, 0.78), hazard, { pos: [0, 0.24, 0.98], rot: [0.25, 0, 0] });
    const lo = add(pincer, GEO.box(0.2, 0.2, 0.78), dark, { pos: [0, -0.24, 0.98], rot: [-0.25, 0, 0] });
    add(pincer, GEO.cyl(0.12, 0.12, 0.06, 14), cyan, { pos: [0, 0, 0.83], rot: [Math.PI / 2, 0, 0] });
    add(pincer, GEO.sphere(0.1, 10, 8), cyan, { pos: [0, 0, 0.86] });
    claws.push({ armG, pincer, up, lo, sx });
  }
  // Cola robótica arqueada con cañón láser
  const tailSegs = [];
  let ty = 2.0, tz = -0.62;
  const angs = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1];
  for (let i = 0; i < 6; i++) {
    const sg = group(body, [0, ty, tz]);
    add(sg, GEO.box(0.3, 0.24 + i * 0.015, 0.5), i % 2 ? plate : steel, { cast: true });
    add(sg, GEO.sphere(0.11, 8, 6), i % 2 ? cyan : orange, { pos: [0.17, 0.06, 0.16] });
    add(sg, GEO.sphere(0.11, 8, 6), i % 2 ? cyan : orange, { pos: [-0.17, 0.06, 0.16] });
    add(sg, GEO.torus(0.18, 0.045, 6, 14), hazard, { pos: [0, 0, 0.26], rot: [0, 0, 0] });
    ty += Math.cos(angs[i]) * 0.42; tz += -Math.sin(angs[i]) * 0.42 + 0.12;
    tailSegs.push({ sg, ph: i * 0.45 });
  }
  const stinger = group(body, [0, 2.75, 0.15]);
  add(stinger, GEO.sphere(0.3, 14, 10), steel, { scale: [1, 0.9, 1.15], cast: true });
  add(stinger, GEO.cone(0.14, 0.85, 8), plate, { pos: [0, -0.1, 0.5], rot: [1.9, 0, 0], cast: true });
  add(stinger, GEO.cyl(0.13, 0.09, 0.26, 12), cyan, { pos: [0, -0.44, 0.86], rot: [1.9, 0, 0] });
  const beamGlow = glowSprite(c1, 2.2, 0.55); beamGlow.position.set(0, -0.52, 0.94); stinger.add(beamGlow);
  for (let i = 0; i < 4; i++) orbiter(rig, i % 2 ? c2 : c1, 1.5 + (i % 2) * 0.3, 1.4 + i * 0.42, 1.3 + i * 0.2, 0.09, i * 1.5);
  const gl = glowSprite(c1, 4.2, 0.2); gl.position.set(0, 1.6, 0.3); body.add(gl);
  rig.parts.core = core; rig.parts.head = core; rig.parts.legs = legs; rig.parts.claws = claws; rig.parts.tailSegs = tailSegs; rig.parts.stinger = stinger; rig.parts.beamGlow = beamGlow;
  const stBase = stinger.position.clone();
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.025, bobSpd: 2.6, sway: 0.02 });
    core.rotation.y = Math.sin(t * 0.6) * 0.1;
    legs.forEach(l => { l.leg.rotation.x = Math.sin(t * 2.4 + l.i * 1.4 + l.sx) * 0.1; });
    tailSegs.forEach(s => { s.sg.position.x = Math.sin(t * 1.3 + s.ph) * 0.07; });
    stinger.position.x = Math.sin(t * 1.3 + 3) * 0.07 + stBase.x;
    stinger.rotation.x = 0.1 + Math.sin(t * 1.5) * 0.08;
    for (const c of claws) { c.up.rotation.x = 0.25 + Math.sin(t * 2 + c.sx) * 0.12; c.lo.rotation.x = -0.25 - Math.sin(t * 2 + c.sx) * 0.12; }
    beamGlow.scale.setScalar(2.2 + Math.sin(t * 5) * 0.35);
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { claws.forEach(c => { c.armG.rotation.x = -0.5 * b - 0.35 * b; c.pincer.rotation.x = -0.45 * b; c.up.rotation.x = 0.25 + b * 0.3; c.lo.rotation.x = -0.25 - b * 0.3; }); }
      else if (pr.type === 'spiral') { body.rotation.y = p * TAU * 2; claws.forEach(c => { c.armG.rotation.y = c.sx * b * 0.7; }); }
      else if (pr.type === 'charge') { body.rotation.x = 0.2 * b; legs.forEach(l => { l.leg.rotation.x = Math.sin(p * 30 + l.i) * 0.35; }); stinger.rotation.x = -0.5 * b; }
      else if (pr.type === 'beam') { stinger.rotation.x = -0.6 * b; stinger.position.y = stBase.y + 0.2 * b; beamGlow.scale.setScalar(2.2 + b * 4.5); core.rotation.x = -0.2 * b; }
      else if (pr.type === 'hurt') { body.position.z = -b * 0.24; core.rotation.z = Math.sin(p * 46) * 0.1 * b; }
    } else { body.rotation.x *= 0.86; body.rotation.y *= 0.85; body.position.z *= 0.86; stinger.rotation.x = 0.1; stinger.position.y = stBase.y; claws.forEach(c => { c.armG.rotation.x *= 0.86; c.armG.rotation.y *= 0.86; c.pincer.rotation.x *= 0.86; }); }
  });
}
