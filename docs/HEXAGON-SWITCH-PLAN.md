# Switching the players' game to the hexagon floor: the checklist

- **Status:** **Decided in part (the owner, 2026-12-11, three question boxes; below, "The owner's decisions")**; step 1 (the electrical domain deleted) built and verified 2026-12-11; the rest not built. The order and sizes are the agent's.
- **Asked** (the owner, 2026-12-11): whether the game players reach from the website uses the hexagon map. It does not. Asked when to switch, the owner chose **"Plan it first"**: a short checklist of everything to bring over, in order, to approve before anything is built.
- **Checked on:** branch `claude/start-game-project-HSh7Z`, merged with main at build `2026-11-17jo`. Read from the code (the source of truth) and from `FACILITY.md` ("The hexagon ground floor"), `FACILITY-CIRCUIT.md` (§0, §4), `STORY-AND-IDEAS.md`, `UNDERGROUND-STORY.md` and `OPEN-QUESTIONS.md`.
- Everything below that is a plan, an order, a size or an option is **the agent's**. Where something is missing, it is marked **Decision:** for the owner. No mechanic, number or story is proposed here.

## The owner's decisions (2026-12-11)
- **When: "Soon, gaps and all"** (item 1): switch quickly and fill the gaps while it is live; **but two things come before the switch** (below): the Carriers' eggs and the robots playing by the full rules.
- **Every address gets the hexagon floor: "Yes, everything"** (item 2): the players' 3D game, the 2D version (`?engine=2d`), the plain address off the web and the website's background (`?attract`). *The agent's:* a way back for testing, `?hexfloor=off`.
- **The old opening is retired: "Retire it"** (section c): the blackout tutorial, the power relays and the junction repair go with the switch; the Circuit tutorial is the opening.
- **No class yet: "No class yet"** (item 4): a new game has no class until The Underground's holders exist.
- **The electrical domain is deleted, area and creatures: "Delete the electricity domain"; "Area and creatures"** (item 6): The Circuitry under the Server Room, its door, the roly-poly and the diving beetle larva boss all go (kept in git history; `ELECTRIC-BREED.md` and `DOMAINS.md` marked Removed).
- **Followers 2 and 3: "Build the eggs first"** (item 5): the Carriers' approved eggs are built before the switch.
- **Old saves: "Keep everything"** (section d): followers, cards and class kept; the game lands in the Main Hallway.
- **Side Quest: "Not upstairs yet"** (item 7): no Side Quest upstairs until his recruit scene is built.
- **The robots: "Before the switch"** (section f): the Circuit's robots play by the full rules (deck, energy, tactic cards, Secondary, Ultimate; Mages paying) before the switch.

### No bugs, no clones, no wild creatures (the owner, 2026-12-11, two question boxes)
- **The owner:** "Bugs and clones are gone in this new game. No predators." Then: **every insect goes, the ants too** ("The insect creatures, The ants too, Only insect clones"); **the whole clone system goes** (cloning, clone followers, the clone menu and cards, the Mutator's clone, the code card's gift clone; old saves' clones dropped); **"I don't like the idea of insects roaming the facility let's make them into prize bots"**; **removed now, everywhere** ("Now, everywhere"), knowing the old floor then has no fights until the switch ("Now anyway").
- **Prize bots** (the idea; nothing designed): **roaming robots to battle** in the wild creatures' place: beat one in a card battle for a prize. Its look, prizes, numbers and where they roam: to design with the owner.
- **Until prize bots exist, the only fights are the robots** ("Only robots"): the Circuit's (and later The Underground's).
- **The Mutator keeps its class without its clone** ("Keep, no clone"): its serum and class cards stay.
- **The ants' places go too** ("All of it goes"): the Ant Nest (its map area), THE ANT QUEEN and THE TOXIC ANT QUEEN, the ant raids, every ant spawn.
- *Superseded:* the roly-poly clones' conversion to beetle clones in old saves (the clones are dropped now).

