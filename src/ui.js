// Interfaz DOM de ELEMENTAL REALM: portada, creación, refugio, mapa, combate, modales.
import { ELEMENT_MAP, ELEMENTS } from './data.js';
import {
  ADVENTURE_LEVELS, ADVENTURE_GROUP_INFO, BOSS_MAP, HERO_CLASSES, STARTING_ELEMENTS,
  ELEMENT_STARTER_BLURB, xpNeeded, getPlayerStats, isSkillUnlocked, isHealUnlocked,
} from './content.js';
import { icon, sigilElement, essenceIcon, gemIcon } from './icons.js';
import {
  esc, fmt, renderCodexPanel, renderShopPanel, renderFusionPanel, renderTrainingPanel,
  renderBattlegroundsPanel, renderPickerModal, fusionPreview, bossCard,
} from './ui_panels.js';

export { esc, fmt };

const SKILL_ICON = { bolt: 'spark', nova: 'flame', beam: 'bolt', storm: 'bolt', slash: 'sword', shield: 'shield', drain: 'heal', execute: 'target' };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

function activeEl(state) { return ELEMENT_MAP[state.elementId] || ELEMENT_MAP.fuego; }

// ===========================================================================
// Barra superior
// ===========================================================================
function topBar(state, ui, opts = {}) {
  const el = activeEl(state);
  const need = xpNeeded(state.level);
  const xpPct = Math.max(0, Math.min(100, (state.xp / need) * 100));
  const profile = state.name ? `
    <div class="tb-profile" title="${esc(state.name)}">
      ${sigilElement(el, 30)}
      <div class="tb-id"><b>${esc(state.name)}</b><small>${esc(HERO_CLASSES[state.heroClass]?.name || 'Héroe')} · Nv ${state.level}</small></div>
      <div class="tb-xp" aria-label="Experiencia"><i style="width:${xpPct}%"></i></div>
    </div>` : '';
  return `<header class="topbar ${opts.cls || ''}">
    <div class="tb-left">
      ${opts.back ? `<button class="icon-btn tb-back" data-action="${opts.back.action}" aria-label="${esc(opts.back.label)}">${icon('back', 18)}</button>` : ''}
      <button class="tb-brand" data-action="to-hub" aria-label="Volver al refugio">
        <span class="tb-mark">${icon('spark', 16)}</span><span>ELEMENTAL <b>REALM</b></span>
      </button>
    </div>
    <div class="tb-right">
      ${profile}
      <div class="tb-res">
        <span class="res-pill essence" title="Esencias">${essenceIcon(15)}<b id="tb-essence">${fmt(state.essence)}</b></span>
        <span class="res-pill gem" title="Gemas">${gemIcon(15)}<b id="tb-gems">${fmt(state.gems)}</b></span>
      </div>
      <button class="icon-btn" data-action="toggle-sound" aria-label="${ui.audioMuted ? 'Activar sonido' : 'Silenciar'}" title="${ui.audioMuted ? 'Activar sonido' : 'Silenciar'}">${icon(ui.audioMuted ? 'mute' : 'sound', 18)}</button>
    </div>
  </header>`;
}

// ===========================================================================
// Portada
// ===========================================================================
function renderLanding(state, ui) {
  const hasSave = Boolean(state && state.name);
  return `<div class="screen landing">
    <div class="landing-top">
      <span class="landing-pill">${icon('spark', 13)} Aventura RPG de elementos</span>
      <button class="icon-btn glass-btn" data-action="toggle-sound" aria-label="${ui.audioMuted ? 'Activar sonido' : 'Silenciar'}">${icon(ui.audioMuted ? 'mute' : 'sound', 18)}</button>
    </div>
    <div class="landing-copy">
      <div class="kicker"><i></i> Los elementos despiertan <i></i></div>
      <h1 class="logo"><span>Elemental</span><b>Realm</b></h1>
      <p class="tagline">Forja tu héroe, domina los elementos y recupera el <b>Bosque Eutanio</b>. Trescientos elementos, veinticinco jefes y un solo trono por conquistar.</p>
      <div class="landing-actions">
        <button class="btn btn-primary btn-xl" data-action="start-new" aria-label="Start">${icon('sword', 20)} Comenzar aventura</button>
        ${hasSave ? `<button class="btn btn-outline btn-xl" data-action="continue">${icon('save', 18)} Continuar con ${esc(state.name)}</button>` : ''}
      </div>
      ${hasSave ? `<p class="landing-save">${icon('info', 13)} Partida guardada · Nivel ${state.level} · ${esc(activeEl(state).name)}</p>` : ''}
      <div class="landing-feats">
        <span>${icon('spark', 14)} 300 elementos</span>
        <span>${icon('fusion', 14)} 271 fusiones</span>
        <span>${icon('battlegrounds', 14)} 25 jefes únicos</span>
        <span>${icon('map', 14)} 15 niveles</span>
      </div>
    </div>
    <div class="landing-foot">Toca <b>Comenzar aventura</b> para crear tu héroe</div>
  </div>`;
}

