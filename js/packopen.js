// ── A PACK OPENED BY HAND: TEAR AND FLIP (docs/UI-STYLE.md "A pack opened", docs/CARD-SHOP.md §5a; the owner, 2026-12-27: "Need to polish the card opening experience, card pack, booster packs"; of three
// ways to open, tried on a page, "Tear and flip, and put the foil packs in the shop") ──
//   THE PACK     the one you bought, in foil (img/packs/<pack id>.webp), flies up from the shop's shelf into a dark room lit in its colour. A swipe across its top, from either side, peels the strip back behind
//                the finger, light coming out of the cut in the colour of the best card in it (a tap tears it too).
//   ITS ENERGY   comes out first and is counted along the foot: one chip an element, ×3 ICE.
//   ITS CARDS    rise out face down, a stack; a tap flips the top one, big enough to read, and the next tap sends it aside. The rarest is kept for last: if it is PRECISION or better the room darkens, LAST CARD,
//                its light behind it. Under each its rarity, and NEW or YOU HAVE n.
//   THE END      every card big in a row, its energy under them: DONE, OPEN ANOTHER (from the shop; two taps, as every price is); a box's NEXT PACK and OPEN THE REST, then all six packs in one view. A tap on a
//                card lifts it up to read.
//   SKIP         always there: straight to the end. A tap while things move ends what is moving.
// A LOOK ONLY: the deal, its odds and its price are js/cards.js's, done before this opens. js/cardsui.js _cdRevealBox gives a pack here when packOpenCan (the glass look, and nothing in the pack to put on a follower: every
// pack of the players' game); else its row of cards rises as before. One overlay in #cardsRoot; its listeners are the overlay's own and go with it. While it is up the world behind rests (js/game.js menuRests).
// The room, the times, the sizes, the lights' colours, the card's back and the wrappers' art are the agent's, PROVISIONAL.
const PACK_OPEN = {
    light: { pack1: "#2ff0dc", series2: "#b06bff", double8: "#ffcf1a", grudge: "#ff6a24", motherwall: "#ffc861", morewatt: "#ff4fc0", kelvin: "#8fdcff", honeybane: "#a6e84a", elsewhere: "#a35bff", newpeak: "#3fe0ae", glyph: "#f2f4ff" },   // the room's light, by pack
    rarity: ["#c3d2ee", "#c3d2ee", "#4fd2ff", "#ffd23a", "#ff5ad6", "#a98bff", "#8ffcff"],   // a rarity's light, by its bars (1 to 6)
    hot: 3,          // from this many bars a card is a LAST CARD: PRECISION
    W: 340, H: 476,  // a card's own size here, px (its face 225 x 315 drawn at 340 / 225)
    cut: 0.094,      // where the pack tears, from its top
    segs: 14, sparks: 220, many: 8,   // the strip's pieces; the most sparks at once; past this many cards the end's words are shorter
    arm: 4000        // OPEN ANOTHER's second tap, ms (cardsui's CARDS_ARM_MS)
};
function packSrc(n) { const v = typeof IMG_PACKS !== "undefined" ? IMG_PACKS[n] : null; return "img/packs/" + n + ".webp" + (v ? "?v=" + v : ""); }
function packHasArt(id) { return typeof IMG_PACKS !== "undefined" && !!IMG_PACKS[id]; }
let _po = null, _poWarm = {};
function packOpenUp() { return !!_po; }
// the pictures before they are asked for: a card's back and the packs on sale (the shop opening)
function packOpenWarm() { if (typeof Image === "undefined" || typeof IMG_PACKS === "undefined") return; for (const n in IMG_PACKS) if (!_poWarm[n]) { const i = _poWarm[n] = new Image(); i.src = packSrc(n); } }
function packOpenCan(rv) {
    if (typeof glassOn !== "function" || !glassOn() || typeof Element === "undefined" || !Element.prototype || typeof Element.prototype.animate !== "function" || typeof Animation === "undefined" || !("finished" in Animation.prototype) || typeof Promise === "undefined") return false;
    if (rv.got) return rv.got.length > 0;   // (THE NEW CARDS' SCREEN, no pack: js/newcards.js)
    if (!packHasArt(rv.pack) || !(rv.ids.length || (_poTwo(rv) && (rv.energy || []).length))) return false;
    return rv.ids.every(id => typeof equipPackIsTactic === "function" && equipPackIsTactic(id)) && (!(rv.energy || []).length || (typeof energySacrificeOn === "function" && energySacrificeOn()));   // (nothing to EQUIP NOW)
}

