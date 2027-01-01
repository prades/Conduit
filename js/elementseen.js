// ── HOW EACH ELEMENT EARNS ITS ENERGY, SEEN ON THE BATTLE SCREEN (docs/UI-STYLE.md, each element on the battle screen; the owner, 2027-01-01) ──
// "Each of the dynamics that is specific to each element should have a sleek incorporations with the UI". Of the drafts (design/ui/element-materials/6-the-other-ten.jpg), by question box: "Yes, on every tile" (the tag),
// "Only when it can happen" (the rest), "Build all ten", and a robot's side "Yes, the same" (what is in its hand stays hidden). NO RULE IS CHANGED HERE: the combos and the jobs are js/combos.js's, FREEZE js/freeze.js's.
//   THE TAG     on every creature's tile, both sides, in the word SPEED's place (its notches stay): BURN, DUMP 0/2, RECYCLE, COMBO, FREEZE, BLOCK, MOVE ONE, HEAL, STAND, LOAD 0/2; lit white once what you planned
//               will do it, beating while a combo is there to make, dull and EARNED once it has
//   THE CARDS   a tab on each card of your hand that would do it, played by a creature that may still earn: BURN, DUMP n, RECYCLE, MOVES, LOAD n (asked by the rules themselves: cardBattleMayPlace)
//   THE PILES   slime in the other side's discard pile (TOXIC), water or stone in its own side's (WATER, ROCK), on the DISC chip; the slime and the stone rise with the count
//   THE HEALTH  flowers on the health bar of each hurt teammate of a BLOOM creature: how much must come back; then how much did
//   THE FIELD   in 3D (view3d/elementmarks.js, from elSeenMarks): a shield round a CORE creature that blocks, cracked ground under a GROUND one that has not moved, nails round a SLOWED one a METAL one can finish, a live
//               wire from an ELECTRIC one to a SOAKED one, a hole where a FLUX one's push lands; while you plan, in words under each of yours (elSeenDraw)
// THE AGENT'S, PROVISIONAL: the words, colours and sizes; two tabs at most on a card, LOAD the last; with one of yours picked, its element's tabs and words alone; where a push lands is worked out from where its maker
// stands as you plan, so a creature that moves first can land it elsewhere. CARD_BATTLE.seen false: none of it, as before.
CARD_BATTLE.seen = true;
const EL_SEEN = {
    col: { fire: "#ff7a3e", toxic: "#7cf05a", water: "#5cbcff", electric: "#ffe63a", core: "#3decd0", flux: "#c08aff", blossom: "#ff94c8", ground: "#e8ba7c", rock: "#d9b36c", metal: "#cdd9f0", ice: "#a6e4ff" }, ink: "#10162a",
    word: { fire: "BURN", toxic: "DUMP", water: "RECYCLE", electric: "COMBO", core: "BLOCK", flux: "MOVE ONE", blossom: "HEAL", ground: "STAND", rock: "LOAD", metal: "COMBO", ice: "FREEZE" }, count: { rock: true },
    tabs: 2, again: 90, grown: 150, hole: 70 };   // (tabs: on one card; again: frames before the hand is asked anew with nothing changed; grown: how long a healed stretch stays in flower; hole: how long one stays open where a push landed: frames)
const _es = { at: -1, marks: [], tk: "", tat: 0, tabs: new Map(), holes: [], life: new WeakMap(), warm: false };
function elSeenOn() { return CARD_BATTLE.seen !== false && typeof comboOn === "function" && comboOn() && typeof uniformOn === "function" && uniformOn(); }
function _esSide(mine) { return mine ? _cbSquad().filter(u => u && u.isFollower !== false && _cbAlive(u)) : (_cb.foes || []).filter(_cbFoeOk); }
function _esOf(u) { return u && u.element && Object.prototype.hasOwnProperty.call(EL_SEEN.word, u.element) ? u.element : null; }
function _esNeed(el) { const J = COMBO_JOBS[el]; return J ? J.n : 0; }
function _esRec(u) { return u._cbJob && u._cbJob.k === _coKey() ? u._cbJob : null; }   // (this round's count; none begun here: nothing is written)
function elSeenOwed(u) { const el = _esOf(u), R = el && COMBO_JOBS[el] ? _esRec(u) : null; return !!el && !!COMBO_JOBS[el] && !(R && R.paid); }   // (its job, and not done yet this round)
function _esPlanned(u) {   // what the cards you placed on it this round add to its count, before END TURN counts them
    const el = u.element; if (!_cwPlanning() || !_coMine(u)) return 0; if (el === "water") return (_cb.coPicked || []).indexOf(u) >= 0 ? 1 : 0; if (el !== "rock" && el !== "fire" && el !== "toxic") return 0;
    let n = 0; for (const c of cardRound(_cb)) if (c.f === u) { const C = CARD_CHANCE[c.id]; n += el === "toxic" ? (C && C.attack && C.dump > 0 ? C.dump : 0) : comboCardN(el, c.id, c.way); } return n;   // (TOXIC: one that dumps as it is placed is counted already)
}
function _esFinishes(u, others) { return (COMBO_PAIRS[u.element] ? others : []).filter(t => comboReady(u, t)); }