// ===========================================================================
// Creación de personaje
// ===========================================================================
function renderCreate(state, ui) {
  const d = ui.draft;
  const el = ELEMENT_MAP[d.starterId] || ELEMENT_MAP.fuego;
  const cls = HERO_CLASSES[d.kind] || HERO_CLASSES.guerrero;
  const classCards = Object.values(HERO_CLASSES).map(c => `
    <button type="button" class="pick-card ${d.kind === c.id ? 'on' : ''}" data-action="pick-class" data-kind="${c.id}">
      <span class="pick-ico">${icon(c.id === 'guerrero' ? 'sword' : 'target', 24)}</span>
      <b>${esc(c.name)}</b><small>${esc(c.title)}</small>
      <em>${c.traits.map(t => `<i>${esc(t)}</i>`).join('')}</em>
    </button>`).join('');
  const starterCards = STARTING_ELEMENTS.map(id => {
    const e = ELEMENT_MAP[id];
    const info = ELEMENT_STARTER_BLURB[id];
    return `<button type="button" class="starter-card ${d.starterId === id ? 'on' : ''}" data-action="pick-starter" data-id="${id}" style="--c1:${e.c1};--c2:${e.c2}">
      ${sigilElement(e, 44)}
      <span class="sc-main"><b>${esc(e.name)}</b><small>${esc(info.tagline)}</small></span>
      <span class="sc-stats"><i>Vida +${e.stats.hp}</i><i>Poder +${e.stats.power}</i></span>
      <span class="sc-check">${icon('check', 13)}</span>
    </button>`;
  }).join('');
  const attacks = el.attacks.slice(0, 3).map((sk, i) => `<li><span class="atk-slot">${ROMAN[i]}</span><div><b>${esc(sk.name)}</b><small>${esc(sk.label)}</small></div></li>`).join('');
  const heal = el.healing;
  return `<div class="screen create">
    <div class="create-top">
      <button class="btn btn-ghost btn-sm" data-action="back-landing">${icon('back', 16)} Volver</button>
      <button class="icon-btn glass-btn" data-action="toggle-sound" aria-label="${ui.audioMuted ? 'Activar sonido' : 'Silenciar'}">${icon(ui.audioMuted ? 'mute' : 'sound', 18)}</button>
    </div>
    <div class="create-wrap">
      <div class="create-hero-space" aria-hidden="true"></div>
      <form class="panel glass create-panel pe screen-enter" id="create-form" autocomplete="off" novalidate>
        <div class="kicker">El portal te reconoce</div>
        <h2 class="panel-title">Crea tu héroe</h2>
        <p class="panel-sub">Elige cómo lucharás, tu nombre y el elemento que despertará tu poder. Podrás conseguir los demás explorando y fusionando.</p>
        <section class="create-sec">
          <h3 class="sec-mini">1 · Clase</h3>
          <div class="pick-grid two">${classCards}</div>
          <p class="create-hint">${icon('info', 13)} ${esc(cls.desc)}</p>
        </section>
        <section class="create-sec">
          <h3 class="sec-mini">2 · Nombre</h3>
          <div class="name-row">
            <input id="name-input" class="text-input" type="text" maxlength="16" placeholder="Escribe tu nombre…" value="${esc(d.name)}" aria-label="Nombre del héroe" />
            <button type="button" class="btn btn-outline btn-sm" data-action="random-name">${icon('dice', 15)} Al azar</button>
          </div>
        </section>
        <section class="create-sec">
          <h3 class="sec-mini">3 · Elemento inicial <em>elige uno</em></h3>
          <div class="starter-grid">${starterCards}</div>
          <div class="starter-detail" style="--c1:${el.c1};--c2:${el.c2}">
            <div class="sd-head">${sigilElement(el, 38)}<div><b>${esc(el.name)}</b><small>${esc(el.lore)}</small></div></div>
            <ul class="sd-atks">${attacks}</ul>
            <div class="sd-foot"><span class="chip">Pasiva <b>${esc(el.passive)}</b></span><span class="chip">${heal ? `Curación <b>${esc(heal.name)}</b>` : 'Sin curación'}</span></div>
          </div>
        </section>
        <div class="create-error" id="create-error" role="alert" hidden></div>
        <button type="submit" class="btn btn-primary btn-lg w-full" data-action="create-submit">${icon('portal', 19)} Entrar en Elemental Realm</button>
      </form>
    </div>
  </div>`;
}

