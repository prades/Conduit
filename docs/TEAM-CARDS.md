# TEAM cards: the cube's cards for the whole squad (the owner, 2026-12-07)

- **Status:** **Designed** (the owner's answers, three question boxes, 2026-12-07): the rules and the first two cards approved. **Nothing built.**
- **The ask** (the owner, 2026-12-07): "Okay, so I thought about a new type of card. It would be called like a team card, and it would affect the entire team."
- **Branch:** recorded on `claude/friendly-thompson-w581x0` over main's `2026-11-17it`.
- **Related docs:** `INSTINCT-BATTLES.md` §9.23 (the card types MODIFY, ACTION, ACT TWICE), §9.24 and `FIELD-SPELLS-DRAFT.md` (RESONANCE), §9.10 (the cube's options), §9.13 (the hand pays); `FACILITY-CIRCUIT.md` §4 (the robots); `OPEN-QUESTIONS.md` §2-team.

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

## 3. The agent's readings, provisional
- **When it is played:** in your round, at any time before END TURN. It is let go anywhere over the fight, as SHUFFLE is, and works at once.
- **"Every follower":** every follower of your squad still standing in the battle. Not the fallen, and not the cube.
- **How long a shield waits:** until its blow comes, or until your next round begins, whichever is first. So it covers the enemies' turn, as BLOCK lasts "until its next turn".
- **With a follower's own guard** (BLOCK, PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK): the stronger counts for that blow, not both.
- **No stacking:** a second shield on a follower that still has one adds nothing.
- **The energy it gives is made as RESTORE makes it:** 1 energy of each follower's own element (`_cbEnMake`). A follower with no element gets none.
- **"No limit" cannot loop:** the energy given goes onto the followers, never into the hand, so it cannot pay for another TEAM card.
- **A TEAM card has no element.** So it earns no Instinct (two cards of one element in a round), and the cost-3 rule (one card of its own element, §9.13) does not touch it.
- **It cannot be taken back** once played: it did its work at once, as RALLY does (§9.13).
- **In the deck** it counts as a tactic card (`tactic:<id>`).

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
- **When TEAM cards are built,** a Challenger plays them for its forms from its own deck, once its deck exists (Instinct's step 4 on its side). Until then, the gap is written in §4.

## 6. Not built: what it would touch
- `js/decks.js`: a TEAM type (`tacticType` "team", the word in `TACTIC_TYPE_WORDS`).
- `js/cardbattle.js`: played by the cube from the hand and paid from the hand's energy; a shield on each follower; the energy made.
- The fan and the pop-up: the TEAM cards in YOUR column.
- The card face (`js/cardface.js`, `CARD-READABILITY.md`): the TEAM band and its colour.
- The shop's singles, the packs, and `FITS MY DECK` (§9.27): see §2-team.
- Tests in `tests/cardbattle.js` and `tests/deckfit.js`.
