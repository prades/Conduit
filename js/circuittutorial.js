// ─────────────────────────────────────────────────────────
//  THE CIRCUIT'S TUTORIAL: a new contestant in the Crystal's great hall (docs/FACILITY-CIRCUIT.md §0, §4 R6)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-05: "let's try to work on the new tutorial, and it's going to take place, it's going to be the way we implement the new hexagon tile map. It'll be hosted there, and it will
// bridge the gap between the two games, making it whole." Then, of the agent's options: "Old facility + Circuit" (the hexagon floor with this tutorial becomes the one game; the old map and its
// tutorial retire once it is ready) and "Beat by beat" (the first beats behind ?hexfloor, shown, then the next). The play-by-play is the owner's (FACILITY-CIRCUIT.md §0). Built here:
//   BEAT 1 · THE OPENING   a new game on the hexagon floor (no follower saved) starts in the Crystal's great hall, the Crystal mid-speech: no dark screen, no arrival scene, no follower.
//                          Moving is taught by a small hint on screen only, no talk about it: you walk to the lit ring in front of the Crystal.
//   BEAT 2 · THE PICK      the Crystal shows three creatures, random each game, that hop out of it; one hops over and picks you; it is yours, at level 8 (the owner: so evolving's rule holds).
//                          The Crystal gives you an energy card and you evolve it, quick: a tap on FEED IT, a flash, done. Its lines approved word for word (the owner: "Yes lines good").
//                          Feeding it is not a must (the owner, 2026-12-07: "You don't need to do that. You can run to the shop and buy a pack and then involve [evolve] your follower that way, and that
//                          text bubble should go away."): evolved any way, by a card from a pack included, the beat is passed, the Crystal's box with FEED IT goes and its card is never given.
//                          WALKED AWAY FROM, IT CLOSES (the owner, 2026-12-11: "If you walk away from somebody for a quest, it should close and then in the quest line or the quest log it says
//                          go talk to whoever and whenever you go back the quest for the dialog box comes back up"): further than CIRCUIT_TUTORIAL.talk tiles from the Crystal its box goes and the
//                          quest box says GO TALK TO THE CRYSTAL; back within it, the box with FEED IT comes up again (Side Quest's talk has done the same since it was built: js/sidequest.js).
//                          Then it sends you to the Fire Carrier (the first match, as the Circuit's challenge is built today: §4 R2, R3).
// NOT BUILT YET (the next beats, §0): the scripted first match (two Quillstones, COUNTER lent, the finish by Instinct), the first pack with Blaze, the begging scene, formations at the board,
// the Ultimate's pop-up. Nothing of the old facility story runs here: no blackout, no old tutorial, no class picker, no three starting followers, no cards screen on a fresh run.
// THE AGENT'S, PROVISIONAL (for the owner): every line not marked approved; the three one of each class; the card's element (random among the elements found with a form for the follower's class);
// the hall's spots; the hint's and the quest box's words. &tutorial=skip in the address is a builder's switch: the hexagon floor as it was before (three followers, the tutorial passed).
const CIRCUIT_TUTORIAL = {
    level: 8,                       // the first follower's level (the owner, 2026-12-05)
    toward: [0.3, 1],               // which way from the Crystal the scene is laid out (on the floor): south of it, so that with the camera as it starts the Crystal stands up and to the right of you, clear of the talking box and the network panel
    start: 6.7, stage: 4.4, row: 2.8, apart: 1.3,   // tiles from the Crystal that way: where you start, the lit ring you walk to, the three's row (off its platform); a creature from the next
    clear: 0.8,                     // tiles a spot keeps from any piece of furniture
    reach: 1.2,                     // how near the ring counts as there (tiles)
    talk: 7, talkBack: 0.6,         // tiles from the Crystal its box with FEED IT shows: further and it closes; back within talk - talkBack and it comes up again (the margin: no flicker on the edge). The agent's, PROVISIONAL
    popEvery: 18, hop: 22, peak: 24, hopLen: 1.7, near: 1.3, pickAfter: 75,   // frames between the three hopping out; a hop's frames, height (px) and longest reach (tiles); how near it lands by you; frames they stand before one picks
    ringEvery: 26, ringR: 1.5,      // frames between the lit ring's ripples, and how far each spreads (tiles)
    col: "#19e6c1",
    lines: {
        // THE AGENT'S DRAFTS, for the owner's approval (the Crystal: a grand showman, warm, a fan of you; FACILITY-CIRCUIT.md §0)
        open: ["...and THAT is why nobody sits in the front row! Oh? A new face!",
               "Welcome, contestant, to my Circuit! I am the Crystal, and this whole facility is my stage.",
               "Everyone here battles everyone, chasing the best deck and the best three followers. And you have... nothing. Come, step into the light."],
        you: "?",
        three: "Three of my creations, fresh out of the Crystal. Hold still. You don't choose them. They choose you.",
        go: "Your first match is waiting in the Server Room: the Fire Carrier. Walk up and challenge it. Give my crowd a show!",
        // APPROVED word for word (the owner, 2026-12-05: "Yes lines good"; FACILITY-CIRCUIT.md §0, "Evolving in the tutorial")
        picked: "It picked you. Good instinct. But nobody walks onto my stage in their first form.",
        feed: "Feed it this.",
        better: "Better. Now you look like a contestant.",
    },
    hints: { walk: "TAP THE FLOOR TO WALK", carrier: "CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM" },
    types: ["brawler", "sniper", "camper"],   // the three: one of each class, in a random order
    beats: ["open", "three", "evolve", "carrier", "won"],   // in order, saved by name (a later build adds its beats after "won")
    rnd: null,                      // the dice (Math.random unless a test sets them)
};
const _ct = { beat: null, t: 0, spots: null, arrived: false, made: 0, three: [], picker: null, land: null, order: null, leaving: [], picked: null, uid: null, el: null, dropped: false, away: false, ringAt: -1e9, hintEl: null, hintNow: "" };
function _ctF() { return typeof frame !== "undefined" ? frame : 0; }
function _ctRnd() { return (CIRCUIT_TUTORIAL.rnd || Math.random)(); }
function _ctSkip() { return /[?&]tutorial=skip\b/.test((typeof window !== "undefined" && window.location && window.location.search) || ""); }
function circuitTutorialOn() { return !!_ct.beat && _ct.beat !== "won"; }
function circuitTutorialBeat() { return _ct.beat; }
function circuitTutorialPicked() { return _ct.picked; }
function circuitTutorialSpots() { return _ct.spots; }
function circuitTutorialHint() { return _ct.hintNow; }

