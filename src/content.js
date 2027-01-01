// ---------------------------------------------------------------------------
// ELEMENTAL REALM — Contenido de juego: aventura, jefes, entrenamiento.
// ---------------------------------------------------------------------------
import { ELEMENT_MAP } from './data.js';

export const SAVE_KEY = 'elemental-realm-save-v1';
export const SAVE_VERSION = 2;

// ---------------------------------------------------------------------------
// Progresión
// ---------------------------------------------------------------------------
export function xpNeeded(level) {
  return Math.floor(30 * Math.pow(level, 1.65));
}

export function getPlayerStats(state) {
  const el = ELEMENT_MAP[state.elementId] || ELEMENT_MAP.fuego;
  const lvl = state.level || 1;
  const t = state.training || { vitality: 0, power: 0 };
  const maxHp = 120 + (lvl - 1) * 20 + (t.vitality || 0) * 22 + (el.stats?.hp || 0);
  const power = 16 + (lvl - 1) * 3 + (t.power || 0) * 4 + (el.stats?.power || 0);
  return { maxHp, power, element: el };
}

export function unlockedAttackCount(state, elementId = state.elementId) {
  const arr = state.skills?.[elementId];
  if (arr) return 3 + arr.filter(Boolean).length;
  return 3;
}

export function isSkillUnlocked(state, elementId, slot) {
  if (slot < 3) return true;
  return Boolean(state.skills?.[elementId]?.[slot - 3]);
}

export function isHealUnlocked(state, elementId = state.elementId) {
  return Boolean(state.heals?.[elementId]);
}

// ---------------------------------------------------------------------------
// Bosque Eutanio — 15 niveles del modo aventura
// ---------------------------------------------------------------------------
export const ADVENTURE_POSITIONS = [
  [-8.4, 4.2], [-6.0, 2.2], [-4.4, 4.6], [-2.2, 2.0], [0.0, 3.8],
  [2.2, 1.4], [4.2, 3.4], [6.4, 1.2], [7.8, -1.4], [5.4, -2.8],
  [3.0, -1.0], [0.4, -2.8], [-2.2, -1.0], [-4.8, -2.6], [-1.6, -5.4],
];

const DEADPIS_HP = [135, 160, 190, 220, 255];
const DEADPIS_DMG = [7, 8.5, 10, 11.5, 13];
const DEADTOUCHERS_HP = [470, 530, 600, 675, 760];
const DEADTOUCHERS_DMG = [15, 17, 19, 21, 23];
const DELPIDOS_HP = [1020, 1150, 1300, 1460];
const DELPIDOS_DMG = [25, 28, 31, 34];
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

const LEVEL_SPECS = [
  ...DEADPIS_HP.map((hp, i) => ({
    kind: 'deadpis', variant: i, hp, damage: DEADPIS_DMG[i], speed: 2.55 + i * 0.08,
    rewards: { essence: 20, xp: 5 }, firstXp: 15, trophy: 'brote_deadpis',
    title: 'Deadpis', epithet: ['Brote Espinoso', 'Colmillo Verde', 'Lomo de Musgo', 'Zarza Voraz', 'Anciano del Seto'][i],
    lore: 'Pequeños depredadores del sotobosque. No parecen peligrosos hasta que el primero de ellos te muerde la bota.',
  })),
  ...DEADTOUCHERS_HP.map((hp, i) => ({
    kind: 'deadtouchers', variant: i, hp, damage: DEADTOUCHERS_DMG[i], speed: 2.35 + i * 0.06,
    rewards: { essence: 30, xp: 10 }, firstXp: 25, trophy: 'tocado_deadtouchers',
    title: 'Deadtouchers', epithet: ['El que Toca las Raíces', 'Dedo de Ceniza', 'Cuervo de Espinas', 'Velador del Pantano', 'Tocador de Almas'][i],
    lore: 'Espectros de rama retorcida que tocan lo vivo y lo marchitan. Su mirada verde es lo último que ven muchos exploradores.',
  })),
  ...DELPIDOS_HP.map((hp, i) => ({
    kind: 'delpidos', variant: i, hp, damage: DELPIDOS_DMG[i], speed: 2.45 + i * 0.05,
    rewards: { essence: 35, gems: 1, either: true, xp: 20 }, firstXp: 40, trophy: 'elitro_delpidos',
    title: 'Delpidos', epithet: ['Guardián de Élitros', 'Hoz de Esmeralda', 'Príncipe Escarabajo', 'Verdugo del Claro'][i],
    lore: 'Caballeros insecto de caparazón blindado. Blanden hoces de quitina y no conocen la rendición.',
  })),
  {
    kind: 'regilous', variant: 0, hp: 2500, damage: 31, speed: 2.25,
    rewards: { essence: 50, gems: 3, xp: 60 }, firstXp: 120, trophy: 'petalo_cromoplante',
    title: 'Regilous Mantis Cromoplante', epithet: 'Deidad del Bosque Eutanio',
    lore: 'La mantis religiosa que devora la luz del claro y la devuelve convertida en cromo y espinas. Es el corazón palpitante del Bosque Eutanio.',
  },
];

