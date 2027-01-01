// Jefes 1-9: Farmania, Anom, Plentia, Hank, Sadi Ana, Yun, Olight, Darkor, Malfamia.
import { THREE, GEO, TAU, add, group, mat, glowMat, glowSprite, orb, mb, mFinish, bossTick, orbiter, eyes, shadeHex, mixHex } from './bosses_core.js';

// 1. FARMÀNIA — espantapájaros de calabaza en llamas
export function buildFarmania() {
  const B = mb('Farmania', ['#ff6a2b', '#ffd15c', '#5a1a0a'], 3.7);
  const { body, rig, c1, c2, c3 } = B;
  const wood = mat('#5b3a22', { roughness: 0.9 }), cloth = mat('#7a2a1a', { roughness: 0.88, side: THREE.DoubleSide });
  const straw = mat(c2, { roughness: 0.7, emissive: c2, emissiveIntensity: 0.35 });
  add(body, GEO.cyl(0.13, 0.18, 3.4, 8), wood, { pos: [0, 1.7, 0], cast: true });
  add(body, GEO.cyl(0.09, 0.09, 3.3, 8), wood, { pos: [0, 2.65, 0], rot: [0, 0, Math.PI / 2], cast: true });
  // Túnica harapienta
  add(body, GEO.cone(0.62, 1.5, 9), cloth, { pos: [0, 2.25, 0], cast: true });
  add(body, GEO.cyl(0.36, 0.62, 0.35, 9), mat('#3a1b12', { roughness: 0.9 }), { pos: [0, 2.72, 0] });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    add(body, GEO.cone(0.11, 0.5, 5), cloth, { pos: [Math.cos(a) * 0.5, 1.55 + (i % 2) * 0.16, Math.sin(a) * 0.5], rot: [Math.PI + Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25] });
  }
  // Manos de paja
  for (const sx of [-1, 1]) {
    add(body, GEO.capsule(0.09, 0.48, 4, 8), straw, { pos: [sx * 1.25, 2.65, 0], rot: [0, 0, Math.PI / 2 + sx * 0.12] });
    for (let f = -1; f <= 1; f++) add(body, GEO.cone(0.045, 0.42, 5), straw, { pos: [sx * 1.72, 2.62 + f * 0.09, 0], rot: [0, 0, -sx * (Math.PI / 2 + f * 0.32)] });
  }
  // Cabeza de calabaza
  const head = group(body, [0, 3.25, 0.05]);
  const pumpkin = mat(c1, { roughness: 0.6, emissive: c1, emissiveIntensity: 0.28 });
  add(head, GEO.sphere(0.52, 22, 16), pumpkin, { scale: [1.12, 0.9, 1.02], cast: true });
  for (let i = -2; i <= 2; i++) add(head, GEO.torus(0.51, 0.035, 6, 28), mat(shadeHex(c1, -0.35), { roughness: 0.7 }), { rotation: [Math.PI / 2, 0, 0], rot: [Math.PI / 2, 0, 0], pos: [i * 0.16, 0, 0], scale: [0.5, 1.02, 1] }).rotation.set(0, Math.PI / 2, 0);
  add(head, GEO.cyl(0.07, 0.11, 0.32, 7), mat('#4c6b25', { roughness: 0.8 }), { pos: [0.08, 0.5, 0], rot: [0.2, 0, -0.3] });
  // Ojos y boca tallados, ardiendo por dentro
  const fire = mat(c2, { emissive: c2, emissiveIntensity: 2.6, roughness: 0.3 });
  for (const sx of [-1, 1]) {
    add(head, GEO.cone(0.13, 0.2, 3), fire, { pos: [sx * 0.21, 0.08, 0.48], rot: [Math.PI, 0, sx * 0.18], scale: [1, 1, 0.4] });
    add(head, GEO.box(0.14, 0.08, 0.06), mat('#1a0a05'), { pos: [sx * 0.21, 0.16, 0.5], rot: [0, 0, sx * -0.4] });
  }
  const mouth = add(head, GEO.box(0.52, 0.2, 0.08), fire, { pos: [0, -0.2, 0.47] });
  mouth.scale.set(1, 0.7, 1);
  for (let i = -2; i <= 2; i++) add(head, GEO.cone(0.05, 0.14, 4), mat('#2a0e06'), { pos: [i * 0.11, -0.13, 0.52], rot: [Math.PI, 0, 0], scale: [1, 1, 0.5] });
  // Sombrero de paja chamuscado
  add(head, GEO.cyl(0.68, 0.76, 0.06, 18), mat('#3d2a16', { roughness: 0.95 }), { pos: [0, 0.46, -0.04], rot: [0.12, 0, 0.1], cast: true });
  add(head, GEO.cone(0.38, 0.55, 12), mat('#4b321b', { roughness: 0.95 }), { pos: [0, 0.72, -0.06], rot: [0.12, 0, 0.1], cast: true });
  add(head, GEO.torus(0.39, 0.045, 6, 18), mat('#ff5a2a', { roughness: 0.6, emissive: '#7a1c05', emissiveIntensity: 0.9 }), { pos: [0, 0.56, -0.05], rot: [Math.PI / 2 + 0.12, 0, 0], scale: [1, 1, 1] });
  // Llamas danzantes
  const flames = [];
  const flameDefs = [[0, 0.95, 0, 0.32, 0.8], [-0.38, 0.78, 0.05, 0.2, 0.6], [0.4, 0.8, -0.05, 0.22, 0.65], [-0.2, 1.22, 0.02, 0.16, 0.55], [0.24, 1.16, 0, 0.15, 0.5], [0.02, 0.8, 0.42, 0.14, 0.45], [-0.55, 0.98, -0.2, 0.13, 0.45]];
  for (const [x, y, z, r, h] of flameDefs) {
    const fl = group(head, [x, y, z]);
    add(fl, GEO.cone(r, h, 8), glowMat('#ff9a2e', 0.8), { pos: [0, h / 2, 0] });
    add(fl, GEO.cone(r * 0.55, h * 0.7, 7), mat(c2, { emissive: c2, emissiveIntensity: 2.8, roughness: 0.2 }), { pos: [0, h * 0.33, 0] });
    flames.push({ fl, base: h, ph: Math.random() * 6 });
  }
  rig.parts.flames = flames; rig.parts.head = head; rig.parts.mouth = mouth;
  const glow = glowSprite(c1, 4.5, 0.32); glow.position.set(0, 3.2, 0); body.add(glow);
  orbiter(rig, c2, 1.7, 3.6, 0.9, 0.09, 0);
  orbiter(rig, c1, 2.0, 2.4, -1.1, 0.07, 2);
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.05, bobSpd: 1.2 });
    for (const f of flames) { f.fl.scale.set(1 + Math.sin(t * 9 + f.ph) * 0.16, 0.85 + Math.sin(t * 11 + f.ph) * 0.28, 1 + Math.cos(t * 8 + f.ph) * 0.14); f.fl.rotation.z = Math.sin(t * 6 + f.ph) * 0.16; }
    head.rotation.y = Math.sin(t * 0.8) * 0.18;
    if (pr) {
      const b = pr.bell;
      if (pr.type === 'slam') { body.position.y += b * 0.5; body.rotation.x = 0.35 * b; }
      else if (pr.type === 'charge') { body.rotation.x = 0.45 * b; body.rotation.z = Math.sin(pr.p * 22) * 0.06 * b; }
      else if (pr.type === 'hurt') { body.rotation.x = -0.25 * b; body.position.z = -b * 0.35; }
      else if (pr.type === 'cast' || pr.type === 'rain') { head.rotation.x = -0.35 * b; mouth.scale.set(1 + b * 0.5, 0.7 + b * 0.9, 1); }
      for (const f of flames) f.fl.scale.multiplyScalar(1 + b * 0.7);
    } else { body.rotation.x *= 0.86; body.position.z *= 0.85; }
  });
}

