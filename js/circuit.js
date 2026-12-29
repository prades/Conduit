// ─────────────────────────────────────────────────────────
//  THE CIRCUIT: robots across the facility that send out follower forms (docs/FACILITY-CIRCUIT.md)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-04: "I kind of want to make my game kind of like Yu-Gi-Oh! Battle City, where inside the facility you can go and battle different things to power up and earn packs and powerful
// cards [...] there's going to be different types of robots, and that will stand alone without any creatures. And whenever you challenge them, either 2 or 3 creatures will pop out, or maybe just 1
// creature, and the player battles that player." Then, of the agent's options: its creatures are FOLLOWER FORMS; only they fight, the robot stands back; a loss costs nothing; "Start now, but inside
// the new hexagon tile map"; "Real forms, properly"; its look the CARRIER, "All Carriers, each in its style's colour" (view3d/robot.js).
// THE STAGES (docs/FACILITY-CIRCUIT.md §4). Built here:
//   R1 · THE ROBOTS' SIDE   a robot's form is a follower of the red side (circuitRival): made by the game's own maker and levelling, then taken out of every list of yours (it is never in
//                           `followers`, which the game keeps to your side every frame, so no save, roster, party or card sees it), its energy cards of its element in its slots. Your squad's
//                           search for an enemy (js/npc.js) and the card battle's gate (js/cardbattle.js _cbFoeOk) take it in; your attacks already reach the red side (js/helpers.js isEnemyUnit).
//                           THE SIDE THAT ACTS (js/helpers.js sideAct): what the next stage's own attacks run under.
//   R2 · THE CHALLENGE      Carriers stand on the hexagon floor (only with ?hexfloor); a tap on one asks CHALLENGE?; challenged, its forms pop out in front of it (its capsules going dark) and
//                           a card battle begins. WON (every form down): a booster pack opened free, the robot beaten. LOST or RUN: its forms go back into it, nothing lost.
//                           Its forms take no turn yet (R3: their attacks on your squad): their turn passes, said WAITS.
//                           THE CARD MARKET (docs/CARD-MARKET.md, js/cardmarket.js): a robot's side is its forms, rated BY FORM as yours are (the owner, 2026-12-11: "The card market
//                           rates by form"), and the robot itself: its rating and record on its CHALLENGE? card.
//   EGGS (the owner, 2026-12-06: "the carriers [...] have only egg followers"; FACILITY-CIRCUIT.md §0): in the Circuit's tutorial a Carrier sends out eggs (circuitRivalEgg), as many and at the
//                           level the tutorial asks (circuitLineup, js/circuittutorial.js circuitTutorialLineup); one may be evolved mid-fight by an energy card it plays (circuitRivalEvolve,
//                           paid in js/circuitcards.js); beaten in its match, it gives you one of its eggs (circuitTutorialRobotLost) and waits for your choice (circuitTutorialHoldsRobot).
//   A WIN'S EGG (the owner, 2026-12-13: "the carriers need to reward followers"; "Followers, under 3", "All Carriers", "Your squad's average"): outside the tutorial, any Carrier beaten while you
//                           own fewer than three followers gives you one of its eggs, your choice of class, at your followers' average level (circuitEggWon); it waits for your choice.
// Every number, place, form and level here is the agent's, provisional.

const CIRCUIT = {
    // THE ROBOTS (the agent's draft: docs/FACILITY-CIRCUIT.md §2.7): its style (an element: its colour and its forms'), what it sends out, at what level, where (`toward`: which way from your
    // start on the hexagon floor it stands, the open tile nearest `dist` tiles that way with room round it)
    robots: [
        // `area`: the part of the hexagon floor it hangs out in (the owner, 2026-12-06: "the carriers are movable. They move around and hang out around the server room and the experiment lab";
        // (Toasty and the Ice Carrier till 2026-12-29; every Carrier is the Main Hallway's since: CIRCUIT.hall)
        // "Fire: Server Room"; of the tutorial's Main Hallway: "it starts in the server room and hang out there forever"), tools/hexfloor.js `zones`; `toward`/`dist` only where the area is missing
        { id: "carrier_fire", style: "fire", name: "TOASTY", forms: ["quillstone"], level: 4, toward: [1, 0.15], dist: 6, area: "lab_hallway", hall: true, more: ["embercowl", "thermite"], grow: [1, 2, 2, 3] },   // TOASTY (the owner, 2026-12-23: first redesign robot, the fire carrier, a feisty hovering toaster, v2 by the evening interview; redo his lines too): the id stays carrier_fire (saves, decks, prizes untouched); the look is view3d/robot.js view3dToasty, his lines below. (`more`, `grow`: its stages 2 to 4, CIRCUIT.solo below)
        { id: "carrier_ice", style: "ice", name: "ICE CARRIER", forms: ["maw", "rimestar"], level: 6, toward: [-1, -0.2], dist: 7, area: "lab_hallway", hall: true, more: ["igloo"], grow: [2, 2, 3, 3] },
        // BRAK, the GROUND robot (docs/GROUND-LINE.md §5.9; the owner, 2026-12-13: "GROUND: yes, a new one", its name "Brak", "GROUND robot: the Underground", "GROUND robot: all three", "GROUND robot:
        // quake"): DUSTJAW, ADOBE and DUST FEELER; `room`: a room of the floor it keeps to (its own cells, not a sketch's area), `near` a buried spot of DUST FEELER's it stands by (js/groundmoves.js
        // GROUND_CACHES), never on it; `prize`: a GROUND egg for its first defeat in a save (circuitEggPrize). Its level the agent's, provisional ("a little above the Ice Carrier's 6")
        { id: "brak", style: "ground", name: "BRAK", forms: ["dustjaw", "adobe", "dustfeeler"], level: 7, toward: [0, 1], dist: 7, room: "sd_sw_storage", near: "bur_underground", prize: { egg: "ground" } },
        // SUDS, the WATER robot (the owner, 2026-12-23: "add the water robot in the purification chamber area of the sewers and you can battle him and he'll give you a water energy card.
        // And unlock the water energy in the shop. And card packs"; then: he is "purifying the water and making sure the water stays pure because he wants to make sure that the wildlife
        // survives and he ask you to collect some different types of insects"): HYDRA STONE, TIDESTRIDER and DIVEPOD at Brak's level 7, keeping to the Purification Chamber (`room`, as
        // Brak keeps to Southwest Storage); a win gives a water energy card and the first unlocks WATER in the shop and packs (circuitWaterUnlock); his insect quest is below
        // (CIRCUIT_INSECTS). His name, level and lines are the agent's, PROVISIONAL, in Toasty's spirit; his look is view3d/robot.js view3dSuds (a yellow submarine since 2026-12-26; the Dec 22 axolotl submersible before).
        { id: "suds", style: "water", name: "SUDS", forms: ["hydrastone", "tidestrider", "divepod"], level: 7, toward: [0, 1], dist: 7, room: "sd_purification" },
        // GRAVEL, the ROCK robot (docs/ROCK-LINE.md §9; the owner, 2026-12-26: "Create the rock type carrier in the underground he gives you rock and unlocks it for you"; asked, each naming him:
        // "Gravel", "a ROCK egg", "charges and chews", "a body of his own"): GRINDSTONE, CAPSTONE and AMBERLASH; `prize`: a ROCK egg for his first defeat in a save, ROCK's cards found from then on
        // (js/config.js `hadFound`), as Brak's GROUND. His room (East Rubble), level (Brak's and SUDS's 7) and lines: the agent's, PROVISIONAL. His look: view3d/robot.js view3dGravel
        { id: "gravel", style: "rock", name: "GRAVEL", forms: ["grindstone", "capstone", "amberlash"], level: 7, toward: [0, 1], dist: 7, room: "sd_east_rubble", prize: { egg: "rock" } },
        // SIR SALVAGE, the METAL robot (docs/METAL-LINE.md §7; the owner, 2026-12-28: a knight in mismatched armour he collected, "near Brak", who loses graciously; "SIR SALVAGE: METAL egg, first win"; "METAL cards:
        // after you beat him"; "SIR SALVAGE: after 2 wins", his longer, defensive game: js/circuitcards.js CIRCUIT_PLAY.metal): DEADWEIGHT, SILVERHOOD and ACCELERATOR BUG; `prize`: a METAL egg for his first defeat
        // in a save, METAL's cards found from then on (js/config.js `cardsWait`). His spot (the west side of The Underground's square, the room next to Brak's: Southwest Storage has open floor for one robot), level
        // (Brak's 7) and lines: the agent's, PROVISIONAL. His look: view3d/salvagebot.js
        { id: "salvage", style: "metal", name: "SIR SALVAGE", forms: ["deadweight", "silverhood", "acceleratorbug"], level: 7, toward: [0, 1], dist: 7, room: "sd_sw_plaza", prize: { egg: "metal" } },
        // OUT OF OFFICE, BLOOM'S robot (docs/CONVERSION.md §15; the owner, 2026-12-28 and 29: a hula dancer hologram on a floating projector with a lei round it, "Just hanging out" in the Casino, dancing in one
        // spot a while, then drifting to another; "OUT OF OFFICE: level 7"; WARDEN, js/circuitcards.js CIRCUIT_PLAY.blossom): SUNDEW, THORNWHIP and STONEPETAL. `prize`: a BLOOM egg for her first defeat in a save,
        // or, "OUT OF OFFICE: shards instead", `shards` where the save has BLOOM already (circuitEggPrize); `wait`: how long she dances in one spot, in frames. The shards, the wait and her lines: the agent's, PROVISIONAL. Her look: view3d/hulabot.js
        { id: "outofoffice", style: "blossom", name: "OUT OF OFFICE", forms: ["sundew", "shrub", "coralcrab"], level: 7, toward: [0, 1], dist: 7, room: "sd_nw_gallery", wait: [900, 1500], prize: { egg: "blossom", shards: 60 } },
        // IN THE MAIN HALLWAY SINCE 2026-12-29, two at a time (CIRCUIT.hall); `rim` now only marks these four, who share a stage, and their order. Till then:
        // THE ARENA'S ROBOTS, THE BASIC TIER (the owner, 2026-12-18: "create a basic tier of interactable, duelable robots within the circuit and arena."; asked: "One per missing element",
        // "Arena rim, they roam", "Scalable they get tougher decks as you beat them until they get final deck form 4 stages"; docs/FACILITY-CIRCUIT.md §2.12): four Carriers, one for each element
        // that had no robot and has its forms (core BULWARK, toxic BLIGHT, electric CHANNELER, flux TRICKSTER, §2.8's approved styles; water and blossom have theirs in The Underground: SUDS, OUT OF OFFICE). `rim`: it roams the
        // rim of the arena's bowl (its place in the ring's order); `forms`: its three, of which a stage sends out the first so many (CIRCUIT.arena.forms), a Brawler, a Mage, a Technician, each
        // element's own; `level` only its stage 1's (a stage's level: CIRCUIT.arena.levels). Their names in the Carriers' pattern; which form of an element and their order: the agent's, PROVISIONAL
        { id: "carrier_core", style: "core", name: "CORE CARRIER", forms: ["jellyram", "hornshell", "hammerslug"], level: 4, toward: [0, 1], dist: 0, area: "lab_hallway", hall: true, rim: 0 },
        { id: "carrier_toxic", style: "toxic", name: "TOXIC CARRIER", forms: ["seeper", "rotshard", "blightspider"], level: 4, toward: [0, 1], dist: 0, area: "lab_hallway", hall: true, rim: 1 },
        { id: "carrier_electric", style: "electric", name: "ELECTRIC CARRIER", forms: ["electroskink", "thunderhead", "hovershell"], level: 4, toward: [0, 1], dist: 0, area: "lab_hallway", hall: true, rim: 2 },
        { id: "carrier_flux", style: "flux", name: "FLUX CARRIER", forms: ["mimic", "voidstar", "gooproxy"], level: 4, toward: [0, 1], dist: 0, area: "lab_hallway", hall: true, rim: 3 },
    ],
    // THE ARENA'S FOUR STAGES (the owner, 2026-12-18: "Scalable they get tougher decks as you beat them until they get final deck form 4 stages"; what changes: "Tougher deck", "Higher level",
    // "More forms"; when: "When you beat all four", all move up together, stage 4 the last; "By stage: 10/20/30/40" shards on every win, provisional until the crowd's purse is built).
    // `forms` and `levels`: how many forms a robot sends out and at what level, by stage (THE AGENT'S, PROVISIONAL: a ladder beside the Fire Carrier's one form at level 4, the Ice Carrier's two
    // at 6 and Brak's three at 7); its deck by stage: js/circuitcards.js CIRCUIT_DECKS.
    // (They roamed the rim of the arena's bowl till 2026-12-29: the Main Hallway's since, CIRCUIT.hall.)
    // THE ROBOTS' REWARDS AND EVERY ROBOT'S STAGES (the owner, 2026-12-18: "So, no, I don't think the carriers should give followers or eggs. They can give maybe an energy card of their type and say
    // something like, encourage you to try out my element sometime. Yeah, they should definitely have stages. And maybe higher rewards you can get, cards of that type. Tactic cards, modify cards.";
    // asked: "No Carrier, tutorial kept"; "Every win"; "Stages 3 and 4 only"; "Each on its own"; docs/FACILITY-CIRCUIT.md §2.13):
    //   `solo`    the Fire Carrier, the Ice Carrier and Brak have four stages too, EACH ON ITS OWN: a win moves that robot up a stage, stage 4 stays. Stage 1 is what each was (its forms, level and
    //             deck); each stage after adds `level` to its forms' level, cards to its deck (js/circuitcards.js CIRCUIT_DECKS `stages`) and, where it has fewer than three forms, forms of its
    //             element (the robot's `more` and `grow`). Never in the Circuit's tutorial: its matches stay as they are. A win's shards by that robot's stage, as the arena's (`arena.shards`).
    //   `energy`  every win over a Carrier gives one energy card of its element, with its line (CIRCUIT.lines `energy`); Brak, no Carrier, the same once GROUND's cards are found in the save
    //   `prizes`  the first win over a robot at stage 3 gives a tactic card of its element, the first at stage 4 a MODIFY card of it (flux has no MODIFY card: another tactic card of flux; GROUND has
    //             no tactic card at all: Brak gives none), once a robot a stage, kept in the save. The picks, from its own deck where its element's card is in it: THE AGENT'S, PROVISIONAL
    // The levels, the added forms and the decks of stages 2 to 4, and the shards for these three: THE AGENT'S, PROVISIONAL.
    solo: { level: 2 },
    energy: { n: 1 },
    prizes: { carrier_fire: { 3: "on_a_roll", 4: "inferno_lash" }, carrier_ice: { 3: "mark", 4: "shatter_tc" }, carrier_core: { 3: "quake", 4: "elem_block" }, carrier_toxic: { 3: "contagion", 4: "corrode" },
        carrier_electric: { 3: "static_field", 4: "amped" }, carrier_flux: { 3: "void_pull", 4: "phase_swap_tc" }, suds: { 3: "undertow", 4: "riptide" }, outofoffice: { 3: "mend", 4: "bloom_burst" } },   // (SUDS's stage cards, the agent's picks from his own deck, PROVISIONAL)
    arena: { stages: 4, forms: [1, 2, 2, 3], levels: [4, 6, 8, 10], shards: [10, 20, 30, 40] },
    // THE CARRIERS COME AND GO (the owner, 2026-12-29: "these carrier guys are going to be only in the main hallway but only intermittently so there's gonna be a doorway back near the observatory tower and that
    // doorway is now going to be the entrance for these guys and they're gonna come out as you progress so once you beat the two that are out they'll they'll go in one one after another after you defeat them and
    // be replaced by the other one"): `out` of them in the Main Hallway at a time, by `line`; one you beat goes to the back of the line, in by the door, and the first still waiting comes out by it. After the last,
    // round again (each at its own stage, as before). `door`: the middle of the door (tiles) and the way it faces: on the west wall of the Way to the Observation Deck, the spot the owner circled on the plan (2026-12-29; not the hallway's own corner by the pool, which they crossed out); `stay`: how long a beaten one stays before it
    // goes (frames; and never while it talks, or its egg waits for you); `gap`: between one gone in and the next out; `pace`: tiles a frame. The order and every number: THE AGENT'S, PROVISIONAL
    // (the door's x, y and dir lie on the wall AS THE GAME DRAWS IT, snapped to half tiles, [1.5, 29.5] to [0.5, 32.5]: not on the plan's own line, which runs at another angle; tests/arenabots.js holds it there)
    hall: { area: "lab_hallway", out: 2, line: ["carrier_fire", "carrier_ice", "carrier_core", "carrier_toxic", "carrier_electric", "carrier_flux"], door: { x: 1.1, y: 30.7, dir: Math.atan2(1, 3), deep: 0.8, front: 1.9 }, stay: 210, gap: 130, pace: 0.05 },
    colours: { fire: "#ff8a3a", ice: "#7fd8ff", electric: "#ffe733", toxic: "#8cff5a", flux: "#c07bff", core: "#ffd27a", blossom: "#ff8fd0", water: "#4fb6ff", ground: "#d2a86e", rock: "#e89a2c", metal: "#7d93b8" },   // the style's colour (its band, eye, capsules)
    room: 2.4,              // tiles of open floor round a robot's spot
    reach: 6,               // how near you are to it for a tap to start the fight (tiles)
    // THE ROBOTS TALK FIRST (the owner, 2026-12-26: "make the other robots not directly challenge you but talk to you when you're near and ask if you click the dialogue box or click the robot the vs
    // page will go off and already lock you into a fight, you can wal away from him before this and the dialogue will go away"): within `near` tiles it stops, turns to you and asks (its line
    // `hello`, or `again` once you have fought); a tap on its words or on it is a yes (circuitChallenge: the VS bars, no way out); past `reach` its words go, and come back when you do. `near` the agent's, provisional
    ask: { near: 4, foot: "TAP TO FIGHT \u00b7 OR WALK AWAY" },
    talkLife: 180,          // ITS CHALLENGE LINE IN A CARD BATTLE, frames once typed (about 3 s; the owner, 2026-12-20: the speech box "out of the way", not staying through your turn; the number the agent's, PROVISIONAL). The other lines keep the reading pace (js/dialogue.js DIALOGUE.dwell)
    popOut: 1.6,            // how far in front of it its forms land (tiles), a hex apart
    popEvery: 14,           // frames between one form and the next popping out
    vs: { hold: 1400, out: 380 },   // THE CHALLENGE'S BARS (circuitPrompt): ms the bars hold, ms they take to sweep out. The agent's, provisional
    // WHAT EACH ROBOT SAYS, in the talking box with its picture (js/dialogue.js; the owner, 2026-12-05: "I want different creatures to talk, and even the robots", at four moments: "When you walk up,
    // On the challenge, When it loses, When it wins"). Each in its style's voice (§2.8: fire VANGUARD presses forward, ice HUNTER picks off the weak). The agent's lines, approved (the owner, 2026-12-05: "Push and approve").
    lines: {
        // TOASTY'S LINES, redone with him (the owner, 2026-12-23: feisty, impatient, a morning person, silent and screen-only since the v2 interview that evening; the agent's words, PROVISIONAL, for the owner to vet): short, hot, always hovering; he still says the same things (tap to fight, no waiting, take the pack, come back, try fire)
        carrier_fire: { hello: "I'm Toasty. Fresh off the lab floor? PERFECT. I don't wait and I don't block. So? Are we fighting or WHAT?",
                        helloAgain: "You again! I never cooled down. Ready to GO?",
                        challenge: "Lever down, elements hot \u2014 straight at you. No tricks, no waiting!",
                        lose: "...Okay. Okay! You hit harder than you look. Take the pack. You earned it.",
                        win: "Too slow, too cold! Patch your squad up and come back hotter!",
                            energy: "Here \u2014 a fire energy card, still warm. Try my element sometime. It hits first." },
        carrier_ice:  { hello: "Careful, challenger. I find the weakest one in your squad, and I finish it first. Do you still want to face me?",
                        helloAgain: "You came back. Shall we see who cracks this time?",
                        challenge: "Let's see who cracks first in the cold.",
                        lose: "...Well played. I didn't see that coming.",
                        win: "Patience beats force. Rest your squad, then try me again.",
                            energy: "A card of ice energy for you. Try my element sometime. It rewards patience." },   /* (a win's energy card: the agent's line, PROVISIONAL) */
        // BRAK's, in the quake style's voice (slow them all, then sink them while they're bunched): the agent's lines, PROVISIONAL, for the owner
        brak:         { hello: "Feel that rumble? That's me. Brak. Want the floor to drop out from under you?",
                        helloAgain: "Back on my floor. Want to feel it drop again?",
                        challenge: "Hold still. It's easier when you can't move.",
                        lose: "...The ground gave way under me. Take the egg. It's GROUND, like me. You earned it.",
                        win: "Slowed, stuck, sunk. Rest up, and come back lighter on your feet.",
                            energy: "A GROUND energy card. Try my element sometime. It holds." },   /* (a win's energy card: the agent's line, PROVISIONAL) */
        // SUDS's (2026-12-23), calm and bubbly where Toasty is feisty: he keeps the chamber's water pure so the wildlife down here survives, and he wants the insects found (his quest,
        // CIRCUIT_INSECTS below). The agent's words, PROVISIONAL, for the owner to vet. `unlock` is said with the first win's energy card; the *Again lines are his rematch words.
        suds:         { hello: "Oh! Hello. Mind the filters, please \u2014 I'm Suds. I keep this water pure so the little wildlife down here can survive. Would you like a battle?",
                        helloAgain: "Back again? Good. The water's clean, the filters are humming, and I'm ready. Shall we have another go?",
                        challenge: "Gently, now. We soak, we pull, we let the current do the work.",
                        challengeAgain: "Same current, new ripples. Show me what you've learned.",
                        lose: "Blub... well swum. You kept your footing better than most. Take the pack \u2014 you've earned it.",
                        loseAgain: "Blub blub. Beaten again, and fairly. The chamber's still clean, so no hard feelings.",
                        win: "There, there. Dry off, rest your squad, and come back when the current feels kinder.",
                        winAgain: "Still too slippery? Rest up. I'll keep the water pure while you recover.",
                        energy: "Here \u2014 a water energy card, freshly filtered. Try my element sometime. It soaks everything it touches.",
                        unlock: "Here \u2014 a water energy card, freshly filtered. And that's the seal broken: water energy is in the card shop and in card packs now." },
        // GRAVEL's (2026-12-26), rough and one-minded (he rolls forward and chews): the agent's words, PROVISIONAL, for the owner to vet
        gravel:       { hello: "Name's Gravel. I walk forward, and I chew whatever's in the way. You in my way?",
                        helloAgain: "Still in one piece, huh? Want to get ground down again?",
                        challenge: "No stopping. No turning. Here we come!",
                        lose: "...Huh. You didn't crack. Take the egg. It's ROCK, like me. Go on, it's yours.",
                        loseAgain: "...Huh. You didn't crack this time either. Fair is fair.",
                        win: "Ground to dust. Sweep up your squad and come back.",
                        energy: "A ROCK energy card. Try my element sometime. It never backs up." },
        // SIR SALVAGE (the owner, 2026-12-28: he talks like a Renaissance knight; he bows and hands over METAL): the agent's lines, PROVISIONAL. `late`: said in place of the same line once his play has changed (circuitPlayLate)
        salvage:      { hello: "Hail, good traveller! Sir Salvage, at thy service. Wilt thou cross blades with a humble collector?",
                        helloAgain: "Thou art returned! And I have found a new shoulder plate. Shall we?",
                        challenge: "Have at thee! Mind the loose bits!",
                        lose: "Well fought! I yield, and gladly. Take this egg. 'Tis METAL, the finest thing I ever found.",
                        loseAgain: "Bested again! I bow to thee, and mean it.",
                        win: "A noble effort. Rest thy squad, and come again. I shall be here, sorting bolts.",
                        energy: "A METAL energy card for thee. Try mine element sometime. It weareth well.",
                        late: { helloAgain: "Twice bested, I have learned patience. Today I keep my guard up. Shall we?",
                                challenge: "No haste this time. Come, break upon my armour!" } },
        // OUT OF OFFICE (the owner, 2026-12-29: "draft them": soft, patient, she worries about your followers, a little vacation auto-reply slips in): the agent's drafts, PROVISIONAL, for the owner to approve or
        // change one by one. `loseShards`: her first defeat where you have BLOOM already
        outofoffice:  { hello: "Hello, love. I'm away right now. Shall we dance until I'm back?",
                        helloAgain: "You came back. I'm still away. Another dance?",
                        challenge: "Slowly, now. Nobody stays hurt for long around me.",
                        lose: "Oh, beautifully done. Thank you for the dance. Take this egg with you. It's BLOOM. Keep it warm.",
                        loseShards: "Oh, beautifully done. Thank you for the dance. You have BLOOM already, so take these shards instead.",
                        loseAgain: "Thank you for the dance, love. It was the best part of my time away.",
                        win: "There, now. Your poor followers. Let them rest. I will reply as soon as they feel better.",
                        energy: "A BLOOM energy card. Try my element sometime. It's good for them." },
        // THE ARENA'S FOUR (2026-12-18), each in its style's voice (§2.8: core BULWARK holds the line, toxic BLIGHT wears down, electric CHANNELER saves up for a surge, flux TRICKSTER moves
        // you out of position): the agent's lines, few and plain, PROVISIONAL, for the owner to vet one by one
        carrier_core:     { hello: "I hold this hallway. Do you want to try the wall?",
                            helloAgain: "The wall is still here. Do you want to try it again?",
                            challenge: "Hit me. Then I hit back.",
                            lose: "The wall broke. Take your shards.",
                            win: "The wall held. Come back stronger.",
                            energy: "A core energy card. Try my element sometime. It does not break." },   /* (a win's energy card: the agent's line, PROVISIONAL) */
        carrier_toxic:    { hello: "Mind the air near me. Do you want a slow fight?",
                            helloAgain: "Back for another breath? Shall we?",
                            challenge: "A little poison on each of you. Then I wait.",
                            lose: "You outlasted it. Take your shards.",
                            win: "It wears everyone down. Rest, then try again.",
                            energy: "A toxic energy card. Try my element sometime. It only needs time." },   /* (a win's energy card: the agent's line, PROVISIONAL) */
        carrier_electric: { hello: "I'm charging. Do you want to see what I saved up?",
                            helloAgain: "Charged again. Do you want another look?",
                            challenge: "Wait for it... wait for it...",
                            lose: "All spent. Take your shards.",
                            win: "That was the surge. Come back when you can take it.",
                            energy: "An electric energy card. Try my element sometime. Save it up." },   /* (a win's energy card: the agent's line, PROVISIONAL) */
        carrier_flux:     { hello: "Stand wherever you like. I'll move you. Do you want to try?",
                            helloAgain: "You're back where I wanted you. Do you want to try again?",
                            challenge: "You're not where you think you are.",
                            lose: "You kept your footing. Take your shards.",
                            win: "Out of position, every time. Try again.",
                            energy: "A flux energy card. Try my element sometime. Nobody stays put." },   /* (a win's energy card: the agent's line, PROVISIONAL) */
    },
    // STROLL AND PAUSE (the owner, 2026-12-06: "Stroll and pause"): a robot walks to a spot in its area, lingers, then wanders on; it stops while you are near it, and its spot is where it
    // goes back to after a battle. The agent's numbers, provisional: its pace (tiles a frame), how long it lingers (frames, at 60 a second), how far a stroll goes (tiles)
    stroll: { pace: 0.022, waitMin: 240, waitMax: 600, near: 2, far: 7, stopNear: 4 },
    // NOT IN HERE (the owner, 2026-12-06, of the Experiment Lab's bay, too small for a battle to be laid out: "Hangs out, fights outside"): challenged where there is not `fightRoom` tiles of
    // open floor round it, a robot says so and leads the way to the nearest spot that has, and the battle starts there; after it, it walks back. The agent's numbers, provisional
    fightRoom: 3.5, leadPace: 0.05,
    reward: { pack: "company" },   // a first win's booster pack (opened free): one of the companies', an even chance (js/cards.js equipPackPrize; PACK 1 till then), or a pack's id
    // A WIN'S EGG (the owner, 2026-12-13: "Followers, under 3", "All Carriers"; circuitEggWon below): given while you own fewer than `under` followers; its class your choice of `classes`; `line` a
    // Carrier's words with its box when the tutorial has none for it (the agent's, PROVISIONAL)
    // SUPERSEDED 2026-12-18 (the owner: "I don't think the carriers should give followers or eggs"; "No Carrier, tutorial kept"): `on` false, no Carrier gives an egg after the tutorial
    // (circuitEggDue); the tutorial's own two eggs (js/circuittutorial.js) and Brak's GROUND egg (`prize`, once a save) stay. The code below is kept, unreached.
    egg: { on: false, under: 3, classes: ["brawler", "sniper", "camper"], line: "One of my eggs is yours. Pick its class." },
    base: null,             // its forms' base stats: the catalog's and the balance page's when present (js/showcase.js SHOWCASE.base)
};
const _ci = { robots: [], placed: false, active: null, prompt: null, el: null, egg: null, hops: [], rec: { beaten: {}, stage: 1, beat: {}, stages: {}, prize: {}, line: null }, open: 0, wait: 0 };   // (rec: what the save keeps of the robots, circuitSave below; open: how far the Carriers' door is open; wait: when the next may use it)
function circuitOn() { return typeof HEX_FLOOR_ON !== "undefined" && !!HEX_FLOOR_ON && typeof facilityPlay !== "undefined" && !!facilityPlay; }
function circuitRobots() { return _ci.robots; }
function circuitActive() { return !!_ci.active; }   // (a challenge under way: its forms popping out or its battle on)
function circuitColour(style) { return CIRCUIT.colours[style] || "#19e6c1"; }
function _ciF() { return typeof frame !== "undefined" ? frame : 0; }

