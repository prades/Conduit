// ─────────────────────────────────────────────────────────
//  THE BEGINNER TOURNAMENT (docs/FACILITY-CIRCUIT.md §0; docs/QUEST-LINE.md chapter 3)
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2027-01-02, by question box): "MATCH 1: TOASTY", "TOASTY: same but stronger", then BLAZE, then PROMO; "LOSE: start over"; BLAZE "burns out", two fire and one electric, his own card, "overheats and reboots"; PROMO
// "Something else, Sponsor plays", "new sponsor every 2 rounds", "three random sponsors", "logos on its chest", "bored", "nothing changes", "wakes up". "Yes, start building the three fights".
//   THE RUN      three matches in a row, in the arena. It is open once the board's four WINs are up, and asks for three followers. Walk in and the Crystal asks; say yes and the first opponent comes out. Between two matches you may
//                walk off, change your deck or your squad, and come back to the same match. Lose one, or run from it, and you start over from match 1. Your followers are healed after every battle, as ever.
//   TOASTY       plays as he always does, with three followers and his own cards (none of DOUBLE EIGHT's cheap ones). While he is in the arena he is not in the Main Hallway.
//   BLAZE        REDLINE: as each round begins he burns the top three cards of his own deck, and his side hits harder that round for each. His deck runs out: then there is nothing to burn. Beaten, he overheats and reboots, and gives
//                you PEDAL DOWN (js/cardburn.js), once.
//   PROMO        three sponsors drawn at random for each fight, one follower each, their logos on its chest before you start. Every two rounds the next one: that company's cards in its deck, that company's way of playing, and one
//                card of it straight into its hand each round. What comes next is always shown.
//   THE PLACES   the arena's lamps are projectors (the owner: "It will take place in the arena, and it turns into a floating asteroid, a beach at dusk, and a stadium", the stadium a field of barley since): each match in a place of its
//                own, a look only. "CHANGE: between matches": you stand there, the lamps flare, the old place breaks into light and the new one draws itself in around you; then the next one comes in. Walk off the court and the arena is
//                the arena again; walk back and the place is back. view3d/arenaplaces.js, view3d/placechange.js.
// NOT BUILT: what you win (PROMO's sponsor deal, a pack of every company), PROMO
// outside the Card Shop, the rematches, the robots dropping DOUBLE EIGHT's cards, the Expert.
// Its opponents are CIRCUIT.guests (js/circuit.js circuitDef): they go through the Circuit's own challenge and battle. Saved: questState("tourney"). Hooks: js/circuit.js, js/circuitcards.js, js/cardbattle.js, js/blaze.js, js/story.js,
// js/results.js, js/battleui.js. Their bodies: view3d/robot.js (TOASTY), view3d/blazebot.js, view3d/promobot.js.
// EVERY NUMBER HERE, and every word not marked approved, IS THE AGENT'S, PROVISIONAL.
const TOURNEY = {
    squad: 3,
    step: 2.6,                 // tiles past the court's edge that are still "in the arena"
    gone: 15,                  // tiles from the middle at which the opponent goes away till you are back
    from: 4.6, reach: 7,       // tiles: how far out one walks in from; how near you must be for its question
    quiet: 30, bye: 14,        // frames with nobody talking before the next thing is said; before one that is beaten goes
    redline: { burn: 3, each: 0.2 },                     // BLAZE: cards burned a round; how much harder his side hits that round for each
    sponsor: { rounds: 2, energy: 4 },                   // PROMO: rounds a sponsor; energy cards of each follower's element in its deck
    col: "#ffce5e",
    places: true,              // the arena turns into TOURNEY_PLACES, one a match (a place's name: that one in all three, to look at it; anything else: the arena as it is)
    change: { swap: 66, end: 150, quick: 18, quickEnd: 52, edge: 0.15, back: 0.7 },   // (frames: when one place goes and the next is there; when the change is over; the same as you walk off or back. edge: tiles past the court that are off it; back: this far inside, you are on it again)
    lines: {
        open: "The doors are OPEN! THE BEGINNER TOURNAMENT, in the arena. Bring three followers!",
        picked: "I picked the music! And the doors are OPEN: THE BEGINNER TOURNAMENT, in the arena. Bring three followers!",        // (a game whose four WINs were up before this was built)
        few: n => "Three followers, or no tournament. You have " + (n === 1 ? "one" : n === 2 ? "two" : "none") + ". Win an egg off a robot and come back!",
        enter: ["Welcome to THE BEGINNER TOURNAMENT! Three matches, one night.", "Lose one and you start over. Are you in?"],
        again: "Back for more? Three matches, from the top. Are you in?",
        champ: "My winner! You want to do it ALL again? Three matches, from the top.",
        call: ["Match one! You know him. You've BEATEN him. He's been practicing: TOASTY!", "Match two! He's fast, he's loud, he's probably on fire: BLAZE!", "The FINAL! Your champion, brought to you by absolutely everyone: PROMO!"],
        next: ["", "One down! Who's next? Stay right there.", "TWO! One more and it's yours."],
        lost: "Ooh, so close! The tournament starts over. From the top, whenever you're ready.",
        ran: "You left? In the MIDDLE? Well, it starts over from the top.",
        won: ["A winner! On MY stage!", "THE BEGINNER TOURNAMENT is yours! Somebody find me confetti!"],                            // (its first line: the draft the owner passed with the story)
        dead: "...Blaze? Did somebody unplug him?",
    },
    hello: {
        tourney_toasty: ["You AGAIN? Good. Last time I had those cheap cards. TONIGHT I brought my own.", "Ready when you are. I was ready YESTERDAY."],
        tourney_blaze: ["Told you I'd see you in the bracket.", "I burn hot and I burn FAST. Try to still be standing when I'm done."],
        promo: ["Hi. Welcome to the final.", "Do we have to do the whole speech?"],                                                // (approved, 2027-01-02)
    },
    // BLAZE OVERHEATS AND REBOOTS (the owner: "smoke, fans screaming, his screen goes black; he boots up calm for the first time and hands you the card"). do: what happens before the line; mad: how hot he burns from there on
    reboot: [{ who: "b", text: "No. No no no. One more lap. I've got... I've got one more...", mad: 1, do: "smoke" },
        { do: "off", wait: 130, mad: 0 }, { who: "c", text: "dead" }, { do: "boot", wait: 170, mad: 0 },
        { who: "b", text: "...Oh. It's quiet in here.", mad: 0 }, { who: "b", text: "You beat me. At full speed. Nobody does that.", mad: 0 },
        { who: "b", text: "Here. PEDAL DOWN. It's mine, so there's only one way to get it, and you just did it.", mad: 0.08 },
        { who: "b", text: "Don't make it weird. I'm still faster than you.", mad: 0.3 }],
    gives: "pedal_down",
};
const TOURNEY_IDS = ["tourney_toasty", "tourney_blaze", "promo"], TOURNEY_PLACES = ["asteroid", "beach", "barley"];   // (each match's own)
CIRCUIT.guests = [
    { id: "tourney_toasty", as: "carrier_fire", tourney: 1, style: "fire", name: "TOASTY", forms: ["quillstone", "embercowl", "thermite"], level: 6, dice: 1 },
    { id: "tourney_blaze", as: "blaze", tourney: 2, style: "fire", play: "blaze", title: "YOUR RIVAL", col: "#ff6a2a", name: "BLAZE", forms: ["electroskink", "embercowl", "thermite"], level: 7, dice: 2 },
    { id: "promo", tourney: 3, style: "core", play: "sponsor", title: "THE CHAMPION", col: "#4aa3ff", name: "PROMO", forms: ["grindstone", "hornshell", "blightspider"], level: 8, dice: 2 },
];
Object.assign(CIRCUIT.lines, {
    tourney_toasty: { challenge: "Lever DOWN! Let's GO!", challengeAgain: "Round TWO! Or three! I'm not counting! GO!",
        lose: "...I read the BACK of my cards and everything.", loseAgain: "Again?! Okay. OKAY. You're hot. I'll say it. You're HOT.",
        win: "HA! Warm and crispy! Who's next? ...Nobody? Oh. I go home now?" },
    tourney_blaze: { challenge: "Pedal DOWN!", win: "Too slow, rookie! Go cool off. I can't.", winAgain: "Lapped you. AGAIN." },   // (beaten, he has no line here: he reboots)
    promo: { challenge: "This match is brought to you by everyone on my chest.", lose: "Wait. I lost? I LOST! Nobody told me it FEELS like this! Again! Do it again!",                // (approved, 2027-01-02)
        win: "And that's the show. Thank our sponsors on your way out." },
});
// ── WHAT THEY SAY WHILE THEY PLAY ── (js/circuittalk.js: every robot above the Carriers explains itself. PROMO's words of its sponsors and "Ow. Anyway." approved, 2027-01-02; the rest the agent's)
if (typeof CIRCUIT_TALK !== "undefined") Object.assign(CIRCUIT_TALK.lines, {
    // TOASTY, off his lunch break: proud, quick, everything is toast
    tourney_toasty: {
        style: "Same as ever: hottest hits first, on whoever's closest. Except TONIGHT it's three of mine, and the GOOD cards. I've been PRACTICING.",
        prey: "{T}'s closest. {T} gets toasted.", hurt: "This one's getting dark around the edges. It blocks a minute.", guard: "Two on one? RUDE. It blocks.",
        save: "I'm saving up for {COST}. I have {HAS}. I'm NOT good at waiting, so enjoy this.",
        ult: "{MOVE}! Paid for, and {N} of you are in the slot. DOWN we go!", second: "{MOVE}! {N} of you at once. That's a double-slice.", second1: "{MOVE}! It's hot, it's paid for, and {T}'s standing in it.", tool: "{MOVE}. Hurts nobody. Yet.",
        again: "{CARD}! Again!", plain: "{CARD}! {FACE}",
        inst: "DING! {An} {ARC} card, and then I did it. That's Instinct. It pops right up.", instAgain: ["{ARC}! DING!", "{ARC}. Ding!", "{ARC}! Popping up!"], variety: "TRIPLE PLAY! Three kinds in one round! Did you SEE that?",
        level: "Warming UP! Instinct {LV}. I draw {LV} a round!",
        cards: {
            heavy_blow: "HEAVY BLOW! Half again as hard, and you slide back a hex. Like butter.", guard_break: "GUARD BREAK! You were blocking? Were. You WERE blocking.", charge: "CHARGE! It moved, so it hits half again as hard. I've been running LAPS.",
            hair_trigger: "HAIR TRIGGER! Mine goes FIRST this round. Breakfast waits for nobody.", inferno_lash: "INFERNO LASH! All fire, and everyone it hits is BURNING. My favorite card. Don't tell the others.",
            breakthrough: "BREAKTHROUGH! Shoves you back and takes your spot. It's warm there now.", on_a_roll: "ON A ROLL! Every one of yours it knocks out makes it hit harder. All battle! Toast, toast, TOAST!", raw_power: "RAW POWER! Half again the damage and no tricks. I don't have tricks. I have HEAT.",
            flashpoint: "FLASHPOINT! Already BURNING? Now the fire spreads, and it's SHREDDED too. I read the back of this one.", feed_the_fire: "FEED THE FIRE! I burn one of my own cards and this hits WAY harder. It was a good card. Worth it.",
            full_throttle: "FULL THROTTLE! Harder for every other GRUDGE HEAVY card on this hit. I put them ALL on.", hold_the_line: "HOLD THE LINE! Next hit on each of mine does nothing. NOTHING!",
        },
    },
    // BLAZE: fast, loud, never admits a thing
    tourney_blaze: {
        style: "Here's the plan, rookie: I burn my OWN cards, and everything I've got hits harder. No blocks. No brakes. Still standing when the deck runs dry? You won't be.",
        prey: "{T}'s in front. I don't like people in front.", hurt: "Pit stop. Ten seconds.", guard: "Boxed in? It blocks. ONE time.",
        save: "Holding {HAS}. The big one's {COST}. Hate this. HATE waiting.",
        redline: "REDLINE! Three off the top of my deck, straight in the fire. Everything of mine hits harder this round!", dry: "...Out of gas. That's fine. That's FINE. I can coast.",
        ult: "{MOVE}! {N} of you, one corner. Too late to brake!", second: "{MOVE}! {N} of you in one pass!", second1: "{MOVE}! {T}, you're in my lane!", tool: "{MOVE}. Nobody gets hurt. Blink and it's done.",
        again: "{CARD}! Keep up!", plain: "{CARD}! {FACE}",
        inst: "{An} {ARC} card, then I DID it. Instinct. More of that, more cards. More cards, more to BURN.", instAgain: ["{ARC}! Faster!", "{ARC}. Too easy.", "{ARC}! Next!"], variety: "TRIPLE PLAY! Hat trick! Somebody write that down!",
        level: "Shifting UP! Instinct {LV}: {LV} cards a round!",
        cards: {
            inferno_lash: "INFERNO LASH! All fire, and you're BURNING. I drove through a flame decal once. It stuck.", charge: "CHARGE! It moved, so it hits half again as hard. That's just PHYSICS, rookie.", on_a_roll: "ON A ROLL! Every knockout makes it hit harder, all battle. Lap one.",
            hair_trigger: "HAIR TRIGGER! Mine goes first. I ALWAYS go first.", feed_the_fire: "FEED THE FIRE! One more card in the tank, and this one HURTS.", nothing_left_to_lose: "NOTHING LEFT TO LOSE! Every card I've burned tonight makes this hit harder. Go on. Count them.",
            flashpoint: "FLASHPOINT! You're BURNING already? Now your friends are too, and you're SHREDDED.", full_throttle: "FULL THROTTLE! The more GRUDGE HEAVY on this hit, the harder it goes. Floor it.", heavy_blow: "HEAVY BLOW! Half again as hard. Back up a hex, you're blocking my view.",
            amped: "AMPED! A little extra voltage. Who needs a fuse?", kindle: "KINDLE! An energy and a card, and it only burned ME a little. Refuel, GO.", heat_seeker: "HEAT SEEKER! You're BURNING, so this can't miss. You basically lit the runway.",
            pedal_down: "PEDAL DOWN! My WHOLE hand in the fire. All of it. One hit. You feel that? That's the floor.", hold_the_line: "HOLD THE LINE. Next hit on each of mine does nothing. That's armor. It's a RACING thing.",
        },
    },
    // PROMO: half asleep, reading it all off a card. It has no lines of its own for a card: it reads what is printed on it
    promo: {
        style: "So. I play how my sponsor plays. Every two rounds I get a new one. The next logo's already up there, so... no surprises. Yay.",
        prey: "{T} is nearest. The contract says nearest.", hurt: "This one's hurt. It blocks. That's in the safety section.", guard: "Two of yours on this one, so it blocks. Page four.",
        save: "I'm holding {HAS}. The big one costs {COST}. We'll be right back.",
        sponsor: "And now a word from {M}. {S}", ow: "Ow. Anyway.",
        ult: "{MOVE}. Paid for by {N} of you standing in it. I didn't write that.", second: "{MOVE}. {N} of you, one low price.", second1: "{MOVE}. {T} is in it. Results may vary.", tool: "{MOVE}. Hurts nobody. Ask your doctor.",
        again: "{CARD}. You've seen the ad.", plain: "{CARD}. It says here: {FACE}",
        inst: "{An} {ARC} card, then I did the thing. That's Instinct. They clap for that.", instAgain: ["{ARC}. Yay.", "{ARC}. Hooray.", "{ARC}. Clap clap."], variety: "TRIPLE PLAY. Three kinds of card. There's supposed to be confetti.",
        level: "Instinct {LV}. {LV} cards a round. Like and subscribe.",
        cards: { hold_the_line: "HOLD THE LINE. The next hit on each of mine does nothing. Terms apply." },
    },
});
const _tn = { F: null, t: 0, quiet: 0, here: false, asked: false, called: 0, hush: false, out: null, bye: null, boot: null, next: 0, say: null, turned: 0, full: 0, more: 0, place: null, change: null };   // (turned: the match the arena has been turned for; place: what it is now; change: { from, to, f0, full } while it turns. out: who is on the floor; bye: one whose match is over, there till it has had its say)
function _tnF() { return typeof frame !== "undefined" ? frame : 0; }
function tourneyState() { return questState("tourney"); }
function tourneyOn() { return typeof storyOn === "function" && storyOn() && typeof _bzPlace === "function" && !!_bzPlace(); }
function tourneyOpen() { return tourneyOn() && storyState().seenAt > 0 && boardCount() >= 4; }   // (the four WINs up and THE BOARD looked at)
function tourneyReady() { return tourneyOpen() && !(typeof blazeBoardDue === "function" && blazeBoardDue()) && !(typeof blazeScene === "function" && blazeScene()); }   // (BLAZE's formations first: "I'll see you in the bracket")
function tourneyAt() { return tourneyOn() ? Math.max(0, Math.min(3, tourneyState().at | 0)) : 0; }   // the match you are on, 1 to 3; 0: not in it
function tourneyMatchName(n) { return n < 3 ? "MATCH " + n + " OF 3" : "THE FINAL"; }
function tourneyRobot(n) { const id = TOURNEY_IDS[n - 1]; return _ci.robots.find(r => r.id === id) || null; }
function tourneySquad() { return typeof _fmnSquad === "function" ? _fmnSquad().length : 0; }
function _tnHere(d) { const B = _bzPlace(); return !!B && Math.hypot(player.x - B[0], player.y - B[1]) <= (d || B[2] + TOURNEY.step); }
function _tnSave() { if (typeof facilitySaveWrite === "function") facilitySaveWrite(); }
function tourneyReset() { Object.assign(_tn, { F: null, t: 0, quiet: 0, here: false, asked: false, called: 0, hush: false, out: null, bye: null, boot: null, next: 0, say: null, turned: 0, full: 0, more: 0, place: null, change: null }); }

