// ── THE MONTAGE, AND BLOWS THAT READ (docs/BATTLE-LOOK.md §13; the owner, 2027-01-01) ──
// "The preliminary stage and the actions playing out will now include a new Yu-Gi-Oh! style montage style zoom in on the creature and the cards that they play and then how it zooms in on the creature buffed now with the
// cards and with the card in the background and then it goes into the normal battle screen with an inflection on the attacks we might need to increase that style on the attacks so that readable in the battlefield".
// WHEN          "Only the biggest plays": an Ultimate, a SETUP card (js/setupphase.js), an attack its cards make hit for double or more. "Yes, both sides".
// WHAT          "About 2 seconds": its cards slam down beside the creature, one after another; then the first is the wall behind it, the creature close and striking, lit by them, with what it does to the blow; then the battle
//               again. A tap skips it, and a round skipped (SKIP) has none. THE GAME STANDS STILL under it (js/game.js gameLoop asks battleHolds), so the creature is the world's own body (view3d/gameview.js montage) and
//               no second 3D picture is made, and a push a SETUP card made is seen after it, not under it.
// THE BLOWS     "Freeze when it hits" (HIT_STOP, with a shake and a flash), "Bigger attack effects" (view3d/impacts.js), "Dim everything else" (battleSpot), "Glow from its cards" (battleGlow).
// THE AGENT'S, PROVISIONAL: every time, size and strength here; what counts as double (the cards' own numbers, MODIFY, LATE BLOOM and the like, before the die); the words; that a player who asked for less motion
// (prefers-reduced-motion) gets no montage, no shake and no flash. Only on the uniform battle screen with the 3D view, the players'; CARD_BATTLE.montage false: none.
CARD_BATTLE.montage = "uniform";
const MONTAGE = { big: 2, in: 130, first: 210, gap: 170, close: 900, out: 1780, end: 2000, most: 4 };   // ms: the curtain in; the first card down; between two; the close-up; the flash back; over (each card past the first adds `gap`)
const HIT_STOP = { lead: 2, ms: 75, more: 130, big: 0.5, most: 3, shake: 7 };   // the blow's picture drawn `lead` frames first; then held `ms`, and up to `more` longer for one that takes `big` of its health; `most` a turn, each half the one before; px
const BATTLE_SPOT = { k: 0.58, r: 1.15, ult: 2, ease: 0.14, after: 34 };   // how dark the rest; how wide the lit part, in tiles' worth; an Ultimate's wider; how fast it comes; frames after the blow
let _mz = null, _hs = null, _mzCalm = null; const _bi = []; let _biN = 0, _bSpot = null;

function montageRule() { const v = CARD_BATTLE.montage; return v === true || (v === "uniform" && typeof uniformOn === "function" && uniformOn()); }
function _mzView() { return typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view ? VIEW3D.view : null; }
function _mzStill() { if (_mzCalm === null) _mzCalm = typeof matchMedia === "function" && !!(matchMedia("(prefers-reduced-motion: reduce)") || {}).matches; return _mzCalm; }
function _mzCol(u) { return (typeof cardArtElementColour === "function" && u && u.element && u.element !== "none" && cardArtElementColour(u.element)) || "#dfe8ff"; }

