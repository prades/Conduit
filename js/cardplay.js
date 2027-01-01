// ── A CARD PLAYED, AND WHO PLAYS IT (docs/BATTLE-LOOK.md §14; the owner, 2027-01-01) ──
// "whenever you're selecting a card or playing a card [...] the card flashes behind the robot and the robot does like an animation". Of the player: "he like kind of elevates and then angles his tentacles at the
// camera and shifts back to a head forward stance instead of a neutral"; "kinda wanna show like the under carriage"; "the tentacles need to keep their sort of shape and they just need to move faster".
// WHICH CARDS   "Keep the rules, show it for all": a SETUP card (in place of its creature's montage, js/montage.js), a TEAM card, an ACTION card. "You and every rival", each a pose of its own (CARD_PLAY_POSE).
// HOW LONG      "make them play until tap anywhere". THE GAME STANDS STILL under it (battleHolds), so no rule, timer or roll changes; the body is the world's own (view3d/gameview.js actor).
// THE AGENT'S, PROVISIONAL: every time, angle and size; the rivals' poses; none for a player who asked for less motion, nor in a round skipped; `?montage=off` turns it off with the montage.
const CARD_PLAY = { in: 130, rise: 120, tip: 380, card: 560, hint: 1500, swing: 300, over: 380, end: 640 };   // ms: the curtain in; he lifts; he tips back; his card flashes up; the word TAP. From the tap: he swings forward; the battle back under the flash; the flash gone
let _cp = null;
const _cpE = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), _cpO = x => 1 - Math.pow(1 - x, 3), _cpS = x => x * x * (3 - 2 * x), _cpB = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
// THE POSES: (t ms since it began, q ms since the tap or -1, s seconds, A the act now: js/cardacts.js at) -> view3d/gameview.js actor's numbers: how each comes in, stands and swings at you after the tap, with its act on top
const CARD_PLAY_POSE = {
    // (up, and there, his screen to the camera: design/evolutions/forms29.js _plCard does the acting)
    you(t, q, s, A) { const r = _cpO(_cpE(t, CARD_PLAY.rise, 520)), b = _cpS(_cpE(t, CARD_PLAY.tip, 760)), a = q < 0 ? 0 : _cpS(_cpE(q, 0, CARD_PLAY.swing)), h = b * (1 - a), w = s * 1000;
        return _cpWith({ up: 0, pitch: -0.05 * h + 0.16 * a, yaw: 0.16 * h, roll: 0.02 * Math.sin(w / 1100) * h, sq: 1, low: 0.07 + 0.03 * h, fov: 26 + 4 * h, z: 0.84 + 0.24 * h + 0.16 * a,
            x: -0.34 + 0.04 * a, y: -1.5 * (1 - r) + 0.1 + 0.07 * h + 0.012 * Math.sin(w / 900) * h, pace: 0.4 }, A, h, 1); },
    any(t, q, s, A, W) { const r = _cpO(_cpE(t, CARD_PLAY.rise, 520)), b = _cpS(_cpE(t, 200, 620)), a = q < 0 ? 0 : _cpS(_cpE(q, 0, CARD_PLAY.swing)), h = b * (1 - a);
        return _cpWith({ pitch: 0.3 * a - 0.06 * h, yaw: 0, roll: 0, sq: 1, low: 0.06 + 0.16 * h - 0.26 * a, fov: 26 + 16 * h + 20 * a, z: (0.84 + 0.06 * h + 0.45 * a) * (W && W.z || 1), x: 0.3, y: (W && W.from || -1.5) * (1 - r) - 0.08 * a }, A, h, -1); } };
function _cpWith(P, A, h, side) {   // the act, as far as it is held
    const o = A && A.a; if (!o) return P; for (const k of ["pitch", "yaw", "roll", "x", "y", "low", "fov"]) if (o[k]) P[k] += o[k] * h; if (o.z) P.z *= 1 + o.z * h; if (o.sq !== undefined) P.sq *= 1 + (o.sq - 1) * h;
    if (o.j) { P.j = o.j; if (h < 1) for (const k in o.j) for (const n in o.j[k]) if (n !== "at") o.j[k][n] *= h; } if (o.reach) { P.reach = o.reach; for (const r of P.reach) { r.k *= h; r.l = 1 + (r.l - 1) * h; } } if (o.dance) { P.dance = o.dance; P.hips = o.hips; } if (o.pace) P.pace = o.pace; return P; }
