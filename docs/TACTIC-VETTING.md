# The tactic cards vetted, one by one (the owner, 2026-12-06)

- **What this is:** the owner's call on each of the 31 tactic cards in the game (build `2026-11-17hl`), asked card by card at their word: "Prompt cards one by one from what we've made add skip button and option overrule or addition effect of each card". Each answer is quoted. **Decided; to be built** ("Build them", 2026-12-06): a cut card a player already owns is paid back in shards at its sale value (the agent's, said in the question).
- The cards' current text is the game's (`js/cardbattle.js` CARD_CHANCE, `js/decks.js`).

## Rules that come out of it
- **Class cards are free for their own class** (the owner, of HEAVY BLOW: "For the class cards it's free for the class or requires no suited energy but regular energy"; asked: "Free"). The class cards are 2 to 13, each a Brawler's, a Mage's or a Technician's.
- **Any class can play a class card, at one more energy** (the owner, of ELEMENTAL SURGE: "Class card made it cost more for other classes still usable"; asked: "+1 energy"): its listed cost plus 1, in any energy. *Changes* today's rule, where a class card is its class's only.

## The cards
| # | Card | The owner's call |
|---|---|---|
| 1 | BLOCK | **Keep as is** |
| 2 | HEAVY BLOW | **Keep the effect; the class-card rule above** |
| 3 | GUARD BREAK | **Keep as is** |
| 4 | ELEMENTAL SURGE | **Keep the effect; the class-card rule above** |
| 5 | PERFECT BLOCK | **Keep as is** |
| 6 | COUNTER | **Keep as is** |
| 7 | QUICK STEP | **Overruled: it gives one action point** ("Add one action point is the new card"; *the agent's reading:* the card's new effect, in place of moving in and hitting) |
| 8 | FOCUS | **Keep as is** |
| 9 | RALLY | **Keep as is** |
| 10 | TAG TEAM | **Keep as is** |
| 11 | OVERCHARGE | **Keep as is** (its words to be brought up to date: your next draw one short) |
| 12 | REDRAW | **Cut** |
| 13 | COVER | **Keep as is** |
| 14 | CRUSHING TIDE | **Keep as is** |
| 15 | SEEP | **Keep as is** |
| 16 | FESTER | **Keep as is** |
| 17 | LINGER | **Keep as is** |
| 18 | CONTAGION | **Keep as is** |
| 19 | CORRODE | **Keep; use SHREDDED more in the next sets** ("Use this effect more in the next sets") |
| 20 | VIRULENCE | **Keep as is** |
| 21 | NOXIOUS CLOUD | **Keep as is** |
| 22 | SPLASH | **Keep as is** |
| 23 | DRENCH | **Cut** |
| 24 | UNDERTOW | **Keep as is** |
| 25 | WASH AWAY | **Keep as is** |
| 26 | RIPTIDE | **Keep as is** |
| 27 | BACKWASH | **Cut** |
| 28 | ELEMENTAL BLOCK | **Keep as is** |
| 29 | TIDAL SURGE | **Keep as is** |
| 30 | ADRENALINE | **Keep as is** |
| 31 | DOUBLE TIME | **Keep; added: its second order costs no energy** ("This counts for cards that charge up, it's automatic with this card"; asked what that means where nothing charges: "Second order free") |

## The tally
- **Kept as is:** 23 (1, 3, 5, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 20, 21, 22, 24, 25, 26, 28, 29, 30), and 2 and 4 with the class-card rule.
- **Cut:** 3 (12 REDRAW, 23 DRENCH, 27 BACKWASH).
- **Changed:** QUICK STEP (7) now gives one action point; DOUBLE TIME (31)'s second order costs no energy; CORRODE (19) kept, its SHREDDED to be used more in the next sets; the class cards (2 to 13) free for their class and +1 energy for any other.
- **Skipped:** none.