// ── THE TAG ──
function elSeenTag(u) {   // { el, word, s }: s "" | "hot" a combo there is to make, or its block up | "set" what is planned will do it | "done"; null: no tag, and the tile says SPEED
    const el = elSeenOn() ? _esOf(u) : null, W = EL_SEEN.word[el]; if (!el || !comboTell(u)) return null;
    if (el === "ice") return freezeOn() ? freezeUsed(u) ? { el, word: "FROZEN", s: "done" } : { el, word: W, s: "" } : null;
    if (COMBO_PAIRS[el]) return { el, word: W, s: !(_coMine(u) && _cwPlanning() && _cbSpent(u)) && _esFinishes(u, _esSide(!_coMine(u))).length ? "hot" : "" };
    const R = _esRec(u), need = _esNeed(el); if (R && R.paid) return { el, word: "EARNED", s: "done" }; const n = (R ? R.n : 0) + _esPlanned(u);
    return { el, word: EL_SEEN.count[el] ? W + " " + Math.min(need, Math.floor(n + 1e-6)) + "/" + need : W, s: n >= need - 1e-6 && (EL_SEEN.count[el] || el === "fire" || el === "toxic" || el === "water") ? "set" : (el === "core" && _esBlocks(u)) || (el === "ground" && _cb.stoodHit && _cb.stoodHit.has(u)) ? "hot" : "" };
}
function _esBlocks(u) { return !!u._cbBlock || (_cwPlanning() && _coMine(u) && _cb.orders.some(o => o.f === u && o.kind === "block")); }
function _esIcon(el, n, col) { return typeof iconSVG === "function" ? iconSVG((typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[el]) || el, col || EL_SEEN.ink, n) : ""; }
function _esTags(L) {
    for (const c of L) { const T = c._coOf ? elSeenTag(c._coOf) : null, k = T ? T.word + "|" + T.s : ""; let b = c.querySelector(":scope > .un-elt"); if (!T) { if (b) { b.remove(); c.classList.remove("un-elq"); _esFit(c, null); } continue; } if (b && b._k === k) { if (b._at !== undefined && _cbF() - b._at > 40) { b._at = undefined; _esFit(c, b); } continue; }   // (once more, the lettering loaded by then)
        const pop = !!b && T.s === "done" && !/done$/.test(b._k); if (!b) { b = document.createElement("i"); c.appendChild(b); c.classList.add("un-elq"); } b._k = k; b.className = "un-elt" + (T.s ? " " + T.s : "") + (pop ? " pop" : "") + (T.word.length > 6 ? " long" : ""); b.style.setProperty("--e", EL_SEEN.col[T.el]);
        b.innerHTML = _esIcon(T.el, 11) + "<b>" + T.word + "</b>"; b.setAttribute("aria-label", T.s === "done" ? "Earned its energy this round" : "How it earns energy: " + T.word); b._at = _cbF(); _esFit(c, b); }
}
function _esFit(c, b) {   // a long name narrows until the tag has its room (measured where the tile lays them out: a beating tag grows over its edges)
    const nm = c.querySelector(".un-nm"); if (!nm || !nm.style) return; nm.style.transform = ""; if (!b || typeof document.createRange !== "function" || !(nm.offsetWidth > 0)) return; const g = document.createRange(); g.selectNodeContents(nm); const z = nm.getBoundingClientRect().width / nm.offsetWidth, w = g.getBoundingClientRect().width / (z || 1);
    const room = b.offsetLeft - 7 - nm.offsetLeft; if (w > room && room > 20) { nm.style.transformOrigin = "0 50%"; nm.style.transform = "scaleX(" + Math.max(0.6, room / w).toFixed(3) + ")"; }
}