// ── R1 · A FORM OF THE ROBOTS' SIDE ──
// made by the game's own maker (js/helpers.js spawnFollowerAtCrystal, asked for a rival: on the red side and in none of your lists) of its form's element and class, evolved into the form,
// levelled by the game's own levelling with its energy cards in its slots. Null when the form is not a form the game has. Your sentry turrets leave it alone: a challenge is yours (js/stations.js).
function circuitRival(formId, level, at) {
    const d = typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[formId] : null; if (!d || d.legacy || !d.role || typeof spawnFollowerAtCrystal !== "function") return null;
    const f = spawnFollowerAtCrystal(d.element, d.role, true); if (!f) return null;   // (made on the red side, in none of your lists: js/helpers.js)
    f.team = "red"; f.isRival = true; f.role = d.role; f.evolved = d.id; f._moltAt = -1e9; delete f._evoOnLevelUp; f.post = null; f.stance = "hold"; f.returningToCrystal = false;
    const base = CIRCUIT.base || (typeof SHOWCASE !== "undefined" && SHOWCASE.base) || null; if (base) f.base = Object.assign({}, base);
    f.level = Math.max(1, Math.round(level || 1)); if (typeof xpForLevel === "function") f.xp = xpForLevel(f.level);
    if (typeof energyEvolved === "function") energyEvolved(f); if (typeof energyFill === "function") energyFill(f);
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(f, true); f.health = f.maxHealth; f.ultimateCharge = 0;
    if (at) { f.x = f.targetX = at[0]; f.y = f.targetY = at[1]; } f._fpPath = null;
    return f;
}
// AN EGG OF THE ROBOTS' SIDE (the owner, 2026-12-06: "the carriers [...] have only egg followers"; FACILITY-CIRCUIT.md §0, "The Carriers give you followers"): the first form of `formId`'s element and
// class, unevolved, at `level` (the Circuit's tutorial: your first follower's, "Match your follower"), made as a form is (on the red side, in none of your lists); it remembers the form it grows into
// (circuitEggOf: a robot that evolves it mid-fight, js/circuitcards.js). Null when the form is not one the game has.
function circuitRivalEgg(formId, level, at) {
    const d = typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[formId] : null; if (!d || d.legacy || !d.role || typeof spawnFollowerAtCrystal !== "function") return null;
    const f = spawnFollowerAtCrystal(d.element, d.role, true); if (!f) return null;
    f.team = "red"; f.isRival = true; f.role = d.role; f.evolved = null; f.circuitEggOf = d.id; delete f._evoOnLevelUp; f.post = null; f.stance = "hold"; f.returningToCrystal = false;
    f.level = Math.max(1, Math.round(level || 1)); if (typeof xpForLevel === "function") f.xp = xpForLevel(f.level);
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(f, true); f.health = f.maxHealth; f.ultimateCharge = 0;
    if (at) { f.x = f.targetX = at[0]; f.y = f.targetY = at[1]; } f._fpPath = null;
    return f;
}
// A ROBOT EVOLVES ITS EGG (the owner, 2026-12-06: "It spends an energy card"; the card is paid by js/circuitcards.js circuitCardsPlan): it takes its form as circuitRival makes one (the forms' base,
// its energy slots full), keeping the share of its health it had (the agent's, PROVISIONAL: evolving out of a battle heals yours in full, js/evolution.js evoApply); the molt, EVOLVED over its head.
// True when it did.
function circuitRivalEvolve(f, formId) {
    const d = typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[formId || (f && f.circuitEggOf)] : null; if (!f || !f.isRival || f.evolved || f.dead || !d) return false;
    const frac = f.maxHealth > 0 ? Math.max(0, Math.min(1, f.health / f.maxHealth)) : 1;
    f.evolved = d.id; f.role = d.role; f.element = d.element; f._moltAt = typeof frame !== "undefined" ? frame : 0; f._sigCd = 90;
    const base = CIRCUIT.base || (typeof SHOWCASE !== "undefined" && SHOWCASE.base) || null; if (base) f.base = Object.assign({}, base);
    if (typeof energyEvolved === "function") energyEvolved(f); if (typeof energyFill === "function") energyFill(f);
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(f, true); f.health = Math.max(1, Math.round(f.maxHealth * frac));
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "◆ EVOLVED · " + d.name, color: circuitColour(d.element), life: 150, vy: -0.05, size: 14 });
    if (typeof elementEffects !== "undefined") { elementEffects.push({ type: "ring", x: f.x, y: f.y, radius: 1.3, color: circuitColour(d.element), life: 40 }); elementEffects.push({ type: "impact", x: f.x, y: f.y, color: circuitColour(d.element), radius: 1, life: 26 }); }
    if (typeof shake !== "undefined") shake = Math.max(shake || 0, 4);
    return true;
}
// WHAT IT SENDS OUT THIS TIME: its own forms, or what the Circuit's tutorial asks of it (js/circuittutorial.js circuitTutorialLineup: eggs, so many, at your first follower's level, one to evolve
// mid-fight). { forms, eggs, level, evolve } — evolve: { round, at } or null
function circuitLineup(r) { const U = _ciLineup(r); if (U && !U.tut && typeof circuitDeck88 === "function" && circuitDeck88()) { U.xp = U.level; U.level = Math.max(1, U.level - CIRCUIT_DECK88.lower); } return U; }   // (UNTIL THE TOURNAMENT its creatures a few levels lower, their XP as it was: js/circuitcards.js CIRCUIT_DECK88)
function _ciLineup(r) {
    const T = r && typeof circuitTutorialLineup === "function" ? circuitTutorialLineup(r) : null;
    if (T && T.forms && T.forms.length) return { forms: T.forms.slice(), eggs: !!T.eggs, level: T.level || r.def.level, evolve: T.evolve || null, tut: true };
    if (r && r.def && !circuitArenaIs(r)) { const S = circuitStageOf(r), D = r.def, all = D.forms.concat(D.more || []), n = D.grow ? D.grow[S - 1] || D.forms.length : D.forms.length; return { forms: all.slice(0, Math.max(1, n)), eggs: false, level: D.level + CIRCUIT.solo.level * (S - 1), evolve: null, tut: false, stage: S }; }   // (EVERY ROBOT'S STAGES: at stage 1 exactly what it was)
    if (circuitArenaIs(r)) { const A = CIRCUIT.arena, S = circuitArenaStage(); return { forms: r.def.forms.slice(0, Math.max(1, A.forms[S - 1] || 1)), eggs: false, level: A.levels[S - 1] || r.def.level, evolve: null, tut: false, stage: S }; }   // (THE ARENA'S STAGES: so many forms at that level)
    return { forms: r.def.forms.slice(), eggs: false, level: r.def.level, evolve: null, tut: false };
}
// THE STAGE A ROBOT IS ON, 1 to 4: the arena's for its four, its own for the others (never past 1 while the Circuit's tutorial runs: its matches stay as they are)
function circuitStageOf(r) {
    const id = typeof r === "string" ? r : r && r.id, D = CIRCUIT.robots.find(R => R.id === id); if (!D) return 1;
    if (D.rim !== undefined) return circuitArenaStage();
    if (typeof circuitTutorialOn === "function" && circuitTutorialOn()) return 1;
    return Math.max(1, Math.min(CIRCUIT.arena.stages, (_ci.rec.stages[id] | 0) || 1));
}
function circuitActiveLineup(id) { const A = _ci.active; return A && A.r && (!id || A.r.id === id) ? A.lineup || null : null; }

