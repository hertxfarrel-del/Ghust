// ELEMENTAL REALM — punto de entrada: estado, escenas, combate, eventos y UI.
import { Engine } from './three/engine.js';
import { IntroStage } from './three/stage_intro.js';
import { HubStage } from './three/stage_hub.js';
import { MapStage } from './three/stage_map.js';
import { ArenaStage } from './three/stage_arena.js';
import { BattleStage } from './three/stage_battle.js';
import { AudioFX } from './audio.js';
import { Battle } from './battle.js';
import { ELEMENT_MAP, ELEMENTS, SHOP_TIERS, findFusionId } from './data.js';
import {
  SAVE_KEY, SAVE_VERSION, ADVENTURE_LEVELS, BOSSES, BOSS_MAP, RARITIES, MAP_TROPHIES, TRAINING_INFO,
  trainingCost, xpNeeded, getPlayerStats, isSkillUnlocked, isHealUnlocked, buildInitialState,
  HERO_CLASSES, STARTING_ELEMENTS, rollRandomBoss,
} from './content.js';
import { renderModal, updateMapPrompt, hideMapPrompt, updateBattleHud, spawnFloat, setJoystickVisible, moveJoystickUI, resetJoystickUI, toast, applyFilter } from './ui.js';
import * as UI from './ui.js';
import { esc } from './ui_panels.js';

const $ = (id) => document.getElementById(id);
const uiRoot = $('ui');
const modalRoot = $('modal-root');
const fxLayer = $('fx-layer');
const grade = $('grade');

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------
const audio = new AudioFX();

// ---------------------------------------------------------------------------
// Estado persistente
// ---------------------------------------------------------------------------
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || s.version !== SAVE_VERSION || !s.name) return null;
    const base = buildInitialState();
    const out = {
      ...base, ...s,
      training: { ...base.training, ...(s.training || {}) },
      stats: { ...base.stats, ...(s.stats || {}) },
      flags: { ...base.flags, ...(s.flags || {}) },
      inventory: { ...base.inventory, ...(s.inventory || {}) },
      skills: s.skills || {}, heals: s.heals || {}, owned: s.owned || {},
      clearedLevels: Array.isArray(s.clearedLevels) ? s.clearedLevels.slice().sort((a, b) => a - b) : [],
      levelRewards: s.levelRewards || {}, bossDefeated: s.bossDefeated || {},
    };
    if (!out.owned[out.elementId]) { out.elementId = out.starterId || Object.keys(out.owned)[0] || 'fuego'; out.owned[out.elementId] = true; }
    if (!STARTING_ELEMENTS.includes(out.starterId)) out.starterId = out.elementId;
    out.level = Math.max(1, Number(out.level) || 1);
    out.essence = Math.max(0, Number(out.essence) || 0);
    out.gems = Math.max(0, Number(out.gems) || 0);
    out.xp = Math.max(0, Number(out.xp) || 0);
    return out;
  } catch { return null; }
}

let state = loadSave();

function saveGame() {
  if (!state || !state.name) return;
  try { state.updatedAt = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* almacenamiento no disponible */ }
}

// ---------------------------------------------------------------------------
// Estado de interfaz
// ---------------------------------------------------------------------------
const ui = {
  screen: 'landing',
  audioMuted: audio.muted,
  draft: { kind: 'guerrero', name: '', starterId: 'fuego' },
  codexTab: 'inventario', codexQuery: '', catalogQuery: '',
  shopTier: 'inicial',
  fusionA: null, fusionB: null, lastFused: null,
  pickerSlot: null, pickerQuery: '',
  bgTab: 'summon', bossId: null, bgRolling: false, bgFromRoll: false,
  modal: null,
  battle: null, battleInfo: null,
  mapLevel: null,
};

const RANDOM_NAMES = ['Aldric', 'Lyra', 'Kael', 'Nereida', 'Bruma', 'Fenrir', 'Selene', 'Draven', 'Ysolde', 'Thorin', 'Aurelia', 'Zephyr', 'Mireia', 'Ragnar', 'Elara', 'Corvus'];

function activeEl(st) { return ELEMENT_MAP[st.elementId] || ELEMENT_MAP.fuego; }

// ---------------------------------------------------------------------------
// Motor y escenas
// ---------------------------------------------------------------------------
const engine = new Engine($('gl'));
engine.register('intro', (e) => new IntroStage(e));
engine.register('hub', (e) => new HubStage(e));
engine.register('map', (e) => new MapStage(e));
engine.register('arena', (e) => new ArenaStage(e));
engine.register('battle', (e) => new BattleStage(e));

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------
function renderUI() {
  const cur = state || buildInitialState();
  ui.audioMuted = audio.muted;
  const boss = ui.screen === 'battlegrounds' && ui.bossId ? BOSS_MAP[ui.bossId] : null;
  uiRoot.innerHTML = UI.render(ui.screen, cur, ui, { boss });
}

