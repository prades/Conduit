# Card audit against the card battles (read-only)

- **Asked:** the owner, 2026-12-21: "We need to do a severe audit of the cards, and especially the equip cards. Make sure they match the card battle dynamics. I'm noticing like attack speed doesn't make sense."
- **Code checked:** `origin/main` at `5577c56e` ("CHANGELOG: the full run at 2026-11-17my, all passing"), read with `git archive`; no file in the repo changed. Every `file:line` below is on that commit.
- **Method:** code traced by reading it. **No test or browser run was made.** Wherever a finding rests on reading code alone and could be wrong at runtime, it says **(verify)**.
- **Kinds of statement:** **Fact** means read in the code. **Proposal** is the agent's suggestion and nothing is decided. **Decided** means the owner already ruled, cited to a doc.

---

## 0. What the card battle actually reads (code facts)

| Battle mechanic | What decides it | Where |
|---|---|---|
| Damage of every hit | `stats.attack` and `stats.specialAttack`, both on every hit, split by physical/elemental weight; then `defense`, the element wheel, the family row (subclass), wards, Opportunity, tactic cards, MODIFY cards | `js/damage.js:182-231`, `js/helpers.js:200-326` |
| Equip stat bonuses | `attack`, `specialAttack`, `defense` and `maxHealth` are baked into stats by `_applyFollowerLevel`. `damage` is multiplied on every follower hit | `js/levels.js:105-112`, `js/helpers.js:200` |
| **Round order** | **Move pace**: `cardBattleSpeedOf` = baseMoveSpeed × paceMult × the form's `pace`; a tie is a coin flip | `js/cardbattle.js:3141`, §doc at `3028-3054` |
| Hexes walked | The same pace, in 3 tiers (FAST 3, NORMAL 2, SLOW 1; `noPoints: true`). A slow takes its share | `js/cardbattle.js:84, 93-94, 502-528` |
| Hit/miss | ACCURACY and INTELLIGENCE are each form's own tier. **No card changes either** | `js/evolution.js:373-405`, `js/cardbattle.js:3059` |
| Reach | Adjacent for Brawlers and Technicians, `mageReach` for a Mage's basic hit, a move's own reach. **A set card attack overrides it (see #4)** | `js/cardbattle.js:641-651` |
| Statuses | Applied in frames, then counted in turns: 1 turn = `turnSec` 2 s = 120 frames, and part of a turn counts as a whole one | `js/cardbattle.js:41, 835-857` |
| Glitched enemy | Loses its attack that turn | `js/cardbattle.js:2100, 2115-2116` |
| Slowed enemy | Keeps its turn and walks fewer hexes (`noPoints`). It also sets up SHATTER and similar combos | `js/cardbattle.js:2097-2099` |
| Secondary recharge | Comes from the move's own wind-up ÷ turnSec. **It never reads the equip "cooldown" stat** | `js/cardbattle.js:1950, 4206` |
| Ultimate | Paid in energy when the battle's energy is on (the players' game). The meter is set to 100 just to fire it | `js/cardbattle.js:1959` |
| **Attack speed** | **Read only by `followerRest` (the real-time rest between attacks).** Nothing in a card battle reads it | `js/combat.js:366-371`; the only other mention is `js/cards.js:838` |
| Equip card tick | `equipTick` runs **every frame of the world, battle or not**: Regrowth, Overclock, the aura tick and Shell/Absorb clocks are in real frames | `js/game.js:770`, `js/cards.js:1159-1167, 991-999` |

