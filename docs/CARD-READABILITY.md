# Card readability: one way to read every card

**Status: Approved in direction** (2026-12-06; the owner, of the boards `05-tactic.png` and `03-types.png`: "I like that mock-up version of the cards that involve the easy-to-read language"). *The agent's reading:* the mock-up as drawn is the look to build (flat cards, the type as a band across the top, words with small icons, an upright sans for the body, the rewrites' plain wording); the choices of §"Choices left to the owner" are taken as the boards show them unless the owner says otherwise. **Build plan step 1 implemented in build `2026-11-17ir`** (branch `claude/zen-cerf-3m8mq5`; the owner, 2026-12-07: "Start it"): the one card face, `js/cardface.js` `cardFaceHTML`, its styles game.html's `.fc-`; nothing in the game draws it yet (steps 2 to 7). **Step 2 implemented in build `2026-11-17iu`** (the owner, 2026-12-07: "Step 2"): every tactic card's words rewritten to §4.3 in the face's markup, with its target and shape (§9 step 2's note); the screens still show them as plain text until steps 3 and 4. **Step 3 implemented in build `2026-11-17ix`** (the owner, 2026-12-07: "Step 3", "A: Flat (Recommended)"): the shop, the collection, a pack's reveal and the card picker draw every card on the flat face (§9 step 3's note); the battle's fan is step 4. **Step 4 implemented in build `2026-11-17ja`** (the owner, 2026-12-07: "Sep 4", read as "Step 4"): the battle's fan draws its hand and a follower's own cards on the flat face (§9 step 4's note). **Step 5 implemented in build `2026-11-17jd`** (the owner, 2026-12-07: "Step"): every attack card's words (BASIC, Secondary, Ultimate) rewritten to §4.3 with its target and shape (§9 step 5's note). Was: **Proposed** (2026-12-06). **Since written:** the owner decided the types and removed action points (`INSTINCT-BATTLES.md` §9.23): where this page says ACTION takes the action point, read "is the follower's one thing that turn"; the sort shown as a draft is approved; MODIFY goes on any attack and stacks. Nothing here is built; nothing in the game's code, pages or tests was changed to write it.
**Since 2026-12-25** a card of the game is drawn as its maker's product (`CARD-MAKERS.md`): the reading order, the words, the type tags and the colours below stay; the flat face as drawn here is now the energy cards', the followers' attack cards' and the Player cards'.
**Checked against:** branch `claude/zen-cerf-3m8mq5`, build `2026-11-17hv` (`js/config.js` `BUILD_VERSION`), the committed code. Another agent was reworking the card shop's layout (`js/cardsui.js`, `game.html`) at the same time; the "before" pictures are of the committed build, taken from a snapshot of it.
**Pictures:** `design/cards/readability/` (made by the agent; the list is §11).

## 1. Intent

The owner, 2026-12-06, after the shop: the cards are "really hard to read". Then: "get a separate agent on making the cards really easy to read and understand. Let's like fundamentalize our whole card game dynamic into readable systems and stuff."
And, the same day, a new direction for the tactic cards: "I want to make the cards have different types, like modify and action cards. Like modify cards will modify one of the attacks, while action will take a whole action point to execute." (§5)

What this asks for, as the agent reads it:
- A player can tell **what a card costs, what kind it is, who can play it, what it hits and what it does** at a glance, on an old iPad, in the shop and in the fan.
- The card game's rules (energy, the action point, the hand, statuses, Instinct) fit on one page in plain words, and every card uses the same few words for them.
- The **type** of a tactic card (MODIFY or ACTION) is the first thing a card says.

Out of scope: changing any effect, cost or number. Every rewrite below says what the code does today. The equip rework (`EQUIP-CARDS-REWORK.md`) and the tactic vetting (`TACTIC-VETTING.md`) change effects; this changes how any effect is written and laid out.

## 2. Audit: what is hard to read today

Measured on build `2026-11-17hv` at an old iPad's 1024 × 768 points (device scale 2): the battle with `?testchamber&engine=3d&battles=cards&instinct`, an evolved squad (fire Brawler, electric Mage, toxic Technician) against two ant workers; the shop with `cardsOpenShop()`. Pictures: `before-0` to `before-5`, marked up in `01-problems.png`.

### 2.1 Every card kind (the shared problems)

| # | Problem | Where in the code |
|---|---|---|
| 1 | **The words are about 7 points high in the fan.** The slab's text is `font: 700 9.5px/1.4 monospace` and its kind line `700 9.5px/1.3 monospace`; the fan draws a card at 0.74 of its size on a 768-point iPad. That is under Apple's 11-point floor and under the game's own rule (`UI-STYLE.md`: nothing under 16 px on a 1080p screen). | `game.html` l.866–867 (`.cd-kind`, `.cd-text`); `js/cardfan.js` `CARD_FAN.scale: 0.30` ("0.74 of its face on a 768-point iPad") |
| 2 | **Two designs in one fan.** Tactic and energy cards are the CARDS screen's slab (`_cdSlab`); the follower's own attack cards are the battle's card (`_cbCardHTML`), with the cost in another place. | `js/cardsui.js` `_cdSlab`; `js/cardbattle.js` `_cbCardHTML` |
| 3 | **The tilt.** The slab is `transform: rotateX(6deg) rotateY(-16deg)`: every line slopes and the far side is smaller. The fan lays it flat (`.cf-hand .cd-slab { transform: none }`); the shop's singles rail, as captured, did not. | `game.html` l.848, l.1906 |
| 4 | **Monospace body.** Wide letters, fewer words a line; on an iPad the generic `monospace` is Courier. | `game.html` l.866–867 |
| 5 | **Rarity is a word** in small grey monospace in a corner ("UNREFINED"). | `game.html` `.cd-rar` |

