# The Equip Cards Reworked for the Card Battles

- **Status:** **Proposed**, the shape **approved** (the agent's draft, 2026-12-05; the owner's answers of the same day, §5, `DEALT-CARDS.md` §6.4.89: the electric two kept, a full drone ladder, two water cards, battle only, the Technician's and the Mage's class cards). Each card's numbers stay the agent's, provisional. **Nothing here is built.** The 33-card cut it builds on is **Designed** (the owner, 2026-12-04: `INSTINCT-BATTLES.md` §2.8 item 25) and not built either.
- **Owner:** this document is the one place for the rework; when it is built, each family's rules move into the card's canonical document (`SERIES-2.md`, `UNIVERSAL-AND-PLAYER-CARDS.md`, `DEALT-CARDS.md` §4.4 to §4.6 for the tactic cards) and this one keeps the decisions and the table as history.
- **Branch:** `claude/zen-cerf-3m8mq5`, written with build `2026-11-17gj` (the level cap of 10).

## 1. Intent

The owner, 2026-12-05: *"we need to go through all of the equip cards and get rid of, or not get rid of them, but change them to where these effects more represent the card battle dynamic with all its intricacies."* Asked how far the pass should go, of three options (cut the 33 and rewrite only the seventeen chance-and-seconds effects; also replace the 34 plain stat cards; only build the cut now): **"Also replace the 34 stat cards"**, the largest pass, with the agent drafting the table first.

The card battles are the game's fights (`CARD-BATTLES.md`; the owner, 2026-11-23). Their dynamic is **turns** (2 seconds of the old clock to a turn), **hexes** (reach, MOVE, pushes and pulls), **blocks** (BLOCK halves a hit; an enemy blocks too), **the hand and the deck** (3 cards dealt, chance cards, the Ultimate by its meter), **energy** (cards of an element attached to a follower, each matching one +10%, the Ultimate at 7: `INSTINCT-BATTLES.md` §2.2, §2.3), **statuses in turns** (BURN, POISONED, SOAKED, SHREDDED, SLOWED, STUNNED; a slow or a stun costs the enemy its turn) and **Instinct** (ticks for pressing forward). An equip card that says "+5% attack" or "15% per hit to burn 3 a second for 3 seconds" is true in a battle but speaks another game's language: a sure effect in turns and hexes is what the owner asks for.

## 2. What stands already (decided, not built)

1. **The cut of 33** (the owner, 2026-12-04; `INSTINCT-BATTLES.md` §2.8 item 25): the attack-speed cards (CHARGED WIRING, ARC CAPACITOR, SPEED TRIAL, PROTOTYPE X, SERVO OIL, GYRO STABILIZER, OVERCLOCK CHIP), the Technician's cooldown cards (SPARE PARTS KIT, CAPACITOR BANK, FIELD MULTITOOL, DOUBLE CELL), the 18 Mage auras (the BANDs, SIGILs and CROWNs) and the Crystalline four (IMPACT TEST, STRESS TESTED, POWER SURGE, CORE REINFORCEMENT); HUNTER OPTICS stays with its attack-speed half dropped. **This rework changes two of those: see §3.3** (CHARGED WIRING and ARC CAPACITOR are electric's Unrefined and Refined cards: cut, Pack 1's electric ladder would be one card. They are proposed re-made in place, their ids kept, as energy cards; the owner decides).
2. **New symbol-style artwork for every equip card** (item 26; the draft `design/battle/equip-symbols-draft1.png`). The sheet drew the Crystalline four, which are cut: to be redrawn once the table is settled.
3. **The third round of equip effects the owner liked** (`DEALT-CARDS.md` §3.2, 2026-11-29: "I like all of your options"): LUCKY DRAW, STACKED DECK, SLEIGHT, SHOWSTOPPER, ENCORE, GLASS CANNON, BERSERK, GAMBLER and SAPPER are built as tactic cards; MULLIGAN, SPOTLIGHT, BODYGUARD, RELAY, CHORUS and PATIENT HUNTER are not. They are tactic cards, not this table's.
4. **The worn STYLE drafts the owner liked** (`INSTINCT-BATTLES.md` §5, 2026-12-04: "Your suggestions are good"): DYNAMO, LONG STRIDE, BATTERY, SCAVENGER, RESONANCE, REACH, SURE FOOTING, RIPOSTE. **This table gives several of them a home** as element and species cards (§3.1 electric and flux, §3.2 the Elemental and the Core), so they are not made twice.
5. **The Player cards (21) are kept for now** (the owner, §6.4.50), to be tied into the new system later. Not in this table.
6. **Opportunity cards (3), the card attacks (4) and the tactic cards (21)** already speak the battle's language (openings, a form's own attack, the hand and the blocks). Not changed; the card attacks' words would read their wait in turns inside a battle (§4.3).

