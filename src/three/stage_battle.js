// Escena de combate 3D: arena, héroe, enemigo y todos los VFX de la batalla.
import * as THREE from 'three';
import {
  GEO, TAU, add, group, mat, glowMat, glowSprite, orb, skyDome, makeStars, makeMotes,
  makeFloatingIsland, runeRing, clamp, damp, disposeObject,
} from './utils.js';
import { buildHero } from './hero.js';
import { buildMonster, computeFigureBounds } from './monsters.js';
import { buildBoss } from './bosses.js';
import { ARENA } from '../battle.js';

const MONSTER_H = { deadpis: 1.95, deadtouchers: 2.75, delpidos: 3.1, regilous: 4.35 };
const C = (v) => new THREE.Color(v);

export class BattleStage {
  constructor(engine) {
    this.engine = engine;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#0b1a1a', 0.018);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 220);
    this.battle = null;
    this.hooks = {};
    this.actors = null;
    this.telegraphs = [];
    this.ringWaves = [];
    this.sweeps = [];
    this.projectiles = [];
    this.particles = [];
    this.fx = [];
    this.shake = 0;
    this.deathT = 0;
    this.heroHitT = 0;
    this.viewW = window.innerWidth; this.viewH = window.innerHeight;
    this.build();
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }

  // ---------------------------------------------------------------- arena fija
  build() {
    const s = this.scene;
    this.sky = skyDome('#030d0c', '#0b2422', '#173a30'); s.add(this.sky);
    s.add(makeStars(480, { radiusMin: 36, radiusMax: 78, size: 0.4, colors: ['#ffffff', '#a8ffe6', '#ffe6b0', '#c8b8ff'] }));
    this.hemi = new THREE.HemisphereLight('#a8d8e8', '#101820', 1.05); s.add(this.hemi);
    this.key = new THREE.DirectionalLight('#fff0d8', 2.0); this.key.position.set(3, 10, 8); s.add(this.key);
    this.lightA = new THREE.PointLight('#ff8a4d', 55, 26, 1.6); this.lightA.position.set(-5.5, 4.2, 4); s.add(this.lightA);
    this.lightB = new THREE.PointLight('#7a6bff', 55, 26, 1.6); this.lightB.position.set(5.5, 4.0, -3); s.add(this.lightB);

    const isl = makeFloatingIsland(6.9, { topColor: '#1c2a2a', rockColor: '#141b26', depth: 4.4, accent: '#9fffe0' });
    isl.position.y = -0.62; s.add(isl);
    // Losa de combate
    add(s, GEO.cyl(5.25, 5.45, 0.34, 56), mat('#222c34', { roughness: 0.86, metalness: 0.18 }), { pos: [0, -0.17, 0] });
    add(s, GEO.cyl(4.9, 5.0, 0.08, 56), mat('#2c3943', { roughness: 0.8, metalness: 0.2 }), { pos: [0, 0.02, 0] });
    const rim = new THREE.Mesh(GEO.torus(5.22, 0.06, 6, 96), glowMat('#9fffe0', 0.55)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.03; s.add(rim); this.rim = rim;
    this.ringA = runeRing(4.55, '#9fffe0', { opacity: 0.26, tube: 0.04, ticks: 36, tickLen: 0.34, inner: 0.94 });
    this.ringA.rotation.x = Math.PI / 2; this.ringA.position.y = 0.035; s.add(this.ringA);
    this.ringB = runeRing(2.0, '#ffe6b0', { opacity: 0.18, tube: 0.03, ticks: 20, tickLen: 0.22, inner: 0.78 });
    this.ringB.rotation.x = Math.PI / 2; this.ringB.position.y = 0.04; s.add(this.ringB);
    // Grietas decorativas
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.35;
      add(s, GEO.box(0.05, 0.012, 1.6 + (i % 3) * 0.5), glowMat(i % 2 ? '#7fe6d0' : '#ffcf7a', 0.18), { pos: [Math.cos(a) * 3.3, 0.065, Math.sin(a) * 3.3], rot: [0, -a + Math.PI / 2, 0] });
    }
    // Columnas y braseros en el borde
    this.flames = [];
    const stone = mat('#2a3440', { roughness: 0.72, metalness: 0.2, flatShading: true });
    const stoneD = mat('#1f2832', { roughness: 0.8, metalness: 0.18, flatShading: true });
    const pillarAngles = [2.25, 2.72, 3.14, 3.57, 4.04];
    pillarAngles.forEach((a, i) => {
      const r = 6.2, h = i === 2 ? 4.2 : 2.6 + (i % 2) * 0.7;
      const pg = group(s, [Math.sin(a) * r, -0.3, Math.cos(a) * r]);
      const tilt = (i - 2) * -0.06;
      add(pg, GEO.box(1.0, 0.5, 1.0), stoneD, { pos: [0, 0.25, 0], rot: [0, a, 0] });
      add(pg, GEO.cyl(0.3, 0.44, h, 8), stone, { pos: [0, 0.5 + h / 2, 0], cast: true });
      add(pg, GEO.box(0.9, 0.22, 0.9), stoneD, { pos: [0, 0.6 + h, 0], rot: [0, a, 0] });
      const fl = group(pg, [0, 0.78 + h, 0]);
      add(fl, GEO.cyl(0.36, 0.24, 0.3, 12), mat('#34303c', { roughness: 0.45, metalness: 0.6 }), {});
      const flame = add(fl, GEO.cone(0.24, 0.8, 7), mat('#ffb347', { emissive: '#ff8a2e', emissiveIntensity: 2.2, roughness: 0.4 }), { pos: [0, 0.5, 0] });
      const flame2 = add(fl, GEO.cone(0.13, 0.5, 6), mat('#fff0a8', { emissive: '#ffe08a', emissiveIntensity: 2.6, roughness: 0.4 }), { pos: [0, 0.42, 0.08] });
      const gl = glowSprite('#ffb347', 2.8, 0.5); gl.position.y = 0.5; fl.add(gl);
      fl.userData = { flame, flame2, gl, ph: i * 1.3 };
      this.flames.push(fl);
      pg.rotation.z = tilt;
    });
    // Rocas flotantes
    this.rocks = [];
    for (const [x, y, z, r] of [[-6.8, 2.4, -2.6, 0.8], [6.6, 3.1, -3.2, 0.9], [-6.2, 1.6, 2.5, 0.55], [6.4, 2.0, 2.2, 0.6], [0.5, 5.6, -6.5, 1.0]]) {
      const rk = add(s, GEO.dodeca(r), stoneD, { pos: [x, y, z], rot: [x, y, z], cast: true });
      rk.userData.baseY = y; rk.userData.ph = x + z; this.rocks.push(rk);
    }
    this.motes = makeMotes({ count: 85, colors: ['#9fffe0', '#ffe6a8', '#b8d0ff', '#ffb38a'], size: 0.22, area: [13, 6, 9], center: [0, 3.2, -0.5], speed: 0.3, opacity: 0.8 });
    s.add(this.motes.points);
    this.emberMotes = makeMotes({ count: 34, colors: ['#ffb347', '#ff7a4d'], size: 0.17, area: [12, 7, 8], center: [0, 3.4, -0.5], speed: 0.42, opacity: 0.8, mode: 'rise' });
    s.add(this.emberMotes.points);
    // Arena de batalla: los actores y VFX se reconstruyen en cada combate
    this.actorRoot = group(s, [0, 0, 0]);
    this.fxRoot = group(s, [0, 0, 0]);
  }

