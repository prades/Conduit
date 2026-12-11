# Ground: the ground line of followers

- **Status:** **Designed in part**, by interview with the owner, 2026-12-11 ("Interview me"), from three pencil sketches. Settled: the three creatures and their roles, their names (**DUSTJAW**, **ADOBE**, **DUST FEELER**), what GROUND is made of, how each shows itself, each one's everyday attack in words, and the status their everyday hits carry (SLOWED). **Nothing is built and no number is set.** The looks are being drafted as design files (§3.4): the draft models of DUSTJAW and DUST FEELER went to GitHub on the owner's "push the others" (2026-12-11); **ADOBE's look is approved** (round 2, redrawn after "made of bricks", "no lid", "square bell shaped": "Yes, that's ADOBE"). DUSTJAW's skin is picked ("A: pink-brown"), but **DUSTJAW's and DUST FEELER's looks are not approved yet** (asked whether the pushed drafts are the looks to build from: "Not yet"). The owner then asked for **"Deep interviews about design"** before anything is built (§3.5). Everything else is open (§6).
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-12-11
- **Branch/build context:** written on branch `claude/element-chart` (build `2026-11-17jn`, the element chart; `main` at `2026-11-17jk`). GROUND is in the code only as a row of the element chart (`js/elements.js` `ELEMENT_BEATS`); it is not in `ELEMENTS` (`js/config.js`), and nothing makes it.
- **Related docs:** `COMBAT.md` §11 (the element chart: GROUND's match-ups), `CONVERSION.md` §13 and §14 (GROUND is electric's conversion; it was MAGNETIC), `WATER-LINE.md` (the last line added; its build plan, §13, is the pattern for this one), `TECHNICIAN-SUPPORT-DRAFT.md` and `SECONDARY-SPREAD-DRAFT.md` (rules that bear on the Technician and on the second attacks), `OPEN-QUESTIONS.md` ("The element chart"), `DECISION-LOG.md` ("GROUND's three creatures").

## 1. Intent
The owner, 2026-12-11, told that BLOOM beats nothing a player commonly meets (its three are WATER, ROCK and GROUND): **"We should add all the creatures up to ground this week"**. Asked which elements: **"Ground, Rock and Metal"** (LIGHT later: "No light yet"). Asked which first: **"Ground"**. Asked how the designs will come: **"I'll send notes or sketches"**. Then three pencil sketches ("The are all tilted on accident.") and **"Interview me"**.

So GROUND gets its three followers, a Brawler, a Mage and a Technician, as every element has. They are the first of nine (ROCK's and METAL's follow, each by its own interview). GROUND's match-ups are settled (`COMBAT.md` §11): **GROUND beats ELECTRIC, FIRE and METAL; WATER, ICE, TOXIC and BLOOM beat it.**

Every quoted answer below is the owner's, picked from the options named or typed in. The options and their wording were the agent's.

## 2. The element: what it is made of, and its status
- **What GROUND is made of: "Dry cracked dirt"** (offered: brown earth and clay; pale sand and sandstone; dark wet mud; dry cracked dirt, "dusty grey-brown with cracks all over, like a dried-up riverbed"). It set the colour and texture of the first drafts of all three. The owner's look notes on those drafts then gave each creature its own skin (§3.1 to §3.3): the worm smooth and natural, ADOBE grey bricks, the feelers black. In the drafts since, dry cracked dirt is the ground round them (DUSTJAW's ring of rubble, DUST FEELER's mounds) and the surface of ADOBE's bricks. *The agent's note:* it has to stay apart from ROCK's look when ROCK comes.
- **Its status: SLOWED**, the game's own (`js/abilities.js` `applySlow`; the ICE forms carry it too). Asked which effects GROUND's everyday hits should add, more than one allowed (offered: cracked armour, the game's SHREDDED; SLOWED; dust in the eyes, the game's BLINDED; decide later): **"Slowed"**. Asked whose everyday hit slows: **all three** ("The worm's bite, The block's brick, The insect's rubble blast"). No number is set here: today a primary attack adds its status 25% of the time (`PRIMARY_STATUS_CHANCE`), for the slow's own length; whether GROUND's differ is open.
- **Open:** GROUND's colour on icons and cards, its icon, its energy card's mark (to be shown with the look pictures).

