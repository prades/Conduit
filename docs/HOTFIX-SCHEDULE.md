# The hot fix schedule

What a play test found, one line each: what was seen, what the code does, and what happens to it. Started 2027-01-02 on the owner's word ("Go ahead and address his concerns in the project hot fix schedule"), of **the novice's play test**: an agent played the players' game from a new save, knowing nothing of it, out to beat and trick its opponents, and wrote down everything that did not seem right (asked for by the owner the same day: "a full play test of my game given a novice style of player"). He played build `2027-01-02f`. The F numbers are his.

**How to read it.** *Fixed*: in the code and checked, by the test named. *Yours to decide*: it changes a rule, a look or something you chose before, so nothing was done. *Later*: agreed to be wrong or unclear, not done yet. Every new word on the screen and every number below is the agent's, **provisional**. A new play test adds its own section above this one.

## 1. Broken things, now fixed

| # | What he saw | What it was | Now |
|---|---|---|---|
| F43 | The big picture of a card being played had a floor and shadows, and no creatures in it | **Every close-up in the players' game was empty**: the creature beside its card, the player beside his, the montage of the biggest plays. They are drawn by a camera of their own, and with the low camera on, everything is placed by the game camera. The tests ran without the low camera, so they saw nothing wrong | Drawn by their own camera (`view3d/lowcam.js` `eye`, `view3d/gameview.js` `cutOut`). `tests/montage.js` and `tests/cardplay.js` now run on the low camera |
| F71 | Three battles running opened with no cards, no round, the last battle's log, and about eleven effects nobody played on every creature; one punch then won | The captions of the battle before were still being read when it ended, and the last of them began "your turn" of a battle that was over. The next battle found a turn already on, so its round 1 never began, and every mark kept by its round read as this round's | The captions bring nothing once their battle is over, and a battle begins with no turn. `tests/hotfix.js`; build `2027-01-02r` |
| F67 | Two pulls that did nothing: energy spent, no word | A pull stops at a creature in its way, and a creature that blocks holds its hex. The rule stands; it was told nowhere | NOT PULLED, and why, over the creature and in the log. `tests/hotfix.js`; build `2027-01-02r` |
| F81 | END TURN asks ARE YOU SURE with nothing planned, then refuses | The question came before the rule | No question: the banner says what to do first. `tests/uniform.js`; build `2027-01-02r` |
| F21, F44, F62 | The fight cut straight to a card pack: no last blow, no YOU WON until after the pack | A win is paid as the last enemy falls, while the battle is still closing; the pack was torn open at once, over the blow. **Every first win over a robot**, not the tutorial alone. And the tutorial's battles had no YOU WON page at all | The pack waits for the page (`js/results.js`), and the tutorial's battles have the page. `tests/hotfix.js`, `tests/results.js` |
| F59 | "2 ORDERS, HALF" on a follower in a new battle, with nothing played on it | JAB's mark is the round it was played in, and it was kept after the battle. In the same round of the **next** battle that follower really did hit for half | Every such mark goes with its battle (`_cbFocusClear`). `tests/hotfix.js` |
| F31 | DICE CORE says LOCKED IN BATTLE in the hallway | The dice of the first battle were never put away, so DICE CORE stayed locked for good | Put away as a battle ends. `tests/hotfix.js` |
| F15 | His first MOVE in the game did nothing, and nobody said why | The robot's egg moved first and took the spot; the way being shut was told nowhere | In that lesson the egg keeps off your way and your spot. In any battle a MOVE that cannot begin says SOMEBODY IS IN THE WAY, IT STAYS. `tests/hotfix.js` |
| F34 | A card he took back was still announced as the round played | UNDO left the card's line in the battle log | The line goes too. `tests/hotfix.js` |
| F12 | Tapped a robot down the hall: nothing | Too far to talk, told by words he did not see | You walk up to it. No fight starts by itself. `tests/hotfix.js` |
| F3 | The PACK's title and CLOSE button under the top bar | The pages did not count the bar's strip | They open below it |
| F1, F9 | The tutorial's hint over the room's name | Same place on the screen | It stands below the sign, and below the words while somebody speaks |
| F64 | The sponsor's CHALLENGES over the robot's goodbye | It waited for nobody | It waits while somebody speaks, 20 seconds at most. `tests/hotfix.js` |
| F28 | TAP OR PRESS E on a tablet | One text for every device | TAP, on a touch screen |

