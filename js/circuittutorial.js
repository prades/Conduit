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
//   BATTLE 2 · THE NEXT CARRIER (beat "next")   the Ice Carrier (the agent's reading of "the next along": the Carrier nearest the Fire Carrier's area, the Experiment Lab's then; both in the Main Hallway since 2026-12-29): eggs, 2 against 2;
//                          from its round CIRCUIT_TUTORIAL.matches.next.evolveRound it evolves one of its eggs by an energy card (js/circuitcards.js _ccEvolve), and the Crystal says so.
//   ITS EGG (beat "egg2")  its egg, your choice of class: follower 3.
//   THE EVOLVE (beat "choose")   back at the Crystal: "Feed it this." with CHOOSE ITS EVOLUTION, which opens your first follower's roster card on CHOOSE ITS EVOLUTION (js/squadfly.js, build hi),
//                          the Crystal's cards there, one of each element with a form for its class; the one chosen is given and spent; "Better! Now you are ready." (beat "done"; "Better. Now you look like a contestant." till 2026-12-29).
//   Feeding it is not a must (the owner, 2026-12-07): evolved any way before or at the beat, the beat is passed.
//   WALKED AWAY FROM, IT CLOSES (the owner, 2026-12-11): a box that waits for you (a Carrier's eggs, the Crystal's CHOOSE ITS EVOLUTION) closes further than CIRCUIT_TUTORIAL.talk tiles from its
//                          speaker; the quest box says GO TALK TO it; back within talk - talkBack the box comes up again (Side Quest's talk has done the same since it was built: js/sidequest.js).
// NOT BUILT YET (§0): the first pack with Blaze, the begging scene (no begging to hook into), formations at the board, the Ultimate's pop-up.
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
    matches: { carrier: { robot: "carrier_fire", vs: 1, egg: "egg1", room: "THE MAIN HALLWAY" }, next: { robot: "carrier_ice", vs: 2, egg: "egg2", room: "THE MAIN HALLWAY", evolveRound: 2 } },
    place: "ruins",   // WHERE BOTH ARE FOUGHT (the owner, 2027-01-02, of the ancient ruins on a cliff: "Make the tutorial battles happen in this setting"): view3d/arenaplaces.js, through js/battlestage.js battleStageLook
    classes: ["brawler", "sniper", "camper"],   // an egg's class, your choice (the owner: "Your choice")
    // EVERY WORD OF THE TUTORIAL FOR A FIVE-YEAR-OLD (the owner, 2026-12-29: "Rerun the tutorial with dummy mode on, make it to where a 5 y/o can read and understand with the commands on
    // screen"; the agent's reading: gone through again as somebody who knows nothing, every line and every command on screen rewritten). The rule kept to: short sentences, small words, one
    // thing to do in a line, said as what your finger does (TAP, DRAG), and a button called by the very word that is on it (MOVE, END TURN, UNDO, JAB, DIE, ENERGY). The lines before it, many of
    // them approved word for word (2026-12-05, 12-12 and 12-26), are SUPERSEDED by that ask and kept in docs/FACILITY-CIRCUIT.md 0.U beside the new ones. THE NEW WORDS ARE THE AGENT'S,
    // PROVISIONAL. "Feed it this." is as it was (short already).
    lines: {
        open: ["Oh! A new face! Hello!",
               "I am the Crystal. This is my Circuit. We battle here!",
               "You have no followers yet. Come into the light!"],
        you: "?",
        three: "Here are three. Stand still. One will pick you!",
        go: "Now go to the Main Hallway. Find Toasty, the fire robot. Walk up to him to battle!",
        // THE AGENT'S DRAFTS, 2026-12-12 (the Carriers' eggs; listed for the owner line by line in FACILITY-CIRCUIT.md §0)
        // APPROVED word for word (the owner, 2026-12-12: lines 1, 2, 4, 5, 6 and 7 of FACILITY-CIRCUIT.md §0's draft lines; line 1 "Keep all 3 sentences"). Line 3 (the Crystal after the fire egg)
        // and line 10 (the refusing Crystal) were CUT the same day: after the fire egg no line, the quest box points the way
        picked: "It picked you! It is your follower now.",
        evolving: "Look! That egg got an energy card. It evolved! Yours will too, after this battle.",
        back: "You have three followers! Now come back to me.",
        ready: "You beat two robots! Now your first follower can evolve.",
        // THE CRYSTAL SAYS THE EGG LINES (the owner, 2026-12-26, asked what should happen with the Carriers' egg lines now that they are quiet: "The Crystal says it"; of the agent's two
        // versions: "Version A"): the Carriers' own (approved 2026-12-12: "A deal's a deal. One of my eggs is yours. Pick its class \u2014 Brawler, Mage, Technician. Quick, before I cool down!"
        // and "You cracked my eggs. Fair is fair: choose one, any class.") are SUPERSEDED: a Carrier says nothing at all in the tutorial
        gift: { carrier_fire: "You won! Toasty gives you an egg. Pick one: Brawler, Mage or Technician.",
                carrier_ice: "You won again! Pick one more egg." },
        // APPROVED word for word (the owner, 2026-12-05: "Yes lines good"); their moment moved after battle 2 (the owner, 2026-12-06: "Move it after battle 2")
        feed: "Feed it this.",
        better: "Better! Now you are ready.",
    },
    // HOLD UNTIL THE BEAT (the owner, 2026-12-12: "Hold until the beat"): in these beats no follower can be evolved, by any card or way, until the Crystal's evolve beat after battle 2 (circuitTutorialEvolveHold);
    // where you would try, this reason (the agent's words, PROVISIONAL)
    holdBeats: {},   // (LIFTED 2026-12-20, the owner: "Lift hold; keep level 8": a follower may evolve the moment you have it, tutorial or not; it was { carrier, egg1, next, egg2 })
    holdWhy: "NOT YET · THE CRYSTAL SAYS WHEN",
    // THE SCRIPTED LESSONS inside the two Carrier matches (the owner, 2026-12-05 and 06; FACILITY-CIRCUIT.md §0: the five-turn lesson "Split across both": battle 1 teaches moving, attacking and energy;
    // battle 2 planning a turn and shows the Carrier's egg evolving; the freeze with the lent COUNTER CUT, the owner, 2026-12-12: "Cut the freeze"; Instinct's step out till Instinct is rewritten,
    // the owner, 2026-12-12: "We're rewriting instincts effect on hand size"; the coaching at 1 health CUT, the owner: "Cut", no pause, the follower just cannot fall). The approved lines of the five
    // turns (2026-12-05, "Looks good") are not written in any document the agent can read (FACILITY-CIRCUIT.md §0, "A gap in this document"): the agent's drafts were vetted line by line instead
    // (the owner, 2026-12-12: every line below approved, L1 and L3 as changed); {SECOND} is the follower's second attack's name. The hints (the strip at the top in a battle) and the beeps (the
    // robot's readouts over its head: the owner, 2026-12-05, "the robot speaks only in beeps and short readouts") are the agent's, PROVISIONAL.
    lessons: {
        lines: {
            // THE REDESIGN, BATTLE 1 (the owner, 2026-12-26, of the agent's draft of sixteen lessons, FACILITY-CIRCUIT.md 0.T: "Looks good"; the undo button "Called undo"). {BASIC} and {SECOND}: the
            // follower's own attacks' names. pick and card: on the uniform battle screen only, where a follower's cards come up when you pick it (the owner: "You get to pick it").
            pick: "Tap your follower!",
            card: "This is its card. The top bar is its health. The bottom bar is its energy.",
            // LIKE A CHESS PIECE (the owner, 2026-12-29: "Give players a little hint or lesson on how to move their player like a chess piece and attack like a chess piece"): your follower itself
            // can be held on the floor and dragged: to a spot it can reach, its MOVE; onto an enemy, its attack (js/cardbattle.js: the creature lifted, MOVE HERE; A MOVE OVER AN ENEMY). Tried with
            // a real pointer in battle 1: both are taken, the attack with no follower picked first. So battle 1's MOVE and ATTACK lessons teach that way (till then: "Drag the MOVE card to a
            // glowing spot. Get close to the egg. Then tap END TURN." and "Now drag {BASIC} onto the egg. That is an attack! [...]"); its cards do the same, and the lessons take either. The
            // energy card and the second attack stay lessons of the cards. THE WORDS THE AGENT'S, PROVISIONAL.
            move: "Hold your follower and drag it to a glowing spot. It moves like a chess piece! Get close to the egg.",
            attack: "Now drag your follower onto the egg. It attacks, like a chess piece taking another! Each follower does one thing a turn.",
            energy: "See the ENERGY card in your hand? Drag it onto your follower.",
            energyThen: "Its energy bar filled up! Now drag {SECOND} onto the egg.",
            // (the approved line above is true only of a follower whose second attack costs energy. The tutorial's first follower is not evolved: its second attack is free and its bar has no
            // mark (found 2026-12-26). For it, the line below)
            // (THE OWNER'S, 2026-12-26, asked what the Crystal should say for it: "It should be like why haven't you evolved this already? He says act like it's evolved."; of the agent's three
            // wordings: "Version A". It SUPERSEDES the agent's "That's energy, riding on your follower. Once it evolves, its strong attacks will cost it. For now they're free: [...]")
            // (the agent's, PROVISIONAL, 2027-01-02, in place of "It has energy now! Time for a big attack. [...]": its second attack is 60% of its basic hit and free, so the play tester read the energy as doing nothing and the line as untrue)
            energyThenFree: "It has energy now! Energy helps it evolve and pays for strong attacks. Now try {SECOND}. Drag it onto the egg.",
            // LESSON 7, UNDO (the owner's idea, 2026-12-26: "Maybe you can write a tutorial about how you fudged up and you need to undo a move"; the line approved with the draft, "Looks good";
            // the button "Called undo"; built once UNDO was on main, build 2026-11-17wu). The approved line is one line, said in its two halves: the first before your MOVE, the second once it is ordered
            undoMove: "Now drag your follower back one spot.",
            undoTake: "Oops! My mistake, that was a bad spot. Tap UNDO to take it back.",   // (the Crystal owns it, 2027-01-02, PROVISIONAL: it ordered the move and then called it a bad one)
            undoDone: "All fixed! UNDO takes back what you did. It works until you tap END TURN. Now hit the egg!",
            free: "You can move, attack, use energy and undo. Now win the battle! I made your hits super strong.",   // (the strong hits: a landing blow fells an egg from here, circuitTutorialSpare; said since 2027-01-02, PROVISIONAL)
            freeNoUndo: "You can move, attack and use energy. Now win the battle! I made your hits super strong.",   // (where lesson 7 is not taught, off the uniform screen or with no hex to move to: no "clean save" to speak of; the agent's cut of the approved line)
            // LESSON 8b, TAP THE ENEMY (the owner, 2026-12-29, by question box: "First-battle hint": "The robot coaching your first battle says it in one line, and the enemy glows until you tap it."; the words
            // THE AGENT'S, PROVISIONAL): after the line above, where picking the enemy first is on (js/cardfan.js targetFirstOn)
            tap: "One more thing! Tap the egg. You will see your attacks for it.",
            // THE REDESIGN, BATTLE 2 (the owner, 2026-12-26: "Looks good"; FACILITY-CIRCUIT.md 0.T, lessons 9 to 16): a goal each time, nothing refused
            plan: "You have two followers now. Tap one and give it a card. Then do the other one. Then tap END TURN.",
            // (lesson 10's line till JAB changed, approved 2026-12-26: "A gift for the show: a few cards from my own sleeve. See MODIFY in your hand? Drop one on an attack and it hits like it
            // means it." SUPERSEDED: JAB is an ACT TWICE card now, the owner's the same day, and "three cards is enough": the lesson shows JAB. The line below THE AGENT'S, PROVISIONAL, to approve)
            lent: "A gift! New cards, yours to keep. Find JAB in your hand. Drag it onto a follower. It gets two goes this round, but it hits softer.",
            sets: "Too many cards? Tap a word above your cards, like ATTACKS. You see only those. Tap it again to see them all.",
            bank: "Is your hand full? Drag an ENERGY card onto your bank. It is saved there. You can still use it.",
            dice: "Round three! Every follower rolls a die. Tap your follower's card. Then tap DIE to see what it got.",
            instinct: "Each round you draw as many cards as your Instinct level. Move up and attack to grow it!",   // (the rule said outright, 2027-01-02, PROVISIONAL: the tester's hand went from five cards to two and nothing told him why)
            finish: "Now win the battle! I made your hits super strong. Knock out the eggs!",
        },
        hints: { pick: "TAP YOUR FOLLOWER", pickOne: "TAP A FOLLOWER", pickNext: "NOW TAP YOUR OTHER FOLLOWER", end: "NOW TAP END TURN", move: "HOLD YOUR FOLLOWER · DRAG IT TO A GLOWING SPOT", attack: "DRAG YOUR FOLLOWER ONTO THE EGG", undoMove: "DRAG YOUR FOLLOWER BACK ONE SPOT", undo: "TAP UNDO", tap: "TAP THE EGG", energy: "DRAG THE ENERGY CARD ONTO YOUR FOLLOWER", energyThen: "DRAG {SECOND} ONTO THE EGG",
            plan: "GIVE EACH FOLLOWER A CARD · THEN TAP END TURN", wait: "GIVE EACH FOLLOWER A CARD",
            lent: "DRAG JAB ONTO A FOLLOWER", sets: "TAP A WORD ABOVE YOUR CARDS", bank: "DRAG AN ENERGY CARD ONTO YOUR BANK", dice: "TAP YOUR FOLLOWER'S CARD · THEN TAP DIE",
            finish: "KNOCK OUT THE EGGS" },   // (finish: it said TOASTY'S EGGS in the ice Carrier's match too)
        beeps: { ask: "READY", start: "READY · LET'S BATTLE", evolve: "◆ ENERGY · EVOLVE", lost: "I LOST · YOU WIN" },   // (WHIRR · FULL POWER, BEEP? and ...BEEP? went with the freeze and the coaching, 2026-12-12)
        refuse: "\u25c6 FIRST: ",   // (an order the lesson does not want this turn: the banner says so, with the step's hint)
        finishBy: 7,                    // battle 2: the round the finish comes at the latest, whatever is still untaught (the agent's, PROVISIONAL; 4 till the redesign: its goals each get a round)
        // BATTLE 2'S GOALS, in order (lessons 10, 11, 12 and 14): each is the lesson of a round of yours till it is met, then the next comes at once; one not met in its round is passed, and one
        // that cannot be met now (no MODIFY card for an attack in the hand, no set to tap, no bank) is passed over. THE DICE's is round 3's, when every die rolls (the agent's, PROVISIONAL)
        goals: ["lent", "sets", "bank", "dice"],
        // THE LENT TEACHING DECK (the owner, 2026-12-26: "Lend a small teaching deck": HEAVY BLOW, GUARD BREAK, PERFECT BLOCK and FOCUS, lent for battle 2) is SUPERSEDED the same day by THE STARTER
        // PACK (the owner: "the beginning decks have [weak] cards that the tutorial can use to teach you everything and you keep those cards"; "The Crystal's gift before battle 2"): as battle 2
        // opens the Crystal gives you DOUBLE EIGHT's JAB, HUNKER and STEADY, two of each (js/decks.js starterPackGive), into your deck, and battle 2 is dealt from that deck of yours by the game's own
        // rule (the opening five, then your Instinct level a turn). They cost nothing, so no lesson's card is ever out of reach.
    },
    hints: { walk: "TAP THE FLOOR TO WALK", carrier: "GO TO THE MAIN HALLWAY · WALK UP TO TOASTY", next: "GO TO THE MAIN HALLWAY · WALK UP TO THE ICE CARRIER", back: "GO BACK TO THE CRYSTAL" },
    types: ["brawler", "sniper", "camper"],   // the three: one of each class, in a random order
    // in order, saved by name. "evolve" (FEED IT before the first match) is SUPERSEDED: a game saved at it comes back on the way to the Fire Carrier. "won" was the end of the part built until
    // 2026-12-12: a game saved there stays passed (untouched). The Carriers' beats come after it; "done" is their end.
    beats: ["open", "three", "evolve", "carrier", "won", "egg1", "next", "egg2", "choose", "deck", "done"],   // ("deck", 2026-12-19: the pick of a starter deck, the last thing before you are let loose)
    // THE STARTER DECK'S PICK (the owner, 2026-12-19: "Pick 1 of 3 starters", "After the tutorial's eggs"; js/decks.js STARTERS). The Crystal's two lines and each choice's words THE AGENT'S, PROVISIONAL
    deck: { ask: "One last thing! Pick a deck of cards. There are three.", done: "Good pick! Now go and play. Have fun!" },
    rnd: null,                      // the dice (Math.random unless a test sets them)
};
const _ct = { pickOpen: null, pickChip: null, pickEl: null, pickRows: null, pickShown: false, pickKey: "", lesson: null, beat: null, t: 0, spots: null, arrived: false, made: 0, three: [], picker: null, land: null, order: null, leaving: [], picked: null, uid: null, away: false, ringAt: -1e9, hintEl: null, hintNow: "", hops: [], robotEvolved: null };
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
function _ctPastEvolve() { return typeof starterPicked === "function" && starterPicked() ? "done" : "deck"; }   // (past the evolve beat: the starter deck's pick, unless it was made)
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
        if (beat === "choose" && (!_ct.picked || _ct.picked.evolved)) beat = _ctPastEvolve();   // (saved the moment it evolved: past it, on to the starter deck's pick if it is still owed)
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
    if (beat === "done" && typeof starterPending === "function" && starterPending() && typeof starterIds === "function") beat = "deck";   // (THE STARTER DECK'S PICK comes before you are let loose, however the eggs' beats ended; a game that has its cards already: none)
    const C = CIRCUIT_TUTORIAL, L = C.lines; _ct.beat = beat; _ct.t = _ctF();
    if (beat !== "deck" && typeof dialogueDismiss === "function") dialogueDismiss("ctut:deck");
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
    else if (beat === "deck") { _ctHint(""); _ctDeckLine(); }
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
    dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.feed, { key: "ctut:feed", group: "ctut:feed", hold: true, choices: [{ label: "CHOOSE ITS EVOLUTION", sub: "◆ PICK WHAT IT TURNS INTO", col: CIRCUIT_TUTORIAL.col, fn: () => circuitTutorialChoose() }] });
}
// THE STARTER DECK'S PICK (beat "deck"): the Crystal's line in its box, held, and under it THE PICK'S PANEL with the three decks (js/decks.js); the one taken is given, its deck built and put in use.
// Till 2026-12-20 the three were the dialogue box's own buttons (each NAME · STYLE · DIFFICULTY, its line, its four cards); THE PANEL (the owner, 2026-12-20, seeing that box: "it's not clear that the user
// is receiving a deck, make these options show the cards within them in a small expandable format."): a heading over the three, each row a STARTER DECK of its 25 cards, its NAME · STYLE · DIFFICULTY and its
// line as before, a strip of what is in it (the four tactic cards ×3, its RESONANCE card, its energy by element), and TAKE <NAME>, the one button that picks (opening a row never picks).
// OPENED (SHOW CARDS, or a tap on the strip): its strip becomes a list of SMALL BANNERS, one a kind of card (the owner, 2026-12-20, of the first build's full card faces: "I want smaller cards. Maybe
// that look like, chip related. Just small little banners. And then they can be expanded. I don't like a whole screen of cards. That you have to scroll through."): a colour edge by its type or element,
// its icon, its NAME, its cost, ×how many; a tap on a banner unfolds its effect under it (its type, its cost in words, its words), one at a time; again folds it. One row open at a time; while one is,
// the other two fold to a line (their name, SHOW CARDS, TAKE), so the panel stays short. The panel's words THE AGENT'S, PROVISIONAL (CT_PICK).
function _ctDeckLine() {
    if (typeof dialogueSay !== "function" || typeof starterIds !== "function") return;
    _ct.pickOpen = null; _ct.pickChip = null;   // (offered again: every row shut)
    dialogueSay("crystal", CIRCUIT_TUTORIAL.deck.ask, { key: "ctut:deck", group: "ctut:deck", hold: true });   // (no buttons in the box: the decks are the panel's, under it)
}
function circuitTutorialDeck(id) {
    if (_ct.beat !== "deck" || typeof starterGive !== "function" || !starterDef(id)) return false;
    starterGive(id); if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:deck"); _ct.pickOpen = null; _ct.pickChip = null; _ctPickSync(); _ctSay(CIRCUIT_TUTORIAL.deck.done); _ctGo("done"); return true;
}
// ── THE PICK'S PANEL ──
const CT_PICK = {
    title: "PICK YOUR FIRST DECK", sub: "EACH DECK HAS 28 CARDS. TAKE ONE. YOU KEEP ALL 28.",
    tag: n => "STARTER DECK \u00b7 " + n + " CARDS", show: "SHOW CARDS \u25be", hide: "HIDE CARDS \u25b4", take: name => "TAKE " + name,
    freeWord: "FREE CARDS", freeCol: "#63ff8d",   // (the strip's one chip for the free five; its banners say each)
    w: 720, gap: 14, edge: 16,   // its widest (CSS px); the gap under the dialogue box; the screen's gutter
    resCol: "#5ff3ff", typeCol: { action: "#ffe733", modify: "#ff9a3c", twice: "#c08aff", team: "#5cf2a6", resonance: "#5ff3ff" },   // (the marks: the card face's type bands, game.html .fc-band)
    typeWord: { action: "ACTION", modify: "MODIFY", twice: "ACT TWICE", team: "TEAM", resonance: "RESONANCE", attach: "ENERGY" },
};
// each deck as the panel shows it: its words and its cards in order (the four tactic cards, its RESONANCE card, NEUTRAL energy, its element's), each with how many
function circuitTutorialPickRows() {
    if (typeof starterIds !== "function") return [];
    const lab = x => typeof energyLabel === "function" ? energyLabel(x) : String(x).toUpperCase();
    return starterIds().map(id => {
        const S = starterDef(id), n = starterCards(id), cards = [];
        for (const c of S.cards.concat([S.res])) { const d = tacticDef(c); cards.push({ key: deckKeyTactic(c), id: c, kind: c === S.res ? "resonance" : "tactic", type: typeof tacticType === "function" ? tacticType(c) : "action", name: d ? d.name : c.toUpperCase(), n: n[deckKeyTactic(c)] || 0 }); }
        for (const c in (typeof STARTER !== "undefined" && STARTER.freeIn) || {}) { const d = tacticDef(c); cards.push({ key: deckKeyTactic(c), id: c, kind: "tactic", type: typeof tacticType === "function" ? tacticType(c) : "action", name: d ? d.name : c.toUpperCase(), n: STARTER.freeIn[c], free: true }); }   // (THE FREE CARDS in every starter deck, one of each: js/decks.js STARTER.freeIn)
        for (const el of ["none", S.el]) cards.push({ key: deckKeyEnergy(el), id: el, kind: "energy", type: "attach", name: lab(el) + " ENERGY", short: lab(el), n: n[deckKeyEnergy(el)] || 0 });
        return { id, name: S.name, head: starterHead(id), line: S.line, col: S.col, total: cards.reduce((t, c) => t + c.n, 0), cards };
    });
}
function _ctPickCol(c) { return c.kind === "energy" ? ((typeof _cfElCol === "function" && _cfElCol(c.id)) || "#c8d4ee") : c.kind === "resonance" ? CT_PICK.resCol : CT_PICK.typeCol[c.type] || "#ffe733"; }
// a banner's cost (on its right): the card face's gem (js/decks.js tacticFaceModel: a class card FREE for its class); an energy card none
function _ctPickCost(c) { if (c.kind === "energy" || typeof tacticFaceModel !== "function") return ""; const m = tacticFaceModel(c.id); return !m || m.cost === null || m.cost === undefined ? "" : m.cost === 0 ? "FREE" : String(m.cost); }
// a banner unfolded: its type, its cost in words (js/decks.js tacticCostWords), its words as the card face says them, plain (js/cardface.js cardFacePlain)
function _ctPickEffect(c) {
    const plain = t => typeof cardFacePlain === "function" ? cardFacePlain(t) : String(t || "");
    if (c.kind === "energy") { const card = typeof energyCardOf === "function" ? energyCardOf(c.id) : null, m = card && typeof _cdFaceModel === "function" ? _cdFaceModel(card) : null; return CT_PICK.typeWord.attach + " \u00b7 NO COST \u00b7 " + plain(m ? m.said || m.fx : ""); }
    const d = typeof tacticDef === "function" ? tacticDef(c.id) : null, m = typeof tacticFaceModel === "function" ? tacticFaceModel(c.id) : null;
    return (CT_PICK.typeWord[c.type] || "TACTIC") + " \u00b7 " + (typeof tacticCostWords === "function" ? tacticCostWords(c.id) : "") + " \u00b7 " + plain(m ? m.fx : d ? d.fx : "");
}
function _ctPickIcon(c) {
    if (c.kind === "energy") return typeof iconSVG === "function" ? iconSVG((typeof ELEMENT_ICON !== "undefined" && ELEMENT_ICON[c.id]) || c.id, _ctPickCol(c), 15) : "";
    return typeof cardIconSvg === "function" ? cardIconSvg(c.id) : "";
}
// open a deck's row on its banners (one at a time), or shut it: never picks. Returns the row open now
function circuitTutorialPickToggle(id) {
    if (_ct.beat !== "deck" || typeof starterDef !== "function" || !starterDef(id)) return _ct.pickOpen || null;
    _ct.pickOpen = _ct.pickOpen === id ? null : id; _ct.pickChip = null; _ctPickFill();
    return _ct.pickOpen;
}
// unfold a banner of the open row on its effect (one at a time), or fold it: never picks. `key` its deck key ("tactic:heavy_blow", "energy:none"). Returns the banner unfolded now
function circuitTutorialPickChip(key) {
    const r = _ct.pickOpen ? circuitTutorialPickRows().find(x => x.id === _ct.pickOpen) : null;
    if (_ct.beat !== "deck" || !r || !r.cards.some(c => c.key === key)) return _ct.pickChip || null;
    _ct.pickChip = _ct.pickChip === key ? null : key; _ctPickFill(); return _ct.pickChip;
}
// what the panel shows (the tests read it): up or not, the row open, each row's words and its strip; the open row's banners, the one unfolded and its effect
function circuitTutorialPickState() {
    const rows = circuitTutorialPickRows();
    return { shown: !!_ct.pickShown, open: _ct.pickOpen || null, chip: _ct.pickChip || null, title: CT_PICK.title, sub: CT_PICK.sub,
        rows: rows.map(r => { const open = _ct.pickOpen === r.id, c = open && _ct.pickChip ? r.cards.find(x => x.key === _ct.pickChip) : null;
            return { id: r.id, head: r.head, tag: CT_PICK.tag(r.total), line: r.line, take: CT_PICK.take(r.name), toggle: open ? CT_PICK.hide : CT_PICK.show, strip: open ? [] : r.cards.map(_ctPickChipWords),
                banners: open ? r.cards.map(x => [x.name, _ctPickCost(x), "\u00d7" + x.n].filter(Boolean).join(" ")) : [], effect: c ? _ctPickEffect(c) : "" }; }) };
}
function _ctPickChipWords(c) { return c.kind === "energy" ? "\u25c6 " + c.n + " " + c.short : c.name + " \u00d7" + c.n; }
const _CT_PICK_CSS = "#ctPick{position:fixed;z-index:44;display:none;box-sizing:border-box;padding:12px 14px 14px;background:rgba(7,11,24,.96);border:2px solid #19e6c1;color:#e8f0ff;" +
    "overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);" +
    "-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}" +
    "#ctPick .ctp-title{font:italic 900 20px/1.1 var(--neo-font,sans-serif);letter-spacing:.08em;color:#19e6c1}" +
    "#ctPick .ctp-sub{font:700 11px/1.3 monospace;letter-spacing:.05em;color:#8aa0c8;margin:3px 0 2px}" +
    "#ctPick .ctp-row{margin-top:10px;padding:9px 12px 10px;border:2px solid var(--c);background:var(--bg);display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px}" +
    "#ctPick .ctp-top{grid-column:1/3}#ctPick .ctp-body{min-width:0}" +
    "#ctPick .ctp-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}" +
    "#ctPick .ctp-head{font:italic 900 18px/1.1 var(--neo-font,sans-serif);letter-spacing:.05em;color:#fff}" +
    "#ctPick .ctp-tag{font:800 11px/1 monospace;letter-spacing:.06em;color:#070b16;background:var(--c);padding:4px 8px;white-space:nowrap}" +
    "#ctPick .ctp-line{font:600 13px/1.3 system-ui,-apple-system,sans-serif;color:#dfe8ff;margin:5px 0 7px}" +
    "#ctPick .ctp-strip{display:flex;flex-wrap:wrap;gap:5px;cursor:pointer}" +
    "#ctPick .ctp-chip{font:800 11px/1 system-ui,-apple-system,sans-serif;letter-spacing:.03em;text-transform:uppercase;padding:5px 7px;background:#0b1226;border-left:3px solid var(--k);color:#e8eeff;white-space:nowrap}" +
    "#ctPick .ctp-chip i{font-style:normal;color:var(--k);margin-left:4px}" +
    "#ctPick .ctp-acts{min-width:160px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;margin-top:6px}#ctPick .ctp-acts button{width:100%}" +
    "#ctPick button{min-height:40px;padding:0 16px;white-space:nowrap;font:italic 900 14px/1 var(--neo-font,sans-serif);letter-spacing:.06em;cursor:pointer;touch-action:manipulation;border-radius:0}" +
    "#ctPick .ctp-show{background:transparent;border:2px solid var(--c);color:var(--c)}" +
    "#ctPick .ctp-take{background:var(--c);border:2px solid var(--c);color:#070b16;padding:0 20px}" +
    /* (a row open: its strip becomes the banners; the other rows fold to a line, their name and buttons) */
    "#ctPick .ctp-list{display:none;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:6px}" +
    "#ctPick .ctp-row.open .ctp-strip{display:none}#ctPick .ctp-row.open .ctp-list{display:grid}" +
    "#ctPick.has-open .ctp-row:not(.open){padding:6px 12px}#ctPick.has-open .ctp-row:not(.open) .ctp-body,#ctPick.has-open .ctp-row:not(.open) .ctp-tag{display:none}" +
    "#ctPick.has-open .ctp-row:not(.open) .ctp-top{grid-column:1/2}#ctPick.has-open .ctp-row:not(.open) .ctp-acts{flex-direction:row;margin-top:0;align-items:center}" +
    "#ctPick.has-open .ctp-row:not(.open) button{min-height:36px}" +
    "#ctPick .ctp-ban{display:flex;align-items:center;gap:7px;min-height:30px;margin-bottom:5px;padding:0 8px 0 0;width:100%;box-sizing:border-box;background:#0b1226;border:0;border-left:4px solid var(--k);" +
    "color:#e8eeff;font:800 12px/1 system-ui,-apple-system,sans-serif;font-style:normal;letter-spacing:.03em;text-transform:uppercase;text-align:left;min-width:0}" +
    "#ctPick button.ctp-ban{min-height:30px;padding:0 8px 0 0;font:800 12px/1 system-ui,-apple-system,sans-serif;letter-spacing:.03em}" +
    "#ctPick .ctp-ban.on{background:#16203f;box-shadow:inset 0 0 0 1px var(--k)}" +
    "#ctPick .ctp-ic{flex:none;width:22px;height:22px;margin-left:6px;display:flex;align-items:center;justify-content:center;color:var(--k)}#ctPick .ctp-ic svg{width:16px;height:16px}" +
    "#ctPick .ctp-nm{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#ctPick .ctp-co{flex:none;min-width:18px;padding:3px 5px;background:#ffe733;color:#070b16;font:italic 900 11px/1 var(--neo-font,sans-serif);text-align:center;clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)}" +
    "#ctPick .ctp-co.free{background:#c8d4ee}" +
    "#ctPick .ctp-x{flex:none;color:var(--k);font:italic 900 13px/1 var(--neo-font,sans-serif)}" +
    "#ctPick .ctp-fx{grid-column:1/-1;display:none;margin:-1px 0 6px;padding:6px 9px;background:#101a36;border-left:4px solid var(--k);font:600 12px/1.3 system-ui,-apple-system,sans-serif;color:#dfe8ff}" +
    "#ctPick .ctp-fx.on{display:block}#ctPick .ctp-fx b{color:var(--k);font-weight:800}";