// ── THE CARDS' TABS ── which cards of your hand would do a job that is still to be done, asked by the rules (nothing said, paid or moved)
function _esCardOf(el, id, u, live, own) {   // the tab's words on this card for u, or null
    const C = CARD_CHANCE[id], could = () => uniCardCould(u, id, live, own); if (!C) return null;
    if (el === "fire") return (comboCardN(el, id, cardWay(id)) > 0 && could()) || uniCardCheap(u, id, live) ? "BURN" : null;
    if (el === "toxic") return C.dump > 0 && could() ? "DUMP " + C.dump : null;
    if (el === "water") return C.recycle > 0 && _esPileN(_cb) > 0 && could() ? "RECYCLE" : null;
    if (el === "flux") return (C.push > 0 || C.pull > 0 || C.swap > 0 || C.phase) && could() ? "MOVES" : null;
    if (el === "rock") { const n = (C.dumpOwn || 0) + comboCardN(el, id, cardWay(id)); return n > 0 && could() ? "LOAD " + n : null; } return null;
}
const _ES_TABBED = ["fire", "toxic", "water", "flux", "rock"];   // (LOAD the last: nearly any card does it)
function elSeenTabs() {   // id → [[element, words], ...]; reckoned anew when something of it changes, and every second and a half
    const T = _cb.tc; if (!elSeenOn() || !_cwPlanning() || !T || !T.hand.length || (typeof _fzPicking === "function" && _fzPicking()) || (typeof cardSetupYours === "function" && cardSetupYours())) return new Map();
    const P = _cb.popPick, one = P && P.isFollower !== false && _coMine(P) ? P : null, S = _esSide(true).filter(u => (!one || u === one) && _ES_TABBED.indexOf(u.element) >= 0 && elSeenOwed(u) && (_esRec(u) ? _esRec(u).n : 0) + _esPlanned(u) < _esNeed(u.element));
    const fr = _cbF(), k = [_coKey(), _cb.orders.length, (_cb.tcPlaced || []).length, cardRound(_cb).length, T.hand.join(), T.way ? JSON.stringify(T.way) : "", _cb.en ? _cb.en.hand.length : 0, _esPileN(_cb), _cbStoreOf(_cb).length, S.map(u => u.evolved + _cbEnCount(u)).join()].join("|");
    if (k === _es.tk && fr >= _es.tat && fr - _es.tat < EL_SEEN.again) return _es.tabs; _es.tk = k; _es.tat = fr; const M = _es.tabs = new Map(); if (!S.length) return M;
    const live = (_cb.foes || []).filter(_cbFoeOk), L = S.map(u => [u, cardBattleCards(u)]);
    for (const id of new Set(T.hand)) for (const el of _ES_TABBED) { const q = M.get(id) || []; if (q.length >= EL_SEEN.tabs) break; for (const [u, own] of L) { const w = u.element === el ? _esCardOf(el, id, u, live, own) : null; if (w) { q.push([el, w]); M.set(id, q); break; } } }
    return M;
}
function _esCards() {
    const M = elSeenTabs(); for (const d of _cf.el.querySelectorAll(".cf-card.cf-hand")) { const q = d.dataset.kind === "chance" && !d.hasAttribute("data-dull") ? M.get(d.dataset.id) : null, k = q ? q.join("|") : ""; if ((d._esK || "") === k && (!k || d.querySelector(":scope > .cf-elt"))) continue; d._esK = k;
        const was = d.querySelector(":scope > .cf-elt"); if (was) was.remove(); if (!k) continue; const b = document.createElement("span"); b.className = "cf-elt"; b.innerHTML = q.map(([el, w]) => '<i style="--e:' + EL_SEEN.col[el] + '">' + _esIcon(el, 15) + w + "</i>").join(""); d.appendChild(b); }
}

