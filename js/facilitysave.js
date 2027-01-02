// ─────────────────────────────────────────────────────────
//  THE FACILITY'S SAVE (docs/TUTORIAL.md, "Saving")
// ─────────────────────────────────────────────────────────
// The facility is the game: the page opens it, and it keeps one key, "conduit_fp_save". (The old strip game, its CLASSIC GAME chip and its "tubecrawler_*" keys are gone.)
//
// WHAT IS SAVED: the class and its perks (and, as classes switch, every class you have been: its perks, its stage, the weapon it last held), the pack and the ammunition, which supply cases have been taken, the weapon in hand (the Gunslinger's machine gun, or none: js/weapons.js) and its level, which relays are online (their rooms have power again), how far through the tutorial the player is
// (the director's step and what it has already said; the class's stage and what it has counted), the followers (the roster record: level, XP, evolution, traits, equip cards, the Ultimate's charge), your ULTIMATE bar, the run's hand of equip cards and the player's two slots (js/cards.js; the COLLECTION of unlocked cards is its own key, "conduit_fp_cards", which NEW GAME keeps), the clones (live, or waiting to come back), the crystals and the kill count, the Crystal's health and where the player stands;
// the technicians' work that lasts (js/techabilities.js): the launchers set up, the rubble drilled (and its rocks not yet taken), the play clock and the Blight Spider's pools on it; the objects FLUX MOVE has moved (js/fluxmove.js).
// WHAT IS NOT: a battle under way (the first assault, DEFEND THE CRYSTAL, was cut 2026-12-11), a repair or a build in progress (it is begun again), cooldowns, the lamp's overcharge.
// It is written every few seconds while the game is running, and when the page is hidden or closed. NEW GAME (a chip, with a confirmation) throws it away and starts again.
const FS = { key: "conduit_fp_save", version: 1, every: 180 };

