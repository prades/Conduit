// ─────────────────────────────────────────────────────────
//  UNIT INFO — the INFO tab on every card: a follower's attacks, jobs and stats
// ─────────────────────────────────────────────────────────
// REPORTED: "I would like an info tab for each of the followers and their different attacks and jobs", "on each card". Every card (the Command
// Center's roster cards, the phone roster) has an INFO button that opens this. REDESIGNED 2026-12-23 (the owner: the info page in "the new glass
// look", "not just a texture swap", "real breathable pop out that show the picture", "show some attack pictures if possible", "compact" with a
// "flip sort of index"; then: the index at the top of the pop-out, and the same pop-out from the Command Center roster): a glass pop-out, the
// creature's picture large and breaking out of its stage, an index of tabs across the top (OVERVIEW / ATTACKS / PASSIVE / STATS) with flip
// arrows, dots, swipe and arrow keys, and a small hex-shape picture on every attack. Same data, no rules changed; JOBS lives in STATS (and the
// stance on OVERVIEW), the passive gets its own page. The Command Center roster, battle plates, radial menu and squad tray all open this same
// pop-out through unitInfoOpen.
// LIVING IN 3D (2026-12-24, the owner: "whenever I'm looking at the index of the creature I want the creature to be breathing, living and
// breathing in 3D space"): the stage picture is augmented by the creature's own 3D model on a hex pedestal (view3d/indexstage.js),
// breathing — its model's idle pose continuous plus a subtle bob/sway/squash by element. Same pop-out, so every path that opens it
// (Command Center roster, bottom squad roster/tray, battle plates, radial) gets the living creature. The static picture stays
// underneath as the fallback: no 3D view, no model, or any failure leaves it standing. One rAF loop while open, cancelled and the
// stage's GL context let go on close (unitInfoClose), so nothing runs or holds the GPU behind a shut pop-out.
// SCROLL ARROWS, NO SCROLLBAR (2026-12-24, the owner, of the overview: he hates the scrollbar; finger-drag scrolling stays, with two big
// grey dulled arrows, one at the top and one at the bottom of the scrolling area, so the player knows it scrolls): the native bar is hidden
// on the shared page body (every index tab), touch/wheel scrolling is untouched, and the arrows dim at the end they cannot go past and
// vanish when a page fits. They also tap-scroll by most of a page.
// The numbers are the game's own constants (evolution.js, species.js, elements.js), read, not retyped, so the page cannot drift from play.
// The Ultimates are each evolved form's own (js/elements.js FORM_ULTIMATES, since build 2026-11-09b): each works within ULT_REACH tiles of the follower. An unevolved follower has none; a form
// without one of its own is flagged (followerUltPending): NOT DESIGNED YET.
const ROLE_INFO = {
    brawler: { label: "BRAWLER",    text: "Closes in and fights up close." },
    sniper:  { label: "MAGE",       text: "Fires from a distance." },
    camper:  { label: "TECHNICIAN", text: "Holds a post." },
};
const _uiSec = f => Math.round(f / 60 * 100) / 100 + " s";   // (to the hundredth, no trailing zeros: the second attacks' halved times are 2.75 s and the like since build 2026-11-10a)
const _uiX = n => n + "×";

