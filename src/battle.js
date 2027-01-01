// ---------------------------------------------------------------------------
// ELEMENTAL REALM — Simulación pura de combate (sin DOM ni Three.js).
// El escenario 3D consume los eventos que emite `Battle` y dibuja los VFX.
// ---------------------------------------------------------------------------
import { elementAdvantage } from './data.js';

export const ARENA = { xMin: -4.35, xMax: 4.35, zMin: -1.95, zMax: 2.6, homeX: 0.7, homeZ: -1.45 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const lerp = (a, b, t) => a + (b - a) * t;
const ABILITY_CD = { slam: 2.0, charge: 3.6, volley: 3.1, rain: 5.4, spiral: 4.8, beam: 6.2 };

export class Battle {
  constructor(cfg) {
    this.cfg = cfg;
    this.mode = cfg.mode || 'adventure';
    this.rng = cfg.rng || Math.random;
    this.t = 0;
    this.status = 'active'; // active | won | lost
    this.events = [];
    this.timers = [];
    this.hazards = [];
    this.projectiles = [];
    this.input = { x: 0, z: 0 };
    this.hero = cfg.hero;
    this.skills = (cfg.hero.skills || []).slice(0, 6);
    this.healInfo = cfg.hero.heal || null;
    this.player = {
      x: -0.6, z: 2.1, hp: cfg.hero.maxHp, maxHp: cfg.hero.maxHp, shield: 0,
      invuln: 0, hurtT: 0, cds: [0, 0, 0, 0, 0, 0], healCd: 0, basicCd: 0,
    };
    const en = cfg.enemy;
    this.enemy = {
      name: en.name, title: en.title || '', hp: en.hp, maxHp: en.hp, damage: en.damage,
      themeKey: en.themeKey || 'planta', color: en.color || '#ff8a5c', color2: en.color2 || '#ffd166',
      kit: (en.kit && en.kit.length ? en.kit : ['slam']).slice(),
      attackDelay: en.attackDelay || 1.8,
      cds: {}, timer: 1.45, enraged: false, flash: 0,
    };
    this.enemyState = { x: ARENA.homeX, z: ARENA.homeZ, homeX: ARENA.homeX, homeZ: ARENA.homeZ, busy: 0 };
    this.adv = elementAdvantage(this.hero.el.themeKey, this.enemy.themeKey);
    this.stats = { casts: 0, damageDealt: 0, damageTaken: 0 };
    this._ev('start', { mode: this.mode });
  }

  _ev(type, data = {}) { this.events.push({ type, t: this.t, ...data }); }
  drainEvents() { const e = this.events; this.events = []; return e; }
  _after(delay, fn) { this.timers.push({ t: delay, fn }); }
  setInput(x, z) { this.input.x = x; this.input.z = z; }

  // ------------------------------------------------------------- acciones del héroe
  useBasic() {
    if (this.status !== 'active') return false;
    const p = this.player;
    if (p.basicCd > 0) return false;
    p.basicCd = 0.62;
    this.stats.casts++;
    const el = this.hero.el;
    this._ev('playerAnim', { name: this.hero.kind === 'guerrero' ? 'swing' : 'swing2' });
    this._ev('slashArc', { color: el.c2, heavy: false });
    this._after(0.09, () => this._damageEnemy(this.hero.power * 0.85));
    return true;
  }

  useSkill(slot) {
    if (this.status !== 'active') return false;
    const sk = this.skills[slot];
    const p = this.player;
    if (!sk || p.cds[slot] > 0) return false;
    p.cds[slot] = sk.cooldown;
    this.stats.casts++;
    const el = this.hero.el;
    const c1 = el.c1, c2 = el.c2;
    const e = this.enemyState;
    const raw = this.hero.power * sk.mult;
    const kind = sk.kind;
    const isWarrior = this.hero.kind === 'guerrero';
    if (kind === 'slash') this._ev('playerAnim', { name: isWarrior ? 'swing' : 'swing2' });
    else if (kind === 'shield') this._ev('playerAnim', { name: 'heal' });
    else this._ev('playerAnim', { name: 'cast' });

    if (kind === 'bolt') {
      this._ev('playerBolt', { tx: e.x, tz: e.z, color: c1, color2: c2, dur: 0.2 });
      this._after(0.2, () => {
        if (this.status !== 'active') return;
        this._ev('impact', { x: this.enemyState.x, z: this.enemyState.z, color: c2, r: 1.0 });
        this._damageEnemy(raw);
      });
    } else if (kind === 'nova') {
      this._ev('explode', { x: e.x, z: e.z, r: 2.1, color: c1, color2: c2, hero: true });
      this._after(0.14, () => {
        if (this.status !== 'active') return;
        this._ev('impact', { x: this.enemyState.x, z: this.enemyState.z, color: c2, r: 1.4 });
        this._damageEnemy(raw);
      });
    } else if (kind === 'beam') {
      this._ev('heroBeam', { color: c1, color2: c2 });
      this._after(0.16, () => {
        if (this.status !== 'active') return;
        this._damageEnemy(raw);
      });
    } else if (kind === 'storm') {
      const hits = Math.max(1, sk.hits || 4);
      for (let i = 0; i < hits; i++) {
        this._after(0.14 + i * 0.14, () => {
          if (this.status !== 'active') return;
          const ex = this.enemyState.x, ez = this.enemyState.z;
          const jx = (this.rng() - 0.5) * 1.5, jz = (this.rng() - 0.5) * 1.1;
          this._ev('strike', { x: ex + jx, z: ez + jz, color: i % 2 ? c2 : c1 });
          this._ev('impact', { x: ex + jx * 0.3, z: ez + jz * 0.3, color: c2, r: 0.7 });
          this._damageEnemy(raw / hits);
        });
      }
    } else if (kind === 'slash') {
      this._ev('slashArc', { color: c1, heavy: true });
      this._after(0.1, () => {
        if (this.status !== 'active') return;
        this._ev('impact', { x: this.enemyState.x, z: this.enemyState.z, color: c1, r: 1.0 });
        this._damageEnemy(raw);
      });
    } else if (kind === 'shield') {
      this._after(0.08, () => {
        if (this.status !== 'active') return;
        this._damageEnemy(raw);
        const gain = Math.round(p.maxHp * (sk.shieldPct || 0.12));
        p.shield = Math.min(Math.round(p.maxHp * 0.45), p.shield + gain);
        this._ev('shield', { amount: gain, shield: p.shield, color: c2 });
      });
    } else if (kind === 'drain') {
      this._after(0.1, () => {
        if (this.status !== 'active') return;
        this._ev('impact', { x: this.enemyState.x, z: this.enemyState.z, color: c2, r: 0.9 });
        const dealt = this._damageEnemy(raw);
        const healed = this._healPlayer(Math.round(dealt * (sk.drainPct || 0.26)));
        if (healed > 0) this._ev('drainLink', { color: c1, color2: c2 });
      });
    } else if (kind === 'execute') {
      this._after(0.12, () => {
        if (this.status !== 'active') return;
        const e2 = this.enemy;
        let amount = raw;
        const low = e2.hp / e2.maxHp <= 0.42;
        if (low) amount *= 1 + (sk.executeBonus || 0.4);
        this._ev('impact', { x: this.enemyState.x, z: this.enemyState.z, color: low ? '#fff3c4' : c1, r: 1.2 });
        this._damageEnemy(amount, { execute: low });
      });
    }
    return true;
  }

  useHeal() {
    if (this.status !== 'active') return false;
    const p = this.player;
    if (!this.healInfo || p.healCd > 0 || p.hp >= p.maxHp) return false;
    p.healCd = this.healInfo.cooldown || 20;
    this._ev('playerAnim', { name: 'heal' });
    this._after(0.16, () => {
      if (this.status !== 'active') return;
      this._healPlayer(p.maxHp * (this.healInfo.percent || 0.24));
    });
    return true;
  }

  // ------------------------------------------------------------- daño y curación
  _healPlayer(raw) {
    const p = this.player;
    const before = p.hp;
    p.hp = Math.min(p.maxHp, p.hp + Math.max(0, Math.round(raw)));
    const healed = p.hp - before;
    if (healed > 0) this._ev('heal', { amount: healed, hp: p.hp, maxHp: p.maxHp, target: 'player' });
    return healed;
  }

  _damageEnemy(raw, meta = {}) {
    if (this.status !== 'active') return 0;
    const e = this.enemy, el = this.hero.el;
    let mult = 1;
    if (this.adv > 0) mult *= 1.25 * (1 + (el.passiveData?.value || 0) / 100);
    else if (this.adv < 0) mult *= 0.82;
    const crit = this.rng() < 0.1;
    if (crit) mult *= 1.55;
    const variance = 0.93 + this.rng() * 0.14;
    const amount = Math.max(1, Math.round(raw * mult * variance));
    e.hp = Math.max(0, e.hp - amount);
    e.flash = 0.22;
    this.stats.damageDealt += amount;
    this._ev('enemyHit', { amount, crit, adv: this.adv, hp: e.hp, maxHp: e.maxHp, color: e.color, execute: !!meta.execute });
    this._ev('enemyAnim', { name: 'hurt' });
    if (e.hp <= 0) { this._enemyDefeated(); return amount; }
    if (!e.enraged && e.hp / e.maxHp <= 0.35) {
      e.enraged = true;
      this._ev('enrage', { name: e.name });
      e.timer = Math.min(e.timer, 0.85);
    }
    return amount;
  }

  _hurtPlayer(raw, source = '') {
    if (this.status !== 'active') return 0;
    const p = this.player;
    if (p.invuln > 0) return 0;
    const amount = Math.max(1, Math.round(raw));
    const absorbed = Math.min(p.shield, amount);
    p.shield -= absorbed;
    const dmg = amount - absorbed;
    p.hp = Math.max(0, p.hp - dmg);
    p.invuln = 0.5; p.hurtT = 0.32;
    this.stats.damageTaken += dmg;
    this._ev('playerHit', { amount: dmg, absorbed, total: amount, hp: p.hp, maxHp: p.maxHp, shield: p.shield, source });
    this._ev('playerAnim', { name: 'hurt' });
    if (p.hp <= 0) {
      this.status = 'lost';
      this.timers = []; this.hazards = []; this.projectiles = [];
      this._ev('death', { who: 'player' });
    }
    return dmg;
  }

  _enemyDefeated() {
    if (this.status !== 'active') return;
    this.status = 'won';
    this.timers = []; this.hazards = []; this.projectiles = [];
    this.enemyState.busy = 1e9;
    this.enemyState.x = this.enemyState.homeX; this.enemyState.z = this.enemyState.homeZ;
    this._ev('death', { who: 'enemy' });
  }

  // ------------------------------------------------------------- tick principal
  update(dt) {
    this.t += dt;
    const p = this.player, e = this.enemy;
    e.flash = Math.max(0, e.flash - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtT = Math.max(0, p.hurtT - dt);
    if (this.status !== 'active') return;

    p.basicCd = Math.max(0, p.basicCd - dt);
    p.healCd = Math.max(0, p.healCd - dt);
    for (let i = 0; i < 6; i++) p.cds[i] = Math.max(0, p.cds[i] - dt);

    let ix = this.input.x, iz = this.input.z;
    const m = Math.hypot(ix, iz);
    if (m > 1) { ix /= m; iz /= m; }
    if (m > 0.01) {
      const speed = 4.35;
      p.x = clamp(p.x + ix * speed * dt, ARENA.xMin, ARENA.xMax);
      p.z = clamp(p.z + iz * speed * dt, ARENA.zMin, ARENA.zMax);
    }

    if (this.timers.length) {
      const due = [];
      for (const tm of this.timers) { tm.t -= dt; if (tm.t <= 0) due.push(tm); }
      this.timers = this.timers.filter(tm => tm.t > 0);
      for (const tm of due) {
        if (this.status !== 'active') break;
        tm.fn();
      }
    }
    if (this.status !== 'active') return;
    this._updateHazards(dt);
    if (this.status !== 'active') return;
    this._updateProjectiles(dt);
    if (this.status !== 'active') return;
    this._updateEnemyAI(dt);
  }

  _updateEnemyAI(dt) {
    const e = this.enemy, es = this.enemyState, p = this.player;
    for (const k of Object.keys(e.cds)) e.cds[k] = Math.max(0, e.cds[k] - dt);
    if (es.busy > 0) { es.busy -= dt; return; }
    e.timer -= dt;
    if (e.timer > 0) return;
    let pool = e.kit.filter(k => !(e.cds[k] > 0));
    if (!pool.length) pool = e.kit.slice();
    const ab = pool[Math.floor(this.rng() * pool.length)];
    e.cds[ab] = (ABILITY_CD[ab] || 3) * (e.enraged ? 0.8 : 1);
    e.timer = e.attackDelay * (e.enraged ? 0.82 : 1) + this.rng() * 0.25;
    es.busy = 0.4;
    if (ab === 'slam') this._enemySlam();
    else if (ab === 'charge') this._enemyCharge();
    else if (ab === 'volley') this._enemyVolley();
    else if (ab === 'rain') this._enemyRain();
    else if (ab === 'spiral') this._enemySpiral();
    else if (ab === 'beam') this._enemyBeam();
  }

  _edmg(mult) {
    const e = this.enemy;
    return e.damage * mult * (e.enraged ? 1.12 : 1) * (0.92 + this.rng() * 0.16);
  }

  _enemySlam() {
    const e = this.enemy, p = this.player;
    const x = clamp(p.x, -4.0, 4.0), z = clamp(p.z, -1.7, 2.35), r = 1.9;
    this._ev('enemyAnim', { name: 'slam' });
    this._ev('telegraph', { shape: 'circle', x, z, r, delay: 1.0, color: e.color });
    this.hazards.push({ kind: 'zone', shape: 'circle', x, z, r, t: 0, delay: 1.0, dmg: this._edmg(1.0), color: e.color });
  }

  _enemyCharge() {
    const e = this.enemy, es = this.enemyState, p = this.player;
    const dx = p.x - es.homeX, dz = p.z - es.homeZ;
    const len = Math.max(1.2, Math.min(9.5, Math.hypot(dx, dz)));
    const nx = dx / (Math.hypot(dx, dz) || 1), nz = dz / (Math.hypot(dx, dz) || 1);
    const x2 = es.homeX + nx * Math.max(len, 6.2), z2 = es.homeZ + nz * Math.max(len, 6.2);
    const delay = 0.85, w = 1.55;
    this._ev('enemyAnim', { name: 'charge' });
    this._ev('telegraph', { shape: 'line', x1: es.homeX, z1: es.homeZ, x2, z2, w, delay, color: e.color });
    this.hazards.push({
      kind: 'charge', phase: 'warn', t: 0, delay, x1: es.homeX, z1: es.homeZ, x2, z2, w,
      dur: 0.36, backDur: 0.5, dmg: this._edmg(1.05), hit: false,
    });
  }

  _enemyVolley() {
    const e = this.enemy, es = this.enemyState;
    const n = this.mode === 'battleground' ? 4 : 3;
    this._ev('enemyAnim', { name: 'volley' });
    const speed = 8.4;
    for (let i = 0; i < n; i++) {
      this._after(i * 0.14, () => {
        if (this.status !== 'active') return;
        const p = this.player;
        const base = Math.atan2(p.x - es.x, p.z - es.z);
        const ang = base + (i - (n - 1) / 2) * 0.17 + (this.rng() - 0.5) * 0.05;
        const vx = Math.sin(ang) * speed, vz = Math.cos(ang) * speed;
        const x = es.x + Math.sin(ang) * 0.5, z = es.z + Math.cos(ang) * 0.5;
        this._ev('enemyProj', { x, z, vx, vz, color: e.color, color2: e.color2, r: 0.34 });
        this.projectiles.push({ x, z, vx, vz, r: 0.46, life: 2.6, dmg: this._edmg(0.6), color: e.color, dead: false });
      });
    }
  }

  _enemyRain() {
    const e = this.enemy, p = this.player;
    const n = this.mode === 'battleground' ? 6 : 5;
    this._ev('enemyAnim', { name: 'rain' });
    for (let i = 0; i < n; i++) {
      let x, z;
      if (i === 0) { x = p.x; z = p.z; }
      else {
        const a = this.rng() * Math.PI * 2, rr = 0.8 + this.rng() * 2.3;
        x = p.x + Math.cos(a) * rr; z = p.z + Math.sin(a) * rr * 0.85;
      }
      x = clamp(x, -4.0, 4.0); z = clamp(z, -1.7, 2.35);
      const r = 1.28, delay = 1.1 + i * 0.055;
      this._ev('telegraph', { shape: 'circle', x, z, r, delay, color: e.color2, rain: true });
      this.hazards.push({ kind: 'zone', shape: 'circle', x, z, r, t: 0, delay, dmg: this._edmg(0.58), color: e.color2, rain: true });
    }
  }

  _enemySpiral() {
    const e = this.enemy, es = this.enemyState;
    this._ev('enemyAnim', { name: 'spiral' });
    const waves = this.mode === 'battleground' ? 3 : 3;
    const dur = 1.05, r0 = 0.85, r1 = 6.5;
    for (let i = 0; i < waves; i++) {
      const delay = i * 0.36;
      this._ev('ring', { x: es.homeX, z: es.homeZ, r0, r1, delay, dur, w: 0.44, color: e.color, color2: e.color2 });
      this.hazards.push({ kind: 'ring', x: es.homeX, z: es.homeZ, r0, r1, t: -delay, dur, dmg: this._edmg(0.66), hit: false });
    }
  }

  _enemyBeam() {
    const e = this.enemy, es = this.enemyState, p = this.player;
    const aim = Math.atan2(p.x - es.homeX, p.z - es.homeZ);
    const sweep = 0.98;
    const a0 = aim - sweep, a1 = aim + sweep, delay = 0.72, dur = 1.15, len = 8.8, w = 0.66;
    this._ev('enemyAnim', { name: 'beam' });
    this._ev('beamSweep', { x: es.homeX, z: es.homeZ, a0, a1, delay, dur, len, w, color: e.color, color2: e.color2 });
    this.hazards.push({ kind: 'beam', x: es.homeX, z: es.homeZ, a0, a1, delay, dur, len, w, t: 0, dmg: this._edmg(1.0), hit: false });
  }

  // ------------------------------------------------------------- hazards / proyectiles
  _updateHazards(dt) {
    const p = this.player, es = this.enemyState;
    for (const h of this.hazards) {
      if (h.dead) continue;
      if (h.kind === 'zone') {
        h.t += dt;
        if (h.t >= h.delay) {
          h.dead = true;
          this._ev('explode', { x: h.x, z: h.z, r: h.r, color: h.color, rain: !!h.rain });
          if (dist(p.x, p.z, h.x, h.z) < h.r + 0.12) this._hurtPlayer(h.dmg, 'zone');
          if (this.status !== 'active') break;
        }
      } else if (h.kind === 'charge') {
        h.t += dt;
        if (h.phase === 'warn') {
          if (h.t >= h.delay) { h.phase = 'dash'; h.t = 0; es.busy = 1e9; this._ev('chargeStart', { x: h.x2, z: h.z2 }); }
        } else if (h.phase === 'dash') {
          const k = clamp(h.t / h.dur, 0, 1);
          es.x = lerp(h.x1, h.x2, k); es.z = lerp(h.z1, h.z2, k);
          if (!h.hit && dist(p.x, p.z, es.x, es.z) < 1.02) { h.hit = true; this._hurtPlayer(h.dmg, 'charge'); if (this.status !== 'active') break; }
          if (k >= 1) { h.phase = 'back'; h.t = 0; }
        } else if (h.phase === 'back') {
          const k = clamp(h.t / h.backDur, 0, 1);
          es.x = lerp(h.x2, es.homeX, k); es.z = lerp(h.z2, es.homeZ, k);
          if (k >= 1) { h.dead = true; es.x = es.homeX; es.z = es.homeZ; es.busy = 0.55; }
        }
      } else if (h.kind === 'ring') {
        h.t += dt;
        if (h.t < 0) continue;
        const k = h.t / h.dur;
        if (k >= 1) { h.dead = true; continue; }
        if (!h.hit) {
          const r = lerp(h.r0, h.r1, k);
          const d = Math.abs(dist(p.x, p.z, h.x, h.z) - r);
          if (d < 0.5) { h.hit = true; this._hurtPlayer(h.dmg, 'ring'); if (this.status !== 'active') break; }
        }
      } else if (h.kind === 'beam') {
        h.t += dt;
        if (h.t < h.delay / 2) { /* telegraph */ }
        if (h.t >= h.delay && h.t <= h.delay + h.dur && !h.hit) {
          const k = (h.t - h.delay) / h.dur;
          const a = lerp(h.a0, h.a1, k);
          const dx = p.x - h.x, dz = p.z - h.z;
          const r = Math.hypot(dx, dz);
          if (r < h.len && r > 0.35) {
            let diff = Math.atan2(dx, dz) - a;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) * r < h.w / 2 + 0.34) {
              h.hit = true;
              this._hurtPlayer(h.dmg, 'beam');
              if (this.status !== 'active') break;
            }
          }
        }
        if (h.t > h.delay + h.dur) h.dead = true;
      }
    }
    this.hazards = this.hazards.filter(h => !h.dead);
  }

  _updateProjectiles(dt) {
    const p = this.player;
    for (const pr of this.projectiles) {
      if (pr.dead) continue;
      pr.x += pr.vx * dt; pr.z += pr.vz * dt; pr.life -= dt;
      if (pr.life <= 0 || Math.abs(pr.x) > 6.2 || pr.z < -4.2 || pr.z > 5.0) { pr.dead = true; continue; }
      if (this.status === 'active' && dist(pr.x, pr.z, p.x, p.z) < pr.r + 0.34) {
        pr.dead = true;
        this._ev('impact', { x: pr.x, z: pr.z, color: pr.color, r: 0.6 });
        this._hurtPlayer(pr.dmg, 'projectile');
        if (this.status !== 'active') break;
      }
    }
    this.projectiles = this.projectiles.filter(pr => !pr.dead);
  }

  // ------------------------------------------------------------- HUD
  getHud() {
    const p = this.player, e = this.enemy;
    const mk = (remain, total, locked = false, readyExtra = true) => ({
      remain: Math.max(0, remain), total, locked, ready: !locked && readyExtra && remain <= 0,
      pct: total > 0 ? clamp(remain / total, 0, 1) : 0,
    });
    const cds = [mk(p.basicCd, 0.62)];
    for (let i = 0; i < 6; i++) cds.push(mk(p.cds[i], this.skills[i]?.cooldown || 1, !this.skills[i]));
    cds.push(mk(p.healCd, this.healInfo?.cooldown || 1, !this.healInfo, p.hp < p.maxHp));
    return {
      status: this.status, t: this.t,
      hp: p.hp, maxHp: p.maxHp, shield: Math.round(p.shield), invuln: p.invuln,
      enemyHp: e.hp, enemyMaxHp: e.maxHp, enemyName: e.name, enemyTitle: e.title,
      enemyColor: e.color, enraged: e.enraged, flash: e.flash, adv: this.adv,
      cds,
    };
  }
}
