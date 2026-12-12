# The battle stage

Status: **Implemented** on branch `claude/start-game-project-HSh7Z` after build `2026-11-17ki`, not stamped (2026-12-12): the stage, the cut each way, the floor's look and the furniture (§5). **Verified** by `tests/battlestage.js` and the suites re-pointed to it (§7), and by pictures from a real browser. **Designed, not built:** the crowd (waiting on the owner's robot designs). The agent's choices are marked *provisional* in §6.

## 1. The ask
The owner, 2026-12-12: "what we'll need is a stage for the battles to be fought on. Every single instance of a battle will take place in a predefined space that has elements including the tiles of the floor that the battle started, and some cosmetic items and furniture of the suiting environment, plus a crowd factor that shows robots and silhouettes of other robots mingling in the background. Wait for direction on the robot designs."

Later the same day, asked about a battle that laid itself out in the Main Hallway and ended at once (`OPEN-QUESTIONS.md`, "The capsule", item 6): "I wanted to make little instance rooms or battlefields that are created within a room that use hex tiles and furnishings from the room it happens in."

## 2. Decided
- **Every battle is fought on a stage.**
- **Cut away to it** ("Cut away to it"; not chosen: built in place, or fixed arenas on the map). The battle moves to a separate stage. When it ends, you come back to the map where you were.
- **The floor uses the tiles of the place the battle started.** Furniture and cosmetic items suit that place.
- **One size and shape for every battle** ("One size for all"; not chosen: by the room, or by the fight). The same tactics work everywhere. Asked again: **"Same size everywhere".**
- **The shape: "Hexagon, 9 across"** (61 hexes).
- **The cut: "Quick flash cut"**: a short flash or wipe; the battlefield appears with everyone in place; after the fight, a flash back to where you stood.
- **Furniture stands at the edges, for looks only** ("Edges only, looks"). The fighting floor is always clear.
- **The room's features: "Clear field only"**: no walls, cover or water on the field. Moves that use them work on the open field, or wait.
- **The crowd stands in a ring all around the stage and reacts** ("Ring, reacts"). It cheers on big hits and the finish. It is robots, with silhouettes of more robots mingling in the background. **For now: "Empty for now"**: only the room's furniture at the edges; the crowd comes later.
- **The robots' designs wait for the owner's direction.** Until then, the crowd's place is held and nothing is drawn for it.

## 3. Ties
- **The crowd's purse** (`CARD-MARKET.md` §2d): the crowd that bets on a Circuit fight could be the crowd on the stage. Its size could show how many are watching. *The agent's reading, not decided.*
- **The 2D and real-time game:** the stage is for card battles, in the 3D view (`VIEW-3D.md`, `CARD-BATTLES.md` §2.94). The 2D game and the old ground floor are the capsule's; with `?hexfloor=off` (off the web, for the tests that remain) the stage is not in the map and battles lay out on the map as before.