// ── THE OPPONENTS ON THE FLOOR ── (js/circuit.js circuitPlace: made with the others, out of sight)
function tourneyPlace() {
    const B = typeof _bzPlace === "function" ? _bzPlace() : null; tourneyReset(); _tn.F = _fp.F; if (!B) return 0; const Q = tourneyState();
    for (const D of CIRCUIT.guests) _ci.robots.push({ id: D.id, def: D, x: B[0], y: B[1], homeX: B[0], homeY: B[1], dir: Math.PI / 2, homeDir: Math.PI / 2, goal: null, zone: null, fight: null, walk: null, rest: 0, full: 3, beaten: Q["beat" + D.tourney] > 0, wins: Q["beat" + D.tourney] | 0, losses: Q.best >= D.tourney && Q.lost > 0 ? 1 : 0, forms: [], col: D.col || circuitColour(D.style), in: true,
        mad: 0.6, walked: 0, spin: 0, steer: 0, lean: 0, dive: 0, logos: null, spon: -1 });
    return CIRCUIT.guests.length;
}
function tourneyHas(id) { const r = _tn.out; return !!r && r.def.as === id; }   // (TOASTY is in the arena: not in the Main Hallway, js/circuit.js _ciHallOut)
function tourneyBlaze() { return !!_tn.boot || (tourneyAt() === 2 && !!_tn.out && _tn.out.def.tourney === 2); }   // (BLAZE is wanted in the middle of the arena, not on his laps: js/blaze.js)
function tourneySpot() {   // the middle of the court, or beside it when you are standing there
    const B = _bzPlace(), ok = (x, y) => facilityFloorAt(x, y, _fp.F) && Math.hypot(player.x - x, player.y - y) > 2; if (ok(B[0], B[1])) return [B[0], B[1]];
    for (const d of [2.2, 3.2]) for (let k = 0; k < 8; k++) { const a = Math.atan2(B[1] - player.y, B[0] - player.x || 0.001) + [0, 1, -1, 2, -2, 3, -3, 4][k] * Math.PI / 4, x = B[0] + Math.cos(a) * d, y = B[1] + Math.sin(a) * d; if (ok(x, y)) return [x, y]; } return [B[0], B[1]];
}
function _tnIn(r) {   // it comes in
    const B = _bzPlace(), s = tourneySpot(), D = r.def; _tn.out = r; r.goal = r.walk = null; r.homeX = s[0]; r.homeY = s[1]; r.homeDir = Math.atan2(player.y - s[1], player.x - s[0]); r.full = 3; r.awake = 0; if (D.tourney === 3) tourneySponsors(r);
    if (D.as === "carrier_fire") { const h = _ci.robots.find(q => q.id === D.as); if (h && !h.in) { h.in = true; h.pass = null; h.walk = h.goal = null; const b = _ciHallAt(-CIRCUIT.hall.door.deep); h.x = h.homeX = b[0]; h.y = h.homeY = b[1]; if (_ci.ask === h) _ciAskStop(); } }   // (his hallway self is behind the Carriers' door; he comes out of it again after)
    if (D.as === "blaze") { blazeView(); r.in = true; return; }   // (js/blaze.js drives him there; he stands in for himself once he has stopped)
    const a = Math.atan2(s[1] - player.y, s[0] - player.x), x = B[0] + Math.cos(a) * TOURNEY.from, y = B[1] + Math.sin(a) * TOURNEY.from, ok = facilityFloorAt(x, y, _fp.F); r.x = ok ? x : s[0]; r.y = ok ? y : s[1]; r.in = false; r.dir = Math.atan2(s[1] - r.y, s[0] - r.x);
    _tnPop(r);
}
function _tnPop(r) { if (typeof elementEffects === "undefined") return; elementEffects.push({ type: "ring", x: r.x, y: r.y, radius: 1.3, color: r.col, life: 40 }); elementEffects.push({ type: "impact", x: r.x, y: r.y, color: r.col, radius: 0.9, life: 22 }); }   // (the arena's projectors put it there, and take it away)
function _tnBye(r) { if (r.def.as === "blaze" || r.in) _tnOut(); else { _tn.out = _tn.bye = r; r.homeX = r.x; r.homeY = r.y; } }   // (its match is over: it stays for its last words; BLAZE drives off himself)
function _tnOut() { const r = _tn.out; if (!r) return; _tn.out = _tn.bye = null; if (r.def.as !== "blaze" && !r.in && _tnHere(TOURNEY.gone)) _tnPop(r); r.in = true; r.goal = r.walk = null; if (typeof dialogueDismiss === "function") dialogueDismiss("tourney:ask"); }   // (it is off; BLAZE drives back to his laps by himself)
function _tnThere(r) {   // it stands at its place
    if (r.def.as !== "blaze") return !r.in && Math.hypot(r.x - r.homeX, r.y - r.homeY) < 0.1; const V = _bz.v; if (_bz.mode !== "stand" || !V) return false;
    r.x = r.homeX = V.x; r.y = r.homeY = V.y; r.dir = r.homeDir = V.dir; r.in = false; return true;
}

