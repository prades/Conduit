// ── ONE CARD FACE (docs/CARD-READABILITY.md §4, build plan step 1; the owner, 2026-12-06: "making the cards really easy to read and understand"; of the boards: "I like that mock-up version of the
// cards that involve the easy-to-read language") ──
// Every card the game draws can be drawn by this, from a plain model; nothing calls it yet (step 1). The face, top to bottom (`design/cards/readability/02-grammar.png`):
//   1. the TYPE band across the top (MODIFY, ACTION, ACT TWICE; ATTACH for energy, WORN for equip): the first thing a card says;
//   2. the COST gem (top left, over the band): the energy it costs and nothing else; a coin in an element's colour when one of it must be that element; FREE; no gem when it is not paid for;
//   3. the picture (a symbol in its hex, or the attack's art);  4. its kind · element, and its rarity as six bars;
//   5. the NAME;  6. WHO plays it, said once;  7. the TARGET with a shape icon;  8. the EFFECT, three lines at most;  9. the FOOT, the one exception (another class's price, a recharge).
// The model: { type, typeNote, cost (a number, 0 or "FREE", null for none), own (an element: one of the cost must be it), kind, el (its colour's element), col (a colour, over el), gem (the gem's colour),
//   rarity (1 to 6), rarityName (its tier's name, read out with it: "PRECISION"), name, who, role ("brawler" | "sniper" | "camper": the dot before WHO), target, shape (CARD_FACE_SHAPES), fx (the effect, markup below), footL, footR (may hold <b>), sym (a symbol id,
//   js/cardicons.js), form (a follower's own card, js/formcards.js formCardOf: drawn there), card (its id, for its maker: js/cardmakers.js, docs/CARD-MAKERS.md), elsym (an element's icon, js/icons.js), pic (the art's address), typ (a damage type's badge: "slashing", "projectile"...) }.
// The effect's markup (CARD-READABILITY.md §4.3): [[WORD]] a keyword (a status in its own colour, an element in its colour, PUSH, PULL, BLOCK, DUMP, RECYCLE, DRAW, BURN, ON ICE, SAVED, TRADE, DIG, DUG, FORGE, PLATE white), {{n}} a number, <<lead:>> when it happens.
// Colours are worked out here, not with CSS color-mix, which old iPads' Safari lacks. The look is the mock's (design/cards/readability/mock.html), made the game's: its CSS is game.html's ".fc-".
const CARD_FACE = { w: 225, h: 315, longName: 14 };
const CARD_FACE_TYPES = {   // the band's word, its glyph and its class (game.html .fc-band.<cls>)
    modify: ["MODIFY", "modify"], action: ["ACTION", "action"], setup: ["SETUP", "setup"], twice: ["ACT TWICE", "twice"], team: ["TEAM", "team"], direct: ["DIRECT", "direct"], undecided: ["TYPE ?", "undecided"], worn: ["WORN", "worn"], attach: ["ATTACH", "attach"], energy: ["ENERGY", "attach"],   // (energy: an energy card a company printed, js/energy.js energyMakers)
    resonance: ["RESONANCE", "resonance"],   // (the RESONANCE cards' own type, cyan as their tag in the battle, js/decks.js tacticType; given its band in build 2026-11-17ja: it had none)
};
// the statuses' colours: js/combat.js PRIMARY_STATUS_FX's where it has one (the 3D view's look, docs/EFFECTS.md §3b); SHREDDED and ASLEEP the readability agent's
const CARD_FACE_STATUS = { BURNING: "#ff8844", BLEEDING: "#ff5c80", POISONED: "#8cff5a", SOAKED: "#5fb4ff", SHREDDED: "#ff6a5a", SLOWED: "#aeeaff", STUNNED: "#ffee55", GLITCHED: "#fff27a", BLINDED: "#cfd8e3", ASLEEP: "#c9b6ff" };
const CARD_FACE_ROLE = { brawler: "#ff7a4a", sniper: "#c58bff", camper: "#5ff0ff" };
// the glyphs (the readability agent's drawings): the band's, and the target's shapes (in a dark disc, the mark in its band's own colour: it was the band's dark words' colour, dark on dark, until 2026-12-25)
const _CF_GLYPH = {
    action: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#070b16"/><path d="M5.5 4 L12 8 L5.5 12 Z" fill="#ffe733"/></svg>',
    setup: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#070b16"/><path d="M8 2.8 L12.5 5.4 L12.5 10.6 L8 13.2 L3.5 10.6 L3.5 5.4 Z" fill="none" stroke="#ff6b5e" stroke-width="1.7"/><circle cx="8" cy="8" r="1.8" fill="#ff6b5e"/></svg>',
    twice: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#070b16"/><path d="M3.5 4.5 L8 8 L3.5 11.5 Z M8.5 4.5 L13 8 L8.5 11.5 Z" fill="#c08aff"/></svg>',
    resonance: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.2" fill="currentColor"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.3" opacity="0.7"/></svg>',
    modify: '<svg viewBox="0 0 16 16"><path d="M8 1 V5 M8 11 V15 M1 8 H5 M11 8 H15" stroke="currentColor" stroke-width="2.4"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/></svg>',
    team: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#070b16"/><circle cx="8" cy="5" r="2.1" fill="#5cf2a6"/><circle cx="4.6" cy="10.6" r="2.1" fill="#5cf2a6"/><circle cx="11.4" cy="10.6" r="2.1" fill="#5cf2a6"/></svg>',   // (TEAM, docs/TEAM-CARDS.md: three together; the agent's)
    direct: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#070b16"/><path d="M3.4 8 H10.6 M7.8 4.6 L11.4 8 L7.8 11.4" fill="none" stroke="#ff8fc7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',   // (DIRECT, 2026-12-27: one straight arrow; the agent's)
    undecided: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.8 6.2 Q6 3.8 8.2 3.8 Q10.4 3.9 10.3 6 Q10.2 7.4 8.4 8.2 V9.6" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="8.4" cy="12" r="1.1" fill="currentColor"/></svg>',
    worn: '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="10" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 6 H10 M6 9 H10" stroke="currentColor" stroke-width="1.6"/></svg>',
    attach: '<svg viewBox="0 0 16 16"><path d="M8 1 L14 8 L8 15 L2 8 Z" fill="currentColor"/></svg>',
};
const _CF_HEX = "8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5";
const CARD_FACE_SHAPES = {
    one: c => '<svg viewBox="0 0 16 16"><polygon points="' + _CF_HEX + '" fill="' + c + '"/></svg>',
    self: c => '<svg viewBox="0 0 16 16"><polygon points="' + _CF_HEX + '" fill="none" stroke="' + c + '" stroke-width="2"/><circle cx="8" cy="8" r="2.6" fill="' + c + '"/></svg>',
    line: c => '<svg viewBox="0 0 16 16"><g fill="' + c + '"><circle cx="2.5" cy="8" r="2"/><circle cx="6.2" cy="8" r="2"/><circle cx="9.9" cy="8" r="2"/><circle cx="13.6" cy="8" r="2"/></g></svg>',
    all: c => '<svg viewBox="0 0 16 16"><g fill="' + c + '"><circle cx="4" cy="4" r="2.4"/><circle cx="12" cy="4" r="2.4"/><circle cx="4" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="8" cy="8" r="2.4"/></g></svg>',
    fan: c => '<svg viewBox="0 0 16 16"><path d="M2 13 L14 3 M2 13 L15 8 M2 13 L14 14 M2 13 L9 2 M2 13 L5 1.5" stroke="' + c + '" stroke-width="1.7"/></svg>',
    chain: c => '<svg viewBox="0 0 16 16"><path d="M2 12 L6 6 L10 11 L14 4" stroke="' + c + '" stroke-width="2" fill="none"/><g fill="' + c + '"><circle cx="6" cy="6" r="2"/><circle cx="10" cy="11" r="2"/><circle cx="14" cy="4" r="2"/></g></svg>',
    ring: c => '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="' + c + '" stroke-width="2"/><circle cx="8" cy="8" r="2" fill="' + c + '"/></svg>',
    area: c => '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="' + c + '" opacity="0.45"/><circle cx="8" cy="8" r="2.5" fill="' + c + '"/></svg>',
    attack: c => '<svg viewBox="0 0 16 16"><rect x="3" y="1.5" width="10" height="13" rx="1.5" fill="none" stroke="' + c + '" stroke-width="1.8"/><path d="M8 5 V11 M5 8 H11" stroke="' + c + '" stroke-width="2.2"/></svg>',   // (a MODIFY card: one of its attack cards)
    walk: c => '<svg viewBox="0 0 16 16"><path d="M2 12 Q8 2 14 9" stroke="' + c + '" stroke-width="2" fill="none" stroke-dasharray="2.5 2"/><polygon points="14,6 15.5,11 11,10" fill="' + c + '"/></svg>',
};
function _cfaceEsc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function _cfElCol(el) { const e = el && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === el) : null; return e ? e.color : null; }
// an element's icon by the element's id (BLOOM's is "bloom", its id "blossom": js/icons.js ELEMENT_ICON)
function _cfElIcon(el, col, px) { return typeof iconSVG === "function" ? iconSVG(typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[el] || el, col, px) : ""; }
// a mix of two #rrggbb colours (p: the share of a), for the shades the mock made with color-mix
function _cfMix(a, b, p) {
    const h = s => { s = String(s).replace("#", ""); if (s.length === 3) s = s.split("").map(x => x + x).join(""); const n = parseInt(s.slice(0, 6), 16); return isNaN(n) ? [143, 227, 255] : [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const A = h(a), B = h(b); return "#" + A.map((v, i) => Math.round(v * p + B[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
}
// the effect's markup made HTML (escaped first: a card's words are never markup of their own); shade: a key word's colour made another (a maker's light panel, js/cardmakers.js)
function cardFaceFx(t, shade) {
    return _cfaceEsc(t).replace(/\[\[([^\]]+)\]\]/g, (m, w) => { const s = CARD_FACE_STATUS[w], e = _cfElCol(w.toLowerCase()), k = s || e || "#fff"; return '<k style="color:' + (shade ? shade(k) : k) + '">' + w + "</k>"; })
        .replace(/\{\{([^}]+)\}\}/g, "<n>$1</n>").replace(/&lt;&lt;(.+?)&gt;&gt;/g, '<span class="fc-lead">$1</span>');
}
// the same words with the markup taken out, for a screen that shows a card's words as plain text (js/cardbattle.js CARD_CHANCE's `fx`, js/decks.js TACTIC_BLOCK's)
function cardFacePlain(t) { return String(t == null ? "" : t).replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\{\{([^}]+)\}\}/g, "$1").replace(/<<(.+?)>>/g, "$1"); }
// the foot may carry <b> and nothing else
function _cfFoot(t) { return _cfaceEsc(t).replace(/&lt;(\/?)b&gt;/g, "<$1b>"); }
// Which strip of an attack's picture this face's short window shows: 35% down (game.html .fc-art.pic), but these forms' (METAL's, 2026-12-27: DEADWEIGHT's hook hangs low, SILVERHOOD's hood stands high;
// only on the face without a species border, the battle screen before the uniform one; theirs has a window of its own, js/formcards.js).
const CARD_FACE_PIC_Y = { deadweight: 54, silverhood: 24 };
function _cfacePicY(pic) { const m = /cards\/attack\/([a-z]+)_/.exec(pic), y = m && CARD_FACE_PIC_Y[m[1]]; return y ? ";background-position:center " + y + "%" : ""; }
function cardFaceHTML(o) {
    o = o || {};
    if (o.form && typeof formCardFaceHTML === "function") return formCardFaceHTML(o);   // (A FOLLOWER'S OWN CARD, 2026-12-26: its species' border, its element's colour, js/formcards.js)
    const c = o.col || _cfElCol(o.el) || "#8fe3ff", T = CARD_FACE_TYPES[o.type] || null;
    const vars = "--c:" + c + ";--c-bg:" + _cfMix(c, "#121b3c", 0.16) + ";--c-tgt:" + _cfMix(c, "#0a0f20", 0.14) + ";--c-who:" + _cfMix(c, "#ffffff", 0.7) + ";--c-glow:" + c + "59;--c-name:" + c + "b3";
    let cost = "";
    if (o.cost !== null && o.cost !== undefined) {
        const free = o.cost === 0 || o.cost === "FREE", oc = o.own ? _cfElCol(o.own) || "#fff" : "";
        cost = '<div class="fc-cost' + (free ? " free" : "") + '"><svg class="fc-gem" viewBox="0 0 46 50"><polygon points="23,1 44,13 44,37 23,49 2,37 2,13" fill="' + (free ? "#c8d4ee" : (o.gem || "#ffe733")) + '" stroke="#070b16" stroke-width="2"/><polygon points="23,6 39,15 39,35 23,44 7,35 7,15" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/></svg><b>' + (free ? "FREE" : _cfaceEsc(o.cost)) + "</b>"
            + (o.own ? '<span class="fc-own" style="border-color:' + oc + '">' + _cfElIcon(o.own, oc, 14) + "</span>" : "") + "</div>";
    }
    const rar = o.rarity ? '<div class="fc-rar" role="img" aria-label="RARITY · ' + (o.rarityName ? _cfaceEsc(o.rarityName) + " · " : "") + o.rarity + ' OF 6">' + [1, 2, 3, 4, 5, 6].map(i => '<i class="' + (i <= o.rarity ? "on" : "") + '"></i>').join("") + "</div>" : "";
    const sym = id => typeof cardIconSvg === "function" ? cardIconSvg(id) : "";
    const badge = o.typ ? '<span class="fc-typ">' + sym("type:" + o.typ) + "</span>" : "";
    const art = o.pic ? '<div class="fc-art pic" style="background-image:url(\'' + _cfaceEsc(o.pic) + '\')' + _cfacePicY(o.pic) + '">' + badge + "</div>"
        : '<div class="fc-art"><svg class="fc-plate" viewBox="0 0 100 100"><polygon points="50,3 93,27 93,73 50,97 7,73 7,27" fill="#070b16" stroke="' + c + '" stroke-width="4"/></svg><span class="fc-sym">'
            + (o.sym ? sym(o.sym) : o.elsym && typeof iconSVG === "function" ? iconSVG(o.elsym, "#fff", 74) : "") + "</span>" + badge + "</div>";
    // (o.tag: what kind of card it is, in one word, STACKER, js/decks.js: THE SECOND HALF OF THE ONE RIBBON, after its type; the owner, 2026-12-27, of three drafts: "C, one ribbon")
    const tag = o.tag ? '<span class="fc-tag"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M0 9h4.5v5H0zM5.8 6h4.5v8H5.8zM11.6 3h4.5v11h-4.5zM17.4 0h4.5v14h-4.5z"/></svg>' + _cfaceEsc(o.tag) + "</span>" : "";
    const band = T ? '<div class="fc-band ' + T[1] + (tag ? " two" : "") + '">' + (_CF_GLYPH[T[1]] || "") + T[0] + (o.typeNote ? "<small>" + _cfaceEsc(o.typeNote) + "</small>" : "") + tag + "</div>" : "";
    const mk = o.maker && typeof CARD_MAKERS !== "undefined" && CARD_MAKERS[o.maker] ? o.maker : o.card && typeof cardMakerOf === "function" ? cardMakerOf(o.card) : null; if (mk) return _cfaceArcIn(cardMakerFaceHTML(o, mk, { vars, col: c, rar, band, cost }), o);   // (THE CARD MAKERS, 2026-12-25: a card of theirs in its maker's own frame, js/cardmakers.js)
    const shape = (CARD_FACE_SHAPES[o.shape] || CARD_FACE_SHAPES.one)(c);
    const name = String(o.name || "");
    return _cfaceArcIn('<div class="fc-card' + (o.cost === null || o.cost === undefined ? " no-cost" : "") + '" style="' + vars + '"><div class="fc-face"></div>' + art + rar
        + '<div class="fc-kind">' + _cfaceEsc(o.kind) + "</div>" + band + cost
        + '<div class="fc-name' + (name.length > CARD_FACE.longName ? " long" : "") + '">' + _cfaceEsc(name) + "</div>"
        + '<div class="fc-who">' + (o.role ? '<svg class="fc-ri" viewBox="0 0 16 16"><polygon points="' + _CF_HEX + '" fill="' + (CARD_FACE_ROLE[o.role] || c) + '"/></svg>' : "") + _cfaceEsc(o.who) + "</div>"
        + (o.target ? '<div class="fc-tgt">' + shape + _cfaceEsc(o.target) + "</div>" : "")
        + '<div class="fc-fx' + (o.target ? "" : " no-tgt") + '">' + cardFaceFx(o.fx) + "</div>"
        + '<div class="fc-foot"><span>' + _cfFoot(o.footL) + "</span><span>" + _cfFoot(o.footR) + "</span></div>"
        + '<div class="fc-frame"></div></div>', o);
}
// THE ARCHETYPES' MARKS (the owner, 2026-12-28: every card's archetype "shown on the card"; seven of them, a card of one, two or none; js/cardbattle.js ARCHETYPES): a small plate with the
// archetype's sign and its word, between the type's ribbon and the name, the same place on every maker's card; two side by side for a card of two (the first look). THE EDGE TAB since
// 2026-12-29 (the owner, of four looks drawn, design/battle/archetypes/mark-options.png: "D"): a tab in the archetype's colour on the card's right edge, its sign on it, two one under the
// other for a card of two; the word stays in the page, for a reader and the tests, not shown (game.html .fc-arc). The signs and colours THE AGENT'S, PROVISIONAL.
const _CF_ARC = {
    attack: '<path d="M13.2 1.2 14.8 2.8 7.6 10l1.3 1.3-1.2 1.2-1.6-1.6-2.6 2.6-1-1 2.6-2.6L3.5 8.3l1.2-1.2L6 8.4z"/>',
    block: '<path d="M8 1.2 14 3.4v4.3c0 3.3-2.4 5.9-6 7.1-3.6-1.2-6-3.8-6-7.1V3.4z"/>',
    move: '<path d="M1.5 6.6h7V3L14.7 8l-6.2 5V9.4h-7z"/>',
    harvest: '<path d="M9.4 1 3 9.2h4L6.2 15 13 6.6H8.8z"/>',
    heal: '<path d="M6 1.5h4V6h4.5v4H10v4.5H6V10H1.5V6H6z"/>',
    status: '<path d="M8 1.2c2.6 3.4 4.4 5.8 4.4 8.2A4.4 4.4 0 0 1 8 14.8a4.4 4.4 0 0 1-4.4-5.4C3.6 7 5.4 4.6 8 1.2z"/>',
    supply: '<path d="M2 3.2h8.5a1.5 1.5 0 0 1 1.5 1.5v8.1H3.5A1.5 1.5 0 0 1 2 11.3zm3.2-2.2H13a1.5 1.5 0 0 1 1.5 1.5v7.7h-1.3V3.2a1 1 0 0 0-1-1H5.2z"/>',
};
// BANNED, SLAPPED ON THE ARTWORK (the owner, 2026-12-29: "For banned cards they're used in the underground for now with banned slapped on the artwork"): a red rubber stamp across the picture of every card
// tacticBanned says (js/decks.js), wherever its face is drawn (game.html .fc-banned). Its look THE AGENT'S, PROVISIONAL
function _cfaceArcIn(html, o) { return _cfaceArcs(o && o.banned ? html.replace(/<\/div>$/, '<span class="fc-banned"><b>BANNED</b></span></div>') : html, o); }
function _cfaceArcs(html, o) {
    const L = o && o.arc ? [].concat(o.arc) : [], A = typeof INSTINCT_ARC !== "undefined" ? INSTINCT_ARC : null; if (!L.length || !A) return html; const i = html.lastIndexOf("</div>"); if (i < 0) return html;
    const one = k => _CF_ARC[k] ? '<span class="fc-arc" data-arc="' + k + '" title="' + A.label[k] + '" style="--ac:' + A.col[k] + '"><svg viewBox="0 0 16 16" aria-hidden="true">' + _CF_ARC[k] + "</svg>" + A.label[k] + "</span>" : "";
    return html.slice(0, i) + '<span class="fc-arcs">' + L.map(one).join("") + "</span>" + html.slice(i);
}