  // ---------------------------------------------------------------- inicio de combate
  enter(params = {}) {
    const battle = params.battle;
    if (!battle) return;
    this.battle = battle;
    this.hooks = params.hooks || {};
    this.clearDynamic();
    this.shake = 0; this.deathT = 0; this.heroHitT = 0;
    this.heroEl = battle.hero.el;
    const ec = battle.cfg.enemy;

    // Ambiente según modo y elemento
    const mode = battle.mode;
    const th = mode === 'battleground'
      ? { top: '#0d040c', mid: '#2a0a22', bottom: '#431030', rim: ec.color2 || '#ffb347' }
      : { top: '#030d0c', mid: '#0b2a26', bottom: '#1c4636', rim: '#9fffe0' };
    this.sky.material.uniforms.uTop.value.set(th.top);
    this.sky.material.uniforms.uMid.value.set(th.mid);
    this.sky.material.uniforms.uBottom.value.set(th.bottom);
    this.scene.fog.color.set(th.mid);
    this.lightA.color.set(this.heroEl.c1); this.lightB.color.set(ec.color);
    this.rim.material.color.set(th.rim); this.ringA.material = this.ringA.material;

    // Héroe
    const a = this.actorRoot;
    this.playerRoot = group(a, [0, 0, 0]);
    this.heroAnchor = group(this.playerRoot, [0, 0.02, 0]);
    const hm = buildHero(battle.hero.kind, battle.hero.el);
    hm.scale.setScalar(1.02);
    this.heroModel = hm; this.heroAnchor.add(hm);
    this.heroRing = runeRing(0.86, this.heroEl.c2, { opacity: 0.85, tube: 0.028, ticks: 14, tickLen: 0.15 });
    this.heroRing.rotation.x = Math.PI / 2; this.heroRing.position.y = 0.045; this.playerRoot.add(this.heroRing);
    const hgl = glowSprite(this.heroEl.c1, 2.6, 0.3); hgl.position.y = 0.25; this.playerRoot.add(hgl);

    // Enemigo
    this.enemyRoot = group(a, [0, 0, 0]);
    this.enemyAnchor = group(this.enemyRoot, [0, 0.02, 0]);
    this.enemyModel = group(this.enemyAnchor, [0, 0, 0]);
    let model;
    if (ec.modelKind === 'boss') {
      model = buildBoss(ec.bossId);
      const target = clamp(3.85 * (ec.scale || 1), 3.4, 4.55);
      this._fitModel(model, target, 0.9);
      model.rotation.y = 0.08;
    } else {
      model = buildMonster(ec.modelKind, ec.modelVariant || 0);
      this._fitModel(model, MONSTER_H[ec.modelKind] || 2.6, 0.9);
      model.rotation.y = 0;
    }
    this.enemyRaw = model;
    this.enemyModel.add(model);
    this.enemyModelBaseZ = 0;
    this.enemyRing = runeRing(ec.modelKind === 'boss' ? 1.5 : 1.05, ec.color, { opacity: 0.8, tube: 0.035, ticks: 20, tickLen: 0.2 });
    this.enemyRing.rotation.x = Math.PI / 2; this.enemyRing.position.y = 0.045; this.enemyRoot.add(this.enemyRing);
    this.enemyGlow = glowSprite(ec.color, ec.modelKind === 'boss' ? 5.2 : 3.4, 0.28); this.enemyGlow.position.y = 1.4; this.enemyRoot.add(this.enemyGlow);

    this.enemyRoot.position.set(battle.enemyState.x, 0, battle.enemyState.z);
    this.playerRoot.position.set(battle.player.x, 0, battle.player.z);
    this.heroAnchor.rotation.y = Math.PI;
    // Suena el inicio
    this.hooks.sfx?.('battleStart');
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }

  _fitModel(model, targetH, baseY = 0) {
    const box = computeFigureBounds(model);
    const h = Math.max(0.1, box.max.y - box.min.y);
    const s = targetH / h;
    model.scale.multiplyScalar(s);
    model.position.y -= box.min.y * s - baseY * 0;
    model.updateMatrixWorld(true);
  }

