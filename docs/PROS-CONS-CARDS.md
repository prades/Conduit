# The pros/cons set — 19 drawback cards

**Status: Implemented and merged** (PR #83, 2026-12-22; stamped build
`2026-11-17na`, PR #84, so the players' page and shop carry them).
**Verified** by `tests/cardbattle.js` group "THE PROS/CONS SET" plus the
updated card-count checks there. **Not iPad-verified.** The owner played
LATE BLOOM the day it landed and reported it not working; see the marker
note below and the fix on branch `bloom-fix`.

The owner vetted 24 proposed drawback cards card by card on 2026-12-22: 19 kept,
5 cut (STYLE LOCK, COUNTERWEIGHT, REDLINE, BACKSTOP, SPLIT CURRENT — not built).
He then answered the build spec's open calls and said "Just write them."

## The rules that hold for the whole set

- **Player pools only, but for three.** Since 2027-01-01 (the owner: "Let the robots use them"; build
  `2027-01-01af`) the robots have HAIR TRIGGER (Fire Carrier), LATE BLOOM (OUT OF OFFICE) and PACE TRADE (Flux
  Carrier), played in SETUP. None of the other 16 is in a robot deck (`CIRCUIT_DECKS`,
  `js/circuitcards.js`). The both-sides hooks still read robot forms: the three
  RESONANCE cards' caps, damage and accuracy, the energy boost, and the rolls.
  The robots'-side account is in `FACILITY-CIRCUIT.md` §4.
- **Homes are look, not exclusivity.** An element or class home never stops
  another follower playing the card, except the two class cards' pricing
  (FIELD RIG, SIGHTLINE: free for their class, 1 energy for another).
- **Rarity by listed cost**, as every tactic card: 0–1 Unrefined, 2 Refined.
- **Refuse, don't waste.** A card that would do nothing is refused with its
  reason and costs nothing (a chain/spread for DEAD RECKONING, a second
  HAIR TRIGGER / LATE BLOOM on a follower already marked this round, no ally
  beside it for FIELD RIG, nothing to reap, no other hand card for
  ASH LEDGER, debt already 2 for OVERDRAFT).
- **Markers are visible**: state words on the follower's plate, a log line when
  they bite, DEBT by the bank, PACE TRADE / HAIR TRIGGER / LATE BLOOM on the
  order strip.
- Placed cards follow the usual take-back until END TURN; markers a taken-back
  card made unwind with it. Instant TEAM and RESONANCE plays cannot be taken
  back, as before.

## The nineteen

### TEAM (the cube plays them)

- **OVERDRAFT** (cost 0) — gain 2 bank energy now, even over the cap; the next
  two END TURN bank gains are 1 less each (DEBT, shown by the bank). The first
  reduced gain is that same END TURN's. Refused at debt 2; a second at debt 1
  stacks to 2. At Instinct 1 a reduced gain is 0.
- **PACE TRADE** (cost 1) — let go on one of yours with a non-BLOCK order, then
  on another: the two trade places in this round's speed order, whole slots
  (an act-twice follower's both orders move together — the owner's call).
  Neither spends its action; the one going later can still BLOCK. Nothing is
  spent on the first pick. Several trades in a round apply in play order.
- **SHOULDER TO SHOULDER** (cost 2, 1 core) — this round, one of yours beside
  a living ally does +25% damage (read at hit time), and spread hits do +25%
  to yours. BLAST SHIELD the same round still stops a spread hit whole.
  Stacks multiplicatively with FOR THE FALLEN.

### MODIFY on an attack

- **DEAD RECKONING** (cost 1, no element) — a single-target attack: it cannot
  be dodged by moving (no INTELLIGENCE roll); its ACCURACY is at most 85%.
  Refused on spreads and chains.
- **SHORT FUSE** (cost 0, electric home, **not electric-only** — the owner) —
  a Secondary costs 1 less (minimum 0); its recharge is 1 round longer, or if
  it has none, the next Secondary costs 1 more. Placed after the Secondary was
  ordered, 1 energy comes back; taken back, the order is re-charged (refused
  if it cannot be paid).
- **PLANTED FEET** (cost 1, ground home — the first ground tactic card) — a
  Basic or Secondary has range +1 hex; its next MOVE is 0 hexes. Never an
  Ultimate. Refused if its MOVE is already ordered this round.
- **EARLY BLOOM** (cost 1, blossom home) — an Ultimate costs 2 less energy
  and does 25% less damage; its statuses, areas and heals are unchanged.
  Placed after the Ultimate was ordered, up to 2 energy comes back.
- **MISWIRE** (cost 1, electric home) — a Secondary or Ultimate: every energy
  on the follower counts as matching for that attack, **uncapped** (the
  owner); afterwards all energy on it lapses, its own element too, hit or
  miss. CAPACITOR's no-lapse does not save it. Refused on a Basic.

### MODIFY on its block

- **OPEN STANCE** (cost 1, core home) — its block halves nothing but still
  counts as blocking. **Every** hit that lands on it (the owner) pays 2 energy
  of its element and 1 Instinct tick. A fully stopped blow (PERFECT BLOCK,
  BASTION, a team shield taking it first) pays nothing; an elemental or
  earthquake hit still pays.
- **CATCHWIRE** (cost 1, flux home) — its block halves nothing. Till its next
  turn, the first enemy **passing through** a hex beside it takes its basic
  hit, INTELLIGENCE rolled, once; a miss spends the wire. Standing beside it,
  or starting beside it and moving within the ring, does not trigger. Read off
  the movement trail, so a walk and a push/pull through the wire hex count.
  Ranged and area attacks ignore it.

### Markers on the attack order (not its turn — the owner)

- **HAIR TRIGGER** (cost 1, fire home) — it acts first this round, ahead of
  speed order (BLOCKs still resolve cards-first); its attack that round does
  25% less damage and its ACCURACY is 10 points lower.
- **LATE BLOOM** (cost 0, blossom home) — it acts last this round; its attack
  that round does +50% damage. With BACKLASH's ×2 that is ×3 in all
  (multiplicative — the owner). Stunned or fallen before its slot, the order
  and the card are lost.
- **Either marker may be placed before or after its attack order** (fix,
  2026-12-22, branch `bloom-fix`): as first built they were refused without
  an attack order already given, while the hand showed them ready — the
  owner, playing LATE BLOOM card-first as every other MODIFY/marker card
  allows: "I tried using light bloom and it's not working in card battle."
  The marker is read by round at the play-out, so card-first now works;
  placed and then no attack ordered that round, it is spent with no attack
  to twist, as a MODIFY card is. A second copy on a marked follower is
  refused. EARLY BLOOM was checked the same day and already worked placed
  before or after its Ultimate was ordered (after: 2 energy back to the
  bank, its own 1 paid).

### Class cards

- **FIELD RIG** (Technician; free / 1 for another class) — an ally beside the
  Technician **at play** (the owner: not rechecked at cast) pays 1 less for
  its next Secondary this round; the Technician's own next Secondary costs 1
  more. The Technician can still attack (the owner dropped the cannot-attack
  con). The ally's discount expires at round end if unused; the Technician's
  +1 persists until its next Secondary. Refused with no ally beside it. The
  ally is the nearest beside it — the agent's pick, provisional; there is no
  ally picker yet.
- **SIGHTLINE** (Mage; free / 1 for another class; variant B only) — its Basic
  this round has range +1 hex and cannot miss ACCURACY (INTELLIGENCE still
  rolls against movers; THIN AIR's tax does not apply); its next MOVE is 0
  hexes. If it does not Basic this round the benefit expires and the root
  still applies. Refused if its MOVE is already ordered.

### ACTION

- **REAP THE ROT** (cost 1, toxic home) — take every harmful status off one
  enemy; gain 1 bank energy of the **caster's** element for each, at most 3
  (the owner), within the bank cap; overflow is lost and said. Refused when
  the enemy has no harmful status.
- **ASH LEDGER** (cost 0, no element) — discard a hand tactic card and draw 2
  (within the hand cap). The discarded card is gone for the battle: SHUFFLE
  does not bring it back (exhaust, approved by keeping the card). SHUFFLE
  itself cannot be chosen. Placing it arms it; tapping DISCARD on the card to
  burn completes it — the agent's provisional choice of interaction.

### RESONANCE (both sides, whole battle, one at a time)

- **CROSSCURRENT** (electric; a Mage pays 2 electric, another class 3) — both
  sides: matching energy adds +20% each to a Secondary or Ultimate instead of
  +10%; both bank caps −1, at least 1. With AFFINITY the rate is capped at
  +30% an energy (the owner). MISWIRE's counted energy stays uncapped.
- **THIN AIR** (flux) — both sides: every attack +15% damage; single-target
  ACCURACY −10 points. Status ticks (no source) are excluded; chain links are
  unaffected; FOCUS and SIGHTLINE ignore the tax.
- **OPEN CIRCUIT** (core — fills core's open RESONANCE slot) — both sides:
  bank cap +1, hand cap −1, at least 1. A hand already over the reduced cap
  keeps its cards and draws none until under it; no forced discard. Hand
  raises (UPLINK, SLEIGHT, LUCKY DRAW) stack on top.

## Where it lives in code

- Definitions: `js/cardbattle.js` `CARD_CHANCE` (the sixteen before the
  casino's banned cards, the three RESONANCE after `res_riptide_current`).
  New definition flags: `mark` (a marker, not its turn), `onOnly` (the attacks
  a MODIFY card may go on), `classCard` (a class card outside `TACTIC_START`,
  so starter stock is unchanged).
- Types and class pricing: `js/decks.js` `tacticType`, `tacticClassCard`.
- Rolls: `js/cardbattle.js` `_cbRolls`. Order: `_cbSpeedStart`. Costs and
  marker spending/refunds: `cardBattleCost`, `_cbEnPay`, `_cbEnRefund`.
  Energy boost: `cardBattleEnergyBoost`. Damage: `cardBattleSet3Mult`,
  `cardBattleShoulderIn`, `cardBattleResHit`, `js/helpers.js` `applyDamage`,
  `js/npc.js` `followerBlockCut`. Caps: `_cbBankCap`, `_cbHandMax` (the
  robot's holder reads both). CATCHWIRE: `_cbTrailAdd`, `_cbCatchwireCheck`.
  ASH LEDGER's gone zone: `_cb.tc.gone` (SHUFFLE rebuilds from pool + used).
- Icons are borrowed (`js/cardicons.js` `CARD_ICON_BORROW`) — the agent's
  picks, provisional, as are the cards' exact words.

## Open questions / known limits

- **PLANTED FEET on a Secondary**: reach judging (`_cbReach`) counts the +1,
  but a Secondary's shape layout (`js/cardshapes.js`) does not grow; a spread
  Secondary's area is unchanged. Whether the shape should grow is open.
- **CATCHWIRE**: a swap/teleport that records no trail entry (PHASE SWAP's
  planning swap) does not trigger it. The wire hexes are not lit during the
  play-out; the state word, float and log say it.
- **FIELD RIG** picks the nearest ally beside the Technician; an explicit
  ally picker is open. **ASH LEDGER** completes by tapping DISCARD on the card
  to burn; a dedicated picker is open.
- **PLANTED FEET / SIGHTLINE** root the *next* round's MOVE (shown MOVE 0);
  a same-round second-point MOVE after placement is not the rooted one. Both
  are refused if a MOVE is already ordered, so an ordered MOVE cannot simply
  dodge the root.
- Numbers are untested by play and by sim: the sims predate the Dec 11 update
  and the Dec 18–21 battle overhaul, so a fresh sim baseline comes before
  tuning any of these numbers.
- The robot planner's hit-chance estimate does not yet read THIN AIR
  (`js/circuitcards.js`); the rolls themselves do.
