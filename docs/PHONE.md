# The phone layout

> **Status: In progress (begun 2027-01-02). Nothing of it is built. A phone is still told PLAY ON AN iPAD** (`game.html`'s head, `deviceIsPhone`; the owner, 2026-11-11) **until the owner says the phone opens.**
> Branch `claude/start-game-project-HSh7Z`.

## 1. What the owner said (verbatim, in order)

- 2027-01-01, in passing, of the game's optimization: "And I might be interested in moving to a phone layout, so let's keep an open mind towards that and also look into actually making this into an application".
- The same day: **"We're not changing the layout for the pads or the computer"**.
- 2027-01-02: **"Start the phone layout"**.
- The same day, as the work began: **"Remind me to have it to the phone set up is basically like set up to where you don't have to travel around the map. It just shows you the opponents you have unlocked and lets you play against them."**
- The same day, shown today's game on a phone's screen held upright (`../design/phone/today/today-upright.png`): **"Stuff is gonna have to be modular so you click it and it pops up and hide the other stuff and also remove those HP bars at the very top"**.
- The same day, shown the agent's sketch of the battle screen (`../design/phone/stage2/battle-sketch.png`): **"Should divide it out into the different phases so obviously you have the set up phase and that's we have access to a majority of your cards and then it switches to the battle and I was thinking that you would be able to slide through the different cards. You have hold one to read the effect and see the enemies health bars and be able to click on them and do the attacks select different attacks and select your creature and it would show the different cards and it would show you if you could modify that card or it would instead of instead of showing you the card itself it just kind of highlights your attack or your block and it also if you keep sliding over, you can see like double action cards"**.
- The same day, shown the second sketch (`../design/phone/stage2/battle-sketch2.png`, a row of the enemies' health bars at the top): **"Bars are gonna be on the creatures themselves on the tiles. I think that would look smoother, but you should also be able to look at the enemies stuff if you click the pop out."**
- The same day, shown the battle screen's first slice (`../design/phone/stage2/battle-built.png`): **"I need to turn order present. I need to have those little icons of the creatures and when they go."**
- The same day, of the play-out's caption box lying over the cards (circled on the picture, an arrow up): **"This can be condensed and moved away above the cards or if you want to hide the cards whenever the battle is playing out, you know"**.
- The same day: **"What about viewing the enemy creatures roster so you should be able to see the enemy rivals icon and click it to reveal information about his followers and on the main screen battle screen it should show his instinct level and other stuff"**.
- The same day: **"Try to find some new perspectives that would make it more engaged on the battlefield like zoomed in be a little bit behind the followers"**.
- The same day, shown SIDE, BEHIND, SHOULDER and LOW and asked which, or something between two: **"3/4"**.
- The same day: **"Make it to where whenever you pick up an attack that needs a target. It switches perspective to a top down."**, then at once: **"But gradually"**.
- The same day, of the pick's view from straight above and the strip's plain tiles: **"Not so 90° make it a little tilted and I want to see the card on those tax"** (*"tax" read as "attacks": the iPad's dictation*).
- The same day, of the phone's flat dark blocks and their words: **"More icons and glass design"**.
- The same day: **"Make sure the full battle can be conducted and check undo, and make the full game HAVE A MORE READABLE SETUP PHASE, maybe it blurs the edges a little bit and I mean it'll only do this if you have a set up card and have the energy for it it should probably skip this phase if you don't have any cards that you can play but have it blur the edges and highlight your action cards or whatever cards that you can play."** (the SETUP part is the whole game's: `INSTINCT-BATTLES.md` §9.52).
- The same day, of the agent's question whether "3/4" was a three-quarter angle or the third and fourth pictures: **"Build on 3 and 4"**.
- The same day, of the dice's tiles with their words cut short: **"Can you make it to where you adjust the text to where it fits inside those boxes"** (`DICE-CORE.md`, The words fit their boxes).

## 2. What that decides

1. **The iPad's and the computer's layout do not change.** The phone's is a layout of its own, used only where the device is a phone (`deviceIsPhone`).
2. **No walking the map on a phone.** The phone shows the opponents you have unlocked and lets you battle them.
3. **Modular:** a thing is tapped and comes up, and the other things are hidden while it is up.
4. **The health bars at the very top go** (the old phone code's three green bars, with its ULTIMATE bar and NEW GAME under them: the 2D game's phone layout of before 2026-11-11, still drawn when the gate is passed).
5. **The battle screen is divided by phase** (the owner's words of the sketch, above): a SETUP screen, where most of your cards are at hand; then it switches to the battle.
6. **In the battle you slide through the cards**, and **hold one to read its effect**.
7. **The enemies' health bars are seen and can be tapped**, to do the attacks. **The bars are on the creatures themselves, on their tiles of the battlefield** (the owner, of the second sketch: not a row at the top); **an enemy tapped opens a pop-out of its details.**
8. **You select your creature and it shows its cards**, its different attacks to choose from.
9. **A card that modifies is not shown as a card there: the attack or the block it can go on is highlighted.**
10. **Sliding further over shows the other cards**, such as the ones that give two actions.

## 3. What the game is on a phone today (inspected 2027-01-02, build `2027-01-02j`, the gate passed with `?anydevice`)

A real browser as an iPhone, 844 x 390 sideways and 390 x 844 upright (`../design/phone/today/look.js`; pictures beside it). The 3D view and a card battle both start and run with no error.

- **Sideways:** the iPad's own layout, far too big for the screen: the top bar, a robot's talk box and the squad's bar cover the map; in a battle the plates, the talk box and the hand lie over one another and over the field.
- **Upright:** the old phone layout comes back over the 3D game (the three green health bars, ULTIMATE, NEW GAME, GUARD and STUN, the round menu, CALL BACK buttons); in a battle the battle screen's plates are drawn over it, on top of one another, and the hand runs off the right edge.

Neither can be played. Nothing of the old phone layout is to be kept by default (its health bars are named for removal; the rest is the 2D game's).

## 4. The owner's answers (2027-01-02, by question boxes)

| Asked | The owner's answer |
|---|---|
| For the phone layout, how is the phone held? | **"Upright"** (one-handed; the battlefield on the top half, your cards and creatures below, each part coming up on a tap) |
| There is no map, and a phone keeps its own save apart from an iPad's. Which opponents does a new phone player have unlocked? | **"A few to start, wins unlock more"** (start with the Main Hallway's Carriers; beating one unlocks the next opponents, in the order the story meets them) |
| What squad and deck does a new player begin with? | **"They pick, like the tutorial"** (a starter deck and their first followers from simple pick screens, the choices the tutorial gives on an iPad) |
| Besides the opponents' list and battles, what should the phone let you open? | **"Deck builder, Card collection and packs, Card shop, Roster"** (all four) |

## 5. Stage 1 as built: the home screen (2027-01-02; **Implemented** on the branch, only with `?phone`; not on main)

- **The switch** (`js/config.js` `enginePlan`'s `phone`): `?phone` in the address, never the website's background. Without it nothing of the phone runs. A real phone is still turned away; `?anydevice&phone` opens it on one to try. Off the web the players' game as a phone is `?phone&engine=3d&battles=cards&instinct&uniform`.
- **The home screen** (`js/phone.js`, `#phoneHome`): over the world, under the game's own sheets. CONDUIT and your shards; OPPONENTS, a plate each for the robots you have unlocked (its name, element, level, how many creatures, NEW or BEATEN, its colour down the side); how many are locked; four buttons, DECK, CARDS, SHOP, ROSTER.
- **A tap on an opponent** starts its card battle: the player is put beside the robot, unseen, and the robot's own challenge runs (`circuitChallenge`), so every rule, prize and line is the game's. Checked with TOASTY and with BRAK from downstairs. The home screen is down while a challenge, a battle or the page after it is on, and back after.
- **Who is unlocked** (`phoneUnlocked`): the order is the Main Hallway's line of Carriers, then downstairs (BRAK, SUDS, GRAVEL, SIR SALVAGE, OUT OF OFFICE); **two are open in a new game and each robot first beaten opens one more**. Read from what the save already keeps (the robots' first defeats); the phone saves nothing of its own. *The two, and the order downstairs, are the agent's, PROVISIONAL* (two: the number the hallway has out). SNARE is not on the list yet (his match is Side Quest's to start).
- **The old phone layout's pieces are hidden on the phone:** the health bars at the very top (the owner's), its NEW GAME chip, round menu, tool strip, and the map's squad bar.
- **The four buttons open the game's own sheets as they are** (the cards sheet on its DECKS or CARDS tab, the shop, the roster): they are the iPad's, not yet arranged for a phone.
- **Verified:** `tests/phone.js` (8 checks); a real browser as an upright phone (390 x 844): the home screen, a tap, the battle begun (`../design/phone/stage1/`). **Not verified:** on a real phone.
- **Every word on the screen is the agent's, PROVISIONAL.**

## 6. Stage 2, first slice as built: the battle screen (2027-01-02; **Implemented** on the branch, only with `?phone`; not on main)

`js/phonebattle.js`, a screen of its own over the battle. The iPad's battle screen is hidden on the phone by one rule (all but the robot's talk and the play-out's captions) and is untouched everywhere else. **No rule is changed:** every order goes through the game's own calls, so a battle on a phone is the same battle.

- **The top** says the phase: SETUP · BEFORE YOUR TURN; YOUR TURN with the round and how many are still to play; the round PLAYING.
- **The field** is the top part of the screen (the battle's camera is told so: `phoneBattleOpen`, read by `js/cardbattle.js` `_cbIdleOpen`; the battle may zoom out to 0.5 on a phone). **A health bar is on each creature at its tile**, green for yours and red for theirs (the owner's). A tap on an enemy aims at it (its bar ringed yellow); **a tap on it again opens its pop-out**: its health, the energy on it, its statuses. A tap on one of yours picks it.
- **Your rival** (the owner: "the enemy rivals icon and click it to reveal information about his followers [...] his instinct level and other stuff"): beside the phase at the top, a chip with the robot's own picture and name, **INSTINCT and its level** with its bank, and its hand, deck and discard pile under them (the numbers of the iPad's tile, `_cfRobInfo`). **A tap opens its roster:** the same numbers, and each of its followers with its little picture, a health bar and number, the energy on it and its statuses; one that is down is marked DOWN. A tap on a follower there aims at it and closes the roster. `../design/phone/stage2/battle-rival.png`. Your own Instinct level is on the strip's head line, beside the energy at hand.
- **The order** (the owner, of the first slice: "those little icons of the creatures and when they go"): under the top, the round's order as a line of the creatures' little pictures, both sides, the first to go first and biggest with FIRST (or TIED) under it, an arrow to the next, "=" between two in a tie; yours ringed gold, theirs red. It is the iPad's line's order (`cardBattleRoundOrder`) and its pictures (`_fxFace`). As the round plays out the one going is first with NOW under it, and each one done leaves. A tap on a picture is a tap on that creature. `../design/phone/stage2/battle-order.png`.
- **While the round plays out the cards are away** (the owner, of the caption box over the cards: "condensed and moved away above the cards or [...] hide the cards whenever the battle is playing out"): your creatures' tabs, the strip and the foot are hidden, the field has the whole screen, and the game's own caption (what is happening, NEXT, the speed, SKIP TO END) stands condensed at the very bottom in their place. They come back with your turn. `../design/phone/stage2/battle-playout.png`.
- **Also hidden on the phone:** the old round QUEST and SET buttons (they showed once the cards were away).
- **The camera, measured with every frame drawn** (`../design/phone/stage2/cam.js`): it holds at 0.5 while you plan and through three orders. The battle opened at 1.55 for a moment before drawing back, so on a phone it opens at 0.6 (`PHONE_BATTLE.zoomOpen`, the agent's). *A script that steps the battle with no picture makes the camera's fit run away (it reads the drawn frame): a thing of such a script, not of the game.*
- **Your creatures** are three tabs (name, health, energy on it, a tick once it has its order). The picked one's cards are the strip under them.
- **The strip slides sideways:** its attack, secondary, Ultimate, BLOCK and MOVE first, then the cards of your hand it can play (those that give two actions, team cards, the rest). Each tile: what it is, its name, its price or FREE, its order's number once ordered, and why not when it cannot be played.
- **Glass, and icons** (the owner: "More icons and glass design"): every block of the battle screen and the home screen is the game's glass (see-through, a gloss across it, a bright lip), leaning as the iPad's blocks lean, its inside upright; no blur where the game has none (`body.noblur`). What was a word is a symbol of the game's own (`js/icons.js`) with its number: a heart for health, the element's gem for energy, the brain for INSTINCT, the hand, the deck and the bank; a creature's tab has its little picture and its class's mark; UNDO, FORFEIT and END TURN carry the iPad's own marks; on the home screen an opponent's plate has the robot's own picture and its element's gem, and DECK, CARDS, SHOP and ROSTER each a symbol. `../design/phone/stage2/glass-and-icons.png`.
- **Each tile is the card itself** (the owner: "I want to see the card on those [attacks]"): the card's own face, small, a creature's attack, block and MOVE cards and a hand's card alike, made by the game's own makers (`_cbCardHTML`, `_cfFace`), so a card looks on the phone as on an iPad. Over it: its order's number, CAN BE MODIFIED when lit, why not when it cannot be played (and it is greyed). Held, it opens at full size. `../design/phone/stage2/battle-cards.png`.
- **A MODIFY card is not shown as a card: the attack or block it can go on is lit** and says CAN BE MODIFIED (by the game's own rule, a dry run). **A tap on a lit one asks:** with the card (its name, price and words), or just the attack.
- **An attack that wants an enemy** is played on the one aimed at; with several out and none aimed at it waits and says TAP AN ENEMY. MOVE lights its hexes and waits for a tap on one.
- **A card held opens big to read** (a hand's card with its own face), and closes let go.
- **SETUP is a screen of its own:** in your go the strip holds only the hand's cards SETUP takes, and the button is END SETUP.
- **The foot:** UNDO, FORFEIT, END TURN.
- **Energy:** the game pays an attack from the hand and the bank by itself, so nothing has to be attached to play; the strip's head says how much is at hand.
- **Hidden on the phone:** the old GUARD and STUN buttons.
- **Verified:** `tests/phone.js` (24 checks, 16 of them this stage's); a real browser as an upright phone, by taps: an attack tapped, TAP AN ENEMY, the enemy tapped, the order given, a card held and read, an enemy tapped twice and its pop-out, END TURN, the round played and round 2 begun (`../design/phone/stage2/battle.js`, `battle-built.png`). `cardbattle` (404), `uniform` (66), `setupphase` (13) pass: the iPad's game is as it was. **Not verified:** on a real phone; a whole battle to its end by taps; SETUP by taps in a browser (held by a test).
- **The agent's, PROVISIONAL:** every word, size and timing; a second tap for the pop-out; the question a lit attack asks.

### The way of looking at the field: CLOSE, between SHOULDER and LOW (2027-01-02; **Implemented** on the branch, only on the phone)

Asked whether "3/4" was a three-quarter angle or the third and fourth pictures, the owner said **"Build on 3 and 4"**: SHOULDER and LOW. **CLOSE is the phone's view** (`PHONE_BATTLE.views.close`): behind your followers and 18° round to a side, 20° down, near (1.45): each number between SHOULDER's and LOW's, the agent's, PROVISIONAL. It is near enough that at a battle's start one of your three followers can stand under the cards and an enemy at the screen's edge (the game then pins that enemy's label at the edge); a pick from above (below) shows everyone. Seen in the whole battle played by taps, `../design/phone/stage2/full-battle.png`.

### The agent's first reading of "3/4", kept as a draft: THREE-QUARTER (`?phonecam=threequarter`)

Shown the four views below and asked which, the owner said **"3/4"**. Read as the three-quarter view (*the agent's reading: it could also have meant the third and fourth pictures, SHOULDER and LOW; asked*). **THREEQUARTER is the phone's view:** the camera behind your followers and 40° round to the side the game's own camera stands on, 26° down, a little nearer (1.05). Your followers stand low on one side, the enemy high on the other, the fight running up the screen on a slant; everyone is in view at the start in the two battles looked at (ICE CARRIER in the hallway, BRAK downstairs: `../design/phone/stage2/views/threequarter.png`). First tried at 45° and 1.4: the enemy was cut off at the screen's edge. Every number is the agent's, PROVISIONAL. A stage's furniture on the near side (a wall's end, a pipe) lies in the low part of the picture, partly behind the cards.

### Picking a target is from above, gradually (2027-01-02; **Implemented** on the branch, only on the phone)

The owner: "whenever you pick up an attack that needs a target. It switches perspective to a top down."; "But gradually". While a card waits for its target in your turn (an attack for its enemy or its hex; MOVE for its hex too, *the agent's addition: the same kind of pick*), the camera tilts up over the field (**58° down**; it was 74°, and the owner of that: "Not so 90° make it a little tilted"; the number the agent's) and the field's part is taken at its plain size, so the whole fight and its hexes are in view. It eases there and back by the clock (about a quarter of a second's pace, `PHONE_BATTLE.aimView`), a little each frame, never in a cut; it tilts and does not turn. Once the target is tapped, or the pick is dropped, it eases back to the three-quarter view. `../design/phone/stage2/views/pick-from-above.png` (before, and with BASIC ATTACK waiting for its enemy). Verified: `tests/phone.js` (a small step each frame, 58° at the end, back to where it was, no turn, nothing off the phone); in a real browser with every frame drawn: 26° before, 58° while picking with everyone in view, the enemy tapped from above and the order given, 26° after. **Not verified:** how the pace feels on a real phone.

### The four views it was picked from (the drafts kept: `?phonecam=side`, `behind`, `shoulder`, `low`)

The owner: "new perspectives that would make it more engaged on the battlefield like zoomed in be a little bit behind the followers". The battle's own camera looks at the fight from the side, far enough to take everyone in. Three drafts, each only turning, tilting and nearing that camera on the phone (`js/phonebattle.js` `PHONE_BATTLE.views`, `phoneBattleCam`; the idle camera, the big moments and the play-out's moves still play over it). Every number is the agent's. `../design/phone/stage2/views/views.png` (the same battle with BRAK, your turn, every frame drawn):

| View | Where the camera stands | How low | How near |
|---|---|---|---|
| **SIDE** | the game's own: at the side of the fight | 36° down | everyone in view |
| **BEHIND** | straight behind your followers, the enemy up the screen | 30° | a little nearer (1.15) |
| **SHOULDER** | behind and 24° to one side | 24° | nearer (1.35) |
| **LOW** | behind and 12° to one side | 16° | nearest (1.6) |

Found in the pictures: from behind, an upright screen shows the fight's depth up the screen, which suits it. SHOULDER and LOW each leave one of your three followers out of the field's part of the screen at the start (under the cards); LOW has a wall's end in the picture. `?phonecam=behind` (or `shoulder`, `low`, `side`) tries one.

### A whole battle by taps, and UNDO (2027-01-02; the owner: "Make sure the full battle can be conducted and check undo")

**Verified in a real browser as an upright phone, by real taps, from the home screen back to the home screen** (`../design/phone/stage2/full.js`, `full-battle.png`): TOASTY tapped on the home screen; the dice thrown, answered by its own CONTINUE; an attack ordered and **UNDO tapped: 1 order, then 0**; six rounds, three orders each, END TURN each time, the rounds played out; the battle won; the page after the battle up; its CONTINUE tapped; the home screen back with TOASTY marked BEATEN and CORE CARRIER unlocked. No error.
**Held by `tests/phone.js`:** a whole battle through the phone's own calls to its end, and UNDO (an order back with its energy; a MODIFY card laid with its attack back in the hand with the order; nothing to take back; ordered again after).
**Found on the way, not yet the phone's own:** the dice's sheet is the iPad's (its three tiles' words were cut short on a phone: **fixed the same day, the words now fit their boxes**, `DICE-CORE.md`; its CONTINUE works); the page after the battle is the iPad's at about a third of its size, its buttons small (CONTINUE 63 by 54 points; EQUIP NOW and INSERT NOW 43 by 16).

### SETUP, easier to read (2027-01-02; the whole game's, `INSTINCT-BATTLES.md` §9.52)

On the phone: in your go of SETUP the field's edges are blurred a little and tinted violet, the top says SETUP · BEFORE YOUR TURN, the strip holds only the cards SETUP takes and each you can play is lit violet, the button is END SETUP. The iPad's blurred sheet is kept off the phone (it lay over the whole screen, cards and all: found in the first picture). `../design/battle/setup-readable/setup-ipad-and-phone.png`.

## 7. Not decided, not built

- **In the battle, still the iPad's or missing on a phone:** attaching energy by hand and your bank; your deck and discard piles, and what is in the rival's; the dice; the battle log; a card's ways to play and the cards that then ask for a pick; the play-out's captions (shown, in the iPad's style); the page after the battle (drawn for an iPad, so a third of its size on a phone); the first-time tips.
- The enemies' own labels over their bars crowd one another when they stand close.
- **A new player's picks** (a starter deck and first followers): until then a phone's new game has no squad; the tests and the pictures use `?tutorial=skip`.
- **The four sheets' phone arrangement.** A way to SETTINGS. SNARE.
- **Opening the gate** (the owner's word).
- The world is still built and drawn under the home screen: a phone needs only the battle's stage. To be measured.
