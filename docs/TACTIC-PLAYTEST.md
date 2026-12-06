# Tactic cards: a playtest under the current rules

> **Status:** the playtest run and its failures **fixed in the working tree** after build `2026-11-17id` (2026-12-06), not stamped; **implemented and checked by tests** (`tests/cardbattle.js`, THE PLAYTEST), seen in a real browser at 1024×768, not yet on an iPad. The rules it plays by are `INSTINCT-BATTLES.md` §9.23 (CARD TYPES, NO ACTION POINTS); its fixes are §9.25 there.

## 1. Why

The owner, 2026-12-06, after playing: *"I liked the idea the agent had to label these cards as action or modify or resonance cards. And these cards, I don't feel like they're playing out correctly. Like for instance, if I play like a charge attack, I don't think that it actually plays out the next turn like it should. [...] I think I'm able to interrupt my own charge attack by doing a basic attack on a follower that's already charging up, therefore negating the effect. So it should be more clear that an action card takes up the entire action, and then the next, you make sure that the next turn the user is aware of the charged effect on their follower so that they can use it successfully."*

## 2. How it was played

Every tactic card a run can own (`CARD_CHANCE`, 57) and BLOCK, under the game's own switches (`CARD_BATTLE.typed` and `noPoints` on, the deck, energy and the planned turn on), in the test sandbox (`tests/domstub.js`, the helpers of `tests/cardbattle.js`: `__tc`, `__foe2`, `__playOut`), with `CARD_BATTLE.showAll` on as in the game. The squad: QUILLSTONE (a fire Brawler), THUNDERHEAD (an electric Mage), JELLY RAM (a core Brawler), each with plenty of energy of every element; one or two ants with a million health that do not attack (their blows struck by hand at the enemies' turn where a card guards); the fighters set on an open line of hexes so pushes and pulls have room. For each card: **round 1** it is placed as a player would (dropped on its follower, on an enemy, or on one of its attack cards), the same follower is then given what could cancel it (a basic hit, a MOVE, another card), the other followers are given basic hits, END TURN, the round plays out, the enemies take their turn, **round 2** begins and what the card set up is used (FOCUS: a basic hit). Damage is the follower's own on the target, against its plain basic hit in another battle of the same set-up (the first battle of a run is not used: its first hit reads higher). Five more scenarios check the rules between cards (rows marked *rule*). A playtest's harness was a scratch script; the checks that keep the fixes are in `tests/cardbattle.js`.

**Result:** 63 scenarios; **9 failed before the fixes** (4 cards, 5 rules), **all 63 pass after**.

## 3. The table

