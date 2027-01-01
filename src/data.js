// ---------------------------------------------------------------------------
// ELEMENTAL REALM — Catálogo de elementos, habilidades y fusiones
// 300 elementos únicos: 29 originales de la tienda + 271 fusiones encadenadas.
// Todo se genera de forma determinista para que cada partida comparta el mismo
// catálogo y cada fusión tenga una receta coherente y comprobable.
// ---------------------------------------------------------------------------

export const FUSION_COUNT = 271;

export const SHOP_TIERS = [
  { id: 'inicial', name: 'Iniciales', subtitle: 'El primer latido', color: '#a7e8d0', level: 1, cost: { essence: 100, gems: 0 }, desc: 'Los tres elementos que sostienen el mundo. Cualquiera puede comprarse en The Avther.' },
  { id: 'no_comun', name: 'No comunes', subtitle: 'Fuerzas del entorno', color: '#7fd6ff', level: 2, cost: { essence: 500, gems: 0 }, desc: 'Tierra, Aire e Hielo: la materia y el clima obedecen a quien alcanza el nivel 2.' },
  { id: 'raro', name: 'Raros', subtitle: 'Luz y sombra', color: '#b59bff', level: 3, cost: { essence: 800, gems: 0 }, desc: 'Oscuridad, Luz y Vida. Poderes profundos para guerreros de nivel 3.' },
  { id: 'epico', name: 'Épicos', subtitle: 'Leyes que rugen', color: '#ffb466', level: 4, cost: { essence: 1200, gems: 0 }, desc: 'Fuerza, Sonido y Muerte. Cada golpe reescribe el combate.' },
  { id: 'legendario', name: 'Legendarios', subtitle: 'Ecos del cosmos', color: '#ffdf7e', level: 5, cost: { essence: 1800, gems: 0 }, desc: 'Gravedad, Tiempo y Espacio. El tejido del universo en tus manos.' },
  { id: 'unico', name: 'Únicos', subtitle: 'Nueve reliquias', color: '#ff8fa9', level: 2, cost: { essence: 500, gems: 1 }, desc: '500 esencias + gemas según su orden (1 a 9). Requieren nivel 2.' },
  { id: 'magico', name: 'Mágicos', subtitle: 'Brujería y hadas', color: '#ff7ee6', level: 5, cost: { essence: 0, gems: 100 }, desc: 'Magia y Hada Bicho. Solo se compran con 100 gemas y nivel 5.' },
  { id: 'trascendental', name: 'Trascendentales', subtitle: 'Antes del alba', color: '#fff3b0', level: 6, cost: { essence: 2500, gems: 0 }, desc: 'Creación, Destrucción y Equilibrio. La cima de The Avther: nivel 6 y 2 500 esencias.' },
];

export const TIER_BY_ID = Object.fromEntries(SHOP_TIERS.map(t => [t.id, t]));