function renderModalUI() {
  const cur = state || buildInitialState();
  modalRoot.innerHTML = ui.modal ? renderModal(cur, ui) : '';
  if (ui.modal?.type === 'picker') {
    const inp = $('picker-search');
    if (inp) { inp.value = ui.pickerQuery || ''; applyPickerFilter(); }
  }
}

function refreshSoundButtons() {
  ui.audioMuted = audio.muted;
  renderUI();
}

// ---------------------------------------------------------------------------
// Navegación entre pantallas
// ---------------------------------------------------------------------------
function clearBattleState() {
  ui.battle = null; ui.battleInfo = null;
  battleKeys.clear();
  if (fxLayer) fxLayer.innerHTML = '';
  if (grade) grade.className = '';
}

function show(screen, opts = {}) {
  if (!opts.keepModal) { ui.modal = null; renderModalUI(); }
  if (screen !== 'battle') clearBattleState();
  ui.screen = screen;
  const cur = state || buildInitialState();
  const el = activeEl(cur);

  if (screen === 'landing') {
    setJoystickVisible(false);
    engine.setStage('intro', { mode: 'landing', saved: state && state.name ? { kind: state.heroClass, el } : null });
  } else if (screen === 'create') {
    setJoystickVisible(false);
    engine.setStage('intro', { mode: 'create', preview: { kind: ui.draft.kind, el: ELEMENT_MAP[ui.draft.starterId] || el } });
  } else if (screen === 'hub') {
    setJoystickVisible(false);
    engine.setStage('hub', { kind: cur.heroClass, el, mode: 'hub' });
  } else if (['codex', 'shop', 'fusion', 'training'].includes(screen)) {
    setJoystickVisible(false);
    engine.setStage('hub', { kind: cur.heroClass, el, mode: screen });
  } else if (screen === 'battlegrounds') {
    setJoystickVisible(false);
    const boss = ui.bossId ? BOSS_MAP[ui.bossId] : null;
    if (boss && !ui.bgRolling) engine.setStage('arena', { boss });
    else engine.setStage('hub', { kind: cur.heroClass, el, mode: 'battlegrounds' });
  } else if (screen === 'map') {
    setJoystickVisible(true);
    ui.mapLevel = null;
    engine.setStage('map', {
      state: cur, keepPosition: false,
      onNodeEnter: mapNodeEnter, onLocked: mapLocked, onInteract: mapInteract,
      onPrompt: mapPrompt, onUpdate: null,
    });
    hideMapPrompt();
  }
  renderUI();
  renderModalUI();
}

// ---------------------------------------------------------------------------
// Portada y creación
// ---------------------------------------------------------------------------
function startCreate() {
  ui.draft = { kind: 'guerrero', name: '', starterId: 'fuego' };
  audio.play('portal');
  show('create');
}

function previewDraft() {
  const el = ELEMENT_MAP[ui.draft.starterId] || ELEMENT_MAP.fuego;
  engine.setStage('intro', { mode: 'create', preview: { kind: ui.draft.kind, el } });
}

function createError(msg) {
  const box = $('create-error');
  if (box) {
    box.hidden = !msg;
    box.innerHTML = msg ? `<span>${esc(msg)}</span>` : '';
    if (msg) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
  }
  if (msg) audio.play('error');
}

function submitCreate() {
  const name = String(ui.draft.name || '').trim().replace(/\s+/g, ' ');
  if (name.length < 2) { createError('Escribe un nombre de al menos 2 letras para tu héroe.'); const inp = $('name-input'); if (inp) inp.focus(); return; }
  if (!HERO_CLASSES[ui.draft.kind]) { createError('Elige una clase: Guerrero o Guerrera.'); return; }
  if (!STARTING_ELEMENTS.includes(ui.draft.starterId)) { createError('Elige un elemento inicial: Fuego, Agua o Planta.'); return; }
  const st = buildInitialState();
  st.name = name.slice(0, 16);
  st.heroClass = ui.draft.kind;
  st.starterId = ui.draft.starterId;
  st.elementId = ui.draft.starterId;
  st.owned = { [st.elementId]: true };
  st.flags.introSeen = true;
  st.log.push({ t: Date.now(), text: `Nace ${st.name}, ${HERO_CLASSES[st.heroClass].name} de ${ELEMENT_MAP[st.elementId].name}.` });
  state = st;
  saveGame();
  audio.play('unlock');
  show('hub');
  toast(`Bienvenido a Elemental Realm, ${st.name}`, 'gold', 3200);
}

