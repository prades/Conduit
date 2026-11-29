# Dealt cards: card battles with a hand, and equip cards that pay off

- **Status:** **Step 1 implemented in build `2026-11-17et`** (§4.1: the decks, the deal, the Ultimate by its meter, enemies that block); the chance cards and the equip effects designed, not built. The owner's decisions of 2026-11-28/29 are §2. Everything in §3 and §4 is the agent's proposal, for the owner to approve, change or drop. No number here is approved.
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-11-29, branch `claude/zen-cerf-3m8mq5`, over main's build `2026-11-17es`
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

## 5. Open questions
1. ~~**A recharging card and the deal**~~ *(answered 2026-11-29: "1 yes": not dealt, another in its place; §4.1)*.
2. **A Mage's charge** (`CARD-BATTLES.md` §2.55: its attacks charge a turn): unchanged under the deal?
3. **The numbers:** deck sizes and copies, the Ultimate's odds by meter, how often each enemy blocks, every card's and equip effect's strength.
4. ~~**Which chance cards and equip effects** of §3 to keep~~ *(answered 2026-11-29: the lists are liked, §2.9)*; their names and numbers.
5. **Where new equip effects live:** on the existing equip cards (Series 1, Series 2, the class families), or a new series.
6. **The hand in real-time mode** (CARD BATTLES · OFF, `CARD-BATTLES.md` §2.80): nothing changes there, or followers "draw" too.
7. **The Gunslinger's and the Mutator's own turns** (§2.66, §2.70): dealt as well?
8. **The tutorial** (it teaches neither card battles nor hands yet: `CARD-BATTLES.md` §11.34).