// A Mage's Secondary where the fights are card battles: its reach there (js/cardbattle.js _cbMageCap), not the real-time move's
function _uiMageReach(a, id, rows) {
    if (!a || a.role !== "sniper" || typeof CARD_BATTLE === "undefined" || !CARD_BATTLE.on || !CARD_BATTLE.energy || typeof moveReach !== "function" || typeof _cbMageCap !== "function") return rows;
    if (typeof CARD_SHAPES !== "undefined" && CARD_SHAPES[id] && CARD_SHAPES[id].kind === "ring") return rows;   // (round itself: nothing is aimed)
    const r = moveReach(id), n = _cbMageCap(a, r); return n < r ? rows.map(q => q[0] === "REACH" ? ["REACH", n + " hexes"] : q) : rows;
}
// A signature move, as rows ([label, value]) read off the constants.
const MOVE_INFO = {
    "PETAL BLAZE":     () => [["REACH", BLOOM_RADIUS + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("petal_blaze"))], ["DAMAGE", _uiX(BLOOM_MULT) + " power"], ["EFFECT", "A ring of fire hits everything around it and sets it burning for " + _uiSec(BLOOM_BURN)]],
    "QUILL BURST":     () => [["REACH", QUILL_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("quill_burst"))], ["QUILLS", QUILL_COUNT + ", all at once, fanned " + QUILL_FAN + "°"], ["DAMAGE", _uiX(QUILL_MULT) + " power a quill"], ["EFFECT", "Crystal quills fly out together; each stops at the first enemy it touches. No piercing, no splash: up close one enemy can take them all, far off they spread"]],
    "ARC VOLLEY":      () => [["REACH", REAVER_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("arc_volley"))], ["DAMAGE", _uiX(REAVER_MULT) + " power"], ["EFFECT", "A charged arc that jumps to " + REAVER_CHAIN + " more enemies"]],
    "MAELSTROM": () => [["REACH", MAEL_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("maelstrom"))], ["DAMAGE", _uiX(MAEL_BITE) + " power every " + _uiSec(MAEL_TICK) + ", for " + _uiSec(MAEL_LIFE)], ["EFFECT", "A small swirl of purple crystals, " + MAEL_RADIUS + " tiles across, on the nearest enemy: everything in it is hurt and blinded (each of its attacks then misses " + Math.round(BLIND_MISS * 100) + "% of the time) while it is in and for " + _uiSec(MAEL_BLIND) + " after; a boss takes the damage but is not blinded"]],
    "SINGULARITY SHOT": () => [["REACH", SERPENT_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("singularity_shot"))], ["DAMAGE", _uiX(SERPENT_MULT) + " power"], ["EFFECT", "Drags every enemy within " + SERPENT_PULL_R + " tiles of the target in and slows them (a beetle, a boss or a machine is too heavy to drag)"]],
    "SONIC ROLL":      () => [["REACH", MANTA_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("static_rush"))], ["DAMAGE", _uiX(MANTA_MULT) + " power"], ["EFFECT", "Dashes to the enemy, hits it and shocks " + MANTA_CHAIN + " more; all are stunned for " + _uiSec(MANTA_STUN)]],
    "MAGMA VENT":      () => [["REACH", MAGMA_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("magma_vent"))], ["VENT", MAGMA_RADIUS + " tiles round, " + _uiSec(MAGMA_LIFE)], ["DAMAGE", _uiX(MAGMA_BITE) + " power a burst, every " + _uiSec(MAGMA_TICK)], ["EFFECT", "A volcanic vent opens under the enemy it can see and bursts magma up at everything near it until it closes"]],
    "HEXFIRE":         () => [["REACH", HALO_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("hexfire"))], ["CIRCLE", HALO_RADIUS + " tiles round, " + _uiSec(HALO_LIFE)], ["DAMAGE", _uiX(HALO_BITE) + " power every " + _uiSec(HALO_TICK)], ["EFFECT", "A fire shot that leaves a burning circle where it lands. The circle stays put and never grows; enemies in it burn, your side does not. A new one takes the last one's place"]],
    "SEEDFALL":        () => [["REACH", SEEDFALL_RANGE + " tiles: it winds up with an enemy this close"], ["WIND-UP", _uiSec(moveWindupFrames("seedfall"))], ["AREA", BUD_RADIUS + " tiles round the Thornwhip itself, " + _uiSec(BUD_LIFE)], ["HEALS", Math.round(BUD_MEND * 100) + "% of maximum health every " + _uiSec(BUD_TICK) + ", the Thornwhip and every follower of yours standing among the buds"], ["EFFECT", "Seeds are flung round its feet and grow into healing buds that last a few seconds; it hurts no enemy"]],
    "PINBALL":         () => [["REACH", PIN_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("pinball")) + " after a roll"], ["DAMAGE", _uiX(PIN_MULT) + " power a collision"], ["EFFECT", "Rolls into the nearest enemy, then on into the nearest one it has not hit within " + PIN_HOP + " tiles, and on while one is that near: each enemy once. A wall stops it"]],
    "STATIC VORTEX":   () => [["REACH", VORTEX_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("static_vortex"))], ["STORM", VORTEX_RADIUS + " tiles round, " + _uiSec(VORTEX_LIFE)], ["DAMAGE", _uiX(VORTEX_MULT) + " power every " + _uiSec(VORTEX_TICK)], ["EFFECT", "A storm that stays where it is cast: it pulls the enemies in it to a spot in front of it, about " + VORTEX_HOLD + " tile from its middle, so the storm does not hide them (not a beetle or a boss) and shocks them until it runs out"]],
    "ROTTEN DECOY":    () => [["REACH", ROT_RANGE + " tiles (set " + DECOY_SET + " tiles from the nearest enemy, out to the side of it where there is less clutter)"], ["WIND-UP", _uiSec(moveWindupFrames("rotten_decoy"))], ["LASTS", _uiSec(DECOY_LIFE) + " or until broken (half its max HP)"], ["EFFECT", "A black crystal copy in green mist: every enemy within " + DECOY_DRAW + " tiles goes for it (not a boss); its mist poisons enemies within " + DECOY_MIST + " tiles"]],
    "CORRODE SHOT":    () => [["REACH", ROT_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("corrode_shot"))], ["DAMAGE", _uiX(ROT_MULT) + " power"], ["EFFECT", "Eats the target's armour for " + _uiSec(ROT_SHRED_FRAMES) + " and splashes the corrosion over " + ROT_SPLASH_R + " tiles"]],
    "GRAVITY SLAM":    () => [["REACH", MIMIC_RADIUS + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("gravity_slam"))], ["DAMAGE", _uiX(MIMIC_MULT) + " power"], ["EFFECT", "Flattens and slams: shoves enemies back and slows them for " + _uiSec(MIMIC_SLOW_FRAMES) + " (heavy ones are not moved)"]],
    "ERUPTION":        () => [["REACH", CALDERA_RADIUS + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("eruption"))], ["DAMAGE", _uiX(CALDERA_MULT) + " power"], ["EFFECT", "The crater bursts in toxic goo and eats the armour of everything it hits for " + _uiSec(CALDERA_SHRED_FRAMES)]],
    "STAKE RING":      () => [["REACH", STAKE_RADIUS + " tiles, all round it"], ["WIND-UP", _uiSec(moveWindupFrames("stake_ring"))], ["DAMAGE", _uiX(STAKE_MULT) + " power, piercing, to every enemy in reach it can see"], ["EFFECT", "It plants its legs and a ring of crystal spikes bursts up round it: each enemy is pushed " + STAKE_PUSH + " tiles out"]],
    "SWEET SCENT":     () => [["REACH", SCENT_RADIUS + " tiles, enemies it can see (not a boss)"], ["WIND-UP", _uiSec(moveWindupFrames("sweet_scent"))], ["PUFF", "the enemies in reach go for it for " + _uiSec(SCENT_FRAMES) + ", are stunned for " + _uiSec(SCENT_STUN) + ", and are poisoned: their bites " + Math.round((1 - SCENT_POISON_FACTOR) * 100) + "% weaker for " + _uiSec(SCENT_POISON_FRAMES)], ["STOCKPILE FULL", "instead it heals itself and your followers within " + SCENT_HEAL_R + " tiles " + Math.round(SCENT_HEAL * 100) + "% of their maximum health, and the stockpile empties"], ["EFFECT", "A sweet puff of scent that draws enemies in; its NECTAR STING fills the stockpile (four pips over it)"]],
    // THE NINE SECOND ATTACKS (build 2026-11-09c: js/evolution.js; every number the agent's, provisional)
    "ZIGZAG DASH":     () => [["REACH", ZIG_RANGE + " tiles to the first enemy, then " + ZIG_HOP + " tiles a hop, " + ZIG_HITS + " enemies at most"], ["WIND-UP", _uiSec(moveWindupFrames("zigzag_dash"))], ["DAMAGE", _uiX(ZIG_MULT) + " power each, slashing, electric"], ["EFFECT", "It darts in a zig-zag through the enemies ahead, slashing each it passes and breaking their wind-ups (GLITCH " + _uiSec(ZIG_GLITCH) + "); it ends beside the last"]],
    "WOBBLE SLAM":     () => [["REACH", WOBBLE_RADIUS + " tiles, all round it"], ["WIND-UP", _uiSec(moveWindupFrames("wobble_slam"))], ["DAMAGE", _uiX(WOBBLE_MULT) + " power, crushing"], ["EFFECT", "It bounces up and lands on its jelly body: every enemy in reach it can see is staggered " + _uiSec(WOBBLE_STUN) + " (not a boss)"]],
    "ICICLE VOLLEY":   () => [["REACH", ICICLE_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("icicle_volley"))], ["DAMAGE", ICICLE_COUNT + " icicles, each its shot (" + _uiX(typeof MAGE_SHOT_MULT !== "undefined" ? MAGE_SHOT_MULT : 0.5) + " special attack), ice"], ["EFFECT", "A fan of icicles at the nearest enemy: each that hits freezes its target for " + _uiSec(ICICLE_FREEZE) + " (a boss is slowed to " + Math.round(ICICLE_SLOW_F * 100) + "% for " + _uiSec(ICICLE_SLOW) + " instead)"]],
    "ECHO PULSE":      () => [["REACH", ECHO_RADIUS + " tiles, all round it"], ["WIND-UP", _uiSec(moveWindupFrames("echo_pulse"))], ["DAMAGE", _uiX(ECHO_MULT) + " power, core"], ["EFFECT", "A ring of sound from its horn: every enemy in reach it can see has its wind-up broken (GLITCH " + _uiSec(ECHO_GLITCH) + ")"]],
    "SHELL GUARD":     () => [["REACH", GUARD_LURE + " tiles, enemies it can see (not a boss)"], ["WIND-UP", _uiSec(moveWindupFrames("shell_guard"))], ["GUARD", Math.round(GUARD_CUT * 100) + "% less damage for " + _uiSec(GUARD_FRAMES)], ["EFFECT", "It braces in its shell: the enemies in reach come for it, not the squad, while it lasts"]],
    "PHASE SWAP":      () => [["REACH", SWAP_RANGE + " tiles, an enemy it can see (not a boss)"], ["WIND-UP", _uiSec(moveWindupFrames("phase_swap"))], ["DAMAGE", _uiX(SWAP_MULT) + " power, flux, within " + SWAP_BURST + " tile of the spot it left"], ["EFFECT", "It swaps places with the nearest enemy, and a goo burst at the spot it left hits it there; the enemy it swapped with is glitched for " + _uiSec(SWAP_GLITCH)]],
    "VENOM BITE":      () => [["REACH", VENOM_RANGE + " tiles (it steps in to bite)"], ["WIND-UP", _uiSec(moveWindupFrames("venom_bite"))], ["DAMAGE", _uiX(VENOM_MULT) + " power, piercing"], ["POISON", "its hits " + Math.round(VENOM_CUT * 100) + "% weaker for " + _uiSec(VENOM_POISON)], ["MARK", "your side's next " + VENOM_MARK + " hits on it deal " + Math.round(VENOM_BONUS * 100) + "% more (within " + _uiSec(VENOM_FRAMES) + ")"]],
    "SHOCK ZAP":       () => [["REACH", ZAP_RANGE + " tiles, an enemy it can see"], ["WIND-UP", _uiSec(moveWindupFrames("shock_zap"))], ["DAMAGE", _uiX(ZAP_MULT) + " power, electric"], ["EFFECT", "A zap from its shell: the enemy's wind-up is broken (GLITCH " + _uiSec(ZAP_GLITCH) + "), and it arcs to the nearest other enemy within " + ZAP_ARC + " tiles of it, glitched too and not hurt"]],
    "SKATE CHARGE":    () => [["REACH", SKATE_RANGE + " tiles, in a straight line"], ["WIND-UP", _uiSec(moveWindupFrames("skate_charge"))], ["DAMAGE", _uiX(SKATE_MULT) + " power, slashing, ice, to every enemy on its line"], ["EFFECT", "It skates through them: each is slowed to " + Math.round(SKATE_SLOW_F * 100) + "% of its speed for " + _uiSec(SKATE_SLOW)]],
    // THE FOUR EXTRA ATTACKS (build 2026-11-13v: js/evolution.js; each needs two energy cards of its element; every number the agent's, provisional)
    "EMBER SLASH":     () => [["REACH", EMBER_RANGE + " tiles, in a straight line"], ["WIND-UP", _uiSec(moveWindupFrames("ember_slash"))], ["DAMAGE", _uiX(EMBER_MULT) + " power, slashing, fire, to every enemy on its line"], ["EFFECT", "It dashes toward the enemy and through it, its burning quills slashing each one it passes: each is left burning for " + _uiSec(EMBER_BURN)]],
    "RIFT IMPALE":     () => [["REACH", RIFT_RANGE + " tiles, an enemy it can see"], ["WIND-UP", _uiSec(moveWindupFrames("rift_impale"))], ["DAMAGE", _uiX(RIFT_MULT) + " power, piercing, flux, one enemy"], ["EFFECT", "It glitches out where it stands and pops up under the enemy, impaling it: the enemy's wind-up is broken (GLITCH " + _uiSec(RIFT_GLITCH) + "); it ends where the enemy stands"]],
    "BLADE ROLL":      () => [["REACH", ROLL_RANGE + " tiles, in a straight line"], ["WIND-UP", _uiSec(moveWindupFrames("blade_roll"))], ["DAMAGE", _uiX(ROLL_MULT) + " power, slashing, core, to every enemy on its line"], ["EFFECT", "It rolls up into a ball and rolls through them at a slow pace, slicing each as it reaches it"]],
    "BRIAR SWEEP":     () => [["REACH", BRIAR_RADIUS + " tiles, all round it (it walks in to use it)"], ["WIND-UP", _uiSec(moveWindupFrames("briar_sweep"))], ["DAMAGE", _uiX(BRIAR_MULT) + " power, slashing, bloom, to every enemy in reach it can see"], ["EFFECT", "Leaves and thorns shake off it and fly out all round: each enemy is pushed " + BRIAR_PUSH + " tile out"]],
    "TOXIC STOMP":     () => [["REACH", STOMP_RADIUS + " tiles, all round it"], ["WIND-UP", _uiSec(moveWindupFrames("toxic_stomp"))], ["DAMAGE", _uiX(STOMP_MULT) + " power, crushing, toxic, to every enemy in reach it can see"], ["EFFECT", "It stomps, splashing goo out of its caldera: everything right round it is crushed"]],
    // THE WATER LINE'S (docs/WATER-LINE.md stage 3; js/evolution.js: the numbers the agent's, provisional)
    "WHIRLPOOL":       () => [["REACH", WHIRL.radius + " tiles, all round it"], ["WIND-UP", _uiSec(moveWindupFrames("whirlpool"))], ["POOL", "round it, moving with it, " + _uiSec(WHIRL.life)], ["DAMAGE", _uiX(WHIRL.mult) + " power, slashing, water, every " + _uiSec(WHIRL.tick)], ["EFFECT", "A pool of water opens round it: every enemy in it that it can see is pulled in towards it (not a beetle or a boss) and bitten while it is pulled"]],
    "BOLT BARRAGE":    () => [["REACH", BARRAGE.range + " tiles, an enemy it can see"], ["WIND-UP", _uiSec(moveWindupFrames("bolt_barrage"))], ["DAMAGE", BARRAGE.count + " bolts, each its shot (" + _uiX(typeof MAGE_SHOT_MULT !== "undefined" ? MAGE_SHOT_MULT : 0.5) + " special attack), elemental, water"], ["EFFECT", "Three water bolts in a quick burst at the nearest enemy, " + _uiSec(BARRAGE.gap) + " apart"]],
    "PRESSURE JET":    () => [["REACH", PJET.range + " tiles, an enemy it can see"], ["WIND-UP", _uiSec(moveWindupFrames("pressure_jet"))], ["DAMAGE", _uiX(PJET.mult) + " power, piercing, water"], ["EFFECT", "It tips its shell and fires a strong jet from its crystal at the nearest enemy: it is pushed back " + PJET.push + " tiles"]],
    "BULLDOZE":        () => (typeof groundMoveRows === "function" ? groundMoveRows("bulldoze") : []),   // (THE GROUND LINE's, DUSTJAW: js/groundmoves.js)
    "BREATHE IN":      () => (typeof rockMoveRows === "function" ? rockMoveRows("breathe_in") : []),    // (THE ROCK LINE's: js/rockmoves.js)
    "CHAIN HOOK":      () => (typeof metalMoveRows === "function" ? metalMoveRows("chain_hook") : []),
    "THERE AND BACK":  () => (typeof metalMoveRows === "function" ? metalMoveRows("there_and_back") : []),
    "FAST LANE":       () => (typeof metalMoveRows === "function" ? metalMoveRows("fast_lane") : []),
    "RING OF STONES":  () => (typeof rockMoveRows === "function" ? rockMoveRows("stone_ring") : []),
    "TONGUE GRAB":     () => (typeof rockMoveRows === "function" ? rockMoveRows("tongue_grab") : []),
    "BOULDER":         () => (typeof groundMoveRows === "function" ? groundMoveRows("boulder") : []),      // (THE GROUND LINE's, ADOBE)
    "TUNNEL":          () => (typeof groundMoveRows === "function" ? groundMoveRows("tunnel") : []),       // (THE GROUND LINE's, DUST FEELER)
    "BASH":            () => [["REACH", BASH_RANGE + " tiles (it steps in to ram)"], ["WIND-UP", _uiSec(moveWindupFrames("bash"))], ["DAMAGE", _uiX(BASH_MULT) + " power, crushing"], ["EFFECT", "Rams the nearest enemy: pushed " + BASH_PUSH + " tile, stunned " + _uiSec(BASH_STUN)]],
    "CAPACITOR DISCHARGE": () => [["WIND-UP", "none: you release it (its squad card's ⚡ chip, or here)"], ["CHARGES", "1 every " + _uiSec(moveWindupFrames("capacitor_discharge")) + ", up to " + CAP_MAX + ", standing still"], ["REACH", CAP_REACH + " tiles, then it chains " + CAP_HOP + " tiles at a time"], ["DAMAGE", _uiX(CAP_MULT) + " power a charge, to each of 1 + the charges enemies"]],
    "CHOMP":           () => [["REACH", MAW_RANGE + " tiles"], ["WIND-UP", _uiSec(moveWindupFrames("chomp"))], ["DAMAGE", _uiX(MAW_MULT) + " power"], ["EFFECT", "The fangs slam down: the target is frozen stiff for " + _uiSec(MAW_STUN) + " and everything within " + MAW_SLOW_R + " tiles of it is slowed"]],
};

