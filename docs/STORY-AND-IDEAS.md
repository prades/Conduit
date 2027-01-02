# Conduit: the story and every future idea, in one place

- **What this is:** a gathering of every bit of story and every idea not yet built, from the whole repository (58 documents, the decision log, the design notes, the game bible and the code's spoken lines), made 2026-12-06 at the owner's ask: "every single bit of story and future idea is on the repo. Can we put it all together in one note?"
- **What it is not:** a specification. Each item names where its rules live; that document wins where they differ. Nothing here is newly decided.
- **The branch read:** `claude/start-game-project-HSh7Z` (= main at build `2026-11-17hg` and after), **plus** the Underground notes on `claude/friendly-thompson-w581x0`, not on main when this was written: marked **[BRANCH]**.
- **Status words** (AGENTS.md): **Built** (in the code), **Decided** / **Approved** (the owner said yes; not necessarily built), **Designed** (a spec exists), **Proposed** / **Draft** (the agent's or an idea not yet approved), **Open** (a question), **Superseded** / **Rejected** (history). "The agent's" means a line or number an agent wrote that waits for the owner.

---

# PART 1 · THE STORY

## 1. The premise today: the Crystal's Circuit
- **The owner, 2026-12-05** (`FACILITY-CIRCUIT.md` §0; `DECISION-LOG.md`): *"The circuit, this is the new direction for the game. The crystal is the game master, and he's created this facility that hosts a tournament or a battle royale where it's everybody against themselves and trying to find the best deck possible and the best 3 followers. And there's tournaments every now and again with specific rules, and you can play and get booster packs, and there's different levels to the tournaments, so you can play a beginner level tournament or an expert level tournament."* **Approved outline;** tutorial beats 1–2 **Built** behind `?hexfloor`.
- **Where it came from** (2026-12-04): *"kind of like Yu-Gi-Oh! Battle City, where inside the facility you can go and battle different things to power up and earn packs and powerful cards… part of the tutorial."* The feel only: none of the show's names, characters or rules.
- **Tone:** fun and bright: playful, colourful, comedy first, light stakes.
- **"Circuit" is the game within the game;** Conduit is not renamed (*"It would be the name of the game within my game"*). Liked as the facility's name too, not the robots'.
- **It replaces the old story** (the blackout, restoring power, defending the Crystal, purifying the sewers): **Superseded as the story 2026-12-05**, still what most of the code runs (§6 below). The plan: "Old facility + Circuit": the hexagon floor with the new tutorial becomes the one game, the old map and tutorial retire once it is ready (**Designed**).
- **The game's name and tagline:** CONDUIT, **C.O.R.E. STRATEGY** (Combat Operations Roguelite Evolutions) (**Built**, 2026-11-07). The home page still pitches the old game ("A top-down survival game in a ruined research facility: restore its power room by room…").

## 2. The characters

### The Crystal: game master, grand showman
- **New role** (**Approved**, `FACILITY-CIRCUIT.md` §0): a loud, theatrical host that loves a good fight and announces everything. It runs the Circuit because it is **lonely or bored**: the Circuit is how it makes company and drama. Up close: **warm, a fan of you, unpredictable.** Its great body sits in one hall; everywhere else it appears on screens and speakers.
- **Its surprises** (all four approved, none built): rule twists mid-match; pop-up events around the facility; gifts on a whim; reshuffling the facility (rooms change, doors open or close, new areas appear).
- **Mysteries kept on purpose:** where everyone went, and how long it has been alone.
- **Naming rule:** always "the Crystal", never "he" (the owner's own earlier words do say "he").
- **What stays from before** (**Built**): it floats, rising and sinking, in an oval glass tank of bubbling cyan liquid (*"The crystal should rise within it"*); it is home, where recruits come out and the fallen come back, paid for from its power; it speaks in the JRPG talking box with a faceted-shard portrait.
- **The Circuit's final Challenger is the Crystal itself** (**Decided**; its forms, deck and options not drafted).
- **Its tutorial lines** (`js/circuittutorial.js`):
  - **Approved word for word:** "It picked you. Good instinct. But nobody walks onto my stage in their first form." / "Feed it this." / "Better. Now you look like a contestant."
  - **The agent's, waiting:** "...and THAT is why nobody sits in the front row! Oh? A new face!" / "Welcome, contestant, to my Circuit! I am the Crystal, and this whole facility is my stage." / "Everyone here battles everyone, chasing the best deck and the best three followers. And you have... nothing. Come, step into the light." / "Three of my creations, fresh out of the Crystal. Hold still. You don't choose them. They choose you." / "Your first match is waiting in the Main Hallway: the Fire Carrier. Walk up and challenge it. Give my crowd a show!"

### You: the cube
- **A new contestant, a blank slate** (no memory, no backstory) (**Approved**). You answer in short replies, mostly symbols: "!", "?", "…", icons.
- **The look** (**Built**): a floating cube with a monitor face and visor, green eye-lines that turn red when angry, cables hanging under it; its face blinks, shows `> <` when hit, X eyes and REBOOT when knocked out; its lid opens as the PACK; it wears its class's gear. *"Your plate is the cube's face."*
- **In the card battles nothing hurts the cube** (*"Nothing hurts it"*): only followers fall; the whole squad down sends the cube back to the Crystal (**Built**). The cube plays one of four class options a round with its **three power levels** (*"a little Quartet of cards that the player can open up if they click the robots head"*) (**Built**).
- **"The cube is the conduit"** (liked 2026-11-30): its cards work *through* the squad. The Conduit cards themselves are **Superseded** by the class options.
- **Classes:** GAMBLER (called GUNSLINGER till 2026-12-06; the owner, 2026-12-18, asked which name: "And gambler"), TECHNOMANCER (a spider mech), MUTATOR (a clone that follows it) (**Built**). Player cards turn a class into 21 *"really hyper-specific roles, like elemental classes"* (INCENDIARY GUNNER, PLAGUE DOCTOR, ARC WARDEN, CRYO GENETICIST, SPLICER…) (**Built** in 2D; in the card battles each changes the cube's options and gives the cube its element: **Approved, not built**). **[BRANCH]** In the new story the class is won in The Underground.

### Blaze (**Approved** character and scenes, word for word; not built)
- **Interviewed 2027-01-02:** his body, his fight, his card, his secret, two lines changed: `FACILITY-CIRCUIT.md` §0, BLAZE, the interview. Built the same day but for his battle (BLAZE as built).
- The tutorial's contestant cube: loud, hot-headed, fire, wants to win everything right now (the name is the agent's).
- **At your first pack:** Crystal: "A win. And winners get packs." / Blaze: "Hold up! Crystal! I've won FOUR matches today. Where's MY pack? Skip the rookie!" / Crystal: "Interrupting my show? New rule, effective now: Blaze opens nothing today." / Blaze: "You can't just... ugh." / "Fine. Open your little pack." / "...Lucky." / "Listen, you won't get anywhere with one follower. The Beginner bracket needs three. Don't say I never told you."
- **At the formations board:** "Three followers. So you actually begged the Crystal for them. Respect." / "But a squad's no good if it's standing all wrong. Who's in front? Who's at the back? That's your formation." / "Save the good ones. You get three. Pick one before every fight." / "Now sign the board. I'll see you in the bracket, and I won't go easy."

### The other contestants (**Approved** in outline, unnamed)
- **Other cubes** who arrived the way you did, a mix of big and quiet personalities; **no single main rival**.
- **Named bosses: champion cubes** who rose to the top and guard the tournament levels. The champion's prize: **Open**.

### The robots: Carriers, the Challengers (**Approved**; R1–R3 **Built** behind `?hexfloor`)
- **Who they are** (*"a mixed bag"*): some built by the Crystal, some the facility's old workers, some from outside. They have no health (*"they are just comrades"*) and step back behind their creatures (*"move the robot back behind the fire brawler"*).
- **The look:** a squat six-sided drum on four short legs, three hex capsules under a glass dome, in its style's colour.
- **How they fight:** a robot sends out 1–3 follower forms; only the forms fight; it speaks in beeps and readouts, at four moments (walk up, challenge, lose, win).
- **Play styles, one per element** (*"a whole array of different play styles and tactics"*; approved, "Perfect!"): **VANGUARD** fire (always attacks), **HUNTER** ice (slows, finishes the weak), **BULWARK** core (holds the line), **BLIGHT** toxic (spreads poison), **CHANNELER** electric (saves up, surges), **TRICKSTER** flux (moves before striking), **TIDE** water (pushes and soaks), **WARDEN** blossom (heals). To come with their forms: **BREAKER** rock, **FORGE** metal, **LODESTONE** magnetic, **BEACON** light.
- **Their lines** (`js/circuit.js`; the code says approved 2026-12-05, "Push and approve"; the changelog still calls them a draft):
  - FIRE CARRIER: "Fresh off the lab floor? Good. I don't wait and I don't block. Tap me when you want a fight." / "Straight at you. No tricks, no waiting!" / "Ha! You hit harder than you look. Take the pack. You earned it." / "Too slow! Patch your squad up and come back hotter."
  - ICE CARRIER: "Careful, challenger. I find the weakest one in your squad, and I finish it first." / "Let's see who cracks first in the cold." / "...Well played. I didn't see that coming." / "Patience beats force. Rest your squad, then try me again."
- **The Carrier story** (2026-12-06, **Decided in part**): *"the carriers are the ones that give you followers"*; they carry egg followers; beat a Carrier, get one of its eggs.
- **Their rivalry** (**Decided**, not built): every 3 minutes of play two robots are rolled against each other; news on the shop's ticker ("ICE CARRIER BEAT FIRE CARRIER") and a standings board at the Circuit.

### Side Quest
- **Who he is** (the Game Design Archive, 2026-10-31): *"a small flying robot drone and nomadic outlander who has left the facility and no longer wants to be part of it. He serves as an optional side-quest giver, merchant, technician, and source of hints."*
- **His look:** the void walker, the old flux worker's form, a dark saucer with violet lights on four jointed legs (*"he should be the void walker character"*) (**Built**).
- **His lines today** (**Built**; most the agent's, provisional; the opening is the archive's): "PSST. UP HERE, ON THE MAINTENANCE PLATFORM." / "OVER HERE. I SAW WHAT SHE DID TO YOU DOWN THERE. WE NEED TO TALK." / "OH NO, IT'S CLOGGING EVERYTHING. LOOK, PLEASE, THERE HAS TO BE A WAY TO FIX THIS WITHOUT KILLING IT." / "I'M SIDE QUEST. I LEFT THE FACILITY; I DON'T WORK FOR IT ANY MORE. BUT THAT QUEEN IS BLOCKING THE WHOLE SYSTEM, AND THE SYSTEM IS ALL OF US." / "I THINK THERE'S ANOTHER WAY. SHE ONLY NEEDS TO BE MOVED, SO THE PURIFIER CAN GO IN. HELP ME FIND IT?" / "PROMISE ME YOU WON'T DESTROY HER. GIVE ME A CHANCE TO SOLVE THIS. A CREATURE LIKE THAT IS WORTH UNDERSTANDING." (I PROMISE / NO PROMISES) / "…FINE. I'LL STILL SELL YOU THE POTION." / "I'M GOING BACK DOWN BELOW" / in the Lounge: "THERE YOU ARE. HERE, I PUT THIS ASIDE FOR YOU: A PACK, STILL SEALED." / "I'LL KEEP YOU SUPPLIED WITH PACKS, ANY TIME [...] THAT'S ME." The owner's rule: once the Queen's fate is decided, all he says is "…".
- **He sells** each quest line's three Player cards (*"side quest should sell them after each quest for the quest lines elements"*) and packs (**Built**).
- **[BRANCH] His Underground character:** an ex-champion of the Crystal's Circuit who quit (why is never told); a showman with a ringmaster's voice who calls the odds; all business, running the club for his cut of the bets; bitter about the Crystal; he recruited each holder after their ban.

### [BRANCH] The Underground's holders
Three robots banned from the Crystal's Circuit for the trick they still fight with; rivals of each other.
- **SNARE (Gambler):** a squat trapper under a camouflage tarp, quiet, never looks at you; banned for rigging the arena floor; trick TRIPWIRE; forever the runner-up; wants "to win chips" (the Underground's word for the cards bet).
- **SURGE (Technomancer):** jittery and loud, a coil on its head; banned for overloading the floor; trick LIVE WIRE; the arena's electrician once; wants the crowd's love (lights flicker, its coil crackles when excited).
- **GRAFT (Mutator):** **(changed 2027-01-01: a walking greenhouse who wants burned-out cards; `FACILITY-CIRCUIT.md` §0, GRAFT'S STORY CHANGED; what follows is the history)** a patchwork robot of grafted creature parts, gleeful; collects pieces of beaten followers; banned for splicing a follower mid-match; trick SPLICE; once bred followers for other contestants; wants the perfect creature, keeps offering to "improve" yours. **Has a lab in the sewers** (the owner, 2026-12-11): since 2027-01-01 his garden beside the Casino, open to all (built, `FACILITY-CIRCUIT.md` §0, GRAFT AS BUILT).

### [2026-12-12] JACKPOT, The Underground's casino owner (**Decided**, nothing designed)
- **Called ACE since 2026-12-29,** and an old hanging scoreboard, no longer a slot machine (`FACILITY-CIRCUIT.md` §0, *The redesign*).
- A robot who is a slot machine himself, running a little casino off to the side in one of The Underground's rooms (a roulette table, maybe slot machines on the wall). While he talks his reel spins; when a sentence ends it lands on his mood: happy, angry, dollar signs or laughing. Hot-tempered, fast and loud, bolted behind his counter (coins spill when he's happy, bulbs flash his mood); his reel is always honest, even when his words lie. Side Quest's business partner. He gives jobs (collect debts, fix fights, fetch things, deal with rivals). The games are scenery for now. The casino is the Northwest Gallery, grown north, its scenery in the game since 2026-12-18 (JACKPOT, his counter, a roulette table, five slot machines; nothing talks yet). Lines in the game and jobs **Open** (`FACILITY-CIRCUIT.md` §0).

### The shopkeepers
- **THE STOCKER** (look **chosen**: C, *"I like the stalker the most"*): the card shop's frantic keeper, *"a frantic store shop owner who always seems like he's got too much going on"*: a boxy robot on treads bent under a tower of booster boxes, three camera eyes looking three ways, a headset, arms full of packs (**Built** as a figure behind the counter; its name and lines **Open**).
- **A cheerful salesbot** runs the market's counter beside it (*"Both, two counters"*): **Decided**; name, look, lines, place **Open**.

### Bosses and creatures (**Built**)
- **THE TOXIC ANT QUEEN**, queen of the Sewers' colony on the trash dam; rooted, frantic at half health, calls a brood; in the old story she ambushes you mid-install and sends you back to the Crystal, and she need not die (*"The sewer boss must not have to die for the player to complete the purification objective"*). **[BRANCH]** Removed from the story with her ants, the purification and the potion.
- **THE ANT QUEEN**, *"a boss ant that's huge"*, in the Ant Nest's Deep Brood: *"Mandible crush, Tremor stomp, Brood call"*; pays and unlocks nothing yet.
- **VOLTWYRM**, a predaceous diving beetle larva built as a mech, asleep in The Circuitry (*"Voltworm looks sick"*); boss of the **roly-poly**, an electric mech pill bug with no face that curls up to defend.
- **The ants:** nymphs, workers, scouts (CALL FOR BACKUP), strikers (LEAP STRIKE, *"Engineered to take out high impact mages"*), tanks (GROUND SLAM); they come up into the arena through its overflow grates; they attack you twice, then *"leave you be"*. **Spiders** lurk half hidden behind crates. The **Stalker** ant, *"more menacing"*.
- **Emotional Support 💚**, a mantis clone given by the codes "Kylie" and "frommatt".

## 3. The followers and the elements
- **New story:** followers are **the Crystal's creations**, made for the game and bound to whoever wins them (**Approved**).
- **An element comes from energy** (*"a follower doesn't have an element until they have an energy card... whenever the element card goes away, it permanently gets infused with it"*); a grey follower has none (**Built**). Each element's energy card paints its world: fire a lava cave, ice a glacier under an aurora, electric a storm, flux the void over a warped grid, core a reactor's hex lattice, toxic a dripping swamp, BLOOM a garden under light, water deep water with light shafts.
- **The elements:** fire, ice, electric, toxic, flux, core; **BLOOM**, *"detox can be filtered out and create new life creatures... their element is like a life giving a medical substance"*, made only by the Sewers' purification module from toxic followers (**Built**); **WATER**, *"Waterline is called water"* (**Built** in stages; water beats fire; electric and BLOOM beat water).
- **Four conversions to come** (*"electricity is going to turn into magnetic, core is going to turn into metal, and then fire is going to turn into rock, and then flux will turn into light"*): MAGNETIC (the STATIC ORB, *"a spherical motorcycle wheel with a Sonic-like rolling silhouette"*, set aside to be its Brawler), METAL, ROCK, LIGHT; archetype names approved (LODESTONE, FORGE, BREAKER, BEACON); forms **not designed**.
- **The forms** (**Built**; Brawler / Mage / Technician):
  - **Fire:** QUILLSTONE (*"a living crystal arsenal"*; turns its back and fires all its quills, which grow back), EMBER HOOD (FIREBALL, HEXFIRE, METEOR RAIN), THERMITE BURROWER (*"an underground ambush specialist"*).
  - **Electric:** ELECTRO SKINK (long, flat, faceless, legs single arches, a lightning-bolt tail; it *"moves like a fish, like a slippery eel, but also legs"*), THUNDERHEAD (CHAIN LIGHTNING, STATIC VORTEX), the electric Technician (the HOVER SHELL, its body a manta ray since 2026-11-23).
  - **Ice:** FROST MAW (swallows enemies with ABSOLUTE ZERO), RIMESTAR (leaf fins, an icicle fan), IGLOO SKATER.
  - **Toxic:** SEEPER, ROTSHARD (*"the eaten crystal leaning in its pool"*; its decoy a black copy of itself), BLIGHT SPIDER.
  - **Core:** JELLY RAM, HORNSHELL (a jar, a horn, waves), HAMMER SLUG (*"he does not have an actual iron hammer as his head. He just has the name Hammer"*).
  - **Flux:** RIFT MIMIC (a liquid blob ringed by black blades), VOIDSTAR (violet tentacle slaps, MAELSTROM; meant as *"octopus-like"*, the code has a starfish), GOO PROXY.
  - **BLOOM:** SUNDEW (*"a wilted flower that has teeth"*, after *Little Shop of Horrors*; CONSUME swallows an enemy whole), THORNWHIP (*"a little shrub... has the rot shard poking out the back"*; PINK THICKET, the owner's design), STONEPETAL (*"a tick-looking thing... rocky exterior"*, because *"Crustaceans are under represented in the technician class"*).
  - **Water:** HYDRA STONE (a living whirlpool; TIDAL WAVE), DIVEPOD (*"a lil submarine drone that poops bubbles"*), TIDESTRIDER (a water strider of the Rimestar's fins; RAIN STORM).
- **Species:** SPINE-LEGGED (*"rename the crustaceans to spine-legged to include electroskink and the toxic spider"*: "the carapace and the claw"), MOLLUSK ("the shell that holds a little of anything, anchored"), ELEMENTAL ("the element itself"), DRONE ("the machine: nothing is wasted"), JELLY ("it flows: nothing sticks").
- **Followers' lives** (**Built**): death costs nothing but the Crystal's power; followers who fight side by side **bond** (hearts, *"a few hearts on top of the follower whenever they get really close"*), and bonded pairs breed (the baby's element between the parents', class at random; toxic + fire can make BLOOM); EXILE sends one away for good.

## 4. The places
- **The hexagon ground floor** (**Built** behind `?hexfloor`; the new facility): one floor of hexagon-shaped areas, two pools with a cascading wall of hexagon metal plates (*"So cool"*), grand stairs up to an unbuilt new floor, and **THE CARD SHOP** (the warehouse, once the gift shop): shelves of packs, booster boxes, *"cutout displays for new packs and new sets"*, the Stocker behind the counter. The mech bay moved to the Experiment Lab's bay.
- **The old map** (**Built**): a *"rundown facility that used to be a 2010s tech startup's headquarters"*: the Crystal Chamber, the Server Room with the MAIN POWER JUNCTION, the Warehouse, the Main Hallway, the Lounge, the Experiment Lab (a gallery of six giant holding tanks), Cold Storage (a frozen cave, an icy tunnel), the Armory, the Observation Deck, the arena (a semi-truck with three missiles; two *"giant reserves of ooze or liquid"* whose violet runoff drains to the Sewers), the catwalks, Teleport Rooms 1 and 2 (*"placeholders for a teleport feature to be added later"*). Its feel: *"it keeps it all dark or dimly lit and has the evolved followers every now and again just rummaging through and searching the abandoned halls"*. A Notion reference places its sewer in *"near-future San Francisco"*.
- **The Sewers** (**Built**): a violet river between two ledges, a bridge and a broken bridge, Side Quest's maintenance platform, gated passages and a sealed hatch *"for later"*, and the Nest: the reservoir, the trash dam, a waterfall, brood holes, *"a big barred arch… an old tunnel from somewhere else (a way for later)"*.
- **[BRANCH] The Underground** (*"It'll be renamed The Underground"*; *"it will also be a part of the main map, and it will be the new sewer system"*): a grimy, loud fight club; its ring at the sewer dungeon's Round Junction, redrawn in the hexagon style; the way down is the arena's overflow grates; the crowd is robots and the sewer's wild creatures hanging off pipes and ledges.
- **The subway** (**Built**, empty): *"I want a subway system to connect from the sewer system… I'll use that to jog my memory for later updates."*
- **The Ant Nest** (**Built**): an egg cavern beyond the arena's south rubble, tunnels to a brood chamber, a stream cave, the old burrow, the Deep Brood and the larder, a way down toward the volcanic layer.
- **The electrical domain** (**Built** in part): a little door beside the junction into a *"cold blue server graveyard"*, racks tossed deeper and deeper, then The Circuitry.
- **The volcanic layer** (fire) and **the crystalline area** (flux) (**Designed** in part): lava turned to stone by the ice bridge to cross to the crystal.

## 5. The plot, in order

### The new tutorial: the Crystal's Circuit (`FACILITY-CIRCUIT.md` §0)
1. **Opening** (**Built**, beat 1): you arrive mid-speech in the Crystal's hall ("...and THAT is why nobody sits in the front row! Oh? A new face!"); moving is taught only by TAP THE FLOOR TO WALK.
2. **The pick** (**Built**, beat 2): three creatures hop out of the Crystal; one picks you.
3. **The Carrier battles** (**Decided** in part, 2026-12-06): battle 1, eggs, 1 against 1 (moving, attacking, energy); battle 2, 2 against 2 (planning, the Crystal lends COUNTER, Instinct), the Carrier evolving its egg mid-fight with an energy card; each win gives you one of its eggs.
4. **Your evolve** after battle 2, and **you choose the form** (moved from before the first fight, 2026-12-06).
5. **The Ultimate:** the Crystal pops up to teach it the first time one is ready (**Approved**).
6. **The first pack:** a shiny rare ELEMENTAL SURGE, and Blaze's scene (**Approved**).
7. **Begging for followers:** the scene is approved word for word ("Another follower? Every contestant in my Circuit wants more. Most of them never earn the one they have. Denied." / "Still here? Hm. The crowd loves a contestant who won't walk away." / "One. Make it worth watching." / "Twice in one day? Bold. Bold isn't enough. Denied." / "...Ha! No flinching. THAT is what my stage is for." / "Three. Now go sign that board, and give them a show."; the owner: *"he just keeps saying no… You have to be more persuasive each time"*, *"Let's be cool about it"*); **2026-12-06: the Crystal now refuses and points you to the Carriers** (the words to redraw).
8. **Formations with Blaze** at the big board, then you sign up for your first **Beginner** tournament.

### [BRANCH] The Underground arc (approved direction, nothing built)
*The story so far told in order, kept up to date: `UNDERGROUND-STORY.md` (2026-12-07).*
1. After your first Beginner tournament, win or lose, Side Quest recruits you face to face in the arena and shows you the overflow grates; your first match below is an outlaw warm-up.
2. You win the crowd's favour with big hits, finishers and dirty tricks; it feeds your Instinct and earns a shot at a holder (**you choose which**).
3. A holder's match is one card battle; bets are cards ("chips"); a loss costs your bet card.
4. A beaten holder hands their class over in a scene, becomes your ally and scout. You hold one class at a time (traded back, it returns to its holder); every learned trick is kept.
5. With your class you go back up for the **Expert** tournament. The club stays open for bets, and never reaches the story upstairs ("Kept apart").
6. **The levee and FLUSH:** at a levee you sacrifice a follower to open the sewer's levels (it guards the spot until you come back for it); you get the dirty-trick card FLUSH: a turn after it is played the battlefield floods, badly hurting everything that is not water; a water follower of yours still standing wins the battle; after the battle the whole map floods, then drains.
7. **Banned cards** (a rating over 1400 for 10 battles, banned forever above ground) are played **underground only** (`CARD-MARKET.md` §2b).

## 6. The old story (Superseded as the story 2026-12-05; still Built and playable)
- **The tutorial:** blackout in the Crystal Chamber (*"BLACKOUT — FACILITY POWER IS DOWN / YOUR MONITOR LAMP IS YOUR LIGHT"*) → supply cases → the broken MAIN POWER JUNCTION in the dark Server Room → Side Quest flies up to the catwalks for the power module and shows you the ledge → the repair: every relay comes on → recruit (the first free) → post your followers → defend the Crystal from an ant assault ("THE CRYSTAL HELD. THEY ARE REGROUPING.", "A SECOND WAVE: WORKERS", "THE REST FLED") → evolve a follower → TUTORIAL COMPLETE — CHOOSE YOUR CLASS → your class's stage and gear.
- **The Sewers' purification:** the culvert ("◈ WATER-QUALITY READING: TOXIC") → three toxic ant samples and a water sample (ice bridge, drill, or launcher and drain pipe) → the Analysis Bench sells the PURIFICATION MODULE → onto the trash dam → the install, the ambush of three toxic ants, the Queen *"destroys you and sends you back to the crystal"* → Side Quest at the Crystal: the promise, the Sleeping Potion → install again while you sleep, stun or fight her → the water clears; the Queen calmed or killed; the brood loses its toxic element → the module converts toxic followers into BLOOM; Series 2 unlocks; Side Quest sells the toxic Player cards, moves to the Lounge and hands you a pack; the ant raids begin.
- **The goal and the end:** *"keep the Crystal alive against what comes out of the arena"*; *"YOU RESTORED POWER, RAISED AN ARMY AND HELD THE CRYSTAL. YOUR CLASS IS YOURS."*; the loss: *"CRYSTAL DESTROYED · The facility has gone dark."*, *"THE CRYSTAL HAS NO POWER LEFT TO BRING YOU BACK."*
- **Flavour the game shows:** the ammo, *"Armoury stock, a few years past its date and still good. The sleeve is stamped with a rota nobody kept."*; the creatures, *"Whatever the arena's creatures are made of, it is mostly good steel."*; a rock behind the rubble, *"Scorched on one side where the thermite went through. Something has been scratching at the other."*; *"LEVEL 10: THE EGG SHEDS AND THE FOLLOWER EVOLVES"*.

## 7. Lore, mysteries, and what is unwritten
- **What the world runs on** (2027-01-01, **Decided**): the crystal stone that turns light into elements, cards as programs, followers built for the show: `WORLD.md`.
- **Mysteries kept on purpose:** where everyone went and how long the Crystal has been alone; why Side Quest quit.
- **The water cycle:** the arena's ooze tanks run violet into the Sewers; the river feeds a toxic ant colony that comes up into the arena; purification cleans it and makes BLOOM, *"clean water makes new life"*.
- **The game bible's story is unwritten:** `bible.html` §02 says *"Conduit has a setting and a goal but no written story yet"*, with TO BE WRITTEN boxes: who you are, the facility, the Crystal, the followers, the creatures and arena, the goal and ending, names. The Circuit now answers several of them; the bible has not been rewritten.

---

# PART 2 · EVERY FUTURE IDEA

## A. Story, the tournament and the tutorial
- Tournament levels beyond Beginner and Expert, what opens each, each tournament's own rules (examples to draft) (**Open**, `FACILITY-CIRCUIT.md` §0).
- Names and personalities for the other cubes and the champion cubes; the champion's prize (**Open**).
- The Crystal's four surprises (**Approved**, not built).
- What becomes of the facility's rooms, power network, creatures and sewer in the new story; whether wild creatures are still fought, and why; when you get a class (**Open**).
- The rest of the tutorial past the Carrier battles: the Ultimate pop-up, the pack with Blaze, the begging scene redrawn, formations, the sign-up board (**Approved beats**, not built); which Carrier, the eggs' levels and elements, their lines (**Open**).
- Blaze in the bracket later ("I won't go easy") (implied by an approved line).
- The bible's TO BE WRITTEN story boxes; the home page's pitch updated for the Circuit (**Open**).
- *"I want different creatures to talk, and even the robots"*: the robots and portraits are built; creatures talking is not.

## B. The Circuit and its robots
- **Challengers by your rules** (AGENTS.md; `BATTLE-PLAN.md` Phase C): robot decks (drafted, to be shown robot by robot), tactic cards by style, each robot's action points (**Open**), Instinct for robots, three options per style with three power points (**Approved as drafted**: WAR DRUM, LOCK ON, BRACE…), second attacks and Ultimates, the 3D view both ways.
- More Challengers across the facility, at least one per element, more than one per element in variant styles (*"a fire robot that burns everything"*); robots for rock, metal, magnetic, light (**Approved** in shape).
- A draft map of challengers: VANGUARD on the lab floor, HUNTER in Cold Storage, BULWARK on the Deck or in the Armory, BLIGHT in the Sewers, CHANNELER in The Circuitry, TRICKSTER in the Subway, TIDE in the Lounge (**Proposed**).
- Signature cards no pack sells, marks on the Circuit, rematches, a Circuit board listing every challenger (with "?" for those not found), a final unlocked by the marks (**Proposed**); the final against the Crystal (**Decided**, not drafted).
- Whether the Queens and VOLTWYRM count toward the Circuit; whether robots keep formations; how a capsule opens; what the robots and their challenge are called (**Open**).
- The strong Challengers' forms wear one of their style's equip cards (**Proposed**).
- The robots' standings board at the Circuit; their background rolls on the ticker (**Decided**, market stage 2).

## C. [BRANCH] The Underground
- All of it: the club, the holders, betting, the crowd's favour, class cards and tricks that work only down there, the levee and FLUSH (**Approved direction**, nothing built).
- **Open:** what Side Quest offers in place of the potion (*"part of the class tactics cards I guess"*); everyone's lines (*"more character interview before any lines"*); the holders' drawn looks and trick numbers; FLUSH's numbers; how many top cards a stake is drawn from; whether holders' cards can be won; how the sewer dungeon's design fits round the club.
- SHOOT, SMASH and HEALING SERUM stop working upstairs (**Confirmed**, not yet changed in the game).
- **Trick cards** (the owner's idea, 2026-12-06, noted after this gathering was made): leave a follower at a junction (*"like for instance the water valve"*); it stays there and you get a trick card, played *"in place of a player card"* for 0 energy and 0 to 3 Instinct, setting off a trick the follower performs at that spot, such as moving *"a poison barrel"* into the arena for you to target and set off (**Idea**, nothing designed; `FACILITY-CIRCUIT.md` §0 TRICK CARDS, `OPEN-QUESTIONS.md` §2-trick).

## D. Places and the world
- A **new floor** up the stairs (*"A new floor"*), replacing Teleport Room 2 (direction only); the teleport feature (never built).
- **The subway:** where its tunnels lead, trains, what lives there, how it opens (**Open**).
- **The electrical domain** as passages (draft 5: The Landing, The Fallen Rows, The Riser, The Trace Hall, Chip West, and **The Deep Chamber with "one huge chip", for a boss or quest later**); ways through by blasting flasks, FLUX MOVE blockers, an acid flask eating a resin seal (**Proposed**).
- **The volcanic layer** and **the crystalline area** (**Designed** in part); "instances" and whether they reset; each domain's creatures, boss and quest (**Open**).
- **The sewer dungeon** (prototype behind `?sewerdungeon`; on the branch, kept as The Underground's map): water you raise or lower to change routes; raise the water then bridge it with ice or a pushed crate; the subway key at the bottom of the West Channel; a High Ledge Room by the Launcher; an optional mini-boss in the West Hall; a secret door and an energy-card cache; a chest in the East Rubble; the Low Drain Tunnel; a Purification Chamber; the dungeon resets on each return; non-lethal ways past the Queen (a toxic decoy, a Mutator ant-clone disguise, the potion, freezing, stunning, flooding, blocking); future clone utilities (a Worker that digs, a Striker that cuts vines and web, a Tank that carries) (**Designed in part / Proposed**).
- Sewer props still to come: found energy cards that hide their element (**approved look**), *"other upgrades"* (undefined), the Nest's egg wall (*"adhered together by a black substance… big irregular patterns"*, drafted), heavy debris, roots, webbing, gantries, ladders, the module mount (not started).
- **The Ant Nest and bosses:** rewards for THE ANT QUEEN and VOLTWYRM; whether a beaten queen stays beaten; *"maybe a few checkpoints in the nest later"*; what the arena becomes once the Nest is calmed; a second queen; the roly-poly's final name (**Open**).
- **Side Quest:** his "gadgets and gizmos", later role and stock, each later quest line's element; a reward for sparing the Queen; his reaction to a kill (**Open**).
- The Sewers' gated passages, sealed hatch, barred arch and the subway's sealed tunnels, all *"for later"*; the map's external exits (*"further dungeons, the front entrance, further nests"*); what the liquid reserves contain; Show Room products (*"blank for now"*); a water feature with CONDUIT on it (*"skip that for now"*).
- **Chests:** contents and odds, locked or rare kinds (**Open**). **Codes:** more codes and gifts, a rename box (**Open**).

## E. Followers, elements and conversion
- **MAGNETIC, METAL, ROCK, LIGHT:** how each converts, its rules, colour, statuses, energy cards, forms, the new electric Brawler, what becomes of Static Orbs in old saves (direction only).
- **A conversion area** (*"There will be eventually be a conversion area"*); the conversion machine's look; more ways to get water (breeding, a quest or area, conversion: chosen, not designed).
- **A new way to find followers** (*"it's a new dynamic and I will discuss it later"*) (**Open**).
- **Hybrid attacks** that mix two elements (*"Hybrids are for later"*); new moves for unevolved followers (*"a new way to categorise them"*).
- **The water line:** the Divepod's DIVE THROUGH (swimming through flooded pipes to places others can't reach; where and how, **Open**), water's equip cards, its card art, a baked water egg, the WATER code's limits, the agent's numbers to confirm.
- **Follower utilities** (*"most followers will now have some utility"*): the Brawlers' (Quillstone's Charged Door Breach, Electro Skink's Power Surge, Rift Mimic's Gelatinous Slip, Jelly Ram's Elastic Rubble Break, Seeper's Biological Dissolution of heavy vines, Frost Maw's Cryo-Fracture next); Mages freezing water and burning growth; Technicians' pumps, valves and lifts; the Accelerator Bug's Ramp; charges per dungeon refilled by battery packs; *"never the only key"*, nothing glowing to show the one answer; the breakable states (looks approved, *"all the drafts look good"*).
- **Technicians:** a new combat ability for the electric one; the Kinetic Launcher straight up two storeys; the insect burrow behind the drilled hole (*"where the insect burrow will be"*); FLUX MOVE's limits, 3-tile moves, stepping over objects (*"Not yet"*); flux damage by a share of the target's health.
- **Ultimates** expressing each follower's *"species, element and evolutionary form"*; card-granted attacks (SEARED CHARGE, VOLTAGE FIELD, WRAITHFIRE, CRYSTAL SPIKE TRIO) (**Designed**, none built).
- **Followers' lives:** a Sanctuary room with a keeper and a breeding wait (*"Can come later"*); a limit on + RECRUIT; a higher-rated form's eggs or clones worth more if they can ever be sold.

## F. Classes and the player
- **Six more classes:** STORMCALLER (STATIC STORM), PYROMANCER (WILDFIRE), FLUX WEAVER (EVENT HORIZON), NECROMANCER (SECOND WIND), ROGUE (VANISH), GUNMASTER (BULLET STORM), with COMMANDER the default; ice and core classes later (**Proposed**).
- Class-only follower moves (ARC RELAY, TESLA SNAP, IMMOLATE, EMBER TRAIL, PULL CHAIN, PHASE STEP, SALVAGE, SOUL LINK, AMBUSH, SMOKE BOMB, COVER FIRE, SPOTTER); player levels 1–20, a perk tree, three stages of each class's Ultimate, a free respec at the Crystal (**Proposed**).
- The 21 Player cards changing the cube's options and giving it its element (**Approved**, not built; `BATTLE-PLAN.md` Phase B); the cube class's market rating shown somewhere (**Open**).
- What the Technomancer does in a card battle; whether the Technomancer and Mutator get tutorial steps; the Gunslinger's melee (decided, not designed); the Rogue without stealth (**Open**).

## G. Battles
- Archetype combos paying more than the tick (*"Just the tick for now"*); luck as one squad number and its cards (FOUR-LEAF, RABBIT'S FOOT, FORTUNE'S FAVOUR, LUCKY PENNY); the misfortune marks on an enemy (SNAKE EYES, HEX, MISFORTUNE, CALLED SHOT, JINX, CHARMED, EVIL EYE, BAD OMEN; *"save the idea for the misfortune cards"*) (**Decided / liked drafts**).
- Sliding energy cards straight into tactic cards or creatures (**liked**, not designed).
- The battle intro cutscene (*"a dramatic cutscene … whenever a creature or predator attacks the player"*): every fight or first of a kind, skippable? What you win beyond XP; teaching the card battles in the tutorial; a hint of an enemy's intent; the tank as a true role; a ghost preview of a queued MOVE; a skip for the play-out camera; named saved decks (**Open / Proposed**).
- Ultimate field animations for every Ultimate; a pose or 3D shield for a blocking follower; enemy wind-ups you can read and answer (**in progress / Proposed**).
- **A playtest on an iPad** after each phase: nothing has been played by a person yet.

## H. Cards and sets
- **New archetype cards** (liked drafts, `BATTLE-PLAN.md` Phase E): WARDEN's heals (MEND, CLEANSE, RESTORE, STAND FIRM; *"Heal cards are back"*), TRICKSTER's (BAIT, SMOKE STEP, SWAP, DECOY), HUNTER's (MARK, FINISH, PIERCE, STALK), VANGUARD's (CHARGE, BREAKTHROUGH, WAR CRY, PILE ON), BULWARK's (SHIELD WALL, HOLD THE LINE, INTERCEPT), CHANNELER's (CONDUIT, KINDLE, OVERFLOW, ATTUNE), element cards (INFERNO LASH, STATIC FIELD, FROST LOCK, VOID PULL, QUAKE, BLOOM BURST), SURGE and REPOSITION cards, Mages' SEARCH cards, energy cards with riders.
- **The equip rework** for the card battles (EMBER PLATING burns; CURRENT RIDER, *"a free movement action … their tile lights up again"*; CRASHING WAVE; RIPOSTE; DYNAMO…) and the cut of 30 (**shape approved**, nothing built); a better name for the worn STYLE cards (*"trait cards"* was *"a weird name"*); new art for every equip card; the Player cards' own look.
- **The Lustrous tier** of Series 2 (*"They're just drafts, so just keep them around"*): LEVIATHAN CARAPACE, VOID SHELL, PRIMORDIAL SPARK, WINGMAN DRONE, BLOOM SPLIT, MASTER BLUEPRINT; the Crystalline tier empty *"until something new is made for it"*; packs after Series 2.
- **Unique attack cards to find** (*"eventually we need to make the player able to find attack cards that are unique"*); an attack card frame of its own; pictures for the moves without one.
- **Levelling cards up** (*"I might allow the player to level up cards and make them more powerful with time"*) (**Proposed**).
- **NEUTRAL fusion: DOUBLE and TRIPLE NEUTRAL energy** (the owner, 2026-12-07: *"they can turn into double neutral energy and triple neutral energy"*; then *"hold the fusion double energy idea"*): NEUTRAL energy cards combine into a DOUBLE or a TRIPLE NEUTRAL. **On hold**, not designed: how they fuse, what a double pays, and whether the 10 you start with can be used up that way (`OPEN-QUESTIONS.md` §2-neutral, 6; NEUTRAL itself is built, `INSTINCT-BATTLES.md` §9.31).
- Old Universal-card ideas kept for later Player cards (PLATED VEST, SERVO TREADS, RAPID CYCLER, SALVAGE SCANNER, CRYSTAL TETHER, DEEP MAGAZINE, MIRROR SHARD, WILD CARD, SHARED FATE, CONDUIT LINK, HOARDER'S CHARM, BOUNTY BEACON).

## I. The shop and the market
- **The Stocker's** name, lines, 3D model and talking-box picture (stage 3); **the cheerful salesbot's** counter, look and lines.
- **The market's stage 2** (**Decided**, `CARD-MARKET.md` §2b): a broad score shared by the cards played; a decisive win up to 1.5×; an unused card losing 0.2% a battle; robot rolls every 3 minutes; test battles seeding the starting prices; new sets' +20% hype fading over 20 battles; the price graph, top movers and a ticker tape; a standings board at the Circuit; **bans** over 1400 for 10 battles, forever, underground only; **the sale share rising** from 10% at 1000 to 50% at 1400 (*"buy low sell high"*).
- **"Boost news"** (a card announced "in demand" for a while) (**Open**); prices catching up while you are away (**later**); **a shared market across players** (*"Own now, shared later"*).

## J. The look, 3D, UI, the website and tools
- **3D rooms still to build:** the Armory, the Ant Nest, the electrical domain, the subway; 3D bodies for the beetle, scorpion, spider, mantis, moth, roly-poly, nymphs, both queens and VOLTWYRM; the wall details; real lights in the dark rooms; camera tilting and free turning; the battle view's zoom in 3D; what fills the void beyond the map; whether to remove the staircases (*"thinking about removing"*); attack animations awaiting the owner's eye (flux, core, BLOOM lines, the ants, your clones, EVENT HORIZON).
- **The battle look:** attack frames for every form, Brawlers first; the battle fonts (*"font C"*); whether the physical-type words change.
- **UI:** where the six element emblems go; Ultimate icons; the cube's options' own pictures (*"Symbols now, art later"*); one italic display webfont; *"Kanji-inspired graphics"* in the card design.
- **The ten looks not chosen** are kept and *"any of it can still be chosen"*: CRYSTAL NOIR / THE CRYSTAL'S BEAM (giving the Crystal a part in every fight), LIVING DIORAMA, INK AND SPOT COLOUR, PIXEL SQUAD, THIRD PERSON, CARTRIDGE 3D, FACET TACTICS, PAPERCRAFT, THE WAR TABLE; round 1's Voxel Lab, Holo-tactical, Battle Stage, Noir Light, Tabletop, Painted (`STYLE-EVOLUTION.md`).
- **Website** (Dragonlord, *"I go by Dragonlord online"*; the home page as the facility's monitoring console over the live game): a still poster before the game loads, pausing it when unseen, a 3D background. **Catalog:** the bosses' moves on the stage, a level chooser. **Test chamber:** heals, full Ultimates, equip cards, props, boss fights.

---

# PART 3 · SUPERSEDED AND REJECTED (kept as history)
- **The old facility story as the story** (blackout, power, defence, purification): superseded by the Circuit, 2026-12-05.
- **The Crystal as a cold referee, mysterious or a trickster; "you made by the Crystal"; wild creatures as contestants:** rejected 2026-12-05.
- **The begging scene's gift of a follower each time; "Feed it this." before the first fight; the single five-turn lesson against two Quillstones:** superseded 2026-12-06 by the Carrier story.
- **The Crystal's defence as a robot battle:** decided 2026-12-04, then superseded by §0's story, which has no defence.
- **[BRANCH] The Toxic Queen, her ants, the purification and the Sleeping Potion in the story:** removed by The Underground.
- **Stealth** (*"We don't need to add stealth to the game"*); **a gate to the queen** (*"I never wanted a gate. I wanted rubble."*); the queen asleep at her post; the relay-by-relay repair; the recruitment posts and eggs on pads; every gun but the Gunslinger's; Telegrab; the Vital items; bond combat bonuses, RAGE and DUO; the Conduit cards and the dealt three-card hand; "stay 2D for now"; the Crystal's crown and posts; the catwalks swapping sides.
- **Names and looks replaced:** Side Quest as THE DRONE or a saucer → the void walker; VOLTREAPER → VOLTWYRM; the Static Orb as the electric Brawler → the ELECTRO SKINK (a draft rejected: *"they should look like a mix between a centipede and a salamander"*); the lotus lantern and the pitcher-shell SUNDEW; VOLCANIC ERUPTION (*"I don't like it"*) → METEOR RAIN; FIRE BOMBS (*"I thought we were getting rid of firebombs"*); SOAKED slowing its target; REEF's fight outcrop; the Brawler items SPUR, TALON, FANG (*"just skip these items"*).
- **Sewer looks not chosen:** storm drain, Victorian brick, tiled tunnel, glowing fungus; props turned down: the float box, a dead ant and shed chitin (*"kind of too surreal"*), a brick wall (*"It should be concrete"*).
- **The market:** "sell with no cut", credits, the rotating shelf, "kind + copy bonus" pricing.

# PART 4 · CONFLICTS AND GAPS THE READERS FOUND
- **The Carriers' lines:** `js/circuit.js` says approved ("Push and approve"); the changelog of build `2026-11-17gu` still calls them a draft.
- **The first match's approved lines** are not written anywhere in the docs (`FACILITY-CIRCUIT.md` §0 flags it).
- **The home page and the game bible** still tell the old story.
- **The Toxic Queen:** in the game and in the docs on main; removed from the story on the Underground branch.
- **The Voidstar:** meant *"octopus-like"*; the code has a starfish.
- **FAULTLINE:** the roadmap calls it the Burrower's Ultimate; it is built as a second ability.
- **"A tour"** (the owner, of bans) is read as The Underground for now.
