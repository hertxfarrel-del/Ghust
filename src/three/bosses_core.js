// Núcleo compartido para la construcción de los 25 jefes de Battlegrounds.
import * as THREE from 'three';
import { GEO, TAU, add, group, mat, glowMat, glowSprite, orb, clamp } from './utils.js';
import { mixHex, shadeHex } from '../data.js';
import { newRig, animProgress, normalizeFigure, scytheGeo } from './monsters.js';

export { THREE, GEO, TAU, add, group, mat, glowMat, glowSprite, orb, clamp, mixHex, shadeHex, scytheGeo };

// Crea la estructura base: root (normalizado) -> body (animable) + rig.
export function mb(name, palette, height = 3.6) {
  const root = new THREE.Group();
  root.name = name;
  const body = group(root, [0, 0, 0], [0, 0, 0], 'body');
  const rig = newRig(root);
  rig.body = body;
  rig.palette = palette;
  rig.height = height;
  rig.parts = {};
  root.userData.rig = rig;
  return { root, body, rig, c1: palette[0], c2: palette[1], c3: palette[2] };
}

// Finaliza: registra update, normaliza altura y devuelve el Group.
export function mFinish(B, update) {
  const rig = B.rig;
  B.root.userData.rig = rig;
  rig.update = (dt, t) => update(B, rig, dt, t);
  if (rig.baseScale === undefined) normalizeFigure(B.root, rig.height || 3.6);
  rig.update(0.016, 0);
  return B.root;
}

// Tick común: flotación, respiración, orbitadores, giradores y progreso de animación.
export function bossTick(B, rig, dt, t, o = {}) {
  const body = rig.body;
  const ph = rig.phase;
  const bob = o.bob ?? 0.045, spd = o.bobSpd ?? 1.6;
  body.position.y = (o.baseY || 0) + Math.sin(t * spd + ph) * bob + (o.float ? Math.sin(t * 1.15 + ph * 1.3) * o.float : 0);
  if (o.sway !== false) body.rotation.z = Math.sin(t * 0.8 + ph) * (o.sway ?? 0.025);
  for (const ob of rig.orbiters || []) {
    const a = t * ob.speed + ob.phase;
    ob.obj.position.set(Math.cos(a) * ob.r, ob.h + Math.sin(t * 1.7 + ob.phase) * 0.14, Math.sin(a) * ob.r);
    if (ob.spin) ob.obj.rotation.y = t * ob.spin;
  }
  for (const sp of rig.spinners || []) {
    const axis = sp.axis || 'y';
    sp.obj.rotation[axis] = (sp.base || 0) + t * (sp.speed || 1);
  }
  for (const p of rig.pulsers || []) {
    const s = 1 + Math.sin(t * (p.speed || 2) + ph) * (p.amount || 0.05);
    p.obj.scale.setScalar((p.base || 1) * s);
    if (p.glow) p.glow.material.opacity = 0.55 + Math.sin(t * 2.4 + ph) * 0.25;
  }
  return animProgress(rig, dt);
}

// Crea un orbe orbitador y lo registra en el rig.
export function orbiter(rig, color, r = 1.4, h = 1.8, speed = 1.2, size = 0.18, phase = 0) {
  const o = orb(color, '#ffffff', size, 1.3);
  rig.body.add(o);
  const entry = { obj: o, r, h, speed, phase, spin: 2.5 };
  rig.orbiters.push(entry);
  return o;
}

// Ojos brillantes reutilizables.
export function eyes(parent, x, y, z, color, size = 0.07) {
  const m = mat(color, { emissive: color, emissiveIntensity: 2.4, roughness: 0.2 });
  add(parent, GEO.sphere(size, 10, 8), m, { pos: [-x, y, z] });
  add(parent, GEO.sphere(size, 10, 8), m, { pos: [x, y, z] });
}
