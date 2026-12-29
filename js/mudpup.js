// THE BIG MUD PUP AND SUDS'S MISSION (docs/FACILITY-CIRCUIT.md §0). The owner, 2026-12-29: "replace the mission that suds gives you to just find one mud, pup, and battle it and beat it and take it follower little
// uninvolved follower. It's been swallowed." By question box: its attack a BELLY FLOP; ONE BIG ONE, alone; "Ground water and poison, unpredictable"; hit hard, it BURPS UP MUD on the spaces round it, and followers there are
// slowed; its Ultimate a GIANT WAVE that hits your whole team and pushes everyone back; the follower it swallowed is of THE CLASS YOU LACK. The first build changed its element each round; the owner, the same day: "No, it was
// supposed to be one creature that uses all 3 attacks and is classified as all of them": it IS GROUND, WATER and TOXIC, all three, always (`elements`: js/elements.js elementsNet), and each attack is one of them: the FLOP is
// GROUND, the BURP is TOXIC, the WAVE is WATER; which it does next nobody knows.
// it replaces the six insects (2026-12-23) and their equipment card altogether.
// It is an animal: no robot, no deck, no cards. It takes an enemy's turn in the card battle like any other (js/cardbattle.js _cbNextFoe, BY SPEED), and what it does in that turn is here. The fish that swim are scenery
// (view3d/mudpups.js); this one's body is theirs, bigger. THE AGENT'S, PROVISIONAL: every number below, where it comes out, how long you wait and how long it lies there, SUDS's words, which attack is which element, the statuses they leave, which class when two are equally few, the follower's having no element.
const MUDPUP = { name: "MUD PUP", els: ["ground", "water", "toxic"], of: { flop: "ground", burp: "toxic", wave: "water" }, names: { flop: "BELLY FLOP", burp: "MUD BURP", wave: "GIANT WAVE", dizzy: "DIZZY" }, status: { ground: "slow", water: "soak", toxic: "poison" }, spot: [-204, 308], bulk: [-205.5, 306.5, -202.5, 309.5],   // (where it lies out of the water, across Round Junction's south walkway, and the floor it blocks: tiles)
    near: 8, wait: 600, out: 1500, up: 240, land: 150, back: 150, tapped: 10, blast: 8, fuse: 45,   // (frames and tiles: how near you wait and how long; how long it lies there; its climb, where in it it reaches the walkway, and its way back in; how near a tap; how near the flask, and how long after it)
   
    hp: 3.4, flop: 1.3, leap: 3, splash: 0.5, burp: 0.9, burpAt: 2, hard: 0.10, slow: 240, slowK: 0.5, waveAt: 3, waveRest: 2, wave: 0.7, push: 2, t: { dizzy: 60, flop: 66, land: 34, burp: 60, spew: 26, wave: 116, crest: 50, run: 60, beat: 26 } };
