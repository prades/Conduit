# Effect marks: one symbol language for what dice and cards do

**Status: Implemented** on the normal battle screen, build `2026-11-17wb` (branch `claude/friendly-thompson-w581x0`; the owner, 2026-12-26, shown the draft: "Yes, build it, and show the enemy's marks too"). The code is `js/effectmarks.js` (`FX_FACE`, `FX_CARD`: the table, and the authority), the symbols `js/cardicons.js` (`fx:`), checked by `tests/effectmarks.js`. **On the uniform battle screen too** (`?uniform`) since build `2026-11-17wc`, in place of its own shorthand (§5b). Pictures from the game: `../design/battle/effect-marks-1180.jpg` (the plates, a tap), `effect-marks-enemy-1024.jpg` (an enemy tapped, a small iPad), `effect-marks-log-1180.jpg` (the whole log); the drafts: `effect-marks-draft.jpg`, `effect-marks-draft-screen.jpg`.

## 1. The ask and the answers (the owner, 2026-12-26)

"Interview me to find something to do regarding ui/readability". Two rounds of question boxes:

| Asked | Answered |
|---|---|
| Which screen is hardest to read? | "The symbol language of the upgrades from dice and cards in player cards and battle log" |
| What makes it hard? | "I don't know the symbols" |
| Which iPad? | Regular, 10 to 11 inch |
| On a follower's card in battle | **Symbol + short words** (passed over: symbol + number; plain words only) |
| How the symbols work | **Both together:** the simple effect's symbol on the follower's card, the ability's own picture when it is tapped (passed over: only one per effect; only one per ability) |
| Show whether a die or a card did it? | **No, just the effect** (where it came from shows in the tap) |
| How a log line reads | **Same symbols + result:** the follower's face, the same symbol as on its card, what happened |

## 2. What was there before (build `2026-11-17vv`, seen at 1180 × 820)

- The die's live face is written beside the die (`.dice-chip-face`, 10 px) **over the energy's cubbies**: two of three energy and the count to its Ultimate are hidden behind DENT COMES BACK.
- What a card left on it is a tag at the plate's top right (`.cf-tag`, 9 px; `cardBattleCharged`), over its level; the first two only.
- Both give a name, not what it does. The log says the same (`EMBER HOOD · DICE DENT COMES BACK`).

## 3. What is built

- **A line of marks on each follower's plate, under its energy.** Every plate is 97 px, marks or none (it does not grow and shrink). As many marks as fit have their words, the rest are their symbols alone; two things with the same effect are one mark with a count. The good come before the bad; what stops its order (OVERCHARGED, held, rooted) comes first. The die's name beside the die and the yellow tag words are gone from the plate and from the enemies' labels: the marks say them (their words stay for a screen reader).
- **A tap on the marks** opens a small pane beside the squad: each die face and card on it, its own picture, its name, what it does with the number, and *But:* for the catch. The same tap, a tap on the pane or one anywhere else shuts it.
- **The pane's look, since build `2026-11-17wd`** (the owner, 2026-12-26, of the upright see-through box it was: "I don't like the aesthetic of this screen circled at the top"): **a small sister of the player card**. It leans as the blocks beside it; a dark nameplate with the element's stripe and the creature's picture breaking out of the top; a fitted tile for each thing on it. Each tile has the symbols by the name and the full sentence, never the short words as well (from the owner's word on the player card, §5b). 262 wide (it was 330). The layout is the agent's, provisional. **On the uniform battle screen there is no pane since `2026-11-17wg`:** its tiles are in the creature's own card (§5b); the pane is the screen before it's (`?uniform=off`).
- **The enemy's followers** have the same marks in a dark strip under their labels, and the same pane on a tap. **Only what can be seen is told:** its die, a block that is up, a shield, the card on the attack it is making. A card it holds face down is never told, by a mark or by a word.
- **The log** (the last three lines and the whole log): the face of who did it, the symbol, the words, the other's face, the result. In the whole log a small line under it says which die face or card it was. A line with no mark for it keeps its words. The old texts stay under them for a screen reader.
- A die is not told before it is down. A face spent by the first hit (KICKING LEG, THINS OUT, SHUTS ON IT) leaves only its price. A face shared by a link has no price.
- A bad effect is the good one's symbol broken, in red, never the colour alone.
- **The camera at rest** now puts the fight under the robot's card, and an enemy's label keeps off that card where it can: the labels, with their marks, were behind it.
- `?glass=off` is unchanged.

## 4. The 16 symbols (game-icons.net, CC BY 3.0, as the cards'; none used by a card)

HITS HARDER broadsword · HITS SOFTER shattered-sword · TAKES LESS shield · TAKES MORE broken-shield · DODGES ghost · CAN'T MISS bullseye · MOVES walking-boot · CAN'T MOVE crossed-chains · HITS MORE split-arrows · PUSHES wind-slap · HITS BACK spikes · STANDS FIRM anchor · ENERGY battery-pack · EXTRA TURN fast-forward-button · HEALS heart-plus · HURTS ITSELF broken-heart. A status keeps the icon it has; a change of element is that element's icon.

## 5. Which marks each die face gets (made from the code; in brackets the words used where they are not the symbol's own)

