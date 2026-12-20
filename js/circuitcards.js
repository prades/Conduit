// ─────────────────────────────────────────────────────────
//  THE ROBOTS' CARDS: a Circuit robot plays the card battle by your rules (docs/FACILITY-CIRCUIT.md §4, stage RI; §2.8, §2.9)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-04: "make sure that [...] the robots end up having the same sort of dynamics where they have a deck and they have creatures with certain amounts of action points. And they play
// out the battles by selecting creatures that would do damage." Then, 2026-12-12 (asked what FINAL DRAIN takes while the robots hold no energy): "I'm tired of hearing the robot doesn't do something.
// Create Robot cards battles with all instincts and class cards just no class users now."
// So a robot's side, in a card battle with THE DECK on (js/cardbattle.js), has what yours has:
//   ITS DECK      energy cards and tactic cards (CIRCUIT_DECKS, by robot), shuffled as the battle begins; class cards among them (free for a form of their class, +1 for another: tacticCostFor)
//   ITS HAND      (SUPERSEDED 2026-12-19, ONE DECK, below CIRCUIT_PLAY: one shuffled pile, an opening hand of six, its draw its own Instinct level from 1, its tactic cards kept.) It was:
//                 one energy and one tactic card drawn as each round begins (one more of a kind for each Instinct level taken on it), discarded as the round ends; energy left in it attached
//                 to its form holding the least, as yours is; energy of another element than its form's lapses (§2.10); an empty deck is shuffled back once its hand holds no tactic card (SHUFFLE)
//   ITS INSTINCT  its own meter, earned as yours is (a walk that brings a form nearer, a harmful status on one of yours, a block that holds, two cards of one element in a round), a level every
//                 3 ticks up to 5; each level taken at once, by its style (one more energy or one more tactic card a round)
//   ITS PLAYS     planned at the round's start, unseen, with its forms' plans (_cbFoePlan): a TEAM card the robot plays itself (shown as it is played); for each form one thing: its attack with
//                 MODIFY cards on it (shown as it strikes), or an ACTION card as its turn (shown at its slot), or its block (the forms' own, by class); each paid from the form's energy, then the
//                 hand, as yours are. A Mage form's basic hit costs 1 energy (MAGE_BASIC_COST), as yours does
//   ITS STYLE     how it chooses (§2.8, approved): fire VANGUARD always attacks, never blocks, every damage card on its hit; ice HUNTER slows first, then all its forms on the slowed one or the one
//                 of yours with least health, MARK and FINISH on it. Every robot's way of choosing below is the agent's, provisional
//   ITS EGG       in the Circuit's tutorial (js/circuittutorial.js), an egg of its evolved mid-fight by an energy card of its element it gives up (_ccEvolve), as you evolve yours out of a battle
// ITS FORMS' SECONDARIES AND ULTIMATES (stage R4, 2026-12-20; the owner: "make sure that the robots are utilizing their full kit when it comes to battles"): each form plays its own, paid in energy
// as yours, cast by the battle through your followers' own code with the robots' side acting (_ccCast below; js/cardbattle.js _cbFoeCast). Brak's DUSTJAW's SINKHOLE keeps its own path (QUAKE, GROUND's
// stage 5: js/groundmoves.js groundFoeSinkhole), the first Ultimate on the robots' side.
// NOT HERE ("just no class users now"): a robot has no class of its own, so none of the Challengers' own options (§2.11). The decks are the agent's (built from §2.9's drafts with today's cards), provisional.

