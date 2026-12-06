# The card shop (the warehouse renamed)

- **Status:** **Decided in part; stage 1 (the map) built, not yet stamped** (the owner, 2026-12-05). The shop's look and its keeper are drafts (`design/shop/shop-draft1.png`, `design/shop/shop-draft1.js`); every name, price and line marked *the agent's* waits for the owner.
- **The ask** (the owner, 2026-12-05): "the warehouse [...] the place where the mech suit Technomancer station is at. That needs to be moved to the cryo lab, or [...] the experiment lab. And now the warehouse [...] is now going to be called the card shop. And we filled the shelves with booster packs and booster boxes and displays, cutout displays for new packs and new sets. And then we have a frantic store shop owner who always seems like he's got too much going on."

## 1. Decided (question boxes, 2026-12-05)
0. **Which warehouse: the hexagon floor's** ("The hexagon floor's"; passed over: the current map's, both): the gift shop of `?hexfloor` (`FACILITY.md`, "The hexagon ground floor"; the owner, 2026-11-29: "change this into a gift shop [...] keep the shelves blank") becomes the card shop, its blank shelves filled. The current map's Warehouse (`show_room`) and its mech bay stay as they are.
1. **The mech bay moves to the Experiment Lab** (the hexagon floor's, `js/hexfloormap.js` `mech_bay`, in the shop today) ("Experiment Lab"; passed over: Cold Storage, the agent's pick). Its supply case and the mech core left near it go with it; the tutorial's Technomancer line points there (`TUTORIAL.md`).
2. **The warehouse (the hexagon floor's gift shop) becomes THE CARD SHOP**: shelves of booster packs, booster boxes, cut-out displays for new packs and sets.
3. **Selling, with no cut** ("You can also sell your cards here and you don't have to take a cut basically I want the players to be able to pick the deck that they want without much consequence with testing things out"): **a card sells for its full value** ("Its full value"; passed over: what you paid; in shards). *Supersedes,* in the shop, the market's 25% for a duplicate (`js/cards.js` `EQUIP_MARKET.share`).
4. **Any card at all can be bought as a single**, at its value ("Any card at all"; passed over: any card you have seen; the shelf only).
5. **What sells:** equip cards, tactic cards and energy cards; **a card in one of your decks must be taken out first** (all four ticked).
6. **The shop only** ("Shop only"): buying and selling move off the Cards sheet into the shop. The sheet keeps the collection, the decks, the formations and the options. *The agent's reading:* REDEEM A CODE stays on the sheet (it is not buying).
7. **Booster boxes are for sale** ("Boxes for sale"): the agent drafts what a box holds and its price.
8. **The keeper is a robot** ("A robot"), frantic, always with too much going on.

## 1a. Draft 1 answered (2026-12-05, a question box)
- **The keeper: C · THE STOCKER** ("I like the stalker the most", read as the Stocker); **the shelf and the cut-out liked** ("and the other stuff"); **the booster box's look not liked** ("I don't like the booster box"): redrawn (draft 2).
- Skipped, so still open: the box's contents and price, the money a sale pays, the market's rotating shelf.

- **Draft 2's boxes, all three approved** (2026-12-05: "Don't go crazy on designs right now, but yeah, those look good all of them"): the sealed box, the counter display and the case all stand in the shop. The box's deal, the money a sale pays and the rotating shelf were skipped again: still open, needed before stage 2 (the counter).

## 2. Drafts for the owner (the agent's)
- **The keeper, three looks** (`design/shop/shop-draft1.png`, A to C): **A · THE JUGGLER**, a can on one wheel with six arms each busy (packs, a price gun, a mug, a clipboard, a box), its eyes looking two ways, boxes stacked on its head; **B · THE TILL**, a cash register on legs, its drawer stuck open, a receipt trailing, a screen head on a bent spring neck with a sticky note, sparks from a loose panel; **C · THE STOCKER**, a boxy robot on treads bent under a tower of booster boxes, three camera eyes looking three ways, a headset, arms full of packs.
- **The shop's pieces** (D to F): a shelf of packs in rows (Pack 1 teal, Series 2 violet); a booster box, its lid up as a sign; a cardboard cut-out for a new set ("SERIES 2 · NOW IN STOCK").
- **The booster box, draft 2** (`design/shop/shop-draft2-boxes.png`): **E1 · THE SEALED BOX**, printed in the set's art, a clear wrap and a seal strip, one opened beside it; **E2 · THE COUNTER DISPLAY**, a slanted tray of packs fanned in a row before a tall header card; **E3 · THE CASE**, a six-sided case in the facility's look with a glass top showing the packs.
- **A booster box's contents:** six packs of one set for the price of five (Pack 1 ◆500, Series 2 ◆750).
- **An energy card's value:** energy cards have no rarity; the agent's: 90, an unrefined card's.
- **The money:** a single costs its value in ◇ credits or the same in ◆ shards, as the market today; a card sold pays ◇ credits.

## 2a. Stage 2, the counter: the draft (the agent's, at the owner's word, 2026-12-06: "Draft it, no credits just shards")
- **Decided: no credits, shards only** (the owner, 2026-12-06). Everything in the shop is paid in ◆ shards and every sale pays ◆ shards; ◇ credits go from the game.
- **The counter:** tap the Stocker; the card shop's sheet opens with three tabs: **PACKS** (each pack and its booster box), **SINGLES** (every card in the game, by kind and rarity, its price on it), **SELL** (your cards not in a deck, its value on each, SELL and a second tap to confirm). The Cards sheet's SHOP tab goes; REDEEM A CODE moves to the Cards sheet's collection tab.
- **The values must change** (the agent's finding): at today's values (90 to 650 by rarity) a Pack 1 at ◆100 holds about ◆982 of cards (4 energy cards at 90, the sure Precision at 250, three rolled at about 124), so selling at full value would turn every pack into ten times its price. **Draft values, in shards** (a card sells and is bought for the same): energy card 5, Unrefined 10, Refined 15, Precision 30, Prototype 60, Lustrous 100, Crystalline 150. A Pack 1's contents are then worth about ◆90 (its price ◆100), a Series 2's about ◆106 (◆150): opening packs is for the luck, and never beats its price on average. Tactic cards by their rarity (`js/decks.js` `tacticRarity`).
- **The trade-off to know:** with singles this cheap, a player who wants one card buys it rather than a pack. That is the owner's "pick the deck that they want without much consequence"; packs stay for the surprise and the set's new cards.
- **A booster box:** six packs of one set for the price of five (Pack 1 ◆500, Series 2 ◆750), opened one after another.
- **A duplicate from a pack:** kept as a card (sell it if you like), not turned into credits.
- **The rotating shelf (six cards every 5 minutes):** removed; every card is on sale.
- **Old saves:** credits held are paid out as shards at the new values' rate (a tenth: 225 credits → ◆23, rounded up), once, with a line saying so.

### Stage 2 answered (2026-12-06, a question box)
- **Sell for less** (passed over: the draft's lower values for both; double them): **buying keeps today's values, now in ◆ shards** (`EQUIP_MARKET.values`: Unrefined 90, Refined 150, Precision 250, Prototype 350, Lustrous 500, Crystalline 650; an energy card 90, the agent's), **and a sale pays a share.** *Supersedes* §1.3's "no cut" and §2a's lower values. **The share: 10%** (*the agent's, provisional*: a Pack 1's cards are worth about ◆982 to buy, so any share over about 10% would make opening and selling a pack pay more than its ◆100; at 10% they sell for about ◆98).
- **The rest built as drafted** ("Build it"): the box six for five, duplicates kept as cards, the rotating shelf gone, the counter's PACKS, SINGLES and SELL. **Old credits:** paid out as shards one for one (the values unchanged).
- **Where:** the card shop is on the hexagon floor only; there buying and selling are the shop's alone. **Without `?hexfloor` the Cards sheet keeps its SHOP tab** (the agent's reading: else the game has no way to buy a pack), in shards.

## 3. Open
- The keeper's name and its lines (its look: C, the Stocker).

## 4. Build plan (the agent's; each a build)
1. **The map:** the mech bay, its case and core to the Experiment Lab; the warehouse renamed THE CARD SHOP, its racks and crates replaced by shelves, boxes, cut-outs and a counter (2D and the 3D view).
   **Built, not yet stamped** (2026-12-05; `FACILITY.md`, "The Card Shop", has the whole of it): the mech bay and its station against the Experiment Lab's bay's south wall, the bay's four stations kept, the mech's two cases of legs and its core by it (on this floor they had gone with Teleport Room 1 and the Warehouse); the tutorial's Technomancer line names the Experiment Lab on this floor. The shop is labelled THE CARD SHOP; its wall displays, corner units and islands hold rows of Pack 1 and Series 2 packs (`design/props/models/giftshop.js`, the sheet `giftshop` kept); the kiosk is the counter, a counter display on it, out from its wall with the Stocker standing behind it (a prop); on the floor 3 sealed boxes, 2 counter displays on their boxes, 2 cases on plinths and 2 cut-outs (`furnishing.py` `floor_piece`); a third display island. The drafts' models ported as they are (the counter display set on two sealed boxes and the case on a low plinth to stand at a hand's height: the agent's); baked as 2D sprites (`node design/props/bake_props.js <three-dir> giftshop`) and drawn by the 3D view from the same models. Places, counts and sizes the agent's, provisional. Checked by `tests/hexfloor.js`.
2. **The counter:** tap the keeper: BUY (packs, boxes, any single) and SELL (a card not in a deck, at its value); the Cards sheet's SHOP tab gone (REDEEM A CODE kept).
3. **The keeper:** its model in the 3D view, its picture in the talking box, its lines.
