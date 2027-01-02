# The phone layout

> **Status: In progress (begun 2027-01-02). Nothing of it is built. A phone is still told PLAY ON AN iPAD** (`game.html`'s head, `deviceIsPhone`; the owner, 2026-11-11) **until the owner says the phone opens.**
> Branch `claude/start-game-project-HSh7Z`.

## 1. What the owner said (verbatim, in order)

- 2027-01-01, in passing, of the game's optimization: "And I might be interested in moving to a phone layout, so let's keep an open mind towards that and also look into actually making this into an application".
- The same day: **"We're not changing the layout for the pads or the computer"**.
- 2027-01-02: **"Start the phone layout"**.
- The same day, as the work began: **"Remind me to have it to the phone set up is basically like set up to where you don't have to travel around the map. It just shows you the opponents you have unlocked and lets you play against them."**
- The same day, shown today's game on a phone's screen held upright (`../design/phone/today/today-upright.png`): **"Stuff is gonna have to be modular so you click it and it pops up and hide the other stuff and also remove those HP bars at the very top"**.

## 2. What that decides

1. **The iPad's and the computer's layout do not change.** The phone's is a layout of its own, used only where the device is a phone (`deviceIsPhone`).
2. **No walking the map on a phone.** The phone shows the opponents you have unlocked and lets you battle them.
3. **Modular:** a thing is tapped and comes up, and the other things are hidden while it is up.
4. **The health bars at the very top go** (the old phone code's three green bars, with its ULTIMATE bar and NEW GAME under them: the 2D game's phone layout of before 2026-11-11, still drawn when the gate is passed).

## 3. What the game is on a phone today (inspected 2027-01-02, build `2027-01-02j`, the gate passed with `?anydevice`)

A real browser as an iPhone, 844 x 390 sideways and 390 x 844 upright (`../design/phone/today/look.js`; pictures beside it). The 3D view and a card battle both start and run with no error.

- **Sideways:** the iPad's own layout, far too big for the screen: the top bar, a robot's talk box and the squad's bar cover the map; in a battle the plates, the talk box and the hand lie over one another and over the field.
- **Upright:** the old phone layout comes back over the 3D game (the three green health bars, ULTIMATE, NEW GAME, GUARD and STUN, the round menu, CALL BACK buttons); in a battle the battle screen's plates are drawn over it, on top of one another, and the hand runs off the right edge.

Neither can be played. Nothing of the old phone layout is to be kept by default (its health bars are named for removal; the rest is the 2D game's).

## 4. Open questions (the owner's to answer)

1. Upright or sideways.
2. A phone keeps its own saved game, apart from an iPad's (a browser's storage is its device's). So what a phone's player has at the start, and how an opponent becomes unlocked there with no map to walk.
3. What else a phone's player can reach besides battles (the deck, the cards, the shop, the roster).

## 5. Not decided, not built

Everything else: the opponents' screen, the battle screen's arrangement on a phone, which parts come up on a tap, the words. No number, name or rule here is invented; the agent's proposals will be marked as such.
