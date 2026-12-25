# STONEPETAL as a stone tulip (a new look)

- **Status:** **Proposed look, draft 1, waiting for the owner.** Pictures only; the game still draws No. 914 (`design/evolutions/forms38.js`). Its id stays `coralcrab` (saves keep it), its element BLOOM, its class Technician, its species GOLEM.
- **Branch/build:** `claude/element-chart`, drawn over main's build `2026-11-17tp`. No game code changed.

## 1. The ask
The owner, 2026-12-25, with a pen sketch (`../design/evolutions/stonepetal/owner-sketch-2026-12-25.jpg`): **"This it the new design for the stone pedal, it's a stone tulip with pink grass hairs on the head and around the base"**.

## 2. What the sketch shows, and draft 1 follows
- A squat, closed tulip bud of stone on the ground. No legs, arms, eyes or face drawn.
- Two big petals meeting at a wavy seam in front: the left broader, its outer edge chipped and notched; the right smoother, rising to a point, the highest part. A small heart-shaped tip in the notch between them.
- Pink grass: three long blades out of the notch (the middle one tall); short blades across the front of the base, one taller; three long ones leaning out at the right.
- Three small flowers on the stone; a few short creases on each petal.

Draft 1: `../design/evolutions/stonepetal/rounds/round1.jpg` (`tulip-draft.js`; `render.js` draws it in the game's 3D view, `preview.js` in a quick studio).

## 3. The agent's, provisional (not in the sketch or the words)
The stone's grey, the flowers' pale pink with a deep pink heart, the back (a third petal, low grass all round), its size (the stone about 0.7 tall to today's 0.6), the grass swaying, and the rock-and-tip pose standing in for its attack.

## 4. Open, for the owner
- The stone's colour; whether anything of the old crystals stays.
- How STONEPETAL moves with no legs.
- How STONEPETAL lands its everyday hit (today: its head driving down, Crushing).
- What STONEPETAL does for TAPROOT, REEF and REEF PILLAR (their rules are not in question; today it plants its legs, rears and stamps).
- A face, or none.

## 5. What changes when it is approved
The model and its 2D sheet, the body's moves in `view3d/attacks_bloom.js` (`STONE_F`), its pictures (Bible, catalog, Ultimate, the STAKE RING attack card), the climb and the pillar "in STONEPETAL's make" (`design/props/models/reef.js`; the owner's to say), and their tests.