// ── IS THIS TURN ONE OF THE BIGGEST PLAYS? ── { u, side, kind, cards: [ids], by, name } or null
function montageBoost(u, t) {   // what its cards alone do to the blow it is about to land
    let by = 1; try { const M = u._cbModsOn; if (M && M.length) by *= _cbModsMerge(M, t, u, null).mult; by *= cardBattleSet3Mult(u, t); } catch (e) { return 1; } return by;
}
function montageCards(u) {   // the cards on its attack now, by id
    const L = (u._cbModsOn || []).map(C => _cbChanceId(C)).filter(Boolean); if (u._cbLateR === _cb.round && CARD_CHANCE.late_bloom && !L.includes("late_bloom")) L.push("late_bloom"); return L;
}
function montageOf(T) {
    if (!T || T.walk) return null; const foe = T.who === "foe", u = foe ? T.a : T.who === "act" ? T.f : null; if (!u || u.dead || (typeof player !== "undefined" && u === player)) return null;
    const cast = foe ? T.cast : T, ult = T.lost ? foe && T.lostWord === "SINKHOLE" : !!cast && cast.kind === "ult", cards = montageCards(u), side = foe ? "foe" : "you"; if (T.lost && !ult) return null;
    if (ult) { const d = typeof followerUltimate === "function" ? followerUltimate(u) : null; return { u, side, kind: "ult", cards, by: cards.length ? montageBoost(u, cast.target || u.currentTarget) : 1, name: String(T.lost ? T.lostWord : (d && d.name) || "ULTIMATE").toUpperCase() }; }
    const atk = foe ? !!cast || u._cbAtkRound === _cb.round : T.kind === "basic" || T.kind === "move"; if (!atk || !cards.length) return null;
    const by = montageBoost(u, foe ? (cast && cast.target) || u.currentTarget : T.target); if (!(by >= MONTAGE.big - 1e-6)) return null;
    return { u, side, kind: "boost", cards, by, name: cards.map(id => CARD_CHANCE[id].name).join(" + ") };
}
function montageTurn(T) {   // (js/cardbattle.js _cbTurnTick, a turn's first step)
    if (!T || T._mz || !_cb.playing || (T.who === "foe" && !T.a)) return false; T._mz = true; if (!montageRule()) return false; const M = montageOf(T); if (!M) return false;
    return _mzPlay(M);
}
function _mzPlay(M) { _cb.montages = (_cb.montages || 0) + 1; _cb.montaged = M; return typeof _simLive !== "undefined" && _simLive && montageShow(M); }   // (shown only in the game's own running loop, js/game.js gameLoop: a test that steps the game by hand, or a page with no picture, counts it and goes on)
function montageSetup(u, id, side) {   // a SETUP card has done its work (js/setupphase.js cardSetupTick)
    if (!montageRule() || !u || !CARD_CHANCE[id]) return false;   // (its picture: who plays it, js/cardplay.js; the creature's montage only where that one has no body to show)
    const M = { u, side, kind: "setup", cards: [id], by: 1, name: CARD_CHANCE[id].name }; _cb.montages = (_cb.montages || 0) + 1; _cb.montaged = M; return typeof cardPlayQueue === "function" ? cardPlayQueue(id, side, M) : false;
}

