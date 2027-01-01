import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------------------
// Materiales
// ---------------------------------------------------------------------------
export function mat(color, opts = {}) {
  const {
    roughness = 0.48, metalness = 0.28, emissive = null, emissiveIntensity = 0.75,
    opacity = 1, transparent = false, flatShading = false, side = THREE.FrontSide, depthWrite = true,
  } = opts;
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness, metalness,
    emissive: new THREE.Color(emissive || '#000000'),
    emissiveIntensity: emissive ? emissiveIntensity : 0,
    transparent, opacity, flatShading, side, depthWrite,
  });
  return m;
}

export function glowMat(color, opacity = 0.85, additive = true) {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color), transparent: true, opacity,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
}

export function glassMat(color, opacity = 0.35) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color), transparent: true, opacity,
    roughness: 0.05, metalness: 0.1, transmission: 0.25, thickness: 0.4,
    side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(color), emissiveIntensity: 0.18,
  });
}

// ---------------------------------------------------------------------------
// Texturas procedentes de canvas
// ---------------------------------------------------------------------------
let _glowTex = null;
export function glowTexture() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.32)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  _glowTex = new THREE.CanvasTexture(c);
  _glowTex.colorSpace = THREE.SRGBColorSpace;
  return _glowTex;
}

let _dotTex = null;
export function dotTexture() {
  if (_dotTex) return _dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.7)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  _dotTex = new THREE.CanvasTexture(c);
  _dotTex.colorSpace = THREE.SRGBColorSpace;
  return _dotTex;
}

