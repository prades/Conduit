// ─────────────────────────────────────────────────────────
//  ENERGY CARDS (docs/ENERGY-CARDS.md; the owner, 2026-11-09: "this one kind of incorporates a resource system that's been at the heart of most of the games I've ever played")
// ─────────────────────────────────────────────────────────
// A follower's element comes from an ENERGY CARD it holds. The owner's rules (ENERGY-CARDS.md §2):
//   SLOTS       an unevolved follower has 1 energy slot, an evolved one 3; its two equip card slots (js/cards.js) are as they were.
//   ELEMENT     an unevolved follower without an energy card has no element (ENERGY_NONE) and no element colour; the card in its slot gives it that card's element.
//   EVOLVING    at level ENERGY.evolveLevel (8) with an energy card it evolves on its own into its element's form for its role (js/evolution.js evoCheck); the card is used up, and the element is its own for good.
//   UNLOCKS     an evolved follower's cards of its OWN element unlock its next attack: ENERGY.altNeeds for its second attack, ENERGY.ultNeeds for its Ultimate (js/moves.js evoMoveAllowed, js/elements.js
//               followerUltimate ask energyAltOpen and energyUltOpen). A card of ANOTHER element unlocks a HYBRID attack of the two (energyHybrids): none is designed yet ("NOT DESIGNED YET").
//   OWNING      counted copies: energyStock, element -> how many you hold (not in a slot). Put in a slot, a card leaves your stock; taken out before it evolves a follower, it comes back.
//   PACKS       Pack 1 and Series 2 each deal 2 energy cards, guaranteed, of their 4 (the pack's `energy`, js/cards.js; the owner: "make 2 of the cards guaranteed energy cards"), of elements found, and BLOOM's too
//               once the purification module has run (energyPackPool; build 2026-11-09vv).
//   THE RUN'S   NEW GAME clears the stock (energyReset); the run's save holds it (js/facilitysave.js), and each follower's record its slots.
//   EGGS        a bred egg comes with an energy card of the element breeding picked (js/breeding.js), free: it is not taken from the stock. A recruit comes with none.
//   CONVERSION  an unevolved toxic follower's toxic card becomes a BLOOM one (js/conversion.js).
//   OLD SAVES   a follower saved before energy cards: an unevolved one loses its element; an evolved one keeps it, its slots empty (its second attack and Ultimate locked until it has cards of its element).
// The numbers the owner gave: 1 slot, 3 slots, level 8, 2 a pack. The owner's rule "a card of its own element unlocks its next attack: its second attack, then its Ultimate" read as 1 card, then 2.
const ENERGY_NONE = "none";
// THE THREE STEPS (build 2026-11-13u; the owner, 2026-11-13: "there's 3 energy card slots for the evolved followers, and I don't think all of them are really utilized ... if they have 3 energy cards, they can
// use their ultimate, and if they have 2 energy cards, they can use their alternate attack if there's an extra one. If not, the alternate attack is unlocked at 1 energy"): 1 card of its own element opens its
// second attack (altNeeds), 2 its EXTRA attack where its form has one (alt2Needs: a form's moves after its first, js/moves.js evoMoveAllowed), 3 its Ultimate (ultNeeds: it was 2). A form with no extra attack
// gets nothing more from its second card. With all three slots its own for the Ultimate, a HYBRID's card (another element's) and the Ultimate cannot be held together: open, with the hybrids (none designed).
// ELEMENTAL POWER, AND ANY CARD UNLOCKS (build 2026-11-13y; the owner, 2026-11-13: "for each energy card they have that matches their type, they are able to increase the amount of elemental damage they put
// out per attack ... a follower can have energy cards of another type and use those to unlock their other attacks, but those attacks would have very little elemental impact. So it could be a good trade-off";
// asked, chosen: 25 / 100 / 125 / 150%; "Everything, by card count"; "Hit damage only"):
//   UNLOCKS  count ANY card in its slots (energyFilled): 1 the second attack, 2 the extra attack, 3 the Ultimate. (They counted only cards of its own element.)
//   POWER    the ELEMENTAL part of each hit an evolved follower lands with its everyday attack or a move (js/damage.js dmgApply; not its Ultimate, a status, a heal or a lure) is multiplied by
//            ENERGY.power[its cards of its OWN element]: none 0.25, one 1 (as it was), two 1.25, three 1.5. An unevolved follower, a clone and everyone else: 1.
// So a card of another element opens attacks and adds no power: right for a form whose attacks are mostly physical, a poor trade for one whose attacks are Elemental. Hybrids are for later.
const ENERGY = { unevolvedSlots: 1, evolvedSlots: 3, evolveLevel: 1, altNeeds: 1, alt2Needs: 2, ultNeeds: 3, power: [0.25, 1, 1.25, 1.5] };
let energyStock = {};   // the run's: element id -> the cards of it you hold (not in a slot)
// EVOLVING BY SACRIFICE (INSTINCT's step 6, build 2026-11-17fx; docs/INSTINCT-BATTLES.md §2.3 rule 12, the owner, 2026-12-01: "Evolving a follower costs an energy card, given up for good, at level 8 or above;
// before that it has no element and no colour"; §9.7). In the Instinct game the energy cards are your STOCK alone, drawn into your hand in a battle (js/cardbattle.js): NO FOLLOWER HAS SLOTS (energySlotCount is 0,
// and the slots' screens show EVOLVE instead: js/cardsui.js energyRow, js/squadfly.js). An unevolved follower has no element and no colour until, at level ENERGY.evolveLevel or above, YOU EVOLVE IT (energyEvolve,
// from the roster or the squad fly-out): one card of the element you choose is given up for good from your stock, and it takes that element's form for its role. Nothing evolves on its own (js/evolution.js
// evoCheck stands down). An evolved follower's attacks are open (its second attack, its extra attack and its Ultimate are paid in energy in the hand, not opened by slots) and its elemental power is 1, as before
// the slots. A card a maker brings for an unevolved follower of yours (a bred egg's, the starting three's: js/helpers.js spawnFollowerAtCrystal) goes to your stock, free as it was; a rival's (THE CIRCUIT, the red
// side) keeps its element. OLD SAVES (docs/DEALT-CARDS.md §6.4.49, the owner): the cards in a follower's slots come back to the stock as it loads (energyApplyRecord); an evolved follower keeps its element, an unevolved
// one has none. The rule is read from the address once (js/config.js ENGINE_PLAN.instinct, as CARD_BATTLE's); ?instinct=off and ?engine=2d keep the slots as they were.
// THE AGENT'S READING, PROVISIONAL (for the owner to confirm or change): you choose when to evolve (not on reaching level 8); outside a battle only; the slots' unlocking job ends in the Instinct game.
// AT ANY LEVEL (the owner, 2026-12-20: "we should make it to where the followers can evolve whenever"; asked: "Any level, still an energy chip", "Anywhere out of battle", "Keeps its level", "Yes, eggs too"):
// no level is asked any more (ENERGY.evolveLevel is 1, the first level; it was 8): an unevolved follower of yours, an egg the moment you have it among them, evolves out of a battle wherever you are, for one
// energy chip of the element given up, at the level it is (its form's stats made from that level, js/levels.js _applyFollowerLevel). The slots' game (?instinct=off, the capsule's) keeps its level 8 (js/evolution.js EVOLVE_LEVEL).
ENERGY.sacrifice = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.instinct === true;
function energySacrificeOn() { return ENERGY.sacrifice === true; }

