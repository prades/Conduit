// THE DECK, STEP 4 OF THE INSTINCT BATTLES (build 2026-11-17fv; docs/INSTINCT-BATTLES.md §2.1, §2.5a, §2.6, §9 step 4; the owner, 2026-12-04: "Step 4"; the owner's rules of 2026-12-01 to 04:
// "builds decks over time", "can have several", a deck of ENERGY CARDS and TACTIC CARDS, the hand drawn from the deck brought to the battle, the opening hand one energy card and one tactic card,
// the SHUFFLE card the only way the used cards come back). THE RUN'S: its decks and the tactic cards it owns are saved with the run (js/facilitysave.js) and begin again at NEW GAME, as the energy
// stock does (deck-building across runs is not established: §4). THE AGENT'S, PROVISIONAL, for the owner to tune: the sizes (8 to 30 cards, 5 decks), the tactic cards a run owns from the start
// (TACTIC_START: one of each of the eleven chance cards (twelve until REDRAW was cut, 2026-12-06; BLOCK ×3 as well until each follower had its own, 2026-12-11), until the packs of step 5 bring more), the first deck built for a run that has none (every tactic card owned, then energy
// from the stock up to half the deck, the elements most held first), and the costs (TACTIC_COSTS: §2.6's table; a cost of 3 asks one card of the card's own element, §2.6).
// STEP 5 (build 2026-11-17fw; §2.6b, §2.1 rule 4): the seventeen new cards (js/cardbattle.js CARD_CHANCE, `tc: 5`) carry their own cost, element and own-element ask (`cost`, `el`, `own`); every tactic
// card has a RARITY by its cost (tacticRarity: 0 and 1 UNREFINED, 2 REFINED, 3 PRECISION; the two second-action cards PROTOTYPE) and comes in THE PACKS with the equip cards (js/cards.js equipPackRoll:
// Pack 1 up to Precision, Series 2 up to Prototype), one more owned each time one is dealt (tacticAdd). A dealt tactic card is a card to look at (tacticCardOf: the sheet's slab).
//   A DECK          { name, cards: { "energy:fire": 2, "tactic:heavy_blow": 1, ... } }: counts of card keys. A deck may name more than the run owns (energy spent, a card gone): a battle takes only
//                   what is owned (deckBattleCards), and the builder says so.
//   TACTIC CARDS    the chance cards (js/cardbattle.js CARD_CHANCE), as cards a run OWNS (BLOCK was one till 2026-12-11) (tacticStock, by id); SHUFFLE is nobody's: it comes by itself (js/cardbattle.js).
//   THE SCREEN      the DECKS menu of the CARDS screen (js/cardsui.js _cdDecksBox): the decks, the one in use, a builder with + and − for each card owned.
const DECKS = { most: 5, size: 30, least: 8 };   // decks a run may hold; the cards a deck may hold; the fewest a battle needs to be dealt from it (fewer: the builder says so; the battle still deals what there is)
const TACTIC_START = { heavy_blow: 1, guard_break: 1, quick_step: 1, tag_team: 1, elem_surge: 1, focus: 1, overcharge: 1, perfect_block: 1, counter: 1, cover: 1, rally: 1, res_warp_field: 1 };   // (RESONANCE, the owner, 2026-12-07: "Starter deck + packs": one in the starting deck, WARP FIELD the agent's pick, provisional, as it helps any squad: js/cardbattle.js RESONANCE)
// THE THREE STARTER DECKS (the owner, 2026-12-19, docs/TACTIC-VETTING.md "The three starter decks", "The draw rule, the five reworks and the decks' energy": "Pick 1 of 3 starters"; "A way of
// playing": "Rush / Guard / Control" (renamed SPARK / SHELL / SHIFT, 2026-12-20); "After the tutorial's eggs"; "4 cards × 3 copies"; "One that fits each deck"; "12 energy (about half)", "Mostly neutral + the deck's own"; a save that has
// the old starter "Nothing changes for them"). THE TWO NOT PICKED (the owner, 2026-12-19: "Free with RP advancement", "1100 and 1200"; till RP is built "Not at all yet"): no shop sells them (the
// ◆300 sale of 2026-12-19 removed); the first will be given free at RP 1100, the second at RP 1200 (DESIGNED, NOT BUILT: RP is not built; starterGive(id, true) is the way in); a save that bought one keeps it. Each is 25 cards: four tactic cards ×3, its RESONANCE card, and 12 energy: 6 NEUTRAL and 6 of its RESONANCE
// card's element (the owner, 2026-12-20: "6 neutral + 6 own"; it was the agent's 9 and 3; a pick from now on: a save keeps the cards it has). A new game owns NO tactic card until one is picked (the Circuit's tutorial offers the three once its eggs are given, js/circuittutorial.js beat
// "deck"; where no pick will come, a game begun with &tutorial=skip or off the hexagon floor, SPARK is given at the first need: THE AGENT'S, PROVISIONAL). Picked or given, a starter's cards are
// added to what you own (its 3 element energy cards too; its NEUTRAL ones are the ten every game has: no shop sells one) and its deck is built, named after it. THE OLD STARTER (TACTIC_START,
// below: one each of twelve cards) is what a game saved before this has, kept as it was (`deckStarter` "old": no pick offered); TACTIC_START also still names the class cards (tacticClassCard).
// THEIR NAMES AND WORDS (the owner, 2026-12-20: "SPARK / SHELL / SHIFT", were RUSH, GUARD and CONTROL; the pick box's script "Use as drafted"): each row of the pick box NAME · STYLE ·
// DIFFICULTY, then its line, then its four cards. A save that names the old ids (rush, guard, control) reads them as the new (STARTER_RENAMED, deckSaveApply), and a deck it built under
// the old name (RUSH, GUARD, CONTROL) takes the new one.
const STARTERS = {
    spark: { name: "SPARK", style: "ATTACK", level: "EASY", line: "Hit first and hit hard. Push enemies back, break their blocks, and let one follower act twice.", cards: ["heavy_blow", "guard_break", "quick_step", "tag_team"], res: "res_warp_field", el: "flux", col: "#ff7a3a" },
    shell: { name: "SHELL", style: "DEFENSE", level: "EASY", line: "Let them come to you. Block the hit, then strike back harder.", cards: ["perfect_block", "counter", "brace", "backlash"], res: "res_frosted_ground", el: "ice", col: "#7fd8ff" },
    shift: { name: "SHIFT", style: "CONTROL", level: "TRICKY", line: "Move the fight. Pull, swap and shove enemies out of place, then hit them where they stand.", cards: ["undertow", "swap", "void_pull", "quake"], res: "res_riptide_current", el: "water", col: "#5fb4ff" },
};
const STARTER_RENAMED = { rush: "spark", guard: "shell", control: "shift" };   // (the ids a save from 2026-12-19 to 2026-12-20 wrote: read as the new)
const STARTER_OLD_NAME = { spark: "RUSH", shell: "GUARD", shift: "CONTROL" };   // (a deck it built under the old name, renamed)
// FREE CARDS THAT GET THE BALL ROLLING, IN EVERY STARTER DECK (the owner, 2026-12-29: "there needs to be a lot more cards that are cheap to play that get the ball rolling"; by question box: what
// they should do, "Give energy early, Build Instinct faster, Cheap attack and move boosts"; where from, "Existing cards, in more hands" (passed over: new cards; both); how cheap, "Free only";
// where they go, "Into every starter deck" (passed over: a bigger gift before battle 2; both); players who already have a starter, "Gift them, and add to the deck if it has room").
// `free`: the cards every starter deck now holds beside its own, each costing nothing: SPARE CHANGE (1 energy on a follower, uses no turn: HARVEST), POKE (+10% on an attack: ATTACK), JAB (two
// orders in a round). Which three, and how many of each, are the agent's, PROVISIONAL.
// THREE IN THE DECK, TWO PLACES LEFT (the owner, the same day, once the five had filled a starter deck to its 30 and INSERT NOW, js/newcards.js, which needs a place free in the deck, was never
// offered to a new player: "Three in the deck, two places left"; passed over: all five and a deck's most raised to 35; all five and the deck full): `freeIn`, one of each in the deck, 28 cards;
// `free`, what you own: the second SPARE CHANGE and POKE are yours, outside the deck.
const STARTER = { copies: 3, neutral: 6, own: 6, byDefault: "spark", rp: [1100, 1200], free: { spare_change: 2, poke: 2, jab: 1 }, freeIn: { spare_change: 1, poke: 1, jab: 1 } };   // (each tactic card's copies; its NEUTRAL and its own element's energy; the one given where no pick comes; the RP the two not picked will come free at, DESIGNED, NOT BUILT)
let deckStarter = null;     // the run's: the starter picked ("spark", "shell", "shift"), "old" (a game with the old starter), or null (none yet: the pick is owed)
let deckFreeHad = false, deckFreeGift = null;   // the run's: the free five had (with a starter, or gifted on loading); what a gift on loading gave, to be said (deckFreeSay)
let deckStartersHad = [];   // the run's: every starter picked, given or bought (a save from before 2026-12-19's sale was removed)
function starterIds() { return Object.keys(STARTERS); }
function starterDef(id) { return Object.prototype.hasOwnProperty.call(STARTERS, id) ? STARTERS[id] : null; }
function starterId(id) { return Object.prototype.hasOwnProperty.call(STARTER_RENAMED, id) ? STARTER_RENAMED[id] : id; }   // (an id a save wrote, the old ones read as the new)
function starterHead(id) { const S = starterDef(id); return S ? S.name + " \u00b7 " + S.style + " \u00b7 " + S.level : ""; }   // (the pick box's row: NAME · STYLE · DIFFICULTY)
function starterPicked() { return deckStarter; }
function starterPending() { return deckStarter === null; }
function starterHas(id) { return deckStartersHad.indexOf(id) >= 0; }
function starterCards(id) {   // its 28 cards as deck keys -> how many (25, and one each of the three free cards: STARTER.freeIn)
    const S = starterDef(id), out = {}; if (!S) return out;
    for (const c of S.cards) out[deckKeyTactic(c)] = STARTER.copies; out[deckKeyTactic(S.res)] = 1; for (const c in STARTER.freeIn) out[deckKeyTactic(c)] = (out[deckKeyTactic(c)] | 0) + STARTER.freeIn[c]; out[deckKeyEnergy("none")] = STARTER.neutral; out[deckKeyEnergy(S.el)] = STARTER.own; return out;
}
function starterCardNames(id) { const S = starterDef(id); return S ? S.cards.map(c => tacticDef(c) ? tacticDef(c).name : c.toUpperCase()) : []; }
function starterWords(id) { const S = starterDef(id); if (!S) return ""; const r = tacticDef(S.res), lab = typeof energyLabel === "function" ? energyLabel(S.el) : S.el.toUpperCase(); return starterCardNames(id).join(" \u00b7 ") + " \u00b7 " + (r ? r.name : "") +  " \u00b7 " + (STARTER.neutral + STARTER.own) + " ENERGY (" + STARTER.neutral + " NEUTRAL, " + STARTER.own + " " + lab + ")"; }
// a starter given (picked, by default, or later: `later`, the RP grant to come): its tactic cards and its own element's energy added, its deck built (in place of a first deck that holds no tactic card: the tutorial's) and put in use
function starterGive(id, later) {
    const S = starterDef(id); if (!S) return false;
    for (const c of S.cards) tacticAdd(c, STARTER.copies); tacticAdd(S.res, 1); if (typeof energyAdd === "function") energyAdd(S.el, STARTER.own);
    for (const c in STARTER.free) tacticAdd(c, STARTER.free[c]); deckFreeHad = true;   // (THE FREE FIVE, with every starter; a game that has them is not gifted them again)
    if (deckStartersHad.indexOf(id) < 0) deckStartersHad.push(id); if (!later || deckStarter === null) deckStarter = id;   /* (later: the starter you had stays the one you picked, or "old") */
    const bare = decks.findIndex(d => deckCount(d, "tactic") === 0); let i = bare >= 0 ? bare : deckNew(S.name);   // (no room for one more deck: its cards are yours all the same, to build with)
    if (i >= 0) { const d = decks[i]; d.name = S.name; d.cards = {}; const want = starterCards(id); for (const key in want) for (let n = 0; n < want[key]; n++) deckAdd(i, key); if (!later || decks.length === 1) deckInUse = i; }
    return true;
}
function starterPickComing() { return typeof circuitTutorialDeckComing === "function" && circuitTutorialDeckComing(); }   // (the Circuit's tutorial is still to offer the three)
const TACTIC_COSTS = { guard_break: 1, quick_step: 1, heavy_blow: 2, tag_team: 2, focus: 0, elem_surge: 2, overcharge: 3, cover: 1, perfect_block: 1, counter: 2, rally: 2, block: 0, shuffle: 0 };   // (the LISTED costs: a card's rarity is by these; a class card's cost on a follower is tacticCostFor)
// THE CARDS CUT (the owner, 2026-12-06, docs/TACTIC-VETTING.md: REDRAW, DRENCH and BACKWASH "Cut"), each with the rarity it had: a save that still holds one has it taken out and paid back in shards at its
// sale value, once (deckSaveApply reads them, deckCutRefund pays after the save's shards are back: js/facilitysave.js); the shop prices them by this rarity (js/cards.js shopBaseValue) for that alone
// EVERY CREATURE BLOCKS (the owner, 2026-12-11, docs/INSTINCT-BATTLES.md §9.33: "removing regular block cards for modified block cards"): BLOCK is no longer a card a run owns (every follower
// has its own, js/cardbattle.js _cbDeckCards), so a save's BLOCK cards are paid back as the cut cards are; the agent's, provisional
// DEAD MAN'S SWITCH (the owner, 2026-12-20: "Becomes trick only"): a trick card now, the cube's (js/cubeoptions.js), so a save's deck copies are paid back as the cut cards are; the agent's, provisional
// ADRENALINE (the owner, 2026-12-26, "build Fire": cut, it said the same as QUICK STEP; docs/CARD-REDESIGN.md §6.1): paid back the same way; AFFINITY too (the owner, 2026-12-26, "build Electric": CROSSCURRENT does the same all battle; §6.4)
// CONDUIT (the owner, 2026-12-28: "Just remove"; it moved energy between followers for its turn, which A FOLLOWER'S ENERGY INTO YOUR BANK does for free; §6.13): the same
const TACTIC_CUT = { redraw: "unrefined", drench: "unrefined", backwash: "refined", block: "unrefined", dead_mans_switch: "unrefined", adrenaline: "prototype", affinity: "unrefined", conduit_tc: "unrefined" };
let deckCutOwed = null;   // { id: how many } read from a save, until deckCutRefund pays them
const TACTIC_OWN_AT = 3;   // a cost this high asks one card of the card's own element among it (§2.6: "only a really powerful card asks for its own element, and then only 1")
const TACTIC_BLOCK = { name: "BLOCK", tag: "BLOCK", self: true, block: true, tgt: "Itself", shape: "self", face: "<<Until its next turn:>> every hit on it does {{half}} its physical damage. <<If it stops a hit:>> {{+1}} card next round." };
TACTIC_BLOCK.fx = typeof cardFacePlain === "function" ? cardFacePlain(TACTIC_BLOCK.face) : TACTIC_BLOCK.face;   // (the words plain, as js/cardbattle.js makes CARD_CHANCE's)
const TACTIC_SHUFFLE = { name: "SHUFFLE", tag: "DECK", self: true, shuffle: true, fx: "Comes when you hold no other tactic card. Drop it anywhere: every used card goes back into the deck, dealt from next round. Energy spent stays gone. Your cube's option for the round." };
let tacticStock = {};   // the run's: tactic card id -> how many it owns
let decks = [];         // the run's decks
let deckInUse = 0;      // which of them a battle draws from
function decksInGame() { return typeof CARD_BATTLE !== "undefined" && !!CARD_BATTLE && CARD_BATTLE.deck === true; }
function tacticIds() { const ids = Object.keys(TACTIC_START); return typeof CARD_CHANCE !== "undefined" ? Object.keys(CARD_CHANCE) : ids; }   // (the chance cards in the game's order, step 5's among them; BLOCK is every follower's own since 2026-12-11, not a card)
// CARD TYPES (the owner, 2026-12-06, docs/INSTINCT-BATTLES.md §9.23: "modify cards will modify one of the attacks, while action will take a whole action point"; the sort approved, "Yes, use this sort"):
// MODIFY, an attack card's twist, goes on one of a follower's attacks (any, you pick; they stack); ACTION is the follower's one thing that turn (BLOCK and the blocks too); ACT TWICE (QUICK STEP,
// ADRENALINE, DOUBLE TIME) gives it a second turn ("Keep them as rare 'act twice'"). The words and colours the agent's, provisional.
// THE BLOCK CARDS MODIFY THE BLOCK (the owner, 2026-12-11, docs/INSTINCT-BATTLES.md §9.33: "MODIFY the block"): PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK, BASTION and BRACE are MODIFY cards
// on a follower's own block, which is its action; they are no longer ACTION cards of their own.
// RESONANCE (the owner, 2026-12-06/07, docs/FIELD-SPELLS-DRAFT.md: "RESONANCE", "I want resonance now"): a card whose effect lasts the whole battle (js/cardbattle.js RESONANCE); its band crystal cyan
// TEAM (the owner, 2026-12-07, docs/TEAM-CARDS.md: "a team card [...] would affect the entire team"): the cube plays it from the hand, on every follower at once (js/cardbattle.js cardBattleTeam)
// DIRECT (the owner, 2026-12-27, of COLD STORAGE shown with TEAM on its face: "cards that you play yourself should have their own category, like tag [...] on the top of the card, and it should not
// be yourself or you or own"; asked its name: "DIRECT"; asked of the TEAM cards: "TEAM stays TEAM"): a card you play directly, no follower's turn, that is not a TEAM card (`direct` on the card,
// js/cardbattle.js CARD_CHANCE; it is played as a TEAM card is, `team`). Its colour and its glyph: THE AGENT'S, PROVISIONAL.
const TACTIC_TYPE_WORDS = { modify: "MODIFY", action: "ACTION", twice: "ACT TWICE", resonance: "RESONANCE", team: "TEAM", direct: "DIRECT", setup: "SETUP" };
function tacticType(id) { const d = tacticDef(id); if (!d || id === "shuffle") return null; return d.direct ? "direct" : d.team ? "team" : d.res ? "resonance" : typeof cardSetupCard === "function" && cardSetupCard(d) && cardSetupRule() ? "setup" : d.attack || d.guard || d.mark ? "modify" : d.twice || d.ap ? "twice" : "action"; }   // (a block card MODIFIES its follower's own block, §9.33)
function tacticTeam(id) { const d = tacticDef(id); return !!d && !!d.team; }   // (a TEAM card: the cube's, paid by any energy in the hand, docs/TEAM-CARDS.md)
function tacticDef(id) { if (id === "block") return TACTIC_BLOCK; if (id === "shuffle") return TACTIC_SHUFFLE; return typeof CARD_CHANCE !== "undefined" && CARD_CHANCE[id] ? CARD_CHANCE[id] : null; }
function tacticIs(id) { return typeof CARD_CHANCE !== "undefined" && !!CARD_CHANCE[id]; }   // (a card a run can own: a chance card; never SHUFFLE, nor BLOCK since 2026-12-11)
// THE CASINO'S BANNED CARDS (the owner, 2026-12-19, docs/FACILITY-CIRCUIT.md §0; js/cardbattle.js CARD_CHANCE `banned`): bought at JACKPOT's counter (js/casino.js), never in a pack or the card
// shop, and "Deck refused" upstairs: a deck holding one is played only in The Underground (js/circuit.js circuitChallenge). OVERDRAFT from 2026-12-29 to 2027-01-02, by the card ranking (docs/CARD-MARKET.md §2e, §2f); a ban the market makes by itself (§2b) is not built
function tacticBanned(id) { const d = tacticDef(id); return !!d && !!d.banned; }
// THE STARTER CARDS (js/cardbattle.js CARD_CHANCE `starter`: JAB, HUNKER, STEADY; the owner, 2026-12-26): never in a pack or on the card shop's shelf (the agent's, PROVISIONAL)
function tacticStarter(id) { const d = tacticDef(id); return !!d && !!d.starter; }
// DOUBLE EIGHT's budget cards (js/cardbattle.js `budget`; the owner, 2026-12-26: "A cheap pack in the card shop"): only in its own pack (js/cards.js EQUIP_PACK3), never in the others or sold one by one
function tacticBudget(id) { const d = tacticDef(id); return !!d && !!d.budget; }
// A CARD OF AN ELEMENT NOBODY HAS MET (METAL's, 2026-12-28; docs/CARD-REDESIGN.md §6.11): no pack, no single in the card shop, no price in the card market and no place in the collection, but in the test
// chamber, till this save has had that element (js/config.js `unfound` and not `hadFound`, or `cardsWait` till had: the owner, 2026-12-28, "METAL cards: after you beat him", SIR SALVAGE). GROUND's, ROCK's and WATER's cards are as they were: dealt from the start
// A CARD WON FROM ONE ROBOT AND NOWHERE ELSE (PEDAL DOWN, BLAZE's own, 2027-01-02; js/tournament.js): in no pack, single, can or market list, and in the collection only once it is yours
function tacticPrize(id) { const d = tacticDef(id); return !!d && !!d.prize; }
function tacticFound(id) { if (tacticPrize(id) && !(typeof testChamberOn === "function" && testChamberOn())) return false; const el = tacticDef(id) ? tacticDef(id).el : null, e = el && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === el) : null; return !e || !e.unfound || (!!e.hadFound && (!e.cardsWait || elementHad(e.id))) || (typeof testChamberOn === "function" && testChamberOn()); }
function tacticD8(id) { return tacticStarter(id) || tacticBudget(id); }   // any of DOUBLE EIGHT's
// THE STARTER PACK (the owner, 2026-12-26: "the beginning decks have [weak] cards [...] you keep those cards"; "The Crystal's gift before battle 2"): DOUBLE EIGHT's three cards, two of each
// (the owner: "Two of each"), given once a game by the Circuit's tutorial as its second battle opens (js/circuittutorial.js circuitTutorialLessonDeck) into the deck in use, and yours to keep
const STARTER_PACK = { name: "DOUBLE EIGHT STARTER PACK", cards: { jab: 2, hunker: 2, steady: 2 } };
let deckPackHad = false;   // the run's: the starter pack given
function starterPackHad() { return deckPackHad; }
function starterPackGive() {
    if (deckPackHad) return false; deckEnsure(); deckPackHad = true; const i = deckInUseIndex();
    for (const id in STARTER_PACK.cards) { const n = STARTER_PACK.cards[id]; if (!tacticAdd(id, n)) continue; for (let k = 0; k < n; k++) deckAdd(i, deckKeyTactic(id)); }
    return true;
}
function deckBanned(d) { if (!d || !d.cards) return []; const out = []; for (const key in d.cards) if ((d.cards[key] | 0) > 0 && deckKeyKind(key) === "tactic" && tacticBanned(key.slice(7))) out.push(key.slice(7)); return out; }
function tacticOwned(id) { return tacticIs(id) ? Math.max(0, tacticStock[id] | 0) : 0; }
function tacticAdd(id, n) { if (!tacticIs(id)) return false; tacticStock[id] = Math.max(0, tacticOwned(id) + (n | 0)); return true; }
function tacticCost(id) { if (id in TACTIC_COSTS) return TACTIC_COSTS[id]; const d = tacticDef(id); return d && d.cost > 0 ? d.cost : 0; }   // (the table's, else the card's own: step 5)
function tacticElement(id) { const d = tacticDef(id); if (!d) return null; if (d.el) return d.el; return d.role && typeof INSTINCT !== "undefined" && INSTINCT.archetype ? INSTINCT.archetype[d.role] || null : null; }   // (its own element, step 5; else its archetype's: a Brawler's card fire, a Mage's electric, a Technician's core, §2.3a)
function tacticNeedsOwn(id) { const d = tacticDef(id); if (tacticClassCard(id) || (d && d.team)) return null; return (d && d.own) || (tacticCost(id) >= TACTIC_OWN_AT && !(d && d.res)) ? tacticElement(id) : null; }   // (the element one card of the cost must be, or null: any energy; neither a CLASS CARD nor, since 2026-12-25, a RESONANCE card asks one)
function tacticOwnCount(id) { return 1; }   // (how many of the cost must be that element, on a card that asks one)
// A RESONANCE CARD'S COST (the owner, 2026-12-07, asked who may play one: "Any, Mage cheaper"): a Mage pays its listed 2, any other class 3. ANY ENERGY since 2026-12-25 (the owner: "we can get rid of the requirement of certain energy for those resonance cards"; 2 of it was its element's:
// with the energy your followers' own, a squad without that element could never play one)
const RESONANCE_COST = { mage: "sniper", other: 1 };
// THE CLASS CARDS (the owner, 2026-12-06, docs/TACTIC-VETTING.md: "For the class cards it's free for the class or requires no suited energy but regular energy", "Free"; "Class card made it cost more
// for other classes still usable", "+1 energy"): the cards of a class from the start (TACTIC_START's with a `role`, not step 5's `tc` cards: ADRENALINE, DOUBLE TIME and RIPTIDE keep their class and
// element rules). FREE on a follower of its class; on any other, its listed cost + 1, in any energy. `role` the follower's class (js/cardbattle.js _cbRole); none: the listed cost
function tacticClassCard(id) { const d = tacticDef(id); return !!d && !!d.role && (d.classCard === true || (!d.tc && id in TACTIC_START)); }   // (FIELD RIG, SIGHTLINE, 2026-12-22: class cards by their flag, not in TACTIC_START, so starter stock is unchanged)
function tacticCostFor(id, role) { const c = tacticCost(id); { const d = tacticDef(id); if (d && d.res) return role && role !== RESONANCE_COST.mage ? c + RESONANCE_COST.other : c; } if (!role || !tacticClassCard(id)) return c; return tacticDef(id).role === role ? 0 : c + 1; }
function tacticCostWords(id) {   // the cost as a card says it (the CARDS screen's slab, the DECKS builder)
    const c = tacticCost(id), own = tacticNeedsOwn(id), lab = x => typeof energyLabel === "function" ? energyLabel(x) : String(x).toUpperCase();
    if (tacticClassCard(id)) return "FREE FOR " + tacticRoleLabel(id) + "S \u00b7 ANY OTHER CLASS " + (c + 1) + " ENERGY";
    if (tacticTeam(id)) { const te = tacticDef(id).teamEl; return c ? "COST " + c + " FROM YOUR HAND, " + (te ? "1 " + lab(te) : "ANY ENERGY") : "FREE"; }   // (OVERCLOCK: one of it electric)
    if (tacticDef(id) && tacticDef(id).instinct > 0) return (c ? "COST " + c + " \u00b7 " : "NO ENERGY \u00b7 ") + tacticDef(id).instinct + " INSTINCT";   // (DEAD MAN'S SWITCH: paid in Instinct)   // (a TEAM card: paid by any energy cards in the hand)
    if (tacticDef(id) && tacticDef(id).res) return "MAGES " + c + " ENERGY \u00b7 ANY OTHER CLASS " + (c + RESONANCE_COST.other);
    return c ? "COST " + c + (own ? " (1 " + lab(own) + ")" : "") : "FREE";
}
const TACTIC_RARITY = ["unrefined", "unrefined", "refined", "precision"];   // (by cost: 0 and 1, 2, 3 and up; the agent's, provisional)
function tacticRarity(id) { const d = tacticDef(id); if (!d) return null; if (d.rarity) return d.rarity;   /* (one that says its own: js/companycards.js's combo cards) */ if (d.twice) return "prototype"; return TACTIC_RARITY[Math.min(TACTIC_RARITY.length - 1, Math.max(0, tacticCost(id)))]; }   // (ADRENALINE and DOUBLE TIME, the rare ones: rule 15)
function tacticCardOf(id) {   // a tactic card as a card to look at (js/cardsui.js _cdSlab, a pack's reveal): its key is its deck key, "tactic:<id>"
    const d = tacticDef(id); if (!d || id === "shuffle") return null; const el = tacticElement(id), lab = x => typeof energyLabel === "function" ? energyLabel(x) : String(x).toUpperCase();
    return { id: deckKeyTactic(id), tacticId: id, kind: "tactic", deck: true, ctype: tacticType(id), name: d.name, rarity: tacticRarity(id), el, role: d.role || null, classCard: tacticClassCard(id), elOnly: d.elOnly || null, face: tacticFaceModel(id), text: (tacticClassCard(id) ? "" : (d.team ? "PLAYED BY YOU" : d.role ? "FOR " + tacticRoleLabel(id) + "S" : d.elOnly ? "FOR " + lab(d.elOnly) + " FOLLOWERS" : "ANY FOLLOWER") + " \u00b7 ") + tacticCostWords(id) + " \u00b7 " + String(d.fx || "").replace(/\s+/g, " ").trim() };
}
// THE CARD FACE'S MODEL (docs/CARD-READABILITY.md §9 step 2, build 2026-11-17iu): a tactic card as js/cardface.js cardFaceHTML draws it. WHO said once (a class card, a class's own card, an element's,
// any follower); the COST in the gem (a class card FREE: its class's price; another class's in the FOOT); one of the cost an element's: the coin, and the foot says so
const TACTIC_RARITY_BARS = ["unrefined", "refined", "precision", "prototype", "lustrous", "crystalline"];
function tacticFaceModel(id) {
    const d = tacticDef(id); if (!d || id === "shuffle") return null; const el = tacticElement(id), own = tacticNeedsOwn(id), c = tacticCost(id), cls = tacticClassCard(id);
    const lab = x => typeof energyLabel === "function" ? energyLabel(x) : String(x).toUpperCase(), role = d.role ? tacticRoleLabel(id) : "";
    const who = d.banned ? "Underground only" : d.direct ? "No follower's turn" : d.team ? "Played by you" : cls ? role + " class card" : d.role ? role + "s only" : d.elOnly ? lab(d.elOnly) + " followers only" : "Any follower";   // (a TEAM card: the cube's)
    const footL = d.foot ? d.foot : d.quick ? "<b>QUICK</b>: uses no turn" :   /* (QUICK CARDS, js/cardbattle.js, 2026-12-29) */ d.team && !(c > 0) ? "" : d.team ? "Any energy <b>in your hand</b>" :   /* (a TEAM card that costs nothing, HUDDLE: nothing to pay, no note) */ cls ? "Other classes pay <b>" + (c + 1) + " energy</b>" : d.res ? "Mages pay <b>" + c + "</b>, others <b>" + (c + RESONANCE_COST.other) + "</b>" : own ? "1 of the " + c + " must be <b>" + lab(own) + "</b>" : "";
    return { card: id, type: tacticType(id), cost: cls ? 0 : c, own: own || null, kind: "TACTIC" + (el ? " \u00b7 " + lab(el) : "") + (d.banned ? " \u00b7 BANNED" : ""), el, rarity: TACTIC_RARITY_BARS.indexOf(tacticRarity(id)) + 1, name: d.name, who,
        role: d.role || null, target: d.tgt || "", shape: d.shape || "one", fx: d.face || d.fx || "", footL, footR: "", sym: id, banned: !!d.banned, tag: tacticStacker(id) ? "STACKER" : "", arc: typeof cardArchetypes === "function" ? cardArchetypes(id) : [] };   // (arc: its archetypes, none, one or two of the seven, a mark each on its face: js/cardbattle.js ARCHETYPES, 2026-12-28)
}
// STACKER (the owner, 2026-12-27: "it'd be cool to have a name for the cards that have the multiplicative effects"; of four names "STACKER", for "The ones that grow"; ON A ROLL too, "Why not"; then
// "Make the reason a stacker card is a stacker card obvious by explaining its effect"): a card whose bonus is so much for each of something. A NAME ONLY: no rule reads it. Its word is
// the second half of its type's ribbon (js/cardface.js); beside it, what it counts and its bonus step by step (js/cardinfo.js cardStackHTML). THE NUMBERS ARE THE CARD'S OWN ROW'S (js/cardbattle.js CARD_CHANCE):
// by: the field that says how much each adds; most: the field of its most (none: no most); each: what it counts, after "Each"; unit: the same, short, under the steps; steps: how many to show where there is no most
const TACTIC_STACKERS = {
    chain_reaction: { by: "chain", most: "chainMax", each: "other tactic card you play this round", unit: "cards" },
    nothing_left_to_lose: { by: "pyre", most: "pyreMax", each: "card you have burned this battle", unit: "burned" },
    deep_freeze: { by: "iced", most: "icedMax", each: "round your card stays on ice", unit: "rounds" },
    high_water: { by: "full", most: "fullMax", each: "card left in your deck", unit: "cards" },
    expiration_date: { by: "expire", most: "expireMax", each: "card in the enemy's discard pile", unit: "cards" },
    bulk_buy: { by: "bulk", most: "bulkMax", each: "DOUBLE EIGHT card you play this battle, this one too,", unit: "cards" },
    nest_egg: { by: "egg", most: "eggMax", each: "energy you have saved this battle", unit: "saved" },   // (2026-12-27: its bonus is so much for each energy SAVED, so a STACKER by the owner's word for them)
    perennial: { by: "spring", most: "springMax", each: "card that has gone back into your deck this battle", unit: "cards", heal: true },   // (2026-12-27: the first that heals: `heal`, its steps are health, not damage)
    heavy_load: { by: "haul", most: "haulMax", each: "card in your discard pile", unit: "cards" },   // (2026-12-27, ROCK's)
    heavy_petal: { by: "petal", most: "petalMax", each: "card that has gone back into your deck this battle", unit: "cards" },   // (2026-12-28, BLOSSOM's from GRUDGE HEAVY)
    battering_ram: { by: "ram", most: "ramMax", each: "PLATE on the follower", unit: "plates" },   // (2026-12-28, METAL's)
    gold_rush: { by: "gold", most: "goldMax", each: "energy you have dug this battle", unit: "dug" },   // (2026-12-27, GROUND's)
    running_tab: { by: "tab", most: "tabMax", each: "RUNNING TAB you play this battle, this one too,", unit: "tabs", energy: true },   // (2026-12-29: `energy`, its steps are energy given, not damage)
    for_the_fallen: { by: "teamFallen", each: "follower you have lost", unit: "lost", steps: 2 },
    pedal_down: { by: "pedal", each: "card of your hand it burns", unit: "cards", steps: 5 },   // (2027-01-02, BLAZE's own)
    full_throttle: { by: "throttle", each: "other GRUDGE HEAVY card on the same attack", unit: "cards", steps: 4 },   // (2027-01-02: over its own +10%)
    time_release: { by: "release", each: "other HONEYBANE card you played this round", unit: "cards", steps: 4, turns: true },   // (2027-01-02: `turns`, its steps are turns of poison)
    bitter_end: { by: "bitter", each: "different harmful status on your follower", unit: "statuses", steps: 3 },   // (2026-12-29, NEWPEAK's: no most)
    on_a_roll: { by: "roll", each: "enemy it knocks out", unit: "knockouts", steps: 4 },
};
function tacticStacker(id) { return Object.prototype.hasOwnProperty.call(TACTIC_STACKERS, id); }
// what it counts and its steps, played `way` (js/cardburn.js: OVERLOADED has numbers of its own): { each, unit, add, most, steps: [[how many, the bonus in %]] }, or null. Up to six steps are all shown, more by quarters
function tacticStack(id, way) {
    const S = tacticStacker(id) ? TACTIC_STACKERS[id] : null, C = S ? (typeof cardWayCard === "function" ? cardWayCard(id, way || "") : tacticDef(id)) : null; if (!C || !(C[S.by] > 0)) return null;
    const pc = v => S.energy || S.turns ? v : Math.round(v * 100), most = S.most ? C[S.most] : 0, n = most ? Math.round(most / C[S.by]) : S.steps, k = most && n > 6 ? n / 4 : 1, steps = [];
    for (let i = k; i <= n + 1e-6; i += k) steps.push([Math.round(i), pc(most ? Math.min(most, Math.round(i) * C[S.by]) : Math.round(i) * C[S.by])]);   // (the last step never over the card's most: NEST EGG OVERLOADED, 4 at 40% and +150%)
    return { each: S.each, unit: S.unit, heal: !!S.heal, energy: !!S.energy, turns: !!S.turns, add: pc(C[S.by]), most: pc(most), steps };
}
function tacticRoleLabel(id) { const d = tacticDef(id); return d && d.role ? (typeof roleLabel === "function" ? roleLabel(d.role) : String(d.role).toUpperCase()) : "ANY"; }
// the keys a deck counts: "energy:<element>" (js/energy.js energyCardOf's ids) and "tactic:<id>"
function deckKeyEnergy(el) { return "energy:" + el; }
function deckKeyTactic(id) { return "tactic:" + id; }
function deckKeyKind(key) { return typeof key === "string" && key.indexOf("energy:") === 0 ? "energy" : typeof key === "string" && key.indexOf("tactic:") === 0 ? "tactic" : null; }
function deckKeyId(key) { return deckKeyKind(key) ? key.slice(key.indexOf(":") + 1) : null; }
function deckKeyOwned(key) { const k = deckKeyKind(key), id = deckKeyId(key); return k === "energy" ? (typeof energyCount === "function" ? energyCount(id) : 0) : k === "tactic" ? tacticOwned(id) : 0; }
function deckKeyOk(key) { const k = deckKeyKind(key), id = deckKeyId(key); return k === "energy" ? typeof energyCardOk === "function" && energyCardOk(id) : k === "tactic" ? tacticIs(id) : false; }
function deckList() { return decks; }
function deckAt(i) { return Number.isInteger(i) && i >= 0 && i < decks.length ? decks[i] : null; }
function deckInUseIndex() { return decks.length ? Math.max(0, Math.min(decks.length - 1, deckInUse | 0)) : 0; }
function deckActive() { deckEnsure(); return deckAt(deckInUseIndex()); }
function deckUse(i) { if (!deckAt(i)) return false; deckInUse = i; return true; }
function deckCount(d, kind) { let n = 0; if (d && d.cards) for (const key in d.cards) if (!kind || deckKeyKind(key) === kind) n += Math.max(0, d.cards[key] | 0); return n; }
function deckHas(d, key) { return d && d.cards ? Math.max(0, d.cards[key] | 0) : 0; }
function deckName(i) { const d = deckAt(i); return d ? d.name : ""; }
function deckNew(name) { if (decks.length >= DECKS.most) return -1; decks.push({ name: name || "DECK " + (decks.length + 1), cards: {} }); return decks.length - 1; }
function deckDelete(i) { if (!deckAt(i) || decks.length <= 1) return false; decks.splice(i, 1); if (deckInUse >= decks.length) deckInUse = decks.length - 1; else if (deckInUse > i) deckInUse--; return true; }
// why a card cannot go into a deck now: "" when it can
function deckWhyNot(i, key) {
    const d = deckAt(i); if (!d) return "NO SUCH DECK"; if (!deckKeyOk(key)) return "NO SUCH CARD";
    if (deckCount(d) >= DECKS.size) return "THE DECK IS FULL · " + DECKS.size + " CARDS";
    if (deckHas(d, key) >= deckKeyOwned(key)) return deckKeyOwned(key) ? "EVERY ONE YOU OWN IS IN IT" : "YOU OWN NONE";
    return "";
}
function deckAdd(i, key) { if (deckWhyNot(i, key)) return false; const d = deckAt(i); d.cards[key] = deckHas(d, key) + 1; return true; }
function deckRemove(i, key) { const d = deckAt(i); if (!d || !deckHas(d, key)) return false; d.cards[key]--; if (d.cards[key] <= 0) delete d.cards[key]; return true; }
// what a deck has over what the run owns (energy spent since, a card gone): the keys short, for the builder to say
function deckShort(d) { const out = []; if (d && d.cards) for (const key in d.cards) if (deckHas(d, key) > deckKeyOwned(key)) out.push(key); return out; }
// DECK FIT (the owner, 2026-12-07: "search for key terms and find deck compatibility, make deck compatibility easier"; asked what counts as a card fitting a deck: "My deck can pay for it", "It
// works with my cards", "Same element as my deck"; shown as a filter, FITS MY DECK, with no badge: js/cardsui.js). A card FITS a deck when the deck can pay for it AND it shares the deck's element or
// works with another card in it. THE AGENT'S READINGS, PROVISIONAL (docs/INSTINCT-BATTLES.md §9.27):
//   PAYING       a gate, not a reason (else every card a deck has energy for would fit): a tactic card's listed cost in energy cards in the deck, and one of its own element when it asks one
//                (tacticNeedsOwn). An energy or equip card always can.
//   ITS ELEMENT  the element most of the deck's energy cards are (a tie: each of them); a deck with no energy, the element most of its tactic cards are (tacticElement). A card with no element shares none.
//                An equip card (worn by a follower, never in a deck) fits by its element alone.
//   WORKS WITH   the pairs the game's own rules make (deckFitPair, from each card's _deckFitTags): a card that puts a status on goes with one that pays it off (FESTER and LINGER any harmful status, CONTAGION poison, FLASHPOINT
//                burning, SHATTER a slow), SOAKED with POISONED (the SEEPS combo, js/combat.js STATUS_COMBOS), a card that moves the follower with CHARGE; and an energy card with a card in the deck
//                that asks its element. Never a card with itself.
//   AN EMPTY DECK  has nothing to fit: every card fits it.
const DECK_FIT_STATUS = ["poison", "shred", "soak", "burn", "glitch", "slow", "blind"];   // (the harmful statuses a tactic card puts on: its `status`, and the cards below)
function _deckFitTags(id) {   // a tactic card's { makes, wants }: what it puts on (or does) and what it pays off, as tags ("poison", ..., "move"; "status": any harmful status)
    const d = tacticDef(id), makes = [], wants = []; if (!d) return { makes, wants };
    if (d.status && DECK_FIT_STATUS.indexOf(d.status) >= 0) makes.push(d.status);
    if (d.dump) makes.push("dump"); if (d.expire) wants.push("dump"); if (d.recycle) makes.push("recycle"); if (d.full) wants.push("recycle"); if (d.soakBurn) wants.push("soak");   // (SEEP, LINGER, BAD BATCH fill the discard pile EXPIRATION DATE counts)
    if (d.virulent || d.cloud || d.contagion) makes.push("poison");   // (VIRULENCE, NOXIOUS CLOUD, CONTAGION poison)
    if (d.splash) makes.push("soak");                                  // (SPLASH soaks)
    if (d.flash) makes.push("burn");                                   // (FLASHPOINT spreads the burning)
    if (d.stalk || d.swap || d.smoke || d.through) makes.push("move"); // (the cards that move the follower: js/cardbattle.js _cbMoved)
    if (d.cond === "status" || d.linger) wants.push("status");         // FESTER, LINGER: any harmful status
    if (d.contagion) wants.push("poison");                             // CONTAGION: a poisoned enemy
    if (d.cond === "burned") wants.push("burn");                       // FLASHPOINT
    if (d.cond === "slowed") wants.push("slow");                       // SHATTER
    if (d.cond === "moved") wants.push("move");                        // CHARGE
    if (d.push || d.pull || d.knock || d.pushback || d.phase || d.quake) makes.push("shove"); if (d.cond === "shoved") wants.push("shove");   // BLINDSIDE: what pushes, pulls or swaps an enemy
    if (d.petal || d.spring) wants.push("recycle"); if (d.breakwater || d.pick) makes.push("recycle"); if (d.firewall) makes.push("burn"); if (d.hazmat) makes.push("poison", "dump");   // (HEAVY PETAL and PERENNIAL count what goes back into the deck)
    if (d.side) makes.push("side"); if (d.bitter || d.pass) wants.push("side");   // (SIDE EFFECTS: what poisons your own follower, with PASS IT ON and BITTER END)
    if (makes.indexOf("soak") >= 0) wants.push("poison"); if (makes.indexOf("poison") >= 0) wants.push("soak");   // SOAKED + POISON: the SEEPS combo
    return { makes, wants };
}
function _deckFitMeets(want, makes) { return makes.some(m => m === want || (want === "status" && DECK_FIT_STATUS.indexOf(m) >= 0)); }
function deckFitPair(a, b) {   // do two tactic cards (ids) work together, either way round
    if (!a || !b || a === b) return false; const A = _deckFitTags(a), B = _deckFitTags(b);
    return A.wants.some(w => _deckFitMeets(w, B.makes)) || B.wants.some(w => _deckFitMeets(w, A.makes));
}
function deckFitEquipEl(c) { return !c ? null : c.kind === "element" ? c.match || null : c.aura && c.aura.el ? c.aura.el : c.kit && c.kit.el ? c.kit.el : null; }   // (an equip card's element: js/cards.js)
function deckElements(d) {   // the deck's element(s): most of its energy cards, else most of its tactic cards
    const by = {}; let top = 0;
    if (d && d.cards) for (const key in d.cards) if (deckKeyKind(key) === "energy") for (const el of energyIdElements(deckKeyId(key))) { by[el] = (by[el] || 0) + deckHas(d, key); top = Math.max(top, by[el]); }   // (NEUTRAL is no element's: §9.31)
    if (!top && d && d.cards) for (const key in d.cards) if (deckKeyKind(key) === "tactic") { const el = tacticElement(deckKeyId(key)); if (el) { by[el] = (by[el] || 0) + deckHas(d, key); top = Math.max(top, by[el]); } }
    return top ? Object.keys(by).filter(el => by[el] === top) : [];
}
function deckEnergyOf(d, el) { let n = 0; if (d && d.cards) for (const key in d.cards) if (deckKeyKind(key) === "energy" && energyIs(deckKeyId(key), el)) n += deckHas(d, key); return n; }   // (its energy cards of an element, the TWO IN ONES that hold it among them)
function deckCanPay(d, key) {   // the gate: a tactic card's cost in energy cards in the deck, one of its own element when it asks one
    if (deckKeyKind(key) !== "tactic") return true; const id = deckKeyId(key), own = tacticNeedsOwn(id);
    return deckCount(d, "energy") >= tacticCost(id) && (!own || deckEnergyOf(d, own) > 0);
}
function deckFitReasons(d, key) {   // why a card fits the deck: ["SAME ELEMENT", "WORKS WITH FESTER", "PAYS FOR VIRULENCE"], or [] (paying is deckCanPay)
    const out = [], k = deckKeyKind(key), els = deckElements(d), id = k ? deckKeyId(key) : null;
    const el = k === "energy" ? id : k === "tactic" ? tacticElement(id) : deckFitEquipEl(typeof equipCard === "function" ? equipCard(key) : null);
    if (el && els.some(x => energyIs(el, x))) out.push("SAME ELEMENT");
    if (d && d.cards) for (const other in d.cards) {
        if (other === key || deckKeyKind(other) !== "tactic" || !deckHas(d, other)) continue; const oid = deckKeyId(other), od = tacticDef(oid); if (!od) continue;
        if (k === "tactic" && deckFitPair(id, oid)) out.push("WORKS WITH " + od.name);
        if (k === "energy" && tacticNeedsOwn(oid) && energyIs(id, tacticNeedsOwn(oid))) out.push("PAYS FOR " + od.name);
    }
    return out;
}
function deckFits(d, key) { return !d || !deckCount(d) || (deckCanPay(d, key) && deckFitReasons(d, key).length > 0); }
// THE FIRST DECK (the owner, §6.4.49: "a first deck made for you"): every tactic card owned, then energy from the stock up to half the deck, the elements most held first, a card of each in turn
function deckAuto(name) {
    const i = deckNew(name || "DECK 1"); if (i < 0) return -1; const d = decks[i];
    for (const id of tacticIds()) if (!tacticBanned(id)) for (let n = 0; n < tacticOwned(id) && deckCount(d) < DECKS.size; n++) deckAdd(i, deckKeyTactic(id));   // (a banned card is never put in for you)
    const els = typeof energyHeld === "function" ? energyHeld().slice().sort((a, b) => energyCount(b) - energyCount(a)) : [], half = Math.floor(DECKS.size / 2);
    for (let round = 0, more = true; more && deckCount(d, "energy") < half && deckCount(d) < DECKS.size; round++) { more = false; for (const el of els) if (deckHas(d, deckKeyEnergy(el)) < energyCount(el) && deckCount(d, "energy") < half && deckCount(d) < DECKS.size) { deckAdd(i, deckKeyEnergy(el)); more = true; } }
    return i;
}
function deckEnsure() {
    if (starterPending() && !starterPickComing() && !decks.some(d => deckCount(d, "tactic") > 0)) starterGive(STARTER.byDefault);   // (no pick will come: the default starter, at the first need of a deck)
    if (!decks.length) deckAuto("DECK 1");   // (before the pick: the cards the game began with, its NEUTRAL energy: the tutorial's deck)
    return decks.length > 0;
}
// what a battle is dealt from the deck in use: its cards as a list of energy elements and a list of tactic ids, each key no more than the run owns (js/cardbattle.js shuffles them into its two pools)
function deckBattleCards(d) {
    d = d || deckActive(); const out = { energy: [], tactics: [], deck: d ? d.name : "" }; if (!d || !d.cards) return out;
    for (const key in d.cards) { const n = Math.min(deckHas(d, key), deckKeyOwned(key)), id = deckKeyId(key), k = deckKeyKind(key); for (let j = 0; j < n; j++) (k === "energy" ? out.energy : out.tactics).push(id); }
    return out;
}
function deckSig() { return decks.map((d, i) => (i === deckInUseIndex() ? "*" : "") + d.name + (d.sponsor ? "@" + d.sponsor : "") + ":" + Object.keys(d.cards).map(k => k + "=" + d.cards[k]).join(",")).join("|") + "|" + tacticIds().map(id => tacticOwned(id)).join() + "|" + deckStarter + ":" + deckStartersHad.join(); }   // (what the screen must redraw for)
// NEW GAME (js/cards.js equipReset): the starting tactic cards, no deck yet (the first is built at the first need)
function deckReset(boot) { tacticStock = {}; deckStarter = null; deckStartersHad = []; deckPackHad = false; deckFreeHad = false; deckFreeGift = null; deckCutOwed = null; decks = []; deckInUse = 0; if (typeof repReset === "function" && !boot) repReset(); if (!boot && typeof cubeLoadoutReset === "function") cubeLoadoutReset(); if (!boot && typeof formationReset === "function") formationReset(); }   // (and the cube's four options chosen, js/cubeoptions.js: the run's too)
deckReset(true);   // (at load: js/cubeoptions.js is not there yet, and its table starts empty)
function deckSaveCollect() { return { v: 1, tactics: Object.assign({}, tacticStock), decks: decks.map(d => ({ name: String(d.name || ""), cards: Object.assign({}, d.cards), sponsor: d.sponsor || undefined })), use: deckInUseIndex(), starter: deckStarter, starters: deckStartersHad.slice(), pack: deckPackHad || undefined, free: deckFreeHad || undefined, options: typeof cubeLoadoutSave === "function" ? cubeLoadoutSave() : undefined, formations: typeof formationSave === "function" ? formationSave() : undefined }; }   // (options: the cube's four chosen for each class, js/cubeoptions.js; a record without them: the four of the lowest levels)
function deckSaveApply(o) {   // a run saved before the decks (the owner, §6.4.49): the starting tactic cards, and a first deck made at the first need; anything odd in a record is read past
    deckReset(); if (!o || typeof o !== "object" || o.v !== 1) { tacticStock = Object.assign({}, TACTIC_START); deckStarter = "old"; return; }   // (a game saved before the decks: the old starter's twelve, as it always got)
    deckStarter = o.starter === null && o.starters !== undefined ? null : starterDef(starterId(o.starter)) ? starterId(o.starter) : "old";   // (RUSH, GUARD, CONTROL: SPARK, SHELL, SHIFT since 2026-12-20)   // (a record with no starter named: a game that has the old starter, "Nothing changes for them"; null, written by this build: its pick still owed)
    if (deckStarter === "old") tacticStock = Object.assign({}, TACTIC_START);   // (the old starter's twelve under what the record names: a card that joined it after the game was saved is given, as it always was)
    if (Array.isArray(o.starters)) for (const id0 of o.starters) { const id = starterId(id0); if (starterDef(id) && deckStartersHad.indexOf(id) < 0) deckStartersHad.push(id); }
    if (starterDef(deckStarter) && deckStartersHad.indexOf(deckStarter) < 0) deckStartersHad.push(deckStarter);
    deckPackHad = o.pack === true || !!(o.tactics && typeof o.tactics === "object" && Object.keys(STARTER_PACK.cards).some(id => o.tactics[id] > 0));   // (THE STARTER PACK given: by its mark, or by its cards held)
    if (o.tactics && typeof o.tactics === "object") for (const id in o.tactics) { const n = o.tactics[id]; if (!Number.isFinite(n)) continue;
        if (tacticIs(id)) tacticStock[id] = Math.min(999, Math.max(0, Math.floor(n)));
        else if (Object.prototype.hasOwnProperty.call(TACTIC_CUT, id) && n >= 1) { if (!deckCutOwed) deckCutOwed = {}; deckCutOwed[id] = Math.min(999, Math.floor(n)); } }   // (A CUT CARD owned: paid back by deckCutRefund; its places in a deck are read past below, as any card no longer in the game: they were these same copies)
    if (Array.isArray(o.decks)) for (const r of o.decks.slice(0, DECKS.most)) { if (!r || typeof r !== "object") continue; const d = { name: typeof r.name === "string" && r.name.trim() ? r.name.slice(0, 24) : "DECK " + (decks.length + 1), cards: {} }; if (typeof repIs === "function" && repIs(r.sponsor)) d.sponsor = r.sponsor;   // (its SPONSOR: js/reputation.js)
        if (r.cards && typeof r.cards === "object") for (const key in r.cards) if (deckKeyOk(key) && Number.isFinite(r.cards[key]) && r.cards[key] > 0 && deckCount(d) < DECKS.size) d.cards[key] = Math.min(DECKS.size - deckCount(d), Math.floor(r.cards[key]));
        decks.push(d); }
    for (const d of decks) for (const id of deckStartersHad) if (d.name === STARTER_OLD_NAME[id] && starterDef(id)) d.name = starterDef(id).name;   // (a starter's deck built under its old name: RUSH is SPARK, 2026-12-20)
    deckInUse = Number.isInteger(o.use) ? Math.max(0, Math.min(Math.max(0, decks.length - 1), o.use)) : 0;
    deckFreeHad = o.free === true; starterFreeGift();   // (THE FREE FIVE: a game that has a starter and never had them is given them now)
    if (typeof cubeLoadoutApply === "function") cubeLoadoutApply(o.options);
    if (typeof formationApply === "function") formationApply(o.formations);   // (FORMATIONS, js/battleformations.js; a record without them: all three empty)
}
// THE FREE FIVE FOR A GAME THAT ALREADY HAS A STARTER (the owner, 2026-12-29: "Gift them, and add to the deck if it has room"): once, on loading: the same cards are yours, and they go into
// the deck in use, one of each as a new starter deck has, while it has room (30 cards: deckAdd refuses past that; the rest stay yours to build with). A game whose pick is still owed gets them with its starter.
// Asked of "players who already picked a starter deck": SPARK, SHELL or SHIFT. A game with the old starter (saved before 2026-12-19) is not given them.
function starterFreeGift() {
    if (deckFreeHad || !starterDef(deckStarter)) return false; deckFreeHad = true;   /* (one of the three starters: a game with the OLD starter is as it was, "Nothing changes for them", the owner's rule for those saves) */ const i = decks.length ? deckInUseIndex() : -1; let owned = 0, put = 0;
    for (const c in STARTER.free) { const n = STARTER.free[c]; if (!tacticIs(c) || !tacticAdd(c, n)) continue; owned += n; if (i >= 0) for (let k = 0; k < (STARTER.freeIn[c] | 0); k++) if (deckAdd(i, deckKeyTactic(c))) put++; }   // (into the deck: one of each, as a new starter deck has)
    deckFreeGift = owned ? { owned, put, deck: i >= 0 && decks[i] ? decks[i].name : "" } : null; return owned > 0;
}
// said once the game is up (js/facilitysave.js, with the cut cards' line): what was given and where it went
function deckFreeSay() {
    const G = deckFreeGift; deckFreeGift = null; if (!G || typeof floatingTexts === "undefined" || typeof canvas === "undefined" || !canvas) return false;
    const names = Object.keys(STARTER.free).map(c => (tacticDef(c) ? tacticDef(c).name : c.toUpperCase()) + (STARTER.free[c] > 1 ? " \u00d7" + STARTER.free[c] : "")).join(", ");
    floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 110, text: "FREE CARDS \u00b7 " + names + (G.put >= G.owned ? " \u00b7 IN " + (G.deck || "YOUR DECK") : G.put > 0 ? " \u00b7 " + G.put + " IN " + (G.deck || "YOUR DECK") + ", THE REST IN YOUR CARDS" : " \u00b7 IN YOUR CARDS"), color: "#63ff8d", life: 360, vy: -0.1, size: 14 }); return true;
}
// THE CUT CARDS PAID BACK (js/facilitysave.js, after the save's shards are back): each copy at its sale value (js/cards.js shopSellPrice, the SELL tab's price), with a line saying so; the shards paid
function deckCutRefund() {
    const owed = deckCutOwed; deckCutOwed = null; if (!owed || typeof shopSellPrice !== "function" || typeof shardCount !== "number") return 0; let paid = 0; const said = [];
    for (const id in owed) { const n = owed[id] | 0, each = shopSellPrice(deckKeyTactic(id)); if (!(n > 0)) continue; paid += n * each; said.push(id.replace(/_/g, " ").toUpperCase() + (n > 1 ? " \u00d7" + n : "")); }
    if (paid > 0) { shardCount += paid; if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "CARDS RETIRED · " + said.join(", ") + " · PAID BACK +\u25c6" + paid, color: "#ffe733", life: 300, vy: -0.12, size: 14 }); }
    return paid;
}
// YOUR CARDS OUTLIVE A NEW GAME (the owner, 2026-12-06: "It's just about building the best deck you can"; asked what a NEW GAME keeps, "All cards and decks"): in the new game (decksInGame) the
// tactic cards you own, your energy cards and your decks are kept at DECKS.keepKey, written as the run is saved (js/facilitysave.js facilitySaveWrite) and as NEW GAME begins (facilityNewGame), and a
// fresh game with no saved run takes them back (js/facilityplay.js). A NEW GAME restarts the facility and your squad, not your cards. The equip cards were already kept for good (js/cards.js, EQUIP.key).
// Not the cube's options or the formations (they are your class's and your squad's), not with ?cards=all, nothing in the 2D game.
DECKS.keepKey = "conduit_fp_keep";
let _deckKeepLast = null;
function cardsKeepOn() { return decksInGame() && !(typeof equipDev !== "undefined" && equipDev === "all"); }
function cardsKeepCollect() { return { v: 1, tactics: Object.assign({}, tacticStock), decks: decks.map(d => ({ name: String(d.name || ""), cards: Object.assign({}, d.cards), sponsor: d.sponsor || undefined })), use: deckInUseIndex(), starter: deckStarter, starters: deckStartersHad.slice(), free: deckFreeHad || undefined, rep: typeof repSaveCollect === "function" ? repSaveCollect() : undefined, energy: typeof energySaveCollect === "function" ? energySaveCollect() : {} }; }
function cardsKeepWrite() {
    if (!cardsKeepOn()) return false;
    try { const t = JSON.stringify(cardsKeepCollect()); if (t !== _deckKeepLast) { localStorage.setItem(DECKS.keepKey, t); _deckKeepLast = t; } return true; } catch (e) { return false; }
}
function cardsKeepApply() {   // a fresh game in the new game: the cards and decks kept; nothing kept (or not ours), the run's start as before
    if (!cardsKeepOn()) return false;
    let o = null; try { o = JSON.parse(localStorage.getItem(DECKS.keepKey) || "null"); } catch (e) { o = null; }
    if (!o || typeof o !== "object" || o.v !== 1) return false;
    deckSaveApply({ v: 1, tactics: o.tactics, decks: o.decks, use: o.use, starter: o.starter, starters: o.starters, free: o.free });   // (free: THE FREE FIVE had, so a NEW GAME with your cards kept is not given them again)
    if (typeof energySaveApply === "function") energySaveApply(o.energy);
    if (typeof repSaveApply === "function") repSaveApply(o.rep);   // (where you stand with the companies goes with your cards: a NEW GAME keeps it)
    if (typeof elementHadAdd === "function" && ((o.energy && o.energy.water > 0) || JSON.stringify(o.decks || []).indexOf("energy:water") >= 0)) elementHadAdd("water");   // (cards kept from before SUDS: water already owned keeps its shop and pack access, js/circuit.js circuitWaterUnlock)
    return true;
}
