// NO REFUNDS, THE VENDING MACHINE THAT BUYS YOUR CARDS (docs/FACILITY-CIRCUIT.md §0, "NO REFUNDS"; the owner, interviewed 2026-12-28, then "NO REFUNDS: build him now"): the facility canteen's old vending machine in
// Southwest Storage of The Underground. He never moves; he is only ever the advert on his own screen.
//   THE OWNER'S RULES  he buys tactic cards only (TEAM cards, banned ones and ones in the deck you are using too), for shards; his price follows the card market, exaggerated: a hot card pays big, a cold one nearly
//                      nothing; a card sold is swallowed, gone for good; today's prices scroll along the bottom of his screen. He CHEERS when you sell, DRINKS when his price is high, is THIRSTY when it is low or you
//                      walk away. He sells RE-FRESH cans, a flavour an element, as many as you like, ◆70: four cards and two energy, any company's, the cards leaning to the flavour's element; no sure good card; a
//                      flavour not found yet is SOLD OUT. Shake a can as long as you dare (for show: a harder shake, a bigger burst), then pull the tab. He takes his own cans' cards back at a loss. He stands dead
//                      and dark till you walk past; then his light flickers on and he toasts you.
//   THE AGENT'S, PROVISIONAL (docs/OPEN-QUESTIONS.md): the price's sums (NOREFUNDS.price), that each copy he has swallowed halves what he pays for the next and he forgets one for every battle you finish (so no pack can be
//                      bought to be sold to him), DOUBLE EIGHT's cards never over the card shop's, half the shop's for a can's own card; how far a flavour leans; no banned card and none of DOUBLE EIGHT's in a can; a deck
//                      that loses a card is told to you first, never refused; when each mood shows; his words but the owner's; the sheet, the can's opening and every size, time and distance.
// Its pictures: img/norefunds/ (design/robots/render-norefunds.js), his machine design/props/models/norefunds.js, its light and screen in the world view3d/norefundsbody.js.
const NOREFUNDS = {
    machine: "sd_norefunds",
    price: { heat: 12, least: 1, most: 0.4 },   // a card's base value × the card shop's own share (EQUIP_MARKET.sell, js/cards.js) × (its rating / 1000)^heat, held between ◆1 and `most` of the base: the card shop's price for a card that has done nothing
    high: 1.5,                                              // his price over this many times the shop's is a high one (he drinks), under the shop's a low one (he is thirsty)
    can: { price: 70, cards: 4, energy: 2, odds: { unrefined: 60, refined: 30, precision: 10 }, lean: 0.5, back: 0.5 },   // (lean: how often a card is of the flavour's own element; back: what he pays for it again, of the shop's price)
    wake: 4.5, sleep: 6.5, thirst: 150,                     // he lights up this near (tiles), goes dark this far off, thirsty for this many frames as you leave
    arm: 4000                                               // a price's second tap, ms
};
const NR_CANS = [["fire", "BURNT ORANGE", "#ff5a1f"], ["electric", "BATTERY LICK", "#ffd91f"], ["ice", "BRAIN FREEZE", "#7fd4ff"], ["flux", "GRAPE, MAYBE", "#9a3dff"], ["core", "APPLE CORE", "#00bfa0"], ["toxic", "SOUR BELLY", "#6fe84a"],
    ["blossom", "HAY FEVER", "#ff7ab8"], ["water", "JUST WATER", "#2f8cff"], ["ground", "DIRT BEER", "#b98a50"], ["rock", "ROCK BOTTOM", "#e89a2c"], ["metal", "RUSTY CHERRY", "#8298bd"]];
const NR_MOODS = {   // his advert by mood: his slogan (two lines) and the machine's own flat words
    cheers: [["GOOD AS NEW!", "ALMOST!"], "THANK YOU."], drinking: [["REFRESHINGLY", "FAIR PRICES!"], "INSERT CARD."], thirsty: [["LEAVING?", "BUT I'M THIRSTY!"], "PLEASE COME AGAIN."], hello: [["QUENCH", "YOUR DECK!"], "INSERT CARD."]
};
let nrOpen = false, _nr = { ate: {}, can: {}, sold: 0, drunk: 0, film: false }, _nrv = null;

// ── HIS PRICE ──
function _nrShare() { return typeof EQUIP_MARKET !== "undefined" ? EQUIP_MARKET.sell : 0.1; }   // (what the shop pays a card's value by: his price moves with it)
function _nrShop(id) { return Math.round((typeof shopBaseValue === "function" ? shopBaseValue(deckKeyTactic(id)) : 0) * _nrShare()); }   // (what the card shop pays for one that has done nothing)
function norefundsCanCopies(id) { return Math.min(tacticOwned(id), _nr.can[id] | 0); }   // (how many of yours came out of his cans)
function norefundsPrice(id, plain) {   // for your next copy of it (plain: the ticker's, any copy but a can's)
    const N = NOREFUNDS.price, base = typeof shopBaseValue === "function" ? shopBaseValue(deckKeyTactic(id)) : 0; if (!(base > 0)) return 0;
    const heat = (typeof marketRating === "function" ? marketRating(deckKeyTactic(id)) : 1000) / 1000;
    let p = Math.min(base * N.most, base * _nrShare() * Math.pow(heat, N.heat)); if (typeof tacticD8 === "function" && tacticD8(id)) p = Math.min(p, base * _nrShare());
    p *= Math.pow(0.5, _nr.ate[id] | 0); if (!plain && norefundsCanCopies(id) > 0) p = Math.min(p, base * _nrShare() * NOREFUNDS.can.back);
    return Math.max(N.least, Math.round(p));
}
function norefundsArrow(id, p) { const s = _nrShop(id); p = p === undefined ? norefundsPrice(id) : p; return p > s ? 1 : p < s ? -1 : 0; }
function norefundsMood(id) { const p = norefundsPrice(id), s = _nrShop(id); return p >= s * NOREFUNDS.high ? "drinking" : p < s ? "thirsty" : "hello"; }
// ── SELLING HIM ONE ──
function norefundsCards() { return typeof tacticIds === "function" ? tacticIds().filter(id => tacticOwned(id) > 0 && norefundsPrice(id) > 0 && !!tacticCardOf(id)) : []; }
function norefundsSellWhyNot(id) {
    if (typeof tacticIs !== "function" || !tacticIs(id) || !tacticCardOf(id)) return "NO SUCH CARD";
    if (typeof equipDev !== "undefined" && equipDev === "all") return "NOT WITH ?cards=all";
    return tacticOwned(id) < 1 ? "YOU HAVE NONE" : null;
}
// the decks a sale takes it out of: those that hold as many as you own. Each { i, name, left (its cards after), short (too few for a battle) }
function norefundsDecks(id) {
    const key = deckKeyTactic(id), own = tacticOwned(id) - 1, out = []; if (typeof deckList !== "function") return out;
    deckList().forEach((d, i) => { const n = deckHas(d, key) - own; if (n > 0) { const left = deckCount(d) - n; out.push({ i, n, name: d.name, left, short: left < DECKS.least }); } }); return out;
}
function norefundsSell(id) {
    const why = norefundsSellWhyNot(id); if (why) return { ok: false, why }; const paid = norefundsPrice(id), high = norefundsMood(id), out = norefundsDecks(id), can = norefundsCanCopies(id) > 0;
    for (const d of out) for (let k = 0; k < d.n; k++) deckRemove(d.i, deckKeyTactic(id));
    tacticAdd(id, -1); shardCount += paid; _nr.ate[id] = (_nr.ate[id] | 0) + 1; if (can && !(--_nr.can[id] > 0)) delete _nr.can[id]; _nr.sold++;
    return { ok: true, paid, high, decks: out };
}
function norefundsBattleDone() { for (const id in _nr.ate) if (!(--_nr.ate[id] > 0)) delete _nr.ate[id]; }   // (js/cardbattle.js: a battle finished, he forgets a copy of each)

