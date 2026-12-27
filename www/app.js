(() => {
  'use strict';

  const STORAGE_KEY = 'crimson_slash_v5';
  const MAX_HISTORY = 120;
  const MAX_ACTIVE_CRACKS = 12;
  const MAX_CLOSING_CRACKS = 30;
  const PARTICLE_POOL_SIZE = 128;
  const CLOSE_DURATION = 0.72;

  const SHAPE_CYCLE = ['slab', 'hand', 'leg', 'body'];
  const INLAY_CYCLE = ['crimson', 'gold', 'cobalt', 'copper', 'ink'];

  const DEFAULT_SETTINGS = {
    shape: 'slab',
    surfaceColor: 'stone',
    texture: 'plaster',
    brushStyle: 'fracture',
    inlay: 'crimson',
    depthScale: 1,
    speed: 1,
    darknessPace: 90,
    volume: 0.78,
    showJoints: true,
    particlesEnabled: true,
    soundEnabled: true,
    hapticsEnabled: true,
    lifetimeMarks: 0
  };

  const SHAPE_NAMES = {
    slab: 'Slab',
    hand: 'Hand',
    leg: 'Leg',
    body: 'Full Body'
  };

  const STYLE_NAMES = {
    fracture: 'Fracture',
    hairline: 'Hairline',
    chisel: 'Chisel',
    triple: 'Triple'
  };

  // Artistic non-flesh sculpture / mannequin surface colors
  const SURFACE_COLORS = {
    alabaster: {
      name: 'Alabaster',
      stops: ['#FFFFFF', '#ECE9E3', '#D4CFC7'],
      bgOuter: [222, 220, 216],
      bgInner: [238, 236, 232],
      ink: [36, 34, 32],
      inkMuted: [56, 52, 48, 0.62],
      surface: [255, 255, 255, 0.58],
      surfaceStrong: [246, 244, 240, 0.96],
      border: [44, 40, 36, 0.16],
      outline: '#272422',
      joint: 'rgba(110, 104, 96, 0.52)',
      edgeRim: 'rgba(255, 255, 255, 0.68)',
      tableBg: '#32302E',
      dust: [228, 224, 218],
      isDark: false
    },
    stone: {
      name: 'Warm Stone',
      stops: ['#F2ECE4', '#DED6CA', '#C3B9AC'],
      bgOuter: [216, 210, 200],
      bgInner: [234, 228, 219],
      ink: [38, 34, 30],
      inkMuted: [58, 52, 46, 0.64],
      surface: [255, 252, 246, 0.56],
      surfaceStrong: [242, 237, 230, 0.96],
      border: [48, 42, 36, 0.16],
      outline: '#24201E',
      joint: 'rgba(116, 108, 98, 0.54)',
      edgeRim: 'rgba(255, 252, 244, 0.58)',
      tableBg: '#2C2825',
      dust: [216, 208, 196],
      isDark: false
    },
    birch: {
      name: 'Birch Wood',
      stops: ['#ECE0CC', '#D5C2A4', '#B79F7D'],
      bgOuter: [204, 188, 162],
      bgInner: [226, 210, 186],
      ink: [40, 31, 22],
      inkMuted: [62, 48, 34, 0.66],
      surface: [250, 242, 228, 0.52],
      surfaceStrong: [232, 220, 198, 0.96],
      border: [64, 48, 32, 0.18],
      outline: '#2B2016',
      joint: 'rgba(110, 86, 62, 0.54)',
      edgeRim: 'rgba(255, 246, 228, 0.46)',
      tableBg: '#261E16',
      dust: [210, 188, 156],
      isDark: false
    },
    celadon: {
      name: 'Celadon Sage',
      stops: ['#E0E8E1', '#C0CDC2', '#99AA9B'],
      bgOuter: [188, 200, 190],
      bgInner: [212, 222, 213],
      ink: [30, 38, 32],
      inkMuted: [44, 58, 48, 0.64],
      surface: [244, 248, 244, 0.54],
      surfaceStrong: [222, 232, 224, 0.96],
      border: [38, 52, 42, 0.18],
      outline: '#1F2821',
      joint: 'rgba(72, 92, 78, 0.5)',
      edgeRim: 'rgba(244, 252, 246, 0.52)',
      tableBg: '#202621',
      dust: [192, 206, 194],
      isDark: false
    },
    slate: {
      name: 'Cool Slate',
      stops: ['#90969B', '#686F75', '#464C52'],
      bgOuter: [72, 78, 84],
      bgInner: [98, 104, 110],
      ink: [240, 242, 244],
      inkMuted: [222, 226, 230, 0.72],
      surface: [42, 46, 50, 0.54],
      surfaceStrong: [52, 56, 62, 0.96],
      border: [236, 240, 244, 0.18],
      outline: '#1A1D20',
      joint: 'rgba(214, 220, 226, 0.44)',
      edgeRim: 'rgba(232, 238, 244, 0.34)',
      tableBg: '#16191C',
      dust: [176, 184, 190],
      isDark: true
    },
    charcoal: {
      name: 'Charcoal Basalt',
      stops: ['#4F4C4A', '#343130', '#1E1C1B'],
      bgOuter: [34, 32, 31],
      bgInner: [54, 51, 49],
      ink: [238, 234, 230],
      inkMuted: [216, 210, 204, 0.68],
      surface: [38, 35, 34, 0.64],
      surfaceStrong: [32, 30, 29, 0.97],
      border: [238, 232, 226, 0.16],
      outline: '#0F0E0E',
      joint: 'rgba(202, 196, 190, 0.32)',
      edgeRim: 'rgba(220, 216, 210, 0.22)',
      tableBg: '#121110',
      dust: [130, 126, 122],
      isDark: true
    },
    obsidian: {
      name: 'Obsidian Night',
      stops: ['#2D292B', '#1A1719', '#0D0B0C'],
      bgOuter: [18, 16, 17],
      bgInner: [32, 28, 30],
      ink: [240, 236, 232],
      inkMuted: [222, 216, 212, 0.66],
      surface: [28, 24, 26, 0.7],
      surfaceStrong: [24, 21, 22, 0.98],
      border: [240, 234, 230, 0.15],
      outline: '#423C3F',
      joint: 'rgba(184, 176, 180, 0.26)',
      edgeRim: 'rgba(208, 202, 206, 0.18)',
      tableBg: '#080708',
      dust: [108, 104, 108],
      isDark: true
    }
  };

  const DARK_TARGET = {
    bgOuter: [16, 14, 15],
    bgInner: [28, 24, 26],
    ink: [240, 234, 228],
    inkMuted: [222, 216, 210, 0.66],
    surface: [26, 22, 24, 0.68],
    surfaceStrong: [24, 20, 22, 0.97],
    border: [240, 234, 228, 0.16]
  };

  // Mineral / Kintsugi / Lacquer crack inlays
  const INLAYS = {
    crimson: { name: 'Crimson Lacquer', wall: [152, 22, 32], bright: [216, 60, 70], core: [42, 6, 9], shadow: [86, 18, 22], glint: [255, 224, 218] },
    gold:    { name: 'Gold Kintsugi',   wall: [194, 146, 48], bright: [246, 216, 128], core: [78, 52, 12], shadow: [122, 88, 24], glint: [255, 248, 212] },
    cobalt:  { name: 'Cobalt Glaze',    wall: [38, 82, 156], bright: [108, 156, 236], core: [14, 28, 62], shadow: [28, 52, 104], glint: [218, 234, 255] },
    copper:  { name: 'Copper Bronze',   wall: [156, 86, 48], bright: [228, 148, 104], core: [56, 28, 14], shadow: [96, 52, 28], glint: [255, 228, 206] },
    ink:     { name: 'Charcoal Ink',    wall: [48, 44, 42],  bright: [92, 86, 82],   core: [14, 12, 12], shadow: [36, 32, 30], glint: [220, 216, 212] }
  };

  // Clean flat 2D mannequin silhouette paths in 0..1000 space
  const SILHOUETTES = {
    hand: {
      paths: [
        'M 388 910 L 610 910 L 618 765 C 668 728 698 665 696 588 L 704 295 C 705 245 642 245 638 295 L 626 445 L 618 168 C 617 115 546 115 545 168 L 542 415 L 528 118 C 526 62 448 62 446 118 L 444 415 L 424 176 C 420 122 348 126 350 182 L 368 475 C 344 472 325 486 306 520 L 234 446 C 194 406 142 458 182 504 L 304 656 C 324 708 352 745 382 770 Z'
      ],
      joints: [
        { type: 'line', x1: 396, y1: 765, x2: 604, y2: 765 },
        { type: 'line', x1: 368, y1: 300, x2: 416, y2: 296 },
        { type: 'line', x1: 458, y1: 245, x2: 516, y2: 245 },
        { type: 'line', x1: 556, y1: 292, x2: 606, y2: 292 },
        { type: 'line', x1: 644, y1: 372, x2: 690, y2: 376 }
      ]
    },
    leg: {
      paths: [
        'M 332 72 L 560 72 C 588 180 578 308 552 405 C 562 442 558 482 544 510 C 538 612 522 718 518 784 C 572 822 668 852 738 874 C 766 884 758 924 720 924 L 360 924 C 334 924 328 886 346 846 C 374 798 386 765 382 726 C 342 660 320 582 342 504 C 358 456 358 424 342 388 C 304 290 296 178 332 72 Z'
      ],
      joints: [
        { type: 'circle', cx: 448, cy: 466, r: 44 },
        { type: 'circle', cx: 444, cy: 796, r: 30 }
      ]
    },
    body: {
      paths: [
        'M 468 204 L 532 204 L 534 236 C 586 242 638 258 656 298 L 716 472 L 758 602 C 770 640 720 656 706 618 L 656 484 L 614 358 L 604 512 C 608 548 612 574 606 602 L 592 894 L 634 912 C 648 922 642 942 620 942 L 532 942 C 516 942 514 924 522 904 L 516 612 L 484 612 L 478 904 C 486 924 484 942 468 942 L 380 942 C 358 942 352 922 366 912 L 408 894 L 394 602 C 388 574 392 548 396 512 L 386 358 L 344 484 L 294 618 C 280 656 230 640 242 602 L 284 472 L 344 298 C 362 258 414 242 466 236 Z',
        'M 500 58 C 542 58 564 96 560 144 C 556 184 532 208 500 208 C 468 208 444 184 440 144 C 436 96 458 58 500 58 Z'
      ],
      joints: [
        { type: 'circle', cx: 394, cy: 294, r: 22 },
        { type: 'circle', cx: 606, cy: 294, r: 22 },
        { type: 'circle', cx: 314, cy: 462, r: 18 },
        { type: 'circle', cx: 686, cy: 462, r: 18 },
        { type: 'circle', cx: 452, cy: 575, r: 21 },
        { type: 'circle', cx: 548, cy: 575, r: 21 },
        { type: 'circle', cx: 444, cy: 745, r: 17 },
        { type: 'circle', cx: 556, cy: 745, r: 17 },
        { type: 'line', x1: 406, y1: 462, x2: 594, y2: 462 }
      ]
    }
  };

  // DOM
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
  const quickInlayBtn = document.getElementById('quickInlayBtn');
  const resetBtn = document.getElementById('resetBtn');
  const pausedPill = document.getElementById('pausedPill');
  const completeBadge = document.getElementById('completeBadge');
  const canvasHint = document.getElementById('canvasHint');
  const toastEl = document.getElementById('toast');

  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const settingsSheet = document.getElementById('settingsSheet');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const shapeSelect = document.getElementById('shapeSelect');
  const surfaceColorSelect = document.getElementById('surfaceColorSelect');
  const textureSelect = document.getElementById('textureSelect');
  const styleSelect = document.getElementById('styleSelect');
  const inlaySelect = document.getElementById('inlaySelect');
  const paceSelect = document.getElementById('paceSelect');
  const depthSlider = document.getElementById('depthSlider');
  const depthReadout = document.getElementById('depthReadout');
  const speedPresets = document.getElementById('speedPresets');
  const speedSlider = document.getElementById('speedSlider');
  const speedReadout = document.getElementById('speedReadout');
  const volSlider = document.getElementById('volSlider');
  const volReadout = document.getElementById('volReadout');
  const jointsToggle = document.getElementById('jointsToggle');
  const particlesToggle = document.getElementById('particlesToggle');
  const soundSheetToggle = document.getElementById('soundSheetToggle');
  const hapticToggle = document.getElementById('hapticToggle');
  const lifetimeCountEl = document.getElementById('lifetimeCount');
  const saveImgBtn = document.getElementById('saveImgBtn');
  const sheetResetBtn = document.getElementById('sheetResetBtn');

  // 4 cached depth planes for true crack fusion & locked 60 FPS
  const grainCanvas = document.createElement('canvas');
  const paperCanvas = document.createElement('canvas');
  const rimCanvas = document.createElement('canvas');
  const wallCanvas = document.createElement('canvas');
  const coreCanvas = document.createElement('canvas');
  const dustCanvas = document.createElement('canvas');

  const paperCtx = paperCanvas.getContext('2d');
  const rimCtx = rimCanvas.getContext('2d');
  const wallCtx = wallCanvas.getContext('2d');
  const coreCtx = coreCanvas.getContext('2d');
  const dustCtx = dustCanvas.getContext('2d');

  // Object Pool for dry dust/shard particles (zero GC spikes!)
  const particlePool = new Array(PARTICLE_POOL_SIZE);
  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    particlePool[i] = {
      active: false,
      x: 0, y: 0,
      vx: 0, vy: 0,
      gScale: 1, drag: 2.5,
      size: 0.004,
      angle: 0, spin: 0,
      life: 0, maxLife: 1,
      swayPhase: 0,
      color: [200, 200, 200],
      isInlay: false,
      sides: 4,
      settled: false
    };
  }
  let poolCursor = 0;
  let recentSpawns = []; // prevents identical spawn positions

  // Cached Path2D silhouettes compiled once
  const compiledPaths = {};
  if (window.Path2D) {
    Object.keys(SILHOUETTES).forEach((key) => {
      compiledPaths[key] = SILHOUETTES[key].paths.map((d) => new Path2D(d));
    });
  }

  // State
  let settings = loadSettings();
  let paused = false;
  let markCount = 0;
  let energy = 0;
  let displayDarkness = 0;
  let lastThemeKey = '';
  let lastShownCount = -1;
  let lastShownDark = -1;
  let reachedComplete = false;
  let hasInteracted = false;
  let nextId = 1;
  let shakeMag = 0;
  let dpr = 1;

  let history = [];
  let activeCracks = [];
  let pendingQueue = [];
  let motes = [];

  // Reverse closing state
  let closing = false;
  let closeElapsed = 0;
  let closingList = [];
  let closeStartEnergy = 0;

  let lastFrameTime = 0;
  let toastTimer = 0;
  let resetConfirmTimer = 0;
  let sheetResetConfirmTimer = 0;

  let pointer = {
    active: false,
    id: null,
    points: [],
    lastTime: 0,
    totalDist: 0,
    maxSpeed: 0,
    lastTickSound: 0
  };

  // Procedural ceramic / stone / chime Web Audio engine
  const audio = {
    ctx: null,
    master: null,
    comp: null,
    noise: null,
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
          this.master = this.ctx.createGain();
          this.master.gain.value = clamp(settings.volume * 0.55, 0.05, 0.62);
          this.master.connect(this.comp);
          this.comp.connect(this.ctx.destination);
          const len = Math.floor(this.ctx.sampleRate * 0.9);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
          this.noise = buf;
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch {}
    },
    setVolume(v) {
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(clamp(v * 0.55, 0.04, 0.62), this.ctx.currentTime, 0.04);
      }
    },
    crack(intensity, style, hasCross) {
      if (!settings.soundEnabled || !this.ctx || !this.noise || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const pwr = clamp(intensity + (hasCross ? 0.2 : 0), 0.35, 1.35);

        // Crisp ceramic snap / fracture burst
        const bursts = (style === 'chisel' ? 4 : style === 'hairline' ? 2 : 3) + (hasCross ? 1 : 0);
        for (let i = 0; i < bursts; i++) {
          const t0 = now + i * (0.018 + Math.random() * 0.02);
          const dur = 0.032 + Math.random() * 0.035;
          const src = this.ctx.createBufferSource();
          src.buffer = this.noise;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = (style === 'hairline' ? 2800 : style === 'chisel' ? 980 : 1850) + Math.random() * 1400;
          bp.Q.value = style === 'hairline' ? 3.5 : 2.1;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.24 * pwr, t0 + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          src.connect(bp); bp.connect(g); g.connect(this.master);
          src.start(t0, Math.random() * 0.4, dur + 0.02);
        }

        // Porcelain / stone resonant ping
        const ping = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        ping.type = 'triangle';
        const f0 = style === 'hairline' ? 2400 : style === 'chisel' ? 680 : 1320;
        ping.frequency.setValueAtTime(f0 * (0.9 + Math.random() * 0.22), now);
        ping.frequency.exponentialRampToValueAtTime(f0 * 0.56, now + 0.14);
        pg.gain.setValueAtTime(0.0001, now);
        pg.gain.linearRampToValueAtTime(0.07 * pwr, now + 0.006);
        pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        ping.connect(pg); pg.connect(this.master);
        ping.start(now); ping.stop(now + 0.18);

        // Soft stone low knock
        const knock = this.ctx.createOscillator();
        const kg = this.ctx.createGain();
        knock.type = 'sine';
        knock.frequency.setValueAtTime(style === 'chisel' ? 120 : 165, now);
        knock.frequency.exponentialRampToValueAtTime(48, now + 0.085);
        kg.gain.setValueAtTime(0.0001, now);
        kg.gain.linearRampToValueAtTime((style === 'chisel' ? 0.28 : 0.15) * pwr, now + 0.005);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        knock.connect(kg); kg.connect(this.master);
        knock.start(now); knock.stop(now + 0.11);
      } catch {}
    },
    dragTick(speed) {
      if (!settings.soundEnabled || !this.ctx || !this.noise || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = clamp(1100 + speed * 650, 900, 3200);
        bp.Q.value = 3.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.036, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        src.connect(bp); bp.connect(g); g.connect(this.master);
        src.start(now, Math.random() * 0.4, 0.045);
      } catch {}
    },
    sealClose() {
      if (!settings.soundEnabled || !this.ctx || !this.noise || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(520, now);
        bp.frequency.exponentialRampToValueAtTime(1950, now + 0.36);
        bp.frequency.exponentialRampToValueAtTime(380, now + 0.7);
        bp.Q.value = 1.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        src.connect(bp); bp.connect(g); g.connect(this.master);
        src.start(now, 0, 0.74);

        const chime = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(392, now);
        chime.frequency.exponentialRampToValueAtTime(587.3, now + 0.5);
        cg.gain.setValueAtTime(0.0001, now);
        cg.gain.linearRampToValueAtTime(0.08, now + 0.18);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
        chime.connect(cg); cg.connect(this.master);
        chime.start(now); chime.stop(now + 0.78);
      } catch {}
    },
    click() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.03);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
        osc.connect(g); g.connect(this.master);
        osc.start(now); osc.stop(now + 0.04);
      } catch {}
    },
    bell() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        [196, 392, 542].forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime([0.16, 0.06, 0.03][idx], now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2 / (idx * 0.4 + 1));
          osc.connect(g); g.connect(this.master);
          osc.start(now); osc.stop(now + 2.4);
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
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const p = JSON.parse(raw);
      return {
        shape: SHAPE_CYCLE.includes(p.shape) ? p.shape : 'slab',
        surfaceColor: SURFACE_COLORS[p.surfaceColor] ? p.surfaceColor : 'stone',
        texture: ['plaster', 'ceramic', 'washi', 'wood'].includes(p.texture) ? p.texture : 'plaster',
        brushStyle: STYLE_NAMES[p.brushStyle] ? p.brushStyle : 'fracture',
        inlay: INLAYS[p.inlay] ? p.inlay : 'crimson',
        depthScale: clamp(Number(p.depthScale) || 1, 0.55, 1.85),
        speed: clamp(Number(p.speed) || 1, 0.3, 3.5),
        darknessPace: [0, 50, 90, 160].includes(Number(p.darknessPace)) ? Number(p.darknessPace) : 90,
        volume: clamp(typeof p.volume === 'number' ? p.volume : 0.78, 0.1, 1),
        showJoints: typeof p.showJoints === 'boolean' ? p.showJoints : true,
        particlesEnabled: typeof p.particlesEnabled === 'boolean' ? p.particlesEnabled : true,
        soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
        hapticsEnabled: typeof p.hapticsEnabled === 'boolean' ? p.hapticsEnabled : true,
        lifetimeMarks: Math.max(0, Math.floor(Number(p.lifetimeMarks) || 0))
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
    const key = settings.surfaceColor + ':' + d.toFixed(3) + ':' + settings.inlay;
    if (key === lastThemeKey) return;
    lastThemeKey = key;

    const st = SURFACE_COLORS[settings.surfaceColor];
    const inlay = INLAYS[settings.inlay];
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
    const accent = mixRgb(inlay.wall, inlay.bright, d * 0.55);

    rootEl.style.setProperty('--bg-outer', rgb(bgOuter));
    rootEl.style.setProperty('--bg-inner', rgb(bgInner));
    rootEl.style.setProperty('--ink-primary', rgb(ink));
    rootEl.style.setProperty('--ink-muted', rgb(inkMuted, inkMuted[3]));
    rootEl.style.setProperty('--surface', rgb(surf, surf[3]));
    rootEl.style.setProperty('--surface-strong', rgb(surfS, surfS[3]));
    rootEl.style.setProperty('--surface-border', rgb(border, border[3]));
    rootEl.style.setProperty('--accent', rgb(accent));
    rootEl.style.setProperty('--accent-soft', rgb(accent, st.isDark ? 0.24 : lerp(0.13, 0.2, d)));
    rootEl.style.setProperty('--grain-opacity', (st.isDark ? 0.1 : lerp(0.2, 0.08, d)).toFixed(3));
    rootEl.style.setProperty('--dark-progress', d.toFixed(4));
    if (themeColorMeta) themeColorMeta.setAttribute('content', hex(bgOuter));
  }

  // Transform helpers keeping flat 2D silhouettes crisp & properly proportioned
  function getSilhouetteTransform(w, h) {
    const scale = Math.min(w, h) * 0.92 / 1000;
    const ox = (w - 1000 * scale) * 0.5;
    const oy = (h - 1000 * scale) * 0.5;
    return { scale, ox, oy };
  }

  function applySilhouetteClip(targetCtx, shape, w, h) {
    const tf = getSilhouetteTransform(w, h);
    targetCtx.translate(tf.ox, tf.oy);
    targetCtx.scale(tf.scale, tf.scale);
    const paths = compiledPaths[shape];
    if (paths && paths.length > 0) {
      if (paths.length === 1) {
        targetCtx.clip(paths[0]);
      } else {
        const merged = new Path2D();
        for (let i = 0; i < paths.length; i++) merged.addPath(paths[i]);
        targetCtx.clip(merged);
      }
    }
    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function drawSilhouetteOutline(targetCtx, shape, w, h, strokeColor, lineW, withShadow, drawJoints) {
    const paths = compiledPaths[shape];
    if (!paths) return;
    const tf = getSilhouetteTransform(w, h);

    targetCtx.save();
    targetCtx.translate(tf.ox, tf.oy);
    targetCtx.scale(tf.scale, tf.scale);

    if (withShadow) {
      targetCtx.save();
      targetCtx.shadowColor = 'rgba(0,0,0,0.48)';
      targetCtx.shadowBlur = 32 * dpr;
      targetCtx.shadowOffsetY = 12 * dpr;
      targetCtx.fillStyle = '#000';
      for (let i = 0; i < paths.length; i++) targetCtx.fill(paths[i]);
      targetCtx.restore();
    } else {
      // Optional stylized mannequin hinge guides inside the outline
      if (drawJoints && settings.showJoints) {
        const st = SURFACE_COLORS[settings.surfaceColor];
        targetCtx.strokeStyle = st.joint;
        targetCtx.lineWidth = 4.2;
        targetCtx.setLineDash([14, 10]);
        const guides = SILHOUETTES[shape].joints;
        for (let i = 0; i < guides.length; i++) {
          const g = guides[i];
          targetCtx.beginPath();
          if (g.type === 'circle') {
            targetCtx.setLineDash([]);
            targetCtx.arc(g.cx, g.cy, g.r, 0, Math.PI * 2);
          } else {
            targetCtx.setLineDash([16, 12]);
            targetCtx.moveTo(g.x1, g.y1);
            targetCtx.lineTo(g.x2, g.y2);
          }
          targetCtx.stroke();
        }
        targetCtx.setLineDash([]);
      }

      // Clean flat 2D outer outline stroke
      targetCtx.strokeStyle = strokeColor;
      targetCtx.lineWidth = lineW / tf.scale;
      targetCtx.lineJoin = 'round';
      targetCtx.lineCap = 'round';
      for (let i = 0; i < paths.length; i++) targetCtx.stroke(paths[i]);
    }
    targetCtx.restore();
  }

  // Polished procedural surface textures
  function buildGrainTile() {
    const sz = 256;
    grainCanvas.width = sz;
    grainCanvas.height = sz;
    const g = grainCanvas.getContext('2d');
    const mode = settings.texture;
    const img = g.createImageData(sz, sz);
    const buf = img.data;

    for (let i = 0; i < buf.length; i += 4) {
      const spread = mode === 'ceramic' ? 14 : mode === 'wood' ? 22 : 28;
      const v = clamp(240 + (Math.random() - 0.5) * spread, 150, 255);
      buf[i] = v;
      buf[i + 1] = clamp(v - 4, 145, 253);
      buf[i + 2] = clamp(v - 8, 140, 250);
      buf[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);

    if (mode === 'plaster') {
      for (let i = 0; i < 340; i++) {
        const x = Math.random() * sz, y = Math.random() * sz, r = 0.5 + Math.random() * 1.1;
        g.fillStyle = 'rgba(90,82,74,0.14)';
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.28)';
        g.beginPath(); g.arc(x + 0.6, y + 0.6, r * 0.65, 0, Math.PI * 2); g.fill();
      }
    } else if (mode === 'ceramic') {
      for (let i = 0; i < 160; i++) {
        g.fillStyle = i % 3 === 0 ? 'rgba(60,54,48,0.14)' : 'rgba(255,255,255,0.22)';
        g.beginPath(); g.arc(Math.random() * sz, Math.random() * sz, 0.5 + Math.random() * 0.9, 0, Math.PI * 2); g.fill();
      }
    } else if (mode === 'washi') {
      g.lineCap = 'round';
      for (let i = 0; i < 120; i++) {
        const x = Math.random() * sz, y = Math.random() * sz;
        const len = 8 + Math.random() * 24, a = Math.random() * Math.PI * 2;
        g.strokeStyle = i % 3 === 0 ? 'rgba(255,252,246,0.36)' : 'rgba(84,72,58,0.12)';
        g.lineWidth = 0.5 + Math.random() * 0.7;
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a + 0.5) * len * 0.5, y + Math.sin(a + 0.5) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
        g.stroke();
      }
    } else {
      // Fine brushed wood grain lines
      for (let y = 0; y < sz; y += 3) {
        g.strokeStyle = y % 6 === 0 ? 'rgba(92,70,48,0.1)' : 'rgba(255,248,236,0.08)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(sz * 0.33, y + Math.sin(y * 0.08) * 3, sz * 0.66, y - Math.sin(y * 0.08) * 3, sz, y);
        g.stroke();
      }
    }
    paperGrainEl.style.backgroundImage = 'url(' + grainCanvas.toDataURL('image/png') + ')';
  }

  function rebuildPaperCache() {
    if (paperCanvas.width === 0 || paperCanvas.height === 0) return;
    const w = paperCanvas.width, h = paperCanvas.height;
    const st = SURFACE_COLORS[settings.surfaceColor];

    const grad = paperCtx.createRadialGradient(w * 0.36, h * 0.28, w * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.88);
    grad.addColorStop(0, st.stops[0]);
    grad.addColorStop(0.55, st.stops[1]);
    grad.addColorStop(1, st.stops[2]);
    paperCtx.fillStyle = grad;
    paperCtx.fillRect(0, 0, w, h);

    // Subtle soft studio lighting clouds
    for (let i = 0; i < 8; i++) {
      const cx = Math.random() * w, cy = Math.random() * h;
      const r = Math.min(w, h) * (0.16 + Math.random() * 0.3);
      const rg = paperCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      paperCtx.fillStyle = rg;
      paperCtx.fillRect(0, 0, w, h);
    }

    const pat = paperCtx.createPattern(grainCanvas, 'repeat');
    if (pat) {
      paperCtx.save();
      paperCtx.globalAlpha = st.isDark ? 0.24 : 0.42;
      paperCtx.globalCompositeOperation = 'multiply';
      paperCtx.fillStyle = pat;
      paperCtx.fillRect(0, 0, w, h);
      paperCtx.restore();
    }

    const edge = paperCtx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, st.isDark ? 'rgba(0,0,0,0.4)' : 'rgba(28,24,20,0.16)');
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
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const pw = Math.round(rect.width * dpr);
    const ph = Math.round(rect.height * dpr);
    if (canvas.width === pw && canvas.height === ph) return;

    [canvas, paperCanvas, rimCanvas, wallCanvas, coreCanvas, dustCanvas].forEach((c) => {
      c.width = pw; c.height = ph;
    });

    for (let i = 0; i < history.length; i++) history[i]._geom = null;
    rebuildPaperCache();
    rebuildAllPlanes();
  }

  // Smooth normals without flipping or edge distortion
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
        let nx = -ty / ln, ny = tx / ln;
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
    if (t >= 0.05 && t <= 0.95 && u >= 0.05 && u <= 0.95) {
      return { x: a.x + t * rX, y: a.y + t * rY, t };
    }
    return null;
  }

  // Fast bbox-filtered intersection detection for seamless continuous crack networks
  function findCrossings(pts, myWidth, bbox) {
    const hits = [];
    const start = Math.max(0, history.length - 28);
    for (let sIdx = start; sIdx < history.length; sIdx++) {
      const other = history[sIdx];
      const ob = other.bbox;
      if (bbox.maxX < ob.minX || bbox.minX > ob.maxX || bbox.maxY < ob.minY || bbox.minY > ob.maxY) continue;
      const oPts = other.points;
      let hitFound = false;
      for (let i = 0; i < pts.length - 2 && !hitFound; i += 2) {
        const i2 = Math.min(pts.length - 1, i + 2);
        for (let j = 0; j < oPts.length - 2; j += 2) {
          const j2 = Math.min(oPts.length - 1, j + 2);
          const hit = segIntersect(pts[i], pts[i2], oPts[j], oPts[j2]);
          if (hit) {
            const angA = Math.atan2(pts[i2].y - pts[i].y, pts[i2].x - pts[i].x);
            const angB = Math.atan2(oPts[j2].y - oPts[j].y, oPts[j2].x - oPts[j].x);
            hits.push({
              x: hit.x, y: hit.y,
              t: (i + hit.t * (i2 - i)) / (pts.length - 1),
              r: Math.max(myWidth, other.baseW) * 0.95,
              angA, angB
            });
            hitFound = true;
            break;
          }
        }
      }
      if (hits.length >= 6) break;
    }
    return hits;
  }

  // Non-overlapping Object-Pooled Particle Spawner (prevents duplicate spawn positions!)
  function acquireUniquePos(bx, by) {
    let x = bx, y = by;
    const minDist = 0.015;
    for (let attempt = 0; attempt < 6; attempt++) {
      let clash = false;
      for (let i = recentSpawns.length - 1; i >= 0; i--) {
        if (Math.hypot(x - recentSpawns[i].x, y - recentSpawns[i].y) < minDist) {
          clash = true;
          break;
        }
      }
      if (!clash) break;
      const ang = attempt * 2.39996 + Math.random() * 0.8;
      const rad = minDist * (1.1 + attempt * 0.55);
      x = bx + Math.cos(ang) * rad;
      y = by + Math.sin(ang) * rad;
    }
    recentSpawns.push({ x, y });
    if (recentSpawns.length > 26) recentSpawns.shift();
    return { x, y };
  }

  function spawnParticle(bx, by, dirX, dirY, speedScale, isInlay) {
    if (!settings.particlesEnabled) return;
    const p = particlePool[poolCursor];
    poolCursor = (poolCursor + 1) % PARTICLE_POOL_SIZE;

    const pos = acquireUniquePos(bx, by);
    const spreadAng = Math.atan2(dirY, dirX) + (Math.random() - 0.5) * 1.9;
    const spd = (0.045 + Math.random() * 0.19) * speedScale;
    const surf = SURFACE_COLORS[settings.surfaceColor];
    const inlay = INLAYS[settings.inlay];

    p.active = true;
    p.x = pos.x;
    p.y = pos.y;
    p.vx = Math.cos(spreadAng) * spd;
    p.vy = Math.sin(spreadAng) * spd - (0.025 + Math.random() * 0.06);
    // Natural movement variety: fine dust drifts lightly, chips fall briskly
    p.gScale = 0.35 + Math.random() * 1.25;
    p.drag = 1.6 + Math.random() * 2.6;
    p.size = (0.0022 + Math.random() * 0.0048) * Math.sqrt(settings.depthScale);
    p.angle = Math.random() * Math.PI * 2;
    p.spin = (Math.random() - 0.5) * 9.5;
    p.life = 0;
    p.maxLife = 0.55 + Math.random() * 0.85;
    p.swayPhase = Math.random() * Math.PI * 2;
    p.isInlay = isInlay;
    p.color = isInlay ? inlay.bright : surf.dust;
    p.sides = 3 + Math.floor(Math.random() * 3);
    p.settled = false;
  }

  function spawnCrackBurst(crack, style, speedFactor) {
    if (!settings.particlesEnabled) return;
    const pts = crack.points;
    const n = pts.length;
    const count = style === 'chisel' ? 14 : style === 'hairline' ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const idx = 2 + Math.floor((i / count) * Math.max(1, n - 4) + (Math.random() - 0.5) * 2);
      const safeI = clamp(idx, 1, n - 2);
      const tx = pts[safeI + 1].x - pts[safeI - 1].x;
      const ty = pts[safeI + 1].y - pts[safeI - 1].y;
      const side = Math.random() < 0.5 ? -1 : 1;
      const dx = tx * 0.45 + (-ty) * side;
      const dy = ty * 0.45 + tx * side;
      spawnParticle(pts[safeI].x, pts[safeI].y, dx, dy, clamp(0.7 + speedFactor * 0.4, 0.7, 1.5), i % 3 === 0);
    }
    for (let c = 0; c < crack.crossings.length; c++) {
      const cr = crack.crossings[c];
      for (let k = 0; k < 4; k++) {
        spawnParticle(cr.x, cr.y, Math.random() - 0.5, Math.random() - 0.5, 1.25, k % 2 === 0);
      }
    }
  }

  function ensureFullGeom(crack, w, h) {
    if (crack._geom && crack._gw === w && crack._gh === h) return crack._geom;
    const minDim = Math.min(w, h);
    const pxPts = crack.points.map((pt) => ({ x: pt.x * w, y: pt.y * h }));
    const normals = computeSmoothNormals(pxPts);
    crack._gw = w;
    crack._gh = h;
    crack._geom = { pxPts, normals, minDim };
    return crack._geom;
  }

  function sliceGeom(crack, progress, openP, w, h) {
    const full = ensureFullGeom(crack, w, h);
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
      wts.push(crack.widths[i]);
      rag.push(crack.ragged[i]);
    }
    if (fullCount < total - 1 && frac > 0.001) {
      pxPts.push({ x: lerp(src[fullCount].x, src[fullCount + 1].x, frac), y: lerp(src[fullCount].y, src[fullCount + 1].y, frac) });
      normals.push(full.normals[fullCount]);
      wts.push(lerp(crack.widths[fullCount], crack.widths[fullCount + 1], frac));
      rag.push(lerp(crack.ragged[fullCount], crack.ragged[fullCount + 1], frac));
    }
    if (pxPts.length < 2) return null;

    const partFactor = 0.24 + 0.76 * easeOutCubic(clamp(openP, 0, 1));
    const maxHW = crack.baseW * full.minDim * 0.5 * partFactor;
    return { p, eased, count: pxPts.length, pxPts, normals, wts, rag, maxHW, minDim: full.minDim };
  }

  function traceCrack(targetCtx, geom, scale, offX, offY) {
    const { count, pxPts, normals, wts, rag, maxHW, p } = geom;
    targetCtx.beginPath();
    for (let i = 0; i < count; i++) {
      const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.62) : 1;
      const hw = maxHW * wts[i] * scale * tip * (1 + rag[i]);
      const x = pxPts[i].x + normals[i].x * hw + offX;
      const y = pxPts[i].y + normals[i].y * hw + offY;
      if (i === 0) targetCtx.moveTo(x, y); else targetCtx.lineTo(x, y);
    }
    for (let i = count - 1; i >= 0; i--) {
      const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.62) : 1;
      const hw = maxHW * wts[i] * scale * tip * (1 - rag[i]);
      targetCtx.lineTo(pxPts[i].x - normals[i].x * hw + offX, pxPts[i].y - normals[i].y * hw + offY);
    }
    targetCtx.closePath();
  }

  function drawJunction(targetCtx, cr, fillStyle, alpha, scale, w, h, minDim) {
    const cx = cr.x * w, cy = cr.y * h;
    const r = cr.r * minDim * scale;
    targetCtx.save();
    targetCtx.globalAlpha = alpha;
    targetCtx.fillStyle = fillStyle;
    targetCtx.translate(cx, cy);
    targetCtx.rotate((cr.angA + cr.angB) * 0.5);
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, r * 0.98, r * 0.66, 0, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  // Plane 1: Outer chamfer shadow + subtle raised highlight (erased inside merged openings!)
  function drawRimPass(targetCtx, crack, geom, maskOpening) {
    const inlay = INLAYS[crack.inlay] || INLAYS.crimson;
    const surf = SURFACE_COLORS[settings.surfaceColor];
    const { count, pxPts, normals, wts, maxHW } = geom;

    targetCtx.save();
    targetCtx.globalAlpha = 0.2;
    targetCtx.fillStyle = rgb(inlay.shadow);
    traceCrack(targetCtx, geom, 1.72, 0, 0);
    targetCtx.fill();

    // Subtle crisp edge bevel highlight
    targetCtx.strokeStyle = surf.edgeRim;
    targetCtx.lineWidth = Math.max(1 * dpr, maxHW * 0.22);
    targetCtx.lineCap = 'round';
    targetCtx.globalAlpha = (1 - displayDarkness / 150) * 0.72;
    targetCtx.beginPath();
    for (let i = 1; i < count - 1; i++) {
      const hw = maxHW * wts[i] * 1.14;
      const x = pxPts[i].x + normals[i].x * hw + 0.6 * dpr;
      const y = pxPts[i].y + normals[i].y * hw + 0.9 * dpr;
      if (i === 1) targetCtx.moveTo(x, y); else targetCtx.lineTo(x, y);
    }
    targetCtx.stroke();

    // Carve out intersecting interior pixels so rims NEVER cut across merged cracks!
    if (maskOpening) {
      targetCtx.globalCompositeOperation = 'destination-out';
      targetCtx.globalAlpha = 1;
      traceCrack(targetCtx, geom, 0.96, 0, 0);
      targetCtx.fill();
      for (let c = 0; c < crack.crossings.length; c++) {
        const cr = crack.crossings[c];
        drawJunction(targetCtx, cr, '#000', 1, 0.86, targetCtx.canvas.width, targetCtx.canvas.height, geom.minDim);
      }
    }
    targetCtx.restore();
  }

  // Plane 2: Unified inlay wall + widened junction blend
  function drawWallPass(targetCtx, crack, geom, w, h) {
    const inlay = INLAYS[crack.inlay] || INLAYS.crimson;
    const { minDim, eased } = geom;

    targetCtx.save();
    targetCtx.globalAlpha = 0.96;
    targetCtx.fillStyle = rgb(inlay.wall);
    traceCrack(targetCtx, geom, 0.96, 0, 0);
    targetCtx.fill();

    // Inner luminous highlight ridge along one side of the groove
    targetCtx.globalAlpha = 0.48;
    targetCtx.fillStyle = rgb(inlay.bright);
    traceCrack(targetCtx, geom, 0.72, -0.45 * dpr, -0.45 * dpr);
    targetCtx.fill();

    for (let c = 0; c < crack.crossings.length; c++) {
      const cr = crack.crossings[c];
      if (eased < cr.t) continue;
      const rev = clamp((eased - cr.t) * 5, 0, 1);
      drawJunction(targetCtx, cr, rgb(inlay.wall), 0.96 * rev, 0.86 * rev, w, h, minDim);
    }
    targetCtx.restore();
  }

  // Plane 3: Unified deep central fissure seam (fuses crossing cracks into ONE continuous pattern!)
  function drawCorePass(targetCtx, crack, geom, w, h) {
    const inlay = INLAYS[crack.inlay] || INLAYS.crimson;
    const { count, pxPts, maxHW, minDim, p, eased, normals, wts } = geom;

    targetCtx.save();
    targetCtx.globalAlpha = 0.94;
    targetCtx.fillStyle = rgb(inlay.core);
    traceCrack(targetCtx, geom, 0.36, 0, 0);
    targetCtx.fill();

    // Crisp hairline fracture seam running cleanly through the center
    targetCtx.strokeStyle = rgb(inlay.core, 0.96);
    targetCtx.lineWidth = Math.max(0.75 * dpr, maxHW * 0.09);
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    for (let i = 0; i < count; i++) {
      if (i === 0) targetCtx.moveTo(pxPts[i].x, pxPts[i].y);
      else targetCtx.lineTo(pxPts[i].x, pxPts[i].y);
    }
    targetCtx.stroke();

    for (let c = 0; c < crack.crossings.length; c++) {
      const cr = crack.crossings[c];
      if (eased < cr.t) continue;
      const rev = clamp((eased - cr.t) * 5, 0, 1);
      drawJunction(targetCtx, cr, rgb(inlay.core), 0.94 * rev, 0.54 * rev, w, h, minDim);
    }

    // Subtle specular sheen along metallic/lacquer inlay edge
    if (count > 4) {
      targetCtx.strokeStyle = rgb(inlay.glint, crack.inlay === 'gold' ? 0.62 : 0.38);
      targetCtx.lineWidth = Math.max(0.65 * dpr, maxHW * 0.12);
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      const sI = Math.floor(count * 0.14);
      const eI = Math.max(sI + 1, Math.floor(count * 0.84));
      for (let i = sI; i <= eI; i++) {
        const hw = maxHW * wts[i] * 0.6;
        const x = pxPts[i].x + normals[i].x * hw;
        const y = pxPts[i].y + normals[i].y * hw;
        if (i === sI) targetCtx.moveTo(x, y); else targetCtx.lineTo(x, y);
      }
      targetCtx.stroke();
    }

    // Crisp etching spark at live moving tip
    if (p < 0.88 && count >= 3 && !closing) {
      const tip = pxPts[count - 1];
      const glowR = Math.max(7 * dpr, maxHW * 1.75);
      const g = targetCtx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, glowR);
      g.addColorStop(0, rgb(inlay.glint, 0.92));
      g.addColorStop(0.35, rgb(inlay.bright, 0.42));
      g.addColorStop(1, rgb(inlay.wall, 0));
      targetCtx.globalAlpha = 1 - p * 0.6;
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.arc(tip.x, tip.y, glowR, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();
  }

  function bakeCrack(crack) {
    const w = rimCanvas.width, h = rimCanvas.height;
    const geom = sliceGeom(crack, 1, 1, w, h);
    if (!geom) return;
    drawRimPass(rimCtx, crack, geom, true);
    drawWallPass(wallCtx, crack, geom, w, h);
    drawCorePass(coreCtx, crack, geom, w, h);
    // Crisp micro chips settled around crack edges
    if (crack.chips && crack.chips.length > 0) {
      const minDim = Math.min(w, h);
      const inlay = INLAYS[crack.inlay] || INLAYS.crimson;
      for (let i = 0; i < crack.chips.length; i++) {
        const ch = crack.chips[i];
        dustCtx.save();
        dustCtx.translate(ch.x * w, ch.y * h);
        dustCtx.rotate(ch.angle);
        dustCtx.fillStyle = rgb(ch.isInlay ? inlay.wall : SURFACE_COLORS[settings.surfaceColor].dust, 0.72);
        const r = ch.r * minDim;
        dustCtx.beginPath();
        for (let v = 0; v < 4; v++) {
          const a = (v / 4) * Math.PI * 2 + (v % 2) * 0.35;
          const rv = r * (v % 2 === 0 ? 1.2 : 0.68);
          if (v === 0) dustCtx.moveTo(Math.cos(a) * rv, Math.sin(a) * rv);
          else dustCtx.lineTo(Math.cos(a) * rv, Math.sin(a) * rv);
        }
        dustCtx.closePath();
        dustCtx.fill();
        dustCtx.restore();
      }
    }
    crack.baked = true;
  }

  function clearPlanes() {
    const w = rimCanvas.width, h = rimCanvas.height;
    rimCtx.clearRect(0, 0, w, h);
    wallCtx.clearRect(0, 0, w, h);
    coreCtx.clearRect(0, 0, w, h);
    dustCtx.clearRect(0, 0, w, h);
  }

  function rebuildAllPlanes() {
    if (rimCanvas.width === 0 || rimCanvas.height === 0) return;
    clearPlanes();
    for (let i = 0; i < history.length; i++) {
      if (history[i].baked) bakeCrack(history[i]);
    }
  }

  function buildCrackData(normPoints, style, speedFactor) {
    const n = normPoints.length;
    const widthScale = settings.depthScale;
    const bias = 0.28 + Math.random() * 0.18;
    const taperExp = style === 'hairline' ? 1.55 : style === 'chisel' ? 1.04 : 1.24;
    const wobFreq = 12 + Math.random() * 14;
    const wobPhase = Math.random() * Math.PI * 2;

    const widths = [];
    const ragged = [];
    let lenSum = 0;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      if (i > 0) lenSum += Math.hypot(normPoints[i].x - normPoints[i - 1].x, normPoints[i].y - normPoints[i - 1].y);
      const s = clamp(t < bias ? t / bias : (1 - t) / (1 - bias), 0, 1);
      const env = Math.sin(t * Math.PI);
      widths.push(Math.max(0.018, Math.pow(Math.sin((s * Math.PI) / 2), taperExp) * (1 + Math.sin(t * wobFreq + wobPhase) * 0.12 * env)));
      ragged.push((Math.random() - 0.5) * 0.3 * env);
    }

    let baseW = 0.022 + Math.random() * 0.008;
    if (style === 'hairline') baseW = 0.009 + Math.random() * 0.003;
    else if (style === 'chisel') baseW = 0.036 + Math.random() * 0.014;
    else if (style === 'triple') baseW = 0.015 + Math.random() * 0.006;
    baseW *= widthScale * clamp(1.16 - speedFactor * 0.22, 0.78, 1.3);

    const bbox = calcBBox(normPoints, baseW * 1.6);
    const crossings = findCrossings(normPoints, baseW, bbox);

    // Non-overlapping subtle surface chip decals around the fissure
    const chips = [];
    const chipCount = style === 'chisel' ? 8 : style === 'hairline' ? 2 : 5;
    for (let i = 0; i < chipCount; i++) {
      const idx = 2 + Math.floor(Math.random() * Math.max(1, n - 4));
      const p = normPoints[idx];
      const side = Math.random() < 0.5 ? -1 : 1;
      const off = (0.012 + Math.random() * 0.034) * widthScale;
      const ang = Math.random() * Math.PI * 2;
      const pos = acquireUniquePos(p.x + Math.cos(ang) * off, p.y + Math.sin(ang) * off * side);
      chips.push({
        x: pos.x, y: pos.y,
        r: (0.002 + Math.random() * 0.0038) * Math.sqrt(widthScale),
        angle: Math.random() * Math.PI * 2,
        isInlay: i % 3 === 0
      });
    }

    const baseDur = style === 'chisel' ? 0.16 : style === 'hairline' ? 0.095 : 0.125;
    return {
      id: nextId++,
      points: normPoints,
      widths, ragged, baseW, bbox, crossings, chips,
      inlay: settings.inlay,
      style,
      progress: 0,
      openProgress: 0,
      duration: clamp(baseDur / settings.speed, 0.055, 0.42),
      energy: clamp((lenSum * 1.4 + baseW * 12) * (style === 'chisel' ? 1.25 : 1), 0.55, 2.0),
      baked: false,
      _geom: null, _gw: 0, _gh: 0
    };
  }

  function commitCrack(crack, speedFactor, playSound) {
    while (activeCracks.length >= MAX_ACTIVE_CRACKS) {
      bakeCrack(activeCracks.shift());
    }
    activeCracks.push(crack);
    history.push(crack);
    if (history.length > MAX_HISTORY) history.shift();

    markCount += 1;
    energy += crack.energy;
    settings.lifetimeMarks += 1;
    saveSettings();

    if (!hasInteracted) {
      hasInteracted = true;
      canvasHint.classList.add('is-hidden');
    }
    undoBtn.disabled = history.length === 0;
    spawnCrackBurst(crack, crack.style, speedFactor);
    if (playSound) audio.crack(clamp(crack.energy * 0.72, 0.45, 1.25), crack.style, crack.crossings.length > 0);

    if (settings.darknessPace > 0 && !reachedComplete && getTargetDarkness() >= 100) {
      reachedComplete = true;
      completeBadge.classList.add('is-visible');
      audio.bell();
      haptic([20, 42, 24]);
      showToast('Total darkness reached');
    }
  }

  function spawnStroke(normPoints, speedFactor, isTap) {
    const style = settings.brushStyle;
    if (style === 'triple') {
      const p0 = normPoints[0], pLast = normPoints[normPoints.length - 1];
      const tx = pLast.x - p0.x, ty = pLast.y - p0.y;
      const ln = Math.hypot(tx, ty) || 1;
      const nx = -ty / ln, ny = tx / ln;
      const gap = 0.046 * Math.sqrt(settings.depthScale);
      [-1, 0, 1].forEach((offset, idx) => {
        const shifted = normPoints.map((pt) => ({ x: pt.x + nx * offset * gap, y: pt.y + ny * offset * gap }));
        const go = () => commitCrack(buildCrackData(shifted, 'triple', speedFactor), speedFactor, idx === 0);
        if (idx === 0) go(); else pendingQueue.push({ delay: idx * 0.036, fn: go });
      });
      shakeMag = Math.max(shakeMag, 2.8);
      haptic([10, 18, 12]);
      return;
    }
    const crack = buildCrackData(normPoints, style, speedFactor);
    if (!isTap) crack.duration = Math.min(crack.duration, 0.095);
    commitCrack(crack, speedFactor, true);
    if (style === 'chisel') shakeMag = Math.max(shakeMag, 3.8);
    else if (crack.crossings.length > 0) shakeMag = Math.max(shakeMag, 2.0);
    haptic(style === 'chisel' ? [16, 14, 10] : 10);
  }

  function makeTapLine(origin) {
    const c = origin || { x: 0.5, y: 0.5 };
    const ang = (Math.random() < 0.5 ? -1 : 1) * (Math.PI * (0.14 + Math.random() * 0.3));
    const len = 0.28 + Math.random() * 0.32;
    const dx = Math.cos(ang) * len * 0.5, dy = Math.sin(ang) * len * 0.5;
    const curve = (Math.random() - 0.5) * len * 0.16;
    const p0 = { x: c.x - dx, y: c.y - dy };
    const p1 = { x: c.x - Math.sin(ang) * curve, y: c.y + Math.cos(ang) * curve };
    const p2 = { x: c.x + dx, y: c.y + dy };
    const pts = [];
    for (let i = 0; i < 22; i++) {
      const t = i / 21, mt = 1 - t;
      pts.push({ x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x, y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y });
    }
    return pts;
  }

  function getTargetDarkness() {
    if (settings.darknessPace <= 0) return 0;
    return clamp((energy / settings.darknessPace) * 100, 0, 100);
  }

  function renderParticles(w, h) {
    const minDim = Math.min(w, h);
    ctx.save();
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = particlePool[i];
      if (!p.active) continue;
      const alpha = clamp(1 - p.life / p.maxLife, 0, 1);
      const r = p.size * minDim * (0.55 + alpha * 0.65);
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      ctx.rotate(p.angle);
      ctx.globalAlpha = alpha * (p.isInlay ? 0.92 : 0.72);
      ctx.fillStyle = rgb(p.color);
      ctx.beginPath();
      for (let v = 0; v < p.sides; v++) {
        const a = (v / p.sides) * Math.PI * 2;
        const rv = r * (v % 2 === 0 ? 1.2 : 0.68);
        if (v === 0) ctx.moveTo(Math.cos(a) * rv, Math.sin(a) * rv);
        else ctx.lineTo(Math.cos(a) * rv, Math.sin(a) * rv);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function renderComposite(dt) {
    if (canvas.width === 0 || canvas.height === 0) return;
    const w = canvas.width, h = canvas.height;
    const dark01 = displayDarkness / 100;
    const st = SURFACE_COLORS[settings.surfaceColor];
    const isMannequin = settings.shape !== 'slab';

    const rx = shakeMag > 0.05 ? (Math.random() - 0.5) * shakeMag * dpr : 0;
    const ry = shakeMag > 0.05 ? (Math.random() - 0.5) * shakeMag * dpr : 0;
    shakeMag *= Math.exp(-dt * 24);
    if (shakeMag < 0.05) shakeMag = 0;

    // Clean minimalist studio backdrop behind flat 2D mannequins
    if (isMannequin) {
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.06, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bg.addColorStop(0, st.tableBg);
      bg.addColorStop(1, '#0F0E0E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(rx, ry);
      drawSilhouetteOutline(ctx, settings.shape, w, h, st.outline, 0, true, false);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(rx, ry);

    if (isMannequin) {
      applySilhouetteClip(ctx, settings.shape, w, h);
    }

    // 1. Tactile surface
    ctx.drawImage(paperCanvas, 0, 0);

    // 2. Gradual darkness overlay
    if (dark01 > 0.002) {
      const wash = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.06, w * 0.5, h * 0.5, Math.max(w, h) * 0.88);
      wash.addColorStop(0, 'rgba(28,22,22,' + (dark01 * 0.84).toFixed(3) + ')');
      wash.addColorStop(1, 'rgba(10,8,9,' + (dark01 * 0.94).toFixed(3) + ')');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    }

    // 3. Soft floating ambient motes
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
      ctx.fillStyle = dark01 > 0.5 || st.isDark ? '#E4DDD6' : '#7C746C';
      ctx.beginPath(); ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (closing) {
      // Smooth reverse closing animation: every crack retreats from its endpoint back to its start!
      const t = clamp(closeElapsed / CLOSE_DURATION, 0, 1);
      const fadeBase = Math.max(0, 1 - easeInOutCubic(t * 1.15));
      ctx.save();
      ctx.globalAlpha = fadeBase;
      if (history.length > MAX_CLOSING_CRACKS) {
        ctx.drawImage(rimCanvas, 0, 0);
        ctx.drawImage(wallCanvas, 0, 0);
        ctx.drawImage(coreCanvas, 0, 0);
      }
      ctx.drawImage(dustCanvas, 0, 0);
      ctx.restore();

      const revList = [];
      for (let i = 0; i < closingList.length; i++) {
        const c = closingList[i];
        const stagger = (i / Math.max(1, closingList.length)) * 0.22;
        const localT = clamp((t - stagger) / (1 - 0.22), 0, 1);
        const revP = 1 - easeInOutCubic(localT);
        if (revP <= 0.015) continue;
        revList.push({ s: c, g: sliceGeom(c, revP, Math.min(1, revP * 1.18), w, h) });
      }
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawRimPass(ctx, revList[i].s, revList[i].g, false);
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawWallPass(ctx, revList[i].s, revList[i].g, w, h);
      for (let i = 0; i < revList.length; i++) if (revList[i].g) drawCorePass(ctx, revList[i].s, revList[i].g, w, h);
    } else {
      // 4. Unified cached planes (all rims -> all walls -> all deep cores -> settled dust)
      ctx.drawImage(rimCanvas, 0, 0);
      ctx.drawImage(wallCanvas, 0, 0);
      ctx.drawImage(coreCanvas, 0, 0);
      ctx.drawImage(dustCanvas, 0, 0);

      // 5. Active animating cracks merged cleanly in 3 depth passes
      if (activeCracks.length > 0) {
        const geoms = [];
        for (let i = 0; i < activeCracks.length; i++) {
          const s = activeCracks[i];
          geoms.push({ s, g: sliceGeom(s, s.progress, s.openProgress, w, h) });
        }
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawRimPass(ctx, geoms[i].s, geoms[i].g, false);
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawWallPass(ctx, geoms[i].s, geoms[i].g, w, h);
        for (let i = 0; i < geoms.length; i++) if (geoms[i].g) drawCorePass(ctx, geoms[i].s, geoms[i].g, w, h);
      }
    }

    // 6. Live razor preview hairline
    if (pointer.active && pointer.points.length >= 2) {
      const inlay = INLAYS[settings.inlay];
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = rgb(inlay.bright, 0.78);
      ctx.lineWidth = Math.max(1.4 * dpr, (settings.brushStyle === 'chisel' ? 5 : 2.6) * dpr * settings.depthScale);
      ctx.beginPath();
      ctx.moveTo(pointer.points[0].x * w, pointer.points[0].y * h);
      for (let i = 1; i < pointer.points.length; i++) ctx.lineTo(pointer.points[i].x * w, pointer.points[i].y * h);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Flat 2D mannequin outline & optional hinge guides cleanly inside clip frame
    if (isMannequin) {
      ctx.restore();
      ctx.save();
      ctx.translate(rx, ry);
      drawSilhouetteOutline(ctx, settings.shape, w, h, st.outline, 2.8 * dpr, false, true);
      ctx.restore();
    } else {
      ctx.restore();
    }

    // 8. Pooled flying dust/shard particles rendered crisp on top
    renderParticles(w, h);
  }

  function updateStatsDOM() {
    if (markCount !== lastShownCount) {
      lastShownCount = markCount;
      slashCountEl.textContent = markCount.toLocaleString();
    }
    const rDark = Math.round(displayDarkness);
    if (rDark !== lastShownDark) {
      lastShownDark = rDark;
      darknessValueEl.innerHTML = rDark + '<small>%</small>';
    }
    lifetimeCountEl.textContent = settings.lifetimeMarks.toLocaleString();
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (closing) {
      if (!paused) {
        closeElapsed += dt * clamp(0.78 + settings.speed * 0.25, 0.72, 1.45);
        const t = clamp(closeElapsed / CLOSE_DURATION, 0, 1);
        energy = closeStartEnergy * (1 - easeInOutCubic(t));
        if (closeElapsed >= CLOSE_DURATION) {
          closing = false;
          closeElapsed = 0;
          closingList = [];
          history = [];
          activeCracks = [];
          pendingQueue = [];
          recentSpawns = [];
          markCount = 0;
          energy = 0;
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

      for (let i = activeCracks.length - 1; i >= 0; i--) {
        const s = activeCracks[i];
        if (!paused || s.progress < 1) {
          if (s.progress < 1) {
            s.progress = Math.min(1, s.progress + dt / s.duration);
          } else {
            s.openProgress = Math.min(1, s.openProgress + dt * 4.5 * settings.speed);
            if (s.openProgress >= 1) {
              bakeCrack(s);
              activeCracks.splice(i, 1);
            }
          }
        }
      }
    }

    // Update Object-Pooled Particles (natural drag, flutter, spin, gravity)
    if (!paused) {
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const p = particlePool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        const dragFac = Math.exp(-p.drag * dt);
        p.vx *= dragFac;
        p.vy = (p.vy + 0.34 * p.gScale * dt) * dragFac;
        p.swayPhase += dt * 5.2;
        p.x += (p.vx + Math.sin(p.swayPhase) * 0.008) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt * dragFac;
      }
    }

    const targetDark = getTargetDarkness();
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

  function undoLast() {
    if (closing || history.length === 0) return;
    const removed = history.pop();
    activeCracks = activeCracks.filter((s) => s.id !== removed.id);
    markCount = Math.max(0, markCount - 1);
    energy = Math.max(0, energy - removed.energy);
    reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100;
    completeBadge.classList.toggle('is-visible', reachedComplete);
    undoBtn.disabled = history.length === 0;
    rebuildAllPlanes();
    audio.click();
    haptic(8);
  }

  function cleanSurface() {
    if (closing) return;
    if (markCount === 0 && activeCracks.length === 0) {
      audio.click();
      showToast('Surface is already clean');
      return;
    }
    pendingQueue = [];
    closing = true;
    closeElapsed = 0;
    closeStartEnergy = energy;
    closingList = history.slice(-MAX_CLOSING_CRACKS);
    activeCracks = [];
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) particlePool[i].active = false;
    audio.sealClose();
    haptic([10, 22, 10]);
  }

  function resetExperience() {
    settings = { ...DEFAULT_SETTINGS, lifetimeMarks: 0 };
    saveSettings();
    paused = false;
    closing = false;
    closeElapsed = 0;
    closingList = [];
    hasInteracted = false;
    history = [];
    activeCracks = [];
    pendingQueue = [];
    recentSpawns = [];
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) particlePool[i].active = false;
    markCount = 0;
    energy = 0;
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
    audio.bell();
    haptic([12, 26, 12]);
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
    brandSubEl.textContent = SHAPE_NAMES[settings.shape] + ' · ' + STYLE_NAMES[settings.brushStyle];
    quickShapeBtn.textContent = SHAPE_NAMES[settings.shape];
    quickInlayBtn.textContent = INLAYS[settings.inlay].name;
    canvasSealEl.style.opacity = settings.shape === 'slab' ? '0.16' : '0';
    depthSlider.value = String(settings.depthScale);
    depthReadout.textContent = settings.depthScale.toFixed(2) + '×';
    speedSlider.value = String(settings.speed);
    speedReadout.textContent = settings.speed.toFixed(2) + '×';
    volSlider.value = String(settings.volume);
    volReadout.textContent = Math.round(settings.volume * 100) + '%';

    speedPresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', Math.abs(Number(b.dataset.speed) - settings.speed) < 0.04));

    syncCustomSelect(shapeSelect, settings.shape);
    syncCustomSelect(surfaceColorSelect, settings.surfaceColor);
    syncCustomSelect(textureSelect, settings.texture);
    syncCustomSelect(styleSelect, settings.brushStyle);
    syncCustomSelect(inlaySelect, settings.inlay);
    syncCustomSelect(paceSelect, String(settings.darknessPace));

    jointsToggle.setAttribute('aria-checked', String(settings.showJoints));
    particlesToggle.setAttribute('aria-checked', String(settings.particlesEnabled));
    soundToggleBtn.setAttribute('aria-pressed', String(settings.soundEnabled));
    soundSheetToggle.setAttribute('aria-checked', String(settings.soundEnabled));
    hapticToggle.setAttribute('aria-checked', String(settings.hapticsEnabled));
  }

  function closeAllSelects(except) {
    [shapeSelect, surfaceColorSelect, textureSelect, styleSelect, inlaySelect, paceSelect].forEach((sel) => {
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
      pointer.totalDist = 0; pointer.maxSpeed = 0; pointer.lastTickSound = 0;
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
      if (pointer.points.length > 70) pointer.points.shift();
      if (now - pointer.lastTickSound > 70) { pointer.lastTickSound = now; audio.dragTick(spd); }
    });

    const endPtr = (e) => {
      if (!pointer.active || (e.pointerId !== undefined && e.pointerId !== pointer.id)) return;
      const pts = pointer.points.slice();
      const dist = pointer.totalDist, maxSpd = pointer.maxSpeed;
      pointer.active = false; pointer.id = null; pointer.points = [];
      if (closing) return;
      if (dist < 0.055) spawnStroke(makeTapLine(pts[0] || { x: 0.5, y: 0.5 }), 0.9, true);
      else spawnStroke(resamplePath(smoothRawPath(pts), 26), clamp(maxSpd * 0.42, 0.3, 1.8), false);
    };
    canvas.addEventListener('pointerup', endPtr);
    canvas.addEventListener('pointercancel', endPtr);

    undoBtn.addEventListener('click', () => { audio.unlock(); undoLast(); });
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
    clearBtn.addEventListener('click', () => { audio.unlock(); cleanSurface(); });

    quickShapeBtn.addEventListener('click', () => {
      audio.unlock();
      settings.shape = SHAPE_CYCLE[(SHAPE_CYCLE.indexOf(settings.shape) + 1) % SHAPE_CYCLE.length];
      saveSettings(); syncUI(); audio.click(); haptic(8);
      showToast('Shape: ' + SHAPE_NAMES[settings.shape]);
    });

    quickInlayBtn.addEventListener('click', () => {
      audio.unlock();
      settings.inlay = INLAY_CYCLE[(INLAY_CYCLE.indexOf(settings.inlay) + 1) % INLAY_CYCLE.length];
      lastThemeKey = '';
      saveSettings(); syncUI(); applyTheme(displayDarkness / 100); audio.click(); haptic(8);
      showToast('Inlay: ' + INLAYS[settings.inlay].name);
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
      showToast('Shape: ' + SHAPE_NAMES[val]);
    });
    wireSelect(surfaceColorSelect, (val) => {
      settings.surfaceColor = val; lastThemeKey = ''; saveSettings();
      rebuildPaperCache(); rebuildAllPlanes(); syncUI(); applyTheme(displayDarkness / 100);
      showToast('Surface: ' + SURFACE_COLORS[val].name);
    });
    wireSelect(textureSelect, (val) => {
      settings.texture = val; saveSettings();
      buildGrainTile(); rebuildPaperCache(); syncUI();
    });
    wireSelect(styleSelect, (val) => {
      settings.brushStyle = val; saveSettings(); syncUI();
      showToast('Crack: ' + STYLE_NAMES[val]);
    });
    wireSelect(inlaySelect, (val) => {
      settings.inlay = val; lastThemeKey = ''; saveSettings(); syncUI(); applyTheme(displayDarkness / 100);
      showToast('Inlay: ' + INLAYS[val].name);
    });
    wireSelect(paceSelect, (val) => {
      settings.darknessPace = Number(val); saveSettings();
      reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100;
      completeBadge.classList.toggle('is-visible', reachedComplete);
    });

    depthSlider.addEventListener('input', () => {
      settings.depthScale = clamp(Number(depthSlider.value), 0.55, 1.85); saveSettings(); syncUI();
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
    jointsToggle.addEventListener('click', () => {
      audio.unlock(); settings.showJoints = !settings.showJoints; saveSettings(); syncUI(); audio.click();
    });
    particlesToggle.addEventListener('click', () => {
      audio.unlock(); settings.particlesEnabled = !settings.particlesEnabled; saveSettings(); syncUI(); audio.click();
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
