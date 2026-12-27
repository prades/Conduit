# TEAM cards: the cube's cards for the whole squad (the owner, 2026-12-07)

- **Status:** **Implemented and verified** in build `2026-11-17iw` (the owner, 2026-12-07: "Build team cards"): the TEAM type, HOLD THE LINE and POWER SHARE, played from the hand in a card battle (§6). The rules and the first two cards are the owner's (three question boxes, 2026-12-07); the readings of §3 are the agent's, provisional. **Not built:** the robots' side (§5).
- **The casino's banned TEAM cards** (2026-12-19, `FACILITY-CIRCUIT.md` §0, the casino): HOUSE RULES (3: a shield on every follower that holds every hit till your next round) and CASH OUT (2: 3 energy of its element to one follower, let go on that follower) are TEAM cards too, sold at the casino's shelf and played only in The Underground. **Implemented** in build `2026-11-17lk`.
- **The ask** (the owner, 2026-12-07): "Okay, so I thought about a new type of card. It would be called like a team card, and it would affect the entire team."
- **Branch:** recorded on `claude/friendly-thompson-w581x0` over main's `2026-11-17it`; built there over main's `2026-11-17iu`.
- **Four more TEAM cards decided, not built** (the owner, 2026-12-11, vetting the Notion set: `CARD-SET-3-VETTING.md` §2): OVERCLOCK (was TAILWIND: the squad +1 speed for 2 turns; needs electric), BLAST SHIELD (was WIDE GUARD: no damage from spread hits this round), TRANSPOSE (was ALLY SWITCH: any two of yours trade hexes), FOR THE FALLEN (was SUPREME OVERLORD: the squad hits harder this round for each of yours fallen); names approved 2026-12-11 (§4 there).
- **Related docs:** `INSTINCT-BATTLES.md` §9.23 (the card types MODIFY, ACTION, ACT TWICE), §9.24 and `FIELD-SPELLS-DRAFT.md` (RESONANCE), §9.10 (the cube's options), §9.13 (the hand pays); `FACILITY-CIRCUIT.md` §4 (the robots); `OPEN-QUESTIONS.md` §2-team.

**DIRECT cards are not TEAM cards** (the owner, 2026-12-27: "TEAM stays TEAM"; `CARD-REDESIGN.md` §6.5, COLD STORAGE): a card you play directly, no follower's turn, that does not act on the team has its own category, DIRECT. It is played the way a TEAM card is (`js/cardbattle.js` `cardBattleTeam`).

## 1. The rules (the owner's answers)
1. **A TEAM card is a card type of its own**, beside MODIFY, ACTION and ACT TWICE (and RESONANCE, drafted). TEAM goes in the band across the top of the card, as the other types' names do.
2. **The cube plays it** ("The cube (you)"), never a follower.
3. **It comes from your deck** ("In your deck"): you build it into the deck, and it is dealt into your hand as tactic cards are. It is not one of the cube's class options.
4. **It works once, right away** ("Once, right away"): it does its work the moment it is played, and nothing of it lasts.
5. **It shields the team, or gives the squad energy** ("Shield the team", "Squad gets energy"). Healing and stronger attacks were offered and not chosen. Instinct was offered with energy, and the owner chose energy alone.
6. **The shield blocks the next hit** ("Block the next hit"): every follower blocks the next blow that comes at it, then its shield is gone. **The blocked blow does no damage**, as PERFECT BLOCK's first blow does ("No damage"; offered: half damage, as the game's BLOCK does).
7. **It costs energy, as tactic cards do** ("Energy, like now"), **paid by any energy cards in your hand** ("Any energy in hand"), of any element.
8. **No limit** ("No limit"): it does not use the cube's one action a round (a class option or SHUFFLE). The cube plays as many TEAM cards as the hand can pay for.

*Offered and passed over:*
- **Who plays it:** a follower; either one.
- **How long it lasts:** this round; a few turns; the whole battle.
- **What it does:** heal the team; boost attacks.
- **The cost:** extra energy; Instinct.
- **Where it comes from:** a cube class option; both.
- **The cube's action:** yes, it is the action; extra, one a round.
- **The shield:** less damage until its next turn (SHIELD WALL for everyone); shield points.
- **What pays:** its own element; the followers' energy.

