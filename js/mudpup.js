// THE BIG MUD PUP AND SUDS'S MISSION (docs/FACILITY-CIRCUIT.md §0). The owner, 2026-12-29: "replace the mission that suds gives you to just find one mud, pup, and battle it and beat it and take it follower little
// uninvolved follower. It's been swallowed." By question box: its attack a BELLY FLOP; ONE BIG ONE, alone; "Ground water and poison, unpredictable"; hit hard, it BURPS UP MUD on the spaces round it, and followers there are
// slowed; its Ultimate a GIANT WAVE that hits your whole team and pushes everyone back; the follower it swallowed is of THE CLASS YOU LACK. The first build changed its element each round; the owner, the same day: "No, it was
// supposed to be one creature that uses all 3 attacks and is classified as all of them": it IS GROUND, WATER and TOXIC, all three, always (`elements`: js/elements.js elementsNet), and each attack is one of them: the FLOP is
// GROUND, the BURP is TOXIC, the WAVE is WATER; which it does next nobody knows.
// it replaces the six insects (2026-12-23) and their equipment card altogether.
// It is an animal: no robot, no deck, no cards. It takes an enemy's turn in the card battle like any other (js/cardbattle.js _cbNextFoe, BY SPEED), and what it does in that turn is here. The fish that swim are scenery
// (view3d/mudpups.js); this one's body is theirs, bigger. THE AGENT'S, PROVISIONAL: every number below, its room, SUDS's words, which attack is which element, the statuses they leave, which class when two are equally few, the follower's having no element.
const MUDPUP = { name: "MUD PUP", els: ["ground", "water", "toxic"], of: { flop: "ground", burp: "toxic", wave: "water" }, names: { flop: "BELLY FLOP", burp: "MUD BURP", wave: "GIANT WAVE" }, status: { ground: "slow", water: "soak", toxic: "poison" }, room: "sd_west_hall", at: [0.5, 0.5], near: 2.8, away: 5,
    hp: 3.4, flop: 1.3, leap: 3, splash: 0.5, burp: 0.9, burpAt: 2, hard: 0.10, slow: 240, slowK: 0.5, waveAt: 3, waveRest: 2, wave: 0.7, push: 2, t: { flop: 66, land: 34, burp: 60, spew: 26, wave: 116, crest: 50, run: 60, beat: 26 } };
