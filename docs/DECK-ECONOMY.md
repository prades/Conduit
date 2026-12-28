# The deck economy: one deck, one hand, a discard pile

> The owner, 2026-12-25: "we should have energies in the deck, and have it to where we have a graveyard or a discard pile, and every single time energy card is used [...] or tactic card is used, it goes into the discard pile, and we have alerts. It'll tell you like when you're running low, like whenever your next hand size won't be enough [...] no shuffle cards. What you can do is you can play cards that can recycle things, or you have creatures that can recycle cards, and that's the economy."

**Status:** the base (§1 to §4) **Implemented**, build `2026-11-17vc`, branch `claude/zen-cerf-3m8mq5`; not on main until the owner says so. Recycling (§5) **is not designed yet**: an interview with the owner comes first.

## 1. The rules (the owner's answers, 2026-12-25, by question boxes)
- **One deck.** Your energy cards and tactic cards are shuffled together ("Draw it in your hand"). Some turns may bring no energy.
- **The hand (Superseded 2026-12-27 by §1b, a fresh hand every round; kept as history and as the tutorial's):** "you draw five at first, and then you draw equal to your instinct level and also you have an energy max hand size is 7". Five cards as the battle begins; each later turn as many as your Instinct level; seven at most, energy and tactic cards together. A card that does not fit stays on the deck.
- **The discard pile:** every card used goes there: a tactic card once it is played, an energy card once it is spent (while it sits on a follower it is not in the pile; energy of another element that lapses at the round's end is), and a card thrown away with DISCARD.
- **An empty deck:** "You just draw nothing". It is not a defeat: your followers move, block and use what is left.
- **No SHUFFLE card.** Nothing brings the pile back on its own.
- **The alert:** "Glowing deck + short line" (§2).
- **The Circuit's robots** play by the same rule (AGENTS.md).

## 1b. A fresh hand every round (the owner, 2026-12-27; **Implemented**, builds `2026-11-17yt` and `yu`, on main since the owner's "Push", 2026-12-27; `js/cardbattle.js` `cardBattleRefresh`, `_cbOneDraw`, `_cbHandBack`, `_cbEndStore`; `tests/freshhand.js`)
**It replaces §1's hand** (five at first, then a draw of your Instinct level into a hand you keep). The owner: "Let's make the adjustments and go to where the hand is refreshed every single round. You start off with 1 matching your instinct, and it gets refreshed every single turn round. This makes it to where freeze cards, or for the ice cards, have more playability with their freeze effect. And you should make a card that says freeze another card." By question box:
- **How many cards a round:** "Exactly your Instinct level". The first round too: no opening five. At Instinct level 1 that is a hand of one card. The hand's seven is still the most.
- **The cards you did not play:** "Back into the deck", which is shuffled. What you played is in the discard pile, as before.
- **Energy left in your hand:** "Whenever you end your turn with energy in your hand, make a little animation where the energy is sent up to your bank". Shown sparks that flew to where the bank had stood (your tile was put away as you END TURN): "make it to where the energy goes to the bank and a player tile, not nothing. It needs to visibly show, like clicking into the energy bank." **So:** as you END TURN your tile and its bank stay up; a spark of each energy's colour flies from where its card stood to its own place in the bank, and its gem clicks in there as it lands, one after another; then your tile is put away as the round plays out (`js/battleui.js` `uniBankFlyNote`, `uniBankFlyHold`, `_uniBankFly`, `_uniStore`; `js/cardfan.js` `cardFanSync`). About a second in all; a player who asked for less motion gets no spark and no wait.
- **Shuffled in, for real** (the owner, 2026-12-27, from a game on `2026-11-17zc`: "I noticed that my hand isn't refreshing every single round. It needs to shuffle in all the cards in your hand and draw to your instinct level every turn."). **A fault, fixed in build `2026-11-17zh`:** the cards put back were left on top of the deck's lists (only the pile's order of energy and tactic cards was shuffled), so the next draw gave the same cards straight back and the hand looked the same round after round. Now the cards themselves are shuffled in (`_cbHandBack`; `tests/freshhand.js`: one card of twelve put back was on top 40 times of 40, now only now and then).
- **Each card pops in from the right** (the owner, 2026-12-27: "let's make it to where each card pops in from the right side every round"; build `2026-11-17zh`): as each of your rounds begins, every card in sight comes in from the right, the leftmost first, one after another (`js/cardfan.js` `_cfBuild`, `_cfLayout`; game.html `cfDeal`). A follower's cards shown anew within a round still rise from below. The pace is the agent's.
- **A card ON ICE** is out of the hand, so the refresh leaves it: the point of the change (`CARD-REDESIGN.md` §6.5, and COLD STORAGE there).
- **The Circuit's robots** play by the same rule (`js/circuitcards.js` `_ccDraw`): a robot's energy to its bank and the rest of its hand back into its deck as its round begins, its Instinct level drawn. A robot now puts on ice the dearest card it holds when none is waiting for its time (it was: only a card whose time had not come, or that it could not pay for).

**The agent's, PROVISIONAL (to approve or change):**
- Energy the bank has no room for (it holds your Instinct level) goes back into the deck with the hand.
- A card thrown away with DISCARD is in the discard pile, and no card comes in its place: the hand is the level's, exactly.
- UPLINK, SLEIGHT and LUCKY DRAW still add 1 to the hand; OVERDRAFT's debt still takes 1 from the next two.
- The sparks' look and timing (`UNI_FLY`).

**The tutorial, decided** (the owner, 2026-12-27, told its two battles still play by the old hand): "just keep the tutorial having 5 card hands, that's fine, or whatever it was." The Circuit tutorial's two battles keep the hand as it was (`cardBattleRefresh`).

**Still the agent's:**
- `DECK_RULE.refresh` false is the way back: the hand kept, as §1 (the tests of the piles run so: `tests/onehand.js`).

**What follows from it, for the owner to judge:** at Instinct level 1 a hand is one card, so a card that needs another card of the hand (COLD CASE, COLD STORAGE, a trade) cannot be played until level 2; with energy in the deck, a one-card hand is often one energy card. Pictures: `../design/cards/freshhand/`.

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
*(Being explored with the brands, elements and species since 2026-12-26: `CARD-REDESIGN.md`.)*
- **What returns** (the owner): "You pick, into the deck": the discard pile opens, you tap the cards, they are shuffled back into the deck.
- **Which cards:** "Both": reworking existing ones that fit (SALVAGE, ASH LEDGER) and about 4 to 6 new ones; the owner approves the list card by card first.
- **Which creatures:** "we'll do a whole interview about this later. It's not just technicians that do this."

## 5b. The energy bank as storage (the owner, 2026-12-26; **Implemented, with the uniform battle screen: the players' game since build `2026-11-17wc`**, when that screen became the game's; `?uniform` off the web; build `2026-11-17vn`, branch `claude/start-game-project-HSh7Z`, not on main)

- **Energy on a creature: free for a turn, then the bank or stuck** (the owner, 2026-12-28: "whenever an energy goes onto a follower, whether it's from harvesting something or putting an energy card on it itself, it lasts for that turn, and at that point it either goes to the bank if there's space, or it becomes locked onto the creature itself, unless some card can exchange it. It's stuck there."; by question box: energy of another element "Same as any energy"; the bank's room: "The creatures' energy first"; the energy a creature gets by itself: "Yes, all energy on a creature"; **Implemented**, build `2026-12-28k`; `js/cardbattle.js` `_cbEnSettle`, `cardBattleStuckAt`, `cardBattleLockedAt`, `cardBattleStickOn`; `tests/freshhand.js`).
  - **As your round ends,** every order played out: every energy still on one of your creatures that is not stuck goes into your bank while the bank has room, your creatures in their order. What the bank has no room for is **stuck** on that creature. Said in the log. **The creatures' energy first:** as you END TURN your hand's energy takes only the room the creatures' will not need.
  - **Not at END TURN itself** (as first built, on the branch only): the full run showed that a creature's energy must be on it while it acts. SHED drops one as it attacks, RUNNING CURRENT and the +10% of matching energy count what it holds. So "it lasts for that turn" is the whole round.
  - **A Mollusk holds** (its habit, `CARD-REDESIGN.md` §7: "energy of any element stays on it"): its energy is left where it is, neither banked nor stuck, and may still be taken by hand; its pearl forms as before.
  - **Stuck energy** cannot be taken into the bank or given to another creature; its creature spends it, after any fresher energy of that element on it. It wears the padlock FULL TANK's starting energy has. Counted anew each time a turn ends: one its creature has spent is stuck no more.
  - **Nothing lapses any more:** energy of another element is no longer lost when the round ends.
  - **Robots by the same rule,** as their round ends (`js/circuitcards.js` `circuitCardsRoundEnd`); a robot takes no stuck ICE energy off a form to hold a card on ice.
  - **Only with the bank** (the uniform battle screen, the game's); the screen before it keeps the lapse. `CARD_BATTLE.enStick = false` is the rule off.
  - **Its words** (build `2026-12-28l`; another session's note, 2026-12-28: three texts still spoke of the lapse): an energy put on a creature is no longer said to be KEPT or THIS ROUND ONLY (`cardBattleAttach`, `cardBattlePreview`; with the rule off, as before; a Mollusk's still says KEPT, since it stays on it: build `2026-12-28m`); the Technomancer's HOLD CHARGE now reads "Energy on your followers stays on them, free, when this round ends." (it was "does not lapse"), and its pop-out's three lines to match. The new words are the agent's, provisional.
  - **Not in the Circuit tutorial's two battles** (as with the fresh hand): battle 2 teaches dragging energy onto the bank, and the creatures' energy sent there as round 1 ended could fill it first, so the lesson was passed over about one run in two. Found by the full run on the merged build. The agent's, provisional.
  - **The agent's, PROVISIONAL:** "that turn" read as the round; the Mollusk left out; the order your creatures give to the bank (the squad's); FULL TANK's starting energy stays as it is; the Capacitor's "nothing lapses this once" now means nothing is settled that once.
  - **What it leaves without a use, for the owner:** THUNDERHEAD's GROUNDING ROD (it caught the first electric energy that lapsed; nothing lapses). SPARE CHANGE's energy, which went after a round, is ordinary energy now (its card says only "Put 1 NEUTRAL energy on it"). **No card exchanges a stuck energy yet.**

- **The bank is easy to hit** (the owner, 2026-12-28, from a game: "It literally just took me 17 times to take an energy from my hand and put it into my bank. You need to make that easier."; build `2026-12-28b`; `js/cardbattle.js` `_cbOverStore`, `CARD_BATTLE.storePad`). **A fault:** the bank took an energy only where the finger was let go inside its own strip, 30 points tall on the uniform screen, while the energy in hand rides above the finger; held over the bank, the finger was some 70 points under it and the drop missed. **Now** the bank's place is its strip and your tile under it, with 18 points round them, and an energy is over it when the finger or the energy in hand is there; it is lit larger with a bright rim where letting go stores it. One of your followers' tiles under the finger still takes the energy, as ever. Measured in a real browser: the finger on the bank, 70 points under it, and on your tile each stored it (before: only the first); the finger on a follower's tile, at its top edge too, gave that follower the energy.
The owner, shown the hand's energy and a bank holding the same energy: "Hold on, I think you got it backwards. So the energy bank is for storing your energy. That way you can draw more cards if there's no space in your hand." By question box:
- **Where drawn energy lands:** "In your hand, takes a slot" (ONE HAND's rule, §1, kept).
- **Storing:** "Drag card onto the bank, any time on your turn": an energy card of your hand let go on the bank is stored; a stored one can be dragged back out to your hand if there is a free slot.
- **Spending:** "Both": an energy card of your hand or a gem of the bank dragged onto a follower is given to it.
- **The bank's limit:** "Keep: your Instinct level".

**As built** (`js/cardbattle.js` `cardBattleStoreOn`, `cardBattleStore`, `cardBattleStoreIn`, `cardBattleStoreOut`, `cardBattleAttach`'s third argument, `_cbDragEnd`): the bank (`en.bank`) is apart from the hand (`en.hand`) and not counted among the hand's seven, so a stored energy frees a slot for the next draw. A full bank takes no more and says so; a full hand takes none back and says so. The log names each store and each take.
- **The robots, by the same rule** (`_cbStoreMake`, `_cbStoreBack`; `js/circuitcards.js` `_ccDraw`): before its draw a robot stores energy of its hand until the hand has room for the draw or its bank is full (its Instinct level); after the draw its bank's energy comes back while its hand has room. The log says how many it stored. The policy is the agent's, PROVISIONAL.
- **Only with the uniform battle screen** (`CARD_BATTLE.store: "uniform"`): that screen alone shows the bank (your tile's top strip, `UI-STYLE.md`), so the rule is on only there, for you and the robot alike, until the owner makes that screen the game's; `true` turns it on everywhere.
- **The bank pays too** (the owner, 2026-12-26, asked whether stored energy should pay for cards or only be given to followers: "Stored energy should be able to pay for cards too"; build `2026-11-17vo`; `js/cardbattle.js` `_cbPool`, `_cbPoolCut`, `_cbEnPlan`, `_cbEnPay`, `_cbEnRefund`, `_cbTeamPay`): a card's cost (a tactic card's, a TEAM card's, a follower's second attack, Ultimate or a Mage's basic) is paid from the hand's energy first, then the bank's, then the follower's own. An order taken back gives the bank's energy back to the bank. The words over a dragged card say how much the bank pays ("1 FROM YOUR BANK"). The order (hand, bank, the follower's) is the agent's, PROVISIONAL. **The robots' side, built** (the owner, 2026-12-26: "Close the robot gap next"; build `2026-11-17vp`; `js/circuitcards.js` `_ccPoolOf`, `_ccPoolCut`, `_ccCan`, `_ccPay`, its TEAM cards, what it saves for and what it puts on a form at its round's end): a robot's cost is paid from its hand's energy, then its bank's, then the form's own, as yours.
- **An idea, not decided** (the owner, 2026-12-26: "I think the idea is now for cards to require certain types of energy to use, and that's why you put it in your bank to save it for later, perhaps."): cards that ask for energy of a certain element, so the bank is where the right kind is kept for later. **What the game has today:** a tactic card that costs 3 or more asks that one energy of its cost be its own element (`js/decks.js` `tacticNeedsOwn`, `TACTIC_OWN_AT`; a class card, a TEAM card and a RESONANCE card ask none), and OVERCLOCK asks one electric. **Answered by question box the same day: today's rule stands.** Which cards: "Only the strong ones (as today)" (a tactic card that costs 3 or more). How much of the cost: "One of the cost (as today)". Which type: "The card's own element (as today)". When: "Finish the screen first". So nothing is built for it: the bank is where the one energy of the right element is kept for a strong card. (Passed over: every card with a cost; followers' attacks too; all or half of the cost; the follower's element; a type written on each card.)
- **A follower's energy into your bank** (the owner, 2026-12-27: "one strong mechanic would be [...] you can take any energy from your followers and put it into your bank"; asked whether a card or a rule: "A rule for everyone"; how much: "As much as the bank has room for"; build `2026-11-17yx`; `js/cardbattle.js` `cardBattleEnergyBank`; `tests/freshhand.js`): any time on your turn, an energy on one of yours, any element, goes into your bank while it has room (your Instinct level); UNDO puts it back where it was. On the screen: a gem of a follower's card dragged up onto the bank's strip, which lights while it has room (`js/battleui.js` `_uniGemHold`). A robot does it to back a card it puts on ice. **With it, the bank's ICE energy keeps cards ON ICE** (`CARD-REDESIGN.md` §6.5). **FULL TANK's starting energy is the exception:** it cannot be taken; and the cards this rule made pointless changed with it (the owner, 2026-12-28; build `2026-11-17zp`; `CARD-REDESIGN.md` §6.13).
- **Not built:** a DISCARD of a stored energy.
- **Taken back, it goes home** (build `2026-11-17wu`): energy put on a follower from the bank goes back to the bank by UNDO, the slide or RESET (RESET had sent it to the hand), or to the hand when the bank is full; energy stored or taken out this round is undone too (`INSTINCT-BATTLES.md` §9.19b).

## 6. What it replaces
Superseded on 2026-12-25, kept in the code behind `CARD_BATTLE.oneHand: false` for the older tests and the tutorial's battles: the energy bank fed by Instinct at END TURN (`INSTINCT-BATTLES.md` §9.44), the bank and the hand capped at the Instinct level (§9.46), the bank opening with 1 (§9.47), energy pulled from the deck by the followers in slot order and gone for the battle (`DICE-SPECIES-KITS.md` "Energy from the deck", the same day), and the SHUFFLE card.

## 7. Where it lives
`js/cardbattle.js` (ONE HAND: `cardBattleOneHand`, `_cbOneDraw`, `_cbDiscardOf`, `cardBattlePiles`; `DECK_RULE`), `js/circuitcards.js` (the robots), `js/cardfan.js` (`_cfPiles`, `_cfPileOpen`, `_cfLayout`), game.html (`#cbBank.piles`, `#cbPile`). Tests: `tests/onehand.js` (the rules, ten rounds in which every card of both sides is counted, the robots, both iPad sizes in a real browser). Not verified on an iPad.