// ---------------------------------------------------------------------------
// Mapa — Bosque Eutanio
// ---------------------------------------------------------------------------
function mapNodeEnter(level, isCleared, unlocked) {
  audio.play(unlocked ? 'click' : 'error');
  const t = $('map-toast');
  if (t) {
    t.hidden = false;
    t.textContent = unlocked ? (isCleared ? `${level.label} · completado` : `${level.label} · ${level.epithet}`) : 'Nivel bloqueado';
    t.className = 'map-toast' + (unlocked ? '' : ' locked');
  }
}
function mapLocked(level) {
  toast(`Nivel ${level.number} bloqueado · supera antes el nivel ${level.number - 1}`, 'info', 2200);
}
function mapInteract(level) { tryEnterLevel(level); }
function mapPrompt(level, isCleared, unlocked, has) {
  ui.mapLevel = level && has ? level.id : null;
  updateMapPrompt(level, isCleared, unlocked, has);
}
function tryEnterLevel(level) {
  if (!level) return;
  const cleared = state.clearedLevels || [];
  const unlocked = cleared.includes(level.id) || level.id === cleared.length + 1;
  if (!unlocked) {
    audio.play('error');
    toast(`Nivel ${level.number} bloqueado · completa el nivel ${level.number - 1}`, 'info');
    return;
  }
  startAdventure(level.id);
}

// ---------------------------------------------------------------------------
// Combate
// ---------------------------------------------------------------------------
const battleKeys = new Set();
const joyVec = { x: 0, y: 0 };
let resultAt = 0;
const ENEMY_COLORS = {
  deadpis: ['#9fe66a', '#e8ff7a'],
  deadtouchers: ['#b58cff', '#6fffe0'],
  delpidos: ['#4dd6c8', '#b8ff8a'],
  regilous: ['#ff8fe1', '#b8ff6a'],
};

function heroConfig() {
  const el = activeEl(state);
  const st = getPlayerStats(state);
  const skills = el.attacks.slice(0, 6).map((sk, i) => (i < 3 || isSkillUnlocked(state, el.id, i)) ? sk : null);
  const heal = (el.healing && isHealUnlocked(state, el.id))
    ? { name: el.healing.name, percent: el.healing.percent, cooldown: el.healing.cooldown } : null;
  return { kind: state.heroClass, el, level: state.level, maxHp: st.maxHp, power: st.power, skills, heal };
}

function adventureBattleConfig(level) {
  const col = ENEMY_COLORS[level.kind] || ['#9fe66a', '#e8ff7a'];
  return {
    mode: 'adventure', levelId: level.id,
    hero: heroConfig(),
    enemy: {
      name: level.title, title: level.epithet, hp: level.hp, damage: level.damage,
      themeKey: 'planta', color: col[0], color2: col[1], kit: level.kit, attackDelay: level.attackDelay,
      modelKind: level.kind, modelVariant: level.variant, scale: level.modelScale,
    },
  };
}

function bossBattleConfig(boss) {
  return {
    mode: 'battleground', bossId: boss.id,
    hero: heroConfig(),
    enemy: {
      name: boss.name, title: `${boss.cardTitle} · ${RARITIES[boss.rarity].name}`, hp: boss.hp, damage: boss.damage,
      themeKey: boss.elementId, color: boss.palette[0], color2: boss.palette[1], kit: boss.kit, attackDelay: 1.55,
      modelKind: 'boss', bossId: boss.id, scale: boss.scale,
    },
  };
}

let hurtTimer = 0;
const battleHooks = {
  sfx: (name) => audio.play(name),
  float: (f) => spawnFloat(fxLayer, f),
  hurt: () => {
    if (!grade) return;
    grade.classList.remove('hurt'); void grade.offsetWidth; grade.classList.add('hurt');
    clearTimeout(hurtTimer);
    hurtTimer = setTimeout(() => grade.classList.remove('hurt'), 190);
  },
};

function startBattle(battle, info) {
  ui.modal = null; renderModalUI();
  ui.battle = battle;
  ui.battleInfo = { ...info, resolved: false, resultShown: false };
  resultAt = 0;
  ui.screen = 'battle';
  battleKeys.clear(); joyVec.x = 0; joyVec.y = 0; resetJoystickUI();
  if (fxLayer) fxLayer.innerHTML = '';
  setJoystickVisible(true);
  engine.setStage('battle', { battle, hooks: battleHooks });
  renderUI();
  updateBattleHud(battle.getHud());
  audio.unlock();
}

function startAdventure(levelId) {
  const level = ADVENTURE_LEVELS[levelId - 1];
  if (!level) return;
  const battle = new Battle(adventureBattleConfig(level));
  startBattle(battle, { mode: 'adventure', levelId: level.id, fromRoll: false });
}

function startBoss(bossId, fromRoll = false) {
  const boss = BOSS_MAP[bossId];
  if (!boss) return;
  ui.bgFromRoll = fromRoll;
  const battle = new Battle(bossBattleConfig(boss));
  startBattle(battle, { mode: 'battleground', bossId: boss.id, fromRoll });
}

function battleAct(idx) {
  const b = ui.battle;
  if (!b || b.status !== 'active' || !ui.battleInfo || ui.battleInfo.resolved) return;
  let ok = false;
  if (idx === 0) ok = b.useBasic();
  else if (idx === 7) ok = b.useHeal();
  else ok = b.useSkill(idx - 1);
  if (ok) updateBattleHud(b.getHud());
}

function grantXp(amount) {
  if (amount <= 0) return null;
  const from = state.level;
  state.xp += amount;
  let leveled = false;
  while (state.xp >= xpNeeded(state.level)) {
    state.xp -= xpNeeded(state.level);
    state.level += 1;
    leveled = true;
  }
  return leveled ? { from, to: state.level } : null;
}

