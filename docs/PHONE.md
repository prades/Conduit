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

## 6. Not decided, not built

- **The battle screen upright** (next): today it is the iPad's, its plates over one another and its hand off the edge. The old GUARD and STUN buttons still show in it.
  - **The agent's second sketch, drawn from the owner's words of the first (§1, §2 items 5 to 10): `../design/phone/stage2/battle-sketch2.png`.** (1) SETUP is a screen of its own: the enemies' health bars, the battlefield, your cards to slide through, END SETUP. (2) The battle: the enemies' health bars at the top, to tap to aim (*changed by the owner the same day: the bars are on the creatures on their tiles, and a tap on an enemy opens its pop-out*); your three creatures as a row to pick from; the picked creature's attacks as tiles to slide through, an attack or block a MODIFY card of your hand fits lit (the card itself not shown). (3) Sliding further: MOVE and the other cards, those that give two actions, team cards. (4) A card or attack held opens big to read, and closes when let go. *How a lit attack is then played with its MODIFY card (a tap asking which) is the agent's, open.*
  - **Superseded, the agent's first sketch (shown 2027-01-02):** `../design/phone/stage2/battle-sketch.png`. (1) The battlefield on top; your three creatures in a row under it; one row of small buttons (YOU with your deck and bank, LOG, END TURN) and the enemy as one button at the top; your hand at the bottom. (2) A creature tapped: its own cards come up big with its health, energy and status, and hide the hand and the other creatures; the battlefield stays in view to pick a target. (3) The enemy, YOU or LOG tapped: the full details come up over the screen and hide the rest.
  - **What it takes:** the battle screen places its parts by the window's size in code (`js/battleui.js`, `js/cardfan.js` `_cfLayout`, `uniHandBounds`), so it is an arrangement of its own in that code, behind the phone's switch, not a restyle.
- **A new player's picks** (a starter deck and first followers): until then a phone's new game has no squad; the tests and the pictures use `?tutorial=skip`.
- **The four sheets' phone arrangement.** A way to SETTINGS. SNARE.
- **Opening the gate** (the owner's word).
- The world is still built and drawn under the home screen: a phone needs only the battle's stage. To be measured.
