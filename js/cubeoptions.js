// THE CUBE'S OPTIONS (build 2026-11-17gf; docs/INSTINCT-BATTLES.md §5d, §9.10; docs/DEALT-CARDS.md §6.4.65 to 68, §6.4.72; the owner, 2026-12-04: "each class is gonna have a few different
// options based on [...] instinct [...] the player gets to choose them [...] beforehand"; "It's like a little Quartet of cards that the player can open up if they click the robots head it
// basically takes the action of a playing a card for your turn"; "The player has a total of four options, but only the options that are available are selectable like some require high momentum
// to activate and each of them require energy, but the energy is the energy from the robot itself the three power levels"; "Six, pick four"; "Three for the battle"; "Any time, once a round";
// 2026-12-05: "let's build the next part of the player cards"). With the deck and the planned turn (the Instinct game):
//   THE FOUR     your class's six options, four of them brought (CUBE_LOADOUT; never chosen: the four of the lowest Instinct levels). They are the cube's own cards, in YOUR column of the pop-up
//                and at the fan's right end, in place of SHOOT, SMASH, the serum and the Conduit cards.
//   THE LEVEL    an option can be played once the squad's Instinct level has reached its own (0: from the first round).
//   THE POWER    three power points a battle, full at its start, never refilled in it; an option costs 1 or 2.
//   ONCE A ROUND one option a round, at any time in your round: the cube's one action (_cb.youActed), which SHUFFLE shares.
// The six of each class are the owner's choice; their Instinct levels, costs and every number are the agent's, kept for the first build (the owner: "Go with the draft"). THE AGENT'S READINGS,
// provisional: BACKUP takes back the tactic card played last; SALVAGE discards the hand's first tactic card (an energy card when there is none, ONE HAND, 2026-12-25); UPLINK's one more card a round is a tactic card; SAMPLE draws tactic and energy cards in
// turn; ADAPT keeps off every harmful status the follower has had since the battle began. NOT BUILT: the class screen where four are chosen (cubeLoadoutSet
// is its hook); what a worn Player card does to an option (§5e); the Challengers' own options (FACILITY-CIRCUIT.md §2.11); nothing hurting the cube outside a battle (DEALT-CARDS.md §6.4.68).
// THE GAMBLER'S SIX (build 2026-11-17ig; the owner, 2026-12-06: "Let's redesign the Gamblers class cards", the gun gone with the Gunslinger: INSURANCE, HOT STREAK, ALL IN, WHEEL OF FORTUNE,
// HOUSE EDGE and JACKPOT chosen from the agent's drafts, "Some risk is fine", then "Build it"; SHOOT, QUICK DRAW, COVERING FIRE, PIN DOWN, BOUNTY and SHOWDOWN removed). Their names and words
// are the owner's picks; every level, cost and number the agent's, PROVISIONAL. THE AGENT'S READINGS: "this round" is your round and the enemies' turn after it; ALL IN only with all 3 power
// left (so the first the cube plays); HOT STREAK's cards come with your next round's hand (a card drawn in the play-out would be discarded with the hand as the enemies' turn begins), a tactic
// card each, an energy card when the deck has none, for an enemy whose last blow was yours; WHEEL OF FORTUNE's six prizes are as likely, and one that would do nothing (nobody hurt, the top
// Instinct level, no card left, only bosses to stun) passes to the next; JACKPOT's reels each land on one of your followers and show its element, and three alike bring every follower of that
// element to its Ultimate's cost; HOUSE EDGE is a misfortune (INSTINCT-BATTLES.md §5c) on every enemy for the round: its block and a robot's form's status roll; the cube's own 20 damage is
// not doubled by ALL IN. Their symbols are borrowed (below); proper pictures are a later pass.
// The switch CARD_BATTLE.cubeOptions off, the cube's cards are as they were.
const CUBE_POWER = 3;
const CUBE_OPTIONS = {
    // THE GAMBLER (its id still "gunslinger")
    insurance:        { cls: "gunslinger", name: "INSURANCE", level: 1, cost: 1, aim: "ally", fx: "One of yours: if it would fall this round, it is left at 1 health instead." },
    hot_streak:       { cls: "gunslinger", name: "HOT STREAK", level: 2, cost: 1, aim: "none", fx: "This round, each enemy one of yours defeats draws you a card (it comes with your next hand)." },
    all_in:           { cls: "gunslinger", name: "ALL IN", level: 3, cost: 3, aim: "none", mult: 2, fx: "Takes all 3 power: the cube plays nothing more this battle. This round every hit your squad lands does double." },
    wheel_of_fortune: { cls: "gunslinger", name: "WHEEL OF FORTUNE", level: 4, cost: 2, aim: "none", prizes: ["heal", "energy", "draw", "stun", "instinct", "damage"], heal: 0.25, draw: 3, dmg: 20, turns: 1,
                        fx: "Spin for one of six prizes: your squad heals a quarter, +1 energy each, draw 3, every enemy STUNNED, +1 Instinct level, or 20 damage to every enemy." },
    house_edge:       { cls: "gunslinger", name: "HOUSE EDGE", level: 4, cost: 2, aim: "none", cut: 0.25, fx: "This round every enemy's rolls (its block, its statuses) are 25 points less likely." },
    jackpot:          { cls: "gunslinger", name: "JACKPOT", level: 5, cost: 2, aim: "none", reels: 3, fx: "Three reels, each one of your followers' elements: each gets 1 energy for every reel showing its own. Three alike: its Ultimate is ready." },
    // TECHNOMANCER
    transfer:      { cls: "technomancer", name: "CONVERTER", level: 1, cost: 1, aim: "ally", fx: "All the energy on one of yours turns into its own element." },   // (its id as it was; TRANSFER till 2026-12-28, the first's energy moved to the second: harvesting does that for free. The owner: "Change the element", "CONVERTER")
    backup:        { cls: "technomancer", name: "BACKUP", level: 2, cost: 1, aim: "none", fx: "The card you played last comes back to your hand." },
    capacitor:     { cls: "technomancer", name: "HOLD CHARGE", level: 2, cost: 1, aim: "none", fx: "Energy on your followers stays on them, free, when this round ends." },   /* (the words since 2026-12-28, ENERGY ON A CREATURE, js/cardbattle.js: nothing lapses now; what it stops is the round's end sending their energy to your bank or sticking it. It was: "Energy on your followers does not lapse when this round ends." THE AGENT'S, PROVISIONAL) */
    salvage:       { cls: "technomancer", name: "SALVAGE", level: 2, cost: 1, aim: "ally", gain: 2, fx: "Discard a card from your hand: one of yours gains 2 energy of its own element." },
    grid_link:     { cls: "technomancer", name: "GRID LINK", level: 3, cost: 1, aim: "none", supply: 3, fx: "Each of your next 3 rounds starts with 1 more energy in your bank." },
    uplink:        { cls: "technomancer", name: "UPLINK", level: 4, cost: 2, aim: "none", fx: "For the rest of the battle your hand holds one more card and you draw one more each turn." },
    // MUTATOR
    sample:        { cls: "mutator", name: "SAMPLE", level: 1, cost: 1, aim: "none", most: 3, fx: "Draw a card for each harmful status on the enemies (3 at most)." },
    ground:        { cls: "mutator", name: "EARTHING", level: 2, cost: 1, aim: "ally", fx: "One of yours: every harmful status on it is gone." },
    regrow:        { cls: "mutator", name: "REGROW", level: 2, cost: 1, aim: "ally", heal: 0.25, fx: "One of yours heals a quarter of its health." },
    adapt:         { cls: "mutator", name: "ADAPT", level: 2, cost: 1, aim: "ally", fx: "One of yours cannot be given any status it has already had this battle." },
    catalyst:      { cls: "mutator", name: "CATALYST", level: 3, cost: 1, aim: "none", turns: 1, fx: "Every harmful status on the enemies lasts one turn longer." },
    evolve:        { cls: "mutator", name: "EVOLVE", level: 5, cost: 2, aim: "none", off: true, fx: "Nothing for now: its extra card a round was dropped (2026-12-19); what it does next is open." },   // (the owner, 2026-12-19: "Drop the extra card"; the Instinct upgrade it gave is gone with the choice: docs/OPEN-QUESTIONS.md)
    // TRICK CARDS (the owner, 2026-12-20: "the class cards and the trick cards are one and the same. Trick cards can be used by any class"; "one trick card that exists already is Dead Man's
    // Switch. Go ahead and create the trick card with the same specs and treat it like its own class, even though each class can use it"; asked: "Becomes trick only", "No attack, as before", "Takes a
    // class card's place", "Skull and crossbones"): a class of their own, "trick" (CUBE_TRICK), every class's (cubeOptionIds), one of the four brought in a class card's place. DEAD MAN'S SWITCH,
    // the deck card it was (js/cardbattle.js, the Dec 9-10 set) cut and paid back (js/decks.js TACTIC_CUT): dropped on one of yours, it makes no attack this turn, and till its next turn the enemy
    // that knocks it out falls too (js/cardbattle.js _cbDmsArmed, cardBattleFelled); it pays 3 Instinct levels, as the card did, and no power. THE AGENT'S, PROVISIONAL: no power; the cube's one
    // card that round, as a class card; in the four brought before the class cards when none is chosen (cubeLoadout); the trick colour.
    dead_mans_switch: { cls: "trick", name: "DEAD MAN'S SWITCH", level: 4, cost: 0, instinct: 3, aim: "ally", dms: true, fx: "No attack this turn. Till its next turn, the enemy that knocks it out falls too." }   // (the deck card's own words; its 3 Instinct at the card's foot),
};
// NAMES THAT CLASHED (the card audit of 2026-12-21, the owner: "Rename the older ones"): CAPACITOR (the deck card keeps it) is HOLD CHARGE, GROUND (the element's name since 2026-12-11) is EARTHING; their
// ids, and so every save, as they were. THE AGENT'S, PROVISIONAL, for the owner (docs/OPEN-QUESTIONS.md)
CARD_BATTLE.cubeOptions = true;
// THEIR SYMBOLS (the owner, 2026-12-05: "Symbols now, art later"; "A look of their own"): each borrows a symbol the game already has (js/cardicons.js, game-icons.net, CC BY 3.0: the credit is on the
// CARDS screen), the nearest in meaning, as "option:<id>", on a plate in the class's colour. The choice of symbols is the agent's; proper pictures are a later pass.
const CUBE_OPTION_ICON = { insurance: "second_wind", hot_streak: "finisher", all_in: "gambler", wheel_of_fortune: "encore", house_edge: "sleight", jackpot: "lucky_draw",
    transfer: "charged_wiring", backup: "stacked_deck", capacitor: "capacitor_bank", salvage: "spare_parts_kit", grid_link: "prototype_x", uplink: "overclock_chip",
    sample: "ash_surgeon", ground: "static_lock", regrow: "regrowth_sac", adapt: "chitin_scale", catalyst: "mireblight", evolve: "attuned_core", dead_mans_switch: "dead_mans_switch" };   // (DEAD MAN'S SWITCH: the symbol it had as a deck card)
