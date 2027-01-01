// ── A CARD PLAYED, AND WHO PLAYS IT (docs/BATTLE-LOOK.md §14; the owner, 2027-01-01) ──
// "whenever you're selecting a card or playing a card [...] the card flashes behind the robot and the robot does like an animation". Of the player: "he like kind of elevates and then angles his tentacles at the
// camera and shifts back to a head forward stance instead of a neutral"; "kinda wanna show like the under carriage"; "the tentacles need to keep their sort of shape and they just need to move faster".
// WHICH CARDS   "Keep the rules, show it for all": a SETUP card (in place of its creature's montage, js/montage.js), a TEAM card, an ACTION card. "You and every rival", each a pose of its own (CARD_PLAY_POSE).
// HOW LONG      "make them play until tap anywhere". THE GAME STANDS STILL under it (battleHolds), so no rule, timer or roll changes; the body is the world's own (view3d/gameview.js actor).
// THE AGENT'S, PROVISIONAL: every time, angle and size; the rivals' poses; none for a player who asked for less motion, nor in a round skipped; `?montage=off` turns it off with the montage.
const CARD_PLAY = { in: 130, rise: 120, tip: 380, card: 560, hint: 1500, swing: 300, over: 380, end: 640 };   // ms: the curtain in; he lifts; he tips back; his card flashes up; the word TAP. From the tap: he swings forward; the battle back under the flash; the flash gone
let _cp = null;
const _cpE = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), _cpO = x => 1 - Math.pow(1 - x, 3), _cpS = x => x * x * (3 - 2 * x), _cpB = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
// THE POSES: (t ms since it began, q ms since the tap or -1, s seconds) -> view3d/gameview.js actor's numbers
const CARD_PLAY_POSE = {
    you(t, q, s) { const r = _cpO(_cpE(t, CARD_PLAY.rise, 520)), b = _cpB(_cpE(t, CARD_PLAY.tip, 760)), a = q < 0 ? 0 : _cpS(_cpE(q, 0, CARD_PLAY.swing)), h = b * (1 - a), w = s * 1000;
        return { up: 0, pitch: -0.86 * h + 0.62 * a + 0.05 * Math.sin(w / 700) * h, yaw: 0.34 * h - 0.2 * a + 0.1 * (1 - b), roll: 0.16 * h + 0.06 * Math.sin(w / 900) * h, sq: 1 + 0.08 * Math.sin(Math.PI * _cpE(t, CARD_PLAY.rise, 520)), low: 0.1 + 0.14 * h - 0.35 * a, fov: 26 + 34 * h + 20 * a, z: 0.8 + 0.12 * h + 0.45 * a,
            x: -0.34 + 0.06 * a, y: -1.5 * (1 - r) + 0.02 + 0.2 * h + 0.03 * Math.sin(w / 800) * h - 0.1 * a }; },
    any(t, q, s) { const r = _cpO(_cpE(t, CARD_PLAY.rise, 520)), b = _cpS(_cpE(t, 200, 900)), a = q < 0 ? 0 : _cpS(_cpE(q, 0, CARD_PLAY.swing)), h = b * (1 - a), w = s * 1000;
        return { pitch: -0.34 * h + 0.3 * a + 0.04 * Math.sin(w / 600) * h, yaw: -Math.PI * 2 * (1 - b) - 0.4 * h, roll: -0.14 * h + 0.07 * Math.sin(w / 500) * h, low: 0.06 + 0.2 * h - 0.3 * a, fov: 26 + 16 * h + 20 * a, z: 0.86 + 0.06 * h + 0.45 * a, x: 0.3, y: -1.5 * (1 - r) + 0.03 * Math.sin(w / 520) * h - 0.08 * a }; } };
