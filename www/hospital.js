(() => {
  'use strict';

  const TOOLS = [
    { id: 'scalpel', label: 'Scalpel', kind: 'blade' },
    { id: 'knife',   label: 'Knife',   kind: 'blade' },
    { id: 'katana',  label: 'Katana',  kind: 'blade' },
    { id: 'cleave',  label: 'Cleaver', kind: 'blade' },
    { id: 'gauze',   label: 'Gauze',   kind: 'clean' },
    { id: 'hand',    label: 'Hand',    kind: 'empty' }
  ];

  function toolSVG(id, pfx) {
    const p = pfx + '_' + id;
    if (id === 'scalpel') {
      return '<svg viewBox="0 0 120 44" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F7F6"/><stop offset="0.34" stop-color="#BCC7C4"/><stop offset="0.7" stop-color="#6F7A77"/><stop offset="1" stop-color="#9CA6A3"/></linearGradient>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.48" stop-color="#CFD8D6"/><stop offset="0.82" stop-color="#768280"/><stop offset="1" stop-color="#4A5452"/></linearGradient>' +
        '<linearGradient id="' + p + '_hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7E0DD"/><stop offset="0.28" stop-color="#939E9A"/><stop offset="0.72" stop-color="#586360"/><stop offset="1" stop-color="#8A9491"/></linearGradient>' +
        '</defs>' +
        '<path d="M5,23 Q15,15 32,14.5 L42,15 L42,24 Q24,25.8 5,23 Z" fill="url(#' + p + '_bl)" stroke="#2A312F" stroke-width="0.9"/>' +
        '<path d="M6,22.8 Q18,22 39,20.8 L39,23.2 Q22,24.6 6,22.8 Z" fill="#FFFFFF" opacity="0.62"/>' +
        '<rect x="36" y="18.2" width="9" height="2.4" rx="1" fill="#2A312F" opacity="0.8"/>' +
        '<path d="M40,16 L108,14.5 Q116,15 116,22 Q116,29 108,29.5 L40,26 Z" fill="url(#' + p + '_hd)" stroke="#222A28" stroke-width="1"/>' +
        '<path d="M42,18.2 L109,17.2 L109,24.6 L42,23.6 Z" fill="url(#' + p + '_st)" opacity="0.42"/>' +
        '<g stroke="#2C3532" stroke-width="0.75" opacity="0.72">' +
        '<line x1="48" y1="16.5" x2="48" y2="20.5"/><line x1="53" y1="16.4" x2="53" y2="19.3"/>' +
        '<line x1="58" y1="16.3" x2="58" y2="20.5"/><line x1="63" y1="16.2" x2="63" y2="19.3"/>' +
        '<line x1="68" y1="16.1" x2="68" y2="20.5"/></g>' +
        '<g stroke="#2A3330" stroke-width="1.1" opacity="0.58">' +
        '<line x1="80" y1="16.5" x2="77" y2="27.2"/><line x1="85" y1="16.3" x2="82" y2="27.4"/>' +
        '<line x1="90" y1="16.2" x2="87" y2="27.5"/><line x1="95" y1="16" x2="92" y2="27.6"/>' +
        '<line x1="100" y1="15.8" x2="97" y2="27.7"/><line x1="105" y1="15.7" x2="102" y2="27.7"/></g>' +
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
        '<path d="M4,20 L58,15.5 L58,28.5 Q24,30 4,20 Z" fill="url(#' + p + '_bl)" stroke="#232A28" stroke-width="0.95"/>' +
        '<path d="M7,21.5 Q18,26 28,23.5 T46,24.5 T57,24" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.62"/>' +
        '<line x1="7" y1="19.6" x2="57" y2="16.2" stroke="#FFFFFF" stroke-width="0.9" opacity="0.52"/>' +
        '<rect x="57" y="14.6" width="6.5" height="14.8" rx="1" fill="url(#' + p + '_br)" stroke="#2E200C" stroke-width="0.8"/>' +
        '<rect x="63" y="11" width="3.8" height="22" rx="1.6" fill="#2A2622" stroke="#100D0B" stroke-width="0.8"/>' +
        '<path d="M67,15.5 L110,14 Q116,15 116,22 Q116,29 109,29.5 L67,27.5 Z" fill="url(#' + p + '_wd)" stroke="#190E07" stroke-width="1"/>' +
        '<path d="M70,19 Q88,17.5 112,19.5 M70,24 Q90,26 111,23.8" fill="none" stroke="#85583A" stroke-width="0.7" opacity="0.45"/>' +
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
        '<path d="M2,17.5 Q38,24 76,20.5 L76,25.6 Q38,29.8 6,21.5 Q2.5,20 2,17.5 Z" fill="url(#' + p + '_bl)" stroke="#232827" stroke-width="0.85"/>' +
        '<path d="M6,20.4 Q26,25.6 46,24.4 T75,23.2" fill="none" stroke="#FFFFFF" stroke-width="0.95" opacity="0.68"/>' +
        '<path d="M73,19.8 L78,19.4 L78,26 L73,26.4 Z" fill="#BC9448" stroke="#36270E" stroke-width="0.6"/>' +
        '<ellipse cx="80" cy="22.5" rx="3.2" ry="9.5" fill="url(#' + p + '_gd)" stroke="#0E0B09" stroke-width="0.85"/>' +
        '<path d="M83,18.2 L119,15.5 L120,23.5 L83,26.5 Z" fill="#DDD2BF" stroke="#1E1815" stroke-width="0.85"/>' +
        '<g fill="#261C1B"><polygon points="84,18.1 89,17.7 86.5,22.2 84,26.3"/><polygon points="89,17.7 95,17.2 92,22 86.5,22.2"/><polygon points="95,17.2 101,16.8 98,21.6 92,22"/><polygon points="101,16.8 107,16.3 104,21.2 98,21.6"/><polygon points="107,16.3 113,15.9 110,20.7 104,21.2"/><polygon points="89,26 95,25.5 92,22 86.5,22.2"/><polygon points="95,25.5 101,25 98,21.6 92,22"/><polygon points="101,25 107,24.5 104,21.2 98,21.6"/><polygon points="107,24.5 113,24 110,20.7 104,21.2"/></g>' +
        '<rect x="115" y="15.4" width="5.5" height="8.5" rx="2" fill="#2A211C" stroke="#0C0907" stroke-width="0.8"/>' +
        '</svg>';
    }
    if (id === 'cleave') {
      return '<svg viewBox="0 0 120 48" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#606866"/><stop offset="0.32" stop-color="#ACB5B2"/><stop offset="0.76" stop-color="#DCE4E1"/><stop offset="1" stop-color="#8A9390"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E462E"/><stop offset="0.5" stop-color="#4A2D1C"/><stop offset="1" stop-color="#27150C"/></linearGradient>' +
        '</defs>' +
        '<path d="M8,10 Q38,8 70,11 L70,38 Q38,42 8,36 Q6,23 8,10 Z" fill="url(#' + p + '_bl)" stroke="#202624" stroke-width="1"/>' +
        '<circle cx="15" cy="16" r="3" fill="#1C2220" stroke="#75807D" stroke-width="0.7"/>' +
        '<path d="M16,28 L56,24 M22,19 L48,22 M30,33 L62,31" stroke="#363D3B" stroke-width="0.55" opacity="0.38"/>' +
        '<path d="M9,34.5 Q39,40.2 69,36.4" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.62"/>' +
        '<path d="M68,12 L111,14.5 Q116,16 115.5,22.5 Q115,28 109,28.5 L68,23.5 Z" fill="url(#' + p + '_wd)" stroke="#180D06" stroke-width="1"/>' +
        '<circle cx="78" cy="18.2" r="2.1" fill="#C9A86A" stroke="#1E1308" stroke-width="0.5"/>' +
        '<circle cx="92" cy="19.6" r="2.1" fill="#C9A86A" stroke="#1E1308" stroke-width="0.5"/>' +
        '<circle cx="105" cy="21" r="2.1" fill="#C9A86A" stroke="#1E1308" stroke-width="0.5"/>' +
        '</svg>';
    }
    if (id === 'gauze') {
      return '<svg viewBox="0 0 96 64" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_gz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6F2EA"/><stop offset="0.65" stop-color="#E1DACB"/><stop offset="1" stop-color="#BCB3A0"/></linearGradient>' +
        '<pattern id="' + p + '_wv" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3 L6,3 M3,0 L3,6" stroke="#9B907D" stroke-width="0.55" opacity="0.4"/></pattern>' +
        '</defs>' +
        '<rect x="14" y="13" width="68" height="40" rx="7" fill="#8C806F" opacity="0.42" transform="rotate(-4 48 32)"/>' +
        '<rect x="12" y="10" width="70" height="42" rx="7" fill="url(#' + p + '_gz)" stroke="#685F52" stroke-width="1" transform="rotate(2 47 31)"/>' +
        '<rect x="14" y="12" width="66" height="38" rx="6" fill="url(#' + p + '_wv)" transform="rotate(2 47 31)"/>' +
        '<path d="M18,17 Q46,13 74,18" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.55"/>' +
        '</svg>';
    }
    return handSVG(false, p);
  }

  // Illustrated pale 5-finger hand matching the reference silhouette (open palm vs gripping tool)
  function handSVG(gripping, pfx) {
    const gid = (pfx || 'hd') + '_sk';
    const defs =
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#F7E4D8"/><stop offset="0.58" stop-color="#ECD0BE"/><stop offset="1" stop-color="#CFA994"/>' +
      '</linearGradient></defs>';
    if (gripping) {
      return '<svg viewBox="0 0 96 104" xmlns="http://www.w3.org/2000/svg">' + defs +
        // Wrist base
        '<path d="M40,74 L38,98 L68,98 L68,70 Z" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.35"/>' +
        // Closed palm gripping handle
        '<path d="M30,44 Q35,30 53,34 L69,46 Q74,64 60,76 L36,72 Q26,60 30,44 Z" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.35"/>' +
        // Curled fingers
        '<rect x="27" y="34" width="16" height="9" rx="4.5" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.15"/>' +
        '<rect x="24" y="42" width="18" height="9" rx="4.5" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.15"/>' +
        '<rect x="26" y="50" width="17" height="8.5" rx="4.2" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.15"/>' +
        '<rect x="30" y="58" width="14" height="7.5" rx="3.8" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.15"/>' +
        // Opposing thumb
        '<path d="M39,36 Q46,24 56,28 Q60,34 52,43 L41,42 Z" fill="url(#' + gid + ')" stroke="#705246" stroke-width="1.2"/>' +
        '</svg>';
    }
    // Exact open 5-finger pale hand silhouette from reference (thumb on left, 4 slender fingers slightly fanned upward)
    return '<svg viewBox="0 0 96 108" xmlns="http://www.w3.org/2000/svg">' + defs +
      '<path d="M40,86 L40,104 L68,104 L68,84 ' +
      'C75,78 79,68 78,56 ' +
      'L78,28 C78,23 72,22 70,27 L67,48 ' +
      'L66,16 C66,10 59,10 58,16 L57,46 ' +
      'L53,12 C52,6 45,7 45,13 L46,47 ' +
      'L38,18 C36,13 30,15 31,21 L38,53 ' +
      'C34,54 27,48 20,42 C16,38 11,43 15,48 ' +
      'C22,58 29,72 40,86 Z" ' +
      'fill="url(#' + gid + ')" stroke="#6D5144" stroke-width="1.5" stroke-linejoin="round"/>' +
      // Subtle soft palm crease lines
      '<path d="M42,60 Q52,64 62,60 M46,72 Q56,74 64,69" fill="none" stroke="#B68B78" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>' +
      '</svg>';
  }

  let trayEl, handEl, handToolEl, handGloveEl, lampTimer = 0, activeMode = false;
  let equippedTool = 'scalpel', lastSlotTap = { id: null, time: 0 };
  let handPos = { x: 140, y: 260 };
  let handDrag = { active: false, id: null, offX: 0, offY: 0, prevX: 0, prevY: 0, carving: false, wiping: false };
  let slabSwipe = { active: false, prevX: 0, prevY: 0 };

  function renderTray() {
    if (!trayEl) return;
    let html = '<div class="or-tray-head">Tools</div><div class="or-tool-grid">';
    for (let i = 0; i < TOOLS.length; i++) {
      const t = TOOLS[i];
      const eq = t.id === 'hand' ? !equippedTool : equippedTool === t.id;
      html += '<button type="button" class="or-tool-slot' + (eq ? ' is-equipped' : '') + '" data-tool="' + t.id + '" aria-label="' + t.label + '">' +
        '<span class="or-grab-ring"></span>' +
        '<div class="or-slot-svg">' + toolSVG(t.id, 'tr') + '</div>' +
        '<span class="or-slot-label">' + t.label + '</span>' +
        '</button>';
    }
    html += '</div><div class="or-tray-hint">Double-tap<br>to grab</div>';
    trayEl.innerHTML = html;

    trayEl.querySelectorAll('.or-tool-slot').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const tid = btn.dataset.tool, r = btn.getBoundingClientRect();
        moveHand(r.left + r.width * 0.45, r.top + r.height * 0.5);
        const now = performance.now();
        if (lastSlotTap.id === tid && now - lastSlotTap.time < 440) {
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
    handToolEl.classList.toggle('is-gauze', equippedTool === 'gauze');
    handToolEl.innerHTML = equippedTool ? toolSVG(equippedTool, 'hd') : '';
    handGloveEl.innerHTML = handSVG(Boolean(equippedTool), 'cur');
    if (trayEl) {
      trayEl.querySelectorAll('.or-tool-slot').forEach((b) => {
        const eq = b.dataset.tool === 'hand' ? !equippedTool : b.dataset.tool === equippedTool;
        b.classList.toggle('is-equipped', eq);
      });
    }
  }

  function getActiveTip(hx, hy) {
    // Tip offsets match blade tip or gauze center when holding!
    if (!equippedTool) return { x: hx + 16, y: hy + 10 };
    if (equippedTool === 'gauze') return { x: hx + 12, y: hy + 12 };
    return { x: hx - 22, y: hy + 10 };
  }

  function moveHand(x, y) {
    if (!activeMode || !handEl) return;
    handPos.x = x; handPos.y = y;
    handEl.classList.add('is-visible');
    handEl.style.transform = 'translate3d(' + (x - 30) + 'px,' + (y - 34) + 'px,0)';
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
    equippedTool = id === 'hand' ? null : id;
    updateHandVisual();
    if (slotBtn) {
      slotBtn.classList.remove('is-flash');
      void slotBtn.offsetWidth;
      slotBtn.classList.add('is-flash');
    }
    const b = window.__CS_BRIDGE__;
    if (b) {
      b.playPickup();
      if (!equippedTool) b.notify('Empty hand — hold & drag freely');
      else if (equippedTool === 'gauze') b.notify('Gauze — wipe across blood only');
      else {
        b.setBlade(equippedTool);
        b.notify('Equipped: ' + equippedTool.charAt(0).toUpperCase() + equippedTool.slice(1));
      }
    }
  }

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
      moveHand(window.innerWidth * 0.42, window.innerHeight * 0.46);
      scheduleLampFlicker();
      const b = window.__CS_BRIDGE__;
      if (b && equippedTool && equippedTool !== 'gauze') b.setBlade(equippedTool);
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

  function isOverSlab(cx, cy) {
    const slab = document.getElementById('slashCanvas');
    if (!slab) return false;
    const r = slab.getBoundingClientRect();
    return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  }

  function init() {
    trayEl = document.getElementById('orTray');
    handEl = document.getElementById('orHand');
    handToolEl = document.getElementById('orHandTool');
    handGloveEl = document.getElementById('orHandGlove');

    const slab = document.getElementById('slashCanvas');
    if (slab) {
      // Direct touch on Slab (with gauze -> wipes blood; with blade -> moves hand & cuts)
      slab.addEventListener('pointerdown', (e) => {
        if (!activeMode) return;
        moveHand(e.clientX, e.clientY);
        slabSwipe = { active: true, prevX: e.clientX, prevY: e.clientY };
        if (equippedTool === 'gauze' && window.__CS_BRIDGE__) {
          window.__CS_BRIDGE__.wipeAt(e.clientX, e.clientY, null, null);
        }
      }, true);
      slab.addEventListener('pointermove', (e) => {
        if (!activeMode || !slabSwipe.active) return;
        moveHand(e.clientX, e.clientY);
        if (equippedTool === 'gauze' && window.__CS_BRIDGE__) {
          window.__CS_BRIDGE__.wipeAt(e.clientX, e.clientY, slabSwipe.prevX, slabSwipe.prevY);
        }
        slabSwipe.prevX = e.clientX; slabSwipe.prevY = e.clientY;
      }, true);
      const endSlab = () => { slabSwipe.active = false; };
      slab.addEventListener('pointerup', endSlab, true);
      slab.addEventListener('pointercancel', endSlab, true);
    }

    // Hold directly on the Hand and drag it naturally anywhere!
    if (handEl) {
      handEl.addEventListener('pointerdown', (e) => {
        if (!activeMode) return;
        e.stopPropagation();
        handEl.classList.add('is-holding');
        handDrag = {
          active: true, id: e.pointerId,
          offX: handPos.x - e.clientX, offY: handPos.y - e.clientY,
          prevX: handPos.x, prevY: handPos.y,
          carving: false, wiping: false
        };
        try { handEl.setPointerCapture(e.pointerId); } catch {}
        const tip = getActiveTip(handPos.x, handPos.y);
        if (equippedTool && equippedTool !== 'gauze' && isOverSlab(tip.x, tip.y) && window.__CS_BRIDGE__) {
          handDrag.carving = window.__CS_BRIDGE__.extDown(tip.x, tip.y);
        } else if (equippedTool === 'gauze' && isOverSlab(tip.x, tip.y) && window.__CS_BRIDGE__) {
          handDrag.wiping = true;
          window.__CS_BRIDGE__.wipeAt(tip.x, tip.y, null, null);
          handDrag.prevX = tip.x; handDrag.prevY = tip.y;
        }
      });

      handEl.addEventListener('pointermove', (e) => {
        if (!handDrag.active || e.pointerId !== handDrag.id) return;
        e.stopPropagation();
        const nx = Math.max(8, Math.min(window.innerWidth - 8, e.clientX + handDrag.offX));
        const ny = Math.max(8, Math.min(window.innerHeight - 8, e.clientY + handDrag.offY));
        moveHand(nx, ny);
        const tip = getActiveTip(nx, ny);
        const b = window.__CS_BRIDGE__;
        if (!b) return;
        if (equippedTool && equippedTool !== 'gauze') {
          if (isOverSlab(tip.x, tip.y)) {
            if (!handDrag.carving) handDrag.carving = b.extDown(tip.x, tip.y);
            else b.extMove(tip.x, tip.y);
          } else if (handDrag.carving) {
            b.extUp();
            handDrag.carving = false;
          }
        } else if (equippedTool === 'gauze') {
          if (isOverSlab(tip.x, tip.y)) {
            b.wipeAt(tip.x, tip.y, handDrag.wiping ? handDrag.prevX : null, handDrag.wiping ? handDrag.prevY : null);
            handDrag.wiping = true;
            handDrag.prevX = tip.x; handDrag.prevY = tip.y;
          } else {
            handDrag.wiping = false;
          }
        }
      });

      const endHand = (e) => {
        if (!handDrag.active || (e.pointerId !== undefined && e.pointerId !== handDrag.id)) return;
        e.stopPropagation();
        handEl.classList.remove('is-holding');
        if (handDrag.carving && window.__CS_BRIDGE__) window.__CS_BRIDGE__.extUp();
        // Check if released/double-tapped over a tray slot
        if (trayEl) {
          const slots = trayEl.querySelectorAll('.or-tool-slot');
          for (let i = 0; i < slots.length; i++) {
            const r = slots[i].getBoundingClientRect();
            if (handPos.x >= r.left && handPos.x <= r.right && handPos.y >= r.top && handPos.y <= r.bottom) {
              const tid = slots[i].dataset.tool;
              const now = performance.now();
              if (lastSlotTap.id === tid && now - lastSlotTap.time < 460) {
                lastSlotTap = { id: null, time: 0 };
                equipTool(tid, slots[i]);
              } else {
                lastSlotTap = { id: tid, time: now };
              }
              break;
            }
          }
        }
        handDrag.active = false; handDrag.carving = false; handDrag.wiping = false;
      };
      handEl.addEventListener('pointerup', endHand);
      handEl.addEventListener('pointercancel', endHand);
    }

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

  window.__OR_HOSPITAL__ = {
    setRoomMode,
    blocksCarve: () => activeMode && (!equippedTool || equippedTool === 'gauze')
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
