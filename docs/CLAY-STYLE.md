# The clay style and the player character (design sheet)

- **Status:** **Designed in part, nothing built.** A design sheet only: the game's cube and its followers keep their look until the owner says otherwise (the owner, 2026-12-18: "Player: design sheet only").
- **Branch/build:** written on `claude/element-chart` after build `2026-11-17kn`. No code changed.
- **Source:** the owner's brief, pasted 2026-12-18 ("Claude Character Design Prompt": Play-Doh clay, CRT screen robot features, water-and-glass crystal accessories, a five-part production spec), and the interview the same day (§0).
- **What is the owner's and what is the agent's.** Every line marked **(owner)** is an answer of the owner's. Every number, colour, polycount, map size, name and file rule marked **(proposed)** is the agent's, written to make the sheet usable by a modeller, and stands until the owner changes it.

## 0. The owner's answers (2026-12-18)

| Asked | The owner |
|---|---|
| Who the style is for | "Clay+CRT: Conduit's robots", then "It's the player character" |
| Where the sheet lives | "Clay+CRT: both" (this file, and a shareable page) |
| The player's body | "Player: the cube, in clay": the same floating cube, its screen and its four hanging cables, in soft rounded clay |
| The player's clay | "Player: beige all over" |
| Where glass and water go | "The idea is to have all the followers have this Play-Doh style and it's going to incorporate other accessories that could be seen as realistic, such as glass and plastic crystals and water" |
| Into the game? | "Player: design sheet only" |
| The sheet's layout | "Style rules, then the player" |
| The player's real accessory | "Player: glass screen" (not the water cables, a crystal on top or plastic buttons) |
| The player's faces | "Player: today's two green dashes" (not happy/alert/sleep, not hurt/battle) |
| The player's personality | "Player: quiet and curious" |
| The player's height (later the same day) | "somewhere along the lines, the main character, or the player character, became really short. I like him to have a little bit more of a body under the monitor part. No new features, just a solid flat like base part that has no grooves and isn't a separate section of the body. It's all one piece." Then: "Player base: sheet only", "Player base: about a third" |

**The first look (2026-12-18):** `../design/clay/player-clay-v1.jpg`, three views (three-quarter, front, its right side), rendered with three.js from `../design/clay/player-clay-v1.html`; a draft to look at, not the game's model.

**The second look (2026-12-18):** the owner: "The current model 3D render doesn't look clay enough. I was hoping for sort of abstract sort of look." Three drafts, `../design/clay/player-clay-v2-abc.jpg` (A handmade, B soft abstract, C sculpted; made by `player-clay-v2-abc.html`). The owner: "Player: mix of them", then "Player body: C's", "Player screen: C's frame", "Player cables: C's": **the sculpted look, clay pressed into flat cut planes, with a chunky faceted clay frame round the glass screen and straight faceted cables.** The surface: "It looks like you're not really doing a great job with it but I do like the direction there's a few things I'd like to touch up on your design right now and send it". **Waiting for the owner's touched-up picture.**

**The third look (2026-12-18), the style the owner chose:** the owner sent a photo of a child's Play-Doh robot (`../design/clay/reference-playdoh-robot.jpg`): "Like I want this style". It supersedes the second look's surface: **smooth, soft, matte Play-Doh pressed into simple shapes (flat slabs, rolled snakes, small balls), each piece a solid colour, faint fingerprints, soft rounded edges.** Drawn as `../design/clay/player-clay-v3-playdoh.jpg` (`player-clay-v3-playdoh.html`): the one-piece body, a slab frame pressed on, a dark pane, the green dashes as two rolled pills under thin glass, a slab vent with three rolled lines, four rolled-snake cables. Two colourings side by side, the beige chosen earlier (left) and the photo's yellow, blue and teal (right); the owner: "Player colour: beige (left)". **This is the player's look on this sheet: the Play-Doh style, in beige.**