// ── WHAT IS SAID ──
function _tnSay(text, o) { _tn.quiet = 0; return dialogueSay("crystal", text, Object.assign({ key: "tourney:" + String([].concat(text)[0]).slice(0, 24), group: "tourney" }, o || {})); }
function _tnBusy() { return _bzBusy() || (typeof resultsOn === "function" && resultsOn()) || (typeof newCardsWaiting === "function" && newCardsWaiting()); }   // (PEDAL DOWN shown before the Crystal goes on)
function tourneyEnter() { const Q = tourneyState(); if (!tourneyReady() || Q.at || tourneySquad() < TOURNEY.squad) return false; Q.at = 1; Q.tries = (Q.tries | 0) + 1; Q.spons = ""; _tn.called = _tn.more = _tn.turned = 0; _tn.hush = false; _tn.quiet = 0; if (_tn.bye) _tnOut(); dialogueDismiss("tourney:ask"); _tnSave(); return true; }
function tourneyTold(said) { const Q = tourneyState(); if (Q.toldAt) return null; Q.toldAt = _stNow(); return said ? TOURNEY.lines.open : TOURNEY.lines.picked; }   // (js/story.js, with the fourth WIN's line; else here)
function _tnAskIn() {
    const Q = tourneyState(), L = TOURNEY.lines, n = tourneySquad(); _tn.asked = true; if (n < TOURNEY.squad) { _tnSay(L.few(n)); return; }
    _tnSay(Q.wonAt ? L.champ : Q.tries ? L.again : L.enter, { key: "tourney:enter", group: "tourney:ask", hold: true, choices: [{ label: "I'M IN", sub: "TOASTY, BLAZE, THEN PROMO", col: TOURNEY.col, fn: tourneyEnter }, { label: "NOT YET", sub: "THE DOORS STAY OPEN", col: "#8aa0c8", fn: () => dialogueDismiss("tourney:ask") }] });
}
function _tnAskFight(r) {
    const D = r.def, U = circuitLineup(r); dialogueSay(circuitSpeaker(r), TOURNEY.hello[D.id], { key: "tourney:fight:" + D.tourney, group: "tourney:ask", hold: true, choices: [{ label: "FIGHT", sub: tourneyMatchName(D.tourney) + " \u00b7 THREE FOLLOWERS, LEVEL " + U.level, col: r.col, fn: () => tourneyFight(r) }, { label: "NOT YET", sub: "CHANGE YOUR DECK OR SQUAD FIRST", col: "#8aa0c8", fn: () => { _tn.hush = true; dialogueDismiss("tourney:ask"); } }] });
}
function tourneyFight(r) { dialogueDismiss("tourney:ask"); _tn.hush = true; if (_lgBusy()) return false; if (tourneySquad() < TOURNEY.squad) { _tnSay(TOURNEY.lines.few(tourneySquad())); return false; } r.dir = Math.atan2(player.y - r.y, player.x - r.x); return circuitChallenge(r.id, true); }
function tourneyTap(r) { if (!r || r.in || _lgBusy()) return false; _tn.hush = false; return true; }   // (tapped: its question again, once you are near)