export const ADVENTURE_LEVELS = LEVEL_SPECS.map((s, i) => ({
  ...s,
  id: i + 1,
  number: i + 1,
  elementId: 'planta',
  position: ADVENTURE_POSITIONS[i],
  modelScale: s.kind === 'deadpis' ? 1.0 : s.kind === 'deadtouchers' ? 1.0 : s.kind === 'delpidos' ? 0.92 : 0.58,
  label: `${s.kind === 'deadpis' ? 'Deadpis' : s.kind === 'deadtouchers' ? 'Deadtouchers' : s.kind === 'delpidos' ? 'Delpidos' : 'Regilous Mantis Cromoplante'} ${s.kind === 'regilous' ? '' : ROMAN[s.variant]}`.trim(),
  isBoss: s.kind === 'regilous',
  kit: s.kind === 'deadpis' ? ['slam'] : s.kind === 'deadtouchers' ? ['slam', 'volley'] : s.kind === 'delpidos' ? ['slam', 'charge', 'volley'] : ['slam', 'charge', 'volley', 'spiral', 'rain'],
  attackDelay: s.kind === 'deadpis' ? 1.9 : s.kind === 'deadtouchers' ? 1.75 : s.kind === 'delpidos' ? 1.65 : 1.5,
}));

export const ADVENTURE_GROUP_INFO = {
  deadpis: { name: 'Deadpis', color: '#a8e063', levels: '1 – 5', desc: 'Monstruos pequeños. Cada nivel es un poco más difícil que el anterior.' },
  deadtouchers: { name: 'Deadtouchers', color: '#b58cff', levels: '6 – 10', desc: 'Monstruos mucho más difíciles. Ya no basta con atacar sin pensar.' },
  delpidos: { name: 'Delpidos', color: '#4dd6c8', levels: '11 – 14', desc: 'Guerreros insecto muy fuertes. Recompensan con 35 esencias o 1 gema.' },
  regilous: { name: 'Regilous Mantis Cromoplante', color: '#ff8fe1', levels: '15', desc: 'Jefe final del Bosque Eutanio. 50 esencias y 3 gemas.' },
};

// ---------------------------------------------------------------------------
// Battlegrounds — 25 jefes
// ---------------------------------------------------------------------------
export const RARITIES = {
  comun: { id: 'comun', name: 'Común', color: '#9fb7cc', rate: 5.0, order: 0, desc: 'Aparece con frecuencia. Recompensa esencias.' },
  raro: { id: 'raro', name: 'Raro', color: '#57c7ff', rate: 3.5, order: 1, desc: 'Más difícil. Desde aquí los jefes también otorgan gemas.' },
  epico: { id: 'epico', name: 'Épico', color: '#c58cff', rate: 4.2, order: 2, desc: 'Encuentros feroces con muchas gemas en juego.' },
  trascendental: { id: 'trascendental', name: 'Trascendental', color: '#ffd76a', rate: 0.1, order: 3, desc: '0.1 % de aparición. Solo los héroes más fuertes deberían desafiarlos.' },
};