// ---------------------------------------------------------------------------
// Léxicos temáticos: alimentan nombres de ataques, curas y descripciones.
// ---------------------------------------------------------------------------
export const THEME_LEXICON = {
  Fuego: {
    key: 'fuego', nouns: ['Brasa', 'Llama', 'Volcán', 'Fulgor', 'Pira', 'Chispa', 'Erupción', 'Colmillo', 'Aliento', 'Corona'],
    adjs: ['Ígneo', 'Ardiente', 'Solar', 'Incandescente', 'Abrasador', 'Fulgurante', 'Calcinante', 'Férvido', 'Rojo', 'Cremante'],
    roots: ['Piro', 'fuego'], healChance: 0.18,
    flavor: 'El aire tiembla y las sombras retroceden.',
  },
  Agua: {
    key: 'agua', nouns: ['Marea', 'Ola', 'Torrente', 'Rocío', 'Abismo', 'Coral', 'Marea', 'Cascada', 'Torbellino', 'Lágrima'],
    adjs: ['Cristalino', 'Abisal', 'Fluido', 'Glacial', 'Sereno', 'Impetuoso', 'Profundo', 'Salino', 'Errante', 'Lunar'],
    roots: ['Hidro', 'mar'], healChance: 0.7,
    flavor: 'El agua recuerda todos los nombres que ha tocado.',
  },
  Planta: {
    key: 'planta', nouns: ['Raíz', 'Zarza', 'Pétalo', 'Espina', 'Savia', 'Brote', 'Enredadera', 'Semilla', 'Flor', 'Rama'],
    adjs: ['Silvestre', 'Ancestral', 'Florido', 'Espinoso', 'Verdoso', 'Salvaje', 'Feérico', 'Fotosintético', 'Húmedo', 'Vital'],
    roots: ['Fito', 'flora'], healChance: 0.72,
    flavor: 'Cada hoja es una promesa de vida que se niega a rendirse.',
  },
  Tierra: {
    key: 'tierra', nouns: ['Roca', 'Bólido', 'Grieta', 'Tótem', 'Arcilla', 'Cumbre', 'Cimiento', 'Terremoto', 'Mena', 'Polvo'],
    adjs: ['Telúrico', 'Pétreo', 'Sísmico', 'Árido', 'Férreo', 'Milenario', 'Compacto', 'Arcilloso', 'Profundo', 'Erosionado'],
    roots: ['Geo', 'tierra'], healChance: 0.32,
    flavor: 'La montaña no se apresura; aun así, todo lo alcanza.',
  },
  Aire: {
    key: 'aire', nouns: ['Viento', 'Ráfaga', 'Ciclón', 'Brisa', 'Torbellino', 'Ala', 'Susurro', 'Vendaval', 'Pluma', 'Corriente'],
    adjs: ['Eólico', 'Etéreo', 'Veloz', 'Cortante', 'Liviano', 'Inasible', 'Silbante', 'Celeste', 'Imparable', 'Sereno'],
    roots: ['Aero', 'viento'], healChance: 0.45,
    flavor: 'Nadie ha visto al viento, pero todos recuerdan su paso.',
  },
  Hielo: {
    key: 'hielo', nouns: ['Témpano', 'Escarcha', 'Carámbano', 'Ventisca', 'Cristal', 'Hielo', 'Nieve', 'Alud', 'Cristal', 'Invierno'],
    adjs: ['Glacial', 'Polar', 'Cristalino', 'Gélido', 'Escarchado', 'Cortante', 'Eterno', 'Pálido', 'Silente', 'Ártico'],
    roots: ['Crio', 'hielo'], healChance: 0.25,
    flavor: 'El frío guarda silencio para que el filo hable por él.',
  },
  Oscuridad: {
    key: 'oscuridad', nouns: ['Sombra', 'Abismo', 'Noche', 'Eclipse', 'Velo', 'Presagio', 'Vacío', 'Susurro', 'Colmillo', 'Manto'],
    adjs: ['Umbrío', 'Nocturno', 'Abisal', 'Sigiloso', 'Profano', 'Espectral', 'Oscuro', 'Devorador', 'Insaciable', 'Oculto'],
    roots: ['Nyx', 'sombra'], healChance: 0.15,
    flavor: 'Lo que acecha en la penumbra aprende tu nombre.',
  },
  Luz: {
    key: 'luz', nouns: ['Alba', 'Rayo', 'Aurora', 'Estrella', 'Fulgor', 'Prisma', 'Halo', 'Lanza', 'Aureola', 'Destello'],
    adjs: ['Luminoso', 'Sagrado', 'Solar', 'Radiante', 'Celestial', 'Deslumbrante', 'Puro', 'Áureo', 'Cegador', 'Estelar'],
    roots: ['Lux', 'lumen'], healChance: 0.72,
    flavor: 'La luz no pide permiso: simplemente atraviesa.',
  },
  Vida: {
    key: 'vida', nouns: ['Savia', 'Corazón', 'Brote', 'Aurora', 'Pulso', 'Semilla', 'Flor', 'Manantial', 'Aliento', 'Juramento'],
    adjs: ['Vital', 'Verdoso', 'Inmortal', 'Floreciente', 'Cálido', 'Ancestral', 'Sagrado', 'Fecundo', 'Luminoso', 'Eterno'],
    roots: ['Bio', 'vita'], healChance: 0.9,
    flavor: 'Donde otros ven ruinas, la vida encuentra una grieta para crecer.',
  },
  Fuerza: {
    key: 'fuerza', nouns: ['Puño', 'Titán', 'Ogro', 'Yunque', 'Golpe', 'Bestia', 'Cumbre', 'Mandíbula', 'Cadena', 'Estruendo'],
    adjs: ['Titánico', 'Brutal', 'Incontenible', 'Férreo', 'Colosal', 'Imparable', 'Salvaje', 'Sísmico', 'Desmedido', 'Implacable'],
    roots: ['Krato', 'fuerza'], healChance: 0.14,
    flavor: 'No hay muralla que resista tres golpes bien puestos.',
  },
  Sonido: {
    key: 'sonido', nouns: ['Eco', 'Ritmo', 'Acorde', 'Trueno', 'Susurro', 'Campana', 'Sirena', 'Onda', 'Tambor', 'Armonía'],
    adjs: ['Sónico', 'Ensordecedor', 'Rítmico', 'Metálico', 'Vibrante', 'Cristalino', 'Atronador', 'Melódico', 'Agudo', 'Retumbante'],
    roots: ['Sono', 'eco'], healChance: 0.35,
    flavor: 'El sonido correcto puede romper un ejército… o un corazón.',
  },
  Muerte: {
    key: 'muerte', nouns: ['Guadaña', 'Hueso', 'Tumba', 'Espectro', 'Último Aliento', 'Calavera', 'Necrópolis', 'Máscara', 'Reliquia', 'Plegaria'],
    adjs: ['Necrótico', 'Fúnebre', 'Espectral', 'Óseo', 'Silente', 'Eterno', 'Marchito', 'Gélido', 'Sombrío', 'Ineludible'],
    roots: ['Necro', 'mortis'], healChance: 0.22,
    flavor: 'La muerte no es un final, sino una puerta que aprendió a golpear.',
  },
  Gravedad: {
    key: 'gravedad', nouns: ['Peso', 'Órbita', 'Marea', 'Núcleo', 'Colapso', 'Masa', 'Fosa', 'Singularidad', 'Cárcel', 'Atracción'],
    adjs: ['Gravitatorio', 'Ineludible', 'Pesado', 'Estelar', 'Implosivo', 'Magnetizado', 'Denso', 'Cósmico', 'Tiránico', 'Absoluto'],
    roots: ['Gravi', 'peso'], healChance: 0.2,
    flavor: 'Todo cae. Solo algunos aprenden a decidir hacia dónde.',
  },
  Tiempo: {
    key: 'tiempo', nouns: ['Reloj', 'Cronos', 'Segundo', 'Era', 'Paradoja', 'Aurora', 'Bucle', 'Arena', 'Presagio', 'Memoria'],
    adjs: ['Cronal', 'Eterno', 'Fugaz', 'Retrospectivo', 'Detenido', 'Ancestral', 'Invertido', 'Imparable', 'Escarchado', 'Infinito'],
    roots: ['Crono', 'tempus'], healChance: 0.3,
    flavor: 'El ayer, el hoy y el mañana son la misma herida abierta.',
  },
  Espacio: {
    key: 'espacio', nouns: ['Astro', 'Cometa', 'Nebulosa', 'Vórtice', 'Constelación', 'Portal', 'Órbita', 'Meteoro', 'Frontera', 'Estrella'],
    adjs: ['Astral', 'Cósmico', 'Estelar', 'Sideral', 'Lejano', 'Infinito', 'Cuántico', 'Giratorio', 'Profundo', 'Errante'],
    roots: ['Astro', 'cosmos'], healChance: 0.25,
    flavor: 'El vacío no está vacío: está lleno de distancias que obedecen.',
  },
  Metal: {
    key: 'metal', nouns: ['Filo', 'Yunque', 'Coraza', 'Hoja', 'Engranaje', 'Lanza', 'Escudo', 'Fragmento', 'Cuchilla', 'Cadena'],
    adjs: ['Férreo', 'Acerado', 'Magnetico', 'Cortante', 'Plateado', 'Templado', 'Impenetrable', 'Pulido', 'Oxidado', 'Implacable'],
    roots: ['Ferro', 'metal'], healChance: 0.18,
    flavor: 'El metal recuerda cada martillazo que lo hizo fuerte.',
  },
  Ilusión: {
    key: 'ilusion', nouns: ['Espejismo', 'Máscara', 'Sueño', 'Reflejo', 'Velamen', 'Truco', 'Fanal', 'Ensueño', 'Doble', 'Niebla'],
    adjs: ['Onírico', 'Fatuo', 'Iridiscente', 'Engañoso', 'Etéreo', 'Fugaz', 'Encantado', 'Falso', 'Hipnótico', 'Imposible'],
    roots: ['Mira', 'sueño'], healChance: 0.35,
    flavor: 'Lo que crees ver es exactamente lo que necesita que creas.',
  },
  Poder: {
    key: 'poder', nouns: ['Corona', 'Cetro', 'Trono', 'Dominio', 'Edicto', 'Soberanía', 'Estandarte', 'Titán', 'Aura', 'Voluntad'],
    adjs: ['Soberano', 'Absoluto', 'Majestuoso', 'Indómito', 'Real', 'Tiránico', 'Inapelable', 'Brillante', 'Supremo', 'Triunfal'],
    roots: ['Dom', 'poder'], healChance: 0.2,
    flavor: 'El poder no se hereda: se arranca y se sostiene.',
  },
  Oxígeno: {
    key: 'oxigeno', nouns: ['Aliento', 'Burbuja', 'Brisa', 'Soplo', 'Aire', 'Vapor', 'Respiración', 'Ola', 'Suspiro', 'Torrente'],
    adjs: ['Vital', 'Aerógeno', 'Fresco', 'Invisible', 'Efervescente', 'Puro', 'Impalpable', 'Oxidante', 'Sereno', 'Esencial'],
    roots: ['Oxi', 'aire'], healChance: 0.75,
    flavor: 'Un segundo sin él lo cambia todo; un siglo con él, también.',
  },
  Caos: {
    key: 'caos', nouns: ['Grieta', 'Tormenta', 'Dado', 'Ruptura', 'Erupción', 'Entropía', 'Máscara', 'Estallido', 'Capricho', 'Abismo'],
    adjs: ['Caótico', 'Impredecible', 'Salvaje', 'Roto', 'Frenético', 'Inestable', 'Absurdo', 'Turbulento', 'Anárquico', 'Salvaje'],
    roots: ['Chaos', 'caos'], healChance: 0.2,
    flavor: 'El orden es solo el caos que aún no ha decidido despertar.',
  },
  Reaper: {
    key: 'reaper', nouns: ['Guadaña', 'Cosecha', 'Capucha', 'Hoz', 'Alma', 'Reliquia', 'Eclipse', 'Sello', 'Ceniza', 'Contrato'],
    adjs: ['Segador', 'Funesto', 'Espectral', 'Ineludible', 'Ceniciento', 'Silencioso', 'Eterno', 'Frío', 'Implacable', 'Final'],
    roots: ['Seg', 'reaper'], healChance: 0.2,
    flavor: 'Cuando la guadaña canta, hasta los dioses contienen el aliento.',
  },
  Tecnología: {
    key: 'tecnologia', nouns: ['Circuito', 'Dron', 'Núcleo', 'Láser', 'Engranaje', 'Panel', 'Código', 'Cañón', 'Batería', 'Chasis'],
    adjs: ['Cuántico', 'Digital', 'Sintético', 'Cibernético', 'Optimizado', 'Sobrecargado', 'Metálico', 'Binario', 'Experimental', 'Autónomo'],
    roots: ['Tec', 'byte'], healChance: 0.3,
    flavor: 'Si tiene un botón, se puede mejorar. Si no, se puede inventar.',
  },
  Visión: {
    key: 'vision', nouns: ['Ojo', 'Oráculo', 'Presagio', 'Lente', 'Profecía', 'Faro', 'Cristal', 'Velo', 'Camino', 'Señal'],
    adjs: ['Profético', 'Clarividente', 'Oculto', 'Lejano', 'Certero', 'Iridiscente', 'Antiguo', 'Lúcido', 'Ciego', 'Inevitable'],
    roots: ['Vid', 'oráculo'], healChance: 0.35,
    flavor: 'Ver el futuro es fácil; lo difícil es seguir queriendo cambiarlo.',
  },
  Pesadilla: {
    key: 'pesadilla', nouns: ['Sueño', 'Garra', 'Umbral', 'Susurro', 'Miedo', 'Monstruo', 'Vigilia', 'Colmillo', 'Sombras', 'Reloj'],
    adjs: ['Onírico', 'Terrorífico', 'Retorcido', 'Profundo', 'Sin Nombre', 'Nocturno', 'Hambriento', 'Falso', 'Eterno', 'Inquieto'],
    roots: ['Morph', 'pesadilla'], healChance: 0.15,
    flavor: 'No temas al monstruo del armario: teme que despierte.',
  },
  Magia: {
    key: 'magia', nouns: ['Hechizo', 'Grimorio', 'Varita', 'Runa', 'Conjuro', 'Círculo', 'Poción', 'Familiar', 'Estrella', 'Palabra'],
    adjs: ['Arcano', 'Encantado', 'Prohibido', 'Estelar', 'Místico', 'Antiguo', 'Rúnico', 'Ilusorio', 'Absoluto', 'Sagrado'],
    roots: ['Arcano', 'magia'], healChance: 0.6,
    flavor: 'Una palabra dicha con la intención correcta puede doblar el mundo.',
  },
  'Hada/Bicho': {
    key: 'hada_bicho', nouns: ['Polen', 'Ala', 'Aguijón', 'Capullo', 'Séquito', 'Enjambre', 'Luciérnaga', 'Mandíbula', 'Rosa', 'Tela'],
    adjs: ['Feérico', 'Alado', 'Diminuto', 'Encantado', 'Zumbante', 'Iridiscente', 'Sedoso', 'Antiguo', 'Gentil', 'Voraz'],
    roots: ['Fey', 'bicho'], healChance: 0.6,
    flavor: 'Diminutos, hermosos y absolutamente incapaces de perdonar.',
  },
  Creación: {
    key: 'creacion', nouns: ['Génesis', 'Aliento', 'Aurora', 'Semilla', 'Palabra', 'Telar', 'Luz', 'Nombre', 'Obra', 'Chispa'],
    adjs: ['Primigenio', 'Original', 'Sagrado', 'Inefable', 'Naciente', 'Absoluto', 'Luminoso', 'Nuevo', 'Eterno', 'Perfecto'],
    roots: ['Gen', 'creación'], healChance: 0.7,
    flavor: 'Antes del primer latido, ya existía la intención de crear.',
  },
  Destrucción: {
    key: 'destruccion', nouns: ['Ruina', 'Erebo', 'Ceniza', 'Calamidad', 'Fractura', 'Final', 'Devastación', 'Abismo', 'Trueno', 'Nada'],
    adjs: ['Aniquilador', 'Absoluto', 'Devastador', 'Imparable', 'Final', 'Negro', 'Hambriento', 'Total', 'Inverso', 'Eterno'],
    roots: ['Erebo', 'ruina'], healChance: 0.1,
    flavor: 'Toda creación lleva escrita su última página.',
  },
  Equilibrio: {
    key: 'equilibrio', nouns: ['Balanza', 'Péndulo', 'Armonía', 'Nexo', 'Ciclo', 'Puente', 'Contrapeso', 'Alba', 'Custodia', 'Eje'],
    adjs: ['Armónico', 'Perfecto', 'Sereno', 'Eterno', 'Absoluto', 'Imparcial', 'Luminoso', 'Justo', 'Central', 'Imperturbable'],
    roots: ['Harmo', 'balance'], healChance: 0.65,
    flavor: 'Ni luz sin sombra, ni caos sin orden, ni vida sin final.',
  },
};

