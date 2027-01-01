// Motor de render: gestor de escenas 3D, bucle y redimensionado.
import * as THREE from 'three';
import { makeEnvironment } from './utils.js';

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = false;
    this.renderer.setClearColor('#05060f', 1);
    this.envMap = makeEnvironment(this.renderer);
    this.factories = new Map();
    this.stages = new Map();
    this.stage = null;
    this.stageName = '';
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.clock = new THREE.Clock();
    this.time = 0;
    this.fpsSamples = [];
    this.onFrame = null;
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => {
      this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    this.resize();
  }

  get size() { return { w: window.innerWidth, h: window.innerHeight }; }
  get isMobile() { return window.innerWidth < 820; }
  get aspect() { return window.innerWidth / window.innerHeight; }

  register(name, factory) { this.factories.set(name, factory); }

  getStage(name) {
    if (!this.stages.has(name)) {
      const factory = this.factories.get(name);
      if (!factory) throw new Error('Escena desconocida: ' + name);
      const stage = factory(this);
      this.stages.set(name, stage);
    }
    return this.stages.get(name);
  }

  setStage(name, params = {}) {
    const next = this.getStage(name);
    if (this.stage === next) {
      if (next.enter) next.enter(params);
      this.stageName = name;
      return next;
    }
    if (this.stage && this.stage.exit) this.stage.exit();
    this.stage = next;
    this.stageName = name;
    if (next.enter) next.enter(params);
    if (next.resize) next.resize(this.size.w, this.size.h, this.aspect);
    return next;
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(w, h, false);
    if (this.stage && this.stage.resize) this.stage.resize(w, h, w / h);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this.clock.start();
    const loop = () => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, this.clock.getDelta());
      this.time += dt;
      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.05;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.05;
      const st = this.stage;
      if (st) {
        if (st.update) st.update(dt, this.time, this.pointer);
        if (this.onFrame) this.onFrame(dt, this.time);
        this.renderer.render(st.scene, st.camera);
      }
    };
    loop();
  }
}
