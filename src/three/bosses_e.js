// Jefes 22-25: Tindicter, AEA, ONO.
import { THREE, GEO, TAU, add, group, mat, glowMat, glowSprite, orb, mb, mFinish, bossTick, orbiter, mixHex } from './bosses_core.js';

// 22. TINDICTER — escarabajo astral de diez cuerpos
export function buildTindicter() {
  const B = mb('Tindicter', ['#62e05a', '#c6ff5c', '#1b3320'], 3.9);
  const { body, rig, c1, c2, c3 } = B;
  const shell = mat('#2f8a46', { roughness: 0.18, metalness: 0.72, emissive: '#0e4a24', emissiveIntensity: 0.45, flatShading: false });
  const shellL = mat('#6fe07a', { roughness: 0.16, metalness: 0.65, emissive: '#1f7a3a', emissiveIntensity: 0.5 });
  const chitin = mat('#17281c', { roughness: 0.42, metalness: 0.55 });
  const crystal = mat(c2, { roughness: 0.12, metalness: 0.35, emissive: '#6aa81e', emissiveIntensity: 1.0, transparent: true, opacity: 0.92 });
  const glow = mat(c2, { emissive: c2, emissiveIntensity: 2.5, roughness: 0.25 });
  // Cuerpo principal (eje Z, mirando hacia +Z)
  const carapace = group(body, [0, 2.1, 0]);
  add(carapace, GEO.sphere(0.86, 22, 16), chitin, { pos: [0, -0.12, -0.1], scale: [1.02, 0.62, 1.42], cast: true });
  // Élitros de cristal
  const elytra = [];
  for (const sx of [-1, 1]) {
    const el = group(carapace, [sx * 0.1, 0.28, -0.05], [0.08, 0, sx * -0.22]);
    add(el, GEO.sphere(0.7, 20, 14), shell, { pos: [sx * 0.4, 0.12, -0.05], scale: [0.78, 0.55, 1.55], cast: true });
    add(el, GEO.sphere(0.52, 16, 10), shellL, { pos: [sx * 0.46, 0.36, 0], scale: [0.66, 0.28, 1.36] });
    for (let k = 0; k < 4; k++) add(el, GEO.octa(0.14 - k * 0.018, 0), crystal, { pos: [sx * (0.6 - k * 0.035), 0.44, 0.62 - k * 0.42], scale: [0.6, 0.5, 1.25], rot: [0.1, 0, sx * 0.2] });
    for (let k = 0; k < 2; k++) add(el, GEO.octa(0.075, 0), glow, { pos: [sx * 0.44, 0.5, 0.34 - k * 0.55], scale: [1, 0.6, 1] });
    elytra.push({ el, sx });
  }
  // Pronoto (tórax) y escudo
  add(carapace, GEO.sphere(0.62, 18, 12), shell, { pos: [0, 0.16, 0.86], scale: [1.22, 0.56, 0.82], cast: true });
  add(carapace, GEO.sphere(0.46, 16, 10), chitin, { pos: [0, 0.42, 0.82], scale: [1.16, 0.4, 0.74] });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) add(carapace, GEO.cone(0.075, 0.44 + k * 0.08, 5), k === 2 ? crystal : chitin, { pos: [sx * (0.3 + k * 0.18), 0.56 + (2 - k) * 0.06, 0.8 - k * 0.2], rot: [-0.3, 0, sx * -(0.45 + k * 0.25)], scale: [1, 1, 0.8], cast: true });
  // Cabeza
  const head = group(carapace, [0, 0.08, 1.42]);
  add(head, GEO.sphere(0.44, 18, 12), chitin, { scale: [1.12, 0.78, 0.92], cast: true });
  add(head, GEO.sphere(0.36, 14, 10), shell, { pos: [0, 0.16, -0.04], scale: [1.05, 0.6, 0.86] });
  for (const sx of [-1, 1]) {
    add(head, GEO.sphere(0.1, 12, 8), glow, { pos: [sx * 0.3, 0.04, 0.24], scale: [1, 0.8, 0.8] });
    add(head, GEO.sphere(0.045, 8, 6), mat('#14240f'), { pos: [sx * 0.33, 0.04, 0.31], scale: [1, 1.2, 0.6] });
    // Antenas
    const an = group(head, [sx * 0.24, 0.2, 0.1], [0.5, 0, sx * -0.6]);
    add(an, GEO.capsule(0.03, 0.36, 3, 6), chitin, { pos: [sx * 0.08, 0.22, 0], rot: [0, 0, sx * -0.5] });
    add(an, GEO.sphere(0.09, 8, 6), crystal, { pos: [sx * 0.24, 0.46, 0], scale: [1.2, 0.6, 1] });
    // Grandes mandíbulas / astas
    const horn = group(head, [sx * 0.34, -0.04, 0.26], [0.15, sx * -0.25, 0]);
    add(horn, GEO.cyl(0.1, 0.14, 0.62, 8), chitin, { pos: [0, 0.14, 0.28], rot: [Math.PI / 2 - 0.25, 0, 0], cast: true });
    const h2 = group(horn, [0, 0.24, 0.58], [0, 0, sx * 0.35]);
    add(h2, GEO.cyl(0.085, 0.1, 0.56, 8), shell, { pos: [0, 0.2, 0.24], rot: [Math.PI / 2 + 0.45, 0, 0], cast: true });
    add(h2, GEO.cone(0.085, 0.42, 6), crystal, { pos: [0, 0.3, 0.62], rot: [Math.PI / 2 + 0.85, 0, 0] });
    for (let k = 0; k < 3; k++) add(horn, GEO.cone(0.05, 0.24, 5), glow, { pos: [sx * -0.06, 0.2, 0.3 + k * 0.12], rot: [0.4, 0, sx * 0.9], scale: [1, 1, 0.8] });
    for (let k = 0; k < 3; k++) add(head, GEO.cone(0.035, 0.2, 4), chitin, { pos: [sx * 0.12, -0.16, 0.34 + k * 0.06], rot: [1.4, 0, 0.2] });
  }
  // Patas (3 por lado) articuladas
  const legs = [];
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const leg = group(carapace, [sx * 0.72, -0.2, 0.58 - i * 0.52]);
    add(leg, GEO.capsule(0.1, 0.42, 4, 8), chitin, { pos: [sx * 0.3, 0.1, 0], rot: [0, 0, sx * -1.05], cast: true });
    add(leg, GEO.sphere(0.14, 10, 8), shell, { pos: [sx * 0.56, 0.22, 0.05], scale: [1, 0.9, 1.1] });
    add(leg, GEO.cone(0.15, 0.6, 6), shell, { pos: [sx * 0.74, 0.34, 0.08], rot: [-0.2, 0, sx * 0.35], scale: [0.75, 1, 0.75], cast: true });
    add(leg, GEO.capsule(0.075, 0.62, 4, 8), chitin, { pos: [sx * 0.94, -0.26, 0.1], rot: [0.15, 0, sx * 0.22], cast: true });
    add(leg, GEO.cone(0.07, 0.32, 5), crystal, { pos: [sx * 1.0, -0.74, 0.1], rot: [Math.PI + 0.1, 0, sx * 0.05] });
    legs.push({ leg, i, sx });
  }
  // Resplandor estelar y fragmentos de ámbar
  for (let i = 0; i < 6; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.octa(0.1 + (i % 2) * 0.04, 0), i % 2 ? crystal : glow, { scale: [0.7, 1.4, 0.7] });
    add(g, GEO.sphere(0.2, 8, 6), glowMat(c2, 0.2), {});
    rig.orbiters.push({ obj: g, r: 1.7 + (i % 3) * 0.28, h: 1.2 + i * 0.42, speed: (i % 2 ? -1 : 1) * (0.8 + i * 0.12), phase: i * 1.0, spin: 2 });
  }
  const gl = glowSprite(c2, 4.4, 0.24); gl.position.set(0, 2.2, 0.3); body.add(gl);
  rig.parts.carapace = carapace; rig.parts.head = head; rig.parts.legs = legs; rig.parts.elytra = elytra;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.03, bobSpd: 1.5, sway: 0.02 });
    carapace.rotation.y = Math.sin(t * 0.5) * 0.1; carapace.rotation.x = Math.sin(t * 0.8) * 0.03;
    head.rotation.y = Math.sin(t * 0.9 + 0.5) * 0.18; head.rotation.x = Math.sin(t * 1.4) * 0.06;
    legs.forEach(l => { l.leg.rotation.x = Math.sin(t * 2.2 + l.i * 1.5 + l.sx) * 0.08; });
    elytra.forEach((e, i) => { e.el.rotation.z = e.sx * -0.22 + Math.sin(t * 1.3 + i) * 0.04; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'charge') { carapace.rotation.x = 0.16 * b; body.rotation.x = 0.2 * b; legs.forEach(l => { l.leg.rotation.x = Math.sin(p * 34 + l.i * 2) * 0.45 * b; }); head.rotation.x = 0.25 * b; }
      else if (pr.type === 'slam') { body.position.y += b * 0.45; body.rotation.x = 0.4 * b; head.rotation.x = 0.35 * b; }
      else if (pr.type === 'spiral' || pr.type === 'volley') { elytra.forEach(e => { e.el.rotation.z = e.sx * (-0.22 - b * 0.75); }); carapace.rotation.x = -0.2 * b; head.rotation.x = -0.35 * b; carapace.position.y = 2.1 + b * 0.15; }
      else if (pr.type === 'hurt') { body.position.z = -b * 0.28; carapace.rotation.z = Math.sin(p * 42) * 0.07 * b; }
      if (pr.type === 'spiral') body.position.y += b * 0.2;
    } else { body.rotation.x *= 0.86; body.rotation.y *= 0.86; body.position.z *= 0.86; body.position.y *= 0.85; carapace.rotation.x *= 0.88; carapace.rotation.z *= 0.86; carapace.position.y = 2.1 + (carapace.position.y - 2.1) * 0.86; head.rotation.x *= 0.88; elytra.forEach((e, i) => { e.el.rotation.z = e.sx * -0.22 + Math.sin(t * 1.3 + i) * 0.04; }); }
  });
}

