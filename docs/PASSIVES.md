# Follower passives

- **Status:** **Implemented** on branch `follower-passives` over build `2026-11-17oa` (the owner, 2026-12-23: the vetted package from the balancing interview, plus "update the evolution room to display current abilities"). Not pushed, not merged; push and merge are the owner's separate calls. Card battles only; a robot's forms get the same passives.
- **Source:** the interview of 2026-12-23 over the expert report (the follower-balance sim: toxic 73%, core 66%, brak 58%, electric 42%, fire 41%, flux 37%, ice 33%; water/blossom untested). Direction: bring weaker squads up, no flat toxic nerf; **no information passives anywhere** (the owner).
- **Where:** `js/passives.js` is the one registry (`FORM_PASSIVES`) and the hooks' home; call sites in `js/cardbattle.js`, `js/techsecond.js`, `js/cardshapes.js`, `js/helpers.js`, `js/npc.js`, `js/circuitcards.js`. Display: the evolution room (`js/evolveroom.js`, a PASSIVE block in every form's pane and on empty places), INFO (`js/unitinfo.js`), the battle plate's words (`js/cardfan.js`), the energy-evolution picker and the squad-fly evolution tray. A form with no passive shows **PASSIVE · NONE** honestly.

## 1. The rules, exactly as built

Numbers the owner left open are the agent's, marked *(chosen)*.