## 4. How it works (as built)
- **The stage is a room of its own** (`js/facilitymap.js` `BATTLE_STAGE_MAP`, put in the map by `js/facilitygrow.js` with the hexagon floor): `battle_stage`, sixteen tiles across and fifteen deep, an interior off the map (below the arena, where no room is) with walls and no doorway. Nobody walks in or out: the cut carries everyone. The map's validator accepts an interior with no portal when it is the stage (`js/facility.js`).
- **The field** (`js/battlestage.js` `battleStageHexes`): the 61 hexes within 4 steps of the hex in the room's middle, a regular hexagon nine across (rows of 5, 6, 7, 8, 9, 8, 7, 6, 5). It is the battle's only floor: `js/cardbattle.js` `_cbHexesOf` gives it for the room, so every rule (walks, reaches, areas, pushes, GLACIER WALL, a vent, an orb, murk, the planned turn's lit hexes) runs on its hexes, and its edge is the battle's edge.
- **The cut away** (`battleStageEnter`, from `js/cardbattle.js` `_cbBegin`): every card battle that starts on the hexagon floor (a creature chosen or the enemy card's BATTLE, a hit on you or yours, a Carrier's challenge, the Circuit's tutorial's matches, the test chamber) keeps where you, your squad and the enemies stood, takes the look and furniture of the place, puts you on one side of the field and the enemies on the other, then the battle's own line-up (`_cbLayout`: your formation, the play styles' places, you behind) puts everyone on a hex at once (`_cbSnap`). A far enemy is not walked to first. The flash: the black layer of the battle screen in a cold white, at full as the stage appears, fading in `BATTLE_STAGE.flashOut` (18) frames.
- **On the field the line's middle may move a hex** along the line (`_cbLayout`, staged): nine across is narrow for a squad, you behind it and up to four enemies, so the line is placed where both sides fit.
- **Never "away"**: the rule that ended a battle when you were 14 tiles from its middle, and let go an enemy that far from you, does not run on the stage. **RUN** works as before.
- **The cut back** (`battleStageLeave`, from `cardBattleEnd` and `cardBattleReset`): you are put back exactly where you stood, each of your squad where it stood, each enemy (fallen or not) where it stood; a robot put on the stage goes back where it stood (`js/circuit.js` `circuitStageBack`); a flash; the battle's camera eases back to the game's where you stand (it does not glide over the gap). Then the battle's own end runs as before: the fallen of your squad come back beside you, a robot's forms go back into it, the Circuit's win and the tutorial's next beat.
- **The robots** (`FACILITY-CIRCUIT.md` §4 RI): a Carrier's forms pop out on the floor as before, then the battle cuts to the stage with them; the robot is put behind its forms on the stage, off the field (`_ciBehind`, as on the map), and back after. Its cards play as before. The Carriers' scripted lessons (`js/circuittutorial.js`) place nothing of their own: their steps run on the field's hexes (battle 1's MOVE onto a lit hex is one of the field's).
- **The look** (`battleStageLook`): the floor of the room at the spot where you stood, as the 3D view draws it there: the room's style (`FP_ROOM_STYLE`; the Underground's pieces the Sewers' with their own floor colour), its floor's kind (the hex plate, planks or grating). **The furniture** (`battleStageFurniture`): up to eight pieces of the area's own furniture (the props standing in that area of the hexagon floor; in another room, that room's), a kind each in turn, none longer than 3.4 tiles and none of the floor's set pieces, water, flasks or station machines; each at one of the slots round the field (none at the line's two ends), as near the field as it may be with 0.7 tile of floor between, inside the room, its front to the field's middle. For looks only: they are not solids.
- **In the 3D view** (`view3d/gameview.js` THE BATTLE STAGE; `view3d/gamemap.js` builds the room and reads `battleStageView`): two floor meshes made once, the apron (the room's floor round the field, darker) and the field's 61 hexes; their material the look's, made once a look; the furniture set made once a stage from the game's own prop models and kept, shown while it is that stage. Nothing is made or freed in a frame but the one a cut lands in. A fault there leaves the stage plain and the view goes on.
- **Saves**: a battle is not saved mid-fight (as before). A save made while on the stage is a save where you stood (`battleStageSaveAt`, `js/facilitysave.js`); a save that names a spot on the stage loads at the floor's start.
- **The hexes out of a battle** (`hexWalkOn`, `cardHexStand`): a room's battle hexes are all its walkable tiles now (`_cbRoomTiles`), not the Main Hallway's area alone, so a tap or a follower stands on a hex's middle in every area of the floor. This was the cause of the bug the stage replaces.
- **Not on the stage**: the catalog's stage (`?testchamber&showcase`) lays its own two out in the test chamber, as before; the old floor (`?hexfloor=off`) has no stage.

## 5. What does not work on the stage yet
- **The arena's explosive flasks** (`CARD-BATTLES.md` §2.89, a Mage's basic attack on a flask in the battle's room): the field is clear, so no flask is in a battle on the stage. The rule is kept for a battle on the map (checked with the stage off, `tests/mageflask.js`).
- **Cover, walls and sight in a battle** (`COMBAT.md` §8; low cover a shot passes over in a battle's room): nothing stands on the field, so every shot is clear. Kept for a battle on the map (`tests/cardbattle.js`, with the stage off).
- **Water and pools**: none on the field. Nothing in the card battles reads water today (the Underground's water is the map's; SURGE's mines and FLOOD are not built).
- **FLUX MOVE**: nothing on the field to move.
- **The 2D frame's look of the stage**: the 2D frame (the 3D view's fallback; a card battle needs the view) draws the stage's own plain floor, not the place's look, and no furniture.
- **The crowd**: not drawn ("Empty for now").

## 6. The agent's choices, provisional
- The stage's place and size (sixteen by fifteen tiles, below the arena), its walls (the hallway's look), and that the field reads by a darker floor round it (the apron at 0.6 of the field's brightness).
- The flash: a cold white (`#eaf9ff`), at full at the cut and fading in 18 frames (0.3 s), both ways; no flash rising before the cut.
- The look is taken where **you** stood (not where the enemy stood).
- A far enemy is not walked to first: the cut is at once (§2.27's walk and black are the map's).
- The furniture's rules: eight pieces at most, a kind each in turn, 3.4 tiles the longest, the kinds left out, the slots' angles, 0.7 tile of floor kept clear, each facing the field.
- The line's middle moving a hex along the line on the field, and the line's two sides a hex closer when they do not fit (as before in a narrow room).
- Every battle's camera as before (its zoom fits the line), and the camera easing back where you stand under the flash.
- The robot put behind its forms on the stage at the cut, and back where it stood after.

## 7. Tests
`tests/battlestage.js`: the stage in the map; the field's 61 hexes and rows; a battle started in the Main Hallway, the Server Room, the Experiment Lab, the Card Shop, the Lounge and the Crystal Chamber each on the stage (everyone on a hex of the field; the floor's look the place's; its furniture the area's, off the field, inside the room; not ended as "away" with you set 30 tiles off for 400 steps; RUN; you, your squad and the enemy back where you stood); the flash each way and the camera easing back where you stand; the bug's spot by the Crystal; the hexes out of a battle in every area; the wiring; saves; a Carrier's match (the robot behind its forms, off the field, back after a win); the Circuit's tutorial's first match with its lesson's MOVE on the field. Re-pointed: `tests/cardbattle.js` (near, far and hit battles on the stage; RUN; none let go on the stage; the map's own rules kept with the stage off), `tests/circuit.js`, `tests/circuittutorial.js`, `tests/mageflask.js`, `tests/facility.js`, `tests/facilityplay.js`.

