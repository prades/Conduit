# Technicians as support: no damage, utility (a draft)

- **Superseded in part** (the owner, 2026-12-11, `TECHNICIAN-SECONDARIES.md`): a Technician's basic hit **keeps its damage** ("Keeps its damage"), so rule 2 below is superseded; the support lives in its **Secondary** instead, one for each of the eight. Rule 1 and the ideas below stay an unvetted draft.
- **Status:** **Draft, the agent's, for the owner to vet** (2026-12-06). Nothing here is built; every name and number is provisional.
- **The ask** (the owner, 2026-12-06): "I want to make it to where technicians, they don't get the modify cards. And that their primary attacks don't do damage, but they grant utility in some way. Like for instance, they slow enemies down, or they poison enemies, or they can maybe speed up our team. Draft me some ideas along these lines, and keep in mind like energy and everything too, because maybe they could also amplify energy or some other thing."
- **Today** (build `2026-11-17id`): a Technician's primary is a damaging basic hit; MODIFY cards (attack cards: `js/decks.js` `tacticType` "modify") stack on any of its attacks; its Secondary and Ultimate do damage as everyone's.

## 1. The rules (to decide)
1. **No MODIFY cards on a Technician** (the owner's ask). ACTION and ACT TWICE cards still go on it. *To decide:* whether the cube's options that boost "the next hit" skip Technicians too.
2. **A Technician's primary does no damage: it is a SUPPORT ACTION**, played as its primary is today (free, from its card), aimed at an ally or an enemy by what it does. *To decide:* whether its Secondary and Ultimate still do damage (the draft: yes, they stay its only damage), or become support too.
3. **Its support grows with energy** (the owner: "amplify energy"): each energy on the Technician strengthens its primary a step (a turn longer, a hex farther, one more target), as matching energy strengthens an attack today (+10% each).

## 2. A support primary for each Technician (two ideas each; pick one, mix, or redraw)
| Technician | Element | Idea A | Idea B |
|---|---|---|---|
| **THERMITE BURROWER** | fire | **SCORCH THE GROUND:** a hex under one enemy burns: the enemy BURNED for 2 turns, and anyone who steps on it later too | **STOKE:** one ally's next attack this round carries fire and BURNS (a MODIFY the Technician gives, not one it takes) |
| **MANTA RAY** | electric | **CHARGE UP:** one ally gains 1 energy of its own element (the energy amplifier) | **OVERCLOCK:** one ally acts first next round and moves a hex farther (speed) |
| **IGLOO SKATER** | ice | **FROST SNARE:** one enemy SLOWED (loses its next turn) | **ICE LANE:** a line of 3 hexes of ice: allies cross it at no cost, enemies on it are SLOWED |
| **BLIGHT SPIDER** | toxic | **VENOM DRIP:** one enemy POISONED for 3 turns | **WEB:** one enemy cannot move for 2 turns (it can still bite what is beside it) |
| **HAMMER SLUG** | core | **SHELL UP:** one ally takes half damage until its next turn (a block given) | **ANCHOR:** one ally cannot be pushed, pulled or stunned for 2 turns |
| **GOO PROXY** | flux | **REROUTE:** swap any two units within 3 hexes (allies or enemies) | **BLIND GOO:** one enemy BLINDED for 2 turns (its hits may miss) |
| **STONEPETAL** | BLOSSOM | **MEND ROOT:** one ally healed a tenth of its health now and a tenth at the start of each of the next 2 rounds | **CLEAN SAP:** every harmful status taken off one ally |
| **DIVEPOD** | water | **SOAK DOWN:** every enemy in a line of 3 hexes SOAKED for 2 turns (sets up electric, toxic, ice) | **SONAR:** every enemy within 4 hexes is shown (its next move telegraphed) and SHREDDED for 1 turn |

## 3. Energy, more ways (the owner: "keep in mind like energy and everything too")
- **CHARGE UP** (Manta Ray A) is the plain one: a Technician *makes* energy for the squad.
- **A battery role:** a Technician's support costs nothing, but each energy on it may instead be **given to an ally in reach** as its action (CONDUIT built into the class).
- **Amplify:** an ally standing beside a Technician counts **one more matching energy** for its Secondary and Ultimate (+10%), a passive of the class.
- **Recycle:** when an ally spends energy, one card in three returns to the Technician (a slow refill), a passive.

## 4. What it touches
- **The 22 forms' moves:** each Technician's basic attack card is rewritten (`js/evolution.js` the forms; the card-battle basic path in `js/cardbattle.js`); the 2D real-time game keeps its damaging primaries (the card battles only), unless the owner says otherwise.
- **Its attack-card art** (approved pictures, `ATTACK-CARD-ART.md`): the card stays; its words change.
- **The robots** (AGENTS.md): a robot's Technician forms play the same support primary, by their style (`FACILITY-CIRCUIT.md` §4).
- **The market:** a Technician's support card is rated as its attack was.
- **Tests:** each support effect, no MODIFY on a Technician, its Secondary and Ultimate as decided.

## 5. The owner's answers (2026-12-06, question boxes)
- **Their Secondary and Ultimate: more support in nature** ("I'll want to make them more support in nature"; passed over: still damage, all support, Ultimate only). *The agent's reading:* each to be redrawn as support, damage kept only where it serves the support; drafted per Technician next.
- **Energy: BATTERY and RECYCLE** (passed over: support grows with energy, the amplify aura): a Technician can give its energy to an ally in reach as its action; when an ally spends energy, one card in three returns to the Technician.
- **Card battles only** ("Card battles only"): the 2D real-time game keeps the damaging primaries.
- **Each Technician vetted one by one** ("Yes, one by one"):
  - **THERMITE BURROWER: the owner's own idea** ("How about it creates a little burrow [...] a little spot like an event that grants one energy per turn in that one spot"; asked who gets it: "Who stands on it"): **BURROW:** it digs a burrow on a hex; a follower of yours standing on it at the start of your round gains **1 fire energy** (corrected by the owner: "it's one fire energy has to be"; was: of its own element). *To draft:* how long it lasts, how many burrows at once.
  - **MANTA RAY: A · CHARGE UP** (one ally gains 1 energy of its own element).
  - **IGLOO SKATER: A · FROST SNARE** (one enemy SLOWED), with SLOWED redefined below.
  - **BLIGHT SPIDER: A · VENOM DRIP** (one enemy POISONED 3 turns).
- **SLOWED REDEFINED** (the owner: "slows means their movement is reduced not their action disappear"; asked how much: **"Half its hexes"**): **a slowed creature's MOVE covers half as many hexes (rounded down, at least 1), for the slow's turns; it still acts. Everyone** (enemies, your followers, robots' forms). *Supersedes* the rule that a slowed one loses its next turn (`INSTINCT-BATTLES.md` §9.16, build `2026-11-17gw`; `FACILITY-CIRCUIT.md` §5.11; the owner, 2026-12-04, "one less action point for one turn", from when there were action points). Not built yet.
  - **HAMMER SLUG: B · ANCHOR** (one ally cannot be pushed, pulled or stunned for 2 turns).
  - **GOO PROXY: A · REROUTE** (swap any two units within 3 hexes, allies or enemies).
  - **STONEPETAL: A · MEND ROOT** (one ally healed a tenth now and a tenth at the start of each of the next 2 rounds).
  - **DIVEPOD: A · SOAK DOWN** (every enemy in a line of 3 hexes SOAKED 2 turns).
- **Still to draft and vet:** each Technician's Secondary and Ultimate as support ("more support in nature"); the burrow's duration and count; BATTERY's and RECYCLE's numbers.