const CIRCUIT_DECKS = {
    // EVERY ROBOT'S DECK REBUILT LIKE THE STARTERS (the owner, 2026-12-20: "Rebuild like starters": about half energy and half tactic cards, growing by stage; the agent drafts them, the owner
    // plays before vetting; docs/FACILITY-CIRCUIT.md §2.13's table). `stages`: stage 1 to 4, each a whole deck: 10 energy + 10 tactic cards, 10 + 11, 11 + 12, 12 + 13 (the tactic share
    // 50% to 52%; the starters are 12 + 12 + 1). Each robot keeps the cards it had (no new card), its own repeated to fill, at most 3 of a card. Its energy mostly its own element; a
    // NEUTRAL share ("none": 2, 2, 3, 3) where its cards take any energy and it spends its hand as it plays (its hand pays the other elements first, _ccPay); none for the two that save
    // their energy on their forms, where a NEUTRAL card would lapse (CHANNELER, electric; Brak's QUAKE, its GROUND saved up for SINKHOLE). Every number THE AGENT'S, PROVISIONAL.
    // (Until 2026-12-20: 10 energy of its element at every stage under 10 to 16 tactic cards, the arena's 4 to 10; the Fire and Ice Carriers' and Brak's stages 2 to 4 as cards `more` added.)
    // the Fire Carrier (VANGUARD; one QUILLSTONE, a Brawler): every card a hit or a hit after a walk; the two class cards free on its Brawler. Stage 1's cards are the deck as it was
    carrier_fire: { stages: [
        { energy: { fire: 8, none: 2 }, tactics: { heavy_blow: 2, guard_break: 1, charge: 2, inferno_lash: 2, breakthrough: 1, raw_power: 1, on_a_roll: 1 } },
        { energy: { fire: 8, none: 2 }, tactics: { heavy_blow: 2, guard_break: 1, charge: 2, inferno_lash: 2, breakthrough: 1, raw_power: 1, on_a_roll: 1, flashpoint: 1 } },
        { energy: { fire: 8, none: 3 }, tactics: { heavy_blow: 2, guard_break: 1, charge: 2, inferno_lash: 3, breakthrough: 1, raw_power: 1, on_a_roll: 1, flashpoint: 1 } },
        { energy: { fire: 9, none: 3 }, tactics: { heavy_blow: 3, guard_break: 1, charge: 2, inferno_lash: 3, breakthrough: 1, raw_power: 1, on_a_roll: 1, flashpoint: 1 } } ] },
    // the Ice Carrier (HUNTER; FROST MAW a Brawler, RIMESTAR a Mage): slows (PIERCE), then MARK, FINISH and SHATTER on the slowed or weakest; ELEMENTAL SURGE free on its Mage; HOLD THE LINE its TEAM card
    carrier_ice: { stages: [
        { energy: { ice: 8, none: 2 }, tactics: { mark: 2, pierce: 2, finish: 2, shatter_tc: 1, backlash: 1, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ice: 8, none: 2 }, tactics: { mark: 2, pierce: 3, finish: 2, shatter_tc: 1, backlash: 1, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ice: 8, none: 3 }, tactics: { mark: 2, pierce: 3, finish: 2, shatter_tc: 2, backlash: 1, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ice: 9, none: 3 }, tactics: { mark: 2, pierce: 3, finish: 3, shatter_tc: 2, backlash: 1, elem_surge: 1, hold_the_line: 1 } } ] },
    // Brak (QUAKE; DUSTJAW a Brawler, ADOBE a Mage, DUST FEELER a Technician; GROUND's stage 5): PIERCE to slow (first on one not slowed), a few hits, ELEMENTAL SURGE free on ADOBE, HOLD THE LINE its
    // TEAM card; its GROUND energy saved up on DUSTJAW for its SINKHOLE, so no NEUTRAL card (no GROUND tactic card exists yet)
    brak: { stages: [
        { energy: { ground: 10 }, tactics: { pierce: 3, heavy_blow: 2, guard_break: 1, backlash: 1, finish: 1, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ground: 10 }, tactics: { pierce: 3, heavy_blow: 2, guard_break: 1, backlash: 2, finish: 1, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ground: 11 }, tactics: { pierce: 3, heavy_blow: 2, guard_break: 1, backlash: 2, finish: 2, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ground: 12 }, tactics: { pierce: 3, heavy_blow: 2, guard_break: 2, backlash: 2, finish: 2, elem_surge: 1, hold_the_line: 1 } } ] },
    // THE ARENA'S FOUR, A DECK FOR EACH OF ITS FOUR STAGES (the owner, 2026-12-18: "Scalable they get tougher decks as you beat them until they get final deck form 4 stages"; "Build from the
    // drafts"; docs/FACILITY-CIRCUIT.md §2.12). Their cards are §2.9's draft (never approved) as nearly as today's cards and the robots' side allow: the draft's cards a robot cannot play yet
    // (a block card, a card that moves its own form, a second turn) and the ones the game has not are left out and listed in §4, stage RI; today's cards of the same archetype stand in.
    // CORE · BULWARK (JELLY RAM a Brawler, HORNSHELL a Mage, HAMMER SLUG a Technician): BACKLASH (twice as hard once it has been hit: it strikes back), its Brawler's class cards, HOLD THE LINE
    carrier_core: { stages: [
        { energy: { core: 8, none: 2 }, tactics: { heavy_blow: 3, backlash: 3, guard_break: 2, elem_surge: 2 } },
        { energy: { core: 8, none: 2 }, tactics: { heavy_blow: 3, backlash: 3, guard_break: 2, elem_surge: 2, hold_the_line: 1 } },
        { energy: { core: 8, none: 3 }, tactics: { heavy_blow: 3, backlash: 3, guard_break: 3, elem_surge: 2, hold_the_line: 1 } },
        { energy: { core: 9, none: 3 }, tactics: { heavy_blow: 3, backlash: 3, guard_break: 3, elem_surge: 2, hold_the_line: 2 } } ] },
    // TOXIC · BLIGHT (SEEPER a Brawler, ROTSHARD a Mage, BLIGHT SPIDER a Technician): SEEP on one not poisoned, CONTAGION and NOXIOUS CLOUD to spread it, FESTER and CORRODE to wear them down
    carrier_toxic: { stages: [
        { energy: { toxic: 8, none: 2 }, tactics: { seep: 3, fester: 3, corrode: 3, contagion: 1 } },
        { energy: { toxic: 8, none: 2 }, tactics: { seep: 3, fester: 3, corrode: 3, contagion: 2 } },
        { energy: { toxic: 8, none: 3 }, tactics: { seep: 3, fester: 3, corrode: 3, contagion: 2, noxious_cloud: 1 } },
        { energy: { toxic: 9, none: 3 }, tactics: { seep: 3, fester: 3, corrode: 3, contagion: 2, noxious_cloud: 2 } } ] },
    // ELECTRIC · CHANNELER (ELECTRO SKINK a Brawler, THUNDERHEAD a Mage, MANTA RAY a Technician): nothing for two rounds, then every card at once: AMPED, ATTUNE, its Mage's ELEMENTAL SURGE and
    // OVERCHARGE, its Brawler's HEAVY BLOW; its energy gathered on its forms, so no NEUTRAL card. (Not JOLT, the tactic card that was STATIC FIELD: a GLITCH takes on no follower, js/combat.js
    // applyGlitch, "Creatures only": §4, stage RI)
    carrier_electric: { stages: [
        { energy: { electric: 10 }, tactics: { amped: 3, attune: 3, elem_surge: 3, heavy_blow: 1 } },
        { energy: { electric: 10 }, tactics: { amped: 3, attune: 3, elem_surge: 3, overcharge: 1, heavy_blow: 1 } },
        { energy: { electric: 11 }, tactics: { amped: 3, attune: 3, elem_surge: 3, overcharge: 2, heavy_blow: 1 } },
        { energy: { electric: 12 }, tactics: { amped: 3, attune: 3, elem_surge: 3, overcharge: 2, heavy_blow: 2 } } ] },
    // FLUX · TRICKSTER (RIFT MIMIC a Brawler, VOIDSTAR a Mage, GOO PROXY a Technician): VOID PULL drags one of yours out, HEAVY BLOW and BREAKTHROUGH knock it further, CHARGE after its own walk
    carrier_flux: { stages: [
        { energy: { flux: 8, none: 2 }, tactics: { heavy_blow: 3, charge: 3, void_pull: 2, elem_surge: 2 } },
        { energy: { flux: 8, none: 2 }, tactics: { heavy_blow: 3, charge: 3, void_pull: 2, elem_surge: 2, breakthrough: 1 } },
        { energy: { flux: 8, none: 3 }, tactics: { heavy_blow: 3, charge: 3, void_pull: 3, elem_surge: 2, breakthrough: 1 } },
        { energy: { flux: 9, none: 3 }, tactics: { heavy_blow: 3, charge: 3, void_pull: 3, elem_surge: 2, breakthrough: 2 } } ] },
};
// how each style chooses (docs/FACILITY-CIRCUIT.md §2.8, approved; the rules here the agent's, provisional). blocks: whether its forms block (by their class's chance, js/cardbattle.js _cbFoeBlockP);
// prey: whom every form goes for ("front": the plan's own, the one in front of it; "hunt": a slowed one of yours, else the one with least health); pick: Instinct's levels in order, then the last again
const CIRCUIT_PLAY = {
    fire: { blocks: false, prey: "front", pick: ["tactic", "energy"], roll: true },
    ice: { blocks: true, prey: "hunt", pick: ["energy", "tactic"], mark: true },
    // QUAKE (Brak, GROUND's stage 5; the owner, 2026-12-13: "slows all of your followers first, then sinkholes them while they're bunched up"): every form goes for one of yours not slowed yet
    // (one it can strike this round first, else the nearest), PIERCE first on it; once all are slowed, the plan's own. Its energy saved on its DUSTJAW (`sink`) for SINKHOLE, played when its
    // hole holds 2 or more of yours (js/groundmoves.js groundFoeSinkAim); DUSTJAW puts no MODIFY card on its hits meanwhile. The rules the agent's, PROVISIONAL
    ground: { blocks: true, prey: "quake", pick: ["energy", "tactic"], sink: true, slowFirst: true },
    // THE ARENA'S FOUR (2026-12-18; §2.8's approved styles, the rules here the agent's, PROVISIONAL; what each style asks that the robots' side cannot do yet: §4, stage RI)
    // BULWARK (core): "a hurt creature blocks while the others strike [...] strikes back at the one that hit it": its most hurt form under `hurtBlocks` of its health blocks (when another of its
    // forms stands, and its class blocks at all), the others never block that round; each form goes for the one of yours that struck it last (`avenge`), else the plan's own
    core: { blocks: true, prey: "avenge", pick: ["tactic", "energy"], hurtBlocks: 0.5 },
    // BLIGHT (toxic): "Spreads its poison over as many of yours as it can (the one without a status first), then wears them down": each form goes for one of yours with no harmful status
    // (`spread`: one it can strike first, else the nearest), else the plan's own; a status card only on one that has not that status (`fresh`); CONTAGION and NOXIOUS CLOUD as its turn (`area`)
    toxic: { blocks: true, prey: "spread", pick: ["tactic", "energy"], fresh: true, area: true },
    // CHANNELER (electric): "Saves up for a turn or two, then a surge [...] stuns the strongest of yours first": no card for two rounds (its energy gathers on its forms), every card it can pay
    // for on each third round (`surge`); each form goes for the strongest of yours not stunned (`strong`: the highest level, then the most health; its forms' own hits stun)
    electric: { blocks: true, prey: "strong", pick: ["energy", "tactic"], surge: 3 },
    // TRICKSTER (flux): "pulls one of yours away from the others and strikes the one out of position": each form goes for the one of yours farthest from its nearest ally (`stray`); VOID PULL as
    // its turn on that one when it cannot strike it yet (`pull`)
    flux: { blocks: true, prey: "stray", pick: ["tactic", "energy"], pull: true },
    other: { blocks: true, prey: "front", pick: ["energy", "tactic"] },
};
// ONE DECK, A HAND OF SIX, THE DRAW BY INSTINCT (the owner, 2026-12-19, of the robots: "Yes, same rule"): a robot's deck is one shuffled pile, its opening hand six (2 energy and 2 other cards sure),
// its hand six at most, its round's draw its own Instinct level (1 at the start, 6 at the top, off the top: no kind picked since 2026-12-19); the cards that are not energy stay in its hand (js/cardbattle.js DECK_RULE, _cbPile*).
// THE DISCARD, ITS (the owner, 2026-12-19: "It shouldn't automatically discard them [...] but maybe one card that's too expensive"; "Yes, at most one, too expensive"): at the end of its plan
// each round it dulls AT MOST ONE tactic card, and only one none of its standing forms can pay for now (with what is on it and the hand): the dearest such card, the first on a tie (_ccDull).
// A card it can pay for but cannot play this round (another class's or element's, or one waiting on a move) is kept. At its next round the dulled card goes to its used pile and is replaced
// one for one off the top, before its Instinct draw (_cbDullFlush), within its six. Its energy cards are never kept (they go to its forms as its round ends), so it dulls none.
// (Superseded 2026-12-19, the agent's reading: every card none of its forms could pay for or play was dulled.)
const CIRCUIT_CARDS = { teamHurt: 1 };   // (HOLD THE LINE played whenever it is paid for: teamHurt 1; the draw and the hand's most are yours: DECK_RULE)

