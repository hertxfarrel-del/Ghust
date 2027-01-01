// Fábrica de los 25 jefes únicos de Battlegrounds.
import {
  buildFarmania, buildAnom, buildPlentia, buildHank, buildSadiAna, buildYun, buildOlight, buildDarkor, buildMalfamia,
} from './bosses_a.js';
import { buildUku, buildKoilichi, buildEstomgher, buildPolmi, buildGearT999 } from './bosses_b.js';
import { buildMaki, buildAmamana, buildMonculian, buildSolnol } from './bosses_c.js';
import { buildPosteaspo, buildHexider, buildMaikPodion, buildAkanidabi } from './bosses_d.js';
import { buildTindicter, buildAea, buildOno } from './bosses_e.js';

const BUILDERS = {
  farmania: buildFarmania, anom: buildAnom, plentia: buildPlentia, hank: buildHank, sadi_ana: buildSadiAna,
  yun: buildYun, olight: buildOlight, darkor: buildDarkor, malfamia: buildMalfamia, uku: buildUku,
  koilichi: buildKoilichi, estomgher: buildEstomgher, polmi: buildPolmi, gear_t999: buildGearT999, maki: buildMaki,
  akanidabi: buildAkanidabi, amamana: buildAmamana, monculian: buildMonculian, solnol: buildSolnol, posteaspo: buildPosteaspo, hexider: buildHexider,
  maik_podion: buildMaikPodion, tindicter: buildTindicter, aea: buildAea, ono: buildOno,
};

export const BOSS_BUILDER_IDS = Object.keys(BUILDERS);

export function buildBoss(id) {
  const fn = BUILDERS[id];
  if (!fn) {
    console.warn('[Elemental Realm] Jefe desconocido:', id);
    return buildFarmania();
  }
  return fn();
}

export function animateBoss(root, dt, t) {
  const rig = root?.userData?.rig;
  if (rig && rig.update) rig.update(dt, t);
  else if (rig) {
    if (rig.anim) { rig.anim.t += dt; if (rig.anim.t >= rig.anim.dur) rig.anim = null; }
  }
}

export function playBossAnim(root, type, dur = 0.8) {
  const rig = root?.userData?.rig;
  if (rig && rig.setAnim) rig.setAnim(type, dur);
}
