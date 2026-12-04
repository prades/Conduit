# Dealt cards: card battles with a hand, and equip cards that pay off

- **Status:** **Step 1 implemented in build `2026-11-17et`** (§4.1: the decks, the deal, the Ultimate by its meter, enemies that block); **the first five chance cards implemented in build `2026-11-17eu`** (§4.2) **and the next three in `2026-11-17ev`** (§4.3): the first list's eight are all in; **the tactic cards, a new family of equip cards, begun in `2026-11-17ew`** with the three that pay off blocking (§4.4), **and nine more in `2026-11-17ex`** (§4.5: position, combos, risk, momentum); **four more chance cards and nine more tactic cards in `2026-11-17ey`** (§4.6), with a deck now holding 2 of its class's chance cards; **checked in a real browser and by a soak of random battles in `2026-11-17ez`** (§4.7); **the cards' symbols in `2026-11-17fa`** (§4.8); the second round's chance cards (§3.1) and the other equip effects (§3, §3.2) designed, not built; **the Conduit cards, a hand for the cube played first in the round, begun in `2026-11-17ey`** with one per class, LINK, TRANSFER and GROUND (§2.14-§2.18, §3.3, §4.9); five more designed, not built. The owner's decisions of 2026-11-28/29 are §2. Everything in §3 and §4 is the agent's proposal, for the owner to approve, change or drop. No number here is approved.
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-11-30, branch `claude/start-game-project-HSh7Z`, at main's build `2026-11-17ex` (build `2026-11-17ey`: §2.13-§2.17, §3.3, §4.6)
- **Related docs:** `CARD-BATTLES.md` (the battles as built: every card always shown, §2.18; recharge and charge, §2.19, §2.55; BLOCK, §2.83; the hexes, §2.82), `UNIVERSAL-AND-PLAYER-CARDS.md` and `SERIES-2.md` (the equip cards as built), `ENERGY-CARDS.md`, `COMBAT.md` §7 (the damage types: each hit part physical, part elemental).

## 1. Intent
The owner, 2026-11-28: "I kind of want to do a kind of a big update to the card battles, and sort of update to the equip cards. The idea is to make them feel more rewarding with the right type of zest [...] I want to make certain types of cards for attacks that only show up by chance. You'll have cards like block, or you'll have cards like elemental attack, or physical attack, or maybe that's where we'll have the ultimate attacks. And we'll also have card effects from equipment cards that will boost certain types of gameplay. Like, for instance, if a creature [...] successfully blocks, it can do damage back to the enemy."

The experience: a turn is a hand you were dealt, not a menu you always have. What you draw matters, how you built a follower changes what it draws, and equip cards reward a way of playing (blocking, positioning, combining).

## 2. Decisions (the owner)
1. **The cards are dealt** (2026-11-29: "these cards should feel dealt, and it might end up costing time and animation skills to fill in more attacks for the creatures, but I think it'd be worth it"; of three offered: a bonus slot, a dealt hand, earned cards). *Supersedes, once built,* `CARD-BATTLES.md` §2.18 ("Every attack shows [...] none is dealt or hidden").
2. **3 cards per follower:** each follower is dealt 3 from its own deck on its turn and plays one; every follower still acts each round (passed over: one hand for the whole squad).
3. **Decks and recharge, both** ("Keep both"; passed over: the deck alone limiting strong cards). *How a recharging card behaves when it would be dealt is open (§5.1).*
4. **MOVE is always there; BLOCK is dealt** (passed over: both always; both dealt). *Changes* `CARD-BATTLES.md` §2.83, where BLOCK is always ready.
5. **The new cards come first as class sets and element sets**, reusing the animations the creatures have; unique attacks per creature are added over time (passed over: unique per creature from the start).
6. **Enemies block too** ("if you can make it to where the enemies block too, that'd be cool").
7. **The Ultimate is drawn by its meter:** "the followers or whatever does damage or contributes to the fight, and then their ultimate meter fills up and then has a higher chance of being drawn in the cards." *Changes* `CARD-BATTLES.md` §2.11 (playable only when the meter is full).
8. **Equip cards pay off a way of playing** (the owner's example: a successful block deals damage back).
9. **The starting lists are §3's** (2026-11-29, of the agent's ideas: "Also really like your ideas for the chance cards and the equip cards that reward a playstyle"): the eight chance cards and the twelve equip effects of §3 are the ones to design from. Their names, numbers and exact wording are still to be set, each for the owner's approval as it is built.

