(() => {
  'use strict';

  const CS_LOG = (() => {
    const entries = [], MAX = 60;
    function record(level, scope, err, extra) {
      const msg = err && err.message ? err.message : String(err || '');
      entries.push({ t: new Date().toISOString(), level, scope, msg, extra: extra || null });
      if (entries.length > MAX) entries.shift();
      if (level === 'error') console.error('[CS:' + scope + ']', err, extra || '');
      else console.warn('[CS:' + scope + ']', msg, extra || '');
    }
    return { warn: (s, e, x) => record('warn', s, e, x), error: (s, e, x) => record('error', s, e, x), get: () => entries.slice(), clear: () => { entries.length = 0; } };
  })();
  window.__CS_LOG__ = CS_LOG;
  window.addEventListener('error', (e) => CS_LOG.error('window', e.error || e.message));
  window.addEventListener('unhandledrejection', (e) => CS_LOG.error('promise', e.reason));

  // IndexedDB kept strictly for offline audio track & cover persistence (slab session saving removed).
  const DB_NAME = 'crimson_slash_db', DB_VER = 1, MAX_AUDIO_BYTES = 40 * 1024 * 1024;
  let dbPromise = null;
  function openDB() {
    if (dbPromise) return dbPromise;
    if (!window.indexedDB) return Promise.resolve(null);
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('media')) db.createObjectStore('media');
          if (!db.objectStoreNames.contains('session')) db.createObjectStore('session');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => { CS_LOG.warn('idb-open', req.error); resolve(null); };
      } catch (err) { CS_LOG.warn('idb-open', err); resolve(null); }
    });
    return dbPromise;
  }
  async function dbPut(store, key, val) {
    try {
      const db = await openDB(); if (!db) return false;
      return await new Promise((resolve) => {
        const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(val, key);
        tx.oncomplete = () => resolve(true); tx.onerror = () => { CS_LOG.warn('idb-put', tx.error, { store, key }); resolve(false); };
      });
    } catch (err) { CS_LOG.warn('idb-put', err, { store, key }); return false; }
  }
  async function dbGet(store, key) {
    try {
      const db = await openDB(); if (!db) return null;
      return await new Promise((resolve) => {
        const tx = db.transaction(store, 'readonly'); const req = tx.objectStore(store).get(key);
        req.onsuccess = () => resolve(req.result || null); req.onerror = () => { CS_LOG.warn('idb-get', req.error, { store, key }); resolve(null); };
      });
    } catch (err) { CS_LOG.warn('idb-get', err, { store, key }); return null; }
  }
  async function dbDel(store, key) {
    try {
      const db = await openDB(); if (!db) return false;
      return await new Promise((resolve) => {
        const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).delete(key);
        tx.oncomplete = () => resolve(true); tx.onerror = () => { CS_LOG.warn('idb-del', tx.error, { store, key }); resolve(false); };
      });
    } catch (err) { CS_LOG.warn('idb-del', err, { store, key }); return false; }
  }

  const STORAGE_KEY = 'crimson_slash_v6';
  const MAX_HISTORY = 65, MAX_ACTIVE_CUTS = 4, MAX_ACTIVE_DRIPS = 14, CLOSE_DURATION = 0.42;
  const BLADE_CYCLE = ['scalpel', 'knife', 'katana', 'cleave', 'claw'];

  const DEFAULT_SETTINGS = {
    skinColor: 'beige', surface: 'vellum', brushStyle: 'katana', tone: 'arterial',
    bloodFlow: 'real', depthScale: 1, darknessPace: 90, audioProfile: 'realistic',
    volume: 0.82, smartFix: true, showStats: true, velocitySpray: true,
    soundEnabled: true, hapticsEnabled: true, autoSlash: false, lifetimeSlashes: 0,
    carveMode: 'release', musicVolume: 0.7, musicLoop: true, musicMuted: false, showDisk: true, diskPulse: true
  };

  const BLADE_NAMES = { scalpel: 'Scalpel', knife: 'Knife', katana: 'Katana', cleave: 'Cleave', claw: 'Claw' };
  const TONE_NAMES = { arterial: 'Arterial Crimson', venous: 'Venous Burgundy', clot: 'Clot Dark', ember: 'Vermilion Lacquer', sumi: 'Sumi Ink' };
  const FLOW_CONFIG = {
    none:   { label: 'None',   beads: 0, dripChance: 0,    maxLen: 0,    sprayMul: 0 },
    subtle: { label: 'Subtle', beads: 2, dripChance: 0.36, maxLen: 0.22, sprayMul: 0.5 },
    real:   { label: 'Real',   beads: 4, dripChance: 0.62, maxLen: 0.44, sprayMul: 1.0 },
    heavy:  { label: 'Heavy',  beads: 6, dripChance: 0.85, maxLen: 0.74, sprayMul: 1.45 }
  };
  const SKIN_COLORS = {
    ivory:     { name: 'Ivory Cream',    stops: ['#FBF4E9','#EFE0CB','#DAC2A6'], bgOuter:[232,218,200], bgInner:[246,236,222], ink:[42,30,22],    inkMuted:[62,44,34,0.64],   surface:[255,250,244,0.72], surfaceStrong:[246,238,226,0.97], border:[82,56,38,0.16],   dermis:[240,212,192], tissue:[196,94,88],  rimLight:'rgba(255,252,246,0.5)', isDark:false },
    porcelain: { name: 'Porcelain',      stops: ['#F8EBE4','#EAD3C9','#D2B5A9'], bgOuter:[226,206,196], bgInner:[242,228,220], ink:[44,28,24],    inkMuted:[66,44,38,0.64],   surface:[255,246,242,0.7],  surfaceStrong:[244,230,224,0.97], border:[86,52,44,0.17],   dermis:[234,196,184], tissue:[188,84,82],  rimLight:'rgba(255,244,238,0.48)', isDark:false },
    beige:     { name: 'Warm Beige',     stops: ['#F2DAC2','#E2C1A2','#CBA480'], bgOuter:[228,203,176], bgInner:[241,222,200], ink:[43,29,22],    inkMuted:[58,38,28,0.65],   surface:[255,246,236,0.72], surfaceStrong:[244,229,212,0.97], border:[82,52,36,0.18],   dermis:[226,188,162], tissue:[182,74,68],  rimLight:'rgba(255,242,228,0.46)', isDark:false },
    honey:     { name: 'Honey Tan',      stops: ['#DFB78C','#C8986A','#A5764A'], bgOuter:[192,152,114], bgInner:[216,178,138], ink:[38,24,16],    inkMuted:[54,34,20,0.7],    surface:[248,226,200,0.64], surfaceStrong:[224,192,156,0.97], border:[68,40,20,0.22],   dermis:[210,164,126], tissue:[168,66,58],  rimLight:'rgba(255,228,196,0.38)', isDark:false },
    caramel:   { name: 'Caramel Bronze', stops: ['#C18F67','#A26F48','#7D5132'], bgOuter:[148,104,72],  bgInner:[176,128,92],  ink:[246,232,216], inkMuted:[242,222,200,0.74],surface:[66,40,24,0.66],    surfaceStrong:[82,52,32,0.97],    border:[246,226,204,0.2], dermis:[184,132,98],  tissue:[152,58,52],  rimLight:'rgba(255,218,184,0.3)', isDark:true },
    espresso:  { name: 'Espresso Umber', stops: ['#7F5942','#5F3F2D','#3E271B'], bgOuter:[72,48,36],    bgInner:[98,66,50],    ink:[244,230,214], inkMuted:[232,212,194,0.7], surface:[46,30,22,0.76],    surfaceStrong:[54,36,26,0.97],    border:[244,226,206,0.18],dermis:[132,92,68],   tissue:[136,48,46],  rimLight:'rgba(236,196,166,0.24)', isDark:true },
    slate:     { name: 'Ash Slate',      stops: ['#4B4442','#342E2D','#1E1A19'], bgOuter:[32,28,28],    bgInner:[52,46,45],    ink:[240,228,214], inkMuted:[224,210,194,0.68],surface:[48,42,40,0.78],    surfaceStrong:[38,32,31,0.97],    border:[240,228,212,0.16],dermis:[108,96,92],   tissue:[128,44,44],  rimLight:'rgba(235,218,206,0.22)', isDark:true },
    obsidian:  { name: 'Obsidian Night', stops: ['#2D2426','#1B1516','#0D0A0B'], bgOuter:[18,13,14],    bgInner:[32,24,26],    ink:[242,230,216], inkMuted:[228,212,194,0.66],surface:[30,22,24,0.82],    surfaceStrong:[26,18,20,0.98],    border:[242,230,216,0.15],dermis:[88,66,68],    tissue:[118,36,38],  rimLight:'rgba(235,208,204,0.18)', isDark:true }
  };
  const DARK_TARGET = { bgOuter:[16,9,10], bgInner:[28,15,17], ink:[242,230,214], inkMuted:[230,212,190,0.66], surface:[28,15,17,0.8], surfaceStrong:[26,15,17,0.97], border:[242,230,214,0.16] };
  const TONES = {
    arterial: { fresh:[198,20,30], bright:[236,48,58], mid:[124,8,16],  deep:[24,2,4], dried:[72,7,11],  bruise:[118,24,22], glint:[255,228,220] },
    venous:   { fresh:[136,12,22], bright:[176,28,42], mid:[78,5,11],   deep:[16,2,4], dried:[46,4,8],   bruise:[80,18,22],  glint:[244,198,198] },
    clot:     { fresh:[92,10,15],  bright:[126,20,26], mid:[52,4,7],    deep:[10,1,3], dried:[32,3,5],   bruise:[64,14,14],  glint:[226,174,170] },
    ember:    { fresh:[214,44,24], bright:[244,86,56], mid:[144,18,10], deep:[28,4,3], dried:[86,12,8],  bruise:[132,34,18], glint:[255,236,210] },
    sumi:     { fresh:[40,34,32],  bright:[72,62,58],  mid:[20,16,16],  deep:[6,5,5],  dried:[24,20,19], bruise:[62,50,46],  glint:[226,218,212] }
  };

  const $ = (id) => document.getElementById(id);
  const rootEl = document.documentElement, themeColorMeta = $('themeColorMeta');
  const brandSubEl = $('brandSub'), canvasFrame = $('canvasFrame'), canvas = $('slashCanvas'), ctx = canvas.getContext('2d');
  const statsRowEl = $('statsRow'), slashCountEl = $('slashCount'), darknessValueEl = $('darknessValue');
  const undoBtn = $('undoBtn'), pauseBtn = $('pauseBtn'), soundToggleBtn = $('soundToggleBtn'), tuneToggleBtn = $('tuneToggleBtn');
  const clearBtn = $('clearBtn'), quickBladeBtn = $('quickBladeBtn'), quickMusicBtn = $('quickMusicBtn'), resetBtn = $('resetBtn');
  const pausedPill = $('pausedPill'), completeBadge = $('completeBadge'), canvasHint = $('canvasHint'), toastEl = $('toast');
  const sheetBackdrop = $('sheetBackdrop'), settingsSheet = $('settingsSheet'), closeSheetBtn = $('closeSheetBtn');
  const tabStudio = $('tabStudio'), tabMusic = $('tabMusic'), panelStudio = $('panelStudio'), panelMusic = $('panelMusic');
  const skinColorSelect = $('skinColorSelect'), surfaceSelect = $('surfaceSelect'), styleSelect = $('styleSelect');
  const toneSelect = $('toneSelect'), paceSelect = $('paceSelect'), audioProfileSelect = $('audioProfileSelect');
  const carveModePresets = $('carveModePresets'), carveModeReadout = $('carveModeReadout'), flowPresets = $('flowPresets'), flowReadout = $('flowReadout'), depthSlider = $('depthSlider'), depthReadout = $('depthReadout');
  const volSlider = $('volSlider'), volReadout = $('volReadout'), smartFixToggle = $('smartFixToggle'), showStatsToggle = $('showStatsToggle');
  const soundSheetToggle = $('soundSheetToggle'), hapticToggle = $('hapticToggle'), sprayToggle = $('sprayToggle');
  const autoSlashToggle = $('autoSlashToggle'), lifetimeCountEl = $('lifetimeCount'), saveImgBtn = $('saveImgBtn'), sheetResetBtn = $('sheetResetBtn');
  let bgAudio = $('bgAudio');
  const musicDisk = $('musicDisk'), diskAuraEl = $('diskAura'), diskCenter = $('diskCenter'), diskCoverImg = $('diskCoverImg');
  const miniDisk = $('miniDisk'), miniDiskImg = $('miniDiskImg'), musicTitleEl = $('musicTitle'), musicSubtitleEl = $('musicSubtitle');
  const audioFileInput = $('audioFileInput'), coverFileInput = $('coverFileInput'), audioUrlInput = $('audioUrlInput'), loadUrlBtn = $('loadUrlBtn');
  const musicRestartBtn = $('musicRestartBtn'), musicPlayBtn = $('musicPlayBtn'), musicLoopBtn = $('musicLoopBtn');
  const musicSeekSlider = $('musicSeekSlider'), musicTimeCur = $('musicTimeCur'), musicTimeDur = $('musicTimeDur');
  const musicVolSlider = $('musicVolSlider'), musicVolReadout = $('musicVolReadout');
  const showDiskToggle = $('showDiskToggle'), diskPulseToggle = $('diskPulseToggle'), musicMuteToggle = $('musicMuteToggle'), musicRemoveBtn = $('musicRemoveBtn');

  const grainCanvas = document.createElement('canvas'), paperCanvas = document.createElement('canvas');
  const rimCanvas = document.createElement('canvas'), cleftCanvas = document.createElement('canvas');
  const coreCanvas = document.createElement('canvas'), cutCompCanvas = document.createElement('canvas');
  const dripCanvas = document.createElement('canvas'), closingSnapCanvas = document.createElement('canvas');
  const paperCtx = paperCanvas.getContext('2d'), rimCtx = rimCanvas.getContext('2d'), cleftCtx = cleftCanvas.getContext('2d');
  const coreCtx = coreCanvas.getContext('2d'), cutCompCtx = cutCompCanvas.getContext('2d');
  const dripCtx = dripCanvas.getContext('2d'), closingSnapCtx = closingSnapCanvas.getContext('2d');

  let settings = loadSettings(), paused = false, slashCount = 0, inkEnergy = 0, displayDarkness = 0;
  let lastThemeKey = '', lastShownCount = -1, lastShownDark = -1;
  let reachedComplete = false, hasInteracted = false, nextSlashId = 1, shakeMag = 0, dpr = 1;
  let slashHistory = [], activeSlashes = [], activeDrips = [], recentDripLanes = [], pendingQueue = [], bottomPool = [];
  let closing = false, closeElapsed = 0, closeStartEnergy = 0;
  let rafId = 0, resizeRaf = 0, needsDraw = true, cutsDirty = true, isPageHidden = false, liveCut = null, lastLiveDripPt = null;
  let autoTimer = 1.4, lastFrameTime = 0, toastTimer = 0, resetConfirmTimer = 0, sheetResetConfirmTimer = 0;
  let lastDripSoundTime = 0, lastWipeSoundTime = 0, lastPulseAt = 0;
  let pointer = { active: false, id: null, points: [], lastTime: 0, totalDist: 0, maxSpeed: 0, lastLiveSound: 0 };
  let musicLoadToken = 0, coverLoadToken = 0;
  let musicState = { hasTrack: false, isLocal: false, audioUrl: null, coverUrl: null, subLabel: '', analyserCtx: null, analyser: null, sourceNode: null, freqData: null, pulseVal: 0, seeking: false };
  let diskDrag = { active: false, id: null, startX: 0, startY: 0, origL: 0, origT: 0, moved: false };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; }
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
  function mixRgb(a, b, t) { return [Math.round(lerp(a[0],b[0],t)), Math.round(lerp(a[1],b[1],t)), Math.round(lerp(a[2],b[2],t))]; }
  function rgb(c, a) { return a === undefined ? 'rgb('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+')' : 'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+a.toFixed(3)+')'; }
  function hex(c) { const h = (n) => Math.round(clamp(n,0,255)).toString(16).padStart(2,'0'); return '#'+h(c[0])+h(c[1])+h(c[2]); }
  function formatTime(sec) { if (!isFinite(sec) || sec < 0) return '0:00'; return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0'); }
  function haptic(p) { if (!settings.hapticsEnabled || !navigator.vibrate) return; try { navigator.vibrate(p); } catch (e) { CS_LOG.warn('haptic', e); } }
  function safeRevoke(url) { if (url && url.startsWith('blob:')) { try { URL.revokeObjectURL(url); } catch (e) { CS_LOG.warn('revoke', e); } } }
  function distToSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx*dx + dy*dy;
    const t = l2 < 1e-9 ? 0 : clamp(((px - ax)*dx + (py - ay)*dy) / l2, 0, 1);
    return Math.hypot(px - (ax + t*dx), py - (ay + t*dy));
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('crimson_slash_v5');
      if (!raw) return { ...DEFAULT_SETTINGS };
      const p = JSON.parse(raw);
      return {
        skinColor: SKIN_COLORS[p.skinColor] ? p.skinColor : 'beige',
        surface: ['vellum','leather','washi','stone'].includes(p.surface) ? p.surface : 'vellum',
        brushStyle: BLADE_CYCLE.includes(p.brushStyle) ? p.brushStyle : 'katana',
        tone: TONES[p.tone] ? p.tone : 'arterial',
        bloodFlow: FLOW_CONFIG[p.bloodFlow] ? p.bloodFlow : 'real',
        depthScale: clamp(Number(p.depthScale) || 1, 0.55, 1.9),
        darknessPace: [0,50,90,160].includes(Number(p.darknessPace)) ? Number(p.darknessPace) : 90,
        audioProfile: ['realistic','wet','blade','zen'].includes(p.audioProfile) ? p.audioProfile : 'realistic',
        volume: clamp(typeof p.volume === 'number' ? p.volume : 0.82, 0.1, 1),
        smartFix: typeof p.smartFix === 'boolean' ? p.smartFix : true,
        showStats: typeof p.showStats === 'boolean' ? p.showStats : true,
        velocitySpray: typeof p.velocitySpray === 'boolean' ? p.velocitySpray : true,
        soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
        hapticsEnabled: typeof p.hapticsEnabled === 'boolean' ? p.hapticsEnabled : true,
        autoSlash: p.autoSlash === true,
        lifetimeSlashes: Math.max(0, Math.floor(Number(p.lifetimeSlashes) || 0)),
        musicVolume: clamp(typeof p.musicVolume === 'number' ? p.musicVolume : 0.7, 0, 1),
        musicLoop: typeof p.musicLoop === 'boolean' ? p.musicLoop : true,
        musicMuted: p.musicMuted === true,
        showDisk: typeof p.showDisk === 'boolean' ? p.showDisk : true,
        carveMode: p.carveMode === 'live' ? 'live' : 'release',
        diskPulse: typeof p.diskPulse === 'boolean' ? p.diskPulse : true
      };
    } catch (e) { CS_LOG.warn('load-settings', e); return { ...DEFAULT_SETTINGS }; }
  }
  function saveSettings() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (e) { CS_LOG.warn('save-settings', e); } }

  const audio = {
    ctx: null, master: null, comp: null, noiseWhite: null, noisePink: null,
    unlock() {
      if (!settings.soundEnabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
          this.ctx = new AC(); this.comp = this.ctx.createDynamicsCompressor();
          this.comp.threshold.value = -14; this.comp.knee.value = 18; this.comp.ratio.value = 4;
          this.comp.attack.value = 0.004; this.comp.release.value = 0.16;
          this.master = this.ctx.createGain(); this.master.gain.value = clamp(settings.volume*0.62, 0.05, 0.68);
          this.master.connect(this.comp); this.comp.connect(this.ctx.destination);
          const sr = this.ctx.sampleRate, len = Math.floor(sr*1.1), wB = this.ctx.createBuffer(1, len, sr), pB = this.ctx.createBuffer(1, len, sr);
          const wd = wB.getChannelData(0), pd = pB.getChannelData(0); let b0=0, b1=0, b2=0;
          for (let i = 0; i < len; i++) { const w = Math.random()*2 - 1; wd[i] = w; b0 = 0.997*b0 + w*0.029; b1 = 0.985*b1 + w*0.032; b2 = 0.95*b2 + w*0.048; pd[i] = (b0 + b1 + b2 + w*0.18)*1.45; }
          this.noiseWhite = wB; this.noisePink = pB;
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch((e) => CS_LOG.warn('sfx-resume', e));
      } catch (e) { CS_LOG.error('sfx-unlock', e); }
    },
    suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch((e) => CS_LOG.warn('sfx-suspend', e)); },
    setVolume(v) { if (this.master && this.ctx) this.master.gain.setTargetAtTime(clamp(v*0.62, 0.04, 0.68), this.ctx.currentTime, 0.04); },
    _tone(type, fStart, fEnd, tOff, dur, peak) {
      const now = this.ctx.currentTime + tOff, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(fStart, now);
      if (fEnd && fEnd !== fStart) o.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), now + dur);
      g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak, now + Math.min(0.012, dur * 0.18)); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g); g.connect(this.master); o.start(now); o.stop(now + dur + 0.02);
    },
    _noise(pink, fType, f0, f1, q, tOff, dur, peak) {
      const now = this.ctx.currentTime + tOff, s = this.ctx.createBufferSource(); s.buffer = pink ? this.noisePink : this.noiseWhite;
      const fl = this.ctx.createBiquadFilter(); fl.type = fType; fl.frequency.setValueAtTime(f0, now);
      if (f1 && f1 !== f0) fl.frequency.exponentialRampToValueAtTime(Math.max(60, f1), now + dur); fl.Q.value = q;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak, now + Math.min(0.016, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      s.connect(fl); fl.connect(g); g.connect(this.master); s.start(now, Math.random() * 0.45, dur + 0.03);
    },
    slash(intensity, style, hasCross) {
      if (!settings.soundEnabled || !this.ctx || !this.noiseWhite || this.ctx.state !== 'running') return;
      try {
        const prof = settings.audioProfile, pwr = clamp(intensity + (hasCross ? 0.18 : 0), 0.38, 1.32);
        const wetMul = prof === 'wet' ? 1.4 : prof === 'blade' ? 0.0 : prof === 'zen' ? 0.45 : 1.0;
        const steelMul = prof === 'blade' ? 1.45 : prof === 'zen' ? 0.55 : prof === 'wet' ? 0.45 : 1.0;
        if (style === 'scalpel') {
          this._noise(false, 'bandpass', 3600, 6200, 3.2, 0, 0.11, 0.26 * pwr);
          this._tone('sine', 4280, 3680, 0.004, 0.11, 0.042 * pwr * steelMul);
          if (wetMul > 0) this._noise(false, 'highpass', 2400, 1900, 1.2, 0.018, 0.045, 0.14 * pwr * wetMul);
        } else if (style === 'knife') {
          this._noise(true, 'bandpass', 1480, 2750, 2.0, 0, 0.16, 0.36 * pwr);
          this._tone('triangle', 2100, 1340, 0, 0.14, 0.055 * pwr * steelMul);
          this._tone('sine', 152, 54, 0, 0.085, 0.18 * pwr);
          if (wetMul > 0) { this._noise(false, 'bandpass', 1650, 980, 2.4, 0.018, 0.055, 0.18 * pwr * wetMul); this._noise(false, 'bandpass', 2250, 1280, 2.2, 0.048, 0.05, 0.14 * pwr * wetMul); }
        } else if (style === 'katana') {
          this._noise(true, 'bandpass', 720, 2900, 1.7, 0, 0.25, 0.44 * pwr);
          this._noise(false, 'bandpass', 2600, 880, 1.5, 0.08, 0.22, 0.2 * pwr);
          this._tone('triangle', 1880, 1620, 0, 0.34, 0.056 * pwr * steelMul);
          this._tone('sine', 2820, 2380, 0.005, 0.32, 0.036 * pwr * steelMul);
          this._tone('sine', 4120, 3420, 0.008, 0.26, 0.02 * pwr * steelMul);
          this._tone('sine', 124, 42, 0.004, 0.12, 0.22 * pwr);
          if (wetMul > 0) for (let i = 0; i < 3; i++) this._noise(false, 'bandpass', 1500 + i * 380, 900, 2.1, 0.03 + i * 0.025, 0.045, 0.16 * pwr * wetMul);
        } else if (style === 'cleave') {
          this._noise(true, 'bandpass', 280, 680, 1.15, 0, 0.31, 0.56 * pwr);
          this._tone('sine', 118, 30, 0, 0.19, 0.42 * pwr); this._tone('triangle', 220, 62, 0, 0.14, 0.22 * pwr);
          this._tone('triangle', 680, 480, 0.004, 0.16, 0.072 * pwr * steelMul); this._tone('sine', 1060, 740, 0.006, 0.14, 0.04 * pwr * steelMul);
          if (wetMul > 0) for (let i = 0; i < 4; i++) this._noise(false, 'bandpass', 540 + i * 240, 320, 1.5, 0.02 + i * 0.032, 0.068, 0.22 * pwr * wetMul);
        } else {
          for (let i = 0; i < 3; i++) { const o = i * 0.038; this._noise(false, 'bandpass', 1900 - i * 180, 3200 - i * 250, 2.2, o, 0.11, 0.3 * pwr); if (wetMul > 0) this._noise(true, 'bandpass', 1100 + i * 160, 720, 1.8, o + 0.015, 0.055, 0.17 * pwr * wetMul); }
          this._tone('sine', 142, 48, 0, 0.11, 0.2 * pwr);
        }
      } catch (e) { CS_LOG.warn('sfx-slash', e); }
    },
    gauzeWipe(spd) {
      if (!settings.soundEnabled || !this.ctx || !this.noisePink || this.ctx.state !== 'running') return;
      const ms = performance.now(); if (ms - lastWipeSoundTime < 95) return; lastWipeSoundTime = ms;
      try { this._noise(true, 'bandpass', 460 + clamp(spd, 0, 1) * 420, 820, 0.9, 0, 0.09, 0.075); } catch (e) { CS_LOG.warn('sfx-wipe', e); }
    },
    pickup(toolId) {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        if (toolId === 'scalpel') { this._tone('sine', 3400, 3050, 0, 0.09, 0.065); this._tone('triangle', 4900, 4400, 0.008, 0.07, 0.03); }
        else if (toolId === 'knife') { this._tone('triangle', 1450, 920, 0, 0.08, 0.075); this._noise(false, 'highpass', 2200, 1800, 1.2, 0, 0.04, 0.06); }
        else if (toolId === 'katana') { this._noise(true, 'bandpass', 1600, 4400, 2.2, 0, 0.18, 0.16); this._tone('sine', 2480, 2280, 0.01, 0.28, 0.06); this._tone('sine', 3720, 3360, 0.015, 0.22, 0.03); }
        else if (toolId === 'cleave') { this._tone('triangle', 320, 140, 0, 0.12, 0.15); this._tone('triangle', 740, 560, 0, 0.1, 0.07); }
        else if (toolId === 'gauze') { this._noise(true, 'bandpass', 620, 1100, 0.85, 0, 0.11, 0.1); }
        else this._tone('triangle', 420, 220, 0, 0.045, 0.055);
      } catch (e) { CS_LOG.warn('sfx-pickup', e); }
    },
    drip() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running' || settings.audioProfile === 'blade') return;
      const ms = performance.now(); if (ms - lastDripSoundTime < 260) return; lastDripSoundTime = ms;
      try { const f0 = 400 + Math.random() * 240; this._tone('sine', f0, f0 * 1.98, 0, 0.065, settings.audioProfile === 'wet' ? 0.08 : 0.038); } catch (e) { CS_LOG.warn('sfx-drip', e); }
    },
    dragTick(spd) {
      if (!settings.soundEnabled || !this.ctx || !this.noiseWhite || this.ctx.state !== 'running' || settings.audioProfile === 'zen') return;
      try { this._noise(false, 'bandpass', clamp(650 + spd * 520, 600, 2600), 0, 2.6, 0, 0.046, 0.04); } catch (e) { CS_LOG.warn('sfx-drag', e); }
    },
    sealClose() {
      if (!settings.soundEnabled || !this.ctx || !this.noisePink || this.ctx.state !== 'running') return;
      try { this._noise(true, 'bandpass', 420, 1650, 1.4, 0, 0.42, 0.24); } catch (e) { CS_LOG.warn('sfx-close', e); }
    },
    click() {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try { this._tone('triangle', 480, 190, 0, 0.036, 0.065); } catch (e) { CS_LOG.warn('sfx-click', e); }
    },
    bell(deep) {
      if (!settings.soundEnabled || !this.ctx || this.ctx.state !== 'running') return;
      try { const b = deep ? 174.61 : 261.63; [1,2.01,2.75].forEach((r, idx) => this._tone('sine', b*r, b*r, 0, (deep?2.6:1.4)/(idx*0.4+1), [0.2,0.08,0.04][idx])); } catch (e) { CS_LOG.warn('sfx-bell', e); }
    }
  };

  function pauseAllAudioOnLeave() {
    cancelPointer();
    if (!bgAudio.paused) bgAudio.pause();
    audio.suspend();
    if (musicState.analyserCtx && musicState.analyserCtx.state === 'running') {
      musicState.analyserCtx.suspend().catch((e) => CS_LOG.warn('analyser-suspend', e));
    }
    if (diskAuraEl) { diskAuraEl.style.opacity = '0'; diskAuraEl.style.transform = 'scale(0.92)'; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    lastFrameTime = 0;
    syncDiskVisibility();
    saveSettings();
  }

  function applyTheme(dark01) {
    const d = clamp(dark01, 0, 1), key = settings.skinColor + ':' + d.toFixed(3) + ':' + settings.tone;
    if (key === lastThemeKey) return; lastThemeKey = key;
    const st = SKIN_COLORS[settings.skinColor], tone = TONES[settings.tone], mix4 = (a, b) => [lerp(a[0],b[0],d), lerp(a[1],b[1],d), lerp(a[2],b[2],d), lerp(a[3],b[3],d)];
    const bgOuter = mixRgb(st.bgOuter, DARK_TARGET.bgOuter, d), accent = mixRgb(tone.mid, tone.fresh, d * 0.65);
    const inkM = mix4(st.inkMuted, DARK_TARGET.inkMuted), surf = mix4(st.surface, DARK_TARGET.surface), surfS = mix4(st.surfaceStrong, DARK_TARGET.surfaceStrong), brd = mix4(st.border, DARK_TARGET.border);
    rootEl.style.setProperty('--bg-outer', rgb(bgOuter)); rootEl.style.setProperty('--bg-inner', rgb(mixRgb(st.bgInner, DARK_TARGET.bgInner, d)));
    rootEl.style.setProperty('--ink-primary', rgb(mixRgb(st.ink, DARK_TARGET.ink, d))); rootEl.style.setProperty('--ink-muted', rgb(inkM, inkM[3]));
    rootEl.style.setProperty('--surface', rgb(surf, surf[3])); rootEl.style.setProperty('--surface-strong', rgb(surfS, surfS[3]));
    rootEl.style.setProperty('--surface-border', rgb(brd, brd[3])); rootEl.style.setProperty('--accent', rgb(accent));
    rootEl.style.setProperty('--accent-soft', rgb(accent, st.isDark ? 0.24 : lerp(0.14, 0.22, d))); rootEl.style.setProperty('--dark-progress', d.toFixed(4));
    if (themeColorMeta) themeColorMeta.setAttribute('content', hex(bgOuter));
  }

  function extractId3CoverData(bufInput) {
    try {
      const buf = new Uint8Array(bufInput); if (buf.length < 16 || buf[0] !== 73 || buf[1] !== 68 || buf[2] !== 51) return null;
      const ver = buf[3]; if (ver !== 3 && ver !== 4) return null;
      const tagSize = ((buf[6]&0x7f)<<21)|((buf[7]&0x7f)<<14)|((buf[8]&0x7f)<<7)|(buf[9]&0x7f); let pos = 10; const limit = Math.min(buf.length, tagSize + 10);
      while (pos + 10 < limit) {
        const id = String.fromCharCode(buf[pos], buf[pos+1], buf[pos+2], buf[pos+3]); if (id.charCodeAt(0) === 0) break;
        const size = ver === 4 ? ((buf[pos+4]&0x7f)<<21)|((buf[pos+5]&0x7f)<<14)|((buf[pos+6]&0x7f)<<7)|(buf[pos+7]&0x7f) : ((buf[pos+4]<<24)>>>0)+(buf[pos+5]<<16)+(buf[pos+6]<<8)+buf[pos+7];
        if (size <= 0 || pos + 10 + size > buf.length) break;
        if (id === 'APIC') {
          const start = pos + 10, end = start + size, enc = buf[start]; let p = start + 1, mime = '';
          while (p < end && buf[p] !== 0) { mime += String.fromCharCode(buf[p]); p++; } p += 2;
          if (enc === 1 || enc === 2) { while (p + 1 < end && !(buf[p] === 0 && buf[p+1] === 0)) p += 2; p += 2; } else { while (p < end && buf[p] !== 0) p++; p += 1; }
          if (p < end) return { data: buf.slice(p, end).buffer, mime: mime === 'image/jpg' ? 'image/jpeg' : (mime || 'image/jpeg') };
        }
        pos += 10 + size;
      }
    } catch (e) { CS_LOG.warn('id3-cover', e); }
    return null;
  }
  function applyCoverUrl(url) {
    if (musicState.coverUrl && musicState.coverUrl !== url) safeRevoke(musicState.coverUrl); musicState.coverUrl = url;
    if (url) { diskCoverImg.src = url; miniDiskImg.src = url; diskCenter.classList.add('has-cover'); miniDisk.classList.add('has-cover'); }
    else { diskCoverImg.removeAttribute('src'); miniDiskImg.removeAttribute('src'); diskCenter.classList.remove('has-cover'); miniDisk.classList.remove('has-cover'); }
  }
  function syncDiskVisibility() {
    musicDisk.classList.toggle('is-hidden', !(settings.showDisk && musicState.hasTrack));
    const playing = !bgAudio.paused && musicState.hasTrack;
    musicDisk.classList.toggle('is-playing', playing); musicPlayBtn.classList.toggle('is-playing', playing);
    if (!playing && diskAuraEl) { musicState.pulseVal = 0; diskAuraEl.style.opacity = '0'; diskAuraEl.style.transform = 'scale(0.92)'; }
  }
  function clampDiskPosition() {
    if (!musicDisk || musicDisk.style.right !== 'auto') return;
    const l = parseFloat(musicDisk.style.left) || 8, t = parseFloat(musicDisk.style.top) || 8;
    musicDisk.style.left = clamp(l, 8, Math.max(8, window.innerWidth - (musicDisk.offsetWidth || 54) - 8)) + 'px';
    musicDisk.style.top = clamp(t, 8, Math.max(8, window.innerHeight - (musicDisk.offsetHeight || 54) - 8)) + 'px';
  }
  function bindBgAudioEvents(el) {
    el.addEventListener('play', () => { syncDiskVisibility(); markDirty(); });
    el.addEventListener('pause', syncDiskVisibility); el.addEventListener('ended', syncDiskVisibility);
    el.addEventListener('waiting', () => { if (musicState.hasTrack && !musicState.isLocal) musicSubtitleEl.textContent = 'Buffering…'; });
    el.addEventListener('canplay', () => { if (musicState.hasTrack && musicState.subLabel) musicSubtitleEl.textContent = musicState.subLabel; });
    el.addEventListener('loadedmetadata', () => { musicTimeDur.textContent = formatTime(el.duration); });
    el.addEventListener('timeupdate', () => { if (musicState.seeking || !isFinite(el.duration) || el.duration <= 0) return; musicTimeCur.textContent = formatTime(el.currentTime); musicSeekSlider.value = String((el.currentTime / el.duration) * 100); });
    el.addEventListener('error', () => {
      if (!musicState.hasTrack) return; const err = el.error;
      const msg = !err ? 'Audio failed to load' : err.code === 2 ? 'Network error loading audio' : err.code === 3 ? 'Audio decode error' : err.code === 4 ? 'Format or URL unsupported' : 'Playback interrupted';
      CS_LOG.error('audio', msg, { code: err ? err.code : 0, local: musicState.isLocal }); musicSubtitleEl.textContent = msg; showToast(msg); syncDiskVisibility();
    });
  }
  function swapAudioElement() {
    if (!musicState.sourceNode) return;
    try { bgAudio.pause(); bgAudio.removeAttribute('src'); bgAudio.load(); } catch (e) { CS_LOG.warn('audio-swap', e); }
    const fresh = document.createElement('audio'); fresh.id = 'bgAudio'; fresh.preload = 'metadata';
    fresh.volume = settings.musicMuted ? 0 : settings.musicVolume; fresh.loop = settings.musicLoop;
    bgAudio.replaceWith(fresh); bgAudio = fresh; musicState.sourceNode = null; musicState.analyser = null; musicState.freqData = null;
    if (musicState.analyserCtx) { musicState.analyserCtx.close().catch((e) => CS_LOG.warn('analyser-close', e)); musicState.analyserCtx = null; }
    bindBgAudioEvents(bgAudio);
  }
  function attachLocalAnalyser() {
    if (!musicState.isLocal) return;
    try {
      if (!musicState.analyserCtx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        musicState.analyserCtx = new AC(); musicState.analyser = musicState.analyserCtx.createAnalyser();
        musicState.analyser.fftSize = 64; musicState.analyser.smoothingTimeConstant = 0.72;
        musicState.sourceNode = musicState.analyserCtx.createMediaElementSource(bgAudio);
        musicState.sourceNode.connect(musicState.analyser); musicState.analyser.connect(musicState.analyserCtx.destination);
        musicState.freqData = new Uint8Array(musicState.analyser.frequencyBinCount);
      }
      if (musicState.analyserCtx.state === 'suspended') musicState.analyserCtx.resume().catch((e) => CS_LOG.warn('analyser-resume', e));
    } catch (e) { CS_LOG.warn('analyser-attach', e); }
  }
  function playAudioSafe(token) {
    if (musicState.isLocal) attachLocalAnalyser();
    const p = bgAudio.play();
    if (p && typeof p.catch === 'function') p.catch((err) => {
      if (token !== undefined && token !== musicLoadToken) return; const name = err && err.name; if (name === 'AbortError') return;
      if (name === 'NotAllowedError') { showToast('Tap Play to start audio'); CS_LOG.warn('audio-play', 'Autoplay blocked'); }
      else if (name === 'NotSupportedError') { showToast('Audio format not supported'); CS_LOG.error('audio-play', err); }
      else { showToast('Could not play audio'); CS_LOG.error('audio-play', err); }
      syncDiskVisibility();
    });
  }
  // GPU-only aura update throttled to ~15fps — ZERO :root style invalidation (fixes progressive Samsung music lag!)
  function updateDiskPulse(now) {
    if (!diskAuraEl) return;
    if (now - lastPulseAt < 66) return;
    lastPulseAt = now;
    if (!settings.diskPulse || !settings.showDisk || !musicState.hasTrack || bgAudio.paused) {
      diskAuraEl.style.opacity = '0'; diskAuraEl.style.transform = 'scale(0.92)'; return;
    }
    let target = 0;
    if (musicState.isLocal && musicState.analyser && musicState.freqData) {
      musicState.analyser.getByteFrequencyData(musicState.freqData);
      let sum = 0; const bins = Math.min(8, musicState.freqData.length);
      for (let i = 0; i < bins; i++) sum += musicState.freqData[i];
      target = clamp((sum / (bins * 255)) * 1.35, 0, 1);
    } else target = 0.28 + 0.2 * Math.sin(now * 0.004);
    musicState.pulseVal = lerp(musicState.pulseVal, target, 0.42);
    diskAuraEl.style.opacity = (musicState.pulseVal * 0.88).toFixed(2);
    diskAuraEl.style.transform = 'scale(' + (0.92 + musicState.pulseVal * 0.32).toFixed(2) + ')';
  }
  async function restoreMusic() {
    const startTok = musicLoadToken; const [track, cover] = await Promise.all([dbGet('media', 'track'), dbGet('media', 'cover')]);
    if (startTok !== musicLoadToken || !track) return;
    try {
      if (track.kind === 'local' && track.data) {
        const url = URL.createObjectURL(new Blob([track.data], { type: track.mime || 'audio/mpeg' }));
        musicState.hasTrack = true; musicState.isLocal = true; musicState.audioUrl = url; musicState.subLabel = 'Saved offline · ready';
        bgAudio.src = url; bgAudio.load(); musicTitleEl.textContent = track.name || 'Saved audio'; musicSubtitleEl.textContent = musicState.subLabel;
      } else if (track.kind === 'url' && track.url) {
        musicState.hasTrack = true; musicState.isLocal = false; musicState.audioUrl = track.url; musicState.subLabel = 'Direct audio URL';
        bgAudio.src = track.url; bgAudio.load(); musicTitleEl.textContent = track.name || 'Audio Stream'; musicSubtitleEl.textContent = musicState.subLabel;
      }
      if (cover && cover.data && coverLoadToken === 0) applyCoverUrl(URL.createObjectURL(new Blob([cover.data], { type: cover.mime || 'image/jpeg' })));
      syncDiskVisibility();
    } catch (e) { CS_LOG.error('restore-music', e); }
  }

  function buildGrainTile() {
    const sz = 256; grainCanvas.width = sz; grainCanvas.height = sz; const g = grainCanvas.getContext('2d'), mode = settings.surface;
    const img = g.createImageData(sz, sz), buf = img.data;
    for (let i = 0; i < buf.length; i += 4) { const spread = mode === 'leather' ? 42 : mode === 'stone' ? 38 : 24, v = clamp((mode === 'stone' ? 210 : 240) + (Math.random() - 0.5) * spread, 128, 255); buf[i] = v; buf[i+1] = clamp(v - 6, 122, 252); buf[i+2] = clamp(v - 14, 114, 246); buf[i+3] = 255; }
    g.putImageData(img, 0, 0);
    if (mode === 'vellum') {
      for (let i = 0; i < 400; i++) { const x = Math.random()*sz, y = Math.random()*sz, r = 0.5 + Math.random()*1.1; g.fillStyle = 'rgba(110,70,48,0.18)'; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); g.fillStyle = 'rgba(255,246,236,0.34)'; g.beginPath(); g.arc(x+0.6,y+0.6,r*0.65,0,Math.PI*2); g.fill(); }
      g.lineWidth = 0.65; for (let i = 0; i < 60; i++) { const x = Math.random()*sz, y = Math.random()*sz, len = 10 + Math.random()*24, a = (Math.random()-0.5)*0.85; g.strokeStyle = i%2===0 ? 'rgba(104,64,44,0.12)' : 'rgba(255,244,230,0.2)'; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(a)*len*0.5, y+Math.sin(a+0.45)*4, x+Math.cos(a)*len, y+Math.sin(a)*len); g.stroke(); }
    } else if (mode === 'leather') {
      for (let i = 0; i < 340; i++) { const x = Math.random()*sz, y = Math.random()*sz, r = 1.2 + Math.random()*3; g.strokeStyle = 'rgba(66,38,18,0.24)'; g.fillStyle = 'rgba(238,196,152,0.13)'; g.lineWidth = 0.7; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); g.stroke(); }
    } else if (mode === 'washi') {
      g.lineCap = 'round'; for (let i = 0; i < 120; i++) { const x = Math.random()*sz, y = Math.random()*sz, len = 8 + Math.random()*24, a = Math.random()*Math.PI*2; g.strokeStyle = i%3===0 ? 'rgba(255,250,242,0.38)' : 'rgba(92,68,46,0.12)'; g.lineWidth = 0.5 + Math.random()*0.7; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(a+0.5)*len*0.5, y+Math.sin(a+0.5)*len*0.5, x+Math.cos(a)*len, y+Math.sin(a)*len); g.stroke(); }
    } else { for (let i = 0; i < 300; i++) { g.fillStyle = i%2===0 ? 'rgba(255,244,234,0.1)' : 'rgba(0,0,0,0.2)'; g.fillRect(Math.random()*sz, Math.random()*sz, 1+Math.random()*2, 1+Math.random()*1.5); } }
  }
  function rebuildPaperCache() {
    if (paperCanvas.width === 0 || paperCanvas.height === 0) return;
    const w = paperCanvas.width, h = paperCanvas.height, st = SKIN_COLORS[settings.skinColor];
    const grad = paperCtx.createRadialGradient(w*0.38, h*0.28, w*0.04, w*0.5, h*0.5, Math.max(w,h)*0.85);
    grad.addColorStop(0, st.stops[0]); grad.addColorStop(0.54, st.stops[1]); grad.addColorStop(1, st.stops[2]); paperCtx.fillStyle = grad; paperCtx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) { const cx = Math.random()*w, cy = Math.random()*h, r = Math.min(w,h)*(0.14+Math.random()*0.3), rg = paperCtx.createRadialGradient(cx,cy,0,cx,cy,r); rg.addColorStop(0, i%2===0 ? 'rgba(180,108,78,0.08)' : 'rgba(255,238,220,0.1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); paperCtx.fillStyle = rg; paperCtx.fillRect(0,0,w,h); }
    const pat = paperCtx.createPattern(grainCanvas, 'repeat'); if (pat) { paperCtx.save(); paperCtx.globalAlpha = st.isDark ? 0.24 : 0.44; paperCtx.globalCompositeOperation = 'multiply'; paperCtx.fillStyle = pat; paperCtx.fillRect(0,0,w,h); paperCtx.restore(); }
    const edge = paperCtx.createRadialGradient(w*0.5, h*0.48, Math.min(w,h)*0.34, w*0.5, h*0.5, Math.max(w,h)*0.76); edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, st.isDark ? 'rgba(0,0,0,0.44)' : 'rgba(52,24,14,0.2)'); paperCtx.fillStyle = edge; paperCtx.fillRect(0,0,w,h);
  }
  function markDirty() { needsDraw = true; if (!isPageHidden && !rafId) rafId = requestAnimationFrame(tick); }
  function markCutsDirty() { cutsDirty = true; markDirty(); }
  function rebuildCutComposite() {
    if (!cutsDirty || cutCompCanvas.width === 0 || cutCompCanvas.height === 0) return; cutsDirty = false;
    cutCompCtx.clearRect(0, 0, cutCompCanvas.width, cutCompCanvas.height);
    cutCompCtx.drawImage(rimCanvas, 0, 0); cutCompCtx.drawImage(cleftCanvas, 0, 0); cutCompCtx.drawImage(coreCanvas, 0, 0);
  }
  function scheduleResize() { if (resizeRaf) return; resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resizeCanvas(); clampDiskPosition(); }); }
  function resizeCanvas() {
    const rect = canvasFrame.getBoundingClientRect(); if (rect.width < 10 || rect.height < 10) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5); const pw = Math.round(rect.width * dpr), ph = Math.round(rect.height * dpr);
    if (canvas.width === pw && canvas.height === ph) return;
    [canvas, paperCanvas, rimCanvas, cleftCanvas, coreCanvas, cutCompCanvas, dripCanvas, closingSnapCanvas].forEach((c) => { c.width = pw; c.height = ph; });
    for (let i = 0; i < slashHistory.length; i++) slashHistory[i]._geom = null;
    rebuildPaperCache(); rebuildAllPlanes(); markCutsDirty();
  }

  function clipSegmentToEdge(a, b) {
    let tMin = 1; const dx = b.x - a.x, dy = b.y - a.y;
    if (dx < -1e-6 && b.x < 0) tMin = Math.min(tMin, -a.x / dx); if (dx > 1e-6 && b.x > 1) tMin = Math.min(tMin, (1 - a.x) / dx);
    if (dy < -1e-6 && b.y < 0) tMin = Math.min(tMin, -a.y / dy); if (dy > 1e-6 && b.y > 1) tMin = Math.min(tMin, (1 - a.y) / dy);
    tMin = clamp(tMin, 0, 1); return { x: clamp(a.x + dx * tMin, 0, 1), y: clamp(a.y + dy * tMin, 0, 1) };
  }
  function splitSmartStroke(rawPts) {
    if (!settings.smartFix || rawPts.length < 5) return [{ pts: rawPts, widthMul: 1 }];
    const splitIdx = []; let cumTurn = 0;
    for (let i = 2; i < rawPts.length - 2; i++) {
      const v1x = rawPts[i].x - rawPts[i-2].x, v1y = rawPts[i].y - rawPts[i-2].y, v2x = rawPts[i+2].x - rawPts[i].x, v2y = rawPts[i+2].y - rawPts[i].y;
      const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y); if (l1 < 0.015 || l2 < 0.015) continue;
      const ang = Math.acos(clamp((v1x*v2x + v1y*v2y) / (l1*l2), -1, 1)); cumTurn += ang;
      if (ang >= 0.92 && (splitIdx.length === 0 || i - splitIdx[splitIdx.length - 1] >= 4)) splitIdx.push(i);
    }
    if (splitIdx.length > 0) {
      const parts = []; let start = 0;
      for (let k = 0; k < splitIdx.length; k++) { const end = splitIdx[k]; if (end - start >= 2) parts.push({ pts: rawPts.slice(start, end + 1), widthMul: 0.92 }); start = end; }
      if (rawPts.length - 1 - start >= 2) parts.push({ pts: rawPts.slice(start), widthMul: 0.92 }); if (parts.length > 0) return parts;
    }
    if (cumTurn >= 2.9 && rawPts.length >= 10) {
      const segs = cumTurn > 4.8 ? 4 : 3, step = Math.floor((rawPts.length - 1) / segs), parts = [];
      for (let s = 0; s < segs; s++) { const i0 = s * step, i1 = s === segs - 1 ? rawPts.length - 1 : Math.min(rawPts.length - 1, (s + 1) * step); if (i1 - i0 >= 2) parts.push({ pts: rawPts.slice(i0, i1 + 1), widthMul: 0.78 }); }
      if (parts.length > 0) return parts;
    }
    return [{ pts: rawPts, widthMul: 1 }];
  }
  function computeSmoothNormals(pxPts) {
    const count = pxPts.length, normals = new Array(count);
    for (let i = 0; i < count; i++) {
      const i0 = Math.max(0, i - 2), i1 = Math.min(count - 1, i + 2), tx = pxPts[i1].x - pxPts[i0].x, ty = pxPts[i1].y - pxPts[i0].y, ln = Math.hypot(tx, ty);
      if (ln < 0.001) normals[i] = i > 0 ? { x: normals[i-1].x, y: normals[i-1].y } : { x: 0, y: -1 };
      else { let nx = -ty / ln, ny = tx / ln; if (i > 0) { const prev = normals[i-1]; if (nx*prev.x + ny*prev.y < 0) { nx = -nx; ny = -ny; } nx = prev.x*0.35 + nx*0.65; ny = prev.y*0.35 + ny*0.65; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; } normals[i] = { x: nx, y: ny }; }
    }
    return normals;
  }
  function smoothRawPath(rawPts) {
    if (rawPts.length < 3) return rawPts; const cleaned = [rawPts[0]];
    for (let i = 1; i < rawPts.length - 1; i++) if (Math.hypot(rawPts[i].x - cleaned[cleaned.length-1].x, rawPts[i].y - cleaned[cleaned.length-1].y) >= 0.01) cleaned.push(rawPts[i]);
    const last = rawPts[rawPts.length - 1]; if (Math.hypot(last.x - cleaned[cleaned.length-1].x, last.y - cleaned[cleaned.length-1].y) >= 0.008) cleaned.push(last);
    if (cleaned.length < 3) return cleaned; const next = [{ x: cleaned[0].x, y: cleaned[0].y }];
    for (let i = 1; i < cleaned.length - 1; i++) next.push({ x: cleaned[i-1].x*0.2 + cleaned[i].x*0.6 + cleaned[i+1].x*0.2, y: cleaned[i-1].y*0.2 + cleaned[i].y*0.6 + cleaned[i+1].y*0.2 });
    next.push({ x: cleaned[cleaned.length-1].x, y: cleaned[cleaned.length-1].y }); return next;
  }
  function calcBBox(pts, pad) {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let i = 0; i < pts.length; i++) { if (pts[i].x < minX) minX = pts[i].x; if (pts[i].x > maxX) maxX = pts[i].x; if (pts[i].y < minY) minY = pts[i].y; if (pts[i].y > maxY) maxY = pts[i].y; }
    return { minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad };
  }
  function segIntersect(a, b, c, d) {
    const rX = b.x - a.x, rY = b.y - a.y, sX = d.x - c.x, sY = d.y - c.y, denom = rX*sY - rY*sX; if (Math.abs(denom) < 1e-7) return null;
    const t = ((c.x - a.x)*sY - (c.y - a.y)*sX) / denom, u = ((c.x - a.x)*rY - (c.y - a.y)*rX) / denom;
    return (t >= 0.01 && t <= 0.99 && u >= 0.01 && u <= 0.99) ? { x: a.x + t*rX, y: a.y + t*rY, t } : null;
  }
  function findCrossings(pts, myWidth, bbox) {
    const hits = [];
    for (let sIdx = slashHistory.length - 1; sIdx >= Math.max(0, slashHistory.length - 30); sIdx--) {
      const other = slashHistory[sIdx], ob = other.bbox; if (bbox.maxX < ob.minX || bbox.minX > ob.maxX || bbox.maxY < ob.minY || bbox.minY > ob.maxY) continue;
      const oPts = other.points; let pairHits = 0, lastHitT = -1;
      for (let i = 0; i < pts.length - 1 && pairHits < 2; i++) for (let j = 0; j < oPts.length - 1; j++) {
        const hit = segIntersect(pts[i], pts[i+1], oPts[j], oPts[j+1]);
        if (hit) {
          const normT = (i + hit.t) / (pts.length - 1); if (lastHitT >= 0 && Math.abs(normT - lastHitT) < 0.08) continue; lastHitT = normT;
          const angA = Math.atan2(pts[i+1].y - pts[i].y, pts[i+1].x - pts[i].x), angB = Math.atan2(oPts[j+1].y - oPts[j].y, oPts[j+1].x - oPts[j].x);
          const bx = Math.cos(angA) + Math.cos(angB), by = Math.sin(angA) + Math.sin(angB);
          hits.push({ x: hit.x, y: hit.y, t: normT, r: Math.max(myWidth, other.baseW)*0.92, midA: Math.hypot(bx,by)>0.01 ? Math.atan2(by,bx) : angA }); pairHits += 1; break;
        }
      }
      if (hits.length >= 6) break;
    }
    return hits;
  }
  function ensureFullGeom(cut, w, h) {
    if (cut._geom && cut._gw === w && cut._gh === h) return cut._geom;
    const minDim = Math.min(w, h), pxPts = cut.points.map((pt) => ({ x: pt.x * w, y: pt.y * h }));
    cut._gw = w; cut._gh = h; cut._geom = { pxPts, normals: computeSmoothNormals(pxPts), minDim }; return cut._geom;
  }
  function sliceGeom(cut, progress, openP, w, h) {
    const full = ensureFullGeom(cut, w, h), src = full.pxPts, total = src.length; if (total < 2) return null;
    const p = clamp(progress, 0, 1), eased = easeOutQuart(p), fIdx = eased * (total - 1), fullCount = Math.floor(fIdx), frac = fIdx - fullCount;
    const pxPts = [], normals = [], wts = [], rag = [];
    for (let i = 0; i <= fullCount && i < total; i++) { pxPts.push(src[i]); normals.push(full.normals[i]); wts.push(cut.widths[i]); rag.push(cut.ragged[i]); }
    if (fullCount < total - 1 && frac > 0.001) { pxPts.push({ x: lerp(src[fullCount].x, src[fullCount+1].x, frac), y: lerp(src[fullCount].y, src[fullCount+1].y, frac) }); normals.push(full.normals[fullCount]); wts.push(lerp(cut.widths[fullCount], cut.widths[fullCount+1], frac)); rag.push(lerp(cut.ragged[fullCount], cut.ragged[fullCount+1], frac)); }
    if (pxPts.length < 2) return null;
    return { p, eased, count: pxPts.length, pxPts, normals, wts, rag, maxHW: cut.baseW * full.minDim * 0.5 * (0.28 + 0.72 * easeOutCubic(clamp(openP, 0, 1))), minDim: full.minDim };
  }
  function traceGash(tc, geom, scale, offX, offY, useRagged) {
    const { count, pxPts, normals, wts, rag, maxHW, p } = geom; tc.beginPath();
    for (let i = 0; i < count; i++) { const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.64) : 1, hw = maxHW * wts[i] * scale * tip * (useRagged ? 1 + rag[i] : 1); if (i === 0) tc.moveTo(pxPts[i].x + normals[i].x*hw + offX, pxPts[i].y + normals[i].y*hw + offY); else tc.lineTo(pxPts[i].x + normals[i].x*hw + offX, pxPts[i].y + normals[i].y*hw + offY); }
    for (let i = count - 1; i >= 0; i--) { const tip = (p < 0.99 && i >= count - 2) ? (i === count - 1 ? 0.08 : 0.64) : 1, hw = maxHW * wts[i] * scale * tip * (useRagged ? 1 - rag[i] : 1); tc.lineTo(pxPts[i].x - normals[i].x*hw + offX, pxPts[i].y - normals[i].y*hw + offY); }
    tc.closePath();
  }
  function eraseOldBloodInsideCut(cut) {
    if (dripCanvas.width === 0 || dripCanvas.height === 0) return; const geom = sliceGeom(cut, 1, 1, dripCanvas.width, dripCanvas.height); if (!geom) return;
    dripCtx.save(); dripCtx.globalCompositeOperation = 'destination-out'; dripCtx.globalAlpha = 1; traceGash(dripCtx, geom, 0.92, 0, 0, true); dripCtx.fill(); dripCtx.restore();
  }
  function eraseBloodSegment(a, b, widthNorm) {
    const w = dripCanvas.width, h = dripCanvas.height; if (w === 0 || h === 0) return;
    dripCtx.save(); dripCtx.globalCompositeOperation = 'destination-out'; dripCtx.lineCap = 'round'; dripCtx.strokeStyle = 'rgba(0,0,0,1)';
    dripCtx.lineWidth = Math.max(2, widthNorm * Math.min(w, h) * 0.85); dripCtx.beginPath(); dripCtx.moveTo(a.x * w, a.y * h); dripCtx.lineTo(b.x * w, b.y * h); dripCtx.stroke(); dripCtx.restore();
  }
  function eraseDripStreak(trail, endR) {
    if (!trail || trail.length === 0) return; const w = dripCanvas.width, h = dripCanvas.height, minDim = Math.min(w, h); if (w === 0 || h === 0) return;
    const lw = Math.max(10 * dpr, (endR || 0.005) * 4.4 * minDim);
    dripCtx.save(); dripCtx.globalCompositeOperation = 'destination-out'; dripCtx.lineCap = 'round'; dripCtx.lineJoin = 'round';
    dripCtx.strokeStyle = 'rgba(0,0,0,1)'; dripCtx.lineWidth = lw; dripCtx.beginPath(); dripCtx.moveTo(trail[0].x * w, trail[0].y * h);
    for (let i = 1; i < trail.length; i++) dripCtx.lineTo(trail[i].x * w, trail[i].y * h); dripCtx.stroke();
    const last = trail[trail.length - 1]; dripCtx.fillStyle = 'rgba(0,0,0,1)'; dripCtx.beginPath(); dripCtx.arc(last.x * w, last.y * h, Math.max(lw * 0.72, (endR || 0.005) * 2.2 * minDim), 0, Math.PI * 2); dripCtx.fill(); dripCtx.restore();
  }
  function severActiveDripsBySegment(a, b, cutObj) {
    for (let i = activeDrips.length - 1; i >= 0; i--) {
      const d = activeDrips[i]; if (cutObj && d.slashId === cutObj.id) continue;
      const full = d.trail.concat([{ x: d.x, y: d.y, r: d.r }]);
      for (let k = 0; k < full.length - 1; k++) {
        const hit = segIntersect(a, b, full[k], full[k + 1]); if (!hit) continue;
        const upper = full.slice(0, k + 1).concat([{ x: hit.x, y: hit.y, r: full[k].r }]);
        if (upper.length >= 2) { const parent = slashHistory.find((s) => s.id === d.slashId); if (parent && parent.completedDrips.length < 6) parent.completedDrips.push({ trail: upper, endR: full[k].r }); renderBatchedTrail(dripCtx, TONES[d.tone] || TONES.arterial, upper, null, full[k].r, 0.36, dripCanvas.width, dripCanvas.height); }
        const padY = Math.max(0.012, (cutObj ? cutObj.baseW : 0.022) * 0.56), below = full.slice(k + 1).filter((pt) => pt.y > hit.y + padY * 0.45);
        if (d.y > hit.y + padY * 0.5) { d.trail = [{ x: hit.x, y: Math.min(0.98, hit.y + padY), r: d.r }].concat(below); d.lastRecX = d.x; d.lastRecY = d.y; d.guideCut = null; d.slashId = -1; }
        else activeDrips.splice(i, 1);
        if (cutObj && hasClearance(cutObj.bleedNodes, hit.x, hit.y, 0.028)) cutObj.bleedNodes.push({ t: 0.5, x: hit.x, y: Math.min(0.97, hit.y + padY * 0.7), r: d.r * 0.9, maxR: Math.max(d.r * 1.15, 0.0065), growDelay: 0.05, growRate: 1.0, willDrip: true, slideInside: false, dripped: false });
        break;
      }
    }
  }
  function severActiveDripsByCut(cutObj) { for (let i = 0; i < cutObj.points.length - 1; i++) severActiveDripsBySegment(cutObj.points[i], cutObj.points[i + 1], cutObj); }
  function renderOpticalBead(tc, toneObj, bx, by, rPx, wetness) {
    if (rPx < 0.8) return;
    if (rPx < 3.4) { tc.fillStyle = rgb(mixRgb(toneObj.dried, toneObj.mid, wetness), 0.94); tc.beginPath(); tc.arc(bx, by, rPx, 0, Math.PI * 2); tc.fill(); return; }
    tc.save(); tc.fillStyle = 'rgba(18,2,4,' + (0.34 + wetness*0.14).toFixed(3) + ')'; tc.beginPath(); tc.ellipse(bx+rPx*0.14, by+rPx*0.32, rPx*0.98, rPx*0.92, 0, 0, Math.PI*2); tc.fill();
    const g = tc.createRadialGradient(bx-rPx*0.28, by-rPx*0.3, rPx*0.08, bx, by+rPx*0.12, rPx*1.25);
    g.addColorStop(0, rgb(mixRgb(toneObj.dried, toneObj.bright, wetness), 0.96)); g.addColorStop(0.58, rgb(mixRgb(toneObj.dried, toneObj.mid, Math.max(0.3, wetness)), 0.97)); g.addColorStop(1, rgb(toneObj.deep, 0.98));
    tc.fillStyle = g; tc.beginPath(); tc.ellipse(bx, by+rPx*0.1, rPx*0.95, rPx*1.1, 0, 0, Math.PI*2); tc.fill();
    if (wetness > 0.1) { tc.fillStyle = rgb(toneObj.bright, 0.24+wetness*0.32); tc.beginPath(); tc.ellipse(bx+rPx*0.06, by+rPx*0.54, rPx*0.48, rPx*0.24, 0, 0, Math.PI*2); tc.fill(); }
    tc.fillStyle = rgb(toneObj.glint, 0.34+wetness*0.52); tc.beginPath(); tc.ellipse(bx-rPx*0.3, by-rPx*0.28, Math.max(0.65,rPx*0.32), Math.max(0.45,rPx*0.18), -0.65, 0, Math.PI*2); tc.fill(); tc.restore();
  }
  function drawCrossingMerge(tc, cr, fillStyle, alpha, scale, w, h, minDim) {
    const cx = cr.x * w, cy = cr.y * h, r = Math.max(2, cr.r * minDim * scale * 0.9);
    tc.save(); tc.translate(cx, cy); tc.rotate(cr.midA); tc.scale(1.16, 0.8);
    const rg = tc.createRadialGradient(0, 0, r * 0.12, 0, 0, r); rg.addColorStop(0, fillStyle); rg.addColorStop(0.68, fillStyle); rg.addColorStop(1, 'rgba(0,0,0,0)');
    tc.globalAlpha = alpha * 0.95; tc.fillStyle = rg; tc.beginPath(); tc.arc(0, 0, r, 0, Math.PI * 2); tc.fill(); tc.restore();
  }

  // 6-LAYER ANATOMICAL WOUND DEPTH (baked once settled -> zero ongoing FPS cost!)
  function drawRimPlane(tc, cut, geom, wetness) {
    const toneObj = TONES[cut.tone] || TONES.arterial, midCol = mixRgb(toneObj.dried, toneObj.mid, wetness), surf = SKIN_COLORS[settings.skinColor], { count, pxPts, normals, wts, maxHW } = geom;
    tc.save();
    // 1. Subdermal bruise & tension halo
    tc.globalAlpha = 0.24 * cut.alpha; tc.fillStyle = rgb(toneObj.bruise); traceGash(tc, geom, 1.9, 0, 0, false); tc.fill();
    // 2. Rolled lip edge shadow
    tc.globalAlpha = (0.28 + wetness*0.12) * cut.alpha; tc.fillStyle = rgb(midCol); traceGash(tc, geom, 1.32, 0, 0.65*dpr, true); tc.fill();
    // 3. Parted beveled skin lip highlight + pale dermis edge
    tc.strokeStyle = surf.rimLight; tc.lineWidth = Math.max(1.1*dpr, maxHW*0.22); tc.lineCap = 'round'; tc.globalAlpha = (1 - displayDarkness/150) * 0.88; tc.beginPath();
    for (let i = 1; i < count - 1; i++) { const hw = maxHW*wts[i]*1.12; if (i === 1) tc.moveTo(pxPts[i].x + normals[i].x*hw + 0.7*dpr, pxPts[i].y + normals[i].y*hw + 1.1*dpr); else tc.lineTo(pxPts[i].x + normals[i].x*hw + 0.7*dpr, pxPts[i].y + normals[i].y*hw + 1.1*dpr); }
    tc.stroke();
    if (cut.tone !== 'sumi' && displayDarkness < 74) {
      tc.globalAlpha = 0.72 * cut.alpha; tc.fillStyle = rgb(surf.dermis); traceGash(tc, geom, 1.07, 0, 0, true); tc.fill();
      // Upper-left overhang cast shadow inside cut lip for 3D depth
      tc.globalAlpha = 0.42 * cut.alpha; tc.fillStyle = 'rgba(28,8,10,0.85)'; traceGash(tc, geom, 0.98, 0.55*dpr, 0.65*dpr, true); tc.fill();
    }
    tc.restore();
  }
  function drawCleftPlane(tc, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial, surf = SKIN_COLORS[settings.skinColor];
    const wetCol = mixRgb(toneObj.dried, toneObj.fresh, wetness), midCol = mixRgb(toneObj.dried, toneObj.mid, wetness);
    const { count, pxPts, normals, wts, maxHW, eased, minDim } = geom;
    tc.save();
    // 4. Exposed pinkish-red subcutaneous tissue wall lining inside the split
    if (cut.tone !== 'sumi') {
      tc.globalAlpha = 0.94 * cut.alpha; tc.fillStyle = rgb(mixRgb(toneObj.dried, surf.tissue, 0.72)); traceGash(tc, geom, 0.94, 0, 0, true); tc.fill();
      // 5. Subtle striated fascia/tissue fibers inside wider cuts so interior feels solid & real!
      if (maxHW > 3.2 * dpr && count > 4) {
        tc.strokeStyle = rgb(mixRgb(surf.dermis, toneObj.mid, 0.55), 0.36); tc.lineWidth = Math.max(0.65*dpr, maxHW*0.09); tc.lineCap = 'round'; tc.beginPath();
        for (let i = 1; i < count - 1; i += 2) {
          const hw = maxHW * wts[i] * 0.86;
          tc.moveTo(pxPts[i].x + normals[i].x * hw, pxPts[i].y + normals[i].y * hw);
          tc.lineTo(pxPts[i].x - normals[i].x * hw * 0.9, pxPts[i].y - normals[i].y * hw * 0.9);
        }
        tc.stroke();
      }
    }
    // 6. Wet glossy arterial pool filling lower trough
    tc.globalAlpha = 0.92 * cut.alpha; tc.fillStyle = rgb(wetCol); traceGash(tc, geom, 0.76, -0.35*dpr, 0.3*dpr, true); tc.fill();
    tc.globalAlpha = 0.84 * cut.alpha; tc.fillStyle = rgb(midCol); traceGash(tc, geom, 0.6, -0.45*dpr, -0.25*dpr, true); tc.fill();
    // Instant seamless crossing merge right as the blade crosses
    for (let c = 0; c < cut.crossings.length; c++) { const cr = cut.crossings[c]; if (eased < cr.t) continue; const rev = clamp((eased - cr.t) * 18 + 0.25, 0, 1); drawCrossingMerge(tc, cr, rgb(wetCol), 0.96*rev, 0.9*rev, w, h, minDim); }
    tc.restore();
  }
  function drawCorePlane(tc, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial, { count, pxPts, normals, wts, maxHW, minDim, p, eased } = geom;
    tc.save();
    // Deep stepped inner shadow cavity & central organic clot slit
    tc.globalAlpha = 0.94 * cut.alpha; tc.fillStyle = rgb(mixRgb(toneObj.mid, toneObj.deep, 0.75)); traceGash(tc, geom, 0.44, 0, 0, true); tc.fill();
    tc.globalAlpha = 0.96 * cut.alpha; tc.fillStyle = rgb(toneObj.deep); traceGash(tc, geom, 0.26, 0, 0, false); tc.fill();
    tc.strokeStyle = 'rgba(5,1,2,0.94)'; tc.lineWidth = Math.max(0.75*dpr, maxHW*0.08); tc.lineCap = 'round'; tc.beginPath();
    for (let i = 0; i < count; i++) { if (i === 0) tc.moveTo(pxPts[i].x, pxPts[i].y); else tc.lineTo(pxPts[i].x, pxPts[i].y); } tc.stroke();
    for (let c = 0; c < cut.crossings.length; c++) { const cr = cut.crossings[c]; if (eased < cr.t) continue; const rev = clamp((eased - cr.t) * 18 + 0.25, 0, 1); drawCrossingMerge(tc, cr, rgb(toneObj.deep), 0.96*rev, 0.56*rev, w, h, minDim); }
    // Twin curved wet specular highlights
    if (wetness > 0.08 && count > 4) {
      const sI = Math.floor(count*0.14), eI = Math.max(sI+1, Math.floor(count*0.84));
      tc.strokeStyle = rgb(toneObj.glint, 0.16 + wetness*0.56); tc.lineWidth = Math.max(0.75*dpr, maxHW*0.11); tc.lineCap = 'round'; tc.beginPath();
      for (let i = sI; i <= eI; i++) { const hw = maxHW*wts[i]*0.66; if (i === sI) tc.moveTo(pxPts[i].x+normals[i].x*hw, pxPts[i].y+normals[i].y*hw); else tc.lineTo(pxPts[i].x+normals[i].x*hw, pxPts[i].y+normals[i].y*hw); } tc.stroke();
      tc.strokeStyle = rgb(toneObj.bright, 0.12 + wetness*0.26); tc.lineWidth = Math.max(0.6*dpr, maxHW*0.08); tc.beginPath();
      for (let i = sI; i <= eI; i++) { const hw = maxHW*wts[i]*0.54; if (i === sI) tc.moveTo(pxPts[i].x-normals[i].x*hw, pxPts[i].y-normals[i].y*hw); else tc.lineTo(pxPts[i].x-normals[i].x*hw, pxPts[i].y-normals[i].y*hw); } tc.stroke();
    }
    if (p < 0.92 && count >= 3 && !closing) {
      const tip = pxPts[count-1], glowR = Math.max(8*dpr, maxHW*1.85), g = tc.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, glowR);
      g.addColorStop(0, 'rgba(255,244,238,0.92)'); g.addColorStop(0.32, 'rgba(220,48,56,0.44)'); g.addColorStop(1, 'rgba(140,12,20,0)');
      tc.globalAlpha = 1 - p*0.65; tc.fillStyle = g; tc.beginPath(); tc.arc(tip.x, tip.y, glowR, 0, Math.PI*2); tc.fill();
    }
    tc.restore();
  }
  function drawFluidPlane(tc, cut, geom, wetness, w, h) {
    const toneObj = TONES[cut.tone] || TONES.arterial, { minDim, eased } = geom;
    for (let i = 0; i < cut.sprayDrops.length; i++) { const dr = cut.sprayDrops[i]; if (eased < dr.t) continue; const rev = clamp((eased - dr.t)*8, 0, 1); tc.save(); tc.translate(dr.x*w, dr.y*h); tc.rotate(dr.angle); tc.globalAlpha = dr.alpha*rev; tc.fillStyle = rgb(mixRgb(toneObj.dried, i%3===0 ? toneObj.fresh : toneObj.mid, wetness)); tc.beginPath(); tc.ellipse(0, 0, dr.rx*minDim*rev, dr.ry*minDim*rev, 0, 0, Math.PI*2); tc.fill(); tc.restore(); }
    for (let i = 0; i < cut.bleedNodes.length; i++) { const bn = cut.bleedNodes[i]; if (bn.r < 0.0008 || (closing && eased < bn.t)) continue; renderOpticalBead(tc, toneObj, bn.x*w, bn.y*h, bn.r*minDim, wetness); }
  }
  function renderBatchedTrail(tc, toneObj, trail, headPt, headR, wetness, w, h) {
    if (trail.length === 0) return; const minDim = Math.min(w, h), bodyCol = mixRgb(toneObj.dried, toneObj.mid, wetness), baseW = Math.max(1.4*dpr, (trail[Math.floor(trail.length*0.5)].r || headR || 0.003)*1.9*minDim);
    tc.save(); tc.lineCap = 'round'; tc.lineJoin = 'round'; tc.strokeStyle = rgb(bodyCol, 0.92); tc.lineWidth = baseW; tc.beginPath(); tc.moveTo(trail[0].x*w, trail[0].y*h);
    for (let i = 1; i < trail.length; i++) tc.lineTo(trail[i].x*w, trail[i].y*h); if (headPt) tc.lineTo(headPt.x*w, headPt.y*h); tc.stroke();
    const specOff = baseW*0.22; tc.strokeStyle = rgb(toneObj.glint, 0.22+wetness*0.34); tc.lineWidth = Math.max(0.6*dpr, baseW*0.24);
    tc.beginPath(); tc.moveTo(trail[0].x*w-specOff, trail[0].y*h); for (let i = 1; i < trail.length; i++) tc.lineTo(trail[i].x*w-specOff, trail[i].y*h); if (headPt) tc.lineTo(headPt.x*w-specOff, headPt.y*h); tc.stroke(); tc.restore();
  }
  function renderConnectedDropHead(tc, toneObj, hx, hy, rPx) {
    tc.save(); tc.fillStyle = 'rgba(18,2,4,0.42)'; tc.beginPath(); tc.ellipse(hx+rPx*0.12, hy+rPx*0.26, rPx*1.1, rPx*1.2, 0, 0, Math.PI*2); tc.fill();
    const grad = tc.createRadialGradient(hx-rPx*0.28, hy-rPx*0.16, rPx*0.1, hx, hy+rPx*0.1, rPx*1.45);
    grad.addColorStop(0, rgb(toneObj.bright, 0.98)); grad.addColorStop(0.56, rgb(toneObj.fresh, 0.98)); grad.addColorStop(1, rgb(toneObj.deep, 0.98));
    tc.fillStyle = grad; tc.beginPath(); tc.moveTo(hx-rPx*0.72, hy-rPx*1.2); tc.quadraticCurveTo(hx-rPx*1.26, hy+rPx*0.2, hx, hy+rPx*1.16); tc.quadraticCurveTo(hx+rPx*1.26, hy+rPx*0.2, hx+rPx*0.72, hy-rPx*1.2); tc.closePath(); tc.fill();
    tc.fillStyle = rgb(toneObj.glint, 0.85); tc.beginPath(); tc.ellipse(hx-rPx*0.34, hy-rPx*0.18, Math.max(0.65,rPx*0.32), Math.max(0.45,rPx*0.22), -0.55, 0, Math.PI*2); tc.fill(); tc.restore();
  }
  function bakeDrip(drip) {
    const parent = slashHistory.find((s) => s.id === drip.slashId); if (parent && parent.completedDrips.length < 6) parent.completedDrips.push({ trail: drip.trail, endR: drip.r });
    const toneObj = TONES[drip.tone] || TONES.arterial, w = dripCanvas.width, h = dripCanvas.height;
    renderBatchedTrail(dripCtx, toneObj, drip.trail, null, drip.r, 0.32, w, h);
    const last = drip.trail[drip.trail.length - 1]; if (last && last.y < 0.98) renderOpticalBead(dripCtx, toneObj, last.x*w, last.y*h, drip.r*1.1*Math.min(w,h), 0.34);
    markDirty();
  }
  function bakeCut(cut) {
    const w = rimCanvas.width, h = rimCanvas.height, geom = sliceGeom(cut, 1, 1, w, h); if (!geom) return;
    drawRimPlane(rimCtx, cut, geom, 0.28); drawCleftPlane(cleftCtx, cut, geom, 0.28, w, h); drawCorePlane(coreCtx, cut, geom, 0.28, w, h);
    dripCtx.save(); dripCtx.globalCompositeOperation = 'destination-out'; traceGash(dripCtx, geom, 0.62, 0, 0, true); dripCtx.fill(); dripCtx.restore();
    drawFluidPlane(dripCtx, cut, geom, 0.28, w, h); cut.baked = true; markCutsDirty();
  }
  function clearPlanes() { const w = rimCanvas.width, h = rimCanvas.height; rimCtx.clearRect(0,0,w,h); cleftCtx.clearRect(0,0,w,h); coreCtx.clearRect(0,0,w,h); dripCtx.clearRect(0,0,w,h); cutCompCtx.clearRect(0,0,w,h); cutsDirty = false; markDirty(); }
  function rebuildAllPlanes() {
    if (rimCanvas.width === 0 || rimCanvas.height === 0) return; clearPlanes();
    const w = rimCanvas.width, h = rimCanvas.height, minDim = Math.min(w, h);
    for (let i = 0; i < slashHistory.length; i++) {
      const s = slashHistory[i], geom = sliceGeom(s, 1, 1, w, h);
      if (s.baked && geom) {
        drawRimPlane(rimCtx, s, geom, 0.28); drawCleftPlane(cleftCtx, s, geom, 0.28, w, h); drawCorePlane(coreCtx, s, geom, 0.28, w, h);
        dripCtx.save(); dripCtx.globalCompositeOperation = 'destination-out'; traceGash(dripCtx, geom, 0.62, 0, 0, true); dripCtx.fill(); dripCtx.restore();
        drawFluidPlane(dripCtx, s, geom, 0.28, w, h);
      }
      if (s.completedDrips) {
        const toneObj = TONES[s.tone] || TONES.arterial;
        for (let d = 0; d < s.completedDrips.length; d++) { const item = s.completedDrips[d]; renderBatchedTrail(dripCtx, toneObj, item.trail, null, item.endR, 0.32, w, h); const last = item.trail[item.trail.length - 1]; if (last && last.y < 0.98) renderOpticalBead(dripCtx, toneObj, last.x*w, last.y*h, item.endR*1.1*minDim, 0.34); }
      }
    }
    markCutsDirty();
  }
  function snapshotClosingLayers() {
    const w = closingSnapCanvas.width, h = closingSnapCanvas.height; if (w === 0 || h === 0) return;
    rebuildCutComposite(); closingSnapCtx.clearRect(0, 0, w, h);
    closingSnapCtx.drawImage(cutCompCanvas, 0, 0); closingSnapCtx.drawImage(dripCanvas, 0, 0);
    for (let i = 0; i < activeSlashes.length; i++) { const s = activeSlashes[i], g = sliceGeom(s, s.progress, s.openProgress, w, h); if (!g) continue; drawRimPlane(closingSnapCtx, s, g, s.wetness); drawCleftPlane(closingSnapCtx, s, g, s.wetness, w, h); drawCorePlane(closingSnapCtx, s, g, s.wetness, w, h); drawFluidPlane(closingSnapCtx, s, g, s.wetness, w, h); }
    if (bottomPool.length > 0) { const minDim = Math.min(w, h); for (let i = 0; i < bottomPool.length; i++) { const p = bottomPool[i], tObj = TONES[p.tone] || TONES.arterial; closingSnapCtx.fillStyle = rgb(tObj.mid, 0.88); closingSnapCtx.beginPath(); closingSnapCtx.ellipse(p.x*w, h - p.r*minDim*0.16, p.r*minDim*2.2, p.r*minDim*0.82, 0, 0, Math.PI*2); closingSnapCtx.fill(); } }
    if (activeDrips.length > 0) { const minDim = Math.min(w, h); for (let i = 0; i < activeDrips.length; i++) { const d = activeDrips[i], tObj = TONES[d.tone] || TONES.arterial; renderBatchedTrail(closingSnapCtx, tObj, d.trail, { x:d.x, y:d.y }, d.r, 0.92, w, h); renderConnectedDropHead(closingSnapCtx, tObj, d.x*w, d.y*h, d.r*1.12*minDim); } }
  }

  function hasClearance(list, x, y, minDist) { for (let i = 0; i < list.length; i++) if (Math.hypot(list[i].x - x, list[i].y - y) < minDist) return false; return true; }
  function analyzeCutSlope(pts) {
    const pS = pts[0], pE = pts[pts.length-1], dy = Math.abs(pE.y - pS.y), dx = Math.abs(pE.x - pS.x);
    let lowestPt = pts[0], lowestIdx = 0; for (let i = 1; i < pts.length; i++) if (pts[i].y > lowestPt.y) { lowestPt = pts[i]; lowestIdx = i; }
    return { steepness: dy / (Math.hypot(dx, dy) + 1e-6), slopeDir: pE.y >= pS.y ? 1 : -1, lowestPt, lowestIdx };
  }
  function buildCutData(normPoints, style, speedFactor, widthMul) {
    const n = normPoints.length, depth = settings.depthScale * (widthMul || 1), bias = 0.28 + Math.random()*0.18, taperExp = style === 'scalpel' ? 1.55 : style === 'cleave' ? 1.05 : 1.24;
    const wobFreq = 11 + Math.random()*11, wobPhase = Math.random()*Math.PI*2, widths = [], ragged = []; let lenSum = 0;
    for (let i = 0; i < n; i++) { const t = n <= 1 ? 0.5 : i / (n - 1); if (i > 0) lenSum += Math.hypot(normPoints[i].x - normPoints[i-1].x, normPoints[i].y - normPoints[i-1].y); const s = clamp(t < bias ? t/bias : (1-t)/(1-bias), 0, 1), env = Math.sin(t*Math.PI); widths.push(Math.max(0.015, Math.pow(Math.sin(s*Math.PI/2), taperExp) * (1 + Math.sin(t*wobFreq+wobPhase)*0.1*env))); ragged.push((Math.random()-0.5)*0.26*env); }
    let baseW = style === 'scalpel' ? 0.01+Math.random()*0.004 : style === 'knife' ? 0.0175+Math.random()*0.006 : style === 'cleave' ? 0.04+Math.random()*0.015 : style === 'claw' ? 0.017+Math.random()*0.007 : 0.025+Math.random()*0.009;
    baseW *= depth * clamp(1.16 - speedFactor*0.22, 0.78, 1.3);
    const bbox = calcBBox(normPoints, baseW*1.8), crossings = findCrossings(normPoints, baseW, bbox), slope = analyzeCutSlope(normPoints), flowCfg = FLOW_CONFIG[settings.bloodFlow], sprayDrops = [];
    if (settings.velocitySpray && flowCfg.sprayMul > 0) {
      const targetS = Math.round((style === 'cleave' ? 12 : style === 'scalpel' ? 4 : 8) * flowCfg.sprayMul);
      for (let a = 0; a < targetS*3 && sprayDrops.length < targetS; a++) {
        const idx = 2 + Math.floor(Math.random()*Math.max(1, n-4)), p = normPoints[idx], prev = normPoints[Math.max(0,idx-1)], next = normPoints[Math.min(n-1,idx+1)];
        const tx = next.x - prev.x, ty = next.y - prev.y, ln = Math.hypot(tx, ty) || 1, side = Math.random()<0.5 ? -1 : 1;
        const sx = p.x + (tx/ln)*(Math.random()-0.15)*0.08*clamp(speedFactor,0.6,1.5) + (-ty/ln)*side*(0.012+Math.random()*0.056), sy = p.y + (ty/ln)*(Math.random()-0.15)*0.08*clamp(speedFactor,0.6,1.5) + (tx/ln)*side*(0.012+Math.random()*0.056);
        if (sx < 0.01 || sx > 0.99 || sy < 0.01 || sy > 0.99 || !hasClearance(sprayDrops, sx, sy, 0.02)) continue;
        sprayDrops.push({ t: idx/Math.max(1,n-1), x: sx, y: sy, angle: Math.atan2(ty*0.65+(tx/ln)*side, tx*0.65+(-ty/ln)*side), rx: (0.0022+Math.random()*0.005)*(1.2+Math.random()*0.7)*Math.sqrt(depth), ry: (0.0017+Math.random()*0.0036)*Math.sqrt(depth), alpha: 0.62+Math.random()*0.34 });
      }
    }
    const bleedNodes = [];
    if (flowCfg.beads > 0) {
      const bCount = Math.round(flowCfg.beads * (style === 'cleave' ? 1.3 : style === 'scalpel' ? 0.65 : 1));
      if (slope.steepness >= 0.44) {
        const ti = clamp(slope.lowestIdx, 0, n-1), tp = normPoints[ti];
        bleedNodes.push({ t: ti/Math.max(1,n-1), x: tp.x, y: clamp(tp.y,0.02,0.97), r:0, maxR: clamp((0.0072+Math.random()*0.005)*Math.sqrt(depth),0.005,0.014), growDelay: 0.06+Math.random()*0.14, growRate:1.35, willDrip: Math.random()<Math.min(0.95,flowCfg.dripChance+0.25), slideInside:false, dripped:false });
        const midCount = Math.max(1, bCount-1);
        for (let i = 0; i < midCount; i++) { const idx = clamp(Math.floor((0.12+(i+0.25)/midCount*0.72)*(n-1)), 1, n-2), p = normPoints[idx]; if (!hasClearance(bleedNodes, p.x, p.y, 0.04)) continue; bleedNodes.push({ t: idx/Math.max(1,n-1), x:p.x, y:p.y, r:0, maxR:(0.004+Math.random()*0.0042)*Math.sqrt(depth), growDelay:0.04+Math.random()*0.14, growRate:1.25, willDrip:Math.random()<flowCfg.dripChance*0.78, slideInside:true, pathIdx:idx, dripped:false }); }
      } else {
        const slot = 0.78 / Math.max(1, bCount);
        for (let i = 0; i < bCount; i++) { const t = 0.1 + slot*(i+0.15+Math.random()*0.66), idx = clamp(Math.floor(t*(n-1)), 1, n-2), p = normPoints[idx], prev = normPoints[idx-1], next = normPoints[idx+1]; const tx = next.x - prev.x, ty = next.y - prev.y, ln = Math.hypot(tx, ty) || 1; let nx = -ty/ln, ny = tx/ln; if (ny < 0) { nx = -nx; ny = -ny; } const maxR = (0.0042+Math.random()*0.006)*(style==='cleave'?1.25:style==='scalpel'?0.65:1)*Math.sqrt(depth), bx = p.x + nx*baseW*widths[idx]*0.32, by = p.y + ny*baseW*widths[idx]*0.32; if (!hasClearance(bleedNodes, bx, by, Math.max(0.038, maxR*4.0))) continue; bleedNodes.push({ t, x:bx, y:by, r:0, maxR, growDelay:0.03+Math.random()*0.14, growRate:1.3, willDrip:Math.random()<flowCfg.dripChance, slideInside:false, dripped:false }); }
      }
      for (let c = 0; c < crossings.length; c++) { const cr = crossings[c]; if (!hasClearance(bleedNodes, cr.x, cr.y, 0.03)) continue; bleedNodes.push({ t:cr.t, x:cr.x, y:cr.y+cr.r*0.18, r:0, maxR:clamp(cr.r*0.44,0.0062,0.013), growDelay:0.03, growRate:1.5, willDrip:Math.random()<Math.min(0.92,flowCfg.dripChance+0.22), slideInside:false, dripped:false }); }
    }
    return { id: nextSlashId++, points: normPoints, widths, ragged, baseW, bbox, crossings, slope, sprayDrops, bleedNodes, completedDrips: [], tone: settings.tone, style, progress: 0, openProgress: 0, duration: style === 'cleave' ? 0.25 : style === 'scalpel' ? 0.16 : style === 'knife' ? 0.19 : 0.21, wetness: 1, inkWeight: clamp((lenSum*1.4 + baseW*13)*(style==='cleave'?1.25:1), 0.55, 2.0), alpha: 0.96, baked: false, _geom: null, _gw: 0, _gh: 0 };
  }
  function spawnDripFromNode(cut, node) {
    const flowCfg = FLOW_CONFIG[settings.bloodFlow]; if (flowCfg.maxLen <= 0) return;
    for (let i = 0; i < activeDrips.length; i++) if (Math.abs(activeDrips[i].x - node.x) < 0.026 && Math.abs(activeDrips[i].y - node.y) < 0.14) return;
    for (let i = 0; i < recentDripLanes.length; i++) if (Math.abs(recentDripLanes[i].x - node.x) < 0.024 && Math.abs(recentDripLanes[i].y - node.y) < 0.12) return;
    if (activeDrips.length >= MAX_ACTIVE_DRIPS) bakeDrip(activeDrips.shift());
    recentDripLanes.push({ x: node.x, y: node.y }); if (recentDripLanes.length > 18) recentDripLanes.shift();
    const startR = Math.max(0.0024, node.maxR*0.68);
    activeDrips.push({ slashId: cut ? cut.id : -1, tone: cut ? cut.tone : settings.tone, x: node.x, y: node.y, lastRecX: node.x, lastRecY: node.y, vx: (Math.random()-0.5)*0.003, vy: 0.022 + startR*2.0 + Math.random()*0.008, traveled: 0, maxLen: flowCfg.maxLen*(0.38+Math.random()*0.68), r: startR, startR, phase: Math.random()*Math.PI*2, guideCut: (cut && node.slideInside) ? cut : null, guideIdx: node.slideInside ? node.pathIdx : 0, trail: [{ x: node.x, y: node.y, r: startR*0.85 }] });
    if (Math.random() < 0.4) audio.drip();
  }
  function maybeSpawnLiveDrip(pt) {
    const flowCfg = FLOW_CONFIG[settings.bloodFlow]; if (flowCfg.maxLen <= 0 || flowCfg.beads <= 0) return;
    if (lastLiveDripPt && Math.hypot(pt.x - lastLiveDripPt.x, pt.y - lastLiveDripPt.y) < 0.095) return;
    if (Math.random() > Math.min(0.92, flowCfg.dripChance + 0.18)) return;
    lastLiveDripPt = { x: pt.x, y: pt.y };
    const r = (0.0044 + Math.random()*0.0038) * Math.sqrt(settings.depthScale);
    spawnDripFromNode(liveCut, { x: pt.x, y: clamp(pt.y + 0.008, 0.02, 0.96), maxR: r, slideInside: false, pathIdx: 0 });
  }
  // True gravity intercept: when falling drop meets an open cut below,
  // either roll strictly downhill inside it or pool & re-drip from its LOWER lip (never floating across or climbing up!).
  function findInterceptingCut(d) {
    for (let i = slashHistory.length - 1; i >= Math.max(0, slashHistory.length - 24); i--) {
      const c = slashHistory[i]; if (c.id === d.slashId) continue;
      if (d.x < c.bbox.minX || d.x > c.bbox.maxX || d.y < c.bbox.minY || d.y > c.bbox.maxY) continue;
      for (let k = 0; k < c.points.length; k++) {
        const pt = c.points[k];
        if (Math.hypot(pt.x - d.x, pt.y - d.y) < Math.max(0.011, c.baseW * 0.55)) {
          const prev = k > 0 ? c.points[k - 1] : null, next = k < c.points.length - 1 ? c.points[k + 1] : null;
          const goPrev = prev && prev.y > pt.y + 0.0018, goNext = next && next.y > pt.y + 0.0018;
          if (goPrev || goNext) return { mode: 'slide', cut: c, idx: k };
          return { mode: 'spill', cut: c, idx: k, lipY: Math.min(0.975, pt.y + c.baseW * 0.62) };
        }
      }
    }
    return null;
  }
  function commitCut(cut, playSound) {
    while (activeSlashes.length >= MAX_ACTIVE_CUTS) bakeCut(activeSlashes.shift());
    severActiveDripsByCut(cut); eraseOldBloodInsideCut(cut); activeSlashes.push(cut); markDirty(); slashHistory.push(cut);
    if (slashHistory.length > MAX_HISTORY) slashHistory.shift();
    slashCount += 1; inkEnergy += cut.inkWeight; settings.lifetimeSlashes += 1; saveSettings();
    if (!hasInteracted) { hasInteracted = true; canvasHint.classList.add('is-hidden'); }
    undoBtn.disabled = slashHistory.length === 0;
    if (playSound) audio.slash(clamp(cut.inkWeight*0.72, 0.45, 1.25), cut.style, cut.crossings.length > 0);
    if (settings.darknessPace > 0 && !reachedComplete && getTargetDarkness() >= 100) { reachedComplete = true; completeBadge.classList.add('is-visible'); audio.bell(true); haptic([24,48,30]); showToast('Total darkness reached'); }
  }
  function spawnUserStroke(rawNormPoints, speedFactor, isTap) {
    const style = settings.brushStyle, segments = isTap ? [{ pts: rawNormPoints, widthMul: 1 }] : splitSmartStroke(rawNormPoints);
    segments.forEach((seg, segIdx) => {
      const smooth = isTap ? seg.pts : resamplePath(smoothRawPath(seg.pts), Math.max(12, Math.min(24, seg.pts.length + 6)));
      if (style === 'claw') {
        const p0 = smooth[0], pL = smooth[smooth.length-1], tx = pL.x - p0.x, ty = pL.y - p0.y, ln = Math.hypot(tx, ty) || 1, nx = -ty/ln, ny = tx/ln, gap = 0.048*Math.sqrt(settings.depthScale);
        [-1, 0, 1].forEach((off, idx) => { const shifted = smooth.map((pt) => ({ x: clamp(pt.x + nx*off*gap, 0, 1), y: clamp(pt.y + ny*off*gap, 0, 1) })); const go = () => commitCut(buildCutData(shifted, 'claw', speedFactor, seg.widthMul), idx===0 && segIdx===0); if (idx===0 && segIdx===0) go(); else pendingQueue.push({ delay: segIdx*0.045 + idx*0.032, fn: go }); });
        return;
      }
      const go = () => commitCut(buildCutData(smooth, style, speedFactor, seg.widthMul), segIdx === 0);
      if (segIdx === 0) go(); else pendingQueue.push({ delay: segIdx*0.055, fn: go });
    });
    if (style === 'claw') { shakeMag = Math.max(shakeMag, 3.0); haptic([12,22,16]); }
    else if (style === 'cleave') { shakeMag = Math.max(shakeMag, 4.2); haptic([18,18,12]); }
    else haptic(style === 'scalpel' ? 8 : 12);
  }
  function makeAutoLine(origin) {
    const c = origin || { x: 0.22+Math.random()*0.56, y: 0.18+Math.random()*0.64 }, ang = (Math.random()<0.5 ? -1 : 1) * Math.PI * (0.14+Math.random()*0.3), len = 0.32+Math.random()*0.36;
    const dx = Math.cos(ang)*len*0.5, dy = Math.sin(ang)*len*0.5, p0 = { x: c.x-dx, y: c.y-dy }, p2 = { x: c.x+dx, y: c.y+dy };
    const c0 = (p0.x<0||p0.x>1||p0.y<0||p0.y>1) ? clipSegmentToEdge(c, p0) : p0, c2 = (p2.x<0||p2.x>1||p2.y<0||p2.y>1) ? clipSegmentToEdge(c, p2) : p2;
    const pts = []; for (let i = 0; i < 20; i++) { const t = i/19; pts.push({ x: lerp(c0.x,c2.x,t), y: lerp(c0.y,c2.y,t) }); } return pts;
  }
  function getTargetDarkness() { return settings.darknessPace <= 0 ? 0 : clamp((inkEnergy / settings.darknessPace)*100, 0, 100); }

  function renderComposite(dt) {
    if (canvas.width === 0 || canvas.height === 0) return;
    const w = canvas.width, h = canvas.height, dark01 = displayDarkness/100;
    const rx = shakeMag > 0.05 ? (Math.random()-0.5)*shakeMag*dpr : 0, ry = shakeMag > 0.05 ? (Math.random()-0.5)*shakeMag*dpr : 0;
    shakeMag *= Math.exp(-dt*24); if (shakeMag < 0.05) shakeMag = 0;
    ctx.save(); ctx.translate(rx, ry); ctx.drawImage(paperCanvas, 0, 0);
    if (dark01 > 0.002) {
      const wash = ctx.createRadialGradient(w*0.5, h*0.45, w*0.06, w*0.5, h*0.5, Math.max(w,h)*0.88);
      wash.addColorStop(0, 'rgba('+Math.round(lerp(116,26,dark01))+','+Math.round(lerp(82,13,dark01))+','+Math.round(lerp(62,15,dark01))+','+(dark01*0.84).toFixed(3)+')');
      wash.addColorStop(1, 'rgba(12,6,7,'+(dark01*0.94).toFixed(3)+')'); ctx.fillStyle = wash; ctx.fillRect(0, 0, w, h);
    }
    if (closing) {
      const t = clamp(closeElapsed / CLOSE_DURATION, 0, 1);
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - easeInOutCubic(t)); ctx.drawImage(closingSnapCanvas, 0, 0); ctx.restore();
    } else {
      const geoms = []; for (let i = 0; i < activeSlashes.length; i++) { const s = activeSlashes[i], g = sliceGeom(s, s.progress, s.openProgress, w, h); if (g) geoms.push({ s, g }); }
      rebuildCutComposite();
      for (let i = 0; i < geoms.length; i++) drawRimPlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness);
      // Dried drips drawn BEFORE fresh open cut clefts/cores so blood sits naturally underneath open cuts!
      ctx.drawImage(dripCanvas, 0, 0);
      ctx.drawImage(cutCompCanvas, 0, 0);
      for (let i = 0; i < geoms.length; i++) drawCleftPlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
      for (let i = 0; i < geoms.length; i++) drawCorePlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
      if (bottomPool.length > 0) { const minDim = Math.min(w, h); ctx.save(); for (let i = 0; i < bottomPool.length; i++) { const p = bottomPool[i], tObj = TONES[p.tone] || TONES.arterial; ctx.fillStyle = rgb(tObj.mid, 0.88); ctx.beginPath(); ctx.ellipse(p.x*w, h - p.r*minDim*0.16, p.r*minDim*2.2, p.r*minDim*0.82, 0, 0, Math.PI*2); ctx.fill(); } ctx.restore(); }
      for (let i = 0; i < geoms.length; i++) drawFluidPlane(ctx, geoms[i].s, geoms[i].g, geoms[i].s.wetness, w, h);
      if (activeDrips.length > 0) { const minDim = Math.min(w, h); for (let i = 0; i < activeDrips.length; i++) { const d = activeDrips[i], tObj = TONES[d.tone] || TONES.arterial; renderBatchedTrail(ctx, tObj, d.trail, { x:d.x, y:d.y }, d.r, 0.92, w, h); renderConnectedDropHead(ctx, tObj, d.x*w, d.y*h, d.r*1.12*minDim); } }
    }
    if (pointer.active && pointer.points.length >= 2) {
      const toneObj = TONES[settings.tone], baseW = (settings.brushStyle==='cleave' ? 8 : settings.brushStyle==='scalpel' ? 2.2 : 4.5)*dpr*settings.depthScale;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rgb(toneObj.bright, 0.72); ctx.lineWidth = Math.max(1.4*dpr, baseW*0.65);
      ctx.beginPath(); ctx.moveTo(pointer.points[0].x*w, pointer.points[0].y*h); for (let i = 1; i < pointer.points.length; i++) ctx.lineTo(pointer.points[i].x*w, pointer.points[i].y*h); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function updateStatsDOM() {
    if (slashCount !== lastShownCount) { lastShownCount = slashCount; slashCountEl.textContent = slashCount.toLocaleString(); }
    const rDark = Math.round(displayDarkness); if (rDark !== lastShownDark) { lastShownDark = rDark; darknessValueEl.innerHTML = rDark + '<small>%</small>'; }
    lifetimeCountEl.textContent = settings.lifetimeSlashes.toLocaleString();
  }
  function mergeNearbyDrips() {
    for (let i = activeDrips.length - 1; i >= 0; i--) {
      const a = activeDrips[i];
      for (let j = i - 1; j >= 0; j--) {
        const b = activeDrips[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r)*1.85 + 0.008) {
          const keep = a.y >= b.y ? a : b, drop = a.y >= b.y ? b : a, di = a.y >= b.y ? j : i;
          keep.r = Math.min(0.0135, Math.hypot(keep.r, drop.r)*0.86); keep.startR = Math.max(keep.startR, keep.r);
          keep.maxLen = Math.min(0.86, keep.maxLen + drop.maxLen*0.25); keep.vy = Math.min(0.055, Math.max(keep.vy, drop.vy)*1.15);
          bakeDrip(drop); activeDrips.splice(di, 1); if (di === i) break;
        }
      }
    }
  }
  function tick(now) {
    rafId = 0; if (isPageHidden) return;
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000)); lastFrameTime = now;
    const musicPulsing = Boolean(settings.diskPulse && settings.showDisk && musicState.hasTrack && !bgAudio.paused);
    if (musicPulsing) updateDiskPulse(now);
    let canvasWork = false;
    if (closing) {
      if (!paused) {
        canvasWork = true; closeElapsed += dt; inkEnergy = closeStartEnergy * (1 - easeInOutCubic(clamp(closeElapsed / CLOSE_DURATION, 0, 1)));
        if (closeElapsed >= CLOSE_DURATION) { closing = false; closeElapsed = 0; closingSnapCtx.clearRect(0, 0, closingSnapCanvas.width, closingSnapCanvas.height); inkEnergy = 0; displayDarkness = 0; reachedComplete = false; completeBadge.classList.remove('is-visible'); }
      }
    } else {
      if (pendingQueue.length > 0) canvasWork = true;
      for (let i = pendingQueue.length - 1; i >= 0; i--) { pendingQueue[i].delay -= dt; if (pendingQueue[i].delay <= 0) pendingQueue.splice(i, 1)[0].fn(); }
      if (!paused && settings.autoSlash) { canvasWork = true; autoTimer -= dt; if (autoTimer <= 0) { spawnUserStroke(makeAutoLine(), 0.85, true); autoTimer = 1.1 + Math.random() * 0.7; } }
      for (let i = activeSlashes.length - 1; i >= 0; i--) {
        const s = activeSlashes[i]; if (s.isLive) { canvasWork = true; continue; }
        if (!paused || s.progress < 1) {
          canvasWork = true;
          if (s.progress < 1) s.progress = Math.min(1, s.progress + dt / s.duration);
          if (s.progress > 0.1) s.openProgress = Math.min(1, s.openProgress + dt * 3.8);
          if (!paused && s.progress >= 0.85) s.wetness = Math.max(0.28, s.wetness - dt * 1.1);
          // Immediate progressive bleeding: bead swells & drips as soon as the blade tip crosses bn.t!
          const curEased = easeOutQuart(s.progress);
          let anyPending = false;
          if (!paused) {
            for (let b = 0; b < s.bleedNodes.length; b++) {
              const bn = s.bleedNodes[b];
              if (curEased < bn.t) { anyPending = true; continue; }
              if (bn.growDelay > 0) { bn.growDelay -= dt; anyPending = true; continue; }
              if (bn.r < bn.maxR) { bn.r = Math.min(bn.maxR, bn.r + bn.maxR * bn.growRate * dt); anyPending = true; }
              else if (bn.willDrip && !bn.dripped) { bn.dripped = true; spawnDripFromNode(s, bn); }
            }
          }
          if (s.progress >= 1 && s.openProgress >= 1 && s.wetness <= 0.29 && !anyPending) { bakeCut(s); activeSlashes.splice(i, 1); }
        }
      }
      if (!paused && activeDrips.length > 0) {
        canvasWork = true;
        for (let i = activeDrips.length - 1; i >= 0; i--) {
          const d = activeDrips[i], subSteps = clamp(Math.ceil((d.vy * dt) / 0.005), 1, 4), subDt = dt / subSteps; let finished = false;
          for (let st = 0; st < subSteps; st++) {
            d.phase += subDt * 3.8; const slip = 0.38 + 0.62 * Math.pow(Math.sin(d.phase) * 0.5 + 0.5, 1.5);
            if (d.guideCut) {
              // TRUE GRAVITY: pick strictly LOWER neighbor along the cut — NEVER climb uphill on curves/circles!
              const gCut = d.guideCut, pts = gCut.points, idx = d.guideIdx;
              const prev = idx > 0 ? pts[idx - 1] : null, next = idx < pts.length - 1 ? pts[idx + 1] : null;
              let bestIdx = -1, bestY = d.y + 0.0012;
              if (prev && prev.y > bestY) { bestY = prev.y; bestIdx = idx - 1; }
              if (next && next.y > bestY) { bestY = next.y; bestIdx = idx + 1; }
              if (bestIdx >= 0) {
                const tp = pts[bestIdx], dx = tp.x - d.x, dy = tp.y - d.y, dist = Math.hypot(dx, dy), mv = d.vy * 1.15 * subDt;
                if (dist <= mv) { d.x = tp.x; d.y = tp.y; d.guideIdx = bestIdx; } else { d.x += (dx / dist) * mv; d.y += (dy / dist) * mv; }
                d.traveled += mv * 0.45;
              } else {
                // Reached lowest point of curve/circle -> detach cleanly and drop straight downward under gravity!
                d.guideCut = null;
              }
            } else {
              const stepY = d.vy * slip * subDt; d.vx += (Math.random() - 0.5) * 0.004 * subDt * 8; d.vx *= 0.92;
              d.x = clamp(d.x + d.vx * subDt * 3.5, 0.02, 0.98); d.y += stepY; d.traveled += stepY;
              const hit = findInterceptingCut(d);
              if (hit) {
                if (hit.mode === 'slide') { d.guideCut = hit.cut; d.guideIdx = hit.idx; d.slashId = hit.cut.id; }
                else {
                  // Flat cut underneath: end upper trail at top rim & spill realistically from bottom lip!
                  d.trail.push({ x: d.x, y: d.y, r: d.r });
                  const spillY = hit.lipY, spillR = Math.min(0.012, d.r * 1.05);
                  bakeDrip(d); activeDrips.splice(i, 1);
                  if (hit.cut.bleedNodes.length < 14 && hasClearance(hit.cut.bleedNodes, d.x, spillY, 0.022)) {
                    hit.cut.bleedNodes.push({ t: 0, x: d.x, y: spillY, r: spillR * 0.7, maxR: spillR, growDelay: 0.08, growRate: 1.4, willDrip: true, slideInside: false, dripped: false });
                  } else spawnDripFromNode(hit.cut, { x: d.x, y: spillY, maxR: spillR, slideInside: false, pathIdx: 0 });
                  finished = true; break;
                }
              }
            }
            d.r = d.startR * (1 - clamp(d.traveled / d.maxLen, 0, 1) * 0.36);
            if (Math.hypot(d.x - d.lastRecX, d.y - d.lastRecY) >= 0.0055) { d.lastRecX = d.x; d.lastRecY = d.y; d.trail.push({ x: d.x, y: d.y, r: d.r }); }
            if (d.y >= 0.982) {
              d.trail.push({ x: d.x, y: 0.982, r: d.r }); let merged = false;
              for (let p = 0; p < bottomPool.length; p++) if (Math.abs(bottomPool[p].x - d.x) < 0.036) { bottomPool[p].r = Math.min(0.024, bottomPool[p].r + d.startR * 0.35); merged = true; break; }
              if (!merged) { bottomPool.push({ x: d.x, r: d.startR * 1.15, tone: d.tone }); if (bottomPool.length > 30) bottomPool.shift(); }
              if (Math.random() < 0.3) audio.drip(); finished = true; break;
            }
            if (d.traveled >= d.maxLen) { d.trail.push({ x: d.x, y: d.y, r: d.r }); finished = true; break; }
          }
          if (finished && activeDrips[i] === d) { bakeDrip(d); activeDrips.splice(i, 1); }
        }
        if (activeDrips.length >= 2) mergeNearbyDrips();
      }
    }
    const targetDark = getTargetDarkness();
    if (Math.abs(displayDarkness - targetDark) > 0.06) { displayDarkness = lerp(displayDarkness, targetDark, Math.min(1, dt * (closing ? 9 : 3.2))); canvasWork = true; }
    else displayDarkness = targetDark;
    if (shakeMag > 0.05 || pointer.active) canvasWork = true;
    if (needsDraw || canvasWork) { needsDraw = false; applyTheme(displayDarkness / 100); updateStatsDOM(); renderComposite(dt); }
    if (!isPageHidden && (canvasWork || musicPulsing)) rafId = requestAnimationFrame(tick);
    else lastFrameTime = 0;
  }

  function showToast(msg) { toastEl.textContent = msg; toastEl.classList.add('is-visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2100); }
  function cancelPointer() { if (liveCut) { activeSlashes = activeSlashes.filter((s) => s !== liveCut); liveCut = null; lastLiveDripPt = null; } pointer.active = false; pointer.id = null; pointer.points = []; markDirty(); }
  function clearInstant() {
    cancelPointer(); closing = false; closeElapsed = 0; pendingQueue = []; activeSlashes = []; activeDrips = [];
    recentDripLanes = []; bottomPool = []; slashHistory = []; slashCount = 0; inkEnergy = 0; displayDarkness = 0;
    reachedComplete = false; undoBtn.disabled = true; lastShownCount = -1; lastShownDark = -1;
    completeBadge.classList.remove('is-visible'); closingSnapCtx.clearRect(0, 0, closingSnapCanvas.width, closingSnapCanvas.height);
    clearPlanes(); applyTheme(0); updateStatsDOM(); markDirty();
  }
  function undoLastCut() {
    if (closing || slashHistory.length === 0) return; cancelPointer();
    const rem = slashHistory.pop(); activeSlashes = activeSlashes.filter((s) => s.id !== rem.id); activeDrips = activeDrips.filter((d) => d.slashId !== rem.id);
    slashCount = Math.max(0, slashCount - 1); inkEnergy = Math.max(0, inkEnergy - rem.inkWeight);
    if (slashHistory.length === 0) { bottomPool = []; slashCount = 0; inkEnergy = 0; }
    reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100; completeBadge.classList.toggle('is-visible', reachedComplete); undoBtn.disabled = slashHistory.length === 0;
    rebuildAllPlanes(); audio.click(); haptic(8);
  }
  function clearSlashes() {
    if (closing) return; cancelPointer();
    if (slashCount === 0 && activeSlashes.length === 0 && activeDrips.length === 0) { audio.click(); showToast('Surface is clean'); return; }
    snapshotClosingLayers(); pendingQueue = []; activeSlashes = []; activeDrips = []; recentDripLanes = []; bottomPool = []; slashHistory = []; liveCut = null;
    slashCount = 0; undoBtn.disabled = true; clearPlanes(); closing = true; closeElapsed = 0; closeStartEnergy = inkEnergy;
    audio.sealClose(); haptic([10, 20, 8]); markDirty();
  }
  function resetExperience() {
    cancelPointer(); const hadInk = slashCount > 0 || activeSlashes.length > 0 || activeDrips.length > 0; if (hadInk) snapshotClosingLayers();
    settings = { ...DEFAULT_SETTINGS, lifetimeSlashes: 0 }; saveSettings(); paused = false; hasInteracted = false;
    slashHistory = []; activeSlashes = []; activeDrips = []; recentDripLanes = []; bottomPool = []; pendingQueue = [];
    slashCount = 0; reachedComplete = false; lastThemeKey = ''; lastShownCount = -1; lastShownDark = -1; undoBtn.disabled = true;
    buildGrainTile(); rebuildPaperCache(); clearPlanes(); completeBadge.classList.remove('is-visible'); canvasHint.classList.remove('is-hidden');
    if (hadInk) { closing = true; closeElapsed = 0; closeStartEnergy = inkEnergy; } else { closing = false; inkEnergy = 0; displayDarkness = 0; applyTheme(0); }
    syncUI(); updateStatsDOM(); audio.setVolume(settings.volume); audio.bell(false); haptic([12, 24, 12]); showToast('Experience reset'); markDirty();
  }
  function saveSnapshot() {
    try { canvas.toBlob((blob) => { if (!blob) { showToast('Could not save snapshot'); CS_LOG.error('snapshot', 'toBlob null'); return; } const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'crimson-slash-' + Date.now() + '.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => safeRevoke(url), 4000); audio.click(); showToast('Snapshot saved'); }, 'image/png'); }
    catch (e) { CS_LOG.error('snapshot', e); showToast('Could not save snapshot'); }
  }
  function setPaused(next) { paused = next; markDirty(); pauseBtn.classList.toggle('is-paused', paused); pauseBtn.setAttribute('aria-pressed', String(paused)); pausedPill.classList.toggle('is-visible', paused); audio.click(); haptic(10); }
  function syncCustomSelect(sel, valStr) {
    sel.dataset.value = valStr; const jpEl = sel.querySelector('.custom-select-trigger .cs-jp'), swEl = sel.querySelector('.custom-select-trigger .cs-swatch'), lblEl = sel.querySelector('.custom-select-trigger .cs-label');
    sel.querySelectorAll('.custom-select-option').forEach((opt) => { const m = opt.dataset.value === valStr; opt.classList.toggle('is-selected', m); opt.setAttribute('aria-selected', String(m)); if (m) { if (jpEl && opt.dataset.jp) jpEl.textContent = opt.dataset.jp; if (swEl && opt.dataset.swatch) swEl.style.background = opt.dataset.swatch; lblEl.textContent = opt.dataset.label; } });
  }
  function syncUI() {
    brandSubEl.textContent = SKIN_COLORS[settings.skinColor].name + ' · ' + BLADE_NAMES[settings.brushStyle];
    quickBladeBtn.textContent = BLADE_NAMES[settings.brushStyle]; carveModeReadout.textContent = settings.carveMode === 'live' ? 'Instant Live' : 'On Release';
    carveModePresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.mode === settings.carveMode));
    flowReadout.textContent = FLOW_CONFIG[settings.bloodFlow].label; depthSlider.value = String(settings.depthScale); depthReadout.textContent = settings.depthScale.toFixed(2) + '×';
    volSlider.value = String(settings.volume); volReadout.textContent = Math.round(settings.volume*100) + '%';
    flowPresets.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.flow === settings.bloodFlow));
    syncCustomSelect(skinColorSelect, settings.skinColor); syncCustomSelect(surfaceSelect, settings.surface); syncCustomSelect(styleSelect, settings.brushStyle);
    syncCustomSelect(toneSelect, settings.tone); syncCustomSelect(paceSelect, String(settings.darknessPace)); syncCustomSelect(audioProfileSelect, settings.audioProfile);
    statsRowEl.classList.toggle('is-hidden', !settings.showStats); smartFixToggle.setAttribute('aria-checked', String(settings.smartFix));
    showStatsToggle.setAttribute('aria-checked', String(settings.showStats)); soundToggleBtn.setAttribute('aria-pressed', String(settings.soundEnabled));
    soundSheetToggle.setAttribute('aria-checked', String(settings.soundEnabled)); hapticToggle.setAttribute('aria-checked', String(settings.hapticsEnabled));
    sprayToggle.setAttribute('aria-checked', String(settings.velocitySpray)); autoSlashToggle.setAttribute('aria-checked', String(settings.autoSlash));
    pauseBtn.classList.toggle('is-auto', settings.autoSlash); bgAudio.volume = settings.musicMuted ? 0 : settings.musicVolume; bgAudio.loop = settings.musicLoop;
    musicVolSlider.value = String(settings.musicVolume); musicVolReadout.textContent = Math.round(settings.musicVolume*100) + '%';
    musicLoopBtn.setAttribute('aria-pressed', String(settings.musicLoop)); showDiskToggle.setAttribute('aria-checked', String(settings.showDisk));
    diskPulseToggle.setAttribute('aria-checked', String(settings.diskPulse)); musicMuteToggle.setAttribute('aria-checked', String(settings.musicMuted)); syncDiskVisibility();
  }
  function closeAllSelects(except) { [skinColorSelect, surfaceSelect, styleSelect, toneSelect, paceSelect, audioProfileSelect].forEach((s) => { if (s === except) return; s.classList.remove('is-open'); s.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false'); }); }
  function wireSelect(sel, onChange) {
    const trig = sel.querySelector('.custom-select-trigger');
    trig.addEventListener('click', (e) => { e.stopPropagation(); const open = !sel.classList.contains('is-open'); closeAllSelects(sel); sel.classList.toggle('is-open', open); trig.setAttribute('aria-expanded', String(open)); audio.click(); });
    sel.querySelectorAll('.custom-select-option').forEach((opt) => { opt.addEventListener('click', () => { const v = opt.dataset.value; syncCustomSelect(sel, v); sel.classList.remove('is-open'); trig.setAttribute('aria-expanded', 'false'); audio.click(); haptic(8); onChange(v); }); });
  }
  function switchTab(which) { const m = which === 'music'; tabStudio.classList.toggle('is-active', !m); tabStudio.setAttribute('aria-selected', String(!m)); tabMusic.classList.toggle('is-active', m); tabMusic.setAttribute('aria-selected', String(m)); panelStudio.classList.toggle('is-hidden', m); panelMusic.classList.toggle('is-hidden', !m); closeAllSelects(); }
  function openSheet(t) { cancelPointer(); switchTab(t||'studio'); sheetBackdrop.classList.add('is-open'); settingsSheet.classList.add('is-open'); sheetBackdrop.setAttribute('aria-hidden','false'); settingsSheet.setAttribute('aria-hidden','false'); tuneToggleBtn.setAttribute('aria-expanded','true'); audio.click(); }
  function closeSheet() { sheetBackdrop.classList.remove('is-open'); settingsSheet.classList.remove('is-open'); sheetBackdrop.setAttribute('aria-hidden','true'); settingsSheet.setAttribute('aria-hidden','true'); tuneToggleBtn.setAttribute('aria-expanded','false'); closeAllSelects(); }
  function getNormPointRaw(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left)/r.width, y: (e.clientY - r.top)/r.height }; }
  function resamplePath(raw, targetCount) {
    if (raw.length < 2) return raw; const dists = [0]; let total = 0; for (let i = 1; i < raw.length; i++) { total += Math.hypot(raw[i].x - raw[i-1].x, raw[i].y - raw[i-1].y); dists.push(total); }
    if (total < 0.0001) return raw; const out = []; let seg = 0;
    for (let i = 0; i < targetCount; i++) { const target = (i/(targetCount-1))*total; while (seg < dists.length-2 && dists[seg+1] < target) seg++; const t = clamp((target - dists[seg])/(dists[seg+1] - dists[seg] || 1), 0, 1); out.push({ x: lerp(raw[seg].x, raw[seg+1].x, t), y: lerp(raw[seg].y, raw[seg+1].y, t) }); }
    return out;
  }
  function updateLiveCutGeometry(cut) {
    const n = cut.points.length; cut.widths = new Array(n); cut.ragged = new Array(n);
    for (let i = 0; i < n; i++) { const t = n <= 1 ? 0.5 : i / (n - 1), body = Math.pow(Math.sin(clamp(t < 0.34 ? t / 0.34 : (1 - t) / 0.66, 0, 1) * Math.PI / 2), 1.22), gO = 0.14 + 0.86 * Math.pow(clamp((n - 1 - i) / Math.max(5, n * 0.55), 0, 1), 0.85); cut.widths[i] = Math.max(0.04, body * gO); cut.ragged[i] = 0; }
    cut.bbox = calcBBox(cut.points, cut.baseW * 1.8); cut._geom = null;
  }
  function finalizeLiveCut() {
    const lc = liveCut; liveCut = null; lastLiveDripPt = null;
    const dist = pointer.totalDist, maxSpd = pointer.maxSpeed, pts = pointer.points.slice();
    pointer.active = false; pointer.id = null; pointer.points = []; if (!lc || closing) return; activeSlashes = activeSlashes.filter((s) => s !== lc);
    if (dist < 0.045) spawnUserStroke(makeAutoLine(pts[0]), 0.9, true);
    else splitSmartStroke(smoothRawPath(pts)).forEach((seg, si) => {
      const rs = resamplePath(smoothRawPath(seg.pts), Math.max(12, Math.min(24, seg.pts.length + 6)));
      const c = buildCutData(rs, settings.brushStyle === 'claw' ? 'katana' : settings.brushStyle, clamp(maxSpd * 0.42, 0.3, 1.8), seg.widthMul);
      // Smooth traveling reveal animation from start -> end on release (never snaps abruptly!)
      c.progress = 0.08; c.openProgress = 0.16; c.duration = Math.max(0.18, c.duration * 0.95); c.wetness = 1;
      commitCut(c, si === 0);
    });
    markDirty();
  }
  function finishPointerCut() {
    const pts = pointer.points.slice(), dist = pointer.totalDist, maxSpd = pointer.maxSpeed; pointer.active = false; pointer.id = null; pointer.points = []; if (closing || pts.length === 0) return;
    if (dist < 0.055) spawnUserStroke(makeAutoLine(pts[0]), 0.9, true); else spawnUserStroke(smoothRawPath(pts), clamp(maxSpd*0.42, 0.3, 1.8), false);
  }

  function bindMusicEvents() {
    bindBgAudioEvents(bgAudio);
    audioFileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return;
      const tok = ++musicLoadToken; ++coverLoadToken; const displayName = file.name.replace(/\.[^.]+$/, '') || 'Local Audio';
      let buf = null; try { if (file.size <= MAX_AUDIO_BYTES) buf = await file.arrayBuffer(); } catch (err) { CS_LOG.warn('audio-read', err); }
      if (tok !== musicLoadToken) return;
      const oldUrl = musicState.audioUrl, url = URL.createObjectURL(buf ? new Blob([buf], { type: file.type || 'audio/mpeg' }) : file);
      if (musicState.isLocal && oldUrl) safeRevoke(oldUrl);
      musicState.hasTrack = true; musicState.isLocal = true; musicState.audioUrl = url; musicState.subLabel = buf ? 'Saved offline' : 'Phone audio (>40MB, session only)';
      bgAudio.src = url; bgAudio.load(); musicTitleEl.textContent = displayName; musicSubtitleEl.textContent = musicState.subLabel;
      musicSeekSlider.value = '0'; musicTimeCur.textContent = '0:00'; musicTimeDur.textContent = '0:00'; applyCoverUrl(null);
      if (buf) dbPut('media', 'track', { kind: 'local', data: buf, mime: file.type || 'audio/mpeg', name: displayName, savedAt: Date.now() }); else { dbDel('media', 'track'); showToast('File >40MB — session only'); }
      dbDel('media', 'cover'); syncDiskVisibility(); playAudioSafe(tok);
      try { const art = extractId3CoverData(buf ? buf.slice(0, 2621440) : await file.slice(0, 2621440).arrayBuffer()); if (tok !== musicLoadToken) return; if (art) { applyCoverUrl(URL.createObjectURL(new Blob([art.data], { type: art.mime }))); dbPut('media', 'cover', { data: art.data, mime: art.mime, savedAt: Date.now() }); } } catch (err) { CS_LOG.warn('id3-async', err); }
      if (buf) showToast('Track saved offline');
    });
    coverFileInput.addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; const cTok = ++coverLoadToken;
      try { const buf = await f.arrayBuffer(); if (cTok !== coverLoadToken) return; const mime = f.type || 'image/jpeg'; applyCoverUrl(URL.createObjectURL(new Blob([buf], { type: mime }))); dbPut('media', 'cover', { data: buf, mime, savedAt: Date.now() }); showToast('Disk cover updated'); }
      catch (err) { CS_LOG.error('cover-load', err); showToast('Could not load cover image'); }
    });
    loadUrlBtn.addEventListener('click', () => {
      const raw = (audioUrlInput.value || '').trim(); if (!raw) { showToast('Enter an audio URL'); return; }
      let parsed; try { parsed = new URL(raw); } catch { showToast('Invalid URL — include https://'); return; }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') { showToast('Only http/https links supported'); return; }
      if (/open\.spotify\.com|youtube\.com|youtu\.be/i.test(parsed.hostname)) { showToast('DRM stream blocked — use local file or MP3 URL'); return; }
      const tok = ++musicLoadToken; ++coverLoadToken; if (musicState.sourceNode) swapAudioElement(); if (musicState.isLocal && musicState.audioUrl) safeRevoke(musicState.audioUrl);
      const name = decodeURIComponent(parsed.pathname.split('/').pop() || 'Audio Stream');
      musicState.hasTrack = true; musicState.isLocal = false; musicState.audioUrl = parsed.href; musicState.subLabel = 'Direct audio URL';
      bgAudio.src = parsed.href; bgAudio.load(); musicTitleEl.textContent = name; musicSubtitleEl.textContent = musicState.subLabel;
      musicSeekSlider.value = '0'; musicTimeCur.textContent = '0:00'; musicTimeDur.textContent = '0:00'; applyCoverUrl(null);
      dbPut('media', 'track', { kind: 'url', url: parsed.href, name, savedAt: Date.now() }); dbDel('media', 'cover'); syncDiskVisibility(); playAudioSafe(tok);
    });
    const toggleMusicPlay = () => { if (!musicState.hasTrack) { openSheet('music'); return; } if (bgAudio.paused) playAudioSafe(musicLoadToken); else bgAudio.pause(); };
    musicPlayBtn.addEventListener('click', toggleMusicPlay);
    musicRestartBtn.addEventListener('click', () => { if (!musicState.hasTrack) return; bgAudio.currentTime = 0; audio.click(); });
    musicLoopBtn.addEventListener('click', () => { settings.musicLoop = !settings.musicLoop; saveSettings(); syncUI(); audio.click(); });
    musicVolSlider.addEventListener('input', () => { settings.musicVolume = clamp(Number(musicVolSlider.value), 0, 1); saveSettings(); syncUI(); });
    showDiskToggle.addEventListener('click', () => { settings.showDisk = !settings.showDisk; saveSettings(); syncUI(); audio.click(); });
    diskPulseToggle.addEventListener('click', () => { settings.diskPulse = !settings.diskPulse; saveSettings(); syncUI(); audio.click(); markDirty(); });
    musicMuteToggle.addEventListener('click', () => { settings.musicMuted = !settings.musicMuted; saveSettings(); syncUI(); audio.click(); });
    musicRemoveBtn.addEventListener('click', () => {
      ++musicLoadToken; ++coverLoadToken; bgAudio.pause(); bgAudio.removeAttribute('src'); bgAudio.load(); if (musicState.isLocal && musicState.audioUrl) safeRevoke(musicState.audioUrl);
      musicState.hasTrack = false; musicState.audioUrl = null; musicState.isLocal = false; musicState.subLabel = ''; applyCoverUrl(null); dbDel('media', 'track'); dbDel('media', 'cover');
      musicTitleEl.textContent = 'No track loaded'; musicSubtitleEl.textContent = 'Pick a phone file or direct audio URL'; musicSeekSlider.value = '0'; musicTimeCur.textContent = '0:00'; musicTimeDur.textContent = '0:00'; syncDiskVisibility(); showToast('Track removed');
    });
    musicSeekSlider.addEventListener('input', () => { musicState.seeking = true; if (isFinite(bgAudio.duration) && bgAudio.duration > 0) musicTimeCur.textContent = formatTime((Number(musicSeekSlider.value) / 100) * bgAudio.duration); });
    musicSeekSlider.addEventListener('change', () => { if (isFinite(bgAudio.duration) && bgAudio.duration > 0) bgAudio.currentTime = (Number(musicSeekSlider.value) / 100) * bgAudio.duration; musicState.seeking = false; });
    musicDisk.addEventListener('pointerdown', (e) => { e.stopPropagation(); const r = musicDisk.getBoundingClientRect(); diskDrag = { active:true, id:e.pointerId, startX:e.clientX, startY:e.clientY, origL:r.left, origT:r.top, moved:false }; try { musicDisk.setPointerCapture(e.pointerId); } catch (err) { CS_LOG.warn('disk-cap', err); } });
    musicDisk.addEventListener('pointermove', (e) => { if (!diskDrag.active || e.pointerId !== diskDrag.id) return; e.stopPropagation(); const dx = e.clientX - diskDrag.startX, dy = e.clientY - diskDrag.startY; if (Math.hypot(dx, dy) >= 6) diskDrag.moved = true; if (!diskDrag.moved) return; musicDisk.style.right = 'auto'; musicDisk.style.bottom = 'auto'; musicDisk.style.left = clamp(diskDrag.origL+dx, 8, Math.max(8, window.innerWidth-musicDisk.offsetWidth-8)) + 'px'; musicDisk.style.top = clamp(diskDrag.origT+dy, 8, Math.max(8, window.innerHeight-musicDisk.offsetHeight-8)) + 'px'; });
    const endDisk = (e) => { if (!diskDrag.active || e.pointerId !== diskDrag.id) return; e.stopPropagation(); const tap = !diskDrag.moved; diskDrag.active = false; if (tap) toggleMusicPlay(); };
    musicDisk.addEventListener('pointerup', endDisk); musicDisk.addEventListener('pointercancel', endDisk);
  }

  function bindEvents() {
    canvas.addEventListener('pointerdown', (e) => {
      if ((e.button !== undefined && e.button !== 0) || closing || pointer.active) return;
      if (window.__OR_HOSPITAL__ && window.__OR_HOSPITAL__.blocksCarve && window.__OR_HOSPITAL__.blocksCarve()) return;
      const p = getNormPointRaw(e); if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) return;
      audio.unlock(); pointer = { active: true, id: e.pointerId, points: [p], lastTime: performance.now(), totalDist: 0, maxSpeed: 0, lastLiveSound: 0 };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { CS_LOG.warn('ptr-cap', err); }
      if (settings.carveMode === 'live') {
        lastLiveDripPt = null;
        const bw = (settings.brushStyle === 'scalpel' ? 0.01 : settings.brushStyle === 'knife' ? 0.0175 : settings.brushStyle === 'cleave' ? 0.04 : 0.025) * settings.depthScale;
        liveCut = { id: -999, isLive: true, points: [p, { x: p.x + 0.002, y: p.y }], widths: [0.3, 0.3], ragged: [0, 0], baseW: bw, bbox: calcBBox([p], bw * 2), crossings: [], sprayDrops: [], bleedNodes: [], completedDrips: [], tone: settings.tone, style: settings.brushStyle, progress: 1, openProgress: 0.38, wetness: 1, alpha: 0.96, _geom: null, _gw: 0, _gh: 0 };
        activeSlashes.push(liveCut); haptic(8);
      }
      markDirty();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pointer.active || e.pointerId !== pointer.id) return;
      const now = performance.now(), raw = getNormPointRaw(e), prev = pointer.points[pointer.points.length - 1];
      if (raw.x < 0 || raw.x > 1 || raw.y < 0 || raw.y > 1) {
        const edge = clipSegmentToEdge(prev, raw), dE = Math.hypot(edge.x - prev.x, edge.y - prev.y);
        if (dE >= 0.002) { pointer.points.push(edge); pointer.totalDist += dE; if (liveCut) { liveCut.points.push(edge); updateLiveCutGeometry(liveCut); severActiveDripsBySegment(prev, edge, liveCut); eraseBloodSegment(prev, edge, liveCut.baseW); } }
        if (liveCut) finalizeLiveCut(); else finishPointerCut(); return;
      }
      const d = Math.hypot(raw.x - prev.x, raw.y - prev.y); if (d < 0.006) return;
      const spd = d / Math.max(0.004, (now - pointer.lastTime) / 1000); pointer.totalDist += d; if (spd > pointer.maxSpeed) pointer.maxSpeed = spd; pointer.lastTime = now; pointer.points.push(raw);
      if (pointer.points.length > 72) pointer.points.shift();
      if (liveCut) { liveCut.points.push(raw); if (liveCut.points.length > 72) liveCut.points.shift(); updateLiveCutGeometry(liveCut); severActiveDripsBySegment(prev, raw, liveCut); eraseBloodSegment(prev, raw, liveCut.baseW); maybeSpawnLiveDrip(raw); }
      if (now - pointer.lastLiveSound > 65) { pointer.lastLiveSound = now; audio.dragTick(spd); } markDirty();
    });
    const endPtr = (e) => { if (!pointer.active || (e.pointerId !== undefined && e.pointerId !== pointer.id)) return; if (liveCut) finalizeLiveCut(); else finishPointerCut(); markDirty(); };
    canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);

    carveModePresets.querySelectorAll('.seg-btn').forEach((b) => { b.addEventListener('click', () => { audio.unlock(); settings.carveMode = b.dataset.mode; saveSettings(); syncUI(); audio.click(); haptic(8); showToast(settings.carveMode === 'live' ? 'Instant Live carving' : 'Carve on release'); }); });
    undoBtn.addEventListener('click', () => { audio.unlock(); undoLastCut(); });
    pauseBtn.addEventListener('click', () => { audio.unlock(); setPaused(!paused); });
    soundToggleBtn.addEventListener('click', () => { settings.soundEnabled = !settings.soundEnabled; saveSettings(); syncUI(); if (settings.soundEnabled) { audio.unlock(); audio.click(); showToast('Sound enabled'); } else showToast('Sound muted'); haptic(8); });
    tuneToggleBtn.addEventListener('click', () => { audio.unlock(); if (settingsSheet.classList.contains('is-open')) closeSheet(); else openSheet('studio'); });
    closeSheetBtn.addEventListener('click', () => { audio.click(); closeSheet(); }); sheetBackdrop.addEventListener('click', closeSheet);
    tabStudio.addEventListener('click', () => { audio.click(); switchTab('studio'); }); tabMusic.addEventListener('click', () => { audio.click(); switchTab('music'); });
    clearBtn.addEventListener('click', () => { audio.unlock(); clearSlashes(); });
    quickBladeBtn.addEventListener('click', () => { audio.unlock(); settings.brushStyle = BLADE_CYCLE[(BLADE_CYCLE.indexOf(settings.brushStyle)+1)%BLADE_CYCLE.length]; saveSettings(); syncUI(); if (window.__OR_HOSPITAL__ && window.__OR_HOSPITAL__.syncBlade) window.__OR_HOSPITAL__.syncBlade(settings.brushStyle); audio.pickup(settings.brushStyle); haptic(8); showToast('Blade: ' + BLADE_NAMES[settings.brushStyle]); });
    quickMusicBtn.addEventListener('click', () => { audio.unlock(); openSheet('music'); });
    resetBtn.addEventListener('click', () => { audio.unlock(); if (!resetBtn.classList.contains('is-confirming')) { resetBtn.classList.add('is-confirming'); resetBtn.textContent = 'Confirm?'; audio.click(); clearTimeout(resetConfirmTimer); resetConfirmTimer = setTimeout(() => { resetBtn.classList.remove('is-confirming'); resetBtn.textContent = 'Reset'; }, 3000); return; } clearTimeout(resetConfirmTimer); resetBtn.classList.remove('is-confirming'); resetBtn.textContent = 'Reset'; resetExperience(); });
    sheetResetBtn.addEventListener('click', () => { audio.unlock(); if (!sheetResetBtn.classList.contains('is-confirming')) { sheetResetBtn.classList.add('is-confirming'); sheetResetBtn.textContent = 'Confirm?'; audio.click(); clearTimeout(sheetResetConfirmTimer); sheetResetConfirmTimer = setTimeout(() => { sheetResetBtn.classList.remove('is-confirming'); sheetResetBtn.textContent = 'Reset All'; }, 3000); return; } clearTimeout(sheetResetConfirmTimer); sheetResetBtn.classList.remove('is-confirming'); sheetResetBtn.textContent = 'Reset All'; closeSheet(); resetExperience(); });
    saveImgBtn.addEventListener('click', () => { audio.unlock(); saveSnapshot(); });
    wireSelect(skinColorSelect, (v) => { settings.skinColor = v; lastThemeKey = ''; saveSettings(); rebuildPaperCache(); rebuildAllPlanes(); syncUI(); applyTheme(displayDarkness/100); showToast('Surface: ' + SKIN_COLORS[v].name); });
    wireSelect(surfaceSelect, (v) => { settings.surface = v; saveSettings(); buildGrainTile(); rebuildPaperCache(); syncUI(); });
    wireSelect(styleSelect, (v) => { settings.brushStyle = v; saveSettings(); syncUI(); if (window.__OR_HOSPITAL__ && window.__OR_HOSPITAL__.syncBlade) window.__OR_HOSPITAL__.syncBlade(v); audio.pickup(v); showToast('Blade: ' + BLADE_NAMES[v]); });
    wireSelect(toneSelect, (v) => { settings.tone = v; lastThemeKey = ''; saveSettings(); syncUI(); applyTheme(displayDarkness/100); showToast('Color: ' + TONE_NAMES[v]); });
    wireSelect(paceSelect, (v) => { settings.darknessPace = Number(v); saveSettings(); reachedComplete = settings.darknessPace > 0 && getTargetDarkness() >= 100; completeBadge.classList.toggle('is-visible', reachedComplete); });
    wireSelect(audioProfileSelect, (v) => { settings.audioProfile = v; saveSettings(); audio.unlock(); audio.slash(0.75, settings.brushStyle, false); });
    flowPresets.querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { audio.unlock(); settings.bloodFlow = b.dataset.flow; saveSettings(); syncUI(); audio.click(); haptic(8); }));
    depthSlider.addEventListener('input', () => { settings.depthScale = clamp(Number(depthSlider.value), 0.55, 1.9); saveSettings(); syncUI(); });
    volSlider.addEventListener('input', () => { settings.volume = clamp(Number(volSlider.value), 0.1, 1); audio.setVolume(settings.volume); saveSettings(); syncUI(); });
    smartFixToggle.addEventListener('click', () => { audio.unlock(); settings.smartFix = !settings.smartFix; saveSettings(); syncUI(); audio.click(); showToast(settings.smartFix ? 'Fixed angles enabled' : 'Freehand corners'); });
    showStatsToggle.addEventListener('click', () => { audio.unlock(); settings.showStats = !settings.showStats; saveSettings(); syncUI(); scheduleResize(); audio.click(); });
    soundSheetToggle.addEventListener('click', () => { settings.soundEnabled = !settings.soundEnabled; saveSettings(); syncUI(); if (settings.soundEnabled) { audio.unlock(); audio.click(); } haptic(8); });
    hapticToggle.addEventListener('click', () => { settings.hapticsEnabled = !settings.hapticsEnabled; saveSettings(); syncUI(); audio.click(); if (settings.hapticsEnabled) haptic(14); });
    sprayToggle.addEventListener('click', () => { audio.unlock(); settings.velocitySpray = !settings.velocitySpray; saveSettings(); syncUI(); audio.click(); });
    autoSlashToggle.addEventListener('click', () => { audio.unlock(); settings.autoSlash = !settings.autoSlash; autoTimer = 0.6; saveSettings(); syncUI(); audio.click(); showToast(settings.autoSlash ? 'Auto-Slash enabled' : 'Manual touch only'); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.custom-select')) closeAllSelects(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && settingsSheet.classList.contains('is-open')) closeSheet(); });
    if (window.ResizeObserver) new ResizeObserver(scheduleResize).observe(canvasFrame); else window.addEventListener('resize', scheduleResize);
    window.addEventListener('orientationchange', scheduleResize); window.addEventListener('blur', cancelPointer);

    // Stop music, audio contexts & physics immediately when leaving the app (Samsung / Android WebView lifecycle)
    document.addEventListener('visibilitychange', () => {
      isPageHidden = document.hidden;
      if (isPageHidden) pauseAllAudioOnLeave();
      else { lastFrameTime = 0; markDirty(); }
    });
    window.addEventListener('pagehide', () => {
      isPageHidden = true; pauseAllAudioOnLeave();
      if (musicState.isLocal && musicState.audioUrl) safeRevoke(musicState.audioUrl);
      if (musicState.coverUrl) safeRevoke(musicState.coverUrl);
    });
    document.addEventListener('pause', () => { isPageHidden = true; pauseAllAudioOnLeave(); });
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && window.Capacitor.Plugins.App.addListener) {
      try {
        window.Capacitor.Plugins.App.addListener('appStateChange', (s) => { if (s && !s.isActive) { isPageHidden = true; pauseAllAudioOnLeave(); } });
      } catch (e) { CS_LOG.warn('cap-app', e); }
    }
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=8.0').then((reg) => {
        reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) showToast('App updated — reopen to refresh'); }); });
        reg.update().catch((e) => CS_LOG.warn('sw-update', e));
      }).catch((e) => CS_LOG.warn('sw-register', e));
    });
  }

  function wipeBloodAt(clientX, clientY, prevX, prevY) {
    const rect = canvas.getBoundingClientRect(); if (rect.width < 10 || rect.height < 10) return;
    const x = (clientX - rect.left) / rect.width, y = (clientY - rect.top) / rect.height; if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) return;
    const px = prevX !== null ? (prevX - rect.left) / rect.width : x, py = prevY !== null ? (prevY - rect.top) / rect.height : y;
    const moveDist = Math.hypot(x - px, y - py); if (moveDist < 0.002 && prevX !== null) return;
    const rNorm = 0.082, w = dripCanvas.width, h = dripCanvas.height, minDim = Math.min(w, h); if (w === 0 || h === 0) return;
    dripCtx.save(); dripCtx.globalCompositeOperation = 'destination-out'; dripCtx.lineCap = 'round'; dripCtx.lineJoin = 'round';
    dripCtx.strokeStyle = 'rgba(0,0,0,1)'; dripCtx.lineWidth = rNorm * 2 * minDim; dripCtx.beginPath(); dripCtx.moveTo(px * w, py * h); dripCtx.lineTo(x * w, y * h); dripCtx.stroke(); dripCtx.restore();
    const hitsTrail = (trail, endPt) => { if (endPt && distToSeg(endPt.x, endPt.y, px, py, x, y) < rNorm) return true; for (let i = 0; i < trail.length; i++) if (distToSeg(trail[i].x, trail[i].y, px, py, x, y) < rNorm) return true; return false; };
    for (let i = activeDrips.length - 1; i >= 0; i--) { const d = activeDrips[i]; if (hitsTrail(d.trail, { x: d.x, y: d.y })) { eraseDripStreak(d.trail.concat([{ x: d.x, y: d.y }]), d.r); activeDrips.splice(i, 1); } }
    const cleanList = (list) => {
      for (let i = 0; i < list.length; i++) {
        const s = list[i], pad = rNorm + 0.04;
        if (!(s.bbox && (Math.max(x, px) < s.bbox.minX - pad || Math.min(x, px) > s.bbox.maxX + pad || Math.max(y, py) < s.bbox.minY - pad || Math.min(y, py) > s.bbox.maxY + pad))) {
          if (s.sprayDrops) s.sprayDrops = s.sprayDrops.filter((dr) => distToSeg(dr.x, dr.y, px, py, x, y) >= rNorm);
          if (s.bleedNodes) s.bleedNodes.forEach((bn) => { if (bn.r > 0 && distToSeg(bn.x, bn.y, px, py, x, y) < rNorm * 1.05) { bn.r = 0; bn.maxR = 0; bn.willDrip = false; } });
        }
        if (s.completedDrips && s.completedDrips.length) for (let k = s.completedDrips.length - 1; k >= 0; k--) { const cd = s.completedDrips[k]; if (hitsTrail(cd.trail, null)) { eraseDripStreak(cd.trail, cd.endR); s.completedDrips.splice(k, 1); } }
      }
    };
    cleanList(activeSlashes); cleanList(slashHistory); bottomPool = bottomPool.filter((bp) => distToSeg(bp.x, 0.985, px, py, x, y) >= rNorm * 1.45);
    markDirty(); audio.unlock(); audio.gauzeWipe(moveDist * 18);
  }

  window.__CS_BRIDGE__ = {
    setBlade(id) { if (!BLADE_CYCLE.includes(id)) return; settings.brushStyle = id; saveSettings(); syncUI(); markDirty(); },
    getBlade() { return settings.brushStyle; },
    clear() { audio.unlock(); clearSlashes(); },
    clearInstant,
    wipeAt: wipeBloodAt,
    cancelPointer,
    resize() { scheduleResize(); markDirty(); },
    notify(msg) { showToast(msg); },
    playPickup(toolId) { audio.unlock(); haptic(9); audio.pickup(toolId || settings.brushStyle); }
  };

  function boot() {
    try {
      dbDel('session', 'latest'); // Remove any old saved slab session immediately
      buildGrainTile(); resizeCanvas(); applyTheme(0);
      syncUI(); updateStatsDOM(); bindMusicEvents(); bindEvents();
      registerSW(); markDirty(); restoreMusic();
    } catch (err) { CS_LOG.error('boot', err); if (canvasHint) { canvasHint.textContent = 'Init error: ' + (err && err.message ? err.message : err); canvasHint.classList.remove('is-hidden'); } }
  }
  boot();
})();