### The order that follows (the agent's)
1. ~~**Delete the electrical domain** (area, door, roly-poly, larva boss; tests and docs).~~ **Done 2026-12-11** (branch `claude/start-game-project-HSh7Z` after build `2026-11-17jp`; not stamped): implemented and verified by `tests/elecgone.js` and the full run (148 suites). Gone from both floors and the game; `ELECTRIC-BREED.md` and `DOMAINS.md` marked Removed. Old saves (the agent's, provisional, in the spirit of "Keep everything"): a roly-poly clone loads as a beetle clone of its class and level; a spot in the domain lands where the game begins; a follower that held it follows again. The junction stays, with nothing behind it (it goes with the old opening at the switch).
1a. ~~**Remove every creature and the clone system**~~ **Done 2026-12-11** (branch `claude/start-game-project-HSh7Z` over build `2026-11-17jt`; not stamped): implemented and verified by `tests/nobugs.js` and the full run; see "No bugs, no clones, no wild creatures" above. The old floor has no fights until the switch; the only fights are the Circuit's robots (behind `?hexfloor`). Stopped on for the owner (`OPEN-QUESTIONS.md`): what drops shards and cards now, the old tutorial's DEFEND THE CRYSTAL, the test chamber's enemies, the code cards' gift, specimens, the Mutator's level and serum craft, three Mutator cards left empty. **All answered and built the same day** (not stamped; `OPEN-QUESTIONS.md`, `DECISION-LOG.md`): robots' forms give XP only, DEFEND THE CRYSTAL cut, the test chamber's enemies a robot's forms, the codes "Nothing for now", the Specimens, the Mutator's level, the hood's craft and the three cards removed, the market by form, the turrets and the alarms removed.
2. **The Carriers' eggs** (followers 2 and 3; their open details asked first, `FACILITY-CIRCUIT.md` §0).
3. **The robots by the full rules** (`FACILITY-CIRCUIT.md` §4, stage RI).
4. **The switch:** the floor on for every address, the old opening retired, no class for a new game, Side Quest off upstairs, old saves kept, the leftover references (item 11), where a load starts (item 8), the tests moved (section e), an iPad check.

## (a) Where things stand today
The website sends players to `play.html`, whose plain address is the 3D view with card battles and Instinct (`js/config.js` `enginePlan`). That game runs on **today's ground floor**: Teleport Room 1, the Security Room, the Warehouse and the rest, and it opens with the **old tutorial** (the blackout, the power junction, the class picker). The hexagon floor and everything on it are only there with **`?hexfloor`** in the address (`js/facilitymap.js` `HEX_FLOOR_ON`). That covers the one-room floor and its furniture, the pools and cascade walls, the Card Shop and its counter, the Experiment Lab's bay with the mech bay, the healing bay, the Fire and Ice Carriers, and the Circuit's tutorial (beats 1 and 2). Everything below the ground floor is the same with or without the switch: the arena, the Cold Storage, the Nest, the subway, and **The Underground**, which is already live for everyone and reached from the arena.

**What `?hexfloor` switches, file by file:**

| File | What it switches |
|---|---|
| `js/facilitymap.js` | Reads the address and sets `HEX_FLOOR_ON`. |
| `js/facilitygrow.js` | `hexFloorApply`: puts the floor in place of today's ground floor. Ten old rooms are removed (`js/hexfloormap.js` `removes`), along with whatever named them: doors, props, stations and pickups. |
| `js/facilityplay.js` | `hexFloorStart`: on every load, turns the blackout off, marks the old tutorial passed and puts you in the Main Hallway. `hexFloorHallSpot` gives the Main Hallway's middle. |
| `js/circuit.js` | The Carriers exist only on this floor (`circuitOn`). |
| `js/circuittutorial.js` | Runs the Circuit's tutorial for a new game on this floor (`circuitTutorialWanted`). |
| `js/cardsui.js` | Buying and selling happen only at the Card Shop's counter, and the CARDS sheet has no SHOP tab (`cardShopHere`). |
| `js/stations.js` | The counter, a station (`card_shop`). |
| `js/tutorial.js` | The old tutorial's Technomancer line names the Experiment Lab instead of the Warehouse. |
| `js/inventory.js` | The mech parts' "build it" line names the Experiment Lab. |
| `js/npc.js` | The healing bay stands where the charging station was. |
| `view3d/gamemap.js` | The 3D view builds the floor's rooms. |

## (b) The checklist, in a proposed order
Sizes are rough: **small** is an hour or two, **medium** is a day, **large** is several days.

**Step 1: decide the shape of the switch**
1. **When to switch.** This sets how much of the list below must come first. *Medium to decide, no build.*
   **Decision:** (A) switch once the Circuit's tutorial runs to its approved end (the Carrier battles, the first pack with Blaze, the begging scene, formations, the sign-up board); (B) switch once the floor does everything today's floor does, with the tutorial as far as it has got (beats 1 and 2, then the Fire Carrier) and free play after; (C) switch soon, gaps and all, and fill them in on the live game.
2. **Which addresses get the floor.** *Small.*
   **Decision:** (A) only the players' address over the web (the 3D view with card battles); (B) also the 2D game (`?engine=2d`), the plain address off the web (the tests, a local file) and the website's background (`?attract`). Under (A) the old floor stays reachable for the 2D game. Either way, the agent proposes a way back, such as `?hexfloor=off`.
3. **What happens to the old opening and story.** See (c) below. **Decision.**

**Step 2: fill the gaps in the floor's play**
4. **Getting a class.** A new game on the hexagon floor gets no class: the class picker belonged to the old tutorial. The story puts the class in The Underground (the holders), and none of that is built yet. So after the switch a new player would have no class at all, and so no class cards and no Gunslinger, Technomancer or Mutator gear. *Size depends on the answer.*
   **Decision:** (A) no class until The Underground's holders are built; (B) a stopgap way to get a class upstairs until then (which way is the owner's call); (C) wait to switch until the holders are built.