function addLog(text) {
  if (!Array.isArray(state.log)) state.log = [];
  state.log.push({ t: Date.now(), text });
  if (state.log.length > 60) state.log.splice(0, state.log.length - 60);
}

function resolveBattle() {
  const b = ui.battle, info = ui.battleInfo;
  if (!b || !info) return;
  const won = b.status === 'won';
  const hud = b.getHud();
  const res = { outcome: won ? 'won' : 'lost', mode: info.mode, enemyName: hud.enemyName, essence: 0, gems: 0, xp: 0, firstClear: 0, levelUp: null };
  let xp = 0;
  if (info.mode === 'adventure') {
    const level = ADVENTURE_LEVELS[info.levelId - 1];
    const first = !state.clearedLevels.includes(level.id);
    if (won) {
      const r = level.rewards;
      if (r.either) {
        const gem = Math.random() < 0.5;
        if (gem) { res.gems = r.gems || 1; res.special = 'Los Delpidos te entregan 1 gema en lugar de 35 esencias.'; state.levelRewards[level.id] = 'gems'; }
        else { res.essence = r.essence; res.special = 'Los Delpidos te entregan 35 esencias en lugar de 1 gema.'; state.levelRewards[level.id] = 'essence'; }
      } else { res.essence = r.essence || 0; res.gems = r.gems || 0; }
      xp = r.xp + (first ? (level.firstXp || 0) : 0);
      res.firstClear = first ? (level.firstXp || 0) : 0;
      if (first) { state.clearedLevels.push(level.id); state.clearedLevels.sort((a, c) => a - c); }
      state.inventory[level.trophy] = (state.inventory[level.trophy] || 0) + 1;
      res.trophy = MAP_TROPHIES[level.trophy]?.name || null;
      res.title = level.isBoss ? '¡Bosque Eutanio liberado!' : `¡${level.title} derrotado!`;
      res.subtitle = first
        ? `${level.epithet} ha caído. ${level.isBoss ? 'El corazón del bosque vuelve a latir.' : 'El sendero hacia el siguiente nivel está abierto.'}`
        : `${level.epithet} vuelve a caer ante ti.`;
      state.stats.wins = (state.stats.wins || 0) + 1;
      state.stats.essenceEarned = (state.stats.essenceEarned || 0) + res.essence;
      state.stats.gemsEarned = (state.stats.gemsEarned || 0) + res.gems;
      addLog(`Victoria contra ${level.title} (nivel ${level.id}).`);
    } else {
      xp = Math.max(1, Math.floor(level.rewards.xp * 0.3));
      res.title = 'Derrota';
      res.subtitle = `${level.epithet} te ha vencido. Ganas algo de experiencia por el intento.`;
      state.stats.losses = (state.stats.losses || 0) + 1;
      addLog(`Derrota contra ${level.title} (nivel ${level.id}).`);
    }
  } else {
    const boss = BOSS_MAP[info.bossId];
    const r = boss.reward;
    if (won) {
      res.essence = r.essence; res.gems = r.gems || 0; xp = r.xp;
      const firstBoss = !(state.bossDefeated?.[boss.id] > 0);
      res.firstBoss = firstBoss;
      state.bossDefeated[boss.id] = (state.bossDefeated[boss.id] || 0) + 1;
      if (info.fromRoll) state.bossRandomDefeated = (state.bossRandomDefeated || 0) + 1;
      state.inventory[boss.trophy.id] = (state.inventory[boss.trophy.id] || 0) + 1;
      res.trophy = boss.trophy.name;
      res.title = `¡${boss.name} derrotado!`;
      res.subtitle = `${boss.cardTitle} (${RARITIES[boss.rarity].name.toLowerCase()}) se rinde ante tu poder.`;
      if (boss.rarity === 'trascendental') res.special = `${boss.name} es un jefe trascendental: solo aparece un 0.1% de las veces.`;
      state.stats.wins = (state.stats.wins || 0) + 1;
      state.stats.bossesWon = (state.stats.bossesWon || 0) + 1;
      state.stats.essenceEarned = (state.stats.essenceEarned || 0) + res.essence;
      state.stats.gemsEarned = (state.stats.gemsEarned || 0) + res.gems;
      addLog(`Victoria contra ${boss.name} en Battlegrounds.`);
    } else {
      xp = Math.max(1, Math.floor(r.xp * 0.15));
      res.title = 'Derrota';
      res.subtitle = `${boss.name} es demasiado fuerte por ahora. Ganas algo de experiencia por el intento.`;
      state.stats.losses = (state.stats.losses || 0) + 1;
      addLog(`Derrota contra ${boss.name} en Battlegrounds.`);
    }
  }
  state.essence += res.essence;
  state.gems += res.gems;
  res.xp = xp;
  res.levelUp = grantXp(xp);
  state.updatedAt = Date.now();
  saveGame();
  info.resolved = true; info.resultShown = true;
  ui.modal = { type: 'result', result: res };
  audio.play(won ? 'victory' : 'defeat');
  renderModalUI();
}