const CARD_PLAY_WAY = { carrier_core: { from: 1.5 }, gravel: { from: 1.6 }, salvage: { z: 1.3 }, outofoffice: { z: 1.12 } };   // (from: where it comes in from, below the picture or above it; z: how near)

// WHAT HIS SCREEN SHOWS (t ms since the picture came, A the act now): his own prompt, snow as the card flashes, its name typed out, then the play style's symbol on each blow and, for a strike, a red face for each part of the act; a gathering's has his own green dashes
const _cpScr = { as: "boot", name: "", n: 0, face: "", icon: "", red: false, inv: false, tear: false, f: 0 };
function cardPlayScreen(t, A, style, name, mood) { const O = _cpScr, c = t - CARD_PLAY.card, len = name.length, typed = 170 + 42 * len, show = typed + 650, red = mood === "strike", e = (A.u - A.at + 1) % 1 * A.per; O.f = Math.floor(t / 60); O.name = name; O.red = O.inv = O.tear = false; O.n = len;
    if (c < -90) { O.as = "boot"; return O; } if (c < 170) { O.as = "snow"; return O; } if (c < show) { O.as = "name"; O.n = Math.min(len, Math.floor((c - 170) / 42)); return O; } O.red = red; if (c < show + 130) { O.as = "snow"; return O; }
    const icon = CARD_STORY.LABEL[style] || style === "team"; if (icon && e < 620) { O.as = "icon"; O.icon = style; O.inv = e < 110 || (e > 170 && e < 240); return O; } if (icon && e < 690) { O.as = "snow"; return O; }
    if (!red) { O.as = "boot"; return O; }   // (a gathering's: no face, his own two dashes)
    O.as = "face"; const left = A.per - e, n = A.u < A.at ? A.n - 1 : A.n; O.face = e < (icon ? 1350 : 700) ? (n & 1 ? "snarl" : "roar") : left < 620 ? "narrow" : "mad"; O.tear = left < 200; return O; }

// ── WHICH CARD, AND WHEN ── each waits its turn for the game's own running loop (js/game.js gameLoop asks battleHolds): a test that steps the game by hand, or a page with no picture, counts it and goes on
function cardPlayed(id, side, by) {   // a card has done its work: TEAM and ACTION cards here (js/cardbattle.js _cbTcPlace0, cardBattleTeam0; the robot's, js/circuitcards.js _ccTell); a SETUP card by montageSetup
    const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, k = C && typeof tacticType === "function" ? tacticType(id) : null; if (!C || !(C.team || k === "action" || k === "resonance" || (k === "setup" && !cardSetupOn()))) return false;
    // ONCE, NOT TWICE (the owner, 2027-01-01: "the card montage [...] that shows up whenever you play it in the battle that pops up twice"): a card played IN SETUP is shown by SETUP itself as its go ends
    // (js/setupphase.js cardSetupTick, montageSetup). A RESONANCE card is both a card shown here and a SETUP card, so in SETUP it was queued by both; so would an ACTION card that may be played in
    // SETUP (STALK and the like, cardSetupAlso). While SETUP runs, its cards are left to it.
    if (_cb.setup && typeof cardSetupCard === "function" && (cardSetupCard(C) || (typeof cardSetupAlso === "function" && cardSetupAlso(id)))) return false;
    return cardPlayQueue(id, side, null, by);
}
function cardPlayQueue(id, side, M, by) {   // (by: the creature that played it, for its live picture: js/cardstory.js)
    if (!montageRule() || _cb.phase !== "on") return false; (_cb.cpq = _cb.cpq || []).push({ id, side, M, by: by || (M && M.u) || null, r: _cb.round }); if (_cb.cpq.length > 4) _cb.cpq.shift(); _cb.cardPlays = (_cb.cardPlays || 0) + 1; if (side === "you") _cb.cpYou = _cb.rob || true; return true; }
