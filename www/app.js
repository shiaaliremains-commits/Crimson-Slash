(() => {
  'use strict';

  const STORAGE_KEY = 'crimson_slash_v4';
  const MAX_HISTORY = 110;
  const MAX_ACTIVE_CUTS = 10;
  const MAX_ACTIVE_DRIPS = 24;
  const MAX_CLOSING_CUTS = 28;
  const CLOSE_DURATION = 0.72;

  const SHAPE_CYCLE = ['slab', 'drum', 'scroll', 'shield', 'tablet', 'plaque'];
  const BLADE_CYCLE = ['katana', 'scalpel', 'cleave', 'claw'];

  const DEFAULT_SETTINGS = {
    shape: 'slab',
    skinColor: 'beige',
    surface: 'vellum',
    brushStyle: 'katana',
    tone: 'arterial',
    bloodFlow: 'real',
    depthScale: 1,
    speed: 1,
    darknessPace: 90,
    audioProfile: 'realistic',
    volume: 0.82,
    velocitySpray: true,
    soundEnabled: true,
    hapticsEnabled: true,
    autoSlash: false,
    lifetimeSlashes: 0
  };

  const SHAPE_NAMES = {
    slab: 'Slab',
    drum: 'Drum',
    scroll: 'Scroll',
    shield: 'Shield',
    tablet: 'Tablet',
    plaque: 'Plaque'
  };

  const BLADE_NAMES = {
    katana: 'Katana',
    scalpel: 'Scalpel',
    cleave: 'Cleave',
    claw: 'Claw'
  };

  const TONE_NAMES = {
    arterial: 'Arterial Crimson',
    venous: 'Venous Burgundy',
    clot: 'Clot Dark',
    ember: 'Vermilion Lacquer',
    sumi: 'Sumi Ink'
  };

  const FLOW_CONFIG = {
    none:   { label: 'None',   beads: 0, dripChance: 0,    maxLen: 0,    speed: 0,    sprayMul: 0 },
    subtle: { label: 'Subtle', beads: 2, dripChance: 0.3,  maxLen: 0.16, speed: 0.6,  sprayMul: 0.5 },
    real:   { label: 'Real',   beads: 4, dripChance: 0.54, maxLen: 0.36, speed: 0.95, sprayMul: 1.0 },
    heavy:  { label: 'Heavy',  beads: 6, dripChance: 0.8,  maxLen: 0.66, speed: 1.32, sprayMul: 1.45 }
  };

  // Dedicated Surface / Skin Color Dropdown Presets
  const SKIN_COLORS = {
    ivory: {
      name: 'Ivory Cream',
      stops: ['#FBF4E9', '#EFE0CB', '#DAC2A6'],
      bgOuter: [232, 218, 200],
      bgInner: [246, 236, 222],
      ink: [42, 30, 22],
      inkMuted: [62, 44, 34, 0.64],
      surface: [255, 250, 244, 0.58],
      surfaceStrong: [246, 238, 226, 0.96],
      border: [82, 56, 38, 0.16],
      dermis: [240, 212, 192],
      rimLight: 'rgba(255, 252, 246, 0.48)',
      tableBg: '#3D2E25',
      isDark: false
    },
    porcelain: {
      name: 'Porcelain',
      stops: ['#F8EBE4', '#EAD3C9', '#D2B5A9'],
      bgOuter: [226, 206, 196],
      bgInner: [242, 228, 220],
      ink: [44, 28, 24],
      inkMuted: [66, 44, 38, 0.64],
      surface: [255, 246, 242, 0.56],
      surfaceStrong: [244, 230, 224, 0.96],
      border: [86, 52, 44, 0.17],
      dermis: [234, 196, 184],
      rimLight: 'rgba(255, 244, 238, 0.46)',
      tableBg: '#382A27',
      isDark: false
    },
    beige: {
      name: 'Warm Beige',
      stops: ['#F2DAC2', '#E2C1A2', '#CBA480'],
      bgOuter: [228, 203, 176],
      bgInner: [241, 222, 200],
      ink: [43, 29, 22],
      inkMuted: [58, 38, 28, 0.65],
      surface: [255, 246, 236, 0.56],
      surfaceStrong: [244, 229, 212, 0.96],
      border: [82, 52, 36, 0.18],
      dermis: [226, 188, 162],
      rimLight: 'rgba(255, 242, 228, 0.44)',
      tableBg: '#35261D',
      isDark: false
    },
    honey: {
      name: 'Honey Tan',
      stops: ['#DFB78C', '#C8986A', '#A5764A'],
      bgOuter: [192, 152, 114],
      bgInner: [216, 178, 138],
      ink: [38, 24, 16],
      inkMuted: [54, 34, 20, 0.7],
      surface: [248, 226, 200, 0.46],
      surfaceStrong: [224, 192, 156, 0.96],
      border: [68, 40, 20, 0.22],
      dermis: [210, 164, 126],
      rimLight: 'rgba(255, 228, 196, 0.36)',
      tableBg: '#2B1D14',
      isDark: false
    },
    caramel: {
      name: 'Caramel Bronze',
      stops: ['#C18F67', '#A26F48', '#7D5132'],
      bgOuter: [148, 104, 72],
      bgInner: [176, 128, 92],
      ink: [246, 232, 216],
      inkMuted: [242, 222, 200, 0.74],
      surface: [66, 40, 24, 0.48],
      surfaceStrong: [82, 52, 32, 0.96],
      border: [246, 226, 204, 0.2],
      dermis: [184, 132, 98],
      rimLight: 'rgba(255, 218, 184, 0.28)',
      tableBg: '#21150E',
      isDark: true
    },
    espresso: {
      name: 'Espresso Umber',
      stops: ['#7F5942', '#5F3F2D', '#3E271B'],
      bgOuter: [72, 48, 36],
      bgInner: [98, 66, 50],
      ink: [244, 230, 214],
      inkMuted: [232, 212, 194, 0.7],
      surface: [46, 30, 22, 0.6],
      surfaceStrong: [54, 36, 26, 0.97],
      border: [244, 226, 206, 0.18],
      dermis: [132, 92, 68],
      rimLight: 'rgba(236, 196, 166, 0.22)',
      tableBg: '#19100C',
      isDark: true
    },
    slate: {
      name: 'Ash Slate',
      stops: ['#4B4442', '#342E2D', '#1E1A19'],
      bgOuter: [32, 28, 28],
      bgInner: [52, 46, 45],
      ink: [240, 228, 214],
      inkMuted: [224, 210, 194, 0.68],
      surface: [48, 42, 40, 0.64],
      surfaceStrong: [38, 32, 31, 0.97],
      border: [240, 228, 212, 0.16],
      dermis: [108, 96, 92],
      rimLight: 'rgba(235, 218, 206, 0.2)',
      tableBg: '#141111',
      isDark: true
    },
    obsidian: {
      name: 'Obsidian Night',
      stops: ['#2D2426', '#1B1516', '#0D0A0B'],
      bgOuter: [18, 13, 14],
      bgInner: [32, 24, 26],
      ink: [242, 230, 216],
      inkMuted: [228, 212, 194, 0.66],
      surface: [30, 22, 24, 0.7],
      surfaceStrong: [26, 18, 20, 0.98],
      border: [242, 230, 216, 0.15],
      dermis: [88, 66, 68],
      rimLight: 'rgba(235, 208, 204, 0.16)',
      tableBg: '#090708',
      isDark: true
    }
  };

  const DARK_TARGET = {
    bgOuter: [16, 9, 10],
    bgInner: [28, 15, 17],
    ink: [242, 230, 214],
    inkMuted: [230, 212, 190, 0.66],
    surface: [28, 15, 17, 0.68],
    surfaceStrong: [26, 15, 17, 0.97],
    border: [242, 230, 214, 0.16]
  };

  const TONES = {
    arterial: { fresh: [198, 20, 30], bright: [236, 48, 58], mid: [124, 8, 16], deep: [28, 2, 4], dried: [72, 7, 11], bruise: [122, 26, 24], glint: [255, 228, 220] },
    venous:   { fresh: [136, 12, 22], bright: [176, 28, 42], mid: [78, 5, 11],  deep: [18, 2, 4], dried: [46, 4, 8],  bruise: [80, 18, 22],  glint: [244, 198, 198] },
    clot:     { fresh: [92, 10, 15],  bright: [126, 20, 26], mid: [52, 4, 7],   deep: [12, 1, 3], dried: [32, 3, 5],  bruise: [64, 14, 14],  glint: [226, 174, 170] },
    ember:    { fresh: [214, 44, 24], bright: [244, 86, 56], mid: [144, 18, 10],deep: [34, 4, 3], dried: [86, 12, 8], bruise: [132, 34, 18], glint: [255, 236, 210] },
    sumi:     { fresh: [40, 34, 32],  bright: [72, 62, 58],  mid: [20, 16, 16], deep: [6, 5, 5],  dried: [24, 20, 19],bruise: [62, 50, 46],  glint: [226, 218, 212] }
  };

  // DOM refs
  const rootEl = document.documentElement;
  const themeColorMeta = document.getElementById('themeColorMeta');
  const paperGrainEl = document.getElementById('paperGrain');
  const brandSubEl = document.getElementById('brandSub');
  const canvasFrame = document.getElementById('canvasFrame');
  const canvas = document.getElementById('slashCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const canvasSealEl = document.getElementById('canvasSeal');

  const slashCountEl = document.getElementById('slashCount');
  const darknessValueEl = document.getElementById('darknessValue');
  const undoBtn = document.getElementById('undoBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const tuneToggleBtn = document.getElementById('tuneToggleBtn');
  const clearBtn = document.getElementById('clearBtn');
  const quickShapeBtn = document.getElementById('quickShapeBtn');
  const quickBladeBtn = document.getElementById('quickBladeBtn');
  const resetBtn = document.getElementById('resetBtn');
  const pausedPill = document.getElementById('pausedPill');
  const completeBadge = document.getElementById('completeBadge');
  const canvasHint = document.getElementById('canvasHint');
  const toastEl = document.getElementById('toast');

  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const settingsSheet = document.getElementById('settingsSheet');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const shapeSelect = document.getElementById('shapeSelect');
  const skinColorSelect = document.getElementById('skinColorSelect');
  const surfaceSelect = document.getElementById('surfaceSelect');
  const styleSelect = document.getElementById('styleSelect');
  const toneSelect = document.getElementById('toneSelect');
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
  const autoSlashToggle = document.getElementById('autoSlashToggle');
  const lifetimeCountEl = document.getElementById('lifetimeCount');
  const saveImgBtn = document.getElementById('saveImgBtn');
  const sheetResetBtn = document.getElementById('sheetResetBtn');

  // Cached planes for true organic wound fusion (ZERO lag, ZERO sticker seams!)
  const grainCanvas = document.createElement('canvas');
  const paperCanvas = document.createElement('canvas');
  const rimCanvas = document.createElement('canvas');
  const cleftCanvas = document.createElement('canvas');
  const coreCanvas = document.createElement('canvas');
  const dripCanvas = document.createElement('canvas');

  const paperCtx = paperCanvas.getContext('2d');
  const rimCtx = rimCanvas.getContext('2d');
  const cleftCtx = cleftCanvas.getContext('2d');
  const coreCtx = coreCanvas.getContext('2d');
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

  let dpr = 1;
  let slashHistory = [];
  let activeSlashes = [];
  let activeDrips = [];
  let pendingQueue = [];
  let motes = [];
  let bottomPool = [];

  // Reverse closing animation state
  let closing = false;
  let closeElapsed = 0;
  let closingCuts = [];
  let closeStartEnergy = 0;

  let autoTimer = 1.2;
  let lastFrameTime = 0;
  let toastTimer = 0;
  let resetConfirmTimer = 0;
  let sheetResetConfirmTimer = 0;
  let lastDripSoundTime = 0;

  let pointer = {
    active: false,
    id: null,
    points: [],
    lastTime: 0,
    totalDist: 0,
    maxSpeed: 0,
    lastLiveSound: 0
  };

  // Multi-layered realistic Web Audio engine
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
        b2 = 0.95 * b2 + w * 0.048;
        pd[i] = (b0 + b1 + b2 + w * 0.18) * 1.45;
      }
      this.noiseWhite = wBuf;
      this.noisePink = pBuf;
    },
    slash(intensity, style, hasCross) {
      if (!settings.soundEnabled || !this.ctx || !this.noiseWhite || this.ctx.state !== 'running') return;
      try {
        const prof = settings.audioProfile;
        const now = this.ctx.currentTime;
        const pwr = clamp(intensity + (hasCross ? 0.18 : 0), 0.35, 1.35);
        const dur = style === 'cleave' ? 0.28 + pwr * 0.12 : style === 'scalpel' ? 0.14 + pwr * 0.07 : 0.2 + pwr * 0.1;

        const whoosh = this.ctx.createBufferSource();
        whoosh.buffer = this.noisePink;
        const wf = this.ctx.createBiquadFilter();
        wf.type = 'bandpass';
        const fStart = style === 'scalpel' ? 1950 : style === 'cleave' ? 400 : 900;
        wf.frequency.setValueAtTime(fStart, now);
        wf.frequency.exponentialRampToValueAtTime(fStart * 2.5, now + dur * 0.25);
        wf.frequency.exponentialRampToValueAtTime(Math.max(180, fStart * 0.44), now + dur);
        wf.Q.value = prof === 'zen' ? 1.1 : 1.95;
        const wg = this.ctx.createGain();
        wg.gain.setValueAtTime(0.0001, now);
        wg.gain.linearRampToValueAtTime((prof === 'zen' ? 0.22 : 0.42) * pwr, now + 0.017);
        wg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        whoosh.connect(wf);
        wf.connect(wg);
        wg.connect(this.master);
        whoosh.start(now, Math.random() * 0.4, dur + 0.04);

        if (prof === 'realistic' || prof === 'blade') {
          const baseHz = style === 'scalpel' ? 3200 : style === 'cleave' ? 1400 : 2120;
          [1, 1.5, 2.14].forEach((r, idx) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            const f0 = baseHz * r * (0.96 + Math.random() * 0.08);
            osc.frequency.setValueAtTime(f0, now);
            osc.frequency.exponentialRampToValueAtTime(f0 * 0.62, now + dur * 0.85);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(((prof === 'blade' ? 0.09 : 0.048) * pwr) / (idx + 1), now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);
            osc.connect(g);
            g.connect(this.master);
            osc.start(now);
            osc.stop(now + dur + 0.04);
          });
        }

        if (prof === 'realistic' || prof === 'wet') {
          const tearCount = (style === 'cleave' ? 4 : 3) + (hasCross ? 2 : 0);
          for (let i = 0; i < tearCount; i++) {
            const tOff = i * (0.02 + Math.random() * 0.02);
            const tDur = 0.036 + Math.random() * 0.03;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseWhite;
            const hp = this.ctx.createBiquadFilter();
            hp.type = 'bandpass';
            hp.frequency.value = (style === 'cleave' ? 680 : 1420) + Math.random() * 1400;
            hp.Q.value = prof === 'wet' ? 3.2 : 1.7;
            const tg = this.ctx.createGain();
            tg.gain.setValueAtTime(0.0001, now + tOff);
            tg.gain.linearRampToValueAtTime((prof === 'wet' ? 0.25 : 0.16) * pwr, now + tOff + 0.006);
            tg.gain.exponentialRampToValueAtTime(0.0001, now + tOff + tDur);
            src.connect(hp);
            hp.connect(tg);
            tg.connect(this.master);
            src.start(now + tOff, Math.random() * 0.5, tDur + 0.02);
          }
          const sub = this.ctx.createOscillator();
          const sg = this.ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(style === 'cleave' ? 94 : hasCross ? 112 : 132, now);
          sub.frequency.exponentialRampToValueAtTime(38, now + 0.1);
          sg.gain.setValueAtTime(0.0001, now);
          sg.gain.linearRampToValueAtTime((style === 'cleave' ? 0.34 : 0.22) * pwr, now + 0.005);
          sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          sub.connect(sg);
          sg.connect(this.master);
          sub.start(now);
          sub.stop(now + 0.13);
        }
      } catch {}
    },
    drip() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      if (settings.audioProfile === 'blade') return;
      const nowMs = performance.now();
      if (nowMs - lastDripSoundTime < 260) return;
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
        g.gain.linearRampToValueAtTime(settings.audioProfile === 'wet' ? 0.08 : 0.038, now + 0.008);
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
        g.gain.linearRampToValueAtTime(0.04, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.044);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(now, Math.random() * 0.5, 0.052);
      } catch {}
    },
    sealClose() {
      if (!settings.soundEnabled || !this.ctx || !this.noisePink || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noisePink;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(420, now);
        lp.frequency.exponentialRampToValueAtTime(1650, now + 0.34);
        lp.frequency.exponentialRampToValueAtTime(320, now + 0.68);
        lp.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.28, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        src.start(now, 0, 0.72);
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
          g.gain.exponentialRampToValueAtTime(0.0001, now + (deep ? 2.6 : 1.4) / (idx * 0.4 + 1));
          osc.connect(g);
          g.connect(this.master);
          osc.start(now);
          osc.stop(now + 2.8);
        });
      } catch {}
    }
  };

  function haptic(pattern) {
    if (!settings.hapticsEnabled) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch {}
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
  function mixRgb(a, b, t) {
    return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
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
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('crimson_slash_v3');
      if (!raw) return { ...DEFAULT_SETTINGS };
      const p = JSON.parse(raw);
      return {
        shape: SHAPE_CYCLE.includes(p.shape) ? p.shape : 'slab',
        skinColor: SKIN_COLORS[p.skinColor] ? p.skinColor : 'beige',
        surface: ['vellum', 'leather', 'washi', 'stone'].includes(p.surface) ? p.surface : 'vellum',
        brushStyle: BLADE_CYCLE.includes(p.brushStyle) ? p.brushStyle : 'katana',
        tone: TONES[p.tone] ? p.tone : 'arterial',
        bloodFlow: FLOW_CONFIG[p.bloodFlow] ? p.bloodFlow : 'real',
        depthScale: clamp(Number(p.depthScale) || 1, 0.55, 1.9),
        speed: clamp(Number(p.speed) || 1, 0.3, 3.5),
        darknessPace: [0, 50, 90, 160].includes(Number(p.darknessPace)) ? Number(p.darknessPace) : 90,
        audioProfile: ['realistic', 'wet', 'blade', 'zen'].includes(p.audioProfile) ? p.audioProfile : 'realistic',
        volume: clamp(typeof p.volume === 'number' ? p.volume : 0.82, 0.1, 1),
        velocitySpray: typeof p.velocitySpray === 'boolean' ? p.velocitySpray : true,
        soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
        hapticsEnabled: typeof p.hapticsEnabled === 'boolean' ? p.hapticsEnabled : true,
        autoSlash: p.autoSlash === true,
        lifetimeSlashes: Math.max(0, Math.floor(Number(p.lifetimeSlashes) || 0))
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {}
  }

  function applyTheme(dark01) {
    const d = clamp(dark01, 0, 1);
    const key = settings.skinColor + ':' + d.toFixed(3) + ':' + settings.tone;
    if (key === lastThemeKey) return;
    lastThemeKey = key;

    const st = SKIN_COLORS[settings.skinColor];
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
    rootEl.style.setProperty('--grain-opacity', (st.isDark ? 0.1 : lerp(0.22, 0.08, d)).toFixed(3));
    rootEl.style.setProperty('--dark-progress', d.toFixed(4));
    if (themeColorMeta) themeColorMeta.setAttribute('content', hex(bgOuter));
  }

  // Sculptural Shape Path Definitions (non-human artistic objects & frames!)
  function traceShapePath(c, shape, w, h) {
    c.beginPath();
    if (shape === 'drum') {
      const r = Math.min(w, h) * 0.42;
      c.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
    } else if (shape === 'scroll') {
      const sw = w * 0.72;
      const sh = h * 0.8;
      const sx = (w - sw) * 0.5;
      const sy = (h - sh) * 0.5;
      c.roundRect(sx, sy, sw, sh, 6 * dpr);
    } else if (shape === 'shield') {
      const cx = w * 0.5;
      const tw = w * 0.37;
      const top = h * 0.11;
      const mid = h * 0.54;
      const bot = h * 0.9;
      c.moveTo(cx, top);
      c.quadraticCurveTo(cx + tw * 0.75, top + h * 0.01, cx + tw, top + h * 0.08);
      c.lineTo(cx + tw * 0.92, mid);
      c.quadraticCurveTo(cx + tw * 0.58, bot - h * 0.11, cx, bot);
      c.quadraticCurveTo(cx - tw * 0.58, bot - h * 0.11, cx - tw * 0.92, mid);
      c.lineTo(cx - tw, top + h * 0.08);
      c.quadraticCurveTo(cx - tw * 0.75, top + h * 0.01, cx, top);
      c.closePath();
    } else if (shape === 'tablet') {
      const sw = w * 0.78;
      const sh = h * 0.84;
      const sx = (w - sw) * 0.5;
      const sy = (h - sh) * 0.5;
      const ch = Math.min(w, h) * 0.055;
      c.moveTo(sx + ch, sy);
      c.lineTo(sx + sw - ch, sy);
      c.lineTo(sx + sw, sy + ch);
      c.lineTo(sx + sw, sy + sh - ch);
      c.lineTo(sx + sw - ch, sy + sh);
      c.lineTo(sx + ch, sy + sh);
      c.lineTo(sx, sy + sh - ch);
      c.lineTo(sx, sy + ch);
      c.closePath();
    } else if (shape === 'plaque') {
      const sw = w * 0.8;
      const sx = (w - sw) * 0.5;
      const topY = h * 0.16;
      const botY = h * 0.86;
      c.moveTo(w * 0.5, h * 0.09);
      c.lineTo(sx + sw, topY + h * 0.07);
      c.lineTo(sx + sw, botY);
      c.lineTo(sx, botY);
      c.lineTo(sx, topY + h * 0.07);
      c.closePath();
    } else {
      c.rect(0, 0, w, h);
    }
  }

  function renderShapeDecorations(targetCtx, shape, w, h) {
    if (shape === 'slab') return;
    targetCtx.save();

    if (shape === 'drum') {
      const r = Math.min(w, h) * 0.42;
      const cx = w * 0.5;
      const cy = h * 0.5;
      // Outer dark lacquered wood ring
      targetCtx.strokeStyle = '#3B1E14';
      targetCtx.lineWidth = r * 0.068;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, r + r * 0.025, 0, Math.PI * 2);
      targetCtx.stroke();
      // Subtle brass tack studs around drum edge
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const tx = cx + Math.cos(a) * (r + r * 0.025);
        const ty = cy + Math.sin(a) * (r + r * 0.025);
        targetCtx.fillStyle = '#C69A4B';
        targetCtx.beginPath();
        targetCtx.arc(tx, ty, Math.max(2.2 * dpr, r * 0.015), 0, Math.PI * 2);
        targetCtx.fill();
      }
      // Faint inner stretched circle ring
      targetCtx.strokeStyle = 'rgba(60,34,20,0.16)';
      targetCtx.lineWidth = 1.4 * dpr;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
      targetCtx.stroke();
    } else if (shape === 'scroll') {
      const sw = w * 0.72;
      const sh = h * 0.8;
      const sx = (w - sw) * 0.5;
      const sy = (h - sh) * 0.5;
      const rodH = Math.max(12 * dpr, h * 0.032);
      // Gold silk vertical trim border
      targetCtx.strokeStyle = 'rgba(182,142,74,0.45)';
      targetCtx.lineWidth = 3 * dpr;
      targetCtx.strokeRect(sx + 6 * dpr, sy + 6 * dpr, sw - 12 * dpr, sh - 12 * dpr);
      // Top & bottom wooden rollers
      const rodGradTop = targetCtx.createLinearGradient(0, sy - rodH * 0.6, 0, sy + rodH * 0.6);
      rodGradTop.addColorStop(0, '#5E3924');
      rodGradTop.addColorStop(0.5, '#331D12');
      rodGradTop.addColorStop(1, '#1A0E08');
      targetCtx.fillStyle = rodGradTop;
      targetCtx.beginPath();
      targetCtx.roundRect(sx - 18 * dpr, sy - rodH * 0.55, sw + 36 * dpr, rodH, rodH * 0.45);
      targetCtx.fill();
      targetCtx.beginPath();
      targetCtx.roundRect(sx - 18 * dpr, sy + sh - rodH * 0.45, sw + 36 * dpr, rodH, rodH * 0.45);
      targetCtx.fill();
      // Gold roller end caps
      targetCtx.fillStyle = '#B88D48';
      [sx - 18 * dpr, sx + sw + 10 * dpr].forEach((ex) => {
        targetCtx.fillRect(ex, sy - rodH * 0.55, 8 * dpr, rodH);
        targetCtx.fillRect(ex, sy + sh - rodH * 0.45, 8 * dpr, rodH);
      });
    } else if (shape === 'shield') {
      traceShapePath(targetCtx, 'shield', w, h);
      targetCtx.strokeStyle = '#3E2A20';
      targetCtx.lineWidth = 8 * dpr;
      targetCtx.stroke();
      traceShapePath(targetCtx, 'shield', w, h);
      targetCtx.strokeStyle = 'rgba(202,164,98,0.55)';
      targetCtx.lineWidth = 1.8 * dpr;
      targetCtx.stroke();
    } else if (shape === 'tablet') {
      traceShapePath(targetCtx, 'tablet', w, h);
      targetCtx.strokeStyle = 'rgba(30,18,12,0.55)';
      targetCtx.lineWidth = 6 * dpr;
      targetCtx.stroke();
      const sw = w * 0.68;
      const sh = h * 0.74;
      targetCtx.strokeStyle = 'rgba(255,238,220,0.16)';
      targetCtx.lineWidth = 1.5 * dpr;
      targetCtx.strokeRect((w - sw) * 0.5, (h - sh) * 0.5, sw, sh);
    } else if (shape === 'plaque') {
      traceShapePath(targetCtx, 'plaque', w, h);
      targetCtx.strokeStyle = '#432516';
      targetCtx.lineWidth = 6 * dpr;
      targetCtx.stroke();
      // Red braided hanging cord at top peak
      targetCtx.strokeStyle = '#9E1A22';
      targetCtx.lineWidth = 3.5 * dpr;
      targetCtx.beginPath();
      targetCtx.moveTo(w * 0.5, h * 0.09);
      targetCtx.quadraticCurveTo(w * 0.5 - 24 * dpr, h * 0.01, w * 0.5, h * 0.005);
      targetCtx.quadraticCurveTo(w * 0.5 + 24 * dpr, h * 0.01, w * 0.5, h * 0.09);
      targetCtx.stroke();
      targetCtx.fillStyle = '#2B160D';
      targetCtx.beginPath();
      targetCtx.arc(w * 0.5, h * 0.145, 5.5 * dpr, 0, Math.PI * 2);
      targetCtx.fill();
    }

    targetCtx.restore();
  }

  function buildGrainTile() {
    const sz = 256;
    grainCanvas.width = sz;
    grainCanvas.height = sz;
    const g = grainCanvas.getContext('2d');
    const mode = settings.surface;
    const img = g.createImageData(sz, sz);
    const buf = img.data;

    for (let i = 0; i < buf.length; i += 4) {
      const spread = mode === 'leather' ? 42 : mode === 'stone' ? 38 : 24;
      const base = mode === 'stone' ? 210 : 240;
      const v = clamp(base + (Math.random() - 0.5) * spread, 128, 255);
      buf[i] = v;
      buf[i + 1] = clamp(v - 6, 122, 252);
      buf[i + 2] = clamp(v - 14, 114, 246);
      buf[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);

    if (mode === 'vellum') {
      for (let i = 0; i < 420; i++) {
        const x = Math.random() * sz;
        const y = Math.random() * sz;
        const r = 0.5 + Math.random() * 1.1;
        g.fillStyle = 'rgba(110,70,48,0.18)';
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,246,236,0.34)';
        g.beginPath(); g.arc(x + 0.6, y + 0.6, r * 0.65, 0, Math.PI * 2); g.fill();
      }
      g.lineWidth = 0.65;
      for (let i = 0; i < 62; i++) {
        const x = Math.random() * sz, y = Math.random() * sz;
        const len = 10 + Math.random() * 24;
        const a = (Math.random() - 0.5) * 0.85;
        g.strokeStyle = i % 2 === 0 ? 'rgba(104,64,44,0.12)' : 'rgba(255,244,230,0.2)';
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a + 0.45) * 4, x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.stroke();
      }
    } else if (mode === 'leather') {
      for (let i = 0; i < 340; i++) {
        const x = Math.random() * sz, y = Math.random() * sz, r = 1.2 + Math.random() * 3;
        g.strokeStyle = 'rgba(66,38,18,0.24)';
        g.fillStyle = 'rgba(238,196,152,0.13)';
        g.lineWidth = 0.7;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
      }
    } else if (mode === 'washi') {
      g.lineCap = 'round';
      for (let i = 0; i < 120; i++) {
        const x = Math.random() * sz, y = Math.random() * sz;
        const len = 8 + Math.random() * 24, a = Math.random() * Math.PI * 2;
        g.strokeStyle = i % 3 === 0 ? 'rgba(255,250,242,0.38)' : 'rgba(92,68,46,0.12)';
        g.lineWidth = 0.5 + Math.random() * 0.7;
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a + 0.5) * len * 0.5, y + Math.sin(a + 0.5) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.stroke();
      }
    } else {
      for (let i = 0; i < 300; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,244,234,0.1)' : 'rgba(0,0,0,0.2)';
        g.fillRect(Math.random() * sz, Math.random() * sz, 1 + Math.random() * 2, 1 + Math.random() * 1.5);
      }
    }
    paperGrainEl.style.backgroundImage = 'url(' + grainCanvas.toDataURL('image/png') + ')';
  }

  function rebuildPaperCache() {
    if (paperCanvas.width === 0 || paperCanvas.height === 0) return;
    const w = paperCanvas.width;
    const h = paperCanvas.height;
    const st = SKIN_COLORS[settings.skinColor];

    const grad = paperCtx.createRadialGradient(w * 0.38, h * 0.28, w * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    grad.addColorStop(0, st.stops[0]);
    grad.addColorStop(0.54, st.stops[1]);
    grad.addColorStop(1, st.stops[2]);
    paperCtx.fillStyle = grad;
    paperCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 10; i++) {
      const cx = Math.random() * w, cy = Math.random() * h;
      const r = Math.min(w, h) * (0.14 + Math.random() * 0.3);
      const rg = paperCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(180,108,78,0.08)' : 'rgba(255,238,220,0.1)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      paperCtx.fillStyle = rg;
      paperCtx.fillRect(0, 0, w, h);
    }

    const pat = paperCtx.createPattern(grainCanvas, 'repeat');
    if (pat) {
      paperCtx.save();
      paperCtx.globalAlpha = st.isDark ? 0.24 : 0.44;
      paperCtx.globalCompositeOperation = 'multiply';
      paperCtx.fillStyle = pat;
      paperCtx.fillRect(0, 0, w, h);
      paperCtx.restore();
    }

    const edge = paperCtx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, st.isDark ? 'rgba(0,0,0,0.44)' : 'rgba(52,24,14,0.2)');
    paperCtx.fillStyle = edge;
    paperCtx.fillRect(0, 0, w, h);
  }

  function initMotes() {
    motes = [];
    for (let i = 0; i < 14; i++) {
      motes.push({
        x: Math.random(), y: Math.random(),
        r: 0.6 + Math.random() * 1.1,
        vy: -(0.004 + Math.random() * 0.008),
        vx: (Math.random() - 0.5) * 0.004,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.08 + Math.random() * 0.14
      });
    }
  }

  function resizeCanvas() {
    const rect = canvasFrame.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    // Cap DPR at 1.75 for crisp AMOLED quality + rock-solid 60 FPS!
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const pw = Math.round(rect.width * dpr);
    const ph = Math.round(rect.height * dpr);
    if (canvas.width === pw && canvas.height === ph) return;

    [canvas, paperCanvas, rimCanvas, cleftCanvas, coreCanvas, dripCanvas].forEach((c) => {
      c.width = pw; c.height = ph;
    });

    // Invalidate precomputed geometry cache on resize
    for (let i = 0; i < slashHistory.length; i++) slashHistory[i]._geom = null;
    rebuildPaperCache();
    rebuildAllPlanes();
  }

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
          if (nx * prev.x + ny * prev.y < 0) { nx = -nx; ny = -ny; }
          nx = prev.x * 0.35 + nx * 0.65;
          ny = prev.y * 0.35 + ny * 0.65;
          const nLen = Math.hypot(nx, ny) || 1;
          nx /= nLen; ny /= nLen;
        }
        normals[i] = { x: nx, y: ny };
      }
    }
    return normals;
  }

  function smoothRawPath(rawPts) {
    if (rawPts.length < 3) return rawPts;
    const cleaned = [rawPts[0]];
    for (let i = 1; i < rawPts.length - 1; i++) {
      const prev = cleaned[cleaned.length - 1];
      if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].y - prev.y) >= 0.01) cleaned.push(rawPts[i]);
    }
    const last = rawPts[rawPts.length - 1];
    if (Math.hypot(last.x - cleaned[cleaned.length - 1].x, last.y - cleaned[cleaned.length - 1].y) >= 0.014) cleaned.push(last);
    if (cleaned.length < 3) return cleaned;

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

  function calcBBox(pts, pad) {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].x < minX) minX = pts[i].x;
      if (pts[i].x > maxX) maxX = pts[i].x;
      if (pts[i].y < minY) minY = pts[i].y;
      if (pts[i].y > maxY) maxY = pts[i].y;
    }
    return { minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad };
  }

  function segIntersect(a, b, c, d) {
    const rX = b.x - a.x, rY = b.y - a.y;
    const sX = d.x - c.x, sY = d.y - c.y;
    const denom = rX * sY - rY * sX;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((c.x - a.x) * sY - (c.y - a.y) * sX) / denom;
    const u = ((c.x - a.x) * rY - (c.y - a.y) * rX) / denom;
    if (t >= 0.06 && t <= 0.94 && u >= 0.06 && u <= 0.94) {
      return { x: a.x + t * rX, y: a.y + t * rY, t };
    }
    return null;
  }

  // Fast bbox-filtered crossing finder (zero lag!)
  function findCrossings(pts, myWidth, bbox) {
    const hits = [];
    const start = Math.max(0, slashHistory.length - 22);
    for (let sIdx = start; sIdx < slashHistory.length; sIdx++) {
      const other = slashHistory[sIdx];
      const ob = other.bbox;
      if (bbox.maxX < ob.minX || bbox.minX > ob.maxX || bbox.maxY < ob.minY || bbox.minY > ob.maxY) continue;
      const oPts = other.points;
      let hitFound = false;
      for (let i = 0; i < pts.length - 3 && !hitFound; i += 3) {
        const i2 = Math.min(pts.length - 1, i + 3);
        for (let j = 0; j < oPts.length - 3; j += 3) {
          const j2 = Math.min(oPts.length - 1, j + 3);
          const hit = segIntersect(pts[i], pts[i2], oPts[j], oPts[j2]);
          if (hit) {
            const angA = Math.atan2(pts[i2].y - pts[i].y, pts[i2].x - pts[i].x);
            const angB = Math.atan2(oPts[j2].y - oPts[j].y, oPts[j2].x - oPts[j].x);
            hits.push({
              x: hit.x,
              y: hit.y,
              t: (i + hit.t * (i2 - i)) / (pts.length - 1),
              r: Math.max(myWidth, other.baseW) * 0.92,
              angA,
              angB
            });
            hitFound = true;
            break;
          }
        }
      }
      if (hits.length >= 5) break;
    }
    return hits;
  }

  // Cached full-resolution geometry (zero normal recomputation inside rAF!)
  function ensureFullGeom(cut, w, h) {
    if (cut._geom && cut._gw === w && cut._gh === h) return cut._geom;
    const minDim = Math.min(w, h);
    const pxPts = cut.points.map((pt) => ({ x: pt.x * w, y: pt.y * h }));
    const normals = computeSmoothNormals(pxPts);
    cut._gw = w;
    cut._gh = h;
    cut._geom = { pxPts, normals, minDim };
    return cut._geom;
  }

  function sliceGeom(cut, progress, openP, w, h) {
    const full = ensureFullGeom(cut, w, h);
    const src = full.pxPts;
    const total = src.length;
    if (total < 2) return null;
    const p = clamp(progress, 0, 1);
    const eased = easeOutQuart(p);
    const fIdx = eased * (total - 1);
    const fullCount = Math.floor(fIdx);
    const frac = fIdx - fullCount;

    const pxPts = [];
    const normals = [];
    const wts = [];
    const rag = [];
    for (let i = 0; i <= fullCount && i < total; i++) {
      pxPts.push(src[i]);
      normals.push(full.normals[i]);
      wts.push(cut.widths[i]);
      rag.push(cut.ragged[i]);
    }
    if (fullCount < total - 1 && frac > 0.001) {
      pxPts.push({ x: lerp(src[fullCount].x, src[fullCount + 1].x, frac), y: lerp(src[fullCount].y, src[fullCount + 1].y, frac) });
      normals.push(full.normals[fullCount]);
      wts.push(lerp(cut.widths[fullCount], cut.widths[fullCount + 1], frac));
      rag.push(lerp(cut.ragged[fullCount], cut.ragged[fullCount + 1], frac));
    }
    if (pxPts.length < 2) return null;

    const partFactor = 0.25 + 0.75 * easeOutCubic(clamp(openP, 0, 1));
    const maxHW = cut.baseW * full.minDim * 0.5 * partFactor;
    return { p, eased, count: pxPts.length, pxPts, normals, wts, rag, maxHW, minDim: full.minDim };
  }

  function traceGash(targetCtx, geom, scale, offX, offY, useRagged) {
    const { count, pxPts, normals, wts, rag, maxHW, p } = geom;
    targetCtx.beginPath();
    for (let i = 0; i < count; i++) {
      const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.64) : 1;
      const rMod = useRagged ? (1 + rag[i]) : 1;
      const hw = maxHW * wts[i] * scale * tip * rMod;
      const x = pxPts[i].x + normals[i].x * hw + offX;
      const y = pxPts[i].y + normals[i].y * hw + offY;
      if (i === 0) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    }
    for (let i = count - 1; i >= 0; i--) {
      const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.64) : 1;
      const rMod = useRagged ? (1 - rag[i]) : 1;
      const hw = maxHW * wts[i] * scale * tip * rMod;
      targetCtx.lineTo(pxPts[i].x - normals[i].x * hw + offX, pxPts[i].y - normals[i].y * hw + offY);
    }
    targetCtx.closePath();
  }

  // Optical 3D droplet
  function renderOpticalBead(targetCtx, toneObj, bx, by, rPx, wetness) {
    if (rPx < 0.8) return;
    targetCtx.save();
    targetCtx.fillStyle = 'rgba(18,2,4,' + (0.34 + wetness * 0.14).toFixed(3) + ')';
    targetCtx.beginPath();
    targetCtx.ellipse(bx + rPx * 0.14, by + rPx * 0.32, rPx * 0.98, rPx * 0.92, 0, 0, Math.PI * 2);
    targetCtx.fill();

    const baseC = mixRgb(toneObj.dried, toneObj.mid, Math.max(0.3, wetness));
    const brightC = mixRgb(toneObj.dried, toneObj.bright, wetness);
    const g = targetCtx.createRadialGradient(bx - rPx * 0.28, by - rPx * 0.3, rPx * 0.08, bx, by + rPx * 0.12, rPx * 1.25);
    g.addColorStop(0, rgb(brightC, 0.96));
    g.addColorStop(0.58, rgb(baseC, 0.97));
    g.addColorStop(1, rgb(toneObj.deep, 0.98));
    targetCtx.fillStyle = g;
    targetCtx.beginPath();
    targetCtx.ellipse(bx, by + rPx * 0.1, rPx * 0.95, rPx * 1.1, 0, 0, Math.PI * 2);
    targetCtx.fill();

    if (wetness > 0.1) {
      targetCtx.fillStyle = rgb(toneObj.bright, 0.24 + wetness * 0.32);
      targetCtx.beginPath();
      targetCtx.ellipse(bx + rPx * 0.06, by + rPx * 0.54, rPx * 0.48, rPx * 0.24, 0, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.fillStyle = rgb(toneObj.glint, 0.34 + wetness * 0.52);
    targetCtx.beginPath();
    targetCtx.ellipse(bx - rPx * 0.3, by - rPx * 0.28, Math.max(0.65, rPx * 0.32), Math.max(0.45, rPx * 0.18), -0.65, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  // Draw fused intersection tear-diamond (organic merged opening where 2 cuts cross!)
  function drawCrossingMerge(targetCtx, cr, fillStyle, alpha, scale, w, h, minDim) {
    const cx = cr.x * w;
    const cy = cr.y * h;
    const r = cr.r * minDim * scale;
    targetCtx.save();
    targetCtx.globalAlpha = alpha;
    targetCtx.fillStyle = fillStyle;
    targetCtx.translate(cx, cy);
    // Elongate gently along the average bisector of the crossing cuts
    const midA = (cr.angA + cr.angB) * 0.5;
    targetCtx.rotate(midA);
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, r * 0.95, r * 0.68, 0, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  // 3-Plane Separated Renderers (guarantee ZERO stacked sticker look!)
  function drawRimPlane(targetCtx, cut, geom, wetness, maskOldRims) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const midCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const surf = SKIN_COLORS[settings.skinColor];
    const { count, pxPts, normals, wts, maxHW } = geom;

    targetCtx.save();
    // Soft outer bruise
    targetCtx.globalAlpha = 0.22 * cut.alpha;
    targetCtx.fillStyle = rgb(toneObj.bruise);
    traceGash(targetCtx, geom, 1.85, 0, 0, false);
    targetCtx.fill();

    // Soft soaked edge stain
    targetCtx.globalAlpha = (0.24 + wetness * 0.12) * cut.alpha;
    targetCtx.fillStyle = rgb(midCol);
    traceGash(targetCtx, geom, 1.32, 0, 0.5 * dpr, true);
    targetCtx.fill();

    // Subtle pale raised lip edge
    targetCtx.strokeStyle = surf.rimLight;
    targetCtx.lineWidth = Math.max(1 * dpr, maxHW * 0.2);
    targetCtx.lineCap = 'round';
    targetCtx.globalAlpha = (1 - displayDarkness / 150) * 0.8;
    targetCtx.beginPath();
    for (let i = 1; i < count - 1; i++) {
      const hw = maxHW * wts[i] * 1.12;
      const x = pxPts[i].x + normals[i].x * hw + 0.6 * dpr;
      const y = pxPts[i].y + normals[i].y * hw + 1.0 * dpr;
      if (i === 1) targetCtx.moveTo(x, y); else targetCtx.lineTo(x, y);
    }
    targetCtx.stroke();

    // ERASE rim pixels inside the open cavity (prevents pale lines cutting across fused wounds!)
    if (maskOldRims) {
      targetCtx.globalCompositeOperation = 'destination-out';
      targetCtx.globalAlpha = 1;
      traceGash(targetCtx, geom, 0.94, 0, 0, true);
      targetCtx.fill();
    }
    targetCtx.restore();
  }

  function drawCleftPlane(targetCtx, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const wetCol = mixRgb(toneObj.dried, toneObj.fresh, wetness);
    const midCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const surf = SKIN_COLORS[settings.skinColor];
    const { minDim, eased } = geom;

    targetCtx.save();
    if (cut.tone !== 'sumi' && displayDarkness < 72) {
      targetCtx.globalAlpha = 0.58 * cut.alpha;
      targetCtx.fillStyle = rgb(surf.dermis);
      traceGash(targetCtx, geom, 1.03, 0, 0, true);
      targetCtx.fill();
    }

    // Fused outer crimson cavity wall
    targetCtx.globalAlpha = 0.96 * cut.alpha;
    targetCtx.fillStyle = rgb(wetCol);
    traceGash(targetCtx, geom, 0.94, 0, 0, true);
    targetCtx.fill();

    // Inner recessed bevel wall
    targetCtx.globalAlpha = 0.85 * cut.alpha;
    targetCtx.fillStyle = rgb(midCol);
    traceGash(targetCtx, geom, 0.72, -0.45 * dpr, -0.45 * dpr, true);
    targetCtx.fill();

    // Smoothly widen crossing pockets into ONE unified organic tear!
    for (let c = 0; c < cut.crossings.length; c++) {
      const cr = cut.crossings[c];
      if (eased < cr.t) continue;
      const rev = clamp((eased - cr.t) * 5, 0, 1);
      drawCrossingMerge(targetCtx, cr, rgb(wetCol), 0.94 * rev, 0.82 * rev, w, h, minDim);
    }
    targetCtx.restore();
  }

  function drawCorePlane(targetCtx, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const { count, pxPts, normals, wts, maxHW, minDim, p, eased } = geom;

    targetCtx.save();
    // Unified dark deep center abyss (always sits ABOVE ALL walls so X-cuts merge seamlessly!)
    targetCtx.globalAlpha = 0.95 * cut.alpha;
    targetCtx.fillStyle = rgb(toneObj.deep);
    traceGash(targetCtx, geom, 0.42, 0, 0, false);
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

    // Merged deep abyss cavity right at every intersection X!
    for (let c = 0; c < cut.crossings.length; c++) {
      const cr = cut.crossings[c];
      if (eased < cr.t) continue;
      const rev = clamp((eased - cr.t) * 5, 0, 1);
      drawCrossingMerge(targetCtx, cr, rgb(toneObj.deep), 0.92 * rev, 0.52 * rev, w, h, minDim);
    }

    // Specular wet sheen glint on fresh cuts
    if (wetness > 0.08 && count > 4) {
      targetCtx.strokeStyle = rgb(toneObj.glint, 0.14 + wetness * 0.54);
      targetCtx.lineWidth = Math.max(0.7 * dpr, maxHW * 0.12);
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      const sI = Math.floor(count * 0.14);
      const eI = Math.max(sI + 1, Math.floor(count * 0.84));
      for (let i = sI; i <= eI; i++) {
        const hw = maxHW * wts[i] * 0.64;
        const x = pxPts[i].x + normals[i].x * hw;
        const y = pxPts[i].y + normals[i].y * hw;
        if (i === sI) targetCtx.moveTo(x, y); else targetCtx.lineTo(x, y);
      }
      targetCtx.stroke();
    }

    // Advancing blade spark during live cut
    if (p < 0.88 && count >= 3 && !closing) {
      const tip = pxPts[count - 1];
      const glowR = Math.max(8 * dpr, maxHW * 1.85);
      const g = targetCtx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, glowR);
      g.addColorStop(0, 'rgba(255,240,234,0.88)');
      g.addColorStop(0.32, 'rgba(220,48,56,0.42)');
      g.addColorStop(1, 'rgba(140,12,20,0)');
      targetCtx.globalAlpha = 1 - p * 0.65;
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.arc(tip.x, tip.y, glowR, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();
  }

  function drawFluidPlane(targetCtx, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial;
    const { minDim, eased } = geom;

    for (let i = 0; i < cut.sprayDrops.length; i++) {
      const dr = cut.sprayDrops[i];
      if (eased < dr.t) continue;
      const rev = clamp((eased - dr.t) * 6, 0, 1);
      targetCtx.save();
      targetCtx.translate(dr.x * w, dr.y * h);
      targetCtx.rotate(dr.angle);
      targetCtx.globalAlpha = dr.alpha * rev;
      targetCtx.fillStyle = rgb(mixRgb(toneObj.dried, i % 3 === 0 ? toneObj.fresh : toneObj.mid, wetness));
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, dr.rx * minDim * rev, dr.ry * minDim * rev, 0, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    for (let i = 0; i < cut.bleedNodes.length; i++) {
      const bn = cut.bleedNodes[i];
      if (bn.r < 0.0008 || (closing && eased < bn.t)) continue;
      renderOpticalBead(targetCtx, toneObj, bn.x * w, bn.y * h, bn.r * minDim, wetness);
    }
  }

  // BATCHED trail rendering: ONLY 2 stroke() calls per drip (300x faster -> ZERO lag!)
  function renderBatchedTrail(targetCtx, toneObj, trail, headPt, wetness, w, h) {
    if (trail.length === 0) return;
    const minDim = Math.min(w, h);
    const bodyCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const avgR = trail[Math.floor(trail.length * 0.5)].r || 0.003;
    const baseW = Math.max(1.4 * dpr, avgR * 1.9 * minDim);

    targetCtx.save();
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';

    // Stroke 1: Continuous main crimson track right up to live head (ZERO gap!)
    targetCtx.strokeStyle = rgb(bodyCol, 0.92);
    targetCtx.lineWidth = baseW;
    targetCtx.beginPath();
    targetCtx.moveTo(trail[0].x * w, trail[0].y * h);
    for (let i = 1; i < trail.length; i++) {
      targetCtx.lineTo(trail[i].x * w, trail[i].y * h);
    }
    if (headPt) targetCtx.lineTo(headPt.x * w, headPt.y * h);
    targetCtx.stroke();

    // Stroke 2: Glossy left-side specular film
    const specOff = baseW * 0.22;
    targetCtx.strokeStyle = rgb(toneObj.glint, 0.22 + wetness * 0.34);
    targetCtx.lineWidth = Math.max(0.6 * dpr, baseW * 0.24);
    targetCtx.beginPath();
    targetCtx.moveTo(trail[0].x * w - specOff, trail[0].y * h);
    for (let i = 1; i < trail.length; i++) {
      targetCtx.lineTo(trail[i].x * w - specOff, trail[i].y * h);
    }
    if (headPt) targetCtx.lineTo(headPt.x * w - specOff, headPt.y * h);
    targetCtx.stroke();
    targetCtx.restore();
  }

  // Seamless teardrop head welded straight onto the trail end
  function renderConnectedDropHead(targetCtx, toneObj, hx, hy, rPx) {
    targetCtx.save();
    targetCtx.fillStyle = 'rgba(18,2,4,0.42)';
    targetCtx.beginPath();
    targetCtx.ellipse(hx + rPx * 0.12, hy + rPx * 0.26, rPx * 1.1, rPx * 1.2, 0, 0, Math.PI * 2);
    targetCtx.fill();

    const grad = targetCtx.createRadialGradient(hx - rPx * 0.28, hy - rPx * 0.16, rPx * 0.1, hx, hy + rPx * 0.1, rPx * 1.45);
    grad.addColorStop(0, rgb(toneObj.bright, 0.98));
    grad.addColorStop(0.56, rgb(toneObj.fresh, 0.98));
    grad.addColorStop(1, rgb(toneObj.deep, 0.98));
    targetCtx.fillStyle = grad;
    targetCtx.beginPath();
    targetCtx.moveTo(hx - rPx * 0.72, hy - rPx * 1.2);
    targetCtx.quadraticCurveTo(hx - rPx * 1.26, hy + rPx * 0.2, hx, hy + rPx * 1.16);
    targetCtx.quadraticCurveTo(hx + rPx * 1.26, hy + rPx * 0.2, hx + rPx * 0.72, hy - rPx * 1.2);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.fillStyle = rgb(toneObj.glint, 0.85);
    targetCtx.beginPath();
    targetCtx.ellipse(hx - rPx * 0.34, hy - rPx * 0.18, Math.max(0.65, rPx * 0.32), Math.max(0.45, rPx * 0.22), -0.55, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  function bakeDrip(drip) {
    const parent = slashHistory.find((s) => s.id === drip.slashId);
    if (parent && parent.completedDrips.length < 18) {
      parent.completedDrips.push({ trail: drip.trail, endR: drip.r });
    }
    const toneObj = TONES[drip.tone] || TONES.arterial;
    const w = dripCanvas.width, h = dripCanvas.height;
    renderBatchedTrail(dripCtx, toneObj, drip.trail, null, 0.32, w, h);
    const last = drip.trail[drip.trail.length - 1];
    if (last && last.y < 0.98) {
      renderOpticalBead(dripCtx, toneObj, last.x * w, last.y * h, drip.r * 1.1 * Math.min(w, h), 0.34);
    }
  }

  function bakeCut(cut) {
    const w = rimCanvas.width, h = rimCanvas.height;
    const geom = sliceGeom(cut, 1, 1, w, h);
    if (!geom) return;
    drawRimPlane(rimCtx, cut, geom, 0.28, true);
    drawCleftPlane(cleftCtx, cut, geom, 0.28, w, h);
    drawCorePlane(coreCtx, cut, geom, 0.28, w, h);
    drawFluidPlane(dripCtx, cut, geom, 0.28, w, h);
    cut.baked = true;
  }

  function clearPlanes() {
    const w = rimCanvas.width, h = rimCanvas.height;
    rimCtx.clearRect(0, 0, w, h);
    cleftCtx.clearRect(0, 0, w, h);
    coreCtx.clearRect(0, 0, w, h);
    dripCtx.clearRect(0, 0, w, h);
  }

  function rebuildAllPlanes() {
    if (rimCanvas.width === 0 || rimCanvas.height === 0) return;
    clearPlanes();
    const w = rimCanvas.width, h = rimCanvas.height;
    const minDim = Math.min(w, h);
    for (let i = 0; i < slashHistory.length; i++) {
      const s = slashHistory[i];
      if (s.baked) {
        const geom = sliceGeom(s, 1, 1, w, h);
        if (geom) {
          drawRimPlane(rimCtx, s, geom, 0.28, true);
          drawCleftPlane(cleftCtx, s, geom, 0.28, w, h);
          drawCorePlane(coreCtx, s, geom, 0.28, w, h);
          drawFluidPlane(dripCtx, s, geom, 0.28, w, h);
        }
      }
      if (s.completedDrips) {
        const toneObj = TONES[s.tone] || TONES.arterial;
        for (let d = 0; d < s.completedDrips.length; d++) {
          const item = s.completedDrips[d];
          renderBatchedTrail(dripCtx, toneObj, item.trail, null, 0.32, w, h);
          const last = item.trail[item.trail.length - 1];
          if (last && last.y < 0.98) {
            renderOpticalBead(dripCtx, toneObj, last.x * w, last.y * h, item.endR * 1.1 * minDim, 0.34);
          }
        }
      }
    }
  }

  function buildCutData(normPoints, style, speedFactor) {
    const n = normPoints.length;
    const depth = settings.depthScale;
    const bias = 0.28 + Math.random() * 0.18;
    const taperExp = style === 'scalpel' ? 1.55 : style === 'cleave' ? 1.05 : 1.24;
    const wobFreq = 11 + Math.random() * 11;
    const wobPhase = Math.random() * Math.PI * 2;

    const widths = [];
    const ragged = [];
    let lenSum = 0;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      if (i > 0) lenSum += Math.hypot(normPoints[i].x - normPoints[i - 1].x, normPoints[i].y - normPoints[i - 1].y);
      const s = clamp(t < bias ? t / bias : (1 - t) / (1 - bias), 0, 1);
      const env = Math.sin(t * Math.PI);
      widths.push(Math.max(0.015, Math.pow(Math.sin((s * Math.PI) / 2), taperExp) * (1 + Math.sin(t * wobFreq + wobPhase) * 0.1 * env)));
      ragged.push((Math.random() - 0.5) * 0.26 * env);
    }

    let baseW = 0.024 + Math.random() * 0.009;
    if (style === 'scalpel') baseW = 0.0095 + Math.random() * 0.004;
    else if (style === 'cleave') baseW = 0.038 + Math.random() * 0.015;
    else if (style === 'claw') baseW = 0.017 + Math.random() * 0.007;
    baseW *= depth * clamp(1.16 - speedFactor * 0.22, 0.78, 1.3);

    const bbox = calcBBox(normPoints, baseW * 1.6);
    const crossings = findCrossings(normPoints, baseW, bbox);

    const flowCfg = FLOW_CONFIG[settings.bloodFlow];
    const sprayDrops = [];
    if (settings.velocitySpray && flowCfg.sprayMul > 0) {
      const sCount = Math.round((style === 'cleave' ? 12 : style === 'scalpel' ? 4 : 8) * flowCfg.sprayMul);
      for (let i = 0; i < sCount; i++) {
        const idx = 2 + Math.floor(Math.random() * Math.max(1, n - 4));
        const p = normPoints[idx];
        const prev = normPoints[Math.max(0, idx - 1)];
        const next = normPoints[Math.min(n - 1, idx + 1)];
        const tx = next.x - prev.x, ty = next.y - prev.y;
        const ln = Math.hypot(tx, ty) || 1;
        const nx = -ty / ln, ny = tx / ln;
        const side = Math.random() < 0.5 ? -1 : 1;
        const fwd = (Math.random() - 0.15) * 0.08 * clamp(speedFactor, 0.6, 1.5);
        const lat = side * (0.01 + Math.random() * 0.06);
        sprayDrops.push({
          t: idx / (n - 1),
          x: p.x + (tx / ln) * fwd + nx * lat,
          y: p.y + (ty / ln) * fwd + ny * lat,
          angle: Math.atan2(ty * 0.65 + ny * side, tx * 0.65 + nx * side),
          rx: (0.0022 + Math.random() * 0.005) * (1.2 + Math.random() * 0.7) * Math.sqrt(depth),
          ry: (0.0017 + Math.random() * 0.0036) * Math.sqrt(depth),
          alpha: 0.62 + Math.random() * 0.34
        });
      }
    }

    const bleedNodes = [];
    if (flowCfg.beads > 0) {
      const bCount = Math.round(flowCfg.beads * (style === 'cleave' ? 1.3 : style === 'scalpel' ? 0.65 : 1));
      for (let i = 0; i < bCount; i++) {
        const t = 0.14 + Math.random() * 0.72;
        const idx = clamp(Math.floor(t * (n - 1)), 1, n - 2);
        const p = normPoints[idx];
        const prev = normPoints[idx - 1], next = normPoints[idx + 1];
        const tx = next.x - prev.x, ty = next.y - prev.y;
        const ln = Math.hypot(tx, ty) || 1;
        let nx = -ty / ln, ny = tx / ln;
        if (ny < 0) { nx = -nx; ny = -ny; }
        const maxR = (0.004 + Math.random() * 0.0064) * (style === 'cleave' ? 1.25 : style === 'scalpel' ? 0.65 : 1) * Math.sqrt(depth);
        bleedNodes.push({
          t,
          x: p.x + nx * baseW * widths[idx] * 0.28,
          y: p.y + ny * baseW * widths[idx] * 0.28,
          r: 0, maxR,
          growDelay: 0.06 + Math.random() * 0.38,
          growRate: (0.7 + Math.random() * 0.5) * flowCfg.speed,
          willDrip: Math.random() < flowCfg.dripChance,
          dripped: false
        });
      }
      for (let c = 0; c < crossings.length; c++) {
        const cr = crossings[c];
        bleedNodes.push({
          t: cr.t, x: cr.x, y: cr.y + cr.r * 0.12,
          r: 0, maxR: clamp(cr.r * 0.45, 0.0065, 0.014),
          growDelay: 0.04, growRate: 1.15 * flowCfg.speed,
          willDrip: Math.random() < Math.min(0.9, flowCfg.dripChance + 0.25),
          dripped: false
        });
      }
    }

    const baseDur = style === 'cleave' ? 0.15 : style === 'scalpel' ? 0.09 : 0.12;
    return {
      id: nextSlashId++,
      points: normPoints,
      widths, ragged, baseW, bbox, crossings,
      sprayDrops, bleedNodes, completedDrips: [],
      tone: settings.tone,
      style,
      progress: 0,
      openProgress: 0,
      duration: clamp(baseDur / settings.speed, 0.055, 0.42),
      wetness: 1,
      inkWeight: clamp((lenSum * 1.4 + baseW * 13) * (style === 'cleave' ? 1.25 : 1), 0.55, 2.0),
      alpha: 0.96,
      baked: false,
      _geom: null, _gw: 0, _gh: 0
    };
  }

  function spawnDripFromNode(cut, node) {
    const flowCfg = FLOW_CONFIG[settings.bloodFlow];
    if (flowCfg.maxLen <= 0) return;
    if (activeDrips.length >= MAX_ACTIVE_DRIPS) {
      bakeDrip(activeDrips.shift());
    }
    const startR = Math.max(0.0024, node.maxR * 0.66);
    activeDrips.push({
      slashId: cut.id,
      tone: cut.tone,
      x: node.x, y: node.y,
      lastRecX: node.x, lastRecY: node.y,
      vx: (Math.random() - 0.5) * 0.004,
      vy: (0.022 + Math.random() * 0.024) * flowCfg.speed,
      traveled: 0,
      maxLen: flowCfg.maxLen * (0.35 + Math.random() * 0.72),
      r: startR, startR,
      phase: Math.random() * Math.PI * 2,
      trail: [{ x: node.x, y: node.y, r: startR * 0.85 }]
    });
    if (Math.random() < 0.4) audio.drip();
  }

  function commitCut(cut, playSound) {
    // Keep activeSlashes strictly bounded for rock-solid 60 FPS!
    while (activeSlashes.length >= MAX_ACTIVE_CUTS) {
      const oldest = activeSlashes.shift();
      bakeCut(oldest);
    }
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

  function spawnUserStroke(normPoints, speedFactor, isTap) {
    const style = settings.brushStyle;
    if (style === 'claw') {
      const p0 = normPoints[0], pLast = normPoints[normPoints.length - 1];
      const tx = pLast.x - p0.x, ty = pLast.y - p0.y;
      const ln = Math.hypot(tx, ty) || 1;
      const nx = -ty / ln, ny = tx / ln;
      const gap = 0.048 * Math.sqrt(settings.depthScale);
      [-1, 0, 1].forEach((offset, idx) => {
        const shifted = normPoints.map((pt) => ({ x: pt.x + nx * offset * gap, y: pt.y + ny * offset * gap }));
        const go = () => commitCut(buildCutData(shifted, 'claw', speedFactor), idx === 0);
        if (idx === 0) go(); else pendingQueue.push({ delay: idx * 0.036, fn: go });
      });
      shakeMag = Math.max(shakeMag, 3.0);
      haptic([12, 22, 16]);
      return;
    }
    const cut = buildCutData(normPoints, style, speedFactor);
    if (!isTap) cut.duration = Math.min(cut.duration, 0.09);
    commitCut(cut, true);
    if (style === 'cleave') shakeMag = Math.max(shakeMag, 4.2);
    else if (cut.crossings.length > 0) shakeMag = Math.max(shakeMag, 2.0);
    haptic(style === 'cleave' ? [18, 18, 12] : style === 'scalpel' ? 8 : 12);
  }

  function makeAutoLine(origin) {
    const c = origin || { x: 0.2 + Math.random() * 0.6, y: 0.16 + Math.random() * 0.68 };
    const ang = (Math.random() < 0.5 ? -1 : 1) * (Math.PI * (0.14 + Math.random() * 0.3));
    const len = 0.34 + Math.random() * 0.42;
    const dx = Math.cos(ang) * len * 0.5, dy = Math.sin(ang) * len * 0.5;
    const curve = (Math.random() - 0.5) * len * 0.18;
    const p0 = { x: c.x - dx, y: c.y - dy };
    const p1 = { x: c.x - Math.sin(ang) * curve, y: c.y + Math.cos(ang) * curve };
    const p2 = { x: c.x + dx, y: c.y + dy };
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const t = i / 23, mt = 1 - t;
      pts.push({ x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x, y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y });
    }
    return pts;
  }

  function getTargetDarkness() {
    if (settings.darknessPace <= 0) return 0;
    return clamp((inkEnergy / settings.darknessPace) * 100, 0, 100);
  }

  function renderComposite(dt) {
    if (canvas.width === 0 || canvas.height === 0) return;
    const w = canvas.width, h = canvas.height;
    const dark01 = displayDarkness / 100;
    const surf = SKIN_COLORS[settings.skinColor];

    const rx = shakeMag > 0.05 ? (Math.random() - 0.5) * shakeMag * dpr : 0;
    const ry = shakeMag > 0.05 ? (Math.random() - 0.5) * shakeMag * dpr : 0;
    shakeMag *= Math.exp(-dt * 24);
    if (shakeMag < 0.05) shakeMag = 0;

    // Outer table backdrop visible when using non-slab object shapes
    if (settings.shape !== 'slab') {
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      bgGrad.addColorStop(0, surf.tableBg);
      bgGrad.addColorStop(1, '#0C0807');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft drop shadow beneath the object silhouette
      ctx.save();
      ctx.translate(rx, ry + 12 * dpr);
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 28 * dpr;
      ctx.fillStyle = '#000';
      traceShapePath(ctx, settings.shape, w, h);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(rx, ry);

    // Clip everything neatly inside the chosen sculptural shape!
    if (settings.shape !== 'slab') {
      traceShapePath(ctx, settings.shape, w, h);
      ctx.clip();
    }

    // 1. Tactile surface base
    ctx.drawImage(paperCanvas, 0, 0);

    // 2. Smooth gradual darkness wash
    if (dark01 > 0.002) {
      const wash = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.06, w * 0.5, h * 0.5, Math.max(w, h) * 0.88);
      wash.addColorStop(0, 'rgba(' + Math.round(lerp(116, 26, dark01)) + ',' + Math.round(lerp(82, 13, dark01)) + ',' + Math.round(lerp(62, 15, dark01)) + ',' + (dark01 * 0.84).toFixed(3) + ')');
      wash.addColorStop(1, 'rgba(12,6,7,' + (dark01 * 0.94).toFixed(3) + ')');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Soft motes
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
      ctx.fillStyle = dark01 > 0.5 || surf.isDark ? (i % 4 === 0 ? '#E8525E' : '#E8D5BC') : '#8C6E52';
      ctx.beginPath(); ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (closing) {
      // Fade any very old excess planes gently while animated cuts zip shut!
      const t = clamp(closeElapsed / CLOSE_DURATION, 0, 1);
      const fadeOld = Math.max(0, 1 - easeInOutCubic(t * 1.15));
      if (slashHistory.length > MAX_CLOSING_CUTS) {
        ctx.save();
        ctx.globalAlpha = fadeOld;
        ctx.drawImage(rimCanvas, 0, 0);
        ctx.drawImage(cleftCanvas, 0, 0);
        ctx.drawImage(coreCanvas, 0, 0);
        ctx.drawImage(dripCanvas, 0, 0);
        ctx.restore();
      } else {
        // Fade settled drip tracks cleanly alongside closing cuts
        ctx.save();
        ctx.globalAlpha = fadeOld;
        ctx.drawImage(dripCanvas, 0, 0);
        ctx.restore();
      }

      // Render every closing cut RETREATING from its swipe end back to its start!
      const revList = [];
      for (let i = 0; i < closingCuts.length; i++) {
        const c = closingCuts[i];
        const stagger = (i / Math.max(1, closingCuts.length)) * 0.22;
        const localT = clamp((t - stagger) / (1 - 0.22), 0, 1);
        const revP = 1 - easeInOutCubic(localT);
        if (revP <= 0.015) continue;
        revList.push({ s: c, g: sliceGeom(c, revP, Math.min(1, revP * 1.15), w, h), revP });
      }
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawRimPlane(ctx, revList[i].s, revList[i].g, 0.45 * revList[i].revP, false);
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawCleftPlane(ctx, revList[i].s, revList[i].g, 0.45 * revList[i].revP, w, h);
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawCorePlane(ctx, revList[i].s, revList[i].g, 0.45 * revList[i].revP, w, h);
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawFluidPlane(ctx, revList[i].s, revList[i].g, 0.45 * revList[i].revP, w, h);
    } else {
      // 4. Unified cached planes (all rims -> all clefts -> all deep cores -> all fluid)
      ctx.drawImage(rimCanvas, 0, 0);
      ctx.drawImage(cleftCanvas, 0, 0);
      ctx.drawImage(coreCanvas, 0, 0);
      ctx.drawImage(dripCanvas, 0, 0);

      // 5. Bottom pools
      if (bottomPool.length > 0) {
        const minDim = Math.min(w, h);
        ctx.save();
        for (let i = 0; i < bottomPool.length; i++) {
          const p = bottomPool[i];
          const tObj = TONES[p.tone] || TONES.arterial;
          ctx.fillStyle = rgb(tObj.mid, 0.88);
          ctx.beginPath();
          ctx.ellipse(p.x * w, h - p.r * minDim * 0.16, p.r * minDim * 2.2, p.r * minDim * 0.82, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. Active cuts in 4 clean depth passes (guaranteed fusion!)
      if (activeSlashes.length > 0) {
        const geoms = [];
        for (let i = 0; i < activeSlashes.length; i++) {
          const s = activeSlashes[i];
          geoms.push({ s, g: sliceGeom(s, s.progress, s.openProgress, w, h) });
        }
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawRimPlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, false);
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawCleftPlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawCorePlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawFluidPlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
      }

      // 7. Continuous batched flowing gravity drips
      if (activeDrips.length > 0) {
        const minDim = Math.min(w, h);
        for (let i = 0; i < activeDrips.length; i++) {
          const d = activeDrips[i];
          const toneObj = TONES[d.tone] || TONES.arterial;
          renderBatchedTrail(ctx, toneObj, d.trail, { x: d.x, y: d.y }, 0.92, w, h);
          renderConnectedDropHead(ctx, toneObj, d.x * w, d.y * h, d.r * 1.12 * minDim);
        }
      }
    }

    // 8. Live razor swipe hairline
    if (pointer.active && pointer.points.length >= 2) {
      const toneObj = TONES[settings.tone];
      const baseW = (settings.brushStyle === 'cleave' ? 8 : settings.brushStyle === 'scalpel' ? 2.2 : 4.5) * dpr * settings.depthScale;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = rgb(toneObj.bright, 0.72);
      ctx.lineWidth = Math.max(1.4 * dpr, baseW * 0.65);
      ctx.beginPath();
      ctx.moveTo(pointer.points[0].x * w, pointer.points[0].y * h);
      for (let i = 1; i < pointer.points.length; i++) ctx.lineTo(pointer.points[i].x * w, pointer.points[i].y * h);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Sculptural frame hardware rendered cleanly above clipping boundary
    if (settings.shape !== 'slab') {
      ctx.save();
      ctx.translate(rx, ry);
      renderShapeDecorations(ctx, settings.shape, w, h);
      ctx.restore();
    }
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

    if (closing) {
      if (!paused) {
        closeElapsed += dt * clamp(0.75 + settings.speed * 0.25, 0.7, 1.45);
        const t = clamp(closeElapsed / CLOSE_DURATION, 0, 1);
        inkEnergy = closeStartEnergy * (1 - easeInOutCubic(t));
        if (closeElapsed >= CLOSE_DURATION) {
          closing = false;
          closeElapsed = 0;
          closingCuts = [];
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
          clearPlanes();
        }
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
          autoTimer = clamp((0.85 + Math.random() * 0.75) / settings.speed, 0.28, 2.5);
        }
      }

      // Fast bake window keeps activeSlashes tiny -> locked 60 FPS!
      for (let i = activeSlashes.length - 1; i >= 0; i--) {
        const s = activeSlashes[i];
        if (!paused || s.progress < 1) {
          if (s.progress < 1) {
            s.progress = Math.min(1, s.progress + dt / s.duration);
          } else {
            s.openProgress = Math.min(1, s.openProgress + dt * 4.2 * settings.speed);
            if (!paused) s.wetness = Math.max(0.28, s.wetness - dt * 0.55);
          }

          let anyPendingBead = false;
          if (!paused && s.progress >= 0.7) {
            for (let b = 0; b < s.bleedNodes.length; b++) {
              const bn = s.bleedNodes[b];
              if (bn.growDelay > 0) { bn.growDelay -= dt; anyPendingBead = true; continue; }
              if (bn.r < bn.maxR) {
                bn.r = Math.min(bn.maxR, bn.r + bn.maxR * bn.growRate * dt);
                anyPendingBead = true;
              } else if (bn.willDrip && !bn.dripped) {
                bn.dripped = true;
                spawnDripFromNode(s, bn);
              }
            }
          }

          if (s.progress >= 1 && s.openProgress >= 1 && s.wetness <= 0.29 && !anyPendingBead) {
            bakeCut(s);
            activeSlashes.splice(i, 1);
          }
        }
      }

      // Sub-stepped continuous gravity drips
      if (!paused) {
        const flowCfg = FLOW_CONFIG[settings.bloodFlow];
        for (let i = activeDrips.length - 1; i >= 0; i--) {
          const d = activeDrips[i];
          const timeScale = Math.min(2.2, settings.speed * 0.65 + 0.35);
          const subSteps = clamp(Math.ceil((d.vy * dt * timeScale) / 0.005), 1, 5);
          const subDt = dt / subSteps;
          let finished = false;
          for (let st = 0; st < subSteps; st++) {
            d.phase += subDt * 4.5;
            const slip = 0.42 + 0.58 * Math.pow(Math.sin(d.phase) * 0.5 + 0.5, 1.45);
            const stepY = d.vy * slip * subDt * timeScale;
            d.vx += (Math.random() - 0.5) * 0.005 * subDt * 10;
            d.vx *= 0.92;
            d.x = clamp(d.x + d.vx * subDt * 4, 0.02, 0.98);
            d.y += stepY;
            d.traveled += stepY;
            d.r = d.startR * (1 - clamp(d.traveled / d.maxLen, 0, 1) * 0.4);
            if (Math.hypot(d.x - d.lastRecX, d.y - d.lastRecY) >= 0.006) {
              d.lastRecX = d.x; d.lastRecY = d.y;
              d.trail.push({ x: d.x, y: d.y, r: d.r });
            }
            if (d.y >= 0.982) {
              d.trail.push({ x: d.x, y: 0.982, r: d.r });
              bottomPool.push({ x: d.x, r: d.startR * 1.15, tone: d.tone });
              if (bottomPool.length > 36) bottomPool.shift();
              if (flowCfg.speed > 0 && Math.random() < 0.3) audio.drip();
              finished = true;
              break;
            }
            if (d.traveled >= d.maxLen) {
              d.trail.push({ x: d.x, y: d.y, r: d.r });
              finished = true;
              break;
            }
          }
          if (finished) {
            bakeDrip(d);
            activeDrips.splice(i, 1);
          }
        }
      }
    }

    const targetDark = closing ? getTargetDarkness() : getTargetDarkness();
    displayDarkness = lerp(displayDarkness, targetDark, Math.min(1, dt * (closing ? 8 : 3.2)));
    if (Math.abs(displayDarkness - targetDark) < 0.05) displayDarkness = targetDark;

    applyTheme(displayDarkness / 100);
    updateStatsDOM();
    renderComposite(dt);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2000);
  }

  function undoLastCut() {
    if (closing || slashHistory.length === 0) return;
    const removed = slashHistory.pop();
    activeSlashes = activeSlashes.filter((s) => s.id !== removed.id);
    activeDrips = activeDrips.filter((d) => d.slashId !== removed.id);
    slashCount = Math.max(0, slashCount - 1);
    inkEnergy = Math.max(0, inkEnergy - removed.inkWeight);
    reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100;
    completeBadge.classList.toggle('is-visible', reachedComplete);
    undoBtn.disabled = slashHistory.length === 0;
    rebuildAllPlanes();
    audio.click();
    haptic(8);
  }

  // Animated REVERSE-CLOSING clear ("ينسدون من نهاية السحبة لبدايتها")
  function clearSlashes() {
    if (closing) return;
    if (slashCount === 0 && activeSlashes.length === 0 && activeDrips.length === 0) {
      audio.click();
      showToast('Surface is clean');
      return;
    }
    pendingQueue = [];
    activeDrips = [];
    bottomPool = [];
    closing = true;
    closeElapsed = 0;
    closeStartEnergy = inkEnergy;
    // Take newest up to MAX_CLOSING_CUTS so even huge sessions seal smoothly at 60 FPS!
    const sourceList = slashHistory.slice(-MAX_CLOSING_CUTS);
    closingCuts = sourceList.slice();
    activeSlashes = [];
    audio.sealClose();
    haptic([12, 24, 10]);
  }

  function resetExperience() {
    settings = { ...DEFAULT_SETTINGS, lifetimeSlashes: 0 };
    saveSettings();
    paused = false;
    closing = false;
    closeElapsed = 0;
    closingCuts = [];
    hasInteracted = false;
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
    clearPlanes();
    completeBadge.classList.remove('is-visible');
    canvasHint.classList.remove('is-hidden');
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
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'crimson-slash-' + Date.now() + '.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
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
    brandSubEl.textContent = SHAPE_NAMES[settings.shape] + ' · ' + BLADE_NAMES[settings.brushStyle];
    quickShapeBtn.textContent = SHAPE_NAMES[settings.shape];
    quickBladeBtn.textContent = BLADE_NAMES[settings.brushStyle];
    canvasSealEl.style.opacity = settings.shape === 'slab' ? '0.16' : '0';
    flowReadout.textContent = FLOW_CONFIG[settings.bloodFlow].label;
    depthSlider.value = String(settings.depthScale);
    depthReadout.textContent = settings.depthScale.toFixed(2) + '×';
    speedSlider.value = String(settings.speed);
    speedReadout.textContent = settings.speed.toFixed(2) + '×';
    volSlider.value = String(settings.volume);
    volReadout.textContent = Math.round(settings.volume * 100) + '%';

    flowPresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.flow === settings.bloodFlow));
    speedPresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', Math.abs(Number(b.dataset.speed) - settings.speed) < 0.04));

    syncCustomSelect(shapeSelect, settings.shape);
    syncCustomSelect(skinColorSelect, settings.skinColor);
    syncCustomSelect(surfaceSelect, settings.surface);
    syncCustomSelect(styleSelect, settings.brushStyle);
    syncCustomSelect(toneSelect, settings.tone);
    syncCustomSelect(paceSelect, String(settings.darknessPace));
    syncCustomSelect(audioProfileSelect, settings.audioProfile);

    soundToggleBtn.setAttribute('aria-pressed', String(settings.soundEnabled));
    soundSheetToggle.setAttribute('aria-checked', String(settings.soundEnabled));
    hapticToggle.setAttribute('aria-checked', String(settings.hapticsEnabled));
    sprayToggle.setAttribute('aria-checked', String(settings.velocitySpray));
    autoSlashToggle.setAttribute('aria-checked', String(settings.autoSlash));
    pauseBtn.classList.toggle('is-auto', settings.autoSlash);
  }

  function closeAllSelects(except) {
    [shapeSelect, skinColorSelect, surfaceSelect, styleSelect, toneSelect, paceSelect, audioProfileSelect].forEach((sel) => {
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

  function getNormPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width, -0.18, 1.18),
      y: clamp((e.clientY - rect.top) / rect.height, -0.18, 1.18)
    };
  }

  function resamplePath(raw, targetCount) {
    if (raw.length < 2) return raw;
    const dists = [0]; let total = 0;
    for (let i = 1; i < raw.length; i++) { total += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y); dists.push(total); }
    if (total < 0.0001) return raw;
    const out = []; let seg = 0;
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
      if (closing) return;
      audio.unlock();
      const p = getNormPoint(e);
      pointer.active = true; pointer.id = e.pointerId;
      pointer.points = [p]; pointer.lastTime = performance.now();
      pointer.totalDist = 0; pointer.maxSpeed = 0; pointer.lastLiveSound = 0;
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
      if (pointer.points.length > 72) pointer.points.shift();
      if (now - pointer.lastLiveSound > 65) { pointer.lastLiveSound = now; audio.dragTick(spd); }
    });

    const endPtr = (e) => {
      if (!pointer.active || (e.pointerId !== undefined && e.pointerId !== pointer.id)) return;
      const pts = pointer.points.slice();
      const dist = pointer.totalDist, maxSpd = pointer.maxSpeed;
      pointer.active = false; pointer.id = null; pointer.points = [];
      if (closing) return;
      if (dist < 0.055) spawnUserStroke(makeAutoLine(pts[0] || { x: 0.5, y: 0.5 }), 0.9, true);
      else spawnUserStroke(resamplePath(smoothRawPath(pts), 26), clamp(maxSpd * 0.42, 0.3, 1.8), false);
    };
    canvas.addEventListener('pointerup', endPtr);
    canvas.addEventListener('pointercancel', endPtr);

    undoBtn.addEventListener('click', () => { audio.unlock(); undoLastCut(); });
    pauseBtn.addEventListener('click', () => { audio.unlock(); setPaused(!paused); });
    soundToggleBtn.addEventListener('click', () => {
      settings.soundEnabled = !settings.soundEnabled; saveSettings(); syncUI();
      if (settings.soundEnabled) { audio.unlock(); audio.click(); showToast('Sound enabled'); }
      else showToast('Sound muted');
      haptic(8);
    });
    tuneToggleBtn.addEventListener('click', () => {
      audio.unlock();
      if (settingsSheet.classList.contains('is-open')) closeSheet(); else openSheet();
    });
    closeSheetBtn.addEventListener('click', () => { audio.click(); closeSheet(); });
    sheetBackdrop.addEventListener('click', closeSheet);
    clearBtn.addEventListener('click', () => { audio.unlock(); clearSlashes(); });

    quickShapeBtn.addEventListener('click', () => {
      audio.unlock();
      settings.shape = SHAPE_CYCLE[(SHAPE_CYCLE.indexOf(settings.shape) + 1) % SHAPE_CYCLE.length];
      saveSettings(); syncUI(); audio.click(); haptic(8);
      showToast('Mode: ' + SHAPE_NAMES[settings.shape]);
    });

    quickBladeBtn.addEventListener('click', () => {
      audio.unlock();
      settings.brushStyle = BLADE_CYCLE[(BLADE_CYCLE.indexOf(settings.brushStyle) + 1) % BLADE_CYCLE.length];
      saveSettings(); syncUI(); audio.click(); haptic(8);
      showToast('Blade: ' + BLADE_NAMES[settings.brushStyle]);
    });

    resetBtn.addEventListener('click', () => {
      audio.unlock();
      if (!resetBtn.classList.contains('is-confirming')) {
        resetBtn.classList.add('is-confirming'); resetBtn.textContent = 'Confirm?'; audio.click();
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => { resetBtn.classList.remove('is-confirming'); resetBtn.textContent = 'Reset'; }, 3000);
        return;
      }
      clearTimeout(resetConfirmTimer);
      resetBtn.classList.remove('is-confirming'); resetBtn.textContent = 'Reset';
      resetExperience();
    });

    sheetResetBtn.addEventListener('click', () => {
      audio.unlock();
      if (!sheetResetBtn.classList.contains('is-confirming')) {
        sheetResetBtn.classList.add('is-confirming'); sheetResetBtn.textContent = 'Confirm?'; audio.click();
        clearTimeout(sheetResetConfirmTimer);
        sheetResetConfirmTimer = setTimeout(() => { sheetResetBtn.classList.remove('is-confirming'); sheetResetBtn.textContent = 'Reset All'; }, 3000);
        return;
      }
      clearTimeout(sheetResetConfirmTimer);
      sheetResetBtn.classList.remove('is-confirming'); sheetResetBtn.textContent = 'Reset All';
      closeSheet(); resetExperience();
    });

    saveImgBtn.addEventListener('click', () => { audio.unlock(); saveSnapshot(); });

    wireSelect(shapeSelect, (val) => {
      settings.shape = val; saveSettings(); syncUI();
      showToast('Mode: ' + SHAPE_NAMES[val]);
    });
    wireSelect(skinColorSelect, (val) => {
      settings.skinColor = val; lastThemeKey = ''; saveSettings();
      rebuildPaperCache(); rebuildAllPlanes(); syncUI(); applyTheme(displayDarkness / 100);
      showToast('Surface: ' + SKIN_COLORS[val].name);
    });
    wireSelect(surfaceSelect, (val) => {
      settings.surface = val; saveSettings();
      buildGrainTile(); rebuildPaperCache(); syncUI();
    });
    wireSelect(styleSelect, (val) => {
      settings.brushStyle = val; saveSettings(); syncUI();
      showToast('Blade: ' + BLADE_NAMES[val]);
    });
    wireSelect(toneSelect, (val) => {
      settings.tone = val; lastThemeKey = ''; saveSettings(); syncUI(); applyTheme(displayDarkness / 100);
      showToast('Color: ' + TONE_NAMES[val]);
    });
    wireSelect(paceSelect, (val) => {
      settings.darknessPace = Number(val); saveSettings();
      reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100;
      completeBadge.classList.toggle('is-visible', reachedComplete);
    });
    wireSelect(audioProfileSelect, (val) => {
      settings.audioProfile = val; saveSettings(); audio.unlock(); audio.slash(0.75, settings.brushStyle, false);
    });

    flowPresets.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock(); settings.bloodFlow = btn.dataset.flow; saveSettings(); syncUI(); audio.click(); haptic(8);
      });
    });
    depthSlider.addEventListener('input', () => {
      settings.depthScale = clamp(Number(depthSlider.value), 0.55, 1.9); saveSettings(); syncUI();
    });
    speedPresets.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock(); settings.speed = Number(btn.dataset.speed); saveSettings(); syncUI(); audio.click();
      });
    });
    speedSlider.addEventListener('input', () => {
      settings.speed = clamp(Number(speedSlider.value), 0.3, 3.5); saveSettings(); syncUI();
    });
    volSlider.addEventListener('input', () => {
      settings.volume = clamp(Number(volSlider.value), 0.1, 1); audio.setVolume(settings.volume); saveSettings(); syncUI();
    });
    soundSheetToggle.addEventListener('click', () => {
      settings.soundEnabled = !settings.soundEnabled; saveSettings(); syncUI();
      if (settings.soundEnabled) { audio.unlock(); audio.click(); }
      haptic(8);
    });
    hapticToggle.addEventListener('click', () => {
      settings.hapticsEnabled = !settings.hapticsEnabled; saveSettings(); syncUI(); audio.click();
      if (settings.hapticsEnabled) haptic(14);
    });
    sprayToggle.addEventListener('click', () => {
      audio.unlock(); settings.velocitySpray = !settings.velocitySpray; saveSettings(); syncUI(); audio.click();
    });
    autoSlashToggle.addEventListener('click', () => {
      audio.unlock(); settings.autoSlash = !settings.autoSlash; autoTimer = 0.45; saveSettings(); syncUI(); audio.click();
      showToast(settings.autoSlash ? 'Auto-Slash enabled' : 'Manual touch only');
    });

    document.addEventListener('click', (e) => { if (!e.target.closest('.custom-select')) closeAllSelects(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && settingsSheet.classList.contains('is-open')) closeSheet(); });

    if (window.ResizeObserver) new ResizeObserver(() => resizeCanvas()).observe(canvasFrame);
    else window.addEventListener('resize', resizeCanvas);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { lastFrameTime = 0; saveSettings(); }
    });
  }

  function registerSW() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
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