**What matters in a battle:** max health, attack, special attack (both on every hit), defense, damage dealt, move pace (order and hexes), ACCURACY and INTELLIGENCE (per form, no card touches them), element, class (reach, the Mage's shot cost), family/subclass (damage row, Instinct for Spine-legged and Jelly), and the energy on a follower.

**What does nothing in a battle:** attack speed, ability cooldown (the equip stat), seconds-based clocks, "tiles/s", AIM (`stats.accuracy`, already labelled AIM (REAL-TIME)), WILL (`js/combat.js:343`, real time only), and the Ultimate meter while energy is on.

### Stats shown to the player that do not matter in a card battle
- **Catalog** (`tools/catalog.js:45`):
  - "SPEED n tiles/s" is a real-time unit. The battle uses the FAST/NORMAL/SLOW tier and the order. The roster already shows the tier (`cardBattleSpeedTier`, `js/cardbattle.js:523`).
  - "AIM (REAL-TIME)" is labelled honestly.
  - "WILL" is real time only.
- **Follower INFO move rows** (`js/unitinfo.js:19-50`): REACH is in tiles and WIND-UP in seconds. The battle reads hexes and RECHARGE n TURNS, which comes from the same wind-up (`cardbattle.js:4206`).
  - `unitinfo.js:114` renames WIND-UP to COOLDOWN for some forms.
  - The card battle screens already show turns. The INFO page and the catalog do not.
- **Infodex** (`js/infodex.js:214`): "SP.ATK / AIM", where AIM is real time only.
- **Balance page** (`tools/balance.js:34`): `spd` is the raw moveSpeed. It still matters, as order and tier, but it is shown as a number, not the tier.
- **Equip card words:** "ATTACK SPEED", "ABILITY COOLDOWN", "SECONDS" and "TILES" (`js/cards.js:98-110, 229-248, 427`).

---

## 1. Counts

### Equip cards: 128 a player can own today

| Family | n | OK | DEAD | MISLEADING | REAL-TIME (works, clocked or worded in seconds) | UNCLEAR |
|---|---|---|---|---|---|---|
| Crystalline class cards | 6 | 4 | 2 | | | |
| Pack 1 element cards | 21 | 15 | 2 | 1 | 3 | |
| Wards | 9 | 9 | | | | |
| Series 2 species cards | 20 | 10 | 3 | 2 | 5 | |
| Technician class cards (cooldown) | 4 | | 3 | 1 | | |
| Card attacks (form, SPECIAL slot) | 4 | | | | | 4 |
| Mage auras | 21 | 21* | | | | |
| Brawler Opportunity | 3 | 3 | | | | |
| Tactic equip cards | 22 | 20 | 2 | | | |
| Player cards | 18 | | 18 (real-time kits, nothing in a battle) | | | |
| **Total** | **128** | **82** | **30** | **4** | **8** | **4** |

\* The auras work in a battle (the battle stage is one room, `js/battlestage.js:55`), but they are **decided cut** (2026-12-04, `INSTINCT-BATTLES.md` §2.8 item 25) and that is not built.

Of the 30 DEAD:
- 10 are REAL-TIME by origin: 7 attack-speed cards and 3 cooldown cards.
- 2 are dead because energy pays for the Ultimate: ENCORE and SHOWSTOPPER.
- 18 are Player cards.

### Other cards
- **Tactic/deck cards** (`CARD_CHANCE`, `js/cardbattle.js:2562-2701`): 81. 4 are BANNED (SURE THING, ALL-NIGHTER, HOUSE RULES, CASH OUT), which leaves 77 ownable.
  - 74 are OK: written for the card battle and vetted and playtested (`TACTIC-VETTING.md`, `TACTIC-PLAYTEST.md`). I spot-checked them; I did not trace each one.
  - 3 are DUPLICATE names: SHATTER, OVERCLOCK, CAPACITOR.
- **Cube options** (`js/cubeoptions.js:27-55`): 19.
  - 16 OK (spot-checked).
  - EVOLVE is DEAD: "Nothing for now", `off: true`.
  - CAPACITOR and GROUND are DUPLICATE names.
- **Energy chips:** one face per element plus NEUTRAL. All are MISLEADING: the face says "IN YOUR HAND IN A BATTLE…", but chips are never drawn since §9.44 (`js/energy.js:203-208`).

---

## 2. The 20 most glaring problems

**1. Attack speed (the owner's example).**
- **Where the player sees it** (fact):

  | Card | Words | Line |
  |---|---|---|
  | SPEED TRIAL | +50% ATTACK SPEED | `js/cards.js:64` |
  | PROTOTYPE X | +50% ATTACK SPEED | `js/cards.js:65` |
  | CHARGED WIRING | +5% ATTACK SPEED | `js/cards.js:79` |
  | ARC CAPACITOR | +10% ATTACK SPEED | `js/cards.js:80` |
  | SERVO OIL | +8% ATTACK SPEED | `js/cards.js:205` |
  | GYRO STABILIZER | +14% ATTACK SPEED | `js/cards.js:206` |
  | HUNTER OPTICS | +10% damage, +10% attack speed | `js/cards.js:207` |
  | OVERCLOCK CHIP | OVERCLOCK: every 12 s, +50% attack speed for 3 s | `js/cards.js:208` |
  | VOLTAGE FIELD | "FOLLOWERS IN IT … ATTACK +20% FASTER" | `js/cards.js:223, 231` |

  The status pin for SLOWED even borrows SPEED TRIAL's icon (`js/cardbattle.js:1402`).
- **What it does** (fact):
  - `equipBonus(f,"attackSpeed")` is read only by `followerRest` (`js/combat.js:368-371`), which shortens the real-time rest between attacks.
  - A card battle gives each follower one attack a turn and orders the round by **move pace** (`cardBattleSpeedOf`, `js/cardbattle.js:3141`), which no equip card touches.
  - So all eight cards, and half of HUNTER OPTICS, do **nothing in a card battle**.
  - OVERCLOCK CHIP still floats "OVERCLOCK" over its wearer every 12 real seconds in a battle (`js/cards.js:996`), for no effect.
- **Already decided:**
  - The attack-speed cards are cut (2026-12-04, `INSTINCT-BATTLES.md` §2.8 item 25; `EQUIP-CARDS-REWORK.md` §2.1, §3.5).
  - Then partly kept and re-made (2026-12-05, `EQUIP-CARDS-REWORK.md` §3.2, §3.3):
    - CHARGED WIRING becomes BATTERY: starts each battle with 1 energy of its element.
    - ARC CAPACITOR becomes SCAVENGER: a defeated enemy gives 1 energy.
    - SERVO OIL becomes HOVER: its MOVE passes over creatures.
    - GYRO STABILIZER becomes TARGET LOCK: +15% to the enemy it hit last round.
    - HUNTER OPTICS becomes +20% to an isolated enemy.
    - OVERCLOCK CHIP becomes: once a battle, a second basic attack.
    - SPEED TRIAL and PROTOTYPE X are cut.
  - **None of this is built.**

**2. Regrowth Sac heals in real time through a card battle**, planning included.
- Fact: `_equipAbilityTick` adds 0.5% max HP per real second (`js/cards.js:993-994`). It is called from `equipTick` every frame (`js/game.js:770`), with no battle check.
- In a battle, a REGROWTH SAC wearer refills while the player thinks: a 3-minute battle is about 90% of max HP. **(verify)**
- Proposal: "+5% max HP at the start of each of its turns", which is `EQUIP-CARDS-REWORK.md` §3.2.

**3. Card attacks probably misbehave in a battle (verify).** These are CRYSTAL SPIKE TRIO, SEARED CHARGE, VOLTAGE FIELD and WRAITHFIRE.
- Fact (a): `_cbReach` returns the card attack's reach for every attack kind but MOVE, SMASH and the Ultimate (`js/cardbattle.js:648`). It does this before the Mage rule, so:
  - a Brawler QUILLSTONE with SEARED CHARGE hits from 3 hexes;
  - ROTSHARD and EMBERCOWL with their cards reach 6 hexes instead of `mageReach`.
- Fact (b): a battle's basic hit is struck by the follower's real-time AI (`js/cardbattle.js:1951`). That AI calls `cardAttackTry` first (`js/npc.js:401, 433, 472`), and `followerAttack` returns without an everyday hit while a card attack is set (`js/combat.js:422`). So in a battle:
  - the card attack fires on its **real-seconds** wait (8–15 s, `js/cards.js:221-224, 711`);
  - between those, the BASIC ATTACK turn likely lands nothing and ends by the `actMax` timeout (`js/cardbattle.js:2196-2197`).
- No test covers card attacks in a card battle. `tests/followercombat.js:640-661` is real time only.
- `EQUIP-CARDS-REWORK.md` §4.3 says they "fire as a follower's turn already: RECHARGE in turns". **The code shows no such battle path.** This is a doc/code conflict.
- Proposal: make each one a battle card, a Secondary-like attack with RECHARGE n turns, or the form's basic with a twist; or drop the reach override until then.

**4. STATIC LOCK says "10% PER HIT TO GLITCH: ITS WIND-UPS FAIL FOR 0.5 SECONDS".**
- What it does in a battle: 0.5 s is part of a turn, and part of a turn counts as a whole one (`js/cardbattle.js:835-838`). A glitched enemy **loses its attack that turn** (`2115-2116`).
- So it is a 10%-a-hit skip of the enemy's attack: far stronger than the words. It also earns +1 Instinct (§9.45).
- Proposal: say it plainly ("10% a hit: the enemy loses its next attack"), or the rework's STATIC LOCK (`EQUIP-CARDS-REWORK.md` §3.1: a stun on an enemy under half, once a battle).

**5. ATTUNED CORE does nothing for a GROUND or WATER Elemental.**
- Fact: `_EQUIP_ATTUNED` (`js/cards.js:180`) has no `ground` or `water` key. `_equipProc`'s attuned branch finds no template and returns (`js/cards.js:1008`).
- ADOBE (ground, Elemental, `js/cards.js:47`) and HYDRA STONE (water, Elemental, `:48`) can wear it for nothing. The words list only the six old statuses (`js/cards.js:144`).
- Proposal: give GROUND its SLOW and WATER its SOAK (their everyday statuses, `GROUND-LINE.md`), or follow the rework's ATTUNED CORE row (§3.2).

**6. The Technician's cooldown cards do nothing in a battle.** These are SPARE PARTS KIT (−8% ABILITY COOLDOWN), CAPACITOR BANK (−14%), FIELD MULTITOOL (−10% cooldown, +10% HP) and DOUBLE CELL ("ITS ABILITY HOLDS TWO CHARGES").
- Fact: `equipBonus(f,"cooldown")` is read only by `techCooldown` (`js/techabilities.js:173`), the out-of-battle map abilities. DOUBLE CELL works only through `equipChargeSpend` there (`js/cards.js:1001-1004`).
- Battle recharge comes from the move's wind-up (`js/cardbattle.js:4206`).
- FIELD MULTITOOL is MISLEADING: its HP half works, its cooldown half does not.
- Decided cut 2026-12-04 and replaced by RIPOSTE (`EQUIP-CARDS-REWORK.md` §3.6). Not built.

**7. ENCORE and SHOWSTOPPER are dead in the players' game.**
- ENCORE: "after its Ultimate its meter starts at 25%" (`js/cardbattle.js:1984`).
- SHOWSTOPPER: "each hit it blocks adds 10% to its Ultimate meter" (`js/cards.js:918`).
- With energy on, the Ultimate is paid in energy and the meter is forced to 100 to fire it (`js/cardbattle.js:1959`). The meter buys nothing.
- Proposal:
  - ENCORE: "after its Ultimate, 1 energy of its element back to it".
  - SHOWSTOPPER: "a hit it blocks: +1 energy into your bank" (fits §9.44).

**8. Energy chip faces are stale.**
- NEUTRAL says "IN YOUR HAND IN A BATTLE: PAYS ANY COST…". Each element says "IN YOUR HAND IN A BATTLE: FIRE FOR AN ATTACK" (`js/energy.js:203-208`).
- Since §9.44 chips are **never drawn**; they set the element of the energy Instinct puts into the bank (`js/cardbattle.js:3346`, `INSTINCT-BATTLES.md` §9.44). The NEUTRAL line "KEPT ON A NEUTRAL FOLLOWER: +10%" also needs checking against the bank rule.
- Proposal: "IN A BATTLE: YOUR BANK'S ENERGY COMES IN FIRE, IN ITS SHARE OF YOUR CHIPS · GIVEN UP FOR GOOD: EVOLVES A FOLLOWER INTO ITS FIRE FORM."

**9. Every Pack 1 and Series 2 status card is worded in seconds.**
- The cards:
  - CINDERBRAND: "BURN: 3 DAMAGE A SECOND FOR 3 SECONDS"
  - MIREBLIGHT: "…40% WEAKER FOR 4 SECONDS"
  - RIME SNARE: "SLOW BY 25% FOR 2 SECONDS"
  - PINCER CLAMP: 30%, 2 s
  - NEMATOCYST: 30%, 3 s
  - The words come from `js/cards.js:101-111`.
- They do work in a battle: 3 s is 2 turns, 4 s is 2 turns, 2 s is 1 turn, and the burn ticks about 6 damage a turn. But the tactic cards say "[[BURNING]] 2 turns", so the two families speak different units.
- Proposal: generate these words in turns, via `_cbTurns`, when `decksInGame()`. Longer term, the rework's sure-effect rows (§3.1, §3.2).

**10. TIDE SHELL ("blocked; ready again 8 seconds after a block") and AMORPHOUS BODY ("after 5 seconds without being hit…") run on the wall clock** (`js/cards.js:984-987`).
- In a battle their rate depends on how long the player spends planning: a slow planner gets a Shell Block almost every round, and Absorb on most first hits.
- The rework rows:
  - TIDE SHELL: first hit each battle; ready again 3 turns after a block.
  - AMORPHOUS BODY: a round after an unhit round.

**11. HUNTER OPTICS** is half dead: the +10% damage works, the +10% attack speed does nothing. Item 1 gives the rework.

**12. Two cards named CAPACITOR do different things.**
- The tactic CAPACITOR: gain 2 bank energy, and the next Secondary costs 1 less (`CARD_CHANCE.capacitor`).
- The Technomancer cube option CAPACITOR: energy on followers does not lapse this round (`js/cubeoptions.js:37`, `cardbattle.js:3334`).
- Both can be in front of the player in the same battle. There is also the equip CAPACITOR BANK.
- Proposal: rename one (the cube's, for example, to HOLD CHARGE).

**13. OVERCLOCK means three things.**
- The TEAM card OVERCLOCK: each walks 1 hex farther for 2 turns (`js/cardbattle.js:2675`).
- The equip OVERCLOCK CHIP: attack speed.
- Its floating word "OVERCLOCK".
- The TEAM card is the only card in the game that really acts on battle "speed".

**14. SHATTER is both an equip tactic card and a deck card.**
- The equip SHATTER: +40% to a slowed or stunned enemy (`js/cards.js:319`).
- The deck SHATTER (`shatter_tc`): ×2 on a SLOWED enemy, the slow spent, SHREDDED.
- Same name, different rules. Proposal: rename the equip one (for example, COLD SNAP).

**15. GROUND is a cube option and also an element.**
- The Mutator's GROUND clears statuses (`js/cubeoptions.js:43`).
- GROUND has also been the element since 2026-12-11.
- Smaller clashes of the same kind: SWAP (deck card vs GRAVITY ENGINEER's kit word), MEND (deck card vs BLOOM's MEND), RIPTIDE vs RIPTIDE CURRENT, and STATIC FIELD (the RESONANCE card) vs the `static_field` id of JOLT.

**16. All 18 Player cards are real-time kits.** Their words cover gun rounds, relays, the lamp, the serum pool, Crystal revivals, shots jumping, "fires 20% slower" and seconds (`js/cards.js:372-421`).
- Nothing in a card battle reads them, and the cube's own battle cards (the cube options) ignore them (`js/cubeoptions.js:13`: "NOT BUILT: … what a worn Player card does to an option (§5e)").
- FORGEMASTER reads "NOTHING FOR NOW" everywhere.
- They are still dealt by Series 2 at Prototype and sold, at 350 shards each (`js/cards.js:1232-1245, 1343-1344`).
- Decided: "kept for now, to be tied into the new system later" (`EQUIP-CARDS-REWORK.md` §2.5).
- Proposal: until they are tied in, say OUT OF BATTLE on their face, or stop dealing them.

**17. No equip card touches the stats the battle is decided by:** speed tier/order, ACCURACY or INTELLIGENCE.
- The "speed" family points at a stat that no longer exists in fights, while the real one (pace: order and hexes) has no card.
- Proposal: a home for the speed cards in battle terms. Each is the owner's call:
  - "walks 1 hex farther" (as TEAM OVERCLOCK does);
  - "acts first among ties in the round's order";
  - "+1 speed tier";
  - "+10 ACCURACY points";
  - "its Secondary costs 1 less".

**18. The decided cut of 30 and the approved rework are 16 days old and unbuilt.**
- `INSTINCT-BATTLES.md` §2.8 item 25 (2026-12-04) and `EQUIP-CARDS-REWORK.md` (shape approved, every open question answered 2026-12-05).
- `BATTLE-PLAN.md:49-50` lists both as "Decided, not built".
- So most of what the owner is noticing already has a ruling; building it is the fix. This includes the 21 auras and the 6 Crystalline cards (4 of which work, but are cut).

**19. Stats shown to the player in real-time units.**
- Catalog "SPEED n tiles/s" (`tools/catalog.js:45`).
- INFO move rows: REACH in tiles, WIND-UP/COOLDOWN in seconds (`js/unitinfo.js:19-50, 114`).
- Infodex "AIM" (`js/infodex.js:214`).
- The battle reads the FAST/NORMAL/SLOW tier, hexes and RECHARGE n TURNS.
- Proposal: show SPEED as the tier and RECHARGE in turns on the INFO card and the catalog (the battle already computes both: `cardBattleSpeedTier`, `_cbTurns`).

**20. Smaller wording and number issues.**
- The OPPORTUNITY cards (PRESSURE SPUR, FAULTLINE TALON, RUPTURE FANG) say "A RACE WEAK TO ITS TYPE" (`js/cards.js:142`). The game calls it a family/species since the creatures went (2026-12-11). The effect itself works (`js/damage.js:222-231`).
- STORM HEART (NOVA "every 6th hit… within 1.5 TILES"):
  - it works, but a follower lands about one hit a turn, so it is about every 6 turns;
  - the words are in tiles, not hexes.
  - The rework's reading is "every 3rd hit … beside the target".
- The Mage auras' words say "WITHIN 4 TILES IN ITS ROOM". They work on the battle stage by distance, but they are decided cut.

---

## 3. Every equip card (128)

**Columns:**
- "Who": the follower (or cube) that can wear it.
- "Battle today": what the code does in a card battle.
- **Verdicts:** OK, DEAD, MISLEADING, REAL-TIME (works, but clocked or worded in seconds), UNCLEAR, DUPLICATE.
- "Direction": **proposals** unless marked *Decided*. "R:" cites `EQUIP-CARDS-REWORK.md`.

### 3.1 Crystalline class cards (`js/cards.js:63-66`; sold as singles at 650, no pack)
| id | Name | Who | Words | Battle today | Verdict | Direction |
|---|---|---|---|---|---|---|
| impact_test | IMPACT TEST | Brawler | +50% ATTACK DAMAGE | ATK ×1.5 (`levels.js:108`) | OK | *Decided cut* (R §3.5) |
| stress_tested | STRESS TESTED | Brawler | +50% MAXIMUM HEALTH | HP ×1.5 | OK | *Decided cut* |
| power_surge | POWER SURGE | Mage | +50% ELEMENTAL ATTACK POWER | SP.ATK ×1.5 | OK | *Decided cut* |
| speed_trial | SPEED TRIAL | Mage | +50% ATTACK SPEED | nothing (`combat.js:368`) | DEAD (real-time) | *Decided cut* |
| prototype_x | PROTOTYPE X | Technician | +50% ATTACK SPEED | nothing | DEAD (real-time) | *Decided cut* |
| core_reinforcement | CORE REINFORCEMENT | Technician | +50% MAXIMUM HEALTH | HP ×1.5 | OK | *Decided cut* |

### 3.2 Pack 1 element cards (`js/cards.js:72-96`; worn by a follower of the element)
| id | Name | Rarity | Words | Battle today | Verdict | Direction |
|---|---|---|---|---|---|---|
| ember_plating | EMBER PLATING | Unrefined | +5% ATTACK | ATK ×1.05 | OK | R: its hit BURNS 1 turn |
| furnace_heart | FURNACE HEART | Refined | +10% ATTACK | ATK ×1.10 | OK | R: +25% to a BURNING enemy |
| cinderbrand | CINDERBRAND | Precision | 15% PER HIT TO BURN: 3 DAMAGE A SECOND FOR 3 SECONDS | 15%: burning about 2 turns, about 6 a turn (`cards.js:1013`; `cardbattle.js:842-850`) | REAL-TIME (words) | Words in turns; R: spreads the burn to neighbours, +1 turn |
| venom_gland | VENOM GLAND | Unrefined | +5% SPECIAL ATTACK | SP.ATK ×1.05 (every hit's elemental part, `damage.js:188-190`) | OK | R: its hit POISONS 1 turn |
| corrosive_reservoir | CORROSIVE RESERVOIR | Refined | +10% SPECIAL ATTACK | SP.ATK ×1.10 | OK | R: +20% to a statused enemy |
| mireblight | MIREBLIGHT | Precision | 15%: POISON, 40% WEAKER FOR 4 SECONDS | 15%: toxicWeakened (the battle's POISONED), about 2 turns | REAL-TIME (words) | Words in turns; R: SHREDS 2 turns |
| charged_wiring | CHARGED WIRING | Unrefined | +5% ATTACK SPEED | nothing | DEAD (real-time) | *Decided:* BATTERY (R §3.3) |
| arc_capacitor | ARC CAPACITOR | Refined | +10% ATTACK SPEED | nothing | DEAD (real-time) | *Decided:* SCAVENGER (R §3.3) |
| static_lock | STATIC LOCK | Precision | 10%: GLITCH, WIND-UPS FAIL FOR 0.5 SECONDS | 10%: the enemy loses its attack next turn (`cardbattle.js:2115-2116`) | MISLEADING | Say "loses its next attack"; R: a stun under half health, once |
| frost_lining | FROST LINING | Unrefined | +5% DEFENSE | DEF ×1.05 | OK | R: its BLOCK cuts 60% |
| permafrost_shell | PERMAFROST SHELL | Refined | +10% DEFENSE | DEF ×1.10 | OK | R: after a block, next hit SLOWS |
| rime_snare | RIME SNARE | Precision | 20%: SLOW BY 25% FOR 2 SECONDS | 20%: SLOWED 1 turn, fewer hexes; sets up SHATTER combos | REAL-TIME (words) | Words in turns; R: slow a flanked enemy |
| flux_cell | FLUX CELL | Unrefined | +5% MAXIMUM HP | HP ×1.05 | OK | R: LONG STRIDE, MOVE +1 hex |
| vortex_core | VORTEX CORE | Refined | +10% MAXIMUM HP | HP ×1.10 | OK | R: its hit pulls 1 hex |
| siphon_field | SIPHON FIELD | Precision | 15%: HEAL 10% OF THE DAMAGE DEALT | as written (`cards.js:1009`) | OK | R: 20% every hit |
| impact_studs | IMPACT STUDS | Unrefined | +5% DAMAGE DEALT | ×1.05 every hit (`helpers.js:200`) | OK | R: its hit pushes 1 hex |
| bedrock_matrix | BEDROCK MATRIX | Refined | +10% DAMAGE DEALT | ×1.10 | OK | R: SURE FOOTING |
| repulsor_pulse | REPULSOR PULSE | Precision | 15%: KNOCK THE TARGET BACK | 15%: pushed by 0.22/0.28 ≈ 0.8 tile (`combat.js:234`; how it rounds to hexes: verify) | OK | R: push; a blocked push +25% |
| sap_vein | SAP VEIN | Unrefined | +25% TO WHAT ITS MEND HEALS | `bloomMendMult` (`cards.js:1277`) | OK | R: mends the most hurt ally in 2 hexes |
| nectar_heart | NECTAR HEART | Refined | +50% TO WHAT ITS MEND HEALS | as above | OK | R: allies beside heal 5% a turn |
| dewburst | DEWBURST | Precision | 15%: ITS MEND HEALS 3 TIMES AS MUCH | in the MEND (`cards.js:1271-1277`) | OK | R: MEND also cleanses |

### 3.3 Wards (`js/cards.js:156-178`; any follower; Refined; Pack 1)
| id | Name | Words | Battle today | Verdict |
|---|---|---|---|---|
| ward_fire | HEAT SHIELD | RESISTS FIRE: THE FIRE PART OF A HIT ON IT DOES 30% LESS | element part ×0.7 (`damage.js:214`) | OK |
| ward_electric | GROUNDING STRAP | the same, ELECTRIC | the same | OK |
| ward_ice | INSULATED HIDE | ICE | the same | OK |
| ward_flux | PHASE ANCHOR | FLUX | the same | OK |
| ward_core | SHOCK PADDING | CORE | the same | OK |
| ward_toxic | FILTER MASK | TOXIC | the same | OK |
| ward_blossom | WEED BARRIER | BLOOM | the same | OK |
| ward_water | SEALANT COAT | WATER | the same (dealt once water is found) | OK |
| ward_ground | RUBBLE GUARD | GROUND | the same | OK |

### 3.4 Series 2 species cards (`js/cards.js:192-212`; worn by a form of that family)
| id | Name | Family | Rarity | Words | Battle today | Verdict | Direction |
|---|---|---|---|---|---|---|---|
| chitin_scale | CHITIN SCALE | Spine-legged | U | +8% DEFENSE | DEF ×1.08 | OK | R: BLOCK cuts 60% |
| barnacle_bracer | BARNACLE BRACER | Spine-legged | R | +14% MAXIMUM HP | HP ×1.14 | OK | R: first hit a round −20% |
| pincer_clamp | PINCER CLAMP | Spine-legged | P | 15%: SLOW BY 30% FOR 2 SECONDS | SLOWED 1 turn | REAL-TIME (words) | R: HOLDS, no MOVE next turn |
| tide_shell | TIDE SHELL | Spine-legged | Proto | SHELL BLOCK: NEXT HIT BLOCKED; READY AGAIN 8 SECONDS AFTER A BLOCK | the next enemy hit takes 0; re-arms after 8 real s, planning included (`cards.js:984`) | REAL-TIME | R: first hit each battle; again 3 turns after |
| mantle_gel | MANTLE GEL | Mollusk | U | +8% MAXIMUM HP | HP ×1.08 | OK | R: heals 25% of what a block keeps off |
| nacre_pearl | NACRE PEARL | Mollusk | R | +14% DEFENSE | DEF ×1.14 | OK | R: a blocked hit puts no status |
| siphon_slime | SIPHON SLIME | Mollusk | P | 15%: HEAL 12% OF THE DAMAGE | as written | OK | R: 15% every hit |
| regrowth_sac | REGROWTH SAC | Mollusk | Proto | REGROWTH: 0.5% OF MAX HP EVERY SECOND | heals by the real clock **during battles**, planning included (`cards.js:993-994`, `game.js:770`) | REAL-TIME (bug) | R: +5% at the start of its turns |
| raw_shard | RAW SHARD | Elemental | U | +8% SPECIAL ATTACK | SP.ATK ×1.08 | OK | R: RESONANCE, energy +15% |
| focusing_prism | FOCUSING PRISM | Elemental | R | +14% SPECIAL ATTACK | SP.ATK ×1.14 | OK | R: its element's cards cost 1 less |
| attuned_core | ATTUNED CORE | Elemental | P | 12%: ITS OWN ELEMENT'S STATUS (BURN, POISON, GLITCH, SLOW, SIPHON OR KNOCKBACK) | works for the 7 old elements; **nothing for GROUND (ADOBE) or WATER (HYDRA STONE)** (`cards.js:180, 1008`); electric's glitch costs a turn (#4) | MISLEADING | Add ground/water; R: a status for 1 turn |
| storm_heart | STORM HEART | Elemental | Proto | NOVA: EVERY 6TH HIT BURSTS ON EVERY ENEMY WITHIN 1.5 TILES FOR 60% SP.ATK | works (`cards.js:965-969`), about every 6 turns | OK (words in tiles) | R: every 3rd hit, beside the target, 50% |
| servo_oil | SERVO OIL | Drone | U | +8% ATTACK SPEED | nothing | DEAD (real-time) | *Decided:* HOVER (R §3.2) |
| gyro_stabilizer | GYRO STABILIZER | Drone | R | +14% ATTACK SPEED | nothing | DEAD (real-time) | *Decided:* TARGET LOCK |
| hunter_optics | HUNTER OPTICS | Drone | P | +10% DAMAGE · +10% ATTACK SPEED | damage half only | MISLEADING | *Decided:* +20% to an isolated enemy |
| overclock_chip | OVERCLOCK CHIP | Drone | Proto | OVERCLOCK: EVERY 12 SECONDS, +50% ATTACK SPEED FOR 3 SECONDS | nothing; still pops "OVERCLOCK" every 12 real s (`cards.js:996`) | DEAD (real-time) | *Decided:* once a battle, a second basic attack |
| gel_membrane | GEL MEMBRANE | Jelly | U | +8% MAXIMUM HP | HP ×1.08 | OK | R: statuses on it −1 turn |
| stinger_tendril | STINGER TENDRIL | Jelly | R | +14% ATTACK | ATK ×1.14 | OK | R: an attacker is POISONED |
| nematocyst | NEMATOCYST | Jelly | P | 18%: POISON 30% WEAKER FOR 3 SECONDS | POISONED 2 turns | REAL-TIME (words) | R: POISONS 2 turns, sure |
| amorphous_body | AMORPHOUS BODY | Jelly | Proto | ABSORB: AFTER 5 SECONDS WITHOUT BEING HIT, NEXT HIT −40% | real clock (`cards.js:985-986`) | REAL-TIME | R: after an unhit round |

### 3.5 Technician class cards (`js/cards.js:214-217`)
| id | Name | Rarity | Words | Battle today | Verdict | Direction |
|---|---|---|---|---|---|---|
| spare_parts_kit | SPARE PARTS KIT | U | −8% ABILITY COOLDOWN | nothing (`techabilities.js:173`, map abilities only) | DEAD (real-time) | *Decided cut*; RIPOSTE (R §3.6) |
| capacitor_bank | CAPACITOR BANK | R | −14% ABILITY COOLDOWN | nothing | DEAD (real-time) | *Decided cut* |
| field_multitool | FIELD MULTITOOL | P | −10% ABILITY COOLDOWN · +10% MAXIMUM HP | HP half only | MISLEADING | *Decided cut* |
| double_cell | DOUBLE CELL | Proto | ITS ABILITY HOLDS TWO CHARGES | nothing in a battle | DEAD (real-time) | *Decided cut* |

### 3.6 Card attacks (`js/cards.js:221-224`; the form's SPECIAL ATTACK slot; Prototype, Series 2)
| id | Name | Form | Words | Battle today | Verdict | Direction |
|---|---|---|---|---|---|---|
| crystal_spike_trio | CRYSTAL SPIKE TRIO | Rotshard (Mage) | 3 spikes within 6 TILES, 1.5× ATK, stun 0.5 s, poison 3 s, READY AGAIN EVERY 8 SECONDS | reach → 6 for its basic hit (`cardbattle.js:648`); the effect probably fires from the real-time AI on its seconds clock, and BASIC turns whiff between (#3) | UNCLEAR (verify) | A battle card with RECHARGE n turns |
| seared_charge | SEARED CHARGE | Quillstone (Brawler) | shoulder-check within 3 TILES, 1.5×, knocked 2 TILES | reach → 3 hexes for a Brawler; the same suspicion | UNCLEAR (verify) | The same |
| voltage_field | VOLTAGE FIELD | Static Orb (Brawler) | field 2 TILES for 5 s: MOVE +30%, ATTACK +20% FASTER; enemies 0.1× every 0.5 s; wait 14 s | reach → 2; attack-speed half dead; field ticks held in turns (`_voltUntil`, `cardbattle.js:840`) | UNCLEAR | The same; drop the "attack faster" |
| wraithfire | WRAITHFIRE | Embercowl (Mage) | gives 25% HP, ghost 4 s, touch damage, blast 2 TILES, wait 15 s | reach → 6; a real-time ghost | UNCLEAR | The same |

### 3.7 Mage auras (`js/cards.js:259-282, 288`; a Mage of the element; 21)
All 21 (KINDLING BAND / HEARTH SIGIL / INFERNO CROWN … THORN BAND / PETAL SIGIL / EVERBLOOM CROWN):
- **Words:** "AURA: +5% / 7.5% / 10% ATTACK TO EVERY FOLLOWER WITHIN 4 TILES IN ITS ROOM". The Crowns add "· EACH OF THEIR HITS: 10% TO <status>".
- **Battle today:** works. The aura tick runs on the battle stage, which is one room (`js/battlestage.js:55`, `cards.js:1081-1113`). The Crowns' status rolls have the same "seconds" issue as Pack 1.
- **Verdict:** OK, but **Decided cut** (2026-12-04; R §3.5) and not built.

### 3.8 Brawler Opportunity (`js/cards.js:283-287`)
| id | Name | Rarity | Words | Battle today | Verdict |
|---|---|---|---|---|---|
| pressure_spur | PRESSURE SPUR | R | +20% PER WEAKNESS IT EXPLOITS: ELEMENT MATCH-UP, A RACE WEAK…, STUNNED OR SLEEPING | as written (`damage.js:222-231`) | OK ("RACE" wording) |
| faultline_talon | FAULTLINE TALON | P | +30% … | as above | OK |
| rupture_fang | RUPTURE FANG | Proto | +40% … | as above | OK |

### 3.9 Tactic equip cards (`js/cards.js:301-348`; any follower; Series 2)
| id | Name | Rarity | Words (Instinct game) | Battle today | Verdict | Direction |
|---|---|---|---|---|---|---|
| thorns | THORNS | R | WHEN IT BLOCKS A HIT, THE ATTACKER TAKES 50% OF ITS ATTACK BACK | `cards.js:919-920` | OK | |
| braced | BRACED | R | AFTER IT BLOCKS, ITS NEXT ATTACK +50% | `cards.js:917, 928-931` | OK | |
| bulwark | BULWARK | P | WHILE IT BLOCKS, ALLIES BESIDE IT TAKE 50% LESS | `cards.js:933-936` | OK | |
| flanker | FLANKER | R | +30% TO AN ENEMY WITH ANOTHER FOLLOWER ON ITS FAR SIDE | `cards.js:895-896` | OK | |
| frontliner | FRONTLINER | U | 20% LESS FROM AN ENEMY WHILE NO OTHER FOLLOWER IS NEARER | `cards.js:904-908` | OK | |
| hit_and_run | HIT AND RUN | P | AFTER ITS ATTACK IN A CARD BATTLE, IT STEPS A HEX BACK | `cardbattle.js:1986` | OK | |
| follow_up | FOLLOW-UP | R | +25% TO AN ENEMY ANOTHER FOLLOWER HIT THIS ROUND | keyed on `_cb.round` (`cards.js:884, 897`) | OK | |
| shatter | SHATTER | R | +40% TO A SLOWED OR STUNNED ENEMY | `cards.js:898` | OK / DUPLICATE name | Rename (vs the deck card SHATTER) |
| berserk | BERSERK | P | UP TO +50% THE LOWER ITS HEALTH | `cards.js:899` | OK | |
| glass_cannon | GLASS CANNON | P | +25% DAMAGE, BUT ITS BLOCK CUTS ONLY 25% | `cards.js:900, 912` | OK | |
| gambler | GAMBLER | R | EACH HIT 60% OR 160% BY CHANCE | `cards.js:901` | OK | |
| last_stand | LAST STAND | Proto | UNDER A THIRD, A HIT IT BLOCKS DOES NOTHING | `cards.js:913` | OK | |
| spiked_plating | SPIKED PLATING | R | AN ENEMY THAT HITS IT UP CLOSE TAKES 25% BACK | `cards.js:922-927` | OK | |
| lucky_draw | LUCKY DRAW | R | FIRST TURN: HAND +1, DRAW +1 | §9.47 | OK | |
| sleight | SLEIGHT | Proto | HAND +1, DRAW +1 EACH TURN | §9.47 | OK | |
| stacked_deck | STACKED DECK | P | YOU SEE YOUR DECK'S TOP CARD | `cardbattle.js:3534` | OK | |
| second_wind | SECOND WIND | P | FIRST TIME UNDER A THIRD: A PERFECT BLOCK TO YOUR HAND | `cardbattle.js:3539` | OK | |
| finisher | FINISHER | R | WHEN IT DEFEATS AN ENEMY, YOU DRAW A CARD | `cardbattle.js:3540` | OK | |
| encore | ENCORE | P | AFTER ITS ULTIMATE, ITS METER STARTS AT 25% | sets the meter; the Ultimate is paid in energy (`cardbattle.js:1959, 1984`) | DEAD | "After its Ultimate: 1 energy of its element back" (proposal) |
| showstopper | SHOWSTOPPER | R | EACH HIT IT BLOCKS ADDS 10% TO ITS ULTIMATE METER | the meter buys nothing with energy on | DEAD | "A blocked hit: +1 bank energy" (proposal) |
| sapper | SAPPER | U | ITS HIT ON A BLOCKING ENEMY ENDS THAT BLOCK | `cards.js:887` | OK | |
| shield_bash | SHIELD BASH | R | WHEN IT BLOCKS, ENEMIES BESIDE IT ARE PUSHED A HEX | `cardbattle.js:3660` | OK | |

### 3.10 Player cards (`js/cards.js:372-421`; the cube of that class; Prototype; Series 2 and Side Quest)
All 18 are **DEAD in a card battle and REAL-TIME in their words**. Nothing in `js/cardbattle.js` or `js/cubeoptions.js` reads a worn Player card (`cubeoptions.js:13`).
- **Gambler (id `gunslinger`), words about its gun's rounds:**
  - INCENDIARY GUNNER, BLIGHT SHOOTER and BREACH GUNNER: every hit sets the status, in seconds.
  - ARC SLINGER: shots jump 2.6 TILES.
  - CRYO MARKSMAN: freeze 1.25 s, "GUN FIRES 20% SLOWER".
  - RIFT RUNNER: pull.
  - SEED GUNNER: seedfall every 5th shot, 2 s.
- **Technomancer:**
  - FORGEMASTER: "NOTHING FOR NOW".
  - SMOG ENGINEER and CRYO TECH: relays within 3 TILES.
  - ARC WARDEN: lamp zaps every 2 s.
  - GRAVITY ENGINEER: SWAP once in 60 s.
  - BULWARK ENGINEER: shield 3 TILES for 20 s.
  - GROVE ENGINEER: relays mend 1% every 3 s.
- **Mutator:**
  - ASH SURGEON and PLAGUE DOCTOR: serum pool statuses.
  - CRYO GENETICIST: free revival at the Crystal.
  - HERBALIST: the pool heals +50%.
- *Decided:* kept for now, tied in later (R §2.5).
- Proposal: tie each to the class's cube options (for example, a role element on WHEEL/JACKPOT or on the cube's TEAM cards), or label them OUT OF BATTLE and stop dealing them until then.

---

## 4. Tactic (deck) cards, TEAM, RESONANCE (`js/cardbattle.js:2562-2701`; costs `js/decks.js:60`)

These were written for the card battles and vetted (`TACTIC-VETTING.md`, `CARD-SET-3-VETTING.md`) and playtested (`TACTIC-PLAYTEST.md`). Their faces speak turns, hexes, blocks and energy. **I spot-checked them; I did not trace each one in code.** Verdict OK unless noted.

| id | Name | Class / element | Cost | Type | Face | Verdict |
|---|---|---|---|---|---|---|
| heavy_blow | HEAVY BLOW | Brawler | 2 | MODIFY | ×1.5, all physical; PUSH 1 | OK |
| guard_break | GUARD BREAK | Brawler | 1 | MODIFY | a BLOCK does not halve it; breaks the block | OK |
| elem_surge | ELEMENTAL SURGE | Mage | 2 | MODIFY | its status lands for sure | OK |
| perfect_block | PERFECT BLOCK | Technician | 1 | MODIFY | the first hit does nothing | OK |
| counter | COUNTER | Technician | 2 | MODIFY | hits back the first attacker | OK |
| quick_step | QUICK STEP | Brawler | 1 | TWICE | two roster tiles | OK |
| focus | FOCUS | Mage | 0 | ACTION | next attack ×2, cannot miss | OK |
| rally | RALLY | Technician | 2 | ACTION | 2 nearest heal 15%, cleansed | OK |
| tag_team | TAG TEAM | Brawler | 2 | MODIFY | TAGGED: next attack ×1.5 | OK |
| overcharge | OVERCHARGE | Mage | 3 | MODIFY | ×2, no order next round | OK |
| cover | COVER | Technician | 1 | ACTION | takes the next hit for an ally beside | OK |
| crushing_tide | CRUSHING TIDE | water | 2 | ACTION | half basic to each; 50% PUSH | OK |
| seep | SEEP | toxic | 1 | MODIFY | POISONED 2 turns | OK |
| fester | FESTER | toxic | 1 | MODIFY | ×1.5 to a statused enemy | OK |
| linger | LINGER | toxic | 1 | ACTION | its statuses +1 turn | OK |
| contagion | CONTAGION | toxic | 2 | ACTION | neighbours POISONED 2 | OK |
| corrode | CORRODE | toxic | 2 | MODIFY | SHREDDED 2 (+25%) | OK |
| virulence | VIRULENCE | toxic | 2 | ACTION | 3 turns: its hits poison | OK |
| noxious_cloud | NOXIOUS CLOUD | toxic | 2 | ACTION | 2 hexes: POISONED 2 | OK |
| splash | SPLASH | water | 1 | MODIFY | neighbours SOAKED 2 | OK |
| undertow | UNDERTOW | water | 1 | ACTION | PULL 2 hexes | OK |
| wash_away | WASH AWAY | water | 1 | ACTION | cleanses | OK |
| riptide | RIPTIDE | Brawler, water | 2 | MODIFY | PUSH 2, SOAKED 2 | OK (name near RIPTIDE CURRENT) |
| elem_block | ELEMENTAL BLOCK | core | 2 | MODIFY | first hit nothing; striker takes its status | OK |
| tidal_surge | TIDAL SURGE | water | 2 | ACTION | the line: PUSH 2, SOAKED 2 | OK |
| adrenaline | ADRENALINE | Brawler, fire | 3 | TWICE | two roster tiles | OK |
| double_time | DOUBLE TIME | Mage, electric | 3 | TWICE | two tiles, 2nd free | OK |
| charge | CHARGE | fire | 1 | MODIFY | ×1.5 if it moved | OK |
| breakthrough | BREAKTHROUGH | fire | 2 | MODIFY | PUSH 1, it steps in | OK |
| inferno_lash | INFERNO LASH | fire | 2 | MODIFY | all fire; BURNING 2 | OK |
| flashpoint | FLASHPOINT | fire | 3 | MODIFY | on BURNING: SHREDDED, spread | OK |
| kindle | KINDLE | electric | 0 | ACTION | +1 energy of its own | OK |
| conduit_tc | CONDUIT | electric | 1 | ACTION | moves 2 energy to an ally | OK |
| attune | ATTUNE | electric | 1 | MODIFY | carries its element | OK |
| static_field | JOLT | electric | 2 | ACTION | 2 hexes: GLITCHED 1 | OK (id = STATIC FIELD, the RESONANCE card's name) |
| capacitor | CAPACITOR | electric | 3 | ACTION | +2 bank energy; next Secondary −1 | DUPLICATE name (the cube's CAPACITOR) |
| discharge | DISCHARGE | electric | 1 | MODIFY | +½ per energy on it | OK |
| mark | MARK | ice | 1 | ACTION | SHREDDED 2 | OK |
| backlash | BACKLASH | ice | 1 | MODIFY | ×2 if hit this round or the last | OK |
| finish | FINISH | ice | 2 | MODIFY | ×2 under a third | OK |
| pierce | PIERCE | ice | 1 | MODIFY | ignores a BLOCK; SLOWED 1 | OK |
| stalk | STALK | ice | 1 | ACTION | 2 hexes toward; +25% next basic | OK |
| shatter_tc | SHATTER | ice | 3 | MODIFY | on SLOWED ×2, slow spent, SHREDDED | DUPLICATE name (equip SHATTER) |
| swap | SWAP | flux | 1 | ACTION | trades places with an ally in 3 | OK (word shared with GRAVITY ENGINEER) |
| smoke_step | SMOKE STEP | flux | 1 | ACTION | 2 hexes away; only adjacent can target | OK |
| bait | BAIT | flux | 1 | ACTION | that enemy goes for it | OK |
| void_pull | VOID PULL | flux | 2 | ACTION | PULL 2; BLINDED 1 | OK |
| phase_swap_tc | PHASE SWAP | flux | 3 | ACTION | trades with the nearest enemy; SHREDDED | OK |
| shield_wall | SHIELD WALL | core | 2 | ACTION | half damage | OK |
| intercept | INTERCEPT | core | 1 | ACTION | takes the first hit | OK |
| quake | QUAKE | core | 2 | ACTION | half basic, PUSH 1 | OK |
| brace | BRACE | core | 0 | MODIFY | the block lasts a round more | OK |
| bastion | BASTION | core | 3 | MODIFY | 2 hits nothing; strikers SHREDDED | OK |
| mend | MEND | blossom | 1 | ACTION | heals 25% | OK (name shared with BLOOM's MEND) |
| cleanse | CLEANSE | blossom | 1 | ACTION | cleanses | OK |
| restore | RESTORE | blossom | 2 | ACTION | 10% and +1 energy each | OK |
| stand_firm | STAND FIRM | blossom | 2 | ACTION | cannot fall below 1 | OK |
| bloom_burst | BLOOM BURST | blossom | 2 | MODIFY | allies beside heal 10% | OK |
| raw_power | RAW POWER | — | 1 | MODIFY | ×1.5, no status | OK |
| honed_edge | HONED EDGE | — | 1 | MODIFY | ×1.5 if Slashing | OK |
| affinity | AFFINITY | electric | 1 | MODIFY | own energy +20% each | OK |
| amped | AMPED | electric | 1 | MODIFY | +25%, and next 2 basics | OK |
| handoff | HANDOFF | blossom | 1 | MODIFY | an ally beside hits too | OK |
| on_a_roll | ON A ROLL | fire | 1 | ACTION | each knockout +25% all battle | OK |
| refresh | REFRESH | Mage, electric | 1 | ACTION | allies beside: Secondary ready | OK |
| hold_the_line | HOLD THE LINE | — | 3 | TEAM | next hit on each nothing | OK |
| power_share | POWER SHARE | — | 2 | TEAM | +1 own energy each | OK |
| overclock | OVERCLOCK | — | 1 | TEAM | each walks 1 hex farther, 2 turns | DUPLICATE name (OVERCLOCK CHIP) |
| blast_shield | BLAST SHIELD | — | 1 | TEAM | spread hits nothing | OK |
| for_the_fallen | FOR THE FALLEN | — | 1 | TEAM | +25% per fallen | OK |
| res_ember_forge | EMBER FORGE | fire | 2 | RES | fire +35%, not a Brawler's | OK |
| res_static_field | STATIC FIELD | electric | 2 | RES | Secondaries −1 | OK |
| res_frosted_ground | FROSTED GROUND | ice | 2 | RES | guard cards −1 | OK |
| res_warp_field | WARP FIELD | flux | 2 | RES | ACTION cards −1 | OK |
| res_miasma | MIASMA | toxic | 2 | RES | toxic cards −1 | OK |
| res_greenhouse | GREENHOUSE | blossom | 2 | RES | heals +35% | OK |
| res_riptide_current | RIPTIDE CURRENT | water | 2 | RES | push/pull cards −1 | OK |
| sure_thing, all_nighter, house_rules, cash_out | (banned) | — | — | — | — | BANNED, not ownable |

Rarity is by cost (`js/decks.js:114-115`): 0–1 Unrefined, 2 Refined, 3+ Precision, TWICE Prototype.

## 5. Cube options (`js/cubeoptions.js:27-55`; the player's class; 3 power a battle, once a round)

| id | Name | Class | Level / cost | Words | Verdict |
|---|---|---|---|---|---|
| insurance | INSURANCE | Gambler | 1 / 1 | left at 1 if it would fall | OK |
| hot_streak | HOT STREAK | Gambler | 2 / 1 | each defeat draws a card | OK |
| all_in | ALL IN | Gambler | 3 / 3 | every hit double this round | OK |
| wheel_of_fortune | WHEEL OF FORTUNE | Gambler | 4 / 2 | one of six prizes | OK |
| house_edge | HOUSE EDGE | Gambler | 4 / 2 | enemies' rolls 25 points less likely | OK |
| jackpot | JACKPOT | Gambler | 5 / 2 | reels give energy; three alike, Ultimate ready | OK |
| transfer | TRANSFER | Technomancer | 1 / 1 | energy from one to another | OK |
| backup | BACKUP | Technomancer | 2 / 1 | the last card back to your hand | OK |
| capacitor | CAPACITOR | Technomancer | 2 / 1 | energy on followers does not lapse this round (`cardbattle.js:3334`) | DUPLICATE name |
| salvage | SALVAGE | Technomancer | 2 / 1 | discard a card: +2 energy | OK |
| grid_link | GRID LINK | Technomancer | 3 / 1 | energy shared this round | OK |
| uplink | UPLINK | Technomancer | 4 / 2 | hand +1, draw +1 | OK |
| sample | SAMPLE | Mutator | 1 / 1 | a card per harmful status (3 at most) | OK |
| ground | GROUND | Mutator | 2 / 1 | cleanses one of yours | DUPLICATE name (the GROUND element) |
| regrow | REGROW | Mutator | 2 / 1 | heals a quarter | OK |
| adapt | ADAPT | Mutator | 2 / 1 | immune to statuses it has had | OK |
| catalyst | CATALYST | Mutator | 3 / 1 | enemy statuses +1 turn | OK |
| evolve | EVOLVE | Mutator | 5 / 2 | "Nothing for now" (`off`) | DEAD (known, open) |
| dead_mans_switch | DEAD MAN'S SWITCH | trick | 4 / 0 (3 Instinct) | its killer falls too | OK |

## 6. Energy chips (`js/energy.js:202-208`)
- **NEUTRAL face:** "IN YOUR HAND IN A BATTLE: PAYS ANY COST BUT ONE THAT ASKS AN ELEMENT'S OWN CARD · KEPT ON A NEUTRAL FOLLOWER: +10% TO ITS BASIC HIT · IT CANNOT EVOLVE A FOLLOWER".
- **Each element's face:** "IN YOUR HAND IN A BATTLE: <EL> FOR AN ATTACK · GIVEN UP FOR GOOD: A FOLLOWER AT ANY LEVEL EVOLVES INTO ITS <EL> FORM".
- **What they do:** they are never drawn. Each sets the element of the bank's next energy in a shuffled cycle (`js/cardbattle.js:3346`, §9.44). Evolving works as written (§9.48).
- **Verdict:** MISLEADING (the battle half of the words).

## 7. Doc/code conflicts found
- `EQUIP-CARDS-REWORK.md` §4.3 says the card attacks "fire as a follower's turn already: RECHARGE in turns". The code has no battle path for them: only their reach is read (`js/cardbattle.js:648`), and the real-time AI may fire them (#3).
- `INSTINCT-BATTLES.md` §2.8 item 25 and `EQUIP-CARDS-REWORK.md` §3.5 cut the attack-speed, cooldown, aura and Crystalline cards. All of them are still dealt, sold and worn on main (`js/cards.js:63-66, 79-80, 205-217, 259-288`; `EQUIP_CUT` at `:497` holds only the 2026-11-02 eight).
- §9.44 (chips never drawn) and the energy chip faces (`js/energy.js:204, 207`).

## 8. Next step (smallest useful)
1. Write a test that confirms or rules out the two runtime suspicions: Regrowth healing during a battle (#2), and a set card attack's basic turns in a battle (#3).
2. Then, by the owner's earlier rulings: build the decided cut and the approved rows of `EQUIP-CARDS-REWORK.md`, starting with the 10 attack-speed and cooldown cards (BATTERY, SCAVENGER, HOVER, TARGET LOCK, HUNTER OPTICS, OVERCLOCK CHIP; cut the rest).
3. Rename the duplicate names, which needs the owner's pick.