function _ctPickEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function _ctPickVar(e, k, v) { if (e && e.style && typeof e.style.setProperty === "function") e.style.setProperty(k, v); }
// made once, at the first offer: the heading, each deck's row (its words, strip, banners, SHOW CARDS, TAKE)
function _ctPickMake() {
    if (_ct.pickEl || typeof document === "undefined" || !document.createElement || !document.body) return _ct.pickEl || null;
    const st = document.createElement("style"); st.textContent = _CT_PICK_CSS; (document.head || document.body).appendChild(st);
    const root = _ctPickEl("div"); root.id = "ctPick"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", CT_PICK.title);
    for (const k of ["pointerdown", "pointerup", "pointermove", "touchstart", "touchend", "touchmove", "mousedown", "mouseup", "wheel", "keydown", "keyup"]) root.addEventListener(k, ev => ev.stopPropagation());   // (a touch on the panel is not a tap on the floor under it)
    root.appendChild(_ctPickEl("div", "ctp-title", CT_PICK.title)); root.appendChild(_ctPickEl("div", "ctp-sub", CT_PICK.sub));
    _ct.pickRows = {};
    const mixed = (c, p) => typeof _cfMix === "function" ? _cfMix(c, "#070b18", p) : "#0b1226";
    for (const r of circuitTutorialPickRows()) {
        const row = _ctPickEl("div", "ctp-row"); row.setAttribute("data-id", r.id); _ctPickVar(row, "--c", r.col); _ctPickVar(row, "--bg", "linear-gradient(90deg," + mixed(r.col, 0.2) + ",#0a1022 70%)");
        const top = _ctPickEl("div", "ctp-top"); top.appendChild(_ctPickEl("b", "ctp-head", r.head)); top.appendChild(_ctPickEl("span", "ctp-tag", CT_PICK.tag(r.total))); row.appendChild(top);
        const body = _ctPickEl("div", "ctp-body"); body.appendChild(_ctPickEl("div", "ctp-line", r.line)); row.appendChild(body);
        const strip = _ctPickEl("div", "ctp-strip"), list = _ctPickEl("div", "ctp-list"), bans = {};
        r.cards.forEach((c, i) => {
            const k = _ctPickCol(c);
            // (THE FREE CARDS, js/decks.js STARTER.freeIn: one chip for them all in the strip, FREE CARDS ×3, so the shut panel is no taller than it was; each has its own banner when the deck is opened)
            if (!c.free || !r.cards.slice(0, i).some(q => q.free)) { const chip = _ctPickEl("span", "ctp-chip" + (c.free ? " free" : "")); _ctPickVar(chip, "--k", c.free ? CT_PICK.freeCol : k);
                chip.appendChild(_ctPickEl("span", "", c.free ? CT_PICK.freeWord : c.kind === "energy" ? "\u25c6 " + c.short : c.name)); chip.appendChild(_ctPickEl("i", "", "\u00d7" + (c.free ? r.cards.filter(q => q.free).reduce((t, q) => t + q.n, 0) : c.n))); strip.appendChild(chip); }
            // THE BANNER: its place in the two columns set (row 2j+1), its effect's place the row under its pair (2j+2), so an unfolded one opens right under it, across both
            const b = _ctPickEl("button", "ctp-ban"), j = Math.floor(i / 2); b.type = "button"; b.setAttribute("data-key", c.key); b.setAttribute("aria-expanded", "false"); _ctPickVar(b, "--k", k);
            b.style.gridRow = String(2 * j + 1); b.style.gridColumn = String(i % 2 + 1);
            const ic = _ctPickEl("span", "ctp-ic"); ic.innerHTML = _ctPickIcon(c); b.appendChild(ic); b.appendChild(_ctPickEl("span", "ctp-nm", c.name));
            const cost = _ctPickCost(c); if (cost) b.appendChild(_ctPickEl("span", "ctp-co" + (cost === "FREE" ? " free" : ""), cost)); b.appendChild(_ctPickEl("span", "ctp-x", "\u00d7" + c.n));
            const fx = _ctPickEl("div", "ctp-fx"); _ctPickVar(fx, "--k", k); fx.style.gridRow = String(2 * j + 2);
            b.addEventListener("click", () => circuitTutorialPickChip(c.key)); list.appendChild(b); list.appendChild(fx); bans[c.key] = { b, fx, c };
        });
        strip.addEventListener("click", () => circuitTutorialPickToggle(r.id)); body.appendChild(strip); body.appendChild(list);   // (the strip opens the row too)
        const acts = _ctPickEl("div", "ctp-acts"), show = _ctPickEl("button", "ctp-show", CT_PICK.show), take = _ctPickEl("button", "ctp-take", CT_PICK.take(r.name));
        show.type = take.type = "button"; show.setAttribute("aria-expanded", "false");
        show.addEventListener("click", () => circuitTutorialPickToggle(r.id)); take.addEventListener("click", () => circuitTutorialDeck(r.id));
        acts.appendChild(show); acts.appendChild(take); row.appendChild(acts); root.appendChild(row);
        _ct.pickRows[r.id] = { row, show, bans };
    }
    document.body.appendChild(root); _ct.pickEl = root; _ctPickFill(); return root;
}
// the rows open or shut, the banners unfolded or folded (an effect's words made when it unfolds)
function _ctPickFill() {
    if (!_ct.pickRows) return;
    if (_ct.pickEl && _ct.pickEl.classList) _ct.pickEl.classList.toggle("has-open", !!_ct.pickOpen);
    for (const id in _ct.pickRows) {
        const R = _ct.pickRows[id], open = _ct.pickOpen === id;
        R.row.classList.toggle("open", open); R.show.textContent = open ? CT_PICK.hide : CT_PICK.show; R.show.setAttribute("aria-expanded", open ? "true" : "false");
        for (const key in R.bans) {
            const B = R.bans[key], on = open && _ct.pickChip === key;
            B.b.classList.toggle("on", on); B.b.setAttribute("aria-expanded", on ? "true" : "false"); B.fx.classList.toggle("on", on);
            if (on) B.fx.textContent = _ctPickEffect(B.c);
        }
    }
}
// every frame (circuitTutorialTick): up while the Crystal's line asking for the pick is in its box on screen (not in a battle, not under a panel), under the box; its size kept to the screen, scrolling inside
function _ctPickSync() {
    const L = typeof _dlgCur !== "undefined" ? _dlgCur : null, box = typeof _dlgBox !== "undefined" ? _dlgBox : null, battle = typeof cardBattleActive === "function" && cardBattleActive();
    const want = _ct.beat === "deck" && !!L && L.key === "ctut:deck" && !!box && box.w > 0 && !battle;
    if (want && !_ct.pickEl) _ctPickMake();
    _ct.pickShown = want && !!_ct.pickEl;
    const el = _ct.pickEl; if (!el || !el.style) return;
    if (!want) { if (el.style.display !== "none") el.style.display = "none"; return; }
    const vv = typeof window !== "undefined" && window.visualViewport, W = (vv && vv.width) || (typeof innerWidth !== "undefined" ? innerWidth : 1024), H = (vv && vv.height) || (typeof innerHeight !== "undefined" ? innerHeight : 768);
    const cw = typeof canvas !== "undefined" && canvas && canvas.width > 0 ? canvas.width : W, k = W / cw, key = [box.x, box.y, box.w, box.h, W, H].join();
    if (el.style.display !== "block") el.style.display = "block";
    if (_ct.pickKey === key) return; _ct.pickKey = key;   // (placed again only when the box or the screen moved)
    const e = CT_PICK.edge, w = Math.min(CT_PICK.w, W - 2 * e), top = Math.round((box.y + box.h) * k + CT_PICK.gap), left = Math.round(Math.max(e, Math.min(box.x * k, W - e - w)));
    el.style.left = left + "px"; el.style.top = top + "px"; el.style.width = w + "px"; el.style.maxHeight = Math.max(160, Math.round(H - top - e)) + "px";
}
function circuitTutorialDeckComing() { return circuitTutorialOn(); }   // (js/decks.js: the pick is still to come, so no starter is given by default)
// THE CARRIERS: the match a beat is fought in, the match whose egg a beat gives, the robot
// THE CARRIERS ARE QUIET IN THE TUTORIAL (the owner, 2026-12-26, asked whether Toasty and the ice Carrier should stay quiet now that robots talk first: "Keep the robots quiet in the tutorial";
// 2026-12-05: "the robot speaks only in beeps and short readouts"): while the tutorial is on, its two Carriers say none of their own lines (walked up to, challenged, beaten, winning, the energy
// card's). Walked up to, each still asks, with its readout (lessons.beeps.ask, THE AGENT'S, PROVISIONAL: the Crystal says Toasty is "flashing READY on his screen") over TAP TO FIGHT, so the
// match can be begun. Their egg lines are the Crystal's since 2026-12-26 (lines.gift, _ctGiftLine: "The Crystal says it"): a Carrier says nothing at all in the tutorial.
// NO DICE IN THE TUTORIAL'S FIRST BATTLE (the owner, 2026-12-26, told that every die rolled in round 3 of battle 1, in the energy lesson's round, before the Crystal had spoken of the dice:
// "Keep the dice out of tutorial battle 1"): no die rolls for either side in Toasty's lesson match (js/cardbattle.js _cbDiceRound; its opening roll was out already); the first roll you see is
// battle 2's round 3, the Crystal's dice lesson
function circuitTutorialNoDice() { const L = _ct.lesson; return !!L && L.match === "carrier"; }
function circuitTutorialQuiet(r) { if (!r || !circuitTutorialOn()) return false; const M = CIRCUIT_TUTORIAL.matches; return r.id === M.carrier.robot || r.id === M.next.robot; }
function circuitTutorialPlace() { const A = typeof _ci !== "undefined" ? _ci.active : null; return A && circuitTutorialQuiet(A.r) ? CIRCUIT_TUTORIAL.place : null; }   // (the place a battle of the tutorial's is fought in, else null)
function circuitTutorialPlaceNext() { return circuitTutorialOn() && ["open", "three", "evolve", "carrier", "egg1", "next"].indexOf(_ct.beat) >= 0 ? CIRCUIT_TUTORIAL.place : null; }   // (one is still to come)
function circuitTutorialQuietAsk(r) { return _ctLX().beeps.ask || ""; }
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
function circuitTutorialRobotEvolved(R, a) { if (_ct.beat !== "next" || !a) return; _ctLEvolved(); _ct.robotEvolved = { robot: R.id, form: a.evolved, round: typeof _cb !== "undefined" ? _cb.round : 0 }; if (typeof dialogueSay === "function") dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.evolving, { key: "ctut:evolving", group: "ctut", now: true }); }
// a Carrier whose egg waits for you stays where it is (js/circuit.js: no stroll, no walk home)
function circuitTutorialWantsRobot(r) { const M = _ctMatch(_ct.beat); return !!M && !!r && r.id === M.robot; }   // (its match is next: it is out in the Main Hallway, js/circuit.js CIRCUIT.hall)
function circuitTutorialHoldsRobot(r) { const M = _ctEggMatch(_ct.beat); return !!M && !!r && r.id === M.robot; }
// the Carrier's box: its line and the three classes (the owner: "Your choice"), each a fire (or ice) egg at your first follower's level
function _ctGiftLine() {
    const r = _ctGiver(); if (!r || typeof dialogueSay !== "function" || typeof circuitSpeaker !== "function") return;
    const el = r.def.style, lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), lv = _ctLevel(), col = typeof circuitColour === "function" ? circuitColour(el) : CIRCUIT_TUTORIAL.col;
    dialogueSay("crystal", CIRCUIT_TUTORIAL.lines.gift[r.id] || "", { key: "ctut:gift:" + r.id, group: "ctut:gift", hold: true,   // (the Crystal speaks, by the Carrier: the owner, 2026-12-26)
        choices: CIRCUIT_TUTORIAL.classes.map(role => ({ label: roleLabel(role), sub: "◆ " + lab + " EGG · LV " + lv, col, fn: () => eggLookOpen({ el, col, lv, roles: CIRCUIT_TUTORIAL.classes, role, choose: circuitTutorialEgg }) })) });   // (a tap LOOKS at the class, close up; CHOOSE there gives the egg: THE EGG'S CLASS, CLOSE UP, below)
}
// ── THE EGG'S CLASS, CLOSE UP (the owner, 2026-12-28: "in the tutorial, whenever you choose a mage, brawler, or technician, it should zoom in and it should tell you what the different types do";
// by question box: "Tap to look, then confirm"; "The creature it becomes"; "My drafts, you edit after"). A tap on BRAWLER, MAGE or TECHNICIAN in the Carrier's box no longer gives the egg at once:
// it opens a close-up over the game: the creature that egg becomes in the Carrier's element (fire: QUILLSTONE, EMBER HOOD, THERMITE BURROWER), in 3D on the evolve room's own stage
// (view3d/evolveroom.js: the three on its wheel, the one looked at on the pedestal in front, swaying), its name, what its class does, and two buttons: CHOOSE gives that egg, BACK goes back to
// the box with nothing chosen. Tabs at the top look at another class without going back. Where the 3D view is not up, the creature's catalog picture stands in. EGG_LOOK.words: THE AGENT'S
// DRAFTS, PROVISIONAL, for the owner to edit; each line a fact of the game as built (a Mage's basic attack costs 1 energy, js/cardbattle.js MAGE_BASIC_COST; no elemental attack can be blocked,
// docs/TECHNICIAN-SECONDARIES.md; a class card is free for its class, docs/TACTIC-VETTING.md; each Technician's Secondary is a support move).
const EGG_LOOK = { ease: 7,
    words: { brawler: ["Fights up close.", "Hits hard.", "BRAWLER cards cost it nothing."],
        sniper: ["Hits from far away.", "Its attack costs 1 energy.", "Its element attacks cannot be blocked."],
        camper: ["A helper.", "It makes walls and traps, and it heals.", "It can still hit."] } };