// ── THE CANS ──
function norefundsFlavour(el) { return NR_CANS.find(c => c[0] === el) || null; }
function norefundsCanOut(el) { return typeof energyPackPool !== "function" || energyPackPool().indexOf(el) < 0; }   // (SOLD OUT: its element's cards are not dealt to you yet)
function norefundsCanWhyNot(el) { if (!norefundsFlavour(el)) return "NO SUCH FLAVOUR"; if (norefundsCanOut(el)) return "SOLD OUT"; const n = NOREFUNDS.can.price - shardCount; return n > 0 ? "NEED ◆" + n + " MORE" : null; }
function norefundsCanRoll(el, rnd) {   // four different cards, their ids
    const C = NOREFUNDS.can, all = tacticIds().filter(id => tacticFound(id) && !tacticBanned(id) && !tacticD8(id) && !!tacticCardOf(id) && C.odds[tacticRarity(id)] > 0), out = [], pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
    while (out.length < C.cards) {
        const left = all.filter(id => out.indexOf(id) < 0), rs = Object.keys(C.odds).filter(r => left.some(id => tacticRarity(id) === r)); if (!rs.length) break;
        let x = rnd() * rs.reduce((n, r) => n + C.odds[r], 0), r = rs[rs.length - 1]; for (const q of rs) { if (x < C.odds[q]) { r = q; break; } x -= C.odds[q]; }
        const those = left.filter(id => tacticRarity(id) === r), own = those.filter(id => tacticDef(id).el === el); out.push(pick(rnd() < C.lean && own.length ? own : those));
    }
    return out;
}
function norefundsCanBuy(el, seed) {
    const why = norefundsCanWhyNot(el); if (why) return { ok: false, why }; const ids = norefundsCanRoll(el, Number.isFinite(seed) ? equipRng(seed) : Math.random); if (ids.length < NOREFUNDS.can.cards) return { ok: false, why: "JAMMED" };
    shardCount -= NOREFUNDS.can.price; for (const id of ids) { tacticAdd(id, 1); _nr.can[id] = (_nr.can[id] | 0) + 1; } energyAdd(el, NOREFUNDS.can.energy, ""); _nr.drunk++;
    return { ok: true, el, ids, energy: NOREFUNDS.can.energy };
}
// ── KEPT WITH THE SAVE (js/facilitysave.js) ──
function norefundsSave() { return { ate: Object.assign({}, _nr.ate), can: Object.assign({}, _nr.can), sold: _nr.sold, drunk: _nr.drunk, film: _nr.film }; }
function norefundsApply(d) {
    const known = new Set(typeof tacticIds === "function" ? tacticIds() : []), map = o => { const r = {}; if (o && typeof o === "object") for (const id in o) { const n = Math.min(99, Math.floor(Number(o[id]))); if (known.has(id) && n > 0) r[id] = n; } return r; }, n = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
    d = d && typeof d === "object" ? d : {}; _nr = { ate: map(d.ate), can: map(d.can), sold: n(d.sold), drunk: n(d.drunk), film: d.film === true }; _nrv = null; if (nrOpen) norefundsClose();
}

// ── TODAY'S PRICES, along the bottom of his screen: the cards that moved most, then yours, then others: [name, arrow, price] ──
function norefundsTicker(n) {
    const all = tacticIds().filter(id => tacticFound(id) && !!tacticCardOf(id)), far = id => typeof marketRating === "function" ? Math.abs(marketRating(deckKeyTactic(id)) - marketStart(deckKeyTactic(id))) : 0, turn = _nr.sold * 7 % Math.max(1, all.length);
    return all.slice(turn).concat(all.slice(0, turn)).map((id, i) => [id, far(id) * 1000 + (tacticOwned(id) > 0 ? 500 : 0) - i]).sort((a, b) => b[1] - a[1]).slice(0, n || 10).map(([id]) => { const p = norefundsPrice(id, true); return [tacticCardOf(id).name, norefundsArrow(id, p), p]; });
}
function nrSrc(n) { const v = typeof IMG_NOREFUNDS !== "undefined" ? IMG_NOREFUNDS[n] : null; return "img/norefunds/" + n + ".webp" + (v ? "?v=" + v : ""); }

// ── IN THE WORLD: dead and dark till you walk past; then the light flickers on and he toasts you (js/facilitytutorial.js ticks it; the 3D view draws it: view3d/norefundsbody.js) ──
function norefundsView() {   // { x, y, lit (0 to 1), mood } or null
    if (typeof _fp === "undefined" || !_fp || !_fp.F || typeof circuitOn !== "function" || !circuitOn()) return null;
    if (!_nrv || _nrv.F !== _fp.F) { const s = _fp.F.solids.find(q => q.id === NOREFUNDS.machine); _nrv = { F: _fp.F, on: false, at: 0, left: -1e9, lit: 0, mood: "hello", x: s ? (s.bb[0] + s.bb[2]) / 2 : 0, y: s ? (s.bb[1] + s.bb[3]) / 2 : 0, none: !s, id: "norefunds" }; }
    return _nrv.none ? null : _nrv;
}
function norefundsAwake() { return !!(_nrv && _nrv.on); }   // (his lights are on: you are near him; his song, js/music.js)
function _nrShout(V, text) { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: V.x + 1, y: V.y + 1, text, color: "#ffe14a", size: 17, life: 130, vy: -0.05 }); }
function norefundsTick() {
    const V = typeof player !== "undefined" && player ? norefundsView() : null; if (!V) return; const f = typeof frame !== "undefined" ? frame : 0, near = typeof facilityRoomIdAt !== "function" || /^sd_/.test(facilityRoomIdAt(player.x, player.y) || "") ? Math.hypot(player.x - V.x, player.y - V.y) : 1e9, busy = typeof _cb !== "undefined" && _cb.phase === "on";
    if (V.at > f) V.at = V.left = f - 1e6;   // (a new game sets the clock back)
    if (!V.on && near < NOREFUNDS.wake && !busy) { V.on = true; V.at = f; V.mood = "cheers"; V.said = false; }
    else if (V.on && (near > NOREFUNDS.sleep || busy)) { V.on = false; V.left = f; V.mood = "thirsty"; if (!busy) _nrShout(V, "LEAVING? BUT I'M THIRSTY!"); }
    const t = f - V.at; if (V.on && !V.said && t > 44) { V.said = true; _nrShout(V, "CHEERS!"); }
    if (V.on && t === 300 && V.mood === "cheers") V.mood = "hello";
    V.lit = V.on ? t < 44 ? [0, 0.7, 0, 0.2, 0.9, 0.1, 0, 0.8, 0.3, 1, 0.5][t >> 2] : 1 : f - V.left < NOREFUNDS.thirst ? (f - V.left > NOREFUNDS.thirst - 20 && (f >> 2) % 2 ? 0.2 : 0.8) : 0;
}