export function glowSprite(color, size = 2, opacity = 0.8) {
  const material = new THREE.SpriteMaterial({
    map: glowTexture(), color: new THREE.Color(color), transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const s = new THREE.Sprite(material);
  s.scale.setScalar(size);
  return s;
}

export function textSprite(lines, opts = {}) {
  const {
    color = '#fff6da', accent = '#f2cf7a', font = 'Cinzel', size = 56, weight = 700,
    width = 512, height = 256, bg = 'rgba(8,10,22,0.0)', stroke = 'rgba(0,0,0,0.65)', lineGap = 1.08, sub = null,
  } = opts;
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  const ctx = c.getContext('2d');
  if (bg !== 'rgba(8,10,22,0.0)') {
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(4, 4, width - 8, height - 8, 36); ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const arr = Array.isArray(lines) ? lines : [lines];
  const total = arr.length + (sub ? 1 : 0);
  const lineH = height / (total + 0.7);
  let y = height / 2 - (total - 1) * lineH * lineGap * 0.5;
  for (const line of arr) {
    ctx.font = `${weight} ${size}px "${font}", Georgia, serif`;
    ctx.lineWidth = Math.max(4, size * 0.14);
    ctx.strokeStyle = stroke; ctx.strokeText(line, width / 2, y);
    ctx.fillStyle = color; ctx.fillText(line, width / 2, y);
    y += lineH * lineGap;
  }
  if (sub) {
    ctx.font = `600 ${Math.floor(size * 0.46)}px "Outfit", sans-serif`;
    ctx.lineWidth = Math.max(3, size * 0.08); ctx.strokeStyle = stroke;
    ctx.strokeText(sub, width / 2, y); ctx.fillStyle = accent; ctx.fillText(sub, width / 2, y);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const material = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true });
  const s = new THREE.Sprite(material);
  s.scale.set(width / 128, height / 128, 1);
  return s;
}

export function groundDecalTexture(draw, size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------------------
// Geometrías y helpers de construcción
// ---------------------------------------------------------------------------
export const GEO = {
  sphere: (r = 1, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h),
  ico: (r = 1, detail = 1) => new THREE.IcosahedronGeometry(r, detail),
  octa: (r = 1) => new THREE.OctahedronGeometry(r, 0),
  box: (w = 1, h = 1, d = 1) => new THREE.BoxGeometry(w, h, d),
  cyl: (rt = 1, rb = 1, h = 1, seg = 14) => new THREE.CylinderGeometry(rt, rb, h, seg),
  cone: (r = 1, h = 1, seg = 14) => new THREE.ConeGeometry(r, h, seg),
  capsule: (r = 0.5, len = 1, cs = 5, rs = 10) => new THREE.CapsuleGeometry(r, len, cs, rs),
  torus: (r = 1, tube = 0.08, rs = 12, ts = 48, arc = TAU) => new THREE.TorusGeometry(r, tube, rs, ts, arc),
  plane: (w = 1, h = 1, ws = 1, hs = 1) => new THREE.PlaneGeometry(w, h, ws, hs),
  ring: (inner = 0.8, outer = 1, seg = 64) => new THREE.RingGeometry(inner, outer, seg),
  circle: (r = 1, seg = 48) => new THREE.CircleGeometry(r, seg),
  tetra: (r = 1) => new THREE.TetrahedronGeometry(r, 0),
  dodeca: (r = 1) => new THREE.DodecahedronGeometry(r, 0),
};

export function add(parent, geom, material, opts = {}) {
  const { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], cast = false, receive = false, name = null } = opts;
  const m = new THREE.Mesh(geom, material);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  if (Array.isArray(scale)) m.scale.set(scale[0], scale[1], scale[2]); else m.scale.setScalar(scale);
  m.castShadow = cast; m.receiveShadow = receive;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

export function group(parent, pos = [0, 0, 0], rot = [0, 0, 0], name = '') {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.rotation.set(rot[0], rot[1], rot[2]);
  if (name) g.name = name;
  if (parent) parent.add(g);
  return g;
}

export function limb(parent, material, opts = {}) {
  // Cápsula orientada hacia abajo desde el pivote; longitud total = len + 2r.
  const { r = 0.11, len = 0.34, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = opts;
  const g = new THREE.CapsuleGeometry(r, len, 4, 10);
  return add(parent, g, material, { pos: [pos[0], pos[1] - (len / 2 + r * 0.2), pos[2]], rot, scale, cast });
}

export function makeMesh(geom, color, opts = {}) {
  return new THREE.Mesh(geom, mat(color, opts));
}

// Anillo de suelo con marcas radiales (runas).
export function runeRing(radius = 1, color = '#ffd166', opts = {}) {
  const { opacity = 0.8, tube = 0.025, ticks = 16, tickLen = 0.18, inner = 0.86 } = opts;
  const g = new THREE.Group();
  const m = glowMat(color, opacity);
  g.add(new THREE.Mesh(GEO.torus(radius, tube, 6, 96), m));
  if (inner) g.add(new THREE.Mesh(GEO.torus(radius * inner, tube * 0.6, 6, 80), glowMat(color, opacity * 0.55)));
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * TAU;
    const tick = new THREE.Mesh(GEO.box(tickLen, tickLen * 0.22, tube * 1.5), m);
    tick.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    tick.rotation.y = -a;
    g.add(tick);
  }
  g.rotation.x = 0; // el grupo se coloca tumbado por el llamador con rotation.x = -PI/2
  return g;
}

// Proyectil / orbe brillante reutilizable.
export function orb(color, color2 = null, radius = 0.25, halo = 1.4) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(GEO.sphere(radius, 16, 12), mat(color, { emissive: color, emissiveIntensity: 2.2, roughness: 0.2, metalness: 0.1 }));
  core.castShadow = false;
  g.add(core);
  const shellMat = glowMat(color2 || color, 0.35);
  const shell = new THREE.Mesh(GEO.sphere(radius * 1.35, 16, 12), shellMat);
  g.add(shell);
  const haloSp = glowSprite(color2 || color, halo * radius * 4, 0.7);
  g.add(haloSp);
  g.userData = { core, shell, halo: haloSp };
  return g;
}

// ---------------------------------------------------------------------------
// Cielos, estrellas y partículas
// ---------------------------------------------------------------------------
export function skyDome(top, mid, bottom, opts = {}) {
  const { radius = 90 } = opts;
  const geo = new THREE.SphereGeometry(radius, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(top) }, uMid: { value: new THREE.Color(mid) }, uBottom: { value: new THREE.Color(bottom) },
    },
    vertexShader: `varying vec3 vPos; void main(){ vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vPos; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBottom;
      void main(){ float h = vPos.y * 0.5 + 0.5; vec3 c = mix(uBottom, uMid, smoothstep(0.0, 0.48, h)); c = mix(c, uTop, smoothstep(0.45, 1.0, h));
      gl_FragColor = vec4(c, 1.0); }`,
  });
  const sky = new THREE.Mesh(geo, material);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

