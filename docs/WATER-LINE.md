# Water: the water line of followers

- **Status:** **Designed**, as the owner's words, 2026-11-29: the line's name (Water), the water Brawler's name (HYDRA STONE), its 3D look, its everyday hit (a wave splash, Crushing, carrying the new status SOAKED), its second attack (a pool that pulls enemies in, hitting them), its stats (the other Brawlers'), its ability (Soaks attackers), its Ultimate (Tidal wave), how it is got (breeding, a quest or area, conversion; a conversion area planned); and a change to BURNED (extra damage from physical attacks); and **the water Technician's 3D look** (approved 2026-11-29, §2b); and **the water Mage's 3D look** and its everyday shot, status and Ultimate (approved 2026-11-29, §2c). **Nothing is built:** the game has no water element, no water follower and no water model (neither the Brawler's, the Technician's nor the Mage's). Everything else about the line is an **open question** (§11).
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-11-29
- **Branch/build context:** branch `claude/water-brawler-look`, from `main` at build `2026-11-17ek`; docs and design files only, no build.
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
- Nothing goes into the game, `dist/` or the tests until the owner asks.

## 5. Optional / future ideas
None approved.

## 6. Dependencies and affected systems
- Art: `design/evolutions/water/` (the model code, the sketch, the approved sheet, the earlier rounds' sheets in `rounds/`, and `render.js`, the tool that made the pictures). The Technician: `submarine-technician.js`, `render-technician.js`, `technician-sketch.jpg`, `approved-technician.jpg`, `rounds/technician-round1.jpg` to `technician-round5.jpg`. The Mage: `strider-mage.js`, `render-mage.js`, `mage-sketch.jpg`, `approved-mage.jpg`.
- When built: the forms' model kit (`design/evolutions/forms*.js`), the bakers' table (`design/evolutions/bake.js`), the 3D view (`tools/view3d.js`), the evolutions table (`js/evolution.js`), and whatever the water element's rules touch.

## 7. Edge cases and failure behavior
Not applicable until it is built.

## 8. Acceptance criteria
- [ ] The owner sees it in the game and confirms it matches the approved sheet.

## 9. Implementation notes
None in the game. The design file adds two numbered forms (9931, 9932) and two jobs (`waterX1`, `waterX2`) only inside the pictures' served copy of `dist/view3d.js` (`render.js`); those numbers and ids are the drafts' own, not reserved in the game. In the pictures the draft stands as a Brawler whose 2D stand-in is the Quillstone's sheet, on the ice element (there is no water element). The Technician's file adds form 9991 and job `waterZ1` the same way (`render-technician.js`), drawn on the same stand-in. The Mage's file adds forms 9901-9903 and jobs `waterM1` to `waterM3` (`render-mage.js`), drawn as a follower whose 2D stand-in is the Rimestar's.

## 10. Verification record

| Check | Result | Evidence / notes |
|---|---|---|
| The pictures | Made | `node design/evolutions/water/render.js <out>`: a real card battle in the Crystal Chamber (3D view, deviceScaleFactor 2), the draft beside the Rift Mimic; the close 3/4 view |
| The Technician's pictures | Made | `node design/evolutions/water/render-technician.js <out>`: the same card battle, beside the Hover Shell; front, side and legs views (re-run from the repo's file, 2026-11-29, no page errors) |
| The Mage's pictures | Made | `node design/evolutions/water/render-mage.js <out>`: the same card battle, beside the Rimestar; 3/4 and front views (re-run from the repo's file, 2026-11-29) |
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
