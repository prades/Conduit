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
- **REMOVED 2026-12-26 with the colour links (`DICE-CORE.md`), history: a link shares what is good, never its price:** LOOSE BRICK's harder hits, HALF BURIED's standing still, KICKING LEG's health, THINS OUT's and ONE ROOM DEEPER's weaker attack stay with the one that rolled it. The same face on two: its number is stronger, or a second hit slips, or one more hex, or one more energy; a face with no number gets POWER beside it.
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

## Dice upgrades, outside battle (the owner, 2026-12-25; **Implemented**, `js/dicekits.js` `DICE_LEVEL`; the owner: "Approve the list and both suggestions, start building")
- **The ask:** "You can upgrade the followers' dice outside of the battle by modifying its effects, or adding a multiplier to its effects. That way it's quick and easy, and it's like, I don't know, 50 to 100 shards each upgrade."
- **Decided by question box:** one upgrade makes one effect on a follower's die stronger, its faces never change ("Level up one effect"); three levels, ◆50, ◆75, ◆100 ("3 levels, rising price"); at most 6 upgrades a die ("A few per follower"); an effect with no number gets a small bonus of its own ("You approve the list before I build it").
- **It replaces** the 2-energy upgrade in battle and the free face swap on the roster. No reroll in battle (the owner was "torn").
- **A roll lasts until the next roll** (the owner: "whenever you roll the dice, the effect lasts for until you roll the dice again"): Implemented; a first-hit effect is spent once a roll; the TEMPER card's boost lasts as long.
- **The list (levels 1 / 2 / 3), the agent's numbers, approved, PROVISIONAL till played:**

| Species | Effect | Now | Upgraded |
|---|---|---|---|
| GOLEM | LOOSE BRICK | +40% damage | +50 / 60 / 70% |
| | HALF BURIED | 20% harder to hit | 25 / 30 / 35% |
| | GROUND SWELL | pushes 1 hex | the pushed also take 10 / 20 / 30% of its basic hit |
| | NEW COURSE | up to 45% less | up to 50 / 55 / 60% |
| | STANDING ORDER | cannot be stopped | also takes 5 / 10 / 15% less while it holds |
| | CARVED IN | RESONANCE card 1 less | also heals 4 / 7 / 10% when it plays one |
| SPINE-LEG | BITE, STEP BACK | steps away | that attack +5 / 10 / 15% |
| | KICKING LEG | costs 8% health | 6 / 4 / 2% |
| | THREE-LEG RUN | farther, no slows | heals 2 / 4 / 6% after a MOVE |
| | SPINE CAGE | 25% less from beside | 30 / 35 / 40% |
| | CLAW AND CARAPACE | attacks, then blocks | that attack +5 / 10 / 15% |
| | GROWS IT BACK | heals 10% | 13 / 16 / 20% |
| ELEMENTAL | JUMPS THE GAP | 30% to a second enemy | 40 / 50 / 60% |
| | THINS OUT | own attack 25% weaker | 20 / 15 / 10% weaker |
| | LANDS AHEAD | lands anywhere in reach | enemies beside its landing take 10 / 20 / 30% of its basic hit |
| | BANKS THE FIRE | 1 energy, then 1 | also heals 3 / 6 / 9% if nothing hit it |
| | ANOTHER VISITOR | borrows an element | +5 / 10 / 15% with a borrowed one |
| | CALM FIRST | Ultimate 2 less | that Ultimate +5 / 10 / 15% |
| MOLLUSK | SHUTS ON IT | catches an enemy | the caught one takes 5 / 10 / 15% more |
| | ONE ROOM DEEPER | own attacks 50% weaker | 40 / 30 / 20% weaker |
| | DRAGS THE HOUSE | moves 1 hex and blocks | also heals 3 / 6 / 9% |
| | SHUT LID | 40% less | 45 / 50 / 55% |
| | ROOM FOR TWO | sheltered hits 40% weaker | 45 / 50 / 55% |
| | CLOSED EARLY | block cards free | takes 5 / 10 / 15% less while blocking |
| JELLY | DENT COMES BACK | adds 25% of last round's damage | 35 / 45 / 55% |
| | DENT AND SLIDE | first hit 25% less | 30 / 35 / 40% |
| | POURS THROUGH | moves through others | takes 5 / 10 / 15% less in a round it moved |
| | RIPPLES ON | passes on a third | 40 / 45 / 50% |
| | ON DISPLAY | borrows an element | +5 / 10 / 15% with a borrowed one |
| | PASSES IT ON | MODIFY cards 1 less | whoever plays one also heals 3 / 6 / 9% |
| DRONE | ONE TRACK | +30% on the same enemy | +40 / 50 / 60% |
| | GAINS ALTITUDE | hits from beside miss | hits from afar 5 / 10 / 15% weaker |
| | DOCKS ON | flies to an ally | both take 5 / 10 / 15% less that round |
| | REROUTES POWER | 10% an energy, up to 30% | up to 35 / 40 / 45% |
| | SEEN IT BEFORE | the repeat does half | 55 / 60 / 65% less |
| | NOTHING WASTED | energy comes back | its next attack also +5 / 10 / 15% |
| ANY | DOUBLE DAMAGE | x2 | x2.15 / 2.3 / 2.45 |
| | FUMBLE | hurts itself 10% | 8 / 6 / 4% |
| | COIL | its class payoff | Brawler x1.6 / 1.7 / 1.8; Mage x1.3 / 1.35 / 1.4; Technician also heals 3 / 6 / 9% |

- **Approved with it:** the arena's robots get upgrades by stage, 0 / 2 / 4 / 6 a form; an upgrade stays bought if its effect leaves the die with a change of behaviour, and works again when it comes back.

## Energy from the deck (the owner, 2026-12-25: "I think I want to put the energy back into the deck. But your followers draw it out systematically."; **Implemented**, `js/cardbattle.js` `_cbSupplySet`)
*(**Superseded** the same day, build `2026-11-17vc`: energy cards are drawn into the hand with the tactic cards and go to a discard pile, `DECK-ECONOMY.md`. The followers no longer pull energy in slot order.)*
On END TURN each follower in squad order pulls an energy of its own element out of the deck; with none left, any energy ("Pulls any energy"); spent, it is "Gone for the battle"; tactic cards are drawn apart ("Separate"). Decks and starters hold energy cards again (a starter: 12 tactic cards, 6 NEUTRAL and 6 of its element, its RESONANCE card), and the robots' decks theirs. The agent's, PROVISIONAL: a full bank pulls none, so nothing is lost to it; energy of another element left on a follower at a round's end is gone; energy made by dice and cards is on top; SHUFFLE brings back cards, not energy; the tutorial's scripted lessons have no limit. Running dry does not lose the battle.
- As built, the agent's: (a linked face as strong as the one it comes from: links removed 2026-12-26); the levels of the arena's robots are on their first colour's face and their unique one. No refund.
