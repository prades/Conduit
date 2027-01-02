// ─────────────────────────────────────────────────────────
//  THE QUESTS: the Sewer purification (docs/SEWER-QUEST.md)
// ─────────────────────────────────────────────────────────
// ASKED (the "Series 2, Sewers, bosses" brief): "Implement the documented sewer purification quest as an integrated progression sequence: discover an unexpected water-quality reading; collect samples (toxic ants and hidden
// locations); solve the sewer sample puzzle (Telegrab, or the launcher); return the materials to the Experiment Lab; purchase the purification module (800 shards; 300 now, QUEST_PURIFY.modulePrice); return to the sewer and install the module in the dam-like
// area; resolve the boss encounter [...] Represent each major progression step explicitly [...] Adapt these states to the existing quest system instead of creating a competing quest manager [...] The sewer boss must not
// have to die for the player to complete the purification objective."
// THE QUEST SYSTEM the game has is the tutorial director (js/tutorial.js): a list of steps, each done when its `done()` says so, shown one at a time on the objective plate. A quest here is the same shape (QUEST_STEPS: title,
// text, hint, done), with its own record of WHAT HAPPENED (the explicit states the brief asks for, each marked once and never unmarked: `_fp.quests[id]`, saved as `quests`), and the plate shows the quest's step when one
// is under way (facilityDrawObjective asks questObjective: after the tutorial, before the class's stage). The director's tick runs questTick (js/facilitytutorial.js). Nothing here is a second manager: the plate, the save,
// the stations (js/stations.js) and the pickups are the game's own.
//   THE STATES (QUEST_PURIFY, the record Q): discoveredAt (the reading at the outfall), puzzleAt + puzzleHow (the water sample obtained: js/puzzles.js says how), samplesAt (every sample in the pack), turnedInAt (the analysis
//     bench took them), moduleAt (the module bought), gateAt (the boss gate's seal broken), installedAt (the module mounted), purifiedAt (its cycle run: the water clean), trioAt + trioKills + trioDeadAt (the
//     install's three: come, killed, all dead), queenOutAt (the queen came out and took you out), bossStartedAt, bossResolvedAt + bossOutcome ("calm" or "defeated": js/bosses.js), bossDefeated (whenever it died, outcome or not). Each is a play-clock time (techClock, saved) or 0; `cycleLeft` and `closeLeft` are frames still to run (saved as numbers, so a load
//     goes on where it was). A step is never skipped by a later one: buying the module does not install it, installing it does not purify the water, purifying it does not kill the boss.
//   THE SAMPLES: three TOXIC ANT SAMPLES, dropped by the toxic ants of the Sewers (js/facilityspawn.js FP_SPAWN_SEWERS; questDropFor from js/drops.js: one a kill, only while the bench still wants them), and the WATER SAMPLE
//     on the sample bank across the river (the puzzle: docs/SEWER-QUEST.md). The bench takes all four at once.
//   THE STATIONS (js/stations.js STATION_KINDS): the ANALYSIS BENCH (the cabinet at the Experiment Lab's west end, cabinet_1: ANALYSE, then BUY ◆300; not a bench beside the sequencer and the hood, whose plate would show the wrong station), the BOSS GATE's seal (with the module in the pack), the PURIFIER MOUNT (the cistern's console: a build of
//     QUEST_PURIFY.install frames that the player stays at; starting it wakes the boss, once she is there; finishing it mounts the module and starts the cycle).
//   NON-LETHAL: the module's cycle completes whether the boss lives or not; when it does, a living boss is CALMED (js/bosses.js bossCalm: it keeps its lair, alive). Defeating it is the other resolution. The quest records both.
//   THE AMBUSH (since build 2026-11-09tt, the owner's: QUEST_PURIFY.trio): the queen is not there at first; halfway through the first install three toxic ants come, the install holds until they are dead, then the
//     queen comes out and takes you out (back to the Crystal, your squad with you), and the install starts again with her at her post, as below.
//   THE INSTALL UNDER PRESSURE (the archive's design, 2026-10-31, as its latest notes have it): the woken queen SITS ROOTED at her post beside the console: the install's progress holds while she is within her guard of
//     the mount and not controlled (questMountBlocked ← js/bosses.js bossInstallBlocked); she throws toxic bombs and calls her brood; at half her health she goes FRANTIC and roams, and the way in is to lure her off,
//     SLEEP her (Side Quest's potion, js/potion.js, js/sidequest.js) and work while your followers hold her. A hit on you never cancels the install (js/stations.js); walking away does. The install is about 10 s
//     (`install`), the archive's number. After the purification the brood thins to a few stragglers (js/facilityspawn.js facilityBroodThin: the major infestation clears, as the archive asks).
//   SIDE QUEST (js/sidequest.js) is OPTIONAL and no step of the quest line: since build 2026-11-09tt he appears BY THE CRYSTAL once the queen has taken you out (`queenOutAt`), and later keeps to the Sewers'
//     maintenance platform off the north ledge (until then: the samples turned in AND about 10 toxic ants killed, the archive's "around 10"; `antKills` is still counted from the brood's deaths); the plate's
//     install hint mentions him once he is there, and where.
//   THE TERM is QUEST LINE for the whole sequence (the archive, 2026-10-31); a step of it is a step or an objective.
// THE CREATURES ARE GONE (2026-12-11; the owner: "Bugs and clones are gone in this new game. No predators"; docs/HEXAGON-SWITCH-PLAN.md): the line's toxic ants, their ANT SAMPLES and the kills
// counted for Side Quest, the install's ambush of three (THE AMBUSH, below in the history) and THE TOXIC ANT QUEEN (the boss, her waking, her calming, her death) went with them. With ?oldsewers (the
// suites' switch, the only place the line still is) it runs to its samples step and waits there: no ant sample can come now (OPEN, docs/OPEN-QUESTIONS.md, only if the old line is ever wanted back).
const QUEST_PURIFY = {
    id: "purify", title: "PURIFY THE SEWERS", col: "#8cff5a",
    samples: 3,          // toxic ant samples the bench wants, with one water sample
    modulePrice: 300,    // shards (the brief: "exchanges 800 shards for the module"; 300 since build 2026-11-01a, the owner's word: "make the purify the sewers purification module require only 300 shards")
    install: 600,        // frames the module takes to mount (the archive's "about 10 seconds"; js/stations.js purifier_mount.build is the same number): the player stays at the mount
    cycle: 1800,         // frames the module runs before the water is clean (30 s)
    discoverNear: 6,     // tiles from the outfall where the water-quality reading is taken (the culvert's doorway is 4.7 tiles from it: the reading comes as you arrive)
    closing: 1500,       // frames the closing line stays on the plate (25 s)
    gate: "sewer_gate_boss", sample: "pk_sewer_sample", puzzle: "sewer_sample", room: "sewers", outfall: "sewer_outfall",
};
const QUEST_FRESH = { purify: () => ({ discoveredAt: 0, puzzleAt: 0, puzzleHow: "", samplesAt: 0, turnedInAt: 0, moduleAt: 0, gateAt: 0, installedAt: 0, purifiedAt: 0, bossStartedAt: 0, bossResolvedAt: 0, bossOutcome: "", bossDefeated: 0, cycleLeft: 0, closeLeft: 0, drops: 0, antKills: 0, nestSeenAt: 0, trioAt: 0, trioKills: 0, trioDeadAt: 0, queenOutAt: 0 }),
    // SUDS's insects (the owner, 2026-12-23; js/circuit.js CIRCUIT_INSECTS): startedAt, the kinds caught (`caught`, their ids comma-joined so the save's shape stays numbers and
    // strings), and the reward given (rewardAt, rewardCard: the first-tier equipment card chosen)
    // SINCE 2026-12-29 his mission is the big MUD PUP (js/mudpup.js): pupTook, pupAt (beaten), pupGot (the class of the follower it had swallowed); the insects' four are kept only to read an older save
    suds: () => ({ startedAt: 0, caught: "", rewardAt: 0, rewardCard: "", pupCalled: 0, pupTook: 0, pupAt: 0, pupGot: "" }),
    // SIDE QUEST's offer (the owner, 2026-12-29; js/league.js): met, the no, the yes, left on a no and the battles won since, open without you; the drains found, cleared, their pieces brought (ids
    // comma-joined) and the one carried; the place done up, the last piece in
    story: () => ({ toldAt: 0, seenAt: 0, stamps: 0, shown: 0, downAt: 0, lightsAt: 0, blazeAt: 0, formAt: 0 }),
    tourney: () => ({ toldAt: 0, at: 0, tries: 0, lost: 0, wins: 0, wonAt: 0, best: 0, beat1: 0, beat2: 0, beat3: 0, card: 0, spons: "" }),   /* (THE BEGINNER TOURNAMENT, js/tournament.js: its doors told of, the match you are on (0: not in it), times entered, lost and won, the furthest match reached, each opponent's defeats, PEDAL DOWN given, PROMO's three sponsors and their followers) */   /* (THE QUEST LINE's own, js/story.js: sent to the board, looked at it, how many stamps the Crystal has spoken of and the close-up has shown, gone down, the lights' joke told, BLAZE's two scenes over: js/blaze.js) */
    league: () => ({ metAt: 0, noAt: 0, yesAt: 0, leftAt: 0, wins: 0, openAt: 0, found: "", cleared: "", brought: "", carry: "", builtAt: 0, doneAt: 0, nightAt: 0, snWins: 0, snLost: 0, egg: "" }) };   /* (since 2027-01-01, js/snare.js: opening night won, SNARE beaten and lost to, his egg "owed" or "paid") */   // (nestSeenAt: the first time you stood in the Nest, js/population.js; trioAt, trioKills, trioDeadAt, queenOutAt: the ambush, QUEST_PURIFY.trio)