// ===========================================================================
// Refugio y paneles
// ===========================================================================
function hubNav(state) {
  const need = xpNeeded(state.level);
  const cleared = state.clearedLevels?.length || 0;
  const owned = Object.keys(state.owned || {}).length;
  const fusions = ELEMENTS.filter(e => e.kind === 'fusion' && state.owned?.[e.id]).length;
  const bosses = Object.values(state.bossDefeated || {}).filter(n => n > 0).length;
  const st = getPlayerStats(state);
  return [
    { to: 'map', icon: 'map', name: 'Mapa', sub: 'Bosque Eutanio', desc: `Explora la región de Planta y supera sus 15 niveles. ${cleared}/15 completados.`, badge: `${cleared}/15`, accent: '#7fe6a0' },
    { to: 'codex', icon: 'codex', name: 'Codex', sub: 'Inventario y colección', desc: `Tus elementos, esencias, gemas y reliquias. Nivel ${state.level} · ${fmt(state.xp)}/${fmt(need)} XP.`, badge: `${owned}/300`, accent: '#8fb7ff' },
    { to: 'shop', icon: 'shop', name: 'The Avther', sub: 'Mercader de elementos', desc: 'Compra elementos originales con esencias y gemas: desde iniciales hasta trascendentales.', badge: `${fmt(state.essence)} esencias`, accent: '#ffd166' },
    { to: 'fusion', icon: 'fusion', name: 'The Alquinst', sub: 'Laboratorio de fusión', desc: 'Combina dos elementos de tu colección para descubrir nuevas criaturas. Los padres se conservan.', badge: `${fusions}/271`, accent: '#c58cff' },
    { to: 'training', icon: 'training', name: 'Entrenamiento', sub: 'Atributos y técnicas', desc: `Sube Vida (${fmt(st.maxHp)}) y Poder (${fmt(st.power)}), aprende técnicas secretas y curación.`, badge: `Vida ${fmt(st.maxHp)} · Poder ${fmt(st.power)}`, accent: '#ff9a7a' },
    { to: 'battlegrounds', icon: 'battlegrounds', name: 'Battlegrounds', sub: 'Coliseo de los 25', desc: 'Invoca un campeón al azar o desafía a cualquiera de los 25 jefes únicos por grandes recompensas.', badge: `${bosses}/25`, accent: '#ff7ab0' },
  ];
}

function renderHub(state, ui) {
  const el = activeEl(state);
  const cards = hubNav(state).map((n, i) => `<button class="nav-card" data-action="goto" data-to="${n.to}" style="--accent:${n.accent};--i:${i}">
      <span class="nav-ico">${icon(n.icon, 26)}</span>
      <span class="nav-main"><b>${esc(n.name)}</b><small>${esc(n.sub)}</small><em>${esc(n.desc)}</em></span>
      <span class="nav-badge">${esc(n.badge)}</span>
      <span class="nav-go">${icon('chevron', 16)}</span>
    </button>`).join('');
  return `<div class="screen hub">
    ${topBar(state, ui)}
    <div class="hub-space" aria-hidden="true"></div>
    <div class="hub-dock">
      <div class="hub-greet">
        <div>
          <div class="kicker">Refugio de los Elementos</div>
          <h2>Bienvenido, <span>${esc(state.name)}</span></h2>
          <p>Elemento activo: <b style="color:${el.c2}">${esc(el.name)}</b> · ${esc(HERO_CLASSES[state.heroClass]?.name || 'Héroe')} nivel ${state.level}. ¿Hacia dónde nos llevará tu leyenda hoy?</p>
        </div>
        <div class="hub-quick">
          <button class="icon-btn glass-btn" data-action="help" aria-label="Ayuda y controles" title="Ayuda">${icon('info', 18)}</button>
        </div>
      </div>
      <nav class="hub-nav">${cards}</nav>
      <div class="hub-stats">
        <span>${icon('spark', 13)} ${fmt(state.xp)} / ${fmt(xpNeeded(state.level))} XP</span>
        <span>${icon('heart', 13)} ${fmt(getPlayerStats(state).maxHp)} Vida</span>
        <span>${icon('sword', 13)} ${fmt(getPlayerStats(state).power)} Poder</span>
        <span>${icon('shield', 13)} ${state.stats?.wins || 0} victorias</span>
        <button class="link-btn" data-action="help">Controles y ayuda</button>
      </div>
    </div>
  </div>`;
}

const PANELS = {
  codex: (state, ui) => renderCodexPanel(state, ui),
  shop: (state, ui) => renderShopPanel(state, ui),
  fusion: (state, ui) => renderFusionPanel(state, ui),
  training: (state, ui) => renderTrainingPanel(state, ui),
  battlegrounds: (state, ui, boss) => renderBattlegroundsPanel(state, ui, boss),
};

function renderPanelScreen(screen, state, ui, boss) {
  const isArena = screen === 'battlegrounds' && boss;
  const panel = PANELS[screen] ? PANELS[screen](state, ui, boss) : '';
  return `<div class="screen panel-screen ${isArena ? 'arena-mode' : 'hub-mode'} panel-${screen}">
    ${topBar(state, ui)}
    ${panel}
  </div>`;
}

