# The card market: prices moved by how well cards do in battle

- **Status:** **Approved as drafted (2026-12-06), nothing built** (the owner, 2026-12-06). Every number marked *the agent's* waits for the owner.
- **The ask** (the owner, 2026-12-06): "cards and players should [...] be logged for effectiveness. So every time a battle takes place, if a certain card is used and the battle is won, then that card gets a bump. And the same way, other way around." Asked whom it is for: "I want [it] to be an open stock market in the game, where the cards trade for more if they are effective."

## 1. Decided (two question boxes, 2026-12-06)
1. **A market in the game:** a card that wins trades for more in the card shop (`CARD-SHOP.md`); one that loses, for less ("Moves the shop price").
2. **Cards that count as used in a battle:** the **tactic cards played** and the **attacks** (each follower's attack cards: basic, second, Ultimate). Not energy cards, not worn equip cards.
3. **Players logged:** the **followers** (by form), **the cube's class**, **the Circuit's robots**.
4. **What a player's record does** (the owner: "It would be recorded, but calculated if a poor player plays the card and loses the cards. Overall rating won't go down as much, but if a poor player uses it to great effectiveness, then the cards rating will increase more"): the players' ratings weight the cards' movements. A card used by a weak side that loses drops little; used by a weak side that wins, it rises a lot (and a strong side's win moves it little).
5. **Each save its own market now, shared later** ("Own now, shared later"): built per save, its records kept so they can be sent to a shared market one day.
6. **Slow** ("Slower"): prices drift over a long game.

## 2. The draft (the agent's): ratings as in chess (Elo)
- **Everyone starts at 1000:** each card, each follower form, each cube class, each robot, and each wild creature kind (so a wild battle has an opponent rating).
- **A battle's two sides:** yours = the mean of the squad's followers' ratings and the cube's class's; theirs = the mean of the enemies' (robots, creature kinds).
- **The expected result** E = 1 / (1 + 10^((theirs − yours) / 400)); the result S = 1 for a win, 0 for a loss (RUN counts as a loss; the agent's).
- **Every rating on your side and every card used moves by K × (S − E)**; the other side's by the opposite. **K = 10** (a card used in an even battle moves 5 points, half a percent of 1000: "slower"). A weak side (E 0.25) that wins: +7.5; that loses: −2.5. A strong side (E 0.75) that wins: +2.5; that loses: −7.5.
- **A card used several times in a battle counts once.**
- **The price:** base value (`CARD-SHOP.md`: Unrefined 90 … Crystalline 650; energy cards 90, unmoved) × rating / 1000, **held between half and double** the base value. A sale pays 10% of the price of the day.
- **Shown:** each card in the shop with its price and an arrow (up, down) since the last visit; a card's INFO, its rating and record (W-L).
- **Kept:** in the save (`conduit_fp_` storage), with a log of each battle (who, what was used, the result) for a shared market later.

## 2a. Answered (2026-12-06, a question box)
- **The draft approved** ("Build as drafted"), to be built after the card shop's counter (`CARD-SHOP.md` stage 2).
- **RUN moves no ratings** ("Doesn't count"; *changes* the draft's "RUN counts as a loss").
- **Shown:** the shop's prices with an up or down arrow since your last visit; a card's rating and record (W-L) on its INFO page; each follower form's rating on its INFO page; each Challenger's rating on the Circuit board (all four ticked).

## 3. Open
- The numbers (K 10, the bounds half and double) after play.
- When the robots play by your rules (`FACILITY-CIRCUIT.md` §4, stage C), their cards count too.