  exit() { this.clearDynamic(); this.battle = null; }

  clearDynamic() {
    const disposeList = [this.actorRoot, this.fxRoot];
    for (const root of disposeList) {
      if (!root) continue;
      while (root.children.length) {
        const ch = root.children.pop();
        disposeObject(ch);
      }
    }
    this.telegraphs.forEach(tg => { if (tg.group.parent) tg.group.parent.remove(tg.group); disposeObject(tg.group); });
    this.telegraphs = [];
    for (const rw of this.ringWaves) { if (rw.mesh.parent) rw.mesh.parent.remove(rw.mesh); disposeObject(rw.mesh); }
    this.ringWaves = [];
    for (const sw of this.sweeps) { if (sw.group.parent) sw.group.parent.remove(sw.group); disposeObject(sw.group); }
    this.sweeps = [];
    for (const pr of this.projectiles) { if (pr.obj.parent) pr.obj.parent.remove(pr.obj); disposeObject(pr.obj); }
    this.projectiles = [];
    for (const p of this.particles) { if (p.sprite.parent) p.sprite.parent.remove(p.sprite); disposeObject(p.sprite); }
    this.particles = [];
    for (const f of this.fx) { if (f.obj.parent) f.obj.parent.remove(f.obj); disposeObject(f.obj); }
    this.fx = [];
    this.actors = null; this.playerRoot = null; this.enemyRoot = null; this.enemyRaw = null;
  }