// ── R2 · THE ROBOTS ON THE HEXAGON FLOOR ──
// each robot on the open tile nearest its draft spot with room round it (no prop within CIRCUIT.room), on a hex's middle; facing back towards your start
function _ciOpen(x, y, rad) {
    rad = rad || CIRCUIT.room; if (typeof facilityStandOk !== "function" || !_fp || !_fp.F) return false;
    for (let dx = -rad; dx <= rad; dx += 0.8) for (let dy = -rad; dy <= rad; dy += 0.8) {
        if (Math.hypot(dx, dy) > rad) continue;
        if (!facilityStandOk(x + dx, y + dy)) return false;
        if (typeof facilitySolidAt === "function" && facilitySolidAt(x + dx, y + dy, _fp.F)) return false;
    }
    return true;
}
// THE AREAS (tools/hexfloor.js `zones`, sketch px → tiles as the floor's `hangout`, js/facilityplay.js)
function _ciZone(id) {
    if (!id || typeof _fp === "undefined" || !_fp || !_fp.F || typeof facilityScale !== "function") return null;
    for (const r of _fp.F.rooms) { const z = r.raw && r.raw.zones && r.raw.zones[id]; if (!z) { const A = (r.raw && r.raw.areas || []).find(a => a.id === id); if (A) return A.poly.map(q => [q[0] / facilityScale() + 0.5, q[1] / facilityScale() + 0.5]); }   /* (an area of the floor by its own outline: the Main Hallway) */ if (z) return z.map(q => [q[0] / facilityScale() + 0.5, q[1] / facilityScale() + 0.5]); }
    return null;
}
function _ciIn(Z, x, y) { let inside = false; for (let i = 0, j = Z.length - 1; i < Z.length; j = i++) { const a = Z[i], b = Z[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; }
// A ROBOT THAT KEEPS TO A ROOM (Brak: `room`): its area is the room's own cells, kept as a list with the room's id (`Z.room`) and drawn round as a box for the test of a point in it
function _ciRoomZone(id) {
    const cs = typeof partyRoomCells === "function" ? partyRoomCells(id) : []; if (!cs.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const c of cs) { x0 = Math.min(x0, c[0]); y0 = Math.min(y0, c[1]); x1 = Math.max(x1, c[0]); y1 = Math.max(y1, c[1]); }
    const Z = [[x0 - 0.5, y0 - 0.5], [x1 + 0.5, y0 - 0.5], [x1 + 0.5, y1 + 0.5], [x0 - 0.5, y1 + 0.5]]; Z.room = id; return Z;
}
function _ciNearSpot(R) { if (!R || !R.near || typeof GROUND_CACHES === "undefined") return null; const s = GROUND_CACHES.spots.find(q => q.id === R.near); return s ? s.at : null; }
function _ciOffSpot(c) { if (typeof GROUND_CACHES === "undefined") return true; return !GROUND_CACHES.spots.some(s => Math.hypot(s.at[0] - c[0], s.at[1] - c[1]) < 2.5); }   // (never on or by a buried spot: a tap there digs)
function _ciCells(Z) { if (Z && Z.room) return (typeof partyRoomCells === "function" ? partyRoomCells(Z.room) : []).filter(_ciOffSpot); const out = []; if (typeof _fp !== "undefined" && _fp && _fp.cellsP) for (const c of _fp.cellsP.values()) if (_ciIn(Z, c[0], c[1])) out.push(c); return out; }   // (every walkable cell of the area: the floor's own, not the followers' hangout)
function _ciPick(r, n) { let h = 0; for (let i = 0; i < r.id.length; i++) h = (h * 31 + r.id.charCodeAt(i)) | 0; r.picks = (r.picks || 0) + 1; return Math.abs((h ^ (r.picks * 2654435761)) | 0) % n; }   // (no dice of its own: a robot's next pick from its id and how many it has made)
function _ciClear(x, y) { return !(typeof _fp !== "undefined" && _fp && _fp.portals && _fp.portals.some(p => Math.hypot(p.x - x, p.y - y) < 4.5)); }   // (not by a stairwell: a battle there would put you on the stairs, and down you go)
function _ciSettle(Z) { if (!Z) return CIRCUIT.room; if (Z._settle) return Z._settle; Z._settle = _ciCells(Z).some(c => _ciClear(c[0], c[1]) && _ciOpen(c[0], c[1], CIRCUIT.fightRoom)) ? CIRCUIT.fightRoom : CIRCUIT.room; return Z._settle; }   // (the room it keeps round the spots it settles on: a battle's where its area has such spots (the Server Room), else a little (the Experiment Lab's bay: NOT IN HERE))
function _ciMid(Z) { let x = 0, y = 0; for (const q of Z) { x += q[0]; y += q[1]; } return [x / Z.length, y / Z.length]; }
function circuitPlace(F) {
    _ci.robots = []; _ci.active = null; _ci.placed = false; if (!circuitOn() || !_fp || !_fp.cellsP || typeof partyRoomCells !== "function") return 0;
    const cs = partyRoomCells("lab_hallway"); if (!cs.length) return 0;
    const s = (typeof hexFloorHallSpot === "function" && hexFloorHallSpot()) || [player.x, player.y], taken = [];   // (from the Main Hallway's middle, where the hexagon floor starts you: the Circuit's tutorial starts you by the Crystal)
    for (const R of CIRCUIT.robots) {
        if (R.hall) continue;   // (THE CARRIERS: _ciHallPlace, below)
        const Z = R.room ? _ciRoomZone(R.room) : _ciZone(R.area); if (R.room && !Z) continue;   /* (its room is not on this map: no robot) */ const zc = Z ? (_ciNearSpot(R) || _ciMid(Z)) : null;
        const L = Math.hypot(R.toward[0], R.toward[1]) || 1, ox = s[0] + R.toward[0] / L * R.dist, oy = s[1] + R.toward[1] / L * R.dist, wx = zc ? zc[0] : ox, wy = zc ? zc[1] : oy;
        let fight = null, fd = Infinity; for (const c of cs) { const d = Math.hypot(c[0] - ox, c[1] - oy); if (d < fd && _ciOpen(c[0], c[1])) { fd = d; fight = c; } }   // (its FIGHT SPOT: its old place in the Main Hallway, where its battles are laid out well: NOT IN HERE leads there)
        if (fight && typeof cardHex === "function") fight = cardHex(fight[0], fight[1]);
        if (R.room) fight = null;   // (a robot of a room downstairs leads nobody upstairs: its battles are on THE BATTLE STAGE, or where it stands)
        let best = null, bd = Infinity;
        for (const c of (Z ? _ciCells(Z).filter(c => _ciClear(c[0], c[1]) && _ciOpen(c[0], c[1], _ciSettle(Z))) : cs)) { const d = Math.hypot(c[0] - wx, c[1] - wy); if (d >= bd || taken.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < 4)) continue; if (!_ciOpen(c[0], c[1])) continue; bd = d; best = c; }
        if (!best) continue;
        const h = typeof cardHex === "function" ? cardHex(best[0], best[1]) : best; taken.push(h);
        _ci.robots.push({ id: R.id, def: R, x: h[0], y: h[1], homeX: h[0], homeY: h[1], dir: Math.atan2(s[1] - h[1], s[0] - h[0]), homeDir: Math.atan2(s[1] - h[1], s[0] - h[0]), goal: null, zone: Z, fight, walk: null, rest: _ciF() + 120 + _ci.robots.length * 90, full: R.forms.length, beaten: false, wins: 0, forms: [], col: circuitColour(R.style) });
    }
    _ciHallPlace(taken);   // THE CARRIERS, in the Main Hallway or behind their door
    for (const r of _ci.robots) { r.beaten = !!_ci.rec.beaten[r.id]; r.full = circuitLineup(r).forms.length; }   // (what the save kept: circuitApply)
    _ci.placed = true; return _ci.robots.length;
}
function _ciScreen(r, up) {
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null, L = typeof facilityLiftPx === "function" ? facilityLiftPx(r.x, r.y) : 0;
    if (V) return V.screenNow(r.x, r.y, L + (up || 0));
    return [isoSX(r.x, r.y) + canvas.width / 2, isoSY(r.x, r.y) + canvas.height / 2 + TILE_H - (typeof facilityLiftRel === "function" ? facilityLiftRel(r.x, r.y) : 0) - (up || 0)];
}
function circuitRobotAtScreen(ex, ey) {
    let best = null, bd = 60;
    for (const r of _ci.robots) { if (r.in || r.pass) continue; const p = _ciScreen(r, 40); if (!p) continue; const d = Math.hypot(ex - p[0], ey - p[1]); if (d < bd) { bd = d; best = r; } }
    return best;
}
// A TAP (js/targeting.js targetPress, before a creature's): on a robot near you, a yes: the fight (the owner, 2026-12-26; until then its CHALLENGE? card). True when it was the robot's.
function circuitTap(ex, ey) {
    if (!circuitOn() || _ci.active || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    const r = circuitRobotAtScreen(ex, ey); if (!r) return false;
    circuitChallenge(r.id); return true;
}
// THE ROBOTS TALK FIRST (CIRCUIT.ask, above; each frame, circuitTick): the nearest robot within `near` asks, once nothing else is being said; its words stay while you do, go when you walk off past
// `reach`, make way for anybody else's line and come back after it. Just fought, or its box closed by a fight, it asks no more until you have been away (a tap on it still starts one).
// SUDS's insect quest, when he has something to say of it, comes before his question (circuitSudsTalk).
const _CI_ASK = "circuit:ask";
function circuitAsking() { return _ci.ask || null; }
function _ciAskStop() { _ci.ask = null; if (typeof dialogueDismiss === "function") dialogueDismiss(_CI_ASK); }
function _ciAskTick() {
    if (typeof dialogueSay !== "function" || typeof player === "undefined" || !player) return;
    const away = r => Math.hypot(player.x - r.x, player.y - r.y);
    if (_ci.active || (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof battleStageOn === "function" && battleStageOn())) { if (_ci.ask) _ciAskStop(); return; }   // (a fight, or on its stage: far from every robot, yet you have walked away from none)
    for (const r of _ci.robots) if ((r.hush || r.greeted) && away(r) > CIRCUIT.reach) { r.hush = false; if (r.greeted && r.id === "suds") dialogueDismiss("circuit:suds"); r.greeted = false; }   // (walked away from: its words go, SUDS's quest's among them, and it speaks again on your next visit)
    const cur = dialogueCurrent(), A = _ci.ask;
    if (A) { if (away(A) > CIRCUIT.reach || _ciHeld(A) || A.lead || !cur || cur.group !== _CI_ASK || _dlgQueue.length) _ciAskStop(); return; }
    if (cur || _dlgQueue.length || (typeof dialoguePaused === "function" && dialoguePaused())) return;
    let r = null, d = CIRCUIT.ask.near; for (const q of _ci.robots) { if (q.in || q.pass || q.hush || q.lead || _ciHeld(q)) continue; const e = away(q); if (e <= d) { d = e; r = q; } }
    if (!r) return;
    if (!r.greeted) { r.greeted = true; if (r.id === "suds" && circuitSudsTalk(r)) return; }
    const L = CIRCUIT.lines[r.id], quiet = typeof circuitTutorialQuiet === "function" && circuitTutorialQuiet(r), t = quiet ? circuitTutorialQuietAsk(r) : L && ((L.late && circuitPlayLate(r) && L.late.helloAgain) || ((r.wins || 0) + (r.losses || 0) > 0 || r.beaten) && L.helloAgain || L.hello); if (!t) return;   // (THE CIRCUIT'S TUTORIAL: its Carrier asks with a readout, not its words)
    _ci.ask = r; dialogueSay(circuitSpeaker(r), t, { key: _CI_ASK + ":" + r.id, group: _CI_ASK, hold: true, now: true, foot: CIRCUIT.ask.foot, onTap: () => { if (_ci.ask === r) circuitChallenge(r.id); } });
}

// THE CHALLENGE: its forms pop out in front of it, one every CIRCUIT.popEvery frames, its capsules going dark; then the card battle with them
function _ciFightSpot(r) {   // the way to its fight spot (its old place in the Main Hallway, set when it was placed), or null
    if (!r.fight) return null; const way = typeof facilityPath === "function" ? facilityPath(r.x, r.y, r.fight[0], r.fight[1]) : [[r.fight[0], r.fight[1]]];
    return way && way.length ? way : null;
}
// THE CASINO'S BANNED CARDS (the owner, 2026-12-19: "Every Underground fight", "Deck refused"): the deck in use holds a banned card and you are not in The Underground (its rooms are `sd_`)
function circuitDeckBanned() {
    const d = typeof deckActive === "function" && typeof deckBanned === "function" ? deckActive() : null; if (!d || !deckBanned(d).length) return false;
    const R = typeof facilityRoomAt === "function" && typeof _fp !== "undefined" && _fp && typeof player !== "undefined" ? facilityRoomAt(player.x, player.y, _fp.F) : null;
    return !(R && typeof R.id === "string" && R.id.slice(0, 3) === "sd_");
}
function circuitChallenge(id, led) {
    const r = _ci.robots.find(q => q.id === id); if (!r || _ci.active || !circuitOn() || r.lead || r.in || r.pass) return false;
    if (!led && Math.hypot(player.x - r.x, player.y - r.y) > CIRCUIT.reach) { _ciSay(r, "COME CLOSER TO TALK"); return false; }
    if (circuitDeckBanned()) { _ciSay(r, "YOUR DECK HOLDS A BANNED CARD · UNDERGROUND ONLY"); if (typeof invSay === "function") invSay("YOUR DECK HOLDS A BANNED CARD: PLAY IT IN THE UNDERGROUND, OR CHANGE DECKS", false); return false; }   // (THE CASINO'S BANNED CARDS: "Deck refused" upstairs, the owner 2026-12-19)
    if (!led && r.zone && !(typeof battleStageReady === "function" && battleStageReady()) && _ciSettle(r.zone) < CIRCUIT.fightRoom) {   /* (not with THE BATTLE STAGE: the battle has its own field, so no robot leads you out first; the owner, 2026-12-12: "Drop it") */ const way = _ciFightSpot(r); if (way) { circuitPrompt(null); r.walk = { pts: way, i: 0 }; r.lead = true; _ciSay(r, "NOT IN HERE! FOLLOW ME"); return true; } }   // (NOT IN HERE: it leads the way out, the battle at the end of it: circuitTick)
    _ciAskStop(); r.hush = true; if (r.id === "suds" && typeof dialogueDismiss === "function") dialogueDismiss("circuit:suds");   // (asked and answered: it asks again only after you have been away)
    r.walk = null;   /* (it stops strolling for the challenge) */
    const lineup = circuitLineup(r);
    const ux = Math.cos(r.dir), uy = Math.sin(r.dir), px = -uy, py = ux, n = lineup.forms.length, spots = [];
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 1.1, x = r.x + ux * CIRCUIT.popOut + px * off, y = r.y + uy * CIRCUIT.popOut + py * off, h = typeof cardHexStand === "function" ? cardHexStand(x, y, 1.2) : null; spots.push(h || [x, y]); }
    _ci.active = { r, t0: _ciF(), spots, made: 0, battle: false, n, lineup };
    _ciSay(r, r.def.name + " · " + n + (lineup.eggs ? (n === 1 ? " EGG" : " EGGS") : (n === 1 ? " FORM" : " FORMS"))); _ciTalk(r, "challenge");
    circuitPrompt(r, led ? "led" : "");   // (THE VS BARS, over the forms popping out: you are in the fight, nothing to press; at the end of a way it led you, CHALLENGES YOU!)
    return true;
}
// THE ROBOT TALKS (js/dialogue.js): its line for a moment (challenge, lose, win), once a moment until something else happens (its hello is its question: _ciAskTick, above); its picture and its style's colour in the box
function circuitSpeaker(r) { return { isRobot: true, name: r.def.name, col: r.col, style: r.def.style, id: r.id }; }
function _ciTalk(r, moment) { const L = CIRCUIT.lines && CIRCUIT.lines[r.id]; if (!L || typeof dialogueSay !== "function") return false;
    if (typeof circuitTutorialQuiet === "function" && circuitTutorialQuiet(r)) return false;   // (THE CIRCUIT'S TUTORIAL: its Carriers say nothing, js/circuittutorial.js; the owner, 2026-12-26)
    // a rematch line where a robot has one (SUDS): challenge once you have fought it, lose once you have beaten it before, win once it has beaten you before
    const again = moment === "challenge" ? (r.wins || 0) + (r.losses || 0) > 0 : moment === "lose" ? (r.wins || 0) > 1 : moment === "win" ? (r.losses || 0) > 1 : false;
    const t = (moment === "lose" && L.loseShards && circuitPrizeShards(r) && L.loseShards) || (L.late && circuitPlayLate(r) && L.late[moment]) || (again && L[moment + "Again"]) || L[moment]; if (!t) return false;
    dialogueSay(circuitSpeaker(r), t, { key: "circuit:" + r.id + ":" + moment + ":" + (r.wins || 0) + ":" + (r.losses || 0), group: "circuit:" + r.id, now: true, life: moment === "challenge" ? CIRCUIT.talkLife : 0 }); return true; }
function _ciSay(r, text) { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y, text, color: r.col, size: 14, life: 90, vy: -0.03 }); }
function _ciPop(A) {
    const r = A.r, i = A.made, U = A.lineup || circuitLineup(r), f = (U.eggs ? circuitRivalEgg : circuitRival)(U.forms[i], U.level, A.spots[i]); A.made++; if (f && U.xp) f.xpLevel = U.xp;
    if (!f) return null;
    f.circuitRobot = r.id; f.provoked = true; f.dirX = Math.cos(r.dir); f.dirY = Math.sin(r.dir); r.forms.push(f); r.full = Math.max(0, A.n - A.made);
    if (typeof elementEffects !== "undefined") { elementEffects.push({ type: "ring", x: f.x, y: f.y, radius: 0.9, color: r.col, life: 26 }); elementEffects.push({ type: "impact", x: f.x, y: f.y, color: r.col, radius: 0.7, life: 18 }); }
    return f;
}
// the robot's forms back into it (a loss, a run, a battle ended with them up): out of the world, not felled (nothing paid, nothing dropped), its capsules lit again
function _ciRecall(r) {
    for (const f of r.forms) { if (!f.dead) { f.dead = true; f.deathProcessed = true; f.progressCounted = true; f._xpGiven = true; } }
    if (typeof actors !== "undefined") actors = actors.filter(a => r.forms.indexOf(a) < 0);
    r.forms = []; r.full = circuitLineup(r).forms.length;
}
// ── EACH FRAME (js/facilitytutorial.js facilityTutorialTick) ──
function circuitTick() {
    if (!circuitOn()) return;
    if (!_ci.placed && _fp && _fp.F) circuitPlace(_fp.F);
    for (const q of _ci.robots) { if (q.in || q.pass) continue; _ciStroll(q); _ciGlide(q); }
    _ciHallTick();   // (THE CARRIERS COME AND GO, by their door)
    _ciAskTick();   // (THE ROBOTS TALK FIRST: the one you are near asks)
    _ciEggTick();   // (A WIN'S EGG: its box near the Carrier, its hop to you)
    if (typeof repNewsTick === "function") repNewsTick();   // (THE COMPANIES' CHALLENGES after a battle: js/reputation.js)
    _ciNotesTick();   // (THE ARENA's news: a win's shards, a new stage)
    circuitInsectTick();   // (SUDS's insects: placed in the wet rooms, caught by walking up to one, once his quest is taken)
    const A = _ci.active; if (!A) return;
    const r = A.r, f0 = _ciF();
    if (!A.battle) {   // the forms popping out, then the battle
        if (A.made < A.n && f0 - A.t0 >= A.made * CIRCUIT.popEvery) _ciPop(A);
        if (A.made >= A.n && f0 - A.t0 >= A.n * CIRCUIT.popEvery + 12) { if (_ci.el && _ci.el.classList) _ci.el.classList.add("through");   /* (the battle's first tap is the battle's, though the bars are still sweeping out) */
            const first = r.forms.find(f => !f.dead);
            if (!first || typeof cardBattleChoose !== "function" || !cardBattleChoose(first)) { _ciRecall(r); _ci.active = null; _ciSay(r, "IT CANNOT BATTLE HERE"); return; }
            A.battle = true; A.started = f0;
        }
        return;
    }
    if (!A.behind && typeof _cb !== "undefined" && _cb.lay && _cb.slots) { A.behind = true; r.goal = _ciBehind(r);   // (the battle laid out: it steps back behind its forms)
        if (r.goal && typeof battleStageOn === "function" && battleStageOn()) { r._stageBack = { x: r.x, y: r.y, dir: r.dir }; r.x = r.goal.x; r.y = r.goal.y; r.dir = r.goal.dir; }   // (on THE BATTLE STAGE it is put there in the cut, behind its forms off the field, and back where it stood after: circuitStageBack)
    }
    const up = r.forms.filter(f => !f.dead && f.health > 0), on = typeof cardBattleActive === "function" && cardBattleActive();
    if (!up.length) {   // WON: every form of it down
        const first = !r.beaten; _ciHallBeaten(r); r.beaten = true; r.wins++; r.forms = []; r.full = 0; _ci.active = null; r.goal = null;
        _ciSay(r, first ? r.def.name + " BEATEN" : "BEATEN AGAIN"); _ciTalk(r, "lose"); r.bowAt = f0;   // (OUT OF OFFICE: her picture breaks up, comes back, and she bows: view3d/hulabot.js)
        circuitWaterUnlock(r);   // (SUDS beaten: WATER's cards are found in this save from now on, before the free pack and ward are dealt, so both can be WATER's; idempotent, so a save that somehow beat him without the flag is mended on the next win)
        const prizeEgg = circuitEggPrize(r); if (first) circuitReward(r);   // (a robot's own prize egg first, while one is owed: a GROUND egg makes GROUND's ward one a robot can give, js/config.js elementCardsFound)
        const tut = typeof circuitTutorialRobotLost === "function" && circuitTutorialRobotLost(r, A.lineup || null);   // (THE CIRCUIT'S TUTORIAL: a Carrier beaten in its match gives you one of its eggs, js/circuittutorial.js)
        if (!tut && !prizeEgg) circuitEggWon(r, A.lineup || null);   // (outside it: one of its eggs while you have fewer than three followers, the owner, 2026-12-13; not on a win that gave its prize egg)
        _ci.rec.beaten[r.id] = 1; circuitWon(r, A.lineup || null); if (typeof clinicWon === "function") clinicWon(r);   // (a win's shards, energy card and stage: THE ARENA's four together, the others each on its own)
        if (typeof facilitySaveWrite === "function") facilitySaveWrite();   // (kept at once: a first win's pack and ward are not paid again after a reload)
        return;
    }
    if (!on && f0 - A.started > 30) { const beat = typeof partyMembers === "function" && !partyMembers().some(f => f && !f.dead && f.health > 0) || (typeof player !== "undefined" && player && player.dead);   // (your squad all down: it won; else you ran)
        _ciRecall(r); _ci.active = null; r.goal = null; _ciSay(r, "ITS FORMS GO BACK IN"); if (beat) { r.losses = (r.losses || 0) + 1; r.greeted = false;   /* (you are set down far from it: its last words are not the greeting that goes as you walk away, SUDS's) */ _ciTalk(r, "win"); if (typeof clinicLost === "function") clinicLost(r);   /* (HIT AND STAND: down in The Underground, their door opens and they have heard it: js/clinic.js) */ } }   // LOST or RUN: nothing lost
}
// THE BATTLE STAGE (js/battlestage.js battleStageLeave): each robot put on the stage for its battle back where it stood (it walks home from there as after any battle)
function circuitStageBack() { for (const r of _ci.robots) if (r._stageBack) { r.x = r._stageBack.x; r.y = r._stageBack.y; r.dir = r._stageBack.dir; r._stageBack = null; if (r.goal && typeof battleStageIn === "function" && battleStageIn(r.goal.x, r.goal.y)) r.goal = null; } }
// IN THE BATTLE IT STANDS BACK (the owner, 2026-12-04: "move the robot back behind the fire brawler"): once the battle has laid its fighters out on the squares, the robot walks to a free
// square behind its own forms, on the line's far side from yours, facing the fight; when the battle is over it walks home and turns back. (The robot has no health and takes no part: it commands.)
function _ciBehind(r) {
    { const S = typeof battleStageRobotAt === "function" ? battleStageRobotAt() : null; if (S) return S; }   // (on THE BATTLE STAGE its place is the stage's own, clear of the names at the screen's edge: js/battlestage.js)
    const L = _cb.lay, ux = L.ux, uy = L.uy, mine = r.forms.filter(f => !f.dead).map(f => _cb.slots.get(f) || { x: f.x, y: f.y });
    let far = 0; for (const q of mine) far = Math.max(far, (q.x - L.mx) * ux + (q.y - L.my) * uy);
    const taken = new Set([..._cb.slots.values()].map(q => typeof cardHexKey === "function" ? cardHexKey(q.x, q.y) : q.x + "," + q.y)), px = -uy, py = ux;
    for (const back of [1.6, 2.4, 1.1, 3.2]) for (const side of [0, 0.9, -0.9, 1.8, -1.8]) {
        const x = L.mx + ux * (far + back) + px * side, y = L.my + uy * (far + back) + py * side, h = typeof cardHex === "function" ? cardHex(x, y) : [x, y];
        if (taken.has(typeof cardHexKey === "function" ? cardHexKey(h[0], h[1]) : h[0] + "," + h[1])) continue;
        if (typeof facilityStandOk === "function" && !facilityStandOk(h[0], h[1])) continue;
        return { x: h[0], y: h[1], dir: Math.atan2(-uy, -ux) };
    }
    return null;
}
// STROLL AND PAUSE: when its rest is over, a spot in its area a short walk away (a free hex, on the floor's own paths: js/facilityplay.js facilityPath), the way there as waypoints
function _ciStroll(r) {
    const S = CIRCUIT.stroll, f0 = _ciF();
    if (!r.zone || r.goal || _ci.active || r.walk || r.lead || f0 < r.rest) return;
    if (_ciHeld(r) || _ci.ask === r) return;   // (its egg waits for you, or its question: it stays)
    if (typeof player !== "undefined" && player && Math.hypot(player.x - r.x, player.y - r.y) <= S.stopNear) return;   // (you are near: it stays for you)
    const cs = _ciCells(r.zone);
    const ok = cs.filter(c => { const d = Math.hypot(c[0] - r.x, c[1] - r.y); return d >= S.near && d <= S.far && _ciClear(c[0], c[1]) && _ciOpen(c[0], c[1], _ciSettle(r.zone)) && (typeof facilitySolidAt !== "function" || !facilitySolidAt(c[0], c[1], _fp.F)) && !_ci.robots.some(q => q !== r && !q.in && Math.hypot(q.homeX - c[0], q.homeY - c[1]) < 3); });
    r.rest = f0 + _ciWait(r);
    if (!ok.length) return;
    const c = ok[_ciPick(r, ok.length)], h = typeof cardHex === "function" ? cardHex(c[0], c[1]) : c;
    const way = typeof facilityPath === "function" ? facilityPath(r.x, r.y, h[0], h[1]) : [[h[0], h[1]]];
    if (!way || !way.length) return;
    r.walk = { pts: way, i: 0 };
}
function _ciWait(r) { const w = (r.def && r.def.wait) || [CIRCUIT.stroll.waitMin, CIRCUIT.stroll.waitMax]; return w[0] + _ciPick(r, w[1] - w[0]); }   // (how long it stays in one spot; OUT OF OFFICE dances in hers longer)
function _ciGlide(r) {
    if (!_ci.active && _ciHeld(r)) { r.walk = null; r.goal = null; if (typeof player !== "undefined" && player) r.dir = Math.atan2(player.y - r.y, player.x - r.x); return; }   // (THE CIRCUIT'S TUTORIAL: a Carrier whose egg waits for you stays where it is, so you can come back to it)
    if (r.walk && !r.goal) {   // STROLLING: along its waypoints; it stops while you are near; at the end the spot is its own (its home, where a battle sends it back). LEADING the way out: on, faster, and the challenge at the end
        if (r.lead) { const p = r.walk.pts[r.walk.i], dx = p[0] - r.x, dy = p[1] - r.y, d = Math.hypot(dx, dy), step = CIRCUIT.leadPace;
            if (d <= step) { r.x = p[0]; r.y = p[1]; if (++r.walk.i >= r.walk.pts.length) { r.walk = null; r.lead = false; if (typeof player !== "undefined" && player) r.dir = Math.atan2(player.y - r.y, player.x - r.x); circuitChallenge(r.id, true); } return; }
            r.x += dx / d * step; r.y += dy / d * step; r.dir = Math.atan2(dy, dx); return; }
        if (_ci.active || _ci.ask === r || (typeof player !== "undefined" && player && Math.hypot(player.x - r.x, player.y - r.y) <= CIRCUIT.stroll.stopNear)) { if (typeof player !== "undefined" && player) r.dir = Math.atan2(player.y - r.y, player.x - r.x); if (_ci.active) r.walk = null; return; }
        const p = r.walk.pts[r.walk.i], dx = p[0] - r.x, dy = p[1] - r.y, d = Math.hypot(dx, dy), step = CIRCUIT.stroll.pace;
        if (d <= step) { r.x = p[0]; r.y = p[1]; if (++r.walk.i >= r.walk.pts.length) { r.walk = null; r.homeX = r.x; r.homeY = r.y; r.homeDir = r.dir; r.rest = _ciF() + _ciWait(r); } return; }
        r.x += dx / d * step; r.y += dy / d * step; r.dir = Math.atan2(dy, dx); return;
    }
    const g = r.goal || (r.x !== r.homeX || r.y !== r.homeY ? { x: r.homeX, y: r.homeY, dir: r.homeDir } : null);
    if (!g) { if (!_ci.active && typeof player !== "undefined" && player && Math.hypot(player.x - r.x, player.y - r.y) <= CIRCUIT.ask.near) { const t = Math.atan2(player.y - r.y, player.x - r.x) - r.dir; r.dir += Math.atan2(Math.sin(t), Math.cos(t)) * 0.15; } return; }   // (standing in its place with you close enough to be asked: it turns to you, as one stopped on its walk does; one at rest kept its back to you, 2026-12-28)
    const dx = g.x - r.x, dy = g.y - r.y, d = Math.hypot(dx, dy), step = 0.05;
    if (d <= step) { r.x = g.x; r.y = g.y; r.dir = g.dir; if (!r.goal || !_ci.active || _ci.active.r !== r) r.goal = null; return; }
    r.x += dx / d * step; r.y += dy / d * step; r.dir = Math.atan2(dy, dx);
}
// A FIRST WIN's reward: a booster pack, opened free, with the reveal you know (as a chest's: js/chests.js)
function circuitReward(r) {
    const pack = typeof equipPackById !== "function" ? null : CIRCUIT.reward.pack === "company" ? equipPackPrize() : equipPackById(CIRCUIT.reward.pack); if (!pack || typeof equipPackOpen !== "function") return false;
    const ids = equipPackOpen(undefined, pack, true); let shown = false;
    if (ids && typeof cardsRevealFound === "function") try { shown = cardsRevealFound(); } catch (e) { shown = false; }
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y, text: shown ? "A BOOSTER PACK!" : "A BOOSTER PACK", color: "#d9b8ff", life: 110, vy: -0.03 });
    circuitWardPrize(r);
    return !!ids;
}
// ITS EGG (Brak's, GROUND's stage 5; the owner, 2026-12-13: "GROUND: beat its robot"): an egg of its prize's element joins your squad beside you, once a save (js/config.js elementsHad: the
// save's record that the game has given it); the element's cards are found in the save from then on. The egg's class is the game's draw, as every egg's. The egg made, or null
function circuitEggPrize(r) {
    const P = r && r.def && r.def.prize, el = P && P.egg; if (!el || typeof spawnFollowerAtCrystal !== "function") return null;
    const paid = circuitPrizeShards(r); if (paid) { if (typeof shardCount !== "undefined") shardCount += paid; if (typeof elementHadAdd === "function") elementHadAdd(el); _ciNotice("+" + paid + " SHARDS", r.col, 34); return null; }   // (the element is yours already: shards in the egg's place, once)
    if (typeof elementsHad !== "undefined" && elementsHad.has(el)) return null;
    const e = spawnFollowerAtCrystal(el); if (!e) return null;
    if (typeof elementHadAdd === "function") elementHadAdd(el);
    if (typeof player !== "undefined" && player) { const h = typeof cardHexStand === "function" ? cardHexStand(player.x + 1, player.y, 1.2) : null; e.x = h ? h[0] : player.x + 1; e.y = h ? h[1] : player.y; }   // (beside you, not at the Crystal upstairs)
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y + 1.2, text: "A " + (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " EGG JOINS YOUR SQUAD!", color: circuitColour(el), life: 150, vy: -0.03 });
    return e;
}
// SHARDS IN THE EGG'S PLACE (the owner, 2026-12-29: "OUT OF OFFICE: shards instead"): how many a robot whose prize names `shards` pays now, its first defeat in a save that has its element already: a
// follower of it among yours, whatever became of the egg, or the game's record that it gave you one. 0: none (not its first defeat, or the egg is due)
function circuitPrizeShards(r) {
    const P = r && r.def && r.def.prize; if (!P || !(P.shards > 0) || _ci.rec.beaten[r.id]) return 0;
    return (typeof elementsHad !== "undefined" && elementsHad.has(P.egg)) || circuitRoster().some(a => a.element === P.egg) ? P.shards : 0;
}
// AND ITS ELEMENT'S WARD (build 2026-11-17ju; the owner, 2026-12-11, of the resistance cards' source: "Both", the packs and the challenger of that element; docs/WARD-CARDS.md): kept for good at once
// (js/cards.js equipGrant, as a card bought), said over the robot. The id of the ward given, or null (a style with no ward, or a ward of an element not in the game yet)
function circuitWardPrize(r) {
    const id = r && r.def ? "ward_" + r.def.style : null, c = id && typeof equipCard === "function" ? equipCard(id) : null;
    if (!c || (typeof equipWardReady === "function" && !equipWardReady(c)) || typeof equipGrant !== "function") return null;
    equipGrant(id);
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y + 0.6, text: "AND " + c.name + "!", color: circuitColour(r.def.style), life: 130, vy: -0.03 });
    return id;
}
// ── THE CARRIERS REWARD FOLLOWERS (the owner, 2026-12-13: "It looks good, the carriers need to reward followers"; asked: "Followers, under 3", "All Carriers", "Your squad's average";
// FACILITY-CIRCUIT.md §0 and §4) ──
// Beaten outside the Circuit's tutorial while you have fewer than CIRCUIT.egg.under followers, any Carrier gives you one of its eggs: your choice of class (the tutorial's box: BRAWLER, MAGE,
// TECHNICIAN), an egg of its element, unevolved, at your followers' average level, rounded. With that many or more, no egg: the win pays as before (the first win's pack and ward stay as they are).
// It waits where it stands while the egg waits; its box closes when you walk away and comes back when you return; the egg waiting is saved (circuitEggSave).
// Inside the tutorial its own eggs come after battles 1 and 2 (js/circuittutorial.js): while it runs, none here.
// THE AGENT'S, PROVISIONAL: what counts as a follower (every one you own: the roster, the fallen waiting to come back among them; not only the squad); the rounding (half up: Math.round); none while
// the tutorial runs, whichever Carrier is beaten; the average taken when the box is shown and the egg made; with no follower at all, the Carrier's own level; the line in its box (a Carrier's
// approved tutorial line, CIRCUIT_TUTORIAL.lines.gift, else CIRCUIT.egg.line); one egg waiting at a time (a second Carrier beaten meanwhile gives none); the quest box's words.
// every follower you own (the roster as the save keeps it, js/facilitysave.js followerRosterSnapshot): its level
function circuitRosterLevels() { return circuitRoster().map(a => a.level || 1); }
function circuitRoster() {
    const out = [], live = typeof followers !== "undefined" ? followers : [], mine = a => a && !a.dead && !a.sacrificed && a.isFollower && a.team === "green" && !a.isRival && !a._ctShow;
    for (const a of live) if (mine(a)) out.push(a);
    if (typeof actors !== "undefined") for (const a of actors) if (mine(a) && a.returningToCrystal && live.indexOf(a) < 0) out.push(a);
    if (typeof respawnQueue !== "undefined") for (const e of respawnQueue) if (e && !e.sacrificed) out.push(e);
    return out;
}
function circuitEggLevel(r) { const L = circuitRosterLevels(); if (!L.length) return Math.max(1, (r && r.def && r.def.level) || 1); return Math.max(1, Math.round(L.reduce((s, v) => s + v, 0) / L.length)); }
// would a win over `r` give an egg now? (U: the lineup it sends out; one the tutorial asked for gives the tutorial's egg, not this)
function circuitEggDue(r, U) {
    if (!CIRCUIT.egg.on) return false;   // (SUPERSEDED 2026-12-18: no Carrier gives an egg after the tutorial)
    if (!r || !r.def || !circuitOn() || (U && U.tut) || _ci.egg) return false;
    if (typeof circuitTutorialOn === "function" && circuitTutorialOn()) return false;
    return circuitRosterLevels().length < CIRCUIT.egg.under;
}
function circuitEggPending() { return _ci.egg ? _ci.egg.robot : null; }
function _ciEggRobot() { return _ci.egg ? _ci.robots.find(q => q.id === _ci.egg.robot) || null : null; }
// a robot waits where it is: its egg waits for you (here, or in the tutorial)
function _ciHeld(r) { return !!r && ((_ci.egg && _ci.egg.robot === r.id) || (typeof circuitTutorialHoldsRobot === "function" && circuitTutorialHoldsRobot(r))); }
// a win (circuitTick): the egg offered when it is due. True when it was
function circuitEggWon(r, U) { if (!circuitEggDue(r, U)) return false; _ci.egg = { robot: r.id, away: undefined }; if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return true; }
function _ciEggLine() {
    const r = _ciEggRobot(); if (!r || typeof dialogueSay !== "function") return;
    const el = r.def.style, lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), lv = circuitEggLevel(r), G = typeof CIRCUIT_TUTORIAL !== "undefined" && CIRCUIT_TUTORIAL.lines && CIRCUIT_TUTORIAL.lines.gift;
    dialogueSay(circuitSpeaker(r), (G && G[r.id]) || CIRCUIT.egg.line, { key: "circuit:egg:" + r.id, group: "circuit:egg", hold: true,
        choices: CIRCUIT.egg.classes.map(role => ({ label: typeof roleLabel === "function" ? roleLabel(role) : role, sub: "◆ " + lab + " EGG · LV " + lv, col: r.col, fn: () => typeof eggLookOpen === "function" ? eggLookOpen({ el, col: r.col, lv, roles: CIRCUIT.egg.classes, role, choose: circuitEggChoose }) : circuitEggChoose(role) })) });   // (THE EGG'S CLASS, CLOSE UP: js/circuittutorial.js)
}
// THE EGG CHOSEN: made as the tutorial's is (js/helpers.js spawnFollowerAtCrystal, of the Carrier's element and your class), levelled to your followers' average; it hops from the Carrier to you
function circuitEggChoose(role) {
    const r = _ciEggRobot(); if (!r || CIRCUIT.egg.classes.indexOf(role) < 0 || typeof spawnFollowerAtCrystal !== "function") return null;
    const el = r.def.style, lv = circuitEggLevel(r), a = spawnFollowerAtCrystal(el, role); if (!a) return null;
    a.level = lv; if (typeof xpForLevel === "function") a.xp = xpForLevel(lv); if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(a, true); a.health = a.maxHealth;
    a.x = a.targetX = r.x; a.y = a.targetY = r.y; a._fpPath = null; a.stance = "follow";
    if (typeof _ctFly === "function" && typeof player !== "undefined" && player) {
        const C = CIRCUIT_TUTORIAL, dx = player.x - r.x, dy = player.y - r.y, d = Math.hypot(dx, dy), land = d > 1e-6 && typeof _ctStand === "function" ? _ctStand(player.x - dx / d * C.near, player.y - dy / d * C.near) : [r.x, r.y];
        a._ctHop = true; _ci.hops = (_ci.hops || []).concat([a]); _ctFly(a, land[0], land[1], C.hop + 10, C.peak * 1.4);   // (js/npc.js moves it by its hop alone: circuitTutorialHolds)
    }
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y, text: "◆ " + (typeof energyLabel === "function" ? energyLabel(el) : el) + " " + (typeof roleLabel === "function" ? roleLabel(role) : role) + " EGG · LV " + lv, color: r.col, size: 14, life: 120, vy: -0.03 });
    if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: r.x, y: r.y, radius: 0.9, color: r.col, life: 30 });
    _ci.egg = null; if (typeof dialogueDismiss === "function") dialogueDismiss("circuit:egg");
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
    return a;
}
// each frame (circuitTick): the eggs on their hop land; the box closes when you walk away from the Carrier and comes back when you return (the tutorial's distances: CIRCUIT_TUTORIAL.talk)
function _ciEggTick() {
    if (_ci.hops && _ci.hops.length) for (const a of _ci.hops.slice()) { if (a._flight && typeof _ctStep === "function") _ctStep(a); if (!a._flight || a.dead) { delete a._ctHop; _ci.hops.splice(_ci.hops.indexOf(a), 1); } }
    const E = _ci.egg; if (!E) return;
    const r = _ciEggRobot(); if (!r) { _ci.egg = null; return; }
    if (_ci.active || (typeof cardBattleActive === "function" && cardBattleActive()) || typeof player === "undefined" || !player) return;
    const T = typeof CIRCUIT_TUTORIAL !== "undefined" ? CIRCUIT_TUTORIAL : { talk: 7, talkBack: 0.6 }, d = Math.hypot(player.x - r.x, player.y - r.y), away = d > (E.away ? T.talk - T.talkBack : T.talk);
    if (away !== E.away) { E.away = away; if (away) { if (typeof dialogueDismiss === "function") dialogueDismiss("circuit:egg"); } else _ciEggLine(); }
}
// THE QUEST BOX (js/tutorial.js objectiveCurrent, after the tutorial's): the egg waiting
function circuitEggObjective() {
    const r = _ciEggRobot(); if (!r) return null;
    const lab = typeof energyLabel === "function" ? energyLabel(r.def.style) : String(r.def.style).toUpperCase();
    if (_ci.egg.away !== false) return { key: "ci:egg:" + r.id + ":talk", title: "THE CIRCUIT · AN EGG FOR YOU", body: "GO TALK TO " + (r.id === "carrier_fire" ? "" : "THE ") + r.def.name + ": IT HAS AN EGG FOR YOU."   /* (Toasty is a name, not a title: GO TALK TO TOASTY) */, hint: "IT WAITS WHERE YOU BEAT IT.", col: r.col };
    return { key: "ci:egg:" + r.id, title: "THE CIRCUIT · AN EGG FOR YOU", body: "CHOOSE YOUR " + lab + " EGG'S CLASS.", hint: "TAP BRAWLER, MAGE OR TECHNICIAN.", col: r.col };
}
// THE SAVE (js/facilitysave.js `cegg`): the Carrier whose egg waits; put back after the robots are placed (js/facilityplay.js). A Carrier the game no longer has: nothing waits
function circuitEggSave() { return _ci.egg ? { robot: _ci.egg.robot } : undefined; }
function circuitEggApply(d) {
    _ci.egg = null; if (!CIRCUIT.egg.on || !d || typeof d !== "object" || typeof d.robot !== "string") return false;   /* (an egg that waited in a game saved before 2026-12-18 waits no more) */
    if (!_ci.robots.some(q => q.id === d.robot)) return false;
    _ci.egg = { robot: d.robot, away: undefined }; return true;
}