// A form's everyday attack where it has a name of its own (a Mage's shot, EVOLUTIONS[x].shot; the Thermite Burrower's hit, EVOLUTIONS[x].hit; the follower combat redesign, docs/FOLLOWER-COMBAT-REDESIGN.md), as rows read off the constants.
const SHOT_INFO = {
    "FIREBALL":        () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["EFFECT", "A ball of fire at the nearest enemy: a direct hit"]],
    "BURROW STRIKE":   () => [["REACH", BURROW_REACH + " tiles, an enemy it can see"], ["DAMAGE", _uiX(BURROW_MULT) + " its plain hit, as it erupts"], ["REST", _uiSec(BURROW_REST) + " after an eruption"], ["EFFECT", "It dives into the floor, travels under it to the enemy and erupts beneath it. Under the floor nothing can target or hurt it"]],
    "CORRODE SHOT":    () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack speed)"], ["EFFECT", "Eats the target's armour for " + _uiSec(ROT_SHRED_FRAMES) + " (×" + ROT_SHRED + " defence), weaker within " + ROT_SPLASH_R + " tiles of it"]],
    "NECTAR STING":    () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.blossom ? ELEMENT_ATTACKS.blossom.sting : 0.63) + " its attack, piercing (1 WILL; without WILL a quarter)"], ["STOCKPILE", "+" + SUNDEW_NECTAR_STEP + "% a sting; four fill it (the pips over it), and then SWEET SCENT heals"], ["EFFECT", "Its stem arches over and stabs with its blade-leaf"]],
    "SEED SHOT":       () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack, Elemental"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["EFFECT", "Its vines rear round a glowing seed and fling it at the nearest enemy, like a sling: a direct hit, and it MENDs, as every BLOOM hit"]],
    // THE WATER LINE (docs/WATER-LINE.md stage 2): each soaks a quarter of the time (js/combat.js SOAKED: electric, toxic and ice hits on it harder, and a chance to lose its turn)
    "WAVE SPLASH":     () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.water ? ELEMENT_ATTACKS.water.splash : 0.55) + " its attack, crushing (1 WILL; without WILL a quarter)"], ["SOAKED", _uiPrimary() + "% of hits: electric, toxic and ice hits on it ×" + SOAKED.extra + ", and a " + Math.round(SOAKED.turnChance * 100) + "% chance a turn to lose it, for " + _uiSec(SOAKED.frames)], ["EFFECT", "It throws a wave of its water over the enemy"]],
    "WATER BOLT":      () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack, projectile"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["SOAKED", _uiPrimary() + "% of hits: electric, toxic and ice hits on it ×" + SOAKED.extra + ", and a " + Math.round(SOAKED.turnChance * 100) + "% chance a turn to lose it, for " + _uiSec(SOAKED.frames)], ["EFFECT", "It flings a ball of water at the nearest enemy: a direct hit"]],
    "WATER JET":       () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.water ? ELEMENT_ATTACKS.water.jet : 0.45) + " its attack, crushing (1 WILL; without WILL a quarter)"], ["SOAKED", _uiPrimary() + "% of hits: electric, toxic and ice hits on it ×" + SOAKED.extra + ", and a " + Math.round(SOAKED.turnChance * 100) + "% chance a turn to lose it, for " + _uiSec(SOAKED.frames)], ["EFFECT", "It tips its shell at the enemy and fires a jet of water from its crystal"]],
    // THE GROUND LINE (docs/GROUND-LINE.md §5.2, stage 2): each slows a quarter of the time (js/combat.js PRIMARY_STATUS_FX.slow). The names are place-holders
    "HOOD CHOMP":      () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.ground ? ELEMENT_ATTACKS.ground.bite : 0.55) + " its attack, crushing (1 WILL; without WILL a quarter)"], ["SLOWED", _uiPrimary() + "% of hits: ×" + PRIMARY_STATUS_FX.slow.factor + " speed for " + _uiSec(PRIMARY_STATUS_FX.slow.frames)], ["EFFECT", "Its whole head lifts like the hood of a car and slams shut on the enemy beside it"]],
    "GRAVEL":          () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack, elemental"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["SLOWED", _uiPrimary() + "% of hits: ×" + PRIMARY_STATUS_FX.slow.factor + " speed for " + _uiSec(PRIMARY_STATUS_FX.slow.frames)], ["EFFECT", "Its brick slides out, a tremor runs along the floor, and gravel bursts up under the nearest enemy: a direct hit. It runs under the room's walls and cover (a wall a card raises still stops it)"]],
    // THE ROCK LINE (docs/ROCK-LINE.md §7): no status. The names are place-holders
    // THE METAL LINE (docs/METAL-LINE.md §6): its status BLEEDING (its row is every form's: the status row). The names are place-holders
    "CHAIN WHIP":      () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.metal ? ELEMENT_ATTACKS.metal.whip : 0.55) + " its attack, slashing (1 WILL; without WILL a quarter)"], ["EFFECT", "It rolls up to the enemy, spins, and its chain lashes across it"]],
    "TWIN KNIVES":     () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack, piercing"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["EFFECT", "Its two knives fly at the nearest enemy one after the other and come back to circle its head: one hit"]],
    "PRONG JAB":       () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.metal ? ELEMENT_ATTACKS.metal.jab : 0.45) + " its attack, piercing (1 WILL; without WILL a quarter)"], ["EFFECT", "It whips round and stabs the enemy beside it with both prongs"]],
    "GRINDING CHEW":   () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.rock ? ELEMENT_ATTACKS.rock.chew : 0.55) + " its attack, crushing (1 WILL; without WILL a quarter)"], ["EFFECT", "It chews up to the enemy beside it and grinds it between its turning teeth"]],
    "CRYSTAL BEAM":    () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack, elemental"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["EFFECT", "The amber crystal in its face flares and fires a beam at the nearest enemy: a direct hit"]],
    "TONGUE WHIP":     () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.rock ? ELEMENT_ATTACKS.rock.whip : 0.45) + " its attack, slashing (1 WILL; without WILL a quarter)"], ["EFFECT", "Its tongue of amber lightning lashes across the enemy beside it"]],
    "RUBBLE BLAST":    () => [["DAMAGE", _uiX(typeof ELEMENT_ATTACKS !== "undefined" && ELEMENT_ATTACKS.ground ? ELEMENT_ATTACKS.ground.blast : 0.45) + " its attack, projectile (1 WILL; without WILL a quarter)"], ["SLOWED", _uiPrimary() + "% of hits: ×" + PRIMARY_STATUS_FX.slow.factor + " speed for " + _uiSec(PRIMARY_STATUS_FX.slow.frames)], ["EFFECT", "It kicks a small blast of rubble from under its mounds at the enemy"]],
    "CHAIN LIGHTNING": () => [["DAMAGE", _uiX(MAGE_SHOT_MULT) + " special attack on the first enemy"], ["WIND-UP", _uiSec(MAGE_SHOT_WINDUP) + ", standing still"], ["EVERY", _uiSec(MAGE_SHOT_REST) + " after it (less with attack-speed cards)"], ["JUMPS", "On to the nearest enemy not yet struck within " + CHAIN_HOP + " tiles, each " + Math.round(CHAIN_SHARE * 100) + "% of the one before, while one is that near"], ["EFFECT", "A close cluster carries it far; a gap breaks it"]],
};
// A FORM'S OWN ABILITY (THE WATER LINE's, docs/WATER-LINE.md stage 3; js/evolution.js): always on, not a chip or a card
function formAbilityInfo(a) {
    const id = a && a.evolved;
    if (id === "hydrastone" && typeof SOAKED !== "undefined") return { h: "ABILITY · SOAKS ATTACKERS", note: "Always on: every enemy whose hit on it lands, up close or a shot, is SOAKED.", rows: [["SOAKED", _uiSec(SOAKED.frames) + ": electric, toxic and ice hits on it ×" + SOAKED.extra + ", and a " + Math.round(SOAKED.turnChance * 100) + "% chance a turn to lose it"]] };
    if (id === "tidestrider" && typeof RAIN_DANCER !== "undefined") return { h: "ABILITY · RAIN DANCER", note: "Always on: it is stronger against enemies that are already soaked.", rows: [["DAMAGE", "×" + RAIN_DANCER.mult + " on a soaked enemy"]] };
    if (id === "divepod" && typeof SONAR !== "undefined") return { h: "ABILITY · SONAR PING", note: "Now and then it pings and marks the nearest enemy it can see, so your side hits it harder.", rows: [["EVERY", _uiSec(SONAR.every) + " (in a card battle, every " + Math.max(1, Math.round(SONAR.every / 120)) + " rounds)"], ["REACH", SONAR.reach + " tiles"], ["MARK", "your side's next " + SONAR.hits + " hits on it deal " + Math.round((typeof VENOM_BONUS !== "undefined" ? VENOM_BONUS : 0.2) * 100) + "% more, within " + _uiSec(SONAR.frames)]] };
    return null;
}
const _uiLabel = id => { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === id) : null; return e ? e.label.toUpperCase() : String(id || "").toUpperCase(); };
const _uiColour = id => { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === id) : null; return e ? e.color : "#8aa0c8"; };

