# The species' dice kits, by interview

**Status: Implemented** (all six, 2026-12-25; `js/dicekits.js`, the faces' table `js/dicecore.js` `DICE_SURVIVAL`), yours and a robot's alike; checked by `tests/cardbattle.js` THE DICE KITS (each face, and a soak against every robot) and `tests/dicecore.js`. Not played by a person, not seen on an iPad. The owner, 2026-12-25, of a flat list of discounts for the empty face: "Not a fan of that, need interviews, for each species and they're whole dice kit"; "consult a crack team of species, analyst, both fictional and ecological [...] I want them to be specific to the species that's conducting it". The team's reports: `../design/dice/ecology.md`, `fiction.md`, `options.md` (every option offered). The numbers in the options are placeholders.

**Rules decided**
- The empty face makes something cheaper, a different thing for each species ("I like the dynamic of modify cards costing less for that empty face, and it'd be different for each").
- Its benefit is for the follower that rolled it, "and that's not exclusive. Maybe you would have a follower that shares it, species that shares".
- It is on BALANCED dice only, in STEADY's place ("BALANCED only").
- An upgrade and the roster's edit slot never take the empty face (they took STEADY first): FUMBLE goes first, then one of the colour the die has most of.

## GOLEM (decided 2026-12-25)
| Slot | Pick | What it does |
|---|---|---|
| AGGRESSION | LOOSE BRICK | throws a piece of itself: 40% more damage, but it takes 25% more this round |
| ESCAPE | HALF BURIED | sinks in: 20% harder to hit, but it cannot move |
| MOVEMENT | GROUND SWELL | where it stops, every enemy beside it is pushed back 1 hex |
| BRACE | NEW COURSE | each hit on it makes the next 15% weaker, up to 45% |
| Unique | STANDING ORDER | given the same kind of order as last round, no stun, slow or push can stop it (in ANCHOR's place) |
| Empty | CARVED IN | a RESONANCE card it plays costs 1 less |

## SPINE-LEG (decided 2026-12-25)
| Slot | Pick | What it does |
|---|---|---|
| AGGRESSION | BITE, STEP BACK | after its attack lands, it steps 1 hex away, free |
| ESCAPE | KICKING LEG | the first hit does nothing, but it loses 8% of its health |
| MOVEMENT | THREE-LEG RUN | 1 hex farther and ignores slows; 2 farther under half health |
| BRACE | SPINE CAGE | 25% less from an enemy beside it, which is pricked back; attacks from afar in full |
| Unique | CLAW AND CARAPACE | after its basic attack it also blocks for the rest of the round |
| Empty | GROWS IT BACK | it heals 10%, regrowing the leg it kicked off (six discounts offered first and turned down) |

## ELEMENTAL (decided 2026-12-25)
| Slot | Pick | What it does |
|---|---|---|
| AGGRESSION | JUMPS THE GAP | it also hits one enemy beside the target for 30%, in its element |
| ESCAPE | THINS OUT | the first attack passes through it; its own attack does 25% less this round |
| MOVEMENT | LANDS AHEAD | its MOVE is an arrival: past bodies, walls and floor traps |
| BRACE | BANKS THE FIRE | 1 energy of its element now, 1 more at the round's end if nothing hit it; no protection |
| Unique | ANOTHER VISITOR | its attacks take the element of the last energy put on it |
| Empty | CALM FIRST | if it does not move **and** does not attack this round, its Ultimate costs 2 less next round (the owner: "You have to make it where it doesn't move or attack calm 1st is cool") |

## MOLLUSK (decided 2026-12-25)
| Slot | Pick | What it does |
|---|---|---|
| AGGRESSION | SHUTS ON IT | the first enemy to hit it from beside is caught **at once** and cannot move until the end of next round (the owner: "that way you can trap those pesky spine legs from tapping and getting away": it stops BITE, STEP BACK) |
| ESCAPE | ONE ROOM DEEPER | no single hit takes more than a fifth of its health; its own attacks do half |
| MOVEMENT | DRAGS THE HOUSE | it may move 1 hex and block in one order |
| BRACE | SHUT LID | if it does not attack, 40% less damage and no bad status gets in |
| Unique | ROOM FOR TWO | the most hurt ally beside it shelters inside: hits on that ally land on it, 40% weaker |
| Empty | CLOSED EARLY | block cards cost it nothing |

## JELLY (decided 2026-12-25)
| Slot | Pick | What it does |
|---|---|---|
| AGGRESSION | DENT COMES BACK | its attack adds a quarter of the damage it took last round |
| ESCAPE | DENT AND SLIDE | the first hit does 25% less and slides it 1 hex straight away |
| MOVEMENT | POURS THROUGH | it can move straight through others |
| BRACE | RIPPLES ON | a third of every hit passes to whoever stands right behind it, friend or enemy |
| Unique | ON DISPLAY | its attack counts as its own element or the last that hit it, whichever works better |
| Empty | PASSES IT ON | the next MODIFY card costs 1 less on it and 1 less on one ally beside it (the species that shares) |

## DRONE (decided 2026-12-25)
| Slot | Pick | What it does |
|---|---|---|
| AGGRESSION | ONE TRACK | 30% harder on the same enemy it attacked last time |
| MOVEMENT | DOCKS ON | it can fly to any free hex beside an ally within 5 hexes |
| BRACE | REROUTES POWER | each energy on it cuts damage by 10%, up to 30% |
| ESCAPE | GAINS ALTITUDE | attacks from right beside it miss; only attacks from 2 or more hexes away can hit it |
| Unique | SEEN IT BEFORE | if the last enemy to hit it uses the same kind of attack on it again, that hit does half (in LOCK-ON's place) |
| Empty | NOTHING WASTED | if its attack misses or is blocked, the energy spent on it comes back |

## As built: the agent's readings, PROVISIONAL
- **A link shares what is good, never its price:** LOOSE BRICK's harder hits, HALF BURIED's standing still, KICKING LEG's health, THINS OUT's and ONE ROOM DEEPER's weaker attack stay with the one that rolled it. The same face on two: its number is stronger, or a second hit slips, or one more hex, or one more energy; a face with no number gets POWER beside it.
- **"A hit" is one blow**, "an attack" a whole turn's blows: KICKING LEG and THINS OUT stop one blow; NEW COURSE, ONE TRACK, SEEN IT BEFORE and DENT COMES BACK count attacks.
- **BITE, STEP BACK** goes before CLAW AND CARAPACE's block. SHUTS ON IT stops the step at once. The one it holds can still attack, and can still be pushed.
- **CLAW AND CARAPACE** gives a block, not an order: it does not count for "no block twice in a row". DRAGS THE HOUSE's block does.
- **SHUT LID** is open on a follower ordered to attack; blocks, moves and ACTION cards keep it shut.
- **STANDING ORDER** knows four kinds of order: attack, move, block, a card.
- **CALM FIRST** counts a round of blocking, an ACTION card or nothing. The Ultimate never goes under 1.
- **LANDS AHEAD** goes as far as its MOVE would, by one jump. **DOCKS ON** is besides its usual MOVE.
- **ANOTHER VISITOR** reads the last energy put on it, even once spent; with none, its own element.
- **RIPPLES ON:** what is passed on is not cut again.
- **The marks on the faces** borrow the drawn ones or are plain strokes: no new art yet.