// ── THE ARENA'S ROBOTS, THE BASIC TIER (the owner, 2026-12-18: "create a basic tier of interactable, duelable robots within the circuit and arena."; docs/FACILITY-CIRCUIT.md §2.12) ──
// Four Carriers roam the rim of the arena's bowl ("Arena rim, they roam"), each in its approved style (§2.8: core BULWARK, toxic BLIGHT, electric CHANNELER, flux TRICKSTER), challenged as any
// robot is. THE STAGES ("Scalable they get tougher decks as you beat them until they get final deck form 4 stages"; "Tougher deck", "Higher level", "More forms"): the arena has ONE stage, 1 to 4,
// shared by the four; beat all four at it and they ALL move up together ("When you beat all four"); at stage 4 they stay. A WIN PAYS ("Pack + ward, first win", "Shards on every win", "By stage:
// 10/20/30/40"): the first win over each its booster pack and its element's ward, as any Carrier's (circuitReward); every win, rematches too, the stage's shards (provisional, until the crowd's
// purse is built: docs/CARD-MARKET.md §2d). An egg, while you own fewer than three followers, as any Carrier's (circuitEggWon: the rule is "All Carriers", and these are Carriers).
// Every number, form, level, name, line and the way they roam: the agent's, PROVISIONAL.
function circuitArenaIs(r) {   /* (one of the four that share a stage: core, toxic, electric, flux) */ return !!r && !!r.def && r.def.rim !== undefined; }
function circuitArenaRobots() { return _ci.robots.filter(circuitArenaIs); }
function circuitArenaStage() { const n = _ci.rec.stage | 0; return Math.max(1, Math.min(CIRCUIT.arena.stages, n || 1)); }
function circuitArenaBeat(id) { return !!_ci.rec.beat[id]; }   // (beaten at the stage the arena is on now)
function circuitArenaShards(stage) { const L = CIRCUIT.arena.shards; return L[Math.max(1, Math.min(L.length, stage || circuitArenaStage())) - 1] || 0; }
// a screen notice, as the game's other news (CARDS RETIRED, js/cards.js): over the middle of the screen. It waits while a panel is open (a first win's pack is revealed over the whole screen) or
// the battle is still up, and is said when you can see it (circuitTick)
function _ciNotice(text, col, up) { (_ci.notes = _ci.notes || []).push({ text, color: col || "#e8f4ff", up: up || 0 }); }
function _ciNotesTick() {
    const L = _ci.notes; if (!L || !L.length || (typeof dialoguePaused === "function" && dialoguePaused()) || (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof battleStageOn === "function" && battleStageOn())) return;
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) for (const n of L) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80 - n.up, text: n.text, color: n.color, size: 16, life: 200, vy: -0.15 });
    L.length = 0;
}
// A WIN over a robot of the arena (circuitTick): the stage's shards, every time; beaten at this stage; all four beaten, every one moves up a stage (never past the last). The shards paid (0: not the arena's)
function circuitArenaWon(r) {
    if (!circuitArenaIs(r)) return 0;
    const A = CIRCUIT.arena, S = circuitArenaStage(), pay = circuitArenaShards(S);
    if (pay > 0 && typeof shardCount === "number") { shardCount += pay; _ciNotice("+\u25c6" + pay + " SHARDS \u00b7 " + r.def.name + " \u00b7 STAGE " + S + " OF " + A.stages, r.col); }
    _ci.rec.beat[r.id] = 1;
    const all = CIRCUIT.robots.filter(R => R.rim !== undefined);
    if (S < A.stages && all.every(R => _ci.rec.beat[R.id])) {
        _ci.rec.stage = S + 1; _ci.rec.beat = {};
        for (const q of circuitArenaRobots()) q.full = circuitLineup(q).forms.length;
        _ciNotice("CORE, TOXIC, ELECTRIC, FLUX \u00b7 STAGE " + (S + 1) + " OF " + A.stages + " \u00b7 THEY GROW STRONGER", "#ffd27a", 34);
    }
    r.full = circuitLineup(r).forms.length;   // (its capsules lit again: a robot of the arena can always be fought again)
    return pay;
}
// A WIN OVER ANY ROBOT (circuitTick; the owner, 2026-12-18, CIRCUIT.solo above): outside the Circuit's tutorial, its stage's shards and its stage (the arena's four together, circuitArenaWon;
// the others each on its own, _ciSoloWon), one energy card of its element with its line, and at stages 3 and 4 its card, once. Said in that order once you can see it (_ciNotice)
function _ciSoloWon(r) {
    const A = CIRCUIT.arena, S = circuitStageOf(r), pay = circuitArenaShards(S);
    if (pay > 0 && typeof shardCount === "number") { shardCount += pay; _ciNotice("+\u25c6" + pay + " SHARDS \u00b7 " + r.def.name + " \u00b7 STAGE " + S + " OF " + A.stages, r.col); }
    if (S < A.stages) { _ci.rec.stages[r.id] = S + 1; _ciNotice(r.def.name + " \u00b7 STAGE " + (S + 1) + " OF " + A.stages + " \u00b7 IT GROWS STRONGER", "#ffd27a", 34); }
    return pay;
}
function circuitWon(r, U) {
    if (!r || !r.def || (U && U.tut) || (typeof circuitTutorialOn === "function" && circuitTutorialOn())) return null;   // (the tutorial's matches pay what they paid)
    const S = circuitStageOf(r), out = { stage: S, shards: circuitArenaIs(r) ? circuitArenaWon(r) : _ciSoloWon(r), energy: null, card: null }, el = r.def.style;
    if (typeof energyAdd === "function" && energyAdd(el, CIRCUIT.energy.n)) {   // (an element whose cards are not found in the save yet gives none: GROUND before Brak's egg)
        out.energy = el; _ciNotice("+" + CIRCUIT.energy.n + " " + (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY CARD", r.col, 68);
        const L = CIRCUIT.lines[r.id], t = L && (r._waterJustUnlocked && L.unlock ? L.unlock : L.energy); r._waterJustUnlocked = false;
        if (t && typeof dialogueSay === "function" && !(typeof circuitTutorialQuiet === "function" && circuitTutorialQuiet(r))) dialogueSay(circuitSpeaker(r), t, { key: "circuit:" + r.id + ":energy:" + (r.wins || 0), group: "circuit:energy:" + r.id });   // (after its line for losing, not in its place; SUDS's first win says the shop and packs have water energy now)
    }
    const id = S >= 3 && CIRCUIT.prizes[r.id] ? CIRCUIT.prizes[r.id][S] : null, k = r.id + ":" + S;
    if (id && !_ci.rec.prize[k] && typeof tacticAdd === "function" && tacticAdd(id, 1)) { _ci.rec.prize[k] = 1; out.card = id; const C = typeof tacticDef === "function" ? tacticDef(id) : null; _ciNotice("A CARD FOR STAGE " + S + " \u00b7 " + (C ? C.name : String(id).toUpperCase()), "#d9b8ff", 102); }
    return out;
}
// ── THE CARRIERS COME AND GO (the owner, 2026-12-29: CIRCUIT.hall; docs/FACILITY-CIRCUIT.md §2.16) ── (the arena's rim walk was here till then)
// THE LINE is the whole rule, and all the save keeps of it: the first `out` of it belong in the Main Hallway, the others behind the door. Each frame, one Carrier at a time at the door, whoever is on the wrong side
// of it goes through: a beaten one in, after a moment and once nothing holds it; then the first waiting out, to a spot of its own. In the Circuit's tutorial nobody new comes out (its two matches are Toasty's and Ice's).
// `in`: behind the door (not drawn, not asked, not tapped); `pass`: on its way through, { out, pts, i }.
function circuitHallLine() { const L = CIRCUIT.hall.line, S = _ci.rec.line; if (!Array.isArray(S)) return (_ci.rec.line = L.slice()); return S; }
function _ciHallMine(r) { return !!r && !!r.def && !!r.def.hall; }
function _ciHallOut(r) { return circuitHallLine().indexOf(r.id) < CIRCUIT.hall.out || _ciHeld(r) || _ciHallWanted(r); }   // (it belongs in the hallway: in the first of the line, or its egg waits for you, or the tutorial's match is with it)
function _ciHallWanted(r) { return typeof circuitTutorialWantsRobot === "function" && circuitTutorialWantsRobot(r); }
function _ciHallAt(d) { const D = CIRCUIT.hall.door; return [D.x + Math.cos(D.dir) * d, D.y + Math.sin(D.dir) * d]; }
function _ciHallBeaten(r) { if (!_ciHallMine(r)) return; const L = circuitHallLine(), i = L.indexOf(r.id); if (i < 0) return; L.splice(i, 1); L.push(r.id); r.left = _ciF(); }   // (to the back; the first waiting is now among the first `out`)
// a spot of the hallway for one to settle on: open floor with a battle's room round it, by no stair, away from the other Carriers and from the door
function _ciHallSpot(r, taken) {
    const Z = r.zone; if (!Z) return null; const s = _ciHallAt(CIRCUIT.hall.door.front), far = (L, x, y, d) => !L.some(q => Math.hypot(q[0] - x, q[1] - y) < d), T = (taken || []).concat(_ci.robots.filter(q => q !== r && !q.in).map(q => [q.homeX, q.homeY]));
    const ok = _ciCells(Z).filter(c => _ciClear(c[0], c[1]) && Math.hypot(c[0] - s[0], c[1] - s[1]) > 5 && far(T, c[0], c[1], 5) && _ciOpen(c[0], c[1], _ciSettle(Z))); if (!ok.length) return null;
    const c = ok[_ciPick(r, ok.length)]; return typeof cardHex === "function" ? cardHex(c[0], c[1]) : c;
}
function _ciHallPlace(taken) {
    const H = CIRCUIT.hall, Z = _ciZone(H.area); if (!Z) return 0; const L = circuitHallLine(), D = H.door, back = _ciHallAt(-D.deep); _ci.open = 0; _ci.wait = 0;
    for (const id of L) { const R = CIRCUIT.robots.find(q => q.id === id); if (!R) continue;
        const r = { id, def: R, x: back[0], y: back[1], homeX: back[0], homeY: back[1], dir: D.dir, homeDir: D.dir, goal: null, zone: Z, fight: null, walk: null, rest: _ciF() + 120 + _ci.robots.length * 90, full: R.forms.length, beaten: false, wins: 0, forms: [], col: circuitColour(R.style), in: true, pass: null };
        const at = L.indexOf(id) < H.out ? _ciHallSpot(r, taken) : null; if (at) { r.in = false; r.x = r.homeX = at[0]; r.y = r.homeY = at[1]; r.dir = r.homeDir = Math.PI / 4; taken.push(at); } _ci.robots.push(r); }
    { const o = CIRCUIT.robots.map(R => R.id); _ci.robots.sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)); }   // (in the list's own order, whoever is out)
    return L.length;
}
// THE LINE CHANGED UNDER THEM (a save put back after they were placed): each on its own side of the door at once, before anybody has seen them
function _ciHallSort() { for (const r of _ci.robots) { if (!_ciHallMine(r)) continue; const out = _ciHallOut(r); r.pass = null; r.left = 0; if (out === !r.in) continue; const at = out ? _ciHallSpot(r) : _ciHallAt(-CIRCUIT.hall.door.deep); if (!at) continue; r.in = !out; r.walk = r.goal = null; r.x = r.homeX = at[0]; r.y = r.homeY = at[1]; } }
function circuitHallPut(id) {   // (for the tests: this one out in the hallway now, first of the line; the second stays, the third goes in)
    const r = _ci.robots.find(q => q.id === id), L = circuitHallLine(), i = L.indexOf(id); if (!r || i < 0) return false; if (!r.in && !r.pass && i < CIRCUIT.hall.out) return true;
    L.splice(i, 1); L.unshift(id); _ciHallSort(); return !r.in; }