// ── THE PILES ──
function _esPileN(H) { const D = H === _cb ? cardBattlePiles() : null; return D ? D.discard : H && H.tc && H.tc.used ? H.tc.used.length : 0; }
function elSeenPile(mine) {   // what stands in this side's discard pile: [[element, how full, 0 to 1], ...], two at most
    if (!elSeenOn() || (!mine && !_cb.rob)) return []; const H = mine ? _cb : _cb.rob, own = _esSide(mine), oth = mine && !_cb.rob ? [] : _esSide(!mine), out = [], most = (L, el) => { let k = -1; for (const u of L) if (u.element === el) { const R = _esRec(u); if (R && R.paid && !_cb.playing) continue; k = Math.max(k, Math.min(1, ((R ? R.n : 0) + _esPlanned(u)) / _esNeed(el))); } return k; };
    const t = most(oth, "toxic"); if (t >= 0 && (mine || t > 0 || [...elSeenTabs().values()].some(q => q.some(w => w[0] === "toxic")))) out.push(["toxic", t]);   // (yours: once a card of your hand, or one placed, can dump. A robot's hand is its own: while its creature may still earn)
    if (_esPileN(H) > 0 && own.some(u => u.element === "water" && elSeenOwed(u))) out.push(["water", 0.75]); const r = most(own, "rock"); if (r >= 0) out.push(["rock", r]); return out.slice(0, 2);
}
function _esPiles() {
    for (const [mine, q] of [[true, ".un-you"], [false, ".un-rob"]]) { const c = _cf.el.querySelector(q + ' .un-chipx[data-u="disc"]'); if (!c) continue; const L = elSeenPile(mine), k = L.map(p => p[0]).join(); let b = c.querySelector(":scope > .un-mat"); if (!L.length) { if (b) { b.remove(); c.classList.remove("un-matq"); } continue; }
        if (!b || b._k !== k) { if (b) b.remove(); b = document.createElement("i"); b._k = k; b.className = "un-mat"; b.innerHTML = L.map(([el]) => '<i class="m-' + el + '" style="--e:' + EL_SEEN.col[el] + '"><em style="background-image:url(' + imgSrc("img/fx/pile-" + el + ".png") + ')"></em></i>' + (el === "toxic" ? '<u style="background-image:url(' + imgSrc("img/fx/pile-drips.png") + ')"></u>' : "")).join(""); c.insertBefore(b, c.firstChild); c.classList.add("un-matq"); }
        L.forEach(([el, n]) => { const m = b.querySelector(".m-" + el), v = n.toFixed(2); if (m && m._l !== v) { m._l = v; m.style.setProperty("--l", v); const u = el === "toxic" ? b.querySelector("u") : null; if (u) u.style.setProperty("--l", v); } }); }
}

// ── THE HEALTH BARS ──
const _ES_FLOWER = '<svg viewBox="-10 -10 20 20" aria-hidden="true">' + [0, 72, 144, 216, 288].map(a => '<ellipse cx="0" cy="-5.2" rx="3.4" ry="4.6" transform="rotate(' + a + ')" fill="' + (a % 144 ? "#ffc4e0" : "#ff7fbd") + '" stroke="#8a2458" stroke-width=".8"/>').join("") + '<circle r="2.5" fill="#ffe27a" stroke="#a8641a" stroke-width=".7"/></svg>';
function elSeenHeal(u) {   // the stretch of u's health bar in flower, [from, to] of 0 to 1, or null: what must come back to earn; once healed, what did
    const at = _cbF(), k = Math.max(0, Math.min(1, u.health / u.maxHealth)); let R = _es.life.get(u); if (!R || R.f !== (_cb.fights || 0)) _es.life.set(u, R = { f: _cb.fights || 0, k, from: 0, to: 0, until: 0 });
    const own = _esSide(_coMine(u)).filter(b => b !== u && b.element === "blossom"); if (k > R.k + 1e-4 && own.length) { R.from = R.until > at ? Math.min(R.from, R.k) : R.k; R.to = k; R.until = at + EL_SEEN.grown; } R.k = k;
    if (at < R.until && R.to > R.from) return [R.from, Math.min(R.to, k)]; return k > 0 && k < 1 - 1e-4 && own.some(elSeenOwed) ? [k, Math.min(1, k + Math.max(COMBO.heal, 0.05))] : null;
}
function _esHealth(L) {
    for (const c of L) { const u = c._coOf, h = u ? c.querySelector(".un-hp") : null; if (!h) continue; const r = elSeenHeal(u), k = r ? r.map(v => Math.round(v * 200) / 2).join() : ""; let b = h.querySelector(":scope > .un-flw"); if (!k) { if (b) { b.remove(); h.classList.remove("flw"); } continue; } if (b && b._k === k) continue; h.classList.add("flw");
        if (!b) { b = document.createElement("i"); b.className = "un-flw"; b.innerHTML = "<s></s>" + _ES_FLOWER.repeat(3); h.appendChild(b); } b._k = k; b.style.left = (r[0] * 100).toFixed(1) + "%"; b.style.width = Math.max(5, (r[1] - r[0]) * 100).toFixed(1) + "%"; }
}
function elSeenSync() {   // (js/battleui.js uniSync, each frame of the battle screen)
    if (!_cf || !_cf.el || !_cf.el.querySelectorAll) return; const L = [..._cf.el.querySelectorAll(".cf-squad .cf-chip.un:not(.un-you), .un-col > .un-foe")]; _esTags(L); _esCards(); _esPiles(); if (elSeenOn()) _esHealth(L); else for (const b of _cf.el.querySelectorAll(".un-flw")) b.remove();
}

