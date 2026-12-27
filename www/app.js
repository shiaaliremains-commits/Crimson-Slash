(() => {
  'use strict';

  const STORAGE_KEY = 'crimson_slash_state_v1';
  const MAX_VECTOR_HISTORY = 1000;
  const SPEED_CYCLE = [0.5, 1, 1.8, 2.8];

  const DEFAULT_SETTINGS = {
    speed: 1,
    brushStyle: 'katana',
    darknessPace: 100,
    autoSlash: true,
    soundEnabled: true,
    hapticsEnabled: true,
    lifetimeSlashes: 0
  };

  // Multi-stop atmosphere ramp (0 = sunlit washi, 1 = deep charred lacquer)
  const THEME_STOPS = [
    {
      at: 0.0,
      bgOuter: [239, 230, 213],
      bgInner: [246, 239, 226],
      ink: [38, 30, 25],
      inkMuted: [58, 43, 33, 0.62],
      surface: [255, 250, 240, 0.56],
      surfaceStrong: [246, 239, 226, 0.95],
      border: [74, 52, 38, 0.16],
      accent: [142, 16, 25],
      grain: 0.24
    },
    {
      at: 0.42,
      bgOuter: [194, 168, 138],
      bgInner: [212, 189, 161],
      ink: [34, 23, 18],
      inkMuted: [52, 34, 24, 0.68],
      surface: [244, 230, 210, 0.42],
      surfaceStrong: [219, 198, 173, 0.96],
      border: [58, 36, 24, 0.22],
      accent: [126, 12, 20],
      grain: 0.22
    },
    {
      at: 0.74,
      bgOuter: [82, 57, 48],
      bgInner: [106, 75, 63],
      ink: [240, 226, 206],
      inkMuted: [232, 214, 190, 0.68],
      surface: [42, 27, 23, 0.5],
      surfaceStrong: [52, 35, 30, 0.96],
      border: [239, 224, 202, 0.18],
      accent: [185, 28, 40],
      grain: 0.14
    },
    {
      at: 1.0,
      bgOuter: [20, 12, 13],
      bgInner: [32, 18, 20],
      ink: [242, 230, 212],
      inkMuted: [230, 212, 190, 0.66],
      surface: [28, 16, 18, 0.66],
      surfaceStrong: [26, 16, 18, 0.97],
      border: [242, 230, 212, 0.16],
      accent: [206, 38, 50],
      grain: 0.08
    }
  ];

  // Rich crimson-oxblood ink variations so overlaps gain painterly depth
  const CRIMSON_LIGHT = [
    { body: '#7A0A13', core: '#3F0308', edge: '#A41A24' },
    { body: '#8E1019', core: '#4B050B', edge: '#BA202B' },
    { body: '#660810', core: '#330307', edge: '#8E141D' },
    { body: '#9B151F', core: '#52060C', edge: '#C62834' },
    { body: '#58070E', core: '#2C0206', edge: '#7E1019' }
  ];

  const CRIMSON_DARK = [
    { body: '#9E141F', core: '#48040A', edge: '#DC3441' },
    { body: '#B51D29', core: '#52050B', edge: '#E64652' },
    { body: '#8A0F1A', core: '#3D0308', edge: '#C42834' },
    { body: '#C42330', core: '#5A070E', edge: '#EC525E' },
    { body: '#7D0D17', core: '#350308', edge: '#B62430' }
  ];

  // DOM
  const rootEl = document.documentElement;
  const themeColorMeta = document.getElementById('themeColorMeta');
  const paperGrainEl = document.getElementById('paperGrain');
  const canvasFrame = document.getElementById('canvasFrame');
  const canvas = document.getElementById('slashCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const slashCountEl = document.getElementById('slashCount');
  const darknessValueEl = document.getElementById('darknessValue');
  const darknessFillEl = document.getElementById('darknessFill');
  const lifetimeCountEl = document.getElementById('lifetimeCount');

  const pauseBtn = document.getElementById('pauseBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const tuneToggleBtn = document.getElementById('tuneToggleBtn');
  const clearBtn = document.getElementById('clearBtn');
  const quickSpeedBtn = document.getElementById('quickSpeedBtn');
  const resetBtn = document.getElementById('resetBtn');
  const pausedPill = document.getElementById('pausedPill');
  const completeBadge = document.getElementById('completeBadge');
  const canvasHint = document.getElementById('canvasHint');
  const wipeVeil = document.getElementById('wipeVeil');
  const toastEl = document.getElementById('toast');

  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const settingsSheet = document.getElementById('settingsSheet');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const speedSlider = document.getElementById('speedSlider');
  const speedReadout = document.getElementById('speedReadout');
  const speedPresets = document.getElementById('speedPresets');
  const styleSelect = document.getElementById('styleSelect');
  const paceSelect = document.getElementById('paceSelect');
  const autoSlashToggle = document.getElementById('autoSlashToggle');
  const soundSheetToggle = document.getElementById('soundSheetToggle');
  const hapticToggle = document.getElementById('hapticToggle');
  const sheetResetBtn = document.getElementById('sheetResetBtn');

  // State
  let settings = loadSettings();
  let paused = false;
  let slashCount = 0;
  let inkEnergy = 0;
  let displayDarkness = 0;
  let lastThemeDark = -1;
  let lastShownCount = -1;
  let lastShownDark = -1;
  let reachedComplete = false;
  let hasInteracted = false;

  let cssWidth = 1;
  let cssHeight = 1;
  let dpr = 1;

  // Offscreen buffers for 60 FPS even with thousands of slashes
  const grainCanvas = document.createElement('canvas');
  const paperCanvas = document.createElement('canvas');
  const settledCanvas = document.createElement('canvas');
  const paperCtx = paperCanvas.getContext('2d');
  const settledCtx = settledCanvas.getContext('2d');

  // Active & historical strokes
  let activeSlashes = [];
  let slashHistory = [];
  let densityGrid = new Float32Array(16);
  let pendingEchoes = [];
  let motes = [];

  // Timing
  let autoTimer = 0.55;
  let lastFrameTime = 0;
  let rafId = 0;
  let clearing = false;
  let clearElapsed = 0;
  const CLEAR_DURATION = 0.62;
  let toastTimer = 0;
  let resetConfirmTimer = 0;
  let sheetResetConfirmTimer = 0;

  // Touch drawing state
  let pointerState = {
    active: false,
    id: null,
    points: [],
    lastTime: 0,
    totalDist: 0,
    maxSpeed: 0
  };

  // Web Audio Engine (lazy unlock on first user gesture)
  const audio = {
    ctx: null,
    noiseBuffer: null,
    master: null,
    unlock() {
      if (!settings.soundEnabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.24;
          this.master.connect(this.ctx.destination);
          this.buildNoiseBuffer();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch {}
    },
    buildNoiseBuffer() {
      if (!this.ctx) return;
      const len = Math.floor(this.ctx.sampleRate * 0.6);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.85 * b0 + white * 0.15;
        b1 = 0.62 * b1 + white * 0.38;
        data[i] = (b0 + b1) * 0.65;
      }
      this.noiseBuffer = buf;
    },
    slash(intensity = 0.7, style = 'katana') {
      if (!settings.soundEnabled || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const dur = style === 'sumi' ? 0.24 + intensity * 0.14 : 0.11 + intensity * 0.12;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        const baseFreq = style === 'sumi' ? 420 : style === 'tempest' ? 1450 : 980;
        filter.frequency.setValueAtTime(baseFreq * (0.78 + Math.random() * 0.35), now);
        filter.frequency.exponentialRampToValueAtTime(baseFreq * (style === 'sumi' ? 1.55 : 2.35), now + dur * 0.28);
        filter.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + dur);
        filter.Q.value = style === 'sumi' ? 1.15 : 2.15;

        const gain = this.ctx.createGain();
        const peak = (0.14 + intensity * 0.18) * (style === 'tempest' ? 0.8 : 1);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.016);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now, Math.random() * 0.18, dur + 0.04);

        if (style === 'katana' || style === 'twin') {
          const osc = this.ctx.createOscillator();
          const og = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1600 + Math.random() * 520, now);
          osc.frequency.exponentialRampToValueAtTime(640 + Math.random() * 200, now + dur * 0.65);
          og.gain.setValueAtTime(0.0001, now);
          og.gain.linearRampToValueAtTime(0.025 * intensity, now + 0.012);
          og.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.65);
          osc.connect(og);
          og.connect(this.master);
          osc.start(now);
          osc.stop(now + dur * 0.72);
        }
      } catch {}
    },
    click() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.04);
      } catch {}
    },
    sweepClear() {
      if (!settings.soundEnabled || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2100, now);
        filter.frequency.exponentialRampToValueAtTime(260, now + 0.48);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now, 0, 0.58);
      } catch {}
    },
    bell(deep = false) {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const base = deep ? 196 : 293.66;
        const ratios = [1, 2.02, 2.76];
        const gains = [0.22, 0.08, 0.04];
        ratios.forEach((r, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * r, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(gains[idx], now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + (deep ? 2.6 : 1.55) / (idx * 0.45 + 1));
          osc.connect(gain);
          gain.connect(this.master);
          osc.start(now);
          osc.stop(now + 2.8);
        });
      } catch {}
    }
  };

  function haptic(pattern) {
    if (!settings.hapticsEnabled) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch {}
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        speed: clamp(Number(parsed.speed) || 1, 0.25, 3.5),
        brushStyle: ['katana', 'sumi', 'twin', 'tempest'].includes(parsed.brushStyle) ? parsed.brushStyle : 'katana',
        darknessPace: [60, 100, 180].includes(Number(parsed.darknessPace)) ? Number(parsed.darknessPace) : 100,
        autoSlash: typeof parsed.autoSlash === 'boolean' ? parsed.autoSlash : true,
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
        lifetimeSlashes: Math.max(0, Math.floor(Number(parsed.lifetimeSlashes) || 0))
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {}
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function rgbStr(c, a) {
    const r = Math.round(c[0]);
    const g = Math.round(c[1]);
    const b = Math.round(c[2]);
    if (a === undefined) return 'rgb(' + r + ',' + g + ',' + b + ')';
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
  }

  function hexStr(c) {
    const toHex = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
    return '#' + toHex(c[0]) + toHex(c[1]) + toHex(c[2]);
  }

  function applyTheme(dark01) {
    const d = clamp(dark01, 0, 1);
    if (Math.abs(d - lastThemeDark) < 0.002) return;
    lastThemeDark = d;

    let s0 = THEME_STOPS[0];
    let s1 = THEME_STOPS[THEME_STOPS.length - 1];
    for (let i = 0; i < THEME_STOPS.length - 1; i++) {
      if (d >= THEME_STOPS[i].at && d <= THEME_STOPS[i + 1].at) {
        s0 = THEME_STOPS[i];
        s1 = THEME_STOPS[i + 1];
        break;
      }
    }
    const span = s1.at - s0.at || 1;
    const t = clamp((d - s0.at) / span, 0, 1);

    const mix3 = (a, b) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const mix4 = (a, b) => [
      lerp(a[0], b[0], t),
      lerp(a[1], b[1], t),
      lerp(a[2], b[2], t),
      lerp(a[3], b[3], t)
    ];

    const bgOuter = mix3(s0.bgOuter, s1.bgOuter);
    const bgInner = mix3(s0.bgInner, s1.bgInner);
    const ink = mix3(s0.ink, s1.ink);
    const inkMuted = mix4(s0.inkMuted, s1.inkMuted);
    const surface = mix4(s0.surface, s1.surface);
    const surfaceStrong = mix4(s0.surfaceStrong, s1.surfaceStrong);
    const border = mix4(s0.border, s1.border);
    const accent = mix3(s0.accent, s1.accent);
    const grain = lerp(s0.grain, s1.grain, t);

    rootEl.style.setProperty('--bg-outer', rgbStr(bgOuter));
    rootEl.style.setProperty('--bg-inner', rgbStr(bgInner));
    rootEl.style.setProperty('--ink-primary', rgbStr(ink));
    rootEl.style.setProperty('--ink-muted', rgbStr(inkMuted, inkMuted[3]));
    rootEl.style.setProperty('--surface', rgbStr(surface, surface[3]));
    rootEl.style.setProperty('--surface-strong', rgbStr(surfaceStrong, surfaceStrong[3]));
    rootEl.style.setProperty('--surface-border', rgbStr(border, border[3]));
    rootEl.style.setProperty('--accent', rgbStr(accent));
    rootEl.style.setProperty('--accent-soft', rgbStr(accent, lerp(0.12, 0.2, d)));
    rootEl.style.setProperty('--grain-opacity', grain.toFixed(3));
    rootEl.style.setProperty('--dark-progress', d.toFixed(4));

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', hexStr(bgOuter));
    }
  }

  // Generate seamless procedural washi paper texture once
  function createGrainTile() {
    const sz = 256;
    grainCanvas.width = sz;
    grainCanvas.height = sz;
    const g = grainCanvas.getContext('2d');
    const img = g.createImageData(sz, sz);
    const buf = img.data;

    for (let i = 0; i < buf.length; i += 4) {
      const n = (Math.random() - 0.5) * 34;
      const speck = Math.random() < 0.004 ? -32 : 0;
      const v = clamp(238 + n + speck, 175, 255);
      buf[i] = v;
      buf[i + 1] = clamp(v - 6, 165, 250);
      buf[i + 2] = clamp(v - 18, 150, 240);
      buf[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);

    // Subtle organic handmade mulberry fibers
    g.lineCap = 'round';
    for (let i = 0; i < 110; i++) {
      const x = Math.random() * sz;
      const y = Math.random() * sz;
      const len = 8 + Math.random() * 24;
      const ang = Math.random() * Math.PI * 2;
      const cx = x + Math.cos(ang + 0.5) * len * 0.5;
      const cy = y + Math.sin(ang + 0.5) * len * 0.5;
      const ex = x + Math.cos(ang) * len;
      const ey = y + Math.sin(ang) * len;
      g.strokeStyle = i % 3 === 0 ? 'rgba(255,250,240,0.34)' : 'rgba(92,68,46,0.12)';
      g.lineWidth = 0.5 + Math.random() * 0.7;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(cx, cy, ex, ey);
      g.stroke();
    }

    paperGrainEl.style.backgroundImage = 'url(' + grainCanvas.toDataURL('image/png') + ')';
  }

  function rebuildPaperCache() {
    if (paperCanvas.width === 0 || paperCanvas.height === 0) return;
    const w = paperCanvas.width;
    const h = paperCanvas.height;

    const grad = paperCtx.createRadialGradient(w * 0.48, h * 0.42, w * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    grad.addColorStop(0, '#F6EFE3');
    grad.addColorStop(0.55, '#EFE4D2');
    grad.addColorStop(1, '#E1D1B6');
    paperCtx.fillStyle = grad;
    paperCtx.fillRect(0, 0, w, h);

    // Subtle organic warm parchment mottling clouds
    for (let i = 0; i < 8; i++) {
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const r = Math.min(w, h) * (0.18 + Math.random() * 0.34);
      const rg = paperCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const warm = i % 2 === 0 ? 'rgba(176,142,102,0.08)' : 'rgba(255,248,236,0.14)';
      rg.addColorStop(0, warm);
      rg.addColorStop(1, 'rgba(240,228,208,0)');
      paperCtx.fillStyle = rg;
      paperCtx.fillRect(0, 0, w, h);
    }

    // Tile fine fiber grain
    const pattern = paperCtx.createPattern(grainCanvas, 'repeat');
    if (pattern) {
      paperCtx.save();
      paperCtx.globalAlpha = 0.28;
      paperCtx.globalCompositeOperation = 'multiply';
      paperCtx.fillStyle = pattern;
      paperCtx.fillRect(0, 0, w, h);
      paperCtx.restore();
    }

    // Gentle ink border crease framing the parchment
    const edge = paperCtx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.74);
    edge.addColorStop(0, 'rgba(60,38,24,0)');
    edge.addColorStop(1, 'rgba(60,38,24,0.12)');
    paperCtx.fillStyle = edge;
    paperCtx.fillRect(0, 0, w, h);
  }

  function initMotes() {
    motes = [];
    for (let i = 0; i < 24; i++) {
      motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.5,
        vy: -(0.006 + Math.random() * 0.015),
        vx: (Math.random() - 0.5) * 0.007,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.26
      });
    }
  }

  function resizeCanvas() {
    const rect = canvasFrame.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssWidth = rect.width;
    cssHeight = rect.height;

    const pw = Math.round(cssWidth * dpr);
    const ph = Math.round(cssHeight * dpr);

    if (canvas.width === pw && canvas.height === ph) return;

    canvas.width = pw;
    canvas.height = ph;
    paperCanvas.width = pw;
    paperCanvas.height = ph;
    settledCanvas.width = pw;
    settledCanvas.height = ph;

    rebuildPaperCache();
    rebuildSettledLayer();
  }

  function pickLightestCell() {
    // Encourage organic Japanese negative-space balance before crossing densely
    if (Math.random() < 0.35) {
      return {
        x: 0.14 + Math.random() * 0.72,
        y: 0.12 + Math.random() * 0.76
      };
    }
    let minVal = Infinity;
    for (let i = 0; i < 16; i++) {
      const score = densityGrid[i] + Math.random() * 1.3;
      if (score < minVal) minVal = score;
    }
    const candidates = [];
    for (let i = 0; i < 16; i++) {
      if (densityGrid[i] <= minVal + 0.85) candidates.push(i);
    }
    const idx = candidates[Math.floor(Math.random() * candidates.length)] || 0;
    const gx = idx % 4;
    const gy = Math.floor(idx / 4);
    return {
      x: (gx + 0.2 + Math.random() * 0.6) / 4,
      y: (gy + 0.2 + Math.random() * 0.6) / 4
    };
  }

  function stampDensity(x, y) {
    const gx = clamp(Math.floor(x * 4), 0, 3);
    const gy = clamp(Math.floor(y * 4), 0, 3);
    densityGrid[gy * 4 + gx] += 1;
  }

  function buildSlashData(normPoints, style, isUser, speedFactor) {
    const n = normPoints.length;
    const wobbleAmp = style === 'sumi' ? 0.0028 : 0.0014;
    const bias = 0.22 + Math.random() * 0.2;
    const wobFreq = 10 + Math.random() * 12;
    const wobPhase = Math.random() * Math.PI * 2;
    const taperExp = style === 'sumi' ? 1.05 : style === 'tempest' ? 1.5 : 1.32;

    const widths = [];
    let lengthSum = 0;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      if (i > 0) {
        lengthSum += Math.hypot(normPoints[i].x - normPoints[i - 1].x, normPoints[i].y - normPoints[i - 1].y);
      }
      const s = clamp(t < bias ? t / bias : (1 - t) / (1 - bias), 0, 1);
      const env = Math.sin(t * Math.PI);
      const wob = 1 + (Math.sin(t * wobFreq + wobPhase) * 0.14 + Math.sin(t * wobFreq * 2.1) * 0.05) * env;
      widths.push(Math.max(0.02, Math.pow(Math.sin((s * Math.PI) / 2), taperExp) * wob));
    }

    // Subtle hand tremor perpendicular offset
    const jittered = normPoints.map((pt, i) => {
      if (i === 0 || i === n - 1) return pt;
      const t = i / (n - 1);
      const prev = normPoints[i - 1];
      const next = normPoints[i + 1];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const ln = Math.hypot(tx, ty) || 1;
      const env = Math.sin(t * Math.PI);
      const off = (Math.random() - 0.5) * 2 * wobbleAmp * env;
      return {
        x: pt.x + (-ty / ln) * off,
        y: pt.y + (tx / ln) * off
      };
    });

    // Base width relative to canvas minimum side
    let baseW = 0.022 + Math.random() * 0.015;
    if (style === 'sumi') baseW = 0.032 + Math.random() * 0.022;
    else if (style === 'tempest') baseW = 0.013 + Math.random() * 0.01;
    else if (style === 'twin') baseW = 0.018 + Math.random() * 0.013;

    if (isUser) {
      baseW *= clamp(1.22 - speedFactor * 0.34, 0.72, 1.38);
    }

    // Kasure dry-brush bristle filaments
    const bristleCount = style === 'sumi' ? 5 : style === 'tempest' ? 2 : 3 + Math.floor(Math.random() * 2);
    const bristles = [];
    for (let b = 0; b < bristleCount; b++) {
      const gaps = [];
      const gapCount = Math.floor(Math.random() * 3);
      for (let g = 0; g < gapCount; g++) {
        const gs = 0.18 + Math.random() * 0.62;
        gaps.push([gs, gs + 0.05 + Math.random() * 0.1]);
      }
      bristles.push({
        offset: (Math.random() - 0.5) * 1.72,
        thickness: 0.08 + Math.random() * 0.16,
        startT: Math.random() * 0.24,
        endT: 0.68 + Math.random() * 0.32,
        jitter: (Math.random() - 0.5) * 0.0022,
        gaps
      });
    }

    // Flung crimson ink droplets along strike vector
    const dropCount = style === 'sumi'
      ? 4 + Math.floor(Math.random() * 6)
      : style === 'tempest'
        ? 2 + Math.floor(Math.random() * 4)
        : 3 + Math.floor(Math.random() * 5);
    const droplets = [];
    for (let d = 0; d < dropCount; d++) {
      const idx = 2 + Math.floor(Math.random() * Math.max(1, n - 4));
      const p = jittered[idx];
      const prev = jittered[Math.max(0, idx - 1)];
      const next = jittered[Math.min(n - 1, idx + 1)];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const ln = Math.hypot(tx, ty) || 1;
      const side = Math.random() < 0.5 ? -1 : 1;
      const dist = (1.1 + Math.random() * 2.8) * baseW * 0.85 * side;
      droplets.push({
        t: idx / (n - 1),
        x: p.x + (-ty / ln) * dist,
        y: p.y + (tx / ln) * dist,
        angle: Math.atan2(ty, tx) + (Math.random() - 0.5) * 0.5,
        rx: (0.0024 + Math.random() * 0.0052) * (1.2 + Math.random() * 0.65),
        ry: 0.0018 + Math.random() * 0.0036,
        alpha: 0.42 + Math.random() * 0.44
      });
    }

    const paletteIdx = Math.floor(Math.random() * CRIMSON_LIGHT.length);
    const baseDur = style === 'sumi' ? 0.34 : style === 'tempest' ? 0.16 : 0.23;
    const duration = clamp((baseDur + Math.random() * 0.11) / settings.speed, 0.075, 0.9);
    const inkWeight = clamp((lengthSum * 1.45 + baseW * 12) * (style === 'sumi' ? 1.18 : 1), 0.58, 1.8);

    const mid = jittered[Math.floor(n / 2)];
    stampDensity(mid.x, mid.y);

    return {
      points: jittered,
      widths,
      baseW,
      bristles,
      droplets,
      paletteIdx,
      darkMode: displayDarkness > 54,
      style,
      progress: 0,
      duration,
      wetness: 1,
      inkWeight,
      alpha: 0.88 + Math.random() * 0.12,
      isUser,
      baked: false
    };
  }

  function createAutoSlash(overrideOrigin, overrideAngle) {
    const style = settings.brushStyle;
    const center = overrideOrigin || pickLightestCell();

    let angle;
    if (overrideAngle !== undefined) {
      angle = overrideAngle;
    } else {
      const r = Math.random();
      if (r < 0.46) {
        angle = -Math.PI * (0.14 + Math.random() * 0.28);
      } else if (r < 0.82) {
        angle = Math.PI * (0.14 + Math.random() * 0.28);
      } else if (r < 0.93) {
        angle = (Math.random() - 0.5) * 0.34;
      } else {
        angle = Math.PI * (0.42 + Math.random() * 0.16) * (Math.random() < 0.5 ? 1 : -1);
      }
      if (Math.random() < 0.45) angle += Math.PI;
    }

    const len = style === 'tempest'
      ? 0.28 + Math.random() * 0.44
      : style === 'sumi'
        ? 0.34 + Math.random() * 0.54
        : 0.38 + Math.random() * 0.62;

    const dx = Math.cos(angle) * len * 0.5;
    const dy = Math.sin(angle) * len * 0.5;
    const curveMag = (Math.random() - 0.5) * len * 0.26;
    const perpX = -Math.sin(angle) * curveMag;
    const perpY = Math.cos(angle) * curveMag;

    const p0 = { x: center.x - dx, y: center.y - dy };
    const p1 = { x: center.x + perpX, y: center.y + perpY };
    const p2 = { x: center.x + dx, y: center.y + dy };

    const steps = 24;
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const mt = 1 - t;
      pts.push({
        x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y
      });
    }

    const slash = buildSlashData(pts, style, false, 0.7);
    commitSlash(slash);

    if (style === 'twin' && !overrideOrigin && Math.random() < 0.68) {
      const offDist = 0.04 + Math.random() * 0.045;
      pendingEchoes.push({
        delay: 0.095 / Math.max(0.5, settings.speed),
        origin: {
          x: clamp(center.x + (-Math.sin(angle)) * offDist, 0.14, 0.86),
          y: clamp(center.y + Math.cos(angle) * offDist, 0.14, 0.86)
        },
        angle: angle + (Math.random() - 0.5) * 0.14
      });
    }
  }

  function commitSlash(slash) {
    activeSlashes.push(slash);
    slashHistory.push(slash);
    if (slashHistory.length > MAX_VECTOR_HISTORY) {
      slashHistory.shift();
    }

    slashCount += 1;
    inkEnergy += slash.inkWeight;
    settings.lifetimeSlashes += 1;
    if (slashCount % 5 === 0 || slash.isUser) {
      saveSettings();
    }

    if (hasInteracted === false && (slash.isUser || slashCount >= 2)) {
      hasInteracted = true;
      canvasHint.classList.add('is-hidden');
    }

    audio.slash(clamp(slash.inkWeight * 0.65, 0.35, 1), slash.style);

    if (!reachedComplete && getTargetDarkness() >= 100) {
      reachedComplete = true;
      completeBadge.classList.add('is-visible');
      audio.bell(true);
      haptic([20, 48, 28]);
      showToast('Total darkness reached');
    }
  }

  function getTargetDarkness() {
    return clamp((inkEnergy / settings.darknessPace) * 100, 0, 100);
  }

  function computeDrawPoints(slash, progress) {
    const src = slash.points;
    const total = src.length;
    if (total < 2) return null;

    const p = clamp(progress, 0, 1);
    const eased = easeOutQuart(p);
    const fIdx = eased * (total - 1);
    const fullCount = Math.floor(fIdx);
    const frac = fIdx - fullCount;

    const pts = [];
    const wts = [];
    for (let i = 0; i <= fullCount && i < total; i++) {
      pts.push(src[i]);
      wts.push(slash.widths[i]);
    }
    if (fullCount < total - 1 && frac > 0.001) {
      const a = src[fullCount];
      const b = src[fullCount + 1];
      pts.push({
        x: lerp(a.x, b.x, frac),
        y: lerp(a.y, b.y, frac)
      });
      wts.push(lerp(slash.widths[fullCount], slash.widths[fullCount + 1], frac));
    }
    if (pts.length < 2) return null;
    return { pts, wts, eased };
  }

  function renderSlash(targetCtx, slash, progress, wetness, w, h) {
    const res = computeDrawPoints(slash, progress);
    if (!res) return;

    const { pts, wts, eased } = res;
    const count = pts.length;
    const minDim = Math.min(w, h);
    const maxHW = slash.baseW * minDim * 0.5;
    const palette = (slash.darkMode || displayDarkness > 58)
      ? CRIMSON_DARK[slash.paletteIdx]
      : CRIMSON_LIGHT[slash.paletteIdx];

    const pxPts = new Array(count);
    const normals = new Array(count);
    for (let i = 0; i < count; i++) {
      pxPts[i] = { x: pts[i].x * w, y: pts[i].y * h };
    }

    for (let i = 0; i < count; i++) {
      const prev = pxPts[Math.max(0, i - 1)];
      const next = pxPts[Math.min(count - 1, i + 1)];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const ln = Math.hypot(tx, ty) || 1;
      normals[i] = { x: -ty / ln, y: tx / ln };
    }

    const headPoint = pxPts[0];
    const tipPoint = pxPts[count - 1];
    const spanDist = Math.hypot(tipPoint.x - headPoint.x, tipPoint.y - headPoint.y);

    targetCtx.save();

    // Build reusable tapered path helper
    const traceBody = (scale) => {
      targetCtx.beginPath();
      for (let i = 0; i < count; i++) {
        // Taper the live moving blade tip sharply during animation
        let tipTaper = 1;
        if (progress < 0.99 && i >= count - 2) {
          tipTaper = i === count - 1 ? 0.08 : 0.62;
        }
        const hw = maxHW * wts[i] * scale * tipTaper;
        const x = pxPts[i].x + normals[i].x * hw;
        const y = pxPts[i].y + normals[i].y * hw;
        if (i === 0) targetCtx.moveTo(x, y);
        else targetCtx.lineTo(x, y);
      }
      for (let i = count - 1; i >= 0; i--) {
        let tipTaper = 1;
        if (progress < 0.99 && i >= count - 2) {
          tipTaper = i === count - 1 ? 0.08 : 0.62;
        }
        const hw = maxHW * wts[i] * scale * tipTaper;
        targetCtx.lineTo(pxPts[i].x - normals[i].x * hw, pxPts[i].y - normals[i].y * hw);
      }
      targetCtx.closePath();
    };

    // 1. Soft bleed soaked into washi paper fibers
    targetCtx.globalAlpha = (0.14 + wetness * 0.08) * slash.alpha;
    targetCtx.fillStyle = palette.body;
    traceBody(1.38);
    targetCtx.fill();

    // 2. Main tapered crimson blade body
    let bodyFill = palette.body;
    if (spanDist > 4) {
      const grad = targetCtx.createLinearGradient(headPoint.x, headPoint.y, tipPoint.x, tipPoint.y);
      grad.addColorStop(0, palette.core);
      grad.addColorStop(0.28, palette.body);
      grad.addColorStop(0.68, palette.edge);
      grad.addColorStop(1, palette.core);
      bodyFill = grad;
    }
    targetCtx.globalAlpha = slash.alpha * (0.94 + wetness * 0.06);
    targetCtx.fillStyle = bodyFill;
    traceBody(1.0);
    targetCtx.fill();

    // 3. Deep oxblood inner ridge
    targetCtx.globalAlpha = slash.alpha * 0.62;
    targetCtx.fillStyle = palette.core;
    traceBody(0.45);
    targetCtx.fill();

    // 4. Dry-brush kasure bristle filaments
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';
    for (let b = 0; b < slash.bristles.length; b++) {
      const br = slash.bristles[b];
      targetCtx.strokeStyle = b % 2 === 0 ? palette.edge : palette.core;
      targetCtx.lineWidth = Math.max(0.8 * dpr, maxHW * br.thickness * 0.72);
      targetCtx.globalAlpha = slash.alpha * (0.48 + wetness * 0.24);
      targetCtx.beginPath();
      let drawing = false;
      for (let i = 0; i < count; i++) {
        const t = (i / Math.max(1, slash.points.length - 1));
        if (t < br.startT || t > br.endT) {
          drawing = false;
          continue;
        }
        let inGap = false;
        for (let g = 0; g < br.gaps.length; g++) {
          if (t >= br.gaps[g][0] && t <= br.gaps[g][1]) {
            inGap = true;
            break;
          }
        }
        if (inGap) {
          drawing = false;
          continue;
        }
        const hw = maxHW * wts[i];
        const x = pxPts[i].x + normals[i].x * (hw * br.offset + br.jitter * minDim);
        const y = pxPts[i].y + normals[i].y * (hw * br.offset + br.jitter * minDim);
        if (!drawing) {
          targetCtx.moveTo(x, y);
          drawing = true;
        } else {
          targetCtx.lineTo(x, y);
        }
      }
      targetCtx.stroke();
    }

    // 5. Fresh glossy wet sheen that dries into velvety matte ink
    if (wetness > 0.03) {
      targetCtx.strokeStyle = 'rgba(232, 74, 86, ' + (wetness * 0.56).toFixed(3) + ')';
      targetCtx.lineWidth = Math.max(1 * dpr, maxHW * 0.14);
      targetCtx.globalAlpha = slash.alpha;
      targetCtx.beginPath();
      const startI = Math.floor(count * 0.08);
      const endI = Math.max(startI + 1, Math.floor(count * 0.92));
      for (let i = startI; i <= endI; i++) {
        const hw = maxHW * wts[i] * -0.22;
        const x = pxPts[i].x + normals[i].x * hw;
        const y = pxPts[i].y + normals[i].y * hw;
        if (i === startI) targetCtx.moveTo(x, y);
        else targetCtx.lineTo(x, y);
      }
      targetCtx.stroke();
    }

    // 6. Advancing luminous blade tip flash during stroke reveal
    if (progress < 0.94 && count >= 3) {
      const glowR = Math.max(6 * dpr, maxHW * 1.4);
      const g = targetCtx.createRadialGradient(tipPoint.x, tipPoint.y, 0, tipPoint.x, tipPoint.y, glowR);
      g.addColorStop(0, 'rgba(255, 198, 186, 0.72)');
      g.addColorStop(0.35, 'rgba(218, 42, 54, 0.42)');
      g.addColorStop(1, 'rgba(142, 16, 25, 0)');
      targetCtx.globalAlpha = 1 - progress * 0.55;
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.arc(tipPoint.x, tipPoint.y, glowR, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // 7. Elongated velocity ink droplets
    for (let d = 0; d < slash.droplets.length; d++) {
      const dr = slash.droplets[d];
      if (eased < dr.t) continue;
      const reveal = clamp((eased - dr.t) * 6, 0, 1);
      targetCtx.save();
      targetCtx.translate(dr.x * w, dr.y * h);
      targetCtx.rotate(dr.angle);
      targetCtx.globalAlpha = dr.alpha * slash.alpha * reveal;
      targetCtx.fillStyle = d % 2 === 0 ? palette.body : palette.core;
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, dr.rx * minDim * reveal, dr.ry * minDim * reveal, 0, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    targetCtx.restore();
  }

  function rebuildSettledLayer() {
    if (settledCanvas.width === 0 || settledCanvas.height === 0) return;
    const w = settledCanvas.width;
    const h = settledCanvas.height;
    settledCtx.clearRect(0, 0, w, h);
    for (let i = 0; i < slashHistory.length; i++) {
      const s = slashHistory[i];
      if (s.baked) {
        renderSlash(settledCtx, s, 1, 0, w, h);
      }
    }
  }

  function renderLiveTouchRibbon(w, h) {
    const pts = pointerState.points;
    if (!pointerState.active || pts.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const baseW = (settings.brushStyle === 'sumi' ? 14 : settings.brushStyle === 'tempest' ? 7 : 10) * dpr;

    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const ratio = i / pts.length;
      ctx.strokeStyle = displayDarkness > 58 ? 'rgba(208, 38, 50, 0.72)' : 'rgba(132, 14, 24, 0.72)';
      ctx.lineWidth = Math.max(1.8 * dpr, baseW * (0.28 + ratio * 0.78));
      ctx.beginPath();
      ctx.moveTo(p0.x * w, p0.y * h);
      ctx.lineTo(p1.x * w, p1.y * h);
      ctx.stroke();
    }

    const last = pts[pts.length - 1];
    ctx.fillStyle = 'rgba(248, 178, 170, 0.65)';
    ctx.beginPath();
    ctx.arc(last.x * w, last.y * h, 3.2 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderComposite(dt) {
    if (canvas.width === 0 || canvas.height === 0) return;
    const w = canvas.width;
    const h = canvas.height;
    const dark01 = displayDarkness / 100;

    // 1. Warm beige handmade parchment base
    ctx.drawImage(paperCanvas, 0, 0);

    // 2. Gradual atmospheric sepia-crimson-charcoal darkness wash beneath ink
    if (dark01 > 0.002) {
      const wash = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      const rMid = Math.round(lerp(134, 34, dark01));
      const gMid = Math.round(lerp(100, 18, dark01));
      const bMid = Math.round(lerp(72, 19, dark01));

      const rEdge = Math.round(lerp(88, 13, dark01));
      const gEdge = Math.round(lerp(62, 7, dark01));
      const bEdge = Math.round(lerp(46, 9, dark01));

      wash.addColorStop(0, 'rgba(' + rMid + ',' + gMid + ',' + bMid + ',' + (dark01 * 0.88).toFixed(3) + ')');
      wash.addColorStop(1, 'rgba(' + rEdge + ',' + gEdge + ',' + bEdge + ',' + (dark01 * 0.96).toFixed(3) + ')');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Soft drifting dust/ember motes
    ctx.save();
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (!paused) {
        m.y += m.vy * dt * Math.min(2, settings.speed * 0.65 + 0.35);
        m.x += (m.vx + Math.sin(m.phase) * 0.003) * dt;
        m.phase += dt * 0.9;
        if (m.y < -0.04) {
          m.y = 1.04;
          m.x = Math.random();
        }
        if (m.x < -0.04) m.x = 1.04;
        if (m.x > 1.04) m.x = -0.04;
      }
      ctx.globalAlpha = m.alpha * (0.35 + dark01 * 0.65);
      ctx.fillStyle = dark01 > 0.55 ? (i % 4 === 0 ? '#E8525E' : '#E8D5BC') : '#8C7055';
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Settled historic slash layer
    if (clearing) {
      const wipeAlpha = Math.max(0, 1 - easeOutCubic(clearElapsed / CLEAR_DURATION));
      ctx.save();
      ctx.globalAlpha = wipeAlpha;
      ctx.drawImage(settledCanvas, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(settledCanvas, 0, 0);
    }

    // 5. Subtle receding veil over older slashes at deep darkness for true layered depth
    if (dark01 > 0.25 && !clearing) {
      const depthVeil = (dark01 - 0.25) * 0.28;
      ctx.fillStyle = 'rgba(14, 7, 8, ' + depthVeil.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Live animated slashes + drying wetness sheen
    for (let i = 0; i < activeSlashes.length; i++) {
      const s = activeSlashes[i];
      if (!clearing) {
        renderSlash(ctx, s, s.progress, s.wetness, w, h);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - easeOutCubic(clearElapsed / CLEAR_DURATION));
        renderSlash(ctx, s, s.progress, s.wetness, w, h);
        ctx.restore();
      }
    }

    // 7. Interactive finger trail preview before release
    renderLiveTouchRibbon(w, h);
  }

  function updateStatsDOM() {
    if (slashCount !== lastShownCount) {
      lastShownCount = slashCount;
      slashCountEl.textContent = slashCount.toLocaleString();
    }
    const roundedDark = Math.round(displayDarkness);
    if (roundedDark !== lastShownDark) {
      lastShownDark = roundedDark;
      darknessValueEl.innerHTML = roundedDark + '<small>%</small>';
    }
    lifetimeCountEl.textContent = settings.lifetimeSlashes.toLocaleString();
  }

  function scheduleNextAutoSlash() {
    let base;
    if (settings.brushStyle === 'tempest') base = 0.28 + Math.random() * 0.42;
    else if (settings.brushStyle === 'sumi') base = 0.85 + Math.random() * 0.8;
    else if (settings.brushStyle === 'twin') base = 0.92 + Math.random() * 0.72;
    else base = 0.62 + Math.random() * 0.72;

    if (displayDarkness > 85) base *= 1.18;
    autoTimer = clamp(base / settings.speed, 0.14, 3.2);
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (clearing) {
      clearElapsed += dt;
      inkEnergy = Math.max(0, lerp(inkEnergy, 0, Math.min(1, dt * 8)));
      if (clearElapsed >= CLEAR_DURATION) {
        clearing = false;
        clearElapsed = 0;
        activeSlashes = [];
        slashHistory = [];
        pendingEchoes = [];
        densityGrid.fill(0);
        slashCount = 0;
        inkEnergy = 0;
        reachedComplete = false;
        completeBadge.classList.remove('is-visible');
        settledCtx.clearRect(0, 0, settledCanvas.width, settledCanvas.height);
        autoTimer = 0.65 / Math.max(0.5, settings.speed);
      }
    } else if (!paused) {
      // Trigger queued paired echoes
      for (let i = pendingEchoes.length - 1; i >= 0; i--) {
        pendingEchoes[i].delay -= dt;
        if (pendingEchoes[i].delay <= 0) {
          const echo = pendingEchoes.splice(i, 1)[0];
          createAutoSlash(echo.origin, echo.angle);
        }
      }

      if (settings.autoSlash) {
        autoTimer -= dt;
        if (autoTimer <= 0) {
          createAutoSlash();
          scheduleNextAutoSlash();
        }
      }
    }

    // Advance active slashes even smoothly while finishing ink drying
    for (let i = activeSlashes.length - 1; i >= 0; i--) {
      const s = activeSlashes[i];
      if (!paused || s.isUser) {
        if (s.progress < 1) {
          s.progress = Math.min(1, s.progress + dt / s.duration);
        } else {
          s.wetness = Math.max(0, s.wetness - dt * 1.45);
          if (s.wetness <= 0 && !clearing) {
            s.baked = true;
            renderSlash(settledCtx, s, 1, 0, settledCanvas.width, settledCanvas.height);
            activeSlashes.splice(i, 1);
          }
        }
      }
    }

    // Smooth darkness & theme progression
    const targetDark = clearing ? 0 : getTargetDarkness();
    displayDarkness = lerp(displayDarkness, targetDark, Math.min(1, dt * (clearing ? 7.5 : 3.2)));
    if (Math.abs(displayDarkness - targetDark) < 0.05) displayDarkness = targetDark;

    applyTheme(displayDarkness / 100);
    updateStatsDOM();
    renderComposite(dt);
  }

  // UI Helpers
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2100);
  }

  function triggerWipeVeil() {
    wipeVeil.classList.remove('is-active');
    void wipeVeil.offsetWidth;
    wipeVeil.classList.add('is-active');
  }

  function clearSlashes(silent) {
    if (clearing) return;
    if (slashCount === 0 && activeSlashes.length === 0 && slashHistory.length === 0) {
      if (!silent) {
        audio.click();
        showToast('Parchment is already clean');
      }
      return;
    }
    clearing = true;
    clearElapsed = 0;
    pendingEchoes = [];
    triggerWipeVeil();
    audio.sweepClear();
    haptic(16);
    if (!silent) showToast('Slashes cleared');
  }

  function resetExperience() {
    settings = {
      ...DEFAULT_SETTINGS,
      lifetimeSlashes: 0
    };
    saveSettings();
    paused = false;
    hasInteracted = false;
    clearing = false;
    clearElapsed = 0;
    activeSlashes = [];
    slashHistory = [];
    pendingEchoes = [];
    densityGrid.fill(0);
    slashCount = 0;
    inkEnergy = 0;
    displayDarkness = 0;
    reachedComplete = false;
    autoTimer = 0.52;
    lastThemeDark = -1;
    lastShownCount = -1;
    lastShownDark = -1;

    settledCtx.clearRect(0, 0, settledCanvas.width, settledCanvas.height);
    completeBadge.classList.remove('is-visible');
    canvasHint.classList.remove('is-hidden');
    triggerWipeVeil();
    applyTheme(0);
    syncControlsUI();
    updateStatsDOM();
    audio.bell(false);
    haptic([14, 30, 14]);
    showToast('Experience reset');
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
    pauseBtn.title = paused ? 'Resume' : 'Pause';
    pausedPill.classList.toggle('is-visible', paused);
    audio.click();
    haptic(10);
  }

  function syncCustomSelect(selectEl, valueStr) {
    selectEl.dataset.value = valueStr;
    const triggerJp = selectEl.querySelector('.custom-select-trigger .cs-jp');
    const triggerLabel = selectEl.querySelector('.custom-select-trigger .cs-label');
    const options = selectEl.querySelectorAll('.custom-select-option');
    options.forEach((opt) => {
      const match = opt.dataset.value === valueStr;
      opt.classList.toggle('is-selected', match);
      opt.setAttribute('aria-selected', String(match));
      if (match) {
        triggerJp.textContent = opt.dataset.jp;
        triggerLabel.textContent = opt.dataset.label;
      }
    });
  }

  function syncControlsUI() {
    speedSlider.value = String(settings.speed);
    speedReadout.textContent = settings.speed.toFixed(2) + '×';
    quickSpeedBtn.textContent = (settings.speed % 1 === 0 ? settings.speed.toFixed(1) : settings.speed.toFixed(2).replace(/0$/, '')) + '× speed';

    const presetBtns = speedPresets.querySelectorAll('.seg-btn');
    presetBtns.forEach((btn) => {
      const sp = Number(btn.dataset.speed);
      btn.classList.toggle('is-active', Math.abs(sp - settings.speed) < 0.03);
    });

    syncCustomSelect(styleSelect, settings.brushStyle);
    syncCustomSelect(paceSelect, String(settings.darknessPace));

    autoSlashToggle.setAttribute('aria-checked', String(settings.autoSlash));
    soundSheetToggle.setAttribute('aria-checked', String(settings.soundEnabled));
    soundToggleBtn.setAttribute('aria-pressed', String(settings.soundEnabled));
    hapticToggle.setAttribute('aria-checked', String(settings.hapticsEnabled));
    pauseBtn.classList.toggle('is-manual', !settings.autoSlash);
  }

  function openSheet() {
    sheetBackdrop.classList.add('is-open');
    settingsSheet.classList.add('is-open');
    sheetBackdrop.setAttribute('aria-hidden', 'false');
    settingsSheet.setAttribute('aria-hidden', 'false');
    tuneToggleBtn.setAttribute('aria-expanded', 'true');
    audio.click();
  }

  function closeSheet() {
    sheetBackdrop.classList.remove('is-open');
    settingsSheet.classList.remove('is-open');
    sheetBackdrop.setAttribute('aria-hidden', 'true');
    settingsSheet.setAttribute('aria-hidden', 'true');
    tuneToggleBtn.setAttribute('aria-expanded', 'false');
    closeAllSelects();
  }

  function closeAllSelects(exceptEl) {
    [styleSelect, paceSelect].forEach((sel) => {
      if (sel === exceptEl) return;
      sel.classList.remove('is-open');
      sel.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false');
    });
  }

  function wireCustomSelect(selectEl, onChange) {
    const trigger = selectEl.querySelector('.custom-select-trigger');
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !selectEl.classList.contains('is-open');
      closeAllSelects(selectEl);
      selectEl.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      audio.click();
    });
    selectEl.querySelectorAll('.custom-select-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        const val = opt.dataset.value;
        syncCustomSelect(selectEl, val);
        selectEl.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        audio.click();
        haptic(8);
        onChange(val);
      });
    });
  }

  // Pointer interaction on canvas
  function getNormPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1)
    };
  }

  function resamplePath(rawPts, targetCount) {
    if (rawPts.length < 2) return rawPts;
    const dists = [0];
    let total = 0;
    for (let i = 1; i < rawPts.length; i++) {
      total += Math.hypot(rawPts[i].x - rawPts[i - 1].x, rawPts[i].y - rawPts[i - 1].y);
      dists.push(total);
    }
    if (total < 0.0001) return rawPts;

    const out = [];
    let seg = 0;
    for (let i = 0; i < targetCount; i++) {
      const target = (i / (targetCount - 1)) * total;
      while (seg < dists.length - 2 && dists[seg + 1] < target) seg++;
      const span = dists[seg + 1] - dists[seg] || 1;
      const t = clamp((target - dists[seg]) / span, 0, 1);
      out.push({
        x: lerp(rawPts[seg].x, rawPts[seg + 1].x, t),
        y: lerp(rawPts[seg].y, rawPts[seg + 1].y, t)
      });
    }
    return out;
  }

  function handlePointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    audio.unlock();
    const p = getNormPoint(e);
    pointerState.active = true;
    pointerState.id = e.pointerId;
    pointerState.points = [p];
    pointerState.lastTime = performance.now();
    pointerState.totalDist = 0;
    pointerState.maxSpeed = 0;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
  }

  function handlePointerMove(e) {
    if (!pointerState.active || e.pointerId !== pointerState.id) return;
    const now = performance.now();
    const p = getNormPoint(e);
    const prev = pointerState.points[pointerState.points.length - 1];
    const d = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (d < 0.004) return;

    const dt = Math.max(0.004, (now - pointerState.lastTime) / 1000);
    const spd = d / dt;
    pointerState.totalDist += d;
    if (spd > pointerState.maxSpeed) pointerState.maxSpeed = spd;
    pointerState.lastTime = now;
    pointerState.points.push(p);
    if (pointerState.points.length > 72) {
      pointerState.points.shift();
    }
  }

  function finishPointer(e) {
    if (!pointerState.active || (e.pointerId !== undefined && e.pointerId !== pointerState.id)) return;
    const pts = pointerState.points.slice();
    const dist = pointerState.totalDist;
    const maxSpd = pointerState.maxSpeed;
    pointerState.active = false;
    pointerState.id = null;
    pointerState.points = [];

    if (clearing) return;

    if (dist < 0.055) {
      // Single tap paints an organic diagonal katana cut right under the finger
      const tapOrigin = pts[0] || { x: 0.5, y: 0.5 };
      createAutoSlash(tapOrigin);
      haptic(10);
    } else {
      const smoothPts = resamplePath(pts, 28);
      const speedFactor = clamp(maxSpd * 0.45, 0.25, 1.8);
      const slash = buildSlashData(smoothPts, settings.brushStyle, true, speedFactor);
      slash.duration = Math.min(slash.duration, 0.14);
      commitSlash(slash);
      haptic(12);
    }
    autoTimer = Math.max(autoTimer, 0.35 / Math.max(0.5, settings.speed));
  }

  // Event Bindings
  function bindEvents() {
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', finishPointer);
    canvas.addEventListener('pointercancel', finishPointer);
    canvas.addEventListener('pointerleave', finishPointer);

    pauseBtn.addEventListener('click', () => {
      audio.unlock();
      setPaused(!paused);
    });

    soundToggleBtn.addEventListener('click', () => {
      settings.soundEnabled = !settings.soundEnabled;
      saveSettings();
      syncControlsUI();
      if (settings.soundEnabled) {
        audio.unlock();
        audio.click();
        showToast('Sound enabled');
      } else {
        showToast('Sound muted');
      }
      haptic(8);
    });

    tuneToggleBtn.addEventListener('click', () => {
      audio.unlock();
      if (settingsSheet.classList.contains('is-open')) closeSheet();
      else openSheet();
    });

    closeSheetBtn.addEventListener('click', () => {
      audio.click();
      closeSheet();
    });

    sheetBackdrop.addEventListener('click', closeSheet);

    clearBtn.addEventListener('click', () => {
      audio.unlock();
      clearSlashes(false);
    });

    quickSpeedBtn.addEventListener('click', () => {
      audio.unlock();
      let idx = SPEED_CYCLE.findIndex((s) => Math.abs(s - settings.speed) < 0.08);
      idx = (idx + 1) % SPEED_CYCLE.length;
      settings.speed = SPEED_CYCLE[idx];
      saveSettings();
      syncControlsUI();
      autoTimer = Math.min(autoTimer, 0.65 / settings.speed);
      audio.click();
      haptic(8);
      showToast('Speed ' + settings.speed.toFixed(1) + '×');
    });

    resetBtn.addEventListener('click', () => {
      audio.unlock();
      if (!resetBtn.classList.contains('is-confirming')) {
        resetBtn.classList.add('is-confirming');
        resetBtn.textContent = 'Tap again to reset';
        audio.click();
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          resetBtn.classList.remove('is-confirming');
          resetBtn.textContent = 'Reset';
        }, 3200);
        return;
      }
      clearTimeout(resetConfirmTimer);
      resetBtn.classList.remove('is-confirming');
      resetBtn.textContent = 'Reset';
      resetExperience();
    });

    sheetResetBtn.addEventListener('click', () => {
      audio.unlock();
      if (!sheetResetBtn.classList.contains('is-confirming')) {
        sheetResetBtn.classList.add('is-confirming');
        sheetResetBtn.textContent = 'Confirm Reset';
        audio.click();
        clearTimeout(sheetResetConfirmTimer);
        sheetResetConfirmTimer = setTimeout(() => {
          sheetResetBtn.classList.remove('is-confirming');
          sheetResetBtn.textContent = 'Reset Entire Experience';
        }, 3200);
        return;
      }
      clearTimeout(sheetResetConfirmTimer);
      sheetResetBtn.classList.remove('is-confirming');
      sheetResetBtn.textContent = 'Reset Entire Experience';
      closeSheet();
      resetExperience();
    });

    speedPresets.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        settings.speed = Number(btn.dataset.speed);
        saveSettings();
        syncControlsUI();
        audio.click();
        haptic(8);
      });
    });

    speedSlider.addEventListener('input', () => {
      settings.speed = clamp(Number(speedSlider.value), 0.25, 3.5);
      saveSettings();
      syncControlsUI();
    });

    wireCustomSelect(styleSelect, (val) => {
      settings.brushStyle = val;
      saveSettings();
      showToast('Brush: ' + val.charAt(0).toUpperCase() + val.slice(1));
    });

    wireCustomSelect(paceSelect, (val) => {
      settings.darknessPace = Number(val);
      saveSettings();
      reachedComplete = getTargetDarkness() >= 100;
      completeBadge.classList.toggle('is-visible', reachedComplete);
      showToast('Darkness target: ~' + val + ' slashes');
    });

    autoSlashToggle.addEventListener('click', () => {
      audio.unlock();
      settings.autoSlash = !settings.autoSlash;
      saveSettings();
      syncControlsUI();
      if (settings.autoSlash) autoTimer = 0.28;
      audio.click();
      haptic(8);
    });

    soundSheetToggle.addEventListener('click', () => {
      settings.soundEnabled = !settings.soundEnabled;
      saveSettings();
      syncControlsUI();
      if (settings.soundEnabled) {
        audio.unlock();
        audio.click();
      }
      haptic(8);
    });

    hapticToggle.addEventListener('click', () => {
      settings.hapticsEnabled = !settings.hapticsEnabled;
      saveSettings();
      syncControlsUI();
      audio.click();
      if (settings.hapticsEnabled) haptic(14);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.custom-select')) {
        closeAllSelects();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && settingsSheet.classList.contains('is-open')) {
        closeSheet();
      } else if (e.key === ' ' && document.activeElement.tagName !== 'BUTTON') {
        e.preventDefault();
        setPaused(!paused);
      }
    });

    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => resizeCanvas());
      ro.observe(canvasFrame);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        lastFrameTime = 0;
        saveSettings();
      }
    });
  }

  function registerSW() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  function boot() {
    createGrainTile();
    initMotes();
    resizeCanvas();
    applyTheme(0);
    syncControlsUI();
    updateStatsDOM();
    bindEvents();
    registerSW();

    // Seed an evocative opening slash right as the canvas opens
    setTimeout(() => {
      if (slashCount === 0 && !paused && !clearing) {
        createAutoSlash({ x: 0.48, y: 0.52 }, -Math.PI * 0.23);
        scheduleNextAutoSlash();
      }
    }, 280);

    rafId = requestAnimationFrame(tick);
  }

  boot();
})();