const _egl = { on: false, o: null, role: null, forms: [], root: null, pane: null, room: null, raf: 0, at: 0, aim: 0, last: 0, err: null };
function eggLookShown() { return _egl.on; }
function eggLookRole() { return _egl.on ? _egl.role : null; }
function eggLookForms(el, roles) {   // each class's creature in that element: { role, label, id, name, words }
    return (roles || []).map(role => { const d = typeof evolutionForElement === "function" ? evolutionForElement({ isFollower: true, role }, el) : null; return { role, label: roleLabel(role), id: d ? d.id : null, name: d ? d.name : "", words: (EGG_LOOK.words[role] || []).slice() }; });
}
function eggLookNow() { const f = _egl.on ? _egl.forms.find(x => x.role === _egl.role) : null; return f ? { role: f.role, label: f.label, id: f.id, name: f.name, words: f.words.slice(), threeD: !!_egl.room } : null; }   // (what the close-up shows now: the tests read it)
function eggLookOpen(o) {   // o: { el, col, lv, roles, role, choose(role) }: true when the close-up is up on that class
    if (!o || !o.roles || o.roles.indexOf(o.role) < 0 || typeof o.choose !== "function") return false;
    if (_egl.on) { _eglSet(o.role); return true; }
    Object.assign(_egl, { on: true, o, role: o.role, forms: eggLookForms(o.el, o.roles), root: null, pane: null, room: null, raf: 0, at: o.roles.indexOf(o.role), aim: o.roles.indexOf(o.role), last: 0, err: null });
    try { _eglBuild(); } catch (e) { _egl.err = String((e && e.message) || e); }
    return true;
}
function eggLookClose() {   // BACK: nothing chosen, the Carrier's box as it was
    if (!_egl.on) return false; _egl.on = false;
    if (_egl.raf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(_egl.raf); _egl.raf = 0;
    try { if (_egl.room) _egl.room.close(); } catch (e) { /* it is going anyway */ } _egl.room = null;
    if (typeof window !== "undefined" && window.removeEventListener) window.removeEventListener("keydown", _eglKey, true);
    if (_egl.root && _egl.root.parentNode) _egl.root.parentNode.removeChild(_egl.root); _egl.root = _egl.pane = null; _egl.o = null; return true;
}
function eggLookChoose() { if (!_egl.on) return null; const o = _egl.o, role = _egl.role; eggLookClose(); return o.choose(role); }   // (CHOOSE: that class's egg; what the giver returns)
function _eglKey(e) { if (!_egl.on) return; if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); eggLookClose(); } }
function _eglSet(role) { const i = _egl.o.roles.indexOf(role); if (i < 0) return; _egl.role = role; _egl.aim = i; try { _eglPane(); } catch (e) { _egl.err = String((e && e.message) || e); } }   // (its words are drawn where there is a page to draw on)
function _eglEsc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function _eglPane() {
    const P = _egl.pane, o = _egl.o, f = _egl.forms.find(x => x.role === _egl.role); if (!P || !f) return;
    const lab = typeof energyLabel === "function" ? energyLabel(o.el) : String(o.el).toUpperCase();
    if (P.style && typeof P.style.setProperty === "function") P.style.setProperty("--c", o.col || "#ffffff");
    P.innerHTML = '<div class="egl-tabs" role="tablist">' + _egl.forms.map(x => '<button type="button" role="tab" class="egl-tab' + (x.role === f.role ? " on" : "") + '" data-egl="tab:' + x.role + '" aria-selected="' + (x.role === f.role) + '">' + _eglEsc(x.label) + '</button>').join("") + '</div>' +
        '<h2 class="egl-cls">' + _eglEsc(f.label) + '</h2>' + (f.name ? '<p class="egl-form">IT BECOMES <b>' + _eglEsc(f.name) + '</b></p>' : "") +
        '<p class="egl-egg">\u25C6 ' + _eglEsc(lab) + ' EGG \u00b7 LV ' + (o.lv | 0) + '</p>' +
        '<ul class="egl-words">' + f.words.map(w => '<li>' + _eglEsc(w) + '</li>').join("") + '</ul>' +
        '<div class="egl-acts"><button type="button" class="egl-back" data-egl="back" aria-label="Back: nothing chosen">\u2039 BACK</button><button type="button" class="egl-go" data-egl="go">CHOOSE ' + _eglEsc(f.label) + '</button></div>';
    const pic = _egl.root && _egl.root.querySelector ? _egl.root.querySelector(".egl-pic") : null; if (pic && f.id) { const src = "img/catalog/form-" + f.id + ".jpg"; pic.src = typeof imgSrc === "function" ? imgSrc(src) : src; pic.alt = f.name; }
}
function _eglBuild() {
    if (typeof document === "undefined" || !document.body || typeof document.createElement !== "function") return;   // (no page: its state alone, a test's)
    const root = document.createElement("div"); root.id = "eggLook"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Choose your egg's class");
    const threeD = typeof evolveRoomCan === "function" && evolveRoomCan() && !(typeof evolveRoomShown === "function" && evolveRoomShown());
    if (threeD) { const cv = document.createElement("canvas"); cv.className = "egl-cv"; root.appendChild(cv);
        try { _egl.room = VIEW3D.view.evolveRoom(cv); _egl.room.set({ start: null, places: _egl.forms.filter(f => f.id).map(f => ({ id: f.id, col: _egl.o.col || "#ffffff", lit: true })), at: _egl.at }); } catch (e) { _egl.err = String((e && e.message) || e); try { if (_egl.room) _egl.room.close(); } catch (e2) {} _egl.room = null; root.removeChild(cv); } }
    if (!_egl.room) { const im = document.createElement("img"); im.className = "egl-pic"; im.decoding = "async"; root.appendChild(im); root.classList.add("flat"); }
    const pane = document.createElement("div"); pane.className = "egl-pane"; root.appendChild(pane);
    root.addEventListener("click", e => { const b = e.target && e.target.closest ? e.target.closest("[data-egl]") : null; if (!b) return; e.stopPropagation(); const k = b.getAttribute("data-egl"); if (k === "back") eggLookClose(); else if (k === "go") eggLookChoose(); else if (k.indexOf("tab:") === 0) _eglSet(k.slice(4)); });
    for (const n of ["pointerdown", "pointerup", "touchstart", "mousedown"]) root.addEventListener(n, e => { e.stopPropagation(); });   // (nothing under it takes the press)
    document.body.appendChild(root); _egl.root = root; _egl.pane = pane; _eglPane();
    if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("keydown", _eglKey, true);
    if (_egl.room && typeof requestAnimationFrame === "function") _egl.raf = requestAnimationFrame(_eglTick);
}
function _eglTick(now) {
    if (!_egl.on || !_egl.room) return; now = Number.isFinite(now) ? now : performance.now();
    const dt = _egl.last ? Math.min(0.1, Math.max(0, (now - _egl.last) / 1000)) : 0; _egl.last = now;
    _egl.at += (_egl.aim - _egl.at) * (1 - Math.exp(-dt * EGG_LOOK.ease)); if (Math.abs(_egl.aim - _egl.at) < 0.002) _egl.at = _egl.aim;
    try { _egl.room.frame(now, _egl.at); } catch (e) { _egl.err = String((e && e.message) || e); try { _egl.room.close(); } catch (e2) {} _egl.room = null; return; }
    _egl.raf = requestAnimationFrame(_eglTick);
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
    _ctGo(_ct.beat === "egg1" ? "next" : (_ct.picked && !_ct.picked.dead && !_ct.picked.evolved ? "choose" : _ctPastEvolve()));   /* (evolved already, the hold lifted 2026-12-20: straight on to the starter deck's pick) */
    return a;
}