const BOSS_SEED = [
  // id, name, foe, elementId, rarity, cardTitle, lore, palette [c1, c2, c3], scale, kit
  ['farmania', 'Farmania', 'fuego', 'fuego', 'comun', 'Espantapájaros en Llamas',
    'Un espantapájaros que se cansó de espantar cuervos y decidió cosechar aventureros. Su cabeza de calabaza arde desde hace trescientos años.',
    ['#ff6a2b', '#ffd15c', '#5a1a0a'], 1.0, ['slam', 'charge']],
  ['anom', 'Anom', 'agua', 'agua', 'comun', 'Leviatán de Marea Dulce',
    'Una serpiente de agua tan antigua que los ríos cambiaron de cauce para no despertarla. Dicen que su código es el más elegante de todos los hunts.',
    ['#1f8fff', '#a9f0ff', '#0a2a66'], 1.05, ['volley', 'rain']],
  ['plentia', 'Plentia', 'planta', 'planta', 'comun', 'Reina de la Trampa de Venus',
    'Su sonrisa es una trampa floral y su perfume, un somnífero. Plentia devora todo lo que se acerca demasiado al claro.',
    ['#2ed16b', '#e7ff7a', '#123d22'], 1.05, ['slam', 'rain']],
  ['hank', 'Hank', 'tierra', 'tierra', 'comun', 'Coloso de las Canteras',
    'Un gigante de piedra con más terquedad que masa. Hank no persigue: espera a que te acerques y entonces cae como una montaña.',
    ['#b47b45', '#ffd27f', '#3a2412'], 1.12, ['slam', 'charge', 'rain']],
  ['sadi_ana', 'Sadi Ana', 'tierra', 'tierra', 'comun', 'Emperatriz Escorpión de la Duna',
    'La arena se arrodilla a su paso. Sadi Ana envenena con cada aguijonazo y baila entre las dunas como una reina caprichosa.',
    ['#e0a33e', '#ffe1a0', '#4d2a16'], 1.02, ['charge', 'volley', 'rain']],
  ['yun', 'Yun', 'energía', 'tecnologia', 'comun', 'Corazón de Tormenta Estática',
    'Un núcleo de energía pura que flota entre anillos de relámpagos. Yun no ataca por maldad: simplemente no sabe contener su voltaje.',
    ['#33e6ff', '#fff36b', '#0b1b4d'], 1.02, ['volley', 'spiral', 'charge']],
  ['olight', 'Olight', 'luz', 'luz', 'comun', 'Paladín del Alba Eterna',
    'Un caballero de luz que nunca ha conocido la noche. Su lanza es un amanecer afilado y su fe, una hoguera que no admite sombras.',
    ['#ffd166', '#fffbe0', '#8a5a12'], 1.04, ['slam', 'charge', 'rain']],
  ['darkor', 'Darkor', 'oscuridad', 'oscuridad', 'comun', 'Caballero del Velo Negro',
    'Donde Darkor planta su espada, la hierba olvida crecer. Dos hojas gemelas de vacío cuelgan de sus manos y una corona de cuernos corona su yelmo.',
    ['#6d3cff', '#e05bff', '#160a2e'], 1.08, ['charge', 'volley', 'spiral']],
  ['malfamia', 'Malfamia', 'suerte', 'caos', 'comun', 'Bufón de la Fortuna Rota',
    'Un jugador que apostó su alma y perdió varias veces. Ahora reparte cartas marcadas y dados de hueso entre quienes osan desafiarlo.',
    ['#4fe08a', '#ffd166', '#4a143f'], 1.0, ['volley', 'rain', 'spiral']],
  ['uku', 'Uku', 'espíritu', 'muerte', 'comun', 'Tótem de los Antepasados',
    'Un tótem tribal poseído por los susurros de una tribu entera. Uku golpea con lanzas fantasma y tambores que detienen el corazón.',
    ['#8f6bff', '#5fffe0', '#1c1233'], 1.05, ['slam', 'rain', 'volley']],
  ['koilichi', 'Koilichi', 'arcoíris', 'luz', 'comun', 'Serpiente Prisma del Cielo',
    'Sus escamas descomponen la luz en siete colores y sus alas abanico pintan el cielo. Koilichi es vanidosa, veloz y absolutamente letal.',
    ['#ff5fa2', '#5fe8ff', '#ffe66b'], 1.04, ['spiral', 'volley', 'charge']],
  // Desde aquí: recompensas con gemas
  ['estomgher', 'Estomgher', 'fuerza', 'fuerza', 'raro', 'Puño de la Montaña Negra',
    'Un ogro de músculos imposibles que entrena golpeando acantilados. Sus guanteletes pesan más que un carro y su paciencia dura menos que un parpadeo.',
    ['#ff4747', '#ffb347', '#2e0c0c'], 1.14, ['charge', 'slam', 'rain']],
  ['polmi', 'Polmi', 'metal', 'metal', 'raro', 'Autómata Magnético',
    'Un caballero autómata construido con herraduras gigantes, yunques y chatarra encantada. Atrae espadas y desgracias con la misma facilidad.',
    ['#8fa9c2', '#d9f2ff', '#ffd166'], 1.06, ['slam', 'volley', 'charge']],
  ['gear_t999', 'Gear T-999', 'tecnología', 'tecnologia', 'raro', 'Máquina de Guerra Escorpión',
    'El modelo 999 de una fábrica que ya no existe. Sus pinzas son cañones, su cola un láser y su único propósito, borrar tu nombre del registro.',
    ['#23d5ff', '#ff8a3d', '#1b2440'], 1.08, ['volley', 'spiral', 'charge']],
  ['maki', 'Maki', 'gravedad', 'gravedad', 'raro', 'Monje del Horizonte de Sucesos',
    'Un monje cósmico que medita rodeado de planetas en miniatura. Cada vez que abre los ojos, la gravedad de la arena recuerda quién manda.',
    ['#7a5cff', '#55e0ff', '#1a1040'], 1.04, ['rain', 'slam', 'spiral']],
  ['amamana', 'Amamana', 'ilusión', 'ilusion', 'raro', 'Tejedora de Espejismos',
    'Tiene tantas máscaras que ya nadie recuerda su rostro verdadero. Sus manos dibujan espejismos que atacan por su cuenta.',
    ['#ff5fd2', '#7af7ff', '#3b1554'], 1.0, ['volley', 'rain', 'spiral']],
  ['monculian', 'Monculian', 'pesadilla', 'pesadilla', 'raro', 'Corcel de las Pesadillas',
    'Un centauro nacido de un sueño febril: torso de sombra, cabeza de caballo sin ojos y brazos demasiado largos. Galopa dentro de tu mente.',
    ['#5d2a8a', '#ff3d8a', '#10061f'], 1.1, ['charge', 'slam', 'rain']],
  ['solnol', 'Solnol', 'eclipse', 'oscuridad', 'raro', 'Devorador de Eclipses',
    'Un disco negro rodeado por una corona solar enfermiza. Solnol se alimenta de la luz de los soles y de la esperanza de los aventureros.',
    ['#ff7a2f', '#7a3cff', '#0c0714'], 1.1, ['spiral', 'rain', 'volley']],
  ['akanidabi', 'Akanidabi', 'tiempo', 'tiempo', 'raro', 'Búho del Reloj Eterno',
    'Un búho mecánico con engranajes de relojería en el pecho y un péndulo por corazón. Akanidabi ya ha visto cómo termina esta pelea.',
    ['#e8b04b', '#fff2b0', '#3a2a12'], 1.02, ['volley', 'rain', 'charge']],
  // Épicos
  ['posteaspo', 'Posteaspo', 'espacio', 'espacio', 'epico', 'Ballena del Vacío',
    'Una ballena cósmica que nada entre constelaciones y se traga lunas enteras. Su canto abre portales; su cola, horizontes.',
    ['#3557ff', '#ff6fe0', '#060a2c'], 1.2, ['rain', 'spiral', 'charge', 'volley']],
  ['hexider', 'Hexider', 'magia', 'magia', 'epico', 'Archimaga de las Siete Tormentas',
    'Una hechicera que cambió su nombre por el de su grimorio más peligroso. Hexider lanza conjuros prohibidos con una sonrisa tranquila.',
    ['#a55cff', '#72ff9c', '#1c0d38'], 1.06, ['volley', 'rain', 'spiral', 'slam']],
  ['maik_podion', 'Maik y Podion', 'hada', 'hada_bicho', 'epico', 'Gemelos del Polen y el Aguijón',
    'Dos hadas inseparables: Maik, dulce y luminosa; Podion, impaciente y venenoso. Juntos son una danza; separados, una pesadilla.',
    ['#ff72c8', '#a6ff6b', '#452061'], 1.05, ['spiral', 'volley', 'rain', 'charge']],
  ['tindicter', 'Tindicter', 'bicho', 'hada_bicho', 'epico', 'Escarabajo Astral de Diez Cuernos',
    'Un insecto colosal con caparazón de cristal y mandíbulas capaces de partir un yunque. Tindicter no vuela: se abalanza.',
    ['#62e05a', '#c6ff5c', '#1b3320'], 1.15, ['charge', 'slam', 'volley', 'spiral']],
  // Trascendentales (0.1 % cada uno)
  ['aea', 'AEA', 'creación', 'creacion', 'trascendental', 'El Arquitecto del Primer Día',
    'AEA no fue creado: siempre fue. Un ser geométrico de luz y oro que dibuja mundos con las manos. Su aparición es un acontecimiento que ocurre una vez cada mil eras.',
    ['#ffe58a', '#ffffff', '#7ad7ff'], 1.18, ['rain', 'spiral', 'volley', 'beam', 'slam']],
  ['ono', 'ONO', 'destrucción', 'destruccion', 'trascendental', 'El Último Día Hecho Carne',
    'ONO es la página final de todos los libros. No odia, no disfruta: solo cierra. Dicen que si lo derrotas, el universo respira un poco más.',
    ['#ff3030', '#ff9a3d', '#1a0202'], 1.22, ['charge', 'slam', 'spiral', 'rain', 'beam']],
];