| HITS HARDER | DOUBLE DAMAGE, POWER, COIL · CLASS PAYOFF (BRAWLER), DENT COMES BACK, ONE TRACK |
| HITS SOFTER + HURTS ITSELF | FUMBLE |
| HITS HARDER + ENERGY (+1 ENERGY) | COIL · CLASS PAYOFF (MAGE) |
| EXTRA TURN (2ND READY) | COIL · CLASS PAYOFF (TECHNICIAN) |
| HITS HARDER + TAKES MORE | LOOSE BRICK |
| DODGES + CAN'T MOVE | HALF BURIED |
| PUSHES | GROUND SWELL |
| TAKES LESS | NEW COURSE, CLAW AND CARAPACE, DRAGS THE HOUSE, RIPPLES ON, REROUTES POWER, SEEN IT BEFORE |
| STANDS FIRM | STANDING ORDER |
| ENERGY (COSTS LESS) | CARVED IN, CALM FIRST, CLOSED EARLY, PASSES IT ON |
| MOVES | BITE, STEP BACK, THREE-LEG RUN, LANDS AHEAD, POURS THROUGH, DOCKS ON |
| TAKES LESS (NEXT HIT DOES 0) + HURTS ITSELF | KICKING LEG |
| TAKES LESS + HITS BACK | SPINE CAGE |
| HEALS (HEALED) | GROWS IT BACK |
| HITS MORE | JUMPS THE GAP |
| DODGES (DODGES 1 HIT) + HITS SOFTER | THINS OUT |
| ENERGY (+1 ENERGY) | BANKS THE FIRE |
| an element's icon | ANOTHER VISITOR, ON DISPLAY |
| HITS BACK | SHUTS ON IT |
| TAKES LESS + HITS SOFTER | ONE ROOM DEEPER |
| TAKES LESS + STANDS FIRM | SHUT LID |
| TAKES LESS (GUARDS AN ALLY) | ROOM FOR TWO |
| TAKES LESS + MOVES | DENT AND SLIDE |
| DODGES | GAINS ALTITUDE |
| ENERGY (COMES BACK) | NOTHING WASTED |

Every tactic card has its marks too (`FX_CARD`, 90 and more, from each card's own words: HEAVY BLOW is HITS HARDER + PUSHES, HOLD THE LINE is NEXT HIT DOES 0, OVERCHARGE is HITS HARDER + RESTS NEXT). A status put on keeps its own icon.

## 5b. On the uniform battle screen

**Implemented** in builds `2026-11-17wd` and `wg` (branch `claude/friendly-thompson-w581x0`; main's own `2026-11-17wc`, which made this screen everyone's, had put the marks with their short words on the blocks and in the player card's DIE panel: superseded by this). The owner, 2026-12-26, asked whether the new battle screen should use the sixteen symbols in place of its own: "Use the 16 symbols on the new battle screen too". The same table, the same words, the same tap; only the places are that screen's (`js/battleui.js`; `fxMay`, `fxUniMarks`, `fxUniHTML`, `fxUniLog` in `js/effectmarks.js`; checked by `tests/uniform.js`). Pictures: `../design/battle/creature-cards-1180.jpg`, `creature-cards-1024.jpg`.

- **A block** (yours and an enemy's): the die's face keeps its name, its marks after it, with their words where there is room; what cards left on it is a tab of its own over its name, with the words. The old tab hung at the block's right, on the energy meter of the block above; the order's tab (1ST, 2ND) stays there. An enemy's card held face down is never told.
- **A tap on the tab** is a tap on its block: it opens the creature's card, where each is told.
- **In the creature's card, a tile for each thing on it** (the owner, 2026-12-26, an arrow drawn from each tile of the pane to the card's panel: "What I would like is for [...] this little simplified effects tabs to be inside of this new player or creature roster card"): the DIE panel is the tiles: its die's face first, then each card on it, then, of an enemy, what has been done to it; each with its picture, its symbols and its words in full, never the short words as well (the owner, the same day: "redundant right next to the full text"). They share the panel's room, their words as large as fit (15 down to 11.5 points). With nothing on it: NO ROLL YET, and when its die rolls. **The card never changes size.**
- **Too much to say in full: the short form** (the owner, 2026-12-26, shown the card: "whenever the amount of information on the card gets too long, you can simplify it. Each of those tabs can be simplified into their simplified jargon"): when the tiles do not all fit with their sentences, every one becomes its name and its symbols with their short words (HEAVY BLOW: HITS HARDER, PUSHES), the sentence gone: one or the other, never both. An enemy's status has its own: POISONED is HITS SOFTER, SOAKED and SHREDDED are TAKES MORE, BURNING LOSES HEALTH, SLOWED MOVES LESS, STUNNED LOSES ITS TURN, GLITCHED LOSES AN ATTACK, BLINDED MISSES MORE (`js/effectmarks.js` `FX_COND`; `js/battleui.js` `_uniPcFit`). Picture: `../design/battle/creature-cards-short.jpg`. **The agent's, provisional:** the statuses' short words; that all the tiles go short together, not some; a tile tapped says it in full while the others stay short, tapped again it is short; and, where even the short ones do not all fit (four or more, or an enemy's shorter card on a small screen), the chip at the panel's foot that counts the rest (1 MORE), a finger or a tap on it drawing them up.
- **The log:** a mark beside the words that say the same thing ("With heavy blow", "+1 energy", "60% to hit"), beside its card's own sentence where it has one (HOLD THE LINE), else a line of its own; a plain note has a dot.

## 6. The agent's own choices, to confirm or change (provisional)

1. The short words, and the marks given to each card.
2. **COIL** by class: HITS HARDER for a Brawler; with +1 ENERGY for a Mage; 2ND READY for a Technician.
3. The counts are on the plates only, not on the enemies' labels (no room).
4. The passives (COLD SNAP, JELLY BODY) are told in the log, not on the plates: the ask was dice and cards.
5. ~~The uniform battle screen's shorthand, a second set of small symbols for the same dice~~: **answered 2026-12-26**, the sixteen there too (§5b). What went with it: the shorthand's numbers (blade +40%), which the player card's own words still say.
6. On the uniform screen: the cards' marks over the name, not at the block's right; the tiles' sizes in the creature's card and the chip that counts the rest.