// ── THE DATA: { title, sub, color, attacks: [section], jobs: [section], stats: [section] }, a section = { h, rows: [[k, v]], note } ──
function followerInfo(a) {
    const ev = typeof evolvedDef === "function" ? evolvedDef(a) : null, role = a.role === "hybrid" ? "brawler" : a.role, r = ROLE_INFO[role] || ROLE_INFO.brawler;
    const ps = typeof PLAY_STYLES !== "undefined" ? (PLAY_STYLES.find(p => p.id === a.playStyle) || PLAY_STYLES[1]) : null;
    const title = typeof unitTypeLabel === "function" ? unitTypeLabel(a) : _uiLabel(a.element) + " " + r.label;
    const fk = typeof marketFormKey === "function" ? marketFormKey(a) : null;   // (THE CARD MARKET: its form's rating, in the line under its name)
    const out = { kind: "follower", unit: a, title, sub: _uiLabel(a.element) + " · LV " + (a.level || 1) + (ev ? " · EVOLVED" : "") + (fk ? " · RATED " + Math.round(marketRating(fk)) : ""), color: _uiColour(a.element), attacks: [], jobs: [], stats: [] };
    // ATTACKS
    out.attacks.push({ h: "ATTACK STYLE · " + r.label, note: r.text, rows: ps ? [["PLAY STYLE", ps.label + " (" + ps.blurb.toLowerCase() + ")"], ["ENGAGE REACH", _uiX(ps.reach) + " its usual"]] : [] });
    { const P = typeof passiveOf === "function" ? passiveOf(a) : null;   // (PASSIVES, 2026-12-23: always on, with its info; none said honestly)
      if (P) for (const p of P) out.attacks.push({ h: "PASSIVE · " + p.name, note: p.rule, rows: [] });
      else out.attacks.push({ h: "PASSIVE · NONE", note: ev ? "This form has no always-on passive ability." : "No passive until it evolves; each form's passive shows in the evolution room before you choose.", rows: [] });
      const H = typeof habitDef === "function" ? habitDef(a) : null; if (H) out.attacks.push({ h: "HABIT \u00b7 " + H.name, note: habitPlain(H.rule) + " (" + H.who + ")", rows: [] }); }   // (its species' HABIT in a card battle: js/habits.js)
    { const mainName = ev && (ev.shot || ev.hit); if (mainName && SHOT_INFO[mainName]) out.attacks.push({ h: "MAIN ATTACK · " + mainName, note: ev.name, rows: SHOT_INFO[mainName]() }); }
    {   // its SPECIAL ATTACK, a card attack set in its own menu (js/cards.js equipSpecial): its primary attack while set (js/combat.js cardAttackTry)
        const sc = typeof equipSpecial === "function" ? equipSpecial(a) : null;
        if (sc && unitBattleUnits() && typeof EQUIP_CARD_ATK !== "undefined" && EQUIP_CARD_ATK.on) out.attacks.push({ h: "SPECIAL ATTACK · " + sc.name, note: "A third attack card in a card battle, beside its basic hit and its Secondary: chosen as its turn's action, from where it stands, with its class's reach. Its basic hit stays its own.", rows: [["EFFECT", typeof equipCardAtkSays === "function" ? equipCardAtkSays(sc.attack) : sc.text]] });   // (A THIRD ATTACK OPTION, the card audit of 2026-12-21)
        else if (sc) { const A = sc.attack, w = typeof cardAttackReadyIn === "function" ? cardAttackReadyIn(a) : 0;
            out.attacks.push({ h: "SPECIAL ATTACK · " + sc.name, note: "Its primary attack while the card is set (SPECIAL ATTACK, on the roster and its squad card). It makes no everyday hit between strikes.",
                rows: [["REACH", A.reach + " tiles, an enemy it can see"], ...(A.mult ? [["DAMAGE", _uiX(A.mult) + " its attack"]] : []), ["WAIT", A.wait + " s " + (A.lasts ? "after it ends (it lasts " + A.lasts + " s)" : "between strikes")], ["READY", w > 0 ? "in " + Math.ceil(w / 60) + " s" : "now"], ["EFFECT", sc.text]] }); }
    }   // a form's named everyday attack (FIREBALL, CHAIN LIGHTNING, BURROW STRIKE)
    const mvd = typeof followerMoveDef === "function" ? followerMoveDef(a) : ev;   // (its form's moves, or BASH before it evolves: js/moves.js, build 2026-11-07ss)
    const altIds = mvd && typeof evoMoveIds === "function" ? evoMoveIds(mvd).filter(id => typeof evoMoveAllowed !== "function" || evoMoveAllowed(a, mvd, id)) : [];
    if (altIds.length) {
        // ITS ALTERNATES (js/moves.js "THE ALTERNATE ATTACK IS A CHOSEN MODE"): each move it may use, what it does, and the mode it fights in now: its NORMAL ATTACK or one alternate it is locked to
        const cur = typeof evoMoveOf === "function" ? evoMoveOf(a, mvd) : null, w = a._altWind > 0 ? Math.ceil(a._altWind / 60) : 0, who = ev ? ev.name : "BEFORE IT EVOLVES";
        const cools = typeof altCools === "function" && altCools(a), cd = cools ? Math.max(0, Math.ceil(((a._altReadyAt || 0) - (typeof frame !== "undefined" ? frame : 0)) / 60)) : 0;   // (a Brawler cools down after its second attack instead of winding up before it: build 2026-11-10a)
        const timeRows = rows => cools ? rows.map(r => r[0] === "WIND-UP" ? ["COOLDOWN", r[1]] : r) : rows;
        const both = !!cur && !!a.altBoth;   // (BOTH, js/moves.js: its normal attack and that move, switching on their own)
        for (const id of altIds) { const m = MOVES[id], on = !!cur && cur.id === id, cap = on && m.manual;
            out.attacks.push({ h: "ALTERNATE · " + m.name + (on ? (both ? " · BOTH, " + (a._altTurn ? "ITS TURN" : "EVERYDAY HITS NOW") : " · LOCKED ON") : ""), note: who + (cap ? " · " + (a._cap || 0) + " OF " + CAP_MAX + " CHARGES" + ((a._cap || 0) < CAP_MAX ? " (IT STANDS STILL TO CHARGE)" : " · FULL") : on ? (w ? " · WINDING UP, " + w + " S (IT STANDS STILL)" : a._altLive ? (cools ? " · ITS EFFECT IS ON: ITS COOLDOWN STARTS WHEN IT ENDS" : " · ITS EFFECT IS ON: IT WINDS UP AGAIN WHEN IT ENDS") : cd ? " · COOLING DOWN, " + cd + " S" : " · READY") : ""), rows: timeRows(_uiMageReach(a, m.id, MOVE_INFO[m.name] ? MOVE_INFO[m.name]() : [])),
                choices: cap ? [{ id: "release", label: "RELEASE ⚡ " + (a._cap || 0) + "/" + CAP_MAX + (typeof capacitorWhyNot === "function" && capacitorWhyNot(a) ? " · " + capacitorWhyNot(a) : ""), act: () => capacitorRelease(a) }] : undefined, unit: a }); }
        const bothLine = id => { const m = MOVES[id]; return m.full ? "its everyday hits until its meter is full, then " + m.name + " until it has used it" : m.manual ? "charging " + m.name + " to full, then its everyday hits until you release it" : "its everyday hits for " + BOTH_REST_SECONDS + " s, then " + m.name; };
        out.attacks.push({ h: "ATTACK", note: "Its normal attack, or one alternate it is locked to until you switch it back, or BOTH, switching on its own (" + (altIds.length === 1 ? bothLine(altIds[0]) : altIds.map(id => MOVES[id].name + ": " + bothLine(id)).join("; ")) + "). Locked on an alternate, " + (cools ? "a Brawler strikes the moment an enemy is in reach, then cools down once the strike's effect is over (it can move meanwhile)." : "it winds up standing still, strikes, and winds up again when the strike's effect is over.") + " On an alternate it makes no other attack, an attack order included.",
            choices: [{ id: null, label: "NORMAL ATTACK", on: !cur }].concat(altIds.map(id => ({ id, label: MOVES[id].name, on: !!cur && cur.id === id && !both })), altIds.map(id => ({ id: "both:" + id, label: "BOTH · " + MOVES[id].name, on: both && cur.id === id }))), unit: a });
    }
    const altLocked = ev && !altIds.length && typeof energyAltOpen === "function" && !energyAltOpen(a) && mvd && typeof evoMoveIds === "function" && evoMoveIds(mvd).length;   // ENERGY CARDS (js/energy.js): its second attack locked
    if (altLocked) out.attacks.push({ h: "SECOND ATTACK · " + evoMoveIds(mvd).map(id => MOVES[id].name).join(", ") + " · LOCKED", note: "It needs " + ENERGY.altNeeds + " energy card, of any element, in its ENERGY slots (the roster) to use it.", rows: [] });
    else if (ev && mvd && typeof evoMoveIds === "function" && evoMoveIds(mvd).length > 1 && typeof energyAlt2Open === "function" && !energyAlt2Open(a)) out.attacks.push({ h: "EXTRA ATTACK · " + evoMoveIds(mvd).slice(1).map(id => MOVES[id].name).join(", ") + " · LOCKED", note: "It needs " + ENERGY.alt2Needs + " energy cards, of any element, in its ENERGY slots (the roster) to use it.", rows: [] });   // (its form's extra attack: build 2026-11-13u)
    else if (ev && !altIds.length) out.attacks.push({ h: "SIGNATURE", note: "The " + ev.name + " has no signature move yet.", rows: [] });   // (none now: every form has a second attack since build 2026-11-07ss)
    else if (!ev) {
        const f = typeof evolutionFor === "function" ? evolutionFor(a) : null;
        if (typeof energySacrificeOn === "function" && energySacrificeOn() && typeof energyFor === "function" && energyFor(a)) out.attacks.push({ h: a.element && a.element !== ENERGY_NONE ? "EVOLVING" : "NO ELEMENT", note: "At any level, out of a battle, EVOLVE it from the roster or its squad card: one energy chip of the element you choose is given up for good from your stock, and it takes that element and its form for its class. Until then it has no element. Energy cards come in packs." + (energyEvolveReady(a) ? " It is ready now." : ""), rows: [] });   // (EVOLVING BY SACRIFICE, js/energy.js energyEvolve)
        else if (typeof energyFor === "function" && energyFor(a) && !energySlots(a)[0]) out.attacks.push({ h: "NO ELEMENT", note: "Put an energy card in its ENERGY slot (the roster): it takes that card's element, and at level " + EVOLVE_LEVEL + " it evolves into its element's form (the card is used up). Energy cards come in Pack 1 and Series 2.", rows: [] });   // (ENERGY CARDS, js/energy.js)
        else out.attacks.push({ h: "SIGNATURE", note: f ? "Evolves at level " + EVOLVE_LEVEL + " into the " + f.name + " (and gets ×" + EVOLVE_MULT + " health, attack and special attack)" + (f.move ? ", with the move " + f.move + ":" : ". It has no signature move yet.") : "No form for this element and role yet.", rows: f && MOVE_INFO[f.move] ? MOVE_INFO[f.move]().map(r => r[0] === "WIND-UP" && typeof altCools === "function" && altCools(a) ? ["COOLDOWN", r[1]] : r) : [] });   // (a Brawler's is a cooldown: build 2026-11-10a)
    }
    { const ab = typeof techAbilityInfo === "function" ? techAbilityInfo(a) : null; if (ab) out.attacks.push(ab); }   // a technician's ability: what it does, its numbers, when it is ready (js/techabilities.js)
    { const ab2 = typeof techAbility2Info === "function" ? techAbility2Info(a) : null; if (ab2) out.attacks.push(ab2); }   // the Thermite Burrower's second ability, FAULTLINE
    { const wa = formAbilityInfo(a) || (typeof groundAbilityInfo === "function" ? groundAbilityInfo(a) : null) || (typeof rockAbilityInfo === "function" ? rockAbilityInfo(a) : null) || (typeof metalAbilityInfo === "function" ? metalAbilityInfo(a) : null); if (wa) out.attacks.push(wa); }   // (THE GROUND LINE's: ANCHORED, js/groundmoves.js)   // a form's own ability (THE WATER LINE's: SOAKS ATTACKERS, RAIN DANCER, SONAR PING)
    const u = typeof followerUltimate === "function" ? followerUltimate(a) : null;   // (its form's own Ultimate, js/elements.js; an unevolved follower has none since build 2026-11-09b)
    const gu = u ? (typeof groundUltRows === "function" ? groundUltRows(a) : null) || (typeof rockUltRows === "function" ? rockUltRows(a) : null) || (typeof metalUltRows === "function" ? metalUltRows(a) : null) : null;   // (THE GROUND LINE's: its Ultimate's numbers, in real time and in a card battle: js/groundmoves.js)
    if (u && typeof partyUltShown === "function" && !partyUltShown()) out.attacks.push({ h: "ULTIMATE · " + u.name.toUpperCase(), note: (u.desc || u.name) + ". In a card battle it is paid in energy: play its ULTIMATE card.", rows: gu || [] });   // (build 2026-11-17kc: no meter where an Ultimate is paid in energy, js/party.js partyUltShown)
    else if (u) out.attacks.push({ h: "ULTIMATE · " + u.name.toUpperCase(), note: (u.desc || u.name) + ". When it is fully charged, tap ULTIMATE on its squad card (or double-tap the follower).", rows: (gu || []).concat(typeof a.ultimateCharge === "number" ? [["CHARGE", Math.round(Math.min(100, a.ultimateCharge)) + "%"]] : []) });
    else if (typeof followerUltLocked === "function" && followerUltLocked(a)) out.attacks.push({ h: "ULTIMATE · " + FORM_ULTIMATES[a.evolved].name.toUpperCase() + " · LOCKED", note: "It needs " + ENERGY.ultNeeds + " energy cards, of any element, in its ENERGY slots (the roster) to use it.", rows: [] });   // (ENERGY CARDS, js/energy.js)
    else if (typeof followerUltPending === "function" && followerUltPending(a)) out.attacks.push({ h: "ULTIMATE · NOT DESIGNED YET", note: "The " + (ev ? ev.name : "form") + " has no Ultimate of its own yet: none until it is designed.", rows: [] });   // (flagged: the owner, 2026-11-09)
    { const mk = _uiMarket(a, altIds, u); if (mk) out.attacks.push(mk); }   // THE CARD MARKET: its form's rating and its attack cards' (js/cardmarket.js)
    if (ev && typeof energyPower === "function" && !(typeof energySacrificeOn === "function" && energySacrificeOn())) { const own = energyOwn(a), hy = energyHybrids(a).length, P = ENERGY.power;   // (EVOLVING BY SACRIFICE: no slots, no power from them)   // ELEMENTAL POWER (js/energy.js, build 2026-11-13y)
        out.attacks.push({ h: energyLabel(a.element) + " POWER · " + Math.round(energyPower(a) * 100) + "%", note: "The elemental part of its everyday hits and its moves, from its energy cards of its own element (" + own + " now): none " + Math.round(P[0] * 100) + "%, one " + Math.round(P[1] * 100) + "%, two " + Math.round(P[2] * 100) + "%, three " + Math.round(P[3] * 100) + "%. Not its Ultimate." + (hy ? " Its " + hy + " card" + (hy > 1 ? "s" : "") + " of another element open" + (hy > 1 ? "" : "s") + " attacks and add" + (hy > 1 ? "" : "s") + " no power." : ""), rows: [] }); }
    // JOBS: the squad, or a room it holds (js/party.js)
    out.jobs.push({ h: "RIGHT NOW", rows: [["STANCE", a.post && typeof partyRoomName === "function" ? "HOLDING THE " + partyRoomName(a.post).toUpperCase() : typeof partyIsMember === "function" && partyIsMember(a) ? "IN THE SQUAD, FOLLOWING YOU" : a.stance === "hold" || (a.job && a.job.type === "move") ? "HOLDING A POST" : "FOLLOWING YOU"]] });
    // STATS
    const xpp = typeof xpProgress === "function" ? xpProgress(a) : null;   // its XP, and how far it is from evolving (js/levels.js)
    out.stats.push({ h: "VITALS", rows: [["LEVEL", String(a.level || 1)]].concat(xpp ? [["XP", xpText(xpp)]] : [], xpp && xpp.evo ? [["EVOLVES", xpEvoText(xpp).replace(/^EVOLVES /, "")]] : [],
        [["HEALTH", Math.max(0, Math.round(a.health || 0)) + " / " + Math.round(a.maxHealth || 0)], ["POWER", String(Math.round(a.power || 0))], ["SPEED", ((a.moveSpeed || 0) * 1000).toFixed(0)]], typeof accuracyPct === "function" && accuracyPct(a) !== null ? [["ACCURACY", accuracyPct(a) + "% \u00b7 its chance to land any attack"]] : [], typeof intelligencePct === "function" && intelligencePct(a) !== null ? [["INTELLIGENCE", intelligencePct(a) + "% \u00b7 its chance to hit a target that moved"]] : [], _uiBirthRows(a)) });   // (ACCURACY and INTELLIGENCE: its form's, js/evolution.js; the owner, 2026-12-19)
    if (a.stats) out.stats.push({ h: "BASE STATS" + (a.personality ? " · " + String(a.personality).toUpperCase() : ""), rows: Object.keys(a.stats).filter(k => k !== "resonance").map(k => [k === "accuracy" ? "AIM (REAL-TIME)" : k.replace(/([A-Z])/g, " $1").toUpperCase(), String(a.stats[k])]) });   // (its old accuracy stat, which only the real-time game reads, is AIM (REAL-TIME): not its ACCURACY in a card battle, VITALS; 2026-12-19)
    const tr = [], add = (tab, key, label) => { const t = tab && key && tab[key]; if (t) tr.push([label, t.name + " — " + t.description]); };
    if (typeof COMBAT_TRAITS !== "undefined") { add(COMBAT_TRAITS, a.combatTrait, "COMBAT"); add(NATURAL_TRAITS, a.naturalTrait, "NATURE"); add(PERKS, a.perk, "PERK"); }
    if (tr.length) out.stats.push({ h: "TRAITS", rows: tr });
    return unitBattleUnits() ? _ubInfo(out, a) : out;   // (STATS IN A CARD BATTLE'S UNITS, the card audit of 2026-12-21: below)
}