// ── THE SHEET: his machine, and your cards beside it ──
if (typeof STATION_KINDS !== "undefined") STATION_KINDS.no_refunds = { name: "NO REFUNDS", verb: "INSERT CARD", classes: null, use: () => norefundsOpen() ? { ok: true, msg: "", quiet: true } : { ok: false, why: "OUT OF ORDER" } };
let _nrs = null;   // the sheet while it is open: { root, mood, flat, sel (a card's id), can (a flavour), arm (what a second tap buys or sells, and till when), say, P (a can being opened) }
function _nrE(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; }
function _nrB(cls, text, fn) { const b = _nrE("button", cls, text); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); fn(b); }); return b; }
function norefundsOpen() {
    if (typeof document === "undefined" || !document.body) return false; if (nrOpen) return true; let root = document.getElementById("nrRoot");
    if (!root) { _nrStyle(); root = document.createElement("div"); root.id = "nrRoot"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "NO REFUNDS"); document.body.appendChild(root); }
    nrOpen = true; _nrs = { root, mood: "hello", sel: null, can: null, arm: null, say: "", P: null }; root.classList.add("open"); _nrBuild(); if (!_nr.film && typeof norefundsFilm === "function") norefundsFilm(); return true;   // (the first time: his commercial, js/norefundsfilm.js)
}
function norefundsClose() {
    if (typeof norefundsFilmEnd === "function") norefundsFilmEnd(true);
    if (_nrs && _nrs.P) _nrCanStop(); if (_nrs && _nrs.root) { _nrs.root.classList.remove("open"); _nrs.root.textContent = ""; } nrOpen = false; _nrs = null; const V = _nrv; if (V && V.on) V.mood = "hello";
}
try { if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", e => { if (!e || e.key !== "Escape" || !nrOpen) return; if (typeof norefundsFilmEnd === "function" && norefundsFilmEnd()) return; if (_nrLookOff()) return; if (_nrs.P) { if (_nrs.P.done) _nrCanDone(); } else norefundsClose(); }); } catch (e) { /* no page */ }

function _nrAdvert(cls) {   // his screen: the picture of his mood, his slogan, the machine's words, the ticker
    const s = _nrE("div", "nr-ad " + (cls || "")); for (const m of ["cheers", "drinking", "thirsty"]) { const i = _nrE("img", "nr-pic " + m); i.alt = ""; i.draggable = false; i.src = nrSrc(m); s.appendChild(i); }
    s.appendChild(_nrE("div", "nr-flat")); const w = _nrE("div", "nr-slogan"); w.appendChild(_nrE("b")); w.appendChild(_nrE("b")); s.appendChild(w); return s;
}
function _nrMood(m, slogan, flat) {
    const S = _nrs, ad = S && S.root.querySelector(".nr-ad"); if (!ad) return; const M = NR_MOODS[m], face = m === "hello" ? "cheers" : m, was = S.mood; S.mood = m; ad.setAttribute("data-mood", face); const L = slogan || M[0], b = ad.querySelectorAll(".nr-slogan b");
    b[0].textContent = L[0]; b[1].textContent = L[1]; ad.querySelector(".nr-flat").textContent = flat || M[1]; ad.setAttribute("aria-label", "RE-FRESH. " + L.join(" ")); if (was !== m && ad.animate) ad.animate([{ filter: "brightness(2.2)" }, { filter: "none" }], { duration: 260 });
}
function _nrTicker() {
    const t = _nrs.root.querySelector(".nr-tick"); if (!t) return; t.textContent = ""; const L = norefundsTicker(12);
    for (let k = 0; k < 2; k++) { const r = _nrE("span", "nr-run"); if (k) r.setAttribute("aria-hidden", "true"); for (const [n, a, p] of L) { const i = _nrE("span", "nr-q"); i.appendChild(_nrE("b", null, n)); i.appendChild(_nrE("i", a > 0 ? "up" : a < 0 ? "down" : "", a > 0 ? "▲" : a < 0 ? "▼" : "")); i.appendChild(_nrE("em", null, "◆" + p)); r.appendChild(i); } t.appendChild(r); }
}
function _nrBuild() {
    const S = _nrs, root = S.root; root.textContent = ""; const box = _nrE("div", "nr-box"), M = _nrE("div", "nr-machine"); M.appendChild(_nrE("div", "nr-sign", "RE-FRESH"));
    const scr = _nrE("div", "nr-screen"); for (const c of ["a", "b", "c", "d"]) scr.appendChild(_nrE("i", "nr-tape " + c)); const lcd = _nrE("div", "nr-lcd"); lcd.appendChild(_nrAdvert()); const tk = _nrE("div", "nr-tickbar"); tk.appendChild(_nrE("div", "nr-tick")); lcd.appendChild(tk); scr.appendChild(lcd); M.appendChild(scr);
    const keys = _nrE("div", "nr-keys"); for (const [el, name, col] of NR_CANS) { const out = norefundsCanOut(el), b = _nrB("nr-key" + (out ? " out" : ""), null, () => _nrPickCan(el)); b.style.setProperty("--f", col); b.setAttribute("data-el", el); b.setAttribute("aria-label", name + (out ? ", SOLD OUT" : ", ◆" + NOREFUNDS.can.price)); b.appendChild(_nrE("b", null, name)); b.appendChild(_nrE("span", null, out ? "SOLD OUT" : "◆" + NOREFUNDS.can.price)); keys.appendChild(b); }
    M.appendChild(keys); M.appendChild(_nrE("div", "nr-chute")); box.appendChild(M); box.appendChild(_nrE("div", "nr-side")); root.appendChild(box); _nrMood("hello"); _nrTicker(); _nrSide();
}
function _nrSay(t, bad) { const S = _nrs; if (!S) return; S.say = t; S.bad = !!bad; const e = S.root.querySelector(".nr-say"); if (e) { e.textContent = t; e.classList.toggle("bad", !!bad); if (typeof shardMarks === "function") shardMarks(e); } }
function _nrSide() {   // your cards and his prices; or the can whose button you pressed
    const S = _nrs, side = S.root.querySelector(".nr-side"), old = side.querySelector(".nr-grid"), top = old ? old.scrollTop : 0; side.textContent = ""; S.arm = null;
    const head = _nrE("div", "nr-head"); head.appendChild(_nrE("div", "nr-title", "NO REFUNDS")); if (typeof norefundsFilm === "function") head.appendChild(_nrB("nr-film-go", "SPONSORS", norefundsFilm)); const purse = _nrE("div", "nr-purse", "◆" + shardCount); purse.setAttribute("aria-label", shardCount + " SHARDS"); head.appendChild(purse); const x = _nrB("nr-x", "✕", () => { if (_nrs.mood !== "thirsty" && !_nrs.bye) { _nrs.bye = true; _nrMood("thirsty"); setTimeout(() => { if (_nrs === S) norefundsClose(); }, 420); } else norefundsClose(); }); x.setAttribute("aria-label", "CLOSE"); head.appendChild(x); side.appendChild(head);
    S.root.querySelectorAll(".nr-key").forEach(b => { b.classList.toggle("on", b.getAttribute("data-el") === S.can); });
    if (S.can) _nrCanPane(side); else _nrSellPane(side); const g = side.querySelector(".nr-grid"); if (g) g.scrollTop = top; if (typeof shardMarks === "function") { shardMarks(side); S.root.querySelectorAll(".nr-key").forEach(shardMarks); }
}
function _nrSellPane(side) {
    const S = _nrs, ids = norefundsCards().map(id => [id, norefundsPrice(id)]).sort((a, b) => b[1] - a[1] || (tacticCardOf(a[0]).name < tacticCardOf(b[0]).name ? -1 : 1)); if (S.sel && !ids.some(q => q[0] === S.sel)) S.sel = null;
    side.appendChild(_nrE("div", "nr-sub", ids.length ? "YOUR CARDS, BEST PRICE FIRST" : "YOU HAVE NO TACTIC CARDS")); const grid = _nrE("div", "nr-grid");
    for (const [id, p] of ids) { const c = tacticCardOf(id), n = tacticOwned(id), a = norefundsArrow(id, p), b = _nrB("nr-card" + (S.sel === id ? " on" : ""), null, () => { S.sel = S.sel === id ? null : id; S.say = ""; _nrMood(S.sel ? norefundsMood(id) : "hello", S.sel ? _nrWords(id) : null); _nrSide(); });
        b.setAttribute("data-id", id); b.setAttribute("aria-label", c.name + ", ◆" + p + (n > 1 ? ", YOU HAVE " + n : "")); const f = _cdCard(c, ""); f.classList.add("nr-face"); b.appendChild(f); b.appendChild(_nrE("span", "nr-p" + (a > 0 ? " up" : a < 0 ? " down" : ""), "◆" + p + (a > 0 ? " ▲" : a < 0 ? " ▼" : ""))); if (n > 1) b.appendChild(_nrE("span", "nr-n", "×" + n)); grid.appendChild(b); }
    side.appendChild(grid); const bar = _nrE("div", "nr-bar"); side.appendChild(bar);
    if (!S.sel) { const w = _nrE("div", "nr-say" + (S.bad ? " bad" : ""), S.say || (ids.length ? "PICK A CARD TO SELL, OR A CAN TO BUY" : "PICK A CAN TO BUY")); bar.appendChild(w); return; }
    const id = S.sel, c = tacticCardOf(id), p = norefundsPrice(id), n = tacticOwned(id), D = norefundsDecks(id), why = norefundsSellWhyNot(id), info = _nrE("div", "nr-info"); info.appendChild(_nrE("b", null, c.name));
    info.appendChild(_nrE("span", null, (n > 1 ? "YOU HAVE " + n + " · " : "YOUR ONLY ONE · ") + "THE CARD SHOP PAYS ◆" + shopSellPrice(deckKeyTactic(id)))); if (norefundsCanCopies(id) > 0) info.appendChild(_nrE("span", null, "OUT OF ONE OF HIS CANS: HALF THE SHOP'S PRICE"));
    for (const d of D) info.appendChild(_nrE("span", "warn", "COMES OUT OF " + (d.name || "YOUR DECK") + (d.short ? ": ONLY " + d.left + " CARDS LEFT, A BATTLE NEEDS " + DECKS.least : "")));
    bar.appendChild(info); { const d = _nrB("nr-more", "DETAILS", () => _nrLook(id)); d.setAttribute("aria-label", "DETAILS: WHAT " + c.name + " DOES"); bar.appendChild(d); } const b = _nrB("nr-go", "SELL ◆" + p, () => { if (!_nrArmed("sell:" + id + ":" + p)) { b.textContent = "GONE FOR GOOD? ◆" + p; b.classList.add("armed"); if (typeof shardMarks === "function") shardMarks(b); return; } _nrSold(id, b); }); b.disabled = !!why; if (why) info.appendChild(_nrE("span", "warn", why)); bar.appendChild(b);
}
// A CARD OF HIS GRID LOOKED AT (the owner, 2026-12-29: "Should be able to see extra details of the cards that are in the grid whenever you're talking to refresh": NO REFUNDS, who sells RE-FRESH):
// DETAILS, by SELL once a card is picked, brings the card up large over his sheet with what a battle's pop-out says beside it (js/cardinfo.js cardInfoEl2: what it does, how to play it, what earns
// Instinct, when to play it, the ways to play it), as a tap does in the collection (js/cardsui.js _cdLook); over it what you own and his price beside the shop's. ◀ ▶ step through his grid in its
// order; ✕, a tap away or Escape puts it down. Nothing is sold from it. The layout the agent's, PROVISIONAL.
function _nrLook(id) {
    const S = _nrs; if (!S || !S.root || typeof _cdCard !== "function") return false; const c = tacticCardOf(id); if (!c) return false; _nrLookOff();
    const keys = Array.prototype.map.call(S.root.querySelectorAll(".nr-grid .nr-card"), e => e.getAttribute("data-id")), at = keys.indexOf(id), p = norefundsPrice(id);
    const ov = _nrE("div", "nr-look"), box = _nrE("div", "nr-lookin"), fw = _nrE("div", "nr-lookface"), pane = _nrE("div", "nr-lookpane"), card = _cdCard(c, ""), top = _nrE("div", "nr-looktop");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", c.name); fw.appendChild(card);
    const nav = (d, t, say) => { const b = _nrB("nr-looknav", t, () => _nrLook(keys[at + d])); b.setAttribute("aria-label", say); if (!keys[at + d]) b.disabled = true; return b; };
    if (at >= 0 && keys.length > 1) { top.appendChild(nav(-1, "◀", "THE CARD BEFORE")); top.appendChild(_nrE("span", "nr-lookn", (at + 1) + " / " + keys.length)); top.appendChild(nav(1, "▶", "THE NEXT CARD")); }
    const x = _nrB("nr-lookx", "✕", _nrLookOff); x.setAttribute("aria-label", "CLOSE THE CARD"); top.appendChild(x); pane.appendChild(top);
    pane.appendChild(_nrE("div", "nr-lookhave", (typeof _cdTacticHave === "function" ? _cdTacticHave(c) : "YOU OWN " + tacticOwned(id)) + " · HE PAYS ◆" + p + " · THE CARD SHOP PAYS ◆" + shopSellPrice(deckKeyTactic(id))));
    const w = typeof cardInfoEl2 === "function" ? cardInfoEl2(c, card) : null; if (w) pane.appendChild(w); else if (c.text) pane.appendChild(_nrE("div", "nr-looktext", c.text));
    box.appendChild(fw); box.appendChild(pane); ov.appendChild(box); [card, pane].forEach(e => e.addEventListener("click", ev => ev.stopPropagation())); ov.addEventListener("click", ev => { ev.stopPropagation(); _nrLookOff(); });
    S.root.appendChild(ov); S.look = id; if (typeof shardMarks === "function") shardMarks(pane); return true;
}
function _nrLookOff() { const S = _nrs, o = S && S.root ? S.root.querySelector(".nr-look") : null; if (o) o.remove(); if (S) S.look = null; return !!o; }
function _nrWords(id) { const m = norefundsMood(id); return m === "thirsty" ? ["NOT THIRSTY", "FOR THAT ONE!"] : m === "drinking" ? null : ["ONE CARD.", "NO REFUNDS!"]; }
function _nrArmed(k) { const S = _nrs, now = _cdNow(); if (S.arm && S.arm[0] === k && now < S.arm[1]) { S.arm = null; return true; } S.arm = [k, now + NOREFUNDS.arm]; setTimeout(() => { if (_nrs === S && S.arm && S.arm[0] === k && _cdNow() >= S.arm[1]) { S.arm = null; if (!S.P) _nrSide(); } }, NOREFUNDS.arm + 60); return false; }
function _nrSold(id, from) {   // the card flies into his slot
    const S = _nrs, name = tacticCardOf(id).name, cell = S.root.querySelector('.nr-card[data-id="' + id + '"] .nr-face'), a = cell && cell.getBoundingClientRect(), r = norefundsSell(id); if (!r.ok) { _nrSay(r.why, true); return; }
    if (a && cell.animate && S.root.animate) { const f = cell.cloneNode(true), sl = S.root.querySelector(".nr-lcd").getBoundingClientRect(), g = _nrE("div", "nr-fly"); g.style.cssText = "left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height + "px"; g.appendChild(f); S.root.appendChild(g); const X = sl.left + sl.width / 2 - a.left - a.width / 2, Y = sl.top + sl.height * 0.62 - a.top - a.height / 2;
        g.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + X * 0.8 + "px," + (Y * 0.8 - 60) + "px) scale(1.15) rotate(-14deg)", opacity: 1, offset: 0.6 }, { transform: "translate(" + X + "px," + Y + "px) scale(0.1) rotate(-60deg)", opacity: 0.2 }], { duration: 520, easing: "cubic-bezier(.5,0,.6,1)", fill: "both" }).onfinish = () => g.remove(); }
    if (tacticOwned(id) < 1) S.sel = null; S.bad = false; S.say = name + " SOLD · +◆" + r.paid; _nrMood("cheers", r.high === "drinking" ? ["DELICIOUS!", "ANOTHER!"] : null); _nrTicker(); _nrSide();
}
// ── A FLAVOUR'S PANE ──
function _nrPickCan(el) { const S = _nrs; S.can = S.can === el ? null : el; S.sel = null; S.say = ""; S.bad = false; _nrMood(S.can && norefundsCanOut(el) ? "thirsty" : "hello", S.can ? norefundsCanOut(el) ? ["SOLD OUT!", "I DRANK IT."] : ["ICE COLD!", "PROBABLY!"] : null); _nrSide(); }
function _nrCanPane(side) {
    const S = _nrs, el = S.can, F = norefundsFlavour(el), out = norefundsCanOut(el), C = NOREFUNDS.can, why = norefundsCanWhyNot(el), pane = _nrE("div", "nr-can" + (out ? " out" : "")); pane.style.setProperty("--f", F[2]);
    const pic = _nrE("div", "nr-canpic"), im = _nrE("img"); im.alt = ""; im.draggable = false; im.src = nrSrc("can_" + el); pic.appendChild(im); if (out) pic.appendChild(_nrE("b", "nr-out", "SOLD OUT")); pane.appendChild(pic);
    const w = _nrE("div", "nr-canw"); w.appendChild(_nrE("div", "nr-cann", F[1])); w.appendChild(_nrE("div", "nr-cane", energyLabel(el) + " FLAVOUR"));
    if (out) w.appendChild(_nrE("p", null, el === "blossom" ? "AFTER THE PURIFICATION MODULE RUNS" : "BEAT " + energyLabel(el) + "'S ROBOT AND HE STOCKS IT")); else { const L = _nrE("ul"); for (const t of [C.cards + " TACTIC CARDS, OFTEN " + energyLabel(el), C.energy + " " + energyLabel(el) + " ENERGY CARDS", "CARDS OF ANY COMPANY", "NO GOOD CARD PROMISED"]) L.appendChild(_nrE("li", null, t)); w.appendChild(L); }
    pane.appendChild(w); side.appendChild(pane); const bar = _nrE("div", "nr-bar"); bar.appendChild(_nrB("nr-back", "YOUR CARDS", () => { S.can = null; _nrMood("hello"); _nrSide(); }));
    const b = _nrB("nr-go", out ? "SOLD OUT" : "BUY ◆" + C.price, () => { if (!_nrArmed("can:" + el)) { b.textContent = "TAP AGAIN ◆" + C.price; b.classList.add("armed"); if (typeof shardMarks === "function") shardMarks(b); return; } _nrBuy(el); }); b.disabled = !!why; if (why && !out) bar.appendChild(_nrE("div", "nr-say bad", why)); bar.appendChild(b); side.appendChild(bar);
}
function _nrBuy(el) { const r = norefundsCanBuy(el); if (!r.ok) { _nrSay(r.why, true); _nrSide(); return; } const S = _nrs; _nrMood("cheers", ["IT'S ALIVE!", "SHAKE IT!"]); _nrSide(); if (S.P) _nrCanStop(); _nrCanOpen(r); }

