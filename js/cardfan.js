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
    left: 240, right: 30,  // the room the fan leaves at the left (the squad's chips) and the right (points)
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
    if (ch.hasAttribute("data-you")) { const mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3, hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)); return hp + "/" + mx + " · YOUR HAND"; }
    const n = typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).length : 0;
    return "LV " + (f.level || 1) + " · " + (typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.max(0, Math.round(f.health || 0))) + "/" + Math.round(f.maxHealth || 0) + " · " + (n ? n + " ENERGY" : "NO ENERGY");
}
function _cfChipCol(ch, f) {
    if (ch.hasAttribute("data-you")) return typeof classColour === "function" && typeof playerClassKey !== "undefined" ? classColour(playerClassKey) : "#ffe733";
    return f && f.element && typeof energyColor === "function" ? energyColor(f.element) : "#19e6c1";
}
// called by cardBattleScreen each frame with the pop-up's column as made (its chips and the one shown) and whether it is away (not your round): the fan follows it
function cardFanSync(E, html, away) {
    if (!E || !E.scr || typeof document === "undefined" || !document.createElement) return;
    const on = cardFanOn(); if (E.scr.classList) E.scr.classList.toggle("cf-on", on);
    if (!on) { if (_cf && _cf.el && _cf.el.remove) _cf.el.remove(); _cf = null; return; }
    if (!_cf) _cf = { el: null, key: "", up: null };
    if (!_cf.el || !_cf.el.isConnected) { const el = document.createElement("div"); el.id = "cbFan"; el.addEventListener("pointerdown", _cfDown); el.addEventListener("click", _cfClick); E.scr.appendChild(el); _cf.el = el; _cf.key = ""; }
    if (_cf.el.classList) _cf.el.classList.toggle("away", !!away);
    const sq = (typeof _cb !== "undefined" && _cb.squad) || [], live = sq.map(f => f ? (typeof _cbHpShown === "function" ? _cbHpShown(f.health) : Math.round(f.health || 0)) + ":" + (typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(f).length : 0) : "").join(",");
    const key = html + "|" + live + "|" + (typeof innerWidth === "number" ? innerWidth + "x" + innerHeight : "");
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
        const w = document.createElement("small"); w.textContent = _cfChipWords(ch, f); c.appendChild(w); sq.appendChild(c);
    }
    el.appendChild(sq);
    // THE CARDS: the hand's (its energy cards, then its tactic cards), then the shown one's own. Each keeps the pop-up card's class, data and colour, so it is lifted and played as that is
    let i = 0;
    for (const s of C.querySelectorAll(".cb-enh .cb-card")) {
        const o = _cfCardOf(s.dataset.kind, s.dataset.id), d = s.cloneNode(!o); d.classList.add("cf-card", "cf-hand"); d._cfKey = "h|" + s.dataset.kind + "|" + (s.dataset.id || "") + "|" + i++;
        if (o && typeof _cdSlab === "function") d.appendChild(_cdSlab(o)); else d.classList.add("cf-plain");
        const st = s.querySelector("small"); if (st && o) { const r = document.createElement("i"); r.className = "cf-st"; r.textContent = st.textContent; d.appendChild(r); }
        el.appendChild(d);
    }
    for (const s of C.querySelectorAll(".cb-card")) { if (s.closest(".cb-enh")) continue; const d = s.cloneNode(true); d.classList.add("cf-card", "cf-own"); d._cfKey = "o|" + s.dataset.kind + "|" + (s.dataset.id || "") + "|" + i++; el.appendChild(d); }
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
    const ch = ev.target && ev.target.closest ? ev.target.closest(".cf-chip") : null; if (!ch || typeof planOn !== "function" || !planOn() || typeof _cb === "undefined" || _cb.playing) return;
    if (ch.hasAttribute("data-you")) { if (typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && typeof player !== "undefined" && player) { _cb.popPick = player; _cbRefresh(); } return; }
    const f = (_cb.squad || [])[+ch.getAttribute("data-i")]; if (f && _cbAlive(f) && !_cb.acted.has(f)) { _cb.popPick = f; _cbRefresh(); }
}
