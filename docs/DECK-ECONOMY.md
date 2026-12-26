# The deck economy: one deck, one hand, a discard pile

> The owner, 2026-12-25: "we should have energies in the deck, and have it to where we have a graveyard or a discard pile, and every single time energy card is used [...] or tactic card is used, it goes into the discard pile, and we have alerts. It'll tell you like when you're running low, like whenever your next hand size won't be enough [...] no shuffle cards. What you can do is you can play cards that can recycle things, or you have creatures that can recycle cards, and that's the economy."

**Status:** the base (§1 to §4) **Implemented**, build `2026-11-17vc`, branch `claude/zen-cerf-3m8mq5`; not on main until the owner says so. Recycling (§5) **is not designed yet**: an interview with the owner comes first.

## 1. The rules (the owner's answers, 2026-12-25, by question boxes)
- **One deck.** Your energy cards and tactic cards are shuffled together ("Draw it in your hand"). Some turns may bring no energy.
- **The hand:** "you draw five at first, and then you draw equal to your instinct level and also you have an energy max hand size is 7". Five cards as the battle begins; each later turn as many as your Instinct level; seven at most, energy and tactic cards together. A card that does not fit stays on the deck.
- **The discard pile:** every card used goes there: a tactic card once it is played, an energy card once it is spent (while it sits on a follower it is not in the pile; energy of another element that lapses at the round's end is), and a card thrown away with DISCARD.
- **An empty deck:** "You just draw nothing". It is not a defeat: your followers move, block and use what is left.
- **No SHUFFLE card.** Nothing brings the pile back on its own.
- **The alert:** "Glowing deck + short line" (§2).
- **The Circuit's robots** play by the same rule (AGENTS.md).

## 2. On screen
By Instinct's round gauge, over your squad: YOUR DECK and YOUR DISCARD PILE with their counts, and one line above them.

| The deck | The glow | The line |
|---|---|---|
| fills your next draw | none | NEXT DRAW: 2 |
| cannot fill it | amber | RUNNING LOW · NEXT DRAW: 2 OF 4 |
| empty | red | YOUR DECK IS EMPTY · NO MORE DRAWS |

A tap on the discard pile shows its cards, each once with how many; a tap shuts it. Energy cards stand first in the hand; drag one onto a follower. The DISCARD chip is on energy cards too. With many cards the chips show only ✕ until a card is raised; on an iPad held upright a long hand stands in two rows. The robot's plate says ENERGY CARDS, HAND n/7, DECK and how many it has DISCARDED.

## 3. The agent's, PROVISIONAL (to approve or change)
- The first five hold at least 2 energy and 2 other cards (`DECK_RULE.openEnergy`, `openOther`), as the opening hand of 2026-12-19 did.
- Seven at every Instinct level. UPLINK, SLEIGHT and LUCKY DRAW still raise the hand and the draw by 1.
- Energy a card or a die MAKES (CAPACITOR, OVERDRAFT, KINDLE, a dice face) is no card: spent, it is in no pile.
- OVERDRAFT's debt: your next two draws are 1 card less (it was the bank's gain).
- CROSSCURRENT's catch: both sides' hands hold 1 less (it was the banks). OPEN CIRCUIT: both sides draw 1 more a turn, hands hold 1 less (it was: banks hold 1 more).
- ASH LEDGER can burn an energy card; its two draws are the deck's top two, whatever they are. SALVAGE throws away an energy card only when no tactic card is left.
- The look and the words of the piles.
- The Circuit tutorial's two battles, played before you pick a deck, keep the old way: Instinct's energy comes as your turn ends, into the hand.

## 4. Measured (2026-12-25)
Twelve battles against the Fire Carrier, both sides too tough to fall, a simple player who plays what it can: a deck of 25 is empty as round **8 to 12** begins (10 most often midway); the Carrier's deck of 20 at round 5 to 11. From then on neither side draws. So a fight that ends in six or seven rounds never meets the empty deck; a long one does. This was not measured with a person playing.

## 5. Recycling (owed; nothing built)
- **What returns** (the owner): "You pick, into the deck": the discard pile opens, you tap the cards, they are shuffled back into the deck.
- **Which cards:** "Both": reworking existing ones that fit (SALVAGE, ASH LEDGER) and about 4 to 6 new ones; the owner approves the list card by card first.
- **Which creatures:** "we'll do a whole interview about this later. It's not just technicians that do this."

## 6. What it replaces
Superseded on 2026-12-25, kept in the code behind `CARD_BATTLE.oneHand: false` for the older tests and the tutorial's battles: the energy bank fed by Instinct at END TURN (`INSTINCT-BATTLES.md` §9.44), the bank and the hand capped at the Instinct level (§9.46), the bank opening with 1 (§9.47), energy pulled from the deck by the followers in slot order and gone for the battle (`DICE-SPECIES-KITS.md` "Energy from the deck", the same day), and the SHUFFLE card.

## 7. Where it lives
`js/cardbattle.js` (ONE HAND: `cardBattleOneHand`, `_cbOneDraw`, `_cbDiscardOf`, `cardBattlePiles`; `DECK_RULE`), `js/circuitcards.js` (the robots), `js/cardfan.js` (`_cfPiles`, `_cfPileOpen`, `_cfLayout`), game.html (`#cbBank.piles`, `#cbPile`). Tests: `tests/onehand.js` (the rules, ten rounds in which every card of both sides is counted, the robots, both iPad sizes in a real browser). Not verified on an iPad.
