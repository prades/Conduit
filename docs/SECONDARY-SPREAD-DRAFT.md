# The secondaries as spread attacks: a table for every form (approved 2026-12-06)

- **Status:** **Designed** (the owner, 2026-12-06, question boxes: the table **"Approve as drafted"**; (A) **"60% of the basic hit"**; (B) **"One hit when cast"**; (C) ROTTEN DECOY changed, the other four still open: §"Decided" at the end). **Implemented in build `2026-11-17ie`** (branch `claude/zen-cerf-3m8mq5`; §"As built" at the end): everything decided; the four still open left as they were. Build B of `INSTINCT-BATTLES.md` §9.23.
- **The owner's rules** (2026-12-06, §9.23 items 7 to 9):
  - "the secondary is a powerful attack that does damage to multiple creatures, but it's not as powerful as the primary attack. The only advantages [are] that it does [damage] to multiple creatures, and it also has the ability to move the creature."
  - It moves creatures **"Each follower its own way"**.
  - **No status comes on its own** ("I don't want them to automatically dish out effects unless they're enhanced by a modify card").
  - It **costs energy as today**.
- **Everything below the rules is the agent's**: each shape, each movement, the damage rule. Where an attack already hits several creatures or already moves them, the draft keeps what it does and only takes its status off.
- **Read from the code** at build `2026-11-17ib`: each attack's shape in a battle (`js/cardshapes.js` `CARD_SHAPES`), what it does (`js/unitinfo.js` `MOVE_INFO`) and which form has it (`js/evolution.js`).

## The rules every secondary follows (the agent's draft)
1. **It hits every enemy in its shape.** A shape that hit one enemy is widened (to the target and the enemies beside it, or to a line or a fan).
2. **Each creature hit takes less than the primary would deal it.** The draft: **each takes 60% of the follower's basic hit.** One number for every form, easy to read on the card ("60% TO EACH"). *Open (A).*
3. **It moves the creatures it hits, the follower's own way** (the column "moves"). A huge body (a boss, a beetle, a machine) is not moved, as today.
4. **Its statuses come off** (stun, slow, freeze, poison, glitch, armour eaten, burn): they come from MODIFY cards on it.
5. **Energy as today.** Its card, its reach and its wind-up stay.

## The table
"Today" is what the attack does now in a battle. "Draft" is the shape and the movement proposed. "Off" lists what it loses: statuses, under rule 4.

### Brawlers
| Form (element) | Secondary | Today | Draft: shape | Draft: moves | Off |
|---|---|---|---|---|---|
| QUILLSTONE (fire) | QUILL BURST | a fan of 5 quills, each stopping at the first enemy | the same fan, up to 5 enemies | **each pushed 1 hex back** | none |
| QUILLSTONE (fire) | EMBER SLASH | dashes along a line, slashing each enemy on it, burning | the same line | **the Quillstone ends at the line's far end**; each enemy shoved 1 hex aside | burn |
| FROST MAW (ice) | CHOMP | one target frozen, those within 1.5 tiles slowed | **the target and every enemy beside it** | **each pulled 1 hex toward the Maw** | freeze, slow |
| ELECTRO SKINK (electric) | ZIGZAG DASH | zig-zags through up to 4 enemies | the same zig-zag | **the Skink ends on its last square** (as today) | none |
| STATIC ORB (electric, aside) | SONIC ROLL | dashes to the enemy, shocks more in a chain, all stunned | the same chain | **the Orb rolls to the first; each hit knocked 1 hex on along the roll** | stun |
| STATIC ORB | CAPACITOR DISCHARGE | stored charges released, chained | the same chain | *open (C): a stored attack, no move drafted* | none |
| JELLY RAM (core) | WOBBLE SLAM | a ring round it, everything staggered | the same ring | **each bounced 1 hex outward** | stagger |
| SEEPER (toxic) | ERUPTION | a ring of goo, armour eaten | the same ring | **each thrown 1 hex outward** | armour eaten |
| SEEPER (toxic) | TOXIC STOMP | a smaller ring, crushing | the same ring | **each thrown 1 hex outward** | none |
| RIFT MIMIC (flux) | GRAVITY SLAM | a ring, enemies shoved back and slowed | the same ring | **each shoved 1 hex back** (as today) | slow |
| RIFT MIMIC (flux) | RIFT IMPALE | one enemy, impaled from below, glitched | **the target and every enemy beside it** | **the Mimic pops up beside the target** (it moves itself) | glitch |
| SUNDEW (blossom) | SWEET SCENT | a puff: enemies lured, stunned, poisoned; full stockpile: a heal | **a ring round it** | **each pulled 1 hex toward the Sundew** (the lure as movement) | stun, poison; *the heal: open (C)* |
| HYDRA STONE (water) | WHIRLPOOL | a pool round it that pulls in and bites, 2 enemy turns | the same pool | **each pulled 1 hex in** (as today) | none; *staying: open (B)* |