// ── HOW A MATCH ENDED ── (js/circuit.js circuitTick, after its own line)
function tourneyWon(r) {
    const Q = tourneyState(), n = r.def.tourney; Q["beat" + n] = (Q["beat" + n] | 0) + 1; Q.best = Math.max(Q.best | 0, n); if (typeof resultsWon === "function") resultsWon(r, { shards: 0, stage: 0 }, {});
    _tn.called = _tn.more = 0; _tn.hush = false; _tn.quiet = 0; Q.spons = "";
    if (n === 2 && typeof blazeView === "function" && blazeView()) { const V = _bz.v; V.x = r.homeX; V.y = r.homeY; _bz.mode = "stand"; _tn.boot = { i: -1, t: _tnF(), key: null, give: false }; if (!Q.card && typeof tacticAdd === "function" && typeof CARD_CHANCE !== "undefined" && CARD_CHANCE[TOURNEY.gives] && tacticAdd(TOURNEY.gives, 1)) { Q.card = 1; _tn.boot.give = true; } }   // (yours at once, whatever becomes of the scene)
    if (n < 3) Q.at = n + 1; else { Q.at = 0; Q.wins = (Q.wins | 0) + 1; if (!Q.wonAt) Q.wonAt = _stNow(); _tn.asked = true; r.awake = 1; _tnSay(TOURNEY.lines.won, { key: "tourney:won" }); }   // (PROMO wakes up: view3d/promobot.js)
    _tnBye(r);
}
function tourneyLost(r, beat) { const Q = tourneyState(); Q.at = 0; Q.lost = (Q.lost | 0) + 1; Q.best = Math.max(Q.best | 0, r.def.tourney); Q.spons = ""; _tn.called = 0; _tn.asked = true; _tnBye(r); _tnSay(beat ? TOURNEY.lines.lost : TOURNEY.lines.ran); _tnSave(); }