// 23. AEA — el arquitecto del primer día (serafín geométrico dorado)
export function buildAea() {
  const B = mb('AEA', ['#ffe58a', '#ffffff', '#7ad7ff'], 4.2);
  const { body, rig, c1, c2, c3 } = B;
  const gold = mat('#f0c862', { roughness: 0.2, metalness: 0.92, emissive: '#7a5210', emissiveIntensity: 0.35 });
  const goldL = mat('#fff0b8', { roughness: 0.18, metalness: 0.85, emissive: '#a87e28', emissiveIntensity: 0.4 });
  const ivory = mat('#fffaf0', { roughness: 0.35, metalness: 0.15, emissive: '#ffe9c0', emissiveIntensity: 0.35 });
  const cyan = mat(c3, { roughness: 0.15, metalness: 0.4, emissive: c3, emissiveIntensity: 2.0, transparent: true, opacity: 0.9 });
  const white = mat('#ffffff', { emissive: c2, emissiveIntensity: 2.4, roughness: 0.15 });
  const glowG = glowMat(c1, 0.55), glowC = glowMat(c3, 0.55);
  // Figura central estilizada
  const figure = group(body, [0, 2.25, 0]);
  for (const sx of [-1, 1]) {
    add(figure, GEO.capsule(0.11, 0.64, 4, 10), gold, { pos: [sx * 0.2, -0.94, 0], cast: true });
    add(figure, GEO.cone(0.13, 0.56, 6), goldL, { pos: [sx * 0.22, -1.48, 0.08], rot: [Math.PI, 0, sx * -0.06], cast: true });
    add(figure, GEO.sphere(0.15, 12, 8), gold, { pos: [sx * 0.22, -0.62, 0.04], scale: [1, 0.8, 1.1] });
  }
  add(figure, GEO.cyl(0.3, 0.22, 0.9, 12), gold, { pos: [0, -0.2, 0], cast: true });
  add(figure, GEO.torus(0.28, 0.06, 7, 22), goldL, { pos: [0, -0.6, 0], rot: [Math.PI / 2, 0, 0] });
  add(figure, GEO.cone(0.42, 0.8, 12), ivory, { pos: [0, -0.62, -0.04], rot: [Math.PI, 0, 0], scale: [1, 1, 0.7] });
  add(figure, GEO.octa(0.18), cyan, { pos: [0, 0.06, 0.3], scale: [1, 1.5, 0.5] });
  add(figure, GEO.torus(0.2, 0.045, 6, 22), goldL, { pos: [0, 0.06, 0.3], scale: [1, 1.5, 0.5] });
  for (let i = 0; i < 3; i++) add(figure, GEO.box(0.34, 0.05, 0.06), goldL, { pos: [0, -0.22 - i * 0.14, 0.3] });
  // Cabeza geométrica sin rostro con corona radiante
  const head = group(figure, [0, 0.72, 0.02]);
  add(head, GEO.octa(0.3, 0), ivory, { scale: [0.86, 1.22, 0.86], cast: true });
  add(head, GEO.torus(0.3, 0.035, 6, 26), gold, { pos: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0] });
  add(head, GEO.octa(0.08, 0), white, { pos: [0, 0.04, 0.25], scale: [1, 1.6, 0.5] });
  const crown = group(head, [0, 0.36, 0]);
  for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.29; add(crown, GEO.cone(0.05, 0.34 + (i === 4 ? 0.2 : 0), 4), i % 2 ? gold : goldL, { pos: [Math.sin(a) * 0.32, 0.18 + Math.cos(a) * 0.06, Math.cos(a) * 0.16 - 0.08], rot: [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.7] }); }
  for (const sx of [-1, 1]) add(crown, GEO.octa(0.07, 0), cyan, { pos: [sx * 0.24, 0.26, 0.05], scale: [0.6, 1.5, 0.6] });
  // Brazos abiertos
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(figure, [sx * 0.36, 0.3, 0]);
    add(arm, GEO.capsule(0.085, 0.5, 4, 8), gold, { pos: [sx * 0.22, -0.18, 0.04], rot: [0.3, 0, sx * -0.9], cast: true });
    add(arm, GEO.capsule(0.075, 0.48, 4, 8), goldL, { pos: [sx * 0.54, -0.42, 0.26], rot: [0.9, 0, sx * -0.25], cast: true });
    add(arm, GEO.octa(0.12, 0), cyan, { pos: [sx * 0.6, -0.66, 0.52], scale: [1, 1.3, 0.6] });
    for (let k = -1; k <= 1; k++) add(arm, GEO.box(0.035, 0.3, 0.035), goldL, { pos: [sx * 0.6 + k * 0.06, -0.6, 0.62], rot: [1.0, 0, k * 0.3] });
    arms.push({ arm, sx });
  }
  // Alas de placas geométricas (abanico)
  const wings = [];
  for (const sx of [-1, 1]) for (let layer = 0; layer < 2; layer++) {
    const wg = group(figure, [sx * 0.2, 0.42 - layer * 0.24, -0.28], [0.15, sx * 0.35, sx * 0.25]);
    for (let k = 0; k < 6; k++) {
      const len = 1.9 - Math.abs(k - 1.8) * 0.22 - layer * 0.42;
      const a = 0.2 + k * 0.23;
      add(wg, GEO.sphere(0.26, 10, 6), k % 2 ? (layer ? ivory : gold) : (layer ? gold : ivory), { pos: [sx * (0.3 + k * 0.17), 0.25 + k * 0.3, -0.06 * layer], rot: [0.1, sx * -0.25, sx * a], scale: [len, 0.24, 0.06], cast: true });
      add(wg, GEO.octa(0.08, 0), k % 3 === 0 ? cyan : white, { pos: [sx * (0.3 + k * 0.17 + len * 0.4 * Math.cos(a)), 0.25 + k * 0.3 + len * 0.4 * Math.sin(a), -0.06 * layer], scale: [1, 1, 0.4] });
    }
    wings.push({ wg, sx, layer });
  }
  // Anillos celestiales giratorios: meridianos y ecuador
  const ringsG = group(body, [0, 2.25, 0]);
  const ringDefs = [[1.75, 0.04, glowG], [2.05, 0.028, glowC], [2.35, 0.022, glowG]];
  const rings = [];
  ringDefs.forEach(([r, tube, m], i) => {
    const rg = group(ringsG, [0, 0, 0], [i === 0 ? 0.3 : i === 1 ? 0.9 : -0.4, i * 0.8, i === 0 ? 0.1 : i === 1 ? 1.0 : -0.6]);
    rg.add(new THREE.Mesh(GEO.torus(r, tube, 6, 80), m));
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; add(rg, GEO.octa(0.075, 0), i === 1 ? cyan : white, { pos: [Math.cos(a) * r, Math.sin(a) * r, 0], scale: [1, 1, 0.5] }); }
    rings.push(rg);
  });
  // Ojos de la providencia flotantes
  const watchers = [];
  for (let i = 0; i < 6; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.octa(0.2, 0), ivory, { scale: [1.7, 0.82, 0.45], rot: [0, 0, 0] });
    add(g, GEO.sphere(0.085, 12, 10), cyan, { pos: [0, 0, 0.08], scale: [1, 1, 0.6] });
    add(g, GEO.sphere(0.04, 8, 6), white, { pos: [0, 0, 0.13] });
    add(g, GEO.torus(0.23, 0.028, 5, 20), gold, { scale: [1.6, 0.82, 1] });
    g.children.forEach(ch => { ch.position.set(0, 0, 0); });
    const inner = new THREE.Group(); inner.add(g); body.remove(g); body.add(inner);
    g.position.set(0, 0, 0);
    rig.orbiters.push({ obj: g, r: 1.55 + (i % 3) * 0.3, h: 1.1 + i * 0.46, speed: (i % 2 ? -1 : 1) * (0.55 + i * 0.09), phase: i * 1.0, spin: 0 });
    watchers.push(g);
  }
  // Trípode de luz / base
  const base = group(body, [0, 0.06, 0]);
  base.add(new THREE.Mesh(GEO.torus(1.15, 0.05, 6, 64), glowMat(c1, 0.65)));
  base.children[0].rotation.x = Math.PI / 2;
  base.add(new THREE.Mesh(GEO.torus(0.78, 0.035, 6, 56), glowMat(c3, 0.6)));
  base.children[1].rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; add(base, GEO.cone(0.07, 0.42, 4), i % 2 ? gold : cyan, { pos: [Math.cos(a) * 1.15, 0.2, Math.sin(a) * 1.15], rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3] }); }
  const gl = glowSprite(c1, 6.0, 0.34); gl.position.set(0, 2.3, 0); body.add(gl);
  const gl2 = glowSprite(c3, 4.4, 0.3); gl2.position.set(0, 2.3, -0.4); body.add(gl2);
  rig.parts.figure = figure; rig.parts.head = head; rig.parts.arms = arms; rig.parts.wings = wings; rig.parts.rings = rings; rig.parts.ringsG = ringsG; rig.parts.base = base; rig.parts.watchers = watchers;
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.03, float: 0.14, sway: 0.012 });
    figure.rotation.y = Math.sin(t * 0.45) * 0.14; head.rotation.y = Math.sin(t * 0.7 + 0.4) * 0.16; head.rotation.x = Math.sin(t * 0.6) * 0.05;
    rings[0].rotation.z = t * 0.35; rings[1].rotation.z = -t * 0.28; rings[2].rotation.z = t * 0.22;
    rings[1].rotation.x = 0.9 + Math.sin(t * 0.5) * 0.2; rings[0].rotation.y = 0.3 + Math.sin(t * 0.4) * 0.15;
    rings.forEach(rg => { rg.position.y = 2.25 + (figure.position.y); });
    base.rotation.y = t * 0.25; base.position.y = 0.06 + figure.position.y * 0.4;
    watchers.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.2 + i) * 0.2; w.lookAt(body.position.x, 2.25, 2); });
    wings.forEach((w, i) => { w.wg.rotation.z = w.sx * (0.25 + w.layer * -0.15) + Math.sin(t * 1.1 + i * 0.8) * 0.07; w.wg.rotation.y = w.sx * 0.35 + Math.sin(t * 0.9 + i * 0.5) * 0.06; });
    arms.forEach((a, i) => { a.arm.rotation.x = Math.sin(t * 0.9 + i * 2) * 0.05; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'beam' || pr.type === 'cast' || pr.type === 'volley') { arms.forEach(a => { a.arm.rotation.x = -1.35 * b; a.arm.rotation.z = a.sx * 0.3 * b; }); head.rotation.x = -0.3 * b; rings.forEach((rg, i) => { rg.scale.setScalar(1 + b * (0.22 + i * 0.08)); rg.rotation.z += p * (i % 2 ? -6 : 6); }); wings.forEach(w => { w.wg.rotation.z = w.sx * (0.25 + b * 0.5); }); figure.rotation.x = -0.15 * b; }
      else if (pr.type === 'rain' || pr.type === 'spiral') { figure.position.y += b * 0.45; figure.rotation.y = p * TAU * 1.5; ringsG.rotation.y = p * TAU * 2; rings.forEach((rg, i) => rg.scale.setScalar(1 + b * 0.2)); wings.forEach(w => { w.wg.rotation.x = -0.5 * b; }); arms.forEach(a => { a.arm.rotation.x = -2.4 * b; }); }
      else if (pr.type === 'slam') { figure.position.y += b * 0.35; arms.forEach(a => { a.arm.rotation.x = -2.0 * b; }); figure.rotation.x = 0.35 * b; base.scale.set(1 + b * 0.12, 1, 1 + b * 0.12); }
      else if (pr.type === 'hurt') { figure.rotation.x = -0.22 * b; body.position.z = -b * 0.24; rings.forEach(rg => rg.rotation.z += Math.sin(p * 40) * 0.08 * b); }
    } else { figure.rotation.x *= 0.88; figure.rotation.y *= 0.88; body.position.z *= 0.86; ringsG.rotation.y *= 0.85; figure.position.y *= 0.86; base.scale.set(1 + (base.scale.x - 1) * 0.85, 1, 1 + (base.scale.z - 1) * 0.85); rings.forEach(rg => rg.scale.setScalar(1 + (rg.scale.x - 1) * 0.85)); arms.forEach(a => { a.arm.rotation.x *= 0.86; a.arm.rotation.z *= 0.86; }); wings.forEach(w => { w.wg.rotation.x *= 0.86; }); head.rotation.x *= 0.86; }
  });
}