// A CARD'S STYLE here: its first archetype (js/cardbattle.js cardArchetypes), MOVE cut in two (the owner, 2027-01-01: "there's a difference between your players moving and the enemy players moving, those are two
// different archetypes"): MOVE, a card that moves your own; SHOVE, a card that pushes, pulls or swaps the enemy's (way: 1 pushed off, -1 pulled in, 0 traded). In this picture only: what earns Instinct is as it was.
const CARD_SHOVE = { undertow: -1, void_pull: -1, tidal_surge: 1, dump_truck: 1, phase_swap_tc: 0 };
function cardPlayStyle(id) { const C = CARD_CHANCE[id], a = C && typeof cardArchetypes === "function" ? cardArchetypes(id)[0] : null; return !C ? null : a === "move" ? (CARD_SHOVE[id] !== undefined ? "shove" : "move") : a || (C.team ? "team" : null); }
function cardPlayNext() {   // true while one is up (its picture, or the flash as it goes)
    if (_cp) return true; const L = _cb.cpq; if (!L || !L.length) return false; if (_cb.phase !== "on") { L.length = 0; return false; } if (_mz) return false; const N = L.shift(), foe = N.side === "foe", u = foe ? (typeof circuitFoe === "function" ? circuitFoe() : null) : player;
    if (u && cardPlayShow(u, N.id, N.side, N.by)) return true; if (N.M && N.M.u && !N.M.u.dead) montageShow(N.M); return false;
}
function cardPlayStance() { return _cb.phase === "on" && !!_cb.cpYou && _cb.cpYou === (_cb.rob || true); }   // ("shifts back to a head forward stance instead of a neutral": from his first card of the battle on, view3d/gameview.js cube)