// EACH FRAME (js/facilitytutorial.js facilityTutorialTick)
function circuitTutorialTick() {
    if (_ct.pickEl || _ct.beat === "deck") _ctPickSync();   // (THE PICK'S PANEL: up with the Crystal's line asking for it; gone once past)
    if (!_ct.beat) return;
    const C = CIRCUIT_TUTORIAL, f0 = _ctF(), S = _ct.spots;
    for (const a of _ct.three) if (a && a._flight) _ctStep(a);
    for (const a of _ct.leaving.slice()) { if (a._flight) _ctStep(a); if (!a._flight) { _ctPuff(a.x, a.y, C.col); _ctRemove(a); _ct.leaving.splice(_ct.leaving.indexOf(a), 1); } }   // (back into the Crystal: gone)
    for (const a of _ct.hops.slice()) { if (a._flight) _ctStep(a); if (!a._flight || a.dead) { delete a._ctHop; _ct.hops.splice(_ct.hops.indexOf(a), 1); _ctFace(a, player.x, player.y); _ctPuff(a.x, a.y, C.col); } }   // (an egg landed by you: one of yours)
    const battle = typeof cardBattleActive === "function" && cardBattleActive();
    if (_ct.hintEl) { const B = typeof _dlgBox !== "undefined" && _dlgBox.h > 0 ? _dlgBox : null, top = (B && B.y < 200 ? Math.round(B.y + B.h + 10) : 66) + "px"; if (_ct.hintEl.style.top !== top) _ct.hintEl.style.top = top; }   // (under the words being said, when some are)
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
    } else if (_ct.beat === "deck") {   // THE STARTER DECK'S PICK: its box stays up till one is tapped; a game that has its cards some other way is past it
        if (typeof starterPending !== "function" || !starterPending()) _ctGo("done");
        else if (!battle && typeof dialogueLines === "function" && !dialogueLines().some(l => l.group === "ctut:deck")) _ctDeckLine();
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
    if (typeof energySacrificeOn === "function" && energySacrificeOn() && typeof evolveRoomOpen === "function" && evolveRoomOpen(f)) return true;   // (THE EVOLVE ROOM, as from its roster card, the Crystal's card paying: till 2027-01-02 the story sent you to the small list while the roster had the wheel; the novice's play test)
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

// ── THE HINT: a small line at the top of the screen (the owner: moving "taught by a small hint on screen only") ── (under the top strip since 2027-01-02: it lay over the room's name and the settings button)
const _CT_CSS = "#ctHint{position:fixed;left:50%;top:66px;transform:translateX(-50%);z-index:45;display:none;padding:8px 16px;background:rgba(7,13,31,.86);border:1px solid #19e6c1;color:#bff7ec;" +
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
    if (b === "open") return { key: "ct:open", title: T + "WALK TO THE LIGHT", body: "WALK TO THE GLOWING RING BY THE CRYSTAL.", hint: C.hints.walk, col };
    if (b === "three") return { key: "ct:three", title: T + "YOUR FIRST FOLLOWER", body: "STAND STILL. ONE WILL PICK YOU.", hint: "", col };
    if (b === "carrier") return { key: "ct:carrier", title: T + "YOUR FIRST BATTLE", body: "GO TO THE MAIN HALLWAY. FIND TOASTY, THE FIRE ROBOT.", hint: "WALK UP TO HIM. THEN TAP HIS WORDS.", col };
    if (b === "next") return { key: "ct:next", title: T + "YOUR SECOND BATTLE", body: "GO TO THE MAIN HALLWAY. FIND THE ICE CARRIER, THE ICE ROBOT.", hint: "WALK UP TO IT. THEN TAP ITS WORDS.", col };
    if (b === "egg1" || b === "egg2") {   // (walked away from the Carrier: GO TALK TO it, the owner, 2026-12-11)
        const M = _ctEggMatch(b), r = _ctRobot(M.robot), name = r ? r.def.name : "THE CARRIER", el = r ? r.def.style : "", lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase();
        if (_ct.away) return { key: "ct:" + b + ":talk", title: T + "AN EGG FOR YOU", body: "GO TALK TO " + (M.robot === "carrier_fire" ? "" : "THE ") + name + ". IT HAS AN EGG FOR YOU.", hint: "IT IS WHERE YOU WON.", col };
        return { key: "ct:" + b, title: T + "AN EGG FOR YOU", body: "PICK YOUR " + lab + " EGG.", hint: "TAP BRAWLER, MAGE OR TECHNICIAN.", col };
    }
    if (b === "choose" && _ct.away) return { key: "ct:choose:talk", title: T + "EVOLVE IT", body: "GO TALK TO THE CRYSTAL. IT HAS A CARD FOR YOUR FOLLOWER.", hint: "OR USE A CARD OF YOUR OWN ON ITS ROSTER CARD.", col };
    if (b === "deck") return { key: "ct:deck", title: T + "YOUR DECK", body: "PICK YOUR FIRST DECK: SPARK, SHELL OR SHIFT.", hint: "TAP SHOW CARDS TO LOOK. TAP TAKE TO KEEP IT.", col };
    if (b === "choose") return { key: "ct:choose", title: T + "EVOLVE IT", body: "PICK WHAT YOUR FIRST FOLLOWER TURNS INTO.", hint: "TAP CHOOSE ITS EVOLUTION. THEN TAP ONE.", col };
    return null;
}
// THE SAVE (js/facilitysave.js): the beat and who picked you; nothing when it is not running (a game without it has it passed)
function circuitTutorialSave() { return _ct.beat ? { beat: _ct.beat, uid: (_ct.picked && _ct.picked.uid) || _ct.uid || null } : undefined; }