// 2. ANOM — serpiente de agua / leviatán de marea dulce
export function buildAnom() {
  const B = mb('Anom', ['#1f8fff', '#a9f0ff', '#0a2a66'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const skin = mat(c1, { roughness: 0.28, metalness: 0.35, emissive: c1, emissiveIntensity: 0.22 });
  const belly = mat(c2, { roughness: 0.25, metalness: 0.25, emissive: c2, emissiveIntensity: 0.25 });
  const finM = mat(mixHex(c1, c2, 0.5), { roughness: 0.3, emissive: c1, emissiveIntensity: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const segs = [];
  // Cuerpo serpenteante: esferas a lo largo de una curva en S dentro del grupo body
  const N = 15;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const r = 0.44 * (1 - u * 0.68) + 0.1;
    const x = Math.sin(u * Math.PI * 2.1) * 0.82 * (u < 0.75 ? 1 : 0.5);
    const y = 0.35 + u * 2.15;
    const z = Math.cos(u * Math.PI * 2.1) * 0.46 - 0.46;
    const s = group(body, [x, y, z]);
    add(s, GEO.sphere(r, 16, 12), skin, { scale: [1, 1.15, 1.05], cast: true });
    add(s, GEO.sphere(r * 0.72, 14, 10), belly, { pos: [0, -0.02, r * 0.42], scale: [0.85, 1.05, 0.5] });
    if (i < N - 2) add(s, GEO.cone(0.12, 0.42, 5), finM, { pos: [0, r * 1.05, -0.05], rot: [-0.5, 0, 0], scale: [0.7, 1, 1.4] });
    segs.push({ s, baseX: x, ph: u * 4.4 });
  }
  // Cabeza
  const head = group(body, [0, 2.95, 0.05]);
  add(head, GEO.sphere(0.52, 20, 14), skin, { scale: [0.86, 0.72, 1.25], cast: true });
  add(head, GEO.sphere(0.34, 16, 12), skin, { pos: [0, -0.06, 0.62], scale: [0.95, 0.66, 1.15] });
  add(head, GEO.sphere(0.26, 14, 10), belly, { pos: [0, -0.17, 0.62], scale: [0.82, 0.4, 1.05] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.085, 10, 8), mat('#fff36b', { emissive: '#fff36b', emissiveIntensity: 2.8, roughness: 0.2 }), { pos: [sx * 0.34, 0.14, 0.32] });
    add(head, GEO.sphere(0.035, 8, 6), mat('#07142e'), { pos: [sx * 0.37, 0.14, 0.4] });
    add(head, GEO.cone(0.18, 0.7, 5), finM, { pos: [sx * 0.42, 0.32, -0.25], rot: [0.5, 0, sx * -0.9], scale: [1, 1, 0.4] });
    // bigotes / aletas laterales
    add(head, GEO.cone(0.08, 0.95, 5), finM, { pos: [sx * 0.62, 0.05, -0.1], rot: [0.2, 0, sx * -1.35], scale: [1, 1, 0.35] });
    add(head, GEO.box(0.06, 0.34, 0.06), mat(c2, { emissive: c2, emissiveIntensity: 0.8 }), { pos: [sx * 0.2, 0.42, 0.1], rot: [0, 0, sx * 0.5] });
  }
  // Cresta dorsal
  for (let i = 0; i < 4; i++) add(head, GEO.cone(0.16 - i * 0.025, 0.55 - i * 0.06, 4), finM, { pos: [0, 0.46 + i * 0.02, 0.05 - i * 0.26], rot: [-0.25 - i * 0.12, 0, 0], scale: [0.5, 1, 1.2] });
  // Aleta caudal
  const tail = group(body, [Math.sin(1 * Math.PI * 2.1) * 0.5 * 0.82, 0.3, Math.cos(Math.PI * 2.1) * 0.46 - 0.46]);
  for (const sx of [-1, 0, 1]) add(tail, GEO.cone(0.32, 0.95, 6), finM, { pos: [sx * 0.38, -0.05, sx * 0.2], rot: [0.2, 0, sx * (sx === 0 ? 0 : 1.0) + Math.PI], scale: [0.75, 1, 0.22] });
  // Remolinos de agua
  const swirls = [];
  for (let i = 0; i < 3; i++) {
    const sw = group(body, [0, 0.2 + i * 1.05, 0]);
    const ring = new THREE.Mesh(GEO.torus(0.95 - i * 0.14, 0.035, 6, 48), glowMat(c2, 0.55)); ring.rotation.x = Math.PI / 2; sw.add(ring);
    swirls.push(sw);
  }
  for (let i = 0; i < 6; i++) orbiter(rig, i % 2 ? c2 : c1, 1.3 + (i % 3) * 0.28, 1.2 + i * 0.42, 1.1 + i * 0.17, 0.08, i * 1.1);
  rig.parts.head = head; rig.parts.segs = segs; rig.parts.swirls = swirls;
  const glow = glowSprite(c2, 4.2, 0.24); glow.position.set(0, 2.2, 0); body.add(glow);
  return mFinish(B, (B, rig, dt, t) => {
    bossTick(B, rig, dt, t, { bob: 0.04, float: 0.1 });
    for (const sg of segs) sg.s.position.x = sg.baseX + Math.sin(t * 1.9 + sg.ph) * 0.16;
    head.rotation.y = Math.sin(t * 0.9) * 0.26; head.rotation.x = Math.sin(t * 1.3) * 0.08;
    swirls.forEach((sw, i) => { sw.rotation.y = t * (0.7 + i * 0.3) * (i % 2 ? -1 : 1); sw.rotation.x = Math.sin(t + i) * 0.12; });
  });
}

// 3. PLENTIA — dríada de flor carnívora
export function buildPlentia() {
  const B = mb('Plentia', ['#2ed16b', '#e7ff7a', '#123d22'], 3.7);
  const { body, rig, c1, c2, c3 } = B;
  const leafM = mat(c1, { roughness: 0.55, side: THREE.DoubleSide, emissive: c1, emissiveIntensity: 0.16 });
  const darkLeaf = mat('#166b3a', { roughness: 0.7, side: THREE.DoubleSide });
  const petalM = mat('#ff5f9e', { roughness: 0.45, side: THREE.DoubleSide, emissive: '#7a1846', emissiveIntensity: 0.35 });
  // Tallo / torso
  add(body, GEO.cyl(0.3, 0.46, 1.9, 10), mat('#237a3a', { roughness: 0.7 }), { pos: [0, 1.5, 0], cast: true });
  for (let i = 0; i < 5; i++) add(body, GEO.cyl(0.3 - i * 0.02, 0.32 - i * 0.02, 0.07, 10), mat(c2, { roughness: 0.5, emissive: c2, emissiveIntensity: 0.25 }), { pos: [0, 0.8 + i * 0.34, 0] });
  // Falda de hojas
  const skirt = group(body, [0, 0.72, 0]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    const lf = group(skirt, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, -a, 0]);
    add(lf, GEO.sphere(0.36, 12, 8), i % 2 ? leafM : darkLeaf, { pos: [0, -0.22, 0.42], rot: [-0.9, 0, 0], scale: [0.62, 0.16, 1.25], cast: true });
  }
  for (let i = 0; i < 4; i++) add(body, GEO.cone(0.12, 0.9, 6), darkLeaf, { pos: [Math.cos(i * 1.57 + 0.4) * 0.1, 0.25, Math.sin(i * 1.57 + 0.4) * 0.1], rot: [Math.sin(i * 1.57 + 0.4) * 0.5, 0, -Math.cos(i * 1.57 + 0.4) * 0.5], scale: [1, 1, 0.5] });
  // Brazos de enredadera
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(body, [sx * 0.48, 2.25, 0]);
    add(arm, GEO.cyl(0.075, 0.095, 0.78, 7), mat('#2a8f45', { roughness: 0.7 }), { pos: [sx * 0.25, -0.08, 0.1], rot: [0.25, 0, sx * 1.05] });
    add(arm, GEO.cyl(0.065, 0.075, 0.7, 7), mat('#2a8f45', { roughness: 0.7 }), { pos: [sx * 0.62, -0.36, 0.42], rot: [1.15, 0, sx * 0.35] });
    add(arm, GEO.cone(0.14, 0.5, 6), leafM, { pos: [sx * 0.72, -0.56, 0.85], rot: [2.0, 0.3, sx * 0.25], scale: [0.8, 1, 0.35] });
    arms.push(arm);
  }
  // Cabeza floral
  const head = group(body, [0, 3.0, 0.05]);
  add(head, GEO.sphere(0.46, 18, 14), mat('#2a9444', { roughness: 0.55, emissive: c1, emissiveIntensity: 0.2 }), { scale: [1, 0.92, 1] });
  // Pétalos alrededor
  const petals = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const p = group(head, [Math.cos(a) * 0.34, Math.sin(a) * 0.34, -0.12], [0, 0, a]);
    add(p, GEO.sphere(0.32, 12, 8), petalM, { pos: [0.42, 0, 0.1], scale: [1.25, 0.55, 0.16], rot: [0.15, 0, 0], cast: true });
    add(p, GEO.sphere(0.2, 10, 6), mat(c2, { roughness: 0.5, emissive: c2, emissiveIntensity: 0.4 }), { pos: [0.24, 0, 0.13], scale: [0.9, 0.3, 0.1] });
    petals.push({ p, a, dir: i % 2 ? 1 : -1 });
  }
  // Fauces
  const mouth = group(head, [0, 0, 0.2]);
  add(mouth, GEO.sphere(0.33, 16, 12), mat('#3a0d1c', { roughness: 0.6 }), { scale: [1.05, 1, 0.5] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    add(mouth, GEO.cone(0.055, 0.2, 4), mat('#fff3d0', { roughness: 0.4, emissive: '#ffe9a8', emissiveIntensity: 0.3 }), { pos: [Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.16], rot: [0, 0, a - Math.PI / 2] });
  }
  for (const sx of [-1, 1]) {
    add(mouth, GEO.sphere(0.075, 10, 8), mat('#fff36b', { emissive: '#ffe14a', emissiveIntensity: 2.6, roughness: 0.2 }), { pos: [sx * 0.14, 0.24, 0.1] });
    add(mouth, GEO.sphere(0.032, 8, 6), mat('#2a0508'), { pos: [sx * 0.15, 0.24, 0.16] });
  }
  // Zarcillos y esporas
  for (let i = 0; i < 4; i++) orbiter(rig, i % 2 ? c2 : '#ff7ab8', 1.5 + (i % 2) * 0.3, 1.3 + i * 0.5, 1.2 + i * 0.2, 0.085, i * 1.6);
  const glow = glowSprite('#ff7ab8', 3.6, 0.2); glow.position.set(0, 3.0, 0); body.add(glow);
  rig.parts.head = head; rig.parts.mouth = mouth; rig.parts.petals = petals; rig.parts.arms = arms;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.05, bobSpd: 1.5 });
    const open = 0.22 + Math.sin(t * 1.2) * 0.08;
    for (const pt of petals) { pt.p.rotation.y = 0; pt.p.rotation.z = pt.a + open * pt.dir * 0.2; }
    head.rotation.y = Math.sin(t * 0.7) * 0.2;
    arms.forEach((a, i) => { a.rotation.x = Math.sin(t * 1.4 + i * 1.8) * 0.14; a.rotation.z = Math.sin(t * 1.1 + i) * 0.1; });
    mouth.scale.set(1, 1, 1);
    if (pr) {
      const b = pr.bell;
      if (pr.type === 'slam' || pr.type === 'rain') { mouth.scale.set(1 + b * 0.35, 1 + b * 0.35, 1 + b * 1.4); for (const pt of petals) pt.p.rotation.z = pt.a + (open + b * 0.5) * pt.dir * 0.2; head.rotation.x = -0.2 * b; }
      else if (pr.type === 'cast' || pr.type === 'volley') { mouth.scale.set(1 + b * 0.3, 1 + b * 0.3, 1 + b * 0.6); arms.forEach(a => { a.rotation.x = -b * 1.4; }); }
      else if (pr.type === 'hurt') { head.rotation.x = 0.3 * b; body.position.z = -b * 0.3; }
      else if (pr.type === 'charge') { body.rotation.x = 0.45 * b; }
      for (const pt of petals) pt.p.rotation.z += b * 0.1;
    } else { body.rotation.x *= 0.86; body.position.z *= 0.85; head.rotation.x *= 0.9; }
  });
}

