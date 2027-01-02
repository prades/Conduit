// ─────────────────────────────────────────────────────────
//  THE ROBOTS' CARDS: a Circuit robot plays the card battle by your rules (docs/FACILITY-CIRCUIT.md §4, stage RI; §2.8, §2.9)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-04: "make sure that [...] the robots end up having the same sort of dynamics where they have a deck and they have creatures with certain amounts of action points. And they play
// out the battles by selecting creatures that would do damage." Then, 2026-12-12 (asked what FINAL DRAIN takes while the robots hold no energy): "I'm tired of hearing the robot doesn't do something.
// Create Robot cards battles with all instincts and class cards just no class users now."
// So a robot's side, in a card battle with THE DECK on (js/cardbattle.js), has what yours has:
//   ITS DECK      energy cards and tactic cards (CIRCUIT_DECKS, by robot), shuffled as the battle begins; class cards among them (free for a form of their class, +1 for another: tacticCostFor)
//   ITS HAND      one shuffled pile, an opening hand of six, its round's draw its own Instinct level (ONE DECK, 2026-12-19, below CIRCUIT_PLAY); its tactic cards kept in its hand; its
//                 energy cards left in its hand as the round ends go onto its forms (CHANNELER's and QUAKE's onto the form they save on); energy of another element than its form's lapses (§2.10)
//   ITS INSTINCT  its own meter, earned as yours is (a walk that brings a form nearer, a harmful status on one of yours, a block that holds, a card of an archetype with its form's action in a round: ARCHETYPES, 2026-12-28; two cards of one element in a round till then), a level every
//                 3 ticks, 1 to 6; each level one more card a round off the top, as yours
//   ITS PLAYS     planned at the round's start, unseen, as ONE PLAN for the round (_ccRoundPlan, below: EVERY ROBOT A GAME PLAN): a TEAM card the robot plays itself (shown as it is played); for
//                 each form one thing: its attack with MODIFY cards on it (shown as it strikes), or an ACTION card as its turn (shown at its slot), or its block, or a hold or a walk away with its
//                 reason; each paid from the hand, then the form's energy, as yours are. A Mage form's basic hit costs 1 energy (MAGE_BASIC_COST), as yours does
//   ITS STYLE     how it chooses (§2.8, approved; how each plans as built: §2.8 "As built", the agent's, provisional)
//   ITS EGG       in the Circuit's tutorial (js/circuittutorial.js), an egg of its evolved mid-fight by an energy card of its element it gives up (_ccEvolve), as you evolve yours out of a battle
// ITS FORMS' SECONDARIES AND ULTIMATES (stage R4, 2026-12-20; the owner: "make sure that the robots are utilizing their full kit when it comes to battles"): each form plays its own, paid in energy
// as yours, cast by the battle through your followers' own code with the robots' side acting (_ccCast below; js/cardbattle.js _cbFoeCast). Brak's DUSTJAW's SINKHOLE keeps its own path (QUAKE, GROUND's
// stage 5: js/groundmoves.js groundFoeSinkhole), the first Ultimate on the robots' side.
// NOT HERE ("just no class users now"): a robot has no class of its own, so none of the Challengers' own options (§2.11). The decks are the agent's (built from §2.9's drafts with today's cards), provisional.

const CIRCUIT_DECKS = {
    // THE COMPANY PLAN'S CARDS (2026-12-28; docs/CARD-REDESIGN.md §6.12), each in one card's place, so every deck is the size it was: BLINDSIDE after TRICKSTER's pull from stage 2 (one ELEMENTAL SURGE); at stages 3
    // and 4 HEAT SEEKER in the Fire Carrier's (one INFERNO LASH), COLD PACK in the Ice Carrier's (one PIERCE), HAZMAT in BLIGHT's (one SEEP), BREAKWATER in SUDS's (one RIPTIDE). The agent's, PROVISIONAL
    // THIRTEEN CARDS in the tournament's stage 4 (2027-01-02, js/companycards.js), each in place of one it had, the count kept: FULL THROTTLE (Fire), CALIBRATE (Ice, for COLD PACK), GROUND WIRE (Brak), DOUBLE SHIFT
    // (Gravel), GRUDGE MATCH and HEAT SINK (Salvage), HIGH DOSE and REORDER (Out of Office), BREAKER BOX (Core, for ELEMENTAL BLOCK), TIME RELEASE (Toxic), DETOUR (Flux, for RAW POWER). The agent's, PROVISIONAL
    // EVERY ROBOT'S DECK REBUILT LIKE THE STARTERS (the owner, 2026-12-20: "Rebuild like starters": about half energy and half tactic cards, growing by stage; the agent drafts them, the owner
    // plays before vetting; docs/FACILITY-CIRCUIT.md §2.13's table). `stages`: stage 1 to 4, each a whole deck: 10 energy + 10 tactic cards, 10 + 11, 11 + 12, 12 + 13 (the tactic share
    // 50% to 52%; the starters are 12 + 12 + 1). Each robot keeps the cards it had (no new card), its own repeated to fill, at most 3 of a card. Its energy mostly its own element; a
    // NEUTRAL share ("none": 2, 2, 3, 3) where its cards take any energy and it spends its hand as it plays (its hand pays the other elements first, _ccPay); none for the two that save
    // their energy on their forms, where a NEUTRAL card would lapse (CHANNELER, electric; Brak's QUAKE, its GROUND saved up for SINKHOLE). Every number THE AGENT'S, PROVISIONAL.
    // (Until 2026-12-20: 10 energy of its element at every stage under 10 to 16 tactic cards, the arena's 4 to 10; the Fire and Ice Carriers' and Brak's stages 2 to 4 as cards `more` added.)
    // the Fire Carrier (VANGUARD; one QUILLSTONE, a Brawler): every card a hit or a hit after a walk; the two class cards free on its Brawler. Stage 1's cards are the deck as it was. RAW POWER kept
    // beside the burn cards: its plan never puts it on a hit with a status card (2026-12-20, _ccMods)
    // (FIRE's cards redone, 2026-12-26, "build Fire": each stage keeps its count of cards; from stage 2 it burns: FEED THE FIRE, at 3 and 4 NOTHING LEFT TO LOSE in place of RAW POWER, js/cardburn.js)
    carrier_fire: { stages: [
        { energy: { fire: 8, none: 2 }, tactics: { heavy_blow: 2, guard_break: 1, charge: 2, inferno_lash: 2, breakthrough: 1, raw_power: 1, on_a_roll: 1 } },
        { energy: { fire: 8, none: 2 }, tactics: { heavy_blow: 1, guard_break: 1, charge: 2, inferno_lash: 2, breakthrough: 1, hair_trigger: 1, on_a_roll: 1, flashpoint: 1, feed_the_fire: 1 } },
        { energy: { fire: 8, none: 3 }, tactics: { heavy_blow: 1, guard_break: 1, charge: 1, hair_trigger: 1, inferno_lash: 2, heat_seeker: 1, breakthrough: 1, on_a_roll: 1, flashpoint: 1, feed_the_fire: 1, nothing_left_to_lose: 1 } },
        { energy: { fire: 9, none: 3 }, tactics: { heavy_blow: 1, full_throttle: 1, guard_break: 1, charge: 1, hair_trigger: 1, inferno_lash: 2, heat_seeker: 1, breakthrough: 1, on_a_roll: 1, flashpoint: 1, feed_the_fire: 1, nothing_left_to_lose: 1 } } ] },
    // the Ice Carrier (HUNTER; FROST MAW a Brawler, RIMESTAR a Mage): slows (PIERCE), then MARK, FINISH and SHATTER on the slowed or weakest; ELEMENTAL SURGE free on its Mage; HOLD THE LINE its TEAM card
    carrier_ice: { stages: [
        // (COLD STORAGE AND THE FOUR NEW ICE CARDS IN ITS DECKS: the owner, 2026-12-28, "Give the robots' decks COLD STORAGE and the new Ice cards". The Ice Carrier is the one robot with ICE creatures and
        //  ICE energy, which a card on ice needs. Each stage keeps its count of cards (10, 11, 12, 13), as FIRE's did: COLD STORAGE from stage 1, SNOWBALL from 2, PERMAFROST from 3, FLASH FREEZE and
        //  LONG WINTER at 4, each in place of a second or third copy of MARK, PIERCE, SHATTER or FINISH; of BACKLASH from stage 3 and the second PIERCE at stage 4 (COLD CASE stays at every stage:
        //  tests/ice.js). COLD PACK, at stages 3 and 4 since the same day, kept. Which card comes at which stage and what it replaces: THE AGENT'S, PROVISIONAL.
        //  Until then: mark 2, pierce 2/3/2/2, cold_pack 0/0/1/1, finish 1/1/1/2, shatter_tc 1/1/2/2, cold_case and backlash 1 at every stage, and none of the five.)
        { energy: { ice: 8, none: 2 }, tactics: { mark: 1, pierce: 1, riptide: 1, finish: 1, shatter_tc: 1, cold_case: 1, deep_freeze: 1, backlash: 1, hold_the_line: 1, cold_storage: 1 } },
        { energy: { ice: 8, none: 2 }, tactics: { mark: 1, pierce: 1, riptide: 1, finish: 1, shatter_tc: 1, cold_case: 1, deep_freeze: 1, backlash: 1, hold_the_line: 1, cold_storage: 1, snowball: 1 } },
        { energy: { ice: 8, none: 3 }, tactics: { mark: 1, pierce: 1, riptide: 1, cold_pack: 1, finish: 1, shatter_tc: 1, cold_case: 1, deep_freeze: 1, hold_the_line: 1, cold_storage: 1, snowball: 1, permafrost: 1 } },
        { energy: { ice: 9, none: 3 }, tactics: { riptide: 1, pierce: 1, cold_pack: 1, calibrate: 1, shatter_tc: 1, cold_case: 1, deep_freeze: 1, hold_the_line: 1, cold_storage: 1, snowball: 1, permafrost: 1, flash_freeze: 1, long_winter: 1 } } ] },
    // Brak (QUAKE; DUSTJAW a Brawler, ADOBE a Mage, DUST FEELER a Technician; GROUND's stage 5): PIERCE to slow (first on one not slowed), a few hits, ELEMENTAL SURGE free on ADOBE, HOLD THE LINE its
    // TEAM card; its GROUND energy saved up on DUSTJAW for its SINKHOLE, so no NEUTRAL card. Since 2026-12-27 ("build Ground", docs/CARD-REDESIGN.md §6.9; the owner's "keep the deck" of 2026-12-13 changed with
    // it) GROUND's own cards from his second stage: TREMOR STEP in one PIERCE's place, PAY DIRT in ELEMENTAL SURGE's; at his last two CAVE-IN in one FINISH's: each stage's deck the size it was
    brak: { stages: [
        { energy: { ground: 10 }, tactics: { pierce: 3, heavy_blow: 2, guard_break: 1, backlash: 1, finish: 1, elem_surge: 1, hold_the_line: 1 } },
        { energy: { ground: 10 }, tactics: { pierce: 2, heavy_blow: 2, guard_break: 1, backlash: 2, finish: 1, tremor_step: 1, pay_dirt: 1, hold_the_line: 1 } },
        { energy: { ground: 11 }, tactics: { pierce: 2, heavy_blow: 2, guard_break: 1, backlash: 2, finish: 1, tremor_step: 1, pay_dirt: 1, cave_in: 1, hold_the_line: 1 } },
        { energy: { ground: 12 }, tactics: { pierce: 2, heavy_blow: 2, guard_break: 2, backlash: 1, ground_wire: 1, finish: 1, tremor_step: 1, pay_dirt: 1, cave_in: 1, hold_the_line: 1 } } ] },
    // SUDS (TIDE; HYDRA STONE a Brawler, TIDESTRIDER a Mage, DIVEPOD a Technician; the owner, 2026-12-23): SPLASH to soak the ones beside his target, UNDERTOW to pull one of
    // yours into the current, RIPTIDE on his Brawler to push and soak, ELEMENTAL SURGE free on his Mage so its soak lands for sure, HOLD THE LINE late. Since 2026-12-26 ("Build water.",
    // docs/CARD-REDESIGN.md §6.3) WATER's deck cards: HIGH WATER while his deck is full, SPRING TIDE as it runs low, WASH AWAY off his own, CRUSHING TIDE over your SOAKED ones in his last two stages; two
    // SPLASH and one ELEMENTAL SURGE or more the fewer, so each stage's deck is the size it was. TIDAL SURGE is left out until a robot can play it. The agent's deck, PROVISIONAL.
    suds: { stages: [
        { energy: { water: 8, none: 2 }, tactics: { splash: 2, undertow: 2, riptide: 1, breakwater: 1, elem_surge: 2, high_water: 1, spring_tide: 1 } },
        { energy: { water: 8, none: 2 }, tactics: { splash: 2, undertow: 2, riptide: 1, breakwater: 1, elem_surge: 2, high_water: 1, spring_tide: 1, wash_away: 1 } },
        { energy: { water: 8, none: 3 }, tactics: { splash: 2, undertow: 2, riptide: 1, breakwater: 1, elem_surge: 2, high_water: 1, spring_tide: 1, wash_away: 1, crushing_tide: 1 } },
        { energy: { water: 9, none: 3 }, tactics: { splash: 2, undertow: 2, riptide: 1, breakwater: 1, elem_surge: 1, high_water: 2, spring_tide: 1, wash_away: 1, crushing_tide: 1, hold_the_line: 1 } } ] },
    // GRAVEL (GRIND; GRINDSTONE a Brawler, CAPSTONE a Mage, AMBERLASH a Technician; the owner, 2026-12-26: "charges and chews"): CHARGE after its walk in, HEAVY BLOW and FINISH on the one they are
    // all on, GUARD BREAK through a block, HOLD THE LINE its TEAM card; its spare ROCK energy gathered on GRINDSTONE for FEEDING FRENZY, so no NEUTRAL card. No ELEMENTAL SURGE: ROCK has no status of
    // its own. Since 2026-12-27 ("build Rock", docs/CARD-REDESIGN.md §6.10) ROCK's own cards from his second stage: HEAVY LOAD in one HEAVY BLOW's place; at his last two DUMP TRUCK in one CHARGE's; at his
    // last LANDSLIDE in one FINISH's: each stage's deck the size it was. The agent's deck, PROVISIONAL.
    gravel: { stages: [
        { energy: { rock: 10 }, tactics: { charge: 3, heavy_blow: 2, breakthrough: 1, guard_break: 1, raw_power: 1, finish: 1, hold_the_line: 1 } },
        { energy: { rock: 10 }, tactics: { charge: 3, heavy_blow: 2, breakthrough: 1, guard_break: 1, raw_power: 1, finish: 1, heavy_load: 1, hold_the_line: 1 } },
        { energy: { rock: 11 }, tactics: { charge: 2, heavy_blow: 2, breakthrough: 1, guard_break: 1, raw_power: 1, finish: 2, heavy_load: 1, dump_truck: 1, hold_the_line: 1 } },
        { energy: { rock: 12 }, tactics: { charge: 1, double_shift: 1, heavy_blow: 2, breakthrough: 1, guard_break: 2, raw_power: 1, finish: 1, heavy_load: 1, dump_truck: 1, landslide: 1, hold_the_line: 1 } } ] },
    // SIR SALVAGE, METAL's (the owner, 2026-12-28; docs/METAL-LINE.md §7): "fast at first", then, once you have beaten him twice, "a longer, defensive game". His first two stages are attack cards and the cut:
    // PRECISION CUT opens a wound, BLOOD THINNER keeps it open, SILVERHOOD's knives find it; his last two are FORGE (js/forge.js): HAMMERED IN and LAYERED STEEL put PLATES on, IRON SUPPLEMENT and HAND-ME-DOWN
    // spend them well, BATTERING RAM hits with them, and at his last SHRAPNEL throws them off. Not ASSEMBLY LINE: no robot plays a RESONANCE card yet (docs/FACILITY-CIRCUIT.md §4). The agent's decks, PROVISIONAL.
    salvage: { stages: [
        { energy: { metal: 10 }, tactics: { precision_cut: 2, pierce: 1, tremor_step: 1, blood_thinner: 1, charge: 1, heavy_blow: 1, finish: 1, raw_power: 1, hold_the_line: 1 } },
        { energy: { metal: 10 }, tactics: { precision_cut: 3, pierce: 1, tremor_step: 1, blood_thinner: 1, charge: 1, heavy_blow: 1, finish: 1, raw_power: 1, hold_the_line: 1 } },
        { energy: { metal: 11 }, tactics: { hammered_in: 2, layered_steel: 2, pierce: 1, tremor_step: 1, brace: 1, iron_supplement: 1, hand_me_down: 1, battering_ram: 1, precision_cut: 1, hold_the_line: 1 } },
        { energy: { metal: 12 }, tactics: { hammered_in: 2, layered_steel: 1, heat_sink: 1, pierce: 1, tremor_step: 1, brace: 1, iron_supplement: 1, hand_me_down: 1, battering_ram: 1, grudge_match: 1, shrapnel: 1, hold_the_line: 1 } } ] },
    // SNARE (THE TRAPPER; DEADWEIGHT a Brawler, VOIDSTAR a Mage, AMBERLASH a Technician; the owner, 2027-01-01: "SNARE: cards you know", pulls, then hits; "SNARE: wires move, deck grows"; docs/FACILITY-CIRCUIT.md
    // §0.L): VOID PULL and UNDERTOW drag you onto his wires, HEAVY BLOW and FINISH on whoever is stuck; BLINDSIDE, on one that was moved this round, from his second stage. His own deck from opening night (no DOUBLE
    // EIGHT deck: circuitDeckOf), his creatures the 4 levels lower as every robot's till the arena's four are beaten. The counts, CHARGE, BLINDSIDE and HOLD THE LINE: THE AGENT'S, PROVISIONAL.
    snare: { own: true, stages: [
        { energy: { metal: 4, rock: 3, flux: 3 }, tactics: { void_pull: 2, undertow: 2, heavy_blow: 2, finish: 2, charge: 1, hold_the_line: 1 } },
        { energy: { metal: 4, rock: 3, flux: 3 }, tactics: { void_pull: 2, undertow: 2, heavy_blow: 2, finish: 2, blindside: 1, charge: 1, hold_the_line: 1 } },
        { energy: { metal: 4, rock: 3, flux: 4 }, tactics: { void_pull: 3, undertow: 2, heavy_blow: 2, finish: 2, blindside: 1, charge: 1, hold_the_line: 1 } },
        { energy: { metal: 4, rock: 4, flux: 4 }, tactics: { void_pull: 3, undertow: 3, heavy_blow: 3, finish: 2, blindside: 1, hold_the_line: 1 } } ] },
    // OUT OF OFFICE (WARDEN; SUNDEW a Brawler, THORNWHIP a Mage, STONEPETAL a Technician; the owner, 2026-12-29): MEND first on whoever is hurt, CLEANSE, RESTORE for the whole side, STAND FIRM on one nearly
    // out; HEAVY BLOW and FINISH while they are well, BLOOM BURST (it heals as it hits) from her second stage, PERENNIAL and HEAVY PETAL at her last. Not SECOND SPRING or EARLY BLOOM (you pick their cards: no
    // robot can: docs/FACILITY-CIRCUIT.md §4). LATE BLOOM from her second stage, in SETUP, since 2027-01-01. The agent's decks, PROVISIONAL.
    outofoffice: { stages: [
        { energy: { blossom: 10 }, tactics: { mend: 3, cleanse: 1, restore: 1, stand_firm: 1, heavy_blow: 2, finish: 1, hold_the_line: 1 } },
        { energy: { blossom: 10 }, tactics: { mend: 3, cleanse: 1, restore: 1, stand_firm: 1, bloom_burst: 1, late_bloom: 1, heavy_blow: 1, finish: 1, hold_the_line: 1 } },
        { energy: { blossom: 11 }, tactics: { mend: 2, late_bloom: 1, cleanse: 1, restore: 2, stand_firm: 1, bloom_burst: 2, heavy_blow: 1, finish: 1, hold_the_line: 1 } },
        { energy: { blossom: 12 }, tactics: { mend: 2, late_bloom: 1, cleanse: 1, restore: 1, high_dose: 1, stand_firm: 1, reorder: 1, bloom_burst: 2, perennial: 1, heavy_petal: 1, hold_the_line: 1 } } ] },
    // THE ARENA'S FOUR, A DECK FOR EACH OF ITS FOUR STAGES (the owner, 2026-12-18: "Scalable they get tougher decks as you beat them until they get final deck form 4 stages"; "Build from the
    // drafts"; docs/FACILITY-CIRCUIT.md §2.12). Their cards are §2.9's draft (never approved) as nearly as today's cards and the robots' side allow: the draft's cards a robot cannot play yet
    // (a block card, a card that moves its own form, a second turn) and the ones the game has not are left out and listed in §4, stage RI; today's cards of the same archetype stand in.
    // CORE · BULWARK (JELLY RAM a Brawler, HORNSHELL a Mage, HAMMER SLUG a Technician): BACKLASH (twice as hard once it has been hit: it strikes back), its Brawler's class cards, HOLD THE LINE
    carrier_core: { stages: [
        { energy: { core: 8, none: 2 }, tactics: { heavy_blow: 2, backlash: 2, guard_break: 1, pushback: 2, brace: 2, nest_egg: 1 } },   // (CORE's own cards since 2026-12-26, "build Core": as many cards as before; which and when the agent's, PROVISIONAL)
        { energy: { core: 8, none: 2 }, tactics: { heavy_blow: 2, backlash: 2, guard_break: 1, pushback: 2, brace: 2, nest_egg: 1, hold_the_line: 1 } },
        { energy: { core: 8, none: 3 }, tactics: { heavy_blow: 2, backlash: 1, guard_break: 1, pushback: 2, brace: 2, nest_egg: 1, quake: 1, elem_block: 1, hold_the_line: 1 } },
        { energy: { core: 9, none: 3 }, tactics: { heavy_blow: 2, backlash: 1, pushback: 1, brace: 2, nest_egg: 1, quake: 1, breaker_box: 1, bastion: 1, shield_wall: 1, intercept: 1, hold_the_line: 1 } } ] },
    // TOXIC · BLIGHT (SEEPER a Brawler, ROTSHARD a Mage, BLIGHT SPIDER a Technician): SEEP on one not poisoned, CONTAGION and NOXIOUS CLOUD to spread it, FESTER and CORRODE to wear them down
    carrier_toxic: { stages: [
        { energy: { toxic: 8, none: 2 }, tactics: { seep: 3, fester: 3, corrode: 2, contagion: 1, expiration_date: 1 } },   // (EXPIRATION DATE and BAD BATCH in their places since 2026-12-26, "build Toxic": as many cards as before; the agent's)
        { energy: { toxic: 8, none: 2 }, tactics: { seep: 3, fester: 2, corrode: 2, contagion: 2, expiration_date: 1, bad_batch: 1 } },
        { energy: { toxic: 8, none: 3 }, tactics: { seep: 3, hazmat: 1, fester: 1, corrode: 1, contagion: 2, noxious_cloud: 1, expiration_date: 1, bad_batch: 1, double_dose: 1 } },   // (NEWPEAK's DOUBLE DOSE since 2026-12-29, then BITTER END and PASS IT ON: as many cards as before; the agent's)
        { energy: { toxic: 9, none: 3 }, tactics: { seep: 2, time_release: 1, hazmat: 1, fester: 1, corrode: 1, contagion: 1, noxious_cloud: 1, expiration_date: 1, bad_batch: 1, double_dose: 1, bitter_end: 1, pass_it_on: 1 } } ] },
    // ELECTRIC · CHANNELER (ELECTRO SKINK a Brawler, THUNDERHEAD a Mage, MANTA RAY a Technician): nothing for two rounds, then every card at once: AMPED, ATTUNE, its Mage's ELEMENTAL SURGE and
    // OVERCHARGE, its Brawler's HEAVY BLOW; its energy gathered on its forms, so no NEUTRAL card. (Not JOLT, the tactic card that was STATIC FIELD: a GLITCH takes on no follower, js/combat.js
    // applyGlitch, "Creatures only": §4, stage RI)
    // THE SET-UP CARDS (2027-01-01, "Make the robots plan around their combos"; docs/INSTINCT-BATTLES.md §9.53): a robot of one element has nobody to put on the status its combo finishes, so ELECTRIC holds RIPTIDE and SPLASH from stage 2
    // (at 1 it sends out one form), ICE RIPTIDE, METAL PIERCE and TREMOR STEP; WATER one BREAKWATER more at stages 1 and 2, TOXIC a third SEEP at 3 and 4. Each in one card's place, every deck the size it was. The agent's, PROVISIONAL
    // CARDS FOR SETUP (2027-01-01, "more set of cards sounds good"; docs/INSTINCT-BATTLES.md §9.54; circuitSetupAlso, below): OVERCLOCK here from stage 2, for one AMPED; the agent's, PROVISIONAL.
    // So too HAIR TRIGGER for FIRE, LATE BLOOM for OUT OF OFFICE and PACE TRADE for FLUX (the owner, 2027-01-01: "Let the robots use them"; the other sixteen drawback cards stay the player's only: docs/PROS-CONS-CARDS.md)
    carrier_electric: { stages: [
        { energy: { electric: 10 }, tactics: { amped: 2, attune: 3, elem_surge: 2, capacitor: 1, chain_reaction: 1, heavy_blow: 1 } },
        { energy: { electric: 10 }, tactics: { amped: 1, overclock: 1, attune: 2, elem_surge: 1, riptide: 1, splash: 1, capacitor: 1, chain_reaction: 1, overcharge: 1, heavy_blow: 1 } },
        { energy: { electric: 11 }, tactics: { amped: 1, overclock: 1, attune: 2, elem_surge: 1, riptide: 1, splash: 1, capacitor: 1, chain_reaction: 1, kindle: 1, overcharge: 1, plasma_drive: 1 } },   // (PLASMA DRIVE since 2026-12-29, for HEAVY BLOW, here and at stage 4: the agent's)
        { energy: { electric: 12 }, tactics: { amped: 1, overclock: 1, attune: 2, elem_surge: 1, riptide: 1, splash: 1, capacitor: 1, chain_reaction: 1, kindle: 1, live_feed: 1, overcharge: 1, plasma_drive: 1 } } ] },   // (ELECTRIC's cards, 2026-12-26: AMPED, ELEMENTAL SURGE, OVERCHARGE and HEAVY BLOW made room; the counts kept)
    // FLUX · TRICKSTER (RIFT MIMIC a Brawler, VOIDSTAR a Mage, GOO PROXY a Technician): VOID PULL drags one of yours away from its friends, CHARGE after its own walk, TAG TEAM (free on its Brawler)
    // marks the one pulled for the next striker. HEAVY BLOW and BREAKTHROUGH TAKEN OUT 2026-12-20 (the owner: "remove it [what doesn't make sense]"): they pushed the one it had just pulled away
    // again; flux has no MODIFY card of its own, so TAG TEAM and, at stage 4, RAW POWER fill their places (the counts kept). It was: HEAVY BLOW ×3, CHARGE ×3, VOID PULL ×2, ELEMENTAL SURGE ×2, then
    // + BREAKTHROUGH, + VOID PULL, + BREAKTHROUGH
    carrier_flux: { stages: [
        { energy: { flux: 8, none: 2 }, tactics: { void_pull: 3, deja_vu: 2, lost_and_found: 1, phase_swap_tc: 1, charge: 1, elem_surge: 2 } },   // (FLUX's own cards since 2026-12-27, "Build": as many cards as before; which and when the agent's, PROVISIONAL. It was VOID PULL ×3, CHARGE ×3, ELEMENTAL SURGE ×2, TAG TEAM ×2, then more of the last two)
        { energy: { flux: 8, none: 2 }, tactics: { void_pull: 3, deja_vu: 1, pace_trade: 1, lost_and_found: 1, phase_swap_tc: 1, swap: 1, blindside: 1, charge: 1, elem_surge: 1 } },
        { energy: { flux: 8, none: 3 }, tactics: { void_pull: 3, deja_vu: 1, pace_trade: 1, lost_and_found: 1, phase_swap_tc: 1, swap: 1, blindside: 1, charge: 1, elem_surge: 1, smoke_bomb: 1 } },   // (SMOKE BOMB since 2026-12-29, for the third DEJA VU, here and at stage 4; the agent's)
        { energy: { flux: 9, none: 3 }, tactics: { void_pull: 3, deja_vu: 1, pace_trade: 1, lost_and_found: 1, phase_swap_tc: 1, swap: 1, blindside: 1, elem_surge: 1, detour: 1, head_rush: 1, smoke_bomb: 1 } } ] },   // (NEWPEAK's HEAD RUSH since 2026-12-29, for the second LOST AND FOUND)
};
// how each style chooses (docs/FACILITY-CIRCUIT.md §2.8, approved; the rules here the agent's, provisional; how each plans its round: _ccRoundPlan, below). The flags are its configuration:
// blocks: whether its forms block at all (a form blocks by its plan, never by the dice since 2026-12-20: HURT · BLOCKS, below); prey: whom its forms go for ("nearest": one focus, the one of yours
// nearest its forms; "hunt": a slowed one of yours, else the one with least health; "front": the battle's own, the one in front of it); the rest: below, by style.
// (`pick`, Instinct's levels by kind, REMOVED 2026-12-20: unused since ONE DECK, 2026-12-19, every level one more card off the top. Its `surge: 3`, every third round, REPLACED the same day by a
// surge when it can pay: below.)
const CIRCUIT_PLAY = {
    // VANGUARD (fire): "Always attacks; walks its creatures straight at yours, all on the nearest; never blocks": one focus, the nearest of yours to its forms; a form out of reach walks at it (no card:
    // a MODIFY card would be wasted, as yours is refused) and its CHARGE pays off the round after; ON A ROLL only on a form in reach with no other card to play while another of its forms strikes (`roll`)
    fire: { blocks: false, prey: "nearest", roll: true },
    // HUNTER (ice): "Slows first, then all its creatures on the slowed one or the one of yours with least health": with none of yours slowed, the first form in its order that can strike one of
    // yours puts PIERCE on it (its SETTER), and every form after it strikes that one, SHATTER counted on the slow; MARK by a form that acts before another striker (`mark`)
    ice: { blocks: true, prey: "hunt", mark: true, setSlow: true },
    // QUAKE (Brak, GROUND's stage 5; the owner, 2026-12-13: "slows all of your followers first, then sinkholes them while they're bunched up"): every form goes for one of yours not slowed yet
    // (one it can strike this round first, else the nearest), PIERCE first on it; once all are slowed, the plan's own. Its energy saved on its DUSTJAW (`sink`) for SINKHOLE, played when its
    // hole holds 2 or more of yours (js/groundmoves.js groundFoeSinkAim); DUSTJAW puts only free MODIFY cards on its hits meanwhile (2026-12-20; it put none). HERDING (the owner, 2026-12-20, "Go
    // ahead with both"; `herd`): while yours are not bunched for SINKHOLE, its ADOBE drops its BOULDER on the one of yours farthest from the others, to drive it in; its other forms cast nothing
    // else while one of yours is not slowed. The rules the agent's, PROVISIONAL
    ground: { blocks: true, prey: "quake", sink: true, slowFirst: true, herd: true },
    // THE TRAPPER (SNARE; the owner, 2026-12-29: "SNARE: drags, then hits"): one on the hook first; else one of yours one of his can drag over a wire, by that one; else the nearest (`trap`). His pulls in SETUP go for
    // a wire on the way first (circuitSetupPick). When: THE AGENT'S, PROVISIONAL
    trap: { blocks: true, prey: "trap", pull: true },
    // THE ARENA'S FOUR (2026-12-18; §2.8's approved styles, the rules here the agent's, PROVISIONAL; what each style asks that the robots' side cannot do yet: §4, stage RI)
    // BULWARK (core): "Holds its ground; a hurt creature blocks while the others strike; keeps its creatures side by side; strikes back at the one that hit it": its most hurt form under
    // `hurtBlocks` of its health blocks while one of yours can come at it this round (when another of its forms stands); no other form blocks; each form goes for the one of yours that struck it
    // last (`avenge`), else the one of yours nearest its line; none walks more than `line` hexes from the hex it began the battle on (its line, so its forms stay side by side as they began)
    // CORE's cards (the owner, 2026-12-26: "build Core"; WHEN IT PLAYS EACH THE AGENT'S, PROVISIONAL): with none of its forms hurt, one that two of yours can come at (when another of its forms stands), or one that
    // cannot strike this round, blocks when it holds a guard card it can pay for (`guards`: _ccGuardPick); QUAKE, SHIELD WALL and INTERCEPT as a form's turn (`stand`)
    core: { blocks: true, prey: "avenge", hurtBlocks: 0.5, line: 1, guards: true, stand: true },
    // BLIGHT (toxic): "Spreads its poison over as many of yours as it can (the one without a status first), then wears them down": each form, in its order, goes for one of yours with no harmful
    // status that no form before it has taken this round (`spread`: one it can strike first, else the nearest), with one status card at most; with none left, the one of yours with least health,
    // FESTER on it; a status card only on one that has not that status (`fresh`); CONTAGION and NOXIOUS CLOUD as its turn (`area`)
    toxic: { blocks: true, prey: "spread", fresh: true, area: true },
    // CHANNELER (electric): "Saves up for a turn or two, then a surge [...] stuns the strongest of yours first": its energy saved on one form (its battery: the one nearest its Ultimate), no card
    // and no cast while it saves (a Mage form that would pay for its basic hit from the saved energy holds); the surge once its battery can pay for its Ultimate, or after CIRCUIT_PLAN.saveMax
    // rounds of saving: every card and cast it can pay for (`surge`); each form goes for the strongest of yours not stunned (`strong`)
    // `gather` (2026-12-26): a form that only holds, or cannot strike, plays CAPACITOR or KINDLE as its turn (_ccGather): cards for the surge
    electric: { blocks: true, prey: "strong", surge: true, gather: true },
    // TRICKSTER (flux): "Moves before it strikes: pulls one of yours away from the others and strikes the one out of position; slips away when hurt": the one of yours farthest from its nearest
    // ally (`stray`) is its focus; the first form in its order with VOID PULL whose pull takes that one farther from its friends pulls it (`pull`), and no push card goes on it after; a form under
    // `retreat` of its health that one of yours can come at walks away on its own MOVE (the owner, 2026-12-20: "Go ahead with both"; SMOKE STEP is not played by a robot)
    flux: { blocks: true, prey: "stray", pull: true, retreat: 0.5 },
    // TIDE (SUDS, water, 2026-12-23; §2.8's style, written with his robot): spreads SOAKED over as many of yours as it can (BLIGHT's spread, `fresh` so no soak is wasted on
    // one already soaked), pulls one of yours out of position with UNDERTOW (`tidePull`: the first form that can, on a target it cannot strike, within the card's range), and
    // blocks when hurt. The rules the agent's, PROVISIONAL.
    water: { blocks: true, prey: "spread", fresh: true, tidePull: true },
    // GRIND (GRAVEL, rock; the owner, 2026-12-26: "charges and chews": "GRINDSTONE goes straight at your nearest follower and keeps chewing to heal, and the other two back him up"): GRINDSTONE's
    // prey is the one of yours nearest it, and its other forms go for the same one; it never blocks (it heals as it chews), its others may when hurt; in reach it chews, and casts BREATHE IN only to drag
    // in what it cannot reach (`chew`); its side's spare energy is gathered on it for FEEDING FRENZY (circuitCardsRoundEnd). The rules the agent's, PROVISIONAL
    rock: { blocks: true, prey: "grind", chew: true },
    // COLLECTOR (SIR SALVAGE, metal; the owner, 2026-12-28: fast at first, and from your second win over him on a longer, defensive game). His fast game: DEADWEIGHT rolls at the one of yours nearest it, the others go
    // for whoever is BLEEDING (`wound`: the one with least health of those a form can strike now, else the same one as DEADWEIGHT), and none blocks. `late`, his play from that stage on: BULWARK's line (each goes for
    // the one that struck it, stays within `line` hexes of where it began, blocks when hurt or on guard), and its Brawler hammers cards on till it wears `forge` PLATES, though it could strike. The rules the
    // agent's, PROVISIONAL
    metal: { blocks: false, prey: "wound", late: { stage: 3, play: { blocks: true, prey: "avenge", hurtBlocks: 0.6, line: 2, guards: true, forge: 2 } } },
    // WARDEN (OUT OF OFFICE, blossom; §2.8's style, "Heals its hurt creatures first and outlasts you; strikes when they are well."): `mend`: before anything else a form heals whoever of its side is hurt
    // (_ccWarden, CIRCUIT_WARDEN), and SEEDFALL and a full SWEET SCENT are cast for its hurt; the rest strike the one of yours nearest them all, and block when hurt. The rules the agent's, PROVISIONAL
    blossom: { blocks: true, prey: "nearest", mend: true },
    other: { blocks: true, prey: "front" },
};
// ITS PLAY AT THE STAGE IT IS ON: a style with a `late` changes to that from its stage on (SIR SALVAGE's, after two wins over him); every other style is the same at every stage. True of a robot whose play has changed (js/circuit.js: its words)
function circuitPlayLate(r) { const D = r && (r.def || r), W = D && CIRCUIT_PLAY[D.play || D.style], L = W ? W.late : null; return !!L && typeof circuitStageOf === "function" && circuitStageOf(D.id) >= L.stage; }
function circuitPlayOf(def) { const P = CIRCUIT_PLAY[def.play || def.style] || CIRCUIT_PLAY.other;   /* (play: a robot whose way of playing is not its element's: SNARE) */ return circuitPlayLate(def) ? P.late.play : P; }
// ONE DECK, A HAND OF SIX, THE DRAW BY INSTINCT (the owner, 2026-12-19, of the robots: "Yes, same rule"): its hand at most its own Instinct level, six at the top (2026-12-20, as yours,
// js/cardbattle.js _cbHandMax; it was six at every level), its round's draw its own Instinct level (1 at the start, 6 at the top, off the top); its cards stay in its hand (DECK_RULE, _cbPile*).
// THE HAND'S RAISES (2026-12-20, "Same rules if they hold one"): UPLINK, SLEIGHT and LUCKY DRAW raise its cap and draw as yours if its holder or forms carry one (none does today).
// ENERGY FROM INSTINCT, ITS (the owner, 2026-12-20 and 2026-12-25; the robots by the player's rules, AGENTS.md): its energy comes in its forms' elements by turn, one knocked out passed over, as
// yours (js/cardbattle.js _cbElNext); its pile is its cards alone, and there is no opening hand (its first round draws its level, as every round). As its round ends (circuitCardsRoundEnd) it gains
// as much energy as its Instinct level into its own bank (R.en.hand), which holds its level (2026-12-20, as yours; it was level x 2) and keeps what it does not spend; a battle opens it with 1 energy (2026-12-20, as yours; it was empty). No bank is drawn for it: its
// card says ENERGY n (js/cardfan.js _cfRobPlate), and the energy on its forms is shown as before.
// THE DISCARD, ITS (the owner, 2026-12-19: "It shouldn't automatically discard them [...] but maybe one card that's too expensive"; "Yes, at most one, too expensive"): at the end of its plan
// each round it dulls AT MOST ONE tactic card, and only one none of its standing forms can pay for now (with what is on it and the hand): the dearest such card, the first on a tie (_ccDull); with none such, its hand full and no card played, the one held longest (_ccStuck, the owner, 2026-12-25).
// A card it can pay for but cannot play this round (another class's or element's, or one waiting on a move) is kept while its hand has room. At its next round the dulled card goes to its used pile and is replaced
// one for one off the top, before its Instinct draw (_cbDullFlush), within its six. Its energy is in its bank, never in its hand, so it dulls none.
// (Superseded 2026-12-19, the agent's reading: every card none of its forms could pay for or play was dulled.)
// (CIRCUIT_CARDS.teamHurt, read by nothing, REMOVED 2026-12-20: HOLD THE LINE is played under threat now, _ccTeam below; the draw and the hand's most are yours: DECK_RULE)

