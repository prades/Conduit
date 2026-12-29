// Runs every Conduit test suite. `node tests/run.js`
// The suites run side by side, one per core (the owner, 2026-11-10: "What can be done about long testing periods"; one at a time a full run took 28 minutes, four at a time 12),
// each in its own process; each suite's output is printed whole, in the list's order, so a run reads as it always did (scratchpad comparisons parse the same "══ … (file.js)"
// headers and "  FAIL" lines). After each suite: its time.
//   node tests/run.js                     every suite, as many at once as there are cores
//   node tests/run.js --jobs=1            one at a time, as before
//   node tests/run.js moves bible         only the suites named (with or without .js)
const { spawn } = require('child_process');
const path = require('path');
const os = require('os');

const SUITES = [
    ['THE FOUNDATION: the facility is the whole game, nothing of the old strip game is left, a kill pays on the spot', 'foundation.js'],
    ['load order + render order', 'loadorder.js'],
    ['declared globals',         'globals.js'],
    ['boot check',               'boot.js'],
    ['the start: the start screen, the staged start, the sheets it waits for, failures and retries, the clock once, the readout', 'startup.js'],
    ['phones are told to play on an iPad (the rule, and the real page as an iPhone, an iPad today and an old one, ?anydevice, ?attract)', 'phonegate.js'],
    ['the players\' page: play.html and its one script (dist/conduit.js) fresh, the boot check kept, the way in from game.html, and the same names as file by file in a real browser', 'bundle.js'],
    ['the live 3D test room (lab3d/, a test page apart from the game): its page, bundle and three.js r128 (vendor/); in a real browser it starts, draws and moves, with WebGL 1 too; its switches; a finger turns it', 'lab3d.js'],
    ['the game\'s 3D view (?engine=3d, docs/VIEW-3D.md): dist/view3d.js fresh; off, nothing of it; on, in a real browser, the lab floor drawn by the game\'s own camera, its bodies, doors, light and floor marks; away in 2D; a failure in 2D', 'view3d.js'],
    ['The test chamber (?testchamber, docs/TEST-CHAMBER.md): without the flag the game as it was; with it a plain room the 3D view builds, the start in it, nothing kept, any squad, any enemy and level, every energy card in stock; its panel worked in a real browser, and a card battle begun', 'testchamber.js'],
    ['The glass look (js/config.js GLASS, game.html "THE GLASS LOOK", docs/UI-STYLE.md): the 3D game\'s only; in a real browser the HUD off a battle as the draft laid it out (the strip, the deck\'s lens, ROSTER and the squad\'s bays with their map utilities, THE CORE\'s pane), and ?glass=off the look before it', 'glass.js'],
    ['THE EVOLVE ROOM (js/evolveroom.js, view3d/evolveroom.js, docs/UI-STYLE.md "The evolve room"): the class it evolves into (js/energy.js), the wheel\'s places, ACCEPT, the hooks; in a real browser opened from the glass roster, filled, turned, its class switched, a lock, the keys, a swipe, BACK, ACCEPT', 'evolveroom.js'],
    ['The catalog (catalog.html, its stage ?testchamber&showcase, the practice dummy; docs/CATALOG.md): the page is the code\'s, lists what the game has with a picture each, the home page links it; without the flag the game as it was; in a real browser every kind plays its attacks on the dummy, a tap plays the one chosen, a drag turns', 'catalog.js'],
    ['The Circuit, R1 and R2 (?hexfloor, js/circuit.js, docs/FACILITY-CIRCUIT.md): without the map nothing of it; with it two Carriers in their styles\' colours and no health, a robot\'s form on the red side in none of your lists, a challenge too far refused; in a real browser a challenge, a card battle with the robot behind its forms, a win\'s free pack and the walk home, RUN and nothing lost', 'circuit.js'],
    ['The Circuit\'s tutorial, beats 1 and 2 (?hexfloor, js/circuittutorial.js, docs/FACILITY-CIRCUIT.md §0): a new game in the Crystal\'s hall with no one, the opening and the walk hint, the lit ring; three creatures hop out, one picks you, yours at level 8; FEED IT evolves it; on to the Fire Carrier; saved and loaded at each beat, an old save has it passed; &tutorial=skip; in a real browser the same', 'circuittutorial.js'],
    ['HIT and STAND\'s clinic (js/clinic.js, docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-26: "Yes, build HIT and STAND\'s clinic"): shut until your first loss in The Underground, a real battle lost to each rival read into a true report, the first visit word for word, their tips held to the element chart and the rivals\' own forms, something new each loss, the credit, the last word, down the hall, the save and a spoilt one, their bodies', 'clinic.js'],
    ['NO REFUNDS, the vending machine that buys your cards (js/norefunds.js, docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-28: "NO REFUNDS: build him now"): on the map and in reach; his price against the card market\'s; a sale, and the decks it comes out of; no pack or can worth buying to sell to him; the cans\' odds and stock; the save; his light as you come and go; the sheet played by its buttons in a real browser, the iPad both ways up', 'norefunds.js'],
    ['The MUD PUPS (view3d/mudpups.js, js/mudpup.js, docs/FACILITY-CIRCUIT.md §0): the fish keep to the water, climb out only through the broken railing, one at a time and never beside anybody; the big one of SUDS\'s mission, its battle and the follower it swallowed', 'mudpups.js'],
    ['THE UNDERGROUND\'S BRIDGES (docs/SEWER-DUNGEON.md, design/sewer-dungeon/trace.js BRIDGES, view3d/channelbridges.js; the owner, 2026-12-29: "some makeshift bridges across the channel"): THE BRIDGE by the West Entrance four tiles wide, two makeshift and one built in, walked both ways and never off a side, the water whole under them, the MUD PUPS\' railings left alone, a save on one', 'bridges.js'],
    ['The Carriers\' bodies and their door (view3d/robot.js, view3d/carrierdoor.js, docs/FACILITY-CIRCUIT.md §2.16): five bodies, each moving in its element\'s way, three followers for tops, the look round the battle, FLUX bending the floor, the door shut and open', 'carriers.js'],
    ['The arena\'s robots, the basic tier (js/circuit.js, js/circuitcards.js, docs/FACILITY-CIRCUIT.md §2.12): four Carriers (core, toxic, electric, flux) that share a stage; every Carrier in the Main Hallway, two out at a time, a beaten one in by the door and the next out; the CHALLENGE? card says the stage and the shards; a win pays the stage\'s shards every time and the pack and ward once; all four beaten moves all up, to stage 4 and no further; each stage more forms, a higher level, a larger deck; the save keeps the stage and who is beaten (every robot\'s first win too), an old save loads at stage 1; a duel on the battle stage; each style\'s cards', 'arenabots.js'],
    ['What an address gets (js/config.js enginePlan): the plain address over the web is the 3D view with card battles, ?engine=2d the game as it was, what is spelled out as before; the players\' game and the old one each in a real browser', 'engineplan.js'],
    ['A frame with no picture in the 3D view (the view goes on, nothing is drawn; the first frame drawn after is the picture a drawn frame of that state gives): what the 3D view\'s suite steps by', 'view3ddry.js'],
    ['the balance page: balance.html fresh from the code, every form on it, no history, the measured table named by build', 'balance.js'],
    ['the pictures for players: js/imgmap.js and the WebP copies fresh, each WebP exact and smaller, every loader asking at the map\'s address, and each WebP as its PNG in a real browser', 'images.js'],
    ['the electrical domain deleted, area and creatures (2026-12-11; the owner: "Delete the electricity domain", "Area and creatures"): nothing of it on either floor, no roly-poly or diving beetle larva anywhere, the catalog without them; an old save in the domain or holding a roly-poly loads without an error', 'elecgone.js'],
    ['NO BUGS, NO CLONES, NO WILD CREATURES (2026-12-11; the owner: "Bugs and clones are gone in this new game. No predators."): no insect, Queen, Nest, raid or spawn in the code, the map or the catalog; the clone system gone, the Mutator a class without it; the only fights the Circuit\'s robots; an old save with clones, a Queen, a raid or in the Nest loads without an error', 'nobugs.js'],
    ['the subway off the Sewers: the south passage\'s gate gone, its door (SUBWAY) down to the platform and back with the squad; the platform and, down three steps, the track bed, one interior far from everything; the railed edge, the sealed tunnels; the look, the painted track, the power, one place to hold; nothing lives there; the map', 'subway.js'],
    ['card battles (?cards with ?engine=3d, docs/CARD-BATTLES.md): the switch, a battle starting near and far, those outside it walking past, the world going on (HOLD), RUN and the calm after, the battle screen and each member\'s cards', 'cardbattle.js'],
    ['THE BATTLE STAGE (js/battlestage.js, docs/BATTLE-STAGE.md): every card battle on the hexagon floor cut away to a field of 61 hexes off the map, in the look and furniture of the place it started (the Main Hallway, the Server Room, the Experiment Lab, the Card Shop, the Lounge, the Crystal Chamber), never "away", RUN, back where you stood; a flash each way; saves; a Carrier\'s match and the tutorial\'s on it; the hexes out of a battle on every area', 'battlestage.js'],
    ['only the room you are in shows its creatures (the owner, 2026-11-17): one in the next room not drawn, tapped or locked; yours always; a card battle\'s creature and its room', 'roomsight.js'],
    ['performance + culling',    'perf.js'],
    ['the pictures kept to a budget: the floor tiles\' and the props\' pictures counted as made, the least recently drawn let go past a budget that grows with the screen (emptied at once, never one drawn this frame), the frame the same after; a dimmed copy the silhouette and the sprite over it, a light level not drawn for a second let go; a tour of every room within the budgets', 'picmem.js'],
    ['the Electro Skink\'s swirl: its everyday hit a vortex at the enemy and one hit as it closes, no chain, its body hidden and back, every other electric follower keeps its chain, its sheet baked and cropped', 'skinkswirl.js'],
    ['the Thunderhead\'s STATIC VORTEX as a dark storm (design C of six, baked from three.js): the mechanics as they were, its sheet baked and cropped, which frame, nothing flat on the floor, grown and faded, gone with its life', 'tornado.js'],
    ['the Quillstone\'s attacks: its sheet baked and cropped (40 columns), QUILL BURST\'s turn, its quills leaving after it, the bare second and the regrowth in order, the everyday hit\'s dive', 'quillstone.js'],
    ['the Frost Maw\'s attacks: CHOMP drops giant jaws and bites as they shut (once, on the enemy as it is then, none from a dead Maw), the reach and wait as they were, its sheets baked and cropped', 'mawattacks.js'],
    ['the Rift Mimic\'s shard shot: its everyday hit a shard that rises, is shot at the enemy and grows back, the hit it always was landing with it (once, none from a dead Mimic), the cells in order, its sheet baked and cropped', 'mimicshot.js'],
    ['code cards and the naming system: \"Kylie\" and \"frommatt\" give nothing now (their clone went with the clones, 2026-12-11), "WATER" a water egg that grows into a water form; the name and its cleaning; the shop tab\'s box', 'redeem.js'],
    ['the Ember Hood\'s flare: its everyday FIREBALL\'s hood swells and a fireball forms over the shot\'s wind-up, the cells in order, the shot as it was, none after a cancelled wind-up, its sheet baked and cropped', 'hoodflare.js'],
    ['the clock (game speed)',   'clock.js'],
    ['a step with no picture = a drawn step (lock-step equivalence)', 'ghost.js'],
    ['levels and stats',         'levels.js'],
    ['3D player + egg sprites',  'hdsprites.js'],
    ['three hits, then the Crystal', 'threehits.js'],
    ['no player stun',           'stun.js'],
    ['the Crystal heals between alarms', 'pressure.js'],
    ['follower evolutions',      'evolution.js'],
    ['the moves table',          'moves.js'],
    ['the follower combat redesign: QUILL BURST\'s five quills, FIREBALL, HEXFIRE\'s stationary circle, SONIC ROLL kept, PINBALL\'s ricochet, CHAIN LIGHTNING by distance, STATIC VORTEX; the Manta Ray unchanged, its Kinetic Launcher removed', 'followercombat.js'],
    ['the slow plumbing (the insect abilities went with the creatures, 2026-12-11)', 'abtest.js'],
    ['targeting rules',          'targets.js'],
    ['player weapon',            'weapon.js'],
    ['fire bombs',               'firebombs.js'],
    ['the hazard containers: explosive and corrosive flasks (a shot sets one off, a blast or an acid pool, back after a minute), moved by FLUX MOVE', 'hazards.js'],
    ['the player\'s ultimate',   'ultimate.js'],
    ['effects plan',             'effects.js'],
    ['combat readability: the cap, the numbers, the bar; no DEFEATED (taken out, build 2026-11-11g); the creatures\' bite went with them, 2026-12-11', 'combat.js'],
    ['the damage system: six types, subclass rows (the races\' went with the creatures, 2026-12-11), the physical/elemental split, the triangle on the elemental part, leans, the words', 'damage.js'],
    ['the Mutator without its clone (2026-12-11): no lash, no weapon, only the Gambler\'s machine gun fires', 'mutator.js'],
    ['the Mutator\'s healing serum: a pool that heals, the laboratory (its craft for DNA went with the clones, 2026-12-11)', 'serum.js'],
    ['the Technomancer: the arc gauntlet punches in reach and stores charge, the arc spends it out of reach, jumps on and cuts a bite short; the grid charges it', 'technomancer.js'],
    ['each class\'s own stage after the tutorial, and its loop played through (the Gambler, the Technomancer, the Mutator)', 'classstage.js'],
    ['switching class: a confirmation on every pick, the pack\'s SWITCH CLASS, each class keeping its own progress (perks, stage, weapon, kit once), saved until the Crystal falls', 'classswitch.js'],
    ['THE UNDERGROUND (docs/SEWER-DUNGEON.md §7): the sewer dungeon\'s map for everyone in place of the old Sewers, valid; the way down from the arena and the subway\'s; its names; the two water levels at the water controls, a Technomancer\'s mech charge each, the reset; the save, an old one in the old Sewers; the old quest line put away; in a real browser every piece built in 3D with its hex tiles', 'underground.js'],
    ['THE HOLD\'EM TABLE (docs/FACILITY-CIRCUIT.md §0, js/holdem.js): the evaluator (categories, wheel, kickers, split pots), blinds and betting rounds, side pots and chip conservation, buy-in/cash-out shards, leaving mid-hand, the five personality bots and their tells, no bot peeks', 'holdem.js'],
    ['EXILE: any follower let go for good from the roster (the Command Center, the phone\'s ROSTER cards; not the squad\'s own cards), asked first, nothing back; the word everywhere', 'exile.js'],
    ['equip cards: five subclasses on the 18 forms (the user\'s roster chart), two slots on every follower and two Player-card slots on the player, fits, the hand, the ◆1,000 unlock that NEW GAME keeps, lives through respawn / EXILE / falling for good / re-roll, saved additively; the screens; inert test cards behind ?cards', 'cards.js'],
    ['A CARD IS ON ONE CREATURE AT A TIME (the owner, 2026-12-25): put on another it comes off the first, one on its way back from a fall too; an old save that shared one settled; the equip library shows who wears each card (TAKE IT FROM), with ALL, FREE and ON OTHERS; the 2D game as it was', 'oneeach.js'],
    ['THE 3D VIEW\'S GRAPHICS TAKEN AWAY (the owner, 2026-12-25: "it crashed the game and it went back to the 2D"): the game holds, the view is built again, the same world and the same battle after; the 2D game only if none can be built; the world\'s picture rests under the roster and the equip library', 'view3dlost.js'],
    ['EQUIP NOW: a card put on from the collection or a pack\'s reveal; the followers it fits in a pop-out, each with its slots (EQUIP HERE, SWITCH, WORN); a card kept for good goes into the hand as it goes on; a Player card on you, a card attack in its SPECIAL ATTACK slot', 'equipnow.js'],
    ['second attacks for every follower (BASH where the design notes give none, and before evolving; CAPACITOR DISCHARGE in PINBALL\'s place; CORRODE SHOT the Rotshard\'s shot) and the Ultimates on the squad cards (a meter, a tap fires it) and a bigger bar over each follower', 'secondattacks.js'],
    ['the six Crystalline equip cards: the approved names, classes and +50% (attack damage, maximum health, elemental attack power, attack speed), each alone, in the fight, together (different stats independent, the same stat adds), the health rule, who can wear what, the save, a respawn and a restored body, the screens', 'crystalline.js'],
    ['Pack 1: the eighteen Element cards, the 100-shard booster pack (4 cards, one Precision at least, 60 / 30 / 10, none twice, seedable), found cards and the 1,000-shard keep, the stat cards and the on-hit statuses (Burn, Poison = weakness, Glitch, Slow, Siphon, Knockback), leaving, saving, a fight with every card, the screens', 'packs.js'],
    ['the wards, the resistance cards (build 2026-11-17ju; the owner, 2026-12-11: "One per element", "×0.7, stacks", "Both"): eight, any follower wears one, the element\'s part of a hit ×0.7 on top of the wheel, Pack 1 deals them, a Circuit robot\'s first defeat gives its element\'s', 'wards.js'],
    ['the card shop, stage 2: shards only (no credits; a save\'s old credits paid out one for one, once), any card as a single at its value, selling for 10%, a card in a deck kept, a pack\'s duplicate paying its sale value, the box six packs for five, the counter on ?hexfloor (PACKS, SINGLES, SELL) and the CARDS sheet\'s SHOP without it', 'market.js'],
    ['the card market (js/cardmarket.js, docs/CARD-MARKET.md): ratings as in chess moved by the card battles (a win up, a loss down, by K × (S − E); a card used twice counts once; RUN nothing), the tactic cards\' price of the day within half and double, a sale 10% of it, equip and energy cards unmoved, the save\'s ratings and log (the last 200; anything odd read as 1000), a real card battle and a Circuit battle rated, the shop\'s arrow after a price moved', 'cardmarket.js'],
    ['find and fit (docs/INSTINCT-BATTLES.md §9.27): the search box over the shop and the deck builder, hiding as you type without a redraw; FITS MY DECK: the deck\'s element, paying, the game\'s own pairs (a status and its payoff, SOAKED with POISONED, a move with CHARGE), an energy card that pays for an ask, an equip card by its element; the screens in a real browser', 'deckfit.js'],
    ['EVERY CARD YOURS FOR GOOD, AND NO GAME OVER (the new game only, docs/INSTINCT-BATTLES.md §2.9, §9.17). no hand and nothing to unlock, a pack\'s cards kept for good; NEW GAME keeps your tactic cards, energy cards and decks; the Crystal keeps a sliver and you always come back; a follower that falls in a card battle back at full health beside you as it ends; the 2D game as it was', 'forgood.js'],
    ['THE ENEMY CARD STARTS A BATTLE, AND MAGES SET OFF THE FLASKS (docs/CARD-BATTLES.md §2.89). with card battles on, the creature nearest you on the enemy card, its button BATTLE · n starting a battle with it and those near it; a flask on the card sends the Mages, with no battle; in a battle a Mage\'s basic card on an explosive flask is its turn\'s shot, the blast as today; the 3D view hides a flask gone off', 'mageflask.js'],
    ['THE STATUS LOOKS AND THE COMBOS (docs/EFFECTS.md §3b). which statuses a unit shows; a combo\'s word and flash when its hit lands (CONDUCTS, CHILLS, SEEPS, SEARS, SHATTER, FESTERS, CONTAGION), none when it is stopped, once in a flurry, none in the 2D game; in a real browser, each look drawn on its body, its tint on that body alone and put back, a combo\'s flash', 'statuslooks.js'],
    ['the game bible: every number it quotes is the code\'s, its pictures and links, its card on the home page, a phone\'s width', 'bible.js'],
    ['follower bonds',           'bonds.js'],
    ['traits + hybrid',          'traits.js'],
    ['follower types',           'followertypes.js'],
    ['no follower posts, all elements, sturdier followers', 'followerspots.js'],
    ['unit status + hold fix',   'status.js'],
    ['unit name plate',          'plate.js'],
    ['unit info tab',            'unitinfo.js'],
    ['dice core roster panel',   'dicecore.js'],
    ['the dice, thrown',         'diceroll.js'],
    ['the uniform battle screen', 'uniform.js'],
    ['the effect marks (js/effectmarks.js, docs/EFFECT-MARKS.md): a symbol and short words for what each die face and card does, on the squad\'s plates, the enemies\' labels and the battle log', 'effectmarks.js'],
    ['INFO panel + ring',        'infodex.js'],
    ['the long press in the players\' game, in a real browser: INFO opens the creature\'s page, POSITION and CALL BACK, only INFO in a battle (2026-12-27)', 'ring.js'],
    ['game index + icons',       'index.js'],
    ['HUD layout',               'hud.js'],
    ['shard gems + alarm',       'hudgems.js'],
    ['visible area (iPad)',      'visiblearea.js'],
    ['phone radial menu',        'radialmenu.js'],
    ['command center',           'commandcenter.js'],
    ['roster + command merged',  'ccmerge.js'],
    ['sliding toolbox',          'toolbox.js'],
    ['mix selector',             'mixtool.js'],
    ['enemy card: no ELEMENTS tab, tap the card to send the squad', 'enemycard.js'],
    ['THE CORE: your cube in the bottom-right corner (its face, GUARD and STUN, the PACK lid, ARMY SURGE, the bars and shards)', 'corehud.js'],
    ['squad of three, rooms the rest hold, the ammunition icon', 'party.js'],
    ['the dialogue box: whoever is talking at the bottom of the screen with their picture (the Crystal gives the tutorial and the class\'s stage, you note the quest line, Side Quest talks at his station), the quest box on the menu with a "!" for a new objective, the objective plate hidden', 'dialogue.js'],
    ['the bottom of the screen: dock, squad bar, tool, enemy card: none over another', 'bottomui.js'],
    ['the squad in the Command Center (box, add / remove / swap, SQUADS window, disband, the phone\'s menu)', 'squadui.js'],
    ['HOLD one follower, then COME brings it back', 'holdcome.js'],
    ['the formation: Brawlers ahead of you, Mages behind at a distance, Technicians going round you, while they follow you; a Mage shoots from its place; walls; who takes a place', 'formation.js'],
    ['where a tap may send you: the room you are in and a little way through its doorways (a stray tap elsewhere is ignored, with a ✕); the five-tile step under pressure, a prototype the Settings turn off', 'movement.js'],
    ['room capacity, who makes room, the arena over its six', 'rooms.js'],
    ['the corners: the target\'s dial and ammunition bottom right, the place\'s corner without the objective plate (the quest box has it)', 'corners.js'],
    ['a squad member\'s card on the fly: ALL instead of the element picker, a tap picks a member, INDEX and DISMISS FROM SQUAD', 'squadfly.js'],
    ['the technicians\' abilities: one table, one way in; the Kinetic Launcher and the launcher sites removed (2026-12-18), the catwalks\' ledge', 'techabilities.js'],
    ['the other five technicians\' Level 1 abilities: the Photonic Shield, the Thermite Drill and the arena\'s rubble, the Frost Patch, the Blight Spider and the play clock, FLUX MOVE\'s chip', 'techlevel1.js'],
    ['REEF, the coral crab\'s (BLOOM\'s Technician): a climb only (since build 2026-11-13t), onto any high ground over floor (you and your followers, both ways, one each, not through glass nor from ice, saved; the catwalks\' deck tapped by its lip), and REEF PILLAR, its Ultimate, whose rock blocks and mends', 'reef.js'],
    ['The items in 3D (every item\'s icon and floor model from one list of models; the flat drawing until the sheet arrives; the drilled rock as its model) and the PACK\'s tiles as translucent glossy buttons', 'itemicons.js'],
    ['The sewer dungeon\'s kit (its approved props and key items as the game\'s own models on two sheets; its kinds drawn like any prop, none in the map yet; a prop\'s state set by the game and drawn in it, in the 2D game and the 3D view)', 'sewerkit.js'],
    ['THE HEXAGON GROUND FLOOR while it is built (?hexfloor): its made map fresh, nothing of it without the switch; with it eight rooms, walls on the four directions, valid, joined, to the lab\'s bay and the deck; no stairs of its own (the Cold Storage\'s stairwell gone 2026-12-12) and old saves by it safe', 'hexfloor.js'],
    ['THE TECHNICIANS\' UTILITY SECONDARIES and THE BLOCK RULE (js/techsecond.js, js/damage.js DMG_UNBLOCK; the owner, 2026-12-11: "Write up, then build", "Rule now"): TOXIC THREAD, THERMAL VENT, ION ORB, GLACIER WALL, BLADE ROLL with goo, PHASE FIELD, TAPROOT and MURK in a card battle; no elemental or earthquake blow blocked', 'techsecond.js'],
    ['THE GROUND LINE\'S BIGGER MOVES (js/groundmoves.js; docs/GROUND-LINE.md §3.5, §5.4; stage 3 of five, one creature at a time): DUSTJAW\'s BULLDOZE (the first enemy in 3 hexes pushed 2, more damage when stopped short), DIGS IN (30% less damage while it has not moved) and SINKHOLE (hurt and held where they stand) in a card battle; the names place-holders, the numbers the agent\'s', 'groundmoves.js'],
    ['THE ROCK LINE\'S SECOND ATTACKS, ABILITIES AND ULTIMATES (js/rockmoves.js; docs/ROCK-LINE.md §8; the owner\'s interview): GRINDSTONE\'s BREATHE IN, CHEWS ITS ARMOR BACK, FEEDING FRENZY; CAPSTONE\'s RING OF STONES, CRYSTAL CHARGES, GREAT BEAM; AMBERLASH\'s TONGUE GRAB, JUST A ROCK, GIANT SWEEP; a robot plans and casts them too', 'rockmoves.js'],
    ['THE SOUNDS OF THE MENUS AND THE CARDS (js/sfx.js; docs/UI-STYLE.md; the owner, 2026-12-28): every sound made whole, quiet, the same every time and as picked on the board; nothing without Web Audio, a touch, or with SOUND: OFF; the switch kept; a press, a menu up or down, each card thing heard once', 'sfx.js'],
    ['EASED BACK TO REST (js/cardbattle.js cardBattleRest; the owner, 2026-12-28): in a card battle a follower\'s attack plays on to its end once its turn is over and it stands at rest, every form, a robot\'s too', 'attackrest.js'],
    ['THE METAL LINE (js/metalmoves.js, js/combat.js applyBleed; docs/METAL-LINE.md §6; the owner\'s interview): BLEEDING; DEADWEIGHT\'s CHAIN HOOK, BUILDS UP SPEED, SKY DROP; SILVERHOOD\'s THERE AND BACK, OPENS WOUNDS, ONE FOR EVERYONE; the ACCELERATOR BUG\'s FAST LANE, FRIENDS NEARBY ARE FAST, LAUNCH THE TEAM; a robot plans and casts them too', 'metalmoves.js'],
    ['EVERY CREATURE BLOCKS; THE BLOCK CARDS MODIFY THE BLOCK (docs/INSTINCT-BATTLES.md §9.33; the owner, 2026-12-11: "Everyone, bosses too", "Like the Basic", "MODIFY the block"): each follower\'s own BLOCK in its row, no BLOCK card owned, the five block cards MODIFY cards on it (they stack, one action), bosses block, a save\'s BLOCK cards paid back', 'ownblock.js'],
    ['FLUX MOVE, the flux technician\'s object tool: what moves, its 2-tile reach (a square), the whole footprint, the kept spots, the bodies, the floor never cut in two, a barrier turned, one transaction in the map (the floor, the routes, the drawing), the save', 'fluxmove.js'],
    ['the Flux test room (?fluxlab): without the flag the game as it was; with it the room (an interior, a doorway pair, the roadmap\'s objects, the narrow passage, the objective behind the barrier), the start in it, nothing kept, FLUX MOVE played out on its layout, the real page', 'fluxlab.js'],
    ['walls, cover and sight (Milestone Two): what each kind of object does, sight over low objects and not through walls, glass or tall ones, a shot stopped at a wall, at cover (not the shooter\'s own) or at a tall object, lobs over, the laser\'s beam, the shooters firing at what they see, the moves that strike at once needing sight, FLUX MOVE carrying cover, the real page', 'cover.js'],
    ['the conversion at the purification module (docs/CONVERSION.md): BLOOM, the seventh element (never found, ×1 both ways, MEND on every hit); the installed module converts a toxic follower in the squad or holding the Sewers; who cannot yet says why; the element changes, the rest stays, toxic cards come off, saved; the two pop-ups in the real page', 'conversion.js'],
    ['the Crystal\'s power (one pool: turret shots, revivals, a reserve, the idle refill, the meter\'s charge at ◆50) and the turrets (sturdy, wrecked, repaired in ten seconds, saved); the ant raids went with the creatures, 2026-12-11', 'crystalpower.js'],
    ['Series 2: the species and class cards (its 45 cards since Build B, ◆150 by 50 / 30 / 15 / 5 up to Prototype, locked until the purification; fits, bonuses that add and come off, the ability-cooldown stat, the saves, the roll, the shelf of the open packs)', 'series2.js'],
    ['Series 2\'s Prototype abilities (shell block, regrowth, nova, overclock, absorb, double charge; cleave and chain cut with their cards) and the new Precision kinds (attuned core, two stats)', 'series2abilities.js'],
    ['the class card families (Build B): the Mage auras (reach, tiers, stacking, the Prototype status, the ring and glints), the Brawler opportunity cards (each opening, added up), Series 2 dealing 45, the cut cards\' clean-up and refund paid once, the Universal kind retired', 'classcards.js'],
    ['the Player cards (build 2026-11-02h): the Gambler\'s six roles and their words; a role needs its class, one of a class at a time, asleep after a switch and kept through a save; each kit on a round that lands (the role\'s element for the triangle only, BURN, WEAKNESS, the ARC SLINGER\'s jump, CRYO MARKSMAN\'s slow, freeze and slower guns, RIFT RUNNER\'s pull, BREACH GUNNER\'s knockback) on the service gun, the machine gun and the laser; a role asleep greyed on the roster', 'playercards.js'],
    ['the nine second attacks in place of BASH (build 2026-11-09c): ZIGZAG DASH, WOBBLE SLAM, ICICLE VOLLEY, ECHO PULSE, SHELL GUARD, PHASE SWAP, VENOM BITE, SHOCK ZAP, SKATE CHARGE; the Electro Skink\'s LIGHTNING CIRCUIT; a saved BASH carried over; the retired forms not flagged', 'ninemoves.js'],
    ['the forms\' effect pieces in 3D (build 2026-11-09e; docs/EFFECTS.md): the QUILLSTONE\'s modelled quill, its sheet, on the preview (?fx=3d) until approved in the game, its arc, shadow and cost', 'fx3d.js'],
    ['BLOOM\'s nine cards (build 2026-11-09a): SAP VEIN, NECTAR HEART and DEWBURST (MEND made bigger; ATTUNED CORE\'s DEWBURST), THORN BAND, PETAL SIGIL and EVERBLOOM CROWN (its extra a MEND), SEED GUNNER\'s seedfall, GROVE ENGINEER\'s relays, HERBALIST\'s bites and pool; the player\'s own strikes mend nothing; dealt only once the purification module has run', 'bloomcards.js'],
    ['ENERGY CARDS (docs/ENERGY-CARDS.md; build 2026-11-09s): a follower\'s element from the card it holds (none: NO ELEMENT), evolving at level 8 with one (the card used up), its second attack then its Ultimate from cards of its element, a hybrid from another\'s (not designed yet), counted copies, the packs\' 2 a pack, the saves and old saves', 'energycards.js'],
    ['the Sleeping Potion: two rows of the pack, the universal pill and key, the throw (at your feet, or on the creature you have locked), the sleep that cancels a bite and lands nothing, the original on your followers too and never you, the copy on enemies only for a quarter, the prices (◆100, ◆50 after the queen, ◆100 lost), the lab\'s copy, the save', 'potion.js'],
    ['follower progression: the recruitment posts claimed once for ◆200 (short of it nothing moves; the squad-full question; saved), breeding a bonded pair\'s offspring for ◆50 (its element an even toss between its parents\', its class an even draw among the three, seedable; the formula, deterministic and better raised, applied once through level-ups, loads, respawns and bodies; two taps; the squad-full question), a death that costs nothing, the Vital items gone', 'followerprog.js'],
    ['the Command Center as a carousel', 'carousel.js'],
    ['the 3D cards and the followers\' backdrops: a texture for each element and class, the tilted slab with its crystal or cube and its hologram, a follower\'s element under its class on every card', 'cardart.js'],
    ['the fan (the owner, 2026-12-05, draft A): your round\'s hand as giant cards fanned at the bottom, every card the one card face (step 4), a tap raises a card and plays nothing, dragging one onto a chip attaches it, a follower\'s chip adds its own cards, the squad\'s chips stacked at the left, the fan away out of your round; ?fan=off keeps the strip', 'cardfan.js'],
    ['BURN and the three ways to play a Fire card (docs/CARD-REDESIGN.md §6.1; the owner, 2026-12-26: "build Fire"): NORMAL, CHEAP, OVERLOADED; a burned card out of the battle and back in the next; FLASHPOINT, FEED THE FIRE, NOTHING LEFT TO LOSE; the robots by the same rules; the buttons on screen at both iPad angles', 'burn.js'],
    ['DUMP, REFILL and the Toxic cards (docs/CARD-REDESIGN.md §6.2; the owner, 2026-12-26: "build Toxic"): a refilled card back in the deck as the round plays out; SEEP, LINGER and BAD BATCH dump the top of the enemy\'s deck; EXPIRATION DATE counts their discard pile; the robots by the same rules; the buttons on screen at both iPad angles', 'dump.js'],
    ['RECYCLE and the Water cards (docs/CARD-REDESIGN.md §6.3; the owner, 2026-12-26: "Build water."): SPRING TIDE and WASH AWAY bring back random cards of your discard pile and are burned; HIGH WATER counts your deck; CRUSHING TIDE burns theirs for each SOAKED enemy; SUDS by the same rules; the cards on screen at both iPad angles', 'recycle.js'],
    ['DRAW, MULTIPACK and the Electric cards (docs/CARD-REDESIGN.md §6.4; the owner, 2026-12-26: "build Electric"): KINDLE, CAPACITOR, ATTUNE and LIVE FEED draw, never over the hand; the second MOREWATT! card of a round 1 less; JOLT burns; CHAIN REACTION counts the round\'s cards; the Electric Carrier by the same rules', 'draw.js'],
    ['THE STARTER CARDS, DOUBLE EIGHT\'S BUDGET CARDS AND ITS PACK (docs/FACILITY-CIRCUIT.md 0.T, docs/CARD-MAKERS.md 2b; the owner, 2026-12-26): JAB, HUNKER, STEADY and the eight more, what each does in a real blow, UNDO, the starter pack and its save, DOUBLE EIGHT\'s pack in the shop', 'startercards.js'],   // (not in this list till 2026-12-26: a full run never ran it; found by the session that gave the robots these cards)
    ['SMOKE BOMB (docs/CARD-REDESIGN.md §6.16; the owner, 2026-12-29: "a smoke bomb card that lowers accuracy for a few terms"): 30, 20, then 10 points of ACCURACY off both sides over 3 turns; what it does not touch, UNDO, beside a RESONANCE, a robot\'s; its quiet look', 'smokebomb.js'],
    ['ENERGY AT A PRICE (docs/CARD-REDESIGN.md §6.17; the owner, 2026-12-29: "Make cards that provide energy but take your next turn, or cut your attack/hp stacker too"): SNOOZE BUTTON, BROWNOUT, PLASMA DRIVE and RUNNING TAB, what each gives and takes, harvesting it, a robot\'s', 'loadedenergy.js'],
    ['A BLOCK DRAWS A CARD (docs/INSTINCT-BATTLES.md §9.51; the owner, 2026-12-29: "1", "Block draws a card right away, hit or not"): once a blocker a round, taken back with the block, refused while its card is in use, a robot by the same rule', 'blockdraw.js'],
    ['the card rankings (docs/CARD-MARKET.md §2e): js/cardratings.js and cardranks.html made from the battles measured, every card in them, the market\'s start and prices, an older save', 'cardranks.js'],
    ['NEWPEAK (docs/CARD-REDESIGN.md §6.15; the owner, 2026-12-29): STAYS FRESH, PASS IT ON and the four cards that poison your own follower (DOUBLE DOSE, HEAD RUSH, COLD SWEAT, BITTER END), yours and a robot\'s; a poison\'s own damage uses up no guard card; QUILLSTONE and FROST MAW roll once for their burn and slow, not twice', 'newpeak.js'],
    ['A FRESH HAND EVERY ROUND, and COLD STORAGE (docs/DECK-ECONOMY.md 1b; the owner, 2026-12-27: "the hand is refreshed every single round", "make a card that says freeze another card"): the hand the Instinct level\'s each round, unplayed cards back into the deck, the hand\'s energy to the bank at END TURN, a card ON ICE kept, the robots by the same rule, the tutorial and the switch off keeping the hand; COLD STORAGE, yours and a robot\'s', 'freshhand.js'],
    ['PICK THE ENEMY FIRST (js/cardfan.js; the owner, 2026-12-28: "you select a creature that you want to attack, and then it\'ll show you all your options"): the attacks that would hit the enemy picked now, the order given at once, then the MODIFY cards; ?targetfirst=off', 'targetfirst.js'],
    ['WHAT AN ATTACK WOULD TAKE OFF (the owner, 2026-12-29: "Show it on their health"): the part of an enemy\'s bar that blinks is what every form\'s attacks then really do; asking changes nothing', 'attackguess.js'],
    ['ARCHETYPES (the owner, 2026-12-28: "archetypes within the cards like attacking, blocking, moving, and harvesting [...] you get instinct from using cards and performing the action"): a card of an archetype and its follower\'s action in the same round earn 1 Instinct, in place of the element match; TEAM cards, HARVEST, the mark on the card, the robots', 'archetypes.js'],
    ['THE ROBOTS ABOVE THE CARRIERS EXPLAIN THEMSELVES (the owner, 2026-12-29: "the more advanced robots. I want them to begin explaining their moves [...] the cards are revealed one by one if they trigger a instinct and mention instinct"): BRAK, SUDS, GRAVEL and SIR SALVAGE say their play style, each card and move and why, and their Instinct, one at a time, a tap to go on', 'circuittalk.js'],
    ['ON ICE, REFUND and the Ice cards (docs/CARD-REDESIGN.md §6.5; the owner, 2026-12-26: "build Ice"): COLD CASE and MARK put a card of your hand on ice, back later for 1 less, once; DEEP FREEZE counts the rounds; undo; the refund as the attack lands; FINISH\'s knockout; the Ice Carrier by the same rules; the strip on the real screen at both iPad sizes', 'ice.js'],
    ['SAVE, WARRANTY and the Core cards (docs/CARD-REDESIGN.md §6.6; the owner, 2026-12-26: "build Core"): the first CORE card a round that cost energy puts 1 back into the deck; a motherwall guard card comes back when whoever it guarded took no damage; PUSHBACK, NEST EGG, BASTION, QUAKE, OPEN CIRCUIT; the Core Carrier\'s guard cards by the same rules; the cards on the real screen at both iPad sizes', 'core.js'],
    ['TRADE, NEVER HERE and the FLUX cards (js/cardburn.js, docs/CARD-REDESIGN.md §6.7): a card of the hand for any card that was in your discard pile before this round; ELSEWHERE\'s cards played straight from the pile, one a round, then BURNED; LOST AND FOUND, DEJA VU, SWAP, PHASE SWAP; their UNDO and take-backs; the Flux Carrier and SUDS by the same rules', 'flux.js'],
    ['BLOSSOM\'s cards and a RECYCLE you pick (docs/CARD-REDESIGN.md §6.8; the owner, 2026-12-27: "build Blossom"): SECOND SPRING and EARLY BLOOM, the cards you mark in your discard pile back into your deck; PERENNIAL heals for every card that went back; HANDOFF burns a card of theirs; REFILL on HONEYBANE\'s; UNDO, take-backs, END TURN; the pile on the screen', 'blossom.js'],
    ['DIG and the GROUND cards (docs/CARD-REDESIGN.md §6.9; the owner, 2026-12-27: "build Ground"): the last energy you spent back out of your discard pile to your hand, at once (PAY DIRT) or in your next (DIRTY WORK); GOLD RUSH; CAVE-IN, UPHEAVAL, TREMOR STEP, LOOSE EARTH; OVERLOAD on GRUDGE HEAVY\'s; Brak plays three of them by the same rules; the words on the real screen at both iPad sizes', 'dig.js'],
    ['the ROCK cards (docs/CARD-REDESIGN.md §6.10; the owner, 2026-12-27: "build Rock"): worth more for each card in their own side\'s discard pile (HEAVY LOAD, LANDSLIDE, GABION, QUARRY), filling it (DUMP TRUCK, HURL) or burning the oldest of it (WRECKING BALL); ROCK BOTTOM on an empty deck; OVERLOAD on the rest of GRUDGE HEAVY\'s; Gravel plays three of them by the same rules; the words on the real screen at both iPad sizes', 'rock.js'],
    ['the company plan (docs/CARD-REDESIGN.md §6.12; the owner, 2026-12-28: "Company plan, build it all. Yes."): four companies in every element, nine cards moved with the new company\'s trait; FIREWALL, HEAT SEEKER, CAUTERIZE, BLINDSIDE, HAZMAT, BREAKWATER, COLD PACK, HEAVY PETAL; the robots play them by the same rules; the words on the real screen at both iPad sizes', 'companies.js'],
    ['the robots play DOUBLE EIGHT until the tournament (docs/FACILITY-CIRCUIT.md §2.13; the owner, 2026-12-26: "Basically have the robots use these cards until you get to the tournament arc"): whose deck and till when; JAB, HUNKER and STEADY played by a robot by your rules, seen once played', 'deck88.js'],
    ['THE SPECIES\' HABITS (js/habits.js, docs/CARD-REDESIGN.md §7): REBUILD, SHED, RETURN, PEARL, SOAK UP and FETCH, yours and a Circuit robot\'s, taken back by UNDO, in whole battles, and on a creature\'s own card at both iPad sizes', 'habits.js'],
    ['METAL\'S NINE CARDS (js/forge.js, docs/CARD-REDESIGN.md §6.11): FORGE and the PLATES, HAMMERED IN\'s pick, LAYERED STEEL, BATTERING RAM, SHRAPNEL, PRECISION CUT, BLOOD THINNER, IRON SUPPLEMENT, HAND-ME-DOWN, ASSEMBLY LINE, yours and a robot\'s; in the test chamber alone; on the screen at both iPad sizes', 'metalcards.js'],
    ['the followers\' passives (js/passives.js): each form\'s own, by its element', 'passives.js'],
    ['one hand, a discard pile, no SHUFFLE (docs/DECK-ECONOMY.md; the owner, 2026-12-25): five cards at first, then the Instinct level, seven at most, energy and tactic cards from one deck; every card of both sides counted through ten rounds; the empty deck; the robots; on screen the piles, the alert and a hand of seven at both iPad sizes', 'onehand.js'],
    ['the card pop-out (js/cardinfo.js, docs/CARD-WORDS.md): GOOD TO KNOW, INSTINCT and when to play it for every card, true to the rules; in a real battle a tap opens the small see-through pane beside the card, a tap away closes it', 'cardinfo.js'],
    ['one card face (docs/CARD-READABILITY.md step 1; the owner, 2026-12-07: "Start it"): every card drawn from one model, the type band, the cost gem, the name, who, the target, the effect in three lines, the foot; ten sample cards measured in a real browser at 225 x 315', 'cardface.js'],
    ['the companies\' challenges (docs/CARD-REDESIGN.md §5.2; the owner, 2026-12-28: "build the company challenges"): the ladder, a deck\'s sponsor, every challenge counted in a battle of cards, the shards, the lower prices, the gear they give (§5.3: a pick of three each level, none in the shop), the save, the deck\'s screen', 'reputation.js'],
    ['the followers\' own cards (docs/CARD-MAKERS.md §4c, docs/UI-STYLE.md §8; the owner, 2026-12-26: "Base the follower cards on their element and species", "a kind of translucent digital ball"): the thirty forms\' attack, MOVE and BLOCK cards on their species\' border in their element, its effect on an attack typed Elemental, a condition card lit while its condition is met; a dragged card a spark ball; the lit tile the one under the finger', 'formcards.js'],
    ['the card makers (docs/CARD-MAKERS.md; the owner, 2026-12-25: "different suppliers, different manufacturers"): seven companies, every card in the game made by exactly one, the removed cards and the Player cards by none, a product picture and a frame for each, a look only', 'cardmakers.js'],
    ['the companies\' own packs (docs/CARD-SHOP.md §5b; the owner, 2026-12-26: "the shop has a rotating supply of different manufacturers\' cards packs"): what each deals, the shelf that turns, who printed an energy card (a look only), the save', 'companypacks.js'],
    ['GLYPH, two in one (docs/CARD-MAKERS.md §4f; the owner, 2026-12-28: "Two in one", "Energy only", "Any two, by chance"): an energy card of two elements that pays as either: its pack, the stock and the save, a deck, a battle that asks for either, a robot\'s hand, its face', 'glyph.js'],
    ['a pack opened by hand (js/packopen.js, docs/UI-STYLE.md "A pack opened"; the owner, 2026-12-27: "Tear and flip, and put the foil packs in the shop"): the foil on the shelf, torn by a finger, flipped a card a tap with the rarest last, the energy counted, SKIP, another, a box, two of each, a chest\'s; nothing dealt or paid by it', 'packopen.js'],
    ['the title screen (js/title.js, view3d/titlestage.js, docs/STARTUP.md "The title screen"; the owner, 2026-12-28: "white background white tiles and it zooms in on creatures or families of creatures"): which addresses open on it, who stands together, a tap, PLAY, then the game; nobody bounces, who is part buried stands under the tiles', 'title.js'],
    ['the music (js/music.js, docs/MUSIC.md; the owner, 2026-12-28: "Build the music into the game with the solo"): the pieces on the disk, what plays when, nothing made before a tap, MUSIC: OFF, few pieces kept decoded', 'music.js'],
    ['formations as a grid on the Cards sheet (the owner, 2026-12-05: "move the tiles around in a grid"): a follower dragged onto a hex is placed there, onto a taken one the two swap, off the grid it comes off; a tap then a tap still places', 'formationgrid.js'],
    ['the species\' looks (the following update\'s Part 2): each species\' texture as approved on its cards and as a third layer on its followers, the seventeen emblems where the mockups put them, the enemy card\'s race emblem and its WEAK / RESISTS row from COMBAT.md §7.3', 'speciesart.js'],
    ['the battle look: the battle view when a creature engages (1.25x, the edges blurred on HIGH, darkened on LOW), taps through the zoom, the floor first and written on (lit tiles, a creature\'s bar with its level and element, WEAK! and STUNNED), no names, RESIST off like nothing, objects in front of a fighter as ghosts; the faces; the real page', 'battlelook.js'],
    ['facility play',            'facilityplay.js'],
    ['facility map',             'facility.js'],
    ['attract screen (website background)', 'attract.js'],
];