const _mp = { foe: null, r: null, asked: false, spot: undefined, egg: null, over: 0 };
function _mpF() { return typeof frame !== "undefined" ? frame : 0; }
// ── ITS BATTLE ──
function mudpupIs(a) { return !!a && !!a.mudpup; }
function mudpupMake(level, at) {
    const a = typeof spawnFollowerAtCrystal === "function" ? spawnFollowerAtCrystal("ground", "brawler", true) : null; if (!a) return null;   // (the robots' side, in none of your lists: js/helpers.js)
    a.mudpup = true; a.nick = MUDPUP.name; a.role = "brawler"; a.evolved = null; a.post = null; a.stance = "hold"; a.returningToCrystal = false; a.provoked = true; a.level = Math.max(1, Math.round(level || 1));
    if (typeof CIRCUIT !== "undefined" && CIRCUIT.base) a.base = Object.assign({}, CIRCUIT.base);
    if (typeof xpForLevel === "function") a.xp = xpForLevel(a.level); if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(a, true);
    a.maxHealth = a.health = Math.round(a.maxHealth * MUDPUP.hp); a.ultimateCharge = 0; a._fpPath = null; if (at) { a.x = a.targetX = at[0]; a.y = a.targetY = at[1]; } a._pupBurp = -1e9; a._pupLast = null; a._pupWave = -1e9; a.element = "ground"; a.elements = MUDPUP.els.slice(); a.energy = []; return a;
}
// WHAT IT DOES THIS TURN: at random among what it can do: the flop within its leap, the burp with one of yours within 2 hexes, the wave from round 3 and never within two rounds of the last; not the same twice running if it can
// do another; null: nothing reaches (it walks). `_cbRnd`: the battle's own luck
function mudpupPick(a, prey) {
    const can = []; if (_mpLand(a, prey)) can.push("flop"); if (_mpOurs().some(t => _cbHexDist(a, t) <= MUDPUP.burpAt)) can.push("burp"); if (_cb.round >= MUDPUP.waveAt && !(_cb.round - a._pupWave <= MUDPUP.waveRest)) can.push("wave");
    const L = can.length > 1 ? can.filter(k => k !== a._pupLast) : can; return L.length ? L[Math.min(L.length - 1, Math.floor(_cbRnd() * L.length))] : null;
}
function _mpAmt(a, k) { return (a.stats && a.stats.attack > 0 ? a.stats.attack : 10) * (typeof _gmBite === "function" ? _gmBite() : 0.55) * k; }
function _mpHit(a, t, k, el) { if (t && !t.dead && t.health > 0) applyDamage(t, _mpAmt(a, k), a, el, false, false, { which: "alt", stat: "attack", type: "crushing", element: el }); }
function _mpStatus(a, t, el) {   // the everyday status of the attack's element
    const kind = MUDPUP.status[el], fx = typeof PRIMARY_STATUS_FX !== "undefined" ? PRIMARY_STATUS_FX[kind] : null; if (!fx || !t || t.dead || !(t.health > 0) || (typeof diceKitNoStatus === "function" && diceKitNoStatus(t))) return;
    if (kind === "slow") applySlow(t, fx.frames, fx.factor); else if (kind === "soak") applySoak(t, fx.frames); else applyFollowerPoison(t, (a.power || 0) * FOLLOWER_POISON.perTick, FOLLOWER_POISON.frames);
}
function _mpOurs() { return _cbSquad().filter(f => f && !f.dead && f.health > 0 && !f._swallowedBy && !f.untargetable); }
// where it comes down: a free hex beside its prey, the nearest to it; it flops where it is when it is beside it already; null out of its leap
function _mpLand(a, prey) {
    const G = _cbGrid(a); if (!G) return null; if (_cbHexDist(a, prey) <= 1) return G.c0; if (_cbHexDist(a, prey) > MUDPUP.leap + 1) return null;
    const p = _cbSq(prey), at = cardHex(p[0], p[1]); let best = null, bd = Infinity; for (const c of cardHexNb(at[0], at[1])) { if (!G.open(at[0], at[1], c[0], c[1])) continue; const d = Math.hypot(c[0] - G.c0[0], c[1] - G.c0[1]); if (d < bd) { bd = d; best = c; } } return best;
}
// ITS TURN (js/cardbattle.js _cbNextFoe, after what holds it was asked): one of its three attacks; false: nothing reaches: it walks, as any enemy
function mudpupTurn(T, a, prey) {
    if (!mudpupIs(a)) return false; const f0 = _mpF(), kind = mudpupPick(a, prey); if (!kind) return false; const P = { kind, el: MUDPUP.of[kind], t0: f0, x0: a.x, y0: a.y, x1: a.x, y1: a.y, prey };
    if (kind === "flop") { const c = _mpLand(a, prey); P.x1 = c[0]; P.y1 = c[1]; if (_cb.slots.has(a)) _cb.slots.set(a, { x: c[0], y: c[1] }); } if (kind === "wave") a._pupWave = _cb.round;
    a._pupLast = kind; T.pup = a._pup = P; T.t0 = f0; T.hit = 0; T.said = null; a.currentTarget = prey; a._prey = prey; a._cbAtkRound = _cb.round; a.attackCooldown = 1e6;
    a.dirX = prey.x - a.x; a.dirY = prey.y - a.y; { const d = Math.hypot(a.dirX, a.dirY) || 1; a.dirX /= d; a.dirY /= d; }
    _cbLogAdd(MUDPUP.name + " \u00b7 " + mudpupSays(T) + (kind === "flop" ? " \u2192 " + _cbLogName(prey) : ""), "foe"); _cbRefresh(); return true;
}
function mudpupSays(T) { return T && T.pup ? MUDPUP.names[T.pup.kind] + " (" + (typeof energyLabel === "function" ? energyLabel(T.pup.el) : T.pup.el.toUpperCase()) + ")" : null; }
function mudpupTurnTick(T, a, f0) {
    const P = T.pup, C = MUDPUP.t, el = f0 - P.t0, len = C[P.kind], at = P.kind === "wave" ? C.crest : P.kind === "burp" ? C.spew : C.land;
    if (a && !a.dead) { const k = P.kind === "flop" ? Math.max(0, Math.min(1, (el - 10) / (C.land - 10))) : 1; a.x = a.targetX = P.x0 + (P.x1 - P.x0) * k; a.y = a.targetY = P.y0 + (P.y1 - P.y0) * k; if (Number.isFinite(a.visualX)) { a.visualX = a.x; a.visualY = a.y; } }
    // THE WAVE strikes each as it gets to them (its look: view3d/mudpups.js surge, out to 9.2 tiles in `run` frames)
    if (P.kind === "wave" && el >= C.crest && a && !a.dead) { P.wet = P.wet || new Set(); const out = 0.9 + (el - C.crest) / C.run * 8.3; sideAct("red", () => { for (const t of _mpOurs()) { if (P.wet.has(t) || (Math.hypot(t.x - a.x, t.y - a.y) > out && el < len - 2)) continue; P.wet.add(t); _mpHit(a, t, MUDPUP.wave, P.el); _mpStatus(a, t, P.el); if (!t.dead && t.health > 0) { const s = _cbSq(t); cardBattlePush(t, s[0] - a.x, s[1] - a.y, MUDPUP.push); } } }); }
    if (!P.done && el >= at && a && !a.dead) { P.done = true; sideAct("red", () => {
        const col = typeof circuitColour === "function" ? circuitColour(P.el) : "#c9a26a", ours = _mpOurs();
        if (P.kind === "flop") { const q = P.prey; _mpHit(a, q, MUDPUP.flop, P.el); _mpStatus(a, q, P.el); for (const t of ours) if (t !== q && _cbHexDist(t, q) <= 1) _mpHit(a, t, MUDPUP.splash, P.el); }
        else if (P.kind === "burp") for (const t of ours) if (_cbHexDist(a, t) <= MUDPUP.burpAt) { _mpHit(a, t, MUDPUP.burp, P.el); _mpStatus(a, t, P.el); }
        if (typeof shake !== "undefined") shake = Math.max(shake || 0, P.kind === "wave" ? 10 : 6);
        if (typeof elementEffects !== "undefined") { elementEffects.push({ type: "ring", x: a.x, y: a.y, radius: P.kind === "wave" ? 5 : P.kind === "burp" ? 2.4 : 1.6, color: col, life: 36 }); elementEffects.push({ type: "impact", x: a.x, y: a.y, color: col, radius: 1.2, life: 24 }); } }); }
    if (!a || a.dead || !(a.health > 0) || el >= len + C.beat || !_mpOurs().length) { T.pup = null; if (a) { a._pup = null; a.attackCooldown = 0; if (!a.dead) _cbResquare(a); } _cbNextFoe(); }
}
// HIT HARD, IT BURPS (js/helpers.js applyDamage): a blow of a tenth of its health or more: mud on the spaces round it; the followers standing there are slowed. Once a blow, not from inside its own turn
function mudpupHurt(a, dmg, source) {
    if (!mudpupIs(a) || !source || !(dmg >= a.maxHealth * MUDPUP.hard) || !(a.health > 0) || typeof _cb === "undefined" || _cb.phase !== "on" || _mpF() - a._pupBurp < 20) return 0;
    a._pupBurp = _mpF(); let n = 0; for (const t of _mpOurs()) if (_cbHexDist(a, t) <= 1 && !(typeof diceKitNoStatus === "function" && diceKitNoStatus(t))) { t.slowFactor = MUDPUP.slowK; t.slowed = Math.max(t.slowed || 0, MUDPUP.slow); n++; }
    _cbLogAdd(MUDPUP.name + " \u00b7 BURPS UP MUD" + (n ? " \u00b7 " + n + " SLOWED" : ""), "foe"); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: "BUUURP", color: "#b98a4e", life: 60, vy: -0.05, size: 14 });
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: a.x, y: a.y, radius: 1.6, color: "#8a6236", life: 30 }); return n;
}
// its picture, on its block and its card (img/hud/mudpup.png, from its 3D body: design/evolutions/ground/render-mudpup.js), and its three attacks as its card's tiles (js/battleui.js)
function mudpupPic(cv) { const im = typeof _dlgImg === "function" ? _dlgImg("img/hud/mudpup.png") : null, g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height); if (im) g.drawImage(im, 0, 0, cv.width, cv.height); }
const MUDPUP_SAYS = { flop: "Leaps onto one follower and SLOWS it. Mud splashes the ones beside it.", burp: "Hits and POISONS every follower within 2 hexes.", wave: "From round 3: hits all of yours, SOAKS them and pushes them back 2." };
function mudpupRowsHTML() {
    return ["flop", "burp", "wave"].map(k => { const el = MUDPUP.of[k], col = typeof energyColor === "function" ? energyColor(el) : "#c9a26a";
        return '<div class="fx-r" style="--c:' + col + '"><i class="fx-p">' + (typeof iconSVG === "function" && typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[el] ? iconSVG(ELEMENT_ICON[el], col, 22) : "") + '</i><div class="fx-w"><b>' + MUDPUP.names[k] + "</b></div><p>" + MUDPUP_SAYS[k] + "</p></div>"; }).join("");
}
// ── SUDS'S MISSION ── its record is the quests' `suds` (js/quests.js): startedAt taken, pupAt beaten, pupGot the class of the follower it swallowed, once it is yours. A game saved in the middle of his insects is on this
// mission instead (it had said yes); one that had finished them is offered it.
function mudpupState() { return typeof questState === "function" ? questState("suds") : { startedAt: 0, caught: "", rewardAt: 0, rewardCard: "", pupAt: 0, pupGot: "" }; }
function mudpupTaken() { const Q = mudpupState(); return !!Q.pupTook || !!(Q.startedAt && !Q.rewardAt); }
function mudpupOn() { return mudpupTaken() && !mudpupState().pupAt; }   // (the mission is under way: the pup is out there)
function mudpupSpot() {
    if (_mp.spot !== undefined) return _mp.spot; const cs = typeof partyRoomCells === "function" ? partyRoomCells(MUDPUP.room) : []; if (!cs.length) return null;   // (not kept: the map may not be made yet)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const c of cs) { x0 = Math.min(x0, c[0]); y0 = Math.min(y0, c[1]); x1 = Math.max(x1, c[0]); y1 = Math.max(y1, c[1]); }
    const tx = x0 + (x1 - x0) * MUDPUP.at[0], ty = y0 + (y1 - y0) * MUDPUP.at[1]; let best = cs[0], bd = Infinity; for (const c of cs) { const d = Math.hypot(c[0] - tx, c[1] - ty); if (d < bd && _ciClear(c[0], c[1])) { bd = d; best = c; } }
    const h = typeof cardHex === "function" ? cardHex(best[0], best[1]) : best; return (_mp.spot = [h[0], h[1]]);
}
const _MP_VIEW = { x: 0, y: 0, dirX: -0.6, dirY: -0.8, element: "ground", mudpup: true, resting: true };
function mudpupResting() { if (!mudpupOn() || (_mp.foe && !_mp.foe.dead)) return null; const s = mudpupSpot(); if (!s) return null; _MP_VIEW.x = s[0]; _MP_VIEW.y = s[1]; return _MP_VIEW; }   // (for the 3D view: the big one lying there, waiting)
function mudpupObjective() {
    const Q = mudpupState(), r = circuitSuds(); if (_mp.egg) return null;
    if (mudpupOn()) return { key: "suds:pup", title: "SUDS \u00b7 THE BIG MUD PUP", body: "ONE OF THE MUD PUPS HAS SWALLOWED A LITTLE FOLLOWER. FIND IT AND BEAT IT.", hint: "THE BIG ONE, IN THE WEST HALL, SOUTH OF THE WEST CHANNEL.", col: "#4fb6ff" };
    if (Q.pupAt) return null;
    const R = typeof facilityRoomAt === "function" && typeof _fp !== "undefined" && _fp && typeof player !== "undefined" ? facilityRoomAt(player.x, player.y, _fp.F) : null;   // (not taken yet: only while you are down in The Underground)
    if (!R || typeof R.id !== "string" || R.id.slice(0, 3) !== "sd_") return null; const beaten = r && r.beaten, had = typeof elementHad === "function" && elementHad("water");
    return { key: "suds:find", title: "THE PURIFICATION CHAMBER", body: beaten || had ? "SUDS KEEPS THE WATER PURE THERE SO THE WILDLIFE SURVIVES. HE COULD USE A HAND." : "SUDS KEEPS THE WATER PURE THERE SO THE WILDLIFE SURVIVES. BEAT HIM FOR A WATER ENERGY CARD AND WATER ENERGY IN THE SHOP AND PACKS.", hint: "EAST OF ROUND JUNCTION.", col: "#4fb6ff" };
}
// SUDS talks on a visit (js/circuit.js circuitTick): the mission offered, or how it goes. True when he said something of it (else his hello)
function circuitSudsTalk(r) {
    if (typeof dialogueSay !== "function" || mudpupState().pupAt) return false;
    if (!mudpupTaken()) { dialogueSay(circuitSpeaker(r), ["Oh! Hello. Mind the filters, please \u2014 I'm Suds. I keep this water pure so the little wildlife down here can survive.",
            "But one of the MUD PUPS, the big one, has swallowed a little follower! It's in the West Hall, sleeping it off. Would you find it, beat it, and get the little one out?"],
            { key: "suds:quest:offer", group: "circuit:suds", hold: true, choices: [{ label: "HELP SUDS", sub: "FIND THE BIG MUD PUP", col: r.col, fn: () => mudpupStart(r) }, { label: "NOT NOW", sub: "MAYBE LATER", col: "#8aa0c8", fn: () => dialogueDismiss("circuit:suds") }] }); return true; }
    dialogueSay(circuitSpeaker(r), "Any luck? It's the big one, in the West Hall. You can't miss it \u2014 its belly keeps moving.", { key: "suds:quest:progress", group: "circuit:suds" }); return true;
}
function mudpupStart(r) {
    if (mudpupTaken() || mudpupState().pupAt) return false; const Q = mudpupState(); Q.pupTook = Math.max(1, typeof techClock === "number" ? techClock : _mpF());
    if (r && typeof dialogueSay === "function") dialogueSay(circuitSpeaker(r), "Thank you! It's mud, water and poison all at once, that one, and you never know which is coming. Mind the belly flop.", { key: "suds:quest:started", group: "circuit:suds", now: true });
    if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return true;
}
// beside it, you are asked; yes starts the battle
function _mpAsk() {
    const r = circuitSuds(); if (!r || typeof dialogueSay !== "function") return; _mp.asked = true;
    dialogueSay(circuitSpeaker(r), "You found it! Look at its belly \u2014 the little one is still moving in there.", { key: "suds:pup:ask:" + _mpF(), group: "suds:pup", hold: true, now: true, choices: [{ label: "BATTLE THE MUD PUP", sub: "LEVEL " + mudpupLevel(), col: "#c9a26a", fn: mudpupChallenge }, { label: "NOT NOW", sub: "LET IT SLEEP", col: "#8aa0c8", fn: () => dialogueDismiss("suds:pup") }] });
}
function mudpupLevel() { return circuitEggLevel(circuitSuds()); }   // (your followers' average)
function mudpupChallenge() {
    if (!mudpupOn() || _mp.foe || _ci.active || (typeof cardBattleActive === "function" && cardBattleActive())) return false; const s = mudpupSpot(); if (!s) return false;
    if (typeof dialogueDismiss === "function") dialogueDismiss("suds:pup"); const a = mudpupMake(mudpupLevel(), s); if (!a) return false; _mp.foe = a; _mp.at = _mpF();
    if (!cardBattleChoose(a)) { _mpGone(a); _mp.foe = null; return false; } return true;
}
function _mpGone(a) { a.dead = true; a.deathProcessed = true; a.progressCounted = true; a._xpGiven = true; if (typeof actors !== "undefined") actors = actors.filter(q => q !== a); }
// THE CLASS YOU LACK: the one you have fewest followers of (as many: Brawler, Mage, Technician in that order)
function mudpupClass() { const n = {}; for (const c of CIRCUIT.egg.classes) n[c] = 0; for (const f of circuitRoster()) if (n[f.role] !== undefined) n[f.role]++; return CIRCUIT.egg.classes.slice().sort((p, q) => (n[p] || 0) - (n[q] || 0))[0]; }
function _mpFree() {   // it coughs the little one up: unevolved, with no element yet, at your followers' average level; it hops to you
    const Q = mudpupState(), s = mudpupSpot() || [player.x, player.y]; if (Q.pupGot) return null; const role = mudpupClass(), a = circuitEggHop("none", role, mudpupLevel(), { x: s[0], y: s[1], col: "#c9a26a" }); if (!a) return null; Q.pupGot = role; return a;
}
// each frame (js/circuit.js circuitTick)
function mudpupTick() {
    const on = typeof cardBattleActive === "function" && cardBattleActive(), a = _mp.foe;
    if (a) { const Q = mudpupState();
        if (a.dead || !(a.health > 0)) { if (on) return; _mpGone(a); _mp.foe = null; Q.pupAt = Math.max(1, typeof techClock === "number" ? techClock : _mpF()); const f = _mpFree(), r = circuitSuds();
            if (r && typeof dialogueSay === "function") dialogueSay(circuitSpeaker(r), "It coughed the little one up! " + (f ? "A " + (typeof roleLabel === "function" ? roleLabel(f.role) : f.role).toLowerCase() + ", and I think it wants to go with you. " : "") + "The big fellow will be fine. He's just embarrassed.", { key: "suds:pup:won", group: "suds:pup", now: true });
            if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return; }
        if (!on && _mpF() - _mp.at > 30) { _mpGone(a); _mp.foe = null; _mp.asked = true; }   // (you ran, or it won: it lies down again where it was)
        return; }
    if (on || _ci.active || !mudpupOn() || typeof player === "undefined" || !player) return; const s = mudpupSpot(); if (!s) return;
    const d = Math.hypot(player.x - s[0], player.y - s[1]); if (d > MUDPUP.away) { if (_mp.asked) { _mp.asked = false; if (typeof dialogueDismiss === "function") dialogueDismiss("suds:pup"); } } else if (d < MUDPUP.near && !_mp.asked && !(typeof dialogueCurrent === "function" && dialogueCurrent())) _mpAsk();
}
function mudpupReset() { _mp.foe = null; _mp.asked = false; _mp.spot = undefined; }