### 2.2 Tactic cards (and BLOCK, SHUFFLE)

The card's whole text is one string, built as who · cost · effect:

```js
// js/decks.js tacticCardOf
text: (tacticClassCard(id) ? "" : (d.role ? "FOR " + ... + "S" : d.elOnly ? "FOR " + ... + " FOLLOWERS" : "ANY FOLLOWER") + " · ")
      + tacticCostWords(id) + " · " + String(d.fx || "")...
// js/decks.js tacticCostWords
if (tacticClassCard(id)) return "FREE FOR " + tacticRoleLabel(id) + "S · ANY OTHER CLASS " + (c + 1) + " ENERGY";
return c ? "COST " + c + (own ? " (1 " + lab(own) + ")" : "") : "FREE";
```

- **Who may play it, three times, before what it does.** HEAVY BLOW in the shop reads "TACTIC · BRAWLER CLASS · ANY FOLLOWER", then "FREE FOR BRAWLERS · ANY OTHER CLASS 3 ENERGY", then the effect (`before-4-shop-tactic.png`).
- **The effect is cut.** HEAVY BLOW's text stops at "…all physical. The": its push (`push: 1`) is never shown in the shop.
- **The cost twice, differently.** In the fan the tab reads "…RGY · 1 WATER · 2 FROM H…" (cut at both ends) and the card "COST 2 (1 WATER)" (`before-1-battle-hand.png`).
- **No type, no timing.** Nothing says whether a card takes the follower's action (BLOCK, the block cards), is held for its next basic hit (HEAVY BLOW, SEEP…) or works at once (TIDAL SURGE, RALLY…). The code knows (`js/cardbattle.js` `_cbTcPlace`, §3.3); the card does not say.
- **A leaked word.** A tactic card held or placed is tagged `"CHANCE"`, the old name (`js/cardbattle.js` l.2159, l.2160, l.2173 `tag: "CHANCE"`).
- **Mixed words.** The effects say "half as hard again", "a quarter more", "pushed a hex away", "POISONED", "SOAKED": some statuses in capitals, some changes in words, none in the battle's units.

### 2.3 Energy cards

```js
// js/energy.js energyCardOf
text: energySacrificeOn() ? "IN YOUR HAND IN A BATTLE: " + energyLabel(el) + " FOR AN ATTACK · GIVEN UP FOR GOOD: A FOLLOWER AT LV " + ENERGY.evolveLevel + " EVOLVES INTO ITS " + ...
```

In the fan an energy card shows only its name; its two uses (pay in a battle; out of one, evolve a follower at LV 8) are not shown. It looks like a tactic card.

### 2.4 The follower's own cards (BASIC, SECONDARY, ULTIMATE; MOVE)

- **A card with a picture shows no effect, no shape and no recharge**: `#cbScreen .cb-card.art :is(.cb-fx, .cb-rc) { display: none; }` (`game.html` l.2007). It shows its name and "2 ENERGY · 2 FROM HAND" (`before-3-attack-cards.png`).
- The battle words exist and are good (`js/cardshapes.js` `cardShapeSays`, e.g. `ember_slash: "each burning " + _csTurns(EMBER_BURN) + "; it ends past them"`); they are hidden.
- A fraction leaks into words: CHAIN LIGHTNING hops `CHAIN_HOP = 2.5` (`js/evolution.js` l.143), "2.5 hexes".
- MOVE is no longer a card in the fan (the owner, 2026-12-05: "Remove the card": the plate is dragged).

### 2.5 Equip cards

- The face says the effect in the real-time game's units: `"BURN: " + p.dps + " DAMAGE A SECOND FOR " + _equipSec(p.seconds)`, `"GLITCH: ITS WIND-UPS FAIL FOR " + ...` (`js/cards.js` l.102–104). The battle counts in turns (`CARD-BATTLES.md` §2.52).
- The worn "tactic" family (THORNS, BRACED, BULWARK…) is labelled "TACTIC: …" (`js/cards.js` l.121), the same word as the deck's tactic cards. The owner renamed that family **STYLE** (`INSTINCT-BATTLES.md` §2.1); the code has not caught up.
- `equipKindLabel` says "ELEMENT · FIRE", "CLASS · …", "SUBCLASS · …": what it belongs to, not what it is (an equip card).

### 2.6 Words that mean two things, or nothing

- **POISONED** means two things: on an enemy, its hits are 40% weaker (`js/combat.js` `applyWeaken(t, n, 0.6)` through `_cbTcStatus`); on a follower poisoned by a robot, damage each turn (`FACILITY-CIRCUIT.md` §4, R3). Open question 2.
- **BLINDED** is in the harmful list (`_CB_HARM`) but what it does in a card battle is not written down. Open question 5.
- **SHUFFLE**: its card says "Your cube's option for the round" (`js/decks.js` `TACTIC_SHUFFLE.fx`); the code's own note says "SHUFFLE's action to be confirmed" (`_cbTcPlace`'s header). Open question 6.
- **CRUSHING TIDE** says "half its basic hit"; the code deals `f.power * C.tide` with `tide: 0.25` (`js/cardbattle.js` l.1800). Whether a basic hit is twice `power` was not checked. Open question 7.
- **ELEMENTAL SURGE** ("No charge: it goes off at once") and **OVERCHARGE** ("at once") say "at once", but the code holds every attack card for the follower's next basic hit (`_cbTcPlace`: "it cannot land at once: it is HELD ON THE FOLLOWER"). The words predate the hold.