  resize(w, h, aspect) {
    this.viewW = w; this.viewH = h; this.mobile = w < 880; this.aspect = aspect;
    const cam = this.camera;
    cam.aspect = aspect;
    if (this.mobile) {
      cam.fov = 48;
      this.camBase = { x: 0, y: 10.4, z: 16.2 };
      this.camLook = new THREE.Vector3(0, 1.2, 0.2);
    } else {
      cam.fov = 38;
      this.camBase = { x: 0, y: 7.0, z: 10.6 };
      this.camLook = new THREE.Vector3(0, 1.55, -0.1);
    }
    cam.position.set(this.camBase.x, this.camBase.y, this.camBase.z);
    cam.lookAt(this.camLook);
    cam.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- proyección y helpers VFX
  _project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.viewW, y: (-v.y * 0.5 + 0.5) * this.viewH };
  }
  _floatAt(x, y, z, text, cls = 'dmg') {
    const p = this._project(x, y, z);
    this.hooks.float?.({ text, cls, x: p.x, y: p.y });
  }
  _burst(x, y, z, color, n = 10, power = 4.2, size = 0.34, up = 2.2) {
    for (let i = 0; i < n; i++) {
      const sp = glowSprite(color, size * (0.6 + Math.random() * 0.8), 0.95);
      sp.position.set(x, y, z);
      this.fxRoot.add(sp);
      const a = Math.random() * TAU, v = power * (0.35 + Math.random() * 0.75);
      this.particles.push({
        sprite: sp, x, y, z, vx: Math.cos(a) * v, vy: up * (0.3 + Math.random()) * (Math.random() < 0.25 ? -0.4 : 1), vz: Math.sin(a) * v * 0.6,
        life: 0.38 + Math.random() * 0.35, max: 0.7, grav: 5.5, baseScale: sp.scale.x,
      });
    }
  }
  _spawnFx(obj, dur, update) {
    this.fxRoot.add(obj);
    this.fx.push({ obj, t: 0, dur, update });
  }
  _flat(mesh, y = 0.04) { mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; return mesh; }

  // ---------------------------------------------------------------- eventos de la simulación
  _handle(ev) {
    const b = this.battle, el = this.heroEl;
    switch (ev.type) {
      case 'playerAnim': {
        const rig = this.heroModel?.userData.rig;
        if (rig) rig.action = { type: ev.name, t: 0, dur: ev.name === 'hurt' ? 0.36 : 0.5 };
        if (ev.name === 'swing' || ev.name === 'swing2') this.hooks.sfx?.('swing');
        else if (ev.name === 'cast') this.hooks.sfx?.('cast');
        break;
      }
      case 'enemyAnim': {
        const rig = this.enemyRaw?.userData.rig;
        if (rig && rig.setAnim) rig.setAnim(ev.name, ev.name === 'hurt' ? 0.42 : 0.82);
        if (ev.name === 'slam') this.hooks.sfx?.('thud');
        else if (ev.name === 'beam' || ev.name === 'rain' || ev.name === 'spiral') this.hooks.sfx?.('cast');
        else if (ev.name === 'volley') this.hooks.sfx?.('volley');
        break;
      }
      case 'telegraph': this._makeTelegraph(ev); this.hooks.sfx?.('telegraph'); break;
      case 'explode': this._explode(ev); break;
      case 'projectileTrail': break;
      case 'enemyProj': this._makeEnemyProj(ev); break;
      case 'playerBolt': this._makePlayerBolt(ev); break;
      case 'heroBeam': this._makeHeroBeam(); break;
      case 'ring': {
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(1, 0.085, 6, 96), glowMat(ev.color, 0.85));
        mesh.rotation.x = Math.PI / 2; mesh.position.set(ev.x, 0.14, ev.z);
        mesh.scale.set(ev.r0, ev.r0, 1); mesh.visible = false;
        this.fxRoot.add(mesh);
        this.ringWaves.push({ mesh, t: -(ev.delay || 0), dur: ev.dur, r0: ev.r0, r1: ev.r1, dead: false });
        break;
      }
      case 'beamSweep': this._makeSweep(ev); break;
      case 'strike': this._strike(ev); break;
      case 'slashArc': this._slashArc(ev); break;
      case 'impact': this._impact(ev); break;
      case 'enemyHit': {
        const es = this.battle.enemyState;
        const crit = ev.crit, adv = ev.adv;
        this._floatAt(es.x + (Math.random() - 0.5) * 0.6, 2.5 + Math.random() * 0.7, es.z + 0.3, (crit ? '' : '') + ev.amount, crit ? 'dmg crit' : adv > 0 ? 'dmg adv' : 'dmg');
        if (crit) this._floatAt(es.x + 0.5, 3.3, es.z + 0.3, '¡CRÍTICO!', 'tag crit');
        if (adv > 0 && Math.random() < 0.5) this._floatAt(es.x - 0.7, 3.1, es.z + 0.4, '¡Ventaja!', 'tag adv');
        if (ev.execute) this._floatAt(es.x + 0.2, 3.5, es.z + 0.2, '¡EJECUCIÓN!', 'tag exec');
        this.hooks.sfx?.(crit ? 'crit' : 'hit');
        this._burst(es.x, 1.8, es.z + 0.3, ev.color, crit ? 10 : 5, crit ? 5 : 3.4, crit ? 0.42 : 0.3, 1.8);
        this.shake = Math.max(this.shake, crit ? 0.28 : 0.12);
        break;
      }
      case 'playerHit': {
        const p = this.battle.player;
        if (ev.amount > 0) this._floatAt(p.x, 2.3, p.z, '-' + ev.amount, 'pdmg');
        if (ev.absorbed > 0) this._floatAt(p.x + 0.5, 2.7, p.z, '-' + ev.absorbed, 'shieldtxt');
        this.heroHitT = 0.3; this.shake = Math.max(this.shake, 0.32);
        this.hooks.hurt?.(ev);
        this.hooks.sfx?.('hurt');
        this._burst(p.x, 1.4, p.z, '#ff6a6a', 6, 3, 0.3, 1.4);
        break;
      }
      case 'heal': {
        const p = this.battle.player;
        this._floatAt(p.x, 2.35, p.z, '+' + ev.amount, 'heal');
        this._healFx(p.x, p.z, el.c2);
        this.hooks.sfx?.('heal');
        break;
      }
      case 'shield': {
        const p = this.battle.player;
        this._floatAt(p.x, 2.6, p.z, '+' + ev.amount + ' escudo', 'shieldtxt');
        this._shieldFx(p.x, p.z, ev.color);
        break;
      }
      case 'drainLink': {
        const p = this.battle.player, es = this.battle.enemyState;
        for (let i = 0; i < 7; i++) {
          const sp = glowSprite(ev.color2, 0.3, 0.95);
          sp.position.set(es.x, 1.6, es.z);
          this.fxRoot.add(sp);
          this.particles.push({ sprite: sp, x: es.x, y: 1.6, z: es.z, vx: (p.x - es.x) / 0.4, vy: 0.9, vz: (p.z - es.z) / 0.4, life: 0.4 + i * 0.03, max: 0.55, grav: 0, baseScale: 0.3, homing: true });
        }
        break;
      }
      case 'enrage': {
        const es = this.battle.enemyState;
        this._floatAt(es.x, 3.5, es.z + 0.3, '¡ENFURECIDO!', 'tag rage');
        this.shake = Math.max(this.shake, 0.35);
        this.hooks.sfx?.('roar');
        break;
      }
      case 'chargeStart': {
        this.shake = Math.max(this.shake, 0.4);
        this.hooks.sfx?.('dash');
        this._burst(ev.x, 0.6, ev.z, this.battle.enemy.color, 9, 4, 0.4, 2.2);
        break;
      }
      case 'start': break;
      case 'death':
        this.deathT = 0.001;
        if (ev.who === 'enemy') {
          const es = this.battle.enemyState;
          this.shake = Math.max(this.shake, 0.55);
          this._burst(es.x, 2.0, es.z + 0.2, this.battle.enemy.color, 26, 7.5, 0.55, 3.6);
          this._burst(es.x, 1.2, es.z + 0.2, '#fff3c4', 14, 5, 0.4, 2.8);
          this.hooks.sfx?.('explode');
        } else {
          this.shake = Math.max(this.shake, 0.35);
          this._burst(this.battle.player.x, 1.2, this.battle.player.z, '#ff6a6a', 12, 4, 0.36, 2);
        }
        break;
    }
  }

  // ---------------------------------------------------------------- constructores de VFX
  _makeTelegraph(ev) {
    const color = C(ev.color);
    const g = new THREE.Group();
    this.fxRoot.add(g);
    const base = { t: 0, delay: ev.delay, shape: ev.shape, color: ev.color, rain: !!ev.rain, dead: false };
    if (ev.shape === 'circle') {
      g.position.set(ev.x, 0.05, ev.z);
      const discMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
      const disc = this._flat(new THREE.Mesh(new THREE.CircleGeometry(ev.r, 48), discMat), 0);
      g.add(disc);
      const fillMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
      const fill = this._flat(new THREE.Mesh(new THREE.CircleGeometry(ev.r * 0.97, 40), fillMat), 0.012);
      fill.scale.setScalar(0.01); g.add(fill);
      const edge = this._flat(new THREE.Mesh(new THREE.RingGeometry(Math.max(0.01, ev.r - 0.1), ev.r, 64), glowMat(ev.color, 0.9)), 0.02);
      g.add(edge);
      const inner = this._flat(new THREE.Mesh(new THREE.TorusGeometry(ev.r * 0.62, 0.025, 5, 48), glowMat(ev.color, 0.5)), 0.018);
      g.add(inner);
      base.fill = fill; base.edge = edge; base.inner = inner; base.fillMat = fillMat;
    } else if (ev.shape === 'line') {
      const dx = ev.x2 - ev.x1, dz = ev.z2 - ev.z1, len = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
      g.position.set(ev.x1, 0.05, ev.z1); g.rotation.y = ang;
      const w = ev.w || 1.5;
      const zc = len / 2;
      const planeMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
      const plane = this._flat(new THREE.Mesh(new THREE.PlaneGeometry(w, len), planeMat), 0);
      plane.rotation.set(-Math.PI / 2, 0, 0);
      // El plano debe estar en el plano XZ local con la longitud a lo largo de Z
      plane.geometry.dispose();
      plane.geometry = new THREE.PlaneGeometry(w, len); plane.rotation.set(-Math.PI / 2, 0, 0); plane.position.set(0, 0, zc);
      g.add(plane);
      const fillMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
      const fill = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, len), fillMat);
      fill.rotation.x = -Math.PI / 2; fill.position.set(0, 0.014, len / 2); g.add(fill);
      for (const sx of [-1, 1]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, len), glowMat(ev.color, 0.85));
        edge.position.set(sx * w / 2, 0.02, zc); g.add(edge);
      }
      base.fill = fill; base.fillMat = fillMat; base.mode = 'line'; base.w = w; base.len = len;
    }
    this.telegraphs.push({ ...base, group: g });
  }

  _explode(ev) {
    const col = ev.color || '#ffb347';
    const g = new THREE.Group(); g.position.set(ev.x, 0.07, ev.z);
    const r = ev.r || 1.6;
    const ring = this._flat(new THREE.Mesh(new THREE.RingGeometry(0.72, 1.0, 56), glowMat(col, 0.95)), 0);
    g.add(ring);
    const disc = this._flat(new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: C(col), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false })), 0.01);
    g.add(disc);
    this._spawnFx(g, 0.48, (f, k) => {
      const s = r * (0.35 + 0.75 * Math.sqrt(k));
      ring.scale.setScalar(s); disc.scale.setScalar(s * 0.85);
      ring.material.opacity = (1 - k) * 0.95; disc.material.opacity = (1 - k) * 0.45;
      g.position.y = 0.07 + k * 0.15;
    });
    this._burst(ev.x, 0.5, ev.z, col, ev.rain ? 7 : 12, r * 2.2, 0.45, 2.6);
    if (ev.rain) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.6, 5.5, 10, 1, true), glowMat(col, 0.5));
      beam.position.set(ev.x, 2.75, ev.z); this.fxRoot.add(beam);
      this.fx.push({ obj: beam, t: 0, dur: 0.32, update: (f, k) => { beam.material.opacity = (1 - k) * 0.55; beam.scale.set(1 - k * 0.4, 1, 1 - k * 0.4); } });
    }
    this.shake = Math.max(this.shake, ev.rain ? 0.12 : 0.22);
    this.hooks.sfx?.('explode');
  }

  _makeSweep(ev) {
    const group = new THREE.Group(); this.fxRoot.add(group);
    const marks = new THREE.Group(); group.add(marks);
    const markA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, ev.len), glowMat(ev.color, 0.5));
    markA.position.set(ev.x + Math.sin(ev.a0) * ev.len / 2, 0.07, ev.z + Math.cos(ev.a0) * ev.len / 2); markA.rotation.y = ev.a0; marks.add(markA);
    const markB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, ev.len), glowMat(ev.color, 0.5));
    markB.position.set(ev.x + Math.sin(ev.a1) * ev.len / 2, 0.07, ev.z + Math.cos(ev.a1) * ev.len / 2); markB.rotation.y = ev.a1; marks.add(markB);
    const pivot = new THREE.Group(); pivot.position.set(ev.x, 0.1, ev.z); pivot.visible = false; group.add(pivot);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(ev.w, 0.03, ev.len), glowMat(ev.color, 0.42)); outer.position.set(0, 0, ev.len / 2); pivot.add(outer);
    const core = new THREE.Mesh(new THREE.BoxGeometry(ev.w * 0.34, 0.035, ev.len), glowMat(ev.color2 || '#fff3d0', 0.95)); core.position.set(0, 0.012, ev.len / 2); pivot.add(core);
    for (let i = 0; i < 4; i++) { const gl = glowSprite(ev.color, 1.8, 0.6); gl.position.set(0, 0.3, 1.6 + i * 1.9); pivot.add(gl); }
    const charge = glowSprite(ev.color, 3.4, 0.6); charge.position.set(ev.x, 0.5, ev.z); group.add(charge);
    this.sweeps.push({ group, marks, pivot, core, outer, charge, markA, markB, t: 0, delay: ev.delay, dur: ev.dur, a0: ev.a0, a1: ev.a1, dead: false });
  }

  _makeEnemyProj(ev) {
    const o = orb(ev.color, ev.color2, ev.r || 0.3, 1.5);
    o.position.set(ev.x, 1.0, ev.z);
    this.fxRoot.add(o);
    this.projectiles.push({ obj: o, x: ev.x, z: ev.z, y: 1.0, vx: ev.vx, vz: ev.vz, life: 2.6, r: ev.r || 0.3, ph: Math.random() * 6 });
  }

  _makePlayerBolt(ev) {
    const p = this.battle.player, es = this.battle.enemyState;
    const o = orb(ev.color, ev.color2, 0.3, 1.8);
    const sx = p.x, sz = p.z + 0.3, sy = 1.4;
    o.position.set(sx, sy, sz); this.fxRoot.add(o);
    const tx = es.x, tz = es.z, ty = 1.7;
    this.fx.push({
      obj: o, t: 0, dur: ev.dur || 0.2, update: (f, k) => {
        o.position.set(sx + (tx - sx) * k, sy + (ty - sy) * k + Math.sin(k * Math.PI) * 0.3, sz + (tz - sz) * k);
        o.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.3);
      },
    });
    // estela
    for (let i = 0; i < 5; i++) {
      const sp = glowSprite(ev.color, 0.35, 0.8); sp.position.set(sx, sy, sz); this.fxRoot.add(sp);
      this.fx.push({ obj: sp, t: -i * 0.03, dur: 0.3, update: (f, k) => {
        const kk = clamp((-f.t) / 0.2, 0, 1);
        sp.position.set(sx + (tx - sx) * kk, sy + (ty - sy) * kk, sz + (tz - sz) * kk);
        sp.material.opacity = (1 - k) * 0.7;
      } });
    }
  }

  _makeHeroBeam() {
    const p = this.battle.player, es = this.battle.enemyState;
    const c1 = this.heroEl.c1, c2 = this.heroEl.c2;
    const dx = es.x - p.x, dz = es.z - p.z, len = Math.hypot(dx, dz) + 2.5, ang = Math.atan2(dx, dz);
    const g = new THREE.Group(); g.position.set(p.x, 1.25, p.z); g.rotation.y = ang;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, len), glowMat(c2, 0.95)); core.position.z = len / 2; g.add(core);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, len), glowMat(c1, 0.4)); outer.position.z = len / 2; g.add(outer);
    const gl = glowSprite(c1, 2.6, 0.8); gl.position.set(0, 0, 0.2); g.add(gl);
    this._spawnFx(g, 0.36, (f, k) => {
      const w = 1 + Math.sin(k * Math.PI) * 0.6;
      core.scale.set(w * (1 - k * 0.5), w * (1 - k * 0.5), 1); outer.scale.set(w * 1.6, w * 1.5, 1);
      core.material.opacity = (1 - k) * 0.95; outer.material.opacity = (1 - k) * 0.42; gl.material.opacity = (1 - k) * 0.8;
      if (k > 0.25 && k < 0.3) this._burst(es.x, 1.6, es.z, c2, 6, 3.4, 0.34, 1.8);
    });
    this.shake = Math.max(this.shake, 0.16);
    this.hooks.sfx?.('beam');
  }

  _strike(ev) {
    const g = new THREE.Group(); g.position.set(ev.x, 0, ev.z);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 6.2, 8, 1, true), glowMat(ev.color, 0.8)); pillar.position.y = 3.1; g.add(pillar);
    const ring = this._flat(new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 36), glowMat(ev.color, 0.9)), 0.06);
    g.add(ring);
    this._spawnFx(g, 0.34, (f, k) => {
      pillar.material.opacity = (1 - k) * 0.8; pillar.scale.set(1 - k * 0.5, 1, 1 - k * 0.5);
      ring.scale.setScalar(0.6 + k * 1.1); ring.material.opacity = (1 - k) * 0.9;
    });
    this._burst(ev.x, 0.35, ev.z, ev.color, 6, 3, 0.3, 2);
    this.hooks.sfx?.('zap');
  }

  _slashArc(ev) {
    const es = this.battle.enemyState, p = this.battle.player;
    const midX = (es.x + p.x) / 2, midZ = (es.z + p.z) / 2;
    const ang = Math.atan2(es.x - p.x, es.z - p.z);
    const g = new THREE.Group(); g.position.set(ev.heavy ? es.x : midX, 1.25, ev.heavy ? es.z : midZ);
    g.rotation.y = ang;
    const arcMat = glowMat(ev.color, 0.95);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.95, ev.heavy ? 0.13 : 0.08, 6, 30, Math.PI * 1.15), arcMat);
    arc.rotation.z = -Math.PI * 0.1; arc.rotation.x = 0.25; g.add(arc);
    const arc2 = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 6, 26, Math.PI), glowMat('#ffffff', 0.8));
    arc2.rotation.z = -Math.PI * 0.05; g.add(arc2);
    this._spawnFx(g, 0.26, (f, k) => {
      arc.scale.setScalar(0.6 + k * 1.15); arc2.scale.setScalar(0.5 + k * 1.25);
      arcMat.opacity = (1 - k) * 0.95; arc2.material.opacity = (1 - k) * 0.7;
      g.rotation.z = (k - 0.5) * 0.7; g.position.y = 1.25 + k * 0.15;
    });
  }

  _impact(ev) {
    this._burst(ev.x, 1.6, ev.z, ev.color, 8, 3.6 * (ev.r || 1), 0.34, 2.0);
    const gl = glowSprite(ev.color, 3.2 * (ev.r || 1), 0.8); gl.position.set(ev.x, 1.6, ev.z); this.fxRoot.add(gl);
    this.fx.push({ obj: gl, t: 0, dur: 0.28, update: (f, k) => { gl.material.opacity = (1 - k) * 0.8; gl.scale.setScalar((3.0 + k * 2.5) * (ev.r || 1)); } });
  }

  _healFx(x, z, color) {
    for (let i = 0; i < 12; i++) {
      const sp = glowSprite(i % 2 ? color : '#b8ffcf', 0.34, 0.95);
      sp.position.set(x + (Math.random() - 0.5) * 1.2, 0.2 + Math.random() * 0.5, z + (Math.random() - 0.5) * 0.9);
      this.fxRoot.add(sp);
      this.particles.push({ sprite: sp, x: sp.position.x, y: sp.position.y, z: sp.position.z, vx: (Math.random() - 0.5) * 0.5, vy: 1.8 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 0.4, life: 0.7 + Math.random() * 0.4, max: 1.0, grav: -0.4, baseScale: 0.34 });
    }
    const ring = this._flat(new THREE.Mesh(new THREE.RingGeometry(0.7, 0.92, 40), glowMat(color, 0.9)), 0.07);
    ring.position.set(x, 0.07, z);
    this.fxRoot.add(ring);
    this.fx.push({ obj: ring, t: 0, dur: 0.6, update: (f, k) => { ring.scale.setScalar(0.5 + k * 1.5); ring.material.opacity = (1 - k) * 0.9; } });
  }

  _shieldFx(x, z, color) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 14), glowMat(color, 0.5));
    sh.position.set(x, 1.15, z); this.fxRoot.add(sh);
    this.fx.push({ obj: sh, t: 0, dur: 0.65, update: (f, k) => { sh.material.opacity = (1 - k) * 0.5; sh.scale.setScalar(0.7 + k * 0.45); sh.rotation.y = k * 2.4; } });
  }

  // ---------------------------------------------------------------- bucle
  update(dt, t, pointer) {
    const b = this.battle;
    if (!b) return;
    const p = b.player, es = b.enemyState, ec = b.cfg.enemy;
    // Eventos de la simulación
    const evs = b.drainEvents();
    for (const ev of evs) this._handle(ev);

    // Sincronizar actores
    if (this.playerRoot) {
      this.playerRoot.position.x = damp(this.playerRoot.position.x, p.x, 22, dt);
      this.playerRoot.position.z = damp(this.playerRoot.position.z, p.z, 22, dt);
      const face = Math.PI + clamp((es.x - p.x) * 0.2, -0.5, 0.5);
      this.heroAnchor.rotation.y += (face - this.heroAnchor.rotation.y) * Math.min(1, dt * 8);
      const rig = this.heroModel?.userData.rig;
      if (rig) rig.update(dt, t);
      this.heroRing.rotation.z = t * 0.6;
      const moving = Math.hypot(b.input.x, b.input.z) > 0.1 && b.status === 'active';
      this.playerRoot.position.y = moving ? Math.abs(Math.sin(t * 9)) * 0.05 : 0;
      if (this.deathT > 0 && b.status === 'lost') {
        this.heroAnchor.rotation.x += (1.25 - this.heroAnchor.rotation.x) * Math.min(1, dt * 4);
        this.heroAnchor.position.y = damp(this.heroAnchor.position.y, 0.3, 4, dt);
      }
    }
    if (this.enemyRoot) {
      this.enemyRoot.position.x = es.x;
      this.enemyRoot.position.z = es.z;
      const rig = this.enemyRaw?.userData.rig;
      if (rig && rig.update) rig.update(dt, t);
      this.enemyRing.rotation.z = -t * 0.5;
      const pulse = 1 + Math.sin(t * 2.6) * 0.045;
      this.enemyRing.scale.setScalar(pulse);
      if (b.enemy.flash > 0) this.enemyGlow.material.opacity = 0.65 + Math.random() * 0.25;
      else this.enemyGlow.material.opacity = 0.24 + Math.sin(t * 2.1) * 0.06;
      if (b.status === 'won') {
        this.enemyModel.rotation.x = damp(this.enemyModel.rotation.x, -1.2, 3.2, dt);
        this.enemyModel.position.z = damp(this.enemyModel.position.z, -0.5, 3.2, dt);
        this.enemyModel.position.y = damp(this.enemyModel.position.y, 0.1, 3.2, dt);
        this.enemyGlow.material.opacity = Math.max(0, this.enemyGlow.material.opacity - dt * 0.6);
        this.enemyRing.material && (this.enemyRing.material.opacity = 0.2);
      } else {
        // pequeño impulso al atacar / recibir golpe
        const rigAnim = rig?.anim;
        if (rigAnim && (rigAnim.type === 'charge' || rigAnim.type === 'slam')) {
          this.enemyModel.position.z = damp(this.enemyModel.position.z, rigAnim.type === 'charge' ? 0.35 : -0.2, 8, dt);
        } else this.enemyModel.position.z = damp(this.enemyModel.position.z, 0, 8, dt);
      }
    }

    // Telegraphs
    for (const tg of this.telegraphs) {
      tg.t += dt;
      const p01 = clamp(tg.t / tg.delay, 0, 1);
      if (tg.shape === 'circle') {
        tg.fill.scale.setScalar(0.02 + 0.98 * p01);
        tg.fillMat.opacity = 0.18 + 0.18 * p01;
        tg.edge.material.opacity = 0.55 + 0.4 * Math.abs(Math.sin(tg.t * 13));
        tg.inner.scale.setScalar(1 + Math.sin(tg.t * 9) * 0.03);
        if (p01 > 0.82) tg.group.position.y = 0.05 + Math.abs(Math.sin(t * 40)) * 0.025;
      } else if (tg.mode === 'line') {
        tg.fill.scale.z = Math.max(0.01, p01); tg.fill.position.z = (tg.len / 2) * p01;
        tg.fillMat.opacity = 0.2 + 0.2 * p01;
      }
      if (tg.t >= tg.delay) tg.dead = true;
    }
    this.telegraphs = this.telegraphs.filter(tg => {
      if (!tg.dead) return true;
      if (tg.group.parent) tg.group.parent.remove(tg.group);
      disposeObject(tg.group);
      return false;
    });

    // Ondas expansivas (spiral)
    for (const rw of this.ringWaves) {
      rw.t += dt;
      if (rw.t < 0) { rw.mesh.visible = false; continue; }
      rw.mesh.visible = true;
      const k = rw.t / rw.dur;
      if (k >= 1) { rw.dead = true; continue; }
      const r = rw.r0 + (rw.r1 - rw.r0) * k;
      rw.mesh.scale.set(r, r, 1);
      rw.mesh.material.opacity = 0.85 * (1 - k * 0.55);
    }
    this.ringWaves = this.ringWaves.filter(rw => {
      if (!rw.dead) return true;
      if (rw.mesh.parent) rw.mesh.parent.remove(rw.mesh);
      disposeObject(rw.mesh);
      return false;
    });

    // Barridos de haz enemigo
    for (const sw of this.sweeps) {
      sw.t += dt;
      if (sw.t < sw.delay) {
        // aviso: líneas en los extremos + carga en el origen
        const a = sw.t / sw.delay;
        sw.markA.material.opacity = 0.25 + 0.45 * Math.abs(Math.sin(sw.t * 10));
        sw.markB.material.opacity = 0.25 + 0.45 * Math.abs(Math.sin(sw.t * 10));
        sw.pivot.visible = false;
        sw.charge.scale.setScalar(0.5 + a * 1.6); sw.charge.material.opacity = 0.4 + a * 0.5;
      } else if (sw.t <= sw.delay + sw.dur) {
        const k = (sw.t - sw.delay) / sw.dur;
        sw.charge.visible = false; sw.marks.visible = false;
        sw.pivot.visible = true;
        sw.pivot.rotation.y = sw.a0 + (sw.a1 - sw.a0) * k;
        sw.core.material.opacity = 0.95; sw.outer.material.opacity = 0.42 + Math.sin(t * 30) * 0.1;
        sw.pivot.scale.x = 0.8 + Math.sin(k * Math.PI) * 0.35;
      } else if (sw.t <= sw.delay + sw.dur + 0.25) {
        const k = (sw.t - sw.delay - sw.dur) / 0.25;
        sw.core.material.opacity = (1 - k) * 0.95; sw.outer.material.opacity = (1 - k) * 0.4;
      } else sw.dead = true;
    }
    this.sweeps = this.sweeps.filter(sw => {
      if (!sw.dead) return true;
      if (sw.group.parent) sw.group.parent.remove(sw.group);
      disposeObject(sw.group);
      return false;
    });

    // Proyectiles enemigos
    for (const pr of this.projectiles) {
      pr.x += pr.vx * dt; pr.z += pr.vz * dt; pr.life -= dt;
      pr.obj.position.set(pr.x, pr.y + Math.sin(t * 9 + pr.ph) * 0.08, pr.z);
      pr.obj.rotation.y = t * 5 + pr.ph;
      if (pr.life <= 0) pr.dead = true;
    }
    this.projectiles = this.projectiles.filter(pr => {
      if (!pr.dead) return true;
      if (pr.obj.parent) pr.obj.parent.remove(pr.obj);
      disposeObject(pr.obj);
      return false;
    });

    // Partículas
    for (const pa of this.particles) {
      pa.life -= dt;
      if (pa.homing) {
        const tx = p.x, tz = p.z;
        pa.x += (tx - pa.x) * Math.min(1, dt * 4); pa.z += (tz - pa.z) * Math.min(1, dt * 4); pa.y += dt * 0.9;
      } else {
        pa.x += pa.vx * dt; pa.y += pa.vy * dt; pa.z += pa.vz * dt; pa.vy -= pa.grav * dt;
      }
      pa.sprite.position.set(pa.x, Math.max(0.05, pa.y), pa.z);
      const k = clamp(pa.life / pa.max, 0, 1);
      pa.sprite.material.opacity = Math.min(1, k * 1.5);
      const sc = (pa.baseScale || 0.3) * (0.5 + k * 0.6);
      pa.sprite.scale.setScalar(sc);
      if (pa.life <= 0) pa.dead = true;
    }
    this.particles = this.particles.filter(pa => {
      if (!pa.dead) return true;
      if (pa.sprite.parent) pa.sprite.parent.remove(pa.sprite);
      disposeObject(pa.sprite);
      return false;
    });

    // Efectos transitorios
    for (const f of this.fx) {
      f.t += dt;
      if (f.t < 0) { f.obj.visible = false; continue; }
      f.obj.visible = true;
      const k = clamp(f.t / f.dur, 0, 1);
      f.update(f, k);
      if (f.t >= f.dur) f.dead = true;
    }
    this.fx = this.fx.filter(f => {
      if (!f.dead) return true;
      if (f.obj.parent) f.obj.parent.remove(f.obj);
      disposeObject(f.obj);
      return false;
    });

    // Ambiente
    this.ringA.rotation.z = t * 0.035; this.ringB.rotation.z = -t * 0.08;
    this.rim.material.opacity = 0.42 + Math.sin(t * 1.8) * 0.12;
    this.flames.forEach((fl, i) => {
      const u = fl.userData;
      u.flame.scale.set(1 + Math.sin(t * 9 + u.ph) * 0.12, 1 + Math.sin(t * 11 + u.ph) * 0.18, 1 + Math.cos(t * 8 + u.ph) * 0.12);
      u.flame2.scale.set(1 + Math.sin(t * 12 + u.ph) * 0.15, 1 + Math.sin(t * 14 + u.ph) * 0.2, 1);
      u.gl.material.opacity = 0.4 + Math.sin(t * 7 + u.ph) * 0.12;
      u.flame.rotation.y = t * 1.5 + i;
    });
    this.rocks.forEach((rk, i) => { rk.position.y = rk.userData.baseY + Math.sin(t * 0.65 + rk.userData.ph) * 0.16; rk.rotation.y = t * 0.12 + i; });
    this.motes.update(dt, t); this.emberMotes.update(dt, t);
    if (this.deathT > 0) this.deathT += dt;

    // Cámara
    const cam = this.camera;
    const base = this.camBase || { x: 0, y: 7, z: 10.6 };
    const look = this.camLook || new THREE.Vector3(0, 1.55, 0);
    const follow = this.mobile ? 0.5 : 0.22;
    const px = pointer ? pointer.x : 0, py = pointer ? pointer.y : 0;
    this.shake = Math.max(0, this.shake - dt * 1.9);
    const sh = this.shake * this.shake * 0.9;
    const tx = base.x + p.x * follow + px * 0.35 + (Math.random() - 0.5) * sh;
    const ty = base.y - py * 0.16 + (Math.random() - 0.5) * sh;
    cam.position.x = damp(cam.position.x, tx, 4.5, dt);
    cam.position.y = damp(cam.position.y, ty, 4.5, dt);
    cam.position.z = base.z;
    const tmp = new THREE.Vector3(look.x + p.x * follow * 0.7, look.y, look.z);
    cam.lookAt(tmp);
  }
}