// ── BLAZE REBOOTS ── (view3d/blazebot.js reads `off` and `boot` off him: his screen black, then starting up)
function _tnBoot(f) {
    const S = _tn.boot, V = _bz.v, L = TOURNEY.reboot; if (S.i < 0 && _bzBusy()) { S.t = f; return; } if (_lgBusy() || _stDown() || !_tnHere(TOURNEY.gone)) { _tnBootEnd(); return; }
    V.mad += ((S.mad === undefined ? 1 : S.mad) - V.mad) * 0.06; if (S.smoke && f % 3 === 0) _bzPuff(f, 2, true); const c = dialogueCurrent(); if (S.key) { if ((c && c.key === S.key) || dialogueLines().some(l => l.key === S.key)) return; S.key = null; S.t = f; }
    if (S.wait) { if (f - S.t < S.wait) { const k = (f - S.t) / S.wait; if (S.does === "off") V.off = Math.min(1, k * 2.2); else V.boot = k; return; } S.wait = 0; if (S.does === "off") V.off = 1; else { V.off = 0; V.boot = 0; } S.t = f; }
    if (c || (typeof dialoguePaused === "function" && dialoguePaused()) || f - S.t < 14) return; const N = L[++S.i]; if (!N) { _tnBootEnd(); return; }
    if (N.mad !== undefined) S.mad = N.mad; if (N.do === "smoke") S.smoke = true; if (N.do === "off") S.smoke = false; S.does = N.do; if (N.wait) { S.wait = N.wait; S.t = f; return; }
    if (!S.give && /PEDAL DOWN/.test(N.text)) { S.key = null; S.t = f; return; }   // (beaten before: the card is yours already)
    const o = { key: "tourney:boot" + S.i, group: "tourney:boot" }; S.key = o.key; if (N.who === "c") dialogueSay("crystal", TOURNEY.lines[N.text], o); else _bzSay(N.text, o);
}
function _tnBootEnd() { const S = _tn.boot; if (!S) return; _tn.boot = null; dialogueDismiss("tourney:boot"); if (_bz.v) { _bz.v.off = 0; _bz.v.boot = 0; } if (S.give && typeof newCardWon === "function") newCardWon(deckKeyTactic(TOURNEY.gives), 1, "BLAZE'S OWN CARD"); _tn.quiet = 0; }