const _mp = { foe: null, r: null, egg: null, over: 0, st: "down", t0: 0, w: 0, call: 0, near: false, dizzy: false };   // (st: down in the water, up climbing out, out across the walkway, in going back; w: how long you have waited)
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
    if (!mudpupIs(a)) return false;
    if (a._pupDizzy) {   // (THE FLASK set off beside its pool: "MUD PUP: dizzy at first", it misses its first turn)
        a._pupDizzy = false; T.pup = a._pup = { kind: "dizzy", el: "ground", t0: _mpF(), x0: a.x, y0: a.y, x1: a.x, y1: a.y, prey, done: true }; a.attackCooldown = 1e6; T.t0 = _mpF(); a._cbAtkRound = _cb.round;
        _cbLogAdd(MUDPUP.name + " \u00b7 DIZZY FROM THE BLAST \u00b7 MISSES ITS TURN", "foe"); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: "DIZZY", color: "#ffe14d", life: 80, vy: -0.04, size: 15 }); _cbRefresh(); return true;
    }
    const f0 = _mpF(), kind = mudpupPick(a, prey); if (!kind) return false; const P = { kind, el: MUDPUP.of[kind], t0: f0, x0: a.x, y0: a.y, x1: a.x, y1: a.y, prey };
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
function mudpupSpot() { return typeof _fp !== "undefined" && _fp && _fp.F && _fp.F.rooms.some(r => r.id === "sd_junction_nest") ? MUDPUP.spot : null; }
// THE BIG ONE AT ROUND JUNCTION (the owner, 2026-12-29: "You have sit at the bank and wait for a bit it will block the path until you click it or it hops back in later"; "bubbles and a shadow";
// "Put an explosive barrel next to the area in the water that will automatically spawn it, or wait"; "MUD PUP: back in the water"). While the mission is on it is under the pool: wait near where the railing is
// broken, or have a Mage set the flask off, and it hauls itself out across the walkway; tapped, you are asked; left alone, it goes back in, and the wait begins again. Beaten, it swims with the small ones.
const _MP_VIEW = { x: 0, y: 0, dirX: 0, dirY: 1, element: "ground", mudpup: true, resting: true, st: "down", t: 0, w: 0, dizzy: false };
function mudpupResting() {   // (for the 3D view, view3d/mudpups.js: which of its states, how far along it (0 to 1), how near it is to coming out)
    const s = mudpupSpot(); if (!s || !mudpupOn() || (_mp.foe && !_mp.foe.dead)) return null; const C = MUDPUP, e = _mpF() - _mp.t0;
    _MP_VIEW.x = s[0]; _MP_VIEW.y = s[1]; _MP_VIEW.st = _mp.st; _MP_VIEW.w = Math.min(1, _mp.w / C.wait); _MP_VIEW.dizzy = _mp.dizzy; _MP_VIEW.t = _mp.st === "up" ? Math.min(1, e / C.up) : _mp.st === "in" ? Math.min(1, e / C.back) : 0; return _MP_VIEW;
}
function mudpupFree() { return !!mudpupState().pupAt; }   // (beaten: it swims with the small ones, for the 3D view)
// the walkway under it, shut and open again: an object of the map's own kind, there only while it lies there (js/facilityplay.js facilitySolidSet: anyone standing there is put beside it)
function _mpBlock(on) {
    if (typeof _fp === "undefined" || !_fp || !_fp.F || typeof facilitySolidSet !== "function") return false; const b = MUDPUP.bulk;
    for (const M of [_fp.F, _fp.P]) if (M && !M.solids.some(q => q.id === "mudpup_bulk")) { M.solids.push({ id: "mudpup_bulk", kind: "mudpup_bulk", room: "sd_junction_ring_e", shape: "rect", bb: b.slice(), poly: [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], open: true, away: true }); if (M._ix) M._ix = null; }
    return facilitySolidSet("mudpup_bulk", !on);
}
function _mpGo(st) { _mp.st = st; _mp.t0 = _mpF(); if (st === "down") _mp.w = 0; if (st !== "out" && st !== "up") { _mpBlock(false); _mp.dizzy = false; if (typeof dialogueDismiss === "function") dialogueDismiss("suds:pup"); } }
// THE FLASK went off near its pool (js/hazards.js): up it comes, dizzy
function mudpupBlast(x, y) { const s = mudpupSpot(); if (!s || !mudpupOn() || _mp.foe || _mp.st !== "down" || Math.hypot(x - s[0], y - s[1]) > MUDPUP.blast) return false; _mp.dizzy = true; _mp.w = Math.max(_mp.w, MUDPUP.wait - MUDPUP.fuse); _mp.boom = true; if (typeof dialogueDismiss === "function") dialogueDismiss("suds:pipe");
    _mpPipe(["WHAT was that BANG?!", "Oh, Puddles. I'm so sorry, dear. Well... it did get you up. I forgive you both."], { key: "suds:pipe:bang", group: "suds:pipe", now: true }); return true; }