// WHETHER A GAME BEGINS WITH IT (js/facilityplay.js facilityPlayStart, before anyone is made): on the hexagon floor, a new game (no follower saved) or one saved during it. A game saved without it
// (the old facility's, or one begun with &tutorial=skip) has it passed: it starts as the hexagon floor always has.
function circuitTutorialWanted(saved) {
    if (typeof HEX_FLOOR_ON === "undefined" || !HEX_FLOOR_ON || _ctSkip()) return false;
    const n = saved && Array.isArray(saved.followers) ? saved.followers.length : 0;
    if (!n) return true;
    return !!(saved.ctut && CIRCUIT_TUTORIAL.beats.indexOf(saved.ctut.beat) >= 0);
}
// THE START (js/facilityplay.js, after the hexagon floor and its robots are placed): the beat it was saved at, else the opening
function circuitTutorialStart(F, saved) {
    _ctReset();
    if (typeof crystal === "undefined" || !crystal || typeof player === "undefined" || !player) return false;
    _ct.spots = _ctSpots();
    const d = saved && saved.ctut && typeof saved.ctut === "object" ? saved.ctut : null, mine = followers.filter(f => f && !f.dead);
    let beat = d && CIRCUIT_TUTORIAL.beats.indexOf(d.beat) >= 0 ? d.beat : "open";
    if (!mine.length) beat = "open";   // (no one has picked you yet: from the start)
    else if (beat === "open" || beat === "three") beat = "evolve";
    if (beat === "evolve") {
        _ct.picked = (d && d.uid && mine.find(f => f.uid === d.uid)) || mine.find(f => !f.evolved) || null;
        if (_ct.picked && _ct.picked.evolved) _ct.picked = null;   // (saved after it evolved another way, before the beat moved on: passed)
        if (!_ct.picked) beat = "carrier";
        else { _ct.uid = _ct.picked.uid || null; _ct.el = d && _ctElOk(_ct.picked, d.el) ? d.el : _ctElFor(_ct.picked); if (!_ct.el) beat = "carrier"; }
    }
    if (beat === "open" || beat === "evolve") {   // you, in the Crystal's hall (a game saved later is left where the hexagon floor puts you)
        const at = beat === "open" ? _ct.spots.start : _ct.spots.stage;
        player.x = player.targetX = player.visualX = at[0]; player.y = player.targetY = player.visualY = at[1]; player.fpPath = null;
        if (_ct.picked) { const p = _ct.spots.row[1]; _ct.picked.x = p[0]; _ct.picked.y = p[1]; _ct.picked._fpPath = null; }
    }
    _ctGo(beat, !!d);
    return true;
}
function _ctReset() {
    for (const a of _ct.three.concat(_ct.leaving)) if (a && a._ctShow) _ctRemove(a);
    Object.assign(_ct, { beat: null, t: 0, spots: null, arrived: false, made: 0, three: [], picker: null, land: null, order: null, leaving: [], picked: null, uid: null, el: null, dropped: false, away: false, ringAt: -1e9 });
    _ctHint("");
}
// THE HALL'S SPOTS: on a line from the Crystal (CIRCUIT_TUTORIAL.toward), each on the nearest hex's middle you can stand on, clear of the furniture
function _ctSpots() {
    const C = CIRCUIT_TUTORIAL, cx = crystal.x, cy = crystal.y;
    let ux = C.toward[0], uy = C.toward[1]; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; const px = -uy, py = ux;
    const at = (d, side) => _ctStand(cx + ux * d + px * (side || 0), cy + uy * d + py * (side || 0));
    return { start: at(C.start), stage: at(C.stage), row: [at(C.row, -C.apart), at(C.row, 0), at(C.row, C.apart)], dir: [ux, uy] };
}
function _ctStand(x, y) {
    for (let r = 0; r <= 2.81; r += 0.4) for (let k = 0, n = r ? 12 : 1; k < n; k++) {
        const qx = x + Math.cos(k * Math.PI / 6) * r, qy = y + Math.sin(k * Math.PI / 6) * r, h = typeof cardHex === "function" ? cardHex(qx, qy) : [qx, qy];
        if (_ctClear(h[0], h[1])) return [h[0], h[1]];
    }
    return [x, y];
}
function _ctClear(x, y) {
    if (typeof facilityStandOk === "function" && !facilityStandOk(x, y)) return false;
    const F = typeof _fp !== "undefined" && _fp ? _fp.F : null, c = CIRCUIT_TUTORIAL.clear;
    if (F && F.solids) for (const s of F.solids) { if (!s.bb) continue; if (Math.hypot(Math.max(s.bb[0], Math.min(x, s.bb[2])) - x, Math.max(s.bb[1], Math.min(y, s.bb[3])) - y) < c) return false; }
    return true;
}