| Card | Type | Expected (the card's text) | Observed (after the fixes) | Before → after | Cause of the failure |
|---|---|---|---|---|---|
| BLOCK | ACTION | Drop it on one of yours: it braces where it stands, taking half damage until its next turn. | round 1 BLOCK ordered, a basic hit refused (BLOCK IS ITS TURN); the enemy's blow halved (338 of 676); round 2 the full blow (676) | pass → pass |  |
| HEAVY BLOW | MODIFY | Its basic hit, half as hard again, all physical. The enemy is pushed a hex away. | ×1.49 against the same all-physical hit at ×1 (×1.15 against the mixed basic hit: all physical loses the elemental part on this ant); pushed a hex; a MOVE the same round refused; nothing left next round | pass → pass |  |
| GUARD BREAK | MODIFY | Its basic hit. A block does not halve it, and the enemy's block is broken. | ×1.0; the enemy's block broken; MOVE refused; spent | pass → pass |  |
| ELEMENTAL SURGE | MODIFY | Its basic hit, half as hard again, all elemental. No charge: it goes off at once. | hit lands all elemental (×1.36 against the mixed basic hit on this ant); spent | pass → pass |  |
| PERFECT BLOCK | ACTION | A block: the first blow on it does nothing, the rest half, until its next turn. | first blow 0, then half (278 of 556); next round full | pass → pass |  |
| COUNTER | ACTION | A block: the first enemy to hit it takes its own basic hit back. | first blow half and the ant hit back; next round full | pass → pass |  |
| QUICK STEP | ACT TWICE | It acts twice this round: a second order, after its first. | two Secondaries ordered and both played out (5 blows); a third order refused | pass → pass |  |
| FOCUS | ACTION | It gathers itself: no attack this turn, and its next attack does twice the damage. | round 1: basic hit, MOVE refused; no damage; FOCUS kept (×2) into round 2; round 2 basic hit ×2.0, then spent | pass → pass |  |
| RALLY | ACTION | Its two nearest allies are healed a little (15% of their health). | the two nearest allies healed; its basic hit refused | pass → pass |  |
| TAG TEAM | MODIFY | Its basic hit. The next follower to attack this round does half as much again. | its hit ×1; the next follower ×1.5, the third ×1; on a follower FOCUSED the round before: ×3 (was ×2) | **fail** → pass | TAG TEAM's hand-off took the larger of FOCUS and TAG TEAM (`Math.max`), so a FOCUSED follower lost the half again |
| OVERCHARGE | MODIFY | Its basic hit, twice as hard, at once. Your next draw is one card short. | ×2.0; next tactic draw one short | pass → pass |  |
| COVER | ACTION | Until its next turn, the next hit on an ally beside it lands on it instead. | the ally beside it was struck: the Technician took the blow; cleared next round | pass → pass |  |
| CRUSHING TIDE | ACTION | Crushing damage, half its basic hit, to every enemy. Each has an even chance to be knocked a hex back. | both enemies hurt at once; its basic hit refused | pass → pass |  |
| SEEP | MODIFY | Its basic hit. The enemy is POISONED for 2 turns. | ×1.0; POISONED | pass → pass |  |
| FESTER | MODIFY | Its basic hit, half as hard again on an enemy with any harmful status. | ×1.5 on a SOAKED enemy | pass → pass |  |
| LINGER | ACTION | Every harmful status on one enemy lasts a turn longer. | a soak of 120 frames made 240 (a turn longer) | pass → pass |  |
| CONTAGION | ACTION | Every enemy beside a poisoned enemy is POISONED too. | the enemy beside a poisoned one POISONED | pass → pass |  |
| CORRODE | MODIFY | Its basic hit. The enemy is SHREDDED for 2 turns: every hit on it does a quarter more. | ×1.0; SHREDDED | pass → pass |  |
| VIRULENCE | ACTION | For 3 turns, every hit of the follower POISONS. | hits in rounds 2, 3, 4 poisoned, round 5 not (was rounds 2 and 3 only) | **fail** → pass | VIRULENCE is an ACTION card (its turn), but its 3 turns counted from the round it was played: only 2 hits could poison |
| NOXIOUS CLOUD | ACTION | Every enemy within 2 hexes of the follower is POISONED for 2 turns. A toxic follower's card. | both enemies within 2 hexes POISONED (a toxic follower) | pass → pass |  |
| SPLASH | MODIFY | Its basic hit. Every enemy beside the target is SOAKED. | ×1.0; the enemy beside the target SOAKED | pass → pass |  |
| UNDERTOW | ACTION | One enemy within 3 hexes is pulled 2 hexes toward it. | an enemy 3 hexes off pulled 2 hexes (3 to 1) | pass → pass |  |
| WASH AWAY | ACTION | Every harmful status is washed off it and the allies beside it. | BURNED and SOAKED washed off | pass → pass |  |
| RIPTIDE | MODIFY | Its basic hit. The enemy is pushed 2 hexes and SOAKED. | ×1.0; SOAKED and pushed 2 hexes | pass → pass |  |
| ELEMENTAL BLOCK | ACTION | A block: the first blow on it does nothing, and whoever struck it takes its element's status. The rest half, until its next turn. | first blow 0, the striker BURNED, then half; next round full | pass → pass |  |
| TIDAL SURGE | ACTION | A line of 4 hexes from it: every enemy in it is pushed 2 hexes and SOAKED. | the enemy in the line SOAKED and pushed 2 hexes | pass → pass |  |
| ADRENALINE | ACT TWICE | It acts twice this round: a second order, after its first. | two orders, both played out; a third refused | pass → pass |  |
| DOUBLE TIME | ACT TWICE | It acts twice this round: a second order, after its first, that costs no energy. | two orders, the second paid nothing | pass → pass |  |
| CHARGE | MODIFY | Its basic hit. If it moved this round or the round before, the hit does half as much again. | walk in round 1, CHARGE in round 2: ×1.5 (was ×1.0) | **fail** → pass | "If it moved this turn" can never hold when a turn is one thing (a walk or a hit, not both); CHARGE never did more |
| BREAKTHROUGH | MODIFY | Its basic hit. The enemy is pushed a hex back and the follower steps into the hex it left. | ×1.0; the enemy pushed a hex and the follower stepped into its hex (open line) | pass → pass |  |
| INFERNO LASH | MODIFY | Its basic hit, all fire. The enemy is BURNED for 2 turns. | hit lands all fire; BURNED | pass → pass |  |
| FLASHPOINT | MODIFY | Its basic hit on a BURNED enemy: every enemy beside it is BURNED too, and the enemy is SHREDDED for 2 turns. | ×1.0 against a plain hit on a BURNED enemy; the enemy beside BURNED; the target SHREDDED | pass → pass |  |
| KINDLE | ACTION | The follower gains 1 energy of its own element now, for its action point. It does not attack this turn. | +1 energy of its own element; its basic hit refused; END TURN works | pass → pass |  |
| CONDUIT | ACTION | Move up to 2 energy from this follower to an ally. | 2 energy moved to the ally with the least | pass → pass |  |
| ATTUNE | MODIFY | Its basic hit carries its element this turn (a Brawler's or a Technician's too), and counts toward its element's combo. | hit lands carrying its element; spent | pass → pass |  |
| JOLT | ACTION | Every enemy within 2 hexes of the follower is GLITCHED for 1 turn. | both enemies within 2 hexes GLITCHED | pass → pass |  |
| CAPACITOR | ACTION | Draw 2 energy cards now; the follower's next Secondary this battle costs 1 less. | 2 energy cards drawn; round 2 its Secondary costs 1 (2 listed) | pass → pass |  |
| DISCHARGE | MODIFY | Its basic hit, plus half a basic hit of elemental damage for each energy on the follower, each in that energy's own element. Half its energy is spent (rounded up). | the hit plus half a hit per energy on it; half its energy spent (19 to 5 here, with a big stock) | pass → pass |  |
| MARK | ACTION | One enemy in reach is SHREDDED for 2 turns. | SHREDDED | pass → pass |  |
| FINISH | MODIFY | Its basic hit, twice as hard on an enemy under a third of its health. | ×2.0 on an enemy at a fifth of its health | pass → pass |  |
| PIERCE | MODIFY | Its basic hit ignores a block (the block stays), and the enemy is SLOWED. | ×1.0; SLOWED | pass → pass |  |
| STALK | ACTION | The follower moves up to 2 hexes toward one enemy; its next basic hit on that enemy, this round or next, does a quarter more. | moved toward it; its basic hit refused that round (STALK IS ITS TURN); round 2 basic hit ×1.25 (was ×1.0) | **fail** → pass | STALK is an ACTION card, so no basic hit can follow it "this round"; its quarter more expired unused |
| SHATTER | MODIFY | Its basic hit on a SLOWED enemy: twice as hard, the slow is spent, and the enemy is SHREDDED for 2 turns. | ×2.0 on a SLOWED enemy; the slow spent; SHREDDED | pass → pass |  |
| SWAP | ACTION | This follower and an ally within 3 hexes trade places. | it and an ally traded hexes | pass → pass |  |
| SMOKE STEP | ACTION | The follower moves 2 hexes; until its next turn enemies more than 1 hex away cannot target it. | moved 2 hexes off; at the enemies' turn an enemy beyond 1 hex cannot target it; cleared next round | pass → pass |  |
| BAIT | ACTION | One enemy within 3 hexes goes for this follower on its next turn. | the enemy went for it on its turn | pass → pass |  |
| VOID PULL | ACTION | One enemy within 4 hexes is pulled 2 hexes toward the follower and BLINDED for 1 turn. | BLINDED (and pulled) | pass → pass |  |
| PHASE SWAP | ACTION | Two enemies within 4 hexes trade places; both are SHREDDED for 1 turn. | two enemies traded hexes; both SHREDDED | pass → pass |  |
| SHIELD WALL | ACTION | This follower and every ally beside it take half damage until their next turn. | the enemy's blow halved; next round full | pass → pass |  |
| INTERCEPT | ACTION | Until its next turn, the first hit aimed at an ally within 2 hexes lands on this follower instead (it steps in). | the blow on an ally 1 hex off landed on it; cleared next round | pass → pass |  |
| QUAKE | ACTION | Crushing damage, half its basic hit, to every enemy within 2 hexes; each is pushed a hex away. | the enemy within 2 hexes hurt and pushed a hex | pass → pass |  |
| BRACE | ACTION | A block on this follower that lasts until the end of the next round, not just its next turn. | blow halved in round 1's and round 2's enemy turns; full in round 3 | pass → pass |  |
| BASTION | ACTION | A block: the first two blows on it do nothing, and each enemy that strikes it is SHREDDED for 1 turn. | first two blows 0, the third half; the striker SHREDDED; next round full | pass → pass |  |
| MEND | ACTION | One ally within 3 hexes is healed a quarter of its health. | the hurt ally healed to 75% | pass → pass |  |
| CLEANSE | ACTION | Every harmful status is taken off one ally within 3 hexes. | the ally's BURNED and SOAKED taken off | pass → pass |  |
| RESTORE | ACTION | Every ally is healed a tenth of its health, and gains 1 energy of its own element. | every ally healed (and energy given) | pass → pass |  |
| STAND FIRM | ACTION | Until its next turn one ally cannot fall below 1 health. | a blow of twice its health left it at 1; cleared next round | pass → pass |  |
| BLOOM BURST | MODIFY | Its basic hit; every ally beside the target is healed a tenth of its health. | ×1.0; two allies beside the target healed | pass → pass |  |
| FOCUS, then a MODIFY card on its basic hit | rule | Refused: FOCUS is its whole turn; the MODIFY card would never be struck with | FOCUS then SEEP on its basic hit: refused, FOCUS IS ITS TURN, SEEP kept in the hand (was: placed and paid, then wasted at the round's end) | **fail** → pass | a MODIFY card was free to place on a follower whose turn was spent on an ACTION card, paid for, then thrown away with the round |
| A MODIFY card on its Secondary, then a basic hit | rule | Refused: the card waits on the Secondary | SEEP on its Secondary, then a basic hit: refused, SEEP IS ON ITS SECONDARY; the Secondary then taken (was: the basic hit taken, SEEP wasted) | **fail** → pass | nothing tied the follower's one order to the attack its MODIFY cards were on |
| A MODIFY card on its basic hit, then BLOCK, an ACTION card or a MOVE | rule | Refused: the card waits on the basic hit | HEAVY BLOW on its basic hit, then BLOCK, LINGER or a MOVE: each refused, HEAVY BLOW IS ON ITS BASIC HIT; the basic hit taken (was: BLOCK taken, HEAVY BLOW wasted) | **fail** → pass | as above: a block, an ACTION card or a MOVE took the turn and the MODIFY card was lost |
| An attack ordered, then an ACTION card | rule | Refused, naming its turn | a basic hit ordered, then FOCUS: refused, BASIC ATTACK IS ITS TURN (was refused as IT HAS ITS ORDER, naming nothing) | **fail** → pass | the refusal said IT HAS ITS ORDER, not what its turn was |
| FOCUS, then the next round | rule | Its plate and the banner say it is FOCUSED | FOCUS in round 1; round 2 its plate reads FOCUSED ×2 and, shown, the banner MAGE · FOCUSED: NEXT ATTACK ×2 (was: nothing on the plate or in the banner) | **fail** → pass | nothing showed a waiting effect in the next round but the pop-up's small state words |

Notes on the passes that needed a second look: **HEAVY BLOW** and **ELEMENTAL SURGE** change the hit's kind (all physical, all elemental), so against an ant their ratio to the mixed basic hit is not ×1.5; measured against the same kind of hit at ×1, HEAVY BLOW is ×1.49. **FLASHPOINT**'s hit on a BURNED enemy reads ×1.12 against a plain hit on an unburned one: a fire hit on a burned enemy is a combo of its own; against a plain hit on a burned enemy it is ×1.0, as its text says.

## 4. The fixes (each the smallest that keeps the owner's rules)

1. **An ACTION card takes the whole turn, said by name.** Already built in §9.23 (an order or a second ACTION card refused once the follower has its turn), but the refusal said only "IT HAS ITS ORDER". Now it names the turn: **"FOCUS IS ITS TURN"**, "BLOCK IS ITS TURN", "MOVE IS ITS TURN", "CHAIN LIGHTNING IS ITS TURN" (`_cbTurnSay`; an ACTION card placed is remembered on the follower for the round, `f._cbActWord`). The same line is the card's own "why" in the fan.
2. **A MODIFY card is never wasted.** A MODIFY card dropped on a follower whose turn is not an attack (an ACTION card, a block, a MOVE) is refused with that line and stays in the hand (it used to be paid for and thrown away at the round's end). And a follower carrying MODIFY cards on an attack it has not been ordered to make yet cannot be given a different last thing that round: **"SEEP IS ON ITS SECONDARY"**, **"HEAVY BLOW IS ON ITS BASIC HIT"** (`_cbModsWaiting`, `_cbLastThing`). With ADRENALINE, QUICK STEP or DOUBLE TIME its first order may be something else; its last must be the attack. Tapping the placed card still takes it back.
3. **TAG TEAM on a FOCUSED follower counts both** (×2 and half again, ×3); it was the larger of the two.
4. **VIRULENCE's three turns are the three after its card** (an ACTION card is its turn, so the round it is played does not count); it poisoned with two hits, now three (`f._cbVirAt`).
5. **CHARGE counts a walk in the round before** (its words: "If it moved this round or the round before, the hit does half as much again"; were "If it moved this turn"): with one thing a turn a follower walks in one turn and hits in the next, so "this turn" could never hold.
6. **STALK's quarter more waits for the next round's basic hit** (its words: "its next basic hit on that enemy, this round or next, does a quarter more"; were "this round"): STALK is its follower's turn, so no hit could follow it the same round.
7. **What waits on a follower is shown** (`cardBattleCharged`): on its plate in the fan, a tag under its bar, gold and breathing for an effect that waits for a later turn (**FOCUSED ×2**, **STALKING ×1.25**, **SECONDARY −1** for CAPACITOR, **VIRULENT 3**, **BRACED**), cyan for one of this round (BLOCKING, PERFECT BLOCK, COUNTER, BASTION, COVERING, INTERCEPTING, HALF DAMAGE, IN SMOKE, STANDS FIRM, +1 ORDER, the MODIFY cards on it); in the next round, when the fan shows that follower with its turn still to give, the banner says it: **"THUNDERHEAD · FOCUSED: NEXT ATTACK ×2"** (STALKING: NEXT HIT ON IT +25%; CHARGED: NEXT SECONDARY −1 ENERGY; VIRULENT: HITS POISON · 3 TURNS; BRACED: BLOCKS TILL ROUND'S END); as the attack plays out, the banner and the battle log add **· FOCUSED ×2**. On its body in the 3D view, FOCUS's gold aura was already built (`cardBattleStateMarks`, drawn by the view's battle marks); STALK waiting now shows the same aura. No new look in `view3d/statuses.js` was needed.
8. **The type bands** (MODIFY orange, ACTION gold, ACT TWICE violet, `CARD-READABILITY.md` §4.1) were already on main for every tactic card in the fan, the CARDS screen and the shop (§9.23); checked here on all 58 (`tacticType`: 20 MODIFY, 35 ACTION with BLOCK, 3 ACT TWICE; SHUFFLE none, it is nobody's). RESONANCE cards are not in the game yet (§9.24), so no band for them.

## 5. The agent's readings, to confirm (provisional)

- CHARGE's "the round before" and STALK's "this round or next": the smallest change that lets each card work at all under one thing a turn; the words on both cards changed to match.
- VIRULENCE counting three of the follower's turns after the card's.
- Refusing (not warning) where a MODIFY card would be wasted, and the line's words.
- The tags' words and colours, the prompt's words, showing the prompt only while the follower has no order yet that round.

## 6. Pictures (1024×768, a real browser, the test chamber)

Taken by a scratch script (Playwright, Chromium with software WebGL), not kept in the repository: the fan's hand with its type bands; FOCUS placed on the Mage and a basic hit refused (FOCUS IS ITS TURN); the next round, the Mage shown (its plate FOCUSED ×2, the banner MAGE · FOCUSED: NEXT ATTACK ×2, its gold aura); its basic hit playing out (MAGE · BASIC ATTACK · FOCUSED ×2).
