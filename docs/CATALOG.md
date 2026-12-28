# The catalog (`catalog.html`) and its stage (`?testchamber&showcase`)

> **2026-12-28, later: METAL's three too** (DEADWEIGHT, SILVERHOOD, ACCELERATOR BUG): players can have them since SIR SALVAGE went live (build `2026-11-17zs`), so the page lists them by its own rule: 36 entries, the 33 evolved forms and the 3 unevolved followers.
>
> **2026-12-28: the nine WATER, GROUND and ROCK followers are on it** (the agent's offer, "The website's catalog is missing nine followers"; the owner: "get to work on all 5"; branch `claude/friendly-thompson-w581x0`): 33 entries, the 30 evolved forms a player can have and the 3 unevolved. The rule (`js/showcase.js` `_scElements`): an element every player has, or one a player can win (`hadFound`, `js/config.js`). **METAL is not on it** (the test chamber's only) until a player can find it. **Each form's always-on ability is on the page too** (`js/passives.js`; it had none of them since they came, 2026-12-23). An unevolved follower is still shown in the first seven elements: the stage's maker makes the other three only evolved. The big ones' pictures have a camera of their own (`tools/catalogshots.js` `of`; the agent's).

> **2026-12-11: the creatures and the bosses are removed from the catalog** (the owner, 2026-12-11: "Bugs and clones are gone in this new game. No predators"; branch `claude/start-game-project-HSh7Z` over build `2026-11-17jt`; not stamped): the page lists the 21 evolved forms and the 3 unevolved followers; their pictures (`img/catalog/creature-*`, `boss-*`) are deleted. The stage's practice dummy, which stood in for an enemy as a worker ant, is a plain follower of the robots' side (as a robot's form is made, `js/circuit.js`).

- **Status:** **Implemented** in build `2026-11-17fg` on `claude/friendly-thompson-w581x0`. **Verified** by `tests/catalog.js`, which checks the page and the game's code and drives the stage and the page in a real browser, and by screenshots at iPad size (1180 × 820). **Not seen on a real iPad.**
- **Owner:** User (creative direction); agent (implementation)
- **Last updated:** 2026-11-30
- **Branch/build context:** `claude/friendly-thompson-w581x0`, from main at `2026-11-17ex`
- **Related docs:** `WEBSITE.md` (the home page it hangs off), `TEST-CHAMBER.md` (the room its stage uses), `CARD-BATTLES.md` (how an attack is played), `VIEW-3D.md` (the 3D view that draws it), `../balance.html` (the same base stats)
- **On paper:** a printable sheet of every follower, to show friends (the owner, 2026-12-27), is a design file apart from the catalog: `../design/followers-sheet/README.md`. It has the 33 forms, METAL's three marked "Coming soon" (made before players could have them); the catalog lists the other 30.

## 1. Intent

The owner, 2026-11-30: **"I would like to have a page off my homepage that would be a catalog of all the creatures in the game, all the followers, and it would have all of their attacks and their stats, their types, their class, and obviously a picture. And you should be able to move or rotate the creature around and tap it to for it to use the attack that is selected."**

Asked three questions, the owner chose:
- **What goes in:** "What you can meet": every follower (the evolved forms and the unevolved ones), every creature a place in the game makes, and the three bosses.
- **Moving it:** "Turn and zoom": a finger dragged sideways turns the camera all the way round, and a pinch zooms.
- **What it hits:** **"Have like in an attack dummy, like a dummy on a stick"**.

## 2. Approved design (the owner's answers) and what is built

### The page
- `catalog.html`, linked from the home page as **02 CATALOG** in its index, with a row of its own below. The Game Bible, ROM Lab and GitHub moved to 03, 04 and 05. A link at its top goes back home.
- **31 entries** (35 till 2026-12-11, when the roly-poly's three and VOLTWYRM were removed), all taken from the game's own list (`js/showcase.js` `showcaseSubjects`):
  - **the 33 evolved forms** (21 till 2026-12-28): each element's form of each class;
  - **the 3 unevolved followers:** Brawler, Mage and Technician, each with a choice of its 7 elements;
  - **5 creatures** (8 till 2026-12-11): every class of every species a spawn table makes (`js/population.js` `SPAWN_TABLES`). That is the ant nymph, worker, scout, striker and tank (and the roly-poly scout, striker and tank till they were removed 2026-12-11 with the electrical domain: 31 entries since, 35 before). A creature met in more than one element can be shown in each (for example the plain and toxic ants);
  - **the 2 bosses:** THE TOXIC ANT QUEEN and THE ANT QUEEN (VOLTWYRM removed 2026-12-11 with the electrical domain).
- **For each entry:**
  - its **picture**;
  - its **stats**: health, attack, defense, special attack, accuracy, will and speed for a follower; health, bite, defense and speed for a creature;
  - its **types**: class, element, family, the damage type of each attack, its status on a hit, and what it is weak to, resists or is immune to;
  - **every attack**, in the game's own words: its battle card's line, plus its INFO card's rows (reach, cooldown, damage, effect).
- **Filters:** ALL, FOLLOWERS, UNEVOLVED, CREATURES, BOSSES.
- **The address names the entry** (`catalog.html#form:maw`), so a link opens that one.

### The stage
- **The game itself** fills the top of the page, in a frame (`play.html?testchamber&showcase&engine=3d&battles=cards`): the chosen one and the practice dummy in the game's 3D view.
- **Drag sideways** to turn the camera all the way round; **pinch** (or the mouse wheel) to zoom. **RESET VIEW** puts the camera back.
- **Choosing an attack:** tap one in the page's list. **Tapping the creature** on the stage then uses it on the dummy.
- **What plays is the game's own fight:** a card battle of the two, played as the game plays a card. So its damage, statuses, areas and 3D look are the game's, with three differences:
  - a Mage's charge is skipped;
  - cooldowns are cleared;
  - the Ultimate's meter is full.

  The dummy stands as far off as that attack reaches it from (3, 2 or 1 hexes). A Brawler's punch therefore lands next to it and a Mage's shot crosses the floor.
- **A creature's attacks** are its own turn in the battle:
  - its **BITE**;
  - its **special** (an ant scout's CALL FOR BACKUP, a striker's LEAP STRIKE, a tank's GROUND SLAM);
  - ~~a roly-poly's **CURL**~~ (removed 2026-12-11 with the electrical domain).
- **The practice dummy:**
  - a weighted steel foot ringed in teal, a steel post, a padded canvas body with straps, padded arms and a sack head, with a target on its chest (`view3d/dummy.js`);
  - it faces its attacker and rocks back on its foot when hit;
  - it never falls (topped up) and never takes a turn;
  - it takes **every damage type plainly**: no weakness and no resistance, so the numbers are the attack's own;
  - underneath, it is a worker ant of the subject's level (for a follower's attacks) or a plain follower (for a creature's).
- **USE ATTACK** (a button under the stage) does the same as a tap. This is the agent's addition: a way in for a keyboard or a mouse, provisional.

### The levels and numbers shown
- **An evolved form:** level 10, the cap (20 until build `2026-11-17gj`), with the balance page's base stats (the same for every form, so they compare) and three energy cards of its own element (every attack open). Its speed comes from that base too, not from a personality the game draws at random.
- **An unevolved follower:** the tutorial's follower level (7). Holding a card, it evolves at level 8.
- **A creature:** the highest level it is met at (for example an ant worker is met at levels 2 to 5, so it is shown at 5).
- **A boss:** its encounter's level, size and health.

## 3. Must-have requirements
- [x] A page off the home page listing every follower and every creature you can meet, each with a picture, stats, types, class and attacks.
- [x] A 3D stage where a finger turns the camera round the creature and a pinch zooms.
- [x] A tap on the creature uses the attack chosen on the page, on a practice dummy on a stick.
- [x] Every number on the page is read from the game's code, so it cannot drift (`tests/catalog.js` fails when the page is stale).
- [x] Nothing of the game changes without the stage's address. The stage keeps nothing: no save is read or written.

## 4. Non-goals
- No new rule, stat or attack: everything on the stage is the game's own, played as it plays.
- Not a page players reach from inside the game.
- No phone layout (phones are not a target). The page still stacks into one column on a narrow screen.

## 5. Optional / future ideas (not approved)
- The bosses' own moves played on the stage (§6, below).
- A level chooser, or numbers at more than one level.
- The equip cards, and how they change an attack.
- The creatures with no 3D body yet (the nymph and the bosses; the roly-poly till it was removed 2026-12-11) are drawn flat, as everywhere in the game. A 3D body for each would turn with the camera.

## 6. Limits (as built)
- **The bosses' encounter moves are listed, not played.** THE ANT QUEEN's crush, stomp and brood, and THE TOXIC ANT QUEEN's bomb, spit and nymphs run in their own real-time fights (`js/bosses.js`), which are not card battles. Their wind-ups are drawn in the 2D overlay, which the battle camera wipes. A boss stands on the stage; THE TOXIC ANT QUEEN's own bite and MANDIBLE FRENZY play, as any creature's.
- **An ability is not a battle card** (an always-on one; a Technician's THERMITE DRILL, a REEF): it is listed and not played.
- **Flat bodies:** the ant nymph and the bosses are the game's 2D drawings in the 3D picture. Turning the camera does not turn them.
- **The pictures** are taken from the stage by `node tools/catalogshots.js`, which takes minutes and needs a browser. It is not part of the stamp. After a form's look changes, run it again.
- **A lasting attack** (a storm, a field) stays on the stage for its turns. Each tap plays a round, so it wears off over a few taps.
- **Found 2026-12-11, not fixed: the dummy can turn upside down, under the floor.** After several forms in a row on one stage (seen after the Hammer Slug, the Thermite Burrower, the Blight Spider and the Manta Ray, then the Igloo Skater or the Stonepetal), the dummy's 3D body is mirrored top to bottom about its foot, so only a grey ring shows where it stands; the next form shows it upright again. It happens with the Technicians' new looks (`EFFECTS.md` §3c) removed too, so they are not the cause; no single earlier form causes it alone. The cause is not found (its body's own code turns it only about its upright axis, `view3d/gameview.js` `dummyIn`). Picking a form afresh puts it back.

## 7. Edge cases
- A tap beside the creature plays nothing, and the page says to tap the creature itself. A tap while an attack is still playing waits.
- An attack that swallows the dummy (ABSOLUTE ZERO) keeps the stage busy until the dummy is let go.
- Choosing another entry ends the battle and makes the stage again. If a battle ends any other way, it is begun again.
- Backup that an ant scout calls is cleared when its turn is over.
- A fault in the dummy's model never stops the 3D view: the dummy is then simply not drawn.

## 8. Acceptance criteria
- [x] The page lists all 35, each with its picture (`tests/catalog.js`).
- [x] A form's attacks are exactly its battle cards (basic, every move of its form, its Ultimate). A creature's are its bite and special. A boss's moves are listed, not played.
- [x] On the stage, every kind plays its attacks on the dummy, which never falls. A tap plays; a drag turns and plays nothing; it zooms.
- [x] Without `?showcase` the test chamber and the game are as they were.

## 9. Implementation notes
- **`js/showcase.js`:** the mode (`showcaseOn`, needing `?testchamber` too), the entries (`showcaseSubjects`), the stage (`showcasePick`, `showcasePlays`, `showcasePlay`, `showcaseSelect`), the camera (`showcaseCam`, `showcaseTurn`, `showcaseZoom`, `showcasePortrait`), the input (its own pointer, wheel and key listeners in the capture phase), and the page's messages (`postMessage`, same origin only).
- **Hooks, each guarded:**
  - `js/cardbattle.js`: the dummy takes no turn (`_cbNextFoe`); the stage's camera (`cardBattleCam`); no reticle or bar on the stage's two.
  - `js/helpers.js` `applyDamage`: the dummy never falls.
  - `js/damage.js` `dmgRow`: the dummy takes every type plainly.
  - `js/abilities.js` `_abShouldFire`: a special only when chosen.
  - `js/facilitytutorial.js`: the stage's tick in place of the facility's.
  - `js/facilityplay.js`: the start.
  - `js/game.js`: no player drawn, no panel or button.
  - `js/draw.js`: no bar or plate on the stage's two.
  - `js/view3d.js`: no camera buttons.
  - `js/facilitynet.js`: no network panel.
  - `js/input.js`: no ring tip.
  - `game.html`: the page CSS, the script tag and the boot check.
- **The 3D view:** `view3d/dummy.js` (the model), `view3d/gameview.js` `dummy` (drawing it, its wobble, no cube on the stage), `view3d/gamemap.js` (`hidePlayer`, `dummy`, `dummyHidden`).
- **Tools:**
  - `tools/catalog.js` makes `catalog.html`, and the stamp runs it. `--check` is used by the tests.
  - `tools/catalogshots.js` takes `img/catalog/*.jpg`.
- **The page:** in the home page's look (CONSOLE: Chakra Petch, IBM Plex Sans and Mono, navy, the one teal), plain HTML, CSS and script, nothing fetched but the fonts and the stage.

## 10. Verification record

| Check | Result | Evidence / notes |
|---|---|---|
| `node tests/run.js catalog` | Pass (15 checks) | twice in a row |
| The stage at 800 × 560 in Chromium, each kind | Seen | the Frost Maw's three, an ant striker's two, an unevolved Mage, THE ANT QUEEN standing (a roly-poly's bite and curl and VOLTWYRM standing till they were removed 2026-12-11 with the electrical domain) |
| The page at 1180 × 820 | Seen | a touch tap on the Thunderhead plays STATIC VORTEX; a drag turns the camera |
| A real iPad | Not checked | |

## 11. Open questions
1. **The page's look** follows the home page's (approved for the home page). It is the agent's layout: the list on the left, the stage on top, the facts below. The owner's to judge.
2. **The dummy's look and wobble** are the agent's.
3. **The levels shown** (form 20, unevolved 7, a creature at the top of where it is met, a boss at its encounter's) are the agent's choice.
4. **The bosses' moves on the stage:** wanted? It needs their real-time fight drawn on the stage (§6).
5. **USE ATTACK**, the agent's addition beside the tap: keep it?

## 12. History
- 2026-11-30: asked and built (build `2026-11-17fg`).