// ===========================================================================
// Mapa — Bosque Eutanio
// ===========================================================================
function rewardText(level) {
  const r = level.rewards;
  if (r.either) return `${r.essence} esencias o ${r.gems} gema`;
  const parts = [];
  if (r.essence) parts.push(`${r.essence} esencias`);
  if (r.gems) parts.push(`${r.gems} gemas`);
  return parts.join(' + ');
}

function renderMap(state, ui) {
  const cleared = state.clearedLevels || [];
  const pct = cleared.length / ADVENTURE_LEVELS.length * 100;
  const groups = Object.values(ADVENTURE_GROUP_INFO).map(g => `<div class="lg-row" style="--gc:${g.color}"><i></i><b>${esc(g.name)}</b><small>${esc(g.levels)}</small></div>`).join('');
  return `<div class="screen map">
    ${topBar(state, ui, { cls: 'map-top', back: { action: 'map-exit', label: 'Volver al refugio' } })}
    <div class="map-head">
      <div class="kicker">Región de Planta</div>
      <h2>Bosque Eutanio</h2>
      <div class="map-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${cleared.length} / ${ADVENTURE_LEVELS.length} niveles</span></div>
    </div>
    <aside class="map-legend glass">
      <div class="sec-mini">${icon('map', 13)} Criaturas de la región</div>
      ${groups}
      <p class="note">${icon('info', 13)} Camina hasta un nodo para combatir. Supera cada nivel para desbloquear el siguiente.</p>
    </aside>
    <div class="map-controls-hint">
      <span class="desk">${icon('dash', 15)} WASD / Flechas para moverte</span>
      <span class="desk">${icon('sword', 14)} E o clic en el botón para luchar</span>
      <span class="mob">${icon('joystick', 15)} Usa el joystick para caminar</span>
    </div>
    <div id="map-prompt" class="map-prompt glass" hidden></div>
    <div class="map-toast" id="map-toast" hidden></div>
  </div>`;
}

export function updateMapPrompt(level, isCleared, unlocked, has) {
  const box = document.getElementById('map-prompt');
  if (!box) return;
  if (!has || !level) { box.hidden = true; box.innerHTML = ''; return; }
  const info = ADVENTURE_GROUP_INFO[level.kind] || { color: '#ffd166', name: level.kind };
  let stateTxt, action;
  if (!unlocked) {
    stateTxt = `<span class="mp-lock">${icon('lock', 14)} Bloqueado · supera el nivel ${level.number - 1}</span>`;
    action = `<button class="btn btn-outline btn-sm" disabled>${icon('lock', 15)} Bloqueado</button>`;
  } else if (isCleared) {
    stateTxt = `<span class="mp-done">${icon('check', 13)} Completado</span>`;
    action = `<button class="btn btn-outline btn-md" data-action="map-fight" id="map-fight-btn">${icon('sword', 16)} Revancha</button>`;
  } else {
    stateTxt = `<span class="mp-next">${icon('target', 13)} Siguiente desafío</span>`;
    action = `<button class="btn btn-primary btn-md" data-action="map-fight" id="map-fight-btn">${icon('sword', 16)} Luchar</button>`;
  }
  const bossTag = level.isBoss ? `<span class="badge boss">${icon('crown', 12)} JEFE</span>` : '';
  const first = !isCleared && level.firstXp ? `<span class="mp-first">+${level.firstXp} XP extra la primera vez</span>` : '';
  box.innerHTML = `
    <div class="mp-badge" style="--gc:${info.color}"><small>Nivel</small><b>${level.number}</b></div>
    <div class="mp-main">
      <div class="mp-title"><span class="kicker" style="color:${info.color}">${esc(level.epithet)}</span>${bossTag}</div>
      <h3>${esc(level.title)}</h3>
      <div class="mp-meta">
        <span>${essenceIcon(14)} ${fmt(level.rewards.essence)} esencias${level.rewards.either ? ` <i>o</i> ${gemIcon(13)} ${level.rewards.gems} gema` : level.rewards.gems ? ` + ${gemIcon(13)} ${level.rewards.gems} gemas` : ''}</span>
        <span>${icon('spark', 13)} ${fmt(level.rewards.xp)} XP</span>
        ${stateTxt}${first}
      </div>
    </div>
    <div class="mp-act">${action}</div>`;
  box.hidden = false;
}

export function hideMapPrompt() {
  const box = document.getElementById('map-prompt');
  if (box) { box.hidden = true; box.innerHTML = ''; }
}