// ── THE PICTURE ──
function cardPlayUp() { return !!_cp; }
function cardPlayHolds() { return !!_cp && !_cp.over; }
// u: whose body (the player, or the robot of the battle); side "you" | "foe"; id: the card
function cardPlayShow(u, id, side, by) {
    if (_cp) cardPlayEnd(); const V = _mzView(), cv = typeof document !== "undefined" && document.getElementById ? document.getElementById("view3dCanvas") : null, C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null;
    if (!C || !u || !V || typeof V.actor !== "function" || !cv || !document.body || (typeof _cbRead !== "undefined" && _cbRead.skip) || _mzStill() || _mzOff()) return false; let face = ""; try { face = cardFaceHTML(tacticFaceModel(id)); } catch (e) { return false; }
    const el = (c, p, html) => { const e = document.createElement("div"); e.className = c; if (html !== undefined) e.innerHTML = html; p.appendChild(e); return e; }, foe = side === "foe", SC = typeof CARD_SCENE !== "undefined" ? CARD_SCENE.of(id) : null, col = (SC && CARD_SCENE.S[SC.back].col) || (C.el && typeof cardArtElementColour === "function" && cardArtElementColour(C.el)) || (foe && u.col) || "#7dffcf";
    const back = el("mz mz-back cp " + side, document.body), front = el("mz mz-front cp " + side, document.body); for (const e of [back, front]) { e.style.setProperty("--mz", col); e.setAttribute("aria-hidden", "true"); }
    const E = { back, front, sky: el("mz-sky", back), wall: el("mz-wall", back), txt: el("mz-txt", front), flash: el("mz-flash", front) }; E.card = el("mz-card", E.wall, face);
    const style = cardPlayStyle(id), ST = typeof CARD_STORY !== "undefined" && CARD_STORY.has(style) ? CARD_STORY : null; let sky = false; E.fx = null;
    if (SC && typeof CARD_SKY !== "undefined" && CARD_SKY.ready(SC.back)) { const sq = SC.back === "team" && ST ? (foe ? (_cb.foes || []).filter(_cbFoeOk) : _cbSquad()).slice(0, 5).map((f, i, L) => CARD_STORY.strip(f, i, L)) : null, c = CARD_SKY.canvas(SC.back, sq); if (c) { E.sky.appendChild(c); sky = true; } }   // (THE LIVING SCENE: js/cardsky.js; none here: the drawn one)
    if (SC && !sky) { const b = CARD_SCENE.paint(SC.back, "back"), m = document.createElement("canvas"); m.width = CARD_SCENE.SW; m.height = CARD_SCENE.SH; if (b) E.sky.appendChild(b); E.sky.appendChild(m); E.bits = m.getContext("2d"); }   // (THE SCENE: js/cardscene.js)
    E.imgs = [...E.card.querySelectorAll("img")]; for (const i of E.imgs) i.loading = "eager";
    const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"), type = typeof tacticType === "function" ? String(tacticType(id) || "").toUpperCase() : ""; E.txt.innerHTML = "<small>" + esc((foe ? u.name || (_cb.rob && _cb.rob.name) || "THE ROBOT" : "YOU") + (type ? " \u00b7 " + type : "")) + "</small><b" + (C.name.length > 14 ? ' class="long"' : "") + ">" + esc(C.name) + "</b><i>TAP</i>";
    if (ST) { if (style === "team") { const c = document.createElement("canvas"); c.width = ST.W; c.height = ST.H; c.className = "cp-fx"; E.sky.appendChild(c); E.fx = c.getContext("2d"); } else { E.tv = ST.make(style); back.appendChild(E.tv.el); } const q = E.txt.querySelector("small"); if (q && ST.LABEL[style]) { q.appendChild(document.createTextNode(" \u00b7 ")); const w = document.createElement("span"); w.textContent = ST.LABEL[style]; w.style.color = ST.COL[style]; q.appendChild(w); } }   // (WHAT IT DOES, told with the battle's creatures: js/cardstory.js)
    _cp = { u, id, side, by: by || null, E, V, cv, SC, sky, style, way: CARD_SHOVE[id], t0: _perfNow(), tap: -1, z: cv.style.zIndex, who: foe ? u.id : "you", mood: CARD_ACT.mood(style), pose: foe ? CARD_PLAY_POSE.any : CARD_PLAY_POSE.you, lit: false }; cv.style.zIndex = "9001";
    if (ST) { _cp.fx = E.fx; _cp.tv = E.tv; try { _cp.cast = ST.cast(_cp); } catch (e) { _cp.cast = null; } }
    front.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); cardPlayTap(); }); cardPlayDraw(_cp.t0); const mine = _cp, step = () => { if (_cp !== mine) return; if (cardPlayDraw(_perfNow())) requestAnimationFrame(step); }; requestAnimationFrame(step); return _cp === mine && !!mine;
}
function cardPlayTap() { const Z = _cp; if (!Z || Z.tap >= 0) return; const t = _perfNow() - Z.t0; if (t < CARD_PLAY.card) Z.t0 -= CARD_PLAY.card + 90 - t; Z.tap = _perfNow(); if (typeof sfx === "function") sfx("crushing", 0.5); }   // (a tap before the card is up: to the card)
function cardPlayEnd() { const Z = _cp; if (!Z) return; _cp = null; Z.cv.style.zIndex = Z.z; for (const e of [Z.E.back, Z.E.front]) if (e.parentNode) e.parentNode.removeChild(e); }
function cardPlayDraw(now) {   // its picture at a moment; false once it is over
    const Z = _cp; if (!Z) return false; if (!Z.lit && now - Z.t0 >= CARD_PLAY.card && (Z.wait || 0) < 900 && Z.E.imgs.some(i => !i.complete)) { const w = Math.min(50, now - Z.t0 - CARD_PLAY.card + 1); Z.t0 += w; Z.wait = (Z.wait || 0) + w; }   // (its picture not here yet: the flash waits for it, a moment at most)
    const t = now - Z.t0, q = Z.tap < 0 ? -1 : now - Z.tap, E = Z.E, s = Z.side === "foe" ? -1 : 1, W = window.innerWidth || 1180, H = window.innerHeight || 820, inE = _cpO(_cpE(t, 0, CARD_PLAY.in)), a = q < 0 ? 0 : _cpE(q, 0, CARD_PLAY.swing), T = t / 1000;
    if (q >= CARD_PLAY.end || !Z.cv.isConnected) { cardPlayEnd(); return false; }
    if (q >= CARD_PLAY.over && !Z.over) { Z.over = true; Z.cv.style.zIndex = Z.z; E.back.style.display = "none"; E.txt.style.display = "none"; }
    E.flash.style.opacity = String(q >= 0 ? (q < CARD_PLAY.over ? Math.pow(_cpE(q, 170, CARD_PLAY.over), 2) : 1 - _cpE(q, CARD_PLAY.over + 20, CARD_PLAY.end)) : t < CARD_PLAY.in ? 0.85 * (1 - inE) : t >= CARD_PLAY.card ? 0.9 * (1 - _cpO(_cpE(t, CARD_PLAY.card, CARD_PLAY.card + 260))) : 0);
    if (Z.over) return true;
    if (t >= CARD_PLAY.card && !Z.lit) { Z.lit = true; if (typeof sfx === "function") { sfx("modify", 0.9); sfx("crushing", 0.4); } }
    E.back.style.clipPath = inE < 1 ? (s > 0 ? "polygon(0 0," + (inE * 130).toFixed(1) + "% 0," + (inE * 130 - 30).toFixed(1) + "% 100%,0 100%)" : "polygon(" + (100 - inE * 130).toFixed(1) + "% 0,100% 0,100% 100%," + (130 - inE * 130).toFixed(1) + "% 100%)") : "none";
    const A = CARD_ACT.at(Z.who, Z.mood, t, CARD_PLAY.card), team = Z.style === "team";
    const c = _cpE(t, CARD_PLAY.card, CARD_PLAY.card + 90), pop = _cpB(_cpE(t, CARD_PLAY.card, CARD_PLAY.card + 320)), k = H * (team ? 0.68 : Z.tv ? 0.82 : 0.9) / 315 * (1 + 0.025 * A.hit) * (0.6 + 0.4 * pop) * (1 + 0.012 * Math.sin(T * 2.4)) * (1 + 1.1 * a * a), cx = W * (0.5 + s * (Z.tv ? 0.21 : 0.17)), cy = H * (team ? 0.57 : 0.47);
    const jolt = A.hit * A.hit * 9 * (Z.mood === "strike" ? 1 : 0.4) * (q < 0 ? 1 : 0), jx = jolt * Math.sin(t * 0.09), jy = jolt * Math.cos(t * 0.11);
    if (Z.sky) CARD_SKY.draw(T, t < CARD_PLAY.card - 60 ? 0 : A.hit, Z.mood, now); const tv = !!Z.tv && !!Z.cast && Z.cast.all.length > 0; if (Z.fx || tv) CARD_STORY.draw(Z, A, t, _cpO(_cpE(t, team ? 0 : CARD_PLAY.card - 60, CARD_PLAY.card + 380)) * (1 - a), now); else if (Z.tv) Z.tv.el.style.display = "none";
    E.sky.style.transform = "translate(" + jx.toFixed(1) + "px," + jy.toFixed(1) + "px) scale(" + ((team ? 1 : s) * (1.03 + 0.03 * Math.sin(T * 0.5) + 0.25 * a * a)).toFixed(4) + "," + (1.03 + 0.03 * Math.sin(T * 0.5) + 0.25 * a * a).toFixed(4) + ")"; if (E.bits) CARD_SCENE.draw(E.bits, Z.SC.bits, T);   // (a rival's the other way round)
    E.card.style.opacity = String(c * (1 - a * a)); E.card.style.transform = "translate(" + cx.toFixed(1) + "px," + (cy + 5 * Math.sin(T * 1.7)).toFixed(1) + "px) rotate(" + (s * (6 - 22 * (1 - pop)) + 0.6 * Math.sin(T * 1.3)).toFixed(2) + "deg) scale(" + k.toFixed(3) + ") translate(-50%,-50%)";
    const tx = _cpO(_cpE(t, CARD_PLAY.card + 40, CARD_PLAY.card + 220)) * (1 - a); E.txt.style.opacity = String(tx); E.txt.style.transform = "translate(" + (-s * (1 - tx) * 180).toFixed(1) + "px,0)"; E.txt.lastChild.style.opacity = String(_cpE(t, CARD_PLAY.hint, CARD_PLAY.hint + 300) * (0.55 + 0.45 * Math.sin(T * 5)));
    try { const o = Z.pose(t, q, T, A, CARD_PLAY_WAY[Z.who]); if (team) { o.z *= 0.8 + 0.2 * a; o.y -= 0.16 * (1 - a); } else if (tv) { const c1 = _cpO(_cpE(t, CARD_PLAY.card - 80, CARD_PLAY.card + 260)) * (1 - a); o.z *= 1 - 0.22 * c1; o.x += s * 0.2 * c1; o.y -= 0.05 * c1; } const f = (1 + 4.5 * _cpE(t, CARD_PLAY.tip, CARD_PLAY.card)) * (o.pace || 1); Z.wc = (Z.wc === undefined ? 40 : Z.wc) + Math.max(0, T - (Z.wt === undefined ? T : Z.wt)) * f; Z.wt = T; o.t = T; o.wires = Z.wc; if (Z.who === "you") o.screen = cardPlayScreen(t, A, Z.style, (CARD_CHANCE[Z.id] && CARD_CHANCE[Z.id].name) || "", Z.mood); if (!Z.V.actor(Z.u, o) && !Z.seen) { cardPlayEnd(); return false; } Z.seen = true; }   // (the wires as they are, their clock five times as fast)
    catch (e) { if (typeof console !== "undefined" && console.warn) console.warn("the card's player: " + e); cardPlayEnd(); return false; }
    return true;
}