10. **The second round of ideas is liked too** (2026-11-29, of §3.1's lists and of a first batch to build: "Those are all pretty cool"). As §2.9: liked, to design from; none of §3.1 is a rule until it is built and approved. The first batch built is §4.2.

## 3. Proposed rules (the agent's; not approved)
- **A follower's deck:** 8 to 10 cards. For a Brawler, as an example: its basic attack ×3, its second attack ×1 or 2, BLOCK ×2, a physical special ×1, an elemental special ×1, its Ultimate ×1.
- **A turn:** 3 dealt; one played; the other two discarded. The deck spent, its discards are shuffled back in. MOVE beside the hand, always.
- **The Ultimate's draw:** in the deck from the start; its chance of being dealt rises with the meter (never at 0%, nearly always at 100%); played, the meter empties. The meter fills from hits landed and taken (as now), and also from a hit blocked, an ally healed, a combo set up.
- **Enemies' block:** on its turn an enemy may block instead of attacking (half damage until its next turn, as a follower's); a shield mark on it and its health bar while it does; tougher creatures block more often (an ant tank often, a scout rarely, a boss at set moments).
- **Chance cards (the starting list, §2.9):** GUARD BREAK (a physical hit that ignores a block or armour), ELEMENTAL SURGE (the whole hit elemental), HEAVY BLOW (all physical, a push of one hex), PERFECT BLOCK (all of the next hit), COUNTER (block; the first to hit it is hit back), QUICK STEP (a hex, then still attack), FOCUS (pass; the next attack twice), RALLY (a small heal or shield for the two nearest).
- **Equip effects (the starting list, §2.9), by the play they reward:**
  - *Blocking:* THORNS (a successful block hits back: the owner's example), BRACED (after a block the next attack is stronger), BULWARK (a block also halves damage for an ally on a hex beside it).
  - *Position:* FLANKER (more from behind, or with an ally on the enemy's other side), FRONTLINER (less damage with no ally in front), HIT AND RUN (a free hex back after attacking).
  - *Combos:* FOLLOW-UP (more on an enemy an ally already hit this round), SHATTER (physical hits on the frozen), CONDUCTOR (electric jumps to a poisoned or wet enemy beside the target).
  - *Momentum:* FINISHER (a kill adds a chance card next turn), LAST STAND (under a third of its health, blocks are perfect), PATIENCE (each turn charging adds to the release).
  - *The deck itself:* an equip card may add a card to the deck, add a copy, or change a draw ("after BLOCK, draw 4 next turn").

11. **The equip effects are a new family of cards** (2026-11-29, of three homes offered: a new family found in packs alongside the others; added to the existing class cards; replacing the old class families: "let's go with number one"). The existing families stay as they are. *Answers §5.5.*
12. **The third round of equip effects is liked** (2026-11-29, of §3.2: "I like all of your options"). As §2.9: liked, to design from.

13. **The cards carry symbols** (2026-11-29: "I like the iconography and symbology in Overwatch. So maybe we can inherit their style and find ways to insert artwork into the cards of all types. If you have an idea where to look for free artwork, then I'm okay with that too [...] What would be the fastest would be preferred"; of the draft sheet `design/battle/card-icons-draft1.png`: "Those look epic, man. So we'll use those and then have our specialty attacks use the artwork that we had already created for the card. You know, like the secondary attacks and stuff and the basic attacks, but let's just add a little icon to them to show what kind of attack it is"). The style is the game's own reading of that look (one flat symbol on a six-sided plate, coloured by what the card is about): none of that game's artwork is used. Built: §4.8.
14. **The Conduit cards are liked** (2026-11-30, of six directions offered for new kinds of card: "I like the conduit cards"). A hand for the player's cube, whose cards work through the squad: §3.3. As §2.9: liked, to design from; nothing in §3.3 is a rule until it is built and approved. *Would supersede, once built,* `CARD-BATTLES.md` §2.10 (the cube commands only).
15. **The Conduit cards are class cards** (2026-11-30: "I think we should have class cards"): each player class has Conduit cards of its own. Which class gets which is not decided: §3.3's split is the agent's.
16. **The Gunslinger and the Mutator keep their own cards, always** (2026-11-30: "the mutator always has the serum, and the gunslinger always has shoot or smash. Or both at the same time"): HEALING SERUM, and SHOOT and SMASH together, are never dealt away; they sit beside the Conduit cards. *Answers §5.7.* With no serum there is no serum card (2026-11-30: "mutation has no serum. There's no card"); the Mutator still has its turn, with its Conduit cards.
17. **The cube plays first** (2026-11-30, of when the cube acts: "first"): its turn opens your round, before the followers. *Supersedes* `CARD-BATTLES.md` §2.66 and §2.70 on the cube's place (after the followers), wherever it has Conduit cards.
18. **The split by class is §3.3's** (2026-11-30: "the split seems right"): Gunslinger LINK, OVERLOAD, SURGE; Technomancer TRANSFER, REROUTE, CIRCUIT; Mutator GROUND, RECALL and one more to design.

### 3.1 The second round of ideas (the agent's, 2026-11-29; liked by the owner, §2.10; nothing built)
- **More chance cards, about the hand itself:** REDRAW (throw the hand away, be dealt three new, still play one), HOLD (keep one card for the next turn instead of playing), SCOUT (see the top of the deck, or what an enemy will do next).
- **More chance cards, about the squad:** TAG TEAM (this follower's hit and the next follower's land together, stronger), SWAP (trade hexes with an ally), COVER (take the next blow meant for an ally beside it).
- **More chance cards, a risk for a reward:** OVERCHARGE (a much harder hit; its next hand is 2 cards), ALL IN (plays every attack in the hand at once; no block possible next turn).
- **More equip effects:** OPENING HAND (the first hand of a battle is 4), DEEP POCKETS (one more copy of its chance cards), SECOND WIND (the first time it falls under a third of its health, a PERFECT BLOCK is put in its hand), SHIELD BASH (its BLOCK also pushes the enemies beside it a hex), OPPORTUNIST (more to an enemy that attacked last turn and did not block), ELEMENT TUNER (its basic hit's elemental share is higher).
- **The feel:** a rare card dealt with its own look (a gold edge, a sound); a block broken staggers the blocker (it loses its next turn); enemies with wind-ups you can read and answer with the right card; decks that grow as a follower levels or evolves.

### 3.2 The third round of equip effects (the agent's, 2026-11-29; liked by the owner, §2.12; nothing built)
- **The deal itself:** LUCKY DRAW (one more copy of its chance cards), STACKED DECK (its first hand of a battle holds a chance card), MULLIGAN (once a battle, a hand thrown away for a new one), SLEIGHT (a hand of 4).
- **The Ultimate's meter:** SHOWSTOPPER (the meter fills faster from blocked hits), ENCORE (after its Ultimate the meter starts at a quarter), SPOTLIGHT (its Ultimate dealt, allies beside it hit harder that round).
- **Teamwork:** BODYGUARD (once a battle it takes the hit that would knock out an ally beside it), RELAY (after its MOVE the next ally to act has a free hex), CHORUS (every follower on one enemy in a round: the last hit much stronger).
- **Risk:** GLASS CANNON (hits harder, its blocks cut less), BERSERK (the lower its health the harder it hits), GAMBLER (each hit weaker or much stronger, by chance).
- **Against blockers:** SAPPER (its hits on a blocking enemy shorten that block), PATIENT HUNTER (more to an enemy the turn after its block ends).

### 3.3 Conduit cards: a hand for the cube (the agent's, 2026-11-30; liked by the owner, §2.14; the first three built, §4.9)
The idea: the cube is the conduit, so its cards do nothing to an enemy by themselves. They work *through* the squad: along the line between two followers, or by moving something from one follower to another. Where followers stand next to each other starts to matter. Every name and effect below is the agent's; no number is set.
- **The cube's turn:** each round the cube is dealt Conduit cards and plays one (how many, and when in the round: §5.9).
- **Along a line:**
  - LINK: pick two followers. Every enemy on the hexes between them is hit, with both followers' elements.
  - CIRCUIT: every follower standing in an unbroken chain (each beside the next) gets a small shield; the longer the chain the more.
- **From one to another:**
  - TRANSFER: move Ultimate meter from one follower to another.
  - REROUTE: move a block, a shield or a helpful effect from one follower to another.
  - GROUND: a harmful status on a follower leaves it and goes to the cube.
- **Through the cube:**
  - SURGE: the chosen follower is dealt one more card on its turn this round.
  - OVERLOAD: the chosen follower's next hit is much stronger; the cube has no card next round.
  - RECALL: pull a follower to a free hex beside the cube.
- **By class (§2.15; approved, §2.18):**
  - *Gunslinger*, the cards that make hits: LINK, OVERLOAD, SURGE. Always beside them: SHOOT and SMASH.
  - *Technomancer*, the cards that route things: TRANSFER, REROUTE, CIRCUIT.
  - *Mutator*, the cards about bodies: GROUND, RECALL, and one more to design. Always beside them: HEALING SERUM.

## 4. A first build (proposed)
1. The decks and the deal, with today's cards only (basic, second attacks, BLOCK, the Ultimate by its meter), MOVE always; enemies' block with its mark.
2. The class sets and the element sets (existing animations, new effects).
3. The first equip effects (the blocking three), on the equip cards' existing slots.
4. Unique attacks per creature, creature by creature.

### 4.1 Step 1 as built (build `2026-11-17et`; the owner, 2026-11-29: "1 yes, and yes")
- **The deck** (`js/cardbattle.js` THE DEAL, `CARD_BATTLE.deal`): a follower's basic attack ×3, its second attack ×2 (each of two ×1), BLOCK ×2. Made as its first hand is dealt; a new battle, a new deck.
- **The deal:** as each of your rounds begins every follower is dealt **3**; its cards are those three and **MOVE**, always there and last. Only a dealt card (or MOVE) can be played. The hand goes to its discards as the next is dealt; the deck spent, the discards are shuffled back in.
- **A recharging card is not dealt** (the owner: "1 yes"): a second attack still on its recharge is passed over and another dealt in its place. The recharge and the classes' charge (`CARD-BATTLES.md` §2.19, §2.55) are as they were.
- **The Ultimate by its meter:** it is not in the deck; each deal it takes one of the three places by chance, the chance the meter squared (none at an empty meter, 25% at half, certain at full). **Dealt, it can be played whatever the meter, and playing it empties the meter.** *This makes Ultimates come sooner than before (they needed a full meter): the curve is the agent's, to tune.*
- **No two of the same special in one hand** (two BLOCKs, the same second attack twice): the agent's, provisional.
- **On the screen:** the pop-up shows the hand and MOVE; the follower's line says what is left in its deck (`DECK 5`).
- **Enemies block:** on its turn a creature may block instead of attacking (its turn reads BLOCKS): half damage from every blow until its own next turn; `· BLOCKING` by its name in the battle's list; a card dragged onto it says `HITS NOW · IT BLOCKS: HALF`. How often, by its class: an ant tank 35%, a striker 15%, a scout or a worker 10%, others 12%; never a boss; not on RUN's last hits. The numbers are the agent's, provisional.
- **Not changed:** the Gunslinger's and the Mutator's own turns; the battles with CARD BATTLES · OFF; every card's own effect.
- **Not built:** a picture of the deal (the cards simply appear); the deck or the discards shown as piles; a mark on a blocking enemy's body in the 3D view (its name in the list and the dragged card say it).
- **Tests:** `tests/cardbattle.js`, "THE DEAL" and "ENEMIES BLOCK TOO"; the older checks run with the deal and the enemies' block off (as they run with the classes' charge off). Seen in a real browser at 1024 × 768: `design/battle/dealt-hand.png`. **Not playtested; not seen on an iPad.**

### 4.2 The first five chance cards as built (build `2026-11-17eu`; the owner, 2026-11-29: "Those are all pretty cool")
The class sets' beginning (§2.5): each follower's deck has its **class's** chance cards, **one copy of each**, dealt like any other card and shown with the tag CHANCE (`js/cardbattle.js` `CARD_CHANCE`; the switch `CARD_BATTLE.chance`). An attack one is the follower's **basic attack** (its animation, its reach, its shape) with a twist, and it never charges, whatever the class. A guard one is a BLOCK with a twist and, like BLOCK, is let go anywhere over the fight.

| Card | Class | What it does |
|---|---|---|
| HEAVY BLOW | Brawlers | Its basic hit ×1.5, counted all physical (`COMBAT.md` §7); the enemy is pushed one hex away. |
| GUARD BREAK | Brawlers | Its basic hit; a blocking enemy takes all of it, not half, and its block is broken (GUARD BROKEN). Dragged over a blocker it says `HITS NOW · BREAKS ITS BLOCK`. |
| ELEMENTAL SURGE | Mages | Its basic hit ×1.5, counted all elemental, at once (a Mage's other cards charge a turn). |
| PERFECT BLOCK | Technicians | A block; the first blow on it does nothing, the rest half, until its next turn. |
| COUNTER | Technicians | A block (half damage); the first enemy to hit it takes the follower's basic hit back, once. |

- **The agent's, provisional, for the owner to tune or change:** every number (×1.5, one hex, one copy), which class has which card, the cards' words, and that the twist is on one blow (a basic attack that strikes several: the first struck).
- **Not built:** pictures for these cards (they are plain cards with their name and words); a look of their own in the 3D view beyond the words over the creature (PERFECT BLOCK, COUNTER, GUARD BROKEN) and a ring as a guard card is played; the Gunslinger's and the Mutator's turns and the lab clone have none; ~~the three other chance cards of §3~~ (built: §4.3); every equip effect (THORNS, the owner's example, needs an equip card to live on: §5.5).
- **Tests:** `tests/cardbattle.js`, "THE CHANCE CARDS, THE FIRST FIVE"; the older checks run with the chance cards off. **Not playtested; not seen on an iPad.**

### 4.3 The next three chance cards as built (build `2026-11-17ev`; the owner, 2026-11-29, of §4.2: "I like it, good direction")
The last three of the first list (§2.9), on the same pattern as §4.2: one copy each in a deck, by class.

| Card | Class | What it does |
|---|---|---|
| QUICK STEP | Brawlers | Dropped on an enemy out of reach, it walks into reach **and still lands its basic hit the same turn** (any other card's walk is its whole turn: `CARD-BATTLES.md` §2.39). Dragged, it says `MOVES IN, THEN HITS`. In reach already, it is a plain basic hit. If one walk does not bring it into reach, it only walks. |
| FOCUS | Mages | Let go anywhere: no attack this turn, and its **next attack does twice the damage** (any card of its own, its Ultimate too; kept until it attacks; a later attack card dragged says `FOCUSED: TWICE`). |
| RALLY | Technicians | Let go anywhere: its **two nearest allies** of the squad are healed **15%** of their health (alone, itself). |

- So a deck now has 3 chance cards for a Brawler and a Technician, 2 for a Mage.
- **The agent's, provisional:** every number (twice, 15%, two allies), which class has which, the words; that FOCUS doubles an Ultimate's own strike as well (not what an Ultimate leaves on the field in later turns).
- **Not built:** pictures for the cards; a mark on a focused follower beyond the word FOCUS as it is played.
- **Tests:** `tests/cardbattle.js`, "THE NEXT THREE CHANCE CARDS". **Not playtested; not seen on an iPad.**

### 4.4 The tactic cards, the first three as built (build `2026-11-17ew`; the owner, 2026-11-29: "let's go with number one")
A new kind of equip card, **TACTIC** (`js/cards.js` `EQUIP_TACTICS`): **any follower wears one**, whatever its element, class or form, in either of its two slots (not the player's slots; not a clone). Each pays off a way of playing. The first three pay off blocking, and work wherever a follower blocks: a BLOCK, PERFECT BLOCK or COUNTER in a card battle, and a TANK's block in the real-time fights (`COMBAT.md` §10's neighbour, `CARD-BATTLES.md` §2.83).

| Card | Rarity | What it does |
|---|---|---|
| THORNS | Refined | A hit it blocks hurts the attacker: 50% of the wearer's attack (the owner's example). |
| BRACED | Refined | After a hit it blocks, its next attack does 50% more (one blow). |
| BULWARK | Precision | While it blocks, a follower on a hex beside it takes 50% less from a hit (not on top of that follower's own block). |

- **Where they are found:** Series 2's pack deals them with its other cards (so after the purification), found then kept for ◆1,000 like any Series 2 card. Series 2's pool is 70 cards (76 with BLOOM's).
- **The agent's, provisional, for the owner to tune or change:** every number, the rarities, the words on the cards, that any follower wears them, and that Series 2 is their pack (a pack of their own was not asked for).
- **Not built:** a picture or a face texture for them (they are plain cards, as the Player cards are); the other nine effects of §3 and the fifteen of §3.2.
- **Tests:** `tests/cardbattle.js`, "THE TACTIC CARDS"; the tallies in `tests/cards.js`, `tests/series2.js`, `tests/classcards.js`, `tests/playercards.js`, `tests/packs.js`. **Not playtested; not seen on the Cards screen in a browser; not seen on an iPad.**

### 4.5 Nine more tactic cards as built (build `2026-11-17ex`; the owner, 2026-11-29: "Make more")
From the lists the owner liked (§3, §3.2), on §4.4's pattern: any follower wears one; Series 2 deals them (its pool is 79 cards, 85 with BLOOM's). Twelve tactic cards in all.

| Card | Rarity | Rewards | What it does |
|---|---|---|---|
| FLANKER | Refined | Position | +30% damage to an enemy that has another follower beside it on its far side from the wearer. |
| FRONTLINER | Unrefined | Position | 20% less damage from an enemy while no other follower is nearer to that enemy. |
| HIT AND RUN | Precision | Position | In a card battle, its attack done, it steps a hex back from its target. |
| FOLLOW-UP | Refined | Combos | +25% damage to an enemy another follower has already hit this round (in real time: in the last 2 seconds). |
| SHATTER | Refined | Combos | +40% damage to a slowed or stunned enemy. |
| BERSERK | Precision | Risk | The lower its health, the harder it hits: up to +50% (+25% at half health). |
| GLASS CANNON | Precision | Risk | +25% damage, but its block cuts only 25%, not half. |
| GAMBLER | Refined | Risk | Each hit does 60% or 160% of its damage, an even chance. |
| LAST STAND | Prototype | Momentum | Under a third of its health, a hit it blocks does nothing. |

- **Changed from the liked wording, for the owner to confirm:** SHATTER was "physical hits on the frozen"; in this game a creature marked frozen is a preserved specimen that takes no damage, and a freeze in a fight is a stun, so the card counts slowed or stunned enemies and any hit. FRONTLINER was "no ally in front"; built as "no other follower nearer to the attacker". LAST STAND was "its blocks are perfect"; built as every blocked hit doing nothing while it is under a third.
- **Stacking:** the damage bonuses of one follower's two cards add together (FLANKER and FOLLOW-UP: +55%); GAMBLER multiplies the result. They sit on top of a chance card's twist and FOCUS.
- **The agent's, provisional:** every number, every rarity, the words.
- **Not built, of the liked lists:** CONDUCTOR, FINISHER, PATIENCE (§3); LUCKY DRAW, STACKED DECK, MULLIGAN, SLEIGHT, SHOWSTOPPER, ENCORE, SPOTLIGHT, BODYGUARD, RELAY, CHORUS, SAPPER, PATIENT HUNTER (§3.2); OPENING HAND, DEEP POCKETS, SECOND WIND, SHIELD BASH, OPPORTUNIST, ELEMENT TUNER (§3.1). Pictures for any tactic card.
- **Tests:** `tests/cardbattle.js`, "NINE MORE TACTIC CARDS"; the tallies in the card suites. **Not playtested; not seen on the Cards screen in a browser; not seen on an iPad.**

### 4.6 More of every type as built (build `2026-11-17ey`; the owner, 2026-11-29: "Push and make more cards of every type")
**Four more chance cards** (from §3.1), twelve in all, four to a class:

| Card | Class | What it does |
|---|---|---|
| TAG TEAM | Brawlers | Its basic hit; the next follower to attack this round does 50% more. |
| OVERCHARGE | Mages | Its basic hit ×2, at once; its next hand is one card short. |
| REDRAW | Mages | Its hand is thrown away and dealt again; it still plays a card this turn. |
| COVER | Technicians | Until its next turn, the next hit on a follower on a hex beside it lands on it instead. |

- **A rule changed with them (the agent's, provisional, for the owner to confirm):** a deck no longer holds every chance card of its class. **It holds 2 of the four, picked at random as the battle's deck is made** (`CARD_BATTLE.deal.chance`), so a chance card stays a chance (with all four, more than a third of a deck would be chance cards) and battles differ. §4.2 and §4.3's "one copy of each" is superseded by this.

**Nine more tactic cards** (from §3, §3.1, §3.2), twenty-one in all; Series 2's pool is 88 cards (94 with BLOOM's):

| Card | Rarity | Rewards | What it does |
|---|---|---|---|
| LUCKY DRAW | Refined | The hand | One more of its class's chance cards in its deck (3, not 2). |
| SLEIGHT | Prototype | The hand | It is dealt a hand of 4, not 3. |
| STACKED DECK | Precision | The hand | Its first hand of a battle always holds a chance card. |
| SECOND WIND | Precision | The hand | The first time it is under a third of its health in a battle, a PERFECT BLOCK is added to its hand (any class). |
| FINISHER | Refined | Momentum | After its hit defeats an enemy, its next hand holds an extra chance card. |
| ENCORE | Precision | The Ultimate | After its Ultimate in a card battle, its meter starts at 25%, not empty. |
| SHOWSTOPPER | Refined | The Ultimate | Each hit it blocks adds 10% to its Ultimate's meter. |
| SAPPER | Unrefined | Against blockers | Its hit on a blocking enemy ends that block (the hit itself is still halved). |
| SHIELD BASH | Refined | Blocking | When it blocks in a card battle, the enemies on the hexes beside it are pushed a hex away. |

- **The agent's, provisional:** every number, every rarity, the words, which class has which chance card.
- **Not built, of the liked lists:** the chance cards HOLD, SCOUT, SWAP, ALL IN; the tactic cards CONDUCTOR, PATIENCE, MULLIGAN, SPOTLIGHT, BODYGUARD, RELAY, CHORUS, PATIENT HUNTER, OPENING HAND, DEEP POCKETS, OPPORTUNIST, ELEMENT TUNER. Pictures for any of these cards.
- **Tests:** `tests/cardbattle.js`, "MORE OF EVERY TYPE"; the tallies in the card suites. **Not playtested; not seen in a browser; not seen on an iPad.**

### 4.7 Making them work seamlessly (build `2026-11-17ez`; the owner, 2026-11-29: "We do need to make sure that these can be implemented and can work. Seamlessly")
- **Seen in a real browser** (Chromium, 1024 × 768, the scripts kept out of the repository; the pictures are `design/battle/chance-hand.png`, `tactic-card.png`, `tactic-equip.png`, `tactics-3d.png`):
  - a battle of three rounds played to its end by real pointer drags of the cards (chance cards, BLOCK, second attacks, a short hand after OVERCHARGE), with the game's own loop: no error on the page;
  - a hand of 4 (SLEIGHT) with MOVE fits the pop-up;
  - the Cards screen shows the tactic cards (a plain crystal as their picture), names their kind TACTIC · ANY FOLLOWER, and EQUIP NOW offers every follower;
  - the players' game (the 3D view with card battles, `?engine=3d&battles=cards`): HEAVY BLOW, FOCUS and COUNTER played, the enemy's turn, the next round: no error.
- **The soak** (`tests/cardbattle.js`, "THE SOAK"): 24 whole battles of up to 14 rounds, every follower a random class wearing two random tactic cards, every card picked at random and dropped on a random enemy, enemies blocking, the classes' charge on in half of them. It fails if anything throws, a turn never ends, a deck gains or loses a card, or a health or a place is not a number.
- **Three seams found and closed:**
  - **A chance attack out of reach was lost.** Dropped on an enemy it cannot reach, any attack card's turn is a walk towards it (`CARD-BATTLES.md` §2.39); a rare card spent that way was discarded. Now **it is kept: it is in that follower's next hand**, in one of its places (QUICK STEP is not: it walks and hits).
  - **QUICK STEP's hint promised a hit it could not land.** Dragged, it says `MOVES IN, THEN HITS` only when one walk brings it into reach; else `MOVES IN FIRST`.
  - **Nothing said what was on a follower.** The pop-up's line under its name now names the tactic cards it wears (`THORNS + SLEIGHT`) and what a card has left on it (`PERFECT BLOCK`, `COUNTER`, `COVERING`, `FOCUSED`, `BRACED`).
- **Still rough, not fixed:** the chance cards look like any other card but for the word CHANCE (a look of their own for a rare card is §3.1's, liked, not built); the tactic cards share one plain picture; a tactic card going off shows as a word over the creature (THORNS, BULWARK, LAST STAND) and nothing more; nothing in the game teaches the hand, the chance cards or the tactic cards.
- **Not done:** a playtest by a person; an iPad.

### 4.8 The cards' symbols as built (build `2026-11-17fa`; the owner, 2026-11-29: "Those look epic, man. So we'll use those")
- **The artwork is not ours.** The symbols are from **game-icons.net** (by Lorc, Delapouite and its other contributors), free under the **Creative Commons Attribution 3.0** licence: they may be used in a game, a paid one too, **with the authors credited**. The credit is in the game (the CARDS screen, under the collection: `CARD SYMBOLS: GAME-ICONS.NET · CC BY 3.0`) and in `js/cardicons.js`, which names each card's symbol by its name on that site (`CARD_ICON_SOURCE`). **The credit must stay wherever the symbols are used.**
- **Which cards have one** (`js/cardicons.js` `CARD_ICONS`, 42 symbols): the twelve chance cards, the twenty-one tactic cards, BLOCK, MOVE, the basic attack, and the six damage types.
- **In a battle's hand** (`js/cardbattle.js` `_cbCardHTML`):
  - a chance card, BLOCK and MOVE carry their symbol on a six-sided plate under their name (a chance card's plate gold, the others the follower's colour);
  - **an attack card keeps its own picture** (the forms' basic and second attacks: `ATTACK-CARD-ART.md`) and gains **a small round badge, top right, of its damage type** (slashing, piercing, projectile, crushing, earthquake, elemental: `COMBAT.md` §7), the type the game already gives that attack;
  - a basic attack with no picture of its own (an unevolved follower's) shows the fist on a plate, and the badge.
- **On the CARDS screen:** a tactic card's picture is its symbol on its plate, on the big card and the small ones, and the card takes the colour of what it rewards (blocking blue, position green, combos purple, risk orange, momentum pink, the hand gold, the Ultimate rose, against blockers amber).
- **The agent's, for the owner to confirm:** "what kind of attack it is" is read as the damage type; which symbol each card has (the sheet's, approved as a whole; the agent flagged HIT AND RUN, FOLLOW-UP, ENCORE, SHATTER and THORNS as the weakest).
- **Since build `2026-11-17fk` every equip card has a symbol too** (the owner, 2026-12-04: "I want to update all the artwork"; of the sheet `design/battle/equip-symbols-draft1.png`: "Just integrate it in to the game"): the element, species, class, card-attack and Player cards show their symbol on a plate on the CARDS screen in place of the crystal, the cube or the baked item (the items stay in the code, unused while a card has a symbol); a Player card its class's symbol in its role's element colour; the 29 cards to be cut have one while they are in the game. **Not built:** symbols on the Ultimate's card, the Gunslinger's and the Mutator's cards; a symbol where a tactic card goes off in a fight.
- **Tests:** `tests/cardbattle.js`, "THE CARDS' SYMBOLS". Seen in a real browser at 1024 × 768: `design/battle/icons-hand-brawler.png`, `icons-hand-attacks.png`, `icons-cards-screen.png`. **Not seen on an iPad.**
### 4.9 The Conduit cards, the first three as built (build `2026-11-17fh`; the owner, 2026-11-30: "I like the conduit cards", "I think we should have class cards", the cube first)
One card of each class's three (`js/cardbattle.js`: `CARD_CONDUIT`, `CARD_BATTLE.conduit`, `_cbConduitPlay`, `_cbConduitTell`, `_cbLinkFoes`, `_cbDragAlly`). **Every number and word is the agent's, provisional.**
- **The cube's turn is first in your round, for every class** (§2.18): its chip YOU leads the row. Its hand: its own cards (SHOOT and SMASH; HEALING SERUM while it carries one, §2.17), its class's Conduit card, and HOLD. One card a round.
- **A Conduit card is dropped on one of your followers**, whose hex lights; a word over the card says what letting go does. A two-follower card is dropped on one, then on the other: after the first the card reads PICK SECOND and the banner NOW THE SECOND FOLLOWER (the first is not marked on the floor yet), and nothing is played until the second.
- **LINK (Gunslinger):** every enemy on the hexes between the two takes one hit from each, in that follower's element, of that follower's own strength (its `power`). The hits are the cube's: no follower's meter, FOCUS or tactic card counts on them. No enemy between them: not played.
- **TRANSFER (Technomancer):** the first follower's Ultimate charge moves to the second, as much as the second can hold; the rest stays. Both need an Ultimate; the first needs some charge.
- **GROUND (Mutator):** every harmful status on the follower is gone (burn, poison, stun, glitch, sleep, freeze, slow, disorient, weakness, shred, blind, venom). Nothing on it: not played. **It costs the cube only its turn**: what a status should do to the cube is open (§5.9).
- **Not built:** the other five cards (OVERLOAD, SURGE, REROUTE, CIRCUIT, RECALL) and the Mutator's third; a picture for any Conduit card; a line drawn between the two (small flashes mark it); the tutorial.
- **Tests:** `tests/cardbattle.js`, "CONDUIT CARDS, THE FIRST THREE". **Not playtested; the drag onto a follower not tried in a browser; not seen on an iPad.**

## 5. Open questions
1. ~~**A recharging card and the deal**~~ *(answered 2026-11-29: "1 yes": not dealt, another in its place; §4.1)*.
2. **A Mage's charge** (`CARD-BATTLES.md` §2.55: its attacks charge a turn): unchanged under the deal? *As built: unchanged. A charged attack goes off at its turn whatever the new hand holds; that it did not was a fault, fixed in build `2026-11-17fi` after the owner's report (2026-11-30: "It doesn't let them use the attack the next turn").* Still open: should a charging card also take a place in the hand?
3. **The numbers:** deck sizes and copies, the Ultimate's odds by meter, how often each enemy blocks, every card's and equip effect's strength.
4. ~~**Which chance cards and equip effects** of §3 to keep~~ *(answered 2026-11-29: the lists are liked, §2.9)*; their names and numbers.
5. ~~**Where new equip effects live**~~ *(answered 2026-11-29: a new family, §2.11; built as the TACTIC kind, §4.4)*. Still open: a pack of their own, or Series 2's as built.
6. **The hand in real-time mode** (CARD BATTLES · OFF, `CARD-BATTLES.md` §2.80): nothing changes there, or followers "draw" too.
7. ~~**The Gunslinger's and the Mutator's own turns** (§2.66, §2.70): dealt as well?~~ *(answered 2026-11-30: never dealt, always there; §2.16)*
8. **The tutorial** (it teaches neither card battles nor hands yet: `CARD-BATTLES.md` §11.34).
9. **The Conduit cards (§3.3, §4.9):**
   - **How many are shown:** as built, all of the class's cards, one played (the agent's choice while each class has so few); or dealt from them.
   - **GROUND's cost:** what a status does to the cube (its bars are the game's, not a fighter's health). As built: nothing.
   - **Which of the other five** to build next, the Mutator's third card, and every number.

## 6. The next system: a deck the player builds, energy that powers attacks, Instinct (the owner's direction, 2026-12-01; the spec is `INSTINCT-BATTLES.md`; nothing built)
*This section is the record of the owner's words and answers. The rules drawn from them, the requirements and the build plan are in `INSTINCT-BATTLES.md`. "Momentum" below is Instinct under its first name (§6.3.2).*
The owner, 2026-12-01: "I want to go through a planning phase with you. I want to convert the card battles into a rich, new, engaging system. It deals with the card battles, but it also deals with a deck that the player builds over time, and the cards in the deck obviously are the cards that show up in the card battles. We need to make it to where the player has access to more cards in each booster pack, and the cards are going to be some are going to be specific to brawlers, some are going to be specific to mages, some are going to be specific to technicians, and some will be just enhanced basic attacks, and some will be unique attacks that all brawlers can use, that are have a shared attack type. But the main focus of the planning is this new dynamic called momentum, and also the energy cards are no longer equipable. They are used in battles to power your attacks. For instance, the player draws a hand of cards, two of which are energy cards and two are attack cards. The energy cards automatically get used up towards the creature, and that creature can now use up to a level 2 attack with those two energies. And what's cool is there's going to be like a reserve system, so if you can't use an attack or you don't want to use an attack, you can just collect all the energy that you drew, and then you can use your ultimate attack once you have 7 energies collected. And the momentum will factor in. It will be almost solely representative of how big your hand is. How the player gains momentum by charging towards the enemy or using attacks, and that's how the player builds up momentum, and it's a shared system, so it's basically for the player to command his army more effectively. He builds up momentum by sending out his followers and doing attacks, and also knocking back the enemy grants momentum towards the players."

**What is stated (direction, not yet rules):**
- The player builds **a deck over time**; its cards are the ones dealt in card battles.
- **More cards in each booster pack.**
- Card kinds: for **Brawlers**, for **Mages**, for **Technicians**; **enhanced basic attacks**; **attacks any Brawler can use**, sharing an attack type.
- **Energy cards are no longer equipped.** They are drawn in a battle's hand and are used up on the creature automatically; the energy drawn sets how big an attack it can play (two energy: up to a **level 2** attack).
- **A reserve:** energy not spent is kept; **7 energy** kept plays the **Ultimate**.
- **Momentum:** shared by the whole squad; it is, almost alone, **how big the hand is**. Gained by charging towards the enemy, by using attacks, and by knocking an enemy back.

**What it would change, if built** (the agent's reading of today's game, for the planning): `ENERGY-CARDS.md` (energy cards today give an unevolved follower its element, evolve it at level 8, and open an evolved one's second attack and Ultimate from its three slots); §2.2 and §4.1 here (each follower its own deck and a hand of 3); §2.7 and `CARD-BATTLES.md` §2.11 (the Ultimate by its meter); the packs (`SERIES-2.md`: 2 of their own and 2 energy cards). Open questions for the owner are in the conversation of 2026-12-01; their answers are to be written here.

### 6.1 Answers (the owner)
1. **Evolving costs an energy card** (2026-12-01, asked where elements and evolution come from once energy cards are not equipped: "You would need to sacrifice an energy card to [evolve] a follower"). *The agent's reading, to confirm:* the card is given up for good and its element is the form's, as `ENERGY-CARDS.md` rule 4 has it today; what an unevolved follower's element is before that, and whether level 8 is still needed, are open.
2. **The player can have several decks** (2026-12-01: "The player can have several decks").
3. **Energy is placed on a creature during the fight** (asked whose the reserve is: "you have to equip each. I mean, you not actually equip, but during the fight, you place the energy onto the creature"). So a creature's energy is its own. *This reads as the player placing it; the first description said the energy cards "automatically get used up towards the creature": which it is, is open.*
4. **One hand, and the player chooses which creature each card is used on: liked, not settled** ("I was thinking more turn-based, like it goes to each one of your creatures, and gives them a turn. But you're saying that it should be one system where you get the hand and then you choose which cards to use your hand on. And I kind of like that. It makes kind of sense. Maybe have like a certain amount of moves per turn. That's why we're planning though"). Open: how many moves a turn, and what counts as one.
5. **The turn the agent proposed is liked** (2026-12-01: "I think I got it. I like your proposal"): draw a hand (momentum sets its size); spend the turn's moves in any order (an attack card on a creature, MOVE, BLOCK); placing energy on a creature costs no move and stays on it (7: its Ultimate); end the turn, the unplayed attack cards discarded, then the enemies. Proposed with it and not yet answered one by one: each creature acts once a turn, momentum unlocking an extra move.
6. **Attacks are held, then played out in the order they were given** ("if you put an attack card on a creature, then it holds on to that attack if it can use it, and then it lets you finish using all your other moves, and then when it comes to whenever you finish all your moves, then the creature will attack in sequence. So the first creature that you put an attack card on will attack, and then the other creature that you put an attack card on will attack. And it'll be like a cutscene, maybe. I'll zoom in on that creature"). So a turn has two parts: **giving the orders**, then **the attacks one after another**, the camera on each creature as it attacks.
7. **Or the whole turn is played out after everything is chosen** (2026-12-01, of the agent's reading that MOVE and BLOCK happen at once and only attacks are held: "or it'll play the whole move entirely after you select everything"). An alternative the owner raised, not chosen between: (a) moves and blocks at once, attacks held and played in order; (b) every order held, the whole turn played out as one sequence once all are given.
8. **Energy's element matters** (2026-12-01, asked whether a fire attack needs fire energy: "Elements matter, so every attack or each follower has their stats split into attack, like physical attack and special attack, and whenever the energy is matching that element, then the power level increases for their attacks. So each of their attacks should have a split as well between physical damage and special damage"). Matching energy makes its attacks stronger; every attack is part physical, part special. *Today's game already has both halves* (`COMBAT.md` §7, `js/damage.js`: a follower's ATK and SP.ATK; each hit part physical, part elemental, half and half or a quarter and three quarters). Open: whether energy of another element still pays an attack's level; how much a matching one adds, and to which half.
9. **The turn plays out on its own, and giving an order is one gesture** (2026-12-01: "we're going to make it to where it will automatically play out the turn. But I want to avoid having to double click things. So what I'm afraid of is having to not only click the attack, I'd have to drag it onto the follower and then click the targets. So what I'm thinking is it automatically selects the target. And if there's two targets, then I'll allow the double clicking and having to select again a target. But for moving, it's okay"). An attack picks its own target; only when there is more than one does the player choose. A move may take its second choice (the hex).
10. **The card is always what is chosen, not a follower's attack from a list** ("What I want to do now is make it to where you don't select the follower's attack. You select the card always, and you either have a you have a primary attack and a secondary attack that you can use if you have the energy for it, and also the ultimate if you have the energy for it"). *Two readings, asked of the owner 2026-12-01:* (a) every follower's own primary, secondary and Ultimate are always there as its cards, lit when it has the energy, and the deck brings energy and the other cards; (b) attacks come only from the hand, and a follower uses its primary, secondary or Ultimate by the energy on it.
11. **Each follower carries its own attacks** (2026-12-01, of the two readings of §6.1.10: "Yeah, let's go one"): every follower always has its own three cards, its **primary**, its **secondary** and its **Ultimate**, lit when it has the energy for them. **The deck the player builds brings the energy cards and the other cards** (class cards, enhanced basic attacks, the shared attacks, the chance cards). A turn is never without an attack: the primary is always there.
12. **Momentum's numbers: being thought about, not settled** (2026-12-01, of the agent's table of 3 cards at momentum 0 up to 6: "I think I did the math in my head, and I think that you should start with drawing one card until you reach the next momentum level. Doing damage or doing 3 instances of engagement, and then bumps up to level 2, and then you get 2 cards. I'm not sure. We still need to think about this"). The owner's leaning: **the cards drawn a turn are the momentum level** (1 at the start, 2 at level 2), and **a level is 3 instances of engagement** (damage done among them). Whether momentum drops is not answered.
13. **No charging up of attacks in the new system** (2026-12-01: "We're 100% going to get rid of charging up for attacks with this one. I'm just going to make it to where if you have the energy level or the energy, so you can cast a spell, projectile or something, that should be enough balance. That way they're not attacking every turn unless they're you're going to use all their mana on it, or all their magic or energy"). Energy is the whole cost of an attack: no attack waits a turn (`CARD-BATTLES.md` §2.55, the Mages' and Technicians' charge, would be removed with it). A creature's bigger attacks are rationed by its energy, not by time.

### 6.2 The Notion page "Conduit — Card Battle, Energy & Elemental Tactics" (2 to 4 December), translated (read 2026-12-04)
The owner gave the page's link on 2026-12-04. It is marked there "APPROVED DESIGN DIRECTION / OPEN BALANCE DETAILS" and says of itself that it "records the card-battle rules discussed with the user. It is design intent, not evidence that the current game build implements them." It was written after §6.1's conversation and is **the later word**: where the two differ, this section is taken as the owner's current direction, and the difference is flagged for the owner to confirm. **It speaks of "the current battle prototype" and "the active demo": no such prototype is in this repository on any branch (checked 2026-12-04); where it lives is not known here.**

**Its rules, in brief:**
1. **Three kinds kept apart:** a follower's own **Basic, Secondary and Ultimate** (never in the deck; Basic free, the others cost energy: §6.1.11 agrees); **Energy cards** (real cards drawn into the shared hand, taking a place in it until attached); **Tactic cards** (shared cards of the deck, each with an element, a class or archetype, an effect and an optional energy cost).
2. **Energy is each follower's own.** The player attaches an energy card to a follower of choice; **if none was attached that turn, the game attaches one to the highest-level creature** (a fallback). *Answers §6.1.3's open point: both, the player's choice first.*
3. **Only energy of a follower's own element can be kept on it.** Energy of another element can be used **only in the turn it was given**, to pay for an attack then; it is not banked. Matching energy is kept and pays that follower's Secondary, Ultimate and Tactic costs. *Flagged: §6.1.8 left this open and the agent had proposed that any energy pays a cost. The page's rule is stricter and is taken as the owner's.*
4. **A tactic card's cost can mix** a required element with generic energy (CRUSHING TIDE, Water: 1 Water + 1 of any; crushing damage to every enemy, a chance to knock back; its numbers open). A card with no cost still has its element.
5. **Combos of one element earn Instinct:** the first two actions of one element in a turn (attacks and tactic cards, from any followers) earn 1 tick; every further action of that element in the turn earns 1 more. Each element counts on its own and resets each turn.
6. **A follower moving closer to an enemy earns 1 tick**, each follower on its own, lit as the move lands.
7. **3 ticks = 1 Instinct level.** Ticks over carry on. One action never earns two ticks for fitting two descriptions (the exact rule open).
8. **A level-up is permanent for the battle and is claimed after the enemies' phase:** for each level earned, the player chooses an **Energy upgrade** (an energy card added for good to the squad's card pool for the battle) or a **Tactic upgrade** (a tactic card added the same way). Never during the player's phase; every pending choice resolved before the next turn. The choice is free each time.
9. **The opening hand is 2 cards: one energy card and one tactic card**, at 0 Instinct ("the user likes this starting setup, even though it was originally an accidental prototype behavior"). Each upgrade adds to what future hands offer (two upgrades: a two-card baseline becomes four options). Whether that is a bigger hand, a bigger pool to draw from, or both, is open.
10. **Between battles:** the upgrades last the battle; whether anything carries to the next battle is not established.
11. **Open on the page:** whether cards or classes can change the combo rules; each element's and each archetype's identity (examples: Trickster, Stalwart Bulwark); every number.

**Where it differs from §6.1, for the owner to confirm:**
- **The name:** here **momentum**; there **Instinct**. One name is needed in the game and the docs.
- **"Tactic card" means two things.** On the page it is the shared deck's cards (CRUSHING TIDE). In the game since build `2026-11-17ew` it is the family of 21 **equip** cards (THORNS, FLANKER, LUCKY DRAW: §4.4 to §4.6). One of the two needs another name before anything is built; the agent suggests renaming the equip family (to, say, **TRAIT cards**), since the page's use is the one the new system is built on.
- **Hand growth:** §6.1.12's leaning (draw as many cards as the momentum level) is superseded by the page's rule 8 and 9 (a 2-card opening hand, grown by chosen upgrades).
- **What earns momentum:** §6's first description named charging at the enemy, using attacks and **knocking an enemy back**; the page names moving closer (per follower) and same-element combos, and not knockback. Is knockback still a source?
- **Mismatched energy** (above, rule 3).
- **§6.1.9 and §6.1.10** (the turn plays out on its own; one gesture per order; targets picked for you) and **§6.1.13** (no charging) are not on the page and still stand.

### 6.3 The owner's answers to §6.2's differences (2026-12-04)
1. **No charging, confirmed:** "No charging anymore. The idea of charging will just be based on if you have the energy and if you have to wait a turn to gather the energy." A bigger attack waits only for its energy.
2. **The name is Instinct** ("The name is going to be Instinct"). *Momentum* in §6 and §6.1 is the same thing under its first name.
3. **The equip family's name is not settled** ("We can name it trait cards for now if you need to, but I feel like that's a weird name [...] We'll talk about number 2"). Until then: in the docs, the deck's cards are **tactic cards** (the page's meaning) and the equip family of §4.4 to §4.6 is called **the equip tactic cards** where the two could be confused; in the game nothing is renamed yet. A better name for the equip family is wanted.
4. **A status condition is half a tick** ("knockback is like a status condition almost [...] we can think of status conditions as a half point or a half tick towards instinct level. I don't want it to be a full level, but for statuses, but you know, a half a point's good"). Putting a status on an enemy (a knockback, a burn, a slow, a poison, a glitch, a stun) earns **half an Instinct tick**; two statuses make one tick. *Open (the agent's reading, to confirm): whether every status counts or only ones named; whether a status on one of your own (a heal, a shield) counts; whether one action that attacks AND inflicts a status earns both its combo count and the half tick (the page's "no duplicate ticks for one action" rule).*
5. **Mismatched energy: the page's rule stands** ("Keep the new idea with Notion"): §6.2.3.
6. **Hand growth: the page's rule stands** ("keep the new idea. Supersede the old idea"): §6.2.8 and §6.2.9; §6.1.12 is superseded.
7. **The half tick, settled** (2026-12-04: "every status should count. No good statuses shouldn't count. Good call. And yes, number 3, yes, you should get that. You get that half tick"): **every harmful status** put on an enemy earns half a tick; **a good status on one of your own** (a heal, a shield) earns nothing; **an attack that counts for an element's combo and also inflicts a status earns both**: its combo count and the half tick. *This narrows the page's "no duplicate ticks" rule to one action never earning twice for the same thing.*
8. **Tactic cards cost energy** (2026-12-04: "Another clear distinction is the fact that the tactic cards, or whatever we're going to call them, cost energy. So give them arbitrary energy costs"). Every card of the deck has an energy cost, paid by the follower it is played on. *Narrows the page's "optional" cost (§6.2.1, §6.2.4). The costs are the agent's, provisional, in `INSTINCT-BATTLES.md` §2.6.*
9. **A SHUFFLE card** (2026-12-04: "There's also a shuffle card. Whenever all the tactic cards have been used, it costs 0 energy"). *The agent's reading, to confirm: once every tactic card of the deck has been drawn and played, a SHUFFLE card comes to the hand; it costs no energy, and playing it puts the used cards back into the deck. Open: whether it takes a move; whether it is the only way the used cards come back (today the discards are shuffled back on their own, `DEALT-CARDS.md` §4.1); whether energy cards are shuffled back with them.*
10. **SHUFFLE takes effect next turn** (2026-12-04, of the agent's reading of the SHUFFLE card: "Yeah, your cards will be replaced next turn"). *The agent's reading: playing SHUFFLE puts the used cards back into the deck, and the next turn's hand is dealt from them; nothing comes to the hand in the turn it is played.*
11. **SHUFFLE comes when the energy cards run out too** (2026-12-04: "If you run out of energy cards too, you can play the shuffle as well"). *The agent's reading: the SHUFFLE card is offered when the deck has no tactic cards left to draw OR no energy cards left to draw; played, it brings back the used cards of both kinds (the energy cards drawn and lapsed or spent; §6.3.9's third open point is answered: yes, energy cards come back).*

### 6.4 The owner's answers, asked one by one (2026-12-04; the questions of `INSTINCT-BATTLES.md` §11)
1. **Build nothing yet:** "Keep planning, build nothing yet" (of the six-step order and starting step 1).
2. **Moves a turn:** "One action per follower": each follower can be given one order a turn (an attack, a MOVE or a BLOCK), in any order; placing energy is free.
3. **Primary attacks have no elemental damage unless a Mage's, or a card gives it:** "A new idea towards this primary attacks do not have elemental damage unless it's a mage or it has an equipped or a tactic card that allows it." Then, asked what matching energy strengthens: "Its Secondary and Ultimate only."
4. **The Ultimate's cost varies by form, 5 to 9.**
5. **A held attack whose target is gone:** "Retarget the nearest enemy in reach, else lose it" (its energy refunded).
6. **Evolving:** "Level 8, and no element before": an unevolved follower has no element and no colour until a card is spent at level 8 or above.
7. **An Instinct upgrade is a bigger hand:** "each upgrade adds one card drawn a turn", of the kind chosen.
8. **Instinct never goes down:** "No, it only climbs."
9. **Between battles everything resets:** "All reset; every battle starts fresh": Instinct 0, the hand 2, no energy on followers.
10. **SHUFFLE costs an action and is the only way back:** "Costs an action, the only way back."
11. **Card costs:** "Generic costs, and a few cheap cards may be free": a class card is paid with any energy; small cards (FOCUS, REDRAW) may cost 0.
12. **Packs hold 8 cards: 4 energy + 4 tactic.**
13. **The worn equip family is called STYLE cards** (THORNS, FLANKER, LUCKY DRAW and the rest; "tactic card" is the deck's card alone from here).
14. **The cube acts once a turn, like a follower, its own cards free:** SHOOT, SMASH, HEALING SERUM and the Conduit cards cost no energy; played out first, as now.
15. **Archetype combos** (2026-12-04: "the idea you had about the style cards, and you mentioned like flanker and gambler, and those sort of things should stack up. Like if you use 2 in a row, it's a combo, and any more after that it'll be more of a combo. And we need more of those classes for cards"). *The agent's reading, to confirm:* cards of one archetype (the page's Trickster, Stalwart Bulwark; the STYLE cards' rewards, flanking, gambling) played in a row in one turn combo as same-element actions do: two make a combo, each more makes it bigger. **More archetypes are wanted.** Open: what a combo pays (an Instinct tick as the element combos do, a bonus effect of the archetype, or both).
16. **Cards the owner wants** (2026-12-04, of the brainstorm sheet `design/battle/cards-brainstorm-1.png`):
    - **SURGE cards:** "some surge cards that will increase the amount of energy on followers or give you an extra energy next turn."
    - **REPOSITION cards:** "some that reposition all followers, or switch them around, and those will be like a flux energy, a flux card too": Flux's element cards.
    - **Cards that are both an energy card and a tactic card:** "I have an idea for cards that are both energy cards and tactic cards."
    - **No heal cards for now:** "I have an idea for some healing cards, but maybe not right now. No heal cards right now." *The sheet's WARDEN archetype (MEND, CLEANSE, RESTORE, STAND FIRM) and RALLY's place are set aside until then.*
    - **Search cards, for Mages:** "some cards maybe that mages can use that'll allow you to search the deck for a tactic card. Or an energy card."
17. **An energy-and-tactic card is a real energy card with a rider** (2026-12-04, of the second sheet's reading: "Yes, a real energy card with a rider"): one energy of its element, counted as energy in packs and decks, placed for free as any energy is, and its placing sets off a small effect on the follower it lands on. The seven drafted (EMBER, LIVE WIRE, HAILSTONE, LODESTONE, RIFT SHARD, DEWDROP, SPORE) are the agent's; their riders and names provisional.
18. **SURGE cards are CHANNELER's, REPOSITION cards TRICKSTER's** (2026-12-04: "Yes, keep those under channeler and trickster"). So the archetypes in use so far: VANGUARD, CHANNELER, BULWARK (the built twelve sorted into them, the agent's, not yet confirmed), TRICKSTER; HUNTER proposed; WARDEN set aside with the heal cards.
19. **An archetype combo pays an Instinct tick, nothing more for now** (2026-12-04, of a tick plus a flavour per archetype: "Just the tick for now"). The flavours stay a proposal.
20. **Action points, and a few cards free of them** (2026-12-04: "some things should be free and not cost an action, and that should be a system in the game, is action points. And some things should, I mean, not many things, be a rare thing, but it should not cost anything to play"). The one-action-per-follower rule (§6.4.2) is to be a visible system of **action points**; playing most cards costs one; **a few, rare, cost no action point** (apart from their energy cost, which is a separate thing).
21. **FORESIGHT, SCRY and SURGE cost no action point** (2026-12-04: "Yes, those three are free of action points"). Every other card spends one.
22. **FOCUS and REDRAW cost no energy** (2026-12-04: "FOCUS and REDRAW are free of energy, yes"). They still spend an action point.
23. **Matching energy: +10% per matching energy** to the Secondary and the Ultimate (2026-12-04, asked one by one).
24. **Each form's Secondary and Ultimate costs: set in a balance pass** ("I set them in a balance pass": the agent drafts a cost per form, Secondary 1 to 3, Ultimate 5 to 9, for the owner's review).
25. **What gives a primary attack elemental damage:** "The energy cards with a rider, and a few STYLE cards": a rider (EMBER, LIVE WIRE and the rest) for a turn; one worn STYLE card per element for good.
26. **Packs at 8 cards cost double** (Pack 1 ◆100, Series 2 ◆150), and **the older equip cards are dealt among the 4 non-energy slots** with the tactic cards, by the pack's odds.
27. **Archetypes are elements** ("Can we identify those archetypes as more of elemental based like tricksters flux and then the defensive one would be core and so on it so forth like the really aggressive type would be fire"; of the full mapping offered: "Yes, that mapping"): **FIRE = VANGUARD** (aggression), **CORE = BULWARK** (defence), **FLUX = TRICKSTER** (position, disruption), **ELECTRIC = CHANNELER** (energy, surges, searching), **ICE = HUNTER** (control, the weak point), **TOXIC = BLIGHT** (statuses, wearing down), **WATER = TIDE** (pushes, washing off, the flow of the fight), **BLOSSOM = WARDEN** (healing; set aside for now). A card's element and archetype are one thing, so one combo count covers both.
28. **A second action point in a turn: "Yes, both ways":** from a rare tactic card, and at the top Instinct level (one extra action point a turn for the squad for the rest of the battle).
29. **Four more elements want archetypes** (2026-12-04: "We also need card archetypes for the rock element, the metal element, and the magnetic element. And after that, it'll be the" light element; "angelic" was said first and corrected: "I'm sorry, the light element"). **Rock, metal, magnetic, light.** *Of these only MAGNETIC exists in the design so far (electric's conversion, `CONVERSION.md` §13); rock, metal and light are new elements, not in the game. The archetypes proposed for them are in `INSTINCT-BATTLES.md` §2.3a, for the owner.*
30. **The conversions** (2026-12-04, after the agent's thoughts on what electricity becomes: "Now forget everything I said. The way it works is electricity is going to turn into magnetic, core is going to turn into metal, and then fire is going to turn into rock, and then flux will turn into light"). **ELECTRIC → MAGNETIC, CORE → METAL, FIRE → ROCK, FLUX → LIGHT.** The agent's earlier reading (light as the end of electric's line) is dropped. The conversion machine's rules are `CONVERSION.md`; this adds three lines to its one direction (electric → MAGNETIC, §13 there).
31. **The four new archetypes' names are approved** (2026-12-04: "Those four archetype names are good, keep them"): **LODESTONE** (magnetic), **FORGE** (metal), **BREAKER** (rock), **BEACON** (light).
32. **The stronger a card, the more likely its cost asks for its own element** (2026-12-04: "The way these new class cards work is the more powerful they are, the more likely they are to require a element of their archetype requirements"). A weak card is paid with any energy; a strong one asks for energy of its archetype's element. *The ladder is the agent's, provisional (`INSTINCT-BATTLES.md` §2.6).*
33. **A class card carries its archetype's element, and the hand pays for it** (2026-12-04, asked whether a class card should instead take its follower's element: "Well, the idea is to have the energy cards played from your hand"). An ice Brawler plays HEAVY BLOW by being given a fire energy card from the hand that turn; off-element energy still lapses at the turn's end (§6.2.3).
34. **The element requirement is rare, and only ever 1** (2026-12-04, of the agent's ladder: "you made those archetypes really strict. Like, I don't really want them to require the energy from the archetype unless they're really powerful. And even then it's only 1"). Only a really powerful card asks for energy of its archetype's element, and then **one**, the rest any. The ladder of §32 is cut back accordingly.
35. **The top Instinct level is 5** (2026-12-04, asked one by one): at level 5 the squad has one extra action point a turn for the rest of the battle (15 ticks; a 7-card hand by then).
36. **Two rare cards give a second action point: ADRENALINE and DOUBLE TIME** ("I like both a and b"): ADRENALINE, fire (VANGUARD), cost 3 (1 fire + 2 any); DOUBLE TIME, electric (CHANNELER), cost 3 (1 electric + 2 any); each: one follower acts twice this turn.
37. **ATTUNEMENT, one STYLE card, gives its wearer's primary the wearer's own element** ("A: one card, ATTUNEMENT"): no card per element; a follower never strikes with an element not its own on its primary.
38. **The costs table: drafted now** ("Draft it now"): each form's Secondary (1 to 3) and Ultimate (5 to 9) cost, the agent's, for the owner's review: `INSTINCT-BATTLES.md` §2.7a.
39. **The costs table is approved as drafted** (2026-12-04, of `INSTINCT-BATTLES.md` §2.7a: "Looks good"). Each form's Secondary and Ultimate cost stands until a playtest says otherwise.
40. **Worn cards for the new system** (2026-12-04, shown the list of 121 equip cards to cut from: "I want cards that were like generate 1 energy per turn, and you can move 1 extra space, or like blocking. Using a block card does damage to the enemy"). Wanted: a worn card that makes 1 energy a turn; one that adds a hex to MOVE; one whose block damages the enemy (THORNS, built, is that one). *The agent's drafts are in `INSTINCT-BATTLES.md` §5; which of the old cards go is not yet said.*
41. **Cut: the attack-speed cards, the cooldown cards and the auras** (2026-12-04: "Cut the attack speed cards, the cooldown cards, and the auras"). Decided, not yet built (a cut card leaves collections and slots and refunds ◆1,000: `js/cards.js` `EQUIP_CUT`, `SERIES-2.md`). The cards:
    - **attack speed (7, and one to confirm):** CHARGED WIRING, ARC CAPACITOR (Pack 1, electric); SPEED TRIAL, PROTOTYPE X (Crystalline); SERVO OIL, GYRO STABILIZER, OVERCLOCK CHIP (drone). *HUNTER OPTICS (drone: +10% damage and +10% attack speed) is half an attack-speed card: cut or keep, to confirm.*
    - **cooldown (4, the Technician family):** SPARE PARTS KIT, CAPACITOR BANK, FIELD MULTITOOL, DOUBLE CELL.
    - **auras (18, the Mage family):** the BAND, SIGIL and CROWN of every element.
    So 29 cards go (30 with HUNTER OPTICS): the Mage and Technician class families are empty, the drone subclass keeps one card, Crystalline four, Pack 1's electric line one (STATIC LOCK). Series 2's pool falls from 88 to 66 (its 4 non-energy slots mix tactic cards and the cards left: §6.4.26).
42. **The drafted worn cards are liked** (2026-12-04, of DYNAMO, LONG STRIDE, RIPOSTE, BATTERY, SCAVENGER, RESONANCE, REACH, SURE FOOTING, EARLY BIRD beside THORNS: "Your suggestions are good"). To design from; names and numbers still the agent's.
43. **HUNTER OPTICS stays; all the equip cards' artwork is to be updated** (2026-12-04, asked whether HUNTER OPTICS is cut: "Just change the artwork. I want to update all the artwork, and one of those cards is cool for the drones"). *The agent's reading:* HUNTER OPTICS is kept for the drones, its attack-speed half dropped (a +10% damage card), with new artwork; and **every equip card is to get new artwork** (today: a crystal, a cube, or a baked item for a few, `cardart.js`). The direction for that artwork is not yet given.
44. **The five subclass identities are approved** (2026-12-04, of `INSTINCT-BATTLES.md` §5b, SPINE-LEGGED, MOLLUSK, ELEMENTAL, DRONE, JELLY, each a passive, an Instinct hook and an energy hook: "Those are good, keep all five"). Their numbers stay provisional.
45. **Energy on a knocked-out follower is lost** (2026-12-04, asked one by one: "Lost").
46. **The Player cards are phased out** (2026-12-04, asked how their symbols should go: "Phase them out."). The 21 roles (the Gunslinger's, Technomancer's and Mutator's six each, and BLOOM's three) are cut with the attack-speed, cooldown and aura cards (§41): decided, not built; the same refund. *What a player class keeps of its roles' kits (the Technomancer's sentries, relays, lamp and shield; the Mutator's clone and serum; the Gunslinger's rounds) without the cards is open: the kits were the cards' (`UNIVERSAL-AND-PLAYER-CARDS.md`).*
47. **The Crystalline four are phased out too** (2026-12-04: "Phase them out too"): IMPACT TEST, STRESS TESTED, POWER SURGE, CORE REINFORCEMENT, with SPEED TRIAL and PROTOTYPE X already cut (§41). The Crystalline tier is empty until something new is made for it.
48. **The Notion page's prototype is a separate page or app, not in the repository** (2026-12-04: "A separate page or app, not in the repository"); where, the owner is to say.
49. **Old saves on the first load:** "Energy back to stock, a first deck made for you": energy cards in a follower's slots return to the stock; an evolved follower keeps its element; a starter deck is built from the cards owned; the cut cards refunded.
50. **The Player cards are kept for now, their artwork updated** (2026-12-04, asked what the classes keep of their kits without the cards: "Just keep it for now sorry. I think we can tie it on still up date them artwork"). *Supersedes §46:* the 21 Player cards stay, to be tied into the new system later; their symbols from the sheet (the class's symbol in the role's colour) go in with the rest. The Crystalline four (§47) stay cut unless the owner says otherwise.
51. **A primary attack's status is a chance, and cards that bend chance: a luck system** (2026-12-04: "whenever use a primary attack and it has like it says like every fourth shot inflicts the status let's make that one in four shots like a chance system and then let's have cards that influence chance or the luck system"). *As built the primary's status is already a roll, 25% a hit, each hit on its own (`js/combat.js` PRIMARY_STATUS_CHANCE; the owner, 2026-11-13, "25% chance per hit"; SUNDEW every hit, the FROST MAW half). What is new is **luck**: a thing cards can raise or bend. Drafts in `INSTINCT-BATTLES.md` §5c.*
52. **Luck is one number for the squad** (2026-12-04, asked one by one, of LUCK per follower and FORTUNE for the squad: "One squad number only"): one LUCK, the squad's, like Instinct; cards raise it.
53. **A status landed by luck earns no Instinct** ("No, lucky statuses earn nothing"): only a status the base roll would have landed earns its half tick. *The game has to tell the two apart: roll once, and if the base chance alone would have hit, the tick is earned; if only luck carried it over, no tick.*
54. **BLOCK is not always there: it comes only from cards** (2026-12-04: "We're making block not permanently accessible. It's only in cards"). A follower's own cards are its Basic, Secondary and Ultimate (§6.1.11); BLOCK is a card of the deck (as the built deal already has it, `DEALT-CARDS.md` §4.1: BLOCK ×2, MOVE always), or a guard tactic card (PERFECT BLOCK, COUNTER, COVER). *MOVE stays always there (§2.4); the wording of the old open point in `CARD-BATTLES.md` §2.83 ("always ready") is superseded.*
55. **Luck is the squad's alone** (2026-12-04: "The squad's alone"): the enemies have none; they roll their plain odds.
56. **The squad's LUCK never lowers the enemies' rolls; cards may** (2026-12-04: "No, your squad slot cannot lower enemies' rolls. I mean, if you want to make cards that do that, that's fine. I mean, if you want to tie it into the dynamic, that's fine. That's cool. Let's draft it"). LUCK is the squad's own rolls only. A card can lower an enemy's rolls as its own effect. Drafts: `INSTINCT-BATTLES.md` §5c, "Misfortune".
57. **The misfortune cards do not stack** (2026-12-04, of the drafts: "you can't stack these cards, so redesign them with that in mind"). An enemy carries one misfortune at a time: a new one replaces the old. Redrafted in `INSTINCT-BATTLES.md` §5c. *The agent reads the same for luck: the squad's LUCK is the one strongest source, not a sum: to confirm.*
58. **Luck's cards do not stack either** (2026-12-04, of the agent's reading: "Sure"): the squad's LUCK is the strongest single source, not a sum.
59. **The drafts are liked: to keep and design from** (2026-12-04: "save the idea for the misfortune cards and the brainstorm sheet, trickster, hunter, warden. All those were good. And surge and reposition, brainstorm, those were good. And the warden style cards, those were good, I think"): the misfortune cards (`INSTINCT-BATTLES.md` §5c), the first brainstorm sheet with its archetypes TRICKSTER, HUNTER and WARDEN (§5), and the SURGE and REPOSITION cards of the second sheet. As §2.9: liked, not rules; names and numbers provisional; nothing built. *The agent's reading, to confirm:* "the warden style cards" is the worn STYLE cards (already liked, §6.4.42). *Open:* WARDEN was set aside with "No heal cards right now" (§6.4.16): whether heal cards return with it.
60. **The newcomer's guide is removed** (2026-12-04: "get rid of the guide you wrote on November 30th"): `CARD-GUIDE.md` described the dealt-hand battles only and was out of date beside `INSTINCT-BATTLES.md`. Deleted; its history is in git (added in build `2026-11-17fh`).
61. **Heal cards are back; WARDEN returns as drafted** (2026-12-04, asked, of three offered: "Heal cards are back"; passed over: WARDEN without heals, still set aside). *Supersedes* §6.4.16's "No heal cards right now". Its cards are still drafts.
62. **"The warden style cards" are the worn STYLE cards** (asked: "Yes, the worn STYLE cards"). *Answers §6.4.59's reading.*
63. **LUCK resets each battle** (asked: "Resets each battle"; passed over: carries over).
64. **SHUFFLE costs an action point** (asked: "Costs an action"; passed over: free). It still costs no energy.
65. **The cube's part becomes class options unlocked by Instinct** (2026-12-04, asked what GROUND should cost the cube: "this is basically gonna be a new system. It's gonna work based on your class and each class is gonna have a few different options based on their meter and what their [...] instinct [...] you have options that are unlocked at level one [...] and then you have options that are available to you at level two [...] all the way up [...] the player gets to choose them but [...] they don't obtain them. They're always active. They're always available [...] player just chooses which ones they want beforehand").
    - Each player class has a few options at each Instinct level; they are not found or earned: all exist from the start, and **the player chooses beforehand which ones to bring**. In a battle an option is available once the squad's Instinct reaches its level.
    - *Supersedes, once designed,* the Conduit cards as built (§4.9: LINK, TRANSFER, GROUND, one a round from the start) and §3.3's eight; they stay in the game until this is built, and are material for the options.
    - **Not designed. Open:** how many options a class has at each level and how many the player brings; where they are chosen (the CARDS screen, before a run, before a battle); whether "always active" means a passive or a card the cube plays; whether using one takes the cube's action; SHOOT, SMASH and HEALING SERUM's place in it (§2.16).