// ── small tools ──
const _PO_STOP = {};   // (thrown through a step when the opening it belongs to is over)
const _poClamp = (v, a, b) => Math.max(a, Math.min(b, v)), _poRnd = (a, b) => a + Math.random() * (b - a);
function _poEl(cls, html, into) { const e = document.createElement("div"); e.className = cls; if (html) e.innerHTML = html; if (into) into.appendChild(e); return e; }
const _poPose = p => "translate3d(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px,0) scale(" + p.s.toFixed(4) + ") rotate(" + p.r.toFixed(2) + "deg)";
function _poPut(e, p) { e._p = Object.assign({ x: 0, y: 0, s: 1, r: 0, o: 1 }, e._p, p); e.style.transform = _poPose(e._p); e.style.opacity = e._p.o; return e; }
// one movement: a promise that ends with it, or throws _PO_STOP when the opening is over; hurry ends all of them at once
function _poPlay(P, e, frames, ms, o) {
    return new Promise((ok, no) => {
        if (P.over) return no(_PO_STOP);
        const a = e.animate(frames, Object.assign({ duration: P.calm ? Math.min(ms, 140) : ms, easing: "cubic-bezier(.2,.8,.25,1)", fill: "both" }, o, P.calm ? { delay: 0 } : null)); P.live.add(a);
        a.finished.then(() => { P.live.delete(a); if (P.over) no(_PO_STOP); else ok(a); }, () => { P.live.delete(a); no(_PO_STOP); });
    });
}
async function _poGo(P, e, to, ms, o) { const from = e._p, p = Object.assign({}, from, to); e._p = p; const a = await _poPlay(P, e, [{ transform: _poPose(from), opacity: from.o }, { transform: _poPose(p), opacity: p.o }], ms, o); _poPut(e, {}); a.cancel(); }
const _poWait = (P, ms) => _poPlay(P, P.clock, [{ opacity: 0 }, { opacity: 0 }], ms);
function _poHurry(P) { for (const a of Array.from(P.live)) a.finish(); }
const _poTap = P => new Promise((ok, no) => { P.tap = { ok: () => { P.tap = null; ok(); }, no: () => no(_PO_STOP) }; });
const _poLet = p => p.catch(e => { if (e !== _PO_STOP) throw e; });   // (a movement nothing waits for)

// ── sparks: one canvas, a soft dot a colour, drawn only while any fly ──
function _poDot(P, c) {
    if (P.dots[c]) return P.dots[c]; const k = document.createElement("canvas"); k.width = k.height = 48; const x = k.getContext("2d"), g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.22, c); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return P.dots[c] = k;
}
function _poSpark(P, x, y, n, cs, o) {
    if (!P.cx || P.calm) return; o = o || {};
    for (let i = 0; i < n && P.sparks.length < PACK_OPEN.sparks; i++) { const a = o.a === undefined ? Math.random() * 6.283 : o.a + _poRnd(-(o.w || 0.5), o.w || 0.5), v = _poRnd(0.25, 1) * (o.v || 420);
        P.sparks.push({ x: x + _poRnd(-1, 1) * (o.sx || 0), y: y + _poRnd(-1, 1) * (o.sy || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: _poRnd(0.4, 1) * (o.l || 1), z: _poRnd(8, 26) * (o.z || 1), c: cs[i % cs.length] }); }
    if (!P.raf) { P.last = _cdNow(); P.raf = requestAnimationFrame(() => _poTick(P)); }
}
function _poTick(P) {
    P.raf = 0; if (P.over) return; const now = _cdNow(), d = Math.min(0.04, Math.max(0.001, (now - P.last) / 1000)), x = P.cx, h = 1 - 1.6 * d; P.last = now;
    x.setTransform(P.K, 0, 0, P.K, 0, 0); x.clearRect(0, 0, P.w, P.h); x.globalCompositeOperation = "lighter"; let n = 0;
    for (const p of P.sparks) { p.t += d; if (p.t > p.l) continue; p.vx *= h; p.vy = p.vy * h + 520 * d; p.x += p.vx * d; p.y += p.vy * d; const k = 1 - p.t / p.l, z = p.z * (0.35 + 0.65 * k); x.globalAlpha = k; x.drawImage(_poDot(P, p.c), p.x - z / 2, p.y - z / 2, z, z); P.sparks[n++] = p; }
    P.sparks.length = n; x.globalAlpha = 1; if (n) P.raf = requestAnimationFrame(() => _poTick(P)); else x.clearRect(0, 0, P.w, P.h);
}
function _poWave(P, x, y, c, ms, k) { if (P.calm) return; const e = _poEl("po-wave", "", P.stage), at = "translate(" + x + "px," + y + "px) scale("; e.style.borderColor = c; e.animate([{ transform: at + ".2)", opacity: 1 }, { transform: at + (k || 6) + ")", opacity: 0 }], { duration: ms || 700, easing: "ease-out", fill: "both" }).onfinish = () => e.remove(); }

// ── what is in it ──
const _poTid = id => typeof deckKeyId === "function" ? deckKeyId(id) : String(id).replace(/^tactic:/, "");
// a pack's cards, the rarest last: { id, c (the card), n (its copies), have (how many you held with these), bars }. A box's packs are dealt together, so what its later packs hold is taken off
function _poCards(rv, later) {
    const pack = equipPackById(rv.pack) || EQUIP_PACK, k = pack.copies > 1 ? pack.copies : 1, by = new Map();
    for (const id of rv.ids) by.set(id, (by.get(id) || 0) + k);
    return Array.from(by).map(([id, n]) => { let have = typeof tacticOwned === "function" ? tacticOwned(_poTid(id)) : n; for (const q of later || []) have -= q.ids.filter(x => x === id).length * k; const c = equipPackCard(id); return { id, c, n, have: Math.max(n, have), bars: equipRarityBars(c) }; }).filter(x => x.c).sort((a, b) => a.bars - b.bars);
}
function _poEnergy(list) { const n = {}; for (const el of list) n[el] = (n[el] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]); }
// GLYPH'S PACK: nothing but its TWO IN ONE energy cards, so they are its cards: face down, flipped one by one (`col`: its light, its first element's)
function _poTwo(rv) { const p = equipPackById(rv.pack); return !!(p && p.energyOnly); }
function _poPairs(rv, later) {
    const by = new Map(); for (const el of rv.energy || []) by.set(el, (by.get(el) || 0) + 1);
    return Array.from(by).map(([el, n]) => { let have = energyCount(el); for (const q of later || []) have -= (q.energy || []).filter(x => x === el).length; return { id: "energy:" + el, c: energyCardOf(el), n, have: Math.max(n, have), bars: 1, word: energyParts(el) ? "TWO IN ONE" : "ENERGY", col: energyColor(el) }; }).filter(x => x.c);
}
const _poCol = bars => PACK_OPEN.rarity[_poClamp(bars, 0, 6)];