### Mages
| Form (element) | Secondary | Today | Draft: shape | Draft: moves | Off |
|---|---|---|---|---|---|
| THUNDERHEAD (electric) | STATIC VORTEX | a storm cast on a spot, pulling enemies in, 2 enemy turns | the same storm | **each pulled 1 hex toward its middle** (as today) | none; *staying: open (B)* |
| VOIDSTAR (flux) | MAELSTROM | a crystal swirl on the nearest enemy, 2 enemy turns | the same swirl | **each flung 1 hex outward from its middle** (the Thunderhead gathers, the Voidstar scatters) | none; *staying: open (B)* |
| EMBER HOOD (fire) | HEXFIRE | a burning circle where its shot lands, 2 enemy turns | the same circle | **each knocked 1 hex back from where it lands** | burn; *staying: open (B)* |
| RIMESTAR (ice) | ICICLE VOLLEY | a fan of 3 icicles | the same fan, up to 3 enemies | **each pushed 1 hex back** | slow |
| HORNSHELL (core) | ECHO PULSE | a ring of sound round it, wind-ups broken | the same ring | **each pushed 1 hex outward** (the sound wave) | glitch |
| ROTSHARD (toxic) | ROTTEN DECOY | a decoy enemies go for, no damage | **the decoy bursts at once: every enemy within 2 hexes of it** | **each pulled 1 hex toward the decoy** | the lure; *open (C)* |
| THORNWHIP (blossom) | SEEDFALL | an area round it that heals your side | *open (C): a heal, not an attack* | | |
| THORNWHIP (blossom) | BRIAR SWEEP | thorns all round it | the same ring | **each pushed 1 hex outward** | none |
| TIDESTRIDER (water) | BOLT BARRAGE | 3 bolts, all at one enemy | **the 3 bolts split over up to 3 enemies in a fan** | **each pushed 1 hex back** | none |

### Technicians
*Superseded in a card battle since build `2026-11-17jr` (the owner, 2026-12-11, `TECHNICIAN-SECONDARIES.md`): each Technician's Secondary is a support move there (half a basic hit where it hurts, not 60% to each); the rows below are today's real-time Secondaries. SHELL GUARD stays as below.*

| Form (element) | Secondary | Today | Draft: shape | Draft: moves | Off |
|---|---|---|---|---|---|
| HAMMER SLUG (core) | SHELL GUARD | braces (less damage) and draws enemies to it, no damage | *open (C): a guard, not an attack* | | |
| HAMMER SLUG (core) | BLADE ROLL | rolls along a line, slicing each enemy | the same line | **the Slug ends at the line's far end**; each shoved 1 hex aside | none |
| GOO PROXY (flux) | PHASE SWAP | swaps places with an enemy; a goo burst where it stood | the same | **the swap itself** (as today) | none |
| THERMITE BURROWER (fire) | MAGMA VENT | a vent under an enemy, bursting, 2 enemy turns | the same vent | **each thrown 1 hex outward** | burn; *staying: open (B)* |
| BLIGHT SPIDER (toxic) | VENOM BITE | steps in, bites one, poisons it, marks it | **the target and up to 2 enemies beside it** | **each pulled 1 hex toward the Spider** (its web) | poison, mark |
| MANTA RAY (electric) | SHOCK ZAP | a zap that arcs to one more (that one only glitched) | **a chain of up to 3, each hurt** | **the Manta Ray glides 1 hex toward the first** | glitch |
| IGLOO SKATER (ice) | SKATE CHARGE | skates along a line, slowing each | the same line | **the Skater ends at the line's far end**; each shoved 1 hex aside | slow |
| STONEPETAL (blossom) | STAKE RING | spikes all round it, each pushed | the same ring | **each pushed 1 hex outward** (as today) | none |
| DIVEPOD (water) | PRESSURE JET | one enemy, pushed back 2 tiles | **a line 3 hexes long** | **each pushed 2 hexes back** (as today) | none |