const THEME_BY_KEY = Object.fromEntries(Object.values(THEME_LEXICON).map(t => [t.key, t]));

export function themeLexicon(theme) {
  return THEME_LEXICON[theme] || THEME_LEXICON.Fuego;
}

// Ventajas elementales (clave del tema atacante -> claves de temas vulnerables).
export const ADVANTAGE = {
  fuego: ['planta', 'hielo', 'hada_bicho'],
  agua: ['fuego', 'tierra', 'fuerza'],
  planta: ['agua', 'tierra'],
  tierra: ['fuego', 'metal', 'tecnologia'],
  aire: ['tierra', 'planta', 'sonido'],
  hielo: ['planta', 'agua', 'aire'],
  oscuridad: ['luz', 'vida', 'hada_bicho'],
  luz: ['oscuridad', 'pesadilla', 'muerte'],
  vida: ['muerte', 'oscuridad', 'pesadilla'],
  fuerza: ['tierra', 'metal', 'hielo'],
  sonido: ['ilusion', 'hada_bicho', 'aire'],
  muerte: ['vida', 'planta', 'hada_bicho'],
  gravedad: ['espacio', 'aire', 'luz'],
  tiempo: ['vida', 'muerte', 'ilusion'],
  espacio: ['tierra', 'metal', 'gravedad'],
  metal: ['hielo', 'planta', 'tecnologia'],
  ilusion: ['vision', 'luz', 'sonido'],
  poder: ['fuerza', 'metal', 'fuego'],
  oxigeno: ['tierra', 'agua', 'planta'],
  caos: ['equilibrio', 'espacio', 'ilusion'],
  reaper: ['vida', 'hada_bicho', 'ilusion'],
  tecnologia: ['metal', 'sonido', 'tierra'],
  vision: ['ilusion', 'oscuridad', 'tiempo'],
  pesadilla: ['vision', 'luz', 'ilusion'],
  magia: ['metal', 'tecnologia', 'tierra'],
  hada_bicho: ['oscuridad', 'muerte', 'ilusion'],
  creacion: ['destruccion', 'caos', 'muerte'],
  destruccion: ['creacion', 'equilibrio', 'vida'],
  equilibrio: ['caos', 'creacion', 'destruccion'],
};

export function elementAdvantage(themeKey, enemyThemeKey) {
  if (!themeKey || !enemyThemeKey) return 0;
  if ((ADVANTAGE[themeKey] || []).includes(enemyThemeKey)) return 1;
  if ((ADVANTAGE[enemyThemeKey] || []).includes(themeKey)) return -1;
  return 0;
}