// ===========================================================================
// Combate — HUD
// ===========================================================================
function actionButtons(state) {
  const el = activeEl(state);
  const hasHeal = el.healing && isHealUnlocked(state, el.id);
  const btns = [];
  btns.push(`<button class="act basic" data-action="battle-act" data-idx="0" aria-label="Ataque básico">
    <span class="act-key">1</span><span class="act-ico">${icon('sword', 22)}</span><span class="act-name">Golpe</span>
    <span class="act-cd"></span><span class="act-ov"></span></button>`);
  for (let i = 0; i < 6; i++) {
    const sk = el.attacks[i];
    const unlocked = i < 3 || isSkillUnlocked(state, el.id, i);
    if (!sk) continue;
    if (!unlocked) {
      btns.push(`<button class="act locked" data-action="battle-locked" data-idx="${i + 1}" aria-label="Técnica secreta ${ROMAN[i]}" title="Se aprende en Entrenamiento (nivel ${sk.unlockLevel})">
        <span class="act-key">${i + 2}</span><span class="act-ico">${icon('lock', 20)}</span><span class="act-name">${ROMAN[i]}</span>
        <span class="act-cd"></span><span class="act-ov"></span></button>`);
      continue;
    }
    btns.push(`<button class="act skill" data-action="battle-act" data-idx="${i + 1}" aria-label="${esc(sk.name)}" title="${esc(sk.name)} · ${esc(sk.label)}">
      <span class="act-key">${i + 2}</span><span class="act-ico">${icon(SKILL_ICON[sk.kind] || 'spark', 22)}</span><span class="act-name">${esc(sk.name)}</span>
      <span class="act-cd"></span><span class="act-ov"></span></button>`);
  }
  if (hasHeal) {
    btns.push(`<button class="act heal" data-action="battle-act" data-idx="7" aria-label="${esc(el.healing.name)}" title="${esc(el.healing.name)} · cura ${Math.round(el.healing.percent * 100)}% de vida">
      <span class="act-key">H</span><span class="act-ico">${icon('heal', 22)}</span><span class="act-name">${esc(el.healing.name)}</span>
      <span class="act-cd"></span><span class="act-ov"></span></button>`);
  } else {
    btns.push(`<button class="act locked heal-locked" data-action="battle-locked" data-idx="7" aria-label="Curación no aprendida" title="Aprende el hechizo de curación en Entrenamiento">
      <span class="act-key">H</span><span class="act-ico">${icon('lock', 20)}</span><span class="act-name">Cura</span>
      <span class="act-cd"></span><span class="act-ov"></span></button>`);
  }
  return btns.join('');
}

function advLabel(adv) {
  if (adv > 1.05) return `<span class="adv-tag good">${icon('spark', 12)} Ventaja elemental ×${adv.toFixed(2)}</span>`;
  if (adv < 0.95) return `<span class="adv-tag bad">${icon('shield', 12)} Desventaja elemental ×${adv.toFixed(2)}</span>`;
  return `<span class="adv-tag">${icon('spark', 12)} Afinidad neutral</span>`;
}

function renderBattle(state, ui) {
  const b = ui.battle;
  if (!b) return '';
  const hud = b.getHud();
  const el = activeEl(state);
  const cls = HERO_CLASSES[state.heroClass]?.name || 'Héroe';
  const modeTag = b.mode === 'battleground' ? 'Battlegrounds' : 'Bosque Eutanio';
  const enemyColor = hud.enemyColor || '#ff8a5c';
  const isBoss = b.cfg.enemy.modelKind === 'boss' || b.cfg.enemy.bossId;
  return `<div class="screen battle ${isBoss ? 'is-boss' : ''}" id="battle-screen">
    <div class="battle-top">
      <div class="battle-mode"><span class="kicker">${icon('sword', 12)} ${esc(modeTag)}</span></div>
      <div class="fighter enemy" id="enemy-plate" style="--ec:${enemyColor}">
        <div class="fighter-head">
          <span class="fighter-ico">${icon(isBoss ? 'crown' : 'target', 16)}</span>
          <div class="fighter-id"><b id="enemy-name">${esc(hud.enemyName)}</b><small id="enemy-title">${esc(hud.enemyTitle)}</small></div>
          <span class="enrage-badge" id="enemy-enrage" hidden>${icon('flame', 12)} Enfurecido</span>
        </div>
        <div class="hpbar enemy"><i id="enemy-hp-fill" style="width:100%"></i><b id="enemy-hp-text">${fmt(hud.enemyHp)} / ${fmt(hud.enemyMaxHp)}</b></div>
      </div>
      <div class="battle-adv" id="adv-tag">${advLabel(hud.adv)}</div>
    </div>
    <div class="battle-bottom">
      <div class="battle-left">
        <div class="fighter player" id="player-plate" style="--pc:${el.c2};--pc1:${el.c1}">
          <div class="fighter-head">
            ${sigilElement(el, 32)}
            <div class="fighter-id"><b>${esc(state.name)}</b><small>${esc(cls)} · Nivel ${state.level}</small></div>
            <span class="shield-badge" id="player-shield-badge" hidden>${icon('shield', 12)} <b id="player-shield-val">0</b></span>
          </div>
          <div class="hpbar player"><i id="player-hp-fill" style="width:100%"></i><b id="player-hp-text">${fmt(hud.hp)} / ${fmt(hud.maxHp)}</b></div>
        </div>
        <div class="battle-tips desk">${icon('info', 13)}<div><span>Muévete con <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> para esquivar los círculos rojos.</span><span>Ataca con <kbd>1</kbd>–<kbd>7</kbd> · Cura con <kbd>H</kbd></span></div></div>
      </div>
      <div class="action-bar" id="action-bar" role="toolbar" aria-label="Acciones de combate">${actionButtons(state)}</div>
      <button class="btn btn-ghost btn-sm battle-flee" data-action="battle-flee" id="battle-flee">${icon('back', 14)} Huir</button>
    </div>
  </div>`;
}