### Before it evolves
| Form | Secondary | Today | Draft: shape | Draft: moves | Off |
|---|---|---|---|---|---|
| every follower not yet evolved | BASH | rams one enemy, pushes it a tile, stuns it | **the target and the enemy behind it** | **each pushed 1 hex back** | stun |

## Open, for the owner
- **(A) The damage.** The draft: every creature hit takes 60% of the follower's basic hit, one number for all. The other way: each attack keeps its own damage, lowered so that no single creature takes as much as from the basic hit.
- **(B) The areas that stay** (STATIC VORTEX, MAELSTROM, HEXFIRE, MAGMA VENT, WHIRLPOOL): today they bite again at each of the next 2 enemy turns. Keep that (damage only, no status), or one hit when cast?
- **(C) The secondaries that are not attacks:** SEEDFALL (a heal), SHELL GUARD (a guard and a lure), SWEET SCENT's heal when its stockpile is full, ROTTEN DECOY (a lure, drafted above as a burst), CAPACITOR DISCHARGE (stored charges). Make each a spread attack too, or let them stay as they are?
- Which attacks' own effects land at **15%** and which at **25%** (§9.23 item 10): for the primary and the Ultimate, not the secondary.
- **The robots' side** (`FACILITY-CIRCUIT.md` §4, stage RI): their forms use the same attacks, so whatever is approved is theirs too, in the same build.