function _ccRob() { return typeof _cb !== "undefined" && _cb && _cb.rob ? _cb.rob : null; }
function circuitCardsOn() { return !!_ccRob() && typeof cardBattleDeckOn === "function" && cardBattleDeckOn(); }
function circuitCardsState() { const R = _ccRob(); if (!R) return null; return { id: R.id, style: R.style, energy: { pool: R.en.pool.length, hand: R.en.hand.slice(), used: R.en.used.length, on: [...R.en.on].map(([a, L]) => [a, L.slice()]) }, tactic: { pool: R.tc.pool.length, hand: R.tc.hand.slice(), dull: R.tc.dull.slice(), used: R.tc.used.length }, inst: { ticks: R.inst.ticks, level: R.inst.level, picks: R.inst.picks.slice() }, played: R.played.slice() }; }
function circuitDeckOf(id, stage) {   // its deck at the stage it is on (`stages`, every robot's since 2026-12-20; a deck with `more`, the older shape, still read: its deck and, a stage at a time, `more`)
    let D = CIRCUIT_DECKS[id]; if (!D) return null; const S = stage || (typeof circuitStageOf === "function" ? circuitStageOf(id) : 1);
    if (D.stages) D = D.stages[Math.max(1, Math.min(D.stages.length, S)) - 1];
    else if (D.more && S > 1) { const t = Object.assign({}, D.tactics); for (let k = 0; k < S - 1 && k < D.more.length; k++) for (const c in D.more[k]) t[c] = (t[c] || 0) + D.more[k][c]; D = { energy: D.energy, tactics: t }; }
    const energy = [], tactics = []; for (const el in D.energy) for (let i = 0; i < D.energy[el]; i++) energy.push(el); for (const t in D.tactics) for (let i = 0; i < D.tactics[t]; i++) tactics.push(t); return { energy, tactics }; }
function _ccMine(a) { return !!a && typeof _cb !== "undefined" && _cb.foes.indexOf(a) >= 0; }   // (one of the robot's forms in this battle)
function _ccYours() { return typeof _cbSquad === "function" ? _cbSquad().filter(f => f && !f.dead && f.health > 0) : []; }
function _ccForms() { return typeof _cb === "undefined" ? [] : _cb.foes.filter(a => typeof _cbFoeOk === "function" && _cbFoeOk(a) && !a.showcaseDummy); }

// ── THE BATTLE BEGINS: its deck (js/cardbattle.js _cbBegin, once its forms are the battle's enemies) ──
function circuitCardsBegin() {
    if (typeof _cb === "undefined") return; _cb.rob = null;
    const a = _cb.foes.find(f => f && f.circuitRobot), def = a && typeof CIRCUIT !== "undefined" ? CIRCUIT.robots.find(q => q.id === a.circuitRobot) : null;   // (the robot whose forms these are: js/circuit.js)
    const D = def ? circuitDeckOf(def.id) : null; if (!D || typeof cardBattleDeckOn !== "function" || CARD_BATTLE.deck !== true || CARD_BATTLE.energy !== true) return;
    const style = def.style;
    const U = typeof circuitActiveLineup === "function" ? circuitActiveLineup(def.id) : null;   // (what the Circuit's tutorial asked of it: an egg to evolve mid-fight, js/circuit.js circuitLineup)
    _cb.rob = { id: def.id, name: def.name, style, P: CIRCUIT_PLAY[style] || CIRCUIT_PLAY.other, en: { pool: [], used: [], hand: [], dull: [], on: new Map(), draw: 0 }, tc: { pool: [], used: [], hand: [], dull: [], draw: 0 }, pile: [], opened: false,
        inst: { ticks: 0, level: INSTINCT.start, el: {}, picks: [] }, plays: new Map(), played: [], shield: false, round: 0, evolve: U && U.evolve ? { round: U.evolve.round, done: null } : null };
    _cbPileShuffle(_cb.rob, D.energy, D.tactics);   // (ONE DECK: one shuffle of all of it)
    if (U && U.tut && typeof circuitTutorialLessonBegin === "function") circuitTutorialLessonBegin(def.id);   // (THE CIRCUIT'S TUTORIAL: the match's scripted lesson, js/circuittutorial.js)
}
// ── ITS EGG EVOLVES (the owner, 2026-12-06: "one of his eggs evolves mid-fight"; "It spends an energy card": as you evolve yours, by giving up an energy card of its element; FACILITY-CIRCUIT.md §0).
// As its round begins, from the round the tutorial named on (R.evolve.round: the agent's, PROVISIONAL), the first of its eggs still standing (its line's order: the agent's, PROVISIONAL) is given an
// energy card of its form's element, from its hand, else from the energy on it; with none, it waits for a round with one. Said in the log and over it; its form is the robot's own (circuitEggOf).
// THE CARD ITS EGG EVOLVES BY, SURE (ONE DECK, 2026-12-19; the agent's, PROVISIONAL): with one shuffled pile and a draw of one card a round, the robot may hold no energy card of its egg's
// element on the round the tutorial's lesson shows the egg evolving (it drew one every round before). So for a tutorial's line-up alone (R.evolve), one is brought to its hand: the next of
// that element in its deck, else one off another of its forms, else one of its used cards. None anywhere: it waits, as before
function _ccEvolveCard(R, el) {
    const P = _cbPileSync(R), i = R.en.pool.lastIndexOf(el);
    if (i >= 0) { let k = -1, seen = -1; for (let j = 0; j < P.length; j++) if (P[j] === "e" && ++seen === i) { k = j; break; } if (k >= 0) { P.splice(k, 1); R.en.pool.splice(i, 1); R.en.hand.push(el); return true; } }
    for (const [b, L] of R.en.on) { const j = L.indexOf(el); if (j >= 0) { L.splice(j, 1); if (!L.length) R.en.on.delete(b); R.en.hand.push(el); return true; } }
    const u = R.en.used.lastIndexOf(el); if (u >= 0) { R.en.used.splice(u, 1); R.en.hand.push(el); return true; }
    return false;
}
function _ccEvolve(R) {
    const E = R.evolve; if (!E || E.done || !(_cb.round >= E.round) || typeof circuitRivalEvolve !== "function") return null;
    const a = _ccForms().find(f => f && !f.evolved && f.circuitEggOf && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[f.circuitEggOf]); if (!a) return null;
    const el = EVOLUTIONS[a.circuitEggOf].element, on = R.en.on.get(a) || []; let from = null;
    if (R.en.hand.indexOf(el) < 0 && on.indexOf(el) < 0) _ccEvolveCard(R, el);   // (THE TUTORIAL'S SCRIPT under ONE DECK, 2026-12-19: its egg's card is sure on the round named, whatever the shuffle dealt)
    if (R.en.hand.indexOf(el) >= 0) { R.en.hand.splice(R.en.hand.indexOf(el), 1); from = "hand"; } else if (on.indexOf(el) >= 0) { on.splice(on.indexOf(el), 1); if (!on.length) R.en.on.delete(a); from = "on"; }
    if (!from) return null;
    R.en.used.push(el); const name = typeof _cbLogName === "function" ? _cbLogName(a) : "ITS EGG";
    if (!circuitRivalEvolve(a, a.circuitEggOf)) { R.en.used.pop(); if (from === "hand") R.en.hand.push(el); else { let L = R.en.on.get(a); if (!L) { L = []; R.en.on.set(a, L); } L.push(el); } return null; }
    E.done = { round: _cb.round, form: a.evolved, el, unit: a };
    _cbLogAdd(R.name + " · " + (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY CARD · " + name + " EVOLVES INTO " + EVOLUTIONS[a.evolved].name, "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y + 0.5, text: "◆ " + (typeof energyLabel === "function" ? energyLabel(el) : el) + " ENERGY CARD", color: typeof circuitColour === "function" ? circuitColour(el) : "#7fd8ff", size: 13, life: 110, vy: -0.03 });
    if (typeof circuitTutorialRobotEvolved === "function") circuitTutorialRobotEvolved(R, a);   // (the Crystal says so: js/circuittutorial.js)
    if (typeof circuitTutorialRobotBeep === "function") circuitTutorialRobotBeep("evolve");   // (and its readout over it: BZZT)
    return a;
}
function circuitCardsEnd() { if (typeof circuitTutorialLessonEnd === "function") circuitTutorialLessonEnd(); const R = _ccRob(); if (!R) return; for (const a of _cb.foes || []) if (a) { a._cbModsOn = null; a._cbTeamShield = false; a._cbRoll = 0; a._cbRollN = 0; a._cbHitRound = 0; } _cb.rob = null; }

