# The Technicians' utility Secondaries, and elemental attacks that cannot be blocked

- **Status:** **Designed** (the owner, 2026-12-11, an interview over the Notion page of Dec 9). **Nothing built.** The owner: "Write up, then build".
- **Source:** the Notion page "Conduit — Technician Secondaries (Dec 9, 2026)" (Game Design Archive), translated here. That page names its own source as `design/technician-utility-secondaries-2026-12-09.md` "in the local repo" and "the design package, decisions 40–45"; neither is in GitHub (every branch checked, 2026-12-11), so this file is the GitHub copy.
- **The intent** (the Notion page): "The Technician is the support class, not a tank. This line gives each Technician a supportive or utility Secondary instead of a plain damage move."
- **Where:** the card battles (`CARD-BATTLES.md`, `INSTINCT-BATTLES.md`). What the real-time fights do is open (§5).

## 1. The rules (the owner's answers, 2026-12-11)
1. **A Technician's basic hit keeps its damage** ("Keeps its damage"; passed over: no damage and a utility too, the Dec 6 ask of `TECHNICIAN-SUPPORT-DRAFT.md`; decide later). The support lives in the Secondary.
2. **Where a new Secondary hurts, it does half a basic hit** ("Half a basic hit", as the Notion page has it; passed over: 60% like the other forms' spread Secondaries). So the eight leave the spread rule of `SECONDARY-SPREAD-DRAFT.md` (60% to each, moved): their rows there are superseded by §2 once built, except SHELL GUARD, which stays.
3. **The robots** (the owner's standing rule, `AGENTS.md`; `FACILITY-CIRCUIT.md` §4): their forms use only their everyday hit today (stage R3). When they get their Secondaries (R4), a robot's Technician uses these.

## 2. The eight
"Today" is the Secondary in the game now (`js/evolution.js` `moves`), which the new one replaces in a card battle. Each number is the Notion page's unless it says otherwise; all are provisional.

| Technician (element) | Today | New Secondary | Cost | What it does | The owner's answers |
|---|---|---|---|---|---|
| BLIGHT SPIDER (toxic) | VENOM BITE | **TOXIC THREAD** | 2 | A straight gooey poison blob, up to 4 hexes: it hits one enemy and POISONS it; no slow, no direct damage. It leaves a trail that lasts 2 turns. | The trail **poisons** an enemy on it ("Poisons it"; passed over: slows it; only a look). |
| THERMITE BURROWER (fire) | MAGMA VENT | **THERMAL VENT** | 1, and its action | Digs a vent on a hex. Whoever stands on it gains 1 fire energy each turn; an enemy standing on it takes half a basic hit each turn. | **On a hex within 2, for 2 turns** ("Within 2 hexes, 2 turns"; passed over: under itself for 3 turns; all battle). **No hit when it is placed**, only while an enemy stands on it ("Only while on it"). |
| MANTA RAY (electric) | SHOCK ZAP | **ION ORB** | **1** | Shot to a hex within 2; lasts 2 turns. Allies within 1 hex of it get +1 speed and 1 electric energy at the start of their turn. An enemy that steps on it takes half a basic hit and the orb fizzles; an ally bumped onto it pops it with no damage. Its basic hit also grants 1 electric energy on a hit. | The name **"ION ORB"** (the owner's pick of three; the page had none). The cost **1** ("1 energy"; the page's sim found it cost electric about 7 points; passed over: 2 and stronger). |
| IGLOO SKATER (ice) | SKATE CHARGE | **GLACIER WALL** | 2 | A wall 2 hexes long that blocks movement and every attack through it, ranged and melee alike; stands 3 turns; 12 health per hex. No extra damage from fire. | The name **"GLACIER WALL"** (the owner's pick of three). **On 2 hexes side by side within 2, you aim** ("Within 2 hexes, you aim"; passed over: always the 2 hexes in front of it). |
| HAMMER SLUG (core) | BLADE ROLL (and SHELL GUARD) | **BLADE ROLL**, with shield goo | 2 | Rolls 3 hexes through enemies, half a basic hit to each in its path, and leaves a trail of shield goo 2 hexes wide: an ally that picks it up gains a shield; the Slug gains a shield of its own as it rolls. | **It replaces today's BLADE ROLL; SHELL GUARD stays** ("BLADE ROLL only"; passed over: both). **The name kept** ("Keep BLADE ROLL"). **The shield bigger, fixed** ("Bigger, fixed"; the page: up to 18 for allies, 6 for the Slug, which its sim found "worth collecting but too small to move a battle"): *the agent's example, provisional: up to 30 for allies, up to 10 for the Slug.* |
| GOO PROXY (flux) | PHASE SWAP | **PHASE FIELD** | 2 | A radius-1 area (7 hexes) put within 2, for 2 turns: everyone in it, the Proxy too, moves only 1 hex per MOVE. | **Approved as written.** |
| STONEPETAL (blossom) | STAKE RING | **TAPROOT** | 2 | Roots one enemy within 2: it cannot move until its next turn (a MOVE, and tactic cards like QUICK STEP), but it can still attack. | **Approved as written.** |
| DIVEPOD (water) | PRESSURE JET | **MURK** | 2 | Clouds a radius-1 area (7 hexes) put within 2 with murky water for 2 turns: no ranged attack passes through it, your side's too; walking through still works. | **Approved as written.** |

## 3. Elemental attacks cannot be blocked
- **The Notion page** (Dec 9): "You cannot block an elemental Ultimate, and you cannot block an earthquake-type attack. Physical Ultimates can be blocked; mixed Ultimates split — block halves only the physical half." (17 of the 25 built Ultimates unblockable under it.)
- **The owner widened it** (2026-12-11, "Every elemental attack"; passed over: as written, elemental Ultimates only; not now): **no elemental attack can be blocked**, whether a basic hit, a Secondary or an Ultimate, and **no earthquake attack**. A mixed attack: a block halves only its physical part. A Mage's shot is elemental, so a plain BLOCK does nothing against it.
- **The guard cards** (asked: do PERFECT BLOCK, COUNTER and BASTION still work against such an attack?): **"We need a new class of block cards."** So a new kind of block card answers elemental and earthquake attacks. **Open: what those cards are** (to be drafted for the owner; ELEMENTAL BLOCK, already a card, is one place it could start).
- **Today** (build `2026-11-17jo`): BLOCK halves every blow; PERFECT BLOCK, ELEMENTAL BLOCK and BASTION stop the first blows whatever they are (`CARD-BATTLES.md` §2.83, `INSTINCT-BATTLES.md` "BLOCK in tiers").

## 4. What this replaces
- `SECONDARY-SPREAD-DRAFT.md`: the Technicians' rows (BLADE ROLL, PHASE SWAP, MAGMA VENT, VENOM BITE, SHOCK ZAP, SKATE CHARGE, STAKE RING, PRESSURE JET) in a card battle, once built. SHELL GUARD's row stays.
- `TECHNICIAN-SUPPORT-DRAFT.md` rule 2 ("a Technician's primary does no damage"): superseded by §1 rule 1. Its rule 1 (no MODIFY cards on a Technician) and its other ideas stay an unvetted draft.
- `CARD-BATTLES.md` §2.83 and `INSTINCT-BATTLES.md` "BLOCK in tiers": a block against an elemental or earthquake hit, once §3 is built.

## 5. Open
- **The new class of block cards** (§3).
- **The real-time fights** (the 2D game, `?engine=2d`, and rooms the 3D view has not built): keep today's Secondaries there, or take the new ones? *The agent's reading, until asked: card battles only.*
- **TOXIC THREAD's trail:** along the blob's path (*the agent's reading*); how many turns of poison the blob and the trail give (*the agent's: as the game's other poisons*).
- **ION ORB:** what "+1 speed" is in a card battle (a hex more per MOVE, or acting earlier in the round); whom its basic hit's 1 electric energy goes to (*the agent's reading: the Manta Ray*).
- **GLACIER WALL:** how its 12 health a hex is lost (enemies attacking it, *the agent's reading*).
- **BLADE ROLL's shields:** the numbers (*the agent's 30 and 10*); how an ally "picks up" goo (stepping on it, *the agent's reading*); how long the goo stays.
- **THERMAL VENT's "1 + action":** read as 1 energy, played as the Burrower's action for its turn.

## 6. History
- The Notion page's simulation (Dec 9, a hex sim, not this game's code): with all Technicians, toxic 83.1% wins, fire 56.9%, water 53.1%, ice 50.0%, core 34.6%, electric 33.3%; most of the ice and core gain is a third follower, not the Secondary (the wall +13.1, the roll and goo +11.6, TOXIC THREAD +3.1); the orb cost electric about 7 points; THERMAL VENT about +1 on a real board; MURK stopped 150 ranged attacks in one run.
- 2026-12-06: the Technicians' Secondaries became spread attacks with every form's (`SECONDARY-SPREAD-DRAFT.md`, built in `2026-11-17ie`); the owner asked for Technicians as support with a non-damaging primary (`TECHNICIAN-SUPPORT-DRAFT.md`, not vetted).
