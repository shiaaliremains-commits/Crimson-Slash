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

  // Weapon handles ALWAYS sit at z-index 2 (UNDER the hand image at z-index 3) so they appear gripped inside the fist.
  // Tip of every blade / bottom edge of dangling gauze / fingertip aligns 1:1 with the cut coordinate.
  const TOOL_GEOM = {
    scalpel: { w: 152, h: 35, tipX: 4.6,  tipY: 19.2, pivotX: 78,  pivotY: 18.5, gripX: 48, gripY: 52, angle: 50, handRot: -23, pose: 'grip',  grab: { l: 24, t: 22, w: 62, h: 86 } },
    knife:   { w: 154, h: 45, tipX: 4.5,  tipY: 19.1, pivotX: 108, pivotY: 22.5, gripX: 48, gripY: 52, angle: 52, handRot: -21, pose: 'grip',  grab: { l: 24, t: 22, w: 62, h: 86 } },
    katana:  { w: 196, h: 45, tipX: 4.5,  tipY: 15.8, pivotX: 152, pivotY: 22.5, gripX: 48, gripY: 52, angle: 55, handRot: -18, pose: 'grip',  grab: { l: 24, t: 22, w: 62, h: 86 } },
    cleave:  { w: 150, h: 62, tipX: 13.2, tipY: 46.5, pivotX: 112, pivotY: 22,   gripX: 48, gripY: 52, angle: 54, handRot: -19, pose: 'grip',  grab: { l: 24, t: 22, w: 62, h: 86 } },
    // Dangling gauze: top corner pinched inside thumb/fingers (38, 38), rest hangs naturally downward to wipe at (40, 96)
    gauze:   { w: 46,  h: 64, tipX: 23,   tipY: 60,   pivotX: 22,  pivotY: 6,    gripX: 40, gripY: 40, angle: -4, handRot: 0,   pose: 'pinch', grab: { l: 20, t: 14, w: 64, h: 66 } },
    hand:    { tipOffX: 46, tipOffY: 14, pose: 'point', grab: { l: 22, t: 26, w: 56, h: 72 } }
  };

  function logWarn(scope, err) {
    if (window.__CS_LOG__) window.__CS_LOG__.warn(scope, err);
    else console.warn('[OR:' + scope + ']', err);
  }

  function computeTipOffset(id) {
    if (!id || id === 'hand') return { x: TOOL_GEOM.hand.tipOffX, y: TOOL_GEOM.hand.tipOffY };
    const g = TOOL_GEOM[id], rad = g.angle * Math.PI / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    const dx = g.tipX - g.pivotX, dy = g.tipY - g.pivotY;
    return { x: g.gripX + dx * cos - dy * sin, y: g.gripY + dx * sin + dy * cos };
  }

  function handImgHTML(pose, rotDeg) {
    if (pose === 'grip') {
      // hand_grip_tilted.png (284x375 -> 68x90). Knuckle grip channel sits at (23, 34) inside 68x90, anchored to (48, 52).
      return '<img class="or-hand-img" src="./assets/hands/hand_grip_tilted.png" alt="" draggable="false" ' +
        'style="left:25px;top:18px;width:68px;height:90px;transform-origin:23px 34px;transform:rotate(' + rotDeg + 'deg)" />';
    }
    if (pose === 'pinch') {
      // hand_pinch.png holds the top edge of the dangling gauze pad; falls back cleanly to hand_open.png if not copied yet.
      return '<img class="or-hand-img" src="./assets/hands/hand_pinch.png" alt="" draggable="false" ' +
        'onerror="this.onerror=null;this.src=\'./assets/hands/hand_open.png\';" ' +
        'style="left:16px;top:6px;width:68px;height:68px;transform-origin:34px 36px;transform:rotate(-8deg)" />';
    }
    // hand_point_right.png (395x557 -> 60x85) for clean aiming/empty hand
    return '<img class="or-hand-img" src="./assets/hands/hand_point_right.png" alt="" draggable="false" ' +
      'style="left:18px;top:10px;width:60px;height:85px" />';
  }

  function danglingGauzeSVG(pfx) {
    const p = pfx + '_dgz';
    return '<svg viewBox="0 0 46 64" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<linearGradient id="' + p + '_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FAF7F1"/><stop offset="0.55" stop-color="#EAE2D5"/><stop offset="1" stop-color="#C8BEAD"/></linearGradient>' +
      '<pattern id="' + p + '_wv" width="4.5" height="4.5" patternUnits="userSpaceOnUse"><path d="M0,2.2 L4.5,2.2 M2.2,0 L2.2,4.5" stroke="#9C9282" stroke-width="0.45" opacity="0.48"/></pattern></defs>' +
      // Back folded hanging sheet
      '<path d="M18,2 C26,1 34,8 40,26 C44,40 42,56 32,60 C22,62 12,56 9,42 C6,28 11,10 18,2 Z" fill="#BEB5A4" opacity="0.72"/>' +
      // Main pinched sterile cotton gauze draping downward
      '<path d="M19,2 C27,2 33,14 37,30 C41,44 37,59 25,61 C14,62 6,52 6,38 C6,24 13,10 19,2 Z" fill="url(#' + p + '_g)" stroke="#746B5C" stroke-width="0.85" stroke-linejoin="round"/>' +
      '<path d="M19,3 C26,3 32,14 36,30 C40,43 36,57 25,59 C15,60 8,51 8,38 C8,25 14,11 19,3 Z" fill="url(#' + p + '_wv)"/>' +
      // Soft vertical hanging crease shadows
      '<path d="M20,8 C22,22 20,40 18,56 M24,10 C28,24 29,40 28,55" fill="none" stroke="#9C9282" stroke-width="0.7" opacity="0.45"/>' +
      '<path d="M16,12 C12,26 11,40 13,52" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.65"/></svg>';
  }

  function toolSVG(id, pfx) {
    const p = pfx + '_' + id;
    if (id === 'scalpel') {
      return '<svg viewBox="0 0 132 30" xmlns="http://www.w3.org/2000/svg"><defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFD9D9"/><stop offset="0.34" stop-color="#F8FAFA"/><stop offset="0.62" stop-color="#AAB6B6"/><stop offset="0.86" stop-color="#6B7575"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>' +
        '<linearGradient id="' + p + '_hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4EBEB"/><stop offset="0.24" stop-color="#B8C2C1"/><stop offset="0.6" stop-color="#737D7D"/><stop offset="0.9" stop-color="#4F5858"/><stop offset="1" stop-color="#8A9494"/></linearGradient></defs>' +
        '<path d="M4,16.5 C10,12.5 23,11.2 38,11.4 L43,12.2 L43,18.4 C32,21.2 14,21.2 4,16.5 Z" fill="url(#' + p + '_bl)" stroke="#232A2A" stroke-width="0.65" stroke-linejoin="round"/>' +
        '<path d="M6,16.8 C15,19.2 30,19.2 41,17.3 L41,18.2 C30,20.4 14,20.4 6,16.8 Z" fill="#FFFFFF" opacity="0.88"/>' +
        '<rect x="36" y="13.8" width="9" height="2" rx="0.8" fill="#1F2525" opacity="0.82"/>' +
        '<path d="M41,12.5 L68,11.4 L124,10.5 C128,10.6 130,12.8 130,15.6 C130,18.6 128,20.8 124,21 L68,20.4 L41,18.8 Z" fill="url(#' + p + '_hd)" stroke="#1E2424" stroke-width="0.7"/>' +
        '<line x1="43" y1="12.9" x2="124" y2="11.4" stroke="#FFFFFF" stroke-width="0.65" opacity="0.66"/>' +
        '<g stroke="#202727" stroke-width="0.55" opacity="0.65"><line x1="48" y1="12.3" x2="48" y2="15.4"/><line x1="52" y1="12.2" x2="52" y2="14.3"/><line x1="56" y1="12" x2="56" y2="15.4"/><line x1="60" y1="11.9" x2="60" y2="14.3"/><line x1="64" y1="11.7" x2="64" y2="15.4"/></g>' +
        '<g stroke="#1C2222" stroke-width="0.75" opacity="0.52"><line x1="80" y1="12" x2="78" y2="19.6"/><line x1="86" y1="11.9" x2="84" y2="19.6"/><line x1="92" y1="11.8" x2="90" y2="19.7"/><line x1="98" y1="11.8" x2="96" y2="19.7"/><line x1="104" y1="11.7" x2="102" y2="19.7"/><line x1="110" y1="11.6" x2="108" y2="19.8"/><line x1="116" y1="11.6" x2="114" y2="19.8"/></g></svg>';
    }
    if (id === 'knife') {
      return '<svg viewBox="0 0 138 40" xmlns="http://www.w3.org/2000/svg"><defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#879292"/><stop offset="0.28" stop-color="#EFF4F4"/><stop offset="0.58" stop-color="#BAC5C4"/><stop offset="0.86" stop-color="#586262"/><stop offset="1" stop-color="#F7FAFA"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B4229"/><stop offset="0.4" stop-color="#4A2B18"/><stop offset="0.85" stop-color="#28140A"/><stop offset="1" stop-color="#190B05"/></linearGradient>' +
        '<linearGradient id="' + p + '_br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0D088"/><stop offset="0.5" stop-color="#AE843A"/><stop offset="1" stop-color="#5E4215"/></linearGradient></defs>' +
        '<path d="M4,17 C16,13 40,12.2 68,12.6 L68,26.8 C44,28.8 18,26.4 4,17 Z" fill="url(#' + p + '_bl)" stroke="#1E2424" stroke-width="0.7" stroke-linejoin="round"/>' +
        '<path d="M5,17.4 C19,24.8 43,26.8 66,24.6 L66,26 C42,28.2 18,26 5,17.4 Z" fill="#FFFFFF" opacity="0.76"/>' +
        '<path d="M12,18.4 C28,18.8 48,19.4 66,19.4" fill="none" stroke="#626D6D" stroke-width="0.55" opacity="0.48"/>' +
        '<path d="M66,12.2 L74,12.2 L74,27.2 L67,27.2 C65.8,24 65.8,16 66,12.2 Z" fill="url(#' + p + '_br)" stroke="#2A1C0A" stroke-width="0.65"/>' +
        '<path d="M74,9.8 L77.5,9.8 L77.5,31.2 C74.8,31.4 73.5,29.8 74,27.2 Z" fill="#2A2622" stroke="#0F0D0B" stroke-width="0.65"/>' +
        '<path d="M77.5,14 C94,12.6 116,13.2 132,14.8 C135.5,16 136,22.2 133,26.2 C128,28.8 112,26.6 92,26.2 C84,26 80,26.8 77.5,26 Z" fill="url(#' + p + '_wd)" stroke="#160B05" stroke-width="0.7"/>' +
        '<circle cx="89" cy="19.8" r="2" fill="url(#' + p + '_br)" stroke="#1B1207" stroke-width="0.5"/>' +
        '<circle cx="107" cy="20" r="2" fill="url(#' + p + '_br)" stroke="#1B1207" stroke-width="0.5"/>' +
        '<circle cx="123" cy="20.4" r="1.8" fill="url(#' + p + '_br)" stroke="#1B1207" stroke-width="0.5"/></svg>';
    }
    if (id === 'katana') {
      return '<svg viewBox="0 0 174 40" xmlns="http://www.w3.org/2000/svg"><defs>' +
        '<linearGradient id="' + p + '_ji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A9494"/><stop offset="0.32" stop-color="#F7FAFA"/><stop offset="0.65" stop-color="#C6CFCE"/><stop offset="0.9" stop-color="#727D7D"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>' +
        '<linearGradient id="' + p + '_hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D18A"/><stop offset="0.5" stop-color="#B68B3C"/><stop offset="1" stop-color="#5B4116"/></linearGradient>' +
        '<linearGradient id="' + p + '_ts" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5C5044"/><stop offset="0.5" stop-color="#26201B"/><stop offset="1" stop-color="#0E0B09"/></linearGradient></defs>' +
        '<path d="M4,14 C30,21 68,23.6 106,18.4 L106,23.8 C68,29.2 30,26.6 8.5,18.8 C5.5,17.2 4.2,15.6 4,14 Z" fill="url(#' + p + '_ji)" stroke="#1C2222" stroke-width="0.65" stroke-linejoin="round"/>' +
        '<path d="M9,18.4 Q16,21.2 23,20.4 T38,23.2 T54,24.4 T70,24.2 T86,23.2 T103,21.4" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.8"/>' +
        '<path d="M104,17.8 L111.5,17.2 L111.5,23.8 L104,24.4 Z" fill="url(#' + p + '_hb)" stroke="#2F210A" stroke-width="0.55"/>' +
        '<ellipse cx="114" cy="20.5" rx="3.2" ry="10.2" fill="url(#' + p + '_ts)" stroke="#0A0806" stroke-width="0.7"/>' +
        '<path d="M117.5,16.4 L167,13.8 L168,22.6 L117.5,24.6 Z" fill="#DBD1BE" stroke="#18120F" stroke-width="0.7"/>' +
        '<g fill="#1F1918" opacity="0.95"><polygon points="118,16.4 124,16 121,20.4 118,24.5"/><polygon points="124,16 131,15.6 127.5,20 121,20.4"/><polygon points="131,15.6 138,15.3 134.5,19.6 127.5,20"/><polygon points="138,15.3 145,14.9 141.5,19.2 134.5,19.6"/><polygon points="145,14.9 152,14.6 148.5,18.8 141.5,19.2"/><polygon points="152,14.6 159,14.2 155.5,18.5 148.5,18.8"/><polygon points="159,14.2 165,13.9 162,18.2 155.5,18.5"/><polygon points="124,24.3 131,24 127.5,20 121,20.4"/><polygon points="131,24 138,23.7 134.5,19.6 127.5,20"/><polygon points="138,23.7 145,23.4 141.5,19.2 134.5,19.6"/><polygon points="145,23.4 152,23.1 148.5,18.8 141.5,19.2"/><polygon points="152,23.1 159,22.8 155.5,18.5 148.5,18.8"/><polygon points="159,22.8 165,22.6 162,18.2 155.5,18.5"/></g>' +
        '<rect x="165" y="13.6" width="5.5" height="9.2" rx="1.8" fill="url(#' + p + '_hb)" stroke="#1A1206" stroke-width="0.65"/></svg>';
    }
    if (id === 'cleave') {
      return '<svg viewBox="0 0 136 56" xmlns="http://www.w3.org/2000/svg"><defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#454B4B"/><stop offset="0.34" stop-color="#6C7474"/><stop offset="0.62" stop-color="#B8C1C0"/><stop offset="0.88" stop-color="#E2E8E7"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F432A"/><stop offset="0.45" stop-color="#492A17"/><stop offset="1" stop-color="#201007"/></linearGradient></defs>' +
        '<path d="M12,8 C40,6 66,8 78,11 L78,44 C52,50 24,48.5 12,42 C9.5,30 9.5,19 12,8 Z" fill="url(#' + p + '_bl)" stroke="#1B2020" stroke-width="0.8" stroke-linejoin="round"/>' +
        '<path d="M12,8 C40,6 66,8 78,11 L78,23 C48,22 26,23 10.6,22 C10.8,16 11.3,11.5 12,8 Z" fill="#2A2F2F" opacity="0.42"/>' +
        '<circle cx="19" cy="16" r="3.2" fill="#181C1C" stroke="#758080" stroke-width="0.7"/>' +
        '<path d="M11.6,39 C30,44.2 54,44.8 77,40.2" fill="none" stroke="#FFFFFF" stroke-width="1.15" opacity="0.82"/>' +
        '<path d="M77,10.8 L84,11.5 L84,28 L77,25.5 Z" fill="#8C9595" stroke="#1E2424" stroke-width="0.7"/>' +
        '<path d="M83,12 L127,14.2 C132,15.2 133,20 131.5,25.2 C129.8,28.4 125,29 116,27.8 L83,25.5 Z" fill="url(#' + p + '_wd)" stroke="#150A04" stroke-width="0.75"/>' +
        '<circle cx="94" cy="19.4" r="2" fill="#D4B06A" stroke="#1D1206" stroke-width="0.5"/>' +
        '<circle cx="109" cy="20.4" r="2" fill="#D4B06A" stroke="#1D1206" stroke-width="0.5"/>' +
        '<circle cx="122" cy="21.4" r="1.9" fill="#D4B06A" stroke="#1D1206" stroke-width="0.5"/></svg>';
    }
    if (id === 'gauze') {
      return pfx === 'hd' ? danglingGauzeSVG(pfx) : '<svg viewBox="0 0 66 44" xmlns="http://www.w3.org/2000/svg"><defs>' +
        '<linearGradient id="' + p + '_g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FAF7F1"/><stop offset="0.6" stop-color="#E8E1D4"/><stop offset="1" stop-color="#C9C0B0"/></linearGradient>' +
        '<pattern id="' + p + '_wv" width="4.5" height="4.5" patternUnits="userSpaceOnUse"><path d="M0,2.2 L4.5,2.2 M2.2,0 L2.2,4.5" stroke="#9C9282" stroke-width="0.45" opacity="0.48"/></pattern></defs>' +
        '<rect x="6" y="7" width="54" height="31" rx="5" fill="#B5AB99" opacity="0.72" transform="rotate(-3 33 22)"/>' +
        '<rect x="5" y="6" width="55" height="31" rx="5" fill="url(#' + p + '_g1)" stroke="#756C5E" stroke-width="0.75" transform="rotate(1.5 33 22)"/>' +
        '<rect x="6.5" y="7.5" width="52" height="28" rx="4" fill="url(#' + p + '_wv)" transform="rotate(1.5 33 22)"/>' +
        '<path d="M10,12 Q33,8 56,12.5" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.72"/></svg>';
    }
    return '<img src="./assets/hands/hand_open.png" alt="Hand" draggable="false" />';
  }

  let trayEl, handEl, handBackEl, handToolEl, handFrontEl, handGrabEl, tipDotEl;
  let lampTimers = [], activeMode = false, equippedTool = 'scalpel', engageMode = false;
  let tipPos = { x: 160, y: 260 }, pendingTip = null, tipRaf = 0;
  let slabSwipe = { active: false, id: null, prevX: 0, prevY: 0 };
  let handDrag = { active: false, id: null, offX: 0, offY: 0, prevX: 0, prevY: 0, carving: false, wiping: false };

  function ensureTipDot() {
    if (!tipDotEl) {
      tipDotEl = document.createElement('div');
      tipDotEl.className = 'or-tip-dot';
      tipDotEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(tipDotEl);
    }
  }
  function updateEngageUI() {
    const moveBtn = trayEl && trayEl.querySelector('[data-eng="move"]');
    const actBtn = trayEl && trayEl.querySelector('[data-eng="act"]');
    if (moveBtn && actBtn) {
      moveBtn.classList.toggle('is-move', !engageMode || !equippedTool);
      actBtn.disabled = !equippedTool;
      const isGauze = equippedTool === 'gauze';
      actBtn.textContent = isGauze ? 'WIPE' : 'CUT';
      actBtn.classList.toggle('is-cut', engageMode && Boolean(equippedTool) && !isGauze);
      actBtn.classList.toggle('is-wipe', engageMode && isGauze);
    }
    if (tipDotEl) {
      tipDotEl.classList.toggle('is-visible', activeMode && Boolean(equippedTool) && !engageMode);
      tipDotEl.classList.toggle('is-wipe', equippedTool === 'gauze');
    }
  }
  function setEngage(next) {
    cancelInteractions(); engageMode = Boolean(next && equippedTool); updateEngageUI();
    if (window.__CS_BRIDGE__) window.__CS_BRIDGE__.notify(!engageMode ? 'Move mode — safe positioning' : (equippedTool === 'gauze' ? 'Wipe mode active' : 'Cut mode active'));
  }
  function upgradeLampMarkup() {
    const lampEl = document.getElementById('orLamp');
    if (!lampEl || lampEl.dataset.upgraded) return;
    lampEl.dataset.upgraded = '1';
    lampEl.innerHTML = '<div class="or-lamp-arm"></div><div class="or-lamp-hood"><div class="or-lamp-ring"><span class="or-led"></span><span class="or-led"></span><span class="or-led"></span><span class="or-led"></span><span class="or-led"></span></div></div><div class="or-lamp-glow"></div>';
  }
  function isOverSlab(cx, cy) {
    const slab = document.getElementById('slashCanvas'); if (!slab) return false;
    const r = slab.getBoundingClientRect(); return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  }
  function highlightTrayAt(cx, cy) {
    if (!trayEl) return null; let found = null;
    trayEl.querySelectorAll('.or-tool-slot').forEach((btn) => {
      const r = btn.getBoundingClientRect(), inside = cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
      btn.classList.toggle('is-hover', inside); if (inside) found = btn;
    });
    return found;
  }
  function renderTray() {
    if (!trayEl) return;
    let html = '<div class="or-tray-head">Tools</div><div class="or-tool-grid">';
    for (let i = 0; i < TOOLS.length; i++) {
      const t = TOOLS[i], eq = t.id === 'hand' ? !equippedTool : equippedTool === t.id;
      html += '<button type="button" class="or-tool-slot' + (eq ? ' is-equipped' : '') + '" data-tool="' + t.id + '" aria-label="' + t.label + '" aria-pressed="' + String(eq) + '">' +
        '<span class="or-grab-ring"></span><div class="or-slot-svg">' + toolSVG(t.id, 'tr') + '</div><span class="or-slot-label">' + t.label + '</span></button>';
    }
    html += '</div><div class="or-engage-seg" role="group" aria-label="Tool action mode">' +
      '<button type="button" class="or-eng-btn" data-eng="move">MOVE</button>' +
      '<button type="button" class="or-eng-btn" data-eng="act">CUT</button></div>';
    trayEl.innerHTML = html;
    trayEl.querySelectorAll('.or-tool-slot').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); equipTool(btn.dataset.tool, btn);
        const r = btn.getBoundingClientRect(); moveHandToTip(r.left + r.width * 0.5, r.top + r.height * 0.5, true);
      });
    });
    trayEl.querySelectorAll('.or-eng-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); setEngage(btn.dataset.eng === 'act'); });
    });
    updateEngageUI();
  }
  function updateHandVisual() {
    if (!handEl) return;
    const g = TOOL_GEOM[equippedTool || 'hand'] || TOOL_GEOM.hand;
    if (equippedTool) {
      handToolEl.style.display = 'block';
      handToolEl.style.width = g.w + 'px'; handToolEl.style.height = g.h + 'px';
      handToolEl.style.left = (g.gripX - g.pivotX) + 'px'; handToolEl.style.top = (g.gripY - g.pivotY) + 'px';
      handToolEl.style.transformOrigin = g.pivotX + 'px ' + g.pivotY + 'px';
      handToolEl.style.transform = 'rotate(' + g.angle + 'deg)';
      handToolEl.innerHTML = toolSVG(equippedTool, 'hd');
    } else { handToolEl.style.display = 'none'; handToolEl.innerHTML = ''; }
    if (handGrabEl && g.grab) {
      handGrabEl.style.left = g.grab.l + 'px'; handGrabEl.style.top = g.grab.t + 'px';
      handGrabEl.style.width = g.grab.w + 'px'; handGrabEl.style.height = g.grab.h + 'px';
    }
    // Strict layering: handle/gauze ALWAYS in handToolEl (z-index 2) UNDER the hand image in handFrontEl (z-index 3)
    handBackEl.innerHTML = '';
    handFrontEl.innerHTML = handImgHTML(g.pose, g.handRot || 0);
    if (trayEl) trayEl.querySelectorAll('.or-tool-slot').forEach((b) => {
      const eq = b.dataset.tool === 'hand' ? !equippedTool : b.dataset.tool === equippedTool;
      b.classList.toggle('is-equipped', eq); b.setAttribute('aria-pressed', String(eq));
    });
    updateEngageUI();
    if (activeMode) moveHandToTip(tipPos.x, tipPos.y, true);
  }
  function flushHandPos() {
    tipRaf = 0; if (!activeMode || !handEl || !pendingTip) return;
    const off = computeTipOffset(equippedTool);
    handEl.classList.add('is-visible');
    handEl.style.transform = 'translate3d(' + (pendingTip.x - off.x).toFixed(1) + 'px,' + (pendingTip.y - off.y).toFixed(1) + 'px,0)';
    if (tipDotEl) tipDotEl.style.transform = 'translate3d(' + (pendingTip.x - 4.5).toFixed(1) + 'px,' + (pendingTip.y - 4.5).toFixed(1) + 'px,0)';
    pendingTip = null;
  }
  function moveHandToTip(sx, sy, immediate) {
    if (!activeMode || !handEl) return;
    const cx = Math.max(0, Math.min(window.innerWidth, sx)), cy = Math.max(0, Math.min(window.innerHeight, sy));
    tipPos.x = cx; tipPos.y = cy; pendingTip = { x: cx, y: cy };
    if (immediate) { if (tipRaf) { cancelAnimationFrame(tipRaf); tipRaf = 0; } flushHandPos(); }
    else if (!tipRaf) tipRaf = requestAnimationFrame(flushHandPos);
  }
  function equipTool(id, slotBtn) {
    cancelInteractions(); equippedTool = id === 'hand' ? null : id;
    if (!equippedTool) engageMode = false;
    updateHandVisual();
    if (slotBtn) { slotBtn.classList.remove('is-flash'); void slotBtn.offsetWidth; slotBtn.classList.add('is-flash'); }
    const b = window.__CS_BRIDGE__;
    if (b) {
      b.playPickup(id);
      if (!equippedTool) b.notify('Empty hand');
      else if (equippedTool === 'gauze') b.notify('Gauze ready — tap WIPE to clean');
      else { b.setBlade(equippedTool); b.notify((id === 'cleave' ? 'Cleaver' : id.charAt(0).toUpperCase() + id.slice(1)) + (engageMode ? ' · CUT' : ' · MOVE')); }
    }
  }
  function syncBlade(bladeId) {
    if (!activeMode) return;
    if (TOOL_GEOM[bladeId] && bladeId !== 'gauze' && bladeId !== 'hand') { if (equippedTool !== bladeId) { equippedTool = bladeId; updateHandVisual(); } }
    else if (bladeId === 'claw' && trayEl) trayEl.querySelectorAll('.or-tool-slot').forEach((b) => { b.classList.remove('is-equipped'); b.setAttribute('aria-pressed', 'false'); });
  }
  function clearLampTimer() { for (let i = 0; i < lampTimers.length; i++) clearTimeout(lampTimers[i]); lampTimers = []; document.body.classList.remove('lamp-dim', 'lamp-off'); }
  function scheduleLampFlicker() {
    clearLampTimer(); if (!activeMode || document.hidden) return;
    lampTimers.push(setTimeout(() => {
      if (!activeMode || document.hidden) return;
      const pat = Math.random() < 0.28 ? [['lamp-off', 110], ['', 100], ['lamp-dim', 160], ['lamp-off', 380 + Math.random() * 420], ['', 140]] : [['lamp-dim', 80], ['', 75], ['lamp-dim', 110], ['', 120]];
      let d = 0; pat.forEach(([cls, dur]) => { lampTimers.push(setTimeout(() => { if (!activeMode) return; document.body.classList.remove('lamp-dim', 'lamp-off'); if (cls) document.body.classList.add(cls); }, d)); d += dur; });
      lampTimers.push(setTimeout(scheduleLampFlicker, d + 400));
    }, 4500 + Math.random() * 7500));
  }
  function cancelInteractions() {
    if (handDrag.carving && window.__CS_BRIDGE__ && window.__CS_BRIDGE__.extUp) window.__CS_BRIDGE__.extUp();
    handDrag = { active: false, id: null, offX: 0, offY: 0, prevX: 0, prevY: 0, carving: false, wiping: false };
    slabSwipe.active = false; slabSwipe.id = null;
    if (handEl) handEl.classList.remove('is-holding'); highlightTrayAt(-100, -100);
    if (window.__CS_BRIDGE__ && window.__CS_BRIDGE__.cancelPointer) window.__CS_BRIDGE__.cancelPointer();
  }
  function setRoomMode(room) {
    cancelInteractions(); activeMode = room === 'hospital'; document.body.classList.toggle('mode-hospital', activeMode);
    if (activeMode) {
      ensureTipDot(); upgradeLampMarkup(); engageMode = false;
      const b = window.__CS_BRIDGE__;
      if (b) { const cur = b.getBlade(); equippedTool = (cur && cur !== 'claw' && TOOL_GEOM[cur]) ? cur : 'scalpel'; if (cur === 'claw') b.setBlade('scalpel'); }
      renderTray(); updateHandVisual(); moveHandToTip(window.innerWidth * 0.36, window.innerHeight * 0.44, true); scheduleLampFlicker();
    } else { clearLampTimer(); if (handEl) handEl.classList.remove('is-visible'); if (tipDotEl) tipDotEl.classList.remove('is-visible'); }
    const presets = document.getElementById('roomModePresets'), readout = document.getElementById('roomModeReadout');
    if (readout) readout.textContent = activeMode ? 'Operating Room' : 'Classic';
    if (presets) presets.querySelectorAll('.seg-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.room === (activeMode ? 'hospital' : 'classic')));
    if (window.__CS_BRIDGE__) requestAnimationFrame(() => window.__CS_BRIDGE__.resize());
  }

  function init() {
    trayEl = document.getElementById('orTray'); handEl = document.getElementById('orHand');
    handBackEl = document.getElementById('orHandBack'); handToolEl = document.getElementById('orHandTool');
    handFrontEl = document.getElementById('orHandFront'); handGrabEl = document.getElementById('orHandGrab');
    ensureTipDot(); upgradeLampMarkup();

    if (handGrabEl) {
      handGrabEl.addEventListener('pointerdown', (e) => {
        if (!activeMode || (e.button !== undefined && e.button !== 0) || handDrag.active) return;
        e.stopPropagation(); handEl.classList.add('is-holding');
        handDrag = { active: true, id: e.pointerId, offX: tipPos.x - e.clientX, offY: tipPos.y - e.clientY, prevX: tipPos.x, prevY: tipPos.y, carving: false, wiping: false };
        try { handGrabEl.setPointerCapture(e.pointerId); } catch (err) { logWarn('grab-cap', err); }
        const b = window.__CS_BRIDGE__;
        if (b && engageMode && equippedTool && equippedTool !== 'gauze' && isOverSlab(tipPos.x, tipPos.y) && b.extDown) handDrag.carving = b.extDown(tipPos.x, tipPos.y);
        else if (b && engageMode && equippedTool === 'gauze' && isOverSlab(tipPos.x, tipPos.y)) { handDrag.wiping = true; b.wipeAt(tipPos.x, tipPos.y, null, null); }
      });
      handGrabEl.addEventListener('pointermove', (e) => {
        if (!handDrag.active || e.pointerId !== handDrag.id) return; e.stopPropagation();
        const nx = Math.max(0, Math.min(window.innerWidth, e.clientX + handDrag.offX)), ny = Math.max(0, Math.min(window.innerHeight, e.clientY + handDrag.offY));
        moveHandToTip(nx, ny, false); highlightTrayAt(e.clientX, e.clientY);
        if (!engageMode) return;
        const b = window.__CS_BRIDGE__; if (!b) return;
        if (equippedTool && equippedTool !== 'gauze' && b.extDown) {
          if (isOverSlab(nx, ny)) { if (!handDrag.carving) handDrag.carving = b.extDown(nx, ny); else b.extMove(nx, ny); }
          else if (handDrag.carving) { b.extUp(); handDrag.carving = false; }
        } else if (equippedTool === 'gauze') {
          if (isOverSlab(nx, ny)) { b.wipeAt(nx, ny, handDrag.wiping ? handDrag.prevX : null, handDrag.wiping ? handDrag.prevY : null); handDrag.wiping = true; handDrag.prevX = nx; handDrag.prevY = ny; }
          else handDrag.wiping = false;
        }
      });
      const endGrab = (e) => {
        if (!handDrag.active || (e && e.pointerId !== undefined && e.pointerId !== handDrag.id)) return;
        if (e) e.stopPropagation(); handEl.classList.remove('is-holding');
        if (handDrag.carving && window.__CS_BRIDGE__ && window.__CS_BRIDGE__.extUp) window.__CS_BRIDGE__.extUp();
        const dropBtn = e ? highlightTrayAt(e.clientX, e.clientY) : null; highlightTrayAt(-100, -100);
        handDrag.active = false; handDrag.id = null; handDrag.carving = false; handDrag.wiping = false;
        if (dropBtn) equipTool(dropBtn.dataset.tool, dropBtn);
      };
      handGrabEl.addEventListener('pointerup', endGrab); handGrabEl.addEventListener('pointercancel', endGrab);
    }

    const slab = document.getElementById('slashCanvas');
    if (slab) {
      slab.addEventListener('pointerdown', (e) => {
        if (!activeMode || handDrag.active || (e.button !== undefined && e.button !== 0) || slabSwipe.active) return;
        slabSwipe = { active: true, id: e.pointerId, prevX: e.clientX, prevY: e.clientY };
        moveHandToTip(e.clientX, e.clientY, true);
        if (engageMode && equippedTool === 'gauze' && window.__CS_BRIDGE__) window.__CS_BRIDGE__.wipeAt(e.clientX, e.clientY, null, null);
      }, true);
      slab.addEventListener('pointermove', (e) => {
        if (!activeMode || !slabSwipe.active || e.pointerId !== slabSwipe.id) return;
        moveHandToTip(e.clientX, e.clientY, false);
        if (engageMode && equippedTool === 'gauze' && window.__CS_BRIDGE__) window.__CS_BRIDGE__.wipeAt(e.clientX, e.clientY, slabSwipe.prevX, slabSwipe.prevY);
        slabSwipe.prevX = e.clientX; slabSwipe.prevY = e.clientY;
      }, true);
      const endSlab = (e) => { if (!slabSwipe.active || (e && e.pointerId !== undefined && e.pointerId !== slabSwipe.id)) return; slabSwipe.active = false; slabSwipe.id = null; };
      slab.addEventListener('pointerup', endSlab, true); slab.addEventListener('pointercancel', endSlab, true);
    }

    const presets = document.getElementById('roomModePresets');
    if (presets) presets.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const room = btn.dataset.room;
        try { localStorage.setItem('cs_room_mode', room); } catch (err) { logWarn('storage', err); }
        setRoomMode(room);
        if (window.__CS_BRIDGE__) window.__CS_BRIDGE__.notify(room === 'hospital' ? 'Operating Room mode' : 'Classic mode');
      });
    });

    const onResize = () => { if (activeMode) moveHandToTip(tipPos.x, tipPos.y, true); };
    window.addEventListener('resize', onResize); window.addEventListener('orientationchange', onResize);
    window.addEventListener('blur', cancelInteractions);
    document.addEventListener('visibilitychange', () => { cancelInteractions(); if (document.hidden) clearLampTimer(); else if (activeMode) scheduleLampFlicker(); });
    let saved = 'classic'; try { saved = localStorage.getItem('cs_room_mode') || 'classic'; } catch (err) { logWarn('storage', err); }
    if (saved === 'hospital') setRoomMode('hospital');
  }

  window.__OR_HOSPITAL__ = {
    setRoomMode,
    syncBlade,
    cancelInteractions,
    blocksCarve: () => activeMode && (!equippedTool || equippedTool === 'gauze' || !engageMode)
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