// 4. HANK — coloso de las canteras
export function buildHank() {
  const B = mb('Hank', ['#b47b45', '#ffd27f', '#3a2412'], 3.9);
  const { body, rig, c1, c2, c3 } = B;
  const rockA = mat(c1, { roughness: 0.92, metalness: 0.06, flatShading: true });
  const rockB = mat(shadeHex(c1, -0.3), { roughness: 0.95, flatShading: true });
  const rockC = mat(shadeHex(c1, 0.22), { roughness: 0.9, flatShading: true });
  const moss = mat('#4f8c3a', { roughness: 0.95 });
  const glow = mat(c2, { emissive: c2, emissiveIntensity: 2.2, roughness: 0.4 });
  const R = (geo, r, pos, rot = [0, 0, 0], sc = [1, 1, 1], m = rockA) => add(body, geo, m, { pos, rot, scale: sc, cast: true });
  // Piernas
  for (const sx of [-1, 1]) {
    R(GEO.dodeca(0.52), 0, [sx * 0.52, 0.42, 0], [0.3, sx, 0.2], [1, 1.15, 1], rockB);
    R(GEO.dodeca(0.36), 0, [sx * 0.56, 0.92, 0], [sx * 0.4, 0, 0], [0.9, 1.1, 0.9], rockA);
    R(GEO.dodeca(0.42), 0, [sx * 0.6, 0.12, 0.12], [0.2, 0, 0], [1.15, 0.6, 1.35], rockA);
  }
  // Pelvis y torso masivo
  R(GEO.dodeca(0.62), 0, [0, 1.18, 0], [0.2, 0.4, 0], [1.35, 0.7, 0.95], rockB);
  const torso = group(body, [0, 1.95, 0]);
  add(torso, GEO.dodeca(0.92, 0), rockA, { scale: [1.25, 0.95, 0.86], rot: [0.1, 0.3, 0], cast: true });
  add(torso, GEO.dodeca(0.72, 0), rockC, { pos: [0, 0.28, 0.27], scale: [1.12, 0.66, 0.6], rot: [0.2, 0.1, 0.1], cast: true });
  add(torso, GEO.dodeca(0.5, 0), rockB, { pos: [0, -0.25, 0.36], scale: [1.0, 0.72, 0.65], cast: true });
  // Grietas luminosas
  for (let i = 0; i < 5; i++) add(torso, GEO.box(0.07, 0.42 + (i % 2) * 0.2, 0.07), glow, { pos: [-0.42 + i * 0.21, -0.42 - (i % 2) * 0.05, 0.6 - Math.abs(i - 2) * 0.07], rot: [0.2, 0, (i - 2) * 0.3] });
  add(torso, GEO.box(0.56, 0.09, 0.08), glow, { pos: [0, 0.02, 0.63] });
  add(torso, GEO.box(0.09, 0.5, 0.08), glow, { pos: [0.18, -0.22, 0.6], rot: [0, 0, 0.35] });
  // Musgo en hombros
  for (const sx of [-1, 1]) add(torso, GEO.sphere(0.34, 10, 6), moss, { pos: [sx * 0.72, 0.55, -0.08], scale: [1.2, 0.32, 1], rot: [0, 0, sx * -0.25] });
  // Cabeza pequeña incrustada
  const head = group(torso, [0, 0.82, 0.24]);
  add(head, GEO.dodeca(0.36, 0), rockC, { scale: [1, 0.9, 0.95], rot: [0, 0.4, 0], cast: true });
  add(head, GEO.box(0.5, 0.13, 0.24), rockB, { pos: [0, 0.13, 0.2], rot: [0.15, 0, 0] });
  for (const sx of [-1, 1]) add(head, GEO.box(0.13, 0.06, 0.06), glow, { pos: [sx * 0.13, 0.0, 0.33], rot: [0, 0, sx * 0.2] });
  // Brazos gigantes
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 1.0, 0.35, 0]);
    add(arm, GEO.dodeca(0.46, 0), rockC, { pos: [sx * 0.18, 0.05, 0], scale: [1.1, 0.95, 1.05], rot: [0.2, sx, 0.3], cast: true });
    add(arm, GEO.dodeca(0.4, 0), rockA, { pos: [sx * 0.52, -0.42, 0.08], scale: [0.95, 1.3, 0.95], rot: [sx * 0.3, 0.3, sx * -0.25], cast: true });
    add(arm, GEO.dodeca(0.5, 0), rockB, { pos: [sx * 0.62, -0.96, 0.2], scale: [1.12, 1.0, 1.1], rot: [0.5, sx * 0.5, 0], cast: true });
    add(arm, GEO.dodeca(0.36, 0), rockA, { pos: [sx * 0.62, -1.06, 0.55], scale: [1, 0.8, 0.8], cast: true });
    for (let i = -1; i <= 1; i++) add(arm, GEO.box(0.06, 0.3, 0.06), glow, { pos: [sx * (0.72 + i * 0.14), -0.42, 0.42], rot: [0.1, 0, sx * 0.1] });
    arms.push(arm);
  }
  // Fragmentos flotantes
  for (let i = 0; i < 5; i++) orbiter(rig, i % 2 ? c2 : c1, 1.7 + (i % 3) * 0.25, 1.6 + i * 0.36, 0.7 + i * 0.12, 0.16 + (i % 2) * 0.06, i * 1.3);
  rig.parts.torso = torso; rig.parts.arms = arms; rig.parts.head = head;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.03, bobSpd: 1.1, sway: 0.04 });
    torso.rotation.y = Math.sin(t * 0.6) * 0.1; torso.rotation.x = Math.sin(t * 1.1) * 0.025;
    arms[0].rotation.x = Math.sin(t * 1.1) * 0.09; arms[1].rotation.x = -Math.sin(t * 1.1) * 0.09;
    head.rotation.y = Math.sin(t * 0.8 + 1) * 0.2;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'slam') { const raise = p < 0.55 ? Math.sin(p / 0.55 * Math.PI / 2) : 1 - (p - 0.55) / 0.3; arms[0].rotation.x = -raise * 2.6; arms[1].rotation.x = -raise * 2.6; torso.rotation.x = -0.25 * b + (p > 0.62 ? 0.5 * b : 0); body.position.y += p > 0.6 ? -b * 0.12 : 0; }
      else if (pr.type === 'charge') { torso.rotation.x = 0.5 * b; torso.rotation.z = Math.sin(p * 20) * 0.05 * b; arms[0].rotation.x = 1.2 * b; arms[1].rotation.x = 1.2 * b; }
      else if (pr.type === 'rain') { arms[0].rotation.x = -2.3 * b; arms[1].rotation.x = -2.3 * b; head.rotation.x = -0.4 * b; }
      else if (pr.type === 'hurt') { torso.rotation.x = -0.3 * b; body.position.z = -b * 0.25; }
    } else { torso.rotation.x *= 0.88; body.position.z *= 0.85; }
  });
}