export function makeStars(count = 700, opts = {}) {
  const { radiusMin = 30, radiusMax = 70, colors = ['#ffffff', '#ffe8b0', '#a8d8ff'], size = 0.38, minY = -0.05 } = opts;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const palette = colors.map(c => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const r = radiusMin + Math.random() * (radiusMax - radiusMin);
    const theta = Math.random() * TAU;
    const y = minY + Math.random() * (Math.PI * 0.52);
    const phi = Math.acos(Math.max(-1, Math.min(1, 1 - y)));
    pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    pos[i * 3 + 1] = Math.cos(phi) * r + 4;
    pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    const c = palette[Math.floor(Math.random() * palette.length)];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const material = new THREE.PointsMaterial({
    size, map: dotTexture(), transparent: true, opacity: 0.95, depthWrite: false,
    blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false, fog: false,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  return points;
}

export function makeMotes(opts = {}) {
  const {
    count = 70, colors = ['#ffd166', '#ff6a2b'], size = 0.24, area = [7, 5, 5], center = [0, 2.2, 0],
    speed = 0.22, opacity = 0.85, mode = 'float',
  } = opts;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const data = [];
  const palette = colors.map(c => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const x = center[0] + (Math.random() - 0.5) * area[0];
    const y = center[1] + (Math.random() - 0.5) * area[1];
    const z = center[2] + (Math.random() - 0.5) * area[2];
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const c = palette[Math.floor(Math.random() * palette.length)];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    data.push({
      baseX: x, baseY: y, baseZ: z,
      phase: Math.random() * TAU, speed: speed * (0.5 + Math.random()),
      amp: 0.25 + Math.random() * 0.65, ampY: 0.2 + Math.random() * 0.5,
      drift: (Math.random() - 0.5) * 0.22, radius: 0.3 + Math.random() * 0.7,
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const material = new THREE.PointsMaterial({
    size, map: dotTexture(), transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false, fog: false,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  function update(dt, t) {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const d = data[i];
      if (mode === 'rise') {
        arr[i * 3 + 1] += d.speed * dt;
        arr[i * 3] = d.baseX + Math.sin(t * d.speed * 2 + d.phase) * 0.5;
        arr[i * 3 + 2] = d.baseZ + Math.cos(t * d.speed * 1.7 + d.phase) * 0.4;
        if (arr[i * 3 + 1] > center[1] + area[1] / 2) arr[i * 3 + 1] = center[1] - area[1] / 2;
      } else if (mode === 'orbit') {
        const a = t * d.speed + d.phase;
        arr[i * 3] = center[0] + Math.cos(a) * (area[0] / 2) * (0.5 + 0.5 * Math.abs(Math.sin(d.phase)));
        arr[i * 3 + 1] = d.baseY + Math.sin(t * d.speed * 1.6 + d.phase) * d.ampY;
        arr[i * 3 + 2] = center[2] + Math.sin(a) * (area[2] / 2) * (0.5 + 0.5 * Math.abs(Math.cos(d.phase)));
      } else {
        arr[i * 3] = d.baseX + Math.sin(t * d.speed + d.phase) * d.amp;
        arr[i * 3 + 1] = d.baseY + Math.sin(t * d.speed * 0.8 + d.phase * 1.7) * d.ampY;
        arr[i * 3 + 2] = d.baseZ + Math.cos(t * d.speed * 0.9 + d.phase) * d.amp;
      }
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { points, update, setColors(newColors) { /* reconstrucción sencilla para cambios de tema */ } };
}

export function makeFloatingIsland(radius = 4, opts = {}) {
  const { topColor = '#263f3a', rockColor = '#39404f', depth = 3.2, accent = '#e9c877' } = opts;
  const g = new THREE.Group();
  const topGeo = new THREE.CylinderGeometry(radius, radius * 0.86, 0.38, 14, 3);
  // deformación determinista de la tapa
  const p = topGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.sqrt(x * x + z * z);
    const f = 1 + (Math.sin(Math.atan2(z, x) * 5) * 0.04 + Math.cos(r * 2.1 + x) * 0.035);
    p.setX(i, x * f); p.setZ(i, z * f);
  }
  topGeo.computeVertexNormals();
  const topMat = mat(topColor, { roughness: 0.92, metalness: 0.05, flatShading: false });
  const top = add(g, topGeo, topMat, { pos: [0, 0, 0], receive: true, cast: true });
  // roca inferior
  const rockGeo = new THREE.ConeGeometry(radius * 0.82, depth, 9, 4);
  const rp = rockGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    const jitter = 1 + Math.sin(x * 2.3 + z * 1.7 + y * 1.1) * 0.14;
    rp.setX(i, x * jitter); rp.setZ(i, z * jitter);
  }
  rockGeo.computeVertexNormals();
  add(g, rockGeo, mat(rockColor, { roughness: 0.95, metalness: 0.08, flatShading: true }), { pos: [0, -depth / 2 - 0.15, 0], rot: [Math.PI, 0, 0], cast: true });
  // borde rocoso
  const rockMat = mat(rockColor, { roughness: 0.9, metalness: 0.05, flatShading: true });
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.3;
    const r = radius * (0.86 + Math.sin(i * 2.1) * 0.04);
    add(g, GEO.dodeca(0.55 + (i % 3) * 0.22), rockMat, {
      pos: [Math.cos(a) * r, -0.2 - (i % 2) * 0.25, Math.sin(a) * r],
      rot: [i * 0.7, i * 1.3, i * 0.4], scale: [1, 0.8 + (i % 2) * 0.3, 1], cast: true, receive: true,
    });
  }
  // brillo en el borde
  const rim = new THREE.Mesh(GEO.torus(radius * 0.9, 0.035, 5, 96), glowMat(accent, 0.35));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.17; g.add(rim);
  return g;
}

// ---------------------------------------------------------------------------
// Entorno PBR básico (reflejos suaves para metales y gemas)
// ---------------------------------------------------------------------------
export function makeEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#101629');
  const colors = [
    ['#ffd899', [0, 7, -3], 6], ['#5f7dff', [-7, 2, 2], 5], ['#ff7ad9', [7, 2, 1], 4],
    ['#4de0d0', [0, -3, 5], 4], ['#ffffff', [0, 4, 6], 2.5],
  ];
  for (const [c, p, s] of colors) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.45, 0.2), new THREE.MeshBasicMaterial({ color: c }));
    m.position.set(p[0], p[1], p[2]); m.lookAt(0, 1, 0); envScene.add(m);
  }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(12, 16, 12), new THREE.MeshBasicMaterial({ color: '#1c2748', side: THREE.BackSide }));
  envScene.add(glow);
  const tex = pmrem.fromScene(envScene, 0.03).texture;
  pmrem.dispose();
  envScene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return tex;
}

// ---------------------------------------------------------------------------
// Utilidades matemáticas
// ---------------------------------------------------------------------------
export function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
export function dampV3(vec, target, lambda, dt) {
  vec.x = damp(vec.x, target.x, lambda, dt);
  vec.y = damp(vec.y, target.y, lambda, dt);
  vec.z = damp(vec.z, target.z, lambda, dt);
  return vec;
}
export function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI) % TAU) - Math.PI;
  if (d < -Math.PI) d += TAU;
  return a + d * t;
}
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function rand(a = 1, b = null) { return b === null ? Math.random() * a : a + Math.random() * (b - a); }
export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export function disposeObject(root) {
  root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (m.userData?.noDispose) continue;
        m.dispose();
      }
    }
  });
}