// ── ITS ENERGY: on a form, in the hand; paying as yours pays (HAND FIRST, THEN THE RIGHT EDGE, the owner, 2026-12-19, js/cardbattle.js _cbEnPlan: the needed element from the hand if there,
//    else the form's first of it; then the hand, another element's before the form's own; then the form's energy from its first. Before 2026-12-19: its energy first, then the hand) ──
function circuitEnergyOf(a) { const R = _ccRob(); const L = R && R.en.on.get(a); return L && !a.dead ? L.slice() : []; }
function _ccCan(a, n, el) { const R = _ccRob(); if (!R) return false; if (!(n > 0)) return true; const on = R.en.on.get(a) || [], all = on.concat(R.en.hand); return all.length >= n && (!el || all.indexOf(el) >= 0); }
function _ccPay(a, n, el) {   // n energy for a: the paid cards (to the used pile), or null (nothing taken)
    const R = _ccRob(); if (!R || !_ccCan(a, n, el)) return null; const paid = []; if (!(n > 0)) return paid;
    const on = R.en.on.get(a) || [], take = (L, i) => { paid.push(L.splice(i, 1)[0]); };
    if (el) { const i = R.en.hand.indexOf(el); if (i >= 0) take(R.en.hand, i); else take(on, on.indexOf(el)); }
    while (paid.length < n && R.en.hand.length) { const i = R.en.hand.findIndex(e => e !== a.element); take(R.en.hand, i >= 0 ? i : 0); }
    while (paid.length < n && on.length) take(on, 0);
    if (!on.length) R.en.on.delete(a); for (const e of paid) R.en.used.push(e); return paid;
}
function _ccBack(a, paid) { const R = _ccRob(); if (!R || !paid || !paid.length) return; let L = R.en.on.get(a); if (!L) { L = []; R.en.on.set(a, L); } for (const e of paid) { const i = R.en.used.lastIndexOf(e); if (i >= 0) R.en.used.splice(i, 1); L.push(e); } }
function _ccCost(a, id) { return typeof tacticCostFor === "function" ? tacticCostFor(id, a.role === "hybrid" ? "brawler" : a.role) : (CARD_CHANCE[id] && CARD_CHANCE[id].cost) || 0; }   // (THE CLASS-CARD RULE: free for its class, +1 for another)
function _ccOwn(id) { return typeof tacticNeedsOwn === "function" ? tacticNeedsOwn(id) : null; }

// energy given to one of its forms by a card or a zone (a robot's THERMAL VENT, ION ORB, its Manta Ray's basic hit: js/techsecond.js _tsGive): on that form, as yours is made (js/cardbattle.js _cbEnMake)
function circuitEnergyGive(a, el, n) { const R = _ccRob(); if (!R || !a || a.dead || !_ccMine(a) || !el) return 0; let L = R.en.on.get(a); if (!L) { L = []; R.en.on.set(a, L); } const k = Math.max(0, n | 0); for (let i = 0; i < k; i++) L.push(el); return k; }