// 5. SADI ANA — emperatriz escorpión de la duna
export function buildSadiAna() {
  const B = mb('SadiAna', ['#e0a33e', '#ffe1a0', '#4d2a16'], 3.7);
  const { body, rig, c1, c2, c3 } = B;
  const shell = mat('#c98a2e', { roughness: 0.38, metalness: 0.5 });
  const shellDark = mat('#6e3f1c', { roughness: 0.5, metalness: 0.35 });
  const gold = mat(c2, { roughness: 0.28, metalness: 0.85, emissive: '#7a5410', emissiveIntensity: 0.25 });
  const skin = mat('#b7773f', { roughness: 0.62 });
  const venom = mat('#c6ff4a', { emissive: '#c6ff4a', emissiveIntensity: 2.0, roughness: 0.3 });
  // Cuerpo escorpión (abdomen segmentado)
  const abd = [];
  for (let i = 0; i < 4; i++) {
    const s = group(body, [0, 1.25 - i * 0.07, -0.1 - i * 0.38]);
    add(s, GEO.sphere(0.52 - i * 0.055, 16, 12), shell, { scale: [1.15, 0.72, 1.0], cast: true });
    add(s, GEO.sphere(0.4 - i * 0.045, 14, 10), shellDark, { pos: [0, 0.08, 0], scale: [1.05, 0.62, 0.9] });
    for (const sx of [-1, 1]) add(s, GEO.sphere(0.05, 8, 6), gold, { pos: [sx * 0.34, 0.15, 0.02] });
    abd.push(s);
  }
  // Patas (4 pares)
  const legs = [];
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = 0.18 - i * 0.36;
    const leg = group(body, [sx * 0.48, 1.05, z]);
    add(leg, GEO.capsule(0.07, 0.5, 4, 8), shellDark, { pos: [sx * 0.36, 0.18, 0], rot: [0, 0, sx * -1.05] });
    add(leg, GEO.capsule(0.055, 0.62, 4, 8), shell, { pos: [sx * 0.86, -0.22, 0], rot: [0, 0, sx * 0.4], cast: true });
    add(leg, GEO.cone(0.07, 0.32, 6), shellDark, { pos: [sx * 1.05, -0.65, 0], rot: [0, 0, sx * 0.12] });
    legs.push({ leg, i, sx });
  }
  // Torso humanoide
  const torso = group(body, [0, 1.75, 0.22]);
  add(torso, GEO.cyl(0.28, 0.2, 0.75, 12), skin, { pos: [0, 0.15, 0], cast: true });
  add(torso, GEO.sphere(0.36, 16, 12), shell, { pos: [0, 0.38, 0.05], scale: [1.12, 0.86, 0.78] });
  add(torso, GEO.sphere(0.2, 14, 10), gold, { pos: [0, 0.42, 0.22], scale: [1.2, 0.9, 0.35] });
  add(torso, GEO.torus(0.31, 0.05, 6, 20), gold, { pos: [0, -0.16, 0], rot: [Math.PI / 2, 0, 0] });
  add(torso, GEO.cyl(0.42, 0.46, 0.1, 14), shellDark, { pos: [0, -0.02, 0], scale: [1, 1, 0.85] });
  // Cabeza
  const head = group(torso, [0, 0.78, 0.06]);
  add(head, GEO.sphere(0.25, 16, 12), skin, { scale: [0.92, 1.05, 0.95], cast: true });
  add(head, GEO.sphere(0.265, 14, 10), shellDark, { pos: [0, 0.08, -0.07], scale: [1.02, 0.95, 0.95] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.045, 8, 6), mat('#c6ff4a', { emissive: '#c6ff4a', emissiveIntensity: 2.6 }), { pos: [sx * 0.1, 0.02, 0.22] });
    add(head, GEO.box(0.115, 0.03, 0.03), mat(shellDark.color), { pos: [sx * 0.1, 0.07, 0.24], rot: [0, 0, sx * -0.25] });
    add(head, GEO.sphere(0.05, 8, 6), gold, { pos: [sx * 0.26, -0.05, 0.02] });
  }
  // Corona de oro con aguijón
  add(head, GEO.torus(0.24, 0.035, 6, 20), gold, { pos: [0, 0.24, -0.02], rot: [Math.PI / 2 - 0.12, 0, 0] });
  for (let i = 0; i < 5; i++) { const a = -1.25 + i * 0.62; add(head, GEO.cone(0.045, 0.28 + (i === 2 ? 0.18 : 0), 5), gold, { pos: [Math.sin(a) * 0.25, 0.3, Math.cos(a) * 0.1 - 0.06], rot: [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.55] }); }
  add(head, GEO.box(0.22, 0.05, 0.06), mat('#5a1a1a', { roughness: 0.6 }), { pos: [0, -0.11, 0.23] });
  // Clavos y brazos
  const claws = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 0.36, 0.48, 0.05]);
    add(arm, GEO.sphere(0.17, 12, 8), shell, { scale: [1.1, 0.7, 1.0], cast: true });
    add(arm, GEO.capsule(0.075, 0.4, 4, 8), skin, { pos: [sx * 0.22, -0.1, 0.22], rot: [0.9, 0, sx * -0.55] });
    const claw = group(arm, [sx * 0.36, -0.28, 0.6]);
    add(claw, GEO.sphere(0.2, 12, 10), shell, { scale: [1, 0.8, 1.25], cast: true });
    add(claw, GEO.sphere(0.16, 10, 8), gold, { pos: [sx * 0.12, 0, 0.1], scale: [0.8, 0.7, 1.1] });
    const finger = add(claw, GEO.cone(0.1, 0.62, 6), shellDark, { pos: [sx * 0.02, 0.14, 0.42], rot: [1.15, 0, 0] });
    add(claw, GEO.sphere(0.05, 8, 6), venom, { pos: [sx * 0.02, 0.38, 0.78] });
    claws.push({ arm, claw, finger, sx });
  }
  // Cola arqueada con aguijón
  const tailSegs = [];
  let pz = -1.25, py = 1.25;
  for (let i = 0; i < 7; i++) {
    const ang = 0.28 + i * 0.28;
    const seg = group(body, [0, py + Math.cos(ang) * 0.15, pz - Math.sin(ang) * 0.15]);
    add(seg, GEO.sphere(0.34 - i * 0.03, 14, 10), i % 2 ? shellDark : shell, { scale: [0.95, 0.9, 1.25], cast: true });
    add(seg, GEO.sphere(0.05, 8, 6), gold, { pos: [0, 0.26 - i * 0.02, 0.1] });
    py += Math.cos(ang) * 0.42; pz += -Math.sin(ang) * 0.42 + i * 0.16;
    tailSegs.push({ seg, ph: i * 0.5 });
  }
  const stinger = group(body, [0, py + 0.3, pz + 0.55]);
  add(stinger, GEO.sphere(0.38, 14, 10), shellDark, { scale: [1, 0.95, 1.15], cast: true });
  add(stinger, GEO.cone(0.16, 0.95, 7), mat('#2a150a', { roughness: 0.5, metalness: 0.4 }), { pos: [0, -0.15, 0.55], rot: [1.9, 0, 0], cast: true });
  add(stinger, GEO.sphere(0.11, 10, 8), venom, { pos: [0, -0.58, 0.82] });
  stinger.rotation.x = 0.55;
  for (let i = 0; i < 4; i++) orbiter(rig, i % 2 ? '#c6ff4a' : c1, 1.6 + (i % 2) * 0.35, 1.8 + i * 0.4, 1.1 + i * 0.15, 0.075, i * 1.5);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.claws = claws; rig.parts.tailSegs = tailSegs; rig.parts.stinger = stinger; rig.parts.legs = legs; rig.parts.abd = abd;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.035, bobSpd: 1.8, sway: 0.03 });
    torso.rotation.y = Math.sin(t * 0.7) * 0.12; head.rotation.y = Math.sin(t * 0.9 + 0.5) * 0.22;
    tailSegs.forEach((s, i) => { s.seg.position.x = Math.sin(t * 1.3 + s.ph) * 0.08; });
    stinger.rotation.x = 0.55 + Math.sin(t * 1.4) * 0.12; stinger.position.x = Math.sin(t * 1.3 + 3.5) * 0.08;
    legs.forEach(l => { l.leg.rotation.x = Math.sin(t * 2.2 + l.i * 1.5 + l.sx) * 0.1; });
    for (const c of claws) { c.arm.rotation.x = Math.sin(t * 1.2 + c.sx) * 0.08; c.finger.rotation.x = 1.15 + Math.sin(t * 2.3 + c.sx) * 0.2; }
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'charge') { torso.rotation.x = 0.35 * b; claws.forEach(c => { c.arm.rotation.x = -1.3 * b; c.claw.position.z = 0.6 + b * 0.25; }); }
      else if (pr.type === 'slam') { stinger.rotation.x = 0.55 - b * 1.4; stinger.position.z += b * 0.5; torso.rotation.x = 0.25 * b; }
      else if (pr.type === 'volley' || pr.type === 'cast') { torso.rotation.x = -0.2 * b; stinger.rotation.x = 0.55 - b * 1.0; head.rotation.x = -0.3 * b; }
      else if (pr.type === 'rain') { stinger.rotation.x = 0.55 - b * 1.6; tails: stinger.scale.setScalar(1 + b * 0.2); }
      else if (pr.type === 'hurt') { torso.rotation.x = -0.3 * b; body.position.z = -b * 0.25; }
    } else { torso.rotation.x *= 0.86; body.position.z *= 0.86; stinger.position.z = (pz + 0.55); stinger.scale.setScalar(1); }
  });
}