function _ccRob() { return typeof _cb !== "undefined" && _cb && _cb.rob ? _cb.rob : null; }
function circuitCardsOn() { return !!_ccRob() && typeof cardBattleDeckOn === "function" && cardBattleDeckOn(); }
function circuitCardsState() { const R = _ccRob(); if (!R) return null; return { id: R.id, style: R.style, energy: { pool: R.en.pool.length, hand: R.en.hand.slice(), used: R.en.used.length, on: [...R.en.on].map(([a, L]) => [a, L.slice()]) }, tactic: { pool: R.tc.pool.length, hand: R.tc.hand.slice(), dull: R.tc.dull.slice(), used: R.tc.used.length }, inst: { ticks: R.inst.ticks, level: R.inst.level }, played: R.played.slice(), bank: R.en.hand.length, cap: _ccBankCap(R), order: R.en.order.map(a => a.element || "none") }; }
function _ccBankCap(R) { if (typeof cardBattleOneHand === "function" && cardBattleOneHand()) return R.en.hand.length + _cbHandRoom(R); return typeof _cbBankCap === "function" ? _cbBankCap((R.inst && R.inst.level) || 1) : Math.max(1, (R.inst && R.inst.level) || 1); }   // (its bank's most: its Instinct level, as yours, since 2026-12-20; it was level x 2)
// THE KNOCK-OFF BRAND UNTIL THE TOURNAMENT (the owner, 2026-12-26: "Robots are too good. Make them use weaker cards."; "the brand is like a cheap knockoff brand. It's called 88 [...] So I want the robots
// to use them"; "Basically have the robots use these cards until you get to the tournament arc, and you beat all of the followers in the arena, three times"; docs/FACILITY-CIRCUIT.md §2.13):
// till the arena's four have each been beaten three times (its fourth stage), every robot's deck is DOUBLE EIGHT's three plain cards, at most 3 of a card as in any deck, and 4 energy of
// its own element (with the usual ten, the free cards left it all for second attacks and Ultimates and it hit harder than before); from then on its own deck above, at the stage it is on. `on: false`: its own deck from the start, as before (the tests of the robots' own cards). Which robots, and the counts:
// THE AGENT'S, PROVISIONAL.
// `lower`: until then every robot's creatures come that many levels lower too, never under level 1 (the owner, 2026-12-27: "Make all the robots weaker Suds and Gravel and brak are a lil harder": those
// three, with three creatures from the start at level 7, stay a little harder than the rest; the number THE AGENT'S, PROVISIONAL, from whole fights played out). Not the tutorial's two egg battles
// (their eggs match your follower's level, the owner's). The XP for beating one stays what its own level pays (js/circuit.js circuitLineup `xp`, js/levels.js killXp).
// THE EIGHT BUDGET CARDS TOO (the owner, 2026-12-27: "Yes, they should play the new cards that we've been working on"): two of each of the first three, one of each of the eight. The tutorial's two
// battles keep the first three alone (`tut`): the only ones the Crystal has given you by then.
const CIRCUIT_DECK88 = { on: true, energy: 4, lower: 4, tactics: { jab: 2, hunker: 2, steady: 2, poke: 1, shove: 1, lucky_swing: 1, bulk_buy: 1, snack: 1, huddle: 1, spare_change: 1, rain_check: 1 }, tut: { jab: 3, hunker: 3, steady: 3 },
    // ITS ELEMENT'S SIGNATURE CARDS, A FEW, GROWING BY STAGE (the owner, 2026-12-28, asked what the game needs: "2", robots that play the element cards against you sooner; by question box: "A few,
    // growing by stage"; "The element's signature cards"; "Keep the 4 levels lower"). Till the tournament each robot still plays DOUBLE EIGHT's deck, with `own` of its own element's cards in it at
    // the arena's stages 1, 2, 3 (2, 3, 4 kinds; the first two twice, so 4, 5, 6 cards), the first of its `sig` list, each in place of one of `out` in order (the brand's whole-turn cards, which a
    // robot plays least: RAIN CHECK, SPARE CHANGE, SNACK, then HUDDLE, then the second STEADY and HUNKER), so the deck keeps its 14 cards and its 4 energy. `sig`: the cards that show the element's trick, the cheap ones first, every one a card of that robot's own deck:
    // FIRE burns, ICE puts a card on ice, GROUND digs, WATER recycles, ROCK fills its own discard pile, METAL forges, CORE holds, TOXIC dumps your deck, ELECTRIC draws, FLUX trades, BLOOM heals.
    // (2027-01-01, "Make the robots plan around their combos": the third of ICE's, METAL's and ELECTRIC's is the card that sets its combo up, RIPTIDE, PIERCE, SPLASH; PERMAFROST, HAND-ME-DOWN and AMPED made room. The same day, "more set of cards sounds good": the card it plays in SETUP, HAIR TRIGGER, LATE BLOOM and OVERCLOCK fourth, FLUX's PACE TRADE third; FLASHPOINT, RESTORE, CAPACITOR and DEJA VU made room)
    // Not in the tutorial's battles (`tut`). The counts, the cards and their order, and what each replaces: THE AGENT'S, PROVISIONAL.
    own: [2, 3, 4], twice: 2, out: ["rain_check", "spare_change", "snack", "huddle", "steady", "hunker"],   // (`twice`: the first two of its list come twice, so they are met: with one of each, over sixty battles played out, a robot held one about once a battle and played almost none)
    sig: { carrier_fire: ["heat_seeker", "feed_the_fire", "nothing_left_to_lose", "hair_trigger"], carrier_ice: ["cold_storage", "cold_case", "riptide", "snowball"], brak: ["tremor_step", "pay_dirt", "cave_in"],
        suds: ["breakwater", "wash_away", "spring_tide", "high_water"], gravel: ["dump_truck", "heavy_load", "landslide"], salvage: ["hammered_in", "layered_steel", "pierce", "iron_supplement"], outofoffice: ["mend", "stand_firm", "bloom_burst", "late_bloom"],
        carrier_core: ["brace", "intercept", "nest_egg", "pushback"], carrier_toxic: ["hazmat", "seep", "expiration_date", "bad_batch"], carrier_electric: ["kindle", "live_feed", "splash", "overclock"],
        carrier_flux: ["lost_and_found", "swap", "pace_trade", "void_pull"] } };
// a robot's DOUBLE EIGHT deck at the arena's stage: the brand's cards with its element's signature cards in place of the first of `out` (above)
function circuitDeck88Cards(id, tut) {
    const B = CIRCUIT_DECK88; if (tut) return B.tut; const t = Object.assign({}, B.tactics), n = B.own[(typeof circuitArenaStage === "function" ? circuitArenaStage() : 1) - 1] | 0, sig = (B.sig[id] || []).filter(c => typeof CARD_CHANCE === "undefined" || CARD_CHANCE[c]).slice(0, n);
    let k = 0; sig.forEach((c, i) => { for (let m = 0; m < (i < B.twice ? 2 : 1); m++) { const o = B.out[k++]; if (!o || !(t[o] > 0)) return; t[o]--; if (!t[o]) delete t[o]; t[c] = (t[c] || 0) + 1; } }); return t;
}
function circuitDeck88() { return CIRCUIT_DECK88.on && typeof circuitArenaStage === "function" && circuitArenaStage() < CIRCUIT.arena.stages; }
function circuitDeckOf(id, stage, tut) {   // its deck at the stage it is on (`stages`, every robot's since 2026-12-20; a deck with `more`, the older shape, still read: its deck and, a stage at a time, `more`)
    let D = CIRCUIT_DECKS[id]; if (!D) return null; if (typeof D.make === "function") return D.make();   /* (one made anew for each battle: PROMO's, js/tournament.js) */ const S = stage || (typeof circuitStageOf === "function" ? circuitStageOf(id) : 1);
    if (!stage && circuitDeck88() && !D.own) D = { energy: { [Object.keys(D.stages[0].energy)[0]]: CIRCUIT_DECK88.energy }, tactics: circuitDeck88Cards(id, tut) };   /* (its 4 energy kept: 2 to 4 more were tried, 2026-12-28, and its signature cards were played no more often for it, while it hit a little harder) */
    else if (D.stages) D = D.stages[Math.max(1, Math.min(D.stages.length, S)) - 1];
    else if (D.more && S > 1) { const t = Object.assign({}, D.tactics); for (let k = 0; k < S - 1 && k < D.more.length; k++) for (const c in D.more[k]) t[c] = (t[c] || 0) + D.more[k][c]; D = { tactics: t }; }
    const energy = [], tactics = []; for (const e in D.energy || {}) for (let i = 0; i < D.energy[e]; i++) energy.push(e); for (const t in D.tactics) for (let i = 0; i < D.tactics[t]; i++) tactics.push(t); return { energy, tactics }; }
function _ccMine(a) { return !!a && typeof _cb !== "undefined" && _cb.foes.indexOf(a) >= 0; }   // (one of the robot's forms in this battle)
function _ccYours() { return typeof _cbSquad === "function" ? _cbSquad().filter(f => f && !f.dead && f.health > 0 && !f._swallowedBy && !f.untargetable) : []; }   // (none held inside one of its forms, ABSOLUTE ZERO: no plan, prey or card aimed at it, 2026-12-21)
function _ccForms() { return typeof _cb === "undefined" ? [] : _cb.foes.filter(a => typeof _cbFoeOk === "function" && _cbFoeOk(a) && !a.showcaseDummy); }

