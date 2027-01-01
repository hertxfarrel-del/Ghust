// Paneles de juego: Codex, The Avther, The Alquinst, Entrenamiento y Battlegrounds.
import {
  ELEMENTS, ELEMENT_MAP, ORIGINAL_ELEMENTS, FUSIONS, SHOP_TIERS, TIER_BY_ID,
  elementTierInfo, findFusionId, getFusionRecipe, themeDisplayName,
} from './data.js';
import {
  BOSSES, BOSS_MAP, RARITIES, INVENTORY_BASE, MAP_TROPHIES, TRAINING_INFO, trainingCost,
  xpNeeded, getPlayerStats, isSkillUnlocked, isHealUnlocked, ADVENTURE_LEVELS,
} from './content.js';
import { icon, sigilElement, essenceIcon, gemIcon } from './icons.js';

export function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function fmt(n) { return Math.round(Number(n) || 0).toLocaleString('es-ES'); }
export function norm(s = '') { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const SKILL_ICON = { bolt: 'spark', nova: 'flame', beam: 'bolt', storm: 'bolt', slash: 'sword', shield: 'shield', drain: 'heal', execute: 'target' };

const TROPHY_DEFS = Object.fromEntries(BOSSES.map(b => [b.trophy.id, { ...b.trophy, type: 'reliquia' }]));

export function inventoryEntries(state) {
  const defs = {};
  for (const it of INVENTORY_BASE) defs[it.id] = { ...it, type: it.type || 'reliquia' };
  Object.assign(defs, MAP_TROPHIES, TROPHY_DEFS);
  const out = [];
  for (const [id, qty] of Object.entries(state.inventory || {})) {
    if (!qty) continue;
    const def = defs[id] || { id, name: id, type: 'reliquia', desc: 'Un recuerdo de tu viaje.' };
    out.push({ ...def, qty });
  }
  return out;
}

export function ownedList(state) {
  return ELEMENTS.filter(e => state.owned?.[e.id]);
}

export function shopCost(el) {
  if (el.kind !== 'original') return null;
  const tier = TIER_BY_ID[el.tier];
  return {
    essence: tier.cost.essence,
    gems: el.tier === 'unico' ? el.gemIndex : tier.cost.gems,
    level: tier.level,
  };
}

function panelOpen(kicker, title) {
  return `<aside class="panel glass side-panel pe screen-enter">
    <div class="panel-head">
      <div class="panel-top">
        <button class="link-back" data-action="to-hub">${icon('back', 16)} Refugio</button>
        <span class="panel-meta">${icon('spark', 14)} ELEMENTAL REALM</span>
      </div>
      <div class="kicker">${kicker}</div>
      <h2 class="panel-title">${title}</h2>`;
}
function panelClose() { return `</aside>`; }

function tabsRow(tabs, active, action) {
  return `<div class="tabs" role="tablist">${tabs.map(([id, label, badge]) => `<button role="tab" aria-selected="${active === id}" class="tab ${active === id ? 'active' : ''}" data-action="${action}" data-tab="${id}">${label}${badge ? `<i>${badge}</i>` : ''}</button>`).join('')}</div>`;
}

// ===========================================================================
// CODEX
// ===========================================================================
export function renderCodexPanel(state, ui) {
  const owned = ownedList(state);
  const tab = ui.codexTab || 'inventario';
  const need = xpNeeded(state.level);
  let body = '';
  if (tab === 'inventario') body = codexInventory(state, need);
  else if (tab === 'elementos') body = codexElements(state, owned, ui);
  else body = codexCatalog(state, owned, ui);

  const tabs = tabsRow([['inventario', 'Inventario'], ['elementos', 'Elementos', owned.length], ['catalogo', 'Catálogo', 300]], tab, 'codex-tab');
  return `${panelOpen('Conocimiento ancestral', 'Codex')}
    <p class="panel-sub">Tu colección de elementos, reliquias y hazañas. Equipa un elemento para cambiar tu héroe y tus habilidades.</p>
    ${tabs}
    </div>
    <div class="panel-body" id="panel-body">${body}</div>
    ${panelClose()}`;
}

function codexInventory(state, need) {
  const s = state.stats || {};
  const entries = inventoryEntries(state);
  const completion = Math.round((Object.keys(state.owned || {}).length / 300) * 100);
  const bossCount = Object.values(state.bossDefeated || {}).reduce((a, b) => a + (b ? 1 : 0), 0);
  return `
  <div class="stat-grid">
    <div class="stat-card"><span>Nivel</span><b>${state.level}</b><small>XP ${fmt(state.xp)} / ${fmt(need)}</small><div class="bar thin"><i style="width:${Math.min(100, state.xp / need * 100)}%"></i></div></div>
    <div class="stat-card"><span>Esencias</span><b class="gold">${fmt(state.essence)}</b><small>${essenceIcon(13)} moneda de fusión</small></div>
    <div class="stat-card"><span>Gemas</span><b class="gemc">${fmt(state.gems)}</b><small>${gemIcon(13)} reliquias únicas</small></div>
    <div class="stat-card"><span>Colección</span><b>${Object.keys(state.owned || {}).length}<em>/300</em></b><small>${completion}% del catálogo</small></div>
  </div>
  <div class="stat-grid small">
    <div class="stat-pill">${icon('sword', 14)} Victorias <b>${s.wins || 0}</b></div>
    <div class="stat-pill">${icon('shield', 14)} Derrotas <b>${s.losses || 0}</b></div>
    <div class="stat-pill">${icon('fusion', 14)} Fusiones <b>${s.fusionsMade || 0}</b></div>
    <div class="stat-pill">${icon('battlegrounds', 14)} Jefes <b>${bossCount}/25</b></div>
  </div>
  <h3 class="sec-title">${icon('trophy', 16)} Inventario <span>${entries.length} objetos</span></h3>
  <div class="inv-grid">
    ${entries.map(it => `<div class="inv-item">
      <span class="inv-ico">${icon(it.type === 'reliquia' ? 'trophy' : 'spark', 20)}</span>
      <div class="inv-main"><b>${esc(it.name)} <i>×${it.qty}</i></b><small>${esc(it.desc)}</small></div>
    </div>`).join('')}
  </div>
  <p class="note">${icon('info', 14)} Los trofeos se obtienen al superar niveles del Bosque Eutanio y al derrotar jefes en Battlegrounds. Las reliquias de jefes pueden repetirse.</p>`;
}

function skillRows(el, state) {
  return (el.attacks || []).map((sk, i) => {
    const unlocked = i < 3 || isSkillUnlocked(state, el.id, i);
    return `<li class="atk-row ${unlocked ? 'on' : 'off'}">
      <span class="atk-slot">${ROMAN[i]}</span>
      <div class="atk-info"><b>${esc(sk.name)}</b><small>${esc(sk.label)} · ×${sk.mult} · recarga ${sk.cooldown}s${i >= 3 && !unlocked ? ` · requiere nivel ${sk.unlockLevel}` : ''}</small></div>
      ${unlocked ? `<span class="atk-state">${icon('check', 13)}</span>` : `<span class="atk-lock">${icon('lock', 13)}</span>`}
    </li>`;
  }).join('');
}

function elementDetail(el, state, equipped) {
  const pd = el.passiveData || { name: el.passive || 'Pasiva', desc: '' };
  const heal = el.healing;
  const healOn = heal && isHealUnlocked(state, el.id);
  return `
    <p class="el-lore">${esc(el.lore || '')}</p>
    <div class="detail-stats">
      <span class="chip">Vida <b>+${el.stats.hp}</b></span>
      <span class="chip">Poder <b>+${el.stats.power}</b></span>
      <span class="chip">Tema <b>${esc(el.primaryTheme || themeDisplayName(el.themeKey))}</b></span>
      <span class="chip">Pasiva <b>${esc(pd.name)}</b></span>
    </div>
    <small class="passive-desc">${esc(pd.desc || '')}</small>
    <h4 class="atk-title">Ataques</h4>
    <ul class="atk-list">${skillRows(el, state)}</ul>
    <div class="heal-row ${heal ? (healOn ? 'on' : 'off') : 'none'}">
      ${icon(heal ? 'heal' : 'close', 15)}
      <div><b>${heal ? esc(heal.name) + (healOn ? '' : ' (sin aprender)') : 'Sin hechizo de curación'}</b><small>${heal ? `Restaura ${Math.round(heal.percent * 100)}% de la vida · recarga ${heal.cooldown}s${healOn ? '' : ` · se aprende en Entrenamiento (nivel 2, ${heal.unlockCost} esencias)`}` : 'Este elemento no posee curación. Prueba con Agua, Planta, Luz o Vida.'}</small></div>
    </div>
    <div class="detail-actions">
      ${equipped ? `<span class="badge on big">${icon('check', 14)} Equipado</span>` : `<button class="btn btn-primary btn-sm" data-action="equip" data-id="${el.id}">${icon('spark', 15)} Equipar</button>`}
    </div>`;
}

function codexElements(state, owned, ui) {
  if (!owned.length) return `<div class="empty">${icon('codex', 34)}<b>Aún no posees elementos</b><p>Compra en The Avther o fusiona en El Alquinst.</p></div>`;
  return `
    <div class="filter-row">
      <div class="search-box">${icon('search', 16)}<input type="search" id="codex-search" placeholder="Buscar entre tus elementos…" value="${esc(ui.codexQuery || '')}" data-filter="owned" autocomplete="off" /></div>
      <span class="filter-count" id="owned-count">${owned.length} elementos</span>
    </div>
    <div class="el-list" id="owned-list">
      ${owned.map(el => {
        const ti = elementTierInfo(el);
        const equipped = state.elementId === el.id;
        return `<details class="el-card ${equipped ? 'equipped' : ''}" data-filter-item data-name="${esc(norm(el.name))} ${esc(norm(ti.name))}" style="--c1:${el.c1};--c2:${el.c2}">
          <summary>
            ${sigilElement(el, 40)}
            <span class="el-card-main"><b>${esc(el.name)}</b><small>${esc(ti.name)}${el.kind === 'fusion' ? ` · Oleada ${el.wave}` : ''}</small></span>
            <span class="mini-stats"><i>Vida +${el.stats.hp}</i><i>Poder +${el.stats.power}</i></span>
            ${equipped ? `<span class="badge on">Equipado</span>` : `<span class="chev">${icon('chevron', 16)}</span>`}
          </summary>
          <div class="el-detail">${elementDetail(el, state, equipped)}</div>
        </details>`;
      }).join('')}
    </div>`;
}

function codexCatalog(state, owned, ui) {
  const ownedSet = new Set(owned.map(e => e.id));
  const cells = ELEMENTS.map(el => {
    const ti = elementTierInfo(el);
    const have = ownedSet.has(el.id);
    const name = have ? el.name : '???';
    const hint = el.kind === 'original' ? `The Avther · ${ti.name}` : `Fusión · Oleada ${el.wave}`;
    const label = have ? `${el.name} ${ti.name}` : `${hint}`;
    return `<div class="cat-cell ${have ? 'have' : 'missing'}" data-filter-item data-name="${esc(norm(label))}" style="--c1:${have ? el.c1 : '#3a4258'};--c2:${have ? el.c2 : '#5a6480'}" title="${esc(have ? el.name + ' · ' + ti.name : hint)}">
      ${have ? sigilElement(el, 34) : `<span class="cat-lock">${icon('lock', 16)}</span>`}
      <b>${esc(name)}</b>
      <small>${esc(have ? ti.name : hint)}</small>
    </div>`;
  }).join('');
  return `
    <div class="filter-row">
      <div class="search-box">${icon('search', 16)}<input type="search" id="catalog-search" placeholder="Buscar en el catálogo de 300…" value="${esc(ui.catalogQuery || '')}" data-filter="catalog" autocomplete="off" /></div>
      <span class="filter-count" id="catalog-count">${owned.length} / 300 descubiertos</span>
    </div>
    <div class="cat-grid" id="catalog-grid">${cells}</div>`;
}

// ===========================================================================
// THE AVTHER (tienda)
// ===========================================================================
export function renderShopPanel(state, ui) {
  const tierId = ui.shopTier || 'inicial';
  const tier = TIER_BY_ID[tierId] || SHOP_TIERS[0];
  const els = ORIGINAL_ELEMENTS.filter(e => e.tier === tier.id);
  const ownedInTier = els.filter(e => state.owned?.[e.id]).length;
  const levelOk = state.level >= tier.level;

  const tabs = `<div class="tabs tier-tabs" role="tablist">${SHOP_TIERS.map(t => {
    const list = ORIGINAL_ELEMENTS.filter(e => e.tier === t.id);
    const have = list.filter(e => state.owned?.[e.id]).length;
    return `<button role="tab" aria-selected="${t.id === tier.id}" class="tab ${t.id === tier.id ? 'active' : ''}" data-action="shop-tier" data-tier="${t.id}" style="--tc:${t.color}">
      <i class="dot" style="background:${t.color}"></i>${t.name}<em>${have}/${list.length}</em>
    </button>`;
  }).join('')}</div>`;

  const cards = els.map(el => {
    const cost = shopCost(el);
    const owned = !!state.owned?.[el.id];
    const equipped = state.elementId === el.id;
    const canLevel = state.level >= cost.level;
    const canEss = state.essence >= cost.essence;
    const canGem = state.gems >= cost.gems;
    const canBuy = canLevel && canEss && canGem;
    const priceHtml = [
      cost.essence > 0 ? `<span class="price ${canEss ? '' : 'lack'}">${essenceIcon(14)} ${fmt(cost.essence)}</span>` : '',
      cost.gems > 0 ? `<span class="price gem ${canGem ? '' : 'lack'}">${gemIcon(14)} ${fmt(cost.gems)}</span>` : '',
    ].join('');
    let action;
    if (owned) {
      action = equipped
        ? `<span class="badge on big">${icon('check', 14)} Equipado</span>`
        : `<button class="btn btn-outline btn-sm" data-action="equip" data-id="${el.id}">${icon('spark', 14)} Equipar</button>`;
    } else {
      const lockTxt = !canLevel ? `Requiere nivel ${cost.level}` : `Comprar`;
      action = `<button class="btn btn-primary btn-sm btn-buy ${canBuy ? '' : 'unaffordable'}" data-action="buy" data-id="${el.id}" ${canLevel ? '' : 'disabled'}>
        ${icon(canLevel ? 'shop' : 'lock', 14)} ${lockTxt}${canLevel ? '' : ''}
      </button>`;
    }
    const pd = el.passiveData || { name: el.passive, desc: '' };
    return `<article class="shop-card ${owned ? 'owned' : ''}" style="--c1:${el.c1};--c2:${el.c2}">
      <div class="shop-top">
        ${sigilElement(el, 52)}
        <div class="shop-title"><b>${esc(el.name)}</b><small>${esc(el.passive || '')}</small></div>
        ${owned ? `<span class="owned-tag">${icon('check', 12)} En tu colección</span>` : ''}
      </div>
      <p class="shop-lore">${esc(el.lore || '')}</p>
      <div class="mini-stats wide"><i>Vida +${el.stats.hp}</i><i>Poder +${el.stats.power}</i><i>${cost.gems > 0 ? 'Compra con gemas' : 'Compra con esencias'}</i></div>
      ${owned ? '' : `<div class="shop-price"><div class="prices">${priceHtml}</div><div class="shop-act">${action}</div></div>`}
      ${owned ? `<div class="detail-actions">${action}</div>` : ''}
    </article>`;
  }).join('');

  return `${panelOpen('Mercader de elementos', 'The Avther')}
    <p class="panel-sub">Compra elementos originales con esencias y gemas. Los elementos comprados se añaden a tu Codex y puedes equiparlos cuando quieras.</p>
    ${tabs}
    </div>
    <div class="panel-body" id="panel-body">
      <div class="tier-head" style="--tc:${tier.color}">
        <div class="tier-head-main">
          <div class="kicker">${esc(tier.subtitle)}</div>
          <h3>${esc(tier.name)} <span class="badge ${levelOk ? 'on' : 'off'}">${levelOk ? icon('check', 12) : icon('lock', 12)} Nivel ${tier.level}</span></h3>
          <p>${esc(tier.desc)}</p>
        </div>
        <div class="tier-progress"><b>${ownedInTier}/${els.length}</b><small>adquiridos</small></div>
      </div>
      ${!levelOk ? `<div class="notice warn">${icon('lock', 15)} Alcanza el nivel ${tier.level} para comprar en esta categoría. Sigue combatiendo en el Bosque Eutanio o en Battlegrounds.</div>` : ''}
      <div class="shop-grid">${cards}</div>
    </div>
    ${panelClose()}`;
}

// ===========================================================================
// THE ALQUINST (fusión)
// ===========================================================================
export function fusionHints(state, limit = 10) {
  const owned = ownedList(state).filter(e => e.kind === 'original' || e.wave <= 3);
  const pool = owned.slice(0, 60);
  const hints = [];
  const seen = new Set();
  for (let i = 0; i < pool.length && hints.length < limit + 4; i++) {
    for (let j = i + 1; j < pool.length && hints.length < limit + 4; j++) {
      const a = pool[i], b = pool[j];
      const rid = findFusionId(a.id, b.id);
      if (!rid || state.owned[rid] || seen.has(rid)) continue;
      seen.add(rid);
      hints.push({ a, b, result: ELEMENT_MAP[rid] });
      if (hints.length >= limit + 4) break;
    }
  }
  return hints.slice(0, limit);
}

export function fusionPreview(state, ui) {
  const A = ui.fusionA ? ELEMENT_MAP[ui.fusionA] : null;
  const B = ui.fusionB ? ELEMENT_MAP[ui.fusionB] : null;
  if (!A || !B) return { A, B, result: null, reason: 'Selecciona dos elementos de tu colección.' };
  if (A.id === B.id) return { A, B, result: null, reason: 'Elige dos elementos distintos.' };
  const rid = findFusionId(A.id, B.id);
  if (!rid) return { A, B, result: null, reason: 'Estos dos elementos no reaccionan entre sí. Prueba otra combinación.' };
  const result = ELEMENT_MAP[rid];
  if (state.owned[rid]) return { A, B, result, reason: 'Ya posees el resultado de esta fusión.', already: true };
  return { A, B, result, reason: '' };
}

function fusionSlot(el, label, slot) {
  return `<button class="fusion-slot ${el ? 'filled' : ''}" data-action="fusion-slot" data-slot="${slot}" style="${el ? `--c1:${el.c1};--c2:${el.c2}` : ''}" type="button">
    <span class="slot-label">${label}</span>
    ${el ? `${sigilElement(el, 58)}<b>${esc(el.name)}</b><small>${esc(elementTierInfo(el).name)}</small>` : `<span class="slot-empty">${icon('spark', 26)}<b>Elegir</b><small>de tu colección</small></span>`}
    <span class="slot-edit">${icon('search', 13)}</span>
  </button>`;
}

export function renderFusionPanel(state, ui) {
  const pv = fusionPreview(state, ui);
  const A = pv.A, B = pv.B, R = pv.result;
  const discovered = FUSIONS.filter(f => state.owned[f.id]).length;
  const canFuse = !!(R && !pv.already && A && B);
  let resultHtml;
  if (R) {
    const ti = elementTierInfo(R);
    const status = pv.already
      ? `<span class="badge on big">${icon('check', 14)} Ya lo posees</span>`
      : `<span class="badge fuse big">${icon('fusion', 14)} ${ui.lastFused === R.id ? '¡Fusión completada!' : 'Listo para fusionar'}</span>`;
    resultHtml = `<div class="fusion-result-card ${ui.lastFused === R.id ? 'just-fused' : ''}" style="--c1:${R.c1};--c2:${R.c2}">
      ${sigilElement(R, 74)}
      <div class="fr-main">
        <div class="kicker">${esc(ti.name)}</div>
        <h3>${esc(R.name)}</h3>
        <p>${esc(R.lore || '')}</p>
        <div class="detail-stats"><span class="chip">Vida <b>+${R.stats.hp}</b></span><span class="chip">Poder <b>+${R.stats.power}</b></span><span class="chip">Tema <b>${esc(R.primaryTheme || themeDisplayName(R.themeKey))}</b></span></div>
        ${status}
      </div>
    </div>`;
  } else {
    resultHtml = `<div class="fusion-result-empty">
      <span class="fr-orb">${icon('fusion', 38)}</span>
      <b>Resultado desconocido</b>
      <small>${esc(pv.reason || 'La combinación aún no tiene forma.')}</small>
    </div>`;
  }
  const hints = fusionHints(state, 8);
  const hintsHtml = hints.length
    ? `<div class="hint-list">${hints.map(h => `<button class="hint-row" data-action="fusion-hint" data-a="${h.a.id}" data-b="${h.b.id}" style="--c1:${h.a.c1};--c2:${h.b.c2}">
        ${sigilElement(h.a, 28)}<span>${esc(h.a.name)}</span><i>+</i>${sigilElement(h.b, 28)}<span>${esc(h.b.name)}</span><i class="arrow">${icon('arrow', 13)}</i><span class="hint-res">${esc(h.result.name)}</span>
      </button>`).join('')}</div>`
    : `<p class="note">${icon('info', 14)} No hay combinaciones nuevas entre tus elementos actuales. Consigue más en The Avther.</p>`;

  return `${panelOpen('Laboratorio de fusión', 'The Alquinst')}
    <p class="panel-sub">Combina dos elementos de tu colección para crear uno nuevo. <b>Los dos padres se conservan</b>: nunca pierdes nada.</p>
    <div class="fusion-progress"><span>${icon('fusion', 15)} Recetas descubiertas</span><div class="bar thin"><i style="width:${discovered / FUSIONS.length * 100}%"></i></div><b>${discovered} / ${FUSIONS.length}</b></div>
    </div>
    <div class="panel-body" id="panel-body">
      <div class="fusion-lab">
        <div class="fusion-equation">
          ${fusionSlot(A, 'Padre A', 'a')}
          <span class="fusion-op">+</span>
          ${fusionSlot(B, 'Padre B', 'b')}
          <span class="fusion-op">=</span>
          <div class="fusion-result">${resultHtml}</div>
        </div>
        <div class="fusion-controls">
          <button class="btn btn-primary btn-lg" data-action="fusion-do" ${canFuse ? '' : 'disabled'}>${icon('fusion', 19)} Fusionar elementos</button>
          <button class="btn btn-ghost" data-action="fusion-clear">${icon('close', 15)} Limpiar</button>
        </div>
        ${pv.reason && R === null ? `<p class="fusion-msg">${esc(pv.reason)}</p>` : ''}
      </div>
      <h3 class="sec-title">${icon('spark', 16)} Combinaciones posibles <span>toca una para probarla</span></h3>
      ${hintsHtml}
    </div>
    ${panelClose()}`;
}

// ===========================================================================
// ENTRENAMIENTO
// ===========================================================================
export function trainingRows(state) {
  const infoV = TRAINING_INFO.vitality, infoP = TRAINING_INFO.power;
  const tv = state.training?.vitality || 0, tp = state.training?.power || 0;
  const costV = trainingCost('vitality', tv), costP = trainingCost('power', tp);
  const pips = (n, max) => `<div class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
  const body = `
    <div class="train-overview">
      <div class="train-stat"><span>Vida máxima</span><b>${fmt(getPlayerStats(state).maxHp)}</b></div>
      <div class="train-stat"><span>Poder</span><b>${fmt(getPlayerStats(state).power)}</b></div>
      <div class="train-stat"><span>Nivel</span><b>${state.level}</b><small>${fmt(state.essence)} esencias</small></div>
    </div>
    <div class="train-grid">
      <article class="train-card">
        <div class="train-head"><span class="train-ico" style="--c:#ff6a7a">${icon('heart', 22)}</span><div><h3>Vitalidad</h3><small>${infoV.desc}</small></div><b class="train-lv">${tv}<em>/${infoV.max}</em></b></div>
        ${pips(tv, infoV.max)}
        <div class="train-foot"><span class="price">${essenceIcon(15)} ${tv >= infoV.max ? 'Nivel máximo' : fmt(costV)}</span><button class="btn btn-primary btn-sm" data-action="train" data-kind="vitality" ${tv >= infoV.max ? 'disabled' : ''}>${tv >= infoV.max ? 'Completo' : 'Entrenar'}</button></div>
      </article>
      <article class="train-card">
        <div class="train-head"><span class="train-ico" style="--c:#ffb347">${icon('sword', 22)}</span><div><h3>Poder</h3><small>${infoP.desc}</small></div><b class="train-lv">${tp}<em>/${infoP.max}</em></b></div>
        ${pips(tp, infoP.max)}
        <div class="train-foot"><span class="price">${essenceIcon(15)} ${tp >= infoP.max ? 'Nivel máximo' : fmt(costP)}</span><button class="btn btn-primary btn-sm" data-action="train" data-kind="power" ${tp >= infoP.max ? 'disabled' : ''}>${tp >= infoP.max ? 'Completo' : 'Entrenar'}</button></div>
      </article>
    </div>`;
  return body;
}

export function renderTrainingPanel(state, ui) {
  const el = ELEMENT_MAP[state.elementId] || ELEMENT_MAP.fuego;
  const info = TRAINING_INFO;
  const techRows = [3, 4, 5].map((slot, i) => {
    const sk = el.attacks?.[slot];
    if (!sk) return '';
    const unlocked = isSkillUnlocked(state, el.id, slot);
    const levelOk = state.level >= sk.unlockLevel;
    let action;
    if (unlocked) action = `<span class="badge on">${icon('check', 13)} Desbloqueado</span>`;
    else if (!levelOk) action = `<span class="badge off">${icon('lock', 13)} Nivel ${sk.unlockLevel}</span>`;
    else action = `<button class="btn btn-primary btn-sm" data-action="learn-skill" data-slot="${slot}">Aprender · ${essenceIcon(13)} ${fmt(sk.unlockCost)}</button>`;
    return `<li class="learn-row ${unlocked ? 'on' : 'off'}">
      <span class="atk-slot">${ROMAN[slot]}</span>
      <div class="learn-info"><b>${esc(sk.name)}</b><small>${esc(sk.label)} · ×${sk.mult} · recarga ${sk.cooldown}s</small></div>
      ${action}
    </li>`;
  }).join('');

  const heal = el.healing;
  const healOn = heal && isHealUnlocked(state, el.id);
  let healAction;
  if (!heal) healAction = `<span class="badge off">${icon('close', 13)} Sin curación</span>`;
  else if (healOn) healAction = `<span class="badge on">${icon('check', 13)} Aprendido</span>`;
  else if (state.level < heal.unlockLevel) healAction = `<span class="badge off">${icon('lock', 13)} Nivel ${heal.unlockLevel}</span>`;
  else healAction = `<button class="btn btn-primary btn-sm" data-action="learn-heal">Aprender · ${essenceIcon(13)} ${fmt(heal.unlockCost)}</button>`;

  return `${panelOpen('Fortalece tu vínculo', 'Entrenamiento')}
    <p class="panel-sub">Mejora tus atributos base y aprende las técnicas secretas y la curación de tu <b>elemento equipado</b>. Cambia de elemento en el Codex para entrenar otros.</p>
    </div>
    <div class="panel-body" id="panel-body">
      <div class="active-el-bar" style="--c1:${el.c1};--c2:${el.c2}">
        ${sigilElement(el, 40)}<div><small>Elemento equipado</small><b>${esc(el.name)}</b></div>
        <button class="btn btn-ghost btn-sm" data-action="goto" data-to="codex">${icon('codex', 14)} Cambiar en Codex</button>
      </div>
      ${trainingRows(state)}
      <h3 class="sec-title">${icon('spark', 16)} Técnica secreta <span>ataques IV, V y VI de ${esc(el.name)}</span></h3>
      <ul class="learn-list">${techRows}</ul>
      <h3 class="sec-title">${icon('heal', 16)} Hechizo de curación</h3>
      <div class="learn-heal ${heal ? '' : 'none'}">
        <span class="train-ico" style="--c:#6fe6a0">${icon('heal', 20)}</span>
        <div class="learn-info">
          <b>${heal ? esc(heal.name) : 'Este elemento no posee curación'}</b>
          <small>${heal ? `Restaura ${Math.round(heal.percent * 100)}% de tu vida máxima · recarga ${heal.cooldown}s · se aprende en el nivel ${heal.unlockLevel} por ${heal.unlockCost} esencias.` : 'Los elementos curativos son Agua, Planta, Luz, Vida, Hada Bicho, Magia, Equilibrio y Creación. Prueba con uno de ellos.'}</small>
        </div>
        ${healAction}
      </div>
      <p class="note">${icon('info', 14)} Las técnicas y la curación se aprenden por elemento: cada elemento tiene sus propios ataques IV–VI y su propio hechizo.</p>
    </div>
    ${panelClose()}`;
}

// ===========================================================================
// BATTLEGROUNDS
// ===========================================================================
export function bossRewardChips(boss) {
  const r = boss.reward;
  return `<span class="reward">${essenceIcon(14)} +${fmt(r.essence)}</span>${r.gems ? `<span class="reward gem">${gemIcon(14)} +${fmt(r.gems)}</span>` : ''}<span class="reward xp">${icon('spark', 13)} +${fmt(r.xp)} XP</span>`;
}

export function bossCard(boss, state, opts = {}) {
  const rar = RARITIES[boss.rarity];
  const beaten = state.bossDefeated?.[boss.id] || 0;
  const kit = (boss.kit || []).map(k => `<span class="kit-tag" title="${esc(boss.attacks?.[k] || '')}">${esc(boss.attacks?.[k] || k)}</span>`).join('');
  return `<article class="boss-card" style="--rc:${rar.color};--c1:${boss.palette[0]};--c2:${boss.palette[1]}">
    <div class="boss-card-top">
      <div class="boss-index">${String(boss.index).padStart(2, '0')}<small>/25</small></div>
      <div class="boss-name"><h3>${esc(boss.name)}</h3><em>${esc(boss.cardTitle)}</em></div>
      <span class="rarity-badge" style="--rc:${rar.color}">${esc(rar.name)}</span>
    </div>
    <p class="boss-lore">${esc(boss.lore)}</p>
    <div class="boss-stats">
      <div><span>Vida</span><b>${fmt(boss.hp)}</b></div>
      <div><span>Daño</span><b>${fmt(boss.damage)}</b></div>
      <div><span>Nivel</span><b>${boss.level}</b></div>
      <div><span>Derrotas</span><b>${beaten}</b></div>
    </div>
    <div class="boss-kit">${kit}</div>
    <div class="boss-rewards"><span class="sec-mini">Recompensas</span>${bossRewardChips(boss)}<span class="reward trophy">${icon('trophy', 13)} ${esc(boss.trophy.name)}</span></div>
    <div class="boss-actions">
      <button class="btn btn-primary btn-lg" data-action="bg-fight" data-id="${boss.id}">${icon('sword', 18)} Desafiar a ${esc(boss.name)}</button>
      ${opts.fromRoll ? `<button class="btn btn-ghost" data-action="bg-roll">${icon('dice', 16)} Volver a invocar</button>` : `<span class="boss-hint">${opts.hint || 'Combate en tiempo real'}</span>`}
    </div>
  </article>`;
}

export function renderBattlegroundsPanel(state, ui, boss) {
  const tab = ui.bgTab || 'summon';
  const beatenTotal = Object.values(state.bossDefeated || {}).filter(n => n > 0).length;
  const tabs = tabsRow([['summon', 'Invocar'], ['list', 'Desafiar']], tab, 'bg-tab');
  let body = '';
  if (tab === 'summon') {
    const rarRows = Object.values(RARITIES).sort((a, b) => a.order - b.order).map(r => {
      const list = BOSSES.filter(b => b.rarity === r.id);
      return `<div class="odds-row" style="--rc:${r.color}"><span class="rarity-dot"></span><b>${esc(r.name)}</b><small>${list.length} jefes · ${r.rate}% cada uno</small><em>${(list.length * r.rate).toFixed(1)}%</em></div>`;
    }).join('');
    body = `
      ${ui.bgRolling && !boss ? `<div class="roll-overlay"><span class="roll-orb">${icon('dice', 30)}</span><b id="roll-name">Invocando…</b><small>El destino elige entre 25 jefes</small></div>` : boss ? bossCard(boss, state, { fromRoll: true }) : `<div class="boss-empty">
        <span class="empty-orb">${icon('portal', 44)}</span>
        <h3>El coliseo aguarda</h3>
        <p>Invoca un campeón al azar o elige a quién desafiar. Cada jefe tiene un modelo, un kit de ataques y recompensas propias.</p>
        <button class="btn btn-primary btn-lg" data-action="bg-roll" id="bg-roll-btn">${icon('dice', 20)} Invocar campeón al azar</button>
      </div>`}
      <div class="odds-card">
        <div class="sec-mini">Probabilidades de invocación</div>
        ${rarRows}
        <p class="note">${icon('info', 13)} <span>AEA y ONO son trascendentales: cada uno aparece con un <b>0.1%</b> de probabilidad. La rareza define el aspecto, la dificultad y las gemas que otorga.</span></p>
      </div>`;
  } else {
    const rows = BOSSES.map(b => {
      const rar = RARITIES[b.rarity];
      const beaten = state.bossDefeated?.[b.id] || 0;
      return `<button class="boss-row ${boss && boss.id === b.id ? 'active' : ''}" data-action="bg-pick" data-id="${b.id}" style="--rc:${rar.color}">
        <span class="br-idx">${String(b.index).padStart(2, '0')}</span>
        <span class="rarity-dot"></span>
        <span class="br-main"><b>${esc(b.name)}</b><small>${esc(b.cardTitle)}</small></span>
        <span class="br-meta"><em>Nv ${b.level}</em>${beaten ? `<i>${icon('trophy', 11)} ${beaten}</i>` : `<i>${esc(rar.name)}</i>`}</span>
      </button>`;
    }).join('');
    body = `
      ${boss ? bossCard(boss, state, { hint: 'Jefe seleccionado' }) : `<div class="boss-empty small"><span class="empty-orb">${icon('sword', 34)}</span><h3>Elige a tu rival</h3><p>Los 25 jefes del coliseo, ordenados por rareza. Toca uno para ver su ficha completa y desafiarlo.</p></div>`}
      <h3 class="sec-title">${icon('battlegrounds', 16)} Catálogo de jefes <span>${beatenTotal}/25 derrotados</span></h3>
      <div class="boss-list">${rows}</div>`;
  }
  return `${panelOpen('Coliseo de los 25', 'Battlegrounds')}
    <p class="panel-sub">Enfréntate a jefes únicos en combates en tiempo real. Los primeros 11 otorgan esencias; desde el jefe 12 también otorgan gemas.</p>
    ${tabs}
    </div>
    <div class="panel-body" id="panel-body">${body}</div>
    ${panelClose()}`;
}

// ===========================================================================
// MODAL: selector de elemento para fusión
// ===========================================================================
export function renderPickerModal(state, ui) {
  const owned = ownedList(state);
  const items = owned.map(el => {
    const ti = elementTierInfo(el);
    return `<button class="pick-item" data-action="picker-pick" data-id="${el.id}" data-filter-item data-name="${esc(norm(el.name))} ${esc(norm(ti.name))}" style="--c1:${el.c1};--c2:${el.c2}">
      ${sigilElement(el, 36)}<span><b>${esc(el.name)}</b><small>${esc(ti.name)}</small></span>
    </button>`;
  }).join('');
  return `<div class="modal-backdrop" data-action="modal-backdrop">
    <div class="modal glass picker-modal pe" role="dialog" aria-modal="true" aria-label="Elegir elemento">
      <div class="modal-head">
        <div><div class="kicker">The Alquinst</div><h3>Elige el ${ui.pickerSlot === 'a' ? 'Padre A' : 'Padre B'}</h3></div>
        <button class="icon-btn" data-action="modal-close" aria-label="Cerrar">${icon('close', 18)}</button>
      </div>
      <div class="search-box">${icon('search', 16)}<input type="search" id="picker-search" placeholder="Buscar en tu colección…" autocomplete="off" /></div>
      <div class="pick-grid" id="pick-grid">${items || '<p class="empty-txt">No posees elementos.</p>'}</div>
    </div>
  </div>`;
}
