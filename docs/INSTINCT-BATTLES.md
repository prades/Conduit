# Instinct battles: a deck the player builds, energy that powers attacks, Instinct

- **Status:** **Steps 1 to 5 implemented** (§9.1 to §9.3: Instinct, the planned turn, energy in the hand; builds `2026-11-17fn`, `fq`, `fs`; §9.5: the deck, build `2026-11-17fv`; §9.6: the tactic cards and the packs, build `2026-11-17fw`), **the game's battles since build `2026-11-17fu`** (the owner, 2026-12-04: "Instinct in main no switch": the plain address over the web has them; `?instinct=off` is the card battles as they were, the way back; §9.4); step 6 designed, not built. Every rule in §2 is the owner's; the costs table (§2.7a) and the free cards are approved; what is still the agent's is marked so. §2 holds only what the owner approved (in the conversation of 2026-12-01 and 2026-12-04 and on the Notion page of 2 to 4 December, both recorded word for word in `DEALT-CARDS.md` §6). §3's requirements and §9's build plan are the agent's reading of §2. Every number not quoted from the owner is provisional.
- **Owner:** User (creative direction); agent (implementation support)
- **Last updated:** 2026-12-05 (step 5 as built, §9.6)
- **Branch/build context:** branch `claude/zen-cerf-3m8mq5`, build `2026-11-17fw` over main's `2026-11-17fv`
- **Related docs:** `DEALT-CARDS.md` §6 (the owner's words, every answer, the Notion page translated), `CARD-BATTLES.md` (the battles as built), `ENERGY-CARDS.md` (energy cards as built: equipped, evolving a follower, opening its attacks), `COMBAT.md` §7 (physical and special damage)

## 1. Intent
The owner, 2026-12-01: "convert the card battles into a rich, new, engaging system [...] a deck that the player builds over time, and the cards in the deck obviously are the cards that show up in the card battles [...] the main focus of the planning is this new dynamic called momentum [Instinct], and also the energy cards are no longer equipable. They are used in battles to power your attacks [...] it's a shared system, so it's basically for the player to command his army more effectively."

The feel wanted: you plan a turn and watch it play out; your army picks up speed as it presses forward; what you built into your deck is what you get to play; a follower's big attacks are rationed by the energy you choose to put on it.

## 2. Approved design
The owner's rules. Each cites where it was said (`DEALT-CARDS.md` §6.1 is the conversation, §6.2 the Notion page, §6.3 the owner's answers of 2026-12-04).