// ---------------------------------------------------------------------------
// Definición de los 29 elementos originales.
// ---------------------------------------------------------------------------
const RAW_ORIGINALS = [
  // Iniciales
  { id: 'fuego', name: 'Fuego', tier: 'inicial', theme: 'Fuego', c1: '#ff5a1f', c2: '#ffd166', stats: { hp: 8, power: 6 }, passive: 'Combustión', lore: 'La primera chispa que se negó a apagarse. Quema lo que toca y convierte la osadía en llama.' },
  { id: 'agua', name: 'Agua', tier: 'inicial', theme: 'Agua', c1: '#1f8fff', c2: '#a9f0ff', stats: { hp: 24, power: 1 }, passive: 'Marea Viva', lore: 'Paciente y adaptable, el agua encuentra siempre la grieta por donde entrar. Fluye hacia la victoria.' },
  { id: 'planta', name: 'Planta', tier: 'inicial', theme: 'Planta', c1: '#27c45f', c2: '#d4ff7a', stats: { hp: 16, power: 3 }, passive: 'Raíz Profunda', lore: 'Nada crece tan rápido como aquello que sabe esperar bajo tierra. Corta y vuelve a brotar.' },
  // No comunes
  { id: 'tierra', name: 'Tierra', tier: 'no_comun', theme: 'Tierra', c1: '#b57a3c', c2: '#ffcf7d', stats: { hp: 34, power: 4 }, passive: 'Firmeza', lore: 'Montañas enteras se inclinan ante quien camina con paso firme. Inamovible, implacable.' },
  { id: 'aire', name: 'Aire', tier: 'no_comun', theme: 'Aire', c1: '#8fd8ff', c2: '#f0fbff', stats: { hp: 4, power: 6 }, passive: 'Viento Errante', lore: 'Imposible de atrapar, imposible de encerrar. Golpea desde donde menos lo esperas.' },
  { id: 'hielo', name: 'Hielo', tier: 'no_comun', theme: 'Hielo', c1: '#49b8ff', c2: '#e4fbff', stats: { hp: 18, power: 7 }, passive: 'Cero Absoluto', lore: 'El invierno hecho arma. Congela el instante antes del golpe y lo rompe en mil astillas.' },
  // Raros
  { id: 'oscuridad', name: 'Oscuridad', tier: 'raro', theme: 'Oscuridad', c1: '#5a2cd9', c2: '#e26bff', stats: { hp: 14, power: 12 }, passive: 'Velo Nocturno', lore: 'No es la ausencia de luz, sino su depredador. Se desliza entre las sombras y golpea sin aviso.' },
  { id: 'luz', name: 'Luz', tier: 'raro', theme: 'Luz', c1: '#ffb62e', c2: '#fff7c2', stats: { hp: 18, power: 9 }, passive: 'Aurora Sagrada', lore: 'Un amanecer afilado. Su resplandor cura a los justos y quema todo lo que se esconde.' },
  { id: 'vida', name: 'Vida', tier: 'raro', theme: 'Vida', c1: '#23d67a', c2: '#f2ff9c', stats: { hp: 32, power: 6 }, passive: 'Pulso Vital', lore: 'La fuerza que empuja a la semilla a atravesar la piedra. Crea, sana y florece en pleno combate.' },
  // Épicos
  { id: 'fuerza', name: 'Fuerza', tier: 'epico', theme: 'Fuerza', c1: '#ff3b4e', c2: '#ffb347', stats: { hp: 28, power: 15 }, passive: 'Puño Sísmico', lore: 'Pura voluntad convertida en impacto. No busca débiles: derriba montañas.' },
  { id: 'sonido', name: 'Sonido', tier: 'epico', theme: 'Sonido', c1: '#a34bff', c2: '#5ff5ff', stats: { hp: 10, power: 15 }, passive: 'Eco Resonante', lore: 'Cada golpe es una nota; cada enemigo, una cuerda que vibra hasta romperse.' },
  { id: 'muerte', name: 'Muerte', tier: 'epico', theme: 'Muerte', c1: '#7a8f8b', c2: '#d9ff9b', stats: { hp: 16, power: 16 }, passive: 'Último Aliento', lore: 'No es cruel: simplemente puntual. Todo lo vivo conoce su dirección.' },
  // Legendarios
  { id: 'gravedad', name: 'Gravedad', tier: 'legendario', theme: 'Gravedad', c1: '#4b3bff', c2: '#c48bff', stats: { hp: 30, power: 18 }, passive: 'Horizonte de Sucesos', lore: 'La ley que sostiene las estrellas, doblada en forma de arma. Nada escapa a su peso.' },
  { id: 'tiempo', name: 'Tiempo', tier: 'legendario', theme: 'Tiempo', c1: '#e0a83c', c2: '#fff2b0', stats: { hp: 24, power: 20 }, passive: 'Segundo Eterno', lore: 'Un reloj sin agujas que marca el final de quienes lo desafían. Ayer y mañana son sus manos.' },
  { id: 'espacio', name: 'Espacio', tier: 'legendario', theme: 'Espacio', c1: '#2e4dff', c2: '#ff7ae0', stats: { hp: 22, power: 21 }, passive: 'Vórtice Astral', lore: 'La distancia es una sugerencia. Quien lo empuña decide cuán lejos está su enemigo… o cuán cerca.' },
  // Únicos (1-9 gemas en este orden)
  { id: 'metal', name: 'Metal', tier: 'unico', theme: 'Metal', c1: '#93a8bd', c2: '#ecf6ff', stats: { hp: 32, power: 14 }, passive: 'Coraza Magnética', lore: 'Forjado en mil batallas y en ningún yunque conocido. Recuerda el filo de cada golpe.' },
  { id: 'ilusion', name: 'Ilusión', tier: 'unico', theme: 'Ilusión', c1: '#ff4fd8', c2: '#8ff7ff', stats: { hp: 14, power: 15 }, passive: 'Espejo Roto', lore: 'La mentira más perfecta es aquella que el enemigo ve con sus propios ojos.' },
  { id: 'poder', name: 'Poder', tier: 'unico', theme: 'Poder', c1: '#ff8a1f', c2: '#ffe27a', stats: { hp: 28, power: 17 }, passive: 'Edicto Real', lore: 'No ruega, no negocia, no se disculpa. Su sola presencia inclina la balanza.' },
  { id: 'oxigeno', name: 'Oxígeno', tier: 'unico', theme: 'Oxígeno', c1: '#4fe6ff', c2: '#d8fcff', stats: { hp: 24, power: 10 }, passive: 'Aliento Eterno', lore: 'Invisible, imprescindible. Enciende las llamas y sostiene cada latido del mundo.' },
  { id: 'caos', name: 'Caos', tier: 'unico', theme: 'Caos', c1: '#ff2e63', c2: '#39ffb0', stats: { hp: 16, power: 19 }, passive: 'Dado Cargado', lore: 'Ni bueno ni malo: simplemente impredecible. Hasta la suerte se aparta cuando pasa.' },
  { id: 'reaper', name: 'Reaper', tier: 'unico', theme: 'Reaper', c1: '#2b1b3d', c2: '#d6ff4b', stats: { hp: 22, power: 20 }, passive: 'Cosecha Final', lore: 'El segador que vino de más allá del último umbral. Su guadaña no distingue entre hombres y leyendas.' },
  { id: 'tecnologia', name: 'Tecnología', tier: 'unico', theme: 'Tecnología', c1: '#1fb6ff', c2: '#7cffcb', stats: { hp: 24, power: 16 }, passive: 'Sobrecarga', lore: 'Ingenio llevado al límite: circuitos que piensan, engranajes que muerden y un núcleo que nunca duerme.' },
  { id: 'vision', name: 'Visión', tier: 'unico', theme: 'Visión', c1: '#ffc24b', c2: '#9bd4ff', stats: { hp: 14, power: 17 }, passive: 'Tercer Ojo', lore: 'Ver el golpe antes de que ocurra es solo el principio. Lo verdaderamente aterrador es ver tu derrota.' },
  { id: 'pesadilla', name: 'Pesadilla', tier: 'unico', theme: 'Pesadilla', c1: '#2a0d45', c2: '#ff3d9a', stats: { hp: 18, power: 22 }, passive: 'Sueño Lúcido', lore: 'Nació cuando el primer niño tuvo miedo de la oscuridad. Ha crecido mucho desde entonces.' },
  // Mágicos
  { id: 'magia', name: 'Magia', tier: 'magico', theme: 'Magia', c1: '#8d4dff', c2: '#ffd1ff', stats: { hp: 20, power: 18 }, passive: 'Palabra Prohibida', lore: 'El idioma en que fue escrito el mundo, reducido a un susurro que puede reescribirlo.' },
  { id: 'hada_bicho', name: 'Hada Bicho', tier: 'magico', theme: 'Hada/Bicho', c1: '#ff5fb8', c2: '#b8ff5a', stats: { hp: 22, power: 14 }, passive: 'Enjambre Feérico', lore: 'Alas de mariposa, aguijón de avispa y la paciencia de un insecto que lleva millones de años ganando.' },
  // Trascendentales
  { id: 'creacion', name: 'Creación', tier: 'trascendental', theme: 'Creación', c1: '#ffe27a', c2: '#ffffff', stats: { hp: 46, power: 24 }, passive: 'Génesis', lore: 'El primer pensamiento del universo, aún tibio. De la nada hace mundos; de un gesto, milagros.' },
  { id: 'destruccion', name: 'Destrucción', tier: 'trascendental', theme: 'Destrucción', c1: '#ff2a2a', c2: '#ff9b42', stats: { hp: 22, power: 30 }, passive: 'Fin Absoluto', lore: 'La última página de todos los libros. No odia: simplemente cierra.' },
  { id: 'equilibrio', name: 'Equilibrio', tier: 'trascendental', theme: 'Equilibrio', c1: '#5cf7d0', c2: '#ffe69a', stats: { hp: 36, power: 22 }, passive: 'Balanza Cósmica', lore: 'Mantiene unido lo que la creación y la destrucción rompen a cada instante. Su calma es la fuerza más terrible.' },
];

export const ORIGINAL_COUNT = RAW_ORIGINALS.length; // 29
export const ORIGINAL_IDS = RAW_ORIGINALS.map(o => o.id);
export const ORIGINALS = RAW_ORIGINALS.map((o, i) => {
  const lex = themeLexicon(o.theme);
  const [rootA, rootB] = lex.roots;
  const tier = TIER_BY_ID[o.tier];
  const gemIndex = o.tier === 'unico' ? RAW_ORIGINALS.filter(x => x.tier === 'unico').findIndex(x => x.id === o.id) + 1 : 0;
  return {
    ...o,
    index: i,
    kind: 'original',
    primaryTheme: o.theme,
    themeKey: lex.key,
    themes: [o.theme],
    c1: o.c1,
    c2: o.c2,
    roots: { pi: rootA.toLowerCase(), su: rootB.toLowerCase() },
    isStarter: ['fuego', 'agua', 'planta'].includes(o.id),
    price: {
      essence: tier.cost.essence,
      gems: o.tier === 'unico' ? gemIndex : tier.cost.gems,
      level: tier.level,
    },
    gemIndex,
  };
});