// ── THE BEATS ──
function _ctGo(beat, loaded) {
    const C = CIRCUIT_TUTORIAL, L = C.lines; _ct.beat = beat; _ct.t = _ctF();
    if (beat !== "evolve" && typeof dialogueDismiss === "function") dialogueDismiss("ctut:feed");   // (past the evolve, however it was passed: the Crystal's box with FEED IT goes)
    if (beat === "open") {
        _ctSay(L.open[0]); if (typeof dialogueSay === "function") dialogueSay("player", L.you, { key: "ctut:you", group: "ctut" });
        for (let i = 1; i < L.open.length; i++) _ctSay(L.open[i]);
        _ctHint(C.hints.walk);
    } else if (beat === "three") { _ctHint(""); _ctSay(L.three); }
    else if (beat === "evolve") { _ctHint(""); _ct.dropped = false; if (!loaded) _ctSay(L.picked); _ct.away = _ctAway(false); if (!_ct.away) _ctFeedLine(); }
    else if (beat === "carrier") { _ctHint(C.hints.carrier); if (!loaded) { _ctSay(L.better); _ctSay(L.go); } }
    else _ctHint("");
    if (!loaded && typeof facilitySaveWrite === "function" && beat !== "open" && beat !== "three") facilitySaveWrite();
}
function _ctSay(text) { if (typeof dialogueSay === "function") dialogueSay("crystal", text, { key: "ctut:" + text.slice(0, 24), group: "ctut" }); }
function _ctTalking() { return typeof dialogueLines === "function" && dialogueLines().some(l => l.group === "ctut"); }
// are you away from the Crystal (its box with FEED IT closed)? `was`: whether you were (the margin)
function _ctAway(was) { if (typeof player === "undefined" || !player || typeof crystal === "undefined" || !crystal) return false; const C = CIRCUIT_TUTORIAL, d = Math.hypot(player.x - crystal.x, player.y - crystal.y); return d > (was ? C.talk - C.talkBack : C.talk); }
// "Feed it this." with its button: the card is the Crystal's gift; a tap gives it up and the follower evolves
function _ctFeedLine() {
    if (typeof dialogueSay !== "function" || !_ct.el) return;
    const lab = typeof energyLabel === "function" ? energyLabel(_ct.el) : String(_ct.el).toUpperCase(), col = typeof energyColor === "function" ? energyColor(_ct.el) : CIRCUIT_TUTORIAL.col;
    dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.feed, { key: "ctut:feed", group: "ctut:feed", hold: true, choices: [{ label: "FEED IT", sub: "◆ " + lab + " ENERGY CARD", col, fn: () => circuitTutorialFeed() }] });
}

