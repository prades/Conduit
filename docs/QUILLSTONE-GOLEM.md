# QUILLSTONE as a GOLEM, in basalt

- **Status:** **Implemented**, build `2026-11-17ur` on the branch `claude/sharp-meitner-whvn59` (the owner, 2026-12-25; what was checked is in `CHANGELOG.md`). Its id stays `quillstone` (saves keep it), its element fire, its class Brawler. **Its species is GOLEM** (it was SPINE-LEGGED). **No move, ability or Ultimate changed.**
- **Pictures:** `../design/evolutions/quillstone/rounds/round1.jpg` (the drafts as the owner saw them: the black gem as it was, then A, B and C in the game's 3D view).

## 1. The owner's words, in order (2026-12-25)
1. **"Let's look into quillstone should be a golem"**.
2. By question boxes, each naming QUILLSTONE: what changes, **"QUILLSTONE: species only"**; of a new body shape, **"No look change"**; of what it is made of, **"QUILLSTONE: dark basalt, red crystals"**; of its quills, **"Texture changes ok, could make it less robot looking"**.
3. While the first drafts were made: **"Dark body"**.
4. Of the drafts (`round1.jpg`), by question boxes: **"QUILLSTONE: C"**; of its two front spikes, **"QUILLSTONE: keep stone spikes"**.

## 2. The species (`js/cards.js` `EQUIP_FORM_SUBCLASS`, `js/dicecore.js` `DICE_FORM_FAMILY`)
Everything a species decides follows GOLEM's rules as they are, the same as the five GOLEMs before it (Igloo Skater, Adobe, Hydra Stone, Rotshard, Stonepetal; `DICE-CORE.md`):
- **Its die:** the GOLEM's stone d6 and its kit (`DICE-SPECIES-KITS.md`: LOOSE BRICK, HALF BURIED, GROUND SWELL, NEW COURSE, STANDING ORDER in ANCHOR's place, CARVED IN). It rolled the spine-leg d8 before.
- **What hurts it** (`js/damage.js` `DMG_SUBCLASS`): GOLEM's row, weak to Crushing and Earthquake, resisting Piercing and Projectile (the owner's, 2026-12-25: "GOLEM: cracked by force"). As SPINE-LEGGED it was weak to the same two, resisting Slashing and Piercing. From the merge till that answer GOLEM had the Elementals' row (weak to Earthquake and Projectile), provisional.
- **Its lean** (`COMBAT.md` §7.7, `js/damage.js` `dmgLean`): GOLEM's +1 (ATK ×0.9, SP.ATK ×1.1), kept by the owner 2026-12-25 ("GOLEM: +1 toward SP.ATK"). It was −1 (ATK ×1.1, SP.ATK ×0.9). Its overall damage moves little (a lean moves stat from one side to the other); the share of its hits that is elemental grows.
- **In a card battle:** SPINE-LEGGED's extra Instinct tick for a block that holds (`INSTINCT-BATTLES.md` §5b, §9.45) no longer applies to it. GOLEM's trait since 2026-12-25 is SETTLED WEIGHT: a push or a pull moves it 1 hex less (§5b).
- **Its species cards:** it wears GOLEM's, and there is no GOLEM card (the owner, 2026-12-25: "GOLEM: none for now"). The four SPINE-LEGGED cards (CHITIN SCALE, BARNACLE BRACER, PINCER CLAMP, TIDE SHELL) no longer fit it: on a saved QUILLSTONE wearing one, the game takes it off, as it does any card that stops fitting (`js/cards.js` `equipTick`, `equipValid`).
- **The robots:** a robot's QUILLSTONE (TOASTY's, `js/circuit.js`) reads the same tables, so it is a GOLEM too; nothing of the robots' own changed.
- The roster's species tag, filter and group, the species layer on its card frame and the catalog read the table, so they say GOLEM.

## 3. The look (`../design/evolutions/forms15.js` No. 958; No. 927 before it)
- **Unchanged:** No. 927's shape (the low, eight-sided cut gem crawling on hidden feet), the red quills where they were, its two front spikes in the body's own colour, and every move as the game plays it (the dive, QUILL BURST, EMBER SLASH, QUILLSTORM).
- **Its body is dull dark basalt:** charcoal stone, rough and matte, with a coarse grain of pits and specks; its facets knocked a little out of true, so it is no longer a perfect machined shape; no pale lines along its edges (what made it look like a robot). The two front spikes are the same stone.
- **Its quills are deep red crystals,** with a sheen (they were orange-red shards).
- **The 2D sheet** (`img/evo/quillstone.png`, baked by `design/evolutions/bake.js`, cropped by `crop_sheets.js`; what the roster's picture is drawn from): the baker's studio light is brighter than the game's, so the stone is darkened there (`_basaltGem`, `bakeDark`) to read as dark as the 3D body. Its catalog picture was taken again (`node tools/catalogshots.js form:quillstone`).

## 4. The agent's, provisional
The stone's colour (`#3d3a37`), its grain, how far the facets are moved, the crystals' red and sheen, the baker's darkening (×0.3).

## 5. Open, for the owner
- **GOLEM's own rules: answered 2026-12-25** by interview (`OPEN-QUESTIONS.md`): its row "cracked by force", its lean kept, SETTLED WEIGHT its trait, no GOLEM card for now, all six kept.
- **Its attack card picture: redrawn in basalt**, approved and built 2026-12-25 (the owner: "QUILLSTONE: redraw the card", then of the draft "QUILLSTONE: yes, use it"; `ATTACK-CARD-ART.md` §4). The stone darkened and the fire's lights turned down for this card only are the agent's.
- **GOLEM's look on cards: draft B, basalt**, built 2026-12-25 (the owner: "GOLEM: B, basalt"; `../design/cards/golem/sheet.jpg`): a cracked-boulder emblem and a warm basalt grey `#aaa39b` (`js/cardart.js`). Its texture is **ancient fitted stonework** (giant many-sided blocks notched into each other with no mortar, a few worn carvings: a spiral, a stepped fret, a zigzag serpent), **baked as real stone**: a relief with chips, dents, grain, weather stains, lichen and moss, lit by one low sun (`../design/cards/golem/bake_stone.js` makes `stone.jpg` and `js/golemstone.js`; in the game: `ingame.jpg`). It lies UNDER a follower's element and class layers at 50% (`CARD_ART.speciesUnder`), where the other species' drawings lie over them at 38%. The fourth texture made that day. The owner, of draft B's basalt columns: "kind of looks like dragon scales at that point, or scales. I don't like it. Make it look more like brick."; of the plain brick wall after them (`brick.jpg`): "make it look like ancient brick, like big giant bricks put together irregularly, like Machu Picchu [...] ancient relics, stuff like that. This looks like freaking the middle of a Chicago alleyway". Of the same stonework drawn flat (`ancient.jpg`): "give it more real texture. Dude, it looks like a cartoon." The carvings, the light and the 50% are the agent's, provisional.
