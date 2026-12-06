# The card market: prices moved by how well cards do in battle

- **Status:** **Approved as drafted (2026-12-06); implemented, not yet stamped** (on build `2026-11-17hf`'s branch; §4 below: what is built and how it is checked). Every number marked *the agent's* waits for the owner.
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

## 2b. Stage 2: the market adjusts itself better (the owner's interview, 2026-12-06, four question boxes)
Built after stage 1 (§1 to §2a). The owner's answers, with what each means:
1. **More than the result counts** ("What it did, How decisive, Who it beat"): a card's own impact in the battle, how decisive the win was, and the opponent's strength (the chess part, already in stage 1).
2. **Only effectiveness moves prices** ("Only effectiveness"; passed over: buying and selling as supply and demand, or demand later).
3. **An unused card gets cheaper** ("Unused gets cheaper"; asked what "a day" is: "it should be every instance of not being used in a battle"): **each battle a card is not used in, it loses 0.2% of its price** ("0.2% a battle"; passed over 0.5%, 1%), down to its floor (half its base value): about 350 battles unused from base to the floor. *The agent's reading:* every rated card counts, in every battle (yours and the robots' background ones).
4. **Whose battles move your market:** **yours, robots against robots, and test battles** (all three).
   - **Robots against robots:** a simulated battle **every 3 minutes of play** ("Every 3 minutes"; about 20 an hour), its result moving the robots' ratings and, once they play cards (`FACILITY-CIRCUIT.md` §4, stage C), their cards'.
   - **Test battles seed the market once** ("Once, built in"): a large automated trial run by the agent; its ratings become every new game's starting prices, run again when the cards change.
5. **A win's bump is shared half each way** ("Half each way"): half spread evenly over the cards used, half by each card's share of what the battle's cards did (damage, blocks, statuses, kills). **A loss's drop is shared evenly** ("Evenly").
6. **A decisive win counts up to 1.5×** ("Up to 1.5x"): a flawless win (the squad near full health, few rounds) moves cards up to half again as much as a narrow one. *The agent's reading for the measure:* the squad's health left and the rounds taken, provisional.
7. **The ticker** ("Price graph, Top movers, A ticker tape"): each card's price over its last battles as a small line on its INFO; the shop's biggest risers and fallers; a scrolling line of prices across the top of the card shop.