## 8. Open
- **The floor's look on the hexagon floor**: the floor is one room, so every area of it has the same tiles today (the hallway's hex plate), and the stages of its areas share that floor, told apart by their furniture. Should each area's stage have a look of its own (for instance the old rooms' tints, the Server Room's blue-grey, the Lounge's warm, the Card Shop's violet)? That would make the stage's floor differ from the floor the battle started on. **Answered (the owner, 2026-12-12): "Same as the floor"**: the stage keeps the real floor; the furniture tells the areas apart.
- **The crowd** (waiting on the owner's robot designs): how big, whether in every battle or only the Circuit's, its sounds; iPad cost.
- **The arena's flasks and other set pieces** (SURGE's mines, FLOOD): whether they come onto the stage, and how. **Answered (the owner, 2026-12-12): "Per fight, scripted"**: only special fights (SURGE's mines, FLOOD) bring their own set pieces onto the field, each built with its fight; a room's flasks, pools and movable objects do not come.
- **NOT IN HERE**: the Ice Carrier still leads you out of the Experiment Lab's bay before its battle (the owner's "Hangs out, fights outside"), though the battle is now on the stage, which has room. Keep the walk, or drop it? **Answered (the owner, 2026-12-12): "Drop it"**: with the stage ready, no robot leads you out first; the challenge goes straight to the stage (`js/circuit.js` `circuitChallenge`). "Hangs out, fights outside" Superseded.
- **A formation five deep**: the formation's grid is five hexes deep and you stand behind it; on a field nine across, with a follower on the grid's back column and three or four enemies, no hex is left behind it for you, and you stand on the nearest free hex instead.
- **The look of the cut**: a flash at full at the cut is the agent's reading of "Quick flash cut"; a wipe, a rising flash, or a sound are open. **Answered (the owner, 2026-12-12): "Keep the flash"**, as built.
- **Every one of §6.**

## 9. Said in the GROUND interview: the cubes are out of the fight, the robots at the side (the owner, 2026-12-12; recorded, nothing built)
Asked, in ADOBE's questions before its build (`GROUND-LINE.md` §3.5), what happens to your own cube standing where ADOBE's boulder lands (offered: the boulder never hurts the cube; the cube is knocked down), the owner typed instead:

> "Cubes should be out of the fight they should roll. Robots should be on the sidelines may be visible, but not interfere."

- **What it says (the owner's words, wider than ADOBE):** in a battle the cubes are not fighters, and the robots stand at the side, where they may be seen, and take no part.
- **What the code does today (inspected on the branch `claude/element-chart`, 2026-12-12):** in the players' game (the Instinct battles) nothing hurts the cube and no enemy goes for it (the owner, 2026-12-04: `DEALT-CARDS.md` §6.4.68; `js/helpers.js`), but the cube still stands on one of the battle's hexes and takes its own turn there (`js/cardbattle.js`); in the card battles as they were (`?instinct=off`) it can be struck. A Circuit robot stands by its forms (`js/circuit.js`).
- **Open, the owner's (the agent has decided none of it):** what "they should roll" means (the cubes roll away as the battle starts, or roll about at the edge as it goes on); where the cubes are while the creatures fight, on this stage's edge or off it; whether both cubes are meant (yours and a challenger's); what becomes of the cube's own turn and the cards it plays (`TEAM-CARDS.md`, the class cards, its options); whether the robots at the side are the challengers themselves, this stage's crowd (§2), or both.
- **Not built in the creature work.** It changes every battle, so it is its own piece of work, to plan with this stage. Until it is built, GROUND's moves are built so that they never strike your own cube (ADOBE's boulder: `GROUND-LINE.md` §6).