function fleeBattle() {
  const b = ui.battle, info = ui.battleInfo;
  if (!b || b.status !== 'active') return;
  ui.modal = null;
  const mode = info.mode;
  state.stats.losses = (state.stats.losses || 0) + 1;
  saveGame();
  clearBattleState();
  audio.play('back');
  toast('Huyes del combate...', 'info');
  if (mode === 'adventure') show('map');
  else { ui.bossId = null; ui.bgTab = 'summon'; show('battlegrounds'); }
}

// Bucle de combate: entrada, simulación, HUD y fin de combate
engine.onFrame = (dt) => {
  if (ui.screen !== 'battle') return;
  const b = ui.battle, info = ui.battleInfo;
  if (!b || !info) return;
  let ix = 0, iz = 0;
  if (battleKeys.has('w') || battleKeys.has('arrowup')) iz -= 1;
  if (battleKeys.has('s') || battleKeys.has('arrowdown')) iz += 1;
  if (battleKeys.has('a') || battleKeys.has('arrowleft')) ix -= 1;
  if (battleKeys.has('d') || battleKeys.has('arrowright')) ix += 1;
  ix += joyVec.x; iz += joyVec.y;
  const len = Math.hypot(ix, iz);
  if (len > 1) { ix /= len; iz /= len; }
  if (b.status === 'active' && !info.resolved) b.setInput(ix, iz);
  else b.setInput(0, 0);
  if (b.status === 'active') b.update(dt);
  updateBattleHud(b.getHud());
  if (b.status !== 'active' && !info.resolved) {
    info.resolved = true;
    resultAt = performance.now() + 1400;
  }
  if (info.resolved && !info.resultShown && resultAt && performance.now() >= resultAt) {
    resultAt = 0;
    resolveBattle();
  }
};

// ---------------------------------------------------------------------------
// Acciones de paneles
// ---------------------------------------------------------------------------
function applyCodexFilter() {
  const body = $('panel-body');
  if (!body) return;
  const tab = ui.codexTab || 'inventario';
  if (tab === 'elementos') {
    const total = Object.keys(state.owned || {}).length;
    applyFilter(body, ui.codexQuery, '#owned-list [data-filter-item]', 'owned-count', (n) => ui.codexQuery.trim() ? `${n} de ${total} elementos` : `${total} elementos`);
  } else if (tab === 'catalogo') {
    const owned = ELEMENTS.filter(e => state.owned?.[e.id]).length;
    applyFilter(body, ui.catalogQuery, '#catalog-grid [data-filter-item]', 'catalog-count', (n) => ui.catalogQuery.trim() ? `${n} resultados` : `${owned} / 300 descubiertos`);
  }
}

function applyPickerFilter() {
  const root = $('pick-grid');
  if (!root) return;
  applyFilter(root, ui.pickerQuery, '[data-filter-item]', null, null);
}

function openPicker(slot) {
  if (!state) return;
  ui.pickerSlot = slot;
  ui.pickerQuery = '';
  ui.modal = { type: 'picker' };
  audio.play('open');
  renderModalUI();
}

function handleGoto(to) {
  if (!state) return;
  if (to === 'map') { audio.play('open'); show('map'); return; }
  if (!['codex', 'shop', 'fusion', 'training', 'battlegrounds'].includes(to)) return;
  audio.play('open');
  if (to === 'battlegrounds') { ui.bgTab = ui.bgTab || 'summon'; ui.bossId = null; ui.bgFromRoll = false; }
  if (to === 'fusion') { ui.lastFused = null; }
  show(to);
}

function actEquip(id) {
  const el = ELEMENT_MAP[id];
  if (!el || !state.owned?.[id]) return;
  if (state.elementId === id) return;
  state.elementId = id;
  saveGame();
  audio.play('equip');
  toast(`${el.name} equipado`, 'ok');
  show(ui.screen);
}

function actBuy(id) {
  const el = ELEMENT_MAP[id];
  if (!el || el.kind !== 'original') return;
  if (state.owned?.[id]) { toast('Ya posees este elemento', 'info'); return; }
  const tier = SHOP_TIERS.find(t => t.id === el.tier);
  if (!tier) return;
  const essenceCost = tier.cost.essence || 0;
  const gemCost = el.tier === 'unico' ? (el.gemIndex || 1) : (tier.cost.gems || 0);
  if (state.level < tier.level) { audio.play('error'); toast(`Necesitas nivel ${tier.level} para comprar en ${tier.name}`, 'error'); return; }
  if (state.essence < essenceCost) { audio.play('error'); toast(`Faltan esencias: necesitas ${essenceCost}`, 'error'); return; }
  if (state.gems < gemCost) { audio.play('error'); toast(`Faltan gemas: necesitas ${gemCost}`, 'error'); return; }
  state.essence -= essenceCost;
  state.gems -= gemCost;
  state.owned[id] = true;
  state.stats.purchases = (state.stats.purchases || 0) + 1;
  addLog(`Compraste ${el.name} en The Avther.`);
  saveGame();
  audio.play('buy');
  toast(`¡${el.name} añadido a tu colección!`, 'gold', 3000);
  renderUI();
}