// what its energy row shows (the roster draws it again when this changes: js/commandcenter.js _ccSideSigNow)
function energySig(f) { return energyFor(f) ? energySlots(f).join() + "/" + energyHeld().map(el => el + energyCount(el)).join() : ""; }
// an element an energy card can be of: a real one (not "none") whose card is made (not `nocard`, a flag for an element whose cards are not made yet: GROUND had it from its stage 1 to its stage 4, docs/GROUND-LINE.md §5; none has it now)
function energyElementOk(el) { return typeof el === "string" && el !== ENERGY_NONE && typeof ELEMENTS !== "undefined" && ELEMENTS.some(e => e.id === el && !e.none && !e.nocard); }   // (WATER, `unfound`, has its card since stage 4, docs/WATER-LINE.md: it can be held, slotted and saved, but none is dealt: energyPackRoll's pool is elementsFound, which leaves it out, till stage 5 gives a way to get it)
// NEUTRAL ENERGY (the owner, 2026-12-07; docs/INSTINCT-BATTLES.md §9.31): a card of NO ELEMENT ("none", called NEUTRAL). It can be held, put in a deck and dealt, and pays any cost but an element's
// own card (the cost-3 rule); it never evolves a follower, never goes in a slot, and is no element's for anything else (energyElementOk stays false for it). A follower with no element has it as
// its own in a battle (js/cardbattle.js: kept on it, the +10%). A new game starts with ENERGY_NEUTRAL.start of them, a saved game gets them once (energyNeutralStart); no pack or shop sells one.
const ENERGY_NEUTRAL = { start: 10 };   // (the owner, 2026-12-07: "10 at the start"; "super hyper rare. You never get another one")
let energyNeutralGiven = false;   // the run's: its NEUTRAL cards given (saved with the stock as "_neutral")
// TWO IN ONE (GLYPH, the owner's own company; the owner, 2026-12-28, by question box: "Two in one", its pack "Energy only", its pairs "Any two, by chance"; docs/CARD-MAKERS.md §4f): one energy card of TWO
// elements, which PAYS AS EITHER. It is held, put in a deck, dealt, stored, put on a follower and spent as ONE energy; wherever a rule asks an element it is both (energyIs): the element a card asks,
// what a follower keeps, the +10% left on it, FIRE to burn, ICE behind a card on ice. Its id is its two elements in the elements' order with a + between ("fire+ice"). Its hit, where energy hits
// (DISCHARGE), is its follower's own element if it is one of the two, else its first (energyAs). An asked element is paid by a plain card of it first and by a pair after (js/cardbattle.js
// _cbEnPlan), so a pair is kept for what only it can do. It never evolves a follower and never goes in a slot (energyElementOk is false for it): the agent's, PROVISIONAL, asked in docs/OPEN-QUESTIONS.md.
const ENERGY_PAIR = "+";
function energyPairId(a, b) { const at = el => ELEMENTS.findIndex(e => e.id === el); return energyElementOk(a) && energyElementOk(b) && a !== b ? (at(a) < at(b) ? a + ENERGY_PAIR + b : b + ENERGY_PAIR + a) : null; }
function energyParts(id) { if (typeof id !== "string" || id.indexOf(ENERGY_PAIR) < 0) return null; const p = id.split(ENERGY_PAIR); return p.length === 2 && energyPairId(p[0], p[1]) === id ? p : null; }   // its two elements, or null: not a pair (nor one written the wrong way round)
function energyIs(id, el) { return id === el || (typeof id === "string" && id.indexOf(ENERGY_PAIR) > 0 && !!el && id.split(ENERGY_PAIR).indexOf(el) >= 0); }   // is this energy `el`'s? (a pair: either of its two)
function energyAs(id, el) { const p = energyParts(id); return !p ? id : p.indexOf(el) >= 0 ? el : p[0]; }   // the one element it counts as for a follower of `el`
function energyIdElements(id) { return energyParts(id) || (energyElementOk(id) ? [id] : []); }   // the elements an energy card is of: two, one, or none (NEUTRAL)
function energyCardOk(el) { return energyElementOk(el) || el === ENERGY_NONE || !!energyParts(el); }   // a card that can be held, decked and dealt: an element's, NEUTRAL, or a TWO IN ONE
function energyNeutralStart() { if (energyNeutralGiven || typeof energySacrificeOn !== "function" || !energySacrificeOn()) return false; energyNeutralGiven = true; energyAdd(ENERGY_NONE, ENERGY_NEUTRAL.start); return true; }   // (the Instinct game's alone: the 2D game's slots take none)
function energyLabel(el) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === el) : null, p = e ? null : energyParts(el); return e ? e.label : p ? energyLabel(p[0]) + "/" + energyLabel(p[1]) : "NO"; }
function energyColor(el) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === el) : null, p = e ? null : energyParts(el); return e ? e.color : p ? energyColor(p[0]) : "#cfd8e3"; }   // (a pair: its first element's, where only one colour can be drawn)
function energyCount(el) { return energyCardOk(el) ? Math.max(0, energyStock[el] | 0) : 0; }
function energyTotal() { let n = 0; for (const el in energyStock) n += energyCount(el); return n; }
function energyAdd(el, n, maker) {   // (maker: the company that printed them, js/cardmakers.js; none: plain ones)
    if (!energyCardOk(el)) return false; energyStock[el] = Math.max(0, energyCount(el) + (n | 0));
    if (n > 0 && energyMakerOk(maker, el) && el !== ENERGY_NONE) { const M = energyMakers[el] || (energyMakers[el] = {}); M[maker] = (M[maker] | 0) + (n | 0); }
    _energyMakersTrim(el); return true;
}
// WHO PRINTED THEM (the owner, 2026-12-26: "it depends on which pack you bought it from [...] you get energy cards from there that match that supplier"; 2026-12-28: "Can't tell in a fight"; docs/CARD-MAKERS.md §4b):
// how many of an element's cards each company printed, never more than you hold; the rest are plain (the starters', a robot's, a single from the shop, every one from before this). A LOOK ONLY: no rule reads it, and
// every company's pays the same. One spent for good is a plain one while there is one, then one of the company most of them are from.
let energyMakers = {};   // the run's: element id -> { a company's id: how many }
const ENERGY_MAKER_PLAIN = "double8";   // the look of one no company's pack gave (a new game's, one given or found, NEUTRAL): DOUBLE EIGHT's, who make the starter cards (js/decks.js STARTER_PACK). The agent's, provisional: one hand, one kind of card
function energyMakerOk(m, el) { return typeof m === "string" && typeof CARD_MAKERS !== "undefined" && Object.prototype.hasOwnProperty.call(CARD_MAKERS, m) && (el === undefined || cardMakerEls(m).indexOf(el) >= 0); }   // (el: and prints that element's. Since 2026-12-28 a company works in two or three, docs/CARD-REDESIGN.md §6.14)
function energyMakersOf(el) { return Object.entries(energyMakers[el] || {}).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]); }   // [[company, how many]], the most first
function _energyMakersTrim(el) { const M = energyMakers[el]; if (!M) return; let over = energyMakersOf(el).reduce((n, e) => n + e[1], 0) - energyCount(el); while (over > 0) { const k = energyMakersOf(el)[0][0]; if (--M[k] < 1) delete M[k]; over--; } if (!Object.keys(M).length) delete energyMakers[el]; }
function energyMakerTop(el) { const L = energyMakersOf(el); if (!L.length) return ""; return L[0][1] >= energyCount(el) - L.reduce((n, e) => n + e[1], 0) ? L[0][0] : ""; }   // the look of one card that stands for them all: the company most are from ("" when most are plain)
function energyMakerEach(el) { const out = []; for (const [m, n] of energyMakersOf(el)) for (let i = 0; i < n; i++) out.push(m); while (out.length < energyCount(el)) out.push(""); return out; }   // each card's company, one by one ("" a plain one)
// the elements you hold cards of, in the elements' order
function energyHeldElements() { return energyHeld().filter(energyElementOk); }   // the element cards you hold: what evolving can give up (never NEUTRAL, §9.31)
function energyOrder(more) {   // every energy card that could be listed, in order: the elements', then the pairs held (and any in `more`, a deck's), the Instinct game's alone (the slots take none)
    const els = (typeof ELEMENTS !== "undefined" ? ELEMENTS : []).map(e => e.id), at = id => { const p = energyParts(id); return els.indexOf(p[0]) * 100 + els.indexOf(p[1]); };
    return els.concat(energySacrificeOn() ? Array.from(new Set(Object.keys(energyStock).concat(more || []))).filter(id => energyParts(id)).sort((a, b) => at(a) - at(b)) : []);
}
function energyHeld() { return energyOrder().filter(el => energyCount(el) > 0); }