// A TAP on it while it lies there (js/targeting.js targetPress)
function mudpupTap(ex, ey) {
    if (_mp.st !== "out" || !mudpupOn() || _mp.foe || _ci.active || typeof _ciScreen !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false; const s = mudpupSpot(); if (!s || Math.hypot(player.x - s[0], player.y - s[1]) > MUDPUP.tapped) return false;
    const p = _ciScreen({ x: s[0], y: s[1] }, 30); if (!p || Math.hypot(ex - p[0], ey - p[1]) > 95) return false; _mpAsk(); return true;
}
function mudpupObjective() {
    const Q = mudpupState(), r = circuitSuds(); if (_mp.egg) return null;
    if (mudpupOn()) return { key: "suds:pup", title: "SUDS \u00b7 THE BIG MUD PUP", body: _mp.st === "out" ? "IT'S OUT OF THE WATER! TAP IT TO BATTLE IT BEFORE IT HOPS BACK IN." : "IT SWALLOWED A LITTLE FOLLOWER. WAIT BY THE WATER WHILE SUDS SINGS IT UP, OR HAVE A MAGE SHOOT THE FLASK FLOATING IN THE POOL.", hint: "ROUND JUNCTION, WHERE THE RAILING IS BROKEN AND MUDDY.", col: "#4fb6ff" };
    if (Q.pupAt) return null;
    const R = typeof facilityRoomAt === "function" && typeof _fp !== "undefined" && _fp && typeof player !== "undefined" ? facilityRoomAt(player.x, player.y, _fp.F) : null;   // (not taken yet: only while you are down in The Underground)
    if (!R || typeof R.id !== "string" || R.id.slice(0, 3) !== "sd_") return null; const beaten = r && r.beaten, had = typeof elementHad === "function" && elementHad("water");
    if (beaten && !Q.pupCalled) return null;   /* (beaten: nothing until he calls) */ return { key: beaten ? "suds:called" : "suds:find", title: "THE PURIFICATION CHAMBER", body: beaten ? "SUDS CALLED YOU THROUGH THE PIPES. SOMETHING HAS HAPPENED TO THE BIG MUD PUP. GO BACK AND SEE HIM." : had ? "SUDS KEEPS THE WATER PURE THERE SO THE WILDLIFE SURVIVES. HE WANTS A BATTLE." : "SUDS KEEPS THE WATER PURE THERE SO THE WILDLIFE SURVIVES. BEAT HIM FOR A WATER ENERGY CARD AND WATER ENERGY IN THE SHOP AND PACKS.", hint: "EAST OF ROUND JUNCTION.", col: "#4fb6ff" };
}
// MEETING SUDS (the owner, 2026-12-29, "Interview me about when you get to two sudd's quest"; three question boxes): calm and polite, he asks for a battle first, and you must win it; the mission waits for your NEXT VISIT, and a
// little while after you have left him his voice comes out of the pipes, wherever you are in The Underground; he loves the big one, his pet name for it PUDDLES (the battle still says MUD PUP); he stays at his filters and sings it
// up with a lullaby while you wait at Round Junction ("Just text"), the flask's bang horrifies him, then he forgives you; he thanks you through the pipes. THE AGENT'S, PROVISIONAL: every word he says, when he calls, the verses' timing.
const _MP_PIPE = { call: 600, every: 15, verse: 200, life: 160, song: ["\u266a Hmm hm hmmm... hush now, Puddles, blow your bubbles slow... \u266a", "\u266a Down where it's dark and the little ones sleep... \u266a", "\u266a ...up you come, Puddles, up from the deep... \u266a"] };   // (frames: out of his reach before he calls, how often that is looked at; from one verse to the next, and how long each stays)
function _mpPipe(text, o) { const r = circuitSuds(); return r && typeof dialogueSay === "function" ? dialogueSay(Object.assign({}, circuitSpeaker(r), { sub: "THROUGH THE PIPES" }), text, o) : null; }
function mudpupReady() { const r = circuitSuds(), Q = mudpupState(); return !!(r && r.beaten && !Q.pupAt && !mudpupTaken()); }   // (you have beaten him: the mission is yours to be asked)
function _mpCallTick() {
    if (_mpF() % _MP_PIPE.every || !mudpupReady() || mudpupState().pupCalled || typeof facilityRoomAt !== "function" || !_fp || !_fp.F) return; const r = circuitSuds(), R = facilityRoomAt(player.x, player.y, _fp.F);
    if (!R || typeof R.id !== "string" || R.id.slice(0, 3) !== "sd_" || Math.hypot(player.x - r.x, player.y - r.y) <= CIRCUIT.reach) return;
    if ((_mp.call += _MP_PIPE.every) < _MP_PIPE.call || (typeof dialogueCurrent === "function" && dialogueCurrent())) return;
    mudpupState().pupCalled = Math.max(1, typeof techClock === "number" ? techClock : _mpF()); _mpPipe("Hello? Excuse me? It's Suds, in the pipes. Could you come back to the chamber, please? Something's happened to Puddles.", { key: "suds:pipe:call", group: "suds:pipe" });
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
}
// SUDS talks on a visit (js/circuit.js circuitTick): the mission offered once you have beaten him, or how it goes. True when he said something of it (else his hello, and his battle)
function circuitSudsTalk(r) {
    if (typeof dialogueSay !== "function" || mudpupState().pupAt) return false;
    if (!mudpupTaken()) { if (!r.beaten) return false; dialogueSay(circuitSpeaker(r), ["Oh, thank you for coming back. It's Puddles, the biggest of the MUD PUPS and a dear friend of mine. Puddles has swallowed a little follower!",
            "They're at the bottom of Round Junction, just outside. I'll sing down the pipes; that always brings Puddles up. Would you wait there, battle gently, and get the little one out?"],
            { key: "suds:quest:offer", group: "circuit:suds", hold: true, choices: [{ label: "HELP SUDS", sub: "FIND THE BIG MUD PUP", col: r.col, fn: () => mudpupStart(r) }, { label: "NOT NOW", sub: "MAYBE LATER", col: "#8aa0c8", fn: () => dialogueDismiss("circuit:suds") }] }); return true; }
    dialogueSay(circuitSpeaker(r), "Any luck? Wait in Round Junction, by the muddy splashes where the railing's broken, and I'll sing down the pipes. Puddles can't resist a lullaby.", { key: "suds:quest:progress", group: "circuit:suds" }); return true;
}
function mudpupStart(r) {
    if (mudpupTaken() || mudpupState().pupAt) return false; const Q = mudpupState(); Q.pupTook = Math.max(1, typeof techClock === "number" ? techClock : _mpF());
    if (r && typeof dialogueSay === "function") dialogueSay(circuitSpeaker(r), "Thank you! Puddles is mud, water and poison all at once, and you never know which is coming. Mind the belly flop, and please, be gentle.", { key: "suds:quest:started", group: "circuit:suds", now: true });
    if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return true;
}
// tapped, you are asked; yes starts the battle
function _mpAsk() {
    const r = circuitSuds(); if (!r || typeof dialogueSay !== "function") return;
    _mpPipe("You found Puddles! Look at that belly \u2014 the little one is still moving in there. Gently, please.", { key: "suds:pup:ask:" + _mpF(), group: "suds:pup", hold: true, now: true, choices: [{ label: "BATTLE THE MUD PUP", sub: "LEVEL " + mudpupLevel(), col: "#c9a26a", fn: mudpupChallenge }, { label: "NOT NOW", sub: "LET IT LIE", col: "#8aa0c8", fn: () => dialogueDismiss("suds:pup") }] });
}
function mudpupLevel() { return circuitEggLevel(circuitSuds()); }   // (your followers' average)
function mudpupChallenge() {
    if (!mudpupOn() || _mp.foe || _ci.active || (typeof cardBattleActive === "function" && cardBattleActive())) return false; const s = mudpupSpot(); if (!s) return false;
    if (typeof dialogueDismiss === "function") dialogueDismiss("suds:pup"); const dizzy = _mp.dizzy; _mpGo("down");   /* (off the walkway, for the battle to be laid out; run or lost, it is back in the water) */ const a = mudpupMake(mudpupLevel(), s); if (!a) return false; _mp.foe = a; _mp.at = _mpF(); a._pupDizzy = dizzy;
    if (!cardBattleChoose(a)) { _mpGone(a); _mp.foe = null; return false; } return true;
}
function _mpGone(a) { a.dead = true; a.deathProcessed = true; a.progressCounted = true; a._xpGiven = true; if (typeof actors !== "undefined") actors = actors.filter(q => q !== a); }
// THE CLASS YOU LACK: the one you have fewest followers of (as many: Brawler, Mage, Technician in that order)
function mudpupClass() { const n = {}; for (const c of CIRCUIT.egg.classes) n[c] = 0; for (const f of circuitRoster()) if (n[f.role] !== undefined) n[f.role]++; return CIRCUIT.egg.classes.slice().sort((p, q) => (n[p] || 0) - (n[q] || 0))[0]; }
function _mpFree() {   // it coughs the little one up: unevolved, with no element yet, at your followers' average level; it hops to you
    const Q = mudpupState(), s = mudpupSpot() || [player.x, player.y]; if (Q.pupGot) return null; const role = mudpupClass(), a = circuitEggHop("none", role, mudpupLevel(), { x: s[0], y: s[1], col: "#c9a26a" }); if (!a) return null; a.muddy = true;   /* ("Swallowed follower: muddy look": mud on its glass, saved with it, view3d/gameview.js) */ Q.pupGot = role; return a;
}
// each frame (js/circuit.js circuitTick)
function mudpupTick() {
    const on = typeof cardBattleActive === "function" && cardBattleActive(), a = _mp.foe;
    if (a) { const Q = mudpupState();
        if (a.dead || !(a.health > 0)) { if (on) return; _mpGone(a); _mp.foe = null; Q.pupAt = Math.max(1, typeof techClock === "number" ? techClock : _mpF()); const f = _mpFree(), r = circuitSuds();
            if (r) _mpPipe("It coughed the little one up! " + (f ? "A " + (typeof roleLabel === "function" ? roleLabel(f.role) : f.role).toLowerCase() + ", and I think it wants to go with you. " : "") + "Puddles will be fine, just embarrassed. Oh, thank you. Thank you both.", { key: "suds:pup:won", group: "suds:pup", now: true }); if (typeof leaguePupBeaten === "function") leaguePupBeaten();   /* (then SIDE QUEST has something to say: js/league.js) */
            if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return; }
        if (!on && _mpF() - _mp.at > 30) { _mpGone(a); _mp.foe = null; }   // (you ran, or it won: it is back in the water)
        return; }
    if (on || _ci.active || typeof player === "undefined" || !player) return; if (!mudpupOn()) { if (_mp.st !== "down") _mpGo("down"); _mpCallTick(); return; } const s = mudpupSpot(); if (!s) return;
    const C = MUDPUP, e = _mpF() - _mp.t0, near = Math.hypot(player.x - s[0], player.y - s[1]) < C.near;
    if (_mp.st === "down") { if (near && !_mp.boom && _mp.w % _MP_PIPE.verse === 0 && _MP_PIPE.song[_mp.w / _MP_PIPE.verse]) _mpPipe(_MP_PIPE.song[_mp.w / _MP_PIPE.verse], { key: "suds:pipe:song:" + _mp.w / _MP_PIPE.verse, group: "suds:pipe", life: _MP_PIPE.life });
        if (!near && _mp.near && !_mp.boom && typeof dialogueDismiss === "function") dialogueDismiss("suds:pipe");   /* (walked off: the song is heard no more) */ _mp.near = near; if (near || _mp.boom) _mp.w++; if (_mp.w >= C.wait) { _mp.boom = false; _mpGo("up"); } }
    else if (_mp.st === "up") { if (e === C.land || (e > C.land && !_mp.shut)) { _mp.shut = true; _mpBlock(true); if (typeof shake !== "undefined") shake = Math.max(shake || 0, 7); if (_mp.dizzy && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: s[0], y: s[1], text: "DIZZY", color: "#ffe14d", life: 90, vy: -0.03, size: 15 }); } if (e >= C.up) { _mp.shut = false; _mpGo("out"); } }
    else if (_mp.st === "out") { const cur = typeof dialogueCurrent === "function" ? dialogueCurrent() : null; if (e >= C.out && !(cur && cur.group === "suds:pup")) _mpGo("in"); }
    else if (e >= C.back) _mpGo("down");
}
function mudpupReset() { if (typeof leagueReset === "function") leagueReset(); _mp.foe = null; _mp.st = "down"; _mp.w = 0; _mp.t0 = 0; _mp.call = 0; _mp.near = _mp.dizzy = _mp.shut = _mp.boom = false; }
