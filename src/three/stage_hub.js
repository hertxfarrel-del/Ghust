// Escena del refugio (hub) y sus variantes de ambiente: tienda, alquinst, entrenamiento y codex.
import * as THREE from 'three';
import { GEO, TAU, add, group, mat, glowMat, glowSprite, orb, skyDome, makeStars, makeMotes, makeFloatingIsland, runeRing, makeMesh } from './utils.js';
import { buildHero } from './hero.js';
import { getElement } from '../data.js';

const MODE_THEME = {
  hub: { top: '#060818', mid: '#17183e', bottom: '#3a2350', rim: '#ffb35c', rim2: '#7a6bff', key: '#ffe2c4', accent: '#ffd98a' },
  codex: { top: '#050a18', mid: '#0e2440', bottom: '#123a52', rim: '#5fd0ff', rim2: '#8a7aff', key: '#dcecff', accent: '#8fe6ff' },
  shop: { top: '#100a06', mid: '#3a1e10', bottom: '#6a3a16', rim: '#ffb347', rim2: '#ff6a2b', key: '#ffe9c8', accent: '#ffcf6a' },
  fusion: { top: '#0c0618', mid: '#2a1048', bottom: '#43165e', rim: '#c05cff', rim2: '#4de0e0', key: '#f0dcff', accent: '#d48aff' },
  training: { top: '#120808', mid: '#341414', bottom: '#5a2418', rim: '#ff7a4d', rim2: '#ffd166', key: '#ffe6d2', accent: '#ff9a5c' },
  battlegrounds: { top: '#10040a', mid: '#310c24', bottom: '#551232', rim: '#ff4d6d', rim2: '#ffb347', key: '#ffe0e6', accent: '#ff7a9a' },
};

export class HubStage {
  constructor(engine) {
    this.engine = engine;
    this.mode = 'hub';
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#0b0b22', 0.022);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 220);
    this.heroKey = '';
    this.build();
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }

