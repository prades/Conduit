# The Wards: equip cards that resist an element

- **Status:** **Implemented and verified** (build `2026-11-17ju`, branch `claude/zen-cerf-3m8mq5`; `tests/wards.js`). Not played by hand. The names, the rarity and the symbol are the agent's, **provisional**.
- **Owner of this document:** the wards' rules. The equip cards' system is `js/cards.js` (its header); the damage they cut is `COMBAT.md` §7 and §11 (the wheel).

## 1. Intent

The owner, 2026-12-11: *"there should be equip cards that grant resistances to different elements."* Three answers, the same day:

| Question | The owner's answer |
|---|---|
| How are the cards shaped? | **"One per element"**: one card for each element in the game, so you pick which threat to guard against. |
| How strong? | **"×0.7, stacks"**: the game's own resistance number (a race's, `js/damage.js` `DMG_RESIST`), multiplied with the wheel. |
| Where do they come from? | **"Both"**: in the packs like any equip card, and also a prize from the Circuit challenger of that element. *(Since 2026-12-29 the robots alone: "Keep them from robots", `CARD-REDESIGN.md` §5.3; the packs have held none since 2026-12-23, and the shop sells none now.)* |

## 2. The rules (as built)

1. **Eight cards, one for each element** in the game's list (`js/config.js` `ELEMENTS`) but NEUTRAL. Each is a **ward**, a new kind of equip card (`kind: "ward"`, `match`: the element it resists).
2. **Any follower wears one**, whatever its element, class or form. A fire ward fits an ice follower as well as a fire one. It goes in either of a follower's two equip slots, as any equip card does. The player does not wear them.
3. **What it does:** when a hit of the ward's element lands on its wearer, **the elemental part of that hit is ×0.7**, which is 30% less. The physical part is unchanged. This is the part the wheel acts on (`COMBAT.md` §7: a hit is part physical and part elemental), so the two multiply:
   - A fire creature's hit on a toxic follower (even on the wheel), with the fire ward: half physical (10) + half fire (10 × 0.7) = **17 of 20**.
   - On an ice follower (fire beats ice, ×1.75): 10 + 10 × 1.75 × 0.7 ≈ **22.3**, down from 27.5.
   - A hit of another element is untouched.
4. **Two wards of different elements** on one follower each count against their own element. The same card is never worn twice.
5. **The word** over the follower is the game's own: **FIRE RESIST**.
6. **In both games:** in a card battle and in the real-time fights (`?engine=2d`), because both go through the same hit (`js/damage.js` `dmgApply`).
7. **Packs:** Pack 1 deals them with its element cards, at **Refined** (60 / 30 / 10 odds: a ward comes up about as often as each other Refined card). The card shop sells them as singles, and they are valued like any Refined equip card.
   - **BLOOM's** ward (WEED BARRIER) is dealt when BLOOM's cards are, which is from the start since THE UNDERGROUND.
   - **WATER's** ward (SEALANT COAT) is not dealt or sold while nothing in the game is water (`unfound`). It starts on its own once water is found (`equipWardReady`).
   - **GROUND's** ward (RUBBLE GUARD, since GROUND's stage 4, 2026-12-12, on the branch `claude/element-chart`; the owner: "GROUND: yes, a ward") the same way: not dealt or sold while nothing is GROUND.
8. **The Circuit's prize:** a robot's **first defeat** gives the ward of its element, kept for good at once (as a card bought: `equipGrant`). The words **AND HEAT SHIELD!** float over the robot, after its booster pack. Today: the FIRE CARRIER gives HEAT SHIELD, the ICE CARRIER INSULATED HIDE.

## 3. The cards

| Element | Card (the agent's name) | Id |
|---|---|---|
| Fire | HEAT SHIELD | `ward_fire` |
| Electric | GROUNDING STRAP | `ward_electric` |
| Ice | INSULATED HIDE | `ward_ice` |
| Flux | PHASE ANCHOR | `ward_flux` |
| Core | SHOCK PADDING | `ward_core` |
| Toxic | FILTER MASK | `ward_toxic` |
| BLOOM | WEED BARRIER | `ward_blossom` |
| Water | SEALANT COAT | `ward_water` |
| Rock | ROCKFALL NET | `ward_rock` (2026-12-26, `ROCK-LINE.md` §7; the name the agent's, provisional; only in the test chamber) |
| Metal | CHAINMAIL LINER | `ward_metal` (2026-12-27, `METAL-LINE.md` §6; the name the agent's, provisional; its picture the owner's pick of twenty, 2026-12-28: its links, close; players' since `2026-11-17zs`) |
| Ground | RUBBLE GUARD | `ward_ground` (2026-12-12, GROUND's stage 4, `GROUND-LINE.md` §5.8; the name the agent's, provisional) |

- **The face:** a WORN equip card in the colour of the element it resists, its element's texture, and the words "RESISTS FIRE (−30%)" (in full: "RESISTS FIRE: THE FIRE PART OF A HIT ON IT DOES 30% LESS").
- **The kind line:** "RESISTANCE · FIRE".
- **The symbol:** COVER's ringed shield, the same for all of them (eleven since METAL's).
- **The picture:** `../design/cards/wards/wards-draft1.png`.

## 4. Out of scope

- **Resistances to the physical damage types** (slashing, piercing and the rest). The owner asked for elements only.
- **Metal and light:** they have places on the wheel but are not in the game yet (GROUND, once MAGNETIC, has its ward since its stage 4). Their wards come when they do; each is one row of `EQUIP_WARDS`.
- **A ward for the cube or the player.**

## 5. The robots' side

A robot's forms wear **no equip cards at all** today (`js/circuit.js` `circuitRival`), so they wear no wards either. That gap is written in `FACILITY-CIRCUIT.md` §4.

## 6. Answered (the owner, 2026-12-11, "Interview me")

- The eight names, the rarity (Refined), the symbol: **kept** ("Keep all eight", "Refined").
- The Circuit prize: **the first win only** (as built).
- The robots' squads wearing wards: **not yet**; when the robots get equip cards at all (§5).

## 7. Files

- `js/cards.js`: `EQUIP_WARDS`, `EQUIP_WARD`, `equipWardText`, `equipWardReady`, `equipWardMult`; the kind in `equipKindLabel`, `equipFit`, `_equipShort`; `equipBloomReady`; Pack 1's `kinds`.
- `js/damage.js` `dmgApply`: the cut.
- `js/circuit.js` `circuitWardPrize`.
- `js/cardsui.js` (colour, order on the rail), `js/cardart.js` (texture), `js/cardicons.js` (symbol).
- **Tests:** `tests/wards.js` (new), plus the counts in `tests/cards.js`, `tests/packs.js`, `tests/series2.js`, `tests/bloomcards.js`, `tests/cardart.js` and `tests/cardbattle.js`.
