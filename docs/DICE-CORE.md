# Dice Core — a follower's species die

**Status:** battle slice implemented locally on branch `dice-core-roster` (2026-12-24, build `2026-11-17rs`, reconciled onto main `rq` incl. living index + scroll arrows; not pushed/merged). Face mixes, family mapping and numbers provisional until the owner vets them.

## The owner's design (2026-12-24)

- Every creature has a **dice core** — its species soul. That gives species identity **without species-specific cards**. Class cards are fine; cards stay the main battle system, dice are extra.
- **Species-only** unique dice (not class dice). One die per creature.
- **Effect faces, not numbers**: double damage, better blocking, phase/disappear, extra energy (a +3 face is possible and does not have to be a rare jackpot), movement, COIL, a signature face.
- Roll **every two turns**, early enough that battle starts with the dice excitement. **No reroll.**
- Basic energy still comes normally (hand/round); dice effects are on top.
- **Modify outside battle**; upgrade its power **in battle, tied to Instinct** somehow; permanent growth through **milestones** (KOs/kills plus wins, not too hard).
- Duplicate faces weight probability. A bigger die makes each effect rarer unless duplicated.
- **COIL** (owner, 2026-12-24, corrected): **NO stall, no drawback, no cannot-attack.** Purely the **class-upgrade payoff** — Brawler: attack payoff; Mage: energy/elemental; Technician: no recharge for a turn — ****STEADY** is the neutral no-effect face that remains until fully upgraded; rolling it grants a creature-Instinct tick; upgrading replaces it. Provisional: mollusk traded one STEADY for **1** COIL so every class payoff exists; other families **1**.
- A rolled face **lasts 1 round** at base; an upgraded core holds it **2 rounds** (owner, 2026-12-24).
- No extra choice menus in battle. If overdrive exists it is one tap (embrace/roll or pass) — still unresolved.
- Cards are not dice faces and dice do not replace cards; cards may create dice moments.

## The ask this branch builds (2026-12-24)

> "can you make it within the roster in both both instances the command and the bottom squad roster? And make it to where it whenever you pull up that pop up there's a button where it says edit dice shape or or inspect dice soul or whatever we called it. Dice core."

Plus: the panel lets you check out a **3D model of the die** — rotatable/inspectable, icons on faces, not a flat list only.

Both rosters open the same INFO pop-out (`js/unitinfo.js` `unitInfoOpen`: Command Center roster INFO/picture/name, bottom squad tray/radial INFO), so the **◆ INSPECT DICE CORE** button lives on that pop-out once and appears in both instances.

## The four family dice (expert proposal, 2026-12-24 — not locked)

Read the die by silhouette and material: nacre cube = wall, obsidian d8 = glass cannon, element-lit d8 = will phase, gel d10 = will absorb. Icons only, never numerals.

| Family | Die | Faces | COIL | Flaw |
|---|---|---|---|---|
| Mollusk | solid d6 cube | BETTER BLOCK ×2, DRAW-IN, STEADY, COIL, SIGNATURE·SHELL | 1 (provisional trade) | No power, no chase |
| Spine-leg | solid d8 octahedron | DOUBLE DAMAGE ×1, POWER ×2, PIERCE, STRIDE, SIGNATURE·FLURRY, STEADY, COIL | 1 (2 on powerful forms) | No defense face |
| Elemental | solid d8 octahedron (same proportions as spine-leg) | PHASE ×2, CHARGE, SURGE (+3 energy) ×1, STRIDE, POWER, SIGNATURE·ELEMENT BURST, COIL | 1 | No better-blocking face |
| Jelly | solid d10 trapezohedron | ABSORB ×3, WOBBLE ×2, SIGNATURE·SHIELD/STING, CHARGE, STEADY ×2, COIL | 1 | Low threat |

SURGE (+3) lives on the elemental as a single face, never duplicated. DOUBLE DAMAGE is single-copy, public/telegraphed.

### Form → family mapping (agent's, provisional)

