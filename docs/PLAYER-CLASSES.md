# Player classes, class ultimates, perks and follower moves — the path

Asked: *"Make a clear path to add player classes and class specific ultimates and perks like a character progression system, and make way for follower evolution attack move selection, and add niche attacks that only specific playable character classes have access to."*

**Status: stage 0 built (js/moves.js, tests/moves.js); the facility tutorial (docs/TUTORIAL.md) built the first rows of the registry in js/classes.js (GUNSLINGER, TECHNOMANCER, MUTATOR) with `classStat`, `CLASS_RULES`, perks earned at stations and a signature piece of gear each, and js/weapons.js the player's weapons; stages 1 to 6 of this plan are otherwise still the plan.** Stage 0 changed no behaviour; every later stage is one commit with its own test suite. Decisions are in §8.

> **THE GAMBLER** (build `2026-11-17ia`; the owner, 2026-12-06: "I think the Gunslinger is a little bit too dark for the new direction of the game. Let's change him to the gambler. And his new look is he's wearing sunglasses and he's smoking a cigar", "he's wearing a Hawaiian shirt"; of the draft, "Lose the gun" and the printed collar flaps over the screen "get rid of that"; "Just name and look"): the class called GUNSLINGER below is now shown as **GAMBLER** everywhere the game names it. **Only its name and look changed:** the class id is still `gunslinger` (saves, code, tests), and its gear, stations, perks, machine gun and shots are as they were. Its look (design/evolutions/forms30.js No. 840, `_gambler`; img/hd/player_gun*.png; the 3D view's body): the cube in a teal Hawaiian shirt, gold aviator sunglasses with mirrored lenses, a lit cigar with smoke, **no gun drawn**. As before, the look shows while the machine gun is in hand (js/playergear.js); before the locker the plain cube.
>
> **THE GAMBLER'S CLASS CARDS** (build `2026-11-17ig`; the owner, 2026-12-06: "Let's redesign the Gamblers class cards", then "Build it"): the cube's six class options are INSURANCE, HOT STREAK, ALL IN, WHEEL OF FORTUNE, HOUSE EDGE and JACKPOT, in place of the Gunslinger's SHOOT, QUICK DRAW, COVERING FIRE, PIN DOWN, BOUNTY and SHOWDOWN. What each does and how they were chosen: `INSTINCT-BATTLES.md` §5d-G and §9.25. Its line on the class screen is **"Luck, nerve and a stacked deck."** (build `2026-11-17ii`; the owner, 2026-12-06: "Looks good"), in place of the Gunslinger's "Weapons, ammunition and tactical gear."; its three-line blurb (`js/classes.js`) is still the Gunslinger's.

> **THE CLASS CARDS' NEW LOOK, AND WHAT A CLASS CARD IS** (the owner, 2026-12-20; **the look approved and implemented in build `2026-11-17ly`**; what a class card is and the two at first: decided, not built):
> - **The ask:** "we need to work on the class cards [...] a real polish that would make each class card recognizable and apart from the regular series cards, like the tactic cards [...] these new cards [...] should incorporate the class icon prominently in the background, as well as a new player class background texture."
> - **What a class card is** (the owner's design note): **the class cards and the trick cards are one and the same.** **Trick cards can be used by any class**; **the class cards are separate from the tactic cards and the deck cards.** In the code today the class cards are the cube's options (`js/cubeoptions.js` `CUBE_OPTIONS`; `INSTINCT-BATTLES.md` §5d, §9.10); the trick cards are FLUSH and the junction idea (`FACILITY-CIRCUIT.md`, TRICK CARDS). *Not to confuse:* the older docs' "class cards" (HEAVY BLOW, GUARD BREAK... `TACTIC-VETTING.md`) are the follower classes' tactic cards, written here as **follower-class tactic cards**.
> - **Given with the class, not all of it:** a class's cards come to the player as soon as they pick or get the class, but not a full set (4): **2 cards at first** (the owner, a question box: "2 cards"). *Open:* which two, and how the other two are got. **Not built:** today a class's four lowest-level options are all there from the start.
> - **Six each, four brought, for now:** asked whether a class has six cards or exactly four, the owner: **"Let's keep them for now for testing, but it's not the way it will be rolled out."** *Open:* the set each class will have when it is rolled out.
> - **The look** (question boxes): **the class icon big in the background**, the icons drafted **from game-icons.net** (the owner: "use those icons that we've been using for the cards. There was like a online set that was free": CC BY 3.0, the same set and credit as `js/cardicons.js`); **one shared player-class texture, coloured by class** (Gambler `#ffb347`, Technomancer `#31e8ff`, Mutator `#c06bff`). The game had no class icon before.
> - **Draft 1** (`../design/cards/class/class-cards-draft1.jpg`, made by `make-draft1.js`; the agent's, to approve): three icon ideas a class, one on each card (Gambler: dice, joker, poker hand; Technomancer: tesla coil, circuitry, chip; Mutator: DNA, test tubes, virus); the texture the cube's CRT screen (a glowing dot mesh and scan lines) tinted in the class's colour; a frame with cut corners and a metal bevel; CLASS CARD and the class's name and icon in the band; the card's own symbol in a round medallion (a tactic card's is a hexagon); its cost in the cube's power dots, its Instinct level at the right; THE CUBE PLAYS IT at its foot.
> - **Chosen** (the owner, question boxes on draft 1): **the Gambler "C · Poker hand", the Technomancer "B · Circuitry", the Mutator "A · DNA"**; the look **"Approved"**.
> - **Built** (build `2026-11-17ly`; **Implemented and verified**: `tests/cardbattle.js` THE CLASS CARDS' FACE; in a real browser, each class's cards in a battle's fan): the three icons in `js/cardicons.js` (`CLASS_ICON_SOURCE`, `"class:<class>"`); the face in `js/cardfan.js` `_cfClassFace` with `game.html`'s `.cl-*` styles. Each class card in the fan (tap YOU's plate in a battle) wears it: draft 1's frame, texture, big icon, band, power dots, Instinct level and medallion; a line under its name saying where it is dropped (DROP ON ONE OF YOURS, ONE OF YOURS, THEN ANOTHER, DROP ON AN ENEMY, DROP IT ON THE FIGHT: the agent's words); what it asks now (NEEDS 2 POWER, PICK SECOND...) on the tab over its top as any card's. The game shows class cards nowhere else yet (no shop or collection has them). **Not tested on an iPad.**

> **THE FIRST TRICK CARD: DEAD MAN'S SWITCH** (the owner, 2026-12-20; **implemented in build `2026-11-17ma`**):
> - **The ask:** "one trick card that exists already is Dead Man's Switch. Go ahead and create the trick card with the same specs and treat it like its own class, even though each class can use it."
> - **The owner's answers** (question boxes): **"Becomes trick only"** (the deck card goes: no longer in packs, the shop or decks; a save's copies paid back); **"No attack, as before"** (the follower it is dropped on makes no attack that turn); **"Takes a class card's place"** (one of the four brought); **"Skull and crossbones"** (the trick class's big icon, in a purple-pink).
> - **Built** (`js/cubeoptions.js` `CUBE_OPTIONS.dead_mans_switch`, `CUBE_TRICK`, `cubeClsColour`, `cubeClsName`; the face `js/cardfan.js` `_cfClassFace`; the skull `js/cardicons.js` `"class:trick"`, game-icons.net "skull-crossed-bones", CC BY 3.0): a cube's option of the class **trick**, which is not a class a player picks; **every class's** (`cubeOptionIds` gives a class's own, then the trick cards). Dropped on one of your followers: that follower's turn is spent (no attack), and till its next turn the enemy that knocks it out falls too (the old card's `_cbDmsArmed` and `cardBattleFelled`, unchanged). **Ready at Instinct 4** (3 levels over the start, as the card was) and **pays 3 Instinct levels**. Refused, nothing paid, on a follower whose turn is spent or with a MODIFY card waiting on its attack. Its face: **TRICK CARD · ANY CLASS** in the band, the skull big behind it, the old card's symbol in the medallion, its own words, **THE CUBE PLAYS IT · 3 INSTINCT** at its foot, no power dots. On the CARDS screen's class tab it is listed as **☠ TRICK · DEAD MAN'S SWITCH**. Pictures: `../design/cards/class/trick-dead-mans-switch.jpg`, `trick-in-the-fan.jpg`.
> - **The deck card is gone** (`js/cardbattle.js` `CARD_CHANCE`); its owned copies are paid back in shards at its old rarity, Unrefined, once, as the cut cards are (`js/decks.js` `TACTIC_CUT`).
> - **The agent's, provisional:** it costs **no power**; it is **the cube's one card that round**, as a class card is; with none chosen, the four brought are **the trick card, then the class's three lowest levels** (`cubeLoadout`); the trick colour `#ff5fd2`.
> - **Open** (`OPEN-QUESTIONS.md`, "The class cards"): how trick cards are got (today every class has it from the start); whether trick cards come before a class is picked (today: none without a class).

## 1. What the game has today (and what is in the way)

| Thing | Where | State |
|---|---|---|
| The player's ultimate | `playerUltimate` / `PLAYER_ULT_MAX`, `chargePlayerUltimate`, `fireArmySurge` (js/helpers.js), the bar under the health (js/game.js) | **one** ultimate, hard-wired: ARMY SURGE. Charged by the siphon (followers near you). |
| The player's weapon | *(Since build `2026-11-17at` `WEAPONS` has one row, the Gunslinger's machine gun, and every other class has no weapon: `TUTORIAL.md`, its last section. As written:)* `WEAPONS` (js/weapons.js): the service gun, the Gunslinger's machine gun, the laser rifle, each with a level 1 to 3 bought with scrap at the Armory's terminal; `firePlayerShot` (js/input.js) | one weapon in hand; rounds from ammo packs, the hallway's charging station and scrap; the rifle's fuel cells from the computer lab. |
| The classes | `CLASSES`, `CLASS_RULES`, `CLASS_PERKS`, `classStat(name, base)` (js/classes.js); the stations that earn a perk (js/stations.js) | three classes as data, chosen when the tutorial is done; a rank (1, plus one per perk); no XP and no level for the player. |
| Follower evolution moves | `MOVES` (js/moves.js), `EVOLUTIONS[id].moves`, `f.move` | one default move per form; a form that lists a second (FIRE BOMBS was one, taken out on 2026-11-07; the Static Orb's PINBALL) shows the choice on the INFO tab of its card (js/unitinfo.js). |
| Follower roles | `brawler` / `sniper` (MAGE) / `camper` (TECHNICIAN) | a role fixes how it fights; it comes with the egg or the recruit, and an evolved form keeps its own. |
| Follower's own ultimate | `FORM_ULTIMATES` (js/elements.js), double-tap | each evolved form's own, working within `ULT_REACH` (12) tiles of the follower; an unevolved follower has none, a form without one is flagged NOT DESIGNED YET (build `2026-11-09b`: the element Ultimates, `FOLLOWER_ULTIMATES` and `ELEMENT_ULTIMATES`, were removed). |
| Info pages | `MOVE_INFO` keyed by move name, and `SHOT_INFO` for a Mage form's named everyday shot (FIREBALL, CHAIN LIGHTNING: a MAIN ATTACK section; js/unitinfo.js); the INFO panel (js/infodex.js) | text read off the constants. |

What blocks classes: the ultimate, the surge numbers and the siphon rate are constants and functions the rest of the game reads directly. So the path is **make those data-driven** (stages 1 and 2), then adding a class, a perk or a move is a table entry, as `classStat` already makes a stat perk one.

## 2. The shape

Three registries, one save record, one hook function.

```
CLASSES   (js/classes.js)   id → { name, colour, tagline, rooms, startKit, skills, ultimate?, passive?, perkTree?, startMoves? }   (the first three rows exist)
PERKS     (CLASS_PERKS)     id → { cls, name, desc, stat:{ name: { mul | add } } | hook:"name" }                                  (stat perks exist)
MOVES     (js/moves.js)     id → { name, windup (s), fn(f), classes:[ids]? }                                                                   (exists)
PLAYER    (the facility's save, js/facilitysave.js)  { cls, perks, xp?, level?, points?, moves:{formId: moveId} }               (cls and perks are saved)
```

- **`classStat(name, base)`** is the one function the game asks for a number: `classStat("playerSpeed", FP_PLAYER_SPEED)` returns the base multiplied and added to by every owned perk. The mech's speed, the lamp's reach and its overcharge, the mutagen's levels and the shot's damage and rate already go through it; the siphon, the surge and move cooldowns would. Perks that are plain numbers are *only* a `stat` entry, so most perks need no code at all.
- **`classHook(name, ...args)`** is for the rare perk that does something (on a kill, on a relay restored, on an assault beaten): the game calls named hook points; a perk lists the hook it implements.
- The class is **data**, so the UI (the class picker, the pack's "requires" chips, the INFO panel's class rows) is generated from the table, as it already is.

### 2.1 A class

```js
{ id: "gunslinger", name: "GUNSLINGER", colour: "#ffb347", tagline: "Weapons, ammunition and tactical gear.",
  rooms: ["armory", "security_room"], startKit: [["flare", 1]], skills: ["tactical"],                     // built
  ultimate: { id: "bullet_storm", name: "BULLET STORM", cost: 100, fn: bulletStorm, info: () => [...] },  // planned
  passive:  { stat: { shotCooldown: 0.9 } },
  perkTree: [ /* 3 branches x 4 tiers, §4 */ ] }
```

The ultimate is the **same bar** (`playerUltimate`); a class only chooses what tapping it does. COMMANDER's ultimate is today's ARMY SURGE, moved, not changed, so existing saves and tests keep working.

### 2.2 The roster (picked: Flux Weaver, Necromancer, Stormcaller, Pyromancer, Rogue, Gunmaster; Broodmaster dropped)

COMMANDER stays as the default (today's player, so nothing breaks), beside the tutorial's three. Four **elemental** classes, one for each of four of the six elements (ice and core are open for later: a Cryomancer, a Warden), and two that are **not** elemental.

| Class | Element | Fantasy | Ultimate (the same bar) | Perk branches |
|---|---|---|---|---|
| **COMMANDER** | any | the army: today's player | ARMY SURGE (existing, moved) | SQUAD / SURGE / BONDS |
| **STORMCALLER** | electric | chain lightning, haste, stun | **STATIC STORM**: for 8 s every enemy in view is struck by chaining arcs, allies move 1.4x | ARC (chain count, damage) / TEMPO (haste, siphon rate) / STUN |
| **PYROMANCER** | fire | burning, big damage with a cost | **WILDFIRE**: a spreading fire across the room for 10 s (burning ground, js/firebombs.js); burns your front units a little too | EMBER (burn damage, spread) / FURNACE (self-burn for power) / ASH (burned foes drop crystals) |
| **FLUX WEAVER** | flux | gravity, position | **EVENT HORIZON**: a black hole drags everything in view to a point, holds it, pushes it out | PULL (range, hold time) / PHASE (swap, blink) / RIFT (fields of slow) |
| **NECROMANCER** | toxic (decay) | what dies feeds you | **SECOND WIND**: every follower and clone that fell in the last few minutes rises at half health for 20 s | HARVEST (kills pay crystals and ultimate) / RAISE (revive, ghost allies) / BLIGHT (damage over time) |
| **ROGUE** | none | stealth, ambush | **VANISH**: the whole squad drops off every enemy's radar for 8 s; the first hit out of it is a triple-damage ambush | SHADOW (detection range) / AMBUSH (first-strike bonus) / SILENT (no proximity alarm at the eggs and the stations) |
| **GUNMASTER** | none | the player's own gun | **BULLET STORM**: for 8 s the gun fires on its own at everything in range, no ammo cost, every hit marks | BARREL (damage, rate) / MAGAZINE (ammo, reload from kills) / MODS (more gear slots) |

The player is hard to kill (three hits, then back at the Crystal), and the creatures go for the Crystal and the followers, so **stealth is about the squad, not about the player's own life**: see §3.2.


## 3. Follower move selection

A form had one hard-wired move, chosen by its name in an `if/else` chain. The change, most of it built in stage 0:

- **`MOVES` registry** holds every move as `{ id, name, fn }`. The existing ones (PETAL BLAZE, QUILL BURST, ARC VOLLEY, SINGULARITY SHOT, STATIC RUSH, HEXFIRE, CORRODE SHOT, GRAVITY SLAM, ERUPTION, CHOMP; since then QUILL BURST and HEXFIRE rebuilt, STATIC RUSH renamed SONIC ROLL, PINBALL and STATIC VORTEX added: `FOLLOWER-COMBAT-REDESIGN.md`) moved out of the chain **unchanged**, and FIRE BOMBS (`bomb_lob`, docs/FIRE-BOMBS.md) was added as a row. *Built.* (AEGIS BURST and AEGIS BLOOM, the core forms' moves, were taken out with the followers' shield; the core forms have no move for now.)
- **Each evolution lists the moves it may use**: `EVOLUTIONS[id].moves = ["petal_blaze", ...]`, the first being its old move (the default, so nothing changes until the player picks). *Built; the fire forms list two.*
- **A follower has `f.alt`** (saved with it; build `2026-11-07ff`): null is its NORMAL ATTACK, a move id the alternate chosen for it. A chosen alternate is a locked mode: its only attack, a rooted wind-up, then the next wind-up once the effect has ended (`altTick`, js/evolution.js; `COMBAT.md` §7.4). *Built.* *(Superseded: `f.move`, a move fired by itself on its own cooldown beside the normal attack; the field is still saved but no longer read.)*
- **The UI:** NORMAL ATTACK and each alternate are buttons under ATTACK on the INDEX tab of its card (js/unitinfo.js), an ATTACK row on a squad member's HUD pop-out (js/squadfly.js) and the ATTACK setter in the roster's side panel (js/commandcenter.js), all from `2026-11-07ff`. *Built.* A "set move" for a selected group in the Command Center, like it has for roles: *built in `2026-11-07i`* (SIGNATURE MOVE, under PLAY STYLE in the roster's side panel, shown when one of the picked can choose; each option says how many can use it; one whose form cannot keeps its own and a note under the setter says why).
- **BOTH** (build `2026-11-11s`): `f.altBoth` with `f.alt` (saved with it): its normal attack and that move, switching on their own, on a timer or, for SWEET SCENT and CAPACITOR DISCHARGE, on a meter (`COMBAT.md` §7.4, "BOTH"). Each ATTACK choice lists BOTH · the move after the moves (`followerAltChoice` / `followerAltChoose`: "both:" + its id). *Built.*
- **How a move becomes allowed:** it is on the form's list, **and** (if the move has `classes`) your class is on its list (`evoMoveAllowed`, built), **and** you have unlocked it (a perk, a level, or a class start move: planned).

### 3.1 Niche moves only certain classes can use

`MOVES[x].classes = ["stormcaller"]` hides and blocks it for everyone else. They are **moves your followers use because of who you are**, so a Commander's army and a Stormcaller's army fight differently with the same forms. Each uses machinery that exists.

| Move | Class | On | What |
|---|---|---|---|
| ARC RELAY | Stormcaller | electric mages | the arc also jumps through allies, charging their ultimates |
| TESLA SNAP | Stormcaller | electric brawlers | the first hit on a target stuns it (the stun status) |
| IMMOLATE | Pyromancer | fire brawlers | sets itself alight: double damage, takes a little itself |
| EMBER TRAIL | Pyromancer | fire forms | leaves a burning path as it moves (burning ground, `igniteFireTile`) |
| PULL CHAIN | Flux Weaver | flux mages | yanks one enemy into melee range (the vortex pull, on one target) |
| PHASE STEP | Flux Weaver | flux forms | swaps places with the nearest ally in trouble |
| SALVAGE | Necromancer | any | a corpse nearby turns into crystals |
| SOUL LINK | Necromancer | toxic forms | shares its damage with a dead ally's ghost (a short-lived ghost phage) |
| AMBUSH | Rogue | brawlers | a follower standing out of sight opens with a first strike at 3x |
| SMOKE BOMB | Rogue | any | drops a cloud that hides allies inside it from enemies |
| COVER FIRE | Gunmaster | mages | fires on the target you last shot, with you |
| SPOTTER | Gunmaster | snipers | marks a target: your shots on it do +50% |

### 3.2 Stealth (the Rogue) and the gun (the Gunmaster)

*Note, 2026-11-06:* the owner, of the next development phase: "We don't need to add stealth to the game" (`NEXT-PHASE-ROADMAP.md` §6.1, `DECISION-LOG.md`). The Rogue's stealth below is a plan here, not built (the code has no hidden status). Whether the Rogue and its stealth go too is open (`OPEN-QUESTIONS.md`); nothing here is changed until the owner says.

- **Stealth is a status on the squad**: `a.hidden = frames`. A hidden unit is not picked as a target by creatures beyond 1.5 tiles (the targeting code already asks `isHostileTarget` and range; this is one more test), and its first hit out of hiding is multiplied. The Rogue gets it by passive (standing still for 2 s), by SMOKE BOMB and by the ultimate. The **blind** status (`blinded`, js/predator.js) is the model: a creature that loses its target wanders.
- **The gun is its own system**: *(since build `2026-11-17at` the table has the machine gun alone)* today a table of weapons (`WEAPONS`, js/weapons.js: the service gun at 10 damage every 45 frames, the machine gun, the laser rifle; a level 1 to 3 each, bought with scrap at the Armory's terminal). It gains **mods** (barrel, magazine, core) that the Gunmaster's perks fill. Any class can fire the gun; the Gunmaster gets the slots and the perks.


## 4. Progression

- **Currency:** `xp` for the *player*, not a follower. Earned from: a kill (small, steady), an assault beaten, a relay restored, a boss killed. Levels 1–20, each level = 1 perk point; level 5/10/15/20 also unlocks a class tier (a stronger ultimate stage, a new move).
- **Perk tree per class:** 3 branches × 4 tiers. A perk is a `stat` and/or a `hook`, costs 1–3 points, and `needs` the one before it. Branches map to the class idea (Commander: SQUAD / SURGE / BONDS; Stormcaller: ARC / TEMPO / STUN). The tutorial's perks (js/classes.js `CLASS_PERKS`, earned at stations) are the first tier of their classes' trees.
- **Ultimate stages:** the class ultimate has three stages that perks unlock (longer, wider, a second effect). The bar fills at the same rate; the stage changes what it does.
- **Persistence:** in the facility's save (`conduit_fp_save`, js/facilitysave.js), where the class and its perks already live: xp, perks and the chosen moves per form. A **respec** (refund all points) is free at the Crystal, so a build is an experiment, not a mistake.
- **UI:** a **CLASS** panel on the dock (slab style): the class card (portrait = the 3D player, tinted), the ultimate, the perk tree as three columns of slabs, points left. The class picker (built: it opens when the tutorial is finished) would also be reachable from this panel.

### 4.1 Ideas parked with the old game

A **hack puzzle** (an algebra problem at a wall panel, paying gear by tier) and the **gear** it paid (five tiers by reach: one follower, a squad of three, an aura, the whole team, the team and you) were planned on the old game's wall panels and its roster squads (A, B, C); the panels and the roster squads went with it. The facility has one squad, the three that follow you (js/party.js), and its consoles and stations are where a puzzle would go if the idea comes back. It is not in the build order below.

## 5. Build order (each is a commit, its own tests, a full green run)

0. **MOVES registry** (built).
1. **Class registry + save + `classStat`/`classHook`.** Half built: the registry, `classStat` and the save exist (js/classes.js, js/facilitysave.js); `classHook`, COMMANDER's row and the siphon and surge constants reading through `classStat` are left. Test: with no perks, every number equals the old constant.
2. **Ultimate slot.** `fireArmySurge` becomes `class.ultimate.fn`; the HUD label and the info page come from the class.
3. **XP, levels, perk points, the CLASS panel** with COMMANDER's tree.
4. **Move selection.** `f.move`, the INFO tab's choice and the squad setter (`2026-11-07i`) are built; the class-gated unlocks are left.
5. The elemental classes one at a time: **STORMCALLER**, **PYROMANCER**, **FLUX WEAVER**, **NECROMANCER** (a row, a tree, an ultimate, two moves each, a test that its numbers match the table).
6. **ROGUE** (the `hidden` status and the targeting test), then **GUNMASTER** (needs the gun mods).

## 6. Adding a class afterwards (the checklist)

1. A row in `CLASSES` (name, colour, ultimate, passive stats).
2. Its perk tree (rows of `{ name, tier, cost, needs, stat | hook }`).
3. Its ultimate function in `js/classes.js` (use `armyUnits()`, `applyDamage`, the existing statuses).
4. Class-only moves as rows in `MOVES` with `classes: ["id"]`.
5. `tests/classes.js` picks it up: every perk reachable, no cycle in `needs`, the ultimate fires and spends the bar, the class moves are blocked for others.

No other file changes: the picker, the perk screen, the INFO pages and the roster are built from the tables.

## 7. Risks, and what keeps them small

- **Balance:** all numbers are named constants in the class table; tests only assert the *relationships* (a perk is never negative, tier 4 > tier 1).
- **Save compatibility:** a save with no class is a game waiting at the class picker (as today); every follower with no `f.move` uses its form's default.
- **Performance:** `classStat` is a lookup into a table rebuilt when a perk is bought, not a loop over perks each frame (the frame loop is the only clock; no new timers).
- **Scope:** stages 0–2 change no gameplay. A class that is not finished is simply not in the picker.

## 8. Decisions (answered)

1. **When is the class chosen?** When the tutorial is finished (built: the picker opens then, once), and **switchable at the Crystal** afterwards; each class keeps its own level and perks.
2. **Progression** is **permanent** (saved with the facility game), with a free respec at the Crystal.
3. **Move choice** is **per follower, plus a squad setter** (the INFO tab's move buttons, built; "set move" for a selected group like roles).
4. **Class moves** work **only while you are that class**; switch and a follower falls back to its form's default move (`evoMoveAllowed` already enforces it once `playerClassId()` exists).

The decisions about the hack puzzle and its gear are parked with them (§4.1).

## 9. Done so far

- **Switching class (built, docs/TUTORIAL.md "Switching class"):** the class is picked after the tutorial with a confirmation, and switched any time from the pack (SWITCH CLASS, then a confirmation). Each class keeps its own progress until the Crystal falls: its perks (they count only while it is the class: `classHas` / `classStat`; `classOwns` for what stays built), its rank, its stage, the weapon it last held, its kit and cases once, and the Mutator's clone, which waits for it. The save keeps it all (`classes` in the save, `cstages` in the script).

- **The Technomancer's and the Mutator's own weapons, below, are removed (build `2026-11-17at`; the owner, 2026-11-20: the only personal weapon is the Gunslinger's machine gun, from the Armory's locker; `DECISION-LOG.md`).** No class row has a `weapon` now, the service gun and the laser rifle are gone, and `WEAPONS` (js/weapons.js) has one row. The two entries that follow are history; the Mutator's clone, in the second, is unchanged. Decided but not designed: a melee for the Gunslinger (`OPEN-QUESTIONS.md`).

- **The Technomancer's kit (built, docs/TECHNOMANCER.md):** its own hybrid weapon (the ARC GAUNTLET, `CLASSES.technomancer.weapon`, a `hybrid` row in `WEAPONS`): a punch in reach through the Mutator's shared melee that stores a charge, an electric arc out of reach that spends one, jumps to the creatures beside the first and cuts a bite short; a powered room charges it and every relay online makes the arc stronger (`TECHNO`, js/technomancer.js).

- **The Mutator keeps its class without its clone (2026-12-11; the owner, 2026-12-11: "Bugs and clones are gone in this new game. No predators"; "Keep, no clone"):** its serum, laboratory and class cards stay; the clone, the Clone Bay and the DNA are Removed (`MUTATOR.md`).
- **The Mutator's kit (built, docs/MUTATOR.md; its clone Removed 2026-12-11):** its own melee weapon (the TENTACLE LASH, `CLASSES.mutator.weapon`, a melee row in `WEAPONS`) aimed through the same targeting as the gun; cloning is the Mutator's (`CLASS_RULES.clone`: the class with the `bio` skill, one at a time), and its clone is a primary clone that follows it, takes the squad's orders, fights as its species and does not come back by itself (its body stays where it fell). A class's own weapon is a new column of the registry: `weapon`.

- **The registry's first rows (built):** GUNSLINGER, TECHNOMANCER and MUTATOR as data in js/classes.js, `CLASS_RULES` (carry anyone's gear, use only your own; how a relay was repaired, until build 2026-11-07qq: no relay is repaired now, the junction turns them all on), `CLASS_PERKS` read through `classStat`, the stations that earn them (js/stations.js), the signature gear (docs/TUTORIAL.md, "Class gear") and the weapons table (js/weapons.js). The class and its perks are saved with the facility.
- **The WIND-UP (built in `2026-11-07h`, on the branch):** each move's charge between two firings is a stat on its row, `windup` in seconds (the owner, 2026-11-07: "make it another stat ... it needs to be adjustable ... it's on the attack not the follower"). The move fires the moment it is full and an enemy is in reach; a form with two moves charges each at its own pace. The values are the old waits, unchanged (QUILL BURST 4 s, CORRODE SHOT 5.33 s, ROTTEN DECOY 14 s, MAGMA VENT 20 s, the rest 5–6 s). INFO shows it as WIND-UP; `moveWindupFrames(id)` gives it in frames.
- **Stage 0 (built):** `MOVES` in js/moves.js, `evoMoveIds / evoMoveAllowed / evoMoveOf`, and `evolutionTick` fires `evoMoveOf(f).fn(f)` instead of the if/else chain. Each form's default is the move it always had (tests/moves.js compares every form with the old chain). A form can list several moves (`EVOLUTIONS[id].moves`: the fire forms do, and the INFO tab offers the choice), and a class-only move is already blocked for other classes; nothing uses that yet.