### 2.1 Decks
1. The player **builds decks over time** and **can have several** (§6, §6.1.2). The deck brought to a battle is where the hand is drawn from.
2. A deck holds **energy cards** and **tactic cards** (§6.2.1). *"Tactic card" means the deck's cards. The worn equip family of `DEALT-CARDS.md` §4.4 to §4.6 is **STYLE cards** (§6.4.13); the game still calls them tactic cards until a build renames them.*
3. Tactic cards are of kinds (§6): some for Brawlers, some for Mages, some for Technicians; enhanced basic attacks; attacks any Brawler can use, sharing an attack type. Each has an **element** and a **class or archetype** (examples on the page: Trickster, Stalwart Bulwark), an effect, and **an energy cost** (every tactic card has one: the owner, 2026-12-04, `DEALT-CARDS.md` §6.3.8; the page had called it optional) that can mix a required element with generic energy (CRUSHING TIDE, Water: 1 Water + 1 of any; crushing damage to every enemy, a chance of knockback) (§6.2.1, §6.2.4). *(The page's "a card with no cost still has its element" is moot if every card costs; kept in case a free card is ever made.)*
- *Drafts of decks (the agent's, not approved): the Circuit's robots' decks and the player's starter deck, `FACILITY-CIRCUIT.md` §2.9, §2.10.*
4. **Booster packs hold 8 cards: 4 energy cards and 4 others** (§6.4.12; 4 until step 5: 2 and 2), **at double the old price** (Pack 1 ◆100, Series 2 ◆150); **the 4 others mix tactic cards and the older equip cards** (STYLE, element, class, species, Player) by the pack's odds (§6.4.26). *Built in step 5 (build `2026-11-17fw`, §9.6); the equip cards cut (§2.8) still come until that cut is built.*

### 2.2 A follower's own attacks
5. Every follower always has its **Basic, Secondary and Ultimate** as its own cards; they are never in the deck (§6.1.11, §6.2.1). **Basic is free.** Secondary and Ultimate **cost energy**: a turn always has an attack. **BLOCK is not among a follower's own cards: it comes only from the deck** (a BLOCK card, or a guard tactic card such as PERFECT BLOCK, COUNTER, COVER; the owner, §6.4.54). **MOVE is always there** (§2.4).
6. **No charging** (§6.1.13, §6.3.1): "The idea of charging will just be based on if you have the energy and if you have to wait a turn to gather the energy." No attack waits a turn by itself.
7. **The Ultimate costs energy kept on the follower: 5 to 9 by its form** (§6.4.4; the first word was 7, §6); **the Secondary 1 to 3 by its form. Each form's two costs are drafted by the agent in a balance pass and reviewed by the owner before they go in** (§6.4.24). *Replaces the Ultimate meter of `CARD-BATTLES.md` §2.11 and the deal by its chance (`DEALT-CARDS.md` §4.1).*

### 2.3 Energy
8. **Energy cards are not equipped** (§6). They are drawn into the hand as cards and take a place in it until attached (§6.2.1).
9. **Energy is each follower's own** (§6.1.3, §6.2.2). The player **attaches an energy card to a follower of choice** during the fight; placing it costs no move (§6.1.5, proposed with the liked turn). **If none was attached that turn, the game attaches one to the highest-level creature** (§6.2.2).
10. **Only energy of the follower's own element is kept on it.** Energy of another element can pay for an attack **only in the turn it was given** and is then gone; matching energy stays and pays that follower's Secondary, Ultimate and tactic costs (§6.2.3, §6.3.5).
11. **A primary attack has no elemental damage unless the follower is a Mage, or a STYLE card or a tactic card gives it some** (§6.4.3; *changes* `COMBAT.md` §7, where every hit is part physical, part elemental). **Matching energy strengthens the Secondary and the Ultimate only: +10% for each matching energy on the follower** (§6.4.3, §6.4.23). **What gives a primary attack an element: an energy card with a rider, for a turn (§2.4a), and one worn STYLE card, ATTUNEMENT, for good: its wearer's primary carries the wearer's own element** (§6.4.25, §6.4.37).
12. **Evolving a follower costs an energy card**, given up for good (§6.1.1), **at level 8 or above; before that it has no element and no colour** (§6.4.6).

### 2.4 A turn
13. **Draw**, then **give every order**, then **the whole turn plays out on its own** in the order given, the camera on each creature as it acts (§6.1.5, §6.1.6, §6.1.7 with §6.1.9: "it will automatically play out the turn"). An attack given to a follower is **held** on it until the play-out.
13a. **The round starts with you, then you play it in any order** (the owner, 2026-12-04, after step 2's build, relayed from the Circuit session's conversation and recorded there first). First: "the way it should work is the player character should go first, and they draw cards, and they have the specific cards that they can play"; asked what it draws from: **"Your built deck"**. Then, more exactly: "it starts with you, and you get to look at your cards and choose which cards go on which creature, and but you can also go to your creatures and do them first and have them attack first. But you can also like equip a card or use a card on them, and then have them attack or move." So:
    - **Your round opens on you:** the player character **draws from the deck you build** (energy cards and tactic cards) into **your hand**, and the screen opens on your cards: your hand, and your character's own cards beside it.
    - **Then any order, mixed freely:** you choose which cards go on which creature; **or go to a creature first** and give it its order (attack, MOVE); **or put a card on a creature and then have it attack or move.** Placing cards from your hand is open for the whole round, before, between and after the creatures' orders; nothing forces your character's own card to be played first.
    - *Supersedes the first reading of the same day: "only then do the followers take their orders", a strict character-then-followers order.*
    - *As built (`2026-11-17fv`, §9.5):* the round opens on YOU, first in the band, with the hand in your column; a tactic card from there goes onto one of yours (the follower's chip or body), who plays it; any chip tapped goes to that one and YOU tapped comes back; the cube's own cards (SHOOT, SMASH, the serum) stay beside the hand, and with none it shows no HOLD. **Not yet:** the cube's four class options (§5d).
14. **One gesture per order** (§6.1.9, §6.1.10): the player always chooses **a card**, never an attack from a follower's list. An attack **picks its own target**; only when more than one is in reach does the player choose. A MOVE may take its second choice, the hex.
15. **Action points** (§6.4.2, §6.4.20): each follower has **one action point a turn**, spent on an attack, a MOVE, a BLOCK or a tactic card, in any order; the points are shown as a system of the game. **Placing energy costs none. A few cards, rare, cost no action point** (their energy cost is separate). **The three free of one: FORESIGHT, SCRY and SURGE** (§6.4.21); every other card spends one. **A second action point in a turn comes two ways** (§6.4.28): a rare tactic card gives one follower one this turn; **the top Instinct level, level 5, gives the squad one extra action point a turn for the rest of the battle** (§6.4.35). **The rare cards: ADRENALINE** (fire, VANGUARD, cost 3: 1 fire + 2 any) **and DOUBLE TIME** (electric, CHANNELER, cost 3: 1 electric + 2 any): one follower acts twice this turn (§6.4.36). ~~The cube acts once a turn too, first, its own cards free (SHOOT, SMASH, HEALING SERUM, the Conduit cards: §6.4.14).~~ **The cube plays one of its four class options a round, at any time in it, paid with its own three power levels** (the owner, 2026-12-04, `DEALT-CARDS.md` §6.4.65 to 69; §5d; *supersedes* the struck line). **A tactic card from the hand is free to place: it costs its energy, not the creature's action point, and takes effect at once; the hand is discarded when your round ends** (§6.4.69; *changes* "or a tactic card" above and makes the three free cards' rule every card's; SHUFFLE costs the cube's option for the round, §6.4.70). **An energy card left unplaced is attached by the game to the highest-level creature; rare cards can change the combo rules; SHOOT costs a power level only; the cube has no melee** (§6.4.70). **A held attack whose target is gone or out of reach when its turn comes goes to the nearest enemy in reach; none, it is lost and its energy refunded** (§6.4.5). *As built (step 5, `2026-11-17fw`, §9.6): a tactic card from the hand is free of the action point and takes effect at once; the hand is discarded at the round's end, an unplaced energy card attached first (rule 9); ADRENALINE and DOUBLE TIME give the second action point. **Not yet:** SHUFFLE as the cube's option (it is still a follower's action, the cube's options being unbuilt, §5d); Instinct level 5's extra action point for the squad.*
16. **The opening hand is 2 cards: one energy card and one tactic card**, at 0 Instinct (§6.2.9, §6.3.6).

### 2.5 Instinct
17. **Instinct is shared by the squad** and is "for the player to command his army more effectively" (§6). Its name is **Instinct** (§6.3.2).
18. **Ticks and levels:** qualifying events earn **ticks**, shown as progress at the top of the battle (1/3, 2/3); **3 ticks make 1 Instinct level**; ticks over carry on; two sets of three make two levels (§6.2.5 to §6.2.7).
19. **What earns a tick:**
    - **a follower moving closer to an enemy**: 1 tick, each follower on its own, as the move lands (§6.2.6);
    - **same-element combos**: the first two actions of one element in a turn (a follower's attack or a tactic card, from any followers) earn 1 tick; every further action of that element in the same turn earns 1 more; each element on its own; reset each turn; a card with no cost still counts for its element (§6.2.5);
    - **a harmful status put on an enemy**: **half a tick**, every harmful status (a knockback, a burn, a slow, a poison, a glitch, a stun, and every other); **a good status on your own side earns nothing**; **an attack that counts for a combo and inflicts a status earns both** (§6.3.4, §6.3.7).
    - One action never earns twice **for the same thing** (§6.2.7, narrowed by §6.3.7).
20. **A level-up is a permanent upgrade for the battle, claimed after the enemies' phase** (§6.2.8): for each level earned and not yet claimed, the player chooses an **Energy upgrade** (an energy card added for good to the squad's card pool for the battle) or a **Tactic upgrade** (a tactic card added the same way); the choice is free each time; never during the player's phase; every pending choice resolved before the next turn. **Each upgrade adds one card drawn a turn, of the kind chosen** (§6.4.7): two level-ups, a 4-card hand from then on. **Instinct never goes down** (§6.4.8).
21. **Between battles everything resets** (§6.4.9): Instinct 0, the hand 2, no energy on any follower.

### 2.7a The costs table (the agent's draft, 2026-12-04; **approved as drafted** by the owner, §6.4.39: "Looks good"; to revisit after a playtest)
Secondary 1 to 3 by how much it does (the measured trial of `balance.html` where it has one; a guard, a lure or a swap at 1); Ultimate 5 to 9 by how much of a fight it ends (9 the battle-enders, 5 a single pillar). A follower's Basic is free; the Ultimate is paid from energy kept on it (§2.7).

| Form | Element · class | Secondary | Cost | Ultimate | Cost |
|---|---|---|---|---|---|
| QUILLSTONE | fire Brawler | QUILL BURST | 2 | QUILLSTORM | 8 |
| EMBER HOOD | fire Mage | HEXFIRE | 1 | METEOR RAIN | 9 |
| THERMITE BURROWER | fire Technician | MAGMA VENT | 1 | FAULTLINE | 7 |
| ELECTRO SKINK | electric Brawler | ZIGZAG DASH | 2 | LIGHTNING CIRCUIT | 8 |
| STATIC ORB | electric Brawler | SONIC ROLL | 3 | OVERDRIVE | 7 |
| THUNDERHEAD | electric Mage | STATIC VORTEX | 2 | THUNDERSTORM | 8 |
| MANTA RAY | electric Technician | SHOCK ZAP | 1 | DRIFT SLASH | 6 |
| FROST MAW | ice Brawler | CHOMP | 2 | ABSOLUTE ZERO | 9 |
| RIMESTAR | ice Mage | ICICLE VOLLEY | 2 | WHITEOUT | 8 |
| IGLOO SKATER | ice Technician | SKATE CHARGE | 2 | ICE RINK | 7 |
| RIFT MIMIC | flux Brawler | GRAVITY SLAM | 3 | SHARD VORTEX | 8 |
| VOIDSTAR | flux Mage | MAELSTROM | 2 | EVENT HORIZON | 9 |
| GOO PROXY | flux Technician | PHASE SWAP | 1 | PROXY SWARM | 6 |
| JELLY RAM | core Brawler | WOBBLE SLAM | 2 | JELLY SHIELDS | 6 |
| HORNSHELL | core Mage | ECHO PULSE | 2 | WAVE MAKER | 7 |
| HAMMER SLUG | core Technician | SHELL GUARD | 1 | SHOCKWAVE SLAM | 7 |
| SEEPER | toxic Brawler | ERUPTION | 3 | TOXIC UNDERTOW | 8 |
| ROTSHARD | toxic Mage | ROTTEN DECOY | 1 | TOXIC PUDDLE | 7 |
| BLIGHT SPIDER | toxic Technician | VENOM BITE | 1 | CONTAMINATION NETWORK | 7 |
| SUNDEW | blossom Brawler | SWEET SCENT | 1 | CONSUME | 7 |
| THORNWHIP | blossom Mage | SEEDFALL | 2 | PINK THICKET | 6 |
| STONEPETAL | blossom Technician | STAKE RING | 2 | REEF PILLAR | 5 |
| HYDRA STONE | water Brawler | WHIRLPOOL | 2 | TIDAL WAVE | 9 |
| TIDESTRIDER | water Mage | BOLT BARRAGE | 2 | RAIN STORM | 7 |
| DIVEPOD | water Technician | PRESSURE JET | 2 | BUBBLE FLOOD | 7 |

- The reasoning: a 3 is a Secondary that measured near a full Brawler's band in the trial (STATIC ORB's rush, SEEPER's ERUPTION, RIFT MIMIC's slam); a 1 is a guard, a lure, a swap or a small bite. A 9 Ultimate takes enemies out of the fight or hits them all hard (ABSOLUTE ZERO, EVENT HORIZON, METEOR RAIN, TIDAL WAVE); an 8 is a big field or burst; a 7 a field or a blow of a turn's worth; a 6 a shield, copies or a slash; REEF PILLAR's one pillar 5.
- Forms with two Secondaries (SEEPER's TOXIC STOMP, the ELECTRO SKINK's second) take the same cost for each.
- Not yet costed: the unevolved followers (no Secondary or Ultimate), the lab clone, the enemies.

### 2.3a Archetypes (the owner, 2026-12-04, `DEALT-CARDS.md` §6.4.15, §6.4.18)
24. **Every tactic card has an archetype, and an archetype is an element** (§6.4.15, §6.4.27): **FIRE = VANGUARD** (aggression, pressing forward), **CORE = BULWARK** (defence, holding the line), **FLUX = TRICKSTER** (position, disruption: the REPOSITION cards), **ELECTRIC = CHANNELER** (energy, surges, searching: the SURGE and SEARCH cards), **ICE = HUNTER** (control, the weak point: slows, marks, finishes), **TOXIC = BLIGHT** (statuses, wearing down), **WATER = TIDE** (pushes, washing off, the flow of the fight), **BLOSSOM = WARDEN** (healing; set aside with the heal cards). **Four more elements to come, each with an archetype** (§6.4.29): **ROCK, METAL, MAGNETIC** (electric's conversion, `CONVERSION.md` §13) and, after them, **LIGHT**. **Their archetypes (approved, §6.4.31):** **ROCK = BREAKER** (weight and breaking: crushing blows, blocks and armour broken, rubble and walls), **METAL = FORGE** (armour and edges: lasting buffs, armour plates, sharpened hits), **MAGNETIC = LODESTONE** (pull and repel: enemies drawn together, held in place, pushed apart, a thrown weapon returned), **LIGHT = BEACON** (revealing and blinding: enemies blinded, hidden things shown, hits that cannot miss, shields of light). **Each is a conversion of an element the game has** (the owner, 2026-12-04, §6.4.30): **ELECTRIC → MAGNETIC, CORE → METAL, FIRE → ROCK, FLUX → LIGHT** (as TOXIC → BLOSSOM is today, `CONVERSION.md`). So a line reads force then control (CHANNELER to LODESTONE), defence then armour (BULWARK to FORGE), aggression then weight (VANGUARD to BREAKER), position then revelation (TRICKSTER to BEACON). *None of the four exists in the game yet; their cards wait for the elements.* A card's element and archetype are one thing, so **one combo count covers both**: two cards of one element in a turn earn 1 tick, every further one 1 more (§6.4.19). *So the built twelve, class cards with no element, need an element each (or stay element-less and combo with nothing): open, §11. A follower's own attacks count for its element's combo as before (§2.19).*

### 2.4a Energy cards with a rider (the owner, 2026-12-04, `DEALT-CARDS.md` §6.4.17)
23. **Some energy cards carry a rider:** a real energy card of its element (counted as energy in a pack and a deck, placed for free, kept or lapsing by element as any energy), whose placing **sets off a small effect on the follower it lands on** (a burn on its next hit, a glitch on a neighbour, a free hex, a status washed off). *The seven drafted are in `design/battle/cards-brainstorm-2.png`; which exist, their riders and names: open.*

### 2.5a The SHUFFLE card (the owner, 2026-12-04, `DEALT-CARDS.md` §6.3.9)
22. **A SHUFFLE card** comes once all the tactic cards have been used, **or once the energy cards have run out** (the owner, 2026-12-04: "If you run out of energy cards too, you can play the shuffle as well"); **it costs 0 energy.** Played, **the used cards of both kinds come back and are dealt from next turn** ("your cards will be replaced next turn"); nothing comes to the hand in the turn it is played. **Playing it costs a follower's action, and it is the only way the used cards come back** (§6.4.10): an empty deck stays empty until it is played.

### 2.6 Tactic card costs (the owner: they cost energy, "give them arbitrary energy costs"; the numbers the agent's, provisional)
Paid by the follower the card is played on, from the energy on it (§2.9, §2.10). The first tactic cards are the twelve chance cards as built (`DEALT-CARDS.md` §4.2, §4.3, §4.6), folded into the deck at step 4 of §9, and the page's CRUSHING TIDE. The cost follows the card's weight: 1 for a small turn of play, 2 for a stronger blow or a guard with a twist, 3 for the biggest. The chance cards are class cards with no element yet (the page gives every tactic card an element: open, §11).

| Card | Class | Cost | Why that cost |
|---|---|---|---|
| GUARD BREAK | Brawlers | 1 | a basic hit with one twist |
| QUICK STEP | Brawlers | 1 | a basic hit after a walk |
| HEAVY BLOW | Brawlers | 2 | ×1.5 and a push |
| TAG TEAM | Brawlers | 2 | its hit and an ally's made stronger |
| FOCUS | Mages | 0 | no hit this turn (free of energy: the owner, §6.4.22) |
| REDRAW | Mages | 0 | a new hand (free of energy: the owner, §6.4.22) |
| ELEMENTAL SURGE | Mages | 2 | ×1.5, all elemental, at once |
| OVERCHARGE | Mages | 3 | ×2 |
| COVER | Technicians | 1 | a guard for an ally |
| PERFECT BLOCK | Technicians | 2 | a block whose first blow does nothing |
| COUNTER | Technicians | 2 | a block that hits back |
| RALLY | Technicians | 2 | two allies healed |
| CRUSHING TIDE | (Water) | 1 Water + 1 any | the page's own (§2.3) |

- **Only a really powerful card asks for its own element, and then only 1** (the owner, §6.4.32, §6.4.34). The rest of any cost is any energy. The agent's reading of "really powerful": **cost 3 and up: 1 of its element + the rest of any; cost 1 and 2: any energy.** On the table above only OVERCHARGE (3) asks 1 electric + 2 of any; every other built card takes any energy. A card's element is its archetype's. **A class card carries its archetype's element** (§6.4.33): a card for "any Brawler" is still a fire card, and a follower of another element plays it by being given fire energy from the hand that turn ("the idea is to have the energy cards played from your hand"); that energy lapses at the turn's end as any off-element energy does. **FOCUS and REDRAW cost no energy** (§6.4.22); they still spend an action point. No other card is free of energy yet.

### 2.6b The BLIGHT and TIDE cards (approved 2026-12-04; the owner, of the agent's sheet `design/battle/cards-brainstorm-3.png`: "Perfect!")
Asked for: "You think you can design some toxic and water cards?" The two archetypes had the fewest cards, and toxic had no element card. ~~Every card spends an action point~~ (no card does since §6.4.69: free to place) and is paid by the ladder above (cost 3: 1 of its element and the rest any). POISONED, SOAKED and SHREDDED are the game's own statuses (`js/combat.js`). **The numbers (costs, turns, percentages) are provisional, as the costs table's are, until a playtest.** **Built in step 5** (build `2026-11-17fw`, §9.6: every card of the table, with CRUSHING TIDE, ADRENALINE and DOUBLE TIME; SHREDDED as the game's +25%, `defenseShredded`).

| Card | Archetype | Class | Cost | Effect |
|---|---|---|---|---|
| SEEP | BLIGHT (toxic) | any | 1 | Its basic hit; the enemy is POISONED for 2 turns. |
| FESTER | BLIGHT | any | 1 | Its basic hit, +50% on an enemy with any harmful status. |
| LINGER | BLIGHT | any | 1 | Every harmful status on one enemy lasts a turn longer. |
| CONTAGION | BLIGHT | any | 2 | Every enemy beside a poisoned enemy is POISONED too. |
| CORRODE | BLIGHT | any | 2 | Its basic hit; the enemy is SHREDDED for 2 turns: every hit on it does +25%. |
| VIRULENCE | BLIGHT | any | 1 Toxic + 2 | For 3 turns, every hit of the follower POISONS. |
| **NOXIOUS CLOUD** | toxic's element card | Toxic | 1 Toxic + 1 | Every enemy within 2 hexes of the follower is POISONED for 2 turns. |
| SPLASH | TIDE (water) | any | 1 | Its basic hit; every enemy beside the target is SOAKED. |
| DRENCH | TIDE | any | 1 | One enemy in reach is SOAKED for 3 turns. |
| UNDERTOW | TIDE | any | 1 | One enemy within 3 hexes is pulled 2 hexes toward the follower. |
| WASH AWAY | TIDE | any | 1 | Every harmful status is washed off the follower and the allies beside it. |
| RIPTIDE | TIDE | Brawlers | 2 | Its basic hit; the enemy is pushed 2 hexes and SOAKED. |
| BACKWASH | TIDE | any | 2 | Until its next turn, an enemy that hits it is pushed 2 hexes back. |
| TIDAL SURGE | TIDE | any | 1 Water + 2 | A line of 4 hexes: every enemy in it is pushed 2 hexes and SOAKED. |

- **Answered 2026-12-04:** ~~whether SOAKED, a slow, costs one of yours its next turn as a slow does~~. The owner redefined SOAKED: "Soaked is really just makes it to where you take extra damage from electric and poison and ice", "and a chance to lose an action point" (asked: 25%, "Each turn while soaked"). So it is no longer a slow; a soaked unit loses a turn only by the 25% roll in each of its turns (build `2026-11-17fr`, `COMBAT.md` §6), and SPLASH no longer takes two turns for 1 energy for certain. It also makes TIDE and the electric, toxic and ice cards work together (soak first, then hit). **Still open:** CRUSHING TIDE stays water's element card. WASH AWAY is close to WARDEN's CLEANSE (set aside with the heal cards); washing off is TIDE's own (§2.3a).

## 3. Must-have requirements (the agent's reading of §2; observable)
- [ ] A battle starts with a hand of exactly 2 cards: 1 energy, 1 tactic; the Instinct display reads 0 ticks, level 0.
- [ ] Dropping an energy card on a follower attaches it at once and spends no move; the card leaves the hand.
- [ ] Energy of the follower's element stays on it across turns; energy of another element is gone at the turn's end whether or not it was spent.
- [ ] A follower's Secondary is playable only when its energy covers the cost; its Ultimate only at its form's cost (5 to 9); its Basic always.
- [ ] Each follower, and the cube, has one action point a turn, shown on the screen; an order spends it and a second is refused; a card marked free of an action point spends none; placing energy spends none.
- [ ] A follower can BLOCK only with a BLOCK card or a guard tactic card from the hand; with none in the hand it cannot block.
- [ ] A Brawler's or Technician's primary does only physical damage; a Mage's keeps its element; a STYLE or tactic card can give a primary elemental damage.
- [ ] Matching energy on a follower raises its Secondary's and Ultimate's damage and nothing else.
- [ ] In the play-out, an attack whose target is gone takes the nearest enemy in reach; with none, it is lost and its energy comes back.
- [ ] An energy card with a rider counts as energy everywhere an energy card does, and its rider goes off once, on the follower it is placed on, as it is placed.
- [ ] Once every tactic card has been used, or every energy card, a SHUFFLE card is in the hand; it costs no energy but one follower's action; played, the used cards of both kinds are back in the deck and the next turn's hand is dealt from them; not played, the deck stays empty.
- [ ] Every tactic card has a cost (§2.6); it is playable only on a follower whose energy covers it, element included.
- [ ] No attack ever waits a turn after being given (no charge).
- [ ] Giving an order never takes more than: one drag (a card onto a follower or a hex) plus, when several enemies are in reach, one tap.
- [ ] Orders are held; END TURN plays them out in the order given, the camera on each actor; then the enemies act.
- [ ] A follower that moved closer to an enemy earns 1 tick as the move lands; the display shows it.
- [ ] Two actions of one element in a turn earn 1 tick; a third earns 1 more; a different element counts on its own.
- [ ] A tactic card counts for its element's combo (its archetype is its element): two cards or attacks of one element in a turn earn 1 tick, a third 1 more.
- [ ] At the top Instinct level the squad has one extra action point a turn; a rare tactic card can give a follower one for a turn.
- [ ] A pack costs double and deals 8: 4 energy, 4 others mixing tactic and older equip cards.
- [ ] The 29 cut cards (§2.8) are in no pack, no collection and no slot; a save that held one is refunded ◆1,000 per card on its next run.
- [ ] A harmful status on an enemy earns half a tick; a heal or shield on your own earns none; an attack that both counts for a combo and inflicts a status earns both.
- [ ] 3 ticks become 1 level; 6 become 2; a seventh is 1/3 toward the next.
- [ ] After the enemies' phase, one Energy-or-Tactic choice is shown per unclaimed level, never earlier, all resolved before the next turn; from then on one more card of that kind is drawn each turn.
- [ ] A new battle starts at Instinct 0 with a 2-card hand and no energy on any follower.
- [ ] A pack deals 8 cards: 4 energy and 4 tactic.
- [ ] Evolving a follower (level 8 or above) consumes one energy card of the chosen element from the player's stock; before that it shows no element.
- [ ] The 2D game and its tests keep working; a battle with the system off plays as today (a switch, as every step of the card battles has had).

### 2.7b Subclass traits (approved 2026-12-04, §6.4.44)
27. **Each subclass has a trait in the card battle** (a passive, an Instinct hook and an energy hook), as §5b's table has them: SPINE-LEGGED (the carapace: a stronger block, half a tick per blocked hit, off-element energy kept while blocking), MOLLUSK (anchored at 2 energy, pushes and pulls toward an enemy count as moving closer, 1 off-element energy kept), ELEMENTAL (its primary carries its element and counts for the combo; matching energy +15%), DRONE (1 energy at the start; a CHANNELER card earns a tick alone; one off-element energy converted a turn), JELLY (statuses a turn shorter; a push or pull earns half a tick; energy passed to a neighbour free). The numbers are provisional.

### 2.8 The equip cards cut (the owner, 2026-12-04, `DEALT-CARDS.md` §6.4.41; decided, not built)
25. **The attack-speed cards, the cooldown cards, the Mage auras are cut** (the 21 Player cards were to be phased out, §6.4.46, then **kept for now with new artwork**, §6.4.50: to be tied into the new system later) **and the Crystalline four** (IMPACT TEST, STRESS TESTED, POWER SURGE, CORE REINFORCEMENT: "Phase them out too", §6.4.47; the Crystalline tier empty until something new is made for it): **33 cards. 88 stay** (Pack 1's 19, the species 17, the opportunity 3, the card attacks 4, the STYLE 21, the Player 21; HUNTER OPTICS among the species). The 29 of the first three: (CHARGED WIRING, ARC CAPACITOR, SPEED TRIAL, PROTOTYPE X, SERVO OIL, GYRO STABILIZER, OVERCLOCK CHIP; SPARE PARTS KIT, CAPACITOR BANK, FIELD MULTITOOL, DOUBLE CELL; the 18 BANDs, SIGILs and CROWNs), **HUNTER OPTICS stays** for the drones, its attack-speed half dropped (+10% damage only), §6.4.43. They meant nothing in a turn-based battle. When built: off every collection and slot, ◆1,000 back for each owned (the game's existing `EQUIP_CUT`); the packs' and the CARDS screen's tallies, `bible.html`, the tests' counts, and `SERIES-2.md` and `UNIVERSAL-AND-PLAYER-CARDS.md` to follow.

26. **Every equip card is to get new artwork** (§6.4.43: "I want to update all the artwork"). *Direction not given. The agent's suggestion, for the owner: the symbol style already approved for the chance, STYLE and everyday cards (`DEALT-CARDS.md` §4.8: a flat symbol on a six-sided plate, coloured by kind), applied to every equip card, so the whole collection reads as one set; the few baked item pictures (`cardart.js` CARD_ITEMS) kept or replaced as the owner says.* **The owner, 2026-12-04: "Yes, make the sheet with the symbol style."** The draft: `design/battle/equip-symbols-draft1.png`, every kept equip card (68: the Crystalline four, Pack 1's nineteen, the species seventeen, the three opportunity cards, the four card attacks, the twenty-one Player cards) with a proposed symbol; the Player cards take their class's symbol in the role's element colour. For review.

## 4. Non-goals
- Deck-building between battles across runs (meta-progression): not established (§2.21).
- New art for tactic cards beyond the symbols already in the game (`DEALT-CARDS.md` §4.8).
- The real-time fights (`?engine=2d`, CARD BATTLES · OFF): unchanged.
- The cube's cards are not reworked: they stay free and the cube acts first (§2.15); only the one-action rule applies to it. *(Its own cards stay as they are; since 2026-12-04 your round opens on you, with the draw from your deck into your hand, then anything in any order: §2.4 rule 13a.)*

## 5. Optional / future ideas (not approved)
- **A brainstorm sheet, 2026-12-04** (`design/battle/cards-brainstorm-1.png`; the owner: "take a look at all of the cards right now and help suggest more and brainstorm more"): the twelve built tactic cards sorted into three archetypes (VANGUARD, CHANNELER, BULWARK), and the agent's proposals: three more archetypes (TRICKSTER, HUNTER, WARDEN), four cards for each of the six (CHARGE, BREAKTHROUGH, WAR CRY, PILE ON; BAIT, SMOKE STEP, SWAP, DECOY; SHIELD WALL, HOLD THE LINE, INTERCEPT; CONDUIT, KINDLE, OVERFLOW, ATTUNE; MARK, FINISH, PIERCE, STALK; MEND, CLEANSE, RESTORE, STAND FIRM), and one element card per element beside CRUSHING TIDE (INFERNO LASH, STATIC FIELD, FROST LOCK, VOID PULL, QUAKE, BLOOM BURST), each with a provisional cost. **Archetype combos** (`DEALT-CARDS.md` §6.4.15): proposed that every combo earns an Instinct tick as same-element combos do, and each archetype's combo adds its own flavour (VANGUARD pushes a hex farther, TRICKSTER's next enemy loses its block, BULWARK's blocks become perfect, CHANNELER refunds 1 energy, HUNTER's hits +25%, WARDEN's heals reach everyone). **Liked by the owner, 2026-12-04** (`DEALT-CARDS.md` §6.4.59: "All those were good"): kept to design from; no card, name or number is a rule until it is built and approved. *Heal cards are back and WARDEN with them (§6.4.61).*
- **Worn STYLE cards for the new system** (the owner, 2026-12-04, §6.4.40: "generate 1 energy per turn [...] move 1 extra space [...] Using a block card does damage to the enemy"); the agent's drafts, **liked by the owner** (§6.4.42: "Your suggestions are good"; names and numbers still provisional): **DYNAMO** (at the start of each of your turns its wearer gains 1 energy of its own element), **LONG STRIDE** (its MOVE goes 1 hex farther), **THORNS** (built: a hit it blocks hurts the attacker, 50% of its attack); and in the same spirit: **BATTERY** (it starts every battle holding 2 energy of its element), **SCAVENGER** (an enemy it defeats gives it 1 energy), **RESONANCE** (matching energy on it adds 15%, not 10%), **REACH** (its primary attack reaches 1 hex farther), **SURE FOOTING** (it cannot be pushed), **RIPOSTE** (a hit it blocks lets it strike back with its primary, once a turn: THORNS's bigger brother, Prototype), **EARLY BIRD** (it acts before the cube: its orders play out first).
- **A second sheet, 2026-12-04** (`design/battle/cards-brainstorm-2.png`), drafting the four kinds the owner asked for (`DEALT-CARDS.md` §6.4.16): **SURGE** cards (SURGE, CASCADE, CAPACITOR, STORED CHARGE, SIPHON, FULL CHARGE: more energy now or next turn); **REPOSITION** cards as Flux's element cards (REPOSITION, PHASE SWAP, RIFT STEP, WARP, REGROUP, SCATTER); **energy-and-tactic cards** (EMBER, LIVE WIRE, HAILSTONE, LODESTONE, RIFT SHARD, DEWDROP, SPORE: each a true energy card of its element whose placing sets off a rider); **SEARCH** cards for Mages (SEEK, DRAW POWER, FORESIGHT, SCRY). No heal cards (the owner: "No heal cards right now"): WARDEN was set aside. **The SURGE and REPOSITION cards liked by the owner, 2026-12-04** (§6.4.59: "surge and reposition, brainstorm, those were good"); the energy-and-tactic and SEARCH cards were not named: still drafts.
- **A third sheet, 2026-12-04** (`design/battle/cards-brainstorm-3.png`; the owner: "You think you can design some toxic and water cards?"), for the two archetypes with the fewest cards (`FACILITY-CIRCUIT.md` §2.9). **BLIGHT (toxic):** SEEP (1: its basic hit, the enemy POISONED 2 turns), FESTER (1: its basic hit, +50% on an enemy with any harmful status), LINGER (1: every harmful status on one enemy lasts a turn longer), CONTAGION (2: every enemy beside a poisoned enemy is POISONED too), CORRODE (2: its basic hit, the enemy SHREDDED 2 turns, +25% from every hit), VIRULENCE (1 Toxic + 2: for 3 turns every hit of the follower poisons), and toxic's element card, which the first sheet lacked, **NOXIOUS CLOUD** (1 Toxic + 1: every enemy within 2 hexes POISONED 2 turns). **TIDE (water):** SPLASH (1: its basic hit, every enemy beside the target SOAKED), DRENCH (1: one enemy SOAKED 3 turns), UNDERTOW (1: one enemy within 3 hexes pulled 2 hexes toward the follower), WASH AWAY (1: every harmful status washed off the follower and the allies beside it), RIPTIDE (2, Brawlers: its basic hit, the enemy pushed 2 hexes and SOAKED), BACKWASH (2: until its next turn an enemy that hits it is pushed 2 hexes back), TIDAL SURGE (1 Water + 2: a line of 4 hexes, every enemy pushed 2 hexes and SOAKED); CRUSHING TIDE stays water's element card. Every one spends an action point; no heal cards. POISONED and SOAKED are the game's statuses (`js/combat.js`). *To decide:* a slow costs one of yours its next turn (build `2026-11-17fp`) and SOAKED is a slow, so the soaking cards take turns away cheaply against you (SPLASH could cost two followers their turns for 1 energy); either that stands, or SOAKED stops counting as a slow for the lost turn. *(Answered 2026-12-04: SOAKED no longer slows, §2.6b.)* WASH AWAY is close to WARDEN's CLEANSE (set aside with the heal cards); washing off is TIDE's own (§2.3a). **Approved as drafted** (the owner: "Perfect!"): §2.6b.
- **The hand as giant cards, three drafts, 2026-12-05** (the owner: "We need to draft some new screens for the players' rounds of picks. Right now the cards are little little small rectangles when they should be giant cards in the bottom of the screen"). Drawn in the real battle at build `2026-11-17fw` (the test chamber, 1024 × 768 at 2×), every card the game's own face (`js/cardsui.js` `_cdSlab`, the CARDS screen's card) made big, the pop-up hidden; a hand of FIRE and ICE ENERGY, HEAVY BLOW, FOCUS, SEEP and BLOCK. As built today: `design/battle/hand-now.png` (the pop-up's small rectangles). **A, THE FAN** (`hand-draft-a-fan.png`): one hand fanned along the bottom, the card picked up rising straight and full size with its words, the squad's chips stacked at the left to drop on. **B, THE ROW** (`hand-draft-b-row.png`): every card upright in one row across the bottom, ENERGY and TACTICS each with what the deck holds, the squad's chips in a row over them. **C, THE TABLE** (`hand-draft-c-table.png`): the hand in a row at the bottom and over it a slot for each of yours (YOU and each follower, its health and energy), a card dropped in a slot going on that one (FOCUS shown in the Core Mage's). The layouts, sizes and words are the agent's; none chosen; nothing built. Not drawn yet: a follower's own cards (Basic, Secondary, Ultimate, MOVE) in the same size, and the cube's own options (§5d, not built).
- A ghost preview of a queued MOVE, and reach shown from the ghost, so a later attack can be judged (the agent's, with the play-out turn).
- A skip for the play-out's camera beats.
- Decks saved and named on the CARDS screen; a "bring this deck" choice before a run.

## 5a. The systems a card can touch (a survey, 2026-12-04; the owner: "search through all relevant systems in which to interact with in the cards")
Every lever the new battle has, as the rules of §2 leave it. A card, a STYLE card or a subclass trait can pull any of these; the list is what there is to design with.
1. **Action points:** one per follower and the cube a turn; spent by an attack, a MOVE, a BLOCK, a tactic card; free: placing energy, FORESIGHT, SCRY, SURGE; gained: ADRENALINE, DOUBLE TIME, Instinct level 5. Levers: cost one, cost none, give one, take one away (an enemy's).
2. **Energy:** drawn as cards; placed on a follower (free); kept only when it matches; off-element energy lapses at the turn's end; spent on the Secondary, the Ultimate, tactic costs; +10% to those per matching energy; made by SURGE, CASCADE, DYNAMO, SCAVENGER; moved by CONDUIT, SIPHON; a rider when placed; the fallback attach to the highest-level creature. Levers: make, move, keep what would lapse, convert an element, spend all, steal, refund.
3. **The hand and the deck:** 2 cards to start; one more drawn a turn per Instinct level; extra draws (CAPACITOR, STORED CHARGE); SEARCH; discards; SHUFFLE when either kind runs out (an action; next turn); several decks; OVERCHARGE's short hand. Levers: draw, search, keep a card, discard, peek, reorder, draw of one kind.
4. **Instinct:** ticks from a follower moving closer (1), same-element actions (2 make 1, each more 1), a harmful status on an enemy (half); 3 ticks a level; a level: one more card a turn, chosen energy or tactic; level 5: an action point a turn; never drops; reset each battle. Levers: earn a tick, earn half, double a source, a level's reward changed.
5. **Attacks:** the primary free and physical (a Mage's elemental; ATTUNEMENT or a rider gives one); the Secondary and the Ultimate by their costs, no charge; held, played out in order, the camera on each; a lost target retargets or is lost with a refund. Levers: reach, a second target, +% damage, a type changed, physical to elemental, an attack that goes first or last.
6. **Hexes and movement:** MOVE up to 2 (LONG STRIDE +1); pushes and pulls (a hex, two); swaps; the squad's places; reach measured in hexes; moving closer is an Instinct source. Levers: move farther, move free, push, pull, swap, hold in place, a hex that does something.
7. **Blocking:** BLOCK (half), PERFECT BLOCK (the first blow nothing), COUNTER (hits back), a block broken (GUARD BREAK, SAPPER), THORNS and RIPOSTE, BULWARK (allies beside), SHIELD BASH, enemies that block. Levers: a better cut, a block that does something, a block that costs no action, an enemy's block broken.
8. **Statuses:** burn, poison, glitch, slow, stun, siphon, knockback, soak, blind; a status on an enemy is half a tick; CLEANSE and DEWDROP take them off; SHATTER punishes the slowed. Levers: inflict, lengthen, spread to a neighbour, remove, turn a status into something.
9. **Damage types and subclasses:** slashing, piercing, projectile, crushing, earthquake, elemental; each subclass weak to two and resisting two (`COMBAT.md` §7); physical and special halves. Levers: ignore a resistance, add a weakness, a hit that counts as another type.
10. **The cube and its cards:** acts first, one action, free cards (SHOOT, SMASH, HEALING SERUM, LINK, TRANSFER, GROUND). Levers: a card that works through the squad; a follower that acts before the cube (EARLY BIRD).
11. **The enemies:** their turn after the play-out; they block; their wind-ups; their statuses; their pushes. Levers: a card that reads their next move, forces a target, skips one's turn.
12. **The fields the Ultimates leave** (`CARD-BATTLES.md` §2.64): shields, walls, storms on the battle's clock. Levers: a card that extends, moves or ends a field.
13. **Health:** damage, the Ultimate's refund, LAST STAND's threshold, a follower down (energy lost). Heal cards set aside (§6.4.16). Levers, later: heal, shield, revive.
15. **Chance** (§5c): the rolls of statuses, procs, GAMBLER, the enemies' block; LUCK as a stat cards raise or bend.
14. **Outside the battle:** evolution by an energy card at level 8; decks built on the CARDS screen; packs of 8 (4 energy); STYLE cards worn in two slots; the collection. Levers: a card that is also a STYLE card, a deck that rewards a squad of one element.

## 5c. Luck (the owner's direction, 2026-12-04, `DEALT-CARDS.md` §6.4.51; the agent's drafts, none approved)
**The ask:** a primary attack's status is a one-in-four chance (as built: 25% a hit, each hit its own roll), and **cards that influence chance**: a luck system.
**The rolls there are to bend** (the game's, today): a primary's status (25%; SUNDEW 100%, FROST MAW 50%); an equip card's "15% per hit to burn" and its kin (Pack 1's Precision cards, the species' Precision cards); GAMBLER's 60% or 160%; the enemies' block (a tank 35%, a striker 15%); BLIND's miss; a crit, if one is ever made. In the new battle also: the Ultimate's old draw by its meter is gone, so luck does not touch the deal unless a card says so.
**The system (the owner, 2026-12-04, §6.4.52, §6.4.53):** **one LUCK for the squad**, like Instinct, 0 by default: percentage points added to every chance roll a follower makes (+10 LUCK: a primary's status 35%, CINDERBRAND 25%, GAMBLER's high roll 60%). **A status that only luck carried over earns no Instinct tick**: the roll is read against the base chance first. **The enemies have no luck of their own** (§6.4.55): they roll their plain odds. **The squad's LUCK never lowers them; a card may, as its own effect** (§6.4.56). **LUCK resets each battle** (the owner, §6.4.63).
**Misfortune: the cards that lower an enemy's rolls** (the owner: "if you want to tie it into the dynamic, that's fine. That's cool. Let's draft it"; then "you can't stack these cards, so redesign them with that in mind"; the agent's drafts; **liked by the owner, 2026-12-04**, §6.4.59: "save the idea for the misfortune cards [...] All those were good"; names and numbers provisional, none built). An enemy's rolls are its block (a tank 35%, a striker 15%) and the statuses its own attacks carry; a roll lowered to 0 or under fails. **One misfortune at a time:** an enemy carries one mark, MISFORTUNE, with a strength and a length; a new one **replaces** the old (the stronger stays if both are the same length: the agent's reading). Nothing adds to it, and LUCK never touches it.
- Tactic: **SNAKE EYES** (cost 1, toxic BLIGHT: one enemy's next roll fails: a mark of −100 for one roll), **HEX** (cost 2, toxic BLIGHT: one enemy is marked −25 for 2 turns), **MISFORTUNE** (cost 2, flux TRICKSTER: every enemy is marked −10 for this enemy phase; an enemy with a stronger mark keeps it), **CALLED SHOT** (cost 1, ice HUNTER: the enemy it hits is marked "no block" for its next turn).
- STYLE: **JINX** (its wearer's hit marks that enemy −15 until the enemy's next turn ends; a hit renews it, never adds), **CHARMED** (an enemy's rolls against its wearer are at −15: the wearer's own property, not a mark on the enemy, so it is not replaced), **EVIL EYE** (the enemy its wearer last hit is marked −20 until the wearer hits another).
- An energy card with a rider: **BAD OMEN** (= 1 Toxic; placed: the nearest enemy is marked "no block" for its next turn).
- On the screen: the mark is one word over the enemy, MISFORTUNE, with its number; the enemies' list shows it beside the name.
- Instinct: a status that lands because an enemy's roll was lowered earns its half tick as any does (the roll was the enemy's, not luck's; the agent's reading).
**Luck's cards do not stack either** (the owner, §6.4.58): the squad's LUCK is **the strongest single source**, not a sum: FOUR-LEAF (+10) and RABBIT'S FOOT (+20) worn together give +20; FORTUNE'S FAVOUR (+20 this turn) over a worn +10 gives +20, not +30; LUCKY PENNY's +5 counts only when nothing stronger is on.

## 5d. The cube's class options (the agent's drafts, 2026-12-04, at the owner's ask: "draft the ideas for the player classes cards, and we'll go through them"; none approved)
**The frame is the owner's** (`DEALT-CARDS.md` §6.4.65, §6.4.66): a tap on the cube's head opens its four cards; playing one is the cube's action for the turn; each is usable from its Instinct level and paid with the cube's own energy, its three power levels; the four are chosen on the class screen.
**The drafts are the agent's:** six per class to choose four from, each with an Instinct level (0 = from the start) and a cost in the cube's energy (1 to 3). Every name, level, cost and number is provisional. The built cube cards (SHOOT, SMASH, HEALING SERUM; LINK, TRANSFER, GROUND) are drafted in as options.

| Class | Option | Instinct | Cost | What it does |
|---|---|---|---|---|
| **Gunslinger** (it makes hits) | SHOOT | 0 | 1 | A burst of 4 or 5 rounds at one enemy (as built). |
| | SMASH | 0 | 1 | A close blow with the gun on an enemy beside the cube (as built). |
| | LINK | 1 | 1 | Every enemy on the hexes between two followers takes a hit from each, in its element (as built). |
| | PIN DOWN | 2 | 1 | One enemy cannot block or move on its next turn. |
| | OVERLOAD | 3 | 2 | The chosen follower's next attack does double. |
| | SUPPRESSING FIRE | 4 | 3 | Every enemy takes a small hit and is slowed (one action less next turn). |
| **Technomancer** (it routes power) | TRANSFER | 0 | 1 | Move the energy on one follower to another. |
| | REROUTE | 1 | 1 | Move a block, a shield or a helpful effect from one follower to another. |
| | CIRCUIT | 1 | 1 | Followers standing in an unbroken chain each get a small shield, more the longer the chain. |
| | POWER CELL | 2 | 2 | The chosen follower gains 2 energy of its own element. |
| | LAMP FLARE | 3 | 2 | The cube's lamp blinds every enemy for their next turn. |
| | OVERCLOCK | 4 | 3 | The chosen follower has one more action point this turn. |
| **Mutator** (it works on bodies) | HEALING SERUM | 0 | 1 | Heals the whole squad over three turns (as built). |
| | GROUND | 1 | 1 | Every harmful status on a follower is gone (as built). |
| | RECALL | 1 | 1 | Pull a follower to a free hex beside the cube. |
| | MUTAGEN | 2 | 2 | The chosen follower's attacks do 25% more for the rest of the battle (once per follower). |
| | SPLICE | 3 | 2 | The chosen follower's primary attack carries another follower's element for 2 turns. |
| | OUTBREAK | 4 | 3 | A harmful status on one enemy spreads to every enemy on the hexes beside it. |

**The owner's answers, 2026-12-04 (asked one by one):**
- **Six to a class, four chosen** ("Six, pick four").
- **Three power levels for the whole battle** ("Three for the battle"): they do not refill in a fight. So the four options share three points a battle; a cost of 3 is the whole battle's.
- **SHOOT, SMASH and HEALING SERUM are among the four** ("Among the four"): options like any other, not kept beside them. *Supersedes* `DEALT-CARDS.md` §2.16 for the new system.
- **Kept of round 1:** Gunslinger **SHOOT**, **PIN DOWN**; Technomancer **TRANSFER**; Mutator **GROUND**. **Passed over:** SMASH, LINK, OVERLOAD, SUPPRESSING FIRE; REROUTE, CIRCUIT, POWER CELL, LAMP FLARE, OVERCLOCK; HEALING SERUM, RECALL, MUTAGEN, SPLICE, OUTBREAK.
- **What was missing:** "Interpret more dynamics within the card battles card draw.. instinct": the options should play with the battle's own systems (the draw, the hand, the deck, energy, Instinct, luck, statuses).
- *Not answered (skipped):* "or Malay" (§6.4.66).

**Round 2 (the agent's drafts on that direction; none approved).** Each plays with one of the battle's systems. Levels and costs provisional.

| Class | Option | Instinct | Cost | System | What it does |
|---|---|---|---|---|---|
| **Gunslinger** | RELOAD | 0 | 1 | the draw | Draw 2 cards now. |
| | QUICK DRAW | 1 | 1 | energy | The next tactic card you play this turn costs no energy. |
| | CALL THE SHOT | 1 | 1 | Instinct | Mark an enemy: the first follower to hit it this turn earns a full Instinct tick. |
| | DEAD EYE | 2 | 1 | luck | The squad's LUCK is +25 this turn. |
| | SHOWDOWN | 4 | 2 | Instinct | Every Instinct tick earned this turn counts double. |
| **Technomancer** | SCAN | 0 | 1 | the deck | Look at the top 3 cards of your deck; take one into your hand, the rest go back. |
| | REBOOT | 1 | 1 | the hand | Discard your hand and draw that many, plus one. |
| | BACKUP | 1 | 1 | the deck | Take a tactic card you have already played back into your hand. |
| | GRID LINK | 2 | 1 | energy | This turn, energy on any follower can pay for any follower's attack. |
| | OVERRIDE | 3 | 2 | the deck | Every used card goes back into your deck now, and you draw 2 (a SHUFFLE at once). |
| **Mutator** | SAMPLE | 0 | 1 | the draw | Draw a card for each harmful status on the enemies (3 at most). |
| | CULTURE | 1 | 1 | statuses | Copy a harmful status from one enemy onto another (it earns its half tick). |
| | INCUBATE | 1 | 1 | Instinct | The next harmful status the chosen follower lands earns a full tick, not half. |
| | SYMBIOSIS | 2 | 1 | energy | Pick two followers: this turn, energy on one counts for both. |
| | EVOLVE | 4 | 2 | Instinct | Claim one extra Instinct upgrade (Energy or Tactic) now. |

**The owner's picks, 2026-12-04 (rounds 2 and 3, asked one by one).** Of round 2 kept: QUICK DRAW, SHOWDOWN; BACKUP, GRID LINK; SAMPLE, EVOLVE. Passed over: RELOAD, CALL THE SHOT, DEAD EYE; SCAN, REBOOT, OVERRIDE; CULTURE, INCUBATE, SYMBIOSIS. Of a third round (the agent's drafts) kept: COVERING FIRE, BOUNTY; CAPACITOR, SALVAGE, UPLINK; REGROW, ADAPT, CATALYST. Passed over: RICOCHET, LAST BULLET; DOWNLOAD; STRAIN.

### The six of each class (chosen by the owner, 2026-12-04; the effects as drafted; every level, cost and number provisional; nothing built)

| Class | Option | Instinct | Cost | What it does |
|---|---|---|---|---|
| **Gunslinger** | SHOOT | 0 | 1 | A burst of 4 or 5 rounds at one enemy (as built). |
| | QUICK DRAW | 1 | 1 | The next tactic card you play this turn costs no energy. |
| | COVERING FIRE | 1 | 1 | The chosen follower's MOVE this turn costs no action point: it moves and still acts. |
| | PIN DOWN | 2 | 1 | One enemy cannot block or move on its next turn. |
| | BOUNTY | 2 | 1 | Mark an enemy: when it is defeated, draw 2 cards. |
| | SHOWDOWN | 4 | 2 | Every Instinct tick earned this turn counts double. |
| **Technomancer** | TRANSFER | 0 | 1 | Move the energy on one follower to another. |
| | BACKUP | 1 | 1 | Take a tactic card you have already played back into your hand. |
| | CAPACITOR | 1 | 1 | Energy on your followers does not lapse at the end of this turn. |
| | SALVAGE | 1 | 1 | Discard a card from your hand: the chosen follower gains 2 energy of its own element. |
| | GRID LINK | 2 | 1 | This turn, energy on any follower can pay for any follower's attack. |
| | UPLINK | 3 | 2 | For the rest of the battle you draw one more card each turn. |
| **Mutator** | GROUND | 1 | 1 | Every harmful status on a follower is gone (as built). |
| | SAMPLE | 0 | 1 | Draw a card for each harmful status on the enemies (3 at most). |
| | REGROW | 1 | 1 | The chosen follower heals a quarter of its health. |
| | ADAPT | 1 | 1 | The chosen follower cannot be given any status it has already had this battle. |
| | CATALYST | 2 | 1 | Every harmful status on the enemies lasts one turn longer. |
| | EVOLVE | 4 | 2 | Claim one extra Instinct upgrade (Energy or Tactic) now. |

- **To settle before a build:** each option's Instinct level and cost (the agent's); the numbers (2 cards, a quarter, one turn, double); SHOOT's ammunition; what the three power levels are outside a battle and what can hurt the cube (`DEALT-CARDS.md` §6.4.66); the robots' side (`FACILITY-CIRCUIT.md` §4: does a robot have options of its own?); the class screen where four are chosen.
- **Out of card battles with this** (the owner, `DEALT-CARDS.md` §6.4.68: "Yes, out"): SMASH, HEALING SERUM, LINK. They stay in the code until the new system is built.
- **Also answered (§6.4.68):** nothing hurts the cube, in a battle or out of one (decided, not built; it changes the player's health across the game); the three power levels are full at the start of every battle; each of the Circuit's robots has options of its own by its style (not drafted).

- **Changed from what is built, to fit the new system:** TRANSFER moved Ultimate charge; energy on a follower is what pays its attacks now, so the draft moves energy.
- **Names to watch:** SURGE (once drafted for the Gunslinger) is CHANNELER's card kind now and is left out; CONDUIT is a CHANNELER card on the first sheet.
- **Open, for the owner** (§11.10): whether a class has more than four to choose from; the levels and costs; how the three power levels refill; whether SHOOT's ammunition and the serum's item still count; what can still hurt the cube.

## 5e. What each Player card does to the cube's options (the agent's drafts, 2026-12-04; **approved as drafted by the owner the same day**: the element rule "Yes, keep it", the Gunslinger's "Good as drafted", the Technomancer's and Mutator's "Good as drafted"; `DEALT-CARDS.md` §6.4.73; the numbers provisional; nothing built)
**The frame is the owner's:** the Player cards "change the options" (`DEALT-CARDS.md` §6.4.71). One is worn at a time and needs its class, as approved (`UNIVERSAL-AND-PLAYER-CARDS.md`).
**One rule for all 21 (the agent's):** the role worn gives the cube its element: **each option the cube plays counts as an action of that element** for the same-element combo (§2.5). And each role changes one or two of its class's options, keeping the theme the owner approved for it. Every number is provisional; a role's change does nothing if that option is not among the four brought.

| Class | Role (element) | What it changes |
|---|---|---|
| **Gunslinger** | INCENDIARY GUNNER (fire) | SHOOT sets BURN. |
| | BLIGHT SHOOTER (toxic) | SHOOT sets WEAKNESS. |
| | ARC SLINGER (electric) | SHOOT jumps to one more enemy, for 60%. |
| | CRYO MARKSMAN (ice) | SHOOT slows; PIN DOWN on a slowed enemy lasts a second turn. |
| | RIFT RUNNER (flux) | SHOOT pulls the enemy a hex toward your squad. |
| | BREACH GUNNER (core) | SHOOT knocks the enemy back a hex. |
| | SEED GUNNER (bloom) | SHOOT plants a seedfall on the enemy's hex for 2 turns. |
| **Technomancer** | FORGEMASTER (fire) | SALVAGE gives 3 energy, not 2. |
| | SMOG ENGINEER (toxic) | While GRID LINK lasts, enemies beside your followers are weakened. |
| | ARC WARDEN (electric) | CAPACITOR also glitches every enemy beside a follower holding 3 energy or more. |
| | CRYO TECH (ice) | TRANSFER also slows the enemies beside the follower that receives. |
| | GRAVITY ENGINEER (flux) | TRANSFER also swaps the two followers' hexes. |
| | BULWARK ENGINEER (core) | CAPACITOR also shields each follower holding energy: half damage from the next hit. |
| | GROVE ENGINEER (bloom) | After UPLINK, the squad mends 5% each turn. |
| **Mutator** | ASH SURGEON (fire) | REGROW also burns the enemies beside the follower healed. |
| | PLAGUE DOCTOR (toxic) | CATALYST also weakens every enemy that has a status. |
| | SPARK GENETICIST (electric) | GROUND throws what it takes off at the nearest enemy, as a GLITCH. |
| | CRYO GENETICIST (ice) | Once a battle, the first follower that would fall is kept standing at 1 health. |
| | SPLICER (flux) | SAMPLE also gives 1 energy of the element of the last enemy defeated. |
| | CORE SHAPER (core) | REGROW also gives the follower a block until its next turn. |
| | HERBALIST (bloom) | REGROW heals 35%, not 25%. |

## 5b. Subclass identities for the new battle (drafted 2026-12-04 at the owner's ask, "draft sort of archetypes for the mollusks and all the different subclasses, and give them all unique characteristics that have to deal with the new card battle dynamics"; **approved, all five: "Those are good, keep all five"**, §6.4.44; the numbers provisional)
Each subclass keeps its damage row (`COMBAT.md` §7) and gets **a trait of its own in the card battle**: a passive, an Instinct hook, an energy hook. One idea each per lever, so a subclass reads at a glance.

| Subclass (forms) | The idea | Passive | Instinct hook | Energy hook |
|---|---|---|---|---|
| **SPINE-LEGGED** (Quillstone, Seeper, Electro Skink, Blight Spider, Stonepetal) | the carapace and the claw: it holds and strikes back | its BLOCK cuts 60%, not 50% | a hit it blocks earns half a tick, as a status does | energy of another element on it does not lapse while it blocks |
| **MOLLUSK** (Voidstar, Hornshell, Hammer Slug, Manta Ray, Sundew) | the shell that holds a little of anything, anchored | it cannot be pushed while it holds 2 energy or more | a hex gained toward an enemy by a push, a pull or a swap counts as moving closer (a tick) | it keeps 1 energy of another element across turns |
| **ELEMENTAL** (Frost Maw, Ember Hood, Thunderhead, Rotshard, Igloo Skater, Thornwhip) | the element itself | its primary carries its element (ATTUNEMENT built in) | its primary counts for its element's combo (other primaries, physical, do not) | matching energy adds 15%, not 10% |
| **DRONE** (Thermite Burrower, Rimestar) | the machine: nothing is wasted | it starts every battle holding 1 energy of its element | a CHANNELER (electric) card it plays earns a tick on its own, no pair needed | once a turn, one energy of another element on it is converted to its own instead of lapsing |
| **JELLY** (Rift Mimic, Jelly Ram, Goo Proxy) | it flows: nothing sticks, everything passes through | a harmful status on it lasts one turn less | being pushed or pulled earns it half a tick | once a turn, energy placed on it may be passed to a follower beside it, free |

- The four conversion elements' forms (magnetic, metal, rock, light) have no subclass yet; theirs come with the forms.
- The traits are approved; the numbers are placeholders. The traits are meant to be felt through the cards: a MOLLUSK with REPOSITION cards, a DRONE with SURGE cards, a SPINE-LEGGED with BULWARK cards, an ELEMENTAL with its element's combo, a JELLY with TRICKSTER cards.

## 6. Dependencies and affected systems
- **The Circuit's robots play by these rules too** (the owner, 2026-12-04: "make sure that whenever we begin the development or complete development of the card battles, that the robots end up having the same sort of dynamics where they have a deck and they have creatures with certain amounts of action points. And they play out the battles by selecting creatures that would do damage."). When a step of this plan is begun, and again when it is finished, the robots' side is part of it: a robot's forms get the action points, energy and tactic cards yours get, each robot a deck, and the robot chooses the plays that do damage. Built in the same step where it can be, or else written as the gap still open in `FACILITY-CIRCUIT.md` §4 (stage RI), where the robots' side of each step is listed. The Circuit is behind `?hexfloor` (`js/circuit.js`; the robot's forms are followers of the red side, `isRivalFollower`, acting through `sideAct("red")`).
- **Systems:** card battles (`js/cardbattle.js`: the turn, the deal, `_cb.charge`, the Ultimate's meter and its chance; `js/cardults.js`), the chance and equip tactic cards (`js/cardbattle.js` `CARD_CHANCE`, `js/cards.js` `EQUIP_TACTICS`), energy (`js/energy.js`: `ENERGY`, `energyStock`, slots, `energyUltOpen`, `energyAltOpen`, `energyPower`), evolution (`js/evolution.js`, `ENERGY.evolveLevel`), the packs (`js/cards.js` `EQUIP_PACK`, `EQUIP_PACK2`), the CARDS screen (`js/cardsui.js`), the battle screen and its pop-up (`js/cardbattle.js` `cardBattleScreen`, `game.html` `#cbScreen`), the 3D view's battle marks and fields (`view3d/fields.js`), the status marks of `CARD-BATTLES.md` §2.88.
- **Data/saves:** the run's energy stock and each follower's energy slots (`js/facilitysave.js`); decks are new saved data; the collection (`EQUIP.key`).
- **UI/input:** a hand that mixes energy and tactic cards; dropping energy on a follower; the Instinct display; the end-of-phase upgrade choice; a deck builder.
- **Docs to change when built:** `CARD-BATTLES.md` §2.11 (the Ultimate's meter), §2.19 and §2.55 (recharge and charge), §2.87; `DEALT-CARDS.md` §4.1; `ENERGY-CARDS.md` rules 1 to 8; `SERIES-2.md` (the packs).

## 7. Edge cases and failure behavior
- A hand with energy of no follower's element: it can still pay a cost this turn (§2.10), or be left to lapse.
- The fallback attach (§2.9) when the highest-level creature's element does not match: the energy lapses at the turn's end; the rule still attaches it (the page's words).
- A held attack whose target is gone or pushed out of reach when its turn comes: the nearest enemy in reach, else lost and its energy refunded (§2.15).
- A follower knocked out with energy on it: its energy is lost (the owner, §6.4.45).
- Two level-ups in one enemy phase: two choices in a row (§2.20).
- A battle ended by RUN or by the room: Instinct, the hand's growth and every follower's energy reset (§2.21).
- Saves from before (the owner, §6.4.49): energy cards in followers' slots go back to the stock, an evolved follower keeps its element, a first deck is built from the cards owned, the cut cards are refunded; Ultimate meters are dropped.

## 8. Acceptance criteria
- [ ] Every line of §3 reproducible in a scripted battle (`tests/cardbattle.js`) and seen once in a real browser.
- [ ] The soak of random battles (`tests/cardbattle.js` "THE SOAK") passes with the system on.
- [ ] Every suite passes (`node tests/run.js`).

## 9. Implementation notes: the build plan (the agent's; each step a build behind a switch)
1. **Instinct** on today's battles: ticks for moving closer, same-element combos and harmful statuses; 3 ticks a level; the display; the end-of-phase choice (with today's cards as the Energy-or-Tactic options). Felt at once; touches no deck or energy rule.
2. **The planned turn:** orders held, END TURN plays them out in the order given with the camera; one gesture per order; targets picked for you. Still with today's cards.
3. **Energy in the hand:** energy cards drawn, attached, kept or lapsing by element; Basic free, Secondary and Ultimate by cost; no charging; the Ultimate at 7. The old meter and charge removed behind the switch.
4. **The deck:** several decks, a deck builder on the CARDS screen, the battle's hand drawn from the chosen deck; the 2-card opening hand; the chance cards folded in as tactic cards.
5. **Tactic cards and packs:** the new kinds, CRUSHING TIDE first; bigger packs.
6. **Evolving by sacrifice** and the energy screens.

**Each step for the Circuit's robots too** (the owner, 2026-12-04; §6): what a step gives your side, it gives a robot's side, or the gap is written in `FACILITY-CIRCUIT.md` §4, stage RI.

### 9.1 Step 1 as built (build `2026-11-17fn`; `js/cardbattle.js` INSTINCT, `js/combat.js` and `js/abilities.js` the status hooks, `game.html` the strip and the panel)
- **The switch:** `CARD_BATTLE.instinct`, **off unless the address has `?instinct`** (the owner: off until he says otherwise); the tests turn it on.
- **Ticks:** a follower whose walk (a MOVE card's, or the walk before an attack) ends nearer where its nearest enemy stood when the walk began: 1 (the enemy's own moves never count against it); same-element actions in one of your rounds: a follower's attack card (basic, second, Ultimate) counts its element, a chance card its archetype's (a Brawler's fire, a Mage's electric, a Technician's core), the first two of one element 1 tick, every further one 1 more, the counts starting over each round; a harmful status landed fresh on an enemy of the battle (a burn, a poison, a glitch, a slow, a stun, a blind, a soak, a knockback by a card or a push): half; the same status already on it, or any on your own side: nothing. Never down; every battle from nothing.
- **Levels:** 3 ticks a level, the rest carried; two sets at once, two levels.
- **The choice:** after the enemies' phase, before your round, the turn is `pick` and nothing moves: a panel, INSTINCT LEVEL n · CHOOSE AN UPGRADE, with ENERGY and TACTIC; one choice per level owed, in a row. **Step 1's stand-ins** (the energy hand is step 3): **ENERGY** fills every follower's Ultimate meter +25% (to 100); **TACTIC** deals every follower one more card a round for the rest of the battle (to +3).
- **On the screen:** a strip under the turn's banner, `INSTINCT · LV n · ●◐○` (the ticks toward the next level as pips, a half as a half pip); a tick earned says `+1 INSTINCT` (or `+½`) over the creature; the banner reads `INSTINCT · LEVEL n · CHOOSE` while the choice is up.
- **Not in step 1:** the top level's extra action point (with the action points of step 2); luck (§5c); archetype combos beyond the chance cards' three elements; the enemies' side earns nothing.
- **Pictures:** `design/battle/instinct-strip.png` (the strip at 1½ ticks), `design/battle/instinct-pick.png` (the choice).

### 9.2 Step 2 as built (build `2026-11-17fq`; `js/cardbattle.js` THE PLANNED TURN, `game.html` the END TURN button and the held card)
- **The switch:** `CARD_BATTLE.plan`, on with the same `?instinct` (off by default: a card plays at once as before); the tests turn it on.
- **Orders:** in your round a card dropped on the fight is **held** on its follower as its order (an attack, MOVE, BLOCK, a chance card), in any order of followers: one action point each (a second order to the same follower is refused: IT HAS ITS ORDER). The held card reads `ORDER n · TAKE BACK`; a tap on it takes the order back and the action point with it. A follower with an order shows a yellow chip; a chip tapped shows that follower's cards. The cube's own cards still play at once, first, as before.
- **END TURN:** the button under RUN, or the moment every follower has its order: the orders play out **one after another in the order given**, each as the turn it would have been (its walk, its hit, its block, its camera), the camera drawn halfway toward the one acting and a little nearer; then the enemies' turn. A follower left without an order has lost its turn. END TURN with nothing ordered does nothing (a turn is not skipped).
- **Targets:** an order is one drag: dropped on an enemy, that one; anywhere else, the nearest. When its turn comes, a held attack whose target is gone (or, for one in reach, out of reach) goes to the **nearest enemy in reach; none, it is lost** (ITS TARGET IS GONE; §6.4.5). An attack ordered on an enemy out of reach was a walk toward it (§2.39): its target gone, it walks toward the nearest enemy left (the agent's, provisional).
- **Instinct** counts as each order plays, not as it is given: a pair of fire attacks ordered then played is the tick at the play-out.
- **Not in step 2:** the action-point cards (ADRENALINE, DOUBLE TIME, the top level's extra point: with the energy hand, step 3); the pop-up still shows one follower at a time (a chip picks whose). **The robots' side is not built:** the owner, 2026-12-04 (in the Circuit's session): "make sure that whenever we begin the development or complete development of the card battles, that the robots end up having the same sort of dynamics where they have a deck and they have creatures with certain amounts of action points. And they play out the battles by selecting creatures that would do damage." The Circuit's forms (`js/circuit.js`, behind `?hexfloor`) still take enemy turns as before; their action points and the robot's orders are the Circuit's stage RI (`FACILITY-CIRCUIT.md` §4, on branch `claude/friendly-thompson-w581x0` until pushed). Open until built.
- **Pictures:** `design/battle/plan-held.png` (two orders held, END TURN), `design/battle/plan-playout.png` (the play-out).

### 9.3 Step 3 as built (build `2026-11-17fs`; `js/cardbattle.js` ENERGY IN THE HAND, `js/energy.js` the gates, `js/damage.js` the strengthening, `game.html` the strip and the pips)
- **The switch:** `CARD_BATTLE.energy`, on with the same `?instinct` (off by default: the meter, the slots' gates and the charge as before); the tests turn it on.
- **The hand:** a shared hand of energy cards, drawn one at the start of each of your rounds, one more for each ENERGY upgrade of Instinct (which replaces step 1's meter stand-in; TACTIC is as it was). **The pool, step 3's stand-in for the deck of step 4:** the run's energy stock and the energy cards the squad wears, as copies (nothing is consumed), shuffled; empty, it takes the used cards back (step 4's SHUFFLE card replaces that). The hand holds 6 at most (the agent's).
- **Placing:** an energy card dragged onto one of yours, in the fight or onto its chip or column in the pop-up, is placed on it: no action point, the card leaves the hand; the tell reads `FIRE → QUILLSTONE · KEPT` or `· THIS ROUND ONLY`. Energy of the follower's element is kept; another element's is gone at the end of your round, spent or not (§2.10). Nothing placed in a round: at END TURN the first card of the hand goes to the highest-level follower (§2.9; a tie, the squad's order). A follower down loses its energy (§7). Its energy shows as pips after its level, in the elements' colours (hollow: another element's).
- **Costs:** §2.7a's table as approved, by form: the Secondary 1 to 3 (both of a form's, the same), the Ultimate 5 to 9, the Basic free. A card reads `2 ENERGY` when it is covered, `1/2 ENERGY` when not (then it is not ready). Paid from the follower's energy as the order is given, the other elements' cards first (they lapse anyway); taken back or lost, refunded (§2.15). **The Ultimate is always the follower's own card**, with its Secondary and Basic (§2.2 rule 5), no meter's roll, no meter on the card; the meter is only the mechanism that fires it. The dealt hand still brings BLOCK and the chance cards.
- **No charging:** with the switch, a Mage's and a Technician's attacks fire at once (§2.2 rule 6). RECHARGE, a Brawler's cooldown in turns, stays (open: whether it should).
- **+10%:** each matching energy left on the follower after paying strengthens its Secondary (every alt hit) and, in its turn, its Ultimate, by 10% (§2.11). The slots' power of `ENERGY.power` on everyday hits is as it was.
- **Not in step 3:** rule 11's primary with no element (`COMBAT.md` §7); the chance cards' costs (§2.6: with the deck, step 4); energy cards with a rider (§2.4a); the 3D view's marks of energy on a body; the evolution by sacrifice (step 6); **the robots' side** (`FACILITY-CIRCUIT.md` §4, RI: a robot's forms pay nothing and charge as before).
- **Pictures:** `design/battle/energy-hand.png` (the strip, the costs), `design/battle/energy-placed.png` (fire kept, ice for the round, the pips).

### 9.4 The switch thrown (build `2026-11-17fu`; the owner, 2026-12-04: "Instinct in main no switch")
- **Superseded:** §9.1 to §9.3's "off unless the address has `?instinct`". Since `2026-11-17fu` the rule in `js/config.js` `enginePlan` gives the plain address over the web Instinct's three steps, as it gives the 3D view and the card battles; `?instinct` names them anywhere (off the web, the players' game is `?engine=3d&battles=cards&instinct`); `?instinct=off` is the card battles as they were (the meter, charging, the slots' gates). The website's background (`?attract`) and the tests' plain address are unchanged. `CARD_BATTLE.instinct`, `.plan` and `.energy` still read the one rule; the tests still turn them on themselves.
- **Not changed:** what steps 1 to 3 leave unbuilt (§9.3's list; the robots' side, `FACILITY-CIRCUIT.md` §4 RI: a robot's forms still charge and pay nothing, now in every player's battle against one).

### 9.5 Step 4 as built (build `2026-11-17fv`; `js/decks.js` the decks and the tactic cards owned, `js/cardbattle.js` THE DECK, `js/cardsui.js` the DECKS menu, `js/facilitysave.js` the save, `game.html` the strip and the menu)
- **The switch:** `CARD_BATTLE.deck`, read from the same rule as the other three (§9.4: on over the web, `?instinct=off` off); the tests turn it on themselves. Off, the deal of `DEALT-CARDS.md` §4.1 and step 3's energy pool are as they were.
- **Decks** (§2.1 rule 1, 2): a run holds up to **5** decks of up to **30** cards each (the agent's sizes; **8** the fewest the builder calls enough), each a count of energy cards by element and of tactic cards by id. **The DECKS menu** on the CARDS screen (its third tab; only with the deck on): the decks with their counts, USE THIS, EDIT, DELETE, + NEW DECK; the builder lists every energy element and every tactic card the run owns with − and + and `IN DECK n · OWNED m`; a deck may not hold more of a card than the run owns, and a deck that names more than is owned now (energy spent since) says `NOT OWNED NOW` and the battle takes only what is owned. The deck in use is the one a battle draws from. **The first deck is built for a run that has none** (the owner, `DEALT-CARDS.md` §6.4.49: "a first deck made for you"): every tactic card owned, then energy from the stock up to half the deck, the elements most held first (the agent's recipe).
- **What a run owns:** its energy stock (`js/energy.js`, as before) and its **tactic cards** (`js/decks.js` `tacticStock`): **the twelve chance cards folded in as the first tactic cards** (§2.6; the owner, 2026-12-04: they are "replaced by the tactic cards"; `CARD_CHANCE` is still their definition) **and BLOCK as a card of the deck**, no longer every follower's own card. A run starts with BLOCK ×3 and one of each of the twelve (`TACTIC_START`, the agent's, until step 5's packs bring more). Saved with the run and reset at NEW GAME (§6; `facilitysave.js` `decks`; a save from before has the starting cards and a first deck made at the first need).
- **The battle's two pools** (§2.1 rule 1; §2.4): the deck in use shuffled into an energy pool and a tactic pool (step 3's pool of copies is gone). **The opening hand: one energy card and one tactic card** (the owner, §6.4.11); each of your rounds draws one of each, one more of each for Instinct's ENERGY and TACTIC upgrades (so TACTIC now means tactic cards drawn, no longer the old 4-card deal); a hand holds 6 of each at most (the agent's). **Nothing comes back by itself** (§2.5a): a pool once empty stays empty.
- **SHUFFLE** (§2.5a): when a pool is empty and something of it was used, the SHUFFLE card appears in the hand (nobody's card: it is not in any deck); played on any follower, it is that follower's action, costs no energy, and every used card of both kinds goes back into the deck, shuffled, dealt from next round; the hand it is played in gets nothing more that round.
- **The tactic chips:** below the energy hand, each tactic card in the hand is a chip (its name, its cost or its class or why it cannot be played now, in its archetype element's colour) over the follower's own cards (Basic, Secondary, Ultimate, MOVE: no BLOCK of its own). A chip dragged **onto an enemy** is played by the follower shown, on that enemy; **onto one of yours** (its chip in the pop-up or its body in the fight), by that one: a Mage's card held while a Brawler is shown is dropped on the Mage. Held as an order it leaves the hand and shows `ORDER n · TAKE BACK` in its place; taken back, it and its energy come back. A card that only walked (the target out of reach) goes back to the hand unpaid.
- **Costs** (§2.6's table, `TACTIC_COSTS`): paid from the follower's energy as the order is given, the same way as its own cards (§9.3); a cost of 3 asks one card of the card's own element (OVERCHARGE: 1 electric + 2 of any), paid first; a class's card still refuses another class (`A MAGE'S CARD`). BLOCK, FOCUS, REDRAW and SHUFFLE are free. **REDRAW:** the hand's other tactic cards go to the used pile and as many are drawn from the top (SHUFFLE, if in the hand, stays). **OVERCHARGE** ends by drawing one tactic card fewer next round (its "a card short", now of the deck).
- **Not in step 4:** CRUSHING TIDE and the new kinds (step 5); packs with tactic cards (step 5: today a run cannot gain any); the STYLE cards about the old deal (LUCKY DRAW, SLEIGHT, STACKED DECK, SECOND WIND, FINISHER: inert with the deck, to be re-read at step 5); trading or buying energy cards for a deck beyond the stock; **the robots' side** (`FACILITY-CIRCUIT.md` §4, RI: a robot's forms have no deck and no tactic cards).
- **The round opens on you** (§2.4 rule 13a; the owner's direction relayed by the Circuit session, 2026-12-04): with the deck, YOU is first in the band and the pop-up opens on your column: the energy hand and the tactic chips, each chip read as the follower who can play it reads it (none can: as one of its class does), and the cube's own cards beside them (SHOOT, SMASH, the serum; with none, no HOLD card). A chip from there dropped on one of yours is that one's; over the fight it says `DROP IT ON ONE OF YOURS`. A follower's chip tapped shows that one; YOU tapped comes back; the pop-up stays on your column after an order given from it. `?instinct=off`: as before, the first follower.
- **Pictures:** `design/battle/deck-you.png` (the round opened on YOU: the hand in your column, FOCUS given to the Mage from it), `design/battle/deck-hand.png` (the Brawler's column: the strip, HEAVY BLOW held as ORDER 1), `design/battle/deck-builder.png` (the DECKS menu's builder).
- **Where step 4 as built differs from the owner's later answers of 2026-12-04** (`DEALT-CARDS.md` §6.4.69, §6.4.70; recorded on branch `claude/start-game-project-HSh7Z` while step 4 was being built; **the first three brought in line by step 5**, build `2026-11-17fw`, §9.6):
  - ~~a tactic card is **free to place**: it costs its energy, not the follower's action point (as built: a tactic card held as an order is that follower's action)~~ *built in step 5*;
  - ~~a card from the hand **takes effect at once**; only attacks and moves wait for END TURN (as built: a tactic card is held as an order and plays out with the rest)~~ *built in step 5*;
  - ~~**the hand is discarded when your round ends**, an unplaced energy card attached by the game to the highest-level creature (as built: the hand is kept, up to 6 of each)~~ *built in step 5*;
  - **SHUFFLE costs the cube's option for the round** (as built: it is a follower's action; waits on the cube's options);
  - the cube's cards are its **four class options**, opened from its head and paid with its three power levels (§5d; as built: SHOOT, SMASH and the serum beside the hand).

### 9.6 Step 5 as built (build `2026-11-17fw`; `js/cardbattle.js` the tactic cards from the hand and the seventeen new cards, `js/decks.js` what a run owns and a card's rarity, `js/cards.js` the packs, `js/cardsui.js` the reveal and the SHOP, `js/cardicons.js` the symbols)
- **A tactic card from the hand is free of the action point and takes effect at once** (the owner, `DEALT-CARDS.md` §6.4.69: "Cards are free to place", "At once"): dropped on one of yours (its chip or its body) or, from its column, on an enemy, it is paid from that follower's energy and does what it says then and there, and that follower still has its order to give (attack, MOVE, BLOCK). **The one order a follower holds is its action; a card is never held as an order any more.** So the preview over an enemy with the action point free says `HITS NOW` only for the basic hit the card brings (below), and a card that cannot be paid or placed says why (`NEEDS 3 ENERGY · HAS 2`, `A BRAWLER'S CARD`, `A TOXIC FOLLOWER'S CARD`, `OUT OF ITS REACH`, `NOT WITHIN 3 HEXES`, `NOT POISONED`).
- **The three kinds of effect** (the agent's reading of the cards' words; provisional):
  - **At once on the follower** (FOCUS, GUARD, RALLY, REDRAW, COVER, WASH AWAY, VIRULENCE, NOXIOUS CLOUD, BACKWASH, ADRENALINE, DOUBLE TIME): the effect lands as the card is placed.
  - **At once on an enemy** (DRENCH, UNDERTOW, LINGER, CONTAGION, TIDAL SURGE, CRUSHING TIDE): dropped on an enemy it takes that one; dropped on the follower it takes the enemy the follower aims at, else the nearest it can reach (DRENCH within the follower's reach, UNDERTOW within 3 hexes, CONTAGION a poisoned one); CRUSHING TIDE needs none.
  - **An attack card is held as the twist on the follower's next basic hit** (HEAVY BLOW, PIERCE, OVERCHARGE, COUNTER's return blow excepted, SEEP, FESTER, CORRODE, SPLASH, RIPTIDE): placed, it waits on the follower (`HEAVY BLOW · ON ITS NEXT BASIC HIT`) and is spent by its next **basic** hit alone, never by a Secondary, an Ultimate or a COUNTER; it lives past the round until that hit; a second attack card placed replaces it. **Dropped on an enemy while the follower's action point is free, the follower's basic order at that enemy comes with it** (one gesture, rule 14). *The agent's reading of "its basic hit" with "at once": the card is paid at once and the hit it twists is the follower's own action. To be confirmed by the owner.*
- **BLOCK and SHUFFLE stay actions:** BLOCK is a card of the hand and the follower's action (§9.5); SHUFFLE is a follower's action (the owner has it cost the cube's option, §6.4.70: that waits on the cube's options, §5d).
- **The hand is discarded when your round ends** (§6.4.69 "Discarded"): every tactic card still in the hand goes to the used pile (SHUFFLE, nobody's card, stays); of the energy hand, one card is first attached by the game to the highest-level follower (rule 9; the owner, §6.4.70: "Auto-attached") and the rest go to the used pile. Each round draws afresh (one of each, more by Instinct).
- **The seventeen new cards** (§2.6b's fourteen, CRUSHING TIDE of §2.1, ADRENALINE and DOUBLE TIME of rule 15), in `CARD_CHANCE` with the twelve: each with its archetype's element, its cost (3 asks one of its element, paid first), its class where it has one (RIPTIDE a Brawler's, ADRENALINE a Brawler's, DOUBLE TIME a Mage's), NOXIOUS CLOUD a toxic follower's. **CRUSHING TIDE** (water, cost 2: 1 water + 1): Crushing damage to every enemy in the battle, **half the follower's power each** (the agent's number) and **a 50% chance each** (the agent's) of a knockback of one hex. **SEEP** poisons the enemy it hits for 2 turns (the game's poison on an enemy: it hits 40% weaker, `applyWeaken`); **FESTER** +50% on an enemy with a harmful status, a plain hit on one without (the card spent either way); **LINGER** a turn more on each harmful status of one enemy; **CONTAGION** the enemies beside a poisoned one poisoned 2 turns; **CORRODE** SHREDDED 2 turns (+25% on every hit, `defenseShredded`); **VIRULENCE** the follower's every hit poisons for 3 turns (counted down at your rounds); **NOXIOUS CLOUD** every enemy within 2 hexes of the follower poisoned 2 turns; **SPLASH** the enemies beside the one hit soaked 2 turns; **DRENCH** soaked 3 turns; **UNDERTOW** pulled 2 hexes toward the follower; **WASH AWAY** every harmful status off the follower and the allies beside it; **RIPTIDE** pushed 2 hexes and soaked; **BACKWASH** until your next round an enemy that hits the follower is pushed 2 hexes back; **TIDAL SURGE** a line of 4 hexes toward the enemy picked, 30° wide (the agent's), each enemy in it pushed 2 and soaked. **ADRENALINE** and **DOUBLE TIME** give the follower a second action point this round: a second order may be given (the same card twice waits on its cooldown), a third is refused, one taken back gives the point back; the chip shows the follower still to act and the count reads it; unspent points go with the round. A turn is 2 seconds of the battle (`_cbTurnFrames`). **Every number is the agent's where the table gives none.**
- **Rarity and ownership:** a tactic card's rarity follows its cost (0 and 1 Unrefined, 2 Refined, 3 Precision; ADRENALINE and DOUBLE TIME Prototype: `tacticRarity`, the agent's). A run owns BLOCK ×3 and one of each of the old twelve to start (§9.5) and gains the rest from packs; a card owned is a line of the DECKS builder with its words. **Symbols:** the new cards borrow symbols already in the game (`CARD_ICON_BORROW`: CRUSHING TIDE the Crushing type's, SEEP VENOM GLAND's, FESTER MIREBLIGHT's, LINGER SPEED TRIAL's, CONTAGION SIPHON SLIME's, CORRODE CORROSIVE RESERVOIR's, VIRULENCE AMORPHOUS BODY's, NOXIOUS CLOUD and TIDAL SURGE SIPHON FIELD's, SPLASH DEWBURST's, DRENCH GEL MEMBRANE's, UNDERTOW VORTEX CORE's, WASH AWAY SECOND WIND's, RIPTIDE REPULSOR PULSE's, BACKWASH COUNTER's, ADRENALINE BERSERK's, DOUBLE TIME ENCORE's) until art is made (§4, a non-goal).
- **The packs** (§2.1 rule 4): **Pack 1 ◆100 and Series 2 ◆150, 8 cards each: 4 energy cards and 4 others**, the 4 rolled as before (one slot reserved for a Precision or better, the rest by the pack's odds) **over the pack's equip cards and the tactic cards as one pool** (`equipPackDeals`): Pack 1 deals the tactic cards up to Precision (so not ADRENALINE or DOUBLE TIME), Series 2 up to Prototype. A tactic card dealt is **one more owned for the run** (never a duplicate, no credits), shown in the reveal and under THE LAST PACK as `TACTIC CARD · YOU OWN n` and `FOR YOUR DECKS · THE DECKS TAB` (nothing to wear); the SHOP's box says the pack holds `OR TACTIC CARDS FOR YOUR DECKS`. The market's shelf sells equip cards only. The chests' and Side Quest's packs are the same packs. **The equip cards cut** (§2.8) still come: that cut is not built.
- **Pictures:** `design/battle/pack-reveal-8.png` (a pack of 8 revealed: two tactic cards tagged for the decks, two equip cards, four energy cards), `design/battle/tactic-placed.png` (SEEP dropped on the enemy: held on the Brawler, `SEEP ON ITS NEXT BASIC HIT`, its basic order given, `ORDER 1 · TAKE BACK`).
- **Not in step 5:** the robots' side (`FACILITY-CIRCUIT.md` §4, RI: a robot's forms play no tactic card); SHUFFLE as the cube's option and the cube's four class options (§5d); Instinct level 5's extra action point; the STYLE cards about the old deal (LUCKY DRAW, SLEIGHT, STACKED DECK, SECOND WIND, FINISHER: still inert with the deck); art for the new cards; a playtest of the numbers.
- **Open:** the attack cards' reading (held as the twist on the next basic hit; or should the card itself be the hit, at once, as a free attack?); whether the hand's discard should spare a card (none does now).

## 10. Verification record
| Check | Result | Evidence / notes |
|---|---|---|
| `tests/cardbattle.js`, "INSTINCT, STEP 1" (five checks: off by default and the walk's tick; same-element actions; every harmful status, half each, and a level; the choice after the enemies' phase, TACTIC and ENERGY; two levels, two choices) | Pass | build `2026-11-17fn` |
| A real browser, `?instinct`: two fire attacks and a slow (1½ ticks on the strip), a level, the panel after the enemies' phase, TACTIC chosen (a 4-card hand next round) | Pass | the pictures above; no page error |
| `tests/cardbattle.js`, "THE PLANNED TURN, STEP 2" (four checks: off, a card plays at once; on, held, refused twice, any order, taken back; END TURN plays in the order given, then the enemies, the auto end, Instinct at the play-out; a lost target, a held MOVE and BLOCK, the camera; a lost target retargeted in reach) | Pass | build `2026-11-17fq` |
| A real browser, `?instinct`: two orders held (chips yellow, the card `ORDER 2 · TAKE BACK`, END TURN shown), the third order ends the turn on its own, the play-out with the camera drawn in, the block held, Instinct's tick | Pass | `design/battle/plan-held.png`, `plan-playout.png`; no page error |
| `tests/cardbattle.js`, "ENERGY IN THE HAND, STEP 3" (three checks: off, nothing of it; the pool, the draw, placing, kept and lapsing, the auto-place; the costs, paid, refunded taken back and lost, the Ultimate at its cost, no charging; the +10% as a factor and as a measured hit, the ENERGY upgrade, a follower down, a new battle) | Pass | build `2026-11-17fs` |
| A real browser, `?instinct`: the strip of three energy cards, the costs on the cards, a drag onto a chip (fire, kept) and onto the column (ice, this round only), the pips, no action point spent | Pass | `design/battle/energy-hand.png`, `energy-placed.png`; no page error |
| `tests/engineplan.js`, INSTINCT: the plain address over the web on, `?instinct=off` off, off the web only when named, `?attract` off, the three `CARD_BATTLE` switches read the rule | Pass | build `2026-11-17fu` |
| `tests/cardbattle.js`, "THE DECK, STEP 4" (four checks: off, the deal as before; on, the first deck, the two pools, the opening hand, the chips' readiness and reasons by class and energy, the strip, the costs; playing, paying and refunding, the own-element card first, BLOCK from the hand, OVERCHARGE's short draw, TACTIC's second draw, the SHUFFLE card's arrival, REDRAW; SHUFFLE played as an action, both kinds back; `js/decks.js`'s rules and the save round trip) | Pass | build `2026-11-17fv` |
| A real browser (`?engine=3d&battles=cards&instinct`): the strip's energy hand and tactic chips, HEAVY BLOW dragged onto the enemy (ORDER 1, the chip `TAKE BACK`), FOCUS dragged onto the Mage's chip while the Brawler is shown (the tell `FOCUS → THUNDERHEAD`, the Mage's order), the DECKS tab, EDIT, a − on FIRE ENERGY | Pass | `design/battle/deck-hand.png`, `deck-builder.png`; no page error |
| `tests/engineplan.js`, INSTINCT: `CARD_BATTLE.deck` reads the rule too | Pass | build `2026-11-17fv` |
| `tests/cardbattle.js`, "THE DECK, STEP 4", the round opens on you (rule 13a): off, no YOU in the band; on, YOU in it and the pop-up on you, your column's chips read by the followers, the tell over the Mage and the Brawler, the Mage's play from it, round 2 on you again | Pass | build `2026-11-17fv` |
| A real browser: the band opened on YOU (chip `now`), the hand in the cube's column, a chip over the enemy `DROP IT ON ONE OF YOURS`, FOCUS onto the Mage's chip from it, the Brawler's chip tapped then YOU | Pass | `design/battle/deck-you.png`; no page error |
| `tests/cardbattle.js`, "TACTIC CARDS AND PACKS, STEP 5" (five checks: the seventeen cards' table, element, cost, class, rarity and symbols; FOCUS free of the action point and at once, an attack card held as the twist on the next basic hit alone and lasting past the round, the basic order given with it, SEEP and FESTER; every effect card on the follower or on one enemy, CRUSHING TIDE on every enemy, TIDAL SURGE's line, VIRULENCE and BACKWASH ending with the round; ADRENALINE and DOUBLE TIME's second order, a third refused, taken back, the play-out, the hand discarded with rule 9's card placed; the packs of 8 and their pools) and the step 4 checks re-read to step 5 | Pass | build `2026-11-17fw` |
| `tests/packs.js`, `series2.js`, `energycards.js`, `market.js`, `classcards.js`, `playercards.js`, `sidequest.js`, `cardart.js`: the packs of 8 at ◆100 and ◆150, tactic cards among the 4, the reveal of 8 | Pass | build `2026-11-17fw` |
| `node tests/run.js` | see `CHANGELOG.md` | |
| On an iPad | Not run | |

## 11. Open questions
1. ~~The built twelve's element~~ (settled: each carries its archetype's element, §2.6; the sorting into VANGUARD, CHANNELER and BULWARK still the agent's).
5. The Notion page's "battle prototype": a separate page or app, not in the repository (§6.4.48); where, to be given.
7. The Player cards (kept for now, §2.8): **they change the cube's options** (the owner, 2026-12-04, `DEALT-CARDS.md` §6.4.71); which card does what is not designed.
*Answered 2026-12-04, the second round (`DEALT-CARDS.md` §6.4.23 to 28): +10% per matching energy; costs by a balance pass; riders and a few STYLE cards give a primary its element; packs double in price, the equip cards among the 4 non-energy slots; archetypes are elements, eight of them; a second action point from a rare card and at the top Instinct level.*
8. ~~WARDEN and heal cards~~ *(answered 2026-12-04: heal cards are back, WARDEN returns as drafted; `DEALT-CARDS.md` §6.4.61)*.
9. ~~"The warden style cards"~~ *(answered: the worn STYLE cards; §6.4.62)*.
10. **The cube's class options** (the owner, 2026-12-04, `DEALT-CARDS.md` §6.4.65, §6.4.66): four options chosen on the class screen, opened by a tap on the cube's head, each usable from its Instinct level and paid with the cube's own three power levels, which creatures outside a battle no longer take. Playing one is the cube's action. The Conduit cards are switched off (build `2026-11-17ft`). **Not designed:** the options themselves, their levels and costs, how the three bars refill, what can still hurt the cube, and SHOOT, SMASH and the serum's place.
*Also answered 2026-12-04:* ~~SHUFFLE costs an action point (§6.4.64)~~ SHUFFLE costs the cube's option for the round (§6.4.70; as built it is a follower's action until the cube's options come).
11. **The attack cards' reading** (step 5, §9.6): built as the twist on the follower's next basic hit, paid at once. Is that the owner's "at once", or should such a card be a free hit of its own? Also whether an attack card should live past the round unspent (it does).
12. **The numbers of the seventeen cards** (§2.6b, §9.6): CRUSHING TIDE's half power and 50% knockback, TIDAL SURGE's 30° line, the turns and the pushes: the agent's or the table's, all provisional until a playtest.

## 12. History
- 2026-12-04, later: steps 1 to 3 built behind `?instinct` (`2026-11-17fn`, `fq`, `fs`); then the switch thrown, the game's battles (`2026-11-17fu`, §9.4).
- 2026-12-04, later still: step 4 built, the deck (`2026-11-17fv`, §9.5): decks and the DECKS menu, the chance cards folded in as the first tactic cards with their costs, BLOCK a card of the deck, SHUFFLE. In the same build, rule 13a (the round opens on you), the owner's direction of the day relayed by the Circuit session.
- 2026-12-05: step 5 built, the tactic cards and the packs (`2026-11-17fw`, §9.6): the owner's "Step 5"; a card from the hand free of the action point and at once, the hand discarded at the round's end (§6.4.69, §6.4.70 as built), the seventeen new cards, packs of 8 at ◆100 and ◆150 with tactic cards among the 4 others.
- 2026-12-01: the owner's direction and first answers (`DEALT-CARDS.md` §6, §6.1).
- 2026-12-02 to 04: the Notion page, Instinct's rules in full (§6.2).
- 2026-12-04: the owner's answers to the differences (§6.3); this document written; the fourteen questions answered one by one (§6.4): §2 and §3 rewritten to them; then six more (§6.4.23 to 28): archetypes are elements, eight of them.