const BOSS_REWARDS = [
  // esencia, gemas, xp
  [25, 0, 8], [28, 0, 9], [30, 0, 10], [34, 0, 11], [36, 0, 11],
  [40, 0, 12], [42, 0, 13], [46, 0, 14], [50, 0, 14], [52, 0, 15], [60, 0, 16],
  [70, 1, 20], [75, 1, 21], [80, 2, 22], [90, 2, 24], [96, 2, 25], [104, 3, 26], [110, 3, 28], [118, 3, 30],
  [130, 4, 34], [142, 4, 36], [154, 5, 38], [166, 5, 42],
  [500, 15, 100], [520, 15, 110],
];

function bossStats(i, rarity) {
  if (rarity === 'comun') return { hp: 240 + i * 38 + Math.floor(i * i * 1.3), damage: 10 + i * 1.45, level: 2 + Math.floor(i * 0.55) };
  if (rarity === 'raro') return { hp: 720 + (i - 11) * 88, damage: 18 + (i - 11) * 1.65, level: 6 + Math.floor((i - 11) * 0.8) };
  if (rarity === 'epico') return { hp: 1560 + (i - 20) * 170, damage: 32 + (i - 20) * 2.0, level: 11 + (i - 20) };
  return { hp: i === 23 ? 3800 : 4100, damage: i === 23 ? 46 : 49, level: 20 };
}