// THE CARD MARKET (docs/CARD-MARKET.md, js/cardmarket.js): its form's rating and record (W-L), and each of its attack cards' (BASIC, each second attack, its ULTIMATE), as the card battles have rated them
function _uiMarket(a, altIds, u) {
    if (typeof marketFormKey !== "function" || !a) return null; const fk = marketFormKey(a); if (!fk) return null;
    const rows = [["FORM", marketLine(fk)], ["BASIC", marketLine(marketAttackKey(a, "basic", null))]];
    for (const id of altIds || []) if (typeof MOVES !== "undefined" && MOVES[id]) rows.push([MOVES[id].name, marketLine(marketAttackKey(a, "move", id))]);
    if (u) rows.push(["ULTIMATE · " + String(u.name).toUpperCase(), marketLine(marketAttackKey(a, "ult", null))]);
    return { h: "CARD MARKET · RATED " + Math.round(marketRating(fk)), note: "Its form and its attack cards, rated by the card battles: everyone starts at 1000, a win moves them up and a loss down (more against a stronger side). W-L: battles won and lost.", rows };
}
function _uiBirthRows(a) {
    if (!a || a.isFollower !== true || !a.base) return [];
    const n = v => String(Math.round(v * 10) / 10);   // (a bred follower's base is kept to three places: the screen says one)
    return [["ORIGIN", a.bred ? "BRED · GEN " + a.bred.gen : "RECRUITED"], ["HP STAT", n(a.base.hp)]];
}
function unitInfo(a) { return typeof isRivalFollower === "function" && isRivalFollower(a) ? _uiFoeInfo(followerInfo(a)) : followerInfo(a); }
// A ROBOT'S CREATURE (the owner, 2026-12-27: a long press on a creature "brings up a proper info page about the creature"): the same page, said as the enemy's, without what is only yours to do or
// know: its attack's switch, evolving it, its XP, following you
function _uiFoeInfo(out) {
    out.sub += " \u00b7 ENEMY"; out.jobs = [];
    out.attacks = out.attacks.filter(s => !/^(ATTACK|EVOLVING|NO ELEMENT)$/.test(s.h)); for (const s of out.attacks) delete s.choices;
    for (const s of out.stats) if (s.rows) s.rows = s.rows.filter(r => !/^(XP|EVOLVES|ORIGIN|HP STAT)$/.test(r[0]));
    return out;
}