function _ciHallHeld() { return !!_ci.active || (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof battleStageOn === "function" && battleStageOn()) || (typeof gameState !== "undefined" && gameState && gameState.running === false) || (typeof dialoguePaused === "function" && dialoguePaused()); }
function _ciHallTick() {
    const H = CIRCUIT.hall, D = H.door, f = _ciF(); if (_ciHallHeld()) return; let who = null; for (const r of _ci.robots) if (r.pass) who = r;
    const near = who ? Math.hypot(who.x - D.x, who.y - D.y) : 99; _ci.open += ((near < 2.6 ? 1 : 0) - _ci.open) * 0.09; if (_ci.open < 0.004) _ci.open = 0;
    if (who) { const P = who.pass, p = P.pts[P.i]; if (near < 1.7 && _ci.open < 0.75) return;   // (it waits for the door)
        const dx = p[0] - who.x, dy = p[1] - who.y, d = Math.hypot(dx, dy); if (d > H.pace) { who.x += dx / d * H.pace; who.y += dy / d * H.pace; const t = Math.atan2(dy, dx) - who.dir; who.dir += Math.atan2(Math.sin(t), Math.cos(t)) * 0.14; return; }
        who.x = p[0]; who.y = p[1]; if (++P.i < P.pts.length) return;
        who.pass = null; who.homeX = who.x; who.homeY = who.y; who.homeDir = who.dir; if (P.out) { who.rest = f + CIRCUIT.stroll.waitMin; who.hush = who.greeted = false; } else { who.in = true; who.walk = null; _ci.wait = f + H.gap; } return; }
    if (f < _ci.wait) return; const way = (a, b) => { const w = typeof facilityPath === "function" ? facilityPath(a[0], a[1], b[0], b[1]) : null; return w && w.length ? w : [b]; }, front = _ciHallAt(D.front), back = _ciHallAt(-D.deep);
    for (const r of _ci.robots) { if (!_ciHallMine(r) || r.in || _ciHallOut(r)) continue;   // a beaten one, in
        if (f - (r.left || 0) < H.stay || r.goal || _ciHeld(r) || _ci.ask === r || (typeof dialogueCurrent === "function" && dialogueCurrent())) return;
        r.walk = null; r.pass = { out: false, pts: way([r.x, r.y], front).concat([back]), i: 0 }; return; }
    if (typeof circuitTutorialOn === "function" && circuitTutorialOn() && !_ci.robots.some(r => r.in && _ciHallWanted(r))) return;
    const tut = typeof circuitTutorialOn === "function" && circuitTutorialOn();
    for (const id of circuitHallLine()) { const r = _ci.robots.find(q => q.id === id); if (!r || !r.in || !_ciHallOut(r) || (tut && !_ciHallWanted(r))) continue;   // the first waiting, out
        const at = _ciHallSpot(r); if (!at) return; r.in = false; r.x = back[0]; r.y = back[1]; r.dir = D.dir; r.full = circuitLineup(r).forms.length; r.pass = { out: true, pts: [front].concat(way(front, at)), i: 0 }; return; }
}
// the door for the 3D view (view3d/carrierdoor.js): where, which way it faces, how far open; none where the floor has none
function circuitDoor() { return circuitOn() && _ci.placed && _ci.robots.some(_ciHallMine) ? _ciDoorV(CIRCUIT.hall.door) : null; }
const _CI_DOOR = { x: 0, y: 0, dir: 0, open: 0 };
function _ciDoorV(D) { _CI_DOOR.x = D.x; _CI_DOOR.y = D.y; _CI_DOOR.dir = D.dir; _CI_DOOR.open = _ci.open; return _CI_DOOR; }
// THE SAVE (js/facilitysave.js `crob`): every robot beaten once (its first win's pack and ward are paid once a save: until 2026-12-18 this was not kept, and a reload paid them again), the arena's
// stage and which of its robots are beaten at it. Put back after the robots are placed (js/facilityplay.js). A game saved before has no `crob`: stage 1, nothing beaten at it, and a robot the
// card market's record says you have beaten (js/cardmarket.js: its losses) counts as beaten once. Anything malformed: as a game saved before.
function circuitSave() {   // (since 2026-12-18 also `stages`: each other robot's own stage above 1; `prize`: the stage 3 and stage 4 cards given, "<robot>:<stage>")
    const st = {}; for (const id in _ci.rec.stages) if (_ci.rec.stages[id] > 1) st[id] = _ci.rec.stages[id];
    return { beaten: Object.keys(_ci.rec.beaten).filter(id => _ci.rec.beaten[id]), stage: circuitArenaStage(), beat: Object.keys(_ci.rec.beat).filter(id => _ci.rec.beat[id]), stages: st, prize: Object.keys(_ci.rec.prize).filter(k => _ci.rec.prize[k]), line: circuitHallLine().slice() };   // (since 2026-12-29 `line`: THE CARRIERS' order, CIRCUIT.hall)
}
function circuitApply(d, saved) {
    const ids = new Set(CIRCUIT.robots.map(R => R.id)), rim = new Set(CIRCUIT.robots.filter(R => R.rim !== undefined).map(R => R.id)), rec = { beaten: {}, stage: 1, beat: {}, stages: {}, prize: {}, line: CIRCUIT.hall.line.slice() };
    const list = (L, ok, into) => { if (Array.isArray(L)) for (const id of L) if (typeof id === "string" && ok.has(id)) into[id] = 1; };
    if (d && typeof d === "object" && !Array.isArray(d)) {
        list(d.beaten, ids, rec.beaten);
        if (Array.isArray(d.line)) { const L = []; for (const id of d.line) if (rec.line.indexOf(id) >= 0 && L.indexOf(id) < 0) L.push(id); for (const id of rec.line) if (L.indexOf(id) < 0) L.push(id); rec.line = L; }   // (each Carrier once, whatever was kept)
        const n = Math.round(Number(d.stage)); if (n >= 1 && n <= CIRCUIT.arena.stages) rec.stage = n;
        list(d.beat, rim, rec.beat);
        if (d.stages && typeof d.stages === "object" && !Array.isArray(d.stages)) for (const id of ids) { const m = Math.round(Number(d.stages[id])); if (!rim.has(id) && m >= 2 && m <= CIRCUIT.arena.stages) rec.stages[id] = m; }
        if (Array.isArray(d.prize)) for (const k of d.prize) if (typeof k === "string" && /^[a-z_]+:[34]$/.test(k) && ids.has(k.split(":")[0])) rec.prize[k] = 1;
        if (rec.stage < CIRCUIT.arena.stages && rim.size && [...rim].every(id => rec.beat[id])) { rec.stage++; rec.beat = {}; }   // (all four beaten and not moved up: moved up now)
    } else if (saved && typeof marketRecord === "function" && typeof marketRobotKey === "function") {
        for (const id of ids) { let o = null; try { o = marketRecord(marketRobotKey(id)); } catch (e) { o = null; } if (o && o.l > 0) rec.beaten[id] = 1; }   // (a game saved before: the market's record of your wins over it)
    }
    _ci.rec = rec; _ciHallSort(); for (const r of _ci.robots) { r.beaten = !!rec.beaten[r.id]; if (!r.forms.length) r.full = circuitLineup(r).forms.length; }
    return rec;
}