export function updateBattleHud(hud) {
  if (!hud) return;
  const $ = (id) => document.getElementById(id);
  const pct = (v, m) => Math.max(0, Math.min(100, (v / m) * 100));
  const pHp = $('player-hp-fill'), pTxt = $('player-hp-text'), pPlate = $('player-plate');
  if (pHp) pHp.style.width = pct(hud.hp, hud.maxHp) + '%';
  if (pTxt) pTxt.textContent = `${fmt(Math.max(0, Math.ceil(hud.hp)))} / ${fmt(hud.maxHp)}`;
  if (pPlate) {
    pPlate.classList.toggle('low', hud.hp / hud.maxHp < 0.3);
    pPlate.classList.toggle('invuln', hud.invuln > 0);
  }
  const shBadge = $('player-shield-badge'), shVal = $('player-shield-val');
  if (shBadge) shBadge.hidden = !(hud.shield > 0);
  if (shVal) shVal.textContent = hud.shield;
  const eHp = $('enemy-hp-fill'), eTxt = $('enemy-hp-text'), ePlate = $('enemy-plate'), enr = $('enemy-enrage');
  if (eHp) eHp.style.width = pct(hud.enemyHp, hud.enemyMaxHp) + '%';
  if (eTxt) eTxt.textContent = `${fmt(Math.max(0, Math.ceil(hud.enemyHp)))} / ${fmt(hud.enemyMaxHp)}`;
  if (ePlate) {
    ePlate.classList.toggle('flash', hud.flash > 0);
    ePlate.classList.toggle('enraged', !!hud.enraged);
  }
  if (enr) enr.hidden = !hud.enraged;
  const adv = $('adv-tag');
  if (adv && adv.dataset.adv !== String(hud.adv)) {
    adv.dataset.adv = String(hud.adv);
    adv.innerHTML = advLabel(hud.adv);
  }
  const bar = $('action-bar');
  if (bar && hud.cds) {
    const btns = bar.querySelectorAll('.act');
    hud.cds.forEach((cd, i) => {
      const b = btns[i];
      if (!b) return;
      b.classList.toggle('locked', cd.locked);
      b.classList.toggle('cooling', !cd.locked && cd.remain > 0);
      b.classList.toggle('ready', cd.ready);
      b.classList.toggle('can-heal', i === 7 && cd.ready);
      const ov = b.querySelector('.act-ov');
      if (ov) ov.style.transform = cd.locked ? 'scaleY(1)' : `scaleY(${Math.max(0, Math.min(1, cd.pct || 0)).toFixed(3)})`;
      const cdEl = b.querySelector('.act-cd');
      if (cdEl) cdEl.textContent = (!cd.locked && cd.remain > 0.05) ? (cd.remain >= 1 ? cd.remain.toFixed(0) : cd.remain.toFixed(1)) : '';
    });
  }
}

export function spawnFloat(host, { text, cls, x, y }) {
  if (!host) return;
  const el = document.createElement('div');
  el.className = 'float ' + (cls || 'dmg');
  el.textContent = text;
  el.style.left = x.toFixed(1) + 'px';
  el.style.top = y.toFixed(1) + 'px';
  host.appendChild(el);
  const life = cls && cls.startsWith('tag') ? 1250 : 980;
  setTimeout(() => el.remove(), life);
  while (host.children.length > 30) host.firstChild.remove();
}

// ===========================================================================
// Modales
// ===========================================================================
function resChip(ico, label, value, cls = '') {
  return `<div class="res-chip ${cls}"><span class="rc-ico">${ico}</span><div><small>${label}</small><b>${value}</b></div></div>`;
}