// EACH FRAME (js/facilitytutorial.js facilityTutorialTick)
function circuitTutorialTick() {
    if (!_ct.beat) return;
    const C = CIRCUIT_TUTORIAL, f0 = _ctF(), S = _ct.spots;
    for (const a of _ct.three) if (a && a._flight) _ctStep(a);
    for (const a of _ct.leaving.slice()) { if (a._flight) _ctStep(a); if (!a._flight) { _ctPuff(a.x, a.y, C.col); _ctRemove(a); _ct.leaving.splice(_ct.leaving.indexOf(a), 1); } }   // (back into the Crystal: gone)
    const battle = typeof cardBattleActive === "function" && cardBattleActive();
    if (_ct.hintEl) { const want = battle ? "" : _ct.hintNow; if (_ct.hintEl.textContent !== want || (want ? _ct.hintEl.style.display !== "block" : _ct.hintEl.style.display !== "none")) { _ct.hintEl.textContent = want; _ct.hintEl.style.display = want ? "block" : "none"; } }
    if (_ct.beat === "open") {
        if (f0 - _ct.ringAt >= C.ringEvery) { _ct.ringAt = f0; _ctRing(S.stage[0], S.stage[1], C.col, C.ringR, 40); }   // the lit ring where you are to stand: ripples spreading from it
        if (Math.hypot(player.x - S.stage[0], player.y - S.stage[1]) <= C.reach) { if (!_ct.arrived) _ctHint(""); _ct.arrived = true; }
        if (_ct.arrived && !_ctTalking()) _ctGo("three");
    } else if (_ct.beat === "three") {
        const T = f0 - _ct.t;
        while (_ct.made < 3 && T >= _ct.made * C.popEvery) _ctPop(_ct.made++);
        for (const a of _ct.three) if (a && !a._flight && a !== _ct.picker) _ctFace(a, player.x, player.y);
        if (!_ct.picker && _ct.made >= 3 && T >= 2 * C.popEvery + C.hop + C.pickAfter && !_ctTalking()) _ct.picker = _ct.three[Math.min(2, Math.floor(_ctRnd() * 3))] || null;   // one of them picks you
        const p = _ct.picker;
        if (p && !p._flight) {
            const dx = player.x - p.x, dy = player.y - p.y, d = Math.hypot(dx, dy);
            if (!_ct.land || Math.hypot(player.x - _ct.land[0], player.y - _ct.land[1]) > C.near * 2.2) _ct.land = d > 1e-6 ? _ctStand(player.x - dx / d * C.near, player.y - dy / d * C.near) : [p.x, p.y];   // (where it lands: by you on its side, clear of the furniture; chosen again only if you walk off)
            const L = _ct.land, lx = L[0] - p.x, ly = L[1] - p.y, ld = Math.hypot(lx, ly);
            if (ld > 0.05) { const step = Math.min(C.hopLen, ld); _ctFly(p, p.x + lx / ld * step, p.y + ly / ld * step, C.hop, C.peak); }   // a hop towards you
            else _ctPicked(p);
        }
    } else if (_ct.beat === "evolve") {
        const away = _ctAway(_ct.away);
        if (away !== _ct.away) { _ct.away = away; if (away) { if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:feed"); } else _ctFeedLine(); }   // (walked away: its box closes; back: it comes up again)
        const cur = typeof dialogueCurrent === "function" ? dialogueCurrent() : null;
        if (!_ct.dropped && cur && cur.key === "ctut:feed" && _ct.picked) {   // (an energy card drops)
            _ct.dropped = true; const col = typeof energyColor === "function" ? energyColor(_ct.el) : C.col;
            if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: _ct.picked.x, y: _ct.picked.y, text: "◆ " + (typeof energyLabel === "function" ? energyLabel(_ct.el) : _ct.el) + " ENERGY CARD", color: col, size: 14, life: 110, vy: -0.025 });
            _ctRing(_ct.picked.x, _ct.picked.y, col, 0.8);
        }
        if (!_ct.picked || _ct.picked.dead || _ct.picked.evolved) _ctGo("carrier");   // (evolved without FEED IT, by a card of your own from a pack: passed all the same)
    } else if (_ct.beat === "carrier") {
        const r = typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === "carrier_fire") : null;
        if (r && r.beaten) _ctGo("won");   // the first match won: the beats after it are not built yet
    }
}
// a creature hops out of the Crystal to its place in the row
function _ctPop(i) {
    const C = CIRCUIT_TUTORIAL, k = _ct.order || (_ct.order = _ctShuffle(C.types.slice()));
    const a = typeof spawnFollowerAtCrystal === "function" ? spawnFollowerAtCrystal(typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : "none", k[i]) : null; if (!a) return null;
    _ctOut(a); a._ctShow = true; a.stance = "follow"; a.x = a.targetX = crystal.x; a.y = a.targetY = crystal.y; a.health = a.maxHealth;
    const s = _ct.spots.row[i]; _ctFly(a, s[0], s[1], C.hop + 6, C.peak * 1.4); _ct.three[i] = a;
    _ctRing(crystal.x, crystal.y, C.col, 0.9);
    return a;
}
function _ctShuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(_ctRnd() * (i + 1))); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// IT PICKED YOU: it is yours at level 8; the other two hop back into the Crystal
function _ctPicked(p) {
    const C = CIRCUIT_TUTORIAL;
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: p.x, y: p.y, text: "!", color: "#ffe733", size: 22, life: 70, vy: -0.03 });
    for (const a of _ct.three) if (a && a !== p) { _ctFly(a, crystal.x, crystal.y, C.hop + 6, C.peak); _ct.leaving.push(a); }
    _ct.three = []; _ct.picker = null; _ct.land = null;
    _ctIn(p); _ctFace(p, player.x, player.y);
    p.level = Math.max(p.level || 1, C.level); if (typeof xpForLevel === "function") p.xp = xpForLevel(p.level);
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(p, true); p.health = p.maxHealth;
    _ct.picked = p; _ct.uid = typeof followerUid === "function" ? followerUid(p) : p.uid || null; _ct.el = _ctElFor(p);
    _ctGo(_ct.el ? "evolve" : "carrier");
}
// THE CRYSTAL'S CARD: an element found with a form for its class (the agent's, provisional: at random)
function _ctElOk(f, el) { return !!el && (typeof energyElementOk !== "function" || energyElementOk(el)) && typeof evolutionForElement === "function" && !!evolutionForElement(f, el); }
function _ctElFor(f) { const pool = (typeof elementsFound === "function" ? elementsFound() : []).filter(el => _ctElOk(f, el)); return pool.length ? pool[Math.min(pool.length - 1, Math.floor(_ctRnd() * pool.length))] : null; }
// FEED IT (the button in the Crystal's box): the card given and given up, and it evolves (EVOLVING BY SACRIFICE, js/energy.js energyEvolve; the game without it: its form at once)
function circuitTutorialFeed() {
    const f = _ct.picked, el = _ct.el; if (_ct.beat !== "evolve" || !f || f.dead || !el) return false;
    let done = false;
    if (typeof energySacrificeOn === "function" && energySacrificeOn()) { if (typeof energyAdd === "function") energyAdd(el, 1); done = typeof energyEvolve === "function" && energyEvolve(f, el); if (!done && typeof energyAdd === "function") energyAdd(el, -1); }
    else { const d = typeof evolutionForElement === "function" ? evolutionForElement(f, el) : null; if (d && typeof evoApply === "function") { if (typeof energySetElement === "function") energySetElement(f, el); evoApply(f, d); done = true; } }
    if (!done) { const why = typeof energyEvolveWhyNot === "function" ? energyEvolveWhyNot(f, el) : null; if (why && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: why, color: "#ff8a6a", size: 12, life: 80, vy: -0.03 }); return false; }
    const col = typeof energyColor === "function" ? energyColor(el) : CIRCUIT_TUTORIAL.col;
    _ctRing(f.x, f.y, col, 1.2); _ctPuff(f.x, f.y, col);   // a quick flash
    _ctGo("carrier");   // (the box with FEED IT goes there)
    return true;
}