// ── A FOLLOWER'S SLOTS ──
function energyFor(f) { return !!f && f.isFollower === true; }
function energySlotCount(f) { return energySacrificeOn() ? 0 : f && f.evolved ? ENERGY.evolvedSlots : ENERGY.unevolvedSlots; }   // (none under EVOLVING BY SACRIFICE)
function energySlots(f) { const n = energySlotCount(f), e = f && Array.isArray(f.energy) ? f.energy : [], out = []; for (let i = 0; i < n; i++) out.push(energyElementOk(e[i]) || _energyTestOwn(f, e[i]) ? e[i] : null); return out; }   // (a copy)
// a TEST CHAMBER follower of an element not found yet (WATER, `unfound`; js/testchamber.js) holds cards of its own element in its slots (none exist anywhere else), so its moves and power are as a real one's
function _energyTestOwn(f, el) { return !!f && f.testChamber === true && !!f.evolved && el === f.element && typeof ELEMENTS !== "undefined" && ELEMENTS.some(e => e.id === el && e.unfound); }
function energyOwn(f) { return f && f.evolved ? energySlots(f).filter(x => x === f.element).length : 0; }   // its cards of its own element (evolved)
function energyFilled(f) { return f && f.evolved ? energySlots(f).filter(x => x).length : 0; }   // the cards in its slots, of any element (evolved): what unlocks its attacks
function energyPower(f) { if (!f || !f.evolved || f.isFollower !== true || energySacrificeOn()) return 1; const p = ENERGY.power; return p[Math.min(energyOwn(f), p.length - 1)]; }   // the share of its hits' elemental part it deals (its cards of its own element)
function _energyHandOn() { return typeof cardBattleEnergyOn === "function" && cardBattleEnergyOn(); }   // (ENERGY IN THE HAND, js/cardbattle.js: in a battle with it, the attacks are paid in energy, not opened by the slots)
function energyAltOpen(f) { return !f || !f.evolved || f.isFollower !== true || _energyHandOn() || energySacrificeOn() || energyFilled(f) >= ENERGY.altNeeds; }   // its second attack (an unevolved follower's BASH is not an element's: open)
function energyAlt2Open(f) { return !f || !f.evolved || f.isFollower !== true || _energyHandOn() || energySacrificeOn() || energyFilled(f) >= ENERGY.alt2Needs; }   // its extra attack, where its form has one (a form's moves after its first)
function energyUltOpen(f) { return !!f && !!f.evolved && (f.isFollower !== true || _energyHandOn() || energySacrificeOn() || energyFilled(f) >= ENERGY.ultNeeds); }   // its Ultimate (a follower's: with ENERGY.ultNeeds cards of its element)
function energyHybrids(f) { return f && f.evolved ? energySlots(f).filter(x => x && x !== f.element) : []; }   // the other elements whose hybrid attack it would have (none is designed yet)
// what an energy slot's card is for, in words: its element (unevolved), its next attack or a hybrid (evolved)
function energySlotRole(f, slot) {
    const s = energySlots(f), el = s[slot]; if (!el) return null;
    if (!f.evolved) return "ITS ELEMENT";
    const k = s.slice(0, slot + 1).filter(x => x).length, own = el === f.element, pw = own ? " · MORE " + energyLabel(f.element) + " POWER" : " · NO " + energyLabel(f.element) + " POWER (ANOTHER ELEMENT'S CARD)";
    const d = typeof evolvedDef === "function" ? evolvedDef(f) : null, extra = d && typeof evoMoveIds === "function" && evoMoveIds(d).length > 1;
    return (k === ENERGY.altNeeds ? "UNLOCKS ITS SECOND ATTACK" : k === ENERGY.alt2Needs ? (extra ? "UNLOCKS ITS EXTRA ATTACK" : "ONE MORE FOR ITS ULTIMATE") : k === ENERGY.ultNeeds ? "UNLOCKS ITS ULTIMATE" : "NOTHING MORE YET") + pw;
}