function _poCard(P, it, lite) {   // a card: its real face (js/cardface.js), its back, its light, its words. lite: the face alone (a whole box's)
    const e = _poEl("po-it po-card" + (lite ? " lite" : "")), aura = lite ? null : _poEl("po-aura", "", e), shake = _poEl("po-shake", "", e), flip = _poEl("po-flip", "", shake); if (aura) aura.setAttribute("aria-hidden", "true");
    if (!lite) _poEl("po-b", "", flip).style.backgroundImage = 'url("' + packSrc("back") + '")';
    const f = _poEl("po-f", "", flip); if (it.n > 1) f.appendChild(_poFace(it.c, "two")); f.appendChild(_poFace(it.c, ""));
    if (!lite && it.bars >= 2) { const m = typeof _cmFrameOf === "function" ? _cmFrameOf(_poTid(it.id)) : "", h = _poEl("po-holo", "<i></i>", f); if (m && typeof goodsSrc === "function") h.style.webkitMaskImage = h.style.maskImage = 'url("' + goodsSrc(m) + '")'; e._holo = h; }
    if (it.n > 1) _poEl("po-x", "×" + it.n, f);
    const t = _poEl("po-tag", "", e); e._low = it.n > 1 ? 36 : 14;   /* (its words under it; under both of a pair) */ t.style.marginTop = e._low + "px"; t.appendChild(_cdEl("span", "po-rar", it.word || equipRarityLabel(it.c))); t.appendChild(it.have > it.n ? _cdEl("span", "po-have", "YOU HAVE " + it.have) : _cdEl("span", "po-new", "NEW"));
    e.style.setProperty("--rc", it.col || _poCol(it.bars)); e.setAttribute("data-id", it.id); e._it = it; e._tag = t; e._flip = flip; if (lite) e._up = true; P.stage.appendChild(e); P.items.push(e); return _poPut(e, {});
}
function _poFace(c, cls) { const s = _cdCard(c, ""); s.classList.add("po-face"); if (cls) { s.classList.add(cls); s.setAttribute("aria-hidden", "true"); } for (const i of Array.from(s.querySelectorAll("img"))) i.loading = "eager"; return s; }   // (never lazy: a card face down is not "in view")
function _poChip(P, el, n) {
    const co = P.of && P.of.maker, c = energyCardOf(el, co || "");
    if (co) {   // (a company's: the energy card it printed, small, standing on its count: docs/CARD-MAKERS.md §4b)
        const k = _poEl("po-it po-chip po-chipc", "<i></i><b></b><span></span>", P.stage); k.firstChild.appendChild(_poFace(c, "")); k.children[1].textContent = "×" + n; k.children[2].textContent = energyLabel(el); k._n = n; k._c = _cdKindCol(c); k.style.setProperty("--c", k._c); k.setAttribute("data-el", el); P.items.push(k); return _poPut(k, { o: 0 });
    }
    const src = "img/cards/energy_" + el + ".png", e = _poEl("po-it po-chip", '<img alt="" draggable="false"><b></b><span></span>', P.stage); e.firstChild.src = typeof imgSrc === "function" ? imgSrc(src) : src;
    e.children[1].textContent = "×" + n; e.children[2].textContent = energyLabel(el); e._n = n; e._c = _cdKindCol(c); e.style.setProperty("--c", e._c); e.setAttribute("data-el", el); P.items.push(e); return _poPut(e, { o: 0 });
}
function _poTagOn(P, c, k) { c._tag.style.setProperty("--ts", (k || 1).toFixed(3)); if (c._tagged) return; c._tagged = true; const a = c._tag.animate([{ opacity: 0, marginTop: c._low + 16 + "px" }, { opacity: 1, marginTop: c._low + "px" }], { duration: P.calm ? 1 : 260, easing: "ease-out" }); c._tag.style.opacity = 1; return a; }
function _poShine(P, c) { const h = c._holo; if (!h || P.calm) return; const twice = c._it.bars >= PACK_OPEN.hot; h.style.opacity = 1; h.firstChild.animate([{ transform: "translateX(-42%)" }, { transform: "translateX(42%)" }], { duration: 1100, easing: "ease-in-out", iterations: twice ? 2 : 1 }).onfinish = () => { h.style.opacity = 0; }; }
function _poFlip(P, c, ms, over) { c._up = true; return _poPlay(P, c._flip, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + over + "deg)", offset: 0.72 }, { transform: "rotateY(180deg)" }], ms, { easing: "cubic-bezier(.45,0,.2,1)" }).then(a => { c._flip.style.transform = "rotateY(180deg)"; a.cancel(); }); }
function _poFaceUp(c) { if (!c._up) { c._up = true; c._flip.style.transform = "rotateY(180deg)"; } }

