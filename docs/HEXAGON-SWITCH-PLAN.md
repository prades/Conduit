# Switching the players' game to the hexagon floor: the checklist

- **Status:** **Switched 2026-12-12** (the owner: **"Switch now"**; branch `claude/start-game-project-HSh7Z` over build `2026-11-17jz`, not stamped): the hexagon floor is every address's. Implemented and verified by the tests named below ("The switch, as built"); **not seen on an iPad** (item 17) and not played by hand. Step 1 (the electrical domain deleted) and 1a (every creature and the clone system removed) were built 2026-12-11. The order and sizes were the agent's.
- **Asked** (the owner, 2026-12-11): whether the game players reach from the website uses the hexagon map. It does not. Asked when to switch, the owner chose **"Plan it first"**: a short checklist of everything to bring over, in order, to approve before anything is built.
- **Checked on:** branch `claude/start-game-project-HSh7Z`, merged with main at build `2026-11-17jo`. Read from the code (the source of truth) and from `FACILITY.md` ("The hexagon ground floor"), `FACILITY-CIRCUIT.md` (§0, §4), `STORY-AND-IDEAS.md`, `UNDERGROUND-STORY.md` and `OPEN-QUESTIONS.md`.
- Everything below that is a plan, an order, a size or an option is **the agent's**. Where something is missing, it is marked **Decision:** for the owner. No mechanic, number or story is proposed here.