// ── EACH FRAME ── (js/facilitytutorial.js facilityTutorialTick, before BLAZE's)
function tourneyTick() {
    if (typeof dialogueSay !== "function" || typeof player === "undefined" || !player || !tourneyOn() || !_ci.placed) return; const Q = tourneyState(), f = _tnF(), L = TOURNEY.lines;
    _tnPlaceTick(f); if (_tn.boot) { _tnBoot(f); if (_tn.boot) return; }
    if (_ci.active || _lgBusy()) { _tn.quiet = 0; return; }
    const here = _tnHere(), r = Q.at ? tourneyRobot(Q.at) : null; if (here !== _tn.here) { _tn.here = here; if (!here) { _tn.asked = false; _tn.hush = false; dialogueDismiss("tourney:ask"); } }
    if (_tn.out && !_tnHere(TOURNEY.gone)) _tnOut();   // (you have walked off: it waits somewhere else)
    else if (_tn.bye ? _tn.quiet >= TOURNEY.bye && !_tn.bye.awake : _tn.out && _tn.out !== r) _tnOut();   // (its last words said; PROMO, awake, stays while you do)
    const there = !!_tn.out && !_tn.bye && _tnThere(_tn.out); if (_tnBusy()) { _tn.quiet = 0; return; } _tn.quiet++; if (_tn.quiet < TOURNEY.quiet || !tourneyOpen()) return;
    if (!Q.toldAt && !_stDown() && storyState().stamps >= 4) { _tnSay(tourneyTold(false)); _tnSave(); return; }
    if (!here || !tourneyReady()) return;
    if (!Q.at) { if (!_tn.asked) _tnAskIn(); return; }
    if (tourneySquad() < TOURNEY.squad) { if (!_tn.asked) { _tn.asked = true; _tnSay(L.few(tourneySquad())); } return; }   // (one sent away in the middle of it)
    if (!_tn.out) {   // ("One down! Who's next? Stay right there.", the arena turns round you, then the call, then it comes in)
        if (_tn.called !== Q.at) {
            if (_tn.more !== Q.at) { _tn.more = Q.at; if (Q.at > 1 && Q.best >= Q.at - 1 && L.next[Q.at - 1]) { _tnSay(L.next[Q.at - 1], { key: "tourney:next" + Q.at }); return; } }
            if (_tnTurn(Q.at)) return; _tn.called = Q.at; if (Q.at === 3) tourneySponsorsRoll(); _tnSay(L.call[Q.at - 1], { key: "tourney:call" + Q.at }); return; }
        _tnIn(r); return; }
    if (there && !_tn.hush && Math.hypot(player.x - _tn.out.x, player.y - _tn.out.y) <= TOURNEY.reach) _tnAskFight(_tn.out);
}

// ── WHAT THEY SEND OUT, AND THEIR DECKS ── (js/circuit.js circuitLineup; js/circuitcards.js circuitDeckOf)
function tourneyForms(D) { if (D.tourney !== 3) return D.forms; const L = tourneySponsorList(); return L.length === 3 ? L.map(s => s.form) : D.forms; }
CIRCUIT_DECKS.tourney_toasty = { own: true, stages: [{ energy: { fire: 9, none: 3 }, tactics: { heavy_blow: 1, guard_break: 1, charge: 2, hair_trigger: 1, inferno_lash: 2, breakthrough: 1, on_a_roll: 1, raw_power: 1, flashpoint: 1, feed_the_fire: 1, full_throttle: 1 } }] };
CIRCUIT_DECKS.tourney_blaze = { own: true, stages: [{ energy: { fire: 6, electric: 4 }, tactics: { inferno_lash: 2, charge: 2, on_a_roll: 1, hair_trigger: 1, feed_the_fire: 1, nothing_left_to_lose: 2, flashpoint: 1, full_throttle: 1, heavy_blow: 1, amped: 1, kindle: 1, heat_seeker: 1, pedal_down: 1 } }] };
CIRCUIT_DECKS.promo = { own: true, stages: [], make: () => tourneyPromoDeck() };
Object.assign(CIRCUIT_PLAY, { blaze: { blocks: false, prey: "nearest", roll: true }, sponsor: { blocks: true, prey: "nearest" } });

// ── BLAZE'S REDLINE ── (js/circuitcards.js _ccDraw, as his round begins; the blow: js/cardbattle.js cardBattleSet3Mult)
function tourneyRedline(R) {
    if (!R || R.id !== "tourney_blaze") return 0; if (R.redRound === _cb.round) return R.red || 0; R.redRound = _cb.round; const P = _cbPileSync(R), out = []; for (let i = 0; i < TOURNEY.redline.burn && P.length; i++) { const e = P.pop() === "e", id = e ? R.en.pool.pop() : R.tc.pool.pop(); cardBurnAdd(R, id); out.push(_cbDullName(e ? "energy" : "tactic", id)); }
    R.red = out.length; const r = tourneyRobot(2), say = (t, c) => { if (r && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y, text: t, color: c, size: 17, life: 110, vy: -0.03 }); };
    if (out.length) { const t = "REDLINE +" + Math.round(R.red * TOURNEY.redline.each * 100) + "%"; _cbLogAdd(R.name + " \u00b7 " + t + " \u00b7 BURNS " + out.join(", "), "foe"); say(t, "#ff8a3a"); if (typeof circuitTalkSay === "function") circuitTalkSay(R, "redline"); }
    else if (!R.dry) { R.dry = true; _cbLogAdd(R.name + " \u00b7 OUT OF GAS \u00b7 NOTHING LEFT TO BURN", "foe"); say("OUT OF GAS", "#9fb0c8"); if (typeof circuitTalkSay === "function") circuitTalkSay(R, "dry"); }
    if (r) r.mad = out.length ? 1 : 0.15; return R.red;
}
function tourneyHitMult() { const R = typeof _cb !== "undefined" ? _cb.rob : null; return R && R.red > 0 ? 1 + R.red * TOURNEY.redline.each : 1; }   // (every blow of his side while he burns)

