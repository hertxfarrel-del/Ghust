// Escena 3D del Bosque Eutanio: isla flotante, sendero, 15 nodos de nivel y héroe controlable.
import * as THREE from 'three';
import { GEO, TAU, add, group, mat, glowMat, glowSprite, orb, skyDome, makeStars, makeMotes, makeFloatingIsland, runeRing, textSprite, clamp, damp, pick } from './utils.js';
import { buildHero } from './hero.js';
import { buildMonster } from './monsters.js';
import { ADVENTURE_LEVELS } from '../content.js';

const PREVIEW_H = { deadpis: 0.92, deadtouchers: 1.02, delpidos: 0.98, regilous: 1.38 };
const RING_R = 0.86;

export class MapStage {
  constructor(engine) {
    this.engine = engine;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#08201f', 0.021);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 220);
    this.active = false;
    this.keys = new Set();
    this.joy = { x: 0, y: 0 };
    this.player = { x: -9.8, z: 5.6, vx: 0, vz: 0, face: Math.PI * 0.25 };
    this.moveAmount = 0;
    this.currentNode = null;
    this.activeBeacon = null;
    this.state = null;
    this.hooks = {};
    this.heroKey = '';
    this.build();
    this._onKeyDown = (e) => {
      if (!this.active) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'e', 'enter', ' '].includes(k)) {
        if (k === 'e' || k === 'enter' || k === ' ') { if (this.currentNode) { e.preventDefault(); this.hooks.onInteract?.(this.currentNode.level); } }
        this.keys.add(k);
      }
    };
    this._onKeyUp = (e) => { this.keys.delete(e.key.toLowerCase()); };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', () => this.keys.clear());
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }

  build() {
    const s = this.scene;
    this.sky = skyDome('#030b12', '#0c2a30', '#1a4a3a'); s.add(this.sky);
    s.add(makeStars(520, { radiusMin: 36, radiusMax: 78, size: 0.42, colors: ['#ffffff', '#9fffe6', '#d8ffb0', '#ffe9a8'] }));
    s.add(new THREE.HemisphereLight('#9fdfe8', '#0c2420', 1.15));
    const key = new THREE.DirectionalLight('#d8ffe8', 1.9); key.position.set(6, 14, 8); s.add(key);
    this.sun = key;
    const rimL = new THREE.PointLight('#3fe0c0', 110, 44, 1.5); rimL.position.set(-10, 7, -7); s.add(rimL);
    const rimR = new THREE.PointLight('#ff7ad9', 80, 40, 1.5); rimR.position.set(10, 6, 6); s.add(rimR);

    // Isla principal
    const island = makeFloatingIsland(11.2, { topColor: '#1f4a3a', rockColor: '#1b2a3c', depth: 5.6, accent: '#9fffd0' });
    island.position.y = -0.34; s.add(island); this.island = island;
    // Montículo central y anillos de energía
    add(s, GEO.cyl(2.2, 2.9, 0.5, 18), mat('#173a30', { roughness: 0.92 }), { pos: [-1.4, 0.05, -3.4], scale: [1, 1, 0.7] });
    const arenaRing = runeRing(9.3, '#7fe6c8', { opacity: 0.24, tube: 0.04, ticks: 40, tickLen: 0.36, inner: 0.94 });
    arenaRing.rotation.x = Math.PI / 2; arenaRing.position.y = 0.07; s.add(arenaRing); this.arenaRing = arenaRing;

    // Sendero: tubo luminoso que une todos los nodos
    const pts = ADVENTURE_LEVELS.map(l => new THREE.Vector3(l.position[0], 0.09, l.position[1]));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    const path = new THREE.Mesh(new THREE.TubeGeometry(curve, 150, 0.26, 7, false), mat('#d8c98f', { roughness: 0.85, emissive: '#6a5a2a', emissiveIntensity: 0.35 }));
    path.scale.y = 0.25; path.position.y = 0.08; s.add(path);
    const pathGlow = new THREE.Mesh(new THREE.TubeGeometry(curve, 150, 0.36, 6, false), glowMat('#8fffd0', 0.16));
    pathGlow.scale.y = 0.16; pathGlow.position.y = 0.11; s.add(pathGlow); this.pathGlow = pathGlow;
    // Piedras del sendero
    for (let i = 0; i < 46; i++) {
      const p = curve.getPoint(i / 45);
      const stone = add(s, GEO.dodeca(0.2 + (i % 3) * 0.06), mat(i % 2 ? '#4a5860' : '#5a6a6c', { roughness: 0.9, flatShading: true }), { pos: [p.x + Math.sin(i * 2.3) * 0.34, 0.1, p.z + Math.cos(i * 1.7) * 0.34], rot: [i, i * 0.7, i * 0.3], scale: [1, 0.45, 1] });
      if (i % 6 === 0) add(s, GEO.sphere(0.06, 6, 5), glowMat(i % 12 ? '#7ff5d0' : '#ffd98a', 0.9), { pos: [p.x + Math.sin(i * 2.3) * 0.34, 0.24, p.z + Math.cos(i * 1.7) * 0.34] });
    }

    // Árboles bioluminiscentes
    this.trees = [];
    const trunkM = mat('#2a3a3a', { roughness: 0.9 }), trunkM2 = mat('#3a3050', { roughness: 0.88 });
    const canopyCols = ['#1f8a6a', '#2a9a7a', '#3a5ab0', '#5a3a9a', '#1f6a8a', '#3a7a5a'];
    const treeDefs = [
      // borde lejano y laterales de la isla
      [-9.9, -3.6, 4.6, 0.86], [-6.6, -8.3, 5.0, 0.92], [-1.8, -10.0, 4.8, 0.86], [3.4, -9.7, 4.8, 0.88],
      [8.0, -7.1, 4.6, 0.84], [10.5, -2.4, 4.8, 0.86], [-11.0, 1.4, 4.0, 0.74], [11.0, 2.6, 4.0, 0.74],
      [-10.1, 5.9, 3.3, 0.62], [9.2, 6.9, 3.3, 0.62],
      // arbolitos interiores en los claros
      [-6.7, 0.1, 2.5, 0.46], [-0.4, 0.3, 2.7, 0.5], [4.7, -0.3, 2.4, 0.44],
    ];
    treeDefs.forEach(([x, z, h, r], i) => {
      const tg = group(s, [x, 0, z], [0, i * 1.3, 0]);
      const lean = Math.sin(i * 1.7) * 0.12;
      add(tg, GEO.cyl(r * 0.2, r * 0.34, h, 8), i % 2 ? trunkM : trunkM2, { pos: [0, h / 2, 0], rot: [lean * 0.5, 0, lean], cast: true });
      add(tg, GEO.cone(r * 0.75, r * 1.2, 7), i % 2 ? trunkM : trunkM2, { pos: [0, 0.5, 0], scale: [1.4, 1, 1.4] });
      const topX = -lean * h * 0.5;
      const col = canopyCols[i % canopyCols.length];
      const cg = group(tg, [topX, h - 0.2, 0]);
      add(cg, GEO.ico(r * 1.35, 1), mat(col, { roughness: 0.82, flatShading: true, emissive: col, emissiveIntensity: 0.22 }), { scale: [1.25, 0.8, 1.2], cast: true });
      add(cg, GEO.ico(r * 0.95, 1), mat(col, { roughness: 0.82, flatShading: true, emissive: col, emissiveIntensity: 0.3 }), { pos: [r * 0.7, r * 0.5, r * 0.3], scale: [1.1, 0.8, 1.05] });
      add(cg, GEO.ico(r * 0.8, 1), mat(col, { roughness: 0.82, flatShading: true, emissive: col, emissiveIntensity: 0.28 }), { pos: [-r * 0.6, r * 0.4, -r * 0.4], scale: [1, 0.85, 1.1] });
      for (let k = 0; k < 5; k++) {
        const a = k * 1.9 + i;
        add(cg, GEO.sphere(0.09, 6, 5), glowMat(k % 2 ? '#9fffe6' : '#ff9fe0', 0.95), { pos: [Math.cos(a) * r * 1.25, -r * 0.25 + Math.sin(k * 2.2) * r * 0.5, Math.sin(a) * r * 1.25] });
      }
      const glw = glowSprite(col, r * 4.2, 0.16); glw.position.set(0, r * 0.2, 0); cg.add(glw);
      tg.userData.ph = i * 1.4; tg.userData.topX = topX;
      this.trees.push(cg);
    });

    // Mushrooms & crystal clusters
    const shroomCaps = ['#ff7ad9', '#7ff5e0', '#ffe07a', '#b48cff'];
    const shroomSpots = [[-6.2, 5.8, 1.0], [-5.6, -4.4, 0.8], [4.0, 5.6, 0.9], [6.6, -5.8, 1.0], [0.6, -5.4, 0.85], [-8.8, 1.6, 0.8], [8.4, 1.0, 0.8], [-1.6, 8.0, 0.85], [9.6, -2.6, 0.7], [-9.4, -3.4, 0.8]];
    shroomSpots.forEach(([x, z, sc], si) => {
      const mg = group(s, [x, 0, z], [0, si * 1.1, 0]);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + si * 0.3, rr = 0.3 + (k % 2) * 0.22, hh = (0.55 + k * 0.28) * sc;
        const px = Math.cos(a) * rr, pz = Math.sin(a) * rr;
        const capCol = shroomCaps[(si + k) % shroomCaps.length];
        add(mg, GEO.cyl(0.06 * sc, 0.1 * sc, hh, 7), mat('#e8e2d0', { roughness: 0.8 }), { pos: [px, hh / 2, pz] });
        add(mg, GEO.sphere(0.26 * sc, 12, 8), mat(capCol, { roughness: 0.5, emissive: capCol, emissiveIntensity: 0.9 }), { pos: [px, hh, pz], scale: [1, 0.52, 1] });
        add(mg, GEO.sphere(0.08 * sc, 6, 5), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1.4 }), { pos: [px + 0.1 * sc, hh + 0.09 * sc, pz + 0.05 * sc] });
        add(mg, GEO.sphere(0.06 * sc, 6, 5), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1.2 }), { pos: [px - 0.12 * sc, hh + 0.07 * sc, pz - 0.08 * sc] });
      }
      const gl = glowSprite(shroomCaps[si % shroomCaps.length], 1.6 * sc, 0.3); gl.position.set(0, 0.6 * sc, 0); mg.add(gl);
    });
    // Cristales y rocas
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + 0.2, r = 9.6 + (i % 3) * 0.55;
      const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.92;
      add(s, GEO.dodeca(0.45 + (i % 3) * 0.2), mat(i % 2 ? '#2a3a4a' : '#2f3f52', { roughness: 0.85, flatShading: true }), { pos: [x, 0.05, z], rot: [i, i * 0.7, i * 0.4], scale: [1.2, 0.7, 1], cast: true });
      if (i % 4 === 0) for (let k = 0; k < 3; k++) add(s, GEO.octa(0.16 + k * 0.04, 0), mat('#6fe6ff', { roughness: 0.15, metalness: 0.4, emissive: '#3fb8ff', emissiveIntensity: 1.1, transparent: true, opacity: 0.9 }), { pos: [x + (k - 1) * 0.22, 0.45 + k * 0.12, z + 0.2], rot: [0.2 * k, 0.4 * k, 0.3 * (k - 1)], scale: [0.55, 1.7, 0.55] });
    }
    // Luciérnagas / esporas
    this.motes = makeMotes({ count: 150, colors: ['#9fffe6', '#ffe9a0', '#ff9fe0', '#b8ff8a'], size: 0.22, area: [22, 4.5, 17], center: [0, 2.2, 0], speed: 0.3, opacity: 0.85 });
    s.add(this.motes.points);
    this.motes2 = makeMotes({ count: 40, colors: ['#ffe9a0', '#b8ff8a'], size: 0.16, area: [20, 5, 16], center: [0, 2.8, 0], speed: 0.5, opacity: 0.9, mode: 'orbit' });
    s.add(this.motes2.points);

    // Nodos de nivel
    this.nodes = ADVENTURE_LEVELS.map(level => this.buildNode(level));
    // Héroe
    this.heroAnchor = group(s, [0, 0.08, 0]);
    this.heroRing = runeRing(0.62, '#ffe9a8', { opacity: 0.75, tube: 0.022, ticks: 12, tickLen: 0.12 });
    this.heroRing.rotation.x = Math.PI / 2; this.heroAnchor.add(this.heroRing);
    const hg = glowSprite('#ffe9a8', 3.0, 0.25); hg.position.y = 0.2; this.heroAnchor.add(hg); this.heroGlow = hg;
    // Baliza del siguiente nivel
    const beacon = group(s, [0, 0, 0]);
    const beam = add(beacon, GEO.cyl(0.5, 0.16, 7.5, 16, 1, true), glowMat('#ffe08a', 0.13), { pos: [0, 3.75, 0] });
    const gem = add(beacon, GEO.octa(0.3, 0), mat('#ffe08a', { roughness: 0.2, metalness: 0.4, emissive: '#ffcf5a', emissiveIntensity: 1.7 }), { pos: [0, 2.4, 0], scale: [0.8, 1.4, 0.8] });
    const halo = glowSprite('#ffd166', 2.6, 0.5); halo.position.set(0, 2.4, 0); beacon.add(halo);
    beacon.visible = false; s.add(beacon); this.beacon = { g: beacon, gem, halo };
  }

  buildNode(level) {
    const [x, z] = level.position;
    const g = group(this.scene, [x, 0, z]);
    // Pedestal
    add(g, GEO.cyl(RING_R * 0.92, RING_R * 1.04, 0.2, 20), mat(level.isBoss ? '#3a3050' : '#2a3d42', { roughness: 0.75, metalness: 0.25, flatShading: true }), { pos: [0, 0.1, 0], cast: true });
    add(g, GEO.cyl(RING_R * 0.78, RING_R * 0.86, 0.08, 20), mat(level.isBoss ? '#5a4a70' : '#3f5860', { roughness: 0.65, metalness: 0.3 }), { pos: [0, 0.22, 0] });
    const ring = runeRing(RING_R, '#9fb7cc', { opacity: 0.75, tube: 0.04, ticks: 16, tickLen: 0.2, inner: 0.82 });
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.29; g.add(ring);
    const glow = glowSprite('#9fb7cc', 2.6, 0.35); glow.position.y = 0.55; g.add(glow);
    // Monstruo en miniatura
    const holder = group(g, [0, 0.26, 0]);
    const model = buildMonster(level.kind, level.variant, {});
    const box = new THREE.Box3().setFromObject(model);
    const h0 = Math.max(0.1, box.max.y - box.min.y);
    const sc = (PREVIEW_H[level.kind] || 1) / h0;
    const inner = group(holder, [0, 0, 0]);
    inner.add(model);
    model.scale.multiplyScalar(sc);
    model.position.y -= box.min.y * sc;
    inner.rotation.y = (level.number * 0.37) % 0.9 - 0.45;
    // Cúpula de bloqueo
    const dome = new THREE.Mesh(GEO.sphere(PREVIEW_H[level.kind] * 0.72, 16, 12), new THREE.MeshBasicMaterial({ color: '#0a1418', transparent: true, opacity: 0.55, depthWrite: false }));
    dome.position.y = PREVIEW_H[level.kind] * 0.48; g.add(dome); dome.visible = false;
    // Etiqueta numérica
    const spr = textSprite([String(level.number)], { size: 92, width: 200, height: 200, color: '#fff6da', stroke: 'rgba(6,12,14,0.9)', font: 'Cinzel', weight: 800 });
    spr.position.set(0, 2.05 + (level.isBoss ? 0.3 : 0), 0); spr.scale.set(0.86, 0.86, 1); g.add(spr);
    // Base de estado
    const status = group(g, [0, 0.3, 0]);
    return { level, g, x, z, holder, inner, model, ring, glow, dome, spr, status, rig: model.userData.rig };
  }

  setState(state, onNodeEnter, onLocked, onInteract, extra = {}) {
    this.state = state;
    this.hooks = { onNodeEnter, onLocked, onInteract, onPrompt: extra.onPrompt || this.hooks.onPrompt, onUpdate: extra.onUpdate || this.hooks.onUpdate };
    const cleared = new Set(state.clearedLevels || []);
    const nextId = (state.clearedLevels?.length || 0) + 1;
    this.nextNodeId = nextId <= 15 ? nextId : null;
    for (const n of this.nodes) {
      const isCleared = cleared.has(n.level.id);
      const isNext = n.level.id === nextId;
      const unlocked = isCleared || isNext;
      n.isCleared = isCleared; n.isNext = isNext; n.unlocked = unlocked;
      const col = isCleared ? '#7fe6a0' : isNext ? '#ffd166' : '#7f95a8';
      n.ring.children.forEach(ch => { if (ch.material && ch.material.color) ch.material.color.set(col); if (ch.material) ch.material.opacity = unlocked ? 0.8 : 0.38; });
      n.glow.material.color.set(col); n.glow.material.opacity = isCleared ? 0.3 : isNext ? 0.48 : 0.16;
      n.dome.visible = !unlocked;
      n.spr.material.opacity = unlocked ? 1 : 0.62;
      n.spr.material.color = new THREE.Color(isCleared ? '#c8ffd8' : isNext ? '#ffe9a8' : '#b8c6d6');
    }
    // Baliza sobre el siguiente nodo
    const bn = this.nodes.find(n => n.isNext);
    if (bn) { this.beacon.g.visible = true; this.beacon.g.position.set(bn.x, 0, bn.z); this.activeBeacon = bn; } else { this.beacon.g.visible = false; this.activeBeacon = null; }
  }

  setHero(kind, el) {
    const key = `${kind}:${el.id}`;
    if (key === this.heroKey && this.heroModel) return;
    this.heroKey = key;
    if (this.heroModel) this.heroAnchor.remove(this.heroModel);
    const hero = buildHero(kind, el);
    hero.scale.setScalar(0.92);
    hero.rotation.y = 0;
    this.heroModel = hero; this.heroModelKey = key;
    this.heroAnchor.add(hero);
    this.heroRing.children.forEach(ch => { if (ch.material && ch.material.color) ch.material.color.set(el.c2); });
    this.heroGlow.material.color.set(el.c1);
  }

  placePlayerAt(state) {
    const cleared = state.clearedLevels || [];
    if (cleared.length > 0) {
      const n = this.nodes.find(n => n.level.id === cleared[cleared.length - 1]);
      if (n) { this.player.x = n.x + 0.3; this.player.z = n.z + 0.7; }
    } else { this.player.x = -7.2; this.player.z = 6.4; }
    this.player.vx = 0; this.player.vz = 0;
    if (this.activeBeacon) {
      const dx = this.activeBeacon.x - this.player.x, dz = this.activeBeacon.z - this.player.z;
      this.player.face = Math.atan2(dx, dz);
    }
    this.currentNode = null; this.triggeredNode = null;
    this.heroAnchor.position.set(this.player.x, 0.08, this.player.z);
  }

  enter(params = {}) {
    this.active = true;
    this.hooks = {
      onNodeEnter: params.onNodeEnter || this.hooks.onNodeEnter,
      onLocked: params.onLocked || this.hooks.onLocked,
      onInteract: params.onInteract || this.hooks.onInteract,
      onPrompt: params.onPrompt || this.hooks.onPrompt,
      onUpdate: params.onUpdate || this.hooks.onUpdate,
    };
    this._hadPrompt = false;
    if (params.state) {
      this.setState(params.state, params.onNodeEnter, params.onLocked, params.onInteract, { onPrompt: params.onPrompt, onUpdate: params.onUpdate });
      this.setHero(params.state.heroClass, this._el(params.state));
      if (!params.keepPosition) this.placePlayerAt(params.state);
    }
    this.keys.clear(); this.joy.x = 0; this.joy.y = 0;
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
    this.joy.active = false;
    if (params.joy) this.joy = params.joy;
  }
  _el(state) { return paramsEl(state); }

  exit() { this.active = false; this.keys.clear(); }

  setJoystick(x, y) { this.joy.x = x; this.joy.y = y; }

  resize(w, h, aspect) {
    const cam = this.camera; cam.aspect = aspect;
    this.mobile = w < 880; this.aspect = aspect;
    cam.fov = this.mobile ? 46 : 40;
    cam.updateProjectionMatrix();
    this.viewW = w; this.viewH = h;
  }

  update(dt, t) {
    // Entrada
    let ix = 0, iz = 0;
    const k = this.keys;
    if (k.has('w') || k.has('arrowup')) iz -= 1;
    if (k.has('s') || k.has('arrowdown')) iz += 1;
    if (k.has('a') || k.has('arrowleft')) ix -= 1;
    if (k.has('d') || k.has('arrowright')) ix += 1;
    ix += this.joy.x || 0; iz += this.joy.y || 0;
    const mag = Math.hypot(ix, iz);
    if (mag > 1) { ix /= mag; iz /= mag; }
    const speed = 4.1;
    const p = this.player;
    p.vx = damp(p.vx, ix * speed, 10, dt); p.vz = damp(p.vz, iz * speed, 10, dt);
    p.x += p.vx * dt; p.z += p.vz * dt;
    // Límite circular de la isla
    const R = 9.7, d = Math.hypot(p.x, p.z);
    if (d > R) { p.x = (p.x / d) * R; p.z = (p.z / d) * R; }
    const moving = Math.hypot(p.vx, p.vz) > 0.35;
    if (moving) p.face = damp(p.face, Math.atan2(p.vx, p.vz), 12, Math.min(1, dt * 8));
    this.heroAnchor.position.set(p.x, 0.08, p.z);
    if (this.heroModel) {
      this.heroModel.rotation.y = p.face;
      const rig = this.heroModel.userData.rig;
      if (rig) {
        if (moving && rig.action === null && Math.random() < dt * 2.2) rig.action = { type: this.heroKey.startsWith('guerrero') ? 'swing' : 'swing2', t: 0, dur: 0.32 };
        rig.update(dt, t);
      }
    }
    // Animar monstruos
    for (const n of this.nodes) {
      const rig = n.rig;
      if (rig && rig.update) rig.update(dt, t + n.level.number * 0.7);
      n.holder.position.y = 0.26 + Math.sin(t * 1.3 + n.level.number) * 0.04;
      if (n.isNext) { n.glow.material.opacity = 0.4 + Math.sin(t * 3) * 0.14; n.ring.scale.setScalar(1 + Math.sin(t * 2.4) * 0.035); }
      else if (n.isCleared) { n.ring.scale.setScalar(1); }
    }
    // Detección de nodo cercano
    let best = null, bestD = 1.28;
    for (const n of this.nodes) { const dd = Math.hypot(p.x - n.x, p.z - n.z); if (dd < bestD) { bestD = dd; best = n; } }
    if (best !== this.currentNode) {
      this.currentNode = best;
      if (best) { this.hooks.onNodeEnter?.(best.level, best.isCleared, best.unlocked); if (!best.unlocked) this.hooks.onLocked?.(best.level); }
    }
    if (best) {
      this.hooks.onPrompt?.(best.level, best.isCleared, best.unlocked, true);
    } else if (this._hadPrompt) {
      this.hooks.onPrompt?.(null, false, false, false);
    }
    this._hadPrompt = !!best;
    // Cámara
    const cam = this.camera;
    let tx, tz, ty, lx, lz;
    if (this.mobile) { tx = p.x * 0.7; tz = p.z * 0.7 + 8.6; ty = 11.8; lx = p.x * 0.74; lz = p.z * 0.74 - 1.2; }
    else { tx = p.x * 0.68 + 0.9; tz = p.z * 0.68 + 8.3; ty = 11.5; lx = p.x * 0.72 + 0.9; lz = p.z * 0.72 - 0.6; }
    cam.position.x = damp(cam.position.x, tx, 3.2, dt);
    cam.position.y = damp(cam.position.y, ty, 3.2, dt);
    cam.position.z = damp(cam.position.z, tz, 3.2, dt);
    this._look = this._look || new THREE.Vector3(lx, 0.7, lz);
    this._look.x = damp(this._look.x, lx, 4, dt); this._look.z = damp(this._look.z, lz, 4, dt); this._look.y = 0.7;
    cam.lookAt(this._look);
    // Ambiente
    this.arenaRing.rotation.z = t * 0.03;
    this.pathGlow.material.opacity = 0.12 + Math.sin(t * 1.6) * 0.05;
    this.trees.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.7 + i * 1.3) * 0.035; c.rotation.x = Math.cos(t * 0.6 + i) * 0.025; });
    this.motes.update(dt, t); this.motes2.update(dt, t);
    this.heroRing.rotation.z = t * 0.5;
    if (this.beacon.g.visible) {
      this.beacon.gem.position.y = 2.3 + Math.sin(t * 2.2) * 0.16; this.beacon.gem.rotation.y = t * 1.2;
      this.beacon.halo.position.y = this.beacon.gem.position.y;
      this.beacon.halo.material.opacity = 0.4 + Math.sin(t * 3) * 0.14;
      this.beacon.g.rotation.y = t * 0.6;
    }
    this.hooks.onUpdate?.(this.player, this.currentNode, this);
  }
}

function paramsEl(state) {
  // Importación diferida para evitar ciclo con data.js en el constructor
  return ELEMENT_CACHE[state.elementId] || ELEMENT_CACHE.fuego;
}
import { ELEMENT_MAP } from '../data.js';
const ELEMENT_CACHE = ELEMENT_MAP;