// ── THE CREATURES ON SHOW: out of your lists (no squad, no save, no wandering) until one picks you ──
function _ctOut(a) {
    const i = followers.indexOf(a); if (i >= 0) followers.splice(i, 1);
    const l = typeof followerByElement !== "undefined" ? followerByElement[a.element] : null; if (l) { const j = l.indexOf(a); if (j >= 0) l.splice(j, 1); }
    a.partySlot = undefined; a.post = null; if (typeof partySync === "function") partySync(false); if (typeof partyBarRender === "function") partyBarRender(true);
}
function _ctIn(a) {
    delete a._ctShow; a._flight = null; a.stance = "follow"; a.returningToCrystal = false; a._fpPath = null;
    if (followers.indexOf(a) < 0) followers.push(a);
    if (typeof followerByElement !== "undefined") { const l = followerByElement[a.element] = followerByElement[a.element] || []; if (l.indexOf(a) < 0) l.push(a); }
    if (typeof partyAdmit === "function") partyAdmit(a); if (typeof partyBarRender === "function") partyBarRender(true);
}
function _ctRemove(a) {
    a.dead = true; a.deathProcessed = true; a.progressCounted = true; a._xpGiven = true; a._ctShow = false; a._flight = null;
    if (typeof actors !== "undefined") { const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); }
    const i = followers.indexOf(a); if (i >= 0) followers.splice(i, 1);
}
// updateNPC asks first (js/npc.js): one on show is moved by its hop and nothing else
function circuitTutorialHolds(a) { if (!a || !a._ctShow) return false; if (a._flight) _ctStep(a); return true; }
// A HOP: the thrown follower's record (js/techabilities.js techFlightLift draws its height, in 2D and in the 3D view: view3d/gamemap.js flightLift), stepped here
function _ctFly(a, x1, y1, dur, peak) {
    const lift = (x, y) => typeof facilityLiftPx === "function" ? facilityLiftPx(x, y) : 0;
    a._flight = { kind: "ctut", x0: a.x, y0: a.y, x1, y1, t0: _ctF(), dur, peak, z0: lift(a.x, a.y), z1: lift(x1, y1) };
}
function _ctStep(a) {
    const F = a._flight; if (!F || F.kind !== "ctut") return false;
    const t = Math.min(1, Math.max(0, (_ctF() - F.t0) / F.dur)), dx = F.x1 - F.x0, dy = F.y1 - F.y0, d = Math.hypot(dx, dy);
    a.x = F.x0 + dx * t; a.y = F.y0 + dy * t; a.lastX = a.x; a.lastY = a.y; if (d > 1e-6) { a.dirX = dx / d; a.dirY = dy / d; }
    if (t >= 1) { a._flight = null; a.targetX = a.x; a.targetY = a.y; }
    return true;
}
function _ctFace(a, x, y) { const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy); if (d > 1e-6) { a.dirX = dx / d; a.dirY = dy / d; } }
function _ctRing(x, y, color, radius, life) { if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x, y, radius: radius || 0.9, color, life: life || 30 }); }
function _ctPuff(x, y, color) { if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x, y, color, radius: 0.8, life: 22 }); }