// ---------------------------------------------------------------------------
// Fusões curadas: combinaciones icónicas entre elementos originales.
// [padreA, padreB, nombre]
// ---------------------------------------------------------------------------
const CURATED_FUSIONS = [
  ['fuego', 'agua', 'Vapor'],
  ['fuego', 'planta', 'Flora Ígnea'],
  ['fuego', 'tierra', 'Magma'],
  ['fuego', 'aire', 'Plasma'],
  ['fuego', 'hielo', 'Vaho'],
  ['fuego', 'oscuridad', 'Llama Umbría'],
  ['fuego', 'luz', 'Fotosfera'],
  ['fuego', 'vida', 'Fénix'],
  ['fuego', 'fuerza', 'Puño Ígneo'],
  ['fuego', 'sonido', 'Estallido'],
  ['fuego', 'muerte', 'Pira Funeraria'],
  ['fuego', 'gravedad', 'Corona Solar'],
  ['fuego', 'tiempo', 'Erupción Eterna'],
  ['fuego', 'espacio', 'Meteoro'],
  ['fuego', 'metal', 'Acero Fundido'],
  ['fuego', 'ilusion', 'Espejismo Ígneo'],
  ['fuego', 'poder', 'Furia Solar'],
  ['fuego', 'oxigeno', 'Combustión'],
  ['fuego', 'caos', 'Pirocaos'],
  ['fuego', 'reaper', 'Guadaña de Brasas'],
  ['fuego', 'tecnologia', 'Motor de Plasma'],
  ['fuego', 'vision', 'Ojo de Lumbre'],
  ['fuego', 'pesadilla', 'Pesadilla Ardiente'],
  ['fuego', 'magia', 'Magia Ígnea'],
  ['fuego', 'hada_bicho', 'Luciérnaga'],
  ['fuego', 'creacion', 'Chispa Primigenia'],
  ['fuego', 'destruccion', 'Brasa Aniquiladora'],
  ['fuego', 'equilibrio', 'Fuego Templado'],
  ['agua', 'planta', 'Pantano'],
  ['agua', 'tierra', 'Lodo'],
  ['agua', 'aire', 'Tormenta'],
  ['agua', 'hielo', 'Témpano'],
  ['agua', 'oscuridad', 'Marea Abisal'],
  ['agua', 'luz', 'Prisma'],
  ['agua', 'vida', 'Manantial'],
  ['agua', 'fuerza', 'Marea Rompiente'],
  ['agua', 'sonido', 'Ritmo'],
  ['agua', 'muerte', 'Letargo'],
  ['agua', 'gravedad', 'Marea Lunar'],
  ['agua', 'tiempo', 'Corriente Eterna'],
  ['agua', 'espacio', 'Océano Estelar'],
  ['agua', 'metal', 'Herrumbre'],
  ['agua', 'ilusion', 'Espejismo'],
  ['agua', 'poder', 'Tsunami'],
  ['agua', 'oxigeno', 'Marea Viva'],
  ['agua', 'caos', 'Maelstrom'],
  ['agua', 'reaper', 'Río de Almas'],
  ['agua', 'tecnologia', 'Hidráulica'],
  ['agua', 'vision', 'Oráculo Marino'],
  ['agua', 'pesadilla', 'Marea del Sueño'],
  ['agua', 'magia', 'Poción Arcana'],
  ['agua', 'hada_bicho', 'Libélula'],
  ['agua', 'creacion', 'Océano Primigenio'],
  ['agua', 'destruccion', 'Diluvio'],
  ['agua', 'equilibrio', 'Marea Serena'],
  ['planta', 'tierra', 'Raíz Profunda'],
  ['planta', 'aire', 'Polen'],
  ['planta', 'hielo', 'Flor de Escarcha'],
  ['planta', 'oscuridad', 'Zarza Umbría'],
  ['planta', 'luz', 'Girasol'],
  ['planta', 'vida', 'Jardín Eterno'],
  ['planta', 'fuerza', 'Roble Titán'],
  ['planta', 'sonido', 'Flauta de Caña'],
  ['planta', 'muerte', 'Muérdago'],
  ['planta', 'gravedad', 'Enredadera'],
  ['planta', 'tiempo', 'Semilla Eterna'],
  ['planta', 'espacio', 'Selva Astral'],
  ['planta', 'metal', 'Espina de Acero'],
  ['planta', 'ilusion', 'Hongo Alucinógeno'],
  ['planta', 'poder', 'Árbol del Mundo'],
  ['planta', 'oxigeno', 'Selva Viva'],
  ['planta', 'caos', 'Espora Salvaje'],
  ['planta', 'reaper', 'Guadaña de Espinas'],
  ['planta', 'tecnologia', 'Invernadero'],
  ['planta', 'vision', 'Ojo de Flor'],
  ['planta', 'pesadilla', 'Espina Onírica'],
  ['planta', 'magia', 'Druida'],
  ['planta', 'hada_bicho', 'Jardín Feérico'],
  ['planta', 'creacion', 'Brote Primigenio'],
  ['planta', 'destruccion', 'Plaga'],
  ['planta', 'equilibrio', 'Ciclo Natural'],
  ['tierra', 'aire', 'Arena'],
  ['tierra', 'hielo', 'Permafrost'],
  ['tierra', 'oscuridad', 'Fosa'],
  ['tierra', 'luz', 'Cristal'],
  ['tierra', 'vida', 'Bosque'],
  ['tierra', 'fuerza', 'Titán de Piedra'],
  ['tierra', 'sonido', 'Tambor'],
  ['tierra', 'muerte', 'Tumba'],
  ['tierra', 'gravedad', 'Tectónica'],
  ['tierra', 'tiempo', 'Fósil'],
  ['tierra', 'espacio', 'Planetoide'],
  ['tierra', 'metal', 'Mineral'],
  ['tierra', 'ilusion', 'Desierto Fatuo'],
  ['tierra', 'poder', 'Fortaleza'],
  ['tierra', 'oxigeno', 'Meteoro'],
  ['tierra', 'caos', 'Deslizamiento'],
  ['tierra', 'reaper', 'Sepultura'],
  ['tierra', 'tecnologia', 'Cimientos'],
  ['tierra', 'vision', 'Geoscopio'],
  ['tierra', 'pesadilla', 'Avalancha'],
  ['tierra', 'magia', 'Golem Arcano'],
  ['tierra', 'hada_bicho', 'Hormiguero Feérico'],
  ['tierra', 'creacion', 'Barro Primigenio'],
  ['tierra', 'destruccion', 'Falla'],
  ['tierra', 'equilibrio', 'Estratificación'],
  ['aire', 'hielo', 'Ventisca'],
  ['aire', 'oscuridad', 'Niebla Umbría'],
  ['aire', 'luz', 'Aurora'],
  ['aire', 'vida', 'Brisa Vital'],
  ['aire', 'fuerza', 'Ciclón Furioso'],
  ['aire', 'sonido', 'Armonía'],
  ['aire', 'muerte', 'Último Suspiro'],
  ['aire', 'gravedad', 'Torbellino'],
  ['aire', 'tiempo', 'Brisa Eterna'],
  ['aire', 'espacio', 'Viento Estelar'],
  ['aire', 'metal', 'Filo Volador'],
  ['aire', 'ilusion', 'Espejismo Aéreo'],
  ['aire', 'poder', 'Vendaval Real'],
  ['aire', 'oxigeno', 'Aire Puro'],
  ['aire', 'caos', 'Tornado'],
  ['aire', 'reaper', 'Suspiro Final'],
  ['aire', 'tecnologia', 'Dron'],
  ['aire', 'vision', 'Ojo del Halcón'],
  ['aire', 'pesadilla', 'Susurro Nocturno'],
  ['aire', 'magia', 'Vuelo Arcano'],
  ['aire', 'hada_bicho', 'Ala Feérica'],
  ['aire', 'creacion', 'Aliento Primigenio'],
  ['aire', 'destruccion', 'Huracán'],
  ['aire', 'equilibrio', 'Brisa Serena'],
  ['hielo', 'luz', 'Aurora Boreal'],
  ['hielo', 'oscuridad', 'Noche Polar'],
  ['hielo', 'vida', 'Loto de Nieve'],
  ['hielo', 'muerte', 'Escarcha Sepulcral'],
  ['hielo', 'metal', 'Acero Gélido'],
  ['hielo', 'tiempo', 'Cero Eterno'],
  ['hielo', 'espacio', 'Cometa de Hielo'],
  ['hielo', 'magia', 'Cristalomancia'],
  ['hielo', 'hada_bicho', 'Copo Feérico'],
  ['hielo', 'equilibrio', 'Invierno Templado'],
  ['oscuridad', 'luz', 'Penumbra'],
  ['oscuridad', 'vida', 'Flor Nocturna'],
  ['oscuridad', 'muerte', 'Nigromancia'],
  ['oscuridad', 'gravedad', 'Agujero Negro'],
  ['oscuridad', 'tiempo', 'Noche Eterna'],
  ['oscuridad', 'espacio', 'Vacío Estelar'],
  ['oscuridad', 'magia', 'Magia Negra'],
  ['oscuridad', 'hada_bicho', 'Polilla Nocturna'],
  ['oscuridad', 'equilibrio', 'Crepúsculo'],
  ['luz', 'vida', 'Aurora Vital'],
  ['luz', 'muerte', 'Juicio Final'],
  ['luz', 'gravedad', 'Estrella de Neutrones'],
  ['luz', 'tiempo', 'Amanecer Eterno'],
  ['luz', 'espacio', 'Supernova'],
  ['luz', 'metal', 'Espada Sagrada'],
  ['luz', 'ilusion', 'Espejismo Luminoso'],
  ['luz', 'poder', 'Corona Radiante'],
  ['luz', 'oxigeno', 'Sol Resplandeciente'],
  ['luz', 'magia', 'Teurgia'],
  ['luz', 'hada_bicho', 'Hada de Luz'],
  ['luz', 'creacion', 'Luz Primigenia'],
  ['luz', 'destruccion', 'Juicio Solar'],
  ['luz', 'equilibrio', 'Aurora Armónica'],
  ['vida', 'muerte', 'Ciclo de Vida'],
  ['vida', 'fuerza', 'Corazón de Titán'],
  ['vida', 'gravedad', 'Bosque Flotante'],
  ['vida', 'magia', 'Druida Arcano'],
  ['vida', 'hada_bicho', 'Hada Madrina'],
  ['vida', 'creacion', 'Jardín Primigenio'],
  ['vida', 'destruccion', 'Renacimiento'],
  ['vida', 'equilibrio', 'Círculo de la Vida'],
  ['muerte', 'metal', 'Guadaña de Acero'],
  ['muerte', 'tiempo', 'Reloj de Arena Roto'],
  ['muerte', 'espacio', 'Tumba Estelar'],
  ['muerte', 'magia', 'Nigromante'],
  ['muerte', 'hada_bicho', 'Mantis Religiosa'],
  ['muerte', 'creacion', 'Semilla de Ceniza'],
  ['muerte', 'destruccion', 'Apocalipsis'],
  ['muerte', 'equilibrio', 'Final Sereno'],
  ['gravedad', 'tiempo', 'Agujero de Gusano'],
  ['gravedad', 'espacio', 'Singularidad'],
  ['gravedad', 'tecnologia', 'Motor Gravitatorio'],
  ['gravedad', 'magia', 'Gravedad Arcana'],
  ['gravedad', 'creacion', 'Big Bang'],
  ['gravedad', 'destruccion', 'Colapso'],
  ['gravedad', 'equilibrio', 'Órbita Perfecta'],
  ['tiempo', 'espacio', 'Relatividad'],
  ['tiempo', 'magia', 'Cronomancia'],
  ['tiempo', 'hada_bicho', 'Efímera'],
  ['tiempo', 'creacion', 'Era Primigenia'],
  ['tiempo', 'destruccion', 'Entropía'],
  ['tiempo', 'equilibrio', 'Reloj Armónico'],
  ['espacio', 'tecnologia', 'Nave Estelar'],
  ['espacio', 'magia', 'Astromancia'],
  ['espacio', 'creacion', 'Cosmos Primigenio'],
  ['espacio', 'destruccion', 'Vacío Absoluto'],
  ['espacio', 'equilibrio', 'Cosmos Armónico'],
  ['metal', 'fuerza', 'Yunque Titánico'],
  ['metal', 'tecnologia', 'Mecha'],
  ['metal', 'magia', 'Alquimia'],
  ['metal', 'fuego', 'Forja'],
  ['caos', 'equilibrio', 'Entropía Armónica'],
  ['creacion', 'destruccion', 'Juicio del Origen'],
  ['creacion', 'equilibrio', 'Génesis Armónica'],
  ['destruccion', 'equilibrio', 'Juicio Final'],
];