// THE RIVALS' (each its own; any angle's `h` held, `a` after the tap)
const _cpRival = f => (t, q, s) => { const a = q < 0 ? 0 : _cpS(_cpE(q, 0, CARD_PLAY.swing)), b = _cpS(_cpE(t, 200, 900)), h = b * (1 - a), P = CARD_PLAY_POSE.any(t, q, s); return Object.assign(P, f({ t, a, b, h, w: s * 1000, r: _cpO(_cpE(t, CARD_PLAY.rise, 520)), P })); };
Object.assign(CARD_PLAY_POSE, {
    suds: CARD_PLAY_POSE.any,   // once round, and over on his side as he goes by
    carrier_fire: _cpRival(o => { const j = Math.abs(Math.sin(o.w / 210)) * o.h; return { yaw: -0.35 * o.h, pitch: -0.16 * o.h + 0.3 * o.a, roll: 0.13 * Math.sin(o.w / 210) * o.h, y: o.P.y + 0.3 * j, sq: 1 + 0.16 * (j - 0.35) * o.h }; }),   // (TOASTY: jumps and jumps)
    carrier_core: _cpRival(o => ({ yaw: 0.5 * (1 - o.b) - 0.3 * o.h, y: 1.5 * (1 - o.r) - 0.05, sq: 1 - 0.22 * Math.sin(Math.PI * _cpE(o.t, 480, 760)), pitch: -0.1 * o.h + 0.3 * o.a, roll: 0.03 * Math.sin(o.w / 700) })),   // (drops from above and sits down hard)
    carrier_electric: _cpRival(o => ({ yaw: -0.4 * o.h + 0.05 * Math.sin(o.w / 23) * o.h, roll: 0.12 * Math.sign(Math.sin(o.w / 330)) * o.h + 0.02 * Math.sin(o.w / 17) * o.h, pitch: -0.22 * o.h + 0.3 * o.a, x: 0.3 + 0.006 * Math.sin(o.w / 19) * o.h })),   // (snaps from side to side, trembling)
    carrier_ice: _cpRival(o => ({ yaw: -0.5 * o.h, x: 0.3 + 1.7 * (1 - o.r), y: -0.05, roll: -0.3 * (1 - o.b) + 0.12 * o.h, pitch: -0.12 * o.h + 0.3 * o.a })),   // (slides in from the side and leans)
    carrier_toxic: _cpRival(o => ({ yaw: 0.3 * Math.sin(o.w / 620) * o.h - 0.3 * o.h, roll: 0.2 * Math.sin(o.w / 480) * o.h, pitch: -0.18 * o.h + 0.3 * o.a, sq: 1 + 0.07 * Math.sin(o.w / 240) * o.h })),   // (sways, and swells and sinks)
    carrier_flux: _cpRival(o => ({ yaw: -o.w / 900 * (1 - o.a), pitch: -0.3 * o.h + 0.3 * o.a, roll: 0.24 * o.h, y: o.P.y + 0.12 * o.h })),   // (turns and turns in the air)
    brak: _cpRival(o => ({ yaw: -0.3 * o.h, y: -1.7 * (1 - _cpB(_cpE(o.t, 120, 620))), pitch: 0.2 * o.h + 0.2 * o.a, z: o.P.z * (1 + 0.1 * o.h), low: -0.05, roll: 0.03 * Math.sin(o.w / 300) * o.h })),   // (up out of the ground, head down)
    gravel: _cpRival(o => ({ yaw: -0.45 * o.h, y: 1.6 * (1 - _cpE(o.t, 150, 430) ** 2) - 0.05, pitch: -0.14 * o.h + 0.3 * o.a, roll: 0.05 * Math.sin(o.w / 620) * o.h, x: 0.3 + 0.02 * Math.sin(o.t / 12) * (1 - _cpE(o.t, 430, 760)) * (o.t > 430 ? 1 : 0), sq: 1 - 0.12 * Math.sin(Math.PI * _cpE(o.t, 430, 640)) })),   // (falls like a rock; the picture knocked)
    salvage: _cpRival(o => ({ z: o.P.z * 1.3, yaw: -0.5 * o.h, pitch: 0.5 * Math.sin(Math.PI * _cpE(o.t, 420, 1000)) - 0.16 * o.h + 0.3 * o.a, roll: 0.04 * Math.sin(o.w / 800) * o.h })),   // (SIR SALVAGE: a knight's bow, then up)
    outofoffice: _cpRival(o => ({ z: o.P.z * 1.12, yaw: 0.45 * Math.sin(o.w / 420) * o.h, pitch: 0.25 * o.a, roll: 0.1 * Math.cos(o.w / 420) * o.h, x: 0.3 + 0.03 * Math.cos(o.w / 420) * o.h })) });   // (she goes on dancing)