// ── THE PICTURE ──
function montageUp() { return !!_mz; }
function _mzUltFace(u) {   // its Ultimate's card: its species' border round the picture of it in use (img/ult)
    const w = typeof formCardOf === "function" ? formCardOf(u, "ult", "ULTIMATE") : null, d = typeof followerUltimate === "function" ? followerUltimate(u) : null, F = typeof cardShapeFace === "function" ? cardShapeFace(u, "ult", null) : null, pic = "img/ult/" + u.evolved + ".jpg";
    if (w && typeof cardFaceHTML === "function") return cardFaceHTML({ form: w, name: String((d && d.name) || "ULTIMATE").toUpperCase(), cost: typeof cardBattleCost === "function" ? cardBattleCost(u, "ult") : 0, pic, fx: F ? F.fx : "", target: F ? F.target : "", shape: F ? F.shape : "area" });
    return '<div class="mz-plain" style="background-image:url(' + pic + ')"></div>';
}
function _mzFaces(M) { const L = M.kind === "ult" ? [() => _mzUltFace(M.u)] : []; for (const id of M.cards) L.push(() => cardFaceHTML(tacticFaceModel(id))); return L.slice(0, MONTAGE.most).map(f => { try { return f(); } catch (e) { return ""; } }).filter(Boolean); }
function montageShow(M) {
    if (_mz) montageEnd(); const V = _mzView(), cv = typeof document !== "undefined" && document.getElementById ? document.getElementById("view3dCanvas") : null;
    if (!V || typeof V.montage !== "function" || !cv || !document.body || (typeof _cbRead !== "undefined" && _cbRead.skip) || _mzStill() || _mzOff()) return false;
    const faces = _mzFaces(M), el = (c, p, html) => { const e = document.createElement("div"); e.className = c; if (html !== undefined) e.innerHTML = html; p.appendChild(e); return e; }, s = M.side === "foe" ? -1 : 1;
    const back = el("mz mz-back " + M.side, document.body), front = el("mz mz-front " + M.side, document.body); for (const e of [back, front]) { e.style.setProperty("--mz", _mzCol(M.u)); e.setAttribute("aria-hidden", "true"); }
    const nm = typeof unitTypeLabel === "function" ? unitTypeLabel(M.u) : "", by = M.by >= 1.05 ? "\u00d7" + (Math.round(M.by * 100) / 100) + " DAMAGE" : "", who = M.side === "foe" && _cb.rob ? _cb.rob.name + " \u00b7 " + nm : nm;
    const E = { back, front, sky: el("mz-sky", back), rays: el("mz-rays", back), wall: el("mz-wall", back), cards: el("mz-cards", front), halo: el("mz-halo", back), txt: el("mz-txt", front), flash: el("mz-flash", front) };
    E.wallL = faces.map((h, i) => el("mz-card", E.wall, h)); E.cardL = faces.map(h => el("mz-card", E.cards, h)); E.rays.innerHTML = "<i></i>";
    const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); E.txt.innerHTML = "<small>" + esc(M.kind === "ult" ? who + " \u00b7 ULTIMATE" : M.kind === "setup" ? who + " \u00b7 SETUP" : who) + "</small><b" + (M.name.length > 16 ? ' class="long"' : "") + ">" + esc(M.name) + "</b>" + (by ? "<em>" + esc(by) + "</em>" : "");
    const more = Math.max(0, faces.length - 1) * MONTAGE.gap, now = _perfNow();
    _mz = { M, E, V, cv, s, n: faces.length, t0: now, skip: 0, close: MONTAGE.close + more, out: MONTAGE.out + more, end: MONTAGE.end + more, z: cv.style.zIndex, down: 0, seen: false };
    cv.style.zIndex = "9001"; front.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); montageSkip(); }); montageDraw(now);
    const mine = _mz, step = () => { if (_mz !== mine) return; const t = _perfNow(); if (!montageDraw(t)) return; requestAnimationFrame(step); }; requestAnimationFrame(step); return true;
}
function _mzOff() { try { return /[?&]montage=off\b/.test(location.search || ""); } catch (e) { return false; } }
function montageSkip() { const Z = _mz; if (!Z) return; const t = _perfNow() - Z.t0 + Z.skip; if (t < Z.out) Z.skip += Z.out - t; }   // (a tap: to the flash that brings the battle back)
function montageEnd() { const Z = _mz; if (!Z) return; _mz = null; Z.cv.style.zIndex = Z.z; for (const e of [Z.E.back, Z.E.front]) if (e.parentNode) e.parentNode.removeChild(e); }
const _mzE = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), _mzOutE = x => 1 - Math.pow(1 - x, 3);
function montageDraw(now) {   // its picture at a moment; false once it is over
    const Z = _mz; if (!Z) return false; const t = now - Z.t0 + Z.skip, E = Z.E, s = Z.s, W = window.innerWidth || 1180, H = window.innerHeight || 820, inE = _mzOutE(_mzE(t, 0, MONTAGE.in)), c = _mzOutE(_mzE(t, Z.close, Z.close + 260)), c2 = _mzE(t, Z.close, Z.out);
    if (t >= Z.end || !Z.cv.isConnected) { montageEnd(); return false; }
    if (t >= Z.out && !Z.over) { Z.over = true; Z.cv.style.zIndex = Z.z; E.back.style.display = "none"; E.cards.style.display = "none"; E.txt.style.display = "none"; }   // (the flash covers the screen: the battle goes on under it, battleHolds)
    const base = H / 315;   // (a card's own size is 225 by 315)
    E.flash.style.opacity = String(t < MONTAGE.in ? 0.85 * (1 - inE) : t >= Z.out ? 1 - _mzE(t, Z.out + 30, Z.end) : Math.max(0, 1 - Math.abs(t - Z.close) / 90) * 0.9);
    if (Z.over) return true;
    E.back.style.clipPath = inE < 1 ? (s > 0 ? "polygon(0 0," + (inE * 130).toFixed(1) + "% 0," + (inE * 130 - 30).toFixed(1) + "% 100%,0 100%)" : "polygon(" + (100 - inE * 130).toFixed(1) + "% 0,100% 0,100% 100%," + (130 - inE * 130).toFixed(1) + "% 100%)") : "none";
    E.rays.firstChild.style.transform = "translate(-50%,-50%) rotate(" + (t * 0.012).toFixed(2) + "deg) scale(" + (1 + 0.25 * c).toFixed(3) + ")"; E.rays.style.opacity = String(0.35 + 0.5 * c);
    // the cards: each comes down from over the picture, lands with a knock; then the first is the wall behind, the rest fanned beside it
    let knock = 0, down = 0; const big = Math.min(1.75, H * 0.66 / 315, W * 0.3 / 225);
    for (let i = 0; i < Z.n; i++) { const at = MONTAGE.first + i * MONTAGE.gap, x = _mzE(t, at - 150, at), k = x * x, q = E.cardL[i].style, mid = (i - (Z.n - 1) / 2);
        if (t >= at) { down++; knock = Math.max(knock, 1 - _mzE(t, at, at + 130)); } const px = W * (0.5 + s * 0.22) + mid * 225 * big * (Z.n > 2 ? 0.52 : 0.72), py = H * 0.5 + (i % 2 ? 14 : -6);
        q.opacity = String(x <= 0 ? 0 : Math.min(1, x * 2.5) * (1 - _mzE(t, Z.close, Z.close + 110))); q.zIndex = String(i + 1);
        q.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px) rotate(" + (s * (3 + mid * 7) + s * (1 - k) * 24).toFixed(2) + "deg) scale(" + (big * (1 + (1 - k) * 1.9)).toFixed(3) + ") translate(-50%,-50%)";
        const w = E.wallL[i].style, wk = base * (i ? 0.86 : 1.12) * (0.72 + 0.28 * c + 0.06 * c2), wx = W * (0.5 - s * 0.05) + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * W * 0.27 : 0);
        w.opacity = String(c * (i ? 0.55 : 0.8)); w.zIndex = String(9 - i); w.transform = "translate(" + wx.toFixed(1) + "px," + (H * 0.5).toFixed(1) + "px) rotate(" + (-s * 5 + (i ? (i % 2 ? 1 : -1) * 9 : 0)).toFixed(2) + "deg) scale(" + wk.toFixed(3) + ") translate(-50%,-50%)"; }
    if (down > Z.down) { Z.down = down; if (typeof sfx === "function") { sfx("modify", 0.9); sfx("crushing", 0.5); } }
    const sh = Math.sin(t * 0.09) * knock * 9, sh2 = Math.cos(t * 0.11) * knock * 7; E.cards.style.transform = "translate(" + sh.toFixed(1) + "px," + sh2.toFixed(1) + "px)";
    E.halo.style.opacity = String(0.25 + 0.75 * c); E.halo.style.transform = "translate(-50%,-50%) translate(" + (W * (0.5 - s * 0.24 * (1 - c) - s * 0.06 * c)).toFixed(1) + "px," + (H * 0.52).toFixed(1) + "px) scale(" + (0.9 + 0.5 * c + 0.05 * Math.sin(t * 0.02)).toFixed(3) + ")";
    const tx = _mzOutE(_mzE(t, Z.close + 60, Z.close + 240)); E.txt.style.opacity = String(tx); E.txt.style.transform = "translate(" + (-s * (1 - tx) * 180 - s * c2 * 14).toFixed(1) + "px,0)";
    // the creature: in from its side, then close, striking
    try { const a = _mzE(t, Z.close, Z.close + 330), r = Z.V.montage(Z.M.u, { side: s, t: t / 16.67, z: (1.02 - 0.12 * (1 - inE)) * (1 + 0.24 * c + 0.1 * c2) * (1 + 0.02 * knock), act: t < Z.close ? 0 : a < 0.5 ? a : 0.5 + (a - 0.5) * 1.0, x: -s * (0.46 * (1 - c) + 0.1 * c) - s * (1 - inE) * 1.1 + sh / W, y: -0.02 - 0.04 * c, turn: -0.28 * c - 0.1 * c2, low: 0.1 - 0.2 * c }); Z.seen = Z.seen || r; } catch (e) { if (typeof console !== "undefined" && console.warn) console.warn("the montage: " + e); montageEnd(); return false; }
    return true;
}