## 3. The table

Each row: the card as it is, and the proposed battle effect. **Every number is the agent's and provisional.** The ids and names stay (a worn card in a save goes on meaning something). "Real time" is what the card does in the 2D game's fights (`?engine=2d`), which stay as they are: where a reading is natural it is given, else the card does nothing there (§4.1).

The effects use these words:
- **its hit**: the follower's basic attack landing on an enemy in a card battle (and, for a Mage, its shot).
- **N turns**: a status in the battle's turn count (`CARD-BATTLES.md` §2.52); in real time, 2 seconds a turn.
- **beside**: on a hex next to.
- **its energy**: energy cards of its own element attached to it (`INSTINCT-BATTLES.md` §2.3).

### 3.1 Pack 1: the seven element ladders (21 cards)

| Element | Tier | Card | Today | Proposed battle effect | Real time |
|---|---|---|---|---|---|
| Fire | Unrefined | EMBER PLATING | +5% attack | Its hit BURNS the enemy for 1 turn. | A 2 s burn on every hit. |
| Fire | Refined | FURNACE HEART | +10% attack | +25% to an enemy that is BURNING. | The same, on a burning enemy. |
| Fire | Precision | CINDERBRAND | 15% a hit to burn, 3 a second, 3 s | Its hit on a BURNING enemy spreads the burn to the enemies beside it, and its burns last 1 turn longer. | The spread within 1 tile. |
| Toxic | Unrefined | VENOM GLAND | +5% special attack | Its hit POISONS the enemy for 1 turn (it hits 40% weaker). | A 2 s poison on every hit. |
| Toxic | Refined | CORROSIVE RESERVOIR | +10% special attack | +20% to an enemy with any harmful status on it. | The same. |
| Toxic | Precision | MIREBLIGHT | 15% a hit to poison, 40% weaker, 4 s | Its hit SHREDS the enemy for 2 turns (every hit on it +25%). | A 4 s shred. |
| Electric | Unrefined | CHARGED WIRING | +5% attack speed (**cut**, §2) | **BATTERY:** it starts every battle with 1 energy of its element attached. | Nothing. |
| Electric | Refined | ARC CAPACITOR | +10% attack speed (**cut**, §2) | **SCAVENGER:** an enemy it defeats attaches 1 energy of its element to it. | Nothing. |
| Electric | Precision | STATIC LOCK | 10% a hit to glitch 0.5 s | Its hit on an enemy under half its health STUNS it for 1 turn (it loses its next turn), once an enemy a battle. | A 1 s stun, once a creature. |
| Ice | Unrefined | FROST LINING | +5% defense | Its BLOCK cuts 60% of a hit, not 50%. | A TANK's block, the same. |
| Ice | Refined | PERMAFROST SHELL | +10% defense | After it blocks a hit, its next hit SLOWS the enemy for 1 turn (it loses its next turn). | A 2 s slow after a block. |
| Ice | Precision | RIME SNARE | 20% a hit to slow 25%, 2 s | Its hit on an enemy that has an ally of yours beside it SLOWS the enemy for 1 turn. | A 2 s slow on a flanked creature. |
| Flux | Unrefined | FLUX CELL | +5% maximum HP | ~~**LONG STRIDE:** its MOVE goes 1 hex farther.~~ Superseded 2026-12-29: LONG STRIDE is a piece of its own (`CARD-REDESIGN.md` §5.3a). | Nothing. |
| Flux | Refined | VORTEX CORE | +10% maximum HP | ~~Its hit pulls the enemy 1 hex toward it.~~ Superseded 2026-12-29: SPECIAL PICKUP does (`CARD-REDESIGN.md` §5.3a). | A pull on every hit (as RIFT RUNNER's). |
| Flux | Precision | SIPHON FIELD | 15% a hit to heal 10% of the damage | It heals 20% of the damage its hits deal. | The same, every hit. |
| Core | Unrefined | IMPACT STUDS | +5% damage dealt | Its hit pushes the enemy 1 hex away. | A knockback on every hit. |
| Core | Refined | BEDROCK MATRIX | +10% damage dealt | ~~**SURE FOOTING:** it cannot be pushed or pulled, and the first hit on it each round does 15% less.~~ Superseded 2026-12-29: SURE FOOTING is a piece of its own (`CARD-REDESIGN.md` §5.3a). | Not knocked back. |
| Core | Precision | REPULSOR PULSE | 15% a hit to knock back | Its hit pushes the enemy 1 hex; a push stopped by a wall, an object or another enemy makes the hit +25%. | A knockback on every hit. |
| Blossom | Unrefined | SAP VEIN | +25% to what its MEND heals | Its hit MENDS the most hurt ally within 2 hexes for 15% of the damage. | The same within 2 tiles. |
| Blossom | Refined | NECTAR HEART | +50% to what its MEND heals | At the start of each of its turns, the allies beside it heal 5% of their health. | Every 2 s, within 1 tile. |
| Blossom | Precision | DEWBURST | 15% a hit: its MEND heals ×3 | Its MEND also washes one harmful status off the ally healed, and heals twice as much on an ally under half. | The same. |

### 3.2 Series 2: the five species ladders (17 cards; the drones' three are cut)

*The drone ladder, 2026-12-05: the owner asked for the three cut drone cards to be made again. The agent's first two (its MOVE 1 hex farther; it cannot be pushed or pulled) repeated flux's FLUX CELL and core's BEDROCK MATRIX; of four new ones the owner picked HOVER and TARGET LOCK. The ladder keeps its ids, so a save that holds one keeps it.*

| Species | Tier | Card | Today | Proposed battle effect | Real time |
|---|---|---|---|---|---|
| Spine-legged | Unrefined | CHITIN SCALE | +8% defense | Its BLOCK cuts 60%, not 50%. | A TANK's block, the same. |
| Spine-legged | Refined | BARNACLE BRACER | +14% maximum HP | The first hit on it each round does 20% less. | The first hit every 2 s. |
| Spine-legged | Precision | PINCER CLAMP | 15% a hit to slow 30%, 2 s | Its hit HOLDS the enemy for 1 turn: it cannot MOVE on its next turn (it still strikes what it can reach). | A 2 s root. |
| Spine-legged | Prototype | TIDE SHELL | SHELL BLOCK, ready 8 s after a block | The first hit it takes each battle is blocked whole; ready again 3 turns after a block. | As today, 6 s. |
| Mollusk | Unrefined | MANTLE GEL | +8% maximum HP | When it blocks, it heals 25% of what the block kept off. | A TANK's block, the same. |
| Mollusk | Refined | NACRE PEARL | +14% defense | A hit it blocks puts no status on it. | The same. |
| Mollusk | Precision | SIPHON SLIME | 15% a hit to heal 12% | It heals 15% of the damage its hits deal. | The same, every hit. |
| Mollusk | Prototype | REGROWTH SAC | 0.5% of its HP a second | At the start of each of its turns it regains 5% of its maximum health. | 2.5% every 2 s. |
| Elemental | Unrefined | RAW SHARD | +8% special attack | **RESONANCE:** each matching energy on it adds 15%, not 10%. | Nothing. |
| Elemental | Refined | FOCUSING PRISM | +14% special attack | Its element's cards cost it 1 energy less (never under 1). | Nothing. |
| Elemental | Precision | ATTUNED CORE | 12% a hit: its element's status | Its hit puts its own element's status on the enemy for 1 turn (fire BURN, toxic POISONED, ice SLOWED, water SOAKED, electric STUNNED once an enemy a battle; flux heals it 10% of the hit, core pushes 1 hex, blossom MENDS). | The 2 s reading of each. |
| Elemental | Prototype | STORM HEART | NOVA every 6th hit, 1.5 tiles, 60% | Every 3rd hit also strikes every enemy beside the target for 50%. | Within 1 tile. |
| Drone | Unrefined | SERVO OIL | +8% attack speed | **HOVER:** its MOVE can pass over other creatures (the owner's pick, 2026-12-05). | — |
| Drone | Refined | GYRO STABILIZER | +14% attack speed | **TARGET LOCK:** +15% to an enemy it hit last round (the owner's pick, 2026-12-05). | — |
| Drone | Precision | HUNTER OPTICS | +10% damage, +10% attack speed | +20% to an enemy with no other enemy beside it (the owner's "+10% damage only" of 2026-12-04 was the stat reading; this is its battle reading). | The same. |
| Drone | Prototype | OVERCLOCK CHIP | +50% attack speed 3 s in 12 | Once a battle, after its basic attack, it attacks again at once (the owner: "Three new drone cards"). | — |
| Jelly | Unrefined | GEL MEMBRANE | +8% maximum HP | A harmful status on it lasts 1 turn less (never under 1). | 2 s less. |
| Jelly | Refined | STINGER TENDRIL | +14% attack | An enemy that hits it is POISONED for 1 turn. | A 2 s poison. |
| Jelly | Precision | NEMATOCYST | 18% a hit to poison 30%, 3 s | Its hit POISONS the enemy for 2 turns. | A 4 s poison. |
| Jelly | Prototype | AMORPHOUS BODY | ABSORB after 5 s unhit, 40% less | A hit on it in a round after a round in which nothing hit it does 40% less. | After 4 s unhit. |

### 3.3 Two of the cut re-made in place (**kept**, the owner, 2026-12-05: "Keep as BATTERY + SCAVENGER")

CHARGED WIRING and ARC CAPACITOR were cut as attack-speed cards. Fire, toxic, ice, flux, core and blossom each keep a ladder of three; electric would keep one. The table above re-makes the two in place as **BATTERY** and **SCAVENGER**, the energy effects the owner liked, under their old names and ids (a save that holds one goes on holding it). If the owner keeps the cut, electric has STATIC LOCK alone and the two liked effects wait for another home.

### 3.4 Water (two cards, the owner's picks, 2026-12-05)

The agent's first three (TIDE POOL, its hit SOAKS; RIP CURRENT, +25% to a SOAKED enemy; UNDERTOW CORE, a pull and the soak spread) were turned down: "Those kind of suck". Of four more (CRASHING WAVE, HIGH WATER, CURRENT RIDER, RISING TIDE) the owner took two, one in their own words:

| Tier | Card | Battle effect |
|---|---|---|
| Unrefined | **CURRENT RIDER** | **Once each battle**, when it has used its MOVE, it gets another: its tile lights up again (the owner: "a free movement action [...] once you use that once it activates it automatically grants the follower another movement so their tile lights up again"; asked how often: "Once each battle"). |
| Refined | **CRASHING WAVE** | An enemy it pushes into another creature or a wall takes Crushing damage, and so does what it hit (the agent's reading: half its basic hit to each). |

New ids; dealt once the water element is found, as BLOOM's are after the module. Water has two cards, not three: the owner picked two. The tiers are the agent's.

### 3.5 The cut: 30 now (33 as decided 2026-12-04; the owner kept the three drone cards and the two electric ones, 2026-12-05, and HUNTER OPTICS was never cut)

Removed from the lists and added to `EQUIP_CUT` (a copy unlocked for good is refunded ◆1,000 by `equipRefundTick`; a worn one comes off on the next card tick): IMPACT TEST, STRESS TESTED, POWER SURGE, SPEED TRIAL, PROTOTYPE X, CORE REINFORCEMENT; ~~SERVO OIL, GYRO STABILIZER, OVERCLOCK CHIP~~ (kept, §3.2); SPARE PARTS KIT, CAPACITOR BANK, FIELD MULTITOOL, DOUBLE CELL; KINDLING BAND, HEARTH SIGIL, INFERNO CROWN, SPORE BAND, MIASMA SIGIL, PESTILENCE CROWN, IONIC BAND, VOLTAIC SIGIL, TEMPEST CROWN, CHILL BAND, GLACIAL SIGIL, WINTER CROWN, PHASE BAND, WARP SIGIL, ECLIPSE CROWN, LODESTONE BAND, KEYSTONE SIGIL, MONOLITH CROWN, THORN BAND, PETAL SIGIL, EVERBLOOM CROWN; ~~and CHARGED WIRING and ARC CAPACITOR~~ (kept as BATTERY and SCAVENGER, §3.3). The attack-speed and cooldown stats (`EQUIP_STATS`) and the aura plumbing stay in the code, unused, so a card can name them again.

### 3.6 The class cards: the Technician and the Mage (the owner's picks, 2026-12-05)

With the cooldown four and the auras cut, the Technician and the Mage had no class card. **The card battles have no wind-ups, cooldowns or charges** (the owner: "there's no such thing as wind ups or cool downs anymore", "[Mages] also do not charge"; `INSTINCT-BATTLES.md` §3: no attack ever waits a turn): the agent's first drafts, built on those, were dropped and drafted again.

| Class | Tier | Card | Battle effect |
|---|---|---|---|
| Technician | Precision | **RIPOSTE** | When it blocks a hit, it strikes back with its basic hit, once a turn (the STYLE draft the owner liked on 2026-12-04, `INSTINCT-BATTLES.md` §5; THORNS's bigger brother). |
| Mage | Unrefined | **DYNAMO** | At the start of each of its turns it gains 1 energy of its own element (the STYLE draft liked on 2026-12-04). |
| Mage | Refined | **SPLIT BOLT** | Its free hit also strikes one more enemy within 1 hex of the target, for half. |
| Mage | Precision | **LEY LINE** | Its Ultimate needs 6 energy, not 7. |

Turned down: INTERCEPT, FIELD REPAIR and EXPOSE for the Technician; REACH for the Mage. New ids; the tiers are the agent's. The Brawler keeps its three opportunity cards.

## 4. Rules of the rework

### 4.1 Real time
The 2D game's fights stay (`AGENTS.md`). Each effect has the reading in its row where one is natural: a status in turns is 2 seconds a turn; a BLOCK is a TANK's block (`js/npc.js`); a push or pull on a hit is the game's knockback or the RIFT RUNNER's pull; "the first hit each round" is the first in 2 seconds. An effect of the hand, the energy or the MOVE does nothing in real time, and its card says BATTLE: before its words. **Answered 2026-12-05: battle only** (the owner: "Card battles only"). The equip cards do nothing in the real-time fights; the "Real time" column of §3.1 and §3.2 is kept as history, not built.

### 4.2 One effect, one table
As today (`js/cards.js`: "EVERY NUMBER OF AN EFFECT IS IN THIS TABLE"), each card's numbers live in its row and its words are made from them (`equipEffectText`). The new effects are a new field, `battle: { kind, ... }`, beside `bonus`, `proc`, `ability` and `tactic`, with one hook per kind where the battle already calls the cards: the blow (`equipTacticOut`), the hit landed (`equipOnHit`, `equipTacticNote`), the hit taken (`equipOnHurt`, `equipTacticIn`), the block (`equipTacticBlocked`), the deal and the round's start (`_cbDeal`, the round hook), the energy (`js/energy.js`), the MOVE (`_cbMoveHexes`), the pushes (`_cb.pushQ`).

### 4.3 The card attacks' words
CRYSTAL SPIKE TRIO, SEARED CHARGE, VOLTAGE FIELD and WRAITHFIRE keep their effects (they fire as a follower's turn already: RECHARGE in turns). Their words say "READY AGAIN EVERY 8 SECONDS": in a battle's screens they would read the turn count (`_cbTurns`: 4 turns), in real time the seconds.

### 4.4 Saves and packs
Ids kept: a save that holds a card goes on holding it, and its effect is the new one. A cut card in a save comes off and is refunded as `EQUIP_CUT` does today. Pack 1 deals its 21 (or 19 with the electric two cut); Series 2 deals the species 17, the opportunity 3, the card attacks 4, the tactic 21 and the Player 21 (the cooldown four and the auras gone).

### 4.5 The robots
The Circuit's robots play by the player's rules (`AGENTS.md`; `FACILITY-CIRCUIT.md` §4, stage RI). Their forms wear no equip cards today; when the rework is built, whether a robot's form wears one of its style's cards is written there (proposed: the final's and the strong challengers' do, one each).

## 5. Open questions (answered 2026-12-05, `DEALT-CARDS.md` §6.4.89)
1. ~~§3.3: BATTERY and SCAVENGER, or the cut?~~ **Kept.**
2. ~~§3.2: the drone ladder?~~ **A full ladder:** HOVER, TARGET LOCK, HUNTER OPTICS, OVERCLOCK CHIP.
3. ~~§3.4: a water ladder?~~ **Two cards:** CURRENT RIDER and CRASHING WAVE.
4. ~~§4.1: real time?~~ **Battle only.**
5. ~~The Technician's and the Mage's class cards?~~ **§3.6:** RIPOSTE; DYNAMO, SPLIT BOLT, LEY LINE.
6. **Still open:** any row to change (a number, a status, a name). Not asked yet; the rows stand as drafted until the owner says otherwise.

## 6. What happens next
Once the owner answers, the build: `js/cards.js` (the rows, the words, the hooks), `js/cardbattle.js` (the round and MOVE hooks), `js/energy.js` (BATTERY, SCAVENGER, FOCUSING PRISM), the tests (`tests/packs.js`, `tests/series2.js`, `tests/series2abilities.js`, `tests/classcards.js`, `tests/crystalline.js`, `tests/market.js`, `tests/cardart.js`, `tests/bloomcards.js`, `tests/cardbattle.js`), a measured pass of every new effect in the tactic trial's scripted battle, the canonical docs (`SERIES-2.md`, `UNIVERSAL-AND-PLAYER-CARDS.md`, `DEALT-CARDS.md`, `INSTINCT-BATTLES.md` §2.8), the Bible, the symbol sheet redrawn (§2 item 2), `CHANGELOG.md` and `DECISION-LOG.md`.

## The card audit of 2026-12-21 and the owner's answers (**Implemented** 2026-12-25)

The owner: "We need to do a severe audit of the cards, and especially the equip cards. Make sure they match the card battle dynamics. I'm noticing like attack speed doesn't make sense." The audit (every card, what it says, what it does in a card battle, a verdict) is `CARD-AUDIT-2026-12-21.md`. Asked by question boxes:

- **Attack-speed cards** (SPEED TRIAL, PROTOTYPE X, CHARGED WIRING, ARC CAPACITOR, SERVO OIL, GYRO STABILIZER, OVERCLOCK CHIP, HUNTER OPTICS's speed half, the VOLTAGE FIELD card attack's "faster"): "Act earlier in the round": each raises the wearer's speed in a battle's order: the small ones win ties, the big ones (SPEED TRIAL, PROTOTYPE X) move it up a tier (SLOW → NORMAL → FAST); the agent sets which is which, provisional.
- **This plan's approved rows and the cut of 2026-12-04:** "Build what I approved": build the cut and the approved re-makes as written above; anything still open is asked card by card.
- **The 18 Player cards:** "Remove for now": out of packs and the shop; owned ones kept but marked inactive until the cube's cards are redesigned.
- **Real-clock cards** (REGROWTH SAC, TIDE SHELL, AMORPHOUS BODY, the status cards worded in seconds, STATIC LOCK): "Convert to turns": each ticks by turns or rounds, every card's words in turns; the numbers the agent's, provisional, listed.
- **Cooldown cards** (SPARE PARTS KIT, CAPACITOR BANK, DOUBLE CELL, FIELD MULTITOOL's cooldown half): "Secondary costs 1 less" (the big ones also the Ultimate 1 less).
- **ENCORE and SHOWSTOPPER:** "Ultimate costs less": ENCORE 1 less, SHOWSTOPPER 2 less.
- **The four card attacks:** "A third attack option": the card adds an attack the follower can choose as its turn's action, with an energy cost; its basic hit and reach stay its own.
- **Clashing names** (two CAPACITORs, OVERCLOCK and OVERCLOCK CHIP, two SHATTERs, GROUND the cube option and the element): "Rename the older ones": the deck cards keep their names; the equip cards and cube options get new names (the agent proposes, the owner approves).

**2026-12-25, brought in** (the owner: "get rid of the equip cards and just keep the equip cards that actually work, we can use them later"; "if you had designed cards as well, go ahead with those into the repo"): the build above, laid over main's `2026-11-17tp`. Packs still deal no equip card (the owner, 2026-12-23). The Golem species (2026-12-24) has no species cards; its forms no longer wear the Elemental ones.

## FULL TANK (the owner, 2026-12-25; **Implemented**, `js/cards.js` `EQUIP_TACTICS`, `js/cardbattle.js` `cardBattleTank`)
- "We can have cards where you start with energy." A tactic card, worn by any follower: it starts every battle with 2 energy of its element on it.
- The catch, three tries: its first MOVE a hex shorter ("not that much of a penalty"); 25% more damage until its Ultimate ("I like that idea", then "Not until it uses its [Ultimate]. We gotta think of something else"); **every hit on it does 10% more for each energy on it** ("While it holds energy").
- **Its starting energy is locked** (the owner, 2026-12-28: "Lock its energy"; build `2026-11-17zp`, `cardBattleTankLocked`): it cannot go to your bank, which had dodged the catch for free. `CARD-REDESIGN.md` §6.13.
- The agent's, PROVISIONAL: the 10%, with no most; Precision; Series 2; the symbol borrowed from CHARGED WIRING.