// ---------------------------------------------------------------------------
// Utilidades deterministas
// ---------------------------------------------------------------------------
function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
export function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
}
export function shadeHex(hex, amount) {
  const [r, g, b] = hexToRgb(hex);
  if (amount >= 0) return rgbToHex(lerp(r, 255, amount), lerp(g, 255, amount), lerp(b, 255, amount));
  return rgbToHex(r * (1 + amount), g * (1 + amount), b * (1 + amount));
}
export function hexAlpha(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function normalizeLetters(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z]/g, '').toLowerCase();
}

function cap(str) { return str.charAt(0).toUpperCase() + str.slice(1); }
function pick(arr, rng) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
function pairKey(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }

// ---------------------------------------------------------------------------
// Construcción de las 271 fusiones.
// ---------------------------------------------------------------------------
const ALL = ORIGINALS.map(o => ({ ...o }));
export const ELEMENT_MAP = Object.fromEntries(ALL.map(e => [e.id, e]));
const RECIPE_BY_KEY = new Map();
const RECIPE_BY_CHILD = new Map();
const usedNames = new Set(ALL.map(e => e.name.toLowerCase()));

// Registrar fusiones curadas primero, para que existan como receta directa.
const curatedByWave = [];
for (const [a, b, name] of CURATED_FUSIONS) {
  const A = ELEMENT_MAP[a], B = ELEMENT_MAP[b];
  if (!A || !B) continue;
  const key = pairKey(a, b);
  if (RECIPE_BY_KEY.has(key) || usedNames.has(name.toLowerCase())) continue;
  curatedByWave.push({ A, B, name, key });
}

// Coloca las fusiones curadas en la primera oleada.
const WAVE_SIZES = [90, 65, 60, 50, 6];
WAVE_SIZES[0] = FUSION_COUNT - WAVE_SIZES.slice(1).reduce((a, b) => a + b, 0);
// La primera oleada debe alojar todas las curadas; si sobran, se reparten después.
const curatedFirst = curatedByWave.splice(0, Math.min(curatedByWave.length, WAVE_SIZES[0]));

const EPITHETS = ['Prisma', 'Eco', 'Cumbre', 'Abismo', 'Alba', 'Ocaso', 'Fulgor', 'Vórtice', 'Nexo', 'Sello', 'Umbral', 'Destello', 'Legado', 'Vértigo', 'Crisol', 'Aurora', 'Reliquia', 'Juramento'];
let epithetCursor = 0;

function makeFusionName(A, B, seed, wave) {
  const rng = mulberry32(seed);
  let prefix = normalizeLetters(A.roots?.pi || A.name).slice(0, 4);
  let suffix = normalizeLetters(B.roots?.su || B.name).slice(-4);
  if (prefix.length < 2) prefix = normalizeLetters(A.name).slice(0, 3);
  if (suffix.length < 2) suffix = normalizeLetters(B.name).slice(-3);
  let candidate = cap(prefix + suffix);
  if (candidate.length > 14) candidate = cap(prefix + suffix.slice(-3));
  if (!usedNames.has(candidate.toLowerCase())) return candidate;
  // Probar combinaciones más largas / invertidas antes de usar un epíteto.
  const alts = [
    cap(normalizeLetters(A.roots?.pi || A.name).slice(0, 5) + normalizeLetters(B.name).slice(-5)),
    cap(normalizeLetters(A.name).slice(0, 5) + normalizeLetters(B.roots?.su || B.name).slice(-5)),
    cap(normalizeLetters(A.roots?.pi || A.name).slice(0, 3) + cap(suffix) + ''),
    cap(prefix + normalizeLetters(B.roots?.su || B.name).slice(-5)),
  ];
  for (const alt of alts) {
    const clean = alt.replace(/[^A-Za-zÀ-ÿ]/g, '');
    if (clean.length >= 4 && !usedNames.has(clean.toLowerCase())) return clean;
  }
  // Epíteto único: mantiene coherencia con los padres y garantiza unicidad.
  for (let attempt = 0; attempt < EPITHETS.length * 4; attempt++) {
    const e1 = EPITHETS[(epithetCursor + attempt) % EPITHETS.length];
    const e2 = EPITHETS[(Math.floor((epithetCursor + attempt) / EPITHETS.length) + 3) % EPITHETS.length];
    const cand = `${cap(prefix + suffix)} ${e1}` + (Math.floor(attempt / EPITHETS.length) > 0 ? ` ${e2}` : '');
    if (!usedNames.has(cand.toLowerCase())) { epithetCursor += attempt + 1; return cand; }
  }
  return `${cap(prefix + suffix)} ${wave}${Math.floor(rng() * 999)}`;
}