// ── PROMO'S SPONSORS ── each: its company, the follower that stands for it, how PROMO plays in its rounds (js/circuitcards.js CIRCUIT_PLAY), and the cards it puts in PROMO's deck for them: of the company's, ones a robot can play. `el`: only with a follower of that element
const TOURNEY_SPONSORS = {
    grudge: { play: "fire", cards: ["charge", "on_a_roll", "raw_power", "full_throttle", "breakthrough", "double_shift"], el: { fire: ["inferno_lash"], rock: ["landslide"], metal: ["precision_cut"] } },
    motherwall: { play: "core", cards: ["brace", "pushback", "layered_steel", "intercept", "shield_wall", "hold_the_line"], el: { core: ["bastion"], metal: ["iron_supplement"], rock: ["hammered_in"] } },
    morewatt: { play: "electric", cards: ["amped", "attune", "kindle", "capacitor", "live_feed", "chain_reaction"], el: { electric: ["plasma_drive"], core: ["elem_surge"], ground: ["pay_dirt"] } },
    kelvin: { play: "ice", cards: ["mark", "pierce", "finish", "calibrate", "cold_case", "deep_freeze"], el: { ice: ["shatter_tc"], fire: ["heat_seeker"], electric: ["pierce"] } },
    honeybane: { play: "toxic", cards: ["seep", "fester", "contagion", "mend", "restore", "corrode"], el: { toxic: ["noxious_cloud"], blossom: ["bloom_burst"], water: ["wash_away"] } },
    elsewhere: { play: "flux", cards: ["swap", "void_pull", "undertow", "lost_and_found", "splash", "tremor_step"], el: { flux: ["phase_swap_tc"], water: ["spring_tide"], ground: ["cave_in"] } },
    newpeak: { play: "toxic", cards: ["blindside", "cold_pack", "backlash", "double_dose", "bitter_end", "head_rush"], el: { toxic: ["pass_it_on"], flux: ["double_dose"], ice: ["permafrost"] } },
};
function tourneySponsorList() {   // the three of the next fight (or the last): [{ m, form }], read off the save
    const out = []; for (const q of String(tourneyState().spons || "").split(",")) { const [m, form] = q.split(":"); if (TOURNEY_SPONSORS[m] && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[form]) out.push({ m, form }); } return out;
}
function tourneySponsorsRoll() {   // three companies, three elements, and one follower of each class among them
    const Q = tourneyState(); if (tourneySponsorList().length === 3) return Q.spons; const mix = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    for (let n = 0; n < 40; n++) { const M = mix(Object.keys(TOURNEY_SPONSORS)).slice(0, 3), R = mix(["brawler", "sniper", "camper"]), used = new Set(), out = [];
        for (let i = 0; i < 3; i++) { const el = mix(CARD_MAKERS[M[i]].els.split(" ")).find(e => !used.has(e)), E = el && Object.entries(EVOLUTIONS).find(([, v]) => v.element === el && v.role === R[i] && !v.legacy && !v.aside); if (!E) break; used.add(el); out.push(M[i] + ":" + E[0]); }
        if (out.length === 3) { Q.spons = out.join(","); _tnSave(); break; } }
    return Q.spons;
}
function tourneySponsors(r) { tourneySponsorsRoll(); const L = tourneySponsorList(); r.logos = L.map(s => s.m); r.spon = -1; return L; }   // (what is on its chest: view3d/promobot.js)
function _tnCards(s) { const S = TOURNEY_SPONSORS[s.m], el = EVOLUTIONS[s.form].element; return [...new Set(S.cards.concat((S.el && S.el[el]) || []))]; }
function tourneyPromoDeck() { const L = tourneySponsorList(), energy = []; for (const s of L) for (let i = 0; i < TOURNEY.sponsor.energy; i++) energy.push(EVOLUTIONS[s.form].element); return { energy, tactics: [] }; }   // (its energy; each sponsor's cards go in as its rounds begin)
function tourneySponsorAt(round, L) { L = L || tourneySponsorList(); return L.length ? Math.floor((Math.max(1, round) - 1) / TOURNEY.sponsor.rounds) % L.length : -1; }
function tourneySponsorTick(R) {   // as its round begins, before its draw (js/circuitcards.js _ccDraw)
    if (!R || R.id !== "promo" || R.sponRound === _cb.round) return false; const L = R.sponList || (R.sponList = tourneySponsorList()), k = tourneySponsorAt(_cb.round, L); R.sponRound = _cb.round; if (k < 0) return false; const s = L[k], r = tourneyRobot(3), P = Math.floor((_cb.round - 1) / TOURNEY.sponsor.rounds);
    { const n = (_cb.foes || []).filter(a => !a.dead && a.health > 0).length; if (R.sponUp > n && typeof circuitTalkSay === "function") circuitTalkSay(R, "ow", null, "ow:" + n); R.sponUp = n; }   // (one of its followers down since its last round: "Ow. Anyway.")
    if (R.sponTurn !== P) {   // A NEW SPONSOR: the last one's cards out of its deck and hand, this one's in
        R.sponTurn = P; R.spon = k; R.sponCards = _tnCards(s); R.P = Object.assign({}, CIRCUIT_PLAY[TOURNEY_SPONSORS[s.m].play]); _cbPileSync(R); R.tc.hand = []; _cbPileShuffle(R, R.en.pool, R.sponCards.slice()); if (r) r.spon = k;
        const M = CARD_MAKERS[s.m]; _cbLogAdd(R.name + " \u00b7 THE NEXT " + TOURNEY.sponsor.rounds + " ROUNDS ARE BROUGHT TO YOU BY " + String(M.name).toUpperCase(), "foe"); if (r && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y, text: String(M.name).toUpperCase(), color: M.col, size: 17, life: 110, vy: -0.03 });
        if (typeof circuitTalkSay === "function") circuitTalkSay(R, "sponsor", { M: String(M.name).toUpperCase(), S: M.say }, "sponsor:" + P);
    } else if (R.tc.pool.concat(R.tc.hand).some(c => R.sponCards.indexOf(c) < 0)) { const mine = c => R.sponCards.indexOf(c) >= 0; _cbPileSync(R); R.tc.hand = R.tc.hand.filter(mine); _cbPileShuffle(R, R.en.pool, R.tc.pool.filter(mine)); }   // (an old sponsor's card back out of the discard pile: out again)
    return true;
}
function tourneySponsorCard(R) {   // and, its draw made, one card of its sponsor's off its deck into its hand, while it holds none of them
    if (!R || R.id !== "promo" || !R.sponCards || R.sponCard === _cb.round) return null; R.sponCard = _cb.round; if (R.tc.hand.some(c => R.sponCards.indexOf(c) >= 0) || _cbHandRoom(R) < 1) return null; const P = _cbPileSync(R), i = R.tc.pool.findIndex(c => R.sponCards.indexOf(c) >= 0); if (i < 0) return null;
    const id = R.tc.pool.splice(i, 1)[0]; let n = -1; for (let j = 0; j < P.length; j++) if (P[j] === "t" && ++n === i) { P.splice(j, 1); break; } R.tc.hand.push(id); return id;
}
// THE PLACE THE ARENA HAS TURNED INTO for the match on now (the owner, 2027-01-02: TOASTY on a floating asteroid, BLAZE on a beach at dusk, PROMO in a field of barley; "only a look"): view3d/arenaplaces.js, js/battlestage.js
// (places: true, each its own; a place's name, that one whoever you fight, to look at it)
function tourneyPlaceOf(n) { return !TOURNEY.places || !(n > 0) ? null : TOURNEY.places === true ? TOURNEY_PLACES[n - 1] || null : TOURNEY.places; }   // (match n's)
function tourneyScene() { const A = typeof _ci !== "undefined" ? _ci.active : null; return A && A.r ? tourneyPlaceOf(TOURNEY_IDS.indexOf(A.r.id) + 1) : null; }
// THE ARENA ITSELF, turned, while you stand in it (the 3D view draws it: view3d/gameview.js arenaPlace): the place of the match the lamps were last turned for, while the tournament goes on (the last one till you leave, PROMO awake)
function _tnPlaceTick(f) {
    const B = _bzPlace(), C = TOURNEY.change, c = _tn.change; if (c && (f - c.f0 >= (c.full ? C.end : C.quickEnd) || f < c.f0)) _tn.change = null; if (!B || _tn.change || _lgBusy()) return;
    const d = Math.hypot(player.x - B[0], player.y - B[1]), on = d <= B[2] + (_tn.place ? C.edge : -C.back), n = tourneyState().at | 0; if (on && n && _tn.called === n && _tn.turned !== n) _tn.turned = _tn.full = n;   /* (you were at the edge when it was called) */
    const to = on && (n || (_tn.bye && _tn.bye.awake)) ? tourneyPlaceOf(_tn.turned) : null;
    if (to !== _tn.place) { _tn.change = { from: _tn.place, to, f0: f, full: _tn.full === _tn.turned && !!to }; _tn.place = to; _tn.full = 0; }
}
function _tnTurn(n) {   // the lamps turned for match n: true while it is still going on
    if (!tourneyPlaceOf(n)) return false; if (_tn.turned !== n) { const B = _bzPlace(); if (Math.hypot(player.x - B[0], player.y - B[1]) > B[2] - TOURNEY.change.back) return false; _tn.turned = _tn.full = n; return true; }   // (you are at the edge: it turns once you are on the court, and nobody waits for it)
    return !!_tn.change;
}
function tourneyView() {   // for the 3D view, or null
    if (!_tn.place && !_tn.change) return null; const B = _bzPlace(), H = battleStageHexes(); if (!B || !H) return null; const c = _tn.change, C = TOURNEY.change;
    if (!_tn.lamps || _tn.lampsOf !== _fp.F) { _tn.lampsOf = _fp.F; _tn.lamps = (_fp.F.solids || []).filter(s => s && s.mast).map(s => s.at ? [s.at[0], s.at[1]] : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2]).filter(p => Math.hypot(p[0] - B[0], p[1] - B[1]) < B[2] + 8); }
    return { place: _tn.place, at: [B[0], B[1]], r: B[2], cells: H.cells, centre: H.centre, lamps: _tn.lamps, change: c ? { from: c.from, to: c.to, full: c.full, t: _tnF() - c.f0, swap: c.full ? C.swap : C.quick, end: c.full ? C.end : C.quickEnd } : null };
}
// what the battle's screen says of it on the robot's tile (js/battleui.js): { text, col, logos, now }, or null
function tourneyTile(I) {
    const R = typeof _cb !== "undefined" ? _cb.rob : null; if (!R || !I || I.id !== R.id) return null;
    if (R.id === "tourney_blaze") return R.red > 0 ? { text: "REDLINE +" + Math.round(R.red * TOURNEY.redline.each * 100) + "%", col: "#ff8a3a" } : R.dry ? { text: "OUT OF GAS", col: "#9fb0c8" } : null;
    if (R.id === "promo" && R.spon >= 0 && R.sponList && R.sponList.length) { const L = R.sponList, at = R.spon, left = TOURNEY.sponsor.rounds - (Math.max(1, _cb.round) - 1) % TOURNEY.sponsor.rounds; return { logos: L.map(s => s.m), now: at, next: (at + 1) % L.length, left, text: "", col: CARD_MAKERS[L[at].m].col }; }
    return null;
}