function _questFrame() { return typeof frame !== "undefined" ? frame : 0; }
function _questNow() { return typeof techClock === "number" ? techClock : _questFrame(); }   // the play clock (saved; nothing passes while the game is closed)
function questState(id) {
    if (typeof _fp === "undefined" || !_fp) return QUEST_FRESH[id] ? QUEST_FRESH[id]() : {};
    if (!_fp.quests) _fp.quests = {};
    if (!_fp.quests[id] && QUEST_FRESH[id]) _fp.quests[id] = QUEST_FRESH[id]();
    return _fp.quests[id];
}
function questReset() { if (typeof _fp !== "undefined" && _fp) _fp.quests = {}; }
// mark a state once (idempotent: a second call changes nothing and says so); the time is the play clock's, never 0
function questMark(Q, key, say, col) {
    if (!Q || Q[key]) return false;
    Q[key] = Math.max(1, _questNow());
    if (say) questSay(say, col);
    return true;
}
function questSay(text, col) { if (typeof dialogueSay === "function") dialogueSay("player", text); }   // your note of a turn of the quest line, in the dialogue box (js/dialogue.js; col was the floating text's colour)
function _questInv(id) { return typeof invCount === "function" ? invCount(id) : 0; }
function questSamplesHeld() { return { ant: _questInv("toxic_sample"), water: _questInv("sewer_sample") }; }
function questSamplesReady(Q) { const h = questSamplesHeld(); return !!Q.turnedInAt || (h.ant >= QUEST_PURIFY.samples && h.water >= 1); }
// THE OLD SEWERS ARE GONE (THE UNDERGROUND in their place, the owner, 2026-12-07: "Replace for everyone"; the Toxic Queen and the purification dropped from the story, docs/FACILITY-CIRCUIT.md §0):
// with no room of the quest line's in the map the line is put away, not ended. Nothing of it is under way or on the plate or in QUESTS, nothing of it is marked, its bench has nothing to analyse;
// what a game already earned by it (questDone) stays earned. (With ?oldsewers, the suites' switch, the old Sewers and the line are as they were.)
function questLineHere() { return typeof _fp !== "undefined" && !!_fp && !!_fp.F && !!_fp.F.byId && _fp.F.byId.has(QUEST_PURIFY.room); }
function questActive(id) { const Q = questState(id); return questLineHere() && !!Q.discoveredAt && !(Q.purifiedAt && !Q.closeLeft); }   // under way: discovered, and not yet closed
function questDone(id) { const Q = questState(id); return !!Q.purifiedAt; }
// WHAT THE PURIFICATION OPENED, OPEN FROM THE START (the owner, 2026-12-07, THE UNDERGROUND in the old Sewers' place: "Open from the start"): the arena's ant tanks, Series 2, BLOOM's cards and
// breeding, Side Quest's Player cards (and him in the Lounge) and the ant raids wait for nothing now; with ?oldsewers (the suites' switch) they wait for the purification as before
function purifyOpen() { return (typeof OLD_SEWERS_ON !== "undefined" && !OLD_SEWERS_ON) || questDone("purify"); }

