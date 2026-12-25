# STONEPETAL as a stone tulip

- **Status:** **Implemented, not stamped** (the owner's look, 2026-12-25; what was checked is in `CHANGELOG.md`). Its id stays `coralcrab` (saves keep it), its element BLOOM, its class Technician, its species GOLEM. **No rule or number of its moves changed.**
- **Branch/build:** `claude/element-chart`, over main's build `2026-11-17tp`.
- **Pictures:** `../design/evolutions/stonepetal/` (the owner's sketch; `rounds/round1.jpg`, draft 1; `rounds/round2.jpg`, as built).

## 1. The owner's words, in order (2026-12-25)
1. With a pen sketch (`owner-sketch-2026-12-25.jpg`): **"This it the new design for the stone pedal, it's a stone tulip with pink grass hairs on the head and around the base"**.
2. Of draft 1, by question boxes: **"shape is right"**; "grey stone" (superseded by 4); it moves by **"rocks and shuffles"**; its everyday hit is a **"body slam"**.
3. More boxes: TAPROOT **"digs in"**; REEF PILLAR **"blooms open"** (how far: 4); its rocks **"match the tulip"**; **"no face"**.
4. **"I like the darker shell actually. Less texture. Thicker looking shell, I think, and definitely no circular or ball-like body. He doesn't open it up that much."**
5. The grass: first **"I want the grass on the top of its head to look less like spikes and crystals [...] all the pink stuff on this creature, I want it to be grass. Pink grass"**; then, of fine hair-thin grass: **"The grass looks transparent. It should be like thick. And should have 3 thick grass on top, and then like a few patches of thick grass below, and it should have that border, that black outline."**

## 2. The look (`../design/evolutions/forms45.js`, No. 955; No. 914/923 before it, `forms38.js`)
- A squat, closed tulip bud of dark, plain stone: three thick petals, each a shield of its own with a crease where two meet, so it is no ball. The left one's outer edge is chipped, the right one rises to the highest point, a small stone tip in the notch.
- Pink grass, solid blades with the 3D view's black outline: three thick ones out of the notch; patches round the base (a short jagged clump with one tall blade at the seam, three long blades leaning out at the right, three patches on round).
- Three white flowers, a few creases. No legs, arms or face, no crystals.

## 3. How it moves (`../view3d/attacks_bloom.js`, `STONE_F`)
- **Walking:** it tips onto one side and swings the other round, as a big pot is walked over a floor. Standing, it is still, its grass swaying.
- **Everyday hit:** it rocks back, then drops its weight forward on the enemy; chips of stone and torn grass fly.
- **TAPROOT:** it presses down into the floor, the grass round it standing up, while the roots come up under the enemy. (STAKE RING, in a fight in real time only: the same.)
- **REEF PILLAR:** its petals open a crack, pink light low between them, as its stones fly; they shut as the wall comes up. The only time it opens.
- **Its rocks:** the wall and REEF's climb (`../design/props/models/reef.js`) are its dark stone with thick pink grass and white flowers, no crystals.

## 4. The agent's, provisional
The white of the flowers (the owner asked that the pink be grass); the back (a third petal, three patches of grass); its size (about 1 tall with its grass, the stone about 0.7); every timing of the moves; the wall's shapes.

## 5. Open, for the owner
- **The STAKE RING attack card's picture** (`../img/cards/attack/coralcrab_stake_ring.png`) still shows the old crab with crystals. A new one is a draft to approve first (`ATTACK-CARD-ART.md`).
- STAKE RING's own spikes, in fights in real time only (the 3D view's fallback), are still pink crystals; so are the 2D fallback's drawings of its wall. Not developed any more (`DEVELOPMENT-FRAMEWORK.md` §2).