| Form | Passive | Rule |
|---|---|---|
| Hornshell (core) | **ECHO PULSE RECHARGE** | ECHO PULSE recharges **1 round** after casting (it was ready every round; the Mage trim). |
| Frost Maw (ice) | **COLD SNAP** | Enemies next to it when the round begins MOVE **1 hex fewer** that round, never under 1. With SLOWED only the worse counts. No Ultimate-cost or slow-duration change. |
| Rimestar (ice) | **PERMAFROST AIM** | Its attacks on a SLOWED enemy skip the INTELLIGENCE roll. |
| Igloo Skater (ice) | **SPARE BRICKS** (since 2026-12-28; §1c; none till then, the owner) | Next to its own GLACIER WALL when a round begins, it heals **8%** *(chosen)* of its health. (No BLACK ICE, no wall recharge change: the owner, 2026-12-23.) |
| Rift Mimic (flux) | **ECHO STEP** + MOVE 3 | MOVE **3 hexes** (was 2). If its MOVE ends next to an enemy it swaps order slots with that enemy once a round *(chosen reading: the swap is settled as the round's order is laid out, so the Mimic moves before that enemy acts — its MOVE is normally its whole action, so a literal end-of-move swap would do nothing)*. A robot Mimic swaps from where it stands. |
| Voidstar (flux) | **EVENT SHADOW** | An enemy that attacked it last round and missed, or was blocked, is **GLITCHED** this round. |
| Goo Proxy (flux) | **SPLIT ATTENTION** | The first attack each round on an ally next to it rolls INTELLIGENCE even if that ally did not move (once per Proxy a round). |
| Quillstone (fire) | **HOT TEMPER** (since 2026-12-28; §1b; none till then, the owner) | The less health it has left, the harder it hits: up to **50%** *(chosen)* harder when it is nearly down. With it its ATTACK and SP. ATTACK are cut to **three quarters** *(chosen)*. |
| Ember Hood (fire) | **WILDFIRE** | Every attack of its that lands (FIREBALL, HEXFIRE, each rock of METEOR RAIN) on an enemy that is **already BURNING** spreads the fire: every enemy standing beside that one is BURNING too (2 turns, the agent's). Yours and a robot's alike. The log says it once a round for each enemy it spreads from. **In place of EMBER PICKUP since build `2026-11-17zh`** (the owner, 2026-12-27, of the pickup's lit tile, then of the pickup itself: "it doesn't make sense though, because you can't plan it and it only lasts one's turn", "Now we just need to rework it I think"; by question box: "Stronger burning"; "No ball"; "Every attack that lands"; "It spreads"; its name: "WILDFIRE"). |
| Ember Hood (fire), **Removed 2026-12-27**, kept as history | ~~EMBER PICKUP~~ | **Every** attack (Basic, Secondary, Ultimate) leaves a fire-energy pickup on the target's hex (or the nearest free hex by it), shown as a lit hex token. Ember Hood or an ally moving onto/through it, or standing on it at round start, gains **1 fire energy**. Gone at the end of the next round. |
| Thermite Burrower (fire) | **DEEP BURROW** | Next to its own THERMAL VENT it counts as BLOCKING for free (and so holds its hex against pushes). Its BLOCK stops **65%** of blockable damage instead of half. |
| Electro Skink (electric) | **RUNNING CURRENT** (since `2026-11-17yw`; §1a) | The more energy it has, the faster it is: **each energy on it, up to 3** *(chosen)*, lets its MOVE go **1 hex farther** and has it act earlier. ~~**STATIC WAKE**: enemies it passed next to during a MOVE gained no Instinct ticks that round; it won pace ties.~~ Superseded 2026-12-27. |
| Thunderhead (electric) | **GROUNDING ROD** | The first electric energy that would lapse on any ally each round moves to it instead (once a round; both sides' lapse). |
| Manta Ray (electric) | **CONDUCTIVE SKIN** | Allies next to it treat electric energy as matching for the +10% Secondary/Ultimate bonus, whatever their element. Total matching bonus still capped at **+30%** (MISWIRE stays uncapped, as before). |
| Jelly Ram (core) | **JELLY BODY** | Knockback and pushes **do not move it**. A push that tries makes its attacks **+25%** *(chosen)* for one round. |
| Hammer Slug (core) | **GOO ECONOMY** | Its shield goo lasts **1 extra turn** if an ally is next to the goo at the round's end (once per goo). |
| Seeper (toxic) | **PRESSURE VALVE** | A second stack of a status it already has (poison/slow/glitch/blind/burn/soak/stun/shred) vents instead: enemies next to it gain that status for **1 turn**, it gains nothing. |
| Rotshard (toxic) | **DECOY BOMB** | Its ROTTEN DECOY explodes at the **end of the 3rd round** after it is set: **2× a basic hit** *(chosen, Ultimate-level)* to **enemies only** *(chosen: no friendly fire)* within **2 hexes**. Destroying the decoy first stops the blast. No BRITTLE poison. The floor shows a dashed blast ring and a **BOMB n** timer. |
| Blight Spider (toxic) | **THREAD TRIP** | It lays a poison thread on every hex it moves through (**2 turns** *(chosen)*). An enemy crossing the thread is **POISONED and SLOWED 1 turn** (once per enemy a round). Its TOXIC THREAD Secondary trail works the same way, so the kit reads as one thread. |
| Dustjaw (brak) | **ANCHORED AMBUSH** | Nothing can push or pull it (existing, now named). If it did not move this round, its BITE also applies **SLOWED 1 turn**. |
| Adobe (brak) | **BRICK ARMOUR · HIGH GROUND** | Physical hits hurt it less (existing). If it did not move this round, its GRAVEL ignores BLOCK's halving on the physical part. |
| Dust Feeler (brak) | **BURIED · TREMOR SENSE** | Attacks from far away hurt it less (existing). **TREMOR SENSE** *(the non-information replacement, chosen)*: enemies ending a MOVE within **2 hexes** of it are **SLOWED 1 turn**, once each a round. |
| Hydra Stone (water) | **SOAKS ATTACKERS · UNDERCURRENT** | An enemy whose hit lands on it is SOAKED (existing). Enemies it **pushes** move **1 extra hex** if the landing hex is free (pulls unchanged). |
| Tidestrider (water) | **RAIN DANCER** (existing only) | Its hits on a soaked enemy land harder. Neither proposed new passive (owner). |
| Divepod (water) | **SONAR PING · PRESSURE SEAL** | Sonar mark (existing). Its **MURK also blocks enemy tactic-card targeting lines** through it. |
| Sundew (blossom) | **NECTAR DRIP** | An ally ending a MOVE next to it heals **1** (once per ally a round; the owner kept heal 1). |
| Thornwhip (blossom) | **BRAMBLE LINE** | An enemy crossing a hex next to it during a MOVE loses **1 hex** of that move (once per enemy; the hex costs 2 to enter). |
| Stonepetal (blossom) | **ROOTED GROUND** | Allies next to it cannot be pushed. |
| Grindstone (rock, test chamber only) | **CHEWS ITS ARMOR BACK** | Each time it chews an enemy (Basic, its teeth in BREATHE IN, Ultimate) it heals **6%** *(chosen)* of its health. |
| Capstone (rock, test chamber only) | **CRYSTAL CHARGES** | A round without attacking stores a charge, 2 at most (owner); its next beam is **+50%** for each and uses them all. `ROCK-LINE.md` §8. |
| Amberlash (rock, test chamber only) | **JUST A ROCK** | After a round without moving or attacking, enemies cannot pick it as a target; areas and lines still hit it, and being hurt brings it out (owner). The last of its side cannot hide *(chosen)*. |

## 1a. RUNNING CURRENT, the Electro Skink's (2026-12-27; build `2026-11-17yw`, branch `claude/zen-cerf-3m8mq5`; implemented)

- **The owner:** "There should be a creature that gets faster the more energy it has. You should figure out which one that is, and that should be its new passive." So the owner's: the rule. The agent's, as asked: which creature.
- **Why the Electro Skink:** it is electric; it is the fastest creature already (the owner, 2026-11-08: "it's really fast"); its Ultimate, LIGHTNING CIRCUIT, races a loop; and its passive was already half about speed. Looked at and passed over: the THUNDERHEAD (it gathers energy, but a Mage stands back, and GROUNDING ROD would go), the MANTA RAY (CONDUCTIVE SKIN is for its allies), the STATIC ORB (the best fit of all by shape, but set aside, so no player has one).
- **The rule, the agent's numbers, provisional:** each energy on it, of any element, up to 3: 1 hex more on its MOVE (3 hexes with none, 6 with three) and 10% more pace in the round's order.
- **Only energy on the Skink counts,** not the bank's. Read live: spend it and it is slower again. So holding its energy (for speed) pulls against spending it (ZIGZAG DASH 2, LIGHTNING CIRCUIT 5).
- **In the order it changes little:** with none it is already ahead of every other form by a wide margin. It decides Skink against Skink, and against followers wearing speed cards. The hexes are what you feel.
- SLOWED and COLD SNAP still slow it. Energy gone between the order and its turn: it walks as far as it still can, "LESS ENERGY NOW · STOPS SHORT" in the log.
- **Shown:** its MOVE card's hexes, SPEED in INFO, the lit hexes, and once a round in the log, RUNNING CURRENT · +2 HEXES.
- **A robot's Skink** (the ELECTRIC CARRIER's) has it the same, by the energy the robot has put on it.
- **Replaced, not added:** STATIC WAKE is out of the code.

## 1b. HOT TEMPER, the Quillstone's, and its attack cut (2026-12-28; branch `claude/friendly-thompson-w581x0`; implemented)

- **The owner**, of three abilities offered for it: "I told you it was too powerful and we should cut it attack and give it make it to where it hits harder the less HP it has". So the owner's: the cut and the rule. **The agent's, provisional:** the name (it stood on the option offered), the two numbers.
- **The cut:** its ATTACK and SP. ATTACK are ×0.75 (`js/evolution.js` `strength`, applied in `js/levels.js` `_applyFollowerLevel`): at level 10, ATK 16 to 12, SP. ATTACK 20 to 15. Every hit of its and every screen that shows the numbers. Made from its base each time, so a QUILLSTONE in an old save has it too.
- **The rule** (`js/passives.js` `passivesTemper`): each hit +0.5% for each 1% of its health that is gone. Against what it did before the cut: **75%** at full health, **94%** at half, **113%** nearly down.
- The BERSERK card (the same rule, +50% at the most) still counts on top of it.
- Card battles only; in the real-time fallback it has the cut and not the rule.
- Said in the log and over it as the round begins, when it has grown: `HOT TEMPER · +30% ATTACK`.
- **A robot's QUILLSTONE** has both the same.

## 1c. SPARE BRICKS, the Igloo Skater's (2026-12-28; branch `claude/friendly-thompson-w581x0`; implemented)

- **The owner's pick** of SHELTER (friends beside it take less damage), THAW OUT (a friend beside it loses a harmful status), SPARE BRICKS and none: "Spare bricks". Offered as: "It heals a little each round it stands next to its own GLACIER WALL."
- **The rule** (`js/passives.js` `passivesBricks`): as a round begins, an IGLOO SKATER beside a hex of a GLACIER WALL **of its own** that still stands heals 8% of its full health, once however many walls it is beside. One hex of the wall left is enough; a broken wall gives nothing.
- **The agent's, provisional:** the 8%, and the round's start as the moment (COLD SNAP's). A wall stands 3 turns, so one left whole heals it 3 times, 24% in all, for GLACIER WALL's 2 energy.
- GREENHOUSE's +35% counts, as on every heal. Card battles only (GLACIER WALL is only there).
- Said in the log and over it: `SPARE BRICKS · +16`.
- **A robot's IGLOO SKATER** has the same. Its planner does not yet walk it to its own wall on purpose.

## 2. Reading them in battle

Every passive that fires writes a rail/log line (`COLD SNAP · MOVE −1`, `JELLY BODY · +25% ATTACK`, `DECOY BOMB · 2 ROUNDS`, …) and most put a floating word over the unit. Blight thread is a lit hex on the floor (EMBER PICKUP's lit hex went with it, 2026-12-27); the decoy bomb draws its dashed blast ring with the countdown. The battle plate's words carry the passive's name and rule; INFO and the evolution room show the full text before you choose.

## 3. Robots

The same passives apply to a robot's forms (fair, the standing rule): its Ember Hood leaves pickups its allies collect, its Mimic swaps order slots, its Seeper vents, and so on. The planner was **not** otherwise changed in this build: the expert's flags stand — brak SINKHOLE is planned only by the QUAKE style's saving logic, TUNNEL is never cast by a robot (its tunnel use is green-side only, so casting it would do nothing), and flux Ultimates still need 2 of yours in shape. Not worsened; a planner pass is its own job.

## 4. Known rough edges

- Dashes, swaps and teleports bypass the per-hex walk hooks, so THREAD TRIP / ember collection do not trigger along them (the same gap the Technician zones have).
- ECHO STEP's reading (above) is the agent's; if the owner meant a literal post-move swap of remaining actions, it needs a different mechanism.
- Balance is unproven: the sim that motivated the package has not been re-run with passives. Numbers marked *(chosen)* are first guesses.
- Not human-playtested, not seen on a real iPad.

## 5. Checked

`tests/passives.js` (registry/display incl. PASSIVE · NONE; cold snap/permafrost/mimic move; event shadow; WILDFIRE (EMBER PICKUP till 2026-12-27); deep burrow 65%; running current; grounding rod; jelly/valve/thread; decoy bomb timer/blast/destroyed; hornshell recharge, dustjaw slow, bramble cost, undercurrent) and `tests/cardbattle.js` (its Jelly push check now asserts JELLY BODY). Screenshots from `play.html`: evolution room abilities, Ember pickup, Rotshard timer, Jelly Ram, Blight thread (see the build report).