// ── A CAN OPENED: shake it as long as you dare, then pull the tab. The cards were dealt when it was paid: this is a look only (the pieces are js/packopen.js's) ──
function _nrCanStop() { const P = _nrs && _nrs.P; if (!P) return; _nrs.P = null; P.over = true; clearTimeout(P.guard); if (P.raf) cancelAnimationFrame(P.raf); if (P.shakeRaf) cancelAnimationFrame(P.shakeRaf); for (const a of Array.from(P.live)) a.cancel(); P.live.clear(); P.ov.remove(); }
function _nrCanDone() { _nrCanStop(); if (_nrs) { _nrMood("hello"); _nrSide(); } }
function _nrCanOpen(r) {
    const S = _nrs, F = norefundsFlavour(r.el), ov = _nrE("div", "nr-open po"); ov.style.setProperty("--f", F[2]); ov.style.setProperty("--a", F[2]); ov.setAttribute("aria-label", F[1] + ", A CAN OF RE-FRESH");
    const calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, stage = _nrE("div", "nr-stage"), P = { ov, stage, r, F, of: null, calm, live: new Set(), items: [], sparks: [], dots: {}, raf: 0, over: false, level: 0, done: false, a: F[2] }; S.P = P;
    ov.appendChild(_nrE("div", "nr-rays")); ov.appendChild(stage); P.clock = _nrE("div", "po-clock"); stage.appendChild(P.clock);
    const can = P.can = _nrE("div", "nr-bigcan"); for (const o of ["", "_open"]) { const i = _nrE("img", o ? "open" : "shut"); i.alt = ""; i.draggable = false; i.src = nrSrc("can_" + r.el + o); can.appendChild(i); } stage.appendChild(can);
    P.hint = _nrE("div", "nr-hint"); P.hint.appendChild(_nrE("b", null, "SHAKE IT!")); P.hint.appendChild(_nrE("span", null, "AS LONG AS YOU DARE")); stage.appendChild(P.hint); P.acts = _nrE("div", "po-acts"); P.acts.appendChild(P.tab = _nrB("po-act main nr-tab", "PULL THE TAB", () => _nrPull(P))); stage.appendChild(P.acts);
    const cv = _nrE("canvas", "po-fx"); stage.appendChild(cv); S.root.appendChild(ov); const b = stage.getBoundingClientRect(); P.w = Math.round(b.width) || 1180; P.h = Math.round(b.height) || 820; P.K = Math.min(1.5, (typeof devicePixelRatio === "number" && devicePixelRatio) || 1); cv.width = P.w * P.K; cv.height = P.h * P.K; P.cx = cv.getContext ? cv.getContext("2d") : null; _nrShake(P);
}
function _nrShake(P) {   // the finger throws it about; how hard it was shaken grows and never falls
    const can = P.can, H = { x: 0, y: 0, tx: 0, ty: 0, on: null, v: 0 }; P.hand = H; const draw = () => {
        if (P.over || P.pulled) return; const k = P.calm ? 0 : P.level, t = _cdNow() / 1000; H.x += (H.tx - H.x) * 0.45; H.y += (H.ty - H.y) * 0.45; const w = H.on ? 0 : k * k * 5, jx = Math.sin(t * 71) * w, jy = Math.sin(t * 83 + 1) * w * 0.7;
        can.style.transform = "translate(" + (H.x + jx).toFixed(1) + "px," + (H.y + jy).toFixed(1) + "px) rotate(" + (H.x * 0.09 + Math.sin(t * 64) * w * 0.35).toFixed(2) + "deg) scale(" + (1 + k * 0.05).toFixed(3) + "," + (1 - k * 0.012).toFixed(3) + ")"; if (k > 0.25 && Math.random() < k * 0.3) _poSpark(P, P.w / 2 + H.x + _poRnd(-50, 50), P.h * 0.44 - can.offsetHeight * 0.44 + H.y, 1, [P.F[2], "#ffffff"], { a: -1.57, w: 0.9, v: 160 + 260 * k, l: 0.5, z: 0.6 });
        P.shakeRaf = requestAnimationFrame(draw); }; draw();
    can.addEventListener("pointerdown", e => { if (P.pulled) return; H.on = { x: e.clientX - H.x, y: e.clientY - H.y, lx: e.clientX, ly: e.clientY }; try { can.setPointerCapture(e.pointerId); } catch (x) { /* not a pointer it knows */ } });
    can.addEventListener("pointermove", e => { if (!H.on || P.pulled) return; const d = Math.hypot(e.clientX - H.on.lx, e.clientY - H.on.ly); H.on.lx = e.clientX; H.on.ly = e.clientY; H.tx = _poClamp(e.clientX - H.on.x, -P.w * 0.3, P.w * 0.3); H.ty = _poClamp(e.clientY - H.on.y, -P.h * 0.16, P.h * 0.16); _nrShaken(P, d); });
    for (const n of ["pointerup", "pointercancel"]) can.addEventListener(n, () => { H.on = null; H.tx = H.ty = 0; });
}
function _nrShaken(P, d) { P.level = Math.min(1, P.level + d / 5200); const w = P.level > 0.97 ? ["IT'S GONNA BLOW!", "PULL THE TAB!"] : P.level > 0.6 ? ["IT'S SWELLING", "STILL SHAKING?"] : P.level > 0.25 ? ["IT'S FIZZING", "HARDER!"] : null; if (w && P.hint.firstChild.textContent !== w[0]) { P.hint.firstChild.textContent = w[0]; P.hint.lastChild.textContent = w[1]; } }
function _nrPull(P) {
    if (P.over || P.pulled) return; P.pulled = true; P.acts.classList.add("off"); P.hint.classList.add("off");
    P.guard = setTimeout(() => { if (!P.over && !P.done) _nrCanAll(P); }, 6000);   // (a fault never leaves you with nothing: its cards, at once)
    _nrBurst(P).catch(e => { if (e === _PO_STOP || P.over) return; console.error("the can's opening stopped", e); _nrCanAll(P); });
}
async function _nrBurst(P) {
    const k = P.level, can = P.can, x = P.w / 2, y = P.h * 0.44 - can.offsetHeight * 0.44, col = [P.F[2], "#ffffff", P.F[2]]; can.style.transform = ""; can.classList.add("pulled");
    _poWave(P, x, y, "#ffffff", 600, 3 + k * 9); if (k > 0.3) _poWave(P, x, y, P.F[2], 900, 5 + k * 12);
    const foam = _nrE("div", "nr-foam"); foam.style.left = x + "px"; foam.style.top = y + "px"; P.stage.insertBefore(foam, can); if (foam.animate && !P.calm) for (let i = 0, n = 10 + Math.round(k * 34); i < n; i++) { const b = _nrE("i"), a = -1.57 + _poRnd(-1, 1) * (0.35 + k * 0.9), v = _poRnd(0.35, 1) * (170 + k * P.h * 0.85), s = _poRnd(18, 46) * (1 + k * 1.4), X = Math.cos(a) * v, Y = Math.sin(a) * v; b.style.width = b.style.height = s + "px"; b.style.margin = -s / 2 + "px"; if (i % 3) b.style.background = P.F[2]; foam.appendChild(b); b.animate([{ transform: "scale(0.2)", opacity: 1 }, { transform: "translate(" + X + "px," + Y + "px) scale(1)", opacity: 1, offset: 0.45 }, { transform: "translate(" + X * 1.25 + "px," + (Y + 260 + v * 0.5) + "px) scale(0.5)", opacity: 0 }], { duration: _poRnd(700, 1300), easing: "cubic-bezier(.15,.7,.5,1)", fill: "both" }); }
    if (k > 0.55 && !P.calm && P.stage.animate) { const m = 7 * k; P.stage.animate([0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: i === 6 ? "none" : "translate(" + (i % 2 ? m : -m) + "px," + (i % 3 - 1) * m + "px)" })), { duration: 420 }); }
    for (let i = 0; i < 3 + Math.round(k * 7); i++) { _poSpark(P, x, y, 14 + Math.round(k * 26), col, { a: -1.57, w: 0.25 + k * 0.8, v: 420 + k * 900, l: 0.9 + k * 0.5, z: 0.8 + k * 0.5 }); await _poWait(P, 70); }
    await _nrDeal(P, 560);
}
function _nrCanAll(P) { for (const a of Array.from(P.live)) a.cancel(); P.live.clear(); for (const e of P.items) e.remove(); P.items = []; P.calm = true; _nrDeal(P, 1).catch(() => {}); }
// its four cards and its energy fly out and land in a row, face up; he toasts whatever you got
async function _nrDeal(P, ms) {
    const r = P.r, its = r.ids.map(id => ({ id: deckKeyTactic(id), c: tacticCardOf(id), n: 1, have: tacticOwned(id), bars: equipRarityBars(tacticCardOf(id)) })).sort((a, b) => a.bars - b.bars), x = P.w / 2, y = P.h * 0.44 - P.can.offsetHeight * 0.4;
    P.cards = its.map(it => _poCard(P, it)); P.cards.forEach(c => { _poFaceUp(c); _poPut(c, { x, y, s: 0.12, o: 0, r: _poRnd(-40, 40) }); c.style.zIndex = 8; }); const chip = _poChip(P, r.el, r.energy); _poPut(chip, { x: x - 60, y, s: 0.3, o: 0 });
    const tall = P.h > P.w, man = _nrE("div", "nr-toast"), mh = tall ? 250 : 170; man.style.height = mh + "px"; man.appendChild(_nrAdvert("mini")); { const ad = man.firstChild, W = P.cards.some(c => c._it.bars >= 3) ? ["WHOA!", "NO REFUNDS!"] : ["CHEERS!", "NO REFUNDS!"]; ad.setAttribute("data-mood", "cheers"); const b = ad.querySelectorAll(".nr-slogan b"); b[0].textContent = W[0]; b[1].textContent = W[1]; ad.querySelector(".nr-flat").textContent = "THANK YOU."; }
    const top = mh + 30, g = _poGrid(P, P.cards.length, top, P.h - 216), done = []; P.can.classList.add("gone"); P.stage.appendChild(man); if (man.animate && !P.calm) man.animate([{ transform: "translate(-50%,-130%) rotate(-8deg)" }, { transform: "translate(-50%,0) rotate(-2deg)" }], { duration: 480, easing: "cubic-bezier(.2,1.5,.4,1)" });
    P.cards.forEach((c, i) => done.push(_poGo(P, c, { x: P.w / 2 + (i - (P.cards.length - 1) / 2) * P.w * 0.17, y: P.h * 0.2, s: 0.4, o: 1, r: (i - 1.5) * 16 }, ms * 0.7, { delay: P.calm ? 0 : i * 70 }).then(() => _poGo(P, c, g[i], ms, { easing: "cubic-bezier(.3,1.35,.5,1)" })).then(() => { _poTagOn(P, c, _poClamp(0.74 / g[i].s, 0.8, 2.2)); _poShine(P, c); const n = c._it.bars; _poSpark(P, g[i].x, g[i].y, 6 + (n - 1) * 26, [_poCol(n), "#ffffff"], { v: 160 + n * 160, sx: 340 * g[i].s * 0.4, sy: 476 * g[i].s * 0.4 }); if (n >= PACK_OPEN.hot) _poWave(P, g[i].x, g[i].y, _poCol(n)); })));
    const at = _poChipRow(P, [chip], P.h - 164, 0.95)[0]; P.chips = [chip]; done.push(_poGo(P, chip, at, ms * 1.4)); await Promise.all(done); clearTimeout(P.guard); P.done = true; P.acts.textContent = "";
    const el = r.el, why = norefundsCanWhyNot(el); if (!why) { let armed = 0; const b = _nrB("po-act main", "ANOTHER ◆" + NOREFUNDS.can.price, () => { if (_cdNow() < armed) { _nrBuy(el); return; } armed = _cdNow() + NOREFUNDS.arm; b.textContent = "TAP AGAIN ◆" + NOREFUNDS.can.price; b.classList.add("armed"); if (typeof shardMarks === "function") shardMarks(b); }); P.acts.appendChild(b); if (typeof shardMarks === "function") shardMarks(b); }
    { const e = newCardEditBtn("po-act", () => newCardsKeys(P)); if (e) P.acts.appendChild(e); }   // (INSERT NOW under each, EDIT DECK: js/newcards.js)
    P.acts.appendChild(_nrB("po-act" + (why ? " main" : ""), "DONE", _nrCanDone)); newCardsUnder(P); P.acts.classList.remove("off");
}