// an unevolved follower's element is its card's (none without one): set as the conversion sets one (js/conversion.js convertApply): the table of followers by element, the cards that stop fitting, the squad bar
function energySetElement(f, el) {
    if (!f) return false; el = energyElementOk(el) ? el : ENERGY_NONE;
    if (f.element === el) return false;
    f.element = el;
    if (typeof rebuildFollowerTable === "function") rebuildFollowerTable();
    if (typeof equipValid === "function") equipValid(f);
    if (typeof partyBarRender === "function") partyBarRender(true);
    return true;
}
// why this card cannot go in this slot (el null: take the card out), or null when it can
function energyWhyNot(f, slot, el) {
    if (!energyFor(f) || f.dead) return "FOLLOWERS ONLY";
    if (!(slot >= 0 && slot < energySlotCount(f))) return "NO SUCH SLOT";
    const cur = energySlots(f)[slot];
    if (el == null) return cur ? null : "EMPTY ALREADY";
    if (!energyElementOk(el)) return "NO SUCH CARD";
    if (cur === el) return "IN THIS SLOT ALREADY";
    if (energyCount(el) < 1) return "NO " + energyLabel(el) + " ENERGY CARD";
    return null;
}
// put a card from your stock in the slot, or take it out (el null): the card there before comes back to you. True when it changed.
function energyPut(f, slot, el) {
    if (energyWhyNot(f, slot, el)) return false;
    const s = energySlots(f), cur = s[slot];
    if (cur) energyAdd(cur, 1);
    if (el) energyAdd(el, -1);
    s[slot] = el || null; f.energy = s;
    if (!f.evolved) energySetElement(f, s[0]);   // (unevolved: its element is its card's)
    else if (typeof partyBarRender === "function") partyBarRender(true);
    if (f.evolved && f.alt && typeof evoMoveOf === "function" && !evoMoveOf(f)) { f.alt = null; f.altBoth = false; f._altWind = 0; f._altLive = null; }   // (its second attack locked again: back to its normal attack)
    return true;
}
// EXILE (js/party.js partyExile): every card in its slots comes back to your stock (the owner, 2026-11-09: "They come back to you")
function energyReturnAll(f) { if (!energyFor(f)) return 0; let n = 0; for (const el of energySlots(f)) if (el) { energyAdd(el, 1); n++; } f.energy = new Array(energySlotCount(f)).fill(null); return n; }
// EVOLVING (js/evolution.js evoCheck): the card in its slot is used up, its element is its own for good, and it has ENERGY.evolvedSlots empty slots
function energyEvolved(f) { if (!f) return; f.energy = new Array(ENERGY.evolvedSlots).fill(null); }
// a follower's slots full of its own element's cards, free (not from the stock): the title screen's crowd (js/attract.js) shows a form whole
function energyFill(f) { if (!energyFor(f) || !energyElementOk(f.element)) return; f.energy = new Array(energySlotCount(f)).fill(f.element); }
// a follower made without a card (a recruit) or with one (a bred egg's, free: not from the stock): its slots and element
function energyStart(f, el) {
    if (!energyFor(f)) return;
    if (f.evolved) { f.energy = energySlots(f); return; }
    if (energySacrificeOn()) { f.energy = []; if (f.team === "green") { if (energyElementOk(el)) energyAdd(el, 1); f.element = ENERGY_NONE; } return; }   // (EVOLVING BY SACRIFICE: no slot; the card it came with is yours, in the stock, and it has no element until you evolve it; a rival keeps its)
    f.energy = [energyElementOk(el) ? el : null]; f.element = f.energy[0] || ENERGY_NONE;
}