// 6. YUN — núcleo de tormenta estática
export function buildYun() {
  const B = mb('Yun', ['#33e6ff', '#fff36b', '#0b1b4d'], 3.5);
  const { body, rig, c1, c2, c3 } = B;
  const shell = mat('#23408a', { roughness: 0.3, metalness: 0.8 });
  const coreM = mat(c1, { emissive: c1, emissiveIntensity: 2.4, roughness: 0.2 });
  const bolt = mat(c2, { emissive: c2, emissiveIntensity: 2.8, roughness: 0.2 });
  // Núcleo
  const core = group(body, [0, 2.35, 0]);
  add(core, GEO.ico(0.52, 1), coreM, { cast: true });
  add(core, GEO.ico(0.64, 0), glowMat(c1, 0.28));
  const halo = glowSprite(c1, 4.4, 0.42); halo.position.set(0, 2.35, 0); body.add(halo);
  // Anillos giroscópicos
  const rings = [];
  const ringDefs = [[1.02, 0.055, c1, '#7ff5ff'], [1.28, 0.045, c2, '#ffffff'], [1.5, 0.035, c1, '#4db6ff']];
  for (const [r, tube, col, glowc] of ringDefs) {
    const rg = group(body, [0, 2.35, 0]);
    const mesh = new THREE.Mesh(GEO.torus(r, tube, 8, 60), mat(col, { metalness: 0.85, roughness: 0.25, emissive: glowc, emissiveIntensity: 1.3 }));
    mesh.castShadow = true; rg.add(mesh);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; add(rg, GEO.box(0.16, 0.16, 0.16), bolt, { pos: [Math.cos(a) * r, Math.sin(a) * r, 0] }); }
    rings.push(rg);
  }
  // Tormenta de segmentos y rayos
  const bolts = [];
  for (let i = 0; i < 7; i++) {
    const bg = group(body, [Math.cos(i * 0.9) * 0.85, 1.3 + (i % 3) * 0.6, Math.sin(i * 0.9) * 0.85]);
    const bm = add(bg, GEO.box(0.07, 0.34 + (i % 2) * 0.16, 0.07), bolt, { rot: [0, 0, i * 0.7] });
    add(bg, GEO.box(0.06, 0.28, 0.06), bolt, { pos: [0.12, 0.22, 0], rot: [0, 0, -0.9] });
    bolts.push({ bg, bm, ph: i * 0.9, y: 1.3 + (i % 3) * 0.6 });
  }
  // Guanteletes flotantes
  const fists = [];
  for (const sx of [-1, 1]) {
    const f = group(body, [sx * 1.35, 1.75, 0.25]);
    add(f, GEO.box(0.46, 0.5, 0.46), shell, { cast: true });
    add(f, GEO.box(0.52, 0.16, 0.52), mat(c2, { metalness: 0.8, roughness: 0.25, emissive: c2, emissiveIntensity: 0.7 }), { pos: [0, 0.22, 0] });
    add(f, GEO.box(0.36, 0.24, 0.54), mat(c1, { metalness: 0.7, roughness: 0.3, emissive: c1, emissiveIntensity: 1.4 }), { pos: [0, -0.18, 0.08] });
    for (let k = -1; k <= 1; k++) add(f, GEO.box(0.1, 0.16, 0.14), bolt, { pos: [k * 0.13, -0.36, 0.22] });
    add(f, GEO.torus(0.3, 0.04, 6, 20), glowMat(c1, 0.7), { rot: [Math.PI / 2, 0, 0], pos: [0, -0.34, 0] });
    fists.push({ f, sx });
  }
  // Piernas de energía / pedestal de rayos
  for (const sx of [-1, 1]) {
    add(body, GEO.cone(0.2, 1.1, 6), mat(c3, { emissive: c1, emissiveIntensity: 0.9, roughness: 0.4, transparent: true, opacity: 0.85 }), { pos: [sx * 0.34, 0.62, 0], rot: [Math.PI + sx * 0.14, 0, sx * -0.16] });
    add(body, GEO.box(0.4, 0.16, 0.6), shell, { pos: [sx * 0.38, 0.1, 0.1], cast: true });
  }
  // Base de energía
  const base = group(body, [0, 0.06, 0]);
  const r1 = new THREE.Mesh(GEO.torus(1.05, 0.05, 6, 56), glowMat(c1, 0.65)); r1.rotation.x = Math.PI / 2; base.add(r1);
  const r2 = new THREE.Mesh(GEO.torus(0.72, 0.035, 6, 48), glowMat(c2, 0.55)); r2.rotation.x = Math.PI / 2; base.add(r2);
  for (let i = 0; i < 3; i++) orbiter(rig, i % 2 ? c2 : c1, 1.35 + i * 0.3, 1.4 + i * 0.7, 1.6 + i * 0.4, 0.12, i * 2.1);
  rig.parts.core = core; rig.parts.rings = rings; rig.parts.bolts = bolts; rig.parts.fists = fists; rig.parts.base = base; rig.parts.halo = halo;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.02, float: 0.1 });
    core.position.y = 2.35 + Math.sin(t * 2.2) * 0.05;
    rings[0].rotation.set(t * 0.9, t * 0.6, 0.4); rings[1].rotation.set(t * 0.5 + 1, 0.3, t * -1.1); rings[2].rotation.set(0.9, t * 0.8, t * 0.5);
    rings.forEach((rg, i) => rg.position.y = core.position.y);
    bolts.forEach((b, i) => { b.bg.position.y = b.y + Math.sin(t * 2.4 + i) * 0.18; b.bg.rotation.y = t * (1.1 + i * 0.13); b.bm.scale.y = 0.7 + Math.abs(Math.sin(t * 14 + i * 2.3)) * 0.9; });
    fists.forEach(({ f, sx }, i) => { f.position.y = 1.75 + Math.sin(t * 1.8 + i * 1.5) * 0.18; f.rotation.z = Math.sin(t * 1.2 + i) * 0.12; });
    base.rotation.y = t * 0.5;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { fists.forEach(f => { f.f.position.z = 0.25 + b * 0.7; f.f.rotation.x = -b * 0.6; }); core.scale.setScalar(1 + b * 0.35); }
      else if (pr.type === 'spiral') { rings.forEach((rg, i) => { rg.rotation.z += p * (i % 2 ? -1 : 1) * 8; rg.scale.setScalar(1 + b * 0.35); }); core.scale.setScalar(1 + b * 0.4); }
      else if (pr.type === 'charge') { body.rotation.x = 0.5 * b; fists.forEach(f => { f.f.position.z = 0.25 + b * 1.1; }); }
      else if (pr.type === 'hurt') { body.position.z = -b * 0.3; core.scale.setScalar(1 - b * 0.2); rings.forEach(rg => rg.rotation.x += Math.sin(p * 30) * 0.1); }
    } else { body.rotation.x *= 0.86; body.position.z *= 0.86; core.scale.setScalar(1); fists.forEach(f => { f.f.position.z += (0.25 - f.f.position.z) * 0.2; f.f.rotation.x *= 0.85; }); }
  });
}