// ── STATS IN A CARD BATTLE'S UNITS (the card audit of 2026-12-21, docs/CARD-AUDIT-2026-12-21.md §0 and #19): the INFO card, the catalog (tools/catalog.js) and the balance page (tools/balance.js) spoke
// the real time's units (tiles a second, seconds, wind-ups, attack speed, AIM and WILL), which nothing in a card battle reads. Where the card battles are the game (or `UNIT_BATTLE_UNITS.on`, the pages
// made from the code), they say what a battle reads: SPEED as its tier (FAST, NORMAL, SLOW) and the hexes a MOVE walks; a reach in hexes; a Secondary's RECHARGE in turns (a Brawler's and a
// Technician's: a Mage's has none); a status's time in turns (2 s of the old clock a turn, a part a whole one); what it costs in energy; no rest between hits, no AIM, no WILL (kept in the data).
// The numbers are the game's own; only the units change. THE AGENT'S, PROVISIONAL: the wording.
const UNIT_BATTLE_UNITS = { on: false };
// how often an everyday hit puts its status on, in percent: a card battle's own chance where the card battles are the game (15%, js/cardbattle.js CARD_BATTLE.chances; WATER's and GROUND's cards said the
// real time's 25% till 2026-12-28, beside "15% chance" on the same page)
function _uiPrimary() { return Math.round((unitBattleUnits() && typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.chances ? CARD_BATTLE.chances.primary : PRIMARY_STATUS_CHANCE) * 100); }
function unitBattleUnits() { return UNIT_BATTLE_UNITS.on === true || (typeof CARD_BATTLE !== "undefined" && (CARD_BATTLE.on === true || CARD_BATTLE.energy === true)); }
function _ubTurnSec() { return typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.turnSec > 0 ? CARD_BATTLE.turnSec : 2; }
function _ubTurns(sec) { const n = Math.max(1, Math.ceil((sec || 0) / _ubTurnSec() - 1e-9)); return n + (n === 1 ? " turn" : " turns"); }
function _ubHexes(n) { const v = Number(n); return (Math.round(v * 10) / 10) + (v === 1 ? " hex" : " hexes"); }
function _ubText(v) {   // a row's words: tiles as hexes, seconds as turns, what is said of the real time in brackets and its WILL out
    return String(v).replace(/\s*\([^()]*\bin real time\b[^()]*\)/g, "").replace(/\s*\(1 WILL; without WILL a quarter\)/g, "").replace(/\s*\(less with attack-speed cards\)|\s*\(less with attack speed\)/g, "")
        .replace(/(\d+(?:\.\d+)?) tiles?\b/gi, (m, n) => _ubHexes(n)).replace(/(\d+(?:\.\d+)?) ?s\b(?![a-z])/g, (m, n) => _ubTurns(Number(n)));
}
// a follower's SPEED in a battle: its tier and the hexes a MOVE walks (js/cardbattle.js cardBattleSpeedTier, _cbTiles0)
function unitBattleSpeed(f) {
    const t = typeof cardBattleSpeedTier === "function" ? cardBattleSpeedTier(f) : "", n = (typeof _cbTiles0 === "function" ? _cbTiles0(f) : 0) + (typeof passivesCurrent === "function" ? passivesCurrent(f) : 0);   // (RUNNING CURRENT: the hexes its energy adds now)
    return (t || "NORMAL") + (n > 0 ? " \u00b7 " + n + (n === 1 ? " HEX" : " HEXES") + " A MOVE" : "");
}
// what a card of f's costs in energy where energy pays for attacks ("basic", "move" with its id, "ult"); 0 for none
function unitBattleCost(f, kind, id) {
    if (!f) return 0; const c = f.evolved && typeof ENERGY_COSTS !== "undefined" ? ENERGY_COSTS[f.evolved] : null, cut = typeof equipCostCut === "function" ? equipCostCut(f, kind) : 0;
    if (kind === "basic") return f.role === "sniper" && typeof MAGE_BASIC_COST !== "undefined" ? MAGE_BASIC_COST : 0;
    if (kind === "move") { if (typeof equipCardAtkIs === "function" && equipCardAtkIs(id)) return equipCardAtkCost(id); const t = id && typeof techSecondCost === "function" ? techSecondCost(id) : undefined; return c ? Math.max(0, (t !== undefined ? t : c[0]) - cut) : 0; }
    return kind === "ult" && c ? Math.max(ULT_COST_LEAST, c[1] - cut) : 0;
}
// an attack's rows in a battle's units (kind: "basic", "move", "ult" or null; cools: its RECHARGE counts, a Brawler's or a Technician's Secondary)
function unitBattleRows(rows, f, kind, id, cools) {
    const out = [];
    for (const r of rows || []) { if (!r) continue; const k = String(r[0]), v = String(r[1]);
        if (kind === "ult" && (k === "ENERGY" || k === "CHARGE") && unitBattleCost(f, kind, id) > 0) continue;   // (its COST says it, below; the meter buys nothing where energy pays)
        if (k === "WIND-UP" || k === "COOLDOWN") { const m = /(\d+(?:\.\d+)?) ?s\b/.exec(v); if (kind === "move" && cools && m) out.push(["RECHARGE", _ubTurns(Number(m[1])).toUpperCase()]); continue; }   // (a battle's RECHARGE n TURNS comes from the same wait: js/cardbattle.js _cbAllCards)
        if ((k === "EVERY" || k === "REST" || k === "WAIT" || k === "READY" || k === "CHARGE") && /\d ?s\b|\bs\b/.test(v) && !/round|turn/i.test(v)) continue;   // (a rest between hits, a real-time wait: none in a battle)
        out.push([k, _ubText(v)]); }
    if (kind) { const n = unitBattleCost(f, kind, id); if (n > 0) out.push(["COST", n + " ENERGY"]); }
    return out;
}
// followerInfo's sections and stats in a battle's units
function _ubInfo(out, a) {
    const cools = typeof altCools === "function" && altCools(a), mvIds = (typeof followerMoveDef === "function" && typeof evoMoveIds === "function" && followerMoveDef(a)) ? evoMoveIds(followerMoveDef(a)) : [];
    for (const s of out.attacks) { if (!s || !s.rows) continue; const h = String(s.h || "");
        const mv = /^(ALTERNATE|SIGNATURE|SECOND ATTACK|EXTRA ATTACK) /.test(h) ? (typeof MOVES !== "undefined" ? mvIds.find(id => MOVES[id] && h.indexOf(MOVES[id].name) >= 0) : null) || mvIds[0] : null;
        const kind = /^MAIN ATTACK/.test(h) ? "basic" : mv ? "move" : /^ULTIMATE/.test(h) && !/LOCKED|NOT DESIGNED/.test(h) ? "ult" : /^SPECIAL ATTACK/.test(h) ? "move" : null, id = /^SPECIAL ATTACK/.test(h) && a.special ? a.special : mv && typeof techSecondId === "function" ? techSecondId(a, mv) : mv;
        s.rows = unitBattleRows(s.rows, a, kind, id, kind === "move" && !/^SPECIAL ATTACK/.test(h) && cools);
        if (s.note) s.note = _ubText(s.note); }
    for (const s of out.stats) { if (!s || !s.rows) continue;
        s.rows = s.rows.filter(r => r && r[0] !== "AIM (REAL-TIME)" && r[0] !== "ACCURACY STAT" && r[0] !== "WILL" && !/^AIM\b/.test(String(r[0]))).map(r => r[0] === "SPEED" ? ["SPEED", unitBattleSpeed(a)] : r); }
    return out;
}

// ── THE OVERLAY: the glass pop-out with its index (2026-12-23, see the header) ──
let _uiLive = null;   // the living stage while the pop-out is open: { stage, raf } (view3d/indexstage.js)
function _uiLiveStop() { if (!_uiLive) return; const L = _uiLive; _uiLive = null; if (L.raf) cancelAnimationFrame(L.raf); try { L.stage.close(); } catch (e) {} }
function unitInfoClose() { _uiLiveStop(); const r = document.getElementById("unitInfo"); if (r) { const p = r.querySelector(".dc-panel"); if (p && p._dcStop) p._dcStop(); if (r.parentNode) r.parentNode.removeChild(r); } }
// the living creature over the picture: its model's id (its form's, or its egg's), the 3D view's stage, one frame loop.
// Returns true when the model stands; false leaves the picture (no view yet, no model, a fault — never the pop-out's fault).
function _uiLiveStart(stageEl, info) {
    try {
        const a = info.unit; if (!a || typeof VIEW3D === "undefined" || VIEW3D.state !== "ready" || !VIEW3D.view || typeof VIEW3D.view.indexStage !== "function") return false;
        const d = typeof evolvedDef === "function" ? evolvedDef(a) : null;
        const id = d ? d.id : (typeof hdEggSheet === "function" ? hdEggSheet(a) : null); if (!id) return false;
        const cv = _uiEl("canvas", "ui-live"); cv.setAttribute("aria-hidden", "true"); stageEl.appendChild(cv);
        const stage = VIEW3D.view.indexStage(cv);
        if (!stage.set(id, info.color, a.element)) { try { stage.close(); } catch (e) {} cv.remove(); return false; }
        cv.classList.add("on");
        const L = _uiLive = { stage, raf: 0 };
        const step = now => { if (_uiLive !== L) return; try { stage.frame(now); } catch (e) { _uiLiveStop(); cv.remove(); return; } L.raf = requestAnimationFrame(step); };
        L.raf = requestAnimationFrame(step);
        return true;
    } catch (e) { return false; }
}
function unitInfoLiveInfo() { return _uiLive ? _uiLive.stage.info() : null; }   // (for the tests: which model stands, its breath phase, frames drawn)
function _uiEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