## 2. How it sits with what exists
- **The cube's options** (§9.10) are paid with **power**: three points a battle, never refilled, one option a round. **TEAM cards are apart from them:** paid with the hand's energy, dealt from the deck, with no limit a round.
- **RESONANCE** lasts the whole battle. **A TEAM card is over at once.**
- **RESTORE** (a blossom ACTION card, built) heals every ally and gives each 1 energy, played by a follower as its turn. It stays as it is: TEAM is the cube's type, and healing is not one of its effects. *(Unchanged unless the owner says otherwise.)*
- **WAR CRY** (drafted, `TACTIC-SET-2-DRAFT.md` F3) is unchanged.
- **Auras over a flat squad-wide boost** (`DECISION-LOG.md`, "Universal cards as auras"): that choice was about worn cards. A TEAM card is the owner's own whole-team card, paid for each time it is played and over at once.
- **Nothing hurts the cube** in the Instinct game (§9.12), so a TEAM card's shield is on the followers only.

## 3. The agent's readings, provisional (as built)
- **When it is played:** in your round, at any time before END TURN and not while the orders play out. It is picked up from the hand and let go anywhere over the fight, as SHUFFLE is, and works at once. While it is held, every follower it would act on is lit (the auras), and the words say what letting it go does ("HOLD THE LINE · EVERY FOLLOWER SHIELDED").
- **"Every follower":** every follower of your squad still standing in the battle. Not the fallen, and not the cube.
- **How long a shield waits:** until its blow comes, or until your next round begins, whichever is first. So it covers the enemies' turn, as BLOCK lasts "until its next turn". It is also gone when the battle ends.
- **What counts as an enemy hit:** a blow with a striker who is not on your side. A poison or burn tick (it has no striker) and a hit from your own side pass by the shield and leave it standing.
- **With a follower's own guard** (BLOCK, PERFECT BLOCK, COUNTER, BASTION): **the shield takes the first enemy blow; the follower's own guard is kept for the blows after it** (it lasts until its next turn). Never both on one blow. *(Corrected at the build: this page said "the stronger counts". As built a COUNTER does not strike back at the blow the shield took.)*
- **No stacking:** a second shield on a follower that still has one adds nothing. HOLD THE LINE is refused, costing nothing, while every follower is shielded ("EVERY FOLLOWER IS SHIELDED").
- **The energy it gives is made as RESTORE makes it:** 1 energy of each follower's own element (`_cbEnMake`), kept on it. **A follower with no element gains 1 NEUTRAL** (since `2026-11-17jc`: its own element in a battle is NEUTRAL, `INSTINCT-BATTLES.md` §9.31), kept on it. *(At `iw`, before NEUTRAL, it gained none, and POWER SHARE was refused when no follower had an element, "NO FOLLOWER HAS AN ELEMENT"; every follower now has an element or NEUTRAL, so that refusal is left for a follower whose element is not one at all.)*
- **What pays:** the cost in energy cards from your hand, any element. **The cards of an element none of your followers has go first**, then the rest from the left, so the energy your squad could keep is kept. A card the hand cannot pay for waits, its tab saying how much it has ("1/3 IN HAND"; "2 FROM HAND" when it can pay: shortened in `2026-11-17jc` to fit the fan's tab).
- **"No limit" cannot loop:** the energy given goes onto the followers, never into the hand, so it cannot pay for another TEAM card.
- **A TEAM card has no element.** So it earns no Instinct (two cards of one element in a round), and the cost-3 rule (one card of its own element, §9.13) does not touch it.
- **It cannot be taken back** once played: it did its work at once, as RALLY does (§9.13).
- **In the deck** it counts as a tactic card (`tactic:<id>`). **It is got as any tactic card is:** in the packs and as a single in the card shop. It is not one of the cards a new game starts with. Its rarity follows its cost, as every tactic card's does: HOLD THE LINE (3) Precision, POWER SHARE (2) Refined.
- **Its colour** is a mint green, `#5cf2a6`: the TEAM band, the tab in the hand, the shield's mark and the floating words. **Its icon** is borrowed until one is drawn: HOLD THE LINE's is PERFECT BLOCK's, POWER SHARE's is DOUBLE CELL's (`js/cardicons.js`). The card face's type mark is three dots in a ring.
- **What you see:** each shielded follower has a shield mark on its body (in the TEAM colour), SHIELDED in its words and on its card; HOLD THE LINE floats up where a shield stops a blow. The log and the words over the fight say what was played ("YOU · HOLD THE LINE · 3 FOLLOWERS SHIELDED").

## 4. The first cards (the agent's draft, **approved as drafted**: the owner, 2026-12-07, "Keep as drafted" for each)
| # | Card | Cost | What it does |
|---|---|---|---|
| T1 | **HOLD THE LINE** | 3 | Every follower blocks the next blow that comes at it: that blow does no damage. |
| T2 | **POWER SHARE** | 2 | Every follower gains 1 energy of its own element. |

*The agent's reasons:*
- **HOLD THE LINE** is three blocks for one card, without using any follower's turn. One BLOCK on one follower costs 0 and takes that follower's turn, and PERFECT BLOCK costs 1. *(Offered: keep it at 2; the owner kept 3, with the blow stopped whole.)*
- **POWER SHARE** turns 2 energy of any element into 3, each of the right element for its follower. With a squad of three, that is one more energy than was paid. *(Offered: make it 3, an even trade; the owner kept 2.)*
- **More cards** (both effects at once, cheaper or stronger kinds): not drafted; the owner's call.

## 5. The robots (the owner's rule, `FACILITY-CIRCUIT.md` §4)
- The robots play the card battles by the player's rules. A Challenger's own options are approved but not built (§2.11), and it has no deck yet (§4 RI).
- **Not built on their side:** a Challenger plays TEAM cards for its forms from its own deck, once its deck exists (Instinct's step 4 on its side). The gap is written in `FACILITY-CIRCUIT.md` §4.

## 6. As built (`2026-11-17iw`)
- `js/decks.js`: the TEAM type (`tacticType` "team", `TACTIC_TYPE_WORDS`, `tacticTeam`); no card of its own element asked (`tacticNeedsOwn`); the cost's words ("COST 3 FROM YOUR HAND, ANY ENERGY"); the slab ("PLAYED BY YOU") and the card face ("Played by you", "Any energy in your hand", shortened in `2026-11-17jc` to fit the flat face's foot).
- `js/cardbattle.js`: the two cards in `CARD_CHANCE` (`team: true`, `teamShield`, `teamEnergy`; no role, so never a follower's chance card); `cardBattleTeam` (played by the cube, paid by `_cbTeamPay`), `_cbTeamWho`, `_cbTeamWhy`, `_cbTeamCard` (the card in YOUR column), `cardBattleTeamTell` (the words while it is held), `cardBattleTeamShield` (the blow stopped); played from the hand by a drop anywhere over the fight (`_cbDragEnd`) or by `cardBattlePlay`; the shield cleared as your round begins and when a battle starts, ends or is reset (`_cbBlockClear`); the shield's mark and SHIELDED in the words.
- `js/helpers.js` `applyDamage`: the shield is checked before a follower's own PERFECT BLOCK, COUNTER or BASTION.
- `js/cardfan.js`: the TEAM card in the fan, its face, its auras (every follower it would act on).
- `js/cardface.js` and `game.html`: the TEAM band and its colour; `js/cardicons.js`: the borrowed icons.
- **Since `2026-11-17jc`** (NEUTRAL, `INSTINCT-BATTLES.md` §9.31): POWER SHARE gives a follower with no element 1 NEUTRAL (`_cbTeamWho` and `_cbEnMake` take `energyCardOk`); the tabs "1/3 IN HAND" and "2 FROM HAND"; the card list's kind line "TEAM · PLAYED BY YOU" (it said "TACTIC · ANY FOLLOWER", `js/cards.js`).
- **Not changed:** FITS MY DECK (`OPEN-QUESTIONS.md` §2-team, 5): a TEAM card has no element and pairs with nothing, so it fits only an empty deck.
- **Tests:** `tests/cardbattle.js`, "TEAM CARDS" (four checks: the type, cost, rarity, slab and face; the hand's readiness and tab; HOLD THE LINE paid, every follower shielded, an enemy hit stopped, a tick and a friendly hit passing, refused when all are shielded, cleared at your next round, logged; POWER SHARE's energy, played twice in a round, refused when the hand cannot pay, out of your round and with no element). `tests/cardfan.js`, "TEAM CARDS in the fan" (a real browser at an old iPad's size: the TEAM band in its colour, the tab, every follower lit while it is held, played by a drop over the fight, the hand's energy spent, the marks, POWER SHARE's reasons). `tests/cardface.js` (every tactic card drawn, these two with them).

## 7. More TEAM cards (build `2026-11-17jx`, `CARD-SET-3-VETTING.md` §9)
Three of the Dec 9–10 set are TEAM cards your cube plays (the owner, 2026-12-11): **OVERCLOCK** (1, one of it electric: each follower walks 1 hex farther for 2 turns), **BLAST SHIELD** (1: this round an enemy's spread hit does nothing to them), **FOR THE FALLEN** (1: this round their attacks +25% for each of yours that has fallen). Played and paid as HOLD THE LINE is (`cardBattleTeam`, `_cbTeamPay`, which takes the electric first); each refused with its reason (`_cbTeamWhy`). TRANSPOSE (two followers trade hexes) is not built: picking two followers is open.