function actFusion() {
  const A = ui.fusionA ? ELEMENT_MAP[ui.fusionA] : null;
  const B = ui.fusionB ? ELEMENT_MAP[ui.fusionB] : null;
  if (!A || !B || A.id === B.id) { audio.play('error'); return; }
  if (!state.owned[A.id] || !state.owned[B.id]) { audio.play('error'); toast('Ambos padres deben estar en tu colección', 'error'); return; }
  const rid = findFusionId(A.id, B.id);
  if (!rid) { audio.play('error'); toast('Estos elementos no reaccionan entre sí', 'error'); return; }
  if (state.owned[rid]) { audio.play('error'); toast('Ya posees el resultado de esta fusión', 'info'); return; }
  state.owned[rid] = true;
  state.stats.fusionsMade = (state.stats.fusionsMade || 0) + 1;
  ui.lastFused = rid;
  addLog(`Fusionaste ${A.name} + ${B.name} y obtuviste ${ELEMENT_MAP[rid].name}.`);
  saveGame();
  audio.play('fuse');
  toast(`¡${ELEMENT_MAP[rid].name} ha nacido de la fusión!`, 'gold', 3200);
  renderUI();
}

function actTrain(kind) {
  const info = TRAINING_INFO[kind];
  if (!info) return;
  if (!state.training) state.training = { vitality: 0, power: 0 };
  const cur = state.training[kind] || 0;
  if (cur >= info.max) return;
  const cost = trainingCost(kind, cur);
  if (state.essence < cost) { audio.play('error'); toast(`Esencias insuficientes: necesitas ${cost}`, 'error'); return; }
  state.essence -= cost;
  state.training[kind] = cur + 1;
  saveGame();
  audio.play('levelup');
  toast(`${info.name} mejorado a ${cur + 1}/${info.max}`, 'ok');
  renderUI();
}

function actLearnSkill(slot) {
  const el = activeEl(state);
  const sk = el.attacks?.[slot];
  if (!sk) return;
  if (isSkillUnlocked(state, el.id, slot)) return;
  if (state.level < sk.unlockLevel) { audio.play('error'); toast(`Necesitas nivel ${sk.unlockLevel}`, 'error'); return; }
  if (state.essence < sk.unlockCost) { audio.play('error'); toast(`Esencias insuficientes: necesitas ${sk.unlockCost}`, 'error'); return; }
  state.essence -= sk.unlockCost;
  if (!state.skills[el.id]) state.skills[el.id] = [false, false, false];
  state.skills[el.id][slot - 3] = true;
  addLog(`Aprendiste ${sk.name} (${el.name}).`);
  saveGame();
  audio.play('unlock');
  toast(`Técnica secreta aprendida: ${sk.name}`, 'gold', 3000);
  renderUI();
}

function actLearnHeal() {
  const el = activeEl(state);
  const heal = el.healing;
  if (!heal) return;
  if (isHealUnlocked(state, el.id)) return;
  if (state.level < heal.unlockLevel) { audio.play('error'); toast(`Necesitas nivel ${heal.unlockLevel}`, 'error'); return; }
  if (state.essence < heal.unlockCost) { audio.play('error'); toast(`Esencias insuficientes: necesitas ${heal.unlockCost}`, 'error'); return; }
  state.essence -= heal.unlockCost;
  state.heals[el.id] = true;
  addLog(`Aprendiste el hechizo ${heal.name} (${el.name}).`);
  saveGame();
  audio.play('unlock');
  toast(`Hechizo aprendido: ${heal.name}`, 'gold', 3000);
  renderUI();
}

// Battlegrounds
let rollTimer = null;
function stopRollTimer() { if (rollTimer) { clearInterval(rollTimer); rollTimer = null; } }

function actBgRoll() {
  if (ui.bgRolling) return;
  ui.bgRolling = true;
  ui.bossId = null;
  show('battlegrounds');
  audio.play('portal');
  let ticks = 0;
  stopRollTimer();
  rollTimer = setInterval(() => {
    if (!ui.bgRolling || ui.screen !== 'battlegrounds') { stopRollTimer(); return; }
    const r = BOSSES[Math.floor(Math.random() * BOSSES.length)];
    const nm = $('roll-name');
    if (nm) nm.textContent = r.name;
    ticks++;
    if (ticks >= 15) {
      stopRollTimer();
      const boss = rollRandomBoss();
      ui.bgRolling = false;
      ui.bossId = boss.id;
      ui.bgFromRoll = true;
      audio.play(boss.rarity === 'trascendental' ? 'roar' : 'unlock');
      show('battlegrounds');
      if (boss.rarity === 'trascendental') toast(`¡${boss.name}, jefe trascendental (0.1%)!`, 'gold', 4200);
    }
  }, 85);
}