// ── FREEZE WHEN IT HITS, and the blow kept for the 3D view ── (js/cardbattle.js cardBattleHurt: every blow of a battle that takes health)
function battleBlow(t, source, dmg, element, hit) {
    if (_cb.phase !== "on" || !t || !(t.maxHealth > 0) || !(dmg > 0)) return; const T = _cb.turn, u = source ? hitSource(source) : null; if (!u || u === t || !T || (T.who !== "act" && T.who !== "foe")) return;
    let type = hit && hit.type ? hit.type : null; if (!type && u.isFollower && typeof dmgFormType === "function") type = dmgFormType(u, hit && hit.which ? hit.which : T.kind === "move" || (T.cast && T.cast.kind === "move") ? "alt" : "main");
    const f0 = _cbF(), share = Math.min(1, dmg / t.maxHealth), d = Math.hypot(t.x - u.x, t.y - u.y) || 1, same = _bi.find(b => b.t === t && f0 - b.at < 6); T.blowN = T.blowN || 0;
    if (same) { same.k = Math.max(same.k, share); return; }   // (many at once on one body are one burst)
    _bi.push({ id: ++_biN, t, x: t.x, y: t.y, el: u.element || "none", type: type || (element && element !== "none" ? "elemental" : "crushing"), col: _mzCol(u), k: share, at: f0, dx: (t.x - u.x) / d, dy: (t.y - u.y) / d, small: T.blowN > 2 }); if (_bi.length > 12) _bi.shift();
    if (T.blowN++ < HIT_STOP.most && montageRule() && !(typeof _cbRead !== "undefined" && _cbRead.skip)) { const ms = (HIT_STOP.ms + HIT_STOP.more * Math.min(1, share / HIT_STOP.big)) * Math.pow(0.5, T.blowN - 1); if (!_hs || ms > _hs.ms) _hs = { at: f0 + HIT_STOP.lead, ms, share, n: T.blowN }; T.hitStops = (T.hitStops || 0) + 1; }
}
function battleImpacts() { if (!montageRule() || _cb.phase !== "on") return null; const f0 = _cbF(); while (_bi.length && f0 - _bi[0].at > 40) _bi.shift(); return _bi; }
function _hsShake(h) {   // the picture knocked, and a flash over it, as it stops
    if (_mzStill()) return; const A = HIT_STOP.shake * (0.35 + 0.65 * Math.min(1, h.share / HIT_STOP.big)) / h.n;
    if (A >= 1.5) for (const id of ["view3dCanvas", "cavernCanvas"]) { const e = document.getElementById(id); if (e && e.animate) try { e.animate([[0, 0], [1, -0.6], [-0.8, 0.5], [0.5, 0.3], [-0.25, -0.2], [0, 0]].map(q => ({ transform: "translate(" + (q[0] * A).toFixed(1) + "px," + (q[1] * A).toFixed(1) + "px) scale(" + (1 + A / 500).toFixed(4) + ")" })), { duration: h.ms + 130, easing: "linear" }); } catch (e2) {} }
    if (h.share >= 0.25 && document.body) { const f = document.createElement("div"); f.className = "mz-hit"; document.body.appendChild(f); setTimeout(() => f.remove(), 260); }
}
function battleHolds(now) {   // (js/game.js gameLoop, each refresh) true while the game stands still for the montage or for a blow
    if (typeof cardPlayNext === "function" && cardPlayNext()) return cardPlayHolds(); if (_mz) return !_mz.over; if (typeof teamworkHolds === "function" && teamworkHolds(now)) return true; if (!_hs) return false; if (_cb.phase !== "on") { _hs = null; return false; }
    if (!_hs.t0) { if (_cbF() < _hs.at) return false; _hs.t0 = now; _hsShake(_hs); } if (now - _hs.t0 < _hs.ms) return true; _hs = null; return false;
}