// 7. OLIGHT — paladín del alba eterna
export function buildOlight() {
  const B = mb('Olight', ['#ffd166', '#fffbe0', '#8a5a12'], 3.9);
  const { body, rig, c1, c2, c3 } = B;
  const armor = mat('#e9d28a', { roughness: 0.26, metalness: 0.88 });
  const armorD = mat('#8f6a22', { roughness: 0.35, metalness: 0.8 });
  const white = mat('#fff7dc', { roughness: 0.45, emissive: '#ffe9a8', emissiveIntensity: 0.4, side: THREE.DoubleSide });
  const gold = mat(c1, { roughness: 0.22, metalness: 0.92, emissive: '#6a4408', emissiveIntensity: 0.4 });
  const glow = mat(c2, { emissive: c2, emissiveIntensity: 2.6, roughness: 0.2 });
  // Piernas
  for (const sx of [-1, 1]) {
    add(body, GEO.capsule(0.16, 0.62, 4, 10), armorD, { pos: [sx * 0.24, 0.62, 0], cast: true });
    add(body, GEO.sphere(0.2, 12, 8), armor, { pos: [sx * 0.28, 0.92, 0.08], scale: [1, 1.1, 1.1], cast: true });
    add(body, GEO.box(0.26, 0.34, 0.42), armor, { pos: [sx * 0.24, 0.22, 0.08], cast: true });
    add(body, GEO.box(0.28, 0.08, 0.46), gold, { pos: [sx * 0.24, 0.12, 0.1] });
  }
  // Túnica
  add(body, GEO.cone(0.36, 1.0, 10, 1), white, { pos: [0, 1.1, -0.06], scale: [1, 1, 0.8] });
  add(body, GEO.box(0.2, 1.0, 0.05), mat(c1, { roughness: 0.5, emissive: '#7a5a1a', emissiveIntensity: 0.5 }), { pos: [0, 1.12, 0.3], rot: [-0.06, 0, 0] });
  // Torso
  const torso = group(body, [0, 1.85, 0]);
  add(torso, GEO.cyl(0.42, 0.3, 0.78, 12), armor, { cast: true });
  add(torso, GEO.sphere(0.44, 18, 12), armor, { pos: [0, 0.32, 0.02], scale: [1.14, 0.75, 0.78], cast: true });
  add(torso, GEO.octa(0.17), glow, { pos: [0, 0.26, 0.36], scale: [1, 1.25, 0.45] });
  add(torso, GEO.torus(0.2, 0.045, 6, 24), gold, { pos: [0, 0.26, 0.36], scale: [1, 1.25, 0.5] });
  add(torso, GEO.torus(0.36, 0.055, 6, 22), gold, { pos: [0, -0.1, 0], rot: [Math.PI / 2, 0, 0] });
  // Charreteras / alas doradas
  const wings = [];
  for (const sx of [-1, 1]) {
    add(torso, GEO.sphere(0.3, 14, 10), armor, { pos: [sx * 0.58, 0.42, 0], scale: [1.25, 0.72, 1.12], cast: true });
    add(torso, GEO.torus(0.27, 0.045, 6, 20), gold, { pos: [sx * 0.64, 0.42, 0], rot: [0, 0, sx * 1.1] });
    const wg = group(torso, [sx * 0.3, 0.25, -0.3]);
    for (let k = 0; k < 5; k++) {
      const len = 1.15 - Math.abs(k - 1.5) * 0.18;
      add(wg, GEO.sphere(0.2, 10, 6), k % 2 ? white : mat(c1, { roughness: 0.4, emissive: c1, emissiveIntensity: 0.7, side: THREE.DoubleSide }), { pos: [sx * (0.35 + k * 0.14), 0.3 + k * 0.16, -0.06 - k * 0.03], rot: [0.15, sx * -0.3, sx * (-0.75 - k * 0.12)], scale: [1.55, 0.24, 0.18 + len * 0.08] });
    }
    wings.push(wg);
  }
  // Cabeza con yelmo alado
  const head = group(torso, [0, 0.84, 0.04]);
  add(head, GEO.sphere(0.24, 16, 12), armor, { scale: [0.95, 1.05, 1], cast: true });
  add(head, GEO.box(0.3, 0.2, 0.16), armorD, { pos: [0, -0.08, 0.16] });
  add(head, GEO.box(0.32, 0.07, 0.08), glow, { pos: [0, 0.03, 0.22] });
  add(head, GEO.box(0.1, 0.22, 0.34), gold, { pos: [0, 0.26, -0.02] });
  for (const sx of [-1, 1]) add(head, GEO.cone(0.1, 0.44, 5), gold, { pos: [sx * 0.28, 0.2, -0.02], rot: [0, 0, sx * -1.0], scale: [0.6, 1, 1.3] });
  // Halo
  const haloG = group(torso, [0, 1.42, -0.05], [Math.PI / 2, 0, 0]);
  const halo = new THREE.Mesh(GEO.torus(0.5, 0.035, 8, 56), mat(c2, { emissive: c2, emissiveIntensity: 2.6, roughness: 0.2 }));
  haloG.add(halo);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(haloG, GEO.cone(0.035, 0.3, 4), glowMat(c1, 0.9), { pos: [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0], rot: [0, 0, a - Math.PI / 2] }); }
  // Lanza del amanecer (mover al lado derecho)
  const armR = group(torso, [-0.55, 0.28, 0.02]);
  add(armR, GEO.capsule(0.12, 0.42, 4, 8), armor, { pos: [-0.14, -0.25, 0.12], rot: [0.9, 0, 0.3], cast: true });
  add(armR, GEO.sphere(0.15, 12, 8), armorD, { pos: [-0.26, -0.55, 0.38] });
  const spear = group(armR, [-0.26, -0.55, 0.4], [-0.08, 0, 0.07]);
  add(spear, GEO.cyl(0.04, 0.045, 3.6, 8), mat('#6a4a2a', { roughness: 0.6 }), { pos: [0, 0.8, 0], cast: true });
  add(spear, GEO.cyl(0.05, 0.05, 0.5, 8), gold, { pos: [0, 2.45, 0] });
  add(spear, GEO.sphere(0.16, 12, 10), glow, { pos: [0, 2.78, 0], scale: [0.85, 1.5, 0.5] });
  add(spear, GEO.sphere(0.3, 12, 10), glowMat(c2, 0.3), { pos: [0, 2.78, 0], scale: [0.85, 1.6, 0.6] });
  for (const sx of [-1, 1]) add(spear, GEO.cone(0.1, 0.55, 5), gold, { pos: [sx * 0.16, 2.5, 0], rot: [0, 0, sx * -0.65] });
  const spearGlow = glowSprite(c2, 2.6, 0.7); spearGlow.position.set(0, 2.8, 0); spear.add(spearGlow);
  // Escudo izquierdo
  const armL = group(torso, [0.55, 0.28, 0.02]);
  add(armL, GEO.capsule(0.12, 0.42, 4, 8), armor, { pos: [0.14, -0.25, 0.12], rot: [0.9, 0, -0.3], cast: true });
  const shield = group(armL, [0.3, -0.42, 0.42], [0.1, -0.25, 0]);
  add(shield, GEO.cyl(0.46, 0.46, 0.08, 20), armor, { rot: [Math.PI / 2, 0, 0], scale: [1, 1.12, 1], cast: true });
  add(shield, GEO.cyl(0.36, 0.36, 0.1, 20), white, { rot: [Math.PI / 2, 0, 0], pos: [0, 0, 0.02], scale: [1, 1.12, 1] });
  add(shield, GEO.octa(0.17), glow, { pos: [0, 0, 0.1], scale: [1, 1.4, 0.4] });
  add(shield, GEO.torus(0.42, 0.04, 6, 28), gold, { rot: [Math.PI / 2, 0, 0], scale: [1, 1.12, 1] });
  for (let i = 0; i < 5; i++) orbiter(rig, i % 2 ? c2 : c1, 1.5 + (i % 3) * 0.3, 1.2 + i * 0.55, 0.8 + i * 0.13, 0.08, i * 1.2);
  const gl = glowSprite(c1, 5, 0.24); gl.position.set(0, 2.4, -0.3); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.spear = spear; rig.parts.spearArm = armR; rig.parts.shieldArm = armL; rig.parts.wings = wings; rig.parts.haloG = haloG;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.03, float: 0.06, sway: 0.02 });
    torso.rotation.y = Math.sin(t * 0.6) * 0.1;
    haloG.rotation.z = t * 0.7;
    wings.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.3 + i * 1.8) * 0.08; w.rotation.y = (i === 0 ? 1 : -1) * (0.1 + Math.sin(t * 1.1) * 0.08); });
    head.rotation.y = Math.sin(t * 0.7) * 0.16;
    spear.rotation.z = 0.07 + Math.sin(t * 0.9) * 0.03;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'slam' || pr.type === 'charge') { armR.rotation.x = -1.5 * b; armR.rotation.z = -0.5 * b; spear.rotation.x = -0.9 * b; body.rotation.x = 0.28 * b; armL.rotation.x = 0.5 * b; }
      else if (pr.type === 'cast' || pr.type === 'rain' || pr.type === 'beam') { armR.rotation.x = -2.5 * b; spear.rotation.x = -0.45 * b; armL.rotation.x = -1.4 * b; spearGlow.scale.setScalar(2.6 + b * 2.6); haloG.scale.setScalar(1 + b * 0.35); wings.forEach(w => w.scale.setScalar(1 + b * 0.25)); }
      else if (pr.type === 'hurt') { body.rotation.x = -0.25 * b; body.position.z = -b * 0.28; }
    } else { body.rotation.x *= 0.86; body.position.z *= 0.86; armR.rotation.x *= 0.85; armR.rotation.z *= 0.85; armL.rotation.x *= 0.85; spear.rotation.x *= 0.85; haloG.scale.setScalar(1); wings.forEach(w => w.scale.setScalar(1)); spearGlow.scale.setScalar(2.6); }
  });
}