// ── the pack, and tearing it ──
function _poPack(P, id, light) {
    const O = PACK_OPEN, h = Math.min(P.h * 0.7, 620, P.w * 0.95), w = h * 564 / 800, u = 'url("' + packSrc(id) + '")', e = _poEl("po-it po-packbox", "", P.stage); e.style.cssText += ";width:" + w + "px;height:" + h + "px;margin:" + -h / 2 + "px 0 0 " + -w / 2 + "px"; e.style.setProperty("--rc", light);
    const p = _poEl("po-pack", "", e), cutY = h * O.cut, zig = []; for (let i = 0; i <= 40; i++) zig.push((i / 40 * 100).toFixed(1) + "% " + (O.cut * 100 + (i % 2 ? 0.55 : -0.2) + _poRnd(-0.12, 0.12)).toFixed(2) + "%");
    const body = _poEl("po-body", "", p); body.style.backgroundImage = u; body.style.webkitClipPath = body.style.clipPath = "polygon(" + zig.join(",") + ",100% 100%,0 100%)";
    const slit = _poEl("po-slit", "", p), segs = []; slit.style.top = cutY - 2 + "px";
    for (let i = 0; i < O.segs; i++) { const s = _poEl("po-seg", "", p); s.style.cssText = "left:" + i * w / O.segs + "px;width:" + (w / O.segs + 0.8) + "px;height:" + (cutY + 1.5) + "px;background-image:" + u + ";background-size:" + w + "px " + h + "px;background-position:" + -i * w / O.segs + "px 0"; segs.push(s); }
    const shine = _poEl("po-shine", "<i></i>", p); shine.style.webkitMaskImage = shine.style.maskImage = u;
    P.pack = { e, p, segs, slit, shine, w, h, cutY, t: 0, dir: 1, light, open: false }; return _poPut(e, { x: P.w / 2, y: P.h * 0.47 });
}
// torn from one edge to t (0 to 1): the strip curls up and back behind the finger, light comes out of the cut
function _poTear(K, t, dir) {
    const N = PACK_OPEN.segs, sw = K.w / N, tip = t * K.w, k = Math.min(N, Math.floor(tip / sw)); K.t = t; K.dir = dir; let x = tip, y = K.cutY, a = 0;
    for (let j = 0; j < k; j++) { const i = dir > 0 ? k - 1 - j : N - k + j, s = K.segs[i].style; a = Math.min(1.25, a + 0.085 + 0.02 * j); x -= Math.cos(a) * sw; y -= Math.sin(a) * sw * 0.9;
        s.transformOrigin = dir > 0 ? "0 100%" : "100% 100%"; s.transform = "translate(" + ((dir > 0 ? x : K.w - x - sw) - i * sw).toFixed(1) + "px," + (y - K.cutY).toFixed(1) + "px) rotate(" + (dir > 0 ? a : -a).toFixed(3) + "rad)"; s.filter = "brightness(" + (1 + 0.5 * Math.sin(a * 2.2)).toFixed(2) + ")"; }
    for (let i = 0; i < N; i++) if (dir > 0 ? i >= k : i < N - k) { K.segs[i].style.transform = K.segs[i].style.filter = ""; }
    K.slit.style.opacity = t > 0.02 ? 1 : 0; K.slit.style.width = tip + "px"; K.slit.style.left = dir > 0 ? "0" : K.w - tip + "px";
}
// the hand: a swipe anywhere, the cut under the finger; a tap, or letting go past the middle, tears the rest
function _poByHand(P) {
    const K = P.pack, guide = _poEl("po-guide", "", K.p), hand = _poEl("po-hand", "", K.p); guide.style.top = K.cutY - 1 + "px"; hand.style.top = K.cutY + "px"; let gone = false; const away = () => { if (!gone) { gone = true; guide.remove(); hand.remove(); P.hint.classList.add("off"); } };
    return new Promise((ok, no) => {
        let on = null; const at = e => e.clientX - P.stage.getBoundingClientRect().left - (K.e._p.x - K.w / 2), done = () => { P.drag = null; away(); ok(); };
        P.drag = { stop: () => no(_PO_STOP), done,
            down: e => { on = { x: at(e), dir: 0 }; },
            move: e => { if (!on) return; const x = at(e); if (!on.dir) { if (Math.abs(x - on.x) < 9) return; on.dir = K.t > 0.02 ? K.dir : Math.sign(x - on.x); away(); }
                const t = _poClamp(on.dir > 0 ? x / K.w : 1 - x / K.w, 0, 1); if (t > K.t) { _poTear(K, t, on.dir); if (t > 0.02) _poRip(K); _poSpark(P, K.e._p.x - K.w / 2 + _poClamp(x, 0, K.w), K.e._p.y - K.h / 2 + K.cutY, 2, [K.light, "#ffffff"], { a: -1.57, w: 1.1, v: 260, l: 0.6, z: 0.7 }); } if (K.t > 0.82) done(); },
            up: tap => { const w = on; on = null; if ((w && !w.dir && tap) || K.t > 0.45) done(); } };
    });
}
// its sounds (js/sfx.js sfxPack); the foil's once a pack, as the cut begins
function _poSfx(id) { if (typeof sfxPack === "function") sfxPack(id); }
function _poRip(K) { if (K.heard) return; K.heard = true; _poSfx("tear"); }
async function _poTorn(P) {
    _poRip(P.pack); const K = P.pack, from = K.t, t0 = _cdNow(), ms = P.calm ? 40 : 260 * (1 - from) + 60;
    await new Promise((ok, no) => { const f = () => { if (P.over) return no(_PO_STOP); const q = _poClamp((_cdNow() - t0) / ms, 0, 1); _poTear(K, from + (1 - from) * q, K.dir); if (q < 1) requestAnimationFrame(f); else ok(); }; f(); });
    const strip = _poEl("po-strip", "", K.e); strip.style.height = K.cutY + "px"; for (const s of K.segs) strip.appendChild(s); K.slit.style.opacity = 0; K.open = true;
    strip.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + K.dir * K.w * 0.7 + "px," + -K.h * 0.5 + "px) rotate(" + K.dir * 70 + "deg)", opacity: 0 }], { duration: P.calm ? 1 : 620, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
    _poSpark(P, K.e._p.x, K.e._p.y - K.h / 2 + K.cutY, 46, [K.light, "#ffffff", P.a], { a: -1.57, w: 1, v: 640, sx: K.w * 0.45, l: 1.1 });
}

