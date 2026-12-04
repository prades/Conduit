# Instinct battles: a deck the player builds, energy that powers attacks, Instinct

- **Status:** **Designed in part; nothing built.** §2 holds only what the owner approved (in the conversation of 2026-12-01 and 2026-12-04 and on the Notion page of 2 to 4 December, both recorded word for word in `DEALT-CARDS.md` §6). §3's requirements and §9's build plan are the agent's reading of §2. Every number not quoted from the owner is provisional.
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-12-04 (costs, §2.6)
- **Branch/build context:** branch `claude/zen-cerf-3m8mq5`, over main's build `2026-11-17fj`
- **Related docs:** `DEALT-CARDS.md` §6 (the owner's words, every answer, the Notion page translated), `CARD-BATTLES.md` (the battles as built), `ENERGY-CARDS.md` (energy cards as built: equipped, evolving a follower, opening its attacks), `CARD-GUIDE.md` (the cards for a newcomer, as built), `COMBAT.md` §7 (physical and special damage)

## 1. Intent
The owner, 2026-12-01: "convert the card battles into a rich, new, engaging system [...] a deck that the player builds over time, and the cards in the deck obviously are the cards that show up in the card battles [...] the main focus of the planning is this new dynamic called momentum [Instinct], and also the energy cards are no longer equipable. They are used in battles to power your attacks [...] it's a shared system, so it's basically for the player to command his army more effectively."

The feel wanted: you plan a turn and watch it play out; your army picks up speed as it presses forward; what you built into your deck is what you get to play; a follower's big attacks are rationed by the energy you choose to put on it.

## 2. Approved design
The owner's rules. Each cites where it was said (`DEALT-CARDS.md` §6.1 is the conversation, §6.2 the Notion page, §6.3 the owner's answers of 2026-12-04).