// ── EVOLVING BY SACRIFICE (see the top): why this follower cannot be evolved into this element's form now, or null when it can; and the deed ──
// THE CLASS IT EVOLVES INTO (the evolve room's class tabs, js/evolveroom.js; the owner, 2026-12-20: "You also need to be able to switch the different class types within this", and asked what a switch
// does, "Evolve into any class"): `role` (brawler, sniper, camper: js/commandcenter.js ATTACK_STYLES), when given, is the class whose form it takes; its class is that form's for good once it has
// evolved (as an evolved form's class always is: js/evolution.js). Without it, its own class, as before.
function _energyAs(f, role) { return f && role && role !== f.role && typeof ATTACK_STYLES !== "undefined" && ATTACK_STYLES.some(s => s.id === role) ? Object.assign({}, f, { role }) : f; }
function energyEvolveWhyNot(f, el, role) {
    if (!energySacrificeOn()) return "NOT THIS GAME";   // (with the slots, a follower evolves on its own at level ENERGY.evolveLevel with a card in its slot: js/evolution.js evoCheck)
    if (!energyFor(f) || f.dead || f.team !== "green") return "FOLLOWERS ONLY";
    if (f.evolved) return "EVOLVED ALREADY";
    if (typeof cardBattleActive === "function" && cardBattleActive()) return "NOT IN A BATTLE";   // (a battle under way, js/cardbattle.js; cardBattleOn is the game's rule, not a battle)
    { const hold = typeof circuitTutorialEvolveHold === "function" ? circuitTutorialEvolveHold(f) : null; if (hold) return hold; }   // (THE CIRCUIT'S TUTORIAL: no evolving till the Crystal's beat after battle 2, the owner, 2026-12-12: "Hold until the beat"; js/circuittutorial.js)
    if (!((f.level || 1) >= ENERGY.evolveLevel)) return "LV " + ENERGY.evolveLevel + " FIRST · LV " + (f.level || 1) + " NOW";   // (none since 2026-12-20: ENERGY.evolveLevel is the first level, AT ANY LEVEL above)
    if (el == null) return null;   // (asked only whether it is ready)
    if (!energyElementOk(el)) return "NO SUCH CARD";
    if (energyCount(el) < 1) return "NO " + energyLabel(el) + " ENERGY CARD";
    if (typeof evolutionForElement === "function" && !evolutionForElement(_energyAs(f, role), el)) return "NO " + energyLabel(el) + " FORM FOR " + (_energyAs(f, role) !== f ? "THAT" : "ITS") + " CLASS YET";
    return null;
}
function energyEvolveReady(f) { return !energyEvolveWhyNot(f, null); }   // (at any level, unevolved, yours, out of a battle: whether or not you hold a card)
// one card of the element given up for good; it takes that element and its form (js/evolution.js evoApply: the molt, its stats, EVOLVED over its head). True when it did.
function energyEvolve(f, el, role) {
    if (energyEvolveWhyNot(f, el, role)) return false;
    const d = typeof evolutionForElement === "function" ? evolutionForElement(_energyAs(f, role), el) : null; if (!d) return false;
    energyAdd(el, -1);
    energySetElement(f, el);
    if (_energyAs(f, role) !== f && d.role) f.role = d.role;   // (THE CLASS IT EVOLVES INTO: the form's, above)
    if (typeof evoApply === "function") evoApply(f, d); else f.evolved = d.id;
    f.energy = [];
    if (typeof partyBarRender === "function") partyBarRender(true);
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();   // (saved now: a card given up for good cannot be undone)
    return true;
}