5. **Followers 2 and 3.** The approved plan is that each Carrier you beat gives you one of its eggs (`FACILITY-CIRCUIT.md` §0). That is not built. Today more followers come from the roster's RECRUIT, on either floor (the agent's reading, to be checked in play). *Medium to large if the eggs come first.*
   **Decision:** (A) RECRUIT stays until the Carriers give eggs; (B) build the eggs before the switch.
6. **Power, the junction and the electrical domain.** The hexagon floor has the MAIN POWER JUNCTION and the electrical domain's door beside it, and the door stays shut until the junction is repaired. Repairing it takes the power module from the catwalks, which is a step of the old tutorial. The relays are not on the new floor yet (`FACILITY.md`: "Not back: the relays"). The healing bay's power is already an open question (`OPEN-QUESTIONS.md`). *Small to medium.*
   **Decision:** (A) the floor is powered from the start and the door is open; (B) the junction repair stays as a task anyone can do; (C) the relays are placed on the new floor as the approved furnishing draft had them, and the old repair is kept.
7. **Side Quest upstairs.** His spots today are by the Crystal and in the Lounge, named by room ids (`js/sidequest.js`: `crystal_chamber`, `lounge`). The hexagon floor has no such rooms; it is one room. His old sewer quest line went with the old Sewers, and the new story makes him The Underground's game master, who recruits you after your first Beginner tournament (not built). *Small to medium.*
   **Decision:** (A) no Side Quest upstairs until his recruit scene is built; (B) give him spots in the new floor's areas (the Lounge, the Crystal) for what he does today (selling cards, the potion).
8. **Where a loaded game starts.** On this floor, every load puts you in the Main Hallway, even a game saved in the arena or the Nest (`hexFloorStart`). Today's game puts you back where you left. *Small.* The agent proposes to put you back where you saved when that spot is on the map, and in the Main Hallway otherwise.
9. **The charging station.** On the new floor it is the healing bay, with no gun refill and no power cell. Two questions in `OPEN-QUESTIONS.md` are still open: whether the bay needs power, and what happens to the old floor's charger. *Small.*
   **Decision:** both questions, as `OPEN-QUESTIONS.md` asks them.
10. **The shop.** With the switch, buying and selling move from the CARDS sheet's SHOP tab to the Card Shop's counter. That was already decided (`CARD-SHOP.md`); it simply arrives with the floor. *Nothing to build.*
11. **Names and leftovers that point at old rooms.** The place names on screen (`js/facilitynet.js`), the class starting rooms (`js/classes.js`), the player's gear trail (`js/playergear.js`) and the room caps for followers (`js/party.js`) all name rooms the new floor removes. *Small.* What happens to the class leftovers depends on item 4 and on (c).
12. **What can wait** (none needs a decision to switch): the stairs up in area 5 (there is no floor up there yet; its door stays shut); the doorways' exact widths; where the stairwells stand (`FACILITY.md`, Open).