// THE STEPS, in the tutorial director's shape: the plate shows the first that is not done. (The discovery is not a step: before it the quest is not on the plate at all; it begins at the outfall.)
const QUEST_STEPS = {
    purify: [
        { id: "samples", title: "COLLECT THE SAMPLES",
          text: Q => { const h = questSamplesHeld(), P = QUEST_PURIFY; return "ANT SAMPLES " + Math.min(P.samples, h.ant) + "/" + P.samples + " (THE TOXIC ANTS OF THE SEWERS DROP THEM) · WATER SAMPLE " + Math.min(1, h.water) + "/1 (THE BANK ACROSS THE RIVER, AT ITS WEST END)."; },
          hint: Q => "THE BANK IS CUT OFF: AN ICE TECHNICIAN FREEZES A BRIDGE OVER THE RIVER OR A FIRE TECHNICIAN DRILLS ITS ROCK FALL FROM THE SOUTH LEDGE.", done: Q => questSamplesReady(Q) },
        { id: "turnin", title: "TAKE THE SAMPLES TO THE LAB", text: Q => "THE ANALYSIS BENCH: THE CABINET AT THE WEST END OF THE EXPERIMENT LAB. STAND AT IT AND PRESS E (OR TAP IT).", hint: Q => "IT TAKES THE THREE ANT SAMPLES AND THE WATER SAMPLE TOGETHER.", done: Q => !!Q.turnedInAt },
        { id: "module", title: "BUY THE PURIFICATION MODULE", text: Q => "AT THE ANALYSIS BENCH: ◆" + QUEST_PURIFY.modulePrice + ". YOU HAVE ◆" + (typeof shardCount === "number" ? shardCount : 0) + ".", hint: Q => "KILLS PAY SHARDS. THE MODULE GOES IN YOUR PACK.", done: Q => !!Q.moduleAt },
        { id: "install", title: "INSTALL THE MODULE IN THE NEST",
          text: Q => "MOUNT THE MODULE ON THE CONSOLE ON THE TRASH DAM, BELOW THE BIG BARRED ARCH, AND STAY AT IT: " + Math.round(QUEST_PURIFY.install / 60) + " SECONDS." + (Q.gateAt ? "" : " THE WAY ONTO THE DAM: DRILL THROUGH THE RUBBLE AT THE EAST END OF THE SOUTH LEDGE (A FIRE TECHNICIAN), OR FREEZE A BRIDGE ACROSS THE WATER (AN ICE TECHNICIAN)."),
          hint: Q => "STAY AT THE CONSOLE UNTIL THE MODULE IS IN: WALKING AWAY STOPS IT, AND IT STARTS AGAIN." + (typeof sqWhereSaid === "function" && sqWhereSaid() ? " SIDE QUEST, " + sqWhereSaid() + ", SELLS A SLEEPING POTION." : ""), done: Q => !!Q.installedAt },   // (his name, not "THE DRONE": the owner, 2026-11-02, "Say SIDE QUEST", once he was drawn as the void walker)
        { id: "purify", title: "THE WATER CLEARS", text: Q => "THE MODULE IS RUNNING: " + Math.ceil((Q.cycleLeft || 0) / 60) + " S. THE RIVER CLEARS AS IT GOES.", hint: Q => "", done: Q => !!Q.purifiedAt },
    ],
};
function questStepIndex(id) { const Q = questState(id), S = QUEST_STEPS[id] || []; for (let i = 0; i < S.length; i++) if (!S[i].done(Q)) return i; return S.length; }
// what the plate shows for the quest under way: { key, title, body, hint, col }, or null (js/tutorial.js facilityDrawObjective)
function questObjective() {
    for (const id of Object.keys(QUEST_STEPS)) {
        if (!questActive(id)) continue;
        const Q = questState(id), S = QUEST_STEPS[id], i = questStepIndex(id), P = QUEST_PURIFY;
        if (i < S.length) { const st = S[i]; return { key: id + ":" + st.id, title: P.title + "  ·  " + (i + 1) + "/" + S.length + "  ·  " + st.title, body: st.text(Q), hint: st.hint(Q), col: P.col }; }
        return { key: id + ":done", title: P.title + "  ·  DONE", body: "THE RUNOFF RUNS CLEAN: THE SEWERS ARE PURIFIED.", hint: "", col: "#9dffb6" };
    }
    return null;
}