In `js/dicecore.js` `DICE_FORM_FAMILY`, by body plan: shelled/armoured → mollusk (Hammer Slug, Hornshell, Manta Ray, Igloo Skater, Divepod, Hydra Stone, Stonepetal, Aegis Warden, Petal Aegis); sharp/fast → spine-leg (Quillstone, Blight Spider, Electro Skink, Thermite Burrower, Dustjaw, Dust Feeler, Frost Maw, Thornwhip); soft/goo → jelly (Jelly Ram, Goo Proxy, Seeper, Caldera, Sundew); ethereal/elemental → elemental (the rest). An **unevolved** follower shows an UNFORMED elemental d8 — its species is not chosen yet. Unlisted future forms fall back to elemental until mapped; the grammar for a new family: body plan picks geometry, one signature, one named flaw, COIL payoff count varies by family.

## Visual rule (owner, 2026-12-24, second pass)

**Glass is a hard staple of the game.** The first panel used the old flat non-glass look and the owner rejected it: no old-look
panels/buttons anywhere in new UI — full rich glass (the shared `--gl-*` gloss/tint/lip/recess tokens, Saira, coloured edge,
battlefield showing through), matching INFO/card menu. The die itself must look cool, and **nobody has a four-sided die**: the
jelly is a soft rounded **d10** (ten kite faces, bubbles in translucent gel, tilted so the ring of faces reads) and must never
read as a pyramid/d4. Materials: mollusk nacre + spiral inlay, spine-leg obsidian + bone caps, elemental element-lit from inside,
jelly gel + suspended bubbles + wobble.

**Solid real dice (owner, 2026-12-24, third pass):** "why can't you just use 3JS to make a solid freaking dice and don't make a
freaking long skinny one either. Use real freaking dice." The canvas polyhedron (stretched elemental crystal, caltrop read) is
replaced by the game's own Three.js (`vendor/three.min.js` r128, lazy-loaded when the panel opens): proper cube d6, regular
octahedron d8 for BOTH spine-leg and elemental (identical proportions), pentagonal-trapezohedron d10 — each about as tall as
wide, chamfer-bevelled like a manufactured die, species material + engraved icon texture per face, key/rim/fill lighting,
soft shadow on a glass pedestal, drag-rotate + idle spin, renderer disposed when the panel closes.

**Glass identity must read at screenshot size (owner, 2026-12-24, fourth pass):** some glass present is not enough. The panel must not sit on another tinted pane (that double-tints into an opaque slab — opening it hides the INFO contents/card glass, `.dc-open` in `js/unitinfo.js`, so the blur shows the live world); light translucent tint, strong blur, a broad gloss sweep, a bright coloured edge with glow, element tint, and glass chips for every row/button/stage.

## What is implemented