// ── where things go ──
const _poWide = P => P.w > P.h * 1.05;
function _poGrid(P, n, y0, y1, two) {   // n cards as big as fit between y0 and y1, a line of words under each and its button (js/newcards.js)
    const O = PACK_OPEN, gap = Math.max(14, P.w * 0.02) + (two ? 26 : 0), tag = n > O.many ? 36 : (two ? 74 : 50) + 46; let b = null;
    for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min((P.w - 32 - gap * (c - 1)) / c / O.W, ((y1 - y0) / r - tag) / O.H, 0.98); if (!b || s > b.s + 0.004) b = { s, c, r }; }
    const out = [], rh = b.s * O.H + tag, y = (y0 + y1) / 2 - rh * b.r / 2; for (let i = 0; i < n; i++) { const row = Math.floor(i / b.c), inRow = Math.min(b.c, n - row * b.c); out.push({ x: P.w / 2 + (i % b.c - (inRow - 1) / 2) * (b.s * O.W + gap), y: y + row * rh + b.s * O.H / 2, s: b.s, r: 0, o: 1 }); } return out;
}
function _poChipRow(P, chips, y, k) {   // the chips in a row, its middle the screen's; smaller when they do not fit (a chip is placed by its left edge)
    const gap = 10, ws = chips.map(c => c.offsetWidth * k), sum = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, ws.length - 1); if (sum > P.w - 24 && k > 0.5) return _poChipRow(P, chips, y, k * Math.min(0.97, (P.w - 24) / sum));
    let x = (P.w - sum) / 2; return chips.map((c, i) => { const w = c.offsetWidth, at = { x: x - w * (1 - k) / 2, y, s: k, r: 0, o: 1 }; x += ws[i] + gap; return at; });
}
function _poSay(P, big, small, y) { const h = P.hint; h.textContent = ""; if (big) h.appendChild(document.createTextNode(big)); if (small) h.appendChild(_cdEl("small", null, small)); h.classList.toggle("off", !big && !small); if (y !== undefined) h.style.top = y + "px"; }