// ---------------------------------------------------------------------------
// Acciones de clicks
// ---------------------------------------------------------------------------
function onClick(e) {
  audio.unlock();
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;

  if (action === 'modal-backdrop' || action === 'result-backdrop') {
    if (e.target !== el) return;
    if (ui.modal?.type === 'picker') { ui.modal = null; renderModalUI(); audio.play('back'); }
    return;
  }

  switch (action) {
    case 'start-new': audio.play('click'); startCreate(); break;
    case 'continue': audio.play('open'); if (state && state.name) show('hub'); break;
    case 'back-landing': audio.play('back'); show('landing'); break;
    case 'pick-class':
      ui.draft.kind = el.dataset.kind; audio.play('click'); previewDraft(); renderUI(); break;
    case 'pick-starter':
      ui.draft.starterId = el.dataset.id; audio.play('click'); previewDraft(); renderUI(); break;
    case 'random-name': {
      const cur = String(ui.draft.name || '').trim();
      let pick = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
      for (let i = 0; i < 4 && pick === cur; i++) pick = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
      ui.draft.name = pick;
      const inp = $('name-input'); if (inp) { inp.value = pick; inp.focus(); }
      createError('');
      audio.play('click');
      break;
    }
    case 'create-submit': e.preventDefault(); submitCreate(); break;
    case 'toggle-sound': audio.unlock(); audio.toggle(); audio.play('click'); refreshSoundButtons(); break;
    case 'goto': handleGoto(el.dataset.to); break;
    case 'to-hub': if (state && state.name) { stopRollTimer(); ui.bgRolling = false; audio.play('back'); show('hub'); } break;
    case 'help': ui.modal = { type: 'help' }; audio.play('open'); renderModalUI(); break;
    case 'ask-reset':
      ui.modal = { type: 'confirm', kicker: 'Zona peligrosa', title: '¿Borrar la partida guardada?', body: 'Se eliminarán tu héroe, tus elementos, esencias, gemas y todo tu progreso. Esta acción no se puede deshacer.', confirmLabel: 'Sí, borrar todo', action: 'reset-save', danger: true };
      renderModalUI(); break;
    case 'reset-save':
      try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
      stopRollTimer(); ui.bgRolling = false; state = null;
      ui.modal = null; ui.bossId = null; ui.fusionA = null; ui.fusionB = null; ui.lastFused = null;
      ui.draft = { kind: 'guerrero', name: '', starterId: 'fuego' };
      audio.play('back'); show('landing'); toast('Partida borrada', 'info'); break;
    case 'modal-close':
      if (ui.modal?.type !== 'result') { ui.modal = null; renderModalUI(); audio.play('back'); }
      break;
    case 'codex-tab': ui.codexTab = el.dataset.tab; audio.play('click'); renderUI(); break;
    case 'equip': actEquip(el.dataset.id); break;
    case 'shop-tier': ui.shopTier = el.dataset.tier; audio.play('click'); renderUI(); break;
    case 'buy': actBuy(el.dataset.id); break;
    case 'fusion-slot': openPicker(el.dataset.slot); break;
    case 'fusion-do': actFusion(); break;
    case 'fusion-clear': ui.fusionA = null; ui.fusionB = null; ui.lastFused = null; audio.play('back'); renderUI(); break;
    case 'fusion-hint': ui.fusionA = el.dataset.a; ui.fusionB = el.dataset.b; ui.lastFused = null; audio.play('click'); renderUI(); break;
    case 'picker-pick': {
      const id = el.dataset.id;
      if (ui.pickerSlot === 'a') ui.fusionA = id; else ui.fusionB = id;
      ui.lastFused = null;
      ui.modal = null; renderModalUI();
      audio.play('click');
      renderUI();
      break;
    }
    case 'train': actTrain(el.dataset.kind); break;
    case 'learn-skill': actLearnSkill(Number(el.dataset.slot)); break;
    case 'learn-heal': actLearnHeal(); break;
    case 'bg-tab': ui.bgTab = el.dataset.tab; audio.play('click'); show('battlegrounds'); break;
    case 'bg-roll': actBgRoll(); break;
    case 'bg-pick': ui.bossId = el.dataset.id; ui.bgFromRoll = false; audio.play('click'); show('battlegrounds'); break;
    case 'bg-fight': { const id = el.dataset.id; const boss = BOSS_MAP[id]; if (boss) { audio.play('sword'); startBoss(id, ui.bgFromRoll && ui.bossId === id); } break; }
    case 'map-exit': audio.play('back'); show('hub'); break;
    case 'map-fight': { const lvl = ui.mapLevel ? ADVENTURE_LEVELS[ui.mapLevel - 1] : null; if (lvl) tryEnterLevel(lvl); break; }
    case 'battle-act': battleAct(Number(el.dataset.idx)); break;
    case 'battle-locked': audio.play('error'); toast(el.dataset.idx === '7' ? 'Aprende el hechizo de curación en Entrenamiento' : 'Aprende esa técnica secreta en Entrenamiento', 'info', 2000); break;
    case 'battle-flee':
      if (ui.battle && ui.battle.status === 'active') {
        ui.modal = { type: 'confirm', kicker: 'Abandonar combate', title: '¿Huir del combate?', body: 'La huida cuenta como derrota y no otorga recompensas ni experiencia.', confirmLabel: 'Huir', action: 'flee-confirm' };
        renderModalUI();
      }
      break;
    case 'flee-confirm': fleeBattle(); break;
    case 'result-continue': {
      const to = el.dataset.to || 'hub';
      const info = ui.battleInfo;
      clearBattleState();
      ui.modal = null;
      renderModalUI();
      if (to === 'map') show('map');
      else if (to === 'battlegrounds') { ui.bossId = null; ui.bgTab = 'summon'; ui.bgFromRoll = false; show('battlegrounds'); }
      else show('hub');
      break;
    }
    case 'result-retry': {
      const info = ui.battleInfo;
      if (!info) break;
      ui.modal = null; renderModalUI();
      if (info.mode === 'adventure') startAdventure(info.levelId);
      else startBoss(info.bossId, info.fromRoll);
      break;
    }
    default: break;
  }
}

