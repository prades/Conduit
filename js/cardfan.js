// THE FAN: the hand as giant cards (the owner, 2026-12-05: "Right now the cards are little little small rectangles when they should be giant cards in the bottom of the screen";
// of three drafts, "I like number one fan. The only thing I would change is the level indicator that's on the right side normally it should be moved to the left that way like you
// can see it on each fan the card"; docs/INSTINCT-BATTLES.md §9.8, design/battle/hand-draft-a-fan.png). With the deck (the Instinct game), in your round:
//   THE HAND    the squad's energy cards and tactic cards as the CARDS screen draws a card (js/cardsui.js _cdSlab), fanned along the bottom of the screen; each card's rarity chip (an
//               energy card's ENERGY tab) on its left edge, where the card over it leaves it in sight
//   ITS OWN     the cards of the one shown (a follower's BASIC, its Secondary, its Ultimate and MOVE; the cube's own) at the fan's right end, in their battle look made big
//   THE SQUAD   the pop-up's chips stacked at the left, each with its level, health and energy: tapped, that one is shown (its own cards join the fan); a card let go on one, that one has it
//   A TAP       a card touched rises straight up at full size, to be read; dragged, it is played as the pop-up's cards are (js/cardbattle.js _cbDragStart, cardFanUnit: the one shown plays it,
//               or the one it is let go on)
// The pop-up is still made as before (js/cardbattle.js cardBattleScreen, _cbEnHandHTML; the tests read it): the fan is made from it, and the pop-up is hidden under the fan, its place
// kept (a card let go over the bottom of the screen is let go "over the pop-up", as before). Sizes, angles and words are the agent's. ?fan=off: the pop-up as it was.
const CARD_FAN = {
    w: 225, h: 315,        // a card's face, as the CARDS screen draws it (js/cardsui.js _cdSlab, game.html .cd-art)
    scale: 0.30,           // its height in the fan: this share of the screen's height (0.74 of its face on a 768-point iPad), kept between min and max
    min: 0.6, max: 0.9,
    up: 1.24,              // the card touched: this much bigger than the fan's, straight, risen
    raise: 70,             // its foot this far above the screen's bottom (points)
    span: 106,             // the step between two cards' middles at most (points; closer when the hand is long)
    tilt: 5,               // degrees a card turns for each place from the middle (less as the step narrows)
    drop: 6,               // how much lower each card sits, by its place from the middle squared (points)
    sink: 2,               // the middle card's foot this far below the screen's bottom (points): its name and words in sight
    gap: 0.6,              // the room between the hand and the shown one's own cards, in steps
    left: 262, right: 30,  // the room the fan leaves at the left (the squad's chips) and the right (points)
    tap: 8                 // a touch that moves less than this (points) is a tap: the card rises and stays up
};
function cardFanOn() { return typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && !(typeof location !== "undefined" && /[?&]fan=off(&|$)/.test(location.search || "")); }
let _cf = null;   // { el, key, up }: the fan's layer (#cbFan, in the battle screen), what it was made from, the card risen
// the one who plays a card of the fan: the one shown (js/cardbattle.js _cbDragStart asks it, for a card in no column)
function cardFanUnit(card) { return card && card.closest && card.closest("#cbFan") && typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF || null : null; }
// the card drawn for a card of the hand: its energy card or its tactic card (BLOCK is one); none for SHUFFLE (nobody's card): it keeps its battle look
function _cfCardOf(kind, id) {
    if (kind === "energy") return typeof energyCardOf === "function" ? energyCardOf(id) : null;
    const t = kind === "block" ? "block" : kind === "chance" ? id : null; return t && typeof tacticCardOf === "function" ? tacticCardOf(t) : null;
}
// a chip's own: the follower its data-i names, the cube for data-you
function _cfChipUnit(ch) { if (ch.hasAttribute("data-you")) return typeof player !== "undefined" ? player : null; const sq = typeof _cb !== "undefined" && _cb.squad ? _cb.squad : []; return sq[+ch.getAttribute("data-i")] || null; }
function _cfChipWords(ch, f) {
    if (!f) return "";
    if (ch.hasAttribute("data-you") && typeof cubeOptionsOn === "function" && cubeOptionsOn()) return "POWER " + cubePower() + "/" + CUBE_POWER + " · " + (cubeIsOpen() ? "YOUR OPTIONS · TAP FOR THE HAND" : "TAP FOR YOUR OPTIONS");   // (THE CUBE'S OPTIONS: its bar is its power, js/cubeoptions.js)
    if (ch.hasAttribute("data-you")) { const mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3, hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)); return hp + "/" + mx + " · YOUR HAND"; }
    const n = typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).length : 0;
    return "LV " + (f.level || 1) + " · " + (typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.max(0, Math.round(f.health || 0))) + "/" + Math.round(f.maxHealth || 0) + " · " + (n ? n + " ENERGY" : "NO ENERGY");
}
function _cfChipCol(ch, f) {
    if (ch.hasAttribute("data-you")) return typeof classColour === "function" && typeof playerClassKey !== "undefined" ? classColour(playerClassKey) : "#ffe733";
    return f && f.element && typeof energyColor === "function" ? energyColor(f.element) : "#19e6c1";
}
// THE SQUAD'S PLATES (the owner, 2026-12-05, then "write the full creatures name there instead and then have an icon for brawler, mage, and technician and the spacing between [...] the roster cards should be smaller": "make that a little cooler with actual pictures of the creatures and actual health bars. And when an energy shows up there, it should show up in
// the middle of the border, and it should like flicker around a circle"; of three drafts, "1 but energy icons too": the HEX PLATE, its energy on the top edge toward the right). Each chip: the
// creature's picture in a hexagon standing out of the plate's left end (the Command Center's thumbnail, js/commandcenter.js _ccThumb; the cube's own, _cbYouThumb), its name and level, its health
// as a segmented bar (green, yellow under 60%, red under 30%) with its numbers, and each energy on it an orb of its element's colour with the element's icon (js/icons.js), a ring spinning round it.
// The old words stay in the chip, out of sight, for a screen reader and the tests. The look, the segments and the colours' steps are the agent's.
const CF_PLATE = { segs: 12, mid: 0.6, low: 0.3, thumb: 96, youRow: 0, youFit: 0.86 };   // (youRow: the cube's facing in its sheet, js/hdsprites.js hdRow: 0 turned to the side)
const _cfThumbs = new Map();   // a unit's picture, drawn once (its key: the unit's id, form and element), the same canvas moved into each new plate
function _cfThumb(f, you, col) {
    const key = you ? "you|" + col : (f.uid || f.id || "") + "|" + (f.evolved || "") + "|" + (f.element || ""); let cv = _cfThumbs.get(key);
    if (!cv) { cv = document.createElement("canvas"); cv.width = cv.height = CF_PLATE.thumb; const draw = () => { try { if (you) { if (!_cfYouModel(cv)) _cbYouThumb(cv, col); } else if (typeof _ccThumb === "function") _ccThumb(cv, f); } catch (e) {} }; draw();
        if (you && !_cfYouModel(null)) { let n = 0; const again = () => { if (_cfYouModel(null)) draw(); else if (++n < 40) setTimeout(again, 300); }; setTimeout(again, 300); }   // (its sheet still loading)
        const d = !you && f.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[f.evolved] : null;
        if (d && typeof _evoImg === "function" && !_evoImg(d)) { let n = 0; const again = () => { if (_evoImg(d)) draw(); else if (++n < 40) setTimeout(again, 300); }; setTimeout(again, 300); }   // (its sheet still loading: drawn again when it has come)
        _cfThumbs.set(key, cv); if (_cfThumbs.size > 40) _cfThumbs.delete(_cfThumbs.keys().next().value); }
    return cv;
}
// YOU's picture: the cube turned to the side (the owner, 2026-12-05: "a turn to the side, a 3D image of him"), a still frame of its sheet baked from its 3D model (js/hdsprites.js; its class
// gear's sheet when it has one, as drawHdPlayer chooses). `cv` null: only whether the sheet is ready
function _cfYouModel(cv) {
    if (typeof _hdImg !== "function" || typeof HD_BOX === "undefined") return false;
    const gear = typeof playerGearSheet === "function" ? playerGearSheet(false) : null; let key = gear && HD_BOX[gear.key] ? gear.key : null, img = key ? _hdImg(key) : null;
    if (!img) { key = "player"; img = _hdImg(key); } if (!img) return false; if (!cv) return true;
    const g = cv.getContext && cv.getContext("2d"); if (!g) return false; const B = HD_BOX[key], W = cv.width, H = cv.height, k = Math.min(W / B.cw, H / B.ch) * CF_PLATE.youFit;
    g.clearRect(0, 0, W, H); g.drawImage(img, 0, CF_PLATE.youRow * B.ch, B.cw, B.ch, (W - B.cw * k) / 2, (H - B.ch * k) / 2 + H * 0.04, B.cw * k, B.ch * k); return true;
}
function _cfPlate(c, ch, f) {
    const you = ch.hasAttribute("data-you"), name = c.textContent, words = _cfChipWords(ch, f), col = _cfChipCol(ch, f); c.textContent = "";
    let hp = 0, mx = 1, lv = "";
    if (you && typeof cubeOptionsOn === "function" && cubeOptionsOn()) { mx = CUBE_POWER; hp = cubePower(); }   // (THE CUBE'S OPTIONS: nothing hurts the cube; its bar is its three power points)
    else if (you) { mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3; hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)); }
    else if (f) { hp = typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.max(0, Math.round(f.health || 0)); mx = Math.max(1, Math.round(f.maxHealth || 1)); lv = "LV " + (f.level || 1); }
    const segs = you ? mx : CF_PLATE.segs, k = Math.max(0, Math.min(1, hp / mx)), on = you ? hp : hp > 0 ? Math.max(1, Math.round(k * segs)) : 0, tone = you ? " you" : k > CF_PLATE.mid ? "" : k > CF_PLATE.low ? " mid" : " low";   // (YOU: one yellow block a point, the owner: "it should only have 3 yellow bars for him")
    const en = !you && f && typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f) : [];
    const role = !you && f && f.isFollower && !f.isClone ? (f.role === "sniper" || f.role === "camper" ? f.role : "brawler") : null;
    let h = '<i class="cf-pl"></i><i class="cf-hex"><i class="cf-pic"></i></i><span class="cf-w">' + (role ? '<i class="cf-role" title="' + _cfEsc(typeof roleLabel === "function" ? roleLabel(role) : role) + '"></i>' : "") + '<b class="cf-nm">' + _cfEsc(name) + '</b>' + (lv ? '<i class="cf-lv">' + lv + '</i>' : "") + '<i class="cf-bar' + tone + '">';
    for (let i = 0; i < segs; i++) h += i < on ? '<b class="on"></b>' : '<b></b>';
    h += '</i><i class="cf-hp">' + hp + ' / ' + mx + '</i></span><small class="cf-words">' + _cfEsc(words) + '</small>';
    en.forEach((el, i) => { const ec = typeof energyColor === "function" ? energyColor(el) : "#cfd8e3", ic = typeof ELEMENT_ICON !== "undefined" && typeof iconSVG === "function" ? iconSVG(ELEMENT_ICON[el] || el, "#ffffff", 14) : "";
        h += '<i class="cf-orb" style="--e:' + ec + ';--n:' + i + '">' + ic + '</i>'; });
    c.innerHTML = h;
    const pic = c.querySelector(".cf-pic"); if (pic) pic.appendChild(_cfThumb(f || {}, you, col));
    const ri = role ? c.querySelector(".cf-role") : null; if (ri) ri.appendChild(_cfRoleIcon(role));
}
// a role's emblem (js/draw.js _drawRoleEmblem: BRAWLER crossed blades, MAGE a spark, TECHNICIAN a gear), drawn once a role, copied into each plate
const _cfRoles = new Map();
function _cfRoleIcon(role) {
    let src = _cfRoles.get(role); if (!src) { src = document.createElement("canvas"); src.width = src.height = 40; const g = src.getContext && src.getContext("2d"); if (g && typeof _drawRoleEmblem === "function") { g.scale(4, 4); try { _drawRoleEmblem(g, role, "#ffffff"); } catch (e) {} } _cfRoles.set(role, src); }
    const cv = document.createElement("canvas"); cv.width = cv.height = 40; const g = cv.getContext && cv.getContext("2d"); if (g) g.drawImage(src, 0, 0); return cv;
}
function _cfEsc(t) { return String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]); }
// called by cardBattleScreen each frame with the pop-up's column as made (its chips and the one shown) and whether it is away (not your round): the fan follows it
function cardFanSync(E, html, away) {
    if (!E || !E.scr || typeof document === "undefined" || !document.createElement) return;
    const on = cardFanOn(); if (E.scr.classList) E.scr.classList.toggle("cf-on", on);
    if (!on) { if (_cf && _cf.el && _cf.el.remove) _cf.el.remove(); _cf = null; return; }
    if (!_cf) _cf = { el: null, key: "", up: null };
    if (!_cf.el || !_cf.el.isConnected) { const el = document.createElement("div"); el.id = "cbFan"; el.addEventListener("pointerdown", _cfDown); el.addEventListener("click", _cfClick); E.scr.appendChild(el); _cf.el = el; _cf.key = ""; }
    if (_cf.el.classList) _cf.el.classList.toggle("away", !!away);
    const sq = (typeof _cb !== "undefined" && _cb.squad) || [], live = sq.map(f => f ? (typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.round(f.health || 0)) + ":" + (typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).length : 0) : "").join(",");
    const key = html + "|" + live + "|" + (typeof innerWidth === "number" ? innerWidth + "x" + innerHeight : "") + "|" + (typeof cubeIsOpen === "function" && cubeIsOpen() ? "open" : "") + (typeof cubePower === "function" ? cubePower() : "");
    if (_cf.key === key) return; _cf.key = key; _cfBuild(html);
}
function _cfBuild(html) {
    const el = _cf.el, t = document.createElement("template"); t.innerHTML = html || ""; const C = t.content; if (!C || typeof C.querySelectorAll !== "function") return;   // (no page to draw on: a test's stand-in document)
    el.textContent = "";
    // THE SQUAD, stacked at the left: the pop-up's chips (their state, their data-i), each with its words
    const sq = document.createElement("div"); sq.className = "cf-squad";
    const deck = [...C.querySelectorAll(".cb-enh .cb-left")].map(e => (String(e.textContent).match(/^\d+/) || ["0"])[0]);
    if (deck.length) { const d = document.createElement("i"); d.className = "cf-deck"; d.textContent = "IN THE DECK · ENERGY " + deck[0] + (deck.length > 1 ? " · TACTICS " + deck[1] : ""); sq.appendChild(d); }
    for (const ch of C.querySelectorAll(".cb-chip")) {
        const f = _cfChipUnit(ch), c = ch.cloneNode(true); c.classList.add("cf-chip"); c.style.setProperty("--k", _cfChipCol(ch, f));
        _cfPlate(c, ch, f); sq.appendChild(c);
    }
    el.appendChild(sq);
    // THE CARDS: the hand's (its energy cards, then its tactic cards), then the shown one's own. Each keeps the pop-up card's class, data and colour, so it is lifted and played as that is
    let i = 0;
    // THE CUBE'S FOUR (the owner, 2026-12-05: "Tap the cube's head", "The four replace the hand"): on your own column the four options show only once YOU's plate is tapped, and then in place of the hand
    const youShown = typeof player !== "undefined" && typeof _cbEls !== "undefined" && _cbEls && _cbEls.popF === player && typeof cubeOptionsOn === "function" && cubeOptionsOn(), open = youShown && cubeIsOpen();
    if (!open) for (const s of C.querySelectorAll(".cb-enh .cb-card")) {
        const o = _cfCardOf(s.dataset.kind, s.dataset.id), d = s.cloneNode(!o); d.classList.add("cf-card", "cf-hand"); d._cfKey = "h|" + s.dataset.kind + "|" + (s.dataset.id || "") + "|" + i++;
        if (o && typeof _cdSlab === "function") d.appendChild(_cdSlab(o)); else d.classList.add("cf-plain");
        const st = s.querySelector("small"); if (st && o) { const r = document.createElement("i"); r.className = "cf-st"; r.textContent = st.textContent; d.appendChild(r); }
        el.appendChild(d);
    }
    for (const s of C.querySelectorAll(".cb-card")) { if (s.closest(".cb-enh")) continue; if (youShown && !open && s.dataset.kind === "option") continue; if (s.dataset.kind === "walk") continue;   /* (no MOVE card: the plate is dragged, cardBattleDragUnit; the owner: "Remove the card") */ const d = s.cloneNode(true); d.classList.add("cf-card", "cf-own"); d._cfKey = "o|" + s.dataset.kind + "|" + (s.dataset.id || "") + "|" + i++; el.appendChild(d); }
    if (_cf.up && ![...el.children].some(c => c._cfKey === _cf.up)) _cf.up = null;
    _cfLayout();
}
// each card's place: fanned along the bottom, the middle one highest, each turned a little from the middle; the one touched straight, bigger and risen
function _cfLayout() {
    const el = _cf && _cf.el; if (!el) return; const cs = [...el.children].filter(c => c.classList && c.classList.contains("cf-card")), n = cs.length; if (!n) return;
    const F = CARD_FAN, W = typeof innerWidth === "number" ? innerWidth : 1024, H = typeof innerHeight === "number" ? innerHeight : 768;
    const sc = Math.max(F.min, Math.min(F.max, H * F.scale / F.h)), cw = F.w * sc, x0 = F.left, x1 = W - F.right, avail = Math.max(cw, x1 - x0);
    const own = cs.findIndex(c => c.classList.contains("cf-own")), pos = cs.map((c, i) => i + (own > 0 && i >= own ? F.gap : 0)), last = pos[n - 1];   // (the shown one's own cards a little apart from the hand)
    const span = last > 0 ? Math.min(F.span, (avail - cw) / last) : 0, k = span / F.span, cx = (x0 + x1) / 2;
    cs.forEach((c, i) => {
        const t = pos[i] - last / 2, up = !!_cf.up && c._cfKey === _cf.up, s = up ? sc * F.up : sc;
        const foot = up ? H - F.raise : H + F.sink + t * t * F.drop * k * k, rot = up ? 0 : t * F.tilt * k;
        c.style.transform = "translate(" + Math.round(cx + t * span - F.w / 2) + "px," + Math.round(foot - F.h) + "px) rotate(" + rot.toFixed(2) + "deg) scale(" + s.toFixed(3) + ")";
        c.style.zIndex = String(up ? 60 : 10 + i); if (c.classList) c.classList.toggle("cf-up", up);
    });
}
// a card touched: it rises (or, risen, comes down); then it is lifted as the pop-up's are. Let go within a few points of where it was touched, it was a tap: nothing is played
function _cfDown(ev) {
    { const ch = ev.target && ev.target.closest ? ev.target.closest(".cf-chip[data-i]") : null;   // (DRAG THE ROSTER PLATE TO MOVE, js/cardbattle.js cardBattleDragUnit: pressed and moved, it is lifted; a tap stays a tap, _cfClick)
      if (ch && _cf && typeof cardBattleDragUnit === "function") { const f = _cfChipUnit(ch), x = ev.clientX, y = ev.clientY, pid = ev.pointerId;
        const mv = e => { if (pid !== undefined && e.pointerId !== pid) return; if (Math.hypot(e.clientX - x, e.clientY - y) < CARD_FAN.tap) return; off(); if (cardBattleDragUnit(e, f, ch)) { _cf.dragged = true; } };
        const off = () => { window.removeEventListener("pointermove", mv, true); window.removeEventListener("pointerup", off, true); window.removeEventListener("pointercancel", off, true); };
        if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("pointermove", mv, true); window.addEventListener("pointerup", off, true); window.addEventListener("pointercancel", off, true); }
        return; } }
    const card = ev.target && ev.target.closest ? ev.target.closest(".cf-card") : null; if (!card || !_cf) return;
    const was = _cf.up === card._cfKey; _cf.up = was ? null : card._cfKey; _cfLayout();
    const x = ev.clientX, y = ev.clientY, pid = ev.pointerId;
    const up = e => { if (pid !== undefined && e.pointerId !== pid) return; window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", up, true);
        if (Math.hypot(e.clientX - x, e.clientY - y) < CARD_FAN.tap) { if (typeof _cbDragCancel === "function") _cbDragCancel(); return; }   // (a tap: the card stays risen to be read)
        if (_cf) { _cf.up = null; _cfLayout(); } };
    if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true); }   // (before the drag's own: a tap is known first)
    if (typeof _cbDragStart === "function") _cbDragStart(ev);
}
// a chip tapped: that one's cards are shown (YOU: back to your hand), as the pop-up's chips do
function _cfClick(ev) {
    if (_cf && _cf.dragged) { _cf.dragged = false; return; }   // (the end of a plate's drag is no tap)
    const ch = ev.target && ev.target.closest ? ev.target.closest(".cf-chip") : null; if (!ch || typeof planOn !== "function" || !planOn() || typeof _cb === "undefined" || _cb.playing) return;
    if (ch.hasAttribute("data-you")) { if (typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && typeof player !== "undefined" && player) {
        const shown = typeof _cbEls !== "undefined" && _cbEls && _cbEls.popF === player;
        if (typeof cubeOpenSet === "function") cubeOpenSet(shown ? !cubeIsOpen() : false);   // (THE CUBE'S FOUR: YOU tapped while shown opens or shuts them; from a follower, back to your hand)
        _cb.popPick = player; if (_cf) _cf.key = ""; _cbRefresh(); } return; }
    const f = (_cb.squad || [])[+ch.getAttribute("data-i")]; if (f && _cbAlive(f) && !_cb.acted.has(f)) { if (typeof cubeOpenSet === "function") cubeOpenSet(false); _cb.popPick = f; _cbRefresh(); }
}
// THE AURAS (the owner, 2026-12-05: "Whenever a card is available to be used on a creature, that tile for the creature should light up with an aura, like a light aura"). In your round of the
// Instinct game, the hex of each creature a card in sight can be used on right now glows with a soft light on the floor. The cards in sight are the hand and the shown one's own (the fan, or with
// ?fan=off the pop-up's column). By the battle's own rules, so it cannot say other than letting go does:
//   ONE OF YOURS   an energy card: every follower that can take one (js/cardbattle.js cardBattleAttach); a tactic card or BLOCK of the hand: every follower that can play it (cardBattleCards' ready,
//                  and for a card on one enemy or an attack card, an enemy it can be used on from where it stands: _cbTcPlace's rules, A TARGET FIRST)
//   AN ENEMY       the shown follower's own attacks that would land on it (cardBattlePreview: HITS NOW, or CHARGES; not where it would only walk in), and a tactic card of the hand it can use on that
//                  enemy (not from your own column: rule 13a, a card from there goes onto one of yours)
//   A CARD PICKED UP (risen in the fan, or dragged) narrows the light to that card's creatures, a little brighter. Drawn first, under an Ultimate's field (cardUltDraw), the dragged card's lit squares
//   (js/cardshapes.js cardShapeDraw) and the gold square under the finger (_cbFoeTileDraw): called from cardBattleReticles. The look, the narrowing, leaving out the walk-in, and every number the agent's. ?aura=off: none.
const CARD_AURA = {
    col: "#5ff0ff", rim: "#c8fdff", dark: "rgba(4,36,56,0.45)",   // its light (a bright cyan, apart from the gold of the square under the finger), its rim, and a thin dark line under the rim (seen on the pale floor)
    fill: [0.07, 0.45], held: 1.35, // the hex's light from its middle (faint: the creature stands there) to its rim; with a card picked up, this much stronger
    glow: 0.3, glowW: 12,   // the soft light round the rim (a wide faint stroke, points)
    breathe: 0.12           // how far the light rises and falls (a slow pulse)
};
function cardAuraOn() { return typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && !(typeof location !== "undefined" && /[?&]aura=off(&|$)/.test(location.search || "")); }
const _ca = { key: "", list: [], heldOn: false, turn: null, tn: 0 };
// the card picked up: the one dragged (js/cardbattle.js _cbDrag), else the one risen in the fan; null for none
function _caHeld() {
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null; if (D && D.kind) return { kind: D.kind, id: D.id || null };
    if (_cf && _cf.up && _cf.el && _cf.el.children) { for (const c of _cf.el.children) if (c._cfKey === _cf.up && c.dataset) return { kind: c.dataset.kind, id: c.dataset.id || null }; }
    return null;
}
// the enemies a tactic card can be used on by f from where it stands (js/cardbattle.js _cbTcPlace's rules): one enemy (in its reach, within its range, poisoned for CONTAGION); an attack card's
// enemy its basic hit can strike (QUICK STEP: one it can walk to). Other cards: none (they need no enemy)
function _caTcFoes(f, C, live) {
    if (!C) return [];
    if (C.target) return live.filter(e => C.reach ? _cbCanHit(f, e, "basic", null) : C.range ? _cbHexDist(f, e) <= C.range : C.contagion ? e.toxicWeakened > 0 || e.poisoned > 0 : true);
    if (C.attack) return live.filter(e => _cbCanHit(f, e, "basic", null) || (!!C.step && !!_cb.lay && !!_cbWalkPath(f, e, "basic", null)));
    return [];
}
// the creatures to light: for the card picked up, else for every card in sight
function _caList(H) {
    const out = new Set(); if (typeof _cb === "undefined" || typeof _cbSquad !== "function") return [];
    const you = typeof player !== "undefined" ? player : null, shown = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF || null : null, fromYou = !shown || shown === you;
    const mine = _cbSquad().filter(g => g && g !== you && _cbConduitOk(g)), live = (_cb.foes || []).filter(_cbFoeOk), cards = new Map(), cardsOf = g => { if (!cards.has(g)) cards.set(g, cardBattleCards(g)); return cards.get(g); };
    const ok = P => !!P && (P.ok === "now" || P.ok === "later");
    const one = (kind, id) => {
        if (kind === "energy") { if (_cb.en && _cb.en.hand.indexOf(id) >= 0) for (const g of mine) out.add(g); return; }
        if (kind === "chance" || kind === "block") {
            const C = kind === "chance" && typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, need = !!C && (!!C.target || !!C.attack);
            for (const g of mine) { const c = cardsOf(g).find(x => x.hand && x.kind === kind && (kind !== "chance" || x.id === id)); if (c && c.ready && (!need || _caTcFoes(g, C, live).length)) out.add(g); }
            if (need && !fromYou && _cbAlive(shown)) { const c = cardsOf(shown).find(x => x.hand && x.kind === kind && x.id === id); if (c && c.ready) for (const e of _caTcFoes(shown, C, live)) out.add(e); }
            return; }
        if ((kind === "basic" || kind === "move" || kind === "ult") && !fromYou && _cbAlive(shown)) {
            const c = cardsOf(shown).find(x => !x.hand && x.kind === kind && (kind !== "move" || x.id === id)); if (!c || !c.ready) return;
            for (const e of live) { let P = null; try { P = cardBattlePreview(shown, kind, kind === "basic" ? null : id, e); } catch (err) { P = null; } if (ok(P)) out.add(e); }
        }
    };
    if (H) one(H.kind, H.id);
    else {
        if (_cb.en) for (const el of new Set(_cb.en.hand)) one("energy", el);
        if (_cb.tc && cardBattleDeckOn()) for (const id of new Set(_cb.tc.hand)) if (id !== "shuffle") one(id === "block" ? "block" : "chance", id === "block" ? null : id);
        if (!fromYou && _cbAlive(shown)) for (const c of cardsOf(shown)) if (!c.hand && (c.kind === "basic" || c.kind === "move" || c.kind === "ult")) one(c.kind, c.id || null);
    }
    return [...out];
}
// the creatures lit now (for the tests): in your round, with nothing being played out
function cardAuraList() { return _ca.list.slice(); }
function _caYourRound() { return typeof _cb !== "undefined" && typeof cardBattleActive === "function" && cardBattleActive() && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }
// what the rules read, as a few words: the rules are read again only when it changes (a reading costs a few milliseconds; this, a few microseconds a frame)
function _caKey(H) {
    if (_cb.turn !== _ca.turn) { _ca.turn = _cb.turn; _ca.tn++; }
    const E = _cb.en, sq = _cbSquad(), shown = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF : null, w = [H ? H.kind + "|" + (H.id || "") : "", _ca.tn, E ? E.hand.join() : "", _cb.tc ? _cb.tc.hand.join() : "",
        _cb.acted ? _cb.acted.size : 0, _cb.orders ? _cb.orders.length : 0, _cb.youActed ? 1 : 0, typeof player !== "undefined" && shown === player ? "Y" : sq.indexOf(shown)];
    for (const u of sq) { if (!u) continue; const q = _cbSq(u); w.push(cardHexKey(q[0], q[1]) + (u.health > 0 && !u.dead ? "" : "x") + (E && E.on && E.on.get(u) ? E.on.get(u).length : 0)); }
    for (const a of (_cb.foes || [])) { if (!a) continue; const q = _cbSq(a); w.push(cardHexKey(q[0], q[1]) + (_cbFoeOk(a) ? "" : "x") + (a.poisoned > 0 || a.toxicWeakened > 0 ? "p" : "")); }
    return w.join(";");
}
function cardAuraUpdate(force) {
    if (!cardAuraOn() || !_caYourRound()) { _ca.list = []; _ca.key = ""; _ca.heldOn = false; return _ca.list; }
    const H = _caHeld(), k = _caKey(H);
    if (force || k !== _ca.key) { _ca.key = k; _ca.heldOn = !!H; try { _ca.list = _caList(H); } catch (e) { _ca.list = []; } }
    return _ca.list;
}
function cardAuraDraw(V) {
    const L0 = cardAuraUpdate(false); if (!L0.length || !V || typeof V.screenNow !== "function" || typeof ctx === "undefined") return;
    const A = CARD_AURA, r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1;
    const br = (1 + A.breathe * Math.sin((typeof _cbF === "function" ? _cbF() : 0) * 0.08)) * (_ca.heldOn ? A.held : 1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    for (const u of L0) {
        if (!u || u.dead || !(u.health > 0) || (typeof V.has === "function" && !V.has(u) && !(typeof view3dDrawn2D === "function" && view3dDrawn2D(u)))) continue;
        const q = _cbSq(u), h = cardHex(q[0], q[1]), lift = cardBattleLift(h[0], h[1]), P = cardHexCorners(h[0], h[1], 0.05).map(c => V.screenNow(c[0], c[1], lift)), C = V.screenNow(h[0], h[1], lift);
        if (!P.every(c => Number.isFinite(c[0]) && Number.isFinite(c[1])) || !Number.isFinite(C[0])) continue;
        let R = 0; for (const c of P) R = Math.max(R, Math.hypot(c[0] - C[0], c[1] - C[1]));
        const path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };
        const g = ctx.createRadialGradient(C[0], C[1], 0, C[0], C[1], R || 1); g.addColorStop(0, "rgba(95,240,255," + Math.min(1, A.fill[0] * br).toFixed(3) + ")"); g.addColorStop(1, "rgba(95,240,255," + Math.min(1, A.fill[1] * br).toFixed(3) + ")");
        path(); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fill();   // (the light pooled in the hex, strongest at its rim)
        ctx.globalAlpha = Math.min(1, A.glow * br); ctx.strokeStyle = A.col; ctx.lineWidth = A.glowW * k; ctx.stroke();   // (the soft light round it)
        ctx.globalAlpha = 1; ctx.strokeStyle = A.dark; ctx.lineWidth = 4 * k; ctx.stroke(); ctx.strokeStyle = A.rim; ctx.lineWidth = 2 * k; ctx.stroke();   // (its rim)
    }
    ctx.restore();
}