// ── each frame (js/facilitytutorial.js facilityTutorialTick): the discovery, the samples, the cycle ──
function questTick() {
    if (typeof _fp === "undefined" || !_fp || !_fp.F || typeof player === "undefined" || !questLineHere()) return;
    const Q = questState("purify"), P = QUEST_PURIFY;
    if (!Q.discoveredAt) {   // THE READING: near the outfall, in the Sewers
        const room = typeof partyRoomAt === "function" ? partyRoomAt(player.x, player.y) : null;
        if (room === P.room) { const o = _questOutfall(); if (o && Math.hypot(o[0] - player.x, o[1] - player.y) <= P.discoverNear) questMark(Q, "discoveredAt", "◈ WATER-QUALITY READING: TOXIC. THE RUNOFF IS CONTAMINATED — SAMPLES WILL SAY HOW", "#ffb347"); }
    }
    if (!Q.puzzleAt && typeof puzzleState === "function") { const ps = puzzleState(P.puzzle); if (ps && ps.solved) { Q.puzzleHow = ps.how || ""; questMark(Q, "puzzleAt"); } }   // (the puzzle says how the vial was got)
    if (!Q.gateAt && typeof facilitySolidIsOpen === "function" && facilitySolidIsOpen(P.gate)) questMark(Q, "gateAt", "◈ THE RUBBLE IS DRILLED THROUGH — THE WAY ONTO THE DAM IS OPEN");   // (the way in: js/facilitymap.js rubble_sewer_gate)
    if (Q.discoveredAt && !Q.samplesAt && questSamplesReady(Q)) questMark(Q, "samplesAt", "◈ EVERY SAMPLE IS IN YOUR PACK — THE ANALYSIS BENCH IN THE EXPERIMENT LAB WANTS THEM");
    if (!Q.nestSeenAt && typeof facilityAreaAt === "function") { const a = facilityAreaAt(player.x, player.y, P.room); if (a && a.nest) questMark(Q, "nestSeenAt", "◈ THE NEST: THE QUEEN'S COLONY, BUILT ON A DAM OF TRASH ACROSS THE WATER. HER EGGS ARE EVERYWHERE — THE BROOD COMES FROM HERE", "#8cff5a"); }   // (your note, once, the first time you stand in it: js/population.js NESTS)
    if (Q.installedAt && !Q.purifiedAt) {   // THE CYCLE: the module runs, the water clears
        Q.cycleLeft = Math.max(0, (Q.cycleLeft || 0) - 1);
        if (!Q.cycleLeft) { questMark(Q, "purifiedAt", "◈ THE RUNOFF RUNS CLEAN — THE SEWERS ARE PURIFIED", "#9dffb6"); Q.closeLeft = P.closing; }
    }
    if (Q.purifiedAt && Q.closeLeft > 0) Q.closeLeft--;
    // the step that is up is noted once, by you (its words, then its hint: the dialogue box; js/tutorial.js tutSaidOnce keeps the record in the save)
    if (Q.discoveredAt && !Q.purifiedAt && typeof dialogueSay === "function" && typeof tutSaidOnce === "function") { const i = questStepIndex("purify"), st = QUEST_STEPS.purify[i]; if (st && tutSaidOnce("quest:purify:" + st.id)) dialogueSay("player", [st.title + ". " + st.text(Q), st.hint(Q)], { key: "quest:purify:" + st.id }); }
}
function _questOutfall() {
    if (_fp._questOutfall !== undefined) return _fp._questOutfall;
    const d = (_fp.F.decor || []).find(q => q.id === QUEST_PURIFY.outfall);
    return (_fp._questOutfall = d && d.a && d.b ? [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2] : null);
}
// how clean the river is (0: the violet runoff, 1: clean): the module's cycle, for the water's colour (js/facilitysewers.js)
function questWaterClean() { const Q = typeof _fp !== "undefined" && _fp && _fp.quests && _fp.quests.purify; if (!Q) return 0; if (Q.purifiedAt) return 1; if (!Q.installedAt) return 0; return Math.max(0, Math.min(1, 1 - (Q.cycleLeft || 0) / QUEST_PURIFY.cycle)); }

