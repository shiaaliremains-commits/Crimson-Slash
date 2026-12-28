(() => {
  'use strict';

  const TOOLS = [
    { id: 'scalpel', label: 'Scalpel', kind: 'blade' },
    { id: 'knife',   label: 'Knife',   kind: 'blade' },
    { id: 'katana',  label: 'Katana',  kind: 'blade' },
    { id: 'cleave',  label: 'Cleaver', kind: 'blade' },
    { id: 'gauze',   label: 'Gauze',   kind: 'clean' }
  ];

  // Realistic multi-layer painterly SVGs with unique gradient IDs (100% offline)
  function toolSVG(id, pfx) {
    const p = pfx + '_' + id;
    if (id === 'scalpel') {
      return '<svg viewBox="0 0 120 44" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F7F6"/><stop offset="0.34" stop-color="#BCC7C4"/><stop offset="0.7" stop-color="#6F7A77"/><stop offset="1" stop-color="#9CA6A3"/></linearGradient>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.48" stop-color="#CFD8D6"/><stop offset="0.82" stop-color="#768280"/><stop offset="1" stop-color="#4A5452"/></linearGradient>' +
        '<linearGradient id="' + p + '_hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7E0DD"/><stop offset="0.28" stop-color="#939E9A"/><stop offset="0.72" stop-color="#586360"/><stop offset="1" stop-color="#8A9491"/></linearGradient>' +
        '</defs>' +
        // No. 15 surgical carbon-steel blade (left tip)
        '<path d="M5,23 Q15,15 32,14.5 L42,15 L42,24 Q24,25.8 5,23 Z" fill="url(#' + p + '_bl)" stroke="#2A312F" stroke-width="0.9"/>' +
        '<path d="M6,22.8 Q18,22 39,20.8 L39,23.2 Q22,24.6 6,22.8 Z" fill="#FFFFFF" opacity="0.62"/>' +
        '<path d="M9,22.3 Q20,23.6 38,22.6" stroke="#4D1214" stroke-width="0.65" opacity="0.45" fill="none"/>' +
        // Blade mounting slot
        '<rect x="36" y="18.2" width="9" height="2.4" rx="1" fill="#2A312F" opacity="0.8"/>' +
        // No. 3 stainless steel flat handle with tapered grip
        '<path d="M40,16 L108,14.5 Q116,15 116,22 Q116,29 108,29.5 L40,26 Z" fill="url(#' + p + '_hd)" stroke="#222A28" stroke-width="1"/>' +
        // Center brushed bevel plane
        '<path d="M42,18.2 L109,17.2 L109,24.6 L42,23.6 Z" fill="url(#' + p + '_st)" opacity="0.42"/>' +
        // Ruler ticks engraved on neck
        '<g stroke="#2C3532" stroke-width="0.75" opacity="0.72">' +
        '<line x1="48" y1="16.5" x2="48" y2="20.5"/><line x1="53" y1="16.4" x2="53" y2="19.3"/>' +
        '<line x1="58" y1="16.3" x2="58" y2="20.5"/><line x1="63" y1="16.2" x2="63" y2="19.3"/>' +
        '<line x1="68" y1="16.1" x2="68" y2="20.5"/>' +
        '</g>' +
        // Machined cross-grip grooves
        '<g stroke="#2A3330" stroke-width="1.1" opacity="0.58">' +
        '<line x1="80" y1="16.5" x2="77" y2="27.2"/><line x1="85" y1="16.3" x2="82" y2="27.4"/>' +
        '<line x1="90" y1="16.2" x2="87" y2="27.5"/><line x1="95" y1="16" x2="92" y2="27.6"/>' +
        '<line x1="100" y1="15.8" x2="97" y2="27.7"/><line x1="105" y1="15.7" x2="102" y2="27.7"/>' +
        '</g>' +
        // Specular highlight along top spine
        '<line x1="42" y1="17" x2="108" y2="15.8" stroke="#FFFFFF" stroke-width="0.85" opacity="0.58"/>' +
        '</svg>';
    }
    if (id === 'knife') {
      return '<svg viewBox="0 0 120 44" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C9795"/><stop offset="0.45" stop-color="#EEF4F2"/><stop offset="0.72" stop-color="#C4CDCB"/><stop offset="1" stop-color="#606A67"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A452C"/><stop offset="0.45" stop-color="#482C1B"/><stop offset="1" stop-color="#28160C"/></linearGradient>' +
        '<linearGradient id="' + p + '_br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2C17A"/><stop offset="0.5" stop-color="#A67E38"/><stop offset="1" stop-color="#5E441A"/></linearGradient>' +
        '</defs>' +
        // Short tanto blade with crisp belly
        '<path d="M4,20 L58,15.5 L58,28.5 Q24,30 4,20 Z" fill="url(#' + p + '_bl)" stroke="#232A28" stroke-width="0.95"/>' +
        // Hamon temper wave
        '<path d="M7,21.5 Q18,26 28,23.5 T46,24.5 T57,24" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.62"/>' +
        // Dark patina edge trace
        '<path d="M8,22.2 Q26,29 57,27.5" fill="none" stroke="#531115" stroke-width="0.75" opacity="0.38"/>' +
        // Spine bevel highlight
        '<line x1="7" y1="19.6" x2="57" y2="16.2" stroke="#FFFFFF" stroke-width="0.9" opacity="0.52"/>' +
        // Brass habaki collar & guard
        '<rect x="57" y="14.6" width="6.5" height="14.8" rx="1" fill="url(#' + p + '_br)" stroke="#2E200C" stroke-width="0.8"/>' +
        '<rect x="63" y="11" width="3.8" height="22" rx="1.6" fill="#2A2622" stroke="#100D0B" stroke-width="0.8"/>' +
        // Dark walnut riveted handle
        '<path d="M67,15.5 L110,14 Q116,15 116,22 Q116,29 109,29.5 L67,27.5 Z" fill="url(#' + p + '_wd)" stroke="#190E07" stroke-width="1"/>' +
        // Wood grain lines
        '<path d="M70,19 Q88,17.5 112,19.5 M70,24 Q90,26 111,23.8" fill="none" stroke="#85583A" stroke-width="0.7" opacity="0.45"/>' +
        // Brass rivets
        '<circle cx="79" cy="21.8" r="2.2" fill="url(#' + p + '_br)" stroke="#1C1208" stroke-width="0.6"/>' +
        '<circle cx="101" cy="21.8" r="2.2" fill="url(#' + p + '_br)" stroke="#1C1208" stroke-width="0.6"/>' +
        '</svg>';
    }
    if (id === 'katana') {
      return '<svg viewBox="0 0 124 44" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CA6A4"/><stop offset="0.42" stop-color="#F7FAF9"/><stop offset="0.78" stop-color="#BCC6C4"/><stop offset="1" stop-color="#5B6462"/></linearGradient>' +
        '<linearGradient id="' + p + '_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#58462C"/><stop offset="0.5" stop-color="#28211B"/><stop offset="1" stop-color="#14100E"/></linearGradient>' +
        '</defs>' +
        // Long gracefully curved Japanese blade
        '<path d="M2,17.5 Q38,24 76,20.5 L76,25.6 Q38,29.8 6,21.5 Q2.5,20 2,17.5 Z" fill="url(#' + p + '_bl)" stroke="#232827" stroke-width="0.85"/>' +
        '<path d="M6,20.4 Q26,25.6 46,24.4 T75,23.2" fill="none" stroke="#FFFFFF" stroke-width="0.95" opacity="0.68"/>' +
        '<path d="M12,22 Q36,27.2 74,24.8" fill="none" stroke="#5A1417" stroke-width="0.6" opacity="0.34"/>' +
        // Brass habaki
        '<path d="M73,19.8 L78,19.4 L78,26 L73,26.4 Z" fill="#BC9448" stroke="#36270E" stroke-width="0.6"/>' +
        // Round dark bronze tsuba guard
        '<ellipse cx="80" cy="22.5" rx="3.2" ry="9.5" fill="url(#' + p + '_gd)" stroke="#0E0B09" stroke-width="0.85"/>' +
        // Tsuka hilt (rayskin + dark ito diamond wrap)
        '<path d="M83,18.2 L119,15.5 L120,23.5 L83,26.5 Z" fill="#DDD2BF" stroke="#1E1815" stroke-width="0.85"/>' +
        '<g fill="#261C1B" stroke="#120C0C" stroke-width="0.3">' +
        '<polygon points="84,18.1 89,17.7 86.5,22.2 84,26.3"/>' +
        '<polygon points="89,17.7 95,17.2 92,22 86.5,22.2"/><polygon points="95,17.2 101,16.8 98,21.6 92,22"/>' +
        '<polygon points="101,16.8 107,16.3 104,21.2 98,21.6"/><polygon points="107,16.3 113,15.9 110,20.7 104,21.2"/>' +
        '<polygon points="89,26 95,25.5 92,22 86.5,22.2"/><polygon points="95,25.5 101,25 98,21.6 92,22"/>' +
        '<polygon points="101,25 107,24.5 104,21.2 98,21.6"/><polygon points="107,24.5 113,24 110,20.7 104,21.2"/>' +
        '</g>' +
        // Blackened kashira pommel cap
        '<rect x="115" y="15.4" width="5.5" height="8.5" rx="2" fill="#2A211C" stroke="#0C0907" stroke-width="0.8"/>' +
        '</svg>';
    }
    if (id === 'cleave') {
      return '<svg viewBox="0 0 120 48" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#606866"/><stop offset="0.32" stop-color="#ACB5B2"/><stop offset="0.76" stop-color="#DCE4E1"/><stop offset="1" stop-color="#8A9390"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E462E"/><stop offset="0.5" stop-color="#4A2D1C"/><stop offset="1" stop-color="#27150C"/></linearGradient>' +
        '</defs>' +
        // Broad heavy butcher cleaver blade
        '<path d="M8,10 Q38,8 70,11 L70,38 Q38,42 8,36 Q6,23 8,10 Z" fill="url(#' + p + '_bl)" stroke="#202624" stroke-width="1"/>' +
        // Hanging hole
        '<circle cx="15" cy="16" r="3" fill="#1C2220" stroke="#75807D" stroke-width="0.7"/>' +
        // Fine aging scratches & bevel shine
        '<path d="M16,28 L56,24 M22,19 L48,22 M30,33 L62,31" stroke="#363D3B" stroke-width="0.55" opacity="0.38"/>' +
        '<path d="M9,34.5 Q39,40.2 69,36.4" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.62"/>' +
        '<path d="M11,33 Q38,37.8 66,35" fill="none" stroke="#5E1518" stroke-width="0.9" opacity="0.32"/>' +
        // Riveted dark wood handle
        '<path d="M68,12 L111,14.5 Q116,16 115.5,22.5 Q115,28 109,28.5 L68,23.5 Z" fill="url(#' + p + '_wd)" stroke="#180D06" stroke-width="1"/>' +
        '<circle cx="78" cy="18.2" r="2.1" fill="#C9A86A" stroke="#1E1308" stroke-width="0.5"/>' +
        '<circle cx="92" cy="19.6" r="2.1" fill="#C9A86A" stroke="#1E1308" stroke-width="0.5"/>' +
        '<circle cx="105" cy="21" r="2.1" fill="#C9A86A" stroke="#1E1308" stroke-width="0.5"/>' +
        '</svg>';
    }
    // Surgical Gauze Pad (used to wipe/close cuts)
    return '<svg viewBox="0 0 96 64" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="' + p + '_gz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2ECE0"/><stop offset="0.65" stop-color="#DDD4C3"/><stop offset="1" stop-color="#B9AE9A"/></linearGradient>' +
      '<pattern id="' + p + '_wv" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3 L6,3 M3,0 L3,6" stroke="#9B907D" stroke-width="0.55" opacity="0.45"/></pattern>' +
      '</defs>' +
      '<rect x="14" y="13" width="68" height="40" rx="7" fill="#8C806F" opacity="0.45" transform="rotate(-4 48 32)"/>' +
      '<rect x="12" y="10" width="70" height="42" rx="7" fill="url(#' + p + '_gz)" stroke="#685F52" stroke-width="1" transform="rotate(2 47 31)"/>' +
      '<rect x="14" y="12" width="66" height="38" rx="6" fill="url(#' + p + '_wv)" transform="rotate(2 47 31)"/>' +
      '<ellipse cx="58" cy="36" rx="11" ry="7" fill="#7D181E" opacity="0.16"/>' +
      '<path d="M18,17 Q46,13 74,18" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.5"/>' +
      '</svg>';
  }

  // Stylized weathered surgical gloved hand (open vs gripping tool)
  function handSVG(gripping) {
    const base =
      '<defs><linearGradient id="orGlv" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ECE7DC"/><stop offset="0.52" stop-color="#C8C4B6"/><stop offset="1" stop-color="#8A887B"/>' +
      '</linearGradient></defs>';
    if (gripping) {
      return '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' + base +
        // Wrist cuff
        '<path d="M62,56 L92,70 L84,88 L52,74 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.3"/>' +
        '<path d="M84,65 Q80,76 74,84" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.5"/>' +
        // Closed fist palm
        '<path d="M32,42 Q38,28 54,32 L68,46 Q72,62 58,72 L36,64 Q26,56 32,42 Z" fill="url(#orGlv)" stroke="#3A3A33" stroke-width="1.3"/>' +
        // Curled fingers gripping handle
        '<rect x="28" y="34" width="16" height="9" rx="4.5" fill="url(#orGlv)" stroke="#3E3E37" stroke-width="1.1"/>' +
        '<rect x="25" y="42" width="18" height="9" rx="4.5" fill="url(#orGlv)" stroke="#3E3E37" stroke-width="1.1"/>' +
        '<rect x="27" y="50" width="17" height="8.5" rx="4.2" fill="url(#orGlv)" stroke="#3E3E37" stroke-width="1.1"/>' +
        '<rect x="31" y="58" width="14" height="7.5" rx="3.8" fill="url(#orGlv)" stroke="#3E3E37" stroke-width="1.1"/>' +
        // Thumb tucked across top
        '<path d="M40,36 Q46,24 56,28 Q60,34 52,42 L42,42 Z" fill="url(#orGlv)" stroke="#3B3B34" stroke-width="1.2"/>' +
        '<path d="M46,44 Q54,50 60,60" fill="none" stroke="#757367" stroke-width="1" opacity="0.55"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' + base +
      '<path d="M58,56 L92,72 L82,90 L48,74 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.3"/>' +
      // Open gloved fingers aiming upper-left
      '<path d="M46,42 L18,16 Q14,12 10,16 Q8,20 12,24 L36,48 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.2"/>' +
      '<path d="M42,50 L16,32 Q12,30 10,34 Q8,38 12,42 L34,58 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.2"/>' +
      '<path d="M40,58 L20,48 Q16,46 14,50 Q14,55 18,57 L36,66 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.2"/>' +
      '<path d="M48,38 L38,16 Q36,12 31,14 Q28,17 31,22 L40,42 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.2"/>' +
      '<path d="M36,48 Q46,34 60,44 L64,62 Q52,72 38,66 Z" fill="url(#orGlv)" stroke="#3D3D36" stroke-width="1.2"/>' +
      '<path d="M46,48 Q52,54 56,64" fill="none" stroke="#757367" stroke-width="1" opacity="0.5"/>' +
      '</svg>';
  }

  let trayEl, handEl, handToolEl, handGloveEl, lampTimer = 0, activeMode = false;
  let equippedTool = 'scalpel', lastSlotTap = { id: null, time: 0 };
  let handPos = { x: -120, y: -120 }, handActive = false;

  function renderTray() {
    if (!trayEl) return;
    let html = '<div class="or-tray-head">Tools</div>';
    for (let i = 0; i < TOOLS.length; i++) {
      const t = TOOLS[i];
      html += '<button type="button" class="or-tool-slot' + (equippedTool === t.id ? ' is-equipped' : '') + '" data-tool="' + t.id + '" aria-label="' + t.label + '">' +
        '<span class="or-grab-ring"></span>' +
        '<div class="or-slot-svg">' + toolSVG(t.id, 'tr') + '</div>' +
        '<span class="or-slot-label">' + t.label + '</span>' +
        '</button>';
    }
    html += '<div class="or-tray-hint">Double-tap<br>to grab</div>';
    trayEl.innerHTML = html;

    trayEl.querySelectorAll('.or-tool-slot').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const tid = btn.dataset.tool;
        const r = btn.getBoundingClientRect();
        moveHand(r.left + r.width * 0.45, r.top + r.height * 0.5);
        const now = performance.now();
        if (lastSlotTap.id === tid && now - lastSlotTap.time < 420) {
          lastSlotTap = { id: null, time: 0 };
          equipTool(tid, btn);
        } else {
          lastSlotTap = { id: tid, time: now };
          trayEl.querySelectorAll('.or-tool-slot').forEach((b) => b.classList.remove('is-hover'));
          btn.classList.add('is-hover');
        }
      });
    });
  }

  function updateHandVisual() {
    if (!handEl) return;
    handToolEl.innerHTML = equippedTool ? toolSVG(equippedTool, 'hd') : '';
    handGloveEl.innerHTML = handSVG(Boolean(equippedTool));
    if (trayEl) {
      trayEl.querySelectorAll('.or-tool-slot').forEach((b) => {
        b.classList.toggle('is-equipped', b.dataset.tool === equippedTool);
      });
    }
  }

  function moveHand(x, y) {
    if (!activeMode || !handEl) return;
    handPos.x = x; handPos.y = y;
    handEl.classList.add('is-visible');
    handEl.style.transform = 'translate3d(' + (x - 10) + 'px,' + (y - 10) + 'px,0)';
    // Highlight any tray slot underneath the gloved hand
    if (trayEl) {
      const slots = trayEl.querySelectorAll('.or-tool-slot');
      for (let i = 0; i < slots.length; i++) {
        const r = slots[i].getBoundingClientRect();
        const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        slots[i].classList.toggle('is-hover', inside);
      }
    }
  }

  function equipTool(id, slotBtn) {
    equippedTool = id;
    updateHandVisual();
    if (slotBtn) {
      slotBtn.classList.remove('is-flash');
      void slotBtn.offsetWidth;
      slotBtn.classList.add('is-flash');
    }
    const bridge = window.__CS_BRIDGE__;
    if (bridge) {
      bridge.playPickup();
      if (id === 'gauze') bridge.notify('Gauze ready — tap or swipe slab to clear');
      else {
        bridge.setBlade(id);
        bridge.notify('Equipped: ' + id.charAt(0).toUpperCase() + id.slice(1));
      }
    }
  }

  // Random eerie abandoned operating-room fluorescent flicker (cheap opacity only!)
  function clearLampTimer() {
    if (lampTimer) { clearTimeout(lampTimer); lampTimer = 0; }
    document.body.classList.remove('lamp-dim', 'lamp-off');
  }

  function scheduleLampFlicker() {
    if (!activeMode || document.hidden) return;
    const wait = 2600 + Math.random() * 6800;
    lampTimer = setTimeout(() => {
      if (!activeMode || document.hidden) return;
      const pattern = Math.random() < 0.32
        ? [['lamp-off', 140], ['', 90], ['lamp-dim', 160], ['lamp-off', 520 + Math.random() * 650], ['', 120]]
        : [['lamp-dim', 75], ['', 65], ['lamp-off', 95], ['lamp-dim', 110], ['', 90]];
      let delay = 0;
      pattern.forEach(([cls, dur]) => {
        setTimeout(() => {
          if (!activeMode) return;
          document.body.classList.remove('lamp-dim', 'lamp-off');
          if (cls) document.body.classList.add(cls);
        }, delay);
        delay += dur;
      });
      lampTimer = setTimeout(scheduleLampFlicker, delay + 250);
    }, wait);
  }

  function setRoomMode(room) {
    activeMode = room === 'hospital';
    document.body.classList.toggle('mode-hospital', activeMode);
    if (activeMode) {
      renderTray();
      updateHandVisual();
      moveHand(window.innerWidth * 0.44, window.innerHeight * 0.48);
      scheduleLampFlicker();
      const b = window.__CS_BRIDGE__;
      if (b && equippedTool !== 'gauze') b.setBlade(equippedTool);
    } else {
      clearLampTimer();
      if (handEl) handEl.classList.remove('is-visible');
    }
    const presets = document.getElementById('roomModePresets');
    const readout = document.getElementById('roomModeReadout');
    if (readout) readout.textContent = activeMode ? 'Operating Room' : 'Classic';
    if (presets) presets.querySelectorAll('.seg-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.room === (activeMode ? 'hospital' : 'classic')));
    const b = window.__CS_BRIDGE__;
    if (b) requestAnimationFrame(() => b.resize());
  }

  function init() {
    trayEl = document.getElementById('orTray');
    handEl = document.getElementById('orHand');
    handToolEl = document.getElementById('orHandTool');
    handGloveEl = document.getElementById('orHandGlove');

    const slab = document.getElementById('slashCanvas');
    if (slab) {
      slab.addEventListener('pointerdown', (e) => {
        if (!activeMode) return;
        moveHand(e.clientX, e.clientY);
        handActive = true;
        if (equippedTool === 'gauze' && window.__CS_BRIDGE__) {
          window.__CS_BRIDGE__.clear();
        }
      }, true);
      slab.addEventListener('pointermove', (e) => {
        if (!activeMode) return;
        moveHand(e.clientX, e.clientY);
      }, true);
      slab.addEventListener('pointerup', () => { handActive = false; }, true);
    }

    document.addEventListener('pointermove', (e) => {
      if (!activeMode || handActive) return;
      if (e.target && e.target.closest && e.target.closest('.sheet-panel')) return;
      moveHand(e.clientX, e.clientY);
    }, { passive: true });

    const presets = document.getElementById('roomModePresets');
    if (presets) {
      presets.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const room = btn.dataset.room;
          try { localStorage.setItem('cs_room_mode', room); } catch {}
          setRoomMode(room);
          if (window.__CS_BRIDGE__) window.__CS_BRIDGE__.notify(room === 'hospital' ? 'Operating Room mode' : 'Classic mode');
        });
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearLampTimer();
      else if (activeMode) scheduleLampFlicker();
    });

    let saved = 'classic';
    try { saved = localStorage.getItem('cs_room_mode') || 'classic'; } catch {}
    if (saved === 'hospital') setRoomMode('hospital');
  }

  window.__OR_HOSPITAL__ = { setRoomMode, isGauze: () => activeMode && equippedTool === 'gauze' };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
