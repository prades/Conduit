# The test chamber (`?testchamber`)

> **2026-12-11: the ENEMIES are a robot's forms** (the owner, 2026-12-11: "The test chamber's enemy picker offers robots' creatures. Pick any follower form and level for a robot to send out, reusing the Circuit robots' form-making code"; branch `claude/start-game-project-HSh7Z` over build `2026-11-17jw`; not stamped). The creatures it made went with every creature the same day (the owner: "Bugs and clones are gone in this new game. No predators"); the panel's ENEMIES now picks follower forms and levels and sends them out as a Circuit robot does (§4). The squad, your class and the energy cards are as they were.

- **Status:** **Implemented** in build `2026-11-17da` on `claude/friendly-thompson-w581x0`; verified by `tests/testchamber.js` (the game's logic, and the real page in a browser with its panel worked) and by pictures of the real 3D game. **Not seen on an iPad.**
- **Owner:** User (creative direction); agent (implementation)
- **Last updated:** 2026-12-27 (METAL's three)
- **Related docs:** `FLUX-MOVEMENT.md` §9.1 (the Flux test room, whose pattern this follows), `VIEW-3D.md` (the 3D view, what an address gets), `CARD-BATTLES.md`, `ENERGY-CARDS.md`, `FOLLOWER-PROGRESSION.md`

## 1. Intent

The owner, 2026-11-23: **"Can we create a test chamber where I can create any type of squad and create any type of enemy and level, and a room that has 3D and card battles, and maybe all sorts of energy cards unlocked"**.

A place to try a fight on purpose: pick who is on your side, pick what you are up against, and play it in the game as players get it (the 3D view, card battles), without playing through the game to get there and without touching your own saved game.

**It is a tool, not part of the game's story.** Players do not reach it: it exists only when the address carries `?testchamber`.

## 2. How to open it

- **On the website:** add `?testchamber` to the end of the game's address (the page that plays the game). The plain address over the web is already the 3D view with card battles (`VIEW-3D.md` §2), so that one word is enough.
- **From a file on disk, or in a test:** `?testchamber&engine=3d&battles=cards`.
- **Not with `?fluxlab`:** the two test rooms are drawn in the same place under the Crystal Chamber; with both words, the Flux test room is the one you get.
- **NEW GAME** (the chip) starts the chamber again. Take the word out of the address to go back to your own game, which is exactly as you left it.

## 3. What it is

- **The room:** an open floor, eighteen tiles by thirteen, with nothing standing on it, in the Crystal Chamber's look, 61 px under the lab's ground floor (as the arena is). The 3D view builds it. A doorway in its north wall goes up to a stairwell in the Crystal Chamber's floor: the rest of the facility is a new game's, should you want the Armory's locker or the serum hood.
- **Nothing kept:** no saved game is read or written, and nothing at all is written to storage. Your own save is not touched.
- **No tutorial:** the power is on and the tutorial is over before it starts.
- **The start:** you and a squad of three (an electric Brawler, a core Mage, a fire Technician, unevolved, at the tutorial's follower level, each with its energy card), nine energy cards of every element in your stock, no enemy.

## 4. The panel

**TEST CHAMBER**, a chip at the top of the screen (out of the way while a battle is on), opens it.

- **THE SQUAD.** Three places. Each: an **element** (or NO ELEMENT, or NOBODY to leave the place empty), a **role** (Brawler, Mage, Technician), **EVOLVED** or not, a **level** (1 to 100), and for an evolved one **CARDS**: how many energy cards of its own element are in its slots (0 to 3: one opens its second attack, two its extra attack, three its Ultimate, `ENERGY-CARDS.md`). The place names the form it will be (FROST MAW, ROTSHARD). **MAKE THIS SQUAD** takes whoever is in your squad out of the game and makes these beside you; a battle under way is ended first.
- **WATER (TEST ONLY, EVOLVED)** (the water line's stage 2, `WATER-LINE.md` §13.3): an element no player can get yet (`unfound`) is offered in THE SQUAD's list, made only as its form (there is no water egg yet), EVOLVED ticked and fixed, its CARDS slots holding its own element's cards (none are in the stock). The forms: HYDRA STONE, TIDESTRIDER, DIVEPOD.
- **GROUND (TEST ONLY, EVOLVED)** (the ground line's stage 2, `GROUND-LINE.md` §5.2; 2026-12-12, on the branch `claude/element-chart`, not on main): the same for GROUND, which is not found and has no card. The forms: DUSTJAW, ADOBE, DUST FEELER. Its CARDS slots take its own element's cards as WATER's do. **Since stage 3's first part (2026-12-12, `GROUND-LINE.md` §5.4) DUSTJAW's open its second attack (one card) and its Ultimate (three), as every form's do, in a card battle and, since its second pass the same day, in a fight in real time too.** **Since stage 3's second part (2026-12-12, `GROUND-LINE.md` §5.5) ADOBE's open the same way (BOULDER with one card, FORT with three), in both kinds of fight.** **Since stage 3's third part (2026-12-12, `GROUND-LINE.md` §5.6) DUST FEELER's open the same way (TUNNEL with one card, TUNNEL NETWORK with three), in both kinds of fight.**
- **METAL (TEST ONLY, EVOLVED)** (`METAL-LINE.md` §6; 2026-12-27): DEADWEIGHT, SILVERHOOD and the ACCELERATOR BUG, with everything they do, METAL ENERGY and the ward CHAINMAIL LINER.
- **ROCK (TEST ONLY, EVOLVED)** (`ROCK-LINE.md` §7; 2026-12-26): GRINDSTONE, CAPSTONE and AMBERLASH, with their everyday attacks, second attacks, abilities and Ultimates (`ROCK-LINE.md` §8).
- **YOUR CLASS.** Gunslinger, Technomancer or Mutator, chosen as the game chooses it (its kit comes with it). The Crystal does not recite the class's tutorial lines here.
- **ENEMIES** (since 2026-12-11: a robot's side). Three places (as a Carrier's three capsules: the agent's, provisional), each a **follower form** (every form the Circuit's form-maker makes, by element: FROST MAW · ICE BRAWLER; or NOBODY) and a **level**. **SEND THEM OUT** takes the last ones out and makes these at the far end of the room by the Circuit robots' own maker (`js/circuit.js` `circuitRival`: a follower of the red side, in none of your lists, its energy cards of its element in its slots), facing you, standing until a battle: a tap on one (or its card) starts a card battle with all of them, as a robot's challenge does. **CLEAR ENEMIES** takes them all out (not felled: nothing is paid). A form of an element no player has yet (WATER) gets its own cards in its slots, as the squad's does. (Until 2026-12-11: a species, a class, an element, a level and how many, of the creatures.)
- **CARDS** (ENERGY CARDS till 2026-12-26; the owner: "Just put all the cards in there, and all the creatures thusly"). The chamber opens with nine energy cards of every element, **three of every tactic card** (class, element, TEAM, RESONANCE and the banned ones too; the three is the agent's) and **every equip card** to wear, the ten wards among them. **FILL THE STOCK AGAIN** brings back what was used. Nothing of it is saved: the chamber writes nothing to the browser's storage.

## 5. Nothing here is a rule of the game, and no number is new

- A follower is made by the game's own maker (`spawnFollowerAtCrystal`), levelled by its own levelling (`_applyFollowerLevel`), and evolved into **the form the game gives its element and role** (`evolutionFor`): all 21 forms of seven elements and three roles. Its energy cards sit in its slots as the game holds them. Its health and attack at a level are what the game computes for that form at that level.
- **The game's own rule still runs:** an unevolved follower holding a card evolves by itself at level 8. To keep one unevolved above that, give it NO ELEMENT.
- An enemy is made by the Circuit's own form-maker (`circuitRival`) of the form at the level asked: its health and attacks are the game's for that form at that level, as a robot's are. (A creature was made by the facility's spawner till the creatures went, 2026-12-11.)
- **The chamber's own numbers are the agent's, for the owner to change** (`TEST_CHAMBER`, `js/testchamber.js`): the room's size and look, nine cards of each element, three enemy places, where you and the enemies start.

## 6. Limits (as built)

- **Only ants have a 3D body.** A beetle, spider, scorpion, mantis, moth or roly-poly is made and fights, but is drawn flat over the 3D picture until its model is built (`VIEW-3D.md` stage 4).
- **Boss fights are not here.** BOSS in the class list is a species' plain boss class. THE ANT QUEEN, the Toxic Ant Queen and the diving beetle larva are their own encounters (`js/bosses.js`); the larva, a boss and nothing else, is left out of the species list.
- **A class's own gear is fetched where the game hands it out:** the Gunslinger's gun at the Armory's locker, a Mutator's serum at the hood. Up the chamber's stairs.
- **Equip cards** are handed out since 2026-12-26 (§4), but not the nine inert test ones: the game's own `?cards=all` brings those.
- **The squad holds three**, as in the game.
- Making a squad replaces it at once: there is no way to keep a made squad for the next visit (nothing is kept).

## 7. Files

- `js/facilitymap.js` `TEST_CHAMBER_MAP` (the room, its doorway, its lights), `js/facilitygrow.js` (in the map only with the flag).
- `js/testchamber.js`: the mode (`testChamberOn`, `testChamberStart`, `testChamberSquad`), the makers (`testChamberMember`, `testChamberSquadSet`, `testChamberEnemy`, `testChamberClear`, `testChamberEnergy`, `testChamberClass`) and the panel.
- Hooks beside the Flux test room's: `js/facilityplay.js` (no storage, the start, no cards screen, the saving off), `js/facilitysave.js` (no save read).
- `view3d/gamemap.js` `VIEW3D_ROOMS` (the 3D view builds the room when the game has it); `dist/view3d.js` (generated).
- `game.html` (the script, and its name in the boot check); `play.html`, `dist/conduit.js` (generated).

## 8. Tests

`tests/testchamber.js`:
- **Without the flag** the game is as it was: no room, no stairwell, a new game starts as ever, the makers make nothing. With the Flux test room's flag too, the Flux test room is the one in the map.
- **With it:** the room (236 floor tiles, nothing on it, 61 px down, joined to the Crystal Chamber), the start in it with the tutorial over, the squad of three, nine cards of every element, no enemy; a saved game in storage is not read and nothing is written.
- **Any squad:** all 21 forms made at a level with 0 to 3 cards, each the form the game gives, its cards opening what they open; a Frost Maw's numbers at level 10 (the cap since build `2026-11-17gj`; a level asked above it is the cap) are the game's own levelling's; three places replace whoever was there; NOBODY is nobody; the tutorial's director lifts no level; an unevolved one with a card evolves by the game's rule at level 8.
- **Any enemy** (since 2026-12-11): every form the Circuit's maker makes is offered; SEND THEM OUT makes each place's form at its level by that maker, a follower of the red side in none of your lists, its cards in its slots, at the far end facing you, its numbers the game's own levelling's; NOBODY and an unknown form left out, three at most; they start a card battle together; CLEAR ends it and pays nothing; sending out again replaces them.
- **Energy cards and class:** filled back to nine; a card goes in a slot by the game's rule; the class chosen, its tutorial lines not said.
- **In a real browser:** the chamber in the 3D view with card battles; its panel worked as a finger would (its controls set and pressed) makes a Frost Maw 20, a Rotshard 15 and an unevolved technician 5, a class, and (since 2026-12-11) ENEMIES sending out a Frost Maw 6; the view draws them; choosing it starts a card battle with it; nothing written to storage.

## 8b. The catalog's stage

`?testchamber&showcase` (`js/showcase.js`, `CATALOG.md`) is the catalog's stage in this room. With `showcase` too there is no panel, no squad of three and no HUD: it shows one subject and the practice dummy, and a page drives it. Without that word the chamber is as above (`tests/catalog.js`).

## 9. Open questions

1. **The panel's look and place:** plain controls in the game's colours, the chip at the top centre. The owner's to restyle.
2. **More to make?** Asked for and built: the squad, the enemies, the energy cards. Not asked and not built: a heal or a full Ultimate meter at a press, props or cover on the floor, a bigger or smaller room, a different floor height, a boss fight, more than twelve enemies.
3. **The other species' bodies** are 2D here as everywhere until their models are built.
4. **A link to it** from somewhere (the home page, the settings): there is none; it is a word in the address.