// ── R3 · A ROBOT'S FORM FIGHTS BACK (the owner, 2026-12-04: "Real forms, properly"; "Next step") ──
// Its turn in a card battle is an enemy's turn (js/cardbattle.js _cbNextFoe): the battle picks whom it goes for (the one in front of it, as for any creature), walks it into reach if it must,
// and takes its turn away when a status holds it. In its turn it does what that form does every day, its own code under the robots' side (js/npc.js updateRTSNPC calls this inside sideAct("red")):
// a Brawler's or a Technician's hit (js/combat.js followerAttack: its element's move), a Mage's shot (wound up, then sent: js/npc.js _mageShotFire; the shot hits yours, js/game.js). Its hit's
// status (js/combat.js primaryStatusOnHit) lands on yours where the status's own rule lets it take on a follower. Out of its turn it stands still. True: the step was a robot's form's.
// THE AGENT'S, PROVISIONAL: it goes for your squad, never for you (a creature's shot never hits you either: js/game.js). Its second attack and Ultimate (R4, 2026-12-20) are cast by the battle
// (js/cardbattle.js _cbFoeCast) when its robot plans one (js/circuitcards.js _ccCast); in that turn it stands here.
function circuitFoePrey(a, t) { return !(a && a.isRival && typeof player !== "undefined" && t === player); }
function circuitRivalAct(a) {
    if (!a || !a.isRival || a.dead) return false;
    const T = typeof cardBattleTurnInfo === "function" ? cardBattleTurnInfo() : null, t = a.currentTarget;
    if (!T || T.who !== "foe" || T.actor !== a || T.cast || !t || t.dead || !(t.health > 0)) return true;   // (not its turn: it stands; casting its Secondary or Ultimate, R4: its move's own code moves it)
    a._nearestEnemy = t; a._enemyCacheFrame = _ciF();
    const dx = t.x - a.x, dy = t.y - a.y, d = Math.hypot(dx, dy); if (d > 1e-6) { a.dirX = dx / d; a.dirY = dy / d; }   // (it faces what it fights)
    const role = a.role === "hybrid" ? "brawler" : (a.role || "brawler");
    if (role === "sniper") {   // a Mage: its shot from its square, wound up first (as yours: js/npc.js), at one it can see
        if (a._shotWind > 0 || a._shotTarget) return true;
        if (typeof facilitySeesFrom === "function" && !facilitySeesFrom(a.x, a.y, t.x, t.y)) return true;
        if (a.attackCooldown > 0) { a.attackCooldown--; return true; }
        a._shotTarget = t; a._shotWind = a._shotWind0 = Math.max(1, typeof followerRest === "function" ? followerRest(a, MAGE_SHOT_WINDUP) : MAGE_SHOT_WINDUP); return true;
    }
    if (d > Math.max(1.6, (t.bodyR || 0) + 0.4)) return true;   // (out of reach: RUN's last hits have no walk; the battle's turn walks it next to its prey)
    if (typeof followerAttack === "function") followerAttack(a, t);   // a Brawler's or a Technician's hit, from the hex next to it
    return true;
}