// An attack's shape, as a picture: which hexes it takes, drawn from what its own words say (a ring, a line, a fan, a chain, one target).
function _uiShapeKind(sec) {
    const t = (sec.h + " " + (sec.note || "") + " " + (sec.rows || []).map(r => r[0] + " " + r[1]).join(" ")).toLowerCase();
    if (/chain|jumps|arcs to|hop/.test(t)) return "chain";
    if (/fan|quills|icicles|volley|barrage/.test(t)) return "fan";
    if (/straight line|on its line|through them|dashes|skates|rolls through/.test(t)) return "line";
    if (/all round|ring|around it|round it|radius|area|circle|everything near|within \d+ tiles of it/.test(t)) return "ring";
    if (/heal|allies|ally/.test(t) && !/enemy|damage/.test(t)) return "ally";
    return "one";
}
const _UI_SHAPE_WORD = { one: "ONE TARGET", ring: "ALL ROUND IT", line: "A LINE", fan: "A FAN", chain: "IT CHAINS", ally: "YOUR SIDE" };
function _uiShapeDraw(cv, kind, colour) {
    try {
        const g = cv.getContext("2d"), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
        const R = Math.min(W, H) / 7.2, cx = W / 2, cy = H / 2, hex = (x, y, fill, stroke) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6, px = x + R * 0.92 * Math.cos(a), py = y + R * 0.92 * Math.sin(a); k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } };
        const at = (q, r) => [cx + R * 1.74 * (q + r / 2), cy + R * 1.5 * r];
        const hot = new Set();
        if (kind === "ring" || kind === "ally") for (const [q, r] of [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]]) hot.add(q + "," + r);
        else if (kind === "line") for (const q of [1, 2]) hot.add(q + ",0");
        else if (kind === "fan") for (const [q, r] of [[1,0],[1,-1],[2,-1],[2,-2]]) hot.add(q + "," + r);
        else if (kind === "chain") for (const [q, r] of [[1,0],[2,-1],[2,-2]]) hot.add(q + "," + r);
        else hot.add("2,0");
        for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { if (Math.abs(q + r) > 2) continue; const [x, y] = at(q, r), on = hot.has(q + "," + r);
            hex(x, y, q === 0 && r === 0 ? "#ffffff" : on ? colour : "rgba(140,170,220,0.10)", on ? "rgba(255,255,255,0.85)" : "rgba(140,170,220,0.28)"); }
        if (kind === "chain") { g.strokeStyle = colour; g.lineWidth = 2; g.beginPath(); [[0,0],[1,0],[2,-1],[2,-2]].forEach(([q, r], k) => { const [x, y] = at(q, r); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    } catch (e) { /* a picture must never take the info down */ }
}
function _uiAttackThumb(sec, colour, big) {
    const wrap = _uiEl("div", "ui-thumb" + (big ? " big" : ""));
    const cv = _uiEl("canvas", "ui-shape"); cv.width = big ? 132 : 84; cv.height = big ? 96 : 62; wrap.appendChild(cv);
    const kind = _uiShapeKind(sec); _uiShapeDraw(cv, kind, colour);
    wrap.appendChild(_uiEl("div", "ui-thumbword", _UI_SHAPE_WORD[kind]));
    return wrap;
}
const _UI_ATTACKISH = /^(MAIN ATTACK|SPECIAL ATTACK|ALTERNATE|ULTIMATE|SIGNATURE|SECOND ATTACK|EXTRA ATTACK)/;
// THE GLASS GEMS on the INFO pop-out (js/icons.js; the owner, 2026-12-25: "Give me some juicier icons"), only in glass: a tab's, a vital's, a heading's (a class's emblem in its class's colour, a passive's, an
// attack's). Which icon each has is the agent's, PROVISIONAL
const _UI_GEM = { overview: ["info", "#8fe3ff"], attacks: ["swords", "#ff7a4a"], passive: ["passive", "#5ff0ff"], stats: ["stats", "#ffd84a"], LEVEL: ["up", "#4dffa6"], HEALTH: ["heart", "#ff4d6d"], POWER: ["fist", "#ff7a3d"], ACCURACY: ["aim", "#5ff0ff"], INTELLIGENCE: ["brain", "#c58bff"], NOW: ["burst", "#ffb03a"] };
function _uiGem(k, px) { const g = _UI_GEM[k]; return g && typeof glassOn === "function" && glassOn() && typeof iconSVG === "function" ? iconSVG(g[0], g[1], px) : ""; }
function _uiHead(h, unit) {
    const el = _uiEl("div", "ui-h", h), on = typeof glassOn === "function" && glassOn() && typeof iconSVG === "function"; if (!on) return el;
    const m = /^ATTACK STYLE \u00b7 (BRAWLER|MAGE|TECHNICIAN)/.exec(h), role = m && { BRAWLER: "brawler", MAGE: "sniper", TECHNICIAN: "camper" }[m[1]];
    const g = role && typeof CLASS_ICON !== "undefined" ? iconSVG(CLASS_ICON[role], typeof CARD_FACE_ROLE !== "undefined" ? CARD_FACE_ROLE[role] : "#8fe3ff", 24) : /^(PASSIVE|ABILITY)/.test(h) ? _uiGem("passive", 24) : /^ULTIMATE|^SIGNATURE/.test(h) ? (/^ULTIMATE/.test(h) && unit && typeof ultGem === "function" && ultGem(unit.evolved, 34)) || iconSVG("star", "#ffd84a", 24) : /^(SPECIAL|SECOND|EXTRA|ALTERNATE)/.test(h) ? iconSVG("burst", "#ffb03a", 24) : /ATTACK/.test(h) ? _uiGem("attacks", 24) : /STAT|VITAL|LEVEL/.test(h) ? _uiGem("stats", 24) : "";
    if (g) el.insertAdjacentHTML("afterbegin", g); return el;
}
function _uiRenderSections(body, secs, colour, unit) {
    body.textContent = "";
    for (const s of secs) {
        const sec = _uiEl("div", "ui-sec" + (_UI_ATTACKISH.test(s.h) ? " ui-atk" : "") + (/^PASSIVE/.test(s.h) ? " ui-passive" : ""));
        if (_UI_ATTACKISH.test(s.h)) sec.appendChild(_uiAttackThumb(s, colour, true));
        const tx = _uiEl("div", "ui-sectx"); tx.appendChild(_uiHead(s.h, unit));   // (an Ultimate's heading has its own symbol: js/party.js ultGem)
        if (s.note) tx.appendChild(_uiEl("div", "ui-note", s.note));
        if (s.choices) { const row = _uiEl("div", "ui-choices"); for (const c of s.choices) { const b = _uiEl("button", "ui-choice" + (c.on ? " on" : ""), c.label); b.addEventListener("click", ev => { ev.stopPropagation(); if (c.act) c.act(); else if (s.unit && typeof followerAltChoose === "function") followerAltChoose(s.unit, c.id); if (typeof unitInfoOpen === "function") unitInfoOpen(s.unit, "attacks"); }); row.appendChild(b); } tx.appendChild(row); }
        for (const r of s.rows || []) { const row = _uiEl("div", "ui-row"); row.appendChild(_uiEl("span", "ui-k", r[0])); row.appendChild(_uiEl("span", "ui-v", r[1])); tx.appendChild(row); }
        sec.appendChild(tx); body.appendChild(sec);
    }
}
// OVERVIEW: the whole follower on one breathable page — vitals, its passive, its attacks as pictures, where it stands.
function _uiRenderOverview(body, info, pages) {
    body.textContent = "";
    const a = info.unit || {};
    const chips = _uiEl("div", "ui-chips");
    const chip = (k, v) => { const c = _uiEl("div", "ui-chip"), ig = _uiGem(k, 26); if (ig) { c.classList.add("gem"); c.insertAdjacentHTML("afterbegin", ig); } c.appendChild(_uiEl("span", null, k)); c.appendChild(_uiEl("b", null, v)); chips.appendChild(c); };
    chip("LEVEL", String(a.level || 1));
    if (a.maxHealth) chip("HEALTH", Math.max(0, Math.round(a.health || 0)) + " / " + Math.round(a.maxHealth));
    if (a.power) chip("POWER", String(Math.round(a.power)));
    if (typeof accuracyPct === "function" && accuracyPct(a) !== null) chip("ACCURACY", accuracyPct(a) + "%");
    if (typeof intelligencePct === "function" && intelligencePct(a) !== null) chip("INTELLIGENCE", intelligencePct(a) + "%");
    const harm = ["burning", "bleeding", "poisoned", "stunned", "glitched", "asleep", "slowed", "soaked", "blinded"].filter(k => a[k] > 0 || (k === "stunned" && a.frozen));
    if (harm.length) chip("NOW", harm.map(k => k.toUpperCase()).join(" · "));
    body.appendChild(chips);
    const style = info.attacks.find(s => /^ATTACK STYLE/.test(s.h));
    if (style) { const sec = _uiEl("div", "ui-sec ui-style"); sec.appendChild(_uiHead(style.h));
        const ps = (style.rows || []).find(r => r[0] === "PLAY STYLE");
        sec.appendChild(_uiEl("div", "ui-note", (style.note || "") + (ps ? " Play style: " + ps[1] + "." : ""))); body.appendChild(sec); }
    for (const s of pages.passive) { const sec = _uiEl("div", "ui-sec ui-passive"); sec.appendChild(_uiHead(s.h)); if (s.note) sec.appendChild(_uiEl("div", "ui-note", s.note)); body.appendChild(sec); }
    const atks = pages.attacks.filter(s => _UI_ATTACKISH.test(s.h));
    if (atks.length) { const sec = _uiEl("div", "ui-sec"); sec.appendChild(_uiHead("ITS ATTACKS"));
        const row = _uiEl("div", "ui-atkrow");
        for (const s of atks) { const b = _uiEl("button", "ui-atkchip"); b.appendChild(_uiAttackThumb(s, info.color, false));
            b.appendChild(_uiEl("span", null, s.h.replace(/^(MAIN ATTACK|SPECIAL ATTACK|ALTERNATE|ULTIMATE|SIGNATURE|SECOND ATTACK|EXTRA ATTACK) · /, "")));
            b.addEventListener("click", () => { const r = document.getElementById("unitInfo"); if (r && r._uiShow) r._uiShow("attacks"); }); row.appendChild(b); }
        sec.appendChild(row); body.appendChild(sec); }
    for (const s of info.jobs) { const sec = _uiEl("div", "ui-sec"); sec.appendChild(_uiHead(s.h));
        for (const r of s.rows || []) { const row = _uiEl("div", "ui-row"); row.appendChild(_uiEl("span", "ui-k", r[0])); row.appendChild(_uiEl("span", "ui-v", r[1])); sec.appendChild(row); } body.appendChild(sec); }
}
// EVOLVE UNDER ITS PICTURE (the owner, 2026-12-25, of an EVOLVE button on the pop-out the roster opens, the roster's own gone with its redesign: "Yes, do that."): the squad card's gold button
// (js/squadfly.js), only while it can evolve and you hold an energy card, so a follower need not be in the squad. The pop-out lies over the evolve room (z-index 92 over 80), so it shuts as the
// room opens; where the room cannot open, the picker of the energy cards you hold (js/cardsui.js energyEvolvePick).
function unitInfoCanEvolve(f) { return !!f && f.isFollower === true && !f.evolved && typeof energyEvolveWhyNot === "function" && !energyEvolveWhyNot(f, null) && energyHeldElements().length > 0; }
function _uiEvolveBtn(f) {
    if (!unitInfoCanEvolve(f)) return null;
    const b = _uiEl("button", "ui-evolve"); b.type = "button"; b.setAttribute("aria-label", "EVOLVE: CHOOSE ITS EVOLUTION");
    b.innerHTML = (typeof glassOn === "function" && glassOn() && typeof iconSVG === "function" ? iconSVG("up", "#4dffa6", 26) : typeof SF_EVOLVE_ICON === "string" ? SF_EVOLVE_ICON : "") + "<span>EVOLVE</span>";
    b.addEventListener("click", () => { if (!unitInfoCanEvolve(f)) { b.remove(); return; } unitInfoClose(); if (typeof energyEvolvePick === "function") energyEvolvePick(f, null); });   // (it tries the room first)
    return b;
}
// info: from followerInfo. `tab`: which page of the index to open on (overview / attacks / passive / stats; the old jobs opens stats).
function unitInfoShow(info, tab) {
    unitInfoClose();
    const passive = info.attacks.filter(s => /^(PASSIVE|ABILITY)/.test(s.h));
    const pages = { passive, attacks: info.attacks.filter(s => !/^(PASSIVE|ABILITY)/.test(s.h)), stats: info.jobs.concat(info.stats) };
    const ORDER = [["overview", "OVERVIEW"], ["attacks", "ATTACKS"], ["passive", "PASSIVE"], ["stats", "STATS"]];
    const root = _uiEl("div", "ui-over"); root.id = "unitInfo"; root.addEventListener("click", () => unitInfoClose());
    const card = _uiEl("div", "ui-card"); card.style.setProperty("--c", info.color); card.addEventListener("click", e => e.stopPropagation());
    // the stage: its picture, large, popping out over the panel's edge, its element glowing behind it
    const stage = _uiEl("div", "ui-stage");
    const glow = _uiEl("div", "ui-glow"); stage.appendChild(glow);
    const artWrap = _uiEl("div", "ui-artwrap"); stage.appendChild(artWrap); if (typeof glassOn === "function" && glassOn()) stage.classList.add("ui-case");   // (in glass the creature stands in a tall glass case, no black square: game.html)
    const cv = _uiEl("canvas", "ui-art"); cv.width = 288; cv.height = 288; artWrap.appendChild(cv);
    if (info.unit && typeof cardArtUnitClass === "function") cardArtMark(cv, cardArtUnitClass(info.unit));   // a follower's picture on its backdrop (js/cardart.js)
    const a = info.unit || {};
    if (a.maxHealth) { const hp = _uiEl("div", "ui-hp"); const bar = _uiEl("div", "ui-hpbar"); const fill = _uiEl("div", "ui-hpfill");
        fill.style.width = Math.max(0, Math.min(100, (a.health || 0) / a.maxHealth * 100)) + "%"; bar.appendChild(fill); hp.appendChild(bar);
        hp.appendChild(_uiEl("div", "ui-hpword", Math.max(0, Math.round(a.health || 0)) + " / " + Math.round(a.maxHealth) + " HP")); stage.appendChild(hp); }
    const evo = _uiEvolveBtn(info.unit); if (evo) { stage.appendChild(evo); stage.classList.add("has-evo"); }   // (its die then stands a little higher, clear of the button: game.html)
    // its die, on the creature card inside the creature view (owner 2026-12-24: click the creature in the roster, see the
    // dice on its card there; roster spots are reserved for follower items). Tap = inspect mods. No energy art behind it.
    if (info.unit && typeof diceChipButton === "function") {
        const openDice = () => { const p = diceCorePanel(info.unit, () => { if (p._dcStop) p._dcStop(); p.remove(); card.classList.remove("dc-open"); }); card.classList.add("dc-open"); card.appendChild(p); };
        const chip = diceChipButton(info.unit, "ui-dice", openDice); if (chip) stage.appendChild(chip);
    }
    card.appendChild(stage);
    const main = _uiEl("div", "ui-main");
    const head = _uiEl("div", "ui-head");
    const ht = _uiEl("div", "ui-ht"); ht.appendChild(_uiEl("div", "ui-title", info.title));
    if (info.unit && typeof diceTraitBadge === "function") { const tb = diceTraitBadge(info.unit, "ui-trait"); if (tb) ht.appendChild(tb); }   // (behavior trait word+glyph under the name: the type of die it gets, owner 2026-12-24)
    ht.appendChild(_uiEl("div", "ui-sub", info.sub)); head.appendChild(ht);
    const x = _uiEl("button", "ui-close", "✕"); x.setAttribute("aria-label", "Close"); x.addEventListener("click", () => unitInfoClose()); head.appendChild(x); main.appendChild(head);
    // THE DICE CORE (the owner, 2026-12-24: a button on this pop-up, in both rosters — this same pop-out is what the Command Center roster and
    // the bottom squad roster both open, so the button lives here once): inspect its species die in 3D and tune one face (js/dicecore.js).
    if (info.unit && typeof diceCorePanel === "function") {
        const dc = _uiEl("button", "ui-dicecore", "◆  INSPECT DICE CORE"); if (typeof diceIconInto === "function") diceIconInto(dc, info.unit);
        dc.addEventListener("click", () => { const p = diceCorePanel(info.unit, () => { if (p._dcStop) p._dcStop(); p.remove(); card.classList.remove("dc-open"); }); card.classList.add("dc-open"); card.appendChild(p); });   // dc-open hides the INFO contents + card glass so the dice panel blurs the live world, not a double tint (owner 2026-12-24)
        main.appendChild(dc);
    }
    // THE INDEX: across the top of the pop-out, like the tabs of a binder; flip arrows and dots under the page
    const tabs = _uiEl("div", "ui-tabs"); tabs.setAttribute("role", "tablist");
    const scrollWrap = _uiEl("div", "ui-scrollwrap");
    const body = _uiEl("div", "ui-body");
    const scrollUp = _uiEl("button", "ui-scroll-arrow up", "▲"); scrollUp.setAttribute("aria-label", "Scroll up");
    const scrollDown = _uiEl("button", "ui-scroll-arrow down", "▼"); scrollDown.setAttribute("aria-label", "Scroll down");
    const scrollArrows = () => { const max = body.scrollHeight - body.clientHeight;
        scrollWrap.classList.toggle("scrollable", max > 2);
        scrollWrap.classList.toggle("can-up", body.scrollTop > 2);
        scrollWrap.classList.toggle("can-down", body.scrollTop < max - 2); };
    scrollUp.addEventListener("click", () => { body.scrollTop -= Math.max(120, body.clientHeight * 0.8); scrollArrows(); });
    scrollDown.addEventListener("click", () => { body.scrollTop += Math.max(120, body.clientHeight * 0.8); scrollArrows(); });
    body.addEventListener("scroll", scrollArrows, { passive: true });
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(scrollArrows).observe(scrollWrap);   // the pane settling (fonts, stage) can change whether it overflows
    scrollWrap.appendChild(body); scrollWrap.appendChild(scrollUp); scrollWrap.appendChild(scrollDown);
    const foot = _uiEl("div", "ui-foot");
    const prev = _uiEl("button", "ui-flip", "◀"); prev.setAttribute("aria-label", "Previous page");
    const dots = _uiEl("div", "ui-dots");
    const next = _uiEl("button", "ui-flip", "▶"); next.setAttribute("aria-label", "Next page");
    foot.appendChild(prev); foot.appendChild(dots); foot.appendChild(next);
    let cur = "overview";
    const show = (id, dir) => { cur = ORDER.some(t => t[0] === id) ? id : "overview";
        tabs.querySelectorAll(".ui-tab").forEach(t => { const on = t.getAttribute("data-tab") === cur; t.classList.toggle("on", on); t.setAttribute("aria-selected", on ? "true" : "false"); });
        dots.querySelectorAll(".ui-dot").forEach((d, k) => d.classList.toggle("on", ORDER[k][0] === cur));
        body.classList.remove("flip-l", "flip-r"); void body.offsetWidth; if (dir) body.classList.add(dir > 0 ? "flip-r" : "flip-l");
        if (cur === "overview") _uiRenderOverview(body, info, pages); else _uiRenderSections(body, pages[cur], info.color, info.unit);
        body.scrollTop = 0; scrollArrows(); requestAnimationFrame(scrollArrows); setTimeout(scrollArrows, 160); setTimeout(scrollArrows, 500); };
    const flip = d => { const k = ORDER.findIndex(t => t[0] === cur); show(ORDER[(k + d + ORDER.length) % ORDER.length][0], d); };
    ORDER.forEach(t => { const b = _uiEl("button", "ui-tab", t[1]), ig = _uiGem(t[0], 20); if (ig) b.insertAdjacentHTML("afterbegin", ig); b.setAttribute("data-tab", t[0]); b.setAttribute("role", "tab");
        b.addEventListener("click", () => show(t[0], ORDER.findIndex(o => o[0] === t[0]) - ORDER.findIndex(o => o[0] === cur))); tabs.appendChild(b);
        const d = _uiEl("button", "ui-dot"); d.setAttribute("aria-label", t[1]); d.addEventListener("click", () => show(t[0])); dots.appendChild(d); });
    prev.addEventListener("click", () => flip(-1)); next.addEventListener("click", () => flip(1));
    root._uiShow = show; root._uiFlip = flip;
    let tx0 = null;
    card.addEventListener("touchstart", e => { tx0 = e.touches && e.touches[0] ? e.touches[0].clientX : null; }, { passive: true });
    card.addEventListener("touchend", e => { if (tx0 === null || !e.changedTouches || !e.changedTouches[0]) return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 56) flip(dx < 0 ? 1 : -1); }, { passive: true });
    main.appendChild(tabs); main.appendChild(scrollWrap); main.appendChild(foot); card.appendChild(main);
    root.appendChild(card); document.body.appendChild(root);
    show(tab === "jobs" ? "stats" : tab || "overview");
    // the picture, drawn large from the roster's own thumbnail painter
    const drawPic = () => { try { const g = cv.getContext("2d"); g.clearRect(0, 0, 288, 288);
        if (info.unit && typeof _ccThumb === "function") { const t = _uiEl("canvas"); t.width = 216; t.height = 216; _ccThumb(t, info.unit); g.drawImage(t, 0, 0, 288, 288); } } catch (e) {} };
    drawPic();
    _uiLiveStart(artWrap, info);   // the living creature over the picture (2026-12-24; the picture is the fallback)
    // an evolved form's sheet may still be loading (the orb stands in meanwhile): redraw until its own picture is there
    if (info.unit && info.unit.evolved && typeof _evoImg === "function" && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[info.unit.evolved] && !_evoImg(EVOLUTIONS[info.unit.evolved])) {
        let tries = 0; const again = () => { if (!document.getElementById("unitInfo") || ++tries > 16) return; drawPic();
            if (!_evoImg(EVOLUTIONS[info.unit.evolved])) setTimeout(again, 250); }; setTimeout(again, 250); }
    return root;
}
function unitInfoOpen(unit, tab) { return unit ? unitInfoShow(unitInfo(unit), tab) : null; }
// Open straight into the dice-core inspect (the roster grid cell's DICE › text button, js/commandcenter.js): the creature view with its
// INSPECT DICE CORE panel already up. The die picture lives in here, never as an icon on the roster card (owner 2026-12-24).
function unitInfoOpenDice(unit) { const root = unitInfoOpen(unit); if (!root) return null; const dc = root.querySelector && root.querySelector(".ui-dicecore"); if (dc) dc.click(); return root; }
window.addEventListener("keydown", e => { if (!e) return; const r = document.getElementById("unitInfo"); if (!r) return;
    if (e.key === "Escape") unitInfoClose();
    else if (e.key === "ArrowRight" && r._uiFlip) r._uiFlip(1);
    else if (e.key === "ArrowLeft" && r._uiFlip) r._uiFlip(-1); });