// ── THE OPENING ──
async function _poRun(P) {
    const O = PACK_OPEN, K = P.pack, to = Object.assign({}, K.e._p), from = P.rv.from;
    _poPut(K.e, from ? { x: from.x - P.ox, y: from.y - P.oy, s: from.w / K.w, r: 4 } : { y: -K.h, r: -8, s: 0.9 }); K.e.style.visibility = "hidden";
    await P.ready; if (P.over) throw _PO_STOP; K.e.style.visibility = "";
    await _poGo(P, K.e, to, 620, { easing: "cubic-bezier(.2,1.3,.4,1)" }); _poPut(K.e, { r: 0 }); K.shine.firstChild.animate([{ transform: "translateX(-45%)" }, { transform: "translateX(45%)" }], { duration: 900, easing: "ease-in-out" });
    P.at = "pack"; _poSay(P, "SWIPE ACROSS THE TOP", "TO TEAR IT OPEN", K.e._p.y + K.h / 2 + 14); await _poByHand(P); _poSay(P); await _poTorn(P); P.at = "out";
    const wide = _poWide(P), foot = wide ? 150 : 210, mid = { x: P.w / 2, y: (P.h - foot) / 2 - 8 }, big = _poClamp((P.h - foot - 86) / O.H, 0.5, 1.2), top = K.e._p.y - K.h / 2, cards = P.cards, chips = P.chips, n = cards.length, out = [];
    const stack = j => ({ x: mid.x - j * 10, y: mid.y - j * 7, s: big * 0.94, r: j * -1.6, o: 1 });
    cards.forEach((c, i) => { c.style.visibility = ""; c.style.zIndex = 5; _poPut(c, { x: P.w / 2 + (i - n / 2) * 2, y: K.e._p.y + 10, s: K.w * 0.84 / O.W, o: 1 }); });
    // its energy flies out first, and is counted along the foot
    const co = !!P.of.maker, row = _poChipRow(P, chips, P.h - (wide ? co ? 66 : 46 : co ? 68 : 56), wide ? 0.9 : 0.85);
    chips.forEach((c, i) => { _poPut(c, { x: P.w / 2 - c.offsetWidth / 2, y: top + 20, s: 0.4, o: 0 }); c.style.zIndex = 8;
        out.push(_poGo(P, c, { x: P.w / 2 + (i - (chips.length - 1) / 2) * 120 - c.offsetWidth / 2, y: Math.max(40, top - 60 - 20 * (i % 2)), s: 1, o: 1 }, 340, { delay: i * 90 }).then(() => _poGo(P, c, row[i], 420, { easing: "cubic-bezier(.5,0,.2,1)" })).then(() => { _poSfx("energy"); _poSpark(P, row[i].x + 40, row[i].y, 6, [c._c, "#ffffff"], { v: 200, l: 0.5 }); })); });
    // its cards rise out of it; it drops away
    cards.forEach((c, i) => out.push(_poGo(P, c, { y: K.e._p.y - K.h * 0.24 }, 460, { delay: 120 }).then(() => _poGo(P, c, stack(i), 420))));
    out.push(_poWait(P, 420).then(() => _poGo(P, K.e, { y: P.h + K.h, r: 5 }, 480, { easing: "cubic-bezier(.6,0,.9,.4)" }))); await Promise.all(out); K.e.remove();
    const side = (P.w - O.W * big) / 2, ts = wide ? _poClamp((side - 60) / 2 / O.W, 0.18, 0.46) : 0.24, left = Math.ceil((n - 1) / 2), tray = i => wide ? { x: i < left ? side / 2 + (i - (left - 1) / 2) * (O.W * ts + 18) : P.w - side / 2 + (i - left - (n - 2 - left) / 2) * (O.W * ts + 18), y: mid.y, s: ts, r: 0 } : { x: P.w / 2 + (i - (n - 1) / 2) * O.W * ts * 1.16, y: P.h - 160, s: ts, r: 0 };
    for (let i = 0; i < n; i++) {
        const c = cards[i], it = c._it, hot = i === n - 1 && it.bars >= O.hot, col = it.col || _poCol(it.bars), y = mid.y + big * O.H / 2;
        P.at = "card" + i;
        if (hot) { P.ov.classList.add("tense"); c.classList.add("hot"); _poSay(P, "LAST CARD", "TAP TO FLIP IT", y + 12); } else if (!i) _poSay(P, "TAP TO FLIP", "", y + 12);
        if (!i || hot) await _poTap(P); _poSay(P); c.style.zIndex = 12;
        if (hot) { await _poGo(P, c, { x: mid.x, y: mid.y + 8, s: big * 0.86, r: 0 }, 240); c.classList.remove("hot"); P.ov.classList.remove("tense"); }
        _poSfx(hot ? "rare" : "flip"); const f = _poFlip(P, c, hot ? 620 : 380, hot ? 204 : 192), g = _poGo(P, c, { x: mid.x, y: mid.y, s: big, r: 0 }, hot ? 560 : 340, { easing: "cubic-bezier(.2,1.5,.4,1)" }); await _poWait(P, hot ? 300 : 170);
        _poSpark(P, mid.x, mid.y, 6 + (it.bars - 1) * 34, [col, "#ffffff"], { v: 120 + it.bars * 240, sx: O.W * big * 0.4, sy: O.H * big * 0.4, l: 0.6 + it.bars * 0.2 }); if (it.bars >= O.hot) { _poWave(P, mid.x, mid.y, col); _poWave(P, mid.x, mid.y, "#ffffff", 900, 8); }
        await Promise.all([f, g]); _poTagOn(P, c, 1 / big); _poShine(P, c); for (let j = i + 1; j < n; j++) _poLet(_poGo(P, cards[j], stack(j - i - 1), 260));
        if (!i && n > 1) _poSay(P, "", "TAP FOR THE NEXT CARD", y + 48 + c._low * big);
        await _poTap(P); _poSay(P); if (i < n - 1) { c._tag.style.opacity = 0; c._tagged = false; c.style.zIndex = 6; _poLet(_poGo(P, c, tray(i), 330, { easing: "cubic-bezier(.4,0,.2,1)" })); await _poWait(P, 90); }
    }
    await _poSpread(P);
}
// the end: every card big, the energy under them
async function _poSpread(P, ms) {
    P.at = "spread"; P.ov.classList.remove("tense"); P.skip.classList.add("off"); _poSay(P); const O = PACK_OPEN, cards = P.cards, chips = P.chips, use = chips.length && cards.length <= O.many ? 50 : 0, row = chips.length ? P.of.maker ? 124 : 78 : 0, g = _poGrid(P, cards.length, P.rv.got ? 64 : 8, P.h - 88 - row - use, cards.some(c => c._it.n > 1)), at = _poChipRow(P, chips, P.h - 88 - use - row / 2 + 2, 1), done = [];
    P.ov.classList.toggle("many", cards.length > O.many);
    cards.forEach((c, i) => { c.style.visibility = ""; c.style.zIndex = 5; c.classList.remove("hot"); _poFaceUp(c); _poTagOn(P, c, _poClamp(0.74 / g[i].s, 0.8, 2.2)); done.push(_poGo(P, c, g[i], ms || 520, { delay: i * 40 })); });
    chips.forEach((c, i) => done.push(_poGo(P, c, at[i], ms || 480, { delay: i * 40 }))); await Promise.all(done); cards.forEach(c => _poShine(P, c)); P.at = "end"; P.done = true; _poEnd(P);
}
function _poEnd(P) {   // what to do next
    const rv = P.rv, pack = P.of, box = rv.box, more = _cdRevealQueue.length, B = (t, fn, main) => { const b = _cdEl("button", "po-act" + (main ? " main" : ""), t); b.type = "button"; _cdClick(b, () => fn(b)); P.acts.appendChild(b); if (typeof shardMarks === "function") shardMarks(b); return b; };
    const buy = (label, why, fn) => { let armed = 0; if (why) return; B(label, b => { if (_cdNow() < armed) { fn(); return; } armed = _cdNow() + PACK_OPEN.arm; b.textContent = "TAP AGAIN · " + label.replace(/^.*(◆\d+)$/, "$1"); if (typeof shardMarks === "function") shardMarks(b); b.classList.add("armed"); }, true); };   // (two taps, as every price on the sheet; not shown when it cannot be paid)
    P.acts.textContent = "";
    if (more) { B("NEXT PACK · " + (box ? box.i + 1 + " OF " + box.n : more + " MORE"), () => _cdRevealClose(), true); if (box && box.all) B("OPEN THE REST", () => _poRest(P)); }
    else if (box && box.all && !rv.whole) { B("SEE ALL " + box.n + " PACKS", () => _poRest(P), true); B("DONE", () => _cdRevealClose()); }
    else { if (rv.shop) { if (rv.whole) buy("OPEN ANOTHER BOX · ◆" + shopBoxPrice(pack), shopBoxWhyNot(pack), () => { _cdBuyBox(pack); cardsRender(true); }); else buy("OPEN ANOTHER · ◆" + packPrice(pack), equipPackWhyNot(pack), () => { _cdBuyPack(pack); cardsRender(true); }); } B("DONE", () => _cdRevealClose(), !P.acts.firstChild); }
    if (!more) { const e = newCardsKeys(P).some(k => deckKeyKind(k)) ? newCardEditBtn("po-act", () => newCardsKeys(P)) : null; if (e) P.acts.insertBefore(e, P.acts.lastChild); }   // (EDIT DECK, before DONE; not with a pack of a box still shut)
    newCardsUnder(P); if (rv.title) _poSay(P, rv.title, "", 10);
    P.acts.classList.remove("off");
}
function _poRest(P) { const b = P.rv.box; _cdRevealQueue = []; _cdReveal = { pack: P.rv.pack, ids: [].concat.apply([], b.all.map(r => r.ids)), energy: [].concat.apply([], b.all.map(r => r.energy)), fresh: [], dupes: [], box: b, whole: true, shop: P.rv.shop }; cardsRender(true); }   // (all of the box's packs in one view)
async function _poZoom(P, c) {
    if (P.up) { const z = P.up; P.up = null; newCardsLift(P, null); P.scrim.classList.remove("on"); P.acts.classList.remove("off"); P.ov.classList.toggle("many", P.cards.length > PACK_OPEN.many); z._tag.style.setProperty("--ts", z._ts || "1"); await _poGo(P, z, z._home, 220); z.style.zIndex = 5; return; }
    if (!c) return; P.up = c; newCardsLift(P, c); c._home = Object.assign({}, c._p); c._ts = c._tag.style.getPropertyValue("--ts"); c._tag.style.setProperty("--ts", "0.8"); c.style.zIndex = 26; P.scrim.classList.add("on"); P.acts.classList.add("off"); P.ov.classList.remove("many"); await _poGo(P, c, { x: P.w / 2, y: P.h / 2 - 52, s: Math.min(1.25, (P.h - 158) / PACK_OPEN.H, (P.w - 40) / PACK_OPEN.W), r: 0 }, 260);   // (over its buttons: js/newcards.js newCardsLift)
}
function _poSkip(P) {   // straight to the end: what was moving is let go, and the cards go to their places
    if (P.over || P.done || P.at === "spread") return; const Q = _poStart(P.ov, P.rv, true); return Q;
}