**Step 3: the switch itself**
13. **Turn the floor on** for the addresses chosen in item 2: `HEX_FLOOR_ON` read from `enginePlan` instead of from `?hexfloor` alone, plus the way back. Then stamp a build. *Small.*
14. **Saves.** Whatever the owner picks in (d) below. *Small to medium.*
15. **Tests.** See (e) below. *Large.*
16. **Docs.** `FACILITY.md`, `AGENTS.md` (what an address gets), `VIEW-3D.md`, `TUTORIAL.md`, `CHANGELOG.md`, and `bible.html`'s map. *Small.*
17. **Check on an iPad** before calling it complete. Nothing on this floor has been seen on one. *Small.*

## (c) The old opening and story
The old opening is the blackout in the Crystal Chamber, the monitor lamp, the supply cases, the power junction and the module on the catwalks, recruiting, posting followers, the ant assault, evolving, the class picker and then each class's stages. It was **superseded as the story on 2026-12-05**, but it is still what players get. The old Sewers' purification quest is already gone: The Underground replaced the Sewers for everyone on 2026-12-07, and the ant raids are already off in the new game. **Decision**, one of:
- (A) **Retire it with the switch.** The hexagon floor's opening is the only opening; the old tutorial's code is taken out later, in its own piece of work.
- (B) **Keep it behind a switch**, such as `?oldfloor` or the 2D game (`?engine=2d`), as the game as it was.
- (C) **Keep pieces of it** in the new opening (the owner to name which, such as the junction repair or the class stages) until their replacements are built.

## (d) Saves from the old floor
Both floors use the same save (`conduit_fp_save`). Today, with `?hexfloor`, an old save keeps its followers, cards, decks, class and relays, counts the old tutorial as passed, skips the Circuit's tutorial and puts you in the Main Hallway. A game saved partway through the old tutorial (in the dark, with no class yet) comes back lit, with the tutorial passed and no class. **Decision**, one of:
- (A) **As the code does today:** everything is kept and you land in the Main Hallway.
- (B) **Keep everything, but offer the Circuit's tutorial** (or NEW GAME, which already keeps your cards).
- (C) **Keep followers and cards, but take the class away**, since the new story earns the class in The Underground.
- And for a save made partway through the old tutorial: (A), (B) or (C), or start it on the Circuit's tutorial with its followers kept.

## (e) Tests to move
**How estimated:** grep over `tests/` at build `2026-11-17jo`. There are 153 files. **6 suites run with `?hexfloor`**: `hexfloor`, `circuit`, `circuittutorial`, `healbay`, `cardmarket` and `market`. **About 107 suites start the game on the old floor** (they call `facilityPlayStart()` and `facilityBlackoutSet(false)` without the switch). Of those, about 26 name rooms the new floor removes, about 33 use the old tutorial's steps (`TUT_STEPS`), about 17 the relays, about 10 the electrical domain and about 4 the Observation Deck. Most of the rest test fights, cards and followers, and should run on either floor once the address changes. This is an estimate: grep cannot tell which checks would actually fail.

**Proposed** (the agent's): run the whole suite once with the floor on to get the real list of failures. Then fix the ones that test what players see, and keep the old-floor tests only if (c) keeps the old floor. `tests/engineplan.js` gets the new rule for what each address gets.

## (f) The robots
The switch changes no battle rule, so it adds nothing for the robots to match (`AGENTS.md`). It does put the Carriers in front of every player for the first time, along with the gaps still open on their side (`FACILITY-CIRCUIT.md` §4, stage RI): a robot's forms have no deck, no energy, no tactic cards, no Secondary or Ultimate, and its Mages attack for free. **Decision:** whether any of those gaps must close before the switch, or the Carriers go live as they are. If any item above changes a battle rule (item 4's class cards, for example), the robots' side is built to match in the same work, or the gap is written in §4 RI.

## A conflict found (moot since 2026-12-11: the door and the domain removed)
`FACILITY.md` says the electrical domain's door in the new Server Room is "Not built yet". The code (`js/hexfloormap.js` `portal_lobby_elec`) and `tests/hexfloor.js` ("the electrical domain is reached by its door by the junction") show the door is built and shut until the junction is repaired. The line in `FACILITY.md` is out of date.