function facilitySaveLoad() {
    if (typeof attractOn === "function" && attractOn()) return null;   // (the background starts a fresh facility and keeps nothing)
    if (typeof fluxLabOn === "function" && fluxLabOn()) return null;   // (nor does the Flux test room, js/fluxlab.js: a player's own save is not read, nor written over)
    if (typeof testChamberOn === "function" && testChamberOn()) return null;   // (nor the test chamber, js/testchamber.js)
    try { const d = JSON.parse(localStorage.getItem(FS.key) || "null"); return d && d.v === FS.version ? facilitySaveRetired(d) : null; } catch (e) { return null; }
}
// NO CREATURES, NO CLONES (2026-12-11; the owner: "Bugs and clones are gone in this new game. No predators"; "the whole clone system goes"; docs/HEXAGON-SWITCH-PLAN.md): a game saved with
// clones loads without them. Every clone record goes (a live one, one waiting to come back, the Mutator's waiting while you were another class, a fallen clone's body, a clone's specimen capsule),
// with the DNA splices that grew them; the boss encounters', the ant raids' and the Nest's ways' records are not read (the keys are dropped at the next save). This supersedes the roly-poly clones'
// conversion to beetle clones (the electrical domain's removal, the same day). A spot saved in the Ant Nest is no longer floor: the game lands where it begins (facilitySaveApply, below); a follower
// holding a room of the Nest is with the squad again (js/party.js partyPlacePosted). Nothing of a creature was ever saved: the wild ones were made again on a load.
function facilitySaveRetired(d) {
    if (!d || typeof d !== "object") return d;
    delete d.clones; delete d.dna; delete d.bosses; delete d.nestWays; delete d.raid; delete d.sentries;   // (the turrets' wear: gone with them, 2026-12-11)
    if (d.classes && typeof d.classes === "object") d.classes.clone = null;
    delete d.bodies; delete d.capsules; delete d.mxp;   // THE SPECIMENS AND THE MUTATOR'S LEVEL (the owner, 2026-12-11: "Remove all of these"): a body on the floor, a capsule carried (its pack item goes as
                                                        // any item the game no longer has: facilitySaveApply), the level's points; a clone's went first, a follower's with them
    return d;
}
// the tutorial's step from a save: by its id (since build 2026-11-07qq, when the steps changed), else an older save's index read through the old list of steps (its relay step is the junction now)
const FS_OLD_STEPS = ["supplies", "relay", "recruit", "position", "gun", "assault", "evolve"];
// STEPS CUT, read as the next real step: the gun lesson (build 2026-11-17at) and DEFEND THE CRYSTAL (the owner, 2026-12-11: "Cut DEFEND THE CRYSTAL from the old tutorial"), both at EVOLVE A FOLLOWER
const FS_CUT_STEPS = { gun: "evolve", assault: "evolve" };
function facilitySaveStepId(sc) {   // the id of the step the save was at, as it was saved ("done": over), or null
    if (!sc || typeof sc !== "object") return null;
    if (typeof sc.sid === "string" && sc.sid) return sc.sid;
    const i = Math.max(0, sc.step | 0); if (i >= FS_OLD_STEPS.length) return "done";
    return FS_OLD_STEPS[i] === "relay" ? "junction" : FS_OLD_STEPS[i];
}
function facilitySaveStep(sc) {
    const N = TUT_STEPS.length, was = facilitySaveStepId(sc), id = FS_CUT_STEPS[was] || was;
    if (!id || id === "done") return N;
    const i = TUT_STEPS.findIndex(t => t.id === id); return i < 0 ? N : i;
}
// THE CLASS STAGES LOST STEPS in build 2026-11-17at (the Technomancer's punch and arc, the Mutator's lash: js/tutorial.js), and a stage is saved by its step's number. A game saved before then (no `cv`) is
// read through the old lists: it is at the first step from where it was that is still a step (a Mutator at its lash or its serum: the serum; a Technomancer past its gear: finished).
const FS_OLD_CSTAGES = { technomancer: ["perk", "punch", "arc"], mutator: ["perk", "clone", "upgrade", "lash", "serum"], gunslinger: ["perk", "cctv", "flare", "hunt"] };   // (the Gunslinger's since 2026-12-11: its HUNT went then, below)
// AND AGAIN ON 2026-12-11 (cv 2 to 3), with the creatures and the clones: the Gunslinger's HUNT IN THE ARENA, the Mutator's GROW YOUR CLONE and UPGRADE YOUR CLONE (a Gunslinger at its hunt: finished;
// a Mutator at its clone or its upgrade: its serum)
const FS_V2_CSTAGES = { gunslinger: ["perk", "cctv", "flare", "hunt"], mutator: ["perk", "clone", "upgrade", "serum"] };
function facilitySaveCStep(cls, n, old) {
    n = Math.max(0, n | 0); const was = old === 2 ? FS_V2_CSTAGES[cls] : old ? FS_OLD_CSTAGES[cls] : null, now = typeof TUT_CLASS_STAGES !== "undefined" ? TUT_CLASS_STAGES[cls] : null; if (!was || !now) return n;
    for (let i = n; i < was.length; i++) { const j = now.findIndex(s => s.id === was[i]); if (j >= 0) return j; }
    return now.length;
}
function facilitySaveCollect() {
    const S = _fp.tut && _fp.tut.script;
    return {
        v: FS.version,
        cls: typeof playerClassKey !== "undefined" ? playerClassKey : null, perks: Array.from(classPerks), inv: playerInv, seen: typeof invSeen !== "undefined" ? Array.from(invSeen) : [], ammo: playerAmmo, shots: playerShotsFired,
        classes: typeof classSeen !== "undefined" ? { seen: Array.from(classSeen), weapon: classWeapon } : null,   // the classes you have been, the weapon each last held (js/classes.js)
        taken: _fp.items.filter(i => i.fp === "pickup" && i.taken && !i.temp && !i.respawn).map(i => i.id),   // (a spot that fills again is not kept as taken: a reload finds it full)
        relays: Object.keys(_fp.relays || {}).filter(id => _fp.relays[id].online),
        script: S ? { step: S.step, sid: TUT_STEPS[S.step] ? TUT_STEPS[S.step].id : "done", jseen: S.jseen ? 1 : 0, baseFollowers: S.baseFollowers, done: S.doneAt ? 1 : 0, fr: S.freeUsed ? 1 : 0, said: S.said, kills: S.kills,
            cv: 3, cstep: S.cstep, tally: S.tally, ck0: S.ck0, cr0: S.cr0, cstages: S.cstages || {} } : null,   // (cstep, tally, ck0, cr0: the class's stage, js/tutorial.js; cstages: the others', put away; cv: the stages' steps as they are since build 2026-11-17at, facilitySaveCStep)
        followers: followerRosterSnapshot(),
        cards: typeof equipSaveCollect === "function" ? equipSaveCollect() : null,   // the run's hand of equip cards and the player's two slots (js/cards.js; the collection is its own key, which NEW GAME leaves alone)
        energy: typeof energySaveCollect === "function" ? energySaveCollect() : undefined,
        decks: typeof deckSaveCollect === "function" ? deckSaveCollect() : undefined,   // the run's decks and the tactic cards it owns (js/decks.js): NEW GAME begins them again   // the run's ENERGY CARDS not in a slot (js/energy.js): NEW GAME clears them
        rep: typeof repSaveCollect === "function" ? repSaveCollect() : undefined,   // where you stand with the companies (js/reputation.js)
        market: typeof marketSaveCollect === "function" ? marketSaveCollect() : undefined,   // THE CARD MARKET (js/cardmarket.js): the ratings, records, prices last seen and the battle log; NEW GAME begins it again
        // (bodies and capsules, a follower fallen for good and the specimen capsules, went with the Specimens on 2026-12-11: facilitySaveRetired)
        serum: typeof serumSnapshot === "function" ? serumSnapshot() : null,           // the Mutator's laboratory: what it holds and how far through its round (js/serum.js)
        // (mxp, the Mutator's experiment points, its level, went on 2026-12-11: facilitySaveRetired)
        launchers: typeof techLaunchersSnapshot === "function" ? techLaunchersSnapshot() : [],   // always [] since 2026-12-18 (the launcher sites and the Kinetic Launcher are removed; the field is kept, and an old save's list loads without effect: js/techabilities.js techLaunchersApply)
        underground: typeof undergroundSnapshot === "function" ? undergroundSnapshot() : undefined,   // THE UNDERGROUND's water: the culverts shut (LOW), the pool drained (js/facilityplay.js; an old save's mech charges spent, `used`, are ignored)
        pipes: typeof facilityPortalsSnapshot === "function" ? facilityPortalsSnapshot() : [],   // the shut doorways opened from inside (the Sewers' drain pipe: js/facilityportals.js)
        bridges: typeof techBridgesSnapshot === "function" ? techBridgesSnapshot() : [],     // the ice bridges standing, each with its technician (js/techabilities.js)
        climbs: typeof techClimbsSnapshot === "function" ? techClimbsSnapshot() : [],       // REEF's climbs standing, each with its coral crab (js/techabilities.js; a game saved before has none)
        reefTip: typeof techReefTipSeen !== "undefined" && techReefTipSeen ? 1 : 0,          // REEF's tip has been shown (js/techabilities.js: once a game; a game saved before shows it once)
        rubble: typeof techRubbleSnapshot === "function" ? techRubbleSnapshot() : {},
        had: typeof elementsHad !== "undefined" ? [...elementsHad] : [],   // the elements the game has given you (Brak's GROUND egg: js/config.js elementsHad; a game saved before has none)
        caches: typeof groundCachesSnapshot === "function" ? groundCachesSnapshot() : undefined,   // the buried spots DUST FEELER has dug up, once only (js/groundmoves.js; a game saved before has none dug)
        chests: typeof chestsSnapshot === "function" ? chestsSnapshot() : [],          // the chests opened (js/chests.js)           // the hits the rubble has taken from a Thermite Drill (drilled through: a hole, for good)
        blight: typeof techBlightSnapshot === "function" ? techBlightSnapshot() : null,          // the play clock, and the Blight Spider's pools on it
        quests: typeof questSnapshot === "function" ? questSnapshot() : null,                     // the Sewer purification: each of its states (js/quests.js)
        puzzles: typeof puzzleSnapshot === "function" ? puzzleSnapshot() : null,                  // each puzzle's solve, and how (js/puzzles.js)
        potion: typeof potionSnapshot === "function" ? potionSnapshot() : null,                   // the Sleeping Potion in hand and its economy (js/potion.js)
        sidequest: typeof sqSnapshot === "function" ? sqSnapshot() : null,                        // Side Quest: that he appeared, the talk, the promise (js/sidequest.js)
        weapon: typeof weaponSnapshot === "function" ? weaponSnapshot() : null,
        pult: typeof playerUltimate === "number" && playerUltimate > 0 ? Math.floor(playerUltimate * 10) / 10 : undefined,   // your ULTIMATE bar (js/helpers.js; the owner, 2026-11-14: "Refreshing the game resets my followers' ultimates": it emptied too, build 2026-11-14t)
        casino: typeof casinoSnapshot === "function" ? casinoSnapshot() : undefined,   // THE CASINO: the credits won at its tables (js/casino.js; a game saved before has none)
        shards: shardCount, kills: lifetimeKills,   // the crystals, and how many kills
        crystal: crystal.health, at: (function () { const b = typeof battleStageSaveAt === "function" ? battleStageSaveAt() : null, x = b ? b[0] : player.x, y = b ? b[1] : player.y; return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]; })(),   // (on THE BATTLE STAGE: where you stood, js/battlestage.js)
        moved: typeof fluxSnapshot === "function" ? fluxSnapshot() : undefined,         // the objects a flux technician's FLUX MOVE has moved: each one's place and turn (js/fluxmove.js)
        ctut: typeof circuitTutorialSave === "function" ? circuitTutorialSave() : undefined,   // THE CIRCUIT'S TUTORIAL on the hexagon floor: its beat and who picked you (js/circuittutorial.js; a game saved without it has it passed)
        cegg: typeof circuitEggSave === "function" ? circuitEggSave() : undefined,   // THE CIRCUIT: the Carrier whose egg waits for your choice of class (js/circuit.js circuitEggWon; a game saved before has none waiting)
        norefunds: typeof norefundsSave === "function" ? norefundsSave() : undefined,   // NO REFUNDS: the copies he has swallowed lately, and which of your cards came out of his cans (js/norefunds.js norefundsApply; a game saved before has none)
        cave: typeof bannedCaveSave === "function" ? bannedCaveSave() : undefined,   // THE BANNED CAVE: the way in open, its words heard, the card taken (js/bannedcave.js bannedCaveApply; a game saved before: never found)
        graft: typeof graftSave === "function" ? graftSave() : undefined,   // GRAFT in his garden: whether he has said hello, which of his small talk comes next (js/graft.js graftApply; a game saved before: not met)
        clinic: typeof clinicSave === "function" ? clinicSave() : undefined,   // HIT AND STAND'S CLINIC: its door, your losses in The Underground and what they have told you (js/clinic.js clinicApply; a game saved before: shut)
        crob: typeof circuitSave === "function" ? circuitSave() : undefined,   // THE CIRCUIT's robots: each beaten once (its first win's pack and ward are paid once), the arena's stage and which of its four are beaten at it (js/circuit.js circuitApply; a game saved before: stage 1, the market's record of your wins)
    };
}
function facilitySaveWrite() {
    if (!_fp || !_fp.saveReady) return false;
    if (typeof cardsKeepWrite === "function") cardsKeepWrite();   // (the new game: your cards and decks, kept apart from the run so a NEW GAME keeps them: js/decks.js)
    try { const s = JSON.stringify(facilitySaveCollect()); if (s !== _fp.saveLast) { localStorage.setItem(FS.key, s); _fp.saveLast = s; } return true; } catch (e) { return false; }
}
// each frame (from facilityTutorialTick): a few seconds apart
function facilitySaveTick() {
    if (!_fp || !_fp.saveReady) return;
    const f = typeof frame !== "undefined" ? frame : 0; if (f - (_fp.saveAt === undefined ? -1e9 : _fp.saveAt) < FS.every) return;
    _fp.saveAt = f; facilitySaveWrite();
}
function facilitySaveClear() { try { localStorage.removeItem(FS.key); } catch (e) {} if (_fp) { _fp.saveReady = false; _fp.saveLast = null; } }
// NEW GAME: throw the save away and open a fresh facility (a reload: a game is a whole page's worth of state; a stale `?facilityplay` or `?classic` in the address is dropped on the way)
function facilityNewGame() {
    if (_fp && _fp.saveReady && typeof cardsKeepWrite === "function") cardsKeepWrite();   // (the new game: your cards and decks as they are now, for the next game: js/decks.js)
    facilitySaveClear(); if (_fp) _fp.saveReady = false;
    try { const u = new URL(window.location.href); u.searchParams.delete("classic"); u.searchParams.delete("facilityplay"); window.location.href = u.toString(); } catch (e) { try { location.reload(); } catch (e2) {} }
}