function buildFusion(A, B, forcedName) {
  const index = ALL.length;
  const seed = (hashString(`fusion-${A.id}-${B.id}-${index}`) ^ (index * 2654435761)) >>> 0;
  const rng = mulberry32(seed);
  const wave = 1; // se corrige después por oleada
  let name = forcedName || makeFusionName(A, B, seed, wave);
  if (usedNames.has(name.toLowerCase())) name = makeFusionName(A, B, seed + 7, wave);
  usedNames.add(name.toLowerCase());
  const lexA = themeLexicon(A.primaryTheme), lexB = themeLexicon(B.primaryTheme);
  const t = 0.35 + rng() * 0.3;
  const c1 = mixHex(A.c1, B.c1, t);
  const c2 = rng() < 0.5 ? mixHex(A.c2, B.c2, 0.5) : mixHex(A.c1, B.c2, 0.65);
  const primary = rng() < 0.55 ? A.primaryTheme : B.primaryTheme;
  const primaryKey = themeLexicon(primary).key;
  const themes = [...new Set([...(A.themes || [A.primaryTheme]), ...(B.themes || [B.primaryTheme])])].slice(0, 4);
  const letters = normalizeLetters(name);
  const el = {
    id: `f${index}`,
    index,
    name,
    kind: 'fusion',
    tier: 'fusion',
    primaryTheme: primary,
    themeKey: primaryKey,
    themes,
    c1, c2,
    roots: { pi: letters.slice(0, 4) || 'aura', su: letters.slice(-4) || 'nexo' },
    stats: {
      hp: Math.round((A.stats.hp + B.stats.hp) / 2 * 0.72 + 9 + rng() * 8),
      power: Math.round((A.stats.power + B.stats.power) / 2 * 0.72 + 5 + rng() * 6),
    },
    lore: `Surgió cuando ${A.name} y ${B.name} entrelazaron su esencia. ${primaryKey ? (THEME_LEXICON[primary] || lexA).flavor : lexA.flavor}`,
    isStarter: false,
    price: null,
    fusionOf: [A.id, B.id],
    fusionName: null,
    wave: 1,
    seed,
  };
  el.fusionName = `${A.name} + ${B.name}`;
  ALL.push(el);
  ELEMENT_MAP[el.id] = el;
  RECIPE_BY_KEY.set(pairKey(A.id, B.id), el.id);
  RECIPE_BY_CHILD.set(el.id, [A.id, B.id]);
  return el;
}

// Oleada 1: curadas + pares aleatorios entre originales.
{
  let wave1Count = 0;
  for (const c of curatedFirst) {
    if (RECIPE_BY_KEY.has(c.key)) continue;
    const el = buildFusion(c.A, c.B, c.name);
    el.wave = 1;
    wave1Count++;
  }
  const rng = mulberry32(0x51f15e);
  let guard = 0;
  while (wave1Count < WAVE_SIZES[0] && guard++ < 20000) {
    const ia = Math.floor(rng() * ORIGINAL_COUNT);
    let ib = Math.floor(rng() * ORIGINAL_COUNT);
    if (ia === ib) ib = (ib + 1 + Math.floor(rng() * (ORIGINAL_COUNT - 1))) % ORIGINAL_COUNT;
    const A = ALL[ia], B = ALL[ib];
    const key = pairKey(A.id, B.id);
    if (RECIPE_BY_KEY.has(key)) continue;
    const el = buildFusion(A, B);
    el.wave = 1;
    wave1Count++;
  }
}

// Oleadas 2-5: mezclan fusiones recientes con originales y con otras fusiones.
{
  const rng = mulberry32(0xf0510);
  const waveStartIndices = [ORIGINAL_COUNT, ORIGINAL_COUNT + WAVE_SIZES[0]];
  for (let w = 1; w < WAVE_SIZES.length; w++) {
    const target = WAVE_SIZES[w];
    let made = 0, guard = 0;
    const fusionPool = () => ALL.slice(ORIGINAL_COUNT);
    const recentPool = () => {
      const from = w === 1 ? ORIGINAL_COUNT : waveStartIndices[w - 1];
      const to = ALL.length;
      return ALL.slice(from, Math.max(from + 1, to));
    };
    while (made < target && guard++ < 50000) {
      let A, B;
      const mode = rng();
      if (mode < 0.55) {
        // fusión + original
        const fp = recentPool().length ? recentPool() : fusionPool();
        A = fp[Math.floor(rng() * fp.length)];
        B = ALL[Math.floor(rng() * ORIGINAL_COUNT)];
      } else if (mode < 0.9) {
        // fusión + fusión
        const fp = fusionPool();
        const rp = recentPool().length ? recentPool() : fp;
        A = rp[Math.floor(rng() * rp.length)];
        B = fp[Math.floor(rng() * fp.length)];
      } else {
        // dos originales que aún no se habían combinado
        A = ALL[Math.floor(rng() * ORIGINAL_COUNT)];
        B = ALL[Math.floor(rng() * ORIGINAL_COUNT)];
      }
      if (!A || !B || A.id === B.id) continue;
      const key = pairKey(A.id, B.id);
      if (RECIPE_BY_KEY.has(key)) continue;
      // Al menos un padre debe ser una fusión en oleadas posteriores.
      if (A.kind !== 'fusion' && B.kind !== 'fusion') continue;
      const el = buildFusion(A, B);
      el.wave = w + 1;
      made++;
    }
    waveStartIndices[w] = ALL.length - target;
  }
}

// Verificación de integridad (si algo falla, es preferible detectarlo al cargar).
if (ALL.length !== ORIGINAL_COUNT + FUSION_COUNT) {
  console.warn(`[Elemental Realm] Catálogo incompleto: ${ALL.length} elementos (esperados ${ORIGINAL_COUNT + FUSION_COUNT}).`);
}
{
  const seenNames = new Set();
  const seenRecipes = new Set();
  for (const e of ALL) {
    const key = e.name.toLowerCase();
    if (seenNames.has(key)) console.warn('[Elemental Realm] Nombre duplicado:', e.name);
    seenNames.add(key);
    if (e.kind === 'fusion') {
      const rk = [...e.fusionOf].sort().join('|');
      if (seenRecipes.has(rk)) console.warn('[Elemental Realm] Receta duplicada:', rk);
      seenRecipes.add(rk);
    }
  }
}

// ---------------------------------------------------------------------------
// Habilidades: 6 ataques por elemento (3 iniciales + 3 desbloqueables) y una
// curación opcional. Los nombres son únicos en todo el catálogo.
// ---------------------------------------------------------------------------
const KIND_INFO = {
  bolt: { label: 'Proyectil', desc: 'Lanza un proyectil elemental que impacta a distancia.', cd: [4.0, 5.2], mult: [1.6, 2.15] },
  nova: { label: 'Área', desc: 'Detona una explosión alrededor del objetivo.', cd: [5.8, 7.4], mult: [1.8, 2.4] },
  beam: { label: 'Haz', desc: 'Dispara un haz concentrado que atraviesa la arena.', cd: [7.6, 9.2], mult: [2.05, 2.65] },
  storm: { label: 'Tormenta', desc: 'Invoca impactos encadenados sobre el enemigo.', cd: [9.0, 11.0], mult: [2.55, 3.3] },
  slash: { label: 'Tajo', desc: 'Se impulsa hacia el objetivo y corta con su arma elemental.', cd: [4.8, 6.2], mult: [2.15, 2.85] },
  shield: { label: 'Égida', desc: 'Golpea y envuelve al héroe con un escudo de energía.', cd: [7.2, 9.0], mult: [1.2, 1.7] },
  drain: { label: 'Drenaje', desc: 'Hiere al enemigo y absorbe su energía vital.', cd: [6.0, 7.8], mult: [1.3, 1.85] },
  execute: { label: 'Ejecución', desc: 'Golpe devastador que se potencia contra enemigos heridos.', cd: [9.6, 11.8], mult: [2.35, 3.05] },
};