## 2. Unclear things, now said or shown

| # | What he saw | Now |
|---|---|---|
| F8 | The map named neither the Main Hallway nor Toasty | The map names the ground floor's rooms, and a dot with the robot's name shows where the tutorial sends you |
| F17 | In the lesson the camera drifted off while he read, and what he reached for had moved | It keeps still in the tutorial's lessons. In every other battle it drifts as you asked |
| F18 | "Time for a big attack", of an attack weaker than the basic one | The line says what energy is for, and asks for the second attack without calling it big |
| F19 | The Crystal tells him to step back, then calls it a bad move | "Oops! My mistake" |
| F26 | "The Ice Carrier": a what? | The quest says THE ICE CARRIER, THE ICE ROBOT |
| F32 | QUICK STEP and JAB: still two orders, he thought | It was three all along. The follower now wears **+1 ORDER** while its two tiles do not show the third, and the card says THREE ORDERS THIS ROUND |
| F33 | A BLOCK dropped on the wrong follower made the other one block | Refused, in words: THIS BLOCK IS ...'S |
| F39 | His hand shrank from five cards to two | The Instinct lesson says the rule: each round you draw as many cards as your Instinct level |
| F42 | The Ice Mage's egg rose out of reach four rounds running | In the lessons a robot's egg that rolls GAINS ALTITUDE rolls again |
| F44 | One hit took a whole egg, after hits of 2 | The Crystal says "I made your hits super strong" |
| F48 | One tap evolved the wrong one, with CAN'T BE UNDONE written under it | ACCEPT asks again first: TAP AGAIN, with the form's name |
| F51 | The Crystal's own evolve page was a small list; the wheel from the roster was "a hundred times better" | The Crystal opens the wheel |
| F58 | His only card said ONLY IN SETUP, and no SETUP came | It wanted energy he did not have. The card now adds IT NEEDED 1 ENERGY |
| F66 | His attack dropped on his own follower: OUT OF ITS REACH | It says THAT ONE IS YOURS |
| F20, F40 | "I can't scheme without numbers": nothing said what an attack would do before he picked it | **Every attack card says its damage** (the owner, 2027-01-02: "Show damage numbers before I pick an attack"), and the enemy's health bar says what your orders would take off it, or KO. `INSTINCT-BATTLES.md`, "The number too"; `tests/attackguess.js`; build `2027-01-02r` |

## 3. Yours to decide

Nothing was changed for these. The ones the agent would do first are on top.