## 3. The card game on one page

What the code and the docs say, in plain words. **[?]** marks what could not be confirmed. Sources: `INSTINCT-BATTLES.md` §2.1–2.7a, `CARD-BATTLES.md` §2.52, `js/cardbattle.js` (`CARD_CHANCE`, `_cbTcPlace`, `ENERGY_COSTS`, `INSTINCT`), `js/combat.js`.

### 3.1 A round
- Your side plays, then theirs. On your turn you **plan** an order for each follower, then the turn **plays out on its own** (the planned turn).
- **Each follower has 1 action point a round.** An attack, a block or a move takes it. A FAST follower has 2 (never two attacks); a SLOW one walks 1 hex.
- QUICK STEP, ADRENALINE and DOUBLE TIME give one more. At Instinct level 5 the whole squad has one more.
- STUNNED: it loses its turn. SLOWED: it loses one point. SOAKED: a 25% chance each turn it loses one.

### 3.2 Cards and energy
- **Your hand:** you open with 2 cards (1 energy, 1 tactic) and draw 1 energy and 1 tactic each round; at most 6. What you have not played is discarded at the round's end (energy you have not placed goes to your highest-level follower first).
- **Energy cards** are dropped on a follower (no action). They pay costs. On a follower of the same element the card stays and helps its Secondary and Ultimate; on another, it lasts the turn.
- **Costs:** a follower's Basic is free, its Secondary 1–3, its Ultimate 5–9 (`ENERGY_COSTS`, per form). A tactic card's cost is its own; a **class card** is free for its class and costs its listed cost + 1 for any other. Some cards need one of the energy to be their element.
- **[?]** The "FROM HAND" part of an attack's cost ("2 ENERGY · 2 FROM HAND"): the hand pays too; how the two parts are split is in the code but was not traced for this page.

### 3.3 Tactic cards: what happens when you place one (today)
- **Held for the next basic hit** (the 10 attack cards: HEAVY BLOW, GUARD BREAK, ELEMENTAL SURGE, TAG TEAM, OVERCHARGE, SEEP, FESTER, CORRODE, SPLASH, RIPTIDE): free to place, it changes the follower's next basic hit, this round or later. Dropped on an enemy while the follower still has its action, it also orders that basic hit.
- **The follower's action** (BLOCK, PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK): "Blocking is its action" (the owner, 2026-12-05).
- **At once, no action** (all the others: FOCUS, RALLY, COVER, QUICK STEP, CRUSHING TIDE, LINGER, CONTAGION, VIRULENCE, NOXIOUS CLOUD, UNDERTOW, WASH AWAY, TIDAL SURGE, ADRENALINE, DOUBLE TIME).
- The owner's new types (§5) would change the third group.

### 3.4 Statuses (in turns; a turn is 2 s of a status's old clock, at least 1)
BURNING: damage each turn, and blows (slash, pierce, crush) on it do ×1.25. POISONED: see §2.6. SOAKED: electric, ice and toxic hits do ×1.25; 25% to lose an action. SHREDDED: every hit on it +25%. SLOWED, STUNNED: §3.1. GLITCHED: it may walk, not attack or start a special. ASLEEP: it loses its turn. BLINDED: **[?]**.
**Combos** (`js/combat.js` `STATUS_COMBOS`): CONDUCTS, CHILLS, SEEPS, SEARS ×1.25; SHATTER +40%; FESTERS ×1.5; CONTAGION spreads poison.

### 3.5 Instinct
The squad's shared drive. Ticks come from moving closer (1), same-element combos and statuses (½). 3 ticks a level, up to 5. At a level you choose ENERGY or TACTIC: one more card of it each round. Level 5: +1 action point for the squad.

## 4. The card grammar

One face for every card (`02-grammar.png`). The game's card stays 225 × 315 points.