export const BOSSES = BOSS_SEED.map((row, i) => {
  const [id, name, foe, elementId, rarity, cardTitle, lore, palette, scale, kit] = row;
  const st = bossStats(i, rarity);
  const [essence, gems, xp] = BOSS_REWARDS[i];
  return {
    id, index: i + 1, name, foe, elementId, rarity, cardTitle, lore, palette, scale, kit, ...st,
    rate: RARITIES[rarity].rate,
    reward: { essence, gems, xp },
    trophy: {
      id: `reliquia_${id}`,
      name: `Reliquia de ${name}`,
      desc: `Trofeo arrancado al derrotar a ${name}. Brilla con la esencia de ${foe}.`,
    },
    attacks: {
      slam: `${name} desata un golpe sísmico.`,
      charge: `${name} se lanza en una embestida imparable.`,
      volley: `${name} dispara proyectiles de ${foe}.`,
      rain: `${name} invoca una lluvia de ${foe} sobre la arena.`,
      spiral: `${name} desata un anillo de energía ${foe}.`,
      beam: `${name} barre la arena con un haz de ${foe}.`,
    },
  };
});

export const BOSS_MAP = Object.fromEntries(BOSSES.map(b => [b.id, b]));

export function rollRandomBoss(rng = Math.random) {
  // Ruleta ponderada: cada jefe tiene su propia probabilidad de aparición.
  const total = BOSSES.reduce((s, b) => s + b.rate, 0);
  let roll = rng() * total;
  for (const b of BOSSES) {
    roll -= b.rate;
    if (roll <= 0) return b;
  }
  return BOSSES[BOSSES.length - 1];
}

// ---------------------------------------------------------------------------
// Entrenamiento
// ---------------------------------------------------------------------------
export const TRAINING_INFO = {
  vitality: { id: 'vitality', name: 'Vitalidad', icon: 'heart', max: 10, baseCost: 30, stepCost: 15, perLevel: 22, desc: '+22 de Vida máxima por nivel de entrenamiento.' },
  power: { id: 'power', name: 'Poder', icon: 'sword', max: 10, baseCost: 35, stepCost: 18, perLevel: 4, desc: '+4 de Poder de ataque por nivel de entrenamiento.' },
  technique: { id: 'technique', name: 'Técnica secreta', icon: 'spark', costs: [60, 130, 240], levels: [2, 4, 6], desc: 'Desbloquea los ataques IV, V y VI del elemento equipado.' },
  healing: { id: 'healing', name: 'Hechizo de curación', icon: 'heal', cost: 80, level: 2, desc: 'Desbloquea el hechizo curativo del elemento equipado. No todos los elementos poseen uno.' },
};