| # | What he felt | The question |
|---|---|---|
| F61, F58 | One or two cards a round for three creatures; his Mage had no energy for an attack in three rounds | Instinct 1 deals one card. Deal at least two or three? This is your rule of 2026-12-27 |
| F25, F46, F52 | He picked the FIRE EGG, and it is white, listed NEUTRAL, and may become any element; then the SHIFT deck came with WATER energy for creatures of other elements | Should an egg keep the element it is sold as? Should the deck's energy follow your creatures? |
| F5 | He wanted the Brawler and the Technician "picked" him; nothing said what the three classes are | Let the player choose, or say a line on each? |
| F65 | A tap meant for the camera button started a fight | A robot's question is tapped anywhere on its box. A YES button? |
| F29 | Every card he won and added took WIN CHANCE down: 60, 50, 45 | It is the average rating of the deck's cards, a stand-in formula. Hide it until it is measured, or call it something else? |
| F37 | He waited fifteen seconds before a card's picture, not seeing the small TAP | You asked that it hold until a tap. A bigger TAP? |
| F49 | His own evolution: half a second, and back to a list | A show of its own for evolving? |
| F47 | The small print lets him evolve all three at once, before the story asks for one | Allowed on purpose since 2026-12-20. Leave it? |
| F63 | LEVEL 10, MAX LEVEL, after three fights | The tutorial's fights pay that much. Slower? |
| F16, F11 | The close camera after a round shows two creatures and no board; the walls' flat black tops | A look: as it is, or changed? |
| The Carriers, one against three | After battle 2 four robots in a row sent ONE creature against his three; plain punching beat every scheme | **Decided 2027-01-02** ("Yes, have the Carriers send out two creatures"): two from the first fight, build `2027-01-02u` (`FACILITY-CIRCUIT.md` §2.12). Still open: should more robots say their plan first, as the dancer does? |
| "!" over a MOVE that then earns nothing | Found by a test, 2027-01-02, not by him: a hex marked "!" earns Instinct by where all stand as you plan; an enemy that goes first and walks up to your creature leaves the move no nearer, and it earns none | **Decided 2027-01-02:** no. "if the enemy takes your spot and you're unable to move or you don't move enough to increase or decrease the distance then you don't get instinct". The game does this already; a test holds it (`INSTINCT-BATTLES.md`, THE CREATURE TELLS YOU). Still open: should moving AWAY earn too? It earns none today |
| F42 | A creature nobody can hit, four rounds running (mended in the lessons only) | A limit in every battle? |
| F77, F62 | A win pays 10 shards; a card costs 90 to 250, a recruit 200; the shop buys at 5 what it sells at 90 | Is the pace right? |
| F82, F20 | "WEAK!" read as a feeble hit, when it is a strong one on a weak spot | Another word, like STRONG HIT? |

## 4. Later

- **F14** the first battle says HAND 0 DECK 0. True (that lesson has no cards), and it reads like a fault: hide the two until there are cards.
- **F6** the COMMAND CENTER's open slots show full health bars.
- **F7, F38, F23** the dice faces' names and the cards' own words (SHREDDED, ON ICE, STACKER) say nothing to a beginner. The labels exist one tap deeper.
- **F10** nothing teaches turning the camera.
- **F35** eggs in a battle have no names on them.
- **F36** energy of its own element is THIS ROUND ONLY on an egg, NEUTRAL is KEPT: nothing says why.
- **F60** a card burned gives Ember Hood its energy only as the turn ends, after he could use it; and nothing says how to burn one.
- **F84** STAIRS UP: a tap on the steps themselves walks nowhere.
- **F80** your own computer can stand in front of a creature of yours and hide it.
- **F72** the dice's results stand on the tiles a moment before the dice are thrown.
- **F83** a robot says "take the pack" when a win gives none.
- **F85** holding a finger on the floor opens a rule book nobody tells of, with old lines in it: "six elements" above twelve, "evolves at level 8" against "at any level", "your own gun".
- **F70** the deck's list cannot be scrolled without lifting a card.
- **F76** once, a tap in the arena walked him back to the hall and opened THE BOARD: not seen again.
- **F79** the quest goes from Chapter 1 to 3; Chapter 2 waits to be stumbled on (the quest line's).
- **After EDIT DECK**, the YOU WON page does not come back.
- **F2** ROGUELITE, on the title. **F50, F57** THE BOARD: a tap walks past it, and the Crystal shows it while you stand behind it (the quest line's, `QUEST-LINE.md` §7).

## 5. What he loved (leave these alone)

The battle's ? button and its clips. Tearing a pack open. The room where you pick an egg. The card shop and its keeper. FORMATIONS. The evolve wheel ("best screen in the game"). Everybody's dice rolling in round 3. The level 10 knockout. The deck builder. SPONSORS. TOXIC PODS in the hallway. The Crystal's "The top one? Nobody asks about that one."