### Stage 2, the interview's second part (2026-12-06, two question boxes)
- **No per-card measuring: a broad score for the battle, shared by the cards played** (the owner: "Some cards are only for like drawing cards and stuff. I think so maybe not so personalized just a broad score across the deck"; asked which cards: "Cards played"). Every card played in a battle gets the same share of its score (the result, how decisive, the opponent's strength). *Supersedes* item 5's "half by what each card did"; item 1's "what it did" goes with it.
- **The robots' background battles are a quick roll** ("Quick roll"; passed over: a real battle played unseen): every 3 minutes two robots picked at random, the winner rolled from their ratings (the chance E of §2), no battle played.
- **Their results are news** ("In the ticker, A standings board"): "ICE CARRIER BEAT FIRE CARRIER" on the shop's ticker; **a standings board at the Circuit** ("At the Circuit"), its robots ranked by rating.
- **A new set's cards start with hype** ("Hype, then settle"; "+20%, fades"): 20% above base, the hype fading over their first 20 battles as their record takes over.

### Stage 2, the interview's third part (2026-12-06, three question boxes)
- **Bans** ("Ban or boost news"; the owner: "Let's make a tour like some cards after a while. They'll get banned if they're too powerful and that's when you can play them underground only"):
  - **The rule:** a card whose rating holds **over 1400 for 10 battles** is banned ("A rating line", "1400 for 10 battles"), announced in the ticker.
  - **Forever above ground** ("Forever"): no deck may play it in a normal battle.
  - **Underground only: a hidden Circuit in the sewers** ("A hidden Circuit", "The sewers"), a secret league of outlaw robots where banned cards are allowed. Its robots, rules and how it is found: to draft (`SEWER-DUNGEON.md`, `FACILITY-CIRCUIT.md`).
  - *Open:* "boost news" (a card announced "in demand" for a while): not yet drafted; "a tour": read as the underground league for now.
- **Buy low, sell high** ("Yes, buy low sell high"): **the sale share rises with the rating** ("Sell = price × share by rating"; "As drafted"): **10% at a rating of 1000 or below, rising evenly to 50% at 1400.** A card fresh from a pack (about 1000) still sells for 10%, so packs cannot be farmed; a hot card sells for much more. *Changes* `CARD-SHOP.md`'s flat 10%.
- **Follower ratings give breeding value** ("Breeding value"): a higher-rated form's eggs or clones are worth more, if they can be sold (not decided).

### 2c. The same market asked about in The Underground's interview (another session, 2026-12-06)
The Underground's interview (`FACILITY-CIRCUIT.md` §0) asked the owner about a card's value before this document was known to that session (the owner there: "we're going to have a new value system that is based on the card's performance over time in a market. Ticker type situation."). The owner's answers, in question boxes, and how each meets the rules above:
- **What moves a card's value: battle performance** ("Battle performance"; passed over: trading, both); **a card does well by being on the winning side** ("Being on the winning side"). *Agrees with* §1 and §2b's broad score.
- **Who trades: the game's world** ("The game's world": the robots, the contestants and The Underground's outlaws, simulated; passed over: real players online, only you); **everyone's battles count** ("Everyone's"). *Agrees with* §1.5 (each save its own market now) and §2b.4 (yours, robots against robots, test battles).
- **Prices move only while you play** (the owner: "I want more but it's only when your playing"), **a catch-up while you are away later** ("Away catch-up later"). *Agrees with* §2b.4 (every 3 minutes of play); the catch-up is new, for later.
- **You can buy and sell, in shards, at the shop** ("Buy and sell", "Shards", "The Gift Shop", the hexagon floor's, now the card shop, `CARD-SHOP.md`). *Agrees.*
- **One price per kind of card, plus a bonus for a copy with a good battle record** ("Kind price + bonus"; passed over: the same for every copy, each copy its own). *New:* §1 to §2b rate each card by kind only; a copy's own record is not kept. See §3.
- **A robot clerk runs the counter, a cheerful salesbot** ("A robot clerk", then "Cheerful salesbot"). *Conflicts* with the card shop's keeper, already chosen: THE STOCKER, a frantic robot always with too much going on (`CARD-SHOP.md` §1.8, §1a). See §3.
- **The Underground's bets draw on it:** each side's stake is drawn at random from its highest value cards, in its deck or not ("Highest non deck/deck cards at random", "Highest value cards"); the value is this market's price. And §2b's banned cards, playable "underground only", are The Underground's (`FACILITY-CIRCUIT.md` §0).

## 3. Open
- **From §2c, to settle with the owner:** the counter's keeper, THE STOCKER (frantic, `CARD-SHOP.md`) or a cheerful salesbot clerk (the same robot with a new manner, or a second robot for the market); a copy's own record and its bonus (how it is kept, what it adds, how it fits a collection of one of each equip card, `CARD-SHOP.md` §4); the away catch-up, when.
- The numbers (K 10, the bounds, 0.2% decay, 1.5× decisive) after play.
- When the robots play by your rules (`FACILITY-CIRCUIT.md` §4, stage C), their cards count too.
- Whether the cube's class's rating is shown anywhere (it is kept and moved, not shown: §4).

## 4. As built: stage 1 (2026-12-06, on build `2026-11-17hf`'s branch, not yet stamped; §2b's stage 2 not built)
- **Files:** `js/cardmarket.js` (new: the ratings, the sums, the price, the arrow's memory, the log, the save block); `js/cards.js` (`shopValue` is the price of the day, `shopBaseValue` the value before the market); `js/cardbattle.js` (`marketBattleBegin` in `_cbBegin`; the cards used, `_cbMarketUse`; the result rated in `cardBattleEnd`, `_cbMarketEnd`); `js/facilitysave.js` (the save's `market` block); `js/cardsui.js` (the shop's arrows, the prices kept as the sheet closes, the DECKS builder's line); `js/unitinfo.js` (a follower's INFO); `js/circuit.js` (the CHALLENGE? card); `game.html` (the script, the arrow's style). Checked by `tests/cardmarket.js`.
- **The keys** (the agent's): a tactic card by its deck key, `tactic:<id>` (BLOCK and the chance cards; never SHUFFLE, nobody's card); a follower's attack card by its form and kind, `atk:<form>:basic`, `atk:<form>:move:<move id>` (each second attack), `atk:<form>:ult`; a form by its evolved id, `form:<id>`, and **a follower not evolved by its element and class**, `form:base:<element>:<role>`; the cube's class `class:<id>`; a robot `robot:<id>`; a wild creature kind by its species and class, `wild:<species>:<class>` (a boss `wild:boss:<id>`). A clone in the squad is not rated (it is not a form).
- **Used** (§1.2): a tactic card as it leaves the hand to be played (placed, ordered, or BLOCK), taken off again when taken back (an order or a placed card refunded); with the old deal (no deck), a chance card as it is played. An attack card as its blow is played (basic, second, Ultimate; a charged attack when it goes off; QUICK STEP's hit), not a walk toward a target and not an Ultimate that could not go off. Each counts once a battle. A tactic attack card rides on a basic hit, so both are used.
- **The result** (§2, §2a): read as the battle ends (`cardBattleEnd`): **won** when every enemy still in it is down; **lost** when your squad (or you) is down; **RUN** logged and nothing moves; a battle ended any other way (walked away, the walk or the black only, the test chamber, the website's background) is neither rated nor logged. Your side: the squad at the battle's start (the fallen too) and the class; theirs: the robot in a Circuit battle (**its forms' kinds are not rated**, the agent's: the robot is the player), else the wild kinds of the creatures in it (a kind twice counts once in the mean). K = 10 (`CARD_MARKET.k`, the agent's, provisional). Ratings are kept to the hundredth.
- **The price:** `shopValue` = base × rating / 1000, rounded, between half and double (`CARD_MARKET.low`, `high`), for tactic cards only; equip and energy cards at base. Buying a single pays it; a sale pays 10% of it (`EQUIP_MARKET.sell`), so a card's sale moves with it. Packs and boxes are unchanged.
- **Shown:**
  - **The shop** (the counter's THE CARD SHOP and, without `?hexfloor`, the CARDS sheet's SHOP: the same cards, `_cdShopSlab`): under a card whose price moved since your last visit, a line ▲ (green) or ▼ (red) with the price and what it was ("▲ ◆162 · WAS ◆150"), in SINGLES and SELL. A visit is any time the shop is shown; the prices are kept as the sheet closes (`marketShopSeen`), so the next visit has no arrow until a price moves again. The first visit has none.
  - **A tactic card's rating and record:** on its row in the DECKS builder (where its class, cost and effect are read), "RATED 1078 · 20-0" before them (the agent's pick of the one INFO place; the fan and the shop keep the card's face as it was).
  - **An attack card's and a form's:** a follower's INFO (the roster's), its form's rating in the line under its name ("RATED 979"), and in ATTACKS a section **CARD MARKET · RATED n**: FORM, BASIC, each second attack, ULTIMATE, each with its rating and W-L.
  - **A Challenger's:** on its CHALLENGE? card ("RATED 1005 · 1-0"); there is no Circuit board yet.
- **Kept:** the save's `market` block (`v`, ratings, records, the prices last seen, the log, its count); the log holds the last 200 battles: number, time, result, the forms, the class, the robot or the wild kinds, the cards used, both sides' means, E and the move, every rating before and after. NEW GAME throws the save away, so the market starts again. A save without the block, or anything odd in it (a rating not a number, below 0 or over 100,000; a record not whole numbers), reads as 1000 and 0-0.
- **The robots** play no cards yet: `FACILITY-CIRCUIT.md` §4 (stage RI) has the gap; when they do, their cards are rated too.
- **Checked** by `tests/cardmarket.js`: the sums (an even win +5, a loss −5, an underdog's +7.5 and −2.5, a card used twice counted once, RUN nothing), the price within half and double, a sale's 10%, equip and energy unmoved, buying and selling at the day's price, the save's round trip and its 200, malformed saves at 1000, a real card battle with THE DECK won (HEAVY BLOW and the basic attack card it rode on, the three forms and the class up; the ant's kind down), a card taken back not used, RUN, a real-time fight never rated, a Circuit battle won (the robot down, no wild kind), a follower's INFO and the builder's line, and in a real browser at 1024 × 768 the shop's arrows. Seen in a real browser at 1024 × 768 (the shop, the builder, a follower's INFO, a CHALLENGE? card); not on an iPad.
- *The agent's, provisional:* the keys; a not-evolved follower rated by element and class; robots' forms not rated apart; the clone left out; that a tactic card counts as used as it is spent (an order whose battle ended before it played still counts); the one INFO place for a tactic card; the arrow's line and colours.
