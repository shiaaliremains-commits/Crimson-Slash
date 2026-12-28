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

  const TOOL_GEOM = {
    scalpel: { w: 130, h: 30, tipX: 4,  tipY: 16.5, pivotX: 66,  pivotY: 16, gripX: 48, gripY: 44, angle: 36,  pose: 'pinch' },
    knife:   { w: 138, h: 40, tipX: 4,  tipY: 17,   pivotX: 96,  pivotY: 21, gripX: 52, gripY: 50, angle: 30,  pose: 'pinch' },
    katana:  { w: 176, h: 42, tipX: 4,  tipY: 15,   pivotX: 140, pivotY: 21, gripX: 54, gripY: 54, angle: 26,  pose: 'fist'  },
    cleave:  { w: 136, h: 58, tipX: 12, tipY: 44,   pivotX: 104, pivotY: 21, gripX: 54, gripY: 54, angle: 28,  pose: 'fist'  },
    gauze:   { w: 66,  h: 44, tipX: 33, tipY: 22,   pivotX: 33,  pivotY: 22, gripX: 36, gripY: 42, angle: -10, pose: 'press' },
    hand:    { tipOffX: 40, tipOffY: 12, pose: 'open' }
  };

  function logWarn(scope, err) {
    if (window.__CS_LOG__) window.__CS_LOG__.warn(scope, err);
    else console.warn('[OR:' + scope + ']', err);
  }

  function computeTipOffset(id) {
    const g = TOOL_GEOM[id || 'hand'];
    if (!id || id === 'hand') return { x: TOOL_GEOM.hand.tipOffX, y: TOOL_GEOM.hand.tipOffY };
    const rad = g.angle * Math.PI / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    const dx = g.tipX - g.pivotX, dy = g.tipY - g.pivotY;
    return { x: g.gripX + dx * cos - dy * sin, y: g.gripY + dx * sin + dy * cos };
  }

  function toolSVG(id, pfx) {
    const p = pfx + '_' + id;
    if (id === 'scalpel') {
      return '<svg viewBox="0 0 130 30" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0.1" y2="1"><stop offset="0" stop-color="#D6DFDF"/><stop offset="0.34" stop-color="#F7FAFA"/><stop offset="0.62" stop-color="#B0BCBC"/><stop offset="0.86" stop-color="#6F7A7A"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>' +
        '<linearGradient id="' + p + '_hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6ECEC"/><stop offset="0.24" stop-color="#BAC4C3"/><stop offset="0.58" stop-color="#768080"/><stop offset="0.88" stop-color="#535C5C"/><stop offset="1" stop-color="#8B9494"/></linearGradient>' +
        '<linearGradient id="' + p + '_kn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#626C6C"/><stop offset="0.5" stop-color="#9BA5A5"/><stop offset="1" stop-color="#596363"/></linearGradient>' +
        '</defs>' +
        '<path d="M4,16.5 C10,12.5 22,11.2 38,11.4 L43,12.2 L43,18.4 C32,21.2 14,21.2 4,16.5 Z" fill="url(#' + p + '_bl)" stroke="#232A2A" stroke-width="0.7" stroke-linejoin="round"/>' +
        '<path d="M6,16.8 C15,19.2 30,19.2 41,17.3 L41,18.2 C30,20.4 14,20.4 6,16.8 Z" fill="#FFFFFF" opacity="0.85"/>' +
        '<path d="M12,13.6 L39,13.4" stroke="#7E8888" stroke-width="0.5" opacity="0.6"/>' +
        '<path d="M27,13.2 L35,13.2 L35,14.8 L27,14.8 Z" fill="#323A3A" opacity="0.25"/>' +
        '<rect x="36" y="13.8" width="9" height="2" rx="0.8" fill="#1F2525" opacity="0.85"/>' +
        '<path d="M41,12.5 L68,11.4 L122,10.5 C126.5,10.6 128,12.8 128,15.6 C128,18.6 126.4,20.8 122,21 L68,20.4 L41,18.8 Z" fill="url(#' + p + '_hd)" stroke="#1E2424" stroke-width="0.8"/>' +
        '<line x1="43" y1="12.9" x2="123" y2="11.4" stroke="#FFFFFF" stroke-width="0.7" opacity="0.68"/>' +
        '<g stroke="#222929" stroke-width="0.6" opacity="0.68"><line x1="48" y1="12.3" x2="48" y2="15.4"/><line x1="52" y1="12.2" x2="52" y2="14.3"/><line x1="56" y1="12" x2="56" y2="15.4"/><line x1="60" y1="11.9" x2="60" y2="14.3"/><line x1="64" y1="11.7" x2="64" y2="15.4"/><line x1="68" y1="11.6" x2="68" y2="14.3"/></g>' +
        '<rect x="76" y="11.8" width="44" height="8" rx="2.2" fill="url(#' + p + '_kn)" opacity="0.7"/>' +
        '<g stroke="#1C2222" stroke-width="0.8" opacity="0.58"><line x1="80" y1="12" x2="78" y2="19.6"/><line x1="85" y1="11.9" x2="83" y2="19.6"/><line x1="90" y1="11.8" x2="88" y2="19.7"/><line x1="95" y1="11.8" x2="93" y2="19.7"/><line x1="100" y1="11.7" x2="98" y2="19.7"/><line x1="105" y1="11.7" x2="103" y2="19.7"/><line x1="110" y1="11.6" x2="108" y2="19.8"/><line x1="115" y1="11.6" x2="113" y2="19.8"/></g>' +
        '</svg>';
    }
    if (id === 'knife') {
      return '<svg viewBox="0 0 138 40" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A9494"/><stop offset="0.28" stop-color="#EEF3F3"/><stop offset="0.58" stop-color="#BDC7C6"/><stop offset="0.86" stop-color="#5B6565"/><stop offset="1" stop-color="#F6F9F9"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B4229"/><stop offset="0.4" stop-color="#4A2B18"/><stop offset="0.85" stop-color="#29150B"/><stop offset="1" stop-color="#1A0C06"/></linearGradient>' +
        '<linearGradient id="' + p + '_br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0D088"/><stop offset="0.5" stop-color="#AE843A"/><stop offset="1" stop-color="#5F4316"/></linearGradient>' +
        '</defs>' +
        '<path d="M4,17 C16,13 40,12.2 68,12.6 L68,26.8 C44,28.8 18,26.4 4,17 Z" fill="url(#' + p + '_bl)" stroke="#1E2424" stroke-width="0.85" stroke-linejoin="round"/>' +
        '<path d="M5,17.4 C19,24.8 43,26.8 66,24.6 L66,26 C42,28.2 18,26 5,17.4 Z" fill="#FFFFFF" opacity="0.72"/>' +
        '<path d="M8,16.4 C24,13.8 46,13.2 66,13.4" fill="none" stroke="#FFFFFF" stroke-width="0.75" opacity="0.55"/>' +
        '<path d="M12,18.4 C28,18.8 48,19.4 66,19.4" fill="none" stroke="#646E6E" stroke-width="0.6" opacity="0.5"/>' +
        '<path d="M66,12.2 L74,12.2 L74,27.2 L67,27.2 C65.8,24 65.8,16 66,12.2 Z" fill="url(#' + p + '_br)" stroke="#2A1C0A" stroke-width="0.75"/>' +
        '<path d="M74,9.8 L77.5,9.8 L77.5,31.2 C74.8,31.4 73.5,29.8 74,27.2 Z" fill="#2A2622" stroke="#0F0D0B" stroke-width="0.7"/>' +
        '<path d="M77.5,14 C94,12.6 116,13.2 132,14.8 C135.5,16 136,22.2 133,26.2 C128,28.8 112,26.6 92,26.2 C84,26 80,26.8 77.5,26 Z" fill="url(#' + p + '_wd)" stroke="#160B05" stroke-width="0.85"/>' +
        '<path d="M81,17.2 C98,15.5 114,17.2 131,18.2 M81,22.2 C98,24.2 115,21.8 130,23" fill="none" stroke="#8A5B3C" stroke-width="0.65" opacity="0.45"/>' +
        '<circle cx="89" cy="19.8" r="2.1" fill="url(#' + p + '_br)" stroke="#1B1207" stroke-width="0.55"/>' +
        '<circle cx="107" cy="20" r="2.1" fill="url(#' + p + '_br)" stroke="#1B1207" stroke-width="0.55"/>' +
        '<circle cx="123" cy="20.4" r="1.9" fill="url(#' + p + '_br)" stroke="#1B1207" stroke-width="0.55"/>' +
        '</svg>';
    }
    if (id === 'katana') {
      return '<svg viewBox="0 0 176 42" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_ji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C9696"/><stop offset="0.32" stop-color="#F6F9F9"/><stop offset="0.65" stop-color="#C8D1D0"/><stop offset="0.9" stop-color="#758080"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>' +
        '<linearGradient id="' + p + '_hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D18A"/><stop offset="0.5" stop-color="#B68B3C"/><stop offset="1" stop-color="#5B4116"/></linearGradient>' +
        '<linearGradient id="' + p + '_ts" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5C5044"/><stop offset="0.5" stop-color="#26201B"/><stop offset="1" stop-color="#0E0B09"/></linearGradient>' +
        '</defs>' +
        '<path d="M4,15 C30,22 68,24.6 108,19.4 L108,24.8 C68,30.2 30,27.6 8.5,19.8 C5.5,18.2 4.2,16.6 4,15 Z" fill="url(#' + p + '_ji)" stroke="#1C2222" stroke-width="0.75" stroke-linejoin="round"/>' +
        '<path d="M12,17.2 C38,23.2 72,25.2 108,21.2" fill="none" stroke="#5A6464" stroke-width="0.55" opacity="0.55"/>' +
        '<path d="M9,19.4 Q16,22.2 23,21.4 T38,24.2 T54,25.4 T70,25.2 T86,24.2 T105,22.4" fill="none" stroke="#FFFFFF" stroke-width="0.95" opacity="0.78"/>' +
        '<line x1="12.2" y1="17.2" x2="10.4" y2="20.4" stroke="#6B7575" stroke-width="0.55" opacity="0.7"/>' +
        '<path d="M106,18.8 L113.5,18.2 L113.5,24.8 L106,25.4 Z" fill="url(#' + p + '_hb)" stroke="#2F210A" stroke-width="0.65"/>' +
        '<ellipse cx="116" cy="21.5" rx="3.4" ry="10.6" fill="url(#' + p + '_ts)" stroke="#0A0806" stroke-width="0.8"/>' +
        '<ellipse cx="116" cy="21.5" rx="1.6" ry="5.5" fill="none" stroke="#8C7454" stroke-width="0.45" opacity="0.5"/>' +
        '<path d="M119.5,17.4 L169,14.8 L170,23.6 L119.5,25.6 Z" fill="#DBD1BE" stroke="#18120F" stroke-width="0.8"/>' +
        '<g fill="#1F1918" opacity="0.95">' +
        '<polygon points="120,17.4 126,17 123,21.4 120,25.5"/><polygon points="126,17 133,16.6 129.5,21 123,21.4"/>' +
        '<polygon points="133,16.6 140,16.3 136.5,20.6 129.5,21"/><polygon points="140,16.3 147,15.9 143.5,20.2 136.5,20.6"/>' +
        '<polygon points="147,15.9 154,15.6 150.5,19.8 143.5,20.2"/><polygon points="154,15.6 161,15.2 157.5,19.5 150.5,19.8"/>' +
        '<polygon points="161,15.2 167,14.9 164,19.2 157.5,19.5"/><polygon points="126,25.3 133,25 129.5,21 123,21.4"/>' +
        '<polygon points="133,25 140,24.7 136.5,20.6 129.5,21"/><polygon points="140,24.7 147,24.4 143.5,20.2 136.5,20.6"/>' +
        '<polygon points="147,24.4 154,24.1 150.5,19.8 143.5,20.2"/><polygon points="154,24.1 161,23.8 157.5,19.5 150.5,19.8"/>' +
        '<polygon points="161,23.8 167,23.6 164,19.2 157.5,19.5"/></g>' +
        '<rect x="167" y="14.6" width="5.5" height="9.2" rx="1.8" fill="url(#' + p + '_hb)" stroke="#1A1206" stroke-width="0.7"/>' +
        '</svg>';
    }
    if (id === 'cleave') {
      return '<svg viewBox="0 0 136 58" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#484E4E"/><stop offset="0.34" stop-color="#6E7676"/><stop offset="0.62" stop-color="#B8C1C0"/><stop offset="0.88" stop-color="#E2E8E7"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>' +
        '<linearGradient id="' + p + '_wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#70442B"/><stop offset="0.45" stop-color="#4B2B18"/><stop offset="1" stop-color="#221108"/></linearGradient>' +
        '</defs>' +
        '<path d="M12,9 C40,7 66,9 78,12 L78,45 C52,51 24,50 12,44 C9.5,32 9.5,20 12,9 Z" fill="url(#' + p + '_bl)" stroke="#1B2020" stroke-width="0.95" stroke-linejoin="round"/>' +
        '<path d="M12,9 C40,7 66,9 78,12 L78,24 C48,23 26,24 10.6,23 C10.8,17 11.3,12.5 12,9 Z" fill="#2A2F2F" opacity="0.42"/>' +
        '<circle cx="19" cy="17" r="3.4" fill="#181C1C" stroke="#758080" stroke-width="0.8"/>' +
        '<path d="M11.6,40.5 C30,45.8 54,46.4 77,41.6" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.8"/>' +
        '<path d="M12.2,43.2 C28,48.8 54,49.8 77,44.2" fill="none" stroke="#4F5858" stroke-width="0.6" opacity="0.5"/>' +
        '<path d="M22,31 L62,27 M30,36 L58,34 M18,27 L42,26" stroke="#2D3333" stroke-width="0.5" opacity="0.34"/>' +
        '<path d="M77,11.8 L84,12.5 L84,29 L77,26.5 Z" fill="#8C9595" stroke="#1E2424" stroke-width="0.8"/>' +
        '<path d="M83,13 L127,15.2 C132,16.2 133,21 131.5,26.2 C129.8,29.4 125,30 116,28.8 L83,26.5 Z" fill="url(#' + p + '_wd)" stroke="#150A04" stroke-width="0.9"/>' +
        '<path d="M86,18.2 C104,17.4 118,19.4 129,20.2" fill="none" stroke="#8F5B3D" stroke-width="0.7" opacity="0.42"/>' +
        '<circle cx="94" cy="20.4" r="2.2" fill="#D4B06A" stroke="#1D1206" stroke-width="0.55"/>' +
        '<circle cx="109" cy="21.4" r="2.2" fill="#D4B06A" stroke="#1D1206" stroke-width="0.55"/>' +
        '<circle cx="122" cy="22.4" r="2" fill="#D4B06A" stroke="#1D1206" stroke-width="0.55"/>' +
        '</svg>';
    }
    if (id === 'gauze') {
      return '<svg viewBox="0 0 66 44" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
        '<linearGradient id="' + p + '_g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FAF7F1"/><stop offset="0.6" stop-color="#E8E1D4"/><stop offset="1" stop-color="#C9C0B0"/></linearGradient>' +
        '<pattern id="' + p + '_wv" width="4.5" height="4.5" patternUnits="userSpaceOnUse"><path d="M0,2.2 L4.5,2.2 M2.2,0 L2.2,4.5" stroke="#9C9282" stroke-width="0.45" opacity="0.48"/></pattern>' +
        '</defs>' +
        '<rect x="6" y="7" width="54" height="31" rx="5" fill="#B5AB99" opacity="0.75" transform="rotate(-3 33 22)"/>' +
        '<rect x="5" y="6" width="55" height="31" rx="5" fill="url(#' + p + '_g1)" stroke="#756C5E" stroke-width="0.8" transform="rotate(1.5 33 22)"/>' +
        '<rect x="6.5" y="7.5" width="52" height="28" rx="4" fill="url(#' + p + '_wv)" transform="rotate(1.5 33 22)"/>' +
        '<path d="M10,12 Q33,8 56,12.5" fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.72"/>' +
        '<path d="M12,24 Q32,26 52,23" fill="none" stroke="#9C9282" stroke-width="0.6" opacity="0.38"/>' +
        '<path d="M5,18 L2,17.5 M61,26 L64,26.5 M18,37 L17.5,39.5" stroke="#E8E1D4" stroke-width="0.7" stroke-linecap="round"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(p) + openHandPath(p) + '</svg>';
  }

  function gloveDefs(id) {
    return '<defs>' +
      '<linearGradient id="' + id + '_gl" x1="0.1" y1="0" x2="0.95" y2="1"><stop offset="0" stop-color="#F6F3EE"/><stop offset="0.48" stop-color="#E3DDD5"/><stop offset="0.84" stop-color="#C3BBB1"/><stop offset="1" stop-color="#9E968C"/></linearGradient>' +
      '<linearGradient id="' + id + '_glD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7D0C7"/><stop offset="1" stop-color="#9E968C"/></linearGradient>' +
      '<linearGradient id="' + id + '_cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDE9E2"/><stop offset="0.5" stop-color="#CFC8BF"/><stop offset="1" stop-color="#ABA399"/></linearGradient>' +
      '</defs>';
  }

  function openHandPath(id) {
    return '<path d="M48,126 L48,104 C41,94 35,84 32,74 C27,68 18,60 13,54 C10,49 16,44 21,49 C26,54 31,58 35,61 ' +
      'L36,16 C36,9.5 44,9.5 44,16 L45,50 L50,12 C50.5,5.5 58.5,6 58,12.5 L57,49 ' +
      'L64,17 C65.5,11 73,12.5 71.5,18.5 L68,53 L76,30 C78,24.5 85,27 83,32.5 L77,64 ' +
      'C79,76 76,90 73,104 L74,126 Z" fill="url(#' + id + '_gl)" stroke="#5B5D5F" stroke-width="1.35" stroke-linejoin="round"/>' +
      '<path d="M37.5,24 Q40,25.5 43,24 M51,21 Q54,22.5 57,21 M64.5,25 Q67.5,26.5 70,25" fill="none" stroke="#9D958B" stroke-width="0.8" stroke-linecap="round"/>' +
      '<path d="M42,68 Q56,74 71,68 M48,84 Q58,88 69,82" fill="none" stroke="#A69E94" stroke-width="0.9" stroke-linecap="round" opacity="0.72"/>' +
      '<ellipse cx="40" cy="14" rx="2.3" ry="3.2" fill="#FFFFFF" opacity="0.45"/>' +
      '<ellipse cx="54" cy="11.5" rx="2.4" ry="3.2" fill="#FFFFFF" opacity="0.45"/>' +
      '<ellipse cx="68" cy="16" rx="2.2" ry="3" fill="#FFFFFF" opacity="0.4"/>' +
      '<rect x="46" y="106" width="30" height="5.5" rx="2.6" fill="url(#' + id + '_cf)" stroke="#5B5D5F" stroke-width="1.1"/>' +
      '<path d="M49,116 L73,116 M49,121 L73,121" stroke="#8F8880" stroke-width="0.7" opacity="0.5"/>';
  }

  function handLayers(pose, pfx) {
    const id = pfx + '_' + pose;
    if (pose === 'open') {
      return { back: '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(id) + openHandPath(id) + '</svg>', front: '' };
    }
    if (pose === 'pinch') {
      return {
        back: '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(id) +
          '<path d="M56,126 L53,94 C44,82 37,68 41,54 C46,42 62,38 74,48 C84,58 88,78 90,98 L94,126 Z" fill="url(#' + id + '_glD)" stroke="#56585A" stroke-width="1.3" stroke-linejoin="round"/>' +
          '<path d="M36,54 C32,58 34,66 43,66 L54,66 C58,66 60,59 55,55 Z" fill="url(#' + id + '_glD)" stroke="#56585A" stroke-width="1.15"/>' +
          '<path d="M40,65 C37,70 40,77 48,77 L58,76 C62,76 63,69 58,65 Z" fill="url(#' + id + '_glD)" stroke="#56585A" stroke-width="1.1"/>' +
          '<path d="M46,75 C44,80 47,86 54,86 L62,84 C65,83 65,77 60,74 Z" fill="url(#' + id + '_glD)" stroke="#56585A" stroke-width="1.05"/>' +
          '<path d="M52,107 L93,103 C95,103 95.5,109 93,109.5 L53,113.5 C50.5,113.8 50,107.2 52,107 Z" fill="url(#' + id + '_cf)" stroke="#56585A" stroke-width="1.1"/></svg>',
        front: '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(id + 'f') +
          '<path d="M35,44 C36,36 46,32 56,36 C61,38 64,43 60,46 C55,48 45,45 39,48 C36,49 34.5,47 35,44 Z" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.25" stroke-linejoin="round"/>' +
          '<path d="M43,39 Q48,41 53,39" fill="none" stroke="#9C958B" stroke-width="0.75" opacity="0.75"/>' +
          '<path d="M46,56 C44,49 48,44 55,46 C64,49 71,56 71,66 C71,71 63,72 60,67 C57,61 52,59 46,56 Z" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.25" stroke-linejoin="round"/>' +
          '<ellipse cx="51" cy="49" rx="2.6" ry="1.8" transform="rotate(-18 51 49)" fill="#FFFFFF" opacity="0.45"/>' +
          '<path d="M56,53 Q61,55 64,59" fill="none" stroke="#9C958B" stroke-width="0.75" opacity="0.65"/></svg>'
      };
    }
    if (pose === 'fist') {
      return {
        back: '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(id) +
          '<path d="M54,126 L51,88 C42,78 39,58 46,44 C52,32 69,30 80,44 C90,58 92,82 93,102 L96,126 Z" fill="url(#' + id + '_glD)" stroke="#525456" stroke-width="1.3"/>' +
          '<path d="M51,106 L95,102 C97,102 97.5,108 95,108.5 L52,112.5 C49.5,112.8 49,106.2 51,106 Z" fill="url(#' + id + '_cf)" stroke="#525456" stroke-width="1.1"/></svg>',
        front: '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(id + 'f') +
          '<rect x="37" y="42" width="23" height="9.2" rx="4.6" transform="rotate(14 48 46)" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.2"/>' +
          '<rect x="36" y="51" width="25" height="9" rx="4.5" transform="rotate(14 48 55)" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.2"/>' +
          '<rect x="38" y="60" width="23" height="8.5" rx="4.2" transform="rotate(14 49 64)" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.15"/>' +
          '<rect x="42" y="68" width="19" height="7.8" rx="3.9" transform="rotate(14 51 72)" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.1"/>' +
          '<path d="M44,44 C46,35 55,33 63,37 C72,41 74,49 68,53 C63,56 54,50 47,48 C44.5,47.2 43.5,45.8 44,44 Z" fill="url(#' + id + 'f_gl)" stroke="#525456" stroke-width="1.25"/>' +
          '<path d="M52,39 Q58,41 63,44" fill="none" stroke="#9C958B" stroke-width="0.75" opacity="0.72"/></svg>'
      };
    }
    return {
      back: '',
      front: '<svg viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg">' + gloveDefs(id + 'f') +
        '<path d="M54,126 L48,96 C38,84 26,64 20,46 C18,39 25,36 28,42 L34,58 L29,34 C28,27 36,26 38,33 L44,54 ' +
        'L42,32 C42,25 50,25 51,32 L54,55 L56,37 C57,31 64,33 63,39 L63,62 C70,74 78,86 82,102 L86,126 Z" ' +
        'fill="url(#' + id + 'f_gl)" stroke="#56585A" stroke-width="1.25" stroke-linejoin="round"/>' +
        '<path d="M36,41 Q44,43 52,41 M45,74 Q58,76 68,71" fill="none" stroke="#9D958B" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>' +
        '<path d="M50,108 L85,104 C87,104 87.5,109.5 85,110 L51,114 C48.5,114.2 48,108.2 50,108 Z" fill="url(#' + id + 'f_cf)" stroke="#56585A" stroke-width="1.1"/></svg>'
    };
  }

  let trayEl, handEl, handBackEl, handToolEl, handFrontEl;
  let lampTimers = [], activeMode = false, equippedTool = 'scalpel';
  let tipPos = { x: 160, y: 260 };
  let slabSwipe = { active: false, id: null, prevX: 0, prevY: 0 };

  function renderTray() {
    if (!trayEl) return;
    let html = '<div class="or-tray-head">Tools</div><div class="or-tool-grid">';
    for (let i = 0; i < TOOLS.length; i++) {
      const t = TOOLS[i], eq = t.id === 'hand' ? !equippedTool : equippedTool === t.id;
      html += '<button type="button" class="or-tool-slot' + (eq ? ' is-equipped' : '') + '" data-tool="' + t.id + '" aria-label="' + t.label + '" aria-pressed="' + String(eq) + '">' +
        '<span class="or-grab-ring"></span><div class="or-slot-svg">' + toolSVG(t.id, 'tr') + '</div>' +
        '<span class="or-slot-label">' + t.label + '</span></button>';
    }
    html += '</div><div class="or-tray-hint">Tap to equip</div>';
    trayEl.innerHTML = html;
    trayEl.querySelectorAll('.or-tool-slot').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = btn.dataset.tool;
        equipTool(tid, btn);
        const r = btn.getBoundingClientRect();
        moveHandToTip(r.left + r.width * 0.5, r.top + r.height * 0.5);
      });
    });
  }

  function updateHandVisual() {
    if (!handEl) return;
    const g = TOOL_GEOM[equippedTool || 'hand'] || TOOL_GEOM.hand;
    if (equippedTool) {
      handToolEl.style.display = 'block';
      handToolEl.style.width = g.w + 'px';
      handToolEl.style.height = g.h + 'px';
      handToolEl.style.left = (g.gripX - g.pivotX) + 'px';
      handToolEl.style.top = (g.gripY - g.pivotY) + 'px';
      handToolEl.style.transformOrigin = g.pivotX + 'px ' + g.pivotY + 'px';
      handToolEl.style.transform = 'rotate(' + g.angle + 'deg)';
      handToolEl.innerHTML = toolSVG(equippedTool, 'hd');
    } else {
      handToolEl.style.display = 'none';
      handToolEl.innerHTML = '';
    }
    const layers = handLayers(g.pose, 'cur');
    handBackEl.innerHTML = layers.back;
    handFrontEl.innerHTML = layers.front;
    if (trayEl) {
      trayEl.querySelectorAll('.or-tool-slot').forEach((b) => {
        const eq = b.dataset.tool === 'hand' ? !equippedTool : b.dataset.tool === equippedTool;
        b.classList.toggle('is-equipped', eq);
        b.setAttribute('aria-pressed', String(eq));
      });
    }
    if (activeMode) moveHandToTip(tipPos.x, tipPos.y);
  }

  function moveHandToTip(sx, sy) {
    if (!activeMode || !handEl) return;
    const cx = Math.max(0, Math.min(window.innerWidth, sx));
    const cy = Math.max(0, Math.min(window.innerHeight, sy));
    tipPos.x = cx; tipPos.y = cy;
    const off = computeTipOffset(equippedTool);
    handEl.classList.add('is-visible');
    handEl.style.transform = 'translate3d(' + (cx - off.x).toFixed(1) + 'px,' + (cy - off.y).toFixed(1) + 'px,0)';
  }

  function equipTool(id, slotBtn) {
    cancelInteractions();
    equippedTool = id === 'hand' ? null : id;
    updateHandVisual();
    if (slotBtn) { slotBtn.classList.remove('is-flash'); void slotBtn.offsetWidth; slotBtn.classList.add('is-flash'); }
    const b = window.__CS_BRIDGE__;
    if (b) {
      b.playPickup();
      if (!equippedTool) b.notify('Empty hand');
      else if (equippedTool === 'gauze') b.notify('Gauze — wipe blood');
      else { b.setBlade(equippedTool); b.notify('Equipped: ' + (id === 'cleave' ? 'Cleaver' : id.charAt(0).toUpperCase() + id.slice(1))); }
    }
  }

  function syncBlade(bladeId) {
    if (!activeMode) return;
    if (TOOL_GEOM[bladeId] && bladeId !== 'gauze' && bladeId !== 'hand') {
      if (equippedTool !== bladeId) { equippedTool = bladeId; updateHandVisual(); }
    } else if (bladeId === 'claw' && trayEl) {
      trayEl.querySelectorAll('.or-tool-slot').forEach((b) => { b.classList.remove('is-equipped'); b.setAttribute('aria-pressed', 'false'); });
    }
  }

  function clearLampTimer() {
    for (let i = 0; i < lampTimers.length; i++) clearTimeout(lampTimers[i]);
    lampTimers = [];
    document.body.classList.remove('lamp-dim', 'lamp-off');
  }

  function scheduleLampFlicker() {
    clearLampTimer();
    if (!activeMode || document.hidden) return;
    const mainId = setTimeout(() => {
      if (!activeMode || document.hidden) return;
      const pattern = Math.random() < 0.3
        ? [['lamp-off', 130], ['', 90], ['lamp-dim', 150], ['lamp-off', 460 + Math.random() * 520], ['', 110]]
        : [['lamp-dim', 75], ['', 65], ['lamp-off', 90], ['lamp-dim', 100], ['', 90]];
      let delay = 0;
      pattern.forEach(([cls, dur]) => {
        lampTimers.push(setTimeout(() => {
          if (!activeMode) return;
          document.body.classList.remove('lamp-dim', 'lamp-off');
          if (cls) document.body.classList.add(cls);
        }, delay));
        delay += dur;
      });
      lampTimers.push(setTimeout(scheduleLampFlicker, delay + 280));
    }, 3200 + Math.random() * 6800);
    lampTimers.push(mainId);
  }

  function cancelInteractions() {
    slabSwipe.active = false; slabSwipe.id = null;
    if (handEl) handEl.classList.remove('is-pressing');
    if (window.__CS_BRIDGE__ && window.__CS_BRIDGE__.cancelPointer) window.__CS_BRIDGE__.cancelPointer();
  }

  function setRoomMode(room) {
    cancelInteractions();
    activeMode = room === 'hospital';
    document.body.classList.toggle('mode-hospital', activeMode);
    if (activeMode) {
      const b = window.__CS_BRIDGE__;
      if (b) {
        const cur = b.getBlade();
        equippedTool = (cur && cur !== 'claw' && TOOL_GEOM[cur]) ? cur : 'scalpel';
        if (cur === 'claw') b.setBlade('scalpel');
      }
      renderTray(); updateHandVisual();
      moveHandToTip(window.innerWidth * 0.38, window.innerHeight * 0.44);
      scheduleLampFlicker();
    } else {
      clearLampTimer();
      if (handEl) handEl.classList.remove('is-visible');
    }
    const presets = document.getElementById('roomModePresets');
    const readout = document.getElementById('roomModeReadout');
    if (readout) readout.textContent = activeMode ? 'Operating Room' : 'Classic';
    if (presets) presets.querySelectorAll('.seg-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.room === (activeMode ? 'hospital' : 'classic')));
    if (window.__CS_BRIDGE__) requestAnimationFrame(() => window.__CS_BRIDGE__.resize());
  }

  function init() {
    trayEl = document.getElementById('orTray');
    handEl = document.getElementById('orHand');
    handBackEl = document.getElementById('orHandBack');
    handToolEl = document.getElementById('orHandTool');
    handFrontEl = document.getElementById('orHandFront');

    const slab = document.getElementById('slashCanvas');
    if (slab) {
      slab.addEventListener('pointerdown', (e) => {
        if (!activeMode || (e.button !== undefined && e.button !== 0) || slabSwipe.active) return;
        slabSwipe = { active: true, id: e.pointerId, prevX: e.clientX, prevY: e.clientY };
        moveHandToTip(e.clientX, e.clientY);
        if (handEl) handEl.classList.add('is-pressing');
        if (equippedTool === 'gauze' && window.__CS_BRIDGE__) window.__CS_BRIDGE__.wipeAt(e.clientX, e.clientY, null, null);
      }, true);
      slab.addEventListener('pointermove', (e) => {
        if (!activeMode || !slabSwipe.active || e.pointerId !== slabSwipe.id) return;
        moveHandToTip(e.clientX, e.clientY);
        if (equippedTool === 'gauze' && window.__CS_BRIDGE__) window.__CS_BRIDGE__.wipeAt(e.clientX, e.clientY, slabSwipe.prevX, slabSwipe.prevY);
        slabSwipe.prevX = e.clientX; slabSwipe.prevY = e.clientY;
      }, true);
      const endSlab = (e) => {
        if (!slabSwipe.active || (e && e.pointerId !== undefined && e.pointerId !== slabSwipe.id)) return;
        slabSwipe.active = false; slabSwipe.id = null;
        if (handEl) handEl.classList.remove('is-pressing');
      };
      slab.addEventListener('pointerup', endSlab, true);
      slab.addEventListener('pointercancel', endSlab, true);
    }

    const presets = document.getElementById('roomModePresets');
    if (presets) {
      presets.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const room = btn.dataset.room;
          try { localStorage.setItem('cs_room_mode', room); } catch (err) { logWarn('storage', err); }
          setRoomMode(room);
          if (window.__CS_BRIDGE__) window.__CS_BRIDGE__.notify(room === 'hospital' ? 'Operating Room mode' : 'Classic mode');
        });
      });
    }

    const handleViewport = () => { if (activeMode) moveHandToTip(tipPos.x, tipPos.y); };
    window.addEventListener('resize', handleViewport);
    window.addEventListener('orientationchange', handleViewport);
    window.addEventListener('blur', cancelInteractions);
    document.addEventListener('visibilitychange', () => {
      cancelInteractions();
      if (document.hidden) clearLampTimer();
      else if (activeMode) scheduleLampFlicker();
    });

    let saved = 'classic';
    try { saved = localStorage.getItem('cs_room_mode') || 'classic'; } catch (err) { logWarn('storage', err); }
    if (saved === 'hospital') setRoomMode('hospital');
  }

  window.__OR_HOSPITAL__ = {
    setRoomMode,
    syncBlade,
    cancelInteractions,
    blocksCarve: () => activeMode && (!equippedTool || equippedTool === 'gauze')
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
