// ─────────────────────────────────────────────────────────
//  CODE CARDS: a code typed on the Cards sheet gives a gift, as often as it is typed; and a NAME a unit can carry
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2026-11-12: "Go ahead and make a code card feature for my game."). Of the agent's questions: the code is REDEEMED (typed in), on the pack/card screen (the shop tab of the Cards sheet, js/cardsui.js).
// What a code gave: "a lvl 20 mantis clone that's integrated with the mutator clones" (of the three: "Tank"); the message "Emotional Support 💚", it joins the squad;
// "The code is "Kylie" or "frommatt" and the creatures name is emotional support, add a naming system".
// FIRST "Once per save" was chosen; then the owner took it back: "It shouldn't mention anything upon save, and it shouldn't be only once." A code can be typed as often as the player likes, nothing is kept of it, and
// nothing on the screen speaks of saving.
// THE CLONE IS GONE (the owner, 2026-12-11: "the whole clone system goes", the code card's gift clone with it; docs/HEXAGON-SWITCH-PLAN.md): "Kylie" and "frommatt" are still codes, and give
// "Nothing for now" (the owner, 2026-12-11); typed, they say so. (The level 10 mantis tank clone named Emotional Support is in git history.)
// THE NAME (the naming system): any unit may carry `nick`, a short name (unitSetNick: trimmed, 24 characters at most, no control characters); unitTypeLabel (js/levels.js) gives it everywhere a unit's name is
// shown instead of its kind. No screen lets a player rename a unit yet, and since the clone went no code names one. A follower's name is SAVED with it (js/facilitysave.js followerRecord: since
// 2026-12-11; till then only a clone's was) and comes back with it from a fall (js/game.js, the respawn queue).

// THE WATER EGG (the owner, 2026-11-29: the first water followers come from a code card that gives a water egg, its word "WATER": "Water is good"; 2026-11-30: "Next merge"; docs/WATER-LINE.md §13.6, stage 5).
// The egg is a follower made at the Crystal as any bred egg or starting follower is (js/helpers.js spawnFollowerAtCrystal: its role, stats and level as theirs, a WATER energy card in its slot, free), so it
// grows by the game's own rules: at EVOLVE_LEVEL with its water card it becomes the HYDRA STONE, TIDESTRIDER or DIVEPOD of its role (js/evolution.js evolutionFor). WATER stays `unfound` (js/config.js):
// no recruit, pack or creature is water; this code is the only way. WHO AND HOW OFTEN are open (docs/OPEN-QUESTIONS.md, the water line, 16): the agent's reading, PROVISIONAL, is the existing codes' rule:
// any class, every time it is typed (once a run has started), nothing kept of it.
// THE TEST SQUADS (the owner, 2027-01-01: "Give me some followers that also are added to my roster and onto my squad [...] that need [play] testing. They will go with this deck"; docs/CODES.md): PLAYTEST and
// PLAYTEST 2 to 4 each put three evolved followers in your squad, in the place of the ones there, and then make the test deck (below) for them: a Brawler, a Mage and a Technician each time, every element in one
// of the four. Who was in the squad waits at the Crystal, on your roster as ever: nobody is lost. A form you have already is the one called (your best of it, healed); only one you have not is made, at the level
// of your best follower (EVOLVE_LEVEL at least), so typing a code again makes nobody twice. Giving them counts as no find: no element's cards are unlocked by it (js/config.js elementHadAdd). The picks are the agent's, PROVISIONAL.
const TEST_SQUADS = [
    ["electroskink", "silverhood", "igloo"],    // the three combos (js/combos.js): ELECTRIC and ICE on SOAKED, METAL on SLOWED
    ["quillstone", "rotshard", "amberlash"],    // the discard piles: FIRE burns, TOXIC fills theirs, ROCK fills yours
    ["dustjaw", "voidstar", "hammerslug"],      // ground held, and moved: GROUND stays put, FLUX pushes and pulls, CORE blocks
    ["hydrastone", "shrub", "hovershell"],      // bringing back and healing: WATER, BLOOM, with ELECTRIC on WATER's SOAKED
];
// THE TEST DECK (the owner, 2027-01-01: "Make a code that I can redeem that gives me a deck that would allow me to test wide variety of things that need to be tested"; docs/CODES.md): with the squads above, or by
// itself for the squad you have: the code TEST DECK. It builds a deck of 30, TEST DECK, and puts it in use: the cards below, none of them a class's or one element's alone, and energy in the elements of the squad with you, shared out evenly.
// Cards you own count: only what the deck is short of is given, so typing it again with them still yours gives nothing more. Typed again it makes the SAME deck anew for the squad you have then. Your other decks are
// left as they are. Its word and its cards are the agent's, PROVISIONAL.
const TEST_DECK = { name: "TEST DECK", energy: 12, cards: {
    splash: 1, tremor_step: 1,                                              // a teammate's SOAKED and SLOWED, for the combos (js/combos.js)
    seep: 2, dump_truck: 1, feed_the_fire: 1, spring_tide: 1, mend: 1,      // the jobs: TOXIC's, ROCK's, FIRE's, WATER's, BLOOM's
    undertow: 1, brace: 1, elem_block: 1,                                   // FLUX's, CORE's, and a block that pays
    res_greenhouse: 1, smoke_bomb: 1,                                       // SETUP (UNDERTOW and DUMP TRUCK are SETUP cards too)
    snooze_button: 1, plasma_drive: 1, power_share: 1,                      // energy at a price, and a TEAM card
    double_dose: 1, wrecking_ball: 1 } };                                   // the biggest hits, for the montage