// ── WHICH CARD, AND WHEN ── each waits its turn for the game's own running loop (js/game.js gameLoop asks battleHolds): a test that steps the game by hand, or a page with no picture, counts it and goes on
function cardPlayed(id, side) {   // a card has done its work: TEAM and ACTION cards here (js/cardbattle.js _cbTcPlace0, cardBattleTeam0; the robot's, js/circuitcards.js _ccTell); a SETUP card by montageSetup
    const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, k = C && typeof tacticType === "function" ? tacticType(id) : null; if (!C || !(C.team || k === "action" || k === "resonance" || (k === "setup" && !cardSetupOn()))) return false; return cardPlayQueue(id, side, null);
}
function cardPlayQueue(id, side, M) { if (!montageRule() || _cb.phase !== "on") return false; (_cb.cpq = _cb.cpq || []).push({ id, side, M, r: _cb.round }); if (_cb.cpq.length > 4) _cb.cpq.shift(); _cb.cardPlays = (_cb.cardPlays || 0) + 1; if (side === "you") _cb.cpYou = _cb.rob || true; return true; }
function cardPlayNext() {   // true while one is up (its picture, or the flash as it goes)
    if (_cp) return true; const L = _cb.cpq; if (!L || !L.length) return false; if (_cb.phase !== "on") { L.length = 0; return false; } if (_mz) return false; const N = L.shift(), foe = N.side === "foe", u = foe ? (typeof circuitFoe === "function" ? circuitFoe() : null) : player;
    if (u && cardPlayShow(u, N.id, N.side)) return true; if (N.M && N.M.u && !N.M.u.dead) montageShow(N.M); return false;
}
function cardPlayStance() { return _cb.phase === "on" && !!_cb.cpYou && _cb.cpYou === (_cb.rob || true); }   // ("shifts back to a head forward stance instead of a neutral": from his first card of the battle on, view3d/gameview.js cube)

