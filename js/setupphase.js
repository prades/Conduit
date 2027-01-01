// ── SETUP (docs/INSTINCT-BATTLES.md §9.52; the owner, 2027-01-01: "a preliminary phase before you start planning out your attacks, so that both players have an opportunity to use cards that modify the
// battlefield. That way they're not planning something and then it gets immediately disrupted by a push or a pull card") ──
// A ROUND IS NOW   both hands are drawn, SETUP, both sides plan, the fight plays out.
// ITS CARDS        "Everything that changes the field": the cards that push, pull or swap creatures by themselves (UNDERTOW, VOID PULL, TIDAL SURGE, SWAP, PHASE SWAP, DUMP TRUCK), SMOKE BOMB and every RESONANCE.
//                  Played in SETUP or not at all ("No, setup only"). A push that is part of an attack (HEAVY BLOW) stays with the attack.
// WHO GOES FIRST   "Take turns going first": one round the robot, the next you; whoever is second can answer.
// WHAT IT COSTS    its energy, and no turn: the creature that played it can still attack, move or block. At most one a side a round ("No, but one card per side").
// SKIPPED          by itself when neither side has one it could play (the owner was told so); a side with none is passed over.
// THE AGENT'S, PROVISIONAL: the robot goes first in round 1; how long its card is shown; a card that is an attack of its own (QUAKE, CRUSHING TIDE, TREMOR STEP's slow) and one that moves only its own creature
// (STALK, SMOKE STEP) stay in the planning; your SETUP card cannot be taken back (the other side has answered it); not in the Circuit tutorial's two taught battles, whose rounds are scripted, where such a card plays as before;
// only on the uniform battle screen, the players' ("uniform"; true: everywhere; false: nowhere).
const SETUP = { robot: 120, seen: 70, after: 55 };   // frames: the robot's card is seen (after a montage, less); yours, before what comes next
_cb.setup = null;   // { round, first: "you" | "foe", left: [sides still to come], on: whose go it is, card: the card last played in it, by }
function cardSetupCard(C) { return !!C && !C.attack && !C.guard && !C.team && !!(C.res || C.haze || C.truck || C.phase || C.swap || (C.target && (C.pull || (C.line && C.push)))); }
function cardSetupRule() { const v = CARD_BATTLE.setup; return v === true || (v === "uniform" && typeof uniformOn === "function" && uniformOn()); }
function cardSetupOn() { return cardSetupRule() && cardBattleDeckOn() && _cbSpeedOn() && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }   // (is there a SETUP in this battle?)
function cardSetupYours() { const S = _cb.setup; return !!S && S.on === "you" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }   // (your go in it)
function cardSetupFirst() { return _cb.round % 2 ? "foe" : "you"; }
function cardSetupMine() {   // the cards of yours that could be played in it now: of the hand, and ELSEWHERE's of the discard pile (NEVER HERE)
    const S0 = _cb.setup, T0 = _cb.turn, out = []; _cb.setup = Object.assign({}, S0, { on: "you" }); _cb.turn = { who: "you", t0: _cbF() };   // (asked as if it were your go: the robot's card may still be on the screen)
    try { const sq = _cbSquad().filter(f => f && _cbAlive(f)); for (const id of new Set(_cb.tc.hand)) if (cardSetupCard(CARD_CHANCE[id]) && sq.some(f => cardBattleMayPlace(f, id, null))) out.push(id);
        if (!out.length && typeof cardHereList === "function") for (const id of new Set(cardHereList(_cb))) { if (!cardSetupCard(CARD_CHANCE[id]) || !cardHereUp(_cb, id)) continue; try { if (sq.some(f => cardBattleMayPlace(f, id, null))) out.push(id); } finally { cardHereBack(_cb); } }
    } finally { _cb.setup = S0; _cb.turn = T0; } return out;
}
function cardSetupBegin() {   // a round begins, both hands dealt (js/cardbattle.js _cbYourTurn): true while SETUP holds the planning back
    _cb.setup = null; if (!cardSetupOn()) return false; _cb.foePlan = new Map(); if (typeof circuitSetupDraw === "function") circuitSetupDraw();
    const first = cardSetupFirst(); _cb.setup = { round: _cb.round, first, left: first === "you" ? ["you", "foe"] : ["foe", "you"], on: null, card: null, by: null }; return !_cbSetupNext(true);
}
function _cbSetupNext(quiet) {   // the next side with something to play; true when none is left, and the planning begins (quiet: the caller begins it)
    const S = _cb.setup; if (!S) return true;
    while (S.left.length) { const who = S.left.shift(); S.on = null; if (!_cb.foes.some(_cbFoeOk)) break;
        if (who === "you") { if (!cardSetupMine().length) continue; S.on = "you"; _cb.turn = { who: "you", t0: _cbF() }; if (typeof player !== "undefined" && player) _cb.popPick = player; _cbRefresh(); return false; }
        const P = typeof circuitSetupPlay === "function" ? circuitSetupPlay() : null; if (!P) continue; S.on = "foe"; S.card = P.name; S.by = "foe"; _cb.turn = { who: "setup", t0: _cbF(), until: _cbF() + SETUP.robot, mz: [P.u, P.id, "foe"] }; _cbRefresh(); return false; }
    _cb.setup = null; _cb.turn = { who: "you", t0: _cbF() }; if (!quiet) { _cbPlanBegin(); _cbRefresh(); } return true;
}
function cardSetupTick(T, f0) {   // (js/cardbattle.js _cbTurnTick) true while SETUP holds the turn
    const S = _cb.setup; if (!S || _cb.playing) return false; if (T.who === "setup") { if (T.mz) { const m = T.mz; T.mz = null; if (typeof montageSetup === "function" && montageSetup(m[0], m[1], m[2])) T.until = Math.min(T.until, f0 + SETUP.seen); }   // (its card's montage: js/montage.js)
        if (f0 >= T.until) _cbSetupNext(); return true; } return S.on === "you";
}
// END SETUP IS NOT END TURN (the owner, 2027-01-01: "make it clear that it is the set up that you're not ending your turn whenever you hit" it): the button reads END SETUP in your go of SETUP (it read DONE,
// on END TURN's own button: js/battleui.js), the banner under SETUP says BEFORE YOUR TURN and what the button does, and as it is pressed the banner says that your turn now begins. The words the agent's, PROVISIONAL.
function cardSetupDone() { if (!cardSetupYours()) return false; if (typeof cardHereBack === "function") cardHereBack(_cb); _cb.say = null; _cbSetupNext(); if (!_cb.setup && _cb.turn && _cb.turn.who === "you") { _cb.say = { text: "SETUP ENDED \u00b7 NOW PLAN YOUR TURN", until: _cbF() + 150 }; _cbRefresh(); } return true; }   // (END SETUP: nothing more from you)
function cardSetupPlayed(C, f, id) {   // your card has done its work (js/cardbattle.js _cbTcPlace0)
    if (!cardSetupYours() || !cardSetupCard(C)) return; const S = _cb.setup; S.on = "after"; S.card = C.name; S.by = "you";
    _cb.tcPlaced = _cb.tcPlaced.filter(r => !cardSetupCard(r.C)); _cb.undo = (_cb.undo || []).filter(u => u.k !== "final"); _cb.turn = { who: "setup", t0: _cbF(), until: _cbF() + SETUP.after, mz: [f, id, "you"] };   // (not taken back; what you did with your energy still is)
}
function cardSetupRefuse(f, kind, id) {   // (js/cardbattle.js cardBattlePlay) anything else waits for the planning
    if (!cardSetupYours() || (kind === "chance" && cardSetupCard(CARD_CHANCE[id]))) return false;
    _cb.say = { text: "SETUP \u00b7 THAT COMES AFTER: TAP END SETUP", until: _cbF() + 120 }; _cbRefresh(); return true;
}
function cardSetupLight(cards) {   // (js/cardbattle.js cardBattleCards) which of a follower's cards are lit
    if (!cardSetupOn()) return; const yours = cardSetupYours() || !!(_cb.setup && _cb.setup.on === "you");
    for (const c of cards) { if (c.queued || c.placed) continue; const s = c.kind === "chance" && c.hand && cardSetupCard(CARD_CHANCE[c.id]), w = yours ? (s ? "" : "AFTER SETUP") : s ? "ONLY IN SETUP, BEFORE YOU PLAN" : ""; if (w) { c.ready = false; c.why = c.st = w; if (yours) c.setupHide = true; } }   // (setupHide: tucked away while it is your go in SETUP, below)
}
// IN YOUR GO OF SETUP THE OTHER CARDS ARE TUCKED AWAY (the owner, 2027-01-01, of SETUP as it was: "it's just confusing i get locked into just using the tactics and team cards and I can't select attacks";
// asked what should be done: "1", picking an attack should not be a dead end; then "Attacks invisible", by question box "Hide attacks during SETUP"; then, of them gone altogether: "On the set up,
// phase should sort of tuck away the modify and other cards"): a follower's attack, MOVE and BLOCK cards and the hand's other cards were shown greyed, AFTER SETUP, as if they could be played. Each is
// TUCKED now (its card carries `cb-tuck`, js/cardbattle.js; the page's style drops it most of the way below the screen's edge, small and dim, and it takes no finger): only the cards that can be played
// in SETUP stand up. They rise again the moment the planning begins. Nothing of the rules changes. How far down, how small and how dim: the agent's, PROVISIONAL.
function cardSetupShown(c) { return !(c && c.setupHide); }
function cardSetupWords(T) {   // the banner's: "", or SETUP's
    const S = _cb.setup; if (!S || _cb.phase !== "on" || !T) return ""; const R = _cb.rob ? _cb.rob.name : "THE ENEMY";   // (short: the banner's line holds about 32 letters)
    if (T.who === "setup") return "SETUP \u00b7 " + (S.by === "foe" ? R : "YOU") + " \u00b7 " + S.card; return S.on === "you" ? "SETUP \u00b7 1 FIELD CARD, OR END SETUP" : "";   /* (first, who went first, is told by whose card was shown: the line has room for what to do) */
}
