# Effect marks: one symbol language for what dice and cards do

**Status: Designed in part.** The owner's answers of 2026-12-26 (§1) are decided; the symbols, their words, the layout and the table (§3 to §5) are the agent's draft, **Proposed**, waiting on the owner. Nothing is built. Pictures: `../design/battle/effect-marks-draft.jpg` (before, draft, the key), `effect-marks-draft-screen.jpg` (the whole screen at 1180 × 820).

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

## 2. What is there now (build `2026-11-17vv`, seen at 1180 × 820)

- The die's live face is written beside the die (`.dice-chip-face`, 10 px) **over the energy's cubbies**: two of three energy and the count to its Ultimate are hidden behind DENT COMES BACK.
- What a card left on it is a tag at the plate's top right (`.cf-tag`, 9 px; `cardBattleCharged`), over its level; the first two only.
- Both give a name, not what it does. The log says the same (`EMBER HOOD · DICE DENT COMES BACK`).

## 3. The draft

- **A line of marks on each follower's plate, under its energy.** The plate is 23 px taller, always (it does not grow and shrink), so the shelf is 69 px taller and the INSTINCT and deck strip sits that much higher. Two marks with their words, the rest as symbols alone; two things with the same effect are one mark with a count. The dice name and the tags go.
- **A tap on the marks** opens a small see-through pane (the card pop-out's look, `CARD-WORDS.md`): each die face and card on it, its own picture, its name, what it does with the number, *But:* for the catch, and the symbols beside the name.
- **The log's three lines** are 13 px: a face, the symbol, the words, the other's face, the result.
- A bad effect is the good one's symbol broken, in red, never the colour alone.

## 4. The 16 symbols (game-icons.net, CC BY 3.0, as the cards'; none used by a card)

HITS HARDER broadsword · HITS SOFTER shattered-sword · TAKES LESS shield · TAKES MORE broken-shield · DODGES ghost · CAN'T MISS bullseye · MOVES walking-boot · CAN'T MOVE crossed-chains · HITS MORE split-arrows · PUSHES wind-slap · HITS BACK spikes · STANDS FIRM anchor · ENERGY battery-pack · EXTRA TURN fast-forward-button · HEALS heart-plus · HURTS ITSELF broken-heart. A status keeps the icon it has; a change of element is that element's icon.

## 5. Which symbols each die face gets (draft)

| Symbols | Faces |
|---|---|
| HITS HARDER | DOUBLE DAMAGE, POWER, DENT COMES BACK, ONE TRACK |
| HITS SOFTER + HURTS ITSELF | FUMBLE |
| HITS HARDER + TAKES MORE | LOOSE BRICK |
| TAKES LESS | NEW COURSE, CLAW AND CARAPACE, DRAGS THE HOUSE, REROUTES POWER, SEEN IT BEFORE, RIPPLES ON, ROOM FOR TWO |
| TAKES LESS + HITS BACK | SPINE CAGE |
| TAKES LESS + HURTS ITSELF | KICKING LEG |
| TAKES LESS + HITS SOFTER | ONE ROOM DEEPER |
| TAKES LESS + MOVES | DENT AND SLIDE |
| TAKES LESS + STANDS FIRM | SHUT LID |
| STANDS FIRM | STANDING ORDER |
| DODGES | GAINS ALTITUDE |
| DODGES + CAN'T MOVE | HALF BURIED |
| DODGES + HITS SOFTER | THINS OUT |
| MOVES | BITE, STEP BACK · THREE-LEG RUN · LANDS AHEAD · POURS THROUGH · DOCKS ON |
| PUSHES | GROUND SWELL |
| HITS MORE | JUMPS THE GAP |
| HITS BACK | SHUTS ON IT |
| HEALS | GROWS IT BACK |
| ENERGY | CARVED IN, BANKS THE FIRE, CALM FIRST, CLOSED EARLY, PASSES IT ON, NOTHING WASTED |
| an element's icon | ANOTHER VISITOR, ON DISPLAY |
| by its class | COIL (what each class's payoff shows: open) |

What a card leaves (`cardBattleCharged`): FOCUSED HITS HARDER + CAN'T MISS; STALKING HITS HARDER; SHIELDED, BRACED, BLOCKING, PERFECT BLOCK, BASTION, COVERING, INTERCEPTING, HALF DAMAGE TAKES LESS; COUNTER TAKES LESS + HITS BACK; HURT +% TAKES MORE; IN SMOKE DODGES; STANDS FIRM its own; SECONDARY −1 ENERGY; +1 ORDER EXTRA TURN; OVERCHARGED CAN'T MOVE's chains with NO ORDER; VIRULENT the poison's own icon; a MODIFY card waiting, by what the card does (each card's list to write when it is built).

## 6. Open

1. The draft: yes, or what to change.
2. The same marks for the enemy's followers (their pins on the field)? Not asked yet; the log's draft uses the symbols for both sides.
3. COIL's symbol for each class.
