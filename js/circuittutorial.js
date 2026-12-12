// ─────────────────────────────────────────────────────────
//  THE CIRCUIT'S TUTORIAL: a new contestant in the Crystal's great hall (docs/FACILITY-CIRCUIT.md §0, §4 R6)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-05: "let's try to work on the new tutorial, and it's going to take place, it's going to be the way we implement the new hexagon tile map. It'll be hosted there, and it will
// bridge the gap between the two games, making it whole." Then, of the agent's options: "Old facility + Circuit" (the hexagon floor with this tutorial becomes the one game; the old map and its
// tutorial retire once it is ready) and "Beat by beat" (the first beats behind ?hexfloor, shown, then the next). The play-by-play is the owner's (FACILITY-CIRCUIT.md §0). Then, 2026-12-06:
// "the carriers are the ones that give you followers [...] they have only egg followers [...] during the first battle you only battle with egg creatures 1v1, and then the second battle it's 2v2,
// but one of his eggs evolves mid-fight. and after the battle yours evolves too, but you get to choose what the evolution is"; answered: "Move it after battle 2", "Split across both", "Beat a
// Carrier, get its egg", "It spends an energy card"; 2026-12-11: "Fire, then the next", "Your choice", "Match your follower"; 2026-12-12: "Let's build out the tutorial more the carriers reward
// followers". Built here:
//   BEAT 1 · THE OPENING   a new game on the hexagon floor (no follower saved) starts in the Crystal's great hall, the Crystal mid-speech: no dark screen, no arrival scene, no follower.
//                          Moving is taught by a small hint on screen only, no talk about it: you walk to the lit ring in front of the Crystal.
//   BEAT 2 · THE PICK      the Crystal shows three creatures, random each game, that hop out of it; one hops over and picks you; it is yours, at level 8 (the owner: so evolving's rule holds).
//                          It stays in its first form (the Crystal's "Feed it this." here is SUPERSEDED, "Move it after battle 2"): the Crystal sends you to the Fire Carrier.
//   BATTLE 1 · THE FIRE CARRIER (beat "carrier")   its match: eggs, 1 against 1, at your first follower's level (circuitTutorialLineup; js/circuit.js circuitLineup).
//   ITS EGG (beat "egg1")  beaten, the Fire Carrier waits where it stands with one of its eggs: your choice of class (BRAWLER, MAGE, TECHNICIAN in its box), a fire egg at your first follower's
//                          level; it hops over to you. That is follower 2.
//   BATTLE 2 · THE NEXT CARRIER (beat "next")   the Ice Carrier (the agent's reading of "the next along": the Carrier nearest the Fire Carrier's area, the Experiment Lab's): eggs, 2 against 2;
//                          from its round CIRCUIT_TUTORIAL.matches.next.evolveRound it evolves one of its eggs by an energy card (js/circuitcards.js _ccEvolve), and the Crystal says so.
//   ITS EGG (beat "egg2")  its egg, your choice of class: follower 3.
//   THE EVOLVE (beat "choose")   back at the Crystal: "Feed it this." with CHOOSE ITS EVOLUTION, which opens your first follower's roster card on CHOOSE ITS EVOLUTION (js/squadfly.js, build hi),
//                          the Crystal's cards there, one of each element with a form for its class; the one chosen is given and spent; "Better. Now you look like a contestant." (beat "done").
//   Feeding it is not a must (the owner, 2026-12-07): evolved any way before or at the beat, the beat is passed.
//   WALKED AWAY FROM, IT CLOSES (the owner, 2026-12-11): a box that waits for you (a Carrier's eggs, the Crystal's CHOOSE ITS EVOLUTION) closes further than CIRCUIT_TUTORIAL.talk tiles from its
//                          speaker; the quest box says GO TALK TO it; back within talk - talkBack the box comes up again (Side Quest's talk has done the same since it was built: js/sidequest.js).
// NOT BUILT YET (§0): the scripted lessons inside the two matches (the Crystal naming the card each turn, COUNTER lent, the finish by Instinct, the pause that keeps you from losing): the matches
// are the Circuit's challenge as built (§4 R2, R3, RI) with eggs; the first pack with Blaze, the begging scene (no begging to hook into), formations at the board, the Ultimate's pop-up.
// THE AGENT'S, PROVISIONAL (for the owner): every line not marked approved (the drafts are listed in FACILITY-CIRCUIT.md §0); the three one of each class; each Carrier's egg the class of its own
// form; the round its egg evolves on, and which; the hall's spots; the hint's and the quest box's words. &tutorial=skip in the address is a builder's switch: the hexagon floor as it was before
// (three followers, the tutorial passed).
const CIRCUIT_TUTORIAL = {
    level: 8,                       // the first follower's level (the owner, 2026-12-05)
    toward: [0.3, 1],               // which way from the Crystal the scene is laid out (on the floor): south of it, so that with the camera as it starts the Crystal stands up and to the right of you, clear of the talking box and the network panel
    start: 6.7, stage: 4.4, row: 2.8, apart: 1.3,   // tiles from the Crystal that way: where you start, the lit ring you walk to, the three's row (off its platform); a creature from the next
    clear: 0.8,                     // tiles a spot keeps from any piece of furniture
    reach: 1.2,                     // how near the ring counts as there (tiles)
    talk: 7, talkBack: 0.6,         // tiles from a speaker (the Crystal, a Carrier) its waiting box shows: further and it closes; back within talk - talkBack and it comes up again (the margin: no flicker on the edge). The agent's, PROVISIONAL
    popEvery: 18, hop: 22, peak: 24, hopLen: 1.7, near: 1.3, pickAfter: 75,   // frames between the three hopping out; a hop's frames, height (px) and longest reach (tiles); how near it lands by you; frames they stand before one picks
    ringEvery: 26, ringR: 1.5,      // frames between the lit ring's ripples, and how far each spreads (tiles)
    col: "#19e6c1",
    // THE CARRIERS' MATCHES (the owner, 2026-12-06 and 11; FACILITY-CIRCUIT.md §0): the beat it is fought in, the robot, its eggs (so many: "1v1", "2v2"), the beat its egg is given in; the round
    // the second one evolves an egg on is the agent's, PROVISIONAL. The robots and their areas: js/circuit.js CIRCUIT.robots.
    matches: { carrier: { robot: "carrier_fire", vs: 1, egg: "egg1", room: "THE SERVER ROOM" }, next: { robot: "carrier_ice", vs: 2, egg: "egg2", room: "THE EXPERIMENT LAB", evolveRound: 2 } },
    classes: ["brawler", "sniper", "camper"],   // an egg's class, your choice (the owner: "Your choice")
    lines: {
        // THE AGENT'S DRAFTS, for the owner's approval (the Crystal: a grand showman, warm, a fan of you; FACILITY-CIRCUIT.md §0)
        open: ["...and THAT is why nobody sits in the front row! Oh? A new face!",
               "Welcome, contestant, to my Circuit! I am the Crystal, and this whole facility is my stage.",
               "Everyone here battles everyone, chasing the best deck and the best three followers. And you have... nothing. Come, step into the light."],
        you: "?",
        three: "Three of my creations, fresh out of the Crystal. Hold still. You don't choose them. They choose you.",
        go: "Your first match is waiting in the Server Room: the Fire Carrier. Walk up and challenge it. Give my crowd a show!",
        // THE AGENT'S DRAFTS, 2026-12-12 (the Carriers' eggs; listed for the owner line by line in FACILITY-CIRCUIT.md §0)
        // APPROVED word for word (the owner, 2026-12-12: lines 1, 2, 4, 5, 6 and 7 of FACILITY-CIRCUIT.md §0's draft lines; line 1 "Keep all 3 sentences"). Line 3 (the Crystal after the fire egg)
        // and line 10 (the refusing Crystal) were CUT the same day: after the fire egg no line, the quest box points the way
        picked: "It picked you. Good instinct. But nobody walks onto my stage in their first form.",
        evolving: "Watch that egg! One energy card, and it evolves. Your turn comes after this match.",
        back: "Three followers! Now come back to my hall. Your first one has waited long enough.",
        ready: "Two Carriers down. And nobody goes far in my Circuit in their first form.",
        gift: { carrier_fire: "A deal's a deal. One of my eggs is yours. Pick its class.",
                carrier_ice: "You cracked my eggs. Fair is fair: choose one, any class." },
        // APPROVED word for word (the owner, 2026-12-05: "Yes lines good"); their moment moved after battle 2 (the owner, 2026-12-06: "Move it after battle 2")
        feed: "Feed it this.",
        better: "Better. Now you look like a contestant.",
    },
    // HOLD UNTIL THE BEAT (the owner, 2026-12-12: "Hold until the beat"): in these beats no follower can be evolved, by any card or way, until the Crystal's evolve beat after battle 2 (circuitTutorialEvolveHold);
    // where you would try, this reason (the agent's words, PROVISIONAL)
    holdBeats: { open: 1, three: 1, carrier: 1, egg1: 1, next: 1, egg2: 1 },
    holdWhy: "NOT YET · THE CRYSTAL SAYS WHEN",
    // THE SCRIPTED LESSONS inside the two Carrier matches (the owner, 2026-12-05 and 06; FACILITY-CIRCUIT.md §0: the five-turn lesson "Split across both": battle 1 teaches moving, attacking and energy;
    // battle 2 planning a turn, COUNTER lent at the robot's big hit, Instinct, and shows the Carrier's egg evolving). The approved lines of the five turns (2026-12-05, "Looks good") are not written in any
    // document the agent can read (FACILITY-CIRCUIT.md §0, "A gap in this document"), so EVERY LINE BELOW IS THE AGENT'S DRAFT, PROVISIONAL, for the owner's line-by-line vetting; {SECOND} is the
    // follower's second attack's name, {NAME} the follower's. The hints (the strip at the top in a battle) and the beeps (the robot's readouts over its head: the owner, 2026-12-05, "the robot speaks
    // only in beeps and short readouts") are the agent's too.
    lessons: {
        lines: {
            move: "Lesson one: my floor is hexes. Drag MOVE onto a lit hex and step toward that egg. Then END TURN.",
            attack: "Closer! Now drag its BASIC ATTACK onto the egg. Every follower does one thing a turn: move, attack or play a card.",
            energy: "See that card in your hand? That's energy. Drag it onto your follower. Energy pays for attacks, and the strong ones cost more.",
            energyThen: "Now drag {SECOND} onto the egg.",
            free: "Move, attack, energy: that's a match! Now finish it, the crowd is waiting.",
            plan: "Two followers, two orders. Give each one a card, then END TURN: they play out in the order you gave them.",
            counter: "FREEZE! That was a big hit. Here, borrow my COUNTER. Drag it onto your {NAME}: it blocks, and hits back the first one to strike it.",
            counterBack: "And I'll take my COUNTER back now. Our little secret.",
            instinct: "Feel that? Pressing forward fills your squad's Instinct. Choose an upgrade: it lasts the whole match.",
            finish: "Now finish the match! Give my crowd a knockout!",
            coach: "Hold it! Nobody falls in my first lessons. Drag BLOCK onto your {NAME}: a block halves the next hit.",
        },
        hints: { move: "DRAG MOVE ONTO A LIT HEX · END TURN", attack: "DRAG BASIC ATTACK ONTO THE EGG", energy: "DRAG THE ENERGY CARD ONTO YOUR FOLLOWER", energyThen: "NOW DRAG {SECOND} ONTO THE EGG",
            plan: "AN ORDER FOR EACH FOLLOWER · END TURN", wait: "PLAN YOUR TURN · AN ORDER FOR EACH", counter: "DRAG COUNTER ONTO {NAME}", instinct: "CHOOSE AN INSTINCT UPGRADE",
            finish: "KNOCK OUT THE CARRIER'S EGGS", coach: "DRAG BLOCK ONTO {NAME}" },
        buttons: { counter: { label: "TAKE COUNTER", sub: "◆ LENT BY THE CRYSTAL · FREE THIS ROUND" }, coach: { label: "GOT IT", sub: "◆ BLOCK HALVES THE NEXT HIT" } },
        beeps: { start: "BEEP BOOP · CHALLENGER DETECTED", evolve: "BZZT · ◆ ENERGY CARD · EVOLVE", big: "WHIRR · FULL POWER", freeze: "BEEP?", coach: "...BEEP?", lost: "BWOOOP" },
        refuse: "\u25c6 FIRST: ",   // (an order the lesson does not want this turn: the banner says so, with the step's hint)
        counterBy: 4,                   // battle 2: the round COUNTER is lent at the latest, if the robot has landed no big hit by then (the agent's, PROVISIONAL)
        bigCard: "elem_surge",          // battle 2: the card kept in the Ice Carrier's hand till its big hit lands (its own deck's; ELEMENTAL SURGE ×1.5: the agent's, PROVISIONAL)
    },
    hints: { walk: "TAP THE FLOOR TO WALK", carrier: "CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM", next: "CHALLENGE THE ICE CARRIER IN THE EXPERIMENT LAB", back: "GO BACK TO THE CRYSTAL" },
    types: ["brawler", "sniper", "camper"],   // the three: one of each class, in a random order
    // in order, saved by name. "evolve" (FEED IT before the first match) is SUPERSEDED: a game saved at it comes back on the way to the Fire Carrier. "won" was the end of the part built until
    // 2026-12-12: a game saved there stays passed (untouched). The Carriers' beats come after it; "done" is their end.
    beats: ["open", "three", "evolve", "carrier", "won", "egg1", "next", "egg2", "choose", "done"],
    rnd: null,                      // the dice (Math.random unless a test sets them)
};
const _ct = { lesson: null, beat: null, t: 0, spots: null, arrived: false, made: 0, three: [], picker: null, land: null, order: null, leaving: [], picked: null, uid: null, away: false, ringAt: -1e9, hintEl: null, hintNow: "", hops: [], robotEvolved: null };
function _ctF() { return typeof frame !== "undefined" ? frame : 0; }
function _ctRnd() { return (CIRCUIT_TUTORIAL.rnd || Math.random)(); }
function _ctSkip() { return /[?&]tutorial=skip\b/.test((typeof window !== "undefined" && window.location && window.location.search) || ""); }
function circuitTutorialOn() { return !!_ct.beat && _ct.beat !== "won" && _ct.beat !== "done"; }
function circuitTutorialBeat() { return _ct.beat; }
function circuitTutorialPicked() { return _ct.picked; }
function circuitTutorialSpots() { return _ct.spots; }
function circuitTutorialHint() { return _ct.hintNow; }
function circuitTutorialRobotEvolve() { return _ct.robotEvolved; }
// HOLD UNTIL THE BEAT (the owner, 2026-12-12): in the tutorial's beats before the Crystal's evolve beat, a reason no follower of yours can be evolved (js/energy.js energyEvolveWhyNot, js/evolution.js
// evoCheck, js/squadfly.js's picture); null when it may (from the evolve beat on, a game past the tutorial, or not one of yours)
function circuitTutorialEvolveHold(f) { if (!_ct.beat || !CIRCUIT_TUTORIAL.holdBeats[_ct.beat] || !f || f.team === "red" || f.isRival) return null; return CIRCUIT_TUTORIAL.holdWhy; }   // (the Carrier's egg evolved mid-fight: { robot, form, round }, or null)