**The fourth look (2026-12-18):** the owner: "He needs like a disk tray on the right of his body under his monitor, and the cables should be gray, and the monitor should kind of have like a bubble sort of look, but very minute." Drawn as `../design/clay/player-clay-v4.jpg` (`player-clay-v4.html`): **a disk tray** pressed on the front, under the monitor (a light slab with a slot); first drawn on the right, then (the owner: "I was thinking the disk tray would be directly under the monitor") centred, directly under it; then (the owner: "and still one on the right directly under the monitor") **on the right, right up under the monitor, its right edge in line with the frame's**; its slot no longer black but the tray's own light beige (the owner: "the disk tray doesn't need to be black. It needs to be the same off-color beige"); **grey cables** (`#8F9296`, **proposed**); **the screen very slightly domed**, a bubble (the agent's: 0.045 units at the middle).

**The fifth look (2026-12-18), the surface:** the owner sent two photos of real clay robots and asked what could not be copied, then: "I don't want you to change the geometry of the character much. I want you to make it look like a tactile piece of molded clay that has that rooted real-life texture." Drawn as `../design/clay/player-clay-v5-tactile.jpg` (`player-clay-v5-tactile.html`, three.js r128 with its own post-processing add-ons): **the shape unchanged**; each piece a little uneven, pressed pieces flared where they meet the body; the clay's colour mottled, with a fine grain, soft dents, faint fingerprints, hairline scratches and specks of dust and lint; a satin sheen; contact shadows in the creases; a close camera with the background out of focus, like a photo of a figure on a table. These are the agent's choices for the owner's direction; the game's 3D view on an iPad could have the shapes and the maps, not the out-of-focus camera or the full light.

**The fifth look approved (2026-12-18):** "This is honestly correct. I mean, I would like it a little bit more abstract, but if you want to make it more streamlined and set it up a process for each of the different followers, I would okay this one." So `player-clay-v5-tactile.jpg` is the player's approved look, and the owner leans **a little more abstract** (rounder, simpler, fewer small parts); the process for the followers is §8.

## 1. The style rules (every follower and the player)

**The rule (owner):** every follower and the player are made of Play-Doh-like clay, with accessories that look real: glass, plastic crystals and water. The clay is soft and hand-made; the accessories are hard, clean and physically lit, and the contrast between them is the look.

### 1.1 Clay (the body)
- Soft, rounded forms; no sharp edges anywhere on clay. Every edge is rounded at least 8% of the part's smallest side **(proposed)**.
- Faint hand-made marks: thumb dents, a seam where two pieces were pressed together, a little unevenness. Subtle, never dirty **(proposed)**.
- Matte, slightly waxy: roughness 0.55 to 0.75 (owner's brief), a soft light through thin parts (subsurface scattering) **(proposed: SSS radius about 2 mm in the clay's own colour, weight 0.15)**.
- A follower's clay colour comes from its own design, decided in its interview (AGENTS.md: "A new creature starts with a deep interview").

### 1.2 The real accessories
| Material | Look | Physical values |
|---|---|---|
| Glass (owner) | Clear, thin, sharp reflections, light bending through it | IOR about 1.5 (owner's brief); roughness 0.0 to 0.05 **(proposed)** |
| Plastic crystal (owner) | Like cut acrylic: clear or tinted, slightly softer highlights than glass, faint cloudiness inside | IOR about 1.49; roughness 0.05 to 0.15 **(proposed)** |
| Water (owner) | Inside glass or plastic only, moving gently, catching light (caustics) | IOR about 1.33 (owner's brief); a thin meniscus where it meets the glass **(proposed)** |

- **Which accessory each follower wears is decided in its own interview** (open: §7). None are assigned here.
- Accessories never deform: when the clay squashes and stretches, they ride along rigidly (§5.2).

### 1.3 CRT parts (where a design has a screen)
From the owner's brief: curved glass, scanlines, phosphor glow, a beige bezel, chunky buttons. On the player, only the screen is approved (§3); buttons are not (owner: "Player: glass screen" alone).

## 2. The player: concept brief

| | |
|---|---|
| **Name** | The player; "the cube" in the game's documents. No new name was asked or given. |
| **Role** | The player character: it leads the squad and is what you move. |
| **Personality (owner)** | Quiet and curious. It says nothing. It peeks, looks around and tilts; its face does the talking. |
| **Silhouette hook** | A floating box with a raked screen in front and four cables hanging underneath, never touching the floor. The same outline the game's cube has today (`design/evolutions/forms29.js` No. 814). |
| **What changes from today's cube** | Black armour becomes beige clay (owner); the screen becomes real curved glass (owner); a taller body: a solid base under the monitor part, about a third of its height, flat, with no grooves, all one piece with it (owner). Kept: the floating, the screen's place and rake, the two green dash eyes, the four cables, the vent on its right side. |

### 2.1 Palette (hex values proposed; the colours named by the owner)
| Material | Part | Hex |
|---|---|---|
| Clay, beige (owner) | Body | `#D8C7A1` **(proposed)** |
| Clay, beige, light | Bezel round the screen, top plate | `#E8DCBC` **(proposed)** |
| Clay, beige, dark | Cable sockets, vent | `#B49F78` **(proposed)** |
| Clay, grey (owner: "the cables should be gray") | The four cables | `#8F9296` **(proposed)** |
| CRT screen, off | Behind the glass | `#0B1410` **(proposed)** |
| CRT phosphor (owner: today's green) | The two dash eyes | `#00FF88` (the game's cube today: `0x00ff88`) |
| Glass (owner) | The screen's curved front | clear, tint `#E9F6F2` at 5% **(proposed)** |
| Vent smoke | The puff from its right side | `#EDE8DC` at 60% **(proposed)** |

### 2.2 The CRT face states
| State | Status | Look |
|---|---|---|
| **Calm (idle)** | **Approved (owner)** | Two green horizontal dashes, side by side, slightly below the middle, as the game's cube has them. Phosphor glow, light scanlines. |
| Happy | **Open** (§7) | The owner's brief asks for it; the owner did not pick one in the interview. |
| Alert / glitch | **Open** (§7) | Same. (The game already has an angry cube, red dashes slanted, No. 815; not adopted here.) |
| Sleep | **Open** (§7) | Same. |

The brief asks for four or more states. Only one is approved, so this sheet is short of the brief until the owner picks the rest.

## 3. Orthographics and proportions

- **Head-to-body ratio:** does not apply. The player is one block with no head (owner: "the cube"). The matching measure is the screen on the front face: **78% of the width, 68% of the height**, raked back, as the game's model has it.
- **Size:** the monitor part is the game's model (`forms29.js` `_playerHD`): 1.5 wide × 1.22 tall × 1.3 deep in game units.
- **The base (owner, 2026-12-18):** a solid base under the monitor part, about a third of its height (0.41 units), the same width and depth. Flat, with no grooves or seams, and not a separate section: the monitor and the base are one piece of clay. The whole body is 1.5 × 1.63 × 1.3.
- **Floating:** the monitor stays where the game has it (its centre 1.75 above the floor), so the body's underside is 0.73 above the floor. The cables hang 0.5 below the base and still never touch the floor (0.23 clear) **(proposed)**.
- **Metric (proposed):** 1 game unit = 0.4 m. That makes the body 60 × 65 × 52 cm and its top 0.95 m off the ground.
- **Turnarounds to draw (proposed):** front, three-quarter front, side (from its right, the vent side), back, top. Neutral pose: floating, level, cables hanging straight.
- **Attachments:**
  - Screen glass: a separate rigid part, seated in the bezel.
  - Cables: four sockets under the base, at ±22% of the width and ±20% of the depth.
  - Vent: on the right flank, a little forward of the middle.
  - Accessories never sink into the clay. They sit in a clay socket or lip **(proposed)**.

## 4. Materials and shaders

| Part | Production shader (proposed) | In the game today (three.js r128, iPad) (proposed) |
|---|---|---|
| Clay body | Base `#D8C7A1`, roughness 0.65, SSS weight 0.15 (2 mm), a fingerprint/dent normal at 10% strength, no metalness | `MeshStandardMaterial`, roughness 0.65, the dent normal map; no SSS (a slight warm rim light in its place) |
| Screen glass | IOR 1.5, transmission 1, roughness 0.02, a slight outward bulge (the CRT curve), a thin fresnel reflection of the room | The see-through glass the eggs use (`forms29.js` `_pGlass2`: transparent, low roughness, an environment map). r128's `ior` only sets how strong the reflections are, and its `transmission` does not bend what is behind the glass, so the bend of light is not drawn. |
| CRT screen (under the glass) | Emissive phosphor `#00FF88` for the eyes, scanlines every 1/240 of the screen height at 15% darkening, a soft bloom, a faint vignette | An emissive texture with the scanlines baked in, on a material that does not take the room's light (as the eyes use today); no real bloom |
| Cables | Grey clay (owner), roughness 0.7 | The same as the body |
| Water and plastic (followers) | §1.2 values; caustics by a light-projection pass | Faked: a moving caustic texture where the light falls **(the agent's guess at the cost on an old iPad is untested)** |

## 5. Topology, rigging and deformation

### 5.1 Polycounts (proposed)
| Version | Triangles |
|---|---|
| In the game (iPad) | ≤ 3,000 (the body ≤ 1,800, the screen and glass ≤ 400, the four cables ≤ 800) |
| Close-ups, cards, the catalog | ≤ 15,000 |
| Hero render | No cap; subdivided from the close-up mesh |

Clay is quads with even edge flow, so the rounded corners hold under squash. The glass is a separate closed shell with real thickness.

### 5.2 Deformation (proposed, after the owner's brief: clay squashes, glass does not)
- **Body (the monitor part and the base, one mesh):** squash and stretch on one scale joint, volume kept (squash 0.9 in height means 1.05 in width and depth). Used for its float and for a "curious" tilt-and-peek (owner: quiet and curious).
- **Screen glass:** rigid. Parented to the body's un-squashed frame, so it never bends.
- **Cables:** four chains of four joints each, swaying as the game's do today. No physics in the game.

### 5.3 Skeleton (proposed)
`root` > `float` > `body` (scale for squash) > `screen` (rigid), `vent`, `cable_[fl|fr|bl|br]_01..04`.

### 5.4 The face rig (proposed)
The face is a texture, not geometry: an atlas of face states (2 × 2 to start, one cell per state). A UV offset per state picks the cell, and a material value sets the glow. Blinking is the dashes' height scaled to 0.1 for 80 ms. Only the calm cell is approved (§2.2), so the atlas holds one face until the owner picks more.

## 6. Textures and export (proposed)

- **Maps:** base colour, roughness, normal (the clay dents), emissive (the face atlas), and an opacity/transmission mask for the glass. Metalness is not needed (nothing on the player is metal).
- **Sizes:** in the game, one 1K set for the body and cables and a 512 face atlas. Close-ups use 2K. Hero renders use 4K. No UDIMs: the player is a single small object.
- **Texel density:** about 512 px per metre at 1K in the game; 1,024 px per metre for close-ups.
- **Names:** `player_clay_<map>_<size>.png` (for example `player_clay_basecolor_1k.png`), `player_face_atlas_512.png`.
- **Export:** glTF 2.0 (`.glb`): Y up, metres, scale 1, the skeleton of §5.3, the face cells as a texture transform. FBX only if a tool needs it.
- **The game's own path:** the game does not load model files. Its models are written in code (`design/evolutions/*.js`) and baked to pictures by `design/evolutions/bake.js`. Bringing this sheet into the game means writing it as a code model, after the owner says so (§0: design sheet only).

## 7. Open questions

1. **The player's other faces:** happy, alert/glitch, sleep (the brief asks for four or more; only calm is approved).
2. **Which real accessory each follower wears** (glass, plastic crystal, water): one follower at a time, in its own interview.
3. **Do the followers become clay in the game, and when?** The owner's intent is that they all have this style; the player stays a design sheet for now.
4. **Chunky CRT buttons** (in the brief) are not on the player; keep them for followers with a screen, or drop them?
5. **The cube's class gear** (the Gambler's shirt and sunglasses, the spider mech, the lab coat; `forms30.js`): clay too, or real materials like the accessories?
6. **Every (proposed) value above:** the hex codes, the metric scale, the polycounts, the map sizes.
7. **How abstract** (the owner: "a little bit more abstract"): `clayify.js --abstract` (0 to 1) sets it; 0.5 is the agent's starting point, to be chosen by the owner on the first followers.

## 8. The process for each follower (the owner, 2026-12-18: "set it up a process for each of the different followers")

**The tool:** `node design/clay/clayify.js <three-dir> <ids> [--abstract=0.5] [--front] [--turn=0]` (`<three-dir>`: an unpacked three@0.128.0 package, as `design/evolutions/bake.js` asks for; `<ids>`: bake.js's job ids, such as `dustjaw,adobe`, or form numbers). It loads the follower's **own approved model** (`design/evolutions/forms*.js`, as the game's sheets are baked) and draws it in the player's approved studio (`player-clay-v5-tactile`): the grey board table, the window light, the contact shadows and the shallow focus. Writes `design/clay/followers/<id>-clay.jpg` (a 3/4 view; with `--front` also `<id>-clay-front.jpg`). About 5 seconds a follower. A design picture only: the game is not changed.

**What it does to a model (the agent's rules, proposed; no new shapes):**
- Every solid part becomes clay with the player's maps (mottling, dust, grain, fingerprints, satin), in the part's own colour; a colour painted on as a picture is averaged, per-point colours are kept; the near-black metals are lifted to a mid clay (no clay is black).
- Glowing parts stay lit, as painted beads (the player's eyes do); halos, edge lines, sprites and floor pools are left out.
- Crystals and see-through parts become the real accessory: clear plastic crystal (§1.2). Glass and water as such wait for each follower's interview.
- Every part is pushed a little out of true by one smooth field, so parts that touch stay touching; plain boxes are rebuilt as rounded clay blocks; coarse round parts are smoothed.
- `--abstract` (0 to 1): more rounding, more wobble, and the smallest bits (bolts, rivets, trims) left out.

**The steps, one follower at a time:**
1. **Draft:** run the tool on the follower; send the picture.
2. **Interview** (AGENTS.md: name the follower in every question and every option): its clay colours, how abstract, which parts are the real accessory (glass, plastic crystal or water) and which are clay, and anything that reads wrong in clay.
3. **Touch-ups:** written in §8.1 and in `claypass.js`'s TOUCH table (the clay pass itself, shared with the game's `?clay`, §9; `clayify.js` is the picture tool around it) (one entry per follower), so a re-run gives the same picture. What the table can say so far: `abstract` (the follower's own setting); `tube` (a body made of rings, such as DUSTJAW's: every ring one `width`, the trunk `longer`); `lumps` (0 to 1: rocks and clods knobbly and uneven). From abstract 0.7 up the tool also smooths fine ridges and painted stripes away and turns faceted rocks into lumps. `--list` prints every part of a follower's model (colour, size), to name parts in a touch-up. When the owner changes a follower's shape (ADOBE was the first), the follower gets its own builder in `clayify.js` (`build` in TOUCH), drawn in the same clay; its game model is not changed.
4. **Approval:** the owner's words and the picture's name in §8.1; a follower is "approved in clay" only then.
5. In the game: not yet (open question 3).

**First drafts (2026-12-18, `--abstract=0.5`, nothing approved):** DUSTJAW, ADOBE, HYDRA STONE, the CORAL CRAB: `../design/clay/followers/first-four.jpg`. Seen: the worm and ADOBE read as clay; the CORAL CRAB's crystals are pink plastic; the HYDRA STONE lies low and wide, so it is drawn small.

### 8.1 Per follower

| Follower | Picture | Touch-ups | Status |
|---|---|---|---|
| The player (the cube) | `player-clay-v5-tactile.jpg` | made by hand (`player-clay-v5-tactile.html`), not by the tool | **Approved** (2026-12-18) |
| The player (the cube), the second look | `player-clay-v6-draft.jpg` (its third draft), `player-clay-v6-cables.gif` (the creep, second draft's length), `player-clay-v6-ingame.png` (in the game) | The owner (2026-12-18): "The player character should float higher and the cables should be square wave shaped that animate in that fashion and the screen should be more convincing"; "Too squiggly. They should have a slow creep and wider wavelengths"; "Shorter cables"; "Clay cube: approved"; then "Make sure it floats high off the ground". Built by `claypass.js` `playerClay`: it floats 0.9 higher than the fifth look (first 0.45; doubled when in the game's high camera the float hardly showed); four short cables (about 0.55 long), each a square wave sideways (steps 0.1 each side, one wave 0.9 long, corners rounded), the steps creeping down at 0.09 a second (a wave about 10 s), each cable a quarter wave behind the last; the screen a CRT's: a dark recess round the glass, a dim green phosphor glow with scanlines and grain, darker to its corners, the eyes' glow on the glass, a deeper bulge of glass with a window's reflection. Every amount the agent's, *proposed* | **Approved** (2026-12-18; the height raised after, at the owner's word) |
| DUSTJAW | `followers/dustjaw-clay.jpg`, `dustjaw-clay-front.jpg` (both: `dustjaw-clay-pair.jpg`) | The interview (2026-12-18): "DUSTJAW: keep pink-brown", "rubble: clay lumps", "most abstract", "mouth: dark clay". Then, draft by draft: "Longer and equal width all around"; "Skinnier and dirt more irregular"; "Smaller" ("DUSTJAW: worm shorter"). In `clayify.js`'s TOUCH table: abstract 1; its body every ring one width, 0.7 of the model's mean width, 10% longer; its dirt lumps knobbly and uneven. The amounts (0.7, 10%, how knobbly) are the agent's for the owner's words. At abstract 1 its fine rings are smoothed away, its rocks are lumps and its little teeth are left out | **Approved** (2026-12-18: "DUSTJAW: approved", the fourth draft) **The worm's: superseded 2026-12-29 by the new DUSTJAW (`GROUND-LINE.md` §5.10), who has no clay look yet** |
| ADOBE | `followers/adobe-clay.jpg`, `adobe-clay-front.jpg` (both: `adobe-clay-pair.jpg`) | The interview (2026-12-18): "ADOBE: keep grey"; "ADOBE light: amber glass"; its shape "Straighter, no marshmallow shoes one straight stack"; its feet "One structure, like Eiffel Tower of stone, thickkkkk". **Its shape is changed**, so it has its own builder in `clayify.js` (`adobeClay`), not its game model: one straight stack of grey bricks, each course stepping in, the corners locked; four thick legs of stacked square bricks, three courses, splayed out at the foot and stepping in; a band of bricks over them that the stack stands on; an amber glass core inside, lit, showing between the bricks, up the top's gap and under the legs; the pale brick a little out of its face; the top's four bricks round a gap. The sizes are the game model's where they apply; the legs, the band, the taper and the amber are the agent's | **Approved** (2026-12-18: "ADOBE: approved", the first draft) |
| HYDRA STONE | `followers/hydrastone-clay.jpg`, `hydrastone-clay-front.jpg` (both: `hydrastone-clay-pair.jpg`) | The interview (2026-12-18): "HYDRA STONE: blue clay", "real bubbles" (its foam), "plastic crystal", "most abstract". Then, draft by draft: "The bubbles look like Clay and they should have blue colored balls of bubbles that are half sunken into a white froth"; "Weird lines in there that are greyish remove them" (its foam streaks); "The strands coming out as limbs make them match the body water color"; "Make it one swirling starfish sort shape"; "Make the froth layer clearly rested above the body"; "Shape is right, but it needs to look more like water or amoeba". **Its shape and body changed**: one piece, a low dome with three arms hooked round in a swirl, an uneven edge, glossy see-through water blue (not clay); a white froth resting on it with clear blue bubbles half sunk in; its three crystals blue plastic; seen from higher up. In `clayify.js`'s TOUCH (`starfish`, `bubbles`, `crystals`, `drop`, `jelly`, `rest`, `lift`, `high`, `aoMin`); the amounts the agent's | **Approved** (2026-12-18: "Sure", the seventh draft) |
| CORAL CRAB | `followers/coralcrab-clay.jpg` | none yet | Draft |
| DUST FEELER | `followers/dustfeeler-clay.jpg`, `dustfeeler-clay-front.jpg` (both: `dustfeeler-clay-pair.jpg`) | The interview (2026-12-18), over its plain clay draft: "DUST FEELER: black clay", "fine bristles", its mounds "as drafted", "as drafted" (the middle setting). No touch-ups: the tool's draft as it is (TOUCH: abstract 0.5) | **Approved** (2026-12-18: "DUST FEELER: approved") |


## 9. In the game, behind a switch (`?clay`; the owner, 2026-12-18)

**The ask:** of the approved clay looks, "Sure I want to see them in game"; then, in question boxes: **"Clay: behind a switch (Recommended)"** (only with `?clay` in the address; players see nothing new), **"Clay cube: yes, same switch"** (the player's cube in clay too), **"Clay moves: still for now"** (ADOBE and HYDRA STONE, whose clay shapes are new, stand still).

**Implemented (2026-12-18, branch `claude/element-chart`, not stamped):**
- One copy of the clay pass, `../design/clay/claypass.js` (`clayKit`): the clay maps, the materials, the pass, the touch-ups (TOUCH), ADOBE's and the cube's builders. The picture tool (`clayify.js`) and the game both use it, so the game draws what was approved. Re-drawn from it, the four followers' pictures match the approved ones; HYDRA STONE's now has its contact shadows (a slip in the tool had left them out of its last three drafts, the approved one among them).
- The game's 3D view (`../view3d/gameview.js` `clayBody`, bundled into `dist/view3d.js` by `tools/view3d.js`): with `?clay` (and the 3D view on), DUSTJAW, ADOBE, DUST FEELER, HYDRA STONE and the cube (calm, and angry with red slanted eyes as the game's) are built in clay. In the game the clay is lighter for the iPad (the agent's, *proposed*): maps 256 px, not 1024; plain materials, no clearcoat or sheen; ADOBE's inner lights left out (its amber glows on its own); fewer segments in the round parts; and the view's own light, not the studio's (no table, no contact shadows, no focus blur). *(DUSTJAW no more since 2026-12-29: the clay was the worm's.)*
- **Still:** DUSTJAW, ADOBE and HYDRA STONE stand still in clay (their update does nothing): their shapes were changed, and their moves are not designed. DUST FEELER keeps its own moves (its clay is its game model's parts). The cube's body stands still too (no walk), but since its second look its square-wave cables creep, by the game's clock (`view3d/gameview.js` `cube`, `B.tick`); its class gear (the Gambler's shirt, the spider mech, the lab coat) is drawn as ever.
- Every other follower, the robots and the world are drawn as ever. A clay body that fails to build is drawn as ever, with a warning in the console.

**Verified:** in a real browser (headless Chromium, software WebGL), `game.html?engine=3d&battles=cards&instinct&testchamber&clay` with a squad of the four made in the test chamber: each drawn in clay beside the clay cube, no page errors. `tests/view3d.js` and its neighbours, below in the changelog. **Not verified:** on an iPad (its frame rate with the clay bodies), in a card battle's close camera, the angry cube on screen.

**Open:** how they move in clay (their walks, attacks and the cube's cables), and whether the switch becomes the game (`../docs/OPEN-QUESTIONS.md`, "The clay style").

## 10. The player in the game: the tall body and the old monitor (2026-12-26 and 27)

- **Status:** **Implemented** in build `2026-11-17xx` (approved by the owner, 2026-12-27: "Yes, push him live once the tests pass"). It is the game's own hard look, not clay; the clay cube (§9, `?clay`) is as it was.
- **The owner's words, in order:** "I want to polish up the player character. [...] It should have a longer rectangle style body, that's more vertical"; the screen "2/3 of it"; of the clay picture (`player-clay-v5-tactile.jpg`), "that's the look, but I don't like [...] the Play-Doh look [...] I want to make that into the real game"; "for the legs, they're tentacles, and he floats in the air. And these [...] tentacles, they should have a pulsing square wave pattern [...] that it goes down the wires"; "How about three wires and they don't go down at the same time they have broken up frequencies that don't match"; "I like the first one for the body"; "PLAYER: dark grey"; "PLAYER: refit all" (the outfits); "PLAYER: A, plain wires" (no light on them); "How about like three wire and shorter"; "Shorter wave height"; "Make the screen bulge out like an old CRT monitor and give him like a command Cisco at the top left of his screen like he's waiting for a prompt naturally, but give him some cool and cute faces that are super Dos".
- **"Command Cisco"** was read as a command cursor (a dictated word); the owner saw it drawn and approved it.
- **What he is:** one upright dark grey body (1.5 wide, 1.9 tall; it was 1.22), the monitor framed on its top two thirds, a disk slot under it on the right, the vent on his right flank, floating on three wires. A square wave runs down each wire at a speed and in a broken pattern of its own.
- **His screen:** glass that swells out, bowed scanlines, `C:\>` with a blinking block at the top left, his two green dashes, which blink. While he stands, one of eight faces every 5 seconds for 1.7: happy, content, heart eyes, cool shades, sleepy, scrunched, surprised, a wink. Angry: the screen red, his eyes slanted in (before, they slanted out). The Gambler shows the prompt and dashes only (his sunglasses and cigar are over them).
- **The agent's, provisional:** every size and speed, which faces and how often, the wave's height (the smaller of two shown; none was picked).
- **Where:** `../design/evolutions/forms29.js` (`_playerHD`, `_PL`, `_PL_WIRES`, `_plScreen`, `_PL_FACES`), the outfits in `forms30.js` (the Gambler, the spider mech, the lab coat), the flat pictures `../img/hd/player*.png` with their boxes in `../js/hdsprites.js` (the command center, the dialogue, the battle's YOU). Pictures: `../design/player/`, taken by `../design/player/render.js`.
- **Tests:** `tests/view3d.js` THE PLAYER, `tests/hdsprites.js`.
- **Open:** whether his faces answer what happens in the game (a win, a hit); not asked for.