const args = process.argv.slice(2);
const jobsArg = args.find(a => /^--jobs=\d+$/.test(a));
const JOBS = Math.max(1, jobsArg ? parseInt(jobsArg.slice(7), 10) : parseInt(process.env.TEST_JOBS || '', 10) || (os.cpus() || []).length || 1);
const named = args.filter(a => !a.startsWith('--')).map(a => a.replace(/\.js$/, '') + '.js');
const unknown = named.filter(n => !SUITES.some(s => s[1] === n));
if (unknown.length) { console.error('no such suite: ' + unknown.join(', ')); process.exit(2); }
const list = named.length ? SUITES.filter(s => named.includes(s[1])) : SUITES;

// one suite in its own process: its whole output (stdout, then stderr) and whether it passed
function runSuite(file) {
    return new Promise(resolve => {
        const t0 = Date.now(), out = [], err = [];
        const child = spawn(process.execPath, [path.join(__dirname, file)], { stdio: ['ignore', 'pipe', 'pipe'] });
        child.stdout.on('data', d => out.push(d)); child.stderr.on('data', d => err.push(d));
        child.on('error', e => err.push(Buffer.from(String(e && e.stack || e))));
        child.on('close', code => resolve({ ok: code === 0, out: Buffer.concat(out).toString('utf8'), err: Buffer.concat(err).toString('utf8'), secs: (Date.now() - t0) / 1000 }));
    });
}

