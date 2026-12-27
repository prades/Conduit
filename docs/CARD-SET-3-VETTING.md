# The Dec 9–10 card set vetted (the owner, 2026-12-11)

**Status: Decided** (each card the owner's answer, card by card). **BACKLASH implemented in build `2026-11-17jp`** (the owner, 2026-12-11: "Go for it"; §7); the rest not built. The names in §4 **approved** (the owner, 2026-12-11: "I like them all").
**Source:** the Notion page "Conduit — Card Designs (Dec 9–10, 2026)" (the owner, 2026-12-11: "We made some cards on notion"; then "Interview me abt each one, maybe a few get through"). It held a set of 25 cards (its decisions 47–71: 11 tactics, 8 MODIFY, 4 class, 2 trick), DOUBLE WIDE (its decision 46) and PURSUIT (its decision 72, proposed), a code-grounded review of Dec 9 and a hex-simulation test of Dec 10. The page says its source files are in a local repository's `design/`; **they are not on GitHub** (checked 2026-12-11: no branch has them), so this page is the GitHub record. Its numbers were all provisional, and the effects below are its words unless the owner changed them.
**Checked against:** branch `claude/zen-cerf-3m8mq5` over main's build `2026-11-17jk`; the cards that exist are `CARD_CHANCE` (`js/cardbattle.js`) and the TEAM cards (`TEAM-CARDS.md`).

## 1. Rules from the interview

1. **No card is exclusive** (the owner, of HELPING HAND: "Well it shouldn't be exclusive, none should be, I'll suggest it if so"). A card of this set may be played by any follower; it is tied to one class or one element **only where the owner says so** (TAILWIND's electric is one). The Notion page's "Home" (an element and a class) is the card's look and archetype, not a limit. *The agent's reading:* the class-card rule of `TACTIC-VETTING.md` (free for its class, +1 for another) still stands for the cards that are class cards today; whether it applies to this set's four "class" cards is **open** (§5).
2. **The Brawler's RESONANCE (a lasting buff on itself) is removed** (the owner, of MOXIE: "Those hidden buffs are ancient, remove please, make card"; asked which, "Brawler RESONANCE idea"). It was an idea, never built (`FIELD-SPELLS-DRAFT.md`). **The worn tactic (STYLE) equip cards stay.**
3. **Ground is coming** (the owner, of EARTH POWER: "Ground is cooking now"): the element chart's branch (`claude/element-chart`, build `2026-11-17jn`, not on main at this writing) makes MAGNETIC into GROUND. EARTH POWER and SEISMIC SHARD are ground cards and wait for it. There is still **no rock or metal** element: the cards homed there were moved (below).
4. **The names are to be the game's own** (the owner: "I draft new names (Recommended)"). Most of the page's names are Pokémon's moves and abilities or League of Legends' abilities, which belong to those games; each kept card gets a name in Conduit's style (§4).

## 2. The verdicts

**Kept: 21. Cut: 6** (FOLLOW ME, YAWN, ROCKET GRAB, NOXIAN GUILLOTINE, ENDURE, SPIRIT'S REFUGE).

| # | The page's name | Page: kind, home, cost | The owner's verdict (2026-12-11) | The card as decided |
|---|---|---|---|---|
| 1 | HELPING HAND | Tactic, Blossom/Technician, 1 | **Keep** ("make this one"; not exclusive, §1) | An ally's next attack deals more damage. *Its amount open.* Note: the page's sim scored it −2.42. |
| 2 | TAILWIND | Tactic, Electric/Technician, 1 | **A TEAM card, needs electric** ("This should be like a team card not action and requires electric") | Your cube plays it (`TEAM-CARDS.md`): the whole squad +1 speed for 2 turns. Paid with electric energy. *How much electric (all of its cost, or one of it) open.* |
| 3 | FOLLOW ME | Tactic, Blossom/Technician, 1 | **Cut** | (Close to BAIT.) |
| 4 | YAWN | Tactic, Blossom/Technician, 2 | **Cut** | |
| 5 | EARTH POWER | Tactic, Ground/Brawler, 2 | **Keep, ground** ("Ground is cooking now") | Ground damage; the target's next hit is weakened. *In the game's words a weaker hit is POISONED; whether it is POISONED or its own word is open.* Waits for GROUND. |
| 6 | ROCKET GRAB | Tactic, Flux/Trickster, 1 | **Cut** | (VOID PULL does more.) |
| 7 | NOXIAN GUILLOTINE | Tactic, Core/Brawler, 2 | **Cut** | (FINISH is the same idea.) |
| 8 | WIDE GUARD | Tactic, Core/Technician, 1 | **A TEAM card** | Your cube plays it: this round every follower takes no damage from spread hits (a Secondary's spread, an area attack: a hit that strikes several at once). |
| 9 | ALLY SWITCH | Tactic, Flux/Technician, 1 | **A TEAM card** | Your cube plays it: any two of your followers trade hexes. SWAP stays a follower's card. |
| 10 | AVALANCHE | Tactic, Ice/Brawler, 1 | **Keep as is** | If this follower was hit this round, its next hit deals double. (The page's sim: +3.00, the set's one clear winner.) |
| 11 | SURF | Tactic, Water/Mage, 2 | **Keep as is** | Hit every enemy next to it (the 6 hexes round it) for water damage. *Its damage open.* |
| 12 | ADAPTABILITY | MODIFY, Electric/Mage, 1 | **Keep: doubles to 20%** | On the attack it is put on, matching energy (the follower's own element) counts 20% instead of 10% (`CARD-BATTLES.md`: the +10% of a matching energy). |
| 13 | MOXIE | MODIFY, Fire/Brawler, 1 | **An ACTION card, played now** (and the Brawler RESONANCE idea removed, §1) | Played as its turn: from then on, each enemy this follower knocks out makes its attacks deal more for the rest of the battle. *How much a knockout adds, and a top, open.* |
| 14 | ROUGH SKIN | MODIFY, Rock/Brawler, 1 | **An equip card** ("Make equip card like this") | A worn card: an enemy that hits the wearer up close takes damage back. *Its share, and how it differs from THORNS (which hits back on a blocked hit), open.* |
| 15 | SHEER FORCE | MODIFY, Rock/Brawler, 1 | **Keep, any element** | The attack it is put on deals more damage but puts no status (no burn, poison, slow…). *How much more open.* |
| 16 | ENDURE | MODIFY, Core/Brawler, 1 | **Cut** | (STAND FIRM is the same idea.) |
| 17 | HYPER CHARGE | MODIFY, Electric/Mage, 1 | **Keep as is** | The follower's next 3 basic attacks deal more damage. *How much open.* (A Mage's basic costs 1 energy since `2026-11-17jb`.) |
| 18 | SHARPNESS | MODIFY, Metal/Brawler, 1 | **Keep, any element** | The attack it is put on deals more if it is Slashing. *How much open.* |
| 19 | SUPREME OVERLORD | MODIFY, Flux/Brawler, 1 | **A TEAM card** | Your cube plays it: this round every follower still standing hits harder, more for each of yours that has fallen. *The amount a fallen ally adds open.* |
| 20 | SPIRIT'S REFUGE | Class, Core/Bulwark, 2 | **Cut** | (SHIELD WALL and HOLD THE LINE cover it.) |
| 21 | SEISMIC SHARD | Class, Rock/"Breaker", 1 | **Keep, ground** | SLOW one enemy; this follower FAST for a turn. *The reach and turns open.* Waits for GROUND. |
| 22 | TRIGGERSEED | Class, Blossom/Technician, 1 | **Keep as is** | A shield on a follower; when it breaks it explodes, hurting the enemies near it. *The shield, the blast and its reach open.* |
| 23 | REALM WARP | Class, Flux/Trickster, 1 | **Keep as is** | Move one of your followers up to 2 hexes, through anything in the way. |
| 24 | DESTINY BOND | Trick, Flux, 0 | **Keep, paid with Instinct** | Free in energy, paid with Instinct (as the owner's TRICK CARDS are, `FACILITY-CIRCUIT.md`): if this follower falls, the enemy that felled it falls too. *Its Instinct cost, how long it waits, and bosses open.* |
| 25 | GRUDGE | Trick, Toxic, 0 | **Keep, a normal tactic** | A tactic card, free: if this follower falls, the enemy that felled it loses all its energy. *How long it waits open.* |
| 26 | DOUBLE WIDE | MODIFY (decision 46) | **Keep: 2 energy** | Doubles the area of the attack it is put on, not its damage; any attack but an Ultimate; a lingering area keeps its full time (an orb's radius 1 becomes 2, a wall of 2 hexes 4). |
| 27 | PURSUIT | MODIFY (decision 72) | **Keep as drafted** | 1 energy; Basic and Secondary only, never an Ultimate; if its target moved away during the play-out, the attack follows it up to 1 hex and still hits. It does not get past a block. (The game has no misses: "never misses" means only this.) |

**The page's "trick" kind:** it is not the owner's TRICK CARDS idea (a follower left at a junction gives a card that costs 0 energy and 0 to 3 Instinct, `FACILITY-CIRCUIT.md`). DESTINY BOND now pays as those do; GRUDGE is a plain tactic card.

## 3. Superseded from the Notion page
- The page's review that six of its eight MODIFY cards belong in the worn tactic system: superseded by the owner's verdicts above (one, ROUGH SKIN, became an equip card; MOXIE an ACTION card; the rest MODIFY or cut).
- Its homes of rock and metal: moved (§1, 3).
- TAILWIND's variants B (+1 electric energy) and C (enemies SLOWED): not taken; it became a TEAM card instead.

## 4. Names (the agent's draft, **approved**: the owner, 2026-12-11, "I like them all")

From here on each card is called by its new name; the page's names in §2 are history. *The agent's reading:* PURSUIT keeps its name (the one decided Dec 10; HOMING was offered beside it and not chosen).

Each kept card gets a name of Conduit's own, in the style of the cards that exist (FLASHPOINT, SMOKE STEP, HOLD THE LINE, POWER SHARE). None repeats a card in the game.

| The page's name | Draft name | Why |
|---|---|---|
| HELPING HAND | **HANDOFF** | one follower passes its strength to another's next blow |
| TAILWIND | **OVERCLOCK** | electric, the whole squad run faster |
| EARTH POWER | **UPHEAVAL** | ground bursting under the target |
| WIDE GUARD | **BLAST SHIELD** | a guard against the hits that spread |
| ALLY SWITCH | **TRANSPOSE** | two of yours trade places |
| AVALANCHE | **BACKLASH** | hit, then hit back twice as hard |
| SURF | **SWELL** | a wave round it |
| ADAPTABILITY | **AFFINITY** | its own element counts double |
| MOXIE | **ON A ROLL** | each knockout lifts it |
| ROUGH SKIN | **SPIKED PLATING** | a worn plate that hurts the one who strikes |
| SHEER FORCE | **RAW POWER** | more force, no status |
| HYPER CHARGE | **AMPED** | three charged basic hits |
| SHARPNESS | **HONED EDGE** | Slashing sharper |
| SUPREME OVERLORD | **FOR THE FALLEN** | the squad hits harder for each one lost |
| SEISMIC SHARD | **TREMOR STEP** | the ground slows them and speeds it |
| TRIGGERSEED | **SEED MINE** | a shield that bursts |
| REALM WARP | **WARP STEP** | a short teleport |
| DESTINY BOND | **DEAD MAN'S SWITCH** | if it goes down, its killer goes too |
| GRUDGE | **FINAL DRAIN** | its killer's energy drained |
| DOUBLE WIDE | DOUBLE WIDE (kept) | the page's own, decided Dec 10 |
| PURSUIT | PURSUIT (kept), or **HOMING** | decided Dec 10; "Pursuit" is also a Pokémon move, a common word |

## 5. Open (`OPEN-QUESTIONS.md` §2-set3)
- ~~Every amount the page left as "more", SURF's damage, SEISMIC SHARD's reach and turns, TRIGGERSEED's shield and blast, ROUGH SKIN's share, DESTINY BOND's Instinct cost.~~ **Answered 2026-12-11** (§8).
- ~~TAILWIND's electric.~~ ~~EARTH POWER's weaker hit.~~ ~~The four "class" cards.~~ ~~How long DESTINY BOND and GRUDGE wait; bosses.~~ ~~Where each is found and its rarity.~~ **Answered 2026-12-11** (§8).
- ~~The names (§4).~~ Approved 2026-12-11.
- Still open: the card element (its look) of the cards the page homed in rock or metal (RAW POWER, HONED EDGE, SPIKED PLATING), which are any follower's (§1, 1).

## 7. As built: BACKLASH (build `2026-11-17jp`)
- **The card** (`js/cardbattle.js` `CARD_CHANCE.backlash`): BACKLASH, ice, **any follower's** (§1, 1), **cost 1**, a **MODIFY** card ("One of its attacks"), so its rarity is **Unrefined** (by its cost); a card of the deck alone, in **Pack 1 and Series 2** with the other tactic cards, sold as a single and rated by the card market as they are. Its symbol borrows COUNTER's (a shield sending the blow back; the agent's pick, `js/cardicons.js`).
- **Its words:** "That attack: ×2 damage if it was hit this round or the last."
- **Was hit** (`cardBattleStruck`, asked by `js/helpers.js` `applyDamage`): an enemy of the battle's blow reached the follower, blocked or not, a shield's too; not a miss, not a burn's or a poison's tick (nobody strikes it), not a blow from your own side. The round it happened is kept (`_cbHitRound`), cleared with every battle.
- *The agent's reading, provisional:* **"this round or the last"**, where the page said "this round". Since `2026-11-17jk` a round plays out by speed with both sides mixed, so a follower faster than the one that hits it acts first; with "this round" alone its card would wait on being slower. CHARGE's "moved" was read the same way after the playtest (`TACTIC-PLAYTEST.md`). Open: `OPEN-QUESTIONS.md` §2-set3.
- **Verified:** `tests/cardbattle.js` (the fire and ice attack cards: plain when not hit, ×2 hit this round, ×2 hit the round before, plain two rounds before; a tick with no striker or a blow from your own side does not count; its element, cost, type and rarity), the counts of tactic cards in `tests/cardbattle.js` and `tests/cardface.js` (67 to 68; its face fits at 225 × 315 in a real browser), `tests/market.js`, `tests/cards.js`, `tests/packs.js`, `tests/deckfit.js`, `tests/cardfan.js`. Not played by hand; not seen on an iPad.
- **The robots:** they play no tactic cards yet (`FACILITY-CIRCUIT.md` §4); a blow of a robot's form on your follower counts as a hit for BACKLASH.

## 6. The robots
Nothing is built. When any of these is built, the robots' side follows the owner's rule (`FACILITY-CIRCUIT.md` §4, stage RI): a robot's forms may play the follower cards by your rules, and the TEAM cards need a robot cube's side, which does not exist yet.

## 8. The owner's answers, the second interview (2026-12-11)
The owner: "Interview me"; then, question by question in question boxes (each card by its new name, §4; the page's name in brackets):
- **BACKLASH** (AVALANCHE): **"This round or the last"** (kept as built, §7).
- **UPHEAVAL** (EARTH POWER; **built in `2026-11-17za`**, `CARD-REDESIGN.md` §6.9): the target's weaker next hit is **POISONED** (the game's word for a weakened enemy: its hits 40% weaker, `CARD-READABILITY.md`), not a word of its own. 2 turns.
- **The class cards** (TREMOR STEP, SEED MINE, WARP STEP): **the class-card rule** (free for its class, +1 energy for another; `TACTIC-VETTING.md`).
- *(**Superseded** 2026-12-20, build `2026-11-17ma`: DEAD MAN'S SWITCH is a **trick card**, the cube's, any class's, no longer a deck card; the owner: "Becomes trick only", `PLAYER-CLASSES.md`, the first trick card. As written:)* **DEAD MAN'S SWITCH** (DESTINY BOND): the owner first answered "Trick card"; asked whether that meant a real trick card (got at a junction, played by the cube) or a card of the deck paid as a trick is, **"Deck card, paid like a trick"**: a card of the deck any follower plays, **0 energy and 3 Instinct** ("3, the most"). It and **FINAL DRAIN** (GRUDGE) stay armed **until the follower's next turn**. Bosses: **"No bosses planned currently, all apply"**: it fells any enemy, no exception.
- **HANDOFF** (HELPING HAND): the owner, of the two-step card (played now, paying off on another follower's later attack): **"I don't like extra steps"**; then **"One step: on an attack"**: a MODIFY card, cost 1. That attack lands, and at once **the nearest of your followers beside the target adds its own basic hit, free** (it costs that ally nothing and it keeps its own turn); with no ally beside the target, no extra hit.
- **RAW POWER** (SHEER FORCE): **×1.5**, no status.
- **AMPED** (HYPER CHARGE): its next 3 basic attacks **+25% each**.
- **HONED EDGE** (SHARPNESS): **×1.5** if the attack is Slashing.
- **ON A ROLL** (MOXIE): **+25% per knockout**, for the rest of the battle.
- **FOR THE FALLEN** (SUPREME OVERLORD): **+25% per fallen follower** of yours, this round.
- **SWELL** (SURF): **its basic hit to each** enemy on the 6 hexes round it. Still waits for WATER.
- **TREMOR STEP** (SEISMIC SHARD): **an enemy within 2 hexes SLOWED 2 turns; this follower FAST 1 turn**. **Built in `2026-11-17za`** fitted to today's rules: 1 hex farther on its next MOVE for FAST, 1 energy for anyone, not a class card (`CARD-REDESIGN.md` §6.9).
- **SEED MINE** (TRIGGERSEED): the shield as HOLD THE LINE's (the next enemy hit on it does nothing, until your next turn); when it breaks, **every enemy beside the shielded follower takes the card player's basic hit**.
- **SPIKED PLATING** (ROUGH SKIN): **25% of every close (melee) hit** on the wearer goes back to the attacker, blocked or not (THORNS: 50%, only a blocked hit).
- **OVERCLOCK** (TAILWIND): **1 electric**: its one energy must be an electric card; if its cost rises later, only one of them must be.
- **Found:** **"Same as BACKLASH"**: every card of the set in **Pack 1 and Series 2** with the other tactic cards, its rarity by its cost, sold as a single; SPIKED PLATING a **Refined** equip card as THORNS is; the TEAM cards as HOLD THE LINE and POWER SHARE are.
- **Next:** **"Record, then build some"**: the cards that do not wait for GROUND or WATER are to be built.

## 9. As built: the first part (build `2026-11-17jx`)
The owner: "Record, then build some". Built: the cards that wait for no new element and need no new way to pick. **Ten tactic cards and one equip card.** Each a card of the deck alone (`tc:5`), in **Pack 1 and Series 2** with the other tactic cards, its rarity by its cost, sold as a single and rated by the card market (§8, "Same as BACKLASH"); its symbol borrowed from an existing card's (`js/cardicons.js`, the agent's picks).

| Card | Kind, cost | Its words on the face | Where |
|---|---|---|---|
| **RAW POWER** | MODIFY, 1, any follower's | That attack: ×1.5 damage. It puts on no status. | `CARD_CHANCE.raw_power`; `cardBattleStatusOk` refuses a status (not a push or pull); `_cbModHitOne` takes the status, flash and splash off the hit |
| **HONED EDGE** | MODIFY, 1, any follower's | That attack: ×1.5 damage if it is Slashing. | `_CB_COND.slash` (the hit's own type, else the form's) |
| **AFFINITY** | MODIFY, 1, electric | That attack: each energy of its own element on it adds 20%, not 10%. | `cardBattleEnergyBoost` doubles the boost |
| **AMPED** | MODIFY, 1, electric | That attack: +25% damage, and its next 2 basic hits too. | `cardBattleSet3Mult`, `_cbAmp` |
| **HANDOFF** | MODIFY, 1, blossom | That attack: the nearest ally beside the enemy hits it too, its basic hit, free. | `_cbHandoff` (once a turn; the ally keeps its own turn) |
| **ON A ROLL** | ACTION, 1, fire | No attack this turn. Each knockout: its attacks +25%, all battle. | `_cbRoll`, counted by `cardBattleFelled` |
| **DEAD MAN'S SWITCH** | ACTION, 0 energy and 3 Instinct, flux | No attack this turn. Till its next turn, the enemy that knocks it out falls too. | `_cbDms`, `cardBattleFelled`; refused under 3 Instinct; the Instinct given back when it is taken back |
| **OVERCLOCK** | TEAM, 1 (one electric) | Each walks 1 hex farther, for 2 turns. | `cardBattleTeam` (`teamFast`), `_cbTiles`; refused with no electric card in the hand |
| **BLAST SHIELD** | TEAM, 1 | This round, an enemy's spread hit does nothing to them. | `cardBattleBlastShield` (in `applyDamage`), refused when already up this round |
| **FOR THE FALLEN** | TEAM, 1 | This round, their attacks +25% for each of yours that has fallen. | `cardBattleSet3Mult`, `_cbFallenN`; refused when none has fallen |
| **SPIKED PLATING** | equip card, Refined | UP CLOSE: HITS BACK 25% | `EQUIP_TACTICS` (`js/cards.js`), `equipTacticSpiked` in `applyDamage` |

**The agent's readings, provisional (each the owner's to change):**
- **RAW POWER, HONED EDGE and SPIKED PLATING have no element** (any follower's; the page's rock and metal are not in the game): their look is the open question of §5.
- **AMPED's "next 3 basic attacks"**: as a MODIFY card it goes on an attack, so that attack is the first of the three and its follower's next **2** basic hits are the rest (one counted a turn).
- **OVERCLOCK's "+1 speed"**: the battle's speed is how far a follower walks, so **1 hex farther** for 2 turns (its own and the next); its order by speed in a round is not changed.
- **BLAST SHIELD's "spread hit"**: a Secondary's hit (the spread attacks, `SECONDARY-SPREAD-DRAFT.md`) or an earthquake blow; an Ultimate is not counted.
- **DEAD MAN'S SWITCH's "3 Instinct"**: 3 of the Instinct meter's levels, spent when it is placed (it can be played only at 3 or more).
- **SPIKED PLATING's "close"**: the attacker beside the wearer (on a hex next to it) when the hit lands; 25% of the hit as it landed, at least 1, after a block (so a blocked hit still sends some back).
- **HANDOFF** with no ally beside the enemy: no extra hit, the card spent all the same.

**Not built yet (the rest of the set, `OPEN-QUESTIONS.md` §2-set3):** FINAL DRAIN (the game's enemies hold no energy), TRANSPOSE (a TEAM card that picks two followers: the fan picks none today), WARP STEP (its class, the page's "Trickster", is not one of the game's), SEED MINE (a class card of a class the game's class-card rule does not list yet), DOUBLE WIDE and PURSUIT (each a larger piece of work), and UPHEAVAL, TREMOR STEP and SWELL (they wait for GROUND and WATER).

**Verified:** `tests/cardbattle.js`, "THE DEC 9-10 SET, ITS FIRST PART BUILT" (the eleven cards' table; each MODIFY card's effect against a plain hit; HANDOFF's ally's basic hit; ON A ROLL's knockouts and DEAD MAN'S SWITCH's killer felled, its Instinct paid and refused; the three TEAM cards played and refused; SPIKED PLATING's 25% back and not from afar), and the counts in `tests/cardface.js` (77 tactic cards a run can own, each face fitting 225 × 315 in a real browser), `tests/cards.js`, `tests/packs.js`, `tests/series2.js`, `tests/classcards.js`, `tests/playercards.js`, `tests/market.js`, `tests/deckfit.js`, `tests/cardfan.js`. **Not played by hand; not seen on an iPad; the tactic trial not re-run.**

**The robots:** they play no tactic, TEAM or equip cards yet (`FACILITY-CIRCUIT.md` §4, stage RI). A blow of a robot's form counts for ON A ROLL, DEAD MAN'S SWITCH, BLAST SHIELD and SPIKED PLATING as any enemy's does.

## 10. The owner's answers, the third interview (2026-12-12)
The owner: "Interview me"; then, in question boxes:
- **TRANSPOSE** (ALLY SWITCH, a TEAM card): **"Drop on one, tap other"**: the card dragged onto the first follower lights it; a tap on a second of yours makes the two trade hexes; a tap anywhere else cancels and gives the card back (the cancel the agent's words in the question, accepted with it).
- **WARP STEP** (REALM WARP, a class card): **"Technician"**: a Technician's class card, free for a Technician, its cost + 1 in any energy for another class (the class-card rule, §8).
- **SEED MINE** (TRIGGERSEED): not asked again: the class-card rule (§8) makes it a Technician's class card.
- **FINAL DRAIN** (GRUDGE): asked what it should do while a robot's forms hold no energy, the owner answered with a direction for the robots instead: **"I'm tired of hearing the robot doesn't do something. Create Robot cards battles with all instincts and class cards just no class users now."** So the robots get their card battles by your rules (`FACILITY-CIRCUIT.md` §4, stage RI), and FINAL DRAIN drains the energy a robot's side then holds.
- **What next:** **"Record only"** for these four: nothing of them built yet.
