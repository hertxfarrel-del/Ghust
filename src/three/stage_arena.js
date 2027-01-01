// Escena de Battlegrounds: arena oscura con el jefe seleccionado en exhibición.
import * as THREE from 'three';
import {
  GEO, TAU, add, group, mat, glowMat, glowSprite, orb, skyDome, makeStars, makeMotes,
  makeFloatingIsland, runeRing, clamp, damp, disposeObject,
} from './utils.js';
import { buildBoss } from './bosses.js';
import { RARITIES } from '../content.js';

export class ArenaStage {
  constructor(engine) {
    this.engine = engine;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#160814', 0.022);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 220);
    this.boss = null;
    this.bossModel = null;
    this.rarityColor = '#ff7a9a';
    this.flash = 0;
    this.mode = 'battlegrounds';
    this.build();
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }

  build() {
    const s = this.scene;
    this.sky = skyDome('#0c0412', '#2a0a22', '#4a1234'); s.add(this.sky);
    s.add(makeStars(520, { radiusMin: 34, radiusMax: 74, size: 0.42, colors: ['#ffffff', '#ffc4a8', '#ff9fc8', '#cfd8ff'] }));
    this.hemi = new THREE.HemisphereLight('#ffc9d8', '#1c0a1a', 1.0); s.add(this.hemi);
    this.key = new THREE.DirectionalLight('#ffe2d0', 2.0); this.key.position.set(3, 9, 7); s.add(this.key);
    this.rim = new THREE.PointLight('#ff4d7a', 70, 30, 1.6); this.rim.position.set(-5, 4.5, -3); s.add(this.rim);
    this.rim2 = new THREE.PointLight('#ffb347', 55, 28, 1.6); this.rim2.position.set(5, 3, 3); s.add(this.rim2);

    const d = group(s, [0, 0, 0], [0, 0, 0], 'arena-diorama');
    this.diorama = d;
    const isl = makeFloatingIsland(5.9, { topColor: '#2c1a2a', rockColor: '#1b1222', depth: 4.2, accent: '#ff8f6a' });
    isl.position.y = -0.55; d.add(isl);

    // Pedestal del jefe
    const ped = group(d, [0, 0.2, 0.35]);
    this.pedestal = ped;
    add(ped, GEO.cyl(2.25, 2.45, 0.22, 36), mat('#2c1a2e', { roughness: 0.7, metalness: 0.35, flatShading: true }), { pos: [0, 0, 0], cast: true });
    add(ped, GEO.cyl(1.95, 2.12, 0.14, 36), mat('#463050', { roughness: 0.58, metalness: 0.4 }), { pos: [0, 0.18, 0] });
    add(ped, GEO.cyl(1.62, 1.74, 0.1, 36), mat('#5a3c64', { roughness: 0.5, metalness: 0.45 }), { pos: [0, 0.3, 0] });
    this.rune1 = runeRing(2.2, '#ff7a9a', { opacity: 0.8, tube: 0.04, ticks: 24, tickLen: 0.24, inner: 0.86 });
    this.rune1.rotation.x = Math.PI / 2; this.rune1.position.y = 0.25; ped.add(this.rune1);
    this.rune2 = runeRing(1.45, '#ffcf7a', { opacity: 0.55, tube: 0.028, ticks: 16, tickLen: 0.16, inner: 0.72 });
    this.rune2.rotation.x = Math.PI / 2; this.rune2.position.y = 0.37; ped.add(this.rune2);
    const runes = [];
    [this.rune1, this.rune2].forEach(r => r.children.forEach(ch => { if (ch.material && ch.material.color) runes.push(ch.material); }));
    this.runeMats = runes;
    this.pedGlow = glowSprite('#ff6a8a', 6.5, 0.32); this.pedGlow.position.y = 1.5; ped.add(this.pedGlow);

    // Portal oscuro tras el jefe
    const portal = group(d, [0, 3.0, -2.4], [0, 0, 0]);
    this.portal = portal;
    const frame = mat('#3a2a48', { roughness: 0.35, metalness: 0.85 });
    portal.add(new THREE.Mesh(GEO.torus(2.35, 0.14, 10, 64), frame));
    const spikes = group(portal);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      add(spikes, GEO.cone(0.1, i % 2 ? 0.46 : 0.28, 5), frame, { pos: [Math.cos(a) * 2.52, Math.sin(a) * 2.52, 0], rot: [0, 0, a - Math.PI / 2] });
      if (i % 2 === 0) add(spikes, GEO.octa(0.09), glowMat('#ff7a9a', 0.9), { pos: [Math.cos(a) * 2.38, Math.sin(a) * 2.38, 0.1] });
    }
    this.portalMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uC1: { value: new THREE.Color('#ff4d6d') }, uC2: { value: new THREE.Color('#2a0a3a') } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec3 uC1; uniform vec3 uC2;
        void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
          float sw = sin(a * 4.0 + r * 10.0 - uTime * 2.4) * 0.5 + 0.5; float sw2 = sin(a * 7.0 - r * 6.0 + uTime * 1.3) * 0.5 + 0.5;
          vec3 col = mix(uC2, uC1, sw * 0.75); col = mix(col, vec3(1.0, 0.9, 0.8), pow(sw2, 5.0) * 0.5 + (1.0 - r) * 0.25);
          float alpha = smoothstep(1.0, 0.74, r) * (0.34 + 0.32 * sw); gl_FragColor = vec4(col, alpha); }`,
    });
    const disc = new THREE.Mesh(GEO.circle(2.22, 48), this.portalMat); disc.position.z = -0.03; portal.add(disc);
    const pg = glowSprite('#ff5a7a', 8.0, 0.3); pg.position.z = -0.2; portal.add(pg); this.portalGlow = pg;

    // Columnas de obsidiana
    this.floaters = [];
    const darkMat = mat('#2e2238', { roughness: 0.62, metalness: 0.4, flatShading: true });
    const cols = [[-5.2, -2.6, 4.3, 0.1], [5.4, -2.4, 4.8, -0.1], [-4.3, -4.6, 3.2, 0.16], [4.2, -4.8, 3.6, -0.18], [0.2, -5.4, 4.0, 0.04]];
    for (const [x, z, h, tilt] of cols) {
      const pgp = group(d, [x, 0.1, z]);
      add(pgp, GEO.cyl(0.42, 0.56, 0.45, 8), darkMat, { pos: [0, 0.22, 0], cast: true });
      add(pgp, GEO.cyl(0.3, 0.38, h, 8), darkMat, { pos: [0, 0.45 + h / 2, 0], cast: true });
      add(pgp, GEO.box(0.86, 0.18, 0.86), mat('#453253', { roughness: 0.6, flatShading: true }), { pos: [0, 0.45 + h + 0.09, 0] });
      const fl = add(pgp, GEO.octa(0.2, 0), glowMat('#ff8a5c', 0.9), { pos: [0, 0.45 + h + 0.44, 0] });
      const gl = glowSprite('#ff7a4d', 2.2, 0.45); gl.position.set(0, 0.45 + h + 0.44, 0); pgp.add(gl);
      pgp.rotation.z = tilt; pgp.userData.baseY = 0.1; pgp.userData.ph = Math.random() * 6; pgp.userData.flame = fl; pgp.userData.glow = gl;
      this.floaters.push(pgp);
    }
    // Cadenas flotantes y rocas
    for (const [x, z, r, y] of [[-4.4, 0.4, 0.7, 2.9], [4.6, 0.8, 0.62, 3.4], [-3.4, 2.8, 0.45, 1.2], [3.8, 3.0, 0.5, 1.5]]) {
      const rk = add(d, GEO.dodeca(r), mat('#32243e', { roughness: 0.85, flatShading: true }), { pos: [x, y, z], rot: [x, y, z] });
      rk.userData.baseY = y; rk.userData.ph = x + z; this.floaters.push(rk);
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI + Math.PI * 0.08;
      const ch = group(d, [Math.cos(a) * 4.6, 3.6, -2.4 + Math.sin(a) * 1.2]);
      for (let k = 0; k < 5; k++) add(ch, GEO.torus(0.12, 0.035, 5, 12), mat('#6a5a78', { roughness: 0.4, metalness: 0.85 }), { pos: [0, -k * 0.24, 0], rot: [k % 2 ? 0 : Math.PI / 2, 0, 0] });
      ch.userData.baseY = 3.6; ch.userData.ph = i; this.floaters.push(ch);
    }
    // Orbes de energía
    this.orbs = [];
    for (let i = 0; i < 5; i++) {
      const o = orb(['#ff4d6d', '#ffb347', '#c05cff', '#ff7aa8', '#ffd166'][i], '#ffffff', 0.12, 1.5);
      o.userData.ph = i * 1.3; o.userData.rad = 2.9 + i * 0.32; o.userData.h = 1.6 + i * 0.55; d.add(o); this.orbs.push(o);
    }
    // Brasas
    this.embers = makeMotes({ count: 110, colors: ['#ff5a3c', '#ffb347', '#ff4d7a', '#ffd9a0'], size: 0.2, area: [11, 8, 8], center: [0, 3.2, -0.5], speed: 0.55, opacity: 0.85, mode: 'rise' });
    s.add(this.embers.points);
    this.motes = makeMotes({ count: 60, colors: ['#ffb347', '#ff8f6a', '#cf9cff'], size: 0.22, area: [11, 5, 7], center: [0, 3.0, -1], speed: 0.22, opacity: 0.7 });
    s.add(this.motes.points);

    // Ancla del jefe
    this.bossAnchor = group(ped, [0, 0.34, 0]);
    this.setBoss(null);
  }

  setBoss(boss) {
    this.boss = boss || null;
    if (this.bossModel) {
      this.bossAnchor.remove(this.bossModel);
      disposeObject(this.bossModel);
      this.bossModel = null;
    }
    const rar = boss ? RARITIES[boss.rarity] : null;
    const col = rar ? rar.color : '#ff7a9a';
    this.rarityColor = col;
    const c1 = boss?.palette?.[0] || '#ff4d6d';
    const c2 = boss?.palette?.[1] || '#ffb347';
    this.rim.color.set(c1); this.rim2.color.set(c2 === '#ffffff' ? '#ffe9c4' : c2);
    this.pedGlow.material.color.set(col);
    this.portalMat.uniforms.uC1.value.set(c1);
    this.portalMat.uniforms.uC2.value.set(boss?.palette?.[2] || '#2a0a3a');
    this.portalGlow.material.color.set(c1);
    this.runeMats.forEach((m, i) => m.color.set(i % 13 < 7 ? col : c2));
    if (!boss) { this.pedGlow.material.opacity = 0.22; return; }
    const model = buildBoss(boss.id);
    const wrap = group(this.bossAnchor, [0, 0, 0]);
    wrap.add(model);
    if (boss.id === 'posteaspo') model.rotation.y = -0.25;
    else if (boss.id === 'maik_podion') model.rotation.y = 0.05;
    else model.rotation.y = 0.12;
    this.bossModel = wrap;
    this.flash = 1;
  }

  pulse() { this.flash = 1; }

  enter(params = {}) {
    this.setBoss(params.boss || null);
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }
  exit() {}

  resize(w, h, aspect) {
    const cam = this.camera; cam.aspect = aspect;
    this.mobile = w < 880; this.aspect = aspect; this.viewW = w; this.viewH = h;
    const d = this.diorama;
    if (this.mobile) {
      cam.fov = 46;
      d.position.set(0, 0.35, 0); d.scale.setScalar(aspect < 0.7 ? 0.86 : 0.95);
      cam.position.set(0, 4.3, 14.2); this.look = new THREE.Vector3(0, 4.35, 0);
    } else {
      cam.fov = 40;
      d.position.set(-1.75, -0.45, 0); d.scale.setScalar(1.02);
      cam.position.set(0, 2.75, 10.8); this.look = new THREE.Vector3(0, 2.25, 0);
    }
    this.camBase = { x: cam.position.x, y: cam.position.y, z: cam.position.z };
    cam.lookAt(this.look); cam.updateProjectionMatrix();
  }

  update(dt, t, pointer) {
    this.flash = Math.max(0, this.flash - dt * 1.8);
    const rig = this.bossModel?.children[0]?.userData?.rig;
    if (rig) rig.update(dt, t);
    if (this.bossModel) this.bossModel.position.y = Math.sin(t * 0.8) * 0.05;
    this.portalMat.uniforms.uTime.value = t;
    this.portal.rotation.y = Math.sin(t * 0.3) * 0.05;
    this.portalGlow.material.opacity = 0.24 + Math.sin(t * 1.7) * 0.07 + this.flash * 0.35;
    this.pedGlow.material.opacity = (this.boss ? 0.3 : 0.16) + Math.sin(t * 2.1) * 0.06 + this.flash * 0.25;
    this.rune1.rotation.z = t * 0.12; this.rune2.rotation.z = -t * 0.2;
    this.floaters.forEach((f, i) => {
      const base = f.userData.baseY ?? 0;
      f.position.y = base + Math.sin(t * 0.65 + (f.userData.ph || i)) * 0.12;
      if (f.userData.flame) { f.userData.flame.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.15); if (f.userData.glow) f.userData.glow.material.opacity = 0.38 + Math.sin(t * 4 + i) * 0.12; }
    });
    this.orbs.forEach((o, i) => {
      const a = t * 0.3 + o.userData.ph;
      o.position.set(Math.cos(a) * o.userData.rad, o.userData.h + Math.sin(t * 1.2 + o.userData.ph) * 0.3, Math.sin(a) * o.userData.rad + 0.2);
    });
    this.embers.update(dt, t); this.motes.update(dt, t);
    const cam = this.camera, base = this.camBase || { x: 0, y: 2.7, z: 10.8 };
    const px = pointer ? pointer.x : 0, py = pointer ? pointer.y : 0;
    cam.position.x += ((base.x + px * 0.4) - cam.position.x) * Math.min(1, dt * 2.6);
    cam.position.y += ((base.y - py * 0.18) - cam.position.y) * Math.min(1, dt * 2.6);
    cam.lookAt(this.look);
  }
}
