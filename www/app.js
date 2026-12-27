(() => {
  'use strict';

  const STORAGE_KEY = 'crimson_slash_v3';
  const MAX_HISTORY = 220;
  const MAX_ACTIVE_DRIPS = 80;
  const BLADE_CYCLE = ['katana', 'scalpel', 'cleave', 'claw'];
  const FLOW_CYCLE = ['none', 'subtle', 'real', 'heavy'];

  const DEFAULT_SETTINGS = {
    speed: 1,
    depthScale: 1,
    brushStyle: 'katana',
    surface: 'vellum',
    bloodFlow: 'real',
    tone: 'arterial',
    darknessPace: 90,
    audioProfile: 'realistic',
    volume: 0.82,
    autoSlash: false,
    soundEnabled: true,
    hapticsEnabled: true,
    velocitySpray: true,
    naturalDrying: true,
    lifetimeSlashes: 0
  };

  const BLADE_NAMES = {
    katana: 'Katana',
    scalpel: 'Scalpel',
    cleave: 'Cleave',
    claw: 'Claw'
  };

  const SURFACE_NAMES = {
    vellum: 'Vellum',
    leather: 'Leather',
    washi: 'Washi',
    slate: 'Slate'
  };

  const TONE_NAMES = {
    arterial: 'Arterial Crimson',
    venous: 'Venous Burgundy',
    clot: 'Clot Dark',
    ember: 'Vermilion Lacquer',
    sumi: 'Sumi Ink'
  };

  const FLOW_CONFIG = {
    none:   { label: 'None',   beads: 0, dripChance: 0,    maxLen: 0,    speed: 0,    sprayMul: 0.0 },
    subtle: { label: 'Subtle', beads: 3, dripChance: 0.28, maxLen: 0.16, speed: 0.58, sprayMul: 0.55 },
    real:   { label: 'Real',   beads: 5, dripChance: 0.52, maxLen: 0.36, speed: 0.92, sprayMul: 1.0 },
    heavy:  { label: 'Heavy',  beads: 8, dripChance: 0.78, maxLen: 0.68, speed: 1.32, sprayMul: 1.55 }
  };

  // Multi-tone optical liquid & coagulation palettes
  const TONES = {
    arterial: {
      fresh:  [196, 20, 30],
      bright: [232, 46, 56],
      mid:    [126, 9, 17],
      deep:   [32, 2, 5],
      dried:  [72, 7, 11],
      bruise: [122, 26, 24],
      glint:  [255, 228, 220]
    },
    venous: {
      fresh:  [136, 12, 22],
      bright: [176, 28, 42],
      mid:    [78, 5, 11],
      deep:   [20, 2, 4],
      dried:  [46, 4, 8],
      bruise: [80, 18, 22],
      glint:  [244, 198, 198]
    },
    clot: {
      fresh:  [92, 10, 15],
      bright: [126, 20, 26],
      mid:    [52, 4, 7],
      deep:   [14, 1, 3],
      dried:  [32, 3, 5],
      bruise: [64, 14, 14],
      glint:  [226, 174, 170]
    },
    ember: {
      fresh:  [214, 44, 24],
      bright: [244, 86, 56],
      mid:    [144, 18, 10],
      deep:   [38, 4, 3],
      dried:  [86, 12, 8],
      bruise: [132, 34, 18],
      glint:  [255, 236, 210]
    },
    sumi: {
      fresh:  [40, 34, 32],
      bright: [72, 62, 58],
      mid:    [20, 16, 16],
      deep:   [7, 5, 5],
      dried:  [24, 20, 19],
      bruise: [62, 50, 46],
      glint:  [226, 218, 212]
    }
  };

  const SURFACE_THEMES = {
    vellum: {
      baseStops: ['#EED6BE', '#E2C2A2', '#CEAA88'],
      bgOuter: [228, 203, 176],
      bgInner: [241, 222, 200],
      ink: [43, 29, 22],
      inkMuted: [58, 38, 28, 0.65],
      surface: [255, 246, 236, 0.56],
      surfaceStrong: [244, 229, 212, 0.96],
      border: [82, 52, 36, 0.18],
      rimLight: 'rgba(255, 242, 228, 0.42)',
      dermis: [228, 192, 168],
      isDark: false
    },
    leather: {
      baseStops: ['#CFA47A', '#B98A5F', '#946740'],
      bgOuter: [176, 134, 96],
      bgInner: [204, 162, 122],
      ink: [38, 24, 16],
      inkMuted: [48, 30, 18, 0.72],
      surface: [240, 212, 182, 0.44],
      surfaceStrong: [212, 178, 144, 0.96],
      border: [62, 36, 18, 0.24],
      rimLight: 'rgba(255, 226, 194, 0.3)',
      dermis: [210, 166, 126],
      isDark: false
    },
    washi: {
      baseStops: ['#F6EFE3', '#EDE0CB', '#DCCCB0'],
      bgOuter: [236, 226, 209],
      bgInner: [246, 239, 227],
      ink: [38, 30, 25],
      inkMuted: [58, 43, 33, 0.62],
      surface: [255, 250, 240, 0.56],
      surfaceStrong: [246, 239, 226, 0.96],
      border: [74, 52, 38, 0.16],
      rimLight: 'rgba(255, 252, 246, 0.46)',
      dermis: [240, 226, 206],
      isDark: false
    },
    slate: {
      baseStops: ['#3D3635', '#2C2625', '#1C1817'],
      bgOuter: [26, 23, 22],
      bgInner: [44, 38, 36],
      ink: [240, 228, 212],
      inkMuted: [224, 210, 194, 0.66],
      surface: [46, 38, 36, 0.64],
      surfaceStrong: [36, 30, 29, 0.97],
      border: [240, 228, 212, 0.15],
      rimLight: 'rgba(235, 214, 200, 0.22)',
      dermis: [106, 94, 90],
      isDark: true
    }
  };

  const DARK_TARGET = {
    bgOuter: [18, 10, 11],
    bgInner: [30, 16, 18],
    ink: [242, 230, 214],
    inkMuted: [230, 212, 190, 0.66],
    surface: [28, 15, 17, 0.68],
    surfaceStrong: [26, 15, 17, 0.97],
    border: [242, 230, 214, 0.16]
  };

  // DOM
  const rootEl = document.documentElement;
  const themeColorMeta = document.getElementById('themeColorMeta');
  const paperGrainEl = document.getElementById('paperGrain');
  const brandSubEl = document.getElementById('brandSub');
  const canvasFrame = document.getElementById('canvasFrame');
  const canvas = document.getElementById('slashCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const slashCountEl = document.getElementById('slashCount');
  const darknessValueEl = document.getElementById('darknessValue');
  const undoBtn = document.getElementById('undoBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const tuneToggleBtn = document.getElementById('tuneToggleBtn');
  const clearBtn = document.getElementById('clearBtn');
  const quickBladeBtn = document.getElementById('quickBladeBtn');
  const quickFlowBtn = document.getElementById('quickFlowBtn');
  const resetBtn = document.getElementById('resetBtn');
  const pausedPill = document.getElementById('pausedPill');
  const completeBadge = document.getElementById('completeBadge');
  const canvasHint = document.getElementById('canvasHint');
  const wipeVeil = document.getElementById('wipeVeil');
  const toastEl = document.getElementById('toast');

  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const settingsSheet = document.getElementById('settingsSheet');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const styleSelect = document.getElementById('styleSelect');
  const toneSelect = document.getElementById('toneSelect');
  const surfaceSelect = document.getElementById('surfaceSelect');
  const paceSelect = document.getElementById('paceSelect');
  const audioProfileSelect = document.getElementById('audioProfileSelect');
  const flowPresets = document.getElementById('flowPresets');
  const flowReadout = document.getElementById('flowReadout');
  const depthSlider = document.getElementById('depthSlider');
  const depthReadout = document.getElementById('depthReadout');
  const speedPresets = document.getElementById('speedPresets');
  const speedSlider = document.getElementById('speedSlider');
  const speedReadout = document.getElementById('speedReadout');
  const volSlider = document.getElementById('volSlider');
  const volReadout = document.getElementById('volReadout');
  const soundSheetToggle = document.getElementById('soundSheetToggle');
  const hapticToggle = document.getElementById('hapticToggle');
  const sprayToggle = document.getElementById('sprayToggle');
  const dryToggle = document.getElementById('dryToggle');
  const autoSlashToggle = document.getElementById('autoSlashToggle');
  const lifetimeCountEl = document.getElementById('lifetimeCount');
  const saveImgBtn = document.getElementById('saveImgBtn');
  const sheetResetBtn = document.getElementById('sheetResetBtn');

  // Four physical cached planes so overlapping cuts NEVER paste rims over cavities!
  const grainCanvas = document.createElement('canvas');
  const paperCanvas = document.createElement('canvas');
  const rimCanvas = document.createElement('canvas');
  const cleftCanvas = document.createElement('canvas');
  const dripCanvas = document.createElement('canvas');
  const paperCtx = paperCanvas.getContext('2d');
  const rimCtx = rimCanvas.getContext('2d');
  const cleftCtx = cleftCanvas.getContext('2d');
  const dripCtx = dripCanvas.getContext('2d');

  // State
  let settings = loadSettings();
  let paused = false;
  let slashCount = 0;
  let inkEnergy = 0;
  let displayDarkness = 0;
  let lastThemeKey = '';
  let lastShownCount = -1;
  let lastShownDark = -1;
  let reachedComplete = false;
  let hasInteracted = false;
  let nextSlashId = 1;
  let shakeMag = 0;

  let cssWidth = 1;
  let cssHeight = 1;
  let dpr = 1;

  let slashHistory = [];
  let activeSlashes = [];
  let activeDrips = [];
  let pendingQueue = [];
  let motes = [];
  let bottomPool = [];

  let autoTimer = 1.2;
  let lastFrameTime = 0;
  let clearing = false;
  let clearElapsed = 0;
  const CLEAR_DURATION = 0.65;
  let toastTimer = 0;
  let resetConfirmTimer = 0;
  let sheetResetConfirmTimer = 0;
  let lastDripSoundTime = 0;

  // Pointer state (unclamped out-of-edge bounds prevent skewing!)
  let pointer = {
    active: false,
    id: null,
    points: [],
    lastTime: 0,
    totalDist: 0,
    maxSpeed: 0,
    lastLiveSound: 0
  };

  // Multi-layered realistic Web Audio foley
  const audio = {
    ctx: null,
    master: null,
    comp: null,
    noiseWhite: null,
    noisePink: null,
    unlock() {
      if (!settings.soundEnabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.comp = this.ctx.createDynamicsCompressor();
          this.comp.threshold.value = -14;
          this.comp.knee.value = 18;
          this.comp.ratio.value = 4;
          this.comp.attack.value = 0.004;
          this.comp.release.value = 0.16;

          this.master = this.ctx.createGain();
          this.master.gain.value = clamp(settings.volume * 0.58, 0.05, 0.65);
          this.master.connect(this.comp);
          this.comp.connect(this.ctx.destination);
          this.buildBuffers();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch {}
    },
    setVolume(v) {
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(clamp(v * 0.58, 0.04, 0.65), this.ctx.currentTime, 0.04);
      }
    },
    buildBuffers() {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.1);
      const wBuf = this.ctx.createBuffer(1, len, sr);
      const pBuf = this.ctx.createBuffer(1, len, sr);
      const wd = wBuf.getChannelData(0);
      const pd = pBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        wd[i] = w;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        pd[i] = (b0 + b1 + b2 + w * 0.18) * 1.45;
      }
      this.noiseWhite = wBuf;
      this.noisePink = pBuf;
    },
    slash(intensity, style, hasIntersection) {
      if (!settings.soundEnabled || !this.ctx || !this.noiseWhite || this.ctx.state !== 'running') return;
      try {
        const prof = settings.audioProfile;
        const now = this.ctx.currentTime;
        const pwr = clamp(intensity + (hasIntersection ? 0.18 : 0), 0.35, 1.35);
        const dur = style === 'cleave' ? 0.29 + pwr * 0.12 : style === 'scalpel' ? 0.14 + pwr * 0.07 : 0.21 + pwr * 0.1;

        // 1. Air whoosh
        const whoosh = this.ctx.createBufferSource();
        whoosh.buffer = this.noisePink;
        const wf = this.ctx.createBiquadFilter();
        wf.type = 'bandpass';
        const fStart = style === 'scalpel' ? 1950 : style === 'cleave' ? 400 : 880;
        const fPeak = fStart * (style === 'scalpel' ? 1.85 : 2.7) * (0.9 + Math.random() * 0.2);
        wf.frequency.setValueAtTime(fStart, now);
        wf.frequency.exponentialRampToValueAtTime(fPeak, now + dur * 0.25);
        wf.frequency.exponentialRampToValueAtTime(Math.max(180, fStart * 0.42), now + dur);
        wf.Q.value = prof === 'zen' ? 1.1 : 1.95;
        const wg = this.ctx.createGain();
        wg.gain.setValueAtTime(0.0001, now);
        wg.gain.linearRampToValueAtTime((prof === 'zen' ? 0.24 : 0.42) * pwr, now + 0.017);
        wg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        whoosh.connect(wf);
        wf.connect(wg);
        wg.connect(this.master);
        whoosh.start(now, Math.random() * 0.4, dur + 0.04);

        // 2. Metallic steel shimmer
        if (prof === 'realistic' || prof === 'blade') {
          const steelGain = prof === 'blade' ? 0.09 : 0.05;
          const baseHz = style === 'scalpel' ? 3200 : style === 'cleave' ? 1420 : 2120;
          [1, 1.49, 2.14].forEach((r, idx) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            const f0 = baseHz * r * (0.96 + Math.random() * 0.08);
            osc.frequency.setValueAtTime(f0, now);
            osc.frequency.exponentialRampToValueAtTime(f0 * 0.6, now + dur * (0.76 + idx * 0.2));
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime((steelGain * pwr) / (idx + 1), now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);
            osc.connect(g);
            g.connect(this.master);
            osc.start(now);
            osc.stop(now + dur + 0.04);
          });
        }

        // 3. Physical tear + thump
        if (prof === 'realistic' || prof === 'wet') {
          const tearCount = (style === 'cleave' ? 5 : style === 'claw' ? 4 : 3) + (hasIntersection ? 2 : 0);
          for (let i = 0; i < tearCount; i++) {
            const tOff = i * (0.02 + Math.random() * 0.02);
            const tDur = 0.038 + Math.random() * 0.034;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseWhite;
            const hp = this.ctx.createBiquadFilter();
            hp.type = 'bandpass';
            hp.frequency.value = (style === 'cleave' ? 660 : 1420) + Math.random() * 1450;
            hp.Q.value = prof === 'wet' ? 3.2 : 1.7;
            const tg = this.ctx.createGain();
            tg.gain.setValueAtTime(0.0001, now + tOff);
            tg.gain.linearRampToValueAtTime((prof === 'wet' ? 0.26 : 0.16) * pwr, now + tOff + 0.006);
            tg.gain.exponentialRampToValueAtTime(0.0001, now + tOff + tDur);
            src.connect(hp);
            hp.connect(tg);
            tg.connect(this.master);
            src.start(now + tOff, Math.random() * 0.5, tDur + 0.02);
          }

          const sub = this.ctx.createOscillator();
          const sg = this.ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(style === 'cleave' ? 96 : hasIntersection ? 114 : 132, now);
          sub.frequency.exponentialRampToValueAtTime(36, now + 0.1);
          sg.gain.setValueAtTime(0.0001, now);
          sg.gain.linearRampToValueAtTime((style === 'cleave' ? 0.36 : 0.22) * pwr, now + 0.005);
          sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          sub.connect(sg);
          sg.connect(this.master);
          sub.start(now);
          sub.stop(now + 0.13);
        }

        // 4. Wet viscous tail (boosted when crossing an existing cut!)
        if (prof === 'wet' || (prof === 'realistic' && settings.bloodFlow !== 'none')) {
          const wet = this.ctx.createBufferSource();
          wet.buffer = this.noisePink;
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'bandpass';
          lp.frequency.setValueAtTime(hasIntersection ? 520 : 660, now + 0.025);
          lp.frequency.exponentialRampToValueAtTime(1700, now + dur * 0.85);
          lp.Q.value = 3.6;
          const wg2 = this.ctx.createGain();
          const amp = (prof === 'wet' ? 0.24 : 0.1) * pwr * (hasIntersection ? 1.45 : 1);
          wg2.gain.setValueAtTime(0.0001, now + 0.02);
          wg2.gain.linearRampToValueAtTime(amp, now + 0.065);
          wg2.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.09);
          wet.connect(lp);
          lp.connect(wg2);
          wg2.connect(this.master);
          wet.start(now + 0.02, Math.random() * 0.3, dur + 0.12);
        }
      } catch {}
    },
    drip() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      if (settings.audioProfile === 'blade') return;
      const nowMs = performance.now();
      if (nowMs - lastDripSoundTime < 220) return;
      lastDripSoundTime = nowMs;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const f0 = 400 + Math.random() * 240;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.98, now + 0.056);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(settings.audioProfile === 'wet' ? 0.085 : 0.04, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.085);
      } catch {}
    },
    dragTick(speed) {
      if (!settings.soundEnabled || !this.ctx || !this.noiseWhite || this.ctx.state !== 'running') return;
      if (settings.audioProfile === 'zen') return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseWhite;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = clamp(650 + speed * 520, 600, 2600);
        bp.Q.value = 2.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.042, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.044);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(now, Math.random() * 0.5, 0.052);
      } catch {}
    },
    clothWipe() {
      if (!settings.soundEnabled || !this.ctx || !this.noisePink || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noisePink;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(1600, now);
        lp.frequency.exponentialRampToValueAtTime(340, now + 0.52);
        lp.Q.value = 0.8;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.32, now + 0.11);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        src.start(now, 0, 0.62);
      } catch {}
    },
    click() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.032);
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.042);
      } catch {}
    },
    bell(deep) {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const base = deep ? 174.61 : 261.63;
        [1, 2.01, 2.75].forEach((r, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * r, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime([0.2, 0.08, 0.04][idx], now + 0.035);
          g.gain.exponentialRampToValueAtTime(0.0001, now + (deep ? 2.8 : 1.5) / (idx * 0.4 + 1));
          osc.connect(g);
          g.connect(this.master);
          osc.start(now);
          osc.stop(now + 3);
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

  function mixRgb(a, b, t) {
    return [
      Math.round(lerp(a[0], b[0], t)),
      Math.round(lerp(a[1], b[1], t)),
      Math.round(lerp(a[2], b[2], t))
    ];
  }

  function rgb(c, a) {
    if (a === undefined) return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
    return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a.toFixed(3) + ')';
  }

  function hex(c) {
    const h = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
    return '#' + h(c[0]) + h(c[1]) + h(c[2]);
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('crimson_slash_v2');
      if (!raw) return { ...DEFAULT_SETTINGS };
      const p = JSON.parse(raw);
      return {
        speed: clamp(Number(p.speed) || 1, 0.3, 3.5),
        depthScale: clamp(Number(p.depthScale) || 1, 0.55, 1.9),
        brushStyle: BLADE_CYCLE.includes(p.brushStyle) ? p.brushStyle : 'katana',
        surface: SURFACE_THEMES[p.surface] ? p.surface : 'vellum',
        bloodFlow: FLOW_CYCLE.includes(p.bloodFlow) ? p.bloodFlow : 'real',
        tone: TONES[p.tone] ? p.tone : 'arterial',
        darknessPace: [0, 50, 90, 160].includes(Number(p.darknessPace)) ? Number(p.darknessPace) : 90,
        audioProfile: ['realistic', 'wet', 'blade', 'zen'].includes(p.audioProfile) ? p.audioProfile : 'realistic',
        volume: clamp(typeof p.volume === 'number' ? p.volume : 0.82, 0.1, 1),
        autoSlash: p.autoSlash === true,
        soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
        hapticsEnabled: typeof p.hapticsEnabled === 'boolean' ? p.hapticsEnabled : true,
        velocitySpray: typeof p.velocitySpray === 'boolean' ? p.velocitySpray : true,
        naturalDrying: typeof p.naturalDrying === 'boolean' ? p.naturalDrying : true,
        lifetimeSlashes: Math.max(0, Math.floor(Number(p.lifetimeSlashes) || 0))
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

  function applyTheme(dark01) {
    const d = clamp(dark01, 0, 1);
    const key = settings.surface + ':' + d.toFixed(3) + ':' + settings.tone;
    if (key === lastThemeKey) return;
    lastThemeKey = key;

    const st = SURFACE_THEMES[settings.surface];
    const tone = TONES[settings.tone];
    const bgOuter = mixRgb(st.bgOuter, DARK_TARGET.bgOuter, d);
    const bgInner = mixRgb(st.bgInner, DARK_TARGET.bgInner, d);
    const ink = mixRgb(st.ink, DARK_TARGET.ink, d);
    const inkMuted = [
      lerp(st.inkMuted[0], DARK_TARGET.inkMuted[0], d),
      lerp(st.inkMuted[1], DARK_TARGET.inkMuted[1], d),
      lerp(st.inkMuted[2], DARK_TARGET.inkMuted[2], d),
      lerp(st.inkMuted[3], DARK_TARGET.inkMuted[3], d)
    ];
    const surf = [
      lerp(st.surface[0], DARK_TARGET.surface[0], d),
      lerp(st.surface[1], DARK_TARGET.surface[1], d),
      lerp(st.surface[2], DARK_TARGET.surface[2], d),
      lerp(st.surface[3], DARK_TARGET.surface[3], d)
    ];
    const surfS = [
      lerp(st.surfaceStrong[0], DARK_TARGET.surfaceStrong[0], d),
      lerp(st.surfaceStrong[1], DARK_TARGET.surfaceStrong[1], d),
      lerp(st.surfaceStrong[2], DARK_TARGET.surfaceStrong[2], d),
      lerp(st.surfaceStrong[3], DARK_TARGET.surfaceStrong[3], d)
    ];
    const border = [
      lerp(st.border[0], DARK_TARGET.border[0], d),
      lerp(st.border[1], DARK_TARGET.border[1], d),
      lerp(st.border[2], DARK_TARGET.border[2], d),
      lerp(st.border[3], DARK_TARGET.border[3], d)
    ];
    const accent = mixRgb(tone.mid, tone.fresh, d * 0.65);

    rootEl.style.setProperty('--bg-outer', rgb(bgOuter));
    rootEl.style.setProperty('--bg-inner', rgb(bgInner));
    rootEl.style.setProperty('--ink-primary', rgb(ink));
    rootEl.style.setProperty('--ink-muted', rgb(inkMuted, inkMuted[3]));
    rootEl.style.setProperty('--surface', rgb(surf, surf[3]));
    rootEl.style.setProperty('--surface-strong', rgb(surfS, surfS[3]));
    rootEl.style.setProperty('--surface-border', rgb(border, border[3]));
    rootEl.style.setProperty('--accent', rgb(accent));
    rootEl.style.setProperty('--accent-soft', rgb(accent, st.isDark ? 0.24 : lerp(0.14, 0.22, d)));
    rootEl.style.setProperty('--grain-opacity', (st.isDark ? 0.1 : lerp(0.24, 0.08, d)).toFixed(3));
    rootEl.style.setProperty('--dark-progress', d.toFixed(4));

    if (themeColorMeta) themeColorMeta.setAttribute('content', hex(bgOuter));
  }

  // Enhanced bump-relief procedural texture generator (clearer pores, creases & lighting)
  function buildGrainTile() {
    const sz = 256;
    grainCanvas.width = sz;
    grainCanvas.height = sz;
    const g = grainCanvas.getContext('2d');
    const mode = settings.surface;
    const img = g.createImageData(sz, sz);
    const buf = img.data;

    for (let i = 0; i < buf.length; i += 4) {
      let base = 240;
      let spread = 24;
      if (mode === 'leather') { base = 228; spread = 44; }
      else if (mode === 'slate') { base = 180; spread = 38; }
      const v = clamp(base + (Math.random() - 0.5) * spread, 118, 255);
      buf[i] = v;
      buf[i + 1] = clamp(v - (mode === 'slate' ? 2 : 7), 112, 252);
      buf[i + 2] = clamp(v - (mode === 'slate' ? 3 : 16), 106, 246);
      buf[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);

    if (mode === 'vellum') {
      // Paired dark pore + bright rim dot = unmistakable 3D micro-relief!
      for (let i = 0; i < 460; i++) {
        const x = Math.random() * sz;
        const y = Math.random() * sz;
        const r = 0.55 + Math.random() * 1.15;
        g.fillStyle = 'rgba(118,74,50,0.19)';
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,246,236,0.38)';
        g.beginPath();
        g.arc(x + 0.65, y + 0.65, r * 0.68, 0, Math.PI * 2);
        g.fill();
      }
      g.lineWidth = 0.7;
      for (let i = 0; i < 72; i++) {
        const x = Math.random() * sz;
        const y = Math.random() * sz;
        const len = 10 + Math.random() * 26;
        const ang = (Math.random() - 0.5) * 0.85;
        g.strokeStyle = i % 2 === 0 ? 'rgba(112,68,46,0.13)' : 'rgba(255,244,230,0.22)';
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang + 0.45) * 4.5, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        g.stroke();
      }
    } else if (mode === 'leather') {
      for (let i = 0; i < 380; i++) {
        const x = Math.random() * sz;
        const y = Math.random() * sz;
        const r = 1.2 + Math.random() * 3.1;
        g.strokeStyle = 'rgba(66,38,18,0.24)';
        g.fillStyle = 'rgba(238,196,152,0.14)';
        g.lineWidth = 0.7;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    } else if (mode === 'washi') {
      g.lineCap = 'round';
      for (let i = 0; i < 140; i++) {
        const x = Math.random() * sz;
        const y = Math.random() * sz;
        const len = 8 + Math.random() * 26;
        const ang = Math.random() * Math.PI * 2;
        g.strokeStyle = i % 3 === 0 ? 'rgba(255,250,242,0.4)' : 'rgba(92,68,46,0.12)';
        g.lineWidth = 0.5 + Math.random() * 0.7;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(ang + 0.5) * len * 0.5, y + Math.sin(ang + 0.5) * len * 0.5, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        g.stroke();
      }
    } else {
      for (let i = 0; i < 300; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,244,234,0.09)' : 'rgba(0,0,0,0.24)';
        g.fillRect(Math.random() * sz, Math.random() * sz, 1 + Math.random() * 2, 1 + Math.random() * 1.5);
      }
    }

    paperGrainEl.style.backgroundImage = 'url(' + grainCanvas.toDataURL('image/png') + ')';
  }

  function rebuildPaperCache() {
    if (paperCanvas.width === 0 || paperCanvas.height === 0) return;
    const w = paperCanvas.width;
    const h = paperCanvas.height;
    const st = SURFACE_THEMES[settings.surface];

    const grad = paperCtx.createRadialGradient(w * 0.38, h * 0.28, w * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    grad.addColorStop(0, st.baseStops[0]);
    grad.addColorStop(0.54, st.baseStops[1]);
    grad.addColorStop(1, st.baseStops[2]);
    paperCtx.fillStyle = grad;
    paperCtx.fillRect(0, 0, w, h);

    // Subtle organic subsurface warmth / clouds
    for (let i = 0; i < 12; i++) {
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      const r = Math.min(w, h) * (0.14 + Math.random() * 0.32);
      const rg = paperCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
      let c0 = 'rgba(182,118,86,0.08)';
      if (settings.surface === 'vellum') c0 = i % 2 === 0 ? 'rgba(196,118,88,0.09)' : 'rgba(255,234,214,0.14)';
      else if (settings.surface === 'leather') c0 = i % 2 === 0 ? 'rgba(104,58,28,0.14)' : 'rgba(242,196,144,0.09)';
      else if (settings.surface === 'slate') c0 = i % 2 === 0 ? 'rgba(255,244,234,0.035)' : 'rgba(0,0,0,0.16)';
      else c0 = i % 2 === 0 ? 'rgba(176,142,102,0.07)' : 'rgba(255,248,236,0.14)';
      rg.addColorStop(0, c0);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      paperCtx.fillStyle = rg;
      paperCtx.fillRect(0, 0, w, h);
    }

    const pat = paperCtx.createPattern(grainCanvas, 'repeat');
    if (pat) {
      paperCtx.save();
      paperCtx.globalAlpha = st.isDark ? 0.25 : 0.48;
      paperCtx.globalCompositeOperation = 'multiply';
      paperCtx.fillStyle = pat;
      paperCtx.fillRect(0, 0, w, h);
      paperCtx.restore();
    }

    // Fine directional micro tension creases
    if (settings.surface === 'vellum' || settings.surface === 'leather') {
      paperCtx.save();
      paperCtx.strokeStyle = 'rgba(104,60,36,0.07)';
      paperCtx.lineWidth = Math.max(0.8, dpr * 0.75);
      for (let i = 0; i < 22; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const len = Math.min(w, h) * (0.09 + Math.random() * 0.16);
        const a = -0.3 + Math.random() * 0.6;
        paperCtx.beginPath();
        paperCtx.moveTo(x, y);
        paperCtx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 + 8 * dpr, x + Math.cos(a) * len, y + Math.sin(a) * len);
        paperCtx.stroke();
      }
      paperCtx.restore();
    }

    // Soft bevel rim framing slab
    const edge = paperCtx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, st.isDark ? 'rgba(0,0,0,0.44)' : 'rgba(52,24,14,0.2)');
    paperCtx.fillStyle = edge;
    paperCtx.fillRect(0, 0, w, h);
  }

  function initMotes() {
    motes = [];
    for (let i = 0; i < 16; i++) {
      motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.15,
        vy: -(0.004 + Math.random() * 0.009),
        vx: (Math.random() - 0.5) * 0.005,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.08 + Math.random() * 0.16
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

    [canvas, paperCanvas, rimCanvas, cleftCanvas, dripCanvas].forEach((c) => {
      c.width = pw;
      c.height = ph;
    });

    rebuildPaperCache();
    rebuildAllSettledPlanes();
  }

  // Smooth continuous normal field (zero flipping or edge twisting!)
  function computeSmoothNormals(pxPts) {
    const count = pxPts.length;
    const normals = new Array(count);
    for (let i = 0; i < count; i++) {
      const i0 = Math.max(0, i - 2);
      const i1 = Math.min(count - 1, i + 2);
      const tx = pxPts[i1].x - pxPts[i0].x;
      const ty = pxPts[i1].y - pxPts[i0].y;
      const ln = Math.hypot(tx, ty);
      if (ln < 0.001) {
        normals[i] = i > 0 ? { x: normals[i - 1].x, y: normals[i - 1].y } : { x: 0, y: -1 };
      } else {
        let nx = -ty / ln;
        let ny = tx / ln;
        if (i > 0) {
          const prev = normals[i - 1];
          if (nx * prev.x + ny * prev.y < 0) {
            nx = -nx;
            ny = -ny;
          }
          nx = prev.x * 0.35 + nx * 0.65;
          ny = prev.y * 0.35 + ny * 0.65;
          const nLen = Math.hypot(nx, ny) || 1;
          nx /= nLen;
          ny /= nLen;
        }
        normals[i] = { x: nx, y: ny };
      }
    }
    return normals;
  }

  // Clean input path so borders never twist or hook the stroke sideways
  function smoothRawPath(rawPts) {
    if (rawPts.length < 3) return rawPts;
    const cleaned = [rawPts[0]];
    for (let i = 1; i < rawPts.length - 1; i++) {
      const prev = cleaned[cleaned.length - 1];
      if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].y - prev.y) >= 0.01) {
        cleaned.push(rawPts[i]);
      }
    }
    const last = rawPts[rawPts.length - 1];
    const prevEnd = cleaned[cleaned.length - 1];
    if (Math.hypot(last.x - prevEnd.x, last.y - prevEnd.y) >= 0.014) {
      cleaned.push(last);
    }
    if (cleaned.length < 3) return cleaned;

    // 2-pass Laplacian smoothing on interior vertices only
    let cur = cleaned.map((p) => ({ x: p.x, y: p.y }));
    for (let pass = 0; pass < 2; pass++) {
      const next = [{ x: cur[0].x, y: cur[0].y }];
      for (let i = 1; i < cur.length - 1; i++) {
        next.push({
          x: cur[i - 1].x * 0.24 + cur[i].x * 0.52 + cur[i + 1].x * 0.24,
          y: cur[i - 1].y * 0.24 + cur[i].y * 0.52 + cur[i + 1].y * 0.24
        });
      }
      next.push({ x: cur[cur.length - 1].x, y: cur[cur.length - 1].y });
      cur = next;
    }
    return cur;
  }

  // Segment intersection check for realistic merging X-cavities & cross-bleeding!
  function segIntersect(a, b, c, d) {
    const rX = b.x - a.x;
    const rY = b.y - a.y;
    const sX = d.x - c.x;
    const sY = d.y - c.y;
    const denom = rX * sY - rY * sX;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((c.x - a.x) * sY - (c.y - a.y) * sX) / denom;
    const u = ((c.x - a.x) * rY - (c.y - a.y) * rX) / denom;
    if (t >= 0.08 && t <= 0.92 && u >= 0.08 && u <= 0.92) {
      return { x: a.x + t * rX, y: a.y + t * rY, t };
    }
    return null;
  }

  function findCrossings(pts, myWidth) {
    const hits = [];
    const recent = slashHistory.slice(-40);
    for (let sIdx = 0; sIdx < recent.length; sIdx++) {
      const other = recent[sIdx];
      const oPts = other.points;
      let foundOne = false;
      for (let i = 0; i < pts.length - 2 && !foundOne; i += 2) {
        for (let j = 0; j < oPts.length - 2; j += 2) {
          const hit = segIntersect(pts[i], pts[i + 2], oPts[j], oPts[j + 2]);
          if (hit) {
            hits.push({
              x: hit.x,
              y: hit.y,
              t: (i + hit.t * 2) / (pts.length - 1),
              r: Math.max(myWidth, other.baseW) * 0.78
            });
            foundOne = true;
            break;
          }
        }
      }
      if (hits.length >= 6) break;
    }
    return hits;
  }

  // Optical 3D droplet renderer (used for resting beads & pearls so they look real!)
  function renderOpticalBead(targetCtx, toneObj, bx, by, rPx, wetness, minDim) {
    if (rPx < 0.7) return;
    targetCtx.save();

    // Soft contact drop shadow below bead
    targetCtx.fillStyle = 'rgba(18, 2, 4, ' + (0.34 + wetness * 0.14).toFixed(3) + ')';
    targetCtx.beginPath();
    targetCtx.ellipse(bx + rPx * 0.14, by + rPx * 0.34, rPx * 0.98, rPx * 0.92, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // Plump gravity-leaning teardrop silhouette
    const baseC = mixRgb(toneObj.dried, toneObj.mid, Math.max(0.28, wetness));
    const brightC = mixRgb(toneObj.dried, toneObj.bright, wetness);
    const bodyGrad = targetCtx.createRadialGradient(
      bx - rPx * 0.28, by - rPx * 0.3, rPx * 0.08,
      bx, by + rPx * 0.12, rPx * 1.25
    );
    bodyGrad.addColorStop(0, rgb(brightC, 0.96));
    bodyGrad.addColorStop(0.58, rgb(baseC, 0.97));
    bodyGrad.addColorStop(1, rgb(toneObj.deep, 0.98));

    targetCtx.fillStyle = bodyGrad;
    targetCtx.beginPath();
    targetCtx.ellipse(bx, by + rPx * 0.1, rPx * 0.95, rPx * 1.09, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // Internal bottom ruby caustic refraction glow
    if (wetness > 0.1) {
      targetCtx.fillStyle = rgb(toneObj.bright, 0.24 + wetness * 0.32);
      targetCtx.beginPath();
      targetCtx.ellipse(bx + rPx * 0.08, by + rPx * 0.56, rPx * 0.5, rPx * 0.26, 0, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Sharp top-left specular window glint
    targetCtx.fillStyle = rgb(toneObj.glint, 0.34 + wetness * 0.52);
    targetCtx.beginPath();
    targetCtx.ellipse(bx - rPx * 0.3, by - rPx * 0.28, Math.max(0.7, rPx * 0.32), Math.max(0.5, rPx * 0.19), -0.65, 0, Math.PI * 2);
    targetCtx.fill();

    // Tiny secondary rim reflection
    targetCtx.fillStyle = rgb(toneObj.glint, 0.2 + wetness * 0.3);
    targetCtx.beginPath();
    targetCtx.arc(bx + rPx * 0.34, by + rPx * 0.22, Math.max(0.4, rPx * 0.1), 0, Math.PI * 2);
    targetCtx.fill();

    targetCtx.restore();
  }

  function buildCutData(normPoints, style, speedFactor) {
    const n = normPoints.length;
    const depth = settings.depthScale;
    const bias = 0.28 + Math.random() * 0.18;
    const taperExp = style === 'scalpel' ? 1.55 : style === 'cleave' ? 1.05 : 1.24;
    const wobFreq = 11 + Math.random() * 12;
    const wobPhase = Math.random() * Math.PI * 2;

    const widths = [];
    const ragged = [];
    let lenSum = 0;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      if (i > 0) lenSum += Math.hypot(normPoints[i].x - normPoints[i - 1].x, normPoints[i].y - normPoints[i - 1].y);
      const s = clamp(t < bias ? t / bias : (1 - t) / (1 - bias), 0, 1);
      const env = Math.sin(t * Math.PI);
      const wob = 1 + Math.sin(t * wobFreq + wobPhase) * 0.11 * env;
      widths.push(Math.max(0.015, Math.pow(Math.sin((s * Math.PI) / 2), taperExp) * wob));
      // Deterministic micro edge-tear notches so the seam feels genuinely torn, not plastic
      ragged.push((Math.random() - 0.5) * 0.28 * env);
    }

    // Subtle organic curve jitter kept tiny so edges stay crisp & straight
    const wobbleAmp = style === 'cleave' ? 0.0014 : 0.0007;
    const pts = normPoints.map((pt, i) => {
      if (i <= 1 || i >= n - 2) return { x: pt.x, y: pt.y };
      const t = i / (n - 1);
      const prev = normPoints[i - 1];
      const next = normPoints[i + 1];
      const tx = next.x - prev.x;
      const ty = next.y - prev.y;
      const ln = Math.hypot(tx, ty) || 1;
      const off = (Math.random() - 0.5) * 2 * wobbleAmp * Math.sin(t * Math.PI);
      return { x: pt.x + (-ty / ln) * off, y: pt.y + (tx / ln) * off };
    });

    let baseW = 0.023 + Math.random() * 0.01;
    if (style === 'scalpel') baseW = 0.0095 + Math.random() * 0.004;
    else if (style === 'cleave') baseW = 0.038 + Math.random() * 0.016;
    else if (style === 'claw') baseW = 0.017 + Math.random() * 0.007;
    baseW *= depth * clamp(1.16 - speedFactor * 0.22, 0.78, 1.3);

    // Detect real crossings with existing cuts
    const crossings = findCrossings(pts, baseW);

    const flowCfg = FLOW_CONFIG[settings.bloodFlow];
    const sprayDrops = [];
    if (settings.velocitySpray && flowCfg.sprayMul > 0) {
      const sCount = Math.round((style === 'cleave' ? 14 : style === 'scalpel' ? 4 : 9) * flowCfg.sprayMul * (0.7 + Math.random() * 0.6));
      for (let i = 0; i < sCount; i++) {
        const idx = 2 + Math.floor(Math.random() * Math.max(1, n - 4));
        const p = pts[idx];
        const prev = pts[Math.max(0, idx - 1)];
        const next = pts[Math.min(n - 1, idx + 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const ln = Math.hypot(tx, ty) || 1;
        const nx = -ty / ln;
        const ny = tx / ln;
        const side = Math.random() < 0.5 ? -1 : 1;
        const forward = (Math.random() - 0.15) * 0.088 * clamp(speedFactor, 0.6, 1.55);
        const lateral = side * (0.01 + Math.random() * 0.064) * (style === 'cleave' ? 1.28 : 1);
        sprayDrops.push({
          t: idx / (n - 1),
          x: p.x + (tx / ln) * forward + nx * lateral,
          y: p.y + (ty / ln) * forward + ny * lateral,
          angle: Math.atan2(ty * 0.65 + ny * side, tx * 0.65 + nx * side),
          rx: (0.0022 + Math.random() * 0.0056) * (1.2 + Math.random() * 0.72) * Math.sqrt(depth),
          ry: (0.0017 + Math.random() * 0.0038) * Math.sqrt(depth),
          alpha: 0.62 + Math.random() * 0.34
        });
      }
    }

    // Bleed nodes: mix of stationary optical pearls + gravity-dripping runners!
    const bleedNodes = [];
    if (flowCfg.beads > 0) {
      const bCount = Math.round(flowCfg.beads * (style === 'cleave' ? 1.35 : style === 'scalpel' ? 0.65 : 1));
      for (let i = 0; i < bCount; i++) {
        const t = 0.14 + Math.random() * 0.72;
        const idx = clamp(Math.floor(t * (n - 1)), 1, n - 2);
        const p = pts[idx];
        const prev = pts[idx - 1];
        const next = pts[idx + 1];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const ln = Math.hypot(tx, ty) || 1;
        let nx = -ty / ln;
        let ny = tx / ln;
        if (ny < 0) { nx = -nx; ny = -ny; }
        const maxR = (0.004 + Math.random() * 0.0066) * (style === 'cleave' ? 1.28 : style === 'scalpel' ? 0.64 : 1) * Math.sqrt(depth);
        bleedNodes.push({
          t,
          x: p.x + nx * baseW * widths[idx] * 0.28,
          y: p.y + ny * baseW * widths[idx] * 0.28,
          r: 0,
          maxR,
          growDelay: 0.08 + Math.random() * 0.55,
          growRate: (0.5 + Math.random() * 0.45) * flowCfg.speed,
          willDrip: Math.random() < flowCfg.dripChance,
          dripped: false
        });
      }
      // Extra heavy bleeding beads right at intersecting cut junctions!
      for (let c = 0; c < crossings.length; c++) {
        const cr = crossings[c];
        bleedNodes.push({
          t: cr.t,
          x: cr.x,
          y: cr.y + cr.r * 0.16,
          r: 0,
          maxR: clamp(cr.r * 0.52, 0.0065, 0.015),
          growDelay: 0.05 + Math.random() * 0.25,
          growRate: 0.9 * flowCfg.speed,
          willDrip: Math.random() < Math.min(0.92, flowCfg.dripChance + 0.25),
          dripped: false
        });
      }
    }

    const baseDur = style === 'cleave' ? 0.17 : style === 'scalpel' ? 0.095 : 0.125;
    const inkWeight = clamp((lenSum * 1.4 + baseW * 13) * (style === 'cleave' ? 1.25 : 1), 0.55, 2.0);

    return {
      id: nextSlashId++,
      points: pts,
      widths,
      ragged,
      baseW,
      crossings,
      sprayDrops,
      bleedNodes,
      completedDrips: [],
      tone: settings.tone,
      style,
      progress: 0,
      openProgress: 0,
      duration: clamp(baseDur / settings.speed, 0.055, 0.5),
      wetness: 1,
      inkWeight,
      alpha: 0.96,
      baked: false
    };
  }

  function spawnDripFromNode(cut, node) {
    const flowCfg = FLOW_CONFIG[settings.bloodFlow];
    if (flowCfg.maxLen <= 0) return;

    if (activeDrips.length >= MAX_ACTIVE_DRIPS) {
      const oldest = activeDrips.shift();
      bakeDripToPlane(oldest);
    }

    const startR = Math.max(0.0024, node.maxR * 0.68);
    const maxLen = flowCfg.maxLen * (0.35 + Math.random() * 0.72);
    const drip = {
      slashId: cut.id,
      tone: cut.tone,
      x: node.x,
      y: node.y,
      lastRecX: node.x,
      lastRecY: node.y,
      vx: (Math.random() - 0.5) * 0.004,
      vy: (0.018 + Math.random() * 0.022) * flowCfg.speed,
      traveled: 0,
      maxLen,
      r: startR,
      startR,
      phase: Math.random() * Math.PI * 2,
      phaseSeed: Math.random() * 10,
      trail: [{ x: node.x, y: node.y, r: startR * 0.84, d: 0 }]
    };
    activeDrips.push(drip);
    if (Math.random() < 0.42) audio.drip();
  }

  function spawnUserStroke(normPoints, speedFactor, isTap) {
    const style = settings.brushStyle;
    if (style === 'claw') {
      const p0 = normPoints[0];
      const pLast = normPoints[normPoints.length - 1];
      const tx = pLast.x - p0.x;
      const ty = pLast.y - p0.y;
      const ln = Math.hypot(tx, ty) || 1;
      const nx = -ty / ln;
      const ny = tx / ln;
      const gap = 0.048 * Math.sqrt(settings.depthScale);
      // Do NOT clamp individual points to [0,1] — let claws slice cleanly off the border!
      [-1, 0, 1].forEach((offset, idx) => {
        const shifted = normPoints.map((pt) => ({
          x: pt.x + nx * offset * gap,
          y: pt.y + ny * offset * gap
        }));
        const go = () => commitCut(buildCutData(shifted, 'claw', speedFactor), idx === 0);
        if (idx === 0) go();
        else pendingQueue.push({ delay: idx * 0.036, fn: go });
      });
      shakeMag = Math.max(shakeMag, 3.2);
      haptic([12, 22, 16]);
      return;
    }

    const cut = buildCutData(normPoints, style, speedFactor);
    if (!isTap) cut.duration = Math.min(cut.duration, 0.09);
    commitCut(cut, true);
    if (style === 'cleave') shakeMag = Math.max(shakeMag, 4.4);
    else if (cut.crossings.length > 0) shakeMag = Math.max(shakeMag, 2.2);
    haptic(style === 'cleave' ? [18, 18, 12] : style === 'scalpel' ? 8 : cut.crossings.length > 0 ? [10, 14, 10] : 12);
  }

  // Straight unbiased angle line (no per-coordinate clamping distortion!)
  function makeAutoLine(origin, forcedAngle) {
    const c = origin || { x: 0.2 + Math.random() * 0.6, y: 0.16 + Math.random() * 0.68 };
    const ang = forcedAngle !== undefined
      ? forcedAngle
      : (Math.random() < 0.5 ? -1 : 1) * (Math.PI * (0.14 + Math.random() * 0.3));
    const len = 0.34 + Math.random() * 0.42;
    const dx = Math.cos(ang) * len * 0.5;
    const dy = Math.sin(ang) * len * 0.5;
    const curve = (Math.random() - 0.5) * len * 0.18;
    const p0 = { x: c.x - dx, y: c.y - dy };
    const p1 = { x: c.x - Math.sin(ang) * curve, y: c.y + Math.cos(ang) * curve };
    const p2 = { x: c.x + dx, y: c.y + dy };
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      const mt = 1 - t;
      pts.push({
        x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y
      });
    }
    return pts;
  }

  function commitCut(cut, playSound) {
    activeSlashes.push(cut);
    slashHistory.push(cut);
    if (slashHistory.length > MAX_HISTORY) slashHistory.shift();

    slashCount += 1;
    inkEnergy += cut.inkWeight;
    settings.lifetimeSlashes += 1;
    saveSettings();

    if (!hasInteracted) {
      hasInteracted = true;
      canvasHint.classList.add('is-hidden');
    }

    undoBtn.disabled = slashHistory.length === 0;
    if (playSound) audio.slash(clamp(cut.inkWeight * 0.72, 0.45, 1.25), cut.style, cut.crossings.length > 0);

    if (settings.darknessPace > 0 && !reachedComplete && getTargetDarkness() >= 100) {
      reachedComplete = true;
      completeBadge.classList.add('is-visible');
      audio.bell(true);
      haptic([24, 48, 30]);
      showToast('Total darkness reached');
    }
  }

  function getTargetDarkness() {
    if (settings.darknessPace <= 0) return 0;
    return clamp((inkEnergy / settings.darknessPace) * 100, 0, 100);
  }

  // Helper to sample active cut geometry smoothly
  function getCutFrameGeometry(cut, progress, openP, w, h) {
    const src = cut.points;
    const total = src.length;
    if (total < 2) return null;
    const p = clamp(progress, 0, 1);
    const eased = easeOutQuart(p);
    const fIdx = eased * (total - 1);
    const fullCount = Math.floor(fIdx);
    const frac = fIdx - fullCount;

    const pts = [];
    const wts = [];
    const rag = [];
    for (let i = 0; i <= fullCount && i < total; i++) {
      pts.push(src[i]);
      wts.push(cut.widths[i]);
      rag.push(cut.ragged[i]);
    }
    if (fullCount < total - 1 && frac > 0.001) {
      pts.push({ x: lerp(src[fullCount].x, src[fullCount + 1].x, frac), y: lerp(src[fullCount].y, src[fullCount + 1].y, frac) });
      wts.push(lerp(cut.widths[fullCount], cut.widths[fullCount + 1], frac));
      rag.push(lerp(cut.ragged[fullCount], cut.ragged[fullCount + 1], frac));
    }
    if (pts.length < 2) return null;

    const minDim = Math.min(w, h);
    const partFactor = 0.28 + 0.72 * easeOutCubic(clamp(openP, 0, 1));
    const maxHW = cut.baseW * minDim * 0.5 * partFactor;
    const pxPts = pts.map((pt) => ({ x: pt.x * w, y: pt.y * h }));
    const normals = computeSmoothNormals(pxPts);
    return { p, eased, count: pts.length, pxPts, normals, wts, rag, maxHW, minDim };
  }

  function traceGashPath(targetCtx, geom, scale, offX, offY, useRagged) {
    const { count, pxPts, normals, wts, rag, maxHW, p } = geom;
    targetCtx.beginPath();
    for (let i = 0; i < count; i++) {
      const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.65) : 1;
      const rMod = useRagged ? (1 + rag[i]) : 1;
      const hw = maxHW * wts[i] * scale * tip * rMod;
      const x = pxPts[i].x + normals[i].x * hw + offX;
      const y = pxPts[i].y + normals[i].y * hw + offY;
      if (i === 0) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    }
    for (let i = count - 1; i >= 0; i--) {
      const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.65) : 1;
      const rMod = useRagged ? (1 - rag[i]) : 1;
      const hw = maxHW * wts[i] * scale * tip * rMod;
      targetCtx.lineTo(pxPts[i].x - normals[i].x * hw + offX, pxPts[i].y - normals[i].y * hw + offY);
    }
    targetCtx.closePath();
  }

  // PASS 1 (Lower Plane): Bruising, ambient soak & outer raised lip bevels
  function renderCutRimPass(targetCtx, cut, geom, wetness) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const midCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const surfTheme = SURFACE_THEMES[settings.surface];
    const { count, pxPts, normals, wts, maxHW } = geom;

    targetCtx.save();

    // Soft outer bruised discoloration diffused into skin
    targetCtx.globalAlpha = 0.2 * cut.alpha;
    targetCtx.fillStyle = rgb(toneObj.bruise);
    traceGashPath(targetCtx, geom, 1.85, 0, 0, false);
    targetCtx.fill();

    // Soft soaked edge halo
    targetCtx.globalAlpha = (0.24 + wetness * 0.14) * cut.alpha;
    targetCtx.fillStyle = rgb(midCol);
    traceGashPath(targetCtx, geom, 1.32, 0, 0.5 * dpr, true);
    targetCtx.fill();

    // Delicate pale raised bevel rim (sits UNDER all clefts so crossing cuts merge cleanly!)
    targetCtx.strokeStyle = surfTheme.rimLight;
    targetCtx.lineWidth = Math.max(1 * dpr, maxHW * 0.22);
    targetCtx.lineCap = 'round';
    targetCtx.globalAlpha = (1 - displayDarkness / 150) * 0.8;
    targetCtx.beginPath();
    for (let i = 1; i < count - 1; i++) {
      const hw = maxHW * wts[i] * 1.15;
      const x = pxPts[i].x + normals[i].x * hw + 0.6 * dpr;
      const y = pxPts[i].y + normals[i].y * hw + 1.0 * dpr;
      if (i === 1) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    }
    targetCtx.stroke();

    targetCtx.restore();
  }

  // PASS 2 (Middle Plane): Exposed dermis lip + deep crimson interior cavity + ragged seam + X-crossings
  function renderCutCleftPass(targetCtx, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const wetCol = mixRgb(toneObj.dried, toneObj.fresh, wetness);
    const midCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const surfTheme = SURFACE_THEMES[settings.surface];
    const { count, pxPts, normals, wts, maxHW, minDim, p, eased } = geom;

    targetCtx.save();

    // Subtle exposed pale inner edge right inside severed outer skin!
    if (cut.tone !== 'sumi' && displayDarkness < 72) {
      targetCtx.globalAlpha = 0.62 * cut.alpha;
      targetCtx.fillStyle = rgb(surfTheme.dermis);
      traceGashPath(targetCtx, geom, 1.06, 0, 0, true);
      targetCtx.fill();
    }

    // Outer glossy crimson wall
    targetCtx.globalAlpha = 0.96 * cut.alpha;
    targetCtx.fillStyle = rgb(wetCol);
    traceGashPath(targetCtx, geom, 0.96, 0, 0, true);
    targetCtx.fill();

    // Upper-left overhang shadow inside the cut wall
    targetCtx.globalAlpha = 0.86 * cut.alpha;
    targetCtx.fillStyle = rgb(midCol);
    traceGashPath(targetCtx, geom, 0.72, -0.5 * dpr, -0.5 * dpr, true);
    targetCtx.fill();

    // Deep dark gaping interior cavity
    targetCtx.globalAlpha = 0.95 * cut.alpha;
    targetCtx.fillStyle = rgb(toneObj.deep);
    traceGashPath(targetCtx, geom, 0.4, 0, 0, false);
    targetCtx.fill();

    // Crisp hairline fissure seam
    targetCtx.strokeStyle = 'rgba(5, 1, 2, 0.9)';
    targetCtx.lineWidth = Math.max(0.75 * dpr, maxHW * 0.085);
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    for (let i = 0; i < count; i++) {
      if (i === 0) targetCtx.moveTo(pxPts[i].x, pxPts[i].y);
      else targetCtx.lineTo(pxPts[i].x, pxPts[i].y);
    }
    targetCtx.stroke();

    // Realistic merged crossing cavities where cuts intersect!
    for (let c = 0; c < cut.crossings.length; c++) {
      const cr = cut.crossings[c];
      if (eased < cr.t) continue;
      const rev = clamp((eased - cr.t) * 5, 0, 1);
      const cx = cr.x * w;
      const cy = cr.y * h;
      const rad = cr.r * minDim * 0.65 * rev;
      const cg = targetCtx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
      cg.addColorStop(0, rgb(toneObj.deep, 0.96));
      cg.addColorStop(0.55, rgb(midCol, 0.74));
      cg.addColorStop(1, rgb(toneObj.bruise, 0));
      targetCtx.fillStyle = cg;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Wet specular highlight streak along fresh raised lip
    if (wetness > 0.08 && count > 4) {
      targetCtx.strokeStyle = rgb(toneObj.glint, 0.14 + wetness * 0.56);
      targetCtx.lineWidth = Math.max(0.75 * dpr, maxHW * 0.13);
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      const sI = Math.floor(count * 0.14);
      const eI = Math.max(sI + 1, Math.floor(count * 0.84));
      for (let i = sI; i <= eI; i++) {
        const hw = maxHW * wts[i] * 0.64;
        const x = pxPts[i].x + normals[i].x * hw;
        const y = pxPts[i].y + normals[i].y * hw;
        if (i === sI) targetCtx.moveTo(x, y);
        else targetCtx.lineTo(x, y);
      }
      targetCtx.stroke();
    }

    // Advancing sharp blade flash during live carve
    if (p < 0.9 && count >= 3) {
      const tip = pxPts[count - 1];
      const glowR = Math.max(8 * dpr, maxHW * 1.9);
      const g = targetCtx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, glowR);
      g.addColorStop(0, 'rgba(255, 240, 234, 0.88)');
      g.addColorStop(0.32, 'rgba(220, 48, 56, 0.45)');
      g.addColorStop(1, 'rgba(140, 12, 20, 0)');
      targetCtx.globalAlpha = 1 - p * 0.65;
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.arc(tip.x, tip.y, glowR, 0, Math.PI * 2);
      targetCtx.fill();
    }

    targetCtx.restore();
  }

  // PASS 3 (Upper Fluid Plane): Directional sprays + 3D optical resting beads!
  function renderCutFluidPass(targetCtx, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const { minDim, eased } = geom;

    // Velocity spray droplets
    for (let i = 0; i < cut.sprayDrops.length; i++) {
      const dr = cut.sprayDrops[i];
      if (eased < dr.t) continue;
      const rev = clamp((eased - dr.t) * 6, 0, 1);
      targetCtx.save();
      targetCtx.translate(dr.x * w, dr.y * h);
      targetCtx.rotate(dr.angle);
      const dc = mixRgb(toneObj.dried, i % 3 === 0 ? toneObj.fresh : toneObj.mid, wetness);
      targetCtx.globalAlpha = dr.alpha * rev;
      targetCtx.fillStyle = rgb(dc);
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, dr.rx * minDim * rev, dr.ry * minDim * rev, 0, 0, Math.PI * 2);
      targetCtx.fill();
      if (wetness > 0.2) {
        targetCtx.fillStyle = rgb(toneObj.glint, wetness * 0.46 * rev);
        targetCtx.beginPath();
        targetCtx.arc(-dr.rx * minDim * 0.24, -dr.ry * minDim * 0.22, dr.ry * minDim * 0.34, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.restore();
    }

    // Plump 3D optical resting blood beads (both staying pearls & growing drips!)
    for (let i = 0; i < cut.bleedNodes.length; i++) {
      const bn = cut.bleedNodes[i];
      if (bn.r < 0.0008) continue;
      renderOpticalBead(targetCtx, toneObj, bn.x * w, bn.y * h, bn.r * minDim, wetness, minDim);
    }
  }

  // Draw a smooth continuous connected drip trail with Plateau-Rayleigh organic beading!
  function renderConnectedTrail(targetCtx, toneObj, points, headPt, headR, phaseSeed, wetness, w, h) {
    if (points.length === 0) return;
    const minDim = Math.min(w, h);
    const bodyCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const all = headPt ? points.concat([{ x: headPt.x, y: headPt.y, r: headR, d: (points[points.length - 1].d || 0) + Math.hypot(headPt.x - points[points.length - 1].x, headPt.y - points[points.length - 1].y) }]) : points;
    if (all.length < 2) return;

    targetCtx.save();
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';

    for (let i = 1; i < all.length; i++) {
      const p0 = all[i - 1];
      const p1 = all[i];
      const dist = p1.d || 0;
      // Subtle organic width swells along the liquid track
      const swell = 0.78 + 0.28 * Math.sin(dist * 175 + phaseSeed);
      const rUse = p1.r * swell;
      const x0 = p0.x * w, y0 = p0.y * h;
      const x1 = p1.x * w, y1 = p1.y * h;

      targetCtx.strokeStyle = rgb(bodyCol, 0.92);
      targetCtx.lineWidth = Math.max(1.3 * dpr, rUse * 1.9 * minDim);
      targetCtx.beginPath();
      targetCtx.moveTo(x0, y0);
      targetCtx.lineTo(x1, y1);
      targetCtx.stroke();

      // Continuous left-side glossy specular film along wet trail
      targetCtx.strokeStyle = rgb(toneObj.glint, 0.24 + wetness * 0.34);
      targetCtx.lineWidth = Math.max(0.55 * dpr, rUse * 0.44 * minDim);
      targetCtx.beginPath();
      targetCtx.moveTo(x0 - rUse * 0.28 * minDim, y0);
      targetCtx.lineTo(x1 - rUse * 0.28 * minDim, y1);
      targetCtx.stroke();
    }
    targetCtx.restore();
  }

  // Seamless teardrop meniscus bead welded straight onto the trail end (ZERO gap possible!)
  function renderConnectedDropHead(targetCtx, toneObj, hx, hy, rPx) {
    targetCtx.save();
    // Subtle contact shadow
    targetCtx.fillStyle = 'rgba(18, 2, 4, 0.42)';
    targetCtx.beginPath();
    targetCtx.ellipse(hx + rPx * 0.12, hy + rPx * 0.28, rPx * 1.12, rPx * 1.24, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // True tapered teardrop connecting straight up into the wet trail!
    const grad = targetCtx.createRadialGradient(hx - rPx * 0.3, hy - rPx * 0.18, rPx * 0.1, hx, hy + rPx * 0.1, rPx * 1.5);
    grad.addColorStop(0, rgb(toneObj.bright, 0.98));
    grad.addColorStop(0.55, rgb(toneObj.fresh, 0.98));
    grad.addColorStop(1, rgb(toneObj.deep, 0.98));

    targetCtx.fillStyle = grad;
    targetCtx.beginPath();
    targetCtx.moveTo(hx - rPx * 0.72, hy - rPx * 1.25);
    targetCtx.quadraticCurveTo(hx - rPx * 1.28, hy + rPx * 0.2, hx, hy + rPx * 1.18);
    targetCtx.quadraticCurveTo(hx + rPx * 1.28, hy + rPx * 0.2, hx + rPx * 0.72, hy - rPx * 1.25);
    targetCtx.closePath();
    targetCtx.fill();

    // Bottom internal caustic glow
    targetCtx.fillStyle = rgb(toneObj.bright, 0.48);
    targetCtx.beginPath();
    targetCtx.ellipse(hx, hy + rPx * 0.62, rPx * 0.52, rPx * 0.26, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // Crisp specular droplet glint
    targetCtx.fillStyle = rgb(toneObj.glint, 0.85);
    targetCtx.beginPath();
    targetCtx.ellipse(hx - rPx * 0.34, hy - rPx * 0.18, Math.max(0.7, rPx * 0.32), Math.max(0.5, rPx * 0.22), -0.55, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  function bakeDripToPlane(drip) {
    const parent = slashHistory.find((s) => s.id === drip.slashId);
    if (parent && parent.completedDrips.length < 22) {
      parent.completedDrips.push({ trail: drip.trail, seed: drip.phaseSeed, endR: drip.r });
    }
    const toneObj = TONES[drip.tone] || TONES.arterial;
    const w = dripCanvas.width;
    const h = dripCanvas.height;
    const minDim = Math.min(w, h);
    renderConnectedTrail(dripCtx, toneObj, drip.trail, null, 0, drip.phaseSeed, 0.34, w, h);
    const last = drip.trail[drip.trail.length - 1];
    if (last && last.y < 0.98) {
      renderOpticalBead(dripCtx, toneObj, last.x * w, last.y * h, drip.r * 1.15 * minDim, 0.36, minDim);
    }
  }

  function bakeCutToPlanes(cut) {
    const w = rimCanvas.width;
    const h = rimCanvas.height;
    const geom = getCutFrameGeometry(cut, 1, 1, w, h);
    if (!geom) return;
    renderCutRimPass(rimCtx, cut, geom, 0);
    renderCutCleftPass(cleftCtx, cut, geom, 0, w, h);
    renderCutFluidPass(dripCtx, cut, geom, 0, w, h);
    cut.baked = true;
  }

  function rebuildAllSettledPlanes() {
    if (rimCanvas.width === 0 || rimCanvas.height === 0) return;
    const w = rimCanvas.width;
    const h = rimCanvas.height;
    const minDim = Math.min(w, h);
    rimCtx.clearRect(0, 0, w, h);
    cleftCtx.clearRect(0, 0, w, h);
    dripCtx.clearRect(0, 0, w, h);

    for (let i = 0; i < slashHistory.length; i++) {
      const s = slashHistory[i];
      if (s.baked) {
        const geom = getCutFrameGeometry(s, 1, 1, w, h);
        if (geom) {
          renderCutRimPass(rimCtx, s, geom, 0);
          renderCutCleftPass(cleftCtx, s, geom, 0, w, h);
          renderCutFluidPass(dripCtx, s, geom, 0, w, h);
        }
      }
      if (s.completedDrips) {
        const toneObj = TONES[s.tone] || TONES.arterial;
        for (let d = 0; d < s.completedDrips.length; d++) {
          const item = s.completedDrips[d];
          renderConnectedTrail(dripCtx, toneObj, item.trail, null, 0, item.seed, 0.34, w, h);
          const last = item.trail[item.trail.length - 1];
          if (last && last.y < 0.98) {
            renderOpticalBead(dripCtx, toneObj, last.x * w, last.y * h, item.endR * 1.15 * minDim, 0.36, minDim);
          }
        }
      }
    }
  }

  function renderActiveDrips(w, h) {
    if (activeDrips.length === 0) return;
    const minDim = Math.min(w, h);
    for (let i = 0; i < activeDrips.length; i++) {
      const d = activeDrips[i];
      const toneObj = TONES[d.tone] || TONES.arterial;
      // ALWAYS weld final segment straight to live head (d.x, d.y) — ZERO gap!
      renderConnectedTrail(ctx, toneObj, d.trail, { x: d.x, y: d.y }, d.r, d.phaseSeed, 0.92, w, h);
      renderConnectedDropHead(ctx, toneObj, d.x * w, d.y * h, d.r * 1.12 * minDim);
    }
  }

  function renderBottomPools(w, h) {
    if (bottomPool.length === 0) return;
    const minDim = Math.min(w, h);
    ctx.save();
    for (let i = 0; i < bottomPool.length; i++) {
      const p = bottomPool[i];
      const tObj = TONES[p.tone] || TONES.arterial;
      ctx.fillStyle = rgb(tObj.mid, 0.88);
      ctx.beginPath();
      ctx.ellipse(p.x * w, h - p.r * minDim * 0.16, p.r * minDim * 2.25, p.r * minDim * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgb(tObj.glint, 0.34);
      ctx.beginPath();
      ctx.ellipse(p.x * w - p.r * minDim * 0.4, h - p.r * minDim * 0.38, p.r * minDim * 0.65, p.r * minDim * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderLiveRibbon(w, h) {
    const pts = pointer.points;
    if (!pointer.active || pts.length < 2) return;
    const toneObj = TONES[settings.tone];
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const baseW = (settings.brushStyle === 'cleave' ? 8.5 : settings.brushStyle === 'scalpel' ? 2.4 : 4.8) * dpr * settings.depthScale;
    for (let i = 1; i < pts.length; i++) {
      const r = i / pts.length;
      ctx.strokeStyle = rgb(toneObj.bright, 0.72);
      ctx.lineWidth = Math.max(1.2 * dpr, baseW * (0.25 + r * 0.75));
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x * w, pts[i - 1].y * h);
      ctx.lineTo(pts[i].x * w, pts[i].y * h);
      ctx.stroke();
    }
    const last = pts[pts.length - 1];
    ctx.fillStyle = 'rgba(255, 232, 224, 0.88)';
    ctx.beginPath();
    ctx.arc(last.x * w, last.y * h, 2.8 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderComposite(dt) {
    if (canvas.width === 0 || canvas.height === 0) return;
    const w = canvas.width;
    const h = canvas.height;
    const dark01 = displayDarkness / 100;

    // Subtle decaying impact recoil on heavy cuts
    const rx = shakeMag > 0.05 ? (Math.random() - 0.5) * shakeMag * dpr : 0;
    const ry = shakeMag > 0.05 ? (Math.random() - 0.5) * shakeMag * dpr : 0;
    shakeMag *= Math.exp(-dt * 24);
    if (shakeMag < 0.05) shakeMag = 0;

    ctx.save();
    ctx.translate(rx, ry);

    // 1. Rich tactile surface slab
    ctx.drawImage(paperCanvas, 0, 0);

    // 2. Smooth darkness wash
    if (dark01 > 0.002) {
      const wash = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.06, w * 0.5, h * 0.5, Math.max(w, h) * 0.88);
      const rm = Math.round(lerp(116, 26, dark01));
      const gm = Math.round(lerp(82, 13, dark01));
      const bm = Math.round(lerp(62, 15, dark01));
      wash.addColorStop(0, 'rgba(' + rm + ',' + gm + ',' + bm + ',' + (dark01 * 0.84).toFixed(3) + ')');
      wash.addColorStop(1, 'rgba(12,6,7,' + (dark01 * 0.94).toFixed(3) + ')');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Soft drifting dust/ember motes
    ctx.save();
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (!paused) {
        m.y += m.vy * dt * Math.min(2, settings.speed * 0.5 + 0.5);
        m.x += (m.vx + Math.sin(m.phase) * 0.0025) * dt;
        m.phase += dt * 0.85;
        if (m.y < -0.04) { m.y = 1.04; m.x = Math.random(); }
        if (m.x < -0.04) m.x = 1.04;
        if (m.x > 1.04) m.x = -0.04;
      }
      ctx.globalAlpha = m.alpha * (0.35 + dark01 * 0.65);
      ctx.fillStyle = dark01 > 0.5 || SURFACE_THEMES[settings.surface].isDark
        ? (i % 4 === 0 ? '#E8525E' : '#E8D5BC')
        : '#8C6E52';
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const activeAlpha = clearing ? Math.max(0, 1 - easeOutCubic(clearElapsed / CLEAR_DURATION)) : 1;

    // 4. Multi-plane settled layers: ALL rims first -> ALL deep clefts second -> ALL fluid last!
    if (activeAlpha < 1) {
      ctx.save();
      ctx.globalAlpha = activeAlpha;
      ctx.drawImage(rimCanvas, 0, 0);
      ctx.drawImage(cleftCanvas, 0, 0);
      ctx.drawImage(dripCanvas, 0, 0);
      renderBottomPools(w, h);
      ctx.restore();
    } else {
      ctx.drawImage(rimCanvas, 0, 0);
      ctx.drawImage(cleftCanvas, 0, 0);
      ctx.drawImage(dripCanvas, 0, 0);
      renderBottomPools(w, h);
    }

    // 5. Active cuts rendered cleanly in 3 separated depth passes so overlaps merge seamlessly!
    if (activeSlashes.length > 0) {
      const geoms = [];
      for (let i = 0; i < activeSlashes.length; i++) {
        const s = activeSlashes[i];
        geoms.push({ s, g: getCutFrameGeometry(s, s.progress, s.openProgress, w, h) });
      }
      ctx.save();
      ctx.globalAlpha = activeAlpha;
      for (let i = 0; i < geoms.length; i++) {
        if (geoms[i].g) renderCutRimPass(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness);
      }
      for (let i = 0; i < geoms.length; i++) {
        if (geoms[i].g) renderCutCleftPass(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
      }
      for (let i = 0; i < geoms.length; i++) {
        if (geoms[i].g) renderCutFluidPass(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
      }
      ctx.restore();
    }

    // 6. Active continuous flowing gravity drips
    if (!clearing) {
      renderActiveDrips(w, h);
    } else {
      ctx.save();
      ctx.globalAlpha = activeAlpha;
      renderActiveDrips(w, h);
      ctx.restore();
    }

    // 7. Live drag preview hairline
    renderLiveRibbon(w, h);

    ctx.restore();
  }

  function updateStatsDOM() {
    if (slashCount !== lastShownCount) {
      lastShownCount = slashCount;
      slashCountEl.textContent = slashCount.toLocaleString();
    }
    const rDark = Math.round(displayDarkness);
    if (rDark !== lastShownDark) {
      lastShownDark = rDark;
      darknessValueEl.innerHTML = rDark + '<small>%</small>';
    }
    lifetimeCountEl.textContent = settings.lifetimeSlashes.toLocaleString();
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (clearing) {
      clearElapsed += dt;
      inkEnergy = Math.max(0, lerp(inkEnergy, 0, Math.min(1, dt * 8)));
      if (clearElapsed >= CLEAR_DURATION) {
        clearing = false;
        clearElapsed = 0;
        slashHistory = [];
        activeSlashes = [];
        activeDrips = [];
        bottomPool = [];
        pendingQueue = [];
        slashCount = 0;
        inkEnergy = 0;
        reachedComplete = false;
        completeBadge.classList.remove('is-visible');
        undoBtn.disabled = true;
        rimCtx.clearRect(0, 0, rimCanvas.width, rimCanvas.height);
        cleftCtx.clearRect(0, 0, cleftCanvas.width, cleftCanvas.height);
        dripCtx.clearRect(0, 0, dripCanvas.width, dripCanvas.height);
      }
    } else {
      for (let i = pendingQueue.length - 1; i >= 0; i--) {
        pendingQueue[i].delay -= dt;
        if (pendingQueue[i].delay <= 0) pendingQueue.splice(i, 1)[0].fn();
      }

      if (!paused && settings.autoSlash) {
        autoTimer -= dt;
        if (autoTimer <= 0) {
          spawnUserStroke(makeAutoLine(), 0.85, true);
          autoTimer = clamp((0.85 + Math.random() * 0.75) / settings.speed, 0.25, 2.5);
        }
      }

      const dryRate = settings.naturalDrying ? 0.064 : 0.34;
      for (let i = activeSlashes.length - 1; i >= 0; i--) {
        const s = activeSlashes[i];
        if (!paused || s.progress < 1) {
          if (s.progress < 1) {
            s.progress = Math.min(1, s.progress + dt / s.duration);
          } else {
            s.openProgress = Math.min(1, s.openProgress + dt * 3.8 * settings.speed);
            if (!paused) s.wetness = Math.max(0, s.wetness - dt * dryRate);
          }

          let anyPendingBead = false;
          if (!paused && s.progress >= 0.72) {
            for (let b = 0; b < s.bleedNodes.length; b++) {
              const bn = s.bleedNodes[b];
              if (bn.growDelay > 0) {
                bn.growDelay -= dt;
                anyPendingBead = true;
                continue;
              }
              if (bn.r < bn.maxR) {
                bn.r = Math.min(bn.maxR, bn.r + bn.maxR * bn.growRate * dt);
                anyPendingBead = true;
              } else if (bn.willDrip && !bn.dripped) {
                bn.dripped = true;
                spawnDripFromNode(s, bn);
              }
            }
          }

          if (s.progress >= 1 && s.openProgress >= 1 && s.wetness <= 0 && !anyPendingBead) {
            bakeCutToPlanes(s);
            activeSlashes.splice(i, 1);
          }
        }
      }

      // Sub-stepped viscous gravity drips so speed NEVER detaches the head!
      if (!paused) {
        const flowCfg = FLOW_CONFIG[settings.bloodFlow];
        for (let i = activeDrips.length - 1; i >= 0; i--) {
          const d = activeDrips[i];
          const timeScale = Math.min(2.2, settings.speed * 0.65 + 0.35);
          const estMove = d.vy * dt * timeScale;
          const subSteps = clamp(Math.ceil(estMove / 0.0045), 1, 6);
          const subDt = dt / subSteps;

          let finished = false;
          for (let st = 0; st < subSteps; st++) {
            d.phase += subDt * 4.5;
            const slip = 0.42 + 0.58 * Math.pow(Math.sin(d.phase) * 0.5 + 0.5, 1.45);
            const stepY = d.vy * slip * subDt * timeScale;
            d.vx += (Math.random() - 0.5) * 0.006 * subDt * 10;
            d.vx *= 0.92;
            d.x = clamp(d.x + d.vx * subDt * 4, 0.015, 0.985);
            d.y += stepY;
            d.traveled += stepY;

            const lifeFrac = clamp(d.traveled / d.maxLen, 0, 1);
            d.r = d.startR * (1 - lifeFrac * 0.42);

            if (Math.hypot(d.x - d.lastRecX, d.y - d.lastRecY) >= 0.0042) {
              d.lastRecX = d.x;
              d.lastRecY = d.y;
              d.trail.push({ x: d.x, y: d.y, r: d.r, d: d.traveled });
              // Compact interior vertices cleanly if very long (NEVER drop start or end!)
              if (d.trail.length > 180) {
                const kept = [d.trail[0]];
                for (let k = 1; k < d.trail.length - 1; k += 2) kept.push(d.trail[k]);
                kept.push(d.trail[d.trail.length - 1]);
                d.trail = kept;
              }
            }

            if (d.y >= 0.985) {
              d.trail.push({ x: d.x, y: 0.985, r: d.r, d: d.traveled });
              bottomPool.push({ x: d.x, r: d.startR * 1.18, tone: d.tone });
              if (bottomPool.length > 42) bottomPool.shift();
              if (flowCfg.speed > 0 && Math.random() < 0.35) audio.drip();
              finished = true;
              break;
            }
            if (d.traveled >= d.maxLen) {
              d.trail.push({ x: d.x, y: d.y, r: d.r, d: d.traveled });
              finished = true;
              break;
            }
          }

          if (finished) {
            bakeDripToPlane(d);
            activeDrips.splice(i, 1);
          }
        }
      }
    }

    const targetDark = clearing ? 0 : getTargetDarkness();
    displayDarkness = lerp(displayDarkness, targetDark, Math.min(1, dt * (clearing ? 7 : 3.2)));
    if (Math.abs(displayDarkness - targetDark) < 0.05) displayDarkness = targetDark;

    applyTheme(displayDarkness / 100);
    updateStatsDOM();
    renderComposite(dt);
  }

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

  function undoLastCut() {
    if (clearing || slashHistory.length === 0) return;
    const removed = slashHistory.pop();
    activeSlashes = activeSlashes.filter((s) => s.id !== removed.id);
    activeDrips = activeDrips.filter((d) => d.slashId !== removed.id);
    slashCount = Math.max(0, slashCount - 1);
    inkEnergy = Math.max(0, inkEnergy - removed.inkWeight);
    reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100;
    completeBadge.classList.toggle('is-visible', reachedComplete);
    undoBtn.disabled = slashHistory.length === 0;
    rebuildAllSettledPlanes();
    audio.click();
    haptic(8);
  }

  function clearSlashes() {
    if (clearing) return;
    if (slashCount === 0 && activeSlashes.length === 0 && activeDrips.length === 0) {
      audio.click();
      showToast('Surface is clean');
      return;
    }
    clearing = true;
    clearElapsed = 0;
    pendingQueue = [];
    triggerWipeVeil();
    audio.clothWipe();
    haptic(16);
    showToast('Surface wiped clean');
  }

  function resetExperience() {
    settings = { ...DEFAULT_SETTINGS, lifetimeSlashes: 0 };
    saveSettings();
    paused = false;
    hasInteracted = false;
    clearing = false;
    clearElapsed = 0;
    slashHistory = [];
    activeSlashes = [];
    activeDrips = [];
    bottomPool = [];
    pendingQueue = [];
    slashCount = 0;
    inkEnergy = 0;
    displayDarkness = 0;
    reachedComplete = false;
    lastThemeKey = '';
    lastShownCount = -1;
    lastShownDark = -1;
    undoBtn.disabled = true;

    buildGrainTile();
    rebuildPaperCache();
    rimCtx.clearRect(0, 0, rimCanvas.width, rimCanvas.height);
    cleftCtx.clearRect(0, 0, cleftCanvas.width, cleftCanvas.height);
    dripCtx.clearRect(0, 0, dripCanvas.width, dripCanvas.height);
    completeBadge.classList.remove('is-visible');
    canvasHint.classList.remove('is-hidden');
    triggerWipeVeil();
    applyTheme(0);
    syncUI();
    updateStatsDOM();
    audio.setVolume(settings.volume);
    audio.bell(false);
    haptic([14, 28, 14]);
    showToast('Experience reset');
  }

  function saveSnapshot() {
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'crimson-slash-' + Date.now() + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      audio.click();
      showToast('Snapshot saved');
    } catch {
      showToast('Could not save snapshot');
    }
  }

  function setPaused(next) {
    paused = next;
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
    pauseBtn.title = paused ? 'Resume' : 'Pause';
    pausedPill.classList.toggle('is-visible', paused);
    audio.click();
    haptic(10);
  }

  function syncCustomSelect(selectEl, valStr) {
    selectEl.dataset.value = valStr;
    const jpEl = selectEl.querySelector('.custom-select-trigger .cs-jp');
    const swEl = selectEl.querySelector('.custom-select-trigger .cs-swatch');
    const lblEl = selectEl.querySelector('.custom-select-trigger .cs-label');
    selectEl.querySelectorAll('.custom-select-option').forEach((opt) => {
      const match = opt.dataset.value === valStr;
      opt.classList.toggle('is-selected', match);
      opt.setAttribute('aria-selected', String(match));
      if (match) {
        if (jpEl && opt.dataset.jp) jpEl.textContent = opt.dataset.jp;
        if (swEl && opt.dataset.swatch) swEl.style.background = opt.dataset.swatch;
        lblEl.textContent = opt.dataset.label;
      }
    });
  }

  function syncUI() {
    brandSubEl.textContent = SURFACE_NAMES[settings.surface] + ' · ' + BLADE_NAMES[settings.brushStyle];
    quickBladeBtn.textContent = BLADE_NAMES[settings.brushStyle];
    quickFlowBtn.textContent = FLOW_CONFIG[settings.bloodFlow].label + ' flow';
    flowReadout.textContent = FLOW_CONFIG[settings.bloodFlow].label;
    depthSlider.value = String(settings.depthScale);
    depthReadout.textContent = settings.depthScale.toFixed(2) + '×';
    speedSlider.value = String(settings.speed);
    speedReadout.textContent = settings.speed.toFixed(2) + '×';
    volSlider.value = String(settings.volume);
    volReadout.textContent = Math.round(settings.volume * 100) + '%';

    flowPresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.flow === settings.bloodFlow));
    speedPresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', Math.abs(Number(b.dataset.speed) - settings.speed) < 0.04));

    syncCustomSelect(styleSelect, settings.brushStyle);
    syncCustomSelect(toneSelect, settings.tone);
    syncCustomSelect(surfaceSelect, settings.surface);
    syncCustomSelect(paceSelect, String(settings.darknessPace));
    syncCustomSelect(audioProfileSelect, settings.audioProfile);

    soundToggleBtn.setAttribute('aria-pressed', String(settings.soundEnabled));
    soundSheetToggle.setAttribute('aria-checked', String(settings.soundEnabled));
    hapticToggle.setAttribute('aria-checked', String(settings.hapticsEnabled));
    sprayToggle.setAttribute('aria-checked', String(settings.velocitySpray));
    dryToggle.setAttribute('aria-checked', String(settings.naturalDrying));
    autoSlashToggle.setAttribute('aria-checked', String(settings.autoSlash));
    pauseBtn.classList.toggle('is-auto', settings.autoSlash);
  }

  function closeAllSelects(except) {
    [styleSelect, toneSelect, surfaceSelect, paceSelect, audioProfileSelect].forEach((sel) => {
      if (sel === except) return;
      sel.classList.remove('is-open');
      sel.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false');
    });
  }

  function wireSelect(sel, onChange) {
    const trig = sel.querySelector('.custom-select-trigger');
    trig.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !sel.classList.contains('is-open');
      closeAllSelects(sel);
      sel.classList.toggle('is-open', open);
      trig.setAttribute('aria-expanded', String(open));
      audio.click();
    });
    sel.querySelectorAll('.custom-select-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        const val = opt.dataset.value;
        syncCustomSelect(sel, val);
        sel.classList.remove('is-open');
        trig.setAttribute('aria-expanded', 'false');
        audio.click();
        haptic(8);
        onChange(val);
      });
    });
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

  // Allow natural coords past the border so rounded canvas clips strokes razor-straight!
  function getNormPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, -0.18, 1.18),
      y: clamp((e.clientY - rect.top) / rect.height, -0.18, 1.18)
    };
  }

  function resamplePath(raw, targetCount) {
    if (raw.length < 2) return raw;
    const dists = [0];
    let total = 0;
    for (let i = 1; i < raw.length; i++) {
      total += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
      dists.push(total);
    }
    if (total < 0.0001) return raw;
    const out = [];
    let seg = 0;
    for (let i = 0; i < targetCount; i++) {
      const target = (i / (targetCount - 1)) * total;
      while (seg < dists.length - 2 && dists[seg + 1] < target) seg++;
      const span = dists[seg + 1] - dists[seg] || 1;
      const t = clamp((target - dists[seg]) / span, 0, 1);
      out.push({ x: lerp(raw[seg].x, raw[seg + 1].x, t), y: lerp(raw[seg].y, raw[seg + 1].y, t) });
    }
    return out;
  }

  function bindEvents() {
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      audio.unlock();
      const p = getNormPoint(e);
      pointer.active = true;
      pointer.id = e.pointerId;
      pointer.points = [p];
      pointer.lastTime = performance.now();
      pointer.totalDist = 0;
      pointer.maxSpeed = 0;
      pointer.lastLiveSound = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!pointer.active || e.pointerId !== pointer.id) return;
      const now = performance.now();
      const p = getNormPoint(e);
      const prev = pointer.points[pointer.points.length - 1];
      const d = Math.hypot(p.x - prev.x, p.y - prev.y);
      if (d < 0.006) return;
      const dt = Math.max(0.004, (now - pointer.lastTime) / 1000);
      const spd = d / dt;
      pointer.totalDist += d;
      if (spd > pointer.maxSpeed) pointer.maxSpeed = spd;
      pointer.lastTime = now;
      pointer.points.push(p);
      if (pointer.points.length > 76) pointer.points.shift();
      if (now - pointer.lastLiveSound > 65) {
        pointer.lastLiveSound = now;
        audio.dragTick(spd);
      }
    });

    const endPtr = (e) => {
      if (!pointer.active || (e.pointerId !== undefined && e.pointerId !== pointer.id)) return;
      const pts = pointer.points.slice();
      const dist = pointer.totalDist;
      const maxSpd = pointer.maxSpeed;
      pointer.active = false;
      pointer.id = null;
      pointer.points = [];
      if (clearing) return;

      if (dist < 0.055) {
        const origin = pts[0] || { x: 0.5, y: 0.5 };
        spawnUserStroke(makeAutoLine(origin), 0.9, true);
      } else {
        const cleaned = smoothRawPath(pts);
        const smooth = resamplePath(cleaned, 28);
        spawnUserStroke(smooth, clamp(maxSpd * 0.42, 0.3, 1.8), false);
      }
    };

    // Only pointerup & pointercancel end captured strokes (prevents border cutoff!)
    canvas.addEventListener('pointerup', endPtr);
    canvas.addEventListener('pointercancel', endPtr);

    undoBtn.addEventListener('click', () => {
      audio.unlock();
      undoLastCut();
    });

    pauseBtn.addEventListener('click', () => {
      audio.unlock();
      setPaused(!paused);
    });

    soundToggleBtn.addEventListener('click', () => {
      settings.soundEnabled = !settings.soundEnabled;
      saveSettings();
      syncUI();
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
      clearSlashes();
    });

    quickBladeBtn.addEventListener('click', () => {
      audio.unlock();
      const idx = (BLADE_CYCLE.indexOf(settings.brushStyle) + 1) % BLADE_CYCLE.length;
      settings.brushStyle = BLADE_CYCLE[idx];
      saveSettings();
      syncUI();
      audio.click();
      haptic(8);
      showToast('Blade: ' + BLADE_NAMES[settings.brushStyle]);
    });

    quickFlowBtn.addEventListener('click', () => {
      audio.unlock();
      const idx = (FLOW_CYCLE.indexOf(settings.bloodFlow) + 1) % FLOW_CYCLE.length;
      settings.bloodFlow = FLOW_CYCLE[idx];
      saveSettings();
      syncUI();
      audio.click();
      haptic(8);
      showToast('Flow: ' + FLOW_CONFIG[settings.bloodFlow].label);
    });

    resetBtn.addEventListener('click', () => {
      audio.unlock();
      if (!resetBtn.classList.contains('is-confirming')) {
        resetBtn.classList.add('is-confirming');
        resetBtn.textContent = 'Confirm?';
        audio.click();
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          resetBtn.classList.remove('is-confirming');
          resetBtn.textContent = 'Reset';
        }, 3000);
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
        sheetResetBtn.textContent = 'Confirm?';
        audio.click();
        clearTimeout(sheetResetConfirmTimer);
        sheetResetConfirmTimer = setTimeout(() => {
          sheetResetBtn.classList.remove('is-confirming');
          sheetResetBtn.textContent = 'Reset All';
        }, 3000);
        return;
      }
      clearTimeout(sheetResetConfirmTimer);
      sheetResetBtn.classList.remove('is-confirming');
      sheetResetBtn.textContent = 'Reset All';
      closeSheet();
      resetExperience();
    });

    saveImgBtn.addEventListener('click', () => {
      audio.unlock();
      saveSnapshot();
    });

    wireSelect(styleSelect, (val) => {
      settings.brushStyle = val;
      saveSettings();
      syncUI();
      showToast('Blade: ' + BLADE_NAMES[val]);
    });

    wireSelect(toneSelect, (val) => {
      settings.tone = val;
      lastThemeKey = '';
      saveSettings();
      syncUI();
      applyTheme(displayDarkness / 100);
      showToast('Color: ' + TONE_NAMES[val]);
    });

    wireSelect(surfaceSelect, (val) => {
      settings.surface = val;
      lastThemeKey = '';
      saveSettings();
      buildGrainTile();
      rebuildPaperCache();
      rebuildAllSettledPlanes();
      syncUI();
      applyTheme(displayDarkness / 100);
      showToast('Surface: ' + SURFACE_NAMES[val]);
    });

    wireSelect(paceSelect, (val) => {
      settings.darknessPace = Number(val);
      saveSettings();
      reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100;
      completeBadge.classList.toggle('is-visible', reachedComplete);
      showToast(settings.darknessPace === 0 ? 'Surface kept light' : 'Darkness target: ~' + val);
    });

    wireSelect(audioProfileSelect, (val) => {
      settings.audioProfile = val;
      saveSettings();
      audio.unlock();
      audio.slash(0.75, settings.brushStyle, false);
    });

    flowPresets.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        settings.bloodFlow = btn.dataset.flow;
        saveSettings();
        syncUI();
        audio.click();
        haptic(8);
      });
    });

    depthSlider.addEventListener('input', () => {
      settings.depthScale = clamp(Number(depthSlider.value), 0.55, 1.9);
      saveSettings();
      syncUI();
    });

    speedPresets.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        settings.speed = Number(btn.dataset.speed);
        saveSettings();
        syncUI();
        audio.click();
      });
    });

    speedSlider.addEventListener('input', () => {
      settings.speed = clamp(Number(speedSlider.value), 0.3, 3.5);
      saveSettings();
      syncUI();
    });

    volSlider.addEventListener('input', () => {
      settings.volume = clamp(Number(volSlider.value), 0.1, 1);
      audio.setVolume(settings.volume);
      saveSettings();
      syncUI();
    });

    soundSheetToggle.addEventListener('click', () => {
      settings.soundEnabled = !settings.soundEnabled;
      saveSettings();
      syncUI();
      if (settings.soundEnabled) { audio.unlock(); audio.click(); }
      haptic(8);
    });

    hapticToggle.addEventListener('click', () => {
      settings.hapticsEnabled = !settings.hapticsEnabled;
      saveSettings();
      syncUI();
      audio.click();
      if (settings.hapticsEnabled) haptic(14);
    });

    sprayToggle.addEventListener('click', () => {
      audio.unlock();
      settings.velocitySpray = !settings.velocitySpray;
      saveSettings();
      syncUI();
      audio.click();
    });

    dryToggle.addEventListener('click', () => {
      audio.unlock();
      settings.naturalDrying = !settings.naturalDrying;
      saveSettings();
      syncUI();
      audio.click();
    });

    autoSlashToggle.addEventListener('click', () => {
      audio.unlock();
      settings.autoSlash = !settings.autoSlash;
      autoTimer = 0.45;
      saveSettings();
      syncUI();
      audio.click();
      showToast(settings.autoSlash ? 'Auto-Slash enabled' : 'Manual touch only');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.custom-select')) closeAllSelects();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && settingsSheet.classList.contains('is-open')) closeSheet();
    });

    if (window.ResizeObserver) {
      new ResizeObserver(() => resizeCanvas()).observe(canvasFrame);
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
    buildGrainTile();
    initMotes();
    resizeCanvas();
    applyTheme(0);
    syncUI();
    updateStatsDOM();
    bindEvents();
    registerSW();
    requestAnimationFrame(tick);
  }

  boot();
})();
