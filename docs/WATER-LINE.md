# Water: the water line of followers

- **Status:** **Designed**, as the owner's words, 2026-11-29: the line's name (Water), the water Brawler's name (HYDRA STONE), its 3D look, its everyday hit (a wave splash, Crushing, carrying the new status SOAKED), its second attack (a pool that pulls enemies in, hitting them), its stats (the other Brawlers'), its ability (Soaks attackers), its Ultimate (Tidal wave), how it is got (breeding, a quest or area, conversion; a conversion area planned); and a change to BURNED (extra damage from physical attacks); and **the water Technician's 3D look** (approved 2026-11-29, §2b); and **the water Mage's 3D look** and its everyday shot, status and Ultimate (approved 2026-11-29, §2c). **The owner, 2026-11-29: "Build it"**, in stages (§13, the build plan). **Stage 1 is implemented** (no build yet; §13.2): the WATER element in the list, its match-ups, the new status SOAKED and the BURNED change, with tests. **Stage 2 is implemented** (no build yet; §13.3): the three forms HYDRA STONE, TIDESTRIDER and DIVEPOD in the evolutions table, their approved models in the 3D view, their 2D sheets, their everyday attacks (wave splash, water bolt, water jet) with SOAKED, in 2D and 3D; water stays `unfound`, so only the test chamber makes them. **Stage 3 is implemented** (no build yet; §13.4; the owner, 2026-11-30: "Next"): their second attacks WHIRLPOOL, BOLT BARRAGE and PRESSURE JET, their abilities SOAKS ATTACKERS, RAIN DANCER and SONAR PING, and their Ultimates TIDAL WAVE, RAIN STORM and BUBBLE FLOOD, in real time and in card battles, with looks in 3D and 2D; the Divepod's utility DIVE THROUGH waits for places on the map. **Not built yet:** cards (stage 4) and a way for players to get one (stage 5: a code card that gives a water egg, its word "WATER"). Everything else about the line is an **open question** (§11).
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-11-30
- **Branch/build context:** branch `claude/water-brawler-look`, from `main` at build `2026-11-17ek`, with `main` merged in at build `2026-11-17ex` (2026-11-29); stages 1, 2 and 3 in the code, **no build stamped yet**.
- **Related docs:** `FOLLOWER-PROGRESSION.md` (the followers, their elements and roles), `VIEW-3D.md` (the game in 3D, where the forms are 3D models), `STYLE-EVOLUTION.md` (the look), `DECISION-LOG.md` ("The water Brawler's look"), `OPEN-QUESTIONS.md` ("The water line").

## 1. Intent
The owner, 2026-11-28, with a pencil sketch (`design/evolutions/water/owner-sketch.jpg`): **"Beginning the water line of followers with the brawler, it's a whirlpool it should be more circular than depicted it has 3 crystals coming out of it that are blue, not core color"**.

So a new line of followers, water, beside the others (fire, ice, electric, toxic, flux, core, bloom), begun with its Brawler: a living whirlpool on the floor with three blue crystals.

## 2. Approved design: HYDRA STONE, the water Brawler
**The line's name** (the owner, 2026-11-29): **Water** ("Waterline is called water").

**The Brawler's name** (the owner, 2026-11-29): **HYDRA STONE** ("It's called Hydra Stone").

**The Hydra Stone's attacks** (the owner, 2026-11-29: "Waterline is called water, and and a wave splash, which would do crushing damage, and a pool attack would be nice. Like a pooling, like where he pulls things to him."):
- **Its everyday hit: a wave splash, doing Crushing damage.** Its 25% status is a new one, **SOAKED** (the owner, 2026-11-29: "Let's make soaked mean that you're slowed and you take extra damage from electric attacks"): **slowed**, and **extra damage taken from electric attacks**. Its look, reach and numbers, and SOAKED's amounts and duration, are open (`COMBAT.md`, "Two statuses").
- **Its second attack: a pool attack that pulls enemies to it** ("a pooling, like where he pulls things to him"); the slot and the rest answered by the owner, 2026-11-29: it is its **second attack**, and enemies are **hit while they are pulled in**. Its name, damage type, reach, pull strength, damage and energy cost are open.
- **BURNED, changed with it** (the owner, 2026-11-29: "and then let's make burned in effect where you take extra damage from physical attacks."): a burned creature also takes **extra damage from physical attacks**. Designed, not built. Answered 2026-11-29: the burn **keeps its damage tick** as well ("Keep both"); **"physical" is Slashing, Piercing and Crushing** (not Earthquake). Open: how much extra (`COMBAT.md`, "Two statuses").
- **Its stats** (the owner, 2026-11-29): **the same as the other Brawlers**.
- **Water's matchups** (the owner, 2026-11-29): **strong against Fire**; **weak against Electric and Bloom**. How much stronger or weaker is open (as the other elements' matchups have it, or its own).
- **Its ability: "Soaks attackers"** (the owner, 2026-11-29): enemies that hit it get SOAKED. Open: on every hit or by chance; melee hits only or any hit.
- **Its Ultimate: "Tidal wave"** (the owner, 2026-11-29, picking the option "a huge wave crashes over every enemy in front of it"). Open: its damage type, its reach, its numbers, and whether it soaks.
- **How players get water followers** (the owner, 2026-11-29, of the options: **breeding, a new quest or area, and conversion**). In their words: "There will be eventually be a conversion area. I wanna make a note that the way the player finds new followers now is it's a new dynamic and I will discuss it later." So: **a conversion area is planned** (not designed); and **the way players find new followers is now a new dynamic, to be discussed later** (`OPEN-QUESTIONS.md`, "The water line"). Which quest or area, and how breeding and conversion give water, are open.
- *Note, not a decision:* the Rift Mimic's SHARD VORTEX (the flux line's Ultimate field, `CARD-BATTLES.md`) also pulls enemies in, so the two may need telling apart.

**Its look.** Approved by the owner, 2026-11-29, of round 4's draft 2: **"2 is fine"**. As built in the design file (`design/evolutions/water/whirlpool-brawler.js`, `design(2)`) and pictured in `design/evolutions/water/approved-round4.jpg`:

- **The body is the Rift Mimic's** (the flux Brawler; `design/evolutions/forms6.js` `groundBlob`): the same liquid lump, flat underneath, with the same glossy finish lit from inside in its colour, at the Mimic's scale. It is kept **low and flat**: only its crystals stand up.
- **It is irregular, not formal:** an uneven, lumpy rim and a swirl whose eye is **off centre**, its spiral ridges of uneven length, with three pale foam streaks along them so the swirl reads from the battle camera.
- **The arms:** the swirl's own **long swept arms**, three of them, each a different length, made of the same water and growing out of the body. They **lie flat on the floor** (they never lift or curl up) and, in the idle, **sway only sideways along the floor**.
- **Foam at the centre:** a lumpy patch of **white foam** in the swirl's eye, with a few foam bubbles round it. It parts the crystals from the water.
- **Three chunky, irregular crystals** rise out of the foam: **one big, two smaller**. Each is a rough-cut chunk with a different number of sides (none hexagonal, the core line's cut), a slanted, broken top and its own lean. They are **a little deeper blue than the body** (more saturated, the same blue, not another colour), and not the core line's teal.

**The agent's, still to be confirmed** (not asked of the owner):
- **The colours:** the water `#2f8cff` (its light; the body `#1a4fa8` lit by it), the crystals `#0b33e8`, the foam `#eef8ff`.
- **The size:** about the Rift Mimic's footprint (about 1.1 world units across in the 3D view), at the Mimic's scale.
- **The idle motion:** the swirl and its foam streaks turn slowly, the arms sway sideways, and the body breathes as the Mimic's does. The action pose in the file (it flattens, as the Mimic's does) is a placeholder, not a move.

## 2b. Approved look: the water Technician, DIVEPOD
**Status: Designed** (its look approved by the owner, 2026-11-29: **"That's fine"**). **Nothing is built.** Its name (**DIVEPOD**) and its kit are recorded below (Designed, not built); their numbers are open (`OPEN-QUESTIONS.md`, "The water line").

**The ask** (the owner, 2026-11-29, with a pencil sketch, a side view, `design/evolutions/water/technician-sketch.jpg`): **"This is the water technician. It's a lil submarine drone that poops bubbles this is the side view"**. *Note:* the sketch's page is labelled "WATER MAGE", but the owner's words say Technician; it is recorded as the Technician.

**Its look, as built** in the design file (`design/evolutions/water/submarine-technician.js`, form 9991) and pictured in `design/evolutions/water/approved-technician.jpg`:
- **The body:** one **narrow, softly rounded box**, **white all over**: longer than it is wide seen from above, like a little sub; flat-ish sides and top with soft, well-rounded corners and edges, so it is round overall.
- **The groove:** a groove **recessed all the way round the middle** (its equator), reading as a dark, shadowed line.
- **The crystal:** the diamond crystal at the front, **inlaid flush** in the body in a **thin, shallow indent** that holds it, in **the Hydra Stone's crystal blue** (the same material as the Hydra Stone's crystals).
- **The windows:** **four clear porthole windows, two on each side**, on the shell above the groove: thin steel rims round see-through glass.
- **No eyes.**
- **The rear:** no propeller, nozzle, tail or fins; a **small exit hole at the rear**, with **bubbles puffing out of it now and then and rising**.
- **The legs:** **three short white legs**, pointed, the body's white: **two under the body pointing back** towards the rear, and **one tail-like leg under the bubble hole**.
- **It floats a little** above the floor, bobbing gently.

**Its attacks so far** (the owner, 2026-11-29, a question box): **its everyday hit is a water jet** (it squirts a jet from its bubble hole, as the option the owner picked said); **its 25% status is SOAKED** (§2: slowed, and extra damage from electric attacks); **its utility: "Decide later"**. (The utility was later answered: "Dive through", below.)

**Its name: DIVEPOD** (the owner, 2026-11-29, a question box: the agent suggested the name and the owner picked it).

**Its kit** (the owner's answers, 2026-11-29, question boxes; each description is the option text the owner picked). Designed, not built:
- **Its second attack: "Pressure jet"**: a strong jet that pushes one enemy back.
- **Its ability: "Sonar ping"**: now and then it pings and marks the nearest enemy, so allies hit it harder.
- **Its Ultimate: "Bubble flood"**: it floods the area with bubbles that soak and slow every enemy.
- **Its utility: "Dive through"**: it swims through flooded pipes or water to reach places others can't (related: the Technicians' ways through, `TECHNICIANS.md`; its rules unchanged). This replaces the earlier "Decide later".
- Open: the numbers and damage types (the jet's, the Pressure jet's, the Bubble flood's), how far the push is, how often Sonar ping fires and how much "harder" the mark makes hits, and how Dive through works on the map (which places, how it is shown).

**The agent's suggestions, still to be confirmed** (not asked of the owner): the exact white (`#e4ecf4` in the model's terms), the sizes (the body's proportions, the crystal's, the windows' and the legs'), the windows' look (the dark blue inside, the glass, the two reflection streaks, the rims), the bubbles' timing and size, and the float height and bob.