// 8. DARKOR — caballero del velo negro
export function buildDarkor() {
  const B = mb('Darkor', ['#6d3cff', '#e05bff', '#160a2e'], 3.8);
  const { body, rig, c1, c2, c3 } = B;
  const plate = mat('#1c1630', { roughness: 0.42, metalness: 0.82 });
  const plateL = mat('#3a2a66', { roughness: 0.35, metalness: 0.8 });
  const trim = mat(c1, { roughness: 0.3, metalness: 0.6, emissive: c1, emissiveIntensity: 0.8 });
  const edge = mat(c2, { roughness: 0.25, metalness: 0.5, emissive: c2, emissiveIntensity: 1.8 });
  const cloak = mat('#120a24', { roughness: 0.9, side: THREE.DoubleSide });
  // Piernas
  for (const sx of [-1, 1]) {
    add(body, GEO.capsule(0.17, 0.62, 4, 10), plate, { pos: [sx * 0.25, 0.66, 0], cast: true });
    add(body, GEO.sphere(0.21, 12, 8), plateL, { pos: [sx * 0.28, 0.98, 0.08], scale: [1.05, 1.05, 1.1], cast: true });
    add(body, GEO.box(0.28, 0.32, 0.44), plate, { pos: [sx * 0.25, 0.22, 0.08], cast: true });
    add(body, GEO.cone(0.08, 0.28, 5), trim, { pos: [sx * 0.25, 0.98, 0.3], rot: [1.2, 0, 0] });
  }
  // Túnica oscura
  add(body, GEO.cone(0.42, 1.15, 8), mat('#241338', { roughness: 0.85, side: THREE.DoubleSide }), { pos: [0, 1.15, -0.06], scale: [1, 1, 0.78] });
  // Capa rasgada
  const cape = group(body, [0, 2.3, -0.28]);
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.4;
    add(cape, GEO.plane(0.5, 1.9 + Math.abs(i - 2) * -0.2, 1, 4), cloak, { pos: [Math.sin(a) * 0.62, -0.95, -Math.cos(a) * 0.3 - 0.08], rot: [0.22, a, Math.sin(a) * 0.1], scale: [1, 1, 1] });
  }
  for (let i = 0; i < 5; i++) add(cape, GEO.cone(0.12, 0.4, 4), cloak, { pos: [(i - 2) * 0.28, -1.92 - (i % 2) * 0.12, -0.34], rot: [Math.PI + 0.2, 0, 0], scale: [1, 1, 0.3] });
  // Torso
  const torso = group(body, [0, 1.88, 0]);
  add(torso, GEO.cyl(0.4, 0.29, 0.76, 10), plate, { cast: true });
  add(torso, GEO.sphere(0.42, 18, 12), plateL, { pos: [0, 0.32, 0.02], scale: [1.16, 0.72, 0.8], cast: true });
  add(torso, GEO.dodeca(0.2, 0), trim, { pos: [0, 0.28, 0.34], scale: [1, 1.3, 0.4] });
  add(torso, GEO.octa(0.11), edge, { pos: [0, 0.28, 0.42] });
  for (let i = 0; i < 4; i++) add(torso, GEO.box(0.34 - i * 0.02, 0.045, 0.06), trim, { pos: [0, -0.05 - i * 0.13, 0.36 - i * 0.025] });
  add(torso, GEO.torus(0.37, 0.055, 6, 22), mat('#2a1a4a', { metalness: 0.8, roughness: 0.4 }), { pos: [0, -0.1, 0], rot: [Math.PI / 2, 0, 0] });
  // Hombreras con pinchos
  for (const sx of [-1, 1]) {
    add(torso, GEO.sphere(0.31, 14, 10), plate, { pos: [sx * 0.58, 0.42, 0], scale: [1.25, 0.72, 1.12], cast: true });
    add(torso, GEO.cone(0.1, 0.52, 6), trim, { pos: [sx * 0.72, 0.74, 0], rot: [0, 0, sx * -0.5] });
    add(torso, GEO.cone(0.075, 0.36, 6), plateL, { pos: [sx * 0.52, 0.72, 0.16], rot: [0.35, 0, sx * -0.2] });
    add(torso, GEO.torus(0.28, 0.04, 6, 20), trim, { pos: [sx * 0.64, 0.42, 0], rot: [0, 0, sx * 1.15] });
  }
  // Yelmo con cuernos
  const head = group(torso, [0, 0.82, 0.05]);
  add(head, GEO.sphere(0.25, 16, 12), plate, { scale: [0.92, 1.08, 1.02], cast: true });
  add(head, GEO.box(0.3, 0.2, 0.2), plateL, { pos: [0, -0.08, 0.14] });
  add(head, GEO.box(0.36, 0.06, 0.08), edge, { pos: [0, 0.03, 0.23], rot: [0, 0, 0] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.055, 10, 8), edge, { pos: [sx * 0.13, 0.08, 0.21] });
    // cuernos curvos
    const h1 = add(head, GEO.cyl(0.035, 0.085, 0.5, 7), plateL, { pos: [sx * 0.34, 0.38, 0], rot: [0, 0, sx * -0.55] });
    add(head, GEO.cone(0.04, 0.42, 6), trim, { pos: [sx * 0.56, 0.72, 0], rot: [0, 0, sx * -0.12] });
  }
  add(head, GEO.box(0.12, 0.3, 0.35), plateL, { pos: [0, 0.28, -0.02], rot: [0.2, 0.8, 0] });
  // Brazos con dos hojas gemelas
  const blades = [];
  const armDefs = [[-1, 0.35, 0.95], [1, -0.35, -0.95]];
  for (const [sx] of [[-1], [1]]) {
    const arm = group(torso, [sx * 0.58, 0.3, 0.04]);
    add(arm, GEO.capsule(0.125, 0.42, 4, 8), plate, { pos: [sx * 0.16, -0.3, 0.14], rot: [0.75, 0, sx * -0.35], cast: true });
    add(arm, GEO.sphere(0.15, 12, 8), plateL, { pos: [sx * 0.28, -0.56, 0.42] });
    const sword = group(arm, [sx * 0.3, -0.58, 0.46]);
    add(sword, GEO.cyl(0.04, 0.045, 0.46, 8), mat('#241634', { roughness: 0.7 }), { pos: [0, 0.05, 0] });
    add(sword, GEO.box(0.4, 0.075, 0.12), trim, { pos: [0, 0.3, 0], rot: [0, 0, sx * 0.12] });
    add(sword, GEO.octa(0.08), edge, { pos: [0, 0.3, 0.08] });
    const blade = add(sword, GEO.box(0.16, 1.35, 0.045), mat('#2a1a4e', { metalness: 0.9, roughness: 0.2, emissive: '#1a0a3a', emissiveIntensity: 0.8 }), { pos: [sx * 0.09, 0.98, 0], rot: [0, 0, sx * 0.18], cast: true });
    add(sword, GEO.box(0.045, 1.25, 0.06), edge, { pos: [sx * 0.12, 0.96, 0.02], rot: [0, 0, sx * 0.18] });
    add(sword, GEO.cone(0.115, 0.32, 4), mat('#2a1a4e', { metalness: 0.9, roughness: 0.2 }), { pos: [sx * 0.3, 1.68, 0], rot: [0, 0, sx * 0.18 + Math.PI], scale: [1, 1, 0.3] });
    const sg = glowSprite(c2, 2.0, 0.45); sg.position.set(sx * 0.15, 1.2, 0); sword.add(sg);
    blades.push({ arm, sword, sx });
  }
  for (let i = 0; i < 6; i++) orbiter(rig, i % 2 ? c2 : c1, 1.5 + (i % 3) * 0.28, 1.0 + i * 0.42, 1.0 + i * 0.15, 0.08, i * 1.05);
  const gl = glowSprite(c1, 4.6, 0.22); gl.position.set(0, 2.0, 0); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.blades = blades; rig.parts.cape = cape;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.03, float: 0.05, sway: 0.03 });
    torso.rotation.y = Math.sin(t * 0.7) * 0.14; head.rotation.y = Math.sin(t * 0.9 + 0.4) * 0.22;
    cape.rotation.x = 0.08 + Math.sin(t * 1.6) * 0.06; cape.rotation.z = Math.sin(t * 1.1) * 0.04;
    blades.forEach((b, i) => { b.arm.rotation.x = Math.sin(t * 1.3 + i * 2) * 0.1; b.sword.rotation.z = Math.sin(t * 1.1 + i) * 0.08; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'charge') { body.rotation.x = 0.5 * b; blades.forEach(bl => { bl.arm.rotation.x = -0.8 * b; bl.sword.rotation.x = -1.1 * b; }); }
      else if (pr.type === 'volley' || pr.type === 'cast') { blades.forEach((bl, i) => { bl.arm.rotation.x = -1.6 * b; bl.sword.rotation.x = -0.8 * b; bl.sword.rotation.z = bl.sx * (0.4 + b * 0.5); }); }
      else if (pr.type === 'spiral') { body.rotation.y = p * TAU * 2; blades.forEach((bl, i) => { bl.arm.rotation.z = bl.sx * (0.4 + b * 1.2); bl.arm.rotation.x = -0.9 * b; }); }
      else if (pr.type === 'slam') { blades.forEach(bl => { bl.arm.rotation.x = -2.2 * b; }); body.rotation.x = 0.3 * b; }
      else if (pr.type === 'hurt') { body.rotation.x = -0.25 * b; body.position.z = -b * 0.28; }
      cape.rotation.x += b * 0.3;
    } else { body.rotation.x *= 0.86; body.position.z *= 0.86; blades.forEach(bl => { bl.arm.rotation.x *= 0.88; bl.arm.rotation.z *= 0.88; bl.sword.rotation.x *= 0.86; bl.sword.rotation.z *= 0.88; }); body.rotation.y = 0; }
  });
}