// ── THE HINT: a small line at the top of the screen (the owner: moving "taught by a small hint on screen only") ──
const _CT_CSS = "#ctHint{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:45;display:none;padding:8px 16px;background:rgba(7,13,31,.86);border:1px solid #19e6c1;color:#bff7ec;" +
    "font:italic 900 14px var(--neo-font,monospace);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;pointer-events:none}";
function _ctHint(text) {
    _ct.hintNow = text || "";
    if (typeof document === "undefined" || !document.createElement || !document.body) return;
    if (!_ct.hintEl) { if (!_ct.hintNow) return; const st = document.createElement("style"); st.textContent = _CT_CSS; (document.head || document.body).appendChild(st); const el = document.createElement("div"); el.id = "ctHint"; document.body.appendChild(el); _ct.hintEl = el; }
    _ct.hintEl.textContent = _ct.hintNow; _ct.hintEl.style.display = _ct.hintNow ? "block" : "none";
}

// THE QUEST BOX (js/tutorial.js objectiveCurrent asks here first): the beat's objective
function circuitTutorialObjective() {
    if (!circuitTutorialOn()) return null;
    const col = CIRCUIT_TUTORIAL.col, b = _ct.beat, T = "THE CIRCUIT · ";
    if (b === "open") return { key: "ct:open", title: T + "STEP INTO THE LIGHT", body: "WALK TO THE LIT RING IN FRONT OF THE CRYSTAL.", hint: CIRCUIT_TUTORIAL.hints.walk, col };
    if (b === "three") return { key: "ct:three", title: T + "YOUR FIRST FOLLOWER", body: "HOLD STILL. ONE OF THE CRYSTAL'S CREATURES WILL PICK YOU.", hint: "", col };
    if (b === "evolve" && _ct.away) return { key: "ct:evolve:talk", title: T + "EVOLVE IT", body: "GO TALK TO THE CRYSTAL: IT HAS A CARD FOR YOUR FOLLOWER.", hint: "OR EVOLVE IT WITH A CARD FROM A PACK, AT THE CARD SHOP.", col };   // (walked away from it: the owner, 2026-12-11)
    if (b === "evolve") return { key: "ct:evolve", title: T + "EVOLVE IT", body: "FEED IT THE CRYSTAL'S CARD, OR A CARD FROM A PACK.", hint: "TAP FEED IT, OR BUY A PACK AT THE CARD SHOP.", col };   // (either way: the owner, 2026-12-07, "You don't need to do that")
    if (b === "carrier") return { key: "ct:carrier", title: T + "YOUR FIRST MATCH", body: "CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM.", hint: "WALK UP TO IT AND TAP IT.", col };
    return null;
}
// THE SAVE (js/facilitysave.js): the beat, the card's element and who picked you; nothing when it is not running (a game without it has it passed)
function circuitTutorialSave() { return _ct.beat ? { beat: _ct.beat, el: _ct.el || null, uid: (_ct.picked && _ct.picked.uid) || _ct.uid || null } : undefined; }