// WHETHER A GAME BEGINS WITH IT (js/facilityplay.js facilityPlayStart, before anyone is made): on the hexagon floor, a new game (no follower saved) or one saved during it. A game saved without it
// (the old facility's, or one begun with &tutorial=skip) has it passed: it starts as the hexagon floor always has.
function circuitTutorialWanted(saved) {
    if (typeof HEX_FLOOR_ON === "undefined" || !HEX_FLOOR_ON || _ctSkip()) return false;
    const n = saved && Array.isArray(saved.followers) ? saved.followers.length : 0;
    if (!n) return true;
    return !!(saved.ctut && CIRCUIT_TUTORIAL.beats.indexOf(saved.ctut.beat) >= 0);
}
// THE START (js/facilityplay.js, after the hexagon floor and its robots are placed): the beat it was saved at, else the opening. A game saved at the old evolve (SUPERSEDED) comes back on the way to
// the Fire Carrier; a game saved after the opening is left where the hexagon floor puts you.
function circuitTutorialStart(F, saved) {
    _ctReset();
    if (typeof crystal === "undefined" || !crystal || typeof player === "undefined" || !player) return false;
    _ct.spots = _ctSpots();
    const d = saved && saved.ctut && typeof saved.ctut === "object" ? saved.ctut : null, mine = followers.filter(f => f && !f.dead);
    let beat = d && CIRCUIT_TUTORIAL.beats.indexOf(d.beat) >= 0 ? d.beat : "open";
    if (!mine.length) beat = "open";   // (no one has picked you yet: from the start)
    else if (beat === "open" || beat === "three" || beat === "evolve") beat = "carrier";
    if (beat !== "open" && beat !== "won" && beat !== "done") {   // who picked you (its uid, saved), else your first follower
        _ct.picked = (d && d.uid && mine.find(f => f.uid === d.uid)) || mine[0] || null; _ct.uid = (_ct.picked && _ct.picked.uid) || null;
        if (beat === "choose" && (!_ct.picked || _ct.picked.evolved)) beat = "done";   // (saved the moment it evolved: past it)
    }
    if (beat === "open") { const at = _ct.spots.start; player.x = player.targetX = player.visualX = at[0]; player.y = player.targetY = player.visualY = at[1]; player.fpPath = null; }   // you, in the Crystal's hall
    _ctGo(beat, !!d);
    return true;
}
function _ctReset() {
    for (const a of _ct.three.concat(_ct.leaving)) if (a && a._ctShow) _ctRemove(a);
    for (const a of _ct.hops) if (a) { delete a._ctHop; a._flight = null; }
    if (_ct.lesson) circuitTutorialLessonEnd();
    Object.assign(_ct, { lesson: null, beat: null, t: 0, spots: null, arrived: false, made: 0, three: [], picker: null, land: null, order: null, leaving: [], picked: null, uid: null, away: false, ringAt: -1e9, hops: [], robotEvolved: null });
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
    if (beat !== "choose" && typeof dialogueDismiss === "function") dialogueDismiss("ctut:feed");   // (past the evolve, however it was passed: the Crystal's box with CHOOSE ITS EVOLUTION goes)
    if (beat !== "egg1" && beat !== "egg2" && typeof dialogueDismiss === "function") dialogueDismiss("ctut:gift");   // (an egg chosen: the Carrier's box goes)
    if (beat === "open") {
        _ctSay(L.open[0]); if (typeof dialogueSay === "function") dialogueSay("player", L.you, { key: "ctut:you", group: "ctut" });
        for (let i = 1; i < L.open.length; i++) _ctSay(L.open[i]);
        _ctHint(C.hints.walk);
    } else if (beat === "three") { _ctHint(""); _ctSay(L.three); }
    else if (beat === "carrier") { _ctHint(C.hints.carrier); if (!loaded) _ctSay(L.go); }
    else if (beat === "egg1" || beat === "egg2") { _ctHint(""); const r = _ctGiver(); _ct.away = r ? _ctAwayFrom(r, false) : true; if (!_ct.away) _ctGiftLine(); }
    else if (beat === "next") _ctHint(C.hints.next);   // (no line: the Crystal's line 3 was cut, the owner, 2026-12-12; the quest box points the way)
    else if (beat === "choose") { if (!loaded) { _ctSay(L.back); _ctSay(L.ready); } _ct.away = _ctAway(false); _ctHint(_ct.away ? C.hints.back : ""); if (!_ct.away) _ctFeedLine(); }
    else _ctHint("");
    if (!loaded && typeof facilitySaveWrite === "function" && beat !== "open" && beat !== "three") facilitySaveWrite();
}
function _ctSay(text) { if (typeof dialogueSay === "function") dialogueSay("crystal", text, { key: "ctut:" + text.slice(0, 24), group: "ctut" }); }
function _ctTalking() { return typeof dialogueLines === "function" && dialogueLines().some(l => l.group === "ctut"); }
// are you away from a speaker (its waiting box closed)? `was`: whether you were (the margin)
function _ctAwayFrom(q, was) { if (typeof player === "undefined" || !player || !q) return false; const C = CIRCUIT_TUTORIAL, d = Math.hypot(player.x - q.x, player.y - q.y); return d > (was ? C.talk - C.talkBack : C.talk); }
function _ctAway(was) { return typeof crystal !== "undefined" && !!crystal && _ctAwayFrom(crystal, was); }
// "Feed it this." (approved; moved after battle 2) with its button: CHOOSE ITS EVOLUTION, the Crystal's cards on your first follower's roster card
function _ctFeedLine() {
    if (typeof dialogueSay !== "function" || !_ct.picked) return;
    dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.feed, { key: "ctut:feed", group: "ctut:feed", hold: true, choices: [{ label: "CHOOSE ITS EVOLUTION", sub: "◆ THE CRYSTAL'S ENERGY CARD · ITS FORM YOUR CHOICE", col: CIRCUIT_TUTORIAL.col, fn: () => circuitTutorialChoose() }] });
}
// THE CARRIERS: the match a beat is fought in, the match whose egg a beat gives, the robot
function _ctMatch(beat) { const M = CIRCUIT_TUTORIAL.matches; return beat === "carrier" ? M.carrier : beat === "next" ? M.next : null; }
function _ctEggMatch(beat) { const M = CIRCUIT_TUTORIAL.matches; return beat === "egg1" ? M.carrier : beat === "egg2" ? M.next : null; }
function _ctRobot(id) { return typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === id) || null : null; }
function _ctGiver() { const M = _ctEggMatch(_ct.beat); return M ? _ctRobot(M.robot) : null; }
function _ctLevel() { const f = _ct.picked && !_ct.picked.dead ? _ct.picked : followers.find(q => q && !q.dead); return Math.max(1, (f && f.level) || CIRCUIT_TUTORIAL.level); }   // ("Match your follower")
// what a Carrier sends out in its match (js/circuit.js circuitLineup asks): its own forms' eggs, so many, at your first follower's level; the second evolves one mid-fight. Null: its own forms
function circuitTutorialLineup(r) {
    const M = _ctMatch(_ct.beat); if (!M || !r || r.id !== M.robot || !r.def || !r.def.forms.length) return null;
    const forms = []; for (let i = 0; i < M.vs; i++) forms.push(r.def.forms[Math.min(i, r.def.forms.length - 1)]);   // (each egg its own form's: the agent's, PROVISIONAL)
    return { forms, eggs: true, level: _ctLevel(), evolve: M.evolveRound ? { round: M.evolveRound } : null };
}
// a Carrier beaten (js/circuit.js): in its match, on to its egg
function circuitTutorialRobotLost(r, U) { const M = _ctMatch(_ct.beat); if (M && r && r.id === M.robot && U && U.tut) { _ctGo(M.egg); return true; } return false; }
// its egg evolved mid-fight (js/circuitcards.js _ccEvolve): the Crystal says so
function circuitTutorialRobotEvolved(R, a) { if (_ct.beat !== "next" || !a) return; _ct.robotEvolved = { robot: R.id, form: a.evolved, round: typeof _cb !== "undefined" ? _cb.round : 0 }; if (typeof dialogueSay === "function") dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.evolving, { key: "ctut:evolving", group: "ctut", now: true }); }
// a Carrier whose egg waits for you stays where it is (js/circuit.js: no stroll, no walk home)
function circuitTutorialHoldsRobot(r) { const M = _ctEggMatch(_ct.beat); return !!M && !!r && r.id === M.robot; }
// the Carrier's box: its line and the three classes (the owner: "Your choice"), each a fire (or ice) egg at your first follower's level
function _ctGiftLine() {
    const r = _ctGiver(); if (!r || typeof dialogueSay !== "function" || typeof circuitSpeaker !== "function") return;
    const el = r.def.style, lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), lv = _ctLevel(), col = typeof circuitColour === "function" ? circuitColour(el) : CIRCUIT_TUTORIAL.col;
    dialogueSay(circuitSpeaker(r), CIRCUIT_TUTORIAL.lines.gift[r.id] || "", { key: "ctut:gift:" + r.id, group: "ctut:gift", hold: true,
        choices: CIRCUIT_TUTORIAL.classes.map(role => ({ label: roleLabel(role), sub: "◆ " + lab + " EGG · LV " + lv, col, fn: () => circuitTutorialEgg(role) })) });
}
// THE EGG CHOSEN: a follower of the Carrier's element and your choice of class, made as any egg of an element is (js/helpers.js spawnFollowerAtCrystal: with EVOLVING BY SACRIFICE its element's
// energy card comes with it into your stock, and it takes that element when it evolves), at your first follower's level; it hops from the Carrier to you. The follower, or null
function circuitTutorialEgg(role) {
    const C = CIRCUIT_TUTORIAL, M = _ctEggMatch(_ct.beat), r = M && _ctRobot(M.robot); if (!r || C.classes.indexOf(role) < 0 || typeof spawnFollowerAtCrystal !== "function") return null;
    const el = r.def.style, lv = _ctLevel(), a = spawnFollowerAtCrystal(el, role); if (!a) return null;
    a.level = lv; if (typeof xpForLevel === "function") a.xp = xpForLevel(lv); if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(a, true); a.health = a.maxHealth;
    a.x = a.targetX = r.x; a.y = a.targetY = r.y; a._fpPath = null; a.stance = "follow"; a._ctHop = true; _ct.hops.push(a);
    const dx = player.x - r.x, dy = player.y - r.y, d = Math.hypot(dx, dy), land = d > 1e-6 ? _ctStand(player.x - dx / d * C.near, player.y - dy / d * C.near) : [r.x, r.y];
    _ctFly(a, land[0], land[1], C.hop + 10, C.peak * 1.4);
    const col = typeof circuitColour === "function" ? circuitColour(el) : C.col;
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y, text: "◆ " + (typeof energyLabel === "function" ? energyLabel(el) : el) + " " + roleLabel(role) + " EGG · LV " + lv, color: col, size: 14, life: 120, vy: -0.03 });
    _ctRing(r.x, r.y, col, 0.9);
    _ctGo(_ct.beat === "egg1" ? "next" : (_ct.picked && !_ct.picked.dead && !_ct.picked.evolved ? "choose" : "done"));
    return a;
}