// 9. MALFAMIA — bufón de la fortuna rota
export function buildMalfamia() {
  const B = mb('Malfamia', ['#4fe08a', '#ffd166', '#4a143f'], 3.6);
  const { body, rig, c1, c2, c3 } = B;
  const purple = mat('#4a1a5e', { roughness: 0.62 }), green = mat(c1, { roughness: 0.55, emissive: '#145a34', emissiveIntensity: 0.3 });
  const gold = mat(c2, { roughness: 0.25, metalness: 0.9 }), bone = mat('#f4ead2', { roughness: 0.55 });
  const red = mat('#d92f5a', { roughness: 0.55 });
  // Piernas con zapatos de bufón
  for (const sx of [-1, 1]) {
    const leg = group(body, [sx * 0.26, 1.0, 0]);
    add(leg, GEO.capsule(0.13, 0.42, 4, 8), sx > 0 ? purple : green, { pos: [0, -0.3, 0], cast: true });
    add(leg, GEO.sphere(0.2, 12, 8), gold, { pos: [0, -0.62, 0.02], scale: [1, 0.8, 1] });
    add(leg, GEO.cone(0.16, 0.58, 8), sx > 0 ? red : gold, { pos: [sx * 0.16, -0.66, 0.24], rot: [1.35, 0, sx * -0.75], cast: true });
    add(leg, GEO.sphere(0.07, 8, 6), gold, { pos: [sx * 0.42, -0.54, 0.56] });
  }
  // Torso dividido en dos colores
  const torso = group(body, [0, 1.82, 0]);
  add(torso, GEO.sphere(0.46, 18, 12), purple, { pos: [-0.13, 0, 0], scale: [0.75, 1.15, 0.8], cast: true });
  add(torso, GEO.sphere(0.46, 18, 12), green, { pos: [0.13, 0, 0], scale: [0.75, 1.15, 0.8], cast: true });
  add(torso, GEO.sphere(0.075, 10, 8), gold, { pos: [-0.2, 0.14, 0.35] });
  add(torso, GEO.sphere(0.075, 10, 8), gold, { pos: [0.2, 0.24, 0.35] });
  add(torso, GEO.sphere(0.075, 10, 8), gold, { pos: [0.0, -0.1, 0.38] });
  // Cuello con gorguera de puntas
  const ruff = group(body, [0, 2.36, 0]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    add(ruff, GEO.cone(0.14, 0.42, 5), i % 2 ? red : gold, { pos: [Math.cos(a) * 0.34, 0.02, Math.sin(a) * 0.34], rot: [Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25], scale: [1, 1, 0.55] });
  }
  // Cabeza con máscara sonriente
  const head = group(body, [0, 2.82, 0.02]);
  add(head, GEO.sphere(0.32, 18, 14), bone, { scale: [0.95, 1.05, 0.92], cast: true });
  add(head, GEO.sphere(0.285, 16, 12), mat('#e8dcc0', { roughness: 0.6 }), { pos: [0, -0.02, 0.06], scale: [0.95, 1.06, 0.9] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.075, 10, 8), mat('#120a18', { roughness: 0.3 }), { pos: [sx * 0.13, 0.07, 0.27], scale: [1, 1.25, 0.5] });
    add(head, GEO.sphere(0.034, 8, 6), mat(c1, { emissive: c1, emissiveIntensity: 2.6 }), { pos: [sx * 0.13, 0.07, 0.31] });
    add(head, GEO.cone(0.06, 0.2, 4), purple, { pos: [sx * 0.13, 0.24, 0.27], rot: [0.35, 0, sx * -0.35] });
    add(head, GEO.sphere(0.07, 8, 6), red, { pos: [sx * 0.24, -0.05, 0.22], scale: [1.2, 0.8, 0.4] });
  }
  add(head, GEO.torus(0.15, 0.035, 6, 20, Math.PI), mat('#2a0d25', { roughness: 0.5 }), { pos: [0, -0.04, 0.29], rot: [0, 0, Math.PI] });
  // Sombrero de bufón de tres puntas
  const hat = group(head, [0, 0.28, 0]);
  add(hat, GEO.cyl(0.3, 0.33, 0.22, 12), purple, { pos: [0, 0.08, 0] });
  add(hat, GEO.torus(0.31, 0.05, 6, 22), gold, { pos: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0] });
  const horns = [[-0.9, 0, red, 0.95], [0.9, 0, green, 0.95], [0, 1, purple, 1.0]];
  horns.forEach(([dx, dz, m, len], i) => {
    const h = group(hat, [0, 0.16, 0], [dz * 0.9, 0, dx * 0.75]);
    add(h, GEO.cone(0.17, len, 8), m, { pos: [0, len * 0.42, 0], rot: [0, 0, 0], cast: true });
    add(h, GEO.sphere(0.09, 10, 8), gold, { pos: [0, len * 0.95, 0] });
  });
  // Cuatro brazos
  const arms = [];
  const armCfg = [[-1, 0.42, purple], [1, 0.42, green], [-1, -0.05, green], [1, -0.05, purple]];
  armCfg.forEach(([sx, y, m], i) => {
    const arm = group(torso, [sx * 0.42, y, 0]);
    add(arm, GEO.capsule(0.09, 0.46, 4, 8), m, { pos: [sx * 0.28, -0.18, 0.1], rot: [0.5, 0, sx * -1.15], cast: true });
    add(arm, GEO.capsule(0.08, 0.42, 4, 8), m, { pos: [sx * 0.62, -0.1, 0.38], rot: [1.1, 0, sx * -0.2], cast: true });
    add(arm, GEO.sphere(0.11, 10, 8), bone, { pos: [sx * 0.68, -0.06, 0.68] });
    add(arm, GEO.torus(0.11, 0.03, 5, 16), gold, { pos: [sx * 0.67, -0.06, 0.58], rot: [Math.PI / 2, 0, 0] });
    arms.push({ arm, sx, i });
  });
  // Carta en mano 0, dado en mano 1, puñal en mano 2, campana en mano 3
  const card = add(arms[0].arm, GEO.box(0.26, 0.38, 0.03), bone, { pos: [-0.7, 0.04, 0.82], rot: [0.2, 0.3, 0.2] });
  add(arms[0].arm, GEO.octa(0.065), red, { pos: [-0.72, 0.06, 0.85] });
  const die = add(arms[1].arm, GEO.box(0.2, 0.2, 0.2), bone, { pos: [0.7, 0.08, 0.82], rot: [0.5, 0.6, 0.2] });
  for (const [a, b, c] of [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]]) add(arms[1].arm, GEO.sphere(0.03, 6, 5), mat('#2a0d25'), { pos: [0.7 + a * 0.1, 0.08 + b * 0.1, 0.82 + c * 0.1] });
  const dagger = add(arms[2].arm, GEO.cone(0.055, 0.5, 5), mat('#dfe6f2', { metalness: 0.9, roughness: 0.2 }), { pos: [-0.7, 0.2, 0.86], rot: [-0.4, 0, 0.2] });
  add(arms[2].arm, GEO.box(0.2, 0.05, 0.06), gold, { pos: [-0.7, -0.02, 0.78] });
  add(arms[3].arm, GEO.cone(0.12, 0.26, 8), gold, { pos: [0.7, 0.16, 0.84], rot: [0.3, 0, 0] });
  // Cartas flotantes orbitando
  for (let i = 0; i < 8; i++) {
    const holder = new THREE.Group(); rig.body.add(holder);
    add(holder, GEO.box(0.26, 0.38, 0.035), i % 3 === 0 ? red : bone, {});
    add(holder, GEO.octa(0.065), i % 2 ? gold : purple, { pos: [0, 0, 0.03] });
    rig.orbiters.push({ obj: holder, r: 1.5 + (i % 3) * 0.25, h: 1.3 + i * 0.28, speed: 0.8 + i * 0.09, phase: i * 0.8, spin: 1.6 });
    holder.rotation.set(0.2, 0, i * 0.4);
  }
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.arms = arms; rig.parts.hat = hat; rig.parts.ruff = ruff;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.06, bobSpd: 2.2, sway: 0.05 });
    torso.rotation.y = Math.sin(t * 0.8) * 0.16; torso.rotation.z = Math.sin(t * 1.6) * 0.05;
    head.rotation.y = Math.sin(t * 1.1) * 0.3; head.rotation.z = Math.sin(t * 2.2) * 0.08;
    ruff.rotation.y = t * 0.5;
    arms.forEach((a, i) => { a.arm.rotation.x = Math.sin(t * 1.8 + i * 1.7) * 0.14; a.arm.rotation.z = Math.sin(t * 1.3 + i) * 0.1; });
    hat.rotation.y = Math.sin(t * 0.9) * 0.1;
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'volley' || pr.type === 'cast') { arms.forEach((a, i) => { a.arm.rotation.x = -1.5 * b; a.arm.rotation.z = a.sx * 0.45 * b; }); head.rotation.x = -0.3 * b; }
      else if (pr.type === 'spiral') { body.rotation.y = p * TAU * 2; torso.rotation.z = 0.3 * b; arms.forEach((a, i) => { a.arm.rotation.z = a.sx * (0.5 + b * 1.0); a.arm.rotation.x = -0.7 * b; }); }
      else if (pr.type === 'rain') { arms.forEach((a, i) => { a.arm.rotation.x = -2.6 * b; }); head.rotation.x = -0.5 * b; hat.rotation.x = 0.3 * b; }
      else if (pr.type === 'hurt') { body.rotation.x = -0.3 * b; body.rotation.z = Math.sin(p * 40) * 0.1 * b; body.position.z = -b * 0.3; }
    } else { body.rotation.x *= 0.86; body.rotation.y *= 0.85; body.position.z *= 0.86; arms.forEach(a => { a.arm.rotation.x *= 0.88; a.arm.rotation.z *= 0.88; }); head.rotation.x *= 0.86; hat.rotation.x *= 0.86; }
  });
}