## As built (2026-12-06; the working tree after build `2026-11-17hl`, not yet stamped)
- **Implemented and verified** (`tests/cardbattle.js`: THE THREE CARDS CUT, THE VETTING, QUICK STEP, and the deck's and step 5's checks brought up to date; `tests/cardfan.js`). Its rules: `INSTINCT-BATTLES.md` §9.18.
- **The cut (12, 23, 27):** REDRAW, DRENCH and BACKWASH are gone from the cards (`js/cardbattle.js` `CARD_CHANCE`), the starting cards (`js/decks.js` `TACTIC_START`, `TACTIC_COSTS`), the packs, the shop, the DECKS builder and their symbols (`js/cardicons.js`), with the code only they used. A run can own **28** tactic cards now (31 before).
- **Old saves:** the copies a save holds are taken out of the run's stock and its decks as it loads, and paid back once in shards at their sale value, the SELL tab's price (`js/cards.js` `shopSellPrice`, by the rarity each had: `js/decks.js` `TACTIC_CUT`), after the save's own shards are back (`js/facilitysave.js` → `deckCutRefund`), with a line saying `CARDS RETIRED · REDRAW ×2, … · PAID BACK +◆n`. The next save holds none, so it is paid once.
- **The class cards (2 to 13, REDRAW cut: eleven):** free on their class; any other class plays one at its listed cost + 1, paid with any energy (`js/decks.js` `tacticClassCard`, `tacticCostFor`; `js/cardbattle.js` `cardBattleCost`). Their rarity stays by the listed cost. OVERCHARGE no longer asks an electric card (a class card asks no element).
- **QUICK STEP (7):** gives one action point, a second order this round (`ap: 1`); "It gains one action point: a second order this round." Its walk-and-hit is gone.
- **OVERCHARGE (11):** "Its basic hit, twice as hard, at once. Your next draw is one card short."
- **DOUBLE TIME (31):** its follower's second order this round is paid nothing (`free2`). ADRENALINE unchanged.
- **CORRODE (19):** kept; "use SHREDDED more in the next sets" is for the next sets, nothing built.
- **The agent's own decisions** (the owner may overrule any):
  - *Which cards are "class cards":* the eleven of the start with a class (`TACTIC_START` and a `role`, not step 5's `tc` cards). RIPTIDE, ADRENALINE and DOUBLE TIME (step 5's, with a class) and NOXIOUS CLOUD (a toxic follower's) keep their class or element rule and their cost.
  - *A cut card's copies in a saved deck* are not paid twice: a deck names copies the run's stock holds, so the stock's count is what is paid; the deck's entries are dropped.
  - *The card market's ratings* for the cut cards stay in the save, unused (harmless; they price the refund).
  - *Your own column's hand* shows a card's cost as the follower who can play it cheapest reads it (a class card: FREE when one of its class can play it).
  - *QUICK STEP in the old deal* (`?instinct=off`, a follower's own hand): the card is its play and gives one back, so it plays a second card that turn.
  - *DOUBLE TIME's free order* is its follower's next order after its first this round (an order, or a block card's action), whatever it is; taken back, it is free again.
  - *QUICK DRAW* (the Gunslinger's option) is still spent by the next tactic card even when that card was free on its class, as with FOCUS before.
- **The robots:** they play no tactic card yet; `FACILITY-CIRCUIT.md` §4 says these rules apply to them when they do.
- **Not done here:** the CHANGELOG, the stamp, a play on an iPad.

## The starter deck vetted (2026-12-19; main at build `2026-11-17li`; decided; **Implemented** with the two sections below, not stamped: `INSTINCT-BATTLES.md` §9.37 to §9.39)

The owner: "let's go over the starter deck. Interview me about each of the cards, and let's figure out why I don't enjoy playing them." Asked by question boxes, one card at a time. The deck is `TACTIC_START` (`js/decks.js`): one copy of each of twelve cards.

**The whole deck:** "Cards feel weak", "No plan to build", and "Some aren't explained and bother me".

| Card | The owner's answer |
|---|---|
| HEAVY BLOW | "Good, keep" |
| GUARD BREAK | "Good, keep" |
| QUICK STEP | "Fun but confusing": how to give the second order, what counts as twice, when it plays out, whether it worked (all four) |
| TAG TEAM | "Too fiddly" |
| ELEMENTAL SURGE | "Fine but dull" |
| FOCUS | "Not worth a turn" |
| OVERCHARGE | "Makes FOCUS pointless" |
| PERFECT BLOCK | "Good, keep" |
| COUNTER | "Good, keep" |
| COVER | "Not explained" |
| RALLY | "Feels weak" |
| WARP FIELD | "Good, keep" |

- **The deck's plan:** "Pick 1 of 3 starters": three small themed starter decks, the player chooses one. The three themes are **open**.
- **The hand** (the owner, in the same interview; it replaces the Instinct rewrite of the hand left open on 2026-12-12): "the energies should be equal to your instinct level starting I mean, plus one"; asked which reading: "How about you start with two energy and two cards otherwise other cards and then you can [...] draw a card based on your instinct level". So: **the opening hand is 2 energy cards and 2 other cards; after it, what you draw goes by your Instinct level.** How many a round at each level, and whether energy and other cards are still drawn apart, are **open**. "I wouldn't make it to where you don't have to choose anymore" (the transcript's words; its sense not confirmed).
- **Open, the fix for each card that is not "keep":** QUICK STEP (showing the second order), TAG TEAM, ELEMENTAL SURGE, FOCUS against OVERCHARGE, COVER (showing who is covered), RALLY.

### The three starter decks (the owner, 2026-12-19, by question boxes; **Implemented**, not stamped: `INSTINCT-BATTLES.md` §9.39)

- **What sets them apart:** "A way of playing": **RUSH, GUARD, CONTROL** ("Rush / Guard / Control"). The decks' names on screen are **open**.
- **When it is picked:** "After the tutorial's eggs". **Size:** "4 cards × 3 copies" (twelve tactic cards, four different). **The two not picked:** "Buy them whole" (each a set at the Card Shop; the price **open**).
- **One RESONANCE card in each:** "One that fits each deck".

| Deck | Its four cards, ×3 each | Its RESONANCE card |
|---|---|---|
| RUSH ("Keep the old Brawler four") | HEAVY BLOW, GUARD BREAK, QUICK STEP (reworked), TAG TEAM (reworked) | WARP FIELD, until a better fit exists (the agent's, provisional) |
| GUARD ("Block and punish") | PERFECT BLOCK, COUNTER, BRACE, BACKLASH | FROSTED GROUND |
| CONTROL ("Move them where you want") | UNDERTOW, SWAP, VOID PULL, QUAKE | RIPTIDE CURRENT |

- **QUICK STEP reworked** (the owner): "you can make it to where there's a second roster tile for that follower and make it one first attack and second attack or whatever it might be". So: the follower with QUICK STEP on it shows **two roster tiles** for the round, its first order and its second, each given like any follower's order.
- **TAG TEAM reworked:** "Mark the enemy instead": after that attack, the enemy hit takes ×1.5 from your next attack on it this round, whoever makes it; shown on the enemy.
- **FOCUS, OVERCHARGE, ELEMENTAL SURGE, COVER, RALLY** (in no starter): "Rework". Each one's rework is **open** (an interview to come).
- **Open:** each deck's energy cards (which elements, how many: a RESONANCE card needs one energy of its own element, ice, water or flux, and BRACE, BACKLASH, UNDERTOW, SWAP, VOID PULL and QUAKE cost 0 to 2 energy of any kind); what a player who already has today's starter deck gets; the robots' side of the reworked QUICK STEP and TAG TEAM (`FACILITY-CIRCUIT.md` §4, stage RI, when built).

### The draw rule, the five reworks and the decks' energy (the owner, 2026-12-19, by question boxes; **Implemented**, not stamped: `INSTINCT-BATTLES.md` §9.37, §9.38)

- **One shuffled deck** ("Let's just have the players start with seven cards or six cards and they're not assorted between energies and tactic cards. It's just whatever the deck decides to give you and you draw cards based on your instinct level each turn."; "One shuffled deck"): energy cards and the other cards are one pile.
- **The opening hand:** "Open with 6, limit 6". It always holds at least 2 energy cards and at least 2 other cards ("Guarantee at least 2 energy"); the rest is chance.
- **The hand's most:** "Total of 6", energy and other cards together (it was 6 and 6). A draw over it: "Not drawn" (the cards stay on the deck).
- **The draw each round = your Instinct level**, and "Level one instinct is the starting level": a battle starts at Instinct level 1, so 1 card a round, more as Instinct rises. Supersedes the 1 energy + 1 tactic card a round, and "start with two energy and two cards" above.
- **The robots:** "Yes, same rule".
- **The reworks:**

| Card | Was | Reworked (the owner's pick) |
|---|---|---|
| FOCUS | no attack this turn; its next attack ×2 | "Can't miss, ×2": it still skips a turn; its next attack does ×2 and cannot miss (INTELLIGENCE, a target that moved) |
| OVERCHARGE | that attack ×2; your next draw 1 card short | "×2, it can't act next round": no order for that follower next round |
| ELEMENTAL SURGE | that attack ×1.5, all elemental | "Sure status": that attack puts its element's own status on the enemy for certain (a 15% roll otherwise); no damage bonus |
| COVER | the next hit on an ally beside it lands on it | "Same rule, shown clearly": a visible link between the two, and the redirect called out when it happens |
| RALLY | its 2 nearest allies heal 15% | "Heal and clear statuses": they heal 15% and lose every harmful status |

- **Each starter deck's energy:** "12 energy (about half)" (25 cards: 12 energy, 12 tactic, 1 RESONANCE); "Mostly neutral + the deck's own" (the agent's split, provisional: 9 neutral and 3 of its RESONANCE card's element: flux for RUSH, ice for GUARD, water for CONTROL).
- **A save that has today's starter deck:** "Nothing changes for them" (the starters are the Card Shop's to buy).
- **Open:** the decks' names on screen; a whole starter's price at the Card Shop; the Instinct upgrades that changed the hand or the draw before (what becomes of each); whether a deck may still be built with any split of energy and other cards; the robots' side of each rework (`FACILITY-CIRCUIT.md` §4, stage RI, when built).

### As built (2026-12-19; the owner: "Build it"; branch `claude/start-game-project-HSh7Z`, worktree branch `starters`, over `2026-11-17li`, not stamped)
- **The draw rule:** one shuffled pile, an opening hand of 6 with 2 energy and 2 other cards sure, 6 the hand's most, the round's draw the Instinct level, Instinct starting at 1; the robots the same. `INSTINCT-BATTLES.md` §9.37, with the table of every effect that changed the hand or the draw and what it does now.
- **The agent's readings, each provisional** (`OPEN-QUESTIONS.md`, "The draw rule, the reworks and the starters"): the cards that are not energy stay in the hand between rounds (it was "Discarded"); the level numbers one higher for the same ticks; an Instinct upgrade names the kind of its level's card; the nearest meaning of each older draw effect.
- **The seven reworks:** as the tables above say, both sides where a robot holds the card. `INSTINCT-BATTLES.md` §9.38.
- **The three starter decks:** RUSH, GUARD, CONTROL, 25 cards each, picked at the tutorial's last beat, the others ◆300 each at the Card Shop (provisional); the old starter kept by a game that has it. `INSTINCT-BATTLES.md` §9.39.
- **Still open:** the decks' names on screen; the price; the energy's split; whether a deck may be built with any split of energy and other cards (it may, today); a starter's RESONANCE card needs 2 energy of its element on a Mage (3 with 1 of any on another class), of the 3 its deck holds.

### The open questions of the starters' build answered (the owner, 2026-12-19, by question boxes; **Implemented**, not stamped: `INSTINCT-BATTLES.md` §9.40)

- **Tactic cards stay in the hand; a DISCARD is how they leave** (supersedes "Discarded" of 2026-12-04 and the agent's `DECK_RULE.keep`): "Have a discard option that dulls out the card, you may refresh it, but next turn it will be put in the discard and replaced, the option is available during the turn not after". So: during your turn you tap a card in the hand to dull it, and tap again to undo; dulling is offered only while you plan the turn. At the start of your next turn every dulled card goes to the used pile and is **replaced one for one, on top of the Instinct draw** ("Extra, one for one"), within the hand's 6. How many: "Any number, free" ("Multiple discard", for a hand clogged with cards you cannot pay for).
- **Instinct:** "Levels 1 to 6, 3 points each" (the owner: "Actually 6 is the highest and Thats the max hand size too"): a battle starts at level 1, each level takes 3 points, the top is level 6 at 15 points; the draw a round = the level, so the top draws up to a whole hand of 6. (The agent's top of 5 at 12 points is superseded.)
- **A level-up is only the bigger draw:** "No choice, just draw" (the ENERGY or TACTIC choice at each level is removed; the cards come in the deck's order). The top level's +1 action: "Drop it". EVOLVE's extra card a round: "Drop the extra card".
- **Chains roll ACCURACY at each link:** "Roll each link": every enemy a chain would reach gets its own roll; a miss skips that one and the chain goes on (THUNDERHEAD's CHAIN LIGHTNING).
- **Open:** whether the robots dull cards too (the agent's reading: yes, by the same rule, dulling what they cannot use); what UPLINK and SLEIGHT (one more card a round over the level) become.

#### As built (2026-12-19; branch `claude/start-game-project-HSh7Z` over `2026-11-17lq`, not stamped)
- **The discard:** a `✕ DISCARD` chip on each hand card's top edge while you plan (a tap already lifts a card to read it, a drag plays it); tapped, the card is dimmed with DISCARD across it and cannot be played, its chip `↺ KEEP` undoes it; any card, energy too; replaced one for one off the top at your next turn, before the Instinct draw, within six. Tactic cards stay in the hand as the rule (no switch).
- **Instinct:** 1 to 6, 3 ticks a level, the draw the level, off the top; the choice, the top's +1 action and EVOLVE's extra card removed (EVOLVE does nothing for now, refused); UPLINK and SLEIGHT kept, open.
- **Chains:** each enemy a chain reaches rolls ACCURACY on its own; a miss skips it and the chain goes on (`COMBAT.md` §12.2).
- **The robots:** the same, dulling at the end of their plan what none of their forms can pay for or may play (the agent's reading, provisional; `FACILITY-CIRCUIT.md` §4 RI).
- **Still open:** what EVOLVE becomes; what UPLINK and SLEIGHT become; the chip's look and words (the agent's).

### The discard's open questions answered (the owner, 2026-12-19, by question boxes; **Implemented** (but EVOLVE's rework and the RP grant), not stamped: `INSTINCT-BATTLES.md` §9.38 to §9.40)

- **Energy cards can be dulled:** "Yes, any card" (as built).
- **The robots' discard:** "It shouldn't automatically discard them, but if they can't [play] them, they might have an option to use it next and it might be beneficial for them, but maybe one card that's too expensive yeah"; confirmed: "Yes, at most one, too expensive". A robot keeps the cards it cannot play this round and dulls **at most one card a turn: one it cannot pay for now**. (Supersedes the agent's rule of dulling every card it cannot pay for or play.)
- **UPLINK** (the Technomancer's cube option): "Keep it": one more card a round over the Instinct level.
- **EVOLVE** (the Mutator's cube option): "Change the name and rework"; what it does: "Interview me later" (off till then).
- **The unpicked starter decks:** "Free with RP advancement": the first at **RP 1100**, the second at **RP 1200** ("1100 and 1200"). Until RP is built: "Not at all yet" (taken out of the Card Shop; the ◆300 sale removed).
- **ELEMENTAL SURGE on a form with no status of its own:** "Can't be played there" (refused, so it cannot be wasted).

#### As built (2026-12-19; branch `claude/start-game-project-HSh7Z` over `2026-11-17lr`, not stamped)
- **The robots' discard** (`js/circuitcards.js` `_ccDull`): at the end of its plan a robot dulls **at most one** tactic card, one none of its standing forms can pay for now (its forms' energy and its hand), **the dearest** (the least any of its forms would pay, by the class-card rule; a TEAM card its team cost), **the first on a tie**; said in the log (`FIRE CARRIER · DISCARDS FLASHPOINT · IT CANNOT PAY FOR IT`). A card it can pay for but cannot play this round (another class's or element's, CHARGE before it moves) is kept while its hand has room. **Since 2026-12-25** (the owner: "Yes", asked whether a robot with a full hand also throws away a card it could not use that round): with none too dear, its hand at its Instinct level and no card played this round, it dulls **the one it has held longest** (`_ccStuck`; which one is the agent's, provisional), said `DISCARDS BACKLASH · NO USE FOR IT`; still at most one a round; a CHANNELER saving on purpose, or a robot whose forms all rest after OVERCHARGE, keeps its hand.
- **The starters out of the Card Shop** (`js/cardsui.js`, `js/decks.js`): the STARTER DECKS section and the ◆300 sale removed (`starterBuy`, `starterBuyWhyNot`, `STARTER.price` gone); the Crystal's line at the pick and its quest box no longer send you to the shop. `STARTER.rp` names 1100 and 1200, **designed, not built** (RP is not built); `starterGive(id, true)` is the way in for that grant. A save that bought one keeps it.
- **ELEMENTAL SURGE refused** (`js/cardbattle.js` `_cbDeckCards`): on a form with no status of its own it is not playable: `ELEMENTAL SURGE · ITS ATTACKS PUT ON NO STATUS` (its tab `NO STATUS OF ITS OWN`), dimmed in the fan and the pop-up as another refused card; a robot never places it there (`_ccModOk`).
- **Not built:** EVOLVE's new name and work (an interview later; off till then); the RP grant (waits on RP). UPLINK kept as it is.

### More open questions answered (the owner, 2026-12-20, by question boxes; **Implemented**, not stamped: `INSTINCT-BATTLES.md` §9.41)

- **SHUFFLE:** "Only when the deck is empty" (it was: whenever you hold no other tactic card and something is used).
- **The robots' decks:** "Rebuild like starters": about half energy and half tactic cards, growing by stage (the agent drafts them; the owner plays before vetting).
- **INTELLIGENCE:** "Fixed per form" (it never grows with level).
- **Passing by:** "Yes, all single-target": a single-target Secondary or Ultimate strikes a target as it passes too (it was Basic hits only).
- **The starter decks renamed:** "SPARK / SHELL / SHIFT" (were RUSH, GUARD, CONTROL). Their words in the pick box (the owner asked for "a clear easy to read script like other card game/tactic games.. research required on your part"; the agent's draft, from how card games label decks by play style and how Into the Breach describes each starting squad by its one mechanic; the owner: "Use as drafted"):
  - **SPARK · ATTACK · EASY:** "Hit first and hit hard. Push enemies back, break their blocks, and let one follower act twice."
  - **SHELL · DEFENSE · EASY:** "Let them come to you. Block the hit, then strike back harder."
  - **SHIFT · CONTROL · TRICKY:** "Move the fight. Pull, swap and shove enemies out of place, then hit them where they stand."
- **The starters' energy:** "6 neutral + 6 own" (was 9 and 3).
- **OVERCHARGE's rest with QUICK STEP:** "Still nothing" (as built).
- **The hand's order when it pays:** "Other elements first" (as built).

#### As built (2026-12-20; branch `claude/start-game-project-HSh7Z` over `2026-11-17lu`, not stamped)
- **SHUFFLE** comes only once the deck is empty (both kinds) and something is used, whatever else the hand holds; the robots shuffle by the same rule as their round begins (`js/cardbattle.js` `_cbShuffleCheck`, `js/circuitcards.js` `_ccDraw`).
- **The robots' decks** rebuilt like the starters: 10 + 10, 10 + 11, 11 + 12, 12 + 13 (energy + tactic) at stages 1 to 4 for all seven, their own cards repeated, the energy mostly their element with a NEUTRAL share (none for the Electric Carrier and Brak); the agent's draft, the table in `FACILITY-CIRCUIT.md` §2.13, to vet after the owner plays. The tutorial's two battles still play through.
- **INTELLIGENCE** fixed per form: nothing in the code grows it (checked).
- **Passing by** for every single-target attack: TOXIC THREAD, TAPROOT and CONSUME (the only single-target Secondaries and Ultimates; every other Secondary is a spread attack) at one that left its reach are cast from where the attacker stands, ACCURACY then INTELLIGENCE, struck where the target now stands, both sides; no move kept the old walk.
- **SPARK / SHELL / SHIFT:** the pick box's rows NAME · STYLE · DIFFICULTY, the owner's line, the four cards; the quest box, the deck's name, the Bible and the docs renamed; a save's `rush`, `guard`, `control` read as the new, a deck of the old name renamed.
- **The starters' energy:** 6 NEUTRAL + 6 own, for a new pick.
- **The pick shows each deck's cards** (the owner, 2026-12-20, seeing the pick box: "it's not clear that the user is receiving a deck, make these options show the cards within them in a small expandable format."; implemented after `2026-11-17lv`, not stamped): the three are no longer the dialogue box's buttons but a panel under the Crystal's line, CHOOSE YOUR STARTER DECK, each row a STARTER DECK · 25 CARDS with a strip of its contents (the four cards ×3, its RESONANCE card, its energy by element); SHOW CARDS opens one row at a time on small banners, one a kind of card (colour edge, icon, NAME, cost, ×how many), a tap on a banner unfolding its effect under it, one at a time (the owner, 2026-12-20, of the first build's card faces: "I want smaller cards. Maybe that look like, chip related. Just small little banners. And then they can be expanded. I don't like a whole screen of cards. That you have to scroll through."; the full card faces of the first build dropped); while a row is open the other two fold to a line; nothing scrolls at 1024×768. TAKE <NAME> is the one button that picks. The panel's words are the agent's, provisional (`js/circuittutorial.js` `CT_PICK`; `FACILITY-CIRCUIT.md` §0).
- **Still open:** the Crystal's two lines at the pick; every robot deck card by card; a robot's in-reach cast is not rolled (yours is: `OPEN-QUESTIONS.md`).

### The deck helper (the owner, 2026-12-20, by question boxes; **Implemented**, not stamped: `INSTINCT-BATTLES.md` §9.43)

The owner: "I want to have a deck helper little robot that kind of hovers around the hand, and its options are search energy and refresh hand. And this these are like toggleable. And this will basically modify the draws so that the player can on the fly choose whether or not their next hand will have the right stuff, I guess."

- **Its look and place:** "A small drone by the hand": a little hovering robot beside the card fan, bobbing gently, its two toggles and a counter on a small panel. Its name on screen: the agent's, provisional.
- **It tells you** "how many cards are left in your deck how many cards are discarded".
- **SEARCH ENERGY** (a toggle): "One energy guaranteed": your next draw holds at least one energy card (when the deck has one); the rest as normal.
- **REFRESH HAND** (a toggle): "Redraw the whole hand", but "if your instance or instinct level isn't high enough, you won't automatically replace all your cards and the deck helper robot Will let you know that"; asked how many: "Up to your Instinct level"; and "If your hand would lose cards, if you were to select the option, then do not allow the player to discard their entire hand insists they discard cards from their hand at one by one or whatever". The agent's reading: at your next turn every card in the hand goes to the used pile and a fresh hand of as many cards is drawn, **only when your Instinct level is at least the number of cards in the hand**; when it is not, the toggle cannot be switched on, and the drone says so and points you to the DISCARD chips, one card at a time. A refresh comes **"Instead of the draw"** (that turn: the fresh hand and no Instinct draw).
- **The DISCARD chips stay** ("Keep both").
- **The cost:** "these options are free"; how often: "Each turn, both if you like".
- **The robots** refresh their hand "When there's not enough energy to play their cards", by the same rule (only when their Instinct level reaches their hand's size; else the one too-dear card is dulled, as now).

#### As built (2026-12-20; branch `claude/start-game-project-HSh7Z` over `2026-11-17lx`, not stamped)
- **The drone:** DECK BOT (the agent's name, provisional), a small drawn drone bobbing over a panel in the bottom right corner, over BATTLE LOG, RUN and END TURN, right of the fan: **DECK n · USED n** and the two toggles, ON, OFF or dulled with why (NEEDS LV n); hidden in battle 1's scripted rounds, shown from its first free round (`js/cardfan.js` `_cfBot`; `UI-STYLE.md`).
- **SEARCH ENERGY:** your next turn's draw (the discard's replacements and the Instinct draw, or a refresh's fresh hand) holds the deck's next energy card when the deck has one, as the last card with room; off after that draw (the agent's reading: one draw).
- **REFRESH HAND:** on only while your Instinct level is at least the hand's size (a dulled card counts); else refused, the drone saying INSTINCT n · HAND n · DISCARD CARDS ONE BY ONE and the DISCARD chips pulsing. At your next turn the whole hand, the dulled cards too, goes to the used pile and as many fresh come, instead of the Instinct draw (the discard's replacements folded in: no card replaced twice); its size taken as your round ends, the level checked again then.
- **The robots:** refresh when two or more of their cards are too dear and their level reaches their hand (the agent's reading of "their cards"); else the one card dulled. No robot uses SEARCH ENERGY (a gap, `FACILITY-CIRCUIT.md` §4 RI).
- **Still open:** REFRESH HAND gives up the Instinct draw while dulling every card does not (`OPEN-QUESTIONS.md`); the drone's name and look.

### REFRESH HAND by the next draw (the owner, 2026-12-20; **Implemented**, build `2026-11-17mc`)

The owner: "We honestly need to clean that deck helper thing up, make it to where the shuffle hand or discard hand option isn't available until not when your instinct is level 6, but whenever the amount of cards in your hand is equal to the amount of cards you would draw next turn." Built: REFRESH HAND opens when your hand holds **no more cards than your next draw** (`cardBattleDrawN`: the Instinct level, UPLINK and SLEIGHT counted; the agent's reading of "equal", taken as "at most", since a smaller hand loses nothing). A refresh sends the hand to the used pile and your draw comes (the level's count, never fewer than the hand), UPLINK's and SLEIGHT's cards after it as ever. The drone shows **HAND n / DRAW n** when it is closed, and says "HAND n · NEXT DRAW n · DISCARD CARDS ONE BY ONE". The robots' rule is the same (their next draw is their level).
- **Or when stuck** (the owner, 2026-12-20: "or when all your cards require energy and you don't have any energy or very little compared to your cards. This helps you from having to individually discard each card"): REFRESH HAND also opens when no card in your hand that is not energy can be paid for now by any of yours (its energy and the hand's together; the agent's reading of "very little": not enough for even one). Then the fresh hand is as many cards as the hand held. The robots keep their own rule (refresh when two or more cards are too dear and their level reaches their hand; else the one too-dear card dulled): whether they also refresh when stuck is open.

### Energy from Instinct, an energy bank, the deck helper removed (the owner, 2026-12-20, by question boxes; **Implemented**, not stamped: `INSTINCT-BATTLES.md` §9.44; supersedes "One shuffled deck" and the deck helper)

The owner: "I'm sorry I had you make this whole little deck bot thing, but I think the real solution here is to have it to where energies and tactic cards are different things, and instinct is tied to the amount of energies you get per turn, and it's really dramatic, sort of like it at the end of your turn it shows the link between instinct and energy and shoots energy to your energy little bank on the top left. Okay, and it's basically an atom, or just not really an atom, like a little heliocentric, or not heliocentric, but you know, little circular little meter that has all your energy that you obtained during your draw phase in that little spot, and you can pull the energies to your followers like normal, but the cards you get are also equal to the energy level, and those are drawn in at the beginning of each turn. You can still have up to 6. It should all work out the same."

- **Names:** "DECK / ENERGY CHIPS / CARDS": your DECK holds ENERGY CHIPS (what were energy cards) and CARDS (what were tactic cards); the bank is your ENERGY. The deck as "a modulated circuit board with different technologies" is the owner's picture of it; its look is for later.
- **Energy chips are not drawn:** "Your deck's energy cards": the deck's chips set which elements your energy comes in, in their proportions.
- **Each turn:** "Energy = level, cards = level": you gain as much energy as your Instinct level, into the bank, and draw as many cards as your Instinct level at the start of each turn; the hand holds up to 6 cards.
- **The bank:** a little circular meter at the top left with your energy orbiting in it; you pull energy from it onto your followers as before. It keeps unused energy, up to **your Instinct level × 2**. A battle starts with it **empty** ("Start empty").
- **The link, dramatic:** at the end of your turn the game shows Instinct feeding energy, which shoots into the bank at the top left.
- **The deck helper:** "Remove it" (the drone, SEARCH ENERGY and REFRESH HAND; the DISCARD chips stay).

#### As built (2026-12-20; branch `claude/start-game-project-HSh7Z` over `2026-11-17mf`, not stamped)
- **The rules:** the chips never drawn, each energy the next chip of a shuffled cycle of them (no chip: NEUTRAL); at the start of each turn your Instinct level's cards (no opening hand), six at most; at END TURN your level's energy into the bank (cap level × 2, over it lost; empty at the start; kept); energy pulled from the bank onto followers, costs paid from it first; nothing goes to a follower on its own. The robots the same.
- **On screen:** the bank, a round meter at the top left with its orbs orbiting; the link at END TURN (the Instinct strip flaring, a line of light and the orbs flying to the bank, +n ENERGY); ENERGY CHIPS and CARDS in the deck builder, the gauge, the collection, the shop and packs.
- **Removed:** the drone, SEARCH ENERGY, REFRESH HAND (and the robots' refresh); the DISCARD stays, cards only.
- **The agent's readings** (`OPEN-QUESTIONS.md`, "Energy from Instinct into a bank"): the gain at the turn's end for the next turn (turn 1 has no energy), no opening hand (turn 1 draws 1), the element cycle, the look.

### The bank and the hand capped at the Instinct level (the owner, 2026-12-20; **Implemented**, branch `claude/start-game-project-HSh7Z` over `2026-11-17mi`, not stamped: `INSTINCT-BATTLES.md` §9.46; supersedes the bank's cap of "your Instinct level × 2" and the hand of six at every level above)

The owner, after playing: "One thing I noticed is that the energy somehow in my bank rose above my instinct level." Asked: "Cap, energy and my energy Bank at my instinct level and my card count"; confirmed: "Yes, hand = Instinct too".

- **The bank** holds as much energy as your Instinct level; energy over it is lost as it comes, and said.
- **The hand** holds as many cards as your Instinct level (six at the top); a draw over it stays on the deck; a hand already over it keeps its cards and draws none.
- **The robots** the same, each by its own level.
- **Open** (`OPEN-QUESTIONS.md`): with the draw and the hand both the level, UPLINK, SLEIGHT and LUCKY DRAW add nothing while the hand is at its level; may they (and BACKUP, SECOND WIND's card) go over the cap?

### The cards the caps silenced, and turn 1 (the owner, 2026-12-20, by question boxes; **Implemented**, branch `claude/start-game-project-HSh7Z` over `2026-11-17ml`, not stamped: `INSTINCT-BATTLES.md` §9.47)

The owner: "Interview me with heavy details about the features in dispute."

- **UPLINK** (the Technomancer's cube option, Instinct 4, 2 energy): "Raise your hand cap by 1": for the rest of the battle your hand holds one more than your Instinct level and you draw one more.
- **SLEIGHT** (an equip card): "Raise your hand cap by 1": while worn, your hand holds one more and you draw one more; "No, one SLEIGHT counts" (a second worn adds nothing).
- **LUCKY DRAW** (an equip card): "Start with +1 hand cap": the first turn of a battle your hand holds and draws one more.
- **Stacking:** "Each adds 1, no ceiling" (6 is no longer the hand's hard ceiling when these raise it).
- **BACKUP and SECOND WIND:** "Yes, they may go over" (as built: their card comes to the hand even when it is full).
- **Turn 1:** "1 energy to start": a battle's bank opens with 1 energy.
- **The robots:** "Same rules if they hold one".

#### As built (2026-12-20; branch `claude/start-game-project-HSh7Z` over `2026-11-17ml`, not stamped)
- **The cap:** your Instinct level (the level's part never over six) plus the raises; each turn's draw the level plus the same raises. UPLINK +1 from the moment it is played; SLEIGHT +1 while any follower wears one (two count once); LUCKY DRAW +1 from the battle's start through its first turn. Over six with raises (Instinct 6 + UPLINK + SLEIGHT holds and draws 8).
- **BACKUP and SECOND WIND:** their card into a full hand, checked.
- **Turn 1:** the bank opens with 1 energy, its element by the deck's chips. The Circuit tutorial's scripted battles open both banks empty as before: the opening 1 broke battle 1's link lesson (its first energy shooting in at the BASIC ATTACK round's end would be lost at the cap of 1); no lesson's words changed.
- **The robots:** the same cap and draw if a robot's forms wear them or its UPLINK is set (none does today); their banks open with 1.

### The tutorial's evolve hold lifted (the owner, 2026-12-20; **Implemented**)

Asked whether the tutorial's hold should go and whether the first follower still starts at level 8, the owner: "Lift hold; keep level 8". Built: `CIRCUIT_TUTORIAL.holdBeats` is empty (js/circuittutorial.js), so a follower may evolve the moment you have it, tutorial or not; the first follower and the Carriers' eggs still start at level 8. A follower evolved before the Crystal's evolve beat goes straight on to the starter deck's pick (`_ctPastEvolve`; it went to the end, skipping the pick). Supersedes "Hold until the beat" (2026-12-12). Tests: `tests/circuittutorial.js` (THE HOLD LIFTED; RELEASED AT THE BEAT kept).