const REDEEM_CODES = { kylie: "emotional_support", frommatt: "emotional_support", water: "water_egg", testdeck: "test_deck", playtest: "test_squad_1", playtest1: "test_squad_1", playtest2: "test_squad_2", playtest3: "test_squad_3", playtest4: "test_squad_4" };   // (typed codes, lower case, to the gift each gives)
const REDEEM_GIFTS = {
    emotional_support: { none: true, why: "THIS CODE GIVES NOTHING FOR NOW" },   // (its clone went on 2026-12-11: what it gives instead is the owner's to say)
    water_egg: { egg: "water", say: "A WATER EGG JOINS YOUR SQUAD" },
    test_deck: { deck: TEST_DECK }, test_squad_1: { deck: TEST_DECK, squad: 0 }, test_squad_2: { deck: TEST_DECK, squad: 1 }, test_squad_3: { deck: TEST_DECK, squad: 2 }, test_squad_4: { deck: TEST_DECK, squad: 3 },
};
const REDEEM_NAME_MAX = 24;
function redeemNorm(code) { return String(code == null ? "" : code).replace(/\s+/g, "").toLowerCase(); }   // (its spaces too: an iPad may write PLAY TEST)

// a unit's name: true if it was set (a string with something in it, cleaned); an empty or non-string name takes the name away
function unitSetNick(u, name) {
    if (!u || typeof u !== "object") return false;
    if (typeof name !== "string") { delete u.nick; return false; }
    const n = name.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, REDEEM_NAME_MAX).trim();
    if (!n) { delete u.nick; return false; }
    u.nick = n; return true;
}