if (typeof CARD_ICONS !== "undefined") for (const id in CUBE_OPTION_ICON) { const from = CUBE_OPTION_ICON[id]; if (CARD_ICONS[from]) { CARD_ICONS["option:" + id] = CARD_ICONS[from]; if (typeof CARD_ICON_SOURCE !== "undefined") CARD_ICON_SOURCE["option:" + id] = CARD_ICON_SOURCE[from]; } }
var CUBE_LOADOUT = {};   // class -> the option ids chosen (unset: the four of the lowest levels). A `var`: in the players' one script (dist/conduit.js) js/decks.js's deckReset runs at its load, before this line, and reaches cubeLoadoutReset, which must find a name it can read
const _CUBE_HARM = ["burning", "bleeding", "poisoned", "stunned", "glitched", "asleep", "slowed", "soaked", "toxicWeakened", "defenseShredded", "blinded", "disoriented"];
// THE TRICK CLASS (above): its name and colour (not a class a player picks: js/classes.js CLASSES holds those); the agent's, provisional
const CUBE_TRICK = { cls: "trick", name: "TRICK", colour: "#ff5fd2" };
function cubeClsColour(cls) { return cls === CUBE_TRICK.cls ? CUBE_TRICK.colour : typeof classColour === "function" ? classColour(cls) : "#ffb347"; }
function cubeClsName(cls) { return cls === CUBE_TRICK.cls ? CUBE_TRICK.name : typeof className === "function" ? className(cls) : String(cls).toUpperCase(); }
function cubeOptionIds(cls) { if (!cls || cls === CUBE_TRICK.cls) return []; const ids = Object.keys(CUBE_OPTIONS); return ids.filter(id => CUBE_OPTIONS[id].cls === cls).concat(ids.filter(id => CUBE_OPTIONS[id].cls === CUBE_TRICK.cls)); }   // (a class's own, then the trick cards, every class's)
function cubeLoadout(cls) {   // the four brought: those chosen (four at most), the places left filled by the lowest levels of the rest
    const all = cubeOptionIds(cls), L = (CUBE_LOADOUT[cls] || []).filter((id, i, a) => all.indexOf(id) >= 0 && a.indexOf(id) === i).slice(0, 4);
    const tr = id => CUBE_OPTIONS[id].cls === CUBE_TRICK.cls ? 0 : 1;   // (a trick card first, then the lowest levels: the agent's, provisional)
    const rest = all.filter(id => L.indexOf(id) < 0).sort((a, b) => tr(a) - tr(b) || CUBE_OPTIONS[a].level - CUBE_OPTIONS[b].level || all.indexOf(a) - all.indexOf(b));
    return L.concat(rest).slice(0, Math.min(4, all.length));
}
function cubeLoadoutSet(cls, ids) { const all = cubeOptionIds(cls), ok = (ids || []).filter((id, i) => all.indexOf(id) >= 0 && ids.indexOf(id) === i); if (ok.length !== Math.min(4, all.length)) return false; CUBE_LOADOUT[cls] = ok.slice(); return true; }   // (exactly four of the class's own)
// THE CLASS SCREEN's taps (js/cardsui.js, the CARDS screen's tab named for your class; the owner, 2026-12-04: "On the class screen"; build 2026-11-17gk): an option brought is taken out; one not
// brought is put in while fewer than four are chosen. Only outside a battle. Fewer than four chosen: the places left are the lowest levels of the rest (cubeLoadout).
function cubeOptionChosen(cls) { const all = cubeOptionIds(cls); return (CUBE_LOADOUT[cls] || cubeLoadout(cls)).filter(id => all.indexOf(id) >= 0); }
function cubeOptionToggle(cls, id) {
    if (cubeOptionIds(cls).indexOf(id) < 0) return "NOT THIS CLASS'S"; if (typeof cardBattleActive === "function" && cardBattleActive()) return "NOT IN A BATTLE";
    const L = cubeOptionChosen(cls).slice(), i = L.indexOf(id);
    if (i >= 0) L.splice(i, 1); else { if (L.length >= 4) return "TAKE ONE OUT FIRST"; L.push(id); }
    CUBE_LOADOUT[cls] = L; return "";
}
function cubeLoadoutReset() { if (!CUBE_LOADOUT) return; for (const k in CUBE_LOADOUT) delete CUBE_LOADOUT[k]; }
function cubeLoadoutSave() { const o = {}; for (const k in CUBE_LOADOUT) o[k] = CUBE_LOADOUT[k].slice(); return o; }   // (saved with the run's decks: js/decks.js deckSaveCollect)
function cubeLoadoutApply(o) { cubeLoadoutReset(); if (!o || typeof o !== "object") return; for (const cls in o) { const all = cubeOptionIds(cls); if (!all.length || !Array.isArray(o[cls])) continue; CUBE_LOADOUT[cls] = o[cls].filter((id, i, a) => typeof id === "string" && all.indexOf(id) >= 0 && a.indexOf(id) === i).slice(0, 4); } }   // (anything odd in a record is read past)
function cubeOptionsInGame() { return CARD_BATTLE.cubeOptions === true && typeof decksInGame === "function" && decksInGame() && typeof playerClassKey !== "undefined" && !!playerClassKey && cubeOptionIds(playerClassKey).length > 0; }
function _cubeCls() { return typeof playerClassKey !== "undefined" && playerClassKey && typeof player !== "undefined" && player && !player.dead ? playerClassKey : null; }
function cubeOptionsOn() { return CARD_BATTLE.cubeOptions === true && typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && planOn() && !!_cubeCls() && cubeOptionIds(_cubeCls()).length > 0; }
function cubePower() { return _cb.cube ? _cb.cube.power : 0; }
function cubeOptionsBegin() { _cb.cube = { power: CUBE_POWER, pick: null, supply: 0, supplyAt: 0, noLapse: false, had: new Map(), adapt: new Set(), insured: new Set(), streak: 0, streakOn: new Set(), owed: 0, allIn: 0, edge: 0 }; }
function cubeIsOpen() { return !!(_cb.cube && _cb.cube.open); }
function cubeOpenSet(on) { if (_cb.cube) _cb.cube.open = !!on; }   // (the four shown in place of the hand: js/cardfan.js, YOU's plate tapped)
function cubeOptionsRound() {   // (a new round, before its draw: HOT STREAK's cards owed come first)
    const Q = _cb.cube; if (!Q) return; _cubeStreakPay(); Q.open = false; Q.pick = null; Q.insured.clear(); Q.streak = 0; Q.streakOn.clear();
    if (Q.owed > 0) { const n = _cubeDrawTactic(Q.owed); Q.owed = 0; if (n) _cb.say = { text: "YOU \u00b7 HOT STREAK \u00b7 " + n + (n === 1 ? " CARD" : " CARDS") + " IN YOUR HAND", until: _cbF() + 150 }; }
}
function cubeOptionsWords() { if (!cubeOptionsOn() || !_cb.cube) return ""; const n = cubePower(); return " · POWER " + "●".repeat(n) + "○".repeat(Math.max(0, CUBE_POWER - n)) + (_cb.cube.supply > 0 ? " · GRID LINK " + _cb.cube.supply : ""); }
function _cubeLevel() { return typeof instinctOn === "function" && instinctOn() && _cb.inst ? _cb.inst.level : (typeof INSTINCT !== "undefined" ? INSTINCT.start : 1); }
function _cubeWhy(id) {   // why an option cannot be played now, in words; "" when it can
    const O = CUBE_OPTIONS[id], Q = _cb.cube; if (!O || !Q) return "NOT YOURS";
    if (!_cb.turn || _cb.turn.who !== "you" || _cb.playing) return "NOT NOW";
    if (O.off) return "NOTHING FOR NOW";   // (EVOLVE, 2026-12-19: its effect dropped, open)
    if (_cubeLevel() < O.level) return "AT INSTINCT " + O.level;
    if (_cb.youActed) return "THE CUBE HAS ACTED";
    if (O.instinct > 0 && !(typeof instinctOn === "function" && instinctOn() && _cb.inst && _cb.inst.level - INSTINCT.start >= O.instinct)) return "NEEDS " + O.instinct + " INSTINCT";   // (a trick card's Instinct: never under the starting level)
    if (Q.power < O.cost) return Q.power > 0 && O.cost > 1 ? "NEEDS " + O.cost + " POWER" : "NO POWER LEFT";   // (ALL IN: all three, so the first the cube plays)
    return "";
}
function cubeOptionCards() {
    const cls = _cubeCls(), Q = _cb.cube, out = [];
    for (const id of cubeLoadout(cls)) { const O = CUBE_OPTIONS[id], why = _cubeWhy(id), on = !!Q && !!Q.pick && Q.pick.id === id, pay = O.instinct > 0 && !O.cost ? O.instinct + " INSTINCT" : "POWER " + O.cost;
        out.push({ kind: "option", id, tag: (O.level > INSTINCT.start ? "INSTINCT " + O.level : "FROM THE START") + " · " + pay, name: O.name, fx: O.fx, ready: !why, why, st: on ? "PICK SECOND" : why ? why : pay, col: cubeClsColour(O.cls), level: O.level, power: O.cost, trick: O.cls === CUBE_TRICK.cls }); }
    return out;
}
function _cubeDrawTactic(n) { return _cbPileDraw(_cb, n); }   // (ONE DECK, 2026-12-19: the deck's top cards, whatever they are, within the hand's cap, its Instinct level since 2026-12-20; it was: a tactic card each)
function _cubeYours(u) { return !!u && ((typeof player !== "undefined" && u === player) || (u.isFollower === true && u.team === "green")); }
function _cubeEl(g) { return g && g.element && g.element !== "none" ? g.element : null; }   // (a follower not yet evolved: no element, "none")
function _cubeBoss(e) { return !!(e && (e.isBoss || e.bossId || e.bossName)); }
function _cubeAlly(g) { return !!g && typeof player !== "undefined" && g !== player && _cbSquad().indexOf(g) >= 0 && !g.dead && g.health > 0; }
function _cubeNm(g) { return typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "IT"; }
function _cubeHarmOn(t) { let n = 0; for (const k of _CUBE_HARM) if (t[k] > 0) n++; if (t.frozen) n++; return n; }
function _cubeDraw(n) { return _cbPileDraw(_cb, n); }   // n cards off the top of the deck (ONE DECK, 2026-12-19; it was: a tactic card, an energy card, and so on in turn)
// what letting an option go here would do (js/cardbattle.js cardBattlePreview's words)
function cubeOptionTell(id, target) {
    const O = CUBE_OPTIONS[id]; if (!O || !cubeOptionsOn()) return null; const why = _cubeWhy(id); if (why) return { text: why, ok: "no" };
    if (O.aim === "foe") return target && _cb.foes.indexOf(target) >= 0 && _cbFoeOk(target) ? { text: O.name, ok: "now" } : null;
    if (O.aim === "ally") { if (!_cubeAlly(target)) return null; const P = _cb.cube.pick; if (O.pick === 2) return P && P.id === id ? (P.a === target ? { text: "PICK ANOTHER", ok: "no" } : { text: O.name + " · TO THIS ONE", ok: "now" }) : { text: O.name + " · THE FIRST", ok: "walk" }; return { text: O.name, ok: "now" }; }
    return { text: O.name, ok: "now" };
}
function cubeOptionPlay(id, target) {
    const O = CUBE_OPTIONS[id], Q = _cb.cube; if (!O || !Q || !cubeOptionsOn() || cubeLoadout(_cubeCls()).indexOf(id) < 0) return false;
    const say = w => { _cb.say = { text: "YOU · " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    const why = _cubeWhy(id); if (why) return why === "NOT NOW" ? false : say(O.name + " · " + why);
    const col = cubeClsColour(O.cls), FX = typeof elementEffects !== "undefined" ? elementEffects : null, FT = typeof floatingTexts !== "undefined" ? floatingTexts : null;
    const word = (t, w) => { if (FT && t) FT.push({ world: true, x: t.x, y: t.y, text: w, color: col, size: 13, life: 50, vy: -0.04 }); }, ring = (t, r) => { if (FX && t) FX.push({ type: "ring", x: t.x, y: t.y, radius: r || 0.8, color: col, life: 30 }); };
    const live = _cb.foes.filter(_cbFoeOk), E = _cb.en, T = _cb.tc;
    let foe = null, a = null, b = null, what = O.name;
    if (O.aim === "foe") { foe = target && live.indexOf(target) >= 0 ? target : _cbNearest(player, live); if (!foe) return say("NO ENEMY"); }
    if (O.aim === "ally") {
        if (!_cubeAlly(target)) return say("DROP " + O.name + " ON ONE OF YOURS");
        if (O.pick === 2) { const P = Q.pick && Q.pick.id === id && _cubeAlly(Q.pick.a) ? Q.pick : null;
            if (!P) { Q.pick = { id, a: target }; ring(target); return say(O.name + " · NOW THE SECOND"); }
            if (P.a === target) return say("PICK ANOTHER OF YOURS"); a = P.a; b = target; }
        else a = target;
    }
    // each option: false (with its words) when it would do nothing, so nothing is spent
    if (id === "insurance") { Q.insured.add(a); ring(a, 0.9); word(a, "INSURED"); what = "INSURANCE \u00b7 " + _cubeNm(a) + " CANNOT FALL THIS ROUND";
    } else if (id === "hot_streak") { Q.streak = _cb.round; Q.streakOn = new Set(live); what = "HOT STREAK \u00b7 A CARD FOR EACH ENEMY YOURS DEFEAT THIS ROUND";
    } else if (id === "all_in") { Q.allIn = _cb.round; for (const g of _cbSquad()) if (g && g !== player && _cbAlive(g)) ring(g, 0.7); what = "ALL IN \u00b7 EVERY HIT DOES DOUBLE THIS ROUND";
    } else if (id === "house_edge") { Q.edge = _cb.round; for (const e of live) { ring(e, 0.7); word(e, "HOUSE EDGE"); } what = "HOUSE EDGE \u00b7 THE ENEMIES' ROLLS " + Math.round(O.cut * 100) + " POINTS LESS LIKELY THIS ROUND";
    } else if (id === "wheel_of_fortune") {
        const sq = _cbSquad().filter(g => g && g !== player && _cbAlive(g)), I = _cb.inst, P = O.prizes;
        const can = { heal: sq.some(g => g.health < g.maxHealth), energy: sq.some(g => !!_cubeEl(g)), draw: T.pool.length > 0, stun: live.some(e => !_cubeBoss(e)),
            instinct: typeof instinctOn === "function" && instinctOn() && !!I && I.level < INSTINCT.top, damage: live.length > 0 };
        let k = Math.floor(_cbRnd() * P.length); for (let n = 0; n < P.length && !can[P[k]]; n++) k = (k + 1) % P.length;   // (a prize that would do nothing passes to the next)
        const prize = P[k]; if (!can[prize]) return say("NOTHING TO WIN"); let words = "";
        if (prize === "heal") { for (const g of sq) if (g.health < g.maxHealth && typeof healUnit === "function") { healUnit(g, g.maxHealth * O.heal, player); ring(g, 0.8); } words = "YOUR SQUAD HEALS A QUARTER"; }
        else if (prize === "energy") { for (const g of sq) if (_cubeEl(g)) { let on = E.on.get(g); if (!on) { on = []; E.on.set(g, on); } on.push(_cubeEl(g)); word(g, "+1 ENERGY"); } words = "+1 ENERGY EACH"; }
        else if (prize === "draw") words = _cubeDraw(O.draw) + " DRAWN";
        else if (prize === "stun") { const N = _cbTurnFrames(O.turns); let n = 0; for (const e of live) if (!_cubeBoss(e) && typeof applyStun === "function" && applyStun(e, N)) { n++; word(e, "STUNNED"); } words = n ? "EVERY ENEMY STUNNED" : "STUNNED"; }
        else if (prize === "instinct") { I.level++; I.ticks = I.level >= INSTINCT.top ? 0 : I.ticks; words = "+1 INSTINCT LEVEL \u00b7 ONE MORE CARD A ROUND"; }   // (2026-12-19: no upgrade to choose, the draw only)
        else { const src = { x: player.x, y: player.y, team: "green", element: null, isPlayer: true }; for (const e of live) if (typeof applyDamage === "function") applyDamage(e, O.dmg, src, null, false, false, typeof DMG_HIT_MAIN !== "undefined" ? DMG_HIT_MAIN : null); words = O.dmg + " DAMAGE TO EVERY ENEMY"; }
        if (FX) FX.push({ type: "ring", x: player.x, y: player.y, radius: 1.4, color: col, life: 40 }); what = "WHEEL OF FORTUNE \u00b7 " + words;
    } else if (id === "jackpot") {
        const sq = _cbSquad().filter(g => g && g !== player && _cbAlive(g) && _cubeEl(g)); if (!sq.length) return say("NO FOLLOWER WITH AN ELEMENT FOR THE REELS");
        const reels = []; for (let i = 0; i < O.reels; i++) reels.push(sq[Math.min(sq.length - 1, Math.floor(_cbRnd() * sq.length))].element);
        const three = reels.every(x => x === reels[0]) ? reels[0] : null;
        for (const g of sq) { const k = reels.filter(x => x === g.element).length; if (!k) continue; let on = E.on.get(g); if (!on) { on = []; E.on.set(g, on); } for (let i = 0; i < k; i++) on.push(g.element);
            if (three) { const need = typeof cardBattleCost === "function" ? cardBattleCost(g, "ult") : 0; while (on.length < need) on.push(g.element); word(g, "ULTIMATE READY"); } else word(g, "+" + k + " ENERGY"); ring(g, 0.8); }
        what = "JACKPOT \u00b7 " + reels.map(x => String(x).toUpperCase()).join(" \u00b7 ") + (three ? " \u00b7 THREE ALIKE!" : "");
    } else if (id === "transfer") {
        const on = E.on.get(a) || [], own = a.element || ENERGY_NONE, lab = typeof energyLabel === "function" ? energyLabel(own) : String(own).toUpperCase(), n = on.filter(el => !energyIs(el, own)).length;
        if (!on.length) return say(_cubeNm(a) + " HAS NO ENERGY TO CHANGE"); if (!n) return say("ALL ITS ENERGY IS " + lab + " ALREADY");
        const fr = _cbEnNwOf(a); for (let i = 0; i < on.length; i++) { const el = on[i]; if (energyIs(el, own)) continue; if (E.total && E.total[el] > 0) { E.total[el]--; E.total[own] = (E.total[own] || 0) + 1; } on[i] = own; }   /* (its cards are the new element's for the rest of the battle: they are discarded, and dug up, as that) */
        _cbEnNwSet(a, fr); if (typeof habitConvert === "function") habitConvert(a, own); if (typeof diceKitEnergy === "function") diceKitEnergy(a, own); ring(a, 1); word(a, n + " NOW " + lab); what = "CONVERTER \u00b7 " + n + " ENERGY ON " + _cubeNm(a) + " NOW " + lab;
    } else if (id === "backup") {
        let i = -1; for (let k = T.used.length - 1; k >= 0; k--) if (T.used[k] !== "shuffle") { i = k; break; } if (i < 0) return say("NO CARD PLAYED YET");
        const back = T.used.splice(i, 1)[0]; T.hand.push(back); what = "BACKUP · " + (typeof tacticDef === "function" && tacticDef(back) ? tacticDef(back).name : String(back).toUpperCase()) + " IS BACK";
    } else if (id === "capacitor") { Q.noLapse = true; what = "CAPACITOR · NO ENERGY LAPSES THIS ROUND";
    } else if (id === "salvage") {
        if (!a.element) return say(_cubeNm(a) + " HAS NO ELEMENT");
        const ti = T.hand.findIndex(x => x !== "shuffle"), one = typeof cardBattleOneHand === "function" && cardBattleOneHand(); if (ti < 0 && !(one && E.hand.length)) return say("NO CARD IN YOUR HAND TO DISCARD");   /* (a CARD only since 2026-12-20: the energy is in the bank, not the hand; it was a card, else an energy card) */
        if (ti < 0) E.used.push(E.hand.shift()); else T.used.push(T.hand.splice(ti, 1)[0]);   // (ONE HAND: with no tactic card, an energy card)
        let on = E.on.get(a); if (!on) { on = []; E.on.set(a, on); } for (let i = 0; i < O.gain; i++) on.push(a.element); ring(a); word(a, "+" + O.gain + " ENERGY");
    } else if (id === "grid_link") { Q.supply += O.supply; what = "GRID LINK · +1 ENERGY AT THE START OF YOUR NEXT " + Q.supply + " ROUNDS";
    } else if (id === "uplink") { T.draw++; what = "UPLINK · YOUR HAND HOLDS ONE MORE, ONE MORE DRAWN A TURN";   /* (THE HAND'S RAISES, 2026-12-20: its cap and its draw, js/cardbattle.js _cbHandRaise) */
    } else if (id === "sample") {
        let n = 0; for (const e of live) n += _cubeHarmOn(e); n = Math.min(O.most, n); if (!n) return say("NO STATUS ON THE ENEMIES"); what = "SAMPLE · " + _cubeDraw(n) + " DRAWN";
    } else if (id === "ground") {
        const L = _cbGroundList(a); if (!L.length) return say("NOTHING ON " + _cubeNm(a) + " TO GROUND");
        for (const k of L) a[k] = k === "frozen" ? false : 0; a.frozenEscapeChance = 0; a.toxicWeakenFactor = undefined; ring(a, 0.9); word(a, "GROUNDED");
    } else if (id === "regrow") {
        if (!(a.health < a.maxHealth)) return say(_cubeNm(a) + " IS NOT HURT"); if (typeof healUnit === "function") healUnit(a, a.maxHealth * O.heal, player); ring(a, 0.9);
    } else if (id === "adapt") { Q.adapt.add(a); ring(a, 0.9); word(a, "ADAPTED");
    } else if (id === "catalyst") {
        const N = _cbTurnFrames(O.turns); let n = 0; for (const e of live) for (const k of _CUBE_HARM) if (e[k] > 0) { e[k] += N; n++; } if (!n) return say("NO STATUS ON THE ENEMIES"); what = "CATALYST · " + n + (n === 1 ? " STATUS" : " STATUSES") + " A TURN LONGER";
    } else if (id === "evolve") {
        return say("EVOLVE · NOTHING FOR NOW");   /* (2026-12-19, the owner: "Drop the extra card": its one more card a round, and the upgrade before it, gone; refused by _cubeWhy before this) */
    } else if (id === "dead_mans_switch") {   // (TRICK CARDS, above: the deck card's effect, from the cube)
        if (_cbSpent(a)) return say(_cbTurnSay(a));   // (no attack this turn: its turn, so one whose turn is spent is refused)
        if (CARD_BATTLE.typed) { const W = _cbModsWaiting(a), k = Object.keys(W)[0]; if (k && _cbLastThing(a)) return say(_cbModsSay(W, k)); }   // (a MODIFY card waiting on its attack: not wasted)
        _cb.inst.level -= O.instinct; if (_cb.acted.has(a)) _cbSecondUse(a); _cb.acted.add(a); a._cbActWord = O.name; a._cbDms = _cb.round;
        ring(a, 0.9); word(a, "SWITCH ARMED"); what = O.name + " · " + O.instinct + " INSTINCT PAID · THE ENEMY THAT KNOCKS " + _cubeNm(a) + " OUT FALLS TOO";
        if (typeof _cbLogAdd === "function") _cbLogAdd("YOU · " + what, "tactic", { fx: O.fx });
    } else return false;
    if (typeof _cbUndoNote === "function") _cbUndoNote("final", { name: O.name });   // (UNDO, js/cardbattle.js: its work is done as it is played)
    Q.pick = null; Q.power -= O.cost; _cb.youActed = true; Q.open = false;   // (played: the hand comes back)
    _cb.say = { text: "YOU · " + what, until: _cbF() + 120 }; ring(player, 0.6); _cbRefresh(); return true;
}
// each frame of a battle: HOT STREAK's enemies defeated are counted; what each of yours has had is noted, and ADAPT keeps it off
function cubeOptionsTick() {
    const Q = _cb.cube; if (!Q || !cubeOptionsOn()) return;
    if (Q.streakOn.size) _cubeStreakPay();
    for (const f of _cbSquad()) { if (!f || f.dead) continue; let H = Q.had.get(f), ad = Q.adapt.has(f);
        for (const k of _CUBE_HARM) if (f[k] > 0) { if (ad && H && H.has(k)) f[k] = 0; else { if (!H) { H = new Set(); Q.had.set(f, H); } H.add(k); } }
        if (f.frozen) { if (ad && H && H.has("frozen")) f.frozen = false; else { if (!H) { H = new Set(); Q.had.set(f, H); } H.add("frozen"); } } }
}
// GRID LINK, A STEADY SUPPLY (the owner, 2026-12-28, "Steady supply": "For the next 3 rounds, your bank gains 1 extra energy at the start of each round"; till then it let any of yours pay with any other's
// energy for a round, which A FOLLOWER'S ENERGY INTO YOUR BANK made pointless): as each of the rounds begins, after its draw, 1 energy into the bank, of the squad's elements by turn (slot 1, 2, 3). THE
// AGENT'S, PROVISIONAL: whose element; with the bank full it goes to the hand, with that full too it is lost, and said; played again while it runs, 3 rounds more.
function cubeSupplyRound() {
    const Q = _cb.cube, E = _cb.en; if (!Q || !(Q.supply > 0) || !E) return; const L = _cbElOrder().filter(g => _cbAlive(g) && g !== (typeof player !== "undefined" ? player : null)); Q.supply--; if (!L.length) return;
    const el = L[(Q.supplyAt || 0) % L.length].element || ENERGY_NONE; Q.supplyAt = (Q.supplyAt || 0) + 1; const S = cardBattleStore(), left = Q.supply ? " \u00b7 " + Q.supply + (Q.supply === 1 ? " ROUND LEFT" : " ROUNDS LEFT") : ""; let to = "";
    if (S.on && S.room > 0) { _cbStoreOf(_cb).push(el); to = "YOUR BANK"; } else if (_cbHandRoom(_cb) > 0) { E.hand.push(el); to = "YOUR HAND"; }
    if (to) E.made[el] = (E.made[el] || 0) + 1; const w = to ? "GRID LINK \u00b7 +1 " + (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY TO " + to + left : "GRID LINK \u00b7 NO ROOM FOR ITS ENERGY" + left;
    _cb.say = { text: w, until: _cbF() + 150 }; _cbLogAdd(w, "you");
}
// HOT STREAK: each enemy of the round's that has fallen to one of yours (its last blow yours) owes a card, drawn as your next round begins
function _cubeStreakPay() {
    const Q = _cb.cube; if (!Q || !Q.streakOn.size) return;
    for (const e of Array.from(Q.streakOn)) if (e.dead || !(e.health > 0)) { Q.streakOn.delete(e); if (!_cubeYours(e.lastAttacker)) continue; Q.owed++;
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: e.x, y: e.y, text: "HOT STREAK \u00b7 +1 CARD", color: typeof classColour === "function" ? classColour(_cubeCls()) : "#ffe733", size: 12, life: 60, vy: -0.04 }); }
}
// THE GAMBLER'S OTHER HOOKS (each a no-op outside a battle and when its option is not on)
//   INSURANCE   js/helpers.js applyDamage: a blow that would fell one insured this round leaves it at 1 health
//   ALL IN      js/helpers.js applyDamage: this round every hit of your squad's on an enemy of the battle, double (the cube's own, WHEEL OF FORTUNE's 20, is not)
//   HOUSE EDGE  js/cardbattle.js _cbFoeBlocks and js/combat.js primaryStatusOnHit: this round each enemy's roll so many points less likely; at 0 or under it fails
function cubeInsured(t, dmg) {
    const Q = _cb.cube; if (!Q || !Q.insured.size || _cb.phase !== "on" || !Q.insured.has(t) || !(dmg >= t.health)) return dmg;
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "INSURED", color: typeof classColour === "function" ? classColour(_cubeCls()) : "#ffe733", size: 13, life: 60, vy: -0.04 });
    return Math.max(0, t.health - 1);
}
function cubeAllIn(src, t) { const Q = _cb.cube; return Q && Q.allIn && Q.allIn === _cb.round && _cb.phase === "on" && src && (typeof player === "undefined" || src !== player) && _cb.foes.indexOf(t) >= 0 && _cbSquad().indexOf(src) >= 0 ? CUBE_OPTIONS.all_in.mult : 1; }
function cubeFoeRollCut(a) { const Q = _cb.cube; return Q && Q.edge && Q.edge === _cb.round && _cb.phase === "on" && a && _cb.foes.indexOf(a) >= 0 ? CUBE_OPTIONS.house_edge.cut : 0; }