**The rounds** (each a sheet, `design/evolutions/water/rounds/technician-round1.jpg` to `technician-round5.jpg`; the approved one `approved-technician.jpg`):
1. **Round 1:** three drafts from the sketch: a round pod in two halves (two eggs), eyes, a diamond window, a dark hull, spikes; a propeller, a nozzle or a fish tail at the rear. The owner: **"the overall shape of the creature is going to be more boxy, but overall round. What you have right now is two eggs shaped, and the thing in the back, the propeller, it's not gonna have one. It's just gonna produce bubbles, coming from the rear. There's like a middle inlet equator around the entire creature that's going to go inside a little bit, and then there's going to be a little exit hole for the whole bubbles."** Then: **"No, get rid of the eyes too."** *Superseded.*
2. **Round 2:** one rounded box with a recessed groove and a rear exit hole, no eyes: 1 softer, 2 boxier. The owner: **"One is the correct shape."** Then of the crystal: **"Now I want you to focus on the crystal is inlaid, it's within his body, and there's just a small little indent where it looks like it's holding the crystal within the body."** *Superseded.*
3. **Round 3:** the crystal set into the body: 1 flush in a thin, shallow indent, 2 slightly proud in a deeper socket. The owner: **"Where envisioned it would be, the diamond would be blue like the Hydro stone and the shell would be white. The models you sent back recently are too wide, but other than that, they look OK other than the positioning of the legs, you should have two legs that are pointed backwards towards the rear of his body and then one tail like leg under his bubble hole"**. *Superseded* (draft 1's flush inlay carried on).
4. **Round 4:** the Hydra Stone's crystal, a white shell, narrower, three legs: 1 the dark hull kept underneath, 2 white all over. The owner: **"this submarine guy needs to have little windows, two on each side. They need to be clear, and the shell needs to be rounder. You've almost got it. Don't go crazy. Just make it rounder."** *Superseded.*
5. **Round 5:** four clear portholes and a rounder shell, on both. The owner: **"all white, and shorter legs that are also white."** *Superseded.*
6. **The final check:** white all over, shorter white legs. The owner: **"That's fine"**. *Approved.*

## 2c. Approved look: the water Mage, TIDESTRIDER
**Status: Designed** (its look approved by the owner, 2026-11-29: **"1"**, of three drafts). **Nothing is built.**

**The ask** (the owner, 2026-11-29, with a pencil sketch, `design/evolutions/water/mage-sketch.jpg`): **"This is the water mage. It looks like a surskit from Pokémon. But it's also the ice mage walking with its wings on its side. Like a tripod with 6 legs"**. The ice Mage is the RIMESTAR, and its fins are the "wings". *Note:* the Pokémon was **only a reference for the water-strider stance**; nothing of its look is used (no pink, no round head, no antenna, no face).

**Its look, as built** in the design file (`design/evolutions/water/strider-mage.js`, draft 1, form 9901) and pictured in `design/evolutions/water/approved-mage.jpg` (draft 1, WIDE AND LOW):
- **Built from the Rimestar's model** (`design/evolutions/forms32.js`, `_rimestar`): its leaf fins, its dark joints ringed with light, the dark channel with a line of light down each fin.
- **Six legs:** the Rimestar's six fins turned into **long, thin blade legs, splayed far out** round it, like a water strider's, the tips on the floor.
- **The body** held **low, near the floor**: a **round faceted core** (the Rimestar's) with a **low peak** on top.
- **Ripples** spread on the floor at the leg tips.
- **The diamond** at the front, in the Rimestar's dark frame, in **the Hydra Stone's crystal blue** (the same material as the Hydra Stone's crystals).
- **No eye or face** (the Rimestar's eye at its back is left off).

**Its moves** (the owner's answers, 2026-11-29, from a question box; the descriptions are the option text the owner picked). Designed, not built:
- **Its everyday shot: "Water bolt"**: it flings a ball of water at the enemy. Its **25% status: SOAKED** (§2).
- **Its Ultimate: "Rain storm"**: rain falls over the whole fight and soaks every enemy.
- **Its name: TIDESTRIDER** (the owner, 2026-11-29, a question box: the agent suggested the name and the owner picked it).
- **Its second attack: "Bolt barrage"**: it fires three water bolts in a quick burst at one enemy.
- **Its ability: "Rain dancer"**: it is stronger against enemies that are already soaked.
- Open: the bolt's and the barrage's damage types and numbers, the Rain storm's numbers, and how much "stronger" Rain dancer makes it.

**The agent's suggestions, still to be confirmed** (not asked of the owner): the colours (the body pale water blue, the legs paler), the sizes (the body, the legs' length, width and spread) and the ripples (their look and timing); its idle motion; the action pose is a placeholder.

**The drafts** (one round, `approved-mage.jpg`): 1 WIDE AND LOW (legs splayed far out, body low, ripples, round core, low peak); 2 TALL TRIPOD (legs steep, body high, no ripples, boxy body, tall peak); 3 STRIDER (in between, ripples, boxy body, a peak with a small crystal). The owner: **"1"**. *Drafts 2 and 3 not chosen.*

## 3. Must-have requirements (for when it is built)
- [ ] The water Brawler looks as in §2 in the 3D view, beside the other Brawlers at their scale.
- [ ] Its everyday hit is a wave splash doing Crushing damage that soaks on 25% of hits (slowed, extra damage from electric); its second attack pulls enemies to it and hits them as they are pulled; its stats are the other Brawlers'.
- [ ] Its arms never leave the floor; its crystals rise from the foam; the crystals read bluer than the body, and not as core's colour.
- [ ] The water Technician looks as in §2b in the 3D view: white all over, the groove, the inlaid Hydra Stone-blue crystal, four clear portholes, no eyes, the rear bubble hole puffing bubbles, three short white legs, floating a little.
- [ ] The water Mage looks as in §2c in the 3D view: the Rimestar's fins as six long blade legs splayed far out, the body low with a round faceted core and a low peak, ripples at the tips, the Hydra Stone-blue diamond, no eye or face.

## 4. Non-goals
- Anything beyond what §2 records: its rules, stats, moves, the other forms and how it is got are not designed (§11).
- ~~Nothing goes into the game, `dist/` or the tests until the owner asks.~~ *Superseded 2026-11-29: the owner asked ("Build it"); it goes in by the stages of §13.*
- No new quest or area is built for it (§13.6).

## 5. Optional / future ideas
None approved.

## 6. Dependencies and affected systems
- Art: `design/evolutions/water/` (the model code, the sketch, the approved sheet, the earlier rounds' sheets in `rounds/`, and `render.js`, the tool that made the pictures). The Technician: `submarine-technician.js`, `render-technician.js`, `technician-sketch.jpg`, `approved-technician.jpg`, `rounds/technician-round1.jpg` to `technician-round5.jpg`. The Mage: `strider-mage.js`, `render-mage.js`, `mage-sketch.jpg`, `approved-mage.jpg`.
- When built: the forms' model kit (`design/evolutions/forms*.js`), the bakers' table (`design/evolutions/bake.js`), the 3D view (`tools/view3d.js`), the evolutions table (`js/evolution.js`), and whatever the water element's rules touch.

## 7. Edge cases and failure behavior
Stage 1 (§13.2): SOAKED and a burn are refreshed, never stacked; a soaked unit that already has a stronger slow (a web) keeps it; SOAKED takes on a boss, as the slow does; in a card battle SOAKED's timer counts down with the turns, as what changes what is done to a unit ("take"), its slow as its own turn ("act"). The rest: not applicable until the forms are built.

## 8. Acceptance criteria
- [ ] The owner sees it in the game and confirms it matches the approved sheet.

## 9. Implementation notes
Stage 1 is in the game (§13.2). The forms are not. The design file adds two numbered forms (9931, 9932) and two jobs (`waterX1`, `waterX2`) only inside the pictures' served copy of `dist/view3d.js` (`render.js`); those numbers and ids are the drafts' own, not reserved in the game. In the pictures the draft stands as a Brawler whose 2D stand-in is the Quillstone's sheet, on the ice element (there is no water element). The Technician's file adds form 9991 and job `waterZ1` the same way (`render-technician.js`), drawn on the same stand-in. The Mage's file adds forms 9901-9903 and jobs `waterM1` to `waterM3` (`render-mage.js`), drawn as a follower whose 2D stand-in is the Rimestar's.

## 10. Verification record

| Check | Result | Evidence / notes |
|---|---|---|
| The pictures | Made | `node design/evolutions/water/render.js <out>`: a real card battle in the Crystal Chamber (3D view, deviceScaleFactor 2), the draft beside the Rift Mimic; the close 3/4 view |
| The Technician's pictures | Made | `node design/evolutions/water/render-technician.js <out>`: the same card battle, beside the Hover Shell; front, side and legs views (re-run from the repo's file, 2026-11-29, no page errors) |
| The Mage's pictures | Made | `node design/evolutions/water/render-mage.js <out>`: the same card battle, beside the Rimestar; 3/4 and front views (re-run from the repo's file, 2026-11-29) |
| Stage 1: WATER, its match-ups, SOAKED, the BURNED change | Verified by tests | `node tests/damage.js` "WATER, SOAKED AND THE BURN'S CHANGE" (7 checks); `tests/conversion.js`, `tests/infodex.js`, `tests/sewerkit.js`, `tests/bible.js`; the full run (see the commit) |
| Stage 1 in play | Partly | Seen in a card battle in 3D with the stage 2 forms (the hit lands, SOAKED carried); not on an iPad |
| Stage 2: the forms' data, types, subclasses, soak | Verified by tests | `tests/damage.js` "THE WATER FORMS" (3 checks); `tests/evolution.js` (the eighteen forms that carry a status, the soak landing about a quarter of the time), and the forms' tallies in `tests/moves.js`, `cards.js`, `crystalline.js`, `secondattacks.js`, `cardbattle.js` |
| Stage 2: the models and attacks in 3D | Verified by tests | `tests/view3d.js` "THE WATER LINE IN 3D" (2 checks: the bodies built, the registry's entries, each attack drawn and claimed, nothing of the game's written); every form's body built with no error (the suite's body check) |
| Stage 2: the pictures | Made | `node design/evolutions/water/render-stage2.js <out>`: a card battle in the Crystal Chamber, 3D, deviceScaleFactor 2, each form's basic card; the agent's tool places the Divepod next to its enemy and clears a stale attack rest (see §13.3's notes) |
| Stage 3: the moves, abilities and Ultimates in real time | Verified by tests | `tests/followercombat.js` "THE WATER LINE, STAGE 3" (8 checks: the data, types and INFO rows; WHIRLPOOL's pull and bites; BOLT BARRAGE's three bolts; PRESSURE JET's push; SOAKS ATTACKERS; RAIN DANCER; SONAR PING; the three Ultimates); `tests/damage.js` (the four types per element, water now covered), `tests/moves.js`, `tests/secondattacks.js`, `tests/balance.js` |
| Stage 3 in card battles | Verified by tests | `tests/cardbattle.js` "THE WATER LINE IN A BATTLE" (5 checks: WHIRLPOOL's pull on the hexes and its bites; BOLT BARRAGE on its target only; PRESSURE JET's 2 hexes; SONAR PING by rounds; the three Ultimates; the cards' words), and the checks of every card and every Ultimate (25 forms) |
| Stage 3 in 3D | Verified by tests | `tests/view3d.js` "THE WATER LINE IN 3D" (3 checks: the registry's entries; each of the nine drawn in 3D and claimed; nothing of the game's written) |
| Stage 3's pictures | Made | `node design/evolutions/water/render-stage3.js <out>`: a real card battle in the 3D game, deviceScaleFactor 2: each form's second attack, Ultimate and ability (scratchpad sheet for the owner) |
| Stage 2 in the test chamber's panel | Not checked by hand | `tests/testchamber.js` runs the panel; WATER's row not driven by a test |
| The motion | Not checked | Only still pictures were looked at |
| On an iPad | Not checked | |

## 11. Open questions
Listed in `OPEN-QUESTIONS.md`, "The water line".

## 12. History
The Hydra Stone: four rounds, each shown to the owner as a sheet (`design/evolutions/water/rounds/`, `approved-round4.jpg`). The Technician's rounds are in §2b.
1. **Round 1** (2026-11-28; `rounds/round1.jpg`): three drafts from the sketch: a flat pool, a funnel, a choppy bowl. The owner: **"Those are so bad. It should look more like the Rift Mimic and have little verticality other than its 3 spikes crystals."** *Superseded.*
2. **Round 2** (`rounds/round2.jpg`): the Rift Mimic's body flattened into a swirl, three blue spikes (shards, or cones). The owner: **"No, you're gonna have to have some little arms that are part of his form coming out. This looks too. Formal. The shards coming out of them should not be so spiky and uniform either."** *Superseded.*
3. **Round 3** (`rounds/round3.jpg`): an uneven, off-centre swirl with little water arms (stubby rim arms, or the swirl's arms rising into limbs), chunky rough-cut crystals. The owner: **"Absolutely, his arms do not come off of the ground. And there should be some foam in the middle that will make it to where the shards have separation from the middle, and make the shards just a little bit more bluer than the rest of the creature."** *Superseded.*
4. **Round 4** (2026-11-29; `approved-round4.jpg`): the arms flat on the floor, foam in the middle, the crystals in it and a little bluer: 1 stubby arms, 2 swept arms. The owner: **"2 is fine"**. *Approved (§2).*

## 13. Build plan (the owner, 2026-11-29: "Build it"; the agent's plan from a survey of the code, for the owner to see)
Each stage is one coherent change with its tests; each is reported to the owner before the next. The plan follows how BLOOM, the seventh element, was added (builds `2026-11-08i` to `2026-11-09a`: `CONVERSION.md`, `js/conversion.js`, `js/breeding.js`).

### 13.1 How an element and its three forms exist in the code (the survey, at build `2026-11-17ex`)
- **The element:** `js/config.js` `ELEMENTS` (id, label, colour; flags: BLOOM's `converted`, NO ELEMENT's `none`); `elementsFound` (the pool of every random pick: recruits, creatures, energy in packs); `elementWord`, `elementsOwned`. Lists of their own: `js/icons.js` `ICONS` and `ELEMENT_ICON` (the element chips; `tests/index.js` asks one for every element), `js/energy.js` `ENERGY_GLYPHS` and `js/energygem.js` (the energy card's mark and gem), `js/cardart.js` `CARD_ART_ELEMENTS` (card textures and emblems), `js/hdsprites.js` `HD_ELEMENTS` (the eggs), `js/cardsui.js` `_CD_EL_ORDER`, `js/infodex.js` (the INFO panel's element entry), `design/props/models/_sewer.js` (the sewer kit's energy cards).
- **Match-ups:** `js/elements.js` `getElementMultiplier` (the two triangles, ×1.75 and ×0.7; ice on core ×0.5), used on the elemental part of every typed hit (`js/damage.js` `dmgApply`) and on the whole of an untyped one (`js/helpers.js` `applyDamage`).
- **Statuses:** `js/combat.js` (`applyBurn`, `applyStun`, `applyGlitch`, `applyWeaken`; `statusTimersStep`, with a card battle's "act" and "take" parts), `js/abilities.js` `applySlow`; a form's 25% status `PRIMARY_STATUS` and `PRIMARY_STATUS_FX`; drawn in 2D in `js/draw.js` `drawNPC` (glitch, blind), with a word on the hit (`floatingTexts`). The 3D view draws no status on a creature.
- **A form:** `js/evolution.js` `EVOLUTIONS` (id, name, element, role, its hit or shot and moves, its 2D sheet); `evolutionFor` picks it by element and role, at level 8 with an energy card (`ENERGY-CARDS.md`). Beside it: `js/damage.js` `DMG_FORM` (its attacks' types), `js/cards.js` `EQUIP_FORM_SUBCLASS` (its subclass: its damage row), `js/combat.js` `PRIMARY_STATUS`, `js/elements.js` `ELEMENT_ATTACKS` (an evolved Brawler's and Technician's everyday hit, by element) and `FORM_ULTIMATES`, `js/moves.js` (second attacks), `js/techabilities.js` `TECH_ABILITIES` (a Technician's ability, by element), `js/unitinfo.js` (its INFO card), `js/game.js` (a Mage's shot drawn, by element).
- **Its 3D model:** a form's model is code in `design/evolutions/forms*.js` with a job in `design/evolutions/bake.js` (the bakers' table); `node tools/view3d.js` builds `dist/view3d.js` from them, with each line's attacks in `view3d/attacks_<element>.js`. The water models exist only as design files (`design/evolutions/water/`: forms 9931/9932, 9991, 9901 to 9903), drawn by the pictures' tools on stand-ins.
- **Its 2D sprite:** baked from the same model: `node design/evolutions/bake.js <three> img/evo <id> <cell> <half>` makes `img/evo/<id>.png` (8 facings × idle and action frames), then `crop_sheets.js` packs it (`js/evopack.js`), then `node tools/images.js` (the stamp runs it).
- **Cards:** energy cards (`js/energy.js`; dealt from `elementsFound`), the equip cards matched to an element (`js/cards.js`: three element cards a line, three auras, class kits), the card-battle cards of each form's moves (`js/cardbattle.js`, `js/cardshapes.js`; `CARD-BATTLES.md`).
- **Getting it:** recruits and creatures draw from `elementsFound`; breeding (`js/breeding.js` `breedElement`: one parent's element, or BLOOM from a TOXIC + FIRE pair once the purification has run); conversion (`js/conversion.js`); the test chamber (`?testchamber`, `TEST-CHAMBER.md`: any squad of any element with energy cards); code cards (`CODES.md`, `js/redeem.js`).
- **The pages:** `bible.html` (its numbers checked and fixed from the code by `node tests/bible.js --fix`; its words by hand), `balance.html` (`node tools/balance.js`, from the forms; `node tools/balance-trial.js` measures them).

### 13.2 Stage 1: the element (implemented, no build yet)
- **WATER in `ELEMENTS`** (`js/config.js`), its colour `#2f8cff` (the water's light of the approved models; the agent's, provisional), marked **`unfound`**: nothing makes it yet. It is not in `elementsFound` (no recruit, creature or pack energy), not drawn by `recruitElementPool` or `spawnFollowerAtCrystal` even with every element online, has no energy card (`energyElementOk`), and the battle tool and the roster filter leave it out until one of yours is water.
- **Its match-ups** (`js/elements.js` `ELEMENT_MATCHUPS_EXTRA`): water beats fire; electric and bloom beat water; each both ways at the wheel's ×1.75 and ×0.7 (§13.6, flag 1). The triangles are unchanged.
- **SOAKED** (`js/combat.js` `SOAKED`, `applySoak`): slowed (the game's slow, ×0.6) and the electric part of a hit on it ×1.25 (a plain electric hit, all of it), for 180 frames; its own timer, refreshed, never stacked; a stronger slow is kept. A form's 25% status can be `soak` (`PRIMARY_STATUS_FX.soak`: the word SOAKED), but **no form carries it yet** (stage 2). In 2D, three blue drops fall off a soaked creature.
- **BURNED, changed** (`js/combat.js` `BURN_PHYSICAL`, `js/damage.js` `dmgApply`): the tick stays; while a unit burns, the physical part of a Slashing, Piercing or Crushing hit on it does ×1.25 (inside the ×3 cap of advantages).
- Also: a water icon (`js/icons.js`, two waves under a crest; the agent's, provisional), the INFO panel's WATER entry and the wheel's words (`js/infodex.js`), the Bible's words and numbers. Tests: `tests/damage.js` "WATER, SOAKED AND THE BURN'S CHANGE" (7 checks); `tests/conversion.js`, `tests/infodex.js` and `tests/sewerkit.js` updated for the eighth element.

### 13.3 Stage 2: the three forms, their models in 3D, their everyday attacks, and their 2D look (IMPLEMENTED, no build yet)
**The owner's answers for it** (2026-11-29, question boxes): the TIDESTRIDER's water bolt is **Projectile**; the DIVEPOD's water jet is **Crushing** (the Hydra Stone's wave splash was already Crushing); the species tags (`EQUIP_FORM_SUBCLASS`): the Hydra Stone **Elemental**, the Tidestrider **Spine-legged**, the Divepod **Drone**; the match-ups both ways: **"Yes, both ways"** (§13.7, flag 1, approved).

**As built:**
- **The forms** (`js/evolution.js` `EVOLUTIONS`): `hydrastone` (HYDRA STONE, water, brawler, its hit WAVE SPLASH), `tidestrider` (TIDESTRIDER, water, sniper, its shot WATER BOLT), `divepod` (DIVEPOD, water, camper, its hit WATER JET); each a 192 px cell. Their stats are their roles' as every form's (the role's base × `EVOLVE_MULT`, tilted by the lean: Elemental +1 for the Hydra Stone, Spine-legged −1 for the Tidestrider, the Divepod 0). `DMG_FORM` (`js/damage.js`): main Crushing, Projectile, Crushing; no `alt` (an alt reads as the main until stage 3 gives their second attacks' types). `EQUIP_FORM_SUBCLASS` (`js/cards.js`) as the owner's tags. `PRIMARY_STATUS` (`js/combat.js`) `soak` for all three, at the usual 25% (the Divepod is the first Technician with one; the owner's words).
- **Their second attacks, abilities and Ultimates are LEFT OUT** until stage 3 (not the BASH stand-in: the tests hold that no current form is on BASH): no `move`, so the INFO card says it has no signature move yet; no `FORM_ULTIMATES` entry, so it is flagged "ULTIMATE · NOT DESIGNED YET" (`followerUltPending`, the existing pattern); the Divepod has no Technician ability (`TECH_ABILITIES` has none for water).
- **The everyday attacks** (`js/elements.js` `ELEMENT_ATTACKS.water`, the evolved Brawler's and Technician's hit): WAVE SPLASH, **0.55 × its attack** on the one it hits (the agent's, provisional: the ice Brawler's frost lance), and WATER JET, **0.45 × its attack** (the agent's, provisional: the Stonepetal's head); one enemy each, 1 WILL, as every element's. WATER BOLT is the Mages' shot (`js/npc.js`: 0.5 × special attack, its kind `waterbolt`). Each soaks on 25% of hits. Their INFO rows: `js/unitinfo.js` `SHOT_INFO`.
- **Their models** (`design/evolutions/forms43.js`, Nos. 949 to 951): the approved design files' code moved unchanged (`whirlpool-brawler.js` design(2), form 9932; `strider-mage.js` draft 1, form 9901; `submarine-technician.js` design(2), form 9991), each with its idle as in its draft; the jobs in `design/evolutions/bake.js` as the design files' were (`hydrastone`, `tidestrider`, `divepod`, colour `#2f8cff`); `node tools/view3d.js` builds them into `dist/view3d.js`. Their action poses are the drafts' placeholders.
- **Their 2D sheets**: baked from the models (`node design/evolutions/bake.js <three> img/evo hydrastone,tidestrider,divepod 192 2.2667`, the Divepod in 192 px too, for its rising bubbles), cropped (`crop_sheets.js`, `js/evopack.js`), `node tools/images.js`: about 1.2 MB, 0.97 MB and 0.61 MB as PNG (0.66, 0.37 and 0.34 MB as WebP), in line with the others. *Note:* lit as every sheet is (the bakers' light), the 2D Hydra Stone reads paler than its 3D look.
- **Their attacks' looks** (THE AGENT'S, PROVISIONAL: the owner sees pictures first). In 3D, `view3d/attacks_water.js` (the registry of `view3d/attacks.js`): the Hydra Stone rears and surges forward, a curl of water rises and crashes over the enemy, foam, drops, a ripple; the Tidestrider dips on its legs over its wind-up, its light rising, and the bolt is a wobbling ball of water with drops trailing it, bursting where it lands; the Divepod **turns its rear to the enemy** (the jet is from its bubble hole) and squirts an arched stream, spray and a ripple where it lands, then turns back. In 2D (`js/elements.js` `drawElementEffects` "wavesplash" and "waterjet", `js/game.js` the water shot): flat shapes in the same spirit.
- **The test chamber** (`?testchamber`, `js/testchamber.js`): its squad maker offers WATER (marked TEST ONLY, EVOLVED): a water follower is made as its form only (there is no water egg yet), its energy slots holding water cards (`js/energy.js` `energySlots` lets a test chamber follower hold its own unfound element's cards; there are none in the stock). Players still cannot get one: `elementsFound`, the recruits, packs and breeding are unchanged, and the title screen's crowd (`js/attract.js`) leaves a form of an element not found yet out. `balance.html` lists the three (their Ultimates NOT DESIGNED YET), and its coverage grid is out of 32 cells now (water's three gaps until stage 3).
- **Not in it (later stages, as planned):** the egg (`HD_ELEMENTS`) and the energy card glyph and gem (stage 4 and 5: no unevolved water follower exists yet); the card-battle cards are the forms' basic cards only.
- Tests: `tests/evolution.js`, `tests/damage.js`, `tests/view3d.js`, `tests/testchamber.js` (see §10).
- **Seen while making the pictures (not changed; for the next stage):** in the Crystal Chamber's card battle the Divepod's basic card was a walk every round, stopping two hexes short (a Technician's reach there is the 1.5-tile edge); and the Hydra Stone came to its turn with an attack rest of about 23 frames left, more than its turn's beat, so its hit landed only when the rest was cleared. Whether this is the water forms' or every form's in that layout is not checked.
- **The two oddities looked into (stage 3, 2026-11-30): both are every form's, not the water forms' data; not changed (reported to the owner).** Reproduced in the tests' sandbox with the game's whole frame (`render`), the same squad and three ants in the Crystal Chamber, each card played on the first ant:
  1. **The walk two hexes short:** the first ant stood against two walls with the Hydra Stone and another ant beside it, so its only free hexes were on its far side; the ant that came to bite the walker stepped each enemy turn onto the hex the walker was going for, and the walker went round the other way, round after round. The Hammer Slug and the Hover Shell in the Divepod's place did exactly the same (the same hexes, round by round). It is the walk's rule (MOVE NOW, ATTACK LATER, §2.39 of `CARD-BATTLES.md`) meeting a target boxed in, with the card always dropped on that one; dropped on the ant beside it, the Divepod hits at once.
  2. **The attack rest at the turn's start:** a follower's everyday hit rests 40 frames after it (`js/combat.js` `followerAttack`, `followerRest`), and that rest runs down only in the frames of its own turns: the 24-frame beat after the blow leaves 16 or 17, so its next turn's blow lands about 18 frames in (0.3 s). The Jelly Ram did exactly the same. The blow does land each turn (well inside the turn's 300 frames); the stage 2 tool's dry frames made it look longer (about 23).

**The plan, as it was written:**
- `EVOLUTIONS` entries for HYDRA STONE (brawler), TIDESTRIDER (sniper, the Mage) and DIVEPOD (camper, the Technician), with `DMG_FORM` (the wave splash Crushing, approved; the Water bolt's and the jet's types are **open**), `EQUIP_FORM_SUBCLASS` (**open**: which subclass each is; it sets what they resist), `PRIMARY_STATUS` `soak` for all three (approved), stats the other Brawlers' (approved; the Mage and Technician: their roles' as every form's, the agent's reading).
- The approved models moved from `design/evolutions/water/` into a forms file and the bakers' table (the drafts' numbers 9932, 9991, 9901 given game ids), `node tools/view3d.js`; their attacks' 3D looks in a new `view3d/attacks_water.js`, following `attacks_bloom.js`.
- Their 2D sprite sheets baked from the models (`bake.js`, `crop_sheets.js`), as every form's are.
- `ELEMENT_ATTACKS.water` (the evolved Brawler's and Technician's everyday hit), the Mage's shot drawn in 2D (`js/game.js`), their INFO cards.
- The element's own pieces it needs once a follower can be water: its egg (`HD_ELEMENTS`), and an energy card glyph and gem (`unfound` lifted from the energy rule only when stage 5 gives a way to get it).
- Needs from the owner: the numbers (the agent's, provisional, as every form's were), the damage types and subclasses above.

### 13.4 Stage 3: second attacks, abilities, Ultimates, and DIVEPOD's utility (IMPLEMENTED, no build yet)
**The owner, 2026-11-30: "Next".** The moves are the owner's option texts (§2, §2b, §2c). **Everything marked the agent's is provisional, for the owner to confirm**; each is taken from the nearest existing move's.

**The second attacks** (`js/moves.js` `MOVES`; `js/evolution.js` "THE WATER LINE'S SECOND ATTACKS AND ABILITIES"; each form's `move`/`moves`):
- **WHIRLPOOL** (the Hydra Stone's pool; **the name the agent's**): a pool of water opens round the Hydra Stone and moves with it for 2.5 s (`WHIRL.life` 150 frames): every enemy in it (2.2 tiles) that it sees is **pulled in towards it** at 0.05 tiles a frame, up to 0.9 tiles from it (STATIC VORTEX's pull, a knock's own step, so walls hold; a beetle or a boss is not pulled, `vortexPullImmune`), and **bitten while it is pulled**: 0.35 × its attack every 0.5 s, **Slashing** (the agent's), water. A Brawler's: it fires the moment an enemy is in reach, then cools down 2.75 s (GRAVITY SLAM's time). *Told apart from SHARD VORTEX:* it is the Hydra Stone's own pool round itself, a second attack, where SHARD VORTEX is the Rift Mimic's Ultimate field.
- **BOLT BARRAGE** (the Tidestrider's): three water bolts, 8 frames apart, at the nearest enemy it sees within 7 tiles, each its shot (SP.ATK × the Mages' share, 0.5: ICICLE VOLLEY's three), **Elemental** (the agent's), water; one whose enemy is down goes at the nearest one left. Wind-up 2.5 s.
- **PRESSURE JET** (the Divepod's): from its bubble hole at the nearest enemy it sees within 4 tiles: 1 × its attack, **Piercing** (the agent's), water, and the enemy **pushed back 2 tiles** ("strong": BASH's push doubled; `applyKnockback`, so a card battle moves it on its squares). Wind-up 2.5 s.
- **Their types** make water the eighth element with the four types (Slashing, Piercing, Crushing, Elemental: the owner's rule of 2026-11-13; `js/damage.js` `DMG_FORM`); the coverage grid is 32 of 32.
- **Their energy cost:** the existing rule, unchanged (`js/energy.js`: one energy card, of any element, opens a form's second attack; three its Ultimate). *The brief said "second attacks open with 2 energy cards of the element": in the code two cards open a form's EXTRA attack (a second move), which the water forms do not have; followed the code (to confirm).*

**The abilities** (always on; no chip; each a row of its form's INFO card, `js/unitinfo.js` `formAbilityInfo`):
- **SOAKS ATTACKERS** (the Hydra Stone): every enemy whose hit on it lands (**any hit: up close or a shot**, the agent's reading) is SOAKED (`SOAKED.frames`); a splash on it (`soakback`). `js/helpers.js` `applyDamage` asks `soakAttackers`.
- **RAIN DANCER** (the Tidestrider): its hits on a soaked enemy do **×1.25** (the agent's); a ring of drops on it (`raindance`). `applyDamage` asks `rainDancerMult`.
- **SONAR PING** (the Divepod): **every 8 s** (the agent's) it pings the nearest enemy it sees within 6 tiles and MARKS it with VENOM BITE's own mark: your side's next **3 hits** on it within 10 s deal **20% more** (`venomMark`; the agent's to reuse its numbers). Rings out of it and a line to the one marked (`sonarping`). In a card battle it pings as your round begins, on round 1 and every 4th (its 8 s at 2 s a round), and the mark counts by the turns.

**The Ultimates** (`js/elements.js` `FORM_ULTIMATES`, `ULT_TIDAL`, `ULT_RAIN`, `ULT_BUBBLE`):
- **TIDAL WAVE** (the Hydra Stone): WAVE MAKER's wave, one and bigger: aimed at the nearest enemy it sees within 6 tiles, every enemy 5 tiles ahead of it within ±60° that it can see takes **2 × its power** (water; a special hit, Elemental, as every Ultimate's) and is **SOAKED** (the agent's: whether it soaks was open). It throws no one back (the owner's words give no throw).
- **RAIN STORM** (the Tidestrider): for 8 s, every enemy within 12 tiles of where it is cast ("the whole fight") is SOAKED every 0.5 s. **It hurts no one** (the owner's words give it no damage: to confirm).
- **BUBBLE FLOOD** (the Divepod): for 6 s, the floor 3.5 tiles round where it is cast is flooded with bubbles: every enemy on it is slowed to 50% while it is there (WHITEOUT's slow) and SOAKED every 0.5 s. **It hurts no one** (as the owner's words).
- Each has its squad-card symbol (`js/party.js` `ULT_ICONS`: a curling wave, a cloud with rain, rising bubbles; the agent's).

**In card battles** (`js/cardshapes.js`, `js/cardults.js`, `js/cardbattle.js`; `CARD-BATTLES.md` §9 and §13; the agent's readings): WHIRLPOOL is a ring round itself that stays as STATIC VORTEX's area does (2 enemy turns), drawing the enemies in towards its square (onto the hexes next to it) and biting them as it opens and as each of its enemy turns begins; BOLT BARRAGE and PRESSURE JET take their target (the jet's push 2 hexes); TIDAL WAVE is WAVE MAKER's cone with one wave; RAIN STORM takes every enemy of the battle, a field of 4 turns; BUBBLE FLOOD is a ring round it, a field of 3 turns. The cards' words: "The 18 hexes round it · pulls them in and bites as it opens and as 2 enemy turns begin"; "Its target · 3 water bolts at it, one after another"; "Its target · pushed back 2 hexes"; the Ultimates' "A wave at an enemy within 6, 5 hexes deep · each hurt and soaked 2 turns", "Every enemy of the fight · soaked every turn, 4 turns", "The 42 hexes round it · enemies on them soaked and slowed, 3 turns".

**Their looks (THE AGENT'S, PROVISIONAL; made bigger than stage 2's to read at the battle camera)** in 3D (`view3d/attacks_water.js`) and 2D (`js/elements.js` `drawElementEffects`): WHIRLPOOL a deep blue pool round the Hydra Stone with a foam rim, three spiral arms of foam turning in, drops circling, a splash on each enemy as it bites, its body turning; TIDAL WAVE a wall of water rising across its cone, a foam crest curling over and crashing, spray and ripples where it lands, the Hydra Stone rearing and surging; SOAKS ATTACKERS water bursting over the attacker and falling on it; BOLT BARRAGE bolts bigger than its everyday one, a streak of light behind each; RAIN STORM a dark cloud over the fight, streaks of rain, splash rings, drips on each enemy, the Tidestrider rising and swaying; RAIN DANCER a ring of drops spinning down round the soaked enemy; PRESSURE JET a thick jet from its bubble hole (its rear turned, as its everyday jet) with a white core, a big burst of spray; SONAR PING rings running out over the floor and a line and a ring to the one marked; BUBBLE FLOOD a pale flooded disc, a foam rim, bubbles rising all over it, the Divepod bobbing up. The battle's field drafts (`view3d/fields.js`) have RAIN STORM and BUBBLE FLOOD too, for when the registry does not draw them.

**DIVE THROUGH (the Divepod's utility): WAITING, not built.** The map has no place made for it: the facility's water (the sewers' river and pools, `js/facilitysewers.js`) is crossed by the ice Technician's FROST PATCH bridge, and no flooded pipe exists. Building it would invent places and rules. **What the owner would need to decide:** (1) **where** it can dive (the sewers' river and pools, a new flooded pipe or duct, or the conversion area's water when it is designed); (2) **what it reaches there** that others cannot (an item, a valve or switch, a short cut for the squad, a room), since today nothing waits across or under the water for it alone; (3) **how it is used** (a chip on its squad card like the other Technicians' ways through, `TECHNICIANS.md`; or on its own when its path crosses water); (4) whether it **carries** anything or anyone (only itself, or the player across); (5) **how it is shown** (it sinks, swims under, and comes up; bubbles on the water). Its egg has no utility either until water eggs exist (stage 5).

**Tests:** `tests/followercombat.js` THE WATER LINE, STAGE 3 (8 checks), `tests/cardbattle.js` THE WATER LINE IN A BATTLE (5 checks), `tests/view3d.js` THE WATER LINE IN 3D (3 checks); the stage 2 exemptions removed where now covered (the four types per element, every Ultimate's shape and run in a battle, the INFO's moves, the balance page's "not designed yet"). Still left out until stage 4: the attack card art (`tests/cardbattle.js`, 22 pictures).

### 13.5 Stage 4: card-battle cards and energy cards (IMPLEMENTED in part, no build yet; the owner, 2026-11-30: "make quick cards")
**As built (everything drawn is THE AGENT'S, PROVISIONAL, made quickly by the other elements' own tools for the owner to see):**
- **The WATER energy card exists** (`js/energy.js`): `energyElementOk` no longer turns `unfound` away, so a water card can be held, put in a slot, taken out and saved as any element's. **None is dealt**: a pack's energy comes from `elementsFound`, which still leaves water out, so players cannot get one until stage 5.
- **Its look:** the glyph (`ENERGY_GLYPHS.water`: the element icon's crest and two waves); the 3D gem (`design/cards/energy/gems3d.js` `GEMS.water`: a clear blue drop, point up, three small drops and a ripple ring; baked by `design/cards/energy/bake.js` to `img/cards/energy_water.png`); its world (`js/energygem.js`: the deep, light shafts from the surface, its ripples, bubbles rising); the card texture (`js/cardart.js` `water()`: rows of faint waves and a few drops) and emblem (`CARD_ART_EMBLEMS.water`: a drop with a glint), in `#2f8cff`; `CARD_ART_ELEMENTS` and `_CD_EL_ORDER` (`js/cardsui.js`) take water last.
- **The card-battle cards:** nothing was missing after stage 3 (every move, Ultimate and basic card of the three forms has its shape and words: `tests/cardbattle.js` THE WATER LINE IN A BATTLE). **Still missing: the attack card art** (the bespoke picture on the card of each form's shown attack, `ATTACK-CARD-ART.md`, `CARD_BATTLE_ART`): not made (a long art pass); `tests/cardbattle.js` keeps its exemption (22 forms).
- **Not in it:** the sewer kit's energy cards (`design/props/models/_sewer.js`, a baked prop: `tests/sewerkit.js` keeps its exemption); water's equip cards (below); the egg (stage 5).
- Tests: `tests/energycards.js` WATER (1 check); `tests/cardart.js` and `tests/speciesart.js` with water's texture and emblem (twenty emblems; water's, like BLOOM's and the roly-poly's, has no approved mock to match); `tests/damage.js` (water's energy card exists, none dealt).

**The plan, as it was written:**
- The forms' moves as card-battle cards (`js/cardbattle.js` lists, `js/cardshapes.js` shapes), as every form's are.
- WATER energy cards (`js/energy.js` glyph, `js/energygem.js`, `js/cardart.js` texture and emblem, `_CD_EL_ORDER`, the sewer kit's energy card), dealt in packs only once players can get water (stage 5).
- Water's equip cards (each line has three element cards and three auras in `js/cards.js`) are **new content the owner has not given**: not built without the owner's words.

### 13.6 Stage 5: getting them, and the first water follower (NEEDS THE OWNER'S DECISION)
The owner's answer is breeding, a new quest or area, and conversion (a conversion area planned, not designed). There is no water parent, no quest and no area yet, so **nothing in the game can give the first water follower**. The smallest options, for the owner to pick (no quest or area is to be built):
1. **The test chamber** (`?testchamber`, the owner's own dev room): let its squad maker make a WATER follower (and give water energy cards there). A test and play-testing way only; players never see it. The smallest change, and it lets the owner see the forms in a real fight first.
2. **A code card** (`CODES.md`): a new code, typed on the Cards sheet, that gives a water egg or a water follower (like the Emotional Support gift). Players could have it if they know the code.
3. **A breeding rule** (`js/breeding.js`, as BLOOM's TOXIC + FIRE pair): a pair that can give water. Which pair, and its chance, is a new rule only the owner can give.
The agent suggests 1 now (for testing) and leaves the players' way (2, 3, or the conversion area) to the owner.

**Answered by the owner, 2026-11-29:** the first water followers come from **a code card** (`CODES.md`) that gives **a water egg**; the code word is **"WATER"** ("Water is good"). Designed, not built: it is stage 5. (1, the test chamber, is built with stage 2 for testing only.) A water egg needs the egg's sprite (`HD_ELEMENTS`) and water energy (stage 4) first.

### 13.7 Flags: what changes existing rules beyond the approved design
1. **The match-ups both ways.** The owner said water is "strong against Fire" and "weak against Electric and Bloom". The game's wheel reads each pair both ways (the one beaten hits back for ×0.7), so stage 1 makes **fire hit water for ×0.7, and electric and bloom hit water for ×1.75**. For BLOOM this is a change: it was ×1 against every element and now beats water. **Approved by the owner, 2026-11-29: "Yes, both ways".**
2. **BURNED's change reaches every burn**, not only water's: every fire form that burns (the Ember Hood, the Quillstone, EMBER SLASH, fire bombs, Cinderbrand, burning ground) now also makes physical hits on the burned creature do more. Approved by the owner ("Keep both"); the amount is the agent's.
3. **SOAKED's electric extra stacks with the match-up**: an electric hit on a soaked water creature is ×1.75 × 1.25, inside the ×3 cap.
4. Nothing else changes for players: no recruit, creature or card is water until stage 5.