// ── THE CHALLENGE: TWO BARS (the owner, 2026-12-18: "whenever the player is challenging or is challenged [...] it has a really boring UI at the bottom it should be more like Pokémon whenever you
// get into battle or it flashes on the side with two different bars and it has the pictures of [...] the challengers"). In place of the plain card at the bottom (CHALLENGE? till build 2026-11-17lb):
// the screen darkens, the robot's bar sweeps in from the right across the top, its picture at its end in its style's colour, its name, what it sends out and what a win gives; yours from the left
// across the bottom, your cube's picture, YOU and your squad; a flash, VS between them; CHALLENGE and NOT NOW under them. CHALLENGE sweeps the bars out the way they were going as its forms pop out.
// A robot's own challenge (it led you to its fight: circuitChallenge's `led`) shows the bars without buttons for CIRCUIT.vs.hold and goes on by itself. The pictures are the challengers', not their
// forms (the robot's the talking box's, js/dialogue.js _dlgRobotPic; yours the hand's YOU plate's, js/cardfan.js _cfYouModel). Its look, sizes and timings: the agent's, provisional
const _CI_CSS = "#circuitPrompt{position:fixed;inset:0;z-index:46;display:none;overflow:hidden;pointer-events:auto;color:#e8f4ff;font:700 13px var(--neo-font,monospace);text-transform:uppercase;letter-spacing:.06em;--ci:#19e6c1;--you:#19e6c1}" +
    "#circuitPrompt.open{display:block}#circuitPrompt.leave,#circuitPrompt.through{pointer-events:none}" +
    "#circuitPrompt .vs-dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(3,6,14,.3),rgba(3,6,14,.84) 75%),repeating-linear-gradient(-4deg,transparent 0 26px,rgba(255,255,255,.045) 26px 28px);animation:ciDim .26s ease-out both}" +
    "#circuitPrompt .vs-bar{position:absolute;left:-10vw;right:-10vw;height:clamp(118px,20vh,180px);display:flex;align-items:center;background:#0a1124;border-top:5px solid var(--c);border-bottom:5px solid var(--c);box-shadow:0 10px 30px rgba(0,0,0,.55)}" +
    "#circuitPrompt .vs-bar::before{content:'';position:absolute;inset:0;background:linear-gradient(var(--to),var(--c) 0%,transparent 58%);opacity:.5}" +
    "#circuitPrompt .vs-bar::after{content:'';position:absolute;left:0;right:0;top:22%;height:2px;background:linear-gradient(var(--to),rgba(255,255,255,.7),transparent 70%)}" +
    "#circuitPrompt .vs-bar.them{--c:var(--ci);--to:270deg;top:17vh;flex-direction:row-reverse;transform:rotate(-4deg);animation:ciInR .34s cubic-bezier(.2,.9,.25,1) both}" +
    "#circuitPrompt .vs-bar.you{--c:var(--you);--to:90deg;top:58vh;transform:rotate(-4deg);animation:ciInL .34s .08s cubic-bezier(.2,.9,.25,1) both}" +
    "#circuitPrompt .vs-face{position:relative;z-index:1;flex:none;width:clamp(150px,27vh,236px);height:clamp(150px,27vh,236px);margin:-7vh 2vw 0 calc(10vw + 2.5vw)}#circuitPrompt .them .vs-face{margin:-7vh calc(10vw + 2.5vw) 0 2vw}" +   /* (the picture at the screen's edge, its words right beside it) */
    "#circuitPrompt .vs-face::before{content:'';position:absolute;inset:6%;background:radial-gradient(circle at 50% 42%,var(--c),#0a1124 72%);clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);opacity:.85}" +
    "#circuitPrompt .vs-pic{position:relative;width:100%;height:100%;transform:rotate(4deg)}" +
    "#circuitPrompt .vs-words{position:relative;z-index:1;flex:1;min-width:0}#circuitPrompt .them .vs-words{text-align:right}" +
    "#circuitPrompt .vs-tag{display:block;font:italic 900 clamp(12px,1.8vh,15px)/1.1 var(--neo-font,monospace);letter-spacing:.14em;color:var(--c)}" +
    "#circuitPrompt h3{margin:4px 0 0;white-space:nowrap;font:italic 900 clamp(36px,7.4vh,68px)/1 var(--neo-font,monospace);letter-spacing:.04em;color:#fff;text-shadow:3px 3px 0 rgba(0,0,0,.6)}" +
    "#circuitPrompt .vs-vs{position:absolute;left:50%;top:49vh;transform:translate(-50%,-50%) skewX(-10deg);font:italic 900 clamp(72px,14vh,132px)/1 var(--neo-font,monospace);letter-spacing:-.02em;color:#fff;text-shadow:5px 5px 0 var(--ci),-5px -5px 0 var(--you),0 0 30px rgba(255,255,255,.5);animation:ciVs .42s .3s cubic-bezier(.2,1.5,.4,1) both}" +
    "#circuitPrompt .vs-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;animation:ciFlash .45s .3s ease-out forwards}" +
    "#circuitPrompt.leave .vs-bar.them{animation:ciOutL .34s ease-in forwards}#circuitPrompt.leave .vs-bar.you{animation:ciOutR .34s ease-in forwards}#circuitPrompt.leave .vs-vs{animation:ciVsOut .3s ease-in forwards}" +
    "#circuitPrompt.leave .vs-dim{animation:ciDimOut .36s ease-in forwards}" +
    "@keyframes ciDim{from{opacity:0}to{opacity:1}}@keyframes ciDimOut{from{opacity:1}to{opacity:0}}" +
    "@keyframes ciInR{0%{transform:translateX(115%) rotate(-4deg)}80%{transform:translateX(-1.5%) rotate(-4deg)}100%{transform:translateX(0) rotate(-4deg)}}" +
    "@keyframes ciInL{0%{transform:translateX(-115%) rotate(-4deg)}80%{transform:translateX(1.5%) rotate(-4deg)}100%{transform:translateX(0) rotate(-4deg)}}" +
    "@keyframes ciOutL{from{transform:translateX(0) rotate(-4deg)}to{transform:translateX(-120%) rotate(-4deg)}}@keyframes ciOutR{from{transform:translateX(0) rotate(-4deg)}to{transform:translateX(120%) rotate(-4deg)}}" +
    "@keyframes ciVs{0%{opacity:0;transform:translate(-50%,-50%) skewX(-10deg) scale(2.6)}100%{opacity:1;transform:translate(-50%,-50%) skewX(-10deg) scale(1)}}@keyframes ciVsOut{to{opacity:0;transform:translate(-50%,-50%) skewX(-10deg) scale(1.8)}}" +
    "@keyframes ciFlash{0%{opacity:.9}100%{opacity:0}}" +
    "@media (prefers-reduced-motion:reduce){#circuitPrompt *{animation-duration:.01s!important;animation-delay:0s!important}}";
// No buttons since 2026-12-26 (THE ROBOTS TALK FIRST: the yes was given to its words; until then CHALLENGE and NOT NOW stood under the bars): up, you are in the fight, and they sweep out by
// themselves (CIRCUIT.vs.hold). `how`: "led" for a robot that led you out of a room too small and turned (CHALLENGES YOU!)
function circuitPrompt(r, how) {
    if (typeof document === "undefined" || !document.createElement || !document.body) return false;
    if (!_ci.el) {
        const st = document.createElement("style"); st.textContent = _CI_CSS; (document.head || document.body).appendChild(st);
        const el = document.createElement("div"); el.id = "circuitPrompt"; el.setAttribute("role", "dialog"); document.body.appendChild(el); _ci.el = el;
        el.addEventListener("click", ev => ev.stopPropagation()); el.addEventListener("pointerdown", ev => ev.stopPropagation());   // (a tap on the bars does nothing, under them neither, until the battle is up: `through`, circuitTick)
    }
    if (!r) { _ci.prompt = null; if (!_ci.leaving) _ci.el.classList.remove("open"); return true; }   // (sweeping out: its own timer shuts it, _ciVsLeave)
    _ciVsStop(); _ci.prompt = r; const led = how === "led";
    const arena = circuitArenaIs(r), staged = !circuitLineup(r).tut && !(typeof circuitTutorialOn === "function" && circuitTutorialOn()), stage = staged ? " \u00b7 STAGE " + circuitStageOf(r) + " OF " + CIRCUIT.arena.stages : "";   /* (its stage: every robot has four since 2026-12-18, the arena's four one between them; none in the tutorial) */
    const ys = typeof partyMembers === "function" ? partyMembers().length : 0, yt = (typeof playerClassKey !== "undefined" && playerClassKey && typeof className === "function" ? className(playerClassKey) + " \u00b7 " : "") + (ys ? "YOUR SQUAD \u00b7 " + ys + (ys === 1 ? " FOLLOWER" : " FOLLOWERS") : "CHALLENGER");
    const tag = (typeof energyLabel === "function" ? energyLabel(r.def.style) : String(r.def.style || "").toUpperCase()) + " \u00b7 " + (led ? "CHALLENGES YOU!" : "CHALLENGER") + stage + ((arena ? circuitArenaBeat(r.id) : r.beaten) ? " \u00b7 BEATEN" : "");   // (an arena robot's stage and BEATEN in this line, not after its name: too long there for the bar)
    if (_ci.el.style && typeof _ci.el.style.setProperty === "function") { _ci.el.style.setProperty("--ci", r.col); _ci.el.style.setProperty("--you", typeof playerClassKey !== "undefined" && playerClassKey && typeof classColour === "function" ? classColour(playerClassKey) : "#19e6c1"); }
    _ci.el.innerHTML = '<div class="vs-dim"></div><div class="vs-bar them"><div class="vs-face"><canvas class="vs-pic" width="240" height="240"></canvas></div><div class="vs-words"><i class="vs-tag">' + tag + "</i><h3>" + r.def.name + "</h3></div></div>" +   /* (no line-up, prize or rating under it: the owner, 2026-12-18, "don't need all that extra jazz about sends out one form at level 4") */
        '<div class="vs-bar you"><div class="vs-face"><canvas class="vs-pic" width="240" height="240"></canvas></div><div class="vs-words"><i class="vs-tag">' + yt + '</i><h3>YOU</h3></div></div><b class="vs-vs">VS</b><div class="vs-flash"></div>';
    _ci.el.classList.add("open"); _ci.el.classList.remove("through");
    _ciVsPics(r, 0); if (typeof setTimeout === "function") _ci.holdT = setTimeout(_ciVsLeave, CIRCUIT.vs.hold);
    return true;
}
// the two pictures: the robot's (its style's colour on its accents) and your cube's; again a little later while a picture is still loading
function _ciVsPics(r, n) {
    const el = _ci.el, cs = el && el.querySelectorAll ? el.querySelectorAll("canvas.vs-pic") : null; if (!cs || cs.length < 2 || _ci.prompt !== r) return;
    let done = 0; const R = typeof _dlgRobotPic === "function" ? _dlgRobotPic(r.col, r.id) : null, g = cs[0].getContext ? cs[0].getContext("2d") : null;
    if (R && g) { g.clearRect(0, 0, cs[0].width, cs[0].height); g.drawImage(R, 0, 0, cs[0].width, cs[0].height); done++; }
    try { if (typeof _cfYouModel === "function" && _cfYouModel(cs[1])) done++; else if (typeof _cbYouThumb === "function") _cbYouThumb(cs[1], "#19e6c1"); } catch (e) { /* (no picture: the plate alone) */ }
    if (done < 2 && n < 20 && typeof setTimeout === "function") setTimeout(() => _ciVsPics(r, n + 1), 250);
}
// the bars sweep out the way they came in going on, then it shuts
function _ciVsStop() { if (_ci.holdT) clearTimeout(_ci.holdT); if (_ci.doneT) clearTimeout(_ci.doneT); _ci.holdT = _ci.doneT = 0; _ci.leaving = false; if (_ci.el) _ci.el.classList.remove("leave"); }
function _ciVsLeave() {
    const el = _ci.el; if (!el || _ci.leaving) return; if (_ci.holdT) clearTimeout(_ci.holdT); _ci.holdT = 0; _ci.leaving = true; _ci.prompt = null; el.classList.add("leave");
    const done = () => { _ci.doneT = 0; _ci.leaving = false; el.classList.remove("leave"); el.classList.remove("open"); };
    if (typeof setTimeout === "function") _ci.doneT = setTimeout(done, CIRCUIT.vs.out); else done();
}
// for the 3D view (view3d/gamemap.js): each robot's place, turn, colour and how many of its capsules are full
function circuitView() { return circuitOn() ? _ci.robots : null; }
function circuitFoe() { const A = _ci.active; return A && A.battle && typeof _cb !== "undefined" && _cb.phase === "on" ? A.r : null; }   // (the robot you are battling now, or null: a Carrier's little one looks out only then, view3d/gameview.js peeker)