// ── R4 · ITS FORMS' SECONDARIES AND ULTIMATES (2026-12-20; docs/FACILITY-CIRCUIT.md §4) ──
// A form plays its Secondary or its Ultimate as yours does: its cost in energy (js/cardbattle.js cardBattleCost: the costs' table, a Technician's own, RESONANCE's cut), paid as yours (_ccPay: its
// robot's hand first, then the form's own), its Secondary's recharge as yours (js/cardbattle.js _cb.cd, counted down as each round begins), cast from where it stands at its slot (circuitCardsSlot,
// js/cardbattle.js _cbFoeCast) through your followers' own code with the robots' side acting, its +10% a matching energy left on it (js/cardbattle.js cardBattleEnergyBoost), its element counted for its
// Instinct as yours is. Its robot picks it at the round's start, as it picks its cards (_ccPlan). THE AGENT'S, PROVISIONAL (CIRCUIT_CAST): its Ultimate when its shape takes in 2 of yours (all of
// yours, fewer standing), or, a shape with nobody in it by design (JELLY SHIELDS, PROXY SWARM, FORT, a decoy, a zone), when one of yours is within 3 hexes of it; else its Secondary when its shape
// takes in 2 of yours (a spread Secondary: 60% of a basic hit to each, so one alone is less than its basic hit) or 1 (one that is no spread: a Technician's, a GROUND form's), aimed where it takes in
// the most (its prey first on a tie). It casts nothing while its robot saves (CHANNELER off its surge; QUAKE's DUSTJAW short of SINKHOLE's cost). Never cast by a robot: TUNNEL and TUNNEL NETWORK
// (only your followers go through a tunnel: a gap), DUSTJAW's SINKHOLE by this path (QUAKE's own, above).
const CIRCUIT_CAST = { ultMin: 2, moveMin: 2, oneMin: 1, near: 3, never: { tunnel: 1 }, neverUlt: { dustjaw: 1, dustfeeler: 1 }, empty: { self: 1, copies: 1, fort: 1, decoy: 1, wall: 1, area: 1, spot: 1 } };
function _ccShape(a, kind, id, aim) { if (typeof sideAct !== "function" || typeof cardShapeFor !== "function") return null; try { return sideAct("red", () => cardShapeFor(a, kind, id, aim)); } catch (e) { return null; } }
function _ccTile(c) { const h = cardHex(c[0], c[1]); return { x: h[0], y: h[1], tile: true }; }
// its best aim for that attack from where it stands: { aim, n (yours in its shape), S }; null when it cannot be cast at all
function _ccAim(a, kind, id, prey, yours) {
    const def = typeof cardShapeDef === "function" ? cardShapeDef(a, kind, id) : null; if (!def) return null; const aimK = cardShapeAim(def);
    let list = aimK === "any" ? [null] : [prey].concat(yours.filter(t => t !== prey)).filter(Boolean);
    if (aimK === "tile") { const L = list.map(t => _cbSq(t)); if (CIRCUIT_CAST.empty[def.kind] && prey) { const q = _cbSq(prey); for (const c of cardHexDisc(q[0], q[1], 1.05, true)) L.push(c); const A = _cbSq(a); for (const c of cardHexDisc(A[0], A[1], 1.05, true)) L.push(c); } list = L.map(_ccTile); }   // (a zone or a wall: the hexes round its prey and round itself too, for one that must be free)
    let best = null;
    for (const aim of list) {
        if (kind === "move" && aimK !== "any" && !(typeof _cbCanHit === "function" && _cbCanHit(a, aim, kind, id))) continue;
        const S = _ccShape(a, kind, id, aim); if (!S || !S.ok) continue;
        const n = S.mask.filter(u => yours.indexOf(u) >= 0).length;
        if (!best || n > best.n) best = { aim, n, S, def };
    }
    return best;
}
// the cast it plans for form `a` this round, paid now: { kind, id, aim, cost } on its play (play.cast, play.castPaid), or null
function _ccCast(R, a, play, prey, yours, kind) {
    if (typeof cardBattleCost !== "function" || typeof _cbAllCards !== "function" || !yours.length) return null;
    if (kind === "ult" && CIRCUIT_CAST.neverUlt[a.evolved]) return null;
    const cards = _cbAllCards(a).filter(c => c.kind === kind && !(kind === "move" && (CIRCUIT_CAST.never[c.id] || (typeof _cbCdLeft === "function" && _cbCdLeft(a, c.id) > 0))));
    const near = yours.some(t => typeof _cbHexDist === "function" && _cbHexDist(a, t) <= CIRCUIT_CAST.near);
    let best = null;
    for (const c of cards) {
        const id = kind === "move" ? c.id : null, cost = cardBattleCost(a, kind, id); if (!_ccCan(a, cost, null)) continue;
        const B = _ccAim(a, kind, id, prey, yours); if (!B) continue;
        const empty = !!CIRCUIT_CAST.empty[B.def.kind] && !B.S.mask.length, need = kind === "ult" ? Math.min(CIRCUIT_CAST.ultMin, yours.length) : typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(a, id) ? Math.min(CIRCUIT_CAST.moveMin, yours.length) : CIRCUIT_CAST.oneMin;
        if (empty ? !near : B.n < need) continue;
        if (!best || B.n > best.n) best = { kind, id, aim: B.aim, cost, n: B.n };
    }
    if (!best) return null;
    const paid = _ccPay(a, best.cost, null); if (!paid) return null;
    play.cast = best; play.castPaid = paid; return best;
}
function _ccInstEl(a, el) { const R = _ccRob(); if (!R || !el || (typeof instinctOn === "function" && !instinctOn())) return; const n = (R.inst.el[el] || 0) + 1; R.inst.el[el] = n; if (n >= 2) circuitInstTick(1, a); }   // (an attack of its forms counts its element, as yours: js/cardbattle.js instinctAction)
// js/cardbattle.js _cbNextFoe, its cast went off (circuitCastOn) or could not (circuitCastOff: its energy back; its turn as usual, with the MODIFY cards it put on, its Mage's basic paid as ever)
function circuitCastOn(a, w) { const R = _ccRob(); if (!R || !w) return; R.played.push({ round: _cb.round, id: w.cast === "ult" ? "ultimate" : w.id, form: _cbLogName(a) }); _ccInstEl(a, a.element); }
function circuitCastOff(a, prey, glitch) {
    const R = _ccRob(), play = R && R.plays.get(a); if (!play) return null; _ccBack(a, play.castPaid); play.castPaid = [];
    const can = !glitch && prey && _cbCanHit(a, prey, "basic"); if (!can) { a._cbModsOn = null; return null; }
    if (a.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined") { const p = _ccPay(a, MAGE_BASIC_COST, null); if (!p) return "NO ENERGY"; }
    _ccInstEl(a, a.element); return null;
}

// ── ITS INSTINCT (as yours: js/cardbattle.js instinctTick; its levels taken at once, by its style) ──
function circuitInstTick(n, at) {
    const R = _ccRob(); if (!R || !(n > 0) || typeof instinctOn !== "function" || !instinctOn()) return; const I = R.inst; I.ticks += n;
    while (I.level < INSTINCT.top && I.ticks >= INSTINCT.perLevel - 1e-9) { I.ticks -= INSTINCT.perLevel; I.level++;   /* (2026-12-19: a level is one more card a round, off the top, as yours; no kind picked) */
        _cbLogAdd(R.name + " · INSTINCT " + I.level + " · DRAWS " + I.level + " A ROUND", "foe"); }
    if (I.level >= INSTINCT.top) I.ticks = 0;
    if (at && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: at.x, y: at.y, text: (n >= 1 ? "+" + n : "+½") + " INSTINCT", color: "#ff4a5a", size: 11, life: 50, vy: -0.04 });
}
// A BLOCKED ATTACK (js/cardbattle.js cardBattleBlockedAttack, the owner, 2026-12-20): a form's attack that one of yours blocks earns the robot no Instinct, as yours: its element's count and its
// MODIFY cards' counts for the round taken back, a level lost if it must be
function circuitBlockedTake(a, ids) {
    const R = _ccRob(); if (!R || !a || typeof instinctOn !== "function" || !instinctOn()) return; const I = R.inst, P = INSTINCT.perLevel, S = INSTINCT.start;
    const els = [a.element].concat((ids || []).map(id => { const C = CARD_CHANCE[id]; return C ? C.el || INSTINCT.archetype[C.role] || null : null; }));
    let n = 0; for (const el of els) { if (!el) continue; const k = I.el[el] || 0; if (k <= 0) continue; if (k >= 2) n++; I.el[el] = k - 1; }
    if (n > 0) { const t = Math.max(0, (I.level - S) * P + I.ticks - n); I.level = Math.floor(t / P + 1e-9) + S; I.ticks = Math.max(0, t - (I.level - S) * P); }
}
function _ccInstCard(a, id) { const R = _ccRob(), C = CARD_CHANCE[id]; if (!R || !C) return; const el = C.el || INSTINCT.archetype[C.role] || null; if (!el) return; const n = (R.inst.el[el] || 0) + 1; R.inst.el[el] = n; if (n >= 2) circuitInstTick(1, a); }