// EACH FRAME (js/facilitytutorial.js facilityTutorialTick)
function circuitTutorialTick() {
    if (!_ct.beat) return;
    const C = CIRCUIT_TUTORIAL, f0 = _ctF(), S = _ct.spots;
    for (const a of _ct.three) if (a && a._flight) _ctStep(a);
    for (const a of _ct.leaving.slice()) { if (a._flight) _ctStep(a); if (!a._flight) { _ctPuff(a.x, a.y, C.col); _ctRemove(a); _ct.leaving.splice(_ct.leaving.indexOf(a), 1); } }   // (back into the Crystal: gone)
    for (const a of _ct.hops.slice()) { if (a._flight) _ctStep(a); if (!a._flight || a.dead) { delete a._ctHop; _ct.hops.splice(_ct.hops.indexOf(a), 1); _ctFace(a, player.x, player.y); _ctPuff(a.x, a.y, C.col); } }   // (an egg landed by you: one of yours)
    const battle = typeof cardBattleActive === "function" && cardBattleActive();
    if (_ct.hintEl) { const want = battle ? "" : _ct.hintNow; if (_ct.hintEl.textContent !== want || (want ? _ct.hintEl.style.display !== "block" : _ct.hintEl.style.display !== "none")) { _ct.hintEl.textContent = want; _ct.hintEl.style.display = want ? "block" : "none"; } }   // (in a battle the strip is hidden: a lesson's hint is in the battle's own banner, js/cardbattle.js)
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
    } else if (_ct.beat === "egg1" || _ct.beat === "egg2") {   // the Carrier's eggs: its box closes when you walk away from it and comes back when you return (it stays where it is: circuitTutorialHoldsRobot)
        const r = _ctGiver(); if (!r || battle) return;
        const away = _ctAwayFrom(r, _ct.away);
        if (away !== _ct.away) { _ct.away = away; if (away) { if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:gift"); } else _ctGiftLine(); }
    } else if (_ct.beat === "choose") {   // back at the Crystal: CHOOSE ITS EVOLUTION
        const away = _ctAway(_ct.away);
        if (away !== _ct.away) { _ct.away = away; _ctHint(away ? C.hints.back : ""); if (away) { if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:feed"); } else _ctFeedLine(); }
        if (!_ct.picked || _ct.picked.dead || _ct.picked.evolved) { const ev = !!(_ct.picked && _ct.picked.evolved); if (ev) { const col = typeof energyColor === "function" ? energyColor(_ct.picked.element) : C.col; _ctRing(_ct.picked.x, _ct.picked.y, col, 1.2); _ctPuff(_ct.picked.x, _ct.picked.y, col); _ctSay(C.lines.better); } _ctGo("done"); }   // (evolved: by the Crystal's card or one of your own, "the form your choice")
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
// IT PICKED YOU: it is yours at level 8, in its first form (it evolves after the second Carrier's match); the other two hop back into the Crystal
function _ctPicked(p) {
    const C = CIRCUIT_TUTORIAL;
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: p.x, y: p.y, text: "!", color: "#ffe733", size: 22, life: 70, vy: -0.03 });
    for (const a of _ct.three) if (a && a !== p) { _ctFly(a, crystal.x, crystal.y, C.hop + 6, C.peak); _ct.leaving.push(a); }
    _ct.three = []; _ct.picker = null; _ct.land = null;
    _ctIn(p); _ctFace(p, player.x, player.y);
    p.level = Math.max(p.level || 1, C.level); if (typeof xpForLevel === "function") p.xp = xpForLevel(p.level);
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(p, true); p.health = p.maxHealth;
    _ct.picked = p; _ct.uid = typeof followerUid === "function" ? followerUid(p) : p.uid || null;
    _ctSay(C.lines.picked);
    _ctGo("carrier");
}
// THE CRYSTAL'S CARDS after the second match: one of each element found with a form for your first follower's class (an energy card it gives; only the one you choose is given, and spent at once)
function _ctElOk(f, el) { return !!el && (typeof energyElementOk !== "function" || energyElementOk(el)) && typeof evolutionForElement === "function" && !!evolutionForElement(f, el); }
function circuitTutorialGift(f) {   // (js/squadfly.js _sfEvolveOpts: CHOOSE ITS EVOLUTION shows these as THE CRYSTAL'S CARD)
    if (_ct.beat !== "choose" || !f || f !== _ct.picked || f.evolved || f.dead || _ct.away) return [];
    return (typeof elementsFound === "function" ? elementsFound() : []).filter(el => _ctElOk(f, el));
}
// one of them chosen: given and given up, and it evolves (EVOLVING BY SACRIFICE, js/energy.js energyEvolve; the game without it: its form at once). True when it did
function circuitTutorialGiftEvolve(f, el) {
    if (circuitTutorialGift(f).indexOf(el) < 0) return false;
    let done = false;
    if (typeof energySacrificeOn === "function" && energySacrificeOn()) { if (typeof energyAdd === "function") energyAdd(el, 1); done = typeof energyEvolve === "function" && energyEvolve(f, el); if (!done && typeof energyAdd === "function") energyAdd(el, -1); }
    else { const d = evolutionForElement(f, el); if (d && typeof evoApply === "function") { if (typeof energySetElement === "function") energySetElement(f, el); evoApply(f, d); done = true; } }
    if (!done) { const why = typeof energyEvolveWhyNot === "function" ? energyEvolveWhyNot(f, el) : null; if (why && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: why, color: "#ff8a6a", size: 12, life: 80, vy: -0.03 }); }
    return done;
}
// CHOOSE ITS EVOLUTION (the button in the Crystal's box): your first follower's roster card on CHOOSE ITS EVOLUTION (js/squadfly.js partyFlyEvolve); where it cannot show (the game without
// EVOLVING BY SACRIFICE, or the follower out of your squad), the forms as the box's own buttons. True when a choice is showing
function circuitTutorialChoose() {
    const f = _ct.picked; if (_ct.beat !== "choose" || !f || f.dead || f.evolved) return false;
    if (typeof energySacrificeOn === "function" && energySacrificeOn() && typeof partyFlyEvolve === "function" && partyFlyEvolve(f)) return true;
    const els = circuitTutorialGift(f); if (!els.length || typeof dialogueSay !== "function") return false;
    dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.feed, { key: "ctut:feed:forms", group: "ctut:feed", hold: true, now: true,
        choices: els.map(el => ({ label: evolutionForElement(f, el).name, sub: "◆ " + (typeof energyLabel === "function" ? energyLabel(el) : el) + " ENERGY CARD", col: typeof energyColor === "function" ? energyColor(el) : CIRCUIT_TUTORIAL.col, fn: () => circuitTutorialGiftEvolve(f, el) })) });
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
// updateNPC asks first (js/npc.js): one on show, or an egg hopping to you, is moved by its hop and nothing else
function circuitTutorialHolds(a) { if (!a || !(a._ctShow || a._ctHop)) return false; if (a._flight) _ctStep(a); return true; }   // (and an egg on its hop from a Carrier to you)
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
function _ctHintMake() { if (_ct.hintEl || typeof document === "undefined" || !document.createElement || !document.body) return; const st = document.createElement("style"); st.textContent = _CT_CSS; (document.head || document.body).appendChild(st); const el = document.createElement("div"); el.id = "ctHint"; document.body.appendChild(el); _ct.hintEl = el; }
function _ctHint(text) {
    _ct.hintNow = text || "";
    if (typeof document === "undefined" || !document.createElement || !document.body) return;
    if (!_ct.hintEl) { if (!_ct.hintNow) return; _ctHintMake(); }
    _ct.hintEl.textContent = _ct.hintNow; _ct.hintEl.style.display = _ct.hintNow ? "block" : "none";
}

// THE QUEST BOX (js/tutorial.js objectiveCurrent asks here first): the beat's objective
function circuitTutorialObjective() {
    if (!circuitTutorialOn()) return null;
    const C = CIRCUIT_TUTORIAL, col = C.col, b = _ct.beat, T = "THE CIRCUIT · ";
    if (b === "open") return { key: "ct:open", title: T + "STEP INTO THE LIGHT", body: "WALK TO THE LIT RING IN FRONT OF THE CRYSTAL.", hint: C.hints.walk, col };
    if (b === "three") return { key: "ct:three", title: T + "YOUR FIRST FOLLOWER", body: "HOLD STILL. ONE OF THE CRYSTAL'S CREATURES WILL PICK YOU.", hint: "", col };
    if (b === "carrier") return { key: "ct:carrier", title: T + "YOUR FIRST MATCH", body: "CHALLENGE THE FIRE CARRIER IN THE SERVER ROOM.", hint: "ONE EGG AGAINST ONE. WALK UP TO IT AND TAP IT.", col };
    if (b === "next") return { key: "ct:next", title: T + "YOUR SECOND MATCH", body: "CHALLENGE THE ICE CARRIER IN THE EXPERIMENT LAB.", hint: "TWO EGGS AGAINST TWO. WALK UP TO IT AND TAP IT.", col };
    if (b === "egg1" || b === "egg2") {   // (walked away from the Carrier: GO TALK TO it, the owner, 2026-12-11)
        const M = _ctEggMatch(b), r = _ctRobot(M.robot), name = r ? r.def.name : "THE CARRIER", el = r ? r.def.style : "", lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase();
        if (_ct.away) return { key: "ct:" + b + ":talk", title: T + "AN EGG FOR YOU", body: "GO TALK TO THE " + name + ": IT HAS AN EGG FOR YOU.", hint: "IT WAITS WHERE YOU BEAT IT.", col };
        return { key: "ct:" + b, title: T + "AN EGG FOR YOU", body: "CHOOSE YOUR " + lab + " EGG'S CLASS.", hint: "TAP BRAWLER, MAGE OR TECHNICIAN.", col };
    }
    if (b === "choose" && _ct.away) return { key: "ct:choose:talk", title: T + "EVOLVE IT", body: "GO TALK TO THE CRYSTAL: IT HAS A CARD FOR YOUR FOLLOWER.", hint: "OR EVOLVE IT WITH A CARD OF YOUR OWN, ON ITS ROSTER CARD.", col };
    if (b === "choose") return { key: "ct:choose", title: T + "EVOLVE IT", body: "CHOOSE YOUR FIRST FOLLOWER'S EVOLUTION.", hint: "TAP CHOOSE ITS EVOLUTION, THEN A FORM.", col };
    return null;
}
// THE SAVE (js/facilitysave.js): the beat and who picked you; nothing when it is not running (a game without it has it passed)
function circuitTutorialSave() { return _ct.beat ? { beat: _ct.beat, uid: (_ct.picked && _ct.picked.uid) || _ct.uid || null } : undefined; }

// ─────────────────────────────────────────────────────────
//  THE SCRIPTED LESSONS inside the two Carrier matches (FACILITY-CIRCUIT.md §0: the five-turn lesson of 2026-12-05, "Split across both", 2026-12-06; built 2026-12-12, the owner: "Scripted lessons")
// ─────────────────────────────────────────────────────────
// BATTLE 1 (the Fire Carrier, eggs 1 against 1): MOVING, ATTACKING, ENERGY, one a round, the Crystal naming the card (the approved beat: "fully scripted (the Crystal says which card to play each turn)"):
//   round 1 MOVE onto a lit hex · round 2 BASIC ATTACK on the egg · round 3 the energy card attached, then its second attack · round 4 on, free: "finish it".
// BATTLE 2 (the Ice Carrier, eggs 2 against 2): PLANNING A TURN (round 1: an order for each, END TURN), the Carrier's egg evolving (round 2, js/circuitcards.js _ccEvolve, its line approved), the
//   ROBOT'S BIG HIT (its ELEMENTAL SURGE kept in its hand till it lands it), then the Crystal FREEZES the fight and LENDS COUNTER (free that round; taken back with a wink as the round ends), then
//   INSTINCT (the squad's meter topped up to its next level as that round ends, if pressing forward has not filled it: the choice comes up, the Crystal says what it is), then the finish.
// YOU CANNOT LOSE (the approved beat: "if you would, the Crystal pauses the fight and coaches you, showing the card that saves you"; the agent's reading, PROVISIONAL, for both matches): no follower of
//   yours falls in a lesson match (a blow that would fell it leaves it at 1 health), and as your next round begins the Crystal pauses it (its box with GOT IT; no order, no END TURN till then) and
//   names BLOCK on that follower. THE ROBOT'S EGGS STAY UP TILL THE LESSON IS TAUGHT (the agent's, PROVISIONAL): not below 1 health until battle 1's round 4 and battle 2's finish, so every lesson comes.
// A STEP'S CARD ONLY (the agent's, PROVISIONAL): while a step names a card, an order of another is refused with the step's hint (BLOCK always allowed after the Crystal's coaching); a step whose card cannot be
//   played now is passed. The robot's side in a lesson match: battle 1's Carrier plays no tactic card till round 4 (its egg's plain hit: VANGUARD's); battle 2's plays its deck by its style, ELEMENTAL SURGE kept
//   for the big hit. NOT HERE: your cube's part (no class on the hexagon floor: nothing of the cube's to teach), tactic cards of your own deck (no step names one), the Ultimate (its own pop-up, not built).
function _ctLX() { return CIRCUIT_TUTORIAL.lessons; }
function circuitTutorialLesson() { const L = _ct.lesson; return L ? { match: L.match, step: L.step, round: L.round, frozen: L.frozen || null, lent: L.lent ? { round: L.lent.round, given: !!L.lent.given, played: !!L.lent.played, back: !!L.lent.back, name: _ctLName(L.lent.f) } : null, big: L.big ? { round: L.big.round } : null, coach: L.coached.slice(), done: L.done.slice(), released: !!L.released, hint: L.hint, beeps: L.beeps.slice() } : null; }
function circuitTutorialLessonHint() { return _ct.lesson ? _ct.lesson.hint : ""; }
function _ctLName(f) { return typeof unitTypeLabel === "function" && f ? String(unitTypeLabel(f)) : "FOLLOWER"; }
function _ctLFill(t, f) { const sq = _ctLSquad(), g = f || sq[0], sec = g && typeof cardBattleCards === "function" ? (cardBattleCards(g).find(c => c.kind === "move") || {}).name : null; return String(t).replace(/\{NAME\}/g, _ctLName(g)).replace(/\{SECOND\}/g, sec || "ITS SECOND ATTACK"); }
function _ctLSquad() { return typeof _cbSquad === "function" ? _cbSquad().filter(f => f && f.isFollower && !f.dead && f.health > 0) : []; }
function _ctLRobot() { const L = _ct.lesson; return L ? _ctRobot(L.robot) : null; }
function _ctBeep(k) { const r = _ctLRobot(), t = _ctLX().beeps[k]; if (_ct.lesson && t) _ct.lesson.beeps.push(t); if (!r || !t || typeof floatingTexts === "undefined") return; floatingTexts.push({ world: true, x: r.x, y: r.y, text: t, color: r.col || "#ffe733", size: 13, life: 110, vy: -0.03 }); }
function _ctLSay(k, f, now) { const t = _ctLFill(_ctLX().lines[k], f); if (typeof dialogueSay === "function") dialogueSay("crystal", t, { key: "ctut:lesson:" + k + ":" + (_ct.lesson ? _ct.lesson.round : 0), group: "ctut:lesson", now: !!now }); return t; }
function _ctLHint(k, f) { const L = _ct.lesson; if (!L) return; L.hint = k ? _ctLFill(_ctLX().hints[k], f) : ""; }
// a Carrier's match begins with its cards (js/circuitcards.js circuitCardsBegin, a tutorial line-up): the lesson of that match
function circuitTutorialLessonBegin(robotId) {
    const M = _ctMatch(_ct.beat); if (!M || M.robot !== robotId) { _ct.lesson = null; return null; }
    _ct.lesson = { match: _ct.beat, robot: robotId, step: null, round: 0, i: -1, frozen: null, lent: null, big: null, coach: null, coached: [], coachedF: [], done: [], beeps: [], released: false, hint: "", want: null, attached: false };
    _ctBeep("start"); return _ct.lesson;
}
function circuitTutorialLessonEnd() {
    const L = _ct.lesson; if (!L) return; _ct.lesson = null;
    if (typeof dialogueDismiss === "function") { dialogueDismiss("ctut:lesson"); dialogueDismiss("ctut:freeze"); }
    if (L.lent && !L.lent.back) _ctLTakeBack(L, true);   // (the battle over with COUNTER still lent: back to the Crystal, no line)
}
// THE STEPS, in order: battle 1's by its rounds; battle 2's by what has happened
function _ctLNext(L) {
    if (L.match === "carrier") { const order = ["move", "attack", "energy", "free"]; const k = order.indexOf(L.step); if (L.step && L.step !== "free" && L.done.indexOf(L.step) < 0) return L.step; return order[Math.min(order.length - 1, k + 1)]; }
    if (L.step === "finish") return "finish";
    if (L.step === "instinct") return "finish";
    if (L.step === "counter") return L.done.indexOf("instinct") >= 0 ? "finish" : "instinct";
    if (!L.step) return "plan";
    if (L.big && L.big.round < L.round || L.round >= _ctLX().counterBy) return "counter";
    return "wait";
}
function _ctLDone(k) { const L = _ct.lesson; if (L && L.done.indexOf(k) < 0) L.done.push(k); }
// YOUR ROUND BEGINS (js/cardbattle.js _cbYourTurn, last): the coaching first if one of yours was spared, then the step's line and hint
function circuitTutorialLessonRound() {
    const L = _ct.lesson; if (!L || typeof _cb === "undefined") return;
    L.round = _cb.round; L.attached = false; L.want = null;
    _ctLRoundEnd(L, false);   // (what the last round's end owes, where the game has no round's end of its own: COUNTER back, Instinct)
    const step = _ctLNext(L); L.step = step; const LX = _ctLX();
    if (L.match === "carrier") {
        if (step === "free") { if (!L.released) { L.released = true; _ctLSay("free"); } _ctLHint(""); }
        else { if (L.saidAt !== step) { L.saidAt = step; _ctLSay(step); } _ctLHint(step); L.want = step === "move" ? "walk" : step === "attack" ? "basic" : "attach";
            if (!_ctLCan(L.want)) { _ctLDone(step); L.want = null; _ctLHint(""); } }   // (its card cannot be played now: the step is passed)
    } else {
        if (step === "plan") { _ctLSay("plan"); _ctLHint("plan"); _ctLDone("plan"); }
        else if (step === "wait") _ctLHint("wait");
        else if (step === "counter") _ctLLend(L);
        else if (step === "instinct") { _ctLDone("instinct"); L.step = "finish"; _ctLFinish(L); }   // (no Instinct in this game: on to the finish)
        else if (step === "finish") { if (!L.released) _ctLFinish(L); else _ctLHint("finish"); }
    }
    if (L.coach) _ctLCoach(L);
}
function _ctLFinish(L) { L.released = true; _ctLSay("finish"); _ctLHint("finish"); }
function _ctLCan(want) {   // can the step's card be played by one of yours now?
    const sq = _ctLSquad(); if (!sq.length) return false;
    if (want === "attach") return typeof cardBattleEnergyHand === "function" && cardBattleEnergyHand().length > 0;
    return sq.some(f => typeof cardBattleCards === "function" && cardBattleCards(f).some(c => c.kind === want && c.ready));
}
// COUNTER LENT (the owner, 2026-12-05: "The Crystal lends COUNTER" at the robot's big hit; "the Crystal freezes the fight and lends you a tactic card, taking it back after with a wink"): the fight
// frozen (no order, no END TURN) till you take it; then it is in your hand, free this round, and the hint names the follower the big hit landed on
function _ctLLend(L) {
    const sq = _ctLSquad(), f = (L.big && L.big.prey && sq.indexOf(L.big.prey) >= 0 && L.big.prey) || sq.slice().sort((p, q) => p.health / p.maxHealth - q.health / q.maxHealth)[0] || null;
    L.lent = { f, round: L.round, given: false, back: false }; L.frozen = "counter"; _ctBeep("freeze"); L.hint = "FROZEN · TAP " + _ctLX().buttons.counter.label; if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:lesson");   // (the lesson's older lines go: the freeze is what matters now)
    const B = _ctLX().buttons.counter;
    if (typeof dialogueSay === "function") dialogueSay("crystal", _ctLFill(_ctLX().lines.counter, f), { key: "ctut:freeze:counter", group: "ctut:freeze", hold: true, now: true, choices: [{ label: B.label, sub: B.sub, col: CIRCUIT_TUTORIAL.col, fn: () => circuitTutorialLessonTake() }] });
}
function circuitTutorialLessonTake() {   // TAKE COUNTER (the Crystal's box), or GOT IT (its coaching): the fight goes on
    const L = _ct.lesson; if (!L || !L.frozen) return false; const was = L.frozen; L.frozen = null;
    if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:freeze");
    if (was === "counter" && L.lent && !L.lent.given && typeof _cb !== "undefined" && _cb.tc) { _cb.tc.hand.push("counter"); L.lent.given = true; _ctLHint("counter", L.lent.f); L.want = "counter"; _ctLDone("counter"); if (typeof _cbRefresh === "function") _cbRefresh(); }
    if (was === "coach") { const f = L.coach; L.coach = null; _ctLHint("coach", f); L.coachF = f; if (L.want && L.want !== "counter" && _ctLX().lines[L.step]) _ctLSay(L.step); }   // (the round's lesson line again, after the coaching)
    return true;
}
// a lent COUNTER costs nothing while lent (js/cardbattle.js cardBattleCost)
function circuitTutorialLentFree(id) { const L = _ct.lesson; return !!L && id === "counter" && !!L.lent && L.lent.given && !L.lent.back && !L.lent.played; }
function _ctLTakeBack(L, quiet) {   // its copy out of your deck again: the used pile first (played, or the hand discarded), then the hand, then the pool
    const T = typeof _cb !== "undefined" ? _cb.tc : null; L.lent.back = true; if (!T || !L.lent.given) return;
    for (const pile of [T.used, T.hand, T.pool]) { const i = pile.lastIndexOf("counter"); if (i >= 0) { pile.splice(i, 1); break; } }
    if (!quiet) { _ctLSay("counterBack"); if (typeof floatingTexts !== "undefined" && typeof player !== "undefined" && player) floatingTexts.push({ world: true, x: player.x, y: player.y, text: "COUNTER RETURNED ;)", color: CIRCUIT_TUTORIAL.col, size: 12, life: 100, vy: -0.03 }); }
}
// THE ROUND ENDS (js/cardbattle.js _cbSpeedFinish, before Instinct's choice): COUNTER back; after the COUNTER round, Instinct topped up to its next level so the choice comes now, the Crystal saying what it is
function circuitTutorialLessonRoundEnd() { const L = _ct.lesson; if (L) _ctLRoundEnd(L, true); }
function _ctLRoundEnd(L, atEnd) {   // atEnd: the round that ended is _cb.round (else, called as the next begins, the one before it)
    if (typeof _cb === "undefined") return;
    const back = !!L.lent && L.lent.given && !L.lent.back && (atEnd ? L.lent.round <= _cb.round : L.lent.round < _cb.round);
    if (back) _ctLTakeBack(L, false);
    if (!atEnd || L.match !== "next" || typeof instinctOn !== "function" || !instinctOn() || !_cb.inst || L.done.indexOf("instinct") >= 0) return;
    const I = _cb.inst;
    if (back && !(I.pending > 0) && I.level < INSTINCT.top) instinctTick(Math.max(0.5, INSTINCT.perLevel - I.ticks));   // (after COUNTER, the meter topped up to its next level: the choice comes now)
    if (I.pending > 0) { _ctLDone("instinct"); if (back) L.step = "instinct"; _ctLSay("instinct", null, true); _ctLHint("instinct"); }   // (the choice up, by pressing forward or topped up: the Crystal says what it is, once)
}
// AN ORDER GIVEN IN A LESSON (js/cardbattle.js _cbOrder): why it is refused, or null
function circuitTutorialLessonGate(f, kind, id) {
    const L = _ct.lesson; if (!L) return null;
    if (L.frozen) return _ctLX().refuse + "TAP " + (L.frozen === "counter" ? _ctLX().buttons.counter.label : _ctLX().buttons.coach.label);
    if (kind === "attach") return null;   // (an energy card attached: never refused but while frozen)
    if (kind === "block" && L.coachF === f) return null;   // (BLOCK, where the Crystal has just named it)
    const W = L.want; if (!W || W === "attach" && L.attached) return null;
    if (W === "counter") { if (!L.lent || f !== L.lent.f || L.lent.played) return null; if (kind === "chance" && id === "counter") return null; const c = typeof cardBattleCards === "function" ? cardBattleCards(f).find(q => q.kind === "chance" && q.id === "counter") : null; return c && c.ready ? _ctLX().refuse + L.hint : null; }
    if (W === "attach") return _ctLX().refuse + L.hint;
    if (kind === W) return null;
    const c = typeof cardBattleCards === "function" ? cardBattleCards(f).find(q => q.kind === W) : null; if (!c || !c.ready) return null;   // (its card cannot be played: no gate)
    return _ctLX().refuse + L.hint;
}
function circuitTutorialLessonOrdered(f, kind, id) {   // an order given (js/cardbattle.js _cbOrder): the step done
    const L = _ct.lesson; if (!L) return;
    if (L.want === "walk" && kind === "walk") { _ctLDone("move"); L.want = null; _ctLHint(""); }
    else if (L.want === "basic" && kind === "basic") { _ctLDone("attack"); L.want = null; _ctLHint(""); }
    else if (L.want === "counter" && kind === "chance" && id === "counter" && L.lent) { L.lent.played = true; L.want = null; _ctLHint(""); }
    else if (kind === "block" && L.coachF === f) { L.coachF = null; _ctLHint(L.want === "counter" && L.lent ? "counter" : L.step && _ctLX().hints[L.step] && L.want ? L.step : "", L.lent && L.lent.f); }
}
function circuitTutorialLessonAttached(el, f) {   // an energy card attached (js/cardbattle.js cardBattleAttach): battle 1's energy step, then its second attack named
    const L = _ct.lesson; if (!L || L.want !== "attach" || L.attached) return;
    L.attached = true; _ctLDone("energy"); L.want = null; _ctLSay("energyThen", f, true); _ctLHint("energyThen", f);
}
function circuitTutorialLessonFrozen() { return !!(_ct.lesson && _ct.lesson.frozen); }   // (js/cardbattle.js cardBattleEndTurn: no END TURN while the Crystal has the fight frozen)
// YOU CANNOT LOSE (js/helpers.js applyDamage): a blow that would fell one of yours in a lesson match leaves it at 1 health (the Crystal coaches you as your next round begins); a blow that would fell
// the robot's last egg before its lesson is taught leaves that at 1 too. The damage to take
function circuitTutorialSpare(t, dmg) {
    const L = _ct.lesson; if (!L || !t || !(dmg > 0) || typeof _cb === "undefined" || _cb.phase !== "on" || !(t.health > 0) || dmg < t.health) return dmg;
    if (t.isFollower && t.team === "green" && _cb.squad && _cb.squad.indexOf(t) >= 0) { if (!L.coach && L.coachedF.indexOf(t) < 0) L.coach = t; return Math.max(0, t.health - 1); }   // (the coaching once a follower a match; it is spared every time)
    if (t.isRival && !L.released && _cb.foes.indexOf(t) >= 0 && !_cb.foes.some(a => a !== t && !a.dead && a.health > 0)) return Math.max(0, t.health - 1);
    return dmg;
}
function _ctLCoach(L) {   // the Crystal pauses the fight and names the card that saves you
    const f = L.coach; if (!f || f.dead || L.frozen) return; L.coached.push(L.round); L.coachedF.push(f); L.frozen = "coach"; _ctBeep("coach"); L.hint = "FROZEN · TAP " + _ctLX().buttons.coach.label; if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:lesson");
    const B = _ctLX().buttons.coach;
    if (typeof dialogueSay === "function") dialogueSay("crystal", _ctLFill(_ctLX().lines.coach, f), { key: "ctut:freeze:coach:" + L.round, group: "ctut:freeze", hold: true, now: true, choices: [{ label: B.label, sub: B.sub, col: CIRCUIT_TUTORIAL.col, fn: () => circuitTutorialLessonTake() }] });
}
// THE ROBOT'S SCRIPT in a lesson match (js/circuitcards.js): calm (no tactic card: battle 1 till its round 4), the card kept in its hand for the big hit (battle 2), the big hit landed
function circuitTutorialRobotScript(R) {
    const L = _ct.lesson; if (!L || !R || R.id !== L.robot) return null;
    if (L.match === "carrier") return { calm: !L.released };
    return { stack: !L.big ? _ctLX().bigCard : null };
}
function circuitTutorialRobotBig(a, prey) {   // one of its forms strikes with a MODIFY card on its hit (js/circuitcards.js circuitCardsSlot): battle 2's big hit
    const L = _ct.lesson; if (!L || L.match !== "next" || L.big || typeof _cb === "undefined") return;
    L.big = { round: _cb.round, prey: prey || null, by: a || null }; _ctBeep("big");
}
function circuitTutorialRobotBeep(k) { if (_ct.lesson) _ctBeep(k); }
