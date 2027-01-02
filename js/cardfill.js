// ── A CARD THAT GROWS FILLS UP ── (the owner, 2027-01-01, of three drafts: "A: picture fills (Recommended)", "Slime, stone, water or ice rises round the product as the battle goes on, with a tab that says +40% NOW."; docs/CARD-WORDS.md §4c)
// A STACKER (js/decks.js TACTIC_STACKERS: a card whose bonus is so much for each of something) in your hand on the uniform battle screen: its picture fills with its element's own stuff (img/cardfill/, baked by
// design/cards/fills/bake.py) as high as its bonus is now, some behind its product and some before it, and a tab says the bonus. A LOOK ONLY: it asks the same count as the card's own note (js/cardinfo.js _ciStackNow) and
// changes nothing. NEWPEAK's cards are flat, so its stuff is too. A card that counts something of the creature it is played on (BITTER END, BATTERING RAM) fills once one is picked; ON A ROLL starts to count when it is played, so it never does here.
// The stuff each is filled with, its heights and the tab's words: THE AGENT'S, PROVISIONAL.
const CARD_FILL = {
    stuff: { rock: "rocks", blossom: "bloom" }, none: { for_the_fallen: "rocks" }, plain: "chips",   // (an element's own stuff by its name but these; no element: energy chips, FOR THE FALLEN stones)
    low: 0.08, front: 0.42, every: 6,   // (low: how high the least of it stands, of the whole; front: how high what is before the product stands, of the rest; every: frames between two looks)
    // where a card's picture is, by its type's layout, in card px (225 by 315): its foot, how high full is, its outline, the tab's place. A company's own first
    win: {
        modify: { foot: 287, high: 93, x: [5, 220], tab: [10, 200] },
        "modify:grudge": { foot: 287, high: 93, x: [6, 219], tab: [11, 206] }, "modify:elsewhere": { foot: 287, high: 93, x: [13, 219], tab: [17, 200] }, "modify:newpeak": { foot: 288, high: 92, x: [6, 219], tab: [11, 200] },
        action: { foot: 162, high: 92, x: [5, 220], tab: [10, 126] },
        "action:honeybane": { foot: 163, high: 94, x: [4, 221], tab: [10, 126] }, "action:morewatt": { foot: 161, high: 86, cut: [5, 105, 40, 94, 52, 52, 220, 50, 220, 145.5, 5, 161], tab: [10, 120] },
        "action:grudge": { foot: 152, high: 88, cut: [6, 40, 219, 40, 219, 125, 213, 132, 213, 152, 13, 152, 13, 132, 6, 125], tab: [13, 116] },
        team: { foot: 135, high: 72, cut: [13, 82, 42, 66, 71, 82, 75, 71, 112, 50, 149, 71, 154, 82, 182, 66, 211, 82, 211, 115, 182, 132, 154, 115, 149, 113, 112, 134, 75, 113, 71, 115, 42, 132, 13, 115], tab: [61, 110] },
    },
};
const _fl = { at: -1, was: {}, warm: {} };
function cardFillSrc(n) { const v = typeof IMG_CARDFILL !== "undefined" ? IMG_CARDFILL[n] : null; return "img/cardfill/" + n + ".webp?v=" + (v || (typeof BUILD_VERSION !== "undefined" ? BUILD_VERSION : "")); }
function cardFillStuff(id) { const el = tacticDef(id).el; return el ? CARD_FILL.stuff[el] || el : CARD_FILL.none[id] || CARD_FILL.plain; }
function cardFillWin(id) { const W = CARD_FILL.win, t = tacticType(id), m = typeof cardMakerOf === "function" ? cardMakerOf(id) : null; return W[t + ":" + m] || W[t] || null; }
// what this card's bonus is now: { now, v: how full, 0 to 1, say: the tab's words }, or null for a card that does not grow, or whose count is not known
function cardFillOf(id) {
    if (typeof tacticStacker !== "function" || !tacticStacker(id)) return null; const S = tacticStack(id, typeof cardWay === "function" ? cardWay(id) : ""), n = S ? _ciStackNow(id) : -1; if (!S || !(n >= 0) || !S.steps.length) return null;
    const b = S.most ? Math.min(S.most, n * S.add) : n * S.add, full = S.most || S.steps[S.steps.length - 1][1]; return { now: n, v: Math.max(0, Math.min(1, b / full)), say: S.heal ? "HEALS " + b + "%" : "+" + b + (S.energy ? " ENERGY" : S.turns ? (b === 1 ? " TURN" : " TURNS") : "%") };
}
// the flat stuff, NEWPEAK's: two waves of one color, no light on them
function _flFlat(c, front) { return "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 126" preserveAspectRatio="none"><path d="M0 14C22 4 43 4 65 14S108 24 130 14 173 4 195 14 238 24 260 14V126H0z" fill="' + (front ? c[1] : c[0]) + '"/></svg>') + "\")"; }
function cardFillPut(d, id, F) {   // the card's element, filled to F; made anew only when it was drawn anew
    const c = d.querySelector(".fc-card"), art = c && c.querySelector(".fc-art"), W = art && cardFillWin(id); if (!W) return false; const flat = typeof cardMakerOf === "function" && cardMakerOf(id) === "newpeak", el = tacticDef(id).el, col = el && EL_SEEN.col[el] || "#ffe08a";
    let L = c.querySelectorAll(":scope > .fc-fill:not(.fc-peak)"), t = c.querySelector(":scope > .fc-now"); const h = k => { const up = W.high * (CARD_FILL.low + (1 - CARD_FILL.low) * F.v) * (k ? CARD_FILL.front : 1); return "translateY(" + (F.v > 0 ? W.high - up : W.high + 14).toFixed(1) + "px)" + (k ? " scaleX(-1)" : ""); };
    if (L.length !== 2) {   // (NEWPEAK's pyramid is printed in its frame: drawn again over what fills it)
        c.querySelectorAll(":scope > .fc-fill").forEach(e => e.remove()); if (t) t.remove(); const top = W.foot - W.high, X = W.x || [0, 225], poly = W.cut ? "polygon(" + W.cut.map((q, j) => j % 2 ? (q - top) + "px" : (j ? "," : "") + q + "px ").join("") + ")" : "", src = flat ? null : "url(" + cardFillSrc(cardFillStuff(id)) + ")", mk = k => { const e = document.createElement("div"), i = document.createElement("i"); e.className = "fc-fill" + (k ? " fr" : ""); e.style.cssText = "left:" + X[0] + "px;width:" + (X[1] - X[0]) + "px;top:" + top + "px;height:" + W.high + "px;";
            if (W.cut) e.style.clipPath = e.style.webkitClipPath = poly; i.style.backgroundImage = src || _flFlat(["#3fae2a", "#2c8a1c"], k); e.appendChild(i); return e; };
        const a = mk(0), b = mk(1); c.insertBefore(a, art); c.insertBefore(b, art.nextSibling); if (flat) { const y = document.createElement("div"); y.className = "fc-fill fc-peak"; y.innerHTML = cardMakerLogo("newpeak", "#fff"); c.insertBefore(y, b); } t = document.createElement("div"); t.className = "fc-now"; t.style.cssText = "left:" + W.tab[0] + "px;top:" + W.tab[1] + "px;--k:" + col; c.appendChild(t); L = [a, b];
        const w = _fl.was[id]; if (w !== undefined && w !== F.v) { const v = F.v; F.v = w; L.forEach((e, k) => { e.firstChild.style.transform = h(k); }); F.v = v; void c.offsetWidth; }   // (drawn anew since it last changed: it rises from where it stood)
    }
    L.forEach((e, k) => { e.firstChild.style.transform = h(k); }); const s = (el ? _esIcon(el, 19) : "") + "<b>" + F.say + "</b> <small>NOW</small>"; if (t._s !== s) { t.innerHTML = s; t._s = s; } _fl.was[id] = F.v; return true;
}
function cardFillOff(d) { d.querySelectorAll(".fc-fill, .fc-now").forEach(e => e.remove()); }
// each look: every growing card of your hand. Called each frame of a battle on the uniform screen (js/battleui.js uniSync)
function cardFillSync() {
    if (!_cf || !_cf.el || !_cf.el.querySelectorAll || !elSeenOn()) return; const fr = typeof _cbF === "function" ? _cbF() : 0; if (_fl.at >= 0 && fr >= _fl.at && fr - _fl.at < CARD_FILL.every) return; _fl.at = fr; if (_fl.cb !== _cb.fights) { _fl.cb = _cb.fights; _fl.was = {}; }
    for (const d of _cf.el.querySelectorAll('.cf-card.cf-hand[data-kind="chance"]')) { const id = d.dataset.id; if (!id || !tacticStacker(id)) continue; const F = cardFillOf(id), k = F ? F.say + "|" + F.v.toFixed(3) : ""; if (d._flK === k && (!k || d.querySelector(".fc-now"))) continue; d._flK = k; if (F) cardFillPut(d, id, F); else cardFillOff(d); }
}