function renderResultModal(r) {
  const won = r.outcome === 'won';
  const title = r.title || (won ? '¡Victoria!' : 'Derrota');
  const sub = r.subtitle || (won ? `Has derrotado a ${r.enemyName}.` : `${r.enemyName} te ha superado esta vez.`);
  const chips = [];
  if (won) {
    if (r.essence) chips.push(resChip(essenceIcon(18), 'Esencias', `+${fmt(r.essence)}`, 'ess'));
    if (r.gems) chips.push(resChip(gemIcon(18), 'Gemas', `+${fmt(r.gems)}`, 'gem'));
    if (r.xp) chips.push(resChip(icon('spark', 18), 'Experiencia', `+${fmt(r.xp)} XP`, 'xp'));
    if (r.firstClear) chips.push(resChip(icon('check', 18), 'Primera vez', `+${fmt(r.firstClear)} XP extra`, 'first'));
  } else {
    chips.push(resChip(icon('spark', 18), 'Experiencia', `+${fmt(r.xp || 0)} XP`, 'xp'));
  }
  const notes = [];
  if (r.trophy) notes.push(`<div class="res-note">${icon('trophy', 15)} <span><b>${esc(r.trophy)}</b> añadido a tu inventario.</span></div>`);
  if (r.firstBoss) notes.push(`<div class="res-note">${icon('spark', 15)} <span><b>Primer jefe derrotado.</b> El coliseo empieza a temerte.</span></div>`);
  if (r.special) notes.push(`<div class="res-note">${icon('crown', 15)} <span>${esc(r.special)}</span></div>`);
  const lvl = r.levelUp;
  const lvlHtml = lvl ? `<div class="res-levelup">${icon('level', 20)} <div><b>¡Subiste al nivel ${lvl.to}!</b><small>+${(lvl.to - lvl.from) * 20} Vida máxima · +${(lvl.to - lvl.from) * 3} Poder</small></div></div>` : '';
  const adv = r.mode === 'adventure';
  const buttons = [];
  if (adv) {
    buttons.push(`<button class="btn btn-primary btn-lg" data-action="result-continue" data-to="map" id="result-continue">${icon('map', 17)} ${won ? 'Continuar explorando' : 'Volver al mapa'}</button>`);
    buttons.push(`<button class="btn btn-outline" data-action="result-retry">${icon('sword', 15)} ${won ? 'Revancha' : 'Reintentar'}</button>`);
    if (!won) buttons.push(`<button class="btn btn-ghost" data-action="result-continue" data-to="hub">${icon('home', 15)} Refugio</button>`);
  } else {
    buttons.push(`<button class="btn btn-primary btn-lg" data-action="result-continue" data-to="battlegrounds" id="result-continue">${icon('battlegrounds', 17)} ${won ? 'Seguir en el coliseo' : 'Volver al coliseo'}</button>`);
    buttons.push(`<button class="btn btn-outline" data-action="result-retry">${icon('sword', 15)} ${won ? 'Revancha' : 'Reintentar'}</button>`);
    buttons.push(`<button class="btn btn-ghost" data-action="result-continue" data-to="hub">${icon('home', 15)} Refugio</button>`);
  }
  return `<div class="modal-backdrop result-backdrop" data-action="result-backdrop">
    <div class="modal glass result-modal ${won ? 'won' : 'lost'} pe" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="res-burst" style="--rc:${won ? '#ffd166' : '#ff6a7a'}"><span>${icon(won ? 'crown' : 'shield', 34)}</span></div>
      <div class="kicker">${won ? (adv ? 'Bosque Eutanio' : 'Battlegrounds') : 'Combate terminado'}</div>
      <h2 class="res-title">${esc(title)}</h2>
      <p class="res-sub">${esc(sub)}</p>
      <div class="res-chips">${chips.join('')}</div>
      ${lvlHtml}
      ${notes.length ? `<div class="res-notes">${notes.join('')}</div>` : ''}
      ${!won ? `<p class="res-tip">${icon('info', 13)} Entrena en el refugio, equipa un elemento con ventaja o mejora tu técnica secreta antes de volver.</p>` : ''}
      <div class="res-actions">${buttons.join('')}</div>
    </div>
  </div>`;
}

function renderHelpModal() {
  return `<div class="modal-backdrop" data-action="modal-backdrop">
    <div class="modal glass help-modal pe" role="dialog" aria-modal="true" aria-label="Ayuda">
      <div class="modal-head">
        <div><div class="kicker">Guía rápida</div><h3>Ayuda y controles</h3></div>
        <button class="icon-btn" data-action="modal-close" aria-label="Cerrar">${icon('close', 18)}</button>
      </div>
      <div class="help-grid">
        <section><h4>${icon('map', 16)} Bosque Eutanio</h4><p>Muévete con <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, flechas o el joystick. Acércate a un nodo y pulsa <kbd>E</kbd> o el botón para luchar. Los niveles se desbloquean en orden: Deadpis (1–5), Deadtouchers (6–10), Delpidos (11–14) y el jefe Regilous Mantis Cromoplante (15).</p></section>
        <section><h4>${icon('sword', 16)} Combate</h4><p>Ataca con <kbd>1</kbd>, usa tus habilidades con <kbd>2</kbd>–<kbd>7</kbd> y cura con <kbd>H</kbd>. Esquiva los círculos, líneas y proyectiles rojos; mientras te mueves tus ataques siguen disponibles. Elige el elemento con ventaja: Fuego vence a Planta, Planta a Agua y Agua a Fuego.</p></section>
        <section><h4>${icon('fusion', 16)} Elementos y fusión</h4><p>Empiezas con un elemento y 50 esencias. Compra más en The Avther, fusiona dos elementos en El Alquinst (¡los padres se conservan!) y descubre los 300 elementos. Cada elemento tiene 3 ataques base y 3 técnicas secretas; algunos poseen curación.</p></section>
        <section><h4>${icon('battlegrounds', 16)} Battlegrounds</h4><p>Invoca un jefe al azar (los jefes trascendentales AEA y ONO aparecen con 0.1% cada uno) o desafía a cualquiera de los 25. Los 11 primeros dan esencias; desde el 12 también gemas. La rareza cambia aspecto, fuerza y recompensa.</p></section>
        <section><h4>${icon('training', 16)} Progresión</h4><p>Gana XP para subir de nivel. En Entrenamiento mejora Vida y Poder, aprende las técnicas secretas IV–VI y el hechizo de curación de tu elemento. Los elementos alternativos se entrenan por separado.</p></section>
      </div>
      <div class="help-foot">
        <button class="btn btn-ghost btn-sm danger" data-action="ask-reset">${icon('trash', 15)} Borrar partida guardada</button>
        <button class="btn btn-primary" data-action="modal-close">${icon('check', 16)} Entendido</button>
      </div>
    </div>
  </div>`;
}