// ── THE PICTURE ──
function cardPlayUp() { return !!_cp; }
function cardPlayHolds() { return !!_cp && !_cp.over; }
// u: whose body (the player, or the robot of the battle); side "you" | "foe"; id: the card
function cardPlayShow(u, id, side) {
    if (_cp) cardPlayEnd(); const V = _mzView(), cv = typeof document !== "undefined" && document.getElementById ? document.getElementById("view3dCanvas") : null, C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null;
    if (!C || !u || !V || typeof V.actor !== "function" || !cv || !document.body || (typeof _cbRead !== "undefined" && _cbRead.skip) || _mzStill() || _mzOff()) return false; let face = ""; try { face = cardFaceHTML(tacticFaceModel(id)); } catch (e) { return false; }
    const el = (c, p, html) => { const e = document.createElement("div"); e.className = c; if (html !== undefined) e.innerHTML = html; p.appendChild(e); return e; }, foe = side === "foe", SC = typeof CARD_SCENE !== "undefined" ? CARD_SCENE.of(id) : null, col = (SC && CARD_SCENE.S[SC.back].col) || (C.el && typeof cardArtElementColour === "function" && cardArtElementColour(C.el)) || (foe && u.col) || "#7dffcf";
    const back = el("mz mz-back cp " + side, document.body), front = el("mz mz-front cp " + side, document.body); for (const e of [back, front]) { e.style.setProperty("--mz", col); e.setAttribute("aria-hidden", "true"); }
    const E = { back, front, sky: el("mz-sky", back), wall: el("mz-wall", back), txt: el("mz-txt", front), flash: el("mz-flash", front) }; E.card = el("mz-card", E.wall, face);
    if (SC) { const b = CARD_SCENE.paint(SC.back, "back"), m = document.createElement("canvas"); m.width = CARD_SCENE.SW; m.height = CARD_SCENE.SH; if (b) E.sky.appendChild(b); E.sky.appendChild(m); E.bits = m.getContext("2d"); }   // (THE SCENE: js/cardscene.js)
    E.imgs = [...E.card.querySelectorAll("img")]; for (const i of E.imgs) i.loading = "eager";
    const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"), type = typeof tacticType === "function" ? String(tacticType(id) || "").toUpperCase() : ""; E.txt.innerHTML = "<small>" + esc((foe ? u.name || (_cb.rob && _cb.rob.name) || "THE ROBOT" : "YOU") + (type ? " \u00b7 " + type : "")) + "</small><b" + (C.name.length > 14 ? ' class="long"' : "") + ">" + esc(C.name) + "</b><i>TAP</i>";
    _cp = { u, id, side, E, V, cv, SC, t0: _perfNow(), tap: -1, z: cv.style.zIndex, pose: CARD_PLAY_POSE[foe ? u.id : "you"] || CARD_PLAY_POSE.any, lit: false }; cv.style.zIndex = "9001";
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
    const c = _cpE(t, CARD_PLAY.card, CARD_PLAY.card + 90), pop = _cpB(_cpE(t, CARD_PLAY.card, CARD_PLAY.card + 320)), k = H * 0.9 / 315 * (0.6 + 0.4 * pop) * (1 + 0.012 * Math.sin(T * 2.4)) * (1 + 1.1 * a * a), cx = W * (0.5 + s * 0.17), cy = H * 0.47;
    E.sky.style.transform = "scale(" + (s * (1.03 + 0.03 * Math.sin(T * 0.5) + 0.25 * a * a)).toFixed(4) + "," + (1.03 + 0.03 * Math.sin(T * 0.5) + 0.25 * a * a).toFixed(4) + ")"; if (E.bits) CARD_SCENE.draw(E.bits, Z.SC.bits, T);   // (a rival's the other way round)
    E.card.style.opacity = String(c * (1 - a * a)); E.card.style.transform = "translate(" + cx.toFixed(1) + "px," + (cy + 5 * Math.sin(T * 1.7)).toFixed(1) + "px) rotate(" + (s * (6 - 22 * (1 - pop)) + 0.6 * Math.sin(T * 1.3)).toFixed(2) + "deg) scale(" + k.toFixed(3) + ") translate(-50%,-50%)";
    const tx = _cpO(_cpE(t, CARD_PLAY.card + 40, CARD_PLAY.card + 220)) * (1 - a); E.txt.style.opacity = String(tx); E.txt.style.transform = "translate(" + (-s * (1 - tx) * 180).toFixed(1) + "px,0)"; E.txt.lastChild.style.opacity = String(_cpE(t, CARD_PLAY.hint, CARD_PLAY.hint + 300) * (0.55 + 0.45 * Math.sin(T * 5)));
    try { const o = Z.pose(t, q, T), f = 1 + 4.5 * _cpE(t, CARD_PLAY.tip, CARD_PLAY.card); Z.wc = (Z.wc === undefined ? 40 : Z.wc) + Math.max(0, T - (Z.wt === undefined ? T : Z.wt)) * f; Z.wt = T; o.t = T; o.wires = Z.wc; if (!Z.V.actor(Z.u, o) && !Z.seen) { cardPlayEnd(); return false; } Z.seen = true; }   // (the wires as they are, their clock five times as fast)
    catch (e) { if (typeof console !== "undefined" && console.warn) console.warn("the card's player: " + e); cardPlayEnd(); return false; }
    return true;
}
