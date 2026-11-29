# Water: the water line of followers

- **Status:** **Designed**, as the owner's words, 2026-11-29: the line's name (Water), the water Brawler's name (HYDRA STONE), its 3D look, its everyday hit (a wave splash, Crushing, carrying the new status SOAKED), its second attack (a pool that pulls enemies in, hitting them), its stats (the other Brawlers'), its ability (Soaks attackers), its Ultimate (Tidal wave), how it is got (breeding, a quest or area, conversion; a conversion area planned); and a change to BURNED (extra damage from physical attacks). **Nothing is built:** the game has no water element, no water follower and no water model. Everything else about the line is an **open question** (§11).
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

## 3. Must-have requirements (for when it is built)
- [ ] The water Brawler looks as in §2 in the 3D view, beside the other Brawlers at their scale.
- [ ] Its everyday hit is a wave splash doing Crushing damage that soaks on 25% of hits (slowed, extra damage from electric); its second attack pulls enemies to it and hits them as they are pulled; its stats are the other Brawlers'.
- [ ] Its arms never leave the floor; its crystals rise from the foam; the crystals read bluer than the body, and not as core's colour.

## 4. Non-goals
- Anything beyond what §2 records: its rules, stats, moves, the other forms and how it is got are not designed (§11).
- Nothing goes into the game, `dist/` or the tests until the owner asks.

## 5. Optional / future ideas
None approved.

## 6. Dependencies and affected systems
- Art: `design/evolutions/water/` (the model code, the sketch, the approved sheet, the earlier rounds' sheets in `rounds/`, and `render.js`, the tool that made the pictures).
- When built: the forms' model kit (`design/evolutions/forms*.js`), the bakers' table (`design/evolutions/bake.js`), the 3D view (`tools/view3d.js`), the evolutions table (`js/evolution.js`), and whatever the water element's rules touch.

## 7. Edge cases and failure behavior
Not applicable until it is built.

## 8. Acceptance criteria
- [ ] The owner sees it in the game and confirms it matches the approved sheet.

## 9. Implementation notes
None in the game. The design file adds two numbered forms (9931, 9932) and two jobs (`waterX1`, `waterX2`) only inside the pictures' served copy of `dist/view3d.js` (`render.js`); those numbers and ids are the drafts' own, not reserved in the game. In the pictures the draft stands as a Brawler whose 2D stand-in is the Quillstone's sheet, on the ice element (there is no water element).

## 10. Verification record

| Check | Result | Evidence / notes |
|---|---|---|
| The pictures | Made | `node design/evolutions/water/render.js <out>`: a real card battle in the Crystal Chamber (3D view, deviceScaleFactor 2), the draft beside the Rift Mimic; the close 3/4 view |
| The motion | Not checked | Only still pictures were looked at |
| On an iPad | Not checked | |

## 11. Open questions
Listed in `OPEN-QUESTIONS.md`, "The water line".

## 12. History
Four rounds, each shown to the owner as a sheet (`design/evolutions/water/rounds/`, `approved-round4.jpg`):
1. **Round 1** (2026-11-28; `rounds/round1.jpg`): three drafts from the sketch: a flat pool, a funnel, a choppy bowl. The owner: **"Those are so bad. It should look more like the Rift Mimic and have little verticality other than its 3 spikes crystals."** *Superseded.*
2. **Round 2** (`rounds/round2.jpg`): the Rift Mimic's body flattened into a swirl, three blue spikes (shards, or cones). The owner: **"No, you're gonna have to have some little arms that are part of his form coming out. This looks too. Formal. The shards coming out of them should not be so spiky and uniform either."** *Superseded.*
3. **Round 3** (`rounds/round3.jpg`): an uneven, off-centre swirl with little water arms (stubby rim arms, or the swirl's arms rising into limbs), chunky rough-cut crystals. The owner: **"Absolutely, his arms do not come off of the ground. And there should be some foam in the middle that will make it to where the shards have separation from the middle, and make the shards just a little bit more bluer than the rest of the creature."** *Superseded.*
4. **Round 4** (2026-11-29; `approved-round4.jpg`): the arms flat on the floor, foam in the middle, the crystals in it and a little bluer: 1 stubby arms, 2 swept arms. The owner: **"2 is fine"**. *Approved (§2).*