  build() {
    const s = this.scene;
    this.sky = skyDome('#060818', '#17183e', '#3a2350'); s.add(this.sky);
    s.add(makeStars(460, { radiusMin: 34, radiusMax: 72, size: 0.4 }));
    this.hemi = new THREE.HemisphereLight('#b7c8ff', '#2a1838', 1.0); s.add(this.hemi);
    this.key = new THREE.DirectionalLight('#ffe2c4', 2.0); this.key.position.set(4, 8, 6); s.add(this.key);
    this.rim = new THREE.PointLight('#ffb35c', 60, 28, 1.6); this.rim.position.set(-4.5, 4, -4); s.add(this.rim);
    this.rim2 = new THREE.PointLight('#7a6bff', 45, 26, 1.6); this.rim2.position.set(5, 3, 2.5); s.add(this.rim2);

    const d = group(s, [0, 0, 0], [0, 0, 0], 'hub-diorama');
    this.diorama = d;
    // Terraza celestial
    const isl = makeFloatingIsland(6.2, { topColor: '#3a3a58', rockColor: '#24233e', depth: 3.8, accent: '#ffd98a' });
    isl.position.y = -0.42; d.add(isl);
    // Suelo de runas
    add(d, GEO.cyl(5.2, 5.4, 0.12, 44), mat('#2f3049', { roughness: 0.62, metalness: 0.35 }), { pos: [0, 0.12, 0] });
    const floorRing = runeRing(4.4, '#ffd98a', { opacity: 0.42, tube: 0.03, ticks: 36, tickLen: 0.26, inner: 0.86 });
    floorRing.rotation.x = Math.PI / 2; floorRing.position.y = 0.2; d.add(floorRing); this.floorRing = floorRing;
    const floorRing2 = runeRing(2.4, '#ffe6b0', { opacity: 0.32, tube: 0.02, ticks: 20, tickLen: 0.18, inner: 0.8 });
    floorRing2.rotation.x = Math.PI / 2; floorRing2.position.y = 0.21; d.add(floorRing2); this.floorRing2 = floorRing2;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      const line = new THREE.Mesh(GEO.box(0.05, 0.015, 2.0), glowMat('#ffd98a', 0.22));
      line.position.set(Math.cos(a) * 3.35, 0.2, Math.sin(a) * 3.35); line.rotation.y = -a + Math.PI / 2; d.add(line);
    }
    // Pedestal del héroe
    const dais = group(d, [-2.35, 0.2, 0.4]);
    this.dais = dais;
    add(dais, GEO.cyl(1.45, 1.62, 0.2, 32), mat('#3c3d5c', { roughness: 0.55, metalness: 0.4 }), { pos: [0, 0.02, 0] });
    add(dais, GEO.cyl(1.25, 1.38, 0.1, 32), mat('#5a5b84', { roughness: 0.45, metalness: 0.45 }), { pos: [0, 0.16, 0] });
    add(dais, GEO.torus(1.34, 0.035, 6, 48), glowMat('#ffd98a', 0.75), { pos: [0, 0.22, 0], rotation: [Math.PI / 2, 0, 0] }).rotation.x = Math.PI / 2;
    const dr = runeRing(1.0, '#ffe6b0', { opacity: 0.55, tube: 0.02, ticks: 16, tickLen: 0.14 });
    dr.rotation.x = Math.PI / 2; dr.position.y = 0.225; dais.add(dr);
    this.heroAnchor = group(dais, [0, 0.23, 0]);
    // Ventanal astral (aro ornamentado)
    const arch = group(d, [-1.2, 3.1, -3.4], [0, 0.22, 0]);
    this.arch = arch;
    const frame = mat('#c9a25a', { roughness: 0.3, metalness: 0.85 }), frameD = mat('#4a4468', { roughness: 0.42, metalness: 0.7 });
    const ag = group(arch);
    ag.add(new THREE.Mesh(GEO.torus(2.45, 0.14, 10, 80), frame));
    const agi = new THREE.Mesh(GEO.torus(2.08, 0.075, 8, 68), frameD); agi.position.z = 0.07; ag.add(agi);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; add(ag, GEO.box(0.14, 0.36, 0.14), i % 2 ? frame : frameD, { pos: [Math.cos(a) * 2.58, Math.sin(a) * 2.58, 0], rot: [0, 0, a] }); }
    this.archMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uC1: { value: new THREE.Color('#ffb35c') }, uC2: { value: new THREE.Color('#4a3a9a') } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec3 uC1; uniform vec3 uC2;
        void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
          float sw = sin(a * 4.0 + r * 8.0 - uTime * 1.6) * 0.5 + 0.5; float sw2 = sin(a * 7.0 - r * 5.0 + uTime) * 0.5 + 0.5;
          vec3 col = mix(uC2, uC1, sw * 0.8); col = mix(col, vec3(1.0, 0.92, 0.78), pow(sw2, 4.0) * 0.6 + (1.0 - r) * 0.3);
          float alpha = smoothstep(1.0, 0.8, r) * (0.32 + 0.3 * sw); gl_FragColor = vec4(col, alpha); }`,
    });
    const disc = new THREE.Mesh(GEO.circle(2.05, 48), this.archMat); disc.position.z = -0.04; arch.add(disc);
    const aglow = glowSprite('#ffcf7a', 7.5, 0.26); aglow.position.set(0, 0, -0.2); arch.add(aglow); this.archGlow = aglow;
    // Planetas lejanos
    const moon = add(s, GEO.sphere(4.2, 28, 20), mat('#2a3a6a', { roughness: 0.8, metalness: 0.1, emissive: '#1a2a5a', emissiveIntensity: 0.6 }), { pos: [-16, 14, -32] });
    const mring = new THREE.Mesh(GEO.torus(6.6, 0.25, 8, 72), mat('#8a7ab0', { roughness: 0.6, transparent: true, opacity: 0.5 })); mring.position.set(-16, 14, -32); mring.rotation.set(1.15, 0.2, 0.3); s.add(mring);
    this.moon = moon; this.moonRing = mring;
    // Columnas y rocas flotantes
    this.floaters = [];
    for (const [x, y, z, r, col, dep] of [[5.2, 4.3, -4.8, 1.15, '#34365a', 1.6], [4.4, 1.9, 3.4, 0.65, '#303354', 0.8], [-5.6, 4.6, -3.2, 0.9, '#34365a', 1.2], [-5.0, 2.1, 2.8, 0.55, '#303354', 0.7], [0.6, 6.2, -6.2, 1.3, '#34365a', 1.8], [6.2, 2.6, -1.2, 0.5, '#303354', 0.6]]) {
      const isl2 = makeFloatingIsland(r, { topColor: col, rockColor: '#23233e', depth: dep, accent: '#ffd98a' });
      isl2.position.set(x, y, z); isl2.userData.baseY = y; isl2.userData.ph = Math.random() * 6; s.add(isl2); this.floaters.push(isl2);
    }
    const pillarMat = mat('#4d4e70', { roughness: 0.7, flatShading: true });
    for (const [x, z, h, tilt] of [[5.9, -2.4, 3.4, -0.08], [-6.4, -2.6, 3.9, 0.07], [3.6, -5.2, 2.4, -0.12]]) {
      const pg = group(s, [x, -0.6, z]);
      add(pg, GEO.cyl(0.36, 0.46, 0.3, 8), pillarMat, { pos: [0, 0.15, 0] });
      add(pg, GEO.cyl(0.28, 0.32, h, 9), pillarMat, { pos: [0, 0.3 + h / 2, 0], cast: true });
      add(pg, GEO.box(0.78, 0.18, 0.78), mat('#6a6b92', { roughness: 0.65, flatShading: true }), { pos: [0, 0.3 + h + 0.09, 0] });
      add(pg, GEO.octa(0.17), glowMat('#ffd98a', 0.85), { pos: [0, 0.3 + h + 0.38, 0] });
      pg.rotation.z = tilt; pg.userData.baseY = -0.6; pg.userData.ph = Math.random() * 6; this.floaters.push(pg);
    }
    // Orbes decorativos del fondo
    this.orbs = [];
    for (let i = 0; i < 5; i++) { const o = orb(['#ffb35c', '#6fb8ff', '#c05cff', '#5fe0b0', '#ff6a8a'][i], '#ffffff', 0.11, 1.5); o.userData.ph = i * 1.3; o.userData.rad = 3.2 + i * 0.35; s.add(o); this.orbs.push(o); }
    // Motes
    this.motes = makeMotes({ count: 95, colors: ['#ffd98a', '#9a8aff', '#7fe6ff'], size: 0.22, area: [12, 7, 9], center: [0, 3.4, -1], speed: 0.22, opacity: 0.75 });
    s.add(this.motes.points);
    this.buildProps();
  }

  buildProps() {
    const s = this.scene;
    this.props = {};
    const place = (name, x, z, y = 0) => { const g = group(s, [x, y, z]); this.props[name] = { g, baseY: y }; return g; };
    // --- HUB: seis monolitos de runas flotando en arco ---
    {
      const g = place('hub', 0, 0);
      const cols = ['#7ee08a', '#6fb8ff', '#ffcf6a', '#c07cff', '#ff8a6a', '#ff6a9a'];
      for (let i = 0; i < 6; i++) {
        const a = -0.6 + i * 2.1;
        const mg = group(g, [Math.cos(a) * 2.2 + 4.2, 2.6 + Math.sin(i * 1.3) * 0.55, -1.2 + Math.sin(a) * 1.6]);
        add(mg, GEO.octa(0.34, 0), mat('#3a3c62', { roughness: 0.35, metalness: 0.5, flatShading: true }), { scale: [0.62, 1.9, 0.62], cast: true });
        add(mg, GEO.octa(0.2, 0), glowMat(cols[i], 0.85), { scale: [0.55, 1.3, 0.55], pos: [0, 0, 0.18] });
        add(mg, GEO.torus(0.4, 0.03, 5, 22), glowMat(cols[i], 0.6), { rot: [Math.PI / 2, 0, 0] });
        mg.userData.ph = i * 1.1; mg.userData.baseY = mg.position.y; mg.userData.col = cols[i];
      }
    }
    // --- SHOP: farolillos, monedas y cofre ---
    {
      const g = place('shop', 0, 0);
      for (const [x, y, z] of [[3.6, 4.3, -1.2], [6.2, 3.6, -2.4], [1.6, 4.8, -3.0], [5.2, 5.0, -3.8]]) {
        const lg = group(g, [x, y, z]);
        add(lg, GEO.capsule(0.03, 0.9, 3, 6), mat('#3a2a1a', { roughness: 0.8 }), { pos: [0, 0.6, 0] });
        add(lg, GEO.sphere(0.26, 14, 10), mat('#ffb347', { emissive: '#ff9a2e', emissiveIntensity: 1.9, roughness: 0.4 }), { pos: [0, -0.12, 0], scale: [1, 1.25, 1] });
        add(lg, GEO.cyl(0.17, 0.2, 0.08, 10), mat('#e8c877', { metalness: 0.85, roughness: 0.3 }), { pos: [0, 0.24, 0] });
        add(lg, GEO.cyl(0.17, 0.2, 0.08, 10), mat('#e8c877', { metalness: 0.85, roughness: 0.3 }), { pos: [0, -0.42, 0] });
        const gl = glowSprite('#ffb347', 2.2, 0.5); lg.add(gl); lg.userData.ph = Math.random() * 6; lg.userData.baseY = y;
      }
      for (let i = 0; i < 7; i++) {
        const cg = group(g, [0, 0, 0]);
        add(cg, GEO.cyl(0.22, 0.22, 0.05, 20), mat('#ffd166', { metalness: 0.92, roughness: 0.22, emissive: '#a06a10', emissiveIntensity: 0.45 }), { rot: [Math.PI / 2, 0, 0] });
        add(cg, GEO.torus(0.2, 0.025, 5, 20), mat('#fff0b0', { metalness: 0.9, roughness: 0.2 }), {});
        add(cg, GEO.octa(0.08, 0), mat('#ffe9a8', { metalness: 0.9, roughness: 0.2 }), { pos: [0, 0, 0.04], scale: [1, 1.3, 0.4] });
        cg.userData.orbit = { r: 2.2 + (i % 3) * 0.55, h: 1.5 + i * 0.42, sp: 0.55 + i * 0.08, ph: i * 0.9, cx: 4.6, cz: -1.0 };
      }
      // Cofre
      const chest = group(g, [5.8, 0.5, 0.2], [0, -0.5, 0]);
      add(chest, GEO.box(1.1, 0.62, 0.72), mat('#6a3f22', { roughness: 0.7 }), { cast: true });
      add(chest, GEO.cyl(0.36, 0.36, 1.1, 14, 1, false, 0, Math.PI), mat('#7a4a28', { roughness: 0.7 }), { rot: [0, 0, Math.PI / 2], pos: [0, 0.3, 0] });
      for (const sx of [-0.36, 0.36]) add(chest, GEO.box(0.12, 0.68, 0.76), mat('#ffcf6a', { metalness: 0.9, roughness: 0.25 }), { pos: [sx, 0.02, 0] });
      add(chest, GEO.box(0.18, 0.2, 0.1), mat('#ffcf6a', { metalness: 0.9, roughness: 0.25 }), { pos: [0, 0.06, 0.38] });
      const cgl = glowSprite('#ffb347', 2.4, 0.4); cgl.position.set(0, 0.3, 0); chest.add(cgl);
      // Estandartes cálidos
      for (let i = 0; i < 3; i++) add(g, GEO.box(0.5, 2.2, 0.05), mat('#7a2f1a', { roughness: 0.8 }), { pos: [2.4 + i * 1.8, 3.6, -3.8], rot: [0, 0.1 * (i - 1), 0.05 * (i - 1)] });
    }
    // --- FUSION: caldero astral ---
    {
      const g = place('fusion', 0, 0);
      const al = group(g, [5.0, 1.2, -0.4], [0.35, 0.4, 0.3]);
      al.add(new THREE.Mesh(GEO.torus(1.25, 0.09, 10, 56), mat('#4a3a6a', { roughness: 0.3, metalness: 0.8 })));
      al.add(new THREE.Mesh(GEO.torus(0.95, 0.045, 8, 48), glowMat('#d48aff', 0.8)));
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; add(al, GEO.octa(0.12, 0), glowMat(i % 2 ? '#d48aff' : '#5fe6e6', 0.9), { pos: [Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0], scale: [1, 1, 0.5] }); }
      const swirl = new THREE.Mesh(GEO.circle(1.15, 40), new THREE.MeshBasicMaterial({ color: '#c05cff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      al.add(swirl); al.userData.spin = 1;
      for (let i = 0; i < 4; i++) { const rg = group(g, [5.0, 1.2, -0.4]); rg.add(new THREE.Mesh(GEO.torus(1.6 + i * 0.35, 0.035, 6, 56), glowMat(i % 2 ? '#d48aff' : '#5fe6e6', 0.55))); rg.userData.tilt = i * 0.6; rg.userData.sp = (i % 2 ? -1 : 1) * (0.3 + i * 0.15); }
      for (let i = 0; i < 5; i++) { const o = orb(i % 2 ? '#d48aff' : '#5fe6e6', '#ffffff', 0.14, 1.5); o.userData.orbit = { r: 1.5 + (i % 2) * 0.5, h: 1.3 + i * 0.45, sp: 0.9 + i * 0.16, ph: i * 1.1, cx: 5.0, cz: -0.4 }; g.add(o); }
      for (let i = 0; i < 3; i++) add(g, GEO.capsule(0.5, 2.2, 4, 12), mat('#3a2a5e', { roughness: 0.5 }), { pos: [3.4 + i * 1.5, 0.6, 0.9 + (i % 2) * 0.5], rot: [0.2, 0, 0.15 * (i - 1)] });
    }
    // --- ENTRENAMIENTO: maniquí, armas y brasero ---
    {
      const g = place('training', 0, 0);
      const wood = mat('#5a3a24', { roughness: 0.85 }), steel = mat('#cfd6e4', { roughness: 0.25, metalness: 0.92 });
      // Rack de armas
      const rack = group(g, [5.8, 0.45, -1.2], [0, -0.5, 0]);
      add(rack, GEO.box(2.0, 0.14, 0.2), wood, { pos: [0, 2.2, 0] });
      for (const sx of [-0.9, 0.9]) add(rack, GEO.box(0.16, 2.4, 0.2), wood, { pos: [sx, 1.2, 0] });
      for (let i = 0; i < 4; i++) {
        const sw = group(rack, [-0.66 + i * 0.44, 0.1, 0.14], [0, 0, (i - 1.5) * 0.06]);
        add(sw, GEO.cyl(0.035, 0.045, 0.5, 7), mat('#3a2618', { roughness: 0.8 }), { pos: [0, 0.25, 0] });
        add(sw, GEO.box(0.24, 0.06, 0.08), mat('#e8c877', { metalness: 0.9, roughness: 0.25 }), { pos: [0, 0.52, 0] });
        add(sw, GEO.box(0.13, 1.7, 0.05), steel, { pos: [0, 1.42, 0], cast: true });
      }
      // Maniquí de entrenamiento
      const dum = group(g, [6.3, 0.5, 1.3], [0, -0.7, 0]);
      add(dum, GEO.cyl(0.09, 0.12, 1.5, 8), wood, { pos: [0, 0.75, 0] });
      add(dum, GEO.sphere(0.42, 14, 10), mat('#c9a25a', { roughness: 0.85 }), { pos: [0, 1.35, 0], scale: [0.9, 1.3, 0.9], cast: true });
      add(dum, GEO.cyl(0.42, 0.42, 0.12, 20), wood, { pos: [0, 2.2, 0], rot: [Math.PI / 2, 0, 0] });
      add(dum, GEO.torus(0.48, 0.06, 6, 24), mat('#ffcf6a', { metalness: 0.85, roughness: 0.3 }), { pos: [0, 2.2, 0.05] });
      add(dum, GEO.sphere(0.28, 12, 9), mat('#d8b26a', { roughness: 0.85 }), { pos: [0, 2.78, 0] });
      for (const sx of [-1, 1]) add(dum, GEO.cyl(0.07, 0.07, 1.0, 7), wood, { pos: [sx * 0.5, 2.1, 0], rot: [0, 0, Math.PI / 2] });
      add(dum, GEO.box(0.7, 0.5, 0.07), mat('#7a2f1a', { roughness: 0.8 }), { pos: [0, 1.32, 0.32] });
      // Braseros
      for (const [x, z] of [[3.4, 1.0], [7.0, -1.9]]) {
        const br = group(g, [x, 0.4, z]);
        add(br, GEO.cyl(0.3, 0.42, 0.16, 12), mat('#3a3644', { roughness: 0.5, metalness: 0.6 }), { pos: [0, 0.1, 0] });
        add(br, GEO.cyl(0.14, 0.2, 0.9, 8), mat('#4a4658', { roughness: 0.5, metalness: 0.6 }), { pos: [0, 0.65, 0] });
        add(br, GEO.cyl(0.46, 0.28, 0.3, 14), mat('#2e2a38', { roughness: 0.5, metalness: 0.7 }), { pos: [0, 1.2, 0] });
        for (let k = 0; k < 3; k++) add(br, GEO.cone(0.18 - k * 0.04, 0.7 - k * 0.12, 7), mat(k === 0 ? '#ff7a3d' : '#ffd166', { emissive: k === 0 ? '#ff5a1e' : '#ffd166', emissiveIntensity: 2.0, roughness: 0.4 }), { pos: [(k - 1) * 0.12, 1.7 + k * 0.06, (k % 2) * 0.08 - 0.04] });
        const gl = glowSprite('#ff7a3d', 2.8, 0.5); gl.position.set(0, 1.7, 0); br.add(gl); br.userData.ph = Math.random() * 6; br.userData.baseY = 0.4;
      }
    }
    // --- CODEX: libros y pergaminos flotantes ---
    {
      const g = place('codex', 0, 0);
      const books = [];
      for (let i = 0; i < 7; i++) {
        const bg = group(g, [0, 0, 0]);
        const cover = mat(['#2f4a8a', '#5a2a7a', '#1f6a6a', '#7a3a2a', '#3a3a6a'][i % 5], { roughness: 0.65 });
        const page = mat('#f4ecd4', { roughness: 0.8 });
        add(bg, GEO.box(0.62, 0.08, 0.46), cover, { pos: [0, 0, 0], cast: true });
        add(bg, GEO.box(0.56, 0.07, 0.4), page, { pos: [0, 0.06, 0] });
        for (const sx of [-1, 1]) {
          add(bg, GEO.box(0.28, 0.07, 0.4), cover, { pos: [sx * 0.3, 0.03, 0], rot: [0, 0, sx * 0.35] });
          add(bg, GEO.box(0.25, 0.05, 0.35), page, { pos: [sx * 0.29, 0.09, 0], rot: [0, 0, sx * 0.35] });
        }
        add(bg, GEO.box(0.05, 0.1, 0.46), mat('#e8c877', { metalness: 0.85, roughness: 0.3 }), {});
        bg.userData.orbit = { r: 1.7 + (i % 3) * 0.5, h: 1.4 + i * 0.42, sp: (i % 2 ? -1 : 1) * (0.45 + i * 0.06), ph: i * 0.9, cx: 4.8, cz: -0.8 };
        books.push(bg);
      }
      for (let i = 0; i < 4; i++) { const o = orb(['#6fb8ff', '#b7a6ff', '#ffd98a', '#7fe6ff'][i], '#ffffff', 0.12, 1.5); o.userData.orbit = { r: 1.2 + (i % 2) * 0.6, h: 1.0 + i * 0.6, sp: 0.6 + i * 0.1, ph: i * 1.3, cx: 4.8, cz: -0.8 }; g.add(o); }
      // Globo / constelación
      const globe = group(g, [5.2, 3.0, -2.4]);
      globe.add(new THREE.Mesh(GEO.torus(1.25, 0.035, 6, 48), glowMat('#8fe6ff', 0.6)));
      globe.children[0].rotation.x = 1.1;
      const g2 = new THREE.Mesh(GEO.torus(1.25, 0.035, 6, 48), glowMat('#8fe6ff', 0.45)); g2.rotation.x = 0.5; g2.rotation.y = 0.7; globe.add(g2);
      const g3 = new THREE.Mesh(GEO.torus(1.25, 0.035, 6, 48), glowMat('#b7a6ff', 0.45)); g3.rotation.y = 1.2; globe.add(g3);
      for (let i = 0; i < 9; i++) { const a = i * 2.2; add(globe, GEO.octa(0.075, 0), glowMat('#cfefff', 0.9), { pos: [Math.cos(a) * (0.3 + (i % 3) * 0.28), Math.sin(i * 1.7) * 0.8, Math.sin(a) * (0.3 + (i % 3) * 0.28)] }); }
      globe.userData.spin = 0.3;
    }
    this.setMode('hub');
  }

  setMode(mode) {
    this.mode = MODE_THEME[mode] ? mode : 'hub';
    const th = MODE_THEME[this.mode];
    this.sky.material.uniforms.uTop.value.set(th.top);
    this.sky.material.uniforms.uMid.value.set(th.mid);
    this.sky.material.uniforms.uBottom.value.set(th.bottom);
    this.scene.fog.color.set(th.mid);
    this.rim.color.set(th.rim); this.rim2.color.set(th.rim2); this.key.color.set(th.key);
    this.archMat.uniforms.uC1.value.set(th.rim); this.archMat.uniforms.uC2.value.set(th.rim2);
    this.archGlow.material.color.set(th.rim);
    this.key.intensity = this.mode === 'hub' ? 2.0 : 1.75;
    this.hemi.intensity = this.mode === 'shop' ? 0.85 : 1.0;
    this.motes.points.material.opacity = 0.75;
    for (const [name, p] of Object.entries(this.props)) p.g.visible = name === this.mode;
    // En modos de panel, el héroe se desplaza más a la izquierda
    this.applyLayout();
  }

  setHero(kind, el) {
    const key = `${kind}:${el.id}`;
    if (key === this.heroKey && this.hero) return;
    this.heroKey = key;
    if (this.hero) this.heroAnchor.remove(this.hero);
    this.hero = buildHero(kind, el);
    this.hero.rotation.y = 0.1;
    this.heroAnchor.add(this.hero);
    const th = MODE_THEME.hub;
    this.rim2.color.set(el.c2);
    this.floorRing.children.forEach(ch => { if (ch.material && ch.material.color && this.mode === 'hub') ch.material.color.set(el.c2); });
  }

  enter(params = {}) {
    if (params.kind && params.el) this.setHero(params.kind, params.el);
    this.setMode(params.mode || 'hub');
    this.t = 0;
  }

  resize(w, h, aspect) { this.applyLayout(w, h, aspect); }

  applyLayout(w = window.innerWidth, h = window.innerHeight, aspect = w / h) {
    const cam = this.camera; cam.aspect = aspect;
    const mobile = w < 880;
    const narrow = aspect < 1.0;
    const d = this.diorama;
    if (mobile) {
      cam.fov = 44;
      d.position.set(0, 0, 0); d.scale.setScalar(narrow ? 0.86 : 0.8);
      cam.position.set(0, 3.0, 13.6); this.look = new THREE.Vector3(0, 2.2, 0);
      this.dais.position.set(narrow ? 0 : -1.3, 0.2, -0.4);
    } else {
      cam.fov = 38;
      d.scale.setScalar(1);
      if (w < 1200) { cam.position.set(0, 2.7, 11.0); this.look = new THREE.Vector3(0, 2.05, 0); this.dais.position.set(-2.0, 0.2, 0.4); }
      else { cam.position.set(0, 2.55, 9.9); this.look = new THREE.Vector3(0, 2.0, 0); this.dais.position.set(-2.45, 0.2, 0.4); }
    }
    this.camBase = { x: cam.position.x, y: cam.position.y, z: cam.position.z };
    cam.lookAt(this.look); cam.updateProjectionMatrix();
  }

  update(dt, t, pointer) {
    this.t += dt;
    const rig = this.hero?.userData.rig; if (rig) rig.update(dt, t);
    this.archMat.uniforms.uTime.value = t;
    this.floorRing.rotation.z = t * 0.03 + (this.mode === 'fusion' ? t * 0.25 : 0);
    this.floorRing2.rotation.z = -t * 0.06;
    this.arch.rotation.y = 0.22 + Math.sin(t * 0.3) * 0.06;
    this.archGlow.material.opacity = 0.22 + Math.sin(t * 1.8) * 0.06;
    this.moon.rotation.y = t * 0.02; this.moonRing.rotation.z = 0.3 + t * 0.03;
    this.floaters.forEach((f, i) => { f.position.y = (f.userData.baseY ?? 0) + Math.sin(t * 0.6 + (f.userData.ph || i)) * 0.18; });
    this.orbs.forEach((o, i) => { const a = t * 0.25 + o.userData.ph; o.position.set(Math.cos(a) * o.userData.rad, 3.2 + Math.sin(t * 1.1 + o.userData.ph) * 0.6 + i * 0.2, Math.sin(a) * o.userData.rad - 2); });
    this.motes.update(dt, t);
    // Props animados
    const hubProp = this.props.hub?.g;
    if (hubProp && hubProp.visible) hubProp.children.forEach(ch => { ch.position.y = (ch.userData.baseY ?? ch.position.y) + Math.sin(t * 1.0 + (ch.userData.ph || 0)) * 0.16; ch.rotation.y = Math.sin(t * 0.5 + (ch.userData.ph || 0)) * 0.4; });
    const shopProp = this.props.shop?.g;
    if (shopProp && shopProp.visible) shopProp.children.forEach(ch => {
      if (ch.userData.orbit) { const o = ch.userData.orbit, a = t * o.sp + o.ph; ch.position.set(o.cx + Math.cos(a) * o.r, o.h + Math.sin(t * 1.4 + o.ph) * 0.2, o.cz + Math.sin(a) * o.r); ch.rotation.y = t * 1.3 + o.ph; }
      else if (ch.userData.baseY !== undefined) ch.position.y = ch.userData.baseY + Math.sin(t * 1.1 + ch.userData.ph) * 0.1;
    });
    const fus = this.props.fusion?.g;
    if (fus && fus.visible) fus.children.forEach((ch, i) => {
      if (ch.userData.orbit) { const o = ch.userData.orbit, a = t * o.sp + o.ph; ch.position.set(o.cx + Math.cos(a) * o.r, o.h + Math.sin(t * 1.5 + o.ph) * 0.22, o.cz + Math.sin(a) * o.r); }
      else if (ch.userData.spin) ch.rotation.z = t * 0.4;
      else if (ch.userData.sp !== undefined && ch.userData.tilt !== undefined) { ch.rotation.y = t * ch.userData.sp; ch.rotation.x = ch.userData.tilt + Math.sin(t * 0.6 + ch.userData.tilt) * 0.4; }
    });
    const tr = this.props.training?.g;
    if (tr && tr.visible) tr.children.forEach(ch => { if (ch.userData.baseY !== undefined) ch.scale.setScalar(1 + Math.sin(t * 7 + ch.userData.ph) * 0.04); });
    const cx = this.props.codex?.g;
    if (cx && cx.visible) cx.children.forEach(ch => {
      if (ch.userData.orbit) { const o = ch.userData.orbit, a = t * o.sp + o.ph; ch.position.set(o.cx + Math.cos(a) * o.r, o.h + Math.sin(t * 1.2 + o.ph) * 0.25, o.cz + Math.sin(a) * o.r); ch.rotation.y = a + Math.PI / 2; ch.rotation.z = Math.sin(t * 1.4 + o.ph) * 0.15; }
      else if (ch.userData.spin) ch.rotation.y = t * ch.userData.spin;
    });
    const cam = this.camera, base = this.camBase || { x: 0, y: 2.6, z: 10 };
    const px = pointer ? pointer.x : 0, py = pointer ? pointer.y : 0;
    cam.position.x += ((base.x + px * 0.35) - cam.position.x) * Math.min(1, dt * 2.5);
    cam.position.y += ((base.y - py * 0.15) - cam.position.y) * Math.min(1, dt * 2.5);
    cam.lookAt(this.look);
  }
}