// ---------------------------------------------------------------------------
// Inputs (búsqueda, nombre, formulario)
// ---------------------------------------------------------------------------
document.addEventListener('input', (e) => {
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'name-input') { ui.draft.name = t.value; createError(''); }
  else if (t.id === 'codex-search') { ui.codexQuery = t.value; applyCodexFilter(); }
  else if (t.id === 'catalog-search') { ui.catalogQuery = t.value; applyCodexFilter(); }
  else if (t.id === 'picker-search') { ui.pickerQuery = t.value; applyPickerFilter(); }
});

document.addEventListener('submit', (e) => {
  if (e.target && e.target.id === 'create-form') { e.preventDefault(); submitCreate(); }
});

document.addEventListener('click', onClick);

// Teclado: combate y atajos
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (ui.modal && ui.modal.type !== 'result') { ui.modal = null; renderModalUI(); audio.play('back'); }
    return;
  }
  const k = e.key.toLowerCase();
  if (ui.screen === 'battle') {
    const movement = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    if (movement.includes(k)) {
      if (!ui.modal) { battleKeys.add(k); e.preventDefault(); }
      return;
    }
    if (ui.modal) return;
    if (e.repeat) return;
    if (k === ' ' || k === 'enter') { e.preventDefault(); battleAct(0); return; }
    if (k === 'h') { battleAct(7); return; }
    if (/^[1-7]$/.test(k)) { battleAct(Number(k) - 1); return; }
    if (k === 'm') { audio.toggle(); refreshSoundButtons(); }
  } else if (ui.screen === 'map') {
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'm') { audio.toggle(); refreshSoundButtons(); }
  }
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  battleKeys.delete(k);
});
window.addEventListener('blur', () => { battleKeys.clear(); });

// ---------------------------------------------------------------------------
// Joystick táctil / ratón
// ---------------------------------------------------------------------------
const joyEl = $('joystick');
let joyPointer = null;
function joyUpdateFromEvent(e) {
  if (!joyEl) return;
  const rect = joyEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const max = rect.width * 0.3;
  const len = Math.hypot(dx, dy);
  if (len > max) { dx *= max / len; dy *= max / len; }
  joyVec.x = dx / max; joyVec.y = dy / max;
  moveJoystickUI(joyVec.x, joyVec.y, true);
  if (ui.screen === 'map') {
    const st = engine.stages.get('map');
    if (st && st.setJoystick) st.setJoystick(joyVec.x, joyVec.y);
  }
}
function joyEnd(e) {
  if (joyPointer === null) return;
  try { joyEl.releasePointerCapture(joyPointer); } catch { /* ignore */ }
  joyPointer = null;
  joyVec.x = 0; joyVec.y = 0;
  resetJoystickUI();
  if (ui.screen === 'map') {
    const st = engine.stages.get('map');
    if (st && st.setJoystick) st.setJoystick(0, 0);
  }
}
if (joyEl) {
  joyEl.addEventListener('pointerdown', (e) => {
    if (joyPointer !== null) return;
    joyPointer = e.pointerId;
    audio.unlock();
    try { joyEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    joyUpdateFromEvent(e);
    e.preventDefault();
  });
  joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === joyPointer) { joyUpdateFromEvent(e); e.preventDefault(); } });
  joyEl.addEventListener('pointerup', joyEnd);
  joyEl.addEventListener('pointercancel', joyEnd);
  joyEl.addEventListener('lostpointercapture', joyEnd);
}

window.addEventListener('beforeunload', () => { if (state && state.name) saveGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state && state.name) saveGame(); });

// ---------------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------------
engine.start();
show(state && state.name ? 'landing' : 'landing');

// API de depuración / pruebas
window.__ER__ = {
  engine, ui, audio,
  get state() { return state; },
  set state(v) { state = v; },
  show, startAdventure, startBoss, saveGame, loadSave, startCreate, submitCreate,
  battleAct, resolveBattle,
  get battle() { return ui.battle; },
};