// ── the stations (js/stations.js STATION_KINDS asks these) ──
// the bench, in the quest line's order: ANALYSE, then BUY the module; after that, with Side Quest's potion in the pack, it COPIES the potion (the archive's reverse-engineering, js/potion.js: ◆100, a quarter of the effect)
function _questBenchCopies() { const Q = questState("purify"); return !!Q.moduleAt && typeof potionCopyWanted === "function" && potionCopyWanted(); }
function questBenchVerb() { const Q = questState("purify"); if (!questLineHere()) return _questBenchCopies() ? potionCopyVerb() : "NOTHING TO ANALYSE"; return !Q.turnedInAt ? "ANALYSE THE SAMPLES" : !Q.moduleAt ? "BUY THE PURIFICATION MODULE ◆" + QUEST_PURIFY.modulePrice : _questBenchCopies() ? potionCopyVerb() : "NOTHING MORE TO ANALYSE"; }
function questBenchCan() {
    const Q = questState("purify"), P = QUEST_PURIFY;
    if (!questLineHere()) return _questBenchCopies() ? potionCopyCan() : { ok: false, why: "NOTHING TO ANALYSE", done: true };   // (the old Sewers gone: the line put away, above)
    if (!Q.turnedInAt) {
        if (!Q.discoveredAt) return { ok: false, why: "NOTHING TO ANALYSE YET" };
        const h = questSamplesHeld(); if (h.ant < P.samples || h.water < 1) return { ok: false, why: "IT WANTS " + P.samples + " ANT SAMPLES AND THE WATER SAMPLE · " + Math.min(P.samples, h.ant) + "/" + P.samples + " AND " + Math.min(1, h.water) + "/1" };
        return { ok: true };
    }
    if (!Q.moduleAt) { const have = typeof shardCount === "number" ? shardCount : 0; if (have < P.modulePrice) return { ok: false, why: "NEED ◆" + (P.modulePrice - have) + " MORE FOR THE MODULE" }; if (typeof invRoom === "function" && invRoom("purification_module") < 1) return { ok: false, why: "YOUR PACK ALREADY HOLDS A MODULE" }; return { ok: true }; }
    if (_questBenchCopies()) return potionCopyCan();
    return { ok: false, why: "THE MODULE IS BOUGHT · INSTALL IT IN THE SEWERS' CISTERN", done: true };
}
function questBenchUse() {
    const Q = questState("purify"), P = QUEST_PURIFY, can = questBenchCan(); if (!can.ok) return can;
    if (!Q.turnedInAt) {
        if (!invRemove("toxic_sample", P.samples) || !invRemove("sewer_sample", 1)) return { ok: false, why: "THE SAMPLES ARE NOT ALL HERE" };
        questMark(Q, "turnedInAt");
        return { ok: true, msg: "SAMPLES ANALYSED — THE RUNOFF IS TOXIC. THE BENCH CAN BUILD A PURIFICATION MODULE: ◆" + P.modulePrice };
    }
    if (!Q.moduleAt) { shardCount -= P.modulePrice; invAdd("purification_module", 1); questMark(Q, "moduleAt"); return { ok: true, msg: "PURIFICATION MODULE — IN YOUR PACK. MOUNT IT ON THE CONSOLE IN THE NEST, AT THE SEWERS' EAST END: THE BOSS GATE OPENS FOR IT" }; }
    return potionCopyUse();
}
// THE WAY ONTO THE DAM (build 2026-11-06l; the owner, 2026-11-06: "I never wanted a gate. I wanted rubble", "Rubble, drilled"): rubble a fire technician drills through (js/facilitymap.js rubble_sewer_gate,
// js/techabilities.js), or an ice bridge across the water. `gateAt` marks the rubble drilled (questTick).
function questMountVerb() { const Q = questState("purify"); return Q.installedAt ? (Q.purifiedAt ? "THE WATER RUNS CLEAN" : "THE MODULE IS RUNNING") : "INSTALL THE PURIFICATION MODULE"; }
function questMountCan() {
    const Q = questState("purify");
    if (Q.installedAt) return { ok: false, why: Q.purifiedAt ? "PURIFIED · NOTHING MORE TO DO HERE" : "THE MODULE IS RUNNING · " + Math.ceil((Q.cycleLeft || 0) / 60) + " S", done: true };
    if (typeof invHas === "function" && !invHas("purification_module")) return { ok: false, why: "IT TAKES THE PURIFICATION MODULE (THE ANALYSIS BENCH, EXPERIMENT LAB)" };
    return { ok: true };
}
function questMountStart() {}   // the install begins (it woke the queen, till she went on 2026-12-11)
// why the install cannot go on this frame (js/stations.js facilityRelayTick, the mount's blockFn): nothing holds it now (the ambush's three and the queen at the console did, till 2026-12-11)
function questMountBlocked() { return null; }
function questMountUse() {   // the install is complete (js/stations.js buildComplete took the module): the cycle begins
    const Q = questState("purify"), P = QUEST_PURIFY; if (Q.installedAt) return { ok: false, why: "IT IS INSTALLED" };
    Q.cycleLeft = P.cycle; questMark(Q, "installedAt");
    return { ok: true, msg: "THE MODULE IS MOUNTED AND RUNNING — THE WATER CLEARS IN " + Math.round(P.cycle / 60) + " S" };
}