// ── PACKS: a pack's `energy` cards (2 in Pack 1 and Series 2: js/cards.js), each of an element found, each element as likely; BLOOM's too once the purification module is installed and has run
//    (GROUND too once a save has had it: js/config.js elementCardsFound, GROUND's stage 5)
//    (build 2026-11-09vv; the owner, 2026-11-10: "Need to add Bloom energy cards ASAP": as BLOOM's other cards, js/cards.js equipBloomReady, and its breeding; until then BLOOM's came only with a bred egg or a conversion) ──
function energyPackPool() {
    const pool = typeof elementCardsFound === "function" ? elementCardsFound().filter(energyElementOk) : typeof elementsFound === "function" ? elementsFound().filter(energyElementOk) : [], bloom = typeof CONVERT !== "undefined" ? CONVERT.to : "blossom";
    if (typeof convertReady === "function" && convertReady() && energyElementOk(bloom) && pool.indexOf(bloom) < 0) pool.push(bloom);
    return pool;
}
// (maker: only of ITS elements, those of them that are found, each as likely; the owner, 2026-12-28, "Yes," to "limit each company's packs to its own elements". None of them found: any, so a pack is never short)
function energyPackRoll(rnd, n, maker) {
    rnd = rnd || Math.random; const all = energyPackPool(), own = maker && typeof cardMakerEls === "function" ? all.filter(el => cardMakerEls(maker).indexOf(el) >= 0) : [], pool = own.length ? own : all;
    if (!pool.length || !(n > 0)) return [];
    const out = []; for (let i = 0; i < n; i++) out.push(pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))]);
    return out;
}
// a TWO IN ONE pack's (GLYPH's): n cards, each any two different elements of those found, every pair as likely ("Any two, by chance"). Fewer than two found: single ones, so a pack is never empty
function energyPairRoll(rnd, n) {
    rnd = rnd || Math.random; const pool = energyPackPool(), pairs = []; for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) pairs.push(energyPairId(pool[i], pool[j]));
    if (!pairs.length) return energyPackRoll(rnd, n); const out = []; for (let i = 0; i < n; i++) out.push(pairs[Math.min(pairs.length - 1, Math.floor(rnd() * pairs.length))]); return out;
}
function energyPackDeal(rnd, n, maker) { const got = maker && typeof CARD_MAKERS !== "undefined" && CARD_MAKERS[maker] && CARD_MAKERS[maker].pair ? energyPairRoll(rnd, n) : energyPackRoll(rnd, n, maker); for (const el of got) energyAdd(el, 1, maker); return got; }   // (maker: the pack's company)

// ── SAVING: the run's stock (the run's save, js/facilitysave.js); a follower's slots (its record) ──
function energyReset() { energyStock = {}; energyMakers = {}; energyNeutralGiven = false; energyNeutralStart(); }   // NEW GAME (js/facilityplay.js facilityResetState, through equipReset): its NEUTRAL cards
function energySaveCollect() { const o = {}; for (const el in energyStock) if (energyCount(el) > 0) o[el] = energyCount(el); if (energyNeutralGiven) o._neutral = 1; if (Object.keys(energyMakers).length) o._makers = JSON.parse(JSON.stringify(energyMakers)); return o; }   // (_makers: who printed them; a save from before it has none, and an older build passes over it)
function energySaveApply(o) { energyStock = {}; energyMakers = {}; energyNeutralGiven = !!(o && typeof o === "object" && o._neutral); if (o && typeof o === "object") for (const el in o) if (energyCardOk(el) && Number.isFinite(o[el])) energyAdd(el, Math.min(999, Math.max(0, o[el] | 0))); if (o && typeof o === "object" && o._makers && typeof o._makers === "object") for (const el in o._makers) if (energyElementOk(el)) { const M = o._makers[el]; for (const m in (M && typeof M === "object" ? M : {})) if (energyMakerOk(m, el) && Number.isFinite(M[m]) && M[m] >= 1) { (energyMakers[el] = energyMakers[el] || {})[m] = Math.min(999, M[m] | 0); } _energyMakersTrim(el); } for (const el of _energyBack) energyAdd(el, 1); _energyBack.length = 0; energyNeutralStart(); }   // (and the cards that came back from the followers' slots as they were rebuilt before this: EVOLVING BY SACRIFICE, energyApplyRecord)
let _energyBack = [];   // (the followers are rebuilt before the run's stock is put back, js/facilityplay.js: the cards their slots gave back wait here for energySaveApply)
function energyRecord(f) { return energyFor(f) ? energySlots(f) : undefined; }
// a follower's slots from its record; a record from before energy cards (no `energy`): an unevolved follower loses its element, an evolved one keeps it with empty slots (the owner: "Start elementless", "Lock them too")
function energyApplyRecord(f, rec) {
    if (!energyFor(f)) return;
    if (energySacrificeOn()) { if (rec && Array.isArray(rec.energy)) for (const el of rec.energy) if (energyElementOk(el)) { energyAdd(el, 1); _energyBack.push(el); } f.energy = []; if (!f.evolved) f.element = ENERGY_NONE; return; }   // (EVOLVING BY SACRIFICE: the cards in its slots come back to your stock; an unevolved one has no element)
    if (rec && Array.isArray(rec.energy)) { f.energy = rec.energy.slice(0, energySlotCount(f)).map(x => energyElementOk(x) ? x : null); if (!f.evolved) f.element = f.energy[0] || ENERGY_NONE; return; }
    f.energy = new Array(energySlotCount(f)).fill(null);
    if (!f.evolved) f.element = ENERGY_NONE;
}