### 2.1 Decks
1. The player **builds decks over time** and **can have several** (§6, §6.1.2). The deck brought to a battle is where the hand is drawn from.
2. A deck holds **energy cards** and **tactic cards** (§6.2.1). *The word "tactic card" here means the deck's cards, as on the Notion page; the equip family of `DEALT-CARDS.md` §4.4 to §4.6 is "the equip tactic cards" until the owner names it (§6.3.3).*
3. Tactic cards are of kinds (§6): some for Brawlers, some for Mages, some for Technicians; enhanced basic attacks; attacks any Brawler can use, sharing an attack type. Each has an **element** and a **class or archetype** (examples on the page: Trickster, Stalwart Bulwark), an effect, and **an energy cost** (every tactic card has one: the owner, 2026-12-04, `DEALT-CARDS.md` §6.3.8; the page had called it optional) that can mix a required element with generic energy (CRUSHING TIDE, Water: 1 Water + 1 of any; crushing damage to every enemy, a chance of knockback) (§6.2.1, §6.2.4). *(The page's "a card with no cost still has its element" is moot if every card costs; kept in case a free card is ever made.)*
4. **Booster packs hold more cards** (§6). *How many, and which packs: open.*

### 2.2 A follower's own attacks
5. Every follower always has its **Basic, Secondary and Ultimate** as its own cards; they are never in the deck (§6.1.11, §6.2.1). **Basic is free.** Secondary and Ultimate **cost energy**: a turn always has an attack.
6. **No charging** (§6.1.13, §6.3.1): "The idea of charging will just be based on if you have the energy and if you have to wait a turn to gather the energy." No attack waits a turn by itself.
7. **The Ultimate needs 7 energy** kept on the follower (§6). *Replaces the Ultimate meter of `CARD-BATTLES.md` §2.11 and the deal by its chance (`DEALT-CARDS.md` §4.1).*

### 2.3 Energy
8. **Energy cards are not equipped** (§6). They are drawn into the hand as cards and take a place in it until attached (§6.2.1).
9. **Energy is each follower's own** (§6.1.3, §6.2.2). The player **attaches an energy card to a follower of choice** during the fight; placing it costs no move (§6.1.5, proposed with the liked turn). **If none was attached that turn, the game attaches one to the highest-level creature** (§6.2.2).
10. **Only energy of the follower's own element is kept on it.** Energy of another element can pay for an attack **only in the turn it was given** and is then gone; matching energy stays and pays that follower's Secondary, Ultimate and tactic costs (§6.2.3, §6.3.5).
11. **Matching energy makes the follower's attacks stronger** (§6.1.8). Every attack is **part physical, part special** (the game already has this: `COMBAT.md` §7). *How much a matching energy adds, and to which half: open.*
12. **Evolving a follower costs an energy card**, given up for good (§6.1.1). *The level needed, and an unevolved follower's element before that: open.*

### 2.4 A turn
13. **Draw**, then **give every order**, then **the whole turn plays out on its own** in the order given, the camera on each creature as it acts (§6.1.5, §6.1.6, §6.1.7 with §6.1.9: "it will automatically play out the turn"). An attack given to a follower is **held** on it until the play-out.
14. **One gesture per order** (§6.1.9, §6.1.10): the player always chooses **a card**, never an attack from a follower's list. An attack **picks its own target**; only when more than one is in reach does the player choose. A MOVE may take its second choice, the hex.
15. **A set number of moves a turn** (§6.1.4, "Maybe have like a certain amount of moves per turn"). *How many, and what counts as one: open. Proposed with the liked turn: each creature acts once, Instinct unlocking one more.*
16. **The opening hand is 2 cards: one energy card and one tactic card**, at 0 Instinct (§6.2.9, §6.3.6).

### 2.5 Instinct
17. **Instinct is shared by the squad** and is "for the player to command his army more effectively" (§6). Its name is **Instinct** (§6.3.2).
18. **Ticks and levels:** qualifying events earn **ticks**, shown as progress at the top of the battle (1/3, 2/3); **3 ticks make 1 Instinct level**; ticks over carry on; two sets of three make two levels (§6.2.5 to §6.2.7).
19. **What earns a tick:**
    - **a follower moving closer to an enemy**: 1 tick, each follower on its own, as the move lands (§6.2.6);
    - **same-element combos**: the first two actions of one element in a turn (a follower's attack or a tactic card, from any followers) earn 1 tick; every further action of that element in the same turn earns 1 more; each element on its own; reset each turn; a card with no cost still counts for its element (§6.2.5);
    - **a harmful status put on an enemy**: **half a tick**, every harmful status (a knockback, a burn, a slow, a poison, a glitch, a stun, and every other); **a good status on your own side earns nothing**; **an attack that counts for a combo and inflicts a status earns both** (§6.3.4, §6.3.7).
    - One action never earns twice **for the same thing** (§6.2.7, narrowed by §6.3.7).
20. **A level-up is a permanent upgrade for the battle, claimed after the enemies' phase** (§6.2.8): for each level earned and not yet claimed, the player chooses an **Energy upgrade** (an energy card added for good to the squad's card pool for the battle) or a **Tactic upgrade** (a tactic card added the same way); the choice is free each time; never during the player's phase; every pending choice resolved before the next turn. Each upgrade adds to what future hands offer (§6.2.9). *Whether that is a bigger hand, a bigger pool, or both: open.*
21. **Between battles:** the upgrades last the battle; whether anything carries over is not established (§6.2.10).

### 2.5a The SHUFFLE card (the owner, 2026-12-04, `DEALT-CARDS.md` §6.3.9)
22. **A SHUFFLE card** comes once all the tactic cards have been used, **or once the energy cards have run out** (the owner, 2026-12-04: "If you run out of energy cards too, you can play the shuffle as well"); **it costs 0 energy.** Played, **the used cards come back and are dealt from next turn** (the owner, 2026-12-04: "your cards will be replaced next turn"); nothing comes to the hand in the turn it is played (the agent's reading). *The agent's reading: it puts the used cards back into the deck when played. Open (§11.13): whether it takes a move; whether it is the only way the used cards come back; energy cards come back with them (the owner's rule above, as the agent reads it).*

### 2.6 Tactic card costs (the owner: they cost energy, "give them arbitrary energy costs"; the numbers the agent's, provisional)
Paid by the follower the card is played on, from the energy on it (§2.9, §2.10). The first tactic cards are the twelve chance cards as built (`DEALT-CARDS.md` §4.2, §4.3, §4.6), folded into the deck at step 4 of §9, and the page's CRUSHING TIDE. The cost follows the card's weight: 1 for a small turn of play, 2 for a stronger blow or a guard with a twist, 3 for the biggest. The chance cards are class cards with no element yet (the page gives every tactic card an element: open, §11).

| Card | Class | Cost | Why that cost |
|---|---|---|---|
| GUARD BREAK | Brawlers | 1 | a basic hit with one twist |
| QUICK STEP | Brawlers | 1 | a basic hit after a walk |
| HEAVY BLOW | Brawlers | 2 | ×1.5 and a push |
| TAG TEAM | Brawlers | 2 | its hit and an ally's made stronger |
| FOCUS | Mages | 1 | no hit this turn |
| REDRAW | Mages | 1 | a new hand |
| ELEMENTAL SURGE | Mages | 2 | ×1.5, all elemental, at once |
| OVERCHARGE | Mages | 3 | ×2 |
| COVER | Technicians | 1 | a guard for an ally |
| PERFECT BLOCK | Technicians | 2 | a block whose first blow does nothing |
| COUNTER | Technicians | 2 | a block that hits back |
| RALLY | Technicians | 2 | two allies healed |
| CRUSHING TIDE | (Water) | 1 Water + 1 any | the page's own (§2.3) |

- A cost is generic energy unless an element is named; the page's mixed costs (an element plus generic) are for the element cards to come.
- *Open: whether a class card should also ask for its follower's element; whether any card may ever be free.*

## 3. Must-have requirements (the agent's reading of §2; observable)
- [ ] A battle starts with a hand of exactly 2 cards: 1 energy, 1 tactic; the Instinct display reads 0 ticks, level 0.
- [ ] Dropping an energy card on a follower attaches it at once and spends no move; the card leaves the hand.
- [ ] Energy of the follower's element stays on it across turns; energy of another element is gone at the turn's end whether or not it was spent.
- [ ] A follower's Secondary is playable only when its energy covers the cost; its Ultimate only at 7; its Basic always.
- [ ] Once every tactic card has been used, or every energy card, a SHUFFLE card is in the hand; it costs nothing; played, the used cards of both kinds are back in the deck and the next turn's hand is dealt from them.
- [ ] Every tactic card has a cost (§2.6); it is playable only on a follower whose energy covers it, element included.
- [ ] No attack ever waits a turn after being given (no charge).
- [ ] Giving an order never takes more than: one drag (a card onto a follower or a hex) plus, when several enemies are in reach, one tap.
- [ ] Orders are held; END TURN plays them out in the order given, the camera on each actor; then the enemies act.
- [ ] A follower that moved closer to an enemy earns 1 tick as the move lands; the display shows it.
- [ ] Two actions of one element in a turn earn 1 tick; a third earns 1 more; a different element counts on its own.
- [ ] A harmful status on an enemy earns half a tick; a heal or shield on your own earns none; an attack that both counts for a combo and inflicts a status earns both.
- [ ] 3 ticks become 1 level; 6 become 2; a seventh is 1/3 toward the next.
- [ ] After the enemies' phase, one Energy-or-Tactic choice is shown per unclaimed level, never earlier, all resolved before the next turn; the chosen card is in the squad's pool for the rest of the battle and shows up in later hands.
- [ ] Evolving a follower consumes one energy card of the chosen element from the player's stock.
- [ ] The 2D game and its tests keep working; a battle with the system off plays as today (a switch, as every step of the card battles has had).

## 4. Non-goals
- Deck-building between battles across runs (meta-progression): not established (§2.21).
- New art for tactic cards beyond the symbols already in the game (`DEALT-CARDS.md` §4.8).
- The real-time fights (`?engine=2d`, CARD BATTLES · OFF): unchanged.
- The Gunslinger's, Technomancer's and Mutator's own cards and the Conduit cards (`DEALT-CARDS.md` §4.9): how they sit in the new turn is open, not in scope of the first build.

## 5. Optional / future ideas (not approved)
- Instinct that can drop (ending a turn without attacking, a follower knocked out): the owner has not said; today's rules only climb.
- A ghost preview of a queued MOVE, and reach shown from the ghost, so a later attack can be judged (the agent's, with the play-out turn).
- A skip for the play-out's camera beats.
- Instinct's top level unlocking an extra move a turn.
- Decks saved and named on the CARDS screen; a "bring this deck" choice before a run.

## 6. Dependencies and affected systems
- **Systems:** card battles (`js/cardbattle.js`: the turn, the deal, `_cb.charge`, the Ultimate's meter and its chance; `js/cardults.js`), the chance and equip tactic cards (`js/cardbattle.js` `CARD_CHANCE`, `js/cards.js` `EQUIP_TACTICS`), energy (`js/energy.js`: `ENERGY`, `energyStock`, slots, `energyUltOpen`, `energyAltOpen`, `energyPower`), evolution (`js/evolution.js`, `ENERGY.evolveLevel`), the packs (`js/cards.js` `EQUIP_PACK`, `EQUIP_PACK2`), the CARDS screen (`js/cardsui.js`), the battle screen and its pop-up (`js/cardbattle.js` `cardBattleScreen`, `game.html` `#cbScreen`), the 3D view's battle marks and fields (`view3d/fields.js`), the status marks of `CARD-BATTLES.md` §2.88.
- **Data/saves:** the run's energy stock and each follower's energy slots (`js/facilitysave.js`); decks are new saved data; the collection (`EQUIP.key`).
- **UI/input:** a hand that mixes energy and tactic cards; dropping energy on a follower; the Instinct display; the end-of-phase upgrade choice; a deck builder.
- **Docs to change when built:** `CARD-BATTLES.md` §2.11 (the Ultimate's meter), §2.19 and §2.55 (recharge and charge), §2.87; `DEALT-CARDS.md` §4.1; `ENERGY-CARDS.md` rules 1 to 8; `CARD-GUIDE.md`; `SERIES-2.md` (the packs).

## 7. Edge cases and failure behavior
- A hand with energy of no follower's element: it can still pay a cost this turn (§2.10), or be left to lapse.
- The fallback attach (§2.9) when the highest-level creature's element does not match: the energy lapses at the turn's end; the rule still attaches it (the page's words).
- A held attack whose target is gone or pushed out of reach when its turn comes: *open; the agent proposes retarget the nearest in reach, else the attack is lost and its energy kept.*
- A follower knocked out with energy on it: its energy is lost (the agent's reading; open).
- Two level-ups in one enemy phase: two choices in a row (§2.20).
- A battle ended by RUN or by the room: pool upgrades end with it (§2.21).
- Saves from before: no decks: the player's first deck is made from the cards owned; energy slots on followers are emptied back to the stock (the agent's reading; open).

## 8. Acceptance criteria
- [ ] Every line of §3 reproducible in a scripted battle (`tests/cardbattle.js`) and seen once in a real browser.
- [ ] The soak of random battles (`tests/cardbattle.js` "THE SOAK") passes with the system on.
- [ ] Every suite passes (`node tests/run.js`).

## 9. Implementation notes: the build plan (the agent's; each step a build behind a switch)
1. **Instinct** on today's battles: ticks for moving closer, same-element combos and harmful statuses; 3 ticks a level; the display; the end-of-phase choice (with today's cards as the Energy-or-Tactic options). Felt at once; touches no deck or energy rule.
2. **The planned turn:** orders held, END TURN plays them out in the order given with the camera; one gesture per order; targets picked for you. Still with today's cards.
3. **Energy in the hand:** energy cards drawn, attached, kept or lapsing by element; Basic free, Secondary and Ultimate by cost; no charging; the Ultimate at 7. The old meter and charge removed behind the switch.
4. **The deck:** several decks, a deck builder on the CARDS screen, the battle's hand drawn from the chosen deck; the 2-card opening hand; the chance cards folded in as tactic cards.
5. **Tactic cards and packs:** the new kinds, CRUSHING TIDE first; bigger packs.
6. **Evolving by sacrifice** and the energy screens.

## 10. Verification record
| Check | Result | Evidence / notes |
|---|---|---|
| (nothing built) | Not run | |

## 11. Open questions
1. The equip tactic cards' new name (§6.3.3; offered: TRAIT, GEAR, KIT, MOD, STYLE).
2. Moves a turn: how many; what counts (a MOVE, a BLOCK, an attack; energy placed is free).
3. How much a matching energy adds, and to which half of the damage.
4. The Ultimate at 7: for every follower, or a cost per form?
5. A held attack whose target is gone (§7).
6. Evolving: the level still needed; an unevolved follower's element before it.
7. The upgrade's destination: a bigger hand, a bigger pool, or both (§2.20).
8. Instinct between battles (§2.21); whether it can drop (§5).
9. How many cards a pack holds, and in which packs the tactic cards are dealt.
10. Where the Notion page's "battle prototype" lives (not in this repository).
11. The cube's own cards and the Conduit cards in the new turn.
13. The SHUFFLE card (§2.5a): a move or free of one; the only way the used cards come back, or not.
12. The costs of §2.6 (the agent's); whether a class card also asks for its follower's element; whether any tactic card may be free.

## 12. History
- 2026-12-01: the owner's direction and first answers (`DEALT-CARDS.md` §6, §6.1).
- 2026-12-02 to 04: the Notion page, Instinct's rules in full (§6.2).
- 2026-12-04: the owner's answers to the differences (§6.3); this document written.
