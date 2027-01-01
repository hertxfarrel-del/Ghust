// Efectos de sonido procedurales (WebAudio, sin archivos externos).
const MUTE_KEY = 'elemental-realm-mute-v1';

export class AudioFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
    try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* almacenamiento no disponible */ }
  }

  _ensure() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 0.9);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      return true;
    } catch { this.ctx = null; return false; }
  }

  unlock() { if (!this._ensure()) return; if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); }
  setMuted(m) {
    this.muted = !!m;
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch { /* ignore */ }
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.42;
  }
  toggle() { this.setMuted(!this.muted); return this.muted; }

  _tone(freq, dur, opts = {}) {
    if (!this._ensure() || this.muted) return;
    const { type = 'sine', vol = 0.25, to = null, delay = 0, attack = 0.008, curve = 'exp' } = opts;
    const ctx = this.ctx, t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (to && to !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(attack, dur * 0.3));
    if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    else g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  _noise(dur, opts = {}) {
    if (!this._ensure() || this.muted) return;
    const { vol = 0.25, freq = 1200, to = null, q = 0.9, delay = 0, type = 'lowpass' } = opts;
    const ctx = this.ctx, t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const filt = ctx.createBiquadFilter(); filt.type = type; filt.Q.value = q;
    filt.frequency.setValueAtTime(freq, t0);
    if (to) filt.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt); filt.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }

  play(name) {
    if (this.muted) return;
    switch (name) {
      case 'click': this._tone(620, 0.06, { type: 'triangle', vol: 0.16, to: 780 }); break;
      case 'open': this._tone(420, 0.09, { type: 'sine', vol: 0.16, to: 840 }); this._tone(660, 0.12, { type: 'triangle', vol: 0.1, delay: 0.05, to: 990 }); break;
      case 'back': this._tone(520, 0.08, { type: 'sine', vol: 0.14, to: 340 }); break;
      case 'error': this._tone(180, 0.14, { type: 'sawtooth', vol: 0.14, to: 130 }); this._tone(150, 0.16, { type: 'square', vol: 0.07, delay: 0.09, to: 110 }); break;
      case 'equip': this._tone(520, 0.1, { type: 'triangle', vol: 0.15, to: 880 }); this._noise(0.12, { vol: 0.08, freq: 3200, type: 'bandpass' }); break;
      case 'swing': this._noise(0.16, { vol: 0.22, freq: 900, to: 2600, type: 'bandpass', q: 1.4 }); break;
      case 'cast': this._tone(360, 0.2, { type: 'sine', vol: 0.16, to: 860 }); this._noise(0.18, { vol: 0.08, freq: 2400, type: 'bandpass' }); break;
      case 'hit': this._noise(0.12, { vol: 0.3, freq: 1600, to: 320 }); this._tone(150, 0.12, { type: 'square', vol: 0.12, to: 70 }); break;
      case 'crit': this._noise(0.18, { vol: 0.36, freq: 2400, to: 300 }); this._tone(210, 0.2, { type: 'sawtooth', vol: 0.16, to: 60 }); this._tone(980, 0.14, { type: 'triangle', vol: 0.12, to: 1500 }); break;
      case 'hurt': this._tone(190, 0.22, { type: 'sawtooth', vol: 0.2, to: 90 }); this._noise(0.14, { vol: 0.2, freq: 700, to: 200 }); break;
      case 'heal': this._tone(523, 0.2, { type: 'sine', vol: 0.14, to: 784 }); this._tone(659, 0.24, { type: 'sine', vol: 0.12, delay: 0.08, to: 1046 }); this._tone(784, 0.3, { type: 'triangle', vol: 0.09, delay: 0.16, to: 1318 }); break;
      case 'shield': this._tone(280, 0.28, { type: 'triangle', vol: 0.15, to: 560 }); this._noise(0.22, { vol: 0.08, freq: 3600, type: 'bandpass' }); break;
      case 'telegraph': this._tone(300, 0.25, { type: 'sine', vol: 0.07, to: 470 }); break;
      case 'thud': this._tone(95, 0.3, { type: 'sine', vol: 0.22, to: 42 }); this._noise(0.2, { vol: 0.14, freq: 420, to: 120 }); break;
      case 'explode': this._noise(0.34, { vol: 0.32, freq: 1100, to: 120 }); this._tone(110, 0.3, { type: 'sine', vol: 0.2, to: 42 }); break;
      case 'zap': this._tone(1200, 0.1, { type: 'sawtooth', vol: 0.1, to: 320 }); this._noise(0.12, { vol: 0.14, freq: 4200, type: 'highpass' }); break;
      case 'beam': this._tone(220, 0.34, { type: 'sawtooth', vol: 0.12, to: 440 }); this._noise(0.32, { vol: 0.12, freq: 1800, to: 5200, type: 'bandpass' }); break;
      case 'volley': for (let i = 0; i < 3; i++) this._tone(560 - i * 60, 0.1, { type: 'triangle', vol: 0.1, delay: i * 0.07, to: 300 }); break;
      case 'dash': this._noise(0.26, { vol: 0.26, freq: 400, to: 2200, type: 'bandpass', q: 1.2 }); break;
      case 'roar': this._tone(130, 0.5, { type: 'sawtooth', vol: 0.2, to: 65 }); this._tone(98, 0.55, { type: 'square', vol: 0.12, to: 52 }); this._noise(0.4, { vol: 0.14, freq: 500, to: 160 }); break;
      case 'battleStart': this._tone(262, 0.2, { type: 'triangle', vol: 0.16, to: 392 }); this._tone(392, 0.26, { type: 'triangle', vol: 0.14, delay: 0.12, to: 523 }); this._noise(0.3, { vol: 0.1, freq: 600, to: 2400, type: 'bandpass' }); break;
      case 'coin': this._tone(988, 0.08, { type: 'square', vol: 0.09 }); this._tone(1319, 0.18, { type: 'square', vol: 0.09, delay: 0.07 }); break;
      case 'buy': this._tone(784, 0.1, { type: 'triangle', vol: 0.16, to: 988 }); this._tone(1175, 0.2, { type: 'triangle', vol: 0.14, delay: 0.09, to: 1568 }); this._noise(0.16, { vol: 0.06, freq: 5200, type: 'highpass' }); break;
      case 'unlock': this._tone(440, 0.14, { type: 'triangle', vol: 0.15, to: 660 }); this._tone(660, 0.2, { type: 'triangle', vol: 0.14, delay: 0.1, to: 880 }); break;
      case 'fuse': this._tone(180, 0.7, { type: 'sine', vol: 0.16, to: 720 }); this._tone(270, 0.7, { type: 'triangle', vol: 0.1, to: 1080, delay: 0.1 }); this._noise(0.6, { vol: 0.14, freq: 800, to: 5200, type: 'bandpass' }); this._tone(1046, 0.4, { type: 'triangle', vol: 0.14, delay: 0.5, to: 1568 }); break;
      case 'victory': [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.36, { type: 'triangle', vol: 0.16, delay: i * 0.13 })); this._noise(0.5, { vol: 0.08, freq: 5000, type: 'highpass', delay: 0.35 }); break;
      case 'defeat': [392, 330, 262, 196].forEach((f, i) => this._tone(f, 0.4, { type: 'sawtooth', vol: 0.11, delay: i * 0.17, to: f * 0.82 })); break;
      case 'levelup': [523, 659, 784, 1046, 1318].forEach((f, i) => this._tone(f, 0.34, { type: 'triangle', vol: 0.15, delay: i * 0.09 })); break;
      default: this._tone(600, 0.06, { type: 'triangle', vol: 0.12 });
    }
  }
}