- `js/dicecore.js`: family/face data, `diceCoreOf(a)` (family, faces with the tuning swap applied, COIL count), swap validation/choices, `diceCoreSetSwap`, the solid Three.js die (`diceCoreMount`: chamfered d6/d8/d10 geometry, per-face icon textures, lighting/shadows, drag to rotate, idle spin), and `diceCorePanel(a, onBack)` — rich glass panel over the INFO card: 3D die left, face mix with duplicates/signature/flaw/COIL count right, edit row below.
- **Edit (outside battle, constrained):** one tuning slot (STEADY; STRIDE on the elemental, which has no STEADY) may become a second copy of a face the die already has — never the signature, COIL, DOUBLE DAMAGE or SURGE. Persisted per follower as `diceCoreSwap`, saved in the follower record (`dice` field, `js/facilitysave.js`), restored defensively (illegal/stale values dropped, no save written mid-load). This is a provisional stand-in for milestone modification; no milestone gating yet.
- **Battle slice (owner 2026-12-24 "build the dice feature", viewable in battles and roster):** a picture of its die inside the creature view on its creature card (click creature in roster; tap = inspect mods / upgrade screen; INFO button path kept) and a live-face chip on its battle plate; no dice icon on roster cards (item slots); enemy public face on its pin. First scheduled roll end of round 2 (live round 3), then every two turns, public, both sides incl. robots; no reroll; face 1 round, LONG FACE upgrade 2. Owner keeps TEMPER (2026-12-24, "cool"); effects that modify/increase attack work by a modifier amount (multiplier, not flat), and playing TEMPER always increases the modifier amount (repeatable; +0.25 step provisional). No SHORT COIL card (owner 2026-12-24) — none exists in code. Damage faces regular multipliers (POWER ×1.25, DOUBLE ×2, FLURRY ×1.5, BURST ×1.25, COIL brawler ×1.5 / mage +1 matching energy and ×1.25 / technician clears recharge — provisional). Guard faces cut incoming (BLOCK ×0.7, SHELL ×0.6, ABSORB ×0.65, WOBBLE ×0.8, STING ×0.75, DRAW-IN ×0.85 + redirect within 2), PHASE eats first targeted hit, PIERCE through block, STRIDE +1 tile. CHARGE/SURGE grant matching-colour energy into the current bank (robot: onto its form).
- **Creature Instinct:** 3 ticks = a dice upgrade, player opens it from the roster plate whenever ready (no forced menu); AUTO-SELECT by behaviour (cautious/reckless/aggressive, mapped from play style/personality — provisional) plus manual options (TEMPER STEADY→POWER, LONG FACE, SECOND COIL, SIGNATURE WEIGHT, BONUS FACE). Ticks show **on the follower plate, never on the die**; no per-round cap; KO = a tick; STEADY roll = a tick; tick sources confirmed (owner 2026-12-24): STEADY roll, COIL roll, KO, holding BLOCK, landing a status, same-element combo, moving closer — each 1 tick, both sides. NO tick: signature face, bonus roll, element feeding; ticks reset after battle. Player Instinct unchanged. Robots auto-select.
- **Bonus face is tied to upgrades** (owner): the BONUS FACE upgrade means every scheduled roll also rolls an extra stacking face; roll cards (`diceBonusRoll` hook, tier-2 cards not built yet) stack uncapped, can land COIL, and **work in round 1** before the first scheduled roll. Bonus duration follows core duration for now — provisional, not a settled one-round rule.
- **Energy-card artwork hidden in dice UI** (owner 2026-12-24: doesn't like how the energy-card art was incorporated into the dice — "just hide it for now, I'll think of something later"): the element gem `img/cards/energy_<element>.png` no longer sits behind dice chips or as the inspect stage backdrop (`DICE_ENERGY_ART_ON = false` in `js/dicecore.js`). The dice themselves are unchanged. No energy art/assets or code deleted — helper and CSS preserved for a later reuse decision; energy overhaul itself deferred.
- **Behaviour lays out the die** (owner 2026-12-24, provisional layouts): behaviour type determines how dice abilities are laid out — defensive/cautious enables avoiding attacks (an attack face becomes PHASE) plus blocking extras (BLOCK also gains energy); reckless increases damage on a face (POWER→DOUBLE DAMAGE) but adds a FUMBLE face (less damage ×0.5 provisional, attack not lost); aggressive moves extra steps (STEADY→STRIDE). Species keeps shape/signature/flaw. Same behaviour read drives AUTO-SELECT and what the upgraded STEADY slot becomes.
- **Deferred:** element feeding (flat 2 reserve/tier, cap 4 total, cross-evolve, public symbols, STEADY conversion approved in principle), tier-2 dice pack/shop, energy overhaul, milestones.

## Open questions (owner/expert, unresolved)

- Bonus-face duration (currently same as scheduled); round-1 roll cards; multiplier stacking caps.
- Overdrive trigger/pass reward, or scheduled rolls only; Instinct upgrade cadence (every level vs 2/4/6 vs flat turn).
- Milestone thresholds/caps, respec/reset, robot parity (robots should carry scoutable dice).
- Final faces/numbers per species; +3 SURGE funding an Ultimate the same turn; PHASE vs ACCURACY stacking; DOUBLE DAMAGE vs BLOCK.
- Whether class modifies dice at all (species-only is the picked clean version).
- Which spine-leg forms are "powerful" (second COIL), and what upgrading the core costs (COIL payoff vs miss).
- DRAW-IN must stay intercept/pull, never mind-control.

## Verification

`tests/dicecore.js` (data, swap rules, save round-trip, both-roster wiring by source); screenshots from `play.html` for both roster paths plus edit mode — see the branch report. Not human-playtested, not iPad-verified.

- **Dice icon placement** (owner 2026-12-24, corrected same day): inside the creature view — click the creature in the roster, see the dice on its creature card there (INFO pop-out stage, tap = inspect mods; low position approved) — and on the battle roster card / mini squad roster in battle (bottom-right, live face). NOT on command-center roster cards ("I do not want the dice icon there"), not in the follower item slots; squad bar has none. The icon is a solid die per family (mollusk cube d6, spine-leg/elemental octahedron d8, jelly trapezohedron d10; shaded species material, glass sweep, medallion glyph — `_diceIcon` in `js/dicecore.js`), replacing the flat glyph the owner called "not a very good dice icon".