// ── ITS FACE (the card picker and a pack's reveal draw it as a card: js/cardsui.js; its kind, colour and no rarity: js/cards.js) ──
function energyCardOf(el, maker) {   // (maker: the company it is drawn as printed by, "" none; not said: the one most of yours are from)
    if (el === ENERGY_NONE) return { id: "energy:" + el, kind: "energy", el, name: energyLabel(el) + " ENERGY", rarity: null,   // (NEUTRAL: §9.31)
        text: "IN YOUR DECK FOR A BATTLE: PAYS ANY COST BUT ONE THAT ASKS AN ELEMENT'S OWN CARD · KEPT ON A NEUTRAL FOLLOWER: +10% TO ITS BASIC HIT · IT CANNOT EVOLVE A FOLLOWER" };   // (the +10%: the owner, 2026-12-07, "All all approved")
    const two = energyParts(el);   // (TWO IN ONE: GLYPH's, whoever is asked for; nobody else makes one)
    if (two) return { id: "energy:" + el, kind: "energy", el, maker: "glyph", name: energyLabel(el) + " ENERGY", rarity: null, text: "IN YOUR DECK FOR A BATTLE: ONE ENERGY THAT PAYS AS " + two.map(energyLabel).join(" OR AS ") + " · MATCHES A FOLLOWER OF EITHER: +10% TO ITS BASIC HIT · IT CANNOT EVOLVE A FOLLOWER" };
    if (!energyElementOk(el)) return null;
    return { id: "energy:" + el, kind: "energy", el, maker: maker === undefined ? energyMakerTop(el) : energyMakerOk(maker) ? maker : "", name: energyLabel(el) + " ENERGY", rarity: null,
        text: energySacrificeOn() ? "IN YOUR DECK FOR A BATTLE: " + energyLabel(el) + " FOR AN ATTACK · GIVEN UP FOR GOOD: A FOLLOWER AT ANY LEVEL EVOLVES INTO ITS " + energyLabel(el) + " FORM"
            : energyLabel(el) + " FOR AN EGG: IT EVOLVES WITH IT AT LV " + (typeof EVOLVE_LEVEL === "number" ? EVOLVE_LEVEL : 8) + " (USED UP) · " + energyLabel(el) + " FORMS: THEIR NEXT ATTACK" };
}
// AN ENERGY'S SMALL PICTURE, wherever one is drawn as a gem or a chip: its element's icon; a TWO IN ONE both of its, side by side, on a ground of both colours (the class "duo", game.html; energyDuo)
function energyIcon(id, px, col) {
    if (typeof iconSVG !== "function" || typeof ELEMENT_ICON === "undefined") return ""; const p = energyParts(id), one = (el, c, s) => iconSVG(ELEMENT_ICON[el] || el, c, s); if (!p) return one(id, col || "#ffffff", px);
    const bare = el => one(el, col || "#ffffff", 24).replace(/^<svg[^>]*>|<\/svg>$/g, ""); return '<svg class="ix-icon ix-duo" data-ix="duo" width="' + Math.round(px * 1.8) + '" height="' + px + '" viewBox="0 0 44 24" aria-hidden="true"><g>' + bare(p[0]) + '</g><g transform="translate(20 0)">' + bare(p[1]) + "</g></svg>";
}
function energyDuo(id) { const p = energyParts(id); return p ? { cls: " duo", css: ";--e2:" + energyColor(p[1]) } : { cls: "", css: "" }; }
function energyCardEl(id) { return typeof id === "string" && id.indexOf("energy:") === 0 ? id.slice(7) : null; }

