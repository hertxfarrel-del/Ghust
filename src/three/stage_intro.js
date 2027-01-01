// Escena de portada y creación de personaje: diorama celestial con el héroe.
import * as THREE from 'three';
import { GEO, TAU, add, group, mat, glowMat, glowSprite, orb, skyDome, makeStars, makeMotes, makeFloatingIsland, runeRing, clamp, damp } from './utils.js';
import { buildHero } from './hero.js';
import { getElement } from '../data.js';

export class IntroStage {
  constructor(engine) {
    this.engine = engine;
    this.mode = 'landing';
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#0a0d22', 0.024);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    this.heroKind = 'guerrero';
    this.heroEl = getElement('fuego');
    this.previewKey = '';
    this.build();
    this.resize(window.innerWidth, window.innerHeight, window.innerWidth / window.innerHeight);
  }

  build() {
    const s = this.scene;
    s.add(skyDome('#060818', '#1a1740', '#3a1e52'));
    s.add(makeStars(520, { radiusMin: 32, radiusMax: 70, size: 0.42 }));
    s.add(new THREE.HemisphereLight('#b7c8ff', '#2a1838', 1.05));
    const key = new THREE.DirectionalLight('#ffe2b8', 2.1); key.position.set(4, 8, 6); s.add(key);
    const rim = new THREE.PointLight('#7a6bff', 55, 26, 1.6); rim.position.set(-5, 4, -4); s.add(rim);
    const rim2 = new THREE.PointLight('#ff8a4d', 40, 22, 1.7); rim2.position.set(5, 2.5, 3); s.add(rim2);
    this.rim = rim; this.rim2 = rim2;

    // Diorama
    const d = group(s, [0, 0, 0], [0, 0, 0], 'diorama');
    this.diorama = d;
    const island = makeFloatingIsland(3.5, { topColor: '#2a3f4a', rockColor: '#2c2a44', depth: 3.4, accent: '#ffd98a' });
    island.position.y = -0.35; d.add(island);
    // Pedestal circular
    add(d, GEO.cyl(1.15, 1.3, 0.18, 28), mat('#3a3d55', { roughness: 0.6, metalness: 0.4 }), { pos: [0, 0.17, 0.15] });
    add(d, GEO.cyl(1.02, 1.08, 0.08, 28), mat('#575b7a', { roughness: 0.5, metalness: 0.45 }), { pos: [0, 0.28, 0.15] });
    const rr = runeRing(1.12, '#ffd98a', { opacity: 0.7, tube: 0.022, ticks: 20, tickLen: 0.16 });
    rr.rotation.x = Math.PI / 2; rr.position.set(0, 0.34, 0.15); d.add(rr); this.runeRing = rr;

    // Portal ornamentado
    const portal = group(d, [0, 2.35, -2.35], [0, 0, 0], 'portal');
    this.portal = portal;
    const frameMat = mat('#c9a25a', { roughness: 0.3, metalness: 0.85 });
    const frameD = mat('#5a4a6a', { roughness: 0.4, metalness: 0.7 });
    const ringG = group(portal, [0, 0, 0]);
    const outer = new THREE.Mesh(GEO.torus(2.25, 0.13, 10, 72), frameMat); ringG.add(outer);
    const inner = new THREE.Mesh(GEO.torus(1.92, 0.07, 8, 64), frameD); inner.position.z = 0.06; ringG.add(inner);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const spike = add(ringG, GEO.cone(0.1, i % 2 ? 0.36 : 0.24, 5), i % 2 ? frameMat : frameD, { pos: [Math.cos(a) * 2.36, Math.sin(a) * 2.36, 0], rot: [0, 0, a - Math.PI / 2] });
      if (i % 2 === 0) add(ringG, GEO.octa(0.1), glowMat('#ffe6a8', 0.9), { pos: [Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0.12] });
    }
    // Interior del portal (vórtice)
    const vortexMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uC1: { value: new THREE.Color('#ffb347') }, uC2: { value: new THREE.Color('#7a5cff') }, uC3: { value: new THREE.Color('#fff3d0') } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
        void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
          float sw = sin(a * 3.0 + r * 9.0 - uTime * 2.2) * 0.5 + 0.5; float sw2 = sin(a * 5.0 - r * 6.0 + uTime * 1.4) * 0.5 + 0.5;
          vec3 col = mix(uC2, uC1, sw); col = mix(col, uC3, pow(sw2, 3.0) * 0.7 + (1.0 - r) * 0.35);
          float alpha = smoothstep(1.0, 0.72, r) * (0.42 + 0.38 * sw); gl_FragColor = vec4(col, alpha); }`,
    });
    const vortex = new THREE.Mesh(GEO.circle(1.86, 48), vortexMat); vortex.position.z = -0.03; portal.add(vortex);
    this.vortexMat = vortexMat;
    const pglow = glowSprite('#ffcf7a', 6.5, 0.32); pglow.position.set(0, 0, -0.15); portal.add(pglow); this.portalGlow = pglow;

    // Columnas flotantes
    this.pillars = [];
    const mkPillar = (x, z, h, tilt, col = '#6a6688') => {
      const pg = group(d, [x, 0, z]);
      const base = group(pg, [0, 0.1, 0]);
      add(base, GEO.cyl(0.34, 0.42, 0.22, 8), mat('#4a4664', { roughness: 0.8, flatShading: true }), { pos: [0, 0, 0] });
      add(base, GEO.cyl(0.26, 0.3, h, 8), mat(col, { roughness: 0.72, flatShading: true }), { pos: [0, 0.5 + h / 2, 0], cast: true });
      add(base, GEO.box(0.72, 0.16, 0.72), mat('#6f6a8a', { roughness: 0.7, flatShading: true }), { pos: [0, 0.5 + h + 0.08, 0] });
      add(base, GEO.octa(0.16), glowMat('#ffd98a', 0.85), { pos: [0, 0.5 + h + 0.34, 0] });
      base.rotation.z = tilt; base.userData.ph = Math.random() * 6;
      this.pillars.push(base);
      return pg;
    };
    mkPillar(-4.3, -1.4, 2.7, 0.12); mkPillar(4.4, -1.6, 2.2, -0.16); mkPillar(-5.6, 1.2, 1.3, 0.28, '#565274'); mkPillar(5.7, 0.9, 1.6, -0.22, '#565274');
    // Islas flotantes pequeñas
    for (const [x, y, z, r] of [[-4.6, 3.6, -4.6, 1.05], [4.8, 4.3, -5.2, 1.25], [-3.4, 5.6, -6.5, 0.7], [3.2, 2.9, 2.6, 0.6], [-5.2, 1.5, 2.8, 0.55]]) {
      const isl = makeFloatingIsland(r, { topColor: '#2f3b5a', rockColor: '#2a2646', depth: r * 1.2, accent: '#ffd98a' });
      isl.position.set(x, y, z); isl.userData.baseY = y; isl.userData.ph = Math.random() * 6; d.add(isl); this.pillars.push(isl);
    }
    // Orbes elementales flotantes
    this.orbs = [];
    const ocols = [['#ff7a3d', '#ffd166'], ['#43b6ff', '#b8f0ff'], ['#62e67f', '#e8ff9a']];
    ocols.forEach(([a, b], i) => {
      const o = orb(a, b, 0.17, 1.6);
      o.userData.base = new THREE.Vector3(Math.cos(i * 2.1 + 0.4) * 2.5, 2.9 + i * 0.35, Math.sin(i * 2.1 + 0.4) * 1.8 + 0.4);
      o.userData.ph = i * 2.1;
      d.add(o); this.orbs.push(o);
    });
    // Motes
    this.motes = makeMotes({ count: 80, colors: ['#ffd98a', '#ff8a4d', '#8a7aff'], size: 0.26, area: [11, 6, 8], center: [0, 3, -1], speed: 0.24, opacity: 0.8 });
    s.add(this.motes.points);

    // Héroe
    this.heroAnchor = group(d, [0, 0.32, 0.15]);
    this.setPreview('guerrero', getElement('fuego'));
  }

  setPreview(kind, el) {
    const key = `${kind}:${el.id}`;
    if (key === this.previewKey && this.hero) return;
    this.previewKey = key;
    this.heroKind = kind; this.heroEl = el;
    if (this.hero) { this.heroAnchor.remove(this.hero); this.hero = null; }
    const hero = buildHero(kind, el);
    hero.rotation.y = -0.18;
    this.hero = hero; this.heroAnchor.add(hero);
    // Colores del diorama
    const c1 = el.c1, c2 = el.c2;
    this.vortexMat.uniforms.uC1.value.set(c1);
    this.vortexMat.uniforms.uC2.value.set(mix('#3a2a8a', c1, 0.35));
    this.rim.color.set(mix('#7a6bff', c2, 0.4));
    this.rim2.color.set(c1);
    this.runeRing.children.forEach(ch => { if (ch.material && ch.material.color) ch.material.color.set(c2); });
    this.orbs[0].userData.core.material.color.set('#ff7a3d'); this.orbs[0].userData.core.material.emissive.set('#ff7a3d');
    this.orbs[1].userData.core.material.color.set('#43b6ff'); this.orbs[1].userData.core.material.emissive.set('#43b6ff');
    this.orbs[2].userData.core.material.color.set('#62e67f'); this.orbs[2].userData.core.material.emissive.set('#62e67f');
    // El orbe del elemento elegido crece
    const ids = ['fuego', 'agua', 'planta'];
    const idx = ids.indexOf(el.id);
    this.orbs.forEach((o, i) => { o.userData.active = i === idx; });
  }

  enter(params = {}) {
    this.mode = params.mode || 'landing';
    if (params.preview) this.setPreview(params.preview.kind, params.preview.el);
    if (params.mode === 'landing' && !params.preview && this.hero) {
      // usuario con partida guardada: mostrar su héroe
      if (params.saved) this.setPreview(params.saved.kind, params.saved.el);
    }
    this.applyLayout();
    this.stageT = 0;
  }

  resize(w, h, aspect) { this.applyLayout(w, h, aspect); }

  applyLayout(w = window.innerWidth, h = window.innerHeight, aspect = w / h) {
    const mobile = w < 860, narrow = aspect < 1.0;
    const cam = this.camera;
    cam.aspect = aspect; cam.fov = mobile ? 42 : 40;
    const d = this.diorama;
    if (mobile) {
      if (this.mode === 'create') {
        d.position.set(0, 0.75, 0); d.scale.setScalar(0.92);
        cam.position.set(0, 3.0, 12.6); this.look = new THREE.Vector3(0, 2.45, 0);
      } else {
        d.position.set(0, -1.55, 0); d.scale.setScalar(narrow ? 0.92 : 0.8);
        cam.position.set(0, 3.4, 13.2); this.look = new THREE.Vector3(0, 2.6, 0);
      }
    } else if (w < 1180) {
      if (this.mode === 'create') { d.position.set(-2.2, -0.5, 0); d.scale.setScalar(0.95); cam.position.set(0, 2.6, 10.6); this.look = new THREE.Vector3(0, 2.05, 0); }
      else { d.position.set(1.9, -0.5, 0); d.scale.setScalar(0.95); cam.position.set(0, 2.6, 10.6); this.look = new THREE.Vector3(0.2, 2.05, 0); }
    } else {
      if (this.mode === 'create') { d.position.set(-2.55, -0.55, 0); d.scale.setScalar(1.0); cam.position.set(0, 2.55, 10.0); this.look = new THREE.Vector3(0, 2.05, 0); }
      else { d.position.set(2.15, -0.55, 0); d.scale.setScalar(1.0); cam.position.set(0, 2.55, 10.0); this.look = new THREE.Vector3(0.25, 2.02, 0); }
    }
    this.camBase = { x: cam.position.x, y: cam.position.y, z: cam.position.z };
    cam.lookAt(this.look);
    cam.updateProjectionMatrix();
  }

  update(dt, t, pointer) {
    const rig = this.hero?.userData.rig;
    if (rig) rig.update(dt, t);
    this.vortexMat.uniforms.uTime.value = t;
    this.runeRing.rotation.z = t * 0.1;
    this.portal.rotation.y = Math.sin(t * 0.35) * 0.07;
    this.portalGlow.material.opacity = 0.26 + Math.sin(t * 2.1) * 0.07;
    this.pillars.forEach((p, i) => { p.position.y = (p.userData.baseY ?? 0) + Math.sin(t * 0.7 + (p.userData.ph || i)) * 0.16; });
    this.orbs.forEach((o, i) => {
      const b = o.userData.base, a = t * 0.35 + o.userData.ph;
      o.position.set(b.x + Math.cos(a) * 0.35, b.y + Math.sin(t * 1.2 + o.userData.ph) * 0.22, b.z + Math.sin(a) * 0.35);
      const s = (o.userData.active ? 1.45 : 0.9) + Math.sin(t * 2 + i) * 0.08;
      o.scale.setScalar(s);
    });
    this.motes.update(dt, t);
    this.heroAnchor.rotation.y = Math.sin(t * 0.45) * 0.22;
    // Parallax suave de cámara
    const cam = this.camera;
    const px = pointer ? pointer.x : 0, py = pointer ? pointer.y : 0;
    const base = this.camBase || { x: 0, y: 2.55, z: 10 };
    cam.position.x += ((base.x + px * 0.45) - cam.position.x) * Math.min(1, dt * 3);
    cam.position.y += ((base.y - py * 0.2) - cam.position.y) * Math.min(1, dt * 3);
    cam.lookAt(this.look);
  }
}

function mix(a, b, t) {
  const A = new THREE.Color(a), B = new THREE.Color(b);
  return A.lerp(B, t);
}
