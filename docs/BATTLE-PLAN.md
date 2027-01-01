# The battle plan: every gameplay dynamic still owed, in the order to build it

- **Status:** **The order approved with one change** (the owner, 2026-12-05: "New cards sooner": E before D; `DEALT-CARDS.md` §6.4 the battle plan's first answers). **Proposed** (the agent's, 2026-12-05, at the owner's ask: "Make a framework to tackle all needed gameplay dynamics"). The order and the grouping are the agent's, for the owner to change. Every item names its source; nothing here decides a rule.
- **Built from:** the audit of 2026-12-05 (the code on main at build `2026-11-17gt` checked against `INSTINCT-BATTLES.md`, `DEALT-CARDS.md` §6.4, `FACILITY-CIRCUIT.md`, `EQUIP-CARDS-REWORK.md`).
- **What it is not:** a specification. Each item's rules stay in its own document; this page only says what is owed, what it waits on, and in what order.

## 1. How each item is taken on
1. **Is it decided?** An item marked *Open* waits for the owner's answer, asked in a question box before any code. An item marked *Drafted* waits for the owner's yes on the draft.
2. **Write it where it belongs** (its canonical document), short, the owner's words quoted.
3. **Build it as one build**, its own letter (checked against main and the other sessions first), with its own checks in the test suites.
4. **The robots keep pace** (AGENTS.md): every change to your side of a battle is built on the Challengers' side in the same work, or written as the gap in `FACILITY-CIRCUIT.md` §4, RI.
5. **Check it:** the suites it touches, a look in a real browser at iPad size, the full run before main.
6. **Hand it over** with what was built, what was checked, and what was not.

## 2. The phases
Each phase can start once the one before it is on main. Inside a phase the items are independent. **The order: A, B, C, E, D, F** (the owner: new cards before the equip rework); G all along.

### Phase A · Close the gaps in what is built (small; mostly decided) · **built in `2026-11-17gw`**
| Item | State | Source |
|---|---|---|
| The STYLE cards about the old deal (LUCKY DRAW, SLEIGHT, STACKED DECK, SECOND WIND, FINISHER) do nothing in the new battles though a player can own and wear them | **Built in `2026-11-17gw`** (rewritten for the shared hand) | `INSTINCT-BATTLES.md` §9.5 |
| Nothing hurts the cube: the repair kit still found and carried; GUARD, STUN and ARMY SURGE still in the code | **The repair kit retired, built in `2026-11-17gw`**; GUARD, STUN and ARMY SURGE left for `?engine=2d` | `DEALT-CARDS.md` §6.4.68, §6.4.72 |
| The whole squad down sends the cube back to the Crystal too | **Built in `2026-11-17gw`** | §6.4.72 |
| Slowed is the same for enemies: a creature is slowed, not frozen, and a slowed enemy loses an action for a turn | **Built in `2026-11-17gw`** | `FACILITY-CIRCUIT.md` §5.11 |
| Instinct tops out at level 5; level 5 gives the squad one extra action point a turn | **Built in `2026-11-17gw`** | `INSTINCT-BATTLES.md` rule 15 |
| The robots' side of all five | Slowed reaches their forms; the rest written as the gap, `FACILITY-CIRCUIT.md` §4 (`2026-11-17gw`) | AGENTS.md |

### Phase B · The cube complete
| Item | State | Source |
|---|---|---|
| The 21 Player cards each change one of the cube's options | Approved as drafted, not built | `INSTINCT-BATTLES.md` §5e |
| The role worn gives the cube its element: each option it plays counts toward that element's combo | Approved, not built | §5e |
| The options' own pictures (symbols borrowed for now) | Decided ("Symbols now, art later"); the art pass later | `DEALT-CARDS.md` §6.4.88 |

### Phase C · The Challengers play by your rules (stage RI)
The biggest gap: every battle rule since build `2026-11-17fn` is on your side only. One build per step, each a robot doing what your side does.
| Step | What a robot gets | State |
|---|---|---|
| C1 | A deck of its own (energy and tactic cards), drawn into a hand, energy placed on its forms, costs paid, no charging | Decks *Drafted* (`FACILITY-CIRCUIT.md` §2.9); **shown to the owner robot by robot first** (2026-12-05) |
| C2 | Its tactic cards played by its style (whom it goes for, when it blocks, heals or saves energy) | Styles approved (§2.8); "no-damage cards by its style" approved |
| C3 | Its action points: its own count | Decided; *Open:* each robot's count |
| C4 | Instinct, by your rules | Decided |
| C5 | Its options, three per style, three power points a battle | Approved as drafted (§2.11) |
| C6 | Its second attacks and Ultimates (stage R4) and the 3D view both ways (R5) | Planned in §4 |

### Phase D · The equip cards for the new battle
| Item | State | Source |
|---|---|---|
| The 33-card cut (attack-speed, cooldown cards, the Mage auras) | Decided, not built | `INSTINCT-BATTLES.md` §2.8 |
| Every kept element and species card's battle effect | Shape approved, numbers the agent's, not built | `EQUIP-CARDS-REWORK.md` |
| The worn STYLE cards (DYNAMO, LONG STRIDE, BATTERY, SCAVENGER, RESONANCE, REACH, SURE FOOTING, RIPOSTE, EARLY BIRD) | Liked, names and numbers provisional; LONG STRIDE, REACH and SURE FOOTING built 2026-12-29 (`CARD-REDESIGN.md` §5.3a) | `INSTINCT-BATTLES.md` §5 |
| Phase A's dead cards, whatever was decided for them | | |

### Phase E · New cards and systems
| Item | State | Source |
|---|---|---|
| Heal cards back, WARDEN's (MEND, CLEANSE, RESTORE, STAND FIRM) | Decided; cards drafted | `DEALT-CARDS.md` §6.4.61 |
| TRICKSTER and HUNTER's cards; SURGE and REPOSITION cards | Liked drafts | §6.4.59 |
| Luck: one number for the squad, reset each battle, the strongest single source; a status landed by luck earns no tick | Decided; its cards drafted | `INSTINCT-BATTLES.md` §5c |
| The misfortune cards (one mark at a time on an enemy) | Liked drafts | §5c |
| Archetype combos: what a combo of an archetype pays beyond the tick | *Open* | `DEALT-CARDS.md` §6.4.15 |
| Sliding energy into a tactic card (or a creature) | Idea, not designed | §6.4.87 |
| Forms for the conversion elements (rock, metal, magnetic, light) and their archetypes' cards | Archetypes approved; forms not designed | `INSTINCT-BATTLES.md` §2.3a |

### Phase F · The Circuit and the tutorial
| Item | State | Source |
|---|---|---|
| The tutorial's Crystal defence becomes the fire Challenger's battle (a loss costs nothing) | Decided, not built | `FACILITY-CIRCUIT.md` §5.12, §5.13 |
| More Challengers across the facility, one per element at least; packs and signature cards for a win | Approved in shape; stage R7 | §2.2, §2.7 |
| The final: the Crystal itself | Decided; its forms, deck and options not drafted | `DEALT-CARDS.md` §6.4.72 |
| The Circuit board, rematches, marks saved | Proposed | §2.5 |

### Phase G · Feel and numbers (all along, and at the end)
- **A playtest on an iPad** after each phase: nothing has been played by a person yet.
- **The numbers:** every cost, damage and chance marked provisional, tuned after play; `node tools/tactic-trial.js` and `node tools/balance-trial.js` measure.
- **The agent's readings to confirm:** the fan's look, what can be taken back, the order the hand pays in (`INSTINCT-BATTLES.md` §11.14 to 16).
- **The wobbling checks** (the card rail's slide, two Circuit checks, a speed check): found and made steady as they come up.
  - *Seen 2026-12-06* (`tests/circuit.js`, alone, about 1 run in 3): "a follower of yours STUNNED or SLOWED [...] loses its next turn" sometimes reads only `0:STUNNED` (the second follower's SLOWED turn not taken), and once the third follower's turn was lost too (a robot's stun, slow or soak on it), after which RUN is refused ("RUN on your turn sends them back in" fails with it). Not caused by the card shop; to be made steady.

## 3. Why this order (the agent's)
- **A first:** players can already own cards that do nothing, and decided rules are half in place. Small builds, each closing a hole.
- **B before C:** the cube's side is nearly finished, and C has to copy it.
- **C before D and E:** every new card or rule is one more thing the robots would lack. Catching them up first keeps the gap from growing; after C, each new card is built for both sides at once.
- **D before E:** the equip rework changes what a squad brings to a battle; new tactic cards are weighed against it.
- **F last:** the Circuit and the tutorial need Challengers that play the full game.