## The owner's decisions of 2026-12-12 (the switch)
The owner logged on to the website and found it still running the old facility layout: "I wanted to update to the new hex floor layout. I noticed that you changed the hex floor design, but not the architecture." Then:
- **Switch now.** This **supersedes** "Build the eggs first" (item 5) and the robots "Before the switch" (section f) below: the Carriers' eggs and the robots' full rules come after, on the live game.
- **Every address gets the floor** (as 2026-12-11), with `?hexfloor=off` as the way back for testing (*the agent's, provisional*; **superseded 2026-12-12**: the old floor is the capsule's, `../capsule/README.md`, and over the web `?hexfloor=off` goes there; off the web it is still read for the tests that remain); `HEX_FLOOR_ON` comes from the rule (`js/config.js` `enginePlan`).
- **The old opening is retired** (as 2026-12-11); its code must not run, and can be taken out later.
- **A new game has no class yet; old saves keep everything** (followers, cards, class).
- **A loaded game starts where it was saved** if that spot is on the map, otherwise in the Main Hallway (item 8, the agent's proposal, approved).
- **The floor is powered from the start; the MAIN POWER JUNCTION is decoration for now** (item 6: A, the door gone with the domain).
- **The healing bay always works, with no power** (item 9; `OPEN-QUESTIONS.md`). *(The bay removed 2026-12-26: `FACILITY.md`.)*
- **No Side Quest upstairs** until his recruit scene is built (item 7: A).
- **Fix the names and leftovers that point at removed rooms** (item 11).
- **The Carriers go live as they are** (section f): their gaps stay written in `FACILITY-CIRCUIT.md` §4 RI; no battle rule changes.

## The switch, as built (2026-12-12; not stamped)
- **The rule:** `enginePlan` gives `hexfloor` (true unless `?hexfloor=off`); `HEX_FLOOR_ON` reads it. Checked: `tests/engineplan.js` (a table of addresses: https, file, http, none; plain, `?engine=2d`, `?attract`, the players' game off the web, `?hexfloor=off`).
- **Each start on the floor** (`js/facilityplay.js` `hexFloorStart`): no blackout, the old tutorial counted as passed (it never runs), no class picker (a "switch" picker of a class change is left alone), every relay online quietly; a loaded game kept where `facilitySaveApply` put it (`_fp.loadedAt`), else the Main Hallway; the test chamber and the Flux test room keep their own starts. The junction's station is dropped (`js/facilitygrow.js` `hexFloorApply`); its prop stays, lit.
- **Side Quest:** `js/sidequest.js` `sqHereNot` stops his tick and placing on the floor.
- **Item 11:** the room tag names the floor's areas (`tools/hexfloor.js` → the room's `areas`; `js/facilitynet.js` `facilityHexAreaAt`; the Warehouse's area named the Card Shop); `js/classes.js` rooms and two lines; `js/playergear.js` the Mutator's coat in the Experiment Lab's bay; `js/party.js` already had no cap for the one floor. Left as they are, because they only serve the old floor behind `?hexfloor=off`: the old room ids in the style, colour and name tables (`js/facilitystyle.js`, `js/facilitystyleall.js`, `js/facilityplay.js` `FP_ROOM_COL`, `js/facilitynet.js` `FP_ROOM_TAG`), `js/facilitygrow.js`'s old-floor layout table, the 3D view's list of the old floor's rooms (`view3d/gamemap.js`), Side Quest's old spots, and the infodex's old Crystal Chamber and relay pages (`js/infodex.js`; *not rewritten: open*).
- **Checked by:** `tests/hexfloor.js` (new group THE SWITCH: the start on the floor, the power, the junction no station, the area names, an old save kept with its class where it was saved, a spot off the map to the Main Hallway, an old save with no class gets no picker and no Circuit tutorial, no Side Quest, the Mutator's coat), `tests/foundation.js` (a new game at the plain address: no follower, the Circuit's tutorial, no class, no picker, no blackout, powered, no Side Quest), `tests/engineplan.js`, `tests/testchamber.js`, and the full run (141 suites: all passing after `tests/globals.js`'s drive check was made to count who engaged at any frame; `CHANGELOG.md`). Pictures at 1024 × 768: a new game and an old save loaded, in the players' game off the web.
- **Not checked:** an iPad (item 17); a game played by hand from the opening to the Fire Carrier and beyond; the Flux test room (`?fluxlab`) on the floor beyond its own suite's boot (its suite runs on the old floor).

## The owner's decisions (2026-12-11)
- **When: "Soon, gaps and all"** (item 1): switch quickly and fill the gaps while it is live; **but two things come before the switch** (below): the Carriers' eggs and the robots playing by the full rules. *(Those two superseded 2026-12-12: "Switch now".)*
- **Every address gets the hexagon floor: "Yes, everything"** (item 2): the players' 3D game, the 2D version (`?engine=2d`), the plain address off the web and the website's background (`?attract`). *The agent's:* a way back for testing, `?hexfloor=off`.
- **The old opening is retired: "Retire it"** (section c): the blackout tutorial, the power relays and the junction repair go with the switch; the Circuit tutorial is the opening.
- **No class yet: "No class yet"** (item 4): a new game has no class until The Underground's holders exist.
- **The electrical domain is deleted, area and creatures: "Delete the electricity domain"; "Area and creatures"** (item 6): The Circuitry under the Server Room, its door, the roly-poly and the diving beetle larva boss all go (kept in git history; `ELECTRIC-BREED.md` and `DOMAINS.md` marked Removed).
- **Followers 2 and 3: "Build the eggs first"** (item 5): the Carriers' approved eggs are built before the switch. ***Superseded 2026-12-12*** ("Switch now": the eggs come after).
- **Old saves: "Keep everything"** (section d): followers, cards and class kept; the game lands in the Main Hallway.
- **Side Quest: "Not upstairs yet"** (item 7): no Side Quest upstairs until his recruit scene is built.
- **The robots: "Before the switch"** (section f): the Circuit's robots play by the full rules (deck, energy, tactic cards, Secondary, Ultimate; Mages paying) before the switch. ***Superseded 2026-12-12*** ("Switch now": the Carriers go live as they are, the full rules after).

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
2. **The Carriers' eggs** (followers 2 and 3; their open details asked first, `FACILITY-CIRCUIT.md` §0). *After the switch, on the live game (2026-12-12).*
3. **The robots by the full rules** (`FACILITY-CIRCUIT.md` §4, stage RI). *After the switch, on the live game (2026-12-12).*
4. ~~**The switch:** the floor on for every address, the old opening retired, no class for a new game, Side Quest off upstairs, old saves kept, the leftover references (item 11), where a load starts (item 8), the tests moved (section e), an iPad check.~~ **Done 2026-12-12, before 2 and 3** (the owner: "Switch now"; "The switch, as built", above), all but the iPad check.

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
| `js/npc.js` | The healing bay stands where the charging station was (moved to the Experiment Lab's bay 2026-12-12: `FACILITY.md`). |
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

**Done 2026-12-12** (the switch). The whole run once with the floor on and nothing else changed: **59 of 141 suites failed** (12.4 minutes). Then:
- **The tests' own game** (`tests/domstub.js`): a suite that names no address gets `?tutorial=skip`, the floor with the old three followers and the Circuit's tutorial passed; a real page the same through `testPage`. A suite that means a new game at the plain address says `''` (`tests/foundation.js`'s new check, `tests/circuittutorial.js`).
- **Fixed to run on the new floor:** `globals` (its drive counts who engaged at any frame), `foundation`, `testchamber`, `serum`, `attract` (the background's floor is one room: three rooms to search, not eight), `underground`, `carousel`, `engineplan` and `hexfloor` (new checks), the fixtures of `statuslooks`, `cardmarket` and `circuit` (the Crystal's room, `partyCrystalRoom()`, in place of `crystal_chamber`), `elecgone` (the junction a prop), and the real pages of 17 suites.
- **Run with `?hexfloor=off`, a dated note in each** (they test the old floor's rooms, coordinates, relays or the old tutorial, which the way back still has): `facility`, `facilityplay`, `cover`, `fluxlab`, `fluxmove`, `floorpaint`, `sewers`, `sewerlook`, `sewerquest`, `sidequest`, `classstage`, `classswitch`, `rooms`, `party`, `squadui`, `holdcome`, `squadfly`, `followerspots`, `dialogue`, `evolution`, `technomancer`, `view3d`; and the battles' rule checks of `cardbattle`, `ownblock` and `techsecond` (their set-ups were laid out in the old Crystal Chamber; battles on the new floor are checked by `circuit`, `healbay` and `engineplan`). The real pages of `cards`, `equipnow`, `packs`, `cardmarket`, `deckfit` and `cardart` read the CARDS sheet's SHOP tab, which only the old floor has (the counter's shop: `tests/market.js`). The "without `?hexfloor`" groups of `circuit`, `circuittutorial`, `healbay`, `hexfloor`, `market`, `elecgone` and two old-tutorial checks of `nobugs` boot `?hexfloor=off`.
- **Deleted:** none.
- **Later, 2026-12-12 (the capsule; the owner: "Save the game as a capsule for now", "Both", "Separate copy"):** the old floor frozen in `capsule/`; the suites that tested only it, or only the 2D game's look or real-time fights, retired (`CHANGELOG.md`, the unstamped entry of 2026-12-12, lists them); the rest above still run with `?hexfloor=off`, their set-ups laid out on the old floor (`OPEN-QUESTIONS.md`).
- **Found, not caused by the switch:** `tests/levels.js` prints 11 FAIL lines (and exits passing, so the run counts it as passing) at build `2026-11-17jz` before any of this (`creatureLevel` and the ant classes, gone with the creatures on 2026-12-11); left for its own fix.

## (f) The robots
The switch changes no battle rule, so it adds nothing for the robots to match (`AGENTS.md`). It does put the Carriers in front of every player for the first time, along with the gaps still open on their side (`FACILITY-CIRCUIT.md` §4, stage RI): a robot's forms have no deck, no energy, no tactic cards, no Secondary or Ultimate, and its Mages attack for free. **Decision:** whether any of those gaps must close before the switch, or the Carriers go live as they are. If any item above changes a battle rule (item 4's class cards, for example), the robots' side is built to match in the same work, or the gap is written in §4 RI.

## A conflict found (moot since 2026-12-11: the door and the domain removed)
`FACILITY.md` says the electrical domain's door in the new Server Room is "Not built yet". The code (`js/hexfloormap.js` `portal_lobby_elec`) and `tests/hexfloor.js` ("the electrical domain is reached by its door by the junction") show the door is built and shut until the junction is repaired. The line in `FACILITY.md` is out of date.
