# Combat: the audit, and what makes a fight readable

ASKED: *"Combat must be more readable and understandable, taking inspiration from the clear feedback of games like RuneScape. Currently, predators can appear to eliminate the player's creatures almost immediately. Most creatures should normally survive several hits, so investigate the actual combat logic before simply increasing health."*

## 1. The audit (measured in the test sandbox, `tests/combat.js` repeats it)

Method: one creature against one follower in the Crystal Chamber with nothing else alive (the chamber's sentries switched off), every `applyDamage` logged with its frame, its source and the call site; then three ants against a bunched squad of three.

| Fight | Hits taken before death | Time to death | Notes |
|---|---|---|---|
| ant scout L3 vs fire brawler L5 (25 HP) | 4 bites of 9–10 | 137 frames (2.3 s) | the follower had dealt 41 of the ant's 52 by then |
| mantis scout L3 vs cautious brawler L5 (25 HP) | 4 bites of 8–14 | 136 frames (2.3 s) | BLADE FLURRY never fired: it needs ~4 s of engagement to charge |
| spider striker L4 vs electric mage L5 (38 HP) at 4 tiles | 2 abdomen shots of 16 + 2 bites | 243 frames (4.0 s) | |
| scorpion striker L4 vs core brawler L9 (31 HP) | 3 bites of 10.5 | 99 frames (1.6 s) | |
| 3 ant scouts L3 vs 3 followers L9, bunched | 14 hits in all, 9 of them in the first frame | nobody died; the ants died in 6.6 s | **one bite hit all three followers** |
| fire brawler L5 vs a still ant scout L3 (52 HP) | — | the ant died in 237 frames (4 s) | 7 hits of 7–9 every ~41 frames, burn ticks, one fire-bomb splash |

The same fights under the rules of §2 (the follower fighting back as before):

| Fight | Hits taken | Time to death | Notes |
|---|---|---|---|
| ant scout L3 vs fire brawler L5 | 3 bites of 10.5, 65 frames apart | the follower lived: **the ant died** at 196 frames | the first bite comes at frame 18 (the wind-up), not frame 0 |
| mantis scout L3 vs cautious brawler L5 | 3 bites of 6.4 plus burn ticks | 292 frames (4.9 s) | was 2.3 s |
| spider striker L4 vs electric mage L5 at 4 tiles | 2 shots of 16 + 2 bites | 279 frames (4.7 s) | |
| scorpion striker L4 vs core brawler L9 | 4 bites of 7.9 | 279 frames (4.7 s) | was 1.6 s: the cap went from 45% to 34%, and each bite is announced |
| 3 ant scouts L3 vs 3 followers L9, bunched | 8 hits in all, 3 in the first frame | nobody died; the ants died in 2.6 s | each ant bit one follower |

What is true of the code (js/predator.js, js/npc.js, js/combat.js, js/abilities.js, js/helpers.js `applyDamage`):

- **No double hits.** A creature's bite runs on `attackCooldown` (45 frames, 0.75 s) and lands once per cycle; a follower's hit the same (45, 40 or 70 frames by tier); an ability's hits are spaced by its own `interval`. No source hit the same target twice in one frame in any run.
- **The damage is what the numbers say.** A bite is the creature's `power` (its class's number at level 5, scaled by its level), taken down by the follower's defense (`defenseMult`), and **capped at 45% of the follower's max health** per hit. So a follower always survives at least three hits of anything, which is why every fight above ends at the third or fourth hit.
- **The bite is an area hit.** A creature in its attack state hits *every* unit of the other side within 1.5 tiles, not the one it is biting (`js/predator.js`, the ATTACK UNIT branch). A squad that stands together (it does: the followers keep 0.75 tiles apart) takes each bite three times over. This is the "unexpected damage stacking" of the ask, and it is the single biggest reason a squad melts.
- **Deaths are legitimate**, and come from a bite, a shot, a burn or a hazard. A creature once bled 0.01 a frame (the red health decay, `js/game.js`), which killed an idle one in time and paid for it; that pass is gone, and nothing but a hit takes a creature's health.
- **The pace is the problem, not a bug.** Three hits 0.75 s apart is 2.3 s from full health to dead, with no warning before any of them: the bite has no wind-up (the abilities do, and they are readable; the plain bite is not). Nothing tells the player which creature is about to bite whom, and the numbers that float off a hit are only drawn over *enemies* (`applyDamage`'s ticker is gated to red targets), so a follower's health bar simply drops.

## 2. The rules (built in `js/combat.js` as the `COMBAT` table: every number is a knob, none is final)

| Knob | Default | What it does |
|---|---|---|
| `COMBAT.bite.windup` | 18 frames | a creature whose bite is ready REARS BACK for this long before it lands: the telegraph. A target that leaves its reach (1.5 tiles) in that time is missed. |
| `COMBAT.bite.cooldown` | 45 frames | the rest between bites, as before (a cycle is now 63 frames, about one bite a second) |
| `COMBAT.bite.splash` | `false` | `true` is the old rule (every unit in reach is hit). `false`: a bite hits the creature's target (the one it turned on), or the nearest unit of the other side in reach when it has none |
| `COMBAT.hitCap` | 0.34 | the most of a follower's or clone's max health one hit may take (was 0.45): at least three hits, usually four |
| `COMBAT.numbers.ally` | `true` | damage numbers over your own units too (red, "−n"), and green "+n" for healing |
| `COMBAT.lagBar` | 36 frames | the health bar keeps a pale segment of the health just lost that drains over this long (RuneScape's way of showing a hit's size) |
| `COMBAT.defeatText` | 0 (was 90 frames) | "DEFEATED" over a unit that dies: **taken out** (the owner, 2026-11-11: "We're removing the defeated text"; build `2026-11-11g`). The boss's "IS DEFEATED" banner stays; the Nest console's DEFEATED state stayed until the console went in build `2026-11-12d`. |

In a fight the battle view draws the numbers its own way (builds `2026-11-11h` and `2026-11-11i`, `BATTLE-LOOK.md`): bigger, in the face of the hit's damage type, knocked off the way the blow went, a creature's back into its floor bar, a follower's answered on its roster card. Out of a fight they are as this table says.

What the player sees, in order: the creature turns on a unit and **rears back** (a ring over it closes as the bite comes, a chevron on the ring points at its target, the word BITE above, and a mark drops over the unit it is biting); the bite **lands** (a flash on the target, a red number, the bar's pale segment showing how much); the **remaining health** is the bar; a unit that dies says **DEFEATED** and, for a follower, the Crystal's ticker counts its return (clones had this already).

Counterplay that already exists and now has the time to be used: COME and RETREAT (js/mixtool.js) pull the squad out during a wind-up, and the Mutator's clone with it (docs/MUTATOR.md); HOLD posts them out of reach; the Mutator's serum (docs/MUTATOR.md 2.6) heals the area; the Technomancer's arc cuts a bite short while it is being wound up (docs/TECHNOMANCER.md 2.3).

A clone bites in the same two beats as a creature, with the same telegraph in your side's teal (js/clone.js `cloneFight`, docs/MUTATOR.md §2.1); the Mutator's lash had two beats too (a draw-back, then the lash), and so had the Technomancer's punch (a wind-up, then the jab): both removed in build `2026-11-17at` (the owner, 2026-11-20: the only personal weapon is the Gunslinger's machine gun).

## 3. Tentative, not decided

The defaults above are a first pass so a fight can be read; they are not balance. Raise or lower them in one place. Follower health was **not** raised: with the cap at 0.34 and single-target bites, a squad of three against three ants takes a third of the hits it took, and a lone follower dies in four bites spread over about four seconds instead of three in two.

## 4. Whom a creature goes for: the player is prey

ASKED: *"It feels like I'm invulnerable if I'm really trying, the different predators will have more attacks with cool downs later but they should feel more dangerous, make them target you if you are weak especially. They should target weak targets and the player has a health bar too. They should also target you if you attack them."*

**What it was.**
- **A creature hurt the player only by touch.** That meant within 0.9 tiles, and the bite landed on the instant of contact.
- **A creature the player hit turned on a copy of where the player stood.** Its `lastAttacker` was the shot's snapshot of the position, not the player. If that spot was out of reach, it walked back to the Crystal.
- **Nothing chased anything.** A creature turned only on a unit within 1.2 tiles.
- **So melee was free.** *(The lash and the gauntlet were removed in build `2026-11-17at`; this finding is history.)* The lash (1.45 tiles) and the gauntlet (1.4) strike from outside the 0.9-tile touch. In every measured melee fight the player took no hits.

**What it is** (`COMBAT.prey`, js/combat.js; `predatorPickPrey`, js/predator.js). Every `every` frames (12) a creature looks at your followers, your clones and **the player**. It goes for:
- **Whoever hit it last**, or the player if the player touched it, from up to `revenge` tiles (12), seen through walls. The player's hits now name the player itself: the gun, the laser, the melee and the arc all mark their hits as the player's (`isPlayer`), and `predatorSource` maps that to the player.
- **In a fight** (an alarm up, or provoked): anything within `close` tiles (2.5), because it's in the way. Also anything **weak** within `sense` tiles (6), meaning down to `weakAt` (half) of its health or less. For the player, its health is its three hits: the bar at the top of the screen.
- **Calm** (no alarm, not provoked): only what is down to `calmWeakAt` (a third) or less within `notice` tiles (3). For the player that means one hit left. A calm creature also turns on whatever hits or touches it.

Of those it takes the best by score:
- `near`: 1 when beside it, falling to 0 at `sense` tiles.
- `weak` × the share of health lost. The player's share of hits lost counts `weakPlayer` (2) times, so **a weak player is the first choice**.
- `attacker` if it was the last to hit it.
- `keep` if it is already after it, so it does not flit between two.

With none of those, it does what it did before: goes for the Crystal in a fight, or wanders its round when calm.

It **chases** its prey by the route round the walls; a slow on it still slows it. It keeps chasing until the prey is in reach, then bites in the bite's two beats: the telegraph over its target (the player included), then the bite. Against the player the bite is one of the three hits, with the knockback. **Step out of reach while it rears back and the bite misses:** *DODGED* appears over the player. A prey more than `leash` tiles off (13), for example a player knocked back to the Crystal, is let go; with no alarm up the creature calms down and returns to its round, and does not follow you to the Crystal. Its shots and specials still pass the player by. (*"more attacks with cool downs later"*.)

**Measured** (in the test sandbox: the Technomancer's or the Mutator's fight in the arena, one creature four tiles off, the dial held, no squad). The "dodging" runs are a crude bot that steps back 1.2 tiles each time a bite at it is rearing, then walks back in. It dodges every bite and loses its own strikes to it, so a real player who picks their moments does better.

| Creature | Gauntlet, standing and trading: time, hits taken | Gauntlet, dodging: time, hits taken | Lash, dodging: time, hits taken |
|---|---|---|---|
| ant scout L4 | 2.3 s, 2 | 8.6 s, 2 | 15 s, 2 |
| ant striker L4 | 7.1 s, 6 | 18.1 s, 2 | 19.7 s, 4 |
| beetle scout L4 | 14.3 s, 12 | not dead in 60 s, 2 | 15.4 s, 9 |
| spider striker L4 | 23.9 s, 20 | not dead in 60 s, 1 | 19.7 s, 13 |
| mantis tank L4 | 27.5 s, 23 | 27.6 s, 12 | 25.1 s, 17 |

Every three hits is a knockback to the Crystal. *(Since build `2026-11-11e` the bars come back out of danger, and a repair kit gives one back; since `2026-11-11f`, GUARD takes creatures' shots for your squad and STUN DIVE stuns a creature: `PLAYER-COMBAT.md`.)* Before this change every one of these fights cost **0** hits. Trading blows with anything bigger than an ant now costs knockbacks unless the player dodges, arcs from range (6 charges took an ant striker down at 0 hits), or lets the squad take the attention. **These numbers are a first pass and not balance.** The knobs:
- `COMBAT.prey`: who a creature picks, and how readily.
- `COMBAT.bite.windup`: the dodge window, 18 frames.
- `COMBAT.bite.cooldown`.
- `PLAYER_HIT_GRACE`: the shortest gap between two hits on the player, 60 frames.

## 5. Spiders lurk

ASKED: *"Spiders should have no tag and should hang out near objects that reveal it only partially when idle."* (`SPIDER_LURK`, js/facilityspawn.js.)

- **No tag.** An arena spider wears no name plate (js/draw.js `_drawPredatorBars`). A spider clone of yours still has its tag.
- **Cover.** An idle spider goes from cover to cover. Cover is a floor tile just behind one of the arena's middling props: crates, crate stacks or barrels. It is meant to be partly seen: the truck, the tanks and the generator hid it completely, and a barrier hid none of it. "Behind" means the prop's north or west side, nearer the back of the picture than the prop's front corner, so the prop is drawn over part of it. A spider stays at each cover 8 to 15 seconds after getting there (`rest`).
- **Lurking.** Resting at cover, it is drawn at `alpha` 0.6, with no health bar over it and no hostile glow under it in the dark. The auto-lock passes it by, but a tap still locks it.
- **Out.** Provoked, with an alarm up, or with prey to go for (for example a player on their last hit walking by, `COMBAT.prey`), it comes out and is seen like any creature.

Tests: tests/prey.js. The older player-bite tests were changed to the new rule: tests/threehits.js, tests/targets.js, tests/stun.js. They still require one hit per bite, the knockback, and that a calm creature leaves a healthy player alone.

## 6. Statuses the equip cards set, and two real stuns (js/combat.js, js/cards.js `equipOnHit`, js/evolution.js)

Pack 1's Precision cards (docs/TUTORIAL.md, "Equip cards") set a status on a creature when a follower's hit lands. Every direct hit a follower lands can: its plain hit, the element's physical and special, the Mage's shot, a signature move, a fire-bomb's splash, an ultimate, a thrown technician's impact. A follower rolls once for each proc card it wears, once for each creature the hit reaches. None for a reflected hit, a set amount, a hit a shield took, or a burn's own tick (those have no attacker). One rule for all of them: **a status already on is refreshed, never stacked**: the longer time wins, the stronger number wins, so however many hits land the target has one timer of each, and every timer runs out by itself in `updateStatusEffects`.

| status | what it does | how long | the code |
|---|---|---|---|
| burn (Cinderbrand, 15%) | the game's own: `burning` frames, `burnDamage` a tick, a tick every `DOT_TICK` (20) frames; 3 a second is 1 a tick. It is the only one of these that hurts. While it burns, the physical part of a Slashing, Piercing or Crushing hit on it does ×1.25 (no build yet; below, "Two statuses") | 180 frames | `applyBurn` (a burn that had run out starts clean) |
| poison, the WEAKNESS (Mireblight, 15%) | **no damage.** The creature is weak: its bite power is taken down to x0.6 (40% weaker), the toxic smoke bomb's own `toxicWeakened` status, with the factor kept in `toxicWeakenFactor` so a stronger weakness it has already is kept; the factor is cleared the frame the timer ends | 240 frames | `applyWeaken` |
| glitch (Static Lock, 10%) | **no damage, no stop.** The creature's wind-ups fail while it lasts: the rear-back before a bite is cancelled as soon as it starts (`_biteTick`), an ability's charge-up is cancelled and a new one cannot begin (`abilityTick`). It still walks. Drawn as a flicker (offset, blinking, three yellow bars) with the word GLITCH. Creatures only | 30 frames | `applyGlitch` |
| slow (Rime Snare, 20%) | the game's own `applySlow` (x0.75); a stronger slow it already has, a web, is kept | 120 frames | `applySlow` |
| soaked (no card; the water forms' 25% status, stage 2: `WATER-LINE.md`) | since `2026-11-17fr` (the owner, 2026-12-04): the electric, toxic and ice part of a hit on it, and a follower's poison tick, ×1.25 (`soakedMult`); in a card battle a 25% chance each turn to lose that turn; **no slow** (the slow ×0.6 of 2026-11-29 superseded); its own timer `soaked`. ×1.25 provisional (below, "Two statuses") | 180 frames | `applySoak` |
| knockback (Repulsor Pulse, 15%) | the Core bash's push: a velocity (0.22) that decays by itself, about 0.8 tile; a second push replaces the first | | `applyKnockback` |
| stun (the Frost Maw's and the Manta's moves, not a card) | the creature cannot move, bite or use an ability: `Predator.update` returns at once, and a bite being wound up is cut short as the Technomancer's arc cuts one. Creatures only. These two moves used to write `hitStun`, which every hit writes and nothing reads, so their stun did nothing until now | Maw 75 frames, Manta 45 frames | `applyStun` |

The burn's ticks reach the creature through `applyDamage` with no attacker, so a creature's defense takes them down like any hit and a kill by a tick is credited to whoever hit it last. Siphon is not a status: it heals the follower (`healUnit`) by a tenth of the health the hit really took.

Tests: tests/packs.js (each status alone, refreshed and not stacked, a stronger one kept, the glitch against a bite and an ability, the stun, a fight with every card), tests/evolution.js (the real stuns of the Maw and the Manta).

## 7. Damage types, race weaknesses, and the physical and elemental parts of a hit (designed 2026-11-02; built in `2026-11-02a`)

- **Status:** Designed, every part approved by the owner on 2026-11-02 (§7.2 to §7.8):
  - the six damage types, and what each race is weak to and resists;
  - each follower attack's type;
  - the owner's rule that every hit is part physical and part elemental, and how the two parts are worked out;
  - each form's lean;
  - the enemies' attack types, your followers' weaknesses by subclass, your own attacks' types, the retired forms, and the words on screen.

  Open items: §7.9. **Implemented in build `2026-11-02a`** (`NEXT-UPDATE.md`, Build A); how, and what was measured: §7.10.
- **Branch/build:** written on `claude/start-game-project-HSh7Z` against build `2026-11-01n`; built on the same branch as build `2026-11-02a` (not on main).
- **Decision:** `DECISION-LOG.md`, "Damage types, race weaknesses, and every hit part physical, part elemental". The Brawler's opportunity cards use this chart (`UNIVERSAL-AND-PLAYER-CARDS.md`).

ASKED (2026-11-02): *"category 1 is slashing, piercing, and projectiles ... the next damage category is crushing slash earthquake damage. And then the third category is elemental damage. And each of these ... races has their own weakness and resistance to each of these."* Then: *"We can separate it into basically six different types of damage, if the game can handle it. Now, we need to basically make attack types for each of our followers and their alternate attacks, and talk about what each species is weak to."* Of the draft of §7.3 and §7.4: *"That looks really good."*

### 7.1 What the code did before the damage system (build `2026-11-01n`)

- **No damage types.** A hit carries one element, its own or its attacker's, and the element triangle multiplies the whole hit: ×1.3, ×0.7, or ×0 for ice on core (js/helpers.js `applyDamage`, js/elements.js `getElementMultiplier`).
- **No race weaknesses.** A beetle differs only by extra defense (`BEETLE_DEFENSE`, js/levels.js).
- **Each attack reads one stat:**
  - a Brawler's or Technician's plain hit: ATK × 0.25 (js/combat.js `followerAttack`);
  - its element's physical move: ATK × 0.35 to 0.6; its element's special: SP.ATK × 0.12 to 0.7 (js/elements.js);
  - a Mage's shot: SP.ATK × 0.5 (js/npc.js);
  - every signature move, the Mages' included: `power`, which is ATK (js/evolution.js, js/firebombs.js);
  - THERMITE DRILL reads ATK, the blight pools SP.ATK (js/techabilities.js).
- **Class shows in the stats through personality** (js/species.js `PERSONALITIES`; the numbers are in §7.6). A level raises every stat alike. Evolving multiplies health and ATK by 1.25, not SP.ATK (js/levels.js `_applyFollowerLevel`).

### 7.2 The six damage types

Slashing, Piercing and Projectile (the owner's category 1); Crushing and Earthquake (category 2); Elemental (category 3).

### 7.3 What each race is weak to and resists

Weak: ×1.75. Resists: ×0.7. What was immune (the roly-poly's Crushing and Slashing, till the roly-poly was deleted 2026-12-11): ×0.5. Anything else: ×1. **(Build `2026-11-17dd`; the owner, 2026-11-23: "if the player has an advantage it can go all the way up to 3 times that, but I don't like it how the player seemingly attacks creatures at the low level game and does no damage because of the resistances"; asked: advantages "Stack up to x3", resistances "Mild, never zero". Till then: weak ×1.3, immune ×0, and the element triangle ×1.3 with ice on core ×0. Now the triangle's strong side is ×1.75 too, ice on core ×0.5, the advantages multiply, and a hit is never more than 3 times what it would be with none; an Opportunity card's share is on top of that. This supersedes the roly-poly's immunity, approved 2026-11-13. 1.75 and 0.5 are the agent's, provisional.)** Every form of a race, nymph to boss, uses its race's row.

**About a quarter a hit (build `2026-11-17dj`; the owner, 2026-11-23: "most attacks do about a quarter HP damage"; the numbers the agent proposed, approved: "All that stuff").** A fair hit from a starting follower took 38% off an ant worker but only 8% off a tank, so the ants' scout, striker and tank have less health: 51, 65 and 92 (they were 60, 100 and 180); the worker (45) is as it was, and so is every ant's bite. At level 3 that is 39, 44, 56 and 80, and a level 7 follower's ordinary hit takes about 28–38%, 25–34%, 18–24% and 11–15% off them (measured in a real browser, before weaknesses). Only the ants changed; the other races' rows are as they were. An ant clone of yours has its class's health too, so an ant scout, striker or tank clone has less than before. The numbers are the agent's, provisional; not playtested.

| Race | Weak to | Resists | Immune to |
|---|---|---|---|
| Ant | Crushing, Earthquake | Elemental | |
| Beetle | Crushing, Earthquake, Piercing ✦ | Slashing, Projectile | |
| Scorpion | Elemental | Slashing, Piercing, Projectile | |
| Spider | Slashing, Piercing, Projectile | Elemental | |
| Mantis | Slashing, Piercing, Projectile | Crushing, Earthquake | |
| Moth | Elemental, Projectile ✦ | Crushing, Earthquake | |

✦ Added when the three categories became six: drills and spikes crack a beetle's shell; a moth is shot out of the air.

◆ **Removed 2026-12-11** (the owner: "Delete the electricity domain"; asked how much: "Area and creatures"): the roly-poly's row stood in the table (weak to Earthquake and Projectile, resists Piercing, immune to Crushing and Slashing); the race and its row are gone from the game (`js/damage.js` keeps the `immune` field for a row that may name one). History: the electric breed (`ELECTRIC-BREED.md`; build `2026-11-13aa`). The owner, 2026-11-13: "immune to crushing, immune to slashing, and resistant to piercing"; asked how a hit's two parts meet it: "Physical half does 0": **the physical part of a Crushing or Slashing hit does nothing; its elemental part lands** (the word CRUSHING IMMUNE or SLASHING IMMUNE beside it). Its weaknesses are the agent's, approved with "Build it". The player's hits have no elemental part, so the Mutator's lash (Slashing) and the Technomancer's gauntlet (Crushing) do nothing to it.

### 7.4 The followers' attacks

A follower's **main attack** is its everyday hit: a Brawler's or Technician's plain hit and its element's physical move, or a Mage's shot. *(Since build `2026-11-09b`, the owner's: the element's physical move is an **evolved** Brawler's or Technician's everyday hit only (with WILL); an **unevolved** follower makes the plain hit (ATK × 0.25, one enemy, no WILL spent; a Mage shoots) until unevolved followers' attacks are designed anew (open: `OPEN-QUESTIONS.md`); it keeps its element for the triangle. BLOOM has a move since then, its evolved Brawler's and Technician's (SUNDEW's NECTAR STING, STONEPETAL's head): ATK × 0.45 on the one it hits, MENDing as every BLOOM hit (js/elements.js `ELEMENT_ATTACKS.blossom`; the agent's number, provisional). And no element has an Ultimate: each evolved form has its own (js/elements.js `FORM_ULTIMATES`).)* Its **alternates** are its signature move and, for a Technician, its ability. The types follow each creature's body. The fire and electric followers' attacks were redesigned on 2026-11-02 (`FOLLOWER-COMBAT-REDESIGN.md`, built from build `2026-11-03a`); their types did not change.

**A follower's attacks** (the owner, 2026-11-07: "I don't think we're gonna have a special attack. It's going to be each [follower] has at max a primary attack and alternate attack and a card special attack and a ultimate ability"; build `2026-11-07jj`): its primary (the everyday hit above), at most one alternate, a card's special attack (the SPECIAL ATTACK slot) and its Ultimate. The element special that a follower used to fire now and then (fire bombs, static field, ice burst, singularity, toxic cloud) is gone from its attacks.

**A Mage winds up its everyday shot** (the owner, 2026-11-07: "mages have to wind up their normal attack as well, but it's a really fast wind up and they can't move while they're doing it"; build `2026-11-07kk`): `MAGE_SHOT_WINDUP` frames (12, provisional) standing still, aimed at the enemy it picked, then the shot; the rest after it is as before. Attack speed shortens the wind-up as it does the rest; a retreat cancels it; a target that dies in the wind-up is let go.

**An alternate is a chosen mode** (the owner, 2026-11-07, build `2026-11-07ff`). An evolved follower fights with its main attack until one of its alternates is chosen (the INDEX tab, the HUD pop-out, the roster). The chosen alternate is then its only attack, until it is switched back; attack orders keep it. With an enemy in the move's reach it winds up rooted (it cannot move), fires, and winds up again only once the move's effect has ended (at most 20 s). While it winds up, a Mage has a faint glow of its element round it, a Brawler's body rumbles and a Technician has circuit sparks of its element flickering over its body, each growing (builds `2026-11-07gg` and `hh`: the owner, "an aura for a mage and a rumble for a brawler", then "Circuit sparks works").

**A Brawler cools down; a Mage and a Technician wind up** (build `2026-11-10a`; the owner, 2026-11-10: "make it to where the brawlers have a cooldown time and the mages have wind-up time and not vice versa", "and also make it half as slow"; of the agent's questions: "Second attacks", "Second attack timings", Technicians "Wind-up, halved"). On its second attack a **Brawler** strikes the moment an enemy is in reach, with no wind-up, and once the strike's effect has ended it **cools down** for the move's time, free to move; switching away and back does not skip a cooldown. A **Mage** and a **Technician** wind up rooted as above. Every move's time is **half** what it was (BASH 2 s, the nine forms' moves 2 to 3 s, MAGMA VENT 10 s, ROTTEN DECOY 7 s; CAPACITOR DISCHARGE stores a charge every 0.75 s). Everyday hits are as they were. A Brawler no longer winds up, so its rumble no longer shows. The INFO tab calls a Brawler's time COOLDOWN and its squad card says COOLING DOWN. The Technician's ability is unchanged (the player fires it).

**BOTH: its normal attack and its move, switching on their own** (build `2026-11-11s`; the owner, 2026-11-11: "whenever a follower is selected, their playstyle should be able to be selectable to new variants, which include permanent and switching. And if it's on permanent, then whatever move is selected is what it will do. And when it's on switching, it will switch back on a repeated timer"; then "We'll just make it to where you can select both of the moves and it will switch automatically"; and "if a follower has an attack or a meter that fills up for a different charged attack or different special attack move, then it will have it permanently selected until that condition is no longer met"). Its ATTACK choice (the roster, the HUD pop-out, INFO) has, after NORMAL ATTACK and each move (locked on it, as above: the "permanent" one), **BOTH · the move**, one for each of its moves. On BOTH it fights with its normal attack and that move, switching on its own (`f.altBoth`, saved with the follower; js/moves.js, js/evolution.js `_altBothTurn`):
- **On a timer** (every move but the two below): its everyday hits for `BOTH_REST_SECONDS` (5 s), then the move's **turn**: locked on it while it winds up (a Mage, a Technician) or strikes at once (a Brawler), and while the move's effect lasts; then its everyday hits again. A Brawler's rest lasts at least its cooldown. When its turn comes with no enemy in the move's reach, it goes on hitting as usual until there is one. A move that needs it close (BASH, WOBBLE SLAM, VENOM BITE) takes its turn once it has an enemy to go for, and a Mage walks in to use it, as when locked on it. It starts with its everyday hits.
- **On a meter** (the agent's reading of the owner's words, for the owner to confirm): **SWEET SCENT** (SUNDEW): its stings fill its stockpile; full, SWEET SCENT is its move until it has healed with it (the stockpile back to 0), then its stings again. On BOTH it does not puff its lure. **CAPACITOR DISCHARGE** (the Static Orb): it charges, standing still, until it holds 4; then its everyday hits, free to move, while it holds them (you release them as before: its chip, INFO); released, it charges again. A move gets a meter with `full` on its row (SWEET SCENT's) or `manual` (CAPACITOR DISCHARGE's).
- NORMAL ATTACK or the move alone takes BOTH off. Its turn is a fight's, not saved. Its energy cards taken out, its move goes, and BOTH with it.
- The 5 s is the agent's, provisional. Implemented and tested (`tests/moves.js`, "BOTH"); seen switching in a real fight in the browser (a Quillstone, a SUNDEW, a Static Orb; a scratch check); not playtested.

**The Electro Skink's everyday hit is a swirl** (build `2026-11-11k`, on the branch `claude/skink-swirl-attack`; the owner, 2026-11-11: "what would be cool is if he like swirls around the enemy in a vortex really fast and then pops back to natural form"; of the agent's questions: "Looks only", then "It's the primary attack, you should just have one number, a good question would be what's the damage type" and, asked the type, "Slashing"; the chain "Drop it"; the look "keep it as is"). With WILL and an enemy in reach it draws a vortex round the enemy (three copies of its body in a fast ring: design No. 926, `design/evolutions/forms40.js`, baked to `img/evo/skinkswirl.png`): `SKINK_SWIRL` (js/evolution.js) 6 frames curling in, 12 spinning, 6 curling out. **One hit** lands as the ring closes: 0.35 × its ATK (the number of the old chain's first jump), one enemy: the electric element's chain lightning, which every other electric follower keeps, is not the Skink's any more. The hit is half Slashing and half electric, as ever (its form's type was already Slashing: js/damage.js `DMG_FORM.electroskink.main`). **Looks only:** the Skink does not move; its own body is not drawn from the first frame of the vortex to the last and is back as it ends, and in the battle view its green tile is lit round the enemy for as long (`BATTLE-LOOK.md` §2; build `2026-11-11l`). It costs the same WILL and rests as before (`followerRest(actor, 40)`); with no WILL it makes the plain hit and no swirl; a target or a Skink that dies in the coil ends it with no hit. Frame counts, the number and the ring's size are the agent's, PROVISIONAL. Implemented and tested (`tests/skinkswirl.js`); not playtested.

**The formation** (build `2026-11-10b`; the owner, 2026-11-10: "make it to where it feels more structured with the fights ... a formation function, and it will basically put the brawlers in front of the player and whatever they're looking at, and it will put the mage behind the player where there's some distance, and it will put the technician constantly patrolling the area around the player"; of the agent's questions: "Always while following", "Fight from their places", "Locked enemy, else your way"; `js/formation.js`). While a squad member follows you, walking or fighting, it has a place round you:
- **Brawlers** stand ahead of you (1.8 tiles), side by side 1.2 apart. In a fight a Brawler goes out to meet what comes, as before, and comes back to its place. In reach of its enemy (1.4 tiles) it stands where it is and strikes. It no longer circles the enemy (build `2026-11-11k`; the owner, 2026-11-11: "We need to change it where the brawlers don't circle around the enemies. That's very hectic for reading a battlefield"). Against a huge body it strikes at the body's edge (its reach plus 0.2: VOLTWYRM's 2.0, the queen's 1.4 as before), as a Technician already did (build `2026-11-14s`).
- **Which way a follower faces** (build `2026-11-14s`; the owner, 2026-11-14: "the movement of the followers looks glitched when they flip back and forth with their direction"): the way it went, as before, but within 2.5 tiles of the edge of what it fights it faces that, standing or stepping; thrown back, it keeps facing as it was; a jostle under a third of its own step does not turn it. A picture of eight facings (an evolved form, VOLTWYRM, a roly-poly) keeps its facing until the heading is about 12 degrees past the line to the next (`js/draw.js` `faceEighth`). The numbers are the agent's, provisional.
- **Mages** stand behind you (3 tiles), side by side. A Mage shoots from its place at an enemy it can see within 8 tiles (it used to walk to 4 tiles from it), moves only to see one, keeps its place when one is farther (the Brawlers meet it) and goes back to it between shots. One sent at a creature fights as before.
- **Technicians** stand beside you, 1.6 tiles out across the way ahead: the first on your right, a second on your left, more a little farther out; they hit what comes within their reach and go back to their place (build `2026-11-17dq`; the owner, 2026-11-27: "The technicians are still in this thing where they rotate around the player. You don't need to do that. You can just have them sit to the side of the player and protect them." 1.6 is the agent's, provisional). *Superseded:* from `2026-11-10b` they went round you 2.5 tiles out.
- **Ahead** is toward the enemy you have locked, else the way you last walked. A place in a wall or out of your sight comes in toward you, then turns to a diagonal or a side, else is where you stand.
- **No trait moves a place** since build `2026-11-14f` (the traits are gone, the owner: "Remove all four"). Until then the natural traits nudged it: a LONE WOLF stood 1.2 tiles farther out, an EMPATHETIC one a quarter nearer you (they kept 4 tiles out, and leaned 60% toward allies, which would have undone the formation: every follower has one of the two).
- HOLD, a posted room, an order, a clone and the way home to the Crystal are as they were. Every number is the agent's, provisional (`OPEN-QUESTIONS.md`).
- **On hexes** (build `2026-11-17ef`; the owner, 2026-11-28: "And so do the followers"): in the 3D game a place is the middle of the nearest free hex of the battles' grid (not yours, not another follower's), and the follower walks exactly onto it; a follower left standing in a fight in real time, or resting on its room's round, steps onto the nearest free hex within its reach of its enemy (the owner: "Yes"); a Technician strikes from 1.4 tiles there, the hex next to its enemy, not 0.8 (the owner: "Let them operate", build `2026-11-17eg`): `CARD-BATTLES.md` §2.85.

| Form | Class · element | Main attack | Alternates |
|---|---|---|---|
| QUILLSTONE | Brawler · fire | Piercing (quill spikes); **its body dives forward a little and back** (build `2026-11-11n`, look only) | QUILL BURST (five quills in a forward fan, each stopping at its first enemy): Projectile (FIRE BOMBS taken off it, 2026-11-07). **It turns its back to the enemy and the quills leave 12 frames after the turn begins** (`QUILL_FIRE`; before, at once; aimed as at the cast), then it is bare for about a second and they grow back (`EFFECTS.md`; build `2026-11-11n`) |
| FROST MAW | Brawler · ice | Slashing (ice jaws) | CHOMP: Piercing |
| ELECTRO SKINK | Brawler · electric (since build `2026-11-08a`) | Slashing, half and half with electric as every follower's hit is: **SWIRL** (build `2026-11-11k`, below; its type was Slashing before, "what it hit with as an egg") | ZIGZAG DASH (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Slashing, electric (BASH before). Its Ultimate LIGHTNING CIRCUIT: electric |
| STATIC ORB | Brawler · electric (set aside since build `2026-11-08a`: kept by a follower that has it; the magnetic brawler to be) | Crushing (rams) | SONIC ROLL (STATIC RUSH renamed): Piercing (Crushing before build `2026-11-13j`); CAPACITOR DISCHARGE (it stands still storing up to 4 charges; you release them into a short chain, build `2026-11-07ss`): Crushing and electric. PINBALL is superseded by it (the design notes) |
| JELLY RAM | Brawler · core | Crushing (ram; Slashing in build `2026-11-13j`, put back in `13k`) | WOBBLE SLAM (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Crushing (BASH before) |
| SEEPER | Brawler · toxic | Slashing (lash) | ERUPTION: Earthquake (Crushing in build `2026-11-13j`, put back in `13k`) |
| RIFT MIMIC | Brawler · flux | Slashing (claws) | GRAVITY SLAM: Earthquake |
| THUNDERHEAD | Mage · electric | Elemental (CHAIN LIGHTNING: the shot conducts on, by distance) | STATIC VORTEX (a stationary pull that bites): Elemental |
| VOIDSTAR | Mage · flux | Elemental | MAELSTROM: Elemental (it replaced SINGULARITY SHOT, build `2026-11-12r`) |
| EMBER HOOD | Mage · fire | Elemental (FIREBALL) | HEXFIRE (a shot that leaves a stationary burning circle): Elemental (FIRE BOMBS taken out as an alternate, 2026-11-07) |
| RIMESTAR | Mage · ice | Projectile (ice shards) | ICICLE VOLLEY (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Projectile, three of its shots (reading SP.ATK) (BASH before) |
| HORNSHELL | Mage · core | Projectile (horn spines) | ECHO PULSE (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Elemental (BASH before) |
| ROTSHARD | Mage · toxic | Projectile (CORRODE SHOT since build `2026-11-07ss`: its everyday shot eats the armour of what it hits) | ROTTEN DECOY |
| HAMMER SLUG | Technician · core | Piercing (hammer; Crushing before build `2026-11-13j`) | SHELL GUARD (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): no damage (BASH before). Its utility, PHOTONIC SHIELD: no damage |
| GOO PROXY | Technician · flux | Crushing (goo slam; Piercing in build `2026-11-13j`, put back in `13k`) | PHASE SWAP (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): its burst Elemental (BASH before). Its utility, FLUX MOVE: no damage (it moves objects; Telegrab, retired 2026-11-06, did none either) |
| THERMITE BURROWER | Technician · fire | Piercing (Slashing in build `2026-11-13j`, put back in `13k`; BURROW STRIKE: it dives, travels under the floor and erupts beneath the enemy, 2 × its plain hit; build `2026-11-06a`) | THERMITE DRILL: **rubble only since build `2026-11-13k`, no longer used on enemies** (the owner); the alternate's type, Crushing, is MAGMA VENT's burst; FAULTLINE (a path the player draws, spikes along it): Piercing |
| BLIGHT SPIDER | Technician · toxic | Piercing (fangs) | VENOM BITE (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Piercing (BASH before). Its utility, BLIGHT pools: Elemental |
| HOVER SHELL | Technician · electric | Crushing (ram) | SHOCK ZAP (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Elemental, electric (BASH before). Its utility, KINETIC LAUNCHER: Earthquake (the landing) |
| IGLOO SKATER | Technician · ice | Crushing (skate blades; Slashing before build `2026-11-13j`) | SKATE CHARGE (build `2026-11-09c`, the owner's pick of the agent's drafts; numbers provisional): Slashing (BASH before). Its utility, FROST PATCH: Elemental |

**Every element has Slashing, Piercing, Crushing and Elemental, but five gaps are open** (build `2026-11-13j`; the owner, 2026-11-13: "they're gonna have each damage type, represented like piercing, slashing, crushing and magic or elemental"). Among the main and alternate attacks of an element's three forms (`DMG_FORM`, js/damage.js) the four were all present in `13j`; in `13k` the owner read the retypes and said the Jelly Ram's, the Thermite Burrower's, the Goo Proxy's and the Seeper's could change, and they were put back to what they were (JELLY RAM main Crushing, THERMITE main Piercing, GOO PROXY main Crushing, SEEPER's ERUPTION Earthquake). What stays from `13j`: STATIC ORB's alt Piercing, IGLOO's main Crushing, HAMMER SLUG's main Piercing, HORNSHELL's alt Elemental (ECHO PULSE's own hit already was), THERMITE's alt Crushing (MAGMA VENT's burst). **SUNDEW's SWEET SCENT is Elemental and POISONS** what it lures (its bites 40% weaker for 3 s; the owner: "have it poison"; the length and strength are the agent's). **THE GAPS, awaiting the owner:** core Slashing, fire Slashing, flux Piercing, toxic Crushing, blossom Slashing; `tests/damage.js` lists them exactly. **THERMITE DRILL is no longer used on enemies** (the owner: "you can't use that on enemies"): it drills rubble from its long-press ring only; the chip and the enemy card are refused. Projectile and Earthquake stay where they were. A move with a type of its own (ZIGZAG DASH, SKATE CHARGE, WOBBLE SLAM, STAKE RING...) keeps it. **GROUND has neither Slashing nor Crushing, by the owner's choice** (2026-12-11, the exception named in the question: its four are Piercing, Elemental, Projectile and Earthquake; `GROUND-LINE.md` §3.5). **Since GROUND's stage 2** (branch `claude/element-chart`, no build of its own yet; `GROUND-LINE.md` §5.2) its three forms' everyday attacks are in `DMG_FORM` (DUSTJAW's BITE Piercing, ADOBE's GRAVEL Elemental, DUST FEELER's RUBBLE BLAST Projectile; Earthquake comes with stage 3), and the exception is written in the code as `DMG_NO_TYPE` (`js/damage.js`: `{ ground: ["slashing", "crushing"] }`). No rule of the game reads it: `tests/damage.js` and the balance page's coverage grid (`tools/balance.js`) do, so GROUND's two cells read "none, on purpose" and are not counted with the gaps awaiting an answer.

**The Ultimates' kinds of hit, in one table** (2026-12-20; the owner, of the evolve room: "Mention what type of damage the ultimate does"; `js/damage.js` `DMG_ULT`, `dmgUltTypes`): each Ultimate passes its own hit to the damage code, so its kind was written only in its own code; the table gathers them as the code has them in a card battle, read only by what shows them (the evolve room). Elemental: most (METEOR RAIN, WHITEOUT and the rest); Crushing: VOID STAR's, THERMITE BURROWER's FAULTLINE, the RIFT MIMIC's; Crushing and Elemental: the Static Orb's OVERDRIVE; Slashing and Elemental: the MANTA RAY's DRIFT SLASH; Earthquake: DUSTJAW's SINKHOLE; no damage: FROST MAW's ABSOLUTE ZERO, JELLY RAM's, CORAL CRAB's REEF PILLAR, TIDESTRIDER's RAIN STORM, DIVEPOD's BUBBLE FLOOD, ADOBE's FORT, DUST FEELER's TUNNEL NETWORK. A status an Ultimate leaves (BURNING's tick) is not its hit. `tests/cardbattle.js` plays every Ultimate and fails when the kinds it lands on the enemies are not the table's.

**METEOR RAIN, the Ember Hood's Ultimate** (build `2026-11-15i`; the owner, 2026-11-15: meteor rain picked of six directions; the rocks "All random", the craters for show only, the "Same total" as VOLCANIC ERUPTION, which it replaces; `js/elements.js` `ULT_METEOR`). It goes for the biggest enemy within 12 tiles. After a 40-frame cast, 14 rocks fall over about 2.7 s, each at a random spot within 3.2 tiles of where that enemy stood (seen from there; no two within 0.9 tiles; fewer in a small room), each marked on the floor half a second before. A rock hurts every enemy within 1.5 tiles of its strike that can be seen from it for 6.5 × the Hood's special attack (fire, a special hit) and burns it (3 s, 0.05 × its special attack a tick). **In a card battle a rock does ×0.3 of it (2026-12-25), not ×6.5.** The craters hurt nothing. No enemy in reach: the charge is kept. The measure: three still ants take 464 from the eruption and about that from a rain on average; a rain lands two to nine hits on the three. The owner's: the four choices above. The agent's, provisional: every number.

**Energy power** (build `2026-11-13y`; `docs/ENERGY-CARDS.md`): the elemental part of an evolved follower's everyday hits and moves is × 0.25, 1, 1.25 or 1.5 with none, one, two or three energy cards of its own element in its slots; the physical part is not touched, nor an Ultimate's hit. An attack typed Elemental (three quarters elemental) gains and loses the most; a mostly physical one the least.

**The four extra attacks** (build `2026-11-13v`; the owner, 2026-11-13: "fill the empty spaces with another attack on certain followers"; the followers and the ideas are the owner's). Each is its form's second move, a chosen mode like every second attack, **open with 2 energy cards of its element** (`docs/ENERGY-CARDS.md`):
- **EMBER SLASH** (QUILLSTONE; fire, Slashing; the owner's pick of two drafts): one heavy swipe of a long burning quill at the nearest enemy within 1.8 tiles (it steps in): 2 × its attack, and the enemy burns 3 s. Cooldown 2 s.
- **RIFT IMPALE** (RIFT MIMIC; flux, Piercing; the owner: "Teleport under them, they glitch out at pop up under them and implale"): it glitches out and pops up under the nearest enemy it can see within 5 tiles, impaling it: 2 × its attack. It ends where the enemy stands, and the enemy is GLITCHED 0.5 s (since build `2026-11-13x`; the owner: the glitch-out is the Mimic's teleport, and "I like the idea of Rift Impale glitching the enemies as well"). Cooldown 2.5 s.
- **BLADE ROLL** (HAMMER SLUG; core, Slashing; the owner: "Rolls up into a ball and slices them"): it rolls in a straight line toward the nearest enemy within 4 tiles and on, 4 tiles in all: every enemy within 0.8 of its line 1 × its attack (1.2 × until build `2026-11-14n`, the first balance pass). Wind-up 2.5 s.
- **BRIAR SWEEP** (THORNWHIP; bloom, Slashing; the owner's pick of two drafts): it sweeps its whip in a circle: every enemy within 2 tiles 1 × its attack, pushed 1 tile out. Wind-up 2.5 s. **A close move since build `2026-11-13x`**: locked on it, the Thornwhip walks in to its enemy (the owner: "Thornwhip should walk towards the enemies when it has that new attack on").
- **TOXIC STOMP** (SEEPER; toxic, Crushing; build `2026-11-13w`; the owner: "Toxic crushing could be like a stomp attack by the seeper"): it stomps: every enemy within 1.5 tiles 1.5 × its attack. A close move; cooldown 2 s. Smaller and quicker than ERUPTION, and it eats no armour. Its name is the agent's.
- **Their looks and timing** (build `2026-11-14a`; the owner's words for each, 2026-11-13; drawn effects, and for two of them 3-D rendered pieces, `docs/EFFECTS.md`):
  - **EMBER SLASH is a dash** ("he should just dash towards them and through them. It should hit multiple enemies"): 4 tiles in a line toward the nearest enemy and through it, 1.2 × its attack to every enemy within 0.8 of the line, each left burning 3 s; no longer a close move. It was one swipe at one enemy, 2 × its attack. A streak of fire follows it.
  - **RIFT IMPALE glitches out first** ("The way he does the animation is he glitches"): its shape breaks into strips and is gone for 10 frames, then a crystal spike drives up under the enemy and it is there; the hit and the GLITCH land as it reappears.
  - **BLADE ROLL rolls slowly** ("rolls through at like a slower pace"): 0.08 tiles a frame along its 4 tiles, slicing each enemy as the ball reaches it. Its body is not drawn while it rolls: a ball of its scales with its back's spikes round its rim is.
  - **BRIAR SWEEP** throws leaves, petals and thorns off the Thornwhip all round it ("a bunch of leaves pop off of them, and leaves and thorns shake off and hit enemies in a AOE type situation").
  - **TOXIC STOMP** plays the Seeper's own leg stomp and the hit lands as the foot does, 12 frames after the cast, with goo thrown out of its caldera ("make sure he splashes some of this Caldera").
  - The first, flat looks of BLADE ROLL and TOXIC STOMP were turned down ("need better designs"); their 3-D pieces were approved on 2026-11-14 ("Approve them") and are live for everyone since build `2026-11-14b`. The dash's 1.2 ×, the roll's pace and the 12 frames are the agent's, provisional. No form has body frames of its own for these yet, the Seeper's stomp apart.
- **The second round** (build `2026-11-14p`; the owner: "Apply"): ECHO PULSE's glitch 1.5 s (0.5 s), an icicle's freeze 1.5 s (0.75 s), CHOMP's stun 1.75 s (1.25 s), and SWEET SCENT's puff stuns what it lures 1 s.
- **The status buffs** (build `2026-11-14o`; the owner: "make status the buff", and a pick for each): the HORNSHELL's shot glitches (0.5 s) where it slowed; SUNDEW's sting poisons on every hit; the FROST MAW's bite slows half the time (`PRIMARY_STATUS_ODDS`); an icicle of ICICLE VOLLEY freezes its target 0.75 s (not a boss); PHASE SWAP glitches the enemy it swaps with 1.5 s; SHOCK ZAP arcs to a second enemy within 2.5 tiles, glitched and not hurt.
- **The first balance pass** (build `2026-11-14n`; the owner: "Go with your picks"; `balance.html`): ERUPTION 1.8 → 1.2 × its attack, SKATE CHARGE 1 → 0.65 ×, SONIC ROLL's chain 60% → 40% a jump, BLADE ROLL 1.2 → 1 ×.
- **CHOMP's cooldown** (fixed in build `2026-11-13x`): a Frost Maw that had to walk in to bite never started its 2.5 s cooldown and bit again every 15 frames (about ten times too often: 337 damage a second in the balance trial, about 30 now). `_altFire` (js/evolution.js) now takes a move's `true` as "it fired"; `tests/evolution.js` "CHOMP COOLS DOWN".
- The names RIFT IMPALE, BLADE ROLL and TOXIC STOMP (kept by the owner: "fine for now"), every number, and the looks (the game's plain rings and impacts; no frames of their own yet) are the agent's, provisional. With them **the coverage grid is full, 28 of 28**. `DMG_FORM`'s `extra` records each one's type; `tests/evolution.js`, `tests/damage.js`.

**The status a primary attack carries** (build `2026-11-13j`; the owner, 2026-11-13: "the primary attacks should add stuff like stun, slow, poisoned, and blinded, and perhaps burning ... They're not exclusive to those types"; asked, "Mix across all elements"; the table approved, "25% chance per hit"): a follower's plain hit or a Mage's shot (a hit of `which` "main") adds its form's status on **25% of its hits**, each on its own roll (`PRIMARY_STATUS`, js/combat.js `primaryStatusOnHit`, called from `applyDamage`): **stun** (0.75 s) THUNDERHEAD, ELECTRO SKINK, STATIC ORB, JELLY RAM; **slow** (2 s, to 60%) FROST MAW (half its hits since build `2026-11-14o`), RIMESTAR; **glitch** (0.5 s) HORNSHELL (since `2026-11-14o`; it slowed); **poison** (3 s, its bites 40% weaker: the weakness) SEEPER, ROTSHARD, THORNWHIP, SUNDEW (every hit, since `2026-11-14o`; it slowed); **blind** (1 s: misses half its hits, `BLIND_MISS`) VOIDSTAR, RIFT MIMIC; **burn** (3 s, a tick of 0.05 × its power every third of a second) EMBER HOOD, QUILLSTONE. A boss is not stunned or blinded. A move's hit adds none, and a Technician has no primary attack and carries none. The 25% is the owner's; the lengths and the burn's tick are the agent's, provisional. A form may carry more than one later.

**Two statuses, Designed 2026-11-29; Implemented, no build yet** (the owner's answers in a question box; "Build it", 2026-11-29; branch `claude/water-brawler-look`, `WATER-LINE.md` §13.2, stage 1):
- **SOAKED (new)**, the status the water forms' everyday hits carry on their 25% of hits (the Hydra Stone's wave splash, the Tidestrider's Water bolt, the Divepod's jet; no form carries it until stage 2). Since stage 3 (no build yet) it is also put on by the Hydra Stone's SOAKS ATTACKERS, TIDAL WAVE, RAIN STORM and BUBBLE FLOOD, and the Tidestrider's RAIN DANCER hits a soaked enemy harder (`WATER-LINE.md` §13.4). **Redefined 2026-12-04, build `2026-11-17fr`** (the owner: "Soaked is really just makes it to where you take extra damage from electric and poison and ice", "and a chance to lose an action point"; asked: 25%, "Each turn while soaked"): a soaked unit is **not slowed**; **the electric, toxic or ice part of a hit on it does ×`SOAKED.extra` (1.25)** (`soakedMult`: `js/damage.js` `dmgApply`, `js/helpers.js` `applyDamage` for a plain hit of one of them); **a follower's poison ticking on it does ×1.25** (`statusTimersStep`); and **in a card battle, in each of its turns while it is soaked, it loses that turn `SOAKED.turnChance` (25%) of the time** (`js/cardbattle.js` `_cbSoakLoses`, rolled once a turn; the word SOAKED on the lost turn; yours and the enemies' alike, the robots' forms too; the soak is not spent by it). Outside a card battle the chance does nothing (a real-time fight has no turns). The 25% is the owner's; ×1.25 and 180 frames the agent's, provisional. **Superseded, as built 2026-11-29 to `2026-11-17fp`:** the owner, "Let's make soaked mean that you're slowed and you take extra damage from electric attacks". **As built then** (`js/combat.js` `SOAKED`, `applySoak`; `js/damage.js` `dmgApply`; `js/helpers.js` `applyDamage`): a soaked unit is **slowed to ×0.6** (the game's slow, `applySlow`, as the primary attacks' slow; a stronger slow it has, a web, is kept), and **the electric part of a hit on it does ×1.25** (a plain electric hit with no kind, all of it; a player's electric weapon, the whole hit, as the wheel is), for **180 frames** (3 s). Its own timer, `soaked`, refreshed, never stacked (the longer time wins); it runs out in `statusTimersStep` with what changes what is done to a unit (in a card battle, the "take" part). The word SOAKED (`#5fb4ff`) shows when it takes; in 2D three blue drops fall off a soaked creature (`js/draw.js`); the 3D view draws no status. **The numbers are the agent's, provisional** (the slow the primary slow's, the electric extra a modest ×1.25, the duration the poison's and the burn's 180 frames).
- **BURNED, changed**: the owner: "and then let's make burned in effect where you take extra damage from physical attacks." Answered 2026-11-29: the burn **keeps its damage tick** ("Keep both"); **"physical" is Slashing, Piercing and Crushing** (not Earthquake). **As built** (`js/combat.js` `BURN_PHYSICAL`, `js/damage.js` `dmgApply`): while a unit burns (`burning`), **the physical part of a Slashing, Piercing or Crushing hit on it does ×1.25** (the agent's, provisional), inside the ×3 cap of advantages, counted as a bonus (`dmgBaseShare`); the word over the hit is the weakness's, not the burn's. Every burn counts, whoever set it (the fire forms, fire bombs, burning ground, Cinderbrand).
- Tests: `tests/damage.js` "WATER, SOAKED AND THE BURN'S CHANGE".

**Second attacks for every follower (build `2026-11-07ss`; the owner: "inherit second attacks on all the followers", "Inherit from the design notes", then "BASH for now" and "Apply both").** Every follower has a second attack now, chosen as a locked mode as before (`js/moves.js`):
- **BASH** where the design notes give none (the eight forms above, and every follower before it evolves): it rams the nearest enemy it can see within 1.8 tiles, 1.5 × its attack, Crushing whatever its form, a push of a tile and a 0.5 s stun; its time 2 s (4 s until build `2026-11-10a`). A Mage locked on it walks in to use it. The numbers are the agent's (provisional). *(Since build `2026-11-09c` BASH is only an unevolved follower's: the nine forms that had it as a stand-in each have their own, the owner's pick of the agent's drafts, 2026-11-09 (the numbers the agent's, provisional; their looks to be designed "with 3-D flare"):*
  - *ZIGZAG DASH (Electro Skink, 2 s): it darts through the nearest enemy within 4 tiles and on, a hop of 2.5 tiles at a time, 3 at most: each 1 × its attack, Slashing, electric, and its wind-up broken (GLITCH 0.5 s); it ends beside the last.*
  - *WOBBLE SLAM (Jelly Ram, 2 s; a close move): every enemy within 1.5 tiles 1.2 × its attack, Crushing, staggered 0.5 s (not a boss).*
  - *ICICLE VOLLEY (Rimestar, 2.5 s): three icicles in a fan (0.26 rad apart) at the nearest enemy within 7 tiles, each its shot (SP.ATK × the Mages' share), Projectile, ice; one that hits slows to 60% for 2 s.*
  - *ECHO PULSE (Hornshell, 2.5 s): every enemy within 4 tiles 0.4 × its attack, Elemental (core), its wind-up broken (GLITCH 0.5 s).*
  - *SHELL GUARD (Hammer Slug, 3 s): with an enemy within 3 tiles, it braces for 4 s: half damage taken, and the enemies within 3 tiles (not a boss) go for it (SWEET SCENT's lure).*
  - *PHASE SWAP (Goo Proxy, 2.5 s): it swaps places with the nearest enemy within 6 tiles that is not a boss (both spots floor); a goo burst at the spot it left, 1 × its attack, Elemental (flux), on every enemy within 1 tile of it.*
  - *VENOM BITE (Blight Spider, 2.5 s; a close move): it steps in and bites the nearest enemy within 1.8 tiles, 1 × its attack, Piercing: POISONED (40% weaker for 4 s) and MARKED: your side's next 3 hits on it within 10 s deal 20% more.*
  - *SHOCK ZAP (Hover Shell, 2 s): the nearest enemy within 4 tiles, 1 × its attack, Elemental, electric, its wind-up broken (GLITCH 0.5 s); its KINETIC LAUNCHER untouched.*
  - *SKATE CHARGE (Igloo Skater, 2.25 s): it skates toward the nearest enemy within 4 tiles and on, 4 tiles along open floor: every enemy within 0.8 of its line 0.65 × its attack (1 × until build `2026-11-14n`, the first balance pass), Slashing, ice, slowed to 60% for 2 s.*
  - *A follower saved locked on BASH carries over to its form's own (js/moves.js `moveAltCarried`).*
- **CAPACITOR DISCHARGE** for the Static Orb (the design notes; PINBALL is superseded, its code kept): it stands still storing a charge every 1.5 s, up to 4, enemies near or not, and may move again once full; RETREAT stops the charging. The player releases them (its squad card's ⚡ chip, or its INFO) into an enemy within 2 tiles: a chain of 1 + the charges enemies, each within 2.5 tiles of the last, 0.5 × its attack × the charges each (electric). A switch of attack loses the charges. The numbers are the agent's (provisional).
- **CORRODE SHOT** is the Rotshard's everyday shot (the design notes' primary): the Mage's shot, its own damage, and it eats the armour of what it hits, weaker round it. ROTTEN DECOY is its second attack.
| SUNDEW (built `2026-11-08k`) | Brawler · bloom | Piercing: NECTAR STING, its blade-leaf's sting (build `2026-11-08n`; Slashing, its slash, before) | SWEET SCENT: no damage (a lure, or a heal with its stockpile full; build `2026-11-08n`; BASH before). Its Ultimate CONSUME: the digestion Elemental (the owner kept it, 2026-11-08) |
| THORNWHIP (built `2026-11-08j`; named 2026-11-08; it was the lotus lantern) | Mage · bloom | Elemental (SEED SHOT: its vines fling a glowing seed like a sling, 2026-11-08) | SEEDFALL: a HEAL since build `2026-11-12t` (no damage type: it hurts no enemy; it was Elemental). Its Ultimate PINK THICKET: Elemental (build `2026-11-08l`) |
| STONEPETAL (built `2026-11-08m` as the coral crab; named `2026-11-08n`) | Technician · bloom | Crushing (its head driving down: No. 914 has no claws) | STAKE RING: Piercing (build `2026-11-08n`; BASH before). Its ability REEF and its Ultimate REEF PILLAR deal no damage (`TECHNICIANS.md`) |
| HYDRA STONE (the water line, stage 3, no build yet: `WATER-LINE.md` §13.4) | Brawler · water | Crushing (WAVE SPLASH) | WHIRLPOOL: **Slashing** (the agent's, provisional, so water has the four types): a pool round it, moving with it, 2.5 s: every enemy in it that it sees is pulled in towards it and bitten 0.35 × its attack every 0.5 s (a beetle or a boss is not pulled). Its ability SOAKS ATTACKERS (an enemy whose hit on it lands is SOAKED); its Ultimate TIDAL WAVE (2 × its power, water, every enemy 5 tiles ahead, ±60°, soaked) |
| TIDESTRIDER (stage 3, no build yet) | Mage · water | Projectile (WATER BOLT) | BOLT BARRAGE: **Elemental** (provisional): three water bolts 8 frames apart at the nearest enemy within 7 tiles, each its shot. Its ability RAIN DANCER (×1.25 on a soaked enemy); its Ultimate RAIN STORM (every enemy within 12 tiles soaked every 0.5 s for 8 s; no damage) |
| DIVEPOD (stage 3, no build yet) | Technician · water | Crushing (WATER JET) | PRESSURE JET: **Piercing** (provisional): 1 × its attack at the nearest enemy within 4 tiles, pushed back 2 tiles. Its ability SONAR PING (every 8 s it marks the nearest enemy within 6 tiles: VENOM BITE's mark); its Ultimate BUBBLE FLOOD (3.5 tiles round where it is cast, 6 s: enemies on it slowed to 50% and soaked; no damage). Its utility DIVE THROUGH waits for places on the map |
| DUSTJAW (the ground line, stages 2 and 3, no build yet: `GROUND-LINE.md` §5.2, §5.4; test chamber only) | Brawler · ground | Piercing (BITE, a place-holder name: it lunges and clamps its teeth on the enemy beside it; 0.55 × its attack, the agent's, provisional) | FROM UNDER (a place-holder name; stage 3, 2026-12-12): **Earthquake** (the owner's). In a card battle a card: every enemy on the 3 hexes in a row from it takes 60% of its basic hit and may be SLOWED (15%, 1 turn); nobody is moved. In a fight in real time (the owner, 2026-12-12: "DUSTJAW: real-time fights too"), chosen on its INFO card as every second attack is, it strikes by itself, every 2.5 s: every enemy it sees on a row 3 tiles long takes 60% of its bite (0.33 × its attack) and may be SLOWED as its bite slows. Its ability ANCHORED (no push, pull or knock moves it; everywhere); its Ultimate SINKHOLE (an enemy within 6 hexes and the 6 hexes touching it; in real time the nearest enemy seen within 6 tiles and those within 1.2 tiles of it): each enemy in the hole hurt, 2 × its power, **Earthquake** (the owner's, 2026-12-12; every other Ultimate is Elemental), and **ROOTED for a turn every time** (the owner's, 2026-12-12; in real time 2 s: it cannot walk and is not pushed or pulled, it still attacks). The names and the other numbers are the agent's, provisional |
| ADOBE (the ground line, stages 2 and 3, no build yet: `GROUND-LINE.md` §5.2, §5.5; test chamber only) | Mage · ground | Elemental (GRAVEL, a place-holder name: the Mages' shot, drawn as a tremor along the floor; gravel bursts up under the enemy; **it passes under the room's walls and cover**, the owner's, 2026-12-12; a wall a card raises and MURK still stop it) | BOULDER (a place-holder name; stage 3, 2026-12-12): **Earthquake** round it (the owner's). In a card battle a card dropped on a hex within 7: its shadow at once, and as the round after next begins it lands: whoever is on its hex is **defeated outright** (an enemy, a boss too, or one of yours; never the cube), each enemy on the 6 hexes round it takes 60% of its basic hit; an enemy that can walk steps off the shadow in its turn; it never charges and recharges 2 turns (the agent's). In a fight in real time, chosen on its INFO card: after its 2.5 s wind-up the shadow under the nearest enemy it sees within 7 tiles, and 4 s later the landing (half a tile: defeated; 1.2 tiles: 0.3 × its special attack to each enemy); every body on the shadow that can move walks off it. Its ability BRICK ARMOUR (a Slashing, Piercing or Crushing hit's physical part ×0.7 on it, on top of its species row; everywhere); its Ultimate FORT (the game places it: a wall across the room halfway between the sides, square to the line between them; nobody walks and no attack passes through it either way; 12 health a hex, 3 turns; in real time a row of brick blocks for 6 s). The names and the other numbers are the agent's, provisional |
| DUST FEELER (the ground line, stages 2 and 3, no build yet: `GROUND-LINE.md` §5.2, §5.6; test chamber only) | Technician · ground | Projectile (RUBBLE BLAST, a place-holder name: rubble kicked at the enemy beside it; 0.45 × its attack, the agent's, provisional) | TUNNEL (a place-holder name; no damage: from its hex to a hex within 6, under walls, open 2 turns; only your followers go through, a trip a whole MOVE; in real time they go through by themselves). Its ability BURIED: a hit from a striker not next to it ×0.7. Its Ultimate TUNNEL NETWORK: 3 turns, a MOVE of yours can come up on any free hex |

- **Every element special is Elemental:** the fire bombs (the fire forms' FIRE BOMBS move too, until it was taken out on 2026-11-07), the static field, the ice burst, the singularity, the smoke bomb. *(Since build `2026-11-07jj` no follower uses an element special: the owner, "each [follower] has at max a primary attack and alternate attack and a card special attack and a ultimate ability". The functions stay in js/elements.js, unused.)*
- **An egg** (not yet evolved) hits with its scythe legs: Slashing.
- **The player's guns and the turrets:** Projectile.

### 7.5 Every hit is part physical, part elemental (the owner's rule)

ASKED (2026-11-02), of the tables above: *"each element or each creature is more elemental than the others. And that should be reflected in their stats. So, and that means every single one of their attacks is half special and half physical, meaning that, and it's skewed depending on how it's laid out. And special attack is basically elemental damage. So that way, whenever we have a something that increases special attack, that's how it's calculated on, like, a brawler who probably has less elemental power."*

- Every attack is part physical and part special, and **special attack is elemental damage**.
- **Creatures differ in how elemental they are, and their stats show it.**
- So **anything that raises SP.ATK raises only the elemental part of a hit**, and a Brawler, with less elemental power, gains less from it.

### 7.6 How the two parts are worked out (approved 2026-11-02)

These were proposed as first guesses. The owner chose them in a prompt, over the alternatives in brackets:
- the half-and-half split, with Elemental attacks at a quarter and three quarters (over the same split for every attack, or a set share per class);
- the triangle on the elemental part only, with an ice hit's physical part landing on core (over ice on core still doing nothing, or the triangle on the whole hit);
- evolving raising SP.ATK too (over evolving as today).

The other lines below keep today's behavior or follow from those choices.

1. **Two parts.** The physical part comes from ATK and has the attack's type (§7.4). The elemental part comes from SP.ATK: it is Elemental, in the creature's element.
2. **Half and half.** An attack does its own number × (½ ATK + ½ SP.ATK). An attack §7.4 types Elemental leans elemental: × (¼ ATK + ¾ SP.ATK), and its physical quarter has no type (no race is weak to it or resists it).
3. **The stats skew it.** On a half-and-half attack the elemental share is SP.ATK ÷ (ATK + SP.ATK). A follower's card shows the share with its stats (for example ELEMENTAL 25%). An evolved form's lean tilts it further (§7.7). With today's personalities, at level 1 (a level raises both stats alike; a bred follower's stats differ by a few percent):

| Class | Personality | ATK | SP.ATK | Elemental share, half-and-half attack | Elemental share, Elemental attack |
|---|---|---|---|---|---|
| Brawler | wild | 18 | 6 | 25% | 50% |
| Brawler | aggressive | 20 | 10 | 33% | 60% |
| Technician | stoic | 10 | 8 | 44% | 71% |
| Mage | cautious | 8 | 8 | 50% | 75% |
| Mage | cunning | 10 | 15 | 60% | 82% |

4. **What each multiplier touches:**
   - **The race chart (§7.3):** the physical part by its type; the elemental part by the Elemental column.
   - **The element triangle:** the elemental part only. Ice on core: the elemental part does nothing and the physical part lands (today the whole hit does nothing).
   - The race chart and the triangle on one elemental part multiply (×1.69 at most).
   - **Defense:** the whole hit, as today.
   - **Cards:** +ATK lifts the physical part, +SP.ATK the elemental part, +DAMAGE DEALT the whole hit. A Brawler's opportunity bonus: the whole hit, on a weakness of either part (the owner, 2026-11-02: `UNIVERSAL-AND-PLAYER-CARDS.md`).
   - A burn's tick, a pool's tick and a set amount (a thrown technician) stay as they are.
5. **Evolving** multiplies SP.ATK by 1.25 as well as health and ATK, so an evolved creature is no less elemental.
6. **Each attack's own number is retuned** when this is built, so a creature's damage stays about where it is. With today's numbers a wild Brawler's main attack would lose a third and its element special would gain half.

**What it does, for example.** A +10% SP.ATK card gives a wild Brawler's Slashing main attack +2.5% damage, and a cunning Mage's Elemental main attack +8%. Element match-ups matter less to Brawlers (a fire Brawler on a flux creature: about ×1.1, today ×1.3) and still matter to Mages (about ×1.25). The Mage auras' +5% ATK (`UNIVERSAL-AND-PLAYER-CARDS.md`) lifts physical parts only: about +4% on a Brawler's hit, +1% on a Mage's. The owner kept the auras on ATK (2026-11-02).

### 7.7 Each form's lean (approved 2026-11-02)

The owner wanted *"each creature"* to differ in how elemental it is, asked for a draft for every form, and approved it as drafted.

- **When:** a creature takes its form's lean when it evolves. An egg has none: its class and personality alone set its split. The ten retired forms take the lean of the form that replaced each (§7.8).
- **The steps:** each step moves 10% between ATK and SP.ATK. +2 is ATK ×0.8 and SP.ATK ×1.2; +1 is ×0.9 and ×1.1; −1 is ×1.1 and ×0.9. No form is at −2.
- **The rule:** it uses the owner's species chart (js/cards.js `EQUIP_FORM_SUBCLASS`) and §7.4.
  - Elemental species: +1.
  - Spine-legged and Mollusk: −1 (the shelled lean; Spine-legged is the Crustacean, renamed in build `2026-11-08h`, with the Electro Skink and the Blight Spider in it).
  - Drones and jellies: 0.
  - A main attack typed Elemental: +1 more.
- **Nothing new is saved:** the lean is applied where a follower's stats are worked out, as evolving's ×1.25 is.
- **Damage:** a lean moves stat from one side to the other. A creature whose ATK and SP.ATK differ gains or loses a little overall damage (a wild QUILLSTONE about +5%, a wild FROST MAW about −5%), and the retune (§7.6, item 6) evens it out.

The elemental share of each form's main attack (the range runs from a wild to an aggressive Brawler, from a cautious to a cunning Mage):

| Form | Class · element | Species | Lean | Elemental share of its main attack |
|---|---|---|---|---|
| THUNDERHEAD | Mage · electric | Elemental | +2 | 82–87% |
| EMBER HOOD | Mage · fire | Elemental | +2 | 82–87% |
| VOIDSTAR | Mage · flux | Mollusk | 0 | 75–82% |
| ROTSHARD | Mage · toxic | Elemental | +1 | 55–65% |
| RIMESTAR | Mage · ice | Drone | 0 | 50–60% |
| HORNSHELL | Mage · core | Mollusk | −1 | 45–55% |
| IGLOO SKATER | Technician · ice | Elemental | +1 | 49% |
| GOO PROXY | Technician · flux | Drone (a Jelly until 2026-12-26) | 0 | 44% |
| THERMITE BURROWER | Technician · fire | Drone | 0 | 44% |
| BLIGHT SPIDER | Technician · toxic | Spine-legged (a Drone until build `2026-11-08h`) | −1 | 40% |
| MANTA RAY (the Hover Shell until build `2026-11-17de`) | Technician · electric | Mollusk (the Hover Shell was a Drone; build `2026-11-17df`) | −1 | 40% |
| HAMMER SLUG | Technician · core | Mollusk | −1 | 40% |
| FROST MAW | Brawler · ice | Elemental | +1 | 29–38% |
| STATIC ORB | Brawler · electric | Drone | 0 | 25–33% |
| JELLY RAM | Brawler · core | Jelly | 0 | 25–33% |
| RIFT MIMIC | Brawler · flux | Jelly | 0 | 25–33% |
| QUILLSTONE | Brawler · fire | Golem since 2026-12-25 (Spine-legged before; `QUILLSTONE-GOLEM.md`) | +1 (Golem's, kept by the owner 2026-12-25: "GOLEM: +1 toward SP.ATK"; −1 before) | 21–29% as Spine-legged (not worked out again) |
| SEEPER | Brawler · toxic | Spine-legged | −1 | 21–29% |
| ELECTRO SKINK | Brawler · electric | Spine-legged (none until build `2026-11-08h`) | −1 | 21–29% (by the rule, as the other −1 Brawlers; not measured) |
| THORNWHIP (built `2026-11-08j`; it was the lotus lantern) | Mage · bloom | Elemental | +2 | 82–87% |
| STONEPETAL (built `2026-11-08m`) | Technician · bloom | Spine-legged | −1 | 40% |
| SUNDEW (built `2026-11-08k`) | Brawler · bloom | Mollusk | −1 | 21–29% |

Alternatives the owner passed over: species alone, without the +1 for an Elemental main attack (THUNDERHEAD and EMBER HOOD at +1, VOIDSTAR at −1); and steps of 20%.

### 7.8 The enemy side, your own attacks, the retired forms, the words on screen (approved 2026-11-02)

The owner asked for a draft of the enemy side and approved it as drafted; the rest was chosen in prompts.

**Each enemy attack's type:**

| Race | Bite | Special |
|---|---|---|
| Ant | Slashing (mandibles) | MANDIBLE FRENZY: Slashing (the boss's, and a clone's of yours); the wild ants' own (§9): LEAP STRIKE: Slashing; GROUND SLAM: Earthquake; CALL FOR BACKUP: no damage |
| Beetle | Crushing (horn) | CARAPACE SLAM: Earthquake |
| Scorpion | Piercing (stinger) | VENOM LANCE: Piercing |
| Spider | Piercing (fangs); its shot: Projectile | WEB SNARE: no damage |
| Mantis | Slashing (scythes) | BLADE FLURRY: Slashing |
| Moth | Crushing (wing buffet) | BLINDING DUST: small toxic ticks, left on the old rule (the owner kept them, 2026-11-02; this table first said "no damage") |

- **The Toxic Queen** fights as an ant; her bomb is Earthquake and her spit Projectile. **A boss uses its race's row** in §7.3.
- A scout's LEAP does no damage (every species' scout but the wild ant's: §9).
- **An enemy with an element** (today the toxic brood and the Toxic Queen): every hit is half its type and half Elemental in its element, and the element triangle falls on the elemental half. An enemy without one: all physical.

**What your followers are weak to and resist, by subclass** (weak ×1.3, resists ×0.7; the subclass is the form's tag, js/cards.js `EQUIP_FORM_SUBCLASS`):

| Subclass | Weak to | Resists |
|---|---|---|
| Spine-legged (the Crustacean, renamed in build `2026-11-08h`) | Crushing, Earthquake | Slashing, Piercing |
| Mollusk | Slashing, Piercing | Crushing, Earthquake |
| Elemental | Earthquake, Projectile | Slashing, Piercing (Slashing, Elemental till the wheel of twelve, 2026-12-07: §11) |
| Drone | Crushing, Elemental | Piercing, Projectile |
| Jelly | Slashing, Elemental | Crushing, Projectile |
| Golem (Igloo Skater, Adobe, Hydra Stone, Rotshard, Stonepetal, Quillstone; the species since 2026-12-24) | Crushing, Earthquake | Piercing, Projectile ("cracked by force": the owner, 2026-12-25, of three the agent offered; the Elementals' row, provisional, till then) |

- An egg (no subclass yet) has no row.
- The Mutator's clone takes hits by its race's row (§7.3).
- The player has no row: a hit is one of the player's three hits, whatever its type.
- The turrets and the Crystal have no row.

**Your own attacks:**
- Guns and turrets: Projectile.
- ~~The Technomancer's gauntlet punch: Crushing. The arc: Elemental (electric).~~ **Removed, build `2026-11-17at`** (the owner, 2026-11-20; `DECISION-LOG.md`). What is left of the arc is ARC WARDEN's zap (a Player card): Elemental (electric).
- ~~The Mutator's lash: Slashing.~~ Removed with it. The clone's bite: Piercing.
- Since that build "guns" is one gun: the Gunslinger's machine gun.
- The serum heals: no type.

The player has no SP.ATK, so these hits are not split.

**The ten retired forms** (a follower already evolved into one keeps it) copy the form that replaced each: its attack types (§7.4), its lean (§7.7) and, when hit, its subclass's row (the owner, 2026-11-02).
- BUNKER BLOOM → QUILLSTONE
- REAVER → THUNDERHEAD
- SERPENT → VOIDSTAR
- AEGIS WARDEN → JELLY RAM
- STORM MANTA, PRISM HOOD and VOLT RING → STATIC ORB
- CINDER HALO → EMBER HOOD
- CALDERA → SEEPER
- PETAL AEGIS → HORNSHELL

PETAL BLAZE, the one move of their own, is Elemental.

**On screen, a word per part:** a hit says what each part met, for example SLASHING WEAK! and FIRE RESIST on the same hit. Today WEAK! and RESIST speak for the element triangle only.

**BLOOM, a seventh element** (designed 2026-11-02, `CONVERSION.md`):
- It sits outside the two triangles: ×1 against every element, and every element ×1 against it.
- Its hits set MEND: the most hurt ally nearby is healed a little.
- A BLOOM follower's hits split like any follower's, the elemental part in BLOOM. Its forms' subclasses and leans come with their designs.

**A follower's ward** (built in `2026-11-17ju`, the owner, 2026-12-11; `WARD-CARDS.md`): an equip card that resists one element. A hit of that element on the follower that wears it has its elemental part ×0.7 (`DMG_RESIST`), on top of the wheel's match-up and the follower's subclass row. Its word is the element's RESIST.

### 7.9 Not covered yet (open)

- Which element each future quest line has (Side Quest's stock follows it, `SEWER-QUEST.md`).
- Whether a Player card gives the player's attacks an elemental part (the Player cards' kits, `UNIVERSAL-AND-PLAYER-CARDS.md`). **Answered 2026-11-02** ("The role's element"; that document's "The 18 kits", rule 2): no elemental part; the class's hits take the role's element for the triangle only.
  - **Implemented for the Gunslinger** in build `2026-11-02h` (Part 1a): with a Gunslinger role awake, a round of any gun (`DMG_HIT_GUN`, Projectile) carries the role's element in place of the selector's, and js/damage.js sets the triangle on the whole hit, as for any player's weapon. Tested: tests/playercards.js (×1.3 on a flux creature for a fire round; exactly a plain round's damage on a creature with no element). **For the Technomancer** in build `2026-11-02i` (Part 1b): the punch (`DMG_HIT_PUNCH`, Crushing) and the arc (Elemental, `dmgArcHit`: the same hit in the role's element) take the role's element; tested (×1.3 on a flux creature with FORGEMASTER for both). **For the Mutator** in build `2026-11-02j` (Part 1c): the lash (`DMG_HIT_LASH`, Slashing) and the clone's bites take the role's element. A bite (`dmgCloneHit`: Piercing, the role's element, the triangle on the whole bite as on the player's hits) is the clone's bite and its POUNCE's bite as it lands. Its special and a striker's shot are not bites and keep no element. SPLICER's clone bites in the element of its last kill instead. Tested (×1.3 on a flux creature with ASH SURGEON for both).
- The icons beside the words (the subclass, element and race icons, `UI-STYLE.md`).

### 7.10 As built (build `2026-11-02a`)

- **Status:** Implemented on `claude/start-game-project-HSh7Z` as build `2026-11-02a` (`NEXT-UPDATE.md`, Build A).
  - **Verified** by tests/damage.js (25 checks) and the full run (85 suites); the suites whose references moved are listed in `CHANGELOG.md`, `2026-11-02a`.
  - **Measured** before and after (below).
  - **Not playtested.** The words' look waits on the owner (a screenshot, `NEXT-UPDATE.md` section 4).

**Where it lives:**
- **js/damage.js** (new): the tables of §7.3, §7.4 and §7.8, the split, the rows, the leans' rule, the retune and the words.
- **js/helpers.js `applyDamage`** takes what a hit is as a seventh argument and hands it to `dmgApply` before defense.
  - A hit is a frozen constant (`DMG_HIT_MAIN`, `DMG_HIT_SHOT`, …), so nothing is made per hit.
  - A hit that says nothing keeps the old rule: the element triangle on the whole hit.
- **js/levels.js `_applyFollowerLevel`:** evolving multiplies SP.ATK by 1.25 too (§7.6, item 5), then applies the form's lean (§7.7). Nothing new is saved.

**What each attack says it is:**

| Who | Attack | Its part | Its number reads |
|---|---|---|---|
| Follower | the plain hit, a job's attack, its element's physical move | main (§7.4) | ATK |
| Follower | a Mage's shot | main | SP.ATK |
| Follower | the twelve signature moves, THERMITE DRILL | alternate | ATK |
| Follower | a follower thrown by the Kinetic Launcher, landing | Earthquake | ATK |
| Follower | the element specials and the fire special's bombs (no longer used since 2026-11-07, build `jj`), the toxic impact, the fire eruption | special (Elemental) | SP.ATK |
| Follower | the fire forms' FIRE BOMBS move (taken out 2026-11-07, build `ii`) | special (Elemental) | ATK |
| Creature | its bite (js/predator.js, three places) | its race's (§7.8) | — |
| Creature | MANDIBLE FRENZY, CARAPACE SLAM, VENOM LANCE's first hit, BLADE FLURRY | its own (§7.8) | — |
| Creature | the spider's shot; its charged extra | Projectile; Elemental | — |
| Creature | the Toxic Queen's spit; her bomb | Projectile; Earthquake (toxic) | — |
| You | the machine gun (the Gunslinger's: the only gun since build `2026-11-17at`; the service gun, the laser and its pierce before), the turrets | Projectile | — |
| You | ARC WARDEN's zap (the Mutator's lash, Slashing, the gauntlet, Crushing, and the thrown arc were removed in build `2026-11-17at`) | Elemental (electric) | — |
| You | the clone's pounce | Piercing | — |

*Since then (the follower combat redesign, `FOLLOWER-COMBAT-REDESIGN.md`): build `2026-11-03a`'s PINBALL and STATIC VORTEX are signature moves (alternate, ATK), and the Ember Hood's FIREBALL and the Thunderhead's CHAIN LIGHTNING are the Mages' shot (main, SP.ATK). Build `2026-11-06a`'s BURROW STRIKE stands in the Thermite Burrower's plain hit (main, ATK), and its FAULTLINE's spikes are an ability's (alternate, ATK), as THERMITE DRILL's are.*

**Left on the old rule, as §7.6 item 4 says:**
- a burn's tick;
- a pool's tick (the blight pools, VENOM LANCE's and BLINDING DUST's ticks);
- a reflected hit;
- a Series 2 card's echo (Nova, Cleave, Chain);
- a set amount (a thrown technician, the fixed self-damage).

**The retune (§7.6, item 6), as built:**
- An attack's number still reads the stat it read, so a level or a card lifts it as before.
- `dmgNorm` then scales it: the class's average of that stat over the class's average blend, the form's lean included. The averages come from the class's personalities (js/species.js).
- So a follower at its class's average stats does exactly what it did before, evolved or not, whatever its lean. tests/damage.js checks this on eight forms.
- A follower whose stats differ from its class's average gains or loses with them: that is the skew of §7.6, item 3.

**Readings made while building it** (`OPEN-QUESTIONS.md`):
- **Answered (2026-11-02):** BLINDING DUST deals small toxic ticks in the code, though §7.8 said "no damage". The owner kept them ("Keep the ticks").
- **Standing unless the owner says otherwise:**
  - An egg Mage's shot is Projectile ("an egg hits with its scythe legs" read as its melee).
  - A player's weapon with an element (the laser on a selected element) keeps the triangle on the whole hit.

**The words on screen** (placed beside the creature in build `2026-11-02b`; the owner: "Move beside the creature"):
- **What they say:** a word for each part that met a weakness or a resistance. SLASHING WEAK! is gold, FIRE RESIST is blue, and ICE IMMUNE marks ice on core.
- **Where they sit:** to the creature's right, at its body's height, the physical part's word over the elemental part's. Each starts a little past the creature's side, clear of its name plate. They drift up slowly (about 18 px in their 40 frames), so they never climb into the plate.
- **How often:** one set per target every 12 frames, so a flurry does not pile them up.
- **What they replace:** the old WEAK! and RESIST, for every hit that says what it is.
- In build `2026-11-02a` the words stacked over the hit's number, where they could cover the name plate.

**Measured before and after** (`NEXT-UPDATE.md` Build A, item 8). tests/measure_damage.js (run by hand, not in the full run) measures three things:
- each follower class's damage in 15 s at level 10 (evolved), against a still creature of each race;
- each race's bite on a held follower of five subclasses, in 10 s;
- §1's six fights, both sides fighting.

"Before" is the code of build `2026-11-01n`; "after" is this build. Both ran on the same harness.

The first tries were thrown out because their runs leaked into each other. These carried over from one run to the next:
- leftover fire and pools;
- the player's lock on the last creature;
- the arena's spawner;
- a cache kept by frame and count;
- the recruits' wandering clocks;
- the screen's shake, whose jitter draws random numbers.

Also, the bite test's "held" follower still fired its signature move and killed the creature early.

The harness now starts every run clean. Thirteen mixed runs give the same numbers forward and in reverse order.

**A follower's damage in 15 s** at level 10 (evolved), on a still creature. Each class is the mean over its personalities, the six elements and the six races:

| Class | Before | After | Change | After vs before, by race |
|---|---|---|---|---|
| Brawler | 475 | 477 | 0% | ant −1%, beetle −1%, scorpion −4%, spider +3%, mantis +3%, moth +2% |
| Mage | 254 | 259 | +2% | ant −22%, beetle −1%, scorpion +18%, spider −17%, mantis +5%, moth +27% |
| Technician | 159 | 168 | +6% | ant −3%, beetle +16%, scorpion +11%, spider −3%, mantis +4%, moth +11% |

- **The class averages hold.**
- **The Technicians' +6% comes from the race chart, not the retune.** Their Crushing and Piercing main attacks meet more weaknesses than resistances across the six races; a beetle is weak to both.
- **A Mage now swings with a race's Elemental column:** ants and spiders resist it, scorpions and moths are weak to it.
- **The personalities skew as §7.6 item 3 says:** aggressive +4%, wild −4%, cautious −2%, cunning +5%, stoic +6%.

**A race's bite on a held follower, in 10 s.** The five followers are QUILLSTONE, FROST MAW, STATIC ORB, JELLY RAM and HAMMER SLUG.
- Each moves by its subclass's row: ×0.7 where it resists the bite's type, ×1.3 where it is weak.
- It moves a little less where a special's ticks stay as they were (VENOM LANCE, BLINDING DUST).
- The mean over the five, by race: ant −2%, beetle +3%, scorpion −8%, spider −9%, mantis −2%, moth +2%.

**§1's six fights**, both sides fighting (f = frames, 60 a second):

| Fight | Before | After |
|---|---|---|
| ant scout L3 vs fire brawler L5 | the ant fell at 154 f; the follower took 3 hits, 7 health left | the same: each hit is about 4% weaker (an ant resists the elemental third), and a fire bomb's landing ends it at the same frame |
| mantis scout L3 vs wild brawler L5 | the follower fell at 216 f after 4 hits; the mantis had 52 left | the same fall; the mantis had 46 left (it is weak to the follower's Slashing) |
| spider striker L4 vs electric mage L5 | the follower fell at 570 f after 4 hits; the spider had 256 left | the same; 258 left |
| scorpion striker L4 vs core brawler L9 | the follower fell at 216 f after 4 hits; the scorpion had 167 left | the same; 169 left |
| beetle scout L4 vs fire technician L10 | the follower fell at 529 f after 19 hits; the beetle had 70 left | at 417 f after 16 hits; the beetle had 77 left. THERMITE BURROWER is a drone, weak to the beetle's Crushing |
| moth striker L4 vs flux mage L10 | the follower fell at 619 f after 8 hits; the moth had 240 left | at 838 f after 9 hits; the moth had 190 left. VOIDSTAR, a mollusk, resists the moth's Crushing, and a moth is weak to its Elemental shots |

These fights are not §1's audit runs (the setup differs); they compare the two builds on one harness. Every follower still takes several hits before it falls.

## 8. Walls, cover and sight (Milestone Two; built in `2026-11-06h`)

- **Status:** Implemented and tested in build `2026-11-06h` (on main at the owner's word); the moves that strike at once needing sight (§8.5) in build `2026-11-06i` (branch `claude/start-game-project-HSh7Z`). **Not playtested.**
- **Source:** the owner's answers of 2026-11-06 (`DECISION-LOG.md`), from the study in `FLUX-MOVEMENT.md` §13 (the roadmap's Milestone Two, `NEXT-PHASE-ROADMAP.md`). This section is the canonical statement of the rules.
- **Readings:** what nothing said is marked **[reading]**; each one is listed for the owner in `OPEN-QUESTIONS.md` §1x.
- **In a card battle** (behind `?cards`; `CARD-BATTLES.md` §2.38, the owner's "Card battles only", build `2026-11-17y`): a shot fired in the battle's room passes over every low object, cover too; walls and tall objects still stop it. Out of a battle, the rules below as they are.

### 8.1 The owner's rules (quoted)

1. Cover: "Stops shots".
2. What gives cover: "Barriers", "Crates and stacks", "Barrels", "Desks and consoles" (the desks, the consoles and the lab benches).
3. "Walls stop shots".
4. "See over low ones".
5. "Shoot over own cover": a shot fired from right behind an object passes over that object, within about a tile of the shooter.
6. Stepping over an object: "Not yet". Every solid still blocks walking for everyone.
7. Tall objects (the ones not seen over): "Yes, they stop shots".

### 8.2 What each kind of object does (`js/facility.js` `FAC_COVER`, `FAC_LOW`)

Each solid gets two traits from its kind when the map is built: `cover` (it stops a shot) and `low` (sight passes over it).

| Kind | Stops a shot | Seen over | On the main map |
|---|---|---|---|
| Barrier, crate, barrel, desk, computer desk, reception desk, lab bench | yes (cover) | yes | 34 |
| Crate stack, console **[reading: too high to see over]** | yes (cover) | no | 8 |
| Table, couch, cart, turret (sentry), the Sewers' river and pools, barred gates, the boss gate **[reading]** | no: passed over | yes | 17 |
| Everything else: generator, locker, vending machine, cabinet, cooler, server rack, teleporter, tanks, plants, floodlights, the truck, rubble… (tall) | yes, always | no | 105 |

The heights are read from the props' 3D models (the player is about 70 px tall; `FLUX-MOVEMENT.md` §13): waist high or less is low. A barred gate is seen through and water is seen across **[reading]**.

The Flux test room (`?fluxlab`) now has the roadmap's "object that provides cover": its crates, barrel, barriers and desk (cover, seen over) and its two consoles (cover, not seen over). Its generator is tall.

### 8.3 Sight (`facilitySees`; in play `facilitySeesFrom`)

- **Nothing is seen through:**
  - a wall: any edge of a room, whatever it is drawn as (wall, rock, glass, the arena's railing wall, the Nest's spill lip) **[reading: glass blocks sight, as it always did]**;
  - the band between rooms, or outside the building;
  - a solid that is not low.
- **What is seen:**
  - over a low solid;
  - through a doorway;
  - a solid at either end of the line: the one looking (a turret) or the one looked at (a rubble pile being drilled) does not hide itself.
- **What uses sight:**
  - the auto-lock and the enemy card;
  - a creature's choice of prey;
  - the combat step's "enemy near";
  - the technicians' aims;
  - the Technomancer's arc, ARC WARDEN, BURROW STRIKE;
  - spawning out of the player's sight;
  - the shooters of §8.5.
- **Walking is another question:** route smoothing, steering, wander spots, leaps, the clone's pounce, PINBALL's roll and FAULTLINE's path keep the walking test. A crate is seen over and still not walked through.
- **What changed for sight** (it was the walking test until this build): low furniture, water and barred gates are now seen over. Walls, glass and tall objects hide what is behind them, as before.

### 8.3a Only the room you are in shows its creatures (build `2026-11-17n`)

The owner, 2026-11-17: **"Shouldn't be able to see enemies in other rooms. Only the rooms that you're in."** (`js/facilityplay.js` `facilityShowsActor`.)
- **A creature not of yours in another room is not drawn** (the 2D game and the 3D view, `?engine=3d`), **cannot be tapped** (`findEnemyAtScreen`) and **is not locked by the gun** (`targetNearest`). It still lives and moves; it shows the moment it is in your room (through a doorway, it shows once it is over the line).
- **Always shown:** you, your followers and anything of yours wherever they are; a creature a card battle is taking you to (`cardBattleHas`, from the walk on).
- **The Nest's tunnels and caves are one place** (as for a tap, `FP_NEST_ROOMS`).
- **As before** outside the building, on the title's background, and when you stand on no floor.
- A card battle takes in only the creatures of its creature's room (`js/cardbattle.js` `_cbGroup`).
- **Not changed** (open, §8 is the owner's to extend): the creatures' own sight and aim, sounds, the map, and a creature's hit from beyond a doorway.
- Tests: `tests/roomsight.js`.

### 8.4 Shots (`facilityShotStop`, `facilityShotReach`; the shots in flight, `js/game.js`)

- **A shot that travels** is anything on the shared shot list:
  - the player's machine gun (and the service gun, until it went in build `2026-11-17at`);
  - a Mage's bolt (FIREBALL and CHAIN LIGHTNING too);
  - QUILL BURST's quills and HEXFIRE's shot;
  - a creature's rear shot;
  - a turret's shot.
- **Such a shot stops at:**
  - a wall (glass included **[reading]**);
  - a cover object, unless it is the shooter's own: cover within `FAC_SHOT.own` = **1.0 tile** of where the shot was fired, measured to the object's nearest edge **[reading: the owner's "about a tile"]**;
  - a tall object, always. A tall object is nobody's own cover **[reading]**.
- **Over its own cover:** a shot fired from right behind a crate stack or a console passes over it too: cover too high to see over is still its owner's cover **[reading]**.
- **What it passes over:** a low object that gives no cover.
- **Either side's cover:** a creature's shot at a follower behind a crate stops at the crate, as yours do.
- **Where a shot stops:** a small spark in the shot's colour (an `impact` effect, 0.35 tiles, 12 frames) **[reading]**. A shot that does something where it ends (HEXFIRE's burning circle) does it on its own side of what stopped it.
- **The laser's beam** (`fireLaserShot`) stops at the first wall, cover (not the player's own) or tall object:
  - the target beyond the stop is not hit;
  - a creature in the line before the stop is hit as before (for less); one beyond it is not;
  - a spark marks where the beam stopped, and the beam is drawn to there.
- **Unchanged:**
  - lobs (an arc: the toxic smoke bomb) fly over everything;
  - the fire bombs bounce off walls and props (`js/firebombs.js`);
  - the Photonic Shield stops enemy shots;
  - REEF's outcrops and REEF PILLAR (build `2026-11-08m`; REEF PILLAR's spikes only since build `2026-11-13t`, when REEF became a climb only) stop enemies' movement, and since build `2026-11-08n` their shots (the owner: "Stop shots too"; a lob flies over, your shots pass); bites and sight pass them (`TECHNICIANS.md`, "REEF"). *(Changed in build `2026-11-09a`, the owner: "Stops everyone's": REEF's rock is cover for every side, as a crate: every shot's step, the laser's beam and a sentry's aim stop at it, with the own-cover rule (a shot fired within `FAC_SHOT.own` of its edge passes over it); a lob flies over; bites and sight still pass it.)*
  - melee (bites; the lash and the punch too, until they went in build `2026-11-17at`) tests distance only, so a bite still reaches over a one-tile object;
  - ~~the moves that strike at once (ARC VOLLEY, SINGULARITY SHOT, STATIC VORTEX, PETAL BLAZE) are as they were~~ *(superseded in build `2026-11-06i` by the owner's "Need sight": §8.5)*.

### 8.5 The shooters fire at what they can see

- **A Mage** (`js/npc.js`) fires only at an enemy it can see. One it cannot see it walks toward, as it does one too far off, and the navigation layer takes that step round the wall, until it can see it **[reading]**. Cover it sees over may still stop its shot.
- **QUILL BURST and HEXFIRE** (`js/evolution.js`) are aimed only at an enemy the follower can see. With none in sight, the move is not fired and stays ready **[reading]**.
- **A creature's rear shot** (`js/predator.js`) is fired only at a target it can see, the one that last hit it included **[reading]**.
- **A turret** (`js/stations.js`) fires only with a clear shot (`facilityShotClear`: nothing would stop it short of its target), so the Crystal pays for no shot that a wall or cover would stop **[reading]**.
- **The player** fires when they choose (a tap or a hold). A round fired at a creature behind a wall or cover is stopped there. The auto-lock takes only creatures in sight, as before (now over low objects too).
- **A follower's moves that strike at once need sight** (built in `2026-11-06i`; the owner, 2026-11-06: "Need sight": nothing strikes through a wall or a tall object). Cover does not stop them: they do not travel.
  - **The moves:** ARC VOLLEY, SINGULARITY SHOT, STATIC VORTEX, PETAL BLAZE (the four the owner was asked about), and the rest of their kind **[reading: the owner's "nothing strikes through a wall"]**: CORRODE SHOT, CHOMP, ERUPTION, GRAVITY SLAM, SONIC ROLL's shocks, CHAIN LIGHTNING's jumps.
  - **The target:** such a move is used only on an enemy the follower can see. With none in sight it is not used, and it stays ready.
  - **What it reaches beyond the target** is only what can be seen from where the strike comes **[reading]**:
    - from the follower: PETAL BLAZE's ring, ERUPTION, GRAVITY SLAM;
    - from the enemy struck: ARC VOLLEY's, CHAIN LIGHTNING's and SONIC ROLL's jumps; SINGULARITY SHOT's pull and slow; CORRODE SHOT's splash; CHOMP's slow; the equip cards' echoes (NOVA, CLEAVE, CHAIN);
    - from the middle of a field: a burning circle's bite (HEXFIRE), a storm's bite and pull (STATIC VORTEX).
  - **SONIC ROLL's dash** puts the follower's body where it ends, so it needs a straight walk there (the walking test, as PINBALL's roll does), not only sight: never through a wall nor over an object **[reading: stepping over is "Not yet"]**.
  - **The creatures' specials and the player's own jumps need sight too** (built in `2026-11-06j`; the owner, 2026-11-06: "Both need sight"). A special (LEAP, MANDIBLE FRENZY, CARAPACE SLAM, VENOM LANCE, WEB SNARE, BLADE FLURRY, BLINDING DUST) neither aims at nor reaches anything its creature cannot see (js/abilities.js `_abWalled`, beside the Photonic Shield). ARC SLINGER's jump and the Technomancer's arc jump only to a creature seen from the one they leave (js/playercards.js `playerRoundJump`, js/technomancer.js `technoArc`). Nothing in the game strikes through a wall or a tall object now.

### 8.6 FLUX MOVE and cover

A moved object keeps its kind and its traits. It gives cover, and is seen over, where it now stands, and no longer where it stood. The traits live on the solid that `facilitySolidMove` moves, so nothing has to be copied.

### 8.7 Code and tests

- **Code:**
  - `js/facility.js`: `FAC_COVER`, `FAC_LOW`, `FAC_SHOT`, `_facWallCrossed`, `facilitySees`, `facilityShotStop`, `facilityShotReach`;
  - `js/facilityplay.js`: `facilitySeesFrom`, `facilityShotStopAt`, `facilityShotClear`;
  - the seeing uses moved from the walking test in `js/targeting.js`, `js/predator.js`, `js/facilityspawn.js`, `js/technomancer.js`, `js/playercards.js`, `js/combat.js`, `js/techabilities.js`;
  - `js/game.js` (the shot loop), `js/weapons.js` (the laser), `js/npc.js` (the Mage), `js/evolution.js` (`_evoSeen`), `js/stations.js` (the turret);
  - build `2026-11-06i`: `js/evolution.js` (`_evoSees`, `_evoFoesSeen`, `_evoDashOk`, `fieldBite`, `staticVortexTick`), `js/cards.js` (`_equipFoesNear`).
- **Tests:**
  - `tests/cover.js` (new, 19 checks; the real page on a tablet; 22 since build `2026-11-06i`: the moves that strike at once);
  - suites whose fixtures faked sight with the walking test, or placed units outside the building or across walls, were updated: `tests/enemycard.js`, `tests/facilityplay.js`, `tests/followercombat.js`, `tests/technomancer.js`, `tests/mutator.js`, `tests/playercards.js`, `tests/evolution.js`.

## 9. The wild ants' own specials (the owner, 2026-11-17; built in `2026-11-17r`) — **Removed 2026-12-11**

> **Removed 2026-12-11** with every creature (the owner, 2026-12-11: "Bugs and clones are gone in this new game. No predators"; "The ants too"; branch `claude/start-game-project-HSh7Z` over build `2026-11-17jt`; not stamped): the wild ants, their specials and every creature's bite, prey and chase (§4, §5) are gone; kept as history. The fights left are the Circuit's robots' forms in card battles (`FACILITY-CIRCUIT.md`); a robot's form is a follower.


- **Asked** (the owner, 2026-11-17): "I want to make it to where the different species of ants have different abilities. The scout ant should be able to call for backup. Two other lower level instances of its form. So two more scouts appear. And then the striker has an ability to where it can attack from several tiles away. And that's exclusive to him, so the others need to not have that ability. And then the tank has an ability that has an AoE effect. And they all have Normal attacks as well"; then "They jump and create new positioning". Then, asked: the scout calls **"Once, when hurt"** (not on first sight, not every so often); its backup drops **"Nothing"**; of the jump, **"Tank no jump, strikers only"**; the striker's leap is not an acid spray ("No") and is **"Engineered to take out high impact mages, I think of an algorithm that will target them for the predators"**; the tank's area attack: **"Slam around itself"**.
- **Before this**, every scout (the ant's too) had LEAP, an escape jump when hurt, and the ant's striker, tank and boss had MANDIBLE FRENZY. Now, for the **wild** ants (`js/abilities.js` `ANT_ABILITY`, `resolveAbilityKey`):
  - **The scout: CALL FOR BACKUP.** Once, when it drops below half its health, it calls for half a second (rooted; kill it then and nobody comes); **two scouts of its kind, a level under it,** come up 1.2 to 2.8 tiles from it on open floor in its room and in its sight, with its element and its brood's mark, set on whoever it was fighting. **They pay nothing** (no crystals, DNA or XP: `noReward`, `js/drops.js`, `js/levels.js`) and never call themselves. It no longer leaps.
  - **The striker: LEAP STRIKE, the jump, its alone.** With one of yours 2 to 4 tiles away and in its sight, it crouches 0.4 s (its landing marked on the floor) and leaps (the scout's arc, 0.37 s), landing 0.75 tiles short of it and biting it a bite's worth if it is still within a tile; one that got clear in the air is missed, and it fights the one it landed on. **Whom it picks** (`_abStrikeTarget`): a **Mage** first (a follower that fires from a distance, role `sniper`), the hardest hitter of them; else the one it was going for; else the hardest hitter in reach.
  - **The tank: GROUND SLAM.** With one of yours within 1.3 tiles it rears up for 0.7 s, rooted, a ring closing in on the floor, then slams: everyone of yours within 1.6 tiles takes 0.9 of its bite (Earthquake).
  - **All of them bite as ever.** The worker and the nymph have no special; the boss (the Ant Queen) keeps MANDIBLE FRENZY and her own moves (`js/bosses.js`).
- **The agent's, provisional:** every number above (the charge times, the 2 to 4 tiles, 0.75, the damage, the windups, the ring's size, a level under); the names LEAP STRIKE and GROUND SLAM (POUNCE is the Mutator clone's move); that the backup never calls and **a boss's brood never calls** (her waves are tuned as they are); that **a clone of yours keeps its species' special** and its scout's LEAP (the Mutator's upgrades: `js/mutator.js`); that a creature holding still in a card battle (not its turn) charges and starts nothing (`js/cardbattle.js` `cardBattleHolds`).
- **Not done:** in a card battle the backup comes up outside the battle (so it leaves you and your squad alone, `CARD-BATTLES.md` §2.6), and a turn's real-time window may cut a wind-up short: for the card battles' work. The 3D view shows the leap (the arc) and the bites, but no pose of its own for the crouch, the call or the slam.
- **Code:** `js/abilities.js` (the three, the striker's pick, the landing and the backup; the warnings drawn on the floor with the bosses' ring, `js/bosses.js` `_bossRing`), `js/damage.js` (`DMG_ABILITY`). **Tests:** `tests/abtest.js` (the machine against stubs: who has which, the backup once and paying nothing, the Mage picked and bitten, only from 2 to 4 tiles, a miss, the slam's ring, nothing while holding still in a card battle); `tests/antmoves.js` (new: the same in the real game's logic, backup in its room and a toxic scout's toxic, the leap in the game's own frames, the slam); `bible.html` (the specials' table).

## 10. Followers seek healing (the owner, 2026-11-27; built in `2026-11-17dx`)
- **The ask:** "You need to make it to where the followers, if they have anything but reckless behavior, they will seek healing from nearby sources." Asked: when, **"Below half"** (passed over: by play style, 70% / 50% / 30%; below a third); until, **"Mostly healed"** (passed over: fully healed; back over the line).
- **The rule (real time):** a follower whose play style is **CAUTIOUS, BALANCED or TANK** (not RECKLESS), under **50%** of its health, goes to the **nearest healing spot in its room** and stays in it, holding still and turned to its enemy, until it is back to **80%** or the spot is gone; then it fights as before. With no spot near it fights on, and looks again while it is still hurt. `TO HEAL` over it as it sets off.
- **The spots** (the game's own, `js/npc.js` `followerHealSpots`): the Mutator's serum pools; SEEDFALL and its buds; the thicket's aura; REEF's outcrops (within their mending reach); the relays while GROVE ENGINEER is worn; and a BLOOM follower, which mends the most hurt near it (a follower does not go to itself).
- **Not:** a clone; one of yours in the card battle that is on (its cards place it: `CARD-BATTLES.md`); a follower sent at a creature by an attack order. It comes before the play styles' block and step back (`CARD-BATTLES.md` §2.83).
- **The agent's, provisional:** "nearby" is its room (or its place: the Nest, a domain) within 12 tiles; it looks again every 15 frames; "in it" is within 60% of the spot's radius; held at a rock's edge already in REEF's reach, it fights from there. `FOLLOWER_HEAL` in `js/npc.js`.
- **Tests:** `tests/cardbattle.js`, "SEEKING HEALING IN REAL TIME". **Not playtested; not seen on an iPad.**
- From build `2026-11-17jo` to `2026-11-17vv` THE HEALING BAY on the hexagon floor was one of the spots too (§10b); removed 2026-12-26.

### 10b. The healing bay (the owner, 2026-12-11; built in `2026-11-17jo`; **Removed 2026-12-26**, build `2026-11-17wl`)
- **Removed** (the owner, 2026-12-26: **"HEALING BAY: take it out"**): every battle ends with a full heal (`INSTINCT-BATTLES.md` rule 31), so it had nothing left to heal. `FACILITY.md` says what is there now (open floor). What follows is its history.
- **The ask:** the hexagon map's charging station "should be a healing bay"; asked: **"Stand it to heal, remove the gun or recharge aspect"**, **"Your squad"**, **"Healing only"**; the look **"Mend halo"** on seven floor hexes (`FACILITY.md`, "The hexagon ground floor"). **Moved 2026-12-12** from the charging station's place in the Main Hallway to the Experiment Lab's bay (the owner: "Move the healing pad to the experiment lab"; the spot the agent's, provisional); its rules unchanged.
- **Standing on it:** every second (`HEAL_BAY.every`, 60 frames), each follower of yours (a clone of yours too) standing on any of its seven hexes heals **a tenth of its max health** (`HEAL_BAY.share`), with a green "+n" (`healUnit`), never past its max. **You, the cube, do not** ("Your squad"). An enemy on it does not. **Not while a card battle is on** (its healing is the battle's cards').
- **It walks there on its own** (the option's words: "Hurt followers would also walk to it on their own"): **out of a fight** (no enemy it has seen), a follower of yours **below its max**, while it and you are both within **10 tiles** of the bay (`HEAL_BAY.reach`), walks onto **its own hex of the bay's ring** (by its place among yours: the camera's side first, `HEAL_BAY.ring`) and stands there **until it is whole**; then it follows you again. Walk more than 10 tiles from the bay and it follows you, healed or not. A follower posted to a room keeps to its round.
- **Since build `2026-11-17vb`** every follower of a card battle is whole when it ends (the owner, 2026-12-26; `INSTINCT-BATTLES.md` rule 31), so in the players' game the bay has little left to heal; what it is for is open (`OPEN-QUESTIONS.md`). Its rules are unchanged.
- **In a fight in real time** the bay is one of §10's spots (under half, not RECKLESS, leaves at 80%).
- **The agent's, provisional:** the tenth a second (empty to whole in ten seconds), the 10 tiles, the ring's order, "out of a fight" read as no enemy seen; the pylon's 0.28. `OPEN-QUESTIONS.md`.
- **Tests:** `tests/healbay.js`. **Not playtested; not seen on an iPad.**


## 11. The element chart (the owner, 2026-12-11; build `2026-11-17jn`)

- **Status:** Implemented (build `2026-11-17jn`, branch `claude/element-chart`); verified by the tests named below. Not playtested; not seen on an iPad.
- **The ask** (the owner, 2026-12-11, after nine more drafts of a reworked wheel, `../design/elements/wheel-draft3.png` to `wheel-draft11.png`, each tangled by the rules stacked on it): "Figure this out, remove all requirements I had and just interview me about a clean solution to this". Asked what matters most: **"Every matchup makes sense"** (over one simple loop, a perfectly even chart, or two rings); which elements to settle: **"All 12 now"**; a fixed rule between an element and what it converts into: **"No fixed rule"**. Then asked, element by element, what each should be strong against. Before it, the same day: "we're not doing magnetic, it's now ground type" (MAGNETIC is **GROUND**; electric converts into it: "Yes, Electric → Ground"; its archetype's name: "Decide later").
- **The rule** (`js/elements.js` `ELEMENT_BEATS`, `ELEMENT_BEATEN_BY`, `getElementMultiplier`): each element **beats three** (its hit on them ×1.75; their hit on it ×0.7); every other pair is even (×1). NEUTRAL and anything off the chart are ×1. There is no wheel and no order: a pair is there because the owner picked it.

| Element | Beats (×1.75) | Weak to | The reasons offered with the picks |
|---|---|---|---|
| FIRE | Ice, Bloom, Metal | Water, Toxic, Ground, Rock | melts ice, burns plants, melts metal |
| WATER | Fire, Rock, Ground | Electric, Ice, Bloom | puts out fire, wears rock away, washes the ground away |
| ELECTRIC | Water, Core, Metal | Flux, Ground | the current runs through water and metal; its EMP breaks shields (CORE's move is Shield Bash) |
| ICE | Bloom, Water, Ground | Fire, Core, Rock, Light, Metal | frost kills plants, freezes water, freezes the ground |
| FLUX | Toxic, Electric, Rock | Core, Light | scatters the poison cloud, bends the current off its path, lifts rock and throws it |
| TOXIC | Bloom, Fire, Ground | Flux, Light | poison kills plants; FIRE and GROUND are the owner's own (typed, no reason given) |
| CORE | Ice, Flux, Light | Electric | ice shatters on its shell, the warp cannot move it, it blocks light |
| BLOOM | Water, Rock, Ground | Fire, Ice, Toxic, Metal | plants drink water, roots crack rock and take hold of the ground |
| GROUND *(not in the game)* | Electric, Fire, Metal | Water, Ice, Toxic, Bloom | soaks up the charge, smothers fire, buried metal rusts |
| ROCK *(not in the game)* | Ice, Light, Fire | Water, Flux, Bloom, Metal | crushes ice, blocks light, does not burn |
| LIGHT *(not in the game)* | Flux, Toxic, Ice | Core, Rock | cuts through the warp, burns off the fumes, melts ice |
| METAL *(not in the game)* | Ice, Rock, Bloom | Fire, Electric, Ground | a pick breaks ice and rock, blades cut plants |

- **Whose:** every pair is the owner's pick: thirty-four from the options offered (the reasons above are the agent's wording), two typed by the owner (TOXIC beats FIRE and GROUND). Offered and not picked: TOXIC beats CORE, TOXIC beats METAL, BLOOM beats TOXIC, ROCK beats ELECTRIC, METAL beats CORE. The ×1.75 and ×0.7 are the numbers the game already had.
- **How it stands** (shown to the owner with the chart, `../design/elements/chart-draft12.png`): every element beats three; ICE is weak to five and CORE to one (ELECTRIC), the rest to two to four. Asked what to do about those two: **"Keep as is"** (ICE the fragile one, CORE the tough one; to look at again after a playtest: `OPEN-QUESTIONS.md`).
- **In the game today:** the elements a player finds are FIRE, ELECTRIC, ICE, FLUX, CORE and TOXIC, and BLOOM by conversion; WATER only by the code WATER (a water egg, `CODES.md`) and in the test chamber; GROUND, ROCK, LIGHT and METAL not at all. Among those seven: FIRE beats ICE and BLOOM; ELECTRIC beats CORE; ICE beats BLOOM; FLUX beats TOXIC and ELECTRIC; TOXIC beats BLOOM and FIRE; CORE beats ICE and FLUX; **BLOOM beats none of them** (its three are WATER, ROCK and GROUND) while FIRE, ICE and TOXIC beat it. (The agent had first told the owner WATER was playable; corrected before the build.) Told so and asked whether BLOOM should also beat ELECTRIC or CORE for now, the owner: **"We should add all the creatures up to ground this week"**, then **"No light yet"**. So the chart stays as picked and the gap closes with the creatures. Asked which elements: "Ground, Rock and Metal" (LIGHT later; the STATIC ORB is METAL's Brawler: "Metal"). Their designs are open (`OPEN-QUESTIONS.md`); GROUND's three are designed in part (`GROUND-LINE.md`).
- **The Elemental body** is unchanged from build `2026-11-17jh` (§11.2): it resists Slashing and Piercing.
- **The robots** (`FACILITY-CIRCUIT.md` §4): their hits meet the same function, so they play by the chart with no change.
- **Files:** `js/elements.js` (the table), `js/infodex.js` (THE CHART and each element's rows), `game.html` (the ELEMENTS tab: the note, the six cards, the detail's twelve lines; its strip of the two old triangles, stale since `jh`, is gone), `bible.html` (two paragraphs; the second still told the two triangles).
- **Tests:** `tests/damage.js` (the whole chart pair by pair, each beating three, how many beat each, no pair both ways), `tests/infodex.js`, `tests/index.js` (the six cards and the detail's twelve lines against the code), `tests/conversion.js` (BLOOM's pairs).

### 11.1 Found while building (not changed)
- `js/infodex.js` says of WATER "No follower, egg, creature or energy card is WATER yet", but the code WATER gives a water egg since build `2026-11-17fi` (`js/redeem.js`, `CODES.md`). Left as it is: to correct with the water line's next change.

### 11.2 Superseded: the wheel of twelve (the owner, 2026-12-07; build `2026-11-17jh`)
*Superseded 2026-12-11 by the chart above; kept as history. Its change to the Elemental body stands.*


- **The ask** (the owner, 2026-12-07): "Can we look at the weakness and resistance wheel of all the creatures and elements and see if we should remix any of these? I think we should. I know that fire should be good against ice." Asked how big a remix: **"Full redraw"**. Shown an eight-element draft (`../design/elements/wheel-draft.png`): "I also had a few more elements in the mix, including magnetic rock, light, and metal" (the four conversions, `DEALT-CARDS.md` §30). Shown the twelve (`../design/elements/wheel-draft2.png`): **"Build 12 now"**.
- **The rule** (`js/elements.js` `ELEMENT_WHEEL`, `getElementMultiplier`): one wheel, in this order: **BLOOM → ELECTRIC → WATER → ROCK → FIRE → ICE → MAGNETIC → METAL → CORE → LIGHT → FLUX → TOXIC →** (back to BLOOM). Each element **beats the next two** (its hit ×1.75) and is **beaten by the two before it** (its hit on them ×0.7); with the other seven it is even (×1). NEUTRAL and anything off the wheel are ×1.

| Element | Beats (×1.75) | Weak to | The reason drawn |
|---|---|---|---|
| BLOOM | Electric, Water | Flux, Toxic | roots ground the charge and drink the water |
| ELECTRIC | Water, Rock | Toxic, Bloom | shocks through water, splits stone |
| WATER | Rock, Fire | Bloom, Electric | wears stone, puts out flame |
| ROCK *(not in the game)* | Fire, Ice | Electric, Water | smothers fire, crushes ice |
| FIRE | Ice, Magnetic | Water, Rock | melts ice; heat ends magnetism |
| ICE | Magnetic, Metal | Rock, Fire | freezes, makes metal brittle |
| MAGNETIC *(not in the game)* | Metal, Core | Fire, Ice | pulls metal and the iron core |
| METAL *(not in the game)* | Core, Light | Ice, Magnetic | drills core, mirrors light |
| CORE | Light, Flux | Magnetic, Metal | blocks light, anchors flux |
| LIGHT *(not in the game)* | Flux, Toxic | Metal, Core | shines through crystal, burns off poison |
| FLUX | Toxic, Bloom | Core, Light | warps them |
| TOXIC | Bloom, Electric | Flux, Light | poisons plants, eats circuits |

- **Kept from before:** WATER beats FIRE and is beaten by ELECTRIC and BLOOM (`WATER-LINE.md`, the owner, 2026-11-29); FLUX beats TOXIC. **New:** FIRE beats ICE (the owner's ask). **Gone (superseded):** the two triangles (Fire > Flux > Toxic > Fire, Electric > Core > Ice > Electric), ice on core's ×0.5 (×0 before build `2026-11-17dd`), BLOOM's ×1 against every element but water (`CONVERSION.md`).
- **The agent's, approved as drawn:** the order of the wheel (so every pair but the owner's). The ×1.75 and ×0.7 are the numbers that were already the game's.
- **The four not in the game:** ROCK, METAL, MAGNETIC and LIGHT have their places, so an element beside one has fewer match-ups in play till it comes. Today: FIRE beats only ICE; CORE only FLUX; FLUX and TOXIC are beaten by one each; and **ICE beats nothing in play** (it beats MAGNETIC and METAL) while FIRE beats it: an open question for the owner (`OPEN-QUESTIONS.md`). Nothing makes the four; they have no colour, icon or energy card.
- **The Elemental body** (the owner, "Fix Elemental", then "Slashing + piercing"): the Elemental subclass resists **Slashing and Piercing** (it resisted Slashing and Elemental), so the seven Elemental forms (the Maw, Ember Hood, Thunderhead, Rotshard, Thornwhip, Hydra Stone, Igloo) take elemental hits plainly. Weak to Earthquake and Projectile as before (§7.8).
- **The robots** (`FACILITY-CIRCUIT.md` §4): their hits meet the same function, so they play by the wheel with no change.
- **Tests:** `tests/damage.js`, `tests/infodex.js`, `tests/index.js`, `tests/conversion.js` (updated to the wheel). **Not playtested; not seen on an iPad.**

## 12. INTELLIGENCE (the owner, 2026-12-19; implemented on the branch `claude/start-game-project-HSh7Z` over `2026-11-17li`, not stamped)

**The owner:** "One thing we need to check is if accuracy plays into it at all, or it could be called intelligence, perhaps. Basically, when a skirmish is taking place between two followers, and one follower moves past another follower who is targeting it. The fact that it moved positions doesn't mean that it can't be hit. It's now determined on the accuracy or the intelligence of the creature. And these intelligence values or accuracy values will balance out the hard-hitting creatures from the weak creatures who might have higher accuracy." Asked by question boxes: the name, **"INTELLIGENCE"**; when it is rolled, **"Moved or passing by"**; the target's part, **"Attacker only"**; the numbers, "We should interview based on vibes of the creatures and you can set all values to match the vibe"; during it, "Should be taking into consideration, more numbers like how powerful it is and how long it takes to power up and I'm thinking for the thunderhead it's it's powerful, but it takes a lot to charge up and it's low accuracy".

**The stat:** each form's own chance, in a card battle, to hit ONE target that moved this round or passes it by. Only the attacker's counts. The rule, how passing by is judged and what is not built: `INSTINCT-BATTLES.md` §9, "A moved target: the attacker's INTELLIGENCE". The code: `js/evolution.js` `INTELLIGENCE` (the one table: a form's tier, a tier's value), `intelligenceOf`; `js/cardbattle.js` `cardBattleIntel`.

**The agent's, provisional** (`OPEN-QUESTIONS.md` §2-intel): the five tiers' values (lowest 55%, low 65%, average 75%, the flat value before, high 85%, highest 95%); the tier read from each vibe; an egg's (a follower with no form: average); a legacy form's (average). ~~That it does not grow with level~~ **decided 2026-12-20** (the owner: "Fixed per form"): INTELLIGENCE is fixed per form and never grows with level (`intelligenceOf` reads the form alone; `tests/cardbattle.js` checks levels 1, 10 and 30). It is not the old ACCURACY base stat (`stats.accuracy`, the real-time fights' own hit chance), which is unchanged and still shown.

**Passing by for every single-target attack** (the owner, 2026-12-20: "Yes, all single-target"; `INSTINCT-BATTLES.md` §9.41; implemented on the branch over `2026-11-17lu`, not stamped): passing by was the Basic hit's alone; now a single-target Secondary or Ultimate (TOXIC THREAD, TAPROOT, CONSUME) at one that was in its reach as the round began to play out, or on its way, and has left it, is cast from where the attacker stands, no walk, its energy spent, ACCURACY then INTELLIGENCE, its own code striking the target where it now stands; both sides. A spread attack is never single-target, so never rolled. No move had to keep the old walk.

| Form | Element, class | The owner's vibe | Tier | INTELLIGENCE |
|---|---|---|---|---|
| QUILLSTONE | fire Brawler | Wild, erratic | lowest | 55% |
| EMBER HOOD | fire Mage | Average | average | 75% |
| THERMITE BURROWER | fire Technician | Single-minded | low | 65% |
| ELECTRO SKINK | electric Brawler | Average | average | 75% |
| STATIC ORB | electric Brawler (set aside) | High; then, told it is a hard hitter set High: "STATIC ORB Low, MIMIC High" | low | 65% |
| THUNDERHEAD | electric Mage | powerful, slow to charge, "low accuracy" | low | 65% |
| MANTA RAY | electric Technician | Calm, precise | high | 85% |
| FROST MAW | ice Brawler | "slow, but he hits hard and he's cheap" (the tier is the agent's reading) | low | 65% |
| RIMESTAR | ice Mage | Sharp | high | 85% |
| IGLOO SKATER | ice Technician | Goofy | low | 65% |
| RIFT MIMIC | flux Brawler | High; kept: "STATIC ORB Low, MIMIC High" | high | 85% |
| VOIDSTAR | flux Mage | High | high | 85% |
| GOO PROXY | flux Technician | Sloppy, unfocused | low | 65% |
| JELLY RAM | core Brawler | Average | average | 75% |
| HORNSHELL | core Mage | Patient, deliberate | high | 85% |
| HAMMER SLUG | core Technician | Careful craftsman | high | 85% |
| SEEPER | toxic Brawler | Mindless ooze | lowest | 55% |
| ROTSHARD | toxic Mage | Decaying, erratic | low | 65% |
| BLIGHT SPIDER | toxic Technician | Patient trapper | high | 85% |
| SUNDEW | blossom Brawler | Average | average | 75% |
| THORNWHIP | blossom Mage | Whip-crack precise | high | 85% |
| STONEPETAL | blossom Technician | Gentle, slow | low | 65% |
| HYDRA STONE | water Brawler | Churning | low | 65% |
| TIDESTRIDER | water Mage | Reads the water | highest | 95% |
| DIVEPOD | water Technician | Average | average | 75% |
| DUSTJAW | ground Brawler | Blind lunge | lowest | 55% |
| ADOBE | ground Mage | Average | average | 75% |
| DUST FEELER | ground Technician | Feels everything | high | 85% |

### 12.1 FROST MAW: slow, cheap, hits hard (the owner, 2026-12-19)

The owner, of FROST MAW in the interview: "See like for him he's like slow, but he hits hard and he's cheap". Its numbers did not say so (a middling hit; the dearest Ultimate, 9); told this, and that STATIC ORB and RIFT MIMIC, both hard hitters, were set High, the owner: "Fix as suggested", then by question boxes:
- **Cheap: "Ultimate 6, Secondary 1"**: `ENERGY_COSTS.maw` from [2, 9] to [1, 6] (CHOMP 1, ABSOLUTE ZERO 6).
- **Hits hard: "Raise it about 25%"**: its basic hit, the ice Brawler's frost lance, from 0.55 to **0.6875** × its attack (`js/elements.js` `ICE_LANCE.maw`; ×1.25 exactly, the agent's reading of "about", provisional). The one number is its basic hit in a card battle and in a fight in real time alike. No other form's damage is changed; an unevolved ice Brawler keeps 0.55. `balance.html` was remade; **the measured trial (`node tools/balance-trial.js`, `design/balance-trial.json`) was not rerun**, so its measured row for FROST MAW is the old hit's.
- **Slow: "Walks 1 hex fewer"**: its MOVE in a card battle reaches one hex fewer than its pace gives, never under 1 (`EVOLUTIONS.maw.moveLess`, `js/cardbattle.js` `_cbTiles0`): 2 where another walks 3, 1 where another walks 2. Yours and a robot's FROST MAW alike (the Ice Carrier sends one), its walk toward a target too; the MOVE card's words and the hexes lit read the same number; OVERCLOCK and the like add on top. Its place in the round's order (BY SPEED) is unchanged.
- **INTELLIGENCE: "STATIC ORB Low, MIMIC High"**: STATIC ORB to low (65%); RIFT MIMIC stays high.

### 12.1b EMBER HOOD: slow, its HEXFIRE dearer (the owner, 2026-12-25)

The owner, hit by a robot's in round 1: "That move should cost more"; "And maybe nerf his speed too". HEXFIRE costs 2 energy (it was 1; `INSTINCT-BATTLES.md` §2.7a). In a card battle its pace is × 0.65 (`EVOLUTIONS.embercowl.cardPace`, `js/cardbattle.js` `_cbFormPace`): SLOW, 1 hex a MOVE (it was 2), later in BY SPEED's order. A follower born quick stays NORMAL. Both sides alike; its pace out of card battles is unchanged. Implemented in build `2026-11-17ue`; both numbers the agent's, provisional.

### 12.2 ACCURACY: each form's own chance to land any attack (the owner, 2026-12-19; implemented on the branch over `2026-11-17ln`, not stamped)

**The owner:** "I think that accuracy and intelligence can be both incorporated. Accuracy being rolled every time an attack is hit or used, and intelligence being calculated when a character moves." Then, by question boxes: where it comes from, **"A tier per form"** (not the old per-follower `stats.accuracy`); a target that stood still, **"Rarely: 90 to 100% hit"**; a target that moved, **"Both rolls"** (ACCURACY as for any attack, then INTELLIGENCE as well: both must succeed); which attacks, **"Single-target only"**; the tiers and each form's, **"Interview me form by form"**: Wild 90%, Loose 93%, Steady 96%, Never misses 100%.

**The rule (implemented):** in a card battle, BY SPEED (the planned turn, the game's), every single-target attack rolls its attacker's ACCURACY with the battle's dice as it is made at its slot. A miss lands **nothing**: no damage, status or push on its target or on anyone (CONSUME swallows no one, TOXIC THREAD poisons no one, TAPROOT roots no one); `MISS` over the target, `→ … · MISSES (96%)` in the log; its energy, card and recharge are spent. At a target that moved or passes by, ACCURACY first, then INTELLIGENCE (§12); the log says which missed (`MISSES (93%)`, or `MISSES (IT MOVED · 65%)`). A 100% form takes no die. Yours and a robot's forms on the same code path, each its own form's tier. `?instinct=off` (the old order) rolls neither, as before. Code: `js/evolution.js` `ACCURACY` (the one table), `accuracyOf`; `js/cardbattle.js` `cardBattleAcc`, `cardBattleSingle`, `_cbRolls`, `_cbMissOn`, `_cbWhiffs`.

**Fixed 2026-12-20 (build `2026-11-17mq`): the elements' own procs obey the miss** (`js/elements.js` `elementMissed`): each element's basic attack has a chance of a status of its own (fire's BURNING, ice's SLOW, flux's disorient, core's BASH push, toxic's defence shred), set straight on the target and not through the damage, so a missed blow still set it (a robot's QUILLSTONE logged `MISSES (90%)` and the follower burned anyway, about one battle in five with that robot). Each proc now asks `cardBattleMissed` first and a miss puts none on. Out of a card battle nothing changes. Checked by `tests/cardbattle.js` A MISS PUTS NO STATUS ON (the burn made certain: it failed on the old code every time).

**Single-target (the agent's reading of "Single-target only", provisional):** a Basic hit of one (an egg's, every form's but THUNDERHEAD's; ROTSHARD's CORRODE SHOT too: its armour-eating round the target is no blow of its own), CONSUME (SUNDEW's Ultimate), TOXIC THREAD and TAPROOT (the Technicians' one-enemy Secondaries). **Never rolled:** every spread Secondary (all the others but GROUND's and SEEDFALL's), CHAIN LIGHTNING (THUNDERHEAD's basic, a chain; *a chain rolls at each link since 2026-12-19, below*), lines, fans, cones, blasts, rings, fields, ABSOLUTE ZERO (it swallows up to its number), self and ally moves, MOVE, BLOCK.

**Chains roll at each link** (the owner, 2026-12-19: "Roll each link"; implemented, not stamped): a chain attack (its card shape's kind is a chain: THUNDERHEAD's CHAIN LIGHTNING, SONIC ROLL, SHOCK ZAP, CAPACITOR DISCHARGE, ARC VOLLEY, PINBALL, any Ultimate laid as a chain) rolls its attacker's ACCURACY for **each enemy it reaches, its first target too**, once each, as the chain reaches it. A miss skips that enemy alone (MISS over it; `→ … · MISSES (90%) · THE CHAIN GOES ON` in the log; no damage, status or push on it) and the chain goes on to the next as it would have (the jumps' damage steps down as before). INTELLIGENCE is not rolled per link (a chain is not single-target); a first target that moved keeps its own INTELLIGENCE roll as any attack aimed at one enemy. FOCUS: no roll; a 100% form takes no die. BY SPEED only, as ACCURACY. Yours and a robot's forms by the same code (`js/cardbattle.js` `cardBattleChain`, `_cbChainArm`, `_cbChainMiss`). **The agent's, provisional:** which attacks count as chains (the shape's kind), the first target rolled too, the log's words.

**Cards that touch missing:** FOCUS ("cannot miss") skips both rolls; SURE THING's ×3 is a FOCUS, so it skips them too (banned, your side only); BLINDED keeps its own 50% roll on each blow, after ACCURACY; ELEMENTAL SURGE's "for sure" is its status, not the hit: a missed attack lands no status; PIERCE and GUARD BREAK are about a block, not a miss: unchanged; TAG TEAM tags only an enemy hit. **The old ice lance's own hit chance** (`stats.accuracy`, `js/elements.js`) is not rolled in a card battle any more: the form's ACCURACY is ("A tier per form"); in real time it is as it was.

**Shown:** the INFO card's VITALS, `ACCURACY 96% · its chance to land any attack`, just before INTELLIGENCE; the roster's card in view (a bar, drawn since 2026-12-20: the card's fixed bars had left it out till then, `UI-STYLE.md` "The card's stats"). The old per-follower stat is **AIM (REAL-TIME)** on the INFO card's BASE STATS and the catalog (off the roster's card since 2026-12-20, the owner: "Remove it too") (`SP.ATK / AIM` on the info dex), so the two are not confused. The catalog and the balance page (a column, its tier's name in the cell's title), and the Bible (the round's rules, the forms' table), are made from the code.

**The egg's and a legacy form's (no tier named): Steady, 96%, the agent's, provisional** (`OPEN-QUESTIONS.md` §2-acc).

| Form | Element, class | Tier | ACCURACY |
|---|---|---|---|
| QUILLSTONE (`quillstone`) | fire Brawler | Wild | 90% |
| EMBER HOOD (`embercowl`) | fire Mage | Loose | 93% |
| THERMITE BURROWER (`thermite`) | fire Technician | Wild | 90% |
| ELECTRO SKINK (`electroskink`) | electric Brawler | Wild | 90% |
| STATIC ORB (`staticorb`) | electric Brawler (set aside) | Steady | 96% |
| THUNDERHEAD (`thunderhead`) | electric Mage | Wild | 90% |
| MANTA RAY (`hovershell`) | electric Technician | Steady | 96% |
| FROST MAW (`maw`) | ice Brawler | Loose | 93% |
| RIMESTAR (`rimestar`) | ice Mage | Never misses | 100% |
| IGLOO SKATER (`igloo`) | ice Technician | Loose | 93% |
| RIFT MIMIC (`mimic`) | flux Brawler | Loose | 93% |
| VOIDSTAR (`voidstar`) | flux Mage | Steady | 96% |
| GOO PROXY (`gooproxy`) | flux Technician | Steady | 96% |
| JELLY RAM (`jellyram`) | core Brawler | Steady | 96% |
| HORNSHELL (`hornshell`) | core Mage | Never misses | 100% |
| HAMMER SLUG (`hammerslug`) | core Technician | Steady | 96% |
| SEEPER (`seeper`) | toxic Brawler | Steady | 96% |
| ROTSHARD (`rotshard`) | toxic Mage | Loose | 93% |
| BLIGHT SPIDER (`blightspider`) | toxic Technician | Never misses | 100% |
| SUNDEW (`sundew`) | blossom Brawler | Steady | 96% |
| THORNWHIP (`shrub`) | blossom Mage | Steady | 96% |
| STONEPETAL (`coralcrab`) | blossom Technician | Steady | 96% |
| HYDRA STONE (`hydrastone`) | water Brawler | Never misses | 100% |
| TIDESTRIDER (`tidestrider`) | water Mage | Steady | 96% |
| DIVEPOD (`divepod`) | water Technician | Steady | 96% |
| DUSTJAW (`dustjaw`) | ground Brawler | Loose | 93% |
| ADOBE (`adobe`) | ground Mage | Loose | 93% |
| DUST FEELER (`dustfeeler`) | ground Technician | Never misses | 100% |

**Tests:** `tests/cardbattle.js` (the table complete and in range, the owner's picks; which attacks roll; a still target at one seeded roll, 90% missing where 96% hits, 100% never missing and taking no die; a moved target needing both, the log naming which; FOCUS skipping both; a miss sparing everyone of the other side, a missed TAPROOT rooting no one; the robots' forms rolling their own), `tests/unitinfo.js`, `tests/carousel.js` (the rows; AIM (REAL-TIME)), `tests/catalog.js`, `tests/balance.js`, `tests/followercombat.js` (the form's fields), the Bible.