(async () => {
    const t0 = Date.now(), done = new Array(list.length), times = [];
    let next = 0, shown = 0, failed = 0;
    // print every finished suite whose turn has come (the list's order), so the output is the same whatever finishes first
    const flush = () => {
        while (shown < list.length && done[shown]) {
            const [label, file] = list[shown], r = done[shown];
            process.stdout.write(`\n══ ${label} (${file})\n`);
            if (r.ok) { process.stdout.write(r.out); if (r.err) process.stderr.write(r.err); }   // (a passing suite's stderr goes where it always went)
            else { failed++; process.stdout.write(r.out + r.err); process.stdout.write(`\n✗ ${label} FAILED\n`); }
            process.stdout.write(`  (${r.secs.toFixed(1)} s)\n`);
            times.push([file, r.secs]); shown++;
        }
    };
    const worker = async () => { while (next < list.length) { const i = next++; done[i] = await runSuite(list[i][1]); flush(); } };
    await Promise.all(Array.from({ length: Math.min(JOBS, list.length) }, worker));
    flush();
    const slow = times.slice().sort((a, b) => b[1] - a[1]).slice(0, 5).map(([f, s]) => f.replace(/\.js$/, '') + ' ' + s.toFixed(0) + ' s').join(', ');
    console.log(`\n${list.length} suite(s), ${JOBS} at a time, ${((Date.now() - t0) / 60000).toFixed(1)} min; the slowest: ${slow}`);
    console.log(failed ? `\n${failed} suite(s) failing\n` : '\nall suites passing\n');
    process.exit(failed ? 1 : 0);
})();