## 3. The three creatures

### 3.1 DUSTJAW, the GROUND Brawler
- **The sketch** (`../design/evolutions/ground/owner-sketch-2026-12-11-a.jpg`): a worm's long body rising at a slant out of a heap of rubble and bending over at the top; its head is a round mouth with jagged teeth; no eyes and no limbs are drawn.
- **Role: "Brawler".**
- **How it travels: "Always up, as sketched":** its upper body always shows, standing out of a ring of rubble that travels with it through the ground. (Passed over: burrowing as a travelling mound of cracked ground and bursting up to attack; crawling on the surface.)
- **Its everyday hit: "Lunges and bites":** it arches over, as sketched, and clamps its ring of teeth on the enemy beside it. (Passed over: slamming its body down; biting and dragging the enemy closer.) It sometimes SLOWS (§2).
- **Its name: DUSTJAW** (the agent's suggestion, picked by the owner; also offered: RUBBLE LUNGER, SINKHOLE WORM, GRITFANG).
- **Its look: "The worm should be smooth and natural looking"** (the owner, 2026-12-11, of the first draft, a worm made of cracked dirt). The draft since (§3.4): a smooth worm, paler underneath, a round mouth with two rings of teeth, out of a dark hole in a ring of dirt clods. Its skin colour, drafted twice by the agent (an earthworm's pink-brown; a sandy tan): the owner picked **"A: pink-brown"**. The look as a whole is **not approved yet** ("Not yet", §3.4).

### 3.2 ADOBE, the GROUND Mage
- **The sketch** (`../design/evolutions/ground/owner-sketch-2026-12-11-b.jpg`): a big block, wider at the bottom than at the top, standing on smaller blocks at its bottom corners, smaller blocks at its top corners, and a U-shaped mark on its face, open to one side. (The agent first read the marks at its top as a flat slab lying on it; the owner: "Adobe has no lid".)
- **Role: "Mage".**
- **The owner's reference:** "He looks like stackattacka from Pokemon". *Note:* the Pokémon is **only a reference for a creature built of blocks**. ADOBE is drawn from the owner's own sketch and nothing of the Pokémon's look is used (as with the water Mage and its reference, `WATER-LINE.md` §2c).
- **The mark on its face: "A brick coming out of it"** (offered: its mouth; its eye; a carved sign). So it has no face: a brick is sliding out of the block.
- **Its everyday attack: "Brick erupts where it is aimed"** (offered: it shoots one brick; it fires a burst of bricks; the brick is only its look). *The agent's reading, to confirm with the look pictures:* the brick slides out of the block as it casts, and a brick bursts up out of the ground under the enemy it aims at. It sometimes SLOWS (§2).
- **Its look** (the owner's notes on the drafts, 2026-12-11, in the order given): **"The mage slides on 4 bricks and should be grey with a glowing core"**; **"Adobe is made of bricks"**; **"Adobe has no lid, he's square bell shaped too"**. So: a body built of grey bricks in the shape of a square bell (square across, narrow at the top, wide at the bottom), nothing lying on top of it, a glowing core, and four bricks under it that it slides on (it does not step). **Approved as drawn in round 2** (§3.4): "Yes, that's ADOBE".
- **Its name: ADOBE**, the word for sun-dried earth building blocks (the agent's suggestion, picked by the owner; also offered: BRICKLAYER, MUDBRICK, CLAY MASON). *The agent's note:* the word is also a software company's name; as the ordinary word for mud brick it reads as the material, and MUDBRICK is there if the echo is unwanted.

### 3.3 DUST FEELER, the GROUND Technician
- **The sketch** (`../design/evolutions/ground/owner-sketch-2026-12-11-c.jpg`): two long curved feelers sweeping up from one spot, and angular shapes spread round that spot.
- **What it is:** "A insect but not visible just feelers and attacks with rubble blasts". The angular shapes round the feelers: **"Mounds of dirt"** (offered: cracks in the ground; its leg tips; both).
- **It is never seen: "And never surfaces sorry"** (correcting an earlier "It surfaces sometimes"). Only its two feelers and the mounds of dirt show, in the game and in its pictures. What insect it is does not matter to its look.
- **Role: the Technician,** by elimination (the worm is the Brawler, the block the Mage). The agent said so in its questions and the owner answered them as put.
- **Its everyday move: "A small rubble blast":** it kicks up rubble at one enemy a short distance away (offered: whipping with its feelers, a plain hit beside it; a small rubble blast; a helper move with no damage, after the owner's ask of 2026-12-06 that a Technician's primary gives utility, `TECHNICIAN-SUPPORT-DRAFT.md`). It sometimes SLOWS (§2).
- **Its rubble blast as a bigger attack:** asked where the rubble blast fits (its second attack; its main move; decide later): **"Secondary's will be rewritten"**. So its second attack is not designed here: it waits on the rewrite of the second attacks (`SECONDARY-SPREAD-DRAFT.md`; build B of `INSTINCT-BATTLES.md` §9.23).
- **Its name: DUST FEELER** (the agent's suggestion, picked by the owner; also offered: MOUND FEELER, UNDERBUG, RUBBLE TWITCH).
- **Its look: "the feelers on the tech should be black with sandy dirt in the feathers"** (the owner, 2026-12-11, of the first draft, two plain dirt-coloured feelers). So the feelers are feathered, like a moth's. The draft since (§3.4): two black feathers rising in a V, as sketched, grains of sand caught in them, out of soft mounds of cracked dirt. **Not approved yet** ("Not yet", §3.4).

### 3.4 The look drafts (design files; pictures only, nothing in the game)
- **What they are:** draft 3D models in the game's own look, in `../design/evolutions/ground/ground-drafts.js`, photographed by `../design/evolutions/ground/render.js` (it puts the drafts into a served copy of the 3D view, in a card battle in the Crystal Chamber beside the Quillstone for size; the game's files are untouched). The sheets shown are in `../design/evolutions/ground/rounds/`.
- **Round 1** (`rounds/round1.jpg`): DUSTJAW (both skins) and DUST FEELER after the owner's notes above. The owner, 2026-12-11, having seen these as the agent checked them: **"Adobe is made of bricks push the others"**. *The agent's reading:* DUSTJAW's and DUST FEELER's drafts were to be pushed to GitHub as they stood, and were (branch `claude/element-chart`); ADOBE was to be redrawn. Asked afterwards (2026-12-11): which skin DUSTJAW wears: **"A: pink-brown"**; whether the two pushed drafts are the approved looks to build from: **"Not yet"** (they stay drafts; nothing is built from them).
- **Round 2** (`rounds/round2.jpg`): ADOBE redrawn after the owner's three notes (§3.2). A square bell built of grey bricks: six courses, each a square ring, the walls leaning in as one surface (a mouth that flares out, a long waist, a shoulder turning in); the top course is solid and nothing lies on it. Four paler bricks under the corners of its mouth, which it slides on. A paler brick sliding out of its front, right of the middle as you face it (the sketch); it slides further out as it attacks. Its core is inside: the light shows between the bricks round its middle, round the sliding brick, up a small gap in its top, and under its rim. Its first draft (one grey block of cracked earth with a slab on top) is superseded; it is in the draft file's history. **Approved by the owner, 2026-12-11: "Yes, that's ADOBE"** (the question named the bell of grey bricks with nothing on top, the four paler bricks, the paler brick sliding out, and the amber light between the bricks and in the gap in its top).
- **The agent's in the drafts** (ADOBE's are approved with its look; the others are not): the sizes (each stands about as tall as the Quillstone or a little taller), the motion, DUSTJAW's two skin colours, the colour of ADOBE's light (an amber, `#ffdf9a`), where that light shows, the gap in ADOBE's top, the paler colour of the bricks it slides on and of the brick that slides out, GROUND's colour on icons (`#b9925e`, a place-holder the pictures do not show), how many mounds and clods.

### 3.5 The deep interviews (the owner, 2026-12-11: "Deep interviews about design")
Asked after ADOBE's look was approved and the other two were left as drafts. *The agent's reading:* before anything is built, each creature and the element are to be gone through in depth by question and answer (the looks still open, how each behaves and fights, its attacks, ability and Ultimate, and the rest of §6). What is decided there is written into §2 and §3 as it comes.

## 4. Non-goals (now)
- ROCK's and METAL's creatures (next, each by its own interview); LIGHT ("No light yet"); WATER stays got by its code.
- No change to the element chart.
- Nothing of another game's creature in any look.

## 5. What a build needs (the pattern: `WATER-LINE.md` §13)
Before anything is built: **look pictures of each creature, for the owner's approval** (models as design files in `design/evolutions/ground/`, as WATER's were in `design/evolutions/water/`).

Then the stages, as for WATER: (1) the element: GROUND in `ELEMENTS`, its colour, icon, energy card and INFO entry (its match-ups are in already); (2) the three forms, their models in the 3D view, their 2D sheets and their everyday attacks; (3) second attacks, abilities, Ultimates and the Technician's utility; (4) the card-battle cards and the energy card, and the Circuit's robots by the same rules (`FACILITY-CIRCUIT.md` §4); (5) how they are got and met.

## 6. Open questions (the owner's)
1. **The looks** (§3.4). ADOBE's is approved. DUSTJAW's (skin A) and DUST FEELER's are not approved yet: what each still needs is for the deep interviews (§3.5). GROUND's colour on icons and cards; its icon.
2. **Stats, damage types, subclass.** Each one's stats (the other Brawlers', Mages' and Technicians', as HYDRA STONE took the other Brawlers'?), its attacks' types (Slashing, Piercing, Crushing, Elemental: `DMG_FORM`), its subclass (`EQUIP_FORM_SUBCLASS`).
3. **Second attacks** (waiting on the rewrite), **abilities, Ultimates**, and DUST FEELER's utility on the map (`FOLLOWER-UTILITIES.md`).
4. **The Technician rule** (the owner, 2026-12-06: a Technician's primary does no damage and gives utility; not built). DUST FEELER's everyday move is a small rubble blast that SLOWS; whether it does damage once that rule is built is that rule's question.
5. **How a GROUND creature is got, and met as an enemy:** electric's conversion (`CONVERSION.md` §13), a code, the test chamber, the Circuit's robots. Until a ROCK or GROUND creature can be met as an enemy, BLOOM still beats none of the elements found (`COMBAT.md` §11).
6. **GROUND's archetype name** (MAGNETIC's was LODESTONE; the owner: "Decide later").
7. **Standing in a floor that is not earth.** DUSTJAW stands in a ring of rubble and DUST FEELER under mounds of dirt; how that reads on the lab's tiles and the grating is to be shown in the look pictures.
8. **Found, not changed:** a card-battle card is already named GROUND (the Mutator that takes every harmful status off one follower, `js/cardbattle.js`). The element's name is the same word.

## 7. History
- **2026-12-11:** the three sketches and the interview (five rounds of questions), recorded here. Nothing built.
- **2026-12-11, later:** first draft models, all three of cracked dirt. The owner's look notes: "The mage slides on 4 bricks and should be grey with a glowing core, the feelers on the tech should be black with sandy dirt in the feathers"; "The worm should be smooth and natural looking". Redrawn; then "Adobe is made of bricks push the others" and "Adobe has no lid, he's square bell shaped too": DUSTJAW's and DUST FEELER's drafts pushed, ADOBE redrawn as a square bell built of grey bricks and shown as round 2 (§3.4): "Yes, that's ADOBE". DUSTJAW's skin: "A: pink-brown"; its look and DUST FEELER's: "Not yet". Then: "Deep interviews about design" (§3.5).