// ── SUDS, WATER'S UNLOCK AND THE INSECTS (the owner, 2026-12-23) ──
// Beating SUDS gives a water energy card on every win (circuitWon, as every robot gives its element's) and the first win unlocks WATER energy in the card shop's singles and in
// card packs: `hadFound` (js/config.js) with the save's `had` record, exactly GROUND's pattern from Brak's egg. Idempotent: a repeat win, or a save that already had WATER,
// changes nothing and pays its normal prizes.
// His quest: he purifies the chamber's water so the wildlife down here survives, and asks you to catch one of each of six kinds of insect in the wet rooms of The Underground.
// They are collectibles, never creatures: no fight, no health, nothing hostile (the removed bugs/ants stay removed) — walk up to one and it is caught, gently, in a jar.
// The quest's record is the quests' own (`suds` in _fp.quests, saved as `quests`: js/quests.js QUEST_FRESH); catching every kind and returning to him pays a choice of one
// first-tier (UNREFINED) equipment card, granted to the collection (equipGrant). The kinds, rooms and words are the agent's, PROVISIONAL.
const CIRCUIT_INSECTS = [
    { id: "filter_moth",    name: "FILTER MOTH",    room: "sd_purification",   at: [0.78, 0.24], col: "#ffe9a8", wing: "#fff3cf", hint: "THE PURIFICATION CHAMBER, BY THE TANKS" },
    { id: "drain_beetle",   name: "DRAIN BEETLE",   room: "sd_drain_south",    at: [0.24, 0.62], col: "#7fe0c3", wing: "#b9f4df", hint: "DRAIN HALL, ALONG THE SOUTH WALK" },
    { id: "channel_skipper", name: "CHANNEL SKIPPER", room: "sd_west_walk_s",  at: [0.62, 0.5],  col: "#8fd0ff", wing: "#d8f1ff", hint: "THE WEST CHANNEL'S SOUTH WALK" },
    { id: "junction_firefly", name: "JUNCTION FIREFLY", room: "sd_junction_ring_e", at: [0.5, 0.2], col: "#ffe733", wing: "#fff7b0", hint: "ROUND JUNCTION'S EAST RING" },
    { id: "rubble_cricket", name: "RUBBLE CRICKET", room: "sd_east_rubble",    at: [0.7, 0.66], col: "#ffb37a", wing: "#ffd9b8", hint: "EAST RUBBLE, AMONG THE STONES" },
    { id: "central_damselfly", name: "CENTRAL DAMSELFLY", room: "sd_central_walk_e", at: [0.5, 0.72], col: "#c09aff", wing: "#e4d6ff", hint: "THE CENTRAL CHANNEL'S EAST WALK" },
];
function circuitSuds() { return _ci.robots.find(q => q.id === "suds") || null; }
function circuitWaterUnlock(r) {
    if (!r || r.id !== "suds" || typeof elementHadAdd !== "function" || (typeof elementHad === "function" && elementHad("water"))) return false;
    elementHadAdd("water"); r._waterJustUnlocked = true;
    _ciNotice("WATER ENERGY UNLOCKED · THE CARD SHOP AND CARD PACKS HAVE IT NOW", r.col, 102);
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: r.x, y: r.y + 1.2, text: "WATER ENERGY UNLOCKED!", color: r.col, life: 150, vy: -0.03 });
    return true;
}
function circuitInsectState() { return typeof questState === "function" ? questState("suds") : { startedAt: 0, caught: "", rewardAt: 0, rewardCard: "" }; }
function circuitInsectCaught() { const Q = circuitInsectState(); return String(Q.caught || "").split(",").filter(id => CIRCUIT_INSECTS.some(k => k.id === id)); }
function circuitInsectCount() { return circuitInsectCaught().length; }
function circuitInsectAll() { return circuitInsectCount() >= CIRCUIT_INSECTS.length; }
function circuitInsectObjective() {
    const Q = circuitInsectState(), n = circuitInsectCount(), total = CIRCUIT_INSECTS.length;
    if (Q.startedAt && !Q.rewardAt) {
        if (circuitInsectAll()) return { key: "suds:insects:return", title: "SUDS · THE INSECTS " + n + "/" + total, body: "EVERY KIND CAUGHT. TAKE THEM BACK TO SUDS IN THE PURIFICATION CHAMBER.", hint: "HE HAS A FIRST-TIER EQUIPMENT CARD FOR YOU TO CHOOSE.", col: "#4fb6ff" };
        const left = CIRCUIT_INSECTS.filter(k => circuitInsectCaught().indexOf(k.id) < 0);
        return { key: "suds:insects:" + n, title: "SUDS · THE INSECTS " + n + "/" + total, body: "CATCH ONE OF EACH KIND IN THE WET ROOMS, GENTLY: " + left.map(k => k.name).join(", ") + ".", hint: "NEXT: " + left[0].name + " — " + left[0].hint + ". WALK UP TO IT TO CATCH IT.", col: "#4fb6ff" };
    }
    // not taken yet: only while you are down in The Underground, so it never hijacks the objective upstairs
    const R = typeof facilityRoomAt === "function" && typeof _fp !== "undefined" && _fp && typeof player !== "undefined" ? facilityRoomAt(player.x, player.y, _fp.F) : null;
    if (!Q.rewardAt && R && typeof R.id === "string" && R.id.slice(0, 3) === "sd_") {
        const beaten = circuitSuds() && circuitSuds().beaten, had = typeof elementHad === "function" && elementHad("water");
        return { key: "suds:find", title: "THE PURIFICATION CHAMBER", body: beaten || had ? "SUDS KEEPS THE WATER PURE THERE SO THE WILDLIFE SURVIVES. HE COULD USE A HAND." : "SUDS KEEPS THE WATER PURE THERE SO THE WILDLIFE SURVIVES. BEAT HIM FOR A WATER ENERGY CARD AND WATER ENERGY IN THE SHOP AND PACKS.", hint: "EAST OF ROUND JUNCTION.", col: "#4fb6ff" };
    }
    return null;
}
// where an insect waits: a walkable cell of its room nearest its mark in the room's bounds, clear of doorways; made once a map and kept on the kind
function _ciInsectSpot(k) {
    if (k._spot !== undefined) return k._spot;
    const cs = typeof partyRoomCells === "function" ? partyRoomCells(k.room) : []; if (!cs.length) return null;   // (not cached: the map may not be built yet)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of cs) { x0 = Math.min(x0, c[0]); y0 = Math.min(y0, c[1]); x1 = Math.max(x1, c[0]); y1 = Math.max(y1, c[1]); }
    const tx = x0 + (x1 - x0) * k.at[0], ty = y0 + (y1 - y0) * k.at[1];
    let best = null, bd = Infinity;
    for (const c of cs) { if (!_ciClear(c[0], c[1])) continue; const d = Math.hypot(c[0] - tx, c[1] - ty); if (d < bd) { bd = d; best = c; } }
    if (!best) best = cs[0];
    const h = typeof cardHex === "function" ? cardHex(best[0], best[1]) : best;
    return (k._spot = [h[0], h[1]]);
}
// the insects in the world as items the facility draws (js/facilityplay.js drawFacilityItem asks circuitInsectDraw), put there once the quest is taken and taken away as caught
function circuitInsectPlace() {
    if (typeof _fp === "undefined" || !_fp || !_fp.items) return 0;
    const Q = circuitInsectState(), caught = circuitInsectCaught();
    _fp.items = _fp.items.filter(i => i.fp !== "insect" || (Q.startedAt && !Q.rewardAt && caught.indexOf(i.insect) < 0));
    if (!Q.startedAt || Q.rewardAt) return 0;
    let n = 0;
    for (const k of CIRCUIT_INSECTS) {
        if (caught.indexOf(k.id) >= 0 || _fp.items.some(i => i.fp === "insect" && i.insect === k.id)) continue;
        const s = _ciInsectSpot(k); if (!s) continue;
        _fp.items.push({ type: "fp", fp: "insect", id: "insect_" + k.id, insect: k.id, room: k.room, x: s[0], y: s[1], depth: s[0] + s[1] + 0.05, base: (typeof facilityRoomHeight === "function" ? facilityRoomHeight(k.room, _fp.F) : 0) * (typeof FP_ELEV_PX === "number" ? FP_ELEV_PX : 34), seed: k.id.length * 7 });
        n++;
    }
    return n;
}
function circuitInsectTick() {
    if (!circuitOn() || _ci.active || (typeof cardBattleActive === "function" && cardBattleActive())) return;
    const Q = circuitInsectState(); if (!Q.startedAt || Q.rewardAt) return;
    circuitInsectPlace();
    if (typeof player === "undefined" || !player || !_fp || !_fp.items) return;
    for (const it of _fp.items.slice()) {
        if (it.fp !== "insect" || Math.hypot(it.x - player.x, it.y - player.y) > 1.35) continue;
        circuitInsectCatch(it.insect);
    }
}
function circuitInsectCatch(id) {
    const k = CIRCUIT_INSECTS.find(q => q.id === id), Q = circuitInsectState(); if (!k || !Q.startedAt || Q.rewardAt) return false;
    const caught = circuitInsectCaught(); if (caught.indexOf(id) >= 0) return false;
    caught.push(id); Q.caught = caught.join(",");
    if (typeof _fp !== "undefined" && _fp && _fp.items) _fp.items = _fp.items.filter(i => !(i.fp === "insect" && i.insect === id));
    const n = caught.length, total = CIRCUIT_INSECTS.length;
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 100, text: "CAUGHT · " + k.name + " · " + n + "/" + total, color: k.col, life: 170, vy: -0.12, size: 15 });
    if (typeof elementEffects !== "undefined" && typeof player !== "undefined" && player) elementEffects.push({ type: "ring", x: player.x, y: player.y, radius: 0.8, color: k.col, life: 28 });
    const r = circuitSuds();
    if (r && typeof dialogueSay === "function") dialogueSay(circuitSpeaker(r), circuitInsectAll()
        ? "That's every kind! Oh, well done \u2014 bring them back to me in the Purification Chamber and I'll let you choose a first-tier equipment card."
        : "A " + k.name.toLowerCase() + "! Gently now \u2014 " + n + " of " + total + " kinds. The water stays pure, and so do they.",
        { key: "suds:insect:" + id, group: "suds:insects" });
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
    return true;
}
// SUDS talks on a visit (circuitTick): the quest offered, its progress, or its reward. True when he said something of the quest's (else his hello)
function circuitSudsTalk(r) {
    const Q = circuitInsectState(); if (typeof dialogueSay !== "function") return false;
    if (!Q.startedAt) {
        dialogueSay(circuitSpeaker(r), [
            "Oh! Hello. Mind the filters, please \u2014 I'm Suds. I keep this water pure so the little wildlife down here can survive.",
            "Would you help me check on them? Catch one of each of six kinds of insect in the wet rooms \u2014 gently, in a jar, no fighting. Bring them all back and you can choose a first-tier equipment card."],
            { key: "suds:quest:offer", group: "circuit:suds", hold: true, choices: [
                { label: "HELP SUDS", sub: "CATCH SIX KINDS OF INSECT", col: r.col, fn: () => circuitInsectStart(r) },
                { label: "NOT NOW", sub: "MAYBE LATER", col: "#8aa0c8", fn: () => dialogueDismiss("circuit:suds") } ] });
        return true;
    }
    if (!Q.rewardAt && circuitInsectAll()) { circuitInsectReward(r); return true; }
    if (!Q.rewardAt) {
        const n = circuitInsectCount(), left = CIRCUIT_INSECTS.filter(k => circuitInsectCaught().indexOf(k.id) < 0);
        dialogueSay(circuitSpeaker(r), "How are they? " + n + " of " + CIRCUIT_INSECTS.length + " kinds so far. Still out there: " + left.map(k => k.name.toLowerCase()).join(", ") + ". Gently, now \u2014 walk right up to one and it'll hop in the jar.",
            { key: "suds:quest:progress:" + n, group: "circuit:suds" });
        return true;
    }
    return false;
}
function circuitInsectStart(r) {
    const Q = circuitInsectState(); if (Q.startedAt) return false;
    Q.startedAt = Math.max(1, typeof techClock === "number" ? techClock : (typeof frame === "number" ? frame : 1));
    circuitInsectPlace();
    if (r && typeof dialogueSay === "function") dialogueSay(circuitSpeaker(r), "Thank you! Six kinds, one of each: " + CIRCUIT_INSECTS.map(k => k.name.toLowerCase()).join(", ") + ". They're in the wet rooms \u2014 your quest box knows where. I'll keep the water pure while you look.",
        { key: "suds:quest:started", group: "circuit:suds", now: true });
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
    return true;
}
// the reward: a choice of one first-tier (UNREFINED) equipment card, by kind first so the box stays readable, then the card itself
function circuitInsectRewardCards(kind) {
    if (typeof equipCards !== "function") return [];
    return Object.values(equipCards()).filter(c => c && !c.test && c.rarity === "unrefined" && (!kind || c.kind === kind));
}
function circuitInsectReward(r, kind) {
    const Q = circuitInsectState(); if (!Q.startedAt || Q.rewardAt || !circuitInsectAll() || typeof dialogueSay !== "function") return false;
    r = r || circuitSuds(); if (!r) return false;
    if (!kind) {
        const kinds = [["element", "ELEMENT CARDS"], ["subclass", "SPECIES CARDS"], ["class", "CLASS CARDS"], ["tactic", "TACTIC EQUIPMENT"]];
        dialogueSay(circuitSpeaker(r), "Every kind, safe and sound \u2014 look at them glow. The water's pure and the wildlife survives another day, thanks to you. Choose a first-tier equipment card: which sort?",
            { key: "suds:quest:reward", group: "circuit:suds", hold: true, now: true, choices: kinds.filter(([k]) => circuitInsectRewardCards(k).length).map(([k, label]) => ({ label, sub: circuitInsectRewardCards(k).length + " FIRST-TIER CARDS", col: r.col, fn: () => circuitInsectReward(r, k) })) });
        return true;
    }
    const cards = circuitInsectRewardCards(kind);
    dialogueSay(circuitSpeaker(r), "One of these, then. Whichever you choose is yours for good.",
        { key: "suds:quest:reward:" + kind, group: "circuit:suds", hold: true, now: true, perRow: 3, choices: cards.map(c => ({ label: c.name, sub: c.text, col: r.col, fn: () => circuitInsectRewardChoose(r, c.id) }))
            .concat([{ label: "BACK", sub: "CHOOSE A SORT", col: "#8aa0c8", fn: () => circuitInsectReward(r) }]) });
    return true;
}
function circuitInsectRewardChoose(r, id) {
    const Q = circuitInsectState(), c = typeof equipCard === "function" ? equipCard(id) : null;
    if (!Q.startedAt || Q.rewardAt || !circuitInsectAll() || !c || c.rarity !== "unrefined") return false;
    Q.rewardAt = Math.max(1, typeof techClock === "number" ? techClock : (typeof frame === "number" ? frame : 1)); Q.rewardCard = id;
    if (typeof equipGrant === "function") equipGrant(id);
    circuitInsectPlace();
    if (r && typeof dialogueSay === "function") dialogueSay(circuitSpeaker(r), c.name + " \u2014 a fine choice. It's in your collection now. Thank you for keeping them safe; I'll let them go by the clean water tonight.",
        { key: "suds:quest:rewarded", group: "circuit:suds", now: true });
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 100, text: "EQUIPMENT CARD · " + c.name, color: "#d9b8ff", life: 180, vy: -0.12, size: 15 });
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
    return true;
}
// an insect drawn where it waits (js/facilityplay.js drawFacilityItem): a little glowing body, wings and legs, bobbing over the wet floor, its name when you are near
function circuitInsectDraw(it) {
    const k = CIRCUIT_INSECTS.find(q => q.id === it.insect); if (!k || typeof ctx === "undefined" || typeof _fpP !== "function") return;
    const f = typeof frame === "number" ? frame : 0, bob = Math.sin(f * 0.09 + it.seed) * 3, c = _fpP(it.x, it.y, 16 + bob), g = _fpP(it.x, it.y, 2);
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.32)"; ctx.beginPath(); ctx.ellipse(g[0], g[1], 13, 5, 0, 0, 6.2832); ctx.fill();
    if (typeof _fpGlow === "function") _fpGlow(c[0], c[1], 30 + Math.sin(f * 0.11 + it.seed) * 4, k.col, 0.4);
    const flap = Math.sin(f * 0.55 + it.seed) * 0.45;
    ctx.strokeStyle = "#14202a"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(c[0] + s * 3, c[1] + 2 + i * 2); ctx.lineTo(c[0] + s * (10 + i * 2), c[1] + 7 + i * 3); ctx.stroke(); }
    ctx.fillStyle = k.wing; ctx.globalAlpha = 0.78;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(c[0], c[1] - 2); ctx.rotate(s * (0.65 + flap)); ctx.beginPath(); ctx.ellipse(s * 11, 0, 11, 4.5, 0, 0, 6.2832); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = 1; ctx.fillStyle = k.col; ctx.strokeStyle = "#14202a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(c[0], c[1], 7, 10, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(c[0], c[1] - 11, 5, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = k.col; ctx.lineWidth = 2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(c[0] + s * 3, c[1] - 15); ctx.quadraticCurveTo(c[0] + s * 9, c[1] - 22, c[0] + s * 12, c[1] - 18); ctx.stroke(); }
    ctx.fillStyle = "#14202a"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(c[0] + s * 2.4, c[1] - 12, 1.5, 0, 6.2832); ctx.fill(); }
    if (typeof player !== "undefined" && player && Math.hypot(it.x - player.x, it.y - player.y) <= 4.5) {
        ctx.font = "900 11px " + (typeof UI_FONT !== "undefined" ? UI_FONT : "sans-serif"); ctx.textAlign = "center"; ctx.textBaseline = "bottom";
        ctx.lineWidth = 4; ctx.strokeStyle = "rgba(4,10,16,0.85)"; ctx.strokeText(k.name, c[0], c[1] - 26); ctx.fillStyle = k.col; ctx.fillText(k.name, c[0], c[1] - 26);
    }
    ctx.restore();
}
