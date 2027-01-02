# Card words: one script for every card, and the card pop-out

**Status: Implemented** in build `2026-11-17us` (2026-12-25; the owner, asked whether to put the words on the cards and build the pop-out: "Yeah, but, I want a smaller pop out, that's kind of see-through [...] that can be seen in the card battle"). The script and the pop-out are the owner's yes; each card's exact words and tips are the agent's, provisional. The card face itself is `CARD-READABILITY.md` §4.

## 1. The ask (the owner, 2026-12-25)

Asked what ATTUNE does, then: "it was the wording that confused me [...] Maybe we should go through and vet all the cards for wording and see if we can't find a commonality in some sort of easy to read script that works well for all cards."

And: "when you tap the card, it makes it bigger, and then you can [...] tap away to close the card [...] You don't have to press info. We'll have it all right next to it, it'll describe some elements about the card and how the game is played and [...] why the card would be useful."

## 2. What was wrong (read: all 101 tactic cards and the 92 equip cards in play)

- **"It" means anyone.** 67 of the 101 tactic cards say "it" or "its", for the follower, the enemy or an ally. STALK: "It moves up to 2 hexes toward it. Its next basic hit on it..."
- **One idea, many forms:** ×1.5, +50%, +½; "till", "for", "this round"; a drawback with no mark on it.
- **A rule left out.** TAG TEAM's bonus and FIELD RIG's discount last this round only, unsaid. Every ACTION card uses its follower's turn; only FOCUS, KINDLE and ON A ROLL say so.
- **A rule said wrong.** SIGHTLINE says "cannot miss"; an enemy that moved can still dodge (`_cbRolls`: ACCURACY is skipped, INTELLIGENCE is not).
- **ATTUNE** says "it carries its element", which every evolved attack partly does. In the code the elemental share goes from half to three quarters (`w: 0.75`).
- **Equip cards** are shorthand in capitals ("15%: BURNING 2 TURNS").

## 3. The script

**WHEN: what it does, to whom, for how long. BUT: the catch.**

1. **When** comes first, in the lead colour: *This attack:* *This block:* *This round:* *Until its next turn:* *Each hit:* No lead: it happens at once.
2. **"It" is only ever the follower with the card.** Anyone else is named: the enemy, an ally, your followers.
3. **Start with a verb:** hit, move, gain, heal, PUSH, PULL.
4. **One way to say a number:** +50%, half, double, triple. Never ×1.5.
5. **How long** is always said: for 2 turns, this round, all battle.
6. **A drawback starts with But:**
7. Three lines at most. A status or a type of card is explained in the pop-out, not on the face.

## 4. The pop-out (`js/cardinfo.js`)

**Tap a card: it grows, with a small pane of see-through glass beside it. Tap away to close.** No info button (the owner: "We'll have it all right next to it"). 252 points wide; on the side with room; the fight stays in view behind it. A drag still plays the card; a second tap on the card closes it; a finger on the pane itself does nothing. The same pane is in the card shop, the collection and the big view.

The owner, while it was built: "it lets followers know about things that they might not know that the card provides them. Like, for instance, how brawlers [...] use their element's power, and typically, that's why Attune is good because it'll bring out the energy"; and "they'll also say like this will increase your instinct if played in conjunction with another card."

