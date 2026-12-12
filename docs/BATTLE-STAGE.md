# The battle stage

Status: **Designed in part** (the owner, 2026-12-12). Nothing is built.

## 1. The ask
The owner, 2026-12-12: "what we'll need is a stage for the battles to be fought on. Every single instance of a battle will take place in a predefined space that has elements including the tiles of the floor that the battle started, and some cosmetic items and furniture of the suiting environment, plus a crowd factor that shows robots and silhouettes of other robots mingling in the background. Wait for direction on the robot designs."

## 2. Decided
- **Every battle is fought on a stage.**
- **Cut away to it** ("Cut away to it"; not chosen: built in place, or fixed arenas on the map). The battle moves to a separate stage. When it ends, you come back to the map where you were.
- **The floor uses the tiles of the place the battle started.** Furniture and cosmetic items suit that place.
- **One size and shape for every battle** ("One size for all"; not chosen: by the room, or by the fight). The same tactics work everywhere.
- **Furniture stands at the edges, for looks only** ("Edges only, looks"). The fighting floor is always clear.
- **The crowd stands in a ring all around the stage and reacts** ("Ring, reacts"). It cheers on big hits and the finish. It is robots, with silhouettes of more robots mingling in the background.
- **The robots' designs wait for the owner's direction.** Until then, the crowd's place is held and nothing is drawn for it.

## 3. Ties
- **The crowd's purse** (`CARD-MARKET.md` §2d): the crowd that bets on a Circuit fight could be the crowd on the stage. Its size could show how many are watching. *The agent's reading, not decided.*
- **The 2D and real-time game:** the stage is for card battles, in the 3D view (`VIEW-3D.md`, `CARD-BATTLES.md`).

## 4. Open
- **The size and shape of the floor** (a hexagon of hexes is the agent's suggestion).
- **Moves that use the room:**
  - cards and moves that read the room's walls, cover or water: TECHNICIAN zones, FLUX MOVE, the Underground's water;
  - whether a fight's set pieces, SURGE's mines and FLOOD, come onto the stage.
- **The cut:** how the cut away and back looks, and where the squad and the enemies stand when it starts.
- **What each place's furniture is.**
- **The crowd:**
  - how big it is, and whether it is there in every battle or only in Circuit fights;
  - what the robots look like (waiting on the owner);
  - its sounds.
- **iPad performance:** the cost of a ring of crowd bodies.

## 5. Said in the GROUND interview: the cubes are out of the fight, the robots at the side (the owner, 2026-12-12; recorded, nothing built)
Asked, in ADOBE's questions before its build (`GROUND-LINE.md` §3.5), what happens to your own cube standing where ADOBE's boulder lands (offered: the boulder never hurts the cube; the cube is knocked down), the owner typed instead:

> "Cubes should be out of the fight they should roll. Robots should be on the sidelines may be visible, but not interfere."

- **What it says (the owner's words, wider than ADOBE):** in a battle the cubes are not fighters, and the robots stand at the side, where they may be seen, and take no part.
- **What the code does today (inspected on the branch `claude/element-chart`, 2026-12-12):** in the players' game (the Instinct battles) nothing hurts the cube and no enemy goes for it (the owner, 2026-12-04: `DEALT-CARDS.md` §6.4.68; `js/helpers.js`), but the cube still stands on one of the battle's hexes and takes its own turn there (`js/cardbattle.js`); in the card battles as they were (`?instinct=off`) it can be struck. A Circuit robot stands by its forms (`js/circuit.js`).
- **Open, the owner's (the agent has decided none of it):** what "they should roll" means (the cubes roll away as the battle starts, or roll about at the edge as it goes on); where the cubes are while the creatures fight, on this stage's edge or off it; whether both cubes are meant (yours and a challenger's); what becomes of the cube's own turn and the cards it plays (`TEAM-CARDS.md`, the class cards, its options); whether the robots at the side are the challengers themselves, this stage's crowd (§2), or both.
- **Not built in the creature work.** It changes every battle, so it is its own piece of work, to plan with this stage. Until it is built, GROUND's moves are built so that they never strike your own cube (ADOBE's boulder: `GROUND-LINE.md` §6).
