// ─────────────────────────────────────────────────────────
//  ICONS  —  one small picture for every element and system
// ─────────────────────────────────────────────────────────
// REPORTED: "make the information more intuitive by showing pictures of the
// systems and elements."
//
// Each icon is a 24x24 SVG drawn as a small piece of coloured glass (THE GLASS GEMS, below; boxy and flat until 2026-12-25),
// in the colour it is given (an element's colour). The same markup serves the
// GAME INDEX (iconSVG, straight into the page) and the canvas UI, where it is
// rasterised ONCE per icon, colour and size (iconCanvas) and stamped from then
// on, so drawing one costs a single drawImage.
//
// ICON_IDS lists them all; ELEMENT_ICON maps the game's element ids onto them.

const _ICON_DARK = "#061009";   // the cut-outs and outlines, the board's own near-black

// ── THE GLASS GEMS (docs/UI-STYLE.md "The glass icons"; the owner, 2026-12-25: "Give me some juicier icons and fix it up in that glass aesthetic that you have got me addicted to")
// Every icon is drawn as a small piece of coloured glass: a dark seat round its edge (so it reads on any ground), a body that runs from a hot light tint at the top through its own colour to a
// deep one at the foot, a light from inside at its foot, a facet or two, and a gloss on its shoulder. The shapes and the shading are the agent's, PROVISIONAL.
// THE PAINT IS SHARED: the gradients are made once a COLOUR, in a square of 24, so every icon in one colour uses the same few (ixb the body, ixd a facet in shade, ixl a lit facet, ixg the light at
// the foot, ixq the body again for a shape on another scale: the cards' symbols). In the page they live in one small sheet (#ixSheet), added to as colours come, so an icon's markup is the
// same words every time (the screens compare theirs before they rebuild) and an icon in a hidden panel cannot take the paint away with it; on the canvas a picture carries its own copy.
function _ixRgb(c) { let h = String(c || "#0f8").trim().replace(/^#/, ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h.slice(0, 6), 16); return Number.isFinite(n) ? [n >> 16 & 255, n >> 8 & 255, n & 255] : [0, 255, 136]; }
function _ixHsl(c) {
    const [r, g, b] = _ixRgb(c).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2; let h = 0;
    if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
function _ixCss(h, s, l) { const k = v => Math.max(0, Math.min(1, v)); return "hsl(" + Math.round((h % 360 + 360) % 360) + "," + Math.round(k(s) * 100) + "%," + Math.round(k(l) * 100) + "%)"; }
// a colour's four tints: the hot top, the light, itself, the deep foot. A warm colour's light leans to yellow and its shade to red; a cold one's light leans to cyan and its shade to indigo
function iconTints(c) {
    const [h, s, l] = _ixHsl(c); if (s < 0.12 || l > 0.97) return ["#ffffff", "#ffffff", l > 0.8 ? "#e9f1ff" : c, "#a3b6dc"];
    const to = (h < 75 || h > 330) ? 52 : (h < 165 ? 80 : 188), turn = (t, k) => { let d = ((t - h) % 360 + 540) % 360 - 180; return h + Math.max(-k, Math.min(k, d)); };
    const dark = (h < 75 || h > 330) ? 352 : (h < 165 ? 165 : 255);
    return [_ixCss(turn(to, 34), Math.min(1, s + 0.1), Math.max(0.86, l + 0.2)), _ixCss(turn(to, 20), Math.min(1, s + 0.1), Math.max(0.64, Math.min(0.8, l + 0.13))), c, _ixCss(turn(dark, 24), Math.min(1, s + 0.05), Math.min(l * 0.46, 0.27))];
}
function _ixId(c) { return _ixRgb(c).map(v => v.toString(16).padStart(2, "0")).join(""); }
function _ixPaint(c) {   // the shared gradients for a colour
    const k = _ixId(c), T = iconTints(c), st = (o, col, a) => '<stop offset="' + o + '" stop-color="' + col + '"' + (a === undefined ? "" : ' stop-opacity="' + a + '"') + '/>';
    const body = st(0, T[0]) + st(0.3, T[1]) + st(0.62, T[2]) + st(1, T[3]);
    return '<linearGradient id="ixb-' + k + '" gradientUnits="userSpaceOnUse" x1="10" y1="1" x2="14" y2="23">' + body + '</linearGradient>'
        + '<linearGradient id="ixq-' + k + '" x1="0.4" y1="0" x2="0.6" y2="1">' + body + '</linearGradient>'
        + '<linearGradient id="ixl-' + k + '" gradientUnits="userSpaceOnUse" x1="8" y1="1" x2="12" y2="22">' + st(0, "#ffffff") + st(0.45, T[0]) + st(1, T[1]) + '</linearGradient>'
        + '<linearGradient id="ixd-' + k + '" gradientUnits="userSpaceOnUse" x1="12" y1="2" x2="15" y2="23">' + st(0, T[2]) + st(1, T[3]) + '</linearGradient>'
        + '<radialGradient id="ixg-' + k + '" gradientUnits="userSpaceOnUse" cx="12" cy="21" r="11">' + st(0, T[0], 0.95) + st(0.45, T[1], 0.45) + st(1, T[1], 0) + '</radialGradient>'
        + '<radialGradient id="ixo-' + k + '" cx="0.36" cy="0.28" r="0.8">' + st(0, "#ffffff") + st(0.28, T[0]) + st(0.62, T[2]) + st(1, T[3]) + '</radialGradient>';
}
const _IX_GLOSS = '<linearGradient id="ixw" gradientUnits="userSpaceOnUse" x1="10" y1="1" x2="13" y2="14"><stop offset="0" stop-color="#ffffff" stop-opacity="0.96"/><stop offset="0.55" stop-color="#ffffff" stop-opacity="0.42"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.04"/></linearGradient>';
const _ixPainted = new Set();
function _ixNeed(c) {   // a colour's paint, in the page's sheet once
    if (typeof document === "undefined" || !document.body || !document.createElementNS) return; const k = _ixId(c); if (_ixPainted.has(k)) return;
    try {
        let sheet = document.getElementById("ixSheet");
        if (!sheet || !sheet.appendChild) { sheet = document.createElement("div"); if (!sheet) return; sheet.id = "ixSheet"; sheet.setAttribute("aria-hidden", "true"); sheet.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;"; sheet.innerHTML = '<svg width="0" height="0"><defs>' + _IX_GLOSS + '</defs></svg>'; document.body.appendChild(sheet); }
        const box = document.createElement("i"); box.innerHTML = '<svg width="0" height="0"><defs>' + _ixPaint(c) + '</defs></svg>'; sheet.appendChild(box); _ixPainted.add(k);
    } catch (e) { /* no page to paint on: the shapes alone */ }
}
// the pieces an icon is made of. u: the colour's key
const _ixSeat = (d, w) => '<path d="' + d + '" fill="#070b18" stroke="#070b18" stroke-width="' + (w || 1.9) + '" stroke-linejoin="round" opacity="0.62"/>';
const _ixBody = (u, d) => '<path d="' + d + '" fill="url(#ixb-' + u + ')"/><path d="' + d + '" fill="url(#ixg-' + u + ')"/>';
const _ixRim = (d, a) => '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="0.7" stroke-linejoin="round" opacity="' + (a || 0.5) + '"/>';
const _ixW = (d, a) => '<path d="' + d + '" fill="url(#ixw)"' + (a ? ' opacity="' + a + '"' : "") + '/>';
const _ixGem = (u, d, rim) => _ixSeat(d) + _ixBody(u, d) + (rim === 0 ? "" : _ixRim(d, rim));
const _ixDot = (x, y, r, a) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#ffffff" opacity="' + (a || 0.95) + '"/>';
const _ixLine = (d, col, w, a) => '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (a ? ' opacity="' + a + '"' : "") + '/>';
// strokes as glass tubes: a dark one, the colour's, a light down the middle
const _ixTube = (u, d, w) => _ixLine(d, "#070b18", w + 1.8, 0.62) + _ixLine(d, "url(#ixb-" + u + ")", w) + _ixLine(d, "#ffffff", w * 0.26, 0.6);
const _ixArms = (u, d) => [0, 60, 120, 180, 240, 300].map(a => '<g transform="rotate(' + a + ' 12 12)">' + d + '</g>').join("");
// one of the cards' symbols (js/cardicons.js, a square of 512) as a gem
function _ixSym(u, id) {
    const src = typeof CARD_ICONS !== "undefined" && Object.prototype.hasOwnProperty.call(CARD_ICONS, id) ? CARD_ICONS[id] : ""; if (!src) return "";
    return '<g transform="translate(1.2 1.2) scale(0.0421875)"><g fill="#070b18" stroke="#070b18" stroke-width="40" stroke-linejoin="round" opacity="0.62">' + src + '</g><g fill="url(#ixq-' + u + ')">' + src + '</g></g>';
}

// Each entry: (c) => the inner SVG for colour c.
const ICONS = {
    // ── ELEMENTS ──────────────────────────────────────────
    fire: c => { const u = _ixId(c), d = "M12.8 1.4 C13.4 5.4 18 7.4 19.6 12.2 C21.4 17.8 17.6 22.7 12 22.7 C6.4 22.7 2.9 18.4 4.2 13.2 C4.8 10.8 6.3 9.4 6.8 7.2 C8.4 8.1 9.2 9.4 9.3 10.9 C11.1 8.4 12.5 5.2 12.8 1.4 Z";
        return _ixGem(u, d) + '<path d="M12.5 10.2 C12.9 12.9 16 14 16 17.3 C16 19.8 14.2 21.4 12 21.4 C9.8 21.4 8 19.8 8 17.5 C8 15.4 9.4 14.6 9.8 13 C10.8 13.6 11.2 14.3 11.3 15 C12.1 13.8 12.5 12.1 12.5 10.2 Z" fill="url(#ixl-' + u + ')"/>'
            + _ixLine("M6.9 10.8 C6 12.4 5.4 13.8 5.5 15.8", "#ffffff", 1.2, 0.85) + _ixDot(12, 18.4, 1.5, 0.9); },
    electric: c => { const u = _ixId(c), d = "M14.2 1.3 L4.5 12.9 C4 13.6 4.4 14.4 5.2 14.4 L9.9 14.4 L7.7 21.7 C7.4 22.8 8.6 23.4 9.4 22.6 L19.6 11 C20.1 10.4 19.7 9.5 18.9 9.5 L14.2 9.5 L16 2.2 C16.2 1.1 14.9 0.5 14.2 1.3 Z";
        return _ixGem(u, d) + '<path d="M14.2 9.5 L18.9 9.5 C19.7 9.5 20.1 10.4 19.6 11 L9.4 22.6 L12.6 12.6 Z" fill="url(#ixd-' + u + ')" opacity="0.55"/>' + _ixW("M13.9 3.2 L6.5 12.4 L10.8 12.4 Z") + _ixDot(12.9, 5, 0.9); },
    ice: c => { const u = _ixId(c), arm = "M12 1.2 L14 4.4 L13 9.6 L11 9.6 L10 4.4 Z", barb = "M12 7.4 L15.6 5 M12 7.4 L8.4 5";
        return _ixArms(u, _ixSeat(arm, 1.8) + _ixLine(barb, "#070b18", 3, 0.62)) + _ixArms(u, _ixLine(barb, "url(#ixb-" + u + ")", 1.7) + '<path d="' + arm + '" fill="url(#ixb-' + u + ')"/><path d="M12 1.2 L10 4.4 L11 9.6 L12 9.6 Z" fill="#ffffff" opacity="0.62"/>')
            + '<path d="M12 7.8 L15.7 9.9 V14.1 L12 16.2 L8.3 14.1 V9.9 Z" fill="url(#ixo-' + u + ')" stroke="#ffffff" stroke-width="0.7" stroke-opacity="0.8"/>' + _ixW("M12 8.6 L14.9 10.2 L9 12.6 V10.2 Z") ; },
    flux: c => { const u = _ixId(c), d = "M21.8 11 C21.8 5.6 17.4 1.6 12 1.6 C6.4 1.6 2 6 2 11.8 C2 18 6.8 22.6 13 22.4 C9.2 21 6.6 17.6 6.6 13.4 C6.6 9.2 9.6 6.2 13.4 6.2 C16.4 6.2 18.6 8.2 18.6 11 C18.6 13.4 17 15.2 14.8 15.2 C13.2 15.2 12 14.2 11.9 12.8 C11.8 11.6 12.5 10.7 13.5 10.3 C11 9.6 8.8 11.4 8.8 14 C8.8 17 11.3 19.2 14.5 19.2 C18.6 19.2 21.8 15.6 21.8 11 Z";
        return _ixGem(u, d) + _ixLine("M3.8 9.4 C4.8 5.8 8 3.4 11.8 3.3", "#ffffff", 1.3, 0.85) + _ixLine("M18.9 15.2 C20 14 20.6 12.6 20.6 11", "#ffffff", 0.9, 0.6) + _ixDot(14.9, 12.4, 1.5); },
    core: c => { const u = _ixId(c), o = "M12 1 L21.6 6.5 V17.5 L12 23 L2.4 17.5 V6.5 Z", i = "M12 5.2 L6.1 8.6 V15.4 L12 18.8 L17.9 15.4 V8.6 Z";
        return _ixSeat(o) + '<path fill-rule="evenodd" d="' + o + " " + i + '" fill="url(#ixb-' + u + ')"/><path d="M12 23 L2.4 17.5 L6.1 15.4 L12 18.8 L17.9 15.4 L21.6 17.5 Z" fill="url(#ixd-' + u + ')" opacity="0.55"/>' + _ixW("M12 1 L21.6 6.5 L17.9 8.6 L12 5.2 L6.1 8.6 L2.4 6.5 Z", 0.75)
            + '<circle cx="12" cy="12" r="5" fill="#070b18" opacity="0.5"/><circle cx="12" cy="12" r="4.3" fill="url(#ixo-' + u + ')"/>' + _ixDot(10.6, 10.4, 1.2) + _ixRim(o, 0.45); },
    toxic: c => { const u = _ixId(c), d = "M12 1.2 C13.7 5.4 19.9 10.4 19.9 15.4 C19.9 19.7 16.4 22.8 12 22.8 C7.6 22.8 4.1 19.7 4.1 15.4 C4.1 10.4 10.3 5.4 12 1.2 Z", b = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#06240f" opacity="0.5"/><circle cx="' + x + '" cy="' + y + '" r="' + (r - 0.25) + '" fill="none" stroke="url(#ixl-' + u + ')" stroke-width="0.8"/>' + _ixDot(x - r * 0.35, y - r * 0.35, r * 0.26);
        return _ixGem(u, d) + b(9, 16, 2.9) + b(14.9, 13.2, 2) + b(14.4, 18.8, 1.5) + _ixLine("M10.8 6.6 C9.4 8.6 7.6 10.4 6.6 12.6", "#ffffff", 1.4, 0.9); },
    // BLOOM: an open flower, five petals round a gold heart (the owner's pick, 2026-12-29: "The icons for rock, metal and bloom all seem off to me"; "A: open flower"; three square crystals until then)
    bloom: c => { const u = _ixId(c), d = "M12 12.6 C8 10.8 6.3 7.2 7.6 4 C8.5 1.8 10.8 1 12 2.7 C13.2 1 15.5 1.8 16.4 4 C17.7 7.2 16 10.8 12 12.6 Z", at = s => [144, 216, 72, 288, 0].map(a => '<g transform="rotate(' + a + ' 12 12)">' + s + '</g>').join("");
        return at(_ixSeat(d)) + at('<path d="' + d + '" fill="url(#ixb-' + u + ')"/><path d="M12 12.6 C16 10.8 17.7 7.2 16.4 4 C15.8 2.5 14.6 1.7 13.5 1.8 C14.6 5 14 9 12 12.6 Z" fill="url(#ixd-' + u + ')" opacity="0.5"/>' + _ixRim(d, 0.55)) + at(_ixLine("M12 9.6 V6.4", "#ffffff", 0.8, 0.6))
            + '<circle cx="12" cy="12" r="3.7" fill="#070b18" opacity="0.4"/><circle cx="12" cy="12" r="3.1" fill="url(#ixo-' + _ixId(ICON_ALSO.bloom) + ')"/>' + _ixDot(11, 10.9, 0.9); },
    // WATER (docs/WATER-LINE.md, stage 1): a curling crest (the agent's, PROVISIONAL)
    water: c => { const u = _ixId(c), d = "M1.6 17 C2.8 8.6 8 2.6 14.6 2.6 C19.2 2.6 22.2 5.4 22.4 9.2 C20.8 7.4 18 7.2 16.4 8.8 C14.6 10.6 15.2 13.4 17.6 14.4 C19.4 15.2 21.2 14.8 22.6 14 C21.6 19.2 17.4 22 12.4 22 C7.6 22 3.4 20.6 1.6 17 Z";
        return _ixGem(u, d) + '<path d="M3.4 18.2 C6 15.6 9.4 15.4 12.2 17 C14.6 18.4 17.6 18.6 20.2 17.2 C18.4 20.4 15.4 21.6 12.4 21.6 C8.6 21.6 5.2 20.6 3.4 18.2 Z" fill="url(#ixl-' + u + ')" opacity="0.55"/>' + _ixLine("M4.4 12.4 C6 7.8 9.6 4.6 14.2 4.3", "#ffffff", 1.5, 0.9) + _ixDot(20.6, 6.6, 1) + _ixDot(18.4, 11.2, 0.8, 0.8); },
    // GROUND (docs/GROUND-LINE.md, stage 1): a cracked boulder of dry earth (the agent's, PROVISIONAL)
    ground: c => { const u = _ixId(c), d = "M1.8 20.4 L3.9 12.6 L8.3 9.8 L10.8 3.4 L15.2 2.4 L18.9 9.4 L21.4 13 L22.4 20.4 C16 22.8 8 22.8 1.8 20.4 Z";
        return _ixGem(u, d) + '<path d="M15.2 2.4 L18.9 9.4 L21.4 13 L22.4 20.4 C19.4 21.6 16.4 22.1 13.4 22.2 L15.4 14 L13.2 9.4 Z" fill="url(#ixd-' + u + ')" opacity="0.62"/>' + _ixW("M10.8 3.4 L15.2 2.4 L13.2 9.4 L8.3 9.8 Z") + _ixW("M3.9 12.6 L8.3 9.8 L7.4 15.4 Z", 0.7)
            + _ixLine("M13.2 9.4 L10.6 13.2 L12.4 16.2 L10.8 21.6 M10.6 13.2 L7.4 15.4 L6 18.6 M12.4 16.2 L16.6 17.6", "#241709", 1.3, 0.72); },
    // METAL: three ingots, stacked (the owner's pick, 2026-12-29: "B: ingots"; a diamond blade on a grip until then)
    metal: c => { const u = _ixId(c), I = (x, y) => { const P = (...a) => "M" + a.map(q => +(q[0] + x).toFixed(1) + " " + +(q[1] + y).toFixed(1)).join(" L") + " Z", o = P([1.8, 3.4], [3.6, 0.6], [9.8, 0.6], [12, 6.2], [10.4, 9.4], [0, 9.4]);
        return _ixSeat(o) + '<path d="' + P([1.8, 3.4], [8.4, 3.4], [10.4, 9.4], [0, 9.4]) + '" fill="url(#ixq-' + u + ')"/><path d="' + P([1.8, 3.4], [3.6, 0.6], [9.8, 0.6], [8.4, 3.4]) + '" fill="#f4f8ff"/><path d="' + P([8.4, 3.4], [9.8, 0.6], [12, 6.2], [10.4, 9.4]) + '" fill="url(#ixd-' + u + ')"/>' + _ixRim(o, 0.45); };
        return I(0.4, 12.8) + I(11.4, 12.8) + I(5.9, 2.8); },
    // ROCK: a pile of three stones (the owner's pick, 2026-12-29: "C: stone pile"; an upside-down pyramid with a gem in it until then)
    rock: c => { const u = _ixId(c), S = (d, top, sh) => _ixGem(u, d) + '<path d="' + sh + '" fill="url(#ixd-' + u + ')" opacity="0.62"/>' + _ixW(top, 0.85);
        return S("M1.2 19 L3 14.8 L8.4 13.4 L12 15.4 L12.4 20 L9.4 22.8 H3.4 Z", "M3 14.8 L8.4 13.4 L12 15.4 L6.8 17 Z", "M12 15.4 L12.4 20 L9.4 22.8 H6.4 L6.8 17 Z")
            + S("M12 19.6 L13 15 L17.6 13.2 L21.6 15.2 L22.8 19.6 L20 22.8 H14.2 Z", "M13 15 L17.6 13.2 L21.6 15.2 L17.4 16.8 Z", "M21.6 15.2 L22.8 19.6 L20 22.8 H17 L17.4 16.8 Z")
            + S("M5.2 10.6 L6.8 4.6 L11.8 1.4 L17 3 L19.2 8.8 L16.4 13.4 L8.4 13.8 Z", "M6.8 4.6 L11.8 1.4 L17 3 L12 6.6 Z", "M17 3 L19.2 8.8 L16.4 13.4 L11.4 13.6 L12 6.6 Z"); },
    // NEUTRAL (the owner, 2026-12-07: "a 3D hexagon"): no element's energy
    neutral: c => { const u = _ixId(c), d = "M12 1.6 L21 6.8 V17.2 L12 22.4 L3 17.2 V6.8 Z";
        return _ixGem(u, d) + '<path d="M12 12 L21 6.8 V17.2 L12 22.4 Z" fill="url(#ixd-' + u + ')" opacity="0.6"/><path d="M12 12 L3 6.8 V17.2 L12 22.4 Z" fill="url(#ixd-' + u + ')" opacity="0.22"/>' + _ixW("M12 1.6 L21 6.8 L12 12 L3 6.8 Z") + _ixLine("M3 6.8 L12 12 L21 6.8 M12 12 V22.4", "#ffffff", 0.7, 0.55); },
    crystal: c => { const u = _ixId(c), d = "M12 1 L18.8 8 L12 23 L5.2 8 Z";
        return _ixGem(u, d) + '<path d="M14.6 8 L18.8 8 L12 23 Z" fill="url(#ixd-' + u + ')" opacity="0.7"/>' + _ixW("M12 1 L14.6 8 L9.4 8 L5.2 8 Z") + '<path d="M9.4 8 L14.6 8 L12 23 Z" fill="url(#ixl-' + u + ')" opacity="0.5"/>' + _ixLine("M5.2 8 H18.8", "#ffffff", 0.7, 0.6); },
    shard: c => { const u = _ixId(c), t = (x, y, k, a) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + k + ')">' + _ixGem(u, "M0 -17 L5 -11.6 V-3 L0 0.6 L-5 -3 V-11.6 Z", 0.5) + '<path d="M0 -9.6 L5 -11.6 V-3 L0 0.6 Z" fill="url(#ixd-' + u + ')" opacity="0.6"/>' + _ixW("M0 -17 L5 -11.6 L0 -9.6 L-5 -11.6 Z", 0.62) + _ixLine("M-3.4 -9.6 V-4.4", "#ffffff", 0.9, 0.6) + '</g>';   // (the owner's shard, "twin and chip": js/hudgems.js)
        return t(16.4, 21, 0.98, 13) + t(8.6, 21.4, 1.2, -7) + _ixGem(u, "M9.6 22.6 L10.8 18.4 L14 16.4 L17.4 18.6 L18.4 22.6 Z", 0.55) + _ixW("M10.8 18.4 L14 16.4 L17.4 18.6 L13.8 19.6 Z") + _ixLine("M20.4 1.6 V5 M18.7 3.3 H22.1", "#ffffff", 0.9, 0.95); },
    booster: c => { const u = _ixId(c), d = "M5 1.4 H19 V22.6 H5 Z";
        return '<g transform="rotate(7 12 12)">' + _ixGem(u, d) + '<path d="M5 1.4 H19 V4.6 H5 Z M5 19.4 H19 V22.6 H5 Z" fill="url(#ixd-' + u + ')" opacity="0.75"/>' + _ixLine("M7 1.8 V4.2 M9 1.8 V4.2 M11 1.8 V4.2 M13 1.8 V4.2 M15 1.8 V4.2 M17 1.8 V4.2 M7 19.8 V22.2 M9 19.8 V22.2 M11 19.8 V22.2 M13 19.8 V22.2 M15 19.8 V22.2 M17 19.8 V22.2", "#ffffff", 0.7, 0.5)
            + '<path d="M12 7 L16.2 9.5 V14.5 L12 17 L7.8 14.5 V9.5 Z" fill="#070b18" opacity="0.55"/><path d="M12 8.6 L14.8 10.3 V13.7 L12 15.4 L9.2 13.7 V10.3 Z" fill="url(#ixl-' + u + ')"/>' + _ixW("M5.8 5.4 H12.6 L5.8 14.4 Z", 0.75) + '</g>'; },
    power: c => { const u = _ixId(c), o = "M12 1 L21.6 6.5 V17.5 L12 23 L2.4 17.5 V6.5 Z";
        return _ixSeat(o) + '<path fill-rule="evenodd" d="' + o + ' M12 4.2 L5.2 8.1 V15.9 L12 19.8 L18.8 15.9 V8.1 Z" fill="url(#ixb-' + u + ')"/>' + _ixGem(u, "M13.6 4.6 L6.8 13 H10.8 L9.6 19.6 L17.2 10.6 H12.8 Z", 0.6) + _ixW("M13 6.2 L8.6 11.8 H11.4 Z"); },
    follower: c => { const u = _ixId(c), d = "M4.6 14.2 C4.6 8.8 7.6 5.4 12 5.4 C16.4 5.4 19.4 8.8 19.4 14.2 Z", leg = "M7 15.4 L3.6 21.2 M10.2 15.6 L8.8 21.6 M13.8 15.6 L15.2 21.6 M17 15.4 L20.4 21.2";
        return _ixTube(u, leg, 2) + _ixGem(u, d) + _ixGem(u, "M3.8 13.4 H20.2 L18.8 16.6 H5.2 Z", 0.5) + _ixW("M6.6 11.6 C7 8.6 9 6.8 12 6.6 L10.6 11.6 Z") + '<path d="M12 1.2 L14.6 5 L12 9 L9.4 5 Z" fill="url(#ixl-' + u + ')" stroke="#070b18" stroke-width="0.6"/>' + _ixDot(9.6, 15, 0.9) + _ixDot(14.4, 15, 0.9); },
    clone: c => { const u = _ixId(c);
        return _ixTube(u, "M9 4.6 H15 M10.2 8 H13.8 M10.2 16 H13.8 M9 19.4 H15", 1.2) + _ixTube(u, "M17.4 1.8 Q6.6 7 12 12 Q17.4 17 6.6 22.2", 2.2) + _ixTube(u, "M6.6 1.8 Q17.4 7 12 12 Q6.6 17 17.4 22.2", 2.2); },
    predator: c => { const u = _ixId(c);
        return _ixTube(u, "M10.4 11 L4 8.6 L2.4 11 M13.6 11 L20 8.6 L21.6 11 M10 13 L3.6 15 L2.6 18 M14 13 L20.4 15 L21.4 18 M10.6 5 L8.6 1.6 M13.4 5 L15.4 1.6", 1.3) + _ixGem(u, "M12 9.4 C14 9.4 14.8 10.8 14.8 12 C14.8 13 14.2 13.8 13.6 14.2 C15.4 15 16.2 16.4 16.2 18.2 C16.2 20.8 14.4 22.6 12 22.6 C9.6 22.6 7.8 20.8 7.8 18.2 C7.8 16.4 8.6 15 10.4 14.2 C9.8 13.8 9.2 13 9.2 12 C9.2 10.8 10 9.4 12 9.4 Z")
            + '<ellipse cx="12" cy="7" rx="3.4" ry="2.9" fill="url(#ixo-' + u + ')"/>' + _ixDot(10.9, 6.2, 0.8) + _ixW("M9.4 18 C9.4 16.4 10.4 15.2 12 15 L11 19.6 Z"); },
    night: c => { const u = _ixId(c), d = "M15.4 1.8 A10.4 10.4 0 1 0 22.2 15.6 A8.4 8.4 0 0 1 15.4 1.8 Z"; return _ixGem(u, d) + _ixLine("M4.2 11 C4.6 7.6 7 4.8 10.2 3.7", "#ffffff", 1.4, 0.85) + _ixLine("M19.4 3.4 V7.4 M17.4 5.4 H21.4", "#ffffff", 1, 0.95); },
    wheel: c => { const u = _ixId(c), o = (x, y, col) => '<circle cx="' + x + '" cy="' + y + '" r="3.7" fill="#070b18" opacity="0.62"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="' + col + '"/>' + _ixDot(x - 0.9, y - 1, 0.95, 0.85); return _ixTube(u, "M12 4 L20 17.6 L4 17.6 Z", 1.7) + o(12, 4, "#ff3300") + o(20, 18, "#9933ff") + o(4, 18, "#66ff66"); },
    shield: c => { const u = _ixId(c), d = "M12 1.2 L20.8 4.4 V11.4 C20.8 17.4 17.2 21.2 12 23 C6.8 21.2 3.2 17.4 3.2 11.4 V4.4 Z";
        return _ixGem(u, d) + '<path d="M12 1.2 L20.8 4.4 V11.4 C20.8 17.4 17.2 21.2 12 23 Z" fill="url(#ixd-' + u + ')" opacity="0.55"/>' + _ixW("M12 3 L5 5.6 V11.4 C5 12.6 5.2 13.6 5.6 14.6 L12 9.4 Z") + _ixLine("M12 1.6 V22.4", "#ffffff", 0.7, 0.5); },
    controls: c => { const u = _ixId(c), d = "M8.6 22.6 L6 15.8 C5.4 14.2 7.4 13 8.6 14.2 L9.6 15.4 V4 C9.6 1 13.4 1 13.4 4 V10.6 L18.4 11.8 C20.2 12.2 20.8 13.6 20.6 15.2 L19.6 22.6 Z"; return _ixGem(u, d) + _ixW("M10.4 4 C10.4 2.6 11.6 2.2 12.2 3 L11.8 14 L10.4 14 Z") + _ixLine("M5.8 5.6 C5.4 2.8 8 0.9 11.5 0.9 C15 0.9 17.6 2.8 17.2 5.6", "#ffffff", 0.9, 0.7); },
    // ── THE SCREENS' OWN (2026-12-25): what a number or a button is about ──
    heart: c => { const u = _ixId(c), d = "M12 22 C5.6 17.4 1.6 13.4 1.6 8.6 C1.6 5 4.2 2.6 7.2 2.6 C9.4 2.6 11 3.8 12 5.6 C13 3.8 14.6 2.6 16.8 2.6 C19.8 2.6 22.4 5 22.4 8.6 C22.4 13.4 18.4 17.4 12 22 Z"; return _ixGem(u, d) + _ixW("M3.4 8.8 C3.2 6 5 4.4 7.2 4.4 C9 4.4 10.4 5.6 11.2 7.4 C8.6 8.2 5.6 9.4 4.2 11.6 C3.7 10.7 3.5 9.8 3.4 8.8 Z") + _ixDot(6.4, 6.8, 1.1); },
    fist: c => _ixSym(_ixId(c), "basic"),
    aim: c => { const u = _ixId(c); return _ixTube(u, "M12 4.4 A7.6 7.6 0 1 0 12 19.6 A7.6 7.6 0 1 0 12 4.4 Z", 2.2) + _ixTube(u, "M12 1.6 V6 M12 18 V22.4 M1.6 12 H6 M18 12 H22.4", 2) + '<circle cx="12" cy="12" r="2.7" fill="url(#ixo-' + u + ')"/>' + _ixDot(11.2, 11.1, 0.8); },
    brain: c => { const u = _ixId(c), d = "M11.4 3.4 C9.6 1.8 6.8 2.4 6.2 4.8 C3.8 5 2.6 7.4 3.6 9.4 C1.6 10.8 1.6 13.8 3.6 15 C3 17.6 5 19.8 7.4 19.4 C8.2 21.4 10.4 21.8 12 20.4 C13.6 21.8 15.8 21.4 16.6 19.4 C19 19.8 21 17.6 20.4 15 C22.4 13.8 22.4 10.8 20.4 9.4 C21.4 7.4 20.2 5 17.8 4.8 C17.2 2.4 14.4 1.8 12.6 3.4 L12 4 Z"; return _ixGem(u, d) + _ixW("M4.6 9 C4.2 7 5.4 5.8 7 5.8 C7.2 4 9.2 3.2 10.8 4.4 L10.8 10 Z") + _ixLine("M12 4.4 V20 M8.8 7.6 C8.8 9 7.8 9.8 6.4 9.6 M9.2 15.8 C8.8 14.2 7.2 13.6 5.8 14.4 M15.2 7.6 C15.2 9 16.2 9.8 17.6 9.6 M14.8 15.8 C15.2 14.2 16.8 13.6 18.2 14.4", "#0a0f22", 1.2, 0.55); },
    star: c => { const u = _ixId(c), d = "M12 1.4 L15.2 8.2 L22.6 9.1 L17.1 14.2 L18.6 21.6 L12 17.9 L5.4 21.6 L6.9 14.2 L1.4 9.1 L8.8 8.2 Z"; return _ixGem(u, d) + '<path d="M12 1.4 L15.2 8.2 L22.6 9.1 L17.1 14.2 L18.6 21.6 L12 17.9 Z" fill="url(#ixd-' + u + ')" opacity="0.45"/>' + _ixW("M12 1.4 L8.8 8.2 L1.4 9.1 L6 13 L12 11.6 Z"); },
    up: c => { const u = _ixId(c); return _ixGem(u, "M12 1.8 L21.6 11 L18.4 14.2 L12 8.2 L5.6 14.2 L2.4 11 Z") + _ixGem(u, "M12 10.4 L21.6 19.6 L18.4 22.8 L12 16.8 L5.6 22.8 L2.4 19.6 Z") + _ixW("M12 1.8 L2.4 11 L4 12.6 L12 5 Z"); },
    swords: c => { const u = _ixId(c), b = '<path d="M2.2 1.8 L6.8 2.8 L17.4 13.6 L14.6 16.4 L3.6 6.4 Z" fill="url(#ixb-' + u + ')"/><path d="M2.2 1.8 L14.6 16.4 L3.6 6.4 Z" fill="#ffffff" opacity="0.65"/><path d="M12.6 17.8 L18.8 11.6 L20.4 13.2 L18.6 15.4 L22.4 19.4 L19.6 22.2 L15.6 18.4 L14.2 19.4 Z" fill="url(#ixd-' + u + ')"/>', s = '<path d="M2.2 1.8 L6.8 2.8 L17.4 13.6 L18.8 11.6 L20.4 13.2 L18.6 15.4 L22.4 19.4 L19.6 22.2 L15.6 18.4 L14.2 19.4 L12.6 17.8 L14.6 16.4 L3.6 6.4 Z" fill="#070b18" stroke="#070b18" stroke-width="1.6" stroke-linejoin="round" opacity="0.62"/>'; return '<g transform="matrix(-1 0 0 1 24 0)">' + s + b + '</g>' + s + b; },
    passive: c => { const u = _ixId(c); return _ixTube(u, "M2.4 12 C2.4 8.4 21.6 8.4 21.6 12 C21.6 15.6 2.4 15.6 2.4 12 Z", 1.5) + '<g transform="rotate(62 12 12)">' + _ixTube(u, "M2.4 12 C2.4 8.4 21.6 8.4 21.6 12 C21.6 15.6 2.4 15.6 2.4 12 Z", 1.5) + '</g><g transform="rotate(-62 12 12)">' + _ixTube(u, "M2.4 12 C2.4 8.4 21.6 8.4 21.6 12 C21.6 15.6 2.4 15.6 2.4 12 Z", 1.5) + '</g><circle cx="12" cy="12" r="3.6" fill="url(#ixo-' + u + ')"/>' + _ixDot(10.9, 10.8, 1); },
    stats: c => { const u = _ixId(c), b = (x, y) => _ixGem(u, "M" + x + " 22 V" + y + " H" + (x + 5) + " V22 Z", 0.5) + _ixW("M" + (x + 0.8) + " " + (y + 0.8) + " H" + (x + 2.4) + " V20 H" + (x + 0.8) + " Z"); return b(2, 13) + b(9.5, 7.6) + b(17, 2); },
    info: c => { const u = _ixId(c), d = "M4 2.4 H20 C21 2.4 21.8 3.2 21.8 4.2 V19.8 C21.8 20.8 21 21.6 20 21.6 H4 C3 21.6 2.2 20.8 2.2 19.8 V4.2 C2.2 3.2 3 2.4 4 2.4 Z"; return _ixGem(u, d) + '<path d="M4.6 5 H11.4 V13 H4.6 Z" fill="#070b18" opacity="0.6"/><circle cx="8" cy="7.8" r="1.6" fill="url(#ixl-' + u + ')"/><path d="M5.2 13 C5.4 10.8 6.6 9.9 8 9.9 C9.4 9.9 10.6 10.8 10.8 13 Z" fill="url(#ixl-' + u + ')"/>' + _ixLine("M14 6.4 H19 M14 9.8 H19 M5 16 H19 M5 18.8 H15", "#ffffff", 1.4, 0.92) + _ixW("M3 4.2 C3 3.6 3.4 3.2 4 3.2 H20 L3 9 Z", 0.5); },
    // the cards: the deck a stack, the hand a fan, a draw a card going up
    deck: c => { const u = _ixId(c), q = (y, d) => _ixGem(u, "M12 " + y + " L22 " + (y + 5) + " L12 " + (y + 10) + " L2 " + (y + 5) + " Z", 0.6); return q(12) + q(7.2) + q(2) + _ixW("M12 2 L22 7 L2 7 Z") + '<path d="M12 4.8 L14.6 7 L12 9.2 L9.4 7 Z" fill="#070b18" opacity="0.5"/>'; },
    hand: c => { const u = _ixId(c), d = "M8 3.2 H16 C16.8 3.2 17.4 3.8 17.4 4.6 V18.6 C17.4 19.4 16.8 20 16 20 H8 C7.2 20 6.6 19.4 6.6 18.6 V4.6 C6.6 3.8 7.2 3.2 8 3.2 Z", k = a => '<g transform="rotate(' + a + ' 12 22)">' + _ixGem(u, d, 0.55) + '</g>'; return '<g transform="translate(0 1) scale(0.94) translate(0.8 0)">' + k(-24) + k(24) + k(0) + _ixW("M7.6 4.6 H16.2 L7.6 12 Z") + '<path d="M12 8 L14.4 11.6 L12 15.2 L9.6 11.6 Z" fill="#070b18" opacity="0.5"/></g>'; },
    draw: c => { const u = _ixId(c), d = "M5.6 6.4 H18.4 C19.4 6.4 20 7 20 8 V21 C20 22 19.4 22.6 18.4 22.6 H5.6 C4.6 22.6 4 22 4 21 V8 C4 7 4.6 6.4 5.6 6.4 Z"; return _ixGem(u, d) + _ixGem(u, "M12 0.8 L18.4 7.4 H14.4 V16 H9.6 V7.4 H5.6 Z", 0.8) + _ixW("M12 0.8 L5.6 7.4 H9.6 V12 L12 9 Z"); },
    bank: c => { const u = _ixId(c), d = "M5.4 4 H18.6 C20 4 21 5 21 6.4 V20.2 C21 21.6 20 22.6 18.6 22.6 H5.4 C4 22.6 3 21.6 3 20.2 V6.4 C3 5 4 4 5.4 4 Z"; return _ixGem(u, "M8 1.2 H16 V5 H8 Z", 0.5) + _ixGem(u, d) + '<path d="M5.4 7 H18.6 V19.8 H5.4 Z" fill="#070b18" opacity="0.5"/><path d="M13.6 7.6 L7.4 14.2 H11 L9.9 19.4 L16.6 12.2 H12.6 Z" fill="url(#ixl-' + u + ')"/>' + _ixW("M4 6.4 C4 5.4 4.6 5 5.4 5 H18.6 L4 11 Z", 0.6); },
    pack: c => { const u = _ixId(c), d = "M4.8 9 C4.8 5 7.6 3.4 12 3.4 C16.4 3.4 19.2 5 19.2 9 L20.4 20.4 C20.5 21.6 19.8 22.4 18.6 22.4 H5.4 C4.2 22.4 3.5 21.6 3.6 20.4 Z"; return _ixTube(u, "M8.6 4.6 V3.6 C8.6 1.4 15.4 1.4 15.4 3.6 V4.6", 1.6) + _ixGem(u, d) + '<path d="M6.6 14 H17.4 V20 H6.6 Z" fill="url(#ixd-' + u + ')" stroke="#ffffff" stroke-width="0.6" stroke-opacity="0.55"/>' + _ixW("M6 9 C6 6 8 4.6 12 4.6 C14 4.6 15.4 5 16.4 5.6 L5.8 11.6 Z") + '<path d="M10.2 12.4 H13.8 V16.2 H10.2 Z" fill="url(#ixl-' + u + ')" stroke="#070b18" stroke-width="0.6"/>'; },
    quest: c => { const u = _ixId(c), d = "M6 2 H18.4 C20 2 21 3 21 4.6 V7.4 H18.2 V19.6 C18.2 21.2 17 22.4 15.4 22.4 H4.6 C3.4 22.4 2.6 21.6 2.6 20.4 V18 H5 V4 C5 2.8 5.2 2 6 2 Z"; return _ixGem(u, d) + _ixW("M6 3 H17 L6 11 Z", 0.6) + _ixLine("M8.4 7.2 H14.8 M8.4 10.8 H14.8 M8.4 14.4 H12.6", "#0a0f22", 1.5, 0.62); },
    map: c => { const u = _ixId(c), d = "M2 5 L8.6 2.4 L15.4 5 L22 2.4 V19 L15.4 21.6 L8.6 19 L2 21.6 Z"; return _ixGem(u, d) + '<path d="M8.6 2.4 L15.4 5 V21.6 L8.6 19 Z" fill="url(#ixd-' + u + ')" opacity="0.5"/>' + _ixW("M2 5 L8.6 2.4 V10 L2 13 Z") + _ixW("M15.4 5 L22 2.4 V9 L15.4 12 Z", 0.6) + '<path d="M12 6.4 C14.6 6.4 16 8.2 16 10.2 C16 12.8 12 16.8 12 16.8 C12 16.8 8 12.8 8 10.2 C8 8.2 9.4 6.4 12 6.4 Z" fill="url(#ixl-' + u + ')" stroke="#070b18" stroke-width="0.7"/><circle cx="12" cy="10.2" r="1.5" fill="#070b18" opacity="0.75"/>'; },
    cog: c => { const u = _ixId(c); let d = ""; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, p = (r, t) => (12 + r * Math.cos(a + t)).toFixed(1) + " " + (12 + r * Math.sin(a + t)).toFixed(1); d += (i ? "L" : "M") + p(8, -0.3) + "L" + p(10.9, -0.19) + "L" + p(10.9, 0.19) + "L" + p(8, 0.3); } d += "Z";
        return _ixGem(u, d) + _ixW("M12 1.4 L12 9 L5.4 9 L2 9 Z", 0.5) + '<circle cx="12" cy="12" r="4.5" fill="#070b18" opacity="0.7"/><circle cx="12" cy="12" r="3.1" fill="url(#ixo-' + u + ')"/>' + _ixDot(11, 10.9, 0.8); },
    lock: c => { const u = _ixId(c); return _ixTube(u, "M7.4 11 V7.6 C7.4 1.6 16.6 1.6 16.6 7.6 V11", 2.6) + _ixGem(u, "M5.6 10 H18.4 C19.6 10 20.4 10.8 20.4 12 V20.4 C20.4 21.6 19.6 22.6 18.4 22.6 H5.6 C4.4 22.6 3.6 21.6 3.6 20.4 V12 C3.6 10.8 4.4 10 5.6 10 Z") + _ixW("M4.8 12.2 C4.8 11.4 5.2 11 5.8 11 H18 L4.8 16.4 Z") + '<circle cx="12" cy="15.4" r="1.8" fill="#070b18" opacity="0.8"/><path d="M11.2 16 H12.8 L13.2 19.4 H10.8 Z" fill="#070b18" opacity="0.8"/>'; },
    flag: c => { const u = _ixId(c); return _ixTube(u, "M5 2.6 V22", 2.2) + _ixGem(u, "M6.4 3.6 C10.6 1.6 13.8 6 21.4 3.4 L19 9 L21.4 14.8 C13.8 17.4 10.6 13 6.4 15 Z") + _ixW("M6.4 3.6 C10.6 1.6 13.8 6 21.4 3.4 L19.8 7.2 C13.6 9.4 10.4 5.4 6.4 7.4 Z"); },
    log: c => { const u = _ixId(c), b = (y, w) => _ixGem(u, "M6.6 " + y + " H" + w + " V" + (y + 4) + " H6.6 Z", 0.5) + _ixGem(u, "M1.6 " + y + " H5 V" + (y + 4) + " H1.6 Z", 0.5); return b(3, 22.4) + b(10, 19) + b(17, 21) + _ixW("M6.6 3 H22.4 L6.6 5 Z"); },
    end: c => { const u = _ixId(c); return _ixGem(u, "M2.6 3.6 C2.6 2.4 3.8 1.8 4.8 2.4 L12.6 10.4 V3.6 C12.6 2.4 13.8 1.8 14.8 2.4 L22 10.6 C22.8 11.4 22.8 12.6 22 13.4 L14.8 21.6 C13.8 22.2 12.6 21.6 12.6 20.4 V13.6 L4.8 21.6 C3.8 22.2 2.6 21.6 2.6 20.4 Z") + _ixW("M3.6 4 L12 12 L3.6 12 Z") + _ixW("M13.6 4 L21 12 L13.6 12 Z"); },
    recruit: c => { const u = _ixId(c), d = "M12 1.6 C16.6 1.6 20 8.6 20 14 C20 19.2 16.6 22.6 12 22.6 C7.4 22.6 4 19.2 4 14 C4 8.6 7.4 1.6 12 1.6 Z"; return _ixGem(u, d) + _ixW("M5.8 13 C6 8.6 8.6 3.6 12 3.4 C10.4 6 9 9.4 8.6 13.6 Z") + _ixLine("M12 9.6 V17.6 M8 13.6 H16", "#070b18", 3.6, 0.5) + _ixLine("M12 9.6 V17.6 M8 13.6 H16", "#ffffff", 2.2); },
    squad: c => { const u = _ixId(c), h = (x, y) => _ixGem(u, "M" + x + " " + y + " l4.6 2.65 v5.3 l-4.6 2.65 l-4.6 -2.65 v-5.3 Z", 0.55) + _ixW("M" + x + " " + (y + 0.8) + " l3.8 2.2 l-7.6 4.2 v-4.2 Z"); return h(12, 1) + h(6.6, 11.8) + h(17.4, 11.8); },
    trophy: c => { const u = _ixId(c); return _ixTube(u, "M6 4.6 H2.6 C2.6 9 4.6 11 7.4 11.4 M18 4.6 H21.4 C21.4 9 19.4 11 16.6 11.4", 1.6) + _ixGem(u, "M5.6 2 H18.4 C18.4 9 16.6 13.6 13.4 14.8 V18.2 H17 V22.4 H7 V18.2 H10.6 V14.8 C7.4 13.6 5.6 9 5.6 2 Z") + _ixW("M7 3.2 H11 V13 C8.6 11.6 7.2 8 7 3.2 Z"); },
    creature: c => { const u = _ixId(c), d = "M12 3.8 C18 3.8 21.8 7.4 21.8 12.8 C21.8 18.6 18.4 22 12 22 C5.6 22 2.2 18.6 2.2 12.8 C2.2 7.4 6 3.8 12 3.8 Z"; return _ixTube(u, "M7 6 L4.4 1.8 M17 6 L19.6 1.8", 2) + _ixGem(u, d) + _ixW("M4.2 11.6 C4.6 7.8 7.6 5.4 12 5.4 C15.4 5.4 18 6.8 19.2 9 C13.4 7.6 8.4 8.4 4.2 11.6 Z") + '<path d="M6.4 10.6 H17.6 C18.8 10.6 19.4 11.4 19.2 12.6 L18.6 15.4 C18.4 16.4 17.8 17 16.8 17 H7.2 C6.2 17 5.6 16.4 5.4 15.4 L4.8 12.6 C4.6 11.4 5.2 10.6 6.4 10.6 Z" fill="#070b18" opacity="0.88"/>' + _ixLine("M7.8 14.4 L10.4 13.4 M16.2 14.4 L13.6 13.4", "#ffffff", 1.9); },
    // THE ROSTER BUTTON'S (the owner, 2026-12-29, of ten drafts: "Make it 4 squares close to the windows logo but couduit legal"): four panes of glass, two by two. The game's own, not the
    // other's logo: they lean with the interface's own slant (9 degrees: each a parallelogram, where that logo's panes are level squares or drawn in perspective), their corners are round, they
    // are the button's violet glass with a gloss each, and one, the first, is lit: the one you have picked; the last has its outer corner cut away. The drawing the agent's, PROVISIONAL.
    roster: c => { const u = _ixId(c), k = y => 0.158 * (12 - y), pane = (x, y, lit, cut) => { const s = 9.2, r = 1.5, a = k(y), b = k(y + s), n = 3.6, d = "M" + (x + a + r).toFixed(2) + " " + y + " H" + (x + s + a - r).toFixed(2) + " Q" + (x + s + a).toFixed(2) + " " + y + " " + (x + s + a - 0.24).toFixed(2) + " " + (y + r) + (cut ? " L" + (x + s + k(y + s - n)).toFixed(2) + " " + (y + s - n).toFixed(2) + " L" + (x + s + b - n).toFixed(2) + " " + (y + s) : " L" + (x + s + b + 0.24).toFixed(2) + " " + (y + s - r) + " Q" + (x + s + b).toFixed(2) + " " + (y + s) + " " + (x + s + b - r).toFixed(2) + " " + (y + s)) + " H" + (x + b + r).toFixed(2) + " Q" + (x + b).toFixed(2) + " " + (y + s) + " " + (x + b + 0.24).toFixed(2) + " " + (y + s - r) + " L" + (x + a - 0.24).toFixed(2) + " " + (y + r) + " Q" + (x + a).toFixed(2) + " " + y + " " + (x + a + r).toFixed(2) + " " + y + " Z";
            return _ixSeat(d, 1.7) + (lit ? '<path d="' + d + '" fill="url(#ixq-' + u + ')"/><path d="' + d + '" fill="#ffffff" opacity="0.62"/>' : _ixBody(u, d)) + _ixRim(d, lit ? 0.9 : 0.55) + _ixW("M" + (x + a + r).toFixed(2) + " " + (y + 0.7) + " H" + (x + s + a - r).toFixed(2) + " L" + (x + a + 0.6).toFixed(2) + " " + (y + s * 0.62).toFixed(2) + " Z", lit ? 0.9 : 0.8); };
        return pane(1.8, 1.8, true) + pane(13, 1.8) + pane(1.8, 13) + pane(13, 13, false, true); },   // (the last pane's outer corner is cut away: the owner, 2026-12-29, "Maybe one box is cut away slightly")
    wing: c => { const u = _ixId(c); return _ixGem(u, "M21.6 2 C13 2.4 6 5.6 1.6 11.4 C5 11.6 6.8 11.2 8.4 10.6 C6.6 13 5.6 14.6 5 16.4 C8 16 10 15.2 11.6 14.2 C10.6 16.8 10.2 19 10.2 22 C17.8 18.6 22 11.6 21.6 2 Z") + _ixW("M21 2.8 C13.4 3.4 7.4 6 3.4 10.6 C9.8 9.6 16 6.6 21 2.8 Z") + _ixLine("M19.6 4.8 C16.4 8.4 12.6 10.4 8.4 10.6 M19.2 8 C17 11.4 14.4 13.4 11.6 14.2", "#070b18", 1.1, 0.5); },
    eye: c => { const u = _ixId(c), d = "M1 12 C4.4 5.6 8 3.4 12 3.4 C16 3.4 19.6 5.6 23 12 C19.6 18.4 16 20.6 12 20.6 C8 20.6 4.4 18.4 1 12 Z"; return _ixGem(u, d) + _ixW("M2.8 11.4 C5.8 6.6 8.8 4.8 12 4.8 C15.2 4.8 17.8 6.4 20.4 9.8 C14.6 8 8 8.6 2.8 11.4 Z") + '<circle cx="12" cy="12" r="5" fill="#070b18" opacity="0.85"/><circle cx="12" cy="12" r="3.3" fill="url(#ixo-' + u + ')"/>' + _ixDot(10.6, 10.4, 1.2); },
    burst: c => { const u = _ixId(c), d = "M12.6 0.8 L14.8 6.2 L20.4 3.4 L18.4 9 L23.4 11.2 L18.6 14 L21.4 19.8 L15.4 18 L13.4 23.4 L10.4 18.4 L4.8 21.4 L6 15.6 L0.8 13.4 L5.8 10.4 L2.6 4.8 L8.8 6.6 Z"; return _ixGem(u, d) + '<path d="M12.4 6.6 L13.8 9.8 L17.2 8.6 L15.8 11.8 L18.2 13.6 L14.8 14.4 L14 17.8 L11.6 15.2 L8.2 16.6 L9 13.2 L6.4 11.4 L9.8 10.4 Z" fill="url(#ixl-' + u + ')"/>' + _ixDot(12.2, 12.1, 1.4); },
    scales: c => { const u = _ixId(c), pan = x => _ixTube(u, "M" + (x - 3.6) + " 13.4 L" + x + " 5.8 L" + (x + 3.6) + " 13.4", 0.9) + _ixGem(u, "M" + (x - 4.4) + " 13.2 H" + (x + 4.4) + " C" + (x + 4) + " 17 " + (x + 2.2) + " 18.4 " + x + " 18.4 C" + (x - 2.2) + " 18.4 " + (x - 4) + " 17 " + (x - 4.4) + " 13.2 Z", 0.6); return _ixTube(u, "M12 3 V20.6 M4.8 5.6 H19.2", 1.9) + pan(5.6) + pan(18.4) + _ixGem(u, "M7.4 20 H16.6 V22.8 H7.4 Z", 0.6) + '<circle cx="12" cy="3.4" r="2.3" fill="url(#ixo-' + u + ')"/>'; },
    // ── THE CLASSES: one emblem each, on every screen (a fist, a star of force, a gear) ──
    brawler: c => _ixSym(_ixId(c), "basic"),
    mage: c => { const u = _ixId(c), d = "M12 0.8 C12.9 7.4 16.6 11.1 23.2 12 C16.6 12.9 12.9 16.6 12 23.2 C11.1 16.6 7.4 12.9 0.8 12 C7.4 11.1 11.1 7.4 12 0.8 Z", s = "M19.4 1.4 C19.7 3.4 20.6 4.3 22.6 4.6 C20.6 4.9 19.7 5.8 19.4 7.8 C19.1 5.8 18.2 4.9 16.2 4.6 C18.2 4.3 19.1 3.4 19.4 1.4 Z"; return _ixTube(u, "M12 5.4 A6.6 6.6 0 1 0 12 18.6 A6.6 6.6 0 1 0 12 5.4 Z", 1.3) + _ixGem(u, d, 0.6) + '<circle cx="12" cy="12" r="2.6" fill="url(#ixo-' + u + ')"/>' + _ixDot(11.4, 11.2, 1) + _ixGem(u, s, 0.4); },
    technician: c => { const u = _ixId(c), g = (cx, cy, r0, r1, n, t0) => { let d = ""; for (let i = 0; i < n; i++) { const a = t0 + i * 2 * Math.PI / n, w = Math.PI / n, p = (r, t) => (cx + r * Math.cos(a + t)).toFixed(1) + " " + (cy + r * Math.sin(a + t)).toFixed(1); d += (i ? "L" : "M") + p(r0, -w * 0.78) + "L" + p(r1, -w * 0.46) + "L" + p(r1, w * 0.46) + "L" + p(r0, w * 0.78); } return d + "Z"; };
        return _ixGem(u, g(17.6, 17.4, 3.9, 5.9, 7, 0.2), 0.5) + '<circle cx="17.6" cy="17.4" r="1.7" fill="#070b18" opacity="0.8"/>' + _ixGem(u, g(9.2, 9.2, 6.2, 8.8, 8, 0), 0.55) + _ixW("M9.2 1 L9.2 7 L3 7 L1 8 Z", 0.6) + '<circle cx="9.2" cy="9.2" r="3.5" fill="#070b18" opacity="0.72"/><circle cx="9.2" cy="9.2" r="2.3" fill="url(#ixo-' + u + ')"/>' + _ixDot(8.5, 8.4, 0.7); },
};
const ICON_ALSO = { bloom: "#ffd34a" };   // (an icon with a second colour in it: that colour's paint goes with it)
const CLASS_ICON = { brawler: "brawler", sniper: "mage", camper: "technician" };   // (the game's class ids onto their emblems)
const ICON_IDS = Object.keys(ICONS);
// The game's ids onto the icon set.
const ELEMENT_ICON = { fire: "fire", electric: "electric", ice: "ice", flux: "flux", core: "core", toxic: "toxic", blossom: "bloom", water: "water", ground: "ground", rock: "rock", metal: "metal", none: "neutral" };   // (blossom: BLOOM's id, js/config.js)

// One of the cards' symbols (js/cardicons.js, by its id there) as a gem in a colour: the same shape, lit as the icons are. "" for none.
function symbolSVG(id, colour, size) {
    const c = colour || "#ffffff", s = size || 18, art = _ixSym(_ixId(c), id); if (!art) return ""; _ixNeed(c);
    return '<svg class="ix-icon ix-sym" data-c="' + c + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' + art + '</svg>';
}
// The SVG markup for an icon, `size` css px square. Unknown ids draw nothing.
function iconSVG(id, colour, size, title) {
    const f = ICONS[id];
    if (!f) return "";
    const s = size || 18; _ixNeed(colour || "#0f8"); if (ICON_ALSO[id]) _ixNeed(ICON_ALSO[id]);
    return '<svg class="ix-icon" data-ix="' + id + '" data-c="' + (colour || "#0f8") + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="' + (title ? "false" : "true") + '"'
         + (title ? ' role="img" aria-label="' + String(title).replace(/"/g, "&quot;") + '"' : "") + '>'
         + f(colour || "#0f8") + '</svg>';
}

// a card's symbol as a picture that stands alone (its paint with it), as iconPicture is an icon's: for the canvas (js/effectmarks.js, the marks on an enemy's label)
function symbolPicture(id, colour, px) { const c = colour || "#ffffff", art = _ixSym(_ixId(c), id); return art ? '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 24 24"><defs>' + _IX_GLOSS + _ixPaint(c) + '</defs>' + art + '</svg>' : ""; }
// the same as a picture that stands alone (its paint with it): for an image's address or the canvas
// THE MAIN SCREEN'S BUTTONS (QUESTS, MAP, settings, PACK, CARDS; the owner, 2026-12-25: "Give me some juicier icons"): each has its gem beside its old line drawing; game.html shows the gem in the
// glass look and the drawing without it. Which icon and colour each has: the agent's, provisional.
const HUD_GEMS = { btnQuests: ["quest", "#ffd84a", 24], zoneMap: ["map", "#5ff0ff", 24], btnSettings: ["cog", "#b9c8e8", 24], btnPack: ["pack", "#4fe3c4", 34], kitCards: ["hand", "#8fb4ff", 34] };
// EVERY ◆ UNDER el AS THE SHARD'S OWN PICTURE, in the glass look (2026-12-25): the sign stays in the words, for a reader and the checks; one already so is passed over (.ix-sh, game.html)
function shardMarks(el) {
    if (!el || typeof glassOn !== "function" || !glassOn() || typeof document === "undefined" || !document.createTreeWalker) return;
    const w = document.createTreeWalker(el, 4), at = []; while (w.nextNode()) { const t = w.currentNode; if (t.data.indexOf("\u25c6") >= 0 && !(t.parentNode && t.parentNode.className === "ix-sh")) at.push(t); }
    for (const t of at) { const f = document.createDocumentFragment(); for (const p of t.data.split(/(\u25c6)/)) { if (!p) continue; if (p !== "\u25c6") { f.appendChild(document.createTextNode(p)); continue; } const i = document.createElement("i"); i.className = "ix-sh"; i.textContent = p; f.appendChild(i); } t.parentNode.replaceChild(f, t); }
}
function hudGemsPut() {
    if (typeof document === "undefined" || !document.getElementById) return;
    { const r = document.documentElement; if (r && r.style && r.style.setProperty) for (const [k, i, col] of [["--ix-roster", "roster", "#c9a8ff"], ["--ix-shard", "shard", "#ffcf3a"]]) r.style.setProperty(k, 'url("data:image/svg+xml,' + encodeURIComponent(iconPicture(i, col, 72)) + '")'); }   // (ROSTER's button and the shard's mark draw their pictures from their style: game.html)
    for (const id in HUD_GEMS) { const b = document.getElementById(id); if (!b || !b.insertAdjacentHTML || !b.querySelector || b.querySelector(".ix-hud")) continue; const g = HUD_GEMS[id], old = b.querySelector("svg"); if (!old || !old.insertAdjacentHTML) continue; old.classList.add("ix-old"); old.insertAdjacentHTML("afterend", '<span class="ix-hud" aria-hidden="true">' + iconSVG(g[0], g[1], g[2]) + "</span>"); }
}
function iconPicture(id, colour, px) { const c = colour || "#0f8"; return ICONS[id] ? '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 24 24"><defs>' + _IX_GLOSS + _ixPaint(c) + (ICON_ALSO[id] ? _ixPaint(ICON_ALSO[id]) : "") + '</defs>' + ICONS[id](c) + '</svg>' : ""; }

// ── ON THE CANVAS ─────────────────────────────────────────
// Rasterised once per icon, colour and size into a small canvas, at twice the
// size for a sharp edge; until the SVG image has decoded (a moment, on first
// use) it returns null and the caller draws its old marker.
const _iconCanvases = new Map();
function iconCanvas(id, colour, size) {
    const key = id + "|" + colour + "|" + size;
    let e = _iconCanvases.get(key);
    if (e !== undefined) return e && e.ready ? e.cv : null;
    e = { ready: false, cv: null };
    _iconCanvases.set(key, e);
    try {
        // `in`, not `typeof`: no read of a global that may not exist (tests/globals.js).
        const Img = ("Image" in globalThis) ? globalThis.Image : null;
        if (!Img || typeof document === "undefined" || !document.createElement || !ICONS[id]) return null;
        const S = Math.max(4, Math.round(size * 2));
        const svg = iconPicture(id, colour, S);
        const img = new Img();
        img.onload = () => {
            try {
                const cv = document.createElement("canvas"); cv.width = S; cv.height = S;
                const g = cv.getContext && cv.getContext("2d");
                if (!g || typeof g.drawImage !== "function") return;
                g.drawImage(img, 0, 0, S, S);
                e.cv = cv; e.ready = true;
            } catch (err) { /* stays on the fallback marker */ }
        };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    } catch (err) { /* stays on the fallback marker */ }
    return null;
}
// Stamp an icon centred on (x, y), `size` px. False if it is not ready yet.
function drawIcon(c, id, colour, x, y, size) {
    const cv = iconCanvas(id, colour, size);
    if (!cv) return false;
    c.drawImage(cv, x - size / 2, y - size / 2, size, size);
    return true;
}
// Start decoding the ones the HUD uses at once, so they are there by the time
// the panels first draw.
function preloadIcons() {
    if (typeof ELEMENTS === "undefined") return;
    for (const e of ELEMENTS) { iconCanvas(ELEMENT_ICON[e.id] || e.id, e.color, 14); iconCanvas(ELEMENT_ICON[e.id] || e.id, e.color, 16); iconCanvas(ELEMENT_ICON[e.id] || e.id, e.color, 10); }
}

// The index's icon slots: <i class="ix-i" data-icon="fire" data-col="#ff3300"
// data-size="16">, filled once the page is there (game.html loads this at the
// end of <body>, so it already is).
function fillIconSlots(root) {
    if (typeof document === "undefined" || !document.querySelectorAll) return 0;
    let n = 0;
    (root || document).querySelectorAll("i.ix-i[data-icon]").forEach(el => {
        if (el.firstChild) return;
        el.innerHTML = iconSVG(el.getAttribute("data-icon"), el.getAttribute("data-col"), +(el.getAttribute("data-size") || 16));
        n++;
    });
    return n;
}
try { fillIconSlots(); } catch (e) { /* no DOM (tests) */ }