- **How it is played**, one line by its type (an attack's own card has none: its cost and ACTION are on it).
- **GOOD TO KNOW:** a rule of the game the card does not say. ATTUNE: "Brawlers hit half physical, half element. This brings out the element: three quarters of the hit, and no BLOCK stops that part."
- **INSTINCT:** what earns a step with this card, made from the rule itself (`js/cardbattle.js` ARCHETYPES, since 2026-12-28, `INSTINCT-BATTLES.md` §9.50: "ATTACK card: +1 with the attack it is on, unless that is blocked."; till then the second card or attack of one element in your round), a status new on an enemy, an enemy moved, a hit blocked. In a battle it adds, in green, which of its archetypes are earned already this round ("ATTACK is earned already this round."), or for a follower's own card the cards of its archetype in your hand ("Pairs now with FESTER.").
- **When it is good (✓) and when it is a waste (✕).**
- **One or two statuses on it, explained** (`CARD_WORDS`, one list for every card).

Each tip was read against the code; numbers come from the rules' own tables where there is one. Three rules it teaches that no card says: a BLOCK never stops element damage; a blocked attack loses the MODIFY cards on it; an ACTION card works the moment it is played, before anyone attacks.

First mock-ups: `../design/cards/wording/pop-attune.jpg`, `pop-mark.jpg`, `pairs.jpg`; as built, `built-attune.jpg`, `built-seep-tall.jpg`.

## 4b. The same out of a battle, and STACKER (2026-12-27)

**Status: Implemented** in build `2026-11-17ye`. The owner: "whenever I go look at my collection, I could tap a card and it pulls up the information like it would in a battle, about, like how you can upgrade the card and stuff. And I think it'd be cool to have a name for the cards that have the multiplicative effects."

- **What was wrong:** the collection held only the EQUIP cards. The cards of your decks were on the DECKS page alone, where a tap only said to drag.
- **The collection** (CARDS, in glass) has two buttons in the shop's words: **CARDS**, your decks' cards, first, and **EQUIP**, as it was, with its panel at the side. SHOW, SORT BY and the search work on both. The Underground's banned cards are not in it.
- **A tap on a deck card** brings it up large with the battle's pane beside it: how many you own and how many are in the deck in use, **the ways to play it** (NORMAL, CHEAP, OVERLOAD, REFILL, where the card has them), and all of §4. A tap on a way plays nothing: the card shows its price and words that way. ◀ ▶ step; a tap away or ✕ closes. The deck builder's cards and tiles do the same; dragging is as it was.
- **STACKER** (the owner's pick of four names, for "The ones that grow"): a card whose bonus is so much for each of something. A name only, no rule reads it. Twelve: HEAVY LOAD (since `2026-11-17zk`: 6% for each card in your discard pile); GOLD RUSH (since `2026-11-17zf`: 15% for each energy DUG, from either discard pile); PERENNIAL (since build `2026-11-17yw`, the first that heals: 3% health for each card that went back into your deck this battle), NEST EGG (since build `2026-11-17yk`: +25% for each energy SAVED), CHAIN REACTION, NOTHING LEFT TO LOSE, DEEP FREEZE, HIGH WATER, EXPIRATION DATE, BULK BUY, FOR THE FALLEN, and ON A ROLL (the owner, 2026-12-27: "I was thinking so. Why not"). A search for "stacker" finds them.
- **Why it is one** (the owner, 2026-12-27: "Make the reason a stacker card is a stacker card obvious by explaining its effect"; build `2026-11-17yi`): the pane has a box, WHY IT IS A STACKER: "Each enemy it knocks out adds +25% damage. There is no limit.", and bars that climb to the card's most (ON A ROLL and FOR THE FALLEN, which have none, show four and two). In a battle the steps you have reached are lit, with the bonus you would get now ("NOW 19 CARDS: +57%"). OVERLOADED shows its own numbers. Every number is the card's rule's (`js/decks.js` `TACTIC_STACKERS`, `tacticStack`; `js/cardinfo.js` `cardStackHTML`).
- **On the card** (the owner, of a label over the picture: "I don't like how the stacker's just plopped onto the card. You gotta make it look nicer than that"; of three drafts, `../design/cards/collection/stacker-draft-*.jpg`: "C, one ribbon"): STACKER, with a sign of rising bars, is the second half of the MODIFY, ACTION or TEAM ribbon. On KELVIN+CROSS's frame the ribbon's end runs with the cut corner.
- `js/cardsui.js` (`_cdCollTactics`, `_cdLook`), `js/cardinfo.js` (`cardInfoEl2`), `js/cardburn.js` (`cardWaysLookHTML`), `js/cardface.js` (`fc-tag`); `tests/cardinfo.js`. Pictures: `../design/cards/collection/`.
- The layout, sizes, colours, the box, its bars and its words are the agent's, provisional.

- **RUNNING TAB** is a STACKER whose steps are energy, not damage (2026-12-29, `CARD-REDESIGN.md` §6.17): the box says "+1 energy" and its bars +1 to +4.
- **FULL THROTTLE and TIME RELEASE** are STACKERS (2027-01-02, `CARD-REDESIGN.md` §6.18): TIME RELEASE's steps are turns of poison ("+1 turn of poison").
- **BITTER END** is a STACKER too, and every NEWPEAK card's information says STAYS FRESH (2026-12-29, `CARD-REDESIGN.md` §6.15); a card that harms its own follower says so on its face after **But:**, and in its information what the poison does to it.

## 4c. A card that grows fills up (2027-01-01; **Implemented**, build `2027-01-01ab`)
**The owner,** of three drafts (`../design/ui/next-four/3-cards-fill-up.jpg`): **"A: picture fills (Recommended)"**. It answers where the gauge lives (`OPEN-QUESTIONS.md`).
- **In your hand in a battle,** a STACKER's picture fills as high as its bonus is now, some of it behind the product and some before it, and a tab says it: +40% NOW, HEALS 12% NOW, +3 ENERGY NOW.
- **With its element's own stuff:** slime, water, rubble, shards of ice, coals, sparks, glass cells, petals, clods, steel plates. A card of no element fills with energy chips, FOR THE FALLEN with stones. NEWPEAK's cards are flat, so theirs is a flat wave behind the pyramid.
- **The same count as the card's own note** (`js/cardinfo.js` `_ciStackNow`); no rule reads it. BITTER END and BATTERING RAM count something of a creature, so they fill once one is picked. ON A ROLL starts to count when it is played, so it never fills in the hand.
- In the side stack only each card's top shows, so its picture and its tab are seen once the stack is opened.
- `js/cardfill.js`; the pictures `../img/cardfill/`, baked by `../design/cards/fills/bake.py`, then `node tools/images.js`. **The agent's, provisional:** the stuffs, the heights, the tab's words. **Tests:** `tests/cardfill.js`.

## 5. Checked, and not

- TEMPER's tip follows the dice's new start (round 3, build `2026-11-17ut`).
- `tests/cardinfo.js`: every tactic, class, equip and energy card and every form's attacks have their words, short enough for the pane; the INSTINCT line is the rule's; in a real browser, in a battle: open on a tap, whole on the screen, beside its card, see-through; closed by a tap away, a second tap, a drag, the battle's end.
- `tests/cardface.js`: every card's words on its real face, three lines at most.
- The followers' own attack cards are in the script too: every Secondary and Ultimate (`js/cardshapes.js`, `js/cardults.js`, `js/techsecond.js`, `js/groundmoves.js`). Two fixes of fact on the way: TEAM cards are paid from the **bank** (their faces said "your hand"), and BLOCK halves **physical** damage (it said damage).
- The 18 Player cards, out of play for now, say so in the pane.
- **Not changed:** any rule, cost or number. The short tags in small lists (a follower's worn card, the pickers' rows: "+5% ATTACK") are as they were.
- **Not verified:** an iPad.

## 6. Open (for the owner)

- Any card's words or tip to change.
- The pane's size and how see-through it is, on your iPad.

## 7. Every card, before and as built

#### MODIFY (43)

| Card | Before | Now |
|---|---|---|
| HEAVY BLOW | That attack: ×1.5 damage, all physical. PUSH each enemy hit 1 hex. | This attack: +50% damage, all physical. PUSH each enemy hit 1 hex. |
| GUARD BREAK | That attack: a BLOCK does not halve it, and it breaks the enemy's block. | This attack: full damage through a BLOCK, and the block is broken. |
| ELEMENTAL SURGE | That attack: its own status lands for sure on each enemy hit. | This attack: its usual status lands on every enemy hit, guaranteed. |
| PERFECT BLOCK | Its block: the first hit on it does nothing. | This block: the first hit does no damage. |
| COUNTER | Its block: it hits back the first enemy to hit it. | This block: it hits back at the first enemy to hit it. |
| TAG TEAM | After that attack: each enemy hit is TAGGED. Your next attack on it does ×1.5. | This attack: tags each enemy hit. This round: your next attack on one does +50%. |
| OVERCHARGE | That attack: ×2 damage. It gets no order next round. | This attack: double damage. But: it gets no order next round. |
| SEEP | That attack: each enemy hit is POISONED 2 turns. | This attack: each enemy hit is POISONED for 2 turns. |
| FESTER | That attack: ×1.5 damage to an enemy with any harmful status. | This attack: +50% damage to an enemy with any harmful status. |
| CORRODE | That attack: each enemy hit is SHREDDED 2 turns: hits on it do +25%. | This attack: each enemy hit is SHREDDED for 2 turns. |
| SPLASH | That attack: every enemy beside the one hit is SOAKED 2 turns. | This attack: every enemy beside the one hit is SOAKED for 2 turns. |
| RIPTIDE | That attack: PUSH each enemy hit 2 hexes; it is SOAKED 2 turns. | This attack: PUSH each enemy hit 2 hexes. Each is SOAKED for 2 turns. |
| ELEMENTAL BLOCK | Its block: the first hit does nothing, and the striker takes its status. | This block: the first hit does no damage. Its usual status hits the attacker. |
| CHARGE | That attack: ×1.5 damage if it moved this round or the last. | This attack: +50% damage if it moved this round or last round. |
| BREAKTHROUGH | That attack: PUSH the enemy 1 hex; it steps into the hex left. | This attack: PUSH the enemy 1 hex. It steps into the hex they left. |
| INFERNO LASH | That attack: all fire; each enemy hit is BURNING 2 turns. | This attack: all fire damage. Each enemy hit is BURNING for 2 turns. |
| FLASHPOINT (changed 2026-12-26: it also burns cards off their deck, `CARD-REDESIGN.md` §6.1) | On a BURNING enemy: SHREDDED 2 turns; those beside it are BURNING too. | On a BURNING enemy: SHREDDED for 2 turns. BURNING spreads beside them. |
| ATTUNE | That attack: it carries its element, any class, and counts toward its combo. | This attack: mostly its own element, so it is harder to BLOCK. |
| DISCHARGE | That attack: +½ the blow for each energy on it, each in that energy's element. | This attack: each energy on it adds half the hit, in that energy's element. |
| BACKLASH | That attack: ×2 damage if it was hit this round or the last. | This attack: double damage if an enemy hit it this round or last round. |
| FINISH | That attack: ×2 damage to an enemy under a third of its health. | This attack: double damage to an enemy under a third of its health. |
| PIERCE | That attack: ignores a BLOCK, which stays; each enemy hit is SLOWED 1 turn. | This attack: full damage through a BLOCK. Each enemy hit is SLOWED for 1 turn. |
| SHATTER | On a SLOWED enemy: ×2 damage, the slow spent, SHREDDED 2 turns. | On a SLOWED enemy: double damage, SHREDDED for 2 turns. But: the slow ends. |
| BRACE | Its block: it lasts till the end of the next round, not just its next turn. | This block: lasts until the end of next round. |
| BASTION | Its block: the first 2 hits do nothing. Strikers: SHREDDED 1 turn. | This block: the first 2 hits do no damage. Attackers: SHREDDED for 1 turn. |
| BLOOM BURST | That attack: every ally beside each enemy hit heals 10% of its health. | This attack: every ally beside each enemy hit heals 10% health. |
| RAW POWER | That attack: ×1.5 damage. It puts on no status. | This attack: +50% damage. But: it causes no status. |
| TEMPER | Its showing dice face: +0.25 until it rolls again. | The dice face it is showing: +0.25 until it rolls again. |
| HONED EDGE | That attack: ×1.5 damage if it is Slashing. | This attack: +50% damage if the attack is Slashing. |
| AFFINITY | That attack: each energy of its own element on it adds 20%, not 10%. | This attack: each energy of its element on it adds 20% damage, not 10%. |
| AMPED | That attack: +25% damage, and its next 2 basic hits too. | This attack: +25% damage. So do its next 2 basic hits. |
| HANDOFF | That attack: the nearest ally beside the enemy hits it too, its basic hit, free. | This attack: the nearest ally beside the enemy adds a free basic hit. |
| DEAD RECKONING | That attack: can't be dodged by moving. ACCURACY 85% at most. | This attack: cannot be dodged by moving. But: ACCURACY is 85% at most. |
| SHORT FUSE | That Secondary: costs 1 less. Recharge +1 round, or next Secondary +1. | This Secondary: costs 1 less. But: recharge +1 round, or its next costs +1. |
| OPEN STANCE | Its block: halves nothing. Each hit on it: +2 own energy, +1 tick. | This block: each hit on it: +2 own energy, +1 Instinct. But: it halves nothing. |
| PLANTED FEET | That attack: range +1 hex. Its next MOVE is 0 hexes. | This attack: range +1 hex. But: its next MOVE is 0 hexes. |
| EARLY BLOOM | That Ultimate: it costs 2 less energy and does 25% less damage. | This Ultimate: costs 2 less energy. But: 25% less damage. |
| MISWIRE | That attack: all energy on it counts matching, then lapses. | This attack: all energy on it counts as its element. But: all of it is lost. |
| FIELD RIG | Ally beside it: next Secondary 1 less. Its own next: 1 more. | This round: an ally's Secondary costs 1 less. But: its own next costs 1 more. |
| SIGHTLINE | Its Basic this round: range +1 hex and cannot miss. Its next MOVE is 0 hexes. | Basic hit this round: range +1 hex, only movers can dodge. But: next MOVE is 0. |
| CATCHWIRE | Its block: halves nothing; first passer beside it: its basic hit. | This block: it hits the first enemy to pass beside it. But: it halves nothing. |
| LATE BLOOM | It acts last this round. Its attack this round does +50% damage. | This round: its attack does +50% damage. But: it acts last. |
| HAIR TRIGGER | It acts first this round. Attack: 25% less damage, ACCURACY 10 lower. | This round: it acts first. But: its attack does −25%, ACCURACY −10. |

#### ACTION (34)

| Card | Before | Now |
|---|---|---|
| FOCUS | No attack this turn. Its next attack does ×2 damage and cannot miss. | Next attack: double damage and it cannot miss. |
| RALLY | Its 2 nearest allies heal 15% of their health and lose every harmful status. | Its 2 nearest allies heal 15% health and lose every harmful status. |
| COVER | Till its next turn, the next hit on an ally beside it lands on it instead. | Until its next turn: take the next hit on an ally beside it. |
| CRUSHING TIDE | Half its basic hit to each, crushing. 50% chance each: PUSH 1 hex. | Hit every enemy: half its basic hit, Crushing. 50% chance each: PUSH 1 hex. |
| LINGER | Every harmful status on it lasts 1 turn longer. | Every harmful status on the enemy lasts 1 turn longer. |
| CONTAGION | Every enemy beside it is POISONED 2 turns too. | Every enemy beside the poisoned one is POISONED for 2 turns. |
| VIRULENCE | For 3 turns, every enemy it hits is POISONED 2 turns. | Next 3 turns: each enemy it hits is POISONED for 2 turns. |
| NOXIOUS CLOUD | Every enemy in 2 hexes of it is POISONED 2 turns. | Every enemy within 2 hexes is POISONED for 2 turns. |
| UNDERTOW | PULL it 2 hexes toward this follower. | PULL the enemy 2 hexes closer. |
| WASH AWAY | Every harmful status comes off them. | It and every ally beside it lose every harmful status. |
| TIDAL SURGE | Every enemy in the line: PUSH 2 hexes, SOAKED 2 turns. | PUSH every enemy in the line 2 hexes. Each is SOAKED for 2 turns. |
| KINDLE | It gains 1 energy of its own element now. No attack this turn. | Gain 1 energy of its element. DRAW 1 card. But: it loses 10% of its health. (2027-01-02) |
| JOLT | Every enemy in 2 hexes is GLITCHED 1 turn. | Every enemy within 2 hexes is GLITCHED for 1 turn. |
| CAPACITOR | Gain 2 energy in your bank now. Its next Secondary this battle costs 1 less. | You gain 2 energy. Next Secondary this battle: costs 1 less. |
| MARK | It is SHREDDED 2 turns: every hit on it does +25%. | The enemy is SHREDDED for 2 turns. |
| STALK | It moves up to 2 hexes toward it. Its next basic hit on it by next round: +25%. | Move up to 2 hexes closer. By next round: its basic hit on that enemy does +25%. |
| SWAP | It and its nearest ally in 3 hexes trade places. | Trade places with its nearest ally within 3 hexes. |
| SMOKE STEP | It moves 2 hexes away. Till its next turn, only enemies beside it can target it. | Move 2 hexes away. Until its next turn: only enemies beside it can target it. |
| BAIT | On its next turn, that enemy goes for this follower. | The enemy's next turn: it must go for this follower. |
| VOID PULL | PULL it 2 hexes toward this follower; it is BLINDED 1 turn. | PULL the enemy 2 hexes closer. BLINDED for 1 turn. |
| PHASE SWAP | It and the enemy nearest it trade places; both are SHREDDED 1 turn. | That enemy and the one nearest trade places. Both are SHREDDED for 1 turn. |
| SHIELD WALL | Till their next turn, they take half damage. | Until their next turn: it and every ally beside it take half damage. |
| INTERCEPT | Till its next turn, the first hit on one of them lands on this follower. | Until its next turn: take the first hit on an ally within 2 hexes. |
| QUAKE | Half its basic hit to each, crushing. PUSH each 1 hex away. | Hit every enemy in 2 hexes: half its basic hit, Crushing. PUSH each 1 hex. |
| MEND | The most hurt ally in 3 hexes, itself too, heals 25% of its health. | Your most hurt follower within 3 hexes heals 15% health. (25% till 2027-01-02) |
| CLEANSE | Every harmful status comes off the ally in 3 hexes that has the most. | Your follower within 3 hexes with the most harmful statuses loses them all. |
| RESTORE | Each heals 10% of its health and gains 1 energy of its own element. | Your whole squad heals 5% health. Each gains 1 energy of its element. (10% till 2027-01-02) |
| STAND FIRM | Till its next turn, that ally cannot fall below 1 health. | Until its next turn: your most hurt follower cannot drop below 1 health. |
| ON A ROLL | No attack this turn. Each knockout: its attacks +25%, all battle. | All battle: each knockout it makes gives its attacks +25% damage. |
| REFRESH | Each ally beside it: its Secondary's cooldown ends. Ready now. | Every ally beside it can use its Secondary again now. |
| REAP THE ROT | Cleanse one enemy. +1 bank energy of its element each, max 3. | The enemy loses every harmful status. Each gives you 1 energy, up to 3. |
| ASH LEDGER | Discard a hand card, draw 2. Discarded card is gone this battle. | Discard a card from your hand, then draw 2. But: that card is gone this battle. |
| SURE THING | It attacks this turn as usual. Its next attack after that does ×3 damage. | It can still attack this turn. The attack after that: triple damage. |

#### ACT TWICE (4)

| Card | Before | Now |
|---|---|---|
| QUICK STEP | It gets two roster tiles this round, 1ST and 2ND: an order on each. | Give it 2 orders this round, not 1. |
| ADRENALINE (cut 2026-12-26) | It gets two roster tiles this round, 1ST and 2ND: an order on each. | Give it 2 orders this round, not 1. |
| DOUBLE TIME | It gets two roster tiles this round, 1ST and 2ND. The 2ND order costs no energy. | Give it 2 orders this round, not 1. The 2nd costs no energy. |
| ALL-NIGHTER | It acts twice this round. The second order costs no energy. | Give it 2 orders this round, not 1. The 2nd costs no energy. |

#### TEAM (10)

| Card | Before | Now |
|---|---|---|
| HOLD THE LINE | The next enemy hit on each does nothing. Till your next round. | Until your next round: the next hit on each follower does no damage. |
| POWER SHARE | Each gains 1 energy of its own element. | Every follower gains 1 energy of its element. |
| OVERCLOCK | Each walks 1 hex farther, for 2 turns. | For 2 turns: every follower can walk 1 hex farther. |
| BLAST SHIELD | This round, an enemy's spread hit does nothing to them. | This round: enemy spread attacks do no damage to your followers. |
| FOR THE FALLEN | This round, their attacks +25% for each of yours that has fallen. | This round: your attacks do +25% for each follower you have lost. |
| OVERDRAFT | Gain 2 bank energy now, even over cap. Next 2 bank gains: 1 less. | Gain 1 energy, even with a full hand. But: your next 2 draws are 1 card less. (2 energy till 2027-01-02) |
| PACE TRADE | Two of yours swap order places this round. Later one can still BLOCK. | This round: 2 followers swap places in the order. The later can still BLOCK. |
| SHOULDER TO SHOULDER | This round: beside an ally +25% damage; spreads on yours +25%. | This round: yours beside an ally do +25%. But: spread hits on yours do +25%. |
| HOUSE RULES | Every enemy hit on each does nothing. Till your next round. | Until your next round: enemy hits on your followers do no damage. |
| CASH OUT | Let go on one of yours: it gains 3 energy of its own element. | One follower gains 3 energy of its element. |

#### RESONANCE (10)

| Card | Before | Now |
|---|---|---|
| EMBER FORGE | Fire attacks +35%, not a Brawler's. | Both sides: fire followers' attacks do +35% damage, except Brawlers'. |
| STATIC FIELD | Every Secondary costs 1 less. | Both sides: every Secondary costs 1 less. |
| FROSTED GROUND | PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK cost 1 less. | Both sides: PERFECT BLOCK, COUNTER and ELEMENTAL BLOCK cost 1 less. |
| WARP FIELD | ACTION cards cost 1 less. | Both sides: every ACTION card costs 1 less. |
| MIASMA | Toxic tactic cards cost 1 less. | Both sides: every toxic tactic card costs 1 less. |
| GREENHOUSE | Every heal heals 35% more. | Both sides: every heal is 35% bigger. |
| RIPTIDE CURRENT | Cards that PUSH or PULL cost 1 less. | Both sides: every card that can PUSH or PULL costs 1 less. |
| CROSSCURRENT | Matching energy +20% (Secondary/Ultimate). Both bank caps −1, min 1. | Both sides: matching energy adds 20% damage. But: hands hold 1 card less. |
| THIN AIR | Both sides: every attack +15% damage. Single-target ACCURACY −10. | Both sides: attacks do +15% damage. But: single-target ACCURACY −10. |
| OPEN CIRCUIT | Both sides: bank cap +1, hand cap −1 (at least 1). | Both sides: draw 1 more card a turn. But: hands hold 1 card less. |

#### EQUIP (92)

| Card | Before | Now |
|---|---|---|
| SPEED TRIAL | ACTS EARLIER: +1 SPEED TIER | Acts one step sooner in the round. |
| PROTOTYPE X | ACTS EARLIER: +1 SPEED TIER | Acts one step sooner in the round. |
| EMBER PLATING | +5% ATTACK | +5% attack. |
| FURNACE HEART | +10% ATTACK | +10% attack. |
| CINDERBRAND | 15%: BURNING 2 TURNS | Each hit: 15% chance the enemy is BURNING for 2 turns. |
| VENOM GLAND | +5% SPECIAL ATTACK | +5% special attack. |
| CORROSIVE RESERVOIR | +10% SPECIAL ATTACK | +10% special attack. |
| MIREBLIGHT | 15%: POISONED 2 TURNS | Each hit: 15% chance the enemy is POISONED for 2 turns. |
| CHARGED WIRING | STARTS WITH 1 ENERGY | Battle start: it has 1 energy of its element. |
| ARC CAPACITOR | A KILL: +1 ENERGY | Each knockout it makes: gain 1 energy of its element. |
| STATIC LOCK | 10%: GLITCHED, LOSES AN ATTACK | Each hit: 10% chance the enemy is GLITCHED. |
| FROST LINING | +5% DEFENSE | +5% defense. |
| PERMAFROST SHELL | +10% DEFENSE | +10% defense. |
| RIME SNARE | 20%: SLOWED 1 TURN | Each hit: 20% chance the enemy is SLOWED for 1 turn. |
| FLUX CELL | +5% MAXIMUM HP | +5% max health. |
| VORTEX CORE | +10% MAXIMUM HP | +10% max health. |
| SIPHON FIELD | 15%: SIPHON | Each hit: 15% chance to heal 10% of the damage. |
| IMPACT STUDS | +5% DAMAGE DEALT, ALL ATTACKS | +5% damage, all attacks. |
| BEDROCK MATRIX | +10% DAMAGE DEALT, ALL ATTACKS | +10% damage, all attacks. |
| REPULSOR PULSE | 15%: KNOCK BACK | Each hit: 15% chance to PUSH the enemy. |
| SAP VEIN | +25% TO WHAT ITS MEND HEALS | Its MEND heals 25% more. |
| NECTAR HEART | +50% TO WHAT ITS MEND HEALS | Its MEND heals 50% more. |
| DEWBURST | 15%: DEWBURST | Each hit: 15% chance its MEND heals triple. |
| CURRENT RIDER | ONCE: A SECOND MOVE | Once a battle: after its MOVE, it gets another MOVE. |
| CRASHING WAVE | PUSHED INTO SOMETHING: CRUSHED | Pushing an enemy into anything: half its basic hit, to both, Crushing. |
| HEAT SHIELD | RESISTS FIRE (−30%) | Takes 30% less FIRE damage. |
| GROUNDING STRAP | RESISTS ELECTRIC (−30%) | Takes 30% less ELECTRIC damage. |
| INSULATED HIDE | RESISTS ICE (−30%) | Takes 30% less ICE damage. |
| PHASE ANCHOR | RESISTS FLUX (−30%) | Takes 30% less FLUX damage. |
| SHOCK PADDING | RESISTS CORE (−30%) | Takes 30% less CORE damage. |
| FILTER MASK | RESISTS TOXIC (−30%) | Takes 30% less TOXIC damage. |
| WEED BARRIER | RESISTS BLOOM (−30%) | Takes 30% less BLOOM damage. |
| SEALANT COAT | RESISTS WATER (−30%) | Takes 30% less WATER damage. |
| RUBBLE GUARD | RESISTS GROUND (−30%) | Takes 30% less GROUND damage. |
| CHITIN SCALE | +8% DEFENSE | +8% defense. |
| BARNACLE BRACER | +14% MAXIMUM HP | +14% max health. |
| PINCER CLAMP | 15%: SLOWED 1 TURN | Each hit: 15% chance the enemy is SLOWED for 1 turn. |
| TIDE SHELL | BLOCKS A HIT, AGAIN 3 TURNS ON | First hit of the battle: no damage. Ready again 3 turns later. |
| MANTLE GEL | +8% MAXIMUM HP | +8% max health. |
| NACRE PEARL | +14% DEFENSE | +14% defense. |
| SIPHON SLIME | 15%: SIPHON | Each hit: 15% chance to heal 12% of the damage. |
| REGROWTH SAC | REGAINS 2% HP A TURN | Each turn: it heals 2% health. |
| RAW SHARD | +8% SPECIAL ATTACK | +8% special attack. |
| FOCUSING PRISM | +14% SPECIAL ATTACK | +14% special attack. |
| ATTUNED CORE | 12% PER HIT: ITS ELEMENT'S STATUS | Each hit: 12% chance to cause its element's status. |
| STORM HEART | NOVA: EVERY 6TH HIT BURSTS | Every 6th hit: also bursts on enemies near the target. |
| SERVO OIL | ITS MOVE PASSES OVER OTHERS | Its MOVE can pass over others. |
| GYRO STABILIZER | +15% TO LAST ROUND'S TARGET | +15% damage to an enemy it hit last round. |
| HUNTER OPTICS | +20% TO A LONE ENEMY | +20% damage to an enemy with no other enemy beside it. |
| BURST CHIP | ONCE: ATTACKS TWICE | Once a battle: its basic hit strikes twice. |
| GEL MEMBRANE | +8% MAXIMUM HP | +8% max health. |
| STINGER TENDRIL | +14% ATTACK | +14% attack. |
| NEMATOCYST | 18%: POISONED 2 TURNS | Each hit: 18% chance the enemy is POISONED for 2 turns. |
| AMORPHOUS BODY | AFTER AN UNHIT ROUND: −40% | After a round with no hits on it: the next hit does −40%. |
| SPARE PARTS KIT | SECONDARY −1 ENERGY | Its Secondary costs 1 less. |
| CAPACITOR BANK | SECONDARY −1 ENERGY | Its Secondary costs 1 less. |
| FIELD MULTITOOL | +10% MAX HP · SECONDARY −1 ENERGY | +10% max health. Its Secondary costs 1 less. |
| DOUBLE CELL | SECONDARY, ULTIMATE −1 ENERGY | Its Secondary and Ultimate each cost 1 less. |
| CRYSTAL SPIKE TRIO | TOXIC SPIKES · 3RD ATTACK, 2 ENERGY | New attack, 2 energy: toxic spikes under 1 enemy. |
| SEARED CHARGE | FIERY CHARGE · 3RD ATTACK, 2 ENERGY | New attack, 2 energy: a fiery charge into 1 enemy. |
| VOLTAGE FIELD | ELECTRIC FIELD · 3RD ATTACK, 2 ENERGY | New attack, 2 energy: shocks every enemy within 2 hexes. |
| WRAITHFIRE | FIRE GHOST · 3RD ATTACK, 2 ENERGY | New attack, 2 energy: a fire ghost, then a blast. But: it gives 25% health. |
| RIPOSTE | BLOCK: STRIKES BACK | When it blocks a hit: it hits back, once a turn. |
| DYNAMO | +1 ENERGY EACH TURN | Each turn: gain 1 energy of its element. |
| SPLIT BOLT | ITS BASIC HIT SPLITS | Its basic hit also strikes 1 enemy beside the target, for half. |
| LEY LINE | ULTIMATE −1 ENERGY | Its Ultimate costs 1 less. |
| THORNS | BLOCK: HITS BACK 50% | When it blocks a hit: the attacker takes 50% of its attack. |
| BRACED | AFTER A BLOCK: +50% ATTACK | After it blocks a hit: its next attack does +50% damage. |
| BULWARK | BLOCK: ALLIES BESIDE −50% | While it blocks: allies beside it take 50% less damage. |
| FLANKER | FLANKING: +30% DAMAGE | +30% damage to an enemy with an ally on its far side. |
| FRONTLINER | IN FRONT: −20% DAMAGE TAKEN | 20% less damage from an enemy it is nearest to. |
| HIT AND RUN | ATTACKS, THEN STEPS BACK | After it attacks: it steps back 1 hex. |
| FOLLOW-UP | AFTER AN ALLY'S HIT: +25% | +25% damage to an enemy an ally hit this round. |
| PILE ON | +40% TO SLOWED OR STUNNED | +40% damage to a SLOWED or STUNNED enemy. |
| BERSERK | HURT: UP TO +50% DAMAGE | The less health it has, the more damage: up to +50%. |
| GLASS CANNON | +25% DAMAGE, WEAKER BLOCK | +25% damage. But: its BLOCK stops only 25%, not half. |
| GAMBLER | HITS 60% OR 160% | Each hit, by luck: 60% or 160% damage. |
| LAST STAND | LOW HEALTH: PERFECT BLOCKS | Under a third health: hits it blocks do no damage. |
| SPIKED PLATING | UP CLOSE: HITS BACK 25% | Hit from up close: the attacker takes 25% of it back. |
| LUCKY DRAW | FIRST TURN: +1 HAND | First turn: draw 1 more card. |
| SLEIGHT | +1 HAND, +1 DRAW | Each turn: draw 1 more card. Your hand holds 1 more. |
| STACKED DECK | SEE YOUR DECK'S TOP CARD | You can see the next card in your deck. |
| SECOND WIND | LOW HEALTH: A PERFECT BLOCK | First time under a third health: you get a PERFECT BLOCK. |
| FINISHER | A KILL: DRAW A CARD | Each knockout it makes: draw 1 card. |
| ENCORE | ULTIMATE −1 ENERGY | Its Ultimate costs 1 less. |
| SHOWSTOPPER | ULTIMATE −2 ENERGY | Its Ultimate costs 2 less. |
| FULL TANK | +2 ENERGY, LOCKED. HURT +10% FOR EACH | Battle start: 2 energy, locked out of your bank. But: it takes +10% damage for each energy on it. |
| SAPPER | ITS HIT ENDS AN ENEMY'S BLOCK | Its hit ends an enemy's BLOCK. |
| SHIELD BASH | BLOCK: PUSHES ENEMIES BESIDE IT | When it blocks: PUSH enemies beside it 1 hex. |
| PRESSURE SPUR | +20% PER WEAKNESS EXPLOITED | +20% damage for each weakness it hits. |
| FAULTLINE TALON | +30% PER WEAKNESS EXPLOITED | +30% damage for each weakness it hits. |
| RUPTURE FANG | +40% PER WEAKNESS EXPLOITED | +40% damage for each weakness it hits. |