// ── THE FIELD ──
function elSeenHole(u, x, y) { if (u && u.element === "flux" && elSeenOn()) { _es.holes = _es.holes.filter(h => _cbF() - h.at < EL_SEEN.hole && _cbF() >= h.at); _es.holes.push({ u, x, y, at: _cbF() }); } }   // (js/combos.js: one of FLUX's pushes, pulls or swaps left a creature here)
function elSeenPushTo(u, t, n, pull) {   // where u's push or pull of n hexes would leave t, from where everyone stands now (js/cardbattle.js _cbPushes' steps): [x, y], or null: it stays
    const s = _cb.slots.get(t); if (!s || !(n > 0) || t.isBoss || t.bodyR > 0 || t._cbBlock || t._tsRoot) return null; let left = Math.ceil(n); if (typeof equipSubclassOf === "function" && equipSubclassOf(t) === "golem") left--; const G = _cbGrid(t, true); if (!G) return null;   // (BLOCKING or ROOTED it holds its hex; a GOLEM goes a hex less)
    const a = _cbSq(u), c0 = cardHex(s.x, s.y), to = pull ? cardHex(a[0], a[1]) : null, d = [c0[0] - a[0], c0[1] - a[1]], m = Math.hypot(d[0], d[1]); if (!(m > 1e-6)) return null; let x = c0[0], y = c0[1];
    for (; left > 0; left--) { let b = null, bd = -Infinity; for (const c of cardHexNb(x, y)) { const v = to ? -Math.hypot(c[0] - to[0], c[1] - to[1]) : ((c[0] - x) * d[0] + (c[1] - y) * d[1]) / m; if (v > bd + 1e-9) { bd = v; b = c; } } if (!b || !G.open(x, y, b[0], b[1])) break; x = b[0]; y = b[1]; }
    return Math.abs(x - c0[0]) + Math.abs(y - c0[1]) > 1e-6 ? [x, y] : null;
}
function _esPlanHoles(u) {   // FLUX, while you plan: the cards on its attack that push or pull, and the one it goes for
    const o = _cb.orders.find(q => q.f === u && q.target && !q.target.tile && _cb.slots.has(q.target)), t = o ? o.target : null; if (!t || t === u || _coMine(t)) return []; let push = 0, pull = 0;
    for (const c of cardRound(_cb)) if (c.f === u) { const C = cardWayCard(c.id, c.way); if (C && C.attack) { push += C.push || 0; pull += C.pull || 0; } } const p = push ? elSeenPushTo(u, t, push, false) : pull ? elSeenPushTo(u, t, pull, true) : null; return p ? [{ kind: "hole", u, x: p[0], y: p[1], mine: true }] : [];
}
function elSeenMarks() {   // (view3d/gamemap.js, for view3d/elementmarks.js) what stands on the field: { kind, u, ... }, once a frame
    if (!elSeenOn()) return null; const at = _cbF(); if (_es.at === at) return _es.marks; _es.at = at; const out = _es.marks = [], plan = _cwPlanning(); out.calm = typeof _uniFlyCalm === "function" && _uniFlyCalm();
    for (const mine of [true, false]) { if (!mine && !_cb.rob) break; const own = _esSide(mine), oth = _esSide(!mine), nailed = new Set(); for (const u of own) { const el = _esOf(u), s = _cb.slots.get(u); if (!el || !s) continue;
        if (el === "core" && elSeenOwed(u) && _esBlocks(u)) out.push({ kind: "dome", u, mine });
        else if (el === "ground" && elSeenOwed(u) && _cb.stood && _cb.stood.get(u) === s.x + "," + s.y && !(plan && mine && _cbPlanSq(u))) out.push({ kind: "plate", u, x: s.x, y: s.y, hit: !!_cb.stoodHit && _cb.stoodHit.has(u), mine });
        else if (el === "electric" || el === "metal") { if (plan && mine && _cbSpent(u) && !_cbHasOrder(u)) continue; const o = plan && mine ? _cb.orders.find(q => q.f === u && !q.step) : null; if (o && !(o.target && _cb.slots.has(o.target))) continue;   // (told to do something else: no wire from it)
            for (const t of _esFinishes(u, oth)) { if (o && o.target !== t) continue; if (el === "electric") out.push({ kind: "wire", u, to: t, mine }); else if (!nailed.has(t)) { nailed.add(t); out.push({ kind: "nails", u: t, by: u, mine }); } } }
        else if (el === "flux" && plan && mine && elSeenOwed(u)) out.push(..._esPlanHoles(u)); } }
    for (const h of _es.holes) if (at >= h.at && at - h.at < EL_SEEN.hole) out.push({ kind: "hole", u: h.u, x: h.x, y: h.y, mine: _coMine(h.u), age: (at - h.at) / EL_SEEN.hole }); return out;
}
const _ES_SAY = { dome: ["BLOCK A HIT", "+1 CORE ENERGY"], plate: ["TAKE A HIT AND STAY", "+1 GROUND ENERGY"], wire: ["SOAKED: IT CONDUCTS", "+25% DAMAGE, +1 ELECTRIC ENERGY"], nails: ["SLOWED: PINNED", "+25% DAMAGE, +1 METAL ENERGY"], hole: ["IT LANDS HERE", "+1 FLUX ENERGY"] };
function elSeenDraw(V) {   // (js/cardbattle.js cardBattleReticles) the words under each mark of yours, while you plan
    if (!V || !_cwPlanning()) return; const M = elSeenMarks(), P = _cb.popPick, one = P && P.isFollower !== false && _coMine(P) ? P : null, said = new Set(); if (!M || !M.length || (typeof _cbDrag !== "undefined" && _cbDrag)) return;
    const k = canvas.width / Math.max(1, canvas.clientWidth || canvas.width), face = typeof BATTLE_LOOK !== "undefined" && BATTLE_LOOK.face ? BATTLE_LOOK.face : '"GL Saira", system-ui, sans-serif'; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.lineJoin = "round";
    for (const m of M) { if (!m.mine || (one && (m.by || m.u) !== one)) continue; const on = m.kind === "wire" ? m.to : m.u, x = m.kind === "hole" ? m.x : on.x, y = m.kind === "hole" ? m.y : on.y, q = m.kind + x + "," + y; if (said.has(q)) continue; said.add(q);
        const L = cardBattleLift(x, y), a = V.screenNow(x, y, L), b = V.screenNow(x + 1, y, L); if (!a || !b || !Number.isFinite(a[0])) continue; const px = a[0], py = a[1] + Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.42, W = _ES_SAY[m.kind], el = (m.by || m.u).element;
        [[W[0], 13, EL_SEEN.col[el]], [W[1], 10.5, "#ffffff"]].forEach(([w, s, col], i) => { ctx.font = "italic 900 " + Math.round(s * k) + "px " + face; ctx.lineWidth = 4 * k; ctx.strokeStyle = "rgba(6,10,22,0.92)"; ctx.fillStyle = col; const yy = py + i * 15 * k; ctx.strokeText(w, px, yy); ctx.fillText(w, px, yy); }); }
    ctx.restore();
}
