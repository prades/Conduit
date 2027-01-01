# Code cards: redeeming a code, and names

> **2026-12-11: the gift clone is gone** (the owner, 2026-12-11: "Bugs and clones are gone in this new game. No predators"; "the whole clone system goes", the code card's gift clone with it; branch `claude/start-game-project-HSh7Z` over build `2026-11-17jt`; not stamped). "Kylie" and "frommatt" are still codes and give nothing for now; typed, they say THIS CODE GIVES NOTHING FOR NOW. **Answered** (the owner, 2026-12-11, asked what they give instead): **"Nothing for now"**, as built. "WATER" still gives its egg. The naming system (`unitSetNick`) stays, with nothing naming a unit now; **a follower's name is saved with it** since 2026-12-11 (`js/facilitysave.js` `followerRecord`, and back from a fall: `js/game.js`; till then only a clone's was saved; `tests/redeem.js`).

> Status: **Implemented** (build `2026-11-12e`, branch `claude/code-card`; the once-per-save rule built first, then taken out); **not playtested**, not tried on an iPad. Spec of the owner's ask and the agent's readings, with what is still open.

## The ask (the owner, 2026-11-12)
- "Go ahead and make a code card feature for my game."
- Of the agent's questions: a code the player **types in and redeems**; on **the pack/card screen**; first **once per save**, then the owner took that back: **"It shouldn't mention anything upon save, and it shouldn't be only once."**
- What a code gives, for now: **"a lvl 20 mantis clone that's integrated with the mutator clones"**, the **Tank**; the message **"Emotional Support 💚"**, it "adds to squad".
- **The codes: "Kylie" or "frommatt"**; the creature's name is **Emotional Support**; "add a naming system".

## What it does
- **Where:** the Cards sheet's **SHOP** tab (`js/cardsui.js` `_cdRedeemBox`): a REDEEM A CODE box (an input and a REDEEM button; Enter works), under PACKS (above the MARKET until the card shop's stage 2, which removed it). **On the hexagon floor (`?hexfloor`)** the Cards sheet has no SHOP tab (the card shop's counter sells there, `CARD-SHOP.md` §4 step 2): the box is under THE COLLECTION on its CARDS tab. What the last try said stays under it (green when it worked). **Nothing in it speaks of saving or of once.**
- **The codes** (`js/redeem.js` `REDEEM_CODES`): `kylie` and `frommatt`, in any case and with spaces round them. Each is the gift `emotional_support`. To add a code or a gift, add a line to `REDEEM_CODES` and `REDEEM_GIFTS`.
- **The gift:** a **level 10 mantis tank clone** (the cap since build `2026-11-17gj`; level 20 before, when the cap was 100), named **Emotional Support 💚**, made by `makeClone` at the Crystal at full health (the same thing the Clone Bay builds; no splices or shards paid). A message, **EMOTIONAL SUPPORT 💚 JOINS YOUR SQUAD**, floats up. For a Mutator it is **the Mutator's one (primary) clone**, with no upgrades and nothing invested, as the rule of `docs/MUTATOR.md` makes it; it takes the squad's orders like any clone.
- **As often as it is typed:** nothing is kept of a code (it is not saved, and there is no "used"). With room for a clone, each try makes the gift.
- **A clone already out refuses it** (one at a time, the Mutator's rule: *DISMISS YOURS FIRST, THEN TYPE THE CODE AGAIN*), and so does a try before a run has started. An unknown or empty code says so and gives nothing.
- **The name** (the naming system): any unit may carry `nick`; `unitTypeLabel` (`js/levels.js`) shows it wherever the unit's name is shown, in capitals, instead of its kind ("MANTIS CLONE"). `unitSetNick` cleans it: trimmed, 24 characters at most, no control characters. A clone's **save record, its fallen body and its place in the respawn queue keep it**.

## PLAYTEST: squads and a deck for testing (Implemented, build `2027-01-01p`; the owner, 2027-01-01)
- **The asks:** "Make a code that I can redeem that gives me a deck that would allow me to test wide variety of things that need to be tested"; then "Give me some followers that also are added to my roster and onto my squad [...] They will go with this deck".
- **The codes** (any case, with or without spaces; `js/redeem.js` `TEST_SQUADS`, `TEST_DECK`; the picks the agent's, PROVISIONAL):

| Code | Brawler, Mage, Technician | To try |
|---|---|---|
| PLAYTEST | ELECTRO SKINK, SILVERHOOD, IGLOO SKATER | the three combos: ELECTRIC and ICE on SOAKED, METAL on SLOWED |
| PLAYTEST 2 | QUILLSTONE, ROTSHARD, AMBERLASH | the discard piles: FIRE, TOXIC, ROCK |
| PLAYTEST 3 | DUSTJAW, VOIDSTAR, HAMMER SLUG | holding ground, pushing, blocking: GROUND, FLUX, CORE |
| PLAYTEST 4 | HYDRA STONE, THORNWHIP, MANTA RAY | bringing cards back and healing: WATER, BLOOM, with ELECTRIC |
| TEST DECK | (the squad you have) | the deck alone |

- **The followers:** evolved, at the level of your best follower (`EVOLVE_LEVEL` at least), healed. A form you have already is the one called; none is made twice. Who was in the squad waits at the Crystal. They are ordinary followers, saved as any.
- **The deck, TEST DECK, 30 cards**, made anew each time and put in use: SPLASH and TREMOR STEP (SOAKED and SLOWED); SEEP ×2, DUMP TRUCK, FEED THE FIRE, SPRING TIDE, MEND, UNDERTOW, BRACE, ELEMENTAL BLOCK (the jobs and blocking); GREENHOUSE, SMOKE BOMB (SETUP, with UNDERTOW and DUMP TRUCK); SNOOZE BUTTON, PLASMA DRIVE, POWER SHARE (energy); DOUBLE DOSE, WRECKING BALL (the montage); 12 energy, shared out over the squad's elements. Only what you are short of is given. The other decks stay as they are.
- **Refused, saying why:** in a battle; before the starter pick; a squad during the tutorial; with five decks and no TEST DECK among them.
- **What owning them changes:** no element is marked as found by the code (`elementHadAdd`), but PLAYTEST 4's two are read elsewhere: a save that holds a WATER follower counts as having had WATER when it is next loaded (`js/facilitysave.js`), and OUT OF OFFICE pays shards in its egg's place to who has a BLOOM follower (`circuitPrizeShards`).
- **Open:** cards sold and the code typed again, they are given again, and any player who knows the word can use it: take the codes out, or lock them, before the game is given to strangers.

## The agent's readings (PROVISIONAL; the owner's answer to "who may redeem it, and with a clone out" was the message above, not a rule)
1. **Any class may redeem it** (a gift is not growing a clone). It is the Mutator's primary clone only for a Mutator; for another class it is an ordinary clone (it comes back at the Crystal if it falls).
2. **Either code gives the gift, every time.**
3. **A clone already out refuses the code** instead of replacing it; the player dismisses their clone and types it again.
4. The mantis is **level 10 (the cap) with no experience credited** to the Mutator.

## Out of scope / open
- **No screen renames a creature yet**: only a code names one. A rename box (on the unit card or the roster) is the next step if wanted, and the names of followers are not saved yet (only a clone's are).
- A named clone kept in a **specimen capsule** loses its name (the capsule record, `js/specimen.js`, does not carry it).
- More codes and gifts (packs, cards, items) are not designed; the table is ready for them.
- **"WATER" gives a water egg** (Implemented, build `2026-11-17fi`, branch `claude/water-brawler-look`; the owner, 2026-11-29: the first water followers come from a code card that gives a water egg; of the word: "Water is good"; 2026-11-30: "Next merge"). The water line's stage 5 (`WATER-LINE.md` §13.6). `REDEEM_GIFTS.water_egg`: a follower made at the Crystal by `spawnFollowerAtCrystal("water")` (`js/helpers.js`), as a bred egg or a starting follower is: its role, stats and level as theirs, a WATER energy card in its slot, free; it evolves by the normal rule (at `EVOLVE_LEVEL` with its card) into its role's HYDRA STONE, TIDESTRIDER or DIVEPOD. Its egg: the grey-crystal egg tinted `#2f8cff` with a blue glow (`js/hdsprites.js` `HD_EGG_TINT`; THE AGENT'S, PROVISIONAL, until a water egg is baked; the 3D view draws it as the plain grey-crystal egg). **Who and how often: open** (`OPEN-QUESTIONS.md`, the water line, 16); the agent's reading, PROVISIONAL, is the existing codes' rule: any class, every time it is typed once a run has started, nothing kept of it; no clone cap applies (it is a follower). Water stays `unfound`: no recruit, pack or creature is water.

## Files and tests
`js/redeem.js` (new), `js/cardsui.js`, `js/levels.js`, `js/mutator.js`, `js/facilitysave.js`, `js/facilityplay.js`, `js/game.js`, `game.html` (the script, the box's style). `tests/redeem.js` (12 checks; the WATER code's three: the egg every time, in any case, for any class; its growth into each role's water form; water still unfound elsewhere; the gift and its level, kind and name; the Mutator's primary clone; case and spaces and every time; unknown and empty codes; a clone out or before a run; the name's cleaning; a clone's name through the save; the shop tab's box and that it does not speak of saving or of once).