// 24. ONO — el último día hecho carne (coloso demoníaco negro y rojo)
export function buildOno() {
  const B = mb('ONO', ['#ff3030', '#ff9a3d', '#1a0202'], 4.3);
  const { body, rig, c1, c2, c3 } = B;
  const obsidian = mat('#0f0a0e', { roughness: 0.36, metalness: 0.72, emissive: '#000000' });
  const armorR = mat('#3a0a0c', { roughness: 0.4, metalness: 0.68, emissive: '#5a0c08', emissiveIntensity: 0.5 });
  const lava = mat(c1, { emissive: c1, emissiveIntensity: 2.6, roughness: 0.3 });
  const ember = mat(c2, { emissive: c2, emissiveIntensity: 2.4, roughness: 0.3 });
  const bone = mat('#d8c8b8', { roughness: 0.45, metalness: 0.15 });
  const glowR = glowMat(c1, 0.55), glowO = glowMat(c2, 0.5);
  // Piernas colosales
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = group(body, [sx * 0.58, 1.35, 0]);
    add(leg, GEO.sphere(0.42, 16, 12), obsidian, { pos: [0, -0.05, 0.04], scale: [1, 1.1, 1.05], cast: true });
    add(leg, GEO.capsule(0.3, 0.42, 4, 12), armorR, { pos: [0, -0.42, 0.04], cast: true });
    add(leg, GEO.sphere(0.3, 14, 10), armorR, { pos: [0, -0.62, 0.16], scale: [1, 0.9, 1.1] });
    add(leg, GEO.capsule(0.25, 0.36, 4, 12), obsidian, { pos: [0, -0.9, 0], cast: true });
    add(leg, GEO.box(0.56, 0.28, 0.94), obsidian, { pos: [0, -1.22, 0.18], cast: true });
    add(leg, GEO.box(0.6, 0.1, 0.98), armorR, { pos: [0, -1.08, 0.2] });
    for (let k = -1; k <= 1; k++) add(leg, GEO.cone(0.09, 0.32, 5), bone, { pos: [k * 0.2, -1.24, 0.68], rot: [Math.PI / 2, 0, 0] });
    add(leg, GEO.octa(0.16, 0), lava, { pos: [0, -0.62, 0.42], scale: [0.8, 1.5, 0.4] });
    add(leg, GEO.box(0.5, 0.09, 0.5), armorR, { pos: [0, 0.22, 0.02] });
    for (let k = 0; k < 2; k++) add(leg, GEO.box(0.07, 0.36, 0.06), lava, { pos: [(k - 0.5) * 0.22, -0.42, 0.34], rot: [0, 0, (k - 0.5) * 0.3] });
    legs.push(leg);
  }
  // Torso masivo
  const torso = group(body, [0, 2.72, 0]);
  add(torso, GEO.dodeca(0.88, 0), obsidian, { pos: [0, -0.22, 0.02], scale: [1.24, 0.95, 0.86], cast: true });
  add(torso, GEO.sphere(0.75, 18, 14), armorR, { pos: [0, 0.34, 0.08], scale: [1.38, 0.76, 0.86], cast: true });
  add(torso, GEO.box(0.8, 0.72, 0.24), armorR, { pos: [0, 0.12, 0.6], rot: [0.12, 0, 0] });
  // Núcleo de lava en el pecho
  add(torso, GEO.ico(0.27, 1), lava, { pos: [0, 0.22, 0.72], scale: [0.9, 1.15, 0.5] });
  add(torso, GEO.torus(0.34, 0.07, 6, 22), bone, { pos: [0, 0.22, 0.66], scale: [1, 1.2, 0.5] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(torso, GEO.cone(0.06, 0.26, 4), bone, { pos: [Math.cos(a) * 0.36, 0.22 + Math.sin(a) * 0.42, 0.68], rot: [0, 0, a - Math.PI / 2] }); }
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) add(torso, GEO.box(0.07, 0.46 - i * 0.06, 0.07), lava, { pos: [sx * (0.24 + i * 0.13), -0.22 - i * 0.06, 0.62 - i * 0.03], rot: [0.1, 0, sx * (0.12 + i * 0.1)] });
    add(torso, GEO.box(0.4, 0.08, 0.06), ember, { pos: [sx * 0.32, -0.02, 0.66], rot: [0, 0, sx * -0.2] });
  }
  for (let i = 0; i < 4; i++) add(torso, GEO.box(0.3, 0.08, 0.08), armorR, { pos: [0, -0.36 - i * 0.13, 0.62 - i * 0.05], scale: [1 - i * 0.1, 1, 1] });
  // Hombreras gigantes con pinchos
  const shoulders = [];
  for (const sx of [-1, 1]) {
    const sh = group(torso, [sx * 1.12, 0.5, 0]);
    add(sh, GEO.dodeca(0.52, 0), obsidian, { pos: [0, 0.14, 0], scale: [1.1, 0.86, 1.08], cast: true });
    add(sh, GEO.sphere(0.46, 16, 10), armorR, { pos: [sx * 0.14, 0.3, 0], scale: [1.05, 0.55, 1.02] });
    add(sh, GEO.cone(0.16, 0.85, 6), bone, { pos: [sx * 0.3, 0.82, 0], rot: [0, 0, sx * -0.5], cast: true });
    add(sh, GEO.cone(0.12, 0.6, 6), bone, { pos: [sx * 0.08, 0.72, -0.22], rot: [-0.4, 0, sx * -0.2] });
    add(sh, GEO.cone(0.11, 0.55, 6), armorR, { pos: [sx * 0.16, 0.68, 0.24], rot: [0.45, 0, sx * -0.25] });
    for (let i = 0; i < 3; i++) add(sh, GEO.octa(0.1, 0), i % 2 ? lava : ember, { pos: [sx * (0.2 + i * 0.12), 0.42 - i * 0.06, 0.34 - i * 0.08], scale: [0.8, 1.5, 0.5], rot: [0, 0, sx * -0.4] });
    shoulders.push(sh);
  }
  // Cabeza con corona de cuernos
  const head = group(torso, [0, 1.06, 0.16]);
  add(head, GEO.dodeca(0.34, 0), obsidian, { scale: [0.95, 1.08, 0.95], cast: true });
  add(head, GEO.box(0.42, 0.3, 0.34), armorR, { pos: [0, -0.14, 0.16], rot: [0.2, 0, 0] });
  for (const sx of [-1, 1]) {
    add(head, GEO.box(0.15, 0.06, 0.08), lava, { pos: [sx * 0.14, 0.06, 0.31], rot: [0, 0, sx * 0.24] });
    add(head, GEO.sphere(0.045, 8, 6), ember, { pos: [sx * 0.13, 0.05, 0.36] });
    for (let k = 0; k < 3; k++) add(head, GEO.cone(0.045, 0.2, 4), bone, { pos: [sx * 0.16, -0.22, 0.26 + k * 0.05], rot: [0.1, 0, sx * 0.15] });
    const h1 = group(head, [sx * 0.26, 0.2, 0], [0, 0, sx * -0.65]);
    add(h1, GEO.cyl(0.07, 0.13, 0.62, 8), bone, { pos: [0, 0.3, 0], cast: true });
    add(h1, GEO.cyl(0.055, 0.075, 0.5, 8), armorR, { pos: [sx * 0.12, 0.76, 0], rot: [0, 0, sx * 0.5], cast: true });
    const h2 = group(h1, [sx * 0.24, 1.0, 0], [0, 0, sx * 0.75]);
    add(h2, GEO.cone(0.075, 0.6, 6), bone, { pos: [0, 0.28, 0] });
    add(h1, GEO.torus(0.11, 0.03, 5, 16), ember, { pos: [0.02 * sx, 0.3, 0], rot: [Math.PI / 2, 0, 0] });
  }
  // Corona central de 5 puntas
  for (let i = 0; i < 5; i++) add(head, GEO.cone(0.06, 0.34 + (i === 2 ? 0.22 : 0), 5), i === 2 ? ember : bone, { pos: [(i - 2) * 0.12, 0.36 + (2 - Math.abs(i - 2)) * 0.04, 0], rot: [0, 0, (i - 2) * 0.14] });
  // Cuatro brazos: dos enormes con puños y dos inferiores con garras
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(torso, [sx * 1.3, 0.28, 0.04]);
    add(arm, GEO.capsule(0.22, 0.5, 4, 12), armorR, { pos: [sx * 0.16, -0.32, 0.08], rot: [0.25, 0, sx * -0.3], cast: true });
    add(arm, GEO.sphere(0.25, 14, 10), obsidian, { pos: [sx * 0.3, -0.68, 0.18] });
    add(arm, GEO.capsule(0.2, 0.52, 4, 12), obsidian, { pos: [sx * 0.42, -1.06, 0.4], rot: [0.65, 0, sx * 0.12], cast: true });
    add(arm, GEO.sphere(0.32, 16, 12), armorR, { pos: [sx * 0.48, -1.48, 0.68], scale: [1.05, 0.95, 1.05], cast: true });
    for (let k = -1; k <= 1; k++) add(arm, GEO.cone(0.08, 0.34, 5), bone, { pos: [sx * 0.48 + k * 0.17, -1.74, 0.88 - Math.abs(k) * 0.08], rot: [2.7, 0, k * 0.2] });
    for (let k = 0; k < 3; k++) add(arm, GEO.box(0.07, 0.42, 0.07), lava, { pos: [sx * (0.36 + k * 0.12), -1.1, 0.58], rot: [0.65, 0, sx * 0.1] });
    add(arm, GEO.sphere(0.1, 10, 8), lava, { pos: [sx * 0.48, -1.42, 0.94] });
    // Brazo inferior más pequeño
    const arm2 = group(torso, [sx * 0.9, -0.28, 0.22]);
    add(arm2, GEO.capsule(0.14, 0.42, 4, 8), armorR, { pos: [sx * 0.2, -0.2, 0.1], rot: [0.6, 0, sx * -0.8], cast: true });
    add(arm2, GEO.capsule(0.12, 0.4, 4, 8), obsidian, { pos: [sx * 0.46, -0.12, 0.48], rot: [1.25, 0, sx * -0.1], cast: true });
    add(arm2, GEO.sphere(0.15, 12, 9), armorR, { pos: [sx * 0.5, -0.08, 0.74], scale: [1, 0.8, 1.15] });
    for (let k = -1; k <= 1; k++) add(arm2, GEO.cone(0.055, 0.36, 5), bone, { pos: [sx * 0.5 + k * 0.09, -0.06, 0.96], rot: [1.45, 0, k * 0.25] });
    arms.push({ arm, arm2, sx });
  }
  // Espada colosal (Hoja del Fin) flotando a su derecha
  const sword = group(body, [-1.95, 2.2, 0.55], [0.1, 0, 0.14]);
  add(sword, GEO.cyl(0.09, 0.11, 1.05, 10), mat('#2a1418', { roughness: 0.8 }), { pos: [0, -0.3, 0] });
  add(sword, GEO.sphere(0.2, 12, 10), lava, { pos: [0, -0.88, 0], scale: [1, 0.8, 1] });
  add(sword, GEO.box(1.0, 0.18, 0.26), armorR, { pos: [0, 0.26, 0], cast: true });
  for (const sx of [-1, 1]) add(sword, GEO.cone(0.13, 0.6, 6), bone, { pos: [sx * 0.62, 0.36, 0], rot: [0, 0, sx * -0.65] });
  add(sword, GEO.octa(0.15, 0), lava, { pos: [0, 0.26, 0.18], scale: [1, 1.3, 0.6] });
  add(sword, GEO.box(0.52, 2.55, 0.12), obsidian, { pos: [0, 1.6, 0], cast: true });
  for (const sx of [-1, 1]) add(sword, GEO.box(0.09, 2.35, 0.16), ember, { pos: [sx * 0.24, 1.56, 0] });
  add(sword, GEO.cone(0.36, 0.75, 4), obsidian, { pos: [0, 3.2, 0], rot: [0, 0, 0], scale: [1, 1, 0.25] });
  add(sword, GEO.cone(0.15, 0.55, 4), lava, { pos: [0, 3.08, 0], scale: [1, 1, 0.3] });
  for (let i = 0; i < 4; i++) add(sword, GEO.box(0.06, 0.5, 0.16), ember, { pos: [0.08 - i * 0.05, 1.1 + i * 0.45, 0] });
  const swordGlow = glowSprite(c1, 3.2, 0.5); swordGlow.position.set(0, 1.7, 0); sword.add(swordGlow);
  // Runas ardientes orbitando
  const runes = [];
  for (let i = 0; i < 7; i++) {
    const g = group(body, [0, 0, 0]);
    add(g, GEO.octa(0.13, 0), i % 2 ? ember : lava, { scale: [0.6, 1.5, 0.25] });
    add(g, GEO.torus(0.17, 0.025, 4, 4), lava, { rot: [0, 0, i] });
    add(g, GEO.sphere(0.22, 8, 6), glowMat(c1, 0.18), {});
    rig.orbiters.push({ obj: g, r: 1.85 + (i % 3) * 0.32, h: 1.0 + i * 0.42, speed: (i % 2 ? -1 : 1) * (0.7 + i * 0.1), phase: i * 0.9, spin: 1.5 });
    runes.push(g);
  }
  const gl = glowSprite(c1, 5.4, 0.3); gl.position.set(0, 2.5, 0.3); body.add(gl);
  rig.parts.torso = torso; rig.parts.head = head; rig.parts.legs = legs; rig.parts.shoulders = shoulders; rig.parts.arms = arms; rig.parts.sword = sword; rig.parts.swordGlow = swordGlow; rig.parts.runes = runes;
  const swordBase = sword.position.clone();
  return mFinish(B, (B, rig, dt, t) => {
    const pr = bossTick(B, rig, dt, t, { bob: 0.035, bobSpd: 1.3, sway: 0.03 });
    torso.rotation.y = Math.sin(t * 0.55) * 0.12; torso.rotation.x = Math.sin(t * 1.0) * 0.025;
    head.rotation.y = Math.sin(t * 0.8 + 0.5) * 0.2; head.rotation.x = Math.sin(t * 1.1) * 0.04;
    sword.position.y = swordBase.y + Math.sin(t * 1.3) * 0.14; sword.rotation.z = 0.14 + Math.sin(t * 0.9) * 0.05; sword.rotation.y = Math.sin(t * 0.6) * 0.2;
    for (const a of arms) { a.arm.rotation.x = Math.sin(t * 1.1 + (a.sx > 0 ? 0.8 : 0)) * 0.06; a.arm2.rotation.x = Math.sin(t * 1.4 + a.sx) * 0.08; }
    legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 1.0 + i) * 0.02; });
    if (pr) {
      const b = pr.bell, p = pr.p;
      if (pr.type === 'charge') { body.rotation.x = 0.22 * b; body.position.z += b * 0.35; torso.rotation.x = 0.35 * b; sword.rotation.x = 1.25 * b; sword.position.z = swordBase.z + b * 0.6; arms.forEach(a => { a.arm.rotation.x = 0.8 * b; }); }
      else if (pr.type === 'slam') { const lift = p < 0.55 ? Math.sin(p / 0.55 * Math.PI / 2) : 1 - Math.max(0, p - 0.6) / 0.25 * 0.7; arms.forEach(a => { a.arm.rotation.x = -2.4 * lift; }); sword.rotation.x = -1.4 * lift; sword.position.y = swordBase.y + lift * 1.1; torso.rotation.x = -0.2 * lift + (p > 0.62 ? 0.55 * b : 0); }
      else if (pr.type === 'spiral' || pr.type === 'rain') { torso.rotation.y = p * TAU * 1.5; arms.forEach(a => { a.arm.rotation.x = -1.6 * b; a.arm.rotation.z = a.sx * 0.5 * b; a.arm2.rotation.x = -1.8 * b; }); sword.rotation.x = 0.9 * b; swordGlow.scale.setScalar(3.2 + b * 3.5); head.rotation.x = -0.35 * b; }
      else if (pr.type === 'beam') { sword.rotation.x = 1.45 * b; sword.position.z = swordBase.z + b * 0.9; sword.position.y = swordBase.y + b * 0.3; swordGlow.scale.setScalar(3.2 + b * 5); arms.forEach(a => { a.arm.rotation.x = -1.0 * b; }); torso.rotation.x = 0.15 * b; }
      else if (pr.type === 'hurt') { torso.rotation.x = -0.3 * b; body.position.z = -b * 0.28; head.rotation.x = -0.25 * b; }
    } else { body.rotation.x *= 0.88; body.position.z *= 0.86; torso.rotation.x *= 0.88; torso.rotation.z *= 0.86; head.rotation.x *= 0.88; arms.forEach(a => { a.arm.rotation.x *= 0.86; a.arm.rotation.z *= 0.86; a.arm2.rotation.x *= 0.86; a.arm2.rotation.z *= 0.86; }); sword.rotation.x *= 0.86; sword.position.z = swordBase.z + (sword.position.z - swordBase.z) * 0.86; swordGlow.scale.setScalar(3.2); }
  });
}