// ─────────────────────────────────────────────────────────
//  THE SCRIPTED LESSONS inside the two Carrier matches (FACILITY-CIRCUIT.md §0: the five-turn lesson of 2026-12-05, "Split across both", 2026-12-06; built 2026-12-12, the owner: "Scripted lessons")
// BATTLE 1 (the Fire Carrier, eggs 1 against 1): MOVING, ATTACKING, ENERGY, one a round, the Crystal naming the card (the approved beat: "fully scripted (the Crystal says which card to play each turn)"):
//   round 1 MOVE onto a lit hex · round 2 BASIC ATTACK on the egg · round 3 the energy card attached, then its second attack · round 4 on, free: "finish it".
// BATTLE 2 (the Ice Carrier, eggs 2 against 2): PLANNING A TURN (round 1: an order for each, END TURN), the Carrier's egg evolving (round 2, js/circuitcards.js _ccEvolve, its line approved), then
//   the finish from the round after the egg evolved (by round finishBy at the latest). CUT 2026-12-12 (the owner: "Cut the freeze"): the robot's big hit, the Crystal's freeze and the lent COUNTER.
//   OUT TILL INSTINCT IS REWRITTEN (the owner, 2026-12-12: "We're rewriting instincts effect on hand size"): no Instinct step, no top-up, no line (since 2026-12-19 a level earned is only a bigger draw, no choice). THE DISCARD (2026-12-19) is not offered in battle 1's scripted rounds (js/cardbattle.js cardBattleDullOk).
// YOU CANNOT LOSE (the approved beat; the pause and the coaching CUT 2026-12-12, the owner: "Cut", "No pause; the follower just can't fall"; for both matches): no follower of yours falls in a lesson
//   match (a blow that would fell it leaves it at 1 health), with no pause and no line. THE ROBOT'S EGGS STAY UP TILL THE LESSON IS TAUGHT (the agent's, PROVISIONAL): its last is not felled below
//   1 health until battle 1's round 4 and battle 2's finish, so every lesson comes (battle 2's: its egg evolving).
// A STEP'S CARD ONLY (the agent's, PROVISIONAL): while a step names a card, an order of another is refused with the step's hint; a step whose card cannot be played now is passed. The robot's side in a
//   lesson match: battle 1's Carrier plays no tactic card till round 4 (its egg's plain hit: VANGUARD's); battle 2's plays its deck by its style. NOT HERE: your cube's part (no class on the hexagon
//   floor: nothing of the cube's to teach), the Ultimate (its own pop-up, not built).
// THE REDESIGN (the owner, 2026-12-26; FACILITY-CIRCUIT.md 0.T): battle 1 locked, one action at a time, opening on PICK (the uniform screen); battle 2 a goal each time on the Crystal's lent deck:
//   two orders, then THE LENT CARDS, THE SETS, THE BANK (each the next at once when one is met), THE DICE in round 3 with the Instinct line, then the finish. Nothing is refused in battle 2.
function _ctLX() { return CIRCUIT_TUTORIAL.lessons; }
function circuitTutorialLesson() { const L = _ct.lesson; return L ? { match: L.match, step: L.step, round: L.round, evolved: L.evolved || 0, done: L.done.slice(), released: !!L.released, hint: L.hint, beeps: L.beeps.slice(), goal: L.cur || null, passed: (L.passed || []).slice() } : null; }
function circuitTutorialLessonHint() { const L = _ct.lesson; if (L && L.want === "undo" && typeof _cb !== "undefined" && _cb.orders && !_cb.orders.some(o => o && o.kind === "walk")) _ctLUndone();   /* (lesson 7: the MOVE taken back, by UNDO, the slide or RESET) */ return L ? _ctLShown(L) : ""; }
// THE COMMAND ON THE SCREEN NOW (the owner, 2026-12-29, of the tutorial: "I don't think it was just wording. Make sure all the tiles and elements move like the game wants"; found by playing
// both battles with a real finger, doing only what the screen said): the step's command, L.hint, was true of the step but not always of the screen in front of you:
//   · A NEW ROUND UNPICKS YOUR FOLLOWER (its cards go down: the uniform screen), yet round 2 said "DRAG BASIC ATTACK ONTO THE EGG" with no card of it in sight. While a command needs a
//     follower's cards and none of yours is picked, the command is TAP YOUR FOLLOWER (the tutorial still does not pick it for you: the owner, 2026-12-26); picked, the step's own comes back.
//     (Since LIKE A CHESS PIECE, the same day, MOVE and the attack are taught by dragging the follower itself and need no card up: this is the second attack's, and battle 2's cards'.)
//   · ONCE ITS ORDER WAS GIVEN THE COMMAND WENT, and the banner fell back to the game's own words ("YOUR TURN · DRAG A CARD ONTO TH...", cut short); only MOVE's command said to end the turn.
//     While every follower of yours has its order and nothing else is asked, the command is TAP END TURN.
//   · WITH TWO FOLLOWERS, ONE ORDERED AND STILL PICKED, nothing said to tap the other: NOW TAP YOUR OTHER FOLLOWER.
//   · THE ROUNDS AFTER THE LESSONS HAD NO COMMAND AT ALL. They have the same three: TAP YOUR FOLLOWER, KNOCK OUT THE EGGS, NOW TAP END TURN.
// Nothing of the lesson's steps changes: only which words stand in the banner. THE AGENT'S, PROVISIONAL.
const _CTL_CARDS = { energyThen: 1, plan: 1, wait: 1 },   /* (the commands that name a follower's CARD; MOVE, the attack and KNOCK OUT THE EGGS are done by the follower itself, LIKE A CHESS PIECE: no card of it need be up) */ _CTL_ORDER = { "": 1, move: 1, attack: 1, energyThen: 1, finish: 1, plan: 1, wait: 1 };
function _ctLShown(L) {
    const h = L.hint, X = _ctLX().hints, k = h ? L.hk || "?" : "";
    try {
        if (typeof _cb === "undefined" || _cb.phase !== "on" || !_cb.turn || _cb.turn.who !== "you" || _cb.playing) return h;
        if (L.want === "undo" || L.want === "pick" || L.tap) return h;   // (UNDO asked for, the first pick, the enemy to tap: theirs stands)
        const sq = _ctLSquad(); if (!sq.length) return h;
        const set = f => (_cb.orders || []).some(o => o && o.f === f) || (typeof _cbSpent === "function" && _cbSpent(f));
        if (_CTL_ORDER[k] && sq.every(set)) return X.end;
        const pk = typeof _cbEls !== "undefined" && _cbEls ? _cbEls.popF : null, picked = !!pk && pk.isFollower === true && sq.indexOf(pk) >= 0;
        if (_CTL_CARDS[k] && !picked && typeof uniformOn === "function" && uniformOn()) return sq.length > 1 ? X.pickOne : X.pick;
        if (_CTL_CARDS[k] && picked && set(pk) && sq.some(f => !set(f)) && typeof uniformOn === "function" && uniformOn()) return X.pickNext;   // (two followers: the one picked has its order, the other's cards are not up)
        if (!h) return X.finish;   // (THE ROUNDS WITH NO LESSON, the match still on: the banner had the game's own words, "YOUR TURN · DRAG A CARD ONTO THE FIGHT"; the aim is said till it is won)
    } catch (e) {}
    return h;
}
// LESSON 7, UNDO: where the button is (the uniform battle screen, js/cardbattle.js cardBattleUndo); the MOVE taken back: the Crystal's second line, then a hit asked for; END TURN is refused till then
function _ctLUndoOn() { return typeof cardBattleUndo === "function" && typeof uniformOn === "function" && uniformOn(); }
function _ctLUndone() { const L = _ct.lesson; if (!L || L.step !== "undo" || L.want !== "undo") return; _ctLDone("undo"); _ctLSay("undoDone", null, true); _ctLHint("attack"); L.want = _ctLCan("basic") || _ctLCan("move") ? "hit" : null; if (!L.want) _ctLHint(""); }
function circuitTutorialLessonUndone(u) { const L = _ct.lesson; if (L && L.want === "undo" && typeof _cb !== "undefined" && _cb.orders && !_cb.orders.some(o => o && o.kind === "walk")) _ctLUndone(); }   // (js/cardbattle.js cardBattleUndo: a step taken back)
function circuitTutorialLessonEndGate() { const L = _ct.lesson; return L && L.match === "carrier" && L.want === "undo" ? _ctLX().refuse + L.hint : null; }   // (js/cardbattle.js cardBattleEndTurn: why END TURN is refused, or null)
function _ctLName(f) { return typeof unitTypeLabel === "function" && f ? String(unitTypeLabel(f)) : "FOLLOWER"; }
function _ctLFill(t, f) { const sq = _ctLSquad(), g = f || sq[0], own = k => g && typeof cardBattleCards === "function" ? (cardBattleCards(g).find(c => c.kind === k) || {}).name : null, sec = own("move"), bas = own("basic"); return String(t).replace(/\{NAME\}/g, _ctLName(g)).replace(/\{SECOND\}/g, sec || "ITS SECOND ATTACK").replace(/\{BASIC\}/g, bas || "ITS BASIC ATTACK"); }
function _ctLSquad() { return typeof _cbSquad === "function" ? _cbSquad().filter(f => f && f.isFollower && !f.dead && f.health > 0) : []; }
function _ctLRobot() { const L = _ct.lesson; return L ? _ctRobot(L.robot) : null; }
function _ctBeep(k) { const r = _ctLRobot(), t = _ctLX().beeps[k]; if (_ct.lesson && t) _ct.lesson.beeps.push(t); if (!r || !t || typeof floatingTexts === "undefined") return; floatingTexts.push({ world: true, x: r.x, y: r.y, text: t, color: r.col || "#ffe733", size: 13, life: 110, vy: -0.03 }); }
function _ctLSay(k, f, now, group) { const t = _ctLFill(_ctLX().lines[k], f); if (typeof dialogueSay === "function") dialogueSay("crystal", t, { key: "ctut:lesson:" + k + ":" + (_ct.lesson ? _ct.lesson.round : 0), group: group || "ctut:lesson", now: !!now }); return t; }
function _ctLHint(k, f) { const L = _ct.lesson; if (!L) return; L.hk = k || ""; L.hint = k ? _ctLFill(_ctLX().hints[k], f) : ""; }
// a Carrier's match begins with its cards (js/circuitcards.js circuitCardsBegin, a tutorial line-up): the lesson of that match
function circuitTutorialLessonBegin(robotId) {
    const M = _ctMatch(_ct.beat); if (!M || M.robot !== robotId) { _ct.lesson = null; return null; }
    _ct.lesson = { match: _ct.beat, robot: robotId, step: null, round: 0, i: -1, evolved: 0, done: [], beeps: [], released: false, hint: "", want: null, attached: false, cur: null, curAt: 0, chained: false, passed: [], inst0: typeof _cbInstLevel === "function" ? _cbInstLevel() : 1, pickAt: -1e9, pickF: null };
    _ctBeep("start"); return _ct.lesson;
}
function circuitTutorialLessonEnd() {
    const L = _ct.lesson; if (!L) return; _ct.lesson = null;
    if (typeof dialogueDismiss === "function") { dialogueDismiss("ctut:lesson"); dialogueDismiss("ctut:lesson:instinct"); }
}
// TAP THE ENEMY: asked for now (its glow, js/cardfan.js _tfHintDraw); one tapped: the hint and the glow go, for good
function circuitTutorialTapHint() { return !!(_ct.lesson && _ct.lesson.tap); }
function circuitTutorialTapped() { const L = _ct.lesson; if (!L || L.match !== "carrier") return; _ctLDone("tap"); if (L.tap) { L.tap = false; _ctLHint(""); } }
// THE STEPS, in order: battle 1's by its rounds; battle 2's by what has happened
function _ctLNext(L) {
    if (L.match === "carrier") { const order = ["move", "attack", "energy", "undo", "free"], off = s => s === "undo" && (!_ctLUndoOn() || (L.skip || []).indexOf("undo") >= 0), k = order.indexOf(L.step);   // (UNDO's lesson only where the button is: the uniform screen)
        if (L.step && L.step !== "free" && L.done.indexOf(L.step) < 0 && !off(L.step)) return L.step; const n = order[Math.min(order.length - 1, k + 1)]; return off(n) ? "free" : n; }
    if (L.step === "finish") return "finish";
    if (!L.step) return "plan";
    if (L.round >= _ctLX().finishBy) return "finish";   // (by finishBy, whatever is untaught)
    const g = _ctLGoal(L); if (g) return g;   // (a goal of the redesign: this round's lesson)
    if (!_ctLGoalComing(L) && L.evolved && L.evolved < L.round) return "finish";   // (every goal met or passed, and the round after its egg evolved)
    return "wait";
}
// BATTLE 2'S GOALS (the redesign): the one to teach now, the ones that cannot be met now passed over; whether one is still to come (THE DICE's, before its round)
function _ctLGoalCan(k) {
    try {
        if (k === "lent") return typeof cardBattleCards === "function" && _ctLSquad().some(f => cardBattleCards(f).some(c => c.kind === "chance" && c.ready && _ctLJab(c.id)));   // (JAB in your hand, and a follower it can be played on)
        if (k === "sets") return typeof uniformOn === "function" && uniformOn() && typeof _cb !== "undefined" && !!_cb.tc && !!_cb.en && (function () { const S = {}; for (const id of _cb.tc.hand) if (id !== "shuffle") S[typeof tacticType === "function" ? tacticType(id) : "other"] = 1; if (_cb.en.hand.length || _ctLEnergyCan()) S.energy = 1; return Object.keys(S).length > 1; })();   /* (the uniform screen, and two sets in the hand at least, one alone having no name over it: its energy counted when the deck can give one, _ctLGoalSet) */
        if (k === "bank") { const S = typeof cardBattleStore === "function" ? cardBattleStore() : null; return !!S && S.on && S.room > 0 && (cardBattleEnergyHand().length > 0 || _ctLEnergyCan()); }   /* (the bank with room, and an energy card in the hand or one the deck can give: _ctLGoalSet) */
        if (k === "dice") return typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.dice !== false && typeof DICE_BATTLE !== "undefined" && typeof _cb !== "undefined" && _cb.round === DICE_BATTLE.firstRollRound && typeof diceStateOf === "function" && _ctLSquad().some(f => { const D = diceStateOf(f); return !!D && D.faces && D.faces.length > 0; });
    } catch (e) {}
    return false;
}
function _ctLEnergyCan() { try { return typeof _cbPileDraw === "function" && typeof _cbHandRoom === "function" && _cbHandRoom(_cb) > 0 && _cb.en.pool.length > 0; } catch (e) { return false; } }   // (the deck can give your hand an energy card now)
function _ctLGoalOpen(L, k) { return L.done.indexOf(k) < 0 && L.passed.indexOf(k) < 0; }
function _ctLDiceAhead() { return typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.dice !== false && typeof DICE_BATTLE !== "undefined" && typeof _cb !== "undefined" && _cb.round < DICE_BATTLE.firstRollRound; }
function _ctLGoalComing(L) { return _ctLGoalOpen(L, "dice") && _ctLDiceAhead(); }
function _ctLGoal(L) {
    if (_ctLGoalOpen(L, "dice") && _ctLGoalCan("dice")) return "dice";   // (round 3 is THE DICE's, whatever else waits)
    for (const k of _ctLX().goals) { if (!_ctLGoalOpen(L, k)) continue; if (k === "dice") { if (_ctLDiceAhead()) continue; L.passed.push(k); continue; } if (_ctLGoalCan(k)) return k; L.passed.push(k); }
    return null;
}
function _ctLGoalSet(L, k, chained) { L.step = k; L.cur = k; L.curAt = L.round; L.chained = !!chained; _ctLSay(k, null, !!chained); _ctLHint(k);   /* (one that comes as the last is met is said at once; a round's first waits its turn in the box) */
    if (k === "bank" || k === "sets") try { if (!cardBattleEnergyHand().length && _ctLEnergyCan()) { _cbPileDraw(_cb, 1, "energy", true); if (typeof _cbRefresh === "function") _cbRefresh(); } } catch (e) {}   // (THE SETS' and THE BANK's lessons with no energy card left in your hand: the deck's next one is drawn, a second set to name and a card to store; the agent's, PROVISIONAL)
}
// A GOAL MET (the hooks below): done, and the next one that can be met now comes at once
function _ctLGoalDone(k) {
    const L = _ct.lesson; if (!L || L.match !== "next" || L.cur !== k || L.released) return false;
    _ctLDone(k); L.cur = null; const g = _ctLGoal(L); if (g) { if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:lesson");   /* (the line of the goal met goes: the next one's comes) */ _ctLGoalSet(L, g, true); } else _ctLHint(""); return true;
}
function _ctLJab(id) { return typeof tacticDef === "function" && (tacticDef(id) || {}).half > 0; }   // (the starter pack's JAB: lesson 10's card)
function circuitTutorialLessonTactic(id, f) { if (_ctLJab(id)) _ctLGoalDone("lent"); }   // a tactic card placed (js/cardbattle.js _cbTcPlace): lesson 10
function circuitTutorialLessonSet(key) { if (key) _ctLGoalDone("sets"); }   // a set of the hand opened (js/battleui.js uniHandSet): lesson 11
function circuitTutorialLessonStored(el) { _ctLGoalDone("bank"); }   // an energy card stored (js/cardbattle.js cardBattleStoreIn): lesson 12
function circuitTutorialLessonDie() { _ctLGoalDone("dice"); }   // its card opened anew, or DIE tapped on it: lesson 14
if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("pointerup", ev => { try { if (_ct.lesson && _ct.lesson.cur === "dice" && ev.target && ev.target.closest && ev.target.closest('.pc-tab[data-tab="die"]')) circuitTutorialLessonDie(); } catch (e) {} }, true);
// THE STARTER PACK, GIVEN (js/circuitcards.js circuitCardsBegin, as battle 2's lesson begins): the Crystal's gift, once a game, into the deck in use (js/decks.js starterPackGive); then that deck
// as js/decks.js deckBattleCards gives it, { energy, tactics, deck }, to be dealt from; or null
function circuitTutorialLessonDeck() {
    const L = _ct.lesson; if (!L || L.match !== "next" || typeof deckBattleCards !== "function") return null;
    if (typeof starterPackGive === "function" && starterPackGive()) L.pack = true;
    return deckBattleCards();
}
function _ctLDone(k) { const L = _ct.lesson; if (L && L.done.indexOf(k) < 0) L.done.push(k); }
// the Carrier's egg evolved (circuitTutorialRobotEvolved): battle 2's finish comes the round after
function _ctLEvolved() { const L = _ct.lesson; if (L && L.match === "next" && !L.evolved && typeof _cb !== "undefined") L.evolved = _cb.round || 1; }
// YOUR ROUND BEGINS (js/cardbattle.js _cbYourTurn, last): the step's line and hint
function circuitTutorialLessonRound() {
    const L = _ct.lesson; if (!L || typeof _cb === "undefined") return;
    L.round = _cb.round; L.attached = false; L.want = null;
    const was = L.step;
    if (L.match === "next" && L.cur && L.done.indexOf(L.cur) < 0) { if (L.chained) L.chained = false; else { L.passed.push(L.cur); L.cur = null; } }   // (a goal not met in its round is passed; one that came mid-round has this round)
    if (L.match === "next" && L.step && !L.released && _ctLGoalOpen(L, "lent")) _ctLLentPay();
    let step = _ctLNext(L); L.step = step;
    if (L.match === "carrier") {
        _ctLQuiet();   // (last round's line, if it is still up: this round's comes)
        if (step === "undo" && !(_ctLCan("walk") && (_ctLCan("basic") || _ctLCan("move")))) { (L.skip = L.skip || []).push("undo"); step = L.step = _ctLNext(L); }   // (no hex to move to, or no attack to make after: the lesson is not taught)
        if (step === "undo") { if (L.saidAt !== "undo") { L.saidAt = "undo"; _ctLSay("undoMove"); } _ctLHint("undoMove"); L.want = "walk"; }   // (lesson 7: MOVE it back, then UNDO, then hit: circuitTutorialLessonOrdered, _ctLUndone)
        else if (step === "free") { if (!L.released) { L.released = true; _ctLSay(L.done.indexOf("undo") >= 0 ? "free" : "freeNoUndo"); if (typeof targetFirstOn === "function" && targetFirstOn() && L.done.indexOf("tap") < 0) { L.tap = true; _ctLSay("tap"); } } _ctLHint(L.tap ? "tap" : ""); }   // (the enemy glows till it is tapped: circuitTutorialTapHint)
        else if (step === "move" && _ctLPickFirst(L)) { if (L.saidAt !== "pick") { L.saidAt = "pick"; _ctLSay("pick"); } _ctLHint("pick"); L.want = "pick"; }   // (lesson 1, PICK: nothing else till you have tapped your follower)
        else { if (L.saidAt !== step) { L.saidAt = step; _ctLSay(step); } _ctLHint(step); L.want = step === "move" ? "walk" : step === "attack" ? "basic" : "attach";
            if (!_ctLCan(L.want)) { _ctLDone(step); L.want = null; _ctLHint(""); } }   // (its card cannot be played now: the step is passed)
    } else {
        if (step === "plan") { _ctLSay("plan"); _ctLHint("plan"); _ctLDone("plan"); _ctLLentSure();
            if (L.pack && !L.packSaid) { L.packSaid = true; try { const P = typeof STARTER_PACK !== "undefined" ? STARTER_PACK : null, n = P ? Object.keys(P.cards).map(id => (tacticDef(id) || { name: id }).name + " \u00d7" + P.cards[id]).join(" \u00b7 ") : ""; if (P && typeof _cbLogAdd === "function") _cbLogAdd("THE CRYSTAL \u00b7 " + P.name + " \u00b7 " + n + " \u00b7 YOURS TO KEEP", "you"); } catch (e) {} } }   // (THE STARTER PACK given: a line in the battle log; the words the agent's, PROVISIONAL)
        else if (step === "wait") { L.cur = null; _ctLHint("wait"); }
        else if (step === "finish") { L.cur = null; if (!L.released) _ctLFinish(L); else _ctLHint("finish"); }
        else if (step === was && L.cur === step) _ctLHint(step);   // (a goal that came at once in the last round: this round is its own, nothing said twice)
        else _ctLGoalSet(L, step, false);
        if (L.round > 1 && !L.released && L.done.indexOf("instinct") < 0 && ((typeof _cbInstLevel === "function" ? _cbInstLevel() : 1) > L.inst0 || L.round >= 3)) { _ctLDone("instinct"); _ctLSay("instinct", null, false, "ctut:lesson:instinct"); }   // (lesson 15: no goal; said when your Instinct has gone up, or in round 3)
    }
}
// LESSON 1, PICK, and 2, ITS CARD (the redesign; the uniform battle screen only: there a follower's cards are in sight once you have picked it, and the tutorial does not pick it for you)
function _ctLPickFirst(L) { return !L.picked && typeof uniformOn === "function" && uniformOn() && !(typeof _cbEls !== "undefined" && _cbEls && _cbEls.popF && typeof player !== "undefined" && _cbEls.popF !== player); }
function circuitTutorialLessonPicked(f) {   // one of yours picked (js/battleui.js _uniPortfolio): its card's line, then MOVE's
    const L = _ct.lesson; if (!L) return;
    { const now = _ctF(), fresh = f !== L.pickF || now - L.pickAt > 3; L.pickAt = now; L.pickF = f; if (fresh && L.cur === "dice") circuitTutorialLessonDie(); }   // (lesson 14: its card opened anew)
    if (L.want !== "pick") return; L.picked = true; _ctLDone("pick"); if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:lesson");   /* (the asking line goes: it is done) */ _ctLSay("card", f, true); L.saidAt = "move"; _ctLSay("move", f); _ctLHint("move", f); L.want = "walk";
    if (!_ctLCan("walk")) { _ctLDone("move"); L.want = null; _ctLHint(""); }
}
function _ctLFinish(L) { L.released = true; _ctLSay("finish"); _ctLHint("finish"); }
// lesson 10 needs a MODIFY card for an attack in your hand as its round begins (the starter cards cost nothing: nothing to pay)
function _ctLLentPay() { _ctLLentSure(); }
// lesson 10 needs a MODIFY card for an attack in your opening hand: if the deal brought none, one of the deck's is changed for another card of the hand (the agent's, PROVISIONAL)
function _ctLLentSure() {
    try { const T = _cb.tc, atk = id => _ctLJab(id); if (!T || !T.hand || T.hand.some(atk)) return;
        const j = T.pool.findIndex(atk), i = T.hand.findIndex(id => id !== "shuffle" && !atk(id)); if (j < 0 || i < 0) return; const a = T.hand[i]; T.hand[i] = T.pool[j]; T.pool[j] = a; if (typeof _cbRefresh === "function") _cbRefresh(); } catch (e) {}
}
function _ctLCan(want) {   // can the step's card be played by one of yours now?
    const sq = _ctLSquad(); if (!sq.length) return false;
    if (want === "attach") return typeof cardBattleEnergyHand === "function" && cardBattleEnergyHand().length > 0;
    return sq.some(f => typeof cardBattleCards === "function" && cardBattleCards(f).some(c => c.kind === want && c.ready));
}
// THE LESSON'S HAND AND BANK (js/cardbattle.js _cbRoundDraw, asked before the round's draw, and _cbBankEnd, as your turn ends; the agent's, PROVISIONAL): battle 1's rounds are scripted so each
// lesson has what it names and nothing else: no card is drawn in its rounds (the follower's own cards are the lesson); the MOVE round's end gains no energy (`hold`), so the BASIC ATTACK round's
// end brings the first (ENERGY FROM INSTINCT, 2026-12-20: Instinct's energy shoots into the bank, the link shown) and the energy lesson's round holds that one; should the bank be empty
// then, one is put in it (`energy`). The first free round draws as any (no opening hand since 2026-12-20). Battle 2 is dealt as any battle. { energy: n, hold }, or null: the game's own rule
function circuitTutorialLessonDraw() {
    const L = _ct.lesson; if (!L || L.match !== "carrier" || L.released) return null;
    const step = _ctLNext(L); if (step === "free") return null;
    // A MAGE'S BASIC ATTACK COSTS ENERGY (the owner's player, from a game, 2026-12-28: "she started from the tutorial and she's unable to drag one of her cards [...] attack because it's a mage and
    // has no energy"). The BASIC ATTACK lesson's round had no energy in it (the first comes as that round ends), so with a Mage picked its lesson's card could not be played and the lesson could
    // not be passed: since the follower became yours to pick (2026-12-26) and never tried, the tests' dice always picking a Technician. Now that round holds what the follower's basic attack
    // costs (a Mage's 1; a Brawler's and a Technician's nothing, as before), so the card is ready and the Crystal's words are true as they stand. It pays from your hand, as any cost does.
    const need = step === "attack" && typeof cardBattleCost === "function" ? _ctLSquad().reduce((n, f) => Math.max(n, cardBattleCost(f, "basic", null) | 0), 0) : 0;
    return { energy: step === "energy" && typeof cardBattleEnergyHand === "function" && !cardBattleEnergyHand().length ? 1 : need, hold: L.step === "move", step };
}
// EVERY ROUND OF A LESSON MATCH HAS THE ENERGY YOUR FOLLOWERS' BASIC ATTACKS COST (js/cardbattle.js, after the round's draw; 2026-12-28, with the BASIC ATTACK lesson's, above). In battle 2 your
// followers may be two Mages, and its rounds bring 1 energy from Instinct: from round 3 one of them could not attack, round after round. Now, as each of your rounds begins in either lesson
// match (but battle 1's scripted rounds, which hold what their lesson names), your hand is topped up to what your living followers' basic attacks cost together, less what each already holds on it and what your hand and bank hold. No Mage: nothing added.
// The tutorial's own, gone with it; how many it added. THE AGENT'S, PROVISIONAL.
function circuitTutorialLessonTopUp() {
    const L = _ct.lesson; if (!L || typeof _cb === "undefined" || !_cb.en || typeof cardBattleCost !== "function" || typeof _cbBankGain !== "function") return 0;
    if (circuitTutorialLessonDraw()) return 0;   // (battle 1's scripted rounds have what their lesson names and nothing else: MOVE's round no energy, BASIC ATTACK's its cost, above)
    let need = 0; for (const f of _ctLSquad()) { const c = cardBattleCost(f, "basic", null) | 0; if (c > 0) need += Math.max(0, c - (typeof cardBattleEnergyOf === "function" ? (cardBattleEnergyOf(f) || []).length : 0)); }
    const have = _cb.en.hand.length + (typeof cardBattleStoreOn === "function" && cardBattleStoreOn() && typeof _cbStoreOf === "function" ? _cbStoreOf(_cb).length : 0), k = need - have; if (!(k > 0)) return 0;
    _cbBankGain(_cb, k, Infinity); return k;
}
// THE FIRST MOVE ALWAYS WORKS (js/cardbattle.js _cbGrid; the novice's play test, 2027-01-02: Toasty's egg stepped onto the spot he had picked, and his very first order did nothing): in battle 1's
// MOVE round the robot's egg keeps off your follower's way and its spot. Nowhere else: in any other round getting in the way is fair. The agent's, PROVISIONAL.
function circuitTutorialLessonWay(u) { const L = _ct.lesson; return !!L && L.match === "carrier" && L.step === "move" && !!u && !!_cb.foes && _cb.foes.indexOf(u) >= 0; }
// AND NO EGG OF THE ROBOT'S OUT OF REACH (js/cardbattle.js _cbDiceRound; the same day: an egg rolled GAINS ALTITUDE and for four rounds nothing of his could touch it): in a lesson match a robot's egg
// that rolls it rolls again. The agent's, PROVISIONAL.
function circuitTutorialDice(rolled, foes) {
    if (!_ct.lesson || !Array.isArray(rolled) || typeof diceRoll !== "function") return;
    for (const r of rolled) for (let i = 0; i < 12 && r && r[1] === "altitude" && foes.indexOf(r[0]) >= 0; i++) r[1] = diceRoll(r[0], false) || r[1];
}
// WHERE YOU ARE SENT (js/facility.js, the map): the tutorial's robot while you are to go to it, else null
function circuitTutorialGoal() {
    const b = _ct.beat, M = b === "carrier" || b === "next" ? b : (b === "egg1" || b === "egg2") && _ct.away ? b : null; if (!M) return null;
    const r = _ctRobot(M === "carrier" ? "carrier_fire" : M === "next" ? "carrier_ice" : _ctEggMatch(M).robot); return r ? { x: r.x, y: r.y, name: r.def.name, col: r.col || CIRCUIT_TUTORIAL.col } : null;
}
// AN ORDER GIVEN IN A LESSON (js/cardbattle.js _cbOrder): why it is refused, or null
function circuitTutorialLessonGate(f, kind, id) {
    const L = _ct.lesson; if (!L) return null;
    if (kind === "attach") return null;   // (an energy card attached: never refused)
    const W = L.want; if (!W || W === "attach" && L.attached) return null;
    if (W === "attach" || W === "pick" || W === "undo") return _ctLX().refuse + L.hint;
    if (W === "hit") return kind === "basic" || kind === "move" ? null : _ctLX().refuse + L.hint;   // (lesson 7: any attack of its own)
    if (kind === W) return null;
    const c = typeof cardBattleCards === "function" ? cardBattleCards(f).find(q => q.kind === W) : null; if (!c || !c.ready) return null;   // (its card cannot be played: no gate)
    return _ctLX().refuse + L.hint;
}
function circuitTutorialLessonOrdered(f, kind, id) {   // an order given (js/cardbattle.js _cbOrder): the step done
    const L = _ct.lesson; if (!L) return;
    if (L.step === "undo") { if (L.want === "walk" && kind === "walk") { L.want = "undo"; _ctLSay("undoTake", f, true); _ctLHint("undo"); } else if (L.want === "hit" && (kind === "basic" || kind === "move")) { L.want = null; _ctLHint(""); } return; }   // (lesson 7: the MOVE ordered, UNDO asked for; then the hit)
    if (L.want === "walk" && kind === "walk") { _ctLDone("move"); L.want = null; _ctLHint(""); _ctLQuiet(); }
    else if (L.want === "basic" && kind === "basic") { _ctLDone("attack"); L.want = null; _ctLHint(""); _ctLQuiet(); }
}
// A LESSON'S LINE GOES ONCE WHAT IT ASKS IS DONE, and as a new round of battle 1 begins (found with a real finger, 2026-12-29: in round 2 the Crystal's box still said round 1's "Hold your
// follower and drag it to a glowing spot" under the banner's DRAG YOUR FOLLOWER ONTO THE EGG: a line waits its reading time behind the one before it, so the box could be a step behind the
// banner). The pick's line has gone this way since it was built. Battle 2's lines keep their order (its goals come one on another).
function _ctLQuiet() { if (typeof dialogueDismiss === "function") dialogueDismiss("ctut:lesson"); }
function circuitTutorialLessonAttached(el, f) {   // an energy card attached (js/cardbattle.js cardBattleAttach): battle 1's energy step, then its second attack named
    const L = _ct.lesson; if (!L || L.want !== "attach" || L.attached) return;
    L.attached = true; _ctLDone("energy"); L.want = null; { const paid = typeof cardBattleCost === "function" && f ? cardBattleCost(f, "move", (cardBattleCards(f).find(c => c.kind === "move") || {}).id) > 0 : false; _ctLSay(paid ? "energyThen" : "energyThenFree", f, true); } _ctLHint("energyThen", f);   // (the approved line where its second attack costs energy; else the line that is true of it)
}
// its finish has come: the next blow that lands on this egg knocks it out (below; asked by the damage on your cards too, js/attackguess.js)
function circuitTutorialFells(t) { const L = _ct.lesson; return !!(L && L.released && t && t.isRival && typeof _cb !== "undefined" && _cb.foes && _cb.foes.indexOf(t) >= 0); }
// YOU CANNOT LOSE (js/helpers.js applyDamage): a blow that would fell one of yours in a lesson match leaves it at 1 health (no pause, no line: the owner, 2026-12-12); a blow that would fell
// the robot's last egg before its lesson is taught leaves that at 1 too. The damage to take
function circuitTutorialSpare(t, dmg) {
    const L = _ct.lesson; if (!L || !t || !(dmg > 0) || typeof _cb === "undefined" || _cb.phase !== "on" || !(t.health > 0)) return dmg;
    // THE FINISH OF A LESSON MATCH (the owner, 2026-12-29: "I don't think it was just wording. Make sure all the tiles and elements move like the game wants"; MEASURED by playing it as its commands say:
    // Toasty's egg has 23 health and your first follower's hit takes 2, so "Now win the battle!" was a dozen rounds more of the same hit, your follower stunned every other round and held at 1
    // health by YOU CANNOT LOSE: after 14 rounds the egg still had 10). The lesson was written for an egg all but beaten by then (it is "kept at 1 health" till the lessons are taught): so once
    // they are (L.released), the next blow that lands on Toasty's egg knocks it out. BATTLE 2 THE SAME, measured the same way: two followers giving a hit each round had the FROST MAW at 8
    // health and the other egg at 14 after 20 rounds, your second follower held at 1 from round 3: from its finish ("Now win the battle! Knock out the eggs!") a blow that lands on one of its
    // eggs knocks that one out. A blow that does no damage (blocked whole) does not. Only in the two lesson matches. THE AGENT'S, PROVISIONAL.
    if (circuitTutorialFells(t)) return Math.max(dmg, t.health);
    if (dmg < t.health) return dmg;
    if (t.isFollower && t.team === "green" && _cb.squad && _cb.squad.indexOf(t) >= 0) return Math.max(0, t.health - 1);   // (spared every time)
    if (t.isRival && !L.released && _cb.foes.indexOf(t) >= 0 && !_cb.foes.some(a => a !== t && !a.dead && a.health > 0)) return Math.max(0, t.health - 1);
    return dmg;
}
// THE ROBOT'S SCRIPT in a lesson match (js/circuitcards.js): calm (no tactic card: battle 1 till its round 4); battle 2's plays its deck by its style
function circuitTutorialRobotScript(R) {
    const L = _ct.lesson; if (!L || !R || R.id !== L.robot) return null;
    if (L.match === "carrier") return { calm: !L.released };
    return null;
}
function circuitTutorialRobotBeep(k) { if (_ct.lesson) _ctBeep(k); }