// ── the save (js/facilitysave.js): the records as they are; a load puts the world's part of them back (the gate open) ──
function questSnapshot() { const out = {}; const q = typeof _fp !== "undefined" && _fp && _fp.quests || {}; for (const id of Object.keys(q)) out[id] = Object.assign({}, q[id]); return out; }
function questApply(d) {
    if (typeof _fp === "undefined" || !_fp) return false; _fp.quests = {};
    if (!d || typeof d !== "object") return false;
    for (const id of Object.keys(QUEST_FRESH)) {
        const s = d[id]; if (!s || typeof s !== "object") continue;
        const Q = questState(id); for (const k of Object.keys(Q)) if (k in s) { const v = s[k]; if (typeof Q[k] === "number") { if (Number.isFinite(v)) Q[k] = Math.max(0, v); } else if (typeof Q[k] === "string" && typeof v === "string") Q[k] = v; }
        if (Q.installedAt && !Q.purifiedAt && !(Q.cycleLeft > 0)) Q.cycleLeft = 1;   // (a cycle that was saved as over but not marked: it finishes on the next tick)
        if (Q.purifiedAt && Q.closeLeft > QUEST_PURIFY.closing) Q.closeLeft = QUEST_PURIFY.closing;
        if (id === "purify" && Q.bossStartedAt && !("queenOutAt" in s)) { Q.trioAt = Q.trioAt || Q.bossStartedAt; Q.trioDeadAt = Q.trioDeadAt || Q.bossStartedAt; Q.queenOutAt = Q.bossStartedAt; }   // (a game from before the ambush, build 2026-11-09tt, whose encounter had begun: it goes on as it was)
    }
    const Q = questState("purify"); if (Q.gateAt && typeof facilitySolidOpen === "function") facilitySolidOpen(QUEST_PURIFY.gate);   // (the gate stays open)
    return true;
}