function _nrStyle() {
    if (document.getElementById("nrStyle")) return; const st = document.createElement("style"); st.id = "nrStyle";
    st.textContent = `
#nrRoot { display: none; position: fixed; inset: 0; z-index: 60; box-sizing: border-box; padding: 12px; font: 600 16px/1.25 var(--gl-ff, sans-serif); color: #fff; background: radial-gradient(80% 70% at 32% 45%, rgba(58,40,84,0.96), rgba(10,8,22,0.985)); -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#nrRoot.open { display: block; } #nrRoot button { font: inherit; color: inherit; border: 0; cursor: pointer; touch-action: manipulation; } #nrRoot button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
#nrRoot .nr-box { display: grid; grid-template-columns: minmax(0, 43%) minmax(0, 1fr); gap: 14px; height: 100%; max-width: 1360px; margin: 0 auto; }
#nrRoot .nr-machine { min-height: 0; display: flex; flex-direction: column; gap: 9px; padding: 10px 16px 12px; border-radius: 14px; background: linear-gradient(90deg, rgba(255,255,255,0.10), transparent 6%, transparent 93%, rgba(0,0,0,0.22)), linear-gradient(180deg, #4a82c6, #356aa8 70%, #2b5488); box-shadow: inset 0 0 0 3px #2b5488, inset 0 0 0 5px rgba(180,214,250,0.35), 0 10px 26px rgba(0,0,0,0.6); }
#nrRoot .nr-sign { flex: none; height: 50px; display: flex; align-items: center; justify-content: center; border-radius: 9px; border: 5px solid #22262e; background: linear-gradient(180deg, #fffbe6, #ffe9a8); color: #e0381f; font: 400 31px/1 "MK Dela", sans-serif; letter-spacing: 0.03em; box-shadow: 0 0 22px rgba(255,236,170,0.55); }
#nrRoot .nr-screen { position: relative; flex: 1 1 auto; min-height: 0; display: flex; align-items: stretch; justify-content: center; transform: rotate(-0.7deg); }
#nrRoot .nr-lcd { position: relative; height: 100%; aspect-ratio: 0.8; max-width: 100%; display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box; border: 9px solid #22262e; border-radius: 9px; background: #0a0710; box-shadow: 0 0 34px rgba(255,120,190,0.42), 0 4px 10px rgba(0,0,0,0.55); }
#nrRoot .nr-tape { position: absolute; z-index: 3; width: 54px; height: 17px; background: linear-gradient(180deg, #c3c9d0, #9097a0); box-shadow: 0 1px 2px rgba(0,0,0,0.5); } #nrRoot .nr-tape.a { left: calc(50% - min(50%, 21vw) - 6px); top: 14px; transform: rotate(-24deg); } #nrRoot .nr-tape.b { right: calc(50% - min(50%, 21vw) - 6px); top: 22px; transform: rotate(22deg); } #nrRoot .nr-tape.c, #nrRoot .nr-tape.d { display: none; }
.nr-ad { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; container-type: size; } .nr-ad .nr-pic { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; visibility: hidden; } .nr-ad[data-mood=cheers] .cheers, .nr-ad[data-mood=drinking] .drinking, .nr-ad[data-mood=thirsty] .thirsty { visibility: visible; }
.nr-ad::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(180deg, rgba(10,6,20,0.12) 0 1px, transparent 1px 3px), radial-gradient(90% 80% at 50% 50%, transparent 60%, rgba(6,2,16,0.4)); }
.nr-ad .nr-slogan { position: absolute; left: 0; right: 0; bottom: 10px; bottom: 2.5cqh; z-index: 1; text-align: center; transform: rotate(-2deg); } .nr-ad .nr-slogan b { display: block; font: 400 3.4vw/1.06 "MK Dela", sans-serif; font: 400 9.4cqw/1.06 "MK Dela", sans-serif; color: #fff; -webkit-text-stroke: 9px #1a0d28; -webkit-text-stroke: 2.4cqw #1a0d28; paint-order: stroke fill; } .nr-ad .nr-slogan b + b { color: #ffe14a; }
.nr-ad .nr-flat { position: absolute; right: 8px; right: 2cqw; top: 15.5%; z-index: 1; padding: 3px 8px; padding: 0.7cqh 2cqw; font: 800 13px/1.2 ui-monospace, Menlo, monospace; font: 800 3.2cqw/1.2 ui-monospace, Menlo, monospace; color: #7dff9a; background: #0b1f12; border: 2px solid #1a0d28; border-width: 0.6cqw; }
#nrRoot .nr-tickbar { flex: none; height: 30px; overflow: hidden; background: #0a0710; border-top: 3px solid #1a0d28; } #nrRoot .nr-tick { display: flex; width: max-content; height: 100%; align-items: center; animation: nrRun 46s linear infinite; } #nrRoot .nr-run { display: flex; flex: none; } #nrRoot .nr-q { display: flex; gap: 6px; padding-right: 26px; font: 800 15px/1 ui-monospace, Menlo, monospace; white-space: nowrap; color: #ffc23a; } #nrRoot .nr-q :is(i, em, b) { font-style: normal; font-weight: 800; } #nrRoot .nr-q em { color: #fff; } #nrRoot .nr-q .up { color: #4dff7a; } #nrRoot .nr-q .down { color: #ff5a5a; } @keyframes nrRun { to { transform: translateX(-50%); } }
#nrRoot .nr-keys { flex: none; display: grid; grid-template-columns: repeat(12, 1fr); gap: 6px; } #nrRoot .nr-key { grid-column: span 2; min-height: 48px; min-width: 0; padding: 3px 4px; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; background: linear-gradient(180deg, color-mix(in srgb, var(--f) 92%, #fff), color-mix(in srgb, var(--f) 78%, #000)); box-shadow: 0 0 0 3px #22262e, inset 0 2px 0 rgba(255,255,255,0.5), 0 3px 0 3px #14171c; color: #160a22; } #nrRoot .nr-key:nth-child(7) { grid-column: 2 / span 2; }
#nrRoot .nr-key b { font: 400 10.5px/1.05 "MK Dela", sans-serif; text-align: center; } #nrRoot .nr-key span { font-weight: 800; font-size: 13px; line-height: 1; } #nrRoot .nr-key.on { box-shadow: 0 0 0 3px #fff, inset 0 2px 0 rgba(255,255,255,0.5), 0 0 16px 4px var(--f); } #nrRoot .nr-key:active { transform: translateY(2px); } #nrRoot .nr-key.out { background: linear-gradient(180deg, #4a4f5a, #353943); color: #c3cad6; } #nrRoot .nr-key.out span { color: #ff9a8a; font-size: 11px; white-space: nowrap; }
#nrRoot .nr-chute { flex: none; height: 20px; margin: 2px 24% 0; border-radius: 6px; border: 4px solid #aab3bd; background: linear-gradient(180deg, #05060a, #1a1d24); }
#nrRoot .nr-side { min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 8px; } #nrRoot .nr-head { flex: none; display: flex; align-items: center; gap: 14px; } #nrRoot .nr-title { flex: 1 1 auto; font: 400 30px/1 "MK Dela", sans-serif; color: #ffe14a; -webkit-text-stroke: 7px #1a0d28; paint-order: stroke fill; } #nrRoot .nr-purse { font-weight: 900; font-size: 23px; } #nrRoot .nr-x { width: 48px; height: 48px; border-radius: 12px; background: rgba(255,255,255,0.14); font-size: 20px; }
#nrRoot .nr-sub { flex: none; font-weight: 700; font-size: 14px; color: #cfc4ea; letter-spacing: 0.04em; }
#nrRoot .nr-grid { flex: 1 1 auto; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; display: grid; grid-template-columns: repeat(auto-fill, 135px); justify-content: space-between; align-content: start; gap: 12px 8px; padding: 8px 8px 20px; border-radius: 12px; background: rgba(10,6,24,0.5); box-shadow: inset 0 0 0 1px rgba(200,180,255,0.18); }
#nrRoot .nr-card { position: relative; width: 135px; height: 219px; padding: 0; background: none; border-radius: 10px; content-visibility: auto; contain-intrinsic-size: 135px 219px; } #nrRoot .nr-card .nr-face, #nrRoot .nr-fly .nr-face { position: absolute; left: 0; top: 0; width: 225px; height: 315px; margin: 0; transform: scale(0.6); transform-origin: 0 0; pointer-events: none; text-align: left; } #nrRoot .nr-card.on { box-shadow: 0 0 0 4px #ffe14a, 0 0 22px rgba(255,225,74,0.6); background: rgba(255,225,74,0.18); }
#nrRoot .nr-p { position: absolute; left: 0; right: 0; bottom: 3px; text-align: center; font-weight: 900; font-size: 18px; line-height: 22px; } #nrRoot .nr-p.up { color: #63ff8d; } #nrRoot .nr-p.down { color: #ff8a80; } #nrRoot .nr-n { position: absolute; left: 6px; bottom: 4px; font-weight: 900; font-size: 15px; line-height: 20px; color: #cfc4ea; } #nrRoot .nr-card:has(.nr-n) .nr-p { padding-left: 30px; } #nrRoot .nr-fly { position: fixed; z-index: 70; pointer-events: none; }
#nrRoot .nr-more { flex: none; align-self: center; min-width: 96px; height: 52px; padding: 0 14px; border-radius: 10px; font-weight: 800; font-size: 15px; letter-spacing: 0.06em; color: #fff; background: linear-gradient(180deg, rgba(255,255,255,0.20), rgba(255,255,255,0.06)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 0 0 1.5px rgba(200,180,255,0.6); } #nrRoot .nr-more:active { transform: scale(0.96); }
#nrRoot .nr-look { position: absolute; inset: 0; z-index: 8; display: grid; place-items: center; background: rgba(6,4,16,0.78); cursor: pointer; } #nrRoot .nr-lookin { display: flex; align-items: flex-start; gap: 18px; max-width: 96%; max-height: 96%; }
#nrRoot .nr-lookface { flex: none; width: 326px; height: 457px; } #nrRoot .nr-lookface > * { width: 225px; height: 315px; margin: 0; transform: scale(1.45); transform-origin: 0 0; text-align: left; cursor: default; }
#nrRoot .nr-lookpane { width: 360px; max-height: 90vh; overflow-y: auto; -webkit-overflow-scrolling: touch; box-sizing: border-box; padding: 14px 16px 16px; border-radius: 14px; cursor: default; -webkit-user-select: text; user-select: text; background: linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.03) 30%), rgba(16,10,34,0.94); box-shadow: inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 1.5px rgba(200,180,255,0.5), 0 14px 30px rgba(0,0,0,0.6); }
#nrRoot .nr-looktop { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 6px; } #nrRoot .nr-looktop button { flex: none; min-width: 44px; height: 44px; border-radius: 9px; font-weight: 800; font-size: 16px; color: #fff; background: rgba(255,255,255,0.14); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.3); } #nrRoot .nr-looktop button:disabled { opacity: 0.35; } #nrRoot .nr-looktop .nr-lookx { margin-left: auto; } #nrRoot .nr-lookn { font-weight: 800; font-size: 14px; letter-spacing: 0.08em; color: #cfc4ea; }
#nrRoot .nr-lookhave { font-weight: 800; font-size: 12.5px; line-height: 1.35; letter-spacing: 0.05em; color: #ffe95c; padding: 2px 0 8px; } #nrRoot .nr-looktext { font-size: 14px; line-height: 1.35; }
#nrRoot .nr-film-go { flex: none; height: 46px; padding: 0 18px; margin-right: auto; border-radius: 23px; background: #ffd21f; color: #1a1004; font-weight: 900; font-size: 16px; letter-spacing: .04em; }
#nrRoot .nr-bar { flex: none; min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 8px 10px 8px 16px; border-radius: 12px; background: rgba(10,6,24,0.72); box-shadow: inset 0 0 0 1px rgba(200,180,255,0.22); } #nrRoot .nr-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; font-size: 14px; color: #d8cff0; } #nrRoot .nr-info b { font-size: 19px; font-weight: 900; color: #fff; } #nrRoot .nr-info .warn { color: #ffb45a; font-weight: 800; }
#nrRoot .nr-say { flex: 1 1 auto; font-weight: 800; font-size: 17px; } #nrRoot .nr-say.bad { color: #ff9a8a; } #nrRoot :is(.nr-go, .nr-back) { flex: none; min-height: 56px; padding: 0 24px; border-radius: 11px; font-weight: 900; font-size: 20px; } #nrRoot .nr-go { background: linear-gradient(180deg, #ffe96a, #ffb31f); color: #2a1500; box-shadow: 0 3px 0 #a85e00; } #nrRoot .nr-go.armed { background: linear-gradient(180deg, #ff7a4a, #d3201a); color: #fff; box-shadow: 0 3px 0 #6e0c0c; } #nrRoot .nr-go:disabled { opacity: 0.45; cursor: default; } #nrRoot .nr-back { background: rgba(255,255,255,0.15); font-size: 17px; }
#nrRoot .nr-can { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 26px; padding: 14px 20px; border-radius: 12px; background: radial-gradient(60% 70% at 34% 50%, color-mix(in srgb, var(--f) 62%, transparent), rgba(10,6,24,0.5)); box-shadow: inset 0 0 0 1px rgba(200,180,255,0.18); } #nrRoot .nr-canpic { position: relative; flex: 0 1 300px; height: 100%; max-height: 470px; display: flex; align-items: center; justify-content: center; } #nrRoot .nr-canpic img { max-width: 100%; max-height: 100%; filter: drop-shadow(0 14px 14px rgba(0,0,0,0.5)); } #nrRoot .nr-can.out img { filter: grayscale(1) brightness(0.5); }
#nrRoot .nr-out { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%) rotate(-12deg); white-space: nowrap; font: 400 38px/1 "MK Dela", sans-serif; color: #ff5a4a; -webkit-text-stroke: 9px #1a0d28; paint-order: stroke fill; } #nrRoot .nr-canw { flex: 0 1 290px; } #nrRoot .nr-cann { font: 400 33px/1.05 "MK Dela", sans-serif; -webkit-text-stroke: 8px #1a0d28; paint-order: stroke fill; } #nrRoot .nr-cane { margin-top: 6px; font-weight: 900; font-size: 16px; color: color-mix(in srgb, var(--f) 55%, #fff); } #nrRoot .nr-canw :is(ul, p) { margin: 14px 0 0; padding: 0 0 0 18px; font-weight: 700; font-size: 17px; line-height: 1.5; } #nrRoot .nr-canw p { padding: 0; }
#nrRoot .nr-open { position: absolute; inset: 0; z-index: 80; overflow: hidden; background: radial-gradient(70% 60% at 50% 44%, color-mix(in srgb, var(--f) 70%, #1a0d28), #150a22 88%); touch-action: none; animation: nrIn 0.25s ease-out both; } @keyframes nrIn { from { opacity: 0; } } #nrRoot .nr-rays { position: absolute; left: 50%; top: 44%; width: 220vmax; height: 220vmax; margin: -110vmax; background: repeating-conic-gradient(rgba(255,255,255,0.10) 0 9deg, transparent 9deg 18deg); animation: nrTurn 90s linear infinite; } @keyframes nrTurn { to { transform: rotate(360deg); } }
#nrRoot .nr-stage { position: absolute; inset: 0; } #nrRoot .nr-bigcan { position: absolute; left: 50%; top: 44%; width: min(46vw, 39vh); aspect-ratio: 420 / 640; margin: calc(min(46vw, 39vh) * -0.762) 0 0 calc(min(46vw, 39vh) * -0.5); cursor: grab; touch-action: none; will-change: transform; z-index: 4; } #nrRoot .nr-bigcan img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; filter: drop-shadow(0 24px 22px rgba(0,0,0,0.5)); } #nrRoot .nr-bigcan .open, #nrRoot .nr-bigcan.pulled .shut { visibility: hidden; } #nrRoot .nr-bigcan.pulled .open { visibility: visible; } #nrRoot .nr-bigcan.gone { opacity: 0; transform: translateY(60vh) rotate(24deg) !important; transition: transform 0.6s cubic-bezier(.5,0,.8,.5), opacity 0.6s; }
#nrRoot .nr-hint { position: absolute; left: 0; right: 0; bottom: 92px; z-index: 5; text-align: center; pointer-events: none; transition: opacity 0.2s; } #nrRoot .nr-hint b { display: block; font: 400 44px/1.05 "MK Dela", sans-serif; color: #ffe14a; -webkit-text-stroke: 11px #1a0d28; paint-order: stroke fill; } #nrRoot .nr-hint span { font-weight: 800; font-size: 18px; text-shadow: 0 2px 4px #000; } #nrRoot .off { opacity: 0; pointer-events: none; }
#nrRoot .po-act { min-height: 56px; padding: 0 28px; border-radius: 11px; font: 900 20px/1.1 var(--gl-ff, sans-serif); transform: none; color: #fff; text-shadow: none; background: rgba(255,255,255,0.18); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.5); } #nrRoot .po-act.main { background: linear-gradient(180deg, #ffe96a, #ffb31f); color: #2a1500; text-shadow: none; box-shadow: 0 3px 0 #a85e00; } #nrRoot .po-act.armed { background: linear-gradient(180deg, #ff7a4a, #d3201a); color: #fff; box-shadow: 0 3px 0 #6e0c0c; } #nrRoot .po-acts { bottom: 20px; }
#nrRoot .nr-foam { position: absolute; z-index: 5; width: 0; height: 0; } #nrRoot .nr-foam i { position: absolute; border-radius: 50%; background: #fff; box-shadow: inset -4px -6px 0 rgba(26,13,40,0.14); } #nrRoot .nr-toast { position: absolute; left: 50%; top: 14px; aspect-ratio: 1.15; transform: translate(-50%,0) rotate(-2deg); display: flex; overflow: hidden; border: 7px solid #22262e; border-radius: 9px; box-shadow: 0 0 30px rgba(255,120,190,0.5); z-index: 9; } #nrRoot .nr-toast .nr-pic { object-position: 50% 60%; } #nrRoot .nr-toast .nr-flat { display: none; } @supports not (width: 1cqw) { #nrRoot .nr-toast .nr-slogan b { font-size: 17px; -webkit-text-stroke-width: 5px; } }
@media (max-width: 1100px) and (orientation: landscape) { #nrRoot .nr-key b { font-size: 9px; } #nrRoot .nr-key.out span { font-size: 10px; } }
@media (orientation: portrait) { #nrRoot .nr-box { grid-template-columns: none; grid-template-rows: minmax(0, 49%) minmax(0, 1fr); } #nrRoot .nr-machine { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: 50px minmax(0, 1fr) 20px; gap: 9px 18px; } #nrRoot .nr-sign { grid-column: 1 / -1; } #nrRoot .nr-screen { grid-row: 2 / 4; min-height: 0; } #nrRoot .nr-keys { grid-template-columns: 1fr 1fr; align-content: stretch; gap: 9px; } #nrRoot .nr-key, #nrRoot .nr-key:nth-child(7) { grid-column: auto; min-height: 44px; } #nrRoot .nr-key b { font-size: 13px; } #nrRoot .nr-key:last-child { grid-column: 1 / -1; } #nrRoot .nr-chute { margin: 0 8%; } }
@media (prefers-reduced-motion: reduce) { #nrRoot :is(.nr-tick, .nr-rays, .nr-open) { animation: none; } #nrRoot .nr-tickbar { overflow-x: auto; } }`;
    document.head.appendChild(st);
}