export function trainingCost(kind, currentLevel) {
  const info = TRAINING_INFO[kind];
  return info.baseCost + info.stepCost * currentLevel;
}

// ---------------------------------------------------------------------------
// Inventario base
// ---------------------------------------------------------------------------
export const INVENTORY_BASE = [
  { id: 'mochila_viajero', name: 'Mochila del Viajero', qty: 1, type: 'reliquia', desc: 'Todo lo que necesitas para recorrer el Bosque Eutanio. Huele a hierba mojada y a aventura.' },
  { id: 'brujula_hoja', name: 'Brújula de Hoja', qty: 1, type: 'reliquia', desc: 'Una brújula tallada en madera viva. Siempre señala hacia donde late tu elemento.' },
];

export const MAP_TROPHIES = {
  brote_deadpis: { id: 'brote_deadpis', name: 'Brote de Deadpis', desc: 'Una pequeña zarza que aún se retuerce. La sueltas cada vez que ganas a un Deadpis.' },
  tocado_deadtouchers: { id: 'tocado_deadtouchers', name: 'Tocado de Deadtouchers', desc: 'Plumas de rama y cuentas de ámbar. Zumba bajito si lo acercas al oído.' },
  elitro_delpidos: { id: 'elitro_delpidos', name: 'Élitro de Delpidos', desc: 'Un élitro iridiscente de quitina. Sorprendentemente ligero y muy codiciado por los coleccionistas.' },
  petalo_cromoplante: { id: 'petalo_cromoplante', name: 'Pétalo de Cromoplante', desc: 'Un pétalo de metal vegetal que refleja todos los colores del Bosque Eutanio a la vez.' },
};

export function buildInitialState() {
  return {
    version: SAVE_VERSION,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    name: '',
    heroClass: 'guerrero',
    starterId: null,
    elementId: 'fuego',
    owned: {},
    skills: {},      // { [elementId]: [bool, bool, bool] } para slots 4-6
    heals: {},       // { [elementId]: true }
    essence: 50,
    gems: 0,
    level: 1,
    xp: 0,
    training: { vitality: 0, power: 0 },
    clearedLevels: [],
    levelRewards: {}, // nivel -> 'essence' | 'gems' | null (último resultado de Delpidos)
    bossDefeated: {}, // bossId -> veces derrotado
    bossRandomDefeated: 0,
    inventory: { mochila_viajero: 1, brujula_hoja: 1 },
    stats: { wins: 0, losses: 0, bossesWon: 0, essenceEarned: 0, gemsEarned: 0, fusionsMade: 0, purchases: 0, highestHit: 0, playSeconds: 0 },
    flags: { introSeen: false, tutorialMap: false },
    log: [],
  };
}

export const HERO_CLASSES = {
  guerrero: {
    id: 'guerrero', name: 'Guerrero', title: 'Juramentado del Alba',
    desc: 'Un espadachín de armadura pesada, hombros de titán y una hoja que ha jurado no envainar hasta recuperar el Bosque Eutanio.',
    traits: ['Gran espada', '+10% Vida', 'Guardia firme'],
  },
  guerrera: {
    id: 'guerrera', name: 'Guerrera', title: 'Hoja de la Marea',
    desc: 'Una guerrera ágil de capa larga y filo gemelo. Cambia la fuerza bruta por precisión, velocidad y un orbe elemental que nunca la abandona.',
    traits: ['Filo veloz', '+8% Poder', 'Orbe elemental'],
  },
};

export const STARTING_ELEMENTS = ['fuego', 'agua', 'planta'];

export const ELEMENT_STARTER_BLURB = {
  fuego: { tagline: 'Pasión que todo lo consume', color: '#ff7a3d' },
  agua: { tagline: 'Paciencia que todo lo erosiona', color: '#43b6ff' },
  planta: { tagline: 'Vida que todo lo reclama', color: '#62e67f' },
};