// ── THE ROUND BEGINS: its draw, then its plan (js/cardbattle.js _cbFoePlan: each form's prey and block roll are made first) ──
function _ccDraw() {
    const R = _ccRob(); R.round = _cb.round; R.inst.el = {}; R.shield = false; for (const a of _cb.foes) if (a) a._cbTeamShield = false;   // (HOLD THE LINE's shield lasts till its next round, as yours)
    if (R.opened) { const n = _cbDullFlush(R); if (n) _cbLogAdd(R.name + " · " + n + (n === 1 ? " CARD" : " CARDS") + " DISCARDED AND REPLACED", "foe"); }   // (THE DISCARD: what it dulled last round, replaced first)
    if (!R.tc.pool.length && !R.en.pool.length && (R.tc.used.length || R.en.used.length)) { _cbPileShuffle(R, R.en.pool.concat(R.en.used), R.tc.pool.concat(R.tc.used)); R.en.used = []; R.tc.used = []; _cbLogAdd(R.name + " · SHUFFLE", "foe"); }   // (SHUFFLE, as yours: only once its deck is empty, both kinds, the owner, 2026-12-20, "Only when the deck is empty"; it was: with no tactic card in its hand)
    if (!R.opened) { R.opened = true; _cbPileOpen(R); return; }   // (its opening hand: six, 2 energy and 2 other cards sure)
    _cbPileDraw(R, Math.max(1, R.inst.level));   // (its round's draw: its Instinct level, off the top)
}
function _ccHunt(yours) {   // HUNTER's prey: a slowed one of yours, else the one with least health (a tie: the nearer to its forms)
    const slowed = yours.filter(t => t.slowed > 0 && !(t.slowFactor >= 1)); const L = slowed.length ? slowed : yours;
    return L.slice().sort((p, q) => (p.health - q.health) || (p.maxHealth - q.maxHealth))[0] || null;
}
function _ccQuake(a, yours) {   // QUAKE's prey for its form a: one of yours not slowed (one it can strike this round first, else the nearest), else null (the plan's own)
    const L = yours.filter(t => !(t.slowed > 0 && !(t.slowFactor >= 1)) && (typeof _cbFoePreyOk !== "function" || _cbFoePreyOk(a, t))); if (!L.length) return null;
    const near = t => typeof _cbHexDist === "function" ? _cbHexDist(a, t) : Math.hypot(t.x - a.x, t.y - a.y), can = L.filter(t => typeof _cbCanHit === "function" && _cbCanHit(a, t, "basic"));
    return (can.length ? can : L).slice().sort((p, q) => (near(p) - near(q)) || (p.health - q.health))[0] || null;
}
// THE ARENA'S STYLES' PREY (2026-12-18): one of yours a form `a` may go for (js/cardbattle.js _cbFoePreyOk), by its style; null: the plan's own
function _ccOk(a, yours) { return yours.filter(t => typeof _cbFoePreyOk !== "function" || _cbFoePreyOk(a, t)); }
function _ccNear(a, L) { const near = t => typeof _cbHexDist === "function" ? _cbHexDist(a, t) : Math.hypot(t.x - a.x, t.y - a.y), can = L.filter(t => typeof _cbCanHit === "function" && _cbCanHit(a, t, "basic")); return (can.length ? can : L).slice().sort((p, q) => (near(p) - near(q)) || (p.health - q.health))[0] || null; }
function _ccPoisoned(t) { return !!t && (t.toxicWeakened > 0 || t.poisoned > 0); }
function _ccHas(t, st) { return st === "poison" ? _ccPoisoned(t) : st === "shred" ? t.defenseShredded > 0 : st === "glitch" ? t.glitched > 0 : st === "slow" ? t.slowed > 0 : st === "burn" ? t.burning > 0 : st === "blind" ? t.blinded > 0 : st === "soak" ? t.soaked > 0 : false; }
function _ccAvenge(a, yours) { const t = a._cbHitBy; return t && _ccOk(a, yours).indexOf(t) >= 0 ? t : null; }   // BULWARK: the one that struck it last
function _ccSpread(a, yours) { const L = _ccOk(a, yours).filter(t => !(typeof _cbHasStatus === "function" && _cbHasStatus(t))); return L.length ? _ccNear(a, L) : null; }   // BLIGHT: one with no harmful status
function _ccStrong(a, yours) { const L = _ccOk(a, yours), fresh = L.filter(t => !(t.stunned > 0)); return (fresh.length ? fresh : L).slice().sort((p, q) => ((q.level || 1) - (p.level || 1)) || (q.maxHealth - p.maxHealth))[0] || null; }   // CHANNELER: the strongest not stunned
function _ccStray(a, yours) {   // TRICKSTER: the one farthest from its nearest ally (alone: the plan's own)
    const L = _ccOk(a, yours); if (yours.length < 2 || !L.length) return null; const gap = t => Math.min(...yours.filter(u => u !== t).map(u => typeof _cbHexDist === "function" ? _cbHexDist(t, u) : Math.hypot(t.x - u.x, t.y - u.y)));
    return L.slice().sort((p, q) => (gap(q) - gap(p)) || (p.health - q.health))[0] || null;
}
const _CC_PREY = { avenge: _ccAvenge, spread: _ccSpread, strong: _ccStrong, stray: _ccStray };
function _ccWithin(a, n) { return _ccYours().filter(t => typeof _cbHexDist === "function" && _cbHexDist(a, t) <= n); }
function _ccSinker(a) { return !!a && typeof GROUND_MOVES !== "undefined" && GROUND_MOVES.ult[a.evolved] === "sinkhole" && typeof groundFoeSinkhole === "function"; }   // (a form whose Ultimate is SINKHOLE: DUSTJAW)
function _ccUltCost(a) { return typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : Infinity; }
function _ccUse(id) { const R = _ccRob(), i = R.tc.hand.indexOf(id); if (i < 0) return false; R.tc.hand.splice(i, 1); R.tc.used.push(id); if (typeof _cbMarketUse === "function" && typeof marketTacticKey === "function") { try { _cbMarketUse(marketTacticKey(id), 1); } catch (e) {} } return true; }
function _ccTell(a, id, what) { const R = _ccRob(), C = CARD_CHANCE[id]; R.played.push({ round: _cb.round, id, form: a ? _cbLogName(a) : null }); _cbLogAdd(R.name + " · " + C.name + (a ? " · " + _cbLogName(a) : "") + (what ? " · " + what : ""), "foe"); if (typeof cardBattleTacticPop === "function" && a) cardBattleTacticPop(a, id, true); }
function circuitCardsPlan() { _ccPlan(); _ccDull(); }
function _ccPayable(id, forms) {   // could any of its standing forms pay for this tactic card now? (THE DISCARD, its: the owner, 2026-12-19; who may play it is not asked)
    const R = _ccRob(), C = CARD_CHANCE[id]; if (!R || !C) return true;
    if (C.team) { const n = typeof tacticCost === "function" ? tacticCost(id) : C.cost || 0; return R.en.hand.length >= n && (!C.teamEl || R.en.hand.indexOf(C.teamEl) >= 0); }   // (a TEAM card: paid from its hand alone)
    return forms.some(a => _ccCan(a, _ccCost(a, id), _ccOwn(id)));
}
function _ccPrice(id, forms) {   // the least any of its forms would pay for it (the class-card rule), its team cost for a TEAM card
    const C = CARD_CHANCE[id]; if (C && C.team) return typeof tacticCost === "function" ? tacticCost(id) : C.cost || 0;
    let n = Infinity; for (const a of forms) n = Math.min(n, _ccCost(a, id)); return n;
}
function _ccDull() {   // its plan made: at most one tactic card it cannot pay for now, the dearest (the first on a tie), dulled to go at its next round (_ccDraw)
    const R = _ccRob(); if (!R || !circuitCardsOn()) return 0;
    { const S = typeof circuitTutorialRobotScript === "function" ? circuitTutorialRobotScript(R) : null; if (S && S.calm) return 0; }   // (battle 1's Carrier, calm while the Crystal teaches: it touches no card)
    const forms = _ccForms(); if (!forms.length) return 0; let pick = null, best = -1;
    for (const id of R.tc.hand) if (!_ccPayable(id, forms)) { const n = _ccPrice(id, forms); if (n > best) { best = n; pick = id; } }
    if (pick === null) return 0;
    R.tc.hand.splice(R.tc.hand.indexOf(pick), 1); R.tc.dull.push(pick);
    _cbLogAdd(R.name + " · DISCARDS " + CARD_CHANCE[pick].name + " · IT CANNOT PAY FOR IT", "foe");
    return 1;
}
function _ccPlan() {
    const R = _ccRob(); if (!circuitCardsOn()) return; _ccDraw(); R.plays = new Map();
    _ccEvolve(R);   // (an egg it evolves this round: before it plans, so its new form plans as itself)
    const forms = _ccForms().filter(a => !(a._cbRest > 0 && a._cbRest === _cb.round)), yours = _ccYours(); if (!forms.length) return;   // (OVERCHARGE reworked, 2026-12-19: a form that struck with it last round gets no order this round, js/cardbattle.js _cbResting)
    // whom it goes for (its style), and whether its forms block
    const hunt = R.P.prey === "hunt" ? _ccHunt(yours.filter(t => typeof _cbFoePreyOk !== "function" || _cbFoePreyOk(forms[0], t))) : null;
    for (const a of forms) { const P = _cb.foePlan && _cb.foePlan.get(a); if (!P) continue; if (hunt) P.prey = hunt; else if (R.P.prey === "quake") { const q = _ccQuake(a, yours); if (q) P.prey = q; } else if (_CC_PREY[R.P.prey]) { const q = _CC_PREY[R.P.prey](a, yours); if (q) P.prey = q; } if (!R.P.blocks) P.u = 1; }   // (P.u 1: no block roll can come up)
    if (R.P.hurtBlocks && forms.length > 1) { const hurt = forms.filter(a => a.maxHealth > 0 && a.health < a.maxHealth * R.P.hurtBlocks).sort((p, q) => p.health / p.maxHealth - q.health / q.maxHealth)[0];   // (BULWARK: its most hurt form blocks, the others strike)
        if (hurt) for (const a of forms) { const P = _cb.foePlan && _cb.foePlan.get(a); if (P) P.u = a === hurt ? -1 : 1; } }
    { const S = typeof circuitTutorialRobotScript === "function" ? circuitTutorialRobotScript(R) : null; if (S && S.calm) return; }   // (THE CIRCUIT'S TUTORIAL'S SCRIPT: battle 1's Carrier plays no card while the Crystal teaches; its egg's plain hit, VANGUARD's: js/circuittutorial.js)
    // a TEAM card: the robot plays it itself, paid from its hand alone (HOLD THE LINE: every form shielded till its next round)
    for (const id of R.tc.hand.slice()) { const C = CARD_CHANCE[id]; if (!C || !C.team) continue; const n = typeof tacticCost === "function" ? tacticCost(id) : C.cost || 0; if (R.en.hand.length < n || (C.teamEl && R.en.hand.indexOf(C.teamEl) < 0)) continue;
        if (C.teamShield) { const L = forms.filter(a => !a._cbTeamShield); if (!L.length) continue; _ccUse(id); for (let k = 0; k < n; k++) { const i = C.teamEl && k === 0 ? R.en.hand.indexOf(C.teamEl) : 0; R.en.used.push(R.en.hand.splice(i, 1)[0]); } for (const a of L) a._cbTeamShield = true; R.shield = true; _ccTell(null, id, L.length + (L.length === 1 ? " FORM" : " FORMS") + " SHIELDED"); for (const a of L) if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: C.name, color: "#ff4a5a", size: 13, life: 60, vy: -0.04 }); }
    }
    // each form: its attack (with MODIFY cards on it) or an ACTION card; a Mage keeps 1 energy back for its basic hit
    const order = forms.slice().sort((p, q) => (typeof cardBattleSpeedOf === "function" ? cardBattleSpeedOf(q) - cardBattleSpeedOf(p) : 0));
    for (const a of order) {
        const P = _cb.foePlan && _cb.foePlan.get(a), prey = P && P.prey; const play = { mods: [], act: null, paid: [] }; R.plays.set(a, play);
        // QUAKE's SINKHOLE: its DUSTJAW holding its Ultimate's cost in energy, with 2 or more of yours in reach to sink: its turn this round (paid now, as yours; no block)
        if (R.P.sink && _ccSinker(a) && P && (R.en.on.get(a) || []).length >= _ccUltCost(a) && groundFoeSinkAim(a, 2)) { const paid = _ccPay(a, _ccUltCost(a), null); if (paid) { play.ult = true; play.paid = paid; P.u = 1; continue; } }
        if (!prey || (P.u < (typeof _cbFoeBlockP === "function" ? _cbFoeBlockP(a) : 0) && R.P.blocks)) continue;   // (its turn will be its block: nothing on it this round)
        const reach = typeof _cbCanHit === "function" && _cbCanHit(a, prey, "basic"), keep = a.role === "sniper" ? (typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 1) : 0;
        const afford = id => { const n = _ccCost(a, id), el = _ccOwn(id); return _ccCan(a, n + (reach && !play.cast ? keep : 0), el) ? n : -1; };   // (a cast is its turn: no basic hit's energy kept for it)
        // R4: ITS ULTIMATE first, when it is worth casting (_ccCast); none while its robot saves (CHANNELER off its surge, QUAKE's DUSTJAW short of SINKHOLE)
        const saves = (R.P.surge && _cb.round % R.P.surge !== 0) || (R.P.sink && _ccSinker(a) && (R.en.on.get(a) || []).length < _ccUltCost(a));
        if (!saves) _ccCast(R, a, play, prey, yours, "ult");
        if (!play.cast) {
        // ACTION cards: MARK on its prey in reach when another form of its side can also strike that one this round (HUNTER: one marks, the other strikes); ON A ROLL when it cannot strike this round
        if (R.P.mark && reach && R.tc.hand.indexOf("mark") >= 0 && !(prey.defenseShredded > 0) && forms.some(b => b !== a && _cbCanHit(b, prey, "basic")) && afford("mark") >= 0) { const paid = _ccPay(a, _ccCost(a, "mark"), _ccOwn("mark")); if (paid) { _ccUse("mark"); play.act = "mark"; play.paid = paid; continue; } }
        if (R.P.roll && !reach && !(a._cbRoll > 0) && R.tc.hand.indexOf("on_a_roll") >= 0 && afford("on_a_roll") >= 0) { const paid = _ccPay(a, _ccCost(a, "on_a_roll"), _ccOwn("on_a_roll")); if (paid) { _ccUse("on_a_roll"); play.act = "on_a_roll"; play.paid = paid; continue; } }
        if (R.P.surge && _cb.round % R.P.surge !== 0) continue;   // (CHANNELER: it saves up; every card on each third round, its surge)
        // THE ARENA'S STYLES' ACTION CARDS (2026-12-18), each its form's turn as MARK is: CONTAGION on a poisoned one of yours with another, not poisoned, beside it; NOXIOUS CLOUD (or any card of its shape) with two
        // of yours in its hexes (one, when one is all you have standing) and one of them without its status; VOID PULL on its prey out of its reach, within the card's range
        if (R.P.area || R.P.pull) { let done = false;
            for (const id of R.tc.hand.slice()) { const C = CARD_CHANCE[id]; if (!C || C.attack || C.team || (C.elOnly && C.elOnly !== a.element) || afford(id) < 0) continue; let tgt = null;
                if (R.P.area && C.contagion) { tgt = yours.find(t => _ccPoisoned(t) && yours.some(u => u !== t && !_ccPoisoned(u) && _cbHexDist(u, t) <= 1)) || null; if (!tgt) continue; }
                else if (R.P.area && (C.cloud || C.field)) { const L = _ccWithin(a, C.cloud || C.field), st = C.status || "poison"; if (L.length < Math.min(2, yours.length) || !L.some(t => !_ccHas(t, st))) continue; }
                else if (R.P.pull && C.pull && C.target) { if (reach || !(_cbHexDist(a, prey) <= C.range)) continue; tgt = prey; }
                else continue;
                const paid = _ccPay(a, _ccCost(a, id), _ccOwn(id)); if (!paid) continue; _ccUse(id); play.act = id; play.tgt = tgt; play.paid = paid; done = true; break; }
            if (done) continue; }
        if (!saves) _ccCast(R, a, play, prey, yours, "move");   // (R4: ITS SECONDARY, when it is worth casting)
        if (!play.cast && !reach) continue;   // (it walks this turn: a MODIFY card would be wasted, as yours is refused)
        if (!play.cast && R.P.sink && _ccSinker(a) && (R.en.on.get(a) || []).length < _ccUltCost(a)) continue;   // (QUAKE: DUSTJAW saves its energy for SINKHOLE)
        }
        // MODIFY cards on its attack (its basic hit, or the Secondary or Ultimate it casts: every blow of it, as yours): every one it can pay for whose enemy it pays off on (a condition met now), the strongest first
        if (play.cast && !(play.cast.n > 0)) continue;   // (a cast that strikes none of yours as it goes off, a shield, copies, a wall: no MODIFY card wasted on it)
        const mt = play.cast && play.cast.aim && !play.cast.aim.tile ? play.cast.aim : prey;   // (the one its cast is aimed at)
        const first = R.P.slowFirst && !(mt.slowed > 0) ? "pierce" : null;   // (QUAKE: PIERCE first on one not slowed)
        const cands = R.tc.hand.filter(id => { const C = CARD_CHANCE[id]; return C && C.attack && !play.mods.some(m => m.id === id) && _ccModOk(a, mt, C) && !(R.P.fresh && C.status && _ccHas(mt, C.status)); }).sort((p, q) => ((q === first) - (p === first)) || (CARD_CHANCE[q].mult || 1) - (CARD_CHANCE[p].mult || 1));
        for (const id of cands) { if (afford(id) < 0) continue; const paid = _ccPay(a, _ccCost(a, id), _ccOwn(id)); if (!paid) continue; _ccUse(id); play.mods.push({ id, C: CARD_CHANCE[id] }); play.paid = play.paid.concat(paid); }
    }
}
function _ccModOk(a, t, C) {   // a MODIFY card worth putting on a's hit at t now (its condition met; RAW POWER not where a status card is on it)
    if (C.cond && typeof _CB_COND !== "undefined" && _CB_COND[C.cond] && C.cond !== "slash" && !_CB_COND[C.cond](a, t, null)) return false;
    if (C.cond === "slash" && typeof dmgFormType === "function" && dmgFormType(a, "main") !== "slashing") return false;
    if (C.breaks && !t._cbBlock && !(t.className === "tank")) return false;   // (GUARD BREAK: only on one that blocks, or one that may: the agent's)
    if (C.sure && typeof primaryStatusOf === "function" && !primaryStatusOf(a)) return false;   // (ELEMENTAL SURGE: never on a form with no status of its own, as yours is refused: the owner, 2026-12-19)
    return true;
}
// ── AT ITS SLOT (js/cardbattle.js _cbNextFoe, its prey chosen and not held): an ACTION card is its turn (a word, the turn lost to it); else its MODIFY cards go on the hit it is about to make ──
function circuitCardsSlot(a, prey, glitch) {
    const R = _ccRob(); if (!circuitCardsOn() || !_ccMine(a)) return null; const play = R.plays.get(a); if (!play) return null;
    if (play.ult) { play.ult = false; if (!glitch && groundFoeSinkhole(a, 1)) { R.played.push({ round: _cb.round, id: "sinkhole", form: _cbLogName(a) }); return "SINKHOLE"; } _ccBack(a, play.paid); play.paid = []; }   // (QUAKE's SINKHOLE: its turn; none of yours in reach now, its energy back and its hit as usual)
    if (play.cast) { const c = play.cast; play.cast = null;   // (R4: its Secondary or Ultimate, cast by the battle: js/cardbattle.js _cbFoeCast; GLITCHED, no special, as yours: its energy back)
        if (glitch) { _ccBack(a, play.castPaid); play.castPaid = []; } else { _ccModsOn(a, play); return { cast: c.kind, id: c.id, aim: c.aim }; } }
    if (play.act) { const id = play.act, C = CARD_CHANCE[id]; play.act = null; let what = "";   /* (play.tgt: the one of yours an arena style's card was aimed at) */
        if (id === "mark" && prey && _cbCanHit(a, prey, "basic")) { _cbTcStatus(prey, C.status, C.turns, a); what = _cbLogName(prey) + " SHREDDED"; }
        else if (C.contagion) { const t = play.tgt; let n = 0; if (t && !t.dead && t.health > 0) for (const u of _ccYours()) if (u !== t && _cbHexDist(u, t) <= 1) { _cbTcStatus(u, "poison", C.turns, a); n++; } what = n + " OF YOURS POISONED"; }
        else if (C.cloud || C.field) { const st = C.status || "poison"; let n = 0; for (const u of _ccWithin(a, C.cloud || C.field)) { _cbTcStatus(u, st, C.turns, a); n++; } what = n + " OF YOURS " + (st === "glitch" ? "GLITCHED" : "POISONED"); }
        else if (C.pull && C.target) { const t = play.tgt; if (t && !t.dead && t.health > 0 && _cbHexDist(a, t) <= C.range) { if (C.status) _cbTcStatus(t, C.status, C.turns, a); const q = _cbSq(a); cardBattlePull(t, q[0], q[1], C.pull); what = _cbLogName(t) + " PULLED " + C.pull + " HEXES"; } }
        else if (C.roll) { a._cbRoll = C.roll; a._cbRollN = a._cbRollN || 0; what = "EACH KNOCKOUT: ITS ATTACKS +" + Math.round(C.roll * 100) + "%"; }
        _ccTell(a, id, what); _ccInstCard(a, id); return C.name; }
    const can = !glitch && prey && _cbCanHit(a, prey, "basic"); if (!can) { a._cbModsOn = null; return null; }   // (it walks: its cards are gone with the round, as yours)
    if (a.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined") { const p = _ccPay(a, MAGE_BASIC_COST, null); if (!p) return "NO ENERGY"; }   // (A MAGE'S PRIMARY ATTACK COSTS ENERGY, its as yours)
    _ccModsOn(a, play); _ccInstEl(a, a.element);   // (its basic hit counts its element for its Instinct, as yours: R4)
    return null;
}
function _ccModsOn(a, play) {   // its MODIFY cards on the attack it makes now
    if (!play.mods.length) return; for (const m of play.mods) if (m.C.rest && typeof _cbRestSet === "function") _cbRestSet(a, m.C);   /* (OVERCHARGE: it rests next round, as yours) */
    a._cbModsOn = play.mods.map(m => m.C); for (const m of play.mods) { _ccTell(a, m.id, "ON ITS HIT"); _ccInstCard(a, m.id); } play.mods = []; if (typeof cardBattleSpark === "function") cardBattleSpark(a);   // (A MODIFY CARD'S SPARK on its form's hex as its cards go on: js/cardbattle.js, as yours)
}
function circuitCardsSlotEnd() { if (!_ccRob()) return; for (const a of _cb.foes) if (a && a._cbModsOn) a._cbModsOn = null; }
// ── THE ROUND ENDS: its hand discarded, the energy left in it to the form holding least; another element's energy lapses ──
function circuitCardsRoundEnd() {
    const R = _ccRob(); if (!R) return; circuitCardsSlotEnd();
    /* (ONE DECK: the cards that are not energy stay in its hand, as in yours; what it dulled waits for its next round, _ccDull) */
    for (const el of R.en.hand.slice()) { const S = R.P.sink ? _ccForms().find(a => _ccSinker(a) && a.element === el && (R.en.on.get(a) || []).length < _ccUltCost(a)) : null;   // (QUAKE: to its DUSTJAW till it holds its SINKHOLE's cost)
        const L = S || _ccForms().sort((p, q) => ((R.en.on.get(p) || []).length - (R.en.on.get(q) || []).length))[0]; if (!L) break; R.en.hand.splice(R.en.hand.indexOf(el), 1); let on = R.en.on.get(L); if (!on) { on = []; R.en.on.set(L, on); } on.push(el); }
    for (const el of R.en.hand) R.en.used.push(el); R.en.hand = [];
    for (const [a, L] of R.en.on) { if (!a || a.dead || !(a.health > 0)) { for (const el of L) R.en.used.push(el); R.en.on.delete(a); continue; } const keep = L.filter(el => el === a.element); for (const el of L) if (el !== a.element) R.en.used.push(el); if (keep.length) R.en.on.set(a, keep); else R.en.on.delete(a); }
}
// ── WHAT ITS CARDS DO ON THE BLOWS (asked by js/cardbattle.js): a blow of one of its forms on one of yours, or one of yours on one of its forms ──
function circuitHits(s, t) { return !!_ccRob() && _ccMine(s) && !!_cb.squad && _cb.squad.indexOf(t) >= 0; }   // (a robot form's blow on one of yours: its MODIFY cards act on it)
function circuitStruck(s, t) { return !!_ccRob() && _ccMine(t) && !!_cb.squad && _cb.squad.indexOf(s) >= 0; }   // (one of yours struck one of its forms: BACKLASH, its block's Instinct, HOLD THE LINE)