// one opening begun in the overlay (skip: at its end); the one before it is stopped
function _poStart(ov, rv, skip) {
    packOpenStop(); const pack = rv.got ? { id: "", name: rv.title, maker: "" } : equipPackById(rv.pack) || EQUIP_PACK, calm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, a = PACK_OPEN.light[pack.id] || "#7fd8ff";
    ov.textContent = ""; ov.className = "cr-overlay po"; ov.style.setProperty("--a", a);
    _poEl("po-room", '<div class="po-beam"></div><div class="po-floor"></div><div class="po-dark"></div>', ov).setAttribute("aria-hidden", "true");
    const stage = _poEl("po-stage", "", ov), P = { ov, stage, rv, of: pack, a, calm, live: new Set(), items: [], sparks: [], dots: {}, raf: 0, over: false, tap: null, drag: null, up: null, done: false, at: "in", w: 0, h: 0, ox: 0, oy: 0 }; _po = P;
    P.clock = _poEl("po-clock", "", stage); P.hint = _poEl("po-hint off", "", stage); P.scrim = _poEl("po-scrim", "", stage); P.acts = _poEl("po-acts off", "", stage);
    const cv = document.createElement("canvas"); cv.className = "po-fx"; stage.appendChild(cv); P.cx = cv.getContext && cv.getContext("2d");
    if (rv.box && !rv.whole) stage.appendChild(_cdEl("div", "po-left", pack.name + " · " + rv.box.i + " OF " + rv.box.n)); P.skip = _cdEl("button", "po-act po-skip", "SKIP"); P.skip.type = "button"; _cdClick(P.skip, () => _poSkip(P)); stage.appendChild(P.skip);
    const two = !rv.got && _poTwo(rv), its = rv.got ? rv.got.map(newCardItem).filter(Boolean).sort((a, b) => b.bars - a.bars) : (two ? _poPairs : _poCards)(rv, rv.whole ? [] : _cdRevealQueue); if (rv.whole) its.sort((x, y) => y.bars - x.bars); const light = two ? a : _poCol(Math.max.apply(null, its.map(i => i.bars)));
    const begin = () => {
        const r = stage.getBoundingClientRect(); P.w = Math.round(r.width) || (typeof innerWidth === "number" ? innerWidth : 1180); P.h = Math.round(r.height) || (typeof innerHeight === "number" ? innerHeight : 820); P.ox = r.left; P.oy = r.top; P.K = Math.min(1.5, (typeof devicePixelRatio === "number" && devicePixelRatio) || 1); cv.width = P.w * P.K; cv.height = P.h * P.K;
        P.cards = its.map(it => _poCard(P, it, rv.whole)); P.cards.slice().reverse().forEach(c => stage.insertBefore(c, P.hint)); P.chips = (two ? [] : _poEnergy(rv.energy || [])).map(([el, n]) => _poChip(P, el, n));
        P.ready = Promise.race([Promise.all(Array.from(ov.querySelectorAll("img")).filter(i => !i.complete).map(i => new Promise(ok => { i.onload = i.onerror = ok; })).concat([pack.id, "back"].map(n => { packOpenWarm(); const i = _poWarm[n]; return !i || i.complete ? 0 : new Promise(ok => { i.addEventListener("load", ok); i.addEventListener("error", ok); }); }))), new Promise(ok => setTimeout(ok, 2500))]);   // (its pictures, two and a half seconds at most)
        P.cards.forEach(c => { _poPut(c, { x: P.w / 2, y: P.h * 0.42, s: 0.4, o: 0 }); c.style.visibility = "hidden"; }); P.chips.forEach(c => _poPut(c, { x: P.w / 2, y: P.h * 0.7, o: 0 }));
        const end = skip || rv.whole || rv.got; if (!end) _poPack(P, pack.id, light); else P.skip.classList.add("off");
        (end ? P.ready.then(() => { if (P.over) throw _PO_STOP; return _poSpread(P, 280); }) : _poRun(P)).catch(e => { if (e === _PO_STOP || P.over) return; console.error("the pack's opening stopped", e); if (!end) _poStart(ov, rv, true); });   // (a fault never leaves you with nothing: its cards, at once)
    };
    P.begin = begin; if (ov.isConnected) begin(); else Promise.resolve().then(() => { if (!P.over) begin(); });   // (laid out once it is on the page: js/cardsui.js puts it there right after)
    if (typeof ResizeObserver !== "undefined") { P.ro = new ResizeObserver(() => setTimeout(() => { if (P.over || !P.w || !stage.isConnected) return; const r = stage.getBoundingClientRect(); if (Math.abs(r.width - P.w) < P.w * 0.1 && Math.abs(r.height - P.h) < P.h * 0.15) return;   // (a bar of the browser's come or gone moves nothing)
         _poStart(ov, rv, P.at !== "in" && P.at !== "pack"); }, 0)); P.ro.observe(stage); }   // (the iPad turned: laid out again, from where you were: the pack still shut, or its cards. After the observer, never inside it: begun again there, it told the browser of a new size without end, which the page took for a crash; 2027-01-01)
    return P;
}
function packOpenStop() {
    const P = _po; if (!P) return; _po = null; P.over = true; if (P.ro) P.ro.disconnect(); if (P.raf) cancelAnimationFrame(P.raf); if (P.tap) P.tap.no(); if (P.drag) P.drag.stop(); for (const a of Array.from(P.live)) a.cancel(); P.live.clear();
}
// the overlay (js/cardsui.js _cdRevealBox puts it in the sheet)
function packOpenBox(rv) {
    const ov = _cdEl("div", "cr-overlay po"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "A PACK OPENED"); let press = null;
    const at = e => { const P = _po; return P && P.ov === ov ? P : null; }, button = e => e.target && e.target.closest && e.target.closest("button");
    ov.addEventListener("pointerdown", e => { const P = at(); if (!P || button(e)) return; press = { x: e.clientX, y: e.clientY }; if (P.drag) { try { ov.setPointerCapture(e.pointerId); } catch (x) { /* not a pointer it knows */ } P.drag.down(e); } });
    ov.addEventListener("pointermove", e => { const P = at(); if (!P) return; if (P.drag) P.drag.move(e); _poTilt(P, e); });
    ov.addEventListener("pointercancel", () => { press = null; const P = at(); if (P && P.drag) P.drag.up(false); });
    ov.addEventListener("pointerup", e => { const P = at(); if (!P || !press) return; press = null; packOpenTap(e.clientX, e.clientY); });
    ov.addEventListener("click", e => e.stopPropagation());
    _poStart(ov, rv, false); return ov;
}
function _poTilt(P, e) { const K = P.pack; if (!K || P.calm || K.open) return; const x = _poClamp((e.clientX - P.ox) / P.w * 2 - 1, -1, 1), y = _poClamp((e.clientY - P.oy) / P.h * 2 - 1, -1, 1); K.p.style.transform = "rotateY(" + (x * 13).toFixed(1) + "deg) rotateX(" + (-y * 9).toFixed(1) + "deg)"; K.shine.firstChild.style.transform = "translateX(" + (x * 38).toFixed(1) + "%)"; }
// a finger lifted at (x, y): the next step; or what is moving ends; at the end a card is lifted up to read, or put back
function packOpenTap(x, y) {
    const P = _po; if (!P) return false; if (P.drag) { P.drag.up(true); return true; }
    if (P.done) { if (P.live.size) return false; const hit = P.up || P.cards.filter(c => Math.abs(x - P.ox - c._p.x) < PACK_OPEN.W * c._p.s / 2 && Math.abs(y - P.oy - c._p.y) < PACK_OPEN.H * c._p.s / 2).pop(); if (hit) _poLet(_poZoom(P, hit)); return !!hit; }
    if (P.tap) { P.tap.ok(); return true; }
    if (P.at !== "in" && P.at !== "pack") _poHurry(P); return true;
}
