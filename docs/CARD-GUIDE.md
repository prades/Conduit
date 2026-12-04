# Card battles and the cards: a guide for a newcomer

- **Status:** a summary, written 2026-11-30 at build `2026-11-17fh` on branch `claude/start-game-project-HSh7Z`. It describes what the inspected code does and what the design documents say. **It is not a specification.** Where it and a canonical document disagree, the canonical document and the code win.
- **Who it is for:** a person or an AI who has the repository but has not followed the project, and who is asked to reason about how a deck plays or to propose new cards.
- **Canonical documents:** `CARD-BATTLES.md` (the battle's rules as approved and built), `DEALT-CARDS.md` (the hand, the deck, chance cards, tactic cards, Conduit cards), `ENERGY-CARDS.md`, `UNIVERSAL-AND-PLAYER-CARDS.md` and `SERIES-2.md` (the cards you own and equip), `COMBAT.md` §7 (damage types).
- **Honesty about the state of things:** nobody has playtested any of this. The owner decides the design; almost every number below was chosen by an agent and is marked provisional in the canonical documents. Nothing has been seen on an iPad, which is the target device.

## 1. The game in one paragraph

Conduit is a game about a small cube (the player, "the conduit") leading a squad of up to three creatures called followers through a facility. You explore in real time in a 3D view. When a fight starts, the game switches to a **card battle**: turn-based, on a floor of hexes, where what each follower does is chosen by playing a card.

## 2. Who is in a battle

**Followers.** Each has:
- a **class** (the code calls it a role): **Brawler** (`brawler`, fights up close), **Mage** (`sniper`, fights from range), **Technician** (`camper`, support and control);
- an **element**, one of six: fire, flux, toxic, electric, core, ice;
- a **form**: unevolved, or evolved (at level 8 with an energy card it becomes its element's form for its class). An evolved form has a named basic attack, one or two **second attacks**, and an **Ultimate**.

**The elements beat each other in two triangles** (`js/elements.js`):
- fire beats flux, flux beats toxic, toxic beats fire;
- electric beats core, core beats ice, ice beats electric.

**A hit is part physical, part elemental** (`COMBAT.md` §7). The physical part has a damage type (slashing, piercing, crushing, projectile, earthquake); creatures are weak to some and resist others. The elemental part follows the triangles.

**The player's cube** has one of three classes: **Gunslinger**, **Technomancer**, **Mutator**. A Mutator can also bring a lab clone, which fights like a follower but has no chance cards and wears no tactic cards.

**Enemies** are creatures (ants of several kinds, others by area, bosses).

## 3. How a battle runs

1. **It starts** when you choose an enemy or an enemy attacks you or your squad. The camera moves in, everyone lines up on hexes, and creatures not in the battle walk past.
2. **Your round.** The cube plays first (one card), then each follower still standing plays one card, in the squad's order. One follower at a time is shown with its hand along the bottom of the screen.
3. **You play a card by dragging it** onto an enemy, a hex, a follower, or anywhere over the fight, depending on the card. While you drag, a word over the card says what letting go will do (HITS NOW, MOVES IN FIRST, CHARGES, OUT OF ITS REACH).
4. **The enemies' round.** Each enemy acts, fastest first. What an enemy will do is **not shown ahead** (an owner decision: "one by one, a surprise"). An enemy bites the follower in front of it, walks towards one, uses its special, or blocks.
5. **Repeat** until every enemy is down, your squad is down, or you press **RUN** (each enemy gets one last hit as you leave).

**Reach and walking.** If a follower cannot hit its target from its hex, playing an attack card makes it walk towards the target instead, and that walk is its whole turn. The card is not lost.

**Timing by class** (the owner's rule, 2026-11-18):
- a **Brawler's** attacks land at once; its second attack then **recharges** for some turns;
- a **Mage's** basic and second attacks **charge**: played now, they fire on its next turn or later;
- a **Technician's** second attack charges, fires, then recharges; its basic attack lands at once;
- an **Ultimate** fires at once.

One turn stands for 2 seconds of a move's real-time wait, which is where each card's turn count comes from.

**Statuses** (burn, poison, stun, slow, sleep, glitch and others) last a number of turns. A status applied again **refreshes; it does not stack.**

**Block.** A follower that plays BLOCK takes half damage until its next turn and cannot be pushed. Enemies block too (an ant tank 35% of its turns, a striker 15%, a scout or worker 10%, others 12%, bosses never).

## 4. The deck and the hand

Each follower has **its own deck**, built when the battle starts (`js/cardbattle.js`: `_cbDeckOf`, `CARD_BATTLE.deal`).

**What is in a deck:**

| Card | Copies |
|---|---|
| Its basic attack | 3 |
| Its second attack | 2 if it has one; 1 of each if it has two |
| BLOCK | 2 |
| Chance cards of its class | 2, picked at random from its class's four |

So a typical evolved follower's deck is **9 cards**. An unevolved follower has no second attack, so about 7. LUCKY DRAW (a tactic card, §5.5) makes it one more.

**The deal, each turn** (`_cbDeal`):
- the last hand is discarded and **3 cards are dealt** from the deck;
- when the deck runs out, the discards are shuffled back in;
- a second attack that is still recharging is not dealt; another card takes its place;
- no two of the same special card in one hand;
- **MOVE is always there** beside the hand; it is not in the deck;
- the follower plays **one** card; the other two are discarded.

**The Ultimate is not in the deck.** Each deal, it takes one of the three places with a chance equal to **the meter squared**: 0% at an empty meter, 25% at half, 100% at full. Dealt, it can be played whatever the meter, and playing it empties the meter. The meter fills from hits landed and taken.

**Rough odds, as a way to think about it.** With 9 cards and a hand of 3, each card has a 1 in 3 chance of being in a given hand. A follower sees a particular chance card about once every three turns, and its whole deck about every three turns. A hand with no attack in it is possible; MOVE and BLOCK are then what it has.

## 5. The kinds of card

There are two families that are easy to confuse:
- **cards you play in a battle** (§5.1 to §5.4): they appear in a hand;
- **cards you own and equip before a battle** (§5.5 to §5.7): they change a follower or the player, and some change the deck.

### 5.1 The standing cards
- **BASIC ATTACK:** the follower's everyday hit. Always usable.
- **SECOND ATTACK:** a named move of its form, stronger, with a charge or a recharge by class. Many have a **shape** on the hexes: a line, a cone, a ring, a blast on a hex (`js/cardshapes.js`).
- **ULTIMATE:** the form's big move, dealt by its meter (§4). Many leave something on the floor for several turns (`js/cardults.js`).
- **BLOCK** and **MOVE** (walk up to 1 to 3 hexes, by the creature's speed).

### 5.2 Chance cards: twelve built, four to a class
Rare cards in a deck (2 of its class's 4, at random each battle). An attack one is the follower's basic attack with a twist and never charges. A "self" one is let go anywhere. Table: `CARD_CHANCE` in `js/cardbattle.js`.

| Class | Card | What it does |
|---|---|---|
| Brawler | HEAVY BLOW | Basic hit ×1.5, all physical; pushes the enemy one hex. |
| Brawler | GUARD BREAK | Basic hit; ignores and breaks an enemy's block. |
| Brawler | QUICK STEP | Out of reach, it walks in and still hits the same turn. |
| Brawler | TAG TEAM | Basic hit; the next follower to attack this round does 50% more. |
| Mage | ELEMENTAL SURGE | Basic hit ×1.5, all elemental, with no charge. |
| Mage | FOCUS | No attack this turn; its next attack does double. |
| Mage | OVERCHARGE | Basic hit ×2 at once; its next hand is one card short. |
| Mage | REDRAW | Its hand is thrown away and dealt again; it still plays a card. |
| Technician | PERFECT BLOCK | A block whose first hit does nothing. |
| Technician | COUNTER | A block; the first enemy to hit it is hit back. |
| Technician | RALLY | Its two nearest allies are healed 15%. |
| Technician | COVER | Until its next turn, the next hit on a follower beside it lands on it instead. |

### 5.3 Conduit cards: the cube's hand (three built of eight)
The cube plays first each round. Its cards **do nothing to an enemy by themselves: they work through the squad**, so where followers stand relative to each other matters. They are class cards. A card for two followers is dropped on one, then on the other. Table: `CARD_CONDUIT` in `js/cardbattle.js`; `DEALT-CARDS.md` §3.3 and §4.9.

| Class | Card | State | What it does |
|---|---|---|---|
| Gunslinger | LINK | built | Every enemy on the hexes between two followers takes a hit from each, in that follower's element. |
| Gunslinger | OVERLOAD | designed | The chosen follower's next hit is much stronger; the cube has no card next round. |
| Gunslinger | SURGE | designed | The chosen follower is dealt one more card this round. |
| Technomancer | TRANSFER | built | One follower's Ultimate charge moves to another. |
| Technomancer | REROUTE | designed | Move a block, a shield or a helpful effect from one follower to another. |
| Technomancer | CIRCUIT | designed | Followers standing in an unbroken chain each get a small shield, more the longer the chain. |
| Mutator | GROUND | built | Every harmful status on a follower is gone. |
| Mutator | RECALL | designed | Pull a follower to a free hex beside the cube. |
| Mutator | (a third) | not designed | |

All of a class's Conduit cards are shown each round (they are not dealt), with a HOLD card to pass.

### 5.4 The cube's own cards
Always beside its Conduit cards (the owner, 2026-11-30):
- **Gunslinger:** **SHOOT** (a burst of 4 or 5 rounds at one enemy; uses ammunition) and **SMASH** (a close blow for 36; free; it walks up if out of reach).
- **Mutator:** **HEALING SERUM** (heals the whole squad 24%, 24%, then 12% over three turns; uses one serum). With no serum carried, the card is not there.
- **Technomancer:** none of its own.

### 5.5 Tactic cards: twenty-one built
Equip cards that **reward a way of playing**. Any follower wears one in either of its two equip slots. Found in the Series 2 pack. Table: `EQUIP_TACTICS` in `js/cards.js`; `DEALT-CARDS.md` §4.4 to §4.6.

| Rewards | Cards |
|---|---|
| Blocking | THORNS (a blocked hit hurts the attacker), BRACED (next attack +50% after a block), BULWARK (a neighbour takes half while it blocks), SHIELD BASH (its block pushes adjacent enemies) |
| Position | FLANKER (+30% with an ally on the enemy's far side), FRONTLINER (−20% taken when nearest the attacker), HIT AND RUN (steps back a hex after attacking) |
| Combos | FOLLOW-UP (+25% on an enemy an ally hit this round), SHATTER (+40% on a slowed or stunned enemy) |
| Risk | BERSERK (up to +50% at low health), GLASS CANNON (+25% damage, weaker block), GAMBLER (each hit 60% or 160%) |
| Momentum | LAST STAND (under a third of its health, blocked hits do nothing), FINISHER (a kill adds a chance card to its next hand) |
| The hand | LUCKY DRAW (3 chance cards in its deck, not 2), SLEIGHT (a hand of 4), STACKED DECK (first hand holds a chance card), SECOND WIND (a PERFECT BLOCK added the first time it is under a third) |
| The Ultimate | ENCORE (meter starts at 25% after its Ultimate), SHOWSTOPPER (each blocked hit adds 10% meter) |
| Against blockers | SAPPER (its hit ends an enemy's block) |

One follower's two damage bonuses add together; GAMBLER multiplies the result.

### 5.6 Energy cards
Not played in a battle. One in an unevolved follower's slot gives it an element, and at level 8 evolves it (the card is used up). An evolved follower has three energy slots: a card of **its own element** unlocks its next attack (second attack, then Ultimate). A card of **another element** is meant to unlock a **hybrid attack** mixing the two. **No hybrid attack has been designed.** (`ENERGY-CARDS.md`)

### 5.7 The older equip cards
Element cards, subclass cards, class cards (Mage auras, Brawler opportunity, Technician cooldowns) and Player cards (kits for the cube's class). They change stats and add effects in both real-time and card fights. (`UNIVERSAL-AND-PLAYER-CARDS.md`, `SERIES-2.md`)

## 6. How a deck plays: things worth analysing

These are open, and a useful place for a fresh reader to think:
- **Attack density.** In a 9-card deck, 5 are attacks, 2 are BLOCK and 2 are chance cards (some of which are attacks). How often is a hand all defence? Is that fun or frustrating?
- **Charging Mages under a deal.** A Mage's attack fires a turn after it is played. Does a dealt hand make that feel worse than when every card was always available? (`DEALT-CARDS.md` §5.2)
- **Recharge and the deck together.** A recharging second attack is skipped by the deal, so its two copies are dead cards for those turns.
- **The Ultimate's curve.** Meter squared makes Ultimates arrive earlier than "only when full". TRANSFER, ENCORE and SHOWSTOPPER all push the meter. Is there a loop that is too strong?
- **Deck-changing tactic cards.** SLEIGHT (hand of 4) and LUCKY DRAW change the odds in §4. What do two of them on one follower do?
- **The cube first.** LINK needs enemies standing between two followers, but the followers move after the cube. Does acting first make the Conduit cards plan-ahead cards (set up this round, pay off next round), and is that the intent?
- **Three followers, three decks.** There is no shared deck. Synergy comes from order (TAG TEAM, FOLLOW-UP) and position (FLANKER, COVER, BULWARK, LINK).

## 7. What the cards do not touch yet

Useful when looking for new cards that would make the game feel like itself:
- **The floor.** Battles are on hexes, but only second attacks and Ultimates leave anything on them. Water can be frozen and crossed elsewhere in the game; six-sided cargo can be pushed; cover exists.
- **Elements meeting.** Two followers' elements never do anything together. Statuses only refresh.
- **Hybrid attacks.** The hook exists in the energy cards (§5.6) and nothing is designed.
- **The place.** A fight in the Sewers plays like one in the Server Room.
- **The enemy's turn.** Enemy moves are secret by an owner decision; cards that read or answer them would change that rule and need the owner's say.

## 8. Ideas the owner has liked but that are not built

From `DEALT-CARDS.md` §3, §3.1, §3.2 (names and effects are proposals):
- **Chance cards:** HOLD (keep a card for next turn), SCOUT (see the top of the deck or an enemy's next move), SWAP (trade hexes with an ally), ALL IN (play every attack in the hand; no block next turn).
- **Tactic cards:** CONDUCTOR (electric jumps to a poisoned or wet neighbour), PATIENCE (each turn charging adds to the release), MULLIGAN (once a battle, a new hand), SPOTLIGHT (allies beside it hit harder the round its Ultimate is dealt), BODYGUARD (takes the hit that would knock out a neighbour, once), RELAY (after its MOVE, the next ally gets a free hex), CHORUS (every follower on one enemy in a round: the last hit much stronger), PATIENT HUNTER (more to an enemy just after its block ends), OPENING HAND (first hand is 4), DEEP POCKETS (one more copy of its chance cards), OPPORTUNIST (more to an enemy that attacked and did not block), ELEMENT TUNER (more of its basic hit is elemental).
- **Conduit cards:** the five in §5.3 marked "designed".
- **The feel:** a rare card dealt with its own look; a broken block staggers the blocker; decks that grow as a follower levels.

## 9. How to propose a new card

**The rules of this project that a proposal must respect:**
1. **The owner is the creative director.** A proposal is a suggestion until the owner accepts it. Label it as such.
2. **Do not invent numbers and present them as decided.** Give a number as provisional.
3. **Do not change the damage numbers of the classes** (an owner instruction). A card may multiply a hit; it should not rewrite a class's base damage.
4. **Prefer the simplest card that gives the intended feeling.**
5. **Do not bring back what the owner rejected or replaced** (the canonical documents mark these as superseded).
6. **The target is an iPad:** a card must be playable by dragging with a finger, and its words must fit a small card (a tactic card's short text is at most 42 letters).

**A template for one card:**
- **Name** (one or two words, capitals).
- **Kind:** chance card (which class), tactic card (what play it rewards), Conduit card (which player class), or a new kind (say why none of the existing fits).
- **What the player does:** dropped on an enemy, a hex, a follower, two followers, or anywhere.
- **What happens,** in one sentence a player could read on the card.
- **Why it belongs in this game:** which of §7's untouched areas, or which existing card, it plays with.
- **What it costs or risks.**
- **Edge cases:** no valid target; the target dies first; the follower is charging; an enemy is blocking; the clone; a boss.
- **Numbers,** each marked provisional.

**Where a new card would live in the code** (so a proposal can be judged for cost):
- a **chance card** is one row in `CARD_CHANCE` plus its flag's handling in `cardBattlePlay` (`js/cardbattle.js`) or in the damage path (`js/helpers.js` `applyDamage`, through `cardBattleMod`, `cardBattleGuard`, `cardBattleFocus`). An attack chance card reuses the basic attack's animation, so it needs no new art;
- a **tactic card** is one row in `EQUIP_TACTICS` (`js/cards.js`) plus where its effect is read (`equipTactic(f, kind)`);
- a **Conduit card** is one row in `CARD_CONDUIT` plus a branch in `_cbConduitPlay` and its words in `_cbConduitTell` (`js/cardbattle.js`);
- the deck's make-up is `CARD_BATTLE.deal`; the deal is `_cbDeal`;
- a card's **symbol** is in `js/cardicons.js` (from game-icons.net, CC BY 3.0: the credit must stay);
- every card has checks in `tests/cardbattle.js`; a new one needs its own.

**Cheap versus costly, as a guide:**
- cheap: a twist on an existing hit, a block, a heal, a move of something from one follower to another, a change to the deal;
- medium: anything that pushes or moves fighters on the hexes, or needs a second target;
- costly: anything that leaves a new thing on the floor, needs a new animation or picture, or changes what enemies do.

## 10. Open questions the owner has not answered

- How a Mage's charge should work under the deal.
- Every number: deck sizes and copies, the Ultimate's odds, how often enemies block, every card's strength.
- Whether the tactic cards get a pack of their own.
- Whether the real-time mode (card battles switched off) gets hands too.
- For the Conduit cards: whether they are dealt or all shown; what GROUND should cost the cube; which of the other five to build next; the Mutator's third card.
- The tutorial teaches none of this yet.

## 11. Where to look

| For | Read |
|---|---|
| The battle's rules, decision by decision | `docs/CARD-BATTLES.md` §2 |
| The hand, decks, chance, tactic and Conduit cards | `docs/DEALT-CARDS.md` |
| Each Ultimate in a battle | `docs/CARD-BATTLES.md` §13, `js/cardults.js` |
| Each attack's shape on the hexes | `js/cardshapes.js` |
| Damage types and weaknesses | `docs/COMBAT.md` §7, `js/damage.js` |
| Elements | `js/elements.js` |
| Each form's stats and moves, side by side | `balance.html` (made from the code) |
| The battle's code | `js/cardbattle.js` |
| The equip cards' code | `js/cards.js`, `js/playercards.js` |
| The checks | `tests/cardbattle.js`, `tests/cards.js` |
| What changed, build by build | `docs/CHANGELOG.md` |
| How this project is run | `AGENTS.md`, `docs/DEVELOPMENT-FRAMEWORK.md` |