// why a code's deck cannot be made now, or ""
function redeemDeckWhyNot(T) {
    if (typeof decksInGame !== "function" || !decksInGame()) return "DECKS ARE NOT IN THIS GAME";
    if (typeof cardBattleActive === "function" && cardBattleActive()) return "FINISH THE BATTLE FIRST, THEN TYPE THE CODE AGAIN";
    deckEnsure(); if (starterPending()) return "PICK YOUR STARTER DECK FIRST, THEN TYPE THE CODE AGAIN";
    return deckList().some(d => d.name === T.name) || deckList().length < DECKS.most ? "" : "YOU HAVE " + DECKS.most + " DECKS: DELETE ONE, THEN TYPE THE CODE AGAIN";
}
// a code's squad: its forms in your squad's slots, in order. Their names, or null when one could not be made
function redeemSquad(forms) {
    const best = Math.max(EVOLVE_LEVEL, ...followers.filter(f => f && !f.dead && f.isFollower && f.team === "green").map(f => f.level || 1)), home = partyCrystalRoom(), out = [];
    const yours = forms.map(id => followers.filter(f => f && !f.dead && f.isFollower && f.team === "green" && f.evolved === id).sort((a, b) => (b.level || 1) - (a.level || 1))[0] || null);
    for (const m of partyMembers()) if (!yours.includes(m)) { partyPost(m, home, true); m.x = crystal.x; m.y = crystal.y; m.returningToCrystal = false; }   // (it waits at the Crystal)
    forms.forEach((id, i) => {
        const d = EVOLUTIONS[id]; let f = yours[i];
        if (!f) {
            f = spawnFollowerAtCrystal(ENERGY_NONE, d.role); if (!f) return;
            f.role = d.role; f.level = best; f.xp = xpForLevel(best); energySetElement(f, d.element); evoApply(f, d); if (energySacrificeOn()) f.energy = []; f._moltAt = -1e9; _applyFollowerLevel(f, true);   // (out of the egg already)
        }
        f.fell = null; f.returningToCrystal = false; if (f.post) partyCall(f, true); partyPutInSlot(f, i); f.health = f.maxHealth; f.x = player.x; f.y = player.y; f._fpPath = null; if (partyIsMember(f)) out.push(d.name);
    });
    partyBarRender(true); return out.length === forms.length ? out : null;
}
// a code's deck: made, or made anew, and put in use. Returns what to say
function redeemDeck(T) {
    let i = deckList().findIndex(d => d.name === T.name); const again = i >= 0; if (!again) i = deckNew(T.name);
    const els = [...new Set((typeof partyMembers === "function" ? partyMembers() : []).filter(f => f && energyElementOk(f.element)).map(f => f.element))], cards = {}; if (!els.length) els.push(ENERGY_NONE);
    for (const id in T.cards) { cards[deckKeyTactic(id)] = T.cards[id]; tacticAdd(id, Math.max(0, T.cards[id] - tacticOwned(id))); }
    for (let n = 0; n < T.energy; n++) { const k = deckKeyEnergy(els[n % els.length]); cards[k] = (cards[k] | 0) + 1; }
    for (const el of els) energyAdd(el, Math.max(0, cards[deckKeyEnergy(el)] - energyCount(el)));
    deckAt(i).cards = cards; deckUse(i); return T.name + (again ? " MADE AGAIN" : " ADDED") + " AND IN USE \u00b7 ENERGY: " + els.map(el => el === ENERGY_NONE ? "NEUTRAL" : energyLabel(el)).join(", ");
}

// Try a typed code. { ok, say, why }: ok with `say` (what the player is told), or not with `why`
function redeemTry(code) {
    const id = Object.prototype.hasOwnProperty.call(REDEEM_CODES, redeemNorm(code)) ? REDEEM_CODES[redeemNorm(code)] : null;
    if (!redeemNorm(code)) return { ok: false, why: "TYPE A CODE FIRST" };
    if (!id) return { ok: false, why: "THAT IS NOT A CODE" };
    const g = REDEEM_GIFTS[id];
    if (g.none) return { ok: false, why: g.why };
    if (typeof gameState === "undefined" || !gameState.running || typeof crystal === "undefined") return { ok: false, why: "START A RUN FIRST: THE GIFT COMES TO THE CRYSTAL" };
    if (g.deck) {
        const why = redeemDeckWhyNot(g.deck) || (g.squad !== undefined && typeof circuitTutorialOn === "function" && circuitTutorialOn() ? "FINISH THE TUTORIAL FIRST, THEN TYPE THE CODE AGAIN" : ""); if (why) return { ok: false, why };
        const names = g.squad === undefined ? null : redeemSquad(TEST_SQUADS[g.squad]); if (g.squad !== undefined && !names) return { ok: false, why: "THE SQUAD COULD NOT BE MADE" };
        const said = redeemDeck(g.deck), say = names ? "IN YOUR SQUAD: " + names.join(", ") + " \u00b7 " + g.deck.name + " IN USE" : said; if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return { ok: true, say };
    }
    if (g.egg) {   // an egg of an element: a new follower at the Crystal (above)
        const e = typeof spawnFollowerAtCrystal === "function" ? spawnFollowerAtCrystal(g.egg) : null;
        if (!e) return { ok: false, why: "THE GIFT COULD NOT BE MADE" };
        const def = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === g.egg) : null;
        if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2, text: g.say, color: def ? def.color : "#44dd55", life: 150, vy: -0.4, size: 15 });
        return { ok: true, say: g.say, unit: e };
    }
    return { ok: false, why: "THE GIFT COULD NOT BE MADE" };
}