function renderConfirmModal(m) {
  return `<div class="modal-backdrop" data-action="modal-backdrop">
    <div class="modal glass confirm-modal pe" role="dialog" aria-modal="true" aria-label="${esc(m.title)}">
      <div class="modal-head"><div><div class="kicker">${esc(m.kicker || 'Confirmar')}</div><h3>${esc(m.title)}</h3></div></div>
      <p class="confirm-body">${m.body}</p>
      <div class="res-actions">
        <button class="btn btn-primary" data-action="${m.action}" data-arg="${esc(m.arg || '')}">${icon('check', 16)} ${esc(m.confirmLabel || 'Confirmar')}</button>
        <button class="btn btn-ghost" data-action="modal-close">Cancelar</button>
      </div>
    </div>
  </div>`;
}

export function renderModal(state, ui) {
  const m = ui.modal;
  if (!m) return '';
  if (m.type === 'picker') return renderPickerModal(state, ui);
  if (m.type === 'help') return renderHelpModal();
  if (m.type === 'confirm') return renderConfirmModal(m);
  if (m.type === 'result') return renderResultModal(m.result);
  return '';
}

// ===========================================================================
// Render principal
// ===========================================================================
export function render(screen, state, ui, extra = {}) {
  const boss = extra.boss || (ui.bossId ? BOSS_MAP[ui.bossId] : null);
  let html = '';
  if (screen === 'landing') html = renderLanding(state, ui);
  else if (screen === 'create') html = renderCreate(state, ui);
  else if (screen === 'hub') html = renderHub(state, ui);
  else if (PANELS[screen]) html = renderPanelScreen(screen, state, ui, boss);
  else if (screen === 'map') html = renderMap(state, ui);
  else if (screen === 'battle') html = renderBattle(state, ui);
  return html;
}

// ---------------------------------------------------------------------------
// Joystick (elemento estático en index.html)
// ---------------------------------------------------------------------------
export function setJoystickVisible(visible) {
  const j = document.getElementById('joystick');
  if (!j) return;
  j.hidden = !visible;
  if (!visible) resetJoystickUI();
}
export function moveJoystickUI(x, y, run = false) {
  const base = document.getElementById('joy-base');
  const stick = document.getElementById('joy-stick');
  if (!base || !stick) return;
  base.classList.toggle('active', run);
  stick.style.transform = `translate(calc(-50% + ${(x * 42).toFixed(1)}px), calc(-50% + ${(y * 42).toFixed(1)}px))`;
}
export function resetJoystickUI() {
  const base = document.getElementById('joy-base');
  const stick = document.getElementById('joy-stick');
  if (base) base.classList.remove('active');
  if (stick) stick.style.transform = 'translate(-50%, -50%)';
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------
export function toast(text, kind = 'info', ms = 2600) {
  const host = document.getElementById('toasts');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = `${icon(kind === 'error' ? 'close' : kind === 'ok' ? 'check' : kind === 'gold' ? 'spark' : 'info', 15)}<span>${esc(text)}</span>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    el.classList.remove('in');
    setTimeout(() => el.remove(), 320);
  }, ms);
  while (host.children.length > 4) host.firstChild.remove();
}

// ---------------------------------------------------------------------------
// Filtros de búsqueda (Codex, catálogo, selector)
// ---------------------------------------------------------------------------
export function applyFilter(root, query, itemsSelector, countEl, totalText) {
  const q = String(query || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  if (!root) return;
  const items = root.querySelectorAll(itemsSelector);
  let shown = 0;
  items.forEach(it => {
    const name = it.dataset.name || '';
    const ok = !q || name.includes(q);
    it.hidden = !ok;
    if (ok) shown++;
  });
  const c = countEl ? document.getElementById(countEl) : null;
  if (c) c.textContent = totalText ? totalText(shown) : `${shown}`;
}
