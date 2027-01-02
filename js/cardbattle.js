// ─────────────────────────────────────────────────────────
//  CARD BATTLES, step 1: how a battle starts and how it looks (docs/CARD-BATTLES.md)
// ─────────────────────────────────────────────────────────
// The owner, 2026-11-17: fights become turn-based card battles (CARD-BATTLES.md §2). This file is the FIRST PLAYABLE STEP (§2.24: "In the 3D game, behind a switch"): a battle STARTS and
// LOOKS like one; it has no cards and no turns yet (the fight inside it is still the real-time one, until step 2 and 3 replace it).
//
// THE SWITCH (js/config.js enginePlan, ENGINE_PLAN.cards): card battles are the game's fights since the owner's word of 2026-11-23 ("I'd like to make the cards and the 3D the actual game now"):
// on at the plain address over the web; elsewhere with ?cards or ?battles=cards beside the 3D view (?engine=3d); never with ?engine=2d or ?battles=live. And only while the 3D view is
// drawing the room (js/view3d.js view3dShowing): in a room it has not built, or where it failed, the fights are in real time as before. Off, nothing here does anything.
// A BATTLE STARTS (§2.5) when you choose an enemy (a tap on a creature: js/targeting.js targetPress asks cardBattleTap first) or when a creature hits you or your squad
// (js/helpers.js applyDamage tells cardBattleHit). It takes in that creature and the creatures right round it (CARD_BATTLE.group, at most CARD_BATTLE.most).
// A FAR ENEMY (§2.27: "the player should move towards it, and the game should black screen and teleport the player right in front of the creature in the new battle screen"): you walk
// towards it for CARD_BATTLE.walk frames, the screen goes black (CARD_BATTLE.blackIn), you and your squad are put in front of it (CARD_BATTLE.land tiles), and the black lifts (blackOut).
// A near one, or one that hit you, starts where you stand.
// IN A BATTLE (§2.6, §2.26): the 3D camera eases to the middle of the fight, lower (CARD_BATTLE.pitch), turned to the side (yaw) and nearer (zoom) (view3d/gameview.js reads
// cardBattleCam through the view's bridge, view3d/gamemap.js battleCam); the 2D drawn over the picture waits (as while the camera swings: js/view3d.js view3dWorldEnd), and the edges
// darken and blur (cardBattlePost, from the 3D picture). (The wild creatures not in it walked past: gone with them on 2026-12-11.) Your squad
// and your gun go only for the creatures in it (js/npc.js, js/targeting.js targetNearest).
// IT ENDS when every creature in it is down or gone, when your squad is all down (§2.23: the game's own fall as now), or with FORFEIT (the owner, 2026-12-24: "whenever you run from a battle, it's not called running anymore. It's called forfeit" and "the opponent does not shoot you or does not attack you a last time. They just it closes out with a nice nice surrender page"; supersedes RUN and its last hit, §2.12/§2.16). The camera eases back.
// Every number here is the agent's, provisional, for the owner to judge on the iPad (CARD-BATTLES.md §11.11).
const CARD_BATTLE = {
    on: typeof ENGINE_PLAN !== "undefined" && ENGINE_PLAN.cards === true,   // (js/config.js enginePlan: the players' game over the web; else ?cards or ?battles=cards with the 3D view)
    force3d: false,             // (the tests: as if the 3D view were drawing the room)
    setup: "uniform",   // SETUP (the owner, 2026-12-29: "a preliminary phase before you start planning"; js/setupphase.js, docs/INSTINCT-BATTLES.md §9.52): "uniform" the players' screen, true everywhere, false nowhere
    endWaits: "uniform", store: "uniform",           // THE ENERGY BANK AS STORAGE (the owner, 2026-12-26; cardBattleStoreOn): energy of the hand put by in a bank that holds your Instinct level, out of the hand's count. "uniform": only with the uniform battle screen (?uniform, js/battleui.js), which alone shows the bank, until that screen is the game's; true: everywhere; false: off
    oneHand: true,              // ONE HAND, A DISCARD PILE, NO SHUFFLE (the owner, 2026-12-25, docs/DECK-ECONOMY.md; cardBattleOneHand): energy and tactic cards drawn from one deck into one hand; false: the bank before it
    supply: true,               // ENERGY FROM THE DECK (the owner, 2026-12-25; _cbSupplySet): the deck's energy is the battle's, and spent it is gone; false: the followers' elements without end
    diceShow: true,             // THE DICE, THROWN (js/diceroll.js); false: only the words over the followers
    dice: true,                 // DICE CORE in battle (owner 2026-12-24, js/dicecore.js): species dice roll in public as round 3 begins, then every two rounds
    far: 6,                     // tiles: an enemy chosen farther than this is walked to, then the black (§2.27)
    mageReach: 3,               // tiles: how far a Mage's basic shot reaches (the owner, 2026-12-11: "Mages should only be able to shoot 3 tiles for their basic"); before, as far as it could see
    mageMoveReach: 4,           // hexes: the farthest a Mage's Secondary is aimed, either side (the owner, 2026-12-25, of the agent's "shorten the Mages' second attacks to 4 hexes": "Yeah, that'll probably be good"); they reached 4 to 7. Its Ultimate keeps its own reach; a fight in real time keeps the moves' own
    group: 3.5,                 // tiles round the creature: the others in the battle with it
    most: 4,                    // creatures in one battle at most
    walk: 36,                   // frames walking towards a far enemy before the black (0.6 s)
    blackIn: 14, blackHold: 8, blackOut: 22,   // frames: the black coming, held (the move is made in it), going
    land: 2.2,                  // tiles in front of the creature where you land
    easeIn: 40, easeOut: 36,    // frames: the camera to the battle and back
    pitch: 36,                  // degrees down (the game's own camera is 30). 50 till 2026-12-13, nearly top down, the tiles nearly square to lay the cards on (the owner, 2026-11-17: "still top down so I can lay the cards down on the almost completed tiles"); then "I'd like a more tilted camera" (the owner, 2026-12-13): 36, the agent's, provisional
    showcasePitch: 50,          // the catalog's stage (js/showcase.js) keeps the angle it was made with
    yaw: 0.6,                   // radians turned to the side
    zoom: 1.55,                 // nearer than the game's own camera
    intro: { frames: 110, pitch: 9, zoom: 3.4, bars: 0.11 },   /* THE ATTACK'S MOMENT (the owner, 2026-11-23: "a dramatic cutscene or whatever whenever a creature or predator attacks the player"; of four offered: "Battle intro"): when an enemy's blow starts the battle, before the first turn: frames it lasts, how low the camera looks at the attacker (degrees down: from the ground), how near, the dark bars' height (of the screen's). Its first try, a white flash and a red edge, was not it: the owner, the same day: "I was not imagining a red flash at all. I was more imagining a 3D view of the predator as a camera would be like on the ground looking at the predator itself". The agent's numbers, provisional */
    leave: 14,                  // tiles: you walking this far from the fight ends it
    calm: 240,                  // frames after a battle ends (RUN, or it is over) in which the creatures that were in it go for nobody and start nothing (4 s)
    // (THE ANTS' LIMIT, §2.84: the battles an ant's blow could start, two, then a rest of 5 minutes or another place: gone with the ants on 2026-12-11)
    turnSec: 2,                 // seconds of today's wait times a turn (§2.21, the owner's: "2 seconds = 1 turn"); a part of a turn counts as a whole one (the agent's, open: §11.6)
    every: 15,                  // frames between two refreshes of the battle screen (4 a second)
    lineGap: 2,                 // tiles from the middle of the line to the first of each side (lined up: the agent's)
    slide: 0.09,                // tiles a frame, easing to a square
    skew: 15,                   // degrees the camera turns off straight across the line, towards your side (yours nearer, lower on the screen by their cards), for an isometric feel (the owner, 2026-11-17: "Needs an isometric feel, make the camera rotate slightly too")
    fit: 0.88, zoomMin: 0.8,
    raise: 0.75,                // lined up: the camera's aim moved to put the fight above the cards (1: by half the band), a little less so the far side clears the panels at the top    // lined up: the line takes at most this much of the screen's width; the camera never further out than this
    killText: { size: 30, life: 110 },   // a kill's +N XP rising from where the creature fell: its size (screen points) and how long it lasts (frames)
    hpBar: { w: 84, h: 11, depth: 5, slant: 6, out: 34, up: 50, run: 10, font: 13 },
    /* THE 2D BATTLE'S WORDS AND BARS (build 2026-11-17kf; the owner, 2026-12-12, of a picture of the 2D game's fight: "I want this in the players game", "It's the text and health bars"): "floor", each
       enemy's health a bar lying on the floor in front of it with its level, the numbers and words in the 2D battle's faces (_cbFloorBar, cardBattleNumbers); "callout", the look before (§2.50, §2.51),
       kept as a way back (the agent's). ahead: tiles from the creature to its bar's middle, towards the camera; word: tiles to where WEAK! and STUNNED are written; size: the numbers and words against
       the 2D's at the same scale of floor (the agent's, provisional). len, stack: the bar inside the creature's own hex (the owner, 2026-12-13, of bars that ran into the next enemy on the stage: "Fit in
       its own hex"): its length (60 before, a tile, the 2D's), its level and element over it, not before it; ahead 0.62 before. The sizes the agent's, provisional */
    look: "pin", floorLook: { ahead: 0.22, word: 1.15, size: 1, len: 40, stack: true, num: 1.5 },   /* (num: a hit's number this much bigger than the 2D battle's, build 2026-12-20) */
    // BIGGER HIT NUMBERS, A COLOUR A DAMAGE TYPE (the owner, 2026-12-20: "Bigger hit numbers", "in a colour per damage type"; BATTLE-LOOK.md gave each type its face, js/battleview.js BV_FACES): a hit's
    // number in its type's colour; an elemental hit's in its element's (null: the hit's own colour, as before). The colours the agent's, PROVISIONAL
    numCol: { slashing: "#ff5c5c", piercing: "#ffd84a", projectile: "#5cd6ff", crushing: "#ff9a3c", earthquake: "#d9a86a", elemental: null, status: "#c99cff" },
    // AN ENEMY'S NAME AND HEALTH ON A PIN (§2.96; the owner, 2026-12-13): back: how far behind its middle its pin's foot stands, of its body's size; foot: how far up its body; over: its
    // pin's top over its body, tiles; step: a height's step up; levels: the heights tried; len: its line [least px, most px, of a tile on the screen]; font: its name [least, most, of a tile];
    // rise, swap: the layout's cost of a step up, of changing side; keep: how much better a new set of places must be; ease: its pin going up or down; icons: the conditions shown at most;
    // every: the layout's frames; nodes: the most sets it tries; stem: the cost of its pin crossing another's body all the way (a label's share; through another's label at all, three times); lean: its pin's slant towards its label's side, degrees from upright (the owner, 2026-12-13, of
    // the pins standing straight up: "the little pins, they're going to slant to the side"). The agent's
    pin: { lean: 20, stem: 0.5, back: 0.55, foot: 0.45, over: 0.5, step: 0.3, levels: 6, len: [70, 130, 1.25], font: [10, 15, 0.15], rise: 0.04, swap: 0.03, keep: 0.05, ease: 0.15, icons: 4, every: 10, nodes: 20000 },
    num: { pop: 32, glide: 28, rise: 34, chip: 26, foe: 30, mine: 26, word: 1.7, miss: 30, edge: 5 },   /* (foe, mine: a hit's number on an enemy and on one of yours, screen points, 20 and 17 till build 2026-11-17cx; word: how much larger a word, a status or WEAK!, is than it was written; miss: MISS's own size; edge: the dark line round them. The owner, 2026-11-23: "need to make these numbers or words bigger". The agent's sizes, provisional) */   // frames: a hit's number popping at the creature, flying into its bar, rising off one of yours; the piece lost flashing   // screen points: an enemy's health callout (the bar's width, height, underside, slant; how far out and up from the creature; the line's run under it; its numbers)
    byClass: true,              // the charge and the cooldown by class (the owner, 2026-11-18); off, every attack at once and every second attack cooling (the tests of other things turn it off)
    tileCard: 56,
    storePad: 18,               // screen points round THE ENERGY BANK and your tile that still take an energy let go (_cbOverStore)
    dragUp: 14,                 // screen points between a dragged card's foot and the finger               // screen points: a dragged card's width without the 3D view to measure a tile by
    // STEP 3, THE TURNS (the agent's, provisional): how long each turn's real-time window may run
    actMax: 300,                // frames: a follower doing its card (5 s); it ends sooner once its blow has landed
    foeMax: 210,                // frames: an enemy's turn (3.5 s); it ends sooner once its blow has landed
    beat: 12,                   // frames after a blow lands before the next turn (0.2 s; 24, 0.4 s, till 2026-12-20: the owner, of the play-out, "It pauses for too long", then "About a third quicker"; a turn lost to a status or a charge waits two of these)
    flask: { speed: 0.3, after: 50 },   // A FLASK IN A BATTLE (cardBattleFlask): the Mage's bolt, tiles a frame; frames from the flask going off to the next turn (its blast is drawn for 42). The agent's, provisional
    ultHold: 90,                // frames: an Ultimate's turn (1.5 s), at least; longer while it still moves or its field's first turn's worth runs (js/cardults.js)
    fieldMax: 140,              // frames: the longest the enemies wait, as their turn begins, for the Ultimates' fields to run their turn's worth (2 s of it: §2.64)
    heldWait: 45,               // frames your squad waits, said in the banner, when every enemy left is held inside one of yours
    pick: 70, pickH: 30,        // the drag: an enemy is under the finger within this many screen points of where the 3D view draws it, at this height (px of the world) over its feet
    clock: 0.5,                 // THE CLOCK AT HALF (§2.30; the owner, 2026-11-17: "time slows down to about half"): the world's countdowns in a battle run at this rate
    // MOVE NOW, ATTACK LATER (§2.39; the agent's, provisional): the tiles a turn's walk may take by the walker's own pace (its base speed, tiles a frame: at least the first number, that many)
    tiles: [[0.026, 2], [0.016, 2], [0, 1]],   // SPEED (the owner, 2026-12-05: "speed is attributed to how many action points you get in a turn, and how many tiles you can walk on each action point"; "3 tiers", the agent's lines approved): FAST 2 hexes a MOVE, NORMAL 2, SLOW 1 (till then FAST walked 3)
    // NO ACTION POINTS (the owner, 2026-12-06, docs/INSTINCT-BATTLES.md §9.23: "Let's get rid of the action points"; "One thing only"): each follower does one thing in its turn (a MOVE, an attack,
    // or an ACTION card); FAST is no second point but more hexes (tilesNoPoints; the 3 the agent's, provisional); INSTINCT's level 5 gives nothing ("Nothing actually"); SLOWED keeps its turn and moves
    // fewer hexes ("Moves fewer hexes"), for the enemies and a robot's forms too; STUNNED loses it. QUICK STEP, ADRENALINE and DOUBLE TIME still give a second turn ("Keep them as rare 'act twice'").
    noPoints: true,
    // CARD TYPES (§9.23): MODIFY cards go on the attack you drop them on (the primary, the secondary or the Ultimate; "Any attack, you pick") and stack ("They stack"); ACTION cards are the follower's turn
    typed: true,
    // THE SECONDARY AS A SPREAD ATTACK (the owner, 2026-12-06, docs/SECONDARY-SPREAD-DRAFT.md: "Approve as drafted"; "60% of the basic hit"; "One hit when cast"): CARD_SPREAD below
    spread: true,
    // THE EFFECT CHANCES (the owner, 2026-12-06, docs/INSTINCT-BATTLES.md §9.23 item 10: "Primary 15%, Ultimate 25%"; "Same basic chance as all"): a primary attack's own status lands on 15% of its hits, every
    // form the same (js/combat.js primaryStatusOdds: no SUNDEW or FROST MAW odds of its own in a battle); an Ultimate's own effects land on each enemy it reaches 25% of the time, one roll per enemy per cast
    // (cardBattleStatusOk). Its pushes, a MODIFY card's statuses and a tactic card's are not rolled.
    chances: { primary: 0.15, ult: 0.25 },
    tilesNoPoints: [[0.026, 3], [0.016, 2], [0, 1]],
    speedFast: 0.026,          // SPEED: a lasting pace this high or more is FAST: a second action point each turn, never a second attack (the owner: "Anything but a 2nd attack"); your cube is always NORMAL (the owner: "Always normal")   // (your followers 0.023 to 0.028: 2 or 3; an ant scout 0.022 and a striker 0.018: 2; a tank 0.012 and the Ant Queen 0.008: 1; a nymph 0.030: 3)
    stepPace: 0.06,             // tiles a frame along the walk (3.6 a second)
    stepBeat: 6,                // frames after a walk before the next turn (0.1 s; 12 till 2026-12-20, "About a third quicker")
    tether: 0.8,                // tiles: on its attack's turn one may step this far off its square on its own legs (a leap, a dash or a charge carries it further: its new square)
    upFront: 2,                 // THE OPENING STANCE (§2.53): squares ahead of the line a TANK or a RECKLESS follower starts (the owner: "upfront maybe two spaces")
    shoot: { shots: [4, 5] },   // THE GUNSLINGER'S SHOOT (§2.66; the owner, 2026-11-20: "it does four to five shots"): the rounds of one burst, the one number or the other, an even chance
    serum: { bite: 10 },        // THE MUTATOR'S SERUM WITH ASH SURGEON OR PLAGUE DOCTOR WORN (§2.70; the owner, 2026-11-21: "just make them do moderate damage"): what every enemy of the battle takes from a full turn's worth of a serum (the number is the agent's, provisional: 10, 10 and 5 over its three turns)
    smash: { damage: 36, lunge: 0.5 },   // THE GUNSLINGER'S SMASH (§2.69; the owner, 2026-11-20: "a close up smash with the gun", "About a burst (36)"): its damage; how far (tiles) the cube lunges at its enemy as the blow lands, eased back to its square (the agent's, a look only)
};
const _cb = { phase: "off", foes: [], k: 0, t: 0, cx: 0, cy: 0, target: null, black: 0, ranAt: -1e9, calm: [], calmUntil: -1e9 };   // calm: the creatures of the battle just ended, quiet until calmUntil   // phase: off, walk, black, on, end

function _cbF() { return typeof frame !== "undefined" ? frame : 0; }
function _cbSmooth(k) { return k * k * (3 - 2 * k); }
// is the switch on, with the 3D view drawing the room?
// THE MODE BUTTON (the owner, 2026-11-23: "two different modes. One where you can use the card battles and it's turn-based, or if it's too slow for you, you can turn off the card battles and followers
// will just battle and use their attacks normally"; asked where to switch: "HUD button"). A button on the screen, under the camera's buttons at the top left, says CARD BATTLES ON or OFF and flips
// them, outside a battle (not in one: it is greyed). Shown only where the 3D view draws the frame (card battles need it). The choice is kept on this device (localStorage) and wins over the address,
// unless the address names the fights itself (?battles=, ?cards). Where it stands and how it looks are the agent's, PROVISIONAL.
const CARD_BATTLE_MODE_KEY = "conduit_fp_card_battles";
/* (the kept choice is read where the address is: js/config.js, ENGINE_PLAN.cards) */
function cardBattleModeSet(on) { if (cardBattleActive()) return false; CARD_BATTLE.on = !!on; try { localStorage.setItem(CARD_BATTLE_MODE_KEY, on ? "on" : "off"); } catch (e) {} _cbModeButton(true); return true; }
let _cbModeEl = null, _cbModeSig = "";
function _cbModeButton(force) {
    if (typeof document === "undefined" || !document.body || typeof document.createElement !== "function") return;
    const show = false, busy = cardBattleActive();   // (NEVER SHOWN since 2026-12-12: the switch is in SETTINGS, js/settings.js; the owner: "Remove the card battles switch, maybe put in settings")
    if (!_cbModeEl) { if (!show) return; const b = document.createElement("button"); b.id = "cbMode"; b.type = "button"; b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); cardBattleModeSet(!CARD_BATTLE.on); }); document.body.appendChild(b); _cbModeEl = b; }
    const sig = (show ? 1 : 0) + "|" + (CARD_BATTLE.on ? 1 : 0) + "|" + (busy ? 1 : 0); if (!force && sig === _cbModeSig) return; _cbModeSig = sig;
    const b = _cbModeEl; b.style.display = show ? "block" : "none"; b.disabled = busy; b.textContent = "CARD BATTLES · " + (CARD_BATTLE.on ? "ON" : "OFF"); b.classList.toggle("on", !!CARD_BATTLE.on);
}
function cardBattleOn() { return CARD_BATTLE.on && (CARD_BATTLE.force3d || (typeof view3dShowing === "function" && view3dShowing())) && !(typeof attractOn === "function" && attractOn()); }
function cardBattleActive() { return _cb.phase !== "off" && _cb.phase !== "end"; }
function cardBattlePhase() { return _cb.phase; }
function cardBattleFoes() { return _cb.foes.slice(); }
function cardBattleBlack() { return _cb.black; }   // the black's strength, 0 to 1
function cardBattleShown() { return cardBattleActive() && _cb.phase !== "walk" && _cb.phase !== "black"; }   // is the battle screen up (body.cb-on)?
function cardBattleHas(a) { return _cb.phase !== 'off' && _cb.foes.indexOf(a) >= 0; }   // (from the walk on: one you are walking to is shown, even in another room)
function cardBattleIn(a) { return cardBattleActive() && _cb.foes.indexOf(a) >= 0; }
function _cbFoeIn(a) { return _cbFoeOk(a) || (typeof cardUltHeldFoe === "function" && cardUltHeldFoe(a)) || (!!a && !!a._fault && !a.dead && !(a.health <= 0) && a.team !== "green" && typeof isRivalFollower === "function" && isRivalFollower(a)); }   // (still in the battle: one that can be struck, or one held inside one of yours for now, js/cardults.js, or a robot's form running its FAULTLINE under the floor: R4)
function _cbFoeOk(a) { return !!a && !a.dead && a.team !== "green" && !a.untargetable && !(a.health <= 0) && typeof isRivalFollower === "function" && isRivalFollower(a); }   // (a robot's form: js/circuit.js; the wild creatures went on 2026-12-11)
// THE SIDE THAT STRIKES (stage R4, 2026-12-20; docs/FACILITY-CIRCUIT.md §4, the robots' full kit): a card's shape, a field's bite, a spread blow take in the enemies of whoever plays them: the battle's
// enemies for one of yours; your squad while a robot's form casts its Secondary or Ultimate, or what it left bites (js/helpers.js sideAct("red"): its cast, its per-frame step, its fields and decoys)
function _cbRedNow() { return typeof sideActing === "function" && sideActing() === "red"; }
function cardBattleStrikeOk(a) { return _cbRedNow() ? _cbAlive(a) && !a.untargetable && !a._swallowedBy && !!_cb.squad && _cb.squad.indexOf(a) >= 0 : _cbFoeOk(a); }
function cardBattleStrikeList() { return _cbRedNow() ? (_cb.squad || []).filter(cardBattleStrikeOk) : _cb.foes.filter(_cbFoeOk); }
function cardBattleAllies() { return _cbRedNow() ? _cb.foes.filter(_cbFoeOk) : _cbSquad(); }   // (the side of whoever plays: JELLY SHIELDS on its own)
// THE BATTLE'S OWN SIDE: you and your squad's members. Followers holding a room (HOLD) are not in it: the rest of the world goes on in real time while you battle, and they
// hold the fort (§2.28, the owner: "Both at once")
function _cbMine(a) { if (!a) return false; if (typeof player !== "undefined" && a === player) return true; return typeof partyIsMember === "function" && partyIsMember(a); }
function _cbSquadNow() { return typeof partyMembers === "function" ? partyMembers().filter(f => f && !f.dead) : []; }
// THE BATTLE'S SQUAD (the owner, 2026-11-17: "when all my creatures are destroyed, the battle concludes"): the members it began with. One that goes down is out of it until it ends (§2.22), even
// if the game brings it back meanwhile (in the Crystal Chamber the fallen rejoin the squad at once: js/party.js partyFallenTick); none left standing, the battle is over (§2.23).
// BACK AT THE FIGHT'S END (the owner, 2026-12-06, asked what happens instead of a game over: "when the followers are knocked out during a fight, they just come back full health at the end of the
// fight"): in the new game (js/decks.js decksInGame) a follower of the battle's squad that falls in it is held (js/game.js, the respawn queue's `cbHold`): it does not go back to the Crystal, costs it
// nothing, and comes back at full health beside you, in the squad, as the battle ends (won, lost or run from; the last to fall, the fall that ends it, too). The 2D game, as before.
function cardBattleHoldsFallen(a) { return typeof decksInGame === "function" && decksInGame() && (cardBattleActive() || _cb.phase === "end") && !!a && a.isFollower === true && Array.isArray(_cb.squad) && _cb.squad.indexOf(a) >= 0; }
// WHOLE AGAIN AT THE FIGHT'S END (the owner, 2026-12-26: "After each battle, the followers' health should uh, heal up completely"): in the same game as the rule above, every follower of the battle's
// squad still standing as it ends (won, lost, forfeited, walked away from) is back at full health, each with the game's own green +n over it. A burn or a poison still on it goes with the wounds (the
// agent's reading: they tick on in real time after a battle, and would take it down from full again); the statuses that take no health run out as before. Called by cardBattleEnd once the result has
// been read (the market's, the surrender page's) and everyone is back where they stood. How many it healed.
function cardBattleMendSquad() {
    if (!(typeof decksInGame === "function" && decksInGame()) || !Array.isArray(_cb.squad)) return 0; let n = 0;
    for (const f of _cb.squad) { if (!f || f.isFollower !== true || f.dead || !(f.health > 0) || !(f.maxHealth > 0)) continue;
        f.burning = 0; f.poisoned = 0; f.bleeding = 0;
        if (f.health < f.maxHealth) { if (typeof healUnit === "function") healUnit(f, f.maxHealth - f.health, "battleend"); f.health = f.maxHealth; n++; } }
    return n;
}
function _cbAlive(f) { return !!f && !f.dead && f.health > 0 && !_cb.out.has(f); }
// HEALTH AS A NUMBER, NEVER 0 WHILE ALIVE (build 2026-11-17ge; the owner, 2026-12-05: "I'm looking at an enemy right now who has 0 HP in a card battle"): damage is not whole, so a blow can leave a sliver
// under half a point, which rounded to the nearest showed 0 on one still standing (a.health > 0 keeps it in the fight, _cbFoeOk, _cbAlive). Health shown rounds UP: anyone alive shows at least 1; 0 is down.
// The bars' widths are the true fraction. The same for the fan's chips (js/cardfan.js) and the squad bar out of a battle (js/party.js). What a blow took still rounds to the nearest (js/helpers.js).
function _cbHpShown(h) { return h > 0 ? Math.max(1, Math.ceil(h)) : 0; }
function _cbSquad() { return _cb.phase !== "off" && _cb.squad ? _cb.squad.filter(_cbAlive) : _cbSquadNow(); }
// the creatures in a battle with `foe`: it, and the others round it, nearest first
function _cbGroup(foe) {
    const out = [foe], R = CARD_BATTLE.group, near = [], room = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(foe.x, foe.y) : null;
    for (const a of (typeof actors !== "undefined" ? actors : [])) { if (a === foe || !_cbFoeOk(a)) continue; if (room && facilityRoomIdAt(a.x, a.y) !== room) continue; const d = Math.hypot(a.x - foe.x, a.y - foe.y); if (d <= R) near.push([d, a]); }
    near.sort((p, q) => p[0] - q[0]); for (const [, a] of near) { if (out.length >= CARD_BATTLE.most) break; out.push(a); }
    return out;
}
function _cbCentre() {
    if (_cb.lay) { _cb.cx = _cb.lay.mx; _cb.cy = _cb.lay.my; return; }   // (lined up: the camera on the middle of the line)
    const live = _cb.foes.filter(_cbFoeOk); let sx = 0, sy = 0; for (const a of live) { sx += a.x; sy += a.y; }
    if (!live.length || typeof player === "undefined") return;
    const ex = sx / live.length, ey = sy / live.length; _cb.cx = (ex + player.x) / 2; _cb.cy = (ey + player.y) / 2;
}
// those not in the battle stop going for you and yours; those in it are set on (a creature in a battle fights it)
function _cbSettle() {
    for (const a of (typeof actors !== "undefined" ? actors : [])) {
        if (!a || a.dead || !(typeof isRivalFollower === "function" && isRivalFollower(a))) continue;
        if (_cb.foes.indexOf(a) >= 0) { a.provoked = true; if (a.state === "wander") a.state = "hunt"; continue; }
        const t = a.currentTarget; if (t && _cbMine(t)) { a.currentTarget = null; a.biteTarget = null; }   // (one going for a follower holding a room keeps at it: §2.28)
    }
    for (const f of _cbSquad()) { f._nearestEnemy = null; f._enemyCacheFrame = 0; }
}
// DICE CORE in battle (owner 2026-12-24, js/dicecore.js): public rolls end of round 2 then every two turns (rolled as the
// next round opens, so the face is live that round), both sides incl. robots; CHARGE/SURGE/COIL-mage energy of the follower's
// colour into the current bank (robot: onto its form); COIL-technician clears recharge; creature ticks reset after battle.
function _cbDiceBegin() {
    if (typeof diceBattleBegin !== "function" || CARD_BATTLE.dice === false) return;   // (CARD_BATTLE.dice: on in the game; the exact-damage checks turn it off in __fresh, tests/dicecore.js checks it)
    diceBattleBegin(1);
    diceBattleHooks({
        energy: (u, n) => { if (!u || !u.element || u.element === "none") return;
            if (_cbSquad().indexOf(u) >= 0) { for (let i = 0; i < n; i++) _cbEnMake(u, u.element); }   // (ONTO THE ONE THAT ROLLED IT, the owner, 2026-12-25: "the energy would go onto the creature that rolled it. Yes."; it went to the bank, which END TURN had just filled to its cap, so it was lost; a robot's has always gone onto its form)
            else if (typeof circuitEnergyGive === "function") circuitEnergyGive(u, u.element, n); },
        tech: u => { const m = _cb.cd.get(u); if (m) for (const id in m) m[id] = 0; },
        say: (u, face, bonus) => { const tr = typeof diceTraitOf === "function" ? diceTraitOf(u) : "";
            const braceEnergy = tr === "tank" && typeof diceCategoryOf === "function" && diceCategoryOf(face, diceCoreOf(u).family) === "brace";
            _cbLogAdd(_cbLogName(u) + " \u00b7 DICE " + (bonus ? "BONUS " : "") + diceFaceLabel(face) + (braceEnergy ? " (+1 energy)" : ""), _cbSquad().indexOf(u) >= 0 ? "you" : "foe");
            if (typeof floatingTexts !== "undefined" && (bonus || !(typeof diceShowOn === "function" && diceShowOn()))) floatingTexts.push({ world: true, x: u.x, y: u.y - 0.4, text: "\u25c6 " + diceFaceLabel(face), color: typeof diceFaceColor === "function" ? diceFaceColor(face, diceCoreOf(u).family) : "#ffd97a", size: 13, life: 70, vy: -0.04 }); },
    });
}
// ROUND 1: ONE ROLL A SIDE, OFF since 2026-12-25 (js/dicecore.js DICE_BATTLE.openRoll: the first dice are round 3's, everyone's at once). As it was (the owner, 2026-12-25: "maybe one roll on round one. You get to choose which one you want to put it on"): yours is a tap on a follower's die on the roster (its chip says
// ROLL, js/dicecore.js diceChipButton), at any time in your first planning; the enemy's is rolled in the open as the round begins, on the one of them nearest yours (THE AGENT'S pick, PROVISIONAL).
// Not taken by END TURN, it is gone. None in the Circuit tutorial's scripted battles, whose first rounds teach one thing each (the agent's).
function _cbDiceOpenOk() { return CARD_BATTLE.dice !== false && DICE_BATTLE.openRoll && typeof diceRoll === "function" && _cb.phase === "on" && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }
function cardBattleOpenRollReady(f) { return _cbDiceOpenOk() && _cb.round === 1 && !_cb.diceOpen && !_cb.playing && !!_cb.turn && _cb.turn.who === "you" && _cbSquad().indexOf(f) >= 0; }
function cardBattleOpenRoll(f) { if (!cardBattleOpenRollReady(f)) return null; _cb.diceOpen = f; const face = diceRoll(f, false), shown = typeof diceRollShow === "function" && diceRollShow([[f, face]], { now: true }); if (!shown) _cb.say = { text: _cbLogName(f) + " \u00b7 ROLLS " + diceFaceLabel(face), until: _cbF() + 150 }; _cbRefresh(); return face; }   // (THROWN: js/diceroll.js)
function _cbDiceMark(f) { if (CARD_BATTLE.dice === false || typeof diceStateOf !== "function") return ""; const s = diceStateOf(f); return s ? ' data-dice="' + [diceLiveLabel(f), cardBattleOpenRollReady(f) ? "roll" : ""].join("/") + '"' : ""; }   // (on its chip, so the fan is made again when its die changes)
function _cbFxMark(f) { return typeof fxMay === "function" && fxMay() ? ' data-fx="' + _cbEsc(fxSig(f)) + '"' : ""; }   // (THE EFFECT MARKS on it, js/effectmarks.js: the fan made again when they change; the glass look's alone)
function _cbTxMark(f) { const s = typeof uniTxSig === "function" ? uniTxSig(f) : ""; return s ? ' data-tx="' + s + '"' : ""; }   // (ITS STATUSES' TEXTURES, js/battleui.js uniTxHTML: the fan made again when one comes or goes)
function _cbDiceRound() {
    if (typeof diceBattleRound !== "function" || CARD_BATTLE.dice === false) return;
    diceBattleRound(_cb.round); if (_cb.round === 1) { _cb.diceOpen = null; const yours = _cbSquad(), near = a => Math.min(...yours.map(f => Math.hypot(f.x - a.x, f.y - a.y))), foes = (_cb.foes || []).filter(a => _cbFoeOk(a) && !a.showcaseDummy);
        if (_cbDiceOpenOk() && foes.length && yours.length) { const a = foes.slice().sort((p, q) => near(p) - near(q))[0], face = diceRoll(a, false); if (face && typeof diceRollShow === "function") diceRollShow([[a, face]]); } }
    if (!diceScheduledRound(_cb.round)) return;
    if (typeof circuitTutorialNoDice === "function" && circuitTutorialNoDice()) return;   // (THE CIRCUIT'S TUTORIAL: no die rolls in its first battle, js/circuittutorial.js; the owner, 2026-12-26)
    const up = L => L.filter(u => u && !u.dead && u.health > 0), mine = up(_cbSquad()), theirs = up(_cb.foes || []);
    const rolled = diceRollAll(mine.concat(theirs));   // public, both sides
    if (typeof circuitTutorialDice === "function") circuitTutorialDice(rolled, theirs);   // (THE TUTORIAL: its eggs never out of your reach, js/circuittutorial.js)
    if (typeof diceRollShow === "function") diceRollShow(rolled);   // (ALL THROWN AT ONCE, then a card for each: js/diceroll.js)
    _cbRefresh();
}
function _cbBegin(foe, far) {
    _cb.turn = null; _cb.round = 0; _cb.acted.clear();   // (nothing of the battle before: _cbReadOver)
    _cb.mkRan = false; if (typeof marketBattleBegin === "function") marketBattleBegin();   // (THE CARD MARKET: what this battle uses, from nothing: js/cardmarket.js)
    _cb.res = null; _cb.haze = null; _cb.idle = null; _cb.big = null; _cb.fit = _cb.fitNow = _cb.fitJ = _cb.camLast = _cb.camDrawn = _cb.openAt = null; _cb.fitWait = 0; _cbPin.clear(); _cbPinAt = -1; _cb.inst = _cbInstFresh(); _cbDiceBegin(); _cb.orders = []; _cb.playing = false; _cb.playLoop = false; _cb.popPick = null; _cbEnBegin(); _cbTcPlacedClear(); _cb.sparks = []; _cb.waves = [];   // (INSTINCT: every battle from nothing, §6.4.9; the planned turn's orders too)
    _cbBlockClear(); _cbFocusClear(); _cbFoeBlockClear(); if (_cb.decks) _cb.decks.clear(); _cb.squad = _cbSquadNow(); _cb.out = new Set(); _cb.slots = new Map(); _cb.lay = null; _cb.snap = false; _cb.grudge = new Map(); _cb.pushQ = []; _cb.pulls = [];
    _cb.foes = _cbGroup(foe); _cb.target = foe; _cb.t = _cbF(); _cb.startHit = false; _cbCentre(); _cbSettle();
    if (typeof circuitCardsBegin === "function") circuitCardsBegin();   // (A CIRCUIT ROBOT'S CARDS: its deck, hand and Instinct, js/circuitcards.js)
    if (typeof repBattleBegin === "function") repBattleBegin();   // (THE COMPANIES' CHALLENGES: does this battle count for the deck's sponsor? js/reputation.js)
    if (typeof battleViewDrop === "function") battleViewDrop();
    // THE BATTLE STAGE (js/battlestage.js; docs/BATTLE-STAGE.md; the owner, 2026-12-12: "Cut away to it", "Quick flash cut"): on the hexagon floor every battle cuts away to the stage at once, with
    // everyone on their starting hexes there; a far enemy is not walked to first (the walk and the black, §2.27, are for a battle laid out on the map: the old floor's). Where the stage cannot be
    // used, as before.
    const staged = typeof battleStageEnter === "function" && battleStageEnter();
    if (far && !staged) { _cb.phase = "walk"; if (typeof facilityWalkTo === "function") facilityWalkTo(foe.x, foe.y); }
    else _cb.phase = "on";
    _cbEquipBegin();   // (THE EQUIP CARDS IN A BATTLE: BATTERY's energy, below)
    if (typeof snareBegin === "function") snareBegin();   // (SNARE's wires, palms and rocks: js/snare.js)
    _cb.ultHeard = null; if (typeof sfx === "function") sfx("boot");   // (a disc booting: js/sfx.js)
    _cbButtons();
    return true;
}
// ── THE EQUIP CARDS IN A BATTLE (the card audit of 2026-12-21, docs/CARD-AUDIT-2026-12-21.md; docs/EQUIP-CARDS-REWORK.md, its approved rows and the owner's answers; js/cards.js `battle`) ──
// Each acts where the battle already turns: the battle's start (BATTERY), each of your rounds as it begins (REGROWTH SAC, DYNAMO), the end of a follower's attack (OVERCLOCK CHIP's BURST), an order
// given (CURRENT RIDER), the walk (SERVO OIL's HOVER), a push that stops (CRASHING WAVE), a card's cost (the cooldown four, LEY LINE, ENCORE, SHOWSTOPPER) and the round's order (the speed cards).
// The rest are js/cards.js's own hooks on the blows (SCAVENGER, TARGET LOCK, HUNTER OPTICS, RIPOSTE, SPLIT BOLT, TIDE SHELL, AMORPHOUS BODY). THE AGENT'S, PROVISIONAL: every number not the owner's.
function _cbEquipBegin() {   // BATTERY: each of yours wearing it starts the battle with its energy on it
    if (!CARD_BATTLE.energy || !_cb.en || typeof equipBattle !== "function") return;
    for (const f of _cbSquad()) { const b = f && equipBattle(f, "battery"); if (!b) continue; let k = 0; for (let i = 0; i < b.n; i++) if (_cbEnMake(f, f.element)) k++; if (k) _cbLogAdd(_cbLogName(f) + " \u00b7 BATTERY \u00b7 +" + k + " ENERGY", "you"); }
    for (const f of _cbSquad()) { if (f) { f._cbTank = null; f._cbStuck = null; } const t = f && _cbTactic(f, "full_tank"); if (!t) continue; let k = 0; for (let i = 0; i < t.n; i++) if (_cbEnMake(f, f.element)) k++; if (k) f._cbTank = { el: f.element, n: k }; _cbLogAdd(_cbLogName(f) + " \u00b7 FULL TANK \u00b7 +" + k + " ENERGY \u00b7 HURT MORE FOR EACH IT HOLDS", "you"); }
}
// FULL TANK's catch (js/helpers.js applyDamage): the wearer hurt more by every blow for each energy on it now; with none on it, nothing (the owner: "While it holds energy")
function cardBattleTank(f) { const t = _cb.phase === "on" ? _cbTactic(f, "full_tank") : null; return t ? 1 + t.hurt * cardBattleEnergyOf(f).length : 1; }
// ITS STARTING ENERGY IS LOCKED (the owner, 2026-12-28, picking "Lock its energy": "The 2 starting energy can't be harvested. That follower has to spend it, so the risk is real again"): what the battle
// began it with cannot go into your bank. It is the first of that element on it (the end it pays from), so it is spent before any other of that element; energy put on it later goes to the bank as any
// follower's. f._cbTank: { el, n }, how many are left; given back with a cost taken back.
function cardBattleTankLocked(f) {   // the places, among the energy on f, that cannot go into the bank
    const K = f && f._cbTank, out = []; if (!K || !(K.n > 0) || _cb.phase !== "on") return out; const a = cardBattleEnergyOf(f); for (let i = 0; i < a.length && out.length < K.n; i++) if (a[i] === K.el) out.push(i);
    if (out.length < K.n) K.n = out.length; return out;   // (gone some other way: no longer there to lock)
}
function cardBattleTankPaid(f, paid, back) { if (!f || !paid) return; if (back) { if (paid.tank && f._cbTank) f._cbTank.n += paid.tank; paid.tank = 0; } else if (f._cbTank && paid.onAt) { const L = paid.tankAt || [], k = paid.onAt.filter(i => L.indexOf(i) >= 0).length; if (k) { f._cbTank.n -= k; paid.tank = k; } } }
function _cbEquipRound() {   // your round begins: REGROWTH SAC heals, DYNAMO gives energy (its turn is in this round)
    if (typeof equipBattle !== "function") return;
    for (const f of _cbSquad()) { if (!f || !_cbAlive(f)) continue;
        const rg = typeof equipAbility === "function" ? equipAbility(f, "regrowth") : null; if (rg && rg.perTurn > 0 && f.health < f.maxHealth) { const h0 = f.health; f.health = Math.min(f.maxHealth, f.health + f.maxHealth * rg.perTurn); if (f.health > h0 && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "+" + Math.max(1, Math.round(f.health - h0)), color: "#7dff9a", size: 12, life: 50, vy: -0.03 }); if (typeof gearRemedy === "function") gearRemedy(f, f.health - h0); }   // (SHARED REMEDY: js/gearpieces.js)
        const dy = equipBattle(f, "dynamo"); if (dy && cardBattleEnergyOn()) { let k = 0; for (let i = 0; i < dy.n; i++) if (_cbEnMake(f, f.element)) k++; if (k) _cbLogAdd(_cbLogName(f) + " \u00b7 DYNAMO \u00b7 +" + k + " ENERGY", "you"); }
    }
    if (typeof gearRoundHeal === "function") gearRoundHeal();   // (BEDSIDE MANNER: js/gearpieces.js)
}
function _cbBurst(T) {   // OVERCLOCK CHIP (BURST CHIP): once a battle, its basic attack done, its basic hit again at once on the same target
    const f = T && T.f, t = T && T.target; if (!f || T.kind !== "basic" || T.walk || !T.hit || T.burst || typeof equipBattle !== "function" || !equipBattle(f, "burst")) return;
    if (f._cbBurstF === (_cb.fights || 0) || f.dead || !(f.health > 0) || !t || t.dead || !(t.health > 0) || _cb.foes.indexOf(t) < 0) return;
    T.burst = true; f._cbBurstF = _cb.fights || 0; const b = _cbBasicOf(f); if (T.shape && T.shape.maskSet) T.shape.maskSet.add(t);
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "BURST", color: "#ffe733", size: 13, life: 50, vy: -0.04 });
    _cbLogAdd(_cbLogName(f) + " \u00b7 BURST \u00b7 IT ATTACKS AGAIN", "you");
    if (typeof applyDamage === "function") applyDamage(t, b.amount, f, null, false, false, b.hit);
}
function _cbCrash(q) {   // CRASHING WAVE: a push of its wearer's stopped by a creature or a wall: half its basic hit, Crushing, to the pushed and to an enemy it hit
    const by = q && q.by, t = q && q.t, cw = by && typeof equipBattle === "function" ? equipBattle(by, "crash") : null; if (!cw || !t || t.dead || q.to || q.crashed) return;
    q.crashed = true; let nx = q.x, ny = q.y, bd = -Infinity; for (const c of cardHexNb(q.x, q.y)) { const v = (c[0] - q.x) * q.sx + (c[1] - q.y) * q.sy; if (v > bd + 1e-9) { bd = v; nx = c[0]; ny = c[1]; } }
    const k = cardHexKey(nx, ny); let hit = null; for (const [a, sq] of _cb.slots) if (a && a !== t && !a.dead && a.health > 0 && cardHexKey(sq.x, sq.y) === k) { hit = a; break; }
    const b = _cbBasicOf(by), amt = b.amount * cw.share, hz = { which: "alt", stat: b.hit.stat, type: "crushing" }, T = _cb.turn, side = _cb.foes.indexOf(t) >= 0 ? _cb.foes : _cbSquad();
    const strike = a => { if (T && T.shape && T.shape.maskSet) T.shape.maskSet.add(a); applyDamage(a, amt, by, null, false, false, hz); };
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "CRASH", color: "#5cb8ff", size: 13, life: 50, vy: -0.04 });
    strike(t); if (hit && side.indexOf(hit) >= 0) strike(hit);   // (what it hit: an enemy of the wearer's; one of its own side is not hurt: the agent's reading)
}
// A TAP ON A CREATURE (js/targeting.js targetPress): out of a battle, it starts one with that creature. True when the tap was taken.
function cardBattleTap(ex, ey) {
    if (!cardBattleOn() || cardBattleActive() || typeof findEnemyAtScreen !== "function") return false;
    const foe = findEnemyAtScreen(ex, ey); if (!_cbFoeOk(foe)) return false;
    return cardBattleChoose(foe);
}
// THE ENEMY CARD STARTS IT (the owner, 2026-12-06: "you should be able to target a wild creature that you see [...] it will start a battle with it and every creature near it as a team", and of where:
// "It's the pop-up that happens when card battles are turned off and you get near a creature"): out of a battle the enemy card (js/mixtool.js) shows the nearest creature a battle can be started with
// (js/targeting.js targetNearest), and its button, BATTLE with how many would be in it (_cbGroup), starts one (mixToolAttack, cardBattleChoose).
function cardBattleCanChoose(foe) { return cardBattleOn() && !cardBattleActive() && _cbFoeOk(foe); }
function cardBattleGroupSize(foe) { return cardBattleCanChoose(foe) ? _cbGroup(foe).length : 0; }
function cardBattleChoose(foe) {
    if (!cardBattleOn() || cardBattleActive() || !_cbFoeOk(foe) || typeof player === "undefined") return false;
    return _cbBegin(foe, Math.hypot(foe.x - player.x, foe.y - player.y) > CARD_BATTLE.far);
}
// A HIT ON YOU OR YOURS (js/helpers.js applyDamage): out of a battle, the creature that struck starts one where you stand.
function cardBattleHit(target, source) {
    if (_cb.phase === "on" && target && source && typeof instinctResult === "function") { const src0 = hitSource(source);   // (ARCHETYPES: a card that is an attack, QUAKE and its like, pays as its own blow lands on an enemy: what the card being placed caused)
        if (_cb.instCtx && _cb.foes.indexOf(target) >= 0 && _cbSquad().indexOf(src0) >= 0) instinctResult(_cb, "attack"); else if (_cb.rob && _cb.foes.indexOf(src0) >= 0 && _cbMine(target)) instinctResult(_cb.rob, "attack"); }
    if (cardBattleActive() && _cb.turn && target && source) {   // (a battle on: a blow landed by the one whose turn it is ends its turn, _cbTurnTick)
        const T = _cb.turn, src = hitSource(source), f0 = _cbF();
        if (T.who === "act" && src === T.f && _cb.foes.indexOf(target) >= 0) { if (!T.hit) T.hit = f0; if (T.instAct && !T.instLanded && !T.blocked) { T.instLanded = true; instinctAction(T.f, T.instAct, T.instActId); } }   // (ARCHETYPES: an attack counts once it has landed on an enemy)
        else if (T.who === "foe" && src === T.a && (_cbMine(target) || !!target.isDecoy)) { if (!T.hit) T.hit = f0; if (_cbMine(target) && !T.instLanded && !T.blocked && _cb.rob && typeof circuitInstAct === "function") { T.instLanded = true; circuitInstAct(T.a, "attack"); } }   // (a ROTTEN DECOY it was drawn to too, §2.48)
        return false;
    }
    // EITHER A BATTLE OR NONE (§2.35, the owner: "no intermediary fighting with my squad. It's either battle or no battle"): the blow that starts a battle does not land (true: the caller,
    // js/helpers.js applyDamage and hurtPlayer, lets it fall), nor does the rest of that same blow this frame (a slam's other victims)
    if (!cardBattleOn() || !target || !source) return false;
    const src = hitSource(source);
    const ours = _cbMine(target);   // (you or your squad: a follower holding a room fights its own fight, §2.28)
    if (cardBattleActive()) return !!(ours && _cb.startHit && src === _cb.target && _cb.t === _cbF());
    if (!ours || !_cbFoeOk(src)) return false;
    if (_cbF() < _cb.calmUntil && _cb.calm.indexOf(src) >= 0) return false;   // (the battle just ended: its creatures' last blows start nothing)
    _cbBegin(src, false); _cb.startHit = true;_cb.intro = { foe: src, t0: _cbF(), name: typeof targetName === "function" ? String(targetName(src) || "") : "" };   /* (the attack's moment: cardBattleIntro) */
    return true;
}
// may your squad or your gun go for this creature? (js/npc.js, js/targeting.js): in a battle, only those in it
function cardBattleMayTarget(a, who) { if (who !== undefined && who !== null && !_cbMine(who)) return true; if (!cardBattleActive()) return !cardBattleOn();   /* (out of a battle your squad and your gun go for nothing: §2.35) */ if (_cb.foes.indexOf(a) < 0) return false;
    const T = _cb.turn; if (!T) return true; return T.who === "act" && who === T.f && T.kind !== "ult" && T.kind !== "flask" && (a === T.target || T.kind !== "basic"); }   /* (an Ultimate's turn is its Ultimate alone: no everyday hit goes with it, §2.64) */   // (the turns: only the one doing its card, at its target; the gun holds its fire, §2.10)   // (`who`, the one choosing: a follower holding a room goes for what is in its room, battle or not, §2.28)
// EITHER A BATTLE OR NONE (§2.35; the owner, 2026-11-17: "it gets really confusing when I am close to an enemy, because my followers will start attacking the creature, or there'll be some
// sort of combat that's not based in the combat or card-based turn system. So make it to where there's no intermediary fighting with my squad. It's either battle or no battle"): with the
// switch on and no battle, you and your squad fight nothing. Your squad picks no target (cardBattleMayTarget) and fires no second attack (js/evolution.js) or Ultimate (js/elements.js), the
// Mutator's clone no special (js/abilities.js), your gun holds its fire (js/input.js, js/targeting.js); a creature's blow on you or them starts the battle and does not land (cardBattleHit), and
// the enemy card's ATTACK starts one (js/mixtool.js). A follower holding a room is not your squad: it fights in real time (§2.28). `a`: one of yours (none: you, your gun)
function cardBattleNoFight(a) { return cardBattleOn() && !cardBattleActive() && (a === undefined || a === null || _cbMine(a)); }
// NO WIND-UP BUT IN ITS OWN TURN (build 2026-11-17gc; the owner, 2026-12-05: "my Thunderhead will be stuck in an animation [...] locked in place, not moving"): with the switch on, one of yours winds up its
// second attack only while its own card plays out. A wind-up roots a follower (js/npc.js) and counts down only in its cycle (js/evolution.js altTick), which §2.35 stops out of a battle: so one caught
// mid wind-up was rooted for good, until its next card. It happened two ways: a follower wound up in real time (a room the 3D view does not draw, or before the view had loaded) and the view came on;
// or it wound up while a battle lined up (before the turns, when nothing holds it) and never had a turn before the battle ended. The Thunderhead first, STATIC VORTEX's 7-tile reach being the longest.
// True: its cycle does not run, and a wind-up it has is dropped (evolutionTick), a Static Orb storing charges is not rooted (capacitorRooted). A follower holding a room fights in real time (§2.28).
function cardBattleNoWind(a) { if (!cardBattleOn() || !a || !_cbMine(a) || (typeof player !== "undefined" && a === player)) return false; const T = _cb.turn; return !(T && T.who === "act" && T.f === a); }
// THE CLOCK AT HALF (§2.30, on §2.28's world that goes on while you battle; the owner, 2026-11-17: "the game clock slows down so that you ... don't automatically lose if you're stalling in a fight, but it still is risky stalling in a fight
// because things are still happening behind you, like the crystal being destroyed in half speed"; of three offered, "Clock only"): while a battle is on, every countdown of the world runs at
// CARD_BATTLE.clock (the Crystal's idle refill; the raids' clock, the spawns', a turret's shots and a creature's rest between its bites till they went, 2026-12-11), and everyone still walks and moves at full speed.
// `a`, a creature: one in the battle, or your squad's own (the Mutator's clone), keeps its own pace (the fight in the battle is unchanged). 1 out of a battle.
function cardBattleClock(a) {
    if (!cardBattleActive()) return 1;
    if (a && (_cb.foes.indexOf(a) >= 0 || _cbMine(a))) return 1;
    return CARD_BATTLE.clock;
}

// THE MOVE IN THE BLACK: you in front of the creature, your squad round you
function _cbLand() {
    const foe = _cb.target && _cbFoeOk(_cb.target) ? _cb.target : _cb.foes.find(_cbFoeOk); if (!foe || typeof player === "undefined") return;
    let ux = player.x - foe.x, uy = player.y - foe.y; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;   // (from the creature towards where you were)
    const put = (a, x, y) => { const c = typeof _fpNearestCellOpen === "function" ? _fpNearestCellOpen(x, y) : [x, y]; const px = c ? c[0] : x, py = c ? c[1] : y;
        a.x = a.targetX = px; a.y = a.targetY = py; if ("visualX" in a || a === player) { a.visualX = px; a.visualY = py; } a.fpPath = null; a._fpPath = null; if (a.job && a.job.type === "move") a.job = null; };
    // where you land: CARD_BATTLE.land tiles in front of it on your side, or the nearest turn of that round it that is open floor in its room and in sight of it
    const room = typeof facilityRoomAt === "function" && typeof _fp !== "undefined" && _fp && _fp.F ? facilityRoomAt(foe.x, foe.y, _fp.F) : null;
    let lx = foe.x + ux * CARD_BATTLE.land, ly = foe.y + uy * CARD_BATTLE.land;
    search: for (const r of [CARD_BATTLE.land, CARD_BATTLE.land + 0.8, CARD_BATTLE.land - 0.6, 3.4]) for (const t of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
        const vx = ux * Math.cos(t) - uy * Math.sin(t), vy = ux * Math.sin(t) + uy * Math.cos(t), c = typeof _fpNearestCellOpen === "function" ? _fpNearestCellOpen(foe.x + vx * r, foe.y + vy * r) : null; if (!c) continue;
        if (room && typeof facilityRoomAt === "function") { const cr = facilityRoomAt(c[0], c[1], _fp.F); if (!cr || cr.id !== room.id) continue; }
        if (typeof facilitySeesFrom === "function" && !facilitySeesFrom(c[0], c[1], foe.x, foe.y)) continue;
        if (Math.hypot(c[0] - foe.x, c[1] - foe.y) < 1.2) continue;
        lx = c[0]; ly = c[1]; ux = vx; uy = vy; break search;
    }
    put(player, lx, ly); player._tapRun = null;
    const px = -uy, py = ux, sq = _cbSquad(), spots = [[1.1, 0.5], [-1.1, 0.5], [0, 1.2], [1.6, 1.3]];   // (beside you and a little behind: across, back)
    sq.forEach((f, i) => { const s = spots[i % spots.length]; put(f, lx + px * s[0] + ux * s[1], ly + py * s[0] + uy * s[1]); });
    _cbCentre();
}
// THE STEP (js/game.js render, beside the battle view's)
function cardBattleTick() {
    const f = _cbF(), el = f - _cb.t;
    if (f % 15 === 0) _cbModeButton();   /* (THE MODE BUTTON: shown, its word) */
    if (typeof battleStageTick === "function") battleStageTick();   /* (THE BATTLE STAGE's flash fading: js/battlestage.js) */ if (typeof resultsTick === "function") resultsTick();   /* (THE PAGE AFTER A BATTLE: js/results.js) */
    if (_cb.phase !== "off") {
        if (typeof forgeSweep === "function") forgeSweep();   /* (the PLATES of whoever is down, to its side's discard pile: js/forge.js) */ if (typeof habitSoakNow === "function") habitSoakNow();   /* (SOAK UP: what went back into a deck since the last frame, js/habits.js) */
        if (typeof circuitTalkTick === "function") circuitTalkTick();   /* (a robot's line, shown and passed: js/circuittalk.js) */ _cbFitTick(); _cbIdleTick(); _cbBigTick();   // (THE IDLE CAMERA: in close on the creatures and pairings while you are idle; THE BIG MOMENTS: in close on one while a round plays out)
        _cbKillText();   // (a creature of the battle down: its +N XP rises from it)
        if (typeof teamworkTick === "function") teamworkTick();   // (the last one of its side on the field: the one sent away is back)
        const live = _cb.foes.some(_cbFoeIn);   // (one held inside one of yours is still in it: §2.64)
        if (cardBattleActive()) {
            const squad = _cbSquad(), away = typeof player !== "undefined" && !(typeof battleStageOn === "function" && battleStageOn()) && Math.hypot(player.x - _cb.cx, player.y - _cb.cy) > CARD_BATTLE.leave;   // (on THE BATTLE STAGE nobody is ever away: js/battlestage.js)
            if (!live || !cardBattleOn() || (typeof player !== "undefined" && (player.dead || player.health <= 0)) || (_cb.phase === "on" && (!squad.length || away))) { const down = live && _cb.phase === "on" && !squad.length; cardBattleEnd(); if (down) cardBattleSquadDownHome(); }
        }
        if (_cb.phase === "walk" && el >= CARD_BATTLE.walk) { _cb.phase = "black"; _cb.t = f; }
        else if (_cb.phase === "black") {
            if (el === CARD_BATTLE.blackIn) { if (!_cb.snap) { _cbLand(); _cbLayout(); } _cbSnap(); }   // (a far one: you land, and in the same black everyone is on its square in its room)
            if (el >= CARD_BATTLE.blackIn + CARD_BATTLE.blackHold) { _cb.phase = "on"; _cb.t = f; }
        }
        if (_cb.phase === "on" && f % 10 === 0) { _cbKeepAtIt(); _cbCentre(); }
        if (_cb.phase === "on" && typeof snareTick === "function") snareTick();   // (SNARE: he circles, his wires: js/snare.js)
        if (_cb.phase === "on") _cbTurnTick();
    }
    // the black: in during "black" (then held), out after it
    if (_cb.phase === "black") _cb.black = Math.min(1, (f - _cb.t) / CARD_BATTLE.blackIn);
    else _cb.black = Math.max(0, _cb.black - 1 / CARD_BATTLE.blackOut);
    // the camera: in once the battle is on (after the black, where there is one), out after it
    const want = _cb.phase === "on" ? 1 : 0;
    if (want > _cb.k) _cb.k = Math.min(1, _cb.k + 1 / CARD_BATTLE.easeIn); else if (want < _cb.k) _cb.k = Math.max(0, _cb.k - 1 / CARD_BATTLE.easeOut);
    if (_cb.phase === "end" && _cb.k <= 0) { _cb.phase = "off"; _cb.foes = []; _cb.target = null; }
    { const t = typeof perfPartAdd === "function" ? _perfNow() : 0; _cbDom(); if (t) perfPartAdd("dom", _perfNow() - t); }   // (the readout's DOM: js/game.js perfParts)
    _cbLogStatus();
}
// THE CREATURES IN A BATTLE KEEP AT IT (the owner, 2026-11-17: a battle on, "the creature was not attacking. It was drifting away [...] Might have been because [...] the follower had died. But in that
// instance, the creature should keep attacking. But whatever happens, it shouldn't continue to keep the camera locked onto him."): the game's own rule calms a creature whose prey is gone (js/predator.js);
// in a battle each one stays provoked and, its prey gone, goes for the nearest of yours still up (you or a member of the squad). One that is far from you all the same (further than `leave`) is let go:
// out of the battle, calmed as at its end, and the camera no longer takes it in; the last one let go ends the battle.
function _cbKeepAtIt() {
    if (typeof player === "undefined") return;
    const ours = _cbSquad(); ours.push(player);
    for (const a of _cb.foes.slice()) {
        if (!_cbFoeOk(a)) continue;
        if (Math.hypot(a.x - player.x, a.y - player.y) > CARD_BATTLE.leave && !(typeof battleStageOn === "function" && battleStageOn())) {   // (on THE BATTLE STAGE none is let go)
            _cb.foes.splice(_cb.foes.indexOf(a), 1); a.provoked = false; a.state = "wander"; a.currentTarget = null; a.biteTarget = null; a._prey = null;
            if (_cb.calm.indexOf(a) < 0) _cb.calm.push(a); _cb.calmUntil = Math.max(_cb.calmUntil, _cbF() + CARD_BATTLE.calm); continue;
        }
        a.provoked = true; if (a.state === "wander") a.state = "hunt";
        const ct = a.currentTarget, ok = t => t && !t.dead && !(t.health <= 0);
        if (ok(ct)) continue;
        let best = null, bd = Infinity; for (const t of ours) { if (!ok(t)) continue; const d = Math.hypot(t.x - a.x, t.y - a.y); if (d < bd) { bd = d; best = t; } }
        if (best) { a.currentTarget = best; a._prey = best; a.biteTarget = null; a.attackWindup = 0; if (a.state === "wander") a.state = "hunt"; }
    }
    if (!_cb.foes.some(_cbFoeIn)) cardBattleEnd();
}
// THE TEAM'S EXPERIENCE (the owner, 2026-11-18: "pop up for team kill experience"; then, of a panel with a CONTINUE button: "No, passive text but large text emerges from the kill"): each creature of a
// battle that goes down, a large gold +N XP rises from where it fell and fades: what the kill paid your team (the game's own sum, js/levels.js killXp). Nothing to tap, nothing held up. The last one's
// rises as the battle's camera eases back (drawn by the battle while its camera is up, js/cardbattle.js cardBattleNumbers; by the game after, js/drops.js). NOT ONCE EVERYONE IS MAXED (the owner,
// 2026-12-05: "experience doesn't pop up whenever every follower is max level"; build 2026-11-17gj): it rises only while someone who takes the XP can still level (js/levels.js killXpShows: the kill is
// still paid, as it was; only the text is kept back).
function _cbKillText() {
    if (typeof floatingTexts === "undefined" || typeof killXp !== "function") return;
    for (const a of _cb.foes) { if (!a || !a.dead || a._cbXpSaid) continue; a._cbXpSaid = true; if (a.noReward || (typeof killXpShows === "function" && !killXpShows(a))) continue;
        const n = killXp(a); if (n > 0) floatingTexts.push({ world: true, x: a.x, y: a.y, text: "+" + n + " XP", color: "#ffe733", size: CARD_BATTLE.killText.size, life: CARD_BATTLE.killText.life, vy: -0.02, _cbBig: true }); }
}
// THE WHOLE SQUAD DOWN, BACK TO THE CRYSTAL WITH YOU (build 2026-11-17gw; the owner, 2026-12-04, docs/DEALT-CARDS.md §6.4.72: "Back to the Crystal with you"; passed over: as today, a cost;
// *changes* CARD-BATTLES.md §2.23): in the Instinct game (nothing hurts the cube, hudSlim) the cube is set down by the Crystal as a knock-back puts it there (js/game.js), with nothing paid from the
// Crystal; the fallen rejoin there at once (js/party.js partyFallenTick). Elsewhere the game's own fall as before. A fight lost in The Underground: the clinic, not the Crystal (2026-12-27).
function cardBattleSquadDownHome() {
    if (!(typeof hudSlim === "function" && hudSlim()) || typeof player === "undefined" || !player || typeof crystal === "undefined" || !crystal) return false;
    const C = typeof clinicWake === "function" ? clinicWake() : null;   // (lost in The Underground: HIT AND STAND'S CLINIC instead, the owner, 2026-12-27; js/clinic.js)
    player.x = player.targetX = player.visualX = C ? C[0] : crystal.x + 2; player.y = player.targetY = player.visualY = C ? C[1] : crystal.y; player.fpPath = null;
    if (typeof PLAYER_RESPAWN_GRACE !== "undefined") player.invuln = PLAYER_RESPAWN_GRACE;
    if (typeof battleViewDrop === "function") battleViewDrop();
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ x: typeof canvas !== "undefined" ? canvas.width / 2 : 0, y: typeof canvas !== "undefined" ? canvas.height / 2 - 60 : 0, text: "\u25c8 YOUR SQUAD IS DOWN \u00b7 " + (C ? "YOU WAKE IN THE CLINIC" : "BACK TO THE CRYSTAL"), color: "#ffaa33", life: 110, vy: -0.25, size: 14 });
    return true;
}
function cardBattleEnd() { if (_cb.phase === "off" || _cb.phase === "end") return false; if (typeof resultsEnd === "function") resultsEnd();   /* (THE PAGE AFTER A BATTLE, read before anything of it is let go: js/results.js) */ if (typeof sfxLost === "function" && _cb.phase === "on" && (_cb.mkRan || !_cbSquad().length || (typeof player !== "undefined" && !!player && (player.dead || player.health <= 0))) && _cb.foes.some(_cbFoeIn)) sfxLost();   /* (A BATTLE LOST, or given up: the power going out, js/sfx.js) */ if (typeof musicBattleEnd === "function") musicBattleEnd(!_cb.mkRan && _cb.foes.length > 0 && !_cb.foes.some(f => f && !f.dead && f.health > 0));   /* (the music, js/music.js: won, or not) */ if (typeof leagueFightEnd === "function") leagueFightEnd(!_cb.mkRan && _cb.foes.length > 0 && !_cb.foes.some(f => f && !f.dead && f.health > 0));   /* (Side Quest's league opens after a few you win: js/league.js) */ if (typeof snareEnd === "function") snareEnd(); if (typeof clinicFightEnd === "function") clinicFightEnd();   /* (HIT AND STAND read a fight you lost in The Underground, before anything of it is let go: js/clinic.js) */ if (typeof diceShowEnd === "function") diceShowEnd(); _cbMarketEnd(); if (typeof circuitCardsEnd === "function") circuitCardsEnd(); _cb.res = null; _cb.fights = (_cb.fights || 0) + 1; _cb.intro = null; _cbBlockClear(); _cbFocusClear(); _cbFoeBlockClear();   // (_cb.fights: the battles over, for SOAKED's roll, _cbSoakLoses)
    _cbKillText();   // (the last kill's experience, as the battle ends)
    if (typeof cardShapeStays === "function") cardShapeStays("end");   // (the areas that stay close, and the draws and bracing end: §2.48)
    if (typeof cardUltEnd === "function") cardUltEnd();   // (and what the Ultimates left: §2.64)
    _cbActEnd(); _cb.turn = null; _cb.grudge = new Map(); _cb.cd.clear(); _cb.round = 0; if (_cb.acted) _cb.acted.clear(); if (_cb.charge) _cb.charge.clear(); _cb.slots = new Map(); _cb.lay = null; _cb.pushQ = []; _cbSpeedClear();
    _cb.calm = _cb.foes.concat(_cbF() < _cb.calmUntil ? _cb.calm.filter(a => _cb.foes.indexOf(a) < 0) : []); _cb.calmUntil = _cbF() + CARD_BATTLE.calm;   // (with those let go during it: _cbKeepAtIt)
    for (const a of _cb.calm) if (a && !a.dead) { a.provoked = false; if (a.state !== "wander") a.state = "wander"; a.currentTarget = null; a.biteTarget = null; } if (_cb.phase === "walk" && typeof player !== "undefined") { player.fpPath = null; player.targetX = player.x; player.targetY = player.y; }
    if (typeof battleStageLeave === "function") battleStageLeave();   // (THE BATTLE STAGE: everyone back where they stood, after what the battle left on the field is gone; js/battlestage.js)
    if (typeof diceBattleEnd === "function") diceBattleEnd();   // (THE DICE over with it: kept till the next battle until 2027-01-02, so DICE CORE said LOCKED IN BATTLE everywhere after your first one, and no behavior or die face could be changed; the novice's play test)
    _cb.phase = "end"; _cb.t = _cbF(); cardBattleMendSquad(); _cbButtons(); return true; }   // (WHOLE AGAIN: above)
// FORFEIT (the owner, 2026-12-24, superseding RUN §2.12 and the enemies' last hit §2.16): on your turn, or before the turns begin, the battle closes at once — no opponent shoots or attacks a last time — and the surrender page shows over the map (cardBattleSurrenderShow). The market still logs it as "run" internally (nothing moves: js/cardmarket.js), so ratings/economy are unchanged; any forfeit-specific penalty is an open question for the owner.
function cardBattleRun() {   // (the old name kept: tests and callers; player-facing it is FORFEIT everywhere)
    const T = _cb.turn;
    if (cardBattleActive() && T && (T.who !== "you" || _cb.playing)) return false;
    if (_cb.phase === "off" || _cb.phase === "end") return false;
    const info = _cbSurrenderInfo();
    _cb.ranAt = _cbF(); _cb.mkRan = true;
    const ended = cardBattleEnd();
    if (ended) cardBattleSurrenderShow(info);
    return ended;
}
function cardBattleForfeit() { return cardBattleRun(); }
// who you surrendered to, read before the battle ends: a Circuit robot (its player icon, not a card) or the first foe still up
function _cbSurrenderInfo() {
    const foes = (_cb.foes || []).filter(Boolean), a = foes.find(f => f.circuitRobot) || foes.find(f => !f.dead && f.health > 0) || foes[0] || null;
    const D = a && a.circuitRobot && typeof CIRCUIT !== "undefined" && CIRCUIT.robots ? CIRCUIT.robots.find(d => d.id === a.circuitRobot) : null;
    const R = a && a.circuitRobot && typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === a.circuitRobot) : null;
    const mate = u => ({ unit: u, name: (u.circuitEggOf && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[u.circuitEggOf] ? EVOLUTIONS[u.circuitEggOf].name
            : typeof unitTypeLabel === "function" && unitTypeLabel(u) ? unitTypeLabel(u) : typeof targetName === "function" ? String(targetName(u)).toUpperCase() : "IT"),
        hp: Math.max(0, Math.round(u.health || 0)), mx: Math.max(1, Math.round(u.maxHealth || 1)), down: !!(u.dead || !(u.health > 0)) });
    return { foe: a, robotId: a ? a.circuitRobot || null : null,
        them: foes.map(mate),   // the winner's team (owner 2026-12-24; every robot form carries circuitRobot = its robot's id, js/circuit.js)
        you: (_cb.squad || []).filter(u => u && u.isFollower).map(mate),
        name: D && D.name ? D.name : a && typeof targetName === "function" ? String(targetName(a)).toUpperCase() : a && typeof unitTypeLabel === "function" ? String(unitTypeLabel(a)).toUpperCase() : "THE OPPOSITION",
        col: (R && R.col) || (D && D.col) || "#ff6a52",
        tag: D ? (typeof energyLabel === "function" && D.style ? energyLabel(D.style) + " \u00b7 " : "") + "WINS BY FORFEIT" : "WINS BY FORFEIT" };
}
// THE SURRENDER PAGE (the owner, 2026-12-24: "like battle-entry/VS screen, except flag, opposing player icon (not card) inside etched slashy vibe look"): the challenge bars' language (js/circuit.js circuitPrompt) turned to closing — opponent bar top with its icon etched into slash-cut glass, your bar bottom, a white flag where VS stood. The battle is already over behind it; CONTINUE returns to the map.
let _cbSurrenderEl = null, _cbSurrenderOpen = false;
function cardBattleSurrenderShow(info) {
    if (typeof document === "undefined" || !document.createElement || !document.body) return false;
    _cbMake();
    if (!_cbSurrenderEl) {
        const el = document.createElement("div"); el.id = "cbSurrender"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Forfeit — surrender");
        el.addEventListener("click", ev => { ev.stopPropagation(); const b = ev.target && ev.target.closest ? ev.target.closest("button") : null; if (b) cardBattleSurrenderHide(); });
        el.addEventListener("pointerdown", ev => ev.stopPropagation());
        document.body.appendChild(el); _cbSurrenderEl = el;
    }
    const el = _cbSurrenderEl, esc = _cbEsc;
    if (el.style && el.style.setProperty) { el.style.setProperty("--foe", info.col); el.style.setProperty("--you", typeof playerClassKey !== "undefined" && playerClassKey && typeof classColour === "function" ? classColour(playerClassKey) : "#19e6c1"); }
    const flag = '<svg class="ff-flag" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ffCloth" x1="0" y1="0" x2="1" y2="0.55"><stop offset="0" stop-color="#ffffff"/><stop offset="0.24" stop-color="#cfe0fa"/><stop offset="0.44" stop-color="#ffffff"/><stop offset="0.66" stop-color="#b3c9ee"/><stop offset="0.86" stop-color="#ffffff"/><stop offset="1" stop-color="#c4d6f4"/></linearGradient><linearGradient id="ffPole" x1="0" y1="0" x2="1" y2="0.1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#a9bbdc"/><stop offset="1" stop-color="#4a5c86"/></linearGradient><linearGradient id="ffShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>'
        + '<path class="ff-pole" d="M23 116 L37 10 L42.6 10.8 L28.6 116.6 Z" fill="url(#ffPole)"/><circle cx="40.4" cy="8" r="6" fill="url(#ffPole)" stroke="#fff" stroke-width="1"/><circle cx="38.6" cy="6.2" r="1.8" fill="#fff"/>'
        + '<g class="ff-cloth"><path d="M41 15 C60 4 78 24 112 8 L108 25 L113 33 L103 42 L107 58 C80 72 60 48 35.6 62 Z" fill="url(#ffCloth)" stroke="rgba(70,100,160,0.75)" stroke-width="1.6" stroke-linejoin="round"/><path d="M42.4 17.4 C60 8 78 27 109 13 L106.4 25 C78 36 60 18 40.6 29 Z" fill="url(#ffShine)"/><path class="ff-etch" d="M39.4 38 C58 28 76 46 101 36 M37.6 50 C56 40 76 58 100 49"/></g></svg>';   // (the flag as cloth with the light on its folds, its end torn, 2026-12-25; a flat one before)
    const team = (list, cls) => '<div class="ff-team ' + cls + '">' + (list || []).map((m, k) =>
        '<span class="ff-mate' + (m.down ? " down" : "") + '"><canvas width="80" height="80" data-mate="' + cls + k + '"></canvas><span><b>' + esc(m.name) + '</b><i>' + (m.down ? "DOWN" : m.hp + " / " + m.mx + " HP") + '</i></span></span>').join("") + '</div>';
    el.innerHTML = '<div class="ff-dim"></div>' +
        '<div class="ff-bar them"><div class="ff-face"><canvas class="ff-pic ff-foe" width="240" height="240"></canvas></div><div class="ff-words"><i class="ff-tag">' + esc(info.tag) + '</i><h3>' + esc(info.name) + '</h3>' + team(info.them, "them") + '</div></div>' +
        '<div class="ff-bar you"><div class="ff-face"><canvas class="ff-pic ff-you" width="240" height="240"></canvas></div><div class="ff-words"><i class="ff-tag">YOU SURRENDERED</i><h3>FORFEIT</h3>' + team(info.you, "you") + '</div></div>' +
        '<div class="ff-mid">' + flag + '</div><div class="ff-flash"></div>' +
        '<div class="ff-acts"><button type="button" class="go">CONTINUE</button></div>';
    el.classList.add("open"); el.classList.remove("leave"); _cbSurrenderOpen = true;
    const foeCv = el.querySelector(".ff-foe"), youCv = el.querySelector(".ff-you");
    const drawFoe = () => { try { const src = info.robotId && typeof _dlgRobotPic === "function" ? _dlgRobotPic(info.col, info.robotId) : null;
        if (src && foeCv.getContext) { const g = foeCv.getContext("2d"); g.clearRect(0, 0, 240, 240); g.drawImage(src, 0, 0, 240, 240); return true; }
        if (info.foe && typeof _ccThumb === "function") { _ccThumb(foeCv, info.foe); return true; } } catch (e) {} return false; };
    if (!drawFoe() && typeof setTimeout === "function") { let n = 0; const again = () => { if (_cbSurrenderOpen && !drawFoe() && ++n < 20) setTimeout(again, 250); }; setTimeout(again, 250); }
    try { if (!(typeof _cfYouModel === "function" && _cfYouModel(youCv)) && typeof _cbYouThumb === "function") _cbYouThumb(youCv, "#19e6c1"); } catch (e) {}
    for (const [list, cls] of [[info.them, "them"], [info.you, "you"]]) (list || []).forEach((m, k) => {
        const cv = el.querySelector('[data-mate="' + cls + k + '"]');
        try { if (cv && typeof _ccThumb === "function") _ccThumb(cv, m.unit); } catch (e) {} });
    return true;
}
function cardBattleSurrenderHide() {
    const el = _cbSurrenderEl; if (!el || !_cbSurrenderOpen) return false;
    _cbSurrenderOpen = false; el.classList.add("leave");
    const done = () => el.classList.remove("open", "leave");
    if (typeof setTimeout === "function") setTimeout(done, 360); else done();
    return true;
}
function cardBattleSurrenderOn() { return _cbSurrenderOpen; }
// THE CARD MARKET (docs/CARD-MARKET.md; js/cardmarket.js): as a battle ends, its result rates the squad's forms, the cube's class, the cards used and the other side (its forms, by form, and its robot). WON: every enemy of it down; LOST:
// your squad down (or you); RUN: logged, nothing moves; ended any other way (walked away, the battle never on), nothing. Not in the test chamber, not on the website's background (nothing kept there).
function _cbMarketEnd() {
    if (typeof marketBattleEnd !== "function") return null; const rep = typeof repBattleEnd === "function" ? repBattleEnd : () => {};   // (THE COMPANIES' CHALLENGES settled by the same result: js/reputation.js)
    if (_cb.phase !== "on" || (typeof testChamberOn === "function" && testChamberOn()) || (typeof attractOn === "function" && attractOn())) { rep(null); marketBattleEnd(null); return null; }
    const down = a => !!a && (a.dead || !(a.health > 0)), foes = _cb.foes.filter(Boolean), squad = (_cb.squad || []).filter(f => f && f.isFollower);
    const youDown = typeof player !== "undefined" && !!player && (player.dead || player.health <= 0);
    const result = _cb.mkRan ? "run" : foes.length && !foes.some(_cbFoeIn) && foes.some(down) ? "win" : !_cbSquad().length || youDown ? "loss" : null; rep(result);
    if (!result) { marketBattleEnd(null); return null; }
    if (typeof norefundsBattleDone === "function") norefundsBattleDone();   // (NO REFUNDS forgets a copy of each card he swallowed, js/norefunds.js)
    if (typeof shopShelfTurn === "function") shopShelfTurn();   // (the card shop's shelf: a pack leaves, another comes in, js/cards.js SHOP_SHELF)
    const robot = foes.map(a => a.circuitRobot).find(Boolean) || null;
    return marketBattleEnd({ result, forms: squad.map(marketFormKey), cls: typeof playerClassKey !== "undefined" ? marketClassKey(playerClassKey) : null, robot: robot ? marketRobotKey(robot) : null,
        foes: foes.map(marketFormKey), cards: marketUsed() });
}
function _cbMarketUse(key, n) { if (key && typeof marketUse === "function") marketUse(key, n); }
// ── STEP 3: THE TURNS (§2.2, §2.4, §2.10, §2.11, §2.12, §2.15, §2.16, §2.17, §2.19, §2.20, §2.21, §2.22, §2.25) ──
// A battle on runs in turns. YOUR TURN: everyone in the battle holds still (the world outside it goes on, §2.28) until you play a card (drag it onto an enemy, cardBattlePlay). THE CARD: that
// follower alone moves, for a real-time window, and does that attack on that enemy, its own attack as the game has it (its basic hits, its second attack set as its mode for the turn, or its
// Ultimate fired): the damage, effects and pictures are the game's own. The window ends once its blow has landed (`beat` later), or after `actMax`. THEN THE ENEMIES: each one still up, fastest first
// (its speed), alone moves for a window and goes for one of yours (its prey, else the nearest), until its blow lands or `foeMax`. Then your turn again: each second attack played counts down a turn
// (its RECHARGE, from its wait time). RUN uses your turn: the enemies get their last hit, then you are out. The cube commands only (§2.10): your gun holds its fire in a battle.
// _cb.turn: null out of the turns; { who: "you" }; { who: "act", f, kind, id, target, t0, hit, fired, saved }; { who: "foe", a, t0, hit, queue, run }. _cb.cd: follower → { move id: turns to go }.
_cb.turn = null; _cb.cd = new Map(); _cb.round = 0; _cb.squad = null; _cb.out = new Set(); _cb.slots = new Map(); _cb.lay = null; _cb.grudge = new Map();   // (grudge: each creature's tally of who has hurt it, §2.46)
// ── LINED UP ON SQUARES, SIDE ON (the owner, 2026-11-17: "the camera should rotate [...] to a place where there's a clear divide, where it looks like everything takes place on a horizontal plane.
// Things aren't stacked on top of each other. Also, the creatures need to line up on squares"): when the turns begin, the fight is laid out along one of the floor's two directions (the one nearest
// from you to the enemies that has room): your squad on one side of the middle, the enemies on the other, each on its own tile, one tile further out than the one before and a step to the side
// (so no two stand in the same column of the picture), you behind your squad; everyone eases to its square and faces the other side, and goes back to it after its turn. The camera turns to look
// across the line (cardBattleCam `dir`), so your side is on one half of the screen and theirs on the other. Numbers the agent's. ──
function _cbLayout() {
    const foes = _cb.foes.filter(_cbFoeOk), squad = typeof formationOrder === "function" ? formationOrder(_cbFrontFirst(_cbSquad())) : _cbFrontFirst(_cbSquad()); _cb.slots = new Map(); _cb.lay = null;   // (the formation in use puts its followers first, front to back: js/battleformations.js)
    if (!foes.length || typeof player === "undefined" || typeof _fpNearestCellOpen !== "function" || typeof _fp === "undefined" || !_fp || !_fp.cellsP) return;
    let fx = 0, fy = 0; for (const a of foes) { fx += a.x; fy += a.y; } fx /= foes.length; fy /= foes.length;
    const room = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(fx, fy) : null, wx = fx - player.x, wy = fy - player.y, L = Math.hypot(wx, wy) || 1;
    // ONE ROOM (the owner, 2026-11-17: "if a battle would take place near the doorway, make the battle happen in one room rather than take place in separate rooms"): the battle's room is its
    // enemies' (the battle takes in only the creatures of that room, _cbGroup); the middle of the line and every square are in it, and any of yours outside it is brought in (cardBattleTick, the black)
    let mc = _cbHexNear(room, (fx + player.x) / 2, (fy + player.y) / 2);   // (on a hex of the room: every place in the line is a hex's middle)
    if (room && !mc) { let bd = Infinity; for (const c of (_cbHexesOf(room, fx, fy) || { cells: [] }).cells) { const d = Math.hypot(c[0] - (fx + player.x) / 2, c[1] - (fy + player.y) / 2); if (d < bd) { bd = d; mc = c; } } }   // (a room's cells are its walkable tiles: js/party.js partyRoomCells)
    if (!mc) return;
    let cx = mc[0], cy = mc[1];   // (the middle on a hex)
    // THE FORMATION'S GRID (js/battleformations.js; the owner, 2026-12-05: "that's the way they will spawn inside of a battle"): one it places wants the hex its grid hex stands for, its column
    // that many back from the front of your side (the front, where a TANK's opening stance starts) and its row that many to the side, `sg` the side the camera looks from (the grid's top row away
    // from it); the line's own fallbacks after (a hex the room has not got: the nearest free one)
    const cellOf = f => typeof formationCell === "function" ? formationCell(f) : null;
    const place = (ux, uy, gap, sg, sh) => {
        const vx = -uy, vy = ux, want = [], used = new Set(), cols = new Set(), out = [];
        if (sh) { const c = _cbHexNear(room, mc[0] + ux * sh, mc[1] + uy * sh * CB_HEX_H); if (!c) return { cost: 1e9, ux, uy, out, gap, cx, cy }; cx = c[0]; cy = c[1]; } else { cx = mc[0]; cy = mc[1]; }   // (THE BATTLE STAGE: the middle moved a hex along the line, so both sides fit its field)
        const up = () => false, grid = squad.filter(cellOf), fwd = squad.filter(up), rest = squad.filter(f => !up(f) && !cellOf(f)),   /* (IN YOUR SQUAD, THE FORMATION, build 2026-11-17hd: the owner, 2026-12-05, "there's behavior for whenever they're not in your squad, and then there's behavior for when they're in the formation, which they adhere to"; "Rushing to the front" stopped: nobody of yours starts up front, §2.53 superseded for your squad; and one the formation places stands where it places it: js/battleformations.js) */ side = i => i === 1 ? 1 : i === 2 ? -1 : i === 3 ? 2 : i === 4 ? -2 : 0;
        const front = Math.max(0, gap - CARD_BATTLE.upFront); let back = gap + rest.length;
        grid.forEach(f => { const c = cellOf(f); want.push([f, -1, front + c.d, c.s * sg, true]); back = Math.max(back, front + c.d + 1); });
        fwd.forEach((f, i) => want.push([f, -1, front, side(i), true]));   // (THE OPENING STANCE, §2.53: up front, side by side in their row)
        rest.forEach((f, i) => want.push([f, -1, gap + i, side(i)]));
        want.push([player, -1, back, 0]);
        foes.forEach((a, i) => want.push([a, 1, gap + i, i === 1 ? -1 : i === 2 ? 1 : 0]));
        let cost = 0;
        for (const [a, side, du0, dv0, row] of want) {
            let got = null;
            for (let t = 0; t < 5 && !got; t++) for (const dv of [dv0, dv0 + 1, dv0 - 1, dv0 + 2, dv0 - 2]) {   // (a square in a column of its own: outwards, then to the sides; those up front share their row)
                const du = side * (du0 + t), ix = cx + ux * du + vx * dv, iy = cy + (uy * du + vy * dv) * CB_HEX_H, c = _cbHexNear(room, ix, iy);   /* (along y a step is a row of hexes) */
                if (!c || Math.hypot(c[0] - ix, c[1] - iy) > 0.6 || used.has(cardHexKey(c[0], c[1])) || (cols.has(du) && !(row && t === 0))) continue;
                if (room && typeof facilityRoomIdAt === "function" && facilityRoomIdAt(c[0], c[1]) !== room) continue;
                got = [c, du, t + Math.abs(dv - dv0)]; break;
            }
            if (!got) { cost += 99; continue; }
            used.add(cardHexKey(got[0][0], got[0][1])); cols.add(got[1]); cost += got[2]; out.push([a, got[0][0], got[0][1]]);
        }
        cost += (1 - (ux * wx + uy * wy) / L) * 2;   // (the way you face the enemies, other things equal)
        return { cost, ux, uy, out, gap, cx, cy, sh: sh || 0 };
    };
    let best = null; const staged = typeof battleStageOn === "function" && battleStageOn() && room === BATTLE_STAGE.room;   // (THE BATTLE STAGE: nine hexes across, so the line's middle may move a hex either way: js/battlestage.js)
    for (const gap of [CARD_BATTLE.lineGap, 1]) {   // (a room too narrow for the line: the two sides closer to the middle)
        if (best && best.cost < 99) break;
        for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const sh of staged ? [0, 1, -1] : [0]) { const b = place(ux, uy, gap, 1, sh); if (!best || b.cost < best.cost) best = b; }
    }
    if (!best) return;
    cx = best.cx; cy = best.cy;
    // the camera's side of the line: the one with less in the way (a server rack, a wall) between it and the fighters; even, the nearer turn (view3d/gameview.js)
    let camSg = 0; const camF = typeof facilitySolidAt === "function" && typeof _fp !== "undefined" && _fp && _fp.F ? _fp.F : null;
    if (camF) { const score = sgn => { const px = -best.uy * sgn, py = best.ux * sgn; let n = 0; for (const [, x, y] of best.out) for (let t = 1; t <= 4; t++) { const qx = x + px * t, qy = y + py * t; if (facilitySolidAt(qx, qy, camF) || (typeof facilityRoomAt === "function" && !facilityRoomAt(qx, qy, camF))) n += 5 - t; } return n; };
        const a = score(1), b = score(-1); if (a !== b) camSg = a < b ? 1 : -1; }
    if (camSg === -1 && squad.some(f => { const c = cellOf(f); return c && c.s; })) { const b = place(best.ux, best.uy, best.gap, -1, best.sh); if (b.cost < 99 || best.cost >= 99) best = b; cx = best.cx; cy = best.cy; }   // (the camera on the other side: the grid's rows the other way round, so its top row is still the far one)
    for (const [a, x, y] of best.out) _cb.slots.set(a, { x, y });
    // the room too small for the whole line: the rest on the nearest free tiles of the room (one each)
    if (room) {
        const all = squad.concat([player], foes), taken = new Set(best.out.map(o => cardHexKey(o[1], o[2]))), free = ((_cbHexesOf(room, cx, cy) || { cells: [] }).cells).filter(c => !taken.has(cardHexKey(c[0], c[1])));
        for (const a of all) { if (_cb.slots.has(a)) continue; let bi = -1, bd = Infinity; free.forEach((c, i) => { const d = Math.hypot(c[0] - cx, c[1] - cy); if (d < bd) { bd = d; bi = i; } }); if (bi < 0) break; const c = free.splice(bi, 1)[0]; _cb.slots.set(a, { x: c[0], y: c[1] }); }
    }
    const gap = best.gap; _cb.lay = { room, ux: best.ux, uy: best.uy, mx: cx, my: cy, sx: cx - best.ux * gap, sy: cy - best.uy * gap, ex: cx + best.ux * gap, ey: cy + best.uy * gap, dir: undefined };
    // the camera's zoom: near, but never so near that the line runs off the screen (its span in tiles and a tile on each end, in `fit` of the screen's width)
    { let lo = Infinity, hi = -Infinity; for (const [, x, y] of best.out) { const u = (x - cx) * best.ux + (y - cy) * best.uy; lo = Math.min(lo, u); hi = Math.max(hi, u); }
      const tpx = (typeof TILE_W !== "undefined" ? TILE_W : 64) * Math.SQRT2, W = typeof canvas !== "undefined" && canvas.width ? canvas.width : 1180;
      _cb.lay.zoom = Math.max(CARD_BATTLE.zoomMin, Math.min(CARD_BATTLE.zoom, CARD_BATTLE.fit * W / ((hi - lo + 2) * tpx))); }
    if (camSg) _cb.lay.dir = Math.atan2(best.ux * camSg, -best.uy * camSg);   // (the camera's side, found above)
    _cbCentre();
}
// THE FRONT LINE (§2.40) lined up: your squad in the formation's order (js/formation.js, the owner, 2026-11-10: "put the brawlers in front of the player ... put the mage behind"): Brawlers
// (and hybrids, and the Mutator's clone) on the front squares, then technicians, then Mages; the squad's own order within each; you behind them all, as before (§2.31). A TANK SITS OUT FRONT
// (§2.47; the owner, 2026-11-17, asked whether a TANK should stand at the front of the line: "Sit out front"): a follower whose play style is TANK takes the front squares, before the Brawlers
// THE OPENING STANCE (§2.53; the owner, 2026-11-18: "The different play styles should reflect the opening stance as well as the other factors ... where they start each fight ... the tank and the
// aggressive play style should be upfront maybe two spaces"): a TANK or a RECKLESS follower (_cbUpFront) starts up front, CARD_BATTLE.upFront squares ahead of the line (the row they share,
// a TANK first); BALANCED (and a clone, which has no play style) in its role's place; a CAUTIOUS one at the back of the squad, before you.
const _CB_RANK = { brawler: 0, camper: 1, sniper: 2 };
function _cbUpFront(f) { return !!f && (f.playStyle === "tank" || f.playStyle === "aggressive"); }
function _cbFrontFirst(list) {
    const group = f => _cbUpFront(f) ? 0 : f && f.playStyle === "defensive" ? 2 : 1;
    const rank = f => group(f) * 10 + (_cbTank(f) ? -1 : _CB_RANK[typeof formationRole === "function" ? formationRole(f) : f && (f.role === "sniper" || f.role === "camper") ? f.role : "brawler"]);
    return list.map((f, i) => [f, i]).sort((p, q) => rank(p[0]) - rank(q[0]) || p[1] - q[1]).map(p => p[0]);
}
// is any of yours (you, a member) outside the battle's room?
function _cbOutside() {
    const L = _cb.lay; if (!L || !L.room || typeof facilityRoomIdAt !== "function") return false;
    for (const a of _cb.slots.keys()) if (a && (a === player || _cbMine(a)) && facilityRoomIdAt(a.x, a.y) !== L.room) return true;
    return false;
}
// in the black: everyone on its square at once (no one walks through a wall to get there)
function _cbSnap() {
    _cb.snap = false;
    for (const [a, s] of _cb.slots) { if (!a || a.dead) continue; a.x = s.x; a.y = s.y; if (Number.isFinite(a.visualX)) { a.visualX = s.x; a.visualY = s.y; } if (a === player) { player.targetX = s.x; player.targetY = s.y; player.fpPath = null; } else a._fpPath = null; }
}
// each frame of the turns: everyone not in its own turn eases to its square and faces the other side
function _cbSlide() {
    const T = _cb.turn, L = _cb.lay; if (!L) return;
    const sp = CARD_BATTLE.slide;
    for (const [a, s] of _cb.slots) {
        if (!a || a.dead || (T && ((T.who === "act" && a === T.f) || (T.who === "foe" && a === T.a)))) continue;
        const dx = s.x - a.x, dy = s.y - a.y, d = Math.hypot(dx, dy);
        if (d > 1e-3) { const k = Math.min(1, sp / d); a.x += dx * k; a.y += dy * k; }
        if (a === player) { player.targetX = s.x; player.targetY = s.y; player.fpPath = null; if (Number.isFinite(player.visualX)) { player.visualX = player.x; player.visualY = player.y; } continue; }
        if (Number.isFinite(a.visualX)) { a.visualX = a.x; a.visualY = a.y; }
        const mine = _cb.foes.indexOf(a) < 0, ox = mine ? L.ex : L.sx, oy = mine ? L.ey : L.sy;
        if (d < 0.6 && typeof faceToward === "function") { const W = a._snFeel; if (W) faceToward(a, W[0], W[1], 0.3); else faceToward(a, ox, oy, 0.3); }   // (_snFeel: DUST FEELER, feeling one of SNARE's wires, turns to it: js/snare.js snareFeel)
    }
}
// ── MOVE NOW, ATTACK LATER (§2.39; the owner, 2026-11-17: "sometimes when I'm near objects, attacks won't go through. Like the followers will try to reposition and it'll get canceled and they'll lose
// their attack ... let's make it to where followers can move and change their position in the battle of both enemy and ally, but it takes a move to reposition to attack the target, and it's based on
// their speed, how many tiles they can move, up to 3 if their speed is really high"; of what was offered: "Move now, attack later", "Automatic", "Brawlers adjacent"). A card dropped on an enemy the
// follower cannot hit from its square is not played: its turn is a WALK, up to its tiles (_cbTiles, by its own pace) over the floor's squares towards one it can hit from, and the card stays ready.
// An enemy on its turn does the same: one of yours it can hit from its square it attacks (its special ready and in its reach counts), else it walks. Where one stops is its square from then on.
// WHO HITS FROM WHERE (_cbReach): a Brawler, a technician, a clone and every creature's bite only from a square next to the target (the 8 round it; a huge body from its edge); a Mage's shot from any
// square it sees the target from (in a battle a shot passes over low objects, §2.38, so only a wall or a tall object is in the way); a second attack within its own reach (js/moves.js moveReach); a
// card attack within the card's. On its attack's turn one keeps to its square (_cbTether) unless the attack carries it (a leap, a dash: its new square, _cbResquare). The Ultimate is fired from
// where it stands, and RUN's last hits are as before (§2.16).
function _cbTiles(u) { if (u && u._cbRootedR === _cb.round && _cb.phase === "on") return 0;   // (PLANTED FEET / SIGHTLINE, 2026-12-22: its next MOVE, the round after the card, is 0 hexes; the MOVE card shows 0)
    let n = _cbTiles0(u); if (n > 0 && u && u._cbOverUntil >= _cb.round && _cb.phase === "on") n += CARD_CHANCE.overclock.teamFast; if (typeof passivesTiles === "function") n = passivesTiles(u, n); if (typeof techSecondTiles === "function") n = techSecondTiles(u, n); if (typeof diceKitTiles === "function") n = diceKitTiles(u, n); if (n > 0 && u && u._cbStride > 0) n += u._cbStride; if (n > 0 && typeof gearStride === "function") n += gearStride(u); if (n > 1 && u && u.element !== "ground" && _cbResKey() === "loose_earth") n--; return n > 1 && _cb.phase === "on" && _cbStepOnly(u) ? 1 : n; }   // (TREMOR STEP: its next MOVE, whenever it is; LONG STRIDE, and RELAY's free step, a hex and no more, once it has its order: js/gearpieces.js; LOOSE EARTH: a hex less for both sides, never under 1, but a GROUND one's; OVERCLOCK: a hex more, this round and the next)   // (ROOTED, a PHASE FIELD, an ION ORB: js/techsecond.js)
function _cbStepOnly(u) { if (_cb.playing) return !!u && _cb.stepNow === u; return !!u && !!_cb.acted && _cb.acted.has(u) && typeof gearStep === "function" && gearStep(u) > 0 && !_cbSecondOk(u); }   // (it has its order, and a free step beside it: RELAY, js/gearpieces.js; played out, that step, a hex wherever it stands by then)
function _cbFormPace(fd) { return (fd && fd.pace > 0 ? fd.pace : 1) * (fd && fd.cardPace > 0 ? fd.cardPace : 1); }   // (a form's own pace; `cardPace`, in a card battle alone: the hexes it walks, its place in BY SPEED's order, its SPEED by name. EMBER HOOD's, the owner, 2026-12-25: "maybe nerf his speed too")
function _cbTiles0(u) {   // (its lasting pace: its base speed and its form's own, js/abilities.js tickSlowSpeed; slowed, the slow's share of it, §2.52; not a haste of the moment)
    const fd = u && u.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[u.evolved] : null, slow = u && u.slowed > 0 && u.slowFactor >= 0 && u.slowFactor < 1 ? u.slowFactor : 1;
    const fast = Math.max(u && u._voltUntil > _cbF() && u._voltMove > 1 ? u._voltMove : 1, typeof cardUltPace === "function" ? cardUltPace(u) : 1);   // (a pace lent for turns: DRIFT SLASH's, an ICE RINK under it, §2.64)
    const mine = !!u && typeof player !== "undefined" && u === player && typeof FP_PLAYER_SPEED === "number" ? FP_PLAYER_SPEED * (typeof classStat === "function" ? classStat("playerSpeed", 1) : 1) : 0;   // (the cube's own pace, js/facilityplay.js: it walks the squares as a follower does, by its pace, §2.69)
    const s = mine > 0 ? mine : u ? (u.baseMoveSpeed || u.moveSpeed || 0) * (u.paceMult > 0 ? u.paceMult : 1) * _cbFormPace(fd) * slow * fast : 0; if (!(s > 0)) return 0;
    if (mine > 0) return CARD_BATTLE.tiles[1][1];   // (SPEED: your cube is always NORMAL)
    const less = fd && fd.moveLess > 0 ? fd.moveLess : 0;   /* (FROST MAW walks a hex fewer, never under 1: the owner, 2026-12-19, "Walks 1 hex fewer"; yours and a robot's alike) */
    for (const [at, n] of (CARD_BATTLE.noPoints ? CARD_BATTLE.tilesNoPoints : CARD_BATTLE.tiles)) if (s >= at) return Math.max(1, n - less);   // (NO ACTION POINTS: a FAST one walks farther instead)
    return 1;
}
// SPEED'S ACTION POINTS (the owner, 2026-12-05: "high speed might have 2 action points and move 2 tiles, while low speed might have may only be able to move 1 tile"; "Everyone", "3 tiers",
// "Anything but a 2nd attack", "Always normal"): FAST (a lasting pace of CARD_BATTLE.speedFast or more: its base speed, its form's, a slow's share; not a haste lent for turns) has 2 action points a
// turn, NORMAL and SLOW 1. The second is never a second attack. Your cube is always NORMAL. The enemies (a robot's forms among them) take a FAST one's second point as a second go in the turn.
// `points`: for its action points this round (STUNNED LOSES THE WHOLE TURN, SLOWED ONE POINT: the owner, 2026-12-06, "Stunned yes slowed no"): a slow is spent as one point lost (_cbHeldSpend, the enemies'
// held go), so it does not also take a FAST one's second point away; its pace for the hexes (_cbTiles) and the tier shown are still slowed
function cardBattleFast(u, points) {
    if (!u || (typeof player !== "undefined" && u === player)) return false;
    const fd = u.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[u.evolved] : null, slow = !points && u.slowed > 0 && u.slowFactor >= 0 && u.slowFactor < 1 ? u.slowFactor : 1;
    return (u.baseMoveSpeed || u.moveSpeed || 0) * (u.paceMult > 0 ? u.paceMult : 1) * _cbFormPace(fd) * slow >= CARD_BATTLE.speedFast;
}
// ITS SPEED BY NAME (the owner, 2026-12-06: "Speed should be identified in the roster as normal, slow, or fast"): its lasting pace (its base and its form's, not a slow or a haste of the moment) on SPEED's lines (2026-12-05: FAST 2 points and 2 hexes, NORMAL 1 and 2, SLOW 1 and 1); a clone, never FAST (no second point); your cube, NORMAL
function cardBattleSpeedTier(u) {
    if (!u) return "";
    if (typeof player !== "undefined" && u === player) return "NORMAL";
    const fd = u.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[u.evolved] : null;
    const s = (u.baseMoveSpeed || u.moveSpeed || 0) * (u.paceMult > 0 ? u.paceMult : 1) * _cbFormPace(fd);
    return s >= CARD_BATTLE.speedFast ? "FAST" : s >= CARD_BATTLE.tiles[1][0] ? "NORMAL" : "SLOW";
}
// THE BATTLE LOG (the owner, 2026-12-06: "some sort of battle log [...] somewhere that is viewable"; of the drafts, "A · Right, under END TURN", then "that battle log is in the way of a lot of
// stuff, and it doesn't have a bottom [...] buttons on the bottom to hide it"; design/battle/battle-log-a2.png): under END TURN, the last CB_LOG.show things that happened, see-through, and a bar at its
// foot: HIDE folds it to a BATTLE LOG tab (kept, per browser), FULL LOG opens every line of the fight with CLOSE at its foot. A line: a round's start, a card played (yours as it plays out), a tactic card,
// a block, a move, a turn lost, a hit (the hits of one blow on one target are one line), DOWN. THE AGENT'S, PROVISIONAL: the lines' words, the 200 kept, the colours.
// Since build 2026-11-17ku (the owner, 2026-12-13: "the log should be hidden or down there as well"): no lines in sight; a BATTLE LOG button at the bottom right, over RUN and END TURN, opens the whole
// of it (FULL LOG, as before), CLOSE at its foot
const CB_LOG = { keep: 200, merge: 90, peek: 3 };   // (peek: THE GLASS LOOK's lines at the top left, _cbPeekDom)
_cb.log = []; let _cbLogFull = false;
function _cbLogName(u) { if (!u) return "IT"; if (typeof player !== "undefined" && u === player) return "YOU"; return typeof unitTypeLabel === "function" ? String(unitTypeLabel(u)) : "IT"; }
function _cbLogAdd(text, kind, m) { const L = _cb.log || (_cb.log = []); L.push(Object.assign({ text, kind: kind || "", round: _cb.round, at: _cbF() }, m || {})); if (L.length > CB_LOG.keep) L.splice(0, L.length - CB_LOG.keep); _cbRefresh(); const e = L[L.length - 1]; if (typeof fxLogNote === "function") fxLogNote(e); if (typeof _cbReadEvent === "function") _cbReadEvent(e); return e; }   // (fxLogNote: the glass look draws it as faces and symbols, js/effectmarks.js; its words stay these)
function cardBattleLog() { return (_cb.log || []).map(e => e.text + (e.fx ? " \u2014 " + e.fx : "")); }
// A STATUS PUT ON (the owner, 2026-12-06: "also what poison and status conditions happened"): each tick, every fighter's statuses against the last tick's; one that comes on is a line, whatever put
// it there (a card, a hit, an enemy's special, a tactic card): ANT WORKER · POISONED. THE AGENT'S, PROVISIONAL: the names (the battle's own words where it has them).
const CB_LOG_STATUS = [["burning", "BURNING"], ["bleeding", "BLEEDING"], ["poisoned", "POISONED"], ["toxicWeakened", "POISONED"], ["stunned", "STUNNED"], ["frozen", "FROZEN"], ["slowed", "SLOWED"], ["asleep", "ASLEEP"], ["soaked", "SOAKED"], ["glitched", "GLITCHED"], ["defenseShredded", "SHREDDED"], ["blinded", "BLINDED"], ["disoriented", "DISORIENTED"]];
const _cbLogSt = new Map();
function _cbLogStatus() {
    if (_cb.phase !== "on") { if (_cbLogSt.size) _cbLogSt.clear(); return; }
    const all = _cb.foes.concat(_cbSquad());
    for (const u of all) { if (!u) continue; const was = _cbLogSt.get(u) || "", on = [];
        if (!u.dead && u.health > 0) for (const [k, w] of CB_LOG_STATUS) if ((k === "frozen" ? !!u[k] : u[k] > 0) && on.indexOf(w) < 0 && !(k === "stunned" && typeof teamworkAway === "function" && teamworkAway(u))) on.push(w);
        const now = on.join(","); if (now === was) continue; _cbLogSt.set(u, now);
        const old = was ? was.split(",") : []; for (const w of on) if (old.indexOf(w) < 0) _cbLogAdd(_cbLogName(u) + " \u00b7 " + w, _cb.foes.indexOf(u) >= 0 ? "stfoe" : "stmine"); }
}
function cardBattleLogFull() { return _cbLogFull; }
function cardBattleLogShow(how) {   // "full" or "close"
    if (how === "full" || how === "close") _cbLogFull = how === "full";
    _cbRefresh(); return true;
}
// A HIT'S PART THAT MET A WEAKNESS OR A RESISTANCE (js/damage.js, where the word floats over the one hit; the owner, 2026-12-26: "Doesn't the Hydra stone resist [...] I don't see anything about
// that"): kept on the hit's line of the log, e.el { name, m } for its elemental part and e.phys { name, m } for its physical part (m: x1.75 weak, x0.7 resisted, x0.5 the least). Whichever is told
// first, the hit or its word, within a frame of each other
let _cbLogMultWait = null;
function _cbLogMultPut(e, m) { if (m.el && m.em !== 1) e.el = { name: m.el, m: m.em }; if (m.ptype && m.pm !== 1) e.phys = { name: m.ptype, m: m.pm }; }
function cardBattleLogMult(target, m) {
    if (!cardBattleActive() || !target || !m) return; const L = _cb.log || [], last = L[L.length - 1], f = _cbF();
    if (last && last.kind === "hit" && last.tgt === target && Math.abs(f - last.at) <= 1) { _cbLogMultPut(last, m); _cbLogMultWait = null; return; }
    _cbLogMultWait = { target, m, at: f };
}
function cardBattleLogHit(target, source, dmg) {   // (js/helpers.js applyDamage: every hit in a battle, on an enemy or on one of yours)
    if (!cardBattleActive() || !(dmg > 0) || !target || !source) return;
    const onFoe = _cb.foes.indexOf(target) >= 0; if (!onFoe && !_cbMine(target)) return;
    const src = hitSource(source), L = _cb.log || (_cb.log = []), last = L[L.length - 1];
    const e = last && last.kind === "hit" && last.src === src && last.tgt === target && _cbF() - last.at < CB_LOG.merge ? last : _cbLogAdd("", "hit", { src, tgt: target, dmg: 0, bad: !onFoe, how: typeof fxHitHow === "function" && fxOn() ? fxHitHow(src, target) : null });   // (how: harder or softer, js/effectmarks.js)
    e.dmg += dmg; e.at = _cbF(); e._readDirty = true; e.text = _cbLogName(src) + " → " + _cbLogName(target) + " −" + Math.max(1, Math.round(e.dmg)) + (target.health <= 0 ? " · DOWN" : ""); _cbRefresh();
    if (_cbLogMultWait) { if (_cbLogMultWait.target === target && Math.abs(_cbF() - _cbLogMultWait.at) <= 1) _cbLogMultPut(e, _cbLogMultWait.m); _cbLogMultWait = null; }
}
// a flask's blast (js/hazards.js _hzBlast) hurts with no one behind it, so the hook above passes it by: each one in the battle it hurts gets a line, "BLAST → ANT −20"
function cardBattleLogBlast(target, dmg) {
    if (!cardBattleActive() || !(dmg > 0) || !target) return;
    const onFoe = _cb.foes.indexOf(target) >= 0; if (!onFoe && !_cbMine(target)) return;
    _cbLogAdd("BLAST \u2192 " + _cbLogName(target) + " \u2212" + Math.max(1, Math.round(dmg)) + (target.health <= 0 ? " \u00b7 DOWN" : ""), "hit", { src: null, tgt: target, dmg, bad: !onFoe });
}
function _cbLogDom(E) {
    if (!E || !E.logFull) return; const L = _cb.log || [], full = _cbLogFull && cardBattleShown();
    if (E.logFull.classList.contains("on") !== full) E.logFull.classList.toggle("on", full);
    _cbPeekDom(E, L, full);
    const sig = L.length + "|" + (L.length ? L[L.length - 1].text : "") + "|" + full; if (E.logSig === sig) return; E.logSig = sig; if (!full) return;   // (filled only while it is open)
    const box = E.logScroll; box.textContent = "";
    if (typeof uniformOn === "function" && uniformOn()) { uniLogRender(box, L); box.scrollTop = 1e9; return; }   // (THE UNIFORM BATTLE SCREEN: the log easier to read, js/battleui.js)
    for (const e of L) { const r = typeof fxLogRow === "function" ? fxLogRow(e, true) : null; if (r) { box.appendChild(r); continue; } const d = document.createElement("div"); d.className = "cb-ll " + (e.kind === "hit" ? (e.bad ? "bad" : "hit") : e.kind); d.textContent = e.text; if (e.fx) { const x = document.createElement("span"); x.className = "cb-lfx"; x.textContent = " \u2014 " + e.fx; d.appendChild(x); } box.appendChild(d); }
    if (!L.length) { const d = document.createElement("div"); d.className = "cb-ll none"; d.textContent = "NOTHING YET"; box.appendChild(d); }
    box.scrollTop = 1e9;
}
// THE TURN'S TAG in the glass look (docs/UI-STYLE.md "The glass look"): the same words as ever (its textContent unchanged), its first part big and the rest under it (game.html .cb-tt,
// .cb-tr); YOUR TURN's with the round before the rest, shown by the page and not in its words (.cb-tr::before). Without the glass look, the words as they were
function _cbTurnSet(el, txt, T) {
    const i = txt.indexOf(" \u00b7 ");
    el.textContent = txt; if (!(typeof glassOn === "function" && glassOn()) || i < 0 || typeof document === "undefined" || !el.firstChild || !el.appendChild) return;   // (no page: the words alone)
    el.textContent = ""; const b = document.createElement("b"), s = document.createElement("i"), r = document.createElement("span");
    b.className = "cb-tt"; b.textContent = txt.slice(0, i); s.className = "cb-ts"; s.textContent = " \u00b7 "; r.className = "cb-tr"; r.textContent = txt.slice(i + 3);
    if (T && T.who === "you" && b.textContent === "YOUR TURN" && _cb.round > 0) r.setAttribute("data-r", "ROUND " + _cb.round + " \u00b7 ");
    el.appendChild(b); el.appendChild(s); el.appendChild(r);
}
// THE TURN'S BAND (the glass look; the owner, 2026-12-20: "Big moment, then away, It should also have a sleek design"; the draft "Keep it"): when the turn turns to yours with your planning
// ahead, a glass band with YOUR TURN and the round springs across the middle, holds a moment and shrinks up into the tag (game.html .cb-sweep, about 1.25 s). Only your turn's (the agent's,
// provisional)
function _cbSweep(E, T) {
    const el = E.sweep; if (!el) return; const yours = !T || T.who !== "you" || !planOn() || _cb.playing ? false : typeof cardSetupYours === "function" && cardSetupYours() ? "setup" : true, was = E.sweepWho; E.sweepWho = yours;   // (sweepWho: your planning was up last time)
    if (!yours || was === yours || !(typeof glassOn === "function" && glassOn()) || !el.classList) return;
    const r = el.querySelector ? el.querySelector("i") : null; if (r) r.textContent = (_cb.round > 0 ? "ROUND " + _cb.round : "") + (typeof cardSetupYours === "function" && cardSetupYours() ? " \u00b7 BEFORE YOUR TURN" : "");   /* (SETUP is not your turn: said under its name, js/setupphase.js) */ { const h = el.querySelector ? el.querySelector("b") : null, w = typeof cardSetupYours === "function" && cardSetupYours() ? "SETUP" : "YOUR TURN"; if (h && h.textContent !== w) h.textContent = w; }
    el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    if (typeof setTimeout === "function") { if (el._t) clearTimeout(el._t); el._t = setTimeout(() => { el._t = 0; el.classList.remove("go"); }, 1400); }
}
// THE LOG'S PEEK (the glass look, docs/UI-STYLE.md "The glass look"; the owner, 2026-12-20, of the log: "Last few lines"; its place "Log top left"): at the top left under the camera's
// buttons, LOG and its last CB_LOG.peek lines, the older ones fading (game.html .cb-peek); away while the whole log is open, and without the glass look (?glass=off)
function _cbPeekDom(E, L, full) {
    const uni = typeof uniformOn === "function" && uniformOn();   // (THE UNIFORM BATTLE SCREEN, step 3: one BATTLE LOG block, there from the start, its latest line; a tap pops the rest out, js/battleui.js)
    const P = E.peek; if (!P) return; const on = typeof glassOn === "function" && glassOn() && (!full || uni) && (L.length > 0 || uni), last = on ? L.slice(-CB_LOG.peek) : [];   // (uni: its block stays as the whole log's headliner, js/battleui.js)
    const sig = on ? (uni ? "uni\n" : "") + last.map(e => e.kind + ":" + (e.bad ? 1 : 0) + ":" + e.text).join("\n") : ""; if (E.peekSig === sig) return; E.peekSig = sig; P.textContent = ""; if (!on) return;
    const k = document.createElement("i"); k.className = "cb-peekh"; k.textContent = uni ? "BATTLE LOG" : "LOG"; P.appendChild(k);
    if (uni) { const h = uniLogHead(L), d = document.createElement("div"); d.className = "cb-ll " + (h.mine === null ? "none" : h.mine ? "you" : "foe"); d.textContent = h.text; P.appendChild(d); return; }   // (its one line: the last ACTION, not the game's notes; the owner, 2026-12-26: "Keep notes out of the BATTLE LOG line")
    for (const e of last) { const r = typeof fxLogRow === "function" ? fxLogRow(e) : null; if (r) { P.appendChild(r); continue; } const d = document.createElement("div"); d.className = "cb-ll " + (e.kind === "hit" ? (e.bad ? "bad" : "hit") : e.kind); d.textContent = uni ? uniLogLine(e) : e.text; P.appendChild(d); }
}

// ── READABLE PLAY-OUT (owner, 2026-12-22: play-out "very fast and unreadable"; research
// ~/workspace/your_files/conduit-battle-animation-research-2026-12-22.md: Atlas Reactor phases,
// Pokemon captions, Hearthstone card dwell/history, XCOM status flags, kill beat, tempo controls).
// Presentation only: log entries during play-out become a one-at-a-time caption queue; the next
// speed slot waits for the current caption (tap advances). Glass panes reuse game.html --gl-* vars.
// Layout (owner, 2026-12-22, build ne): caption/recap/log dock to the right side rail in game.html
// (under the camera bar, above BATTLE LOG/RUN/END TURN) so the battlefield stays visible/uncluttered.
// Face-down reveal (owner, 2026-12-22, build ni): "whenever the battle combat initiates cards show
// up face down and show up from the players icon" — every tactic card committed for the round
// (yours: placed cards, chance orders, TEAM/pace, instant tactic log lines; a robot's: its planned
// ACTION/MODIFY/TEAM cards via circuitCardsCommitted) appears at _cbSpeedStart as a small glass
// card-back token fanning from its unit's icon, identity nowhere in the DOM, and flips only when
// its caption becomes current, landing readable in the side-rail dwell tray (MODIFY stacked).
// Attack cards (basic/Secondary/Ultimate orders) are not tokened. Unrevealed tokens clear at recap.
// Future AI: dwell frames in CB_READ.dwell; _cbReadPhase at _cbSpeedStart/_cbSpeedEnd; recap reads
// _cbRead.roundEvents; skip never skips recap. No rules/numbers changed.
const CB_READ = { dwell: { phase: 40, card: 64, kill: 88, status: 52, hit: 34, minor: 22 }, phases: { CARDS: "#7fe8ff", "BLOCK / TEAM": "#5cf2a6", ATTACKS: "#ff9a52", UPKEEP: "#c99cff" } };
const _cbRead = { q: [], cur: null, until: 0, speed: 1, skip: false, phase: "", cards: [], roundEvents: [], recap: null, holdNext: false, pendingFinish: false, face: [], unrevealed: 0 };

function _cbReadType(id) { try { return typeof tacticType === "function" ? tacticType(id) || "" : ""; } catch (e) { return ""; } }
function _cbReadFaceAdd(u, side, id) { const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null; if (!u || !C) return null;
    const t = { u, side, id, name: C.name, ctype: _cbReadType(id), sub: C.fx || "", revealed: false, el: null, fan: _cbRead.face.filter(q => q.u === u).length };
    _cbRead.face.push(t); return t; }
function _cbReadFaceCollect() {   // at combat initiation, before placed cards are cleared: who committed how many, never what (DOM carries no identity)
    _cbRead.face = []; _cbRead.unrevealed = 0; _cbRead.planning = []; const counted = {};
    for (const r of (_cb.tcPlaced || [])) if (r && !r.used && _cbReadFaceAdd(r.f, "you", r.id)) counted[CARD_CHANCE[r.id].name] = (counted[CARD_CHANCE[r.id].name] || 0) + 1;
    for (const o of (_cb.orders || [])) if (o && o.kind === "chance" && _cbReadFaceAdd(o.f, "you", o.id)) counted[CARD_CHANCE[o.id].name] = (counted[CARD_CHANCE[o.id].name] || 0) + 1;
    if ((_cb.pace || []).length && typeof player !== "undefined" && _cbReadFaceAdd(player, "you", "pace_trade")) counted[CARD_CHANCE.pace_trade.name] = (counted[CARD_CHANCE.pace_trade.name] || 0) + 1;
    for (const e of (_cb.log || [])) { if (!e || e.round !== _cb.round || e.kind !== "tactic") continue;   // TEAM/instant tactic cards already played in planning: token at the cube, reveal in the rail
        const nm = String(e.text || "").split(" · ")[1] || ""; _cbRead.planning.push({ name: nm, text: e.text, fx: e.fx || "" });
        if (counted[nm] > 0) { counted[nm]--; continue; }
        let id = null; for (const k in (typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE : {})) if (CARD_CHANCE[k].name === nm) { id = k; break; }
        if (id && typeof player !== "undefined") _cbReadFaceAdd(player, "you", id); }
    if (typeof circuitCardsCommitted === "function") for (const c of circuitCardsCommitted()) _cbReadFaceAdd(c.u, "foe", c.id);
    _cbReadFaceDom(); }
function _cbReadFaceDom() { const E = _cbEls; if (!E || !E.face || typeof document === "undefined" || !document.createElement) return;
    for (const t of _cbRead.face) { if (t.el || t.revealed) continue; const d = document.createElement("i");
        d.className = "cb-facecard " + t.side; if (d.setAttribute) d.setAttribute("aria-hidden", "true"); if (d.style && d.style.setProperty) d.style.setProperty("--fan", t.fan); E.face.appendChild(d); t.el = d; }
    _cbReadFaceFollow(); }
function _cbReadFaceFollow() { for (const t of _cbRead.face) { if (!t.el || t.revealed || !t.el.style) continue;
        const at = typeof _cbPopAt === "function" ? _cbPopAt(t.u) : null; if (!at) continue;
        const n = _cbRead.face.filter(q => q.u === t.u && !q.revealed).length, dx = (t.fan - (n - 1) / 2) * 17;
        t.el.style.left = Math.round(at[0] + dx) + "px"; t.el.style.top = Math.round(at[1] - 4 - t.fan * 2) + "px"; } }
function _cbReadFaceClear() { for (const t of _cbRead.face) if (t.el && t.el.parentNode) t.el.parentNode.removeChild(t.el); _cbRead.face = []; }
function _cbReadFacePlanning() {   // TEAM/instant/guard cards resolved in planning: their flip is the CARDS-phase caption
    for (const e of (_cbRead.planning || [])) { const t = _cbRead.face.find(q => !q.revealed && !q.queued && q.side === "you" && q.name === e.name); if (!t) continue; t.queued = true;
        _cbReadPush({ kind: "card", text: e.text, sub: e.fx || t.sub, side: "you", raw: e.text, tray: [{ card: t.name, ctype: t.ctype, sub: e.fx || t.sub, side: "you" }] }); }
    _cbRead.planning = []; }
function _cbReadReveal(ev) { if (!ev || ev._revealed) return; ev._revealed = true;
    for (const c of (ev.tray || [])) { const t = _cbRead.face.find(q => !q.revealed && q.name === c.card && q.side === c.side);   // same side only: your HEAVY BLOW never flips the robot's token
        if (t) { t.revealed = true; if (t.el) { t.el.classList.add("flip"); const el = t.el; t.el = null;
            if (typeof setTimeout === "function") setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 520); else if (el.parentNode) el.parentNode.removeChild(el); } }
        _cbRead.cards.push({ card: c.card, ctype: c.ctype, sub: c.sub || "", fresh: true }); if (_cbRead.cards.length > 6) _cbRead.cards.shift(); } }
function _cbReadSentence(e) {
    let t = String(e.text || "").trim(); if (!t) return "";
    if (e.kind === "hit") { const m = t.match(/^(.*?) → (.*?) −(\d+)( · DOWN)?$/); if (m) return m[4] ? m[1] + " knocks out " + m[2] + "!" : m[1] + " hits " + m[2] + " for " + m[3] + "."; }
    if (/· DOWN$/.test(t)) return t.replace(" · DOWN", " is knocked out!");
    if (e.kind === "stmine" || e.kind === "stfoe") { const p = t.split(" · "); return p[0] + " is " + p.slice(1).join(" · ") + "."; }
    if (/· BLOCKS$/.test(t)) return t.replace(" · BLOCKS", " blocks — half damage until its next turn.");
    if (/MISSES/.test(t)) return t.replace(" · MISSES", " misses") + ".";
    return t.replace(/ · /g, " — ") + (/[.!]$/.test(t) ? "" : ".");
}
function _cbReadKind(e) {
    const t = String(e.text || "");
    if (/· DOWN|KNOCK/.test(t)) return "kill";
    if (e.kind === "tactic" || (e.mods && e.mods.length)) return "card";
    if (e.kind === "stmine" || e.kind === "stfoe") return "status";
    if (e.kind === "hit") return "hit";
    return "minor";
}
function _cbReadPush(ev) {
    if (_cbRead.skip && ev.kind !== "phase") { _cbRead.roundEvents.push(ev); return; }
    const last = _cbRead.q[_cbRead.q.length - 1];
    if (last && ev.kind === "minor" && last.kind === "minor" && last.text === ev.text) { last.n = (last.n || 1) + 1; return; }   // batch trivial repeats
    _cbRead.q.push(ev); _cbRead.roundEvents.push(ev); _cbReadTick();
}
function _cbReadEvent(e) {
    if (!_cb.playing || !e || e.kind === "round" || !e.text) return;
    if (e._readSeen && !e._readDirty) return; e._readSeen = true; e._readDirty = false;
    let kind = _cbReadKind(e); const side = e.kind === "foe" || e.kind === "stfoe" || (e.kind === "hit" && e.bad) ? "foe" : "you";
    const tok = _cbRead.face.find(q => !q.revealed && q.side === side && String(e.text).indexOf(q.name) >= 0);
    if (tok && kind !== "kill") kind = "card";   // a robot's card line (kind "foe") reveals like yours
    const ev = { kind, text: _cbReadSentence(e), sub: e.fx || "", side, raw: e.text, tray: [] };
    if (e.mods && e.mods.length) for (const mn of e.mods) ev.tray.push({ card: mn, ctype: "modify", sub: e.fx || "", side });
    else if (kind === "card") { const nm = tok ? tok.name : String(e.text).split(" · ").slice(1).join(" · ") || e.text;
        let type = tok ? tok.ctype : ""; if (!tok) try { for (const id in (typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE : {})) if (CARD_CHANCE[id].name === nm) { type = _cbReadType(id); break; } } catch (err) {}
        ev.card = nm; ev.ctype = type; ev.tray.push({ card: nm, ctype: type, sub: e.fx || (tok ? tok.sub : ""), side }); }   // tray waits for the caption: no identity leak while queued
    _cbReadPush(ev);
}
function _cbReadPhase(name) {
    _cbRead.phase = name;
    _cbReadPush({ kind: "phase", text: name, sub: name === "CARDS" ? "Face-down cards flip as they resolve." : name === "BLOCK / TEAM" ? "Blocks and team cards go up." : name === "ATTACKS" ? "Attacks resolve in speed order." : "Statuses tick and the round settles.", side: "you", raw: name });
}
function _cbReadReset() { _cbReadFaceClear(); _cbRead.q = []; _cbRead.cur = null; _cbRead.until = 0; _cbRead.skip = false; _cbRead.phase = ""; _cbRead.cards = []; _cbRead.roundEvents = []; _cbRead.holdNext = false; _cbRead.pendingFinish = false; _cbRead.unrevealed = 0; }
function _cbReadReal() { const E = _cbEls; return !!(E && E.readPhase && E.readPhase.style && E.readPhase.style.setProperty) && !(typeof _simGhost !== "undefined" && _simGhost); }   // (a test stub page has no setProperty: captions record, never gate)
function _cbReadHold() { return !!(_cbReadReal() && (_cb.playing || _cbRead.pendingFinish) && !_cbRead.skip && _cbRead.cur && _cbF() < _cbRead.until); }
function _cbReadWaits() { return !!(_cbRead.pendingFinish || (_cb.playing && _cbRead.holdNext)); }   // (the round held for its captions: _cbSpeedNext's next slot, or _cbSpeedFinish; both set only where captions gate, _cbReadReal)
// THE CAPTIONS OUTLIVE THEIR BATTLE (the novice's play test, 2027-01-02, F71: three battles running opened with no cards, no round and every mark there is on everybody): the last enemy down, the captions still
// to be read went on, and the last of them brought "the next slot": a turn of yours, of a battle that was over. The next battle found it on, so its round 1 never began; in round 0 each mark kept by its round read
// as this round's. The battle over, they bring nothing (and a battle begins with no turn, _cbBegin)
function _cbReadOver() { if (!cardBattleActive()) { _cbRead.holdNext = false; _cbRead.pendingFinish = false; } }
function _cbReadTick() {
    const f0 = _cbF();
    if (_cbRead.cur && f0 >= _cbRead.until) _cbRead.cur = null;
    if (!_cbRead.cur && _cbRead.q.length) { _cbRead.cur = _cbRead.q.shift(); _cbReadReveal(_cbRead.cur); _cbRead.until = f0 + Math.max(8, Math.round((CB_READ.dwell[_cbRead.cur.kind] || 30) / _cbRead.speed)); }
    _cbReadDom(); _cbReadOver();
    if (_cbRead.pendingFinish && !_cbRead.cur && !_cbRead.q.length) { _cbRead.pendingFinish = false; if (typeof _cbSpeedFinish === "function") _cbSpeedFinish(); return; }
    if (_cbRead.holdNext && !_cbReadHold() && !_cbRead.q.length && _cb.playing) { _cbRead.holdNext = false; if (typeof _cbSpeedNext === "function") _cbSpeedNext(); }
}
function _cbReadAdvance() { _cbRead.until = 0; _cbReadTick(); }
function _cbReadSkip() { _cbReadFaceClear(); _cbRead.skip = true; _cbRead.q = []; _cbRead.cur = null; _cbRead.until = 0; _cbReadDom(); _cbReadOver(); if (_cbRead.pendingFinish) { _cbRead.pendingFinish = false; if (typeof _cbSpeedFinish === "function") _cbSpeedFinish(); return; } if (_cbRead.holdNext) { _cbRead.holdNext = false; if (_cb.playing && typeof _cbSpeedNext === "function") _cbSpeedNext(); } }
function _cbReadSpeed() { _cbRead.speed = _cbRead.speed === 1 ? 2 : _cbRead.speed === 2 ? 0.5 : 1; _cbReadDom(); return _cbRead.speed; }
function _cbReadMarks() {
    const out = [];
    if (_cb.res) out.push({ text: "RESONANCE · " + _cb.res.C.name + " — all battle, both sides", cls: "res" });
    if (typeof cardHaze === "function" && cardHaze()) out.push({ text: "SMOKE BOMB · " + cardHazeSay(), cls: "res" });
    for (const u of _cbFighters()) { if (!u || u.dead || !(u.health > 0)) continue; const bits = [];
        for (const [k, w] of CB_LOG_STATUS) if ((k === "frozen" ? !!u[k] : u[k] > 0) && bits.indexOf(w) < 0 && !(k === "stunned" && typeof teamworkAway === "function" && teamworkAway(u))) bits.push(w + (typeof u[k] === "number" && u[k] > 90 ? " " + Math.ceil(u[k] / 120) + "R" : ""));
        if (u._cbBlock) bits.push("BLOCKING");
        if (bits.length) out.push({ text: _cbLogName(u) + " · " + bits.join(" · "), cls: _cb.foes.indexOf(u) >= 0 ? "foe" : "you" }); }
    return out;
}
function _cbReadRecap() {
    const evs = _cbRead.roundEvents.filter(e => e.kind !== "phase");
    if (!evs.length) return;
    const kills = evs.filter(e => e.kind === "kill"), cards = evs.filter(e => e.kind === "card");
    _cbRead.unrevealed = _cbRead.face.filter(t => !t.revealed).length; _cbReadFaceClear();
    if (typeof uniformOn === "function" && uniformOn()) { _cbReadDom(); return; }   // (THE UNIFORM SCREEN, the owner, 2026-12-26: "RECAP: into BATTLE LOG": nothing opens by itself after a round, it covered the enemy's side and END TURN; what happened is in BATTLE LOG)
    _cbRead.recap = { round: _cb.round, evs, kills, cards, marks: _cbReadMarks(), unrevealed: _cbRead.unrevealed };
    _cbReadDom();
}
function _cbReadDom() {
    const E = _cbEls; if (!E || !E.read || typeof document === "undefined") return;
    const cur = _cbRead.cur, on = !!((_cb.playing || _cbRead.pendingFinish) && (cur || _cbRead.q.length));
    E.read.classList.toggle("on", on);
    if (on && cur) {
        E.readPhase.textContent = cur.kind === "phase" ? cur.text : (_cbRead.phase || "PLAY-OUT");
        if (E.readPhase.style && E.readPhase.style.setProperty) E.readPhase.style.setProperty("--pc", CB_READ.phases[E.readPhase.textContent] || "#7fe8ff");
        E.readCap.textContent = (cur.kind === "kill" ? "KO · " : "") + cur.text + (cur.n > 1 ? " ×" + cur.n : "");
        E.readSub.textContent = cur.sub || "";
        E.read.className = "cb-read on " + cur.kind + " " + (cur.side || "you");
        E.readCards.textContent = "";
        for (const c of _cbRead.cards) { const d = document.createElement("div"); d.className = "cb-readcard" + (c.ctype === "modify" ? " modify" : "") + (c.fresh ? " reveal" : ""); d.innerHTML = "<b></b><span></span>"; if (d.querySelector && d.querySelector("b")) d.querySelector("b").textContent = (c.ctype ? c.ctype.toUpperCase() + " · " : "") + c.card; if (d.querySelector && d.querySelector("span")) d.querySelector("span").textContent = c.sub || ""; E.readCards.appendChild(d); }
        E.readMarks.textContent = "";
        for (const m of _cbReadMarks()) { const d = document.createElement("i"); d.className = m.cls; d.textContent = m.text; E.readMarks.appendChild(d); }
        if (E.readSpeed) E.readSpeed.textContent = _cbRead.speed + "×";
    }
    if (E.recap) { const R = _cbRead.recap; E.recap.classList.toggle("on", !!R);
        if (R && E.recapSig !== R.round + ":" + R.evs.length) { E.recapSig = R.round + ":" + R.evs.length;
            E.recapBody.textContent = "";
            const head = document.createElement("div"); head.className = "cb-recaphead"; head.textContent = "ROUND " + R.round + " RECAP" + (R.kills.length ? " · " + R.kills.length + " KO" : "") + (R.cards.length ? " · " + R.cards.length + " CARD" + (R.cards.length > 1 ? "S" : "") : "") + (R.unrevealed ? " · " + R.unrevealed + " UNREVEALED" : ""); E.recapBody.appendChild(head);
            for (const e of R.evs) { const d = document.createElement("div"); d.className = "cb-recapev " + e.kind + " " + (e.side || "you"); d.textContent = (e.kind === "kill" ? "KO · " : "") + e.text + (e.sub ? " — " + e.sub : ""); E.recapBody.appendChild(d); }
            for (const m of R.marks) { const d = document.createElement("div"); d.className = "cb-recapev mark " + m.cls; d.textContent = m.text; E.recapBody.appendChild(d); }
        } }
}
function cardBattleReadState() { return { phase: _cbRead.phase, cur: _cbRead.cur ? _cbRead.cur.text : null, queued: _cbRead.q.length, speed: _cbRead.speed, skip: _cbRead.skip, recap: !!_cbRead.recap, cards: _cbRead.cards.map(c => c.card), facedown: _cbRead.face.filter(t => !t.revealed).length, unrevealed: _cbRead.unrevealed }; }

// A TACTIC CARD'S SYMBOL (the owner, 2026-12-06: "when the tactic is used or executed on the battlefield, you can just have the icon or the symbol for it show up and the name of the card"; "also
// have it like shake or rumble. And the text for it looks whack. It looks too formal"; design/battle/tactic-symbol-draft.png): its symbol on its six-sided plate, shaking, and its name in loose
// tilted letters, pop up over the one that used it and float away in under a second (game.html .cb-tpop). Yours in the card's colour; an enemy's in red (`foe`: ready for when enemies play tactic
// cards, FACILITY-CIRCUIT.md §4, not built). The time, the size, the shake are THE AGENT'S, PROVISIONAL.
// where a symbol stands over `u`, in the page's pixels: where the 3D view draws it (as the battle's words, cardBattleNumbers), else the 2D game's; it follows `u` as the battle's camera moves (_cbDom)
const _cbPops = [];
function _cbPopAt(u) {
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null;
    const p = V ? V.screenNow(u.x, u.y, cardBattleLift(u.x, u.y) + (typeof V.top === "function" ? V.top(u) : 22)) : typeof floatingTextScreen === "function" ? floatingTextScreen({ world: true, x: u.x, y: u.y }) : null;
    if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null;
    const cv = typeof canvas !== "undefined" && canvas && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, kx = cv && canvas.width ? cv.width / canvas.width : 1, ky = cv && canvas.height ? cv.height / canvas.height : 1;
    return [Math.round((cv ? cv.left : 0) + p[0] * kx), Math.round((cv ? cv.top : 0) + p[1] * ky)];
}
function _cbPopsFollow() { for (const q of _cbPops) { const at = q.u && !q.u.dead ? _cbPopAt(q.u) : null; if (at && q.d.style) { const l = at[0] + "px", t = at[1] + "px"; if (q.d.style.left !== l) q.d.style.left = l; if (q.d.style.top !== t) q.d.style.top = t; } } }
function cardBattleTacticPop(u, id, foe) {
    const E = _cbEls; if (!E || !E.scr || !u || typeof document === "undefined" || !document.createElement) return false;
    const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null, d0 = !C && typeof tacticDef === "function" ? tacticDef(id) : null, name = C ? C.name : d0 ? d0.name : String(id || "").toUpperCase();
    const col = foe ? "#ff4a5a" : (typeof CARD_ICON_COL !== "undefined" && CARD_ICON_COL[id]) || (C && C.el && typeof energyColor === "function" ? energyColor(C.el) : "") || "#ffb347";
    const at = _cbPopAt(u); if (!at) return false;
    const icon = typeof cardIconHas === "function" && cardIconHas(id) ? CARD_ICONS[id] : "";
    const d = document.createElement("div"); d.className = "cb-tpop" + (foe ? " foe" : ""); d.setAttribute("aria-hidden", "true");
    d.setAttribute("style", "--c:" + col + ";left:" + at[0] + "px;top:" + at[1] + "px");
    d.innerHTML = '<i><svg viewBox="0 0 512 512"><polygon points="128,22 384,22 502,256 384,490 128,490 10,256" fill="rgba(7,11,22,0.62)" stroke="currentColor" stroke-width="24"/><g fill="currentColor" transform="translate(116 116) scale(0.547)">' + icon + '</g></svg></i><b></b>';
    const nm = d.querySelector ? d.querySelector("b") : null; if (nm) nm.textContent = name; E.scr.appendChild(d); _cbPops.push({ d, u }); setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); const i = _cbPops.findIndex(q => q.d === d); if (i >= 0) _cbPops.splice(i, 1); }, 1200);
    _cb.tpops = (_cb.tpops || 0) + 1; return true;
}
function _cbIsAttack(kind) { return kind !== "walk" && kind !== "block" && kind !== "chance" && kind !== "move"; }
// THE PLANNED SQUARE (the owner, 2026-12-05: "if you move one of your creatures out of the way or to another tile, you can then move a creature or open the area for the next creature within the
// same turn"): while you plan your turn, one of yours with a MOVE ordered stands, for the plan, where its last MOVE takes it. Its old hex is free for the next order (a MOVE onto it, an attack's
// reach from it) and the new one taken; its own next order (a second action point) starts there. Played out, the orders go in the order given, so the hex is left before it is walked onto.
function _cbPlanSq(a) { if (!_cb.orders || !_cb.orders.length || _cb.playing || !planOn()) return null; let t = null; for (const o of _cb.orders) if (o.f === a && o.kind === "walk" && o.target) t = o.target; return t ? [t.x, t.y] : null; }
function _cbSq(a) { const p = _cbPlanSq(a); if (p) return p; const s = _cb.slots.get(a); return s ? [s.x, s.y] : [a.x, a.y]; }
// THE MOVE PREVIEW (the owner, 2026-12-23: "whenever you declare a movement on your creature it has like a little movement arrow of the path that the creature will take and it has a dotted lined silhouette of the creature 3D of course in the area where the creature will be at. And this also allows another creature follower to move to that spot in that same turn" — that spot: the hex it LEAVES, THE PLANNED SQUARE above; then, the same day, "I'm really not a fan of the dotted lines. I'd rather like a 3D sort of like big style square type of bond [band]", "holographic or translucent", "Looks backwards", and of the blocky band "the arrows look too blocky now... I just want it to look clean... things are overlapping"): while you plan (never in the play-out, never an enemy's: their plan is secret), each MOVE ordered lays one clean tapered ribbon of translucent hologram glass along its path (direction streaks inlaid in its surface, arrowhead its flared tapered end, nothing stacked on it) to a solid translucent glass ghost of the creature on its destination hex (view3d/gameview.js moveGhosts draws both in 3D; _cbMovePreviewDraw/_cbMoveGhostFallbackDraw below are the same shapes in 2D where the view has no band/body). No dotted lines anywhere in the preview. The hex it leaves is ringed faint: free for the next follower's MOVE, chain moves included. Taking a MOVE back takes its preview (and, _cbClashBack, any MOVE onto its hex) with it. A MOVE card dragged over a legal hex previews the same way before it is dropped.
function _cbMoveCol(f) { const el = f && f.element && f.element !== "none" && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === f.element) : null; return el && !el.none && el.color ? el.color : "#19e6c1"; }
function cardBattleMovePreviews() {
    if (!planOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you") return [];
    const out = [];
    for (const o of _cb.orders || []) { if (o.kind !== "walk" || !o.target || !o.walkPath || !o.walkPath.length) continue;
        out.push({ u: o.f, from: o.walkFrom || _cbSq(o.f), path: o.walkPath, to: [o.target.x, o.target.y], col: _cbMoveCol(o.f), drag: false }); }
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null;
    if (D && D.kind === "walk" && D.f && D.aim && D.aim.tile && _cb.lay) { const path = _cbStepPath(D.f, D.aim.x, D.aim.y);
        if (path && path.length) out.push({ u: D.f, from: _cbSq(D.f), path, to: [D.aim.x, D.aim.y], col: _cbMoveCol(D.f), drag: true }); }
    return out;
}
function _cbMovePreviewDraw(V) {   // the clean ribbon in 2D (the 3D view draws its own single ribbon in the scene and says so, V.moveBand: view3d/gameview.js): one tapered translucent strip with mitered joins, its arrowhead the flared tapered end, direction streaks clipped inside its surface — nothing stacked on it — on the floor under the bodies (cardBattleFloorDraw)
    if (V && V.moveBand) return;
    const P = cardBattleMovePreviews(); if (!P.length || typeof ctx === "undefined") return;
    const t = _cbF(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const pt = q => V.screenNow(q[0], q[1], cardBattleLift(q[0], q[1]));
    const hexRing = (q, col, alpha, w) => { const C = cardHexCorners(q[0], q[1], 0.04).map(c => pt(c)); if (!C.every(c => c && Number.isFinite(c[0]) && Number.isFinite(c[1]))) return;
        ctx.beginPath(); ctx.moveTo(C[0][0], C[0][1]); for (let i = 1; i < 6; i++) ctx.lineTo(C[i][0], C[i][1]); ctx.closePath();
        ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
    for (const m of P) {
        const pts = [m.from].concat(m.path).map(pt); if (!pts.every(c => c && Number.isFinite(c[0]) && Number.isFinite(c[1]))) continue;
        hexRing(m.from, m.col, 0.28, 3);   // the hex it leaves: free for the next follower
        hexRing(m.to, m.col, 0.65, 4);
        const lens = []; let total = 0; for (let i = 0; i + 1 < pts.length; i++) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); lens.push(L); total += L; }
        if (total < 8) continue;
        const at = s => { let k = 0; while (k < lens.length - 1 && s > lens[k]) { s -= lens[k]; k++; }
            const A = pts[k], B = pts[k + 1], L = lens[k] || 1, u = Math.min(1, Math.max(0, s / L));
            return { x: A[0] + (B[0] - A[0]) * u, y: A[1] + (B[1] - A[1]) * u, dx: (B[0] - A[0]) / L, dy: (B[1] - A[1]) / L, k }; };
        const arrow = Math.min(34, total * 0.42), st = [];   // stations: [distance, half-width, path point or -1]
        let cum = 0; for (let i = 0; i < pts.length; i++) { if (cum < total - arrow) st.push([cum, cum < 26 ? 3 + 5 * (cum / 26) : 8, i]); cum += lens[i] || 0; }
        st.push([Math.max(0, total - arrow), 8, -1]); st.push([total - arrow * 0.55, 15, -1]); st.push([total + 6, 0.4, -1]);   // flare, then taper to the tip on the destination
        const edge = side => st.map(([s, half, pi]) => { const a = at(Math.min(s, total)); let nx = -a.dy, ny = a.dx;
            if (pi > 0 && pi < lens.length) { const A = pts[pi - 1], B = pts[pi], C = pts[pi + 1];
                const d0 = [B[0] - A[0], B[1] - A[1]], d1 = [C[0] - B[0], C[1] - B[1]], l0 = Math.hypot(d0[0], d0[1]) || 1, l1 = Math.hypot(d1[0], d1[1]) || 1;
                let mx = -d0[1] / l0 - d1[1] / l1, my = d0[0] / l0 + d1[0] / l1; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
                const grow = Math.min(1.35, 1 / Math.max(0.55, mx * nx + my * ny)); nx = mx * grow; ny = my * grow; }
            const ext = s > total ? s - total : 0;
            return [a.x + a.dx * ext + side * nx * half, a.y + a.dy * ext + side * ny * half]; });
        const L = edge(1), R = edge(-1).reverse();
        const shape = () => { ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
            for (const q of R) ctx.lineTo(q[0], q[1]); ctx.closePath(); };
        ctx.globalAlpha = 0.3; ctx.fillStyle = m.col; shape(); ctx.fill();   // one translucent strip: the floor shows through it
        ctx.save(); shape(); ctx.clip();   // the direction streaks live inside the surface, clipped by it, flowing origin -> destination
        ctx.globalAlpha = 0.55; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
        for (let i = 0; i < 3; i++) { const s = 12 + ((t * 1.1 + i * total / 3) % Math.max(24, total - 24)), a = at(s);
            ctx.beginPath(); ctx.moveTo(a.x - a.dx * 7 - a.dy * -8, a.y - a.dy * 7 + a.dx * -8); ctx.lineTo(a.x + a.dx * 7, a.y + a.dy * 7);
            ctx.lineTo(a.x - a.dx * 7 - a.dy * 8, a.y - a.dy * 7 + a.dx * 8); ctx.stroke(); }   // the streak's point leads (+dx), arms trail, inside the ribbon
        ctx.restore();
        ctx.globalAlpha = 0.6; ctx.strokeStyle = m.col; ctx.lineWidth = 2; shape(); ctx.stroke();
    }
    ctx.restore();
}
function _cbMoveGhostFallbackDraw(V) {   // no 3D body to clone (or no 3D view): a solid translucent glass silhouette standing on the destination hex, over the picture (cardBattleReticles)
    const P = cardBattleMovePreviews(); if (!P.length || typeof ctx === "undefined") return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const m of P) { if (V && typeof V.has === "function" && V.has(m.u)) continue;   // the view stands its real ghost there
        let b = null, top = null;
        if (V) { const L = cardBattleLift(m.to[0], m.to[1]); b = V.screenNow(m.to[0], m.to[1], L); top = V.screenNow(m.to[0], m.to[1], L + (typeof V.top === "function" ? V.top(m.u) : 64)); }
        else if (typeof _gunScreen === "function") { const q = _gunScreen({ x: m.to[0], y: m.to[1] }); b = [q.x, q.y]; top = [q.x, q.y - 72]; }
        if (!b || !top || !Number.isFinite(b[0] + b[1] + top[0] + top[1])) continue;
        const h = Math.max(36, b[1] - top[1]), w = h * 0.34, cx = (b[0] + top[0]) / 2;
        const body = () => { ctx.beginPath(); ctx.moveTo(b[0] - w, b[1]); ctx.quadraticCurveTo(cx - w * 1.05, b[1] - h * 0.55, cx - w * 0.42, b[1] - h * 0.82);
            ctx.quadraticCurveTo(cx, b[1] - h * 1.08, cx + w * 0.42, b[1] - h * 0.82); ctx.quadraticCurveTo(cx + w * 1.05, b[1] - h * 0.55, b[0] + w, b[1]); ctx.closePath(); };
        const g = ctx.createLinearGradient(0, b[1] - h, 0, b[1]); g.addColorStop(0, m.col); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.34; ctx.fillStyle = g; body(); ctx.fill();   // solid hologram glass: filled, see-through, never dotted
        ctx.globalAlpha = 0.85; ctx.strokeStyle = m.col; ctx.lineWidth = 3; body(); ctx.stroke();
        ctx.globalAlpha = 0.7; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(b[0], b[1], w, w * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
}
function _cbReachBonus(u, kind) {   // PLANTED FEET / SIGHTLINE (2026-12-22): +1 hex on that attack (a Mage's Basic 3 -> 4); never an Ultimate
    if (!u || kind === "ult" || kind === "_ult") return 0;
    const sight = kind === "basic" && u._cbSightR === _cb.round ? 1 : 0;
    return Math.max(sight, _cbModMost(u, kind === "chance" ? "basic" : kind, "planted")) + (typeof gearReach === "function" ? gearReach(u, kind) : 0);   // (REACH: js/gearpieces.js)
}
function _cbMageCap(u, r) { return u && u.role === "sniper" ? Math.min(r, CARD_BATTLE.mageMoveReach) : r; }   // (a Mage's Secondary, §2.92b)
function _cbReach(u, t, kind, id) {
    const edge = Math.max(1.5, ((t && t.bodyR) || 0) + 0.3);   // (next to it: the 8 squares round its own, 1 or 1.41 tiles off; a huge body, from its edge)
    if (kind === "smash") return edge;   // (the Gunslinger's SMASH, §2.69: close up, the squares next to it)
    if (kind === "_ult") { const d = typeof cardUltDef === "function" ? cardUltDef(u) : null, r = d && d.reach ? (typeof d.reach === "function" ? d.reach(u) : d.reach) : 0; return r > 0 ? r : edge; }   // (an Ultimate's own reach: PASSING BY's judging alone, _cbPassAt)
    if (kind === "move" && id && typeof techSecondReach === "function" && techSecondReach(id) !== undefined) return techSecondReach(id) + _cbReachBonus(u, kind);   // (a Technician's new Secondary: js/techsecond.js; PLANTED FEET's +1, 2026-12-22)
    if (kind === "move" && id && typeof groundMoveReach === "function" && groundMoveReach(id) !== undefined) return _cbMageCap(u, groundMoveReach(id)) + _cbReachBonus(u, kind);   // (a GROUND form's second attack: js/groundmoves.js)
    if (kind === "move" && id && typeof metalMoveReach === "function" && metalMoveReach(id) !== undefined) return metalMoveReach(id) + _cbReachBonus(u, kind);   // (a METAL form's: js/metalmoves.js)
    if (kind === "move" && id && typeof rockMoveReach === "function" && rockMoveReach(id) !== undefined) return rockMoveReach(id) + _cbReachBonus(u, kind);   // (a ROCK form's: js/rockmoves.js)
    if (kind === "move" && id && typeof equipCardAtkIs === "function" && equipCardAtkIs(id)) return (_cbRole(u) === "sniper" ? CARD_BATTLE.mageReach : edge) + _cbReachBonus(u, kind);   // (A CARD ATTACK, its third attack: its class's reach, 2026-12-21; it overrode the basic hit's reach till then)
    if (kind === "move" && id && typeof moveReach === "function") return _cbMageCap(u, moveReach(id)) + _cbReachBonus(u, kind);
    if (u.role === "sniper") return (kind === "basic" || kind === "chance" ? CARD_BATTLE.mageReach : Infinity) + _cbReachBonus(u, kind);   // (a Mage's basic shot: 3 tiles, the owner, 2026-12-11; its other attacks as before; a robot's form too: a follower's reach, js/circuit.js)
    return edge + _cbReachBonus(u, kind);
}
function _cbHitsFrom(x, y, u, t, kind, id, at) {   /* (`at`: a hex the target stood on or passed this round, in place of where it stands: PASSING BY, _cbPassing) */
    const q = at || _cbSq(t); if (Math.hypot(q[0] - x, q[1] - y) > _cbReach(u, t, kind, id) + 0.05) return false;
    if (typeof groundUnderAll === "function" && groundUnderAll(kind, id)) return true;   // (DUST FEELER's TUNNEL goes under every wall: js/groundmoves.js)
    if (typeof techSecondBlocks === "function" && techSecondBlocks(x, y, q[0], q[1])) return false;   // (GLACIER WALL, MURK: js/techsecond.js)
    return typeof facilitySeesFrom !== "function" || facilitySeesFrom(x, y, q[0], q[1]) || (typeof groundShotUnder === "function" && groundShotUnder(u, kind));   // (ADOBE's GRAVEL runs under the room's walls and cover: js/groundmoves.js)
}
function _cbCanHit(u, t, kind, id) { if (!u || !t) return false; const s = _cbSq(u); return _cbHitsFrom(s[0], s[1], u, t, kind, id); }
// THE HEXES (the owner, 2026-11-27: "make a hexagon tile system for all battles"; asked: "About one tile", then of the page that drew every card on both, "Approve all", the outline "only
// while dragging", "keep the ground"; docs/CARD-BATTLES.md §2.83). A battle's cells are hexes a tile across, fixed to the world: rows along the world's x, a row's hexes 1 apart, the rows
// √3/2 apart, every other row half a hex over. A hex is the battle's when the floor under its middle (and 0.2 to either side, so none stands on a wall's line) is its room's walkable floor, and a body can stand there (the floor's own test). A fighter stands on the middle of one;
// a step is to one of the 6 round it (no wall between); every reach, radius and hop is the number it was, measured middle to middle, so an area covers the same ground as before.
const CB_HEX_H = Math.sqrt(3) / 2;
function _cbHexOdd(r) { return ((r % 2) + 2) % 2; }
function cardHexQR(x, y) { const r0 = Math.round(y / CB_HEX_H); let bq = 0, br = r0, bd = Infinity; for (let r = r0 - 1; r <= r0 + 1; r++) { const o = _cbHexOdd(r) * 0.5, q0 = Math.round(x - o); for (let q = q0 - 1; q <= q0 + 1; q++) { const d = (q + o - x) * (q + o - x) + (r * CB_HEX_H - y) * (r * CB_HEX_H - y); if (d < bd - 1e-9) { bd = d; bq = q; br = r; } } } return [bq, br]; }
function cardHexAt(q, r) { return [q + _cbHexOdd(r) * 0.5, r * CB_HEX_H]; }
// the middle of the hex a point is in; its key
function cardHex(x, y) { const k = cardHexQR(x, y); return cardHexAt(k[0], k[1]); }
function cardHexKey(x, y) { const k = cardHexQR(x, y); return k[0] + "," + k[1]; }
const _CB_HEX_DIRS = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]);
// the 6 round a hex (their middles)
function cardHexNb(x, y) { const c = cardHex(x, y); return _CB_HEX_DIRS.map(d => cardHex(c[0] + d[0], c[1] + d[1])); }
// the hexes whose middles are within r of a hex's middle (skip: not its own)
function cardHexDisc(cx, cy, r, skip) { const qr = cardHexQR(cx, cy), c = cardHexAt(qr[0], qr[1]), out = [], R = Math.ceil(r / CB_HEX_H) + 1; for (let dr = -R; dr <= R; dr++) for (let dq = -R - 1; dq <= R + 1; dq++) { const p = cardHexAt(qr[0] + dq + (dr ? 0 : 0), qr[1] + dr), d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d <= r + 1e-6 && !(skip && d < 1e-6)) out.push(p); } return out; }
// a hex's 6 corners on the floor (k: drawn that much smaller)
function cardHexCorners(x, y, k) { const R = (1 - (k || 0) * 2) / Math.sqrt(3), out = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; out.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); } return out; }
// the battle's hexes in a room (made once a room): their middles and keys; without a room, those of the walkable floor near (x, y)
// THE WHOLE ROOM (2026-12-12, OPEN-QUESTIONS.md "The capsule" item 6): a room's walkable tiles, all of them (_cbRoomTiles). They were js/party.js partyRoomCells's, which on the hexagon floor (one
// room) are only the Main Hallway's area, where the followers keep to: so a hex out of a battle (cardHexStand) was found only there, and a battle started elsewhere laid its line out in the Main
// Hallway and ended at once ("away"). A battle is fought on THE BATTLE STAGE now (js/battlestage.js); out of one, every area of the floor has its hexes.
const _cbHexRooms = new Map();
let _cbRoomTileMap = null, _cbRoomTilesOf = null;
function _cbRoomTiles(room) {
    if (typeof _fp === "undefined" || !_fp || !_fp.cellsP || typeof facilityRoomIdAt !== "function") return [];
    if (_cbRoomTilesOf !== _fp.cellsP) { _cbRoomTilesOf = _fp.cellsP; _cbRoomTileMap = new Map(); for (const c of _fp.cellsP.values()) { const id = facilityRoomIdAt(c[0], c[1]); if (!id) continue; if (!_cbRoomTileMap.has(id)) _cbRoomTileMap.set(id, []); _cbRoomTileMap.get(id).push(c); } }
    return _cbRoomTileMap.get(room) || [];
}
function _cbHexesOf(room, x, y) {
    if (typeof _fp === "undefined" || !_fp || !_fp.cellsP) return null;
    if (room && typeof BATTLE_STAGE !== "undefined" && room === BATTLE_STAGE.room && typeof battleStageHexes === "function") return battleStageHexes();   // (THE BATTLE STAGE: its field, the 61 hexes: js/battlestage.js)
    const key = room || ("@" + Math.round(x) + "," + Math.round(y)); let H = _cbHexRooms.get(key); if (H && H.cp === _fp.cellsP) return H;
    const tiles = room ? _cbRoomTiles(room) : null, T = tiles ? new Set(tiles.map(c => Math.round(c[0]) + "," + Math.round(c[1]))) : null, P = _fp.cellsP;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; if (tiles && tiles.length) for (const c of tiles) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); } else { x0 = x - 12; x1 = x + 12; y0 = y - 12; y1 = y + 12; }
    const ok = (a, b) => { const k = Math.round(a) + "," + Math.round(b); return P.has(k) && (!T || T.has(k)); }, cells = [], keys = new Set();
    for (let r = Math.floor(y0 / CB_HEX_H) - 1; r <= Math.ceil(y1 / CB_HEX_H) + 1; r++) for (let q = Math.floor(x0) - 1; q <= Math.ceil(x1) + 1; q++) { const c = cardHexAt(q, r); if (ok(c[0], c[1]) && ok(c[0] - 0.2, c[1]) && ok(c[0] + 0.2, c[1]) && (typeof facilityLosFrom !== "function" || facilityLosFrom(c[0], c[1], c[0], c[1]))) { cells.push(c); keys.add(q + "," + r); } }
    for (let pass = 0; pass < 3; pass++) { let cut = false; for (let i = cells.length - 1; i >= 0; i--) { const c = cells[i]; let n = 0; for (const d of cardHexNb(c[0], c[1])) if (keys.has(cardHexKey(d[0], d[1]))) n++; if (n < 2) { keys.delete(cardHexKey(c[0], c[1])); cells.splice(i, 1); cut = true; } } if (!cut) break; }   // (no pocket of one hex at a ragged edge: one with fewer than 2 of the room's round it is not the battle's)
    H = { cp: P, cells, keys }; _cbHexRooms.set(key, H); if (_cbHexRooms.size > 40) _cbHexRooms.delete(_cbHexRooms.keys().next().value); return H;
}
// THE HEXES OUT OF A BATTLE (§2.85; the owner, 2026-11-28: "Need to make it to where whenever the player clicks to a new location, it assumes the middle of one of the hex tiles. And so do the
// followers"): where you come to rest after a tap, and where each of your squad stands while it follows you or holds where you sent it, is the middle of one of the battle's own hexes (the room's:
// _cbHexesOf), so a battle that starts finds everyone on one already. On wherever the 3D view draws the room or the card battles are on (the game players get, either mode); the 2D game as it was.
function hexWalkOn() { if (typeof attractOn === "function" && attractOn()) return false; return (typeof view3dShowing === "function" && view3dShowing()) || cardBattleOn(); }
// the middle of the battle's hex of the room at (x, y) nearest to it, within r tiles (1.2 if not given), passing over one skip(key, middle) says no to; null for none (no floor, no facility)
function cardHexStand(x, y, r, skip) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const room = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(x, y) : null; if (!room) return null;
    const H = _cbHexesOf(room, x, y); if (!H) return null;
    const R = r || 1.2, near = [];
    for (const c of cardHexDisc(x, y, R + 0.6)) { const d = Math.hypot(c[0] - x, c[1] - y); if (d <= R && H.keys.has(cardHexKey(c[0], c[1]))) near.push([d, c]); }
    near.sort((p, q) => p[0] - q[0]);
    for (const [, c] of near) if (!skip || !skip(cardHexKey(c[0], c[1]), c)) return c;
    return null;
}
// the battle's hexes (its room's), once it is lined up
function cardHexRoom() { const L = _cb.lay; return L ? _cbHexesOf(L.room, L.mx, L.my) : null; }
// the nearest of a room's hexes to a point (null: none)
function _cbHexNear(room, x, y) { const H = _cbHexesOf(room, x, y); if (!H) return null; let b = null, bd = Infinity; for (const c of H.cells) { const d = Math.hypot(c[0] - x, c[1] - y); if (d < bd) { bd = d; b = c; } } return b; }
// a step from one hex to the next: nothing in the way (a wall, a tall object: the floor's own line)
const _cbHexEdges = new Map();
function _cbHexEdgeOk(x, y, nx, ny) { const k = cardHexKey(x, y) + ">" + cardHexKey(nx, ny); let v = _cbHexEdges.get(k); if (v === undefined) { v = typeof facilityLosFrom !== "function" || !!facilityLosFrom(x, y, nx, ny); _cbHexEdges.set(k, v); if (_cbHexEdges.size > 20000) _cbHexEdges.clear(); } return v; }
// THE FLOOR for `u`, in the battle's room: the squares' keys, which are taken (anyone's square, a ROTTEN DECOY's too), its own square, and a step to any of the 8 round (no wall, no corner cut,
// js/facilityplay.js _fpEdgeOk; in the room; never onto a taken square). Null without the facility's floor.
// ROUND EVERYONE, NEVER THROUGH (the owner, 2026-11-18: "Whenever creatures have to pass through other creatures for their attack, the game freezes up. Make sure that they avoid interactions with
// their teammates to avoid this conflict"): a walk once went through its own side's squares, and there the squad's spacing (js/game.js FOLLOWER_SEP) held it 0.75 tiles short of the square, so the
// walk never got there and the battle stood still until its time ran out (600 frames). Every taken square stands in the way now, its own side's as the other's (and one the battle walks is not
// jostled: cardBattleWalking).
function _cbGrid(u, pushed) {   // (pushed: for a push or a pull done to it, not its own walk: SNARE's three walk round his wires, js/snare.js, and are pushed onto them)
    if (typeof _fp === "undefined" || !_fp || !_fp.cellsP) return null;
    const L = _cb.lay, K = cardHexKey, H = L ? _cbHexesOf(L.room, L.mx, L.my) : null, cells = H && L.room ? H.cells : null, room = H ? H.keys : null;
    const taken = new Set();
    for (const [a] of _cb.slots) { if (!a || a === u || a.dead || (!(a.health > 0) && !(typeof player !== "undefined" && a === player)) || _cb.out.has(a)) continue; const q = _cbSq(a); taken.add(K(q[0], q[1])); }   // (where it stands, or for one of yours with a MOVE ordered, where the plan takes it: _cbPlanSq)   // (the cube has no health of a fighter's kind, its bars are the game's: its square is taken all the same, now that it walks among them, §2.69)
    if (typeof rotDecoys !== "undefined") for (const d of rotDecoys) if (d && !d.dead && d !== u) taken.add(K(d.x, d.y));
    if (typeof cardUltWalls === "function") for (const c of cardUltWalls()) taken.add(K(c[0], c[1]));   // (REEF PILLAR's spikes: js/cardults.js)
    if (typeof techSecondWalls === "function") for (const c of techSecondWalls()) taken.add(K(c[0], c[1]));   // (GLACIER WALL: js/techsecond.js)
    if (!pushed && _cb.orders && typeof circuitTutorialLessonWay === "function" && circuitTutorialLessonWay(u)) for (const o of _cb.orders) if (o && o.kind === "walk" && o.target && o.f !== u) { taken.add(K(o.target.x, o.target.y)); for (const c of o.walkPath || []) taken.add(K(c[0], c[1])); }   // (THE TUTORIAL'S FIRST MOVE: its egg keeps off the way you picked, js/circuittutorial.js)
    if (!pushed && typeof snareAvoid === "function") for (const c of snareAvoid(u)) taken.add(K(c[0], c[1]));
    { const T = _cb.turn, w = T && T.walk ? (T.who === "foe" ? T.a : T.f) : null; if (w && w !== u && _cb.playing) for (const c of T.walk) taken.add(K(c[0], c[1])); }   // (the way another is walking now: a pull still on is not dragged onto it, two on one hex, 2026-12-25)
    const s0 = _cbSq(u), c0 = cardHex(s0[0], s0[1]), k0 = K(c0[0], c0[1]);
    const open = (x, y, nx, ny) => { const nk = K(nx, ny); return !taken.has(nk) && (!room || room.has(nk)) && _cbHexEdgeOk(x, y, nx, ny); };
    const pass = (x, y, nx, ny) => { const nk = K(nx, ny); return (!room || room.has(nk)) && _cbHexEdgeOk(x, y, nx, ny); };   // (over a taken hex: HOVER's walk)
    return { K, cells, taken, s0, c0, k0, open, pass, nb: cardHexNb };
}
// is the battle walking `a` now (its turn's walk, not yet there)? (js/game.js: the squad's spacing leaves it and the ones it passes alone)
function cardBattleWalking(a) { const T = _cb.turn; return !!T && !!a && _cb.phase === "on" && !!T.walk && !T.arrived && ((T.who === "act" && T.f === a) || (T.who === "foe" && T.a === a)); }
// THE WALK: the squares `u` can reach this turn (its tiles over _cbGrid's floor: round every taken square, never through one; stopping on a free one), and of them the nearest it can hit `t`
// from; none, the one nearest by the floor to such a square (or, there being none, nearer `t`). Its squares after its own, or null when it can get no nearer.
// the squares `u` can walk to this turn (its tiles over _cbGrid's floor, breadth first: the fewest steps first) and the way to each; null without the floor or a pace
function _cbReachable(u) {
    const n = _cbTiles(u), G = n ? _cbGrid(u) : null; if (!G) return null;
    const { taken, k0 } = G, open = typeof equipBattle === "function" && equipBattle(u, "hover") || (typeof diceKitPass === "function" && diceKitPass(u)) ? G.pass : G.open, at = new Map([[k0, G.c0]]), steps = new Map([[k0, 0]]), prev = new Map(), order = [k0];   // (SERVO OIL's HOVER: over the others' hexes, never stopping on one: `ends` below)
    const slow = typeof techSecondSlowAt === "function";   // (a PHASE FIELD: a walk into it stops on its first hex, js/techsecond.js)
    const brambleUsed = new Map([[k0, false]]);
    for (let i = 0; i < order.length; i++) { const k = order[i], [x, y] = at.get(k), st = steps.get(k); if (st >= n || (slow && k !== k0 && techSecondSlowAt(k))) continue;
        for (const [nx, ny] of cardHexNb(x, y)) { const nk = G.K(nx, ny); if (!open(x, y, nx, ny)) continue; const cost = typeof passivesStepCost === "function" ? passivesStepCost(u, nx, ny, brambleUsed.get(k)) : 1, ns = st + cost; if (ns > n || (steps.has(nk) && steps.get(nk) <= ns)) continue; steps.set(nk, ns); prev.set(nk, k); at.set(nk, [nx, ny]); brambleUsed.set(nk, brambleUsed.get(k) || cost > 1); if (order.indexOf(nk) < 0) order.push(nk); } }   // (BRAMBLE LINE: a hex next to an enemy Thornwhip costs 2 of the move, once, js/passives.js)
    const R = { G, n, at, steps, prev, order, ends: order.filter(k => k !== k0 && !taken.has(k)) };   // (ends: the free squares it can stop on)
    if (typeof diceKitReach === "function") diceKitReach(u, R);   // (LANDS AHEAD, DOCKS ON: js/dicekits.js)
    if (typeof groundTunnelReach === "function") groundTunnelReach(u, R);   // (DUST FEELER's TUNNEL and TUNNEL NETWORK: trips, each its whole MOVE, js/groundmoves.js)
    return R;
}
function _cbPathTo(R, k) { const path = []; for (let q = k; q && q !== R.G.k0; q = R.prev.get(q)) path.unshift(R.at.get(q)); return path.length ? path : null; }
function _cbWalkPath(u, t, kind, id) {
    const R = t ? _cbReachable(u) : null; if (!R) return null;
    const { G, at, prev, ends } = R, { K, cells, taken, s0, k0, open } = G;
    let best = _cbPickSquare(u, ends.filter(k => { const c = at.get(k); return _cbHitsFrom(c[0], c[1], u, t, kind, id); }), at, t);
    if (!best && cells) {   // none in reach this turn: towards the nearest square it could hit from, by the floor the same way
        const qt = _cbSq(t), R = _cbReach(u, t, kind, id), far = new Map(), q = [];
        for (const c of cells) { const k = K(c[0], c[1]); if ((taken.has(k) && k !== k0) || (R !== Infinity && Math.hypot(c[0] - qt[0], c[1] - qt[1]) > R + 0.05) || !_cbHitsFrom(c[0], c[1], u, t, kind, id)) continue; if (!far.has(k)) { far.set(k, 0); q.push([c[0], c[1]]); } }
        for (let i = 0; i < q.length; i++) { const [x, y] = q[i], d = far.get(K(x, y)); for (const [nx, ny] of cardHexNb(x, y)) { const nk = K(nx, ny); if (far.has(nk) || !open(x, y, nx, ny)) continue; far.set(nk, d + 1); q.push([nx, ny]); } }
        let bd = far.has(k0) ? far.get(k0) : Infinity; for (const k of ends) { const d = far.has(k) ? far.get(k) : Infinity; if (d < bd) { bd = d; best = k; } }
    }
    if (!best) { const qt = _cbSq(t); let be = Math.hypot(s0[0] - qt[0], s0[1] - qt[1]) - 0.5; for (const k of ends) { const c = at.get(k), e = Math.hypot(c[0] - qt[0], c[1] - qt[1]); if (e < be) { be = e; best = k; } } }   // (no square to hit it from at all: nearer it)
    if (!best) return null;
    return _cbPathTo(R, best);
}
// A WALK CUT SHORT ENDS ON A FREE HEX (2026-12-26; the owner, of two on one hex: "you need to fix the thing where they land on the same hex rarely"): one that passes over the others (POURS THROUGH,
// HOVER) and is stopped on its way (off a boulder's shadow, at BULWARK's line) could be left on a hex it was only passing over; its last hexes come off until one is free and no shadow; null: none
function _cbWalkCut(u, walk) {
    const G = walk ? _cbGrid(u) : null; if (!G) return walk || null; let w = walk, n = -1;
    while (w && w.length !== n) { n = w.length; if (typeof groundShadowTrim === "function") w = groundShadowTrim(w); while (w && G.taken.has(G.K(w[w.length - 1][0], w[w.length - 1][1]))) w = w.length > 1 ? w.slice(0, -1) : null; }
    return w;
}
// THE MOVE CARD (§2.56; the owner, 2026-11-18: "should have a move option, and you select a tile that you want to move to ... but you drag it just like every other card"): the free squares `f` can
// walk to this turn (its tiles by its pace, round everyone: §2.39, §2.49), and the way to one of them (null: out of its reach, taken or not floor)
function cardBattleWalkSquares(f) { const R = _cbReachable(f); return R ? R.ends.map(k => R.at.get(k)) : []; }
// LET GO ON ONE OF YOURS (the novice's play test, 2027-01-02: one follower dragged onto another two steps off was OUT OF ITS REACH, over a lit floor): it says whose hex that is. The words the agent's, PROVISIONAL.
const CB_HEX_MINE = "THAT ONE IS YOURS \u00b7 PICK A FREE HEX";
function _cbHexMine(f, t) { const k = cardHexKey(t[0], t[1]); return _cbSquad().some(u => { if (!u || u === f || !_cbAlive(u)) return false; const q = _cbSq(u); return cardHexKey(q[0], q[1]) === k; }); }
function _cbStepPath(f, x, y) { const R = _cbReachable(f), k = cardHexKey(x, y); return R && R.ends.indexOf(k) >= 0 ? _cbPathTo(R, k) : null; }
// THE FRONT LINE (§2.40; the owner, 2026-11-17: "make it to where the predators typically attack who's in front of them, unless they have some sort of ranged attack or pounce attack that allows
// them to move ... a few spaces over for their attack ... I guess certain types can do those range attacks, and we'll keep it that way. But I want to make it to where we can have tanks in the game.
// We can have characters absorb damage in front lines"): of yours (`list`), the one a creature reaches first over the floor (every taken square stands in its way, its own side's too), so the
// one in front of it; of those, the nearest, and the one straight ahead of it first. One it can bite from its square is reached at once. Null when the list is empty.
const _CB_TIE = 1e-6;   // (two distances this close are a tie)
// the floor's steps from `a`'s square to every square it can walk to (_cbGrid: never through a taken square); null without the floor
function _cbDistFrom(a) {
    const G = _cbGrid(a); if (!G) return null;
    const dist = new Map([[G.k0, 0]]), q = [G.c0];
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i], d = dist.get(G.K(x, y)); for (const [nx, ny] of cardHexNb(x, y)) { const nk = G.K(nx, ny); if (dist.has(nk) || !G.open(x, y, nx, ny)) continue; dist.set(nk, d + 1); q.push([nx, ny]); } }
    return { G, dist };
}
// its steps to the nearest free square it could bite `t` from (0: from its own square); Infinity when it can reach none (D: _cbDistFrom(a))
function _cbStepsTo(a, t, D) {
    if (_cbCanHit(a, t, "basic")) return 0;
    if (!D) return Infinity;
    const st = _cbSq(t), w = Math.ceil(_cbReach(a, t, "basic")); let d = Infinity;
    for (const [gx, gy] of cardHexDisc(st[0], st[1], w, false)) {
        const k = D.G.K(gx, gy), s = D.dist.get(k); if (s === undefined || s >= d || (D.G.taken.has(k) && k !== D.G.k0) || !_cbHitsFrom(gx, gy, a, t, "basic")) continue; d = s; }
    return d;
}
function _cbFront(a, list) {
    if (!list.length) return null;
    const D = _cbDistFrom(a); if (!D) return _cbNearest(a, list);
    const L = _cb.lay, fx = L ? -L.ux : 0, fy = L ? -L.uy : 0, sa = D.G.s0;   // (ahead of it: towards your side of the line)
    let best = null, bd = Infinity, be = Infinity, bh = -Infinity;
    for (const t of list) {
        const st = _cbSq(t), d = _cbStepsTo(a, t, D);   // (the nearest by the floor of the free squares it could bite it from)
        const e = Math.hypot(st[0] - sa[0], st[1] - sa[1]), h = (st[0] - sa[0]) * fx + (st[1] - sa[1]) * fy;
        if (d < bd || (d === bd && (e < be - _CB_TIE || (Math.abs(e - be) <= _CB_TIE && h > bh)))) { best = t; bd = d; be = e; bh = h; }
    }
    return best;
}
// TANKS AND THE ENEMIES' FOCUS (§2.46; the owner, 2026-11-17: "I don't think the tank role should have automatic taunting. I think that the tank role would be best if it just did enough damage to
// outclass the brawler when it comes to one-on-one combat. That way, if the enemies are focused on who's doing the highest damage, then they will always choose the tank"; "each creature
// independently checks their own health for Who Is done the most damage to them, and therefore, when the technician hits for a above average normal, hit the brawler would do less damage via AOE
// to all the targets, therefore keeping the focus on the tank"; "Card battles only"). It replaces §2.44's draw (a TANK no longer taunts).
//   THE FOCUS: each creature in a battle keeps its own tally of the damage each of yours has dealt it (cardBattleHurt, from js/helpers.js applyDamage); on its turn it goes for the one that has
//   hurt it most (_cbGrudge), if it can reach it (a way over the floor, your squad standing in the way); the next most, else; none, whoever is in front (§2.40). Its special keeps its own pick.
//   THE TANK: a follower whose PLAY STYLE is TANK (js/commandcenter.js) no longer draws them; no play style changes damage (the owner: "Don't change the damage numbers on any of the roles"). A
//   technician's one hit on a creature can top that creature's tally where a Brawler's blows spread over many: that is the player's to play. RUN's last hits pick as before.
function _cbTank(f) { return !!f && f.playStyle === "tank"; }
// BLOCK (§2.83; the owner, 2026-11-27: "a block action alongside their attacks and their moves move option, and the block option would put them in a withdrawal state, and they can't [...] move,
// but they would take half damage until next turn"; asked: "Always ready"): every follower's card, beside MOVE. Played, its turn is over; it stays on its square (a push or pull does not move it)
// and every blow on it does half (js/npc.js followerBlockCut, asked by js/helpers.js applyDamage; not on top of SHELL GUARD's half) until its next turn begins (_cbYourTurn). The battle over, it ends.
const CARD_BATTLE_BLOCK = { col: "#8fe3ff" };
// ENEMIES BLOCK TOO (docs/DEALT-CARDS.md §2.6; the owner, 2026-11-29: "if you can make it to where the enemies block too, that'd be cool"): on its turn a creature of the battle may block instead of
// attacking: half damage from every blow (js/npc.js followerBlockCut: `_cbBlock`, as a follower's) until its own next turn; BLOCKING beside its name in the battle's list, and said when a card is dragged
// onto it. Not on RUN's last hits (a boss too since 2026-12-11, below). How often, by its class (tougher blocks more): THE AGENT'S, PROVISIONAL.
// NO BLOCK TWICE IN A ROW (the owner, 2026-12-25: "I think that we should make it to where you can't block twice in a row"): a creature that blocked last round cannot block this one, by its own
// BLOCK or by a block card, either side's. Each creature by itself: another of yours still can. THE AGENT'S READINGS, PROVISIONAL: BRACE still lasts its two rounds (then the round after is the
// one it cannot); DEEP BURROW's block, a passive beside its vent, neither counts nor is stopped. Kept as the round plays out, once every block is up (_cbSpeedStart: _cbBlockAt).
CARD_BATTLE.noBlockTwice = true;
function _cbBlockMark() { const k = (_cb.fights || 0) * 1e4 + _cb.round; for (const u of _cbSquad().concat(_cb.foes || [])) if (u && u._cbBlock && !u._psBurrow) u._cbBlockAt = k; }
function cardBattleBlockTired(u) { return CARD_BATTLE.noBlockTwice === true && _cb.phase === "on" && _cb.round > 1 && !!u && u._cbBlockAt === (_cb.fights || 0) * 1e4 + _cb.round - 1; }
CARD_BATTLE.foeBlock = { on: true, chance: { tank: 0.35, striker: 0.15, scout: 0.1, worker: 0.1 }, other: 0.12 };
// EVERY CREATURE BLOCKS (the owner, 2026-12-11, docs/INSTINCT-BATTLES.md §9.33: "Everyone, bosses too"): a boss and a big-bodied creature block too, by their class's chance (else `other`):
// the agent's, provisional; it was never one of them
function _cbFoeBlockP(a) { const B = CARD_BATTLE.foeBlock; if (!B.on || !a) return 0; return (B.chance[a.className] !== undefined ? B.chance[a.className] : B.other) - (typeof cubeFoeRollCut === "function" ? cubeFoeRollCut(a) : 0); }   // (its odds now: HOUSE EDGE, the Gambler's option, cuts them this round, js/cubeoptions.js)
function _cbFoeBlocks(a) { const p = _cbFoeBlockP(a); return p > 0 && _cbRnd() < p; }
function _cbFoeBlockClear(round) {   // (and a robot's guard cards with it; its BRACE, as yours, keeps the block through the round after: `round`, the new one begun)
    for (const a of _cb.foes || []) if (a) { const braced = !!round && a._cbBraceUntil >= _cb.round; if (!braced) { a._cbBlock = false; a._cbBraceUntil = 0; } a._cbSoften = 0; a._cbPerfect = false; a._cbBrand = false; a._cbBast = false; a._cbBastN = 0; a._cbPushback = 0; a._cbGabion = null; a._cbFirewall = a._cbHazmat = a._cbBreakwater = 0; a._cbLayered = 0; a._cbSink = null; a._cbIntercept = 0; a._cbHalf = 0; a._cbFirm = false; } }
function _cbBlockClear(round) { if (typeof followers === "undefined" || !followers) return; for (const f of followers) if (f) { const braced = !!round && f._cbBraceUntil > _cb.round; if (f._cbBlock && !braced) f._cbBlock = false; if (!braced) f._cbBraceUntil = 0; f._cbBast = false; f._cbBastN = 0; f._cbPushback = 0; f._cbGabion = null; f._cbFirewall = f._cbHazmat = f._cbBreakwater = 0; f._cbLayered = 0; f._cbSink = null; f._cbTeamShield = false; f._cbTeamSoft = 0; f._cbIntercept = 0; f._cbHalf = 0; f._cbSmoke = false; f._cbFirm = false; f._cbPerfect = false; f._cbSoften = 0; f._cbBrand = false; f._cbCounter = false; f._cbRide = 0; f._cbOpenStance = false; f._cbCatchwire = false; f._cbCover = false; f._cbExtra = 0; f._cbFree2 = 0; f._cbStunLost = false; if (!f._cbModHold) f._cbMod = null; } }   // (a tactic attack card placed and not yet struck with stays, step 5; a second action point and DOUBLE TIME's free second order end with the round)
// is `a` one of yours in the card battle that is on (the battle plays its turns: the real-time tactics, js/npc.js followerTactic, leave it alone)?
function cardBattleSquadHeld(a) { return cardBattleActive() && _cbMine(a); }
// DRAWN (§2.48: the owner kept SWEET SCENT's, SHELL GUARD's and ROTTEN DECOY's draws as their cards' own): a creature a card of yours drew (`_scentBy`, for the draw's time in turns, §2.52) goes
// for the one that drew it, if it can reach it; one within a ROTTEN DECOY's draw (js/evolution.js decoyLure) goes for the decoy. Null when neither.
// STATUSES IN TURNS (§2.52; the owner, 2026-11-18: "find every instance of when a status is inflicted or poison or something that relays the game clock, and make sure that when you're in a battle
// with somebody ... when you do a damage that has some sort of splash or whatever, it's calculated within the parameters of the battle and not outside of it"; asked how a status shorter than a
// turn counts: "At least one turn"). While a battle's turns run, its fighters' statuses do not run down in real time (cardBattleStatusHeld: js/combat.js updateStatusEffects, js/predator.js's
// blind; the ones kept as an end time held level, _cbHoldUntil); the battle counts them, a turn (2 s of their time, §2.21) at a time, with their damage over time (_cbStatusTurn): when your round is
// over, your side's statuses that hamper its own turn (and their damage over time) and the creatures' that change what is done to them; when the enemies' turn is over, theirs that hamper them and
// yours that change what is done to you. So each lasts its time in turns, a part of a turn a whole one, and at least the next turn of the one it was put on.
function cardBattleStatusHeld(a) { return !!a && !a.dead && _cb.phase === "on" && !!_cb.turn && (_cb.foes.indexOf(a) >= 0 || _cbMine(a)); }
const _CB_UNTIL = { act: ["_scentUntil", "_voltUntil", "poisonUntil"], take: ["_venomUntil", "_guardUntil"] };   // (the statuses kept as an end time: a draw, VOLTAGE FIELD, your poison; VENOM BITE's mark, SHELL GUARD)
function _cbFighters() { const out = new Set(_cb.foes.filter(a => a && !a.dead)); for (const f of _cbSquad()) out.add(f); if (typeof player !== "undefined" && player && !player.dead) out.add(player); return [...out]; }
function _cbHoldUntil() { const f0 = _cbF(); for (const a of _cbFighters()) for (const k of _CB_UNTIL.act.concat(_CB_UNTIL.take)) if (a[k] > f0) a[k]++; }
function _cbStatusTick(list, part) {   // a turn on `list`'s statuses of one part: "act" (those that hamper its own turn, and their damage over time) or "take" (those that change what is done to it)
    const N = Math.round(CARD_BATTLE.turnSec * 60), f0 = _cbF();
    if (part === "act" && typeof techSecondUnroot === "function") techSecondUnroot(list);   // (ROOTED through its turn: js/techsecond.js)
    for (const a of list) { if (!a) continue;
        if (typeof statusTimersStep === "function") for (let i = 0; i < N && !a.dead; i++) statusTimersStep(a, part);
        if (part === "act" && a.blinded > 0) a.blinded = Math.max(0, a.blinded - N);
        for (const k of _CB_UNTIL[part]) if (a[k] > f0) a[k] = Math.max(f0, a[k] - N);
    }
}
function _cbStatusTurn(ended) {
    const N = Math.round(CARD_BATTLE.turnSec * 60), foes = _cb.foes.filter(a => a && !a.dead), mine = _cbFighters().filter(a => foes.indexOf(a) < 0);
    if (ended === "you") { _cbStatusTick(mine, "act"); _cbStatusTick(foes, "take"); } else { _cbStatusTick(foes, "act"); _cbStatusTick(mine, "take"); }
    if (ended === "you" && typeof cardShapeBuds === "function") cardShapeBuds(N);   // (SEEDFALL's buds: a turn of their beats, your side's healing over time)
}
// WITHIN THE BATTLE (§2.52): may what `src` makes (its blow, its splash, its field, its shot; or a creature's special or shot) touch `a`? Yours in a battle touch only its creatures (on a card's turn
// only that card's shape's); its creatures touch only you, your squad and a ROTTEN DECOY. Anything else, as ever (the world goes on, §2.28).
function cardBattleTouches(src, a) {
    if (_cb.phase !== "on" || !src || !a) return true;
    const who = hitSource(src);
    if (_cbMine(who)) { if (_cb.foes.indexOf(a) < 0) return false; const T = _cb.turn; return !(T && T.who === "act" && T.shape && T.f === who && !T.shape.maskSet.has(a)); }
    if (_cb.foes.indexOf(who) >= 0) return _cbMine(a) || (!!a.isDecoy && !(a.by && a.by.isRival));   // (never its own side's decoy: R4)
    return !(_cb.foes.indexOf(a) >= 0 || _cbMine(a));   // (the world's shot (a turret's was, till they went, 2026-12-11): none on a fighter of the battle; outside it, as ever)
}
// js/helpers.js applyDamage: a blow of yours (or of a shot or a field of yours) on a creature outside the battle, while one is on, does not land (§2.52: an Ultimate's splash reached them)
function cardBattleOutside(t, src) {
    if (_cb.phase !== "on" || !t || !src || _cb.foes.indexOf(t) >= 0 || !(typeof isEnemyUnit === "function" ? isEnemyUnit(t) : t.team === "red")) return false;
    const s = src.by && !src.isFollower ? src.by : src; return _cbMine(hitSource(s));
}
// js/combat.js and js/abilities.js, the statuses' own functions: on a card's turn, none on a creature of the battle off its shape (whatever puts it there: only that follower is acting)
function cardBattleStatusOk(t, push) {
    if (!push && _cb.phase === "on" && typeof diceKitNoStatus === "function" && diceKitNoStatus(t)) return false;   // (SHUT LID: no bad status gets in)
    if (!push && t && _cb.phase === "on" && _cb.foes.indexOf(t) >= 0 && _cb.turn && _cb.turn.who === "act" && _cb.turn.mods && _cb.turn.mods.some(C => C.raw)) return false;
    if (!push && t && _cb.phase === "on" && _cb.rob && _cb.turn && _cb.turn.who === "foe" && _cb.turn.a && _cb.turn.a._cbModsOn && _cb.turn.a._cbModsOn.some(C => C.raw) && _cb.squad && _cb.squad.indexOf(t) >= 0) return false;   // (and on a Circuit robot form's hit)   // (RAW POWER on the attack: no status, its own nor a card's)
    if (_cbMissOn(t)) return false;   // (BY SPEED: a blow that missed puts nothing on it: cardBattleMissed; a missed single-target attack nothing on anyone, _cbMissOn)
    if (_cb.tcFree || _cb.modOn > 0 || !t || _cb.phase !== "on" || _cb.foes.indexOf(t) < 0) return true;
    const T = _cb.turn; if (T && T.who === "act" && T.shape && !(T.shape.maskSet.has(t) && (!T.spread || !!push))) return false;
    return !!push || _cbUltOdds(t);   // (an Ultimate's own effect: its chance, CARD_BATTLE.chances.ult)
}
// an Ultimate's own effect on an enemy (as its card is played, T.kind "ult"; or while what it left runs, js/cardults.js cardUltNow): CARD_BATTLE.chances.ult, rolled ONCE for each enemy for the cast
// (what it left shares its cast's rolls: js/cardults.js _cuMark), so a hit enemy takes all of its effects or none
function _cbUltOdds(t) {
    const C = CARD_BATTLE.chances, T = _cb.turn, e = typeof cardUltNow === "function" ? cardUltNow() : null, host = e || (T && T.who === "act" && T.kind === "ult" ? T : null);
    if (!host || !C || !(C.ult < 1)) return true;
    const M = host._cbUltRoll || (host._cbUltRoll = new Map()); if (!M.has(t)) M.set(t, Math.random() < C.ult); return M.get(t);
}   // (a spread Secondary: no status of its own on any enemy, its pushes kept; a MODIFY card's, modOn, lands)   // (tcFree: a tactic card's own status, meant for an enemy off the shape: SPLASH's neighbours, _cbTcStatus)
// THE SECONDARY AS A SPREAD ATTACK (the owner, 2026-12-06, docs/INSTINCT-BATTLES.md §9.23 item 7: "the secondary is a powerful attack that does damage to multiple creatures, but it's not as
// powerful as the primary attack [...] it also has the ability to move the creature"; "Each follower its own way"; no status unless a MODIFY card; the table, docs/SECONDARY-SPREAD-DRAFT.md, "Approve as
// drafted"; "60% of the basic hit"; "One hit when cast"). In a card battle a follower's Secondary hits every enemy in its shape (js/cardshapes.js, widened where it hit one) ONCE, each for `share` of
// the follower's basic hit (as it last struck: its number and its stat, the Secondary's own kind of damage; never struck yet, the agent's estimate below), moves each its follower's way
// (js/cardshapes.js CARD_SPREAD_MOVES) and puts no status of its own on any (cardBattleStatusOk; a MODIFY card's still lands). The areas that stayed hit once, as cast. ROTTEN DECOY (the owner: "deal
// poison damage to everybody who is near it and it has like a pretty low HP"): a decoy of `decoyHp` of the Rotshard's health, biting with poison every enemy turn it stands (js/cardshapes.js).
// Left as they are (the owner, 2026-12-06: "Keep it a heal", "Keep the heal"): SEEDFALL, SWEET SCENT's heal (`keep`). SHELL GUARD ("Pulls enemies, moderate damage"; "Pull + hurt + brace"): a spread
// that pulls them in, and it braces, with no lure. CAPACITOR DISCHARGE ("Remove charge rule"): a spread on its chain, no charges stored, its recharge its own wind-up (cardBattleCards).
// decoyHp and the estimate are the agent's, PROVISIONAL.
const CARD_SPREAD = { share: 0.6, decoyHp: 0.2, keep: { seedfall: 1 } };
function cardBattleSpreadOn(f, id) { return !!CARD_BATTLE.spread && !!id && !CARD_SPREAD.keep[id] && !(typeof equipCardAtkIs === "function" && equipCardAtkIs(id)) && !(typeof techSecondIs === "function" && techSecondIs(id)) && !(typeof groundMoveIs === "function" && groundMoveIs(id)) && !(typeof rockMoveIs === "function" && rockMoveIs(id)) && !(typeof metalMoveIs === "function" && metalMoveIs(id)) && !(id === "sweet_scent" && f && (f._nectar || 0) >= 100); }   // (a GROUND form's second attack strikes the share itself, with its own slow: js/groundmoves.js)   // (SWEET SCENT's stockpile full: its heal, as it is)
function _cbSpreadT() { const T = _cb.turn; return _cb.phase !== "on" || !T ? null : T.who === "act" && T.spread ? T : T.who === "foe" && T.cast && T.cast.spread ? T.cast : null; }   // (a robot's form's cast too: R4, _cbFoeCast)
const _CB_SPREAD_SKIP = Object.freeze({ skip: true });
// what a spread blow of `f` is: { amount, hit }, the basic hit's number and stat (which "alt": a Secondary's, no primary's status roll; its kind of damage the Secondary's)
function cardBattleSpreadAmt(f) {
    let raw = f && f._cbBasicRaw, h = f && f._cbBasicHit;
    if (!(raw > 0) || !h) { const st = (f && f.stats) || {}; if (f && f.role === "sniper") { raw = (st.specialAttack || 10) * (typeof MAGE_SHOT_MULT !== "undefined" ? MAGE_SHOT_MULT : 0.5); h = { stat: "sp" }; } else { raw = (st.attack || 10) * (f && f.evolved ? 0.45 : 0.25); h = { stat: "atk" }; } }   // (never struck yet: a Mage's shot; an evolved one's element move, about; else the plain hit)
    return { amount: raw * CARD_SPREAD.share, hit: { which: "alt", stat: h.stat || "atk", type: typeof dmgFormType === "function" ? dmgFormType(f, "alt") : null } };
}
// js/helpers.js applyDamage: a follower's basic hit is noted (its number and stat); in a spread Secondary's turn its first blow on each enemy of the battle is the spread's, any other on it none
function cardBattleSpread(target, amount, source, hit) {
    if (_cb.spreadBlow || (_cb.guardFor && _cb.guardFor === target)) return null;   // (guardFor: BODYGUARD takes a hit as it was struck, js/gearpieces.js)
    if (hit && hit.which === "main" && source && source.isFollower === true) { source._cbBasicRaw = amount; source._cbBasicHit = hit; if (typeof techSecondBasic === "function") techSecondBasic(source, target); }   // (the Manta Ray's: 1 electric energy, js/techsecond.js)
    const T = _cbSpreadT(); if (!T || !target || !source || _cb.foes.indexOf(target) < 0) return null;
    const who = hitSource(source.by || source); if (who !== T.f) return null;
    if (T.spread.has(target)) return _CB_SPREAD_SKIP;
    T.spread.add(target); return cardBattleSpreadAmt(T.f);
}
// a spread blow of `f` on `a`, struck here (an enemy of its shape its own code did not reach; the decoy's bite)
function cardBattleSpreadBlow(a, f, el) {
    if (!a || a.dead || !f || typeof applyDamage !== "function") return;
    const T = _cbSpreadT(); if (T) T.spread.add(a);
    const s = cardBattleSpreadAmt(f); _cb.spreadBlow = true;
    try { applyDamage(a, s.amount, f, el || f.element || null, false, false, s.hit); } finally { _cb.spreadBlow = false; }
}
// its turn lost to a status (the banner says so; it holds still a moment, then the next)
function _cbLose(T, word) { if (T && T.a) _cbLogAdd(_cbLogName(T.a) + " \u00b7 " + word, "foe"); T.lost = _cbF(); T.lostWord = word; T.t0 = T.lost; T.hit = 0; _cbRefresh(); }
function _cbLure(a, live) {
    const bt = a && a._cbBait; if (bt && a._cbBaitR === _cb.round && live.indexOf(bt) >= 0) { a._cbBait = null; if (_cbStepsTo(a, bt, _cbDistFrom(a)) < Infinity) return bt; }   // (BAIT: its next turn, at the one that baited it, if it can get there)
    const by = a && a._scentBy;
    if (by && a._scentUntil > _cbF() && live.indexOf(by) >= 0 && _cbStepsTo(a, by, _cbDistFrom(a)) < Infinity) return by;
    const d = typeof decoyLure === "function" ? decoyLure(a) : null, L = _cb.lay;
    return d && !d.dead && (!L || !L.room || typeof facilityRoomIdAt !== "function" || facilityRoomIdAt(d.x, d.y) === L.room) ? d : null;
}
// a blow landed on `target` by `source`, `dmg` of its health (js/helpers.js applyDamage, after every cut): in a battle, a creature of it hurt by one of yours remembers how much
function cardBattleHurt(target, source, dmg, element, hit) {
    if (typeof battleBlow === "function") battleBlow(target, source, dmg, element, hit);   // (the game held still as it lands, its burst: js/montage.js)
    if (cardBattleActive() && dmg > 0 && target && target.maxHealth > 0 && dmg >= CARD_BATTLE.bigCam.big * target.maxHealth && target.health > 0) _cbBigAt("hit", target, source ? hitSource(source) : null);   // (THE BIG MOMENTS: a big hit; one that fells it is a knockout, cardBattleFelled)
    if (!cardBattleActive() || !(dmg > 0) || _cb.foes.indexOf(target) < 0) return;
    const src = hitSource(source); if (!_cbMine(src)) return; if (typeof repHit === "function") repHit(target, src, dmg);
    let m = _cb.grudge.get(target); if (!m) { m = new Map(); _cb.grudge.set(target, m); } m.set(src, (m.get(src) || 0) + dmg);
}
// the one of yours (`live`) that has hurt `a` most and that it can reach, or null (none has, or it can reach none of them)
function _cbGrudge(a, live) {
    const m = _cb.grudge.get(a); if (!m || !_cb.lay) return null;
    const hurt = live.filter(t => (m.get(t) || 0) > 0).sort((p, q) => m.get(q) - m.get(p)); if (!hurt.length) return null;
    const D = _cbDistFrom(a); for (const t of hurt) if (_cbStepsTo(a, t, D) < Infinity) return t;
    return null;
}
// THE PLAY STYLES' SQUARE (§2.45; the owner, 2026-11-17: "there needs to be another one where it prefers to keep distance and one where it just tries to get maximum output, not giving
// Who or what touches it"; of what was offered, "Shoots from far" and "Into the crowd"; "none of them do anything with damage"; named "CAUTIOUS / RECKLESS"): of the squares a follower of yours
// can hit `t` from this turn (`keys`, the fewest steps first), the one it walks to: CAUTIOUS (play style "defensive") the farthest from `t`; RECKLESS ("aggressive") the one next to the most
// enemies; a tie, or any other style (BALANCED, TANK), the fewest steps. Null when there are none.
function _cbPickSquare(u, keys, at, t) {
    if (!keys.length) return null;
    const ps = _cb.foes.indexOf(u) < 0 ? null : u.playStyle; if (ps !== "defensive" && ps !== "aggressive") return keys[0];   // IN YOUR SQUAD, THE FORMATION (the owner, 2026-12-05: of what play styles still did in a battle, "Where it walks to attack" stopped): one of yours takes the fewest steps, whatever its style; the CAUTIOUS and RECKLESS squares are kept for a side that is not your squad
    const q = _cbSq(t); let best = keys[0], bv = -Infinity;
    for (const k of keys) { const c = at.get(k), v = ps === "defensive" ? Math.hypot(c[0] - q[0], c[1] - q[1]) : _cbFoesNextTo(c); if (v > bv + _CB_TIE) { bv = v; best = k; } }
    return best;
}
// the enemies of the battle on the 6 hexes round a hex (a RECKLESS one's crowd)
function _cbFoesNextTo(c) { let n = 0; for (const a of _cb.foes) { if (!_cbFoeOk(a)) continue; const s = _cbSq(a); const d = Math.hypot(s[0] - c[0], s[1] - c[1]); if (d > 0.5 && d < 1.2) n++; } return n; }   // (one of the 6 round it)
// a frame of a walk: along its squares at CARD_BATTLE.stepPace, its legs going; at the last, that is its square. True when its turn is over (there and the beat after it, or it went down).
function _cbWalkTick(T, u) {
    const f0 = _cbF(), me = !!u && typeof player !== "undefined" && u === player; if (!u || u.dead || (!me && !(u.health > 0))) return true;   // (me: the cube's walk, §2.69)
    if (T.arrived) return f0 - T.arrived >= CARD_BATTLE.stepBeat;
    const c = T.walk[T.wi]; if (!c || f0 - T.t0 > 600) { T.arrived = f0; return false; }
    const dx = c[0] - u.x, dy = c[1] - u.y, d = Math.hypot(dx, dy), sp = CARD_BATTLE.stepPace;
    if (d <= sp || c.tunnel || c.hop) { if (c.tunnel && typeof groundTunnelPop === "function") groundTunnelPop(u, c); u.x = c[0]; u.y = c[1]; if (typeof cardUltStepOn === "function") cardUltStepOn(T, u, c); if (typeof techSecondStep === "function") techSecondStep(u, c); if (typeof passivesStep === "function") passivesStep(u, c); if (typeof metalWalked === "function") metalWalked(u); if (typeof snareStep === "function" && snareStep(u, c)) T.walk.length = T.wi + 1;   /* (SNARE's wire: its walk ends on it, js/snare.js) */ _cbTrailAdd(u, c[0], c[1]); if (++T.wi >= T.walk.length) { T.arrived = f0; if (typeof repWalk === "function") repWalk(u, T.walk.length); _cb.slots.set(u, { x: c[0], y: c[1] }); instinctWalkEnd(T, u); if (typeof diceKitWalkEnd === "function") diceKitWalkEnd(u, T); u._cbStride = 0;   /* (TREMOR STEP's hex: spent) */ if (u.isFollower) _cbMoved(u); if (typeof passivesMoveEnd === "function") passivesMoveEnd(u); if (typeof gearWalked === "function") gearWalked(u, T); } }   /* (_cbMoved: CHARGE) */   // (cardUltStepOn: across a strand of CONTAMINATION NETWORK, js/cardults.js)
    else { u.x += dx / d * sp; u.y += dy / d * sp; u.dirX = dx / d; u.dirY = dy / d; }
    u.walkCycle = (u.walkCycle || 0) + sp * 40; u._fpPath = null; if (me) { u.fpPath = null; u.targetX = u.x; u.targetY = u.y; } if (Number.isFinite(u.visualX)) { u.visualX = u.x; u.visualY = u.y; }
    return false;
}
// a frame of an attack's turn: one that walks off its square on its own legs (no faster than its pace) is kept within `tether` of it; one carried (a leap, a dash, a charge, a roll: faster than it
// walks) goes, and where it is carried to is held instead
function _cbTether(T, u) {
    if (!u || u.dead) return;
    if (!T.anc) { const s = _cbSq(u); T.anc = [s[0], s[1]]; T.px = u.x; T.py = u.y; return; }
    if (Math.hypot(u.x - T.px, u.y - T.py) > (u.baseMoveSpeed || u.moveSpeed || 0.02) * 2.5 + 0.01) T.anc = [u.x, u.y];
    else { const dx = u.x - T.anc[0], dy = u.y - T.anc[1], d = Math.hypot(dx, dy), R = CARD_BATTLE.tether; if (d > R) { const m = Math.min(d - R, CARD_BATTLE.slide); u.x -= dx / d * m; u.y -= dy / d * m; if (Number.isFinite(u.visualX)) { u.visualX = u.x; u.visualY = u.y; } } }   // (eased back, as to a square: one still on its way to it is not jerked)
    T.px = u.x; T.py = u.y;
}
// after its attack: one carried a tile or more off its square (the owner, of the striker's leap: "They jump and create new positioning") takes the free square of the room nearest where it stands
function _cbResquare(u) {
    const s = u && _cb.slots.get(u), L = _cb.lay, H = cardHexRoom(); if (!s || u.dead || Math.hypot(u.x - s.x, u.y - s.y) < 1 || !L || !L.room || !H) return;
    const taken = new Set(); for (const [a, q] of _cb.slots) if (a && a !== u && !a.dead && !_cb.out.has(a)) taken.add(cardHexKey(q.x, q.y));
    let best = null, bd = 1.5; for (const c of H.cells) { if (taken.has(cardHexKey(c[0], c[1]))) continue; const d = Math.hypot(c[0] - u.x, c[1] - u.y); if (d < bd) { bd = d; best = c; } }
    if (best) _cb.slots.set(u, { x: best[0], y: best[1] });
}
// PUSHES AND PULLS ON THE SQUARES (§2.63; the owner, 2026-11-18, of three offered: "Its own distance"): in a battle a push or a pull moves a fighter by its own tiles as squares, a part of a
// tile counting whole (BASH's 1 tile: 1 square; STAKE RING's 1.5: 2; GRAVITY SLAM's 0.5: 1), square by square along its line as a walk steps (not through a wall, not across a corner, not
// out of the battle's room); it stops at a taken square, and where it stops is its square. A pull (`to`: the point it is drawn to) goes no further than that point's square. A boss or a huge
// body, more than a square, is not moved (the agent's reading, §11.28). The game's own knock asks here first (js/combat.js applyKnockback, and the moves that shove by hand): true, the battle
// moves it and there is no knock of the game's own, which the battle would only ease back. Those of one frame move together, a square at a time each (_cbPushes, each frame of the turns), so
// one in front of another is not stopped by the square the other is leaving.
function cardBattlePush(t, dx, dy, tiles, to, own) {   // (own: a step of its own, a tactic card that steps its follower: not a push or a pull done to it)
    if (_cb.phase !== "on" || !t || t.dead || !_cb.slots || !_cb.slots.has(t) || _cb.out.has(t) || !(tiles > 0)) return false;
    if (_cbMissOn(t)) return false;   // (BY SPEED: nor does it push it: cardBattleMissed)
    { const T = _cbSpreadT(); if (T) T.moved.add(t); }   // (moved by the Secondary's own code: its own way stands, CARD_SPREAD_MOVES is not added)
    if (!own && typeof passivesPushRefuse === "function" && passivesPushRefuse(t, own)) { t.kbVX = 0; t.kbVY = 0; return true; }   // (JELLY BODY / ROOTED GROUND: not pushed, js/passives.js)
    if (t._cbBlock) return false;   // (BLOCKING, it holds its hex: §2.83)
    if (t._tsRoot) return false;   // (ROOTED, TAPROOT: it holds its hex, js/techsecond.js)
    if (own && typeof diceKitHeld === "function" && diceKitHeld(t)) return false;   // (SHUTS ON IT holds it: no step of its own, js/dicekits.js)
    if (!own && typeof diceKitStand === "function" && diceKitStand(t)) { t.kbVX = 0; t.kbVY = 0; return true; }   // (a golem's STANDING ORDER: nothing pushes it)
    if (!own && typeof gearFirm === "function" && gearFirm(t)) { t.kbVX = 0; t.kbVY = 0; return true; }   // (SURE FOOTING, gear: js/gearpieces.js)
    const less = !own && !t.isBoss && !(t.bodyR > 0) && (to || dx || dy) ? _cbSettled(t, tiles, to) : 0; if (less < 0) { t.kbVX = 0; t.kbVY = 0; return true; }   // (SETTLED WEIGHT: a GOLEM moved 1 hex less; nothing left, it holds, and no knockback for Instinct)
    if (!t.isBoss && !(t.bodyR > 0) && (to || dx || dy)) { const T0 = _cb.turn; (_cb.pushQ || (_cb.pushQ = [])).push({ rep: typeof repPushTag === "function" ? repPushTag() : null, job: !own && typeof comboWho === "function" ? comboWho() : null, t, dx, dy, less, own: !!own, n: Math.max(1, Math.ceil((typeof passivesPushTiles === "function" ? passivesPushTiles(_cb.turn && (_cb.turn.f || _cb.turn.a), tiles, to) : tiles) - 1e-6)), to: to ? cardHex(to[0], to[1]) : null, k: 0, by: own || !T0 ? null : T0.who === "act" ? T0.f : T0.who === "foe" ? T0.a : null });   /* (by: who pushes, for CRASHING WAVE) */ if (!own && (!to || t._cbPullAt !== _cb.turn)) { if (to) t._cbPullAt = _cb.turn; if (!_cbPushOwnSide(t)) instinctStatus(t, "knockback"); instinctJellyPushed(t); } }   /* (a step of its own is no knockback: no Instinct for anyone, 2026-12-20; it gave the other side a tick till then) */   // (a drag, a field's pull each frame of its turn, counts once a turn for Instinct: R4)
    t.kbVX = 0; t.kbVY = 0; return true;
}
function cardBattlePull(t, x, y, tiles, own) { return cardBattlePush(t, 0, 0, tiles, [x, y], own); }
// SETTLED WEIGHT (the owner, 2026-12-25, GOLEM's battle trait, of four the agent offered: "Pushes and pulls move a GOLEM 1 hex less, so a 1-hex push does nothing to it"; the 1 the
// agent's, PROVISIONAL): a push or a pull on a GOLEM (yours or a robot's form; js/cards.js EQUIP_FORM_SUBCLASS) moves it 1 hex less. 1: moved, a hex less (_cbPushes takes it off after a pull is
// held to its point); -1: nothing left of it, it holds its hex (no knockback, so no Instinct for it, as STANDING ORDER); 0: not a GOLEM. Its own steps are not pushes (cardBattlePush's own).
function _cbSettled(t, tiles, to) {
    if (!t || typeof equipSubclassOf !== "function" || equipSubclassOf(t) !== "golem") return 0;
    let n = Math.max(1, Math.ceil((typeof passivesPushTiles === "function" ? passivesPushTiles(_cb.turn && (_cb.turn.f || _cb.turn.a), tiles, to) : tiles) - 1e-6));
    if (to) { const s = _cb.slots.get(t), c0 = s ? cardHex(s.x, s.y) : null, c1 = cardHex(to[0], to[1]); if (c0) n = Math.min(n, Math.round(Math.hypot(c1[0] - c0[0], c1[1] - c0[1]))); }
    if (t._cbSettledAt !== (_cb.turn || _cb.round)) {   // (said once a turn: a field's pull asks each frame of its turn)
        t._cbSettledAt = _cb.turn || _cb.round; _cbLogAdd(_cbLogName(t) + " · SETTLED WEIGHT · " + (n <= 1 ? "NOT MOVED" : "MOVED 1 HEX LESS"), _cbSquad().indexOf(t) >= 0 ? "you" : "foe");
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "SETTLED WEIGHT", color: (typeof cardArtSpeciesColour === "function" && cardArtSpeciesColour("golem")) || "#aaa39b", size: 12, life: 55, vy: -0.04 });
    }
    return n <= 1 ? -1 : 1;
}
function _cbShoved(t) { if (t) t._cbShoveK = _cwRoundKey(); }   // (moved by someone else's push, pull or swap this round: BLINDSIDE)
// A CARD'S PULL THAT MOVED NOBODY says so and why, over the one it was for and in the log (the novice's play test, 2027-01-02, F67: twice his energy was spent, nothing moved and nothing told him). The rules are as they
// were: a creature that blocks holds its hex, a GOLEM is moved a hex less, a pull stops at whoever stands in its way or right beside the one who pulls. cardBattlePullCard: the pull as a card does it (_cbTcDo); looked at
// once the pushes of its moment are done (_cbPullSaid, _cbTurnTick). The words the agent's, PROVISIONAL
function cardBattlePullCard(t, x, y, tiles) { const s = _cb.slots && _cb.slots.get(t), at = s ? cardHexKey(s.x, s.y) : "", why = t && (t._cbBlock || t._tsRoot) ? "IT HOLDS ITS HEX" : ""; cardBattlePull(t, x, y, tiles); if (s) (_cb.pulls || (_cb.pulls = [])).push({ t, at, why }); }
function _cbPullSaid() {
    const L = _cb.pulls; if (!L || !L.length) return; _cb.pulls = [];
    for (const { t, at, why } of L) { const s = _cb.slots.get(t); if (!s || t.dead || !(t.health > 0) || _cb.out.has(t) || cardHexKey(s.x, s.y) !== at) continue;
        const w = "NOT PULLED \u00b7 " + (why || (typeof equipSubclassOf === "function" && equipSubclassOf(t) === "golem" ? "TOO HEAVY, OR THE WAY IS SHUT" : "THE WAY IS SHUT")); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y - 0.3, text: w, color: "#ffd0c8", size: 12, life: 110, vy: -0.03 }); _cbLogAdd(_cbLogName(t) + " \u00b7 " + w, _cb.foes.indexOf(t) >= 0 ? "you" : "foe"); }
}
function _cbPushes() {
    const Q = _cb.pushQ; if (!Q || !Q.length) return; _cb.pushQ = [];
    for (const q of Q) {   // (each one's line, from its square)
        const s = _cb.slots.get(q.t); if (!s) { q.n = 0; continue; } const c0 = cardHex(s.x, s.y); q.x0 = c0[0]; q.y0 = c0[1]; q.x = q.x0; q.y = q.y0;
        if (q.to) { q.dx = q.to[0] - q.x0; q.dy = q.to[1] - q.y0; q.n = Math.min(q.n, Math.round(Math.hypot(q.dx, q.dy))); }
        if (q.less) q.n = Math.max(0, q.n - q.less);   // (SETTLED WEIGHT, after a pull is held to its point: _cbSettled)
        const L = Math.hypot(q.dx, q.dy); if (!(L > 1e-6) || !(q.n > 0)) { q.n = 0; continue; } q.sx = q.dx / L; q.sy = q.dy / L;
    }
    for (let moved = true, pass = 0; moved && pass < 16; pass++) {
        moved = false;
        for (const q of Q) {
            const t = q.t; if (q.k >= q.n || !t || t.dead || _cb.out.has(t)) continue;
            const G = _cbGrid(t, true); if (!G) continue;
            let nx = q.x, ny = q.y, bd = -Infinity; if (q.to && cardHexKey(q.x, q.y) === cardHexKey(q.to[0], q.to[1])) { q.k = q.n; continue; }
            for (const c of cardHexNb(q.x, q.y)) { const v = q.to ? -Math.hypot(c[0] - q.to[0], c[1] - q.to[1]) : (c[0] - q.x) * q.sx + (c[1] - q.y) * q.sy; if (v > bd + 1e-9) { bd = v; nx = c[0]; ny = c[1]; } }   /* (a hex at a time: of the 6 round it, a push the one most along its line, a pull the one nearest the hex it is drawn to) */ if (!G.open(q.x, q.y, nx, ny)) continue;
            q.x = nx; q.y = ny; q.k++; moved = true; if (!q.own) _cbShoved(t); _cb.slots.set(t, { x: nx, y: ny }); _cbTrailAdd(t, nx, ny); if (typeof techSecondStep === "function") techSecondStep(t, [nx, ny]); if (typeof passivesStep === "function") passivesStep(t, [nx, ny]); if (typeof snareStep === "function" && snareStep(t, [nx, ny])) q.k = q.n;   // (SNARE's wire: hooked there, js/snare.js)   // (a TOXIC THREAD's trail, an ION ORB, goo: js/techsecond.js)
            const T = _cb.turn; if (T && (T.f === t || T.a === t) && T.anc) T.anc = [nx, ny];   // (in its own turn, a biter thrown off a jelly shield: held by its new square from now)
        }
    }
    for (const q of Q) if (q.by && q.n > 0 && q.k < q.n && q.t && !q.t.dead && !_cb.out.has(q.t)) { if (q.plow && typeof groundCrash === "function") groundCrash(q); _cbCrash(q); }   // (a push stopped short by a creature or a wall: DUSTJAW's BULLDOZE, js/groundmoves.js; CRASHING WAVE)
    if (typeof teamworkPushes === "function") teamworkPushes(Q);   // (GRUDGE HEAVY's 2nd card: js/teamwork.js)
    if (typeof comboPush === "function") for (const q of Q) comboPush(q);   // (FLUX's job: js/combos.js)
    if (typeof repPushed === "function") repPushed(Q);   // (js/reputation.js)
}
// is `a` doing its card on its turn, from its square? (js/npc.js: a Mage then shoots from there, near or far, and never backs off or walks in)
function cardBattleStands(a) { const T = _cb.turn; return !!T && !!a && _cb.phase === "on" && !!_cb.lay && T.who === "act" && T.f === a && !T.walk; }
// OVER LOW OBJECTS (§2.38; the owner, 2026-11-17: "considering that objects do have some sort of relationship to the battles, let's make it to where ranged attacks can go over objects if, you know,
// they don't exceed a certain height"; of two offered, "Card battles only"): a shot fired in the battle's room while its turns are on passes over every LOW object (waist high or less: js/facility.js
// FAC_LOW, a crate, a barrel, a desk, a barrier, a pump), cover too; a wall or a tall object (a crate stack, a console, a generator) still stops it. Out of a battle, and outside its room, the
// game's own cover rule (docs/COMBAT.md §8). `ox, oy`: where the shot was fired (js/facility.js facilityShotStop).
function cardBattleOverLow(ox, oy) {
    if (_cb.phase !== "on" || !_cb.turn || !_cb.lay || !_cb.lay.room || typeof facilityRoomIdAt !== "function") return false;
    return facilityRoomIdAt(ox, oy) === _cb.lay.room;
}
// A RETICLE ON EVERY ENEMY (§2.37; the owner, 2026-11-17: "The red blinking square like reticule thing is not locked on to anything. So we need to fix that to where it shows each enemy with one of
// those"): while a battle is on, the gun's corners (js/gunfire.js drawLockReticle: red, turning in and out) go round each of its enemies, where the 3D view draws it (the battle's camera is lower
// and turned: the 2D's own reckoning had put the gun's one set off its creature). The gun's own, and its locking-on corners (js/targeting.js), are not drawn while the battle or its camera is up.
// ON THE FLOOR THEY STAND ON (the owner, 2026-11-23: "In some card battles, the hit marker or the reticule is not correctly on top of the target whenever it's dragged over it"). The 3D view
// stands a body on its floor's own height (view3d/gameview.js `stand`: js/facilityplay.js facilityLiftPx, the lab's ground floor 0, the arena and the Sewers 61 px under it, the decks over
// it), and the view's screenOf and screenNow take a height from the lab's ground floor. Everything a battle lays on the picture asked them for height 0, or a body's own height: right in the
// lab's ground rooms, and in the arena 57 points up the screen from the creature it was for (its reticle, its bar's dot, its numbers, its lit square, a card's squares), and which
// enemy a dragged card was over was reckoned from that same wrong point, so over one creature it could light the one standing behind. cardBattleLift is the floor's height at a point, and every such place adds it (here; js/cardshapes.js; js/cardults.js). A square's four corners take its
// middle's (a square is flat); a scale is measured at one height. Build 2026-11-17cy.
function cardBattleLift(x, y) { return typeof facilityLiftPx === "function" && Number.isFinite(x) && Number.isFinite(y) ? facilityLiftPx(x, y) || 0 : 0; }
const _CB_CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
// WHAT STATE EVERYONE IS IN, ON THEIR BODIES (build 2026-11-17fb; the owner, 2026-11-30: "it's kind of confusing to know the state that everyone's in [...] if there's like a two-turn attack, the
// turn in which it's would be charging up, it has like an aura around it [...] whenever a creature is blocking during a turn, it should have a little holographic shield in front of it [...] those
// should permanently stay there for every single clip [...] turn after turn, it should always show that blocking symbol if the creature's blocking"; docs/CARD-BATTLES.md §2.88).
// Drawn every frame of a battle over the picture (with the reticles: the 3D view's and the 2D game's), for as long as the state lasts, whoever's turn it is:
//   a SHIELD   a hologram plate in front of a creature that blocks, on the side its nearest opponent is: yours blue (PERFECT BLOCK white, two rims; COUNTER gold), an enemy's red
//   an AURA    rings rising round a follower that is charging an attack, in its colour, a pip over it for each turn left; and round a FOCUSED one, gold, no pips
// cardBattleStateMarks is the list (the tests read it); _cbStateDraw paints it. The look and its sizes are the agent's.
const CARD_STATE_MARKS = { shield: "#4fd8ff", perfect: "#eaffff", counter: "#ffe733", foe: "#ff6a4a", focus: "#ffe733", team: "#5cf2a6" };   // (team: HOLD THE LINE's shield, CARD_BATTLE_TEAM's colour)
function cardBattleStateMarks() {
    const out = []; if (_cb.phase !== "on") return out;
    for (const f of _cbSquad()) { if (!f || f.dead || !(f.health > 0) || _cb.out.has(f)) continue;
        if (f._cbBlock) out.push({ u: f, kind: "shield", col: f._cbPerfect ? CARD_STATE_MARKS.perfect : f._cbCounter ? CARD_STATE_MARKS.counter : CARD_STATE_MARKS.shield, perfect: !!f._cbPerfect, mine: true });
        else if (f._cbTeamShield) out.push({ u: f, kind: "shield", col: CARD_STATE_MARKS.team, perfect: true, mine: true });   // (HOLD THE LINE: its next enemy hit nothing)
        const c = _cb.charge.get(f); if (c) out.push({ u: f, kind: "aura", col: _cbCol(f), left: Math.max(0, c.left), mine: true });
        else if (f._cbFocus > 1 || _cbStalkOn(f)) out.push({ u: f, kind: "aura", col: CARD_STATE_MARKS.focus, left: 0, mine: true }); }   // (STALK too: a bonus waiting on its next hit, THE PLAYTEST)
    for (const a of _cb.foes) if (_cbFoeOk(a) && a._cbBlock) out.push({ u: a, kind: "shield", col: CARD_STATE_MARKS.foe, perfect: false, mine: false });
    for (const a of _cb.foes) if (_cbFoeOk(a) && !a._cbBlock && a._cbTeamShield) out.push({ u: a, kind: "shield", col: CARD_STATE_MARKS.team, perfect: true, mine: false, team: true });   // (a Circuit robot's HOLD THE LINE: its forms SHIELDED, as yours are shown, till its next round; 2026-12-20)
    for (const a of _cb.foes) if (_cbFoeOk(a) && cardBattleTagged(a)) out.push({ u: a, kind: "aura", col: CARD_TAG.col, left: 0, mine: false, tag: true });   // (TAG TEAM's mark: FOCUS's aura in its own colour, round the enemy)
    for (const f of _cbSquad()) if (f && !f.dead && cardBattleTagged(f) && !out.some(m => m.u === f && m.kind === "aura")) out.push({ u: f, kind: "aura", col: CARD_TAG.col, left: 0, mine: true, tag: true });   // (a robot's TAG TEAM on one of yours)
    if (typeof battleGlow === "function") for (const g of battleGlow()) { const i = out.findIndex(m => m.u === g.u && m.kind === "aura"); if (i >= 0) out.splice(i, 1); out.push({ u: g.u, kind: "aura", col: g.col, left: 0, mine: g.mine, cards: true }); }   // (GLOW FROM ITS CARDS: js/montage.js)
    for (const L of cardBattleCoverLinks()) out.push({ u: L.from, to: L.to, kind: "link", col: CARD_STATE_MARKS.shield, hit: !!L.hit, mine: true });   // (COVER: a line from the one covering to each ally beside it)
    if (typeof circuitCardsLinks === "function") for (const L of circuitCardsLinks()) out.push({ u: L.from, to: L.to, kind: "link", col: CARD_STATE_MARKS.foe, hit: false, mine: false, setup: true });   // (A CIRCUIT ROBOT'S SETUP, 2026-12-20: its setter to the one it slowed, marked or pulled, from its turn to the round's end)
    // a shield faces its nearest opponent (in the world: the 3D view stands it on that side, view3d/fields.js)
    for (const m of out) { if (m.kind !== "shield") continue; const opp = m.mine ? _cb.foes.filter(_cbFoeOk) : _cbSquad().filter(_cbAlive); let bd = Infinity; m.dx = m.mine ? 1 : -1; m.dy = 0;
        m.off = m.mine ? 0.55 : m.u.bodyR > 0 ? m.u.bodyR + 0.55 : 1.05;   // (how far in front of it, in tiles: a creature's body is long, an ant's head half a tile ahead of its middle, so its shield stands clear of its face; the agent's)
        for (const o of opp) { const d = Math.hypot(o.x - m.u.x, o.y - m.u.y); if (d < bd && d > 0.01) { bd = d; m.dx = (o.x - m.u.x) / d; m.dy = (o.y - m.u.y) / d; } }
        if (bd < Infinity) m.off = Math.min(m.off, Math.max(0.5, bd - 0.5)); }   // (never as far as the one it faces: beside each other, it stands between them)
    return out;
}
function _cbStateDraw(V) {
    const M = cardBattleStateMarks(); if (!M.length || typeof ctx === "undefined" || typeof canvas === "undefined") return;
    const r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1, t = _cbF();
    const at = (u, up) => { if (V) { const L = cardBattleLift(u.x, u.y), top = typeof V.top === "function" ? V.top(u) : 22; return V.screenNow(u.x, u.y, L + top * up); } if (typeof _gunScreen === "function") { const p = _gunScreen(u); return [p.x, p.y + (0.5 - up) * 40 * k]; } return [NaN, NaN]; };
    const hex = (cx, cy, w, h) => { ctx.beginPath(); ctx.moveTo(cx - w * 0.5, cy - h * 0.28); ctx.lineTo(cx, cy - h * 0.5); ctx.lineTo(cx + w * 0.5, cy - h * 0.28); ctx.lineTo(cx + w * 0.5, cy + h * 0.2); ctx.lineTo(cx, cy + h * 0.5); ctx.lineTo(cx - w * 0.5, cy + h * 0.2); ctx.closePath(); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    for (const m of M) { const u = m.u; if (V && typeof V.has === "function" && !V.has(u) && !(typeof view3dDrawn2D === "function" && view3dDrawn2D(u))) continue;
        const p = at(u, 0), q = at(u, 1), c = at(u, 0.5); if (!Number.isFinite(p[0]) || !Number.isFinite(c[1])) continue; const H = Math.max(58 * k, Math.min(170 * k, Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.5));
        if (m.kind === "link") {   // COVER's link (2026-12-19): a dashed line of light at half their height from the one covering to the ally beside it, a diamond at each end; brighter and whole as the blow crosses it
            const d = m.to ? at(m.to, 0.5) : null; if (!d || !Number.isFinite(d[0]) || !Number.isFinite(d[1])) continue;
            ctx.lineCap = "round"; ctx.globalAlpha = 0.85; ctx.strokeStyle = "rgba(5,8,18,0.9)"; ctx.lineWidth = (m.hit ? 10 : 8) * k; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();   /* (a dark bed under it, so it reads over a pale floor and a dark body alike) */
            ctx.globalAlpha = m.hit ? 1 : 0.8 + 0.2 * Math.sin(t * 0.18); ctx.strokeStyle = m.hit ? "#ffffff" : m.col; ctx.lineWidth = (m.hit ? 6 : 4) * k; if (ctx.setLineDash) { ctx.setLineDash(m.hit ? [] : [10 * k, 8 * k]); ctx.lineDashOffset = -t * 0.6 * k; }
            ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke(); if (ctx.setLineDash) ctx.setLineDash([]);
            ctx.globalAlpha = 1; for (const e of [c, d]) { for (const [s, col] of [[11 * k, "rgba(5,8,18,0.9)"], [8 * k, m.hit ? "#ffffff" : m.col]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(e[0], e[1] - s); ctx.lineTo(e[0] + s, e[1]); ctx.lineTo(e[0], e[1] + s); ctx.lineTo(e[0] - s, e[1]); ctx.closePath(); ctx.fill(); } }
            continue; }
        if (V && m.kind === "shield") continue;   // (the 3D view stands a real shield in front of it: view3d/fields.js battleMarksMake; this flat one is the 2D game's)
        if (m.kind === "aura" && V) {   // (the 3D view's own rings: here only the pips for the turns left)
            ctx.globalAlpha = 0.95; ctx.fillStyle = m.col; for (let i = 0; i < m.left; i++) { const x = q[0] + (i - (m.left - 1) / 2) * 12 * k, y = q[1] - 16 * k, s = 4.5 * k; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); }
            continue; }
        if (m.kind === "aura") {   // rings rising from its feet, a soft column, pips for the turns left
            const R = H * 0.55; ctx.strokeStyle = m.col; ctx.lineCap = "round";   // (streaks coming up out of the floor round it, nearly upright, leaning out as they climb: the 3D view's, flat)
            for (let i = 0; i < 12; i++) { const ph = ((t * (0.016 + (i % 5) * 0.0025) + i * 0.618) % 1), sx = Math.cos(i * 2.4), x0 = p[0] + sx * R * (0.55 + 0.25 * ph), y0 = p[1] + Math.sin(i * 2.4) * R * 0.3 - ph * H * 0.95, L = H * (0.25 + (i % 4) * 0.08);
                ctx.globalAlpha = Math.sin(Math.PI * ph) * 0.9; ctx.lineWidth = (2.6 - 1.4 * ph) * k; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + sx * L * 0.14, y0 - L); ctx.stroke(); }
            ctx.globalAlpha = 0.3 + 0.1 * Math.sin(t * 0.2); ctx.fillStyle = m.col; ctx.beginPath(); ctx.ellipse(p[0], p[1], R * 0.9, R * 0.34, 0, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 0.95; ctx.fillStyle = m.col; for (let i = 0; i < m.left; i++) { const x = q[0] + (i - (m.left - 1) / 2) * 12 * k, y = q[1] - 16 * k, s = 4.5 * k; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); }
            continue; }
        // the shield: towards its nearest opponent on the screen
        let dx = m.mine ? 1 : -1, dy = 0, bd = Infinity; for (const o of (m.mine ? _cb.foes.filter(_cbFoeOk) : _cbSquad().filter(_cbAlive))) { const oc = at(o, 0.5); if (!Number.isFinite(oc[0])) continue; const d = Math.hypot(oc[0] - c[0], oc[1] - c[1]); if (d < bd && d > 1) { bd = d; dx = (oc[0] - c[0]) / d; dy = (oc[1] - c[1]) / d; } }
        const w = H * (0.42 + 0.26 * Math.abs(dy)), h = H * 0.92, cx = c[0] + dx * H * 0.5, cy = c[1] + dy * H * 0.32, fl = 0.85 + 0.15 * Math.sin(t * 0.21 + cx * 0.05);
        hex(cx, cy, w, h); const g = ctx.createLinearGradient(cx, cy - h / 2, cx, cy + h / 2); g.addColorStop(0, m.col); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.globalAlpha = 0.3 * fl; ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip(); ctx.globalAlpha = 0.28 * fl; ctx.strokeStyle = m.col; ctx.lineWidth = 1 * k; const step = 5 * k, off = (t * 0.4 * k) % step; for (let y = cy - h / 2 + off; y < cy + h / 2; y += step) { ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx + w, y); ctx.stroke(); } ctx.restore();   // (the hologram's lines, drifting down)
        ctx.globalAlpha = 0.95 * fl; ctx.strokeStyle = m.col; ctx.lineWidth = 2.5 * k; hex(cx, cy, w, h); ctx.stroke();
        ctx.globalAlpha = 0.6 * fl; ctx.lineWidth = 1.2 * k; hex(cx, cy, w * (m.perfect ? 0.72 : 0.55), h * (m.perfect ? 0.72 : 0.55)); ctx.stroke(); }
    ctx.restore();
}
function cardBattleAiming() { return cardBattleActive() || _cb.k > 0.0001; }
// WHAT A BATTLE LIGHTS ON ITS FLOOR, drawn on ctx in the canvas's pixels where the 3D view V has each hex now. The 3D view draws it into its floor layer, under the bodies (js/view3d.js
// _view3dBattleFloor; the owner, 2026-12-19: "the tile highlight is going above the creature drawings [...] Fix it"); cardBattleReticles draws it over the picture where the view could not
function cardBattleFloorDraw(V) {
    if (!V || typeof V.screenNow !== "function" || typeof ctx === "undefined" || _cb.phase === "black") return;
    if (typeof cardAuraDraw === "function") cardAuraDraw(V);   // (THE AURAS, js/cardfan.js: the hex of each creature a card in sight can be used on, a soft light; the owner, 2026-12-05)
    if (typeof cardUltDraw === "function") cardUltDraw(V);   // (the squares of an Ultimate's field while it lasts, faint: §2.65)
    if (typeof techSecondDraw === "function") techSecondDraw(V); if (typeof passivesDraw === "function") passivesDraw(V); if (typeof snareDraw === "function") snareDraw(V);   // (web thread, bomb ring; ember pickups till 2026-12-27)   // (the Technicians' zones: js/techsecond.js)
    if (typeof cardShapeDraw === "function") cardShapeDraw(V);   // (a card being dragged: its squares lit on the floor, §2.48; where a follower picked can walk)
    _cbMovePreviewDraw(V);   // (THE MOVE PREVIEW: a declared MOVE's clean hologram ribbon, 2026-12-23; in 3D the view draws it in the scene)
    _cbFoeTileDraw(V);   // (the enemy a dragged card is over: its square lit)
    if (typeof cardTileDraw === "function") cardTileDraw(V);   // (A CARD SET ON A CREATURE: the tile under it, both sides: js/cardtiles.js)
    _cbSparkDraw(V);   // (a MODIFY card's spark on its follower's hex: below)
    _cbWaveDraw(V);   // (a RESONANCE card's wave over the field: below)
}
// A MODIFY CARD'S SPARK (the owner, 2026-12-19: "It should have a digital flicker for modified card lay downs"; "The tile is affected by the digital spark"; once, as the card lands; of the three
// drafts, design/battle/laying/1-tile-spark.jpg: "I like pixel bursts", "I like the pixel dust"): the hex its follower stands on fills with flickering pixels, a few rising off its edges, for
// about half a second, then gone. Yours as a MODIFY card is laid (_cbTcPlace); a Circuit robot's form's as its MODIFY cards go on its hit (js/circuitcards.js circuitCardsSlot). Drawn with the
// floor's lit hexes, so in the 3D view under the bodies. THE AGENT'S, PROVISIONAL: the colour (the draft's digital cyan, not the card's), the half second and the numbers
const CARD_SPARK = { life: 32, col: "#3ff5ff", cols: ["#3ff5ff", "#3ff5ff", "#00b4ff", "#ffffff", "#1f86ff"], dark: "#06283a", px: 110, shards: 24 };
_cb.sparks = [];
function cardBattleSpark(u) {   // the spark on u's hex now: true when it was lit
    if (!u || _cb.phase !== "on" || typeof cardHex !== "function") return false; const q = _cbSq(u), h = cardHex(q[0], q[1]); if (!h || !Number.isFinite(h[0]) || !Number.isFinite(h[1])) return false;
    _cb.sparks.push({ x: h[0], y: h[1], at: _cbF(), seed: (_cb.sparks.length * 37 + Math.round(h[0] * 13 + h[1] * 7)) % 1000 }); if (_cb.sparks.length > 8) _cb.sparks.shift(); return true;
}
function cardBattleSparks() { const f0 = _cbF(); return _cb.sparks.filter(s => f0 - s.at < CARD_SPARK.life).map(s => ({ x: s.x, y: s.y, age: f0 - s.at })); }   // (for the tests)
function _cbSparkDraw(V) {
    if (!_cb.sparks.length) return; const f0 = _cbF(), S = CARD_SPARK; _cb.sparks = _cb.sparks.filter(s => f0 - s.at >= 0 && f0 - s.at < S.life); if (!_cb.sparks.length) return;
    const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };   // (the same pixels for the same spark and moment: no Math.random in the drawing)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    for (const s of _cb.sparks) {
        const L = cardBattleLift(s.x, s.y), P = cardHexCorners(s.x, s.y, 0.04).map(c => V.screenNow(c[0], c[1], L)), C = V.screenNow(s.x, s.y, L); if (!C || !P.every(c => c && Number.isFinite(c[0]) && Number.isFinite(c[1]))) continue;
        let R = 0; for (const c of P) R = Math.max(R, Math.hypot(c[0] - C[0], c[1] - C[1])); if (!(R > 2)) continue;
        const t = (f0 - s.at) / S.life, env = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88, tick = Math.floor((f0 - s.at) / 2), path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 6; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };
        path(); ctx.globalAlpha = (0.22 + (t < 0.2 ? 0.4 * (1 - t / 0.2) : 0)) * env; ctx.fillStyle = S.col; ctx.fill();   // (the hex washed in its light, a flash as it lands)
        ctx.globalAlpha = 0.3 * env; ctx.strokeStyle = S.col; ctx.lineWidth = Math.max(5, R * 0.2); ctx.stroke();   // (a wide faint stroke for its glow: no shadowBlur, too dear on an old iPad, tests/effects.js)
        ctx.globalAlpha = 0.5 * env; ctx.strokeStyle = S.dark; ctx.lineWidth = Math.max(2.5, R * 0.06); ctx.stroke(); ctx.globalAlpha = env; ctx.strokeStyle = S.col; ctx.lineWidth = Math.max(1.5, R * 0.035); ctx.stroke();   // (its rim, dark under bright: it reads on the pale floor)
        // THE PIXELS: squares snapped to a grid, flickering every other frame, most of them toward the rim (the body stands on the middle) and drifting out past it as the spark fades
        const g = Math.max(2.5, R * 0.07), n = Math.round(S.px * (1 - 0.4 * t)), sh = g * 0.35;
        for (let i = 0; i < n; i++) { const k = s.seed + tick * 131 + i, e = Math.floor(rnd(i + 0.25, k) * 6) % 6, u = rnd(i, k), A = P[e], B = P[(e + 1) % 6], q = (0.5 + 0.6 * rnd(i + 0.5, k)) * (1 + 0.45 * t * rnd(i + 0.35, s.seed));
            const x = C[0] + q * (A[0] + (B[0] - A[0]) * u - C[0]), y = C[1] + q * (A[1] + (B[1] - A[1]) * u - C[1]), sz = g * (0.9 + 1.0 * rnd(i + 0.75, k)), X = Math.round(x / g) * g - sz / 2, Y = Math.round(y / g) * g - sz / 2, al = env * (0.45 + 0.55 * rnd(i + 0.6, k));
            ctx.globalAlpha = al * 0.45; ctx.fillStyle = S.dark; ctx.fillRect(X + sh, Y + sh, sz, sz);   // (a pixel's shadow: its edge on the pale floor)
            ctx.globalAlpha = al; ctx.fillStyle = S.cols[Math.floor(rnd(i + 0.9, k) * S.cols.length) % S.cols.length]; ctx.fillRect(X, Y, sz, sz); }
        ctx.lineWidth = Math.max(1, g * 0.35);   // THE DUST rising off its edges, each with a faint trail
        for (let i = 0; i < S.shards; i++) { const e = Math.floor(rnd(i, s.seed + 7) * 6) % 6, u = rnd(i + 0.3, s.seed + 7), A = P[e], B = P[(e + 1) % 6], x = A[0] + (B[0] - A[0]) * u, y0 = A[1] + (B[1] - A[1]) * u, up = (0.15 + 0.85 * t) * R * (0.4 + 0.9 * rnd(i + 0.6, s.seed + 7)), sz = g * (0.7 + 0.6 * rnd(i + 0.8, s.seed));
            ctx.globalAlpha = env * 0.3; ctx.strokeStyle = S.col; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - up); ctx.stroke();
            ctx.globalAlpha = env * (0.55 + 0.45 * rnd(i + 0.1, s.seed + tick)); ctx.fillStyle = (i % 3) ? S.col : "#ffffff"; ctx.fillRect(x - sz / 2, y0 - up - sz / 2, sz, sz); }
    }
    ctx.restore();
}
// THE RESONANCE WAVE (the owner, 2026-12-19, §9.36: "same for resonance cards the whole field gets a digital wave"; the drafts, design/battle/laying/2a-resonance-wave.jpg and 2b-resonance-round.jpg,
// approved: "Yes, build them"): a RESONANCE card put on the field (cardBattleResonancePlay) sends a digital wave out over every hex of the field from the one who played it: each hex lights as the
// front passes, a bright rim and flickering pixels, then fades behind it; about a second to the far edge; in the card's element's colour (WARP FIELD flux purple; RESONANCE.col for a card of none).
// While it lasts, each of your rounds begins with a smaller one, fainter, out to about 3 hexes from the one who played it, a reminder it is still on (cardBattleRoundWave). Drawn with the floor's lit
// hexes, under the bodies. THE AGENT'S, PROVISIONAL: the numbers (frames at 60 a second; hexes as the floor's units).
const RESONANCE_WAVE = { life: 70, reach: 0.72, band: 1.8, edge: 0.45, fill: 0.32, px: 9, round: { life: 56, out: 3, k: 0.5 } };   // (reach: the share of its life the front takes to the far edge; band: hexes behind the front still lit)
_cb.waves = [];
function _cbWave(by, col, small) {   // a wave from by's hex now: true when it was started
    if (!by || _cb.phase !== "on" || typeof cardHex !== "function" || typeof cardHexRoom !== "function") return false; const q = _cbSq(by), h = cardHex(q[0], q[1]); if (!h || !Number.isFinite(h[0])) return false;
    const H = cardHexRoom(), cells = H && H.cells ? H.cells : []; let far = 0; for (const c of cells) far = Math.max(far, Math.hypot(c[0] - h[0], c[1] - h[1]));
    const W = RESONANCE_WAVE, out = small ? W.round.out : far; _cb.waves.push({ x: h[0], y: h[1], at: _cbF(), col: col || RESONANCE.col, out, life: small ? W.round.life : W.life, k: small ? W.round.k : 1, small: !!small, seed: (_cb.waves.length * 53 + Math.round(h[0] * 11 + h[1] * 5)) % 1000 });
    if (_cb.waves.length > 4) _cb.waves.shift(); return true;
}
function cardBattleRoundWave() { const R = _cb.res; return !!R && _cbAlive(R.by) ? _cbWave(R.by, R.col, true) : false; }   // (your round begins: the smaller one, while it lasts)
function cardBattleWaves() { const f0 = _cbF(); return _cb.waves.filter(w => f0 - w.at < w.life).map(w => ({ x: w.x, y: w.y, col: w.col, small: w.small, out: w.out, age: f0 - w.at })); }   // (for the tests)
function _cbWaveDraw(V) {
    if (!_cb.waves.length) return; const f0 = _cbF(), W = RESONANCE_WAVE; _cb.waves = _cb.waves.filter(w => f0 - w.at >= 0 && f0 - w.at < w.life); if (!_cb.waves.length) return;
    const H = typeof cardHexRoom === "function" ? cardHexRoom() : null, cells = H && H.cells ? H.cells : []; if (!cells.length) return;
    const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    for (const w of _cb.waves) {
        const t = (f0 - w.at) / w.life, front = (w.out + 0.5) * Math.min(1, t / W.reach) + 0.25, tail = 1 - Math.max(0, (t - W.reach) / (1 - W.reach)), tick = Math.floor((f0 - w.at) / 2);   // (tail: the last of it fading as the front has gone)
        cells.forEach((c, ci) => {
            const d = Math.hypot(c[0] - w.x, c[1] - w.y); if (d > w.out + 0.5) return; const behind = front - d; if (behind < 0 || behind > W.band) return;
            const a = w.k * tail * (behind < W.edge ? 1 : 1 - (behind - W.edge) / (W.band - W.edge)), L = cardBattleLift(c[0], c[1]), P = cardHexCorners(c[0], c[1], 0.05).map(p => V.screenNow(p[0], p[1], L)), C = V.screenNow(c[0], c[1], L);
            if (!(a > 0.01) || !C || !P.every(p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]))) return;
            let R = 0; for (const p of P) R = Math.max(R, Math.hypot(p[0] - C[0], p[1] - C[1])); if (!(R > 2)) return;
            ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 6; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath();
            ctx.globalAlpha = a * W.fill * (behind < W.edge ? 1.5 : 1); ctx.fillStyle = w.col; ctx.fill();   // (the hex washed in its colour, brightest on the front)
            ctx.globalAlpha = a * (behind < W.edge ? 1 : 0.55); ctx.strokeStyle = behind < W.edge ? "#ffffff" : w.col; ctx.lineWidth = Math.max(1.2, R * (behind < W.edge ? 0.05 : 0.03)); ctx.stroke();   // (its rim: white on the front, its colour behind)
            if (behind > W.band * 0.7) return; const g = Math.max(2, R * 0.065);   // (the pixels: squares snapped to a grid, flickering every other frame, near the front)
            for (let i = 0; i < W.px; i++) { const k = w.seed + ci * 17 + tick * 131 + i, e = Math.floor(rnd(i + 0.25, k) * 6) % 6, u = rnd(i, k), A = P[e], B = P[(e + 1) % 6], q = 0.2 + 0.8 * rnd(i + 0.5, k);
                const x = C[0] + q * (A[0] + (B[0] - A[0]) * u - C[0]), y = C[1] + q * (A[1] + (B[1] - A[1]) * u - C[1]), sz = g * (0.8 + rnd(i + 0.75, k));
                ctx.globalAlpha = a * (0.4 + 0.6 * rnd(i + 0.6, k)); ctx.fillStyle = rnd(i + 0.9, k) < 0.3 ? "#ffffff" : w.col; ctx.fillRect(Math.round(x / g) * g - sz / 2, Math.round(y / g) * g - sz / 2, sz, sz); }
        });
    }
    ctx.restore();
}
function cardBattleReticles() {
    if (!cardBattleAiming()) return false;
    if (typeof ctx === "undefined" || typeof canvas === "undefined" || !cardBattleActive() || _cb.phase === "black") return true;
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null, pulse = 3 * Math.sin(_cbF() * 0.15);
    if (V && !(typeof view3dBattleFloorDrawn === "function" && view3dBattleFloorDrawn())) cardBattleFloorDraw(V);   // (the floor's lit hexes: in the 3D view's floor layer, under the bodies, js/view3d.js; here over the picture only where it could not)
    _cbStateDraw(V);   // (who blocks, who charges: on their bodies, every frame of the battle)
    if (typeof elSeenDraw === "function") elSeenDraw(V);   // (what each element's mark on the field is worth, in words: js/elementseen.js)
    _cbMoveGhostFallbackDraw(V);   // (THE MOVE PREVIEW's glass silhouette where the view has no body to ghost, 2026-12-23)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = "#ff4a3a"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.globalAlpha = 0.9;
    for (const a of _cb.foes) {
        if (!_cbFoeOk(a) || a.showcase || a.showcaseDummy) continue;   // (THE CATALOG'S STAGE: no marks and no bar on its two, js/showcase.js)
        let x, y, r = 26;
        if (V) { if (typeof V.has === "function" && !V.has(a) && !(typeof view3dDrawn2D === "function" && view3dDrawn2D(a))) continue;   // (a body the view draws, or one drawn in 2D over the picture: js/view3d.js _view3dBattle2D)
            const top = typeof V.top === "function" ? V.top(a) : 22, L = cardBattleLift(a.x, a.y), p = V.screenNow(a.x, a.y, L), q = V.screenNow(a.x, a.y, L + top), e = V.screenNow(a.x + 1, a.y, L); x = (p[0] + q[0]) / 2; y = (p[1] + q[1]) / 2;   // (L: its floor's height, cardBattleLift)
            r = Math.max(22, Math.min(80, 0.8 * top * Math.hypot(e[0] - p[0], e[1] - p[1]) / ((typeof TILE_W !== "undefined" ? TILE_W : 64) * Math.SQRT2) + 8)); }   // (round its body as the picture draws it, a tank's as a scout's: its width, px of the game's drawing, at the floor's scale there; the agent's)
        else if (typeof _gunScreen === "function") { const p = _gunScreen(a); x = p.x; y = p.y; }
        else continue;
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        const R = r + pulse, k = Math.max(8, R * 0.35);
        for (const [sx, sy] of _CB_CORNERS) { ctx.beginPath(); ctx.moveTo(x + sx * R, y + sy * (R - k)); ctx.lineTo(x + sx * R, y + sy * R); ctx.lineTo(x + sx * (R - k), y + sy * R); ctx.stroke(); }
        if (V) _cbGroundBar(V, a);
    }
    if (_cbPinQ.length) { const y = u => { const p = V.screenNow(u.x, u.y, cardBattleLift(u.x, u.y)); return p ? p[1] : 0; }; _cbPinQ.sort((p, q) => y(p) - y(q)); for (const u of _cbPinQ) _cbPinLabel(V, u); _cbPinQ.length = 0; }   // (THE PINS' LABELS, far to near: a nearer one over a farther one, §2.96)
    if (V) instinctTellDraw(V);   // (the creature a MOVE is dragged for: "!" or "?")
    ctx.restore(); return true;
}
// ITS HEALTH, A CALLOUT (the owner, 2026-11-18: first "the health bars are visible somehow on the ground near each enemy", then "a more 3D looking health bar that kind of like has a line drawn
// from the creature into a 2D health bar that floats atop to the side"): over each enemy of the battle, up and to its side (the side away from the middle of the screen, so they spread out), a
// raised bar (a slanted face with a darker underside and a light top edge: red its health left, from the left, dark what it has lost, its numbers over it); a line from a dot on the creature rises
// to it and runs along under it. It goes where the creature goes. Sizes the agent's (CARD_BATTLE.hpBar, screen points).
function _cbBarGeom(V, a) {
    const B = CARD_BATTLE.hpBar, r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1;
    const top = typeof V.top === "function" ? V.top(a) : 22, p = V.screenNow(a.x, a.y, cardBattleLift(a.x, a.y) + top * 0.55); if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null;
    const side = p[0] < canvas.width / 2 ? -1 : 1, w = B.w * k, h = B.h * k, ex = p[0] + side * B.out * k, ey = p[1] - B.up * k;
    return { B, k, p, side, w, h, d: B.depth * k, sk: B.slant * k, ex, ey, x0: side > 0 ? ex : ex - w, y0: ey - h };
}
// the health a creature's bar shows: what its numbers have brought it to as they land (eased), not yet what the blow did; the piece just lost flashes pale
function _cbShown(a) {
    const S = _cbHp.get(a), hp = Math.max(0, a.health); if (!S) return { v: hp, chip: 0 };
    if (!_cbNums.size || ![..._cbNums.values()].some(n => n.unit === a && !n.landed)) S.want = hp;   // (nothing on its way: the bar goes to the health it has)
    S.v += (Math.min(S.want, S.v) - S.v) * 0.25; if (Math.abs(S.v - S.want) < 0.05) S.v = S.want; if (S.chipT > 0) S.chipT--;
    if (S.v <= hp + 0.05 && S.chipT <= 0 && S.want <= hp) _cbHp.delete(a);
    return { v: S.v, chip: S.chipT > 0 ? S.chipFrom : 0 };
}
function _cbGroundBar(V, a) {
    if (CARD_BATTLE.look === "pin" && _cbPin.has(a)) { _cbPinQ.push(a); return; }   // (AN ENEMY ON A PIN, §2.96: the 3D view stands its pin, view3d/fields.js; here its label. One the view has no pin for, a body it does not draw: the floor's bar)
    if (CARD_BATTLE.look !== "callout") { _cbFloorBar(V, a); return; }   // (the 2D battle's bar on the floor: build 2026-11-17kf)
    const G = _cbBarGeom(V, a); if (!G) return;
    const { B, k, p, side, w, h, d, sk, ex, ey, x0, y0 } = G, mx = a.maxHealth || 1, sh = _cbShown(a), k1 = Math.max(0, Math.min(1, sh.v / mx)), kc = Math.max(k1, Math.min(1, sh.chip / mx));
    const face = (x, y, ww, hh) => { ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + ww + sk, y); ctx.lineTo(x + ww, y + hh); ctx.lineTo(x, y + hh); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = 0.95;
    // the line: a dot on the creature, up at a slant, then along under the bar
    const line = () => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(ex - side * B.run * k, ey); ctx.lineTo(ex + side * w * 0.6, ey); ctx.stroke(); };
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(5,8,16,0.85)"; ctx.lineWidth = 4 * k; line(); ctx.strokeStyle = "#ff8a6a"; ctx.lineWidth = 1.8 * k; line();   // (a dark edge under a bright core: seen on a light floor and a dark one)
    ctx.beginPath(); ctx.arc(p[0], p[1], 3.5 * k, 0, Math.PI * 2); ctx.fillStyle = "rgba(5,8,16,0.85)"; ctx.fill(); ctx.beginPath(); ctx.arc(p[0], p[1], 2.2 * k, 0, Math.PI * 2); ctx.fillStyle = "#ffd2c8"; ctx.fill();
    // the bar: its underside (depth), its face, the piece just lost (pale), its health, its top edge
    face(x0, y0 + d, w, h); ctx.fillStyle = "#3a0d08"; ctx.fill();
    face(x0, y0, w, h); ctx.fillStyle = "#0b1020"; ctx.fill();
    if (kc > k1) { face(x0, y0, w * kc, h); ctx.fillStyle = "#ffe6dc"; ctx.fill(); }
    if (k1 > 0) { face(x0, y0, w * k1, h); const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, "#ff8a5a"); g.addColorStop(0.45, "#ff4a1c"); g.addColorStop(1, "#b8260c"); ctx.fillStyle = g; ctx.fill(); }
    face(x0, y0, w, h); ctx.strokeStyle = "rgba(255,235,228,0.9)"; ctx.lineWidth = 1.2 * k; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 + sk + 1.5 * k, y0 + 1.5 * k); ctx.lineTo(x0 + sk + w * Math.max(k1, 0.02) - 1.5 * k, y0 + 1.5 * k); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1 * k; ctx.stroke();
    // its numbers, over the bar (the health shown)
    ctx.font = "italic 900 " + Math.round(B.font * k) + "px system-ui, sans-serif"; ctx.textAlign = side > 0 ? "left" : "right"; ctx.textBaseline = "bottom";
    const tx = side > 0 ? x0 + sk : x0 + w + sk, ty = y0 - 2 * k, txt = Math.max(0, Math.round(sh.v)) + "/" + Math.round(a.maxHealth || 0);
    ctx.lineWidth = 3 * k; ctx.strokeStyle = "rgba(5,8,16,0.9)"; ctx.strokeText(txt, tx, ty); ctx.fillStyle = "#fff"; ctx.fillText(txt, tx, ty);
    ctx.restore();
}
// ── THE 2D BATTLE'S WORDS AND BARS ON THE 3D FLOOR (build 2026-11-17kf; CARD_BATTLE.look "floor") ──
// The floor's own frame at (x, y) where the 3D view draws it: the 2D's floor writing (js/battleview.js: local x running up and to the right on the screen, along the floor; local y across it, towards the
// camera; a unit 1/60 of a tile) answered by the camera. P: the point on the screen; ju, jv: the screen's step for one unit of local x, of local y; dn: the floor's direction (a tile long) that runs down
// the screen, towards the camera; s: the floor's scale against the 2D's (a tile 67 px along its side there). Null where the camera cannot say.
function _cbFloor(V, x, y) {
    const L = cardBattleLift(x, y), P = V.screenNow(x, y, L), X = V.screenNow(x + 1, y, L), Y = V.screenNow(x, y + 1, L);
    if (!P || !X || !Y || !Number.isFinite(P[0] + P[1] + X[0] + X[1] + Y[0] + Y[1])) return null;
    const a = X[0] - P[0], b = X[1] - P[1], c = Y[0] - P[0], d = Y[1] - P[1], det = a * d - b * c; if (Math.abs(det) < 1e-6) return null;
    const dir = (sx, sy) => { const wx = (d * sx - c * sy) / det, wy = (a * sy - b * sx) / det, n = Math.hypot(wx, wy) || 1; return [wx / n, wy / n]; };   // the floor's way whose picture runs along (sx, sy)
    const J = w => [a * w[0] + c * w[1], b * w[0] + d * w[1]], u = dir(1, -0.5), ju = J(u); let jv = J([-u[1], u[0]]);
    if (ju[0] * jv[1] - ju[1] * jv[0] < 0) jv = [-jv[0], -jv[1]];   // (across it the way that does not mirror it)
    const W = typeof TILE_W !== "undefined" ? TILE_W : 60, H = typeof TILE_H !== "undefined" ? TILE_H : 30;
    return { P, ju: [ju[0] / W, ju[1] / W], jv: [jv[0] / W, jv[1] / W], dn: dir(0, 1), s: Math.hypot(ju[0], ju[1]) / Math.hypot(W, H) };
}
function _cbOnFloor(F, at, fn) { ctx.save(); ctx.setTransform(F.ju[0], F.ju[1], F.jv[0], F.jv[1], at[0], at[1]); try { fn(); } finally { ctx.restore(); } }
// a point `ahead` tiles in front of (x, y), towards the camera, and the floor's frame there
function _cbAhead(V, x, y, ahead) { const F0 = _cbFloor(V, x, y); if (!F0) return null; const F = _cbFloor(V, x + F0.dn[0] * ahead, y + F0.dn[1] * ahead); return F; }
// AN ENEMY'S HEALTH, ON THE FLOOR IN FRONT OF IT (the 2D battle's, js/battleview.js battleFloorBar): what its numbers have brought it to as they land (_cbShown), the piece just lost pale; a number
// landing shakes it a little
function _cbFloorBar(V, a) {
    if (typeof uniformOn === "function" && uniformOn()) { uniHeadBar(V, a); return; }   // (THE UNIFORM BATTLE SCREEN: a small health bar over it only, js/battleui.js)
    const F = _cbAhead(V, a.x, a.y, CARD_BATTLE.floorLook.ahead); if (!F || typeof battleFloorBar !== "function") return;
    const mx = a.maxHealth || 1, sh = _cbShown(a), f = Math.max(0, Math.min(1, sh.v / mx)), chip = Math.max(f, Math.min(1, sh.chip / mx)), S = _cbHp.get(a), j = S && S.hitAt ? _cbF() - S.hitAt : 1e9, K = typeof BATTLE_VIEW !== "undefined" ? BATTLE_VIEW.num.shake : 6;
    const I = _cb.idle, fade = I && I.a > 0 ? 1 - I.a : 1; if (fade < 0.02) return;   // (THE IDLE CAMERA down near the ground: the floor's bars go while it is in, lying flat they would be long smears)
    _cbOnFloor(F, F.P, () => { if (j >= 0 && j < K) ctx.translate(Math.sin(j * 2.6) * 1.2 * (1 - j / K), 0); ctx.globalAlpha = 0.95 * fade; battleFloorBar(a, f, chip, null, CARD_BATTLE.floorLook); });
}
// where an enemy's bar will be cut once a number of `val` lands: on the screen, and the floor's frame there
function _cbCut(V, u, val) {
    const F = _cbAhead(V, u.x, u.y, CARD_BATTLE.floorLook.ahead); if (!F) return null;
    const S = _cbHp.get(u), L = CARD_BATTLE.floorLook.len || BATTLE_VIEW.bar.len, cut = Math.max(0, Math.min(1, ((S ? S.want : u.health) - val) / (u.maxHealth || 1))), lx = -L / 2 + L * cut;
    return { F, at: [F.P[0] + F.ju[0] * lx, F.P[1] + F.ju[1] * lx] };
}
// ── AN ENEMY'S NAME AND HEALTH ON A PIN (build 2026-11-17ks; CARD_BATTLE.look "pin"; docs/CARD-BATTLES.md §2.96) ──
// The owner, 2026-12-13: "Let's do something where there's a fine pin like element that connects the back of the creature to a sort of straight line that draws the title of the creature and
// the health bar in a horizontal fashion with elemental or status indicators, and make the prime initiative to be not to interfere with the other creatures in the formation" (an upright bar on
// the back side of its hex, tried in pictures the same day, scrapped: "scrap what I said about the vertical bar in general").
// Each enemy has a fine pin: a thin stem rising from behind its body (the 3D view's, view3d/fields.js battlePinsMake, so its body hides its foot) to its head in the air, its element's badge.
// From the badge a straight line runs level to one side: the line is its health bar (red from the pin out, the piece just lost pale), its name over it, its conditions hanging under its far end.
// WHERE IT GOES (the first rule: never over the others in the formation): each label can go to the right or to the left of its pin, at four heights; all the enemies' are chosen together, the
// set that covers the least of every fighter's body (yours, the cube, the enemies, its own) and of each other, and keeps in the open part of the screen; when two sets are as good, the lower
// and the sides they were on. A label moves only for a clearly better set, so it does not flicker; its pin eases up or down to it.
const _cbPin = new Map(), _cbPinQ = [];   // an enemy → { side: 1 right, -1 left; lvl: its height's step; h: its pin's top, tiles over the floor (eased); f, chip: the health shown; at: the frame }
let _cbPinAt = -1;
// px up the screen a tile of height, as the 3D view has it (view3d/gameview.js UPX)
function _cbUpx() { const W = typeof TILE_W !== "undefined" ? TILE_W : 60, H = typeof TILE_H !== "undefined" ? TILE_H : 30; return W * Math.SQRT2 * Math.cos(Math.asin(H / W)); }
// its pin's foot: behind its body (the floor's way up the screen, from its middle), part way up it; tiles
// a body's size in tiles, { h: its height, r: its half breadth }: the 3D view's measure of the body drawn (view3d/gameview.js size), else the game's guess; eased once a frame, so a body
// that bobs or swells (a hit, a hover) does not move its label, and every ask in a frame gets the same
const _cbSize = new WeakMap();
function _cbBodySize(V, a) {
    const f0 = _cbF(); let S = _cbSize.get(a); if (S && S.f === f0) return S;
    const m = V && typeof V.size === "function" ? V.size(a) : null, w = m && m.h > 0 && m.r > 0 ? m : { h: (V && typeof V.top === "function" ? V.top(a) : 22) / _cbUpx(), r: Math.max(0.32, (a.bodyR || 0.4) * 0.85) };
    if (!S || !(f0 > S.f) || f0 - S.f > 30) { S = { h: w.h, r: w.r, f: f0 }; _cbSize.set(a, S); return S; }
    S.h += (w.h - S.h) * 0.04; S.r += (w.r - S.r) * 0.04; S.f = f0; return S;
}
function _cbPinFoot(V, a) {
    const F = _cbFloor(V, a.x, a.y), C = CARD_BATTLE.pin, B = _cbBodySize(V, a), top = B.h, r = Math.max(0.08, Math.min(0.35, B.r * C.back));
    const b = F ? [-F.dn[0], -F.dn[1]] : [0, -1]; return { x: a.x + b[0] * r, y: a.y + b[1] * r, h: top * C.foot, top };
}
// the floor's way to the right on the screen at (x, y) (L: the floor's height there, px), a tile long; null where the camera cannot say
function _cbScreenRight(V, x, y, L) {
    const O = V.screenNow(x, y, L), E1 = V.screenNow(x + 1, y, L), E2 = V.screenNow(x, y + 1, L); if (!O || !E1 || !E2) return null;
    const a = E1[0] - O[0], b = E2[0] - O[0], c = E1[1] - O[1], d = E2[1] - O[1], det = a * d - b * c; if (!(Math.abs(det) > 1e-9)) return null;
    const vx = d / det, vy = -c / det, n = Math.hypot(vx, vy); return n > 0 && Number.isFinite(n) ? [vx / n, vy / n] : null;
}
// its pin's top on the floor's plan, the pin at height h (tiles) leaning `l` of the way to the right (1) or the left (-1) of the screen, `lean` from upright
function _cbPinTopAt(V, a, ft, h, l) {
    const R = _cbScreenRight(V, ft.x, ft.y, cardBattleLift(a.x, a.y)), d = Math.max(0, h - ft.h) * Math.tan((CARD_BATTLE.pin.lean || 0) * Math.PI / 180) * (Number.isFinite(l) ? l : 0);
    return R ? [ft.x + R[0] * d, ft.y + R[1] * d] : [ft.x, ft.y];
}
// its label's shape on the screen with its pin's top at height h (tiles), on `side` (1 right, -1 left), its pin leaning `l` of the way (side when not given); null where the camera cannot say
function _cbPinGeo(V, a, side, h, l) {
    const C = CARD_BATTLE.pin, ft = _cbPinFoot(V, a), L = cardBattleLift(a.x, a.y), T = _cbPinTopAt(V, a, ft, h, l === undefined ? side : l), P = V.screenNow(T[0], T[1], L + h * _cbUpx()), F = V.screenNow(ft.x, ft.y, L + ft.h * _cbUpx()), O = V.screenNow(a.x, a.y, L), E1 = V.screenNow(a.x + 1, a.y, L), E2 = V.screenNow(a.x, a.y + 1, L);
    if (!P || !F || !O || !E1 || !E2 || !Number.isFinite(P[0] + P[1] + F[0] + F[1] + O[0] + O[1] + E1[0] + E1[1] + E2[0] + E2[1])) return null;
    const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1;
    const tile = Math.max(Math.hypot(E1[0] - O[0], E1[1] - O[1]), Math.hypot(E2[0] - O[0], E2[1] - O[1])), px = Math.max(C.font[0] * k, Math.min(C.font[1] * k, tile * C.font[2]));
    const q = px * 0.72, bar = Math.max(3 * k, px * 0.36), len0 = Math.max(C.len[0] * k, Math.min(C.len[1] * k, tile * C.len[2])), len = typeof fxPinLen === "function" ? fxPinLen(a, len0, C.len[1] * k * 1.12, px, k) : len0, b0 = P[0] + side * q * 0.95, b1 = b0 + side * len;
    const m = typeof statusLookMask === "function" ? statusLookMask(a) : 0, iq = q * 0.62, gl = typeof glassOn === "function" && glassOn() ? CB_PIN_GLASS : null;
    if (gl) {   // (THE GLASS LOOK: the label a glass slab round its name and line, from the badge out; its conditions under it)
        const sl = [Math.min(P[0], b1 + side * gl.pad * k), P[1] - bar / 2 - 3 * k - px * 1.05 - gl.top * k, Math.max(P[0], b1 + side * gl.pad * k), P[1] + bar / 2 + gl.foot * k], fx = typeof fxPinH === "function" ? fxPinH(a, px, k) : 0, below = Math.max(fx, m ? iq * 2 : 0), under = below ? sl[3] - P[1] + 2 * k + below : sl[3] - P[1];   // (fx: THE EFFECT MARKS' row under the slab, js/effectmarks.js)
        return { P, F, k, px, q, bar, len, b0, b1, side, m, iq, fx, slab: sl, rect: [Math.min(P[0] - q, sl[0]), Math.min(P[1] - q, sl[1]), Math.max(P[0] + q, sl[2]), P[1] + Math.max(q * 0.9, under)] }; }
    const under = m ? bar / 2 + 2 * k + iq * 2 : bar / 2;
    return { P, F, k, px, q, bar, len, b0, b1, side, m, iq, rect: [Math.min(P[0] - q, b1), P[1] - bar / 2 - 3 * k - px * 1.05, Math.max(P[0] + q, b1), P[1] + Math.max(q * 0.9, under)] };
}
const _cbPinTop = (a, lvl, top) => top + CARD_BATTLE.pin.over + lvl * CARD_BATTLE.pin.step;
// how much of the line s ([x0, y0, x1, y1]) lies in the box r, px (cut to the box: Liang and Barsky's way)
function _cbSegIn(s, r) {
    const dx = s[2] - s[0], dy = s[3] - s[1]; let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, s[0] - r[0]], [dx, r[2] - s[0]], [-dy, s[1] - r[1]], [dy, r[3] - s[1]]]) { if (p === 0) { if (q < 0) return 0; continue; } const t = q / p; if (p < 0) { if (t > t1) return 0; if (t > t0) t0 = t; } else { if (t < t0) return 0; if (t < t1) t1 = t; } }
    return t1 > t0 ? (t1 - t0) * Math.hypot(dx, dy) : 0;
}
const _cbArea = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
// every enemy's places to choose from, each with its own cost, cheapest first, and the cost of two places together (pair): the layout's terms (below); bodies: each fighter's box on the screen
function _cbPinCands(V) {
    const C = CARD_BATTLE.pin, O = _cbIdleOpen(), bodies = [];
    const D = typeof _dlgBox !== "undefined" && _dlgBox.w > 0 ? [_dlgBox.x, _dlgBox.y - (typeof DIALOGUE !== "undefined" ? DIALOGUE.rise : 0), _dlgBox.x + _dlgBox.w, _dlgBox.y + _dlgBox.h] : null;   // THE TALKING BOX while it shows (a robot's challenge: js/dialogue.js _dlgBox, its portrait standing out of its top): a label is kept off it (the owner, 2026-12-20: "Speech box out of the way")
    for (const u of cardBattleFighters()) { const L = cardBattleLift(u.x, u.y), B = _cbBodySize(V, u), p = V.screenNow(u.x, u.y, L), q = V.screenNow(u.x, u.y, L + B.h * _cbUpx()), e = V.screenNow(u.x + 1, u.y, L), e2 = V.screenNow(u.x, u.y + 1, L);
        if (!p || !q || !e || !e2 || !Number.isFinite(p[0] + p[1] + q[0] + q[1] + e[0] + e[1] + e2[0] + e2[1])) continue;
        const hw = Math.max(Math.max(Math.hypot(e[0] - p[0], e[1] - p[1]), Math.hypot(e2[0] - p[0], e2[1] - p[1])) * B.r, 8);   // (its breadth on the screen; seen from above at a slant, its depth about 0.6 of it)
        bodies.push({ u, r: [Math.min(p[0], q[0]) - hw, q[1] - hw * 0.6, Math.max(p[0], q[0]) + hw, p[1] + hw * 0.6] }); }
    const foes = [..._cbPin.keys()], cands = foes.map(a => { const S = _cbPin.get(a), top = _cbPinFoot(V, a).top, list = [];
        for (let lvl = 0; lvl < C.levels; lvl++) for (const side of [1, -1]) { const G = _cbPinGeo(V, a, side, _cbPinTop(a, lvl, top)); if (!G) continue; const R = G.rect, area = Math.max(1, (R[2] - R[0]) * (R[3] - R[1]));
            const pin = [G.F[0], G.F[1], G.P[0], G.P[1]];   // (its pin on the screen, foot to head)
            let own = 0, stem = 0; for (const B of bodies) { own += _cbArea(R, B.r) * (B.u === a ? 0.6 : 2); if (B.u !== a) stem += Math.min(1, _cbSegIn(pin, B.r) / Math.max(1, B.r[3] - B.r[1])); }
            own += (area - _cbArea(R, O)) * 2; own += stem * C.stem * area; if (D) own += _cbArea(R, D) * 3; if (O.rob) own += _cbArea(R, O.rob) * 3;
            list.push({ side, lvl, R, area, pin, own: own / area + lvl * C.rise + (side === S.side ? 0 : C.swap), cur: side === S.side && lvl === S.lvl }); }
        return list.sort((p, q) => p.own - q.own); });
    const pair = (A, B) => { const o = _cbArea(A.R, B.R); return (o > 0 ? o * 4 * (1 / A.area + 1 / B.area) : 0) + ((_cbSegIn(A.pin, B.R) > 0) + (_cbSegIn(B.pin, A.R) > 0)) * C.stem * 3; };   // (two labels over each other; a pin through the other's label, at all)
    return { foes, cands, pair, bodies };
}
// THE LAYOUT: every enemy's side and height chosen together, the set that covers the least (each label's cost: the share of it over another fighter's body, twice, its own a little, out of
// the open part of the screen, twice; its pin over another's body or through another's label, by how much of it; a step up and a change of side a little; two labels over each other, the share of each, four times), searched through all of them with the worst cut
// off early (at most `nodes` tried). The set it has is kept unless another is better by `keep`. Every `every` frames, and at once for a new label.
function _cbPinLayout(V) {
    const C = CARD_BATTLE.pin, f0 = _cbF(), fresh = [..._cbPin.values()].some(S => !(S.lvl >= 0));
    if (!fresh && _cbPinAt >= 0 && f0 >= _cbPinAt && f0 - _cbPinAt < C.every) return; _cbPinAt = f0;
    const { foes, cands, pair } = _cbPinCands(V), n = foes.length, pick = new Array(n);
    let best = Infinity, bestPick = null, nodes = 0;
    const cur = cands.map(l => l.find(c => c.cur)); if (cur.every(Boolean)) { let t = 0; for (let i = 0; i < n; i++) { t += cur[i].own; for (let j = 0; j < i; j++) t += pair(cur[i], cur[j]); } best = t - C.keep; bestPick = cur; }   // (to beat: the set it has)
    const dfs = (i, sum) => { if (sum >= best || nodes++ > C.nodes) return; if (i === n) { best = sum; bestPick = pick.slice(); return; }
        for (const c of cands[i]) { let t = sum + c.own; for (let j = 0; j < i && t < best; j++) t += pair(c, pick[j]); if (t < best) { pick[i] = c; dfs(i + 1, t); } } };
    if (cands.every(l => l.length)) dfs(0, 0);
    if (bestPick) for (let i = 0; i < n; i++) { const S = _cbPin.get(foes[i]); if (bestPick[i]) { S.side = bestPick[i].side; S.lvl = bestPick[i].lvl; } }
    for (const S of _cbPin.values()) if (!(S.lvl >= 0)) { S.side = 1; S.lvl = 0; }
}
// THE PINS, for the 3D view (view3d/gamemap.js battlePins), asked once a frame it draws: each enemy of the battle in sight, its pin's foot and top; its health as its numbers have brought it
// (_cbShown: asked here once a frame, it eases). Null while the look is another or no battle shows.
function cardBattlePins() {
    const V = typeof VIEW3D !== "undefined" && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null;
    if (CARD_BATTLE.look !== "pin" || !V || !cardBattleAiming() || _cb.phase === "black" || (typeof uniformOn === "function" && uniformOn())) { if (_cbPin.size) _cbPin.clear(); return null; }   // (THE UNIFORM BATTLE SCREEN: no pins, its creatures are in their blocks)
    const C = CARD_BATTLE.pin, f0 = _cbF(), out = [];
    for (const a of _cb.foes) {
        if (!_cbFoeOk(a) || a.showcase || a.showcaseDummy || !Number.isFinite(a.x) || !Number.isFinite(a.y)) continue;   // (THE CATALOG'S STAGE: none on its two, js/showcase.js)
        let S = _cbPin.get(a); if (!S) { S = { side: 1, lvl: -1, h: NaN, f: 1, chip: 0, at: f0 }; _cbPin.set(a, S); } S.at = f0;
        const mx = a.maxHealth || 1, sh = _cbShown(a); S.f = Math.max(0, Math.min(1, sh.v / mx)); S.chip = Math.max(S.f, Math.min(1, sh.chip / mx));
    }
    for (const [a, S] of _cbPin) if (S.at !== f0) _cbPin.delete(a);
    _cbPinLayout(V);
    for (const [a, S] of _cbPin) { const ft = _cbPinFoot(V, a), want = _cbPinTop(a, S.lvl, ft.top); S.h = Number.isFinite(S.h) ? S.h + (want - S.h) * C.ease : want;
        S.l = Number.isFinite(S.l) ? S.l + (S.side - S.l) * C.ease : S.side;   // (its lean swings over when its label changes side)
        const T = _cbPinTopAt(V, a, ft, S.h, S.l); out.push({ u: a, x: ft.x, y: ft.y, foot: ft.h, h: S.h, tx: T[0], ty: T[1] }); }
    return out;
}
// where an enemy's bar will be cut once a number of `val` lands, on the screen (no floor frame: the number does not lie down)
function _cbPinCut(V, u, val) { const S = _cbPin.get(u); if (!S || !Number.isFinite(S.h)) return null; const G = _cbPinGeo(V, u, S.side, S.h, S.l); if (!G) return null; const H = _cbHp.get(u), cut = Math.max(0, Math.min(1, ((H ? H.want : u.health) - val) / (u.maxHealth || 1))); return { F: null, at: [G.b0 + (G.b1 - G.b0) * cut, G.P[1]] }; }
// ITS CONDITIONS, AS ICONS (the owner's "status indicators"): js/combat.js statusLookMask's bits, each a small hexagon in the status's colour (the 3D view's, view3d/statuses.js) with a card symbol
// on it (js/cardicons.js; the pairs the agent's, provisional), or a letter where none fits
const CB_PIN_COND = [["burning", "#ff5a10", "cinderbrand"], ["poisoned", "#5cff2a", "venom_gland"], ["soaked", "#3a8fff", "dewburst"], ["stunned", "#ffd84a", "shatter"], ["slowed", "#8fdcff", "speed_trial"],
    ["asleep", "#bcd0ff", null, "Z"], ["glitched", "#2bf0ff", "prototype_x"], ["shredded", "#ff3a1a", "faultline_talon"], ["blinded", "#c9ced6", null, "?"], ["bleeding", "#ff2f5f", "fx:bleeding"]];
const _cbPinIcons = new Map();
function _cbPinIcon(id) {
    if (!id) return null; if (_cbPinIcons.has(id)) return _cbPinIcons.get(id); _cbPinIcons.set(id, null);
    try { const url = typeof cardIconUrl === "function" ? cardIconUrl(id, "#ffffff") : ""; if (url && typeof Image !== "undefined") { const im = new Image(); im.onload = () => _cbPinIcons.set(id, im); im.src = url; } } catch (e) { /* its colour alone */ }
    return null;
}
// the energy on an enemy's pin: a Circuit robot's form's own (js/circuitcards.js circuitEnergyOf), else none
function cardBattlePinEnergy(a) { return a && a.isRival && typeof circuitEnergyOf === "function" ? circuitEnergyOf(a) : []; }
// a flat-topped hexagon (the squad plates', game.html .cf-hex) round (cx, cy), r its half width
function _cbHexPath(cx, cy, r) { ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx - r * 0.5, cy - r * 0.9); ctx.lineTo(cx + r * 0.5, cy - r * 0.9); ctx.lineTo(cx + r, cy); ctx.lineTo(cx + r * 0.5, cy + r * 0.9); ctx.lineTo(cx - r * 0.5, cy + r * 0.9); ctx.closePath(); }
// THE LABEL at its pin's top: the element's badge, the line that is its health bar, its name over it, its conditions under its far end; a number landing shakes it a little
function _cbPinLabel(V, a) {
    const S = _cbPin.get(a); if (!S || !Number.isFinite(S.h)) return; const G = _cbPinGeo(V, a, S.side, S.h, S.l); if (!G) return;
    if (G.slab) { _cbPinGlass(G, a, S); return; }   // (THE GLASS LOOK: below)
    const { P, k, px, q, bar, len, side, m, iq } = G, H = _cbHp.get(a), j = H && H.hitAt ? _cbF() - H.hitAt : 1e9, sx = j >= 0 && j < 8 ? Math.sin(j * 2.6) * 2 * k * (1 - j / 8) : 0, b0 = G.b0 + sx, b1 = G.b1 + sx, y = P[1];
    const el = a.element && a.element !== "none" && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === a.element) : null, col = el && !el.none ? el.color : "#ff4a3a", face = '"DejaVu Sans", "Segoe UI", system-ui, sans-serif';
    const lo = Math.min(b0, b1), f = Math.max(0, Math.min(1, S.f)), c = Math.max(f, Math.min(1, S.chip)), seg = t => side > 0 ? [lo, t * len] : [b1 + len * (1 - t), t * len];   // (from the pin out)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    // the line: a dark bed, the piece just lost, its health, a pale edge
    ctx.fillStyle = "rgba(5,8,18,0.9)"; ctx.fillRect(lo - k, y - bar / 2 - k, len + 2 * k, bar + 2 * k);
    if (c > f) { const s = seg(c); ctx.fillStyle = "#ffe6dc"; ctx.fillRect(s[0], y - bar / 2, s[1], bar); }
    if (f > 0) { const s = seg(f), g = ctx.createLinearGradient(0, y - bar / 2, 0, y + bar / 2); g.addColorStop(0, "#ff8a5a"); g.addColorStop(0.5, "#ff4a1c"); g.addColorStop(1, "#b8260c"); ctx.fillStyle = g; ctx.fillRect(s[0], y - bar / 2, s[1], bar); }
    ctx.strokeStyle = "rgba(230,240,255,0.75)"; ctx.lineWidth = Math.max(1, k); ctx.strokeRect(lo - k, y - bar / 2 - k, len + 2 * k, bar + 2 * k);
    // its name over the line, from the pin out (made smaller to fit, then cut short)
    let name = String(typeof targetName === "function" ? targetName(a) || "" : "").toUpperCase(); const full = name, room = len - 2 * k; let fs = px;
    const font = n => { ctx.font = "italic 900 " + Math.round(n) + "px " + face; }; font(fs); let tw = ctx.measureText(name).width;
    if (tw > room && tw > 0) { fs = Math.max(px * 0.78, px * room / tw); font(fs); tw = ctx.measureText(name).width; while (tw > room && name.length > 2) { name = name.slice(0, -1); tw = ctx.measureText(name + "…").width; } if (name !== full) name += "…"; }
    const tx = b0 + side * 2 * k, ty = y - bar / 2 - 3 * k; ctx.textAlign = side > 0 ? "left" : "right"; ctx.textBaseline = "bottom";
    ctx.lineWidth = Math.max(2, 3 * k); ctx.strokeStyle = "rgba(5,8,18,0.9)"; ctx.strokeText(name, tx, ty); ctx.fillStyle = "#ffffff"; ctx.fillText(name, tx, ty);
    // A CIRCUIT ROBOT'S ENERGY, ON EACH FORM (2026-12-20; it was only lumped on the robot's card, js/cardfan.js): a dot an energy card on that form, in its element's colour (the card's dots), under
    // the line at the pin's end; past 8, +n
    let enRow = 0; { const E = cardBattlePinEnergy(a); if (E.length) { const r = Math.max(2.5 * k, px * 0.22), n = Math.min(E.length, 8), cy = y + bar / 2 + 3 * k + r + k; enRow = r * 2 + 4 * k;
        for (let i = 0; i < n; i++) { const cx = b0 + side * (2 * k + r + i * r * 2.6); ctx.beginPath(); ctx.arc(cx, cy, r + k, 0, Math.PI * 2); ctx.fillStyle = "rgba(5,8,18,0.9)"; ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = typeof energyColor === "function" ? energyColor(E[i]) : "#cfd8e3"; ctx.fill(); }
        if (E.length > n) { font(px * 0.7); ctx.textBaseline = "middle"; ctx.textAlign = side > 0 ? "left" : "right"; const w = "+" + (E.length - n), wx = b0 + side * (2 * k + n * r * 2.6 + r); ctx.strokeText(w, wx, cy); ctx.fillStyle = "#ffffff"; ctx.fillText(w, wx, cy); ctx.textBaseline = "bottom"; } } }
    { const tg = cardBattleTagged(a); if (tg) { font(px * 0.82); ctx.textBaseline = "top"; const w = CARD_TAG.word + " \u00d7" + tg.mult, wy = y + bar / 2 + 3 * k + enRow; ctx.strokeText(w, tx, wy); ctx.fillStyle = CARD_TAG.col; ctx.fillText(w, tx, wy); ctx.textBaseline = "bottom"; } }   // (TAG TEAM's mark, 2026-12-19: its word under the line at the pin's end, in the mark's colour)
    { const dl = typeof diceLiveLabel === "function" && !(typeof diceShowRolling === "function" && diceShowRolling()) ? diceLiveLabel(a) : "";   // (not before its die is down: js/diceroll.js)
     
      if (dl) { font(px * 0.82); ctx.textBaseline = "top"; const w = "\u25c6 " + dl, wy = y + bar / 2 + 3 * k + enRow;   // battle: ability only, category-coloured (owner 2026-12-25)
        ctx.strokeText(w, tx, wy); ctx.fillStyle = typeof diceLiveColor === "function" ? diceLiveColor(a) : "#ffd97a"; ctx.fillText(w, tx, wy); ctx.textBaseline = "bottom"; } }
    // its conditions: small hexagons hanging under the line's far end, coming back towards the pin
    if (m) { let n = 0; for (let i = 0; i < CB_PIN_COND.length && n < CARD_BATTLE.pin.icons; i++) { if (!(m & (1 << i))) continue; const [, cc, icon, letter] = CB_PIN_COND[i], cx = b1 - side * (iq + n * iq * 2.15), cy = y + bar / 2 + 2 * k + iq;
        _cbHexPath(cx, cy, iq * 1.14); ctx.fillStyle = "#05070f"; ctx.fill(); _cbHexPath(cx, cy, iq); ctx.fillStyle = cc; ctx.fill();
        const ic = _cbPinIcon(icon); if (ic) ctx.drawImage(ic, cx - iq * 0.72, cy - iq * 0.72, iq * 1.44, iq * 1.44);
        else if (letter) { ctx.font = "900 " + Math.round(iq * 1.3) + "px " + face; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#05070f"; ctx.fillText(letter, cx, cy + iq * 0.05); }
        n++; } }
    // its element's badge, the pin's head: a hexagon in its colour, its symbol on a dark middle
    _cbHexPath(P[0], y, q); ctx.fillStyle = col; ctx.fill(); _cbHexPath(P[0], y, q * 0.78); ctx.fillStyle = "#0b1124"; ctx.fill();
    const im = el && typeof _bvGlyph === "function" ? _bvGlyph(el.id) : null; if (im) ctx.drawImage(im, P[0] - q * 0.6, y - q * 0.6, q * 1.2, q * 1.2);
    ctx.restore();
}
// THE GLASS PIN (the glass look, docs/UI-STYLE.md "The glass look"; the owner, 2026-12-20: "Glass pins"; the draft approved): the element's badge a glass hexagon at the pin's head, and from it
// out a slanted glass slab (tinted clear glass, a gloss streak, a bright lip, an edge in the element's colour) with the name and LV along its top and the health as a red tube under them, where
// the line was (a number still lands in it: _cbPinCut); its conditions under the slab's far end. Drawn on the canvas, no blur (a pane's frosting is the page's: game.html); no shadowBlur.
// CB_PIN_GLASS: the slab's room past the line's end, over the name and under the tube, px; its slant (the page's skewX(-9deg)). The sizes the agent's, from the draft
const CB_PIN_GLASS = { pad: 9, top: 4, foot: 6, sk: Math.tan(9 * Math.PI / 180), face: '"GL Saira", "DejaVu Sans", "Segoe UI", system-ui, sans-serif' };
function _cbGlassPath(x0, y0, x1, y1, r) {   // a slanted box with round corners (its top leaning right, as the page's panes)
    const d = CB_PIN_GLASS.sk * (y1 - y0) / 2, A = [x0 + d, y0], B = [x1 + d, y0], C = [x1 - d, y1], D = [x0 - d, y1]; r = Math.max(0, Math.min(r, (y1 - y0) / 2, (x1 - x0) / 2));
    ctx.beginPath(); ctx.moveTo((A[0] + B[0]) / 2, y0); ctx.arcTo(B[0], B[1], C[0], C[1], r); ctx.arcTo(C[0], C[1], D[0], D[1], r); ctx.arcTo(D[0], D[1], A[0], A[1], r); ctx.arcTo(A[0], A[1], B[0], B[1], r); ctx.closePath();
}
function _cbGlassDark(c) { const n = parseInt(String(c).slice(1, 7), 16); if (!Number.isFinite(n)) return "#3a1a10"; return "rgb(" + (((n >> 16) & 255) * 0.45 | 0) + "," + (((n >> 8) & 255) * 0.45 | 0) + "," + ((n & 255) * 0.45 | 0) + ")"; }
function _cbPinGlass(G, a, S) {
    const { P, k, px, q, bar, len, side, m, iq, slab } = G, Q = CB_PIN_GLASS, H = _cbHp.get(a), j = H && H.hitAt ? _cbF() - H.hitAt : 1e9, sx = j >= 0 && j < 8 ? Math.sin(j * 2.6) * 2 * k * (1 - j / 8) : 0, y = P[1];
    const el = a.element && a.element !== "none" && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === a.element) : null, col = el && !el.none ? el.color : "#ff4a3a", dk = _cbGlassDark(col), ink = "rgba(4,9,22,0.92)";
    const b0 = G.b0 + sx, b1 = G.b1 + sx, lo = Math.min(b0, b1), x0 = slab[0] + sx, y0 = slab[1], x1 = slab[2] + sx, y1 = slab[3], h = y1 - y0, f = Math.max(0, Math.min(1, S.f)), c = Math.max(f, Math.min(1, S.chip)), seg = t => side > 0 ? [lo, t * len] : [b1 + len * (1 - t), t * len];
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    // the slab: a soft shadow under it, the tinted glass, the gloss and the lip inside it, its coloured edge
    _cbGlassPath(x0, y0 + 3 * k, x1, y1 + 3 * k, 7 * k); ctx.fillStyle = "rgba(4,10,26,0.22)"; ctx.fill();
    _cbGlassPath(x0, y0, x1, y1, 7 * k); ctx.fillStyle = "rgba(22,36,66,0.42)"; ctx.fill();
    { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba(255,255,255,0.42)"); g.addColorStop(0.42, "rgba(255,255,255,0.16)"); g.addColorStop(0.54, "rgba(200,220,255,0.05)"); g.addColorStop(1, "rgba(20,34,64,0.30)"); ctx.fillStyle = g; ctx.fill(); }
    ctx.save(); ctx.clip(); { const w = x1 - x0, g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + w * 0.25); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.09, "rgba(255,255,255,0)"); g.addColorStop(0.11, "rgba(255,255,255,0.5)"); g.addColorStop(0.21, "rgba(255,255,255,0.12)"); g.addColorStop(0.31, "rgba(255,255,255,0)"); g.addColorStop(0.62, "rgba(255,255,255,0)"); g.addColorStop(0.66, "rgba(255,255,255,0.14)"); g.addColorStop(0.72, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(x0 - h, y0, w + 2 * h, h * 0.48); }
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillRect(x0 - h, y0, x1 - x0 + 2 * h, Math.max(1, k)); ctx.restore();
    { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "#ffffff"); g.addColorStop(0.22, col); g.addColorStop(0.62, col); g.addColorStop(1, dk); _cbGlassPath(x0, y0, x1, y1, 7 * k); ctx.strokeStyle = g; ctx.lineWidth = 2 * k; ctx.stroke(); }
    // the tube: a dark bed with a pale ring, the piece just lost, its health in red with a bright line along it
    const ty0 = y - bar / 2, ty1 = y + bar / 2, rr = bar / 2;
    _cbGlassPath(lo - k, ty0 - k, lo + len + k, ty1 + k, rr + k); ctx.fillStyle = "rgba(4,10,24,0.62)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = Math.max(1, k); ctx.stroke();
    if (c > f) { const s2 = seg(c); _cbGlassPath(s2[0], ty0, s2[0] + s2[1], ty1, rr); ctx.fillStyle = "#ffe6dc"; ctx.fill(); }
    if (f > 0) { const s2 = seg(f), g = ctx.createLinearGradient(0, ty0, 0, ty1); g.addColorStop(0, "#ffe0d6"); g.addColorStop(0.35, "#ff7a52"); g.addColorStop(1, "#d8361a"); _cbGlassPath(s2[0], ty0, s2[0] + s2[1], ty1, rr); ctx.fillStyle = g; ctx.fill();
        if (s2[1] > 4 * k) { ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fillRect(s2[0] + 2 * k, ty0 + k, s2[1] - 4 * k, Math.max(1, bar * 0.22)); } }
    // the name along the top from the badge out, LV at the far end (the name made smaller to fit, then cut short)
    const lvw = a.level ? "LV " + a.level : ""; let lvW = 0; if (lvw) { ctx.font = "700 " + Math.round(px * 0.62) + "px " + Q.face; lvW = ctx.measureText(lvw).width + 10 * k; }
    let name = String(typeof targetName === "function" ? targetName(a) || "" : "").toUpperCase(); const full = name, room = len - 2 * k - (lvW ? lvW + 6 * k : 0); let fs = px;
    const font = n => { ctx.font = "italic 800 " + Math.round(n) + "px " + Q.face; }; font(fs); let tw = ctx.measureText(name).width;
    if (tw > room && tw > 0) { fs = Math.max(px * 0.78, px * room / tw); font(fs); tw = ctx.measureText(name).width; while (tw > room && name.length > 2) { name = name.slice(0, -1); tw = ctx.measureText(name + "\u2026").width; } if (name !== full) name += "\u2026"; }
    const tx = b0 + side * 2 * k, tyb = y - bar / 2 - 3 * k; ctx.textAlign = side > 0 ? "left" : "right"; ctx.textBaseline = "bottom";
    ctx.lineWidth = Math.max(2, 3 * k); ctx.strokeStyle = ink; ctx.strokeText(name, tx, tyb); ctx.fillStyle = "#ffffff"; ctx.fillText(name, tx, tyb);
    if (lvw) { const lh = Math.round(px * 0.62) + 5 * k, lx = side > 0 ? b1 - lvW : b1, ly = tyb - px * 0.86; _cbGlassPath(lx, ly, lx + lvW, ly + lh, 3 * k); ctx.fillStyle = "rgba(4,10,24,0.55)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = Math.max(1, k); ctx.stroke();
        ctx.font = "700 " + Math.round(px * 0.62) + "px " + Q.face; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff"; ctx.fillText(lvw, lx + lvW / 2, ly + lh / 2 + 0.5 * k); }
    // THE EFFECT MARKS (js/effectmarks.js; the owner, 2026-12-26: "show the enemy's marks too"): what its die and what is seen on it do now, one symbol and short words each, under the slab from the pin
    // out; its conditions keep the far end. (The die's name and TAG TEAM's TAGGED stood there in words before, one over the other.)
    if (G.fx) { let n = 0; if (m) for (let i = 0; i < CB_PIN_COND.length && n < CARD_BATTLE.pin.icons; i++) if (m & (1 << i)) n++; const sh = Math.max(G.fx, m ? iq * 2 : 0), d = Q.sk * sh;
        _cbGlassPath(x0 + 3 * k - d, y1 + k, x1 - 3 * k - d, y1 + 3 * k + sh, 5 * k); ctx.fillStyle = "rgba(8,15,34,0.66)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = Math.max(1, k); ctx.stroke();   // (a dark strip under them: read over a bright floor)
        fxPinDraw(ctx, a, { x: tx + side * k, y: y1 + 2 * k, side, k, px, room: len + 3 * k - (n ? iq * 2.15 * n + 3 * k : 0), face: Q.face }); }
    if (typeof fxPinSeen === "function") fxPinSeen(a, G.rect);
    // its conditions: small hexagons hanging under the slab's far end, coming back towards the pin
    if (m) { let n = 0; for (let i = 0; i < CB_PIN_COND.length && n < CARD_BATTLE.pin.icons; i++) { if (!(m & (1 << i))) continue; const [, cc, icon, letter] = CB_PIN_COND[i], cx = b1 - side * (iq + n * iq * 2.15), cy = y1 + 2 * k + iq;
        _cbHexPath(cx, cy, iq * 1.14); ctx.fillStyle = "rgba(4,9,22,0.85)"; ctx.fill(); _cbHexPath(cx, cy, iq); ctx.fillStyle = cc; ctx.fill();
        const ic = _cbPinIcon(icon); if (ic) ctx.drawImage(ic, cx - iq * 0.72, cy - iq * 0.72, iq * 1.44, iq * 1.44);
        else if (letter) { ctx.font = "900 " + Math.round(iq * 1.3) + "px " + Q.face; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#05070f"; ctx.fillText(letter, cx, cy + iq * 0.05); }
        n++; } }
    // the badge at the pin's head: a hexagon of glass, its rim in the element's colour (light at the top), its symbol on clear dark glass
    { const g = ctx.createLinearGradient(P[0] - q, y - q, P[0] + q * 0.6, y + q); g.addColorStop(0, "#ffffff"); g.addColorStop(0.4, col); g.addColorStop(1, dk); _cbHexPath(P[0], y, q); ctx.fillStyle = g; ctx.fill();
      const g2 = ctx.createLinearGradient(0, y - q, 0, y + q); g2.addColorStop(0, "rgba(255,255,255,0.5)"); g2.addColorStop(0.55, "rgba(30,50,90,0.6)"); g2.addColorStop(1, "rgba(10,20,40,0.82)"); _cbHexPath(P[0], y, q * 0.8); ctx.fillStyle = "rgba(8,14,30,0.55)"; ctx.fill(); ctx.fillStyle = g2; ctx.fill(); }
    const im = el && typeof _bvGlyph === "function" ? _bvGlyph(el.id) : null; if (im) ctx.drawImage(im, P[0] - q * 0.56, y - q * 0.56, q * 1.12, q * 1.12);
    ctx.restore();
}
// A HIT'S NUMBER, the 2D battle's way (js/battleview.js _bvNumPart): in its damage type's face (BV_FACES), knocked off the way the blow went; on an enemy it then goes back into its bar to where it is cut,
// fitting itself to the floor as it comes, lies there flat and goes (the bar is cut as it lands: _cbNumLand); on one of yours, "−N", it just goes. `base`: where it starts on the screen.
function _cbNumFloor(V, t, n, base, f0) {
    const N = BATTLE_VIEW.num, u = n.unit, age = f0 - n.t0, h = typeof _bvDraw !== "undefined" ? _bvDraw.hits.get(t) : null, kind = h && h.kind ? h.kind : "status", d = h && h.dir ? h.dir : [0.8, -0.6];
    const F0 = _cbFloor(V, u.x, u.y), s = (F0 ? F0.s : 1) * CARD_BATTLE.floorLook.size, end = n.foe ? N.glide + N.gone : N.knock + N.fade;
    if (age >= end) { if (n.foe && !n.landed) _cbNumLand(n); return; }
    const K0 = [base[0] + d[0] * N.push * s, base[1] + d[1] * N.push * s - 8 * s];
    let x, y, fit = 0, sc = 1, alpha = 1, M = null;
    if (age < N.knock) { const e = 1 - Math.pow(1 - age / N.knock, 3); x = base[0] + (K0[0] - base[0]) * e; y = base[1] + (K0[1] - base[1]) * e; sc = 0.7 + 0.3 * e; }   // knocked off
    else if (!n.foe) { x = K0[0]; y = K0[1]; alpha = Math.max(0, 1 - (age - N.knock) / N.fade); }   // one of yours: it just goes
    else {
        const C = CARD_BATTLE.look === "pin" && _cbPin.has(u) ? _cbPinCut(V, u, n.val) : _cbCut(V, u, n.val); if (!C) { if (!n.landed) _cbNumLand(n); return; }   // (AN ENEMY ON A PIN: to where its line is cut, §2.96)
        if (C.F) { const W = Math.hypot(C.F.ju[0], C.F.ju[1]) / 1.118 || 1; M = [C.F.ju[0] / W, C.F.ju[1] / W, C.F.jv[0] / W, C.F.jv[1] / W]; }   // (the floor's frame, at the 2D's size: to lie in it)
        if (age < N.glide) { const q = (age - N.knock) / (N.glide - N.knock), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; x = K0[0] + (C.at[0] - K0[0]) * e; y = K0[1] + (C.at[1] - K0[1]) * e; fit = Math.max(0, (q - 0.5) / 0.5); sc = 1 - 0.15 * fit; }   // back to its bar, fitting in
        else { x = C.at[0]; y = C.at[1]; fit = 1; sc = 0.85; alpha = Math.max(0, 1 - (age - N.glide) / N.gone); if (!n.landed) _cbNumLand(n); }   // lying flat in the cut, then gone
    }
    const px = Math.round((t.size || 13) * N.scale * (CARD_BATTLE.floorLook.num || 1)), text = (n.foe ? "" : "\u2212") + Math.round(n.val), tc = CARD_BATTLE.numCol && CARD_BATTLE.numCol[kind];   // (bigger, in its type's colour: CARD_BATTLE.numCol)
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(sc * s, sc * s);
    if (M && fit > 0) ctx.transform(1 - fit + fit * M[0], fit * M[1], fit * M[2], 1 - fit + fit * M[3], 0, 0);
    _bvText(text, battleFace(kind, px), tc || t.color || (n.foe ? "#fff1c8" : "#ff6a5a"), px, "center"); ctx.restore();
}
// THE OTHER WORDS (ROOTED, a status, MISS), the 2D battle's way (js/battleview.js battleDrawWords): in the status face, a little larger, swelling as it comes, kept apart (the newest moves up a line until
// it is clear). WEAK! and STUNNED are written on the floor in front of the one hit instead, shaking; RESIST floats off small and pale, like nothing.
function _cbWordsFloor(V, list, k) {
    const items = [], placed = [];
    for (const w of list) {
        const t = w.t, age = (t._cbAge = (t._cbAge || 0) + 1), F = _cbFloor(V, t.x, t.y), s = (F ? F.s : 1) * CARD_BATTLE.floorLook.size;
        if (/WEAK/.test(t.text) || t.text === "STUNNED") {
            const G = _cbAhead(V, t.x, t.y, CARD_BATTLE.floorLook.word); if (!G) continue;
            _cbOnFloor(G, G.P, () => battleFloorText(/WEAK/.test(t.text) ? "WEAK!" : "STUNNED", /WEAK/.test(t.text) ? "#ff4d3a" : "#ffe14d", age < 30 ? 3 : 1.4, Math.min(1, t.life / 25))); continue;
        }
        if (/RESIST/i.test(t.text)) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age / 26) * 0.85; ctx.font = "bold " + Math.round(11 * s) + "px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 2.5 * s;
            ctx.strokeStyle = "rgba(5,6,12,0.8)"; const x = w.x + age * 0.7 * s, y = w.y - age * 1.6 * s; ctx.strokeText("resist", x, y); ctx.fillStyle = "#aab6c8"; ctx.fillText("resist", x, y); ctx.restore(); continue; }
        const miss = t.text === "MISS", pop = age < 8 ? 1 + 0.45 * (1 - age / 8) : 1, px = Math.round((miss ? CARD_BATTLE.num.miss * k / Math.max(0.01, s) : (t.size || 13) * BATTLE_VIEW.num.word) * pop * s);
        ctx.font = battleFace("status", px); items.push({ t, x: w.x, y: w.y - age * 0.3 * k, px, w: ((ctx.measureText ? ctx.measureText(String(t.text)) : null) || {}).width || String(t.text).length * px * 0.6, age, miss });
    }
    items.sort((a, b) => b.age - a.age);   // (the oldest keeps its place)
    for (const it of items) {
        for (let j = 0; j < 6; j++) { if (!placed.some(q => Math.abs(q.x - it.x) < (q.w + it.w) / 2 + 4 && Math.abs(q.y - it.y) < (q.px + it.px) / 2 * 0.95)) break; it.y -= Math.round(it.px * 0.9); }
        placed.push(it); ctx.save(); ctx.globalAlpha = Math.min(1, it.t.life / 30); ctx.translate(it.x, it.y); _bvText(String(it.t.text), battleFace("status", it.px), it.miss ? "#ffffff" : it.t.color || "#ffffff", it.px, "center"); ctx.restore();
    }
}
// THE NUMBERS (the owner, 2026-11-18: "bring back all of the numbers that have the animation after they hit and then they affect the health bar"): in a battle the game's own words and numbers wait
// (the 2D's reckoning is not the battle's camera: js/drops.js); here they are drawn where the 3D view draws the fight. A hit's number pops at the creature (rising, swelling then settling: `pop`
// frames); on an enemy it then flies into its bar, to where the bar will be cut (`glide`); as it lands the bar is cut (the piece lost flashes pale) and the number is gone. On one of yours it rises
// and fades. Other words (MISS, DEFEATED, a status) rise from the creature. Timings the agent's, after the battle view's (js/battleview.js BATTLE_VIEW.num).
const _cbNums = new Map(), _cbHp = new Map();   // (a number → its flight; a creature → the health its bar shows while numbers are on their way)
function cardBattleNumberTag(t, unit, dmg) {
    if (!t || !unit || !cardBattleAiming() || !(dmg > 0)) return;
    const foe = _cb.foes.indexOf(unit) >= 0; if (!foe && !_cbMine(unit)) return;
    const N = CARD_BATTLE.num; t.life = Math.max(t.life || 0, N.pop + (foe ? N.glide + 2 : N.rise));
    _cbNums.set(t, { unit, val: dmg, t0: _cbF(), foe, landed: false, x: unit.x, y: unit.y, jit: (Math.random() - 0.5) * 18 });
    if (foe) { let S = _cbHp.get(unit); if (!S) { S = { v: Math.max(0, unit.health) + dmg, want: Math.max(0, unit.health) + dmg, chipT: 0, chipFrom: 0 }; _cbHp.set(unit, S); } }
}
// THE ATTACK'S MOMENT, drawn (js/drops.js drawFloatingTexts, over the picture; the camera is cardBattleCam's): dark bars closing in at the top and the foot, and the attacker's name
// with ATTACKS! under it, swelling as it comes; in its last quarter all of it fades. True while it is on.
function cardBattleIntro() {
    const I = _cb.intro; if (!I || typeof ctx === "undefined" || typeof canvas === "undefined") return false;
    const C = CARD_BATTLE.intro, age = _cbF() - I.t0; if (age >= C.frames) return false;
    const W = canvas.width, H = canvas.height, out = Math.max(0, Math.min(1, (C.frames - age) / (C.frames * 0.25))), inn = Math.min(1, age / 8), r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? W / r.width : 1;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bar = H * C.bars * inn * out; ctx.fillStyle = "#05070c"; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
    const sw = age < 8 ? 0.5 + age * 0.09 : age < 14 ? 1.22 - (age - 8) * 0.037 : 1; ctx.globalAlpha = out; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    if (I.name) _cbText(I.name.toUpperCase(), W / 2, H * 0.78, 46 * k * sw, "#ffffff", k);
    _cbText("ATTACKS!", W / 2, H * 0.78 + 46 * k, 28 * k * sw, "#ffffff", k);
    ctx.restore(); return true;
}
function cardBattleNumbers() {
    if (!cardBattleAiming()) { if (_cbNums.size) _cbNums.clear(); if (_cbHp.size) _cbHp.clear(); return false; }
    if (typeof ctx === "undefined" || typeof floatingTexts === "undefined") return true;
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null, N = CARD_BATTLE.num, f0 = _cbF();
    const r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1;
    for (const t of _cbNums.keys()) if (floatingTexts.indexOf(t) < 0) { const n = _cbNums.get(t); if (n.foe && !n.landed) _cbNumLand(n); _cbNums.delete(t); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    const floor = !!V && CARD_BATTLE.look !== "callout" && typeof _bvText === "function" && typeof BATTLE_VIEW !== "undefined", words = [];
    for (const t of floatingTexts) {
        if (t._waiting) continue;
        const n = _cbNums.get(t);
        if (!t.world) { ctx.globalAlpha = Math.min(1, t.life / 30); ctx.font = t.size ? "bold " + t.size + "px monospace" : "bold 13px monospace"; ctx.fillStyle = "#000"; ctx.fillText(t.text, t.x + 1, t.y + 1); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); continue; }
        if (!V) continue;
        const u = n ? n.unit : null, top = u && typeof V.top === "function" ? V.top(u) : 22, ux = u ? u.x : t.x, uy = u ? u.y : t.y, base = V.screenNow(ux, uy, cardBattleLift(ux, uy) + top * 0.8);
        if (!Number.isFinite(base[0]) || !Number.isFinite(base[1])) continue;
        if (floor && !t._cbBig) { if (n) _cbNumFloor(V, t, n, base, f0); else words.push({ t, x: base[0], y: base[1] }); continue; }   // (the 2D battle's words and numbers: build 2026-11-17kf)
        if (!n) {   // a word: it rises from where it was said and fades
            const age = (t._cbAge = (t._cbAge || 0) + 1); ctx.globalAlpha = Math.min(1, t.life / 30);
            if (t._cbBig) { const sw = age < 8 ? 0.5 + age * 0.09 : age < 14 ? 1.22 - (age - 8) * 0.037 : 1, by = base[1] - (t._combo ? 86 : 20) * k - age * 0.45 * k - (t._comboRow || 0) * t.size * 1.9 * k; _cbText(t.text, base[0], by, t.size * k * sw, t.color, k); if (t.sub) _cbText(t.sub, base[0], by + t.size * 1.0 * k * sw, t.size * 0.6 * k * sw, "#ffffff", k); continue; }   // (A COMBO's word, over its creature's bar: under it, which status met what: js/combat.js statusComboSay)   /* (a kill's experience: large, swelling as it comes out of the fallen one) */
            if (t.text === "MISS") { const sw = age < 8 ? 0.5 + age * 0.09 : age < 14 ? 1.22 - (age - 8) * 0.037 : 1; _cbText(t.text, base[0], base[1] + 2 * k - age * 0.3 * k, N.miss * k * sw, "#ffffff", k); continue; }   /* (a miss: large and white, swelling as it comes, so it is not lost among the numbers) */
            _cbText(t.text, base[0], base[1] + 22 * k - age * 0.3 * k, (t.size || 12) * N.word * k, t.color || "#fff", k); continue;   /* (over the creature's feet, under where a number pops: higher up it lay under an enemy's health bar and was not read) */   // (above where a number pops, so the two do not overlap)
        }
        const age = f0 - n.t0, sw = age < 6 ? 0.6 + age * 0.17 : age < 10 ? 1.62 - (age - 6) * 0.155 : 1;   // (swells, then settles)
        const px = base[0] + n.jit * k, py = base[1] - 6 * k - Math.min(age, N.pop) * 0.5 * k, size = (n.foe ? N.foe : N.mine) * k * sw, col = n.foe ? "#fff1c8" : "#ff6a5a";
        if (!n.foe) { ctx.globalAlpha = Math.max(0, Math.min(1, (N.pop + N.rise - age) / 12)); _cbText("-" + Math.round(n.val), px, py - Math.max(0, age - N.pop) * 0.4 * k, size, col, k); continue; }
        if (age < N.pop) { ctx.globalAlpha = 1; _cbText(Math.round(n.val), px, py, size, col, k); continue; }
        // into the bar: to where it will be cut
        const G = _cbBarGeom(V, u); if (!G) { if (!n.landed) _cbNumLand(n); continue; }
        const S = _cbHp.get(u), cutAt = Math.max(0, Math.min(1, ((S ? S.want : u.health) - n.val) / (u.maxHealth || 1))), tx = G.x0 + G.sk * 0.5 + G.w * cutAt, ty = G.y0 + G.h / 2;
        const e = Math.min(1, (age - N.pop) / N.glide), ee = e * e * (3 - 2 * e);
        if (e >= 1) { if (!n.landed) _cbNumLand(n); continue; }
        ctx.globalAlpha = 1 - e * 0.3; _cbText(Math.round(n.val), px + (tx - px) * ee, py + (ty - py) * ee - Math.sin(e * Math.PI) * 26 * k, size * (1 - 0.45 * ee), col, k);
    }
    if (words.length) { ctx.textAlign = "center"; ctx.textBaseline = "middle"; _cbWordsFloor(V, words, k); }
    ctx.restore(); return true;
}
function _cbNumLand(n) {   // a number arrives: its creature's bar is cut by it, the piece lost flashing pale
    n.landed = true; const S = _cbHp.get(n.unit); if (!S) return; S.hitAt = _cbF();
    S.chipFrom = Math.max(S.chipFrom && S.chipT > 0 ? S.chipFrom : 0, S.v); S.chipT = CARD_BATTLE.num.chip; S.want = Math.max(Math.max(0, n.unit.health), S.want - n.val);
}
function _cbText(txt, x, y, size, col, k) { ctx.font = "italic 900 " + Math.round(size) + "px system-ui, sans-serif"; ctx.lineWidth = CARD_BATTLE.num.edge * k; ctx.strokeStyle = "rgba(5,8,16,0.9)"; ctx.strokeText(String(txt), x, y); ctx.fillStyle = col; ctx.fillText(String(txt), x, y); }
function cardBattleTurn() { return _cb.turn ? _cb.turn.who : null; }
function cardBattleTurnInfo() { const T = _cb.turn; return T ? { who: T.who, actor: T.who === "act" ? T.f : T.who === "foe" ? T.a : null, kind: T.kind || (T.cast ? T.cast.kind : null), id: T.id || (T.cast ? T.cast.id : null), target: T.target || null, run: !!T.run, walk: T.walk ? T.walk.length : 0, cast: !!T.cast } : null; }   // (cast: a robot's form's Secondary or Ultimate under way, R4: it stands, its move's own code moves it)   // (walk: the tiles of a walk, §2.39; 0 for an attack)
// does this one hold still now? (js/npc.js updateNPC, js/evolution.js: everyone in the battle but the one whose turn it is; and that one too while it walks: the battle walks it, §2.39)
function cardBattleHolds(a) {
    const T = _cb.turn; if (!T || _cb.phase !== "on" || !a) return false;
    if ((T.who === "act" && a === T.f) || (T.who === "foe" && a === T.a)) return !!T.walk || !!T.lost || !!T.pass || (T.who === "act" && T.kind === "ult" && !!T.shape && !a._fault) || (T.who === "act" && T.kind === "move" && ((typeof groundMoveIs === "function" && groundMoveIs(T.id)) || (typeof rockMoveIs === "function" && rockMoveIs(T.id)) || (typeof metalMoveIs === "function" && metalMoveIs(T.id))));   // (a GROUND form's second attack is its turn alone, as an Ultimate is: no step or hit of its own, js/groundmoves.js)   // (and one that lost its turn to a status, §2.52; and one in its Ultimate's turn, which is its Ultimate alone: no step or hit of its own, §2.64; FAULTLINE's run is its own)
    if (_cb.foes.indexOf(a) >= 0) return true;
    return a !== (typeof player !== "undefined" ? player : null) && _cbMine(a);
}
// EASED BACK TO REST (the owner, 2026-12-28, asked whether every follower should ease back to rest after attacking instead of freezing in the attack pose: "Yes"; found 2026-12-27): one that holds still
// is not stepped, so the motion of its attack (attackAnim, 0 to PI, 0.18 a frame: js/npc.js) stopped where its turn left it, about 2.0, and its body stayed in the attack until it acted again. Held, its
// motion now goes on to its end, slower and slower (at most the game's own 0.18 a frame, at least 0.03: from 2.0 about 17 frames), and it is at rest. A look only: every hit lands as its attack begins.
// Both sides (a robot's forms are held the same way). In its own turn it is left alone (a second attack or an Ultimate that is its turn alone has its own motion); such a one, its everyday attack's
// motion never begun, is at rest as its turn ends. Called for each one held (js/npc.js updateNPC).
function cardBattleRest(a) {
    if (!a || !a.isFollower || a.state !== "attack") return; const T = _cb.turn, f0 = _cbF();
    if (T && ((T.who === "act" && a === T.f) || (T.who === "foe" && a === T.a))) { a._cbRestOwn = f0; return; }
    const q = a.attackAnim || 0, left = Math.PI - q, own = a._cbRestOwn >= f0 - 1; a._cbRestOwn = -9;
    if (left <= 0.031 || (own && !q)) { a.attackAnim = 0; a.state = "idle"; return; }
    a.attackAnim = q + Math.max(0.03, Math.min(0.18, left * 0.16));
}
function _cbCdLeft(f, id) { const m = _cb.cd.get(f); return m && m[id] > 0 ? m[id] : 0; }
function _cbNearest(from, list) { let best = null, bd = Infinity; if (typeof rockHid === "function" && list.some(rockHid)) { const L = list.filter(t => !rockHid(t)); if (L.length) list = L; }   /* (JUST A ROCK, AMBERLASH: nobody's first pick, js/rockmoves.js) */ for (const t of list) { const d = Math.hypot(t.x - from.x, t.y - from.y); if (d < bd) { bd = d; best = t; } } return best; }
// EACH FOLLOWER ITS CARD (the owner, 2026-11-17: "the battle turns should allow each of my followers to attack. It's only allowing one per turn, and the enemy gets two"; superseding §2.2's one card a
// turn): your turn is a round in which each member of the squad still up plays one card (or walks, §2.39), in the order you choose; then the enemies, each its turn; then the next round. _cb.acted: the
// members that have had theirs this round. A recharge counts rounds.
_cb.acted = new Set();
// ONE AT A TIME (the owner, 2026-11-17: "instead of having a menu where it shows all the followers and all of their attacks, it's going to go through them one by one, and it's going to show all of their
// attacks as a pop-up [...] whenever you select the attack, it rotates or does some sort of like switch in to the next follower"; asked, "Play right away" and no going back, the card dragged onto an
// enemy, the pop-up at the bottom centre): your round goes through your squad in its order, the first still up that has not had its card; the pop-up shows that one's cards; a card played, it plays
// out at once, and the pop-up switches in the next.
// (REMOVED 2026-12-19, the owner: "Drop it": _cb.instAp is always 0; the second point is a card's alone, ADRENALINE, DOUBLE TIME.) INSTINCT LEVEL 5, ONE MORE ACTION POINT FOR THE SQUAD (build 2026-11-17gw; the owner, 2026-12-04, docs/DEALT-CARDS.md §6.4.35: "at level 5 the squad has one extra action point a turn for the
// rest of the battle"): _cb.instAp is 1 at the start of each of your rounds once Instinct is at level 5. Any follower that has its order may take one more from it; a follower's own second point
// (ADRENALINE, DOUBLE TIME: f._cbExtra) is spent first, and an order taken back gives the squad's point back to the squad (f._cbInstAp counts it on the follower).
function _cbSecondOk(f) { return !!f && !f._cbStunLost && (f._cbExtra > 0 || _cb.instAp > 0); }   // (STUNNED costs the whole turn, a FAST one's second point and any other too: _cbHeldSpend)
function _cbSecondUse(f) { if (f._cbExtra > 0) f._cbExtra--; else if (_cb.instAp > 0) { _cb.instAp--; f._cbInstAp = (f._cbInstAp || 0) + 1; } }
function _cbSecondBack(f) { if (f._cbInstAp > 0) { f._cbInstAp--; _cb.instAp = (_cb.instAp || 0) + 1; } else f._cbExtra = (f._cbExtra || 0) + 1; }
function _cbSpent(f) { return !!f && _cb.acted.has(f) && !_cbSecondOk(f); }   // its action point spent (a second one, ADRENALINE or DOUBLE TIME, step 5: not yet)
function _cbCurrent() { if (!_cb.turn) return null; if (_cbConduitIds().length && _cbYouTurn()) return player;   /* (THE CUBE FIRST, with its Conduit cards: docs/DEALT-CARDS.md §2.17) */ for (const f of _cbSquad()) if (!_cbSpent(f)) return f; return _cbYouTurn() ? player : null; }   // (your followers in the squad's order, then the Gunslinger: §2.66)
function _cbAfterAct(f0) {
    if (_cb.playing) { if (!_cb.foes.some(_cbFoeIn)) { _cb.playing = false; _cb.playLoop = false; _cb.orders.length = 0; _cb.turn = { who: "you", t0: f0 }; return; } if (!_cb.playLoop) _cbNextOrder(); return; }   // (THE PLANNED TURN: the next order; an instant card ends inside the loop, which goes on by itself)
    if (!_cb.foes.some(_cbFoeIn)) { _cb.turn = { who: "you", t0: f0 }; return; }
    if (_cbSquad().some(f => !_cbSpent(f)) || _cbYouTurn()) { _cb.turn = { who: "you", t0: f0 }; _cbRefresh(); return; }   // (another of yours still to act, or the Gunslinger: §2.66)
    _cbFoesTurn(false);
}
// THE GUNSLINGER'S TURN (§2.66; the owner, 2026-11-20: "the gunslinger gets a turn in the battle phases. So every rotation he gets a turn, and he has one attack so far, which is shoot, I guess, and it
// does four to five shots. [...] And shows the ammo [...] the bottom. [...] it has no wind up or anything"): superseding §2.10 (the cube commands only) for a Gunslinger with the machine gun in hand
// (the only weapon there is: js/weapons.js). Each round, after your followers have had theirs, the cube has its own turn: the pop-up shows its card, SHOOT, with the ammunition on its foot.
// Dragged onto an enemy, a burst of 4 or 5 rounds goes off at once (no charge, no cooldown), at the gun's own rate, each round the gun's own (its damage, a role's element and kit, a round spent);
// fewer when the rounds run out or the enemy falls. With no round left it has no turn. THE AGENT'S, PROVISIONAL: its place (after the followers); the rounds are the gun's own (so a wall or cover
// between stops them: a drop on an enemy with no clear shot says so and plays nothing); and HOLD FIRE, a second card (a tap or a drag), passes its turn and keeps the rounds.
// SMASH (§2.69; the owner, 2026-11-20, of its melee: "It's used as a close up smash with the gun"; asked: "Card battles only", "It walks up, like followers", "About a burst (36)", "Free, every
// round"): its second attack card. On an enemy next to it (the 8 squares round its own, in sight) the blow lands at once for CARD_BATTLE.smash.damage, Crushing (js/damage.js DMG_HIT_SMASH: the
// agent's reading of a smash), with no round spent, no charge and no cooldown. On one out of reach its turn is a walk towards it, by its own pace on the squares as a follower's (MOVE NOW, ATTACK
// LATER, §2.39: the card stays ready), and where it stops is its square: the cube is in the line then, and its enemies come for it as for anyone in front (§2.40). So the cube always has a turn.
// THE MUTATOR'S TURN (§2.70; the owner, 2026-11-21: "you could make it to where the mutator can use his healing serum to affect the team whenever it's available in the card battles"; asked: "The
// whole squad", "Over 3 turns: 24%, 24%, 12%", "On its own turn each round"): a Mutator carrying a serum (ITEMS.healing_serum, js/serum.js) has its own turn each round, after its followers, with
// one card: HEALING SERUM, its foot the serums it carries. Dragged onto the fight, one serum is spent and every one of its squad still up in the battle (followers and its clone, wherever they
// stand) is healed a turn's worth of the serum's pool at once (2 s of it: 4 beats of 6%, 24% of its own health), then the next as each of the next enemy turns begins (24%, then 12%: the pool's
// 5 s, as an Ultimate's lasting effect counts, §2.60). With no serum it has no turn. THE AGENT'S, PROVISIONAL: a second card, HOLD, passes and keeps the serum; two serums' turns add up; what is
// left of one when the battle ends is lost with it; HERBALIST's stronger pool heals more here too.
// ASH SURGEON AND PLAGUE DOCTOR (their kits set a status on the creatures in the serum's pool, js/playercards.js; a battle has no pool. The owner, 2026-11-21, asked whether the serum should put
// those effects on the enemies instead: "Yeah, just make them do moderate damage"): with either worn and awake, each turn's worth of a serum also hits EVERY ENEMY of the battle, in the role's
// element (fire, toxic: Elemental, the triangle on it), for CARD_BATTLE.serum.bite a full turn's worth (10, 10, 5). No status is set. The number is the agent's, provisional.
function _cbYouKind() { if (typeof player === "undefined" || !player || player.dead) return null; if (typeof weaponInHand === "function" && weaponInHand()) return "gun"; return typeof playerClassKey !== "undefined" && playerClassKey === "mutator" && typeof SERUM !== "undefined" ? "serum" : null; }
function _cbYouIn() { return !!_cbYouKind() || _cbConduitIds().length > 0 || cardBattleDeckOn(); }   // (THE DECK: the round opens on you, your hand in your column: INSTINCT-BATTLES.md §2.4 rule 13a)
function _cbSerums() { return typeof invCount === "function" && typeof SERUM !== "undefined" ? invCount(SERUM.item) : 0; }
function _cbYouTurn() { if (typeof cubeOptionsOn === "function" && cubeOptionsOn()) return false;   /* (THE CUBE'S OPTIONS: no turn of its own in the order; an option at any time) */ const k = _cbYouKind(), c = _cbConduitIds().length > 0; return (!!k || c) && !_cb.youActed && _cb.foes.some(_cbFoeOk) && (c || k === "gun" || _cbSerums() > 0); }   // (the Gunslinger: with no round left it still has SMASH, §2.69; the Mutator: with no serum, no turn, §2.70)
// a serum's turns' worth, from its pool's own numbers (js/serum.js SERUM.splash): the share of its health each ally is healed, turn by turn
function _cbSerumDoses() {
    const S = typeof SERUM !== "undefined" ? SERUM.splash : null; if (!S) return [];
    let beats = Math.max(1, Math.round(S.frames / S.every)); const per = Math.max(1, Math.round(CARD_BATTLE.turnSec * 60 / S.every)), out = [];
    while (beats > 0) { const n = Math.min(per, beats); out.push(n * S.pct); beats -= n; }
    return out;
}
// a turn's worth of every serum at work (`one`: of that serum alone, the one just played): each of the squad still up healed by it (a green +n over it), HERBALIST's share more (js/playercards.js)
function _cbSerumDose(one) {
    const L = _cb.serums; if (!L || !L.length) return 0; let n = 0;
    const k = typeof playerSerumHealMult === "function" ? playerSerumHealMult() : 1, f0 = _cbF();
    const R = typeof playerMutRole === "function" ? playerMutRole() : null, bite = R && R.kit && R.kit.pool ? CARD_BATTLE.serum.bite : 0, full = bite ? _cbSerumDoses()[0] || 1 : 1;   // (ASH SURGEON, PLAGUE DOCTOR: the enemies take its bite too)
    for (const s of L) { if (one && s !== one) continue; const share = s.left.shift(); if (!(share > 0)) continue; for (const a of _cbSquad()) { if (!a || a.dead || !(a.maxHealth > 0)) continue; a._serumAt = f0; if (typeof healUnit === "function") healUnit(a, a.maxHealth * share * k, player); n++; }
        if (bite > 0) { const el = R.kit.el, src = { x: player.x, y: player.y, team: "green", element: el, isPlayer: true }, hit = typeof dmgArcHit === "function" ? dmgArcHit(el) : null;
            for (const a of _cb.foes.filter(_cbFoeOk)) { if (typeof applyElementalDamage === "function") applyElementalDamage(a, bite * share / full, src, el, hit); else if (typeof applyDamage === "function") applyDamage(a, bite * share / full, src, el, false, false, hit); } } }
    _cb.serums = L.filter(s => s.left.length); return n;
}
function cardBattleShooting() { return !!_cb.shooting; }   // (js/input.js firePlayerShot: the gun holds its fire in a battle but for its own burst)
function _cbYouCards() {
    if (typeof cubeOptionsOn === "function" && cubeOptionsOn()) return cubeOptionCards();   // (THE CUBE'S OPTIONS, js/cubeoptions.js: its four, in place of the cards below)
    const k = _cbYouKind(), CI = _cbConduitIds(), col = typeof classColour === "function" && typeof playerClassKey !== "undefined" && playerClassKey ? classColour(playerClassKey) : k === "serum" ? "#c06bff" : "#ffb347", out = [];
    if (k === "serum") {   // (the Mutator's: HEALING SERUM and HOLD, §2.70)
        const n = _cbSerums(), DS = _cbSerumDoses(), D = DS.map(v => Math.round(v * 100) + "%");
        const R = typeof playerMutRole === "function" ? playerMutRole() : null, B = R && R.kit && R.kit.pool ? DS.map(v => Math.round(CARD_BATTLE.serum.bite * v / (DS[0] || 1) * 10) / 10) : null;   // (ASH SURGEON, PLAGUE DOCTOR: what every enemy takes, turn by turn)
        if (n > 0 || !CI.length) out.push({ kind: "serum", tag: "HEAL", name: "HEALING SERUM", fx: B ? "Heals your squad " + D.join(", ") + " and hits every enemy " + B.join(", ") + ", turn by turn." : "Heals your whole squad: " + D[0] + " now" + (D.length > 1 ? ", then " + D.slice(1).join(" and ") + " as the enemy turns begin." : "."), ready: n > 0, serums: n, col });   // (with Conduit cards and no serum, no card: the owner, 2026-11-30, docs/DEALT-CARDS.md §2.16)
    } else if (k === "gun") {
        const S = CARD_BATTLE.shoot, ammo = typeof playerAmmo === "number" ? Math.max(0, playerAmmo) : 0, dmg = typeof weaponDamage === "function" ? weaponDamage() : 0;
        out.push({ kind: "shoot", tag: "ATTACK", name: "SHOOT", fx: S.shots[0] + " to " + S.shots[1] + " rounds at one enemy, at once: " + dmg + " a round.", ready: ammo > 0, ammo, col },
            { kind: "smash", tag: "ATTACK", name: "SMASH", fx: "A blow with the gun on an enemy next to you: " + CARD_BATTLE.smash.damage + ", no ammo. Too far, you walk up.", ready: true, col });
    }
    for (const id of CI) out.push(_cbConduitCard(id, col));   // (its class's Conduit cards, beside its own)
    if (!(cardBattleDeckOn() && !k && !CI.length)) out.push(k === "gun" ? { kind: "pass", tag: "HOLD", name: "HOLD FIRE", fx: "Keep your rounds: your turn passes.", ready: true, col } : { kind: "pass", tag: "HOLD", name: "HOLD", fx: k === "serum" ? "Keep your serum: your turn passes." : "Your turn passes.", ready: true, col });   // (with the deck and no turn of its own, the column is the hand's: no HOLD, rule 13a)
    if (_cb.turn && (_cb.turn.who === "you" || _cb.turn.who === "act") && _cb.youActed) for (const c of out) { c.ready = false; c.done = true; c.st = ""; }   // (it has had its turn this round)
    return out;
}
function _cbYouPlay(kind, target, id) {
    if (!_cbYouTurn() || _cbCurrent() !== player) return false;
    const say = w => { _cb.say = { text: "YOU · " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    if (kind === "pass") { _cb.youActed = true; _cb.conduitPick = null; _cbAfterAct(_cbF()); _cbRefresh(); return true; }
    if (kind === "conduit") return _cbConduitPlay(id, target, say);
    if (kind === "serum") {   // (the Mutator's HEALING SERUM, §2.70: one serum spent, the first turn's worth at once, the rest as the enemy turns begin)
        if (_cbYouKind() !== "serum") return false;
        if (!(_cbSerums() > 0) || typeof invRemove !== "function" || !invRemove(SERUM.item, 1)) return say("NO SERUM");
        const dose = { left: _cbSerumDoses() }; (_cb.serums || (_cb.serums = [])).push(dose); _cbSerumDose(dose);   // (its own first turn's worth: one already at work keeps to the enemies' turns)
        if (typeof tutTally === "function") tutTally("serum");   // (the class's stage counts a serum used: js/tutorial.js)
        _cb.turn = { who: "act", f: player, kind: "serum", id: null, target: null, t0: _cbF(), hit: 0, fired: true, saved: null, last: _cbF() };
        _cb.youActed = true; _cbRefresh(); return true;
    }
    if (_cbYouKind() !== "gun" || (kind !== "shoot" && kind !== "smash")) return false;
    const live = _cb.foes.filter(_cbFoeOk); if (!live.length) return false;
    if (live.indexOf(target) < 0) target = _cbNearest(player, live);
    if (kind === "smash") {   // (close up: next to it, the blow at once; else its turn is the walk towards it, the card still ready: §2.39, as a follower's)
        const walk = _cb.lay && !_cbCanHit(player, target, "smash") ? _cbWalkPath(player, target, "smash", null) : null;
        if (_cb.lay && !walk && !_cbCanHit(player, target, "smash")) return say("NO WAY THROUGH");
        _cb.turn = { who: "act", f: player, kind: "smash", id: null, target, t0: _cbF(), hit: 0, fired: false, saved: null, walk, wi: 0, arrived: 0, last: _cbF() };
        _cb.youActed = true; _cbRefresh(); return true;
    }
    if (!(playerAmmo > 0)) return say("NO AMMO");
    if (typeof facilityShotClear === "function" && !facilityShotClear(player.x, player.y, target.x, target.y)) return say("NO CLEAR SHOT");   // (the rounds are the gun's own: a wall or cover between stops them, docs/COMBAT.md §8)
    const S = CARD_BATTLE.shoot, n = S.shots[0] + Math.floor(Math.random() * (S.shots[1] - S.shots[0] + 1));
    _cb.turn = { who: "act", f: player, kind: "shoot", id: null, target, t0: _cbF(), hit: 0, fired: false, saved: null, shots: n, shot: 0, last: _cbF() };
    _cb.youActed = true; player.attackCooldown = 0; _cbRefresh(); return true;
}
// its burst, each frame of its turn: a round as often as the gun fires, at its enemy while it stands, till the burst is spent or the rounds are; then, the last round landed and a beat on, the next turn
function _cbShootTick(T, f0) {
    const C = CARD_BATTLE, t = T.target, more = T.shot < T.shots && _cbFoeOk(t) && playerAmmo > 0;
    if (more && (player.attackCooldown || 0) <= 0) {
        let ok = false; _cb.shooting = true; try { ok = typeof firePlayerShot === "function" && firePlayerShot(t) === true; } finally { _cb.shooting = false; }
        if (ok) { T.shot++; T.fired = true; T.last = f0; } else T.shots = T.shot;   // (a round that would not go off ends the burst)
        return;
    }
    if (more && f0 - T.t0 < C.actMax) return;   // (the gun cycles)
    const flying = typeof followerProjectiles !== "undefined" && followerProjectiles.some(p => p && p.source && p.source.isPlayer);
    if ((!flying && f0 - T.last >= C.beat) || f0 - T.t0 >= C.actMax || !_cb.foes.some(_cbFoeIn)) _cbAfterAct(f0);
}
// its SMASH, each frame of its turn: the walk when it is out of reach (then the next turn); else the blow at once, the cube lunging at its enemy and eased back to its square, and a beat on the next turn
function _cbSmashTick(T, f0) {
    const C = CARD_BATTLE, t = T.target, live = _cb.foes.some(_cbFoeIn);
    if (T.walk) { if (_cbWalkTick(T, player) || !live) _cbAfterAct(f0); return; }
    if (!T.fired) {
        T.fired = true; T.last = f0; if (!_cbFoeOk(t)) return;
        const dx = t.x - player.x, dy = t.y - player.y, d = Math.hypot(dx, dy) || 1, src = { x: player.x, y: player.y, team: "green", element: null, isPlayer: true };
        if (typeof applyDamage === "function") applyDamage(t, C.smash.damage, src, null, false, false, typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null);
        player.x += dx / d * C.smash.lunge; player.y += dy / d * C.smash.lunge; if (Number.isFinite(player.visualX)) { player.visualX = player.x; player.visualY = player.y; }   // (the lunge: _cbSlide eases it back to its square)
        if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: t.x, y: t.y, color: "#ffd9a0", radius: 0.7, life: 16 });
        if (typeof shake !== "undefined") shake = Math.max(shake, 4);
        return;
    }
    if (f0 - T.last >= C.beat || !live) _cbAfterAct(f0);
}
function _cbYourTurn() {
    cardRoundOver(); if (typeof habitSoakNow === "function") habitSoakNow();   // (OPEN CIRCUIT and WARRANTY: the round just played, before its cards are forgotten and the next draw: js/cardburn.js)
    _cbTcPlacedClear(); _cb.acted.clear(); _cb.youActed = false; _cb.guarded = false; if (typeof cubeOptionsRound === "function") cubeOptionsRound(); _cb.tag = null; _cb.conduitPick = null; if (_cb.inst) instinctRoundArc();   /* (ARCHETYPES: HARVEST settled, the round's count anew) */ _cb.orders = []; _cb.playing = false; _cb.playLoop = false; _cb.popPick = null; _cb.kindled = false; for (const a of _cb.foes || []) if (a) a._cbBait = null; for (const f of _cbSquad()) if (f) f._cbActWord = null; _cbBlockClear(true); _cb.instAp = 0;   /* (the top level's +1 action dropped, 2026-12-19: "Drop it") */ for (const f of _cbSquad()) if (f) f._cbInstAp = 0;   // (BLOCK lasts until that follower's next turn: §2.83; INSTINCT LEVEL 5: the squad's action point, _cbSecondOk)
    for (const [f, c] of _cb.charge) { if (!_cbAlive(f)) { _cb.charge.delete(f); continue; } c.left--; if (c.left > 0 && !CARD_BATTLE.showAll) _cb.acted.add(f); }   // (still charging: its turn is a moment of CHARGING, _cbWaitBeat; charged: it fires at its turn. It passed unseen before build 2026-11-17fb)
    _cb.round++; if (_cb.round === 1) _cb.log = []; _cbLogAdd("ROUND " + _cb.round, "round"); _cbDiceRound(); if (typeof passivesRoundStart === "function") passivesRoundStart();   // (PASSIVES: COLD SNAP snapshot, EVENT SHADOW, js/passives.js)
    if (typeof teamworkRound === "function") teamworkRound();   // (whoever ELSEWHERE sent away is back; HONEYBANE's healing again: js/teamwork.js)
    _cbEquipRound();   // (REGROWTH SAC, DYNAMO: THE EQUIP CARDS IN A BATTLE)
    if (typeof comboRoundStart === "function") comboRoundStart(); if (typeof cardHazeRound === "function") cardHazeRound();   // (SMOKE BOMB: thinner, or gone)
    if (_cb.res && _cb.res.round < _cb.round) cardBattleRoundWave();   // (THE RESONANCE WAVE: a smaller one each round while it lasts)
    for (const f of _cbSquad()) if (f) _cbSureArm(f, false);   // (SURE THING placed in a round its follower did not attack: its ×3 waits on the next attack)
    for (const f of _cbSquad()) if (f) { f._cbSpeedPt = !CARD_BATTLE.noPoints && cardBattleFast(f, true); f._cbAtk = 0; if (f._cbSpeedPt) f._cbExtra = (f._cbExtra || 0) + 1; }   // (SPEED: a FAST one's second action point this round)
    if (cardBattleEnergyOn() && !cardBattleDeckOn()) _cbEnDraw(ENERGY_HAND.draw + _cb.en.draw);   // (ENERGY IN THE HAND without the deck: the round's draw)
    if (cardBattleDeckOn()) { _cbRoundDraw(); if (typeof circuitTutorialLessonTopUp === "function") circuitTutorialLessonTopUp();   /* (THE CIRCUIT'S TUTORIAL: the energy your followers' basic attacks cost, at the least: a Mage is never left unable to make its attack, js/circuittutorial.js) */ if (typeof cubeSupplyRound === "function") cubeSupplyRound();   /* (ONE DECK: as many cards as the Instinct level, within the hand's cap, the level, since 2026-12-20; no opening hand since 2026-12-20) */ _cb.tc.short = 0; _cbShuffleCheck(); cardPileMark(_cb); if (typeof player !== "undefined" && player) _cb.popPick = player; }   // (THE DECK: the round's tactic cards; the SHUFFLE card once a kind has run out; the round opens on you and your hand, the followers then in any order: INSTINCT-BATTLES.md §2.4 rule 13a, the owner, 2026-12-04)
    if (typeof cardSnoozeWake === "function") cardSnoozeWake();   // (SNOOZE BUTTON: awake, loaded: js/loadedenergy.js)
    for (const f of _cbSquad()) if (f && _cbResting(f)) { _cb.acted.add(f); f._cbStunLost = true; _cbLogAdd(_cbLogName(f) + " \u00b7 " + cardRestWord(f) + " \u00b7 NO ORDER THIS ROUND", "you"); }   // (OVERCHARGE reworked, 2026-12-19: no order this round, no second one either; its roster tile says so, cardBattleCharged)
    if (_cb.round > 1) for (const m of _cb.cd.values()) for (const id in m) if (m[id] > 0) m[id]--;
    if (_cb.round > 1) for (const f of _cbSquad()) if (f && f._cbVirulent > 0 && !(CARD_BATTLE.typed && f._cbVirAt === _cb.round - 1)) f._cbVirulent--;   // (VIRULENCE, step 5: its turns, one a round; an ACTION card is its turn, so its 3 are the 3 after the card's round: THE PLAYTEST, docs/TACTIC-PLAYTEST.md)
    if (_cb.round > 1 && !_cbSpeedOn()) _cbStatusTurn("foes");   // (the enemies' turn over: a turn on the statuses, §2.52; BY SPEED, counted as the round played out: _cbSpeedEnd)
    if (_cb.round > 1 && typeof cardUltTurnEnd === "function") cardUltTurnEnd();   // (and on what an Ultimate holds, shields or walls: §2.64)
    for (const f of _cbSquad()) if (f && !CARD_BATTLE.showAll && (_cbHeldSpend(f) || f._consume)) _cb.acted.add(f);   // (the Sundew holds still while it digests, §2.64: it plays no card; its turn is a moment of DIGESTING, _cbWaitBeat; and one stunned or slowed loses its turn, _cbHeldWord)
    if (typeof cardShapeStays === "function") cardShapeStays("you");   // (an area whose turns are over closes; last round's draws and bracing end: §2.48)
    if (CARD_BATTLE.dealt && !cardBattleDeckOn()) for (const f of _cbSquad()) _cbDeal(f);   // (THE DEAL: each of yours its three, docs/DEALT-CARDS.md; with THE DECK the hand is the squad's, below)
    if (typeof sonarPingRound === "function") sonarPingRound(_cbSquad(), _cb.round);   // (the Divepod's SONAR PING as your round begins, now and then: js/evolution.js; docs/WATER-LINE.md stage 3)
    _cb.sqAll = []; _cb.slot = null; _cb.miss = null; _cb.chain = null; _cb.pass = null; _cb.trail = null;
    if (_cbSpeedOn()) _cbFoeBlockClear(true);
    _cb.turn = { who: "you", t0: _cbF() };
    if (typeof cardSetupBegin === "function" && cardSetupBegin()) return;   // (SETUP: the field changes first, each side one card; the enemies plan, and the round goes on as below, once it is over: js/setupphase.js)
    _cbPlanBegin();
}
function _cbPlanBegin() {   // YOUR PLANNING BEGINS: at once, or as SETUP ends
    if (_cbSpeedOn()) _cbFoePlan();   // (BOTH SIDES PLAN: last round's enemy blocks are down; the enemies pick now, unseen, before you plan)
    if (typeof gearRoundStart === "function") gearRoundStart();   // (RELAY, worn by last round's last to act: its step is for the planning, so after SETUP: js/gearpieces.js)
    if (typeof circuitTutorialLessonRound === "function") circuitTutorialLessonRound();   // (THE CIRCUIT'S TUTORIAL: a Carrier match's scripted lesson for this round, js/circuittutorial.js)
}
// PLAY A CARD (the drag, §2.17; the tests call it too): `f` a member of the squad still up, `kind` "basic", "move" (with its `id`) or "ult", `target` the enemy it was dropped on (another
// place: the nearest enemy to it; the agent's, for a move with no single target, §11.4). False when it cannot be played now.
// CHARGE AND COOL DOWN, BY CLASS (the owner, 2026-11-18: "you can't use some attacks until you wait a turn charge up [...] the [Mage's] normal [attack] and the secondary [attack]. The ultimate don't
// have a cast; the brawler they can attack immediately but they have a cool down, and a technician, they have a wind up and a cool down"; asked: "Charges now, fires next turn", "Both charge up", "From
// each move's wait time"): a MAGE's basic attack and second attack CHARGE: played on an enemy, it charges (its turn is over) and the attack fires on its own at its turn when the charge is done (using that
// turn); no cooldown. A BRAWLER's attacks fire at once; its second attack then COOLS DOWN (its RECHARGE). A TECHNICIAN's second attack charges, fires, then cools down; its basic fires at once. An
// ULTIMATE fires at once. The lengths: a move's wait time at 2 s a turn (a part counts whole, at least 1); a Mage's basic, 1 turn.
_cb.charge = new Map();   // follower → { kind, id, target, aim, left: turns still to charge }
_cb.serums = [];   // the Mutator's serums at work (§2.70): each { left: the turns' worth still to come }
function _cbChargeTurns(f, kind, id) {
    if (!f || kind === "ult" || !CARD_BATTLE.byClass || cardBattleEnergyOn()) return 0;   // (ENERGY IN THE HAND: no charging, §2.2 rule 6)
    if (kind === "move" && typeof metalOwnClock === "function" && metalOwnClock(id)) return 0;   // (SILVERHOOD's THERE AND BACK, the ACCELERATOR BUG's FAST LANE: js/metalmoves.js)
    if (kind === "move" && typeof rockOwnClock === "function" && rockOwnClock(id)) return 0;   // (CAPSTONE's RING OF STONES, AMBERLASH's TONGUE GRAB: js/rockmoves.js)
    if (kind === "move" && typeof groundOwnClock === "function" && groundOwnClock(id)) return 0;   // (ADOBE's BOULDER, DUST FEELER's TUNNEL: a clock of their own, js/groundmoves.js)
    const m = kind === "move" ? _cbMv(id) : null, t = m ? _cbTurns(m.windup) : 1;
    const role = _cbRole(f);
    if (role === "sniper") return t;               // (a Mage: both its cards)
    if (role === "camper") return kind === "move" ? t : 0;   // (a Technician: its second attack)
    return 0;                                         // (a Brawler: at once)
}
function _cbMv(id) { return (typeof techSecondMove === "function" && techSecondMove(id)) || (typeof MOVES !== "undefined" && MOVES[id]) || null; }   // (a move as a card reads it: a Technician's new Secondary too, js/techsecond.js)
function _cbCools(f, kind, id) { return kind === "move" && !!f && !(typeof equipCardAtkIs === "function" && equipCardAtkIs(id)) && (!CARD_BATTLE.byClass || _cbRole(f) !== "sniper" || (typeof groundOwnClock === "function" && groundOwnClock(id)) || (typeof rockOwnClock === "function" && rockOwnClock(id)) || (typeof metalOwnClock === "function" && metalOwnClock(id)) || (f.evolved === "hornshell" && id === "echo_pulse")); }   // (Hornshell trim, 2026-12-23: ECHO PULSE recharges 1 round though a Mage, js/passives.js)   // (ADOBE's BOULDER recharges though a Mage's: js/groundmoves.js groundOwnClock)
function _cbRole(f) { const d = f && f.evolved && typeof evolvedDef === "function" ? evolvedDef(f) : null; return (d && d.role) || (f && f.role); }   // (its form's class: an evolved one's is fixed by its form)   // (a Brawler's and a Technician's second attack cool down; a Mage's does not)
// A FLASK IN A BATTLE (the owner, 2026-12-06: "you should be able to target explosive items on the map with mages to make them explode"; asked, of when: "It can be done in and outside of a
// battle"; of the blast: "As today"; of the card: "Basic attack"; build 2026-11-17hq): in your round a Mage's basic attack card let go on an explosive flask in the battle's room (its stand-in,
// js/hazards.js hazardTarget) is that Mage's card, played on it: paid and counted as its basic attack (its energy, its action point, Instinct, the card market), and its turn is the shot. A bolt in its
// element's colour flies to the flask and sets it off, as any shot does, and the blast is today's (HAZARD: everyone within 2 tiles hurt, more near the middle, your side too; other flasks caught in it go
// off a moment later). The turn ends a moment after the blast. Only a Mage (the owner, 2026-11-13: "Only mages sounds good"), and only its basic card. The owner's answers (2026-12-06,
// docs/OPEN-QUESTIONS.md §2-hq): only the explosive flask ("Leave it out", the acid one); the shot never charges ("Keep: never charges"); a Mage that cannot see it walks toward it ("Walk toward
// it", build 2026-11-17hs: MOVE NOW, ATTACK LATER, §2.39, as for an enemy out of reach: its turn is the walk to a square it can shoot it from, its card still ready for a later turn).
function cardBattleFlask(f, t) {
    if (!t || !t.isHazardTarget || t.dead || !t.solid || t.solid.kind !== "hazard_explosive" || !cardBattleActive() || !_cb.lay) return false;
    if (_cb.lay.room && typeof facilityRoomIdAt === "function" && facilityRoomIdAt(t.x, t.y) !== _cb.lay.room) return false;
    return !!f && !(typeof player !== "undefined" && f === player) && _cbRole(f) === "sniper" && _cbSquad().indexOf(f) >= 0;
}
// the explosive flasks of the battle's room, as targets (the auras, the tests)
function cardBattleFlasks() {
    if (!cardBattleActive() || !_cb.lay || typeof hazardSolids !== "function" || typeof hazardTarget !== "function") return [];
    return hazardSolids().map(hazardTarget).filter(t => t && t.solid.kind === "hazard_explosive" && !t.dead && (!_cb.lay.room || typeof facilityRoomIdAt !== "function" || facilityRoomIdAt(t.x, t.y) === _cb.lay.room));
}
// the card played on it (cardBattlePlay, after its action point is taken): its turn, or false with why in the banner
function _cbFlaskPlay(f, t) {
    const say = w => { _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    const card = cardBattleCards(f).find(c => c.kind === "basic"); if (!card || !card.ready) return false;
    if (!_cbCanHit(f, t, "basic", null)) {   // (out of its sight: its turn is the walk toward a square it can shoot it from, the card still ready: §2.39, as for an enemy)
        const walk = _cb.lay ? _cbWalkPath(f, t, "basic", null) : null; if (!walk) return say("NO WAY THROUGH");
        _cb.turn = { who: "act", f, kind: "basic", id: null, target: t, t0: _cbF(), hit: 0, fired: false, saved: null, walk, wi: 0, arrived: 0 }; _cb.acted.add(f); instinctWalkStart(_cb.turn, f);
        _cbRefresh(); return true;
    }
    const T = { who: "act", f, kind: "flask", id: null, target: t, t0: _cbF(), hit: 0, fired: false, saved: null };
    if (cardBattleEnergyOn() && !_cb.playing) { const p = _cbEnPay(f, "basic", null); if (p === null) return say(_cbEnWhy(f, "basic", null)); T.paid = p; }
    _cb.turn = T; _cb.acted.add(f); _cbMarketUse(marketAttackKey(f, "basic", null), 1);   /* (a flask is no enemy: no attack counted for Instinct, ARCHETYPES) */
    _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 SHOOTS THE FLASK", until: _cbF() + 120 }; _cbLogAdd(_cbLogName(f) + " \u00b7 SHOOTS THE FLASK", "you");   // (THE BATTLE LOG, build hn: its line; the blast's hits, cardBattleLogBlast)
    _cbRefresh(); return true;
}
// its turn, each frame: the shot (a bolt with no hit of its own: where it ends, the flask goes off), then a moment after the blast, the next turn
function _cbFlaskTick(T, f0) {
    const f = T.f, t = T.target, C = CARD_BATTLE;
    if (!T.fired) {
        T.fired = true;
        if (f && !f.dead && f.health > 0 && t && !t.dead) {
            const dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy) || 1, el = f.element && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === f.element) : null;
            f.dirX = dx / d; f.dirY = dy / d;
            const p = typeof spawnFollowerProjectile === "function" ? spawnFollowerProjectile(f, t, el ? el.color : "#ffe733", 0, 5, null, null, { speed: C.flask.speed, onLand: () => { if (typeof hazardTargetHit === "function") hazardTargetHit(t); } }) : null;
            if (p) { p.noHitDetect = true; p.life = Math.max(1, Math.ceil(d / C.flask.speed)); } else if (typeof hazardTargetHit === "function") hazardTargetHit(t);
        }
        return;
    }
    if (!T.hit && t && t.dead) T.hit = f0;   // (it has gone off)
    if ((T.hit && f0 - T.hit >= C.flask.after) || f0 - T.t0 >= C.actMax || !f || f.dead || !(f.health > 0) || !_cb.foes.some(_cbFoeIn)) { _cbActEnd(); if (f) _cbResquare(f); _cbAfterAct(f0); }
}
function cardBattlePlay(f, kind, id, target, fire) {
    const T0 = _cb.turn, dropped = target; if (!cardBattleActive() || !T0 || T0.who !== "you") return false;
    if (typeof cardSetupRefuse === "function" && !_cb.playing && cardSetupRefuse(f, kind, id)) return false;   // (SETUP: only a card that changes the field, js/setupphase.js)
    if (kind === "shuffle" && cardBattleDeckOn() && !_cb.playing) return cardBattleShuffle();   // (SHUFFLE: nobody's card, whoever it was dropped on or dragged from)
    if ((kind === "team" || (kind === "chance" && CARD_CHANCE[id] && CARD_CHANCE[id].team)) && cardBattleDeckOn() && !_cb.playing) return cardBattleTeam(id, target && target !== true && _cbSquad().indexOf(target) >= 0 ? target : f);   // (A TEAM CARD: the cube's, whoever it was dropped on; CASH OUT: on that one)
    if (typeof player !== "undefined" && f === player && kind === "option") return typeof cubeOptionPlay === "function" ? cubeOptionPlay(id, target) : false;   // (THE CUBE'S OPTIONS: at any time in your round, once a round)
    if (typeof player !== "undefined" && f === player) return _cbYouPlay(kind, target, id);   // (THE GUNSLINGER'S TURN, §2.66: SHOOT or HOLD FIRE)
    if (kind === "chance" && cardBattleDeckOn() && !_cb.playing) return _cbTcPlace(f, id, target);   // (A TACTIC CARD FROM THE HAND, step 5: placed at once, free of the action point; an attack card the twist on its next basic hit)
    if (planOn() && !_cb.playing) return _cbOrder(f, kind, id, target);   // (THE PLANNED TURN: held, played at END TURN)
    if (!f || f.dead || !(f.health > 0) || _cbSquad().indexOf(f) < 0 || (!_cb.playing && f !== _cbCurrent())) return false;   // (one card each a round, each in its turn: the squad's order; in a play-out the order's)
    if (!_cb.playing && _cb.acted.has(f) && f._cbSpeedPt && _cbIsAttack(kind) && f._cbAtk > 0 && !(f._cbExtra > 1)) return false;   // (SPEED: a FAST one's second point is never a second attack)
    if (_cb.acted.has(f)) { if (!_cbSecondOk(f) || _cb.playing) return false; _cbSecondUse(f); _cb.acted.delete(f); }   // (a second action point, step 5: spent now)
    if (!_cb.playing && _cbIsAttack(kind)) f._cbAtk = (f._cbAtk || 0) + 1;
    const live = _cb.foes.filter(_cbFoeOk); if (!live.length) return false;
    if (kind === "basic" && target && target.isHazardTarget) return cardBattleFlask(f, target) ? _cbFlaskPlay(f, target) : false;   // (A FLASK IN A BATTLE: a Mage's basic card on it)
    // A CHANCE CARD (CARD_CHANCE): a guard one is a block with its twist; an attack one is its basic attack with its twist, at once
    let chance = null, held = false;
    if (kind === "basic" && cardBattleDeckOn() && f._cbModHold && f._cbMod && f._cbMod.attack) { chance = f._cbMod; held = true; }   // (THE DECK: a tactic attack card placed on it earlier is the twist on this basic hit, step 5: TAG TEAM's hand-off, OVERCHARGE's short hand come with it)
    if (kind === "chance") {
        chance = CARD_CHANCE[id]; if (!chance || (!(_cb.playing && cardBattleDeckOn()) && !cardBattleCards(f).some(c => c.kind === "chance" && c.id === id && c.ready))) return false;   // (THE DECK: a held order's card left the hand as it was given: in the play-out it is the order's)
        if (chance.self) {
            if (chance.guard) { f._cbBlock = true; f._blockUntil = 0; f._cbPerfect = !!chance.perfect; f._cbCounter = !!chance.counter; f._cbSoften = chance.soften > 0 ? chance.soften : 0; }
            if (chance.steady) f._cbSteady = true;
            if (chance.focus) { f._cbFocus = chance.focus; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "FOCUS", color: "#ffe733", size: 13, life: 50, vy: -0.04 }); }
            if (chance.rally) _cbRally(f, chance);
            if (chance.cover) f._cbCover = true;
            if (chance.ap) f._cbExtra = (f._cbExtra || 0) + chance.ap;   // (QUICK STEP in the old deal: the card is its order, and it gives one back: a second order this round)
            if (chance.guard) _cbShieldBash(f);
            if (cardBattleDeckOn() && !_cb.playing) _cbTcSpend(id);   // (THE DECK: the hand's card, spent)
            else if (!cardBattleDeckOn()) _cbMarketUse(marketTacticKey(id), 1);   // (THE CARD MARKET: the old deal's chance card, used; with THE DECK it was used as it was spent)
            _cb.acted.add(f); instinctAction(f, "chance", id);
            _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 " + chance.name, until: _cbF() + 120 }; _cbLogAdd(_cbLogName(f) + " \u00b7 " + chance.name, "tactic", chance.fx ? { fx: chance.fx } : null); cardBattleTacticPop(f, id);
            if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: f.x, y: f.y, radius: 0.9, color: chance.guard && !chance.counter ? CARD_BATTLE_BLOCK.col : chance.rally ? "#7dff9a" : "#ffe733", life: 34 });
            _cbAfterAct(_cbF()); _cbRefresh(); return true;
        }
        kind = "basic"; id = null; fire = true;   // (its basic attack from here, with no charge)
    }
    // THE SHAPE'S AIM (§2.48, js/cardshapes.js): let go on an enemy (`target`), on a floor square ({ x, y, tile: true }) or anywhere, as its shape takes it. A blast or the decoy let go on an
    // enemy takes that enemy's square; let go nowhere, a card takes the nearest enemy (or its square), as before (§11.4)
    const def = typeof cardShapeDef === "function" ? cardShapeDef(f, kind, id) : null, aimK = def ? cardShapeAim(def) : "foe";   // (an Ultimate's shape too: js/cardults.js §2.64)
    let aim = null;
    if (aimK === "tile" && target && target.tile && Number.isFinite(target.x) && Number.isFinite(target.y)) { const h = cardHex(target.x, target.y); aim = { x: h[0], y: h[1], tile: true }; }
    if (live.indexOf(target) < 0) target = _cbNearest(f, live);
    if (aimK === "tile" && !aim) { const q = _cbSq(target), h = cardHex(q[0], q[1]); aim = { x: h[0], y: h[1], tile: true }; }
    if (aimK === "foe") aim = target;
    // A CHARGED ATTACK GOES OFF (the owner, 2026-11-30, of a Mage: "whenever they're charging up an attack. It doesn't let them use the attack the next turn"): it was its card when it was played; the hand
    // dealt since (THE DEAL, docs/DEALT-CARDS.md) seldom holds it again, and it was looked for there, so the charge was spent and nothing went off. A charge's card is any of its own (_cbAllCards)
    const card = chance || (_cb.playing && cardBattleDeckOn() && (kind === "block" || kind === "shuffle")) ? { ready: true } : (fire === "charged" ? _cbAllCards(f) : cardBattleCards(f)).find(c => c.kind === kind && (kind !== "move" || c.id === id));   // (THE DECK: a held BLOCK or SHUFFLE is the order's, as a chance card is)
    if (!card || (!card.ready && !fire)) return false;
    const aimSq = t => t && t.tile && Number.isFinite(t.x) && Number.isFinite(t.y) ? cardHex(t.x, t.y) : null;
    const say = w => { _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " · " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };   // (said in the banner for 2 s: words over the world wait while the battle's camera is up, js/drops.js)
    // SHUFFLE (THE DECK, §2.5a): the used cards of both kinds go back into the deck, dealt from next round; it is the follower's action, it costs no energy
    if (kind === "shuffle") {
        if (!cardBattleDeckOn() || (!_cb.playing && !_cbTcSpend("shuffle"))) return false;
        _cbShuffleBack(); _cb.acted.add(f);
        _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 SHUFFLE \u00b7 THE USED CARDS ARE BACK IN THE DECK", until: _cbF() + 120 };
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "SHUFFLE", color: "#ffe733", size: 13, life: 50, vy: -0.04 });
        _cbAfterAct(_cbF()); _cbRefresh(); return true;
    }
    // BLOCK (§2.83): let go anywhere over the fight, it braces where it stands: its turn is over, and until its next turn it takes half damage and is not moved. With THE DECK it was a card of the hand
    // (§2.2 rule 5) till 2026-12-11; now every follower's own, as its Basic is (INSTINCT-BATTLES.md §9.33)
    if (kind === "block") {
        f._cbBlock = true; f._blockUntil = 0; _cb.acted.add(f); _cbShieldBash(f);
        _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " · BLOCKING · HALF DAMAGE TILL ITS NEXT TURN", until: _cbF() + 120 }; _cbLogAdd(_cbLogName(f) + " \u00b7 BLOCKS", "you");
        if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: f.x, y: f.y, radius: 0.8, color: CARD_BATTLE_BLOCK.col, life: 30 });
        _cbAfterAct(_cbF()); _cbRefresh(); return true;
    }
    // THE MOVE CARD (§2.56): let go on a free square in its reach, its turn is the walk there (round everyone); anywhere else, nothing is played
    if (kind === "walk") {
        const t = aimSq(dropped), walk = t && _cb.lay ? _cbStepPath(f, t[0], t[1]) : null, G = t && !walk ? _cbGrid(f) : null;
        if (!walk) return say(!t ? "DROP IT ON A HEX" : G && (G.taken.has(G.K(t[0], t[1])) || G.k0 === G.K(t[0], t[1])) ? "THAT HEX IS TAKEN" : "OUT OF ITS REACH");
        _cb.turn = { who: "act", f, kind, id: null, target: null, t0: _cbF(), hit: 0, fired: false, saved: null, walk, wi: 0, arrived: 0 }; _cb.acted.add(f); instinctWalkStart(_cb.turn, f); instinctAction(f, "walk", null);   /* (ARCHETYPES: a MOVE is the MOVE cards' action) */
        _cbRefresh(); return true;
    }
    // MOVE NOW, ATTACK LATER (§2.39): it cannot hit that enemy (or reach and see that square) from its square: its turn is a walk towards one it can (the card stays ready); no way nearer, nothing is
    // played. A card played anywhere needs no walk.
    const reachT = aimK === "tile" ? aim : target;
    if (kind !== "ult" && _cb.lay && aimK !== "any" && !_cbCanHit(f, reachT, kind, id) && !(_cb.pass && _cb.pass.by === f && _cb.pass.t === target && (kind === "basic" || (_cb.pass.cast && _cb.pass.kind === kind)))) {   /* (PASSING BY: its basic hit at one that left its reach this round is made from where it stands, no walk: _cbSpeedOrder) */
        const walk = _cbWalkPath(f, reachT, kind, id);
        if (!walk) return say("NO WAY THROUGH");
        _cb.turn = { who: "act", f, kind, id: kind === "move" ? id : null, target, t0: _cbF(), hit: 0, fired: false, saved: null, walk, wi: 0, arrived: 0 }; _cb.acted.add(f); instinctWalkStart(_cb.turn, f);
        if (held) { /* (the placed twist stays on it for the hit that comes: _cbActEnd keeps it through a walk) */ }
        else if (chance && cardBattleDeckOn()) { if (_cb.playing) _cbTcBack(Object.keys(CARD_CHANCE).find(k => CARD_CHANCE[k] === chance)); }   // (THE DECK: a chance attack that only walked goes back to the hand; given now, it was never spent)
        else if (chance && _cb.decks) { const D = _cb.decks.get(f), h = D && D.hand.find(c => c.kind === "chance" && CARD_CHANCE[c.id] === chance); if (h) h.kept = true; }   // (a chance attack that only walked is not lost: it is in its next hand, _cbDeal)
        _cbRefresh(); return true;
    }
    const S = def && _cb.lay && typeof cardShapeFor === "function" ? cardShapeFor(f, kind, id, aimK === "any" ? null : aim) : null;
    if (S && !S.ok) return say(S.why);   // (nothing in its shape to strike: not played, its card still ready)
    const ct = fire ? 0 : _cbChargeTurns(f, kind, id);
    if (ct > 0) {   // (it charges: its turn is over; the attack fires on its own when the charge is done)
        const cMods = CARD_BATTLE.typed && f._cbMods ? f._cbMods.filter(m => _cbOnKind(m, kind)) : null; if (cMods && cMods.length) f._cbMods = f._cbMods.filter(m => !_cbOnKind(m, kind));   // (CARD TYPES: the MODIFY cards on it wait with the charge)
        _cb.charge.set(f, { mods: cMods && cMods.length ? cMods : null, kind, id: kind === "move" ? id : null, target, aim: aimK === "tile" ? aim : aimK === "any" ? null : target, left: ct });
        _cb.acted.add(f); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "CHARGING", color: "#ffe733", size: 12, life: 50, vy: -0.03 });
        _cbAfterAct(_cbF()); _cbRefresh(); return true;
    }
    const T = { who: "act", f, kind, id: kind === "move" ? id : null, target, t0: _cbF(), hit: 0, fired: false, saved: { alt: f.alt || null, both: !!f.altBoth }, shape: S };
    if (kind === "move" && S && cardBattleSpreadOn(f, id)) { T.spread = new Set(); T.moved = new Set(); }   // (THE SECONDARY AS A SPREAD ATTACK)
    if (chance) { T.chance = chance.name; T.chanceId = Object.keys(CARD_CHANCE).find(k => CARD_CHANCE[k] === chance) || null; f._cbMod = chance; if (held) T.held = true; if (T.chanceId) cardBattleTacticPop(f, T.chanceId); }
    if (CARD_BATTLE.typed && cardBattleDeckOn() && !chance && f._cbMods && (kind === "basic" || kind === "move" || kind === "ult")) { const L = f._cbMods.filter(m => _cbOnKind(m, kind)).map(m => m.C);   // (CARD TYPES: the MODIFY cards on this attack, on its every blow this turn)
        if (L.length) { f._cbMods = f._cbMods.filter(m => !_cbOnKind(m, kind)); f._cbModsOn = L; T.mods = L; T.held = true; T.chance = L.map(C => C.name).join(" + "); T.chanceId = _cbChanceId(L[0]); if (T.chanceId) cardBattleTacticPop(f, T.chanceId);
 } }
    if (f._cbFocus > 1 && cardBattleDeckOn()) T.focused = f._cbFocus;   // (FOCUS spent on this attack: said in the banner and the log, THE PLAYTEST)
    { const fx = chance ? chance.fx : card && card.fx && kind !== "basic" ? card.fx : null; _cbLogAdd(_cbLogName(f) + " \u00b7 " + (chance ? chance.name : card && card.name ? String(card.name).toUpperCase() : kind === "basic" ? "BASIC ATTACK" : String(kind).toUpperCase()) + (T.focused ? " \u00b7 FOCUSED \u00d7" + T.focused : ""), "you", (fx || T.mods) ? { fx: fx ? String(fx) : "", mods: T.mods ? T.mods.map(C => C.name) : null } : null); }   // (THE BATTLE LOG: what it plays, as it plays out)   // (its blow this turn carries the card's twist: js/helpers.js applyDamage)   // (what it does, after its name; a plain basic hit's line, "Its target", says nothing)
    const payK = chance && !held ? "chance" : kind, payId = chance && !held ? T.chanceId : id;   // (a placed twist was paid as it was placed, step 5: this is its basic hit, free)
    if (kind === "move") {
        f.alt = id; f.altBoth = false; f._altWind = 0; f._altLive = null; f._altReadyAt = 0; f._altRest = false; f._altTurn = false;
        if (_cbCools(f, kind, id)) { let m = _cb.cd.get(f); if (!m) { m = {}; _cb.cd.set(f, m); } m[id] = (card.recharge || 1) + 1 + (_cbModFlag(f, "move", "shortFuse") ? 1 : 0); }   // (SHORT FUSE: its recharge a round longer)
        else if (kind === "move" && _cbModFlag(f, "move", "shortFuse")) f._cbFuseDebt = (f._cbFuseDebt || 0) + 1;   // (SHORT FUSE on a Secondary with no recharge: the next costs 1 more)
        // (RECHARGE n TURNS: it sits out your next n turns; the count drops at the start of each of yours, so it shows n on the next)
    } else { f.alt = null; f.altBoth = false; f._altWind = 0; if (kind === "basic" && f.attackCooldown > 0) f.attackCooldown = 0; }   // (ITS BASIC HIT AT ONCE: a battle's turn is the follower's whole go, so its real-time rest left from its last hit is not waited out; till 2026-12-20 a hit could wait up to 0.75 s for it, the owner's "It pauses for too long")
    f._nearestEnemy = S && S.main ? S.main : target; f._enemyCacheFrame = 0;
    if (cardBattleEnergyOn() && !_cb.playing) { const p = _cbEnPay(f, payK, payId); if (p === null) return say(_cbEnWhy(f, payK, payId)); T.paid = p; }   // (ENERGY IN THE HAND: its cost, paid now when it was not held as an order; a tactic card's own, THE DECK)
    if (chance && !held && cardBattleDeckOn() && !_cb.playing) _cbTcSpend(T.chanceId);   // (THE DECK: the hand's card, spent)
    if ((kind === "basic" || kind === "move" || kind === "ult") && typeof habitShed === "function") habitShed(f);   // (A SPINE-LEG sheds 1 energy for this attack: js/habits.js)
    _cb.turn = T; _cb.acted.add(f); if (payK === "chance") instinctAction(f, payK, payId);   /* (a card played as the attack's own order: counted as a card) */ T.instK = payK; T.instId = payId; T.instAct = payK === "chance" ? "basic" : payK; T.instActId = payK === "chance" ? null : payId;   /* (ARCHETYPES: the attack itself is counted as its first blow lands on an enemy, cardBattleHit: "A miss earns nothing either", the owner, 2026-12-29) */   // (what it counted for Instinct: taken back if a block holds against it, cardBattleBlockedAttack)
    if (T.mods) for (const C of T.mods) { if (C.rest) _cbRestSet(f, C); if (C.amp) { f._cbAmp = C.amp; f._cbAmpSet = T; } }   // (AMPED: its next basic hits after this attack, cardBattleSet3Mult)   // (CARD TYPES: OVERCHARGE's round of rest, from the MODIFY cards on it; TAG TEAM marks the enemies it hits, _cbModHitOne)
    if (chance && chance.rest) _cbRestSet(f, chance);   // (OVERCHARGE in the old deal too)
    if (kind === "ult") {
        const meter0 = f.ultimateCharge; if (card.dealt || cardBattleEnergyOn()) f.ultimateCharge = Math.max(100, f.ultimateCharge || 0);   // (ENERGY IN THE HAND: paid in energy, the meter only fires it)   // (dealt by its meter's chance: it goes off whatever the meter, and empties it: THE DEAL)
        const FT = typeof floatingTexts !== "undefined" ? floatingTexts : null, n0 = FT ? FT.length : 0;
        if (_cbWhiffs(f)) { T.fired = true; T.whiff = true; f.ultimateCharge = 0; _cbMissSay(); }   // (ACCURACY: a single-target Ultimate missed, CONSUME: it goes off at nothing, spent)
        else T.fired = S && typeof cardUltFire === "function" ? cardUltFire(f, S, T) : typeof followerUltFire === "function" ? followerUltFire(f) : false;   // (on its shape, its lasting part on the battle's clock: js/cardults.js)
        if (T.fired && typeof sfxUlt === "function") sfxUlt(false);   // (js/sfx.js)
        if (!T.fired) {   // (an Ultimate that does not go off is not played, §2.58: FAULTLINE's opens the drawing of its path, which a turn does not wait for; CONTAMINATION NETWORK needs 2 toxic pods. The drawing called off, its turn and its card still its own)
            const aimed = typeof techAim !== "undefined" && techAim && techAim.f === f; if (aimed && typeof techAimCancel === "function") techAimCancel(true);
            const why = FT ? FT.splice(n0).map(t => t && t.text).filter(Boolean).pop() : null;   // (its own words, NEEDS 2 TOXIC PODS, in the banner: over the world they would wait till the battle is over)
            if (typeof habitShedBack === "function") habitShedBack(f); _cb.turn = T0; _cb.acted.delete(f); f.alt = T.saved.alt; f.altBoth = T.saved.both; if (card.dealt || cardBattleEnergyOn()) f.ultimateCharge = meter0; _cbEnRefundOnce(f, T.paid || _cb.playPaid);
            return say(aimed ? "ITS PATH IS DRAWN: NOT IN A BATTLE YET" : (S && S.why) || why || "IT CANNOT GO OFF HERE");
        }
    }
    if (chance && !cardBattleDeckOn()) _cbMarketUse(marketTacticKey(T.chanceId), 1);   // (THE CARD MARKET: the attack card played is used, and the old deal's chance card with it)
    _cbMarketUse(marketAttackKey(f, kind, id), 1); if (typeof repPlayed === "function") repPlayed(kind, T);
    if (kind === "move" && S && typeof cardShapeFire === "function") {   // (its move at once, on its shape: §2.48)
        const p0 = [f.x, f.y]; if (_cbWhiffs(f)) { T.fired = true; T.whiff = true; _cbMissSay(); } else T.fired = cardShapeFire(f, id, S); if (!T.fired) T.failed = true;   /* (ACCURACY: a single-target Secondary missed, TOXIC THREAD, TAPROOT: nothing of it, spent) */
        else if (Math.hypot(f.x - p0[0], f.y - p0[1]) > 0.5) { T.anc = [f.x, f.y]; T.px = f.x; T.py = f.y; }   // (carried as it went off, a dash: held where it was carried, not eased back to its square, _cbTether; its square after, _cbResquare: §2.57)
    }
    _cbRefresh(); return true;
}
function _cbActEnd() {
    const T = _cb.turn; if (!T || T.who !== "act") return;
    if (T.spread && T.fired && !T.spreadDone && typeof cardShapeSpreadEnd === "function") { T.spreadDone = true; try { cardShapeSpreadEnd(T); } catch (e) {} }   // (a spread Secondary: each enemy of its shape not yet struck, struck; each moved its follower's way)
    const f = T.f;
    if (f && !T.walk && T.mods && T.mods.some(C => C.miswire)) {   // (MISWIRE, 2026-12-22: after that attack, hit or miss, all energy on it lapses, its own too; CAPACITOR's no-lapse does not save it)
        const E = _cb.en, a = E && E.on.get(f); if (a && a.length) { for (const el of a) E.used.push(el); E.on.delete(f); _cbEnNwSet(f, []);
            if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "MISWIRE · ENERGY LAPSED", color: "#ffe733", size: 12, life: 50, vy: -0.04 });
            _cbLogAdd(_cbLogName(f) + " \u00b7 MISWIRE \u00b7 ALL ITS ENERGY LAPSES", "you"); } }
    if (f && T.saved) { f.alt = T.saved.alt; f.altBoth = T.saved.both; f._altWind = 0; f._altTurn = false; }
    _cbTagEnd(T);   // (TAG TEAM: the marks its attack used are gone, the ones it made are on)
    if (f) { if (!T.walk) f._cbModsOn = null; if (!f._cbModHold || (T.kind === "basic" && !T.walk)) { f._cbMod = null; f._cbModHold = false; } if (!T.walk && T.kind !== "serum") { f._cbFocus = 0; f._cbSteady = false;   /* (STEADY: spent on this attack) */ _cbSureArm(f, true); } }   // (a chance card's twist ends with its turn; a tactic card placed on it, step 5, waits for its basic hit, landed or not: a walk, a Secondary or a block leave it)
    if (typeof gearActOver === "function") gearActOver(f, T);   // (RUNNING START, missed: js/gearpieces.js)
    _cbBurst(T);   // (OVERCLOCK CHIP's BURST: its basic hit again, once a battle. ENCORE's meter after its Ultimate went 2026-12-21: its Ultimate costs less, js/cards.js equipCostCut)
    // HIT AND RUN (a TACTIC card, js/cards.js): its attack done, it steps a hex back from its target
    if (f && !T.walk && !T.ran && T.target && (T.kind === "basic" || T.kind === "move") && f.cards && typeof equipTactic === "function") { const hr = equipTactic(f, "hit_and_run"); if (hr && !f.dead && f.health > 0) { T.ran = true; cardBattlePush(f, f.x - T.target.x, f.y - T.target.y, hr.hexes, null, true); } }   // (a chance card's twist ends with its turn, landed or not; FOCUS is spent by the attack it doubled)
}
// ── R4 · A ROBOT'S FORM CASTS ITS SECONDARY OR ITS ULTIMATE (2026-12-20; the owner: "make sure that the robots are utilizing their full kit when it comes to battles"; docs/FACILITY-CIRCUIT.md §4) ──
// js/circuitcards.js plans it and pays for it (_ccPlan); at its slot (circuitCardsSlot) it asks for it: { cast: "move" or "ult", id, aim, paid }. It is cast here as yours is in cardBattlePlay, from
// where it stands (no walk), through the same code (js/cardshapes.js cardShapeFor and cardShapeFire, js/cardults.js cardUltFire, a Technician's and a GROUND form's own), with the robots' side acting
// (sideAct("red")): its shape takes in your squad, its blows land on yours. Its turn waits for its move as yours does (_cbFoeCastTick). False: it cannot be cast now (nothing of yours in its shape,
// out of its reach): the caller's turn goes on as usual, its energy given back by js/circuitcards.js
function _cbFoeCast(T, a, prey, w) {
    if (typeof sideAct !== "function" || !a || !_cb.lay) return false;
    const kind = w.cast, id = kind === "move" ? w.id : null; let C = null, pass = false;
    const ok = sideAct("red", () => {
        const def = typeof cardShapeDef === "function" ? cardShapeDef(a, kind, id) : null, aimK = def ? cardShapeAim(def) : "foe";
        let aim = w.aim || null;
        if (aimK === "foe") aim = aim && _cbSquad().indexOf(aim) >= 0 ? aim : prey;
        else if (aimK === "tile" && id === "tongue_grab" && typeof rockGrabNow === "function") { const G = rockGrabNow(a, (aim && aim.who) || prey); if (!G) return false; aim = G.target; if (G.miss) { _cb.miss = G.miss; T.miss = true; } }   // (a robot's TONGUE GRAB keeps to its prey, as yours: js/rockmoves.js)
        else if (aimK === "tile") { const q = aim && aim.tile ? [aim.x, aim.y] : _cbSq(aim || prey), h = cardHex(q[0], q[1]); aim = { x: h[0], y: h[1], tile: true }; }
        else aim = null;
        pass = aimK === "foe" && !!T.speed && _cbPassAt(a, aim, kind, id);   // (PASSING BY for every single-target attack, 2026-12-20: one of yours that passed through its reach this round, struck where it now stands; ACCURACY, then INTELLIGENCE)
        if (pass) { _cb.pass = { by: a, t: aim, now: true, done: true, p: cardBattleIntel(a), kind, cast: true }; const m = _cbRolls(a, aim, true, true, true, kind); if (m) { _cb.miss = m; T.miss = true; } }
        if (kind === "move" && aimK !== "any" && !pass && !_cbCanHit(a, aimK === "tile" ? aim : prey, kind, id)) return false;   // (from where it stands: a robot's form does not walk for its Secondary)
        // THE ROLLS, AS YOURS (2026-12-20; js/cardbattle.js _cbSpeedOrder): a cast at one of yours in its reach rolls ACCURACY when it is single-target and INTELLIGENCE when that one moved, a spread
        // Secondary neither; and a chain rolls each link. It rolled only when it struck as one passed by (a rules gap: a robot's in-reach TOXIC THREAD, TAPROOT or CONSUME never missed)
        if (!pass && T.speed && aimK === "foe" && aim && !(kind === "move" && cardBattleSpreadOn(a, id))) { const m = _cbRolls(a, aim, cardBattleSingle(a, kind, id), _cbMovedSince(aim), false, kind); if (m) { _cb.miss = m; T.miss = true; } }
        if (T.speed) _cbChainArm(a, kind, id);
        const S = def && typeof cardShapeFor === "function" ? cardShapeFor(a, kind, id, aim) : null; if (!S || !S.ok) return false;
        C = { who: "act", f: a, kind, id, target: aimK === "foe" ? aim : prey, t0: _cbF(), hit: 0, fired: false, saved: { alt: a.alt || null, both: !!a.altBoth }, shape: S, rob: true };
        if (kind === "move" && cardBattleSpreadOn(a, id)) { C.spread = new Set(); C.moved = new Set(); }
        T.cast = C; T.said = C; if (typeof habitShed === "function") habitShed(a); if (typeof rockActed === "function") rockActed(a, kind, id); if (typeof metalActed === "function") metalActed(a); if (typeof passivesAttackNote === "function") passivesAttackNote(a, C.target);   // (EMBER PICKUP: a robot Ember Hood cast too)   // (T.said: kept for the banner once the cast is over, _cbFoeSay) (on the turn before it goes off: its shape is the one the moves' own code looks at, js/cardshapes.js _csTurn)
        a._nearestEnemy = S.main || C.target; a._enemyCacheFrame = 0; a.currentTarget = C.target; a._prey = C.target;
        if (kind === "move") {
            a.alt = id; a.altBoth = false; a._altWind = 0; a._altLive = null; a._altReadyAt = 0; a._altRest = false; a._altTurn = false;
            if (_cbCools(a, kind, id)) { const card = _cbAllCards(a).find(c => c.kind === "move" && c.id === id); let m = _cb.cd.get(a); if (!m) { m = {}; _cb.cd.set(a, m); } m[id] = ((card && card.recharge) || 1) + 1 + (_cbModFlag(a, "move", "shortFuse") ? 1 : 0); }
            else if (kind === "move" && _cbModFlag(a, "move", "shortFuse")) a._cbFuseDebt = (a._cbFuseDebt || 0) + 1;   // (RECHARGE: as yours)
            const p0 = [a.x, a.y]; if (_cbWhiffs(a)) { C.fired = true; C.whiff = true; } else C.fired = cardShapeFire(a, id, S); if (!C.fired) C.failed = true;
            else if (Math.hypot(a.x - p0[0], a.y - p0[1]) > 0.5) { C.anc = [a.x, a.y]; C.px = a.x; C.py = a.y; }
        } else {
            a.ultimateCharge = Math.max(100, a.ultimateCharge || 0);   // (ENERGY IN THE HAND: paid in energy, the meter only fires it, as yours)
            if (_cbWhiffs(a)) { C.fired = true; C.whiff = true; a.ultimateCharge = 0; }   // (a single-target Ultimate missed, as yours: it goes off at nothing, spent)
            else C.fired = typeof cardUltFire === "function" ? cardUltFire(a, S, C) : false;
            if (!C.fired) { a.ultimateCharge = 0; T.cast = null; a.alt = C.saved.alt; a.altBoth = C.saved.both; return false; }
            if (typeof sfxUlt === "function") sfxUlt(true);   // (js/sfx.js)
        }
        return true;
    });
    if (pass) { const P = _cb.pass; _cb.pass = null; if (!ok) { if (_cb.miss && _cb.miss.by === a) _cb.miss = null; T.miss = false; } else pass = P; }   // (its cast is struck at once: nothing of the pass waits)
    else if (!ok) { if (_cb.miss && _cb.miss.by === a) _cb.miss = null; if (_cb.chain && _cb.chain.by === a) _cb.chain = null; T.miss = false; }   // (not cast after all: its rolls go with it, its turn goes on as usual)
    if (!ok) { if (T.cast === C) T.cast = null; return false; }
    const card = _cbAllCards(a).find(c => c.kind === kind && (kind !== "move" || c.id === id)), name = card && card.name ? String(card.name).toUpperCase() : kind === "ult" ? "ULTIMATE" : "SECONDARY";
    _cbLogAdd(_cbLogName(a) + " \u00b7 " + name, "foe"); if (pass && !_cbWhiffs(a)) _cbLogAdd(_cbLogName(a) + " \u2192 " + _cbLogName(pass.t) + " \u00b7 STRIKES AS IT PASSES (" + _cbPct(pass.p) + ")", "foe"); _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(a) : "IT") + " \u00b7 " + name, until: _cbF() + 120 };
    if (typeof _cbMarketUse === "function" && typeof marketAttackKey === "function") { try { _cbMarketUse(marketAttackKey(a, kind, id), 1); } catch (e) {} }   // (THE CARD MARKET: its attack used, as yours)
    a._cbAtkRound = _cb.round; T.walk = null; T.t0 = _cbF(); T.hit = 0; _cbRefresh(); return true;
}
function _cbFoeCastTick(T, a, f0) {
    const C = T.cast, el = f0 - C.t0, B = CARD_BATTLE, live = _cbSquad().length > 0;
    if (a && _cb.lay && !(C.kind === "ult" && C.shape && C.shape.def.kind === "cone")) _cbTether(C, a);
    if (a && a._altLive && typeof _altLiveAny === "function" && !(f0 - a._altLive.t0 < (typeof ALT_EFFECT_CAP !== "undefined" ? ALT_EFFECT_CAP : 1200) && _altLiveAny(a._altLive))) a._altLive = null;   // (ITS EFFECT OVER, as a follower's cycle says, js/evolution.js altTick: a robot's form runs no cycle of its own, so till 2026-12-20 it never cleared and every Secondary of a robot's form waited out actMax, 5 s: the owner's "It pauses for too long")
    if (C.kind === "move" && a && a._altLive) C.fired = true;
    const landed = T.hit && f0 - T.hit >= B.beat;
    const done = C.kind === "ult" ? (typeof cardUltDone === "function" ? cardUltDone(C, el) : el >= B.ultHold) : (C.fired && !(a && a._altLive) && el >= B.beat) || (landed && !(a && a._altLive)) || (C.failed && el >= B.beat);
    if (((done || el >= B.actMax) && !_cbBigKept()) || !a || !_cbFoeIn(a) || !live) {
        T.cast = null; sideAct("red", () => _cbFoeCastEnd(C));
        if (a && !a.dead) _cbResquare(a); _cbNextFoe();
    }
}
function _cbFoeCastEnd(C) {   // its cast over: a spread Secondary's last blows and pushes (as _cbActEnd's), its everyday attack back
    if (C.spread && C.fired && !C.spreadDone && typeof cardShapeSpreadEnd === "function") { C.spreadDone = true; try { cardShapeSpreadEnd(C); } catch (e) {} }
    const a = C.f; if (a && C.saved) { a.alt = C.saved.alt; a.altBoth = C.saved.both; a._altWind = 0; a._altTurn = false; a._altLive = null; }
}
// THE ENEMY'S MOVE, SAID (the owner, 2026-12-20: "make sure that the robot in battle is easy to read for the player", "Say the robot's move"): its turn in the banner as WHOSE · FORM: WHAT → AT WHOM,
// a Circuit robot's form under its robot's name (FIRE CARRIER · QUILLSTONE: EMBER SLASH → BRAWLER); its Secondary or Ultimate by its name (T.said, _cbFoeCast), else its everyday hit's; a walk, a block
// or a turn lost to a status in the same way. Nothing of its plan is shown before its turn comes (INSTINCT-BATTLES.md §9.29): this is what it is doing now. nm: the banner's names (cardBattleRefresh)
function _cbFoeSay(T, nm) {
    const a = T && T.a; if (!a) return "ENEMY TURN";
    const D = a.circuitRobot && typeof CIRCUIT !== "undefined" && CIRCUIT.robots ? CIRCUIT.robots.find(d => d.id === a.circuitRobot) : null, who = (D && D.name ? D.name : "ENEMY") + " \u00b7 " + nm(a);   // (its robot's name: js/circuit.js CIRCUIT.robots)
    if (T.lost) return who + " \u00b7 " + T.lostWord;
    const prey = a._prey || a.currentTarget, at = prey && prey !== a && !prey.dead ? " \u2192 " + nm(prey) : "", why = a._ccWhy ? " \u00b7 " + a._ccWhy : "";   // (ITS REASON, a Circuit robot's form's: SAVING FOR SINKHOLE, SAVING · SURGE IN 2, HURT · SLIPS AWAY: js/circuitcards.js; what it is doing now, not what it will do)
    if (T.walk) return who + ": MOVES " + T.walk.length + (T.walk.length === 1 ? " TILE" : " TILES") + (a._ccWhy === "HURT \u00b7 SLIPS AWAY" ? "" : at) + why;
    if (T.pup) return who + ": " + mudpupSays(T) + (T.pup.kind === "flop" ? at : "");
    const C = T.said, d = typeof evolvedDef === "function" ? evolvedDef(a) : null, u = C && C.kind === "ult" && typeof followerUltimate === "function" ? followerUltimate(a) : null, m = C && C.kind === "move" ? _cbMv(C.id) : null;
    const what = u && u.name ? String(u.name).toUpperCase() : C && C.kind === "ult" ? "ULTIMATE" : m && m.name ? String(m.name).toUpperCase() : d && (d.shot || d.hit) ? String(d.shot || d.hit).toUpperCase() : "BASIC ATTACK";   // (as its card is named: _cbAllCards)
    return who + ": " + what + (C && C.kind === "ult" ? " (ULTIMATE)" : "") + at + why;
}
function _cbFoesTurn(run) {
    if (!run && _cbSpeedOn() && !_cb.playing) { _cb.turn = { who: "you", t0: _cbF() }; _cbSpeedStart(); return; }   // (BY SPEED: no enemies' turn of their own; the round plays out, both sides mixed)
    const queue = _cb.foes.filter(_cbFoeOk).sort((p, q) => (q.baseMoveSpeed || q.moveSpeed || 0) - (p.baseMoveSpeed || p.moveSpeed || 0));   // fastest first (§2.20)
    if (!run && !CARD_BATTLE.noPoints && !_cb.rob) for (let i = queue.length - 1; i >= 0; i--) if (cardBattleFast(queue[i], true)) queue.splice(i + 1, 0, queue[i]);   // (SPEED: a FAST one's second action point, a second go straight after its first; not a Circuit robot's form with its cards: below)
    // A CIRCUIT ROBOT WITH ITS CARDS, THE PLANNED TURN OFF (2026-12-20: only where a check turns the planned turn off; the game's battles are BY SPEED): its round is still its plan (_cbFoePlan,
    // js/circuitcards.js), the prey and the block its plan's, no FAST second go, no style-blind block roll (it was: the old turn's action points and the dice, unplanned). ?instinct=off gives no robot its cards.
    if (!run && _cb.rob && !_cbSpeedOn() && typeof circuitCardsPlan === "function") { _cbFoeBlockClear(true); _cbFoePlan(); }
    _cb.turn = { who: "foe", a: null, t0: _cbF(), hit: 0, queue, run: !!run };
    if (!run) _cbStatusTurn("you");   // (your round over: a turn on the statuses, §2.52)
    if (!run) _cbHandDiscard();   // (the hand is discarded, step 5: the owner, DEALT-CARDS.md §6.4.69)
    if (!run && typeof circuitCardsRoundEnd === "function") circuitCardsRoundEnd();   // (and a Circuit robot's)
    if (!run) _cbEnLapse();   // (and energy of another element lapses, §2.10)
    if (!run) _cbSerumDose();   // (a serum at work heals its next turn's worth as the enemies' turn begins: §2.70)
    if (!run && typeof cardShapeStays === "function") cardShapeStays("foes");   // (each area that stays bites what stands in it, the card's turn over: §2.48)
    if (!run && typeof cardUltWindow === "function" && cardUltWindow()) { _cb.turn.field = _cbF(); _cbRefresh(); return; }   // (an Ultimate's field runs its next turn's worth first, the enemies waiting: §2.64)
    _cbNextFoe();
}
function _cbNextFoe() {
    const T = _cb.turn; if (!T || T.who !== "foe") return; if (!T.went) T.went = new Set();
    if (typeof circuitCardsSlotEnd === "function") circuitCardsSlotEnd();   // (a robot form's MODIFY cards: on the hit of its own turn only)
    const ours = _cbSquad(); if (typeof player !== "undefined" && player && !player.dead && !(typeof hudSlim === "function" && hudSlim())) ours.push(player);   // (nothing hurts the cube in the Instinct game: no enemy goes for it, js/corehud.js THE SLIM HUD)
    const ok = t => _cbFoePreyOk(T.a, t);   // (SMOKE STEP: one more than a hex away is not a target; a robot's form: your squad, never you: js/circuit.js)
    while (T.queue.length) {
        const a = T.queue.shift(); if (!_cbFoeOk(a)) continue;
        if (a.showcaseDummy) continue;   // (THE CATALOG'S DUMMY takes no turn: js/showcase.js)
        const second = T.went.has(a), jab = second && a._cbJabR > 0 && a._cbJabR === _cb.round; T.went.add(a); if (second && (a._cbBlock || (a._cbAtkRound === _cb.round && !jab))) continue; if (jab) { _cbMissSay(); _cb.miss = null; _cb.chain = null; _cb.pass = null; T.miss = false; }   // (JAB, a Circuit robot's: its second order, an attack too: js/circuitcards.js circuitCardsAgain)
          // (SPEED: a FAST one's second go: never a second attack, and a block is its whole turn)
        if (!second && !T.speed) { a._cbBlock = false; a._cbSoften = 0; }   // (its block ends as its own turn comes: ENEMIES BLOCK TOO, below; BY SPEED its block was its plan, up for the whole round: _cbSpeedStart)
        const robP = !T.speed && !T.run && _cb.rob && _cb.foePlan ? _cb.foePlan.get(a) : null, P = T.speed && _cb.foePlan ? _cb.foePlan.get(a) : robP;   // (BY SPEED: its plan, made at the round's start: _cbFoePlan; a Circuit robot's with the planned turn off, its own: _cbFoesTurn)
        T.a = a; const live = ours.filter(ok), lure = !T.run ? _cbLure(a, live) : null, planned = !lure && P && P.prey && live.indexOf(P.prey) >= 0 ? P.prey : null, gr = !T.run && !lure && !planned ? _cbGrudge(a, live) : null;   // (DRAWN, §2.48: to the card that drew it (cards first: a lure or BAIT outranks its plan); else its plan's; else THE FOCUS, §2.46: whoever has hurt it most)
        const prey = lure || planned || gr || (!T.run && _cb.lay ? _cbFront(a, live) : ok(a.currentTarget) && ours.indexOf(a.currentTarget) >= 0 ? a.currentTarget : _cbNearest(a, live));   // (none: THE FRONT LINE, §2.40, the one in front of it; RUN's last hits as before, §2.16)
        if (!prey) continue;
        T.walk = null; T.wi = 0; T.arrived = 0; T.sp = false; T.spOn = false; T.spEnd = 0; T.anc = null; T.lost = 0; T.pass = null; T.said = null; T.pup = null;
        // HELD BY A STATUS (§2.52): stunned, asleep or frozen, it loses its turn (RUN's last hit too); glitched, it may walk but neither bite nor start its special
        // SLOWED IS THE SAME FOR ENEMIES (build 2026-11-17gw; the owner, 2026-12-04, docs/FACILITY-CIRCUIT.md §5.11 item 8: "a creature is slowed, not frozen, and a slowed enemy loses an action for
        // a turn"): a slow that holds it back costs it one turn and is spent on it, as one of yours (_cbHeldSpend); an ice hit slows it in a battle, not freezes it (js/elements.js)
        const slowHeld = !CARD_BATTLE.noPoints && a.slowed > 0 && a.slowFactor < 1;   // (NO ACTION POINTS: a slowed one keeps its turn and walks fewer hexes)
        const held = typeof vaultAdsOn === "function" && vaultAdsOn() ? "AD BREAK" : typeof teamworkAway === "function" && teamworkAway(a) ? "SENT AWAY" : _cbResting(a) ? cardRestWord(a) : a.frozen ? "FROZEN" : a.asleep > 0 ? "ASLEEP" : a.stunned > 0 && !(typeof diceKitStand === "function" && diceKitStand(a)) ? "STUNNED" : slowHeld ? "SLOWED" : _cbSoakLoses(a) ? "SOAKED" : null, glitch = a.glitched > 0;   // (SOAKED: a chance, _cbSoakLoses)
        if (held) { if (second) continue; if (held === "SLOWED") a.slowed = 0; _cbLose(T, held); return; }
        if (a.mudpup && !second && !glitch && typeof mudpupTurn === "function" && mudpupTurn(T, a, prey)) return;   // (THE BIG MUD PUP, js/mudpup.js; too far for its flop, it walks as any enemy)
        let away = null;   // (A CIRCUIT ROBOT's TRICKSTER slipping away on its own MOVE: its walk, js/circuitcards.js _ccAway)
        if (!T.run && !second && typeof circuitCardsSlot === "function") { const w = circuitCardsSlot(a, prey, glitch); if (w && w.walk) away = w; else if (w && w.cast) { if (_cbFoeCast(T, a, prey, w)) { if (typeof circuitCastOn === "function") circuitCastOn(a, w); return; } const w2 = typeof circuitCastOff === "function" ? circuitCastOff(a, prey, glitch) : null; if (w2) { _cbLose(T, w2); return; } } else if (w) { _cbLose(T, w); return; } }   // (R4: its Secondary or Ultimate, cast from where it stands; not castable now, its energy back and its turn as usual)   // (A CIRCUIT ROBOT: an ACTION card is its turn; its MODIFY cards on the hit it makes now)   // (SPEED: held, a FAST one's second go is lost without a second word; a slow, spent on its first go, leaves its second: "slowed no")
        if (jab && !(typeof circuitCardsAgain === "function" && circuitCardsAgain(a, prey, glitch))) continue;   // (JAB's second order: an attack from where it stands, never a second walk)
        const off = away ? away.walk : !T.run && _cb.lay && typeof groundShadowStep === "function" ? groundShadowStep(a, prey) : null;   // (ADOBE'S BOULDER: on its shadow, its turn is a walk off it if it can: js/groundmoves.js)
        if (!off && !T.run && !T.speed && !second && !glitch && (robP ? robP.u < 0 && _cbFoeBlockP(a) > 0 : _cbFoeBlocks(a))) {   // ENEMIES BLOCK TOO: its turn is a block (half damage till its next turn), marked on it (a Circuit robot's form: by its plan)
            a._cbBlock = true; if (typeof circuitCardsBlock === "function") circuitCardsBlock(a); if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: a.x, y: a.y, radius: 0.8, color: CARD_BATTLE_BLOCK.col, life: 30 });
            _cbLose(T, robP && robP.why ? robP.why : "BLOCKS"); return; }
        // MOVE NOW, ATTACK LATER (§2.39): it bites the one in front if it can from its square, or its special goes off from there; else its turn is a walk towards that one
        const passes = !off && !T.run && T.speed && !second && !glitch && _cb.lay && a.isFollower === true && !_cbCanHit(a, prey, "basic") && _cbPassing(a, prey, "basic", null);   /* (PASSING BY: a robot's form, by your followers' rule: its bite at one that left its reach this round, made from where it stands) */
        if (off) { T.walk = off; instinctWalkStart(T, a); _cbLogAdd(_cbLogName(a) + " \u00b7 " + (away ? away.word : "STEPS OFF THE SHADOW"), "foe"); }
        else if (passes) { _cb.pass = { by: a, t: prey, now: false, done: false, p: cardBattleIntel(a) }; T.pass = _cb.pass; }
        else if (!T.run && _cb.lay && !_cbCanHit(a, prey, "basic")) {
            { const cut = w => _cbWalkCut(a, w); let walk = cut(_cbWalkPath(a, prey, "basic"));   /* (nor onto a boulder's shadow: js/groundmoves.js) */
              if (walk && typeof circuitWalkTrim === "function") { const w2 = cut(circuitWalkTrim(a, walk)); if (!w2) { _cbLose(T, "HOLDS THE LINE"); return; } walk = w2; }   /* (A CIRCUIT ROBOT's BULWARK: no step past its line, js/circuitcards.js) */
              if (!walk) { if (glitch) { _cbLose(T, "GLITCHED"); return; } if (typeof techSecondWallBite === "function" && techSecondWallBite(a)) { _cbLose(T, "STRIKES THE WALL"); return; } if (a._tsRoot) { _cbLose(T, "ROOTED"); return; } if (typeof diceKitHeld === "function" && diceKitHeld(a)) { _cbLose(T, "HELD"); return; } continue; } T.walk = walk; instinctWalkStart(T, a); _cbLogAdd(_cbLogName(a) + " \u00b7 MOVES", "foe"); }   // (GLACIER WALL, TAPROOT: js/techsecond.js)
        } else if (glitch) { _cbLose(T, "GLITCHED"); return; }
        if (!T.walk) { a._cbAtkRound = _cb.round; if (typeof habitShed === "function") habitShed(a); if (typeof rockActed === "function") rockActed(a, "basic", null); if (typeof metalActed === "function") metalActed(a); if (typeof diceKitActed === "function") { diceKitActed(a, "basic", a._dkPaid || []); a._dkPaid = null; } if (typeof passivesAttackNote === "function") passivesAttackNote(a, prey); }   // (EMBER PICKUP, a robot form too)   // (SPEED: it attacks this turn: a FAST one's second go will not attack again)
        if (T.speed && !T.walk && !T.sp) { const m = _cbRolls(a, prey, cardBattleSingle(a, "basic", null), !!T.pass || _cbMovedSince(prey), !!T.pass, "basic"); if (m) { _cb.miss = m; T.miss = true; if (m.whole && typeof diceKitWasted === "function") diceKitWasted(a); } _cbChainArm(a, "basic", null); }   // (A CHAIN, a robot's THUNDERHEAD: each link rolled, 2026-12-19)   // (THE ROLLS, by your followers' rule: its bite's ACCURACY, its own form's; at one that left its hex since the play-out began, still in reach or passing by, its INTELLIGENCE too)
        a.currentTarget = prey; a._prey = prey; a.provoked = true; if (a.state === "wander") a.state = "hunt";
        if (!T.walk && a.attackCooldown > 0) a.attackCooldown = 0;   // (ITS BITE AT ONCE, as your followers' basic hit: its real-time rest is not waited out, 2026-12-20)
        T.t0 = _cbF(); T.hit = 0; _cbRefresh(); return;
    }
    T.a = null;
    if (T.run) { cardBattleEnd(); return; }
    if (T.speed) { if (T.end) _cbSpeedFinish(); else if (!_cb.playLoop) _cbSpeedNext(); return; }   // (BY SPEED: its slot is over, the next one's; or the round's fields have had their turn)
    _cbYourTurn(); _cbRefresh();
}
// NO TURN PASSES UNSEEN (build 2026-11-17fb; the owner, 2026-11-30: "I don't want it to like skip any actions. I want it to like display every single thing that happens"; docs/CARD-BATTLES.md §2.88):
// a follower with nothing to play this round (still charging; a Sundew digesting) used to be passed over without a word. Its turn now comes in its place in the order and is a moment of its own: the
// banner says CHARGING · n TURNS LEFT (or DIGESTING), the camera's and the pop-up's turn is its, and then the next one's. CARD_BATTLE.showAll switches it (the older checks run with it off).
CARD_BATTLE.showAll = true;
// STUNNED OR SLOWED, ONE OF YOURS LOSES ITS TURN (the owner, 2026-12-04, of a robot's form's statuses, docs/FACILITY-CIRCUIT.md R3: "you should lose a turn whenever you get stunned"; "freezing is now
// called slowed, and it makes you have one less action point for one turn"): a follower has one action a turn, its card, so either costs it that turn. Its turn comes in its place and is a moment of
// STUNNED or SLOWED, as an enemy's is (_cbNextFoe); a charge it has waits for its next turn. The status is spent on that turn (_cbHeldSpend), so it costs one turn however long its timer was. A slow is
// one that holds it back (a factor under 1: a Technician's floor that speeds yours up is not one). Not you (no robot aims at you: docs/FACILITY-CIRCUIT.md §5). (A glitch does nothing to yours until
// energy is placed in the fight: the owner, "Nothing until step 3", docs/INSTINCT-BATTLES.md step 3.)
// SOAKED, a chance to lose its turn (the owner, 2026-12-04: "and a chance to lose an action point"; asked: 25%, "Each turn while soaked"; js/combat.js SOAKED): rolled once in each of its turns while
// it is soaked, kept for that turn (the banner asks again each frame), for one of yours here and for an enemy in _cbNextFoe. The soak stays: it is not spent, as a stun or a slow is.
function _cbSoakLoses(u) {
    if (!u || !(u.soaked > 0) || typeof SOAKED === "undefined") return false;
    const k = (_cb.fights || 0) * 1e4 + _cb.round * 2 + (_cb.turn && _cb.turn.who === "foe" ? 1 : 0);   // (this battle, this round, this side's turn)
    if (u._soakRollAt !== k) { u._soakRollAt = k; u._soakLost = Math.random() < SOAKED.turnChance; }
    return u._soakLost;
}
function _cbHeldWord(f) { return !f || (typeof player !== "undefined" && f === player) ? null : _cbResting(f) ? cardRestWord(f) : f.stunned > 0 ? "STUNNED" : !CARD_BATTLE.noPoints && f.slowed > 0 && f.slowFactor < 1 ? "SLOWED" : _cbSoakLoses(f) ? "SOAKED" : null; }
// STUNNED LOSES THE WHOLE TURN, SLOWED ONE POINT (the owner, 2026-12-06, asked whether a FAST follower stunned loses both its action points as a FAST enemy does: "Stunned yes slowed no"): a stun
// marks it for the round (f._cbStunLost, cleared as your turn begins: _cbBlockClear), so no second point is left to it (_cbSecondOk), a FAST one's, a card's or Instinct's; a slow or a soak costs one point.
function _cbHeldSpend(f) { const w = _cbHeldWord(f); if (w) { if (w === "STUNNED" || w === "OVERCHARGED" || w === "SNOOZING") f._cbStunLost = true;   /* (OVERCHARGED: the whole round, no second order either) */ f.stunned = 0; if (f.slowed > 0 && f.slowFactor < 1) f.slowed = 0; } return w; }
function _cbWaitBeat() {
    const T = _cb.turn; if (!CARD_BATTLE.showAll || !T || T.who !== "you") return false; const f = _cbCurrent(); if (!f || (typeof player !== "undefined" && f === player)) return false;
    if (_cb.acted.has(f)) return false;   // (on its second point, a FAST one's or a card's: its first was the moment; a slow or a soak costs one point, not both: "Stunned yes slowed no", 2026-12-06)
    const c = _cb.charge.get(f), held = _cbHeldSpend(f), word = held || (c && c.left > 0 ? "CHARGING \u00b7 " + c.left + (c.left === 1 ? " TURN LEFT" : " TURNS LEFT") : f._consume ? "DIGESTING" : null); if (!word) return false;
    _cb.acted.add(f); const f0 = _cbF(); _cb.turn = { who: "act", f, kind: "wait", id: null, target: null, t0: f0, hit: 0, fired: true, saved: null, lost: f0, lostWord: word }; _cbRefresh(); return true;
}
function _cbChargeFire() {   // the follower whose turn it is has its charge done: its attack fires on its own
    const T = _cb.turn; if (!T || T.who !== "you") return false; const f = _cbCurrent(), c = f && _cb.charge.get(f); if (!c || c.left > 0) return false;
    _cb.charge.delete(f); const live = _cb.foes.filter(_cbFoeOk), aim = c.aim && c.aim.tile ? c.aim : (live.indexOf(c.target) >= 0 ? c.target : null);
    if (c.mods) f._cbMods = (f._cbMods || []).concat(c.mods);   // (CARD TYPES: its MODIFY cards back on it as it fires)
    if (cardBattlePlay(f, c.kind, c.id, aim, "charged")) return true;   // ("charged": the card it charged, whether or not the hand dealt since holds it: below)
    _cb.acted.add(f); _cbAfterAct(_cbF()); return true;   // (it could not fire after all: its turn passes)
}
function _cbTurnTick() {
    if (_cb.phase !== "on") return;
    if (typeof circuitTalkHolds === "function" && circuitTalkHolds()) return;   // (a robot that explains itself: the turns wait while its line waits for a tap, js/circuittalk.js)
    if (typeof cubeOptionsTick === "function") cubeOptionsTick();
    _cbStyleTick();   // (THE STYLE CARDS ON THE HAND: SECOND WIND, FINISHER)   // (THE CUBE'S OPTIONS: HOT STREAK's draws, ADAPT)
    if (_cb.intro) { if (_cbF() - _cb.intro.t0 < CARD_BATTLE.intro.frames) return; _cb.intro = null; }   /* (the attack's moment first: no turn begins and nobody is lined up till it is over) */
    const T = _cb.turn, f0 = _cbF(), C = CARD_BATTLE;
    for (const f of (_cb.squad || [])) if (f && (f.dead || !(f.health > 0))) _cb.out.add(f);   // (down once: out of this battle)
    if (!T) {
        if (!_cb.lay) { _cbLayout(); if (_cbOutside()) { _cb.phase = "black"; _cb.t = f0; _cb.snap = true; return; } }   // (one of yours in another room: the black, and all on their squares in it)
        _cbYourTurn(); _cbRefresh(); return;
    }
    if (typeof comboTick === "function") comboTick(T);   // (a combo's attack over: its status used up, js/combos.js)
    _cbPushes(); _cbPullSaid();   // (the pushes and pulls of this frame, on the squares: §2.63)
    if (typeof diceKitTick === "function") diceKitTick();   // (CLAW AND CARAPACE's block, once its step is taken)
    _cbSlide();
    _cbHoldUntil();   // (the statuses kept as an end time do not run out in real time: §2.52)
    if (_cbReadWaits()) return;   // (THE CAPTIONS ARE BEING READ: the round's next slot, or its end, waits for them, js/cardbattle.js _cbReadTick; nothing else may take the turn meanwhile. Until 2026-12-25 the lines below took the wait for a round with nobody left to act, gave the enemies a turn of the old kind and threw the orders away)
    if (typeof montageTurn === "function") montageTurn(T);   // (ITS BIGGEST PLAYS: js/montage.js)
    if (typeof cardSetupTick === "function" && cardSetupTick(T, f0)) return;   // (SETUP: js/setupphase.js)
    if (T.who === "you" && _cbWaitBeat()) return;   // (a follower with nothing to play: its turn is seen, a moment)
    if (T.who === "you" && _cbChargeFire()) return;   // (a charged attack fires at its follower's turn)
    if (T.who === "you" && !_cb.foes.some(_cbFoeOk) && _cb.foes.some(_cbFoeIn)) {   // (every enemy left is held inside one of yours, ABSOLUTE ZERO, CONSUME: nothing to strike; your squad waits a moment, said in the banner, and the round passes)
        if (!T.heldAt) { T.heldAt = f0; _cb.say = { text: "THEY ARE HELD · YOUR SQUAD WAITS", until: f0 + C.heldWait }; _cbRefresh(); } else if (f0 - T.heldAt >= C.heldWait) _cbFoesTurn(false);
        return;
    }
    if (T.who === "you" && planOn() && !_cb.playing && cardBattleEndWaits() && _cb.foes.some(_cbFoeOk) && !_cbCurrent() && (_cb.orders.length || cardBattleUndoLast())) return;   // (END TURN IS WAITED FOR, below)
    if (T.who === "you" && planOn() && !_cb.playing && _cb.orders.length && !_cbCurrent()) { cardBattleEndTurn(); return; }   // (every follower has its order: the turn plays out)
    if (T.who === "you" && !_cbCurrent() && _cb.foes.some(_cbFoeOk)) { _cbFoesTurn(false); return; }   // (none of yours left to play this round, all charging: the enemies' turn; it waited for ever, §2.55)
    if (T.who === "act" && T.kind === "shoot") { _cbShootTick(T, f0); return; }   // (the Gunslinger's burst, §2.66: the cube is on no walk and under no tether)
    if (T.who === "act" && T.kind === "smash") { _cbSmashTick(T, f0); return; }
    if (T.who === "act" && T.kind === "flask") { _cbFlaskTick(T, f0); return; }   // (A FLASK IN A BATTLE: a Mage's shot at it, then the blast)   // (its SMASH, §2.69: the blow, or the walk towards it)
    if (T.who === "act" && (T.kind === "serum" || T.kind === "conduit")) { if (f0 - T.last >= CARD_BATTLE.beat * 2 || !_cb.foes.some(_cbFoeIn)) _cbAfterAct(f0); return; }   // (the Mutator's serum, §2.70: its healing seen a moment, then the next turn)
    if (T.who === "act") {
        const f = T.f, el = f0 - T.t0, live = _cb.foes.some(_cbFoeIn);   // (held inside one of yours, they are still in it: an Ultimate that swallows them all has its turn out, §2.64)
        if (T.kind === "wait") { if (f0 - T.lost >= C.beat * 2 || !live) _cbAfterAct(f0); return; }   // (its moment of CHARGING or DIGESTING, _cbWaitBeat)
        if (T.walk) { if (_cbWalkTick(T, f) || !live) _cbAfterAct(f0); return; }   // (its walk, §2.39: then the enemies, as after a card)
        if (T.pass) _cbPassTick(T, f, f0);   /* (PASSING BY: its blow is struck by the battle, from where it stands) */
        if (_cb.lay && !(T.kind === "ult" && T.shape && T.shape.def.kind === "cone")) _cbTether(T, f);   // (WAVE MAKER moves up behind its waves at a walk: not held to its square, its new one after, §2.64)
        if (T.kind === "move" && f._altLive) T.fired = true;
        const landed = T.hit && f0 - T.hit >= C.beat;
        const done = T.kind === "ult" ? (typeof cardUltDone === "function" ? cardUltDone(T, el) : el >= C.ultHold) : T.kind === "basic" ? landed : (T.fired && !f._altLive && el >= C.beat) || (landed && !f._altLive) || (T.failed && el >= C.beat);   // (failed: its move found nothing after all)
        if (((done || el >= C.actMax) && !_cbBigKept()) || f.dead || !(f.health > 0) || !live) { _cbActEnd(); _cbResquare(f); _cbAfterAct(f0); }   // (THE BIG MOMENTS: a knockout seen before the next turn)
    } else if (T.who === "foe") {
        const a = T.a;
        if (T.field) { if (f0 - T.field >= C.fieldMax || !(typeof cardUltLive === "function" && cardUltLive())) { T.field = 0; _cbNextFoe(); } return; }   // (THE FIELDS' TURN'S WORTH first, as the enemies' turn begins: §2.64)
        if (T.lost) { if (f0 - T.lost >= C.beat * 2) _cbNextFoe(); return; }   // (its turn lost to a status: the banner says so a moment, §2.52)
        if (T.pup) { mudpupTurnTick(T, a, f0); return; }   // (THE BIG MUD PUP's flop or wave: js/mudpup.js)
        if (T.cast) { _cbFoeCastTick(T, a, f0); return; }   // (R4: a robot's form's Secondary or Ultimate under way)
        if (T.walk) { if (_cbWalkTick(T, a)) _cbNextFoe(); return; }
        if (T.pass) _cbPassTick(T, a, f0);   /* (PASSING BY: its blow is struck by the battle, from where it stands) */
        if (a && !T.run && _cb.lay) _cbTether(T, a);
        // (a turn for a creature's special, T.sp: gone with the creatures on 2026-12-11)   // (a turn for its special: over once it has gone off and missed)
        if (!a || !_cbFoeOk(a) || (!_cbBigKept() && ((T.hit && f0 - T.hit >= C.beat) || f0 - T.t0 >= C.foeMax || (T.spEnd && !T.hit && f0 - T.spEnd >= C.beat)))) { if (a && !T.run) _cbResquare(a); _cbNextFoe(); }
    }
}
function _cbRefresh() { if (_cbEls) _cbEls.at = -1e9; if (typeof sfxUltWatch === "function") sfxUltWatch(); }   // (an Ultimate newly ready is heard: js/sfx.js)
// the camera's direction lined up: across the line, from the side chosen (L.dir) or the nearer turn, turned `skew` towards your side (the side the line's -u points to)
function _cbCamDir(L) {
    const base = L.dir !== undefined ? L.dir : Math.atan2(L.ux, -L.uy), k = CARD_BATTLE.skew * Math.PI / 180;
    for (const d of [base + k, base - k]) if (Math.cos(d) * -L.ux + Math.sin(d) * -L.uy > 0) return d;
    return base;
}
// everyone in the battle (its creatures still up, your squad still up, you): the 3D view keeps them in sight (view3d/gameview.js seeThrough)
function cardBattleFighters() { if (_cb.phase === "off") return []; const out = _cb.foes.filter(_cbFoeOk).concat(_cbSquad()); if (typeof player !== "undefined" && player) out.push(player); return out; }
// THE CAMERA, for the 3D view (view3d/gameview.js): null out of a battle; else how far in (k, eased), where it looks, how low, how turned, how near
// the band's height and the canvas's width on the page, for the camera's aim (cardBattleCam): read once a refresh. The camera is asked some thirty times a frame (the view, the battle view, the
// panels), and each read of the page's layout in the middle of a frame, after the battle screen was written, made the browser lay the page out again. A step with no picture, before the refresh's
// drawn step, keeps the last drawn frame's (2026-12-13, measured: docs/VIEW-3D.md §9)
const _cbCamM = { at: -1, band: 250, rw: 0 };
function _cbCamBox() {
    const at = typeof _perf !== "undefined" && _perf ? _perf.t0 : -1; if (at > 0 && at === _cbCamM.at) return _cbCamM; _cbCamM.at = at;
    _cbCamM.band = _cbEls && _cbEls.band && _cbEls.band.getBoundingClientRect ? _cbEls.band.getBoundingClientRect().height : 250; const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null; _cbCamM.rw = r && r.width ? r.width : 0;
    return _cbCamM;
}
function cardBattleCam(view) {   // view: asked by the 3D view as it places its camera (view3d/gamemap.js): what it is given is kept, _cb.camDrawn
    if (_cb.k <= 0.0001) return null;
    { const SC = typeof showcaseCam === "function" ? showcaseCam() : null; if (SC) return { k: _cbSmooth(_cb.k), x: SC.x, y: SC.y, pitch: SC.pitch, yaw: CARD_BATTLE.yaw, zoom: SC.zoom, dir: SC.dir, side: true }; }   // (THE CATALOG'S STAGE: on the two, turned and zoomed by the finger, js/showcase.js)
    if (_cb.intro && _cb.intro.foe && (!_cb.lay || (typeof battleStageOn === "function" && battleStageOn()))) {   /* (THE BATTLE STAGE: lined up at the cut, the attack's moment still first) */ const a = _cb.intro.foe; const P = typeof player !== "undefined" && player ? player : a; return { k: _cbSmooth(_cb.k), x: a.x, y: a.y, pitch: CARD_BATTLE.intro.pitch * Math.PI / 180, yaw: CARD_BATTLE.yaw, zoom: CARD_BATTLE.intro.zoom, dir: Math.atan2(P.y - a.y, P.x - a.x) + 0.35, side: true }; }   /* (the attack's moment: a camera down on the ground, near, on the side the attacker came at you from, looking up at it) */
    const L = _cb.lay;   // (lined up: it looks across the line, from one side or the other, whichever is the nearer turn: view3d/gameview.js)
    let x = _cb.cx, y = _cb.cy;
    if (L) {   // (the fight in the middle of the screen above the cards: the camera's aim moved towards it by half the band's height, on the floor)
        const dir = _cbCamDir(L), z = L.zoom || CARD_BATTLE.zoom;
        const m = _cbCamBox(), band = m.band, rw = m.rw;
        const px = band / 2 * (rw ? canvas.width / rw : 1), t = px / ((typeof TILE_W !== "undefined" ? TILE_W : 60) * Math.SQRT2 * z * Math.sin(CARD_BATTLE.pitch * Math.PI / 180));
        if (Number.isFinite(t)) { x += Math.cos(dir) * t * CARD_BATTLE.raise; y += Math.sin(dir) * t * CARD_BATTLE.raise; }
    }
    let zoom = L && L.zoom ? L.zoom : CARD_BATTLE.zoom;
    if (L && _cb.fitNow) { x = _cb.fitNow[0]; y = _cb.fitNow[1]; zoom = _cb.fitNow[2]; }   // (THE FIT: everyone in the open part of the screen, _cbFitTick)
    { const T = _cb.turn, a = _cb.playing && T && T.who === "act" && T.f ? T.f : null, want = a ? CARD_BATTLE.planCam.k : 0;   // (THE PLANNED TURN: in a play-out the aim is drawn toward the one acting, and in a little)
      _cb.camA = _cb.camA === undefined ? 0 : _cb.camA + (want - _cb.camA) * CARD_BATTLE.planCam.ease; if (a) { _cb.camAt = [a.x, a.y]; }
      if (_cb.camA > 0.001 && _cb.camAt) { x += (_cb.camAt[0] - x) * _cb.camA; y += (_cb.camAt[1] - y) * _cb.camA; zoom *= 1 + (CARD_BATTLE.planCam.zoom - 1) * _cb.camA; } }
    let pitch = CARD_BATTLE.pitch;
    { const I = _cb.idle; if (I) { I.base = zoom; if (I.a > 0.001 && I.aim) { x += (I.aim[0] - x) * I.a; y += (I.aim[1] - y) * I.a; zoom *= Math.pow(Math.max(1, I.aim[2]), I.a); pitch += (CARD_BATTLE.idleCam.pitch - pitch) * I.a; } } }   // (THE IDLE CAMERA: in close on its shot, and down near the ground)
    { const G = _cb.big; if (G) { G.base = zoom; if (G.a > 0.001 && G.aim) { x += (G.aim[0] - x) * G.a; y += (G.aim[1] - y) * G.a; zoom *= Math.pow(Math.max(1, G.aim[2]), G.a); pitch += (CARD_BATTLE.bigCam.pitch - pitch) * G.a; } } }   // (THE BIG MOMENTS: in close on one, and a little lower)
    let dir = L ? _cbCamDir(L) : undefined, side = !!L && L.dir !== undefined;
    { const I = _cb.idle; if (I && I.a > 0.001 && I.aim && Number.isFinite(I.dir0) && Number.isFinite(I.aim[3])) { dir = I.dir0 + _cbWrap(I.aim[3] - I.dir0) * I.a; side = true; } }   // (THE IDLE CAMERA: swung round to its shot, from the way it was)
    _cb.camLast = [x, y, zoom]; if (view) _cb.camDrawn = _cb.camLast;   // (what the view was given, kept: its picture is drawn with it, and the fit and the idle camera's next shot are worked out from that picture. A step with no picture draws no view, js/game.js: the picture and what drew it stay together)
    return { k: _cbSmooth(_cb.k), x, y, pitch: pitch * Math.PI / 180, yaw: CARD_BATTLE.yaw, zoom, dir, side };
}
// THE IDLE CAMERA (the owner, 2026-12-13: "if idle zoom in on the creatures and pairings"; then, of its shots: "6 seconds is fine but I want real close up and near ground lvl cams"): in your
// planning turn, when nothing has been touched for idleCam.wait frames (no card risen or held), the camera goes in close and down near the ground on one shot after another, each held idleCam.hold
// frames: each of your followers with the enemy it is set against (the target of its order this round, else the enemy nearest it: the owner's pick, "Follower + its target"), then each enemy alone.
// A touch anywhere, a key or the wheel brings it straight back (idleCam.back a frame), and it waits again. Looks only: nothing of play reads it.
// pitch: degrees down while idle (the battle camera's 36, the attack's moment's 9); pair, one: the share of the open part of the screen (_cbIdleOpen) a pairing, a creature alone fills, the tighter of
// across and up; max: the nearest the camera comes (its zoom). The camera swings round for each shot: for a pairing behind your follower, looking past it at its enemy, pairTurn degrees off the
// line between them so both are seen (the two one behind the other, so both fit close); for an enemy alone from your side, oneTurn degrees off; never more than swing degrees from the battle
// camera's own way (the room's near walls are left out for that way: swung further, they stand in front at so low an angle). The times are the owner's ("6 seconds is fine"); the angles and the
// sizes the agent's, provisional
CARD_BATTLE.idleCam = { wait: 360, hold: 240, ease: 0.035, back: 0.18, pitch: 10, pair: 0.94, one: 0.86, max: 9, pairTurn: 15, oneTurn: 20, swing: 60 };
// THE FIT (the owner, 2026-12-13, of enemies hidden under the cards and the squad's plates when the camera was turned their way: "Always fit everyone"): lined up, whichever way the camera is turned,
// it aims and zooms so every fighter, its body and its bar, sits in the open part of the screen: right of the squad's plates, to the screen's right edge (the enemies' panel gone, build 2026-11-17ku), under the banner, above the cards.
// fill: the share of that space everyone takes, the tighter of across and up; max: never nearer than this (two left close together); ease: a frame, towards it. The agent's, provisional
CARD_BATTLE.fit = { fill: 0.94, max: 2.6, ease: 0.12, dead: [0.02, 0.005], rest: [0.002, 0.0005], under: { zoom: 0.88, up: 0.6 } };   // dead: a new aim nearer than this (tiles; a share of the zoom) is let be; rest: this near, it is there (build 2026-11-17ku: the camera comes to rest)
let _cbTouchAt = 0;   // the frame of the last touch, key or wheel
if (typeof window !== "undefined" && window.addEventListener) for (const n of ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"]) window.addEventListener(n, () => { _cbTouchAt = _cbF(); }, { capture: true, passive: true });
function _cbIdleOk() {   // your planning turn, the battle's camera in place, nothing risen or held
    const T = _cb.turn; if (_cb.phase !== "on" || !T || T.who !== "you" || _cb.playing || (_cb.intro && _cb.intro.foe) || _cbDrag || _cb.k < 0.99) return false;
    if (typeof circuitTutorialLesson === "function" && circuitTutorialLesson()) return false;   // (THE TUTORIAL'S TWO BATTLES, the novice's play test, 2027-01-02: while he read what to do the camera had gone in close, and his first drags missed)
    if (_cb.sel || _cb.peek || _cbPress || (typeof uniBusy === "function" && uniBusy())) return false;   // (THE CAMERA WAITS WHILE YOU CHOOSE, 2026-12-28: one of yours picked or held, an enemy picked, its card, the log or a pile open, js/battleui.js uniBusy: it drifted in while they were read, and slid back under the finger that came next)
    return !(typeof _cf !== "undefined" && _cf && _cf.up);   // (a card risen to be read)
}
function cardBattleIdleShots() {   // [[follower, enemy], ..., [enemy], ...]
    const foes = (_cb.foes || []).filter(_cbFoeOk), out = []; if (!foes.length) return out;
    for (const f of _cbSquad()) { if (!_cbAlive(f)) continue; const o = (_cb.orders || []).find(q => q.f === f && q.target && foes.indexOf(q.target) >= 0);
        out.push([f, o ? o.target : foes.reduce((b, a) => !b || Math.hypot(a.x - f.x, a.y - f.y) < Math.hypot(b.x - f.x, b.y - f.y) ? a : b, null)]); }
    for (const e of foes) out.push([e]);
    return out;
}
// the open part of the screen, canvas px: [left, top, right, bottom], right of the squad's plates, to the screen's right edge (the enemies' panel gone from there in build 2026-11-17ku: RUN and
// END TURN are in the bottom right corner, under the cards' tops), under the turn's banner, above the cards at rest (not a card risen to be read, nor the hand dropped while one is dragged). Read from
// the page every 20 frames, not every frame (a page's boxes are dear to read)
function _cbIdleOpen() {
    const f0 = _cbF(); if (_cb.openAt && f0 - _cb.openAt.t < 20 && f0 >= _cb.openAt.t) return _cb.openAt.r;
    const W = canvas.width, H = canvas.height, r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? W / r.width : 1, ox = r ? r.left : 0, oy = r ? r.top : 0;
    const box = sel => { const e = typeof document !== "undefined" && document.querySelector ? document.querySelector(sel) : null, b = e && e.getBoundingClientRect ? e.getBoundingClientRect() : null; return b && b.width && b.height ? b : null; };
    const sq = box("#cbFan .cf-squad"), top = box("#cbScreen .cb-inst") || box("#cbScreen .cb-turn");
    let foot = H * 0.66; const low = typeof cardFanLow === "function" && cardFanLow();
    if (!low && typeof document !== "undefined" && document.querySelectorAll) { let m = Infinity; for (const c of document.querySelectorAll("#cbFan .cf-card:not(.cf-up):not(.lifted)")) { const b = c.getBoundingClientRect(); if (b.height) m = Math.min(m, b.top); } if (m < Infinity) foot = (m - oy) * k; }
    const rb = box("#cbFan .cf-rob"), rob = rb && rb.right > rb.left && rb.bottom > rb.top ? [(rb.left - ox) * k, (rb.top - oy) * k, (rb.right - ox) * k, (rb.bottom - oy) * k] : null;   // (THE ROBOT'S CARD, over the floor's top right)
    const fo = box("#cbScreen .un-pop-unit.foe") || box("#cbFan .un-col");   // (THE UNIFORM BATTLE SCREEN: the enemy's column, top right, or its creature's card there; the fight between the two)
    const L = sq ? (sq.right - ox) * k + 12 : W * 0.2, R = fo ? (fo.left - ox) * k - 12 : W - 12 * k, T0 = top ? (top.bottom - oy) * k + 10 : H * 0.1, T = rob && foot - rob[3] > H * 0.3 ? Math.max(T0, rob[3] + 6 * k) : T0;   // (rob: the fight stands under it, 2026-12-26: the enemies' labels, with what is on them, were behind it)
    const out = R - L > W * 0.25 && foot - T > H * 0.2 ? [L, T, R, foot] : [W * 0.2, H * 0.1, W * 0.8, H * 0.66]; if (rob) out.rob = rob;   // (rob: a label is kept off it where it can be, _cbPinCands)
    if (!low) _cb.openAt = { t: f0, r: out };
    return out;
}
// THE CAMERA'S AIM FOR A SET OF BODIES: [x, y, zoom] for the battle's camera that puts their bodies (feet to tops, a body's width about them) in the middle of the open part of the screen, filling
// `fill` of it, at a zoom of at most zmax. Worked out from the camera's last picture (_cb.camDrawn drew it; the camera is flat, so a step on the floor is the same step on the screen anywhere, and
// a zoom scales about the screen's middle): exact for the picture's angle. Null where the 3D view cannot say. pad: px under the feet, at today's nearness, for what is drawn there (an enemy's bar)
function _cbAimAt(us, fill, zmax, pad) {
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing ? VIEW3D.view : null, cl = _cb.camDrawn;
    if (!V || typeof V.screenNow !== "function" || !cl || !(cl[2] > 0) || typeof canvas === "undefined" || !canvas.width || !us.length) return null;
    const [lx, ly, lz] = cl, S = (x, y, h) => V.screenNow(x, y, cardBattleLift(x, y) + (h || 0)), c = S(lx, ly), e1 = S(lx + 1, ly), e2 = S(lx, ly + 1); if (!c || !e1 || !e2) return null;
    const tile = Math.max(Math.hypot(e1[0] - c[0], e1[1] - c[1]), Math.hypot(e2[0] - c[0], e2[1] - c[1]));   // (a tile's step on the screen, at its longest: about a body's width)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const u of us) { const p = S(u.x, u.y), q = S(u.x, u.y, typeof V.top === "function" ? V.top(u) : 22); if (!p || !q) continue; const hw = tile * Math.max(0.5, (u.bodyR || 0) * 0.9);
        x0 = Math.min(x0, p[0] - hw, q[0] - hw); x1 = Math.max(x1, p[0] + hw, q[0] + hw); y0 = Math.min(y0, q[1] - tile * 0.15, p[1]); y1 = Math.max(y1, p[1] + (pad || tile * 0.35), q[1]);
        const PS = _cbPin.get(u), G = PS && Number.isFinite(PS.h) ? _cbPinGeo(V, u, PS.side, PS.h, PS.l) : null; if (G) { x0 = Math.min(x0, G.rect[0]); x1 = Math.max(x1, G.rect[2]); y0 = Math.min(y0, G.rect[1]); } }   // (AN ENEMY ON A PIN: its label in the picture too, §2.96)
    if (!(x1 > x0) || !(y1 > y0)) return null;
    const O = _cbIdleOpen(), ow = O[2] - O[0], oh = O[3] - O[1], d = [(O[0] + O[2]) / 2, (O[1] + O[3]) / 2];
    const zoom = Math.max(1e-3, Math.min(zmax, lz * Math.min(fill * ow / (x1 - x0), fill * oh / (y1 - y0)))), r = zoom / lz, W2 = canvas.width / 2, H2 = canvas.height / 2;
    const cz = [W2 + (c[0] - W2) * r, H2 + (c[1] - H2) * r], bc = [(x0 + x1) / 2, (y0 + y1) / 2];   // (at the new nearness: the aim's point on the screen; the bodies' middle as it is today)
    const j11 = (e1[0] - c[0]) * r, j21 = (e1[1] - c[1]) * r, j12 = (e2[0] - c[0]) * r, j22 = (e2[1] - c[1]) * r, det = j11 * j22 - j12 * j21; if (!(Math.abs(det) > 1e-6)) return null;
    const dx = cz[0] + (bc[0] - c[0]) * r - d[0], dy = cz[1] + (bc[1] - c[1]) * r - d[1];   // (where the bodies' middle would be at the new nearness, less where it should be: the aim moves by the floor's step for that)
    const out = [lx + (j22 * dx - j12 * dy) / det, ly + (-j21 * dx + j11 * dy) / det, zoom]; return Number.isFinite(out[0] + out[1] + out[2]) ? out : null;
}
const _cbWrap = d => Math.atan2(Math.sin(d), Math.cos(d));
function _cbIdleDir(sh, now, from) {   // the camera's way for a shot (on the floor, towards the camera), of its two turns the one nearer the camera's way now; at most idleCam.swing from `from`
    const C = CARD_BATTLE.idleCam, a = sh[0], b = sh[1] || null; let vx, vy, t;
    if (b) { vx = a.x - b.x; vy = a.y - b.y; t = C.pairTurn; }   // (from the enemy to your follower: the camera beyond your follower)
    else { const sq = _cbSquad().filter(_cbAlive), mx = sq.length ? sq.reduce((s, f) => s + f.x, 0) / sq.length : typeof player !== "undefined" && player ? player.x : a.x - 1, my = sq.length ? sq.reduce((s, f) => s + f.y, 0) / sq.length : typeof player !== "undefined" && player ? player.y : a.y; vx = mx - a.x; vy = my - a.y; t = C.oneTurn; }
    const base = Math.hypot(vx, vy) > 1e-3 ? Math.atan2(vy, vx) : (Number.isFinite(now) ? now : 0), k = t * Math.PI / 180, d1 = base + k, d2 = base - k;
    const d = Number.isFinite(now) && Math.abs(_cbWrap(d2 - now)) < Math.abs(_cbWrap(d1 - now)) ? d2 : d1, m = C.swing * Math.PI / 180;
    if (!Number.isFinite(from)) return d; const w = _cbWrap(d - from); return from + Math.max(-m, Math.min(m, w));
}
function _cbIdleAim(sh, dir) {   // [x, y, how much nearer than the battle's camera, the camera's way] for a shot
    const C = CARD_BATTLE.idleCam, a = sh[0], b = sh[1] || null, I = _cb.idle, P = b ? [(a.x + b.x) / 2, (a.y + b.y) / 2] : [a.x, a.y];
    const A = I && I.base ? _cbAimAt(b ? [a, b] : [a], b ? C.pair : C.one, C.max, 1) : null;
    return A ? [A[0], A[1], Math.max(1, A[2] / I.base), dir] : [P[0], P[1], b ? 1.4 : 2.4, dir];   // (no 3D view to measure: on them, nearer)
}
function _cbCamWay() {   // the battle camera's way on the floor (towards the camera) as the last picture drew it: the screen's right on the floor is (sin a, -cos a)
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing ? VIEW3D.view : null, cl = _cb.camDrawn; if (!V || typeof V.screenNow !== "function" || !cl) return NaN;
    const S = (x, y) => V.screenNow(x, y, cardBattleLift(x, y)), c = S(cl[0], cl[1]), e1 = S(cl[0] + 1, cl[1]), e2 = S(cl[0], cl[1] + 1);
    return c && e1 && e2 ? Math.atan2(e1[0] - c[0], -(e2[0] - c[0])) : NaN;
}
function _cbIdleTick() {
    const C = CARD_BATTLE.idleCam, f = _cbF(), I = _cb.idle || (_cb.idle = { a: 0, n: 0, at: 0, aim: null, who: null, from: 0 }), who = _cb.turn ? _cb.turn.who : null;
    if (who !== I.who) { I.who = who; if (who === "you") I.from = f; }   // (it waits from the start of your turn)
    const S = _cbIdleOk() && f - Math.max(_cbTouchAt, I.from) >= C.wait ? cardBattleIdleShots() : null;
    if (!S || !S.length) { I.n = 0; I.at = 0; I.a += -I.a * C.back; if (I.a < 0.002) { I.a = 0; I.aim = null; I.dir0 = NaN; } return; }
    if (!I.aim) I.dir0 = _cbCamWay();   // (the battle camera's own way as it begins: it swings from it, and back to it)
    if (!I.at || f - I.at >= C.hold) { I.at = f; I.shot = I.n++; I.dirTo = _cbIdleDir(S[I.shot % S.length], I.aim ? I.aim[3] : I.dir0, I.dir0); }
    const want = _cbIdleAim(S[I.shot % S.length], I.dirTo);
    if (!I.aim) I.aim = want.slice(); else { for (let i = 0; i < 3; i++) I.aim[i] += (want[i] - I.aim[i]) * C.ease; I.aim[3] = Number.isFinite(I.aim[3]) ? I.aim[3] + _cbWrap(want[3] - I.aim[3]) * C.ease : want[3]; }   // (from one shot to the next, a pan and a swing)
    I.a += (1 - I.a) * C.ease;
}
// THE BIG MOMENTS (the owner, 2026-12-20, of a round playing out: "It pauses for too long and doesn't emphasize anything. Maybe zoom in on some important things like I mentioned"; asked what
// the camera should go in on: "Only the big moments"): while a round plays out the camera stays as it was for an everyday hit (wide, drawn a little toward the one acting, planCam), and goes in
// close for a big moment, then eases back out: an ULTIMATE (on its caster and its target, for its whole turn and `hold` frames after), a KNOCKOUT (on the one felled and the one who felled it; the
// next turn waits till `keep` frames after the fall, so the fall is seen), a BIG HIT (one hit of at least `big` of its target's most health) and a STATUS COMBO (CONDUCTS and the rest, js/combat.js
// statusComboLand), each on the attacker and its target for `hold` frames. A bigger moment (rank) takes the camera from a smaller one, never the other way while it holds. Only where the 3D view
// draws the battle (force: the tests' sandbox, which has none). Looks only, but for the knockout's wait. fill: the share of the open part of the screen the shot fills (the idle camera's way,
// _cbAimAt); max: the nearest it comes; near: how much nearer with no 3D view to measure by; pair: an attacker farther than this (tiles) from its target is left out of the shot; pitch: degrees
// down while in (the battle's 36, the idle camera's 10); ease, back: a frame, in and out. The agent's numbers, provisional
CARD_BATTLE.bigCam = { on: true, force: false, big: 1 / 3, ease: 0.16, back: 0.09, pitch: 24, max: 6, near: 1.8, pair: 6,
    kinds: { ult: { rank: 3, fill: 0.62, hold: 24 }, ko: { rank: 2, fill: 0.55, hold: 54, keep: 36 }, combo: { rank: 1, fill: 0.6, hold: 40 }, hit: { rank: 1, fill: 0.6, hold: 40 } } };
function _cbBigOn() {   // a round playing out, the battle's camera drawn by the 3D view
    const B = CARD_BATTLE.bigCam, T = _cb.turn; if (!B.on || _cb.phase !== "on" || !T || !(_cb.playing || T.who !== "you") || (typeof showcaseOn === "function" && showcaseOn())) return false;
    return !!B.force || (typeof VIEW3D !== "undefined" && !!VIEW3D && !!VIEW3D.showing);
}
function _cbBigAt(kind, t, by) {   // a big moment on t (by: who did it); false when a bigger one holds the camera
    const C = CARD_BATTLE.bigCam, K = C.kinds[kind], f0 = _cbF(), G = _cb.big; if (!K || !t || !Number.isFinite(t.x) || !_cbBigOn()) return false;
    if (G && G.until > f0 && C.kinds[G.kind].rank > K.rank) return false;
    const us = by && by !== t && Number.isFinite(by.x) && Math.hypot(by.x - t.x, by.y - t.y) <= C.pair ? [by, t] : [t];
    _cb.big = { kind, us, t0: f0, until: f0 + K.hold, keep: K.keep ? f0 + K.keep : 0, a: G ? G.a : 0, aim: G ? G.aim : null, base: G ? G.base : 0, turn: kind === "ult" ? _cb.turn : null };
    if (typeof floatingTexts !== "undefined") for (let i = floatingTexts.length - 1; i >= 0; i--) if (floatingTexts[i] && floatingTexts[i].inst) floatingTexts.splice(i, 1);   // (the Instinct words already up go: the damage number alone, below)
    return true;
}
// THE WORDS IN A ZOOM (the owner, 2026-12-20, asked what pops up while the camera is in close: "Hide Instinct words"): while a big moment holds the camera, no "+1 INSTINCT" goes up (yours or a
// robot's, js/circuitcards.js circuitInstTick) and those already up are taken down; the damage number and the rest stay. The ticks are earned as ever: only the words are not shown.
function cardBattleBigHides() { const G = _cb.big; return !!G && G.until > _cbF() && _cbBigOn(); }
function cardBattleBig() { const G = _cb.big; return G ? { kind: G.kind, us: G.us.slice(), a: G.a, until: G.until, keep: G.keep, aim: G.aim ? G.aim.slice() : null } : null; }   // (what the camera is on: the tests)
function cardBattleBigCombo(t, src) { if (cardBattleActive() && t) _cbBigAt("combo", t, src ? hitSource(src) : null); }   // (A COMBO landed: js/combat.js statusComboLand)
function _cbBigKept() { const G = _cb.big; return !!G && G.keep > _cbF() && _cbBigOn(); }   // (a knockout just seen: the next turn waits)
function _cbBigTick() {
    const C = CARD_BATTLE.bigCam, f0 = _cbF(), T = _cb.turn;
    if (T && (T.who === "act" || T.who === "foe") && _cbBigOn()) {   // AN ULTIMATE under way, yours or a robot's form's: on its caster and its target, its whole turn
        const u = T.who === "act" ? T.f : T.a, k = T.kind || (T.cast ? T.cast.kind : null), G = _cb.big;
        if (u && k === "ult") { if (!G || G.turn !== T) { const tg = T.target || (T.cast ? T.cast.target : null), live = tg && Number.isFinite(tg.x) && !tg.isHazardTarget; _cbBigAt("ult", live ? tg : u, live ? u : null); if (_cb.big) _cb.big.turn = T; }
            else G.until = Math.max(G.until, f0 + C.kinds.ult.hold); }
    }
    const G = _cb.big; if (!G) return;
    if (G.until > f0 && _cbBigOn()) {
        const K = C.kinds[G.kind], us = G.us, P = [us.reduce((s, u) => s + u.x, 0) / us.length, us.reduce((s, u) => s + u.y, 0) / us.length];
        const A = G.base ? _cbAimAt(us, K.fill, C.max, 1) : null, want = A ? [A[0], A[1], Math.max(1, A[2] / G.base)] : [P[0], P[1], C.near];
        if (!G.aim) G.aim = want.slice(); else for (let i = 0; i < 3; i++) G.aim[i] += (want[i] - G.aim[i]) * C.ease;
        G.a += (1 - G.a) * C.ease;
    } else { G.a += -G.a * C.back; if (G.a < 0.002) _cb.big = null; }   // (its moment over, or the round's: back out to the battle's camera)
}
// THE FIT, worked out a frame from the last picture, only when that picture is the battle camera's own at rest: the battle's ease done, not idle (the idle camera's angle is lower), nothing risen
// or held, no attack's moment, and the camera's angle the same two frames running (not in the middle of a turn round). Else the last fit is kept
function _cbFitTick() {
    const L = _cb.lay, V = typeof VIEW3D !== "undefined" && VIEW3D.showing ? VIEW3D.view : null;
    if (!L || _cb.phase === "off") { _cb.fit = _cb.fitNow = _cb.fitJ = null; return; }
    const I = _cb.idle, cl = _cb.camDrawn, ok = V && cl && typeof V.screenNow === "function" && _cb.k >= 0.999 && !(I && I.a > 0) && !(_cb.intro && _cb.intro.foe) && !_cbDrag && !(typeof _cf !== "undefined" && _cf && _cf.up) && !_cb.playing && !(_cb.camA > 0.002);   // (not while a round plays out: the camera's draw toward the one acting is eased each time it is asked, so the picture lags what was asked)
    if (ok && _cbF() >= (_cb.fitWait || 0)) {
        const S = (x, y) => V.screenNow(x, y, cardBattleLift(x, y)), c = S(cl[0], cl[1]), e1 = S(cl[0] + 1, cl[1]), e2 = S(cl[0], cl[1] + 1);
        const n = c && e1 ? Math.hypot(e1[0] - c[0], e1[1] - c[1]) : 0, J = n > 1e-6 && e2 ? [(e1[0] - c[0]) / n, (e1[1] - c[1]) / n, (e2[0] - c[0]) / n, (e2[1] - c[1]) / n] : null;   // (the angle, whatever the nearness)
        const still = J && _cb.fitJ && J.every((v, i) => Math.abs(v - _cb.fitJ[i]) < 1e-4); _cb.fitJ = J;
        if (still) { const A = _cbAimAt(cardBattleFighters(), CARD_BATTLE.fit.fill, CARD_BATTLE.fit.max), F = _cb.fit, D = CARD_BATTLE.fit.dead;
            if (A && typeof battleStageUnder === "function" && battleStageUnder()) { const u = CARD_BATTLE.fit.under, d = _cbCamDir(L) + Math.PI; A[2] *= u.zoom; A[0] += Math.cos(d) * u.up; A[1] += Math.sin(d) * u.up; }   // (THE UNDERGROUND'S BATTLE AREA: a little further back, so its channel is in the picture: docs/BATTLE-STAGE.md §4c)
            if (A && (!F || Math.abs(A[0] - F[0]) > D[0] || Math.abs(A[1] - F[1]) > D[0] || Math.abs(A[2] - F[2]) > D[1] * F[2])) _cb.fit = A; }   // (a hair's change is let be: the labels' easing nudges the aim)
    } else _cb.fitJ = null;
    if (_cb.fit) { if (!_cb.fitNow) _cb.fitNow = cl ? [cl[0], cl[1], cl[2]] : _cb.fit.slice(); const e = CARD_BATTLE.fit.ease, N = _cb.fitNow, F = _cb.fit, R = CARD_BATTLE.fit.rest; for (let i = 0; i < 3; i++) N[i] += (F[i] - N[i]) * e;
        if (Math.abs(F[0] - N[0]) < R[0] && Math.abs(F[1] - N[1]) < R[0] && Math.abs(F[2] - N[2]) < R[1] * F[2]) { N[0] = F[0]; N[1] = F[1]; N[2] = F[2]; } }   // (at rest, exactly: the 3D view then finds nothing moved and does not cast the see-through's lines again, view3d/gameview.js)
}
// THE EDGES (js/game.js render, after the battle view's): the 3D picture's edges blurred (HIGH) and darkened, at the battle's strength. Built as the battle view builds its own (js/battleview.js:
// a small copy scaled up, kept towards the edges by a ring), from the 3D view's canvas: drawn in the same frame the view drew it, so its picture is still there to copy.
// THE EDGES ON THE GRAPHICS CARD (?edge=gl; the agent's, provisional, for the owner to try: docs/VIEW-3D.md §9, OPEN-QUESTIONS.md "The battle's soft edges"): the blurred copy of the 3D picture
// below is made from the 3D view's canvas drawn into this 2D canvas, which makes the browser read the picture back from the graphics card every frame of a battle (the readout's "edge"). With
// ?edge=gl the 3D view makes the same blurred copy itself and lays it on its own picture (view3d/core.js), and only the darkening is drawn here. The same look where nothing is drawn on this canvas
// under it (on your turn nothing is); where something is (a fighter the view has no body for, an effect in 2D) it is now over the blur, not under it
const CB_EDGE_GL = typeof EDGE_GL_ON !== "undefined" && EDGE_GL_ON === true;   // (?edge=gl, read with the address's other switches: js/config.js)
// the strength the 3D view lays the edges on at this frame (0: none, or the page's own way below)
function cardBattleEdgeGL() { return CB_EDGE_GL && _cb.k > 0.001 && !(typeof gfxLow !== "undefined" && gfxLow) && !(typeof _simGhost !== "undefined" && _simGhost) ? _cbSmooth(_cb.k) : 0; }
function cardBattlePost() {
    if (_cb.k <= 0.001 || typeof ctx === "undefined" || typeof canvas === "undefined" || !canvas.width || typeof _bvCv !== "function" || typeof _bvRing !== "function") return;
    if (typeof _simGhost !== "undefined" && _simGhost) return;
    const W = canvas.width, H = canvas.height, e = _cbSmooth(_cb.k), W2 = Math.max(1, Math.ceil(W / 2)), H2 = Math.max(1, Math.ceil(H / 2));
    const src = typeof document !== "undefined" && document.getElementById ? document.getElementById("view3dCanvas") : null;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const low = typeof gfxLow !== "undefined" && gfxLow, stage = typeof battleStageOn === "function" && battleStageOn();   // (ON THE BATTLE STAGE no blur, only the dark: the owner, 2026-12-13, of a battle there at 23 frames a second, "Off on the stage"; the copy of the picture a frame was the dearest part)
    const onGL = CB_EDGE_GL && typeof VIEW3D !== "undefined" && VIEW3D.view && VIEW3D.view.stats && VIEW3D.view.stats.edge === true;   // (the 3D view laid them on this frame: above)
    if (!low && !stage && src && src.width && !onGL) {
        const s1 = _bvCv("cbS1", Math.max(1, Math.ceil(W / 4)), Math.max(1, Math.ceil(H / 4))), s2 = _bvCv("cbS2", Math.max(1, Math.ceil(W / 14)), Math.max(1, Math.ceil(H / 14))), ed = _bvCv("cbEdge", W2, H2);
        const mask = _bvRing("cbMask", W2, H2, 0.28, 0.6, "rgba(0,0,0,0)", "rgba(0,0,0,1)");
        if (s1 && s2 && ed && mask) {
            s1.g.clearRect(0, 0, s1.w, s1.h); s1.g.drawImage(src, 0, 0, s1.w, s1.h); s2.g.clearRect(0, 0, s2.w, s2.h); s2.g.drawImage(s1.c, 0, 0, s2.w, s2.h);
            const g = ed.g; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W2, H2); g.imageSmoothingEnabled = true;
            g.globalAlpha = e; g.drawImage(s2.c, 0, 0, W2, H2); g.globalAlpha = 1;
            g.globalCompositeOperation = "destination-in"; g.drawImage(mask.c, 0, 0); g.globalCompositeOperation = "source-over";
            ctx.drawImage(ed.c, 0, 0, W2, H2, 0, 0, W, H);
        }
    }
    const dark = _bvRing(low ? "cbDarkLow" : "cbDark", W, H, 0.32, 0.74, "rgba(4,6,12,0)", "rgba(4,6,12," + (low ? 0.62 : 0.5) + ")");
    if (dark) { ctx.globalAlpha = e; ctx.drawImage(dark.c, 0, 0); ctx.globalAlpha = 1; }
    ctx.restore();
}
// THE BLACK and FORFEIT: page elements over the game, made once
let _cbEls = null;
function _cbMake() {
    if (_cbEls || typeof document === "undefined" || !document.createElement || !document.body) return _cbEls;
    const black = document.createElement("div"); black.id = "cbBlack"; black.style.cssText = "position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:60;";
    // THE BATTLE SCREEN (step 2, build 2026-11-17l; §2.9 SQUAD ROWS): the band along the bottom, a column for each member of the squad (cardBattleScreen fills them). The enemy list that stood at
    // the top right, RUN, END TURN and the log under it, went in build 2026-11-17ku (the owner, 2026-12-13: "remove that feature on the right side [...] move those to the very bottom right [...] the
    // log should be hidden or down there as well. Now that frees up the top right, so these new health bars can be more towards the right side"): an enemy's name and health are on its pin (§2.96),
    // and BATTLE LOG, FORFEIT and END TURN stand in a column in the bottom right corner (.cb-acts), END TURN at the foot
    const scr = document.createElement("div"); scr.id = "cbScreen"; scr.setAttribute("aria-label", "Battle");
    scr.innerHTML = '<div class="cb-face" aria-hidden="true"></div><div class="cb-read" aria-live="polite"><div class="cb-readphase"></div><div class="cb-readcap"></div><div class="cb-readsub"></div><div class="cb-readcards"></div><div class="cb-readmarks"></div><div class="cb-readctl"><button type="button" data-read="advance">TAP ▸ NEXT</button><button type="button" data-read="speed">1×</button><button type="button" data-read="skip">' + (typeof uniformOn === "function" && uniformOn() ? "SKIP TO END" : "SKIP TO RECAP") + '</button></div></div><div class="cb-recap" aria-label="Round recap"><div class="cb-recapbody"></div><button type="button" data-read="close">CONTINUE</button></div><div class="cb-turn"></div><div class="cb-inst"></div><div class="cb-res"></div><div class="cb-peek" aria-hidden="true"></div>' + (typeof musicCan === "function" && musicCan() ? '<button type="button" class="cb-snd" data-music></button>' : "") + '<div class="cb-cam" role="group" aria-label="Camera" hidden></div><div class="cb-sweep" aria-hidden="true"><b>YOUR TURN</b><i></i></div><div class="cb-speed" aria-label="Order of play"></div><div class="cb-acts"></div><div class="cb-band"><div class="cb-row"></div></div>';
    { const snd = scr.querySelector(".cb-snd"); if (snd) snd.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); musicToggle(); }); }   // (MUSIC: ON / OFF, a speaker at the end of BATTLE LOG's block: docs/MUSIC.md)
    const run = document.createElement("button"); run.id = "cbRun"; run.type = "button"; run.textContent = "FORFEIT"; run.setAttribute("aria-label", "Forfeit the battle");
    run.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); cardBattleRun(); });
    const end = document.createElement("button"); end.id = "cbEnd"; end.type = "button"; end.textContent = "END TURN"; end.setAttribute("aria-label", "End your turn: the orders play out");
    end.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (cardBattleEndTurn() !== false && typeof sfx === "function") sfx("end"); });   // (THE PLANNED TURN)
    // THE BATTLE LOG: its button over FORFEIT, the whole of it on a tap (above: CB_LOG)
    const log = document.createElement("button"); log.type = "button"; log.className = "cb-logtab"; log.setAttribute("data-log", "full"); log.textContent = "BATTLE LOG";
    { const acts = scr.querySelector(".cb-acts"); acts.appendChild(log); acts.appendChild(run); acts.appendChild(end); }
    // THE CAMERA'S BAR (the owner, 2026-12-21: the top left "absolute chaos", "B: each corner a job"): in the glass look the 3D view's four camera buttons, turn left, turn right, zoom out,
    // zoom in, are one glass bar in the top right corner, page buttons doing what the round ones drawn on the canvas do (js/view3d.js _V3BTN, not drawn while it is up: view3dCamBar); without
    // the glass look (?glass=off) it is away and the round ones stay. Shown while the 3D view draws the battle and no panel is up (js/view3d.js view3dDrawButtons). The icons the agent's
    { const cam = scr.querySelector(".cb-cam"), ic = d => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
      const B = [["cb-turnb", "Turn the camera left", "M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5", () => view3dTurnBy(-1)], ["cb-turnb", "Turn the camera right", "M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5", () => view3dTurnBy(1)], null,
          ["", "Zoom out", "M6 12h12", () => view3dZoomBy(-1)], ["", "Zoom in", "M6 12h12M12 6v12", () => view3dZoomBy(1)]];
      for (const b of B) { if (!b) { const s = document.createElement("i"); s.className = "cb-camsep"; cam.appendChild(s); continue; }
          const k = document.createElement("button"); k.type = "button"; if (b[0]) k.className = b[0]; k.setAttribute("aria-label", b[1]); k.innerHTML = ic(b[2]);
          k.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (typeof view3dTurnBy === "function") b[3](); }); cam.appendChild(k); } }
    const logFull = document.createElement("div"); logFull.className = "cb-logfull"; logFull.setAttribute("aria-label", "Battle log"); logFull.innerHTML = '<h4>BATTLE LOG</h4><div class="cb-logscroll"></div><div class="cb-logbar"><button type="button" data-log="close">CLOSE</button></div>';
    scr.appendChild(logFull);
    for (const b of scr.querySelectorAll("[data-log]")) b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); cardBattleLogShow(b.getAttribute("data-log")); _cbLogDom(_cbEls); });
    for (const b of scr.querySelectorAll("[data-read]")) b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); const a = b.getAttribute("data-read"); if (a === "advance") _cbReadAdvance(); else if (a === "speed") _cbReadSpeed(); else if (a === "skip") _cbReadSkip(); else if (a === "close") { _cbRead.recap = null; _cbReadDom(); } });
    document.body.appendChild(black); document.body.appendChild(scr); if (typeof musicButton === "function") musicButton(); _cbEls = { black, run, scr, log, logFull, logScroll: logFull.querySelector(".cb-logscroll"), logSig: null, acts: scr.querySelector(".cb-acts"), row: scr.querySelector(".cb-row"), turn: scr.querySelector(".cb-turn"), end, inst: scr.querySelector(".cb-inst"), res: scr.querySelector(".cb-res"), speed: scr.querySelector(".cb-speed"),  band: scr.querySelector(".cb-band"), peek: scr.querySelector(".cb-peek"), peekSig: null, read: scr.querySelector(".cb-read"), readPhase: scr.querySelector(".cb-readphase"), readCap: scr.querySelector(".cb-readcap"), readSub: scr.querySelector(".cb-readsub"), readCards: scr.querySelector(".cb-readcards"), readMarks: scr.querySelector(".cb-readmarks"), readSpeed: scr.querySelector("[data-read=speed]"), face: scr.querySelector(".cb-face"), recap: scr.querySelector(".cb-recap"), recapBody: scr.querySelector(".cb-recapbody"), recapSig: null, cam: scr.querySelector(".cb-cam"), sweep: scr.querySelector(".cb-sweep"), sweepWho: null, sig: "", at: -1e9 };   // (peek, sweep: THE GLASS LOOK's log peek and turn band, _cbLogDom and _cbSweep)
    // STEP 3, THE DRAG (§2.17): a ready card, on your turn, is pressed, dragged out of the band and let go over an enemy; let go over the band, it goes back
    const row = _cbEls.row; if (row && row.addEventListener) row.addEventListener("pointerdown", _cbDragStart);
    if (row && row.addEventListener) row.addEventListener("click", ev => { const chY = ev.target && ev.target.closest ? ev.target.closest(".cb-chip[data-you]") : null; if (chY && planOn() && !_cb.playing && cardBattleDeckOn() && typeof player !== "undefined" && player) { _cb.popPick = player; _cbRefresh(); return; }   /* (THE DECK: YOU tapped, back to your hand: rule 13a) */ const ch = ev.target && ev.target.closest ? ev.target.closest(".cb-chip[data-i]") : null; if (!ch || !planOn() || _cb.playing) return; const all = _cb.squad ? _cb.squad.slice() : []; const f = all[+ch.getAttribute("data-i")]; if (f && _cbAlive(f) && (!_cb.acted.has(f) || _cbHasBack(f))) { _cb.popPick = f; _cbRefresh(); } });   // (THE PLANNED TURN: a chip tapped picks whose cards the pop-up shows)   // (the move and the let-go are the page's while a drag is on: the band's cards are rebuilt as health changes, so the pressed one may be gone)
    return _cbEls;
}
function _cbButtons() { _cbMake(); _cbDom(); }
function _cbDom() {
    const E = _cbEls || (_cb.phase !== "off" || (typeof battleStageFlash === "function" && battleStageFlash() > 0) ? _cbMake() : null); if (!E) return;
    const fl = typeof battleStageFlash === "function" ? battleStageFlash() : 0, bg = fl > _cb.black ? BATTLE_STAGE.flashCol : "#000", o = Math.max(_cb.black, fl).toFixed(3);   // (THE BATTLE STAGE's flash, the cut each way: the black's layer, its colour the flash's: js/battlestage.js)
    if (E.black.style.opacity !== o) E.black.style.opacity = o; if (E.black.style.background !== bg) E.black.style.background = bg;
    const on = cardBattleShown(), body = typeof document !== "undefined" && document.body;
    if (body && body.classList && body.classList.contains("cb-on") !== on) body.classList.toggle("cb-on", on);   // (game.html: the battle screen shown, the rest of the HUD out of the way)
    _cbReadTick(); if (on && _cbF() - E.at >= CARD_BATTLE.every) { E.at = _cbF(); cardBattleScreen(); _cbLogDom(E); if (typeof fxPopSync === "function") fxPopSync(); } if (_cbPops.length) _cbPopsFollow(); if (_cbRead.face.length) { _cbReadFaceDom(); }
}
// ── THE BATTLE SCREEN'S CARDS (§2.9, §2.18, §2.19, §2.21, §2.22, §2.25): each member's own BASIC ATTACK (always ready), each second attack it may use (ready, or the turns until it is; its
// recharge from its wait time, CARD_BATTLE.turnSec a turn), and its Ultimate (by its meter, §2.11). Their names and effect lines are the game's own (js/moves.js MOVES, js/unitinfo.js
// MOVE_INFO, SHOT_INFO, the Ultimate's note): nothing is written for the cards. Step 2 shows them; playing them (dragging one onto an enemy, §2.17) and the turns are step 3. ──
function _cbTurns(sec) { return Math.max(1, Math.ceil((sec || 0) / CARD_BATTLE.turnSec - 1e-9)); }
function _cbRow(rows, key) { const r = (rows || []).find(x => x[0] === key); return r ? String(r[1]) : ""; }
function _cbInfoRows(table, name) { try { const fn = table && table[name]; return typeof fn === "function" ? fn() : null; } catch (e) { return null; } }
// THE ATTACK CARDS' PICTURES (ATTACK-CARD-ART.md; the owner, 2026-11-17: "begin incorporating the cards that have been created for the attacks", asked, "Pictures where they exist"; 2026-11-18,
// of the twenty approved ones that had stayed on the art's branch, "What happened to my attack cards?", and, asked whether to bring them in: "Yes"): every evolved form's approved picture, by the
// form and the move it shows (img/cards/attack/<form>_<move>.png, each the approved draft as it is: ATTACK-CARD-ART.md §4). A form's other second attack keeps its plain face where none is drawn (QUILL BURST, ERUPTION, GRAVITY SLAM and SEEDFALL have theirs since 2026-12-28).
// The Hammer Slug's shows no attack of its own (the Technicians' style: rearing in its ring of crystals): on SHELL GUARD, its stance, the agent's reading. CHOMP's is round 3, his redesigned model.
const CARD_BATTLE_ART = {};
for (const k of ["embercowl:hexfire", "maw:chomp", "hammerslug:shell_guard", "thunderhead:static_vortex", "quillstone:ember_slash", "hammerslug:blade_roll", "coralcrab:stake_ring", "voidstar:maelstrom", "seeper:toxic_stomp",
    "igloo:skate_charge", "rimestar:icicle_volley", "electroskink:zigzag_dash", "thermite:magma_vent", "mimic:rift_impale", "hornshell:echo_pulse", "staticorb:static_rush", "gooproxy:phase_swap", "gooproxy:phase_field",
    "shrub:briar_sweep", "sundew:sweet_scent", "rotshard:rotten_decoy", "jellyram:wobble_slam", "blightspider:venom_bite", "hovershell:shock_zap",
    "grindstone:breathe_in", "capstone:stone_ring", "amberlash:tongue_grab",
    "hydrastone:whirlpool", "tidestrider:bolt_barrage", "dustjaw:bulldoze", "adobe:boulder", "dustfeeler:tunnel",
    "blightspider:toxic_thread", "thermite:thermal_vent", "hovershell:ion_orb", "igloo:glacier_wall", "hammerslug:goo_roll", "coralcrab:taproot", "divepod:murk",
    "deadweight:chain_hook", "silverhood:there_and_back", "acceleratorbug:fast_lane",
    "quillstone:quill_burst", "seeper:eruption", "mimic:gravity_slam", "shrub:seedfall"]) CARD_BATTLE_ART[k] = "img/cards/attack/" + k.replace(":", "_") + ".png";
function _cbArt(f, id) { const p = f && id ? CARD_BATTLE_ART[f.evolved + ":" + id] || (typeof techSecondOld === "function" && techSecondOld(id) ? CARD_BATTLE_ART[f.evolved + ":" + techSecondOld(id)] : null) : null;   /* (a Technician's new Secondary: the old attack's picture until its own, js/techsecond.js) */ return p ? (typeof imgSrc === "function" ? imgSrc(p) : p) : null; }
// THE BASIC ATTACK CARDS' PICTURES (ATTACK-CARD-ART.md §2b and §4, 2026-11-18 and 2026-11-23; CARD-BATTLES.md §2.42). The owner, 2026-11-17: "Have one for each attack type in each element and we
// should eventually just combine those because we have basic attacks that are elementally infused"; of The Sweep family, 2026-11-18: "Those look good, but wouldn't it be better to have two files
// and just mash them together whenever the time comes?"; 2026-11-23: "make the other cards for the attacks just have graphics". So a basic attack's picture is no file of its own: it is put
// together here, once for each attack type in each element, from the element's world as the energy cards paint it (js/energygem.js energyWorld) and its attack type's approved stroke in two
// layers (img/cards/attack/basic_<type>_glow.png, white with its strength in its alpha, tinted to the element's colour; basic_<type>_core.png, the white-hot head, left white). The recipe is the
// approved proof's (design/cards/attack/compose_basic.js COMPOSE), in plain canvas steps (no ctx.filter: old iPads' Safari has none): the world tilted and dimmed, the tinted glow added, the
// core added, the vignette and the darkened foot. It is made off the frame (when its five pictures have loaded) and kept; until then, and wherever it cannot be made, the card has its plain face.
const CARD_BATTLE_BASIC = { types: ["slashing", "piercing", "crushing", "projectile", "elemental"], w: 450, h: 630, tilt: -0.19, dim: 0.35, motes: 0.7, made: {}, wait: {} };
function _cbBasicKey(f) {
    if (!f || typeof dmgFormType !== "function" || typeof ENERGY_WORLD === "undefined" || typeof ELEMENTS === "undefined") return null;
    const type = dmgFormType(f, "main"), el = f.element;
    return CARD_BATTLE_BASIC.types.indexOf(type) >= 0 && el && ENERGY_WORLD[el] && ELEMENTS.some(e => e.id === el) ? type + ":" + el : null;
}
function _cbBasicPaint(key, pics) {
    const B = CARD_BATTLE_BASIC, W = B.w, H = B.h, el = key.split(":")[1], colour = ELEMENTS.find(e => e.id === el).color, [scene, motes, bolts, glow, core] = pics;
    const mk = () => { const k = document.createElement("canvas"); k.width = W; k.height = H; return k; }, out = mk(), g = out.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(B.tilt);   /* (the world, tilted and a little larger, so the tilt leaves no corner bare) */
    g.drawImage(scene, -W * 0.66, -H * 0.62, W * 1.32, H * 1.24); g.globalAlpha = B.motes; g.drawImage(motes, -W * 0.66, -H * 0.62, W * 1.32, H * 1.24); if (bolts) g.drawImage(bolts, -W * 0.66, -H * 0.62, W * 1.32, H * 1.24); g.restore();
    g.fillStyle = "rgba(0,0,0," + B.dim + ")"; g.fillRect(0, 0, W, H);
    const tint = mk(), t = tint.getContext("2d"); t.drawImage(glow, 0, 0, W, H); t.globalCompositeOperation = "source-in"; t.fillStyle = colour; t.fillRect(0, 0, W, H);   /* (the glow in the element's colour) */
    g.globalCompositeOperation = "lighter"; g.drawImage(tint, 0, 0); g.drawImage(core, 0, 0, W, H); g.globalCompositeOperation = "source-over";
    let gr = g.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, H * 0.8); gr.addColorStop(0.45, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.7)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, H * 0.6, 0, H); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.65)"); g.fillStyle = gr; g.fillRect(0, H * 0.6, W, H * 0.4);
    return out;
}
function _cbBasicMake(key) {
    const B = CARD_BATTLE_BASIC; if (B.wait[key]) return B.wait[key];
    const fail = () => { B.made[key] = ""; return null; };   /* (it cannot be made here: the plain face, and it is not tried again) */
    return (B.wait[key] = new Promise(done => {
        try {
            const [type, el] = key.split(":"), w = typeof energyWorld === "function" ? energyWorld(el) : null; if (!w || typeof Image === "undefined") return done(fail());
            const src = n => { const p = "img/cards/attack/basic_" + type + "_" + n + ".png"; return typeof imgSrc === "function" ? imgSrc(p) : p; };
            const load = u => new Promise((ok, no) => { if (!u) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
            Promise.all([load(w.scene), load(w.motes), load(w.bolts), load(src("glow")), load(src("core"))]).then(pics => {
                const c = _cbBasicPaint(key, pics), keep = u => { B.made[key] = u || ""; done(u || null); };
                if (typeof c.toBlob === "function" && typeof URL !== "undefined" && URL.createObjectURL) c.toBlob(b => { try { keep(b ? URL.createObjectURL(b) : c.toDataURL("image/jpeg", 0.9)); } catch (e) { done(fail()); } }, "image/jpeg", 0.9);
                else keep(c.toDataURL("image/jpeg", 0.9));
            }).catch(() => done(fail()));
        } catch (e) { done(fail()); }
    }));
}
/* a follower's basic attack card's picture: its address once it is made; null until then (it is started here) and for one with no attack type or no element's world */
function _cbBasicArt(f) {
    let key = null; try { key = _cbBasicKey(f); } catch (e) { key = null; } if (!key || typeof document === "undefined" || !document.createElement) return null;
    const B = CARD_BATTLE_BASIC; if (Object.prototype.hasOwnProperty.call(B.made, key)) return B.made[key] || null;
    _cbBasicMake(key); return null;
}
/* (for a check: resolved when the follower's basic attack picture is made, or cannot be) */
function cardBattleArtReady(f) { let key = null; try { key = _cbBasicKey(f); } catch (e) { key = null; } return key && typeof document !== "undefined" && document.createElement ? _cbBasicMake(key) : Promise.resolve(null); }
// THE DEAL (docs/DEALT-CARDS.md; the owner, 2026-11-28/29: "certain types of cards for attacks that only show up by chance", "these cards should feel dealt"; asked: "3 cards per follower", "Keep both"
// (decks and recharge), "MOVE always, BLOCK dealt"; of a recharging card that would be dealt, "1 yes": it is passed over and another dealt in its place; "their ultimate meter fills up and then has a higher
// chance of being drawn"). Each follower has a DECK of its own cards (its basic attack, its second attacks, BLOCK); at the start of each of your rounds it is DEALT a hand of CARD_BATTLE.deal.hand (3)
// from it, and plays one of them or MOVE, which is always there; the hand goes to its discards as the next is dealt, and the discards are shuffled back in when the deck is spent. A second attack still
// recharging is not dealt. Its ULTIMATE is not in the deck: each deal it takes one of the three places by chance, the chance rising with its meter (none at an empty meter, certain at a full one,
// CARD_BATTLE.deal.ultPow the curve); dealt, it can be played whatever the meter, and playing it empties the meter. THE AGENT'S, PROVISIONAL: every number of CARD_BATTLE.deal (the copies, the curve).
CARD_BATTLE.dealt = true;
// THE CHANCE CARDS, THE FIRST FIVE (docs/DEALT-CARDS.md §4.2; the owner, 2026-11-29, of the lists and this first batch: "Those are all pretty cool"): cards of a follower's CLASS, one copy each in its
// deck, dealt like any other. An attack one is its basic attack with a twist, and goes off at once for every class (no charge); a guard one is a BLOCK with a twist.
//   HEAVY BLOW (Brawlers)       its basic hit x1.5, all physical; the enemy is pushed a hex away
//   GUARD BREAK (Brawlers)      its basic hit; a block does not halve it, and the enemy's block is broken
//   ELEMENTAL SURGE (Mages)     its basic hit x1.5, all elemental
//   PERFECT BLOCK (Technicians) a BLOCK whose first blow does nothing; half after that, as a block
//   COUNTER (Technicians)       a BLOCK; the first enemy to hit it takes its own basic hit back
// THE AGENT'S, PROVISIONAL: every number, who has which, and their words.
const CARD_CHANCE = {
    heavy_blow:    { name: "HEAVY BLOW", role: "brawler", attack: true, mult: 1.5, w: 0, push: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+50%}} damage, all physical. [[PUSH]] each enemy hit {{1 hex}}." },
    guard_break:   { name: "GUARD BREAK", role: "brawler", attack: true, mult: 1, breaks: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> full damage through a [[BLOCK]], and the block is broken." },
    elem_surge:    { name: "ELEMENTAL SURGE", role: "sniper", attack: true, mult: 1, sure: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> its usual status lands on every enemy hit, {{guaranteed}}." },   // (REWORKED 2026-12-19, the owner: "Sure status"; it was ×1.5, all elemental)
    perfect_block: { name: "PERFECT BLOCK", role: "camper", self: true, guard: true, perfect: true, tgt: "Its block", shape: "self", face: "<<This block:>> the first hit does {{no}} damage." },
    counter:       { name: "COUNTER", role: "camper", self: true, guard: true, counter: true, tgt: "Its block", shape: "self", face: "<<This block:>> it hits back at the first enemy to hit it." },
    // THE NEXT THREE (build 2026-11-17ev; the last of the first list the owner liked, docs/DEALT-CARDS.md §4.3). The agent's, provisional: every number, who has which, their words.
    //   QUICK STEP (Brawlers)  one action point more: a second order this round (the owner, 2026-12-06, docs/TACTIC-VETTING.md: "Add one action point is the new card"; it was: out of reach, it walked in and still hit)
    //   FOCUS (Mages)          no attack this turn; its next attack does twice the damage
    //   RALLY (Technicians)    its two nearest allies are healed 15% of their health (alone, itself)
    quick_step:    { name: "QUICK STEP", role: "brawler", self: true, ap: 1, tgt: "Itself", shape: "self", face: "Give it {{2}} orders this round, not 1." },   // (REWORKED 2026-12-19, the owner: "a second roster tile for that follower")
    focus:         { name: "FOCUS", role: "sniper", self: true, focus: 2, tgt: "Itself", shape: "self", face: "<<Next attack:>> {{double}} damage and it {{cannot miss}}." },   // (REWORKED 2026-12-19, the owner: "Can't miss, ×2")
    rally:         { name: "RALLY", role: "camper", self: true, rally: 0.15, allies: 2, clears: true, tgt: "Its 2 nearest allies", shape: "all", face: "Its {{2}} nearest allies heal {{15%}} health and lose every harmful status." },   // (REWORKED 2026-12-19, the owner: "Heal and clear statuses")
    // FOUR MORE (build 2026-11-17ey; the owner, 2026-11-29: "make more cards of every type"; from the second round he liked, docs/DEALT-CARDS.md §4.6). With four to a class, A DECK HOLDS ONLY SOME OF THEM:
    // CARD_BATTLE.deal.chance (2) of its class's, picked as the deck is made, so a chance card stays a chance (the agent's, provisional).
    //   TAG TEAM (Brawlers)     its basic hit; the next follower to attack this round does half as much again
    //   OVERCHARGE (Mages)      its basic hit, twice as hard, at once; your next draw is a card short (the shared hand; in the old deal, its own next hand)
    //   (REDRAW (Mages), its hand thrown away and dealt again: CUT, the owner, 2026-12-06, docs/TACTIC-VETTING.md; js/decks.js TACTIC_CUT pays back an old save's copies)
    //   COVER (Technicians)     until its next turn, the next hit on a follower on a hex beside it lands on it
    tag_team:      { name: "TAG TEAM", role: "brawler", attack: true, mult: 1, tag: 1.5, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> tags each enemy hit. <<This round:>> your next attack on one does {{+50%}}." },   // (REWORKED 2026-12-19, the owner: "Mark the enemy instead")
    overcharge:    { name: "OVERCHARGE", role: "sniper", attack: true, mult: 2, rest: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{double}} damage. <<But:>> it gets {{no}} order next round." },   // (REWORKED 2026-12-19, the owner: "×2, it can't act next round"; it was: your next draw 1 card short)
    cover:         { name: "COVER", role: "camper", self: true, cover: true, tgt: "An ally beside it", shape: "ring", face: "<<Until its next turn:>> take the next hit on an ally beside it." },   // (2026-12-19, the owner: "Same rule, shown clearly")
    // THE TACTIC CARDS OF STEP 5 (build 2026-11-17fw; docs/INSTINCT-BATTLES.md §2.1 rule 3, §2.4 rule 15, §2.6, §2.6b, §9 step 5; the owner, 2026-12-04: "Step 5"): cards of THE DECK only (`tc: 5`: the old deal,
    // _cbChanceIds, never holds one). Each has an ELEMENT of its own (`el`: its archetype's, §2.3a: BLIGHT is toxic, TIDE is water; ADRENALINE fire, DOUBLE TIME electric), a COST (`cost`; `own`: one card of the
    // cost must be its element) and a class or none (`role` null: any follower; `elOnly`: a follower of that element). The effects are the owner's table (§2.6b, "Perfect!"); THE NUMBERS (turns, percentages,
    // hexes, the costs) ARE PROVISIONAL, as the table says, until a playtest. A status in turns is CARD_BATTLE.turnSec seconds of its time a turn (§2.52): POISONED on an enemy is the toxic cards' weakness
    // (js/combat.js applyWeaken), SOAKED applySoak, SHREDDED defenseShredded (every hit on it +25%).
    //   CRUSHING TIDE (water, 1 water + 1)   crushing damage, half its basic hit, to every enemy; each has an even chance of a hex's knockback (§2.1 rule 3, the page's own card)
    //   SEEP (toxic, 1)                       its basic hit; the enemy POISONED 2 turns                 FESTER (toxic, 1)       its basic hit, +50% on an enemy with any harmful status
    //   LINGER (toxic, 1)                     every harmful status on one enemy lasts a turn longer     CONTAGION (toxic, 2)    every enemy beside a poisoned enemy is POISONED too
    //   CORRODE (toxic, 2)                    its basic hit; the enemy SHREDDED 2 turns                 VIRULENCE (toxic, 1 toxic + 2)   for 3 turns, every hit of the follower POISONS
    //   NOXIOUS CLOUD (toxic, 1 toxic + 1; a toxic follower's)   every enemy within 2 hexes of the follower POISONED 2 turns
    //   SPLASH (water, 1)                     its basic hit; every enemy beside the target SOAKED       (DRENCH: CUT, 2026-12-06)
    //   UNDERTOW (water, 1)                   one enemy within 3 hexes pulled 2 hexes toward it         WASH AWAY (water, 1)    every harmful status washed off it and the allies beside it
    //   RIPTIDE (water, 2; Brawlers)          its basic hit; the enemy pushed 2 hexes and SOAKED        (BACKWASH: CUT, 2026-12-06)
    //   TIDAL SURGE (water, 1 water + 2)      a line of 4 hexes from it: every enemy in it pushed 2 hexes and SOAKED
    //   ADRENALINE (fire, 1 fire + 2; Brawlers) and DOUBLE TIME (electric, 1 electric + 2; Mages): the follower acts twice this round (rule 15: a second action point; the two rare cards);
    //   DOUBLE TIME's second order costs no energy (`free2`; the owner, 2026-12-06, docs/TACTIC-VETTING.md: "Second order free")
    crushing_tide: { name: "CRUSHING TIDE", tc: 5, el: "water", role: null, cost: 3, own: true, all: true, tide: 0.25, knock: 0.5, soakBurn: 1, tgt: "Every enemy", shape: "all", face: "Every enemy: {{half}} a basic hit, {{50%}} to [[PUSH]]. Each [[SOAKED]] one: [[BURN]] {{1}} card of their deck." },
    // SEEP AND LINGER CHANGED, EXPIRATION DATE and BAD BATCH NEW (the owner, 2026-12-26: "build Toxic", docs/CARD-REDESIGN.md §6.2; DUMP and REFILL: js/cardburn.js). dump: cards off the top of the other side's deck
    // (LINGER: one a status, that many at most); expire: that share of damage for each card in the other side's discard pile, expireMax at most
    seep:          { name: "SEEP", tc: 5, el: "toxic", role: null, cost: 1, attack: true, mult: 1, status: "poison", turns: 2, dump: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> each enemy hit is [[POISONED]] {{2 turns}}. [[DUMP]] {{1}} card of their deck." },
    fester:        { name: "FESTER", tc: 5, el: "toxic", role: null, cost: 1, attack: true, mult: 1.5, cond: "status", tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+50%}} damage to an enemy with any harmful status." },
    linger:        { name: "LINGER", tc: 5, el: "toxic", role: null, cost: 1, target: true, linger: 1, dump: 3, tgt: "1 enemy", shape: "one", face: "Each harmful status on the enemy: {{1 turn}} longer, and [[DUMP]] {{1}} card, up to {{3}}." },
    expiration_date: { name: "EXPIRATION DATE", tc: 5, el: "toxic", role: null, cost: 2, attack: true, mult: 1, expire: 0.05, expireMax: 0.6, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+5%}} damage for each card in the enemy's discard pile, up to {{+60%}}." },
    bad_batch:     { name: "BAD BATCH", tc: 5, el: "toxic", role: null, cost: 3, self: true, now: true, dump: 3, tgt: "The enemy's deck", shape: "one", face: "[[DUMP]] {{3}}: the top {{3}} cards of the enemy's deck go to their discard pile." },
    contagion:     { name: "CONTAGION", tc: 5, el: "toxic", role: null, cost: 2, target: true, contagion: true, turns: 2, tgt: "1 poisoned enemy", shape: "area", face: "Every enemy beside the poisoned one is [[POISONED]] for {{2 turns}}." },
    corrode:       { name: "CORRODE", tc: 5, el: "toxic", role: null, cost: 2, attack: true, mult: 1, status: "shred", turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> each enemy hit is [[SHREDDED]] for {{2 turns}}." },
    virulence:     { name: "VIRULENCE", tc: 5, el: "toxic", role: null, cost: 2, own: true, self: true, virulent: 3, turns: 2, tgt: "Itself", shape: "self", face: "<<Next {{3 turns}}:>> each enemy it hits is [[POISONED]] for {{2 turns}}." },
    noxious_cloud: { name: "NOXIOUS CLOUD", tc: 5, el: "toxic", role: null, elOnly: "toxic", cost: 2, own: true, self: true, cloud: 2, turns: 2, tgt: "Enemies in 2 hexes", shape: "area", face: "Every enemy within {{2 hexes}} is [[POISONED]] for {{2 turns}}." },
    splash:        { name: "SPLASH", tc: 5, el: "water", role: null, cost: 1, attack: true, mult: 1, splash: 1, turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> every enemy beside the one hit is [[SOAKED]] for {{2 turns}}." },
    undertow:      { name: "UNDERTOW", tc: 5, el: "water", role: null, cost: 1, target: true, range: 3, pull: 2, tgt: "1 enemy in 3 hexes", shape: "one", face: "[[PULL]] the enemy {{2 hexes}} closer." },
    // WASH AWAY CHANGED, SPRING TIDE and HIGH WATER NEW, CRUSHING TIDE 3 and burning (the owner, 2026-12-26: "Build water.", docs/CARD-REDESIGN.md §6.3; RECYCLE: js/cardburn.js). recycle: cards of
    // your own discard pile back into your deck (WASH AWAY: one a status, that many at most); burns: BURNED once used; full: that share of damage for each card in your deck, fullMax at most;
    // soakBurn: the top cards of the other side's deck burned for each SOAKED enemy it hits
    wash_away:     { name: "WASH AWAY", tc: 5, el: "water", role: null, cost: 1, self: true, wash: true, recycle: 4, burns: true, tgt: "It + allies beside it", shape: "ring", foot: "<b>BURNED</b> once used", face: "It and allies beside it lose all harmful statuses. [[RECYCLE]] {{1}} card for each, up to {{4}}." },
    spring_tide:   { name: "SPRING TIDE", tc: 5, el: "water", role: null, cost: 2, self: true, now: true, recycle: 6, burns: true, tgt: "Your discard pile", shape: "one", foot: "<b>BURNED</b> once used", face: "[[RECYCLE]] {{6}}: {{6}} random cards of your discard pile go back into your deck." },
    high_water:    { name: "HIGH WATER", tc: 5, el: "water", role: null, cost: 2, attack: true, mult: 1, full: 0.03, fullMax: 0.6, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+3%}} damage for each card in your deck, up to {{+60%}}." },
    riptide:       { name: "RIPTIDE", tc: 5, el: "water", role: "brawler", cost: 2, attack: true, mult: 1, push: 2, status: "soak", turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> [[PUSH]] each enemy hit {{2 hexes}}. Each is [[SOAKED]] for {{2 turns}}." },
    // BLOCK IN TIERS (the owner, 2026-12-05: "free if it just blocks some damage, and then in energy if it blocks all damage, and then [...] extra effects like placing status on the enemy would be
    // a double energy"; asked: "The first hit only", "The blocker's element", "All damage plus the effect", "Yes, blocking is its action"): BLOCK free (half), PERFECT BLOCK 1 energy (the first blow
    // nothing), ELEMENTAL BLOCK 2 energy (the first blow nothing, and the one who struck it takes the blocker's own status). Each is its follower's action. The name is the agent's, provisional.
    elem_block:    { name: "ELEMENTAL BLOCK", tc: 5, el: "core", role: null, cost: 2, self: true, guard: true, perfect: true, brand: true, tgt: "Its block", shape: "self", face: "<<This block:>> the first hit does {{no}} damage. Its usual status hits the attacker." },
    tidal_surge:   { name: "TIDAL SURGE", tc: 5, el: "water", role: null, cost: 2, own: true, target: true, line: 4, push: 2, status: "soak", turns: 2, tgt: "Line of 4 hexes", shape: "line", face: "[[PUSH]] every enemy in the line {{2 hexes}}. Each is [[SOAKED]] for {{2 turns}}." },
    double_time:   { name: "DOUBLE TIME", tc: 5, el: "electric", role: "sniper", cost: 3, own: true, self: true, twice: true, free2: true, tgt: "Itself", shape: "self", face: "Give it {{2}} orders this round, not 1. The 2nd costs {{no}} energy." },
    // THE NEXT SET, THE OTHER ELEMENTS (the owner, 2026-12-06, docs/TACTIC-SET-2-DRAFT.md: vetted card by card, 29 kept and DISCHARGE added; "The existing packs"): six to an element in its archetype
    // (INSTINCT-BATTLES.md §2.3a, §9.19): fire VANGUARD, electric CHANNELER, ice HUNTER, flux TRICKSTER, core BULWARK, BLOSSOM WARDEN. The words are the draft's; THE NUMBERS ARE PROVISIONAL, as the
    // draft says. Flags read by _cbTcPlace (placed), cardBattleMod / cardBattleModHit (an attack card's twist on its basic hit) and their helpers below; `now`: a card of its own effect that did its
    // work as it was placed (not taken back). `cond`: the hit's twist only on such an enemy (_CB_COND; the card spent either way, as FESTER). The agent's readings: docs/TACTIC-SET-2-DRAFT.md, AS BUILT.
    charge:        { name: "CHARGE", tc: 5, el: "fire", role: null, cost: 1, attack: true, mult: 1.5, cond: "moved", tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+50%}} damage if it moved this round or last round." },
    breakthrough:  { name: "BREAKTHROUGH", tc: 5, el: "fire", role: null, cost: 2, attack: true, mult: 1, push: 1, through: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> [[PUSH]] the enemy {{1 hex}}. It steps into the hex they left." },
    inferno_lash:  { name: "INFERNO LASH", tc: 5, el: "fire", role: null, cost: 2, attack: true, mult: 1, w: 1, elem: "fire", status: "burn", turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> all fire damage. Each enemy hit is [[BURNING]] for {{2 turns}}." },
    // FLASHPOINT CHANGED, FEED THE FIRE and NOTHING LEFT TO LOSE NEW, ADRENALINE CUT (the owner, 2026-12-26: "build Fire", docs/CARD-REDESIGN.md §6.1; BURN and the three ways to play a Fire card: js/cardburn.js).
    // deckBurn: the top card of the other side's deck burned for each enemy on fire; feed: a card of your hand burned, its share of damage added, and with a Fire card; pyre: that share for each card burned this battle
    flashpoint:    { name: "FLASHPOINT", tc: 5, el: "fire", role: null, cost: 3, own: true, attack: true, mult: 1, cond: "burned", flash: 1, deckBurn: 1, status: "shred", turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<On a [[BURNING]] enemy:>> [[SHREDDED]] {{2 turns}}, fire spreads. Each burns {{1}} deck card." },
    feed_the_fire: { name: "FEED THE FIRE", tc: 5, el: "fire", role: null, cost: 2, attack: true, mult: 1, feed: [0.6, 1], tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> burn a card in your hand for {{+60%}} damage, {{+100%}} if it was a FIRE card." },
    nothing_left_to_lose: { name: "NOTHING LEFT TO LOSE", tc: 5, el: "fire", role: null, cost: 2, attack: true, mult: 1, pyre: 0.1, pyreMax: 0.6, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+10%}} damage for each card you have burned this battle, up to {{+60%}}." },
    // KINDLE, ATTUNE, JOLT and CAPACITOR CHANGED, LIVE FEED and CHAIN REACTION NEW, AFFINITY CUT (the owner, 2026-12-26: "build Electric", docs/CARD-REDESIGN.md §6.4; DRAW and MULTIPACK: js/cardburn.js).
    // cards: drawn as it is played; hitDraw: drawn once as its attack lands; feedDraw: one drawn for each enemy it hits, that many at most; chain: that share of damage for each other tactic card its side
    // played this round; fieldBurn: the top cards of the other side's deck burned for each enemy caught
    kindle:        { name: "KINDLE", tc: 5, el: "electric", role: null, cost: 0, self: true, now: true, kindle: true, cards: 1, bleedHp: 0.1, tgt: "Itself", shape: "self", face: "Gain {{1}} energy of its element. [[DRAW]] {{1}} card. <<But:>> it loses {{10%}} of its health." },
    attune:        { name: "ATTUNE", tc: 5, el: "electric", role: null, cost: 1, attack: true, mult: 1, w: 0.75, attune: true, hitDraw: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> mostly {{its own element}}, harder to [[BLOCK]]. [[DRAW]] {{1}} card if it hits." },
    static_field:  { name: "JOLT",   /* (was STATIC FIELD: the name is electric's RESONANCE card's, the owner, 2026-12-06, "Resonance keeps it", "JOLT"; the id kept for saves and the market) */ tc: 5, el: "electric", role: null, cost: 3, own: true, self: true, now: true, field: 2, status: "glitch", turns: 1, fieldBurn: 1, tgt: "Enemies in 2 hexes", shape: "area", face: "Every enemy within {{2 hexes}} is [[GLITCHED]] {{1 turn}}. [[BURN]] {{1}} card of their deck for each." },
    capacitor:     { name: "CAPACITOR", tc: 5, el: "electric", role: null, cost: 1, self: true, now: true, cards: 3, cap: 1, tgt: "Itself", shape: "self", face: "[[DRAW]] {{3}} cards. <<Next Secondary this battle:>> costs {{1}} less." },   /* (2 energy into the bank from 2026-12-20, 2 energy cards drawn before) */
    live_feed:     { name: "LIVE FEED", tc: 5, el: "electric", role: null, cost: 1, attack: true, mult: 1, feedDraw: 3, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> [[DRAW]] {{1}} card for each enemy it hits, up to {{3}}." },
    chain_reaction: { name: "CHAIN REACTION", tc: 5, el: "electric", role: null, cost: 2, attack: true, mult: 1, chain: 0.2, chainMax: 0.8, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+20%}} damage for each other tactic card you play this round, up to {{+80%}}." },
    discharge:     { name: "DISCHARGE", tc: 5, el: "electric", role: null, cost: 1, attack: true, mult: 1, discharge: 0.5, spend: 0.5, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> each energy on it adds {{half}} the hit, in that energy's element.", foot: "Then spends <b>half</b> its energy" },
    // MARK and FINISH CHANGED, COLD CASE and DEEP FREEZE NEW, BACKLASH may be OVERLOADED (the owner, 2026-12-26: "build Ice", docs/CARD-REDESIGN.md §6.5; ON ICE and REFUND: js/cardburn.js). ice: a card of the
    // hand may go ON ICE once it is played; iced, icedMax: the damage for each round one has been there; fellBurn: cards of the other side's deck burned for an enemy it knocks out
    mark:          { name: "MARK", tc: 5, el: "ice", role: null, cost: 1, target: true, reach: true, status: "shred", turns: 2, ice: true, tgt: "1 enemy in reach", shape: "one", face: "The enemy is [[SHREDDED]] for {{2 turns}}. Then you may put a card [[ON ICE]]." },
    // BACKLASH (the owner, 2026-12-11, docs/CARD-SET-3-VETTING.md: the Notion set's AVALANCHE "Keep as is", named BACKLASH, "I like them all"; "Go for it"): ice, any follower's (no card exclusive), cost 1,
    // a MODIFY card: that attack x2 if the follower was hit this round or the last (cond "hit", _cbStruck; "or the last" as CHARGE reads "moved": THE PLAYTEST, the agent's, provisional)
    backlash:      { name: "BACKLASH", tc: 5, el: "ice", role: null, cost: 1, attack: true, mult: 2, cond: "hit", tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{double}} damage if an enemy hit it this round or last round." },
    finish:        { name: "FINISH", tc: 5, el: "ice", role: null, cost: 2, attack: true, mult: 2, cond: "low", fellBurn: 3, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{double}} damage under {{a third}} health. A knockout: [[BURN]] {{3}} cards of their deck." },
    pierce:        { name: "PIERCE", tc: 5, el: "ice", role: null, cost: 1, attack: true, mult: 1, pierce: true, status: "slow", turns: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> full damage through a [[BLOCK]]. Each enemy hit is [[SLOWED]] for {{1 turn}}." },
    stalk:         { name: "STALK", tc: 5, el: "ice", role: null, cost: 1, target: true, stalk: 2, bonus: 1.25, tgt: "1 enemy", shape: "walk", face: "Move up to {{2 hexes}} closer. <<By next round:>> its basic hit on that enemy does {{+25%}}." },
    cold_case:     { name: "COLD CASE", tc: 5, el: "ice", role: null, cost: 0, attack: true, mult: 1, ice: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> as you play it, put a card of your hand [[ON ICE]]. It comes back later for {{1}} less." },
    // COLD STORAGE (the owner, 2026-12-27, with A FRESH HAND EVERY ROUND: "you should make a card that says freeze another card"; asked what it does: "Free play: ice one of your cards"): you play
    // it yourself, as a TEAM card is played: no follower's turn, no attack. One other card of your hand goes ON ICE, out of the hand, so the round's refresh leaves it; back later for 1 less, one card
    // on ice at a time, as COLD CASE's. ITS NAME, ITS COST (free) AND ITS WORDS: THE AGENT'S, PROVISIONAL.
    cold_storage:  { name: "COLD STORAGE", tc: 5, el: "ice", team: true, role: null, cost: 0, direct: true, teamIce: true, tgt: "A card of your hand", shape: "all", face: "Freeze another card of your hand: put it [[ON ICE]]. It stays through the refresh and comes back for {{1}} less." },
    // FOUR MORE ICE CARDS THAT USE THE FREEZE (the owner, 2026-12-27: "Make more Ice cards that use the freeze"; of the agent's eight drafts: "PERMAFROST, SNOWBALL" and "FLASH FREEZE, LONG WINTER";
    // docs/CARD-REDESIGN.md 6.5). Their names, costs and numbers: THE AGENT'S, PROVISIONAL.
    permafrost:    { name: "PERMAFROST", tc: 5, el: "ice", role: null, cost: 1, self: true, guard: true, perfect: true, iceNeed: true, tgt: "Its block", shape: "self", face: "<<This block:>> with a card of yours [[ON ICE]], the first hit does {{no}} damage." },
    snowball:      { name: "SNOWBALL", tc: 5, el: "ice", role: null, cost: 0, attack: true, mult: 1, snow: 0.15, snowMax: 0.6, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+15%}} damage for each card you have put [[ON ICE]] this battle, up to {{+60%}}." },
    flash_freeze:  { name: "FLASH FREEZE", tc: 5, el: "ice", team: true, role: null, cost: 0, direct: true, teamIce: true, iceDraw: 1, tgt: "A card of your hand", shape: "all", face: "Put a card of your hand [[ON ICE]], then draw {{1}} card in its place." },
    long_winter:   { name: "LONG WINTER", tc: 5, el: "ice", team: true, role: null, cost: 1, direct: true, teamWinter: 3, tgt: "Your cards on ice", shape: "all", face: "<<This battle:>> a card back from the ice costs {{1}} less for each round it waited, up to {{3}}." },
    deep_freeze:   { name: "DEEP FREEZE", tc: 5, el: "ice", role: null, cost: 2, attack: true, mult: 1, iced: 0.25, icedMax: 0.75, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+25%}} damage for each round your card has been [[ON ICE]], up to {{+75%}}." },
    shatter_tc:    { name: "SHATTER", tc: 5, el: "ice", role: null, cost: 3, own: true, attack: true, mult: 2, cond: "slowed", shatter: true, status: "shred", turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<On a [[SLOWED]] enemy:>> {{double}} damage, [[SHREDDED]] for {{2 turns}}. <<But:>> the slow ends." },
    swap:          { name: "SWAP", tc: 5, el: "flux", role: null, cost: 1, self: true, now: true, swap: 3, tgt: "Ally in 3 hexes", shape: "one", trade: true, burns: true, foot: "<b>BURNED</b> once used", face: "Trade places with its nearest ally within {{3 hexes}}. Then [[TRADE]] a card." },
    smoke_step:    { name: "SMOKE STEP", tc: 5, el: "flux", role: null, cost: 1, self: true, now: true, smoke: 2, tgt: "Itself", shape: "walk", face: "Move {{2 hexes}} away. <<Until its next turn:>> only enemies beside it can target it." },
    bait:          { name: "BAIT", tc: 5, el: "flux", role: null, cost: 1, target: true, range: 3, bait: true, tgt: "1 enemy in 3 hexes", shape: "one", face: "<<The enemy's next turn:>> it must go for this follower." },
    void_pull:     { name: "VOID PULL", tc: 5, el: "flux", role: null, cost: 2, target: true, range: 4, pull: 2, status: "blind", turns: 1, tgt: "1 enemy in 4 hexes", shape: "one", face: "[[PULL]] the enemy {{2 hexes}} closer. [[BLINDED]] for {{1 turn}}." },
    phase_swap_tc: { name: "PHASE SWAP", tc: 5, el: "flux", role: null, cost: 3, own: true, target: true, range: 4, phase: true, status: "shred", turns: 1, deckBurn: 2, tgt: "2 enemies in 4 hexes", shape: "one", face: "It and the enemy nearest it trade places, [[SHREDDED]] {{1 turn}}. [[BURN]] {{2}} cards of their deck." },
    lost_and_found: { name: "LOST AND FOUND", tc: 5, el: "flux", role: null, cost: 0, attack: true, mult: 1, trade: true, burns: true, tgt: "One of its attacks", shape: "attack", foot: "<b>BURNED</b> once used", face: "<<This attack:>> as you play it, [[TRADE]] a card of your hand for one of your discard pile." },   // (FLUX's two, the owner, 2026-12-27: "Build"; docs/CARD-REDESIGN.md §6.7, js/cardburn.js)
    deja_vu:       { name: "DEJA VU", tc: 5, el: "flux", role: null, cost: 2, attack: true, mult: 1.25, here: { mult: 2 }, hereFace: "<<This attack:>> {{+100%}} damage. You have been here before.", tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+25%}} damage. Played from your discard pile: {{+100%}} instead." },
    shield_wall:   { name: "SHIELD WALL", tc: 5, el: "core", role: null, cost: 2, self: true, now: true, wall: 0.5, tgt: "It + allies beside it", shape: "ring", face: "<<Until their next turn:>> it and every ally beside it take {{half}} damage." },
    intercept:     { name: "INTERCEPT", tc: 5, el: "core", role: null, cost: 1, self: true, intercept: 2, tgt: "Allies in 2 hexes", shape: "ring", face: "<<Until its next turn:>> take the first hit on an ally within {{2 hexes}}." },
    quake:         { name: "QUAKE", tc: 5, el: "core", role: null, cost: 2, self: true, now: true, quake: 2, tide: 0.25, tgt: "Enemies in 2 hexes", shape: "area", face: "Hit every enemy in {{2 hexes}}: {{half}} its basic hit, Crushing. [[PUSH]] each {{1 hex}}." },
    pushback:      { name: "PUSHBACK", tc: 5, el: "core", role: null, cost: 1, self: true, guard: true, pushback: 2, tgt: "Its block", shape: "self", face: "<<This block:>> [[PUSH]] the first enemy to hit it {{2 hexes}} away." },
    nest_egg:      { name: "NEST EGG", tc: 5, el: "core", role: null, cost: 2, attack: true, mult: 1, egg: 0.25, eggMax: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+25%}} damage for each energy [[SAVED]] this battle, up to {{+100%}}." },
    brace:         { name: "BRACE", tc: 5, el: "core", role: null, cost: 0, self: true, guard: true, brace: true, tgt: "Its block", shape: "self", face: "<<This block:>> lasts until the end of next round." },
    // THE STARTER CARDS (the owner, 2026-12-26: "the beginning decks have [weak] cards that the tutorial can use to teach you everything and you keep those cards you have to upgrade to upgrade your
    // decks"; of the agent's drafts: "Three plain cards"; docs/FACILITY-CIRCUIT.md 0.T): weak, free for every class, DOUBLE EIGHT's (js/cardmakers.js), given by the Crystal before the tutorial's second
    // battle (js/decks.js starterPackGive) and kept; never in a pack or the card shop (`starter`, js/cards.js). Their names and numbers the agent's drafts, approved as offered
    // (JAB: the owner, 2026-12-26, of the first draft, a MODIFY card for +10% damage: "How about jab is a double action that allows you to attack twice at 50% power"; asked which way: "Two
    // orders this round": an ACT TWICE card, its follower's attacks at half damage for the round, cardBattleJab)
    jab:           { name: "JAB", tc: 5, role: null, cost: 0, starter: true, self: true, ap: 1, half: 0.5, tgt: "Itself", shape: "self", face: "<<This round:>> {{2}} orders, not 1. Its attacks do {{half}} damage." },
    hunker:        { name: "HUNKER", tc: 5, role: null, cost: 0, starter: true, self: true, guard: true, soften: 0.75, tgt: "Its block", shape: "self", face: "<<This block:>> the first hit does {{25%}} less damage." },
    steady:        { name: "STEADY", tc: 5, role: null, cost: 0, starter: true, self: true, steady: true, tgt: "Itself", shape: "self", face: "<<Next attack:>> it {{cannot miss}}." },
    // MORE BUDGET CARDS (DOUBLE EIGHT's; the owner, 2026-12-26: "Push, make more budget options", all eight of the agent's drafts; docs/CARD-MAKERS.md 2b; js/cardbudget.js): each free for any
    // class, in DOUBLE EIGHT's cheap pack at the card shop (`budget`, js/cards.js) and nowhere else. Their names and numbers the agent's drafts, approved as offered
    poke:          { name: "POKE", tc: 5, role: null, cost: 0, budget: true, attack: true, mult: 1.1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+10%}} damage." },
    shove:         { name: "SHOVE", tc: 5, role: null, cost: 0, budget: true, attack: true, mult: 0.75, push: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> [[PUSH]] each enemy hit {{1 hex}}. It does {{25%}} less damage." },
    lucky_swing:   { name: "LUCKY SWING", tc: 5, role: null, cost: 0, budget: true, attack: true, luck: [1.3, 0.9], tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> a coin flip: {{+30%}} damage, or {{10%}} less." },
    bulk_buy:      { name: "BULK BUY", tc: 5, role: null, cost: 0, budget: true, attack: true, bulk: 0.05, bulkMax: 0.25, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+5%}} damage per DOUBLE EIGHT card played this battle, up to {{+25%}}." },
    snack:         { name: "SNACK", tc: 5, quick: true, role: null, cost: 0, budget: true, self: true, now: true, snack: 0.1, tgt: "Itself", shape: "self", face: "It heals {{10%}} of its health." },
    huddle:        { name: "HUDDLE", tc: 5, team: true, role: null, cost: 0, budget: true, teamSoft: 0.75, tgt: "Every follower", shape: "all", face: "<<Until your next round:>> the next hit on each follower does {{25%}} less damage." },
    spare_change:  { name: "SPARE CHANGE", tc: 5, role: null, cost: 0, budget: true, self: true, now: true, spare: 1, tgt: "Itself", shape: "self", face: "Put {{1}} NEUTRAL energy on it. <<But:>> it uses its turn." },
    rain_check:    { name: "RAIN CHECK", tc: 5, quick: true, role: null, cost: 0, budget: true, self: true, now: true, rain: 1, tgt: "Itself", shape: "self", face: "Draw {{1}} card." },
    bastion:       { name: "BASTION", tc: 5, el: "core", role: null, cost: 3, own: true, self: true, guard: true, bastion: 2, tgt: "Its block", shape: "self", face: "<<This block:>> {{2}} hits do {{no}} damage. Attackers: [[SHREDDED]], [[BURN]] {{1}} card." },
    mend:          { name: "MEND", tc: 5, quick: true, el: "blossom", role: null, cost: 1, self: true, now: true, mend: 0.15, near: 3, tgt: "Most hurt ally", shape: "one", face: "Your most hurt follower within {{3 hexes}} heals {{15%}} health." },
    cleanse:       { name: "CLEANSE", tc: 5, quick: true, el: "blossom", role: null, cost: 1, self: true, now: true, cleanse: true, near: 3, tgt: "1 ally in 3 hexes", shape: "one", face: "Your follower within {{3 hexes}} with the most harmful statuses loses them all." },
    restore:       { name: "RESTORE", tc: 5, el: "blossom", role: null, cost: 2, self: true, now: true, restore: 0.05, tgt: "Every ally", shape: "all", face: "Your whole squad heals {{5%}} health. Each gains {{1}} energy of its element." },
    // BLOSSOM's two new cards (the owner, 2026-12-27: "build Blossom", of the agent's draft, docs/CARD-REDESIGN.md §6.8; js/cardburn.js "A RECYCLE YOU PICK, AND PERENNIAL"). The numbers THE AGENT'S, PROVISIONAL
    second_spring: { name: "SECOND SPRING", tc: 5, el: "blossom", role: null, cost: 1, self: true, pick: 3, burns: true, tgt: "Your discard pile", shape: "one", foot: "<b>BURNED</b> once used", face: "[[RECYCLE]] {{3}}: {{3}} cards of your discard pile that <<you pick>> go back into your deck." },
    perennial:     { name: "PERENNIAL", tc: 5, el: "blossom", role: null, cost: 2, self: true, now: true, spring: 0.03, springMax: 0.3, tgt: "Every ally", shape: "all", face: "Your whole squad heals {{3%}} for each card that went back into your deck this battle, up to {{30%}}." },
    stand_firm:    { name: "STAND FIRM", tc: 5, el: "blossom", role: null, cost: 2, self: true, now: true, firm: true, tgt: "Most hurt ally", shape: "one", face: "<<Until its next turn:>> your most hurt follower cannot drop below {{1}} health." },
    bloom_burst:   { name: "BLOOM BURST", tc: 5, el: "blossom", role: null, cost: 2, attack: true, mult: 1, bloom: 0.1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> every ally beside each enemy hit heals {{10%}} health." },
    // THE DEC 9-10 SET, THE REST OF ITS FIRST PART (the owner, 2026-12-11, docs/CARD-SET-3-VETTING.md §8: "Interview me", every amount his; "Record, then build some"). Any follower's (no card
    // exclusive); rarity by cost, in Pack 1 and Series 2 as BACKLASH. RAW POWER and HONED EDGE have no element (the page homed them in rock and metal, which the game has not: OPEN). THE AGENT'S,
    // PROVISIONAL: the words; AMPED's +25% on the attack it is put on too; AFFINITY only on an attack that takes the energy's bonus; HANDOFF's ally the one beside the enemy nearest the card's
    // follower; DEAD MAN'S SWITCH's 3 Instinct paid as 3 of the squad's levels (a trick card since 2026-12-20).
    raw_power:     { name: "RAW POWER", tc: 5, el: null, role: null, cost: 1, attack: true, mult: 1.5, raw: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+50%}} damage. <<But:>> it causes {{no}} status." },
    temper:        { name: "TEMPER", tc: 5, dice: true, el: null, role: null, cost: 1, self: true, notTurn: true, mark: true, now: true, temper: true, tgt: "Itself", shape: "self", face: "The dice face it is showing: {{+0.25}} until it rolls again." },
    honed_edge:    { name: "HONED EDGE", tc: 5, el: null, role: null, cost: 1, attack: true, mult: 1.5, cond: "slash", tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+50%}} damage if the attack is Slashing." },
    amped:         { name: "AMPED", tc: 5, el: "electric", role: null, cost: 1, attack: true, mult: 1.25, amp: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+25%}} damage. So do its next {{2}} basic hits." },
    handoff:       { name: "HANDOFF", tc: 5, el: "blossom", role: null, cost: 1, attack: true, mult: 1, handoff: true, handBurn: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> an ally beside the enemy adds a free basic hit, then [[BURN]] {{1}} card of their deck." },
    on_a_roll:     { name: "ON A ROLL", tc: 5, el: "fire", role: null, cost: 1, self: true, roll: 0.25, tgt: "Itself", shape: "self", face: "<<All battle:>> each knockout it makes gives its attacks {{+25%}} damage." },
    // (DEAD MAN'S SWITCH was here: a TRICK CARD since 2026-12-20, the cube's, any class's: js/cubeoptions.js; the owner: "Becomes trick only". Its arming and its fall stay below: _cbDmsArmed)
    // REFRESH (the owner, 2026-12-13: "a card that will refresh the [...] nearby followers secondary attack. If it's on cooldown. This would be for mages only"; asked: "Beside it", "Uses its turn",
    // "1 energy", "Packs"): a Mage's ACTION card; every ally beside it whose Secondary is cooling down (its RECHARGE: a Brawler's or a Technician's, §2.55) has it ready at once. Refused, nothing paid,
    // when no ally beside it is cooling down. THE AGENT'S, PROVISIONAL: the name, the words, its element (electric, the Mages' archetype), not the Mage itself (its own Secondary has no cooldown)
    refresh:       { name: "REFRESH", tc: 5, el: "electric", role: "sniper", cost: 1, self: true, refresh: true, tgt: "Allies beside it", shape: "ring", face: "Every ally beside it can use its Secondary again {{now}}." },
    // TEAM CARDS (the owner, 2026-12-07, docs/TEAM-CARDS.md: "a team card [...] would affect the entire team"; the two approved as drafted, "Keep as drafted"): played by the cube, never a follower
    // (cardBattleTeam), from the hand, paid by any energy cards in the hand, as many a round as it pays for; once, right away, on every follower of yours standing. No element, no class
    hold_the_line: { name: "HOLD THE LINE", team: true, role: null, cost: 3, teamShield: true, tgt: "Every follower", shape: "all", face: "<<Until your next round:>> the next hit on each follower does {{no}} damage." },
    power_share:   { name: "POWER SHARE", team: true, role: null, cost: 2, teamEnergy: 1, tgt: "Every follower", shape: "all", face: "Every follower gains {{1}} energy of its element." },
    // THE DEC 9-10 SET's TEAM CARDS (the owner, 2026-12-11, docs/CARD-SET-3-VETTING.md §8). OVERCLOCK (TAILWIND: "requires electric"; "Yes, 1 electric"): +1 speed read as 1 hex more to each one's
    // walk (the agent's, provisional), this round and the next. BLAST SHIELD (WIDE GUARD): a spread hit read as an enemy's Secondary or an earthquake blow (the agent's). FOR THE FALLEN (SUPREME
    // OVERLORD, "+25% per fallen"): the fallen counted as it is played
    overclock:     { name: "OVERCLOCK", team: true, role: null, cost: 1, teamEl: "electric", teamFast: 1, turns: 2, tgt: "Every follower", shape: "all", face: "<<For {{2 turns}}:>> every follower can walk {{1 hex}} farther.", foot: "<b>1 electric</b> from your hand" },
    blast_shield:  { name: "BLAST SHIELD", team: true, role: null, cost: 1, teamBlast: true, tgt: "Every follower", shape: "all", face: "<<This round:>> enemy spread attacks do {{no}} damage to your followers." },
    for_the_fallen: { name: "FOR THE FALLEN", team: true, role: null, cost: 1, teamFallen: 0.25, tgt: "Every follower", shape: "all", face: "<<This round:>> your attacks do {{+25%}} for each follower you have lost." },
    // THE PROS/CONS SET (the owner, 2026-12-22: vetted card by card, 19 kept and 5 cut, then "Just write them"; docs/PROS-CONS-CARDS.md): every card pays a visible price for its
    // upside. Player pools only: none is in a robot deck (js/circuitcards.js CIRCUIT_DECKS), though the both-sides RESONANCE, roll and damage hooks read robot forms too.
    // `mark`: a marker on the follower or its attack order, not its turn (LATE BLOOM, HAIR TRIGGER, FIELD RIG, SIGHTLINE; js/decks.js tacticType reads it as MODIFY).
    // `onOnly`: the attacks a MODIFY card may go on (refused elsewhere in _cbTcPlace). `classCard`: FIELD RIG and SIGHTLINE are class cards without joining TACTIC_START
    // (starter stock unchanged; js/decks.js tacticClassCard). THE AGENT'S, PROVISIONAL: the words' exact form, the icons borrowed (js/cardicons.js).
    // ENERGY AT A PRICE (the owner, 2026-12-29: "Make cards that provide energy but take your next turn, or cut your attack/hp stacker too"; js/loadedenergy.js, docs/CARD-REDESIGN.md §6.17; the names and numbers the agent's, PROVISIONAL)
    snooze_button: { name: "SNOOZE BUTTON", tc: 5, role: null, cost: 0, self: true, load: 2, snooze: 1, bleedHp: 0.15, tgt: "Itself", shape: "self", face: "It waits. <<Next round:>> {{2}} energy for {{15%}} of its health, and it can act. <<Then:>> it waits again." },
    brownout:      { name: "BROWNOUT", tc: 5, quick: true, role: null, cost: 0, self: true, now: true, load: 2, dim: 0.5, tgt: "Itself", shape: "self", face: "Gain {{2}} energy of its element. <<But:>> its attacks do {{50%}} less damage this round and next." },
    plasma_drive:  { name: "PLASMA DRIVE", tc: 5, quick: true, role: null, cost: 0, self: true, now: true, load: 2, bleedHp: 0.25, tgt: "Itself", shape: "self", face: "Gain {{2}} energy of its element. <<But:>> it loses {{25%}} of its health." },
    running_tab:   { name: "RUNNING TAB", tc: 5, quick: true, role: null, cost: 0, self: true, now: true, load: 1, tab: 1, tabMax: 4, bleedHp: 0.05, tgt: "Itself", shape: "self", face: "Gain {{1}} energy, {{+1}} per RUNNING TAB played before, up to {{4}}. <<But:>> {{5%}} of its health for each." },
    overdraft:     { name: "OVERDRAFT",   /* (banned from 2026-12-29 to 2027-01-02: the owner, "Less energy, unban it"; docs/CARD-MARKET.md §2f) */ team: true, role: null, cost: 0, teamOverdraft: 1, tgt: "Your hand", shape: "all", face: "Gain {{1}} energy, even with a full hand. <<But:>> your next {{2}} draws are {{1}} card less.", foot: "Played by you · <b>DEBT</b>" },
    pace_trade:    { name: "PACE TRADE", team: true, role: null, cost: 1, teamPace: true, tgt: "Two of yours", shape: "all", face: "<<This round:>> {{2}} followers swap places in the order. The later can still [[BLOCK]].", foot: "Let go on one, then the other" },
    shoulder_to_shoulder: { name: "SHOULDER TO SHOULDER", team: true, role: null, cost: 2, teamEl: "core", teamShoulder: 0.25, tgt: "Every follower", shape: "all", face: "<<This round:>> yours beside an ally do {{+25%}}. <<But:>> spread hits on yours do {{+25%}}.", foot: "<b>1 core</b> from your hand" },
    dead_reckoning:{ name: "DEAD RECKONING", tc: 5, el: null, role: null, cost: 1, attack: true, mult: 1, deadReck: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> cannot be dodged by moving. <<But:>> ACCURACY is {{85%}} at most." },
    short_fuse:    { name: "SHORT FUSE", tc: 5, el: "electric", role: null, cost: 0, attack: true, mult: 1, shortFuse: true, onOnly: ["move"], tgt: "Its Secondary", shape: "attack", face: "<<This Secondary:>> costs {{1}} less. <<But:>> recharge {{+1}} round, or its next costs {{+1}}." },
    open_stance:   { name: "OPEN STANCE", tc: 5, el: "core", role: null, cost: 1, self: true, guard: true, openStance: true, tgt: "Its block", shape: "self", face: "<<This block:>> each hit on it: {{+2}} own energy, {{+1}} Instinct. <<But:>> it halves nothing." },
    planted_feet:  { name: "PLANTED FEET", tc: 5, el: "ground", role: null, cost: 1, attack: true, mult: 1, planted: 1, onOnly: ["basic", "move"], tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> range {{+1 hex}}. <<But:>> its next MOVE is {{0}} hexes." },
    // GROUND'S CARDS (the owner, 2026-12-27: "build Ground", of the agent's draft; docs/CARD-REDESIGN.md §6.9; DIG: js/cardburn.js). dig, digHit: energy dug, as it is played or as the attack lands on a SLOWED
    // enemy; gold: more for each energy DUG; cave: every SLOWED enemy so near takes `tide` of its power (0.5: its basic hit) as Earthquake damage, caveBurn their deck's cards; stride: hexes more on its next MOVE
    pay_dirt:      { name: "PAY DIRT", tc: 5, el: "ground", role: null, cost: 1, self: true, now: true, dig: 3, burns: true, tgt: "Both discard piles", shape: "all", foot: "<b>BURNED</b> once used", face: "[[DIG]] {{3}}: the last {{3}} energy spent, yours or theirs, come to your hand, ready to use." },
    dirty_work:    { name: "DIRTY WORK", tc: 5, el: "ground", role: null, cost: 1, attack: true, mult: 1, cond: "slowed", digHit: 2, burns: true, tgt: "One of its attacks", shape: "attack", foot: "<b>BURNED</b> once used", face: "<<On a [[SLOWED]] enemy:>> [[DIG]] {{2}}: the last {{2}} energy spent, yours or theirs, are in your next hand." },
    gold_rush:     { name: "GOLD RUSH", tc: 5, el: "ground", role: null, cost: 2, attack: true, mult: 1, gold: 0.15, goldMax: 0.9, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+15%}} damage for each energy you have [[DUG]] this battle, up to {{+90%}}." },
    cave_in:       { name: "CAVE-IN", tc: 5, el: "ground", role: null, cost: 3, self: true, now: true, cave: 3, tide: 0.5, caveBurn: 1, tgt: "SLOWED, in 3 hexes", shape: "area", foot: "<b>Earthquake</b> · no BLOCK stops it", face: "Each [[SLOWED]] enemy within {{3 hexes}} takes its basic hit. [[BURN]] {{1}} of their cards for each." },
    upheaval:      { name: "UPHEAVAL", tc: 5, el: "ground", role: null, cost: 2, attack: true, mult: 1, w: 1, elem: "ground", status: "poison", turns: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> all ground damage. Each enemy hit is [[POISONED]] for {{2 turns}}." },
    tremor_step:   { name: "TREMOR STEP", tc: 5, el: "ground", role: null, cost: 1, target: true, range: 2, status: "slow", turns: 2, stride: 1, tgt: "1 enemy in 2 hexes", shape: "one", face: "[[SLOWED]] for {{2 turns}}. Your follower's next MOVE goes {{1 hex}} farther." },
    early_bloom:   { name: "EARLY BLOOM", tc: 5, el: "blossom", role: null, cost: 1, attack: true, mult: 0.75, earlyBloom: true, pick: 2, burns: true, onOnly: ["ult"], tgt: "Its Ultimate", shape: "attack", foot: "<b>BURNED</b> once used", face: "<<This Ultimate:>> {{2}} less energy, {{25%}} less damage. [[RECYCLE]] {{2}} cards <<you pick>>." },
    miswire:       { name: "MISWIRE", tc: 5, el: "electric", role: null, cost: 1, attack: true, mult: 1, miswire: true, onOnly: ["move", "ult"], tgt: "Secondary/Ultimate", shape: "attack", face: "<<This attack:>> all energy on it counts as its element. <<But:>> all of it is lost." },
    reap_the_rot:  { name: "REAP THE ROT", tc: 5, el: "toxic", role: null, cost: 1, target: true, reap: true, tgt: "1 enemy", shape: "one", face: "The enemy loses every harmful status. Each gives you {{1}} energy, up to {{3}}." },
    ash_ledger:    { name: "ASH LEDGER", tc: 5, quick: true, el: null, role: null, cost: 0, self: true, now: true, ash: true, tgt: "Itself", shape: "self", face: "Discard a card from your hand, then draw {{2}}. <<But:>> that card is gone this battle.", foot: "Then tap the card to discard" },
    field_rig:     { name: "FIELD RIG", tc: 5, el: "core", role: "camper", classCard: true, cost: 0, self: true, notTurn: true, mark: true, fieldRig: true, tgt: "An ally beside it", shape: "ring", face: "<<This round:>> an ally's Secondary costs {{1}} less. <<But:>> its own next costs {{1}} more." },
    sightline:     { name: "SIGHTLINE", tc: 5, el: "electric", role: "sniper", classCard: true, cost: 0, self: true, notTurn: true, mark: true, sightline: true, tgt: "Itself", shape: "self", face: "<<Basic hit this round:>> range {{+1 hex}}, only movers can dodge. <<But:>> next MOVE is {{0}}." },
    catchwire:     { name: "CATCHWIRE", tc: 5, el: "flux", role: null, cost: 1, self: true, guard: true, catchwire: true, tgt: "Its block", shape: "self", face: "<<This block:>> it hits the first enemy to pass beside it. <<But:>> it halves nothing." },
    late_bloom:    { name: "LATE BLOOM", tc: 5, el: "blossom", role: null, cost: 0, self: true, notTurn: true, mark: true, lateBloom: true, tgt: "Itself", shape: "self", face: "<<This round:>> its attack does {{+50%}} damage. <<But:>> it acts {{last}}." },
    hair_trigger:  { name: "HAIR TRIGGER", tc: 5, el: "fire", role: null, cost: 1, self: true, notTurn: true, mark: true, hairTrigger: true, tgt: "Itself", shape: "self", face: "<<This round:>> it acts {{first}}. <<But:>> its attack does {{−25%}}, ACCURACY {{−10}}." },
    // THE CASINO'S BANNED CARDS (the owner, 2026-12-19, docs/FACILITY-CIRCUIT.md §0, the casino: "Tactic cards, TEAM cards", "Just too strong", "4", "2 and 2"; each approved one by one):
    // bought at JACKPOT's counter for casino credits (js/casino.js), never in a pack or the card shop, played only in The Underground (a deck holding one is refused upstairs: js/decks.js
    // deckBanned, js/circuit.js circuitChallenge). SURE THING, a stronger FOCUS ("Approve"): it attacks this turn as usual, its next attack after that ×3 (_cbSureNext). ALL-NIGHTER ("Twice,
    // cheaper"): DOUBLE TIME for 1. HOUSE RULES, a stronger HOLD THE LINE ("Approve"): every enemy hit on each nothing till your next round (_cbTeamShield "all"). CASH OUT ("3 to one follower"):
    // the follower it is let go on gains 3 energy of its own element. THE AGENT'S, PROVISIONAL: the names, the words, no class or element (any follower plays them), the cube's colour.
    sure_thing:    { name: "SURE THING", tc: 5, banned: true, role: null, cost: 2, self: true, sure: 3, notTurn: true, tgt: "Itself", shape: "self", face: "It can still attack this turn. <<The attack after that:>> {{triple}} damage." },
    all_nighter:   { name: "ALL-NIGHTER", tc: 5, banned: true, role: null, cost: 1, own: true, self: true, twice: true, free2: true, tgt: "Itself", shape: "self", face: "Give it {{2}} orders this round, not 1. The 2nd costs {{no}} energy." },
    house_rules:   { name: "HOUSE RULES", tc: 5, banned: true, team: true, role: null, cost: 3, teamShield: true, teamAll: true, tgt: "Every follower", shape: "all", face: "<<Until your next round:>> enemy hits on your followers do {{no}} damage." },
    cash_out:      { name: "CASH OUT", tc: 5, banned: true, team: true, role: null, cost: 2, teamEnergy: 3, teamOne: true, tgt: "One follower", shape: "all", face: "One follower gains {{3}} energy of its element." },
    // THE BANNED CAVE'S (the owner, 2027-01-02, docs/SECRET-ROOMS.md §4: "Just like that"): one of the three from the crystal behind GRAFT's garden, and nowhere else (js/vaultcards.js)
    commercial_break: { name: "COMMERCIAL BREAK", tc: 5, banned: true, vault: true, team: true, role: null, cost: 4, teamAds: true, tgt: "Every enemy", shape: "all", face: "<<This round:>> the enemy does {{nothing}}. No attacks, no moves, no cards." },
    skip_to_the_end:  { name: "SKIP TO THE END", tc: 5, banned: true, vault: true, team: true, role: null, cost: 1, teamSkip: true, teamOne: true, tgt: "One follower", shape: "all", face: "<<This round:>> one follower's Ultimate is ready and costs {{no}} energy." },
    plot_armor:       { name: "PLOT ARMOR", tc: 5, banned: true, vault: true, team: true, role: null, cost: 2, teamPlot: 3, teamOne: true, tgt: "One follower", shape: "all", face: "<<For {{3}} rounds:>> one follower can't be knocked out. It keeps {{1}} health." },
    // RESONANCE, THE MAGES' SET (the owner, 2026-12-06, docs/FIELD-SPELLS-DRAFT.md, the Vetted table; 2026-12-07: "I want resonance now", "The 7 Mage ones now", "Starter deck + packs", "Any, Mage
    // cheaper"): a card whose effect lasts THE WHOLE BATTLE, on the whole field, FOR BOTH SIDES; ONE AT A TIME (a new one, either side's, replaces it); playing one is the follower's turn (as an ACTION
    // card is); a Mage pays 2, any other class 3, any energy (js/decks.js RESONANCE_COST). `res` the effect's key (RESONANCE below); `line` what the banner over the battle says. Core's is OPEN.
    // The ids are `res_<name>` (STATIC FIELD's own id, static_field, is the tactic card now named JOLT: saves and the market keep it).
    res_ember_forge:     { name: "EMBER FORGE", tc: 5, res: "ember_forge", el: "fire", role: null, cost: 2, self: true, now: true, line: "EVERY FIRE CREATURE'S ATTACKS +35% (NOT A BRAWLER'S)", tgt: "Both sides", shape: "all", face: "<<Both sides:>> fire followers' attacks do {{+35%}} damage, except Brawlers'.", foot: "<b>All battle</b> · one at a time" },
    res_static_field:    { name: "STATIC FIELD", tc: 5, res: "static_field", el: "electric", role: null, cost: 2, self: true, now: true, line: "EVERY SECONDARY COSTS 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> every Secondary costs {{1}} less.", foot: "<b>All battle</b> · one at a time" },
    res_frosted_ground:  { name: "FROSTED GROUND", tc: 5, res: "frosted_ground", el: "ice", role: null, cost: 2, self: true, now: true, line: "PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK COST 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> PERFECT BLOCK, COUNTER and ELEMENTAL BLOCK cost {{1}} less.", foot: "<b>All battle</b> · one at a time" },
    res_warp_field:      { name: "WARP FIELD", tc: 5, res: "warp_field", el: "flux", role: null, cost: 2, self: true, now: true, line: "EVERY ACTION CARD COSTS 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> every ACTION card costs {{1}} less.", foot: "<b>All battle</b> · one at a time" },
    res_miasma:          { name: "MIASMA", tc: 5, res: "miasma", el: "toxic", role: null, cost: 2, self: true, now: true, line: "EVERY TOXIC TACTIC CARD COSTS 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> every toxic tactic card costs {{1}} less.", foot: "<b>All battle</b> · one at a time" },
    res_greenhouse:      { name: "GREENHOUSE", tc: 5, res: "greenhouse", el: "blossom", role: null, cost: 2, self: true, now: true, line: "EVERY HEAL +35%", tgt: "Both sides", shape: "all", face: "<<Both sides:>> every heal is {{35%}} bigger.", foot: "<b>All battle</b> · one at a time" },
    res_riptide_current: { name: "RIPTIDE CURRENT", tc: 5, res: "riptide_current", el: "water", role: null, cost: 2, self: true, now: true, line: "EVERY CARD THAT PUSHES OR PULLS COSTS 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> every card that can [[PUSH]] or [[PULL]] costs {{1}} less.", foot: "<b>All battle</b> · one at a time" },
    res_loose_earth:     { name: "LOOSE EARTH", tc: 5, res: "loose_earth", el: "ground", role: null, cost: 2, self: true, now: true, line: "EVERY MOVE 1 HEX LESS (NOT A GROUND FOLLOWER'S)", tgt: "Both sides", shape: "all", face: "<<Both sides:>> every MOVE goes {{1 hex}} less, but never under {{1}}. Not ground followers'.", foot: "<b>All battle</b> · one at a time" },
    // ROCK'S CARDS (the owner, 2026-12-27: "build Rock", of the agent's draft; docs/CARD-REDESIGN.md §6.10; what each key does: js/cardburn.js, "ROCK")
    heavy_load:    { name: "HEAVY LOAD", tc: 5, el: "rock", role: null, cost: 2, attack: true, mult: 1, haul: 0.06, haulMax: 0.9, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+6%}} damage for each card in your discard pile, up to {{+90%}}." },
    dump_truck:    { name: "DUMP TRUCK", tc: 5, el: "rock", role: null, cost: 1, self: true, now: true, truck: 2, dumpOwn: 4, push: 1, tgt: "Enemies in 2 hexes", shape: "area", face: "[[DUMP]] {{4}} cards of your own deck. [[PUSH]] every enemy in {{2 hexes}} back {{1 hex}}." },
    hurl:          { name: "HURL", tc: 5, el: "rock", role: null, cost: 0, attack: true, mult: 1, feed: [0.25, 0.25], toPile: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> discard another card of your hand for {{+25%}} damage." },
    wrecking_ball: { name: "WRECKING BALL", tc: 5, el: "rock", role: null, cost: 2, attack: true, mult: 2, wreck: 6, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{double}} damage. [[BURN]] the {{6}} oldest cards of your discard pile.", foot: "Needs all <b>6</b>" },
    rock_bottom:   { name: "ROCK BOTTOM", tc: 5, el: "rock", role: null, cost: 1, attack: true, mult: 1.25, bottom: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+25%}} damage. If your deck is empty: {{double}}." },
    landslide:     { name: "LANDSLIDE", tc: 5, el: "rock", role: null, cost: 2, self: true, now: true, slide: 3, tide: 0.5, slideEach: 0.05, slideMax: 1, slideBurn: 1, tgt: "Enemies in 3 hexes", shape: "area", foot: "<b>Crushing</b> damage", face: "Enemies in {{3 hexes}}: {{5%}} of a basic hit per card in your discard pile. [[BURN]] {{1}} of theirs each." },
    gabion:        { name: "GABION", tc: 5, el: "rock", role: null, cost: 1, self: true, guard: true, gabion: 0.05, gabionMax: 0.6, tgt: "Its block", shape: "self", face: "<<This block:>> each hit does {{5%}} less for each card in your discard pile, up to {{60%}} less." },
    // MORE COMPANIES IN EVERY ELEMENT (the owner, 2026-12-28: "Company plan, build it all. Yes."; docs/CARD-REDESIGN.md §6.12; what each key does: js/cardburn.js, "THE COMPANY PLAN")
    firewall:      { name: "FIREWALL", tc: 5, el: "fire", role: null, cost: 1, self: true, guard: true, perfect: true, burnHand: true, firewall: 2, tgt: "Its block", shape: "self", face: "<<This block:>> [[BURN]] a card; the first hit does {{no}} damage, its attacker is [[BURNING]] {{2 turns}}." },
    heat_seeker:   { name: "HEAT SEEKER", tc: 5, el: "fire", role: null, cost: 1, attack: true, mult: 1.4, cond: "burned", seek: true, tgt: "One of its attacks", shape: "attack", face: "<<On a [[BURNING]] enemy:>> this attack cannot miss and does {{+40%}} damage." },
    cauterize:     { name: "CAUTERIZE", tc: 5, quick: true, el: "fire", role: null, cost: 1, self: true, now: true, burnHand: true, care: 0.15, careWash: true, tgt: "Itself", shape: "self", face: "[[BURN]] a card of your hand. It heals {{15%}} health and loses every harmful status." },
    blindside:     { name: "BLINDSIDE", tc: 5, el: "flux", role: null, cost: 2, attack: true, mult: 1.6, cond: "shoved", tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+60%}} damage to an enemy pushed, pulled or swapped this round." },
    hazmat:        { name: "HAZMAT", tc: 5, el: "toxic", role: null, cost: 1, self: true, guard: true, hazmat: 2, tgt: "Its block", shape: "self", face: "<<This block:>> each attacker is [[POISONED]] for {{2 turns}}, and you [[DUMP]] {{1}} card of their deck." },
    breakwater:    { name: "BREAKWATER", tc: 5, el: "water", role: null, cost: 1, self: true, guard: true, breakwater: 3, tgt: "Its block", shape: "self", face: "<<This block:>> each hit it takes: [[RECYCLE]] {{1}} random card, up to {{3}}." },
    cold_pack:     { name: "COLD PACK", tc: 5, quick: true, el: "ice", role: null, cost: 1, self: true, now: true, ice: true, care: 0.2, tgt: "Itself", shape: "self", face: "Put a card of your hand [[ON ICE]]. It heals {{20%}} health." },
    heavy_petal:   { name: "HEAVY PETAL", tc: 5, el: "blossom", role: null, cost: 2, attack: true, mult: 1, petal: 0.08, petalMax: 0.8, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+8%}} damage per card that went back into your deck this battle, up to {{+80%}}." },
    res_quarry:          { name: "QUARRY", tc: 5, res: "quarry", el: "rock", role: null, cost: 2, self: true, now: true, resEach: 0.02, resMax: 0.3, line: "EVERY ATTACK +2% A CARD IN ITS OWN SIDE'S DISCARD PILE, UP TO +30%", tgt: "Both sides", shape: "all", face: "<<Both sides:>> attacks do {{+2%}} for each card in their own discard pile, up to {{+30%}}.", foot: "<b>All battle</b> \u00b7 one at a time" },
    // NEWPEAK'S FIVE (the owner, 2026-12-29: of its PRECISION card "PASS IT ON", then "Should build cards that poison the user with that combo", and of the agent's four drafts, all of them, "2 turns"; docs/CARD-REDESIGN.md
    // §6.15; js/cardburn.js, "SIDE EFFECTS"). side: the follower that plays it is POISONED so many turns; bitter: that share of damage for each different harmful status on the attacker; pass: every harmful status on
    // your whole squad goes to one enemy. The drafts' costs and numbers as the owner picked them; the words the agent's
    // SMOKE BOMB (the owner, 2026-12-29: "a smoke bomb card that lowers accuracy for a few terms"; js/smokebomb.js, docs/CARD-REDESIGN.md §6.16). haze: the points of ACCURACY it takes from everyone, a round at a time
    smoke_bomb:    { name: "SMOKE BOMB", tc: 5, el: "flux", role: null, cost: 2, self: true, haze: [30, 20, 10], tgt: "Both sides", shape: "all", face: "<<Both sides:>> ACCURACY {{−30}} this round, {{−20}} the next, {{−10}} the last. Then the smoke clears." },
    pass_it_on:    { name: "PASS IT ON", tc: 5, el: "toxic", role: null, cost: 3, target: true, pass: true, tgt: "1 enemy", shape: "one", face: "Every harmful status on your whole squad jumps to this enemy." },
    double_dose:   { name: "DOUBLE DOSE", tc: 5, el: "toxic", role: null, cost: 1, attack: true, mult: 2, side: 2, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{double}} damage. <<But:>> your follower is [[POISONED]] for {{2 turns}}." },
    bitter_end:    { name: "BITTER END", tc: 5, el: "toxic", role: null, cost: 2, attack: true, mult: 1, bitter: 0.5, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+50%}} damage for each different harmful status on your follower." },
    // THIRTEEN CARDS (the owner, 2027-01-01 "Turn it into energy", "Clever combo pieces"; 2027-01-02, all thirteen of the drafts picked; js/companycards.js; docs/CARD-REDESIGN.md §6.18): four BLOCK cards against the two hits no block
    // stops, and nine that work with their own company's cards (`rarity`: PRECISION, whatever they cost). THE AGENT'S, PROVISIONAL: every number
    ground_wire:   { name: "GROUND WIRE", tc: 5, el: "ground", role: null, cost: 1, self: true, guard: true, sink: { cut: 0.5, n: 1, gain: 1 }, tgt: "Its block", shape: "self", face: "<<This block:>> the first Elemental or Earthquake hit does {{half}}, and it gains {{1}} energy of that element." },
    heat_sink:     { name: "HEAT SINK", tc: 5, el: "metal", role: null, cost: 2, self: true, guard: true, sink: { cut: 0.5, n: 99, gain: 1, most: 3 }, tgt: "Its block", shape: "self", face: "<<This block:>> Elemental and Earthquake hits do {{half}}. Each gives {{1}} of its energy, up to {{3}}." },
    detour:        { name: "DETOUR", tc: 5, el: "flux", role: null, cost: 1, self: true, guard: true, sink: { cut: 0.5, n: 1, gain: 1, least: true }, tgt: "Its block", shape: "self", face: "<<This block:>> the first Elemental or Earthquake hit does {{half}}. The follower with least energy gets {{1}}." },
    breaker_box:   { name: "BREAKER BOX", tc: 5, el: "core", role: null, cost: 3, own: true, self: true, guard: true, sink: { cut: 0, n: 1, gain: 2 }, tgt: "Its block", shape: "self", face: "<<This block:>> the first Elemental or Earthquake hit does {{nothing}}. It gains {{2}} energy of that element." },
    full_throttle: { name: "FULL THROTTLE", tc: 5, el: "fire", role: null, cost: 1, rarity: "precision", attack: true, mult: 1.1, throttle: 0.4, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+10%}} damage, and {{+40%}} for each other GRUDGE HEAVY card on it." },
    grudge_match:  { name: "GRUDGE MATCH", tc: 5, el: "metal", role: null, cost: 1, rarity: "precision", attack: true, mult: 1.1, rematch: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+10%}} damage. A knockout brings back its other GRUDGE HEAVY cards." },
    double_shift:  { name: "DOUBLE SHIFT", tc: 5, el: "rock", role: null, cost: 2, rarity: "precision", attack: true, mult: 1, double: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{one}} other GRUDGE HEAVY card on it works {{twice}}. <<Alone:>> nothing." },
    calibrate:     { name: "CALIBRATE", tc: 5, el: "electric", role: null, cost: 1, rarity: "precision", attack: true, mult: 1, aim: 0.1, refundAll: true, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> ACCURACY {{+10}}. If it lands, every KELVIN+CROSS card on it gives back {{all}} its energy." },
    cryostasis:    { name: "CRYOSTASIS", tc: 5, el: "ice", team: true, role: null, cost: 1, rarity: "precision", direct: true, teamIce: true, cryo: true, tgt: "A card of your hand", shape: "all", face: "Put a KELVIN+CROSS card of your hand ON ICE. It comes back {{free}}, and works {{twice}}." },
    double_tap:    { name: "DOUBLE TAP", tc: 5, el: "fire", role: null, cost: 2, rarity: "precision", attack: true, mult: 1, tap: 0.5, tapNeed: 1, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> with {{1}} other KELVIN+CROSS card on it, it hits {{again}} for {{half}}. <<Alone:>> nothing." },
    high_dose:     { name: "HIGH DOSE", tc: 5, el: "blossom", team: true, role: null, cost: 2, rarity: "precision", direct: true, teamDose: 2, tgt: "This round", shape: "all", face: "<<This round:>> your HONEYBANE cards heal {{twice}} as much, and their poison lasts {{twice}} as long." },
    reorder:       { name: "REORDER", tc: 5, el: "water", team: true, role: null, cost: 1, rarity: "precision", direct: true, teamReorder: true, tgt: "Your next card", shape: "all", face: "The next HONEYBANE card you play this round comes {{back}} to your hand." },
    time_release:  { name: "TIME RELEASE", tc: 5, el: "toxic", role: null, cost: 1, rarity: "precision", target: true, status: "poison", turns: 1, release: 1, tgt: "1 enemy", shape: "one", face: "[[POISONED]] for {{1 turn}}, {{1}} more for each other HONEYBANE card played this round." },
    head_rush:     { name: "HEAD RUSH", tc: 5, quick: true, el: "flux", role: null, cost: 0, self: true, now: true, rain: 2, side: 2, tgt: "Itself", shape: "self", face: "Draw {{2}} cards. <<But:>> your follower is [[POISONED]] for {{2 turns}}." },
    cold_sweat:    { name: "COLD SWEAT", tc: 5, el: "ice", role: null, cost: 1, self: true, guard: true, perfect: true, side: 2, tgt: "Its block", shape: "self", face: "<<This block:>> the first hit does {{no}} damage. <<But:>> your follower is [[POISONED]] for {{2 turns}}." },
    // METAL'S NINE (the owner, 2026-12-28, card by card, then "METAL CARDS: build them now"; docs/CARD-REDESIGN.md §6.11; FORGE, the PLATES and what each key does: js/forge.js). In the test chamber alone till METAL is found (js/decks.js tacticFound)
    hammered_in:     { name: "HAMMERED IN", tc: 5, el: "metal", role: null, cost: 1, self: true, now: true, forge: 2, tgt: "Itself", shape: "self", face: "[[FORGE]] {{2}} tactic cards of your hand onto it. Each [[PLATE]]: {{8%}} less damage, all battle." },
    layered_steel:   { name: "LAYERED STEEL", tc: 5, el: "metal", role: null, cost: 1, self: true, guard: true, layered: 2, tgt: "Its block", shape: "self", face: "<<This block:>> each hit it takes [[FORGES]] the next tactic card of your deck onto it, up to {{2}}." },
    battering_ram:   { name: "BATTERING RAM", tc: 5, el: "metal", role: null, cost: 2, attack: true, mult: 1, ram: 0.15, ramMax: 0.75, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> {{+15%}} damage for each [[PLATE]] on it, up to {{+75%}}. It keeps them." },
    shrapnel:        { name: "SHRAPNEL", tc: 5, el: "metal", role: null, cost: 2, self: true, now: true, shrap: 2, tide: 0.5, shrapEach: 0.25, turns: 2, shrapBurn: 1, tgt: "Enemies in 2 hexes", shape: "area", foot: "<b>Piercing</b> damage", face: "Its [[PLATES]] fly off: {{25%}} of a basic hit each. [[BLEEDING]] {{2 turns}}. [[BURN]] {{1}} card for each enemy." },
    precision_cut:   { name: "PRECISION CUT", tc: 5, el: "metal", role: null, cost: 1, attack: true, mult: 1, status: "bleed", turns: 3, tgt: "One of its attacks", shape: "attack", face: "<<This attack:>> each enemy hit is [[BLEEDING]] for {{3 turns}}." },
    blood_thinner:   { name: "BLOOD THINNER", tc: 5, el: "metal", role: null, cost: 1, self: true, now: true, thin: 2, tgt: "Every enemy that bleeds", shape: "all", face: "Every [[BLEEDING]] enemy bleeds {{2 turns}} longer." },
    iron_supplement: { name: "IRON SUPPLEMENT", tc: 5, quick: true, el: "metal", role: null, cost: 1, self: true, now: true, swallow: 1, iron: 0.3, tgt: "Itself", shape: "self", face: "It swallows {{1}} of its [[PLATES]] and heals {{30%}} health." },
    hand_me_down:    { name: "HAND-ME-DOWN", tc: 5, el: "metal", team: true, direct: true, role: null, cost: 0, teamPlates: true, tgt: "Two of yours", shape: "all", face: "Every [[PLATE]] on one of your followers goes to another.", foot: "Let go on one, then the other" },
    res_assembly_line:   { name: "ASSEMBLY LINE", tc: 5, res: "assembly_line", el: "metal", role: null, cost: 2, self: true, now: true, resPlate: 0.12, line: "EACH PLATE 12% LESS DAMAGE, NOT 8%", tgt: "Both sides", shape: "all", face: "<<Both sides:>> each [[PLATE]] takes {{12%}} off the damage, not {{8%}}.", foot: "<b>All battle</b> \u00b7 one at a time" },
    // THE PROS/CONS SET'S RESONANCE (2026-12-22, above): CROSSCURRENT and THIN AIR join electric and flux; OPEN CIRCUIT fills core's open slot. Both sides, robot forms too.
    res_crosscurrent:    { name: "CROSSCURRENT", tc: 5, res: "crosscurrent", el: "electric", role: null, cost: 2, self: true, now: true, line: "MATCHING ENERGY +20% EACH \u00b7 BOTH HANDS HOLD 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> matching energy adds {{20%}} damage. <<But:>> hands hold {{1}} card less.", foot: "<b>All battle</b> \u00b7 one at a time" },
    res_thin_air:        { name: "THIN AIR", tc: 5, res: "thin_air", el: "flux", role: null, cost: 2, self: true, now: true, line: "EVERY ATTACK +15% \u00b7 SINGLE-TARGET ACCURACY \u221210", tgt: "Both sides", shape: "all", face: "<<Both sides:>> attacks do {{+15%}} damage. <<But:>> single-target ACCURACY {{−10}}.", foot: "<b>All battle</b> \u00b7 one at a time" },
    res_open_circuit:    { name: "OPEN CIRCUIT", tc: 5, res: "open_circuit", el: "core", role: null, cost: 2, self: true, now: true, line: "FIRST ENERGY SPENT EACH ROUND COMES BACK \u00b7 BOTH HANDS HOLD 1 LESS", tgt: "Both sides", shape: "all", face: "<<Both sides:>> {{1}} energy spent each round comes back. <<But:>> hands hold {{1}} less.", foot: "<b>All battle</b> \u00b7 one at a time" },
};
// THE CARD FACE'S WORDS (docs/CARD-READABILITY.md §9 step 2, build 2026-11-17iu; the owner, 2026-12-07: "Step 2"): each card's `face` is its effect in the face's markup ([[KEYWORD]], {{number}}, <<when:>>:
// js/cardface.js), `tgt` and `shape` its target zone; `fx`, the same words plain, is made from it here for every screen that shows a card's words as text (the battle's hand, the log, the shop's search)
for (const k in CARD_CHANCE) { const C = CARD_CHANCE[k]; if (C.face && !C.fx) C.fx = (typeof cardFacePlain === "function" ? cardFacePlain(C.face) : C.face) + (C.foot ? " " + C.foot.replace(/<\/?b>/g, "") + "." : ""); }   // (its foot too, plain: DISCHARGE's energy spent)
CARD_BATTLE.chance = true;
if (typeof cardIconDeckKeys === "function") cardIconDeckKeys(["block"].concat(Object.keys(CARD_CHANCE)));   // (a dealt tactic card's slab shows its card's symbol: js/cardicons.js; the cards are known here, after js/decks.js)
// what the pop-up says of a follower beside its level (docs/DEALT-CARDS.md §4.7): what a card has left on it (a guard card's twist, COVER, FOCUS, BRACED) and the TACTIC cards it wears, by name
function _cbStateWords(f) {
    let s = (f._cbPerfect ? " · PERFECT BLOCK" : "") + (f._cbTeamShield ? " · SHIELDED" : "") + (f._cbTeamSoft > 0 ? " · HUDDLED" : "") + (f._cbCounter ? " · COUNTER" : "") + (f._cbCover ? " · COVERING" : "") + (f._cbFocus > 1 ? " · FOCUSED" : "") + (f._cbSteady ? " · STEADY" : "") + (f._cbSoften > 0 && f._cbSoften < 1 ? " · HUNKERED" : "") + (f._braced ? " · BRACED" : "")
        + (f._cbModHold && f._cbMod ? " · " + f._cbMod.name + " ON ITS NEXT BASIC HIT" : "") + (f._cbMods && f._cbMods.length ? f._cbMods.map(m => " · " + m.C.name + " ON ITS " + (m.on === "basic" ? "NEXT BASIC HIT" : _CB_ON_WORDS[m.on])).join("") : "") + (f._cbVirulent > 0 ? " · VIRULENT " + f._cbVirulent + (f._cbVirulent === 1 ? " TURN" : " TURNS") : "") + (f._cbExtra > 0 ? " · A SECOND ACTION" : "") + (f._cbFree2 > 0 ? " · ITS SECOND ORDER FREE" : "")
        + (f._cbIntercept > 0 ? " · INTERCEPTING" : "") + (f._cbBraceUntil > _cb.round ? " · BRACED TILL NEXT ROUND'S END" : "") + (f._cbBastN > 0 ? " · BASTION" : "") + (f._cbPushback > 0 ? " · PUSHBACK" : "") + (f._cbGabion ? " · GABION" : "") + (f._cbFirewall > 0 ? " · FIREWALL" : "") + (f._cbHazmat > 0 ? " · HAZMAT" : "") + (f._cbBreakwater > 0 ? " · BREAKWATER" : "") + (f._cbLayered > 0 ? " · LAYERED STEEL" : "") + (typeof forgeN === "function" && forgeN(f) ? " · " + forgeSay(f) : "") + (f._cbHalf > 0 ? " · SHIELD WALL" : "") + (f._cbSmoke ? " · IN SMOKE" : "") + (f._cbFirm ? " · STANDS FIRM" : "") + (f._cbCap > 0 ? " · NEXT SECONDARY 1 LESS" : "")  + (_cbStalkOn(f) ? " · STALKING" : "")
        + (f._cbOpenStance ? " \u00b7 OPEN STANCE" : "") + (f._cbCatchwire ? " \u00b7 CATCHWIRE SET" : "") + (f._cbHairR === _cb.round ? " \u00b7 HAIR TRIGGER: ACTS FIRST" : "") + (f._cbLateR === _cb.round ? " \u00b7 LATE BLOOM: ACTS LAST" : "")
        + (f._cbSightR === _cb.round ? " \u00b7 SIGHTLINE" : "") + (f._cbStride > 0 ? " \u00b7 NEXT MOVE +" + f._cbStride : "") + (f._cbRootedR === _cb.round ? " \u00b7 NEXT MOVE 0" : f._cbRootedR === _cb.round + 1 ? " \u00b7 MOVE 0 NEXT ROUND" : "")
        + (f._cbFuseDebt > 0 ? " \u00b7 NEXT SECONDARY 1 MORE" : "") + (f._cbRigDebt > 0 ? " \u00b7 NEXT SECONDARY 1 MORE (FIELD RIG)" : "") + (f._cbRigDiscR === _cb.round ? " \u00b7 NEXT SECONDARY 1 LESS (FIELD RIG)" : "");   // (THE NEXT SET; the pros/cons set's markers, 2026-12-22)   // (step 5's tactic cards on it)
    if (Array.isArray(f.cards) && typeof equipCard === "function") { const n = []; for (const id of f.cards) { const c = id ? equipCard(id) : null; if (c && c.tactic && n.indexOf(c.name) < 0) n.push(c.name); } if (n.length) s += " · " + n.join(" + "); }
    return _cbEsc(s);
}
function _cbTactic(f, kind) { return f && f.cards && typeof equipTactic === "function" ? equipTactic(f, kind) : null; }   // (a TACTIC card it wears: js/cards.js EQUIP_TACTICS)
function cardBattleCover(target, source) {   // COVER: the follower that takes this hit for `target`, or null (js/helpers.js applyDamage)
    if (_cb.phase !== "on" || !target || !source || typeof followerNextTo !== "function") return null; const foe = _cb.foes.indexOf(source) >= 0, mine = foe ? _cbSquad() : _cb.rob && _cb.foes.indexOf(target) >= 0 ? _cb.foes : null; if (!mine) return null;   // (a robot's form steps in for its friends as yours do, INTERCEPT)
    if (foe) for (const g of _cbSquad()) if (g && g !== target && g._cbCover && !g.dead && g.health > 0 && followerNextTo(g, target, Math.hypot(g.x - target.x, g.y - target.y))) { g._cbCover = false; _instBlockDid(g); cardStepped(g, target, "cover"); _cb.coverAt = { from: target, to: g, at: _cbF() };   /* (the link flashes once more as the blow crosses it, cardBattleStateMarks) */
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: g.x, y: g.y, text: "COVER \u00b7 TAKES THE HIT", color: "#8fe3ff", size: 14, life: 70, vy: -0.04 });
        _cbLogAdd(_cbLogName(g) + " \u00b7 COVER \u00b7 TAKES THE HIT FOR " + _cbLogName(target), "you"); return g; }   // (2026-12-19, the owner: "the redirect called out when it happens")
    for (const g of mine) if (g && g !== target && g._cbIntercept > 0 && !g.dead && g.health > 0 && mine.indexOf(target) >= 0 && _cbHexDist(g, target) <= g._cbIntercept) { g._cbIntercept = 0; _instBlockDid(g); cardStepped(g, target, "intercept"); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: g.x, y: g.y, text: "INTERCEPT", color: "#8fe3ff", size: 13, life: 50, vy: -0.04 }); return g; }   // (INTERCEPT: the first hit on an ally within 2 hexes, once)
    return null;
}
// INSTINCT, STEP 1 (build 2026-11-17fn; docs/INSTINCT-BATTLES.md §2.5, §9 step 1; the owner, 2026-12-04: "Start step 1"). The squad's shared drive, on today's battles:
//   TICKS      a follower that moves closer to an enemy (its walk, a MOVE card's or the one before an attack, ends nearer the nearest enemy than it began): 1; same-element actions in one of your
//              rounds (a follower's attack card counts its element; a chance card its archetype's: a Brawler's fire, a Mage's electric, a Technician's core, §2.3a): the first two of one element 1,
//              every further one 1 more; a harmful status put on an enemy (a burn, a poison, a glitch, a slow, a stun, a blind, a soak, a knockback: the apply* of js/combat.js, js/abilities.js, and
//              cardBattlePush): half. Never down (§6.4.8); reset for every battle (§6.4.9).
//   LEVELS     3 ticks a level, the rest carried (§2.5). Each level earned is a choice owed, claimed AFTER THE ENEMIES' PHASE and before your next round (§2.5 rule 20): ENERGY or TACTIC.
//              Step 1's stand-ins, with today's cards (the energy hand is step 3): ENERGY fills every follower's Ultimate meter by INSTINCT.energy; TACTIC deals every follower one more card a round for
//              the rest of the battle. The top level's extra action point (§2.5, level 5) comes with the action points of step 2.
//   THE STRIP  under the turn's banner: INSTINCT · LV n · the ticks toward the next as pips. A tick earned says +1 over the squad (whole ticks only since 2026-12-20; +½ before).
// THE SWITCH: CARD_BATTLE.instinct (js/config.js enginePlan reads the address). Off unless the address had ?instinct from build 2026-11-17fn to fs; THE GAME'S BATTLES since 2026-11-17fu (the owner, 2026-12-04: "Instinct in main no switch"): the plain address over the web has it, ?instinct=off is the way back; the tests turn it on themselves. Every number is the agent's, provisional, but the owner's 3 ticks a level and the half tick.
CARD_BATTLE.instinct = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.instinct === true;   // (js/config.js enginePlan reads the address; nothing else does)
// INSTINCT STARTS AT LEVEL 1 (the owner, 2026-12-19: "Level one instinct is the starting level"; docs/TACTIC-VETTING.md): a battle begins at level 1, 3 ticks a level.
// LEVELS 1 TO 6 (the owner, 2026-12-19: "Levels 1 to 6, 3 points each"; "Actually 6 is the highest and Thats the max hand size too"): the top is level 6, at fifteen ticks; the draw a round is the
// level, so the top draws up to a whole hand. A LEVEL-UP IS ONLY THE BIGGER DRAW ("No choice, just draw"): no ENERGY or TACTIC choice (the cards come in the deck's order), no top level's +1 action
// ("Drop it"), no EVOLVE extra card ("Drop the extra card"). `pending` stays 0 (kept for what reads it); docs/INSTINCT-BATTLES.md §9.40.
// WHOLE TICKS (the owner, 2026-12-20: "I don't like have ticks on instinct. I just we just need to full ticks"; asked: a harmful status "1 tick each", a Spine-legged block "+1 (a block worth
// 2)", a level "Keep 3 ticks a level"): nothing earns half a tick any more. A harmful status put on is 1 tick (½ from build 2026-11-17fn to 2026-12-20); INSTINCT_BLOCK below.
const INSTINCT = { start: 1, perLevel: 3, top: 6, status: 1, energy: 25, hands: 3, archetype: { brawler: "fire", sniper: "electric", camper: "core" } };
function _cbInstFresh() { return { ticks: 0, level: INSTINCT.start, pending: 0, arc: null, hand: 0, picks: [], bonus: 0 }; }   // (arc: the round's archetype count, ARCHETYPES below; `el`, the element match's count, went with it 2026-12-28)   // (bonus: upgrades over the levels, EVOLVE's: each one more card a round)
_cb.inst = _cbInstFresh();
function instinctOn() { return CARD_BATTLE.instinct === true && _cb.phase === "on"; }
function _instArcSay(I) {   // a round's archetype count, for a test or a debug line: "cards:fester@1>attack,rally@0" (the card, its follower's place, the archetype it earned by), "acts:1:attack=1", "paid:attack"
    const A = I && I.arc; if (!A) return ""; const sq = typeof _cbSquad === "function" ? _cbSquad() : [], who = f => sq.indexOf(f) >= 0 ? sq.indexOf(f) : _cb.foes && _cb.foes.indexOf(f) >= 0 ? "e" + _cb.foes.indexOf(f) : "?", out = [];
    if (A.cards.length) out.push("cards:" + A.cards.map(c => c.id + "@" + who(c.f) + (c.paid ? ">" + c.paid : "")).join(","));
    const acts = []; for (const [f, r] of A.acts) { const t = Object.keys(r).filter(k => r[k]).map(k => k + "=" + r[k]).join(","); if (t) acts.push(who(f) + ":" + t); } if (acts.length) out.push("acts:" + acts.sort().join(" "));
    const paid = Object.keys(A.paid).filter(k => A.paid[k]).sort(); if (paid.length) out.push("paid:" + paid.join(",")); if (A.variety) out.push("variety"); return out.join(" ");
}
function cardBattleInstinct() { const I = _cb.inst || _cbInstFresh(); return { on: instinctOn(), ticks: I.ticks, level: I.level, pending: I.pending, hand: I.hand, arc: _instArcSay(I), picks: I.picks.slice(), toNext: INSTINCT.perLevel }; }
function instinctTick(n, at, why) {   // (why: the archetype it was earned by, said after the +1; js ARCHETYPES below)
    if (!instinctOn() || !(n > 0)) return; const I = _cb.inst; I.ticks += n;
    while (I.level < INSTINCT.top && I.ticks >= INSTINCT.perLevel - 1e-9) { I.ticks -= INSTINCT.perLevel; I.level++; }   // (a level earned: one more card a round, nothing to choose, 2026-12-19)
    if (I.level >= INSTINCT.top) I.ticks = 0;   // (THE TOP LEVEL, 6 since 2026-12-19 (5 from build 2026-11-17gw, DEALT-CARDS.md §6.4.35): nothing earned past it)
    if (at && typeof floatingTexts !== "undefined" && !cardBattleBigHides()) floatingTexts.push({ world: true, x: at.x, y: at.y, text: "+" + n + " INSTINCT" + (why ? " \u00b7 " + why : ""), color: "#ffe733", size: 11, life: 50, vy: -0.04, inst: true });   // (no words in a zoom, THE WORDS IN A ZOOM; whole ticks only since 2026-12-20)
    _cbRefresh();
}
function _cbInstNear(u) { let d = Infinity, at = null; for (const a of _cb.foes) if (_cbFoeOk(a)) { const k = Math.hypot(a.x - u.x, a.y - u.y); if (k < d) { d = k; at = [a.x, a.y]; } } return { d, at }; }   // (the nearest enemy standing: how far, and where)
function instinctWalkStart(T, u) { if (instinctOn() && u && _cbSquad().indexOf(u) >= 0) { const n = _cbInstNear(u); T.instD0 = n.d; T.instAt = n.at; } else if (instinctOn() && u && _cb.rob && _cb.foes.indexOf(u) >= 0) { let d = Infinity, at = null; for (const g of _cbSquad()) { const k = Math.hypot(g.x - u.x, g.y - u.y); if (k < d) { d = k; at = [g.x, g.y]; } } T.instD0 = d; T.instAt = at; T.instRob = true; if (typeof circuitInstAct === "function") circuitInstAct(u, "move"); } }   // (A CIRCUIT ROBOT: its form's walk toward yours, for its own Instinct)   // (a follower's walk begins: how far the nearest enemy was, and where it stood then)
function instinctWalkEnd(T, u) { if (!instinctOn() || !u || !Number.isFinite(T.instD0) || !T.instAt || T.instDone) return; T.instDone = true; const d = Math.hypot(T.instAt[0] - u.x, T.instAt[1] - u.y); if (d < T.instD0 - 0.3) { const I = T.instRob ? _cb.rob && _cb.rob.inst : _cb.inst, P = I && I.arc && I.arc.paid.move; if (P && P.f === u) return;   /* (HOLD IT TO 1, the owner, 2026-12-29: a move that paid through its MOVE card earns no second tick for ending nearer) */ if (T.instRob) { if (typeof circuitInstTick === "function") circuitInstTick(1, u); } else instinctTick(1, u); } }   // (its own walk brought it nearer where that enemy stood: 1; the enemy's own moves do not count against it)
// THE CREATURE TELLS YOU (the owner, 2026-12-29: "I think a cool small detail could be if you move if you decide to move and turn your creature will tell you if you gain instinct by moving there by if they
// have question marks, they gain no instinct"): while a MOVE is dragged, the creature held shows "!" over the hexes that earn Instinct and "?" over those that earn none; let go, its glass copy shows it a
// moment more. By the rule above (nearer the nearest enemy where it stands now; a MOVE card on it, once a round), as things stand now: an enemy that moves before its walk can change it.
// The marks' look (js/cardfan.js attackEmblemSrc) and how long it stays are the agent's, PROVISIONAL
function instinctMoveTell(f, x, y) {   // true: that move earns Instinct; false: none; null: nothing to say
    const I = typeof _cb !== "undefined" ? _cb.inst : null; if (!instinctOn() || !I || !f || _cbSquad().indexOf(f) < 0 || !Number.isFinite(x) || !Number.isFinite(y)) return null; if (I.level >= INSTINCT.top) return false;
    const A = I.arc, P = A ? A.paid.move : null; if (P && P.f === f) return !P.got.move && !P.self.move;   // (its MOVE card pays through this very move; one that has paid already: no second)
    if (A && !P && A.cards.some(c => c.f === f && !c.paid && c.arcs.indexOf("move") >= 0)) return true;
    const n = _cbInstNear(f); return !!n.at && Math.hypot(n.at[0] - x, n.at[1] - y) < n.d - 0.3;
}
const _cbITell = { f: null, x: 0, y: 0, on: false, at: 0, stay: 1600, im: {} };   // (the last MOVE let go: whose, where, what it earns, when)
function _cbITellLeft(f, x, y) { const t = instinctMoveTell(f, x, y); _cbITell.f = t === null ? null : f; _cbITell.x = x; _cbITell.y = y; _cbITell.on = !!t; _cbITell.at = typeof performance !== "undefined" && performance.now ? performance.now() : 0; }
function instinctTellNow() {   // { on, x, y, up, a } the mark to draw now, or null
    if (!cardBattleActive() || !_cb.turn || _cb.turn.who !== "you" || _cb.playing || typeof uniformOn !== "function" || !uniformOn()) return null; const D = _cbDrag;
    if (D && D.kind === "walk") { if (!D.aim || D.foe || !D.tellP || D.tellP.ok !== "now" || !D.aim.tile) return null; const h = cardHex(D.aim.x, D.aim.y), t = instinctMoveTell(D.f, h[0], h[1]); if (t === null) return null; const H = D.held ? cardBattleHeld() : null; return { f: D.f, on: t, x: H ? H.x : h[0], y: H ? H.y : h[1], up: H ? 1 : 0, a: 1 }; }
    const L = _cbITell; if (D || !L.f) return null; const ms = (typeof performance !== "undefined" && performance.now ? performance.now() : 0) - L.at; if (ms > L.stay || !_cb.orders.some(o => o.f === L.f && o.kind === "walk")) { L.f = null; return null; } return { f: L.f, on: L.on, x: L.x, y: L.y, up: 0, a: Math.min(1, (L.stay - ms) / 350) };
}
function instinctTellDraw(V) {
    const m = instinctTellNow(); if (!m || typeof ctx === "undefined" || typeof Image === "undefined" || typeof attackEmblemSrc !== "function") return; const n = m.on ? "instinct" : "noinstinct", im = _cbITell.im[n] || (_cbITell.im[n] = (() => { const i = new Image(); i.src = attackEmblemSrc(n); return i; })()); if (!im.complete || !im.naturalWidth) return;
    const top = typeof V.top === "function" ? V.top(m.f) : 22, q = V.screenNow(m.x, m.y, cardBattleLift(m.x, m.y) + top + m.up * 16); if (!q || !Number.isFinite(q[0]) || !Number.isFinite(q[1])) return;
    const k = typeof innerWidth === "number" && innerWidth ? canvas.width / innerWidth : 1, s = 54 * k; ctx.save(); ctx.globalAlpha = m.a; ctx.drawImage(im, q[0] - s / 2, q[1] - s - (m.up ? 44 : 10) * k, s, s); ctx.restore();
}
// ── ARCHETYPES: A CARD AND ITS ACTION (the owner, 2026-12-28: "you get instinct level whenever you play a fire card with a fire follower attack, but we need to make it more. We need to make it
// to where there's archetypes within the cards like attacking, blocking, moving, and harvesting maybe, and you get instinct from using cards and performing the action". Asked in question boxes:
// when it pays, "Card plus the matching action"; added or in place of what earns today, "Replace the element match"; harvest, "Yes: only gaining new energy"; how the cards get theirs, "I tag by
// what each does, shown on the card"). THEN, the same day: "Should be more arc types interview me hard about it", and by question box: HEAL, STATUS, CONTROL (push and pull) and DECK, the last as
// two, "Two: one for yours, one for theirs", named "SUPPLY and SABOTAGE"; their action "The result happening"; a card of two archetypes "Yes, and it can pay for both", but "No, side effects
// don't count" (a card on an attack is ATTACK, a card on a block BLOCK, nothing more) and two marks "Yes, only those" (cards not on an attack or a block that do two main things); two orders and
// RESONANCE "Leave both out"; of the status ticks, "Im scared fire ramps up too fast, so consider that", then "Attack cards only 1 instinct tick max", its reach "Every attack and every card: 1
// in total"; how much a round, "Each archetype once a round, squad-wide"; blocks and walks "Keep both as they are"; who acts, "Same follower, as you chose"; a row on the screen, "Not yet".
// docs/INSTINCT-BATTLES.md §9.50.
// THEN "Interview me about what you've done and explain yourself" (2026-12-29), and by question box, of what the agent had built: a card of two archetypes, "No, 1 in total"; the robots,
// "Teach robots to play for archetypes", by "A light nudge"; SABOTAGE and CONTROL, thin, "Merge them into bigger archetypes" (CONTROL into MOVE, SABOTAGE into STATUS: seven); a result's
// card, "The card itself must cause it"; the cards that cause nothing new, "My fix for each" (a status made longer counts, VIRULENCE back to ATTACK, LONG WINTER none); HARVEST, "Yes: pays
// when the card really gives energy"; TEAM cards, "TEAM cards earn nothing"; a Technician's tool as an attack, "No, only real attacks"; the mark's look, "Show me options first".
//   THE SEVEN  ATTACK, BLOCK, MOVE, HARVEST, HEAL, STATUS, SUPPLY. Every tactic card a follower plays is of one, of two, or of none (cardArchetypes, below). A TEAM card (you play it): none.
//   AN ORDER'S (ATTACK, BLOCK, MOVE): a follower plays a card of it AND does that action in the same round: an ATTACK card and it attacks (its basic attack, its Ultimate, a Secondary that is
//              a blow: not a Technician's tool), a BLOCK card and it blocks, a MOVE card and it moves. The same follower's. A card that is the action itself counts as both.
//   A RESULT'S (HARVEST, HEAL, STATUS, SUPPLY, and MOVE for a card that pushes or pulls): THE CARD ITSELF MUST CAUSE IT: it really gives energy; it really heals one of yours or takes a
//              harmful status off it; it really puts a status on an enemy, makes one longer, or dumps or burns a card of their deck; it really draws, recycles, ices or trades a card of yours,
//              or dumps your own deck; it really moves an enemy.
//   ONCE A ROUND, EACH ARCHETYPE, FOR THE WHOLE SQUAD: 1 Instinct. A CARD EARNS 1 AT MOST: one of two archetypes pays for the first of them that comes true and is not paid yet.
//   ONE TICK AN ATTACK OR A CARD: the plain tick for a status put on or an enemy moved (1 for each enemy till now) is 1 at most for an attack or a card, and none where that attack or card
//              has earned by an archetype (_instPlainOk). Walking nearer and a block that holds: as they were.
//   IN PLACE OF THE ELEMENT MATCH: the second and each later card or attack of one element in a round earns nothing any more. A BLOCKED ATTACK still earns nothing: its match is taken back.
//   THE ROBOTS by the same rule (js/circuitcards.js), and a nudge toward a card whose archetype is not paid yet.
// THE AGENT'S, PROVISIONAL: each card's archetypes; the signs and colours.
const INSTINCT_ARC = { tick: 1, kinds: ["attack", "block", "move", "harvest", "heal", "status", "supply"], order: ["attack", "block", "move"],
    label: { attack: "ATTACK", block: "BLOCK", move: "MOVE", harvest: "HARVEST", heal: "HEAL", status: "STATUS", supply: "SUPPLY" },
    col: { attack: "#ff5a4a", block: "#6fd0ff", move: "#ff9a45", harvest: "#ffd34a", heal: "#ff8fd0", status: "#c08bff", supply: "#5fe6d4" },
    does: { attack: "attacks", block: "blocks", move: "moves" }, bonus: { at: 3, tick: 1, label: "TRIPLE PLAY" },   // (bonus: THE VARIETY BONUS, below; ITS NAME, the owner, 2026-12-29: "This is call something very special", of four names "TRIPLE PLAY")
    when: { harvest: "when it really gives you energy", heal: "when it really heals one of yours or clears a status", status: "when it really puts a status on an enemy, makes one longer, or dumps or burns their cards", supply: "when it really draws, recycles, ices or trades a card of yours", move: "when it really moves an enemy" } };
// THE CARDS THAT ARE NOT ON AN ATTACK OR A BLOCK, by what they do: one archetype or two (THE AGENT'S SORTING, for the owner to correct; a card not here, and not on an attack or a block: none)
const CARD_ARCS = {
    focus: ["attack"], steady: ["attack"], on_a_roll: ["attack"], sure_thing: ["attack"], late_bloom: ["attack"], hair_trigger: ["attack"], sightline: ["attack"], virulence: ["attack"],
    crushing_tide: ["attack"], quake: ["attack"], cave_in: ["attack"], landslide: ["attack"], shrapnel: ["attack"],
    cover: ["block"], intercept: ["block"], shield_wall: ["block"], stand_firm: ["block"],
    stalk: ["move"], smoke_step: ["move"], undertow: ["move"], swap: ["move", "supply"], phase_swap_tc: ["move", "status"], tremor_step: ["status", "move"], void_pull: ["move", "status"], tidal_surge: ["move", "status"], dump_truck: ["supply", "move"],
    snooze_button: ["harvest"], brownout: ["harvest"], plasma_drive: ["harvest"], running_tab: ["harvest"],
    spare_change: ["harvest"], pay_dirt: ["harvest"], reap_the_rot: ["harvest"], kindle: ["harvest", "supply"], restore: ["heal", "harvest"],
    rally: ["heal"], snack: ["heal"], mend: ["heal"], cleanse: ["heal"], perennial: ["heal"], cauterize: ["heal"], iron_supplement: ["heal"], wash_away: ["heal", "supply"], cold_pack: ["heal", "supply"],
    contagion: ["status"], noxious_cloud: ["status"], bait: ["status"], blood_thinner: ["status"], linger: ["status"], pass_it_on: ["status", "heal"], time_release: ["status"], static_field: ["status"], bad_batch: ["status"], mark: ["status", "supply"],
    spring_tide: ["supply"], second_spring: ["supply"], rain_check: ["supply"], head_rush: ["supply"], capacitor: ["supply"], ash_ledger: ["supply"],
};
const _INST_NONE = [];
function cardArchetypes(id) {   // a card's archetypes: none, one or two
    const C = typeof id === "string" ? CARD_CHANCE[id] : id; if (!C) return _INST_NONE; if (C.arc !== undefined) return C.arc ? [].concat(C.arc) : _INST_NONE;
    if (C.team) return _INST_NONE;   // (a TEAM card, a DIRECT one too: you play it, no follower does: "TEAM cards earn nothing")
    const key = typeof id === "string" ? id : _cbChanceId(C), T = key ? CARD_ARCS[key] : null; if (T) return T;
    if (C.res || C.direct || C.twice || C.ap || C.dice) return _INST_NONE;
    return C.guard ? ["block"] : C.attack ? ["attack"] : _INST_NONE;   // (a card on a BLOCK, a card on an attack: that and nothing more, "side effects don't count")
}
function cardArchetype(id) { return cardArchetypes(id)[0] || null; }   // (its first: what a list sorts it under)
function _instArcSelf(C, k) { return k === "move" ? !!(C.swap || C.smoke || C.stalk || C.phase) : false; }   // (the card is the action itself: one that moves its follower. A card on a BLOCK, and COVER and its like, were too till 2026-12-29: now it must block a hit, as an attack must land: the owner, "Yes: it must block a hit"; a card that is an attack, QUAKE and its like, pays as its blows land)
function _instBlockDid(u) { if (!u || !instinctOn()) return; if (_cbSquad().indexOf(u) >= 0) instinctAction(u, "block", null); else if (_cb.rob && _cb.foes.indexOf(u) >= 0 && typeof circuitInstAct === "function") circuitInstAct(u, "block"); }   // (it blocked a hit, or took one for a friend, halved one, held one at 1 health: the BLOCK cards' action)
function _cbEnergyAll(H) { const E = H && H.en; if (!E) return 0; let n = (E.hand ? E.hand.length : 0) + _cbStoreOf(H).length; if (E.on) for (const L of E.on.values()) n += L ? L.length : 0; return n; }   // (all the energy a side holds: hand, bank, creatures)
// a round's count: cards: each card played { id, f, arcs, got: what it caused, paid: the archetype it earned by }; acts: by follower, its orders { attack, block, move }; paid: by
// archetype, the card that earned it this round; res: what happened for a robot and when (its cards are told after their work is done); ctx0: the round's own "one tick" mark
function _instArcFresh() { return { cards: [], acts: new Map(), paid: {}, res: [], ctx0: {} }; }
function _instArcActs(A, f) { let r = A.acts.get(f); if (!r) { r = { attack: 0, block: 0, move: 0 }; A.acts.set(f, r); } return r; }
function _instArcOk(A, c, k) {   // has this card's archetype come true? it caused its result; or it is the action itself; or its follower made the order
    if (c.got[k]) return true; if (INSTINCT_ARC.order.indexOf(k) < 0) return false; if (c.self[k]) return true; const r = c.f && A.acts.get(c.f); return !!r && r[k] > 0;
}
function _instArcSettle(I, tick, untick, drop) {   // what no longer holds taken back, what is owed paid
    const A = I.arc; if (!A) return;
    for (const k in A.paid) { const c = A.paid[k]; if (c && (A.cards.indexOf(c) < 0 || !_instArcOk(A, c, k))) { A.paid[k] = null; c.paid = null; untick(INSTINCT_ARC.tick, drop); } }
    for (const c of A.cards) { if (c.paid) continue; for (const k of c.arcs) { if (A.paid[k] || !_instArcOk(A, c, k)) continue; A.paid[k] = c; c.paid = k; tick(INSTINCT_ARC.tick, c.f, k); break; } }   // (A CARD EARNS 1 AT MOST: the first of its archetypes)
    // THE VARIETY BONUS (the owner, 2026-12-29: "Variety bonus for Instinct", "+1 at three archetypes"): the third different archetype paid in a round earns 1 more, once a round; taken back if a
    // card taken back, or a blocked attack, leaves fewer than three paid
    const B = INSTINCT_ARC.bonus, n = Object.keys(A.paid).filter(k => A.paid[k]).length;
    if (n >= B.at && !A.variety) { A.variety = true; const c = A.cards.filter(x => x.paid).pop(); tick(B.tick, c ? c.f : null, "variety"); } else if (n < B.at && A.variety) { A.variety = false; untick(B.tick, drop); }
}
function _instResOf(X) { return X.instRes || (X.instRes = {}); }   // (what was caused while a card was placed or a turn played: the card that is placed there reads it)
function _instArcCard(I, f, id, by) {   // a card played (by: 1) or taken back (-1)
    const C = CARD_CHANCE[id], L = C ? cardArchetypes(id) : _INST_NONE; if (!L.length) return false; const A = I.arc;
    if (by < 0) { for (let i = A.cards.length - 1; i >= 0; i--) if (A.cards[i].id === id && A.cards[i].f === f) { A.cards.splice(i, 1); return true; } return false; }
    const X = I === _cb.inst ? _cb.instCtx || _cb.turn || null : null, self = {}; for (const k of L) self[k] = _instArcSelf(C, k);
    const c = { id, f, arcs: L, got: X ? _instResOf(X) : {}, self, paid: null, at: _cbF() }; if (!X) for (const r of A.res) if (r.at === c.at && L.indexOf(r.k) >= 0) c.got[r.k] = true;   // (a robot's: what happened this same moment is its doing)
    A.cards.push(c); return true;
}
function _instArcAct(I, f, k, by) { const r = _instArcActs(I.arc, f); r[k] = Math.max(0, r[k] + by); }
function _instArcKind(kind, id) { return kind === "basic" || kind === "ult" ? "attack" : kind === "move" ? (typeof techSecondIs === "function" && techSecondIs(id) ? null : "attack") : kind === "block" ? "block" : kind === "walk" ? "move" : null; }   // (an order's action; "move" is the Secondary's name in the code, "walk" the MOVE card's; a Technician's tool is no attack: "only real attacks")
// ONE TICK AN ATTACK OR A CARD: what is at hand (a card being placed, else the turn being played, else the round's own) is marked once a side has earned in it
function _instCtx(H) { const I = H === _cb ? _cb.inst : H && H.inst; return _cb.instCtx || _cb.turn || (I && I.arc && I.arc.ctx0) || null; }
function _instCtxUse(H) { const X = _instCtx(H); if (X) X[H === _cb ? "instYou" : "instRob"] = true; }
function _instPlainOk(H) {   // a plain tick: may it be earned here? once, not after a match, and not by a card that can still earn by an archetype of its own this round (A CARD EARNS 1 AT MOST)
    const X = _instCtx(H), k = H === _cb ? "instYou" : "instRob"; if (X && X[k]) return false;
    if (H === _cb && X && X.card) { const P = (_cb.inst.arc && _cb.inst.arc.paid) || {}; if (cardArchetypes(X.card).some(a => !P[a])) return false; }
    if (X) X[k] = true; return true;
}
function _instSide(H) {   // a side's Instinct and how it is paid: yours, or the robot's
    if (H === _cb) return { I: _cb.inst, tick: _instArcTick, untick: instinctUntick };
    return H && H.inst && typeof circuitArcTick === "function" ? { I: H.inst, tick: circuitArcTick, untick: circuitInstUntick } : null;
}
function _instArcTick(n, f, k) { _instCtxUse(_cb); instinctTick(n, f || _cbSquad().find(_cbAlive) || null, k === "variety" ? INSTINCT_ARC.bonus.label : INSTINCT_ARC.label[k]); if (k === "variety") _cbLogAdd(INSTINCT_ARC.bonus.label + " \u00b7 THREE ARCHETYPES IN ONE ROUND \u00b7 +" + n + " INSTINCT", "you"); }
function instinctAction(f, kind, id) {   // a card played or an order made in your round
    if (!instinctOn() || !f || (typeof player !== "undefined" && f === player)) return; const I = _cb.inst; if (!I.arc) I.arc = _instArcFresh();
    if (kind === "chance") { if (!_instArcCard(I, f, id, 1)) return; } else { const k = _instArcKind(kind, id); if (!k) return; _instArcAct(I, f, k, 1); }
    _instArcSettle(I, _instArcTick, instinctUntick, false);
}
function instinctUnaction(f, kind, id, drop) {   // a card taken back (TAKING A TACTIC CARD BACK), or an attack a block held against (drop: a level may be lost, A BLOCKED ATTACK)
    if (!instinctOn() || !f || (typeof player !== "undefined" && f === player)) return; const I = _cb.inst; if (!I.arc) return;
    if (kind === "chance") { if (!_instArcCard(I, f, id, -1)) return; } else { const k = _instArcKind(kind, id); if (!k) return; _instArcAct(I, f, k, -1); }
    _instArcSettle(I, _instArcTick, instinctUntick, !!drop);
}
function instinctResult(H, k) {   // something was really caused for a side (H: _cb yours, _cb.rob the robot's): "harvest", "heal", "status", "supply", "move" (an enemy moved)
    if (!instinctOn() || !H || INSTINCT_ARC.kinds.indexOf(k) < 0) return; const S = _instSide(H); if (!S || !S.I) return; const A = S.I.arc || (S.I.arc = _instArcFresh());
    if (H === _cb) { const X = _cb.instCtx || _cb.turn; if (!X) return; _instResOf(X)[k] = true; }   // (yours: the card being placed, or played as this turn, caused it)
    else { const at = _cbF(); A.res.push({ k, at }); for (const c of A.cards) if (c.at === at && c.arcs.indexOf(k) >= 0) c.got[k] = true; }   // (a robot's: the card it plays this same moment)
    _instArcSettle(S.I, S.tick, S.untick, false);
}
function instinctHealed(t) { if (!t || typeof _cb === "undefined" || _cb.phase !== "on") return; const mine = _cbSquad().indexOf(t) >= 0, theirs = !mine && _cb.rob && _cb.foes.indexOf(t) >= 0; if (mine) instinctResult(_cb, "heal"); else if (theirs) instinctResult(_cb.rob, "heal"); }   // (js/combat.js healUnit, _cbTcWash: one of a side's really healed, or a harmful status off it)
function _instOther(H) { return H === _cb ? _cb.rob || null : _cb; }   // (the other side's holder)
function instinctCtxOf(X, fn) { const X0 = _cb.instCtx; _cb.instCtx = X || X0; try { return fn(); } finally { _cb.instCtx = X0; } }   // (a card's later half, a pick made after it was placed: js/cardburn.js: what it causes is still that card's)
function instinctRoundArc() { const I = _cb.inst; if (I) I.arc = _instArcFresh(); }   // (a round of yours begins, _cbYourTurn: the round's count anew)
function instinctUntick(n, drop) {   // ticks taken back (no lower than the levels already claimed; drop: down to the start, A BLOCKED ATTACK's)
    if (!instinctOn() || !(n > 0)) return;
    const I = _cb.inst, P = INSTINCT.perLevel, S = INSTINCT.start, t = Math.max(drop ? 0 : (I.level - S - I.pending) * P, (I.level - S) * P + I.ticks - n), L = Math.floor(t / P + 1e-9) + S; I.pending -= I.level - L; I.level = L; I.ticks = Math.max(0, t - (L - S) * P); _cbRefresh();
}
// A BLOCK THAT HOLDS (the owner, 2026-12-07: "in a battle, if you get a successful block, that's plus instinct"; of the agent's question: "1 tick each blow"; SPINE-LEGGED: "Extra ½ on top",
// INSTINCT-BATTLES.md §2.5 rule 19, §9.32): an enemy of the battle's blow lands on one of yours while it is BLOCKING (BLOCK or a guard card: PERFECT BLOCK, COUNTER, BASTION, BRACE): 1 tick a blow,
// a SPINE-LEGGED one ½ more (1 more since 2026-12-20, below) (its trait's Instinct hook, §2.7b; the rest of its trait not built). Not a blow that breaks the block (GUARD BREAK) or goes through it (PIERCE), nor a burn's or a poison's
// tick (nobody strikes it): js/helpers.js applyDamage asks it.
// WHOLE TICKS (the owner, 2026-12-20: "+1 (a block worth 2)"): a Spine-legged one's block is 1 more, 2 in all (½ more till 2026-12-20); a Circuit robot's Spine-legged form's block the same.
// AND A CARD (the owner, 2026-12-29: "no blocking shouldn't give the card immediately only when a successful"; docs/INSTINCT-BATTLES.md §9.51): the same block that earns that tick earns its side 1 more card in its
// next round's hand (`blkOwed`, drawn by _cbOneDraw: one drawn as the hit lands would go back into the deck with the rest of the hand). A block nobody hits, or a blow no block stops, earns none
CARD_BATTLE.blockDraw = 1;
function _cbBlockCard(H, t) {
    if (!(CARD_BATTLE.blockDraw > 0) || !H || !H.en || !H.tc || H.en.gives || !cardBattleDeckOn() || !cardBattleOneHand()) return; const n = CARD_BATTLE.blockDraw, w = n + (n === 1 ? " CARD" : " CARDS"); H.blkOwed = (H.blkOwed | 0) + n;
    _cbLogAdd(_cbLogName(t) + " \u00b7 BLOCKED A HIT \u00b7 +" + w + (H === _cb ? "" : " FOR " + H.name) + " NEXT ROUND", H === _cb ? "you" : "foe"); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "+" + w, color: "#ffe733", size: 14, life: 70, vy: -0.04 });
}
const INSTINCT_BLOCK = { tick: 1, spine: 1 };
function _cbInstBlockN(t) { return INSTINCT_BLOCK.tick + (typeof equipSubclassOf === "function" && equipSubclassOf(t) === "spinelegged" ? INSTINCT_BLOCK.spine : 0); }
function instinctBlocked(t, src) {   // (ONCE A BLOCKER A ROUND, the owner, 2026-12-29: "Cap it like attacks: 1 per blocker a round": the tick for a hit blocked is its first of the round's, 2 for a Spine-legged one; it was 1 for every hit. And the block that held is the BLOCK cards' action: _instBlockDid)
    if (typeof repBlocked === "function") repBlocked(t, src);   // (js/reputation.js)
    if (typeof comboJob === "function" && src && src !== t && t && t._cbBlock) comboJob(t, "block", 1);   // (CORE's job: js/combos.js)
    if (!instinctOn() || !t || !t._cbBlock || t.dead || !src || src === t) return; const rob = typeof circuitStruck === "function" && circuitStruck(_cbFrom(src), t), mine = !rob && _cb.foes.indexOf(src) >= 0 && _cbSquad().indexOf(t) >= 0; if (!rob && !mine) return;
    _instBlockDid(t); const key = (_cb.fights || 0) * 1e4 + _cb.round; if (t._instBlkAt === key) return; t._instBlkAt = key; _cbBlockCard(rob ? _cb.rob : _cb, t);
    if (rob) { if (typeof circuitInstTick === "function") circuitInstTick(_cbInstBlockN(t), t); } else instinctTick(_cbInstBlockN(t), t);
}

// A BLOCKED ATTACK (the owner, 2026-12-20: "if it's the enemy or whatever blocks your attack then you lose any modify instances and energy"; asked: "What the attack cost", "No effect, no
// Instinct", a partly blocked attack "Blocked", "Build it now"): a blow of an attack that meets a block that holds (its target BLOCKING, some of the blow blockable, not a PIERCE or a GUARD BREAK,
// which beat a block: js/helpers.js applyDamage asks it) has no MODIFY card's effect (no ×, no status, no push, no splash: the cards are spent with the attack, as ever); the energy the attack paid
// stays spent; and the attack earns its side no Instinct: its own count for the round and its MODIFY cards' are taken back, once an attack, a level lost if it must be. Both sides: your followers'
// attacks, a Circuit robot's forms' (js/circuitcards.js circuitBlockedTake); the attack's own status on the blocker earns its tick no more (instinctStatus). The blocker's own tick (A BLOCK THAT HOLDS, above) is as it was. THE AGENT'S, PROVISIONAL: the walk before the attack
// still counts (a move, not the attack); AMPED's next basic hits do not come; VIRULENCE (an ACTION card on the follower, not on the attack) still poisons; on a spread attack only the blows on a
// blocker lose the cards, and the attack's Instinct is taken back if any blow of it was blocked.
function _cbChanceId(C) { if (!C) return null; while (C.base) C = C.base; return Object.keys(CARD_CHANCE).find(k => CARD_CHANCE[k] === C) || null; }   // (played CHEAP or OVERLOADED, or fed: the row it is, js/cardburn.js)
function cardBattleBlockedAttack(source, target, cm) {
    if (_cb.phase !== "on" || !source || !target || source === target) return cm; if (typeof passivesBlocked === "function") passivesBlocked(source, target);   // (EVENT SHADOW)
    const T = _cb.turn, mine = !!T && T.who === "act" && T.f === source && _cbSquad().indexOf(source) >= 0, rob = !!T && T.who === "foe" && T.a === source && !!_cb.rob;
    const had = !!cm && !(cm.virulent && !cm.typed);
    if (had && !cm.typed) { source._cbMod = null; source._cbModHold = false; }   // (a held twist: spent by this blow, as a blow spends it)
    if ((mine || rob) && !T.blocked) { T.blocked = true;
        if (T.mods) for (const C of T.mods) if (C && C.amp && source._cbAmpSet === T) source._cbAmp = 0;   // (AMPED: its next basic hits do not come)
        if (mine && instinctOn()) { if (T.instLanded) { T.instLanded = false; instinctUnaction(source, T.instAct, T.instActId, true); } if (T.instK === "chance") instinctUnaction(source, "chance", T.instId, true); if (T.held) for (const id of (T.mods ? T.mods.map(_cbChanceId) : [T.chanceId])) if (id) instinctUnaction(source, "chance", id, true); }
        if (rob && typeof circuitBlockedTake === "function") { circuitBlockedTake(source, (source._cbModsOn || []).map(_cbChanceId).filter(Boolean), !!T.instLanded); T.instLanded = false; }
        _cbLogAdd(_cbLogName(source) + " \u00b7 BLOCKED BY " + _cbLogName(target) + (had ? " \u00b7 ITS CARDS DO NOTHING" : "") + (instinctOn() ? " \u00b7 NO INSTINCT" : ""), mine ? "you" : "foe");
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y - 0.3, text: "BLOCKED" + (had ? " \u00b7 CARDS LOST" : ""), color: CARD_BATTLE_BLOCK.col, size: 13, life: 60, vy: -0.04 });
    }
    return cm ? (source._cbVirulent > 0 ? { virulent: true } : null) : null;
}
// A JELLY PUSHED AROUND (the owner, 2026-12-20, first "No creature should get instinct from being pushed around", then, of JELLY: "like spine legs do whenever they perform a block they
// increase their instinct. Let's maybe make it toward jellies if they get pushed around they increase their instinct automatically"; INSTINCT-BATTLES.md §5b, §9.45): a JELLY pushed or pulled by
// the other side earns its own side 1 tick (yours, or a Circuit robot's for its form), once a push (a pull's frames once a turn, as its knockback). No other creature earns for being moved.
// THE AGENT'S, PROVISIONAL: 1 tick (as SPINE-LEGGED's block, whole ticks); only a push or pull by the other side (its own side's moving it earns nothing, as only an enemy's blow on a block counts).
const INSTINCT_JELLY = 1;
function _cbPushedBy() { const T = _cb.turn; return !T ? null : T.who === "act" || T.who === "you" ? "you" : T.who === "foe" ? "foe" : null; }
// A PUSH BY ITS OWN SIDE (the owner, 2026-12-20, asked whether the robot should still get its knockback tick when your own card pushes one of your followers: "No"): a push or pull of a
// fighter by its own side is no knockback for Instinct, for either side (yours moving yours, a robot's moving its own forms). Till then any push on one of yours earned the robot a tick.
function _cbPushOwnSide(t) { const by = _cbPushedBy(); return by === "you" ? _cbSquad().indexOf(t) >= 0 : by === "foe" ? _cb.foes.indexOf(t) >= 0 : false; }
function instinctJellyPushed(t) {
    if (!instinctOn() || !t || t.dead || typeof equipSubclassOf !== "function" || equipSubclassOf(t) !== "jelly") return; const by = _cbPushedBy();
    if (by === "foe" && _cbSquad().indexOf(t) >= 0) instinctTick(INSTINCT_JELLY, t);
    else if (by === "you" && _cb.rob && _cb.foes.indexOf(t) >= 0 && typeof circuitInstTick === "function") circuitInstTick(INSTINCT_JELLY, t);
}
function instinctStatus(t, kind) { if (typeof repStatus === "function") repStatus(t, kind); if (typeof comboStatus === "function") comboStatus(t, kind); if (!instinctOn() || !t || t.dead) return; if (t._cbBlock && _cb.turn && _cb.turn.blocked) return;   /* (A BLOCKED ATTACK: its status on the blocker earns nothing, 2026-12-20) */
    const res = kind === "knockback" ? "move" : "status";   // (ARCHETYPES: an enemy moved, a status put on: what the card being played caused; then the plain tick, ONE TICK AN ATTACK OR A CARD)
    if (_cb.foes.indexOf(t) >= 0) { instinctResult(_cb, res); if (_instPlainOk(_cb)) instinctTick(INSTINCT.status, t); }
    else if (_cb.rob && _cb.squad && _cb.squad.indexOf(t) >= 0) { instinctResult(_cb.rob, res); if (_instPlainOk(_cb.rob) && typeof circuitInstTick === "function") circuitInstTick(INSTINCT.status, t); } }   // (a harmful status on one of yours: a Circuit robot's Instinct)   // (a harmful status landed on an enemy of the battle: half)
// THE CHOICE, after the enemies' phase (§2.5 rule 20): REMOVED 2026-12-19 (the owner: "No choice, just draw"): a level earned is only one more card a round, in the deck's order.
// THE PLANNED TURN, STEP 2 (build 2026-11-17fq; docs/INSTINCT-BATTLES.md §2.4, §2.15, §9 step 2; the owner, 2026-12-04: "Step 2"). With CARD_BATTLE.plan (the same ?instinct switch):
//   ORDERS      in your round a card dropped on a follower is not played: it is HELD on that follower as its order (an attack, a MOVE, a BLOCK, a chance card), in any order of followers (one
//               action point each: a second order to the same follower is refused; a held order can be taken back by tapping its card). The cube's own cards play at once, first, as before.
//   END TURN    the button, or the moment every follower has its order: the orders play out one after another IN THE ORDER GIVEN, each as the turn it would have been (its walk, its hit, its
//               block), the camera drawn toward the one acting; then the enemies' turn. A held attack whose target is gone or out of reach when its turn comes goes to the nearest enemy in
//               reach; none, it is lost (§6.4.5). An attack ordered on an enemy out of reach walks toward it, as before (MOVE NOW, ATTACK LATER, §2.39).
//   ONE GESTURE an order is one drag: dropped on an enemy, that one; dropped anywhere else, the nearest (§6.4.9, §6.4.10).
// Nothing of the cards themselves changes: their effects, costs and Instinct's counts happen as each order plays. The switch off, a card plays at once as before.
CARD_BATTLE.planCam = { k: 0.5, zoom: 1.15, ease: 0.08 };   // (the camera's draw toward the one acting: halfway, a little nearer; eased. The agent's, provisional)
CARD_BATTLE.plan = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.instinct === true;
_cb.orders = []; _cb.playing = false; _cb.playLoop = false; _cb.popPick = null;
let _cbSeq = 0;   // each order and each tactic card placed in your planning numbered as given (cardBattleResetUnit takes the newest back first)
function planOn() { return CARD_BATTLE.plan === true && _cb.phase === "on"; }
function cardBattleOrders() { return _cb.orders.map((o, i) => ({ n: i + 1, f: o.f, kind: o.kind, id: o.id, target: o.target || null })); }
function cardBattleOrderOf(f, kind, id) { const i = _cb.orders.findIndex(o => o.f === f && o.kind === kind && !o.step && (kind !== "move" && kind !== "chance" || o.id === id)); return i < 0 ? 0 : i + 1; }
function _cbHasOrder(f) { return _cb.orders.some(o => o.f === f && !o.step); }   // (an order of its own; RELAY's free step is beside it, js/gearpieces.js)
function cardBattlePlaying() { return !!_cb.playing; }
// SHUFFLE, NOBODY'S CARD (the owner, 2026-12-05: "the card shuffle should not have to be equipped to a creature. It's like [...] a different type of card"; "It only appears whenever you have no
// other tactic cards"): let go anywhere over the fight, it is played at once, by no follower and on none. It is still the cube's option, once a round (the owner, 2026-12-04, DEALT-CARDS.md §6.4.70:
// "Costs the cube's option"): every used card of both kinds back in the deck, shuffled, dealt from next round. True when played.
function cardBattleShuffle() {
    const T0 = _cb.turn, say = w => { _cb.say = { text: "SHUFFLE \u00b7 " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    if (!cardBattleDeckOn() || !cardBattleActive() || !T0 || T0.who !== "you" || _cb.playing) return false;
    if (_cb.youActed) return say("YOUR OPTION IS SPENT THIS ROUND");
    if (!_cbTcSpend("shuffle")) return say("NOT IN THE HAND");
    _cbShuffleBack(); _cb.youActed = true; _cb.say = { text: "YOU \u00b7 SHUFFLE \u00b7 THE USED CARDS ARE BACK IN THE DECK", until: _cbF() + 120 };
    if (typeof floatingTexts !== "undefined" && typeof player !== "undefined" && player) floatingTexts.push({ world: true, x: player.x, y: player.y, text: "SHUFFLE", color: "#ffe733", size: 13, life: 50, vy: -0.04 });
    _cbRefresh(); return true;
}
// TEAM CARDS, THE CUBE'S (the owner, 2026-12-07, docs/TEAM-CARDS.md: "The cube (you)", "In your deck", "Once, right away", "Shield the team", "Squad gets energy", "Block the next hit",
// "No damage", "Energy, like now", "Any energy in hand", "No limit"): a TEAM card of the hand is let go anywhere over the fight in your round, and the cube plays it at once on every follower of
// yours standing. It is paid by the hand's energy cards, of any element; it is not the cube's option of the round, and any number may be played. HOLD THE LINE: each one's next enemy hit does
// nothing (cardBattleTeamShield); POWER SHARE: each gains 1 energy of its own element, made as RESTORE's is. A card that would do nothing is refused with its reason and costs nothing.
// THE AGENT'S, PROVISIONAL: the shield waits till your next round begins (_cbBlockClear); a poison or burn tick, or a hit of your own side, is not a blow and leaves it; the hand's cards of an
// element none of yours is are paid first, then from the left; a follower with no element gains none; it cannot be taken back; it earns no Instinct (it has no element); the colour.
const CARD_BATTLE_TEAM = { col: "#5cf2a6" };
function _cbTeamWho(C) {   // the followers a TEAM card would act on
    if (!C) return []; const sq = _cbSquad().filter(_cbAlive);
    if (C.direct) return [];   // (a DIRECT card, COLD STORAGE and the like: no follower)
    if (C.teamSoft) return sq.filter(g => !(g._cbTeamSoft > 0));   // (HUDDLE: those not huddled yet)
    if (C.teamShield) return sq.filter(g => C.teamAll ? g._cbTeamShield !== "all" : !g._cbTeamShield);   // (HOUSE RULES: "all", every hit till your next round)
    if (C.teamEnergy) return sq.filter(g => !!g.element && typeof energyCardOk === "function" && energyCardOk(g.element));   // (a follower with no element: its own is NEUTRAL, §9.31)
    return sq;
}
function _cbPaceSetup() { return typeof cardSetupYours === "function" && cardSetupYours(); }   // (PACE TRADE played in SETUP, before anybody has an order: js/setupphase.js)
function _cbPaceOk(g) { return _cbPaceSetup() || _cb.orders.some(o => o.f === g && o.kind !== "block"); }   // (may PACE TRADE move this one's place? with an order that holds a slot; in SETUP, anyone's)
function _cbTeamWhy(id, on) {   // why a TEAM card cannot be played now ("" when it can); `on`: CASH OUT's follower, when it is let go on one
    const C = CARD_CHANCE[id]; if (!C || !C.team) return "NOT A TEAM CARD"; const n = cardTeamCost(_cb, id), have = _cb.en ? _cbPool().length : 0;
    if (n > have) return "NEEDS " + n + " ENERGY IN YOUR " + _cbEnWhere() + " \u00b7 HAS " + have;
    if (C.teamEl && n > 0 && !_cbPool().some(el => energyIs(el, C.teamEl))) return "NEEDS 1 " + (typeof energyLabel === "function" ? energyLabel(C.teamEl) : String(C.teamEl).toUpperCase()) + " IN YOUR " + _cbEnWhere();   // (OVERCLOCK: one of its cost electric)
    if (C.teamIce) { const w = typeof cardIceWhy === "function" ? cardIceWhy(id) : "NO CARD TO PUT ON ICE"; if (w) return w; }
    if (C.cryo && !cryoPicks(_cb, id).length) return "NO OTHER KELVIN+CROSS CARD IN YOUR HAND";   // (CRYOSTASIS)
    if (C.teamDose || C.teamReorder) { const w = coTeamWhy(C, id); if (w) return w; }   // (HIGH DOSE, REORDER: js/companycards.js)
    if (C.teamWinter && (_cb.tc.winter | 0) > 0) return "LONG WINTER IS ON ALREADY";   // (COLD STORAGE: refused, never wasted)
    if (C.teamPlates) { const w = forgeHandWhy(); if (w) return w; }   // (HAND-ME-DOWN: js/forge.js)
    if (C.teamFallen && !_cbFallenN()) return "NONE OF YOURS HAS FALLEN";
    if (C.teamBlast && _cb.blast === _cb.round) return "BLAST SHIELD IS UP THIS ROUND";
    if (C.teamOverdraft && (_cb.debt || 0) >= 2) return "ALREADY IN DEBT";   // (OVERDRAFT, 2026-12-22: debt at most 2)
    if (C.teamShoulder && _cb.shoulder === _cb.round) return "SHOULDER TO SHOULDER IS UP THIS ROUND";
    if (C.teamPace && _cbSquad().filter(g => g && _cbAlive(g) && _cbPaceOk(g)).length < 2) return _cbPaceSetup() ? "NEEDS TWO OF YOURS" : "NEEDS TWO OF YOURS WITH ORDERS";   // (PACE TRADE: a BLOCK order resolves cards-first and holds no slot to trade)
    if (typeof vaultIs === "function" && vaultIs(C)) { const w = vaultWhy(C, on); if (w) return w; }   // (THE BANNED CAVE'S: js/vaultcards.js)
    else if (C.teamOne && on !== undefined) { if (!on || _cbTeamWho(C).indexOf(on) < 0) return on ? "IT HAS NO ELEMENT" : "LET IT GO ON ONE OF YOURS"; }   // (CASH OUT: one follower)
    if (!C.direct && !_cbTeamWho(C).length) return C.teamSoft ? "EVERY FOLLOWER IS HUDDLED" : C.teamShield ? "EVERY FOLLOWER IS SHIELDED" : C.teamEnergy ? "NO FOLLOWER HAS AN ELEMENT" : "NO FOLLOWER STANDS";
    return "";
}
function _cbTeamCard(id, col) {   // a TEAM card of the hand as a column shows it: ready in your round when the hand pays for it and it would do something
    const C = CARD_CHANCE[id], n = cardTeamCost(_cb, id), you = !!_cb.turn && _cb.turn.who === "you" && !_cb.playing, why = you ? _cbTeamWhy(id) : "";
    const c = { kind: "team", id, hand: true, tag: C.direct ? "DIRECT" : "TEAM", ttype: C.direct ? "direct" : "team", name: C.name, fx: C.fx, ready: you && !why, turns: 0, col, cost: n, el: null };
    if (why) { c.why = why; c.st = /^NEEDS/.test(why) ? (_cb.en ? _cbPool().length : 0) + "/" + n + " IN " + _cbEnWhere() : why; } else c.st = n ? n + " FROM " + _cbEnWhere() : "FREE";   // (short: the fan's tab holds 16 letters)
    return c;
}
function _cbFallenN() { return _cb.squad ? _cb.squad.filter(g => g && !g.isClone && !_cbAlive(g)).length : 0; }   // (FOR THE FALLEN: the battle's squad that has fallen)
function _cbTeamPay(n, must) {   // n energy cards from the hand, to the used pile: one of `must` first when the card asks one (OVERCLOCK's electric), then an element none of yours is, then from the left
    const E = _cb.en, PL = _cbPool(), mine = _cbSquad().filter(_cbAlive).map(g => g.element), own = el => mine.some(m => energyIs(el, m)) ? 1 : 0, m0 = must ? _cbEnFind(PL, must) : -1, at = (m0 >= 0 ? [m0] : []).concat(PL.map((el, i) => i).filter(i => i !== m0).sort((i, j) => own(PL[i]) - own(PL[j]) || i - j)).slice(0, n);   // (THE BANK PAYS TOO: the hand's, then the bank's)
    const paid = at.map(i => PL[i]); for (const i of at.slice().sort((a, b) => b - a)) _cbPoolCut(i); for (const el of paid) E.used.push(el); return paid;
}
function cardBattleTeam(id, on) { const X0 = _cb.instCtx, n0 = _cb.tc && _cb.tc.hand ? _cb.tc.hand.length : 0, S = typeof cardSetupYours === "function" && cardSetupYours(); _cb.instCtx = {}; try { const ok = typeof repCard === "function" ? repCard(id, () => cardBattleTeam0(id, on)) : cardBattleTeam0(id, on); if (ok && S && _cb.tc.hand.length < n0) cardSetupPlayed(CARD_CHANCE[id], player, id);   /* (OVERCLOCK or PACE TRADE in SETUP: its go is over, once the card is spent; PACE TRADE's first pick spends nothing) */ return ok; } finally { _cb.instCtx = X0; } }   // (ARCHETYPES, ONE TICK AN ATTACK OR A CARD; what it gives, heals or moves is that card's doing: js/reputation.js)
function cardBattleTeam0(id, on) {   // the cube plays a TEAM card of the hand: true when played (`on`: the follower it was let go on, CASH OUT's)
    const way = cardWay(id), T0 = _cb.turn; let C = cardWayCard(id, way); const say = w => { _cb.say = { text: "YOU \u00b7 " + (C ? C.name : "TEAM") + " \u00b7 " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    if (!C || !C.team || !cardBattleDeckOn() || !cardBattleActive() || !T0 || T0.who !== "you" || _cb.playing) return false;
    if (_cb.tc.hand.indexOf(id) < 0) return say("NOT IN THE HAND");
    const one = C.teamOne ? (on && _cbSquad().indexOf(on) >= 0 ? on : null) : undefined;
    const why = _cbTeamWhy(id, one); if (why) return say(why);
    if (C.teamPace) {   // (PACE TRADE, 2026-12-22: let go on one of yours, then the other; nothing is spent or paid on the first pick)
        const pick = on && _cbSquad().indexOf(on) >= 0 && _cbAlive(on) && _cbPaceOk(on) ? on : null;
        if (!pick) return say(_cbPaceSetup() ? "LET IT GO ON ONE OF YOURS" : "LET IT GO ON ONE OF YOURS WITH AN ORDER");
        const first = _cb.pacePick && _cb.pacePick.round === _cb.round ? _cb.pacePick.f : null;
        if (!first || first === pick || !_cbAlive(first) || !_cbPaceOk(first)) { _cb.pacePick = { f: pick, round: _cb.round }; say((typeof unitTypeLabel === "function" ? unitTypeLabel(pick) : "IT") + " FIRST \u00b7 LET IT GO ON THE OTHER"); return true; }   // (the first pick taken: true, though nothing is spent yet)
        _cb.pacePick = null; const n = cardTeamCost(_cb, id); _cbTcSpend(id, "", tacticCost(id) - n); const rnd = cardRound(_cb).slice(-1)[0]; cardRoundPlayed(_cb, rnd, null, C, _cbTeamPay(n, null));
        (_cb.pace = _cb.pace || []).push([first, pick, _cbPaceSetup()]); _cbUndoNote("final", { name: C.name });
        const what = (typeof unitTypeLabel === "function" ? unitTypeLabel(first) : "ONE") + " AND " + (typeof unitTypeLabel === "function" ? unitTypeLabel(pick) : "THE OTHER") + " TRADE PLACES IN THE ORDER";
        for (const g of [first, pick]) { if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: g.x, y: g.y, radius: 0.8, color: CARD_BATTLE_TEAM.col, life: 30 });
            if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: g.x, y: g.y, text: "PACE TRADE", color: CARD_BATTLE_TEAM.col, size: 13, life: 50, vy: -0.04 }); }
        _cb.say = { text: "YOU \u00b7 PACE TRADE \u00b7 " + what, until: _cbF() + 120 }; _cbLogAdd("YOU \u00b7 PACE TRADE \u00b7 " + what, "tactic", C.fx ? { fx: C.fx } : null);
        if (typeof player !== "undefined" && player) cardBattleTacticPop(player, id); if (typeof cardPlayed === "function") cardPlayed(id, "you"); if (typeof teamworkPlayed === "function") teamworkPlayed(_cb, id, rnd, null, C);
        _cbRefresh(); return true;
    }
    if (C.teamPlates) {   // (HAND-ME-DOWN, 2026-12-28: let go on the one that wears them, then on the one they go to; nothing is spent on the first pick, as PACE TRADE)
        const nm = u => typeof unitTypeLabel === "function" ? unitTypeLabel(u) : "IT", pick = on && _cbSquad().indexOf(on) >= 0 && _cbAlive(on) ? on : null, P = _cb.platePick, first = P && P.round === _cb.round && _cbAlive(P.f) && forgeN(P.f) ? P.f : null;
        if (!pick) return say(first ? "LET IT GO ON THE ONE THEY GO TO" : "LET IT GO ON THE ONE WITH PLATES");
        if (!first || first === pick) { if (!forgeN(pick)) return say(nm(pick) + " HAS NO PLATES"); _cb.platePick = { f: pick, round: _cb.round }; say(nm(pick) + "'S PLATES \u00b7 LET IT GO ON THE OTHER"); return true; }
        if (forgeRoom(pick) < 1) return say(nm(pick) + " HAS " + FORGE.most + " PLATES ALREADY");
        _cb.platePick = null; const n = cardTeamCost(_cb, id); _cbTcSpend(id, way, tacticCost(id) - n); _cwReset(id); const rnd = cardRound(_cb).slice(-1)[0]; cardRoundPlayed(_cb, rnd, null, C, _cbTeamPay(n, null));
        const k = forgeMove(first, pick), left = forgeN(first), what = k + (k === 1 ? " PLATE" : " PLATES") + " FROM " + nm(first) + " TO " + nm(pick) + (left ? " \u00b7 " + left + " STAY, NO ROOM" : "") + cardWaySay(C); _cbUndoNote("final", { name: C.name });
        for (const g of [first, pick]) if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: g.x, y: g.y, radius: 0.8, color: FORGE.col, life: 30 });
        _cb.say = { text: "YOU \u00b7 " + C.name + " \u00b7 " + what, until: _cbF() + 120 }; _cbLogAdd("YOU \u00b7 " + C.name + " \u00b7 " + what, "tactic", C.fx ? { fx: C.fx } : null);
        if (typeof player !== "undefined" && player) cardBattleTacticPop(player, id); if (typeof cardPlayed === "function") cardPlayed(id, "you"); if (typeof teamworkPlayed === "function") teamworkPlayed(_cb, id, rnd, null, C); _cbRefresh(); return true;
    }
    const who = C.teamOne ? [one] : _cbTeamWho(C), n = cardTeamCost(_cb, id); _cbTcSpend(id, way, tacticCost(id) - n); _cwReset(id); const rnd = cardRound(_cb).slice(-1)[0]; cardRoundPlayed(_cb, rnd, null, C, _cbTeamPay(n, n ? C.teamEl || null : null)); _cbUndoNote("final", { name: C.name }); let what = ""; if (typeof coPlayed === "function") C = coPlayed(_cb, id, C, rnd); if (typeof teamworkCard === "function") C = teamworkCard(_cb, id, C, rnd, null);   // (back from CRYOSTASIS: twice)
    if (C.teamIce) { what = "FREEZE A CARD" + cardIceOffer(null, rnd, C.iceDraw, !!C.cryo); }
    else if (typeof vaultIs === "function" && vaultIs(C)) what = vaultPlay(C, one);
    else if (C.teamDose || C.teamReorder) what = coTeamPlay(_cb, C);
    else if (C.teamWinter) { _cb.tc.winter = C.teamWinter; what = "A CARD BACK FROM THE ICE: 1 LESS FOR EACH ROUND IT WAITED, UP TO " + C.teamWinter; }   // (LONG WINTER: js/cardburn.js cardIceCheap)   // (COLD STORAGE: the ICE chips are up on the hand's cards, js/cardburn.js)
    else if (C.teamSoft) { for (const g of who) g._cbTeamSoft = C.teamSoft; what = who.length + (who.length === 1 ? " FOLLOWER" : " FOLLOWERS") + " HUDDLED"; }   // (HUDDLE, DOUBLE EIGHT's: js/cardbudget.js cardBattleTeamSoft)
    else if (C.teamShield) { for (const g of who) g._cbTeamShield = C.teamAll ? "all" : true; what = who.length + (who.length === 1 ? " FOLLOWER" : " FOLLOWERS") + " SHIELDED"; }
    else if (C.teamEnergy) { let k = 0; for (const g of who) for (let i = 0; i < C.teamEnergy; i++) if (_cbEnMake(g, g.element)) k++; what = k + " ENERGY GAINED"; }
    else if (C.teamFast) { for (const g of who) g._cbOverUntil = _cb.round + (C.turns || 1) - 1; what = "EACH WALKS " + C.teamFast + " HEX FARTHER FOR " + (C.turns || 1) + " TURNS"; }   // (OVERCLOCK: this round and the next, _cbTiles)
    else if (C.teamBlast) { _cb.blast = _cb.round; what = "SPREAD HITS DO NOTHING TO THEM THIS ROUND"; }   // (BLAST SHIELD: cardBattleBlastShield)
    else if (C.teamOverdraft) { const r = _cbBankGain(_cb, C.teamOverdraft, Infinity); _cb.debt = Math.min(2, (_cb.debt || 0) + 2); what = "+" + r.got + (cardBattleOneHand() ? " ENERGY TO YOUR HAND \u00b7 DEBT " + _cb.debt + ": YOUR NEXT " + _cb.debt + (_cb.debt > 1 ? " DRAWS" : " DRAW") + " 1 LESS" : " ENERGY, OVER THE CAP \u00b7 DEBT " + _cb.debt + ": YOUR NEXT " + _cb.debt + " BANK GAINS 1 LESS"); }   // (OVERDRAFT: the gain now, the price at the next two END TURNs, _cbBankEnd)
    else if (C.teamShoulder) { _cb.shoulder = _cb.round; _cb.shoulderK = C.teamShoulder; what = "BESIDE AN ALLY +" + Math.round(C.teamShoulder * 100) + "% DAMAGE \u00b7 SPREAD HITS +25% TO YOURS, THIS ROUND"; }   // (SHOULDER TO SHOULDER: cardBattleSet3Mult, cardBattleShoulderIn)
    else if (C.teamFallen) { const n = _cbFallenN(); _cb.fallen = { r: _cb.round, k: 1 + C.teamFallen * n }; what = n + " FALLEN \u00b7 THEIR ATTACKS +" + Math.round(C.teamFallen * n * 100) + "% THIS ROUND"; }   // (FOR THE FALLEN: cardBattleSet3Mult)
    for (const g of who) { if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: g.x, y: g.y, radius: 0.8, color: CARD_BATTLE_TEAM.col, life: 30 });
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: g.x, y: g.y, text: C.teamShield ? "SHIELDED" : C.teamEnergy ? "+" + C.teamEnergy + " ENERGY" : C.name, color: CARD_BATTLE_TEAM.col, size: 13, life: 50, vy: -0.04 }); }
    if (typeof reorderBack === "function") what += reorderBack(_cb, rnd); what += cardWaySay(C); _cb.say = { text: "YOU \u00b7 " + C.name + " \u00b7 " + what, until: _cbF() + 120 }; _cbLogAdd("YOU \u00b7 " + C.name + " \u00b7 " + what, "tactic", C.fx ? { fx: C.fx } : null);
    if (typeof player !== "undefined" && player) cardBattleTacticPop(player, id); if (typeof cardPlayed === "function") cardPlayed(id, "you"); if (typeof teamworkPlayed === "function") teamworkPlayed(_cb, id, rnd, null, C);
    _cbRefresh(); return true;
}
function cardBattleTeamTell(id, on) {   // what letting a TEAM card go over the fight would do (cardBattlePreview; `on`: the one under it, CASH OUT's)
    const C = cardWayCard(id, cardWay(id)); if (!C || !C.team) return null; const one = C.teamOne ? (on && on !== true && _cbSquad().indexOf(on) >= 0 ? on : null) : undefined, why = _cbTeamWhy(id, one);
    if (!why && typeof vaultIs === "function" && vaultIs(C)) return { text: C.name + " \u00b7 " + vaultTell(C, one), ok: "now" };
    if (!why && C.teamOne) return { text: C.name + " \u00b7 " + (typeof unitTypeLabel === "function" ? unitTypeLabel(one) : "IT") + " +" + C.teamEnergy + " ENERGY", ok: "now" };
    return why ? { text: why, ok: "no" } : { text: C.name + " \u00b7 " + (C.teamWinter ? "CARDS BACK FROM THE ICE COST LESS, ALL BATTLE" : C.teamDose ? "YOUR HONEYBANE CARDS TWICE AS STRONG THIS ROUND" : C.teamReorder ? "YOUR NEXT HONEYBANE CARD COMES BACK" : C.cryo ? "A KELVIN+CROSS CARD ON ICE: BACK FREE, TWICE AS STRONG" : C.teamIce ? "PUT A CARD OF YOUR HAND ON ICE" + (C.iceDraw ? ", DRAW " + C.iceDraw : "") : C.teamShield && C.teamAll ? "EVERY HIT ON THEM NOTHING TILL YOUR NEXT ROUND" : C.teamShield ? "EVERY FOLLOWER SHIELDED" : C.teamEnergy ? "EVERY FOLLOWER +" + C.teamEnergy + " ENERGY" : C.teamFast ? "EVERY FOLLOWER WALKS " + C.teamFast + " HEX FARTHER" : C.teamBlast ? "NO SPREAD HIT ON THEM THIS ROUND" : C.teamOverdraft ? "+2 ENERGY NOW, OVER THE CAP \u00b7 DEBT " + Math.min(2, (_cb.debt || 0) + 2) : C.teamPlates ? "LET GO ON ONE WITH PLATES, THEN THE OTHER" : C.teamPace ? "LET GO ON ONE OF YOURS, THEN THE OTHER" : C.teamShoulder ? "BESIDE AN ALLY +" + Math.round(C.teamShoulder * 100) + "% \u00b7 SPREAD +25% TO YOURS" : "THEIR ATTACKS +" + Math.round(C.teamFallen * _cbFallenN() * 100) + "% THIS ROUND"), ok: "now" };
}
// HOLD THE LINE on a blow (js/helpers.js applyDamage): a hit on one of yours that holds its shield, from anything not of your side, does nothing, and the shield is gone. True when it was stopped
function cardBattleTeamShield(target, source, amount) {
    if (!target || !target._cbTeamShield || !(amount > 0) || !source || source === target || (_cbMine(source) && !(_cb.rob && _cb.foes.indexOf(target) >= 0))) return false;   // (a Circuit robot's HOLD THE LINE on its forms: your blows stopped)
    const all = target._cbTeamShield === "all"; if (!all && typeof repStruck === "function") repStruck(target, source, "teamShield"); if (!all) target._cbTeamShield = false; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: all ? "HOUSE RULES" : "HOLD THE LINE", color: CARD_BATTLE_TEAM.col, size: 13, life: 50, vy: -0.04 });
    _cbRefresh(); return true;
}
function _cbOrder(f, kind, id, target) {   // a card dropped in your round: held on its follower
    const say = w => { _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    if (!f || f.dead || !(f.health > 0) || _cbSquad().indexOf(f) < 0) return false;
    if (kind === "shuffle" && cardBattleDeckOn()) return cardBattleShuffle();   // (SHUFFLE: nobody's card, played at once)
    if ((kind === "team" || (kind === "chance" && CARD_CHANCE[id] && CARD_CHANCE[id].team)) && cardBattleDeckOn()) return cardBattleTeam(id, f);   // (A TEAM CARD: the cube's, played at once; CASH OUT on `f`)
    { const g = typeof circuitTutorialLessonGate === "function" ? circuitTutorialLessonGate(f, kind, id) : null; if (g) { _cb.say = { text: g, until: _cbF() + 150 }; _cbRefresh(); return false; } }   // (THE CIRCUIT'S TUTORIAL: the card the Crystal names this turn, js/circuittutorial.js)
    if (_cb.acted.has(f) && f._cbSpeedPt && _cbIsAttack(kind) && !(f._cbExtra > 1) && !(_cb.instAp > 0) && _cb.orders.some(o => o.f === f && _cbIsAttack(o.kind))) return say("ONE ATTACK A TURN \u00b7 ITS SECOND POINT MOVES, BLOCKS OR PLAYS A TACTIC CARD");   // (SPEED: a FAST one's second point is never a second attack)
    if (kind === "block" && cardBattleBlockTired(f)) return say("BLOCKED LAST ROUND \u00b7 IT CANNOT BLOCK TWICE IN A ROW");
    if (_cb.acted.has(f) && f._cbRide > 0 && kind !== "walk" && !(f._cbExtra > f._cbRide) && !(_cb.instAp > 0)) return say("CURRENT RIDER \u00b7 ITS SECOND ORDER IS A MOVE");   // (CURRENT RIDER's free order is a MOVE: THE EQUIP CARDS IN A BATTLE)
    const step = kind === "walk" && !!target && !!target.tile && typeof gearStepOn === "function" && gearStepOn(f, target.x, target.y);   // (RELAY's free step, a hex: no order of its own is spent, js/gearpieces.js)
    if (_cb.acted.has(f) && !step) { if (!_cbSecondOk(f)) return say(kind === "walk" && _cbStepOnly(f) ? "ITS FREE STEP IS 1 HEX" : _cbTurnSay(f)); }   // (FOCUS IS ITS TURN: the playtest, docs/TACTIC-PLAYTEST.md) (one action point a turn, §2.15; a second one, ADRENALINE or DOUBLE TIME, step 5: spent as the order is given, below)
    if (CARD_BATTLE.typed && kind !== "shuffle" && !step) { const W = _cbModsWaiting(f), k = Object.keys(W).find(q => q !== kind); if (k && !W[kind] && _cbLastThing(f)) return say(_cbModsSay(W, k)); }   // (THE PLAYTEST: its last thing would leave the MODIFY cards on another attack to waste)
    if (cardBattleEnergyOn() && cardBattleCost(f, kind, id) > _cbEnCount(f) + _cbEnHandCount(kind)) return say("NEEDS " + cardBattleCost(f, kind, id) + " ENERGY · HAS " + (_cbEnCount(f) + _cbEnHandCount(kind)));   // (ENERGY IN THE HAND; THE HAND PAYS TOO: an attack counts the hand's)
    const card = cardBattleCards(f).find(c => c.kind === kind && ((kind !== "move" && kind !== "chance") || c.id === id)); if (!card) return false; if (!card.ready && !(card.queued && _cbSecondOk(f) && _cb.acted.has(f))) return card.why ? say(card.why) : false;   // (a card already its order may be ordered again on a second action point, step 5)
    let walkPath = null, walkFrom = null;
    if (kind === "walk") { const t = target && target.tile && Number.isFinite(target.x) && Number.isFinite(target.y) ? cardHex(target.x, target.y) : null; if (!t) return say("DROP IT ON A HEX"); walkPath = _cb.lay ? _cbStepPath(f, t[0], t[1]) : null; if (!walkPath) return say(_cbHexMine(f, t) ? CB_HEX_MINE : "OUT OF ITS REACH"); walkFrom = _cbSq(f).slice(); target = { x: t[0], y: t[1], tile: true }; }   // (THE MOVE PREVIEW, 2026-12-23: the path it will take, kept on the order for its arrow and ghost)
    const live = _cb.foes.filter(_cbFoeOk), aimK = kind === "walk" ? "tile" : (() => { const def = typeof cardShapeDef === "function" ? cardShapeDef(f, kind === "chance" ? "basic" : kind, kind === "chance" ? null : id) : null; return def ? cardShapeAim(def) : "foe"; })();
    const fl = kind === "basic" && target && target.isHazardTarget ? target : null;   // (A FLASK IN A BATTLE: a Mage's basic card on it, cardBattleFlask)
    if (fl && !cardBattleFlask(f, fl)) return false;   // (out of its sight it is still its order: a walk toward it, as for an enemy out of reach, _cbFlaskPlay)
    const foe = target && live.indexOf(target) >= 0 ? target : null, grab = kind === "move" && typeof rockGrabWho === "function" ? rockGrabWho(id, foe ? (q => ({ x: q[0], y: q[1] }))(_cbSq(foe)) : target && target.tile ? target : null) : null, inReach = fl ? _cbCanHit(f, fl, "basic", null) : foe ? _cbCanHit(f, foe, kind === "chance" ? "basic" : kind, kind === "chance" ? null : id) : false;
    if (kind === "move" && id === "tongue_grab" && (!grab || grab === f)) return say("DROP IT ON A FRIEND OR AN ENEMY");   // (AMBERLASH: js/rockmoves.js)
    if (foe && (aimK === "foe" || grab) && typeof rockHid === "function" && rockHid(foe)) return say(rockHidSay(foe) + " \u00b7 IT CANNOT BE PICKED");   // (JUST A ROCK, a robot's AMBERLASH: hit it with an area)
    const free2 = !step && _cbFree2Now(f), paid = cardBattleEnergyOn() ? _cbEnPay(f, kind, id) : []; if (paid === null) return say(_cbEnWhy(f, kind, id));   // (paid as the order is given; DOUBLE TIME's second order: nothing)
    let tc = null; if (cardBattleDeckOn() && (kind === "chance" || kind === "shuffle")) { tc = kind === "chance" ? id : kind;   // (BLOCK is the follower's own since 2026-12-11, §9.33: no card of the hand)
        if (!_cbTcSpend(tc)) { _cbEnRefund(f, paid); return say("NOT IN THE HAND"); } }   // (THE DECK: the hand's card leaves the hand as it is held; taken back, it comes back)
    const lock = _cbSpeedOn() && aimK === "tile" && foe && !fl ? (() => { const q = _cbSq(foe), h = cardHex(q[0], q[1]); return { x: h[0], y: h[1], tile: true }; })() : null;   // (BY SPEED, HITS WHO'S THERE: a blast dropped on an enemy keeps the hex it stands on now)
    _cb.orders.push({ f, kind, current: kind === "walk" && typeof passivesCurrent === "function" ? passivesCurrent(f) : 0, walkPath, walkFrom, id: kind === "move" || kind === "chance" ? id : null, target: kind === "walk" ? target : (lock || fl || foe || (aimK === "tile" && target && target.tile ? target : null)), aimK, inReach, paid, tc, free2, grab, at: ++_cbSeq });
    if (step) { gearStepUse(f, _cb.orders[_cb.orders.length - 1]); _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 FREE STEP", until: _cbF() + 90 }; if (_cb.acted.has(f)) _cbAdvance(f); _cbRefresh(); return true; }   // (its own order is still to give, or given)
    if (free2) f._cbFree2--;   // (DOUBLE TIME's free order: spent by this one)
    const second = _cb.acted.has(f); if (second) { if (kind === "walk" && f._cbRide > 0) f._cbRide--; _cbSecondUse(f); } _cb.acted.add(f); _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 ORDER " + _cb.orders.length + " \u00b7 " + card.name, until: _cbF() + 90 };
    if (kind === "walk" && !second && f._cbRideF !== (_cb.fights || 0) && typeof equipBattle === "function" && equipBattle(f, "ride")) {   // CURRENT RIDER: once a battle, its MOVE given, another MOVE ("its tile lights up again", the owner, 2026-12-05)
        f._cbRideF = _cb.fights || 0; f._cbExtra = (f._cbExtra || 0) + 1; f._cbRide = (f._cbRide || 0) + 1; _cb.orders[_cb.orders.length - 1].ride = true; _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 CURRENT RIDER \u00b7 ANOTHER MOVE", until: _cbF() + 120 }; }
    if (kind === "walk" && typeof gearRelay === "function") gearRelay(f, _cb.orders[_cb.orders.length - 1]);   // (RELAY: the next to act has a free step, js/gearpieces.js)
    _cbAdvance(f);
    if (typeof circuitTutorialLessonOrdered === "function") circuitTutorialLessonOrdered(f, kind, id);   // (THE CIRCUIT'S TUTORIAL: the lesson's step done)
    _cbRefresh(); return true;
}
// THE NEXT ONE (the owner, 2026-12-06: "when you've selected a move for a creature, it should automatically go to the next creature who's waiting for an order"): an order given to the one
// shown, the fan shows the next of the squad after it with no order yet (round to the top); when every one has its order, one with an action point still its own (a FAST one's second, DOUBLE
// TIME's); with none, or while the one ordered still has a point and every other has its order, it stays. An order given to another (its plate dragged to move) leaves the one shown as it is.
// The order of looking and the second pass are the agent's, provisional (docs/OPEN-QUESTIONS.md §2-next)
function _cbAdvance(f) {
    const E = _cbEls, shown = E && E.popF ? E.popF : _cb.popPick; if (!planOn() || _cb.playing || !f || (shown && shown !== f)) return;
    const sq = _cbSquad(), n = sq.length, i0 = sq.indexOf(f); if (i0 < 0) return;
    const ok = g => !!g && g !== f && _cbAlive(g) && !_cb.charge.has(g) && !g._cbStunLost;
    let to = null;
    for (let k = 1; k < n && !to; k++) { const g = sq[(i0 + k) % n]; if (ok(g) && !_cb.acted.has(g)) to = g; }   // (the next with no order yet)
    if (!to && !_cbSpent(f)) return;   // (every other has its order: the one ordered keeps the fan while it has a point of its own)
    for (let k = 1; k < n && !to; k++) { const g = sq[(i0 + k) % n]; if (ok(g) && !_cbSpent(g)) to = g; }   // (one with a point still its own)
    if (!to) return; _cb.popPick = to; if (typeof cubeOpenSet === "function") cubeOpenSet(false);
}
function cardBattleUnorder(f) {   // its order taken back (a tap on the held card)
    if (!planOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you") return false; const i = _cb.orders.findIndex(o => o.f === f); if (i < 0) return false;
    const o = _cb.orders[i]; _cbBackToo = []; _cbBackHung(f, o.at || 0, _cbSpotOf(o), false); _cbDropOrder(o);
    if (o.kind === "walk") _cbClashBack(); { const too = _cbBackTooWords(f); if (too) _cb.say = { text: _cbLogName(f) + " \u00b7 UNDONE" + too, until: _cbF() + 150 }; }
    _cbRefresh(); return true;
}
// WHAT HUNG ON IT COMES BACK TOO (the owner, 2026-12-26: "if you do something in a certain order, and then you undo the first ordered follower, it undoes all of them. That interacted with that follower or
// moved in their spot"): one of yours' orders taken back out of the middle of the plan (RESET, or an order's own TAKE BACK) takes with it every order given AFTER it, to another of yours, that depended on it:
// one aimed at that follower, or at the hex it was to stand on; one paid with the discount its FIELD RIG gave; a MOVE onto, or through, a hex it now stays on
// (_cbClashBack). And with each of those what hung on it in turn, its own later orders too when it was a MOVE (they were given from where it was to stand). What was given before it, or has nothing to do with
// it, stays. THE AGENT'S, PROVISIONAL: this list. (UNDO takes the newest back, so nothing can hang on it.)
let _cbBackToo = [];   // (whose orders came back with it, for the words)
function _cbHangs(f, at, spots, own) {   // the orders given after `at` that depend on f, which was to stand on `spots`; own: its own later ones too
    return _cb.orders.filter(w => (w.at || 0) > at && (w.f === f ? own : w.target === f || w.grab === f || (!!w.paid && w.paid.rigDisc && f._cbRigAlly === w.f)
        || (w.kind !== "walk" && !!w.target && !!w.target.tile && spots.indexOf(cardHexKey(w.target.x, w.target.y)) >= 0)));
}
function _cbSpotOf(o) { return o.kind === "walk" && o.target ? [cardHexKey(o.target.x, o.target.y)] : []; }
function _cbBackHung(f, at, spots, own) { for (let g = 32; g > 0; g--) { const w = _cbHangs(f, at, spots, own).pop(); if (!w) return; _cbBackGive(w); } }   // (the newest first)
function _cbBackGive(w) { _cbBackHung(w.f, w.at || 0, _cbSpotOf(w), w.kind === "walk"); if (_cb.orders.indexOf(w) < 0) return; if (_cbBackToo.indexOf(w.f) < 0) _cbBackToo.push(w.f); _cbDropOrder(w); }
function _cbBackTooWords(f) { const L = _cbBackToo.filter(g => g !== f).map(_cbLogName); _cbBackToo = []; return !L.length ? "" : " \u00b7 " + (L.length > 1 ? L.length + " OTHERS" : L[0]) + " TOO"; }   // (short, to stand whole in the banner: their blocks are lit again, and their arrows gone from the floor)
function _cbClashBack() {   // a MOVE onto a hex someone now stays on (_cbPlanSq), after a MOVE was taken back: taken back too, and so on down the line
    for (let again = true; again;) { again = false; for (const w of _cb.orders) { if (w.kind !== "walk" || !w.target || !_cbPlanClash(w)) continue; _cbBackGive(w); again = true;
        _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(w.f) : "IT") + " \u00b7 ITS HEX IS TAKEN AGAIN \u00b7 ORDER TAKEN BACK", until: _cbF() + 120 }; break; } }
}
// RESET (the owner, 2026-12-06: "there should also be a reset button above each follower's roster card, allowing you to redo what they do, and their move gets put last in the queue of all the
// moves of the turn, in which it should always be whichever gets ordered first gets performed first"): in your planning, all of f's that can be taken back one by one is taken back at once,
// the newest first (its orders, cardBattleUnorder's way, and the tactic cards placed on it, cardBattleTcRefund's: a card that gave it a second order after that order), the energy and the
// cards to where they came from; f is shown, to be ordered anew, and an order given now is the queue's last, the queue playing in the order given (cardBattleEndTurn). Energy attached
// to it this round goes back to the hand too (the owner, 2026-12-19: "only return energy that was placed this turn with reset button": THIS ROUND'S ENERGY); what it held before stays. Before
// 2026-12-19 every energy attached stayed. Its button: js/cardfan.js, at its plate's right side, shown too when it has only this round's energy. True when something was taken back
function cardBattleResetUnit(f) {
    if (!planOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you" || !f || !cardBattleResetCan(f)) return false;
    let walked = false, n = 0; _cbBackToo = [];
    { const mine = _cb.orders.filter(o => o.f === f), at = mine.map(o => o.at || 0).concat(_cb.tcPlaced.filter(q => q.f === f && !q.used).map(q => q.at || 0)); if (at.length) _cbBackHung(f, Math.min(...at), [].concat(...mine.map(_cbSpotOf)), false); }   // (WHAT HUNG ON IT COMES BACK TOO: before its own, so each finds things as they were)
    for (let guard = 64; guard > 0; guard--) {   // (each step the newest of its: _cbSeq stamps each order and each tactic card placed)
        const r = cardBattleTcPlaced(f).length ? _cb.tcPlaced.filter(q => q.f === f && !q.used).pop() : null, mine = _cb.orders.filter(o => o.f === f), o = mine.length ? mine[mine.length - 1] : null;
        if (r && (!o || r.ord === o || (r.at || 0) > (o.at || 0)) && cardBattleTcRefund(f, r.id)) { n++; continue; }   // (a tactic card, with the order it gave if it gave one: back to the hand)
        if (o) { if (o.kind === "walk") walked = true; _cbDropOrder(o); n++; continue; }   // (an order: its energy and card back)
        if (r && cardBattleTcRefund(f, r.id)) { n++; continue; }
        break;
    }
    if (typeof habitFetchBack === "function" && habitFetchBack(f)) n++;   // (a DRONE's FETCH: js/habits.js)
    if (walked) _cbClashBack();
    const too = _cbBackTooWords(f), en = _cbEnNwBack(f);   // (THIS ROUND'S ENERGY: what was attached to it this round, back to the hand, once its orders and cards gave theirs back; what it held before stays)
    if (!n && !en) return false;
    _cb.popPick = f; if (typeof cubeOpenSet === "function") cubeOpenSet(false);
    _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + (typeof uniformOn === "function" && uniformOn() ? " \u00b7 UNDONE" : " \u00b7 RESET") + (too ? too : "") + (en && !(too && typeof uniformOn === "function" && uniformOn()) ? " \u00b7 " + en + " ENERGY " + (!_cbEnNwBack.bank ? "TO YOUR " + _cbEnWhere() : _cbEnNwBack.bank === en ? "TO YOUR BANK" : typeof uniformOn === "function" && uniformOn() ? "BACK" : "TO YOUR " + _cbEnWhere() + " AND BANK") : "") + (!too && n && !(en && typeof uniformOn === "function" && uniformOn()) ? typeof uniformOn === "function" && uniformOn() ? " \u00b7 NEXT ORDER GOES LAST" : " \u00b7 ITS NEXT ORDER GOES LAST" : ""), until: _cbF() + 120 }; _cbRefresh(); return true;   // (the uniform screen's banner is narrower: nothing cut off)
}
function _cbDropOrder(o) {   // an order taken out of the plan: its energy and its card back, its action point its own again
    const i = _cb.orders.indexOf(o); if (i < 0) return; _cb.orders.splice(i, 1); const f = o.f; _cbEnRefund(f, o.paid); if (o.relay) gearRelayBack(o); if (o.step) { gearStepBack(o); return; }   // (RELAY: the step it gave goes with it; a step taken back is its own again, js/gearpieces.js)
    if (o.ride && f) { f._cbRideF = null; if (f._cbRide > 0) { f._cbRide--; if (f._cbExtra > 0) f._cbExtra--; } }   // (CURRENT RIDER's MOVE taken back: its free MOVE with it, and it may come again)
    if (o.free2) f._cbFree2 = (f._cbFree2 || 0) + 1; if (o.tc) _cbTcBack(o.tc); if (_cbHasOrder(f)) _cbSecondBack(f); else _cb.acted.delete(f);   // (its second order taken back: the second action point is its own again, step 5)
}
// a MOVE ordered onto a hex someone stands on for the plan (another of yours, or one who was to leave it and now stays)
function _cbPlanClash(w) { const k = cardHexKey(w.target.x, w.target.y), path = (w.walkPath || []).slice(0, -1).map(c => cardHexKey(c[0], c[1]));   // destination, or a hex its path threads (THE MOVE PREVIEW, 2026-12-23: a route through a hex someone was leaving goes back too when they stay)
    for (const [a] of _cb.slots) { if (!a || a === w.f || a.dead || _cb.out.has(a)) continue; const q = _cbSq(a), qk = cardHexKey(q[0], q[1]); if (qk === k || path.indexOf(qk) >= 0) return true; } return false; }
// END TURN IS WAITED FOR (the owner, 2026-12-26, told that the last order started the play-out at once and so could never be undone, and asked: "Wait for END TURN"): with every follower's order given the
// turn stays yours, END TURN the whole gold button (js/battleui.js), until it is pressed; UNDO takes anything back till then. A turn with nothing given and nothing any of yours can do still passes by
// itself. On the uniform battle screen, the players' ("uniform"; true: everywhere); the screen before it plays out at once, as it did (docs/INSTINCT-BATTLES.md §9.2)
function cardBattleEndWaits() { const v = CARD_BATTLE.endWaits; return v === true || (v === "uniform" && typeof uniformOn === "function" && uniformOn()); }
const CARD_BATTLE_END_FIRST = "FIRST: ";
function cardBattleEndEmpty() { return !_cb.orders.length && !_cb.guarded && !_cb.kindled && !(typeof habitFetchedAny === "function" && habitFetchedAny()) && !_cbSquad().some(cardBattleBlockTired) && _cbSquad().some(f => cardBattleCards(f).some(c => c.ready && !c.hand)); }   // (nothing ordered yet, by any that could: END TURN is refused, and since 2027-01-02 not asked about first either, js/battleui.js: the novice's play test, F81)
function cardBattleEndTurn() {   // END TURN: the orders play out, in the order given
    if (typeof cardSetupYours === "function" && cardSetupYours()) return cardSetupDone();   // (SETUP: DONE, on to the planning: js/setupphase.js)
    if (!planOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you") return false;
    if (cardBattleEndEmpty()) {
        // NOTHING ORDERED: REFUSED, AND SAID (the owner, 2026-12-29: "Make sure all the tiles and elements move like the game wants"; found playing the tutorial with a real finger): the
        // uniform screen's END TURN asks "END YOUR TURN?" and its END TURN then did nothing, without a word. The rule stands (a turn is not skipped); the banner now says what to do first:
        // the lesson's own command in the Circuit's tutorial, else a plain one. The words the agent's, PROVISIONAL.
        const L = typeof circuitTutorialLessonHint === "function" ? circuitTutorialLessonHint() : ""; _cb.say = { text: CARD_BATTLE_END_FIRST + (L || "GIVE A FOLLOWER A CARD"), until: _cbF() + 150 }; _cbRefresh(); return false; }   /* (nothing left that any of yours could do, all held inside a FROST MAW, or one that cannot block again: the turn can end all the same, 2026-12-25) */   // (nothing ordered: nothing to play out; a turn is not skipped)
    { const g = typeof circuitTutorialLessonEndGate === "function" ? circuitTutorialLessonEndGate() : null; if (g) { _cb.say = { text: g, until: _cbF() + 150 }; _cbRefresh(); return false; } }   // (THE CIRCUIT'S TUTORIAL: battle 1's lesson of UNDO asks for the MOVE back first)
    if (_cbSpeedOn()) return _cbSpeedStart();   // (BOTH SIDES PLAN: cards first, then both sides by speed)
    _cbBankEnd(); _cbEndStore(); _cbTcPlacedClear();   // (ENERGY FROM INSTINCT: your level's energy into the bank, the link shown; without THE DECK, ENERGY IN THE HAND's card to the one with the least, §2.9; a placed tactic card can no longer be taken back)
    _cb.playing = true; for (const f of _cbSquad()) if (f) _cb.acted.add(f); _cb.popPick = null; _cbNextOrder(); return true;
}
function _cbNextOrder() {
    if (_cbSpeedOn()) { _cbSpeedNext(); return; }   // (BY SPEED: the next slot, either side's)
    _cb.playLoop = true;   // (while the loop runs, _cbAfterAct from an instant card must not start it again)
    while (_cb.orders.length) {
        const o = _cb.orders.shift(), f = o.f; if (!_cbAlive(f) || _cb.out.has(f)) continue;
        _cb.turn = { who: "you", t0: _cbF() }; _cb.acted.delete(f);
        let target = o.target;
        if (o.kind !== "walk" && o.kind !== "block" && o.kind !== "shuffle" && !(o.kind === "chance" && CARD_CHANCE[o.id] && CARD_CHANCE[o.id].self) && o.aimK !== "tile") {
            const live = _cb.foes.filter(_cbFoeOk), rk = o.kind === "chance" ? "basic" : o.kind, rid = o.kind === "chance" ? null : o.id;
            if (!live.length) { _cb.acted.add(f); _cbEnRefund(f, o.paid); continue; }   // (no enemy left to strike: lost, its energy back)
            if (target && target.isHazardTarget) {   // (A FLASK IN A BATTLE: gone off already: lost, its energy back; out of its sight, its turn is the walk toward it, _cbFlaskPlay)
                if (!cardBattleFlask(f, target)) { _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 ITS FLASK IS GONE", until: _cbF() + 90 }; _cb.acted.add(f); _cbEnRefund(f, o.paid); continue; }
            } else if (!target || live.indexOf(target) < 0 || (o.inReach && !_cbCanHit(f, target, rk, rid))) {   // (its target gone, or out of reach when it was in: the nearest in reach, else lost, §6.4.5)
                const can = live.filter(e => _cbCanHit(f, e, rk, rid)); target = can.length ? _cbNearest(f, can) : o.inReach ? null : _cbNearest(f, live);   // (an attack ordered out of reach was a walk toward: it walks toward the nearest left. The agent's, provisional)
                if (!target) { _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + (o.target && live.indexOf(o.target) >= 0 ? " \u00b7 ITS TARGET MOVED OUT OF REACH" : " \u00b7 ITS TARGET IS GONE"), until: _cbF() + 90 }; _cb.acted.add(f); _cbEnRefund(f, o.paid); continue; }   // (lost: its energy back, §2.15; still there but pushed off, by a knockback before its turn: said so)
            }
        }
        if (o.kind === "walk" && target && target.tile && _cb.lay && !_cbStepPath(f, target.x, target.y)) { const short = _cbWalkShort(f, o); if (short) { target = short; _cbLogAdd((typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 " + _cbShortWhy(f, o) + " \u00b7 STOPS SHORT", "you"); } }   // (ITS HEX TAKEN, or its way shut, since it was ordered: as far along its path as it can, as BY SPEED: _cbSpeedOrder; the owner, 2026-12-27)
        _cb.playPaid = o.paid || []; _cb.playFor = f;   // (its cost was paid as the order was given: the card reads as paid for)
        const ok = cardBattlePlay(f, o.kind, o.id, target);   // (_cb.playing: it plays now)
        _cb.playPaid = null; _cb.playFor = null;
        _cb.acted.add(f); if (!_cb.playing) { _cb.playLoop = false; return; }   // (the battle ended under it)
        if (!ok) { _cbEnRefundOnce(f, o.paid); continue; }   // (once: a failed Ultimate gave it back already)
        if (_cb.turn && _cb.turn.who === "act") { _cb.playLoop = false; return; }   // (its turn is on: when it ends, _cbAfterAct brings the next order)
    }
    _cb.playLoop = false; _cb.playing = false; _cb.turn = { who: "you", t0: _cbF() };
    if (!_cb.foes.some(_cbFoeIn)) { _cbRefresh(); return; }
    _cbFoesTurn(false);   // (END TURN ended yours: the enemies')
}
function _cbEnRefundOnce(f, paid) { if (!paid || paid._back) return; paid._back = true; _cbEnRefund(f, paid); }   // (an order's energy given back, never twice)
// ── BOTH SIDES PLAN, THEN SPEED PLAYS THE ROUND OUT (the owner, 2026-12-07, docs/INSTINCT-BATTLES.md §9.29: "each player selects the turn, selects what their creatures are going to do, and then
// speed dictates how things play out during the turn"; asked: "A coin flip", "Up at the round's start", nothing of the other's plan shown; then "Cards first", "It's an attack if able and a movement
// if not", a target that moved "75% to hit", spreads "Hits who's there"; the look: "Don't draft, configure the scene. Will make it pretty later"). With CARD_BATTLE.speedRound (on with the planned
// turn, so wherever Instinct is; off, the order before it: your round, then the enemies'):
//   THE PLAN      at the round's start, before you plan, each enemy (a robot's form too) picks whom it goes for (THE FOCUS, else THE FRONT LINE) and rolls for a block (_cbFoePlan); nothing of it
//                 is shown. You plan as before (THE PLANNED TURN), your tactic cards and the cube's options taking effect as they are placed.
//   CARDS FIRST   END TURN: every BLOCK ordered goes up, and each enemy whose roll was a block blocks (its odds read now, so HOUSE EDGE played in your planning counts), before anyone acts. A lure or
//                 BAIT placed in your planning outranks an enemy's plan; SMOKE STEP hides from it.
//   BY SPEED      then one at a time across both sides, the fastest first (cardBattleSpeedOf: its lasting pace, as the roster's tier reads it); a tie, a coin flip (the battle's dice, _cbRnd). A
//                 follower plays its orders at its slot (an act-twice card's two, one after the other); an enemy does its plan; one whose plan was a block has had its turn.
//   ATTACK, ELSE MOVE  at its slot it attacks its target if it can from where it stands; if not it walks toward it (MOVE NOW, ATTACK LATER, §2.39), the attack not made and its energy back.
//                 Its target gone, the nearest in reach, else lost (§6.4.5, as before).
//   A MOVED TARGET     one that has left the hex it stood on when the play-out began (its own MOVE, a push, a pull, a swap) and is still in reach: the ATTACKER'S INTELLIGENCE to hit
//                 (cardBattleIntel: its form's, js/evolution.js INTELLIGENCE; the owner, 2026-12-19, superseding the flat 75%, which is kept as CARD_BATTLE.speedHit for a body with no
//                 form of a follower's), rolled at the slot; a miss lands nothing on it (no damage, status or push: cardBattleMissed) and says MISS. A spread, a blast, a ring: whoever
//                 stands in it when it goes off, no roll; a blast dropped on an enemy keeps the hex the enemy stood on when it was ordered.
//   PASSING BY         (the owner, 2026-12-19: "one follower moves past another follower who is targeting it. The fact that it moved positions doesn't mean that it can't be hit"; asked,
//                 "Moved or passing by". HOW IT IS JUDGED IS THE AGENT'S READING, TO CONFIRM.) A BASIC hit (a follower's order, with a tactic card's twist or not; a robot form's bite)
//                 whose one target is OUT of reach at its slot, but which could have been hit this round from where the attacker stands NOW, on the hex it stood on as the play-out began
//                 or on any hex of its way since (a walk's every hex, a push's or pull's every hex: _cb.trail; reach, walls and sight judged as for any hit, to that hex: _cbPassing): the
//                 attack is made, no walk. It rolls the attacker's INTELLIGENCE; a hit lands its basic hit on the target where it now stands (struck by the battle, as HANDOFF's is:
//                 _cbPassTick; the attacker holds still), a miss is the usual miss; its energy is spent either way. Never in reach this round: the walk toward it, as before. A Secondary
//                 or an Ultimate at one target out of reach keeps the old rule (a walk, its energy back): their blows are their own code's, not yet struck from afar.
//   THE ROUND'S END    a fighter's statuses that hamper its own turn count down after its slot (so one put on it after it acted still costs it its next); the rest at the round's end, with the
//                 hand's discard, the other elements' energy, the serum, the areas' bites, the Ultimates' fields and Instinct's choice, as when the enemies' turn began and ended before.
// THE AGENT'S, PROVISIONAL (docs/OPEN-QUESTIONS.md §2-speed): what counts as moved; the order by the lasting pace (a slow or a haste does not change it); an act-twice follower's two at one slot;
// an attack that walks instead gives its energy back; an Ultimate out of reach walks; a MOVE onto a hex not yet left is refused; a stun after it was ordered loses its turn, its energy back; the strip.
CARD_BATTLE.speedRound = CARD_BATTLE.plan;
CARD_BATTLE.speedHit = 0.75;   // (the owner: "that shot has a 75% chance to hit"; since 2026-12-19 only for an attacker with no INTELLIGENCE, a body that is no follower)
CARD_BATTLE.passBeat = 12;   // (frames before a passing blow lands; the agent's)
_cb.foePlan = new Map(); _cb.sq = []; _cb.sqAll = []; _cb.slot = null; _cb.sq0 = null; _cb.miss = null; _cb.chain = null; _cb.ticked = new Set(); _cb.trail = null; _cb.pass = null;
// INTELLIGENCE: an attacker's chance to hit one target that moved or passes by, 0..1 (its form's; an egg's; else the flat chance)
function cardBattleIntel(u) { const v = typeof intelligenceOf === "function" ? intelligenceOf(u) : null; return v === null || !(v >= 0) ? CARD_BATTLE.speedHit : v; }
// ACCURACY (the owner, 2026-12-19: "Accuracy being rolled every time an attack is hit or used, and intelligence being calculated when a character moves"; "Single-target only", "Both rolls"):
//   an attacker's chance to land a SINGLE-TARGET attack at all, rolled at its slot with the battle's dice, before INTELLIGENCE (js/evolution.js ACCURACY: its form's tier; an egg's; a body that is
//   no follower: 1, never rolled; 100%, never rolled either, so it takes no die). A miss: nothing of the attack lands, on its target or on anyone (no damage, status, push; CONSUME swallows no
//   one, TOXIC THREAD poisons no one, TAPROOT roots no one), MISS over it, "MISSES (96%)" in the log; its energy and its card are spent. A moved target: ACCURACY first, then INTELLIGENCE; the
//   log says which (MISSES (93%), or MISSES (IT MOVED · 65%)). FOCUS (and SURE THING's ×3, which is a FOCUS): neither rolled. Only BY SPEED (the planned turn, the game's); ?instinct=off rolls neither.
function cardBattleAcc(u) { const v = typeof accuracyOf === "function" ? accuracyOf(u) : null; return v === null || !(v >= 0) ? 1 : v; }
// A SINGLE-TARGET ATTACK: aimed at one enemy and striking only it. A basic hit of one (Rotshard's CORRODE SHOT too: its armour-eating round it is no blow of its own); CONSUME; TOXIC THREAD, TAPROOT.
// Never rolled: a spread Secondary (every Secondary but these and GROUND's and SEEDFALL), a chain (CHAIN LIGHTNING), a line, a fan, a cone, a blast, a ring, a field, a swallow of more than one,
// a self or ally move (the agent's reading of "Single-target only", docs/COMBAT.md §12)
const CARD_ACC_KINDS = { one: true, swap: true, thread: true, root: true };
function cardBattleSingle(u, kind, id) {
    if (!u || (kind !== "basic" && kind !== "move" && kind !== "ult")) return false;
    if (kind === "move" && cardBattleSpreadOn(u, id)) return false;
    const d = typeof cardShapeDef === "function" ? cardShapeDef(u, kind, id) : null; if (!d) return kind === "basic";
    return !!CARD_ACC_KINDS[d.kind] && !d.self && !d.round && !d.behind && !d.all;
}
// THE ROLLS of one attack at `t` (a follower's order or a robot form's bite, the same code): its miss, or null
function _cbModFlag(u, kind, flag) {   // a MODIFY card's flag on u's attack of `kind`: placed (yours), on it now (a robot form's), or the old single twist
    if (!u) return false;
    if (u._cbModsOn && u._cbModsOn.some(C => C[flag])) return true;
    if (u._cbMods && u._cbMods.some(m => m.on === kind && m.C[flag])) return true;
    return !!(u._cbModHold && u._cbMod && u._cbMod[flag] && kind === "basic");
}
function _cbModMost(u, kind, flag) {   // the most of that flag on it (PLANTED FEET: 1 hex, OVERLOADED 2)
    if (!u) return 0; let n = 0; const see = C => { if (C && C[flag] > n) n = +C[flag]; }; if (u._cbModsOn) u._cbModsOn.forEach(see); if (u._cbMods) u._cbMods.forEach(m => { if (m.on === kind) see(m.C); }); if (u._cbModHold && kind === "basic") see(u._cbMod); return n;
}
function _cbRolls(u, t, single, moved, pass, kind) {
    if (!u || !t || u._cbFocus > 1 || u._cbSteady || (typeof gearSure === "function" && gearSure(u)) || (typeof teamworkSure === "function" && teamworkSure(u))) return null;   // (FOCUS, and STEADY: its next attack cannot miss; ONE SHOT, gear: js/gearpieces.js)
    if (t.burning > 0 && _cbModFlag(u, kind || "basic", "seek")) return null;   // (HEAT SEEKER: a BURNING enemy cannot be missed)
    if (typeof gearNoShowRoll === "function" && gearNoShowRoll(u, t)) return { by: u, t, said: false, p: 0, acc: true, whole: !!single, pass: !!pass, noShow: true };   // (NO SHOW, gear: the first attack on it each battle)
    // THE PROS/CONS SET (2026-12-22): DEAD RECKONING caps ACCURACY at 85% and skips INTELLIGENCE; HAIR TRIGGER -10 ACCURACY; THIN AIR -10 single-target
    // ACCURACY both sides; SIGHTLINE's Basic cannot miss ACCURACY (INTELLIGENCE still rolls). FOCUS above skips both, as before.
    const dead = _cbModFlag(u, kind || "basic", "deadReck"), sight = kind === "basic" && u._cbSightR === _cb.round;
    const ps = typeof passivesRolls === "function" ? passivesRolls(u, t, moved) : { force: false, skip: false };   // (PERMAFROST AIM / SPLIT ATTENTION, js/passives.js)
    if (single && !sight) { let pa = cardBattleAcc(u); if (typeof diceKitAccCut === "function") pa -= diceKitAccCut(t);   /* (HALF BURIED) */ if (_cbResKey() === "thin_air") pa -= 0.10; if (typeof coAim === "function") pa += coAim(u, kind);   /* (CALIBRATE: js/companycards.js) */ if (typeof cardHazeCut === "function") pa -= cardHazeCut();   /* (SMOKE BOMB) */ if (typeof gearHideCut === "function") pa -= gearHideCut(t);   /* (HARD TO FIND, gear) */ if (u._cbHairR === _cb.round && u._cbHairOk !== _cb.round) pa -= 0.10; if (dead) pa = Math.min(pa, 0.85); pa = Math.max(0, Math.min(1, pa));
        if (pa < 1 && !(_cbRnd() < pa)) { if (typeof passivesMissed === "function") passivesMissed(u, t); return { by: u, t, said: false, p: pa, acc: true, whole: true, pass: !!pass }; } }
    if ((moved || ps.force) && !dead && !ps.skip) { const pc = cardBattleIntel(u); if (!(_cbRnd() < pc)) { if (typeof passivesMissed === "function") passivesMissed(u, t); return { by: u, t, said: false, p: pc, whole: !!single, pass: !!pass }; } }
    return null;
}
// CHAINS ROLL ACCURACY AT EACH LINK (the owner, 2026-12-19: "Roll each link"; docs/COMBAT.md §12.2): a chain attack (its shape's kind "chain": THUNDERHEAD's CHAIN LIGHTNING, SONIC ROLL,
// SHOCK ZAP, CAPACITOR DISCHARGE, ARC VOLLEY, PINBALL, any Ultimate laid as a chain) rolls its attacker's ACCURACY for each enemy it reaches, its first target too, once each, as the chain reaches
// it (_cb.chain, made at its slot: yours in _cbSpeedOrder, a robot form's bite in _cbFoeTurn). A miss skips that enemy alone (MISS over it, "MISSES (90%) · THE CHAIN GOES ON" in the log; no damage,
// status or push on it) and the chain goes on to the next as it would have. INTELLIGENCE is not rolled per link (a chain is not single-target); a moved first target keeps its own roll as before.
// FOCUS: no roll. A 100% form takes no die. BY SPEED only, as ACCURACY.
function cardBattleChain(u, kind, id) { if (!u || (kind !== "basic" && kind !== "move" && kind !== "ult")) return false; const d = typeof cardShapeDef === "function" ? cardShapeDef(u, kind, id) : null; return !!d && d.kind === "chain"; }
function _cbChainArm(u, kind, id) { const p = Math.max(0, Math.min(1, cardBattleAcc(u) + (typeof coAim === "function" ? coAim(u, kind) : 0) - (typeof cardHazeCut === "function" ? cardHazeCut() : 0)));   /* (CALIBRATE, SMOKE BOMB: each link too) */ _cb.chain = u && !(u._cbFocus > 1 || u._cbSteady || (typeof gearSure === "function" && gearSure(u)) || (typeof teamworkSure === "function" && teamworkSure(u))) && (p < 1 || (typeof gearHideAny === "function" && gearHideAny(u))) && cardBattleChain(u, kind, id) ? { by: u, p, kind, rolled: new Map() } : null; }
function _cbChainMiss(t) {   // a link of the chain in play reaches `t`: its roll (made once), true on a miss
    const K = _cb.chain; if (!K || !t || _cb.phase !== "on" || t === K.by || t.dead) return false;
    if (!(_cbMine(K.by) ? _cb.foes.indexOf(t) >= 0 : !!_cb.squad && _cb.squad.indexOf(t) >= 0)) return false;
    const T = _cb.turn; if (T && T.who === "act" && T.f === K.by && T.shape && T.shape.maskSet && !T.shape.maskSet.has(t)) return false;   // (only what its shape reaches)
    let m = K.rolled.get(t); if (m !== undefined) return m; m = !(t.burning > 0 && _cbModFlag(K.by, K.kind || "basic", "seek")) && !(_cbRnd() < (K.pt = K.p - (typeof gearHideCut === "function" ? gearHideCut(t) : 0)) || K.pt >= 1); K.rolled.set(t, m);
    if (m) { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "MISS", color: "#cfd8e3", life: 70, vy: -0.05, size: 12 });
        _cbLogAdd(_cbLogName(K.by) + " \u2192 " + _cbLogName(t) + " \u00b7 MISSES (" + _cbPct(Math.max(0, K.pt)) + ") \u00b7 THE CHAIN GOES ON", _cbMine(K.by) ? "you" : "foe"); }
    return m;
}
function cardBattleChainRolls() { const K = _cb.chain; return K ? [...K.rolled].map(([t, m]) => ({ t, miss: m })) : []; }   // (the links rolled so far this attack: the tests)
// is `t` spared by the miss in play: the one it was aimed at, and for a single-target attack anyone on the other side (a splash of it, a status of it)
function _cbMissOn(t) {
    if (_cbChainMiss(t)) return true;   // (a chain's link that missed, 2026-12-19)
    if (t && _cb.phase === "on" && typeof gearNoShowOn === "function" && gearNoShowOn(t)) return true;   // (NO SHOW, gear: its part of the first attack on it: js/gearpieces.js)
    const M = _cb.miss; if (!M || !t || _cb.phase !== "on") return false; if (M.t === t) return true; if (!M.whole || t === M.by) return false;
    return _cbMine(M.by) ? _cb.foes.indexOf(t) >= 0 : !!_cb.squad && _cb.squad.indexOf(t) >= 0;
}
// its whole attack missed (a single-target Secondary or Ultimate: not fired at all, js/cardbattle.js cardBattlePlay)
function _cbWhiffs(f) { const M = _cb.miss; return !!M && !!M.whole && M.by === f && _cb.phase === "on"; }
function _cbPct(p) { return Math.round(p * 100) + "%"; }
// THE WAY A BODY WENT THIS ROUND: the hex it stood on as the play-out began, then each hex it walked, was pushed or pulled onto (made at END TURN, added to only while the round plays out)
function _cbTrailAdd(u, x, y) { const L = _cb.playing && _cb.trail ? _cb.trail.get(u) : null; if (!L) return; const prev = L[L.length - 1]; if (L.length < 64) L.push([x, y]); _cbCatchwireCheck(u, x, y, prev); }
// CATCHWIRE (2026-12-22): till its next turn, the first enemy passing through a hex beside the blocker takes its basic hit, INTELLIGENCE rolled,
// once, then the wire is spent (a miss spends it too). Read off the movement trail, so a walk and a push/pull through the wire hex both count;
// standing beside it, or starting beside it and moving within the ring, does not. Ranged and area attacks never touch it.
function _cbCatchwireCheck(u, x, y, prev) {
    if (_cb.wireBusy || !_cb.playing || !u || u.dead || _cb.foes.indexOf(u) < 0) return;
    for (const b of _cbSquad()) {
        if (!b || b === u || !b._cbCatchwire || !b._cbBlock || !_cbAlive(b)) continue;
        const q = _cbSq(b); if (Math.hypot(x - q[0], y - q[1]) > 1.05) continue;   // not a hex beside it
        if (prev && Math.hypot(prev[0] - q[0], prev[1] - q[1]) <= 1.05) continue;   // already beside it: not passing in
        b._cbCatchwire = false; _cb.wireBusy = true;
        try {
            const p = cardBattleIntel(b);
            if (!(_cbRnd() < p)) { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y, text: "CATCHWIRE · MISS", color: "#cfd8e3", life: 60, vy: -0.04 });
                _cbLogAdd(_cbLogName(b) + " \u00b7 CATCHWIRE \u00b7 " + _cbLogName(u) + " SLIPS THE WIRE (" + _cbPct(p) + ")", "you"); }
            else { const hit = _cbBasicOf(b);
                if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y, text: "CATCHWIRE", color: "#c07bff", size: 13, life: 55, vy: -0.04 });
                _cbLogAdd(_cbLogName(b) + " \u00b7 CATCHWIRE \u00b7 " + _cbLogName(u) + " TAKES ITS BASIC HIT AS IT PASSES (" + _cbPct(p) + ")", "you");
                if (typeof applyDamage === "function") applyDamage(u, hit.amount, b, null, false, false, hit.hit); }
        } finally { _cb.wireBusy = false; }
        _cbRefresh(); return;
    }
}
// PASSING BY FOR EVERY SINGLE-TARGET ATTACK (the owner, 2026-12-20: "Yes, all single-target"; docs/TACTIC-VETTING.md, "More open questions answered"): a single-target Secondary or Ultimate
// (cardBattleSingle: TOXIC THREAD, TAPROOT, CONSUME today; a spread Secondary is never one) whose target is out of its reach at the slot but passed through it this round: cast from where its
// attacker stands, no walk, its energy spent; ACCURACY then INTELLIGENCE, as for a moved target; on a hit its own code strikes the target where it now stands (cardBattlePassCast lets the shape
// be laid on it from afar: js/cardshapes.js cardShapeFor, js/techsecond.js techSecondShape). Both sides (a robot's form's cast: _cbFoeCast). Not in reach on its way either: the walk, as before.
function _cbPassAt(u, t, kind, id) {
    if (!_cb.lay || !u || !t || !cardBattleSingle(u, kind, id)) return false;
    const k = kind === "ult" ? "_ult" : kind; if (kind === "ult" && !(cardUltDef(u) || {}).reach) return false;
    return !_cbCanHit(u, t, k, id) && _cbPassing(u, t, k, id);
}
function cardBattlePassCast(f, t) { const P = _cb.pass; return !!P && !!P.cast && P.by === f && P.t === t && _cb.phase === "on"; }   // (the shape of f's cast may be laid on t from afar: PASSING BY, 2026-12-20)
// PASSING BY: could `u`, from where it stands now, have hit `t` this round on a hex `t` stood on or passed (its start, its way)?
function _cbPassing(u, t, kind, id) {
    const L = _cb.trail && u && t ? _cb.trail.get(t) : null; if (!L) return false; const s = _cbSq(u);
    for (let i = 0; i < L.length; i++) if (_cbHitsFrom(s[0], s[1], u, t, kind, id, L[i])) return true;
    return false;
}
// a passing blow's turn (a follower's or a robot form's): after a beat it faces its target and, on a hit, its basic hit lands there; on a miss, MISS. Once.
function _cbPassTick(T, u, f0) {
    const P = T.pass; if (!P || P.done || f0 - T.t0 < CARD_BATTLE.passBeat) return; P.done = true;
    const t = P.t; if (!u || u.dead || !t || t.dead) { if (!T.hit) T.hit = f0; return; }
    { const dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy); if (d > 1e-6) { u.dirX = dx / d; u.dirY = dy / d; } }
    if (_cb.miss && _cb.miss.t === t) { _cbMissSay(); if (!T.hit) T.hit = f0; return; }
    _cbLogAdd(_cbLogName(u) + " \u2192 " + _cbLogName(t) + " \u00b7 HITS AS IT PASSES (" + _cbPct(P.p) + ")", _cbMine(u) ? "you" : "foe");
    const b = _cbBasicOf(u); P.now = true;
    try { if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: t.x, y: t.y, color: "#ffd9a0", radius: 0.7, life: 16 });
        if (typeof applyDamage === "function") applyDamage(t, b.amount, u, null, false, false, b.hit); } finally { P.now = false; }
    if (!T.hit) T.hit = f0;
}
function _cbSpeedOn() { return !!CARD_BATTLE.speedRound && planOn(); }
function cardBattleSpeedRound() { return _cbSpeedOn(); }
function cardBattleSpeedOf(u) { if (!u) return 0; const fd = u.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[u.evolved] : null; return (u.baseMoveSpeed || u.moveSpeed || 0) * (u.paceMult > 0 ? u.paceMult : 1) * _cbFormPace(fd) * (typeof passivesPace === "function" ? passivesPace(u) : 1); }   // (its lasting pace: cardBattleSpeedTier's; and RUNNING CURRENT, js/passives.js)
// THE SPEED CARDS (the card audit of 2026-12-21, the owner: "Act earlier in the round"): the order's tier (SLOW 0, NORMAL 1, FAST 2, by its lasting pace, cardBattleSpeedTier's lines) and what its cards
// add (js/cards.js equipSpeedEdge: a big one a tier up, a small one a tie won; VOLTAGE FIELD's ties): the round is ordered by the tier, then the pace, then a tie won, then the coin. With no card it is the
// order as before (the tier follows the pace). A robot's form is read the same, should it wear one. Only the order: its hexes stay its pace's.
function _cbTierN(u) { const t = cardBattleSpeedTier(u); return t === "FAST" ? 2 : t === "NORMAL" ? 1 : 0; }
function cardBattleSpeedEdge(u) { return typeof equipSpeedEdge === "function" ? equipSpeedEdge(u) : { tie: false, tier: 0 }; }
function cardBattleSpeedOrder() { return _cb.sqAll.map(s => ({ n: s.n, u: s.u, side: s.side, now: s === _cb.slot, done: !!s.done, word: s.word || null, pace: !!s.pace })); }   // (pace: PACE TRADE, 2026-12-22, marked on the strip)   // (the round's order, shown only while it plays out)
// WHERE ONE STANDS IN THE ROUND'S ORDER, and two of them compared (under 0: p goes before q; 0: a tie, the coin's). One rule for the round itself (_cbSpeedStart) and for the squad's own order on its
// tiles (cardBattleSquadOrder): THE SPEED CARDS (2026-12-21) a tier up, a tie won; HAIR TRIGGER first, LATE BLOOM last (2026-12-22: ahead of / behind speed). RUNNING CURRENT, the Electro Skink's pace by its energy, is in cardBattleSpeedOf
function _cbSpeedKey(s) {
    s.sp = Math.round(cardBattleSpeedOf(s.u) * 1e6) / 1e6; const E = cardBattleSpeedEdge(s.u); s.tier = _cbTierN(s.u) + E.tier; s.tie = E.tie ? 1 : 0; s.up = E.tier;
    s.ord = s.u._cbHairR === _cb.round ? -1 : s.u._cbLateR === _cb.round ? 1 : 0; return s;   // (a robot's form too, since SETUP's cards are its: js/circuitcards.js circuitSetupAlso)
}
function _cbSpeedCmp(p, q) { return p.ord - q.ord || q.tier - p.tier || q.sp - p.sp || q.tie - p.tie; }
// YOUR SQUAD'S ORDER (the owner, 2026-12-27: "a speed tier list [...] they'll also be placed in the right order"): your
// followers still up, first to act first: { u, n (its number; two in a tie have the same one), same (it is in a tie: the coin is tossed as the round plays out), tier (0 SLOW, 1 NORMAL, 2 FAST, as its cards
// make it for the order), up (the tiers its cards add) }. Yours alone: where the enemies come between is not told while you plan (docs/INSTINCT-BATTLES.md §9.29). As the round plays out, in the places the
// round gave them (the coin's, ECHO STEP's). Not told where the order is not by speed (?instinct=off). It only reads: no dice of the battle's are rolled for it
function _cbPaceBlocks(u) { return _cb.orders.some(o => o.f === u && o.kind === "block"); }   // (PACE TRADE from SETUP: shown in the order as soon as it is played, till one of the two is told to BLOCK)
function cardBattleSquadOrder() {
    if (!_cbSpeedOn() || !_cb || !_cb.squad) return [];
    const L = _cbSquad().filter(f => _cbAlive(f)).map(u => _cbSpeedKey({ u, side: "you" })); L.sort(_cbSpeedCmp);
    const at = u => L.findIndex(s => s.u === u), acts = u => _cb.orders.some(o => o.f === u && o.kind !== "block");
    for (const s of L) s.k = 0; for (let i = 1; i < L.length; i++) L[i].k = _cbSpeedCmp(L[i - 1], L[i]) ? i : L[i - 1].k;
    L.forEach((s, i) => { s.n = s.k + 1; s.same = L.some((q, j) => j !== i && q.k === s.k); });
    const swap = (i, j) => { const a = L[i], b = L[j], n = a.n, m = a.same; a.n = b.n; a.same = b.same; b.n = n; b.same = m; L[i] = b; L[j] = a; };
    if (_cb.playing && _cb.sqAll.length) {   // (the round's own places)
        const done = []; for (const s of _cb.sqAll) if (s.side === "you" && done.indexOf(s.u) < 0 && at(s.u) >= 0) done.push(s.u);
        const seats = L.map((s, i) => i).filter(i => done.indexOf(L[i].u) >= 0), who = done.map(u => L[at(u)]); seats.forEach((i, k) => { L[i] = who[k]; }); L.forEach((s, i) => { s.n = i + 1; s.same = false; });
    } else for (const [a, b, s] of (_cb.pace || [])) { const i = at(a), j = at(b); if (i >= 0 && j >= 0 && i !== j && (s ? !_cbPaceBlocks(a) && !_cbPaceBlocks(b) : acts(a) && acts(b))) swap(i, j); }   // (PACE TRADE, placed: the two trade places)
    return L.map(s => ({ u: s.u, n: s.n, same: s.same, tier: s.tier, up: s.up }));
}
function _cbSpeedClear() { _cb.setup = null; _cb.moveWait = []; _cb.foePlan = new Map(); _cb.sq = []; _cb.sqAll = []; _cb.slot = null; _cb.sq0 = null; _cb.miss = null; _cb.chain = null; _cb.ticked = new Set(); _cb.trail = null; _cb.pass = null; }
// THE ROUND'S ORDER, BOTH SIDES (the owner, 2027-01-01: "easier to understand who is going first in the battle and who goes after who"; asked whether the enemy's places show while you plan: "Yes, show the order";
// this replaces §9.29's "nothing of the opponent's plan is shown" for the ORDER alone: what each enemy will do stays secret): everyone still up, first to act first: { u, side, same (a tie with the one before it:
// the coin is tossed as the round plays out), now, done }. While it plays out, the round's own places. It only reads
function cardBattleRoundOrder() {
    if (!_cb || _cb.phase !== "on" || !_cbSpeedOn()) return [];
    if (_cb.playing && _cb.sqAll.length) return _cb.sqAll.map(s => ({ u: s.u, side: s.side, same: false, now: s === _cb.slot, done: !!s.done || (s.side === "foe" ? !_cbFoeOk(s.u) : !_cbAlive(s.u)) }));
    const L = _cbSquad().filter(f => f && _cbAlive(f)).map(u => _cbSpeedKey({ u, side: "you" })).concat(_cb.foes.filter(a => _cbFoeOk(a) && !a.showcaseDummy).map(u => _cbSpeedKey({ u, side: "foe" }))); L.sort(_cbSpeedCmp);
    const at = u => L.findIndex(s => s.u === u), acts = u => _cb.orders.some(o => o.f === u && o.kind !== "block"), out = L.map((s, i) => ({ u: s.u, side: s.side, same: i > 0 && !_cbSpeedCmp(L[i - 1], s), now: false, done: false }));
    for (const [a, b, s] of (_cb.pace || [])) { const i = at(a), j = at(b); if (i >= 0 && j >= 0 && i !== j && (s ? !_cbPaceBlocks(a) && !_cbPaceBlocks(b) : acts(a) && acts(b))) { const u = out[i].u; out[i].u = out[j].u; out[j].u = u; const w = L[i]; L[i] = L[j]; L[j] = w; } }   // (PACE TRADE, placed)
    return out;
}
function _cbFoePreyOk(a, t) { return !!t && !t.dead && !(t.health <= 0) && !t._swallowedBy && !t.untargetable && !(typeof rockHid === "function" && rockHid(t)) && (typeof circuitFoePrey !== "function" || circuitFoePrey(a, t)) && _cbSmokeOk(a, t); }
// NONE HELD (2026-12-21; the owner: in a fight with the ICE CARRIER "it'll like freeze up [...] the turns are skipping"): one of yours held inside a robot's form (its FROST MAW's ABSOLUTE ZERO, a
// CONSUME) or out of reach of a blow (untargetable) is no prey: a form that went for it waited out its whole turn, foeMax, 3.5 s of nothing, its blow never landing (docs/CARD-BATTLES.md §2.52)
function _cbFoePlan() {   // THE PLAN: each enemy's, unseen
    _cb.foePlan = new Map(); const ours = _cbSquad(); if (typeof player !== "undefined" && player && !player.dead && !(typeof hudSlim === "function" && hudSlim())) ours.push(player);
    for (const a of _cb.foes) { if (!_cbFoeOk(a) || a.showcaseDummy) continue;
        const live = ours.filter(t => _cbFoePreyOk(a, t)), prey = _cbGrudge(a, live) || (_cb.lay ? _cbFront(a, live) : _cbNearest(a, live));
        _cb.foePlan.set(a, { prey: prey || null, u: CARD_BATTLE.foeBlock.on ? _cbRnd() : 1, block: false }); }
    if (typeof circuitCardsPlan === "function") circuitCardsPlan();   // (A CIRCUIT ROBOT: its draw and its cards, planned with its forms, js/circuitcards.js)
}
function _cbMovedSince(t) { const M = _cb.sq0; if (!M || !t || !M.has(t)) return false; const q = _cbSq(t); return cardHexKey(q[0], q[1]) !== M.get(t); }   // (A MOVED TARGET: off the hex it stood on as the play-out began)
// a blow on `t` from the one that missed it (js/helpers.js applyDamage, after BLIND's): it lands nothing; MISS said once
function cardBattleMissed(t, source) {
    const M = _cb.miss, P = _cb.pass, K = _cb.chain; if (_cb.phase !== "on" || !t || !source) return false;
    const s = source.by && !source.isFollower ? source.by : source, who = hitSource(s); if (!M && !P && !K) return Array.isArray(t.cards) && typeof gearNoShowOn === "function" && gearNoShowOn(t, who);   // (NO SHOW, gear: js/gearpieces.js)
    if (K && who === K.by && _cbChainMiss(t)) return true;   /* (A CHAIN'S LINK, rolled on its own, 2026-12-19) */
    if (P && who === P.by && !P.now) return true;   /* (PASSING BY: its one blow is the battle's, _cbPassTick; none of its own lands in that turn) */
    if (!M || who !== M.by || !_cbMissOn(t)) return Array.isArray(t.cards) && typeof gearNoShowOn === "function" && gearNoShowOn(t, who);
    _cbMissSay(); return true;
}
function _cbMissSay() {
    const M = _cb.miss; if (!M || M.said) return; M.said = true; if (typeof repMiss === "function") repMiss(M.by, M.t);
    if (typeof floatingTexts !== "undefined" && M.t) floatingTexts.push({ world: true, x: M.t.x, y: M.t.y, text: M.noShow ? "NO SHOW" : M.acc ? "MISS" : "MISS · IT MOVED", color: "#cfd8e3", life: 70, vy: -0.05, size: 12 });   /* (ACCURACY's: the plain MISS, drawn large and white) */
    _cbLogAdd(_cbLogName(M.by) + " → " + _cbLogName(M.t) + (M.noShow ? " · NO SHOW" : "") + " · MISSES" + (M.noShow ? "" : " (" + (M.acc ? _cbPct(M.p) : (M.pass ? "IT PASSED" : "IT MOVED") + (M.p >= 0 ? " · " + _cbPct(M.p) : "")) + ")"), _cbMine(M.by) ? "you" : "foe");
}
function _cbSpeedStart() {   // END TURN: CARDS FIRST, then BY SPEED
    if (!planOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you") return false;
    _cbReadReset(); _cbRead.recap = null; _cbReadFaceCollect();   // face-down tokens emerge from each icon as combat initiates
    if (typeof repPlan === "function") repPlan();   // (the cards placed, before SAVE and REFILL move them: js/reputation.js)
    if (typeof habitPlanOver === "function") habitPlanOver(_cb); _cb.fetch = null; _cbBankEnd(); _cbEndStore(); if (typeof gearReceipt === "function") gearReceipt();   /* (RETURN RECEIPT, gear: js/gearpieces.js) */ _cbTcPlacedClear(); cardSave(_cb); if (_cb.rob) cardSave(_cb.rob); if (typeof habitReturn === "function") { habitReturn(_cb); if (_cb.rob) habitReturn(_cb.rob); habitSoakNow(); }   /* (THE SPECIES' HABITS: js/habits.js) */   // (SAVE: js/cardburn.js; A FRESH HAND EVERY ROUND: your hand's energy to your bank)   // (as END TURN before: ENERGY FROM INSTINCT into the bank, the link shown; a placed tactic card can no longer be taken back)
    if (typeof diceKitPlan === "function") diceKitPlan();   // (each one's kind of order this round: STANDING ORDER, SHUT LID, CALM FIRST)
    _cb.moveWait = []; _cb.playing = true; if (typeof comboPlayed === "function") comboPlayed(); _cbReadPhase("CARDS"); _cbReadFacePlanning(); for (const f of _cbSquad()) if (f) _cb.acted.add(f); _cb.popPick = null; _cb.miss = null; _cb.chain = null; _cb.ticked = new Set(); _cb.playLoop = true;
    for (const o of _cb.orders.slice()) {   // CARDS FIRST: every BLOCK ordered (a guard card of the old deal too) is up now
        const C = o.kind === "chance" ? CARD_CHANCE[o.id] : null; if (!(o.kind === "block" || (C && C.self && C.guard))) continue;
        _cb.orders.splice(_cb.orders.indexOf(o), 1); const f = o.f; if (!_cbAlive(f) || _cb.out.has(f)) { _cbEnRefundOnce(f, o.paid); continue; }
        _cb.turn = { who: "you", t0: _cbF() }; _cb.acted.delete(f); _cb.playPaid = o.paid || []; _cb.playFor = f;
        const ok = cardBattlePlay(f, o.kind, o.id, null); _cb.playPaid = null; _cb.playFor = null; _cb.acted.add(f); if (!ok) _cbEnRefundOnce(f, o.paid); else if (f._cbBlock) f._cbBlockAt = (_cb.fights || 0) * 1e4 + _cb.round;   // (a block of yours, seen: a robot's GUARD BREAK aims at one that blocked last round, js/circuitcards.js _ccBlocks)
        if (!_cb.playing) { _cb.playLoop = false; return true; }
    }
    const ads = typeof vaultAdsOn === "function" && vaultAdsOn(); if (ads) _cbLogAdd("COMMERCIAL BREAK \u00b7 THE ENEMY DOES NOTHING THIS ROUND", "foe");   // (js/vaultcards.js: no block, no card, no turn of an enemy's)
    _cbReadPhase("BLOCK / TEAM"); if (!ads) for (const [a, P] of _cb.foePlan) {   // and each enemy whose plan was a block (held by a status, or glitched, it cannot)
        if (!_cbFoeOk(a) || a.frozen || a.asleep > 0 || a.stunned > 0 || a.glitched > 0 || _cbResting(a) || (typeof groundShadowFlees === "function" && groundShadowFlees(a))) continue; const p = _cbFoeBlockP(a); if (!(p > 0 && P.u < p)) continue;   // (on a boulder's shadow, able to walk: its turn is the walk off it, js/groundmoves.js)
        if (cardBattleBlockTired(a)) continue; P.block = true; a._cbBlock = true; _cbLogAdd(_cbLogName(a) + " · " + (P.why || "BLOCKS"), "foe"); if (typeof circuitCardsBlock === "function") circuitCardsBlock(a);   // (its HUNKER on it, as yours)
        if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: a.x, y: a.y, radius: 0.8, color: CARD_BATTLE_BLOCK.col, life: 30 });
    }
    if (!ads && typeof circuitCardsNow === "function") circuitCardsNow();   // (a robot's SHIELD WALL and INTERCEPT)
    _cbBlockMark();   // (NO BLOCK TWICE IN A ROW)
    _cb.sq0 = new Map(); _cb.trail = new Map(); _cb.pass = null; for (const u of _cbFighters()) { const q = _cbSq(u); _cb.sq0.set(u, cardHexKey(q[0], q[1])); _cb.trail.set(u, [[q[0], q[1]]]); }   // (where everyone stands as the play-out begins: A MOVED TARGET)
    const L = []; for (const f of _cbSquad()) if (f && _cb.orders.some(o => o.f === f)) L.push({ u: f, side: "you" });   // BY SPEED: your followers with an order, and every enemy
    if (!ads) for (const a of _cb.foes) if (_cbFoeOk(a) && !a.showcaseDummy) L.push({ u: a, side: "foe", word: _cb.foePlan.get(a) && _cb.foePlan.get(a).block ? "BLOCKS" : null });
    for (const s of L) { _cbSpeedKey(s); s.flip = _cbRnd();
        if (s.ord) s.word = s.ord < 0 ? "HAIR TRIGGER" : "LATE BLOOM"; }
    L.sort((p, q) => _cbSpeedCmp(p, q) || p.flip - q.flip);
    for (const [a, b] of (_cb.pace || [])) {   // (PACE TRADE: the two slots trade whole, act-twice orders together, in play order)
        const i = L.findIndex(s => s.u === a), j = L.findIndex(s => s.u === b); if (i < 0 || j < 0 || i === j) continue;
        const tmp = L[i]; L[i] = L[j]; L[j] = tmp; L[i].pace = true; L[j].pace = true;
        _cbLogAdd("PACE TRADE \u00b7 " + _cbLogName(a) + " AND " + _cbLogName(b) + " TRADE PLACES IN THE ORDER", L[i].side); }
    _cb.pace = []; _cb.pacePick = null;
    for (let i = 0; i < L.length; i++) { const s = L[i]; if (s.u.evolved !== "mimic") continue;   // (ECHO STEP: its MOVE ends next to an enemy, it swaps order slots with that enemy once a round, js/passives.js)
        const o = _cb.orders.find(x => x.f === s.u && x.kind === "walk" && x.target), dest = o ? [o.target.x, o.target.y] : _cbSq(s.u);
        const j = L.findIndex((q, k) => k < i && q.side !== s.side && Math.hypot(_cbSq(q.u)[0] - dest[0], _cbSq(q.u)[1] - dest[1]) < 1.2);
        if (j >= 0) { const tmp = L[i]; L[i] = L[j]; L[j] = tmp; L[i].word = "ECHO STEP"; _cbLogAdd("ECHO STEP · " + _cbLogName(s.u) + " AND " + _cbLogName(L[j].u) + " TRADE PLACES IN THE ORDER", s.side === "you" ? "you" : "foe"); } }
    L.forEach((s, i) => { s.n = i + 1; if (s.pace && !s.word) s.word = "PACE TRADE"; });
    _cb.sqAll = L; _cb.sq = L.slice(); _cb.slot = null;
    if (L.length) _cbLogAdd("BY SPEED · " + L.map(s => _cbLogName(s.u)).join(", "), "round", { order: L.map(s => s.u) });
    for (let i = 1; i < L.length; i++) if (L[i].sp === L[i - 1].sp && L[i].tier === L[i - 1].tier) _cbLogAdd(L[i].tie !== L[i - 1].tie ? "A TIE · " + _cbLogName(L[i - 1].u) + " WINS IT · ITS CARD" : "A TIE · A COIN FLIP · " + _cbLogName(L[i - 1].u) + " FIRST", "round");
    _cb.turn = { who: "you", t0: _cbF() }; _cb.playLoop = false; _cbReadPhase("ATTACKS"); _cbRefresh(); _cbSpeedNext(); return true;
}
function _cbSpeedNext() {   // the slots, one after another, until one's turn is on (it brings the next when it ends: _cbAfterAct, _cbNextFoe)
    if (_cb.playLoop || !_cb.playing) return; if (_cbReadReal() && (_cbReadHold() || _cbRead.q.length)) { _cbRead.holdNext = true; _cbReadTick(); if (_cbReadHold() || _cbRead.q.length) return; } _cb.playLoop = true;
    try {
        for (let guard = 0; guard < 512; guard++) {
            if (!_cb.playing) return; if (typeof teamworkTick === "function") teamworkTick();
            if (guard > 0 && _cbReadReal() && (_cbReadHold() || _cbRead.q.length)) { _cbRead.holdNext = true; return; }   // (READABLE PLAY-OUT: captions gate between slots too, not only at entry)
            if (!_cb.foes.some(_cbFoeIn)) { _cbMissSay(); _cb.playing = false; _cb.orders.length = 0; _cb.sq = []; _cb.slot = null; _cb.miss = null; _cb.chain = null; _cb.pass = null; _cb.turn = { who: "you", t0: _cbF() }; _cbRefresh(); return; }   // (none left: the battle ends, cardBattleTick)
            const S = _cb.slot;
            if (S && S.side === "you" && S.left && S.left.length) { if (_cbSpeedOrder(S.left.shift()) === "act") return; continue; }
            if (S && !S.done) { S.done = true; if (typeof passivesSlotEnd === "function") passivesSlotEnd(S.u); if (typeof diceKitSlotEnd === "function") diceKitSlotEnd(S.u); _cbMissSay(); _cb.miss = null; _cb.chain = null; _cb.pass = null; if (!S.u.dead) { _cbStatusTick([S.u], "act"); _cb.ticked.add(S.u); } }   // (its slot over: its own statuses count a turn; EMBER PICKUP left)
            if (_cb.moveWait && _cb.moveWait.length) {   // a chain MOVE whose hex has cleared (or never will): it goes now, before the next slot (and before the round ends, if the vacator was last)
                const wi = _cb.moveWait.findIndex(o => { if (o.kind !== "walk" || !o.target) return false; const dk = cardHexKey(o.target.x, o.target.y);
                    const occ = _cbFighters().find(a => a && a !== o.f && !a.dead && a.health > 0 && !_cb.out.has(a) && cardHexKey(_cbSq(a)[0], _cbSq(a)[1]) === dk);
                    return !occ || !((_cb.orders || []).some(x => x.f === occ && x.kind === "walk") || (_cb.sq || []).some(S2 => S2.u === occ && S2.side === "you") || (_cb.slot && _cb.slot.u === occ && !_cb.slot.done)); });
                if (wi >= 0) { const o = _cb.moveWait.splice(wi, 1)[0]; if (_cbSpeedOrder(o) === "act") return; continue; } }
            const N = _cb.sq.shift(); if (!N) { if (_cb.moveWait && _cb.moveWait.length) { const o = _cb.moveWait.shift(); if (_cbSpeedOrder(o) === "act") return; continue; } break; }
            _cb.slot = N; _cbRefresh();
            if (N.side === "you") {
                const f = N.u; N.left = _cb.orders.filter(o => o.f === f); _cb.orders = _cb.orders.filter(o => o.f !== f);
                if (f && f._cbDms > 0 && _cb.round > f._cbDms) f._cbDms = 0;   // (DEAD MAN'S SWITCH: its next turn has come)
                if (!_cbAlive(f) || _cb.out.has(f)) { for (const o of N.left) _cbEnRefundOnce(f, o.paid); N.left = []; continue; }
                if (f.stunned > 0 && !(typeof diceKitStand === "function" && diceKitStand(f))) {   // (STUNNED since it was ordered, by one faster: its turn lost, its energy back)
                    for (const o of N.left) _cbEnRefundOnce(f, o.paid); N.left = []; _cbHeldSpend(f); f._cbStunLost = true; const held = typeof teamworkAway === "function" && teamworkAway(f) ? "SENT AWAY" : "STUNNED"; N.word = held; _cbLogAdd(_cbLogName(f) + " · " + held, "you");
                    const f0 = _cbF(); _cb.turn = { who: "act", f, kind: "wait", id: null, target: null, t0: f0, hit: 0, fired: true, saved: null, lost: f0, lostWord: held }; _cbRefresh(); return;
                }
                continue;
            }
            const a = N.u; if (!_cbFoeOk(a) || a.showcaseDummy) continue;
            const P = _cb.foePlan.get(a); if (P && P.block && !P.why) continue;   // (its block was its turn, up since the round's start)
            if (P && P.block) { _cb.turn = { who: "foe", a, t0: _cbF(), hit: 0, queue: [], run: false, speed: true, lost: _cbF(), lostWord: P.why }; _cbRefresh(); return; }   // (A CIRCUIT ROBOT's form blocking by its plan: its slot a moment, its reason in the banner, HURT · BLOCKS; logged as it went up)
            _cb.turn = { who: "foe", a: null, t0: _cbF(), hit: 0, queue: [a], run: false, speed: true };
            _cbNextFoe();
            if (_cb.turn && _cb.turn.who === "foe" && _cb.turn.a) return;   // (its turn is on)
        }
    } finally { _cb.playLoop = false; }
    if (_cb.playing) _cbSpeedEnd();
}
// A MOVE CUT SHORT (2026-12-27): of the path a MOVE planned (`walkPath`: its steps, its destination last), the farthest hex before its destination that no one stands on and that it can still
// walk to from where it is now; null: none. A hop's or a tunnel's middle is no place to stop.
function _cbShortWhy(f, o) {   // why a MOVE stops short: someone on its hex or its way shut, or (RUNNING CURRENT) energy it had as it was ordered gone since
    const k = cardHexKey(o.target.x, o.target.y); if (typeof passivesCurrent === "function" && f.evolved === "electroskink" && o.current > passivesCurrent(f) && !_cbFighters().some(a => a && a !== f && !a.dead && !_cb.out.has(a) && cardHexKey(..._cbSq(a)) === k)) return "LESS ENERGY NOW";
    return "ITS HEX WAS TAKEN";
}
function _cbWalkShort(f, o) {
    const P = (o && o.walkPath) || []; if (P.length < 2 || !_cb.lay) return null; const taken = new Set();
    for (const a of _cbFighters()) if (a && a !== f && !a.dead && !_cb.out.has(a)) { const q = _cbSq(a); taken.add(cardHexKey(q[0], q[1])); }
    for (let i = P.length - 2; i >= 0; i--) { const c = P[i]; if (!c || c.hop || c.tunnel || taken.has(cardHexKey(c[0], c[1]))) continue; if (_cbStepPath(f, c[0], c[1])) return { x: c[0], y: c[1], tile: true }; }
    return null;
}
function _cbSpeedOrder(o) {   // one of f's orders at its slot: "act" when its turn is on, else "next"
    const f = o.f; _cbMissSay(); _cb.miss = null; _cb.chain = null; _cb.pass = null; _cb.stepNow = o.step ? f : null;
    if (!_cbAlive(f) || _cb.out.has(f)) { _cbEnRefundOnce(f, o.paid); return "next"; }
    if (o.step && typeof gearStepLost === "function" && gearStepLost(o)) { _cbLogAdd(_cbLogName(f) + " \u00b7 NO FREE STEP \u00b7 " + _cbLogName(o.stepFrom.f) + " DID NOT MOVE", "you"); return "next"; }   // (RELAY: js/gearpieces.js)
    _cb.turn = { who: "you", t0: _cbF() }; _cb.acted.delete(f);
    const C = o.kind === "chance" ? CARD_CHANCE[o.id] : null, atk = o.kind === "basic" || o.kind === "move" || o.kind === "ult" || (!!C && !C.self), rk = o.kind === "chance" ? "basic" : o.kind, rid = o.kind === "chance" ? null : o.id; if (atk && typeof passivesAttackNote === "function") passivesAttackNote(f, o.target && !o.target.tile ? o.target : null);
    const lab = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT", lost = w => { _cb.say = { text: lab + " · " + w, until: _cbF() + 90 }; _cb.acted.add(f); _cbEnRefundOnce(f, o.paid); return "next"; };
    let target = o.target, miss = null, pass = null, pc = 0;
    if (atk && o.aimK !== "tile") {
        const live = _cb.foes.filter(_cbFoeOk); if (!live.length) return lost("NO ENEMY LEFT");
        if (target && target.isHazardTarget) { if (!cardBattleFlask(f, target)) return lost("ITS FLASK IS GONE"); }   // (A FLASK IN A BATTLE: gone off already; out of its sight, the walk toward it, _cbFlaskPlay)
        else if (!target || live.indexOf(target) < 0 || (o.aimK === "foe" && typeof teamworkGone === "function" && teamworkGone(target))) {   // (its target gone, or vanished since: the nearest in reach, else lost, §6.4.5; one ordered out of reach walks toward the nearest left)
            const seen = live.filter(e => e !== target || live.length < 2), can = seen.filter(e => _cbCanHit(f, e, rk, rid)); target = can.length ? _cbNearest(f, can) : o.inReach ? null : _cbNearest(f, seen);
            if (!target) return lost("ITS TARGET IS GONE");
        }
        const spread = o.kind === "move" && typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(f, o.id);
        if (o.aimK === "foe" && !spread && !target.isHazardTarget) {   // (A MOVED TARGET, in reach, or PASSING BY, a basic hit at one that left its reach: the attacker's INTELLIGENCE)
            const inR = o.kind === "ult" || !_cb.lay || _cbCanHit(f, target, rk, rid);
            if (!inR && rk === "basic" && _cbPassing(f, target, "basic", null)) pass = target;
            else if (rk !== "basic" && (!C || !!C.attack) && _cbPassAt(f, target, rk, rid)) pass = target;   // (PASSING BY for every single-target attack, 2026-12-20: a Secondary's, an Ultimate's)
            if (pass && !(f._cbFocus > 1 || f._cbSteady || (typeof teamworkSure === "function" && teamworkSure(f)))) pc = cardBattleIntel(f);
            if (inR || pass) miss = _cbRolls(f, target, cardBattleSingle(f, rk, rid) && (!C || !!C.attack), !!pass || _cbMovedSince(target), !!pass, rk);   /* (ACCURACY, then INTELLIGENCE; FOCUS, reworked 2026-12-19, its next attack cannot miss: neither rolled) */
        }
    }
    if (o.grab && typeof rockGrabNow === "function") { const G = rockGrabNow(f, o.grab); if (!G) return lost("ITS TARGET IS GONE"); target = G.target; miss = G.miss; }   // (TONGUE GRAB keeps to the one it was aimed at: js/rockmoves.js)
    if (atk && typeof metalActed === "function") metalActed(f);
    if (atk && typeof rockActed === "function") rockActed(f, rk, rid);
    _cb.miss = miss || null; if (atk && typeof diceKitActed === "function") { diceKitActed(f, rk, o.paid); if (miss && miss.whole) diceKitWasted(f); }   // (its attack begun: BITE, STEP BACK, CLAW AND CARAPACE, NOTHING WASTED)
    if (atk && (!C || !!C.attack)) _cbChainArm(f, rk, rid);   // (A CHAIN: each link rolls ACCURACY as it is reached, 2026-12-19)
    _cb.pass = pass ? { by: f, t: pass, now: rk !== "basic", done: rk !== "basic", p: pc, kind: rk, cast: rk !== "basic" } : null;   // (a cast's own code strikes it, at once: `cast`)
    if (o.kind === "walk" && o.target) {   // A CHAIN MOVE BY SPEED (2026-12-23): its hex is the one an ally is leaving, but speed puts it first — it waits for that ally's slot, then moves; if the ally never leaves (stunned, rooted, down where it stands) it holds where it is, said in the log, never stacked on the hex
        const dk = cardHexKey(o.target.x, o.target.y);
        const occ = _cbFighters().find(a => a && a !== f && !a.dead && (a.health > 0 || (typeof player !== "undefined" && a === player)) && !_cb.out.has(a) && cardHexKey(_cbSq(a)[0], _cbSq(a)[1]) === dk);
        if (occ) { const pending = (_cb.orders || []).some(x => x.f === occ && x.kind === "walk") || (_cb.sq || []).some(S => S.u === occ && S.side === "you") || (_cb.slot && _cb.slot.u === occ && !_cb.slot.done);
            if (pending && !o._waited) { o._waited = true; (_cb.moveWait = _cb.moveWait || []).push(o); const S = _cb.slot; if (S && S.u === f && S.left && S.left.length) { for (const x of S.left.splice(0)) _cb.moveWait.push(x); }   // its later orders wait with it (an attack planned from the destination must not fire from the origin)
                _cbLogAdd(lab + " \u00b7 WAITS FOR " + _cbLogName(occ) + " TO CLEAR ITS HEX", "you"); _cb.acted.add(f); return "next"; }
            // ITS HEX TAKEN: IT WALKS AS FAR AS IT CAN (the owner, 2026-12-27, of an enemy that got to its hex first: "my whole movement path was denied because he moved to that one spot when I had moved up
            // 3 other spaces"): the farthest free hex of the path it planned, one it can still walk to; none (its hex was one step off, or its way is shut): it holds, as before
            const short = _cbWalkShort(f, o); if (short) { target = short; _cbLogAdd(lab + " \u00b7 " + _cbShortWhy(f, o) + " \u00b7 STOPS SHORT", "you"); }
            else { _cbLogAdd(lab + " \u00b7 ITS HEX STAYED TAKEN \u00b7 HOLDS", "you"); return lost("ITS HEX STAYED TAKEN"); } }
        else if (_cb.lay && !_cbStepPath(f, o.target.x, o.target.y)) { const short = _cbWalkShort(f, o); if (short) { target = short; _cbLogAdd(lab + " \u00b7 ITS WAY IS SHUT \u00b7 STOPS SHORT", "you"); }
            else if (!_cb.pass) { _cbLogAdd(lab + " \u00b7 SOMEBODY IS IN THE WAY \u00b7 IT STAYS", "you"); return lost("SOMEBODY IS IN THE WAY"); } } }   // (its hex free but out of its reach now, someone standing in its way: as far along its path as it can)
    _cb.playPaid = o.paid || []; _cb.playFor = f;
    const ok = cardBattlePlay(f, o.kind, o.id, target), why = _cb.say ? String(_cb.say.text || "") : "";
    if (_cb.pass && _cb.pass.cast) { if (ok && !_cbWhiffs(f)) _cbLogAdd(_cbLogName(f) + " \u2192 " + _cbLogName(_cb.pass.t) + " \u00b7 STRIKES AS IT PASSES (" + _cbPct(_cb.pass.p) + ")", "you"); _cb.pass = null; }   // (its cast went off from where it stands; nothing of it waits)
    _cb.playPaid = null; _cb.playFor = null; _cb.acted.add(f);
    if (!_cb.playing) return "next";
    if (!ok) {
        if (atk && typeof metalActed === "function") metalActed(f, true);
        if (atk && typeof rockActed === "function") rockActed(f, rk, rid, true);
        _cb.miss = null; _cb.chain = null; _cb.pass = null;
        if (atk && target && _cbFoeOk(target) && _cb.lay && /(OUT OF ITS REACH|IT CANNOT SEE THERE)$/.test(why)) {   // (an Ultimate it cannot fire at it from here: a move toward it instead)
            const walk = _cbWalkPath(f, target, "basic", null);
            if (walk) { _cbEnRefundOnce(f, o.paid); _cb.turn = { who: "act", f, kind: "basic", id: null, target, t0: _cbF(), hit: 0, fired: false, saved: null, walk, wi: 0, arrived: 0 }; instinctWalkStart(_cb.turn, f); _cbLogAdd(_cbLogName(f) + " · MOVES", "you"); _cbRefresh(); return "act"; }
        }
        _cbEnRefundOnce(f, o.paid); return "next";
    }
    const T = _cb.turn; if (o.kind === "walk" && T && T.who === "act" && T.walk) { o.went = true; if (o.step) T.step = true; }   // (RELAY: js/gearpieces.js)
    if (atk && T && T.who === "act" && T.f === f && T.walk) { if (typeof rockActed === "function") rockActed(f, rk, rid, true); if (typeof metalActed === "function") metalActed(f, true); _cbEnRefundOnce(f, o.paid); _cb.miss = null; _cb.chain = null; _cb.pass = null; _cbLogAdd(_cbLogName(f) + " · MOVES", "you"); }   // (not in reach: a walk toward it, the attack not made; its energy back)
    if (T && T.who === "act") { if (_cb.miss) T.miss = true; if (_cb.pass && T.f === f && T.kind === "basic") T.pass = _cb.pass; else _cb.pass = null; return "act"; }
    _cb.pass = null; return "next";
}
function _cbSpeedEnd() { _cb.moveWait = []; _cbReadPhase("UPKEEP");   // THE ROUND'S END: what began and ended the enemies' turn before, then Instinct's choice or your next round
    _cbMissSay(); _cb.playing = false; _cb.playLoop = false; _cb.slot = null; _cb.sq = []; _cb.miss = null; _cb.chain = null; _cb.pass = null; _cb.trail = null; _cb.orders.length = 0; _cb.turn = { who: "you", t0: _cbF() };
    if (!_cb.foes.some(_cbFoeIn)) { _cbRefresh(); return; }
    const all = _cbFighters(); _cbStatusTick(all.filter(a => !_cb.ticked.has(a)), "act"); _cbStatusTick(all, "take"); _cb.ticked = new Set();
    if (typeof cardShapeBuds === "function") cardShapeBuds(Math.round(CARD_BATTLE.turnSec * 60));   // (SEEDFALL's buds)
    _cbHandDiscard(); if (typeof passivesRoundEnd === "function") passivesRoundEnd(); if (typeof diceKitRoundEnd === "function") diceKitRoundEnd(); if (typeof comboRoundEnd === "function") comboRoundEnd();   /* (GROUND's job, before the energy settles: js/combos.js) */ _cbEnLapse(); _cbSerumDose(); if (typeof circuitCardsRoundEnd === "function") circuitCardsRoundEnd();   // (and a Circuit robot's hand and energy)
    if (typeof cardShapeStays === "function") cardShapeStays("foes");   // (each area that stays bites what stands in it)
    if (typeof cardUltWindow === "function" && cardUltWindow()) { _cb.turn = { who: "foe", a: null, t0: _cbF(), hit: 0, queue: [], run: false, speed: true, end: true, field: _cbF() }; _cbRefresh(); return; }   // (an Ultimate's field, its turn's worth)
    _cbSpeedFinish();
}
function _cbSpeedFinish() { if (_cbReadReal() && !_cbRead.skip && (_cbRead.cur || _cbRead.q.length)) { _cbRead.pendingFinish = true; _cbReadTick(); return; }   // (READABLE PLAY-OUT: recap waits for the caption queue)
    _cb.sqAll = []; _cb.slot = null; if (!_cbRead.roundEvents.some(e => e.kind !== "phase")) { _cbRead.unrevealed = _cbRead.face.filter(t => !t.revealed).length; _cbReadFaceClear(); } _cbReadRecap(); _cbYourTurn(); _cbRefresh(); }
// ENERGY IN THE HAND, STEP 3 (build 2026-11-17fs; docs/INSTINCT-BATTLES.md §2.2, §2.3, §2.7a, §9 step 3; the owner, 2026-12-04: "Step 3"). With CARD_BATTLE.energy (the same ?instinct switch):
//   THE HAND     a shared hand of energy cards, one drawn at the start of each of your rounds (one more for each ENERGY upgrade of Instinct), from THE POOL: the run's energy stock and the energy
//                cards the squad wears, as copies (nothing is consumed; the deck the player builds is step 4; an empty pool takes the used cards back, in place of step 4's SHUFFLE card).
//   PLACING      an energy card dragged onto one of yours (in the fight, or its chip or column in the pop-up) is placed on it: no action point. Energy of its own element is KEPT on it; energy
//                of another element pays only this round and is gone at its end (§2.10). Nothing placed in a round: at END TURN the first card goes to the highest-level follower (§2.9).
//   COSTS        Basic free; the Secondary 1 to 3 and the Ultimate 5 to 9 by its form (§2.7a's table, approved); paid from the follower's energy as the order is given (the other elements' cards
//                first, they lapse anyway), refunded if the order is lost. The Ultimate is always its own card, no meter's roll: the meter is only the mechanism that fires it.
//   NO CHARGING  a Mage's or a Technician's attack fires at once (§2.2 rule 6). RECHARGE (a Brawler's cooldown in turns) stays as it was.
//   +10%         each matching energy left on the follower strengthens its Secondary and, in its turn, its Ultimate by 10% (§2.11; js/damage.js); a follower with no element, each NEUTRAL on it its basic hit (§9.31). Not built here: rule 11's primary with no element
//                (COMBAT.md §7), the chance cards' costs (with the deck, step 4), the 3D view's marks of energy, the robots' side (FACILITY-CIRCUIT.md §4, RI).
CARD_BATTLE.energy = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.instinct === true;
const ENERGY_HAND = { draw: 1, max: 6, boost: 0.1 };   // (a card a round; the hand's most, the agent's, provisional; the strengthening per matching energy, §2.11)
// the costs, by form: [the Secondary's, the Ultimate's] (§2.7a, approved as drafted; a form with two Secondaries pays the same for each)
// THE ULTIMATES HALVED (the owner, 2026-12-25: "One per follower", of how many a battle should see; "as long as the ultimates don't do too much damage, I think it'd be fine if you lowered the threshold"): 5 and 6
// became 3, 7 and 8 became 4, 9 became 5 (from a deck of about 12). THEN 1 MORE EACH, 4 to 6 (the owner, the same day, asked of FULL TANK's 2 and the bank's 1 paying a 3 in round 1: "Increase ult cost"; the 1 the agent's). However many discounts it has, an Ultimate costs ULT_COST_LEAST at least (the agent's, PROVISIONAL: SHOWSTOPPER alone would make a 4 a 2).
const ULT_COST_LEAST = 3;
const ENERGY_COSTS = { quillstone: [2, 5], embercowl: [2, 6],   /* (EMBER HOOD's HEXFIRE: 1 till 2026-12-25; the owner, hit by one in round 1: "That move should cost more"; the 2 is the agent's, provisional: over the 1 energy a battle opens with) */  thermite: [1, 5], electroskink: [2, 5], staticorb: [3, 5], thunderhead: [2, 5], hovershell: [1, 4], maw: [1, 4],   /* (FROST MAW: [2, 9] till 2026-12-19; the owner, "slow, but he hits hard and he's cheap": "Ultimate 6, Secondary 1") */  rimestar: [2, 5], igloo: [2, 5], mimic: [3, 5], voidstar: [2, 6], gooproxy: [1, 4], jellyram: [2, 4], hornshell: [2, 5], hammerslug: [1, 5], seeper: [3, 5], rotshard: [1, 5], blightspider: [1, 5], sundew: [1, 5], shrub: [2, 4], coralcrab: [2, 4], hydrastone: [2, 6], tidestrider: [2, 5], divepod: [2, 5],
    dustjaw: [2, 5], adobe: [2, 5], dustfeeler: [2, 5], grindstone: [2, 5], capstone: [2, 5], amberlash: [2, 5], deadweight: [2, 5], silverhood: [2, 5], acceleratorbug: [2, 5] };   // (THE METAL LINE, js/metalmoves.js: THE AGENT'S, PROVISIONAL, the same)   // (THE ROCK LINE, js/rockmoves.js: THE AGENT'S, PROVISIONAL, the commonest costs)   // (THE GROUND LINE, docs/GROUND-LINE.md §5.4 to §5.6: DUSTJAW's BULLDOZE and SINKHOLE, ADOBE's BOULDER and FORT, DUST FEELER's TUNNEL and TUNNEL NETWORK; THE AGENT'S, PROVISIONAL: DUSTJAW the commonest Brawler's costs, the Quillstone's and the Electro Skink's; ADOBE the Mages' Electro Skink's and Rimestar's; DUST FEELER the same)
function _cbEnFresh() { return { pool: [], used: [], hand: [], dull: [], on: new Map(), nw: new Map(), placed: false, draw: 0, made: {}, chips: [], order: [], at: 0 }; }   /* (with THE DECK, `hand` is THE ENERGY BANK and `order` your followers, who set its elements: ENERGY FROM INSTINCT, below) */   // (made: energy a card made, KINDLE, RESTORE: _cbEnMake; nw: THIS ROUND'S ENERGY, below)
_cb.en = _cbEnFresh();
function cardBattleEnergyOn() { return CARD_BATTLE.energy === true && _cb.phase === "on"; }
function _cbEnPool() {   // the battle's pool: the stock and the squad's worn cards, as copies, shuffled
    const pool = [];
    if (typeof energyHeld === "function") for (const el of energyHeld()) for (let i = 0; i < energyCount(el); i++) pool.push(el);
    if (typeof energySlots === "function") for (const f of _cbSquad()) if (f && typeof energyFor === "function" && energyFor(f)) for (const el of energySlots(f)) if (el) pool.push(el);
    return _cbShuffle(pool);
}
function _cbEnBegin() {
    if (typeof vaultBegin === "function") vaultBegin(); _cb.debt = 0; _cb.blkOwed = 0; _cb.pace = []; _cb.pacePick = null; _cb.platePick = null; _cb.shoulder = 0; _cb.ashPick = null; _cb.fetch = null;   // (the pros/cons set, 2026-12-22: a battle begins owing nothing)
    _cb.en = _cbEnFresh(); _cb.tc = _cbTcFresh(); _cb.pile = []; _cb.link = null; if (typeof cubeOptionsBegin === "function") cubeOptionsBegin();   /* (THE CUBE'S OPTIONS: three power points, full) */ if (CARD_BATTLE.energy !== true) return;
    if (CARD_BATTLE.deck === true) { const D = typeof deckBattleCards === "function" ? deckBattleCards() : { energy: [], tactics: [], deck: "" }; const one = cardBattleOneHand(); _cbPileShuffle(_cb, one ? D.energy : [], D.tactics); _cb.en.order = _cbElOrder(); _cb.tc.name = D.deck || ""; if (one) { _cbDeckEnergy(_cb, D.energy); return; }   /* (ONE HAND: the deck's energy among its cards; the opening hand is drawn as your first turn begins, _cbRoundDraw) */ _cbSupplySet(_cb, D.energy); _cbBankGain(_cb, ENERGY_BANK.open, Infinity); return; }   /* (TURN 1: the bank opens with ENERGY_BANK.open, your first follower's element) */   // (THE DECK: its cards shuffled into the pile; the energy comes from your followers: ENERGY FROM YOUR FOLLOWERS, below)
    _cb.en.pool = _cbEnPool();
}
function _cbEnDraw(n) { const E = _cb.en; if (cardBattleDeckOn()) return _cbBankGain(_cb, n, cardBattleBankCap()).got;   /* (ENERGY FROM INSTINCT: energy made into the bank, in the chips' elements, within its cap; it was the deck's next energy cards) */ for (let i = 0; i < n && E.hand.length < ENERGY_HAND.max; i++) { if (!E.pool.length) { if (cardBattleDeckOn() || !E.used.length) break;   /* (THE DECK: an empty deck stays empty until SHUFFLE, §2.5a) */ E.pool = _cbShuffle(E.used); E.used = []; } E.hand.push(E.pool.pop()); } }
function cardBattleEnergyOf(f) { const a = cardBattleEnergyOn() && f && _cb.en.on.get(f); return a && _cbAlive(f) ? a.slice() : []; }
function cardBattleEnergyHand() { return cardBattleEnergyOn() ? _cb.en.hand.slice() : []; }
function cardBattleEnergyInfo() { const E = _cb.en || _cbEnFresh(), on = cardBattleEnergyOn(); return { on, hand: on ? E.hand.slice() : [], pool: E.pool.length, used: E.used.length, placed: E.placed, draw: cardBattleDeckOn() ? cardBattleDrawN() : ENERGY_HAND.draw + E.draw }; }
function _cbEnCount(f) { return cardBattleEnergyOf(f).length + (typeof habitPearl === "function" && f && habitPearl(f) ? HABIT.pearl - 1 : 0); }   // (A MOLLUSK's pearl pays for 2: js/habits.js)
function _cbEnMatching(f) { return f ? cardBattleEnergyOf(f).filter(el => energyIs(el, f.element)).length : 0; }   // (a TWO IN ONE matches either of its two: js/energy.js energyIs)
function _cbEnFind(L, el, no) { let at = -1; for (let i = 0; i < L.length; i++) { if (no && no(i)) continue; if (L[i] === el) return i; if (at < 0 && energyIs(L[i], el)) at = i; } return at; }   // (the place of an energy of `el` in a list: a plain one first, else a TWO IN ONE; -1: none. no(i): not that one)
// THE ENERGY BANK AS STORAGE (the owner, 2026-12-26: "the energy bank is for storing your energy. That way you can draw more cards if there's no space in your hand."; by question box: drawn
// energy lands "In your hand, takes a slot"; stored by "Drag card onto the bank, any time on your turn", and back out to the hand if there is a free slot; given to a follower from "Both"; the
// bank's limit "Keep: your Instinct level"). On top of ONE HAND: the hand's energy cards (E.hand) count among the hand's seven; the bank (E.bank) does not. A card's cost is still paid from the
// hand, then the bank, then the follower's own (THE BANK PAYS TOO, below). The robots by the same rule (_cbStoreMake, _cbStoreBack; js/circuitcards.js _ccDraw).
// THE BANK PAYS TOO (the owner, 2026-12-26: "Stored energy should be able to pay for cards too"): what pays a card's cost from outside the follower is the hand's energy and then the bank's
// (_cbPool: the hand's first, by place); an energy paid from the bank and given back goes back to the bank.
function _cbPool() { const E = _cb.en; return cardBattleStoreOn() ? E.hand.concat(_cbStoreOf(_cb)) : E.hand; }   // (read only: with no bank it is the hand's own list)
function _cbPoolCut(i) { const E = _cb.en, h = E.hand.length; if (i < h) return E.hand.splice(i, 1)[0]; const el = _cbStoreOf(_cb).splice(i - h, 1)[0]; if (typeof cardIceSettle === "function") cardIceSettle(_cb);   /* (a card ON ICE whose ICE energy has left the bank thaws: js/cardburn.js) */ return el; }   // (the pool's i-th taken out, of the hand or of the bank)
function cardBattleStoreOn() { return cardBattleOneHand() && (CARD_BATTLE.store === true || (CARD_BATTLE.store === "uniform" && typeof uniformOn === "function" && uniformOn())); }
function _cbStoreOf(H) { const E = H && H.en; if (!E) return []; if (!Array.isArray(E.bank)) E.bank = []; return E.bank; }
function _cbStoreCap(H) { return Math.max(1, (H === _cb ? _cbInstLevel() : ((H && H.inst && H.inst.level) || 1)) | 0); }   // (its holder's Instinct level)
function cardBattleStore() { const on = cardBattleStoreOn() && !!_cb.en; return { on, energy: on ? _cbStoreOf(_cb).slice() : [], cap: on ? _cbStoreCap(_cb) : 0, room: on ? Math.max(0, _cbStoreCap(_cb) - _cbStoreOf(_cb).length) : 0 }; }   // (the bank as the screen draws it; the tests)
function _cbStoreMine() { return cardBattleStoreOn() && !!_cb.en && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }   // (any time on your turn)
function cardBattleStoreIn(el) {   // an energy card of your hand into the bank: false and a line when it cannot
    if (!_cbStoreMine()) return false; const E = _cb.en, B = _cbStoreOf(_cb), i = E.hand.indexOf(el), cap = _cbStoreCap(_cb), lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(); if (i < 0) return false;
    if (B.length >= cap) { _cb.say = { text: "THE BANK IS FULL \u00b7 IT HOLDS " + cap + " (YOUR INSTINCT LEVEL)", until: _cbF() + 150 }; return false; }
    E.hand.splice(i, 1); B.push(el); _cbUndoNote("in", { el }); _cb.say = { text: lab + " ENERGY STORED \u00b7 BANK " + B.length + "/" + cap, until: _cbF() + 120 }; _cbLogAdd("YOU STORE " + lab + " ENERGY \u00b7 BANK " + B.length + "/" + cap, "you"); if (typeof circuitTutorialLessonStored === "function") circuitTutorialLessonStored(el);   /* (THE CIRCUIT'S TUTORIAL: battle 2's lesson of the bank) */ _cbRefresh(); return true;
}
// A FOLLOWER'S ENERGY INTO YOUR BANK (the owner, 2026-12-27: "you can take any energy from your followers and put it into your bank"; asked whether a card or a rule: "A rule for everyone"; how
// much: "As much as the bank has room for"): any time on your turn, an energy on one of yours, any element, goes into your bank while the bank has room (your Instinct level); UNDO puts it back
// where it was. The screen: a gem of a follower's card dragged onto the bank's strip (js/battleui.js _uniGemHold). A robot does it to back a card it puts on ice (js/circuitcards.js _ccIceBank).
// ENERGY ON A CREATURE: FREE FOR A TURN, THEN THE BANK OR STUCK (the owner, 2026-12-28: "whenever an energy goes onto a follower, whether it's from harvesting something or putting an energy card
// on it itself, it lasts for that turn, and at that point it either goes to the bank if there's space, or it becomes locked onto the creature itself, unless some card can exchange it. It's stuck
// there."; by question box: off-element energy "Same as any energy"; the bank's room: "The creatures' energy first"; the energy a creature gets by itself: "Yes, all energy on a creature").
//   AS YOUR ROUND ENDS, every order played out (_cbEnLapse; a robot's as its round ends, js/circuitcards.js): every energy still on one of yours that is not stuck goes into your bank while the
//   bank has room, your creatures in their order; what the bank has no room for is STUCK on that creature. THE CREATURES' ENERGY FIRST: as you END TURN your hand's energy takes only the room
//   theirs will not need (_cbHandStore, _cbEnSettleN). Not at END TURN itself (as first built, the same day): a creature's energy must be on it while it acts (SHED drops one as it attacks,
//   RUNNING CURRENT and the +10% of matching energy count what it holds), so "it lasts for that turn" is the whole round.
//   A MOLLUSK HOLDS (js/habits.js: "energy of any element stays on it"): its energy is left where it is, neither banked nor stuck, and may still be taken by hand; its pearl forms as before.
//   STUCK: it cannot be taken into the bank or given to another; its creature spends it, after any fresher energy of that element on it (the energy on a creature is paid from its right edge,
//   where the new ones are). Shown with the padlock FULL TANK's starting energy has (js/battleui.js). f._cbStuck: { element: how many }, read against what is on it now (cardBattleStuckAt).
//   Counted anew each time a turn ends: a stuck energy its creature has spent is stuck no more. Within a turn the count is only read, so paying with a stuck energy and then putting a
//   fresh one of that element on it leaves that one stuck: the same as having spent the fresh one, which is the order it pays in. An order taken back (UNDO) changes nothing.
//   NOTHING LAPSES: energy of another element is no longer lost as the round ends (_cbEnLapse); SPARE CHANGE's energy too is any energy on a creature now (js/cardbudget.js cardSpareSplit).
// Only with THE ENERGY BANK AS STORAGE (cardBattleStoreOn: the uniform battle screen, the game's); the screen before it keeps the lapse. THE AGENT'S, PROVISIONAL: "that turn" read as the
// round; the Mollusk left out; the order creatures give to the bank (the squad's); no card exchanges a stuck energy yet.
function cardBattleStickOn() { return typeof cardBattleStoreOn === "function" && cardBattleStoreOn() && CARD_BATTLE.enStick !== false && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }   // (not the Circuit tutorial's two battles, either side, as with the fresh hand: battle 2 teaches dragging energy onto the bank, and the creatures' energy sent there as round 1 ended could fill it first, so the lesson was passed over, one run in two: found by the full run, 2026-12-28. THE AGENT'S, PROVISIONAL)
function cardBattleStuckAt(f, on) {   // the places, among the energy on f, that are stuck: the first of each element, as many as are stuck and still there
    const K = f && f._cbStuck, out = []; if (!K || typeof _cb === "undefined" || _cb.phase !== "on") return out; const a = on || (typeof cardBattleEnergyOf === "function" && _cbSquad().indexOf(f) >= 0 ? cardBattleEnergyOf(f) : (_cb.rob && _cb.rob.en.on.get(f)) || []), left = Object.assign({}, K);
    for (let i = 0; i < a.length; i++) if (left[a[i]] > 0) { left[a[i]]--; out.push(i); } return out;
}
function cardBattleLockedAt(f) { const t = cardBattleTankLocked(f), s = cardBattleStuckAt(f); return s.length ? t.concat(s.filter(i => t.indexOf(i) < 0)).sort((p, q) => p - q) : t; }   // (what cannot go into the bank: FULL TANK's and the stuck)
// the settling, for a side H (yours: _cb; a robot's: _cb.rob) and its creatures in order: [into the bank, stuck]
function _cbEnSettleN(H) {   // how many energies on H's creatures would go to its bank now (those not stuck, not FULL TANK's, not a Mollusk's)
    if (!cardBattleStickOn() || !H || !H.en) return 0; const mine = H === _cb; let n = 0;
    for (const [f, a] of H.en.on) { if (!f || !a || !a.length || !_cbAlive(f) || (typeof habitHolds === "function" && habitHolds(f))) continue; n += a.length - (mine ? cardBattleLockedAt(f) : cardBattleStuckAt(f, a)).length; } return Math.max(0, n);
}
function _cbEnSettle(H, units) {
    if (!cardBattleStickOn() || !H || !H.en) return [0, 0]; const E = H.en, B = _cbStoreOf(H), cap = _cbStoreCap(H), mine = H === _cb; let banked = 0, stuck = 0; const moved = [];
    for (const f of units) { if (!f) continue; const a = E.on.get(f); if (!a || !a.length || !_cbAlive(f)) { f._cbStuck = null; continue; }   /* (none left on it: none stuck) */ if (typeof habitHolds === "function" && habitHolds(f)) continue;   /* (A MOLLUSK HOLDS) */
        const was = cardBattleStuckAt(f, a), won = typeof comboFreshAt === "function" ? comboFreshAt(f, a) : [], tank = mine ? cardBattleTankLocked(f) : [], keep = [], K = {}, pearl = typeof habitPearlAt === "function" ? habitPearlAt(f) : -1;   /* (K, counted anew: what was stuck and is still on it, then what sticks now; a stuck energy spent is stuck no more) */
        a.forEach((el, i) => { if (was.indexOf(i) >= 0) { keep.push(el); K[el] = (K[el] | 0) + 1; return; } if (tank.indexOf(i) >= 0 || i === pearl || won.indexOf(i) >= 0) { keep.push(el); return; } if (B.length < cap) { B.push(el); banked++; moved.push(el); return; } keep.push(el); K[el] = (K[el] | 0) + 1; stuck++; });   /* (FULL TANK's starting energy and a MOLLUSK's pearl stay as they are: js/habits.js) */
        if (pearl >= 0 && typeof habitPearlSet === "function") { const el = a[pearl], at = keep.indexOf(el); habitPearlSet(f, at >= 0 ? at : null); }
        f._cbStuck = Object.keys(K).length ? K : null; if (keep.length) E.on.set(f, keep); else E.on.delete(f); if (mine && typeof _cbEnNwSet === "function") _cbEnNwSet(f, []); }
    if (banked || stuck) _cbLogAdd((mine ? "YOUR CREATURES' ENERGY" : H.name + "'S CREATURES' ENERGY") + (banked ? " \u00b7 " + banked + " TO " + (mine ? "YOUR" : "ITS") + " BANK " + B.length + "/" + cap : "") + (stuck ? " \u00b7 " + stuck + " STUCK ON " + (stuck === 1 ? "ITS CREATURE" : "THEM") : ""), mine ? "you" : "foe");
    if (mine) _cb.settled = { round: _cb.round, banked, stuck, els: moved }; return [banked, stuck];
}
function cardBattleEnergyBank(f, at) {
    if (!_cbStoreMine() || !f || !_cbAlive(f)) return false; const E = _cb.en, a = E.on.get(f); at = at | 0; if (!a || at < 0 || at >= a.length) return false;
    const B = _cbStoreOf(_cb), cap = _cbStoreCap(_cb), el = a[at], lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), who = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT";
    if (B.length >= cap) { _cb.say = { text: "THE BANK IS FULL \u00b7 IT HOLDS " + cap + " (YOUR INSTINCT LEVEL)", until: _cbF() + 150 }; _cbRefresh(); return false; }
    if (cardBattleTankLocked(f).indexOf(at) >= 0) { _cb.say = { text: who + " \u00b7 FULL TANK \u00b7 ITS STARTING ENERGY MUST BE SPENT", until: _cbF() + 150 }; _cbRefresh(); return false; }
    if (cardBattleStuckAt(f).indexOf(at) >= 0) { _cb.say = { text: who + " \u00b7 THAT ENERGY IS STUCK ON IT \u00b7 IT MUST SPEND IT", until: _cbF() + 150 }; _cbRefresh(); return false; }   // (STUCK: left on it when a turn ended with no room in the bank)
    const fr = _cbEnNwOf(f), nw = !!fr[at], pearl = typeof habitPearlAt === "function" && habitPearlAt(f) === at; if (pearl) habitPearlSet(f, null); a.splice(at, 1); fr.splice(at, 1); if (!a.length) E.on.delete(f); _cbEnNwSet(f, fr); B.push(el); _cbUndoNote("bk", { f, el, at, nw, pearl }); if (!nw && typeof repBank === "function") repBank(1);   /* (a MOLLUSK's pearl is plain energy in the bank) */
    if (typeof diceKitEnergy === "function") diceKitEnergy(f, a.length ? a[a.length - 1] : null);
    _cb.say = { text: who + " \u00b7 " + lab + " ENERGY TO YOUR BANK \u00b7 BANK " + B.length + "/" + cap, until: _cbF() + 120 }; _cbLogAdd("YOU TAKE " + lab + " ENERGY OFF " + who + " \u00b7 INTO YOUR BANK " + B.length + "/" + cap, "you"); _cbRefresh(); return true;
}
function cardBattleStoreOut(el) {   // an energy of the bank back into your hand, when the hand has a free slot
    if (!_cbStoreMine()) return false; const E = _cb.en, B = _cbStoreOf(_cb), i = B.indexOf(el), lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(); if (i < 0) return false;
    if (_cbHandRoom(_cb) < 1) { _cb.say = { text: "YOUR HAND IS FULL \u00b7 NO ROOM TO TAKE IT BACK", until: _cbF() + 150 }; return false; }
    B.splice(i, 1); E.hand.push(el); _cbUndoNote("out", { el }); if (typeof cardIceSettle === "function") cardIceSettle(_cb); _cb.say = { text: lab + " ENERGY BACK IN YOUR HAND", until: _cbF() + 120 }; _cbLogAdd("YOU TAKE " + lab + " ENERGY OUT OF YOUR BANK", "you"); _cbRefresh(); return true;
}
function _cbStoreMake(H, need) {   // A ROBOT'S, before its draw: energy of its hand into its bank until the hand has room for `need` cards, or the bank is full; how many it stored
    if (!cardBattleStoreOn() || !H || !H.en) return 0; const B = _cbStoreOf(H), cap = _cbStoreCap(H); let n = 0; while (_cbHandRoom(H) < need && H.en.hand.length && B.length < cap) { B.push(H.en.hand.pop()); n++; } return n;
}
function _cbStoreBack(H) {   // A ROBOT'S, after its draw: its bank's energy back into its hand while the hand has room; how many came back
    if (!cardBattleStoreOn() || !H || !H.en) return 0; const B = _cbStoreOf(H); let n = 0; while (B.length && _cbHandRoom(H) > 0) { H.en.hand.push(B.pop()); n++; } return n;
}
function cardBattleAttach(el, f, from) {   // an energy card of the hand (or, from === "bank", of THE ENERGY BANK) placed on one of yours: no action point
    if (!cardBattleEnergyOn() || !_cb.turn || _cb.turn.who !== "you" || _cb.playing || !f || !_cbConduitOk(f)) return false;
    const E = _cb.en, SB = cardBattleStoreOn() ? _cbStoreOf(_cb) : null; let src = E.hand, i = from === "bank" && SB ? -1 : E.hand.indexOf(el); if (i < 0 && SB) { src = SB; i = SB.indexOf(el); } if (i < 0) return false;   // (THE ENERGY BANK AS STORAGE: given from the hand or from the bank)
    src.splice(i, 1); let a = E.on.get(f); if (!a) { a = []; E.on.set(f, a); } const fr = _cbEnNwOf(f); a.push(el); fr.push(true); _cbEnNwSet(f, fr); E.placed = true; _cbUndoNote("en", { f, el, bank: src === SB }); if (src === SB && typeof cardIceSettle === "function") cardIceSettle(_cb); if (typeof diceKitEnergy === "function") diceKitEnergy(f, el);   // (THIS ROUND'S ENERGY: RESET gives it back, and UNDO)
    const kept = energyIs(el, f.element) || (typeof habitHolds === "function" && habitHolds(f)), lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase();
    _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " · +" + lab + " ENERGY" + (cardBattleStickOn() ? (typeof habitHolds === "function" && habitHolds(f) ? " · KEPT" : "") : " · " + (kept ? "KEPT" : "THIS ROUND ONLY")), until: _cbF() + 120 };   // (ENERGY ON A CREATURE, 2026-12-28: with the bank no energy is "this round only" any more, so nothing is said of it; a MOLLUSK's is still KEPT, for it stays on it: its habit's word, tests/habits.js; the words stay where the lapse does)
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "+" + lab, color: typeof energyColor === "function" ? energyColor(el) : "#fff", size: 12, life: 50, vy: -0.03 });
    if (typeof circuitTutorialLessonAttached === "function") circuitTutorialLessonAttached(el, f);   // (THE CIRCUIT'S TUTORIAL: battle 1's energy lesson)
    _cbRefresh(); return true;
}
// THE ONE WITH THE LEAST ENERGY (the owner, 2026-12-05, asked whether every unplaced energy card or only one goes to the highest-level creature: "The one with the least ener[gy]"): an energy card
// the player did not place goes to the follower holding the least energy; a tie, one whose own element the card is, then the squad's order. Replaces the highest-level follower of §2.9.
function _cbEnLeast(el) { let best = null, bn = Infinity; for (const f of _cbSquad()) { if (!f || !_cbConduitOk(f)) continue; const n = (_cb.en.on.get(f) || []).length, better = n < bn || (n === bn && best && !energyIs(el, best.element) && energyIs(el, f.element)); if (better) { best = f; bn = n; } } return best; }
function _cbEnAuto() {   // nothing placed this round: the first card of the hand goes to the follower with the least energy
    const E = _cb.en; if (!cardBattleEnergyOn() || E.placed || !E.hand.length) return;
    const best = _cbEnLeast(E.hand[0]); if (best) cardBattleAttach(E.hand[0], best);
}
/* (_cbEnAutoRest, every energy card left in the hand to the one with the least as your round ended, REMOVED 2026-12-20: the bank keeps it, ENERGY FROM INSTINCT below) */
function _cbEnLapse() {   // your round over: energy of another element is gone from every follower (§2.10); a follower down loses all of it (§7)
    const E = _cb.en; if (!E) return; if (typeof habitRoundEnd === "function") habitRoundEnd(_cb);   // (A PEARL: js/habits.js)
    if (_cb.cube && _cb.cube.noLapse) { _cb.cube.noLapse = false; E.placed = false; return; }   // (CAPACITOR, js/cubeoptions.js: nothing lapses this once)
    const stick = cardBattleStickOn(); if (stick) _cbEnSettle(_cb, _cbSquad());   // (ENERGY ON A CREATURE: your creatures' energy into your bank or stuck, now that the round is played; nothing lapses)
    if (!stick && typeof passivesGroundingRodPlayer === "function") passivesGroundingRodPlayer(E);   // (GROUNDING ROD: first lapsing electric to the Thunderhead)
    for (const [f, a] of E.on) { if (!_cbAlive(f)) { for (const el of a) E.used.push(el); E.on.delete(f); f._cbStuck = null; continue; } const [keep, gone] = cardSpareSplit(f, a, stick); for (const el of gone) E.used.push(el); if (keep.length) E.on.set(f, keep); else E.on.delete(f); }   // (SPARE CHANGE's stays a round more: js/cardbudget.js)
    E.placed = false;
}
// ENERGY FROM INSTINCT, INTO A BANK (the owner, 2026-12-20, docs/TACTIC-VETTING.md "Energy from Instinct, an energy bank, the deck helper removed": "energies and tactic cards are different
// things, and instinct is tied to the amount of energies you get per turn [...] at the end of your turn it shows the link between instinct and energy and shoots energy to your energy little bank
// on the top left"; "Energy = level, cards = level"; "Start empty"; docs/INSTINCT-BATTLES.md §9.44). With THE DECK:
//   THE BANK      _cb.en.hand (the list the energy cards of the hand were: everything that paid from the hand, attached from it, gave back to it, reads it as before). A battle opens it with 1
//                 energy (ENERGY_BANK.open; the owner, 2026-12-20: "1 energy to start"; it was empty, "Start empty"), its element by the chips' rule below.
//                 It holds up to your Instinct level (ENERGY_BANK.cap, 1 a level since 2026-12-20, the owner: "Cap, energy and my energy Bank at my instinct level"; it was level x 2); energy over that is lost as it comes, and said. Unused energy stays in it between turns (never sent to a follower on its own).
//   THE GAIN      as your turn ends (END TURN, _cbBankEnd): as much energy as your Instinct level, into the bank; the link shown (js/cardfan.js _cfLink). In the bank for your next turn's planning
//                 (the agent's reading of "at the end of your turn [...] shoots energy to your energy little bank" with "all your energy that you obtained during your draw phase", provisional).
//   ITS ELEMENTS  ENERGY FROM YOUR FOLLOWERS (the owner, 2026-12-25: "Energy cards are not in the battles. [...] you get energy each turn based on your instinct, and it recycles from the type of
//                 elements that your followers are [...] the follower you have in formation slot 1 gives you the first energy that you get. And then it goes from there"): each new energy is the next
//                 follower's element, squad slot 1, 2, 3 and round again, the round carried on from turn to turn. One knocked out is passed over ("it does leave the energy cycle"). A follower with
//                 no element gives NEUTRAL; one that evolves in the fight gives its new element from then on. The deck's ENERGY CHIPS, which set it till now, are out of the decks.
// A Circuit robot the same, its holder its own (js/circuitcards.js): its bank R.en.hand, its forms in their line's order (R.en.order), its gain as its round ends.
const ENERGY_BANK = { cap: 1, open: 1 };   // (open: a battle's bank opens with this much, the owner, 2026-12-20: "1 energy to start"; it was "Start empty". cap: the bank's most, this many a level; the owner, 2026-12-20: "Cap, energy and my energy Bank at my instinct level and my card count"; it was "your Instinct level x 2")
function _cbBankCap(level) { const k = typeof _cbResKey === "function" ? _cbResKey() : null; return Math.max(1, Math.max(1, level | 0) * ENERGY_BANK.cap + (k === "crosscurrent" ? -1 : k === "open_circuit" ? 1 : 0)); }   // (CROSSCURRENT / OPEN CIRCUIT, 2026-12-22: both sides' caps, the robot's holder reads this too; at least 1)
function cardBattleBankCap() { return cardBattleOneHand() ? _cb.en.hand.length + _cbHandRoom(_cb) : _cbBankCap(_cbInstLevel()); }   // (ONE HAND: the energy the hand has room for)
function _cbElOrder() { return _cbSquadNow().filter(f => f && f.isFollower !== false).sort((a, b) => (a.partySlot === undefined ? 99 : a.partySlot) - (b.partySlot === undefined ? 99 : b.partySlot)); }   // (squad slot 1, 2, 3)
function _cbElNext(E) {   // the next energy's element: the next one standing in the holder's order
    const none = typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : "none", L = E && E.order; if (E && E.chips && E.chips.length) return E.chips[(E.at = E.at || 0, E.at++ % E.chips.length)];   // (chips: a list a test sets, in its order; the game sets none)
    const S = E && Array.isArray(E.supply) ? E.supply : null; if (S && !S.length) return null; let el = none;   // (the deck is out of energy)
    if (L && L.length) for (let k = 0; k < L.length; k++) { const u = L[(E.at || 0) % L.length]; E.at = ((E.at || 0) + 1) % L.length; if (u && !u.dead && u.health > 0) { el = u.element || none; break; } }
    if (!S) return el; const i = S.indexOf(el); return S.splice(i >= 0 ? i : 0, 1)[0];
}
// ENERGY FROM THE DECK (the owner, 2026-12-25: "I think I want to put the energy back into the deck. But your followers draw it out systematically."): the energy cards in your deck are the battle's
// SUPPLY (E.supply, shuffled, apart from the pile the tactic cards are drawn from: "Separate"). Each energy your Instinct gives is pulled out of it by the next follower in squad order, one of that
// follower's own element; with none left, the next energy in the deck, whatever it is ("Pulls any energy"). Spent, it is "Gone for the battle": SHUFFLE does not bring it back, and an empty
// supply gives none. What the bank has no room for is not pulled (the agent's, PROVISIONAL: nothing is lost to a full bank any more). Energy a card or a die makes is on top of the supply.
// Null: no supply, the followers give their elements without end (CARD_BATTLE.supply false: the older checks; the tutorial's scripted battles).
function _cbSupplySet(H, energy) { H.en.supply = CARD_BATTLE.supply !== false && Array.isArray(energy) ? _cbShuffle(energy.slice()) : null; }
function cardBattleSupply(H) { const S = H ? H.en && H.en.supply : _cb.en && _cb.en.supply; return Array.isArray(S) ? S.length : null; }   // (how many are left; null: without end)
function cardBattleEnergyNext(n) {   // the elements the next n energy of yours would be (the bank's hint), nothing changed
    const E = _cb.en; if (!E || !cardBattleDeckOn()) return []; const c = { order: E.order, chips: E.chips, at: E.at, supply: E.supply ? E.supply.slice() : null }, out = []; for (let i = 0; i < n; i++) { const el = _cbElNext(c); if (el) out.push(el); } return out;
}
function _cbBankGain(H, n, cap) {   // n energy into a holder's bank, in its followers' elements by turn, within `cap`: { got, els, lost, dry } (lost: past the cap, with a supply left in the deck; dry: the deck had none to give)
    const E = H && H.en, els = []; let lost = 0, dry = 0; if (!E) return { got: 0, els, lost, dry }; if (!Array.isArray(E.hand)) E.hand = []; const top = Number.isFinite(cap) ? cap : Infinity;
    for (let i = 0; i < (n | 0); i++) { if (E.supply && E.hand.length >= top) { lost++; continue; } const el = _cbElNext(E); if (!el) { dry++; continue; } if (E.hand.length < top) { E.hand.push(el); els.push(el); } else lost++; }
    return { got: els.length, els, lost, dry };
}
function cardBattleBank() {   // the bank as the HUD draws it (js/cardfan.js _cfBank; the tests): on, its energy, its cap, the level, the last link
    const on = cardBattleDeckOn() && !!_cb.en, L = _cb.link; return { on, energy: on ? _cb.en.hand.slice() : [], cap: on ? cardBattleBankCap() : 0, level: _cbInstLevel(), next: on ? cardBattleEnergyNext(1)[0] || null : null, left: on ? cardBattleSupply() : null, debt: _cb.debt || 0, link: L ? { id: L.id, got: L.got, lost: L.lost, els: L.els.slice(), level: L.lv, at: L.at } : null };   // (debt: OVERDRAFT, shown by the bank, js/cardfan.js _cfBank)
}
function _cbBankEnd() {   // END TURN: your turn over (without THE DECK: the old rule, a card of the hand to the one with the least)
    if (!cardBattleDeckOn()) { _cbEnAuto(); return null; }
    const S = typeof circuitTutorialLessonDraw === "function" ? circuitTutorialLessonDraw() : null; if (S && S.hold) return null;   // (THE CIRCUIT'S TUTORIAL: battle 1's MOVE round gains none, so the energy lesson's round holds just the one it names)
    if (cardBattleOneHand() && !_cb.en.gives) return null;   // (ONE HAND: energy is drawn with the cards, _cbRoundDraw; `gives`: the Circuit tutorial's battles, whose decks are not picked yet, keep Instinct's gain)
    const lv = Math.max(1, _cbInstLevel()), owed = (_cb.debt || 0) > 0 ? 1 : 0, r = _cbBankGain(_cb, Math.max(0, lv - owed), cardBattleOneHand() ? cardBattleBankCap() : _cbBankCap(lv)); if (owed) _cb.debt--;   // (OVERDRAFT: each of the next two gains 1 less, counted down here)
    _cb.link = { id: (_cb.link ? _cb.link.id : 0) + 1, lv, got: r.got, lost: r.lost, els: r.els, at: _cbF() };   // (the link, shown: js/cardfan.js _cfLink)
    _cbLogAdd("INSTINCT LV " + lv + " \u00b7 +" + r.got + " ENERGY TO YOUR " + _cbEnWhere() + (owed ? " \u00b7 DEBT: 1 LESS" + (_cb.debt ? ", " + _cb.debt + " TO GO" : ", PAID OFF") : "") + (r.lost ? (_cb.en.supply ? " \u00b7 THE BANK IS FULL \u00b7 " + r.lost + " STAYED IN YOUR DECK" : " \u00b7 " + r.lost + " LOST \u00b7 THE BANK HOLDS " + _cbBankCap(lv)) : "") + (r.dry ? " \u00b7 YOUR DECK IS OUT OF ENERGY" : ""), "you");
    return r;
}
// A MAGE'S PRIMARY ATTACK COSTS ENERGY (the owner, 2026-12-07: "I think mages should cost 1 energy to use their primary attack"): a Mage's (role sniper) basic hit costs MAGE_BASIC_COST, paid
// as its other attacks are (its energy first, then the hand: THE HAND PAYS TOO); with too little it cannot attack that turn (MOVE and BLOCK stay free). The other classes' basic hit is free, as before.
const MAGE_BASIC_COST = 1;
function _cbEqCut(f, kind) { return typeof equipCostCut === "function" ? equipCostCut(f, kind) : 0; }   // (THE EQUIP CARDS IN A BATTLE: the cooldown four and LEY LINE, ENCORE 1 and SHOWSTOPPER 2 off; never under 0)
function cardBattleCost(f, kind, id) {   // what a card costs its follower, in energy
    if (!cardBattleEnergyOn() || !f) return 0; const c = f.evolved && ENERGY_COSTS[f.evolved];
    if (kind === "ult" && typeof vaultSkipOn === "function" && vaultSkipOn(f)) return 0;   // (SKIP TO THE END: js/vaultcards.js)
    if (kind !== "chance" && _cbFree2Now(f)) return 0;   // (DOUBLE TIME: its second order paid nothing)
    // THE PROS/CONS SET (2026-12-22): SHORT FUSE and FIELD RIG's ally 1 less on a Secondary, SHORT FUSE's and FIELD RIG's debts 1 more on the next,
    // EARLY BLOOM 2 less on an Ultimate; all read here, the markers spent as the cost is paid (_cbEnPay) and given back on a refund.
    const n = kind === "basic" ? (f.role === "sniper" && f.team !== "red" ? MAGE_BASIC_COST : 0)   // (A MAGE'S PRIMARY ATTACK: yours; a robot's forms pay nothing yet, docs/FACILITY-CIRCUIT.md §4)
        : kind === "move" && typeof equipCardAtkIs === "function" && equipCardAtkIs(id) ? equipCardAtkCost(id)   // (A CARD ATTACK, its third attack: by the card's rarity, 2026-12-21)
        : kind === "move" ? (c ? Math.max(0, (typeof techSecondCost === "function" && techSecondCost(id) !== undefined ? techSecondCost(id) : c[0]) - (f._cbCap > 0 ? 1 : 0) - _cbEqCut(f, "move")
            - (_cbModFlag(f, "move", "shortFuse") ? 1 : 0) - (f._cbRigDiscR === _cb.round ? 1 : 0) + (f._cbFuseDebt > 0 ? 1 : 0) + (f._cbRigDebt > 0 ? 1 : 0)) : 0)
        : kind === "ult" ? (c ? Math.max(0, c[1] - (_cbModFlag(f, "ult", "earlyBloom") ? 2 : 0) - _cbEqCut(f, "ult")) : 0) : kind === "chance" && cardBattleDeckOn() && typeof tacticCostFor === "function" ? tacticCostFor(id, _cbRole(f)) : 0;   // (THE DECK: a tactic card's, §2.6; a CLASS CARD free on its class and one more on any other, js/decks.js tacticCostFor)
    const n2 = n > 0 ? Math.max(0, n - _cbResCut(kind, id)) : n, n4 = typeof diceKitCost === "function" ? diceKitCost(f, kind, id, n2) : n2, n3 = kind === "chance" && typeof cardWay === "function" ? cardPackCut(_cb, id, cardThawCut(_cb, id, cardWayCost(cardWay(id), n4))) : n4;   /* (CHEAP: 1 less, REFILL: 1 more, MULTIPACK: the second 1 less, back from the ice: 1 less, js/cardburn.js) */ const n5 = n3 > 0 && typeof teamworkLess === "function" ? Math.max(0, n3 - teamworkLess(_cbHolderOf(f))) : n3;   /* (MOREWATT!'s 4th card, the round after) */ return kind === "ult" && c ? Math.max(ULT_COST_LEAST, n5) : n5;   // (RESONANCE: the field's discount, never below 0)
}
// DOUBLE TIME'S SECOND ORDER FREE (the owner, 2026-12-06, docs/TACTIC-VETTING.md: "Second order free"): placed, its follower's next order after its first this round (its action point used: an order, or a
// block card) costs no energy; given, it is spent (the order carries `free2`, and gives it back when taken back). Not a tactic card's cost: those are placed, never an order
function _cbFree2Now(f) { return !!f && f._cbFree2 > 0 && !!_cb.acted && _cb.acted.has(f); }
// THE HAND PAYS TOO (the owner, 2026-12-05: "whenever you're in a card battle and you have one energy on a follower and one energy in your hand, the card, the tactic card, should light up and
// use your energy if it's equipped or if it's used on a follower"): a tactic card's cost is met by the follower's energy and the energy cards in your hand together. It is paid from the follower's
// first (as before, the other elements' cards first), the rest from the hand (a card of the needed element first, then the other elements', then the follower's own), each gone to the used pile as
// a paid card is. THE ATTACKS TOO (the owner, 2026-12-05: "The attacks also need to draw from the energy from the hand and be applicable or selectable [...] in the turn view"; asked whether
// the Ultimate as well: "Both attacks"): a follower's Secondary and Ultimate are paid the same way, its energy first, the rest from the hand (replaces §2.7's "kept on the follower" for the Ultimate).
// Only with THE DECK. The order of paying is the agent's, provisional.
function _cbEnHandPays(kind) { return (kind === "chance" || kind === "move" || kind === "ult" || kind === "basic") && cardBattleDeckOn() && !!_cb.en; }
function _cbEnHandCount(kind) { return _cbEnHandPays(kind) ? _cbPool().length : 0; }   // (THE BANK PAYS TOO)
// HAND FIRST, THEN THE RIGHT EDGE (the owner, 2026-12-19, docs/INSTINCT-BATTLES.md §9.36: "Attacks and cards use unequipped energy from hand first then the energy nearest to the right edge
// of the equipped energy"; asked whether a follower's own attacks too: "Attacks + cards: hand first"): every cost, a tactic card's, a Secondary's, an Ultimate's, a Mage's basic hit, is paid from
// the energy cards in your hand first, the rest from the energy on the follower nearest its plate's right edge (its first card: js/cardfan.js draws index 0 at the right). Replaces the order
// of THE HAND PAYS TOO above (its energy first, then the hand). A tactic card that asks its own element takes that from the hand when one is there, else the one on it nearest the right
// edge. In the hand, the other elements' cards before the follower's own (THE AGENT'S, PROVISIONAL: its own is the one worth keeping, it does not lapse). Without THE DECK the hand pays nothing.
// _cbEnPlan says what would pay, paying nothing (the cost shown while a card is dragged, js/cardfan.js, reads it); _cbEnPay pays it, noting where each card was so a card taken back puts
// it back in its place (_cbEnRefund).
function _cbEnPlan(f, kind, id) {   // { n, hand: indices into the hand, on: indices on it (0 the right edge), each in the order paid }, or null when it cannot be paid
    const n = cardBattleCost(f, kind, id), E = _cb.en; if (!n) return { n: 0, hand: [], on: [] }; if (!E || !f) return null;
    const a = E.on.get(f) || [], H = _cbEnHandPays(kind) ? _cbPool() : []; const px0 = typeof habitPearlAt === "function" ? habitPearlAt(f) : -1; if (a.length + H.length + (px0 >= 0 ? HABIT.pearl - 1 : 0) < n) return null;   // (THE BANK PAYS TOO: `hand` indexes the hand and then the bank)
    const ask = _cbOwnAsk(kind, id, n), hand = [], on = [], hU = new Set(), oU = new Set(), pearl = px0 >= 0 && !!habitPearlPays(f, n, ask), left = () => n - hand.length - on.length - (pearl ? HABIT.pearl - 1 : 0);
    if (pearl) { on.push(px0); oU.add(px0); }   // (A MOLLUSK'S PEARL, js/habits.js: first of all for what costs 2 or more, and pays for 2 of it; for less it goes last, as 1)
    if (ask) for (let j = pearl && energyIs(a[px0], ask.el) ? HABIT.pearl : 0; j < ask.k; j++) { let i = _cbEnFind(H, ask.el, k => hU.has(k)); if (i >= 0) { hand.push(i); hU.add(i); continue; } i = _cbEnFind(a, ask.el, k => oU.has(k) || k === px0); if (i < 0 && !oU.has(px0) && energyIs(a[px0], ask.el)) i = px0; if (i < 0) return null; on.push(i); oU.add(i); }   // (THE DECK: a cost of 3 asks one card of the card's own element, §2.6; a RESONANCE card 2. A plain one before a TWO IN ONE, _cbEnFind)
    for (const own of [false, true]) H.forEach((e, k) => { if (left() > 0 && !hU.has(k) && energyIs(e, f.element) === own) { hand.push(k); hU.add(k); } });
    a.forEach((e, k) => { if (left() > 0 && !oU.has(k) && k !== px0) { on.push(k); oU.add(k); } }); if (left() > 0 && px0 >= 0 && !oU.has(px0)) { on.push(px0); oU.add(px0); }
    if (left() > 0) return null; on.sort((x, y) => x - y); return pearl ? { n, hand, on, pearl } : { n, hand, on };
}
function _cbEnFromHand(f, kind, id, n) { const P = _cbEnPlan(f, kind, id || null), h = _cb.en ? _cb.en.hand.length : 0; return P ? P.hand.filter(i => i < h).length : Math.min(n, _cbEnHandPays(kind) ? h : 0); }   // (how many of a cost the hand pays: the card's tab, 2 ENERGY · 1 FROM HAND)
function cardBattlePayPlan(f, kind, id) { return cardBattleEnergyOn() && f && _cbAlive(f) ? _cbEnPlan(f, kind, id || null) : null; }   // (for the fan: what a card would take, and from where)
function _cbEnPay(f, kind, id) {   // pays a card's cost, the hand first, then the follower's energy from the right edge: the cards paid (.hand: those from the hand), or null when it cannot
    const n = cardBattleCost(f, kind, id), c0 = f && f.evolved && ENERGY_COSTS[f.evolved], capUse = kind === "move" && f && f._cbCap > 0 && !_cbFree2Now(f) && !!c0 && c0[0] > 0;   // (CAPACITOR: its next Secondary 1 less, spent by it)
    const rigUse = kind === "move" && f && f._cbRigDiscR === _cb.round && !_cbFree2Now(f), fuseUse = kind === "move" && f && f._cbFuseDebt > 0 && !_cbFree2Now(f), rigDebtUse = kind === "move" && f && f._cbRigDebt > 0 && !_cbFree2Now(f);   // (FIELD RIG / SHORT FUSE markers, spent by the cast)
    const spendMarks = r => { if (capUse) { f._cbCap--; r.cap = true; } if (rigUse) { f._cbRigDiscR = 0; r.rigDisc = true; } if (fuseUse) { f._cbFuseDebt--; r.fuseDebt = true; } if (rigDebtUse) { f._cbRigDebt--; r.rigDebt = true; } if (typeof diceKitPaid === "function") diceKitPaid(f, kind, id, r); return r; };
    if (!n) return spendMarks([]); const E = _cb.en;
    const P = _cbEnPlan(f, kind, id); if (!P) return null;
    const a = E.on.get(f) || [], fr = _cbEnNwOf(f), PL = _cbPool(), h0 = E.hand.length, fromH = P.hand.map(i => PL[i]), fromBk = P.hand.map(i => i >= h0), fromF = P.on.map(i => a[i]), onFr = P.on.map(i => !!fr[i]), px = typeof habitPearlAt === "function" ? habitPearlAt(f) : -1, pearl = px >= 0 && P.on.indexOf(px) >= 0 ? a[px] : null; if (pearl) habitPearlSet(f, null);
    const tankAt = cardBattleTankLocked(f);   // (FULL TANK, before anything is taken off)
    for (let j = P.on.length - 1; j >= 0; j--) { a.splice(P.on[j], 1); fr.splice(P.on[j], 1); }
    for (const i of P.hand.slice().sort((x, y) => y - x)) _cbPoolCut(i);
    for (const el of fromH.concat(fromF)) E.used.push(el);
    if (!a.length) E.on.delete(f); _cbEnNwSet(f, fr);
    const paid = fromH.concat(fromF); paid.hand = fromH; paid.handAt = P.hand.slice(); if (fromBk.some(Boolean)) paid.handBank = fromBk;   /* (which of them the bank paid) */ paid.onAt = P.on.slice(); paid.onNew = onFr; paid.f = f; paid.worth = n; paid.tankAt = tankAt; cardBattleTankPaid(f, paid); if (pearl) paid.pearl = pearl;   /* (whose price; what it paid for, though some of it may go back into the deck before the order plays, js/habits.js) */ return cardPaidNote(_cb, spendMarks(paid));   // (OPEN CIRCUIT: what was spent this round, in order)
}
function _cbEnWhy(f, kind, id) {   // why a cost cannot be paid, in words
    const n = cardBattleCost(f, kind, id), have = _cbEnCount(f) + _cbEnHandCount(kind); if (n > have) return "NEEDS " + n + " ENERGY \u00b7 HAS " + have;   // (THE HAND PAYS TOO: a tactic card counts the hand's)
    const ask = _cbOwnAsk(kind, id, n); return ask ? "NEEDS " + ask.k + " " + (typeof energyLabel === "function" ? energyLabel(ask.el) : String(ask.el).toUpperCase()) + " ENERGY AMONG ITS " + n : "NEEDS " + n + " ENERGY";
}
function _cbOwnAsk(kind, id, n) { const el = kind === "chance" && n > 0 && cardBattleDeckOn() && typeof tacticNeedsOwn === "function" ? tacticNeedsOwn(id) : null; return el ? { el, k: Math.min(n, typeof tacticOwnCount === "function" ? tacticOwnCount(id) : 1) } : null; }   // (the element a tactic card's cost asks, and how many of it: { el, k }, or null)
function _cbEnRefund(f, paid, nwHand) { if (paid) paid._un = true;   /* (given back: no longer spent, js/cardburn.js cardPaidBack) */ if (typeof diceKitRefund === "function") diceKitRefund(paid); if (paid && paid.cap && f) { f._cbCap = (f._cbCap || 0) + 1; paid.cap = false; }
    if (paid && f) { if (paid.rigDisc) { f._cbRigDiscR = _cb.round; paid.rigDisc = false; } if (paid.fuseDebt) { f._cbFuseDebt = (f._cbFuseDebt || 0) + 1; paid.fuseDebt = false; } if (paid.rigDebt) { f._cbRigDebt = (f._cbRigDebt || 0) + 1; paid.rigDebt = false; } } if (!paid || !paid.length || !f) return; const E = _cb.en;
    const mine = !!_cb.turn && _cb.turn.who === "you" && !_cb.playing, H = paid.hand || [], F = paid.slice(H.length);   // (THE HAND PAYS TOO: in your round, a card paid from the hand goes back to the hand; later, onto the follower, as before)
    for (const el of paid) { const i = E.used.lastIndexOf(el); if (i >= 0) E.used.splice(i, 1); }
    const at = (L, j) => L && L[j] !== undefined ? L[j] : 1e9;   // (HAND FIRST: each card back in its place, the hand's and the follower's, as it was when paid)
    if (mine) H.map((el, j) => [at(paid.handAt, j), el, !!(paid.handBank && paid.handBank[j])]).sort((p, q) => p[0] - q[0]).forEach(([i, el, bk]) => { if (bk && cardBattleStoreOn()) { _cbStoreOf(_cb).push(el); return; } E.hand.splice(Math.min(i, E.hand.length), 0, el); });   // (one the bank paid: back to the bank)
    let a = E.on.get(f); if (!a) { a = []; E.on.set(f, a); } const fr = _cbEnNwOf(f);
    F.map((el, j) => [at(paid.onAt, j), el, mine && !!(paid.onNew && paid.onNew[j])]).sort((p, q) => p[0] - q[0]).forEach(([i, el, nw]) => { if (nw && nwHand) { _cbEnHome(el, _cbUndoTook(f, el)); return; } const k = Math.min(i, a.length); a.splice(k, 0, el); fr.splice(k, 0, nw); });   // (nwHand: a tactic card taken back, its energy attached this round to the hand)
    if (!mine) for (const el of H) { a.push(el); fr.push(false); }
    if (!a.length) E.on.delete(f); _cbEnNwSet(f, fr); if (paid.pearl && typeof habitPearlSet === "function") habitPearlSet(f, paid.pearl); cardBattleTankPaid(f, paid, true); }
// THIS ROUND'S ENERGY (the owner, 2026-12-19, §9.36: "Make sure you only return energy that was placed this turn with reset button"; the draft, design/battle/laying/4-reset.jpg, approved:
// "Yes, build them"): what you attached this round, by follower, a flag for each card on it, in its order (E.nw: f -> { el: its cards as last seen, fr: a flag each }). Kept in step by
// attaching, paying, giving back, rearranging and RESET; anything else that changes a follower's energy (the cube's options, a card), the same count of each element stays this round's, the newest
// (leftmost). Wiped when the round plays out (END TURN) and as your round begins. RESET gives it back to the hand (_cbEnNwBack); what was on it before stays. The fan rings it, dashed.
function _cbEnNw(f) {
    const E = _cb.en; if (!E || !E.nw || !f) return null; const r = E.nw.get(f); if (!r) return null; const a = E.on.get(f) || [];
    if (r.el.length !== a.length || r.el.some((e, i) => e !== a[i])) { const want = {}; r.el.forEach((e, i) => { if (r.fr[i]) want[e] = (want[e] || 0) + 1; }); r.fr = a.map(() => false); for (let i = a.length - 1; i >= 0; i--) if (want[a[i]] > 0) { r.fr[i] = true; want[a[i]]--; } r.el = a.slice(); }
    if (!r.fr.some(Boolean)) { E.nw.delete(f); return null; } return r;
}
function _cbEnNwOf(f) { const r = _cbEnNw(f), n = ((_cb.en && _cb.en.on.get(f)) || []).length; return r ? r.fr.slice() : new Array(n).fill(false); }
function _cbEnNwSet(f, fr) { const E = _cb.en; if (!E) return; if (!E.nw) E.nw = new Map(); if (fr && fr.some(Boolean)) E.nw.set(f, { el: (E.on.get(f) || []).slice(), fr: fr.slice() }); else E.nw.delete(f); }
function _cbEnNwClear() { if (_cb.en) _cb.en.nw = new Map(); }
function cardBattleEnergyFresh(f) { const r = cardBattleEnergyOn() ? _cbEnNw(f) : null; return r ? r.fr.map((x, i) => x ? i : -1).filter(i => i >= 0) : []; }   // which of its cards (by index, 0 the plate's right edge) were attached this round
function _cbEnNwBack(f) {   // RESET: the energy attached to f this round back to the hand; how many
    const r = _cbEnNw(f); if (!r) return 0; const E = _cb.en, a = E.on.get(f) || [], back = [];
    for (let i = a.length - 1; i >= 0; i--) if (r.fr[i]) { back.unshift(a[i]); a.splice(i, 1); }
    E.nw.delete(f); if (!a.length) E.on.delete(f); _cbEnNwBack.bank = 0; for (const el of back) if (_cbEnHome(el, _cbUndoTook(f, el))) _cbEnNwBack.bank++; if (typeof diceKitEnergy === "function") diceKitEnergy(f, a.length ? a[a.length - 1] : null);
    E.placed = Array.from(E.nw.keys()).some(g => !!_cbEnNw(g)); return back.length;
}
// REARRANGING (the owner, 2026-12-19, §9.36: "you should be able to rearrange them"; the draft, 5-rearrange.jpg, approved): in your planning, one of a follower's energy cards held on its plate and
// slid along the row is put where it is let go (js/cardfan.js), the others making room: the order it pays in (HAND FIRST, THEN THE RIGHT EDGE). True when it moved
function cardBattleEnergyMove(f, from, to) {
    if (!cardBattleEnergyOn() || !_cb.turn || _cb.turn.who !== "you" || _cb.playing || !f || !_cbAlive(f)) return false; const a = _cb.en.on.get(f); if (!a) return false;
    from = from | 0; to = Math.max(0, Math.min(a.length - 1, to | 0)); if (from < 0 || from >= a.length || from === to) return false;
    const fr = _cbEnNwOf(f), el = a.splice(from, 1)[0], nw = fr.splice(from, 1)[0]; a.splice(to, 0, el); fr.splice(to, 0, nw); _cbEnNwSet(f, fr); _cbUndoNote("mv", { f, el, from, to }); _cbRefresh(); return true;
}
function cardBattleEnergyBoost(f, hit) {   // js/damage.js: each matching energy left on it, +10% to its Secondary and, in its turn, its Ultimate (§2.11)
    if (!cardBattleEnergyOn() || !f || !hit) return 1;
    // THE PROS/CONS SET (2026-12-22): CROSSCURRENT makes each matching energy +20% instead of +10%, both sides (AFFINITY, which doubled
    // it on one attack, cut 2026-12-26); MISWIRE counts every energy on it as matching, uncapped (the owner), and lapses them all after (_cbActEnd).
    const rate = _cbResKey() === "crosscurrent" ? 0.20 : ENERGY_HAND.boost;
    const T = _cb.turn, mods = T && ((T.who === "act" && T.f === f && T.mods) || (T.who === "foe" && T.cast && T.cast.f === f && f._cbModsOn) || (T.who === "foe" && T.a === f && f._cbModsOn)) || f._cbModsOn || null;
    const mis = !!(mods && mods.some(C => C.miswire));
    const all = f.isRival && typeof circuitEnergyOf === "function" ? circuitEnergyOf(f) : cardBattleEnergyOf(f);
    if (!f.evolved) { if (f.element !== ENERGY_NONE || hit.which !== "main") return 1; const k = mis ? all.length : _cbEnMatching(f); return k ? 1 + rate * k : 1; }   // NEUTRAL (the owner, 2026-12-19: §9.31)
    const cond = !mis && all.some(el => energyIs(el, "electric") && !energyIs(el, f.element) && typeof passivesConductive === "function" && passivesConductive(f));
    const n = mis ? all.length : all.filter(el => energyIs(el, f.element) || (energyIs(el, "electric") && typeof passivesConductive === "function" && passivesConductive(f))).length; if (!n) return 1;   // (CONDUCTIVE SKIN)   // (a robot's form: its own energy, R4)
    const ult = !!T && ((T.who === "act" && T.f === f && T.kind === "ult") || (T.who === "foe" && T.cast && T.cast.f === f && T.cast.kind === "ult"));
    return hit.which === "alt" || ult ? 1 + (cond ? Math.min(0.30, rate * n) : rate * n) : 1;   // (CONDUCTIVE SKIN: total capped +30%; CROSSCURRENT/MISWIRE as before)
}
function _cbEnHandHTML(f) {   // the hand of energy cards, in the column (dragged onto one of yours)
    if (!cardBattleEnergyOn()) return ""; const E = _cb.en, lab = el => typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), col = el => typeof energyColor === "function" ? energyColor(el) : "#fff";
    const yours = !!_cb.turn && _cb.turn.who === "you" && !_cb.playing;
    const en = '<div class="cb-enh cb-bankh"><i class="cb-enl">' + (cardBattleDeckOn() && !cardBattleOneHand() ? "ENERGY BANK " + E.hand.length + "/" + cardBattleBankCap() : "ENERGY") + '</i>' + (E.hand.length || (cardBattleDeckOn() && E.dull && E.dull.length) ? E.hand.map(el => '<div class="cb-card cb-en' + (yours ? " ready" : " wait") + '" data-kind="energy" data-id="' + _cbEsc(el) + '" style="--k:' + col(el) + '" title="' + _cbEsc(lab(el)) + ' ENERGY: drop it on one of yours">' + (typeof energyGlyph === "function" ? energyGlyph("energy") : "") + '<b>' + _cbEsc(lab(el)) + '</b></div>').join("")
        + (cardBattleDeckOn() && E.dull ? E.dull.map(el => _cbDullHTML("energy", el, col(el), (typeof energyGlyph === "function" ? energyGlyph("energy") : "") + '<b>' + _cbEsc(lab(el)) + '</b>')).join("") : "") : '<i class="cb-enn">' + (cardBattleDeckOn() && !cardBattleOneHand() ? "THE BANK IS EMPTY" : "NONE IN HAND") + '</i>') + '</div>';
    if (!cardBattleDeckOn()) return en;
    // THE DECK: the hand's tactic cards, a chip each (dragged onto an enemy, the one shown plays it; onto one of yours, that one does), and what the deck still holds
    const T = _cb.tc, isYou = typeof player !== "undefined" && !!player && f === player, kcol = c => c.el ? col(c.el) : c.kind === "block" ? CARD_BATTLE_BLOCK.col : c.kind === "team" ? CARD_BATTLE_TEAM.col : "#ffe733";
    let cards;   // (in your own column, rule 13a: each card as the follower who can play it reads it; none can, as one of its class reads it, else as the first does)
    if (isYou) { const per = _cbSquad().filter(_cbAlive).map(g => cardBattleCards(g).filter(c => c.hand)); cards = per.length ? per[0].map((c, i) => per.map(h => h[i]).filter(x => x && x.ready).sort((a, b) => (a.cost || 0) - (b.cost || 0))[0] || per.map(h => h[i]).find(x => x && x.why && !/'S CARD$/.test(x.why)) || c) : []; }
    else cards = f && _cbAlive(f) ? cardBattleCards(f).filter(c => c.hand) : [];
    const others = c => !c.ready && !c.queued && _cbSquad().some(g => g !== f && _cbAlive(g) && cardBattleCards(g).some(x => x.hand && x.kind === c.kind && x.id === c.id && x.ready));   // (another of yours could play it: it can be lifted and dropped on that one; let go on an enemy, the one shown says why not)
    const dullT = (T.dull || []).map(id => { const C = CARD_CHANCE[id], d = typeof tacticDef === "function" ? tacticDef(id) : null, el = typeof tacticElement === "function" ? tacticElement(id) : null; return _cbDullHTML(C && C.team ? "team" : "chance", id, el ? col(el) : C && C.team ? CARD_BATTLE_TEAM.col : "#ffe733", '<b>' + _cbEsc(d && d.name ? d.name : String(id).toUpperCase()) + '</b>'); }).join("");   // (THE DISCARD: dulled, with the hand till your next turn)
    const tc = '<div class="cb-enh cb-tch"><i class="cb-enl">CARDS</i>' + (cards.length || dullT ? cards.map(c => '<div class="cb-card cb-tc' + (yours && (c.ready || others(c)) ? " ready" : " wait") + (c.queued ? " queued" : "") + (c.setupHide ? " cb-tuck" : "") + '" data-kind="' + c.kind + '" data-id="' + _cbEsc(c.id || "") + '" style="--k:' + kcol(c) + '" title="' + _cbEsc(c.name + ": " + (c.fx || "")) + '"><b>' + _cbEsc(c.name) + '</b><small>' + _cbEsc(c.queued ? "ORDER " + c.queued + " \u00b7 TAKE BACK" : c.st ? c.st : c.cost ? c.cost + " ENERGY" : "FREE") + '</small></div>').join("") + dullT : '<i class="cb-enn">NONE IN HAND</i>') + '<i class="cb-enn cb-left">' + _cbPileLeft(_cb) + (_cbPileLeft(_cb) === 1 ? ' CARD' : ' CARDS') + ' IN THE DECK' + (T.name ? ' \u00b7 ' + _cbEsc(T.name) : "") + '</i></div>';
    return en + tc;
}
function _cbDullHTML(kind, id, k, inner) { return '<div class="cb-card cb-dull wait' + (kind === "energy" ? " cb-en" : " cb-tc") + '" data-kind="' + kind + '" data-id="' + _cbEsc(id) + '" data-dull="1" style="--k:' + k + '" title="DISCARD: it goes at your next turn, replaced">' + inner + '<small>DISCARD</small></div>'; }   // (a dulled card in the hand: never lifted to be played, _cbDragStart)
function _cbEnWords(f) {   // its energy, as pips in their elements' colours (hollow: another element's, this round only)
    const a = cardBattleEnergyOf(f); if (!a.length) return cardBattleEnergyOn() ? " · NO ENERGY" : "";
    return " · " + a.map(el => '<em style="color:' + (typeof energyColor === "function" ? energyColor(el) : "#fff") + '">' + (energyIs(el, f.element) ? "●" : "○") + "</em>").join("");
}
// A FOLLOWER'S ROSTER TILE, OR ITS TWO (QUICK STEP reworked, the owner, 2026-12-19: "a second roster tile for that follower and make it one first attack and second attack"): the round a card
// that gives a second order is on it (cardBattleTiles), it has a tile for each order, 1ST and 2ND (data-n), each with what it holds (data-ord: js/cardfan.js _cfPlate): the one waiting is lit
// when its follower is shown, one with its order is held. Both are its follower's (data-i): tapped, dragged or dropped on as any tile. Any other follower: one tile, as before
function _cbChipHTML(f, i, shown, T0) {
    const nm = _cbEsc(typeof unitTypeLabel === "function" ? unitTypeLabel(f) : ""), one = !_cbAlive(f) ? "down" : _cb.charge.has(f) ? "charge" : planOn() && !_cb.playing && _cb.orders.some(o => o.f === f) && _cbSpent(f) ? "held" : _cbSpent(f) && T0 ? "done" : f === shown ? "now" : "next";
    if (cardBattleTiles(f) < 2 || one === "down" || one === "charge") return '<i data-i="' + i + '" class="cb-chip ' + one + (_cbResting(f) ? " rests" : "") + '"' + _cbDiceMark(f) + _cbFxMark(f) + _cbTxMark(f) + '>' + nm + '</i>';
    const got = cardBattleTileN(f), plan = planOn() && !_cb.playing; let h = "";
    for (let n = 1; n <= 2; n++) { const st = !plan ? one : n <= got ? "held" : f === shown && n === got + 1 ? "now" : "next";
        h += '<i data-i="' + i + '" data-n="' + n + '" data-ord="' + _cbEsc(cardBattleTileWord(f, n)) + '" class="cb-chip cb-tile' + n + " " + st + '"' + _cbDiceMark(f) + (n === 1 ? _cbFxMark(f) : "") + _cbTxMark(f) + '>' + nm + '</i>'; }
    return h;
}
function _cbBandAlly(ev) {   // one of yours under the finger over the pop-up: its chip, its column, else the one shown
    const d = typeof document !== "undefined" && document.elementFromPoint ? document.elementFromPoint(ev.clientX, ev.clientY) : null, sq = _cb.squad || [];
    const ch = d && d.closest ? d.closest(".cb-chip[data-i]") : null; if (ch) { const f = sq[+ch.getAttribute("data-i")]; return f && _cbConduitOk(f) ? f : null; }
    const c = d && d.closest ? d.closest(".cb-col") : null; if (c && c._f && _cbConduitOk(c._f)) return c._f;
    return _cbEls && _cbEls.popF && _cbConduitOk(_cbEls.popF) ? _cbEls.popF : null;
}
// THE DECK, STEP 4 (build 2026-11-17fv; docs/INSTINCT-BATTLES.md §2.1, §2.5a, §2.6, §9 step 4; the owner, 2026-12-04: "Step 4"; js/decks.js holds the run's decks). With CARD_BATTLE.deck (the same switch):
//   THE DECK      the battle is dealt from the deck in use (js/decks.js deckActive): its energy cards are the energy pool (step 3's stand-in pool retired), its tactic cards a pool of their own.
//   (SUPERSEDED 2026-12-19, ONE DECK, A HAND OF SIX, THE DRAW BY INSTINCT, below at DECK_RULE: one shuffled pile, one hand of six, the draw the Instinct level; what follows is how it was.)
//   THE HAND      the squad's: the energy cards (step 3) and the TACTIC CARDS drawn one a round (one more for each TACTIC upgrade of Instinct), so the opening hand is one of each (§2.4 rule 16).
//                 The tactic cards are the twelve chance cards (and BLOCK till 2026-12-11, now each follower's own), as cards of the deck, with a cost each (js/decks.js TACTIC_COSTS, §2.6; a cost of 3 asks one card of the card's own element);
//                 a class's card is free on a follower of that class and one energy more than listed on any other (the owner, 2026-12-06: docs/TACTIC-VETTING.md; it was: its class's only), given the energy from the hand (§2.6). A follower's own cards are its Basic, Secondary, Ultimate and MOVE; BLOCK only from
//                 the hand (§2.2 rule 5); the per-follower deal (THE DEAL) is off. A tactic card is dragged onto an enemy (the follower shown plays it) or onto one of yours (that one plays it).
//   SHUFFLE       once the deck's energy or its tactic cards have run out, a SHUFFLE card is in the hand: no energy, a follower's action; played, the used cards of both kinds go back into the deck,
//                 dealt from next round; not played, the deck stays empty (§2.5a). It is nobody's card: it comes by itself.
//   NOT BUILT     the STYLE cards about the old deal (LUCKY DRAW, SLEIGHT, STACKED DECK, SECOND WIND, FINISHER) do nothing in a deck battle (open); the robots' decks (FACILITY-CIRCUIT.md §4, RI).
// The agent's, provisional: the hand's most (6 tactic cards), a card a round, that unplayed cards stay in the hand, OVERCHARGE's reading with a shared hand (REDRAW's too, until it was cut, 2026-12-06).
CARD_BATTLE.deck = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.instinct === true;
const DECK_HAND = { draw: 1, max: 6 };
// THE STYLE CARDS ON THE HAND (build 2026-11-17gw; the owner, 2026-12-05, DEALT-CARDS.md §6.4.91): the worn cards about the old deal, rewritten for the shared hand (one energy and one tactic card a round):
//   SLEIGHT       your hand draws one more tactic card each round (since 2026-12-20 and holds one more: THE HAND'S RAISES, _cbHandRaise)
//   STACKED DECK  you see which tactic card you will draw next round (the deck's line in the fan: NEXT: its name)
//   SECOND WIND   the first time its wearer falls under a third of its health in a battle, a PERFECT BLOCK comes to your hand
//   FINISHER      when its wearer defeats an enemy, you draw a tactic card at once
//   LUCKY DRAW    once a battle, one extra tactic card (THE AGENT'S READING: in the opening hand; since 2026-12-20 the battle's first turn holds and draws one more: _cbHandRaise)
// Where two followers wear the same card, it counts once (the agent's, said in the question). THE AGENT'S, PROVISIONAL: SECOND WIND's PERFECT BLOCK, played, goes with the used cards as any card does.
function _cbStyleWorn(kind) { return typeof _cbTactic === "function" && _cbSquad().some(f => f && _cbAlive(f) && !!_cbTactic(f, kind)); }
function cardBattleNextTactic() { if (!cardBattleDeckOn() || !_cbStyleWorn("stacked_deck")) return null; const top = _cbPileTop(_cb), id = top ? top.id : null, d = top && top.kind === "tactic" && typeof tacticDef === "function" ? tacticDef(id) : null; return d ? d.name : top && top.kind === "energy" ? (typeof energyLabel === "function" ? energyLabel(id) : String(id).toUpperCase()) + " ENERGY" : id ? String(id).toUpperCase() : "NONE"; }   // (ONE DECK: the deck's top card, energy or not)
function _cbStyleTick() {   // SECOND WIND and FINISHER on the shared hand, as they come
    if (!cardBattleDeckOn() || !_cb.tc) return;
    for (const f of _cbSquad()) { if (!f || !_cbAlive(f)) continue; const lab = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT";
        const sw = _cbTactic(f, "second_wind"); if (sw && !f._cbSecond && f.maxHealth > 0 && f.health < f.maxHealth * sw.under) { f._cbSecond = true; _cb.tc.hand.push("perfect_block"); _cb.say = { text: lab + " \u00b7 SECOND WIND \u00b7 A PERFECT BLOCK TO YOUR HAND", until: _cbF() + 120 }; _cbRefresh(); }
        if (f._cbFinisher) { f._cbFinisher = false; if (_cbTactic(f, "finisher")) { const n0 = _cb.tc.hand.length; _cbTcDraw(1); if (_cb.tc.hand.length > n0) { _cb.say = { text: lab + " \u00b7 FINISHER \u00b7 A CARD DRAWN", until: _cbF() + 120 }; _cbRefresh(); } } } }
}
function _cbTcFresh() { return { pool: [], used: [], hand: [], dull: [], gone: [], burned: 0, way: {}, draw: 0, short: 0, name: "", opened: false }; }   // (gone: ASH LEDGER, 2026-12-22: out of the battle, SHUFFLE never brings it back)   // (opened: the battle's first draw made; the deck helper's `help` REMOVED 2026-12-20)
_cb.tc = _cbTcFresh();
function cardBattleDeckOn() { return CARD_BATTLE.deck === true && cardBattleEnergyOn(); }
function cardBattleDeckState() { const T = _cb.tc || _cbTcFresh(), on = cardBattleDeckOn(); return { on, name: T.name, hand: on ? T.hand.slice() : [], pool: T.pool.length, used: T.used.length, draw: on ? cardBattleDrawN() : DECK_HAND.draw + T.draw, left: _cbPileLeft(_cb), handN: _cb.en ? _cbPileHandN(_cb) : 0, max: _cbHandMax(_cb), energyPool: _cb.en ? _cb.en.pool.length : 0, energyUsed: _cb.en ? _cb.en.used.length : 0 }; }
function _cbTcDraw(n) { return _cbPileDraw(_cb, n, "tactic", true); }   // (ONE DECK: the deck's next cards that are not energy, within the hand's cap, its Instinct level since 2026-12-20, _cbHandMax)
// ONE DECK, A HAND OF SIX, THE DRAW BY INSTINCT (the owner, 2026-12-19, docs/TACTIC-VETTING.md "The draw rule"; docs/INSTINCT-BATTLES.md §9.37). SUPERSEDED IN PART 2026-12-20 by ENERGY FROM
// INSTINCT (above, _cbBankGain; the owner: "energies and tactic cards are different things"; "Energy = level, cards = level"): the energy chips are no longer in the pile and never drawn, and
// there is no opening hand ("the cards you get are also equal to the energy level, and those are drawn in at the beginning of each turn. You can still have up to 6"). What stands:
//   THE PILE     the deck's CARDS (its tactic cards: everything that is not an energy chip), shuffled once. `pile` is still the order, a mark for each card left (all "t" now; "e" read as
//                before should a list hold energy, as an old test's may); a holder H is { en, tc, pile }: yours is _cb itself, a Circuit robot's its own (js/circuitcards.js).
//   THE HAND     as many cards as its holder's Instinct level at most, six at the top (_cbHandMax; the owner, 2026-12-20: "Yes, hand = Instinct too"; it was six at every level; SHUFFLE, which
//                comes by itself, is not counted; the bank is not the hand); a draw over it is not drawn, the card stays on the deck.
//   EACH TURN    at its start, as many cards as your Instinct level (1 at the start, 6 at the top), off the top; the battle's first turn too (no opening hand since 2026-12-20). What adds a card
//                a round (UPLINK, SLEIGHT) asks for one over the level, and LUCKY DRAW one more on the battle's first draw; since 2026-12-20 (the owner, docs/TACTIC-VETTING.md "The cards
//                the caps silenced, and turn 1") each RAISES THE HAND'S CAP too, so the extra card fits (_cbHandRaise below).
//   KEPT         the cards stay in the hand when your round ends (2026-12-19); a DISCARD is how a card leaves.
//   THE DISCARD  (the owner, 2026-12-19: "Have a discard option that dulls out the card [...]"; "Extra, one for one"; "Any number, free"): while you plan your turn, any CARD of the hand may be
//                DULLED (cardBattleDull) and undone (cardBattleUndull); energy is in the bank, not the hand, so no energy is dulled since 2026-12-20. A dulled card waits in its holder's
//                `tc.dull`: still in the hand's six, never played. At the start of the next turn every dulled card goes to the used pile and as many cards come off the top first, before the
//                Instinct draw, within the hand's cap (_cbDullFlush).
// THE DECK HELPER (the drone, SEARCH ENERGY, REFRESH HAND; 2026-12-20, §9.43) is REMOVED (the owner, 2026-12-20: "I'm sorry I had you make this whole little deck bot thing, but I think the real
// solution here is [...]"; "Remove it"): with energy never drawn, no draw can miss it.
const DECK_RULE = { max: 6, open: 5, openEnergy: 2, openOther: 2, oneMax: 7, refresh: true };   /* (refresh: A FRESH HAND EVERY ROUND, the owner, 2026-12-27, below; false: the hand kept from round to round, the opening five, as it was) */   // (ONE HAND, the owner, 2026-12-25: "you draw five at first, and then you draw equal to your instinct level and also you have an energy max hand size is 7"; the first five holding 2 energy and 2 others at least, as the opening hand of 2026-12-19 did: THE AGENT'S, PROVISIONAL)
//   // (the hand's most at the top of Instinct, its cap your level below it since 2026-12-20, _cbHandMax; `open`, `openEnergy` and `openOther`, the opening hand of six, REMOVED 2026-12-20)
function _cbPileSync(H) {   // the marks agree with the two lists (a list set from outside: marks remade, shuffled)
    const E = H.en, T = H.tc; let P = H.pile; if (!Array.isArray(P)) P = H.pile = []; let e = 0; for (let i = 0; i < P.length; i++) if (P[i] === "e") e++;
    if (e === E.pool.length && P.length - e === T.pool.length) return P;
    P.length = 0; for (let i = 0; i < E.pool.length; i++) P.push("e"); for (let i = 0; i < T.pool.length; i++) P.push("t"); _cbShuffle(P); return P;
}
function _cbPileShuffle(H, energy, tactics) {   // one shuffle of everything given: the two lists in the pile's order, and its marks (with the deck since 2026-12-20, `energy` is empty: the chips are not drawn)
    const all = energy.map(id => ["e", id]).concat(tactics.map(id => ["t", id])); _cbShuffle(all); H.en.pool = []; H.tc.pool = []; H.pile = [];
    for (const c of all) { H.pile.push(c[0]); (c[0] === "e" ? H.en.pool : H.tc.pool).push(c[1]); }
}
function _cbPileHandN(H) { let n = -cardHereN(H) + (H.tc.dull ? H.tc.dull.length : 0) + (cardBattleOneHand() ? H.en.hand.length + (H.en.dull ? H.en.dull.length : 0) : 0); for (const id of H.tc.hand) if (id !== "shuffle") n++; return n; }   // (the hand's cards, a dulled one still among the six; the bank is not counted, 2026-12-20)
function _cbDullFlush(H, noDraw) {   // THE DISCARD at the start of a turn: every dulled card to the used pile, and as many off the top in its place (within the six; noDraw: the caller draws them, _cbRoundDraw); how many were discarded
    const E = H.en, T = H.tc, n = (E.dull ? E.dull.length : 0) + (T.dull ? T.dull.length : 0); if (!n) return 0;
    for (const el of E.dull || []) (cardBattleOneHand() ? E.used : E.hand).push(el); for (const id of T.dull) T.used.push(id); E.dull = []; T.dull = []; cardThawTrim(H); if (!noDraw) _cbPileDraw(H, n); return n;   /* (an energy dulled by an old save's hand: back to the bank) */
}
// THE DISCARD, yours: a card of the hand dulled (kind "tactic", its id), or undone; only while you plan your turn. True when it moved. No energy since 2026-12-20 (it is in the bank)
function cardBattleDullOk() { return cardBattleDeckOn() && _cb.phase === "on" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing && !!_cb.tc.opened && !(typeof circuitTutorialLessonDraw === "function" && circuitTutorialLessonDraw()); }   // (not in the Circuit tutorial's scripted rounds, whose hands are its lessons: the agent's, provisional)
function cardBattleDull(kind, id) {
    if (kind !== "energy" && cardHereOnly(_cb, id)) return cardHerePut();   // (NEVER HERE: its chip puts it back in the pile, js/cardburn.js)
    if (_cb.ashPick && _cb.ashPick.id && id) return cardFeedPick(kind, id);   // (FEED THE FIRE waits for the card to burn, js/cardburn.js)
    if (_cb.ashPick && id && id !== "ash_ledger" && id !== "shuffle" && (kind !== "energy" || cardBattleOneHand())) return cardBattleAshPick(id, kind);   // (ASH LEDGER armed: this DISCARD tap burns the card instead)
    if (!cardBattleDullOk() || !id || id === "shuffle" || (kind === "energy" && !cardBattleOneHand())) return false; const L = kind === "energy" ? _cb.en : _cb.tc; if (!L.dull) L.dull = [];
    const i = L.hand.indexOf(id); if (i < 0) return false; L.dull.push(L.hand.splice(i, 1)[0]); _cbShuffleCheck(); _cbUndoNote("dull", { kind, id });
    _cb.say = { text: "DISCARD \u00b7 " + _cbDullName(kind, id) + " \u00b7 REPLACED AT YOUR NEXT TURN", until: _cbF() + 120 }; _cbRefresh(); return true;
}
function cardBattleUndull(kind, id) {
    if (!cardBattleDullOk() || (kind === "energy" && !cardBattleOneHand())) return false; const L = kind === "energy" ? _cb.en : _cb.tc, i = L.dull ? L.dull.indexOf(id) : -1; if (i < 0) return false;
    L.hand.push(L.dull.splice(i, 1)[0]); _cbShuffleCheck(); _cbUndoNote("keep", { kind, id }); _cb.say = { text: _cbDullName(kind, id) + " \u00b7 KEPT", until: _cbF() + 90 }; _cbRefresh(); return true;
}
function _cbInstLevel() { const I = _cb.inst; return instinctOn() && I ? I.level : INSTINCT.start; }
function cardBattleDulled() { return { energy: _cb.en && _cb.en.dull ? _cb.en.dull.slice() : [], tactic: _cb.tc && _cb.tc.dull ? _cb.tc.dull.slice() : [] }; }
function _cbDullName(kind, id) { if (kind === "energy") return (typeof energyLabel === "function" ? energyLabel(id) : String(id).toUpperCase()) + " ENERGY"; const d = typeof tacticDef === "function" ? tacticDef(id) : null; return d && d.name ? d.name : String(id).toUpperCase(); }
function _cbPileLeft(H) { return H && H.en && H.tc ? H.en.pool.length + H.tc.pool.length : 0; }
// THE HAND'S MOST IS ITS INSTINCT LEVEL (the owner, 2026-12-20: "Cap, energy and my energy Bank at my instinct level and my card count"; asked: "Yes, hand = Instinct too"), the level's part never
// over DECK_RULE.max; a hand already over it (a level lost, a raise ended) keeps its cards and draws none.
// THE HAND'S RAISES (the owner, 2026-12-20, docs/TACTIC-VETTING.md "The cards the caps silenced, and turn 1"; "Each adds 1, no ceiling"): over the level's part, each raises the hand's cap AND its
// turn's draw by 1, so the hand may go over six:
//   UPLINK      the Technomancer's cube option: once played, for the rest of the battle ("Raise your hand cap by 1"; tc.draw, set by js/cubeoptions.js)
//   SLEIGHT     an equip card, worn by any follower of the holder's: while worn ("No, one SLEIGHT counts": two worn are still +1)
//   LUCKY DRAW  an equip card, worn: the battle's first turn only, its cap and its draw ("Start with +1 hand cap")
// A Circuit robot by the same rule ("Same rules if they hold one"): its forms' worn cards and its tc.draw; no robot holds one today.
function _cbHolderForms(H) { return H === _cb ? _cbSquad() : (typeof _cb.foes !== "undefined" && _cb.foes ? _cb.foes : []); }
function _cbHolderWorn(H, kind) { return typeof _cbTactic === "function" && _cbHolderForms(H).some(f => f && _cbAlive(f) && !!_cbTactic(f, kind)); }
function _cbHandFirst(H) { const T = H === _cb ? _cb.tc : H; return !!T && (!T.opened || !!T.first); }   // (the battle's first turn: before its first draw, and through the turn it was made)
function _cbHandRaise(H) { if (!H) return 0; return (H.tc ? Math.max(0, H.tc.draw | 0) : 0) + (_cbHolderWorn(H, "sleight") ? 1 : 0) + (_cbHandFirst(H) && _cbHolderWorn(H, "lucky_draw") ? 1 : 0); }
function _cbHandMax(H) { if (cardBattleOneHand()) return Math.max(1, DECK_RULE.oneMax - (typeof _cbResKey === "function" && /^(open_circuit|crosscurrent)$/.test(_cbResKey() || "") ? 1 : 0)) + _cbHandRaise(H);   /* (ONE HAND: 7 at every level; both RESONANCE cards take one off both sides' hands) */
    const lv = H === _cb ? _cbInstLevel() : ((H && H.inst && H.inst.level) || 1), base = Math.min(DECK_RULE.max, Math.max(1, lv | 0)); return Math.max(1, base + (typeof _cbResKey === "function" && _cbResKey() === "open_circuit" ? -1 : 0)) + _cbHandRaise(H); }   // (OPEN CIRCUIT: both hand caps 1 less, at least 1, the raises on top; a hand over it keeps its cards, draws none)
function _cbPileDraw(H, n, kind, strict) {   // n cards off the pile into the hand: the top, or the next of a kind ("energy", "tactic"; none left: the top, unless strict); how many came
    const P = _cbPileSync(H); let got = 0;
    for (let i = 0; i < n; i++) { if (_cbPileHandN(H) >= _cbHandMax(H) || !P.length) break; let at = P.length - 1;
        if (kind) { const k = P.lastIndexOf(kind === "energy" ? "e" : "t"); if (k >= 0) at = k; else if (strict) break; }
        if (P.splice(at, 1)[0] === "e") H.en.hand.push(H.en.pool.pop()); else H.tc.hand.push(H.tc.pool.pop()); got++; }
    return got;
}
function _cbPileTop(H) { const P = _cbPileSync(H); if (!P.length) return null; return P[P.length - 1] === "e" ? { kind: "energy", id: H.en.pool[H.en.pool.length - 1] } : { kind: "tactic", id: H.tc.pool[H.tc.pool.length - 1] }; }
function cardBattleDrawN() { const I = _cb.inst, lv = instinctOn() && I ? I.level : INSTINCT.start; return Math.max(1, lv) + _cbHandRaise(_cb); }   // (the cards a turn of yours draws, over the discard's replacements: the level and THE HAND'S RAISES)
function _cbRoundDraw() {
    const S = typeof circuitTutorialLessonDraw === "function" ? circuitTutorialLessonDraw() : null;   // (THE CIRCUIT'S TUTORIAL: a lesson's round draws no card, and its bank holds the energy its lesson names, js/circuittutorial.js)
    if (S && cardBattleOneHand()) _cb.en.gives = true;
    if (S) { if (_cb.tc.opened) _cbDullFlush(_cb); const k = (S.energy | 0) - _cb.en.hand.length; if (k > 0) _cbBankGain(_cb, k, Infinity); return; }
    if (cardBattleOneHand()) { _cbOneDraw(_cb, _cb.tc, Math.max(1, _cbInstLevel()), (_cb.debt || 0) > 0 ? 1 : 0); if (_cb.debt > 0 && !_cb.en.gives) _cb.debt--; return; }
    _cb.tc.first = !_cb.tc.opened; _cb.tc.opened = true;   // (ENERGY FROM INSTINCT, 2026-12-20: no opening hand; the battle's first turn draws as any; `first`: LUCKY DRAW's turn)
    _cbPileDraw(_cb, _cbDullFlush(_cb, true) + Math.max(1, _cbInstLevel()) + _cbHandRaise(_cb));   // (THE DISCARD's replacements, the level's cards and THE HAND'S RAISES, off the top, within the cap they raise too, 2026-12-20)
}
// ONE HAND, A DISCARD PILE (the owner, 2026-12-25: "we should have energies in the deck, and [...] a graveyard or a discard pile, and every single time energy card is used [...] or tactic card is used, it
// goes into the discard pile"; "no shuffle cards"; "Draw it in your hand"; "You just draw nothing"; docs/DECK-ECONOMY.md). A holder H (yours, _cb; a Circuit robot's) draws the opening five, then its
// Instinct level a turn, off one pile of energy and tactic cards, into one hand of seven. What is used, spent, lapsed or discarded is in the discard pile (E.used and T.used); nothing brings it back on its
// own: RECYCLING is to come, by an interview with the owner. An empty deck gives nothing; the battle goes on.
//   E.gives  the Circuit tutorial's battles alone (no deck is picked yet): no opening five, and Instinct's energy comes as each turn ends, into the hand
function cardBattleOneHand() { return CARD_BATTLE.oneHand === true && CARD_BATTLE.deck === true && CARD_BATTLE.energy === true; }
function _cbEnWhere() { return cardBattleOneHand() ? "HAND" : "BANK"; }   // (where the energy not on a follower is, in the words)
function _cbHandRoom(H) { return Math.max(0, _cbHandMax(H) - _cbPileHandN(H)); }
// A FRESH HAND EVERY ROUND (the owner, 2026-12-27: "go to where the hand is refreshed every single round. You start off with 1 matching your instinct, and it gets refreshed every single turn round.
// This makes it to where [...] the ice cards have more playability with their freeze effect"; by question box: how many, "Exactly your Instinct level"; the cards not played, "Back into the deck";
// the energy, "Whenever you end your turn with energy in your hand, make a little animation where the energy is sent up to your bank"; docs/DECK-ECONOMY.md 1b). Each round a holder's hand is its
// Instinct level in cards, the first round too (no opening five). What it did not play goes back into its deck, which is shuffled; what it played is in its discard pile, as before. Its energy left
// in the hand goes to its bank while the bank has room (yours as you END TURN, _cbEndStore; a robot's as its round begins), the rest back into the deck. A card ON ICE is out of the hand, so it stays.
// Not the Circuit tutorial's battles (`gives`: their lessons deal their own hands). THE AGENT'S, PROVISIONAL: energy the bank has no room for goes back into the deck; a card thrown away with DISCARD
// is in the discard pile and no card comes in its place (the hand is the level's, exactly).
function cardBattleRefresh(H) { return cardBattleOneHand() && DECK_RULE.refresh === true && !!H && !!H.en && !H.en.gives && !(typeof circuitTutorialLesson === "function" && circuitTutorialLesson()); }   // (not the Circuit tutorial's two battles, either side: their lessons ask for cards the hand must hold; THE AGENT'S, PROVISIONAL, till the tutorial is taught the new hand)
function _cbHandStore(H) {   // its hand's energy into its bank while the bank has room: the elements stored
    const out = []; if (!cardBattleRefresh(H) || !cardBattleStoreOn()) return out; const B = _cbStoreOf(H), cap = _cbStoreCap(H) - _cbEnSettleN(H);   // (THE CREATURES' ENERGY FIRST, the owner, 2026-12-28: the room their energy will take as the round ends is kept for it: ENERGY ON A CREATURE)
    while (H.en.hand.length && B.length < cap) { const el = H.en.hand.shift(); B.push(el); out.push(el); } return out;
}
function _cbHandBack(H) {   // last round's hand back into the deck, shuffled: how many cards went back
    const E = H.en, T = H.tc; if (typeof cardHereBack === "function") cardHereBack(H); E.storedNow = _cbHandStore(H).length; let n = 0;   /* (storedNow: how many it stored, for its log) */
    for (const el of E.hand.splice(0)) { E.pool.push(el); n++; } const stay = []; for (const id of T.hand.splice(0)) { if (id === "shuffle") continue; if ((typeof cardIsFresh === "function" && cardIsFresh(id)) || (typeof coStays === "function" && coStays(H, id))) { stay.push(id); continue; } T.pool.push(id); n++; } T.stays = null;   // (GRUDGE MATCH's, too: js/companycards.js)
    if (typeof gearReceiptIn === "function") for (const id of gearReceiptIn(H)) stay.push(id);   // (RETURN RECEIPT, gear: back with the ones that stay, js/gearpieces.js)
    T.fresh = stay; for (const id of stay) T.hand.push(id);   // (STAYS FRESH, NEWPEAK's: js/cardburn.js: it stays, over the new cards drawn, within the hand's seven)
    if (typeof cardThawTrim === "function") cardThawTrim(H);   // (a card back from the ice that was not played: its 1 less goes with it)
    if (n) { _cbShuffle(T.pool); _cbShuffle(E.pool); H.pile = null; _cbPileSync(H); } return n;   // (SHUFFLED IN, the cards themselves and the pile's order: the cards put back were left on top of their lists, so the next draw gave the same ones straight back; the owner, 2026-12-27, from a game: "my hand isn't refreshing every single round. It needs to shuffle in all the cards in your hand and draw to your instinct level every turn")
}
// YOURS AS YOU END TURN: the energy left in your hand flies up to your bank (the animation: js/battleui.js, read from `_cb.bankFly`)
function _cbEndStore() { if (!cardBattleRefresh(_cb) || !_cb.en.hand.length) return; if (typeof uniBankFlyNote === "function") uniBankFlyNote();   /* (where the energy cards stand, before they go) */ const L = _cbHandStore(_cb); if (!L.length) return; _cb.bankFly = { id: ((_cb.bankFly && _cb.bankFly.id) | 0) + 1, els: L, at: _cbF() }; const B = _cbStoreOf(_cb); _cbLogAdd("YOUR HAND'S ENERGY TO YOUR BANK \u00b7 +" + L.length + " \u00b7 BANK " + B.length + "/" + _cbStoreCap(_cb), "you"); }
function _cbOneDraw(H, T, level, less) {   // a turn's draw; T holds `opened` and `first` (yours: _cb.tc; a robot's: itself)
    if (cardBattleRefresh(H)) { const key = (_cb.fights || 0) * 1e4 + (_cb.round | 0) + 1; if (T.freshAt === key) return 0; T.freshAt = key;   /* (once a round: a plan made again in the same round keeps the hand it has) */ const first = !T.opened; if (!first) _cbDullFlush(H, true); T.first = first; T.opened = true; _cbHandBack(H); const won = H.blkOwed | 0; H.blkOwed = 0; return _cbPileDraw(H, Math.max(0, level + won + _cbHandRaise(H) - (less || 0))) + cardDugIn(H); }   // (A FRESH HAND EVERY ROUND: its Instinct level, exactly, and 1 for each block that held: _cbBlockCard)
    const won = H.blkOwed | 0; H.blkOwed = 0; const first = !T.opened, rep = first ? 0 : _cbDullFlush(H, true); T.first = first; T.opened = true; const raise = _cbHandRaise(H);
    if (first && !H.en.gives) { const n = DECK_RULE.open + raise, e = _cbPileDraw(H, Math.min(n, DECK_RULE.openEnergy), "energy", true), t = _cbPileDraw(H, Math.min(n - e, DECK_RULE.openOther), "tactic", true); return e + t + _cbPileDraw(H, n - e - t); }
    return _cbPileDraw(H, rep + won + Math.max(0, level + raise - (less || 0))) + cardDugIn(H);
}
function _cbDeckEnergy(H, energy) { const n = {}; for (const el of energy) n[el] = (n[el] || 0) + 1; H.en.total = n; }   // (how many energy cards of each element the deck began with)
function _cbDiscardOf(H) {   // a holder's discard pile: { energy, tactic }, oldest first. Energy a card or a die made is no card of the deck: no more of an element is in the pile than cards of it have been drawn
    const E = H && H.en, T = H && H.tc; if (!E || !T) return { energy: [], tactic: [] }; const left = Object.assign({}, E.total || {}), energy = [];
    for (const el of E.pool) left[el] = (left[el] || 0) - 1; for (const id of T.gone || []) if (left[id] !== undefined) left[id]--;   // (gone: BURNED, js/cardburn.js)
    for (const el of E.used) if (!E.total || left[el] > 0) { energy.push(el); if (E.total) left[el]--; } return { energy, tactic: T.used.filter(id => id !== "shuffle") };
}
function cardBattlePiles() {   // your deck and discard pile, for the screen (js/cardfan.js) and the tests. `want`: what your next turn would draw; `state`: "ok", "low" (the deck cannot fill it), "empty"
    if (!cardBattleDeckOn() || !cardBattleOneHand() || _cb.en.gives) return null; const D = _cbDiscardOf(_cb), deck = _cbPileLeft(_cb), raise = Math.max(0, _cb.tc.draw | 0) + (_cbHolderWorn(_cb, "sleight") ? 1 : 0), dull = _cb.tc.dull.length + _cb.en.dull.length, back = cardBackN(_cb);   /* (back: a REFILL waiting for the play-out, in the deck by the next draw) */   // (LUCKY DRAW's is the first turn's alone)
    const want = Math.max(0, _cbInstLevel() + raise - ((_cb.debt || 0) > 0 ? 1 : 0)) + (_cb.blkOwed | 0) + dull;
    return { deck: deck + back, discard: D.energy.length + D.tactic.length, energy: D.energy, tactic: D.tactic, here: _cwPlanning() ? cardHereList(_cb) : [], burned: cardBurnList(_cb), burnedN: (_cb.tc.gone || []).length, want, state: !(deck + back) ? "empty" : deck + back < want ? "low" : "ok", debt: _cb.debt || 0, hand: _cbPileHandN(_cb), max: _cbHandMax(_cb) };
}
function _cbShuffleCheck() { const E = _cb.en, T = _cb.tc; if (!E || !T) return; if (cardBattleOneHand()) { if (T.hand.indexOf("shuffle") >= 0) T.hand = T.hand.filter(id => id !== "shuffle"); return; }   /* (no SHUFFLE card) */ const want = !E.pool.length && !T.pool.length && (E.pool.length + T.used.length > 0), has = T.hand.indexOf("shuffle") >= 0;   // (the SHUFFLE card is in the hand only once the deck is empty, both kinds, and something is used to bring back: the owner, 2026-12-20, "Only when the deck is empty"; it was, from 2026-12-05: while the hand held no other tactic card, "It only appears whenever you have no other tactic cards"; before that, once either kind's pool ran out)
    if (want && !has) T.hand.push("shuffle"); else if (!want && has) T.hand = T.hand.filter(id => id !== "shuffle"); }
function _cbShuffleBack() { const E = _cb.en, T = _cb.tc; _cbEnUnmade(); _cbPileShuffle(_cb, E.pool, T.pool.concat(T.used)); E.used = []; T.used = []; T.hand = T.hand.filter(id => id !== "shuffle"); }   // (what was left in the deck and the used cards, together, shuffled; the energy paid is gone, ENERGY FROM INSTINCT, 2026-12-20)
function _cbTcSpend(id, way, off) { const T = _cb.tc, i = T.hand.indexOf(id); if (i < 0) return false; T.hand.splice(i, 1); if (id !== "shuffle") { if (way === "here") cardHereSpent(_cb, id); if (cardPlayBurns(id, way)) cardBurnAdd(_cb, id); else if (way === "refill") (T.back = T.back || []).push(id); else T.used.push(id); cardRoundAdd(_cb, id, off); _cbShuffleCheck(); _cbMarketUse(marketTacticKey(id), 1); } return true; }   // (THE CARD MARKET: a tactic card played is used)   // (the last tactic card played: SHUFFLE comes at once)
function _cbTcBack(id, way, rnd) { if (!id) return; const T = _cb.tc; cardRoundBack(_cb, id, rnd); if (typeof reorderUndo === "function" && reorderUndo(_cb, id, rnd)) { _cbShuffleCheck(); _cbMarketUse(marketTacticKey(id), -1); return; }   /* (REORDER had it back in the hand already: js/companycards.js) */ if (cardPlayBurns(id, way)) cardBurnBack(_cb, id); else { const L = way === "refill" ? T.back || [] : T.used, i = L.lastIndexOf(id); if (i >= 0) L.splice(i, 1); } T.hand.push(id); if (way === "here") cardHereUnspent(_cb, id); _cbShuffleCheck(); if (id !== "shuffle") _cbMarketUse(marketTacticKey(id), -1); }   // (taken back: not used after all)   // (a card back in the hand: SHUFFLE goes)
function _cbDeckCards(f, all) {   // its cards with the deck: its own (its BLOCK among them since 2026-12-11) and the hand's tactic cards, each with whether it can play it now and why not
    const acted = !!(_cb.turn && _cb.acted && _cbSpent(f)), yours = !!_cb.turn && (_cb.turn.who === "you" || _cb.turn.who === "act"), role = _cbRole(f), col = _cbCol(f), out = [], T = _cb.tc;
    const have = _cbEnCount(f) + (_cb.playing && _cb.playFor === f && _cb.playPaid ? _cbPaidWorth(_cb.playPaid) : 0), lab = el => typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase();
    // EVERY CREATURE BLOCKS (the owner, 2026-12-11, docs/INSTINCT-BATTLES.md §9.33: "Like the Basic"): its own BLOCK, always in its row, free, its action; the block cards MODIFY it (_cbTcPlace)
    for (const c of all) out.push(c.kind !== "block" ? c : Object.assign({}, c, { ready: !c.queued && !acted && yours, cost: 0 }));
    for (const id of T.hand) {
        let c;
        if (id === "block") continue;   // (no BLOCK in a hand since 2026-12-11)
        else if (id === "shuffle") c = { kind: "shuffle", id: null, hand: true, tag: TACTIC_SHUFFLE.tag, name: TACTIC_SHUFFLE.name, fx: TACTIC_SHUFFLE.fx, ready: !_cb.youActed && yours, turns: 0, col, cost: 0 };   // (the cube's option, once a round)
        else if (CARD_CHANCE[id] && CARD_CHANCE[id].team) c = _cbTeamCard(id, col);   // (A TEAM CARD: the cube's, the same in every column)
        else { c = _cbChanceCard(f, id, false); if (!c) continue; c.hand = true; c.ready = yours && !_cb.playing; const C = CARD_CHANCE[id]; c.el = typeof tacticElement === "function" ? tacticElement(id) : null; c.cost = cardBattleCost(f, "chance", id);   // (a tactic card spends no action point, step 5: ready whether or not it has its order; its cost is this follower's: a CLASS CARD free on its class, one more on another)
            if (C.role && C.role !== role && !(typeof tacticClassCard === "function" && tacticClassCard(id))) { c.ready = false; c.why = "A " + (typeof roleLabel === "function" ? roleLabel(C.role) : String(C.role).toUpperCase()) + "'S CARD"; c.st = c.why; }
            else if (C.elOnly && f.element !== C.elOnly) { c.ready = false; c.why = "A " + (typeof energyLabel === "function" ? energyLabel(C.elOnly) : String(C.elOnly).toUpperCase()) + " FOLLOWER'S CARD"; c.st = c.why; }
            else if (C.sure && typeof primaryStatusOf === "function" && !primaryStatusOf(f)) { c.ready = false; c.why = C.name + " \u00b7 ITS ATTACKS PUT ON NO STATUS"; c.st = "NO STATUS OF ITS OWN"; }   // (ELEMENTAL SURGE on a form with no status of its own: refused, the owner, 2026-12-19: "Can't be played there")
            else { const n = c.cost, ask = _cbOwnAsk("chance", id, n), own = ask ? ask.el : null, paying = _cb.playing && _cb.playFor === f, hand = _cbEnHandCount("chance"), haveT = have + hand;   // (THE HAND PAYS TOO: its energy and the hand's)
                if (n > haveT) { c.ready = false; c.why = "NEEDS " + n + " ENERGY \u00b7 HAS " + haveT; c.st = haveT + "/" + n + " ENERGY"; }
                else if (own && !paying && cardBattleEnergyOf(f).filter(e => energyIs(e, own)).length + _cbPool().filter(e => energyIs(e, own)).length < ask.k) { c.ready = false; c.why = "NEEDS " + ask.k + " " + lab(own) + " ENERGY AMONG ITS " + n; c.st = c.why; }
                else if (n) { const fromH = _cbEnFromHand(f, "chance", id, n); c.st = n + " ENERGY" + (own ? " \u00b7 " + ask.k + " " + lab(own) : "") + (fromH && !paying ? " \u00b7 " + fromH + " FROM " + _cbEnWhere() : ""); } } }
        out.push(c);
    }
    if (planOn()) for (const o of _cb.orders) if (o.f === f && o.tc) { const d = o.kind === "chance" ? CARD_CHANCE[o.id] : o.kind === "block" ? TACTIC_BLOCK : TACTIC_SHUFFLE; if (d) out.push({ kind: o.kind, id: o.kind === "chance" ? o.id : null, hand: true, tag: d.tag || "TACTIC", name: d.name, fx: d.fx, ready: false, queued: _cb.orders.indexOf(o) + 1, col, el: o.kind === "chance" && typeof tacticElement === "function" ? tacticElement(o.id) : null }); }   // (its held order from the hand: ORDER n, tapped to take it back)
    for (const pid of cardBattleTcPlaced(f)) { const d = CARD_CHANCE[pid]; if (d) out.push({ kind: "chance", id: pid, tag: "TACTIC", name: d.name, fx: d.fx, ready: false, placed: true, st: "PLACED \u00b7 TAP TO REFUND", col, el: typeof tacticElement === "function" ? tacticElement(pid) : null }); }   // (TAKING A TACTIC CARD BACK: tapped, cardBattleTcRefund)
    if (CARD_BATTLE.typed && typeof tacticType === "function") for (const c of out) {   // (CARD TYPES: each tactic card says its type; an ACTION card waits while it has its order; an attack card shows the MODIFY cards on it)
        if ((c.kind === "chance" && c.id) || (c.kind === "block" && c.hand)) { const t = tacticType(c.kind === "block" ? "block" : c.id); if (t) { c.ttype = t; c.tag = TACTIC_TYPE_WORDS[t]; } const G = c.kind === "chance" && CARD_CHANCE[c.id] && CARD_CHANCE[c.id].guard;   // (G: a block card, MODIFYING the block)
            if ((t === "action" || t === "resonance") && (c.kind === "chance" || c.kind === "block") && c.hand && c.ready && !c.queued && !c.placed && _cbSpent(f)) { c.ready = false; c.why = c.st = _cbTurnSay(f, all); }   // (RESONANCE: the follower's turn, as an ACTION card)
            else if ((t === "action" || t === "resonance") && c.hand && c.ready && !c.queued && !c.placed && _cbLastThing(f)) { const W = _cbModsWaiting(f), k = Object.keys(W)[0]; if (k) { c.ready = false; c.why = c.st = _cbModsSay(W, k); } }   // (THE PLAYTEST: it would leave the MODIFY cards on its attack to waste)
            else if (t === "modify" && c.hand && c.ready && !c.placed && _cbSpent(f) && !(CARD_CHANCE[c.id] && CARD_CHANCE[c.id].temper) && (G ? !_cbBlockTurn(f) : !_cb.orders.some(o => o.f === f && (o.kind === "basic" || o.kind === "move" || o.kind === "ult")))) { c.ready = false; c.why = c.st = _cbTurnSay(f, all); }   // TEMPER never wasted, even with no attack ordered: never greyed for that
            else if (G && c.hand && c.ready && !c.placed && !_cbBlockTurn(f) && _cbLastThing(f)) { const W = _cbModsWaiting(f), k = Object.keys(W)[0]; if (k) { c.ready = false; c.why = c.st = _cbModsSay(W, k); } } }   // (its block would be its turn and leave the MODIFY cards on its attack to waste)
        else if ((c.kind === "basic" || c.kind === "move" || c.kind === "ult") && f._cbMods && f._cbMods.length) { const n = f._cbMods.filter(m => m.on === c.kind).map(m => m.C.name); if (n.length) c.mods = n; }
        else if (c.kind === "block" && !c.hand) { const n = (_cb.tcPlaced || []).filter(r => r.f === f && r.C && r.C.guard).map(r => r.C.name); if (n.length) c.mods = n; } }   // (its block's cards, §9.33)
    if (cardBattleBlockTired(f)) for (const c of out) if (!c.queued && !c.placed && (c.kind === "block" || (c.kind === "chance" && CARD_CHANCE[c.id] && CARD_CHANCE[c.id].guard))) { c.ready = false; c.why = c.st = "BLOCKED LAST ROUND"; }   // (NO BLOCK TWICE IN A ROW)
    if (typeof cardSetupLight === "function") cardSetupLight(out);   // (SETUP: only its cards in it, none of them after it: js/setupphase.js)
    const mv = out.findIndex(c => c.kind === "walk"); if (mv >= 0 && mv !== out.length - 1) out.push(out.splice(mv, 1)[0]);   // (MOVE last, as before)
    return out;
}
function _cbShieldBash(f) { const sb = _cbTactic(f, "shield_bash"); if (!sb || typeof followerNextTo !== "function") return; for (const e of _cb.foes) if (_cbFoeOk(e) && followerNextTo(f, e, Math.hypot(e.x - f.x, e.y - f.y))) cardBattlePush(e, e.x - f.x, e.y - f.y, sb.hexes); }   // (SHIELD BASH, a tactic card: its block pushes the enemies beside it)
function _cbFocusClear() { _cb.coverAt = null; _cb.fetch = null; if (_cb.foes) for (const a of _cb.foes) if (a) { a._cbRest = 0; a._cbRestBy = null; a._cbDim = null; a._cbSnooze = 0; a._cbTag = null; a._cbCap = 0; a._cbSpare = null; a._cbStride = 0; a._cbOverUntil = 0; a._cbHairR = 0; a._cbHairOk = 0; a._cbLateR = 0; a._cbJabR = 0; } if (typeof followers !== "undefined" && followers) for (const f of followers) if (f) { f._cbRest = 0; f._cbRestBy = null; f._cbDim = null; f._cbSnooze = 0; f._cbSpare = null; f._cbTag = null; f._cbTwo = 0; f._cbFocus = 0; f._cbSteady = false; f._cbSoften = 0; f._cbSureNext = null; f._cbShort = 0; f._cbSecond = false; f._cbFinisher = false; f._cbMod = null; f._cbModHold = false; f._cbMods = null; f._cbModsOn = null; f._cbVirulent = 0; f._cbExtra = 0; f._cbFree2 = 0; f._cbCap = 0; f._cbStalk = null; f._cbMovedRound = 0; f._cbHitRound = 0; f._cbBraceUntil = 0; f._cbActWord = null; f._cbVirAt = 0; f._cbRoll = 0; f._cbRollN = 0; f._cbAmp = 0; f._cbAmpSet = null; f._cbAmpOn = null; f._cbHandT = null; f._cbDms = 0; f._cbOverUntil = 0; f._cbOpenStance = false; f._cbCatchwire = false; f._cbHairR = 0; f._cbLateR = 0; f._cbSightR = 0; f._cbRootedR = 0; f._cbJabR = 0; f._cbAtkRound = 0; f._cbBaitR = 0; f._cbStride = 0; f._cbRigDebt = 0; f._cbFuseDebt = 0; f._cbRigDiscR = 0; } _cb.debt = 0; _cb.pace = []; _cb.pacePick = null; _cb.platePick = null; _cb.shoulder = 0; _cb.ashPick = null; _cb.fetch = null; _cb.tag = null; _cb.blast = 0; _cb.fallen = null; }   /* (a round's own marks are its number, so they go with the battle: JAB's stayed, and its follower hit for half in that same round of the next battle till 2027-01-02, the novice's play test) */ /* (THE NEXT SET: CAPACITOR's next Secondary, STALK, CHARGE's walk, BRACE: the battle's) */   // (a battle's start and end: step 5's marks go too)
// SURE THING's ×3 made its FOCUS: after its follower's attack ends (`hit`), or at the start of a later round when it made none
function _cbSureArm(f, hit) { const s = f && f._cbSureNext; if (!s || (!hit && !(_cb.round > s.r))) return; f._cbSureNext = null; f._cbFocus = Math.max(f._cbFocus > 1 ? f._cbFocus : 1, s.k); }
function cardBattleJab(source, target) { return source && source._cbJabR > 0 && source._cbJabR === _cb.round && !_cb.dis && _cb.phase === "on" && (_cb.foes.indexOf(target) >= 0 || _cbRobHits(source, target)) ? CARD_CHANCE.jab.half : 1; }   // (JAB: every attack its follower makes that round, half; js/helpers.js applyDamage)
function cardBattleFocus(source, target) { return source && source._cbFocus > 1 && !_cb.dis && _cb.phase === "on" && (_cb.foes.indexOf(target) >= 0 || _cbRobHits(source, target)) ? source._cbFocus : 1; }
function _cbRobHits(s, t) { return typeof circuitHits === "function" && circuitHits(s, t); }   // (A CIRCUIT ROBOT: one of its forms strikes one of yours, its cards acting on the blow as yours do on theirs, js/circuitcards.js)
function _cbFoesOf(s) { return _cb.rob && _cb.foes.indexOf(s) >= 0 ? _cbSquad() : _cb.foes.filter(_cbFoeOk); }   // (the other side from s: a robot form's is your squad)
function _cbMatesOf(s) { return _cb.rob && _cb.foes.indexOf(s) >= 0 ? _cb.foes.filter(_cbFoeOk) : _cbSquad(); }   // (js/helpers.js applyDamage: FOCUS on its next attack)
function _cbRally(f, C) {   // RALLY: its nearest allies of the squad mended (alone, itself)
    let near = _cbSquad().filter(g => g && g !== f && !g.dead && g.health > 0).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y)).slice(0, C.allies); if (!near.length) near = [f];
    for (const g of near) { if (typeof healUnit === "function") healUnit(g, g.maxHealth * C.rally, f); if (C.clears && _cbTcWash(g) > 0 && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: g.x, y: g.y, text: "CLEARED", color: "#7dff9a", size: 12, life: 50, vy: -0.04 });   /* (RALLY reworked, 2026-12-19: every harmful status off them, WASH AWAY's way) */ if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: g.x, y: g.y, radius: 0.7, color: "#7dff9a", life: 30 }); }
    return near.length;
}
function _cbChanceIds(f) { if (!CARD_BATTLE.chance || !f) return []; const r = _cbRole(f); return Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].role === r && !CARD_CHANCE[id].tc); }   // (a card of THE DECK alone, `tc`, is never dealt the old way)
function _cbChanceCard(f, id, acted) { const C = CARD_CHANCE[id]; return C ? { kind: "chance", id, tag: "TACTIC", name: C.name, fx: C.fx, ready: !acted, done: !!acted, turns: 0, col: _cbCol(f), chargeT: 0, recharge: 0 } : null; }
// (js/helpers.js applyDamage asks these: a chance card's twist on its follower's blow, and a guard card's on the blow it takes)
function cardBattleMod(source, target, hit) {
    if (!source || _cb.phase !== "on" || _cb.dis || (_cb.foes.indexOf(target) < 0 && !_cbRobHits(source, target))) return null; const m = source._cbMod, T = _cb.turn;   // (_cb.dis: DISCHARGE's own elemental parts carry no twist, below)
    if (source._cbModsOn && source._cbModsOn.length) return _cbModsMerge(source._cbModsOn, target, source, hit);   // (CARD TYPES: the MODIFY cards on the attack it is making, on each of its blows)
    if (m && source._cbModHold && !(T && T.who === "act" && T.f === source && T.kind === "basic")) return source._cbVirulent > 0 ? { virulent: true } : null;   // (a placed twist, step 5: on its basic hit alone, not on a Secondary, not on a COUNTER's return blow)
    if (m && m.cond === "status" && !_cbHasStatus(target)) return Object.assign({}, m, { mult: 1 });   // (FESTER: its half again only on an enemy with a harmful status; the card is spent either way)
    if (m && m.cond && _CB_COND[m.cond] && !_CB_COND[m.cond](source, target, hit)) return Object.assign({}, m, { mult: 1, off: true });   // (THE NEXT SET: CHARGE, FLASHPOINT, FINISH, SHATTER: a plain hit when the enemy is not so; the card spent either way)
    return m || (source._cbVirulent > 0 ? { virulent: true } : null);   // (VIRULENCE: every hit of the follower poisons, step 5)
}
function cardBattleModHit(source, target, m, raw) { _cb.modOn = (_cb.modOn || 0) + 1; try { _cbModHit(source, target, m, raw); } finally { _cb.modOn--; } }   // (modOn: a MODIFY card's status lands on a spread Secondary's enemies)
function _cbModHit(source, target, m, raw) {   // after its blow has landed: the push, the status, the splash; the twist is spent (one blow: the card's). raw: the blow as it was struck (DISCHARGE's half a basic hit)
    cardDumpHit(source, m && m.typed ? m.list : [m]);   // (SEEP: the top of the other side's deck dumped, once an attack: js/cardburn.js)
    cardDrawHit(source, m && m.typed ? m.list : [m], target);   // (ATTUNE, LIVE FEED: cards drawn as it lands)
    cardDigHit(source, m && m.typed ? m.list : [m]);   // (DIRTY WORK)
    cardRefundHit(source, m && m.typed ? m.list : [m]); cardFellHit(source, m && m.typed ? m.list : [m], target);   // (KELVIN+CROSS's REFUND; FINISH's knockout)
    if (m && m.typed) { const plain = m.list.some(C => C.raw && !C.off); for (const C of m.list) _cbModHitOne(source, target, C, raw, plain); if (!plain && source._cbVirulent > 0 && target && !target.dead && target.health > 0) _cbTcStatus(target, "poison", doseTurns(source, CARD_CHANCE.virulence.turns)); if (typeof coRematch === "function") coRematch(source, m.list, target); return; }   // (RAW POWER on it: no status from any of them)   // (CARD TYPES: every blow of the attack carries each card's own effect; they end with its turn, not with the blow)
    if (!m.virulent) { source._cbMod = null; source._cbModHold = false; }
    _cbModHitOne(source, target, m, raw);
    if (source._cbVirulent > 0 && target && !target.dead && target.health > 0) _cbTcStatus(target, "poison", doseTurns(source, CARD_CHANCE.virulence.turns));   // (VIRULENCE; HIGH DOSE: js/companycards.js)
}
function _cbModHitOne(source, target, m, raw, plain) { if (typeof repMod === "function") repMod(source, m, () => _cbModHitDo(source, target, m, raw, plain)); else _cbModHitDo(source, target, m, raw, plain); }
function _cbModHitDo(source, target, m, raw, plain) {   // one card's effect after its blow has landed (one twist, or each MODIFY card on the attack); plain: RAW POWER is on it, no status
    const live = target && !target.dead && target.health > 0;
    if (m.handoff && !m.off && live) _cbHandoff(source, target, m);   // (HANDOFF: an ally beside it hits it too)
    if (m.tag && !m.off && live) _cbTagNote(source, target, m.tag);   // (TAG TEAM: each enemy it hits is marked once its attack is over)
    if (m.sure && !m.off && live) _cbSureStatus(source, target);       // (ELEMENTAL SURGE: its own status for certain)
    if (plain) m = Object.assign({}, m, { status: null, flash: 0, splash: 0 });
    if (m.shatter && !m.off && live) target.slowed = 0;   // (SHATTER: the slow is spent)
    const sq0 = m.through && live && _cb.slots ? _cb.slots.get(target) : null;   // (BREAKTHROUGH: the hex it stood on)
    if (m.push && live) cardBattlePush(target, target.x - source.x, target.y - source.y, m.push);
    if (sq0 && (_cb.pushQ || []).some(q => q.t === target)) { cardBattlePull(source, sq0.x, sq0.y, 1, true); _cbMoved(source); }   // (BREAKTHROUGH: the follower steps into the hex it left, once it is pushed: not a blocker, not a boss)
    if (m.status && live && !m.off) _cbTcStatus(target, m.status, m.turns, source);   // (SEEP, CORRODE, RIPTIDE; INFERNO LASH, PIERCE, FLASHPOINT, SHATTER)
    if (m.flash && !m.off && target) for (const e of _cbFoesOf(source)) if (e !== target && _cbHexDist(e, target) <= m.flash) _cbTcStatus(e, "burn", m.turns, source);   // (FLASHPOINT: every enemy beside it burned too)
    if (m.deckBurn && !m.off && target) cardFlashBurn(source);   // (and the top of the other side's deck burned, a card for each on fire: js/cardburn.js)
    if (m.splash && target) for (const e of _cbFoesOf(source)) if (e !== target && _cbHexDist(e, target) <= m.splash) _cbTcStatus(e, "soak", m.turns);   // (SPLASH: the enemies beside the target)
    if (m.bloom && target) for (const g of _cbMatesOf(source)) if (g && !g.dead && g.health > 0 && _cbHexDist(g, target) <= 1 && typeof healUnit === "function") { const h0 = g.health; healUnit(g, g.maxHealth * m.bloom, source); if (m.twRec) teamworkBloom(m, g, g.health - h0, source); }   // (BLOOM BURST: every ally beside the target)
    if (m.discharge && raw > 0) _cbDischarge(source, target, m, raw);
}
// THE NEXT SET'S HELPERS (docs/TACTIC-SET-2-DRAFT.md, AS BUILT)
const _CB_COND = {   // an attack card's twist, only on such an enemy (cardBattleMod)
    moved: s => s._cbMovedRound === _cb.round || (!!CARD_BATTLE.noPoints && s._cbMovedRound > 0 && s._cbMovedRound === _cb.round - 1),   // CHARGE: the follower moved this round (its walk, or a card that moved it), before its hit; with one thing a turn (NO ACTION POINTS) its walk is a turn of its own, so its last round's walk counts (THE PLAYTEST, docs/TACTIC-PLAYTEST.md)
    burned: (s, t) => t.burning > 0,                                              // FLASHPOINT, HEAT SEEKER
    shoved: (s, t) => t._cbShoveK === _cwRoundKey(),                              // BLINDSIDE: pushed, pulled or swapped this round, whoever did it (_cbShoved; its own step is not one)
    slowed: (s, t) => t.slowed > 0 && !(t.slowFactor >= 1),                       // SHATTER: a slow that holds it back
    low: (s, t) => t.maxHealth > 0 && t.health < t.maxHealth / 3,                 // FINISH: under a third of its health, before the hit
    hit: s => s._cbHitRound > 0 && (s._cbHitRound === _cb.round || s._cbHitRound === _cb.round - 1),   // BACKLASH: an enemy's blow landed on it this round or the last (cardBattleStruck)
    slash: (s, t, h) => !!h && (h.type || (typeof dmgFormType === "function" ? dmgFormType(s, h.which) : null)) === "slashing",   // HONED EDGE: the blow is Slashing (its own type, else its form's for that attack)
};
// WAS HIT (BACKLASH): an enemy of the battle's blow reached one of yours (blocked or not, a shield's too; not a miss, nor a burn's or poison's tick): the round it happened (js/helpers.js applyDamage asks)
function cardBattleStruck(t, src) {
    if (_cb.phase !== "on" || !t || !src || t.isFollower !== true) return; const s = src.by && !src.isFollower ? src.by : src; if (typeof repStruck === "function") repStruck(t, src);
    if (s !== t && _cb.foes.indexOf(s) >= 0) t._cbHitRound = _cb.round;
    else if (s !== t && typeof circuitStruck === "function" && circuitStruck(s, t)) { t._cbHitRound = _cb.round; t._cbHitBy = s; }   /* (and who struck it: BULWARK strikes back at that one, js/circuitcards.js) */   // (A CIRCUIT ROBOT's form struck by one of yours: its BACKLASH)
}
// THE DEC 9-10 SET, ITS FIRST PART (docs/CARD-SET-3-VETTING.md §8, §9): what each card does on the blows of a battle
function _cbFrom(src) { const s = src && src.by && !src.isFollower ? src.by : src; return typeof predatorSource === "function" && s ? predatorSource(s) : s; }   // (who struck: a shot's own, the player's gun the cube)
function _cbBasicOf(g) {   // g's basic hit, struck now: the number and stat of its last one (never struck yet, the spread's estimate of it), a plain blow of its form ("main")
    const s = cardBattleSpreadAmt(g); return { amount: s.amount / CARD_SPREAD.share, hit: { which: "main", stat: s.hit.stat || "atk" } };
}
function _cbHandoff(f, t, m) {   // HANDOFF: once in its attack, the nearest of yours beside the enemy (nearest the card's follower on a tie) adds its basic hit, free: no turn of its own spent
    const T = _cb.turn; if (_cb.handing || !t || (T && f._cbHandT === T)) return; f._cbHandT = T || true;
    const g = _cbSquad().filter(u => u && u !== f && _cbAlive(u) && !u.isClone && _cbHexDist(u, t) <= 1).sort((p, q) => _cbHexDist(p, f) - _cbHexDist(q, f))[0]; if (!g) return;
    const b = _cbBasicOf(g); _cb.handing = true;
    try { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: g.x, y: g.y, text: "HANDOFF", color: typeof energyColor === "function" ? energyColor("blossom") : "#ff7ab8", size: 13, life: 50, vy: -0.04 });
        if (typeof applyDamage === "function") applyDamage(t, b.amount, g, null, false, false, b.hit); } finally { _cb.handing = false; }
    if (m && m.handBurn) cardFoeBurn(f, m.handBurn, "HANDOFF");   // (an ally did join: the top card of their deck burned, 2026-12-27)
}
// js/helpers.js applyDamage: what a blow of yours is multiplied by, from AMPED's next basic hits, ON A ROLL's knockouts and FOR THE FALLEN's round
function cardBattleSet3Mult(source, target) {
    if (_cb.phase === "on" && source && _cbRobHits(_cbFrom(source), target)) { const r = _cbFrom(source); const F = _cb.turn, own = F && F.who === "foe" && F.a === r;   /* (HAIR TRIGGER and LATE BLOOM, its as yours: on its own turn's attack) */ return (r._cbRoll > 0 && r._cbRollN > 0 ? 1 + r._cbRoll * r._cbRollN : 1) * cardDimMult(r) * (own && r._cbHairR === _cb.round && r._cbHairOk !== _cb.round ? 0.75 : 1) * (own && r._cbLateR === _cb.round ? 1.5 : 1); }   // (A CIRCUIT ROBOT's form: ON A ROLL)
    if (_cb.phase !== "on" || !source || _cb.foes.indexOf(target) < 0) return 1; const s = _cbFrom(source); if (!s || !_cbMine(s) || s === (typeof player !== "undefined" ? player : null)) return 1;
    let k = cardDimMult(s); const T = _cb.turn;   /* (BROWNOUT: js/loadedenergy.js) */
    if (T && T.who === "act" && T.f === s && T.kind === "basic" && s._cbAmpSet !== T) { if (s._cbAmpOn !== T && s._cbAmp > 0) { s._cbAmp--; s._cbAmpOn = T; } if (s._cbAmpOn === T) k *= 1 + CARD_SET3.amp; }   // (AMPED: its next 2 basic hits, each of their blows)
    if (s._cbRoll > 0 && s._cbRollN > 0) k *= 1 + s._cbRoll * s._cbRollN;   // (ON A ROLL)
    if (_cb.fallen && _cb.fallen.r === _cb.round && _cb.squad && _cb.squad.indexOf(s) >= 0) k *= _cb.fallen.k;   // (FOR THE FALLEN, this round)
    // THE PROS/CONS SET (2026-12-22): HAIR TRIGGER's attack a quarter less, LATE BLOOM's half again (with BACKLASH's x2 in the MODIFY merge, x3 together,
    // the owner), SHOULDER TO SHOULDER's +25% beside a living ally read at hit time. The round markers are the attack order's own round.
    if (T && T.who === "act" && T.f === s && (T.kind === "basic" || T.kind === "move" || T.kind === "ult")) {
        if (s._cbHairR === _cb.round && s._cbHairOk !== _cb.round) k *= 0.75;
        if (s._cbLateR === _cb.round) k *= 1.5;
    }
    if (_cb.shoulder === _cb.round && _cb.squad && _cb.squad.indexOf(s) >= 0 && _cbSquad().some(g => g && g !== s && _cbAlive(g) && _cbHexDist(s, g) <= 1)) k *= 1 + (_cb.shoulderK || 0.25);
    return k;
}
const CARD_SET3 = { amp: 0.25 };
function _cbDmsArmed(t) { return !!t && t._cbDms > 0 && _cb.round <= t._cbDms + 1; }   // (DEAD MAN'S SWITCH: from the round it is played till its follower's turn the next round, _cbSpeedNext)
// js/helpers.js applyDamage: `t` has just fallen to a blow of `src`
function cardBattleFelled(t, src) {
    if (_cb.phase === "on" && t) _cbBigAt("ko", t, src ? _cbFrom(src) : null);   // (THE BIG MOMENTS: a knockout)
    if (_cb.phase !== "on" || !t || !src) return; const s = _cbFrom(src); if (typeof repFelled === "function") repFelled(t, src);
    if (_cb.foes.indexOf(t) >= 0 && s && s._cbRoll > 0 && _cb.squad && _cb.squad.indexOf(s) >= 0) { s._cbRollN = (s._cbRollN || 0) + 1;   // (ON A ROLL: a knockout counted)
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: s.x, y: s.y, text: "ON A ROLL · +" + Math.round(s._cbRoll * s._cbRollN * 100) + "%", color: "#ff8844", size: 13, life: 60, vy: -0.04 }); }
    if (_cb.rob && _cb.squad && _cb.squad.indexOf(t) >= 0 && s && _cb.foes.indexOf(s) >= 0 && s._cbRoll > 0) { s._cbRollN = (s._cbRollN || 0) + 1; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: s.x, y: s.y, text: "ON A ROLL · +" + Math.round(s._cbRoll * s._cbRollN * 100) + "%", color: "#ff4a5a", size: 13, life: 60, vy: -0.04 }); }   // (A CIRCUIT ROBOT's form ON A ROLL: its knockout of one of yours)
    if (_cb.squad && _cb.squad.indexOf(t) >= 0 && _cbDmsArmed(t) && s && _cb.foes.indexOf(s) >= 0 && !s.dead && s.health > 0) {   // (DEAD MAN'S SWITCH: the enemy that felled it falls too, a boss as well)
        t._cbDms = 0; s.health = 0; s.dead = true;
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: s.x, y: s.y, text: "DEAD MAN'S SWITCH", color: "#dd88ff", size: 14, life: 70, vy: -0.04 });
        _cbLogAdd(_cbLogName(t) + " · DEAD MAN'S SWITCH · " + _cbLogName(s) + " FALLS TOO", "you");
    }
}
function _cbSpreadHit(s, h) { return !!h && (h.which === "alt" || (h.type || (typeof dmgFormType === "function" ? dmgFormType(s, h.which) : null)) === "earthquake"); }   // (BLAST SHIELD's spread hit: a Secondary, an earthquake blow)
// js/helpers.js applyDamage: BLAST SHIELD's round, an enemy's spread hit on one of yours does nothing. True when stopped
function cardBattleBlastShield(t, src, hit) {
    if (_cb.phase !== "on" || _cb.blast !== _cb.round || !t || !_cb.squad || _cb.squad.indexOf(t) < 0) return false; const s = _cbFrom(src);
    if (!s || _cb.foes.indexOf(s) < 0 || !_cbSpreadHit(s, hit)) return false; if (typeof repStruck === "function") repStruck(t, src, "teamBlast");
    if (typeof floatingTexts !== "undefined" && t._cbBlastAt !== _cbF()) { t._cbBlastAt = _cbF(); floatingTexts.push({ world: true, x: t.x, y: t.y, text: "BLAST SHIELD", color: CARD_BATTLE_TEAM.col, size: 13, life: 50, vy: -0.04 }); }
    return true;
}
// js/helpers.js applyDamage: SHOULDER TO SHOULDER's round (2026-12-22), an enemy's spread hit on one of yours does a quarter more; BLAST SHIELD still stops it whole
function cardBattleShoulderIn(t, src, hit) {
    if (_cb.phase !== "on" || _cb.shoulder !== _cb.round || !t || !_cb.squad || _cb.squad.indexOf(t) < 0) return 1; const s = _cbFrom(src);
    return s && _cb.foes.indexOf(s) >= 0 && _cbSpreadHit(s, hit) ? 1.25 : 1;
}
function _cbMoved(f) { if (f) f._cbMovedRound = _cb.round; }
// DISCHARGE (the owner, 2026-12-06: "Half spent", "Half a hit each", "Each its own element", "Electric, cost 1"; "No, damage only"): after its basic hit, half the blow as struck again for each energy on
// the follower, each part all elemental in that energy's own element (the triangle and the target's row on it; no twist, no FOCUS, no status: _cb.dis); then half its energy spent, rounded up (the
// other elements' first, as a cost is paid), to the used pile
function _cbDischarge(f, t, m, raw) {
    const E = _cb.en; if (!f || !E || !cardBattleEnergyOn()) return 0; const a = E.on.get(f); if (!a || !a.length) return 0;
    const els = a.slice(); let n = 0; _cb.dis = true;
    try { for (const el0 of els) { const el = energyAs(el0, f.element);   /* (a TWO IN ONE hits in the follower's own element if it is one of its two) */ if (!t || t.dead || !(t.health > 0)) break; if (typeof applyDamage === "function") applyDamage(t, raw * m.discharge, f, el, false, false, { type: "elemental", element: el }); n++; } } finally { _cb.dis = false; }
    const k = m.twFree ? 0 : Math.ceil(els.length * (m.spend || 0.5)), order = a.filter(el => !energyIs(el, f.element)).concat(a.filter(el => energyIs(el, f.element))).slice(0, k);
    for (const el of order) { const i = a.indexOf(el); if (i >= 0) { a.splice(i, 1); E.used.push(el); } }
    if (!a.length) E.on.delete(f);
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "DISCHARGE · " + k + " SPENT", color: "#ffff55", size: 12, life: 50, vy: -0.04 });
    return n;
}
// energy MADE by a card (KINDLE, RESTORE), not drawn from the deck: counted, so SHUFFLE never puts it in the deck (_cbShuffleBack)
function _cbEnMake(f, el) { const E = _cb.en; if (!E || !f || typeof energyCardOk !== "function" || !energyCardOk(el)) return false; instinctResult(_cb, "harvest");   /* (ARCHETYPES: energy really made, HARVEST's) */   /* (NEUTRAL too: a follower with no element's own, §9.31) */ let a = E.on.get(f); if (!a) { a = []; E.on.set(f, a); } a.push(el); E.made[el] = (E.made[el] || 0) + 1; if (typeof diceKitEnergy === "function") diceKitEnergy(f, el); return true; }
function _cbEnUnmade() { const E = _cb.en; if (!E || !E.made) return; for (const el in E.made) { let n = E.made[el] | 0; for (let i = E.used.length - 1; i >= 0 && n > 0; i--) if (E.used[i] === el) { E.used.splice(i, 1); n--; } E.made[el] = n; } }
// STALK: its next basic hit on that enemy this round, a quarter more (js/helpers.js applyDamage); spent by it
function cardBattleStalk(s, t) { const k = s && s._cbStalk, T = _cb.turn; if (!k || _cb.dis || _cb.phase !== "on") return 1; if (!(k.r === _cb.round || (!!CARD_BATTLE.typed && k.r === _cb.round - 1)) || k.foe !== t || !(T && T.who === "act" && T.f === s && T.kind === "basic")) return 1; s._cbStalk = null; return k.bonus; }
function _cbStalkOn(f) { const k = f && f._cbStalk; return !!k && (k.r === _cb.round || (!!CARD_BATTLE.typed && k.r === _cb.round - 1)) && _cbFoeOk(k.foe); }   // (STALK still waiting: this round or, its card having been its turn, the next)
// AN ACTION CARD TAKES THE WHOLE TURN (the owner, 2026-12-06, after a playtest: "it should be more clear that an action card takes up the entire action"; docs/TACTIC-PLAYTEST.md): what f's one thing
// this round is, by name (its last order's card, MOVE, BLOCK, or the ACTION card placed on it, f._cbActWord), for the line that refuses anything more: "FOCUS IS ITS TURN"
function _cbTurnName(f, all) {
    const os = _cb.orders ? _cb.orders.filter(o => o.f === f) : [], o = os[os.length - 1];
    if (o) { if (o.kind === "walk") return "MOVE"; if (o.kind === "block") return "BLOCK"; if (o.kind === "chance") return CARD_CHANCE[o.id] ? CARD_CHANCE[o.id].name : null;
        const c = (all || _cbAllCards(f)).find(x => x.kind === o.kind && (o.kind !== "move" || x.id === o.id)); return c && c.name ? String(c.name).toUpperCase() : null; }
    return (f && f._cbActWord) || null;
}
function _cbTurnSay(f, all) { const n = _cbTurnName(f, all); return n ? n + " IS ITS TURN" : "IT HAS ITS ORDER"; }
// the MODIFY cards placed on f's attacks that no order of f's makes yet: { basic: ["HEAVY BLOW"], move: [...] }; and whether one more order or ACTION card would be f's last thing this round (no
// ACT TWICE left after it). A last thing that is not an attack they wait on would waste them (gone with the round), so it is refused with a line saying where they are
function _cbOnKind(m, kind) { return m.tw && typeof teamworkOnKind === "function" ? teamworkOnKind(m, kind) : m.on === kind; }   // (a MODIFY card waiting on its attack; MOREWATT!'s copy of a friend's, whichever attack it makes: js/teamwork.js)
function _cbModsWaiting(f) { const out = {}; if (!f || !f._cbMods) return out; for (const m of f._cbMods) { if (m.tw) continue; if (_cb.orders.some(o => o.f === f && o.kind === m.on)) continue; (out[m.on] = out[m.on] || []).push(m.C.name); } return out; }
function _cbLastThing(f) { return _cb.acted.has(f) ? !(f._cbExtra > 1) : !(f._cbExtra > 0); }
function _cbModsSay(W, k) { return W[k].join(" + ") + " IS ON ITS " + _CB_ON_WORDS[k]; }
function _cbBlockTurn(f) { return !!f && (_cb.orders.some(o => o.f === f && o.kind === "block") || (_cb.tcPlaced || []).some(r => r.f === f && r.C && r.C.guard)); }   // (its turn this round is its block: its BLOCK ordered, or a block card on it: §9.33)
// WHAT WAITS ON A FOLLOWER (the owner, 2026-12-06: "make sure that the next turn the user is aware of the charged effect on their follower so that they can use it successfully"): each effect a card
// left on it, as a short tag (its plate in the fan, js/cardfan.js), and for one that waits for a later turn, the line said when it is shown in your planning (cardBattleScreen's banner). The words
// are the agent's, provisional. [{ tag, line }] (line null: an effect of this round only)
function cardBattleCharged(f) {
    const out = []; if (!f || _cb.phase !== "on" || !_cbAlive(f) || (typeof player !== "undefined" && f === player)) return out; const x = n => "\u00d7" + (Math.round(n * 100) / 100);
    if (f._cbRest === _cb.round) out.push({ tag: cardRestWord(f) + " \u00b7 NO ORDER", line: cardRestWord(f) + ": NO ORDER THIS ROUND" }); else if (f._cbRest === _cb.round + 1) out.push({ tag: "RESTS NEXT ROUND", line: null }); else if (f._cbSnooze === _cb.round) out.push({ tag: "SNOOZING \u00b7 +" + CARD_CHANCE.snooze_button.load + " NEXT ROUND", line: null });   // (OVERCHARGE reworked, 2026-12-19)
    if (f._cbFocus > 1) out.push({ tag: "FOCUSED " + x(f._cbFocus), line: "FOCUSED: NEXT ATTACK " + x(f._cbFocus) + ", CANNOT MISS" });
    if (_cbStalkOn(f)) out.push({ tag: "STALKING " + x(f._cbStalk.bonus), line: "STALKING: NEXT HIT ON IT +25%" });
    if (f._cbCap > 0) out.push({ tag: "SECONDARY \u22121", line: "CHARGED: NEXT SECONDARY \u22121 ENERGY" });
    if (f._cbVirulent > 0) out.push({ tag: "VIRULENT " + f._cbVirulent, line: "VIRULENT: HITS POISON \u00b7 " + f._cbVirulent + (f._cbVirulent === 1 ? " TURN" : " TURNS") });
    if (f._cbBlock && f._cbBraceUntil > 0 && f._cbBraceUntil >= _cb.round) out.push({ tag: "BRACED", line: f._cbBraceUntil === _cb.round ? "BRACED: BLOCKS TILL ROUND'S END" : null });
    else if (f._cbBlock) out.push({ tag: f._cbBastN > 0 ? "BASTION" : f._cbPerfect ? "PERFECT BLOCK" : f._cbCounter ? "COUNTER" : "BLOCKING", line: null });
    { const k = cardBattleTank(f); if (k > 1) out.push({ tag: "HURT +" + Math.round((k - 1) * 100) + "%", line: "FULL TANK: HURT +" + Math.round((k - 1) * 100) + "% BY WHAT IT HOLDS" }); }
    if (f._cbTeamShield) out.push({ tag: "SHIELDED", line: "SHIELDED: NEXT ENEMY HIT DOES NOTHING" });   // (HOLD THE LINE)
    if (f._cbCover) out.push({ tag: "COVERING", line: null }); if (f._cbIntercept > 0) out.push({ tag: "INTERCEPTING", line: null }); if (f._cbHalf > 0) out.push({ tag: "HALF DAMAGE", line: null });
    if (f._cbSmoke) out.push({ tag: "IN SMOKE", line: null }); if (f._cbFirm) out.push({ tag: "STANDS FIRM", line: null }); if (cardBattleSpareOrder(f)) out.push({ tag: "+1 ORDER", line: null });   /* (a follower with two tiles: its 2ND tile says it) */
    if (f._cbMods && f._cbMods.length) out.push({ tag: "+" + f._cbMods.map(m => m.C.name).join(" +"), line: null });
    return out;
}
// THE SEVEN REWORKS' HELPERS (the owner, 2026-12-19, docs/TACTIC-VETTING.md; docs/INSTINCT-BATTLES.md §9.38)
// TWO ROSTER TILES (QUICK STEP, ADRENALINE, DOUBLE TIME): the round such a card is placed on it, a follower has two tiles on the roster, 1ST and 2ND, an order on each
function cardBattleTiles(f) { return f && _cb.phase === "on" && _cb.round > 0 && f._cbTwo === _cb.round && _cbAlive(f) ? 2 : 1; }
// (AN ORDER MORE THAN ITS TILES SHOW: QUICK STEP and JAB on the same one give it three, and only two tiles; till 2027-01-02 nothing said so, and the novice's play test took the second card back as wasted)
function cardBattleSpareOrder(f) { return !!f && f._cbExtra > (cardBattleTiles(f) > 1 && (!_cb.acted.has(f) || cardBattleTileN(f) < 2) ? 1 : 0); }
function cardBattleTileN(f) { return !f || !_cb.acted.has(f) ? 0 : cardBattleTiles(f) > 1 && _cbSecondOk(f) ? 1 : cardBattleTiles(f); }   // (how many of its tiles have their order: 0, 1 or 2)
function _cbOrderWord(o) { if (!o) return ""; const k = o.kind; if (k === "basic") return "BASIC ATTACK"; if (k === "walk") return "MOVE"; if (k === "block") return "BLOCK"; const c = o.f && typeof cardBattleCards === "function" ? cardBattleCards(o.f).find(q => q.kind === k && (q.id || null) === (o.id || null)) : null; return c && c.name ? String(c.name).toUpperCase() : String(k).toUpperCase(); }
function cardBattleTileWord(f, n) {   // what its nth tile says: "1ST \u00b7 BASIC ATTACK", "2ND \u00b7 WAITING"
    const mine = _cb.orders.filter(o => o.f === f && !o.step), o = mine[n - 1] || null, got = cardBattleTileN(f) >= n;
    return (n === 1 ? "1ST" : "2ND") + " \u00b7 " + (o ? _cbOrderWord(o) : got ? "ORDER GIVEN" : "WAITING");
}
// UNDO (the owner, 2026-12-26: "Whenever you want to undo an action, I don't see that option available. Undo the energy that went onto a follower, that type of thing"): in your planning, the LAST thing you
// did is taken back, one step a press, the newest first, whichever follower it was on: an order, a tactic card waiting on a follower (each by the way it was always taken back: _cbDropOrder,
// cardBattleTcRefund), an energy card put on a follower (back to the hand, or to the bank if it came from there), one stored in the bank or taken out, one slid along its row, a card marked for the
// DISCARD or kept. RESET (above) takes back all of one follower's at once, as before. The orders and the cards carry their number (_cbSeq); the rest are noted as they are done (_cb.undo, wiped as
// THIS ROUND'S ENERGY is: END TURN, a new round). What does its work as it is played (a TEAM card, a RESONANCE, RALLY...) could never be taken back: UNDO says so once, then goes on to what came before
// it. THE AGENT'S, PROVISIONAL: one step a press, what counts as a step, the words.
_cb.undo = []; _cb.undoing = false;
function _cbUndoNote(k, d) { const T = _cb.turn; if (_cb.undoing || !T || T.who !== "you" || _cb.playing) return; (_cb.undo = _cb.undo || []).push(Object.assign({ k, at: ++_cbSeq }, d)); }
function _cbUndoEnAt(f, el) { const r = _cb.en && f ? _cbEnNw(f) : null, a = r ? _cb.en.on.get(f) || [] : []; for (let i = a.length - 1; i >= 0; i--) if (r.fr[i] && a[i] === el) return i; return -1; }   // (this round's of that element on it, the newest)
function _cbUndoLive(u) {   // can this note still be taken back?
    const E = _cb.en, L = u.kind === "energy" ? E : _cb.tc; if (!E) return false;
    if (u.k === "en") return _cbAlive(u.f) && _cbUndoEnAt(u.f, u.el) >= 0; if (u.k === "in") return _cbStoreOf(_cb).indexOf(u.el) >= 0; if (u.k === "out") return E.hand.indexOf(u.el) >= 0 && _cbStoreOf(_cb).length < _cbStoreCap(_cb);
    if (u.k === "bk") return _cbAlive(u.f) && _cbStoreOf(_cb).indexOf(u.el) >= 0; if (u.k === "mv") return _cbAlive(u.f) && (E.on.get(u.f) || [])[u.to] === u.el; if (u.k === "dull") return cardBattleDullOk() && !!L.dull && L.dull.indexOf(u.id) >= 0; if (u.k === "keep") return cardBattleDullOk() && L.hand.indexOf(u.id) >= 0; if (u.k === "iced" || u.k === "thaw") return cardIceUndoLive(u); if (u.k === "here" || u.k === "trade") return cardFluxUndoLive(u); if (u.k === "repick") return cardPickUndoLive(u); if (u.k === "fetch") return habitFetchedNow(u.f) === u.rec; return u.k === "final";
}
function cardBattleUndoLast() {   // what UNDO would take back now ({ k, at, f, ... }), or null
    const T = _cb.turn; if (!planOn() || _cb.phase !== "on" || _cb.playing || !T || T.who !== "you") return null; let b = null;
    for (const o of _cb.orders) if (o.f && _cbMine(o.f) && (!b || (o.at || 0) > b.at)) b = { k: "order", at: o.at || 0, f: o.f, o };
    for (const r of _cb.tcPlaced) if (!r.used && (!b || (r.at || 0) > b.at)) b = { k: "card", at: r.at || 0, f: r.f, r };
    const U = _cb.undo || []; let fin = null;   // (only notes newer than the last order or card are looked at: what an older one gave may be paying for it)
    for (let i = U.length - 1; i >= 0 && (!b || U[i].at > b.at); i--) { const u = U[i]; if (u.k === "final") { fin = fin || u; continue; } if (!_cbUndoLive(u)) { U.splice(i, 1); continue; } return fin || u; }
    return b ? fin || b : null;   // (nothing but cards that stay: nothing to undo)
}
function cardBattleUndoWords(u) {   // what it would take back, for the button's label: "FIRE ENERGY OFF EMBER HOOD"
    if (!u) return ""; const S = _cbUndoSaid(u, u.bank); return u.k === "final" ? S[0] + ": " + S[1] : u.k === "en" ? _cbEnWord(u.el) + " OFF " + S[0] : u.k === "order" ? S[0] + ", " + _cbOrderWord(u.o) : u.k === "card" ? S[0] + ", " + u.r.C.name : S[0] + ", " + S[1];
}
function _cbEnWord(el) { return (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY"; }
function _cbUndoSaid(u, bank) {   // the banner's two lines, short enough to stand whole in it: whose (or what), then what became of it
    const nm = u.f ? _cbLogName(u.f) : ""; return u.k === "order" ? [nm, _cbOrderWord(u.o) + " UNDONE"] : u.k === "card" ? [nm, u.r.C.name + " UNDONE"] : u.k === "en" ? [nm, _cbEnWord(u.el) + " TO " + (bank ? "BANK" : "HAND")]
        : u.k === "in" ? [_cbEnWord(u.el), "BACK IN YOUR HAND"] : u.k === "out" ? [_cbEnWord(u.el), "BACK IN YOUR BANK"] : u.k === "mv" ? [nm, _cbEnWord(u.el) + " MOVED BACK"] : u.k === "dull" ? [_cbDullName(u.kind, u.id), "KEPT"] : u.k === "keep" ? [_cbDullName(u.kind, u.id), "TO DISCARD AGAIN"] : u.k === "iced" ? [_cbDullName(u.rec.kind, u.rec.id), "OFF THE ICE"] : u.k === "thaw" ? [_cbDullName(u.rec.kind, u.rec.id), "BACK ON ICE"] : u.k === "here" ? [_cbDullName("tactic", u.id), "BACK IN YOUR DISCARD PILE"] : u.k === "fetch" ? [_cbDullName(u.rec.kind, u.rec.id), "BACK IN YOUR DISCARD PILE"] : u.k === "trade" ? ["YOUR TRADE", "UNDONE"] : u.k === "repick" ? ["YOUR PICK", "BACK IN YOUR DISCARD PILE"] : [u.name, "ALREADY PLAYED \u00b7 IT STAYS"];
}
function cardBattleUndo() {   // the last thing taken back: true when something was
    const u = cardBattleUndoLast(); if (!u) { if (planOn() && !_cb.playing && _cb.turn && _cb.turn.who === "you") _cb.say = { text: "NOTHING TO UNDO", until: _cbF() + 90 }; return false; }
    const E = _cb.en; let said = _cbUndoSaid(u, u.bank), ok = true, own = false; _cbBackToo = [];
    if (u.k !== "order" && u.k !== "card") _cb.undo.splice(_cb.undo.indexOf(u), 1); _cb.undoing = true;
    _cb.ashPick = null; _cb.fetch = null;   // (a card waiting for one to burn, ASH LEDGER or FEED THE FIRE, is put away: the plan it was picked over has changed)
    try {
        if (u.k === "order") { _cbDropOrder(u.o); if (u.o.kind === "walk") _cbClashBack(); }
        else if (u.k === "card") { ok = cardBattleTcRefund(u.f, u.r.id); own = !ok; }   // (refused, with its reason: SHORT FUSE's)
        else if (u.k === "en") { const i = _cbUndoEnAt(u.f, u.el), a = E.on.get(u.f), fr = _cbEnNwOf(u.f); a.splice(i, 1); fr.splice(i, 1); if (!a.length) E.on.delete(u.f); _cbEnNwSet(u.f, fr); said = _cbUndoSaid(u, _cbEnHome(u.el, u.bank));
            if (typeof diceKitEnergy === "function") diceKitEnergy(u.f, a.length ? a[a.length - 1] : null); E.placed = Array.from(E.nw.keys()).some(g => !!_cbEnNw(g)); }
        else if (u.k === "in") ok = cardBattleStoreOut(u.el); else if (u.k === "out") ok = cardBattleStoreIn(u.el); else if (u.k === "mv") ok = cardBattleEnergyMove(u.f, u.to, u.from);
        else if (u.k === "bk") { if (!u.nw && typeof repBank === "function") repBank(-1); const B = _cbStoreOf(_cb); B.splice(B.lastIndexOf(u.el), 1); let a = E.on.get(u.f); if (!a) { a = []; E.on.set(u.f, a); } const fr = _cbEnNwOf(u.f), i = Math.min(u.at, a.length); a.splice(i, 0, u.el); fr.splice(i, 0, u.nw); _cbEnNwSet(u.f, fr); if (u.pearl) habitPearlSet(u.f, u.el); if (typeof diceKitEnergy === "function") diceKitEnergy(u.f, a[a.length - 1]); }   // (a follower's energy out of the bank, back where it was)
        else if (u.k === "dull") ok = cardBattleUndull(u.kind, u.id); else if (u.k === "keep") ok = cardBattleDull(u.kind, u.id); else if (u.k === "iced" || u.k === "thaw") ok = cardIceUndo(u); else if (u.k === "here" || u.k === "trade") ok = cardFluxUndo(u); else if (u.k === "repick") ok = cardPickUndo(u); else if (u.k === "fetch") ok = habitFetchBack(u.f); else ok = false;
    } finally { _cb.undoing = false; }
    if (ok && (u.k === "order" || u.k === "card")) { _cb.popPick = u.f; if (typeof cubeOpenSet === "function") cubeOpenSet(false); }   // (the one whose order or card it was is shown, to be ordered anew, as after RESET)
    if (!own && (ok || u.k === "final")) _cb.say = { text: said[0] + " \u00b7 " + (_cbBackToo.some(g => g !== u.f) ? "UNDONE" + _cbBackTooWords(u.f) : said[1]), until: _cbF() + 120 }; if (ok && typeof circuitTutorialLessonUndone === "function") circuitTutorialLessonUndone(u);   /* (THE CIRCUIT'S TUTORIAL: battle 1's lesson of UNDO) */ _cbRefresh(); return ok;
}
function _cbEnHome(el, bank) { if (bank && cardBattleStoreOn() && _cbStoreOf(_cb).length < _cbStoreCap(_cb)) { _cbStoreOf(_cb).push(el); return true; } _cb.en.hand.push(el); return false; }   // energy off a follower goes where it came from: the bank (true), else the hand
function _cbUndoTook(f, el) { const U = _cb.undo || []; for (let i = U.length - 1; i >= 0; i--) if (U[i].k === "en" && U[i].f === f && U[i].el === el) return U.splice(i, 1)[0].bank; return false; }   // (RESET took it back: its note is gone; did it come from the bank?)
function cardBattleResetTile(f, n) {   // RESET on its 2ND tile: its second order alone taken back; on its 1ST, all of it (cardBattleResetUnit)
    if (n !== 2 || cardBattleTiles(f) < 2) return cardBattleResetUnit(f);
    if (!planOn() || _cb.playing || !_cb.turn || _cb.turn.who !== "you") return false; const mine = _cb.orders.filter(o => o.f === f); if (mine.length < 2) return false;
    const o = mine[mine.length - 1]; _cbBackToo = []; _cbBackHung(f, o.at || 0, _cbSpotOf(o), false); _cbDropOrder(o); if (o.kind === "walk") _cbClashBack(); { const too = _cbBackTooWords(f); if (too) _cb.say = { text: _cbLogName(f) + " \u00b7 UNDONE" + too, until: _cbF() + 150 }; } _cb.popPick = f; _cbRefresh(); return true;
}
// OVERCHARGE: no order next round (yours: its turn is lost as a stun's is, _cbHeldWord; a robot's form: _cbNextFoe)
function _cbRestSet(f, C) { if (!f || !C || !(C.rest > 0)) return; f._cbRest = _cb.round + C.rest; f._cbRestBy = null; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "OVERCHARGED \u00b7 RESTS NEXT ROUND", color: "#ffe733", size: 12, life: 60, vy: -0.04 }); }
function _cbResting(u) { return !!u && _cb.phase === "on" && u._cbRest > 0 && u._cbRest === _cb.round; }
// TAG TEAM: the enemies its attack hit are TAGGED when that attack is over; the next attack on one from the tagger's side this round, whoever makes it, does C.tag on its every blow, and the mark is gone
const CARD_TAG = { col: "#ff9f1c", word: "TAGGED" };   // (the mark: an aura in this colour round the enemy, its word over it and on its pin; the look borrowed from FOCUS's aura, no new art)
function _cbTagNote(source, target, mult) { const T = _cb.turn; if (!T || !target) return; if (!T.tagged) T.tagged = new Map(); T.tagged.set(target, mult); }
function _cbTagEnd(T) {
    for (const u of (_cb.foes || []).concat(_cbSquad())) if (u && u._cbTag && (u._cbTag.turn === T || u._cbTag.round !== _cb.round)) u._cbTag = null;   // (used by this attack, or a round old)
    if (T && T.tagged) { for (const [t, mult] of T.tagged) if (t && !t.dead && t.health > 0) { t._cbTag = { round: _cb.round, mult, turn: null, mine: _cb.foes.indexOf(t) >= 0 };
            if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: CARD_TAG.word + " \u00b7 NEXT ATTACK ON IT \u00d7" + mult, color: CARD_TAG.col, size: 13, life: 70, vy: -0.04 });
            _cbLogAdd(_cbLogName(t) + " \u00b7 " + CARD_TAG.word + " \u00b7 THE NEXT ATTACK ON IT \u00d7" + mult, t._cbTag.mine ? "you" : "foe"); }
        T.tagged = null; }
}
function cardBattleTagged(t) { return !!t && _cb.phase === "on" && !!t._cbTag && t._cbTag.round === _cb.round && !t.dead && t.health > 0 ? t._cbTag : null; }
function cardBattleTagMult(source, target) {   // js/helpers.js applyDamage: a blow on a TAGGED one, from the other side's attack
    const g = cardBattleTagged(target), T = _cb.turn; if (!g || !T || !source) return 1; const s = _cbFrom(source);
    const ok = g.mine ? T.who === "act" && T.f === s && _cbSquad().indexOf(s) >= 0 : T.who === "foe" && T.a === s && _cb.foes.indexOf(s) >= 0; if (!ok) return 1;
    if (!g.turn) { g.turn = T; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "TAG TEAM \u00d7" + g.mult, color: CARD_TAG.col, size: 14, life: 60, vy: -0.05 }); _cbLogAdd(_cbLogName(s) + " \u00b7 TAG TEAM \u00d7" + g.mult + " ON " + _cbLogName(target), g.mine ? "you" : "foe"); }
    return g.turn === T ? g.mult : 1;
}
// ELEMENTAL SURGE: its form's own everyday status on the enemy for certain (js/combat.js primaryStatusOnHit with a sure draw). On a form with none (most Technicians, a follower not evolved) it
// cannot be played (the owner, 2026-12-19: "Can't be played there"; refused in _cbDeckCards, never placed by a robot, js/circuitcards.js _ccModOk); should one get there all the same: nothing, said once
function _cbSureStatus(source, target) {
    if (typeof primaryStatusOf === "function" && !primaryStatusOf(source)) { const T = _cb.turn; if (T && !T.noSure) { T.noSure = true; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: "NO STATUS OF ITS OWN", color: "#cfd8e3", size: 12, life: 60, vy: -0.04 }); _cbLogAdd(_cbLogName(source) + " \u00b7 ELEMENTAL SURGE \u00b7 NO STATUS OF ITS OWN", "you"); } return false; }
    if (typeof primaryStatusOnHit !== "function") return false;
    _cb.tcFree = true; try { primaryStatusOnHit(source, target, () => 0); } catch (e) {} finally { _cb.tcFree = false; } return true;
}
// COVER's link (cardBattleStateMarks): each ally beside a follower that COVERS; and, for a moment, the pair the blow crossed
function cardBattleCoverLinks() {
    const out = []; if (_cb.phase !== "on" || typeof followerNextTo !== "function") return out; const sq = _cbSquad().filter(_cbAlive);
    for (const g of sq) if (g._cbCover) for (const h of sq) if (h !== g && followerNextTo(g, h, Math.hypot(g.x - h.x, g.y - h.y))) out.push({ from: g, to: h });
    const C = _cb.coverAt; if (C && _cbF() - C.at < 45 && C.from && C.to && !C.from.dead && !C.to.dead) out.push({ from: C.to, to: C.from, hit: true });
    return out;
}
function cardBattleChargedLine(f) { const c = cardBattleCharged(f).find(t => t.line); return c ? c.line : null; }
// STAND FIRM: a blow on it this round leaves it 1 at least (js/helpers.js applyDamage)
function cardBattleFirm(t, dmg) { if (!(_cb.phase === "on" && t && t._cbFirm && t.health > 1 && dmg > t.health - 1)) return dmg; _instBlockDid(t._cbFirmBy || t); return Math.max(0, t.health - 1); }   // (ARCHETYPES: one held at 1 health is STAND FIRM's follower's block)
// SHIELD WALL: half damage until its next turn, not on top of a block's half (js/helpers.js applyDamage)
function cardBattleWall(t) { if (!(_cb.phase === "on" && t && t._cbHalf > 0)) return 1; _instBlockDid(t._cbHalfBy || t); return t._cbHalf; }   // (ARCHETYPES: a hit halved is SHIELD WALL's follower's block)
// PHASE SWAP's second enemy: the nearest other to `e` within the card's range of f (never a boss or a huge body: neither is moved, §2.63)
function _cbMovable(e) { return !!e && !e.isBoss && !(e.bodyR > 0); }
function _cbPhaseMate(f, e, live) { let best = null, bd = Infinity; for (const b of live) { if (b === e || !_cbMovable(b) || _cbHexDist(f, b) > 4) continue; const d = _cbHexDist(e, b); if (d < bd) { bd = d; best = b; } } return _cbMovable(e) ? best : null; }
// SMOKE STEP: may enemy `a` aim at `t` (js/cardbattle.js _cbNextFoe)
function _cbSmokeOk(a, t) { return !t || !t._cbSmoke || !a || _cbHexDist(a, t) <= 1; }
// the squad member a card for "one ally" takes (MEND, CLEANSE, STAND FIRM; the agent's reading): within `near` hexes of f (none: anywhere), itself among them; `score` the highest
function _cbAllyPick(f, near, score) { let best = null, bv = -Infinity; for (const g of _cbSquad()) { if (!g || g.dead || !(g.health > 0) || (near && _cbHexDist(f, g) > near)) continue; const v = score(g); if (v > bv) { bv = v; best = g; } } return best; }
function _cbHurt(g) { return g.maxHealth > 0 ? 1 - g.health / g.maxHealth : 0; }
function _cbStatusCount(g) { let n = 0; for (const k of _CB_HARM) if (g[k] > 0) n++; if (g.frozen) n++; return n; }
// ── A TACTIC CARD FROM THE HAND, STEP 5 (build 2026-11-17fw; docs/INSTINCT-BATTLES.md §2.4 rule 15, §2.6b, §9 step 5; the owner, 2026-12-04, DEALT-CARDS.md §6.4.69: "Cards are free to place", "At once", "Discarded") ──
// With THE DECK, a tactic card dropped on one of yours (or, from its column, on an enemy) is PLACED: it costs its energy (§2.6, paid from the follower's) and never the follower's action point, and
// takes effect at once. A card of its own effect (a guard, FOCUS, RALLY, QUICK STEP, COVER, WASH AWAY, VIRULENCE, NOXIOUS CLOUD, ADRENALINE, DOUBLE TIME) does it now; a card on one enemy
// (LINGER, CONTAGION, UNDERTOW, TIDAL SURGE) does it to the enemy it was dropped on, else the nearest it can (none: not placed); CRUSHING TIDE to every enemy. AN ATTACK CARD (HEAVY BLOW,
// SEEP, SPLASH...) is its basic hit with a twist, so it cannot land at once: it is HELD ON THE FOLLOWER as the twist on its next basic hit (f._cbMod, f._cbModHold: js/helpers.js applyDamage through
// cardBattleMod), this round or a later one, spent by that hit landed or not; dropped on an enemy while the follower has its action point, the follower is also given a basic order at that enemy
// (THE PLANNED TURN). BLOCK and SHUFFLE are the follower's action, as before (the owner: "the creature still attacks, moves or blocks"; SHUFFLE's action to be confirmed). THE HAND IS DISCARDED when
// your round ends (_cbHandDiscard): its tactic cards and its energy cards to the used pile (SHUFFLE stays; rule 9's card to the highest level first, _cbEnAuto). THE AGENT'S, PROVISIONAL: that an attack
// card waits for the basic hit (the owner's "at once" read for a card that is a hit), and that it waits past the round; the words.
function _cbHexDist(a, b) {   // hexes between two fighters' hexes (their slots), the grid's rows offset (cardHexQR): the cube coordinates' distance
    const p = _cbSq(a), q = _cbSq(b), A = cardHexQR(p[0], p[1]), B = cardHexQR(q[0], q[1]), cube = k => { const x = k[0] - (k[1] - _cbHexOdd(k[1])) / 2, z = k[1]; return [x, -x - z, z]; }, u = cube(A), v = cube(B);
    return Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1]), Math.abs(u[2] - v[2]));
}
const _CB_HARM = ["burning", "bleeding", "poisoned", "stunned", "glitched", "asleep", "slowed", "soaked", "toxicWeakened", "defenseShredded", "blinded", "disoriented"];   // (the harmful statuses a card reads: their timers in frames)
function _cbHasStatus(t) { return !!t && (_CB_HARM.some(k => t[k] > 0) || !!t.frozen); }
function _cbTurnFrames(turns) { return Math.max(1, Math.round((turns || 1) * CARD_BATTLE.turnSec * 60)); }   // (a status in turns: its time in frames, §2.52)
function _cbTcStatus(t, kind, turns, src) {   // POISONED (an enemy's weakness, js/combat.js applyWeaken), SOAKED (applySoak), SHREDDED (every hit on it +25%), on an enemy of the battle; and for THE NEXT SET, BURNED (applyBurn, its tick the forms' own burn's from `src`'s power), SLOWED (applySlow: it loses its next turn), GLITCHED (applyGlitch), BLINDED (the game's blind, js/helpers.js BLIND_MISS: each hit it deals may miss; never a boss)
    if (!t || t.dead || !(t.health > 0)) return false; const n = _cbTurnFrames(turns);
    if (typeof passivesValve === "function" && passivesValve(t, kind, src)) return true;   // (PRESSURE VALVE before the side guard: your Seeper vents too)
    if (_cb.foes.indexOf(t) < 0 && !(_cb.rob && _cb.squad && _cb.squad.indexOf(t) >= 0)) return false;   // (PRESSURE VALVE: a second stack vents)   // (a Circuit robot's card on one of yours too)
    if (typeof gearReturn === "function" && gearReturn(t, kind, n, src, true)) return false;   // (RETURN TO SENDER, gear: js/gearpieces.js)
    // (a card's status is the card's own, wherever the enemy stands: SPLASH soaks the enemies beside the one struck, which the basic hit's shape does not hold, and the shape rule (cardBattleStatusOk) would refuse them.
    //  Found by the tactic trial, build 2026-11-17ga: until then SPLASH soaked nobody)
    _cb.tcFree = true; try {
        if (kind === "poison" && t.isFollower && t.team === "green") return typeof applyFollowerPoison === "function" ? applyFollowerPoison(t, ((src && src.power) || 10) * FOLLOWER_POISON.perTick, n) : false;   // (a Circuit robot's card on one of yours: the followers' own poison, as its form's hit is, js/combat.js; the weakness below takes on no follower)
        if (kind === "poison") return typeof applyWeaken === "function" ? applyWeaken(t, n, 0.6, src) : false;
        if (kind === "soak") return typeof applySoak === "function" ? applySoak(t, n) : false;
        if (kind === "burn") return typeof applyBurn === "function" ? applyBurn(t, ((src && src.power) || 10) * (typeof PRIMARY_STATUS_FX !== "undefined" ? PRIMARY_STATUS_FX.burn.tick : 0.05), n) : false;
        if (kind === "bleed") return typeof applyBleed === "function" ? applyBleed(t, ((src && src.power) || 10) * PRIMARY_STATUS_FX.bleed.tick, n) : false;   // (BLEEDING, METAL's: js/combat.js; no card puts it on, a SEEPER's valve may)
        if (kind === "slow") { const fresh = !(t.slowed > 0); if (typeof applySlow === "function") applySlow(t, n, typeof PRIMARY_STATUS_FX !== "undefined" ? PRIMARY_STATUS_FX.slow.factor : 0.6); return fresh && t.slowed > 0; }
        if (kind === "glitch") return typeof applyGlitch === "function" ? applyGlitch(t, n) : false;
        if (kind === "blind") { if (t.isBoss || t.bossId) return false; const fresh = !(t.blinded > 0); t.blinded = Math.max(t.blinded || 0, n); if (fresh) instinctStatus(t, "blind"); return fresh; }
    } finally { _cb.tcFree = false; }
    if (kind === "shred") { const fresh = !(t.defenseShredded > 0); t.defenseShredded = Math.max(t.defenseShredded || 0, n); t.defenseShredFactor = 0.8; if (fresh) instinctStatus(t, "shred"); return fresh; }
    return false;
}
function _cbTcWash(t) { let n = 0; if (typeof cardSideGone === "function") cardSideGone(t);   /* (SIDE EFFECTS: a card whose poison is washed off or passed on is used, js/cardburn.js) */ for (const k of _CB_HARM) if (t[k] > 0) { t[k] = 0; n++; } if (t.frozen) { t.frozen = false; n++; } if (t.toxicWeakenFactor) t.toxicWeakenFactor = 1; if (n) instinctHealed(t);   /* (ARCHETYPES: HEAL's result) */ return n; }   // (WASH AWAY: every harmful status off one of yours)
function _cbRefreshMates(f) { return _cbSquad().filter(g => g && g !== f && _cbAlive(g) && _cbHexDist(f, g) <= 1 && Object.values(_cb.cd.get(g) || {}).some(n => n > 0)); }   // (REFRESH: the allies beside it whose Secondary cools down)
// QUICK CARDS (the owner, 2026-12-29: of what would make the cards that do no damage more enticing, "Small support cards don't cost the turn"; which, "The free ones, plus the 1-energy
// heals": SNACK, RAIN CHECK, SPARE CHANGE (its turn again since 2027-01-02, the owner: "It uses its turn"), ASH LEDGER, MEND, CLEANSE, COLD PACK, CAUTERIZE, IRON SUPPLEMENT; KINDLE "keeps costing the turn"; how many, "One per follower a round"): a card
// with `quick` is no follower's turn: its follower plays it and still attacks, blocks or moves that round; one quick card a follower a round. The robots' as yours (js/circuitcards.js).
function _cbQuickKey() { return (_cb.fights || 0) * 1e4 + (_cb.round | 0); }
function cardBattleQuickUsed(f) { return !!f && f._cbQuickAt === _cbQuickKey(); }   // (has it played its quick card this round?)
function _cbActionCard(C) { return !!CARD_BATTLE.typed && !!C && !C.attack && !C.twice && !C.ap && !C.notTurn && !C.quick && !(typeof cardSetupCard === "function" && cardSetupCard(C) && cardSetupOn()); }   // (CARD TYPES: an ACTION card is its follower's turn, as a block is)
const _CB_ON_WORDS = { basic: "BASIC HIT", move: "SECONDARY", ult: "ULTIMATE", block: "BLOCK" };   // (BLOCK: a block card on it, §9.33)
function _cbModsMerge(L, target, source, hit) {   // the MODIFY cards on one attack, as one twist on each of its blows: damage multiplied; each card's own effect after it (_cbModHitOne, as one twist's)
    const o = { attack: true, typed: true, mult: 1, push: 0, breaks: false, pierce: false, w: undefined, names: [], list: [] };
    if (typeof coMods === "function") { L = coMods(L, target, source, hit); if (typeof teamworkMods === "function") L = teamworkMods(L); const tap = coTap(L); if (tap > 0) o.tap = tap; }   // (THIRTEEN CARDS: FULL THROTTLE, DOUBLE SHIFT, HIGH DOSE, DOUBLE TAP: js/companycards.js)
    for (const m of L) { const tw0 = o.mult; let on = true; if (m.cond === "status") on = _cbHasStatus(target); else if (m.cond && _CB_COND[m.cond]) on = !!_CB_COND[m.cond](source, target, hit);   // (FESTER; CHARGE, FLASHPOINT, FINISH, SHATTER: only on such an enemy)
        o.names.push(m.name); o.list.push(on ? m : Object.assign({}, m, { mult: 1, off: true, base: m.base || m }));
        if (m.mult > 0 && on) o.mult *= m.mult; if (m.luck && on && typeof cardLuckMult === "function") o.mult *= cardLuckMult(m, source); if (m.bulk && on && typeof cardBulkMult === "function") o.mult *= cardBulkMult(m, source);   /* (LUCKY SWING, BULK BUY: js/cardbudget.js) */ if (m.pyre && on) o.mult *= cardPyreMult(m, source); if (m.expire && on) o.mult *= cardExpireMult(m, source); if (m.full && on) o.mult *= cardFullMult(m, source); if (m.chain && on) o.mult *= cardChainMult(m, source); if (m.iced && on) o.mult *= cardIcedMult(m, source); if (m.snow && on && typeof cardSnowMult === "function") o.mult *= cardSnowMult(m, source);   /* (SNOWBALL) */ if (m.egg && on) o.mult *= cardEggMult(m, source); if (m.gold && on) o.mult *= cardGoldMult(m, source); if ((m.haul || m.bottom) && on) o.mult *= cardRockMult(m, source); if (m.petal && on) o.mult *= cardPetalMult(m, source); if (m.bitter && on) o.mult *= cardBitterMult(m, source); if (m.ram && on) o.mult *= forgeRamMult(m, source);   /* (BATTERING RAM: js/forge.js) */ if (m.cond === "status" && on && m.mult > 1) o.cond = "status"; if (m.w !== undefined) o.w = m.w; if (m.elem && on) o.elem = m.elem; if (m.breaks) o.breaks = true; if (m.pierce) o.pierce = true; if (m.push) o.push += m.push; if (m.twRec) o.mult *= teamworkMult(m, tw0, o.mult); }   // (TEAMWORK: 10% more)
    return o;
}
function cardBattleModify(f, id, on) { return _cbTcPlace(f, id, null, on); }   // (CARD TYPES: a MODIFY card dropped on one of f's attack cards)
function _cbModAt(D, ev) {   // a MODIFY card over one of a follower's attack cards: { f, on }, else null
    if (!D || D.kind !== "chance" || !CARD_BATTLE.typed || !cardBattleDeckOn() || typeof document === "undefined" || !document.elementFromPoint || !ev) return null; const C = CARD_CHANCE[D.id]; if (!C || !(C.attack || C.guard || C.temper)) return null;   // TEMPER dropped on an attack card tempers that follower (attack-first order)
    const u = document.elementFromPoint(ev.clientX, ev.clientY), ac = u && u.closest ? u.closest(".cb-card") : null, k = ac && ac.dataset ? ac.dataset.kind : null;
    if (C.guard ? k !== "block" : (k !== "basic" && k !== "move" && k !== "ult")) return null;   // TEMPER over any of its attack cards, as a MODIFY card   // (a block card over a follower's own BLOCK, §9.33)
    const af = (ac.closest(".cb-col") || {})._f || (typeof cardFanUnit === "function" ? cardFanUnit(ac) : null); return af ? { f: af, on: k } : null;
}
function _cbHarmN(t) { let n = 0; for (const k of _CB_HARM) if (t && t[k] > 0) n++; if (t && t.frozen) n++; return n; }   // (REAP THE ROT: what _cbTcWash would take off)
function _cbPaidCut(paid, j) {   // the jth energy out of a price paid, and out of what the price remembers of where it came from (so a later refund cannot give it back a second time)
    const h = (paid.hand || []).length, el = paid.splice(j, 1)[0]; if (j < h) { for (const L of [paid.hand, paid.handAt, paid.handBank]) if (L) L.splice(j, 1); } else for (const L of [paid.onAt, paid.onNew]) if (L) L.splice(j - h, 1); return el;
}
function _cbPaidPearlAt(paid) { return paid && paid.pearl ? paid.indexOf(paid.pearl, (paid.hand || []).length) : -1; }   // (which of a price is the pearl: the first of its element off the follower)
function _cbPaidWorth(paid) { return !paid ? 0 : paid.worth !== undefined ? paid.worth : paid.length; }   // (what a price paid for)
function _cbOrderRefund(f, kind, n) {   // energy back from an order already paid for (SHORT FUSE / EARLY BLOOM / FIELD RIG placed after the order): to the bank
    const o = _cb.orders.find(x => x.f === f && x.kind === kind); if (!o || !o.paid) return 0; let k = 0;
    while (k < n && o.paid.length) { let j = o.paid.length - 1; if (o.paid.pearl && _cbPaidPearlAt(o.paid) === j) j--; if (j < 0) break; const el = _cbPaidCut(o.paid, j); if (o.paid.worth > 0) o.paid.worth--;   /* (never a pearl: it paid for 2) */ const i = _cb.en.used.lastIndexOf(el); if (i >= 0) _cb.en.used.splice(i, 1); _cb.en.hand.push(el); k++; }
    return k;
}
function _cbOrderRecharge(f, kind, n) {   // the reverse, a discount card taken back: pay the order's difference again, bank first; false when it cannot
    const o = _cb.orders.find(x => x.f === f && x.kind === kind); if (!o) return true;
    const a = _cb.en.on.get(f) || []; if (_cbPool().length + a.length < n) return false;
    for (let k = 0; k < n; k++) { const el = _cb.en.hand.length ? _cb.en.hand.pop() : cardBattleStoreOn() && _cbStoreOf(_cb).length ? _cbStoreOf(_cb).pop() : a.pop(); _cb.en.used.push(el); (o.paid = o.paid || []).push(el); if (o.paid.worth !== undefined) o.paid.worth++; }
    if (!a.length) _cb.en.on.delete(f); return true;
}
// ASH LEDGER (2026-12-22): armed by placing it on a follower (its ACTION), completed by tapping DISCARD on another hand card (cardBattleDull)
// or cardBattleAshPick. The burned card goes to _cb.tc.gone: SHUFFLE rebuilds from pool+used, so it never comes back this battle.
function cardBattleAshPick(id, kind) {   // (kind "energy": an energy card of the ONE HAND burned)
    const P = _cb.ashPick; if (!P || P.round !== _cb.round || _cb.playing || !_cb.turn || _cb.turn.who !== "you") { _cb.ashPick = null; return false; }
    const f = P.f; if (!_cbAlive(f) || _cb.tc.hand.indexOf("ash_ledger") < 0 || !id || id === "ash_ledger" || id === "shuffle" || (kind === "energy" ? _cb.en.hand : _cb.tc.hand).indexOf(id) < 0) return false;
    _cb.ashPick = null; _cbUndoNote("final", { name: "ASH LEDGER" }); _cbTcSpend("ash_ledger"); const rnd = cardRound(_cb).slice(-1)[0], from = kind === "energy" ? _cb.en.hand : _cb.tc.hand;   // (after the card is spent: that makes the hand's list anew)
    from.splice(from.indexOf(id), 1); cardBurnAdd(_cb, id);
    const drew = cardBattleOneHand() ? _cbPileDraw(_cb, 2) : _cbTcDraw(2);   // (ONE HAND: the deck's top two, energy or not)
    if (_cb.acted.has(f)) _cbSecondUse(f); _cb.acted.add(f); f._cbActWord = "ASH LEDGER";
    const gone = kind === "energy" ? _cbDullName(kind, id) : CARD_CHANCE[id] ? CARD_CHANCE[id].name : String(id).toUpperCase();
    _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 ASH LEDGER \u00b7 " + gone + " GONE FOR THIS BATTLE \u00b7 DREW " + drew, until: _cbF() + 120 };
    _cbLogAdd(_cbLogName(f) + " \u00b7 ASH LEDGER \u00b7 " + gone + " GONE FOR THIS BATTLE \u00b7 DREW " + drew, "tactic", { fx: CARD_CHANCE.ash_ledger.fx });
    cardBattleTacticPop(f, "ash_ledger"); instinctAction(f, "chance", "ash_ledger"); if (typeof teamworkPlayed === "function") teamworkPlayed(_cb, "ash_ledger", rnd, f, CARD_CHANCE.ash_ledger); _cbRefresh(); return true;
}
function _cbTcPlace(f, id, target, on) { const X0 = _cb.instCtx, go = () => typeof comboCard === "function" ? comboCard(f, () => _cbTcPlace0(f, id, target, on)) : _cbTcPlace0(f, id, target, on); _cb.instCtx = { card: id }; try { return typeof repCard === "function" ? repCard(id, go) : go(); } finally { _cb.instCtx = X0; } }   // (ARCHETYPES, ONE TICK AN ATTACK OR A CARD: what this card earns, at most once; what it heals, gives or moves at once is that card's doing: js/reputation.js)
// COULD IT BE PLAYED: a tactic card of the hand on f (a MODIFY card: on its attack `on`), asked by the very rules below and not done: nothing said, paid or moved (js/battleui.js uniCardsLeft)
function cardBattleMayPlace(f, id, on) { const was = _cb.asking; _cb.asking = true; try { return !!_cbTcPlace0(f, id, null, on); } catch (e) { return false; } finally { _cb.asking = was; } }
function _cbTcPlace0(f, id, target, on) {   // a tactic card of the hand placed on `f` (dropped on it, or from its column on `target`): true when it was
    const way = cardWay(id), T0 = _cb.turn; let C = cardFeedCard(cardWayCard(id, way), _cb.feeding); if (!C || !T0 || T0.who !== "you" || !_cbAlive(f) || _cbSquad().indexOf(f) < 0) return false;
    const say = w => { if (_cb.asking) return false; _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 " + w, until: _cbF() + 120 }; _cbRefresh(); return false; };
    const card = cardBattleCards(f).find(c => c.kind === "chance" && c.id === id && c.hand); if (!card) return say("NOT IN THE HAND"); if (!card.ready) return card.why ? say(card.why) : false;
    const live = _cb.foes.filter(_cbFoeOk), lab = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT", N = _cbTurnFrames(C.turns);
    let foe = target && live.indexOf(target) >= 0 ? target : null; if (!foe && target && target.tile && Number.isFinite(target.x) && Number.isFinite(target.y)) { const k = cardHexKey(target.x, target.y); foe = live.find(e => { const q = _cbSq(e); return cardHexKey(q[0], q[1]) === k; }) || null; }   // (dropped on an enemy's hex: that enemy)
    const FT = typeof floatingTexts !== "undefined" ? floatingTexts : null, word = (t, w, col) => { if (FT) FT.push({ world: true, x: t.x, y: t.y, text: w, color: col || "#ffe733", size: 13, life: 50, vy: -0.04 }); };
    const ring = (t, col) => { if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: t.x, y: t.y, radius: 0.9, color: col || "#ffe733", life: 34 }); };
    const elCol = typeof energyColor === "function" && C.el ? energyColor(C.el) : "#ffe733";
    let pick = null, what = C.name;   // (a card on one enemy: the one it was dropped on, else the nearest it can take)
    if (C.target) {
        const can = e => (C.reach ? _cbCanHit(f, e, "basic", null) : C.range ? _cbHexDist(f, e) <= C.range : C.contagion ? e.toxicWeakened > 0 || e.poisoned > 0 : true) && (!C.phase || !!_cbPhaseMate(f, e, live)) && !(typeof passivesMurkBlocks === "function" && passivesMurkBlocks(f, e));   // (PRESSURE SEAL)   // (PHASE SWAP: a second enemy to trade with)
        pick = foe && can(foe) ? foe : !foe ? (_cbNearest(f, live.filter(can)) || null) : null;
        if (!pick) return say(C.contagion ? "NO POISONED ENEMY" + (foe ? " THERE" : "") : C.reach ? "OUT OF ITS REACH" : C.phase ? "NEEDS TWO ENEMIES WITHIN " + C.range + " HEXES" : C.range ? "NOT WITHIN " + C.range + " HEXES" : "NO ENEMY");
    }
    if (C.guard && cardBattleBlockTired(f)) return say("BLOCKED LAST ROUND \u00b7 IT CANNOT BLOCK TWICE IN A ROW");
    const blockT = !!C.guard && _cbBlockTurn(f);   // (EVERY CREATURE BLOCKS, §9.33: a block card MODIFIES its block; on one whose turn is already its block it goes on that block, no turn more)
    if (C.quick && cardBattleQuickUsed(f)) return say((typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT") + " \u00b7 ONE QUICK CARD A ROUND");   // (QUICK CARDS: one a follower a round)
    if ((C.guard || C.kindle || _cbActionCard(C)) && _cbSpent(f) && !blockT) return say(_cbTurnSay(f));   // (CARD TYPES: every ACTION card)   // (a block card is its follower's action; KINDLE costs its action point, the owner's edit)
    // THE NEXT SET: what a card needs before it is paid (said, nothing spent)
    if (C.kindle && !(typeof energyCardOk === "function" && energyCardOk(f.element))) return say("IT HAS NO ELEMENT OF ITS OWN");   // (NEUTRAL is a follower with no element's own, §9.31)
    const mates = C.swap ? _cbSquad().filter(g => g && g !== f && _cbAlive(g) && _cbHexDist(f, g) <= C.swap) : null;
    if (C.swap && !mates.length) return say("NO ALLY WITHIN " + C.swap + " HEXES");
    if (C.refresh && !_cbRefreshMates(f).length) return say("NO ALLY BESIDE IT IS COOLING DOWN");   // (REFRESH: never wasted)
    const onK = C.attack && CARD_BATTLE.typed && (on === "move" || on === "ult") ? on : "basic";   // (CARD TYPES: the attack a MODIFY card goes on)
    if (onK !== "basic" && !cardBattleCards(f).some(c => c.kind === onK)) return say("NO " + _CB_ON_WORDS[onK]);
    // THE PROS/CONS SET (2026-12-22): refuse, don't waste
    if (C.onOnly && C.onOnly.indexOf(onK) < 0) return say("LET GO ON ITS " + C.onOnly.map(k => _CB_ON_WORDS[k]).join(" OR ") + " CARD");
    if (C.deadReck) { const mid = onK === "move" ? (cardBattleCards(f).find(c => c.kind === "move") || {}).id : null;
        if (!cardBattleSingle(f, onK, mid)) return say("ONLY ON A SINGLE-TARGET ATTACK"); }
    // (HAIR TRIGGER / LATE BLOOM, 2026-12-22 fix: the marker may be placed before or after its attack order, as every other MODIFY/marker card
    // waits for the attack it twists; it is read by round at the play-out, so card-first works. It was refused without an order already given,
    // while the hand showed it ready — the owner: "I tried using light bloom and it's not working in card battle". A second copy is refused:
    // the marker is already on it. Placed and then no attack ordered this round, it is spent with no attack to twist, as a MODIFY card is.)
    if (C.hairTrigger && f._cbHairR === _cb.round) return say("IT ALREADY ACTS FIRST THIS ROUND");
    if (C.lateBloom && f._cbLateR === _cb.round) return say("IT ALREADY ACTS LAST THIS ROUND");
    if ((C.planted || C.sightline) && _cb.orders.some(o => o.f === f && o.kind === "walk")) return say("ITS MOVE IS ALREADY ORDERED");
    if (C.fieldRig && !_cbSquad().some(g => g && g !== f && _cbAlive(g) && _cbHexDist(f, g) <= 1)) return say("NO ALLY BESIDE IT");
    if (C.reap && pick && !_cbHarmN(pick)) return say("NOTHING TO REAP");
    if (C.pass && !cardPassN(_cbSquad())) return say("NO HARMFUL STATUS ON YOUR SQUAD");   // (PASS IT ON)
    if (C.dump && C.self && cardDumpWhy(f)) return say(cardDumpWhy(f));   // (BAD BATCH)
    if (C.iceNeed && !cardIce(_cb)) return say("NOTHING ON ICE");   // (PERMAFROST: with a card ON ICE)
    if (C.ice && (C.attack || C.care) && cardIceWhy(id)) return say(cardIceWhy(id));   // (COLD CASE, COLD PACK)
    if (C.trade && C.attack && cardTradeWhy(_cb, id)) return say(cardTradeWhy(_cb, id));   // (LOST AND FOUND)
    if (C.iced && !cardIceWaited(_cb)) return say(cardIce(_cb) ? "YOUR CARD WENT ON ICE THIS ROUND" : "NOTHING ON ICE");   // (DEEP FREEZE)
    if (C.recycle && C.now && cardRecycleWhy(f)) return say(cardRecycleWhy(f));   // (SPRING TIDE)
    if (C.pick && C.self && !cardPileOld(_cb).length) return say(cardDiscardN(_cb) ? "ONLY THIS ROUND'S CARDS ARE IN YOUR DISCARD PILE" : "YOUR DISCARD PILE IS EMPTY");   // (SECOND SPRING)
    if (C.dig && cardDigWhy(_cb)) return say(cardDigWhy(_cb));   // (PAY DIRT)
    if ((C.load || C.kindle) && cardLoadWhy(C, f, _cb)) return say(cardLoadWhy(C, f, _cb));   // (PLASMA DRIVE, RUNNING TAB, KINDLE: never its last health)
    if (C.wreck && cardWreckWhy(C, _cb)) return say(cardWreckWhy(C, _cb));   // (WRECKING BALL)
    if (C.slide && !live.some(e => _cbHexDist(f, e) <= C.slide)) return say("NO ENEMY WITHIN " + C.slide + " HEXES");   // (LANDSLIDE)
    if (C.truck && !_cbPileLeft(_cb) && !live.some(e => _cbHexDist(f, e) <= C.truck)) return say("NOTHING TO DUMP OR PUSH");   // (DUMP TRUCK)
    if (C.cave && !live.some(e => _cbCaved(f, e, C))) return say("NO SLOWED ENEMY WITHIN " + C.cave + " HEXES");   // (CAVE-IN)
    if ((C.forge && !_cb.forging) || C.shrap || C.thin || C.swallow) { const w = forgeWhy(C, f, live); if (w) return say(w); }   // (METAL's ACTION cards: js/forge.js)
    if (C.spring && !cardHomeN(_cb)) return say("NO CARD HAS GONE BACK INTO YOUR DECK YET");   // (PERENNIAL)
    if (C.ash) {
        if (_cbSpent(f)) return say(_cbTurnSay(f));
        if (!cardFreeHand(_cb).some(x => x !== "ash_ledger") && !(cardBattleOneHand() && _cb.en.hand.length)) return say("NO OTHER CARD TO DISCARD");
        if (_cb.asking) return true;
        if (_cb.ashPick && !_cb.ashPick.id && _cb.ashPick.f === f && _cb.ashPick.round === _cb.round) { _cb.ashPick = null; return say("ASH LEDGER PUT AWAY"); }
        _cb.ashPick = { f, round: _cb.round };
        _cb.say = { text: lab + " \u00b7 ASH LEDGER \u00b7 TAP DISCARD ON THE CARD TO BURN", until: _cbF() + 150 }; _cbRefresh(); return true;
    }
    if (C.instinct > 0 && !(instinctOn() && _cb.inst.level - INSTINCT.start >= C.instinct)) return say("NEEDS " + C.instinct + " INSTINCT OVER LEVEL " + INSTINCT.start + " \u00b7 HAS " + (instinctOn() ? _cb.inst.level - INSTINCT.start : 0));   /* (Instinct never under its starting level) */   // (DEAD MAN'S SWITCH: paid in Instinct levels)
    if (CARD_BATTLE.typed && C.attack && _cbSpent(f) && !_cb.orders.some(o => o.f === f && o.kind === onK)) return say(_cbTurnSay(f));   // (THE PLAYTEST: a MODIFY card on an attack its follower will not make this round is refused, not wasted)
    if (CARD_BATTLE.typed && !blockT && (C.guard || C.kindle || _cbActionCard(C))) { const W = _cbModsWaiting(f), k = Object.keys(W)[0]; if (k && _cbLastThing(f)) return say(_cbModsSay(W, k)); }   // (and an ACTION card that would leave them to waste)
    if (C.attack && onK === "basic") {   // (a MODIFY card on its secondary or Ultimate waits for that attack) (A TARGET FIRST: the owner, 2026-12-05, "it won't let you unless there's a applicable target": an enemy its basic hit can strike from where it stands)
        const can = e => _cbCanHit(f, e, "basic", null) || (!!C.planted && _cbHexDist(f, e) <= _cbReach(f, e, "basic", null) + C.planted);   // (PLANTED FEET: the +1 hex counts as it is placed)
        if (foe ? !can(foe) : !live.some(can)) return say(foe ? "OUT OF ITS REACH" : "NO ENEMY IN ITS REACH");
    }
    if (_cb.asking) return !!_cbEnPlan(f, "chance", id) && (!(C.feed || C.burnHand) || !!C.fed || cardFreeHand(_cb).some(x => x !== id) || !!_cb.en.hand.length);   // (asked only: cardBattleMayPlace)
    if ((C.feed || C.burnHand) && !C.fed) { if (!_cbEnPlan(f, "chance", id)) return say(_cbEnWhy(f, "chance", id)); return cardFeedArm(f, id, foe, onK, say); }   // (FEED THE FIRE, FIREWALL, CAUTERIZE: the card to burn is picked first, js/cardburn.js)
    if (C.forge && !_cb.forging) { if (!_cbEnPlan(f, "chance", id)) return say(_cbEnWhy(f, "chance", id)); return forgeArm(f, id, say); }   // (HAMMERED IN: the cards to forge are picked first, js/forge.js)
    const packOff = cardPackOff(f, id), paid = _cbEnPay(f, "chance", id); if (paid === null) return say(_cbEnWhy(f, "chance", id));   // (its cost, from the follower's energy: §2.6)
    if (!_cbTcSpend(id, way, packOff)) { _cbEnRefund(f, paid); return say("NOT IN THE HAND"); } _cwReset(id); const rnd = cardRound(_cb).slice(-1)[0];   // (CHEAP or OVERLOADED: burned; REFILL: back into the deck; the way picked is spent with it)
    C = cardRefundCard(C, id, paid);   // (KELVIN+CROSS's REFUND: what was paid for it)
    if (typeof coPlayed === "function") C = coPlayed(_cb, id, C, rnd);   // (back from CRYOSTASIS, TIME RELEASE, HIGH DOSE: js/companycards.js)
    if (typeof teamworkCard === "function") C = teamworkCard(_cb, id, C, rnd, f);   // (TEAMWORK: js/teamwork.js)
    if (C.instinct > 0) { _cb.inst.level -= C.instinct; _cbRefresh(); }   // (its Instinct, paid: back if it is taken back)
    const keep = _cbTcKeeps(C) ? { f, id, C, on: C.guard ? "block" : onK, paid, acted: _cb.acted.has(f), blockT, ord: null, used: false, inst: C.instinct || 0, way, fed: C.fed || null, rnd } : null;   // (TAKING IT BACK, below: a card whose effect waits on it is kept on record till END TURN)
    const sideSay = C.side > 0 ? cardSideOn(f, C, keep) : "";   // (SIDE EFFECTS: it is POISONED as the card is played, js/cardburn.js)
    if (C.wreck && keep) keep.wrecked = cardWreck(_cb, C.wreck);   // (WRECKING BALL: burned as it is played)
    if (keep && !_cb.tcBase.has(f)) _cb.tcBase.set(f, _cbTcMarksOf(f));   // (its marks before its first card this round)
    if (C.attack) {   // held: the twist on its next basic hit; on an enemy, its basic order too while it has its action point
        cardRoundPlayed(_cb, rnd, f, C, paid);   /* (first, so NEST EGG counts what it saves itself) */ _cbTcMarks(f, C, onK); what = C.name + cardWaySay(C) + (C.fed ? cardFedSay(C) + ", +" + Math.round((C.mult - 1) * 100) + "%" : "") + cardRockSay(C, f) + (C.pyre ? " \u00b7 +" + Math.round((cardPyreMult(C, f) - 1) * 100) + "%" : "") + (C.expire ? " \u00b7 +" + Math.round((cardExpireMult(C, f) - 1) * 100) + "% NOW" : "") + (C.full ? " \u00b7 +" + Math.round((cardFullMult(C, f) - 1) * 100) + "% NOW" : "") + (C.chain ? " \u00b7 +" + Math.round((cardChainMult(C, f) - 1) * 100) + "% NOW" : "") + (C.iced ? " \u00b7 +" + Math.round((cardIcedMult(C, f) - 1) * 100) + "% NOW" : "") + (C.egg ? " \u00b7 +" + Math.round((cardEggMult(C, f) - 1) * 100) + "% NOW" : "") + (C.gold ? " \u00b7 +" + Math.round((cardGoldMult(C, f) - 1) * 100) + "% NOW" : "") + (C.petal ? " \u00b7 +" + Math.round((cardPetalMult(C, f) - 1) * 100) + "% NOW" : "") + (C.bitter ? " \u00b7 +" + Math.round((cardBitterMult(C, f) - 1) * 100) + "% NOW" : "") + (C.ram ? " \u00b7 +" + Math.round((forgeRamMult(C, f) - 1) * 100) + "% NOW" : "") + (typeof coSay === "function" ? coSay(C, f, onK) : "") + (packOff ? " \u00b7 MULTIPACK \u22121" : "") + " \u00b7 ON ITS " + (onK === "basic" ? "NEXT BASIC HIT" : _CB_ON_WORDS[onK]); word(f, C.way === "over" ? "OVERLOADED" : C.name, elCol);
        if (C.shortFuse && f._cbMods.filter(m => m.on === "move" && m.C.shortFuse).length === 1) { const k = _cbOrderRefund(f, "move", 1); if (k) what += " \u00b7 " + k + " ENERGY BACK"; }
        if (C.earlyBloom && f._cbMods.filter(m => m.on === "ult" && m.C.earlyBloom).length === 1) { const k = _cbOrderRefund(f, "ult", 2); if (k) what += " \u00b7 " + k + " ENERGY BACK"; }
        if (onK === "basic" && foe && !_cbSpent(f) && planOn()) { const n0 = _cb.orders.length; _cbOrder(f, "basic", null, foe); if (_cb.orders.length > n0) { what = what.replace(/ \u00b7 ON ITS NEXT BASIC HIT/, "") + " \u00b7 ITS BASIC HIT, ORDER " + _cb.orders.length; if (keep) keep.ord = _cb.orders[_cb.orders.length - 1]; } }
    } else if (C.self) {
        _cbTcMarks(f, C);   // (a guard's marks, FOCUS, COVER, VIRULENCE)
        if (C.guard) { if (keep && _cbShieldBashes(f)) keep.used = true; _cbShieldBash(f);   // (its SHIELD BASH pushed an enemy: it did its work, it cannot be taken back)
            if (!blockT) { if (_cb.acted.has(f)) _cbSecondUse(f); _cb.acted.add(f); } _cb.guarded = true;   // (BLOCKING IS ITS ACTION, every tier: the owner, 2026-12-05; a card on a block already its turn: no turn more)
            const bo = _cb.orders.find(o => o.f === f && o.kind === "block"); if (bo) { _cb.orders.splice(_cb.orders.indexOf(bo), 1); what = C.name + " \u00b7 ON ITS BLOCK"; } else if (blockT) what = C.name + " \u00b7 ON ITS BLOCK"; }   // (its BLOCK ordered: the card is its block now, §9.33)
        if (C.focus) word(f, "FOCUS");
        if (C.rally) _cbRally(f, C);
        if (C.wash) { let n = _cbTcWash(f); for (const g of _cbSquad()) if (g !== f && _cbHexDist(f, g) <= 1) n += _cbTcWash(g); what = "WASH AWAY \u00b7 " + (n ? n + (n === 1 ? " STATUS" : " STATUSES") + " WASHED OFF" : "NOTHING TO WASH OFF"); word(f, "WASHED", elCol); if (C.recycle && n) { const k = cardRecycle(f, Math.min(C.recycle, n), C.name); if (k) what += " \u00b7 " + k + " RECYCLED"; } }
        if (C.refresh) { const M = _cbRefreshMates(f); for (const g of M) { const m = _cb.cd.get(g); for (const k in m) m[k] = 0; word(g, "READY", elCol); ring(g, elCol); } what = "REFRESH \u00b7 " + M.length + (M.length === 1 ? " ALLY'S SECONDARY" : " ALLIES' SECONDARIES") + " READY"; }   // (REFRESH: their cooldowns over)
        if (C.virulent) word(f, "VIRULENT", elCol);
        if (C.dump) { const n = cardDump(f, C.dump, C.name); what = C.name + " \u00b7 " + n + (n === 1 ? " CARD" : " CARDS") + " DUMPED"; }
        if (C.recycle && C.now) { const n = cardRecycle(f, C.recycle, C.name); what = C.name + " \u00b7 " + n + (n === 1 ? " CARD" : " CARDS") + " RECYCLED"; }   // (SPRING TIDE; which ones: the log)
        if (C.cloud) { let n = 0; for (const e of live) if (_cbHexDist(f, e) <= C.cloud) { _cbTcStatus(e, "poison", C.turns); n++; } what = "NOXIOUS CLOUD \u00b7 " + n + (n === 1 ? " ENEMY" : " ENEMIES") + " POISONED"; }
        if (C.half > 0) f._cbJabR = _cb.round;   // (JAB: its attacks this round at half)
        if (C.twice || C.ap) { f._cbExtra = (f._cbExtra || 0) + 1; f._cbTwo = _cb.round; { const n3 = f._cbExtra > 1 && !_cb.acted.has(f); what = C.name + " \u00b7 " + (n3 ? "THREE" : "TWO") + " ORDERS THIS ROUND" + (C.free2 ? ", THE 2ND FREE" : ""); word(f, (n3 ? "3" : "2") + " ORDERS", elCol); } }   // (ADRENALINE, DOUBLE TIME; QUICK STEP, 2026-12-06: one action point)
        if (C.free2) f._cbFree2 = (f._cbFree2 || 0) + 1;   // (DOUBLE TIME: its second order paid nothing, _cbFree2Now)
        if (C.haze) { what = cardHazePlay(f, id, C, keep) || what; word(f, C.name, SMOKE_BOMB.col); }   // (SMOKE BOMB: js/smokebomb.js)
        if (C.res) { what = cardBattleResonancePlay(f, id, C) || what; word(f, C.name, RESONANCE.col); }   // (RESONANCE: on the field for the battle, the one there replaced)
        const w2 = _cbTcSelf(f, C, live, mates, word); if (w2) what = w2;   // (THE NEXT SET's cards of their own effect)
        what += cardWaySay(C) + (packOff ? " \u00b7 MULTIPACK \u22121" : ""); ring(f, C.guard && !C.counter ? CARD_BATTLE_BLOCK.col : C.rally || C.mend || C.restore || C.cleanse || C.firm || C.spring ? "#7dff9a" : elCol);
    } else if (C.all) {   // CRUSHING TIDE: every enemy
        const hit = typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null; let n = 0, wet = 0;
        for (const e of live.slice()) { n++; if (e.soaked > 0) wet++; if (typeof applyDamage === "function") applyDamage(e, Math.max(1, (f.power || 1) * C.tide), f, null, false, false, hit); if (!e.dead && e.health > 0 && _cbRnd() < C.knock) cardBattlePush(e, e.x - f.x, e.y - f.y, 1); ring(e, elCol); }
        const gone = C.soakBurn ? cardFoeBurn(f, C.soakBurn * wet, C.name) : 0;
        what = C.name + " \u00b7 " + n + (n === 1 ? " ENEMY" : " ENEMIES") + (gone ? " \u00b7 " + gone + (gone === 1 ? " CARD" : " CARDS") + " BURNED" : "");
    } else if (pick) {   // a card on one enemy
        if (C.reap) { const n = _cbTcWash(pick), want = Math.min(3, n); let got = 0;   // (REAP THE ROT: every harmful status off it, 1 bank energy of the caster's element each, at most 3, within the cap)
            for (let i = 0; i < want; i++) if (_cb.en.hand.length < cardBattleBankCap()) { _cb.en.hand.push(f.element); got++; } if (got) instinctResult(_cb, "harvest");   /* (ARCHETYPES: REAP THE ROT's energy) */
            what = C.name + " \u00b7 " + n + (n === 1 ? " STATUS" : " STATUSES") + " OFF \u00b7 +" + got + " ENERGY TO YOUR " + _cbEnWhere() + (got < want ? " \u00b7 " + (want - got) + " LOST: THE " + _cbEnWhere() + " IS FULL" : ""); word(pick, "REAPED", elCol); ring(pick, elCol); }
        else if (C.pass) { const n = cardPassOn(f, _cbSquad(), pick); what = C.name + " \u00b7 " + n + (n === 1 ? " STATUS" : " STATUSES") + " TO " + _cbLogName(pick); word(pick, C.name, elCol); ring(pick, elCol); }   // (PASS IT ON: js/cardburn.js)
        else if (C.linger) { let n = 0; for (const k of _CB_HARM) if (pick[k] > 0) { pick[k] += N * C.linger; n++; } if (n) instinctResult(_cb, "status");   /* (ARCHETYPES: a status made longer is STATUS's result) */ const d = C.dump ? cardDump(f, Math.min(C.dump, n), C.name) : 0; what = "LINGER \u00b7 " + n + (n === 1 ? " STATUS" : " STATUSES") + " A TURN LONGER" + (d ? " \u00b7 " + d + (d === 1 ? " CARD" : " CARDS") + " DUMPED" : "") + cardWaySay(C); word(pick, "LINGER", elCol); }
        if (C.contagion) { let n = 0; for (const e of live) if (e !== pick && _cbHexDist(e, pick) <= 1) { _cbTcStatus(e, "poison", C.turns); n++; if (typeof statusComboSay === "function") statusComboSay(e, "contagion"); } what = "CONTAGION \u00b7 " + n + (n === 1 ? " ENEMY" : " ENEMIES") + " POISONED" + cardWaySay(C); }
        if (C.line) { const d = Math.atan2(pick.y - f.y, pick.x - f.x); let n = 0; for (const e of live) { const a = Math.atan2(e.y - f.y, e.x - f.x), da = Math.abs(((a - d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI); if (e === pick || (_cbHexDist(f, e) <= C.line && da <= Math.PI / 6)) { n++; _cbTcStatus(e, C.status, C.turns); cardBattlePush(e, e.x - f.x, e.y - f.y, C.push); ring(e, elCol); } } what = C.name + " \u00b7 " + n + (n === 1 ? " ENEMY" : " ENEMIES"); }
        else if (C.phase) {   // PHASE SWAP: it and the nearest other within 4 hexes trade hexes; both SHREDDED
            const b = _cbPhaseMate(f, pick, live), p = _cb.slots.get(pick), q = b && _cb.slots.get(b);
            if (b && p && q) { _cb.slots.set(pick, { x: q.x, y: q.y }); _cb.slots.set(b, { x: p.x, y: p.y }); _cbShoved(pick); _cbShoved(b); _cbTcStatus(pick, C.status, C.turns, f); _cbTcStatus(b, C.status, C.turns, f); ring(pick, elCol); ring(b, elCol); word(pick, C.name, elCol); }
            const gone = C.deckBurn ? cardFoeBurn(f, C.deckBurn, C.name) : 0; what = C.name + " · TWO ENEMIES TRADE PLACES" + (gone ? " · " + gone + (gone === 1 ? " CARD" : " CARDS") + " BURNED" : "");
        }
        else {
            if (C.stride) { f._cbStride = (f._cbStride || 0) + C.stride; what = C.name + " \u00b7 " + (typeof unitTypeLabel === "function" ? unitTypeLabel(pick) : "IT") + " SLOWED \u00b7 ITS NEXT MOVE +" + C.stride + " HEX"; }   // (TREMOR STEP)
            if (C.status) _cbTcStatus(pick, C.status, C.turns, f); if (C.release) what = C.name + " \u00b7 " + _cbLogName(pick) + " POISONED FOR " + C.turns + (C.turns === 1 ? " TURN" : " TURNS") + cardWaySay(C);   /* (TIME RELEASE) */ if (C.pull) { const s = _cbSq(f); cardBattlePullCard(pick, s[0], s[1], C.pull); }
            if (C.stalk) { const s = _cbSq(pick); cardBattlePull(f, s[0], s[1], C.stalk, true); _cbMoved(f); f._cbStalk = { foe: pick, r: _cb.round, bonus: C.bonus }; what = C.name + " · ITS NEXT BASIC HIT ON IT A QUARTER MORE"; }   // (STALK: toward it, up to 2 hexes; the bonus this round)
            if (C.bait) { instinctResult(_cb, "status");   /* (ARCHETYPES: BAIT's hold on it) */ pick._cbBait = f; pick._cbBaitR = _cb.round; what = C.name + " · IT GOES FOR " + lab + " ON ITS NEXT TURN"; }   // (BAIT: _cbLure)
            ring(pick, elCol); word(pick, C.name, elCol); }
    }
    what += sideSay + (typeof reorderBack === "function" ? reorderBack(_cb, rnd) : ""); if (C.way === "here" && !C.attack && !C.self) what += cardWaySay(C);   // (NEVER HERE: said of a card on an enemy too)
    if (_cbActionCard(C) && !C.guard && !C.kindle) { if (_cb.acted.has(f)) _cbSecondUse(f); _cb.acted.add(f); }   // (CARD TYPES: an ACTION card is its turn)
    if (C.quick) f._cbQuickAt = _cbQuickKey();   /* (QUICK CARDS: its one of the round) */ cardRoundPlayed(_cb, rnd, f, C, paid);   // (SAVE and WARRANTY: who played it, what it cost, whom it guards: js/cardburn.js)
    if (C.guard || C.kindle || _cbActionCard(C)) f._cbActWord = C.name;   // (its turn, by name: _cbTurnSay)
    if (keep) { keep.at = ++_cbSeq; _cb.tcPlaced.push(keep); } else _cbUndoNote("final", { name: C.name });   // (its place among the orders and cards given this round: RESET takes the newest back first)
    if (typeof tacticType === "function" && tacticType(id) === "modify") cardBattleSpark(f);   // (A MODIFY CARD'S SPARK on its follower's hex, as it lands: above)
    if (typeof circuitTutorialLessonTactic === "function") circuitTutorialLessonTactic(id, f);   // (THE CIRCUIT'S TUTORIAL: battle 2's lesson of the lent cards)
    instinctAction(f, "chance", id); const iceSay = C.ice ? cardIceOffer(f, keep) : C.trade ? cardTradeOffer(f, keep) : C.pick ? cardPickOffer(f, keep, C) : "";   // (COLD CASE, MARK: a card of the hand to put ON ICE, js/cardburn.js)
    _cb.say = { text: iceSay ? lab + " \u00b7 " + C.name + iceSay : lab + " \u00b7 " + what, until: _cbF() + 120 }; if (!C.attack) { _cbLogAdd(_cbLogName(f) + " \u00b7 " + what, "tactic", C.fx ? { fx: C.fx } : null); cardBattleTacticPop(f, id); if (typeof cardPlayed === "function") cardPlayed(id, "you", f); } if (typeof teamworkPlayed === "function") teamworkPlayed(_cb, id, rnd, f, C); if (typeof cardSetupPlayed === "function") cardSetupPlayed(C, f, id); _cbRefresh(); return true;   // (an attack card: its line and its symbol as its hit plays out, cardBattlePlay)
}
// ── RESONANCE, THE MAGES' SET (docs/FIELD-SPELLS-DRAFT.md, its AS BUILT; docs/INSTINCT-BATTLES.md §9.28; the owner, 2026-12-06: "Both sides, as drafted", "One; a new one replaces it", "Yes, it's the
// follower's turn"; 2026-12-07: "I want resonance now"). The card on the field (_cb.res) lasts the battle and works for both sides: your followers and every enemy (a robot's form too). EMBER FORGE: a fire
// creature's blows +35% (js/helpers.js applyDamage, cardBattleResHit), not a Brawler's (the doc's rule: "field spells do not buff Brawlers"); GREENHOUSE: every heal on one in the battle +35% (js/combat.js
// healUnit, cardBattleResHeal); the five others: 1 less on the cards they name (cardBattleCost, _cbResCut; never below 0; a RESONANCE card itself is never made cheaper). The enemies pay no energy yet, so a
// discount is yours alone in practice. THE AGENT'S, PROVISIONAL: the banner's words and colour (the lab's crystal cyan), that one cannot be taken back once played (it is on the field at once, as RALLY's heal
// is done), which cards push or pull (a `push`, `pull` or CRUSHING TIDE's knock, QUAKE), "attacks" read as every blow of the creature's (its tactic cards' damage too; not a status's tick).
const RESONANCE = { hit: 1.35, heal: 1.35, guards: ["perfect_block", "counter", "elem_block"], col: "#5ff3ff" };
_cb.res = null;   // { id, C, by, side: "you" | "foe", round }: the one on the field
function _cbResKey() { const R = _cb.res; return R && _cb.phase === "on" ? R.C.res : null; }
function cardBattleResonance() { const R = _cb.res; return R && _cb.phase !== "off" && _cb.phase !== "end" ? { id: R.id, res: R.C.res, name: R.C.name, line: R.C.line, side: R.side, round: R.round, by: R.by } : null; }
function cardBattleResonancePlay(by, id, as) {   // a RESONANCE card put on the field by `by` (one of yours; a robot's Mage when they play cards): it replaces the one there. What the banner and the log say
    const C = as || CARD_CHANCE[id]; if (!C || !C.res) return null; const old = _cb.res;   // (as: the card as it is played, OVERLOADED, js/cardburn.js)
   
    const el = typeof tacticElement === "function" ? tacticElement(id) : C.el, col = el && typeof energyColor === "function" ? energyColor(el) : RESONANCE.col;   // (its wave in the card's element's colour)
    _cb.res = { id, C, by, side: _cb.foes.indexOf(by) >= 0 ? "foe" : "you", round: _cb.round, col }; _cbWave(by, col, false); _cbRefresh();   // (THE RESONANCE WAVE over the field: _cbWaveDraw)
    return C.name + " ON THE FIELD \u00b7 " + C.line + (old ? " \u00b7 " + old.C.name + " REPLACED" : "");
}
function _cbResCut(kind, id) {   // the field's discount on a card: 1 or 0
    const k = _cbResKey(); if (!k) return 0;
    if (k === "static_field") return kind === "move" && !(typeof equipCardAtkIs === "function" && equipCardAtkIs(id)) ? 1 : 0;   // (a card attack is no Secondary, 2026-12-21)
    if (kind !== "chance") return 0; const C = CARD_CHANCE[id]; if (!C || C.res) return 0;
    if (k === "frosted_ground") return RESONANCE.guards.indexOf(id) >= 0 ? 1 : 0;
    if (k === "warp_field") return typeof tacticType === "function" && /^(action|setup)$/.test(tacticType(id)) ? 1 : 0;
    if (k === "miasma") return (typeof tacticElement === "function" ? tacticElement(id) : C.el) === "toxic" ? 1 : 0;
    if (k === "riptide_current") return C.push || C.pull || C.knock || C.quake ? 1 : 0;
    return 0;
}
function _cbInBattle(u) { return !!u && (_cb.foes.indexOf(u) >= 0 || (!!_cb.squad && _cb.squad.indexOf(u) >= 0)); }
function cardBattleResHit(source, target) { if (_cbResKey() === "thin_air" && source && _cbInBattle(source) && _cbInBattle(target)) return 1.15;   // (THIN AIR, 2026-12-22: every attack +15%, both sides; a status tick has no source and is left)
    if (_cbResKey() === "quarry" && source && _cbInBattle(source) && _cbInBattle(target)) return 1 + Math.min(_cb.res.C.resMax, _cb.res.C.resEach * cardOwnPileN(source));   // (QUARRY: for each card in the striker's own side's discard pile)
    return _cbResKey() === "ember_forge" && source && source.element === "fire" && _cbRole(source) !== "brawler" && _cbInBattle(source) && _cbInBattle(target) ? _cb.res.C.resHit || RESONANCE.hit : 1; }   // (js/helpers.js applyDamage: EMBER FORGE)
function cardBattleResHeal(t) { return _cbResKey() === "greenhouse" && _cbInBattle(t) ? RESONANCE.heal : 1; }   // (js/combat.js healUnit: GREENHOUSE)
// THE NEXT SET'S CARDS OF THEIR OWN EFFECT, placed on f (docs/TACTIC-SET-2-DRAFT.md, AS BUILT): what the banner says, or "" (`live`: the enemies standing; `mates`: SWAP's and CONDUIT's allies)
const CARD_HIT_CAVE = Object.freeze({ type: "earthquake", player: true });   // (CAVE-IN's blow, as QUAKE's is made: all of it Earthquake, so no block stops any of it)
function _cbCaved(f, e, C) { return !!e && !e.dead && e.health > 0 && _CB_COND.slowed(f, e) && _cbHexDist(f, e) <= C.cave; }   // (whom CAVE-IN takes in)
function _cbTcSelf(f, C, live, mates, word) {
    const elCol = typeof energyColor === "function" && C.el ? energyColor(C.el) : "#ffe733";   // (the pros/cons set's words in its element's colour, 2026-12-22)
    const E = _cb.en, lab = el => typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), n = (k, one, many) => k + " " + (k === 1 ? one : many);
    if (C.kindle) {   // KINDLE (the owner's edit: "Matching element for an action point"): 1 energy of its own element, made; its action point spent, as a block's is
        _cbEnMake(f, f.element); if (_cb.acted.has(f)) _cbSecondUse(f); _cb.acted.add(f); _cb.kindled = true; word(f, "+1 " + lab(f.element)); const k = cardDraw(f, C.cards, C.name), hp = cardHealthTake(f, cardLoadHp(C, _cb));   // (its price since 2027-01-02, the owner: "10% of its health")
        return C.name + " · +1 " + lab(f.element) + " ENERGY · " + cardDrawSay(_cb, k, C.cards) + (hp ? " · " + hp : "");
    }
    if (C.field) { let k = 0; for (const e of live) if (_cbHexDist(f, e) <= C.field) { _cbTcStatus(e, C.status, C.turns, f); k++; } const b = C.fieldBurn ? cardFoeBurn(f, C.fieldBurn * k, C.name) : 0; return C.name + " · " + n(k, "ENEMY", "ENEMIES") + " GLITCHED" + (b ? " · " + n(b, "CARD", "CARDS") + " BURNED" : ""); }   // JOLT
    if (C.cap) { const k = cardDraw(f, C.cards, C.name); f._cbCap = (f._cbCap || 0) + C.cap; return C.name + " · " + cardDrawSay(_cb, k, C.cards) + " · ITS NEXT SECONDARY 1 LESS"; }   // CAPACITOR
    if (C.swap) {   // SWAP: with the nearest ally within 3 hexes (the agent's reading: the card is dropped on the one who plays it)
        const g = mates.slice().sort((p, q) => _cbHexDist(f, p) - _cbHexDist(f, q))[0], p = _cb.slots.get(f), q = _cb.slots.get(g);
        if (p && q) { _cb.slots.set(f, { x: q.x, y: q.y }); _cb.slots.set(g, { x: p.x, y: p.y }); _cbMoved(f); _cbMoved(g); }
        return C.name + " · IT TRADES PLACES WITH " + (typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "AN ALLY");
    }
    if (C.smoke) { const e = _cbNearest(f, live); if (e) cardBattlePush(f, f.x - e.x, f.y - e.y, C.smoke, null, true); _cbMoved(f); f._cbSmoke = true; word(f, "SMOKE"); return C.name + " · ONLY AN ENEMY BESIDE IT CAN TARGET IT"; }   // SMOKE STEP: 2 hexes away from the nearest enemy (the agent's reading); _cbSmokeOk
    if (C.wall) { let k = 0; for (const g of _cbSquad()) if (g && _cbAlive(g) && (g === f || _cbHexDist(f, g) <= 1)) { g._cbHalf = C.wall; g._cbHalfBy = f; k++; } return C.name + " · " + n(k, "OF YOURS", "OF YOURS") + " TAKE HALF DAMAGE"; }   // SHIELD WALL
    if (C.quake) {   // QUAKE: CRUSHING TIDE's blow (the same share of its power) to each enemy within 2 hexes, and a hex's push away from it
        const hit = typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null; let k = 0;
        for (const e of live.slice()) { if (_cbHexDist(f, e) > C.quake) continue; k++; if (typeof applyDamage === "function") applyDamage(e, Math.max(1, (f.power || 1) * C.tide), f, null, false, false, hit); if (!e.dead && e.health > 0) cardBattlePush(e, e.x - f.x, e.y - f.y, 1); }
        return C.name + " · " + n(k, "ENEMY", "ENEMIES");
    }
    if (C.dig) { const k = cardDig(f, C.dig, C.name); return C.name + " \u00b7 DUG " + k + " ENERGY" + (k < C.dig && !_cbHandRoom(_cb) ? " \u00b7 THE HAND IS FULL" : ""); }   // PAY DIRT
    if (C.truck) { const k = cardDumpOwn(f, C.dumpOwn, C.name), L = live.filter(e => _cbHexDist(f, e) <= C.truck); for (const e of L) cardBattlePush(e, e.x - f.x, e.y - f.y, C.push); return C.name + " \u00b7 " + n(k, "CARD", "CARDS") + " OF YOURS DUMPED \u00b7 " + n(L.length, "ENEMY", "ENEMIES") + " PUSHED"; }   // DUMP TRUCK
    if (C.slide) {   // LANDSLIDE: QUAKE's blow, as big as the pile (counted with what was paid for it and the card itself in it)
        const L = live.filter(e => _cbHexDist(f, e) <= C.slide), s = cardSlideShare(C, f), hit = typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null; for (const e of L) if (typeof applyDamage === "function") applyDamage(e, Math.max(1, (f.power || 1) * C.tide * s), f, null, false, false, hit);
        const b = cardFoeBurn(f, C.slideBurn * L.length, C.name); return C.name + " \u00b7 " + n(L.length, "ENEMY", "ENEMIES") + " \u00b7 " + Math.round(s * 100) + "% OF A BASIC HIT" + (b ? " \u00b7 " + n(b, "CARD", "CARDS") + " BURNED" : "");
    }
    // THE COMPANY PLAN's (2026-12-28): CAUTERIZE and COLD PACK; the three block cards' banners
    if (C.care) { const k = cardCare(f, C); return C.name + cardFedSay(C) + " \u00b7 HEALED " + Math.round(C.care * 100) + "%" + (k ? " \u00b7 " + n(k, "STATUS", "STATUSES") + " GONE" : ""); }
    if (C.firewall) return C.name + cardFedSay(C) + " \u00b7 THE FIRST HIT DOES NOTHING, ITS ATTACKER BURNS";
    if (C.sink) return C.name + " \u00b7 " + sinkSay(C);   // (js/companycards.js)
    if (C.hazmat) return C.name + " \u00b7 EACH ATTACKER IS POISONED, 1 CARD OF THEIR DECK DUMPED";
    if (C.breakwater) return C.name + " \u00b7 EACH HIT IT TAKES RECYCLES 1 CARD, UP TO " + C.breakwater;
    if (C.layered) return C.name + " \u00b7 EACH HIT IT TAKES FORGES A CARD OF YOUR DECK ONTO IT, UP TO " + C.layered;
    if (C.forge) return C.name + " \u00b7 " + forgeIn(f, _cb.forging || []);
    if (C.shrap || C.thin || C.swallow) return C.name + " \u00b7 " + forgeAct(C, f, live);   // (METAL's: js/forge.js)
    if (C.gabion) return C.name + " \u00b7 EACH HIT " + Math.round(Math.min(C.gabionMax, C.gabion * cardOwnPileN(f)) * 100) + "% LESS NOW";   // GABION
    if (C.cave) { const L = live.filter(e => _cbCaved(f, e, C)); for (const e of L) if (typeof applyDamage === "function") applyDamage(e, Math.max(1, (f.power || 1) * C.tide), f, null, false, false, CARD_HIT_CAVE); const b = cardFoeBurn(f, C.caveBurn * L.length, C.name); return C.name + " \u00b7 " + n(L.length, "ENEMY", "ENEMIES") + (b ? " \u00b7 " + n(b, "CARD", "CARDS") + " BURNED" : ""); }
    if (C.snack) { if (typeof healUnit === "function") healUnit(f, f.maxHealth * C.snack, f); return C.name + " \u00b7 HEALED " + Math.round(C.snack * 100) + "%"; }   // SNACK (DOUBLE EIGHT's): itself, a tenth
    if (C.spare) { const el = typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : "none"; let k = 0; for (let i = 0; i < C.spare; i++) if (_cbEnMake(f, el)) k++; cardSpareOn(f, k); return C.name + " \u00b7 +" + k + " NEUTRAL ENERGY"; }   // SPARE CHANGE
    if (C.load) return C.name + " \u00b7 " + (C.snooze ? cardSnoozeSay(C) : cardLoadPlay(f, C));   // ENERGY AT A PRICE (js/loadedenergy.js)
    if (C.rain) { const k = typeof cardDraw === "function" ? cardDraw(f, C.rain, C.name) : 0; return C.name + " \u00b7 " + (typeof cardDrawSay === "function" ? cardDrawSay(_cb, k, C.rain) : k + " DRAWN"); }   // RAIN CHECK
    if (C.mend) { const g = _cbAllyPick(f, C.near, _cbHurt); if (g && typeof healUnit === "function") healUnit(g, g.maxHealth * C.mend, f); return C.name + " · " + (g && typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "IT") + " HEALED"; }   // MEND: the most hurt within 3 hexes, itself among them
    if (C.cleanse) { const g = _cbAllyPick(f, C.near, _cbStatusCount), k = g ? _cbTcWash(g) : 0; return C.name + " · " + (k ? n(k, "STATUS", "STATUSES") + " TAKEN OFF" : "NOTHING TO TAKE OFF"); }   // CLEANSE: the one with the most harmful statuses within 3 hexes
    if (C.restore) { let k = 0; for (const g of _cbSquad()) { if (!g || !_cbAlive(g)) continue; if (typeof healUnit === "function") healUnit(g, g.maxHealth * C.restore, f); if (_cbEnMake(g, g.element)) k++; } return C.name + " · YOUR SQUAD HEALED · " + n(k, "ENERGY", "ENERGY") + " GAINED"; }   // RESTORE: an elementless follower gains none
    if (C.spring) { const s = cardSpringShare(C, _cb), k = cardHomeN(_cb, C.way === "refill"); for (const g of _cbSquad()) if (g && _cbAlive(g) && typeof healUnit === "function") healUnit(g, g.maxHealth * s, f); return C.name + " \u00b7 " + n(k, "CARD", "CARDS") + " WENT BACK \u00b7 YOUR SQUAD HEALED " + Math.round(s * 100) + "%"; }   // PERENNIAL
    if (C.pick) return C.name + " \u00b7 YOU PICK WHAT GOES BACK INTO YOUR DECK";   // SECOND SPRING (js/cardburn.js cardPickOffer)
    if (C.firm) { const g = _cbAllyPick(f, 0, _cbHurt); if (g) { g._cbFirm = true; g._cbFirmBy = f; word(g, "STAND FIRM"); } return C.name + " · " + (g && typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "IT") + " CANNOT FALL BELOW 1"; }   // STAND FIRM: the most hurt of the squad
    if (C.intercept) { word(f, "INTERCEPT"); return C.name + " · IT STEPS IN FOR AN ALLY WITHIN " + C.intercept + " HEXES"; }
    if (C.brace) return C.name + " · BLOCKING TILL THE END OF NEXT ROUND";
    if (C.bastion) return C.name + " · THE FIRST TWO BLOWS DO NOTHING";
    if (C.roll) { word(f, C.name, "#ff8844"); return C.name + " · EACH ENEMY IT KNOCKS OUT: ITS ATTACKS +" + Math.round(C.roll * 100) + "%"; }
    if (C.dms) { word(f, "SWITCH ARMED", "#dd88ff"); return C.name + " · " + C.instinct + " INSTINCT PAID · THE ENEMY THAT KNOCKS IT OUT FALLS TOO"; }
    // THE PROS/CONS SET (2026-12-22): the order markers and FIELD RIG (adjacency at play only, the owner; the Technician can still attack)
    if (C.temper) { const r = typeof diceTemperApply === "function" ? diceTemperApply(f, +C.temper) : null; word(f, "TEMPER", "#ffb04a");
        return C.name + " \u00b7 " + (!r ? "NO DICE CORE IN THIS BATTLE" : r.gained ? "NO FACE SHOWING: GAINS POWER THIS ROUND"
            : diceFaceLabel(r.face) + " TEMPERED" + (r.stacks > 1 ? " x" + r.stacks : "") + (r.mult ? " \u00b7 x" + r.mult.toFixed(2).replace(/0$/, "") : "")); }
    if (C.hairTrigger) { word(f, "HAIR TRIGGER", "#ff8844"); return C.name + " \u00b7 IT ACTS FIRST" + (C.clean ? " \u00b7 ITS ATTACK LOSES NOTHING" : " \u00b7 ITS ATTACK \u221225% DAMAGE, ACCURACY \u221210"); }
    if (C.lateBloom) { word(f, "LATE BLOOM", elCol); return C.name + " \u00b7 IT ACTS LAST \u00b7 ITS ATTACK +50% DAMAGE"; }
    if (C.sightline) { word(f, "SIGHTLINE", elCol); return C.name + " \u00b7 ITS BASIC +1 HEX AND CANNOT MISS \u00b7 ITS NEXT MOVE 0"; }
    if (C.openStance) { word(f, "OPEN STANCE", "#44ffcc"); return C.name + " \u00b7 ITS BLOCK HALVES NOTHING \u00b7 EACH HIT THAT LANDS PAYS"; }
    if (C.catchwire) { word(f, "CATCHWIRE", elCol); return C.name + " \u00b7 ITS BLOCK HALVES NOTHING \u00b7 THE WIRE IS SET BESIDE IT"; }
    if (C.fieldRig) { const g = _cbSquad().filter(x => x && x !== f && _cbAlive(x) && _cbHexDist(f, x) <= 1).sort((p, q) => _cbHexDist(f, p) - _cbHexDist(f, q))[0];
        if (g) { g._cbRigDiscR = _cb.round; f._cbRigAlly = g; const k = _cbOrderRefund(g, "move", 1); word(g, "FIELD RIG \u22121", elCol);
            return C.name + " \u00b7 " + (typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "AN ALLY") + "'S NEXT SECONDARY THIS ROUND 1 LESS" + (k ? " (" + k + " ENERGY BACK)" : "") + " \u00b7 ITS OWN NEXT SECONDARY 1 MORE"; }
        return C.name; }
    return "";
}
// TAKING A TACTIC CARD BACK (the owner, 2026-12-05: "make it to where you can refund your tactic cards if you decide you don't want to use them. So whenever you use them on a follower, you then
// see it in the followers little action menu, and you can [...] refund it there, and the energy spent on it this turn will be returned to the hand"). In your round, till END TURN, a card placed
// on a follower whose effect still WAITS ON IT (an attack card's twist, a guard, FOCUS, COVER, VIRULENCE, QUICK STEP, ADRENALINE, DOUBLE TIME) is among that follower's cards, PLACED · TAP TO REFUND
// (its chip opens its cards even when it has its order). A tap takes it back: the card to the hand; every energy card paid for it to the hand (from the follower or from the hand); the follower's
// marks as they were without it (its marks from before its first card this round, with the cards still on it put back on); the basic order given with an attack card taken back too; a guard's
// action point its own again; the Instinct it earned. QUICK STEP, ADRENALINE or DOUBLE TIME whose second action point has its order: that order first. A card that did
// its work at once (on an enemy or every enemy, RALLY, WASH AWAY, NOXIOUS CLOUD, a guard whose SHIELD BASH pushed) is used: not among them. THE AGENT'S, PROVISIONAL: which cards can be
// taken back, the basic order going with its attack card, the hand taking every energy card (a follower's own element's too), the words.
const _CB_TC_MARKS = ["_cbSnooze", "_cbSureNext", "_cbMods", "_cbMod", "_cbModHold", "_cbBlock", "_blockUntil", "_cbPerfect", "_cbCounter", "_cbBrand", "_cbFocus", "_cbCover", "_cbVirulent", "_cbIntercept", "_cbBraceUntil", "_cbBast", "_cbBastN", "_cbPushback", "_cbGabion", "_cbFirewall", "_cbHazmat", "_cbBreakwater", "_cbLayered", "_cbSink", "_cbRoll", "_cbDms", "_cbOpenStance", "_cbCatchwire", "_cbHairR", "_cbHairOk", "_cbLateR", "_cbSightR", "_cbRootedR", "_cbRigDebt", "_cbSoften", "_cbSteady"];   // (the pros/cons set, 2026-12-22: taken back, their markers go with them)
_cb.tcPlaced = []; _cb.tcBase = new Map();
function _cbTcPlacedClear() { cardPickFlush(); cardRefillFlush(_cb); cardHereBack(_cb); _cb.tcPlaced = []; _cb.tcBase = new Map(); _cb.sides = null; _cb.undo = []; _cbEnNwClear(); }   // (and THIS ROUND'S ENERGY: no longer given back by RESET)
function _cbTcKeeps(C) { return !!C && (!!C.attack || (!!C.self && !C.rally && !C.wash && !C.refresh && !C.cloud && !C.now)); }   // (THE NEXT SET: `now`, a card that did its work as it was placed)   // (its effect waits on the follower)
function _cbTcMarksOf(f) { const o = {}; for (const k of _CB_TC_MARKS) o[k] = Array.isArray(f[k]) ? f[k].slice() : f[k]; return o; }
function _cbTcMarks(f, C, on) {   // a tactic card's marks on its follower (placed, or put back on as another is taken back)
    if (C.attack) { if (CARD_BATTLE.typed) (f._cbMods = f._cbMods ? f._cbMods.slice() : []).push({ C, on: on || "basic" }); else { f._cbMod = C; f._cbModHold = true; } }   // (CARD TYPES: on the attack it was dropped on; they stack)
    if (C.guard) { const st = !!f._cbBlock; f._cbBlock = true; f._blockUntil = 0; f._cbPerfect = (st && !!f._cbPerfect) || !!C.perfect; f._cbSoften = Math.min(st && f._cbSoften > 0 ? f._cbSoften : 1, C.soften > 0 ? C.soften : 1);   /* (HUNKER: its first hit softened; the lowest of them, 1: none) */ f._cbCounter = (st && !!f._cbCounter) || !!C.counter; f._cbBrand = (st && !!f._cbBrand) || !!C.brand;   // (§9.33: block cards on one block stack, as MODIFY cards do)
        f._cbOpenStance = (st && !!f._cbOpenStance) || !!C.openStance; f._cbCatchwire = (st && !!f._cbCatchwire) || !!C.catchwire; f._cbBast = (st && !!f._cbBast) || !!C.bastion; f._cbBastN = Math.max(st ? f._cbBastN || 0 : 0, C.bastion || 0); f._cbPushback = Math.max(st ? f._cbPushback || 0 : 0, C.pushback || 0); f._cbGabion = C.gabion ? [C.gabion, C.gabionMax] : st ? f._cbGabion || null : null; for (const [k, v] of [["_cbFirewall", C.firewall], ["_cbHazmat", C.hazmat], ["_cbBreakwater", C.breakwater], ["_cbLayered", C.layered]]) f[k] = Math.max(st ? f[k] || 0 : 0, v || 0); if (typeof sinkMarks === "function") sinkMarks(f, C, st); f._cbBraceUntil = Math.max(st ? f._cbBraceUntil || 0 : 0, C.brace ? _cb.round + 1 : 0); }   // (BASTION: its two blows; BRACE: the block kept through the next round, _cbBlockClear)
    if (C.intercept) f._cbIntercept = C.intercept;
    if (C.focus) f._cbFocus = C.focus;
    if (C.snooze) f._cbSnooze = _cb.round;   // (SNOOZE BUTTON: awake and loaded next round, cardSnoozeWake)
    if (C.steady) f._cbSteady = true;   // (STEADY: its next attack cannot miss, _cbRolls)
    if (C.sure) f._cbSureNext = { k: C.sure, r: _cb.round };   // (SURE THING: ×3 on the attack after this turn's, _cbSureArm)
    if (C.cover) f._cbCover = true;
    if (C.virulent) { f._cbVirulent = Math.max(f._cbVirulent || 0, C.virulent); f._cbVirAt = _cb.round; }
    if (C.roll) f._cbRoll = Math.max(f._cbRoll || 0, C.roll);   // (ON A ROLL: for the rest of the battle; its knockouts counted from now, cardBattleFelled)
    if (C.dms) f._cbDms = _cb.round;   // (DEAD MAN'S SWITCH: armed, _cbDmsArmed)
    // THE PROS/CONS SET (2026-12-22): the guard twists and the order markers
    if (C.openStance) f._cbOpenStance = true;
    if (C.catchwire) f._cbCatchwire = true;
    if (C.hairTrigger) { f._cbHairR = _cb.round; f._cbHairOk = C.clean ? _cb.round : 0; }   // (OVERLOADED: it loses nothing)
    if (C.lateBloom) f._cbLateR = _cb.round;
    if (C.sightline) { f._cbSightR = _cb.round; f._cbRootedR = _cb.round + 1; }
    if (C.planted) f._cbRootedR = _cb.round + 1;
    if (C.fieldRig) f._cbRigDebt = (f._cbRigDebt || 0) + 1;   // (its own next Secondary 1 more, whenever that is; the ally's discount is _cbTcSelf's)
}
function _cbShieldBashes(f) { const sb = _cbTactic(f, "shield_bash"); return !!sb && typeof followerNextTo === "function" && _cb.foes.some(e => _cbFoeOk(e) && followerNextTo(f, e, Math.hypot(e.x - f.x, e.y - f.y))); }   // (_cbShieldBash would push one)
function cardBattleTcPlaced(f) { const T = _cb.turn; return T && T.who === "you" && !_cb.playing && f ? _cb.tcPlaced.filter(r => r.f === f && !r.used).map(r => r.id) : []; }   // the cards on it that can be taken back now
function _cbHasBack(f) { return !!f && ((planOn() && _cb.orders.some(o => o.f === f)) || cardBattleTcPlaced(f).length > 0); }   // (something of it to take back: its chip opens its cards though it has its order)
function cardBattleResetCan(f) { return _cbHasBack(f) || (typeof habitFetchedNow === "function" && !!habitFetchedNow(f)) || (!!f && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing && cardBattleEnergyFresh(f).length > 0); }   // (RESET has something to give back: that, or energy attached this round)
function cardBattleTcRefund(f, id) {   // a tactic card placed on f taken back (a tap on it among f's cards): true when it was
    const T = _cb.turn; if (!cardBattleDeckOn() || !T || T.who !== "you" || _cb.playing || !f) return false;
    const L = _cb.tcPlaced; let i = -1; for (let k = L.length - 1; k >= 0; k--) if (L[k].f === f && L[k].id === id && !L[k].used) { i = k; break; } if (i < 0) return false;
    const r = L[i], C = r.C, lab = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "IT";
    if ((C.twice || C.ap) && !(f._cbExtra > 0)) { _cb.say = { text: lab + " \u00b7 TAKE BACK ITS SECOND ORDER FIRST", until: _cbF() + 120 }; _cbRefresh(); return false; }
    const owes = cardPackOwes(r.rnd); if (owes && owes.off && !(_cbPool().length + ((r.paid && r.paid.hand) || []).length)) { _cb.say = { text: lab + " \u00b7 " + CARD_CHANCE[owes.id].name + " WAS 1 LESS WITH IT: NO ENERGY TO PAY IT BACK", until: _cbF() + 120 }; _cbRefresh(); return false; }   // (MULTIPACK)
    if (C.shortFuse && !_cbOrderRecharge(f, "move", 1)) { _cb.say = { text: lab + " \u00b7 ITS SECONDARY WAS PAID FOR WITH SHORT FUSE: NO ENERGY TO PAY IT BACK", until: _cbF() + 120 }; _cbRefresh(); return false; }
    if (C.earlyBloom && !_cbOrderRecharge(f, "ult", 2)) { _cb.say = { text: lab + " \u00b7 ITS ULTIMATE WAS PAID FOR WITH EARLY BLOOM: NO ENERGY TO PAY IT BACK", until: _cbF() + 120 }; _cbRefresh(); return false; }
    if (r.traded && !cardTradeLive(r.traded)) { _cb.say = { text: lab + " \u00b7 " + _cbDullName(r.traded.got.kind, r.traded.got.id) + ", WHICH IT TRADED FOR, IS IN USE: TAKE THAT BACK FIRST", until: _cbF() + 120 }; _cbRefresh(); return false; }   // (LOST AND FOUND)
    if (r.fed && r.fed.pile && (r.fed.kind === "energy" ? _cb.en.used : _cb.tc.used).indexOf(r.fed.id) < 0) { _cb.say = { text: lab + " \u00b7 " + _cbDullName(r.fed.kind, r.fed.id) + ", WHICH IT DISCARDED, IS IN USE: TAKE THAT BACK FIRST", until: _cbF() + 120 }; _cbRefresh(); return false; }   // (HURL)
    if (C.fieldRig && f._cbRigAlly) { const w = _cb.orders.find(x => x.f === f._cbRigAlly && x.paid && x.paid.rigDisc); if (w) _cbBackGive(w); }   // (the ally's Secondary paid with its discount: back too)
    if (C.fieldRig && f._cbRigAlly) { if (f._cbRigAlly._cbRigDiscR === _cb.round) f._cbRigAlly._cbRigDiscR = 0; f._cbRigAlly = null; }
    { const G = _cb.log || [], pre = _cbLogName(f) + " \u00b7 " + C.name; for (let k = G.length - 1; k >= 0 && G[k].round === _cb.round; k--) if (G[k].kind === "tactic" && (G[k].text === pre || String(G[k].text).indexOf(pre + " ") === 0)) { G.splice(k, 1); break; } }   // (its line in the log goes with it: the play-out read it out as if it had been played, 2027-01-02)
    L.splice(i, 1); if (r.side) cardSideOff(f);   // (SIDE EFFECTS: its poison taken back with it)
    if (r.ord) { const j = _cb.orders.indexOf(r.ord); if (j >= 0) { _cb.orders.splice(j, 1); _cbEnRefund(f, r.ord.paid); if (r.ord.tc) _cbTcBack(r.ord.tc); if (_cbHasOrder(f)) _cbSecondBack(f); else _cb.acted.delete(f); } }   // (its basic order, as cardBattleUnorder takes one back)
    if (C.guard || _cbActionCard(C)) { const more = !!C.guard && L.some(e => e.f === f && e.C.guard);   // (§9.33: another block card still on its block: its turn stays its block)
        if (!more) { if (r.blockT ? _cbHasOrder(f) : (r.acted || _cbHasOrder(f))) _cbSecondBack(f); else _cb.acted.delete(f); }
        const q = L.filter(e => e.f === f && (e.C.guard || _cbActionCard(e.C))).pop(); f._cbActWord = q ? q.C.name : null; }   // (its turn its own again; CARD TYPES: an ACTION card's too)
    if (C.twice || C.ap) { f._cbExtra--; f._cbTwo = 0; }
    if (C.half > 0) f._cbJabR = 0;   // (JAB taken back: its attacks whole again)
    if (C.free2 && f._cbFree2 > 0) f._cbFree2--;
    const base = _cb.tcBase.get(f); if (base) { Object.assign(f, base); for (const q of L) if (q.f === f) _cbTcMarks(f, q.C, q.on); }   // (its marks: as before its first card, the cards still on it put back on)
    _cb.guarded = _cbSquad().some(g => g && g._cbBlock);
    const toH = r.paid ? (r.paid.hand ? r.paid.hand.length : 0) + (_cb.undoing ? 0 : (r.paid.onNew || []).filter(Boolean).length) : 0; if (_cb.en && r.paid) _cbEnRefund(f, r.paid, !_cb.undoing);   /* (UNDO: a step at a time, so energy attached this round goes back onto it, where it was) */   // (the energy paid for it back: the hand's and what was attached this round to the hand, "the energy spent on it this turn will be returned to the hand" (the owner, 2026-12-05); what it held from earlier rounds onto it in its place, "only return energy that was placed this turn" (2026-12-19). Before 2026-12-19 all of it to the hand)
    if (r.inst > 0 && _cb.inst) _cb.inst.level = Math.min(INSTINCT.top, _cb.inst.level + r.inst);   // (DEAD MAN'S SWITCH: its Instinct back)
    if (C.ice) cardIceRefund(r); if (C.trade) cardTradeRefund(r); if (C.pick) cardPickRefund(r); _cbTcBack(id, r.way, r.rnd); const packed = cardPackSettle(owes); if (r.wrecked) cardWreckBack(_cb, r.wrecked); if (r.haze) cardHazeBack(r); if (r.fed) cardFedBack(r.fed);   /* (WRECKING BALL's six, back in the pile; FEED THE FIRE, HURL: the card it took too) */ instinctUnaction(f, "chance", id); if (typeof teamworkSync === "function") teamworkSync();
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "REFUNDED", color: "#ffe733", size: 13, life: 50, vy: -0.04 });
    _cb.say = { text: lab + " \u00b7 " + C.name + " TAKEN BACK" + (toH ? " \u00b7 " + toH + " ENERGY TO YOUR " + _cbEnWhere() : "") + (r.paid && r.paid.length > toH ? " \u00b7 " + (r.paid.length - toH) + " BACK ON IT" : "") + packed, until: _cbF() + 120 }; _cbRefresh(); return true;
}
function _cbHandDiscard() {   // your round over (the hand was discarded once, the owner, §6.4.69; since 2026-12-19 the cards stay, a dulled card waiting for your next turn, _cbDullFlush)
    if (!cardBattleDeckOn()) return;
    /* (ENERGY FROM INSTINCT, 2026-12-20: the bank keeps its energy between turns, "It keeps unused energy"; nothing goes to a follower on its own. It was: every energy card left in the hand to the one with the least, the owner, 2026-12-05) */
    for (const f of _cbSquad()) if (f) { if (f._cbModHold) { f._cbMod = null; f._cbModHold = false; } f._cbMods = null; }   // (NOT SAVED: an attack card placed on a follower and not struck with is gone with the round: the owner, 2026-12-05, "it won't save it for the next round")
}
// OPEN STANCE (2026-12-22): a hit that lands on its open block pays every time (the owner): 2 energy of its element and 1 Instinct tick.
// Called by js/helpers.js applyDamage once the damage is on it (a fully stopped blow, a team shield's stop, never reaches here).
function cardBattleOpenStance(t, src) {
    if (!t || !t._cbOpenStance || !t._cbBlock || _cb.phase !== "on" || !src || src === t) return false;
    const s = _cbFrom(src); if (!s || _cbMine(s) === _cbMine(t) && _cb.foes.indexOf(s) < 0 && _cb.squad && _cb.squad.indexOf(s) >= 0) return false;
    let k = 0; for (let i = 0; i < 2; i++) if (_cbEnMake(t, t.element)) k++;
    if (typeof instinctTick === "function") instinctTick(1, t);
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: "OPEN STANCE +" + k + " ENERGY", color: "#44ffcc", size: 12, life: 50, vy: -0.04 });
    _cbLogAdd(_cbLogName(t) + " \u00b7 OPEN STANCE \u00b7 +" + k + " ENERGY, +1 INSTINCT TICK", "you"); _cbRefresh(); return true;
}
function cardBattleGuard(target, source, amount) {   // a blow on a fighter holding a guard card: what is left of it
    if (!target || !target._cbBlock || !(amount > 0) || !source) return amount;   // (no source: a burn, a wound or a poison doing its damage, js/combat.js statusTimersStep: no blow, so no guard card is used up by it or stops it. Found 2026-12-29 with COLD SWEAT: until then the first tick of a poison used up a PERFECT BLOCK before anyone struck)
    const foe = source && source !== target && !source.dead && (_cb.foes.indexOf(target) >= 0 ? _cbSquad().indexOf(source) >= 0 : _cb.foes.indexOf(source) >= 0);   // (struck by the other side: yours guarding, or a robot's form, whose guard cards do as yours, 2026-12-27)
    if (target._cbPushback > 0 && foe) { const n = target._cbPushback; target._cbPushback = 0; cardBattlePush(source, source.x - target.x, source.y - target.y, n); if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "PUSHBACK", color: CARD_BATTLE_BLOCK.col, size: 13, life: 50, vy: -0.04 }); }   // (PUSHBACK: the first to hit its block, 2 hexes away; the hit itself halved as any on a block)
    if (target._cbBrand && target._cbPerfect && foe) { target._cbBrand = false; if (typeof primaryStatusOnHit === "function") { try { primaryStatusOnHit(target, source, () => 0); } catch (e) {} } }   // (ELEMENTAL BLOCK: its own status on the one who struck it, certain)
    if (foe) cardGuardStruck(target, source);   // (FIREWALL, HAZMAT, BREAKWATER: js/cardburn.js)
    if (target._cbBast && foe) { _cbTcStatus(source, "shred", 1, target); let B = target._cbBastBy; const k = _cwRoundKey(); if (!B || B.k !== k) B = target._cbBastBy = { k, by: new Set() }; if (!B.by.has(source)) { B.by.add(source); cardFoeBurn(target, 1, "BASTION"); } }   // (BASTION: each enemy that strikes it SHREDDED, and the top card of their deck BURNED, once for each attacker)
    if (target._cbBastN > 0) { target._cbBastN--; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "BASTION", color: CARD_BATTLE_BLOCK.col, size: 13, life: 50, vy: -0.04 }); return 0; }   // (its first two blows: nothing)
    if (target._cbPerfect) { target._cbPerfect = false; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "PERFECT BLOCK", color: CARD_BATTLE_BLOCK.col, size: 13, life: 50, vy: -0.04 }); return 0; }
    if (target._cbSoften > 0 && target._cbSoften < 1) { amount *= target._cbSoften; target._cbSoften = 0; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "HUNKER", color: CARD_BATTLE_BLOCK.col, size: 13, life: 50, vy: -0.04 }); }   // (HUNKER: the first hit 25% less, then the block's own half)
    if (target._cbGabion) { const g = cardGabionCut(target); if (g > 0) { amount *= 1 - g; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "GABION \u2212" + Math.round(g * 100) + "%", color: CARD_BATTLE_BLOCK.col, size: 13, life: 50, vy: -0.04 }); } }   // (GABION: every hit on it, by its side's discard pile, then the block's own half)
    if (target._cbCounter && foe) { target._cbCounter = false;
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: target.x, y: target.y, text: "COUNTER", color: "#ffe733", size: 13, life: 50, vy: -0.04 });
        if (typeof applyDamage === "function") applyDamage(source, Math.max(1, target.power || 1), target, null, false, false, typeof DMG_HIT_MAIN !== "undefined" ? DMG_HIT_MAIN : null); }
    return amount;
}
CARD_BATTLE.deal = { hand: 3, basic: 3, move: 2, moveEach: 1, block: 2, chance: 2, ultPow: 2, rnd: null };   // copies in a deck: its basic attack; its one second attack (each of two); BLOCK. ultPow: the Ultimate's chance is (meter)^ultPow. rnd: a test's own dice
_cb.decks = new Map();   // follower -> { deck: [{ kind, id }], discard: [], hand: [] }
function cardBattleDealt() { return !!CARD_BATTLE.dealt && _cb.phase !== "off" && _cb.phase !== "end"; }
function _cbRnd() { return typeof CARD_BATTLE.deal.rnd === "function" ? CARD_BATTLE.deal.rnd() : Math.random(); }
function _cbShuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(_cbRnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function _cbDeckOf(f) {
    let D = _cb.decks.get(f); if (D) return D;
    const all = _cbAllCards(f), C = CARD_BATTLE.deal, deck = [], moves = all.filter(c => c.kind === "move");
    for (let i = 0; i < C.basic; i++) deck.push({ kind: "basic", id: null });
    for (const m of moves) for (let i = 0; i < (moves.length > 1 ? C.moveEach : C.move); i++) deck.push({ kind: "move", id: m.id });
    if (all.some(c => c.kind === "block")) for (let i = 0; i < C.block; i++) deck.push({ kind: "block", id: null });
    { const ld = _cbTactic(f, "lucky_draw"), n = C.chance + (ld ? ld.extra : 0); for (const id of _cbShuffle(_cbChanceIds(f)).slice(0, n)) deck.push({ kind: "chance", id }); }   // (`chance` of its class's chance cards, picked now; LUCKY DRAW, a tactic card: one more)
    D = { deck: _cbShuffle(deck), discard: [], hand: [] }; _cb.decks.set(f, D); return D;
}
function cardBattleUltChance(f) { const u = typeof followerUltimate === "function" ? followerUltimate(f) : null; if (!u) return 0; const k = Math.max(0, Math.min(1, (f.ultimateCharge || 0) / 100)); return Math.pow(k, CARD_BATTLE.deal.ultPow); }
function _cbDeal(f) {
    if (!f || (typeof player !== "undefined" && f === player)) return null;
    const fresh = !_cb.decks.get(f), D = _cbDeckOf(f), sl = _cbTactic(f, "sleight"), N = Math.max(1, CARD_BATTLE.deal.hand + (sl ? sl.extra : 0) + (instinctOn() ? _cb.inst.hand : 0) - (f._cbShort || 0)); f._cbShort = 0;   // (SLEIGHT, a tactic card: a bigger hand; OVERCHARGE: a card short, once)
    const kept = D.hand.filter(c => c.kept);   // (a chance attack whose turn was only its walk: kept for this hand)
    for (const c of D.hand) if (c.kind !== "ult" && !c.extra && !c.kept) D.discard.push(c); D.hand = []; for (const c of kept) { c.kept = false; D.hand.push(c); }
    if (fresh && _cbTactic(f, "stacked_deck")) { const i = D.deck.findIndex(c => c.kind === "chance"); if (i >= 0) D.hand.push(D.deck.splice(i, 1)[0]); }   // (STACKED DECK: its first hand holds a chance card)
    const pu = cardBattleUltChance(f); if (pu > 0 && _cbRnd() < pu) D.hand.push({ kind: "ult", id: null });   // (its Ultimate, by its meter)
    for (let guard = 0; D.hand.length < N && guard < 60; guard++) {
        if (!D.deck.length) { if (!D.discard.length) break; D.deck = _cbShuffle(D.discard); D.discard = []; }
        const c = D.deck.pop(); if (c.kind === "move" && _cbCdLeft(f, c.id) > 0) { D.discard.push(c); continue; }   // (still recharging: not dealt, another in its place)
        if (c.kind !== "basic" && guard < 30 && D.hand.some(h => h.kind === c.kind && h.id === c.id)) { D.discard.push(c); continue; }   // (no two of the same special in one hand: the agent's, provisional)
        D.hand.push(c);
    }
    while (D.hand.length < N) D.hand.push({ kind: "basic", id: null });   // (nothing else it can be dealt: its basic attack)
    // (tactic cards that add a card to the hand, over its size; an added card is not the deck's and is gone after its hand)
    { const sw = _cbTactic(f, "second_wind"); if (sw && !f._cbSecond && f.maxHealth > 0 && f.health < f.maxHealth * sw.under) { f._cbSecond = true; D.hand.push({ kind: "chance", id: "perfect_block", extra: true }); } }
    if (f._cbFinisher) { f._cbFinisher = false; const ids = _cbChanceIds(f).filter(id => !D.hand.some(h => h.kind === "chance" && h.id === id)); if (ids.length && _cbTactic(f, "finisher")) D.hand.push({ kind: "chance", id: ids[Math.floor(_cbRnd() * ids.length) % ids.length], extra: true }); }
    return D.hand;
}
function cardBattleHand(f) { const D = _cb.decks.get(f); return D ? D.hand.slice() : []; }
function cardBattleDeckInfo(f) { const D = _cb.decks.get(f); return D ? { deck: D.deck.length, discard: D.discard.length, hand: D.hand.length } : null; }
function cardBattleCards(f) {
    const all = _cbAllCards(f); if (cardBattleDeckOn() && !(typeof player !== "undefined" && f === player)) return _cbDeckCards(f, all);   // (THE DECK: its own attacks and MOVE, and the squad's hand of tactic cards)
    if (!cardBattleDealt() || (typeof player !== "undefined" && f === player) || !_cb.decks.has(f)) return all;
    const out = [], used = new Set(), acted = !!(_cb.turn && _cb.acted && _cb.acted.has(f)), own = cardBattleEnergyOn();
    if (own) for (const c of all) if (c.kind === "basic" || c.kind === "move" || c.kind === "ult") out.push(Object.assign({}, c));   // (ENERGY IN THE HAND: its own attacks always, never dealt, §2.2 rule 5)
    for (const h of _cb.decks.get(f).hand) { if (h.kind === "chance") { const cc = _cbChanceCard(f, h.id, acted); if (cc) out.push(cc); continue; }
        if (own && (h.kind === "basic" || h.kind === "move" || h.kind === "ult")) continue;
        const i = all.findIndex((c, k) => c.kind === h.kind && (h.kind !== "move" || c.id === h.id)); if (i < 0) continue; const c = Object.assign({}, all[i]);
        if (h.kind === "ult" && !acted) { c.ready = true; c.dealt = true; }   // (dealt: playable whatever its meter)
        out.push(c); }
    const mv = all.find(c => c.kind === "walk"); if (mv) out.push(mv);   // (MOVE: always there)
    return out;
}
function _cbAllCards(f) {
    if (typeof player !== "undefined" && f === player) return _cbYouCards();   // (the Gunslinger's own: SHOOT and HOLD FIRE, §2.66)
    const out = [], d = typeof evolvedDef === "function" ? evolvedDef(f) : null, col = _cbCol(f);
    { const named = d && (d.shot || d.hit) ? (d.shot || d.hit) : null, rows = named && typeof SHOT_INFO !== "undefined" ? _cbInfoRows(SHOT_INFO, named) : null;
      out.push({ kind: "basic", tag: "BASIC ATTACK", name: named || "BASIC ATTACK", fx: _cbRow(rows, "EFFECT") || "Its everyday hit.", ready: true, turns: 0, col }); }
    const md = typeof followerMoveDef === "function" ? followerMoveDef(f) : null, ids = (md && typeof evoMoveIds === "function" ? evoMoveIds(md).filter(id => typeof evoMoveAllowed !== "function" || evoMoveAllowed(f, md, id)) : []).map(id => typeof techSecondId === "function" ? techSecondId(f, id) : id);   // (THE TECHNICIANS' SECONDARIES: a Technician's new one in place of today's, js/techsecond.js)
    const f0 = _cbF(), cools = typeof altCools === "function" && altCools(f);
    for (const id of ids) {
        const m = _cbMv(id); if (!m) continue;
        const rows = typeof MOVE_INFO !== "undefined" ? _cbInfoRows(MOVE_INFO, m.name) : null, rech = _cbTurns(m.manual && typeof CAP_MAX !== "undefined" && !(CARD_BATTLE.spread && cardBattleSpreadOn(f, m.id)) ? m.windup * CAP_MAX : m.windup);   // (CAPACITOR DISCHARGE: a full release in a battle, js/cardshapes.js; its wait, a full charge's time; a spread Secondary's, its own wind-up: "Remove charge rule")
        if (_cb.turn) { const t = _cbCdLeft(f, id); out.push({ kind: "move", id, tag: "ATTACK", name: m.name, fx: _cbRow(rows, "EFFECT"), ready: t <= 0, turns: t, recharge: rech, col }); continue; }   // (the turns: its RECHARGE counted in turns)
        const left = cools ? Math.max(0, ((f._altReadyAt || 0) - f0) / 60) : 0;
        out.push({ kind: "move", id, tag: "ATTACK", name: m.name, fx: _cbRow(rows, "EFFECT"), ready: left <= 0, turns: left > 0 ? _cbTurns(left) : 0, recharge: rech, col });
    }
    { const sc = typeof equipSpecial === "function" && typeof EQUIP_CARD_ATK !== "undefined" && EQUIP_CARD_ATK.on && _cb.phase === "on" ? equipSpecial(f) : null;   // A CARD ATTACK: a third attack card, its own turn's choice (the card audit of 2026-12-21: "A third attack option"; js/cards.js equipCardAtkFire)
      if (sc) out.push({ kind: "move", id: sc.id, tag: "CARD ATTACK", name: sc.name, fx: typeof equipCardAtkSays === "function" ? equipCardAtkSays(sc.attack) : sc.text, ready: true, turns: 0, recharge: 0, col, cardAtk: true }); }
    const u = typeof followerUltimate === "function" ? followerUltimate(f) : null;
    if (u) { const pct = Math.max(0, Math.min(100, Math.round(f.ultimateCharge || 0)));
        let fx = ""; try { const I = typeof unitInfo === "function" ? unitInfo(f) : null, a = I && (I.attacks || []).find(x => x && typeof x.h === "string" && x.h.indexOf("ULTIMATE") === 0); fx = a && a.note ? a.note : ""; } catch (e) {}
        out.push({ kind: "ult", tag: "ULTIMATE", name: String(u.name || "").toUpperCase(), fx, ready: pct >= 100, charge: pct, col }); }
    for (const c of out) if (c.kind === "move") { const a = _cbArt(f, c.id); if (a) c.art = a; } else if (c.kind === "basic") { const a = _cbBasicArt(f); if (a) c.art = a; }
    if (typeof dmgFormType === "function") for (const c of out) if (c.kind === "move" || c.kind === "basic") c.dtype = dmgFormType(f, c.kind === "basic" ? "main" : "alt");   // (the kind of attack it is: its badge, _cbCardHTML)
    for (const c of out) { c.chargeT = _cbChargeTurns(f, c.kind, c.id); if (c.kind === "move" && !_cbCools(f, "move", c.id)) c.recharge = 0; }   // (by class: a Mage's charge, a Brawler's cooldown, a Technician's both)
    if (cardBattleEnergyOn()) { const have = _cbEnCount(f) + (_cb.playing && _cb.playFor === f && _cb.playPaid ? _cbPaidWorth(_cb.playPaid) : 0);   // (ENERGY IN THE HAND: the Secondary and the Ultimate by their cost; a held order's cost was paid as it was given)
        for (const c of out) if (c.kind === "move" || c.kind === "ult" || (c.kind === "basic" && cardBattleCost(f, "basic") > 0)) { const n = cardBattleCost(f, c.kind, c.id), paying = _cb.playing && _cb.playFor === f, haveT = have + (paying ? 0 : _cbEnHandCount(c.kind)), fromH = paying ? 0 : _cbEnFromHand(f, c.kind, c.id, n); c.cost = n;   // (THE HAND PAYS TOO: its energy and the hand's; the tab says how much comes from the hand)
            if (c.kind === "ult") { c.ready = haveT >= n; c.charge = undefined; } else if (n > haveT) c.ready = false; if (n > haveT) c.st = haveT + "/" + n + " ENERGY"; else if (n && c.ready) c.st = n + " ENERGY" + (fromH ? " \u00b7 " + fromH + " FROM " + _cbEnWhere() : ""); } }
    for (const c of out) { const say = typeof cardShapeSays === "function" ? cardShapeSays(f, c.kind, c.id) : null; if (say) c.fx = say; else if (c.kind === "ult") c.fx = String(c.fx || "").replace(/\s*When it is fully charged[^]*$/, ""); }   // (A CARD'S WORDS IN A BATTLE, §2.58: its squares and its effects in turns, js/cardshapes.js; an Ultimate's without the real time's tap)
    out.push({ kind: "block", tag: "BLOCK", name: "BLOCK", fx: "Drop it on the fight: it braces where it stands, taking half damage until its next turn.", ready: true, col });   // (BLOCK, §2.83: always ready)
    { const n = _cbTiles(f); out.push({ kind: "walk", tag: "MOVE", name: "MOVE", fx: "Drop it on a hex: it walks there, up to " + n + (n === 1 ? " hex" : " hexes") + ", round everyone.", ready: n > 0, tiles: n, col }); }   // (THE MOVE CARD, §2.56: always ready while it has a pace)
    if (_cb.turn && (_cb.turn.who === "you" || _cb.turn.who === "act") && _cb.acted && _cbSpent(f)) for (const c of out) { c.ready = false; c.done = true; }   // (it has had its card this round)
    if (planOn()) for (const c of out) { const n = cardBattleOrderOf(f, c.kind, c.id); if (n) { c.queued = n; c.done = false; c.st = null; c.ready = false; } }   // (THE PLANNED TURN: its held order)
    if (_cbStepOnly(f) && _cb.turn && _cb.turn.who === "you" && !f._cbStunLost) { const c = out.find(q => q.kind === "walk"); if (c && c.tiles > 0) { c.ready = true; c.done = false; c.queued = 0; c.st = "FREE STEP"; c.why = null; } }   // (RELAY's free step: its MOVE lit again, a hex: js/gearpieces.js)
    return out;
}
// CONDUIT CARDS: A HAND FOR THE CUBE (docs/DEALT-CARDS.md §2.14-§2.18, §3.3, §4.9; the owner, 2026-11-30: "I like the conduit cards"; "I think we should have class cards. And the mutator always
// has the serum, and the gunslinger always has shoot or smash. Or both at the same time"; the cube first; with no serum, no serum card). The cube's own turn comes FIRST in your round, for every
// class: its class's Conduit cards beside its own (SHOOT and SMASH, HEALING SERUM), one card played. A Conduit card does nothing to an enemy by itself: it works through the squad, dropped on one of
// yours (a two-follower card: on one, then on the other; the first is kept till your turn is played or passed).
//   LINK (Gunslinger)        two followers: every enemy on the hexes between them takes a hit from each, in that follower's element, of its own strength (`link`: the share of it)
//   TRANSFER (Technomancer)  two followers: the first's Ultimate charge moves to the second (what the second cannot hold stays)
//   GROUND (Mutator)         one follower: every harmful status on it is gone (burn, poison, stun, glitch, sleep, freeze, slow, disorient, weakness, shred, blind, venom)
// THE AGENT'S, PROVISIONAL: every number and word; LINK's hits are the cube's (no follower's meter, FOCUS or tactic card on them); GROUND costs the cube nothing but its turn (what a status
// should do to the cube is the owner's to say, §5.9); the other five cards of §3.3 are not built.
CARD_BATTLE.conduit = { on: false, link: 1 };   // SWITCHED OFF (the owner, 2026-12-04, build 2026-11-17ft: "Switch them off now"): the cube's part is to be a new system, four class options opened from its head, paid with its own energy, by Instinct level (docs/DEALT-CARDS.md §6.4.65, §6.4.66). The code and its checks stay; the tests turn it on.
const CARD_CONDUIT = {
    link:     { name: "LINK", cls: "gunslinger", pick: 2, fx: "Drop it on two followers, one then the other: every enemy on the hexes between them is hit by both, each in its element." },
    transfer: { name: "TRANSFER", cls: "technomancer", pick: 2, fx: "Drop it on one follower, then another: the first's Ultimate charge moves to the second." },
    ground:   { name: "GROUND", cls: "mutator", pick: 1, fx: "Drop it on a follower: every harmful status on it is drawn out through you." },
};
const _CB_GROUND = ["burning", "bleeding", "poisoned", "stunned", "glitched", "asleep", "slowed", "disoriented", "toxicWeakened", "defenseShredded", "blinded"];
function _cbConduitIds() { if (!CARD_BATTLE.conduit.on || typeof player === "undefined" || !player || player.dead || typeof playerClassKey === "undefined" || !playerClassKey) return []; return Object.keys(CARD_CONDUIT).filter(id => CARD_CONDUIT[id].cls === playerClassKey); }
function _cbConduitOk(g) { return !!g && (typeof player === "undefined" || g !== player) && _cbSquad().indexOf(g) >= 0 && !g.dead && g.health > 0; }
function _cbConduitNm(g) { return typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "IT"; }
function _cbConduitCard(id, col) { const C = CARD_CONDUIT[id], P = _cb.conduitPick, on = !!P && P.id === id && _cbConduitOk(P.a); return { kind: "conduit", id, tag: "CONDUIT", name: C.name, fx: C.fx, ready: true, col, st: on ? "PICK SECOND" : "" }; }
// the enemies on the hexes between two of yours (neither's own hex)
function _cbLinkFoes(a, b) {
    const p = _cbSq(a), q = _cbSq(b), A = cardHex(p[0], p[1]), B = cardHex(q[0], q[1]), n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) * 4)), on = new Set(), ka = cardHexKey(A[0], A[1]), kb = cardHexKey(B[0], B[1]);
    for (let i = 1; i < n; i++) { const k = cardHexKey(A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n); if (k !== ka && k !== kb) on.add(k); }
    return _cb.foes.filter(e => { if (!_cbFoeOk(e)) return false; const s = _cbSq(e); return on.has(cardHexKey(s[0], s[1])); });
}
function _cbGroundList(g) { const out = _CB_GROUND.filter(k => g[k] > 0); if (g.frozen) out.push("frozen"); if (g._venomUntil > _cbF()) out.push("_venomUntil"); return out; }
function _cbTransferN(a, b) { if (typeof followerUltimate !== "function" || !followerUltimate(a) || !followerUltimate(b)) return 0; return Math.max(0, Math.min(a.ultimateCharge || 0, 100 - (b.ultimateCharge || 0))); }
// what letting a Conduit card go on this one of yours would do (cardBattlePreview's words)
function _cbConduitTell(id, g) {
    const C = CARD_CONDUIT[id]; if (!C || !_cbConduitOk(g)) return null; const P = _cb.conduitPick, a = P && P.id === id && _cbConduitOk(P.a) ? P.a : null;
    if (id === "ground") { const n = _cbGroundList(g).length; return n ? { text: "GROUNDS " + n + (n === 1 ? " STATUS" : " STATUSES"), ok: "now" } : { text: "NOTHING ON IT", ok: "no" }; }
    if (!a) return id === "transfer" && !((g.ultimateCharge || 0) > 0 && typeof followerUltimate === "function" && followerUltimate(g)) ? { text: "NO CHARGE TO GIVE", ok: "no" } : { text: C.name + " · THE FIRST", ok: "walk" };
    if (a === g) return { text: "PICK ANOTHER", ok: "no" };
    if (id === "link") { const n = _cbLinkFoes(a, g).length; return n ? { text: "HITS " + n + (n === 1 ? " ENEMY" : " ENEMIES") + " BETWEEN THEM", ok: "now" } : { text: "NO ENEMY BETWEEN THEM", ok: "no" }; }
    const n = Math.round(_cbTransferN(a, g)); return n > 0 ? { text: "GETS " + n + "% CHARGE", ok: "now" } : { text: "IT CANNOT TAKE ANY", ok: "no" };
}
function _cbConduitPlay(id, g, say) {
    const C = CARD_CONDUIT[id]; if (!C || _cbConduitIds().indexOf(id) < 0) return false;
    if (!_cbConduitOk(g)) return say("DROP " + C.name + " ON A FOLLOWER");
    const FX = typeof elementEffects !== "undefined" ? elementEffects : null, col = typeof classColour === "function" ? classColour(playerClassKey) : "#ffe733";
    const word = (t, w) => { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: w, color: col, size: 13, life: 50, vy: -0.04 }); };
    let a = g, b = null;
    if (C.pick === 2) {
        const P = _cb.conduitPick, a0 = P && P.id === id && _cbConduitOk(P.a) ? P.a : null;
        if (!a0) {   // (the first of the two: kept; nothing is played yet)
            if (id === "transfer" && !((g.ultimateCharge || 0) > 0 && typeof followerUltimate === "function" && followerUltimate(g))) return say(_cbConduitNm(g) + " HAS NO CHARGE TO GIVE");
            _cb.conduitPick = { id, a: g }; if (FX) FX.push({ type: "ring", x: g.x, y: g.y, radius: 0.8, color: col, life: 30 });
            return say(C.name + " \u00b7 NOW THE SECOND FOLLOWER");
        }
        if (a0 === g) return say("PICK ANOTHER FOLLOWER");
        a = a0; b = g;
    }
    if (id === "link") {
        const hit = _cbLinkFoes(a, b); if (!hit.length) { _cb.conduitPick = null; return say("NO ENEMY BETWEEN THEM"); }
        for (const e of hit) { for (const s of [a, b]) { if (e.dead || !(e.health > 0)) break; const n = Math.max(1, s.power || 1) * CARD_BATTLE.conduit.link, src = { x: s.x, y: s.y, team: "green", element: s.element || null, isPlayer: true };
                if (s.element && typeof applyElementalDamage === "function") applyElementalDamage(e, n, src, s.element, typeof dmgArcHit === "function" ? dmgArcHit(s.element) : null); else if (typeof applyDamage === "function") applyDamage(e, n, src, null, false, false, typeof DMG_HIT_MAIN !== "undefined" ? DMG_HIT_MAIN : null); }
            if (FX) FX.push({ type: "impact", x: e.x, y: e.y, color: col, radius: 0.8, life: 18 }); }
        if (FX) for (let i = 0; i <= 8; i++) FX.push({ type: "impact", x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8, color: col, radius: 0.3, life: 14 + i });   // (the line between them, seen a moment)
        if (typeof shake !== "undefined") shake = Math.max(shake, 3);
    } else if (id === "transfer") {
        const n = _cbTransferN(a, b); if (!(n > 0)) { _cb.conduitPick = null; return say(_cbConduitNm(b) + " CANNOT TAKE ANY"); }
        a.ultimateCharge = (a.ultimateCharge || 0) - n; b.ultimateCharge = (b.ultimateCharge || 0) + n; word(b, "+" + Math.round(n) + "% CHARGE");
        if (FX) { FX.push({ type: "ring", x: a.x, y: a.y, radius: 0.6, color: col, life: 24 }); FX.push({ type: "ring", x: b.x, y: b.y, radius: 1, color: "#ffcc44", life: 34 }); }
    } else if (id === "ground") {
        const L = _cbGroundList(a); if (!L.length) return say("NOTHING ON " + _cbConduitNm(a) + " TO GROUND");
        for (const k of L) a[k] = k === "frozen" ? false : 0; a.frozenEscapeChance = 0; a.toxicWeakenFactor = undefined; word(a, "GROUNDED");
        if (FX) { FX.push({ type: "ring", x: a.x, y: a.y, radius: 0.9, color: col, life: 30 }); FX.push({ type: "ring", x: player.x, y: player.y, radius: 0.6, color: col, life: 30 }); }
    } else return false;
    _cb.conduitPick = null;
    _cb.say = { text: "YOU · " + C.name, until: _cbF() + 120 };
    _cb.turn = { who: "act", f: player, kind: "conduit", id, target: null, t0: _cbF(), hit: 0, fired: true, saved: null, last: _cbF() };
    _cb.youActed = true; _cbRefresh(); return true;
}
// one of yours in the battle under a point of the screen (as _cbDragFoe finds an enemy): its body as the 3D view draws it, else the hex it stands on
function _cbDragAlly(ev) {
    if (typeof toCanvas !== "function") return null;
    const p = toCanvas(ev.clientX, ev.clientY), V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenOf === "function" ? VIEW3D.view : null, mine = _cbSquad().filter(_cbConduitOk);
    if (V) {
        const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1, R = CARD_BATTLE.pick * k;
        let best = null, bd = Infinity;
        for (const a of mine) { let q; try { q = V.screenOf(a.x, a.y, cardBattleLift(a.x, a.y) + CARD_BATTLE.pickH); } catch (e) { continue; } const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < R && d < bd) { bd = d; best = a; } }
        if (best) return best;
        const t = typeof cardShapeTileAt === "function" ? cardShapeTileAt(p[0], p[1], V) : null;
        if (t) for (const a of mine) { const s = _cbSq(a); if (cardHexKey(s[0], s[1]) === cardHexKey(t.x, t.y)) return a; }
        return null;
    }
    let best = null, bd = 1.2; if (typeof screenToWorld === "function") { const w = screenToWorld(p[0], p[1]); if (w) for (const a of mine) { const d = Math.hypot(a.x - (w.x !== undefined ? w.x : w[0]), a.y - (w.y !== undefined ? w.y : w[1])); if (d < bd) { bd = d; best = a; } } }
    return best;
}
function _cbCol(f) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === f.element) : null; return e ? e.color : "#19e6c1"; }
const _cbEsc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// A FOLLOWER'S CARDS IN A ROW: its BLOCK and MOVE cards share one slot, stacked, each half as tall, their words left out (§2.83: the agent's, so a follower's attack cards keep their size with
// a sixth card; what each does is said as it is dragged, cardBattlePreview)
// THE DEAL (the owner, 2026-11-29: "whenever it's the next creature's turn and the cards show up, make them pop to the screen one by one and like stop and nestle into place like a NFL roster card"):
// when the band switches to a new one's turn its cards come in one after another, `gap` ms apart, each `ms` long: big and tilted from below, past its place, then settling into it (game.html
// cbDeal; the band carries `deal` for the length of it, so a card redrawn later in the turn does not deal again). The look only; the numbers are the agent's, provisional.
const CARD_DEAL = { gap: 90, ms: 460 };
function _cbCardsHTML(cards) {
    const b = cards.findIndex(c => c.kind === "block"), w = cards.findIndex(c => c.kind === "walk");
    if (b < 0 || w !== b + 1) return cards.map(_cbCardHTML).join("");
    return cards.slice(0, b).map(_cbCardHTML).join("") + '<div class="cb-pair">' + _cbCardHTML(cards[b]) + _cbCardHTML(cards[w]) + '</div>' + cards.slice(w + 1).map(_cbCardHTML).join("");
}
// THE LIQUID BORDER (the owner, 2026-12-07: "when you modify a card, it starts has a border that has a liquid background"; "A: always MODIFY orange"): an attack with a MODIFY card on it is ringed
// by liquid in the MODIFY band's orange, flowing, till the attack fires (game.html .cb-liquid: only transforms move, no blur, for old iPads; still where motion is turned down)
const _CB_LIQUID = '<i class="cb-liquid" aria-hidden="true"><s></s><u></u><u></u><u></u><b></b></i>';
function _cbCardHTML(c) {
    const st = c.queued ? "ORDER " + c.queued + " \u00b7 TAKE BACK" : c.done ? "DONE" : c.st ? c.st : c.kind === "serum" ? (c.ready ? "SERUM " + c.serums : "NO SERUM") : c.kind === "shoot" ? (c.ready ? "AMMO " + c.ammo : "NO AMMO") : c.kind === "ult" ? (c.ready ? "READY" : c.charge + "%") : c.ready ? "READY" : c.kind === "walk" ? "NO PACE" : c.turns + (c.turns === 1 ? " TURN" : " TURNS");   // (SHOOT shows the ammunition on its foot: §2.66, the owner: "shows the ammo [...] the bottom")
    const tn = n => n + (n === 1 ? " TURN" : " TURNS"), rc = [c.chargeT > 0 ? "CHARGE " + tn(c.chargeT) : "", c.kind === "move" && c.recharge > 0 ? "RECHARGE " + tn(c.recharge) : ""].filter(Boolean).join(" · ");
    const meta = c.kind === "ult" ? (c.charge === undefined ? "" : '<i class="cb-meter"><u style="width:' + c.charge + '%"></u></i>') : c.kind === "walk" ? '<i class="cb-rc">UP TO ' + c.tiles + (c.tiles === 1 ? " HEX" : " HEXES") + '</i>' : rc ? '<i class="cb-rc">' + rc + '</i>' : "";
    // ITS SYMBOL (js/cardicons.js; the owner, 2026-11-29: "we'll use those [...] our specialty attacks use the artwork that we had already created [...] let's just add a little icon to them to show what kind of attack it is"):
    // a chance card, BLOCK and MOVE a symbol on a plate (a chance card's gold); an attack card (basic, second) a small badge of its damage type over its own picture, and a basic attack with no picture the fist
    const has = typeof cardIconSvg === "function", icoId = !has ? null : c.kind === "chance" ? c.id : c.kind === "block" ? "block" : c.kind === "walk" ? "walk" : c.kind === "basic" && !c.art ? "basic" : c.kind === "option" ? "option:" + c.id : null;   // (THE CUBE'S OPTIONS: their symbols, js/cubeoptions.js)
    const ico = icoId && cardIconHas(icoId) ? '<i class="cb-ico"' + (c.kind === "chance" ? ' style="--ic:' + CARD_ICON_CHANCE + '"' : "") + '>' + cardIconSvg(icoId) + '</i>' : "";
    const typ = has && c.dtype && cardIconHas("type:" + c.dtype) ? '<i class="cb-type" title="' + _cbEsc(String(c.dtype).toUpperCase()) + '">' + cardIconSvg("type:" + c.dtype) + '</i>' : "";
    return '<div class="cb-card cb-' + c.kind + (c.ready ? " ready" : " wait") + (c.done ? " done" : "") + (c.queued ? " queued" : "") + (c.placed ? " placed" : "") + (c.art ? " art" : "") + (typ ? " typed" : "") + (c.ttype ? " tt-" + c.ttype : "") + (c.mods ? " modded" : "") + (c.setupHide ? " cb-tuck" : "") + '" data-kind="' + c.kind + '" data-id="' + _cbEsc(c.id || "") + (typeof c.cost === "number" ? '" data-cost="' + c.cost : "") + '" style="--k:' + (c.kind === "ult" ? "#ffcc44" : c.col) + '">' + (c.mods ? _CB_LIQUID : "") + (c.art ? '<i class="cb-art" style="background-image:url(\'' + _cbEsc(c.art) + '\')"></i>' : "") + typ + '<i class="cb-tag">' + _cbEsc(c.tag) + '</i><b class="cb-nm">' + _cbEsc(c.name) + '</b>' + ico + '<span class="cb-fx">' + _cbEsc(c.fx) + '</span>' + (c.mods ? '<i class="cb-mods">+ ' + c.mods.map(_cbEsc).join(" + ") + '</i>' : "") + meta + '<span class="cb-st">' + _cbEsc(st) + '</span></div>';
}
// fills the screen: the band's columns, rebuilt when what they show has changed (a signature), the portraits drawn once a column
function cardBattleScreen() {
    const E = _cbEls; if (!E || !E.scr) return;
    const all = _cb.squad ? _cb.squad.slice() : _cbSquadNow(), cur = _cbCurrent(), T0 = _cb.turn, held = planOn() && !_cb.playing && cardBattleEndWaits(), you = _cbYouIn() ? player : null;   // (held: every order given and END TURN waited for, the roster and your cards stay, or there would be no tile to slide)
    if (you && (_cbConduitIds().length || cardBattleDeckOn())) all.unshift(you); else if (you) all.push(you);   // (the Gunslinger has its turn after them, §2.66: its chip last, its cards in the pop-up at its turn; with the deck, YOU first: rule 13a)
    // (one at a time: the pop-up holds the follower whose turn it is; out of your turn it is away, still holding the last one, so it does not flicker)
    if (planOn() && !_cb.playing && _cb.popPick && all.indexOf(_cb.popPick) >= 0 && (_cb.popPick === you || _cbAlive(_cb.popPick))) E.popF = _cb.popPick; else if (cur) E.popF = cur;   // (THE PLANNED TURN: a tapped chip picks whose cards; else the next to order)
    const shown = E.popF && all.indexOf(E.popF) >= 0 ? E.popF : (all.find(_cbAlive) || null), squad = shown ? [shown] : [];
    const chips = '<div class="cb-chips">' + all.map(f => f === you ? '<i data-you="1" class="cb-chip ' + (_cbYouKind() === "serum" && !(_cbSerums() > 0) && !_cbConduitIds().length && !cardBattleDeckOn() ? "down" : _cb.youActed && T0 ? "done" : f === shown ? "now" : "next") + '">YOU</i>' : _cbChipHTML(f, _cb.squad ? _cb.squad.indexOf(f) : all.indexOf(f), shown, T0)).join("") + '</div>';
    const cols = squad.map(f => { if (f === you) {   // (the cube's own column: its bars as its health, its gun and its level, its two cards)
            const mx = typeof PLAYER_HITS === "number" ? PLAYER_HITS : 3, hp = Math.max(0, Math.min(mx, typeof health === "number" ? health : mx)), W = typeof weaponDef === "function" ? weaponDef() : null, col = typeof classColour === "function" ? classColour(playerClassKey) : "#ffb347";
            return { f, you: true, key: "you|" + (W ? W.id : ""), html: '<div class="cb-head"><canvas class="cb-pt" width="52" height="52"></canvas><div class="cb-hw"><b class="cb-name">YOU</b><i class="cb-sub">' + _cbEsc((typeof className === "function" ? className(playerClassKey) : "GAMBLER") + (W ? " · " + W.name + " LV " + (typeof weaponLevelOf === "function" ? weaponLevelOf(W.id) : 1) : _cbYouKind() === "serum" ? " · " + _cbSerums() + (_cbSerums() === 1 ? " SERUM" : " SERUMS") : "") + (typeof cubeOptionsWords === "function" ? cubeOptionsWords() : "")) + '</i><i class="cb-hbar"><u style="width:' + Math.round(hp / mx * 100) + '%"></u></i></div><span class="cb-hpn">' + hp + "/" + mx + '</span></div>' + (cardBattleDeckOn() ? _cbEnHandHTML(f) : "") + '<div class="cb-cards">' + cardBattleCards(f).map(_cbCardHTML).join("") + '</div>', col, down: false }; }
        const down = !_cbAlive(f), hp = _cbHpShown(f.health), mx = Math.round(f.maxHealth || 0), k = mx ? Math.max(0, Math.min(1, (f.health || 0) / mx)) : 0;
        const nm = typeof unitTypeLabel === "function" ? unitTypeLabel(f) : "FOLLOWER", cards = down ? [] : cardBattleCards(f).filter(c => !c.hand);   /* (THE DECK: the hand's tactic cards are in the strip, _cbEnHandHTML) */
        return { f, key: (f.uid || nm) + "|" + f.evolved + "|" + f.element, html: '<div class="cb-head"><canvas class="cb-pt" width="52" height="52"></canvas><div class="cb-hw"><b class="cb-name">' + _cbEsc(nm) + '</b><i class="cb-sub">LV ' + (f.level || 1) + (_cbTank(f) ? " · TANK" : "") + (f._cbBlock && !down ? " · BLOCKING" : "") + (down ? " · DOWN" : "") + (!down && cardBattleDealt() && _cb.decks.has(f) ? " · DECK " + _cb.decks.get(f).deck.length : "") + (down ? "" : _cbStateWords(f)) + (down ? "" : _cbEnWords(f)) + '</i><i class="cb-hbar"><u style="width:' + Math.round(k * 100) + '%"></u></i></div><span class="cb-hpn">' + hp + "/" + mx + '</span></div>' + (down ? "" : _cbEnHandHTML(f)) + '<div class="cb-cards">' + _cbCardsHTML(cards) + '</div>', col: _cbCol(f), down }; });
    { const T = _cb.turn, nm = a => a ? (a === player ? "YOU" : typeof unitTypeLabel === "function" && _cbMine(a) ? unitTypeLabel(a) : typeof targetName === "function" ? targetName(a) : "") : "";
      const mv = T && T.lost ? " · " + T.lostWord : T && T.walk ? " · MOVES " + T.walk.length + (T.walk.length === 1 ? " TILE" : " TILES") : "";   // (a walk instead of its card or its bite: §2.39; a turn lost to a status: §2.52)
      const lesson = typeof circuitTutorialLessonHint === "function" ? circuitTutorialLessonHint() : "";   // (THE CIRCUIT'S TUTORIAL: the lesson's hint, the card the Crystal names, in the banner in your round: js/circuittutorial.js)
      const setup = typeof cardSetupWords === "function" ? cardSetupWords(T) : "";   // (SETUP: js/setupphase.js)
      const txt = !T ? "" : setup ? (T.who === "you" && _cb.say && _cbF() < _cb.say.until ? _cb.say.text : setup) : T.who === "you" ? (_cb.say && _cbF() < _cb.say.until ? _cb.say.text : lesson && !_cb.playing ? "\u25c6 " + lesson : planOn() && !_cb.playing && E.popF && E.popF !== you && !_cbSpent(E.popF) && cardBattleChargedLine(E.popF) ? (typeof unitTypeLabel === "function" ? unitTypeLabel(E.popF) + " \u00b7 " : "") + cardBattleChargedLine(E.popF) : "YOUR TURN · " + (() => { const n = _cbSquad().filter(f => !_cbSpent(f)).length + (_cbYouTurn() ? 1 : 0); return n > 1 ? n + " TO PLAY" : !n && cardBattleEndWaits() ? (typeof uniCardsLeft === "function" && typeof uniformOn === "function" && uniformOn() && uniCardsLeft() ? uniCardsLeft() + (uniCardsLeft() > 1 ? " CARDS" : " CARD") + " STILL USABLE" : "PRESS END TURN") : "DRAG A CARD ONTO THE FIGHT"; })()) : T.who === "act" ? nm(T.f) + (mv || " · " + (T.kind === "shoot" ? "SHOOT" : T.kind === "smash" ? "SMASH" : T.kind === "serum" ? "HEALING SERUM" : T.kind === "conduit" && CARD_CONDUIT[T.id] ? CARD_CONDUIT[T.id].name : (T.chance ? T.chance : T.kind === "ult" ? "ULTIMATE" : T.kind === "move" && _cbMv(T.id) ? _cbMv(T.id).name : "BASIC ATTACK") + (T.focused ? " \u00b7 FOCUSED \u00d7" + T.focused : ""))) : T.run ? "FORFEIT" : T.field && typeof cardUltBanner === "function" ? cardUltBanner() : _cbFoeSay(T, nm);
      if (E.turn && E.turn._t !== txt) { E.turn._t = txt; _cbTurnSet(E.turn, txt, T); if (E.turn.classList) E.turn.classList.toggle("yours", !!T && T.who === "you"); }
      _cbSweep(E, T);   // (THE GLASS LOOK: your turn's band)
      if (E.end) { const on = planOn() && !_cb.playing && !!T && T.who === "you"; if (E.end._on !== on) { E.end._on = on; E.end.style.visibility = on ? "visible" : "hidden"; } }   // (away, its place kept: RUN over it does not move, game.html .cb-acts)
      if (E.inst) { const I = _cb.inst, on = instinctOn(), dw = on && cardBattleDeckOn() ? " \u00b7 DRAW " + cardBattleDrawN() + " A ROUND" : "", it = on && I.level >= INSTINCT.top ? "INSTINCT \u00b7 LV " + I.level + " \u00b7 TOP" + dw : on ? "INSTINCT \u00b7 LV " + I.level + " \u00b7 " + "\u25cf".repeat(Math.floor(I.ticks)) + (I.ticks % 1 ? "\u25d0" : "") + "\u25cb".repeat(Math.max(0, INSTINCT.perLevel - Math.ceil(I.ticks))) + dw : "";   /* (the strip: the level, its ticks, the round's draw; the top's +1 ACTION gone, 2026-12-19) */ if (E.inst._t !== it) { E.inst._t = it; E.inst.textContent = it; } }
      if (E.res) { const R = cardBattleResonance(), Z = typeof cardHaze === "function" ? cardHaze() : null, zs = Z ? cardHazeSay() : "", rt = (R ? "RESONANCE \u00b7 " + R.name + " \u00b7 " + R.line + " \u00b7 BOTH SIDES" : "") + (Z ? (R ? " \u00b7 " : "") + Z.name + " \u00b7 " + zs : "");
        if (E.res._t !== rt) { E.res._t = rt; E.res.innerHTML = (R ? "<b>RESONANCE \u00b7 " + _cbEsc(R.name) + "</b><span>" + _cbEsc(R.line) + " \u00b7 BOTH SIDES</span>" : "") + (Z ? '<b class="smk">' + _cbEsc(Z.name) + "</b><span>" + _cbEsc(zs) + "</span>" : ""); } }   // (SMOKE BOMB's under it, or alone)   // (RESONANCE: the one on the field, while it lasts; its words in two lines, between the camera's buttons and the enemies)
      if (E.speed) { const on = !!_cb.playing && _cb.sqAll.length > 0, cur = _cb.slot;   // (BY SPEED: the round's order while it plays out, both sides mixed, the one acting lit; nothing of it while you plan)
        const st = on ? '<i class="cb-sph">BY SPEED</i>' + _cb.sqAll.map(s => { const down = s.side === "foe" ? !_cbFoeOk(s.u) : !_cbAlive(s.u); return '<i class="cb-sp ' + s.side + (s === cur ? " now" : s.done ? " done" : "") + (down ? " down" : "") + '"><b>' + s.n + '</b>' + _cbEsc(_cbLogName(s.u)) + (s.word ? " \u00b7 " + s.word : "") + '</i>'; }).join("") : "";
        if (E.speed._t !== st) { E.speed._t = st; E.speed.innerHTML = st; } }
      if (E.scr.classList) E.scr.classList.toggle("yours", !!T && T.who === "you");
      if (E.run) E.run.disabled = !!T && T.who !== "you"; }
    for (const c of cols) c.html = chips + c.html;
    if (typeof cardFanSync === "function") cardFanSync(E, cols.length ? cols[0].html : "", !(T0 && T0.who === "you" && (cur || held)));   // (THE FAN, js/cardfan.js: the hand as giant cards, made from this column)
    { const away = !(T0 && T0.who === "you" && (cur || held)), key = shown ? (shown === you ? "you" : shown.uid || "") + "|" + (_cb.round || 0) + "|" + _cb.acted.size : "";
      if (E.band && E.band.classList) { E.band.classList.add("cb-pop"); E.band.classList.toggle("away", away);
        if (!away && E.popKey !== key) { E.popKey = key; E.band.classList.remove("swap"); E.band.classList.remove("deal"); void E.band.offsetWidth; E.band.classList.add("swap"); E.band.classList.add("deal");   /* (deal: its cards pop in one by one and settle: CARD_DEAL, below) */
          if (E.dealT) clearTimeout(E.dealT); E.dealT = setTimeout(() => { if (E.band && E.band.classList) E.band.classList.remove("deal"); }, CARD_DEAL.gap * 6 + CARD_DEAL.ms + 80); } } }   // (a new follower's turn: it switches in)
    const sig = cols.map(c => c.key + c.html).join("§");
    if (E.sig === sig) return; E.sig = sig;
    const old = Array.from(E.row.children || []);
    cols.forEach((c, i) => {
        let el = old[i]; if (!el) { el = document.createElement("div"); el.className = "cb-col"; E.row.appendChild(el); }
        const keep = el._key === c.key ? el.querySelector(".cb-pt") : null;
        el.innerHTML = c.html; el._key = c.key; el._f = c.f; if (el.style && typeof el.style.setProperty === "function") el.style.setProperty("--c", c.col); if (el.classList) el.classList.toggle("down", c.down);
        const cv = el.querySelector(".cb-pt"); if (keep && cv && keep.width) { cv.getContext && cv.getContext("2d") && cv.getContext("2d").drawImage(keep, 0, 0); } else if (cv && c.you) { try { _cbYouThumb(cv, c.col); } catch (e) {} } else if (cv && typeof _ccThumb === "function") { try { _ccThumb(cv, c.f); } catch (e) {} }
    });
    for (let i = cols.length; i < old.length; i++) old[i].remove();
    if (E.row.querySelectorAll) { let i = 0; for (const c of E.row.querySelectorAll(".cb-card")) if (c.style && c.style.setProperty) c.style.setProperty("--i", i++); }   // (each card's place in the deal)
}
let _cbDrag = null;
function _cbDragStart(ev) {
    const card = ev.target && ev.target.closest ? ev.target.closest(".cb-card, .cbk-orb") : null, col = card && card.closest(".cb-col"), orb = !!card && card.classList.contains("cbk-orb"), f = (col && col._f) || (typeof cardFanUnit === "function" ? cardFanUnit(card) : null) || (orb ? (_cbEls && _cbEls.popF) || (typeof player !== "undefined" ? player : null) || _cbSquad()[0] : null), T = _cb.turn;   // (a card of THE FAN, js/cardfan.js, is the one shown's; an orb of THE ENERGY BANK, js/cardfan.js _cfBank, is energy, whoever is shown)
    if (card && f && T && T.who === "you" && card.classList.contains("queued")) { ev.preventDefault(); ev.stopPropagation(); if (cardBattleUnorder(f) && typeof sfx === "function") sfx("undo"); return; }   // (THE PLANNED TURN: its order taken back)
    if (card && f && T && T.who === "you" && card.classList.contains("placed")) { ev.preventDefault(); ev.stopPropagation(); if (cardBattleTcRefund(f, card.dataset.id || null) && typeof sfx === "function") sfx("undo"); return; }   // (TAKING A TACTIC CARD BACK)
    const cold = !!card && !card.classList.contains("ready");   // (FREEZE, js/freeze.js: with an ICE creature that can freeze one, a card that cannot be played now is lifted too, for the ice alone)
    if (!card || !f || !T || T.who !== "you" || (cold && !(typeof freezeHold === "function" && freezeHold(card)))) return;
    ev.preventDefault(); ev.stopPropagation(); _cbDragCancel(); _cb.sel = null;   // (a card picked up: the follower picked to move put down)
    // (the owner, 2026-11-17: "the cards that get dragged need to get smaller and tile sized": picked up, it shrinks to a floor tile as the picture shows one, under the finger)
    const r = card.getBoundingClientRect(), g = card.cloneNode(true), t = _cbTilePx(), ball = typeof cardOrbGhost === "function" && cardOrbGhost(g, f, card.dataset.kind, card.dataset.id || null, card, t), w = orb && !ball ? Math.round(t * 0.7) : t, h = orb || ball ? w : Math.round(t * 1.3); if (!ball) g.classList.add(orb ? "cbk-ghost" : "cb-ghost");   // (ball: on the uniform screen a spark ball with its name round it, js/cardorb.js) (an orb of the bank: picked up, a glowing orb)
    g.style.cssText = "position:fixed;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;z-index:70;pointer-events:none;--k:" + (card.style.getPropertyValue ? card.style.getPropertyValue("--k") : "");
    const shrink = () => { const D = _cbDrag; if (!D || D.g !== g) return; g.style.left = (ev.clientX - w / 2) + "px"; g.style.top = (ev.clientY - h - CARD_BATTLE.dragUp) + "px"; g.style.width = w + "px"; g.style.height = h + "px"; };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(shrink); else setTimeout(shrink, 0);   // (it is seen shrinking from the card to a tile)
    (_cbEls.scr || document.body).appendChild(g); card.classList.add("lifted");   // (in the battle screen, so it keeps the card's look)
    _cbDrag = { f, kind: card.dataset.kind, id: card.dataset.id || null, g, card, ball, dx: w / 2, dy: h / 2, up: h / 2 + CARD_BATTLE.dragUp, foe: null, aim: null, col: (card.style.getPropertyValue ? card.style.getPropertyValue("--k") : "") || "#19e6c1" };
    _cbDrag.cold = cold; _cbDrag.pid = ev.pointerId; _cbDrag.sx = ev.clientX; _cbDrag.sy = ev.clientY; _cbDrag.bank = !!(card.getAttribute && card.getAttribute("data-from") === "bank");   /* (a gem of THE ENERGY BANK AS STORAGE) */ if (typeof cardFanDragged === "function") cardFanDragged();   // (A CARD DRAGGED: the hand slides down out of the fight, js/cardfan.js)
    if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("pointermove", _cbDragMove, true); window.addEventListener("pointerup", _cbDragEnd, true); window.addEventListener("pointercancel", _cbDragCancel, true); }
}
// DRAG THE ROSTER PLATE TO MOVE (the owner, 2026-12-05: "whenever you want to move your creature, it's all you have to do is drag the roster card to the tile that you want it to go, and it will
// light up all the tiles that the creature can go to whenever you start to drag"; then, of the MOVE card: "Remove the card"; build 2026-11-17gq): a follower's plate in the fan (js/cardfan.js), pressed
// and moved, is lifted as its MOVE card was: every hex it can walk to this round lit (js/cardshapes.js _csDrawWalk), the one under the finger gold; let go there, it is its MOVE order. Only in your
// round, nothing being played out, the follower still with its action and a pace. The MOVE card itself is no longer shown in the fan (the order is the same).
function cardBattleDragUnit(ev, f, el) {
    const T = _cb.turn; if (!T || T.who !== "you" || _cb.playing || !f || !_cbAlive(f) || _cbSquad().indexOf(f) < 0 || (typeof player !== "undefined" && f === player)) return false;
    const mv = cardBattleCards(f).find(c => c.kind === "walk"); if (!mv || !_cbMayHold(f)) return false;
    _cbDragCancel();
    const t = _cbTilePx(), w = Math.round(t * 1.1), h = w, g = document.createElement("div"); g.className = "cb-plate-ghost";   // (what is lifted: the follower's picture in a hexagon, as on its plate)
    { const src = el && el.querySelector ? el.querySelector(".cf-pic canvas, canvas") : null, cv = document.createElement("canvas"); cv.width = cv.height = 96; try { if (src) cv.getContext("2d").drawImage(src, 0, 0, 96, 96); } catch (e) {} g.appendChild(cv); }
    const col = el && el.style && el.style.getPropertyValue ? el.style.getPropertyValue("--k") : "";
    g.style.cssText = "position:fixed;left:" + (ev.clientX - w / 2) + "px;top:" + (ev.clientY - h - CARD_BATTLE.dragUp) + "px;width:" + w + "px;height:" + h + "px;z-index:70;pointer-events:none;--k:" + (col || mv.col || "#19e6c1");
    (_cbEls && _cbEls.scr || document.body).appendChild(g); if (el && el.classList) el.classList.add("lifted");
    _cbDrag = { f, kind: "walk", id: null, g, card: el, dx: w / 2, dy: h / 2, up: h / 2 + CARD_BATTLE.dragUp, foe: null, aim: null, col: col || mv.col || "#19e6c1", plate: true };
    _cbDrag.pid = ev.pointerId;
    if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("pointermove", _cbDragMove, true); window.addEventListener("pointerup", _cbDragEnd, true); window.addEventListener("pointercancel", _cbDragCancel, true); }
    _cbDragMove(ev); return true;
}
// YOUR FOLLOWER ON THE MAP (the owner, 2026-12-18: "make it to where you can click on the creature to move it. Or long press on it to see its moves on the map"; asked: "Both ways" (tap it then
// tap a hex, or press and drag it), "Where it can walk"). In your round, nothing being played out, a press on one of yours in the fight (the 3D view's floor; not a page control) is the battle's:
//   A TAP        it is picked to move: every hex it can walk to this round lit (js/cardshapes.js _csDrawWalk), its own hex ringed gold. A tap on a lit hex is its MOVE order (as its plate dragged
//                there, cardBattleDragUnit); a tap anywhere else puts it down; a tap on it again too; a tap on another of yours picks that one. One that cannot move now says why.
//   A DRAG       pressed and moved, it is dragged as its plate is (cardBattleDragUnit): the hexes lit, the one under the finger gold; let go there, its MOVE order.
//   A LONG PRESS held still, the hexes it can walk to lit while the finger stays down, nothing ordered; moved after, it is a drag. With it its INFO (the owner, 2026-12-27: "whenever you long press on a
//                creature, it says info. Make sure that brings up a proper info page"): beside it while it is held, and to tap once the finger is up (js/draw.js ringOptions).
// The times and distances the agent's, provisional.
const CARD_BATTLE_PRESS = { long: 450, slop: 12 };   // ms held still for a long press; points a finger may move and still tap
let _cbPress = null;   // { f (null: a press while one is picked), pid, x0, y0, moved, long, timer }
_cb.sel = null; _cb.peek = null;   // the follower picked to move (a tap); the one shown while a long press is held
function _cbMayWalk(f) { const T = _cb.turn; if (!T || T.who !== "you" || _cb.playing || !f || !_cbConduitOk(f)) return false; const mv = cardBattleCards(f).find(c => c.kind === "walk"); return !!(mv && mv.ready); }
// WHO MAY BE PICKED UP (2026-12-28, the owner: "I did something, but I can't move my creature to attack another creature"): one with anything left it can do by being moved: its MOVE, or its basic attack (A MOVE
// ONTO AN ENEMY IS ITS BASIC ATTACK). Asked of its MOVE alone, one that had moved and still had a point (a FAST one, DOUBLE TIME, ADRENALINE), or that cannot walk this round, was not picked up, and nothing was said
function _cbMayHold(f) { if (_cbMayWalk(f)) return true; const T = _cb.turn; if (!T || T.who !== "you" || _cb.playing || !f || !_cbConduitOk(f) || (typeof player !== "undefined" && f === player)) return false; if (_cb.acted.has(f) && !_cbSecondOk(f)) return false; return cardBattleCards(f).some(c => (c.kind === "basic" && c.ready) || (c.kind === "walk" && c.queued && c.tiles > 0)); }
function _cbHoldWhy(f) { return _cbWalkWhy(f) + (_cbSpent(f) && typeof uniformOn === "function" && uniformOn() ? " \u00b7 UNDO TO CHANGE IT" : ""); }
function _cbWalkWhy(f) { const mv = f ? cardBattleCards(f).find(c => c.kind === "walk") : null; return mv && mv.why ? mv.why : _cbSpent(f) ? _cbTurnSay(f) : "IT CANNOT MOVE NOW"; }
function _cbOnMap(e) { const t = e && e.target; return typeof canvas !== "undefined" && !!canvas && !!t && (t === canvas || t.id === "view3dCanvas"); }
function _cbPressStop(e) { if (e.stopImmediatePropagation) e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }
function _cbPressTile(e) {   // the floor hex under a point of the screen, { x, y, tile }, or null
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view ? VIEW3D.view : null; if (!V || typeof toCanvas !== "function" || typeof cardShapeTileAt !== "function") return null;
    const p = toCanvas(e.clientX, e.clientY); return cardShapeTileAt(p[0], p[1], V);
}
// A TAP ON ONE OF YOURS ON THE FLOOR PULLS UP ITS ATTACKS (the owner, 2026-12-28: "whenever you select a creature on the map tiles, that it will select the creature's attacks as well. I mean, it will pull them
// up."): the follower tapped is the one shown, its cards in the fan, by the rule a tap on its tile has (js/cardfan.js: alive, and not yet ordered or with something to take back). Until then a tap on the
// floor only picked it up to move. True when it is now the one shown
function cardBattleShowUnit(f) {
    if (!f || typeof planOn !== "function" || !planOn() || _cb.playing || (_cb.squad || []).indexOf(f) < 0 || !_cbAlive(f) || !(!_cb.acted.has(f) || (typeof _cbHasBack === "function" && _cbHasBack(f)))) return false;
    if (typeof cubeOpenSet === "function") cubeOpenSet(false); _cb.popPick = f; return true;
}
// THE PRESS IS ON AN ENEMY, not on one of yours (2026-12-28): the hex under the finger is an enemy's, or the finger is tight on an enemy's body and the hex under it is not one of yours'. One of
// yours is found within `pick` (70 points) of its body, so with yours beside an enemy every point of the enemy's hex was read as a press on yours: a tap on that enemy picked your creature up to
// move (seen under PICK THE ENEMY FIRST, js/cardfan.js), and a MOVE could not be given onto the enemy (A MOVE ONTO AN ENEMY IS ITS BASIC ATTACK, _cbDragEnd)
function _cbPressOnFoe(e) {
    const onT = typeof _cbFoeOnTileAt === "function" ? _cbFoeOnTileAt(e) : null; if (onT) return onT; const b = typeof _cbDragFoe === "function" ? _cbDragFoe(e, 0.45) : null; if (!b) return null;
    const t = typeof _cbPressTile === "function" ? _cbPressTile(e) : null; if (t) { const k = cardHexKey(t.x, t.y); for (const a of _cbSquad()) { if (!a || !_cbAlive(a)) continue; const q = _cbSq(a); if (cardHexKey(q[0], q[1]) === k) return null; } }
    return b;
}
function cardBattlePressDown(e) {   // (never on THE CATALOG'S STAGE: a tap there plays the attack chosen, js/showcase.js)
    if (commandMode && commandPendingTap && cardBattleActive()) {   // (INFO is up, waiting for its tap: on it, the tap is the ring's, js/input.js; anywhere else it goes, and the press is what it was)
        if (_cbOnMap(e) && typeof toCanvas === "function") { const p = toCanvas(e.clientX, e.clientY); if (ringOver(p[0], p[1], 10)) return false; } ringClose(); }
    if (_cbPress || _cbDrag || (typeof showcaseOn === "function" && showcaseOn()) || !cardBattleActive() || !_cb.turn || _cb.turn.who !== "you" || _cb.playing || !_cbOnMap(e) || e.isPrimary === false) return false;
    const foeAt = _cbPressOnFoe(e), f = foeAt ? null : _cbDragAlly(e);
    if (!f) { if (!_cb.sel) return false; const onFoe = _cbFoeMeant(e, _cb.sel), onTile = _cbPressTile(e); _cbPressStop(e); const P = _cbPress = { f: null, foe: null, onFoe, onTile, pid: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, long: false, timer: null };   // (one is picked: this press is for its hex)
        if (typeof findEnemyAtScreen === "function" && typeof toCanvas === "function") { const p = toCanvas(e.clientX, e.clientY); P.foe = findEnemyAtScreen(p[0], p[1]); if (P.foe && typeof setTimeout === "function") P.timer = setTimeout(() => _cbPressLong(P), CARD_BATTLE_PRESS.long); }   // (on an enemy, held: its INFO)
        return true; }
    _cbPressStop(e); const P = _cbPress = { f, pid: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, long: false, timer: null };
    if (typeof setTimeout === "function") P.timer = setTimeout(() => _cbPressLong(P), CARD_BATTLE_PRESS.long);
    return true;
}
function _cbPressLong(P) { if (_cbPress === P && P && (P.f || P.foe) && !P.moved) { P.long = true; if (P.f) _cb.peek = P.f; if (typeof handleLongHold === "function" && typeof toCanvas === "function") { const p = toCanvas(P.x0, P.y0); handleLongHold(p[0], p[1], { f: P.f, foe: P.f ? null : P.foe, d: 0 }); } } }   // (held still long enough: where it can walk, shown while the finger stays down)
function cardBattlePressMove(e) {
    const P = _cbPress; if (!P || e.pointerId !== P.pid) return false; _cbPressStop(e);
    if (P.moved || Math.hypot(e.clientX - P.x0, e.clientY - P.y0) <= CARD_BATTLE_PRESS.slop) return true;
    P.moved = true; if (P.timer && typeof clearTimeout === "function") clearTimeout(P.timer); if (P.long) ringClose();   // (dragged after all: its INFO goes)
    if (P.f && !_cbMayHold(P.f)) { _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(P.f) : "IT") + " \u00b7 " + _cbHoldWhy(P.f), until: _cbF() + 150 }; if (typeof sfx === "function") sfx("deny"); _cbRefresh(); }   // (it cannot be picked up: why, said; until 2026-12-28 nothing was)
    else if (P.f) { const f = P.f, i = (_cb.squad || []).indexOf(f), el = typeof document !== "undefined" && document.querySelector ? document.querySelector('#cbFan .cf-chip[data-i="' + i + '"]') : null;
        _cbPress = null; _cb.peek = null; _cb.sel = null; cardBattleDragUnit(e, f, el && el.nodeType === 1 ? el : null); }   // (A DRAG: its plate's drag takes over, the hexes lit, let go on one for its MOVE order)
    return true;
}
function cardBattlePressUp(e, cancel) {
    const P = _cbPress; if (!P || e.pointerId !== P.pid) return false; _cbPressStop(e); if (P.timer && typeof clearTimeout === "function") clearTimeout(P.timer); _cbPress = null;
    if (P.long || cancel) { if (_cb.peek === P.f) _cb.peek = null; if (P.long && commandMode) { if (cancel) ringClose(); else commandPendingTap = true; } return true; }   // (A LONG PRESS: shown while it was held, nothing ordered)
    if (!P.f) { const f = _cb.sel; _cb.sel = null; if (P.moved || !f || !_cbMayHold(f)) return true;   // (a tap with one picked: on a lit hex, its MOVE order; elsewhere, it is put down)
        { const foe = P.onFoe && _cbFoeOk(P.onFoe) ? P.onFoe : null; if (foe) { cardBattlePlay(f, "basic", null, foe); _cbRefresh(); return true; } }   // (A MOVE ONTO AN ENEMY IS ITS BASIC ATTACK: the enemy tapped with one of yours picked, its hex or its body, _cbFoeMeant; a tap on the hex beside or behind it is that hex's, as ever. Where the finger went DOWN: the camera may have moved since, coming back from its idle shot)
        const t = P.onTile; if (t && _cbStepPath(f, t.x, t.y) && cardBattlePlay(f, "walk", null, t)) { const h = cardHex(t.x, t.y); _cbITellLeft(f, h[0], h[1]); } _cbRefresh(); return true; }
    if (P.moved) return true;
    cardBattleShowUnit(P.f);   // (ITS ATTACKS PULLED UP: a tap on it on the floor shows its cards, as a tap on its tile does)
    if (_cb.sel === P.f) { _cb.sel = null; _cbRefresh(); return true; }   // (tapped again: put down)
    if (!_cbMayHold(P.f)) { _cb.sel = null; _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(P.f) : "IT") + " \u00b7 " + _cbHoldWhy(P.f), until: _cbF() + 120 }; _cbRefresh(); return true; }
    _cb.sel = P.f; _cb.say = { text: (typeof unitTypeLabel === "function" ? unitTypeLabel(P.f) : "IT") + (_cbMayWalk(P.f) ? " \u00b7 TAP A LIT HEX OR AN ENEMY" : " \u00b7 TAP AN ENEMY TO ATTACK"), until: _cbF() + 120 }; _cbRefresh(); return true;
}
// what the floor shows for it now: { f, col, picked } while one is picked or a long press is held, else null (js/cardshapes.js cardShapeDraw)
function cardBattleMapWalk() {
    const f = _cb.peek || _cb.sel; if (!f) return null;
    if (!cardBattleActive() || !_cbConduitOk(f) || !_cb.turn || _cb.turn.who !== "you" || _cb.playing) { _cb.sel = null; _cb.peek = null; return null; }
    if (!_cb.peek && (_cb._selChk || 0) <= _cbF()) { _cb._selChk = _cbF() + 15; if (!_cbMayHold(f)) { _cb.sel = null; return null; } }   // (picked: still free to move, looked at every 15 frames)
    return { f, col: !f.element || f.element === "none" ? "#19e6c1" : _cbCol(f), aim: null, picked: f === _cb.sel };   // (a neutral one's grey is lost on the pale floor: teal)
}
if (typeof window !== "undefined" && window.addEventListener) {   // (capture, ahead of the canvas's own: js/input.js; only a press that is the battle's is taken)
    window.addEventListener("pointerdown", e => { cardBattlePressDown(e); }, { capture: true, passive: false });
    window.addEventListener("pointermove", e => { cardBattlePressMove(e); }, { capture: true, passive: false });
    window.addEventListener("pointerup", e => { cardBattlePressUp(e, false); }, { capture: true, passive: false });
    window.addEventListener("pointercancel", e => { cardBattlePressUp(e, true); }, { capture: true, passive: false });
}
// the enemy of the battle under a point of the screen: where the 3D view draws it (its battle camera is lower and turned, so the 2D's own reckoning would miss), else the 2D's (findEnemyAtScreen)
// a floor tile's width on the page, as the 3D view draws one at the middle of the fight (screen points; 56 without the view)
function _cbTilePx() {
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenOf === "function" ? VIEW3D.view : null;
    if (!V || typeof canvas === "undefined" || !canvas.getBoundingClientRect) return CARD_BATTLE.tileCard;
    try { const r = canvas.getBoundingClientRect(), k = r.width / (canvas.width || 1), L = cardBattleLift(_cb.cx, _cb.cy), a = V.screenOf(_cb.cx, _cb.cy, L), b = V.screenOf(_cb.cx + 1, _cb.cy, L), c = V.screenOf(_cb.cx, _cb.cy + 1, L);
        const px = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1])) * k; return Number.isFinite(px) ? Math.max(44, Math.min(72, Math.round(px * 0.8))) : CARD_BATTLE.tileCard; } catch (e) { return CARD_BATTLE.tileCard; }
}
function _cbDragFoe(ev, near) {   // (near: only this close to its body, of a hex's width on the screen, not `pick`)
    if (typeof uniFoeHeld === "function") { const u = uniFoeHeld(ev); if (u) return _cbFoeOk(u) ? u : null; }   // (over its card, on the uniform screen: that one, not one behind the card; js/battleui.js)
    if (typeof toCanvas !== "function") return null;
    const p = toCanvas(ev.clientX, ev.clientY), V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenOf === "function" ? VIEW3D.view : null;
    if (V) {
        const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1, R = near ? near * _cbTilePx() / 0.8 * k : CARD_BATTLE.pick * k;
        let best = null, bd = Infinity;
        for (const a of _cb.foes) { if (!_cbFoeOk(a)) continue; let q; try { q = V.screenOf(a.x, a.y, cardBattleLift(a.x, a.y) + CARD_BATTLE.pickH); } catch (e) { continue; } const d = Math.hypot(q[0] - p[0], q[1] - p[1]) - (near ? 0 : (a.bodyR || 0) * 40 * k); if (d < R && d < bd) { bd = d; best = a; } }
        return best;
    }
    if (typeof findEnemyAtScreen !== "function") return null;
    const a = findEnemyAtScreen(p[0], p[1]); return a && _cb.foes.indexOf(a) >= 0 && _cbFoeOk(a) ? a : null;
}
// A FLASK IN A BATTLE (cardBattleFlask): the explosive flask under a point of the screen that f's basic card may be let go on, as an enemy is found (over its middle, a little over the floor), or null
function _cbDragFlask(ev, f) {
    if (typeof toCanvas !== "function" || typeof cardBattleFlasks !== "function") return null;
    const list = cardBattleFlasks().filter(t => cardBattleFlask(f, t)); if (!list.length) return null;
    const p = toCanvas(ev.clientX, ev.clientY), V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenOf === "function" ? VIEW3D.view : null;
    if (V) {
        const r = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.width ? canvas.width / r.width : 1, R = CARD_BATTLE.pick * k;
        let best = null, bd = Infinity;
        for (const t of list) { let q; try { q = V.screenOf(t.x, t.y, cardBattleLift(t.x, t.y) + CARD_BATTLE.pickH); } catch (e) { continue; } const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < R && d < bd) { bd = d; best = t; } }
        if (best) return best;
        if (typeof cardShapeTileAt === "function") { const h = cardShapeTileAt(p[0], p[1], V); if (h) for (const t of list) if (cardHexKey(t.x, t.y) === cardHexKey(h.x, h.y)) return t; }   // (or over its hex)
        return null;
    }
    const t = typeof hazardTargetAtScreen === "function" ? hazardTargetAtScreen(p[0], p[1]) : null; return t && list.indexOf(t) >= 0 ? t : null;
}
function _cbOverBand(ev) { const b = _cbEls && _cbEls.band && _cbEls.band.getBoundingClientRect ? _cbEls.band.getBoundingClientRect() : null; if (!b || ev.clientY < b.top) return false;
    return typeof cardFanLow === "function" && cardFanLow() ? cardFanHolds(ev) : true; }   // (A CARD OF THE FAN DRAGGED: the hand is down, so only its tops, the squad's plates and a card kept up are its place; the rest is the fight: js/cardfan.js)
// what a card dragged to this point of the screen is let go on (§2.48, js/cardshapes.js): an enemy under it; for a blast or the decoy, that enemy's square or the floor square under it; for a ring
// or a move needing no target, anywhere (true); over the band, nothing
// THE ENEMY'S SQUARE LIT (the owner, 2026-11-18: "whenever you are dragging a tile or a card to an enemy, it lights up the tile that the enemy is on"): while a card is dragged over an enemy of the
// battle (over its body as the 3D view draws it, or over the floor square it stands on), that square glows on the floor, pulsing, with a bright rim, under the enemy and its corners.
function _cbFoeOnTileAt(ev) {
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view ? VIEW3D.view : null;
    if (!V || typeof toCanvas !== "function" || typeof cardShapeTileAt !== "function") return null;
    const p = toCanvas(ev.clientX, ev.clientY), t = cardShapeTileAt(p[0], p[1], V); if (!t) return null;
    for (const a of _cb.foes) { if (!_cbFoeOk(a)) continue; const q = _cbSq(a); if (cardHexKey(q[0], q[1]) === cardHexKey(t.x, t.y)) return a; }
    return null;
}
function _cbFoeTileDraw(V) {   // (not while a card is over one of yours that cannot take it: its red then, js/cardshapes.js _csDrawOnto)
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null, a = D && !(D.onto && D.ontoWhy) && (D.foe || D.ally); if (!a || !(D.ally ? _cbAlive(a) : _cbFoeOk(a) || (a.isHazardTarget && !a.dead)) || typeof V.screenNow !== "function" || typeof ctx === "undefined") return;
    const q = _cbSq(a), hc = cardHex(q[0], q[1]), x = hc[0], y = hc[1], L = cardBattleLift(x, y), P = cardHexCorners(x, y, 0.02).map(c => V.screenNow(c[0], c[1], L));
    if (!P.every(c => Number.isFinite(c[0]) && Number.isFinite(c[1]))) return;
    const path = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }, pulse = 0.5 + 0.5 * Math.sin(_cbF() * 0.2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    path(); ctx.globalAlpha = 0.38 + 0.22 * pulse; ctx.fillStyle = "#ffe733"; ctx.fill();
    path(); ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(5,8,16,0.8)"; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
}
// THE ENEMY MEANT BY A FINGER WITH ONE OF YOURS IN HAND (2026-12-28; the owner: "I can't move my creature to the same tile to attack a creature"). A body stands up out of its hex: on the screen its middle is over the hex's far edge
// and its head over the hex behind, so a finger on the creature itself was read as the hex behind it: nothing, OUT OF ITS REACH, or a walk round it. Now:
//   its open card (the uniform screen) or its own hex under the finger: that enemy, as ever;
//   its body under the finger (within 0.45 of a tile of its middle), and the hex there is not one `f` can walk to: that enemy;
//   its body, and the hex there is one it can walk to: that hex, as the owner asked of the tiles (2026-12-26), unless the finger is right on the body's middle (0.24) and nearer to it than to the hex's.
// Over f's own hex: nobody, it is being put back down, unless the finger is on the body of one standing right in front of it and nearer to that body's middle than to its own hex's (2026-12-29: the enemy's upper
// half is drawn over f's hex there, and a drag onto it did nothing; found by the session of The Underground). The two shares are the agent's, provisional
CARD_BATTLE.meant = { body: 0.45, mid: 0.24 };
function _cbFoeMeant(ev, f) {
    { const u = typeof uniFoeHeld === "function" ? uniFoeHeld(ev) : null; if (u) return _cbFoeOk(u) ? u : null; }
    const own = _cbFoeOnTileAt(ev), M = CARD_BATTLE.meant, b = f ? _cbDragFoe(ev, own ? M.mid : M.body) : null; if (!b || b === own) return own;
    const t = _cbPressTile(ev); if (!t) return b; const q = _cbSq(f), near = () => { const V = VIEW3D.view, p = toCanvas(ev.clientX, ev.clientY), s = V.screenOf(b.x, b.y, cardBattleLift(b.x, b.y) + CARD_BATTLE.pickH), h = V.screenOf(t.x, t.y, cardBattleLift(t.x, t.y)); return Math.hypot(s[0] - p[0], s[1] - p[1]) < Math.hypot(h[0] - p[0], h[1] - p[1]) ? b : null; };
    if (own) return near() || own;   // (two enemies, one right behind the other, 2027-01-01: the finger on the front one's body is over the other's hex: the nearer of that body and the middle of that hex)
    if (cardHexKey(q[0], q[1]) === cardHexKey(t.x, t.y)) return near();
    if (!_cb.lay || !_cbMayWalk(f) || !_cbStepPath(f, t.x, t.y)) return b; return _cbDragFoe(ev, M.mid) === b ? near() : null;
}
function _cbDragAim(D, ev) {
    if ((typeof freezeAt === "function" && freezeAt(D, ev)) || D.cold) { D.foe = D.ally = null; return null; }   // (FREEZE: over the slot of the ice, it goes nowhere else)
    D.ally = null; if (D.kind === "energy") { D.foe = null; D.ghost = !D.bank && typeof uniGhoAt === "function" ? uniGhoAt(ev, D) : null; D.ally = D.ghost ? D.ghost : _cbOverBand(ev) ? _cbBandAlly(ev) : _cbDragAlly(ev); return D.ally; }   /* (ENERGY IN THE HAND: let go on one of yours, in the fight or in the pop-up; THE CREATURE OVER THE ENERGY first, js/battleui.js) */
    if ((D.kind === "shuffle" || D.kind === "team") && cardBattleDeckOn()) { D.foe = null; return _cbOverBand(ev) ? null : true; }   // (SHUFFLE, nobody's card, and a TEAM card, the cube's: anywhere over the fight)
    if (cardBattleDeckOn() && (D.kind === "chance" || D.kind === "shuffle")) {   /* (THE DECK: a tactic card let go on one of yours is played by that one; on an enemy, by the one shown; BLOCK is each follower's own since 2026-12-11) */
        const ally = _cbOverBand(ev) ? _cbBandAlly(ev) : (_cbDragFoe(ev) || _cbFoeOnTileAt(ev)) ? null : _cbDragAlly(ev); if (ally && ally !== D.f) { D.foe = null; D.ally = ally; return ally; }
        if (ally && ally === D.f && _cbChipAlly(ev) === D.f) { D.foe = null; D.ally = ally; return ally; }   /* (ITS OWN PLATE, 2026-12-18: let go on the shown follower's own plate, that one plays it; over the rest of the hand, nothing, as before) */
        if (typeof player !== "undefined" && D.f === player) { D.foe = null; return null; } }   /* (from your own column, rule 13a: a tactic card goes onto one of yours, nowhere else) */
    if (_cbOverBand(ev)) { D.foe = null; return null; }
    if (D.kind === "option" && typeof CUBE_OPTIONS !== "undefined" && CUBE_OPTIONS[D.id]) { const aim = CUBE_OPTIONS[D.id].aim; if (aim === "ally") { D.foe = null; D.ally = _cbDragAlly(ev); return D.ally; } D.foe = aim === "foe" ? (_cbDragFoe(ev) || _cbFoeOnTileAt(ev)) : null; return aim === "foe" ? (D.foe || true) : true; }   /* (THE CUBE'S OPTIONS: on one of yours, on an enemy (let go elsewhere: the nearest), or anywhere) */
    if (D.kind === "conduit") { D.foe = null; D.ally = _cbDragAlly(ev); return D.ally; }   /* (a Conduit card is let go on one of yours: its hex lit) */   // (back over the cards: nothing aimed, no square lit)
    let foe = _cbDragFoe(ev) || _cbFoeOnTileAt(ev); const def = D.kind !== "walk" && typeof cardShapeDef === "function" ? cardShapeDef(D.f, D.kind === "chance" ? "basic" : D.kind, D.kind === "chance" ? null : D.id) : null, k = D.kind === "walk" ? "tile" : def ? cardShapeAim(def) : "foe";
    if (k === "tile") foe = D.kind === "walk" ? _cbFoeMeant(ev, D.f) : _cbFoeOnTileAt(ev) || _cbDragFoe(ev, 0.45);   /* (THE HEX UNDER THE FINGER, the owner, 2026-12-26: a card let go on a hex takes the one under the finger. An enemy within `pick` of it, nearly a hex off, drew the light onto its own: a blast only over the enemy's hex or its body. A MOVE: the enemy whose OWN HEX is under the finger, or its body where the hex there is no walk: _cbFoeMeant, A MOVE ONTO AN ENEMY IS ITS BASIC ATTACK, 2026-12-28, below) */
    if (D.kind === "basic" && !foe) { const fl = _cbDragFlask(ev, D.f); if (fl) { D.foe = fl; return fl; } }   /* (A FLASK IN A BATTLE: a Mage's basic card over an explosive flask, cardBattleFlask) */
    const CC = D.kind === "chance" ? CARD_CHANCE[D.id] : null; if (CC && CC.target && cardBattleDeckOn()) { D.foe = foe; return foe; }   /* (a tactic card on one enemy, step 5: the enemy under the finger) */
    const guardCard = D.kind === "block" || D.kind === "shuffle" || (CC && (CC.self || CC.all));
    D.foe = D.kind === "pass" || D.kind === "serum" || guardCard ? null : foe;   // (a MOVE card aims at no enemy: its square is taken, shown red, not lit gold: §2.56; HOLD FIRE at none, §2.66, nor the Mutator's serum, §2.70)
    if (D.kind === "pass" || D.kind === "serum" || guardCard) return true;   // (BLOCK at none: §2.83)
    if (k === "foe") return foe;
    if (k === "any") return true;
    if (foe) { const q = _cbSq(foe), h = cardHex(q[0], q[1]); return { x: h[0], y: h[1], tile: true }; }
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view ? VIEW3D.view : null;
    if (!V || typeof toCanvas !== "function" || typeof cardShapeTileAt !== "function") return null;
    const p = toCanvas(ev.clientX, ev.clientY); return cardShapeTileAt(p[0], p[1], V);
}
// WHAT THE CARD WILL DO, SHOWN BEFORE IT IS LET GO (the owner, 2026-11-23: "wind up or you're not in position and the game still accepts that attack"; asked, "Show it before you drop"): while a card
// is dragged over the fight, a word over it says what letting go there does, by the same rules cardBattlePlay follows, and nothing is played or changed: HITS NOW; CHARGES, LANDS IN n TURNS (a Mage's
// cards, a Technician's second attack); TOO FAR: WALKS CLOSER (CB_TOO_FAR; it cannot hit from its square: its turn is the walk, the card stays ready); or why nothing would be played (OUT OF ITS REACH, NO WAY THROUGH, the
// shape's own reason). It is still played the same as before. { text, ok: "now" | "later" | "walk" | "no" }, or null where nothing is said.
// THE WORDS FOR AN ATTACK THAT ONLY WALKS (the owner, 2026-12-29: "When it says moves in first, it kind of sounds like it's going to attack first"; MOVES IN FIRST until then). Said everywhere the same: a card
// dragged over an enemy, a creature dragged at one, and an enemy tapped (js/cardfan.js _tfWords). The words are the agent's, PROVISIONAL
const CB_TOO_FAR = "TOO FAR: WALKS CLOSER";
function cardBattlePreview(f, kind, id, target) {
    if (!cardBattleActive() || !f || kind === "pass" || kind === "serum") return null;
    if (kind === "energy") { const g = target && target !== true ? target : null, lab = typeof energyLabel === "function" ? energyLabel(id) : String(id).toUpperCase(); return g ? { text: lab + " \u2192 " + (typeof unitTypeLabel === "function" ? unitTypeLabel(g) : "IT") + (cardBattleStickOn() ? (typeof habitHolds === "function" && habitHolds(g) ? " \u00b7 KEPT" : "") : energyIs(id, g.element) ? " \u00b7 KEPT" : " \u00b7 THIS ROUND ONLY"), ok: "now" } : { text: "DROP IT ON ONE OF YOURS", ok: "no" }; }
    if (kind === "conduit") return _cbConduitTell(id, target);
    if (cardBattleDeckOn() && (kind === "chance" || kind === "shuffle") && target && target !== true && _cbSquad().indexOf(target) >= 0 && target !== f) {   // (THE DECK: over another of yours: whether that one can play it)
        const c = cardBattleCards(target).find(x => x.kind === kind && (kind !== "chance" || x.id === id)), nm = typeof unitTypeLabel === "function" ? unitTypeLabel(target) : "IT";
        return c && c.ready ? { text: c.name + " \u2192 " + nm, ok: "now" } : { text: c && c.why ? c.why : nm + " HAS ITS ORDER", ok: "no" }; }
    if (kind === "shuffle") return { text: "SHUFFLE \u00b7 THE USED CARDS BACK IN THE DECK", ok: "now" };
    if (kind === "team") return cardBattleTeamTell(id, target);   // (A TEAM CARD: every follower, wherever it is let go)
    if (kind === "option") return typeof cubeOptionTell === "function" ? cubeOptionTell(id, target) : null;
    if (typeof player !== "undefined" && f === player) return null;
    if (target && target.isHazardTarget) return kind !== "basic" || !cardBattleFlask(f, target) ? null : !_cbCanHit(f, target, "basic", null) ? (_cb.lay && _cbWalkPath(f, target, "basic", null) ? { text: CB_TOO_FAR, ok: "walk" } : { text: "NO WAY THROUGH", ok: "no" }) : { text: "SETS IT OFF \u00b7 ITS BLAST HURTS ALL WITHIN " + (typeof HAZARD !== "undefined" ? HAZARD.blastR : 2) + " TILES, YOURS TOO", ok: "now" };   // (A FLASK IN A BATTLE)
    if (kind === "block") return { text: "BLOCKS \u00b7 HALF DAMAGE" + (CARD_BATTLE.blockDraw > 0 && cardBattleDeckOn() && cardBattleOneHand() && !_cb.en.gives ? " \u00b7 +1 CARD IF HIT" : ""), ok: "now" };   // (§2.83)
    const chanceP = kind === "chance" ? CARD_CHANCE[id] : null; if (kind === "chance" && !chanceP) return null;
    if (chanceP && (chanceP.self || chanceP.all)) return { text: chanceP.name, ok: "now" };
    if (chanceP && chanceP.target && cardBattleDeckOn()) {   // (step 5: a card on one enemy, the one under the finger, if it can take it)
        const foeT = target && _cb.foes.indexOf(target) >= 0 && _cbFoeOk(target) ? target : null; if (!foeT) return null; const nm = typeof targetName === "function" ? targetName(foeT) : "IT";
        if (chanceP.reach && !_cbCanHit(f, foeT, "basic", null)) return { text: "OUT OF ITS REACH", ok: "no" }; if (chanceP.range && _cbHexDist(f, foeT) > chanceP.range) return { text: "NOT WITHIN " + chanceP.range + " HEXES", ok: "no" };
        if (chanceP.contagion && !(foeT.toxicWeakened > 0 || foeT.poisoned > 0)) return { text: "NOT POISONED", ok: "no" }; if (chanceP.phase && !_cbPhaseMate(f, foeT, _cb.foes.filter(_cbFoeOk))) return { text: "NO SECOND ENEMY WITHIN " + chanceP.range + " HEXES", ok: "no" }; return { text: chanceP.name + " \u2192 " + nm, ok: "now" }; }
    if (chanceP && chanceP.attack && cardBattleDeckOn() && (_cbSpent(f) || !planOn())) return { text: chanceP.name + " \u00b7 ON ITS NEXT BASIC HIT", ok: "now" };   // (step 5: held on it; with its action point, its basic order too: the words below)
    if (chanceP) { kind = "basic"; id = null; }   // (an attack chance card reaches as its basic attack does, and never charges)
    const live = _cb.foes.filter(_cbFoeOk); if (!live.length) return null;
    const def = typeof cardShapeDef === "function" ? cardShapeDef(f, kind, id) : null, aimK = kind === "walk" ? "tile" : def ? cardShapeAim(def) : "foe";
    const sq = t => t && t.tile && Number.isFinite(t.x) && Number.isFinite(t.y) ? cardHex(t.x, t.y) : null;
    if (kind === "walk") { const t = sq(target); if (!t) return null; const on = live.find(a => { const q = _cbSq(a); return cardHexKey(q[0], q[1]) === cardHexKey(t[0], t[1]); }); if (on) return _cbWalkOnTell(f, on); return _cb.lay && _cbStepPath(f, t[0], t[1]) ? { text: "MOVE HERE", ok: "now" } : { text: _cbHexMine(f, t) ? CB_HEX_MINE : "OUT OF ITS REACH", ok: "no" }; }
    let foe = live.indexOf(target) >= 0 ? target : null, aim = null;
    if (aimK === "tile") { const h = sq(target); aim = h ? { x: h[0], y: h[1], tile: true } : null; }
    if (aimK === "foe" && !foe) return null;   /* (over no enemy: nothing said; let go there, it takes the nearest, as before) */
    if (aimK === "tile" && !aim) { if (!foe) return null; const q = _cbSq(foe), h = cardHex(q[0], q[1]); aim = { x: h[0], y: h[1], tile: true }; }
    if (aimK === "foe") aim = foe;
    const reachT = aimK === "tile" ? aim : foe;
    if (kind !== "ult" && _cb.lay && aimK !== "any" && !_cbCanHit(f, reachT, kind, id)) { const wp = _cbWalkPath(f, reachT, kind, id);
        return wp ? { text: CB_TOO_FAR, ok: "walk" } : { text: "NO WAY THROUGH", ok: "no" }; }
    const S = def && _cb.lay && typeof cardShapeFor === "function" ? cardShapeFor(f, kind, id, aimK === "any" ? null : aim) : null;
    if (S && !S.ok) return { text: S.why || "NOTHING TO HIT", ok: "no" };
    { const mt = kind === "move" && typeof metalClockTell === "function" ? metalClockTell(id) : null; if (mt) return mt; }   // (the METAL line's: js/metalmoves.js)
    { const rt = kind === "move" && typeof rockClockTell === "function" ? rockClockTell(id) : null; if (rt) return rt; }   // (the ROCK line's: js/rockmoves.js)
    { const gt = kind === "move" && typeof groundClockTell === "function" ? groundClockTell(id) : null; if (gt) return gt; }   // (ADOBE's BOULDER, DUST FEELER's TUNNEL: js/groundmoves.js)
    const ct = chanceP ? 0 : _cbChargeTurns(f, kind, id);
    if (ct > 0) return { text: "CHARGES \u00b7 LANDS IN " + ct + (ct === 1 ? " TURN" : " TURNS"), ok: "later" };
    if (foe && foe._cbBlock) return { text: chanceP && chanceP.breaks ? "HITS NOW \u00b7 BREAKS ITS BLOCK" : "HITS NOW \u00b7 IT BLOCKS: HALF", ok: "now" };
    if (f._cbFocus > 1) return { text: "HITS NOW \u00b7 FOCUSED: TWICE", ok: "now" };   // (ENEMIES BLOCK TOO)
    return { text: "HITS NOW", ok: "now" };
}
// A MOVE OVER AN ENEMY SAYS WHAT LETTING GO DOES (2026-12-28): its basic attack's own words, ATTACKS \u00b7 HITS NOW, TOO FAR: WALKS CLOSER, or why it would be refused (NEEDS 1 ENERGY \u00b7 HAS 0). Till then OUT OF ITS REACH stood
// there in red over every enemy, for no one walks onto a hex another stands on, though letting go did attack it
function _cbWalkOnTell(f, foe) {
    if (_cb.acted.has(f) && !_cbSecondOk(f)) return { text: _cbTurnSay(f), ok: "no" };
    if (cardBattleEnergyOn() && cardBattleCost(f, "basic", null) > _cbEnCount(f) + _cbEnHandCount("basic")) return { text: _cbEnWhy(f, "basic", null), ok: "no" };
    if (CARD_BATTLE.typed) { const W = _cbModsWaiting(f), k = Object.keys(W).find(q => q !== "basic"); if (k && !W.basic && _cbLastThing(f)) return { text: _cbModsSay(W, k) + " \u00b7 USE THAT ATTACK, OR UNDO", ok: "no" }; }
    { const c = cardBattleCards(f).find(x => x.kind === "basic"); if (c && !c.ready && !(c.queued && _cbSecondOk(f))) return { text: c.why || "IT CANNOT ATTACK NOW", ok: "no" }; }
    const P = cardBattlePreview(f, "basic", null, foe); return P ? P.ok === "no" || P.ok === "walk" ? P : { text: "ATTACKS \u00b7 " + P.text, ok: P.ok } : null;
}
const CARD_BATTLE_TELL = { now: "#3dffb0", later: "#ffe733", walk: "#7fd4ff", no: "#ff5a5a" };   // the word's colour for each (agent's choice, provisional)
function _cbTellShow(D, ev) {
    let P = null; try { P = D.aim ? cardBattlePreview(D.f, D.kind, D.id, D.aim === true ? null : D.aim) : null; } catch (e) { P = null; }
    { const mk = D.cold || D.frz ? null : _cbModAt(D, ev); if (mk) P = { text: CARD_CHANCE[D.id].name + " \u2192 ON ITS " + _CB_ON_WORDS[mk.on], ok: "now" }; }   // (CARD TYPES: over an attack card, it goes on that attack)
    if (!P && D.kind !== "energy" && typeof player !== "undefined" && D.f === player && cardBattleDeckOn() && !_cbOverBand(ev)) P = { text: "DROP IT ON ONE OF YOURS", ok: "no" };   // (a tactic card from your column over the fight: rule 13a)
    if (D.onto && D.ontoWhy) P = { text: D.ontoWhy, ok: "no" };   // (the follower it is over cannot take it: why, in red as its plate and hex)
    { const fz = typeof freezeTell === "function" ? freezeTell(D) : null; if (fz) P = fz; }   // (FREEZE: js/freeze.js)
    if (D.ghost) P = null;   // (THE CREATURE OVER THE ENERGY says it itself: js/battleui.js)
    { const cw = typeof cardFanCostWords === "function" ? cardFanCostWords(D) : ""; let ce = D.costEl;   // (THE COST, LIT: what it would take and from where, under the line, js/cardfan.js)
      if (cw && !ce && typeof document !== "undefined") { ce = D.costEl = document.createElement("div"); ce.className = "cb-cost"; (_cbEls.scr || document.body).appendChild(ce); }
      if (ce) { ce.style.display = cw ? "" : "none"; if (cw) { if (ce.textContent !== cw) ce.textContent = cw; ce.style.left = _cbTellX(ce, ev.clientX) + "px"; ce.style.top = (ev.clientY - D.dy * 2 - (CARD_BATTLE.dragUp || 0) - (D.ball ? 32 : 4)) + "px"; } } }   // (over a spark ball, not on it)
    let el = D.tell; if (!P) { if (el) el.style.display = "none"; D.tellP = null; return; }
    if (!el && typeof document !== "undefined") { el = D.tell = document.createElement("div"); el.className = "cb-tell"; (_cbEls.scr || document.body).appendChild(el); }
    if (!el) return; D.tellP = P;
    if (el.textContent !== P.text) el.textContent = P.text; el.style.display = ""; el.style.setProperty && el.style.setProperty("--t", CARD_BATTLE_TELL[P.ok] || "#fff");
    el.style.left = _cbTellX(el, ev.clientX) + "px"; el.style.top = (ev.clientY - D.dy * 2 - (CARD_BATTLE.dragUp || 0) - (!D.ball ? 8 : D.costEl && D.costEl.style.display !== "none" ? 36 : 10) - (D.held && P.ok === "now" && !D.foe && instinctTellNow() ? 46 : 0)) + "px";   // (over the "!" or "?" of the creature in hand)
}
function _cbTellX(el, x) { const w = el.offsetWidth || 0, W = typeof innerWidth === "number" ? innerWidth : 1024; return w ? Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x)) : x; }   // (its middle over the finger, kept on the screen: over the squad's plates at the left edge it was cut, 2026-12-19)
// THE FOLLOWER A CARD GOES ONTO, LIT (the owner, 2026-12-18: "whenever you're applying the cards, like modify and everything, or the energy cards to the followers [...] you move the card
// over to the creature tile or the creature roster menu tab, and that creature tab or tile lights up, indicating that it will be applied to it"; asked: "Plate and hex together", "Light up red"):
// while a card that goes on one of yours is dragged (an energy card, a tactic card, a MODIFY card over an attack card, a cube's option or Conduit card aimed at an ally), the follower it would go
// onto has its plate on the squad's column (.cf-chip, .cb-chip) and its hex on the floor (js/cardshapes.js _csDrawOnto) lit together: gold when it can take the card, red when it cannot (the
// line over the card says why). The look the agent's, provisional.
function _cbChipAlly(ev) {   // the follower whose plate is under the finger, or null (no fallback to the one shown)
    const d = typeof document !== "undefined" && document.elementFromPoint ? document.elementFromPoint(ev.clientX, ev.clientY) : null, sq = _cb.squad || [];
    const ch = d && d.closest ? d.closest(".cf-chip[data-i], .cb-chip[data-i], .un-pop-unit[data-i]") : null; if (!ch) return null;   /* (or its portfolio card, the roster away: js/battleui.js) */ const f = sq[+ch.getAttribute("data-i")]; return f && _cbConduitOk(f) ? f : null;
}
function _cbOntoOf(D, ev) {   // { f, why } the follower the dragged card would go onto, else null
    const T = (f, why) => f && _cbConduitOk(f) ? { f, why: why || null } : null;
    if (D.kind === "energy" || D.kind === "conduit") return T(D.ally && D.aim === D.ally ? D.ally : null);
    if (D.kind === "option") return D.ally && D.aim === D.ally ? T(D.ally) : null;
    if (D.kind !== "chance" || !cardBattleDeckOn()) return null;
    { const mk = _cbModAt(D, ev); if (mk) return T(mk.f); }   // (a MODIFY card over one of a follower's attack cards: that follower)
    let f = D.ally && D.aim === D.ally ? D.ally : null;
    if (!f && typeof player !== "undefined" && D.f !== player) { const C = CARD_CHANCE[D.id]; if (C && !C.target && !_cbOverBand(ev) && !(_cbDragFoe(ev) || _cbFoeOnTileAt(ev)) && _cbDragAlly(ev) === D.f) f = D.f; }   // (over its own follower on the floor: it plays it)
    if (!f) return null;
    const c = cardBattleCards(f).find(x => x.kind === "chance" && x.id === D.id && x.hand); return T(f, !c ? "NOT IN THE HAND" : c.ready ? null : (c.why || c.st || "NOT NOW"));
}
function _cbOntoSet(D, ev) { let o = null; try { o = D.cold || D.frz ? null : _cbOntoOf(D, ev); } catch (e) { o = null; } D.onto = o ? o.f : null; D.ontoWhy = o ? o.why : null; _cbOntoMark(D.onto, !D.ontoWhy); }
let _cbOntoK = null;   // the plate lit now (its follower and gold or red), so the page is touched only when it changes
function _cbOntoMark(f, ok) {
    const k = f ? (_cb.squad || []).indexOf(f) + (ok ? "+" : "-") : null; if (k === null && _cbOntoK === null) return; _cbOntoK = k; if (typeof document === "undefined" || !document.querySelectorAll) return;   // (done again on each move while one is lit: the fan may have been made anew under it)
    for (const el of document.querySelectorAll(".cb-onto, .cb-onto-no")) { el.classList.remove("cb-onto"); el.classList.remove("cb-onto-no"); }
    if (!f) return; const i = (_cb.squad || []).indexOf(f); if (i < 0) return;
    for (const el of document.querySelectorAll('.cf-chip[data-i="' + i + '"], .cb-chip[data-i="' + i + '"], .un-pop-unit[data-i="' + i + '"]')) el.classList.add(ok ? "cb-onto" : "cb-onto-no");
}
// THE BANK IS EASY TO HIT (the owner, 2026-12-28, from a game: "It literally just took me 17 times to take an energy from my hand and put it into my bank. You need to make that easier."). Till then
// the bank took an energy only where the FINGER was let go inside its own strip (30 points tall on the uniform screen), while the energy in hand rides above the finger: held over the bank, the
// finger was some 70 points under it, and the drop missed. Now: the bank's place is its strip and, on the uniform screen, YOUR tile under it, with `storePad` points round them; and an energy is
// over it when the finger OR the energy in hand (its middle) is there. `wide` false: the finger is on one of yours, which takes the energy as ever, so only the bank's own strip counts.
function _cbOverStore(ev, wide) {
    const doc = typeof document !== "undefined" ? document : null, b = doc && doc.getElementById ? doc.getElementById("cbBank") : null, r = b && !b.hidden && b.getBoundingClientRect ? b.getBoundingClientRect() : null; if (!r || !(r.width > 0)) return false;
    if (wide === false) return ev.clientX >= r.left - 10 && ev.clientX <= r.right + 10 && ev.clientY >= r.top - 12 && ev.clientY <= r.bottom + 10;
    let L = r.left, T = r.top, R = r.right, B = r.bottom; const you = typeof uniformOn === "function" && uniformOn() && doc.querySelector ? doc.querySelector("#cbFan .cf-chip[data-you]") : null, q = you && you.getBoundingClientRect ? you.getBoundingClientRect() : null;
    if (q && q.width > 0) { L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
    const m = CARD_BATTLE.storePad, inZ = (x, y) => x >= L - m && x <= R + m && y >= T - m && y <= B + m; if (inZ(ev.clientX, ev.clientY)) return true;
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null, g = D && D.g && D.g.getBoundingClientRect ? D.g.getBoundingClientRect() : null; return !!g && g.width > 0 && inZ(g.left + g.width / 2, g.top + g.height / 2);
}
function cardBattleOnto() { const D = _cbDrag; return D && D.onto ? { f: D.onto, ok: !D.ontoWhy, why: D.ontoWhy || null } : null; }   // (js/cardshapes.js draws its hex; the tests read it)
// THE CREATURE PICKED UP (the owner, 2026-12-26: "for the movement, you actually pick up the character model either from your hand cards or the movement card, or by picking up the creature and dragging
// him"): while a MOVE is dragged over the fight, from its MOVE card, its plate or the creature itself on the floor, what follows the finger is the creature's own 3D body, lifted off its hex
// (view3d/gameview.js heldAt); over the hand it is the ball or the plate's picture, as before. Let go, it goes back to its hex (the round plays the walk) and its glass copy stays on the hex chosen (THE MOVE
// PREVIEW). Only where the 3D view draws its body. { u, x, y }: whom, and the point of the floor under the finger now; null when no one is held
function _cbHoldSet(D, ev) {
    const V = D.kind === "walk" && !_cbOverBand(ev) && typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.holds === "function" ? VIEW3D.view : null, on = !!V && typeof toCanvas === "function" && V.holds(D.f);
    D.at = on ? toCanvas(ev.clientX, ev.clientY) : null; if (D.held !== on) { D.held = on; D.g.style.visibility = on ? "hidden" : ""; }
}
function cardBattleHeld() {
    const D = _cbDrag; if (!D || !D.at || !D.held || typeof _csFloorAt !== "function" || typeof VIEW3D === "undefined" || !VIEW3D.view) return null;
    const w = _csFloorAt([D.f.x, D.f.y], D.at[0], D.at[1], (x, y, L) => VIEW3D.view.screenNow(x, y, L)); return w && Number.isFinite(w[0]) && Number.isFinite(w[1]) ? { u: D.f, x: w[0], y: w[1] } : null;   // (reckoned as it is drawn: the camera may still be moving)
}
function _cbDragMove(ev) {
    const D = _cbDrag; if (!D || (D.pid !== undefined && ev.pointerId !== D.pid)) return; ev.preventDefault(); ev.stopPropagation();
    D.g.style.left = (ev.clientX - D.dx) + "px"; D.g.style.top = (ev.clientY - D.dy - (D.up || 0)) + "px";   /* (it rides just above the finger: the enemy and its lit square under the finger stay in sight) */ D.g.style.width = (D.dx * 2) + "px"; D.g.style.height = (D.dy * 2) + "px";
    { const was = D.aim; D.aim = _cbDragAim(D, ev); if (typeof sfx === "function") { if (!D.heard && (D.sx === undefined || Math.hypot(ev.clientX - D.sx, ev.clientY - D.sy) > 8)) { D.heard = true; sfx("lift"); } else if (D.heard && D.aim && D.aim !== was && D.aim.maxHealth) sfx("over"); } }   // (js/sfx.js: picked up; over a creature it can go on. The floor's hexes are silent: a MOVE crosses many)
    D.g.classList.toggle("on", !!D.aim);   // (its squares are lit while it is over the fight: js/cardshapes.js cardShapeDraw)
    if (D.fz > 0 || (D.g.querySelector && D.g.querySelector(".fz-held"))) freezeDrag(D);   // (it frosts over as it nears the ice: js/freeze.js)
    if (D.kind === "chance" && !D.cold && !D.frz && typeof cardFanTargets === "function") { const o = _cbOverBand(ev) ? _cbChipAlly(ev) : (_cbDragFoe(ev) || _cbFoeOnTileAt(ev)) ? null : _cbDragAlly(ev); if (o) cardFanTargets(o); }   // (A MODIFY CARD'S ATTACKS: those of the follower it is held over rise, to be let go on: js/cardfan.js)
    if (D.kind === "energy" && !D.bank && typeof document !== "undefined" && document.getElementById) { const B = document.getElementById("cbBank"); if (B && B.classList) B.classList.toggle("un-over", cardBattleStoreOn() && !D.ghost && _cbOverStore(ev, !(D.aim && D.aim !== true))); }   // (THE BANK IS EASY TO HIT: lit brighter where letting go stores it)
    _cbHoldSet(D, ev);   // (a MOVE: the creature itself in hand)
    _cbOntoSet(D, ev);   // (the follower it would go onto: its plate and its hex lit, gold or red)
    _cbTellShow(D, ev);   // (what letting go here does, said over the card)
}
// what is let go is heard (js/sfx.js): what it did, "not allowed" when a line said why not, or its going back
function _cbDragEnd(ev) {
    const D = _cbDrag, was = _cb.say; let h = null; _cbDragDrop(ev, (id, did) => { h = did ? id : _cb.say !== was ? "deny" : ""; });
    if (D && !_cbDrag && D.heard && typeof sfx === "function") sfx(h === null ? "back" : h);   // ("": it asked something first)
}
function _cbDragDrop(ev, hear) {
    const D = _cbDrag; if (!D || (D.pid !== undefined && ev.pointerId !== D.pid)) return; ev.preventDefault(); ev.stopPropagation();
    const aim = _cbDragAim(D, ev), off = !_cbOverBand(ev), mk = D.cold || D.frz ? null : _cbModAt(D, ev);   // (read before the hand comes back up: a MODIFY card's raised attack cards go with it, js/cardfan.js cardFanTargets)
    const other = D.kind === "block" && off ? _cbDragAlly(ev) : null;
    const st = D.kind === "energy" && !D.ghost && cardBattleStoreOn() ? _cbOverStore(ev, !(aim && aim !== true)) : null;   // (THE ENERGY BANK AS STORAGE: let go on the bank, or a gem of it let go over the hand)
    if (D.kind === "energy" && D.ghost && typeof uniGhoTake === "function") uniGhoTake(D.ghost);
    _cbDragCancel(); if (D.frz) { hear("freeze", freezeDo(D.id)); return; } if (D.cold) return;   // (FREEZE: let go in the slot; a card lifted for the ice alone, let go elsewhere, goes back)
    if (D.kind === "energy" && st !== null) { if (!D.bank && st) { hear("energy", cardBattleStoreIn(D.id)); return; } if (D.bank && !st && !(aim && aim !== true) && !off) { hear("energy", cardBattleStoreOut(D.id)); return; } if (D.bank && st) return; }
    if (D.kind === "energy") { if (aim && aim !== true) hear("energy", cardBattleAttach(D.id, aim, D.bank ? "bank" : null)); return; }   // (ENERGY IN THE HAND: placed on the one it was let go on; elsewhere, nothing)
    if (D.kind === "option") { if (off && typeof player !== "undefined") hear("modify", cardBattlePlay(player, "option", D.id, aim === true ? null : aim)); return; }   // (THE CUBE'S OPTIONS: the cube plays it, on the enemy or the one of yours it was let go on, or anywhere)
    if (D.kind === "shuffle" && cardBattleDeckOn()) { if (off) hear("modify", cardBattleShuffle()); return; }   // (SHUFFLE, nobody's card: let go anywhere over the fight)
    if (D.kind === "team" && cardBattleDeckOn()) { if (off) hear("modify", cardBattleTeam(D.id, aim && aim !== true ? aim : null)); return; }   // (CASH OUT: on the one it was let go on)   // (A TEAM CARD: the cube plays it, let go anywhere over the fight)
    if (mk) { hear("modify", cardBattleModify(mk.f, D.id, mk.on)); return; }   // (CARD TYPES: a MODIFY card let go on one of a follower's attack cards: on that attack)
    if (D.ally && aim === D.ally && (D.ally !== D.f || D.kind === "chance")) { hear("modify", cardBattlePlay(D.ally, D.kind, D.id, null)); return; }   // (a tactic card on the shown one's own plate: _cbDragAim)   // (THE DECK: a tactic card let go on another of yours: that one plays it, on the nearest enemy)
    if (typeof player !== "undefined" && D.f === player && cardBattleDeckOn()) return;   // (from your own column: let go anywhere else, nothing; rule 13a)
    // A MOVE ONTO AN ENEMY IS ITS BASIC ATTACK (the owner, 2026-12-28: "You gotta make it where if you decide to move to where the enemy creature is intentionally, you just do the basic attack on it."):
    // a creature's MOVE let go on the hex an enemy stands on (dragged there, or tapped there with the creature picked: cardBattlePressUp) is its basic attack order on that enemy, by the basic
    // attack's own rules (in reach it strikes; out of reach it walks toward it, as that order always has; with no energy for it, said). Till then the hex was shown red and nothing was ordered.
    // A BLOCK LET GO ON ANOTHER OF YOURS (the novice's play test, 2027-01-02: he dropped it on his Technician and the Brawler, whose card it was, blocked): refused, and said. The words the agent's, PROVISIONAL
    if (other && other !== D.f && other.isFollower) { const nm = typeof unitTypeLabel === "function" ? unitTypeLabel : () => "IT"; _cb.say = { text: "THIS BLOCK IS " + nm(D.f) + "'S \u00b7 TAP " + nm(other) + " FOR ITS OWN", until: _cbF() + 150 }; _cbRefresh(); return; }
    if (D.kind === "walk" && D.foe && off) { hear("modify", cardBattlePlay(D.f, "basic", null, D.foe)); return; }
    if (off || D.kind === "pass") hear(D.kind === "walk" || D.kind === "pass" ? "lower" : "modify", cardBattlePlay(D.f, D.kind, D.id, aim === true ? null : aim));   // (let go over the fight: on what is under it, else the nearest enemy to the follower: §11.4; HOLD FIRE, §2.66, is played by a tap too)
    if (off && D.kind === "walk" && aim && aim.tile && _cb.orders.some(o => o.f === D.f && o.kind === "walk")) { const h = cardHex(aim.x, aim.y); _cbITellLeft(D.f, h[0], h[1]); }   // (its "!" or "?" a moment more)
}
CARD_BATTLE.fit.wait = 30;   // THE FIELD HOLDS STILL AFTER A DRAG (2026-12-28; frames): the hand takes a moment to slide back up, and the fit, asked at once, took the cards' low tops for the open screen's foot: the fight slid most of a hex down the screen and back up after every card or creature let go, under the next tap. It is asked again when the hand is home
function _cbDragCancel() { const D = _cbDrag; if (!D) return; _cbDrag = null; _cbOntoMark(null, true); _cb.fitWait = _cbF() + CARD_BATTLE.fit.wait; _cb.openAt = null; if (typeof document !== "undefined" && document.getElementById) { const B = document.getElementById("cbBank"); if (B && B.classList) B.classList.remove("un-over"); }
    if (typeof window !== "undefined" && window.removeEventListener) { window.removeEventListener("pointermove", _cbDragMove, true); window.removeEventListener("pointerup", _cbDragEnd, true); window.removeEventListener("pointercancel", _cbDragCancel, true); } if (D.g && D.g.remove) D.g.remove(); if (D.tell && D.tell.remove) D.tell.remove(); if (D.costEl && D.costEl.remove) D.costEl.remove(); if (D.card && D.card.classList) D.card.classList.remove("lifted"); if (typeof cardFanDragged === "function") cardFanDragged(); }   // (the hand back up: js/cardfan.js)
// the cube's picture in its column's head: its monitor face in its class's colour (a small glyph: the 3D cube itself stands in the fight)
function _cbYouThumb(cv, col) {
    const g = cv.getContext && cv.getContext("2d"); if (!g) return; const w = cv.width, h = cv.height; g.clearRect(0, 0, w, h);
    g.fillStyle = "#0b1226"; g.strokeStyle = col || "#ffb347"; g.lineWidth = 3; g.beginPath(); if (g.roundRect) g.roundRect(w * 0.14, h * 0.16, w * 0.72, h * 0.6, 6); else g.rect(w * 0.14, h * 0.16, w * 0.72, h * 0.6); g.fill(); g.stroke();
    g.fillStyle = "#3dffb0"; g.fillRect(w * 0.28, h * 0.42, w * 0.16, h * 0.07); g.fillRect(w * 0.56, h * 0.42, w * 0.16, h * 0.07);   // (its two eyes)
    g.fillStyle = col || "#ffb347"; g.fillRect(w * 0.4, h * 0.78, w * 0.2, h * 0.08);   // (its neck)
}
function cardBattleReset() { if (typeof snareEnd === "function") snareEnd(); if (typeof diceShowEnd === "function") diceShowEnd(); if (typeof diceBattleEnd === "function") diceBattleEnd(); if (typeof passivesClear === "function") passivesClear(); _cb.big = null; _cb.sel = null; _cb.peek = null; if (_cbPress && _cbPress.timer && typeof clearTimeout === "function") clearTimeout(_cbPress.timer); _cbPress = null; if (typeof battleStageLeave === "function") battleStageLeave(true); _cbSpeedClear(); _cb.res = null; _cb.fights = (_cb.fights || 0) + 1; _cb.conduitPick = null; _cbBlockClear(); _cbFocusClear(); _cbFoeBlockClear(); if (_cb.decks) _cb.decks.clear(); _cb.intro = null; _cb.youActed = false; _cb.shooting = false; _cb.serums = []; _cb.snap = false; if (typeof cardShapeStays === "function") cardShapeStays("end"); if (typeof cardUltEnd === "function") cardUltEnd(); _cbActEnd(); _cb.turn = null; _cb.pushQ = []; _cb.grudge = new Map(); _cb.cd.clear(); _cb.round = 0; if (_cb.acted) _cb.acted.clear(); if (_cb.charge) _cb.charge.clear(); _cb.slots = new Map(); _cb.lay = null; _cb.squad = null; _cb.out = new Set(); _cb.phase = "off"; _cb.foes = []; _cb.k = 0; _cb.black = 0; _cb.target = null; _cbDom(); }