// put a saved game back, once the facility is built and its tutorial begun (js/facilityplay.js facilityPlayStart; the followers are spawned there from the same record)
function facilitySaveApply(d) {
    if (!d || !_fp || !_fp.tut) return false;
    const F = _fp.F, S = _fp.tut.script;
    // the player: class (no start kit again: the pack is the saved one), perks, pack, ammunition
    invReset(); playerClassKey = CLASSES[d.cls] ? d.cls : null; classPicker_off();
    classPerks = new Set((d.perks || []).filter(id => CLASS_PERKS[id])); playerInv = {}; if (d.inv && typeof d.inv === "object") for (const id of Object.keys(d.inv)) if (typeof ITEMS === "undefined" || ITEMS[id]) playerInv[id] = d.inv[id];   // (an item the game no longer has is dropped: the Vital Fleck, Prism and Core, removed 2026-11-01)
    if (typeof invSeen !== "undefined") { invSeen = new Set((Array.isArray(d.seen) ? d.seen : []).filter(id => typeof ITEMS === "undefined" || ITEMS[id])); for (const id of Object.keys(playerInv)) invSeen.add(id); }   // (the items ever held, for the PACK's roster: js/inventory.js; a save from before build 2026-11-09zz knows what it holds)
    // the classes you have been (a game saved before classes switched: the one it had), the weapon each last held
    const dc = d.classes && typeof d.classes === "object" ? d.classes : {};
    classSeen = new Set((Array.isArray(dc.seen) ? dc.seen : []).concat(playerClassKey ? [playerClassKey] : []).filter(id => CLASSES[id]));
    classWeapon = {}; if (dc.weapon && typeof dc.weapon === "object") for (const id of Object.keys(dc.weapon)) if (CLASSES[id] && typeof WEAPONS !== "undefined" && WEAPONS[dc.weapon[id]]) classWeapon[id] = dc.weapon[id];
    if (Number.isFinite(d.ammo)) playerAmmo = d.ammo; if (Number.isFinite(d.shots)) playerShotsFired = d.shots;
    if (typeof invButtonShow === "function") invButtonShow(true);
    if (typeof weaponRestore === "function") weaponRestore(d.weapon);   // the weapon in hand and its level (a weapon that is gone since build 2026-11-17at is let go: js/weapons.js)
    // the relays that were online: their rooms have power (silently: no surge, no message), and what waited for them is there
    for (const id of (d.relays || [])) { const R = _fp.relays && _fp.relays[id], def = typeof _relayDef === "function" ? _relayDef(id) : null; if (!R || !def) continue; R.online = true; for (const room of def.powers) facilityPower(room, true); if (typeof facilityNeedsEnter === "function") facilityNeedsEnter(id, true); }
    // the supply cases: a class's own are there once the class is, and the ones that were taken are gone
    for (const p of (F.pickups || [])) if (p.class && classSeen.has(p.class) && !_fp.items.some(i => i.fp === "pickup" && i.id === p.id)) _fp.items.push(_fpPickupItem(p));   // (every class you have been: its cases came then)
    if (typeof techRubbleApply === "function") techRubbleApply(d.rubble);
    if (typeof elementHadAdd === "function") { elementsHad = new Set(); for (const id of (Array.isArray(d.had) ? d.had : [])) elementHadAdd(id); }   // the elements had (js/config.js; a bad entry dropped)
    if (typeof groundCachesApply === "function") groundCachesApply(d.caches);   // the buried spots dug up (js/groundmoves.js)
    if (typeof chestsApply === "function") chestsApply(d.chests);   // the chests opened (a game saved before has none)   // the rubble (drilled through: its hole, and its rocks, which `taken` puts away next if they were picked up)
    const taken = new Set(d.taken || []); for (const it of _fp.items) if (it.fp === "pickup" && taken.has(it.id)) it.taken = true;
    // the tutorial: where it had got to (an assault in progress begins again; the followers that are back are not levelled again)
    if (S && d.script) {
        S.step = facilitySaveStep(d.script);
        if (facilitySaveStepId(d.script) === "assault" && typeof tutReward === "function") tutReward();   // (saved at DEFEND THE CRYSTAL, cut 2026-12-11: its reward, never paid, paid now; once, as the game saved from here is at EVOLVE)
        S.jseen = d.script.jseen ? 1 : 0; S.baseFollowers = Number.isFinite(d.script.baseFollowers) ? d.script.baseFollowers : S.baseFollowers;
        if (!d.script.sid && (d.script.step | 0) >= 2 && typeof facilityJunctionRepair === "function") facilityJunctionRepair(true);   // (a save from before build 2026-11-07qq past its relay step: the junction counts as repaired, every relay on)
        S.freeUsed = d.script.fr === 1 || d.script.fr === true;   // (the tutorial's free first recruit used, js/recruit.js recruitFreeNow; a save from before 2026-11-24 has none: not used)
        S.doneAt = d.script.done ? 1 : 0; S.said = d.script.said || {}; S.kills = d.script.kills || 0; S.assault = null;
        const oldC = !d.script.cv ? true : d.script.cv === 2 ? 2 : false; S.cstep = facilitySaveCStep(playerClassKey, d.script.cstep, oldC); S.tally = d.script.tally && typeof d.script.tally === "object" ? d.script.tally : {}; S.ck0 = Number.isFinite(d.script.ck0) ? d.script.ck0 : undefined; S.cr0 = Number.isFinite(d.script.cr0) ? d.script.cr0 : undefined; S.cstages = d.script.cstages && typeof d.script.cstages === "object" ? d.script.cstages : {};   // the class's stage, as far as it had got
        if (oldC) for (const c of Object.keys(S.cstages)) if (S.cstages[c] && typeof S.cstages[c] === "object") S.cstages[c].cstep = facilitySaveCStep(c, S.cstages[c].cstep, oldC);   // (and the others', put away)
        S.levelled = new Set(followers);
        if (S.doneAt && !playerClassKey && typeof classPickerOpenNow === "function") classPickerOpenNow();   // (the picker was open when it was left)
    }
    // (d.spots, the recruitment posts claimed, in a save from before 2026-11-24: the posts were removed, so it is read past and dropped at the next save; a follower recruited from one is an ordinary follower)
    if (typeof techLaunchersApply === "function") techLaunchersApply(d.launchers);
    if (typeof techBlightApply === "function") techBlightApply(d.blight);   // the play clock as it was, and the pools on it
    if (typeof puzzleApply === "function") puzzleApply(d.puzzles);   // the puzzles' records (the choke itself is put back by the rubble's hits above)
    if (typeof questApply === "function") questApply(d.quests);   // the quest's states (and the boss gate open again when its seal was broken)
    if (typeof potionApply === "function") potionApply(d.potion);   // the potion in hand (after the pack: one no longer in the pack is not in hand), the discount owed
    if (typeof sqApply === "function") sqApply(d.sidequest);        // Side Quest back in his passage, the gate open again, the talk where it was
    if (typeof energySaveApply === "function") energySaveApply(d.energy);
    if (typeof marketSaveApply === "function") marketSaveApply(d.market);   // THE CARD MARKET (a game saved before it, or anything odd: everyone at 1000)
    if (typeof deckSaveApply === "function") deckSaveApply(d.decks);   // the run's decks (js/decks.js; a game saved before them: the starting tactic cards, a first deck at the first battle)   // the run's ENERGY CARDS (js/energy.js; a game saved before them has none)
    if (typeof repSaveApply === "function") repSaveApply(d.rep);   // (after the decks, whose reset empties it; a game saved before it: every company at 0)
    // WATER ALREADY OWNED KEEPS ITS ACCESS (SUDS, 2026-12-23): a save from before him that already holds water energy, a water follower, or a deck holding a water energy card
    // counts as having had WATER, so the shop and packs keep dealing it; nothing owned is taken away
    if (typeof elementHadAdd === "function" && ((d.energy && d.energy.water > 0) || JSON.stringify(d.decks || []).indexOf("energy:water") >= 0 || (typeof followers !== "undefined" && followers.some(f => f && f.element === "water")))) elementHadAdd("water");
    if (typeof equipSaveApply === "function") equipSaveApply(d.cards);   // the hand and the player's slots (a game saved before the cards has none: the hand is empty; the followers' own cards came back with them)
    if (typeof serumApply === "function") serumApply(d.serum);
    if (Number.isFinite(d.pult) && typeof playerUltimate !== "undefined") { playerUltimate = Math.max(0, Math.min(typeof PLAYER_ULT_MAX === "number" ? PLAYER_ULT_MAX : 100, d.pult)); if (typeof _lastUltInt !== "undefined") _lastUltInt = -1; }   // your ULTIMATE bar as it was (a game saved before has none: empty, as before)
    if (typeof casinoApply === "function") casinoApply(d.casino);   // the casino's credits (none in a game saved before them)
    if (Number.isFinite(d.shards)) shardCount = Math.max(0, d.shards | 0); if (Number.isFinite(d.kills)) lifetimeKills = Math.max(0, d.kills | 0);
    if (typeof itemRetiredSweep === "function") itemRetiredSweep();   // a retired item in the save sold off, after the shards are back (js/inventory.js)
    if (typeof deckCutRefund === "function") deckCutRefund();   // the tactic cards cut (2026-12-06) that the save still held, paid back at their sale value, after the shards are back (js/decks.js)
    if (typeof deckFreeSay === "function") deckFreeSay();   // THE FREE FIVE given to a game that already had a starter (js/decks.js starterFreeGift): said once
    if (typeof equipRetiredRefund === "function") equipRetiredRefund();   // the Player cards cut 2026-12-11 that the run's hand or its found cards still held, paid back the same way (js/cards.js)
    if (Number.isFinite(d.crystal) && crystal.maxHealth) crystal.health = Math.max(1, Math.min(crystal.maxHealth, d.crystal));
    // (d.sentries, the turrets' wear, in a save from before 2026-12-11: the turrets went then, so it is read past and dropped at the next save: facilitySaveRetired)
    if (typeof facilityPortalsApply === "function") facilityPortalsApply(d.pipes);   // (a game saved before has none open)
    if (typeof techBridgesApply === "function") techBridgesApply(d.bridges);   // the ice bridges (before the player's spot: one saved on the ice loads on it)
    if (typeof techClimbsApply === "function") techClimbsApply(d.climbs);
    if (typeof techReefTipSeen !== "undefined") techReefTipSeen = d.reefTip === 1;   // (REEF's tip: shown once a game)   // REEF's climbs (after the bridges: one whose end is no longer floor is let go)
    if (typeof undergroundRestore === "function") undergroundRestore(d.underground);   // THE UNDERGROUND's water as it was left (before the player's spot: a bed walked on is floor only while its water is LOW; a game saved before: as it is found)
    if (typeof fluxApply === "function") fluxApply(d.moved);   // the moved objects where they were put (before the player's spot: one cannot be put back on top of it; js/fluxmove.js)
    // where the player stood (if that is still floor), and the followers with them
    let at = d.at; if (at && Number.isFinite(at[0]) && Number.isFinite(at[1]) && !facilityStandOk(at[0], at[1]) && typeof undergroundSaveLanding === "function") at = undergroundSaveLanding(at) || at;   // (a game saved standing in the old Sewers, gone since THE UNDERGROUND took their place: in the arena by the way down)
    if (at && Number.isFinite(at[0]) && Number.isFinite(at[1]) && typeof battleStageIn === "function" && battleStageIn(at[0], at[1])) at = null;   // (a spot on THE BATTLE STAGE is no place to come back to: the floor's start instead; js/battlestage.js)
    if (at && Number.isFinite(at[0]) && Number.isFinite(at[1]) && facilityStandOk(at[0], at[1])) { player.x = player.targetX = player.visualX = at[0]; player.y = player.targetY = player.visualY = at[1]; player.fpPath = null; _fp.loadedAt = true; }   // (loadedAt: the hexagon floor keeps you here, js/facilityplay.js hexFloorStart)
    for (const f of followers) { f.x = player.x + (Math.random() - 0.5) * 1.2; f.y = player.y + (Math.random() - 0.5) * 1.2; f.returningToCrystal = false; }
    if (typeof partyPlacePosted === "function") partyPlacePosted();   // the followers that held rooms are in them again (js/party.js)
    if (typeof techAbilityLoaded === "function") techAbilityLoaded();   // the technicians in the squad were in it: no first wait again (js/techabilities.js)
    return true;
}
// ── THE FOLLOWERS' RECORD: what the save keeps of each (and a dead one waiting to come back), and a follower made from it again ──
function followerRosterSnapshot() {
    const armyNow = [
        ...followers.filter(a => !a.dead && !a.sacrificed && a.isFollower && a.personality),
        ...actors.filter(a => a.team === "green" && a.returningToCrystal && !a.dead && !a.sacrificed && a.personality && !followers.includes(a)),
        ...respawnQueue.filter(e => !e.sacrificed && e.personality)
    ];
    return armyNow.map(followerRecord);
}
// one follower's record (a live one, or one waiting to respawn) (also what a fallen follower's preserved body kept, till the Specimens went, 2026-12-11)
function followerRecord(a) {
    return {
        element: a.element || "fire", personality: a.personality, combatTrait: a.combatTrait, naturalTrait: a.naturalTrait, perk: a.perk, stats: a.stats, role: a.role,
        uid: a.uid || null, partnerUid: a.partnerUid || null,   // its bond (js/bonds.js)
        muddy: a.muddy ? true : undefined,   // (the one the big MUD PUP swallowed: mud on its glass, js/mudpup.js)
        nick: typeof a.nick === "string" && a.nick ? a.nick : undefined,   // its NAME (js/redeem.js unitSetNick; saved since 2026-12-11: an old save's followers have none)
        conv: a.convertedFrom ? { from: a.convertedFrom, at: a.convertedAt || 0 } : undefined,   // converted at the purification module: what it was (js/conversion.js); an old save has none
        base: a.base || undefined, level: a.level, xp: a.xp,   // its level (js/levels.js); one waiting to respawn carries its own
        hp0: Number.isFinite(a.hp0) ? a.hp0 : undefined, bred: a.bred || undefined,   // born of a bonded pair: the hp it was born with and its line (js/breeding.js)
        evolved: a.evolved || undefined, evoWait: a._evoOnLevelUp || undefined,   // js/evolution.js
        ult: !a.dead && Number.isFinite(a.ultimateCharge) && a.ultimateCharge > 0 ? Math.floor(Math.min(100, a.ultimateCharge) * 10) / 10 : undefined,   // its Ultimate's charge (the owner, 2026-11-14: "Refreshing the game resets my followers' ultimates": build 2026-11-14t); a fallen one's is not kept, as its return starts it empty
        playStyle: a.playStyle || undefined,   // js/commandcenter.js
        post: a.post || undefined,             // the room it holds (js/party.js)
        fell: a.fell || undefined,             // fallen, waiting at the Crystal: "squad" or "held" (js/party.js, build 2026-11-12o)
        move: a.move || undefined,             // the signature move it was given (js/moves.js)
        alt: a.alt || undefined,               // the alternate it is locked to (js/moves.js; none: its normal attack)
        altBoth: a.altBoth || undefined,       // that alternate AND its normal attack, switching on their own (js/moves.js BOTH)
        special: typeof equipSpecialRecord === "function" ? equipSpecialRecord(a) : undefined,   // its SPECIAL ATTACK card (js/cards.js)
        cards: typeof equipRecord === "function" ? equipRecord(a) : undefined,   // its equip cards (js/cards.js)
        energy: Array.isArray(a.energy) && typeof energyElementOk === "function" ? a.energy.map(x => energyElementOk(x) ? x : null) : undefined,   // its ENERGY CARDS' slots (js/energy.js); a record from before them has none (it is migrated on load)
        diceLv: typeof diceLevelsRead === "function" ? diceLevelsRead(a.diceLv) : undefined   // its DICE LEVELS, bought with shards (js/dicekits.js, 2026-12-25); none: the die as born
    };
}
function spawnFollowerFromSave(entry) {
    const npc = followerBuild(entry);
    actors.push(npc); followers.push(npc);
    if (!followerByElement[npc.element]) followerByElement[npc.element] = [];
    followerByElement[npc.element].push(npc);
    if (typeof partyAdmit === "function") partyAdmit(npc);   // (more than the squad's three come back posted where they are)
    return npc;
}
// a follower made from its record, not yet in the world (the save above)
function followerBuild(entry) {
    const personality = entry.personality || PERSONALITY_KEYS[Math.floor(Math.random() * PERSONALITY_KEYS.length)];
    const stats = entry.stats || applyPersonality(personality);
    const role = entry.role || assignRole(stats);
    const npc = {
        type: "virus", element: entry.element || "fire", x: crystal.x + (Math.random() - 0.5) * 2, y: crystal.y + (Math.random() - 0.5) * 2, team: "green",
        health: (stats.hp || 10), maxHealth: (stats.hp || 10), moveSpeed: NPC_TYPES["virus"].moveSpeed + ((stats.speed || 10) - 10) * 0.001, power: (stats.attack || 5),
        stats, personality, role, currentResonance: 0, currentWill: stats.will || 20, walkCycle: 0, moveCooldown: 0, stance: "follow", isFollower: true, isHealing: false, hitFlash: 0, dead: false,
        ultimateCharge: Number.isFinite(entry.ult) ? Math.max(0, Math.min(100, entry.ult)) : 0,   // its Ultimate's charge as it was saved (a record from before build 2026-11-14t, or a fallen one's: empty, as a new follower's)
        combatTrait: typeof COMBAT_TRAITS !== "undefined" && COMBAT_TRAITS[entry.combatTrait] ? entry.combatTrait : null, naturalTrait: typeof NATURAL_TRAITS !== "undefined" && NATURAL_TRAITS[entry.naturalTrait] ? entry.naturalTrait : null, perk: typeof PERKS !== "undefined" && PERKS[entry.perk] ? entry.perk : null   // (a saved perk that is no longer one is dropped: js/traits.js)
       
    };
    if (typeof bondRestoreFields === "function") bondRestoreFields(npc, entry);
    if (entry.muddy === true) npc.muddy = true;
    if (typeof entry.nick === "string" && typeof unitSetNick === "function") unitSetNick(npc, entry.nick);   // its name, cleaned as a name is set (js/redeem.js)
    if (entry.evolved && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[entry.evolved]) npc.evolved = entry.evolved;   // (set before its level, so the evolved stats apply)
    if (entry.evoWait && !npc.evolved) npc._evoOnLevelUp = true;
    if (entry.diceLv && typeof diceLevelsRead === "function") { const L = diceLevelsRead(entry.diceLv); if (L) npc.diceLv = L; }   // its DICE LEVELS, cleaned as they are read
    if (entry.move) npc.move = entry.move; if (typeof entry.alt === "string") npc.alt = typeof moveAltCarried === "function" ? moveAltCarried(npc, entry.alt) : entry.alt; if (entry.altBoth && npc.alt) npc.altBoth = true;
    if (entry.playStyle) npc.playStyle = entry.playStyle;
    if (entry.conv && typeof entry.conv.from === "string") { npc.convertedFrom = entry.conv.from; npc.convertedAt = Number(entry.conv.at) || 0; }   // (what it was before its conversion: js/conversion.js)
    if (entry.cards && typeof equipRestore === "function") equipRestore(npc, entry.cards);   // its equip cards (js/cards.js)
    if (entry.special && typeof equipSpecialRestore === "function") equipSpecialRestore(npc, entry.special);   // its SPECIAL ATTACK card
    if (typeof energyApplyRecord === "function") energyApplyRecord(npc, entry);   // its ENERGY CARDS (js/energy.js): an unevolved one's element is its card's; a record from before them: unevolved, no element; evolved, empty slots
    if (Number.isFinite(entry.hp0)) npc.hp0 = entry.hp0; if (entry.bred) npc.bred = entry.bred;   // its birth (js/breeding.js): the base below already carries what it was born with; nothing is added again
    // A DEATH NO LONGER COSTS HP (the owner, 2026-11-01): a follower saved with hp stat lost to earlier deaths gets it back, up to what it was born with (js/breeding.js followerHp0)
    let base = entry.base; if (base && Number.isFinite(base.hp) && typeof followerHp0 === "function") { const h0 = followerHp0(npc); if (base.hp < h0) base = Object.assign({}, base, { hp: h0 }); }
    if (typeof initFollowerLevel === "function") initFollowerLevel(npc, { base, level: entry.level, xp: entry.xp });
    if (entry.post && !/^nest(_|$)/.test(String(entry.post))) { npc.post = typeof partyPlaceOf === "function" ? partyPlaceOf(entry.post) : entry.post; npc.stance = "hold"; }   // (a domain's room saved before build 2026-11-12o: that place; a room of the Ant Nest, removed 2026-12-11, is no room now: it follows again)
    if (entry.fell) { npc.fell = entry.fell === "squad" ? "squad" : "held"; npc.post = typeof partyCrystalRoom === "function" ? partyCrystalRoom() : "crystal_chamber"; npc.stance = "hold"; }   // (fallen: it waits at the Crystal)
    return npc;
}
function classPicker_off() { if (typeof classPickerOpen !== "undefined") classPickerOpen = false; }

// the page's own: save when it is hidden or closed
function initFacilitySave() {
    if (typeof window === "undefined" || !window.addEventListener) return;
    const w = () => { if (typeof facilityPlay !== "undefined" && facilityPlay) facilitySaveWrite(); };
    window.addEventListener("pagehide", w); window.addEventListener("beforeunload", w);
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") w(); });
}
try { initFacilitySave(); } catch (e) { /* no page (the test sandbox) */ }