### 4.1 Zones, read top to bottom
1. **Type band** (top, full width): MODIFY or ACTION for tactic cards (§5); ACTION for the follower's own attacks, BLOCK and MOVE; ATTACH for energy; WORN for equip. Its colour sorts a hand even when the cards overlap (`08-fan.png`).
2. **Cost gem** (top left, over the band): the energy it costs, nothing else. A coin on the gem in an element's colour: one of the energy must be that element. "FREE": nothing. No gem: it is not paid for (energy, equip).
3. **Picture** (the symbol in its hex, or the attack's art).
4. **Kind · element** and **rarity** as six bars (not a word).
5. **Name**, big, one line, the game's condensed italic.
6. **Who** plays it, said once ("ANY FOLLOWER", "BRAWLER CLASS CARD", "ANY FIRE FOLLOWER", "ITS OWN").
7. **Target**: a shape icon and a few words ("1 ENEMY IN REACH", "LINE OF 4 HEXES FROM IT", "ITSELF").
8. **Effect**: three lines at most.
9. **Foot**: the one exception (another class's price, a recharge, how long a field stays).

### 4.2 Keywords: one word, one meaning (`04-keywords.png`)

| Word | One line | |
|---|---|---|
| MODIFY | Changes one of the follower's attacks (today: its next basic hit). Takes no action. | owner's type, 2026-12-06 |
| ACTION | Takes the follower's action point. | owner's type, 2026-12-06 |
| ATTACH | An energy card dropped on a follower; takes no action. | |
| WORN | An equip card: on the follower for good, not played. | |
| BLOCK | Until its next turn, hits on it do half. | |
| PUSH n / PULL n | Moved n hexes away from / toward the one who did it. | |
| TURN, HEX | One of a side's turns; one tile of the floor. | |
| BURNING … BLINDED | §3.4, each in its own colour (the 3D view's status colours, `EFFECTS.md` §3b) | |

### 4.3 Wording rules (the agent's)
**Superseded 2026-12-25 by the script of `CARD-WORDS.md` §3** (the owner's yes): when, what, to whom, how long, But: the catch. Kept as history.
- **Lead with when, then what:** "Its next basic hit: ×1.5 damage…", "Each hit: 15% chance…", "When it blocks a hit: …".
- **Numbers in the battle's units:** turns, hexes, ×damage, %. Never seconds on a battle card.
- **Statuses and moves are KEYWORDS** in capitals and colour; everything else is plain sentence case.
- **Three lines, about 75 characters.** If it does not fit, the card is too complicated or the words are.
- **Say who once.** The class price goes in the foot.
- **Whole hexes.** "2.5 hexes" is a question (open question 8).
- **Body text ≥ 15 px** on the 225-wide card (≈ 11 points in the fan), an upright sans; the monospace and the condensed italic only for names and keywords.

### 4.4 A modified attack: the liquid border (decided 2026-12-07; built in `2026-11-17it`)
The owner, 2026-12-07: "How about when you modify a card, it starts has a border that has a liquid background." Shown a moving mock-up with two colourings, the owner chose **"A: always MODIFY orange"** (not the colours of the cards on it). An attack card with one or more MODIFY cards on it is ringed by flowing liquid in the MODIFY band's orange until the attack fires; its label still names the cards on it. Built on today's battle cards (`js/cardbattle.js` `_CB_LIQUID`, game.html `.cb-liquid`: a 6 px ring, only transforms animated, still when the iPad's reduced motion is on); step 4 keeps it on the new face. Verified: `tests/cardbattle.js` "THE LIQUID BORDER" (the ring on a modified card only, orange, no blur, transforms only). Not checked on a real iPad.

## 5. Card types: MODIFY and ACTION (the owner's new direction)

The owner, 2026-12-06: "I want to make the cards have different types, like modify and action cards. Like modify cards will modify one of the attacks, while action will take a whole action point to execute." Picture: `03-types.png`.

**Decided:** there are types; MODIFY changes one of the attacks; ACTION takes a whole action point.
**Not decided** (the coordinator is asking the owner): which attack a MODIFY card changes; the type of QUICK STEP, ADRENALINE and DOUBLE TIME; the sort of the 28 cards.

**The sort, the agents' draft (not decided):**

| Type | Cards | Today in the code |
|---|---|---|
| MODIFY (10) | HEAVY BLOW, GUARD BREAK, ELEMENTAL SURGE, TAG TEAM, OVERCHARGE, SEEP, FESTER, CORRODE, SPLASH, RIPTIDE | Exactly the `attack: true` cards of `CARD_CHANCE`: already held for the next basic hit, no action. **No rule change.** |
| ACTION (15) | BLOCK, PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK | Already the follower's action. **No change.** |
| | FOCUS, RALLY, COVER, CRUSHING TIDE, LINGER, CONTAGION, VIRULENCE, NOXIOUS CLOUD, UNDERTOW, WASH AWAY, TIDAL SURGE | Today free and at once. **As ACTION cards they would take the action point: a rule change** (the owner's call; the robots' side must follow, below). |
| Undecided (3) | QUICK STEP, ADRENALINE, DOUBLE TIME | Each gives an action point. As an ACTION card, QUICK STEP would pay the point it gives. |

28 in all: the 27 of `CARD_CHANCE` and BLOCK (`TACTIC_BLOCK`). SHUFFLE is not in the sort.

**How the type shows** (the agent's proposal): a full-width band across the top, MODIFY orange, ACTION gold, an undecided card striped grey with "TYPE ?". The same ACTION band goes on BLOCK, MOVE and the follower's attack cards, which all take the action point, so the word means one thing everywhere. The alternative is a small corner tag (§7, option set 3).

**Which attack a MODIFY card changes:** today always the basic hit. The effect's lead names it ("Its next basic hit:"), so if the owner chooses otherwise (any attack, or the one it is dropped on), only the lead changes, not the layout.

**The robots** (`AGENTS.md`: the Circuit's robots play the card battles by the player's rules): drawing the type on a card changes nothing for them. If ACTION cards come to take the action point, that is a rule change, and `js/circuit.js` must match it in the same work, or the gap written in `FACILITY-CIRCUIT.md` §4 (stage RI).

## 6. Before and after (the effects unchanged)

The "after" texts are drawn in `05-tactic.png`, `06-attack.png`, `07-equip.png`. Each "before" is the code's string.

### 6.1 Tactic cards, BLOCK and MOVE

| Card | Before (the code) | After: type · cost · who · target · effect · foot |
|---|---|---|
| HEAVY BLOW | "FREE FOR BRAWLERS · ANY OTHER CLASS 3 ENERGY · Its basic hit, half as hard again, all physical. The enemy is pushed a hex away." | MODIFY · FREE · Brawler class card · 1 enemy in reach · "Its next basic hit: ×1.5 damage, all physical. PUSH the enemy 1 hex." · "Other classes pay 3 energy" |
| SEEP | "ANY FOLLOWER · COST 1 · Its basic hit. The enemy is POISONED for 2 turns." | MODIFY · 1 · Any follower · 1 enemy in reach · "Its next basic hit: the enemy is POISONED 2 turns." |
| TIDAL SURGE | "ANY FOLLOWER · COST 2 (1 WATER) · A line of 4 hexes from it: every enemy in it is pushed 2 hexes and SOAKED." | ACTION (draft sort) · 2 + water coin · Any follower · Line of 4 hexes from it · "Every enemy in the line: PUSH 2 hexes, SOAKED 2 turns." · "1 of the 2 must be water" |
| QUICK STEP | "FREE FOR BRAWLERS · ANY OTHER CLASS 2 ENERGY · It gains one action point: a second order this round." | TYPE ? · FREE · Brawler class card · Itself · "It gains +1 action this round: a second order." · "Other classes pay 2 energy" |
| PERFECT BLOCK | "FREE FOR TECHNICIANS · ANY OTHER CLASS 2 ENERGY · A block: the first blow on it does nothing, the rest half, until its next turn." | ACTION · FREE · Technician class card · Itself · "BLOCK until its next turn. The first hit does nothing; the rest half." · "Other classes pay 2 energy" |
| BLOCK | "ANY FOLLOWER · FREE · Drop it on one of yours: it braces where it stands, taking half damage until its next turn." | ACTION · FREE · Any follower · Itself · "BLOCK until its next turn: every hit on it does half damage." |
| MOVE | (no longer a card; the plate is dragged) | ACTION · no gem · Every follower, always · A free hex in its pace · "Walk up to 2 hexes (1 if SLOW). A FAST one has a 2nd action." · "Now: drag its plate" (kept for `?fan=off` and the plate's hint) |

TIDAL SURGE: "2 turns" is the card's `turns: 2`, which the old words left out. "Every enemy in the line" keeps the code's rule (the one it is dropped on and every enemy within 4 hexes and 30° of the line).

### 6.2 Energy

| Card | Before | After |
|---|---|---|
| FIRE ENERGY | (in the fan, the name only; the shop: "IN YOUR HAND IN A BATTLE: FIRE FOR AN ATTACK · GIVEN UP FOR GOOD: A FOLLOWER AT LV 8 EVOLVES INTO ITS FIRE FORM") | ATTACH · no gem · Any follower · no action · "Pays 1 energy. Stays on a FIRE follower: +10% to its Secondary and Ultimate. Others: this turn only." · "Out of battle: evolves a LV 8+" |

**[?]** The +10% is from `INSTINCT-BATTLES.md` §2.7a as read; it should be checked against the code before it goes on a card.

### 6.3 The follower's own attacks

| Card | Before (shown) | After |
|---|---|---|
| CHAIN LIGHTNING (Thunderhead's basic) | name and cost only | ACTION · FREE · Its own · "Chain · 2.5 hexes a hop" · "Hits each one in the chain. 25% chance: STUNNED 1 turn." |
| EMBER SLASH (Quillstone's secondary) | name, "2 ENERGY · 2 FROM HAND" (effect hidden by CSS) | ACTION · 2 · Its own · Line of 4 hexes · "Every enemy in it is BURNING 2 turns. It ends past them." · "Recharge 1 turn" |
| STATIC VORTEX (Thunderhead's secondary) | the same | ACTION · 2 · Its own · 19 hexes round a hex · "Pulls them in. It shocks them as 2 enemy turns begin." · "Stays 2 enemy turns" |
| QUILLSTORM (Quillstone's Ultimate) | the same | ACTION · 8 · Its own · 16 lines, 6 hexes long · "16 quills, each hits the first enemy on its line." |

The words are `js/cardshapes.js`'s (`cardShapeSays`), tidied. **[?]** The costs (2, 8) are what the squad's cards showed in the test chamber; the STUNNED chance and the recharge were read from the code for the mock, not checked in a battle.

### 6.4 Equip cards (what each does today, in turns)

| Card | Before (the code) | After |
|---|---|---|
| EMBER PLATING | "ELEMENT · FIRE" · "+5% ATTACK" | WORN · Any fire follower · "+5% attack." · Unrefined |
| CINDERBRAND | `proc: { kind: "burn", chance: 0.15, dps: 3, seconds: 3 }`: "BURN: 3 DAMAGE A SECOND FOR …" | WORN · Any fire follower · "Each hit: 15% chance the enemy is BURNING 2 turns (9 damage in all)." · Precision |
| STATIC LOCK | `proc: { kind: "glitch", chance: 0.10, seconds: 0.5 }`: "GLITCH: ITS WIND-UPS FAIL FOR …" | WORN · Any electric follower · "Each hit: 10% chance the enemy is GLITCHED 1 turn: it cannot attack." · Precision |
| THORNS (the STYLE family) | "TACTIC: WHEN IT BLOCKS A HIT, THE ATTACKER TAKES 50% OF ITS ATTACK BACK" | WORN · EQUIP · STYLE · Any follower · "When it blocks a hit: the attacker takes 50% of its attack back." · Refined |

Seconds become turns at 2 s a turn, at least 1 (`CARD-BATTLES.md` §2.52: 3 s → 2 turns, 0.5 s → 1 turn). **[?]** "9 damage in all" is 3 × 3 s; how a burn's damage is dealt across battle turns was not checked. The equip rework would replace these effects; the layout stays.

## 7. Where taste decides (`09-options.png`, `03-types.png`)

**Set 1: the tilt** *(decided 2026-12-07: the owner, question box, "A: Flat (Recommended)"; built in `2026-11-17ix`, step 3)*
- **A · Flat everywhere (recommended; chosen).** Every line level and sharp; the 3D lives in the picture and the gem; the tilt only as a card is picked up or revealed from a pack. Trade-off: gives up the tilted slab the owner approved in 2026-11 (`UI-STYLE.md`, "The 3D cards") on the shop's rail.
- **B · Tilted as today, with the new grammar.** Keeps the approved look; lines slope and the far side is smaller, so it reads worse. The fan stays flat as it is.
- **C · Tilted, flattens when tapped.** The rail keeps the tilt; the card you tap turns to face you. One more animation to build and test.

**Set 2: words or icons**
- **1 · Words with small icons (recommended).** "POISONED 2 turns": the word teaches; the gem and the shape icon are for scanning.
- **2 · Icons first** ("POISONED ⟳2", "⬡1"). Shorter; a new player must learn the icons before any card reads.

**Set 3: how the type shows**
- **A · A band across the top (recommended).** Seen first, at any size, and the colour sorts a hand even with the cards overlapping (`08-fan.png`).
- **B · A corner tag.** Quieter, more room for the picture; read only when the eye reaches the corner.

**Set 4: the body font**
- **i · Upright sans (recommended):** the iPad's own San Francisco, 15 px semibold.
- **ii · The game's bold monospace (today):** the most "terminal" look; wide, and Courier on an iPad.
Names and keywords stay in the game's italic 900 / Barlow Condensed either way.

## 8. Open questions

1. **Card types:** which attack a MODIFY card changes (the basic hit, as today, or any), what type QUICK STEP, ADRENALINE and DOUBLE TIME are, and the final sort (§5). The coordinator is asking the owner.
2. **POISONED means two things** (an enemy's hits weaker; damage to a follower). Keep one word, or give one of them another name?
3. ~~**Flat or tilted** cards in the shop and the collection (§7 set 1)?~~ **Answered 2026-12-07: flat** (the owner: "A: Flat (Recommended)"); built in `2026-11-17ix`.
4. **Words or icons** first (§7 set 2), and the body font (set 4)?
5. **BLINDED** in a card battle: what does it do?
6. **SHUFFLE:** the follower's action, or the cube's option for the round, as its card says?
7. **CRUSHING TIDE:** its card says "half its basic hit", the code deals a quarter of `power`. Which is meant? (Not checked whether those are the same.)
8. **Fractional hexes** ("2.5 hexes a hop"): write it as is, round it, or change the number?
9. **The STYLE rename** of the worn tactic family: with this work, or on its own?

## 9. Build plan (proposed; not started)

Small steps, each one testable. Drawing only, unless a step says otherwise. Rules do not change in any step except 8, and only if the owner decides it.

1. **One card face.** *(Implemented in build `2026-11-17ir`: as below; the band also has ACT TWICE, the third type since; its shades worked out in the script, not CSS `color-mix`, which old iPads' Safari lacks. Verified: `tests/cardface.js`, ten sample cards of every kind drawn in a real browser at 225 × 315, nothing cut or outside the card, the effect in three lines at most at 15 px. Found by it: the target bar holds about 22 capital letters, so step 5's attack targets must be short, e.g. "1 ENEMY + THOSE BY IT".)* A new `js/cardface.js`: `cardFaceHTML(model)` draws the grammar from a plain model `{ type, cost, own, kind, el, rarity, name, who, target, shape, fx, foot }`; the `[[KEYWORD]]`, `{{n}}` markup as in the mock. Its CSS in `game.html` beside `.cd-*`. Add to the bundle order (`tools/bundle.js` reads `game.html`). Test: a new `tests/cardface.js` (models in, the zones present, nothing overflowing at 225 × 315 in the headless shell).
2. *(Implemented in build `2026-11-17iu`: each card of `CARD_CHANCE` (`js/cardbattle.js`) and BLOCK (`js/decks.js` `TACTIC_BLOCK`) has `face` (its effect in the face's markup), `tgt` (the target zone's words) and `shape`; `fx`, the same words plain, is made from `face` as the game loads (`js/cardface.js` `cardFacePlain`), with a card's own `foot` after it (DISCHARGE's "Then spends half its energy"), so every screen that shows the words as text shows the new ones. `js/decks.js` `tacticFaceModel(id)` is the whole model for `cardFaceHTML` (WHO: "<class> class card", "<class>s only", "<element> followers only", "Any follower"; a class card FREE in the gem, another class's price in the foot; a card that asks its own element: the coin, and "1 of the N must be <element>" in the foot); `tacticCardOf` carries it as `face` beside its old `text`. A MODIFY card's target is "One of its attacks" (a new shape, `attack`) and its words lead "That attack:" (or "On a BURNING enemy:", "On a SLOWED enemy:" where the card pays off only on one; TAG TEAM "After that attack:"), since a MODIFY card now goes on any of its attacks and acts on each enemy it hits. "within N hexes" became "in N hexes" to fit the target bar; BURNED became BURNING (the status's own name); the "at once" of ELEMENTAL SURGE and OVERCHARGE went (nothing charges in the card battles); KINDLE's words keep the owner's edit (its own element, for its action point) with the action point said by its ACTION band. The battle hand's tactic cards are tagged TACTIC, never CHANCE (where the type band does not already name them). SHUFFLE's words are unchanged (open question 6). The effects are unchanged: no number or rule moved. Verified: `tests/cardface.js` (every one of the 58 drawn from its own model in a real browser at 225 × 315, its effect in three lines at most, its target whole; its keywords ones the face colours; the plain words the face's), `tests/cardbattle.js` (the slabs' words). Pictures: none in `design/`; shown to the owner in the session.)* **Tactic cards' models.** `js/decks.js`: `tacticCardOf` returns the model's fields (who, cost, target, type) instead of one joined string; `tacticCostWords` stays for the decks builder until it moves. Rewrite each `fx` in `CARD_CHANCE` (`js/cardbattle.js`) to the wording rules, the effects unchanged; `"CHANCE"` tags become `"TACTIC"`.
3. *(Implemented in build `2026-11-17ix`; the owner, 2026-12-07: "Step 3", and of the tilt: "A: Flat (Recommended)".)* **The shop and collection.** Every card the cards screens draw is the one card face, flat: the SHOP (BROWSE, SINGLES, the shelf), the collection's stage, a pack's reveal, the big view and the card picker (`js/cardsui.js` `_cdCard`, its model `_cdFaceModel`). An equip card: type WORN, its kind, its rarity (read out with its tier's name, "RARITY · PRECISION · 3 OF 6"), WHO "Worn by a follower" (a Player card "Worn by you"), its symbol, its short words (`equipShortText`, until step 7 gives battle units). An energy card: type ATTACH, its moving world and 3D gem kept in the art box, and new short words for its two uses (the agent's, provisional; step 6 is still to come): "In a battle: 1 FIRE energy, to pay what a card costs.", foot "Given up: evolves a LV 8" (the sacrifice rule), or "On an egg: it evolves at LV 8, used up. On a FIRE form: its next attack." (the old rule). A tactic card: its step 2 model. The state (IN YOUR HAND, FOUND THIS RUN, LOCKED) is written small in the type band, and the hand's gold and the found teal are a glow round the card. **Kept from the 3D cards (the agent's, to keep approved art):** the element's, class's or species' texture behind the symbol in the art box, and the species' emblem before the kind line. **Gone from these screens:** the tilt, the hologram and its shadow, the back plate, the emitters, the rarity chip on the edge (the 3D slab, `_cdSlab`, stays for the battle's fan until step 4). The labels under a revealed card sit below it (they had been pulled up into the slab's empty corner). Found while building: the fan's script (`js/cardfan.js`) had an escaping helper of the same name as the face's, which made a card with no foot say "UNDEFINED"; the face's is now `_cfaceEsc`. Verified: `tests/cardface.js` (every shop single and energy card under both rules drawn at 225 × 315 in a real browser, nothing cut), `tests/cardart.js`, `tests/speciesart.js`, `tests/cards.js`, `tests/packs.js`, `tests/squadfly.js` (rewritten to read the face); pictures of the shop, collection, reveal and picker in Chromium. Not seen on a real iPad.
4. *(Implemented in build `2026-11-17ja`; the owner, 2026-12-07: "Sep 4", read as "Step 4".)* **The fan.** `js/cardfan.js` and `js/cardbattle.js` `_cbCardHTML`: one face for tactic, energy and attack cards; remove `.cb-card.art :is(.cb-fx, .cb-rc) { display: none; }` and give the art card its effect and shape; the cost only in the gem.
   *What was built:* the hand (energy and tactic cards) is the cards screens' flat face (`_cdCard`), so the fan's 3D slab and the rarity chip on its left edge are gone. A follower's own cards (BASIC, Secondary, Ultimate, and a tactic card placed or ordered) are drawn on the face from the pop-up card they copy (`js/cardfan.js` `_cfOwnModel`, `_cfFace`). Each own card shows the ACTION band and its cost in the gem (`data-cost` on the pop-up card; a basic attack FREE). It also shows its kind and element ("BASIC ATTACK · FIRE", "SECONDARY", "ULTIMATE"), its name and "Its own" ("Yours" for the cube). Its picture carries its damage type's badge; a form with no picture gets its symbol. Its words are the shape words of `js/cardshapes.js` until step 5. Its charge or recharge sits in the foot, and the MODIFY cards on it at the foot's right, with the liquid border (§4.4) kept round it. The pop-up card's own parts stay inside, hidden, so the fan's taps, drags and the tests read them as before. The tab over a card's top now says only what the gem does not: FREE, READY and "2 ENERGY" are the gem's; "1 ENERGY · 1 FROM HAND", the order and "PLACED · TAP TO REFUND" stay. A RESONANCE card's band is RESONANCE, in cyan like its old tag (a type added to the face: `CARD_FACE_TYPES`).
   *Not done, and why:* the cube's options keep the look of their own the owner chose (2026-12-05: "A look of their own"); the pop-up (`?fan=off`, small cards) keeps its picture cards without words, as the rule above was written for the fan's big cards. **The cube's options on the face too: approved** (the owner, 2026-12-07: "Approve all", of the agent's question whether they should be; this replaces "A look of their own" once built; not built). *Approved* (the owner, 2026-12-07: "Approve all"; were the agent's, provisional): the kind words (BASIC ATTACK, SECONDARY, ULTIMATE), "Its own" and "Yours", and the RESONANCE band's colour.
   *Verified:* `tests/cardfan.js` (the hand's bands ATTACH, MODIFY, ACTION and their gems; the Brawler's own cards faced with ACTION, their names and kinds, the old parts hidden; no tab that repeats the gem; the rest of the fan's checks as before), `tests/cardbattle.js`, `tests/cardface.js`; pictures in Chromium at 1024 × 768. Not seen on a real iPad.
5. *(Implemented in build `2026-11-17jd`; the owner, 2026-12-07: "Step", read as "Step 5".)* **Attack cards' words.** `js/cardshapes.js`: one wording for every shape (turns, hexes; the recharge in the foot).
   *What was built:* every follower's attack card says the same facts as before in one wording, in the face's markup (`js/cardshapes.js` `cardShapeFace`, `CARD_SAYS`, `_csSpreadSays`, `_csEveryday`; an Ultimate's `js/cardults.js` `cardUltFace`, `CARD_ULT_SAYS`). The **target** is apart, a few words beside the shape's icon ("1 enemy in reach", "Line of 4 hexes", "5 shots in a fan", "The 18 hexes round it", "19 hexes round a hex", "Chain, 2.5 hexes a hop", "1 enemy + all by it"). The **effect** leads with when ("Each hit:", "Each enemy hit:", "As it opens and as 2 enemy turns begin:") and gives statuses and moves as keywords in their colours. Examples: "Each hit: 15% chance BURNING 2 turns."; "Each enemy hit: 60% of its basic hit. PUSH 1 hex aside. It ends past them."; THUNDERSTORM "Moving with it: 4 bolts a turn, 3 turns.". The recharge stays in the foot. **One word, one meaning (§4.2):**
   - a stun of any kind (a freeze, a stagger) is STUNNED ("Frozen: STUNNED 1 turn" keeps the flavour);
   - an enemy's hits made weaker is POISONED, as the tactic cards already say it (open question 2 is still open);
   - armour eaten is SHREDDED;
   - a push or a throw is PUSH; a pull or a drag is PULL.

   Fractional hexes stay as the code has them ("2.5 hexes a hop": open question 8). The old pop-up (`?fan=off`) shows the same words in one plain line (`cardShapeSays`, `cardUltSays`). Past its small card's 82 letters it shows the effect alone, since the hexes light up as the card is dragged.
   *Found and fixed on the way* (a slip of step 4, in `2026-11-17ja`): on a follower's own card with a picture, the tab over its top ("1 ENERGY · 1 FROM HAND", "2/7 ENERGY") sat at the card's foot. An old rule for picture cards (`.cf-own.art > :not(.cb-art)`) placed it there; that rule now skips cards on the face.
   *Approved* (the owner, 2026-12-07: "Approve all"; was the agent's, provisional): every word of the rewrite. No number or rule changed.
   *Verified:*
   - `tests/cardface.js`: every evolved form's BASIC, Secondaries and Ultimate drawn at 225 × 315 with a long name, a recharge and a MODIFY card in the foot, nothing cut, the effect in three lines; no old status word left; the pop-up's line.
   - `tests/cardbattle.js`: its word checks rewritten to the new words.
   - `tests/cardfan.js`: a follower's tab over its card's top.
   - Pictures of a Quillstone's, a Thunderhead's and a Hammer Slug's cards in a fight, in Chromium.

   Not seen on a real iPad.
6. **Energy cards.** `js/energy.js` `energyCardOf`: the two uses in three lines.
7. **Equip cards.** `js/cards.js`: a battle-unit text beside `equipEffectText` (seconds as turns, `CARD-BATTLES.md` §2.52); `equipKindLabel` reads "EQUIP · element"; the STYLE rename if the owner says so (question 9).
8. **The types as a rule** (only on the owner's decision, §5): the type in `CARD_CHANCE` (`type: "modify" | "action"`); ACTION cards take the action point in `_cbTcPlace`; the robots in `js/circuit.js` the same in the same work, or the gap in `FACILITY-CIRCUIT.md` §4 (stage RI). This one changes rules: a full test run first.
9. **Docs.** `UI-STYLE.md` (the card face), `CARD-BATTLES.md` / `INSTINCT-BATTLES.md` (the types), `CHANGELOG.md`, the `DEVELOPMENT-FRAMEWORK.md` map; the Bible's card pages (`node tests/bible.js`).
10. **Tests to touch:** `tests/cardfan.js`, `tests/cards.js` and any suite that reads card text or `.cd-text`; `tests/bundle.js` after a stamp.

## 10. What was verified and what was inferred

**Verified (seen):**
- The "before" pictures are screenshots of the committed build `2026-11-17hv` (a `git archive` snapshot), in headless Chromium at 1024 × 768, device scale 2.
- The CSS, strings and code quoted in §2 and §6 were read in the files named.
- The proposed pictures render at their stated sizes; the fan board places the cards at the fan's scale (0.73) and was checked by eye.
- The draft MODIFY list is exactly the `attack: true` set of `CARD_CHANCE`; BLOCK and the three block cards already take the action point; the other eleven draft ACTION cards are free and at once today (`_cbTcPlace`).

**Inferred or not checked:**
- "About 7 points" and "about 11 points" are computed (font size × the fan's scale), not measured on a device. Nothing was tried on a real iPad.
- The energy card's +10%, the attack cards' costs, CHAIN LIGHTNING's STUNNED chance, CINDERBRAND's "9 damage in all": read for the mock, not checked in a battle (§6).
- The one-page rules in §3 are taken from the docs and the code as read; the hand's "FROM HAND" cost and BLINDED are marked [?].
- The new type band's colours and glyphs, the keywords' colours (SHREDDED's is the agent's), the zones and the wording rules are the agent's proposals.

## 11. Pictures

All in `design/cards/readability/`. Remake the boards with `node design/cards/readability/shoot.js` (Playwright and Chromium; it opens `mock.html`, a page apart from the game that loads the game's `js/icons.js`, `js/cardicons.js` and its condensed font by relative path; `mock.html?board=<id>` shows one board).

| File | What |
|---|---|
| `before-0-battle-screen.png` … `before-5-shop-equip.png` | The committed build: the battle screen, the hand, a raised card, the attack cards, the shop's tactic and equip cards |
| `01-problems.png` | Today, marked up: the nine problems |
| `02-grammar.png` | The proposed face, zone by zone |
| `03-types.png` | MODIFY and ACTION: the band, the draft sort, band or corner tag |
| `04-keywords.png` | The keywords and their one-line meanings |
| `05-tactic.png` | Tactic cards, BLOCK and MOVE, before and after |
| `06-attack.png` | The follower's attack cards and an energy card, before and after |
| `07-equip.png` | Equip cards, before and after |
| `08-fan.png` | The proposed cards at the fan's real size over the battle screen |
| `09-options.png` | Where taste decides: the tilt, words or icons, the font |