const usedSkillNames = new Set();
function uniqueSkillName(base, elementName) {
  let name = base.trim();
  if (!usedSkillNames.has(name.toLowerCase())) { usedSkillNames.add(name.toLowerCase()); return name; }
  name = base.includes(' de ') ? `${base} · ${elementName}` : `${base} de ${elementName}`;
  if (!usedSkillNames.has(name.toLowerCase())) { usedSkillNames.add(name.toLowerCase()); return name; }
  let n = 2;
  while (usedSkillNames.has(`${name} ${n}`.toLowerCase())) n++;
  const finalName = `${name} ${n}`;
  usedSkillNames.add(finalName.toLowerCase());
  return finalName;
}

function makeSkillName(kind, lex, rng) {
  const n1 = pick(lex.nouns, rng), n2 = pick(lex.nouns, rng), a1 = pick(lex.adjs, rng), a2 = pick(lex.adjs, rng);
  switch (kind) {
    case 'bolt': return `${n1} ${a1}`;
    case 'nova': return rng() < 0.5 ? `Estallido de ${n1}` : `Onda ${a1}`;
    case 'beam': return rng() < 0.5 ? `Rayo de ${n1}` : `Lanza ${a1}`;
    case 'storm': return rng() < 0.5 ? `Tormenta de ${n1}` : `Danza ${a1}`;
    case 'slash': return rng() < 0.5 ? `Tajo ${a1}` : `Filo de ${n1}`;
    case 'shield': return rng() < 0.5 ? `Égida de ${n1}` : `Manto ${a1}`;
    case 'drain': return rng() < 0.5 ? `Sed de ${n1}` : `Beso ${a1}`;
    case 'execute': return rng() < 0.5 ? `Juicio de ${n1}` : `Verdugo ${a2}`;
    default: return `${n1} ${a1}`;
  }
}

const HEAL_NOUNS = ['Brisa', 'Savia', 'Aurora', 'Plegaria', 'Lágrima', 'Bendición', 'Pulso', 'Rocío', 'Cántico', 'Aliento'];
const HEAL_ADJS = ['Curativa', 'Restauradora', 'Serena', 'Vital', 'Sanadora', 'Eterna', 'Luminosa', 'Profunda', 'Suave', 'Renovadora'];

const BASE_SLOT0 = ['bolt', 'slash', 'drain'];
const BASE_SLOT1 = ['nova', 'storm', 'beam'];
const BASE_SLOT2 = ['shield', 'execute', 'beam', 'nova'];
const ALL_KINDS = ['bolt', 'slash', 'drain', 'nova', 'storm', 'beam', 'shield', 'execute'];

function buildElementSkills(el) {
  const rng = mulberry32((el.seed || hashString(el.id + el.name)) ^ 0x9e3779b9);
  const lex = themeLexicon(el.primaryTheme);
  const wave = el.wave || 0;
  const powerScale = 1 + Math.min(wave, 5) * 0.035;
  const first = pick(BASE_SLOT0, rng);
  const second = pick(BASE_SLOT1, rng);
  let third = pick(BASE_SLOT2, rng);
  if (third === second) third = BASE_SLOT2.find(k => k !== second) || third;
  const order = [first, second, third, ...ALL_KINDS.filter(k => ![first, second, third].includes(k))];
  const attacks = order.slice(0, 6).map((kind, slot) => {
    const info = KIND_INFO[kind];
    const isExtra = slot >= 3;
    const t = rng();
    let mult = lerp(info.mult[0], info.mult[1], t) * powerScale;
    let cd = lerp(info.cd[0], info.cd[1], rng());
    if (isExtra) { mult *= 1.08 + slot * 0.025; cd += 0.4; }
    const hits = kind === 'storm' ? 4 + (rng() < 0.35 ? 1 : 0) : 1;
    const shieldPct = kind === 'shield' ? 0.1 + rng() * 0.08 + wave * 0.008 : 0;
    const drainPct = kind === 'drain' ? 0.22 + rng() * 0.12 : 0;
    const executeBonus = kind === 'execute' ? 0.35 + rng() * 0.25 : 0;
    const skill = {
      slot, kind, name: uniqueSkillName(makeSkillName(kind, lex, rng), el.name),
      mult: Math.round(mult * 100) / 100,
      cooldown: Math.round(cd * 10) / 10,
      hits,
      shieldPct: Math.round(shieldPct * 100) / 100,
      drainPct: Math.round(drainPct * 100) / 100,
      executeBonus: Math.round(executeBonus * 100) / 100,
      unlock: isExtra ? (slot - 2) : 0, // 1,2,3 para los extras
      unlockLevel: isExtra ? [2, 4, 6][slot - 3] : 1,
      unlockCost: isExtra ? [60, 130, 240][slot - 3] : 0,
      label: info.label,
      desc: info.desc,
    };
    return skill;
  });

  // Curación opcional.
  let healing = null;
  const forcedHeal = el.kind === 'original' ? ['agua', 'planta', 'luz', 'vida', 'hada_bicho', 'magia', 'equilibrio', 'creacion'].includes(el.id) ? true : ['fuego', 'oscuridad', 'fuerza', 'muerte', 'destruccion', 'reaper', 'caos', 'pesadilla'].includes(el.id) ? false : null : null;
  const hasHeal = forcedHeal === null ? rng() < lex.healChance : forcedHeal;
  if (hasHeal) {
    const base = `${pick(HEAL_NOUNS, rng)} ${pick(HEAL_ADJS, rng)}`;
    healing = {
      name: uniqueSkillName(base, el.name),
      percent: Math.round((0.2 + rng() * 0.14 + Math.min(wave, 5) * 0.008) * 100) / 100,
      cooldown: Math.round((17 + rng() * 6) * 10) / 10,
      unlockCost: 80,
      unlockLevel: 2,
    };
  }

  el.attacks = attacks;
  el.healing = healing;
  el.passiveData = {
    name: el.passive || `${lex.nouns[0]} de ${el.primaryTheme}`,
    value: 8 + Math.min(wave, 5) * 2 + Math.floor(rng() * 4),
    desc: `+${8 + Math.min(wave, 5) * 2 + Math.floor(rng() * 4)}% de daño cuando su elemento tiene ventaja sobre el enemigo.`,
  };
}

for (const el of ALL) buildElementSkills(el);

// Orden final: originales primero, luego fusiones por oleada.
ALL.sort((a, b) => a.index - b.index);

export const ELEMENTS = ALL;
export const FUSIONS = ALL.filter(e => e.kind === 'fusion');
export const ORIGINAL_ELEMENTS = ALL.filter(e => e.kind === 'original');
export const STATS_TOTAL = ELEMENTS.length;

export function getElement(id) {
  return ELEMENT_MAP[id] || null;
}

export function getFusionRecipe(childId) {
  const r = RECIPE_BY_CHILD.get(childId);
  if (!r) return null;
  return [ELEMENT_MAP[r[0]], ELEMENT_MAP[r[1]]];
}

export function findFusionId(a, b) {
  return RECIPE_BY_KEY.get(pairKey(a, b)) || null;
}

export function elementTierInfo(el) {
  if (el.kind === 'original') return TIER_BY_ID[el.tier];
  return {
    id: 'fusion', name: ['Fusión I', 'Fusión II', 'Fusión III', 'Fusión IV', 'Fusión V'][el.wave - 1] || 'Fusión',
    subtitle: `Oleada ${el.wave}`, color: mixHex(el.c1, '#e9c877', 0.35), level: 1,
    cost: { essence: 0, gems: 0 },
    desc: 'Elemento obtenido en El Alquinst. No se compra ni se consume: se fusiona.',
  };
}

export function elementKeywords(el) {
  const lex = themeLexicon(el.primaryTheme);
  const targets = (ADVANTAGE[el.themeKey] || []).map(k => {
    const t = THEME_BY_KEY[k];
    return t ? k : k;
  });
  return { lex, targets };
}

export function themeDisplayName(key) {
  const found = Object.values(THEME_LEXICON).find(t => t.key === key);
  return found ? Object.keys(THEME_LEXICON).find(n => THEME_LEXICON[n] === found) : key;
}

export function themeColor(key) {
  const entry = Object.entries(THEME_LEXICON).find(([, v]) => v.key === key);
  return entry ? entry[0] : 'Fuego';
}

// Datos útiles para depuración y pruebas automatizadas.
export const CATALOG_INFO = {
  total: ELEMENTS.length,
  originals: ORIGINAL_ELEMENTS.length,
  fusions: FUSIONS.length,
  names: ELEMENTS.map(e => e.name),
  waves: WAVE_SIZES,
  curated: CURATED_FUSIONS.length,
  withHealing: ELEMENTS.filter(e => e.healing).length,
};