// ── DIM EVERYTHING ELSE ── the attacker and the one it strikes while an attack plays, { a, b: [the two], r, k how dark }; eased in and out by the game's frames
function _bSpotNow() {
    const T = _cb.turn, f0 = _cbF(); if (!T || !_cb.playing || T.walk || (T.lost && T.lostWord !== "SINKHOLE") || _cb.phase !== "on") return null; const foe = T.who === "foe", u = foe ? T.a : T.who === "act" ? T.f : null; if (!u || u.dead) return null;
    const C = foe ? T.cast : T, atk = foe ? !!C || u._cbAtkRound === _cb.round : T.kind === "basic" || T.kind === "move" || T.kind === "ult"; if (!atk || (T.hit && f0 - T.hit > BATTLE_SPOT.after)) return null;
    let b = (C && C.target) || u.currentTarget || u; if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) b = u; return { a: u, b, r: BATTLE_SPOT.r * (C && C.kind === "ult" ? BATTLE_SPOT.ult : 1) };
}
function battleSpot() {
    if (!montageRule()) return null; const N = _bSpotNow(); if (N) { if (!_bSpot) _bSpot = { k: 0 }; _bSpot.a = { x: N.a.x, y: N.a.y }; _bSpot.b = { x: N.b.x, y: N.b.y }; _bSpot.r = N.r; } if (!_bSpot) return null;
    const f0 = _cbF(), n = Math.max(0, Math.min(60, f0 - (_bSpot.f === undefined ? f0 - 1 : _bSpot.f))); _bSpot.f = f0; _bSpot.k += ((N ? BATTLE_SPOT.k : 0) - _bSpot.k) * (1 - Math.pow(1 - BATTLE_SPOT.ease, n)); if (!N && _bSpot.k < 0.01) { _bSpot = null; return null; } return _bSpot;
}

// ── GLOW FROM ITS CARDS ── who has cards on its attack, from the round playing out until that attack lands: [{ u, col, mine }] (js/cardbattle.js cardBattleStateMarks draws it as an aura). Only how many cards an enemy has
// down was shown before (the face-down tokens), and only that is said here: that it has one.
function battleGlow() {
    const out = []; if (!montageRule() || !_cb.playing || _cb.phase !== "on") return out; const T = _cb.turn, R = _cb.rob, held = u => !!T && (T.f === u || T.a === u) && T.hit > 0;
    for (const f of _cbSquad()) if (f && !f.dead && f.health > 0 && ((f._cbMods && f._cbMods.length) || (f._cbModsOn && f._cbModsOn.length && !held(f)))) out.push({ u: f, col: _mzCol(f), mine: true });
    for (const a of _cb.foes) { if (!_cbFoeOk(a)) continue; const P = R && R.plays ? R.plays.get(a) : null; if ((P && P.mods && P.mods.length) || (a._cbModsOn && a._cbModsOn.length && !held(a))) out.push({ u: a, col: _mzCol(a), mine: false }); }
    return out;
}
