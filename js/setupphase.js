// ── SETUP (docs/INSTINCT-BATTLES.md §9.52; the owner, 2027-01-01: "a preliminary phase before you start planning out your attacks, so that both players have an opportunity to use cards that modify the
// battlefield. That way they're not planning something and then it gets immediately disrupted by a push or a pull card") ──
// A ROUND IS NOW   both hands are drawn, SETUP, both sides plan, the fight plays out.
// ITS CARDS        "Everything that changes the field": the cards that push, pull or swap creatures by themselves (UNDERTOW, VOID PULL, TIDAL SURGE, SWAP, PHASE SWAP, DUMP TRUCK), SMOKE BOMB and every RESONANCE.
//                  Played in SETUP or not at all ("No, setup only"). A push that is part of an attack (HEAVY BLOW) stays with the attack.
// WHO GOES FIRST   "Take turns going first": one round the robot, the next you; whoever is second can answer.
// WHAT IT COSTS    its energy, and no turn: the creature that played it can still attack, move or block. At most one a side a round ("No, but one card per side") till 2027-01-01: as many as each can pay for since, the sides in turn (below).
// SKIPPED          by itself when neither side has one it could play (the owner was told so); a side with none is passed over.
// THE AGENT'S, PROVISIONAL: the robot goes first in round 1; how long its card is shown; a card that is an attack of its own (QUAKE, CRUSHING TIDE, TREMOR STEP's slow) and one that moves only its own creature
// (STALK, SMOKE STEP) stay in the planning; your SETUP card cannot be taken back (the other side has answered it); not in the Circuit tutorial's two taught battles, whose rounds are scripted, where such a card plays as before;
// only on the uniform battle screen, the players' ("uniform"; true: everywhere; false: nowhere).
// AS MANY AS YOU CAN PAY FOR, THE SIDES IN TURN (the owner, 2027-01-01, by question box, of how many cards each side may play in SETUP now that more cards are SETUP's: "As many as you can
// pay for"; passed over: keep one a side; two a side; docs/INSTINCT-BATTLES.md §9.54). It was one card a side a round. Now the sides take turns, a card each, until both have stopped: you stop
// with END SETUP (or when you have nothing you could play), the robot when it has nothing it would play; a side that has stopped does not come back, the other goes on alone. `most`: a backstop, no
// side plays more than this in one SETUP whatever it can pay (the agent's, PROVISIONAL: so that nothing can go round for ever).
const SETUP = { robot: 120, seen: 70, after: 55, most: 6 };   // frames: the robot's card is seen (after a montage, less); yours, before what comes next
_cb.setup = null;   // { round, first: "you" | "foe", next: whose go comes next, passed: { you, foe } who has stopped, n: { you, foe } cards played in it, on: whose go it is, card: the card last played in it, by }
function cardSetupCard(C) { return !!C && !C.attack && !C.guard && !C.team && !!(C.res || C.haze || C.truck || C.phase || C.swap || (C.target && (C.pull || (C.line && C.push)))); }
// IN SETUP OR IN THE PLANNING (the owner, 2027-01-01, by question box, of eight more cards for SETUP, STALK, SMOKE STEP, TREMOR STEP, OVERCLOCK, PACE TRADE, HAIR TRIGGER, LATE BLOOM and BAIT,
// "Cards that move my own creature", "Cards that change the turn order", "BAIT": where they can be played, "SETUP or planning" (passed over: SETUP only; leave them as they are); and of a card
// that is a follower's turn today, played in SETUP: "It still uses its turn" (passed over: no turn for 1 more energy; no turn, same cost)). So each of these may be played in your go of SETUP,
// where the other side sees it and answers, or kept and played in the planning as before; either way it is the card it was: STALK, SMOKE STEP, TREMOR STEP and BAIT are still their follower's
// turn. OVERCLOCK and PACE TRADE are the cube's, as ever: nobody's turn.
// (Built the same day, "more set of cards sounds good": OVERCLOCK, and PACE TRADE, which in SETUP needs no orders: any two of yours standing, and the trade waits for the round; one of them then told to
// BLOCK holds no place to trade, and the card is spent.)
const SETUP_ALSO = { stalk: 1, smoke_step: 1, tremor_step: 1, hair_trigger: 1, late_bloom: 1, bait: 1, overclock: 1, pace_trade: 1 };
function cardSetupAlso(id) { return !!SETUP_ALSO[id]; }
function cardSetupRule() { const v = CARD_BATTLE.setup; return v === true || (v === "uniform" && typeof uniformOn === "function" && uniformOn()); }
function cardSetupOn() { return cardSetupRule() && cardBattleDeckOn() && _cbSpeedOn() && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }   // (is there a SETUP in this battle?)
function cardSetupYours() { const S = _cb.setup; return !!S && S.on === "you" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }   // (your go in it)
function cardSetupFirst() { return _cb.round % 2 ? "foe" : "you"; }
// NO SETUP JUST FOR THEM (found by the full run before the push, 2027-01-01: with STALK or BAIT in the hand every round opened on a SETUP of your own that had to be ended by hand, and
// the suites that play whole rounds stood still in it): a card that may ALSO be played in SETUP does not open one. You get a go in SETUP for a card that is SETUP's alone, as before; once a
// card has been played in this SETUP, by either side, the cards that may also be played there are yours to answer with. `also`: count them too. The agent's, PROVISIONAL.
function cardSetupMine(also) {   // the cards of yours that could be played in it now: of the hand, and ELSEWHERE's of the discard pile (NEVER HERE)
    const S0 = _cb.setup, T0 = _cb.turn, out = []; _cb.setup = Object.assign({}, S0, { on: "you" }); _cb.turn = { who: "you", t0: _cbF() };   // (asked as if it were your go: the robot's card may still be on the screen)
    try { const sq = _cbSquad().filter(f => f && _cbAlive(f)); for (const id of new Set(_cb.tc.hand)) if ((cardSetupCard(CARD_CHANCE[id]) || (also && cardSetupAlso(id))) && (CARD_CHANCE[id].team ? !_cbTeamWhy(id) : sq.some(f => cardBattleMayPlace(f, id, null)))) out.push(id);
        if (!out.length && typeof cardHereList === "function") for (const id of new Set(cardHereList(_cb))) { if (!cardSetupCard(CARD_CHANCE[id]) || !cardHereUp(_cb, id)) continue; try { if (sq.some(f => cardBattleMayPlace(f, id, null))) out.push(id); } finally { cardHereBack(_cb); } }
    } finally { _cb.setup = S0; _cb.turn = T0; } return out;
}
function cardSetupBegin() {   // a round begins, both hands dealt (js/cardbattle.js _cbYourTurn): true while SETUP holds the planning back
    _cb.setup = null; if (!cardSetupOn()) return false; _cb.foePlan = new Map(); if (typeof circuitSetupDraw === "function") circuitSetupDraw();
    _cb.setupShort = _cbSetupShort();
    const first = cardSetupFirst(); _cb.setup = { round: _cb.round, first, next: first, passed: { you: false, foe: false }, n: { you: 0, foe: 0 }, on: null, card: null, by: null }; return !_cbSetupNext(true);
}
// SETUP PASSED YOU BY, AND WHY (the novice's play test, 2027-01-02, docs/HOTFIX-SCHEDULE.md: his only card said ONLY IN SETUP, BEFORE YOU PLAN, two rounds running, and no SETUP had come; it took him till the
// third to guess that it wanted energy): a card of SETUP's own that you could not pay for as the round began, by its energy; in the planning the card says it needed that. The words the agent's, PROVISIONAL.
function _cbSetupShort() {
    const S0 = _cb.setup, T0 = _cb.turn, out = new Map(); _cb.setup = Object.assign({}, S0, { on: "you" }); _cb.turn = { who: "you", t0: _cbF() };
    try { const sq = _cbSquad().filter(f => f && _cbAlive(f)); for (const id of new Set(_cb.tc.hand)) { const C = CARD_CHANCE[id]; if (!C || !cardSetupCard(C)) continue;
        const why = C.team ? [_cbTeamWhy(id)] : sq.map(f => { const c = cardBattleCards(f).find(q => q.kind === "chance" && q.id === id && q.hand); return c && !c.ready ? c.why : ""; }), m = why.length && why.every(w => /^NEEDS \d+ ENERGY/.test(w || "")) ? /^NEEDS (\d+) ENERGY/.exec(why[0]) : null; if (m) out.set(id, +m[1]); }
    } catch (e) { out.clear(); } finally { _cb.setup = S0; _cb.turn = T0; } return out;
}
function _cbSetupNext(quiet) {   // the next side with something to play; true when both have stopped, and the planning begins (quiet: the caller begins it)
    const S = _cb.setup; if (!S) return true;
    for (let k = 0; k < 4 && !(S.passed.you && S.passed.foe); k++) { const who = S.passed[S.next] ? (S.next === "you" ? "foe" : "you") : S.next, other = who === "you" ? "foe" : "you"; S.on = null; if (!_cb.foes.some(_cbFoeOk)) break;
        if (who === "you") { const begun = S.n.you + S.n.foe > 0;
            if (S.n.you < SETUP.most && !begun && !S.passed.foe && !cardSetupMine(false).length && cardSetupMine(true).length) { S.next = other; continue; }   // (only cards that may ALSO be played here, and nothing played yet: the robot's go first; you answer if it plays)
            if (S.n.you >= SETUP.most || !cardSetupMine(begun).length) { S.passed.you = true; S.next = other; continue; }   // (nothing you could play: you have stopped)
            S.on = "you"; S.next = other; _cb.turn = { who: "you", t0: _cbF() }; if (typeof player !== "undefined" && player) _cb.popPick = player; _cbRefresh(); return false; }
        const P = S.n.foe < SETUP.most && typeof circuitSetupPlay === "function" ? circuitSetupPlay() : null; if (!P) { S.passed.foe = true; S.next = other; continue; }   // (nothing it would play: it has stopped)
        S.n.foe++; S.on = "foe"; S.next = other; S.card = P.name; S.by = "foe"; _cb.turn = { who: "setup", t0: _cbF(), until: _cbF() + SETUP.robot, mz: [P.u, P.id, "foe"] }; _cbRefresh(); return false; }
    _cb.setup = null; _cb.turn = { who: "you", t0: _cbF() }; if (!quiet) { _cbPlanBegin(); _cbRefresh(); } return true;
}
function cardSetupTick(T, f0) {   // (js/cardbattle.js _cbTurnTick) true while SETUP holds the turn
    const S = _cb.setup; if (!S || _cb.playing) return false; if (T.who === "setup") { if (T.mz) { const m = T.mz; T.mz = null; if (typeof montageSetup === "function" && montageSetup(m[0], m[1], m[2])) T.until = Math.min(T.until, f0 + SETUP.seen); }   // (its card's montage: js/montage.js)
        if (f0 >= T.until) _cbSetupNext(); return true; } return S.on === "you";
}
// END SETUP IS NOT END TURN (the owner, 2027-01-01: "make it clear that it is the set up that you're not ending your turn whenever you hit" it): the button reads END SETUP in your go of SETUP (it read DONE,
// on END TURN's own button: js/battleui.js), the banner under SETUP says BEFORE YOUR TURN and what the button does, and as it is pressed the banner says that your turn now begins. The words the agent's, PROVISIONAL.
function cardSetupDone() { if (!cardSetupYours()) return false; if (typeof cardHereBack === "function") cardHereBack(_cb); _cb.say = null; _cb.setup.passed.you = true; _cbSetupNext(); if (!_cb.setup && _cb.turn && _cb.turn.who === "you") { _cb.say = { text: "SETUP ENDED \u00b7 NOW PLAN YOUR TURN", until: _cbF() + 150 }; _cbRefresh(); } return true; }   // (END SETUP: nothing more from you)
function cardSetupPlayed(C, f, id) {   // your card has done its work (js/cardbattle.js _cbTcPlace0)
    if (!cardSetupYours() || !(cardSetupCard(C) || cardSetupAlso(id))) return; const S = _cb.setup; S.on = "after"; S.card = C.name; S.by = "you"; S.n.you++;
    _cb.tcPlaced = _cb.tcPlaced.filter(r => !cardSetupCard(r.C) && !cardSetupAlso(r.id)); _cb.undo = (_cb.undo || []).filter(u => u.k !== "final"); _cb.turn = { who: "setup", t0: _cbF(), until: _cbF() + SETUP.after, mz: [f, id, "you"] };   // (not taken back; what you did with your energy still is)
}
function cardSetupRefuse(f, kind, id) {   // (js/cardbattle.js cardBattlePlay) anything else waits for the planning
    if (!cardSetupYours() || ((kind === "chance" || kind === "team") && (cardSetupCard(CARD_CHANCE[id]) || cardSetupAlso(id)))) return false;
    _cb.say = { text: "SETUP \u00b7 THAT COMES AFTER: TAP END SETUP", until: _cbF() + 120 }; _cbRefresh(); return true;
}
function cardSetupLight(cards) {   // (js/cardbattle.js cardBattleCards) which of a follower's cards are lit
    if (!cardSetupOn()) return; const yours = cardSetupYours() || !!(_cb.setup && _cb.setup.on === "you");
    for (const c of cards) { if (c.queued || c.placed) continue; const s = c.kind === "chance" && c.hand && cardSetupCard(CARD_CHANCE[c.id]), also = (c.kind === "chance" || c.kind === "team") && c.hand && cardSetupAlso(c.id), w = yours ? (s || also ? "" : "AFTER SETUP") : s ? "ONLY IN SETUP, BEFORE YOU PLAN" + (_cb.setupShort && _cb.setupShort.get(c.id) > 0 ? " \u00b7 IT NEEDED " + _cb.setupShort.get(c.id) + " ENERGY" : "") : "";   /* (also: in SETUP or in the planning, above) */ if (w) { c.ready = false; c.why = c.st = w; if (yours) c.setupHide = true; } else if (yours && (s || also) && c.ready) c.setupLit = true; }   // (setupHide: tucked away while it is your go in SETUP, below; setupLit: a card you can play in it now, lit: A MORE READABLE SETUP, below)
}
// A MORE READABLE SETUP (the owner, 2027-01-02: "make the full game HAVE A MORE READABLE SETUP PHASE, maybe it blurs the edges a little bit and I mean it'll only do this if you have a set up
// card and have the energy for it it should probably skip this phase if you don't have any cards that you can play but have it blur the edges and highlight your action cards or whatever cards
// that you can play"). In your go of SETUP: the field's edges are blurred a little and tinted (game.html, body.cb-setup-go: js/battleui.js sets the class with END SETUP's word; the phone's
// screen its own, js/phonebattle.js), and each card you can play in it now is lit (setupLit -> .cb-slit), the others tucked as before.
// WHEN THERE IS NO SETUP FOR YOU: already the rule, kept and now held by a test. Your go comes only for a card of SETUP's own that you could play this moment, paid for included
// (cardSetupMine asks the game's own dry run, cardBattleMayPlace, or a TEAM card's own reason); with none, SETUP passes you by and the planning begins.
// IN YOUR GO OF SETUP THE OTHER CARDS ARE TUCKED AWAY (the owner, 2027-01-01, of SETUP as it was: "it's just confusing i get locked into just using the tactics and team cards and I can't select attacks";
// asked what should be done: "1", picking an attack should not be a dead end; then "Attacks invisible", by question box "Hide attacks during SETUP"; then, of them gone altogether: "On the set up,
// phase should sort of tuck away the modify and other cards"): a follower's attack, MOVE and BLOCK cards and the hand's other cards were shown greyed, AFTER SETUP, as if they could be played. Each is
// TUCKED now (its card carries `cb-tuck`, js/cardbattle.js; the page's style drops it most of the way below the screen's edge, small and dim, and it takes no finger): only the cards that can be played
// in SETUP stand up. They rise again the moment the planning begins. Nothing of the rules changes. How far down, how small and how dim: the agent's, PROVISIONAL.
function cardSetupShown(c) { return !(c && c.setupHide); }
function cardSetupWords(T) {   // the banner's: "", or SETUP's
    const S = _cb.setup; if (!S || _cb.phase !== "on" || !T) return ""; const R = _cb.rob ? _cb.rob.name : "THE ENEMY";   // (short: the banner's line holds about 32 letters)
    if (T.who === "setup") return "SETUP \u00b7 " + (S.by === "foe" ? R : "YOU") + " \u00b7 " + S.card; return S.on === "you" ? "SETUP \u00b7 PLAY FIELD CARDS, OR END SETUP" : "";   /* (first, who went first, is told by whose card was shown: the line has room for what to do) */
}