// ── THE BATTLE BEGINS: its deck (js/cardbattle.js _cbBegin, once its forms are the battle's enemies) ──
function circuitCardsBegin() {
    if (typeof _cb === "undefined") return; _cb.rob = null;
    const a = _cb.foes.find(f => f && f.circuitRobot), def = a && typeof CIRCUIT !== "undefined" ? circuitDef(a.circuitRobot) : null;   // (the robot whose forms these are: js/circuit.js)
    const U = def && typeof circuitActiveLineup === "function" ? circuitActiveLineup(def.id) : null;   // (what the Circuit's tutorial asked of it: an egg to evolve mid-fight, js/circuit.js circuitLineup)
    const D = def ? circuitDeckOf(def.id, null, !!(U && U.tut)) : null; if (!D || typeof cardBattleDeckOn !== "function" || CARD_BATTLE.deck !== true || CARD_BATTLE.energy !== true) return;
    const style = def.style;
    _cb.rob = { id: def.id, name: def.name, style, P: circuitPlayOf(def), en: { pool: [], used: [], hand: [], dull: [], on: new Map(), chips: [], order: _cb.foes.filter(f => f && !f.showcaseDummy), at: 0 }, tc: { pool: [], used: [], hand: [], dull: [] }, pile: [], opened: false,   /* (`draw` on each and Instinct's `picks`, read by nothing since ONE DECK, REMOVED 2026-12-20) */
        inst: { ticks: 0, level: INSTINCT.start, arc: null }, plays: new Map(), played: [], shield: false, round: 0, plan: null, links: [], home: new Map(), save: null, dullAt: null, evolve: U && U.evolve ? { round: U.evolve.round, done: null } : null };
    if (typeof diceRobotLevels === "function") { const st = def.rim !== undefined ? circuitArenaStage() : def.dice || 1; for (const f of _cb.foes) if (f && f.circuitRobot === def.id) diceRobotLevels(f, st); }   // (THE ARENA'S DICE LEVELS, by stage: js/dicekits.js)
    const one = cardBattleOneHand(), tut = !!(U && U.tut); if (one) { _cb.rob.en.gives = tut; _cbDeckEnergy(_cb.rob, tut ? [] : D.energy); }   // (ONE HAND, as yours; the tutorial's battles keep Instinct's energy)
    _cbPileShuffle(_cb.rob, one && !tut ? D.energy : [], D.tactics); _cbSupplySet(_cb.rob, one || tut ? null : D.energy);   // (ENERGY FROM THE DECK, as yours)
    if (typeof _cbBankGain === "function" && (!one || tut)) _cbBankGain(_cb.rob, typeof ENERGY_BANK !== "undefined" ? ENERGY_BANK.open | 0 : 1, Infinity);   /* (TURN 1, as yours: its bank opens with 1 energy, its first form's element) */   // (its cards, one shuffle; its energy from its forms by turn, in its line's order: js/cardbattle.js ENERGY FROM YOUR FOLLOWERS, 2026-12-25)
    if (U && U.tut && typeof circuitTutorialLessonBegin === "function" && circuitTutorialLessonBegin(def.id)) { _cb.rob.en.hand = []; _cb.rob.en.supply = null; if (_cb.en) { _cb.en.hand = []; _cb.en.supply = null; if (one) { _cb.en.gives = true; if (_cb.en.pool.length) _cbPileShuffle(_cb, [], _cb.tc.pool); const D = typeof circuitTutorialLessonDeck === "function" ? circuitTutorialLessonDeck() : null; if (D) { _cb.en.gives = false; _cbPileShuffle(_cb, D.energy, D.tactics); _cbDeckEnergy(_cb, D.energy); _cb.tc.name = D.deck; } } } }   /* (THE REDESIGN, battle 2: the Crystal's lent teaching deck, dealt by the game's own rule) */   // (THE CIRCUIT'S TUTORIAL: the match's scripted lesson, js/circuittutorial.js; its battles open both banks EMPTY as before, 2026-12-20: battle 1's lessons fill yours themselves, the first energy shooting in as its BASIC ATTACK round ends, which an opening 1 at the cap of 1 would lose)
}
// ── ITS EGG EVOLVES (the owner, 2026-12-06: "one of his eggs evolves mid-fight"; "It spends an energy card": as you evolve yours, by giving up an energy card of its element; FACILITY-CIRCUIT.md §0).
// As its round begins, from the round the tutorial named on (R.evolve.round: the agent's, PROVISIONAL), the first of its eggs still standing (its line's order: the agent's, PROVISIONAL) is given an
// energy card of its form's element, from its hand, else from the energy on it; with none, it waits for a round with one. Said in the log and over it; its form is the robot's own (circuitEggOf).
// THE ENERGY ITS EGG EVOLVES BY, SURE (2026-12-19; ENERGY FROM INSTINCT, 2026-12-20; the agent's, PROVISIONAL): its bank may hold no energy of its egg's element on the round the tutorial's
// lesson shows the egg evolving (its chips' cycle decides). So for a tutorial's line-up alone (R.evolve), one is brought to its bank: one off another of its forms, else one made (the script)
function _ccEvolveCard(R, el) {
    for (const [b, L] of R.en.on) { const j = L.indexOf(el); if (j >= 0) { L.splice(j, 1); if (!L.length) R.en.on.delete(b); R.en.hand.push(el); return true; } }
    R.en.hand.push(el); return true;
}
function _ccEvolve(R) {
    const E = R.evolve; if (!E || E.done || !(_cb.round >= E.round) || typeof circuitRivalEvolve !== "function") return null;
    const a = _ccForms().find(f => f && !f.evolved && f.circuitEggOf && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[f.circuitEggOf]); if (!a) return null;
    const el = EVOLUTIONS[a.circuitEggOf].element, on = R.en.on.get(a) || []; let from = null;
    if (R.en.hand.indexOf(el) < 0 && on.indexOf(el) < 0) _ccEvolveCard(R, el);   // (THE TUTORIAL'S SCRIPT under ONE DECK, 2026-12-19: its egg's card is sure on the round named, whatever the shuffle dealt)
    if (R.en.hand.indexOf(el) >= 0) { R.en.hand.splice(R.en.hand.indexOf(el), 1); from = "hand"; } else if (on.indexOf(el) >= 0) { on.splice(on.indexOf(el), 1); if (!on.length) R.en.on.delete(a); from = "on"; }
    if (!from) return null;
    R.en.used.push(el); const name = typeof _cbLogName === "function" ? _cbLogName(a) : "ITS EGG";
    if (!circuitRivalEvolve(a, a.circuitEggOf)) { R.en.used.pop(); if (from === "hand") R.en.hand.push(el); else { let L = R.en.on.get(a); if (!L) { L = []; R.en.on.set(a, L); } L.push(el); } return null; }
    E.done = { round: _cb.round, form: a.evolved, el, unit: a };
    _cbLogAdd(R.name + " · " + (typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase()) + " ENERGY · " + name + " EVOLVES INTO " + EVOLUTIONS[a.evolved].name, "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y + 0.5, text: "◆ " + (typeof energyLabel === "function" ? energyLabel(el) : el) + " ENERGY", color: typeof circuitColour === "function" ? circuitColour(el) : "#7fd8ff", size: 13, life: 110, vy: -0.03 });
    if (typeof circuitTutorialRobotEvolved === "function") circuitTutorialRobotEvolved(R, a);   // (the Crystal says so: js/circuittutorial.js)
    if (typeof circuitTutorialRobotBeep === "function") circuitTutorialRobotBeep("evolve");   // (and its readout over it: BZZT)
    return a;
}
function circuitCardsEnd() { if (typeof circuitTalkEnd === "function") circuitTalkEnd(); if (typeof circuitTutorialLessonEnd === "function") circuitTutorialLessonEnd(); const R = _ccRob(); if (!R) return; for (const a of _cb.foes || []) if (a) { a._cbModsOn = null; a._cbTeamShield = false; a._cbTeamSoft = 0; a._cbSpare = null; a._cbRoll = 0; a._cbRollN = 0; a._cbDim = null; a._cbRestBy = null; a._cbHitRound = 0; a._ccWhy = null; a._cbFirm = false; a._cbFirmBy = null; } _cb.rob = null; }

// ── ITS ENERGY: on a form, in the hand; paying as yours pays (HAND FIRST, THEN THE RIGHT EDGE, the owner, 2026-12-19, js/cardbattle.js _cbEnPlan: the needed element from the hand if there,
//    else the form's first of it; then the hand, another element's before the form's own; then the form's energy from its first. Before 2026-12-19: its energy first, then the hand) ──
function circuitEnergyOf(a) { const R = _ccRob(); const L = R && R.en.on.get(a); return L && !a.dead ? L.slice() : []; }
// THE BANK PAYS TOO, THE ROBOT'S SIDE (the owner, 2026-12-26: "Stored energy should be able to pay for cards too", then "Close the robot gap next"; docs/DECK-ECONOMY.md 5b): what pays a robot's cost
// from outside the form is its hand's energy and then its bank's, as yours (js/cardbattle.js _cbPool): its forms' attacks, its tactic and TEAM cards, what it saves for, what it puts on a form.
function _ccPoolOf(R) { return typeof cardBattleStoreOn === "function" && cardBattleStoreOn() ? R.en.hand.concat(_cbStoreOf(R)) : R.en.hand; }   // (read only: with no bank it is the hand's own list)
function _ccPoolCut(R, i) { const h = R.en.hand.length; if (i < h) return R.en.hand.splice(i, 1)[0]; const el = _cbStoreOf(R).splice(i - h, 1)[0]; if (typeof cardIceSettle === "function") cardIceSettle(R);   /* (its card ON ICE thaws when its ICE energy leaves its bank, as yours) */ return el; }   // (the pool's i-th taken out, of the hand or of the bank)
function _ccOnN(R, a) { const L = R.en.on.get(a) || []; return typeof habitWorth === "function" ? habitWorth(a, L) : L.length; }   // (what the energy on a form pays for: a MOLLUSK's pearl for 2, js/habits.js)
function _ccPearl(a, n, el) { return typeof habitPearlPays === "function" && !!habitPearlPays(a, n, el ? { el, k: 1 } : null); }
function _ccCan(a, n, el, more) { const R = _ccRob(); if (!R) return false; more = more > 0 ? more : 0; if (!(n > 0)) { n = more; more = 0; } if (!(n > 0)) return true; const on = R.en.on.get(a) || [], all = on.concat(_ccPoolOf(R)); return all.length + (_ccPearl(a, n, el) ? HABIT.pearl - 1 : 0) >= n + more && (!el || _cbEnFind(all, el) >= 0); }   // (more: energy it must have left for another price after this one)
function _ccPay(a, n, el) {   // n energy for a: the paid cards (to the used pile), or null (nothing taken)
    const R = _ccRob(); if (!R || !_ccCan(a, n, el)) return null; const paid = []; if (!(n > 0)) return paid;
    const on = R.en.on.get(a) || [], take = (L, i) => { const e = L.splice(i, 1)[0]; paid.push(e); if (typeof habitHeldSpent === "function") habitHeldSpent(a, e); };
    paid.f = a; const big = _ccPearl(a, n, el); let px = typeof habitPearlAt === "function" ? habitPearlAt(a) : -1; const pearl = px >= 0 ? on[px] : null; if (big) { take(on, px); paid.pearl = pearl; habitPearlSet(a, null); n -= HABIT.pearl - 1; }   // (A MOLLUSK'S PEARL first, for 2; else it goes last, as 1: as yours, js/habits.js)
    if (el && !(big && energyIs(pearl, el))) { const i = _cbEnFind(_ccPoolOf(R), el); if (i >= 0) paid.push(_ccPoolCut(R, i)); else { let j = _cbEnFind(on, el); if (j === px) { const j2 = _cbEnFind(on, el, k => k === px); if (j2 >= 0) j = j2; else { paid.pearl = pearl; habitPearlSet(a, null); } } take(on, j); } }
    while (paid.length < n && _ccPoolOf(R).length) { const i = _ccPoolOf(R).findIndex(e => !energyIs(e, a.element)); paid.push(_ccPoolCut(R, i >= 0 ? i : 0)); }   // (the hand's, then its bank's)
    while (paid.length < n && on.length) { px = !big && pearl ? on.indexOf(pearl) : -1; if (px === 0 && on.length > 1) take(on, 1); else { if (px === 0) { paid.pearl = pearl; habitPearlSet(a, null); } take(on, 0); } }
    if (!on.length) R.en.on.delete(a); for (const e of paid) R.en.used.push(e); return cardPaidNote(R, paid);   // (OPEN CIRCUIT: what it spent this round, in order: js/cardburn.js)
}
// n energy for a from the energy ON it first (PERMAFROST, 2026-12-28: _ccPay takes its hand's and its bank's first, and the bank's ICE energy is what keeps its card on ice); where the form does
// not hold enough, holds a pearl, or lacks the element asked, _ccPay as ever
function _ccPayOn(a, n, el) {
    const R = _ccRob(), on = R ? R.en.on.get(a) : null; if (!R || !(n > 0) || !on || on.length < n || (el && on.indexOf(el) < 0) || (typeof habitPearlAt === "function" && habitPearlAt(a) >= 0)) return _ccPay(a, n, el);
    const paid = []; paid.f = a; if (el) { paid.push(on.splice(on.indexOf(el), 1)[0]); } while (paid.length < n) paid.push(on.shift()); if (typeof habitHeldSpent === "function") for (const e of paid) habitHeldSpent(a, e);
    if (!on.length) R.en.on.delete(a); for (const e of paid) R.en.used.push(e); return cardPaidNote(R, paid);
}
function _ccBack(a, paid) { const R = _ccRob(); if (paid) paid._un = true;   /* (given back: no longer spent) */ if (paid && paid.cap) { paid.cap = false; a._cbCap = (a._cbCap || 0) + 1; } if (!R || !paid || !paid.length) return; let L = R.en.on.get(a); if (!L) { L = []; R.en.on.set(a, L); } for (const e of paid) { const i = R.en.used.lastIndexOf(e); if (i >= 0) R.en.used.splice(i, 1); L.push(e); } if (paid.pearl && typeof habitPearlSet === "function") habitPearlSet(a, paid.pearl); }
function _ccCost(a, id) { const n = typeof tacticCostFor === "function" ? tacticCostFor(id, a.role === "hybrid" ? "brawler" : a.role) : (CARD_CHANCE[id] && CARD_CHANCE[id].cost) || 0; return Math.max(0, cardPackCut(_ccRob(), id, cardThawCut(_ccRob(), id, typeof diceKitCost === "function" ? diceKitCost(a, "chance", id, n) : n)) - (typeof teamworkLess === "function" ? teamworkLess(_ccRob()) : 0)); }   // (MULTIPACK, and back from the ice, as yours: js/cardburn.js)   // (its die's discount as yours: js/dicekits.js)   // (THE CLASS-CARD RULE: free for its class, +1 for another)
function _ccOwn(id) { return typeof tacticNeedsOwn === "function" ? tacticNeedsOwn(id) : null; }

// energy given to one of its forms by a card or a zone (a robot's THERMAL VENT, ION ORB, its Manta Ray's basic hit: js/techsecond.js _tsGive): on that form, as yours is made (js/cardbattle.js _cbEnMake)
function circuitEnergyGive(a, el, n) { const R = _ccRob(); if (!R || !a || a.dead || !_ccMine(a) || !el) return 0; let L = R.en.on.get(a); if (!L) { L = []; R.en.on.set(a, L); } const k = Math.max(0, n | 0); for (let i = 0; i < k; i++) L.push(el); if (k) { const M = R.en.made = R.en.made || {}; M[el] = (M[el] | 0) + k; }   /* (counted as made, not dealt, as yours is) */ if (k && typeof diceKitEnergy === "function") diceKitEnergy(a, el); return k; }

// ── R4 · ITS FORMS' SECONDARIES AND ULTIMATES (2026-12-20; docs/FACILITY-CIRCUIT.md §4) ──
// A form plays its Secondary or its Ultimate as yours does: its cost in energy (js/cardbattle.js cardBattleCost: the costs' table, a Technician's own, RESONANCE's cut), paid as yours (_ccPay: its
// robot's hand first, then the form's own), its Secondary's recharge as yours (js/cardbattle.js _cb.cd, counted down as each round begins), cast from where it stands at its slot (circuitCardsSlot,
// js/cardbattle.js _cbFoeCast) through your followers' own code with the robots' side acting, its +10% a matching energy left on it (js/cardbattle.js cardBattleEnergyBoost), its element counted for its
// Instinct as yours is. Its robot picks it at the round's start, as it picks its cards (_ccPlan). THE AGENT'S, PROVISIONAL (CIRCUIT_CAST): its Ultimate when its shape takes in 2 of yours (all of
// yours, fewer standing), or, a shape with nobody in it by design (JELLY SHIELDS, PROXY SWARM, FORT, a decoy, a zone), when one of yours is within 3 hexes of it; else its Secondary when its shape
// takes in 2 of yours (a spread Secondary: 60% of a basic hit to each, so one alone is less than its basic hit) or 1 (one that is no spread: a Technician's, a GROUND form's), aimed where it takes in
// the most (its prey first on a tie). It casts nothing while its robot saves (CHANNELER off its surge; QUAKE's DUSTJAW short of SINKHOLE's cost). Never cast by a robot: TUNNEL and TUNNEL NETWORK
// (only your followers go through a tunnel: a gap), DUSTJAW's SINKHOLE by this path (QUAKE's own, above).
const CIRCUIT_CAST = { heal: 0.2, healMin: 1, ultMin: 2, moveMin: 2, oneMin: 1, near: 3, never: { tunnel: 1 }, neverUlt: { dustjaw: 1, dustfeeler: 1 }, empty: { self: 1, copies: 1, fort: 1, decoy: 1, wall: 1, area: 1, spot: 1, stones: 1, lane: 1 } };   // (lane: the ACCELERATOR BUG's FAST LANE, friends only)   // (stones: CAPSTONE's RING OF STONES)
function _ccShape(a, kind, id, aim) { if (typeof sideAct !== "function" || typeof cardShapeFor !== "function") return null; try { return sideAct("red", () => cardShapeFor(a, kind, id, aim)); } catch (e) { return null; } }
function _ccTile(c) { const h = cardHex(c[0], c[1]); return { x: h[0], y: h[1], tile: true }; }
// its best aim for that attack from where it stands: { aim, n (yours in its shape), S }; null when it cannot be cast at all
function _ccAim(a, kind, id, prey, yours) {
    const def = typeof cardShapeDef === "function" ? cardShapeDef(a, kind, id) : null; if (!def) return null; const aimK = cardShapeAim(def);
    let list = aimK === "any" ? [null] : [prey].concat(yours.filter(t => t !== prey)).filter(Boolean);
    if (aimK === "tile") { const L = list.map(t => _cbSq(t)); if (CIRCUIT_CAST.empty[def.kind] && prey) { const q = _cbSq(prey); for (const c of cardHexDisc(q[0], q[1], 1.05, true)) L.push(c); const A = _cbSq(a); for (const c of cardHexDisc(A[0], A[1], 1.05, true)) L.push(c); } list = def.kind === "grab" ? list.map(t => Object.assign(_ccTile(_cbSq(t)), { who: t })).filter(t => !(typeof rockHid === "function" && rockHid(t.who))) : L.map(_ccTile); }   // (a zone or a wall: the hexes round its prey and round itself too, for one that must be free)
    let best = null;
    for (const aim of list) {
        if (kind === "move" && aimK !== "any" && !(typeof _cbCanHit === "function" && _cbCanHit(a, aim, kind, id))) continue;
        const S = _ccShape(a, kind, id, aim); if (!S || !S.ok) continue;
        const n = def.kind === "lane" ? (S.friends || []).length : S.mask.filter(u => yours.indexOf(u) >= 0).length;   // (FAST LANE: the way with the most of its friends in it)
        if (!best || n > best.n) best = { aim, n, S, def };
    }
    return best;
}
// the cast it plans for form `a` this round, paid now: { kind, id, aim, cost } on its play (play.cast, play.castPaid), or null
// (EVERY ROBOT A GAME PLAN, 2026-12-20: `must`, one of yours its plan set up this round, a striker after the setter casts only at it; `reach`, a shape with nobody of yours in it by design is
// cast only by a form that cannot strike its prey this round: in reach it strikes)
function _ccCast(R, a, play, prey, yours, kind, must, reach) {
    if (typeof cardBattleCost !== "function" || typeof _cbAllCards !== "function" || !yours.length) return null;
    if (kind === "ult" && CIRCUIT_CAST.neverUlt[a.evolved]) return null;
    const cards = _cbAllCards(a).filter(c => c.kind === kind && !(kind === "move" && (CIRCUIT_CAST.never[c.id] || (typeof _cbCdLeft === "function" && _cbCdLeft(a, c.id) > 0))));
    const near = yours.some(t => typeof _cbHexDist === "function" && _cbHexDist(a, t) <= CIRCUIT_CAST.near);
    let best = null;
    for (const c of cards) {
        const id = kind === "move" ? c.id : null, cost = cardBattleCost(a, kind, id); if (!_ccCan(a, cost, null)) continue;
        const B = _ccAim(a, kind, id, prey, yours); if (!B) continue;
        if (must && (B.aim && !B.aim.tile ? B.aim !== must : B.S.mask.indexOf(must) < 0)) continue;
        // (AN ATTACK THAT HEALS, SEEDFALL and a full SWEET SCENT, 2026-12-29: cast for `healMin` of its own forms in its hexes that lack `heal` of their health, one more for a form that could strike; it takes in none of yours)
        const alt = B.def.alt ? B.def.alt(a) : null; if (alt ? alt.heal : B.def.heal) { const n = _ccForms().filter(b => _cbHurt(b) >= CIRCUIT_CAST.heal && B.S.eff && (b === a || B.S.eff.some(t => { const q = _cbSq(b); return Math.hypot((t.x === undefined ? t[0] : t.x) - q[0], (t.y === undefined ? t[1] : t.y) - q[1]) < 0.3; }))).length; if (n < CIRCUIT_CAST.healMin + (reach ? 1 : 0)) continue; best = { kind, id, aim: B.aim, cost, n: 0 }; break; }   // (healing first)
        const empty = !!CIRCUIT_CAST.empty[B.def.kind] && !B.S.mask.length; if (empty && reach) continue; const need = kind === "ult" ? Math.min(CIRCUIT_CAST.ultMin, yours.length) : typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(a, id) ? Math.min(CIRCUIT_CAST.moveMin, yours.length) : CIRCUIT_CAST.oneMin;
        if (empty ? !near : B.n < need) continue;
        if (!best || B.n > best.n) best = { kind, id, aim: B.aim, cost, n: B.n };
    }
    if (!best) return null;
    const paid = _ccPay(a, best.cost, null); if (!paid) return null; if (kind === "move" && a._cbCap > 0) { a._cbCap--; paid.cap = true; }   // (CAPACITOR's 1 less, spent, as yours)
    play.cast = best; play.castPaid = paid; return best;
}
// ARCHETYPES, ITS AS YOURS (js/cardbattle.js ARCHETYPES, the owner, 2026-12-28 and 29): the seven, each once a round for the robot, a card 1 at most: a form that plays an ATTACK, BLOCK
// or MOVE card and does that action in the same round; a HARVEST, HEAL, STATUS or SUPPLY card (a MOVE card that pushes) that causes its thing. Its cards are told after their work is done, so
// what happens in the same moment as a card is told is taken for that card's doing. A TEAM card of its: nothing. A status put on one of yours or one of yours moved: 1 at most a turn of its
// forms. In place of the element match (the second and each later of an element: gone).
function _ccArc(R) { if (!R.inst.arc) R.inst.arc = _instArcFresh(); return R.inst; }
function circuitArcTick(n, a, k) { const R = _ccRob(); if (R) _instCtxUse(R); circuitInstTick(n, a || _cb.foes.find(_cbFoeOk) || null); if (typeof circuitTalkInst === "function") circuitTalkInst(k);   /* (a robot that explains itself names the archetype, js/circuittalk.js) */ if (k === "variety" && R) _cbLogAdd(R.name + " \u00b7 " + INSTINCT_ARC.bonus.label + " \u00b7 THREE ARCHETYPES IN ONE ROUND \u00b7 +" + n + " INSTINCT", "foe"); }   // (a match paid: its 1, and ONE TICK AN ATTACK OR A CARD marked, js/cardbattle.js)
function circuitInstUntick(n, drop) { const R = _ccRob(); if (!R || !(n > 0)) return; const I = R.inst, P = INSTINCT.perLevel, S = INSTINCT.start, t = Math.max(0, (I.level - S) * P + I.ticks - n); I.level = Math.floor(t / P + 1e-9) + S; I.ticks = Math.max(0, t - (I.level - S) * P); }
function circuitInstAct(a, k) { const R = _ccRob(); if (!R || !a || !k || (typeof instinctOn === "function" && !instinctOn())) return; const I = _ccArc(R); _instArcAct(I, a, k, 1); _instArcSettle(I, circuitArcTick, circuitInstUntick, false); }   // (a form's action: "attack", "block", "move")
// THE NUDGE (the owner, 2026-12-29: "Teach robots to play for archetypes", "A light nudge"): among the cards a form would play anyway, one whose archetype is not paid yet this round first.
// THE CHASE (the same day, the nudge measured and found to change little: "Make them chase archetypes"): a card whose archetype is not paid yet this round is played by any robot, whatever
// its style: the style's own switch for that kind of card (its `gather`, `area`, `pull`, `tidePull`) is taken as on for it; the card's own conditions (who is in its hexes, what its deck
// holds) are as they were. One form a round at most gives up an attack it could have made for such a card (CIRCUIT_CHASE.forms). THE AGENT'S, PROVISIONAL: that 1.
const CIRCUIT_CHASE = { on: true, forms: 1 };
function _ccQuickAct(play) { const C = play && play.act ? CARD_CHANCE[play.act] : null; return !!C && !!C.quick; }   // (the card it will play at its slot is a quick one: its turn is still to plan)
function _ccChase(R, id, reach) { return CIRCUIT_CHASE.on && circuitArcWants(id) && (!reach || (R.chased | 0) < CIRCUIT_CHASE.forms); }   // (may this card be played for its archetype's sake? reach: its form could have attacked)
function circuitArcWants(id) { const R = _ccRob(); if (!R || (typeof instinctOn === "function" && !instinctOn())) return false; const P = (R.inst.arc && R.inst.arc.paid) || {}; return cardArchetypes(id).some(k => !P[k]); }
function circuitArcSort(L, idOf) { if (!L || L.length < 2) return L; const g = idOf || (x => x), yes = [], no = []; for (const x of L) (circuitArcWants(g(x)) ? yes : no).push(x); return yes.concat(no); }   // (a list of cards as it would take them, the unpaid archetypes' first, each part in its own order)
function _ccInstEl(a, el) { }   // (an attack of its forms was counted here, by its element till 2026-12-28, then as the ATTACK cards' action; since 2026-12-29 it is counted as it lands on one of yours, js/cardbattle.js cardBattleHit: "A miss earns nothing either")
// js/cardbattle.js _cbNextFoe, its cast went off (circuitCastOn) or could not (circuitCastOff: its energy back; its turn as usual, with the MODIFY cards it put on, its Mage's basic paid as ever)
function circuitCastOn(a, w) { const R = _ccRob(); if (!R || !w) return; const tool = w.cast === "move" && typeof techSecondIs === "function" && techSecondIs(w.id);   /* (ARCHETYPES: a Technician's tool is no attack) */ if (typeof diceKitActed === "function") { const q = R.plays.get(a); diceKitActed(a, w.cast, (q && q.castPaid) || []); if (_cb.miss && _cb.miss.by === a && _cb.miss.whole) diceKitWasted(a); } R.played.push({ round: _cb.round, id: w.cast === "ult" ? "ultimate" : w.id, form: _cbLogName(a) }); if (!tool) _ccInstEl(a, a.element); }
function circuitCastOff(a, prey, glitch) {
    const R = _ccRob(), play = R && R.plays.get(a); if (!play) return null; _ccBack(a, play.castPaid); play.castPaid = [];
    const can = !glitch && prey && _cbCanHit(a, prey, "basic"); if (!can) { a._cbModsOn = null; return null; }
    if (a.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined") { const p = _ccPay(a, Math.max(0, MAGE_BASIC_COST - (typeof teamworkLess === "function" ? teamworkLess(_ccRob()) : 0)), null); if (!p) return "NO ENERGY"; a._dkPaid = p; }
    _ccInstEl(a, a.element); return null;
}

// ── ITS INSTINCT (as yours: js/cardbattle.js instinctTick; its levels taken at once, by its style) ──
function circuitInstTick(n, at) {
    const R = _ccRob(); if (!R || !(n > 0) || typeof instinctOn !== "function" || !instinctOn()) return; const I = R.inst; I.ticks += n;
    while (I.level < INSTINCT.top && I.ticks >= INSTINCT.perLevel - 1e-9) { I.ticks -= INSTINCT.perLevel; I.level++;   /* (2026-12-19: a level is one more card a round, off the top, as yours; no kind picked) */
        _cbLogAdd(R.name + " · INSTINCT " + I.level + " · DRAWS " + I.level + " A ROUND", "foe"); if (typeof circuitTalkLevel === "function") circuitTalkLevel(I.level);   /* (a robot that explains itself: its catch phrase at each new level, js/circuittalk.js) */ }
    if (I.level >= INSTINCT.top) I.ticks = 0;
    if (at && typeof floatingTexts !== "undefined" && !(typeof cardBattleBigHides === "function" && cardBattleBigHides())) floatingTexts.push({ world: true, x: at.x, y: at.y, text: "+" + n + " INSTINCT", color: "#ff4a5a", size: 11, life: 50, vy: -0.04, inst: true });   // (whole ticks; no words in a zoom, js/cardbattle.js THE WORDS IN A ZOOM, 2026-12-20)
}
// A BLOCKED ATTACK (js/cardbattle.js cardBattleBlockedAttack, the owner, 2026-12-20): a form's attack that one of yours blocks earns the robot no Instinct, as yours: its element's count and its
// MODIFY cards' counts for the round taken back, a level lost if it must be
function circuitBlockedTake(a, ids, landed) {   // (ARCHETYPES: its attack, if a blow of it had landed, and the cards on it counted back; what they earned taken back, a level lost if it must be)
    const R = _ccRob(); if (!R || !a || typeof instinctOn !== "function" || !instinctOn()) return; const I = _ccArc(R);
    if (landed) _instArcAct(I, a, "attack", -1); for (const id of ids || []) _instArcCard(I, a, id, -1); _instArcSettle(I, circuitArcTick, circuitInstUntick, true);
}

function _ccInstCard(a, id) { const R = _ccRob(); if (!R || !a || !CARD_CHANCE[id] || (typeof instinctOn === "function" && !instinctOn())) return; const I = _ccArc(R); if (_instArcCard(I, a, id, 1)) _instArcSettle(I, circuitArcTick, circuitInstUntick, false); }   // (a card a form plays)
function _ccArcRound(R) { R.inst.arc = _instArcFresh(); }   // (its round begins, _ccDraw: its round's count anew)

// ── THE ROUND BEGINS: its draw, then its plan (js/cardbattle.js _cbFoePlan: each form's prey and block roll are made first) ──
function _ccDraw() {
    const R = _ccRob(); if (typeof tourneyRedline === "function") { tourneyRedline(R); tourneySponsorTick(R); }   /* (THE BEGINNER TOURNAMENT: BLAZE burns the top of his own deck; PROMO's next sponsor: js/tournament.js) */ R.round = _cb.round; _ccArcRound(R); R.chased = 0; R.shield = false; for (const a of _cb.foes) if (a) { a._cbTeamShield = false; a._cbTeamSoft = 0; }   // (HOLD THE LINE's shield, and HUDDLE, last till its next round, as yours)
    if (cardBattleOneHand()) { const n = R.tc.dull.length + R.en.dull.length; if (R.opened && n) _cbLogAdd(R.name + " · " + n + (n === 1 ? " CARD" : " CARDS") + " DISCARDED AND REPLACED", "foe"); const fresh = typeof cardBattleRefresh === "function" && cardBattleRefresh(R); R.en.storedNow = 0; { const st = fresh ? 0 : typeof _cbStoreMake === "function" ? _cbStoreMake(R, R.opened ? Math.max(1, R.inst.level) : 0) : 0; if (st) _cbLogAdd(R.name + " \u00b7 STORES " + st + " ENERGY IN ITS BANK", "foe"); }   /* (THE ENERGY BANK AS STORAGE, as yours: room made for its draw) */ _cbOneDraw(R, R, Math.max(1, R.inst.level)); cardPileMark(R); if (fresh && R.en.storedNow) _cbLogAdd(R.name + " \u00b7 STORES " + R.en.storedNow + " ENERGY IN ITS BANK", "foe"); if (typeof _cbStoreBack === "function" && !fresh) _cbStoreBack(R);   /* (A FRESH HAND EVERY ROUND, as yours, the owner, 2026-12-27: its hand's energy to its bank, the rest of its hand back into its deck, its Instinct level drawn; its bank's energy stays there, and pays from there) */ if (typeof tourneySponsorCard === "function") tourneySponsorCard(R); return; }   // (ONE HAND, as yours: five at first, then its Instinct level; no reshuffle)
    const rep = R.opened ? _cbDullFlush(R, true) : 0; if (rep) _cbLogAdd(R.name + " · " + rep + (rep === 1 ? " CARD" : " CARDS") + " DISCARDED AND REPLACED", "foe");   // (THE DISCARD: what it dulled last round, replaced first, with its draw below)
    if (!R.tc.pool.length && R.tc.used.length) { _cbPileShuffle(R, R.en.pool, R.tc.pool.concat(R.tc.used)); R.tc.used = []; R.en.used = []; _cbLogAdd(R.name + " · SHUFFLE", "foe"); }   // (SHUFFLE, as yours: only once its deck is empty, the owner, 2026-12-20, "Only when the deck is empty")
    R.first = !R.opened; R.opened = true; _cbPileDraw(R, rep + Math.max(1, R.inst.level) + (typeof _cbHandRaise === "function" ? _cbHandRaise(R) : 0));   // (its round's draw: its Instinct level, off the top, its first round too: no opening hand since 2026-12-20; THE HAND'S RAISES as yours if it holds one, 2026-12-20, js/cardbattle.js _cbHandRaise. THE DECK HELPER's REFRESH HAND, its, REMOVED 2026-12-20)
}
function _ccHunt(yours) {   // HUNTER's prey: a slowed one of yours, else the one with least health (a tie: the nearer to its forms)
    const slowed = yours.filter(_ccSlow); const L = slowed.length ? slowed : yours;
    return L.slice().sort((p, q) => (p.health - q.health) || (p.maxHealth - q.maxHealth))[0] || null;
}
function _ccQuake(a, yours) {   // QUAKE's prey for its form a: one of yours not slowed (one it can strike this round first, else the nearest), else null (the plan's own)
    const L = yours.filter(t => !_ccSlow(t) && (typeof _cbFoePreyOk !== "function" || _cbFoePreyOk(a, t))); if (!L.length) return null;
    return _ccNear(a, L);
}
// THE ARENA'S STYLES' PREY (2026-12-18): one of yours a form `a` may go for (js/cardbattle.js _cbFoePreyOk), by its style; null: the plan's own
function _ccOk(a, yours) { return yours.filter(t => typeof _cbFoePreyOk !== "function" || _cbFoePreyOk(a, t)); }
function _ccNear(a, L) { const near = t => typeof _cbHexDist === "function" ? _cbHexDist(a, t) : Math.hypot(t.x - a.x, t.y - a.y), can = L.filter(t => typeof _cbCanHit === "function" && _cbCanHit(a, t, "basic")); return (can.length ? can : L).slice().sort((p, q) => (near(p) - near(q)) || (p.health - q.health))[0] || null; }
function _ccPoisoned(t) { return !!t && (t.toxicWeakened > 0 || t.poisoned > 0); }
function _ccHas(t, st) { return st === "poison" ? _ccPoisoned(t) : st === "shred" ? t.defenseShredded > 0 : st === "glitch" ? t.glitched > 0 : st === "slow" ? t.slowed > 0 : st === "burn" ? t.burning > 0 : st === "bleed" ? t.bleeding > 0 : st === "blind" ? t.blinded > 0 : st === "soak" ? t.soaked > 0 : false; }
function _ccAvenge(a, yours) { const t = a._cbHitBy; return t && _ccOk(a, yours).indexOf(t) >= 0 ? t : null; }   // BULWARK: the one that struck it last
function _ccSpread(a, yours) { const L = _ccOk(a, yours).filter(t => !(typeof _cbHasStatus === "function" && _cbHasStatus(t))); return L.length ? _ccNear(a, L) : null; }   // BLIGHT: one with no harmful status
function _ccStrong(a, yours) { const L = _ccOk(a, yours), fresh = L.filter(t => !(t.stunned > 0)); return (fresh.length ? fresh : L).slice().sort((p, q) => ((q.level || 1) - (p.level || 1)) || (q.maxHealth - p.maxHealth))[0] || null; }   // CHANNELER: the strongest not stunned
function _ccGap(t, yours) { let g = Infinity; for (const u of yours) if (u !== t) g = Math.min(g, typeof _cbHexDist === "function" ? _cbHexDist(t, u) : Math.hypot(t.x - u.x, t.y - u.y)); return g; }   // (hexes from t to its nearest ally)
function _ccStray(a, yours) {   // TRICKSTER: the one farthest from its nearest ally (alone: the plan's own)
    const L = _ccOk(a, yours); if (yours.length < 2 || !L.length) return null;
    return L.slice().sort((p, q) => (_ccGap(q, yours) - _ccGap(p, yours)) || (p.health - q.health))[0] || null;
}
function _ccWithin(a, n) { return _ccYours().filter(t => typeof _cbHexDist === "function" && _cbHexDist(a, t) <= n); }
function _ccWashOn(a) { return _ccForms().filter(b => b === a || _cbHexDist(a, b) <= 1); }   // (WASH AWAY's: it and its own side's beside it)
function _ccChewer(a) { return !!a && a.evolved === "grindstone"; }   // (GRIND's: the one that charges in and chews, GRAVEL's GRINDSTONE)
function _ccSinker(a) { return !!a && typeof GROUND_MOVES !== "undefined" && GROUND_MOVES.ult[a.evolved] === "sinkhole" && typeof groundFoeSinkhole === "function"; }   // (a form whose Ultimate is SINKHOLE: DUSTJAW)
function _ccUltCost(a) { const n = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : Infinity; return Math.max(0, (typeof diceKitCost === "function" ? diceKitCost(a, "ult", null, n) : n) - (typeof teamworkLess === "function" ? teamworkLess(_ccRob()) : 0)); }
// ── BURN, AND THE THREE WAYS TO PLAY A FIRE CARD, ITS AS YOURS (the owner, 2026-12-26: "build Fire", "with the enemy robots following the same rules"; js/cardburn.js) ──
// Which way it plays one (THE AGENT'S, PROVISIONAL): OVERLOADED when it can pay the full price and its hit is likely (CIRCUIT_PLAN.modP, as for a dear card), else NORMAL; CHEAP when that is all it
// can pay for. A way of _ccCan't-pay is null. FEED THE FIRE burns a Fire card it could not play this round anyway, else a spare fire energy, else any card it could not play (_ccFeedPick; none:
// not played). NOTHING LEFT TO LOSE only at +20% or better, its own burn counted, as yours is.
// A TOXIC card (2026-12-26, "build Toxic"): REFILL when it can pay the 1 more and its own deck runs low (CIRCUIT_PLAN.refillAt), else NORMAL.
function _ccWay(id, hp, afford) { if (cardHereOut(_ccRob(), id)) return afford(id) >= 0 ? "here" : null;   /* (NEVER HERE: out of its discard pile) */ const W = typeof cardWays === "function" ? cardWays(id) : null; if (afford(id) >= 0) return W && W.over && hp >= CIRCUIT_PLAN.modP ? "over" : W && W.refill && _cbPileLeft(_ccRob()) <= CIRCUIT_PLAN.refillAt && afford(id, "refill") >= 0 ? "refill" : ""; return W && W.cheap && afford(id, "cheap") >= 0 ? "cheap" : null; }
function _ccWayPay(a, id, way) { return _ccPay(a, cardWayCost(way, _ccCost(a, id)), _ccOwn(id)); }
function _ccFeedPick(R, id, n, keep, forms) {   // the card FEED THE FIRE burns: { kind, id, fire }, or null
    const left = _ccPoolOf(R).length - n, dead = R.tc.hand.filter(x => x !== id && _ccPrice(x, forms) - (typeof cardWays === "function" && cardWays(x) && cardWays(x).cheap ? 1 : 0) > left), f = dead.find(x => cardIsFire("chance", x));
    if (CARD_CHANCE[id].toPile) return dead.length ? { kind: "chance", id: dead[0], fire: false, pile: true } : null;   // (HURL: a card it cannot pay for, discarded)
    if (f) return { kind: "chance", id: f, fire: true }; if (R.en.hand.filter(el => el === "fire").length >= n + keep + 1) return { kind: "energy", id: "fire", fire: true };
    return dead.length ? { kind: "chance", id: dead[0], fire: false } : null;
}
function _ccMult(R, C, a) { return C.ram ? forgeRamMult(C, a) : C.feed ? 1 + C.feed[0] : C.pedal ? 1 + C.pedal * Math.max(0, cardFreeHand(R).length - 1 + R.en.hand.length) : C.pyre ? 1 + Math.min(C.pyreMax, C.pyre * cardBurned(R)) : C.expire ? 1 + Math.min(C.expireMax, C.expire * cardDiscardN(_cb)) : C.full ? 1 + Math.min(C.fullMax, C.full * cardFullN(R)) : C.chain ? 1 + Math.min(C.chainMax, C.chain * cardRound(R).length) : C.iced ? 1 + Math.min(C.icedMax, C.iced * cardIceWaited(R)) : C.snow ? 1 + Math.min(C.snowMax, C.snow * (R.tc.iced | 0)) : C.egg ? 1 + Math.min(C.eggMax, C.egg * _ccEggN(R)) : C.gold ? 1 + Math.min(C.goldMax, C.gold * cardDugN(R)) : C.haul ? 1 + Math.min(C.haulMax, C.haul * cardDiscardN(R)) : C.petal ? 1 + Math.min(C.petalMax, C.petal * cardHomeN(R)) : C.bitter ? (a ? cardBitterMult(C, a) : 1) : C.bottom && cardDeckEmpty(R) ? C.bottom : C.bulk ? 1 + Math.min(C.bulkMax, C.bulk * (cardD8N(R) + 1)) : C.luck ? (C.luck[0] + C.luck[1]) / 2 : C.here && R.tc.here && R.tc.here.some(id => CARD_CHANCE[id] === C) ? C.here.mult : C.mult || 1; }   // (what a MODIFY card's hit is worth, to put the best first)
function _ccEggN(R) { return (R.tc.saved | 0) + (R.tc.saveAt === _cwRoundKey() ? 0 : 1); }   // (NEST EGG: what it will have saved as it lands: the egg itself is paid for, so this round saves one)
function _ccUse(id, way, a, paid) { const R = _ccRob(), i = R.tc.hand.indexOf(id); if (i < 0) return false; if (way !== "here" && cardHereOnly(R, id)) way = "here"; R.tc.hand.splice(i, 1); if (way === "here") cardHereSpent(R, id); const c = cardRoundAdd(R, id, 0); cardRoundPlayed(R, c, a || null, CARD_CHANCE[id], paid); c.way = way || "";   /* (how it was played, as yours keeps it: FIRE's job, js/combos.js) */   /* (SAVE, WARRANTY: who played it and what it cost) */ if (cardPlayBurns(id, way)) cardBurnAdd(R, id); else if (way === "refill") cardRefillIn(R, id); else R.tc.used.push(id); if (typeof reorderBack === "function") reorderBack(R, c);   /* (REORDER: js/companycards.js) */ if (typeof _cbMarketUse === "function" && typeof marketTacticKey === "function") { try { _cbMarketUse(marketTacticKey(id), 1); } catch (e) {} } return true; }
function _ccTell(a, id, what, C1) { const R = _ccRob(), C = CARD_CHANCE[id]; if (typeof circuitTalkCard === "function") circuitTalkCard(a, id, what);   /* (THE ROBOTS ABOVE THE CARRIERS EXPLAIN THEMSELVES, js/circuittalk.js: its card, said) */ R.played.push({ round: _cb.round, id, form: a ? _cbLogName(a) : null }); _cbLogAdd(R.name + " · " + C.name + (a ? " · " + _cbLogName(a) : "") + (what ? " · " + what : ""), "foe"); if (typeof cardBattleTacticPop === "function" && a) cardBattleTacticPop(a, id, true); if (typeof cardPlayed === "function") cardPlayed(id, "foe", a); if (typeof teamworkTold === "function") { if (R.twPlan) R.twPlan.push([a, id, C1]); else teamworkTold(R, id, a, C1); } }   // (TEAMWORK: its cards counted as they are shown; one shown as it plans, once its plan is made)
function circuitCardsPlan() { const R1 = _ccRob(); if (R1) R1.twPlan = []; try { _ccPlan(); } finally { if (R1) { const L = R1.twPlan; R1.twPlan = null; if (L && typeof teamworkTold === "function") for (const [a, id, C] of L) teamworkTold(R1, id, a, C); } } const R = _ccRob(); if (R) { if (R.aside) { for (const id of R.aside) R.tc.hand.push(id); R.aside = null; } cardHereBack(R); } if (typeof freezeRob === "function") freezeRob();   /* (FREEZE, js/freeze.js: what its ICE forms keep for later) */ _ccDull(); }   /* (R.aside: its SETUP cards, out of its plan: js/setupphase.js) */   // (what it did not play out of its discard pile goes back)
// NEVER HERE AND TRADE, ITS AS YOURS (2026-12-27, "Build"; WHICH AND WHEN THE AGENT'S, PROVISIONAL): as it plans, every ELSEWHERE card of its pile it could play stands with its hand (one it holds already does not,
// but DEJA VU, better from there), and the first it plays sends the others back: one a round, as yours. A DEJA VU of its hand it throws away on purpose, to play it out of the pile a round later (_ccDull)
function _ccHereUp(R, setup) { for (const id of cardHereList(R)) if (!(typeof cardSetupOn === "function" && cardSetupOn()) || cardSetupCard(CARD_CHANCE[id]) === !!setup) if (R.tc.hand.indexOf(id) < 0 || CARD_CHANCE[id].here) cardHereUp(R, id); }
// its TRADE: the dearest card it cannot pay for goes for an energy of the element most of its forms are; else, with energy to spare, an energy for the dearest card of its pile it could play
function _ccTradePick(R, forms, not) {
    const old = cardPileOld(R), hand = cardFreeHand(R, not), cost = id => _ccPrice(id, forms), n = _cwTally(forms.map(a => a.element)), main = Object.keys(n).sort((p, q) => n[q] - n[p])[0];
    const dead = hand.filter(id => !CARD_CHANCE[id].team && cost(id) > _ccPoolOf(R).length).sort((p, q) => cost(q) - cost(p))[0], en = old.filter(c => c[0] === "energy").sort((p, q) => (q[1] === main) - (p[1] === main))[0];
    if (dead && en) return { give: { kind: "tactic", id: dead }, got: { kind: "energy", id: en[1] } };
    const spare = R.en.hand.length >= 4 ? R.en.hand.slice().sort((p, q) => (p === main) - (q === main))[0] : null, back = old.filter(c => c[0] === "tactic" && !CARD_CHANCE[c[1]].here && !CARD_CHANCE[c[1]].team && cost(c[1]) < _ccPoolOf(R).length).sort((p, q) => cost(q[1]) - cost(p[1]))[0];
    return spare && back ? { give: { kind: "energy", id: spare }, got: { kind: "tactic", id: back[1] } } : null;
}
function _ccTrade(R, forms) { const t = _ccTradePick(R, forms, null); if (!t || !cardTradeDo(R, t.give, t.got)) return false; _cbLogAdd(R.name + " \u00b7 TRADES " + _cbDullName(t.give.kind, t.give.id) + " FOR " + _cbDullName(t.got.kind, t.got.id) + " FROM ITS DISCARD PILE", "foe"); return true; }
// THE TRICKSTER's SWAP: a form about to slip away hurt, whose nearest friend within 3 hexes is in better health: they trade places. PHASE SWAP: two of yours within 4 hexes, by a form that cannot strike,
// while a friend acts after it (both take a quarter more that round)
function _ccSwapWith(a, forms, r) { const L = forms.filter(b => b !== a && _cbHexDist(a, b) <= r).sort((p, q) => _cbHexDist(a, p) - _cbHexDist(a, q)), b = L[0]; return b && b.health / b.maxHealth > a.health / a.maxHealth + 0.2 ? b : null; }
function _ccSwapOut(R, a, play, forms) {
    const C = CARD_CHANCE.swap; if (!R.P.pull || !_ccCanCard(R, a, "swap") || !_ccSwapWith(a, forms, C.swap)) return false; const paid = _ccPay(a, _ccCost(a, "swap"), _ccOwn("swap")); if (!paid) return false;
    _ccUse("swap", "", a, paid); play.act = "swap"; play.paid = paid; play.why = null; _ccTrade(R, forms); return true;
}
// Committed cards for the face-down reveal (owner, 2026-12-22, js/cardbattle.js CB_READ): planned
// ACTION/MODIFY cards per form, plus a TEAM card already played this round (anchored to its first
// standing form). Presentation only; identities stay internal until each caption reveals them.
function circuitCardsCommitted() { const R = _ccRob(), out = []; if (!R || !circuitCardsOn()) return out;
    for (const p of (R.played || [])) if (p.round === _cb.round && CARD_CHANCE[p.id] && CARD_CHANCE[p.id].team) { const a = _ccForms()[0]; if (a) out.push({ u: a, id: p.id }); }
    if (R.plays) for (const [a, play] of R.plays) { if (!a || !play) continue;
        if (play.act) out.push({ u: a, id: play.act });
        if (play.jab) out.push({ u: a, id: "jab" }); for (const id of play.guards || (play.guard ? [play.guard] : [])) out.push({ u: a, id });
        for (const m of (play.mods || [])) out.push({ u: a, id: m.id }); }
    return out; }
function _ccPayable(id, forms) {   // could any of its standing forms pay for this tactic card now? (THE DISCARD, its: the owner, 2026-12-19; who may play it is not asked)
    const R = _ccRob(), C = CARD_CHANCE[id]; if (!R || !C) return true;
    if (C.team) { const n = cardTeamCost(R, id); return _ccPoolOf(R).length >= n && (!C.teamEl || _ccPoolOf(R).indexOf(C.teamEl) >= 0); }   // (a TEAM card: paid from its hand alone)
    const W = typeof cardWays === "function" ? cardWays(id) : null; return forms.some(a => _ccCan(a, _ccCost(a, id), _ccOwn(id)) || (!!W && W.cheap && _ccCan(a, cardWayCost("cheap", _ccCost(a, id)), _ccOwn(id))));   // (or CHEAP: js/cardburn.js)
}
function _ccPrice(id, forms) {   // the least any of its forms would pay for it (the class-card rule), its team cost for a TEAM card
    const C = CARD_CHANCE[id]; if (C && C.team) return cardTeamCost(_ccRob(), id);
    let n = Infinity; for (const a of forms) n = Math.min(n, _ccCost(a, id)); return n;
}
function _ccDull() {   // its plan made: at most one tactic card dulled to go at its next round (_ccDraw): the dearest it cannot pay for now (the first on a tie), else, its hand full and no card played, the one it has held longest (_ccStuck)
    const R = _ccRob(); if (!R || !circuitCardsOn()) return 0;
    { const S = typeof circuitTutorialRobotScript === "function" ? circuitTutorialRobotScript(R) : null; if (S && S.calm) return 0; }   // (battle 1's Carrier, calm while the Crystal teaches: it touches no card)
    const forms = _ccForms(); if (!forms.length) return 0; let pick = null, best = -1;
    { const d = R.tc.hand.find(id => CARD_CHANCE[id].here && cardIsHere(id)); if (d && !cardHereList(R).some(id => CARD_CHANCE[id].here)) { R.tc.hand.splice(R.tc.hand.indexOf(d), 1); R.tc.dull.push(d); _cbLogAdd(R.name + " \u00b7 DISCARDS " + CARD_CHANCE[d].name + " \u00b7 IT WILL BE BACK", "foe"); R.dullAt = { at: _cbF(), name: CARD_CHANCE[d].name }; return 1; } }   // (DEJA VU, on purpose: _ccHereUp)
    const room = (cardBattleOneHand() ? _cbPileHandN(R) : R.tc.hand.length) < _cbHandMax(R), waits = id => (room && CARD_CHANCE[id].recycle > 0 && !!CARD_CHANCE[id].now) || CARD_CHANCE[id].cave > 0 || CARD_CHANCE[id].slide > 0 || CARD_CHANCE[id].haul > 0 || CARD_CHANCE[id].petal > 0 || CARD_CHANCE[id].ram > 0 || CARD_CHANCE[id].shrap > 0 || (CARD_CHANCE[id].truck > 0 && _cbPileLeft(R) > CARD_CHANCE[id].dumpOwn * 2) || !!CARD_CHANCE[id].iceNeed;   /* (PERMAFROST is never dulled as too dear, 2026-12-28: it waits for a block and a card on its ice, back into its deck with the hand; over whole battles on its own deck it was thrown away each time it was drawn and never played) */   // (CAVE-IN, LANDSLIDE and HEAVY LOAD are never dulled, nor DUMP TRUCK while its deck is deep: back into its deck for a round with more energy, or a bigger pile. SPRING TIDE waits for its energy and its time, while the hand has room for the next draw)
    // A FRESH HAND EVERY ROUND (2026-12-28): its hand goes back into its deck at the round's end, so a card it cannot pay for now is not thrown away: it comes back in a round with more energy.
    // (Till then a robot dulled one such card a round into its discard pile for good, which helped it only when a dulled card was replaced: before the fresh hand, 2026-12-27.)
    if (typeof cardBattleRefresh === "function" && cardBattleRefresh(R)) return 0;
    for (const id of R.tc.hand) if (!waits(id) && !_ccPayable(id, forms)) { const n = _ccPrice(id, forms); if (n > best) { best = n; pick = id; } }
    const stuck = pick === null; if (stuck) pick = _ccStuck(R); if (pick === null) return 0;
    /* (THE DECK HELPER's REFRESH HAND, its, when two or more cards were too dear, REMOVED 2026-12-20 with yours: the one too-dear card dulled, as before it) */
    R.tc.hand.splice(R.tc.hand.indexOf(pick), 1); R.tc.dull.push(pick);
    _cbLogAdd(R.name + " · DISCARDS " + CARD_CHANCE[pick].name + (stuck ? " · NO USE FOR IT" : " · IT CANNOT PAY FOR IT"), "foe");
    R.dullAt = { at: _cbF(), name: CARD_CHANCE[pick].name };   // (THE DISCARD, SEEN: a float over the robot's card, js/cardfan.js _cfRobPlate)
    return 1;
}

// A STUCK HAND (the owner, 2026-12-25: "Yes", asked whether a robot with a full hand also throws away a card it could not use that round): its hand at its most (its Instinct level: one card at level 1)
// and no card played this round, the one it has held longest goes, so its next draw has room. A CHANNELER saving on purpose keeps its hand, and so does one whose forms all rest (OVERCHARGE: no plan). (It sat on one BACKLASH a whole battle when nobody struck it.)
function _ccStuck(R) {
    if (!R.tc.hand.length || (cardBattleOneHand() ? _cbPileHandN(R) : R.tc.hand.length) < _cbHandMax(R) || !R.plan || R.plan.saving || circuitCardsCommitted().length) return null;
    return R.tc.hand.find(id => !CARD_CHANCE[id].haul && !CARD_CHANCE[id].petal && !CARD_CHANCE[id].slide) || null;   // (HEAVY PETAL, HEAVY LOAD and LANDSLIDE wait for a bigger pile, 2026-12-27)
}

// ── EVERY ROBOT A GAME PLAN (the owner, 2026-12-20: "Can you go through each of these different types of gameplay and make sure that each of the opposing robots have a game plan and can plan
//    out moves and work within the confines of the strategy?"; then "Go ahead with both": BRAK's ADOBE herds with its BOULDER, the TRICKSTER slips away on its forms' own MOVE). §2.8, "As built" ──
// Once a round at its plan step (never per frame) the robot makes ONE PLAN for the round (_ccRoundPlan), shared by every style:
//   THE ORDER   its forms in the order they will act: the battle's own, BY SPEED, the fastest first (the robot picks no order, as you pick none; a tie is the battle's coin flip at END TURN)
//   THE FOCUS   whom its style goes for this round, and each form's prey (the focus where that form may go for it, else its style's own pick for it)
//   THE ROLES   a SETTER (a slow, a mark, a pull, a poison) and the STRIKERS that cash in; a BLOCKER, a HOLDER, a SAVER, a form that slips away; and the REASON for each that holds, saves or blocks
//   THE ORDER RULE  a payoff counts on a setup only when its setter acts before it (strictly faster: across a tie it cannot know); the setter is the first form, in that order, able to set up, so the forms after it cash in
//               and the ones before it strike plainly (MARK only by a form with a striker after it; SHATTER counted on HUNTER's slow only after its setter)
//   THE WORTH   a cast, a card or a walk is weighed by _ccHitP: ACCURACY on a single-target attack, times INTELLIGENCE on one of yours likely to move (one held by no status that can strike none
//               of its forms from where it stands); a MODIFY card that costs 2 or more goes only on a hit at CIRCUIT_PLAN.modP or better; a style's status first on one without it; RAW POWER never
//               with a status card on the same hit (it would cancel it); no push card on one it pulled this round
//   ITS BLOCKS  by its plan, never by the dice (it was a roll by class): a form under CIRCUIT_PLAN.hurt of its health that one of yours can come at this round and that cannot strike its prey
//               blocks (HURT · BLOCKS); VANGUARD never; BULWARK's most hurt form, below; the TRICKSTER slips away instead
// NOT WEIGHED: your COVER (it is placed after the robot plans: weighing it would be reading your plan). EVERY RULE AND NUMBER HERE THE AGENT'S, PROVISIONAL.
const CIRCUIT_PLAN = { modP: 0.6, hurt: 0.5, saveMax: 3, refillAt: 10, tideAt: 4, eggAt: 1.5, pedalAt: 3 };   // (pedalAt: PEDAL DOWN with this many other cards in its hand, or more)   // (eggAt: NEST EGG at +50% or better)   // (refillAt: a robot plays a Toxic card as REFILL with this many cards or fewer left in its deck, and SPRING TIDE; tideAt: SPRING TIDE by a form that could strike)
function _ccSlow(t) { return !!t && t.slowed > 0 && !(t.slowFactor >= 1); }
function _ccHeld(t) { return _ccSlow(t) || !!t._tsRoot || t.stunned > 0 || !!t.frozen || t.asleep > 0; }
function _ccMoves(t, forms) { return !_ccHeld(t) && !forms.some(b => _cbCanHit(t, b, "basic")); }   // (one of yours likely to move this round)
function _ccHitP(a, t, forms, kind, id) {   // the chance its attack lands on t, by your rules' rolls
    if (a._cbSteady) return 1;   // (STEADY: it cannot miss)
    const single = typeof cardBattleSingle === "function" && cardBattleSingle(a, kind || "basic", id || null); let p = 1; if (single && typeof cardBattleAcc === "function") p *= cardBattleAcc(a);
    if (single) p = Math.max(0, p - (typeof cardHazeCut === "function" ? cardHazeCut() : 0) - (typeof gearHideCut === "function" ? gearHideCut(t) : 0));   // (SMOKE BOMB; HARD TO FIND, on one of yours that moved)
    if (_ccMoves(t, forms || _ccForms()) && typeof cardBattleIntel === "function") p *= cardBattleIntel(a); return p;
}
function _ccThreat(a, yours) { return yours.some(t => _cbCanHit(t, a, "basic") || _cbHexDist(t, a) <= (typeof _cbTiles === "function" ? _cbTiles(t) || 0 : 2) + Math.max(1, Math.floor(_cbReach(t, a, "basic") + 0.05))); }   // (one of yours can come at it this round)
function _ccBest(a, L, forms, key) { return L.slice().sort((p, q) => (key(p) - key(q)) || (_ccHitP(a, q, forms) - _ccHitP(a, p, forms)) || (p.health - q.health))[0] || null; }
function _ccCanCard(R, a, id) { return R.tc.hand.indexOf(id) >= 0 && _ccCan(a, _ccCost(a, id), _ccOwn(id)); }
function _ccSpeed(a) {   // (and where a card it played in SETUP puts it: HAIR TRIGGER first, LATE BLOOM last, PACE TRADE in the other's place)
    for (const [p, q, s] of (_cb.pace || [])) if (s && (a === p || a === q)) { a = a === p ? q : p; break; }
    return (typeof cardBattleSpeedOf === "function" ? cardBattleSpeedOf(a) : 0) + (a._cbHairR > 0 && a._cbHairR === _cb.round ? 1e3 : a._cbLateR > 0 && a._cbLateR === _cb.round ? -1e3 : 0);
}
// VOID PULL's pull, foreseen: does pulling t `n` hexes toward a leave it no nearer its friends? (straight toward a, stopping a hex short)
function _ccPullGain(a, t, yours, n) {
    if (typeof equipSubclassOf === "function" && equipSubclassOf(t) === "golem") { n = Math.max(1, Math.ceil(n - 1e-6)) - 1; if (!(n > 0)) return false; }   // (a GOLEM is pulled 1 hex less, SETTLED WEIGHT: js/cardbattle.js _cbSettled)
    const q = _cbSq(t), s = _cbSq(a), d = Math.hypot(s[0] - q[0], s[1] - q[1]); if (!(d > 1.05)) return false; const k = Math.min(n, d - 1) / d, p = [q[0] + (s[0] - q[0]) * k, q[1] + (s[1] - q[1]) * k];
    let g0 = Infinity, g1 = Infinity; for (const u of yours) if (u !== t) { const w = _cbSq(u); g0 = Math.min(g0, Math.hypot(w[0] - q[0], w[1] - q[1])); g1 = Math.min(g1, Math.hypot(w[0] - p[0], w[1] - p[1])); }
    return g1 >= g0 - 1e-6;
}
function _ccOutlier(yours) {   // QUAKE's herding: the one of yours farthest from the middle of the others
    let best = null, bd = -1; for (const t of yours) { const O = yours.filter(u => u !== t); if (!O.length) continue; const q = _cbSq(t); let mx = 0, my = 0; for (const u of O) { const w = _cbSq(u); mx += w[0]; my += w[1]; } const d = Math.hypot(q[0] - mx / O.length, q[1] - my / O.length); if (d > bd) { bd = d; best = t; } }
    return best;
}
function _ccSaveIn(R, B) {   // CHANNELER: the rounds it reckons till its surge (shown on its forms' turns: SAVING · SURGE IN n)
    const need = _ccUltCost(B), have = _ccOnN(R, B) + _ccPoolOf(R).length, left = CIRCUIT_PLAN.saveMax - (_cb.round - R.save.since);
    return Math.max(1, Math.min(left, Number.isFinite(need) ? Math.ceil(Math.max(0, need - have) / Math.max(0.5, R.inst.level * 0.5)) : left));
}
function _ccRoundPlan(R, forms, yours) {
    const P = R.P, ok = a => _ccOk(a, yours), okT = (a, t) => !!t && ok(a).indexOf(t) >= 0;
    const order = forms.slice().sort((p, q) => _ccSpeed(q) - _ccSpeed(p));
    const N = { round: _cb.round, order, slot: new Map(order.map((a, i) => [a, i])), focus: null, prey: new Map(), why: new Map(), block: new Set(), hold: new Set(), retreat: new Set(), noCast: new Set(), freeOnly: new Set(), claimed: new Set(), setter: null, slowOn: null, pulled: null, dragged: null, herd: null, chewer: null, saving: false, surge: false };
    const sp = a => Math.round(_ccSpeed(a) * 1e6) / 1e6; N.before = (s, a) => sp(s) > sp(a);   // (strictly faster: a tie is the battle's coin flip at END TURN, which the robot cannot know, so it counts on no setup across a tie)
    if (!R.home) R.home = new Map(); for (const a of forms) if (!R.home.has(a)) { const q = _cbSq(a); R.home.set(a, cardHex(q[0], q[1])); }   // (BULWARK's line: the hex each form began on)
    const nearest = t => Math.min(...forms.map(a => _cbHexDist(a, t)));
    if (P.prey === "nearest") {   // VANGUARD: all on the nearest
        N.focus = _ccBest(order[0], yours.filter(t => forms.some(a => okT(a, t))), forms, nearest);
        for (const a of forms) N.prey.set(a, okT(a, N.focus) ? N.focus : _ccBest(a, ok(a), forms, t => _cbHexDist(a, t)));
    } else if (P.prey === "grind") {   // GRIND: GRINDSTONE at the nearest of yours to it, the others on the same one
        const G = N.chewer = forms.find(_ccChewer) || null, lead = G || order[0];
        N.focus = _ccBest(lead, ok(lead), forms, t => _cbHexDist(lead, t));
        for (const a of forms) N.prey.set(a, okT(a, N.focus) ? N.focus : _ccBest(a, ok(a), forms, t => _cbHexDist(a, t)));
    } else if (P.prey === "wound") {   // COLLECTOR's fast game: its Brawler at the nearest of yours to it, the others at one BLEEDING, else the same one
        const lead = forms.find(a => a.role === "brawler") || order[0], cut = yours.filter(t => t.bleeding > 0);
        N.focus = _ccBest(lead, ok(lead), forms, t => _cbHexDist(lead, t));
        for (const a of forms) { const L = a === lead ? [] : ok(a).filter(t => cut.indexOf(t) >= 0), now = L.filter(t => _cbCanHit(a, t, "basic")); N.prey.set(a, L.length ? _ccBest(a, now.length ? now : L, forms, t => t.health) : okT(a, N.focus) ? N.focus : _ccBest(a, ok(a), forms, t => _cbHexDist(a, t))); }
    } else if (P.prey === "trap") {   // SNARE: whoever is on the hook, the weakest of them; with none, the first of his that can drag one of yours over a wire does (its CHAIN HOOK or TONGUE GRAB), the rest on that one; else the nearest
        const stuck = yours.filter(t => t._tsRoot); if (stuck.length) N.focus = _ccBest(order[0], stuck, forms, t => t.health);
        else if (typeof snareDrag === "function") for (const a of order) { const id = (_cbAllCards(a).find(c => c.kind === "move") || {}).id; if (!id || _cbCdLeft(a, id) > 0 || !_ccCan(a, cardBattleCost(a, "move", id), null)) continue; const L = ok(a).filter(t => snareDrag(a, t) > 0); if (!L.length) continue; N.setter = a; N.focus = N.dragged = _ccBest(a, L, forms, t => t.health); N.why.set(a, null); break; }
        if (!N.focus) N.focus = _ccBest(order[0], yours.filter(t => forms.some(a => okT(a, t))), forms, nearest);
        for (const a of forms) N.prey.set(a, okT(a, N.focus) ? N.focus : _ccBest(a, ok(a), forms, t => _cbHexDist(a, t)));
    } else if (P.prey === "hunt") {   // HUNTER: slows first (its setter), then all on the slowed one or the weakest
        const slowed = yours.filter(_ccSlow);
        if (slowed.length) N.focus = _ccBest(order[0], slowed, forms, t => t.health);
        else if (P.setSlow) for (const a of order) { if (!_ccCanCard(R, a, "pierce")) continue; const L = ok(a).filter(t => _cbCanHit(a, t, "basic")); if (!L.length) continue; N.setter = a; N.focus = N.slowOn = _ccBest(a, L, forms, t => t.health); break; }
        if (!N.focus) N.focus = _ccBest(order[0], yours, forms, t => t.health);
        for (const a of forms) N.prey.set(a, okT(a, N.focus) ? N.focus : _ccHunt(ok(a)));
    } else if (P.prey === "avenge") {   // BULWARK: back at the one that struck it, else the nearest of yours to its line; its most hurt form blocks while threatened
        N.focus = _ccBest(order[0], yours, forms, nearest);
        // (the one that struck it if it can strike that one now; else one of yours it can strike now, the weakest; else the one that struck it, else the focus, to walk at: until 2026-12-28 a form whose striker was out
        // of reach held its line with another of yours beside it)
        for (const a of forms) { const v = _ccAvenge(a, yours), hit = t => _cbCanHit(a, t, "basic"); N.prey.set(a, (v && hit(v) ? v : _ccBest(a, ok(a).filter(hit), forms, t => t.health)) || v || (okT(a, N.focus) ? N.focus : null)); }
        if (P.hurtBlocks) { const hurt = forms.length < 2 ? null : forms.filter(a => a.maxHealth > 0 && a.health < a.maxHealth * P.hurtBlocks && !cardBattleBlockTired(a) && _cbFoeBlockP(a) > 0 && _ccThreat(a, yours)).sort((p, q) => p.health / p.maxHealth - q.health / q.maxHealth)[0];
            if (hurt) { N.block.add(hurt); N.why.set(hurt, "HURT · BLOCKS"); }
            else if (P.guards) { const near = a => yours.filter(t => _ccThreat(a, [t])).length, g = forms.filter(a => !cardBattleBlockTired(a) && _cbFoeBlockP(a) > 0 && _ccGuardPick(R, a, yours).length && ((forms.length > 1 && near(a) >= 2) || (near(a) && !(N.prey.get(a) && _cbCanHit(a, N.prey.get(a), "basic"))))).sort((p, q) => near(q) - near(p) || p.health / p.maxHealth - q.health / q.maxHealth)[0];
                if (g) { N.block.add(g); N.why.set(g, "ON GUARD · BLOCKS"); } } }
        if (typeof comboGuard === "function") { const g = comboGuard(N, forms, yours); if (g) { N.block.add(g); N.why.set(g, "ON GUARD · BLOCKS"); } }   // (STONEWALL, CORE's job: js/combos.js)
        N.line = P.line; _ccLineUp(R, N, forms, yours);
    } else if (P.prey === "spread") {   // BLIGHT: one status per one of yours this round, across its forms; then the weakest
        for (const a of order) { const L = ok(a).filter(t => !_cbHasStatus(t) && !N.claimed.has(t)); let t = L.length ? _ccNear(a, L) : null;
            if (t && _cbCanHit(a, t, "basic")) N.claimed.add(t); else if (!t) t = _ccBest(a, ok(a), forms, u => u.health / (u.maxHealth || 1)); N.prey.set(a, t); }
        N.focus = N.prey.get(order[0]) || null;
    } else if (P.prey === "strong") {   // CHANNELER: saves on its battery, then the surge; the strongest of yours first
        N.focus = _ccStrong(order[0], yours); for (const a of forms) N.prey.set(a, _ccStrong(a, yours));
        if (P.surge) {
            const ratio = a => _ccOnN(R, a) / Math.max(1, _ccUltCost(a));
            if (!R.save || forms.indexOf(R.save.form) < 0) R.save = { form: forms.slice().sort((p, q) => (ratio(q) - ratio(p)) || (_ccUltCost(p) - _ccUltCost(q)))[0], since: R.save ? R.save.since : _cb.round };
            const B = R.save.form, need = _ccUltCost(B), have = _ccOnN(R, B) + _ccPoolOf(R).length;
            N.surge = have >= need || _cb.round - R.save.since >= CIRCUIT_PLAN.saveMax; N.saving = !N.surge;
            if (N.surge) { R.save.since = _cb.round + 1; R.surges = (R.surges || []).concat(_cb.round).slice(-12); }   // (R.surges: the rounds it surged, the last twelve: the tests read them)
            else { const w = "SAVING · SURGE IN " + _ccSaveIn(R, B); for (const a of forms) { N.noCast.add(a); N.why.set(a, w); if (a.role === "sniper" && (a === B || _ccPoolOf(R).length)) N.hold.add(a); } }   // (a Mage pays for its basic hit from the hand first: it holds, the energy saved)
        }
    } else if (P.prey === "stray") {   // TRICKSTER: the straggler, pulled away by the first form that can, struck after; a hurt form slips away
        N.focus = _ccStray(order[0], yours) || _ccBest(order[0], yours, forms, nearest);
        if (P.retreat) for (const a of forms) if (a.maxHealth > 0 && a.health < a.maxHealth * P.retreat && _ccThreat(a, yours)) { N.retreat.add(a); N.why.set(a, "HURT · SLIPS AWAY"); }
        const C = CARD_CHANCE.void_pull;
        if (P.pull && C && N.focus && yours.length > 1) for (const a of order) { if (N.retreat.has(a) || !_ccCanCard(R, a, "void_pull") || _cbCanHit(a, N.focus, "basic") || !(_cbHexDist(a, N.focus) <= C.range) || !_ccPullGain(a, N.focus, yours, C.pull)) continue; N.setter = a; N.pulled = N.focus; break; }
        for (const a of forms) N.prey.set(a, okT(a, N.focus) ? N.focus : null);
    } else if (P.prey === "quake") {   // QUAKE: slows all first, herds with the BOULDER, then SINKHOLE on the bunch
        for (const a of forms) N.prey.set(a, _ccQuake(a, yours));
        const D = forms.find(_ccSinker), A = forms.find(a => typeof _cbAllCards === "function" && _cbAllCards(a).some(c => c.kind === "move" && c.id === "boulder"));
        if (P.herd && A && yours.length >= 2 && !(D && typeof groundFoeSinkAim === "function" && groundFoeSinkAim(D, 2))) { const t = _ccOutlier(yours); if (t) N.herd = { by: A, aim: t }; }
        if (yours.some(t => !_ccSlow(t))) for (const a of forms) N.noCast.add(a);
        if (D && _ccOnN(R, D) < _ccUltCost(D)) { N.noCast.add(D); N.freeOnly.add(D); N.why.set(D, "SAVING FOR SINKHOLE"); }
    }
    if (typeof comboAim === "function") comboAim(R, N, forms, yours);   // (ITS COMBOS: one ready finished, or one set up: js/combos.js)
    // HURT · BLOCKS (every style that blocks, but BULWARK's own above and the TRICKSTER's walk away): a form under CIRCUIT_PLAN.hurt of its health, threatened, that cannot strike its prey this round
    // (a style that never blocks does it with a HUNKER in its hand, DOUBLE EIGHT's: the agent's, provisional)
    // (with HAZMAT or BREAKWATER to put on it, a hurt form blocks though it could strike: the company plan, 2026-12-28, the agent's, PROVISIONAL)
    if ((P.blocks || R.tc.hand.indexOf("hunker") >= 0) && !N.line && !P.retreat) for (const a of forms) { if (a === N.chewer) continue; const t = N.prey.get(a); if (a.maxHealth > 0 && a.health < a.maxHealth * CIRCUIT_PLAN.hurt && !cardBattleBlockTired(a) && _cbFoeBlockP(a) > 0 && _ccThreat(a, yours) && (!(t && _cbCanHit(a, t, "basic")) || _ccGuardPick(R, a, yours).some(id => CARD_CHANCE[id].hazmat || CARD_CHANCE[id].breakwater || CARD_CHANCE[id].layered))) { N.block.add(a); N.why.set(a, "HURT · BLOCKS"); } }
    // PERMAFROST, EASIER FOR A ROBOT (the owner, 2026-12-28: "Make PERMAFROST easier for the robot to play"; over whole battles on its own decks the Ice Carrier played it once in eighteen: it wanted a
    // form hurt AND unable to strike, a card already on its ice, and the energy, all at once). With PERMAFROST in its hand, a form one of yours can come at with a blow a block can stop blocks with it
    // when it is hurt, OR cannot strike its prey this round, OR two of yours can come at it; and the card on its ice may be one it puts there this round (COLD STORAGE or FLASH FREEZE in its hand:
    // _ccTeam, before the block's cards are taken; _ccIcePick keeps PERMAFROST in its hand and puts another card on). The card's own rules are unchanged, yours and its. One block a round by this
    // rule; where a block was already planned, PERMAFROST is kept for it. THE AGENT'S, PROVISIONAL.
    { const fid = !N.line && !P.retreat ? R.tc.hand.find(id => CARD_CHANCE[id] && CARD_CHANCE[id].guard && CARD_CHANCE[id].iceNeed) : null;
        if (fid && _ccFrostIce(R, forms, fid)) {
            const had = [...N.block].find(a => _ccCanCard(R, a, fid));
            if (had) N.frost = fid;
            else if (!N.block.size) { const hits = a => yours.filter(t => _ccThreat(a, [t]) && (typeof dmgFormType !== "function" || !/^(elemental|earthquake)$/.test(dmgFormType(t, "main") || ""))).length;
                const g = forms.filter(a => a !== N.chewer && !cardBattleBlockTired(a) && _cbFoeBlockP(a) > 0 && hits(a) > 0 && _ccCanCard(R, a, fid) && ((a.maxHealth > 0 && a.health < a.maxHealth * CIRCUIT_PLAN.hurt) || hits(a) >= 2 || !(N.prey.get(a) && _cbCanHit(a, N.prey.get(a), "basic"))))
                    .sort((p, q) => hits(q) - hits(p) || p.health / p.maxHealth - q.health / q.maxHealth)[0];
                if (g) { N.block.add(g); N.why.set(g, "PERMAFROST \u00b7 BLOCKS"); N.frost = fid; } } } }
    return N;
}
// THE LINE COMES UP (the owner, 2026-12-28: "Fix the Core Carrier sitting on its cards"; the rule THE AGENT'S, PROVISIONAL): with yours standing off, its forms at their line's end did nothing round after
// round (HOLDS THE LINE) and its cards, most of them for an attack, stayed unplayed. When half or more of its forms that do not block could strike none of yours from any free hex of their line, the whole
// line comes up one hex towards the one it goes for, every form's place by the same hex, so they stay side by side; with fewer it holds its ground, but never two rounds running: a form that held its
// line last round (HOLDS THE LINE) and is stuck again brings it up too
function _ccHeldKey(r) { return (_cb.fights || 0) * 1e4 + r; }
function _ccLineUp(R, N, forms, yours) {
    if (!N.line || !N.focus || !R.home || R.lineAt === _ccHeldKey(_cb.round)) return false; const free = forms.filter(a => !N.block.has(a) && R.home.has(a)); if (!free.length) return false;
    const stood = new Set(forms.concat(yours).map(u => { const q = _cbSq(u); return cardHexKey(q[0], q[1]); }));
    const held = a => a._ccHeldAt === _ccHeldKey(_cb.round - 1), far = free.filter(a => { if (yours.some(t => _cbCanHit(a, t, "basic"))) return false; if (held(a)) return true; const h = R.home.get(a); return !cardHexDisc(h[0], h[1], N.line).some(c => !stood.has(cardHexKey(c[0], c[1])) && yours.some(t => _cbHitsFrom(c[0], c[1], a, t, "basic"))); }); if (!far.length || (far.length * 2 < free.length && !far.some(held))) return false;
    if (far.filter(a => { if (held(a)) return false; const h = R.home.get(a); return _cbHexDist(a, N.focus) > _cbHexDist({ x: h[0], y: h[1] }, N.focus); }).length * 2 > far.length) return false;   // (most of those still walking up to their places, a block, a stun or a push behind them: it waits for them)
    const at = h => ({ x: h[0], y: h[1] }), sum = L => L.reduce((n, h) => n + _cbHexDist(at(h), N.focus), 0), H = forms.filter(a => R.home.has(a)).map(a => R.home.get(a)), d0 = sum(H);
    let best = null, bd = d0; for (const n of cardHexNb(H[0][0], H[0][1])) { const dx = n[0] - H[0][0], dy = n[1] - H[0][1], d = sum(H.map(h => [h[0] + dx, h[1] + dy])); if (d < bd - 1e-6) { bd = d; best = [dx, dy]; } }
    if (!best) return false; R.lineAt = _ccHeldKey(_cb.round);   /* (once a round, however often it plans) */ for (const a of forms) { const h = R.home.get(a); if (h) R.home.set(a, cardHex(h[0] + best[0], h[1] + best[1])); }
    return true;
}
function _ccPressed(forms, yours) { const th = forms.filter(a => _ccThreat(a, yours)); return th.some(a => a.health < a.maxHealth * CIRCUIT_PLAN.hurt) || th.length * 2 >= forms.length; }   // (a hurt form of its threatened, or half its forms)
// a TEAM card (the robot plays it itself, paid from its hand alone): HOLD THE LINE only under threat (a form of its hurt and threatened, or half its forms threatened, 2026-12-20; it was whenever it
// could pay), never taking the energy a Mage form of its needs for its basic hit this round
function _ccTeam(R, N, forms, yours) {
    for (const id of R.tc.hand.slice()) { const C = CARD_CHANCE[id]; if (!C || !C.team) continue; const n = cardTeamCost(R, id); if (_ccPoolOf(R).length < n || (C.teamEl && _ccPoolOf(R).indexOf(C.teamEl) < 0)) continue;
        if (C.teamWinter) { if ((R.tc.winter | 0) > 0 || !(cardIce(R) || R.tc.hand.some(x => CARD_CHANCE[x] && (CARD_CHANCE[x].ice || CARD_CHANCE[x].teamIce))) || _ccPoolOf(R).length < n) continue;   // (LONG WINTER, its: once, with a card on its ice or a card in its hand that puts one there)
            _ccUse(id); for (let k = 0; k < n; k++) { const P = _ccPoolOf(R), i = P.findIndex(e => e !== "ice"); R.en.used.push(_ccPoolCut(R, i >= 0 ? i : 0)); }   /* (not with the ICE energy that keeps its card on ice, when it has another) */ R.tc.winter = C.teamWinter; _ccTell(null, id, "ITS CARDS BACK FROM THE ICE COST LESS"); continue; }
        if (C.cryo || C.teamDose || C.teamReorder) { if (typeof coRobTeam === "function") coRobTeam(R, id, C, n, forms, yours); continue; }   // (CRYOSTASIS, HIGH DOSE, REORDER: js/companycards.js)
        if (C.teamIce) { const pick = n > 0 || !cardWaysOn() || !_ccIceRoom(R, forms) ? null : _ccIcePick(R, forms, yours, id); if (!pick || !cardIcePut(R, "tactic", pick)) continue;   // (COLD STORAGE, its as yours, 2026-12-27: a card whose time has not come, or that it cannot pay for, set aside through its hand's refresh; which: _ccIcePick, THE AGENT'S, PROVISIONAL)
            _ccUse(id); const drew = C.iceDraw ? cardDraw(forms[0], C.iceDraw, C.name) : 0; _ccTell(null, id, "PUTS A CARD ON ICE" + (C.iceDraw ? " \u00b7 DRAWS " + drew : "")); continue; }   // (FLASH FREEZE: a card in its place)
        if (C.teamPlates) { const T = forms.filter(b => _ccThreat(b, yours) && forgeRoom(b) > 0).sort((p, q) => p.health / p.maxHealth - q.health / q.maxHealth)[0], G = T && forms.filter(b => b !== T && forgeN(b) > 0 && (!_ccThreat(b, yours) || b.health / b.maxHealth >= T.health / T.maxHealth + 0.3)).sort((p, q) => forgeN(q) - forgeN(p))[0];   // (HAND-ME-DOWN: to the most hurt form yours can come at, from one they cannot or one much healthier)
            if (!G || n > 0) continue; _ccUse(id); const k = forgeMove(G, T); _ccTell(null, id, k + (k === 1 ? " PLATE" : " PLATES") + " FROM " + _cbLogName(G) + " TO " + _cbLogName(T)); continue; }
        if (C.teamSoft) { const L = forms.filter(a => !(a._cbTeamSoft > 0)); if (!L.length || n > 0 || !_ccPressed(forms, yours)) continue;   // (HUDDLE, DOUBLE EIGHT's: when HOLD THE LINE would go; free)
            _ccUse(id); for (const a of L) { a._cbTeamSoft = C.teamSoft; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: C.name, color: "#ff4a5a", size: 13, life: 60, vy: -0.04 }); } _ccTell(null, id, L.length + (L.length === 1 ? " FORM" : " FORMS") + " HUDDLED"); }
        if (C.teamShield) { const L = forms.filter(a => !a._cbTeamShield); if (!L.length) continue;
            if (!_ccPressed(forms, yours)) continue;
            const keep = forms.filter(a => a.role === "sniper" && !N.block.has(a) && N.prey.get(a) && _cbCanHit(a, N.prey.get(a), "basic") && !_ccOnN(R, a)).length * (typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 1); if (_ccPoolOf(R).length - n < keep) continue;
            const tp = []; for (let k = 0; k < n; k++) { const i = C.teamEl && k === 0 ? _ccPoolOf(R).indexOf(C.teamEl) : 0; tp.push(_ccPoolCut(R, i)); R.en.used.push(tp[k]); } _ccUse(id, "", null, tp); for (const a of L) a._cbTeamShield = true; R.shield = true; _ccTell(null, id, L.length + (L.length === 1 ? " FORM" : " FORMS") + " SHIELDED"); for (const a of L) if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: C.name, color: "#ff4a5a", size: 13, life: 60, vy: -0.04 }); }
    }
}
// a cast at one of yours set by its plan (QUAKE's herding BOULDER), paid now: as _ccCast's, at that aim
function _ccCastAt(R, a, play, kind, id, t) {
    if (typeof _cbAllCards !== "function" || !_cbAllCards(a).some(c => c.kind === kind && c.id === id) || (kind === "move" && typeof _cbCdLeft === "function" && _cbCdLeft(a, id) > 0)) return null;
    const cost = cardBattleCost(a, kind, id), def = typeof cardShapeDef === "function" ? cardShapeDef(a, kind, id) : null; if (!def || !_ccCan(a, cost, null)) return null;
    const aimK = cardShapeAim(def), aim = aimK === "tile" ? _ccTile(_cbSq(t)) : aimK === "any" ? null : t;
    if (kind === "move" && aimK !== "any" && !_cbCanHit(a, aim, kind, id)) return null;
    const S = _ccShape(a, kind, id, aim); if (!S || !S.ok) return null; const paid = _ccPay(a, cost, null); if (!paid) return null;
    play.cast = { kind, id, aim, cost, n: S.mask.filter(u => _ccYours().indexOf(u) >= 0).length, herd: t }; play.castPaid = paid; return play.cast;
}
function _ccPlan() {
    const R = _ccRob(); if (!circuitCardsOn()) return; const drawn = R.drawnAt === _ccHeldKey(_cb.round); R.drawnAt = null; if (!drawn) { _ccDraw(); R.links = []; } R.plays = new Map(); R.plan = null;   // (drawn: as SETUP began, circuitSetupDraw)
    if (!drawn) _ccEvolve(R);   // (an egg it evolves this round: before it plans, so its new form plans as itself)
    const forms = _ccForms().filter(a => !(a._cbRest > 0 && a._cbRest === _cb.round)), yours = _ccYours(); if (!forms.length) return;   // (OVERCHARGE reworked, 2026-12-19: a form that struck with it last round gets no order this round, js/cardbattle.js _cbResting)
    if (!drawn) _ccIceRound(R, forms, yours);   // (ON ICE: a card whose time has come, back in its hand)
    _ccHereUp(R);   // (NEVER HERE: its pile's cards it could play, with its hand while it plans)
    if (typeof cardSetupOn === "function" && cardSetupOn()) { R.aside = R.tc.hand.filter(id => cardSetupCard(CARD_CHANCE[id]) && !cardHereOut(R, id)); R.tc.hand = R.tc.hand.filter(id => !cardSetupCard(CARD_CHANCE[id]) || cardHereOut(R, id)); }   // (SETUP: a card that changes the field is played there or not at all)
    const N = R.plan = _ccRoundPlan(R, forms, yours);
    for (const a of forms) { const P = _cb.foePlan && _cb.foePlan.get(a); if (!P) continue; const q = N.prey.get(a); if (q) P.prey = q; P.u = N.block.has(a) ? -1 : 1; P.why = N.block.has(a) ? N.why.get(a) : null; }   // (P.u -1: its block; 1: none. Its plan's, never the dice's)
    { const S = typeof circuitTutorialRobotScript === "function" ? circuitTutorialRobotScript(R) : null; if (S && S.calm) { R.plan = null; for (const a of forms) { const P = _cb.foePlan && _cb.foePlan.get(a); if (P) { P.u = 1; P.why = null; } } return; } }   // (THE CIRCUIT'S TUTORIAL'S SCRIPT: battle 1's Carrier plays no card and holds no line while the Crystal teaches; its egg's plain hit, VANGUARD's: js/circuittutorial.js)
    _ccTeam(R, N, forms, yours);
    // each form, in the order they will act: its attack (with MODIFY cards on it) or an ACTION card, or its block, hold or walk away; a Mage keeps 1 energy back for its basic hit
    for (const a of N.order) {
        const P = _cb.foePlan && _cb.foePlan.get(a), prey = P && P.prey; const play = { mods: [], act: null, paid: [], why: N.why.get(a) || null }; R.plays.set(a, play);
        if (N.block.has(a)) { play.guards = _ccGuardPick(R, a, yours).filter(id => _ccTake(R, a, id)); play.guard = play.guards[0] || null; continue; }   // (its turn is its block, its guard cards on it)
        // QUAKE's SINKHOLE: its DUSTJAW holding its Ultimate's cost in energy, with 2 or more of yours in reach to sink: its turn this round (paid now, as yours; no block)
        if (R.P.sink && _ccSinker(a) && P && _ccOnN(R, a) >= _ccUltCost(a) && groundFoeSinkAim(a, 2)) { const paid = _ccPay(a, _ccUltCost(a), null); if (paid) { play.ult = true; play.paid = paid; play.why = null; continue; } }
        if (!prey) continue;
        if (N.retreat.has(a)) { if (!_ccSwapOut(R, a, play, forms)) play.retreat = true; continue; }   // (TRICKSTER: its walk away is made at its slot, from where everyone then stands)
        if (N.hold.has(a)) { if (!_ccGather(R, a, play)) play.hold = play.why; continue; }   // (CHANNELER: its saved energy kept)
        const reach = typeof _cbCanHit === "function" && _cbCanHit(a, prey, "basic"), keep = a.role === "sniper" ? (typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 1) : 0;
        const afford = (id, way) => { const n = cardWayCost(way, _ccCost(a, id)), el = _ccOwn(id); return _ccCan(a, n, el, (reach && !play.cast ? keep : 0) + (id !== "pay_dirt" && _ccDirtDue(R, a, forms) ? 1 : 0) + (typeof comboHolds === "function" ? comboHolds(N, a) : 0)) ? n : -1; };   // (a cast is its turn: no basic hit's energy kept for it)
        const noCast = N.noCast.has(a);
        if (N.herd && N.herd.by === a && _ccCastAt(R, a, play, "move", "boulder", N.herd.aim)) continue;   // (QUAKE's HERDING: its ADOBE's BOULDER on the one of yours farthest out; no card on it)
        const must = N.setter && N.setter !== a && N.before(N.setter, a) ? (N.slowOn || N.pulled || N.dragged) : null;   // (a striker after its setter: at the one set up)
        if (R.P.mend && _ccWarden(R, N, a, play, reach, forms, yours, afford) && !_ccQuickAct(play)) continue;   // (QUICK CARDS: MEND and CLEANSE are no turn)   // (WARDEN: the hurt first)
        if (!noCast) _ccCast(R, a, play, prey, yours, "ult", must || (N.combo && N.combo.by === a ? N.combo.hit : null), reach);   // (R4: its Ultimate first, when it is worth casting)
        if (!play.cast) {
        // MARK on its prey in reach when another form of its side acts after it and can strike that one this round (HUNTER: one marks, the next strikes)
        if (R.P.mark && reach && R.tc.hand.indexOf("mark") >= 0 && !(prey.defenseShredded > 0) && forms.some(b => b !== a && N.before(a, b) && N.prey.get(b) === prey && _cbCanHit(b, prey, "basic")) && afford("mark") >= 0) { const paid = _ccPay(a, _ccCost(a, "mark"), _ccOwn("mark")); if (paid) { _ccUse("mark", "", a, paid); play.act = "mark"; play.paid = paid; play.link = prey; _ccIcePut(R, forms, yours); continue; } }
        if (N.saving) { if (!reach) _ccGather(R, a, play); continue; }   // (CHANNELER: no card while it saves, but CAPACITOR or KINDLE by a form that could only walk)
        if (!reach && _ccGather(R, a, play)) continue;
        if (reach && _ccGather(R, a, play, true)) continue;   // (THE CHASE: CAPACITOR or KINDLE by a form that could have attacked, for an archetype not paid yet)
        // THE ARENA'S STYLES' ACTION CARDS (2026-12-18), each its form's turn as MARK is: CONTAGION on a poisoned one of yours with another, not poisoned, beside it; NOXIOUS CLOUD (or any card of its shape) with two
        // of yours in its hexes (one, when one is all you have standing) and one of them without its status; VOID PULL by its plan's puller on the straggler out of its reach, within the card's range
        if (_ccGround(R, N, a, play, reach, keep, forms, yours, afford)) continue;   // (GROUND's CAVE-IN, TREMOR STEP and PAY DIRT)
        if (_ccRock(R, N, a, play, reach, keep, afford)) continue;   // (ROCK's LANDSLIDE and DUMP TRUCK)
        if (_ccMetal(R, N, a, play, reach, keep, forms, yours, afford) && !_ccQuickAct(play)) continue;   // (QUICK CARDS: IRON SUPPLEMENT is no turn)   // (METAL's HAMMERED IN, SHRAPNEL, BLOOD THINNER and IRON SUPPLEMENT)
        if (!_ccQuickAct(play) && _ccCare(R, N, a, play, reach, keep, forms, yours, afford) && !_ccQuickAct(play)) continue;   // (QUICK CARDS: CAUTERIZE and COLD PACK are no turn)   // (CAUTERIZE and COLD PACK)
        if (!_ccQuickAct(play) && _ccPass(R, N, a, play, reach, forms, yours, afford)) continue;   // (PASS IT ON)
        if (!_ccQuickAct(play) && typeof coRobRelease === "function" && coRobRelease(R, N, a, play, reach, forms, yours, afford)) continue;   // (TIME RELEASE: js/companycards.js)
        if (!_ccQuickAct(play) && _ccSmoke(R, N, a, play, reach, forms, yours, afford)) continue;   // (SMOKE BOMB)
        if (R.P.stand && !_ccQuickAct(play) && _ccStand(R, N, a, play, reach, forms, yours, afford)) continue;   // (BULWARK's QUAKE, SHIELD WALL and INTERCEPT)
        if ((R.P.area || R.P.pull || R.P.tidePull || CIRCUIT_CHASE.on) && !_ccQuickAct(play)) { let done = false;
            for (const id of circuitArcSort(R.tc.hand.slice())) {   /* (THE NUDGE: the cards of an archetype not paid yet this round are looked at first) */ const C = CARD_CHANCE[id]; if (!C || C.attack || C.team || (C.elOnly && C.elOnly !== a.element) || afford(id) < 0) continue; let tgt = null; const W = _ccChase(R, id, reach);   /* (THE CHASE: its style's switch taken as on for a card whose archetype is not paid yet) */
                if ((R.P.area || W) && C.contagion) { tgt = yours.find(t => _ccPoisoned(t) && yours.some(u => u !== t && !_ccPoisoned(u) && _cbHexDist(u, t) <= 1)) || null; if (!tgt) continue; }
                else if ((R.P.area || W) && C.dump && C.self) { if ((reach && !(a.role === "camper" && typeof comboOwed === "function" && comboOwed(a, "toxic"))) || _cbPileLeft(_cb) < C.dump) continue; }   // (BAD BATCH: by a form that could only walk this round, while your deck has that many cards)
                else if ((R.P.tidePull || W) && C.recycle && C.now) { if (cardRecyclable(R).length + cardHereN(R) < C.recycle || _cbPileLeft(R) > (reach && !(a.role === "camper" && typeof comboOwed === "function" && comboOwed(a, "water")) ? CIRCUIT_PLAN.tideAt : CIRCUIT_PLAN.refillAt)) continue; }   // (SPRING TIDE: six cards to bring back and its deck low; by a form that could strike only when it is nearly out)
                else if ((R.P.tidePull || W) && C.wash) { if (_ccWashOn(a).reduce((n, u) => n + _cbHarmN(u), 0) < ((!reach || a.role === "camper") && typeof comboOwed === "function" && comboOwed(a, "water") && cardRecyclable(R).length ? 1 : 2)) continue; }   // (WASH AWAY: two harmful statuses or more to wash off)
                else if ((R.P.tidePull || W) && C.soakBurn) { if (yours.length < 2 || yours.filter(t => t.soaked > 0).length < (reach ? 2 : 1)) continue; }   // (CRUSHING TIDE: two of yours standing, one SOAKED; two SOAKED for a form that could strike)
                else if ((R.P.area || W) && (C.cloud || C.field)) { const L = _ccWithin(a, C.cloud || C.field), st = C.status || "poison"; if (L.length < Math.min(2, yours.length) || !L.some(t => !_ccHas(t, st))) continue; }
                else if ((R.P.pull || W) && C.phase) { if (reach || !forms.some(b => b !== a && N.before(a, b))) continue; tgt = N.focus && _cbHexDist(a, N.focus) <= C.range && _cbPhaseMate(a, N.focus, yours) ? N.focus : yours.find(t => _cbHexDist(a, t) <= C.range && _cbPhaseMate(a, t, yours)) || null; if (!tgt) continue; }   // (PHASE SWAP)
                else if ((R.P.pull || W) && C.pull && C.target) { if (N.setter !== a || !N.pulled) continue; tgt = N.pulled; }
                else if ((R.P.tidePull || W) && C.pull && C.target) {   // TIDE's UNDERTOW: on one of yours it cannot strike, within range, not already soaked first; pulling it toward this form
                    const L = yours.filter(t => t && !t.dead && t.health > 0 && _cbHexDist(a, t) <= C.range && !_cbCanHit(a, t, "basic"));
                    tgt = L.filter(t => !(t.soaked > 0)).sort((p, q) => _cbHexDist(a, p) - _cbHexDist(a, q))[0] || L.sort((p, q) => _cbHexDist(a, p) - _cbHexDist(a, q))[0] || null;
                    if (!tgt) continue; }
                else continue;
                const way = _ccWay(id, 1, afford), paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); play.act = id; play.way = way; play.tgt = tgt; play.paid = paid; if (C.pull) play.link = tgt; if (W && reach) R.chased = (R.chased | 0) + 1; done = true; break; }
            if (done) continue; }
        if (!noCast && !(N.chewer === a && reach)) _ccCast(R, a, play, prey, yours, "move", must || (N.finish && N.finish.get(a)) || (N.combo && N.combo.by === a ? N.combo.hit : null), reach);   // (R4: ITS SECONDARY, when it is worth casting)
        if (!play.cast && !_ccQuickAct(play) && _ccPlain(R, a, prey, play, reach, keep, forms) && !_ccQuickAct(play)) continue;   // (QUICK CARDS: SNACK and RAIN CHECK are no turn)   // (DOUBLE EIGHT's STEADY as its turn; JAB on its hits)
        if (!play.cast && (!reach || (keep > 0 && !_ccCan(a, keep, null))) && !_ccQuickAct(play) && _ccFetch(R, N, a, play, forms)) continue;   // (a DRONE's FETCH, once a battle)
        if (!play.cast && !reach && !play.act && typeof comboStands === "function" && comboStands(a, yours)) { play.hold = "STANDS ITS GROUND"; continue; }   // (UNMOVED, GROUND's job: js/combos.js)
        if (!play.cast && !reach) continue;   // (it walks this turn: a MODIFY card would be wasted, as yours is refused)
        }
        if (play.cast && !(play.cast.n > 0)) continue;   // (a cast that strikes none of yours as it goes off, a shield, copies, a wall: no MODIFY card wasted on it)
        const mt = play.cast && play.cast.aim && !play.cast.aim.tile ? play.cast.aim : prey;   // (the one its cast is aimed at)
        _ccMods(R, N, a, mt, play, afford, forms);
        // VANGUARD's ON A ROLL: on a form in reach with no other card to play, while another of its forms strikes this round (it was: on a form that could not strike, which stood still)
        if (R.P.roll && !play.cast && !play.mods.length && reach && !(a._cbRoll > 0) && R.tc.hand.indexOf("on_a_roll") >= 0 && forms.some(b => b !== a && N.prey.get(b) && _cbCanHit(b, N.prey.get(b), "basic")) ) { const way = _ccWay("on_a_roll", 1, afford), paid = way === null ? null : _ccWayPay(a, "on_a_roll", way); if (paid) { _ccUse("on_a_roll", way, a, paid); play.act = "on_a_roll"; play.way = way; play.paid = paid; } }
    }
}
// ITS GUARD CARDS, AS YOURS (the owner, 2026-12-26: "build Core"; which and when THE AGENT'S, PROVISIONAL): on a form's block, the dearest it can pay for (BASTION, ELEMENTAL BLOCK, PUSHBACK), then
// the free ones it holds (BRACE, HUNKER), each once; none that costs energy when only Elemental blows can reach it (THE BLOCK RULE: they cannot be blocked). They go up with the block, before anyone
// acts (circuitCardsBlock), as yours do.
function _ccGuardPick(R, a, yours) {
    const mine = R.tc.hand.filter((id, i) => { const C = CARD_CHANCE[id]; return C && C.guard && !C.openStance && !C.catchwire && !C.counter && !(C.sink && !coRobSink(a, yours)) && !(C.iceNeed && !cardIce(R)) && !(C.burnHand && !_ccFeedPick(R, id, _ccCost(a, id), 0, _ccForms())) && !(C.layered && (forgeRoom(a) < 1 || !R.tc.pool.length)) && R.tc.hand.indexOf(id) === i && _ccCanCard(R, a, id); })   /* (PERMAFROST: with a card of its ON ICE, as yours) */, cost = id => _ccCost(a, id);
    const can = yours.some(t => _ccThreat(a, [t]) && (typeof dmgFormType !== "function" || !/^(elemental|earthquake)$/.test(dmgFormType(t, "main") || "")));
    const paid = can || mine.some(id => CARD_CHANCE[id].sink) ? mine.filter(id => cost(id) > 0 && (can || CARD_CHANCE[id].sink)).sort((p, q) => cost(q) - cost(p))[0] : null; return (paid ? [paid] : []).concat(mine.filter(id => !(cost(id) > 0)));
}
// BULWARK's THREE THAT ARE A TURN: QUAKE with two of yours within 2 hexes, or one when it cannot strike; for a form that cannot strike: SHIELD WALL with a friend beside it that yours can come at,
// INTERCEPT for a more hurt friend within 2 hexes that they can. The last two do their work as the round plays out, before anyone acts (circuitCardsNow), as yours do.
function _ccStand(R, N, a, play, reach, forms, yours, afford) {
    for (const id of ["quake", "shield_wall", "intercept", "snooze_button"]) { if (R.tc.hand.indexOf(id) < 0 || afford(id) < 0) continue; const C = CARD_CHANCE[id];
        if (C.quake) { if (_ccWithin(a, C.quake).length < (reach ? 2 : 1)) continue; }
        else if (C.snooze) { if (reach) continue; }   // (SNOOZE BUTTON: only by a form that could strike nobody)
        else if (reach || !forms.some(b => b !== a && _ccThreat(b, yours) && !b._cbBlock && !N.block.has(b) && (C.wall ? _cbHexDist(a, b) <= 1 : _cbHexDist(a, b) <= C.intercept && b.health / b.maxHealth < a.health / a.maxHealth))) continue;
        const way = C.quake ? _ccWay(id, 1, afford) : "", paid = way === null ? null : _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); play.act = id; play.way = way; play.paid = paid; play.why = null; if (!C.quake && !C.snooze) play.now = id; return true; }
    return false;
}
// GROUND'S THREE THAT ARE A TURN, ITS AS YOURS (2026-12-27, "build Ground"; docs/CARD-REDESIGN.md §6.9; WHICH AND WHEN THE AGENT'S, PROVISIONAL), never by a form saving its energy for SINKHOLE: CAVE-IN with two
// of yours SLOWED within its hexes, or one for a form that cannot strike; by a form that cannot strike, or a Mage with no energy for its basic hit: TREMOR STEP on one of yours not SLOWED, the nearest; PAY DIRT
// with two old energy cards or more in its discard pile (what it digs is in its next hand). By its Technician that could strike too: TREMOR STEP while none of yours is SLOWED, PAY DIRT for a whole three
function _ccDirtDue(R, a, forms) { return R.tc.hand.indexOf("pay_dirt") >= 0 && cardDigList(R, CARD_CHANCE.pay_dirt.dig).length >= CARD_CHANCE.pay_dirt.dig && forms.some(b => b !== a && b.role === "camper" && !R.plays.has(b)); }   // (one energy kept for its Technician's PAY DIRT, still to plan)
function _ccGround(R, N, a, play, reach, keep, forms, yours, afford) {
    if (N.freeOnly.has(a)) return false; const idle = !reach || (keep > 0 && !_ccCan(a, keep, null)), tech = a.role === "camper";
    for (const id of ["cave_in", "tremor_step", "pay_dirt"]) { if (R.tc.hand.indexOf(id) < 0) continue; const C = CARD_CHANCE[id], way = _ccWay(id, 1, afford); if (way === null) continue; let tgt = null;
        if (C.cave) { if (yours.filter(t => _cbCaved(a, t, C)).length < (reach ? 2 : 1)) continue; }
        else if (!idle && !(tech && (C.stride ? !yours.some(_ccSlow) : cardDigList(R, C.dig).length >= C.dig))) continue;
        else if (C.stride) { tgt = yours.filter(t => !_ccSlow(t) && _cbHexDist(a, t) <= C.range).sort((p, q) => _cbHexDist(a, p) - _cbHexDist(a, q))[0] || null; if (!tgt) continue; }
        else if (cardDigList(R, C.dig).length < 2) continue;
        const paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); play.act = id; play.way = way; play.tgt = tgt; play.paid = paid; play.why = null; return true; }
    return false;
}
// ROCK'S TWO THAT ARE A TURN, ITS AS YOURS (2026-12-27, "build Rock"; docs/CARD-REDESIGN.md §6.10; WHICH AND WHEN THE AGENT'S, PROVISIONAL): LANDSLIDE once its pile makes it half a basic hit, on two of
// yours within its hexes, or one for a form that cannot strike; DUMP TRUCK by a form that cannot strike, while its deck has more than twice what it dumps (it never runs its own deck out with it)
function _ccRock(R, N, a, play, reach, keep, afford) {
    if (N.freeOnly.has(a)) return false; const idle = !reach || (keep > 0 && !_ccCan(a, keep, null));
    for (const id of ["landslide", "dump_truck"]) { if (R.tc.hand.indexOf(id) < 0) continue; const C = CARD_CHANCE[id], way = _ccWay(id, 1, afford); if (way === null) continue;
        if (C.slide ? cardSlideShare(C, a) < 0.5 || _ccWithin(a, C.slide).length < (idle ? 1 : 2) : !idle || _cbPileLeft(R) <= C.dumpOwn * 2) continue;
        const paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); play.act = id; play.way = way; play.paid = paid; play.why = null; return true; }
    return false;
}
// CHANNELER's GATHERING (2026-12-26, "build Electric"; the agent's, PROVISIONAL): CAPACITOR, then KINDLE, as the turn of a form that only holds or could only walk: while its hand has room for two cards or more
// (one, KINDLE) and its deck has one. It draws as its slot comes, for the next round
// DOUBLE EIGHT'S THREE, ITS AS YOURS (2026-12-26): HUNKER on a form's block (_ccPlan, circuitCardsBlock); STEADY as the turn of a form in reach that would likely miss (under CIRCUIT_PLAN.modP) or, a Mage,
// that has no energy for its basic hit; JAB by a form in reach with nothing better to do: two basic hits at half each, a Mage's both paid for (js/cardbattle.js _cbNextFoe). When it plays each: THE
// AGENT'S, PROVISIONAL. (JAB as a step in and a hit was tried first: a free second action, which made some robots stronger than their own decks do.)
function _ccTake(R, a, id) { if (R.tc.hand.indexOf(id) < 0) return false; const C = CARD_CHANCE[id], fed = C.burnHand ? _ccFeedPick(R, id, _ccCost(a, id), 0, _ccForms()) : null; if (C.burnHand && !fed) return false; const paid = (C.iceNeed ? _ccPayOn : _ccPay)(a, _ccCost(a, id), _ccOwn(id)); if (!paid) return false; _ccUse(id, "", a, paid); if (fed) _ccBurnFed(R, fed); return true; }   // (PERMAFROST: from the blocker's own energy first, so the ICE energy in its bank keeps its card on ice)
function _ccBurnFed(R, fed) { const L = fed.kind === "energy" ? R.en.hand : R.tc.hand, i = L.indexOf(fed.id); if (i < 0) return false; L.splice(i, 1); if (fed.pile) (fed.kind === "energy" ? R.en.used : R.tc.used).push(fed.id); else cardBurnAdd(R, fed.id); return true; }   // (FEED THE FIRE, FIREWALL, CAUTERIZE: its card burned; HURL: discarded)
// WARDEN'S HEALING CARDS, ITS AS YOURS (OUT OF OFFICE, 2026-12-29; WHEN THE AGENT'S, PROVISIONAL: CIRCUIT_WARDEN, shares of a form's full health): STAND FIRM on its most hurt form once that one is under `firm`
// and one of yours can come at it; MEND by a form within the card's reach of one that lacks `mend`, that one the most hurt there; RESTORE or PERENNIAL once two forms lack `all` each (PERENNIAL once it heals
// `spring`); CLEANSE by a form near one with `harm` harmful statuses. MEND and CLEANSE are QUICK CARDS (2026-12-29), so the form that plays one still strikes, casts or walks; a card that is its turn is played by a form that could strike only while no other has played one this round, so its side never all stands and heals; and what one
// form's card will heal is counted, so the next does not heal the same wound
const CIRCUIT_WARDEN = { firm: 0.35, mend: 0.25, all: 0.12, spring: 0.09, harm: 2 };
function _ccWarden(R, N, a, play, reach, forms, yours, afford) {
    const W = CIRCUIT_WARDEN, due = N.healed || (N.healed = new Map()); if (N.freeOnly.has(a)) return false;
    const lack = b => Math.max(0, _cbHurt(b) - (due.get(b) || 0)), most = L => L.slice().sort((p, q) => lack(q) - lack(p))[0], add = (b, s) => due.set(b, (due.get(b) || 0) + s);
    for (const id of ["stand_firm", "mend", "restore", "perennial", "cleanse"]) { if (R.tc.hand.indexOf(id) < 0) continue; const C = CARD_CHANCE[id], way = _ccWay(id, 1, afford); if (way === null || (reach && N.wards > 0 && !C.quick)) continue;
        const near = C.near ? forms.filter(b => _cbHexDist(a, b) <= C.near) : forms, share = C.restore || (C.spring ? cardSpringShare(C, R) : 0); let to = null;
        if (C.firm) { to = most(forms); if (!to || N.firm || to.health > to.maxHealth * W.firm || lack(to) < 1 - W.firm || !_ccThreat(to, yours)) continue; }
        else if (C.mend) { const owed = typeof comboOwed === "function" && comboOwed(a, "blossom"), mate = owed ? most(near.filter(b => b !== a)) : null; to = mate && lack(mate) >= COMBO_PLAN.heal && (lack(mate) >= W.mend || lack(a) < W.mend) ? mate : most(near); if (!to || (to !== mate && lack(to) < W.mend)) continue; }   // (TEND, BLOOM's job: a teammate, sooner)
        else if (C.cleanse) { to = near.slice().sort((p, q) => _cbStatusCount(q) - _cbStatusCount(p))[0]; if (!to || N.clean === to || _cbStatusCount(to) < W.harm) continue; }
        else if ((C.spring && share < W.spring) || forms.filter(b => lack(b) >= W.all).length < Math.min(2, forms.length)) continue;
        const paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); play.act = id; play.way = way; play.paid = paid; play.why = null;
        if (C.firm) N.firm = to; else if (C.mend) add(to, C.mend); else if (C.cleanse) N.clean = to; else for (const b of forms) add(b, share);
        if (!C.quick) N.wards = (N.wards || 0) + 1; return true; }
    return false;
}
function _ccAlly(a, near, score) { let best = null, bv = -Infinity; for (const b of _ccForms()) { if (near && _cbHexDist(a, b) > near) continue; const v = score(b); if (v > bv) { bv = v; best = b; } } return best; }   // (as js/cardbattle.js _cbAllyPick, its side's)
// CAUTERIZE AND COLD PACK, ITS AS YOURS (2026-12-28, the company plan; WHEN THE AGENT'S, PROVISIONAL): the turn of a form that could only walk, or of a Mage with no energy for its basic hit, or of one under half its health whatever it could do, once it lacks what the
// card heals (CAUTERIZE: or carries two harmful statuses); CAUTERIZE with a card to burn that it could not play, COLD PACK with a card worth keeping and room on its ice
function _ccCare(R, N, a, play, reach, keep, forms, yours, afford) {
    if (N.freeOnly.has(a) || (reach && a.health >= a.maxHealth * CIRCUIT_PLAN.hurt && !(keep > 0 && !_ccCan(a, keep, null)))) return false;
    for (const id of ["cauterize", "cold_pack"]) { if (R.tc.hand.indexOf(id) < 0) continue; const C = CARD_CHANCE[id], way = _ccWay(id, 1, afford); if (way === null) continue;
        if (a.health > a.maxHealth * (1 - C.care) && !(C.careWash && _cbHarmN(a) >= 2)) continue;
        const fed = C.burnHand ? _ccFeedPick(R, id, _ccCost(a, id), 0, forms) : null; if (C.burnHand && !fed) continue; if (C.ice && (!_ccIceRoom(R, forms) || !_ccIcePick(R, forms, yours, id))) continue;
        const paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); if (fed) _ccBurnFed(R, fed); if (C.ice) _ccIcePut(R, forms, yours); play.act = id; play.way = way; play.paid = paid; play.why = null; return true; }
    return false;
}
// SMOKE BOMB, ITS AS YOURS (2026-12-29; WHEN THE AGENT'S, PROVISIONAL): by a form that can strike none of yours this round, with no smoke on the field but the last of it, once two of yours or more, and more of
// yours than of its own forms, can come at its side with an attack that can miss: it costs you more than it. Up as the round begins to play out (circuitCardsNow)
function _ccSmoke(R, N, a, play, reach, forms, yours, afford) {
    if (reach || N.freeOnly.has(a) || R.tc.hand.indexOf("smoke_bomb") < 0 || afford("smoke_bomb") < 0 || cardHazeCut() > CARD_CHANCE.smoke_bomb.haze.slice(-1)[0] / 100 || [...R.plays.values()].some(p => p && p.act === "smoke_bomb")) return false;
    const at = yours.filter(t => cardBattleSingle(t, "basic", null) && forms.some(b => _ccThreat(b, [t]))).length, own = forms.filter(b => b !== a && cardBattleSingle(b, "basic", null) && yours.some(t => _cbCanHit(b, t, "basic"))).length;
    if (at < 2 || at <= own) return false; const paid = _ccWayPay(a, "smoke_bomb", ""); if (!paid) return false;
    _ccUse("smoke_bomb", "", a, paid); play.act = play.now = "smoke_bomb"; play.paid = paid; play.why = null; return true;
}
// PASS IT ON, ITS AS YOURS (NEWPEAK's, 2026-12-29; WHEN THE AGENT'S, PROVISIONAL): with two kinds of harmful status or more on its side for a form that could only walk, three for one that could strike; onto the one of
// yours its side is on, else the one with least health
function _ccPass(R, N, a, play, reach, forms, yours, afford) {
    if (R.tc.hand.indexOf("pass_it_on") < 0 || N.freeOnly.has(a) || afford("pass_it_on") < 0 || cardPassN(_ccForms()) < (reach ? 3 : 2)) return false;
    const t = N.focus && !N.focus.dead && N.focus.health > 0 ? N.focus : yours.slice().sort((p, q) => p.health - q.health)[0], paid = t ? _ccWayPay(a, "pass_it_on", "") : null; if (!paid) return false;
    _ccUse("pass_it_on", "", a, paid); play.act = "pass_it_on"; play.tgt = t; play.link = t; play.paid = paid; play.why = null; return true;
}
// METAL'S FOUR THAT ARE A TURN, ITS AS YOURS (2026-12-28, "METAL CARDS: build them now"; docs/CARD-REDESIGN.md §6.11, js/forge.js; WHEN THE AGENT'S, PROVISIONAL; no robot holds them yet): SHRAPNEL with three PLATES
// or more on it and two of yours in its hexes (one for a form that cannot strike); IRON SUPPLEMENT once it lacks what the card heals, by a form that cannot strike or is under half its health; by a form that cannot
// strike: BLOOD THINNER with one of yours BLEEDING, HAMMERED IN with two cards it could not play or a form's worth to spare (_ccForgePick)
function _ccMetal(R, N, a, play, reach, keep, forms, yours, afford) {
    if (N.freeOnly.has(a)) return false; const idle = !reach || (keep > 0 && !_ccCan(a, keep, null));
    for (const id of ["shrapnel", "iron_supplement", "blood_thinner", "hammered_in"]) { if (R.tc.hand.indexOf(id) < 0) continue; const C = CARD_CHANCE[id], way = _ccWay(id, 1, afford); if (way === null) continue; let L = null;
        if (C.shrap) { if (forgeN(a) < 3 || _ccWithin(a, C.shrap).length < (idle ? 1 : 2)) continue; }
        else if (C.swallow) { if (!forgeN(a) || a.health > a.maxHealth * (1 - C.iron) || !(idle || a.health < a.maxHealth * CIRCUIT_PLAN.hurt)) continue; }
        else if (C.thin) { if (!idle || !forgeBleeders(yours).length) continue; }
        else { L = idle || (R.P.forge && a.role === "brawler" && forgeN(a) < R.P.forge) ? _ccForgePick(R, a, forms, id) : []; if (!L.length) continue; }   // (SIR SALVAGE's longer game: its Brawler hammers first, though it could strike)
        const paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); if (L) { for (const x of L) R.tc.hand.splice(R.tc.hand.indexOf(x), 1); play.forge = L; } play.act = id; play.way = way; play.paid = paid; play.why = null; return true; }
    return false;
}
function _ccForgePick(R, a, forms, id) {   // the cards it hammers on: what it could not pay for now first, the dearest first, then the cheapest; not a card of METAL's own while it has others, and none when it holds fewer than two to give
    const n = Math.min(CARD_CHANCE[id].forge, forgeRoom(a)), own = x => tacticElement(x) === "metal" ? 1 : 0, no = x => _ccPayable(x, forms) ? 1 : 0, c = x => CARD_CHANCE[x].cost | 0;
    const L = cardFreeHand(R, id).sort((p, q) => own(p) - own(q) || no(p) - no(q) || (no(p) ? c(p) - c(q) : c(q) - c(p))); return n > 0 && L.length >= 2 ? L.slice(0, n) : [];
}
function _ccPlain(R, a, prey, play, reach, keep, forms) {   // true: its turn is given (STEADY); JAB leaves its hits to its slot
    if (_ccSmall(R, a, play, reach, keep)) return true;
    if (!reach) return false;
    if (!a._cbSteady && (!(!keep || _ccCan(a, keep, null)) || _ccHitP(a, prey, forms) < CIRCUIT_PLAN.modP) && _ccTake(R, a, "steady")) { play.act = "steady"; play.why = null; return true; }
    if ((!keep || _ccCan(a, keep * 2, null)) && _ccTake(R, a, "jab")) play.jab = true;
    return false;
}
// SNACK, SPARE CHANGE AND RAIN CHECK, ITS AS YOURS (2026-12-27): each the whole turn of a form that could only walk, or of a Mage with no energy for its basic hit: SNACK once it lacks what the card heals;
// SPARE CHANGE when 1 more energy would pay for its basic hit (a Mage), its Secondary or its Ultimate (its turn again since 2027-01-02, so never by a form that can strike); HEAD RUSH (NEWPEAK's, 2026-12-29) while its deck has its two cards; RAIN CHECK while its deck has a card (its own place in the hand is the room). One form's turn, and
// every other round at most, so its side still comes at you. When it plays each: THE AGENT'S, PROVISIONAL.
function _ccSmall(R, a, play, reach, keep) {
    if (R.small > 0 && _cb.round - R.small < 2) return false;   // (a form that can strike plays them too since 2026-12-29: QUICK CARDS, they are no turn; every other round at most, as before)
    const short = n => n > 0 && Number.isFinite(n) && !_ccCan(a, n, null) && _ccCan(a, n - 1, null);
    const costs = () => [keep].concat(typeof _cbAllCards === "function" ? _cbAllCards(a).filter(c => c.kind === "move").map(c => cardBattleCost(a, "move", c.id)) : [], _ccUltCost(a));
    const id = a.health <= a.maxHealth * (1 - CARD_CHANCE.snack.snack) && _ccTake(R, a, "snack") ? "snack" : (!reach || (keep > 0 && !_ccCan(a, keep, null))) && costs().some(short) && _ccTake(R, a, "spare_change") ? "spare_change" : _ccLoad(R, a, reach, costs()) || (_cbPileLeft(R) >= CARD_CHANCE.head_rush.rain && _ccTake(R, a, "head_rush") ? "head_rush" : _cbPileLeft(R) > 0 && _ccTake(R, a, "rain_check") ? "rain_check" : null);
    if (!id) return false; R.small = _cb.round; play.act = id; play.why = null; return true;
}
// ENERGY AT A PRICE, ITS AS YOURS (js/loadedenergy.js, 2026-12-29; WHEN THE AGENT'S, PROVISIONAL): when its energy would pay for a hit, a Secondary or an Ultimate it is short of. RUNNING TAB and PLASMA DRIVE while the form
// keeps more than half its health; BROWNOUT by one that can strike none of yours this round, so what it loses costs its side least and its energy goes to the bank for the others
function _ccLoad(R, a, reach, costs) {
    const low = costs.filter(n => n > 0 && Number.isFinite(n) && !_ccCan(a, n, null)).sort((p, q) => p - q)[0]; if (!low) return null;
    for (const id of ["running_tab", "plasma_drive", "brownout"]) { if (R.tc.hand.indexOf(id) < 0) continue; const C = CARD_CHANCE[id], n = cardLoadN(C, R), hp = cardLoadHp(C, R);
        if (!_ccCan(a, Math.max(0, low - n), null) || (hp > 0 && a.health - a.maxHealth * hp < a.maxHealth * 0.5) || (C.dim && reach)) continue; if (_ccTake(R, a, id)) return id; }
    return null;
}
// A DRONE'S FETCH, ITS AS YOURS (js/habits.js; WHEN AND WHICH THE AGENT'S, PROVISIONAL): by a DRONE that could only walk, or a Mage with no energy for its basic hit: the dearest old MODIFY card of its
// discard pile that a form still to plan, with its prey in reach, may put on its hit and can pay for (its hand is made anew each round, so a card for nobody would only go back into the deck)
function _ccFetch(R, N, a, play, forms) {
    if (typeof habitFetchLeft !== "function" || !habitFetchLeft(a) || _cbHandRoom(R) < 1) return false; let best = null, bc = -1;
    for (const id of cardPileOld(R).filter(c => c[0] === "tactic").map(c => c[1])) { const C = CARD_CHANCE[id]; if (!C || !C.attack || R.tc.hand.indexOf(id) >= 0) continue;
        const b = forms.find(b => { if (b === a || R.plays.has(b) || N.block.has(b) || N.hold.has(b) || N.retreat.has(b) || N.freeOnly.has(b)) return false; const t = N.prey.get(b) || (_cb.foePlan && _cb.foePlan.get(b) && _cb.foePlan.get(b).prey) || null; return !!t && _cbCanHit(b, t, "basic") && _ccModOk(b, t, C, N) && _ccCan(b, _ccCost(b, id), _ccOwn(id), b.role === "sniper" ? 1 : 0); });
        const n = b ? _ccCost(b, id) : -1; if (n > bc) { bc = n; best = id; } }
    if (!best || !_cwPileOut(R, "tactic", best)) return false; R.tc.hand.push(best); _hbRec(a).fetched = { r: _cwRoundKey(), f: a, kind: "tactic", id: best }; play.hold = "FETCH \u00b7 " + CARD_CHANCE[best].name; play.why = null; return true;
}
function _ccShoveTime(t, forms) { return forms.some(b => (b.role === "sniper" || b.health < b.maxHealth * CIRCUIT_PLAN.hurt) && _cbHexDist(b, t) <= 1); }   // (SHOVE: one of yours beside a Mage or a hurt form of its, pushed off it; its damage is less, so never for the hit alone)
function _ccGather(R, a, play, reach) {   // (reach: a form that could have attacked: THE CHASE only)
    const style = !!R.P.gather && !reach; if (!style && !CIRCUIT_CHASE.on) return false; const left = _cbPileLeft(R), room = id => _cbHandMax(R) - _cbPileHandN(R) + 1 + _ccCost(a, id);   // (the card and what it costs leave the hand first)
    for (const [id, least] of [["capacitor", 2], ["kindle", 1]]) { const C = CARD_CHANCE[id]; if (R.tc.hand.indexOf(id) < 0 || Math.min(left, room(id), C.cards) < least || !_ccCan(a, _ccCost(a, id), _ccOwn(id))) continue; if (!style && !_ccChase(R, id, reach)) continue; if (C.bleedHp && a.health - a.maxHealth * C.bleedHp < a.maxHealth * 0.5) continue;   // (KINDLE's price, 2027-01-02: while it keeps half its health, as PLASMA DRIVE)
        const paid = _ccPay(a, _ccCost(a, id), _ccOwn(id)); if (!paid) continue; _ccUse(id, "", a, paid); play.act = id; play.paid = paid; play.why = null; if (reach) R.chased = (R.chased | 0) + 1; return true; }
    return false;
}
function _ccHits(a, t, play, yours) { if (play.cast) return play.cast.n; const S = _ccShape(a, "basic", null, t); return S && S.ok ? S.mask.filter(u => yours.indexOf(u) >= 0).length : 1; }   // (how many of yours its attack takes in: LIVE FEED)
// MODIFY cards on its attack (its basic hit, or the Secondary or Ultimate it casts: every blow of it, as yours): each it can pay for whose condition is met, by its plan's rules (THE WORTH, above)
function _ccMods(R, N, a, mt, play, afford, forms) {
    const hp = _ccHitP(a, mt, forms, play.cast ? play.cast.kind : "basic", play.cast ? play.cast.id : null);
    const first = R.P.slowFirst && !_ccSlow(mt) ? "pierce" : N.setter === a && N.slowOn === mt ? "pierce" : null;   // (QUAKE: PIERCE first on one not slowed; HUNTER: its setter's PIERCE on its focus)
    const lacks = C => !!C.status && !_ccHas(mt, C.status), combo = N.combo && N.combo.by === a && N.combo.hit === mt ? N.combo : null, dumps = id => typeof comboDumps === "function" && comboDumps(a, id, play, R.tc.hand);
    const cands = R.tc.hand.filter(id => { const C = CARD_CHANCE[id]; if (!C || !(C.attack || C.temper) || play.mods.some(m => m.id === id) || !_ccModOk(a, mt, C, N)) return false;   // TEMPER: a robot with it in its deck tempers its showing face on its hit (owner: robots get dice cards too)
        if (typeof comboKeeps === "function" && comboKeeps(N, a, id, R.tc.hand)) return false;   // (a combo's setter's card)
        if (R.P.fresh && C.status && (_ccHas(mt, C.status)) && !dumps(id)) return false;   // (BLIGHT: never a status it has)
        if (N.pulled === mt && (C.push || C.through)) return false;   // (TRICKSTER: nothing pushes back the one it pulled)
        if (N.freeOnly.has(a) && _ccCost(a, id) > 0) return false;   // (QUAKE: DUSTJAW saving for SINKHOLE: only free cards)
        if (_ccCost(a, id) >= 2 && hp < CIRCUIT_PLAN.modP) return false;   // (a dear card on a likely miss)
        if (C.expire && _ccMult(R, C) < 1.2) return false;   // (EXPIRATION DATE: with little in your discard pile it is not worth its energy)
        if (C.feedDraw && (_ccHits(a, mt, play, _ccYours()) < 2 || _cbPileLeft(R) < 2)) return false;   // (LIVE FEED: on an attack that takes in two of yours, while its deck has cards)
        if (C.gold && _ccMult(R, C) < 1.3) return false;   // (GOLD RUSH: once it has dug two)
        if (C.haul && _ccMult(R, C) < 1.2) return false;   // (HEAVY LOAD: with four cards or more in its discard pile)
        if (C.petal && _ccMult(R, C) < 1.2) return false;   // (HEAVY PETAL: once three cards have gone back into its deck)
        if (C.bitter && cardBitterMult(C, a) < 1.5) return false;   // (BITTER END: with a harmful status on it)
        if (C.side && C.attack && hp < CIRCUIT_PLAN.modP) return false;   // (DOUBLE DOSE: only on a hit that is likely)
        if (C.ram && forgeN(a) < 2) return false;   // (BATTERING RAM: with two PLATES or more on it)
        if (C.wreck && cardOldN(R) < C.wreck) return false;   // (WRECKING BALL: with its six)
        if (C.pedal && (hp < CIRCUIT_PLAN.modP || cardPedalN(R, id) < CIRCUIT_PLAN.pedalAt || forms.some(b => b !== a && !R.plays.has(b) && !N.block.has(b) && !N.hold.has(b) && !N.retreat.has(b)))) return false;   // (PEDAL DOWN: by the last of its forms to plan, on a likely hit, with cards to burn)
        if (C.digHit && !cardDigList(R, 1).length) return false;   // (DIRTY WORK: with energy to dig)
        if (C.egg && _ccMult(R, C) < CIRCUIT_PLAN.eggAt) return false;   // (NEST EGG: once it has saved enough to be worth its energy)
        if (C.push && C.mult < 1 && !_ccShoveTime(mt, forms) && !(typeof comboShoves === "function" && comboShoves(N, a, mt))) return false;   // (SHOVE; REARRANGE, FLUX's job)
        if (C.here && !cardHereOut(R, id)) return false;   // (DEJA VU: only out of its discard pile)
        if (C.trade && !_ccTradePick(R, forms, id)) return false;   // (LOST AND FOUND: with a trade worth making)
        if (C.bulk && _ccMult(R, C) < 1.1) return false;   // (BULK BUY: never as the first of DOUBLE EIGHT's cards it plays)
        if (C.full && _ccMult(R, C) < 1.2) return false;   // (HIGH WATER: with little left in its deck it is not worth its energy)
        if (C.pyre && C.pyre * (cardBurned(R) + 1) < 0.2) return false;   // (NOTHING LEFT TO LOSE: with little burned it is not worth its energy)
        return true; })
        .sort((p, q) => (combo ? (q === combo.id) - (p === combo.id) : 0) || ((q === first) - (p === first)) || (!!CARD_CHANCE[p].chain - !!CARD_CHANCE[q].chain) || (!!CARD_CHANCE[p].pedal - !!CARD_CHANCE[q].pedal) || (_coLate(CARD_CHANCE[p]) - _coLate(CARD_CHANCE[q])) || (lacks(CARD_CHANCE[q]) - lacks(CARD_CHANCE[p])) || _ccMult(R, CARD_CHANCE[q], a) - _ccMult(R, CARD_CHANCE[p], a));
    { const two = R.P.fresh ? cands.filter(dumps) : []; if (two.length > 1) { for (const x of two) cands.splice(cands.indexOf(x), 1); cands.unshift(...two); } }   // (TOXIC's pair of dumping cards first: js/combos.js)
    const d8 = x => !!(CARD_CHANCE[x] && CARD_CHANCE[x].budget && CARD_CHANCE[x].attack), shoveNow = cands.indexOf("shove") >= 0;
    for (const id of cands) { if (R.tc.hand.indexOf(id) < 0) continue; let way = _ccWay(id, hp, afford); if (way === null) continue; if (typeof comboBurnWay === "function") way = comboBurnWay(a, id, way, N, afford, play); let C = cardWayCard(id, way), fed = null;   // (one it burned for FEED THE FIRE is gone)
        const stat = m => !!(m.C.status || m.C.sure || m.C.flash);
        if (C.raw && play.mods.some(stat)) continue;   // (RAW POWER: never with a status card on the same hit; it would cancel it)
        if ((C.status || C.sure || C.flash) && play.mods.some(m => m.C.raw)) continue;
        if (R.P.fresh && C.status && play.mods.some(m => m.C.status) && !dumps(id)) continue;   // (BLIGHT: one status card a hit)
        if (_coLate(C) && !coRobMod(C, play.mods, mt, hp)) continue;   // (FULL THROTTLE, GRUDGE MATCH, DOUBLE SHIFT, CALIBRATE, DOUBLE TAP: over the cards they work with, js/companycards.js)
        if (C.chain && !cardRound(R).length) continue;   // (CHAIN REACTION: last, and never as the only card of its round so far)
        if (d8(id) && ((shoveNow && id !== "shove") || play.mods.some(m => d8(m.id)))) continue;   // (ONE OF DOUBLE EIGHT'S FOUR A HIT, POKE, SHOVE, LUCKY SWING, BULK BUY: the owner, 2026-12-27, of the two robots' sides built, "Theirs + my one-per-hit limit": a robot never stacks its free cards; SHOVE, when it is its time, is the one)
        if (C.feed) { fed = _ccFeedPick(R, id, _ccCost(a, id), a.role === "sniper" ? 1 : 0, forms); if (!fed) continue; }
        const paid = _ccWayPay(a, id, way); if (!paid) continue; _ccUse(id, way, a, paid); if (typeof diceKitPaid === "function") diceKitPaid(a, "chance", id, []);
        if (fed && _ccBurnFed(R, fed)) C = cardFeedCard(C, fed);   // (FEED THE FIRE: its card burned; HURL: discarded)
        if (C.wreck) cardWreck(R, C.wreck);   // (WRECKING BALL: as it is played)
        if (C.pedal) C = cardPedal(R, C).C;   // (PEDAL DOWN: the rest of its hand, burned)
        C = cardRefundCard(C, id, paid); if (typeof coPlayed === "function") C = coPlayed(R, id, C, coRecOf(R, id, a)); play.mods.push({ id, C, burnt: cardPlayBurns(id, way) }); play.paid = play.paid.concat(paid); if (C.ice) _ccIcePut(R, forms, _ccYours()); if (C.trade) _ccTrade(R, forms);   // (KELVIN+CROSS's REFUND, as yours)
        if (a.element === "fire" && (cardPlayBurns(id, way) || C.feed)) (N.fed = N.fed || new Set()).add(a);
        if (combo && id === combo.id) { combo.done = true; play.link = combo.on; play.why = "SETS UP " + COMBO_PAIRS[combo.fin.element][1].toUpperCase(); }   // (the one it sets up: its link drawn as it strikes)
        if (id === "pierce" && N.setter === a && mt === N.slowOn) play.link = mt;   // (HUNTER's setup: its link drawn as it strikes)
    }
}
// ITS CARD ON ICE (2026-12-26, "build Ice"; WHICH AND WHEN THE AGENT'S, PROVISIONAL): what it puts there is a card whose time has not come: SHATTER with none of yours SLOWED, FINISH with none of yours under a
// third (the dearest first), else the dearest it cannot pay for. It takes it back once it has room and its time has come, or after three rounds whatever it is
function _ccIceTime(id, yours) { const C = CARD_CHANCE[id], c = C && C.cond; return c === "slowed" || c === "low" ? yours.some(t => _CB_COND[c](null, t)) : null; }   // (true: now; false: not yet; null: it waits for nothing)
function _ccIcePick(R, forms, yours, not) {
    const frost = R.plan && R.plan.frost ? R.plan.frost : null;   // (PERMAFROST planned on a block this round: it stays in its hand, and another card goes on its ice, whichever it is)
    const L = R.tc.hand.filter((x, i) => x !== "shuffle" && i !== R.tc.hand.indexOf(not) && x !== frost && !CARD_CHANCE[x].ice && !CARD_CHANCE[x].iced && !cardHereOut(R, x)), dear = (p, q) => (CARD_CHANCE[q].cost | 0) - (CARD_CHANCE[p].cost | 0);
    return L.filter(x => _ccIceTime(x, yours) === false).sort(dear)[0] || L.filter(x => _ccIceTime(x, yours) === null && !_ccPayable(x, forms)).sort(dear)[0]
        || (typeof cardBattleRefresh === "function" && cardBattleRefresh(R) ? L.filter(x => (CARD_CHANCE[x].cost | 0) > 0).sort(dear)[0] || null : null)   // (A FRESH HAND EVERY ROUND, 2026-12-27: else the dearest card it holds, kept through its hand's refresh; a free card is not worth the ice. THE AGENT'S, PROVISIONAL)
        || ((frost && !cardIce(R)) || (typeof cardBattleRefresh === "function" && cardBattleRefresh(R)) ? L.slice().sort(dear)[0] || null : null);   // (A FRESH HAND EVERY ROUND: with no dear card, any card: on ice it stays through the refresh, a card more in its next hand; with DOUBLE EIGHT's free cards there was never one worth the ice, and COLD STORAGE was never played)
}
// a card on its ice for PERMAFROST this round: one there already, or one it can put there before its block's cards are taken: a free card in its hand that puts a card on ice (COLD STORAGE, FLASH
// FREEZE), room on its ice (its limit, and an ICE energy in its bank or on a form with room in its bank for it), and another card in its hand to put there
function _ccFrostIce(R, forms, fid) {
    if (cardIce(R)) return true; if (typeof cardWaysOn !== "function" || !cardWaysOn()) return false;
    const by = R.tc.hand.find(x => x !== fid && CARD_CHANCE[x] && CARD_CHANCE[x].teamIce && cardTeamCost(R, x) === 0); if (!by || cardIceN(R) >= cardIceCap(R)) return false;
    const bankOk = cardIceRoom(R) > 0 || (typeof cardBattleStoreOn === "function" && cardBattleStoreOn() && _cbStoreOf(R).length < _cbStoreCap(R) && forms.some(a => (R.en.on.get(a) || []).indexOf("ice") >= 0)); if (!bankOk) return false;
    return R.tc.hand.some((x, i) => x !== "shuffle" && x !== fid && i !== R.tc.hand.indexOf(by) && !CARD_CHANCE[x].ice && !CARD_CHANCE[x].iced && !cardHereOut(R, x));
}
// ROOM ON ITS ICE, as yours (2026-12-27): one card, or its ICE forms if more, and an ICE energy in its bank for each. Short of the energy, it takes ICE energy off one of its forms into its bank
// (the rule for everyone, js/cardbattle.js cardBattleEnergyBank), from the form that holds the most, while its bank has room. True when a card can go on
function _ccIceRoom(R, forms) {
    if (cardIceN(R) >= cardIceCap(R)) return false; if (cardIceRoom(R) > 0) return true; if (typeof cardBattleStoreOn !== "function" || !cardBattleStoreOn()) return false;
    const B = _cbStoreOf(R); if (B.length >= _cbStoreCap(R)) return false; const free = a => { const L = R.en.on.get(a) || [], no = typeof cardBattleStuckAt === "function" ? cardBattleStuckAt(a, L) : []; for (let i = L.length - 1; i >= 0; i--) if (L[i] === "ice" && no.indexOf(i) < 0) return i; return -1; };   /* (not an ICE energy STUCK on it: ENERGY ON A CREATURE, js/cardbattle.js) */
    const from = (forms || _ccForms()).filter(a => free(a) >= 0).sort((p, q) => R.en.on.get(q).length - R.en.on.get(p).length)[0]; if (!from) return false;
    const L = R.en.on.get(from); L.splice(free(from), 1); B.push("ice"); _cbLogAdd(R.name + " \u00b7 TAKES ICE ENERGY OFF " + _cbLogName(from) + " \u00b7 INTO ITS BANK", "foe"); return cardIceRoom(R) > 0;
}
function _ccIcePut(R, forms, yours) {
    if (!cardWaysOn() || !_ccIceRoom(R, forms)) return false; const id = _ccIcePick(R, forms, yours, null); if (!id || !cardIcePut(R, "tactic", id)) return false; _cbLogAdd(R.name + " \u00b7 PUTS A CARD ON ICE", "foe"); return true;
}
function _ccIceRound(R, forms, yours) {
    const c = cardIce(R), n = cardIceWaited(R); if (!c || n < 1 || _cbHandRoom(R) < 1) return false; const t = c.kind === "energy" ? null : _ccIceTime(c.id, yours);
    if (n < 3 && !(t === true || (t === null && c.kind !== "energy" && _ccPoolOf(R).length >= Math.max(0, _ccPrice(c.id, forms) - 1)))) return false; cardIceOff(R); _cbLogAdd(R.name + " \u00b7 TAKES ITS CARD OFF THE ICE", "foe"); return true;
}
function _ccModOk(a, t, C, N) {   // a MODIFY card worth putting on a's hit at t now (its condition met, or met by its plan's setter before it)
    const foreseen = (C.cond === "slowed" && N && N.slowOn === t && N.setter && N.setter !== a && N.before(N.setter, a))   // (SHATTER after HUNTER's setter's PIERCE)
        || (C.cond === "shoved" && N && [..._ccRob().plays].some(([b, p]) => b !== a && p.tgt === t && p.act && (CARD_CHANCE[p.act].pull || CARD_CHANCE[p.act].phase) && N.before(b, a)));   // (BLINDSIDE after a friend's VOID PULL, UNDERTOW or PHASE SWAP on that one)
    if (C.cond && !foreseen && typeof _CB_COND !== "undefined" && _CB_COND[C.cond] && C.cond !== "slash" && !_CB_COND[C.cond](a, t, null)) return false;
    if (C.cond === "slash" && typeof dmgFormType === "function" && dmgFormType(a, "main") !== "slashing") return false;
    if (C.ice && (!_ccIceRoom(_ccRob(), _ccForms()) || !_ccIcePick(_ccRob(), _ccForms(), _ccYours(), null))) return false;   // (COLD CASE: with a card worth keeping for later, and room on the ice)
    if (C.iced && !cardIceWaited(_ccRob())) return false;   // (DEEP FREEZE)
    if (C.snow && !((_ccRob().tc.iced | 0) > 0)) return false;   // (SNOWBALL: once it has put a card on ice)
    if (C.breaks && !_ccBlocks(t)) return false;   // (GUARD BREAK: on one likely to block)
    if (C.sure && typeof primaryStatusOf === "function" && !primaryStatusOf(a)) return false;   // (ELEMENTAL SURGE: never on a form with no status of its own, as yours is refused: the owner, 2026-12-19)
    return true;
}
// GUARD BREAK AIMED (2026-12-20; it waited for a block that goes up only after the robot plans, so it was all but never played): one of yours blocking now, one that blocked last round, a Technician
// or a TANK (the ones that block most), what the robot has seen; the agent's, provisional
function _ccBlocks(t) { const k = (_cb.fights || 0) * 1e4 + _cb.round; return !!t && (!!t._cbBlock || (t._cbBlockAt > 0 && t._cbBlockAt >= k - 1 && t._cbBlockAt <= k) || t.role === "camper" || t.playStyle === "tank" || t.className === "tank"); }   // (_cbBlockAt: this battle's round it blocked in, js/cardbattle.js _cbSpeedStart)
// THE SETUP, SEEN (a read-out, 2026-12-20): a setter's link to the one it set up, drawn the round it acts (never before: §9.29), as COVER's (js/cardbattle.js cardBattleStateMarks)
function circuitCardsLinks() { const R = _ccRob(); if (!R || !R.links) return []; return R.links.filter(L => L.round === _cb.round && L.from && L.to && !L.from.dead && !L.to.dead && L.to.health > 0); }
// TRICKSTER's walk away, at its slot: to the hex it can reach this turn farthest from yours (the nearer its own forms on a tie); null: none farther than where it stands
function _ccAway(a) {
    const R = typeof _cbReachable === "function" ? _cbReachable(a) : null; if (!R) return null; const yours = _ccYours(), own = _ccForms().filter(b => b !== a);
    const far = c => { let d = Infinity; for (const t of yours) { const q = _cbSq(t); d = Math.min(d, Math.hypot(q[0] - c[0], q[1] - c[1])); } return d; }, mate = c => { let d = 0; for (const b of own) { const q = _cbSq(b); d += Math.hypot(q[0] - c[0], q[1] - c[1]); } return d; };
    const s = _cbSq(a); let best = null, bf = far(s) + 0.5, bm = Infinity;
    for (const k of R.ends) { const c = R.at.get(k), f = far(c), m = mate(c); if (f > bf + 1e-6 || (Math.abs(f - bf) <= 1e-6 && m < bm)) { best = k; bf = f; bm = m; } }
    return best ? _cbPathTo(R, best) : null;
}
// BULWARK's line, at its walk (js/cardbattle.js _cbNextFoe): its walk cut where it would step more than `line` hexes from the hex it began on; null: no step left (it holds)
function circuitWalkTrim(a, walk) {
    const R = _ccRob(); if (!R || !R.plan || !R.plan.line || !_ccMine(a) || !walk) return walk; const h = R.home && R.home.get(a); if (!h) return walk;
    const out = [], H = { x: h[0], y: h[1] }; let lim = Math.max(R.plan.line, _cbHexDist(a, H)); const own = a._ccHeldAt === _ccHeldKey(_cb.round - 1) && R.lineAt !== _ccHeldKey(_cb.round); if (own) lim++;   // (it held last round and the line cannot come up, at yours already: one step of its own, past its place)
    for (const c of walk) { const e = _cbHexDist({ x: c[0], y: c[1] }, H); if (e > lim) break; if (!own && e <= R.plan.line) lim = R.plan.line; out.push(c); }   // (one left behind its line, which came up while it blocked, walks back to it, round a friend in its way: no farther from its place than it stood)
      // (points, not fighters: _cbSq reads their x and y)
    if (!out.length) a._ccHeldAt = _ccHeldKey(_cb.round);   // (it holds this round: stuck again in the next, its line comes up, _ccLineUp)
    return out.length ? out : null;
}
// ── AT ITS SLOT (js/cardbattle.js _cbNextFoe, its prey chosen and not held): an ACTION card is its turn (a word, the turn lost to it); else its MODIFY cards go on the hit it is about to make ──
function circuitCardsSlot(a, prey, glitch) {   // (its turn, and for a robot that explains itself, what it does and why: js/circuittalk.js)
    const R0 = _ccRob(), p0 = R0 && R0.plays ? R0.plays.get(a) : null, cast = p0 && p0.cast ? { n: p0.cast.n } : null, res = typeof comboCard === "function" ? comboCard(a, () => _ccSlot0(a, prey, glitch)) : _ccSlot0(a, prey, glitch); if (typeof circuitTalkMove === "function" && R0 && circuitCardsOn() && _ccMine(a)) circuitTalkMove(a, prey, res, cast); return res;
}
function _ccSlot0(a, prey, glitch) {
    const R = _ccRob(); if (!circuitCardsOn() || !_ccMine(a)) return null; const play = R.plays.get(a); if (!play) return null;
    a._ccWhy = play.why || null;   // (ITS REASON, said in the banner with its turn: js/cardbattle.js _cbFoeSay)
    if (play.hold) { const w = play.hold; play.hold = null; return w; }   // (CHANNELER: a Mage form that keeps its saved energy: its turn, said)
    if (play.retreat) { play.retreat = false; const walk = glitch ? null : _ccAway(a); if (walk) return { walk, word: play.why || "SLIPS AWAY" }; a._ccWhy = null; }   // (TRICKSTER: away on its own MOVE; nowhere farther: it fights)
    if (play.ult) { play.ult = false; if (!glitch && groundFoeSinkhole(a, 1)) { R.played.push({ round: _cb.round, id: "sinkhole", form: _cbLogName(a) }); return "SINKHOLE"; } _ccBack(a, play.paid); play.paid = []; }   // (QUAKE's SINKHOLE: its turn; none of yours in reach now, its energy back and its hit as usual)
    if (play.act) { const id = play.act; let C = cardWayCard(id, play.way); if (_cb.twEcho) C = _cb.twEcho; else { if (typeof coPlayed === "function") C = coPlayed(R, id, C, coRecOf(R, id, a)); if (typeof teamworkCard === "function") C = teamworkCard(R, id, C, null, a); }   /* (TEAMWORK: js/teamwork.js; twEcho: MOREWATT!'s 2nd card, on a second form) */ if (play.tgt && typeof teamworkGone === "function" && teamworkGone(play.tgt)) play.tgt = _cbNearest(a, _ccYours());   /* (HIGH DOSE, TIME RELEASE, back from CRYOSTASIS: js/companycards.js) */ play.act = null; let what = "";   /* (play.tgt: the one of yours an arena style's card was aimed at) */
        if (play.link && !play.link.dead) R.links.push({ from: a, to: play.link, round: _cb.round });   // (THE SETUP, SEEN: its link, drawn from now till the round ends)
        if (id === "mark" && prey && _cbCanHit(a, prey, "basic")) { _cbTcStatus(prey, C.status, C.turns, a); what = _cbLogName(prey) + " SHREDDED"; }
        else if (C.contagion) { const t = play.tgt; let n = 0; if (t && !t.dead && t.health > 0) for (const u of _ccYours()) if (u !== t && _cbHexDist(u, t) <= 1) { _cbTcStatus(u, "poison", C.turns, a); n++; } what = n + " OF YOURS POISONED"; }
        else if (C.dump && C.self) { const n = cardDump(a, C.dump, C.name); what = n + (n === 1 ? " CARD" : " CARDS") + " OF YOUR DECK DUMPED"; }   // (BAD BATCH)
        else if (C.recycle && C.now) { const n = cardRecycle(a, C.recycle, C.name); what = n + (n === 1 ? " CARD" : " CARDS") + " BACK INTO ITS DECK"; }   // (SPRING TIDE)
        else if (C.wash) { const n = _ccWashOn(a).reduce((k, u) => k + _cbTcWash(u), 0), k = n ? cardRecycle(a, Math.min(C.recycle, n), C.name) : 0; what = n + (n === 1 ? " STATUS" : " STATUSES") + " WASHED OFF" + (k ? " · " + k + " RECYCLED" : ""); }
        else if (C.soakBurn) { let n = 0, wet = 0; for (const u of _ccYours()) { n++; if (u.soaked > 0) wet++; applyDamage(u, Math.max(1, (a.power || 1) * C.tide), a, null, false, false, typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null); if (!u.dead && u.health > 0 && _cbRnd() < C.knock) cardBattlePush(u, u.x - a.x, u.y - a.y, 1); }
            const k = cardFoeBurn(a, C.soakBurn * wet, C.name); what = n + " OF YOURS HIT" + (k ? " · " + k + (k === 1 ? " CARD" : " CARDS") + " OF YOUR DECK BURNED" : ""); }   // (CRUSHING TIDE, as yours)
        else if (C.kindle) { if (cardLoadWhy(C, a, _ccRob())) what = "NOT ENOUGH HEALTH"; else { circuitEnergyGive(a, a.element, 1); const k = cardDraw(a, C.cards, C.name), hp = cardHealthTake(a, cardLoadHp(C, _ccRob())); what = "+1 ENERGY" + (k ? " · DRAWS " + k : "") + (hp ? " · " + hp : ""); } }   // (KINDLE, as yours)
        else if (C.cap) { const k = cardDraw(a, C.cards, C.name); a._cbCap = (a._cbCap || 0) + C.cap; what = "DRAWS " + k + " · ITS NEXT SECONDARY 1 LESS"; }   // (CAPACITOR, as yours)
        else if (C.quake) { let n = 0; for (const u of _ccWithin(a, C.quake)) { n++; applyDamage(u, Math.max(1, (a.power || 1) * C.tide), a, null, false, false, typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null); if (!u.dead && u.health > 0) cardBattlePush(u, u.x - a.x, u.y - a.y, 1); } what = n + " OF YOURS HIT AND PUSHED"; }   // (QUAKE, as yours)
        else if (C.cave) { const L = _ccYours().filter(u => _cbCaved(a, u, C)); for (const u of L) applyDamage(u, Math.max(1, (a.power || 1) * C.tide), a, null, false, false, CARD_HIT_CAVE); const k = cardFoeBurn(a, C.caveBurn * L.length, C.name); what = L.length + " OF YOURS HIT" + (k ? " · " + k + (k === 1 ? " CARD" : " CARDS") + " OF YOUR DECK BURNED" : ""); }   // (CAVE-IN, as yours: those SLOWED and near it now)
        else if (C.slide) { const L = _ccWithin(a, C.slide), s = cardSlideShare(C, a); for (const u of L) applyDamage(u, Math.max(1, (a.power || 1) * C.tide * s), a, null, false, false, typeof DMG_HIT_SMASH !== "undefined" ? DMG_HIT_SMASH : null); const k = cardFoeBurn(a, C.slideBurn * L.length, C.name); what = L.length + " OF YOURS HIT · " + Math.round(s * 100) + "% OF A BASIC HIT" + (k ? " · " + k + (k === 1 ? " CARD" : " CARDS") + " OF YOUR DECK BURNED" : ""); }   // (LANDSLIDE, as yours)
        else if (C.truck) { const k = cardDumpOwn(a, C.dumpOwn, C.name), L = _ccWithin(a, C.truck); for (const u of L) cardBattlePush(u, u.x - a.x, u.y - a.y, C.push); what = k + " OF ITS CARDS DUMPED · " + L.length + " OF YOURS PUSHED"; }   // (DUMP TRUCK, as yours)
        else if (C.dig) { const k = cardDig(a, C.dig, C.name); what = k + " ENERGY DUG"; }   // (PAY DIRT, as yours; in its next hand)
        else if (C.stride) { const t = play.tgt; a._cbStride = (a._cbStride || 0) + C.stride; if (t && !t.dead && t.health > 0 && _cbHexDist(a, t) <= C.range) { _cbTcStatus(t, C.status, C.turns, a); what = _cbLogName(t) + " SLOWED · "; } what += "ITS NEXT MOVE +" + C.stride + " HEX"; }   // (TREMOR STEP, as yours)
        else if (C.phase) { const t = play.tgt, L = _ccYours(), b = t && !t.dead && t.health > 0 && _cbHexDist(a, t) <= C.range ? _cbPhaseMate(a, t, L) : null, p = b && _cb.slots.get(t), q = b && _cb.slots.get(b);   // (PHASE SWAP, as yours)
            if (p && q) { _cb.slots.set(t, { x: q.x, y: q.y }); _cb.slots.set(b, { x: p.x, y: p.y }); _cbShoved(t); _cbShoved(b); _cbTcStatus(t, C.status, C.turns, a); _cbTcStatus(b, C.status, C.turns, a); const k = cardFoeBurn(a, C.deckBurn, C.name); what = _cbLogName(t) + " AND " + _cbLogName(b) + " TRADE PLACES" + (k ? " · " + k + (k === 1 ? " CARD" : " CARDS") + " OF YOUR DECK BURNED" : ""); } else what = "NOBODY TO SWAP"; }
        else if (C.swap) { const b = _ccSwapWith(a, _ccForms(), C.swap), p = b && _cb.slots.get(a), q = b && _cb.slots.get(b); if (p && q) { _cb.slots.set(a, { x: q.x, y: q.y }); _cb.slots.set(b, { x: p.x, y: p.y }); what = "TRADES PLACES WITH " + _cbLogName(b); } else what = "NOBODY TO TRADE WITH"; }   // (SWAP, as yours)
        else if (C.wall || C.intercept || C.haze) return C.name;   // (SHIELD WALL, INTERCEPT, SMOKE BOMB: said and done as the round began to play out, circuitCardsNow; this is its turn)
        else if (C.cloud || C.field) { const st = C.status || "poison"; let n = 0; for (const u of _ccWithin(a, C.cloud || C.field)) { _cbTcStatus(u, st, C.turns, a); n++; } const b = C.fieldBurn ? cardFoeBurn(a, C.fieldBurn * n, C.name) : 0; what = n + " OF YOURS " + (st === "glitch" ? "GLITCHED" : "POISONED") + (b ? " · " + b + (b === 1 ? " CARD" : " CARDS") + " OF YOUR DECK BURNED" : ""); }
        else if (C.pull && C.target) { const t = play.tgt; if (t && !t.dead && t.health > 0 && _cbHexDist(a, t) <= C.range) { if (C.status) _cbTcStatus(t, C.status, C.turns, a); const q = _cbSq(a); cardBattlePull(t, q[0], q[1], C.pull); what = _cbLogName(t) + " PULLED " + C.pull + " HEXES"; } }
        else if (C.snooze) { a._cbSnooze = _cb.round; what = cardSnoozeSay(C); }   // (SNOOZE BUTTON, as yours: js/loadedenergy.js)
        else if (C.steady) { a._cbSteady = true; what = "ITS NEXT ATTACK CANNOT MISS"; }   // (STEADY, as yours: spent on its next attack, circuitCardsSlotEnd)
        else if (C.forge) { what = forgeIn(a, play.forge || []); play.forge = null; }   // (METAL's, as yours: js/forge.js)
        else if (C.shrap || C.thin || C.swallow) what = forgeAct(C, a, _ccYours());
        else if (C.care) { const k = cardCare(a, C); what = "HEALED " + Math.round(C.care * 100) + "%" + (k ? " · " + k + (k === 1 ? " STATUS" : " STATUSES") + " GONE" : ""); }   // (CAUTERIZE, COLD PACK, as yours)
        else if (C.mend) { const b = _ccAlly(a, C.near, _cbHurt); if (b) healUnit(b, b.maxHealth * C.mend, a); what = (b ? _cbLogName(b) : "IT") + " HEALED " + Math.round(C.mend * 100) + "%"; }   // (MEND, CLEANSE, RESTORE, PERENNIAL and STAND FIRM, as yours)
        else if (C.cleanse) { const b = _ccAlly(a, C.near, _cbStatusCount), n = b ? _cbTcWash(b) : 0; what = n ? n + (n === 1 ? " STATUS" : " STATUSES") + " OFF " + _cbLogName(b) : "NOTHING TO TAKE OFF"; }
        else if (C.restore) { let n = 0; for (const b of _ccForms()) { healUnit(b, b.maxHealth * C.restore, a); n += circuitEnergyGive(b, b.element, 1) || 0; } what = "ITS WHOLE SIDE HEALED " + Math.round(C.restore * 100) + "% \u00b7 +" + n + " ENERGY"; }
        else if (C.spring) { const s = cardSpringShare(C, R); for (const b of _ccForms()) healUnit(b, b.maxHealth * s, a); what = "ITS WHOLE SIDE HEALED " + Math.round(s * 100) + "%"; }
        else if (C.firm) { const b = _ccAlly(a, 0, _cbHurt); if (b) { b._cbFirm = true; b._cbFirmBy = a; } what = (b ? _cbLogName(b) : "IT") + " CANNOT FALL BELOW 1 HEALTH"; }
        else if (C.snack) { healUnit(a, a.maxHealth * C.snack, a); what = "HEALED " + Math.round(C.snack * 100) + "%"; }   // (SNACK, SPARE CHANGE, RAIN CHECK, as yours)
        else if (C.spare) { const k = circuitEnergyGive(a, ENERGY_NONE, C.spare); cardSpareOn(a, k); what = "+" + k + " NEUTRAL ENERGY"; }
        else if (C.load && !C.snooze) { if (cardLoadWhy(C, a, _ccRob())) what = "NOT ENOUGH HEALTH"; else what = cardLoadPlay(a, C); }   // (ENERGY AT A PRICE, as yours: js/loadedenergy.js)
        else if (C.rain) { const k = cardDraw(a, C.rain, C.name); what = "DRAWS " + k; if (C.side) (a._cbSides = a._cbSides || []).push(C); }   // (HEAD RUSH: its side effect once its turn is over, circuitCardsSlotEnd)
        else if (C.release) { const t = play.tgt && !play.tgt.dead && play.tgt.health > 0 ? play.tgt : _ccYours()[0]; if (t) _cbTcStatus(t, C.status, C.turns, a); what = (t ? _cbLogName(t) + " " : "") + "POISONED FOR " + C.turns + (C.turns === 1 ? " TURN" : " TURNS"); }   // (TIME RELEASE, as yours)
        else if (C.pass) { const t = play.tgt && !play.tgt.dead && play.tgt.health > 0 ? play.tgt : _ccYours()[0], n = t ? cardPassOn(a, _ccForms(), t) : 0; what = n + (n === 1 ? " STATUS" : " STATUSES") + (t ? " TO " + _cbLogName(t) : ""); }   // (PASS IT ON, as yours: js/cardburn.js)
        else if (C.roll) { a._cbRoll = Math.max(a._cbRoll || 0, C.roll); a._cbRollN = a._cbRollN || 0; what = "EACH KNOCKOUT: ITS ATTACKS +" + Math.round(C.roll * 100) + "%"; }
        if (_cb.twEcho) return null; _ccTell(a, id, what + cardWaySay(C), C); _ccInstCard(a, id); if (!C.quick) return C.name; }   // (QUICK CARDS, as yours: a quick card is no form's turn: its cast or its hit follows, below)
    if (play.cast) { const c = play.cast; play.cast = null;   // (R4: its Secondary or Ultimate, cast by the battle: js/cardbattle.js _cbFoeCast; GLITCHED, no special, as yours: its energy back)
        if (glitch) { _ccBack(a, play.castPaid); play.castPaid = []; } else { _ccModsOn(a, play); return { cast: c.kind, id: c.id, aim: c.aim }; } }
    if (play.jab) { play.jab = false; if (!glitch && _cb.turn && _cb.turn.queue) { a._cbJabR = _cb.round; _cb.turn.queue.unshift(a); _ccTell(a, "jab", "TWO ORDERS THIS ROUND, ITS ATTACKS AT HALF"); _ccInstCard(a, "jab"); } }   // (JAB: its second order right after its first, circuitCardsAgain)
    const can = !glitch && prey && _cbCanHit(a, prey, "basic"); if (!can) { a._cbModsOn = null; return null; }   // (it walks: its cards are gone with the round, as yours)
    if (a.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined") { const p = _ccPay(a, Math.max(0, MAGE_BASIC_COST - (typeof teamworkLess === "function" ? teamworkLess(_ccRob()) : 0)), null); if (!p) return "NO ENERGY"; a._dkPaid = p; }   // (A MAGE'S PRIMARY ATTACK COSTS ENERGY, its as yours)
    if (play.link && !play.link.dead && play.mods.length) R.links.push({ from: a, to: play.link, round: _cb.round });   // (THE SETUP, SEEN: HUNTER's PIERCE as it strikes)
    _ccModsOn(a, play); _ccInstEl(a, a.element);   // (its basic hit counts its element for its Instinct, as yours: R4)
    return null;
}
function _ccModsOn(a, play) {   // its MODIFY cards on the attack it makes now
    const tw = typeof teamworkEchoes === "function" ? teamworkEchoes(a) : []; if (!play.mods.length && !tw.length) return;   /* (MOREWATT!'s 2nd card, on a friend's attack too) */
    for (const m of play.mods) if (m.C.temper && typeof diceTemperApply === "function") diceTemperApply(a, +m.C.temper);   // TEMPER card: its showing face upgraded for the round
    for (const m of play.mods) if (m.C.rest && typeof _cbRestSet === "function") _cbRestSet(a, m.C);   /* (OVERCHARGE: it rests next round, as yours) */
    a._cbModsOn = play.mods.map(m => m.C).concat(tw); for (const m of play.mods) { if (typeof teamworkCard === "function") { const C = teamworkCard(_ccRob(), m.id, m.C, null, a); a._cbModsOn[a._cbModsOn.indexOf(m.C)] = C; m.C = C; } _ccTell(a, m.id, "ON ITS HIT" + cardWaySay(m.C) + cardFedSay(m.C) + cardRockSay(m.C, a), m.C); _ccInstCard(a, m.id); } play.mods = []; if (typeof cardBattleSpark === "function") cardBattleSpark(a);   // (A MODIFY CARD'S SPARK on its form's hex as its cards go on: js/cardbattle.js, as yours)
}
function circuitCardsSlotEnd() { if (!_ccRob()) return; for (const a of _cb.foes) if (a) { const S = (a._cbSides || []).concat((a._cbModsOn || []).filter(C => C.side)); a._cbSides = null; if (S.length) _ccSide(a, S); if (a._cbModsOn) a._cbModsOn = null; a._ccWhy = null; if (a._cbSteady && a._cbAtkRound === _cb.round) a._cbSteady = false; } }   // (STEADY: spent on the attack it just made)
// ITS SIDE EFFECTS (NEWPEAK's, 2026-12-29: DOUBLE DOSE, HEAD RUSH, COLD SWEAT; js/cardburn.js cardSideOn): POISONED as an enemy is, it hits 40% weaker: once its turn is over (its block's as it goes up), so its next attack is the weaker one
function _ccSide(a, L) { for (const C of L) { const s = cardSideOn(a, C, null); if (s) _cbLogAdd(_cbLogName(a) + s + " \u00b7 " + C.name, "foe"); } }
// JAB's SECOND ORDER (js/cardbattle.js _cbNextFoe): an attack on its prey from where it stands now, a Mage's paid for as its first; false: none in reach, GLITCHED or no energy: no second order
function circuitCardsAgain(a, prey, glitch) {
    if (glitch || !circuitCardsOn() || !_ccMine(a) || !prey || !_cbCanHit(a, prey, "basic")) return false;
    if (a.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined") { const p = _ccPay(a, Math.max(0, MAGE_BASIC_COST - (typeof teamworkLess === "function" ? teamworkLess(_ccRob()) : 0)), null); if (!p) return false; a._dkPaid = p; }
    _ccInstEl(a, a.element); return true;
}
// ITS GUARD CARDS ON ITS BLOCK, as it goes up (js/cardbattle.js): HUNKER's softened first hit, BASTION, ELEMENTAL BLOCK, PUSHBACK, BRACE: the marks yours have (js/cardbattle.js _cbTcMarks, cardBattleGuard)
const _CC_GUARD_SAY = C => C.soften ? "FIRST HIT " + Math.round((1 - C.soften) * 100) + "% LESS" : C.bastion ? "FIRST " + C.bastion + " HITS DO NOTHING" : C.firewall ? "FIRST HIT DOES NOTHING, ITS ATTACKER BURNS" : C.perfect ? "FIRST HIT DOES NOTHING" : C.pushback ? "PUSHES THE FIRST TO HIT IT" : C.brace ? "TILL NEXT ROUND'S END" : C.hazmat ? "POISONS EACH ATTACKER" : C.breakwater ? "EACH HIT RECYCLES A CARD" : C.layered ? "EACH HIT FORGES A CARD OF ITS DECK ONTO IT" : C.sink ? sinkSay(C) : C.gabion ? "EACH HIT LESS FOR EVERY CARD IN ITS DISCARD PILE" : "";
function circuitCardsBlock(a) {
    if (typeof circuitTalkBlock === "function") circuitTalkBlock(a);   // (a robot that explains itself: why this one blocks, js/circuittalk.js)
    const R = _ccRob(), play = R && R.plays.get(a), L = play && (play.guards || (play.guard ? [play.guard] : [])); if (!L || !L.length) return; play.guards = play.guard = null;
    for (const id of L) { const C = CARD_CHANCE[id]; if (!C) continue; _cbTcMarks(a, C, null); _ccTell(a, id, _CC_GUARD_SAY(C)); if (C.side) _ccSide(a, [C]); _ccInstCard(a, id); }
}
// SHIELD WALL AND INTERCEPT, ITS (js/cardbattle.js _cbSpeedStart, with the blocks): up before anyone acts; nothing from a form held or glitched
function circuitCardsNow() {
    const R = _ccRob(); if (!R || !R.plays) return; for (const [a, play] of R.plays) { const id = play && play.now, C = id ? CARD_CHANCE[id] : null; if (!C) continue; play.now = null; if (!_cbFoeOk(a) || a.frozen || a.asleep > 0 || a.stunned > 0 || a.glitched > 0) continue;
        if (C.wall) { const L = _ccForms().filter(b => b === a || _cbHexDist(a, b) <= 1); for (const b of L) b._cbHalf = C.wall; _ccTell(a, id, L.length + (L.length === 1 ? " FORM TAKES" : " FORMS TAKE") + " HALF DAMAGE"); }
        else if (C.haze) { const w = cardHazePlay(a, id, C); _ccTell(a, id, w ? w.slice(C.name.length + 3) : ""); }   // (SMOKE BOMB: this round its thickest for both sides, as yours)
        else { a._cbIntercept = C.intercept; _ccTell(a, id, "TAKES THE FIRST HIT ON A FRIEND NEAR IT"); } _ccInstCard(a, id); }
}
// ── THE ROUND ENDS (ENERGY FROM INSTINCT, 2026-12-20): what a saving style saves is pulled from its bank onto its form (QUAKE's DUSTJAW of its element till it holds its SINKHOLE's cost,
//    CHANNELER's battery of its element), as you pull energy onto a follower; another element's energy on a form lapses; then its Instinct level's energy into its bank, within its cap.
//    The rest of its bank stays for its next round (it was: every card of its hand onto its forms, the form holding least, the rest to its used pile) ──
function circuitCardsRoundEnd() {
    const R = _ccRob(); if (!R) return; circuitCardsSlotEnd(); if (R.plays) for (const [, p] of R.plays) if (p && p.forge) { for (const x of p.forge) R.tc.used.push(x); p.forge = null; }   /* (HAMMERED IN whose form never came to its turn: its cards to the pile) */ if (typeof habitRoundEnd === "function") { habitReturn(R); habitRoundEnd(R); }   // (RETURN for what was paid as the round played, then PEARL, before its energy is placed: js/habits.js)
    const stick = typeof cardBattleStickOn === "function" && cardBattleStickOn(); if (stick) _cbEnSettle(R, R.en.order || _ccForms());   // (ENERGY ON A CREATURE, its as yours, 2026-12-28: its forms' energy into its bank while it has room, the rest stuck on them; before its plan's energy is placed again, below, which is fresh for its next round)
    for (const el of _ccPoolOf(R).slice()) { const B = R.P.surge && R.save && R.save.form, S = R.P.sink ? _ccForms().find(a => _ccSinker(a) && a.element === el && _ccOnN(R, a) < _ccUltCost(a)) : R.P.chew ? _ccForms().find(a => _ccChewer(a) && a.element === el && _ccOnN(R, a) < _ccUltCost(a)) : B && _ccForms().indexOf(B) >= 0 && B.element === el ? B : null;   // (QUAKE: to its DUSTJAW till it holds its SINKHOLE's cost; GRIND: to its GRINDSTONE till it holds FEEDING FRENZY's; CHANNELER: to its battery)
        if (!S) continue; _ccPoolCut(R, _ccPoolOf(R).indexOf(el)); let on = R.en.on.get(S); if (!on) { on = []; R.en.on.set(S, on); } on.push(el); }
    { const th = stick ? null : _ccForms().find(a => a.evolved === "thunderhead" && !a.dead && a.health > 0);   // (GROUNDING ROD, the robot side: first lapsing electric to its Thunderhead; nothing lapses under ENERGY ON A CREATURE)
      if (th) for (const [a, L] of R.en.on) { if (a === th || !a || a.dead || (typeof habitHolds === "function" && habitHolds(a))) continue; const i = L.indexOf("electric"); if (i >= 0 && a.element !== "electric") { L.splice(i, 1); let on = R.en.on.get(th); if (!on) { on = []; R.en.on.set(th, on); } on.push("electric"); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(th) + " · GROUNDING ROD · +1 ELECTRIC", "foe"); break; } } }
    for (const [a, L] of R.en.on) { if (!a || a.dead || !(a.health > 0)) { for (const el of L) R.en.used.push(el); R.en.on.delete(a); a._cbStuck = null; continue; } const [keep, gone] = cardSpareSplit(a, L, stick); for (const el of gone) R.en.used.push(el); if (keep.length) R.en.on.set(a, keep); else R.en.on.delete(a); }
    if (typeof _cbBankGain === "function" && (!cardBattleOneHand() || R.en.gives) && (typeof _cb === "undefined" || _cb.phase === "on")) { const lv = Math.max(1, (R.inst && R.inst.level) || 1), r = _cbBankGain(R, lv, _ccBankCap(R)); R.gain = { round: _cb.round, got: r.got, lost: r.lost };
        _cbLogAdd(R.name + " · INSTINCT LV " + lv + " · +" + r.got + " ENERGY" + (r.lost ? " · " + r.lost + " LOST" : ""), "foe"); }
}
// ── WHAT ITS CARDS DO ON THE BLOWS (asked by js/cardbattle.js): a blow of one of its forms on one of yours, or one of yours on one of its forms ──
function circuitHits(s, t) { return !!_ccRob() && _ccMine(s) && !!_cb.squad && _cb.squad.indexOf(t) >= 0; }   // (a robot form's blow on one of yours: its MODIFY cards act on it)
function circuitStruck(s, t) { return !!_ccRob() && _ccMine(t) && !!_cb.squad && _cb.squad.indexOf(s) >= 0; }   // (one of yours struck one of its forms: BACKLASH, its block's Instinct, HOLD THE LINE)
// ── SETUP, ITS (2027-01-01; js/setupphase.js, docs/INSTINCT-BATTLES.md §9.52): it draws as SETUP begins; at its go it plays at most one card that changes the field, by the best form for it, paid as ever, keeping
// its Mages' energy for their basic hits; no form's turn. WHICH AND WHEN THE AGENT'S, PROVISIONAL (until 2027-01-01 each was a form's turn, chosen in its plan) ──
function circuitSetupDraw() {
    const R = _ccRob(); if (!R || !circuitCardsOn() || R.drawnAt === _ccHeldKey(_cb.round)) return; R.drawnAt = _ccHeldKey(_cb.round); _ccDraw(); R.plays = new Map(); R.plan = null; R.links = []; _ccEvolve(R); _ccIceRound(R, _ccForms(), _ccYours());
}
function circuitSetupPick() {   // { a, id, way, tgt }, or null
    const R = _ccRob(); if (!R || !circuitCardsOn()) return null; _ccHereUp(R, true);
    const all = _ccForms(), forms = all.filter(a => !a.frozen && !(a.asleep > 0) && !(a.stunned > 0) && !(a.glitched > 0) && !(a._cbRest > 0 && a._cbRest === _cb.round)), yours = _ccYours(), K = all.filter(a => a.role === "sniper").length * (typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 1);
    if (!forms.length || !yours.length) return null; const can = (a, t) => _cbCanHit(a, t, "basic"), has = id => R.tc.hand.indexOf(id) >= 0;
    const way = (a, id) => _ccWay(id, 1, (x, w) => { const n = cardWayCost(w, _ccCost(a, x)); return _ccCan(a, n, _ccOwn(x), K) ? n : -1; }), hp = u => u.health / u.maxHealth, low = forms.slice().sort((p, q) => hp(p) - hp(q));
    if (has("swap")) for (const a of low) { const w = way(a, "swap"); if (w !== null && hp(a) < (typeof comboOwed === "function" && comboOwed(a, "flux") ? COMBO_PLAN.swap : 0.5) && _ccThreat(a, yours) && _ccSwapWith(a, all, CARD_CHANCE.swap.swap)) return { a, id: "swap", way: w, tgt: null }; }   // (one badly hurt that yours can come at: out of it, a friend in better health in its place)
    if (has("phase_swap_tc")) { const C = CARD_CHANCE.phase_swap_tc; for (const t of yours.slice().sort((p, q) => p.health - q.health)) for (const a of forms) { const w = way(a, "phase_swap_tc"), m = w !== null && _cbHexDist(a, t) <= C.range && _cbPhaseMate(a, t, yours); if (m && all.some(b => can(b, t) || can(b, m))) return { a, id: "phase_swap_tc", way: w, tgt: t }; } }   // (two of yours it can then strike, both SHREDDED)
    if (typeof snareOn === "function" && snareOn()) { let best = null;   // (SNARE: one of yours pulled over one of his wires, the weakest it can be done to; else as any robot)
        for (const id of ["void_pull", "undertow"]) if (has(id)) for (const a of forms) { const w = way(a, id); if (w === null) continue; const q = _cbSq(a); for (const t of yours) { const d = _cbHexDist(a, t); if (d <= 1 || d > CARD_CHANCE[id].range || !(snarePull(t, q[0], q[1], CARD_CHANCE[id].pull) > 0)) continue; if (!best || hp(t) < hp(best.tgt) - 1e-9) best = { a, id, way: w, tgt: t }; } }
        if (best) return best; }
    for (const id of ["void_pull", "undertow"]) { if (!has(id)) continue; const C = CARD_CHANCE[id]; let best = null;   // (one of yours none of its forms can strike, or that this one cannot, pulled toward it; a Brawler of yours never to a form that is not one; by VOID PULL, no nearer its friends)
        for (const a of forms) { const w = way(a, id); if (w === null) continue; for (const t of yours) { const d = _cbHexDist(a, t); if (d > C.range || d <= 1 || can(a, t) || (a.role !== "brawler" && (_cbRole(t) === "brawler"))) continue; if (id === "void_pull" && yours.length > 1 && !_ccPullGain(a, t, yours, C.pull)) continue;
            const s = (d - C.pull <= Math.max(1, _cbReach(a, t, "basic")) ? 2 : 0) + (all.some(b => can(b, t)) ? 0 : 1) + (1 - hp(t)) + (id === "undertow" && !(t.soaked > 0) ? 0.5 : 0); if (s >= (typeof comboOwed === "function" && comboOwed(a, "flux") ? COMBO_PLAN.pull : 1) && (!best || s > best.s)) best = { s, a, id, way: w, tgt: t }; } } if (best) return best; }
    if (has("dump_truck") && _cbPileLeft(R) > CARD_CHANCE.dump_truck.dumpOwn * 2) for (const a of low) { const w = way(a, "dump_truck"), L = _ccWithin(a, CARD_CHANCE.dump_truck.truck); if (w !== null && L.length && (a.role !== "brawler" || hp(a) < 0.5 || !L.some(t => can(a, t)))) return { a, id: "dump_truck", way: w, tgt: null }; }   // (yours shoved off one that wants room; a healthy Brawler keeps what it can strike)
    if (has("dump_truck") && typeof comboOwed === "function" && _cbPileLeft(R) > CARD_CHANCE.dump_truck.dumpOwn * COMBO_PLAN.truck) for (const a of low) { const w = way(a, "dump_truck"); if (w !== null && comboOwed(a, "rock") && !_ccWithin(a, CARD_CHANCE.dump_truck.truck).length) return { a, id: "dump_truck", way: w, tgt: null }; }   // (LOAD UP, ROCK's job: with nobody to push, for its own pile's sake)
    if (has("smoke_bomb") && !(cardHazeCut() > CARD_CHANCE.smoke_bomb.haze.slice(-1)[0] / 100)) { const a = forms.find(b => way(b, "smoke_bomb") !== null);   // (as it chose in its plan: two of yours or more, and more than its own, with an attack that can miss)
        const at = yours.filter(t => cardBattleSingle(t, "basic", null) && all.some(b => _ccThreat(b, [t]))).length, own = all.filter(b => cardBattleSingle(b, "basic", null) && yours.some(t => can(b, t))).length; if (a && at >= 2 && at > own) return { a, id: "smoke_bomb", way: way(a, "smoke_bomb"), tgt: null }; }
    return null;
}
// THE CARDS THAT MAY ALSO BE PLAYED IN SETUP, ITS (the owner, 2027-01-01: "Anything that way you can see which opponents to look out for"; "more set of cards sounds good"; docs/INSTINCT-BATTLES.md §9.54): with no field
// card to play it may play one of these, so you see who of its acts first, or last and harder, before you plan. Its TREMOR STEP is its form's turn, as yours. In SETUP only, but TREMOR STEP (its plan's too).
// WHICH AND WHEN THE AGENT'S, PROVISIONAL. HAIR TRIGGER, LATE BLOOM and PACE TRADE the owner let them have (2027-01-01: "Let the robots use them"). Not STALK, SMOKE STEP or BAIT: no robot has one, and two of them would need rules on whom YOU may aim at (docs/FACILITY-CIRCUIT.md §4).
const CIRCUIT_SETUP = { finish: 0.35, hurt: 0.5, well: 0.5 };
function circuitSetupAlso() {   // the card played ({ name, id, u }), or null
    const R = _ccRob(); if (!R || !circuitCardsOn()) return null; const all = _ccForms(), forms = all.filter(a => !a.frozen && !(a.asleep > 0) && !(a.stunned > 0) && !(a.glitched > 0) && !_cbResting(a)), yours = _ccYours(); if (!forms.length || !yours.length) return null;
    const K = all.filter(a => a.role === "sniper").length * (typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 1), has = id => R.tc.hand.indexOf(id) >= 0, hp = u => u.health / u.maxHealth, hits = a => yours.filter(t => _cbCanHit(a, t, "basic"));
    const way = (a, id) => _ccWay(id, 1, (x, w) => { const n = cardWayCost(w, _ccCost(a, x)); return _ccCan(a, n, _ccOwn(x), K) ? n : -1; }), L = cardBattleRoundOrder(), at = u => L.findIndex(q => q.u === u), ahead = a => yours.some(t => at(t) >= 0 && at(t) < at(a));
    const pay = (a, id, w) => { const paid = _ccWayPay(a, id, w); if (paid) _ccUse(id, w, a, paid); return !!paid; }, done = (a, id, what) => { _ccTell(a, id, what); if (a) _ccInstCard(a, id); return { name: CARD_CHANCE[id].name, id, u: a || forms[0] }; };
    const float = (a, id) => { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text: CARD_CHANCE[id].name, color: "#ff4a5a", size: 13, life: 60, vy: -0.04 }); }, plain = a => a._cbHairR !== _cb.round && a._cbLateR !== _cb.round;
    if (has("hair_trigger")) for (const a of forms.slice().sort((p, q) => (q.power || 0) - (p.power || 0))) { const w = plain(a) && ahead(a) ? way(a, "hair_trigger") : null; if (w === null || !(hits(a).some(t => hp(t) <= CIRCUIT_SETUP.finish) || (hits(a).length && hp(a) < CIRCUIT_SETUP.hurt && _ccThreat(a, yours)))) continue;   // (to finish one before it acts, or to strike before it falls)
        if (!pay(a, "hair_trigger", w)) continue; const C = cardWayCard("hair_trigger", w); a._cbHairR = _cb.round; a._cbHairOk = C.clean ? _cb.round : 0; float(a, "hair_trigger"); return done(a, "hair_trigger", "IT ACTS FIRST" + (C.clean ? "" : " \u00b7 ITS ATTACK \u221225%")); }
    if (has("late_bloom")) for (const a of forms.slice().sort((p, q) => at(q) - at(p))) { const w = plain(a) && hits(a).length && hp(a) >= CIRCUIT_SETUP.well ? way(a, "late_bloom") : null; if (w === null || !pay(a, "late_bloom", w)) continue;   // (its slowest that can strike and is well)
        a._cbLateR = _cb.round; float(a, "late_bloom"); return done(a, "late_bloom", "IT ACTS LAST \u00b7 ITS ATTACK +50%"); }
    for (const id of ["overclock", "pace_trade"]) { if (!has(id)) continue; const C = CARD_CHANCE[id], n = cardTeamCost(R, id); if (_ccPoolOf(R).length < n + K || (C.teamEl && _ccPoolOf(R).indexOf(C.teamEl) < 0)) continue;   // (the robot's own, from its hand and bank)
        let pair = null; if (C.teamFast) { const out = forms.filter(a => !hits(a).length && !(a._cbOverUntil >= _cb.round)); if (!out.length || out.length * 2 < forms.length) continue; }   // (half its forms or more reach nobody from where they stand)
        else { for (const a of forms) { if (!hits(a).length || !plain(a)) continue; const b = forms.find(b => b !== a && plain(b) && !hits(b).length && at(b) < at(a) && yours.some(t => at(t) > at(b) && at(t) < at(a))); if (b) { pair = [a, b]; break; } } if (!pair) continue; }   // (one that can strike takes the earlier place of one that cannot, past one of yours)
        const tp = []; for (let k = 0; k < n; k++) { const i = C.teamEl && k === 0 ? _ccPoolOf(R).indexOf(C.teamEl) : 0; tp.push(_ccPoolCut(R, i)); R.en.used.push(tp[k]); } _ccUse(id, "", null, tp);
        if (pair) { (_cb.pace = _cb.pace || []).push([pair[0], pair[1], true]); pair.forEach(a => float(a, id)); const r = done(null, id, _cbLogName(pair[0]) + " AND " + _cbLogName(pair[1]) + " TRADE PLACES IN THE ORDER"); r.u = pair[0]; return r; }
        for (const a of all) { a._cbOverUntil = _cb.round + (C.turns || 1) - 1; float(a, id); } return done(null, id, "EACH WALKS " + C.teamFast + " HEX FARTHER FOR " + (C.turns || 1) + " TURNS"); }
    if (has("tremor_step") && forms.length > 1) { const C = CARD_CHANCE.tremor_step; for (const a of forms) { if (hits(a).length) continue; const w = way(a, "tremor_step"); if (w === null) continue;   // (by one that reaches nobody, on one of yours that another of its can strike: SLOWED before anybody plans)
        const t = yours.filter(t => !_ccSlow(t) && _cbHexDist(a, t) <= C.range && forms.some(b => b !== a && _cbCanHit(b, t, "basic"))).sort((p, q) => hp(p) - hp(q))[0]; if (!t) continue; const paid = _ccWayPay(a, "tremor_step", w); if (!paid) continue;
        _ccUse("tremor_step", w, a, paid); R.plays = new Map([[a, { mods: [], act: "tremor_step", way: w, tgt: t, paid, why: null, link: null }]]); if (typeof comboCard === "function") comboCard(a, () => _ccSlot0(a, t, false)); else _ccSlot0(a, t, false); R.plays = new Map(); a._ccWhy = null; a._cbRest = _cb.round; a._cbRestBy = "tremor_step"; return { name: C.name, id: "tremor_step", u: a }; } }
    return null;
}
function circuitSetupPlay() {   // its go: the card it played ({ name, id, u: its form }), or null (nothing to play)
    const R = _ccRob(), P = circuitSetupPick(); if (!P) { if (R) cardHereBack(R); return circuitSetupAlso(); } let paid = null; if (P) paid = _ccWayPay(P.a, P.id, P.way); if (!P || !paid) { if (R) cardHereBack(R); return null; }
    const C = CARD_CHANCE[P.id], play = { mods: [], act: P.id, way: P.way, tgt: P.tgt, paid, why: null, link: C.pull ? P.tgt : null }; _ccUse(P.id, P.way, P.a, paid); cardHereBack(R); R.plays = new Map([[P.a, play]]);
    if (C.haze) { play.act = null; play.now = P.id; circuitCardsNow(); } else if (typeof comboCard === "function") comboCard(P.a, () => _ccSlot0(P.a, P.tgt, false)); else _ccSlot0(P.a, P.tgt, false); if (C.swap) _ccTrade(R, _ccForms()); R.plays = new Map(); P.a._ccWhy = null; return { name: C.name, id: P.id, u: P.a };
}