## Decided (the owner, 2026-12-06)
- **The table: "Approve as drafted"**: every form's shape and movement as above.
- **(A) The damage: "60% of the basic hit"**: each creature hit takes 60% of the follower's basic hit.
- **(B) The areas: "One hit when cast"**: STATIC VORTEX, MAELSTROM, HEXFIRE, MAGMA VENT and WHIRLPOOL hit and move once, when cast; nothing stays to bite at the enemies' turns.
- **(C) ROTTEN DECOY** (the owner): "Let's make rotten decoy deal poison damage to everybody who is near it and it has like a pretty low HP so the enemy players can take it out really fast if they need to that way it's definitely something that needs to be taken out". So the decoy stays as it is today (a decoy the enemies go for), **with low health, so the enemies can break it quickly**, and **it poisons every enemy near it**: a reason they must take it out. This replaces the draft's "bursts at once". *Its poison is the owner's own exception to rule 4 (no status unless a MODIFY card). The agent's readings, to confirm:* "near it" is within 2 hexes, as drafted; the poison lands on those near it at each enemy turn while the decoy stands; "low health" is a number to set (today half its maximum breaks it).
- **(C) Still open:** SEEDFALL (a heal), SHELL GUARD (a guard and a lure), SWEET SCENT's heal when its stockpile is full, CAPACITOR DISCHARGE (stored charges): the owner, asked, "Each one separately, I'll explain" (2026-12-06); as they are until then.
- **(C) Answered one by one** (the owner, 2026-12-06, question boxes):
  - **SEEDFALL: "Keep it a heal"**: as it is.
  - **SWEET SCENT's full-stockpile heal: "Keep the heal"**: as it is (its puff, not full, is a spread attack, as built).
  - **SHELL GUARD: "Pulls enemies, moderate damage"**: it pulls the enemies round it in and hurts them. *The agent's reading, to confirm:* each enemy in its ring takes the spread hit (60% of the basic hit) and is pulled 1 hex towards the Slug; whether it still braces (half damage) and still lures them: asked.
  - **CAPACITOR DISCHARGE:** first "needs to be more support oriented [...] the magnetic tech[nician]"; asked which, the STATIC ORB stays **the magnetic Brawler, as decided** ("Ohh brawler I forgot"); then **"Remove charge rule"**: in a card battle it stores no charges and is a spread Secondary on its chain (the nearest within 2 hexes, then up to 4 more), each hit once for 60%, knocked on 1 hex along it (*the agent's reading, as SONIC ROLL*); its recharge its own wind-up (1 turn), not a full charge's (2). Out of a battle its charges stay as they are.
  - **SHELL GUARD, asked again: "Pull + hurt + brace"**: each enemy in its ring (3 hexes) takes the spread hit and is pulled 1 hex towards the Slug; it braces (half damage, as before); **no lure**.
  - **Built in `2026-11-17if`.**
- **ROTTEN DECOY as built confirmed** (the owner, 2026-12-06: "Yes, as built"): 20% of the Rotshard's health, standing until broken.

## As built (build `2026-11-17ie`)
- **Where:** `js/cardbattle.js` (`CARD_BATTLE.spread`, `CARD_SPREAD`, `cardBattleSpread`, `cardBattleSpreadAmt`, `cardBattleSpreadBlow`, `cardBattleStatusOk`), `js/cardshapes.js` (`CARD_SPREAD_SHAPES`, `CARD_SPREAD_MOVES`, `cardShapeSpreadEnd`, `cardShapeDecoyBite`, `_csSpreadSays`), `js/helpers.js` (`applyDamage`), `js/combat.js` (`applyKnockback`), `js/evolution.js` (VENOM BITE's mark, SWEET SCENT's lure, ERUPTION's eaten armour).
- **The hit:** each enemy in the shape is hit **once**, for 60% of the follower's basic hit **as it last struck** (its number and the stat it reads); the Secondary's own kind of damage (Crushing, Piercing...) and element. A follower that has not yet struck a basic hit uses the agent's estimate (a Mage: its shot; an evolved one: 45% of its attack; else the plain hit, 25%). A second blow of the same attack on the same enemy does nothing. An enemy of the shape the attack's own code did not reach (a line, a ring) is hit as the turn ends.
- **The movement:** each enemy hit is moved its follower's way (the table above) as the turn ends; an enemy the attack's own code already moved (BASH's push, GRAVITY SLAM's shove, STATIC VORTEX's and WHIRLPOOL's pull, STAKE RING's and BRIAR SWEEP's pushes, PRESSURE JET's) keeps that move instead. A huge body is not moved. The follower's own moves: EMBER SLASH, BLADE ROLL and SKATE CHARGE end at the far end of their line; RIFT IMPALE and SONIC ROLL put it beside the target; SHOCK ZAP glides it 1 hex closer.
- **No status:** none of the attack's own lands on its enemies (stun, slow, freeze, burn, poison, glitch, blind, armour eaten, VENOM BITE's mark, SWEET SCENT's lure); a MODIFY card's on it still does; its pushes still land.
- **The areas:** STATIC VORTEX, MAELSTROM, HEXFIRE, MAGMA VENT and WHIRLPOOL hit once, as cast, and close as your next turn begins.
- **ROTTEN DECOY:** set where it is let go; **20% of the Rotshard's health** (the agent's, provisional); the enemies go for it as before; at each enemy turn while it stands, every enemy within its mist (1.5 hexes) takes 60% of the Rotshard's basic hit (toxic) and the mist's poison; it **stands until it is broken** or the battle ends (*the agent's reading of "needs to be taken out"*: before, it lasted 2 enemy turns).
- **Left as they were:** SEEDFALL and SWEET SCENT when its stockpile is full (its heal) (the owner's answers). *(SHELL GUARD and CAPACITOR DISCHARGE spread since `2026-11-17if`: §"Decided".)*
- **The cards' words** say it: e.g. CHOMP "Its target and every enemy beside it · 60% hit to each; pulled in" (a long shape leaves out the follower's own move, then how it moves them, to fit the card).
- **The robots:** their forms use only their everyday hit today (`FACILITY-CIRCUIT.md` §4, R3); when they get their Secondaries (R4), this rule is theirs.
- **Switch:** `CARD_BATTLE.spread` (on); off, the old rule (statuses, areas that stay 2 enemy turns).
- **Verified:** `tests/cardbattle.js`, four checks "THE SECONDARY AS A SPREAD ATTACK" (CHOMP: shape, one 60% hit each, pulled, no status, its words; MAELSTROM: one hit when cast, the old rule still biting; ROTTEN DECOY: its health, its bite and poison on the one by it only; the status gate: own status no, push yes, a MODIFY card's yes). Not checked one by one: every other form's movement.