// ITS SYMBOLS (build 2026-11-10e; from the drafts of the squad member's card, the owner picking B: "B looks great and explains progression. Nice touch"): a small mark for each element (a flame, a bolt, a
// snowflake, a drop, a core, a swirl, a flower), for energy itself (a crystal with a spark: an empty slot) and for a slot locked, open or emptied, as SVG on a 24-unit square in the colour around it (currentColor)
const ENERGY_GLYPHS = {
    fire: '<path d="M12 2c.4 3.4-3.6 5-3.6 9 0 1.1.4 2 1 2.6-1.4-.4-2.4-1.6-2.6-3C5.4 12.3 5 14 5 15.3 5 19 8.1 22 12 22s7-3 7-6.7C19 9.6 13.9 7.4 12 2z"/>',
    electric: '<path d="M13.6 2 4.6 13.6h6.2L9.6 22l9.2-11.8h-6.2L13.6 2z"/>',
    ice: '<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 2.8v18.4M4 7.4l16 9.2M4 16.6l16-9.2"/><path d="M12 6.3 9.9 4.2M12 6.3l2.1-2.1M12 17.7l-2.1 2.1M12 17.7l2.1 2.1M7.1 9.2 4.2 8.4M7.1 9.2l-.8-2.9M16.9 14.8l2.9.8M16.9 14.8l.8 2.9M16.9 9.2l.8-2.9M16.9 9.2l2.9-.8M7.1 14.8l-.8 2.9M7.1 14.8l-2.9.8"/></g>',
    toxic: '<path d="M12 2.5S5.4 10.1 5.4 14.6a6.6 6.6 0 0 0 13.2 0C18.6 10.1 12 2.5 12 2.5z"/><circle cx="9.4" cy="14.8" r="1.7" fill="rgba(0,0,0,0.35)"/><circle cx="13.4" cy="17.6" r="1" fill="rgba(0,0,0,0.3)"/>',
    core: '<path d="M12 2.6 20.1 7.3v9.4L12 21.4l-8.1-4.7V7.3z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.6"/>',
    flux: '<path d="M12.2 11.4a1.3 1.3 0 1 1-1.6 1.5M10.6 12.9a3.6 3.6 0 1 1 5.1 1.9M15.7 14.8a6.2 6.2 0 1 1-1.9-9.6M13.8 5.2a8.8 8.8 0 0 1 6.3 9.9" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    blossom: '<path transform="rotate(0 12 12)" d="M12 11.4C8.6 10 7 6.9 8 4.2 8.8 2.2 10.9 1.6 12 3.1 13.1 1.6 15.2 2.2 16 4.2 17 6.9 15.4 10 12 11.4z"/><path transform="rotate(72 12 12)" d="M12 11.4C8.6 10 7 6.9 8 4.2 8.8 2.2 10.9 1.6 12 3.1 13.1 1.6 15.2 2.2 16 4.2 17 6.9 15.4 10 12 11.4z"/><path transform="rotate(144 12 12)" d="M12 11.4C8.6 10 7 6.9 8 4.2 8.8 2.2 10.9 1.6 12 3.1 13.1 1.6 15.2 2.2 16 4.2 17 6.9 15.4 10 12 11.4z"/><path transform="rotate(216 12 12)" d="M12 11.4C8.6 10 7 6.9 8 4.2 8.8 2.2 10.9 1.6 12 3.1 13.1 1.6 15.2 2.2 16 4.2 17 6.9 15.4 10 12 11.4z"/><path transform="rotate(288 12 12)" d="M12 11.4C8.6 10 7 6.9 8 4.2 8.8 2.2 10.9 1.6 12 3.1 13.1 1.6 15.2 2.2 16 4.2 17 6.9 15.4 10 12 11.4z"/><circle cx="12" cy="12" r="2.9" fill="rgba(0,0,0,0.4)"/>',   // (an open flower, as its element icon: the owner's pick, 2026-12-29)
    water: '<path d="M2.4 12.6Q5.4 4.4 12.4 4.2Q17.6 4.2 19.4 8.2Q15.8 6.8 13.6 9Q11.6 11.4 14.4 13.4Q8.6 14.6 2.4 12.6z"/><path d="M2 17.2q2.5-2.2 5 0t5 0 5 0 5 0M2 21.4q2.5-2.2 5 0t5 0 5 0 5 0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',   // (WATER, stage 4: its element icon's crest and waves, js/icons.js; the agent's, PROVISIONAL)
    metal: '<path d="M8 11.4L9.6 4.6 11 2.8h4.6l1.6 5.2-.8 3.4z"/><path d="M2.2 21.6l1.6-6.8 1.4-1.8h4.6l1.6 5.2-.8 3.4z"/><path d="M13 21.6l1.6-6.8 1.4-1.8h4.6l1.6 5.2-.8 3.4z"/><path d="M9.6 4.6h4.6l2.2 6.8M3.8 14.8h4.6l2.2 6.8M14.6 14.8h4.6l2.2 6.8" fill="none" stroke="rgba(0,0,0,0.42)" stroke-width="1.2"/>',   // (three ingots, as its element icon: the owner's pick, 2026-12-29)
    rock: '<path d="M5.6 10.4L7 4.9l4.7-3 5 1.6 2.1 5.3-2.6 3.9-7.6.4z"/><path d="M1.4 19l1.7-3.9 4.9-1.4 3.4 1.9.4 4.2-2.8 2.6H3.4z"/><path d="M12.8 19.6l.9-4.2 4-1.7 3.7 1.8 1.2 4-2.6 2.9h-5.4z"/><path d="M7 4.9l5 1.9 4.7-3.3M12 6.8l-.6 6.3M3.1 15.1l3.8 1.7 4.5-1.2M6.9 16.8l-.3 5.6M13.7 15.4l3.9 1.4 3.8-1.3M17.6 16.8l-.3 5.6" fill="none" stroke="rgba(0,0,0,0.42)" stroke-width="1.1"/>',   // (a pile of three stones, as its element icon: the owner's pick, 2026-12-29)
    ground: '<path d="M2.6 19.8C2.4 14.6 5 10.4 9 8.6c2.6-1.2 5.6-1.3 8.2.1 3.4 1.8 4.9 5.6 4.4 11.1z"/><path d="M12.4 8.4l1.1 3.4-2 2.4 1.7 2.8-1 2.8M11.5 14.2l-3.8 1.9M13.2 17l3.9-1.6 1.6 1.8" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 22h20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>',   // (GROUND, stage 4: its element icon's cracked clod on a line of ground, js/icons.js; the agent's, PROVISIONAL)
    none: '<path d="M4 8 8 4.6h8L20 8l-4 3.4H8z"/><path d="M4 8v7.6L8 19.4h8l4-3.8V8l-4 3.4H8z" opacity="0.55"/><path d="M8 11.4v8M16 11.4v8" fill="none" stroke="currentColor" stroke-width="1.2"/>',   // NEUTRAL: a 3D hexagon (the owner, 2026-12-07; the agent's drawing)
    energy: '<path d="M12 1.8 18.8 9 12 22.2 5.2 9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 6.6 9.6 12.4h2.6l-1 4.6 3.4-6h-2.6z"/>',
    lock: '<path d="M7.5 11V8.2a4.5 4.5 0 0 1 9 0V11" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="5.5" y="11" width="13" height="10" rx="2"/>',
    open: '<path d="M7.5 11V8.2a4.5 4.5 0 0 1 8.7-1.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="5.5" y="11" width="13" height="10" rx="2"/>',
    out: '<path d="M12 14V3M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 14v6h14v-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
};
function energyGlyph(k, cls) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="' + (cls || "en-gl") + '">' + (ENERGY_GLYPHS[k] || ENERGY_GLYPHS.energy) + "</svg>"; }
