// ─────────────────────────────────────────────────────────
//  EQUIP CARDS — two slots on every follower, and the subclass tag (the Notion "Conduit Game Design Archive"; docs/CARD-SYSTEM.md on the design-notes branch)
// ─────────────────────────────────────────────────────────
// ASKED: "Make way for a robust card system that will be used to give followers [...] a equip card and actually have a slot for another equip card. So two equip cards per follower. And these equip cards are going to be used to buff
// followers and give them new abilities. I'm planning out the specifics, but there also needs to be a new sub archetype for each of the followers, one of four. Being a drone, a mollusk, a crustacean, or an elemental. And these
// basically are nothing but a tag for later classification when it comes to giving buffs to creatures. So just make it to where there's not going to be any conflict, and this new system can rest peacefully within our infrastructure."
// (FIVE subclasses: the user's own roster chart, in the Archive, has a fifth, JELLY, beside the four.) "Card" is also the interface's word for a roster card or a panel (cc-card, the squad bar's slots): these are EQUIP CARDS, and every
// name here starts with equip / EQUIP so that it cannot be mistaken for those or for the other two things "class" means (the player's CLASSES, js/classes.js; a creature's class, js/species.js; a follower's role is what the cards call its class).
//
// WHAT IS BUILT is the plumbing and the real cards: the six CRYSTALLINE class cards (each a flat +50% to one stat of a follower's class), PACK 1's eighteen ELEMENT cards, SERIES 2's species cards and THE CLASS CARD FAMILIES (below: the Mage
// auras, the Brawler opportunity cards and the Technician's cooldown cards; Build B, 2026-11-02c). The INERT TEST CARDS behind ?cards are how the rules, the saving and the screens are played with. A card added to EQUIP_CARDS appears in every
// screen. With no card the screens are there and empty (equipAny): the CARDS sheet says so, and the roster's slots say NO CARDS IN YOUR HAND; the choice at the start of a run opens only when the collection holds a card.
//   EFFECTS   a real card has `bonus` ({ stat: fraction }, a key of EQUIP_STATS) or `proc` (an effect on a hit). A follower's bonus to a stat is the SUM over what it wears (equipBonus: two +50% make +100% of the base, never +125%). It is applied
//             where the follower's numbers are made from its base (js/levels.js _applyFollowerLevel: attack, SP.ATK, defense, maximum health; js/combat.js followerRest: the rest between attacks; js/helpers.js applyDamage: the damage it deals),
//             so it is never saved, never added twice, and comes off with the card (equipRefresh). A proc (equipOnHit, from applyDamage) rolls once for each hit a follower lands and sets a status on the target (js/combat.js) that is refreshed, never stacked.
//   SUBCLASS  a tag on each evolved form (EQUIP_FORM_SUBCLASS, the user's roster chart): spine-legged (it was crustacean), mollusk, elemental, drone or jelly. An egg has none until it evolves, nor do the ten retired forms. It decides nothing yet: it is for the cards to classify by.
//   SLOTS     every follower has two (f.cards = [id | null, id | null]); the player has two, for PLAYER cards (equipPlayer). A unit cannot wear the same card twice; in the players' game a card is on ONE creature at a time (the owner, 2026-12-25: "Move it over"; equipOneEach): put on another, it comes off the first. (Without the decks, the old game: any number of units can wear the same card, a card being a TYPE you own, never used up.)
//   FITS      a card is one kind: ELEMENT (a follower of that element), CLASS (a follower of that role: brawler, mage or technician; a Mage's AURA names an element too, and is worn by a Mage of that element), SUBCLASS (a follower of that
//             subclass) or PLAYER (the player's slots, and nothing else: a ROLE for one of the player's classes, awake while you are that class, asleep in its slot while you are another; EQUIP_PLAYER_CARDS, js/playercards.js).
//             The UNIVERSAL kind (any follower, and the player) is retired (the owner, 2026-11-02; docs/UNIVERSAL-AND-PLAYER-CARDS.md).
//   OWNED     the permanent COLLECTION: a card is unlocked for good for EQUIP.unlockCost shards (flat, paid from the run's), kept at EQUIP.key, which NEW GAME does not touch and the run's save does not hold.
//   THE HAND  the card types taken into a run, up to EQUIP.startPick, chosen from the collection when it begins (js/cardsui.js). A card put back out of the hand comes off everyone, unless it was found as well.
//   PACK 1    ◆EQUIP_PACK.price buys a BOOSTER PACK: 2 ENERGY CARDS (js/energy.js, since build 2026-11-09s) and 2 Element cards, one reserved for a Precision, the other rolled over Unrefined, Refined and Precision by weight; none twice in a pack. What a pack deals is FOUND (equipFound): a card
//             to wear at once, for this run only (NEW GAME clears it) unless EQUIP.unlockCost shards keep it for good. Only the hand and what is found can be worn.
//   SERIES 2  a second pack (EQUIP_PACK2, in EQUIP_PACKS with Pack 1), which is the archive's BOOSTER PACK 2 (the roll, the sale, the box and the sheets take any pack of the list). It deals 63 cards: the 20 SPECIES cards (the subclass
//             kind) and the Technician's 4 cooldown cards (EQUIP_SERIES2), the 18 Mage AURAS and the 3 Brawler OPPORTUNITY cards (EQUIP_AURAS, EQUIP_OPPORTUNITY), all four since Build B, and the 18 PLAYER cards at Prototype since the
//             following update's Part 1d (EQUIP_PLAYER_CARDS). Its eight Brawler and Mage class cards were cut (EQUIP_CUT): a copy unlocked for good is refunded (equipRefundTick). A technician's ABILITY COOLDOWN is a stat a card
//             can name (EQUIP_STATS.cooldown). Side Quest sells each quest line's three Player cards after its quest, kept for good (js/sidequest.js, through equipGrant).
//   LEAVING   a respawn keeps a follower's cards; EXILE, falling for good (its body is restored with empty slots) and a RE-ROLL empty the slots. Nothing is lost: the card is still in the hand.
//   SAVED     additively (js/facilitysave.js, FS.version stays 1, so every save made before the cards still loads): a follower's record carries `cards`, the run's save carries `cards: { hand, player, found }`.
//   TICK      equipTick takes off, every half second, whatever no longer fits (a role switched, a card out of the hand): nothing else has to know the cards exist.

const EQUIP = { followerSlots: 2, playerSlots: 2, startPick: 3, unlockCost: 1000, key: "conduit_fp_cards", every: 30 };

// The five subclasses.
const EQUIP_SUBCLASSES = [
    { id: "spinelegged", label: "SPINE-LEGGED" }, { id: "mollusk", label: "MOLLUSK" }, { id: "elemental", label: "ELEMENTAL" }, { id: "drone", label: "DRONE" }, { id: "jelly", label: "JELLY" }, { id: "golem", label: "GOLEM" },   // GOLEM (owner 2026-12-24): Igloo Skater, Adobe, Hydra Stone, Rotshard — built things; no golem species cards yet (open)
];
// Which subclass each evolved form is (js/evolution.js EVOLUTIONS ids): the user's consolidated roster chart, with the game's spellings (Sonic Orb is the Static Orb, Seaper the Seeper, Emberhood the Ember Hood, Void Star the Voidstar,
// Horn Shell the Hornshell, Rime Star the Rimestar, Thermite Brawler the Thermite Burrower). The ten retired forms (EVOLUTIONS marked legacy) are not in it: they have none.
// SPINE-LEGGED (build 2026-11-08h; the owner: "Also, I want to rename the crustaceans to spine-legged to include electroskink and the toxic spider"): the subclass that was CRUSTACEAN, renamed, with the Electro Skink (it had none: an open question
// since build 2026-11-08a) and the Blight Spider (it was a drone) in it. Its rules are the Crustacean's, unchanged (js/damage.js DMG_SUBCLASS, dmgLean), and so are its four cards (CHITIN SCALE, BARNACLE
// BRACER, PINCER CLAMP, TIDE SHELL: their ids kept, for saves).
const EQUIP_FORM_SUBCLASS = {
    quillstone: "golem", staticorb: "drone", mimic: "jelly", jellyram: "jelly", seeper: "spinelegged", maw: "elemental", electroskink: "spinelegged", sundew: "mollusk",   // the brawlers (SUNDEW, BLOOM's: a mollusk, docs/CONVERSION.md §2; QUILLSTONE a GOLEM since 2026-12-25, the owner: "quillstone should be a golem", "species only", it was Spine-legged)
    embercowl: "elemental", thunderhead: "elemental", voidstar: "mollusk", hornshell: "mollusk", rotshard: "golem", rimestar: "drone", shrub: "elemental",   // the mages (the THORNWHIP, BLOOM's: the lotus lantern's Elemental, kept)
    dustjaw: "spinelegged", adobe: "golem", dustfeeler: "spinelegged",   // THE GROUND LINE (DUSTJAW Spine-legged since 2026-12-29, the owner: "SPINE-LEGGED", it is an insect now; the owner, 2026-12-12, a question box naming each creature: "DUSTJAW: Mollusk", "ADOBE: Elemental", "DUST FEELER: Spine-legged"; docs/GROUND-LINE.md §5.3)
    grindstone: "elemental", capstone: "golem", amberlash: "mollusk",   // THE ROCK LINE (the owner, 2026-12-26, a question box naming each creature; docs/ROCK-LINE.md §2 to §4)
    deadweight: "spinelegged", silverhood: "elemental", acceleratorbug: "drone",   // THE METAL LINE (the owner, 2026-12-27, a question box naming each creature; docs/METAL-LINE.md §2 to §4)
    hydrastone: "golem", tidestrider: "spinelegged", divepod: "drone",   // THE WATER LINE (the owner, 2026-11-29, a question box: the Hydra Stone Elemental, the Tidestrider Spine-legged, the Divepod Drone; docs/WATER-LINE.md)
    thermite: "drone", hovershell: "jelly", gooproxy: "drone", hammerslug: "mollusk", blightspider: "spinelegged", igloo: "golem", coralcrab: "golem",   // the technicians (the GOO PROXY a Drone since 2026-12-26, the owner, a question box: "GOO PROXY: DRONE"; it was a Jelly; docs/GOO-PROXY-LENS.md) (the CORAL CRAB, BLOOM's: Spine-legged, it was Crustacean, docs/CONVERSION.md §2; the MANTA RAY, id hovershell, a Jelly: the owner, 2026-12-24, "the manta ray should be a jelly" (it was a Mollusk since 2026-11-23, a Drone before that))
};
// A card's rarity, lowest first: the names are the older doc's, shown as bars lit one for each step (js/cardsui.js).
const EQUIP_RARITIES = [
    { id: "unrefined", label: "UNREFINED" }, { id: "refined", label: "REFINED" }, { id: "precision", label: "PRECISION" },
    { id: "prototype", label: "PROTOTYPE" }, { id: "lustrous", label: "LUSTROUS" }, { id: "crystalline", label: "CRYSTALLINE" },
];

// THE CARDS. { id, name, kind, match, rarity, text, bonus? }: kind is "element" (match: an element id), "class" (match: a follower's role: brawler, sniper = MAGE, camper = TECHNICIAN), "subclass" (match: a subclass id) or "player" (no match;
// the player's slots). The "universal" kind is retired (Build B).
// `bonus` ({ stat: fraction }) is what a real card adds to its wearer; a test card has none.
// The real cards: the six CRYSTALLINE ones (the rarest tier; ASKED in the "Crystalline Card Implementation" brief), each a CLASS card with one flat +50% and no other effect. The rest of the list is still being designed; a card added here appears
// in every screen, saves and unlocks with nothing else to change. The names are in the interface's capitals.
const EQUIP_CARDS = {};
[   ["impact_test", "IMPACT TEST", "brawler", "attack", "+50% ATTACK DAMAGE"], ["stress_tested", "STRESS TESTED", "brawler", "maxHealth", "+50% MAXIMUM HEALTH"],
    ["power_surge", "POWER SURGE", "sniper", "specialAttack", "+50% ELEMENTAL ATTACK POWER"], ["speed_trial", "SPEED TRIAL", "sniper", "attackSpeed", "+50% ATTACK SPEED"],
    ["prototype_x", "PROTOTYPE X", "camper", "attackSpeed", "+50% ATTACK SPEED"], ["core_reinforcement", "CORE REINFORCEMENT", "camper", "maxHealth", "+50% MAXIMUM HEALTH"],
].forEach(([id, name, role, stat, text]) => { EQUIP_CARDS[id] = { id, name, kind: "class", match: role, rarity: "crystalline", text, bonus: { [stat]: 0.5 } }; });
// THE CARD AUDIT OF 2026-12-21 (docs/CARD-AUDIT-2026-12-21.md; docs/EQUIP-CARDS-REWORK.md, its last section: the owner's answers). Attack speed is read by nothing in a card battle (js/combat.js
// followerRest is the real time's rest): "Act earlier in the round": each attack-speed card raises its wearer in the round's order (js/cardbattle.js _cbSpeedStart, cardBattleSpeedEdge): a
// small one wins ties against an equal speed, a big one moves it up a tier (SLOW, NORMAL, FAST). SPEED TRIAL and PROTOTYPE X are the big ones (the agent's pick, PROVISIONAL); the small ones
// (CHARGED WIRING, ARC CAPACITOR, SERVO OIL, GYRO STABILIZER, HUNTER OPTICS's speed half, OVERCLOCK CHIP) are re-made by the rework's approved rows instead (BATTERY, SCAVENGER, HOVER, TARGET
// LOCK, an isolated enemy, a second attack once a battle), and VOLTAGE FIELD's "faster" wins ties (its card attack, below). The other four Crystalline cards are CUT (2026-12-04; EQUIP_RETIRED, below).
for (const id of ["speed_trial", "prototype_x"]) { delete EQUIP_CARDS[id].bonus; EQUIP_CARDS[id].battle = { kind: "speed", tier: 1 }; }   // (their words: made below, once the words' makers are)

// PACK 1's EIGHTEEN CARDS (ASKED, the "Pack 1" brief, 2026-10-30): three for each element, Unrefined, Refined and Precision, all of the ELEMENT kind: a follower of the element wears one whatever its class. EVERY NUMBER OF AN EFFECT IS IN THIS TABLE and
// nowhere else, so it is the one place to tune (the text on each card is made from it). An effect is a stat bonus, { bonus: { stat: fraction } } (a key of EQUIP_STATS), or a PROC, { proc: { kind, chance, ... } }: each hit the follower lands rolls once
// for it. The procs: burn (dps a second for seconds), poison (NO damage: cut, the share of its bite power taken, for seconds), glitch (seconds: every wind-up it tries fails), slow (cut: the share of its speed taken, seconds), siphon (share: of
// the damage dealt, healed to the follower), knockback (push: the velocity, 0.22 as the Core bash's, which carries it about 0.8 tile).
const EQUIP_PACK1 = [
    ["ember_plating",      "EMBER PLATING",      "fire",     "unrefined", { bonus: { attack: 0.05 } }],
    ["furnace_heart",      "FURNACE HEART",      "fire",     "refined",   { bonus: { attack: 0.10 } }],
    ["cinderbrand",        "CINDERBRAND",        "fire",     "precision", { proc: { kind: "burn", chance: 0.15, perTurn: 6, turns: 2 } }],   // (IN TURNS since the card audit of 2026-12-21: "Convert to turns"; it was 3 a second for 3 s, which a battle counted as 2 turns of 6; the same there)
    ["venom_gland",        "VENOM GLAND",        "toxic",    "unrefined", { bonus: { specialAttack: 0.05 } }],
    ["corrosive_reservoir", "CORROSIVE RESERVOIR", "toxic",   "refined",   { bonus: { specialAttack: 0.10 } }],
    ["mireblight",         "MIREBLIGHT",         "toxic",    "precision", { proc: { kind: "poison", chance: 0.15, cut: 0.40, turns: 2 } }],   // (4 s: 2 turns)
    ["charged_wiring",     "CHARGED WIRING",     "electric", "unrefined", { battle: { kind: "battery", n: 1 } }],   // BATTERY (docs/EQUIP-CARDS-REWORK.md §3.3, the owner, 2026-12-05: "Keep as BATTERY + SCAVENGER"; built 2026-12-21): it was +5% attack speed
    ["arc_capacitor",      "ARC CAPACITOR",      "electric", "refined",   { battle: { kind: "scavenger", n: 1 } }],   // SCAVENGER (the same): it was +10% attack speed
    ["static_lock",        "STATIC LOCK",        "electric", "precision", { proc: { kind: "glitch", chance: 0.10, turns: 1 } }],   // (a GLITCHED enemy loses its attack that turn, js/cardbattle.js: its words say so since 2026-12-21; it said "wind-ups fail for 0.5 s")
    ["frost_lining",       "FROST LINING",       "ice",      "unrefined", { bonus: { defense: 0.05 } }],
    ["permafrost_shell",   "PERMAFROST SHELL",   "ice",      "refined",   { bonus: { defense: 0.10 } }],
    ["rime_snare",         "RIME SNARE",         "ice",      "precision", { proc: { kind: "slow", chance: 0.20, cut: 0.25, turns: 1 } }],   // (2 s: 1 turn)
    ["flux_cell",          "FLUX CELL",          "flux",     "unrefined", { bonus: { maxHealth: 0.05 } }],
    ["vortex_core",        "VORTEX CORE",        "flux",     "refined",   { bonus: { maxHealth: 0.10 } }],
    ["siphon_field",       "SIPHON FIELD",       "flux",     "precision", { proc: { kind: "siphon", chance: 0.15, share: 0.10 } }],
    ["impact_studs",       "IMPACT STUDS",       "core",     "unrefined", { bonus: { damage: 0.05 } }],
    ["bedrock_matrix",     "BEDROCK MATRIX",     "core",     "refined",   { bonus: { damage: 0.10 } }],
    ["repulsor_pulse",     "REPULSOR PULSE",     "core",     "precision", { proc: { kind: "knockback", chance: 0.15, push: 0.22 } }],
    // BLOOM (build 2026-11-09a; the owner, 2026-11-09: "MEND's heal", "DEWBURST: big MEND"; docs/CONVERSION.md §2): they fit only a BLOOM follower, whose every hit MENDs (js/elements.js elementMend), and are
    // dealt only once the purification module has run (equipBloomReady). SAP VEIN and NECTAR HEART make each MEND heal more; DEWBURST gives each MEND its chance to heal `mult` times as much.
    ["sap_vein",           "SAP VEIN",           "blossom",  "unrefined", { bonus: { mend: 0.25 } }],
    ["nectar_heart",       "NECTAR HEART",       "blossom",  "refined",   { bonus: { mend: 0.50 } }],
    ["dewburst",           "DEWBURST",           "blossom",  "precision", { proc: { kind: "dewburst", chance: 0.15, mult: 3 } }],
];
const EQUIP_FPS = 60;   // the game's frames in a second (every timer in it is in frames: a 3 second burn is 180)
const _EQUIP_STAT_WORDS = { attack: "ATTACK", specialAttack: "SPECIAL ATTACK", attackSpeed: "ATTACK SPEED", defense: "DEFENSE", maxHealth: "MAXIMUM HP", damage: "DAMAGE DEALT, ALL ATTACKS", cooldown: "ABILITY COOLDOWN", mend: "TO WHAT ITS MEND HEALS" };
const _equipPct = n => (Math.round(n * 1000) / 10) + "%", _equipSec = n => (Math.round(n * 10) / 10) + (n === 1 ? " SECOND" : " SECONDS");
// STATUSES IN TURNS (the card audit of 2026-12-21, the owner: "Convert to turns"): a status card's numbers are a battle's turns (`turns`; a burn's damage `perTurn`), as the tactic cards say theirs;
// a turn is CARD_BATTLE.turnSec of the old clock (js/cardbattle.js, read after this file), so in a battle a status lasts exactly its turns, and in the real time's fights (the 2D fallback) twice as many seconds.
// (Its own copy of CARD_BATTLE.turnSec, held the same by tests/crystalline.js: the words are made as this file loads, and in the players' one-file page reading CARD_BATTLE that early stops the page.)
const EQUIP_TURN_SEC = 2;
function _equipTurnSec() { return EQUIP_TURN_SEC; }
const _equipTurns = n => n + (n === 1 ? " TURN" : " TURNS");
function _equipStatusFrames(p) { return Math.round((p && p.turns > 0 ? p.turns * _equipTurnSec() : (p && p.seconds) || 0) * EQUIP_FPS); }
// a status in words, from its numbers: what follows "15% PER HIT: " on a Pack 1 card (and "EVERY HIT: " on a Player card); "" for a kind it does not know
function _equipStatusText(p) {
    if (!p) return "";
    if (p.kind === "burn") return "BURNING " + _equipTurns(p.turns) + ", " + p.perTurn + " DAMAGE A TURN";
    if (p.kind === "poison") return "POISONED " + _equipTurns(p.turns) + " (IT HITS " + _equipPct(p.cut) + " WEAKER)";
    if (p.kind === "glitch") return "GLITCHED: IT LOSES ITS NEXT ATTACK";
    if (p.kind === "slow") return "SLOWED " + _equipTurns(p.turns) + " (IT WALKS FEWER HEXES)";
    if (p.kind === "soak") return "SOAKED " + _equipTurns(p.turns);
    if (p.kind === "siphon") return "HEAL " + _equipPct(p.share) + " OF THE DAMAGE DEALT";
    if (p.kind === "knockback") return "KNOCK THE TARGET BACK";
    if (p.kind === "dewburst") return "DEWBURST: ITS MEND HEALS " + p.mult + " TIMES AS MUCH";
    return "";
}
// what a card says, made from its numbers (so that tuning a number tunes the words)
function equipEffectText(fx) {
    if (fx && fx.battle) return (fx.bonus ? equipEffectText({ bonus: fx.bonus }) + " · " : "") + equipBattleText(fx.battle);   // (THE CARD AUDIT'S: a battle effect, with a stat it keeps: FIELD MULTITOOL's HP)
    if (fx && fx.bonus) return Object.keys(fx.bonus).map(k => (k === "cooldown" ? "−" : "+") + _equipPct(fx.bonus[k]) + " " + (_EQUIP_STAT_WORDS[k] || String(k).toUpperCase())).join(" · ");   // (a cooldown bonus is a share taken OFF; a card of two stats names both)
    if (fx && fx.ability) return equipAbilityText(fx.ability);
    if (fx && fx.attack) return equipAttackText(fx.attack);
    if (fx && fx.aura) {   // a Mage's aura: its ATK, its reach, and at Prototype its element's status (named by the Pack 1 card whose numbers it uses)
        const a = fx.aura, st = _equipAuraExtraWord(a.el);
        return "AURA: +" + _equipPct(a.attack) + " ATTACK TO EVERY FOLLOWER WITHIN " + EQUIP_AURA.reach + " TILES IN ITS ROOM" + (a.status > 0 && st ? " · EACH OF THEIR HITS: " + _equipPct(a.status) + " TO " + st : "");
    }
    if (fx && fx.tactic) { const t = fx.tactic;
        return t.kind === "thorns" ? "TACTIC: WHEN IT BLOCKS A HIT, THE ATTACKER TAKES " + _equipPct(t.share) + " OF ITS ATTACK BACK" : t.kind === "spiked" ? "TACTIC: AN ENEMY THAT HITS IT UP CLOSE TAKES " + _equipPct(t.share) + " OF THAT HIT BACK, BLOCKED OR NOT" : t.kind === "braced" ? "TACTIC: AFTER IT BLOCKS A HIT, ITS NEXT ATTACK DOES +" + _equipPct(t.bonus)
            : t.kind === "bulwark" ? "TACTIC: WHILE IT BLOCKS, ALLIES ON THE HEXES BESIDE IT TAKE " + _equipPct(t.cut) + " LESS DAMAGE"
            : t.kind === "flanker" ? "TACTIC: +" + _equipPct(t.bonus) + " DAMAGE TO AN ENEMY WITH ANOTHER FOLLOWER BESIDE IT ON ITS FAR SIDE"
            : t.kind === "frontliner" ? "TACTIC: " + _equipPct(t.cut) + " LESS DAMAGE FROM AN ENEMY WHILE NO OTHER FOLLOWER IS NEARER TO IT"
            : t.kind === "hit_and_run" ? "TACTIC: AFTER ITS ATTACK IN A CARD BATTLE, IT STEPS A HEX BACK FROM ITS TARGET"
            : t.kind === "follow_up" ? "TACTIC: +" + _equipPct(t.bonus) + " DAMAGE TO AN ENEMY ANOTHER FOLLOWER HAS ALREADY HIT THIS ROUND"
            : t.kind === "shatter" ? "TACTIC: +" + _equipPct(t.bonus) + " DAMAGE TO A SLOWED OR STUNNED ENEMY"
            : t.kind === "berserk" ? "TACTIC: THE LOWER ITS HEALTH, THE HARDER IT HITS: UP TO +" + _equipPct(t.max)
            : t.kind === "glass_cannon" ? "TACTIC: +" + _equipPct(t.bonus) + " DAMAGE, BUT ITS BLOCK CUTS ONLY " + _equipPct(t.block)
            : t.kind === "gambler" ? "TACTIC: EACH HIT DOES " + _equipPct(t.low) + " OR " + _equipPct(t.high) + " OF ITS DAMAGE, BY CHANCE"
            : t.kind === "last_stand" ? "TACTIC: UNDER A THIRD OF ITS HEALTH, A HIT IT BLOCKS DOES NOTHING"
            : t.kind === "lucky_draw" ? (_eqHand() ? "TACTIC: ON A BATTLE'S FIRST TURN YOUR HAND HOLDS ONE MORE AND YOU DRAW ONE MORE" : "TACTIC: ONE MORE OF ITS CLASS'S CHANCE CARDS IN ITS DECK")
            : t.kind === "sleight" ? (_eqHand() ? "TACTIC: YOUR HAND HOLDS ONE MORE AND YOU DRAW ONE MORE EACH TURN (ONE SLEIGHT COUNTS)" : "TACTIC: IT IS DEALT A HAND OF " + (3 + t.extra) + " CARDS, NOT 3")
            : t.kind === "stacked_deck" ? (_eqHand() ? "TACTIC: YOU SEE YOUR DECK'S TOP CARD, THE NEXT YOU DRAW" : "TACTIC: ITS FIRST HAND OF A BATTLE ALWAYS HOLDS A CHANCE CARD")
            : t.kind === "second_wind" ? (_eqHand() ? "TACTIC: THE FIRST TIME IT FALLS UNDER A THIRD OF ITS HEALTH IN A BATTLE, A PERFECT BLOCK COMES TO YOUR HAND" : "TACTIC: THE FIRST TIME IT IS UNDER A THIRD OF ITS HEALTH IN A BATTLE, IT IS DEALT A PERFECT BLOCK")
            : t.kind === "finisher" ? (_eqHand() ? "TACTIC: WHEN IT DEFEATS AN ENEMY, YOU DRAW A CARD AT ONCE" : "TACTIC: AFTER IT DEFEATS AN ENEMY, ITS NEXT HAND HOLDS AN EXTRA CHANCE CARD")
            : t.kind === "encore" ? "TACTIC: ITS ULTIMATE COSTS " + t.ult + " ENERGY LESS"
            : t.kind === "showstopper" ? "TACTIC: ITS ULTIMATE COSTS " + t.ult + " ENERGY LESS"
            : t.kind === "full_tank" ? "TACTIC: IT STARTS EVERY BATTLE WITH " + t.n + " ENERGY OF ITS ELEMENT ON IT, WHICH CANNOT GO TO YOUR BANK. IT TAKES " + _equipPct(t.hurt) + " MORE DAMAGE FOR EACH ENERGY ON IT"
            : t.kind === "sapper" ? "TACTIC: ITS HIT ON A BLOCKING ENEMY ENDS THAT BLOCK"
            : t.kind === "shield_bash" ? "TACTIC: WHEN IT BLOCKS IN A CARD BATTLE, THE ENEMIES BESIDE IT ARE PUSHED A HEX AWAY"
            : t.kind === "long_stride" ? "TACTIC: ITS MOVE GOES " + _equipHexes(t.hexes) + " FARTHER"
            : t.kind === "sure_footing" ? "TACTIC: NOTHING CAN PUSH OR PULL IT"
            : t.kind === "relay" ? "TACTIC: AFTER ITS MOVE, THE NEXT ALLY TO ACT GETS A FREE STEP OF " + _equipHexes(t.hexes)
            : t.kind === "running_start" ? "TACTIC: AFTER ITS MOVE, +" + _equipPct(t.bonus) + " DAMAGE ON ITS NEXT ATTACK"
            : t.kind === "hard_to_find" ? "TACTIC: AFTER ITS MOVE, ATTACKS ON IT ARE " + _equipPct(t.miss) + " LIKELIER TO MISS, UNTIL ITS NEXT TURN"
            : t.kind === "return_receipt" ? "TACTIC: THE FIRST MODIFY CARD ON IT EACH BATTLE IS BACK IN YOUR HAND NEXT ROUND"
            : t.kind === "bodyguard" ? "TACTIC: ONCE A BATTLE, IT TAKES THE HIT THAT WOULD KNOCK OUT AN ALLY BESIDE IT"
            : t.kind === "return_to_sender" ? "TACTIC: THE FIRST STATUS PUT ON IT EACH BATTLE GOES BACK TO THE ENEMY WHO SENT IT"
            : t.kind === "no_show" ? "TACTIC: THE FIRST ATTACK ON IT EACH BATTLE MISSES"
            : t.kind === "level_sight" ? "TACTIC: ITS ATTACKS ARE " + _equipPct(t.hit) + " LIKELIER TO HIT"
            : t.kind === "patient_hunter" ? "TACTIC: +" + _equipPct(t.bonus) + " DAMAGE TO AN ENEMY WHOSE BLOCK JUST ENDED"
            : t.kind === "reach" ? "TACTIC: ITS BASIC ATTACK REACHES " + _equipHexes(t.hexes) + " FARTHER"
            : t.kind === "chorus" ? "TACTIC: +" + _equipPct(t.bonus) + " DAMAGE TO AN ENEMY EVERY ALLY HAS ALREADY HIT THIS ROUND"
            : t.kind === "one_shot" ? "TACTIC: ITS FIRST ATTACK EACH BATTLE CANNOT MISS, AND DOES +" + _equipPct(t.bonus) + " DAMAGE"
            : t.kind === "bedside_manner" ? "TACTIC: EACH TURN, THE MOST HURT ALLY BESIDE IT HEALS " + _equipPct(t.share)
            : t.kind === "slow_release" ? "TACTIC: WHEN IT PUTS POISONED ON AN ENEMY, IT LASTS " + _equipTurns(t.turns) + " LONGER"
            : t.kind === "shared_remedy" ? "TACTIC: WHEN IT HEALS, ALLIES BESIDE IT HEAL " + (t.share === 0.5 ? "HALF" : _equipPct(t.share)) + " AS MUCH" : ""; }
    if (fx && fx.opportunity) return "OPPORTUNITY: +" + _equipPct(fx.opportunity) + " ON A HIT FOR EACH WEAKNESS IT EXPLOITS: AN ELEMENT MATCH-UP, A RACE WEAK TO ITS TYPE, A RACE WEAK TO ELEMENTAL, A STUNNED OR SLEEPING TARGET";
    const p = fx && fx.proc; if (!p) return "";
    if (p.kind === "attuned") return _equipPct(p.chance) + " PER HIT: ITS OWN ELEMENT'S STATUS (FIRE BURNING, TOXIC POISONED, ELECTRIC GLITCHED, ICE SLOWED, FLUX A SIPHON, CORE A PUSH, GROUND SLOWED, WATER SOAKED, BLOOM A BIG MEND)";
    const st = _equipStatusText(p);
    return st ? _equipPct(p.chance) + " PER HIT: " + st : "";
}
// THE BATTLE EFFECTS (the card audit of 2026-12-21; docs/EQUIP-CARDS-REWORK.md's approved rows and the owner's answers): a card's `battle` ({ kind, ...its numbers }), worn and fitting (equipBattle), acts in a
// card battle only (the owner, 2026-12-05: "Card battles only"), each where the battle already calls the cards (js/cardbattle.js THE EQUIP CARDS IN A BATTLE). Its words, from its numbers:
//   speed        { tie } wins ties against an equal speed in the round's order; { tier } moves it up that many tiers (SLOW, NORMAL, FAST; past FAST, before every FAST one)
//   cost         { sec, ult }: its Secondary, its Ultimate, that much energy less (never under 0)
//   battery      { n }: it starts every battle with n energy of its element on it          scavenger { n }: an enemy it defeats gives it n energy of its element
//   hover        its MOVE passes over others (it stops on a free hex)                       target_lock { bonus }: more to an enemy it hit last round
//   isolated     { bonus }: more to an enemy with no other enemy beside it                  burst: once a battle, after its basic attack, it attacks again at once
//   ride         once a battle, its MOVE used, it gets another MOVE                         crash { share }: a push it makes stopped by a creature or a wall: that share of its basic hit, Crushing, to both
//   riposte      a hit it blocks: its basic hit back at the striker, once a turn            dynamo { n }: n energy of its element as each of its turns begins
//   split        { share }: its basic hit also strikes one more enemy beside its target, for that share
function _equipHexes(n) { return n + (n === 1 ? " HEX" : " HEXES"); }
function equipBattleText(b) {
    if (!b) return "";
    const en = n => n + " ENERGY";
    switch (b.kind) {
    case "speed": return b.tier > 0 ? "ACTS EARLIER: " + (b.tier === 1 ? "ONE SPEED TIER UP" : b.tier + " SPEED TIERS UP") + " IN THE ROUND'S ORDER (SLOW TO NORMAL TO FAST)" : "ACTS EARLIER: WINS TIES AGAINST AN EQUAL SPEED IN THE ROUND'S ORDER";
    case "cost": return b.sec > 0 && b.ult > 0 ? "ITS SECONDARY AND ITS ULTIMATE EACH COST " + en(b.sec) + " LESS" : b.sec > 0 ? "ITS SECONDARY COSTS " + en(b.sec) + " LESS (NEVER UNDER 0)" : "ITS ULTIMATE COSTS " + en(b.ult) + " LESS";
    case "battery": return "BATTERY: IT STARTS EVERY BATTLE WITH " + en(b.n) + " OF ITS ELEMENT ON IT";
    case "scavenger": return "SCAVENGER: AN ENEMY IT DEFEATS GIVES IT " + en(b.n) + " OF ITS ELEMENT";
    case "hover": return "HOVER: ITS MOVE CAN PASS OVER OTHERS (IT STOPS ON A FREE HEX)";
    case "target_lock": return "TARGET LOCK: +" + _equipPct(b.bonus) + " DAMAGE TO AN ENEMY IT HIT LAST ROUND";
    case "isolated": return "+" + _equipPct(b.bonus) + " DAMAGE TO AN ENEMY WITH NO OTHER ENEMY BESIDE IT";
    case "burst": return "BURST: ONCE A BATTLE, AFTER ITS BASIC ATTACK, IT ATTACKS AGAIN AT ONCE";
    case "ride": return "CURRENT RIDER: ONCE A BATTLE, WHEN IT HAS USED ITS MOVE, IT GETS ANOTHER MOVE";
    case "crash": return "CRASHING WAVE: AN ENEMY IT PUSHES INTO ANOTHER CREATURE OR A WALL TAKES " + (b.share === 0.5 ? "HALF" : _equipPct(b.share) + " OF") + " ITS BASIC HIT AS CRUSHING, AND SO DOES AN ENEMY IT HIT";
    case "riposte": return "RIPOSTE: WHEN IT BLOCKS A HIT, IT STRIKES BACK WITH ITS BASIC HIT, ONCE A TURN";
    case "dynamo": return "DYNAMO: AS EACH OF ITS TURNS BEGINS, IT GAINS " + en(b.n) + " OF ITS ELEMENT";
    case "pickup": return "SPECIAL PICKUP: ITS BASIC HIT PULLS THE ENEMY " + _equipHexes(b.hexes) + " CLOSER";
    case "split": return "SPLIT BOLT: ITS BASIC HIT ALSO STRIKES ONE MORE ENEMY BESIDE ITS TARGET, FOR " + (b.share === 0.5 ? "HALF" : _equipPct(b.share));
    }
    return "";
}
function _equipBattleShort(b) {
    if (!b) return "";
    switch (b.kind) {
    case "speed": return b.tier > 0 ? "ACTS EARLIER: +1 SPEED TIER" : "ACTS EARLIER: WINS TIES";
    case "cost": return b.sec > 0 && b.ult > 0 ? "SECONDARY, ULTIMATE −1 ENERGY" : b.sec > 0 ? "SECONDARY −" + b.sec + " ENERGY" : "ULTIMATE −" + b.ult + " ENERGY";
    case "battery": return "STARTS WITH " + b.n + " ENERGY";
    case "scavenger": return "A KILL: +" + b.n + " ENERGY";
    case "hover": return "ITS MOVE PASSES OVER OTHERS";
    case "target_lock": return "+" + _equipPct(b.bonus) + " TO LAST ROUND'S TARGET";
    case "isolated": return "+" + _equipPct(b.bonus) + " TO A LONE ENEMY";
    case "burst": return "ONCE: ATTACKS TWICE";
    case "ride": return "ONCE: A SECOND MOVE";
    case "crash": return "PUSHED INTO SOMETHING: CRUSHED";
    case "riposte": return "BLOCK: STRIKES BACK";
    case "dynamo": return "+" + b.n + " ENERGY EACH TURN";
    case "pickup": return "ITS BASIC HIT PULLS " + _equipHexes(b.hexes);
    case "split": return "ITS BASIC HIT SPLITS";
    }
    return "";
}
EQUIP_PACK1.forEach(([id, name, element, rarity, fx]) => { EQUIP_CARDS[id] = Object.assign({ id, name, kind: "element", match: element, rarity, text: equipEffectText(fx), pack: "pack1" }, fx); });
for (const id of ["speed_trial", "prototype_x"]) EQUIP_CARDS[id].text = equipEffectText(EQUIP_CARDS[id]);   // (THE CARD AUDIT: the speed cards' words)
// WATER'S TWO (docs/EQUIP-CARDS-REWORK.md §3.4, the owner's picks, 2026-12-05: CURRENT RIDER and CRASHING WAVE; built 2026-12-21): element cards of WATER, dealt and sold once water is in the
// game (equipWardReady, as its ward's). The tiers and CRASHING WAVE's half a basic hit are the agent's, PROVISIONAL.
[   ["current_rider", "CURRENT RIDER", "water", "unrefined", { battle: { kind: "ride" } }],
    ["crashing_wave", "CRASHING WAVE", "water", "refined",   { battle: { kind: "crash", share: 0.5 } }],
    ["special_pickup", "SPECIAL PICKUP", "flux", "precision", { battle: { kind: "pickup", hexes: 1 } }],   // (FLUX's, ELSEWHERE's gear: the owner, 2026-12-29, js/gearpieces.js)
].forEach(([id, name, element, rarity, fx]) => { EQUIP_CARDS[id] = Object.assign({ id, name, kind: "element", match: element, rarity, text: equipEffectText(fx), pack: "pack1" }, fx); });
// THE WARDS, the resistance cards (build 2026-11-17ju; the owner, 2026-12-11: "there should be equip cards that grant resistances to different elements"; asked, "One per element", "×0.7, stacks",
// and of where they come from, "Both": in the packs, and a Circuit challenger's prize, the ward of its own element, docs/WARD-CARDS.md). A new kind, "ward": ANY follower wears one, whatever its
// element, class or form (a fire ward is for an ice follower as much as a fire one); `match` is the element it resists. The ELEMENT'S PART of a hit of that element on its wearer is ×DMG_RESIST
// (js/damage.js dmgApply, the game's own resistance, ×0.7), on top of the wheel (an ice follower hit by fire: ×1.75 × 0.7 ≈ ×1.2), in a card battle and in real time alike; its word is the
// game's (FIRE RESIST). Two wards of different elements on one follower each count; one card cannot be worn twice. Dealt by Pack 1 with its element cards, at Refined; an element nothing in the
// game is yet (WATER, GROUND and ROCK: `unfound`, js/config.js ELEMENTS) has its ward dealt and sold only once something is of it (equipWardReady), and BLOOM's, as BLOOM's cards are (equipBloomReady). THE AGENT'S,
// PROVISIONAL: the names, the rarity, the symbol.
const EQUIP_WARDS = [
    ["ward_fire",     "HEAT SHIELD",     "fire"],
    ["ward_electric", "GROUNDING STRAP", "electric"],
    ["ward_ice",      "INSULATED HIDE",  "ice"],
    ["ward_flux",     "PHASE ANCHOR",    "flux"],
    ["ward_core",     "SHOCK PADDING",   "core"],
    ["ward_toxic",    "FILTER MASK",     "toxic"],
    ["ward_blossom",  "WEED BARRIER",    "blossom"],
    ["ward_water",    "SEALANT COAT",    "water"],
    ["ward_ground",   "RUBBLE GUARD",    "ground"],   // (GROUND, its stage 4, docs/GROUND-LINE.md §5.8: the owner, 2026-12-12, "GROUND: yes, a ward"; its name the agent's, PROVISIONAL)
    ["ward_metal",    "CHAINMAIL LINER", "metal"],   // (METAL, docs/METAL-LINE.md §6: the owner, 2026-12-27, "METAL's own cards"; its name the agent's, PROVISIONAL)
    ["ward_rock",     "ROCKFALL NET",    "rock"],   // (ROCK, docs/ROCK-LINE.md §7: the owner, 2026-12-26, "Just put all the cards in there"; its name the agent's, PROVISIONAL)
];
const EQUIP_WARD = { rarity: "refined" };
function _equipWardCut() { return 1 - (typeof DMG_RESIST === "number" ? DMG_RESIST : 0.7); }   // (the share a ward takes off: js/damage.js is read after this file, so it is asked when the words are)
function equipWardText(el) { const L = _equipElementLabel(el); return "RESISTS " + L + ": THE " + L + " PART OF A HIT ON IT DOES " + _equipPct(_equipWardCut()) + " LESS"; }
EQUIP_WARDS.forEach(([id, name, el]) => { EQUIP_CARDS[id] = { id, name, kind: "ward", match: el, ward: el, rarity: EQUIP_WARD.rarity, pack: "pack1" }; Object.defineProperty(EQUIP_CARDS[id], "text", { get: () => equipWardText(el), enumerable: true, configurable: true }); });
// is the ward's element in the game yet (not WATER while nothing is of it)? Every other card: true
function equipWardReady(c) { if (!c || (c.kind !== "ward" && c.kind !== "element")) return true; const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === c.match) : null; if (c.kind === "element" && (!e || !e.unfound)) return true; return !!e && !e.none && (!e.unfound || (typeof elementCardsFoundBy === "function" && elementCardsFoundBy(e))); }   // (and an ELEMENT card of an element not in the game yet, WATER's two: 2026-12-21)   // (GROUND's once a save has had GROUND: js/config.js, its stage 5)
// the multiplier a follower's wards put on the element's part of a hit of element `el` on it: DMG_RESIST for each ward of that element it wears that fits (one card a follower: so one), else 1
function equipWardMult(f, el) {
    const c = f && f.cards; if (!el || !Array.isArray(c) || f.isFollower !== true) return 1;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id); if (card && card.kind === "ward" && card.ward === el && !equipFit(f, card)) return typeof DMG_RESIST === "number" ? DMG_RESIST : 0.7; }
    return 1;
}
// EACH ELEMENT'S OWN STATUS: the one Pack 1's Precision card of that element sets, with its numbers (fire burns, toxic poisons, electric glitches, ice slows, flux siphons, core knocks back). ATTUNED CORE (Series 2) and the Prototype Mage auras set it.
const _EQUIP_ATTUNED = { fire: "cinderbrand", toxic: "mireblight", electric: "static_lock", ice: "rime_snare", flux: "siphon_field", core: "repulsor_pulse", blossom: "dewburst" };   // (BLOOM's: DEWBURST, a MEND three times as big: the owner, 2026-11-09)
// GROUND'S AND WATER'S OWN (the card audit of 2026-12-21: ATTUNED CORE did nothing for ADOBE or HYDRA STONE; "add them on the same pattern"): no Pack 1 Precision card of theirs sets one, so their
// everyday statuses (docs/GROUND-LINE.md: GROUND SLOWS; docs/WATER-LINE.md: WATER SOAKS), in turns as the others are. THE AGENT'S, PROVISIONAL: SLOWED 1 turn as RIME SNARE's, SOAKED 2 turns.
const _EQUIP_ATTUNED_OWN = { ground: { kind: "slow", cut: 0.25, turns: 1 }, water: { kind: "soak", turns: 2 } };
function _equipAttunedProc(el) { const tpl = EQUIP_CARDS[_EQUIP_ATTUNED[el]]; return tpl && tpl.proc ? tpl.proc : _EQUIP_ATTUNED_OWN[el] || null; }
const _EQUIP_STATUS_WORDS = { burn: "BURNING", poison: "POISONED", glitch: "GLITCHED", slow: "SLOWED", soak: "SOAKED", siphon: "SIPHON", knockback: "KNOCK BACK", dewburst: "DEWBURST" };
// BLOOM'S AURA (EVERBLOOM CROWN) sets no status: its extra is a MEND from the follower that hit (decided 2026-11-02, "its Prototype extra is MEND"; approved as drafted, 2026-11-09)
function _equipAuraExtraWord(el) { if (el === "blossom") return "MEND"; const tp = _equipAttunedProc(el); return tp ? _EQUIP_STATUS_WORDS[tp.kind] : ""; }
// SERIES 2 (ASKED, the "Series 2" brief, 2026-10-31): two categories of card, SPECIES CARDS (the game's `subclass` kind: Jelly, Mollusk, Elemental, Spine-legged (it was Crustacean) or Drone, a tag every evolved form has: EQUIP_FORM_SUBCLASS) and CLASS CARDS
// (the `class` kind: Brawler, Mage or Technician), no hybrid identities, over the six rarities. THE LIST IS NOT HERE YET: the archive that holds it could not be read this session (docs/OPEN-QUESTIONS.md), and no card is invented in its
// place. A Series 2 card is a row of this table, in the shape of Pack 1's rows with its kind and its match: [id, name, kind ("subclass" | "class"), match (a subclass id | brawler | sniper | camper), rarity, fx]; a row added here is dealt by
// the Series 2 pack (EQUIP_PACK2, below), worn by what it fits (equipFit: a species card by a follower of that subclass, a class card by one of that role), summed with the others (equipBonus), saved and loaded with nothing else to change.
// THE LIST (the owner, 2026-11-01: the draft docs/SERIES-2.md; "Prototype unlocks": Series 2 deals Unrefined to PROTOTYPE, the rarity it unlocks beyond Pack 1's Precision; Lustrous comes in a later update). The five species
// and the Technician, four cards each: UNREFINED +8% to one stat, REFINED +14%, PRECISION a Pack 1 status on a hit or two stats at +10%, PROTOTYPE an ABILITY (`ability`, below: equipAbilityText says what each does, and the hooks
// that make it happen are under "THE SERIES 2 ABILITIES"). Every number is here and PROPOSED (docs/SERIES-2.md), so tuning stays one edit. The Brawler's and the Mage's four were CUT in Build B (EQUIP_CUT, below): the class
// families took their place.
const EQUIP_SERIES2 = [
    ["chitin_scale",      "CHITIN SCALE",      "subclass", "spinelegged", "unrefined", { bonus: { defense: 0.08 } }],
    ["barnacle_bracer",   "BARNACLE BRACER",   "subclass", "spinelegged", "refined",   { bonus: { maxHealth: 0.14 } }],
    ["pincer_clamp",      "PINCER CLAMP",      "subclass", "spinelegged", "precision", { proc: { kind: "slow", chance: 0.15, cut: 0.30, turns: 1 } }],   // (2 s: 1 turn, since 2026-12-21)
    ["tide_shell",        "TIDE SHELL",        "subclass", "spinelegged", "prototype", { ability: { kind: "shellBlock", every: 8, turns: 3 } }],   // (IN A BATTLE, since the card audit of 2026-12-21, the rework's row: its first hit blocked, again 3 turns after a block; `every` s in real time)
    ["mantle_gel",        "MANTLE GEL",        "subclass", "mollusk",    "unrefined", { bonus: { maxHealth: 0.08 } }],
    ["nacre_pearl",       "NACRE PEARL",       "subclass", "mollusk",    "refined",   { bonus: { defense: 0.14 } }],
    ["siphon_slime",      "SIPHON SLIME",      "subclass", "mollusk",    "precision", { proc: { kind: "siphon", chance: 0.15, share: 0.12 } }],
    ["regrowth_sac",      "REGROWTH SAC",      "subclass", "mollusk",    "prototype", { ability: { kind: "regrowth", perTurn: 0.02 } }],   // (THE CARD AUDIT, 2026-12-21: it healed 0.5% a second by the real clock through a battle, your planning too; now 2% as each of its turns begins, in a battle only: THE AGENT'S, PROVISIONAL)
    ["raw_shard",         "RAW SHARD",         "subclass", "elemental",  "unrefined", { bonus: { specialAttack: 0.08 } }],
    ["focusing_prism",    "FOCUSING PRISM",    "subclass", "elemental",  "refined",   { bonus: { specialAttack: 0.14 } }],
    ["attuned_core",      "ATTUNED CORE",      "subclass", "elemental",  "precision", { proc: { kind: "attuned", chance: 0.12 } }],
    ["storm_heart",       "STORM HEART",       "subclass", "elemental",  "prototype", { ability: { kind: "nova", every: 6, radius: 1.5, share: 0.6 } }],
    // THE DRONE LADDER RE-MADE (docs/EQUIP-CARDS-REWORK.md §3.2, the owner, 2026-12-05: "A full ladder: HOVER, TARGET LOCK, HUNTER OPTICS, OVERCLOCK CHIP"; built 2026-12-21): they were attack speed
    ["servo_oil",         "SERVO OIL",         "subclass", "drone",      "unrefined", { battle: { kind: "hover" } }],
    ["gyro_stabilizer",   "GYRO STABILIZER",   "subclass", "drone",      "refined",   { battle: { kind: "target_lock", bonus: 0.15 } }],
    ["hunter_optics",     "HUNTER OPTICS",     "subclass", "drone",      "precision", { battle: { kind: "isolated", bonus: 0.20 } }],
    ["overclock_chip",    "OVERCLOCK CHIP",    "subclass", "drone",      "prototype", { battle: { kind: "burst" } }],   // (its name on screen BURST CHIP, the clash with the TEAM card OVERCLOCK: EQUIP_RENAMED, below)
    ["gel_membrane",      "GEL MEMBRANE",      "subclass", "jelly",      "unrefined", { bonus: { maxHealth: 0.08 } }],
    ["stinger_tendril",   "STINGER TENDRIL",   "subclass", "jelly",      "refined",   { bonus: { attack: 0.14 } }],
    ["nematocyst",        "NEMATOCYST",        "subclass", "jelly",      "precision", { proc: { kind: "poison", chance: 0.18, cut: 0.30, turns: 2 } }],   // (3 s: 2 turns)
    ["amorphous_body",    "AMORPHOUS BODY",    "subclass", "jelly",      "prototype", { ability: { kind: "absorb", after: 5, cut: 0.4 } }],   // (IN A BATTLE, since 2026-12-21, the rework's row: the first hit in a round after a round nothing hit it; `after` s in real time)
    // THE TECHNICIAN'S FAMILY: cooldown management (docs/UNIVERSAL-AND-PLAYER-CARDS.md: the owner, 2026-11-02, "Series 2's four Technician cards"). A battle has no cooldown (the move's RECHARGE in turns
    // comes from its own wind-up): THE CARD AUDIT, 2026-12-21, the owner: "Secondary costs 1 less", the big ones its Ultimate too. THE AGENT'S, PROVISIONAL: DOUBLE CELL (Prototype) the big one;
    // FIELD MULTITOOL keeps its +10% HP. Their ability-cooldown halves (the map abilities out of a battle) are gone with them.
    ["spare_parts_kit",   "SPARE PARTS KIT",   "class",    "camper",     "unrefined", { battle: { kind: "cost", sec: 1 } }],
    ["capacitor_bank",    "CAPACITOR BANK",    "class",    "camper",     "refined",   { battle: { kind: "cost", sec: 1 } }],
    ["field_multitool",   "FIELD MULTITOOL",   "class",    "camper",     "precision", { bonus: { maxHealth: 0.10 }, battle: { kind: "cost", sec: 1 } }],
    ["double_cell",       "DOUBLE CELL",       "class",    "camper",     "prototype", { battle: { kind: "cost", sec: 1, ult: 1 } }],
    // THE CARD ATTACKS (the owner, 2026-11-06: "Series 2, Prototype", "Only its own form"; docs/NEXT-PHASE-ROADMAP.md §12.5): a FORM card, worn only in a follower's SPECIAL ATTACK slot (its own menu,
    // equipSpecialPut), never in CARD 1 or 2. Set, it is the follower's new primary attack ("It stays the new primary attack"): it strikes when its wait is over and does nothing between (js/combat.js
    // cardAttackTry). `el` is its element (its colour and texture); the numbers are in seconds and tiles.
    ["crystal_spike_trio", "CRYSTAL SPIKE TRIO", "form",   "rotshard",   "prototype", { el: "toxic", attack: { kind: "spikeTrio", reach: 6, mult: 1.5, stun: 0.5, poison: 3, wait: 8 } }],      // "Light"
    ["seared_charge",      "SEARED CHARGE",      "form",   "quillstone", "prototype", { el: "fire",  attack: { kind: "searedCharge", reach: 3, mult: 1.5, knock: 2, wait: 8 } }],                // "Short and hard"
    ["voltage_field",      "VOLTAGE FIELD",      "form",   "staticorb",  "prototype", { el: "electric", attack: { kind: "voltageField", reach: 2, radius: 2, lasts: 5, move: 0.3, atkSpeed: 0.2, mult: 0.1, every: 0.5, wait: 14 } }],   // "Speed and attack speed"
    ["wraithfire",         "WRAITHFIRE",         "form",   "embercowl",  "prototype", { el: "fire", attack: { kind: "wraithfire", reach: 6, give: 0.25, per: 10, lasts: 4, speed: 0.12, touch: 0.15, touchEvery: 1, blast: 2, wait: 15 } }],   // "Haunt"
];
// THE CARD ATTACKS IN A CARD BATTLE (the card audit of 2026-12-21, the owner: "A third attack option": "the card adds an attack the follower can choose as its turn's action, with an energy cost;
// its basic hit and reach stay its own"): a card attack set in its SPECIAL ATTACK slot is a third attack card in the battle, beside its Basic and its Secondary (js/cardbattle.js _cbAllCards, as a
// move whose id is the card's), paid in energy by the card's rarity (EQUIP_CARD_ATK.cost), struck from where it stands with ITS CLASS'S REACH (a Brawler's and a Technician's beside the enemy, a
// Mage's its basic shot's: js/cardbattle.js _cbReach), the card's own damage and statuses in turns (equipCardAtkFire). No wait of seconds and no real-time firing in a battle (cardAttackHolds,
// cardAttackTry); in the real time's fights (the 2D fallback) it is what it was. THE AGENT'S, PROVISIONAL: the costs, no recharge (energy is its limit), each one's battle reading (below).
const EQUIP_CARD_ATK = { on: true, cost: { unrefined: 1, refined: 1, precision: 2, prototype: 2, lustrous: 2, crystalline: 2 } };
function equipCardAtkIs(id) { const c = typeof id === "string" ? EQUIP_CARDS[id] : null; return !!c && !!c.attack && c.kind === "form"; }
function equipCardAtkCost(id) { const c = equipCardAtkIs(id) ? EQUIP_CARDS[id] : null; return c ? (EQUIP_CARD_ATK.cost[c.rarity] || 2) : 0; }
const _equipT = sec => _equipTurns(Math.max(1, Math.ceil((sec || 0) / _equipTurnSec() - 1e-9))), _equipHx = n => { const k = Math.max(1, Math.ceil(n - 1e-6)); return k + (k === 1 ? " HEX" : " HEXES"); };
// what it does in a battle, in the card's words (the battle's units: turns, hexes)
function equipCardAtkSays(a) {
    if (!a) return "";
    if (a.kind === "spikeTrio") return "THREE TOXIC CRYSTAL SPIKES UNDER ONE ENEMY IN ITS REACH: " + a.mult + "× ITS ATTACK, STUNNED " + _equipT(a.stun) + ", POISONED " + _equipT(a.poison);
    if (a.kind === "searedCharge") return "A FIERY SHOULDER-CHECK INTO ONE ENEMY IN ITS REACH: " + a.mult + "× ITS ATTACK (HALF CRUSHING, HALF FIRE), PUSHED " + _equipHx(a.knock);
    if (a.kind === "voltageField") return "AN ELECTRIC FIELD " + _equipHx(a.radius) + " ROUND IT: EACH ENEMY IN IT TAKES " + (Math.round(a.mult * a.lasts / a.every * 100) / 100) + "× ITS ATTACK (ELECTRIC); YOUR FOLLOWERS IN IT MOVE FASTER AND WIN TIES IN THE ROUND'S ORDER FOR " + _equipT(a.lasts);
    if (a.kind === "wraithfire") return "IT GIVES " + Math.round(a.give * 100) + "% OF ITS HP TO A GHOST OF FIRE: ITS POWER (THE HP GIVEN × ITS ATTACK ÷ " + a.per + ") TOUCHES ONE ENEMY IN ITS REACH FOR " + Math.round(a.touch * 100) + "%, AND THE REST EXPLODES ON EVERY ENEMY WITHIN " + _equipHx(a.blast) + " OF IT";
    return "";
}
// what a card attack does, in the card's words, made from its numbers (since 2026-12-21 the card battle's, the game's fights; the real time's below as they were, for the 2D fallback)
function equipAttackText(a) {
    if (!a) return "";
    if (EQUIP_CARD_ATK.on) { const c = Object.values(EQUIP_CARDS).find(x => x && x.attack === a), n = c ? EQUIP_CARD_ATK.cost[c.rarity] || 2 : 2; return "A THIRD ATTACK IN A CARD BATTLE, " + n + " ENERGY, WITH ITS OWN REACH: " + equipCardAtkSays(a); }
    return equipAttackTextRT(a);
}
function equipAttackTextRT(a) {
    if (!a) return "";
    const sec = n => (Math.round(n * 10) / 10) + (n === 1 ? " SECOND" : " SECONDS"), tiles = n => n + (n === 1 ? " TILE" : " TILES"), tail = (a.lasts ? " · THEN " + sec(a.wait) + " TO WAIT" : " · READY AGAIN EVERY " + sec(a.wait)) + " · ITS PRIMARY ATTACK WHILE SET";
    if (a.kind === "spikeTrio") return "THREE TOXIC CRYSTAL SPIKES ERUPT UNDER ONE ENEMY WITHIN " + tiles(a.reach) + ": " + a.mult + "× ITS ATTACK, STUNNED " + sec(a.stun) + ", POISONED " + sec(a.poison) + tail;
    if (a.kind === "voltageField") return "AN ELECTRIC FIELD " + tiles(a.radius) + " ROUND IT FOR " + sec(a.lasts) + ": FOLLOWERS IN IT MOVE +" + Math.round(a.move * 100) + "% FASTER AND ATTACK +" + Math.round(a.atkSpeed * 100) + "% FASTER; ENEMIES IN IT TAKE " + a.mult + "× ITS ATTACK EVERY " + sec(a.every) + tail;
    if (a.kind === "wraithfire") return "IT GIVES " + Math.round(a.give * 100) + "% OF ITS HP AND BECOMES A GHOST FOR " + sec(a.lasts) + ": ITS POWER IS THE HP GIVEN × ITS ATTACK ÷ " + a.per + "; EACH ENEMY IT TOUCHES (AT MOST ONCE A SECOND) TAKES " + Math.round(a.touch * 100) + "% OF IT (FIRE); THE REST EXPLODES " + tiles(a.blast) + " ROUND AT THE END, AND IT IS BACK WHERE IT BEGAN" + tail;
    if (a.kind === "searedCharge") return "A FIERY SHOULDER-CHECK INTO AN ENEMY WITHIN " + tiles(a.reach) + ": " + a.mult + "× ITS ATTACK (HALF CRUSHING, HALF FIRE), KNOCKED BACK " + tiles(a.knock) + tail;
    return "";
}
// what an ability does, in the card's words, made from its numbers
function equipAbilityText(a) {
    if (!a) return "";
    const sec = n => (Math.round(n * 10) / 10) + (n === 1 ? " SECOND" : " SECONDS"), tiles = n => n + (n === 1 ? " TILE" : " TILES");
    if (a.kind === "shellBlock") return a.turns > 0 ? "SHELL BLOCK: THE FIRST HIT IT TAKES IN A BATTLE IS BLOCKED WHOLE; READY AGAIN " + _equipTurns(a.turns) + " AFTER A BLOCK" : "SHELL BLOCK: THE NEXT HIT IT TAKES IS BLOCKED; READY AGAIN " + sec(a.every) + " AFTER A BLOCK";
    if (a.kind === "regrowth") return a.perTurn > 0 ? "REGROWTH: AS EACH OF ITS TURNS IN A BATTLE BEGINS, IT REGAINS " + _equipPct(a.perTurn) + " OF ITS MAXIMUM HP" : "REGROWTH: REGAINS " + _equipPct(a.perSecond) + " OF ITS MAXIMUM HP EVERY SECOND";
    if (a.kind === "nova") return "NOVA: EVERY " + a.every + "TH HIT BURSTS ON EVERY ENEMY WITHIN " + tiles(a.radius) + " OF ITS TARGET FOR " + _equipPct(a.share) + " OF ITS SPECIAL ATTACK";
    if (a.kind === "overclock") return "OVERCLOCK: EVERY " + sec(a.every) + ", +" + _equipPct(a.attackSpeed) + " ATTACK SPEED FOR " + sec(a.lasts);
    if (a.kind === "absorb") return "ABSORB: THE FIRST HIT ON IT IN A ROUND AFTER A ROUND IN WHICH NOTHING HIT IT DOES " + _equipPct(a.cut) + " LESS";
    if (a.kind === "cleave") return "CLEAVE: ITS HITS ALSO STRIKE EVERY OTHER ENEMY WITHIN " + tiles(a.radius) + " FOR " + _equipPct(a.share);
    if (a.kind === "chain") return "CHAIN: EACH HIT JUMPS TO ONE MORE ENEMY WITHIN " + tiles(a.radius) + " FOR " + _equipPct(a.share);
    if (a.kind === "doubleCharge") return "DOUBLE CHARGE: ITS ABILITY HOLDS TWO CHARGES";
    return "";
}
EQUIP_SERIES2.forEach(([id, name, kind, match, rarity, fx]) => { EQUIP_CARDS[id] = Object.assign({ id, name, kind, match, rarity, text: equipEffectText(fx), pack: "series2" }, fx); });
// THE TECHNICIAN'S AND THE MAGE'S CLASS CARDS (docs/EQUIP-CARDS-REWORK.md §3.6, the owner's picks, 2026-12-05: RIPOSTE; DYNAMO, SPLIT BOLT, LEY LINE; built 2026-12-21). CLASS cards dealt by Series 2.
// LEY LINE's "6 energy, not 7" was written when every Ultimate cost 7: now each form's is its own (js/cardbattle.js ENERGY_COSTS), so 1 less. THE AGENT'S, PROVISIONAL: the tiers, the readings.
[   ["riposte",    "RIPOSTE",    "camper", "precision", { battle: { kind: "riposte" } }],
    ["dynamo",     "DYNAMO",     "sniper", "unrefined", { battle: { kind: "dynamo", n: 1 } }],
    ["split_bolt", "SPLIT BOLT", "sniper", "refined",   { battle: { kind: "split", share: 0.5 } }],
    ["ley_line",   "LEY LINE",   "sniper", "precision", { battle: { kind: "cost", ult: 1 } }],
].forEach(([id, name, match, rarity, fx]) => { EQUIP_CARDS[id] = Object.assign({ id, name, kind: "class", match, rarity, text: equipEffectText(fx), pack: "series2" }, fx); });
// THE CLASS CARD FAMILIES (Build B, 2026-11-02c; docs/UNIVERSAL-AND-PLAYER-CARDS.md section 2, the owner, 2026-11-02: "mages get aura cards, and the brawlers get opportunity bonuses ... and then technicians get cool down management").
// Each is a CLASS card, dealt by Series 2. The names are the owner's approval of the agent's draft ("Approve all 21"). Every number is in these two tables.
//   MAGE AURAS   six elements × Refined, Precision, Prototype. A Mage of the aura's element wears it (equipFit); every follower within EQUIP_AURA.reach tiles of it AND IN ITS ROOM (the owner, 2026-11-02: "It shouldn't be displayed
//                or affected in other rooms"), the Mage included, and the Mutator's clone, gets `aura.attack` more ATK (equipBonus; the clone's hits: js/helpers.js applyDamage). At Prototype, each hit of one of them has
//                `aura.status` chance (10%: the owner raised the first guess of 5%, 2026-11-02) to set the element's own status (_EQUIP_ATTUNED, with its Pack 1 numbers: equipOnHit). Different auras stack; THE SAME AURA (the same card) counts once, even from two Mages. Who is in reach is worked out on the card tick (_equipAuraTick); the look is equipAuraDraw.
//   OPPORTUNITY  a Brawler's: each OPENING a hit meets adds `opportunity` to the whole hit (js/damage.js dmgApply, through equipOpportunity): an element match-up, a race weak to the hit's physical type, a race weak to Elemental,
//                a stunned or sleeping target. A hit that meets none is unchanged.
const EQUIP_AURA = { reach: 4 };   // tiles from the Mage (the owner, 2026-11-02)
const EQUIP_AURAS = [
    ["kindling_band",    "KINDLING BAND",    "fire",     "refined",   { aura: { attack: 0.05 } }],
    ["hearth_sigil",     "HEARTH SIGIL",     "fire",     "precision", { aura: { attack: 0.075 } }],
    ["inferno_crown",    "INFERNO CROWN",    "fire",     "prototype", { aura: { attack: 0.10, status: 0.10 } }],
    ["spore_band",       "SPORE BAND",       "toxic",    "refined",   { aura: { attack: 0.05 } }],
    ["miasma_sigil",     "MIASMA SIGIL",     "toxic",    "precision", { aura: { attack: 0.075 } }],
    ["pestilence_crown", "PESTILENCE CROWN", "toxic",    "prototype", { aura: { attack: 0.10, status: 0.10 } }],
    ["ionic_band",       "IONIC BAND",       "electric", "refined",   { aura: { attack: 0.05 } }],
    ["voltaic_sigil",    "VOLTAIC SIGIL",    "electric", "precision", { aura: { attack: 0.075 } }],
    ["tempest_crown",    "TEMPEST CROWN",    "electric", "prototype", { aura: { attack: 0.10, status: 0.10 } }],
    ["chill_band",       "CHILL BAND",       "ice",      "refined",   { aura: { attack: 0.05 } }],
    ["glacial_sigil",    "GLACIAL SIGIL",    "ice",      "precision", { aura: { attack: 0.075 } }],
    ["winter_crown",     "WINTER CROWN",     "ice",      "prototype", { aura: { attack: 0.10, status: 0.10 } }],
    ["phase_band",       "PHASE BAND",       "flux",     "refined",   { aura: { attack: 0.05 } }],
    ["warp_sigil",       "WARP SIGIL",       "flux",     "precision", { aura: { attack: 0.075 } }],
    ["eclipse_crown",    "ECLIPSE CROWN",    "flux",     "prototype", { aura: { attack: 0.10, status: 0.10 } }],
    ["lodestone_band",   "LODESTONE BAND",   "core",     "refined",   { aura: { attack: 0.05 } }],
    ["keystone_sigil",   "KEYSTONE SIGIL",   "core",     "precision", { aura: { attack: 0.075 } }],
    ["monolith_crown",   "MONOLITH CROWN",   "core",     "prototype", { aura: { attack: 0.10, status: 0.10 } }],
    // BLOOM's (build 2026-11-09a; the owner, 2026-11-09: "Approve as drafted"): its Prototype extra a MEND, not a status (_equipAuraExtraWord, equipOnHit); dealt only once the purification module has run
    ["thorn_band",       "THORN BAND",       "blossom",  "refined",   { aura: { attack: 0.05 } }],
    ["petal_sigil",      "PETAL SIGIL",      "blossom",  "precision", { aura: { attack: 0.075 } }],
    ["everbloom_crown",  "EVERBLOOM CROWN",  "blossom",  "prototype", { aura: { attack: 0.10, status: 0.10 } }],
];
const EQUIP_OPPORTUNITY = [
    ["pressure_spur",    "PRESSURE SPUR",    "refined",   { opportunity: 0.20 }],
    ["faultline_talon",  "FAULTLINE TALON",  "precision", { opportunity: 0.30 }],
    ["rupture_fang",     "RUPTURE FANG",     "prototype", { opportunity: 0.40 }],
];
EQUIP_AURAS.forEach(([id, name, el, rarity, fx]) => { fx.aura.el = el; EQUIP_CARDS[id] = Object.assign({ id, name, kind: "class", match: "sniper", rarity, text: equipEffectText(fx), pack: "series2" }, fx); });
// THE TACTIC CARDS (build 2026-11-17ew; the owner, 2026-11-28: "card effects from equipment cards that will boost certain types of gameplay. Like [...] if it successfully blocks, it can do damage back to
// the enemy"; 2026-11-29, of three homes offered for them: "let's go with number one", a new family of cards found in packs alongside the others; docs/DEALT-CARDS.md §4.4). A new kind, "tactic": ANY
// follower wears one, whatever its element, class or form. Each pays off a way of playing; the first three pay off BLOCKING (a block in a card battle, and a TANK's block in real time: js/npc.js):
//   thorns   { share }: a hit it blocks hurts the attacker, `share` of its attack
//   braced   { bonus }: a hit blocked, its next attack does `bonus` more
//   bulwark  { cut }: while it blocks, a follower on a hex beside it takes `cut` less from a hit (not on top of that follower's own block)
// They work where they are called (js/helpers.js applyDamage: equipTacticBlocked, equipTacticBraced, equipTacticBulwark, below). THE AGENT'S, PROVISIONAL: every number, the rarities, the words, and
// that Series 2 deals them.
// THE OLD-DEAL CARDS REWRITTEN FOR THE SHARED HAND (the owner, 2026-12-05: "Rewrite for the hand"; "The player only draws one time [...] you always get a tactic and energy card"; DEALT-CARDS.md §6.4.91;
// build 2026-11-17gw): in the Instinct game (js/decks.js decksInGame) LUCKY DRAW, SLEIGHT, STACKED DECK, SECOND WIND and FINISHER say and do their new effects (js/cardbattle.js THE STYLE CARDS ON THE
// HAND); the 2D game keeps the old.
function _eqHand() { try { return typeof decksInGame === "function" && decksInGame(); } catch (e) { return false; } }   /* (read at load in the players' one-file page, before CARD_BATTLE is made: the old words then) */
const EQUIP_TACTICS = [
    ["thorns",  "THORNS",  "refined",   { tactic: { kind: "thorns", share: 0.5 } }],
    ["braced",  "BRACED",  "refined",   { tactic: { kind: "braced", bonus: 0.5 } }],
    ["bulwark", "BULWARK", "precision", { tactic: { kind: "bulwark", cut: 0.5 } }],
    // NINE MORE (build 2026-11-17ex; the owner, 2026-11-29: "Make more"; from the lists he liked, docs/DEALT-CARDS.md §4.5). POSITION, COMBOS, RISK, MOMENTUM:
    //   flanker       { bonus }: more to an enemy that has another follower beside it on its far side from the wearer
    //   frontliner    { cut }: less from an enemy while no other follower is nearer to that enemy
    //   hit_and_run   { hexes }: a card battle: its attack done, it steps back from its target (js/cardbattle.js _cbActEnd)
    //   follow_up     { bonus }: more to an enemy another follower has hit this round (in real time: in the last 2 seconds)
    //   shatter       { bonus }: more to a slowed or stunned enemy (a freeze in a fight is a stun)
    //   berserk       { max }: more the lower its health: `max` at none left
    //   glass_cannon  { bonus, block }: more damage; its block cuts `block`, not half
    //   gambler       { low, high, chance }: each hit is `low` or (by `chance`) `high` of its damage
    //   last_stand    { under }: under that share of its health, a hit it blocks does nothing
    ["flanker",      "FLANKER",      "refined",   { tactic: { kind: "flanker", bonus: 0.3 } }],
    ["frontliner",   "FRONTLINER",   "unrefined", { tactic: { kind: "frontliner", cut: 0.2 } }],
    ["hit_and_run",  "HIT AND RUN",  "precision", { tactic: { kind: "hit_and_run", hexes: 1 } }],
    ["follow_up",    "FOLLOW-UP",    "refined",   { tactic: { kind: "follow_up", bonus: 0.25 } }],
    ["shatter",      "SHATTER",      "refined",   { tactic: { kind: "shatter", bonus: 0.4 } }],
    ["berserk",      "BERSERK",      "precision", { tactic: { kind: "berserk", max: 0.5 } }],
    ["glass_cannon", "GLASS CANNON", "precision", { tactic: { kind: "glass_cannon", bonus: 0.25, block: 0.25 } }],
    ["gambler",      "GAMBLER",      "refined",   { tactic: { kind: "gambler", low: 0.6, high: 1.6, chance: 0.5 } }],
    ["last_stand",   "LAST STAND",   "prototype", { tactic: { kind: "last_stand", under: 1 / 3 } }],
    // SPIKED PLATING (the owner, 2026-12-11, docs/CARD-SET-3-VETTING.md §8: the Notion set's ROUGH SKIN, "Make equip card like this"; "25% of every close hit"; Refined as THORNS): an enemy's blow on the
    // wearer from beside it, `share` of that blow as it landed back on the attacker, blocked or not (THORNS: half its own power, on a blocked hit only). THE AGENT'S, PROVISIONAL: "close" read as beside it
    // (js/npc.js followerNextTo), the blow as it landed; Series 2 with THORNS
    ["spiked_plating", "SPIKED PLATING", "refined", { tactic: { kind: "spiked", share: 0.25 } }],
    // NINE MORE (build 2026-11-17ey; the owner, 2026-11-29: "make more cards of every type"; docs/DEALT-CARDS.md §4.6). THE HAND, THE ULTIMATE, BLOCKERS. The hand's five act in a card battle's deal (js/cardbattle.js _cbDeckOf, _cbDeal):
    //   lucky_draw    { extra }: that many more of its class's chance cards in its deck
    //   sleight       { extra }: its hand that many cards bigger
    //   stacked_deck  {}: its first hand of a battle holds a chance card
    //   second_wind   { under }: the first time it is under that share of its health in a battle, a PERFECT BLOCK is added to its hand
    //   finisher      {}: an enemy defeated by its hit, an extra chance card in its next hand
    //   encore        { start }: its Ultimate played in a card battle, its meter starts there
    //   showstopper   { gain }: each hit it blocks adds that to its Ultimate's meter
    //   sapper        {}: its hit on a blocking enemy ends that block (the hit itself is still halved)
    //   shield_bash   { hexes }: a card battle: as it blocks, the enemies beside it are pushed
    ["lucky_draw",   "LUCKY DRAW",   "refined",   { tactic: { kind: "lucky_draw", extra: 1 } }],
    ["sleight",      "SLEIGHT",      "prototype", { tactic: { kind: "sleight", extra: 1 } }],
    ["stacked_deck", "STACKED DECK", "precision", { tactic: { kind: "stacked_deck" } }],
    ["second_wind",  "SECOND WIND",  "precision", { tactic: { kind: "second_wind", under: 1 / 3 } }],
    ["finisher",     "FINISHER",     "refined",   { tactic: { kind: "finisher" } }],
    ["encore",       "ENCORE",       "precision", { tactic: { kind: "encore", ult: 1 } }],   // (THE CARD AUDIT, 2026-12-21, the owner: "Ultimate costs less": ENCORE 1 less, SHOWSTOPPER 2 less; their meters bought nothing once energy paid for the Ultimate.
    ["showstopper",  "SHOWSTOPPER",  "refined",   { tactic: { kind: "showstopper", ult: 2 } }],   //  They were: after its Ultimate its meter at 25%; a hit it blocks +10% to its meter)
    // FULL TANK (the owner, 2026-12-25: "We can have cards where you start with energy"; of a first MOVE a hex shorter: "moving one less is not that much of a penalty"; of more damage taken: "I like that
    // idea", but "Not until it uses its old [Ultimate]. We gotta think of something else"; "While it holds energy"): `n` energy of its element on it as the battle starts; every hit on it does `hurt` more
    // for each energy on it. THE AGENT'S, PROVISIONAL: the 10%, no most, Precision, that any follower wears it
    ["full_tank",    "FULL TANK",    "precision", { tactic: { kind: "full_tank", n: 2, hurt: 0.10 } }],
    ["sapper",       "SAPPER",       "unrefined", { tactic: { kind: "sapper" } }],
    ["shield_bash",  "SHIELD BASH",  "refined",   { tactic: { kind: "shield_bash", hexes: 1 } }],
    // GEAR FOR ELSEWHERE, KELVIN+CROSS AND HONEYBANE (the owner, 2026-12-29: "Sure go ahead", then of the eighteen drafts, by question box: "Keep all 10", "Keep all 5", "Keep all 3"; docs/CARD-REDESIGN.md
    // §5.3), so each has three to offer at every level of its challenges (js/gear.js). Anyone wears them; the eighteenth, FLUX's SPECIAL PICKUP, is with the element cards above. What each does: js/gearpieces.js
    ["long_stride",      "LONG STRIDE",      "unrefined", { tactic: { kind: "long_stride", hexes: 1 } }],
    ["sure_footing",     "SURE FOOTING",     "unrefined", { tactic: { kind: "sure_footing" } }],
    ["relay",            "RELAY",            "refined",   { tactic: { kind: "relay", hexes: 1 } }],
    ["running_start",    "RUNNING START",    "refined",   { tactic: { kind: "running_start", bonus: 0.25 } }],
    ["hard_to_find",     "HARD TO FIND",     "precision", { tactic: { kind: "hard_to_find", miss: 0.20 } }],
    ["return_receipt",   "RETURN RECEIPT",   "precision", { tactic: { kind: "return_receipt" } }],
    ["bodyguard",        "BODYGUARD",        "prototype", { tactic: { kind: "bodyguard" } }],
    ["return_to_sender", "RETURN TO SENDER", "prototype", { tactic: { kind: "return_to_sender" } }],
    ["no_show",          "NO SHOW",          "lustrous",  { tactic: { kind: "no_show" } }],
    ["level_sight",      "LEVEL SIGHT",      "unrefined", { tactic: { kind: "level_sight", hit: 0.10 } }],
    ["patient_hunter",   "PATIENT HUNTER",   "refined",   { tactic: { kind: "patient_hunter", bonus: 0.30 } }],
    ["reach",            "REACH",            "precision", { tactic: { kind: "reach", hexes: 1 } }],
    ["chorus",           "CHORUS",           "prototype", { tactic: { kind: "chorus", bonus: 0.50 } }],
    ["one_shot",         "ONE SHOT",         "lustrous",  { tactic: { kind: "one_shot", bonus: 0.50 } }],
    ["bedside_manner",   "BEDSIDE MANNER",   "refined",   { tactic: { kind: "bedside_manner", share: 0.03 } }],
    ["slow_release",     "SLOW RELEASE",     "precision", { tactic: { kind: "slow_release", turns: 1 } }],
    ["shared_remedy",    "SHARED REMEDY",    "prototype", { tactic: { kind: "shared_remedy", share: 0.5 } }],
];
EQUIP_TACTICS.forEach(([id, name, rarity, fx]) => { EQUIP_CARDS[id] = Object.assign({ id, name, kind: "tactic", match: null, rarity, pack: "series2" }, fx); Object.defineProperty(EQUIP_CARDS[id], "text", { get: () => equipEffectText(fx), enumerable: true, configurable: true }); });   // (its words read when shown: the Instinct game's for the STYLE cards on the hand, js/cardbattle.js)
EQUIP_OPPORTUNITY.forEach(([id, name, rarity, fx]) => { EQUIP_CARDS[id] = Object.assign({ id, name, kind: "class", match: "brawler", rarity, text: equipEffectText(fx), pack: "series2" }, fx); });
// NAMES THAT CLASHED (the card audit of 2026-12-21, the owner: "Rename the older ones": the deck cards keep their names, CAPACITOR, OVERCLOCK, SHATTER; the equip cards and the cube's options get
// new ones, "the agent proposes, the owner approves"). On screen only: the ids, and so every save, are as they were. THE AGENT'S, PROVISIONAL, for the owner: the equip SHATTER is PILE ON, OVERCLOCK
// CHIP is BURST CHIP (its effect a second attack since the drone ladder was re-made); the cube's CAPACITOR and GROUND: js/cubeoptions.js.
const EQUIP_RENAMED = { shatter: { was: "SHATTER", name: "PILE ON" }, overclock_chip: { was: "OVERCLOCK CHIP", name: "BURST CHIP" } };
for (const id in EQUIP_RENAMED) if (EQUIP_CARDS[id]) EQUIP_CARDS[id].name = EQUIP_RENAMED[id].name;
// THE PLAYER CARDS (the following update's Part 1; docs/UNIVERSAL-AND-PLAYER-CARDS.md section 2, "The 18 kits": drafted, then approved by the owner 2026-11-02, "Approve as drafted"). Each is a ROLE: while it is worn and AWAKE (the player is
// its class: equipPlayerRole, below) it turns that class into an elemental role. A row: [id, name, class (js/classes.js CLASSES: the class it is for, its `match`), element (the role's), kit]. Every one is PROTOTYPE and is
// SERIES 2's (the owner, 2026-11-02: Series 2 deals them at Prototype), so like every Series 2 card it is found before it can be kept for good (equipUnlockWhyNot). Series 2 deals them since all eighteen are in (Part 1d:
// "All 18 together"), and Side Quest sells each quest line's three after its quest, ◆1,000 each, kept for good (js/sidequest.js). What a kit does is js/playercards.js; EVERY NUMBER IS HERE, and the words on each card are
// made from it (equipPlayerKitText). Built: all eighteen (Parts 1a to 1c).
//   (every kit)  its class's hits take the role's ELEMENT, for the element triangle only (docs/COMBAT.md §7.9; the owner: "The role's element"): no SP.ATK, no elemental share. Since build 2026-11-17at
//                (the owner, 2026-11-20: the only personal weapon is the Gunslinger's machine gun) those hits are the Gunslinger's ROUNDS and the Mutator's CLONE'S BITES; the Technomancer has no hit of
//                its own (its punch and arc went: only ARC WARDEN's zap takes its element), and the Mutator's lash went
//   status       true: EVERY hit sets the role element's own status with Pack 1's Precision numbers (_EQUIP_ATTUNED, as the Prototype auras use them): fire burns, toxic weakens (the game's POISON), ice slows, core knocks back
//   jump         { radius, share }: each shot jumps on to the nearest other creature within `radius` tiles, for `share` of its damage (the numbers of the Technomancer arc's jump, when there was an arc)
//   freeze       { frames, again }: a hit on a creature ALREADY slowed freezes it, a stun of `frames` (the Frost Maw's bite: js/evolution.js MAW_STUN), and not again on that creature for `again` frames (new, approved)
//   slower       the share of the gun's rate of fire taken off (new, approved): its wait between shots is divided by (1 − slower)
//   pull         the push of a knockback, reversed: the creature hit is pulled toward you (js/helpers.js vortexPullImmune: a beetle or a boss is not)
//   (sentries and repair were FORGEMASTER's, the turrets' rounds' status and their repairs' time: gone with the turrets on 2026-12-11)
//   relays       { radius }: every ONLINE relay sets the role element's status on every creature within `radius` tiles of it, on every card tick while it stays (the sleeping potion's area: js/potion.js POTION.radius)
//   lamp         { every }: while your lamp is overcharged (a POWER CELL), every `every` frames every creature in its light, in sight, takes an electric zap (js/technomancer.js _tcZap: the arc's, kept
//                for this card when the arc itself went) and the role element's status
//   swap         { every }: SWAP on a squad member's card trades places with it, once in `every` frames (the technicians' ability wait: js/techabilities.js TECH_AB)
//   shield       { width, frames }: a POWER CELL also raises a PHOTONIC SHIELD in front of you (the core technician's wall: TECH_AB.shield width and life)
//   pool         true: on every heal beat of your serum's pool (js/serum.js SERUM.splash.every), every creature in the pool gets the role element's status
//   freeRevive   true: a fallen follower comes back at no cost to the Crystal (js/crystalpower.js CRYSTAL_POWER.cost.follower is not drawn)
//   (bite, preserve, splice, tank and biteMend were the Mutator's clone's, gone with it on 2026-12-11: its bites' status, preserved at once, its last kill's element, tougher and slower, its bites that mend)
const EQUIP_PLAYER_CARDS = [
    ["incendiary_gunner", "INCENDIARY GUNNER", "gunslinger", "fire",     { status: true }],
    ["blight_shooter",    "BLIGHT SHOOTER",    "gunslinger", "toxic",    { status: true }],
    ["arc_slinger",       "ARC SLINGER",       "gunslinger", "electric", { jump: { radius: 2.6, share: 0.6 } }],
    ["cryo_marksman",     "CRYO MARKSMAN",     "gunslinger", "ice",      { status: true, freeze: { frames: 75, again: 300 }, slower: 0.2 }],
    ["rift_runner",       "RIFT RUNNER",       "gunslinger", "flux",     { pull: 0.22 }],
    ["breach_gunner",     "BREACH GUNNER",     "gunslinger", "core",     { status: true }],
    // THE TECHNOMANCER'S SIX (the following update's Part 1b): the kit (its punch and its arc, which took the role's element, went in build 2026-11-17at)
    ["forgemaster",       "FORGEMASTER",       "technomancer", "fire",     {}],   // (its turrets' kit went with them, 2026-12-11: NOTHING FOR NOW, OPEN)
    ["smog_engineer",     "SMOG ENGINEER",     "technomancer", "toxic",    { relays: { radius: 3 } }],
    ["arc_warden",        "ARC WARDEN",        "technomancer", "electric", { lamp: { every: 120 } }],
    ["cryo_tech",         "CRYO TECH",         "technomancer", "ice",      { relays: { radius: 3 } }],
    ["gravity_engineer",  "GRAVITY ENGINEER",  "technomancer", "flux",     { swap: { every: 3600 } }],
    ["bulwark_engineer",  "BULWARK ENGINEER",  "technomancer", "core",     { shield: { width: 3, frames: 1200 } }],
    // THE MUTATOR'S (the following update's Part 1c; six till 2026-12-11): the kit (its lash went in build 2026-11-17at; its clone, and what the kits gave it, on 2026-12-11). SPARK GENETICIST (electric),
    // SPLICER (flux) and CORE SHAPER (core), left with nothing by the clone, were RETIRED the same day (the owner: "Remove all of these"): EQUIP_RETIRED, below
    ["ash_surgeon",       "ASH SURGEON",       "mutator",      "fire",     { pool: true }],
    ["plague_doctor",     "PLAGUE DOCTOR",     "mutator",      "toxic",    { pool: true }],
    ["cryo_geneticist",   "CRYO GENETICIST",   "mutator",      "ice",      { freeRevive: true }],
    // BLOOM'S THREE (build 2026-11-09a; the owner, 2026-11-09, of drafts: "SEED GUNNER: seedfall", "GROVE ENGINEER: relays", "HERBALIST: bites and pool"; dealt and sold only once the purification module has run).
    // BLOOM is ×1 against everything, so their worth is their kit (js/playercards.js): the numbers are the agent's, provisional.
    //   seedfall  { every, radius, frames, bite }: every `every`th round that hits plants a small SEEDFALL where it hit (THORNWHIP's: js/evolution.js seedfallBeat), `radius` tiles round for `frames`, its bite `bite` × the gun's damage
    //   grove     { radius, share, every }: every ONLINE relay mends your followers within `radius` tiles of it, `share` of their maximum health, every `every` frames
    //   poolHeal  your serum's pool heals that share more (js/serum.js)
    ["seed_gunner",       "SEED GUNNER",       "gunslinger",   "blossom",  { seedfall: { every: 5, radius: 1, frames: 120, bite: 0.2 } }],
    ["grove_engineer",    "GROVE ENGINEER",    "technomancer", "blossom",  { grove: { radius: 3, share: 0.01, every: 180 } }],
    ["herbalist",         "HERBALIST",         "mutator",      "blossom",  { poolHeal: 0.5 }],
];
// what a role does, in the card's words, made from its kit's numbers. The first words say whose hits take the role's element (rule 1): the Gunslinger's rounds. The Technomancer and the Mutator have no hit of
// their own, so their cards begin with their kit (build 2026-11-17at: its punch and arc, and the Mutator's lash, went; 2026-12-11: the Mutator's clone, whose bites took it).
const _EQUIP_KIT_HITS = { gunslinger: ["YOUR ROUNDS ARE ", "EACH SHOT"], technomancer: ["", ""], mutator: ["", ""] };
function equipPlayerKitText(cls, k) {
    const h = _EQUIP_KIT_HITS[cls]; if (!h || !k) return "";
    const sec2 = n => (Math.round(n * 100) / 100) + (n === 1 ? " SECOND" : " SECONDS"), tpl = EQUIP_CARDS[_EQUIP_ATTUNED[k.el]], st = tpl && tpl.proc ? _equipStatusText(tpl.proc) : "", out = h[0] ? [h[0] + _equipElementLabel(k.el)] : [];
    if (k.status && st) out.push("EVERY HIT: " + st);
    if (k.jump) out.push(h[1] + " JUMPS TO ONE MORE ENEMY WITHIN " + k.jump.radius + " TILES FOR " + _equipPct(k.jump.share));
    if (k.freeze) out.push("A HIT ON AN ENEMY ALREADY SLOWED FREEZES IT FOR " + sec2(k.freeze.frames / EQUIP_FPS) + ", ONCE IN " + sec2(k.freeze.again / EQUIP_FPS));
    if (k.pull > 0) out.push("EVERY HIT PULLS THE TARGET TOWARD YOU (NOT A BOSS)");
    if (k.slower > 0) out.push("YOUR GUN FIRES " + _equipPct(k.slower) + " SLOWER");
    if (k.relays && st) out.push("ENEMIES WITHIN " + k.relays.radius + " TILES OF AN ONLINE RELAY, WHILE THEY STAY: " + st);
    if (k.lamp && st) out.push("WHILE YOUR LAMP IS OVERCHARGED, EVERY " + sec2(k.lamp.every / EQUIP_FPS) + ": AN ELECTRIC ZAP ON EVERY ENEMY IN ITS LIGHT, AND " + st);
    if (k.swap) out.push("SWAP: TRADE PLACES WITH A SQUAD MEMBER FROM ITS CARD, ONCE IN " + sec2(k.swap.every / EQUIP_FPS));
    if (k.shield) out.push("A POWER CELL ALSO RAISES A PHOTONIC SHIELD IN FRONT OF YOU: " + k.shield.width + " TILES WIDE, " + sec2(k.shield.frames / EQUIP_FPS));
    if (k.pool && st) out.push("ENEMIES IN YOUR SERUM'S POOL, ON EVERY HEAL BEAT: " + st);
    if (k.freeRevive) out.push("A FALLEN FOLLOWER COMES BACK AT NO COST TO THE CRYSTAL");
    if (k.seedfall) out.push("EVERY " + k.seedfall.every + "TH SHOT THAT HITS PLANTS A SMALL SEEDFALL WHERE IT HITS, " + k.seedfall.radius + " TILE ROUND FOR " + sec2(k.seedfall.frames / EQUIP_FPS) + ": ENEMIES IN IT BITTEN, YOUR FOLLOWERS IN IT MENDED");
    if (k.grove) out.push("EVERY ONLINE RELAY MENDS YOUR FOLLOWERS WITHIN " + k.grove.radius + " TILES OF IT " + _equipPct(k.grove.share) + " OF THEIR HEALTH EVERY " + sec2(k.grove.every / EQUIP_FPS));
    if (k.poolHeal > 0) out.push("YOUR SERUM'S POOL HEALS " + _equipPct(k.poolHeal) + " MORE");
    return out.length ? out.join(" · ") : "NOTHING FOR NOW";   // (FORGEMASTER since its turrets went, 2026-12-11: open, docs/OPEN-QUESTIONS.md; SPARK GENETICIST, SPLICER and CORE SHAPER said so till they were retired that day)
}
EQUIP_PLAYER_CARDS.forEach(([id, name, cls, el, kit]) => { const k = Object.assign({ el }, kit); EQUIP_CARDS[id] = { id, name, kind: "player", match: cls, rarity: "prototype", pack: "series2", kit: k }; Object.defineProperty(EQUIP_CARDS[id], "text", { get: () => (equipPlayerLive() ? "" : "INACTIVE FOR NOW · ") + equipPlayerKitText(cls, k), enumerable: true, configurable: true }); });
// THE PLAYER CARDS REMOVED FOR NOW (the card audit of 2026-12-21, the owner: "Remove for now": "out of packs and the shop; owned ones kept but marked inactive until the cube's cards are redesigned"):
// all eighteen are real-time kits nothing in a card battle reads. While EQUIP_PLAYER_LIVE.on is false no pack deals one (equipPackPool), the card shop and Side Quest sell none (shopSinglesKeys,
// shopBuyWhyNot, js/sidequest.js sqStock), none goes into your slots (equipPlayerWhyNot), a role worn does nothing (equipPlayerRole), and each one owned is kept, its face tagged INACTIVE
// (equipKindLabel, its words). Their code and their checks stay (the tests turn it on), for when the cube's cards are redesigned.
const EQUIP_PLAYER_LIVE = { on: false };
function equipPlayerLive() { return EQUIP_PLAYER_LIVE.on === true; }
// A CARD'S SHORT TEXT (the owner, 2026-11-07: in the pop-outs where a card is put on, "use shortened text"): what it does in a few words. It is built from the same numbers as the full text, so tuning a number tunes
// both. A card whose full text is EQUIP_SHORT.max letters or fewer keeps it. Shown where a card is put on: on the cards of the roster's card picker, on the line under a roster slot, and in the HUD member card's
// lists. The CARDS screen keeps the full text. The words are the agent's (provisional).
const EQUIP_SHORT = { max: 30 };
const _EQUIP_SHORT_STAT = { attack: "ATTACK", specialAttack: "SP. ATTACK", attackSpeed: "ATTACK SPEED", defense: "DEFENSE", maxHealth: "MAX HP", damage: "DAMAGE", cooldown: "COOLDOWN" };
const _EQUIP_STATUS_VERBS = { burn: "BURNS", poison: "POISONS", glitch: "GLITCHES", slow: "SLOWS", siphon: "SIPHONS", knockback: "KNOCKS BACK", dewburst: "DEWBURSTS" };
function equipShortText(c) {
    const t = c && c.text || ""; if (t.length <= EQUIP_SHORT.max) return t;
    return _equipShort(c) || t;
}
// THE FACE'S WORDS (docs/CARD-WORDS.md; the owner, 2026-12-25: "some sort of easy to read script that works well for all cards"): what a piece of gear says on its card, in the one script every card
// is written in ("WHEN: what it does. BUT: the catch."), in the face's markup (js/cardface.js). Built from the card's own numbers, as its short text is, so tuning a number tunes the words. A card with
// none here (a Player card, off since 2026-12-21) keeps its short text. The short text above is still what the pickers' lines and the rosters say
const _EQUIP_FACE_STAT = { attack: "attack", specialAttack: "special attack", attackSpeed: "attack speed", defense: "defense", maxHealth: "max health", damage: "damage, all attacks" };
const _EQUIP_FACE_STATUS = { burn: "BURNING", poison: "POISONED", slow: "SLOWED", soak: "SOAKED", glitch: "GLITCHED" };
function equipFaceText(c) { return (c && _equipFace(c)) || equipShortText(c); }
function _equipFace(c) {
    const N = v => "{{" + v + "}}", K = w => "[[" + w + "]]", W = (w, t) => "<<" + w + ":>> " + t, pct = n => _equipPct(n), T = n => N(n + (n === 1 ? " turn" : " turns")), H = n => N(n + (n === 1 ? " hex" : " hexes"));
    const less = n => N(n) + " less", els = "of its element";
    if (c.kit) return "";
    if (c.ward) return "Takes " + N(pct(_equipWardCut())) + " less " + K(_equipElementLabel(c.ward)) + " damage.";
    const stat = b => Object.keys(b).map(k => k === "mend" ? "Its MEND heals " + N(pct(b[k])) + " more." : _EQUIP_FACE_STAT[k] ? N("+" + pct(b[k])) + " " + _EQUIP_FACE_STAT[k] + "." : "").filter(Boolean).join(" ");
    const b = c.battle;
    if (b) {
        const pre = c.bonus ? stat(c.bonus) + " " : "";
        switch (b.kind) {
        case "speed": return pre + (b.tier > 0 ? "Acts " + N("one step") + " sooner in the round." : "Wins every tie for who acts first.");
        case "cost": return pre + (b.sec > 0 && b.ult > 0 ? "Its Secondary and Ultimate each cost " + less(b.sec) + "." : b.sec > 0 ? "Its Secondary costs " + less(b.sec) + "." : "Its Ultimate costs " + less(b.ult) + ".");
        case "battery": return W("Battle start", "it has " + N(b.n) + " energy " + els + ".");
        case "scavenger": return W("Each knockout it makes", "gain " + N(b.n) + " energy " + els + ".");
        case "hover": return "Its MOVE can pass over others.";
        case "target_lock": return N("+" + pct(b.bonus)) + " damage to an enemy it hit last round.";
        case "isolated": return N("+" + pct(b.bonus)) + " damage to an enemy with no other enemy beside it.";
        case "burst": return W("Once a battle", "its basic hit strikes " + N("twice") + ".");
        case "ride": return W("Once a battle", "after its MOVE, it gets another MOVE.");
        case "crash": return W("Pushing an enemy into anything", (b.share === 0.5 ? N("half") : N(pct(b.share)) + " of") + " its basic hit, to both, Crushing.");
        case "riposte": return W("When it blocks a hit", "it hits back, once a turn.");
        case "dynamo": return W("Each turn", "gain " + N(b.n) + " energy " + els + ".");
        case "pickup": return "Its basic hit pulls the enemy " + H(b.hexes) + " closer.";
        case "split": return "Its basic hit also strikes " + N(1) + " enemy beside the target, for " + (b.share === 0.5 ? N("half") : N(pct(b.share))) + ".";
        }
        return "";
    }
    if (c.bonus) return stat(c.bonus);
    const a = c.ability;
    if (a) switch (a.kind) {
        case "shellBlock": return a.turns > 0 ? W("First hit of the battle", N("no") + " damage. Ready again " + T(a.turns) + " later.") : "";
        case "regrowth": return a.perTurn > 0 ? W("Each turn", "it heals " + N(pct(a.perTurn)) + " health.") : "";
        case "nova": return "<<Every " + N(a.every + "th") + " hit:>> also bursts on enemies near the target.";
        case "absorb": return W("After a round with no hits on it", "the next hit does " + N("\u2212" + pct(a.cut)) + ".");
        default: return "";
    }
    const k = c.attack;
    if (k) {
        if (!EQUIP_CARD_ATK.on) return ""; const w = "New attack, " + N(EQUIP_CARD_ATK.cost[c.rarity] || 2) + " energy";
        if (k.kind === "spikeTrio") return W(w, "toxic spikes under " + N(1) + " enemy.");
        if (k.kind === "searedCharge") return W(w, "a fiery charge into " + N(1) + " enemy.");
        if (k.kind === "voltageField") return W(w, "shocks every enemy within " + H(k.radius) + ".");
        if (k.kind === "wraithfire") return W(w, "a fire ghost, then a blast. <<But:>> it gives " + N(pct(k.give)) + " health.");
        return "";
    }
    if (c.opportunity) return N("+" + pct(c.opportunity)) + " damage for each weakness it hits.";
    const t = c.tactic, third = "Under " + N("a third") + " health";
    if (t) switch (t.kind) {
        case "thorns": return W("When it blocks a hit", "the attacker takes " + N(pct(t.share)) + " of its attack.");
        case "braced": return W("After it blocks a hit", "its next attack does " + N("+" + pct(t.bonus)) + " damage.");
        case "bulwark": return W("While it blocks", "allies beside it take " + N(pct(t.cut)) + " less damage.");
        case "flanker": return N("+" + pct(t.bonus)) + " damage to an enemy with an ally on its far side.";
        case "frontliner": return N(pct(t.cut)) + " less damage from an enemy it is nearest to.";
        case "hit_and_run": return W("After it attacks", "it steps back " + H(t.hexes) + ".");
        case "follow_up": return N("+" + pct(t.bonus)) + " damage to an enemy an ally hit this round.";
        case "shatter": return N("+" + pct(t.bonus)) + " damage to a [[SLOWED]] or [[STUNNED]] enemy.";
        case "berserk": return "The less health it has, the more damage: up to " + N("+" + pct(t.max)) + ".";
        case "glass_cannon": return N("+" + pct(t.bonus)) + " damage. <<But:>> its [[BLOCK]] stops only " + N(pct(t.block)) + ", not half.";
        case "gambler": return W("Each hit, by luck", N(pct(t.low)) + " or " + N(pct(t.high)) + " damage.");
        case "last_stand": return W(third, "hits it blocks do " + N("no") + " damage.");
        case "spiked": return W("Hit from up close", "the attacker takes " + N(pct(t.share)) + " of it back.");
        case "lucky_draw": return _eqHand() ? W("First turn", "draw " + N(t.extra) + " more card.") : "";
        case "sleight": return _eqHand() ? W("Each turn", "draw " + N(t.extra) + " more card. Your hand holds " + N(t.extra) + " more.") : "";
        case "stacked_deck": return _eqHand() ? "You can see the next card in your deck." : "";
        case "second_wind": return W("First time under " + N("a third") + " health", "you get a PERFECT BLOCK.");
        case "finisher": return _eqHand() ? W("Each knockout it makes", "draw " + N(1) + " card.") : "";
        case "encore": case "showstopper": return "Its Ultimate costs " + less(t.ult) + ".";
        case "full_tank": return W("Battle start", N(t.n) + " energy, locked out of your bank. <<But:>> it takes " + N("+" + pct(t.hurt)) + " damage for each energy on it.");
        case "sapper": return "Its hit ends an enemy's [[BLOCK]].";
        case "shield_bash": return W("When it blocks", K("PUSH") + " enemies beside it " + H(t.hexes) + ".");
        case "long_stride": return "Its MOVE goes " + H(t.hexes) + " farther.";
        case "sure_footing": return "Nothing can push or pull it.";
        case "relay": return W("After its MOVE", "the next ally to act gets a free step of " + H(t.hexes) + ".");
        case "running_start": return W("After its MOVE", N("+" + pct(t.bonus)) + " damage on its next attack.");
        case "hard_to_find": return W("After its MOVE", "attacks on it are " + N(pct(t.miss)) + " likelier to miss, until its next turn.");
        case "return_receipt": return W("First MODIFY card on it each battle", "back in your hand next round.");
        case "bodyguard": return W("Once a battle", "it takes the hit that would knock out an ally beside it.");
        case "return_to_sender": return W("First status put on it each battle", "goes back to the enemy who sent it.");
        case "no_show": return "The " + N("first") + " attack on it each battle misses.";
        case "level_sight": return "Its attacks are " + N(pct(t.hit)) + " likelier to hit.";
        case "patient_hunter": return N("+" + pct(t.bonus)) + " damage to an enemy whose [[BLOCK]] just ended.";
        case "reach": return "Its basic attack reaches " + H(t.hexes) + " farther.";
        case "chorus": return W("Every ally already hit this enemy this round", N("+" + pct(t.bonus)) + " damage.");
        case "one_shot": return W("First attack each battle", "it cannot miss, and does " + N("+" + pct(t.bonus)) + " damage.");
        case "bedside_manner": return W("Each turn", "the most hurt ally beside it heals " + N(pct(t.share)) + ".");
        case "slow_release": return "When it puts [[POISONED]] on an enemy, it lasts " + T(t.turns) + " longer.";
        case "shared_remedy": return W("When it heals", "allies beside it heal " + (t.share === 0.5 ? N("half") : N(pct(t.share))) + " as much.");
        default: return "";
    }
    const p = c.proc;
    if (p) { const ch = N(pct(p.chance)) + " chance ";
        if (p.kind === "attuned") return W("Each hit", ch + "to cause its element's status.");
        if (p.kind === "siphon") return W("Each hit", ch + "to heal " + N(pct(p.share)) + " of the damage.");
        if (p.kind === "knockback") return W("Each hit", ch + "to [[PUSH]] the enemy.");
        if (p.kind === "dewburst") return W("Each hit", ch + "its MEND heals " + (p.mult === 3 ? N("triple") : N(p.mult + " times")) + ".");
        const w = _EQUIP_FACE_STATUS[p.kind]; return w ? W("Each hit", ch + "the enemy is " + K(w) + (p.kind === "glitch" ? "" : " for " + T(p.turns)) + ".") : ""; }
    return "";
}
function _equipPieceShort(t) {   // (the gear of js/gearpieces.js, in a few words)
    switch (t.kind) {
    case "long_stride": return "MOVE +" + _equipHexes(t.hexes);
    case "sure_footing": return "NEVER PUSHED OR PULLED";
    case "relay": return "AFTER ITS MOVE: AN ALLY STEPS " + _equipHexes(t.hexes);
    case "running_start": return "AFTER ITS MOVE: +" + _equipPct(t.bonus) + " DAMAGE";
    case "hard_to_find": return "AFTER ITS MOVE: " + _equipPct(t.miss) + " HARDER TO HIT";
    case "return_receipt": return "ITS FIRST MODIFY CARD COMES BACK";
    case "bodyguard": return "ONCE: TAKES AN ALLY'S LAST HIT";
    case "return_to_sender": return "FIRST STATUS GOES BACK";
    case "no_show": return "FIRST ATTACK ON IT MISSES";
    case "level_sight": return "+" + _equipPct(t.hit) + " TO HIT";
    case "patient_hunter": return "AFTER THEIR BLOCK: +" + _equipPct(t.bonus) + " DAMAGE";
    case "reach": return "BASIC ATTACK +" + _equipHexes(t.hexes) + " REACH";
    case "chorus": return "AFTER EVERY ALLY'S HIT: +" + _equipPct(t.bonus);
    case "one_shot": return "FIRST ATTACK: SURE, +" + _equipPct(t.bonus);
    case "bedside_manner": return "HEALS AN ALLY " + _equipPct(t.share) + " A TURN";
    case "slow_release": return "ITS POISON LASTS +" + _equipTurns(t.turns);
    case "shared_remedy": return "ITS HEALING SHARED: " + (t.share === 0.5 ? "HALF" : _equipPct(t.share));
    }
    return "";
}
function _equipShort(c) {
    const sec = n => (Math.round(n * 10) / 10) + " S";
    if (c.kit) return _equipKitShort(c.match, c.kit);
    if (c.ward) return "RESISTS " + _equipElementLabel(c.ward) + " (\u2212" + _equipPct(_equipWardCut()) + ")";   // (a WARD)
    if (c.bonus && !c.battle) return Object.keys(c.bonus).map(k => (k === "cooldown" ? "−" : "+") + _equipPct(c.bonus[k]) + " " + (_EQUIP_SHORT_STAT[k] || String(k).toUpperCase())).join(" · ");
    const a = c.ability;
    if (a) {
        if (a.kind === "shellBlock") return a.turns > 0 ? "BLOCKS A HIT, AGAIN " + a.turns + " TURNS ON" : "BLOCKS A HIT, AGAIN AFTER " + sec(a.every);
        if (a.kind === "regrowth") return a.perTurn > 0 ? "REGAINS " + _equipPct(a.perTurn) + " HP A TURN" : "REGAINS " + _equipPct(a.perSecond) + " HP A SECOND";
        if (a.kind === "nova") return "NOVA: EVERY " + a.every + "TH HIT BURSTS";
        if (a.kind === "overclock") return "+" + _equipPct(a.attackSpeed) + " ATTACK SPEED " + sec(a.lasts) + ", EVERY " + sec(a.every);
        if (a.kind === "absorb") return "AFTER AN UNHIT ROUND: −" + _equipPct(a.cut);
        if (a.kind === "cleave") return "CLEAVE: HITS STRIKE NEARBY";
        if (a.kind === "chain") return "CHAIN: HITS JUMP ON";
        if (a.kind === "doubleCharge") return "ITS ABILITY HOLDS TWO CHARGES";
        return "";
    }
    if (c.battle) return (c.bonus ? Object.keys(c.bonus).map(k => "+" + _equipPct(c.bonus[k]) + " " + (_EQUIP_SHORT_STAT[k] || String(k).toUpperCase())).join(" · ") + " · " : "") + _equipBattleShort(c.battle);   // (THE CARD AUDIT'S battle effects)
    const k = c.attack;
    if (k && EQUIP_CARD_ATK.on) { const n = EQUIP_CARD_ATK.cost[c.rarity] || 2; return (k.kind === "spikeTrio" ? "TOXIC SPIKES " : k.kind === "searedCharge" ? "FIERY CHARGE " : k.kind === "voltageField" ? "ELECTRIC FIELD " : "FIRE GHOST ") + "· 3RD ATTACK, " + n + " ENERGY"; }
    if (k) {   // (a card attack: what it is, then its wait)
        const when = k.lasts ? " · WAIT " + sec(k.wait) : " · EVERY " + sec(k.wait);
        if (k.kind === "spikeTrio") return "TOXIC SPIKES " + k.mult + "× ATTACK" + when;
        if (k.kind === "searedCharge") return "FIERY CHARGE " + k.mult + "× ATTACK" + when;
        if (k.kind === "voltageField") return "SPEED FIELD " + sec(k.lasts) + ", ZAPS ENEMIES" + when;
        if (k.kind === "wraithfire") return "FIRE GHOST " + sec(k.lasts) + ", THEN A BLAST" + when;
        return "";
    }
    if (c.aura) { const st = _equipAuraExtraWord(c.aura.el); return "AURA: +" + _equipPct(c.aura.attack) + " ATTACK" + (c.aura.status > 0 && st ? ", " + _equipPct(c.aura.status) + " TO " + st : ""); }
    if (c.opportunity) return "+" + _equipPct(c.opportunity) + " PER WEAKNESS EXPLOITED";
    if (c.tactic) { const t = c.tactic; return t.kind === "thorns" ? "BLOCK: HITS BACK " + _equipPct(t.share) : t.kind === "spiked" ? "UP CLOSE: HITS BACK " + _equipPct(t.share) : t.kind === "braced" ? "AFTER A BLOCK: +" + _equipPct(t.bonus) + " ATTACK" : t.kind === "bulwark" ? "BLOCK: ALLIES BESIDE \u2212" + _equipPct(t.cut)
        : t.kind === "flanker" ? "FLANKING: +" + _equipPct(t.bonus) + " DAMAGE" : t.kind === "frontliner" ? "IN FRONT: \u2212" + _equipPct(t.cut) + " DAMAGE TAKEN" : t.kind === "hit_and_run" ? "ATTACKS, THEN STEPS BACK"
        : t.kind === "follow_up" ? "AFTER AN ALLY'S HIT: +" + _equipPct(t.bonus) : t.kind === "shatter" ? "+" + _equipPct(t.bonus) + " TO SLOWED OR STUNNED" : t.kind === "berserk" ? "HURT: UP TO +" + _equipPct(t.max) + " DAMAGE"
        : t.kind === "glass_cannon" ? "+" + _equipPct(t.bonus) + " DAMAGE, WEAKER BLOCK" : t.kind === "gambler" ? "HITS " + _equipPct(t.low) + " OR " + _equipPct(t.high) : t.kind === "last_stand" ? "LOW HEALTH: PERFECT BLOCKS"
        : t.kind === "lucky_draw" ? (_eqHand() ? "FIRST TURN: +1 HAND" : "ONE MORE CHANCE CARD") : t.kind === "sleight" ? (_eqHand() ? "+1 HAND, +1 DRAW" : "A HAND OF " + (3 + t.extra)) : t.kind === "stacked_deck" ? (_eqHand() ? "SEE YOUR DECK'S TOP CARD" : "FIRST HAND: A CHANCE CARD") : t.kind === "second_wind" ? "LOW HEALTH: A PERFECT BLOCK"
        : t.kind === "full_tank" ? "+" + t.n + " ENERGY, LOCKED. HURT +" + _equipPct(t.hurt) + " FOR EACH"
        : t.kind === "finisher" ? (_eqHand() ? "A KILL: DRAW A CARD" : "A KILL: AN EXTRA CHANCE CARD") : t.kind === "encore" || t.kind === "showstopper" ? "ULTIMATE \u2212" + t.ult + " ENERGY"
        : t.kind === "sapper" ? "ITS HIT ENDS AN ENEMY'S BLOCK" : t.kind === "shield_bash" ? "BLOCK: PUSHES ENEMIES BESIDE IT" : _equipPieceShort(t); }
    const p = c.proc;
    if (p) { if (p.kind === "attuned") return _equipPct(p.chance) + " PER HIT: ITS ELEMENT'S STATUS"; const w = _EQUIP_STATUS_WORDS[p.kind]; return w ? _equipPct(p.chance) + ": " + w + (p.turns > 0 && p.kind !== "glitch" ? " " + _equipTurns(p.turns) : p.kind === "glitch" ? ", LOSES AN ATTACK" : "") : ""; }
    return "";
}
// a role's short text: its element and whose hits take it (ROUNDS; a Technomancer's and a Mutator's: the element alone), then what its kit does, a few words for each part
// (equipPlayerKitText's parts, in its order)
const _EQUIP_KIT_SHORT_HITS = { gunslinger: "ROUNDS", technomancer: "", mutator: "" };
function _equipKitShort(cls, k) {
    const hits0 = _EQUIP_KIT_SHORT_HITS[cls]; if (hits0 === undefined || !k) return ""; const hits = hits0;
    const tpl = EQUIP_CARDS[_EQUIP_ATTUNED[k.el]], kind = tpl && tpl.proc ? tpl.proc.kind : "", w = _EQUIP_STATUS_WORDS[kind] || "", v = _EQUIP_STATUS_VERBS[kind] || "", out = [];
    if (k.status && w) out.push(w);
    if (k.jump) out.push("SHOTS JUMP");
    if (k.freeze) out.push("FREEZE");
    if (k.pull > 0) out.push("PULL");
    if (k.slower > 0) out.push("SLOWER GUN");
    if (k.relays && w) out.push("RELAYS " + w);
    if (k.lamp) out.push("LAMP ZAPS");
    if (k.swap) out.push("SWAP PLACES");
    if (k.shield) out.push("CELLS RAISE A SHIELD");
    if (k.pool && v) out.push("POOL " + v);
    if (k.freeRevive) out.push("FREE REVIVALS");
    if (k.seedfall) out.push("SEEDFALLS");
    if (k.grove) out.push("RELAYS MEND");
    if (k.poolHeal > 0) out.push("STRONGER POOL");
    return _equipElementLabel(k.el) + (hits ? " " + hits : "") + (out.length ? " · " + out.join(", ") : "");
}
// THE CUT CARDS (the owner, 2026-11-02: Series 2 reshaped): its eight Brawler and Mage class cards are no longer cards. The registry does not know them, so every place that reads a saved id already drops them (the hand, the cards
// found, the shelf, the player's slots: equipSaveApply; a follower's slots: equipValid on the tick, and the bonuses skip them before that). The COLLECTION keeps ids it does not know (?cards on and off loses nothing), so it drops these
// by name, and each one it held (unlocked for good) pays back EQUIP.unlockCost shards, once (equipOwnedSet, equipRefundTick). Their abilities' code (Cleave, Chain) is kept, worn by no card.
const EQUIP_CUT = ["knuckle_wraps", "iron_guard", "haymaker_gauntlet", "cleaver_arm", "focus_lens", "channeling_rod", "spellweave_circlet", "chain_conduit"];
// THE MUTATOR'S THREE RETIRED (the owner, 2026-12-11: "Remove all of these": SPARK GENETICIST, SPLICER and CORE SHAPER, whose kits were the clone's): no longer cards, in no pack, the shop, the
// market, the catalog or the Bible. A copy a player held (the collection, kept for good; or a run's hand or found cards) is taken out and PAID BACK IN SHARDS AT THE SELL PRICE, ONCE, as the tactic
// cards cut on 2026-12-06 were (js/decks.js TACTIC_CUT, deckCutRefund): the sale value of the rarity it had (js/cards.js shopSellPrice's sum, EQUIP_MARKET.values × EQUIP_MARKET.sell: 21 for a
// Prototype). The collection's are counted in its refund, written in the same write that drops them (equipOwnedSet), and paid on the next card tick (equipRefundTick); a run's not in the collection are
// paid as the save loads, after its shards are back (equipRetiredRefund, js/facilitysave.js), and the next save holds them no more.
const EQUIP_RETIRED = { spark_geneticist: "prototype", splicer: "prototype", core_shaper: "prototype" };
// THE CUT OF 2026-12-04 BUILT (docs/INSTINCT-BATTLES.md §2.8 item 25; docs/EQUIP-CARDS-REWORK.md §3.5; the owner, 2026-12-21: "Build what I approved"): the four Crystalline stat cards (IMPACT TEST,
// STRESS TESTED, POWER SURGE, CORE REINFORCEMENT) and the 21 Mage AURAS are cut: no longer cards (out of the registry, so out of every pack, the shop and the screens), each copy held paid back
// ONCE at its sale value, as the retired three are (equipOwnedSet, equipRetiredRefund). Of the cut's other cards, the owner's later answers kept SPEED TRIAL and PROTOTYPE X (a speed tier), the
// Technician's four (a cheaper Secondary), the two electric and the three drone cards (re-made, §3.2, §3.3). The auras' code stays, worn by no card.
const EQUIP_CUT_2026_12 = { impact_test: "crystalline", stress_tested: "crystalline", power_surge: "crystalline", core_reinforcement: "crystalline" };
for (const id in EQUIP_CUT_2026_12) { EQUIP_RETIRED[id] = EQUIP_CUT_2026_12[id]; delete EQUIP_CARDS[id]; }
for (const row of EQUIP_AURAS) { EQUIP_RETIRED[row[0]] = row[3]; delete EQUIP_CARDS[row[0]]; }
function equipRetiredValue(id) { const r = Object.prototype.hasOwnProperty.call(EQUIP_RETIRED, id) ? EQUIP_RETIRED[id] : null; return r && typeof EQUIP_MARKET !== "undefined" ? Math.round((EQUIP_MARKET.values[r] || 0) * EQUIP_MARKET.sell) : 0; }
let _equipRetiredOwed = null;              // { id: shards } a run's retired cards read from a save, until equipRetiredRefund pays them
let _equipRetiredPaid = new Set();          // the retired cards already paid back, kept in the collection's record (`paid`), so a card is paid once however the saves are read
// the most a refund can be (every cut and every retired card owned): a saved number above it is not believed
function equipRefundCap() { let n = EQUIP_CUT.length * EQUIP.unlockCost; for (const id in EQUIP_RETIRED) n += equipRetiredValue(id); return n; }
// The test cards, behind ?cards: one of each kind, a spread of rarities, and none does anything. The two PLAYER ones were the Universal kind's until it was retired (Build B): the only cards the player's slots take until the Player cards come.
const EQUIP_TEST_CARDS = {};
[   ["test_fire", "TEST · FIRE", "element", "fire", "unrefined"], ["test_ice", "TEST · ICE", "element", "ice", "refined"],
    ["test_brawler", "TEST · BRAWLER", "class", "brawler", "precision"], ["test_mage", "TEST · MAGE", "class", "sniper", "prototype"], ["test_technician", "TEST · TECHNICIAN", "class", "camper", "lustrous"],
    ["test_crustacean", "TEST · SPINE-LEGGED", "subclass", "spinelegged", "unrefined"], ["test_drone", "TEST · DRONE", "subclass", "drone", "crystalline"],
    ["test_player_a", "TEST · PLAYER A", "player", null, "refined"], ["test_player_b", "TEST · PLAYER B", "player", null, "precision"],
].forEach(([id, name, kind, match, rarity]) => { EQUIP_TEST_CARDS[id] = { id, name, kind, match, rarity, test: true, text: "A TEST CARD: IT DOES NOTHING" }; });

// THE DEVELOPER SWITCH, read once from the address (as js/attract.js does): "" the real cards only (none yet), "on" (?cards) the test cards exist, "all" (?cards=all) and every one is owned and in the hand, to try the screens by hand (that is never saved).
function _equipFlag() {
    const s = typeof window !== "undefined" && window.location && window.location.search || "";
    return /[?&]cards=all\b/.test(s) ? "all" : /[?&]cards\b/.test(s) ? "on" : "";
}
let equipDev = _equipFlag();
let _equipReg = null, _equipOwned = null;
function equipDevSet(v) { equipDev = v || ""; _equipReg = null; _equipOwned = null; equipReset(); }   // (for the tests, and a console)
function equipCards() { return _equipReg || (_equipReg = equipDev ? Object.assign({}, EQUIP_CARDS, EQUIP_TEST_CARDS) : EQUIP_CARDS); }
function equipCard(id) { const c = typeof id === "string" ? equipCards()[id] : null; return c && typeof c === "object" ? c : null; }
function equipAny() { return Object.keys(equipCards()).length > 0; }   // is there any card at all (when none, the screens say so)
function _equipIsEnergy(c) { return !!c && c.kind === "energy"; }   // (an ENERGY CARD has no rarity: its face says ENERGY, js/energy.js)
function equipRarityBars(c) { if (_equipIsEnergy(c)) return 1; return Math.max(1, EQUIP_RARITIES.findIndex(r => r.id === (c && c.rarity)) + 1); }   // the segments lit on its rarity chip, of six
function equipRarityLabel(c) { if (_equipIsEnergy(c)) return "ENERGY"; return (EQUIP_RARITIES.find(r => r.id === (c && c.rarity)) || EQUIP_RARITIES[0]).label; }

// ── who a follower is: its element and its role (an evolved form's are its form's), its subclass ──
function _equipForm(f) { return f && f.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[f.evolved] || null : null; }
function equipElementOf(f) { const e = _equipForm(f); return (e && e.element) || (f && f.element) || null; }
function equipRoleOf(f) { const e = _equipForm(f), r = (e && e.role) || (f && f.role) || null; return r === "hybrid" ? "brawler" : r; }   // (a hybrid fights as a brawler: js/npc.js)
function equipSubclassOf(f) { const s = f && f.evolved ? EQUIP_FORM_SUBCLASS[f.evolved] : null; return typeof s === "string" ? s : null; }
function equipSubclassLabel(id) { const s = EQUIP_SUBCLASSES.find(x => x.id === id); return s ? s.label : ""; }
function _equipElementLabel(id) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === id) : null; return e ? e.label : String(id || "").toUpperCase(); }
function _equipRoleLabel(id) { return typeof roleLabel === "function" ? roleLabel(id) : String(id || "").toUpperCase(); }
// what a card is for, in words: "ELEMENT · FIRE", "CLASS · BRAWLER", "CLASS · FIRE MAGE" (a Mage's aura), "SUBCLASS · DRONE", "PLAYER · GUNSLINGER · FIRE" (a Player card's role), "PLAYER" (a test card)
function _equipClassLabel(id) { return typeof className === "function" ? className(id) : String(id || "").toUpperCase(); }   // (the player's classes: js/classes.js)
function equipKindLabel(c) {
    if (!c) return "";
    if (c.kind === "element") return "ELEMENT · " + _equipElementLabel(c.match);
    if (c.kind === "class") return "CLASS · " + (c.aura ? _equipElementLabel(c.aura.el) + " " : "") + _equipRoleLabel(c.match);
    if (c.kind === "subclass") return "SUBCLASS · " + equipSubclassLabel(c.match);
    if (c.kind === "player") return "PLAYER" + (c.match ? " · " + _equipClassLabel(c.match) : "") + (c.kit && c.kit.el ? " · " + _equipElementLabel(c.kit.el) : "") + (!c.test && !equipPlayerLive() ? " · INACTIVE" : "");   // (REMOVED FOR NOW, 2026-12-21: the tag)
    if (c.kind === "tactic" && c.ctype === "direct") return "DIRECT · NO FOLLOWER'S TURN";   // (a DIRECT card, 2026-12-27: js/decks.js)
    if (c.kind === "tactic" && c.ctype === "team") return "TEAM · PLAYED BY YOU";   // (a TEAM card: the cube's, never a follower's, docs/TEAM-CARDS.md)
    if (c.kind === "tactic") return "TACTIC · " + (c.deck && c.role && c.classCard ? (typeof roleLabel === "function" ? roleLabel(c.role) : String(c.role).toUpperCase()) + " CLASS · ANY FOLLOWER" : c.deck && c.role ? (typeof roleLabel === "function" ? roleLabel(c.role) : String(c.role).toUpperCase()) + "S" : c.deck && c.elOnly ? _equipElementLabel(c.elOnly) + " FOLLOWERS" : "ANY FOLLOWER");   // (a deck's tactic card with a class, or of one element: step 5)
    if (c.kind === "form") return "SPECIAL ATTACK · " + _equipFormName(c.match);
    if (c.kind === "ward") return "RESISTANCE · " + _equipElementLabel(c.match);   // (a WARD: the element it resists; any follower wears it)
    if (c.kind === "energy") return "ENERGY · " + _equipElementLabel(c.el);   // (an ENERGY CARD's face, js/energy.js energyCardOf)
    return "";
}
function _equipFormName(id) { const e = typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[id] : null; return e ? e.name : String(id || "").toUpperCase(); }

// ── THE COLLECTION: the cards unlocked for good (kept at EQUIP.key as { v: 1, owned: [ids], refund?: shards }) ──
// `refund`: the shards owed for CUT cards the collection held (EQUIP_CUT), kept here until a run's shards take them (equipRefundTick). The cut ids leave the record IN THE SAME WRITE that adds their refund, so a refund is counted
// once however often the page loads, and paid once: the write that pays it sets it to nothing. A refund that is not a positive number is not believed, nor one above EQUIP_REFUND_CAP.
let _equipRefund = 0;
function equipOwnedSet() {
    if (_equipOwned) return _equipOwned;
    let ids = [], owed = 0;
    try {
        const d = JSON.parse(localStorage.getItem(EQUIP.key) || "null");
        if (d && d.v === 1 && Array.isArray(d.owned)) ids = d.owned.filter(x => typeof x === "string");
        if (d && d.v === 1 && Number.isFinite(d.refund) && d.refund > 0) owed = Math.floor(d.refund);
        _equipRetiredPaid = new Set(d && d.v === 1 && Array.isArray(d.paid) ? d.paid.filter(x => typeof x === "string" && Object.prototype.hasOwnProperty.call(EQUIP_RETIRED, x)) : []);
    } catch (e) { /* no storage, or not ours: an empty collection */ }
    const set = new Set(ids);   // (an id the registry does not know stays: ?cards on and then off loses nothing; the cut cards are the exception, by name)
    let cut = 0, ret = 0, gone = 0; for (const id of EQUIP_CUT) if (set.delete(id)) cut++;
    for (const id in EQUIP_RETIRED) if (set.delete(id)) { gone++; if (!_equipRetiredPaid.has(id)) ret += equipRetiredValue(id); _equipRetiredPaid.add(id); }   // (a retired card: at its sale value, not the unlock price; once)
    _equipOwned = set; _equipRefund = Math.min(equipRefundCap(), owed + cut * EQUIP.unlockCost + ret);
    if (cut || gone) equipWriteOwned();   // (at once: gone from the record, and their refund kept, in one write)
    return _equipOwned;
}
// the shards owed for cut cards, not yet paid
function equipRefundDue() { equipOwnedSet(); return _equipRefund; }
// THE REFUND IS PAID (the owner, 2026-11-02: "added when the next run starts, at once if one is in progress"): on the first card tick of play, into the run's shards; the collection's record forgets it in the same moment, and the run is
// saved at once so the shards are kept. Not on the website's background, not before the run has begun (the facility saves from then), not after it is over, never with ?cards=all (nothing it does is the player's).
function equipRefundTick() {
    if (equipDev === "all" || !(equipRefundDue() > 0) || typeof shardCount !== "number") return 0;
    if ((typeof attractOn === "function" && attractOn()) || typeof _fp === "undefined" || !_fp || !_fp.saveReady || (typeof gameState !== "undefined" && gameState && gameState.running === false)) return 0;
    const r = _equipRefund, n = Math.round(r / EQUIP.unlockCost), whole = n * EQUIP.unlockCost === r;   // (whole: the Series 2 cards cut, each at the unlock price; else retired ones at their sale value too)
    shardCount += r; _equipRefund = 0; equipWriteOwned();
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "◆" + r + " BACK · " + (whole ? n + (n === 1 ? " SERIES 2 CARD YOU OWNED WAS CUT" : " SERIES 2 CARDS YOU OWNED WERE CUT") : "CARDS YOU OWNED WERE CUT OR RETIRED"), color: "#ffe733", life: 200, vy: -0.2, size: 14 });
    return r;
}
function equipOwns(id) { return !!equipCard(id) && (equipDev === "all" || equipOwnedSet().has(id)); }
function equipOwnedList() { return Object.values(equipCards()).filter(c => equipOwns(c.id)); }
function equipWriteOwned() {
    if (typeof testChamberOn === "function" && testChamberOn()) return false;   // (the test chamber owns every card for the look of it, js/testchamber.js testChamberCards: never written to the player's collection)
    if (equipDev === "all") return false;   // (everything is owned for the look of it: that is not the player's)
    try { const d = { v: 1, owned: [...equipOwnedSet()] }; if (_equipRefund > 0) d.refund = _equipRefund; if (_equipRetiredPaid.size) d.paid = [..._equipRetiredPaid]; localStorage.setItem(EQUIP.key, JSON.stringify(d)); return true; } catch (e) { return false; }
}
// the price of a card: flat. Why a card cannot be unlocked now, or null when it can. A card a pack deals (c.pack) is unlocked from the ones FOUND: it has to be found first (EQUIP_PACK.unlockNeedsFind); the others (the Crystalline six,
// which no pack deals yet) are unlocked as they were.
function equipUnlockWhyNot(id) {
    const c = equipCard(id); if (!c) return "NO SUCH CARD";
    if (equipOwns(id)) return "ALREADY UNLOCKED";
    if (equipAllForGood()) return gearFrom(id);   // (the new game: a card is yours for good when you get it; nothing to unlock; gear is in no pack since 2026-12-23 and comes from the sponsors since 2026-12-29: js/gear.js)
    // (equipment cards are in no pack since 2026-12-23, equipPackPool: no card has to be found in one before it can be kept)
    const have = typeof shardCount === "number" ? shardCount : 0;
    return have < EQUIP.unlockCost ? "NEED ◆" + (EQUIP.unlockCost - have) + " MORE" : null;
}
function equipUnlock(id) {
    if (equipUnlockWhyNot(id)) return false;
    shardCount -= EQUIP.unlockCost; equipOwnedSet().add(id); equipWriteOwned();
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "CARD UNLOCKED · " + equipCard(id).name, color: "#ffe733", life: 140, vy: -0.25, size: 14 });
    return true;
}

// ── THE RUN'S STATE: the hand, the cards found in packs, and the player's two slots (Player cards) ──
let equipHand = [];                // the card types in this run's hand
let equipFound = [];               // the card types found in packs this run: worn at once, and gone with the run unless EQUIP.unlockCost shards unlock one for good
let equipPackLast = null;          // the last pack opened this run, for the sheet to show: { ids, fresh } (not saved)
let equipPlayer = [null, null];    // the player's slots
function equipReset() {            // a fresh game (js/facilityplay.js facilityResetState): the collection stays, the rest begins empty
    equipHand = equipDev === "all" ? Object.keys(equipCards()) : []; equipFound = []; equipPackLast = null; equipPlayer = [null, null]; _equipCreditsOwed = 0; shopShelfAt = 0;
    _equipAuraHeld = []; _equipAuraRings = [];   // (the auras: the next tick finds them again)
    if (typeof energyReset === "function") energyReset();
    if (typeof deckReset === "function") deckReset();   // the run's decks and tactic cards (js/decks.js)   // the run's ENERGY CARDS (js/energy.js): NEW GAME clears them (the owner: "The run's")
}
function equipInHand(id) { return equipHand.indexOf(id) >= 0; }
function equipIsFound(id) { return equipFound.indexOf(id) >= 0; }
// EVERY CARD YOURS FOR GOOD (the owner, 2026-12-06: "There's no need for the selection of cards to bring with you on your campaign anymore [...] It's just about building the best deck you can"; asked,
// "Every card yours for good", "New game only"): in the new game (js/decks.js decksInGame: the players' game, ?instinct) there is no hand and nothing found for a run only. A card dealt, bought or won
// is kept for good at once (equipPackOpen, equipGrant), a card kept for good can be worn (equipUsable), no screen opens to choose a hand (equipRunStart), nothing is unlocked for shards (equipUnlockWhyNot),
// and a game saved with cards found for its run has them kept for good (equipSaveApply). The 2D game keeps its hand, as it was.
function equipAllForGood() { return equipDev !== "all" && typeof decksInGame === "function" && decksInGame(); }
function equipUsable(id) { return !!equipCard(id) && (equipInHand(id) || equipIsFound(id) || (equipAllForGood() && equipOwns(id))); }   // a card that can be worn now: in the hand, or found this run (the new game: any kept for good)
function equipHandCards() { return equipHand.map(equipCard).filter(Boolean); }
function equipUsableCards() { return Object.values(equipCards()).filter(c => equipUsable(c.id)); }   // (in the registry's order: what the roster's drop-downs list)
function equipHandCap() { return equipDev === "all" ? Infinity : EQUIP.startPick; }   // (?cards=all has no limit: the whole point is to have every card to hand)
function equipHandAdd(id) {
    if (!equipOwns(id) || equipInHand(id) || equipHand.length >= equipHandCap()) return false;
    equipHand.push(id); return true;
}
function equipHandRemove(id) {     // out of the hand: off everyone who wears it (the tick would do the same, a moment later)
    const i = equipHand.indexOf(id); if (i < 0) return false;
    equipHand.splice(i, 1); equipTick(true); return true;
}
// a fresh run begins (js/facilityplay.js, no saved game): the screen opens to choose the hand, when the collection has anything to choose from (?cards=all fills the hand and asks nothing)
function equipRunStart() {
    if (equipAllForGood()) return false;   // (the new game: no hand to choose, every card is yours for good)
    if (equipDev === "all" || !equipOwnedList().length || typeof cardsOpen !== "function") return false;
    if (typeof hudCorners === "function" && !hudCorners()) return false;   // a phone has no cards screen yet, so nothing to choose there (it comes later)
    try { return cardsOpen({ start: true }) === true; } catch (e) { console.error("the cards screen could not open", e); return false; }   // (a screen that cannot be drawn never takes the game down)
}

// ── THE FOLLOWER'S SLOTS ──
function equipSlots(f) { const c = f && f.cards; return [c && c[0] || null, c && c[1] || null]; }   // (a copy)
function equipWorn(f) { return equipSlots(f).filter(Boolean).length; }
// does the card fit this follower (null), or why not
function _equipPlural(w) { return /ED$/.test(w) ? w : /[^AEIOU]Y$/.test(w) ? w.slice(0, -1) + "IES" : w + "S"; }   // (JELLY: JELLIES; SPINE-LEGGED as it is; the others take an S)
function equipFit(f, c) {
    if (!c) return "NO SUCH CARD";
    if (c.kind === "element") return equipElementOf(f) === c.match ? null : "FOR " + _equipElementLabel(c.match) + " FOLLOWERS";
    if (c.kind === "class") return equipRoleOf(f) === c.match && (!c.aura || equipElementOf(f) === c.aura.el) ? null : "FOR " + (c.aura ? _equipElementLabel(c.aura.el) + " " : "") + _equipPlural(_equipRoleLabel(c.match));   // (a Mage's aura: a Mage of its element)
    if (c.kind === "subclass") { const s = equipSubclassOf(f); return s === c.match ? null : "FOR " + _equipPlural(equipSubclassLabel(c.match)) + (s ? "" : " · EVOLVE FIRST"); }
    if (c.kind === "player") return "FOR THE PLAYER";
    if (c.kind === "tactic") return null;   // (any follower: equipWhyNot keeps it to followers)
    if (c.kind === "ward") return null;   // (a WARD: any follower, as a tactic card)
    if (c.kind === "form") return f && f.evolved === c.match ? null : "FOR A " + _equipFormName(c.match) + " ONLY";   // (a card attack: its own form)
    return "NOT A CARD";
}
// why this card cannot go in this slot of this follower, or null when it can: a follower (not a clone), the card in the hand or found, a fit, and not already on its other slot
// (`take`: EQUIP NOW's question, below: a card kept for good that is not in the hand counts as in it while the hand has room, for it is taken into the run as it goes on)
function equipWhyNot(f, id, slot, take) {
    const c = equipCard(id);
    if (!c) return "NO SUCH CARD";
    if (!f || f.dead || f.isFollower !== true) return "FOLLOWERS ONLY";
    if (c.attack) return "A SPECIAL ATTACK · ITS OWN MENU";
    if (!equipUsable(id) && !(take && equipNowTakes(id))) return "NOT IN YOUR HAND";
    const fit = equipFit(f, c); if (fit) return fit;
    return equipSlots(f).some((x, i) => i !== slot && x === id) ? "ALREADY ON ITS OTHER SLOT" : null;
}
// ── THE SPECIAL ATTACK SLOT (the owner, 2026-11-06: "You must change it in a separate menu inside of index/roster card system. Including access main hud"): one a follower, f.special (a card id); only a card
// attack (a card with `attack`) goes in it, and only on its own form. Its menus: the roster's SPECIAL ATTACK (js/cardsui.js equipRosterDraw) and the squad card's (js/squadfly.js). Saved as the record's `special`. ──
function equipSpecialWhyNot(f, id, take) {   // (take: as equipWhyNot's)
    const c = equipCard(id);
    if (!c) return "NO SUCH CARD";
    if (!f || f.dead || f.isFollower !== true) return "FOLLOWERS ONLY";
    if (!c.attack) return "NOT A SPECIAL ATTACK";
    if (!equipUsable(id) && !(take && equipNowTakes(id))) return "NOT IN YOUR HAND";
    return equipFit(f, c);
}
function equipSpecialPut(f, id) {   // (id null empties it); true when it changed
    if (!f) return false;
    if (id == null) { if (!f.special) return false; f.special = undefined; return true; }
    if (f.special === id || equipSpecialWhyNot(f, id)) return false;
    if (equipOneEach()) equipTakeOff(id, f);
    f.special = id; return true;
}
function equipSpecial(f) { const c = f && f.special ? equipCard(f.special) : null; return c && c.attack && !equipFit(f, c) ? c : null; }   // the card attack it fights with, or null
function equipSpecialCards() { return equipUsableCards().filter(c => c.attack); }   // (the card attacks in the hand and found)
function equipSpecialFor(f) { return !!(f && f.evolved && f.isFollower === true) && Object.values(EQUIP_CARDS).some(c => c.attack && c.kind === "form" && c.match === f.evolved); }   // (a form some card attack is for: only then is its menu shown)
// ── THE CARD ATTACKS IN A FIGHT (a FORM card in the follower's SPECIAL ATTACK slot; the owner, 2026-11-06) ──
// Set, the card attack is the follower's new primary attack ("It stays the new primary attack"). It strikes when its wait (the card's `wait` seconds) is over and an enemy it can see is within
// its reach; between strikes the follower makes no everyday hit ("the followers just chill while they're waiting for the next one": the wait is a timer, filled by nothing it does). Its moves and
// its Ultimate are its own and still fire. Each role's branch in js/npc.js asks cardAttackTry first; followerAttack (js/combat.js) and the Mage's shot make no hit while cardAttackHolds.
function cardAttackHolds(f) { return !!equipSpecial(f) && !_equipCardAtkHeld(f); }
// IN A CARD BATTLE (the card audit of 2026-12-21: "A third attack option"): the card attack is a card of the follower's turn, chosen and paid for (js/cardbattle.js); its real-time wait does not fire
// it there, and the follower's basic hit is its own as ever
function _equipCardAtkHeld(f) { return EQUIP_CARD_ATK.on && typeof cardBattleSquadHeld === "function" && cardBattleSquadHeld(f); }
function cardAttackReadyIn(f) { const f0 = typeof frame !== "undefined" ? frame : 0; return Math.max(0, (f && f._spReadyAt || 0) - f0); }   // (frames until it can strike again; 0: ready)
function cardAttackTry(f, t) {
    const c = equipSpecial(f); if (!c || !t || t.dead || _equipCardAtkHeld(f)) return false;
    const A = c.attack, f0 = typeof frame !== "undefined" ? frame : 0;
    if (f0 < (f._spReadyAt || 0) || Math.hypot(t.x - f.x, t.y - f.y) > A.reach) return false;
    if (typeof facilitySeesFrom === "function" && !facilitySeesFrom(f.x, f.y, t.x, t.y)) return false;   // (sight: docs/COMBAT.md §8)
    let fired = false;
    if (A.kind === "spikeTrio") fired = _cardSpikeTrio(f, t, A);
    else if (A.kind === "searedCharge") fired = _cardSearedCharge(f, t, A);
    else if (A.kind === "voltageField") fired = _cardVoltageField(f, A);
    else if (A.kind === "wraithfire") fired = _cardWraithfire(f, A);
    if (fired) { f._spReadyAt = f0 + Math.round(((A.lasts || 0) + A.wait) * 60);   // (one that lasts waits from its end)
        f.state = "attack"; f.attackAnim = 0; const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy); if (L > 0) { f.dirX = dx / L; f.dirY = dy / L; } }
    return fired;
}
// CRYSTAL SPIKE TRIO (the Rotshard's): three small toxic crystal spikes erupt in a tight cluster under the one enemy: `mult` × its attack (toxic), stunned `stun` s, poisoned `poison` s
function _cardSpikeTrio(f, t, A) {
    applyDamage(t, (f.power || 10) * A.mult, f, "toxic", false, false, DMG_HIT_SPECIAL);
    if (!t.dead) { applyStun(t, Math.round(A.stun * 60)); if (typeof applyWeaken === "function") applyWeaken(t, Math.round(A.poison * 60)); }
    if (typeof spawnElementEffect === "function") spawnElementEffect({ type: "spiketrio", x: t.x, y: t.y, life: 36, maxLife: 36, element: "toxic" });
    return true;
}
// SEARED CHARGE (the Quillstone's): a fiery shoulder-check: it charges straight at the enemy (only along floor it could walk: the dash rule, js/evolution.js _evoDashOk), `mult` × its attack, half
// crushing and half fire, and knocks it back `knock` tiles
// VOLTAGE FIELD (the Static Orb's): an electric field `radius` tiles round it that moves with it for `lasts` s: followers in it move `move` and attack `atkSpeed` faster (js/npc.js updateNPC, js/combat.js
// followerRest read the marks the field leaves on them); enemies in it that can be seen from its middle take `mult` × its attack every `every` s (js/elements.js updateElementEffects)
function _cardVoltageField(f, A) {
    if (typeof spawnElementEffect !== "function") return false;
    const n = Math.round(A.lasts * 60);
    spawnElementEffect({ type: "voltagefield", x: f.x, y: f.y, on: f, radius: A.radius, bite: (f.power || 10) * A.mult, every: Math.round(A.every * 60), move: 1 + A.move, atk: 1 + A.atkSpeed, life: n, maxLife: n, element: "electric" });
    return true;
}
// WRAITHFIRE (the Ember Hood's): it gives `give` of its HP and is a ghost for `lasts` s (it cannot be targeted or hurt); its power is the HP given × its attack ÷ `per`. The ghost rushes on its own through the
// enemies it can see (wraithfireTick, from js/npc.js updateNPC); each it touches, at most once every `touchEvery` s, takes `touch` of the power (fire), until the power is spent; at the end the rest explodes
// `blast` tiles round it, and it is back where it began.
function _cardWraithfire(f, A) {
    const give = (f.health || 0) * A.give; if (!(give > 0)) return false;
    f.health -= give;
    const P = give * (f.power || 10) / A.per, n = Math.round(A.lasts * 60), f0 = typeof frame !== "undefined" ? frame : 0;
    f._wraith = { power: P, left: P, until: f0 + n, x0: f.x, y0: f.y, touched: new Map(), A }; f.untargetable = true; f._fpPath = null;
    if (typeof spawnElementEffect === "function") spawnElementEffect({ type: "wraithfire", x: f.x, y: f.y, on: f, life: n, maxLife: n, element: "fire" });
    return true;
}
function wraithfireTick(f) {
    const W = f._wraith, A = W.A, f0 = typeof frame !== "undefined" ? frame : 0;
    const done = () => { f._wraith = null; f.untargetable = false; f._fpPath = null; };
    if (f.dead) return done();
    if (f0 >= W.until || W.left <= 1e-6) {   // the end: the rest explodes, and it is back where it began
        if (W.left > 0 && typeof _evoFoesSeen === "function") for (const a of _evoFoesSeen(f.x, f.y, A.blast)) applyDamage(a, W.left, f, "fire", false, false, DMG_HIT_SPECIAL);
        if (typeof spawnElementEffect === "function") { spawnElementEffect({ type: "ring", x: f.x, y: f.y, radius: A.blast, color: "#ff8a3a", life: 30, element: "fire" }); spawnElementEffect({ type: "impact", x: f.x, y: f.y, color: "#ffb04a", radius: 1.4, life: 22, element: "fire" }); }
        W.left = 0; f.x = W.x0; f.y = W.y0; return done();
    }
    const foes = typeof _evoFoesSeen === "function" ? _evoFoesSeen(f.x, f.y, A.reach) : [], gap = Math.round(A.touchEvery * 60);
    for (const a of foes) if (Math.hypot(a.x - f.x, a.y - f.y) <= 0.6 && !(f0 - (W.touched.get(a) ?? -1e9) < gap)) {
        const d = Math.min(W.left, W.power * A.touch); if (!(d > 0)) break;
        W.left -= d; W.touched.set(a, f0); applyDamage(a, d, f, "fire", false, false, DMG_HIT_SPECIAL);
    }
    let t = null, best = 1e9;   // on to the nearest it has not touched within the gap (else the nearest)
    for (const a of foes) { const d = Math.hypot(a.x - f.x, a.y - f.y) + (f0 - (W.touched.get(a) ?? -1e9) < gap ? 50 : 0); if (d < best) { best = d; t = a; } }
    if (!t) return;
    const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy) || 1, nx = f.x + dx / L * A.speed, ny = f.y + dy / L * A.speed;
    if (typeof facilityStandOk !== "function" || facilityStandOk(nx, ny)) { f.x = nx; f.y = ny; }
    f.dirX = dx / L; f.dirY = dy / L;
}
function _cardSearedCharge(f, t, A) {
    if (typeof _evoDashOk === "function" && !_evoDashOk(f, t)) return false;
    const dx = t.x - f.x, dy = t.y - f.y, L = Math.hypot(dx, dy) || 1, s = Math.max(0, L - 0.8), x0 = f.x, y0 = f.y;
    f.x += dx / L * s; f.y += dy / L * s; f._fpPath = null;
    const p = (f.power || 10) * A.mult / 2;
    applyDamage(t, p, f, null, false, false, typeof DMG_HIT_ULT_CRUSH !== "undefined" ? DMG_HIT_ULT_CRUSH : DMG_HIT_SPECIAL); if (!t.dead) applyDamage(t, p, f, "fire", false, false, DMG_HIT_SPECIAL);
    if (!t.dead && typeof applyKnockback === "function") applyKnockback(t, f, A.knock * (typeof KNOCK_PER_TILE !== "undefined" ? KNOCK_PER_TILE : 0.28));
    if (typeof spawnElementEffect === "function") spawnElementEffect({ type: "searedcharge", x: f.x, y: f.y, x0, y0, life: 24, maxLife: 24, element: "fire" });
    return true;
}
// A CARD ATTACK PLAYED IN A CARD BATTLE (js/cardshapes.js cardShapeFire, its shape: CARD_SHAPES there): on the shape's enemies, from where it stands (no dash, no ghost walking the room), the card's
// own damage and statuses (a status's seconds counted in turns by the battle, §2.52). True when it went off. THE AGENT'S READINGS, PROVISIONAL: SEARED CHARGE pushes its target its hexes;
// VOLTAGE FIELD's bites over its life struck at once, its pace and the round's ties lent to your followers in it for its turns (_voltUntil, held by the battle); WRAITHFIRE's touch on its target, the
// rest on every enemy within its blast of it (the target too), its HP given as in real time.
function equipCardAtkFire(f, id, S) {
    const c = equipCardAtkIs(id) ? EQUIP_CARDS[id] : null; if (!c || !f || !S || !S.ok) return false;
    const A = c.attack, P = f.power || 10, t = S.main, f0 = typeof frame !== "undefined" ? frame : 0, ok = a => !!a && !a.dead && a.health > 0;
    if (A.kind === "spikeTrio") { if (!ok(t)) return false; return _cardSpikeTrio(f, t, A); }
    if (A.kind === "searedCharge") {
        if (!ok(t)) return false; const x0 = f.x, y0 = f.y, p = P * A.mult / 2;
        applyDamage(t, p, f, null, false, false, typeof DMG_HIT_ULT_CRUSH !== "undefined" ? DMG_HIT_ULT_CRUSH : DMG_HIT_SPECIAL); if (!t.dead) applyDamage(t, p, f, "fire", false, false, DMG_HIT_SPECIAL);
        if (!t.dead && typeof cardBattlePush === "function") cardBattlePush(t, t.x - f.x, t.y - f.y, A.knock);
        if (typeof spawnElementEffect === "function") spawnElementEffect({ type: "searedcharge", x: t.x, y: t.y, x0, y0, life: 24, maxLife: 24, element: "fire" });
        return true;
    }
    if (A.kind === "voltageField") {
        const bite = P * A.mult * (A.lasts / A.every), n = Math.round(A.lasts * EQUIP_FPS);
        for (const a of S.mask) if (ok(a)) applyDamage(a, bite, f, "electric", false, false, DMG_HIT_SPECIAL);
        if (typeof followers !== "undefined") for (const g of followers) if (g && !g.dead && g.team === f.team && g.health > 0 && Math.hypot(g.x - f.x, g.y - f.y) <= A.radius + 0.3) { g._voltUntil = f0 + n; g._voltMove = 1 + A.move; }
        if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: f.x, y: f.y, radius: A.radius, color: "#ffe733", life: 34, element: "electric" });
        return true;
    }
    if (A.kind === "wraithfire") {
        if (!ok(t)) return false; const give = (f.health || 0) * A.give; if (!(give > 0)) return false;
        f.health -= give; const W = give * P / A.per;
        applyDamage(t, W * A.touch, f, "fire", false, false, DMG_HIT_SPECIAL);
        for (const a of S.mask) if (ok(a)) applyDamage(a, W * (1 - A.touch), f, "fire", false, false, DMG_HIT_SPECIAL);
        if (typeof elementEffects !== "undefined") { elementEffects.push({ type: "ring", x: t.x, y: t.y, radius: A.blast, color: "#ff8a3a", life: 30, element: "fire" }); elementEffects.push({ type: "impact", x: t.x, y: t.y, color: "#ffb04a", radius: 1.4, life: 22, element: "fire" }); }
        return true;
    }
    return false;
}
// put a card in a slot (id null empties it); true when it changed
function equipPut(f, slot, id) {
    if ((slot !== 0 && slot !== 1) || !f) return false;
    const c = equipSlots(f);
    if (id == null) { if (!c[slot]) return false; c[slot] = null; f.cards = c[0] || c[1] ? c : undefined; equipRefresh(f); return true; }
    if (equipWhyNot(f, id, slot) || c[slot] === id) return false;
    if (equipOneEach()) equipTakeOff(id, f);   // (from whoever had it)
    c[slot] = id; f.cards = c; equipRefresh(f); return true;
}
// ── ONE CREATURE AT A TIME (the owner, 2026-12-25: "when you're equipping a card, make sure that it shows you items that are equipped to other creatures that you can equip to the creature that you're
// adjusting"; asked what a tap on one does, of moving it over, both wearing it, or a swap: "Move it over"). In the players' game (the decks: decksInGame) a card is on one creature: put on another it comes
// off the first, whose slot is left empty. A creature that has fallen and is on its way back keeps its cards (its entry in respawnQueue), and they can be taken from it the same. A game saved when several
// could wear one card: one keeps it (equipOneEachSettle), the rest lose it, and the screen says so. Your own slots take Player cards only, so they never meet a follower's.
function equipOneEach() { return typeof decksInGame === "function" && decksInGame(); }
function _equipHolds(w, id) { return !!w && !w.sacrificed && (w.special === id || (Array.isArray(w.cards) && (w.cards[0] === id || w.cards[1] === id))); }
// who else wears it (a follower, or the entry of one on its way back), or null; `not`: the creature being dressed
function equipWearer(id, not) {
    if (typeof followers !== "undefined") for (const f of followers) if (f !== not && _equipHolds(f, id)) return f;
    if (typeof respawnQueue !== "undefined") for (const e of respawnQueue) if (e !== not && _equipHolds(e, id)) return e;
    return null;
}
// off everyone but `not`; how many it came off
function equipTakeOff(id, not) {
    let n = 0;
    const off = (w, live) => { if (w === not || !_equipHolds(w, id)) return; if (w.special === id) w.special = undefined; const c = w.cards;
        if (Array.isArray(c)) { const k = [c[0] === id ? null : c[0] || null, c[1] === id ? null : c[1] || null]; w.cards = k[0] || k[1] ? k : undefined; } n++; if (live) equipRefresh(w); };
    if (typeof followers !== "undefined") for (const f of followers) off(f, true);
    if (typeof respawnQueue !== "undefined") for (const e of respawnQueue) off(e, false);
    return n;
}
// a game saved before the rule: of the creatures wearing one card, the first in the roster's order keeps it (the squad, then the evolved, then the highest level: the agent's, PROVISIONAL); how many cards came off
const _equipSeen = new Set();
function equipOneEachSettle() {
    if (!equipOneEach() || typeof followers === "undefined") return 0;
    _equipSeen.clear(); let twice = null;
    const see = id => { if (!id) return; if (_equipSeen.has(id)) (twice = twice || []).push(id); else _equipSeen.add(id); };
    for (const f of followers) if (f && (f.cards || f.special)) { if (f.cards) { see(f.cards[0]); see(f.cards[1]); } see(f.special); }
    if (!twice) return 0;
    let n = 0; for (const id of new Set(twice)) { const on = followers.filter(f => _equipHolds(f, id)); if (typeof _ccStripSort === "function" && typeof partyIsMember === "function") on.sort(_ccStripSort); n += equipTakeOff(id, on[0]); }
    if (n && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "A CARD IS ON ONE CREATURE AT A TIME NOW · " + n + " CAME OFF", color: "#ffe733", life: 300, vy: -0.12, size: 14 });
    return n;
}
// ── EQUIP NOW (build 2026-11-07rr; js/cardsui.js equipNowOpen): a card put on from the CARDS screen (the collection, or a pack just opened) onto a follower's slot, its SPECIAL ATTACK, or one of yours ──
// The slot's own rules decide (equipWhyNot, equipSpecialWhyNot, equipPlayerWhyNot), with one more way in: a card kept for good that is not in the hand is TAKEN INTO THE RUN as it goes on, while the hand has room
// (equipNowTakes). Put on a slot holding another card, it SWITCHES them: that card comes off (it stays yours, in the hand or found). Nothing changes when it cannot go on.
function equipNowTakes(id) { return !equipUsable(id) && equipOwns(id) && equipHand.length < equipHandCap(); }
// why `id` cannot go on `who` (a follower, or "you") in `slot` (0 or 1, or "special": a follower's SPECIAL ATTACK), or null
function equipNowWhyNot(who, slot, id) { return who === "you" ? equipPlayerWhyNot(id, slot, true) : slot === "special" ? equipSpecialWhyNot(who, id, true) : equipWhyNot(who, id, slot, true); }
// put it on (taking it into the run first when it must be); true when it went on
function equipNowPut(who, slot, id) {
    if (equipNowWhyNot(who, slot, id)) return false;
    const took = equipNowTakes(id) && equipHandAdd(id);
    const ok = who === "you" ? equipPlayerPut(slot, id) : slot === "special" ? equipSpecialPut(who, id) : equipPut(who, slot, id);
    if (!ok && took) equipHand.splice(equipHand.indexOf(id), 1);   // (nothing went on: the hand as it was)
    return ok;
}
function equipClear(f) { if (f && (f.cards || f.special)) { f.cards = undefined; f.special = undefined; equipRefresh(f); return true; } return false; }   // (EXILE, a re-roll; its special attack too)
// takes off what no longer fits (a role switched, a card out of the hand and not found, a card the registry no longer has); how many came off
function equipValid(f) {
    if (f && f.special) { const sc = equipCard(f.special); if (!sc || !sc.attack || !equipUsable(f.special) || equipFit(f, sc)) f.special = undefined; }   // (its special attack: the same rules)
    const c = f && f.cards; if (!c) return 0;
    let n = 0;
    for (let i = 0; i < EQUIP.followerSlots; i++) {
        const id = c[i]; if (!id) continue;
        const card = equipCard(id);
        if (!card || !equipUsable(id) || equipFit(f, card) || c.indexOf(id) !== i) { c[i] = null; n++; }
    }
    if (!c[0] && !c[1]) f.cards = undefined;
    if (n) equipRefresh(f);
    return n;
}

// ── THE EFFECTS: what the worn cards add ──
// The stats a card's `bonus` can name, and what each one is in the game (no stat is made up: each is a number the game already has for it).
//   attack         ATTACK            the follower's ATK (stats.attack, and its power, which the signature moves read)
//   specialAttack  SPECIAL ATTACK    its SP.ATK (stats.specialAttack): the Mage's ranged shot and each element's special (fire bombs, static field, ice burst, singularity, smoke bomb) are made from it
//   defense        DEFENSE           its DEF (stats.defense): a hit it takes is taken down by it (js/levels.js defenseMult)
//   maxHealth      MAXIMUM HEALTH    its maximum health (js/levels.js: the hp stat's FOLLOWER_HP_MULT)
//   attackSpeed    ATTACK SPEED      the rest between its attacks (js/combat.js followerRest: the basic, elemental and special attacks, and the Mage's shot; a signature move and a technician's ability keep their own timers)
//   damage         DAMAGE DEALT      a share of every hit it deals, whatever the attack (js/helpers.js applyDamage). The game has no damage categories (its attacks are ELEMENTAL and sort only into the basic hit, the element's
//                                    "physical" and its special), so "across all damage categories" is every hit it lands: a burn's own tick has no attacker, so it is not one.
//   cooldown       ABILITY COOLDOWN  the share taken OFF a technician's ability cooldown (js/techabilities.js techCooldown, at every place a cooldown is set): two cards of +0.25 take half off; never more than nine tenths. A card of
//                                    this stat on a brawler or a mage does nothing (they have no ability cooldown), as the Series 2 class cards for technicians need it. The first wait after joining the squad is not a cooldown.
const EQUIP_STATS = { attack: "ATTACK", specialAttack: "SPECIAL ATTACK", defense: "DEFENSE", maxHealth: "MAXIMUM HEALTH", attackSpeed: "ATTACK SPEED", damage: "DAMAGE DEALT", cooldown: "ABILITY COOLDOWN" };
// a follower's total bonus to one stat: ADDITIVE over the cards it wears (two +50% are +1.0), a card counted once, only a card that exists and fits it. Whether the card is in the hand is not asked here: the stats are made before the
// hand is put back on a load (equipSaveApply), and a card out of the hand comes off at once or within half a second (equipHandRemove, equipTick), which makes the stats again.
function equipBonus(f, stat) {
    if (!f) return 0;
    let sum = 0;
    const au = f._aura; if (stat === "attack" && au && au.attack > 0) sum += au.attack;   // (THE MAGE AURAS it stands in, worn or not: their ATK, below)
    const c = f.cards; if (!Array.isArray(c)) return sum;
    for (let i = 0; i < EQUIP.followerSlots; i++) {
        const id = c[i]; if (!id || c.indexOf(id) !== i) continue;
        const card = equipCard(id); if (!card || !card.bonus || equipFit(f, card)) continue;
        const b = card.bonus[stat]; if (typeof b === "number" && isFinite(b)) sum += b;
    }
    if (stat === "attackSpeed" && _equipNow() < (f._ocUntil || 0)) { const oc = equipAbility(f, "overclock"); if (oc) sum += oc.attackSpeed; }   // (OVERCLOCK while it runs: the Series 2 abilities, below)
    return sum;
}
function equipMult(f, stat) { return 1 + equipBonus(f, stat); }   // (1 for a follower with no card)
// after a follower's cards changed: its numbers made again from its base, as a level-up does (js/levels.js), so the bonus is on or off at once and is never added twice. Only a follower that is up and levelled (not a clone, not one
// walking back to be re-rolled, not one that is gone).
function equipRefresh(f) {
    if (!f || f.isFollower !== true || f.dead || f.returningToCrystal || !f.base || !Number.isFinite(f.level) || typeof _applyFollowerLevel !== "function") return false;
    _applyFollowerLevel(f, false); return true;
}

// ── A PROC: an effect on a hit ──
// js/helpers.js applyDamage calls equipOnHit for every hit a follower of yours lands on an enemy (not a reflected hit, not a set amount, not a burn's or a cloud's own tick: those have no attacker). Each proc card the follower wears rolls once, at its chance, and
// a success sets a status on the target through the game's own status code (js/combat.js applyBurn, applyWeaken, applyGlitch, applyKnockback; js/abilities.js applySlow; healUnit). A status already on is REFRESHED (the longer time and the stronger number win),
// never stacked, so a fast hitter keeps one timer going and not many; a status runs out by itself (js/combat.js updateStatusEffects). `dealt` is the health the hit really took.
// A unit in reach of a PROTOTYPE MAGE AURA (a follower or the clone, worn cards or none) rolls each such aura once a hit, at its `status` chance, for that element's own status (_EQUIP_ATTUNED: the Pack 1 Precision card's numbers).
function equipOnHit(src, target, dealt) {
    if (_equipEcho || !src || !target || target === src) return;   // (a hit an ability made, below: no card answers it, so one hit never sets off a chain of them)
    const c = src.cards, worn = Array.isArray(c) && src.isFollower === true;   // (cards are a follower's: the clone only ever comes for an aura)
    if (worn) for (let i = 0; i < EQUIP.followerSlots; i++) {
        const id = c[i]; if (!id || c.indexOf(id) !== i) continue;
        const card = equipCard(id), p = card && card.proc; if (!p || equipFit(src, card) || p.kind === "dewburst") continue;   // (DEWBURST rolls in the MEND it makes bigger: js/elements.js elementMend, equipDewburst)
        if (Math.random() < p.chance) _equipProc(src, target, p, dealt);
    }
    const au = src._aura;
    if (au && au.extras.length) for (const a of au.extras) if (Math.random() < a.status) {
        if (a.el === "blossom") { if (typeof elementMend === "function") elementMend(src, { any: true }); continue; }   // (EVERBLOOM CROWN: a MEND from the one that hit)
        const tp = _equipAttunedProc(a.el); if (tp) _equipProc(src, target, tp, dealt);
    }
    if (worn) _equipAbilitiesOnHit(src, target, dealt);
    if (worn && _equipInBattle(src)) { _equipSplit(src, target, dealt); if (typeof gearPickup === "function") gearPickup(src, target, dealt); }   // (SPECIAL PICKUP: js/gearpieces.js)
}
// SPLIT BOLT (the Mage's Refined class card, 2026-12-21): its basic hit in its turn also strikes the nearest other enemy beside the target, for `share` of what the hit did, once a turn (an ECHO: no card answers it)
function _equipSplit(src, target, dealt) {
    const sp = equipBattle(src, "split"), T = typeof _cb !== "undefined" ? _cb.turn : null; if (!sp || !T || T.who !== "act" || T.f !== src || T.kind !== "basic" || T._eqSplit || !(dealt > 0)) return;
    T._eqSplit = true; let best = null, bd = Infinity;
    for (const a of (_cb.foes || [])) { if (!a || a === target || a.dead || !(a.health > 0)) continue; const d = typeof _cbHexDist === "function" ? _cbHexDist(a, target) : Math.hypot(a.x - target.x, a.y - target.y); if (d <= 1.05 && d < bd) { bd = d; best = a; } }
    if (!best) return; if (T.shape && T.shape.maskSet) T.shape.maskSet.add(best);   // (its shape takes it in: the battle lets the blow land)
    _equipStrike(src, best, dealt * sp.share, "SPLIT BOLT", "#ffe733");
}
// OPPORTUNITY (a Brawler's cards): the share each opening adds to a hit, over the opportunity cards it wears that fit it (js/damage.js dmgApply counts the openings); 0 for anyone else
function equipOpportunity(f) {
    const c = f && f.cards; if (!Array.isArray(c)) return 0;
    let sum = 0;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id); if (card && card.opportunity > 0 && !equipFit(f, card)) sum += card.opportunity; }
    return sum;
}

// ── THE BATTLE EFFECTS AT WORK (the card audit of 2026-12-21: `battle`, equipBattleText above; the battle's own hooks: js/cardbattle.js THE EQUIP CARDS IN A BATTLE) ──
// the battle effect of that kind a unit wears and that fits it (any unit with cards: a Circuit robot's form, should it ever wear one, is read the same), or null
function equipBattle(f, kind) {
    const c = f && f.cards; if (!Array.isArray(c)) return null;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id); if (card && card.battle && card.battle.kind === kind && !equipFit(f, card)) return card.battle; }
    return null;
}
// the energy taken off a card's cost by what it wears: "move" its Secondary (a card attack is not one), "ult" its Ultimate. The cooldown four and LEY LINE (`cost`), ENCORE and SHOWSTOPPER (tactic cards)
function equipCostCut(f, kind) {
    const c = f && f.cards; if (!Array.isArray(c) || (kind !== "move" && kind !== "ult")) return 0; let n = 0;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id); if (!card || equipFit(f, card)) continue;
        const b = card.battle, t = card.tactic; if (b && b.kind === "cost") n += (kind === "move" ? b.sec : b.ult) || 0;
        if (t && (t.kind === "encore" || t.kind === "showstopper") && kind === "ult") n += t.ult || 0; }
    return n;
}
// the round's order (js/cardbattle.js _cbSpeedStart): { tie: wins a tie against an equal speed, tier: tiers up }; VOLTAGE FIELD's ties for your followers in it (its card attack, above)
function equipSpeedEdge(u) {
    const out = { tie: false, tier: 0 }; if (!u) return out;
    const c = u.cards; if (Array.isArray(c)) for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id), b = card && card.battle; if (!b || b.kind !== "speed" || equipFit(u, card)) continue; if (b.tier > 0) out.tier += b.tier; else out.tie = true; }
    if (u._voltUntil > _equipNow()) out.tie = true;
    return out;
}
function _equipInBattle(f) { return typeof cardBattleActive === "function" && cardBattleActive() && typeof _cb !== "undefined" && _cb.phase === "on" && typeof cardBattleSquadHeld === "function" && (cardBattleSquadHeld(f) || (Array.isArray(_cb.foes) && _cb.foes.indexOf(f) >= 0)); }
function _equipFight() { return typeof _cb !== "undefined" ? (_cb.fights || 0) : 0; }
// ── THE TACTIC CARDS AT WORK (EQUIP_TACTICS, above) ──
function equipTactic(f, kind) {   // the tactic of that kind a follower wears, or null
    const c = f && f.cards; if (!Array.isArray(c)) return null;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const card = c[i] ? equipCard(c[i]) : null; if (card && card.tactic && card.tactic.kind === kind && !equipFit(f, card)) return card.tactic; }
    return null;
}
const EQUIP_TACTIC_WINDOW = 120;   // real time: "this round" is these frames (2 seconds)
function _equipTacticKey() { return typeof cardBattleActive === "function" && cardBattleActive() && typeof _cb !== "undefined" ? "r" + _cb.round : "f" + Math.floor(_equipNow() / EQUIP_TACTIC_WINDOW); }
function equipTacticNote(source, target) {   // a follower's hit landed: who has hit this enemy this round (FOLLOW-UP)
    if (Array.isArray(source.cards)) {
        if (target._cbBlock && equipTactic(source, "sapper")) { target._cbBlock = false; _equipSay(target, "BLOCK BROKEN", "#ffb347"); }
        if (!(target.health > 0) && equipTactic(source, "finisher")) source._cbFinisher = true;
        if (_equipInBattle(source)) {
            { const sv = !(target.health > 0) && !target._eqScav ? equipBattle(source, "scavenger") : null; if (sv && typeof _cbEnMake === "function") { target._eqScav = true; let k = 0; for (let i = 0; i < sv.n; i++) if (_cbEnMake(source, equipElementOf(source) || source.element)) k++; if (k) _equipSay(source, "SCAVENGER +" + k + " ENERGY", "#ffe733"); } }   // (SCAVENGER: the enemy it defeats, once)
            if (equipBattle(source, "target_lock")) { const r = typeof _cb !== "undefined" ? _cb.round : 0, F = _equipFight(), L = source._eqLock; if (!L || L.f !== F || L.r !== r) source._eqLock = { f: F, r, now: [target], prev: L && L.f === F && L.r === r - 1 ? L.now : [] }; else if (L.now.indexOf(target) < 0) L.now.push(target); }   // (TARGET LOCK: whom it hit this round, and last round)
        }
    }
    const k = _equipTacticKey(); let h = target._tacHits; if (!h || h.k !== k) h = target._tacHits = { k, by: [] }; if (h.by.indexOf(source) < 0) h.by.push(source);
}
function equipTacticOut(source, target, amount, ask) {   // a wearer's blow on an enemy: what its tactic cards make of it
    if (!source || !Array.isArray(source.cards) || !target || source.team === target.team || !(amount > 0)) return amount;
    let m = 1, t;
    if ((t = equipTactic(source, "flanker")) && typeof followers !== "undefined" && typeof followerNextTo === "function") { const sx = source.x - target.x, sy = source.y - target.y;
        for (const g of followers) if (g && g !== source && !g.dead && g.health > 0 && (g.x - target.x) * sx + (g.y - target.y) * sy < 0 && followerNextTo(g, target, Math.hypot(g.x - target.x, g.y - target.y))) { m += t.bonus; break; } }
    if ((t = equipTactic(source, "follow_up"))) { const h = target._tacHits; if (h && h.k === _equipTacticKey() && h.by.some(g => g !== source)) m += t.bonus; }
    if ((t = equipTactic(source, "shatter")) && (target.slowed > 0 || target.stunned > 0)) { m += t.bonus; if (typeof statusComboNote === "function") statusComboNote(target, "shatter", t.bonus); }   // (A COMBO: js/combat.js)
    if ((t = equipTactic(source, "berserk")) && source.maxHealth > 0) m += t.max * Math.max(0, Math.min(1, 1 - source.health / source.maxHealth));
    if ((t = equipTactic(source, "glass_cannon"))) m += t.bonus;
    if ((t = equipTactic(source, "gambler"))) m *= ask ? t.chance * t.high + (1 - t.chance) * t.low : Math.random() < t.chance ? t.high : t.low;   /* (ask: no dice thrown, its middle: js/attackguess.js) */
    if (_equipInBattle(source)) {   // (THE CARD AUDIT'S battle effects on its blow: TARGET LOCK, HUNTER OPTICS)
        const tl = equipBattle(source, "target_lock"), L = source._eqLock; if (tl && L && L.f === _equipFight() && typeof _cb !== "undefined" && (L.r === _cb.round ? L.prev : L.r === _cb.round - 1 ? L.now : []).indexOf(target) >= 0) m += tl.bonus;
        const iso = equipBattle(source, "isolated"); if (iso && !_equipFoeBeside(target)) m += iso.bonus;
        if (typeof gearMult === "function") m += gearMult(source, target, ask);   // (RUNNING START, ONE SHOT, PATIENT HUNTER, CHORUS: js/gearpieces.js)
    }
    return amount * m;
}
function _equipFoeBeside(t) {   // another of t's side standing on a hex beside it, in the battle (js/cardbattle.js _cbHexDist)
    const side = typeof _cb !== "undefined" && Array.isArray(_cb.foes) && _cb.foes.indexOf(t) >= 0 ? _cb.foes : typeof _cbSquad === "function" ? _cbSquad() : [];
    for (const a of side) if (a && a !== t && !a.dead && a.health > 0 && (typeof _cbHexDist === "function" ? _cbHexDist(a, t) <= 1 : Math.hypot(a.x - t.x, a.y - t.y) <= 1.05)) return true;
    return false;
}
function equipTacticIn(target, source, amount) {   // a hit on a follower that no block cut: BULWARK beside it, or its own FRONTLINER
    const a = equipTacticBulwark(target, amount); if (a !== amount || !source || !Array.isArray(target.cards)) return a;
    const t = equipTactic(target, "frontliner"); if (!t || source.team === target.team || typeof followers === "undefined") return a;
    const d = Math.hypot(target.x - source.x, target.y - source.y); for (const g of followers) if (g && g !== target && !g.dead && g.health > 0 && Math.hypot(g.x - source.x, g.y - source.y) < d - 0.05) return a;
    return a * (1 - t.cut);
}
function equipTacticBlocked(target, source, full, amount) {   // a hit its block has just cut (from `full` to `amount`): what is left of it
    if (!target || !Array.isArray(target.cards)) return amount;
    { const gc = equipTactic(target, "glass_cannon"); if (gc) amount = full * (1 - gc.block); }
    { const ls = equipTactic(target, "last_stand"); if (ls && target.maxHealth > 0 && target.health < target.maxHealth * ls.under) { amount = 0; _equipSay(target, "LAST STAND", "#8fe3ff"); } }
    _equipTacticBlockedFx(target, source); return amount;
}
function _equipTacticBlockedFx(target, source) {
    if (equipTactic(target, "braced")) target._braced = true;
    /* (SHOWSTOPPER's +10% to the meter, gone 2026-12-21: its Ultimate costs 2 less, equipCostCut) */
    { const rp = equipBattle(target, "riposte"), s = source ? (source.by && !source.isFollower ? source.by : source) : null, key = _equipFight() * 1e4 + (typeof _cb !== "undefined" ? _cb.round : 0);   // (RIPOSTE: its basic hit back at the striker, once a turn: a battle's round)
        if (rp && s && s !== target && !s.dead && s.health > 0 && s.team !== target.team && _equipInBattle(target) && target._eqRip !== key && typeof _cbBasicOf === "function" && typeof applyDamage === "function") {
            target._eqRip = key; const b = _cbBasicOf(target); _equipSay(target, "RIPOSTE", "#8fe3ff"); _equipEcho = true; try { applyDamage(s, b.amount, target, null, false, false, b.hit); } finally { _equipEcho = false; } } }
    const th = equipTactic(target, "thorns");
    if (th && source && source !== target && !source.dead && source.team !== target.team && typeof applyDamage === "function") { _equipSay(target, "THORNS", "#7dff9a"); applyDamage(source, Math.max(1, (target.power || 1) * th.share), target, null, true, true); }
}
function equipTacticSpiked(target, source, dmg) {   // SPIKED PLATING: an enemy's close hit on the wearer, a share of it back (js/helpers.js applyDamage, after the hit has landed)
    if (!target || !Array.isArray(target.cards) || !source || source === target || !(dmg > 0)) return; const t = equipTactic(target, "spiked"); if (!t) return;
    const s = source.by && !source.isFollower ? source.by : source; if (!s || s.dead || !(s.health > 0) || s.team === target.team || s.isPlayer) return;
    const d = Math.hypot(s.x - target.x, s.y - target.y); if (typeof followerNextTo === "function" ? !followerNextTo(target, s, d) : d > 1.6) return;
    _equipSay(target, "SPIKED PLATING", "#ffb347"); if (typeof applyDamage === "function") applyDamage(s, Math.max(1, dmg * t.share), target, null, true, true);
}
function equipTacticBraced(source, target) {   // what its blow is multiplied by: BRACED, after a block, once
    if (!source || !source._braced || !target || source.team === target.team) return 1;
    source._braced = false; const b = equipTactic(source, "braced"); if (!b) return 1;
    _equipSay(source, "BRACED", "#ffe733"); return 1 + b.bonus;
}
function equipTacticBulwark(target, amount) {   // a hit on a follower beside a blocking BULWARK
    if (!target || target.isFollower !== true || typeof followers === "undefined" || typeof followerBlocking !== "function" || typeof followerNextTo !== "function") return amount;
    for (const g of followers) { if (!g || g === target || g.dead || !Array.isArray(g.cards) || !followerBlocking(g)) continue; const b = equipTactic(g, "bulwark"); if (b && followerNextTo(g, target, Math.hypot(g.x - target.x, g.y - target.y))) { _equipSay(target, "BULWARK", "#8fe3ff"); return amount * (1 - b.cut); } }
    return amount;
}

// ── THE SERIES 2 ABILITIES (the PROTOTYPE cards; docs/SERIES-2.md; the owner, 2026-11-01: "Prototype unlocks") ──
// A card's `ability` ({ kind, ...its numbers }) works only on a follower the card fits (equipFit), as a bonus does. Where each acts:
//   shellBlock    js/helpers.js applyDamage → equipOnHurt: an enemy's hit is blocked whole while the shell is ready; ready again `every` seconds after a block
//   absorb        equipOnHurt: an enemy's hit that comes `after` seconds or more since the last one does `cut` less
//   regrowth      equipTick: `perSecond` of its maximum HP back every second, while it is up and hurt
//   overclock     equipTick starts it every `every` seconds, for `lasts`; while it runs equipBonus adds its `attackSpeed` (js/combat.js followerRest reads the attack speed at each attack)
//   nova, cleave, chain   equipOnHit: a hit it lands strikes others as well, each an ECHO (_equipEcho): an echo sets off no card, so one hit never chains into many
//   doubleCharge  js/techabilities.js techCooldown → equipChargeSpend: a technician's ability holds a second charge; used, the ability is ready again at once, and the charge refills one cooldown later
function equipAbilities(f) {
    const out = [], c = f && f.cards; if (!Array.isArray(c)) return out;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id); if (card && card.ability && !equipFit(f, card)) out.push(card.ability); }
    return out;
}
function equipAbility(f, kind) { return equipAbilities(f).find(a => a.kind === kind) || null; }
let _equipEcho = false;
function _equipStrike(src, t, dmg, word, col) {
    if (!t || t.dead || !(dmg > 0)) return;
    _equipEcho = true; try { if (typeof applyDamage === "function") applyDamage(t, dmg, src, src.element || null); } finally { _equipEcho = false; }
    if (word) _equipSay(t, word, col);
}
function _equipFoesNear(x, y, r, but) {   // (only what can be seen from the target: an echo strikes at once, and nothing strikes through a wall or a tall object; the owner, 2026-11-06, "Need sight": docs/COMBAT.md §8)
    return (typeof actors !== "undefined" ? actors : []).filter(a => a && a !== but && !a.dead && a.health > 0 && a.team !== "green" && (typeof isHostileTarget !== "function" || isHostileTarget(a)) && Math.hypot(a.x - x, a.y - y) <= r
        && (typeof facilitySeesFrom !== "function" || facilitySeesFrom(x, y, a.x, a.y)));
}
function _equipAbilitiesOnHit(src, target, dealt) {
    for (const a of equipAbilities(src)) {
        if (a.kind === "nova") {   // every `every`th hit: a burst on every enemy within `radius` of the target (the target too), for `share` of its special attack
            src._novaN = (src._novaN || 0) + 1; if (src._novaN % a.every) continue;
            const sp = (src.stats && src.stats.specialAttack) || src.power || 5;
            for (const e of _equipFoesNear(target.x, target.y, a.radius, null)) _equipStrike(src, e, sp * a.share);
            _equipSay(target, "NOVA", "#ffe733"); if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: target.x, y: target.y, color: "#ffe733", radius: a.radius, life: 30 });
        } else if (a.kind === "cleave") {   // every other enemy within `radius` of the target, for `share` of what the hit took
            const near = _equipFoesNear(target.x, target.y, a.radius, target); if (!near.length) continue;
            for (const e of near) _equipStrike(src, e, dealt * a.share); _equipSay(target, "CLEAVE", "#ff9a4a");
        } else if (a.kind === "chain") {   // the nearest other enemy within `radius` of the target, for `share`
            const near = _equipFoesNear(target.x, target.y, a.radius, target); if (!near.length) continue;
            near.sort((p, q) => Math.hypot(p.x - target.x, p.y - target.y) - Math.hypot(q.x - target.x, q.y - target.y));
            _equipStrike(src, near[0], dealt * a.share, "CHAIN", "#8fe3ff");
        }
    }
}
// a hit about to land on a follower of yours (js/helpers.js applyDamage, after its defense and the cap): Shell block and Absorb. Returns what lands. Only an enemy's hit counts (not a hazard's, not a friend's).
function equipOnHurt(f, dmg, source) {
    if (!f || !(dmg > 0) || !source || source === f || source.team === "green") return dmg;
    const now = _equipNow(), sh = equipAbility(f, "shellBlock");
    if (_equipInBattle(f)) {   // IN A CARD BATTLE, BY ITS TURNS (the card audit of 2026-12-21, "Convert to turns"; the rework's rows): TIDE SHELL's first hit of the battle, then again `turns` rounds after a block; AMORPHOUS BODY's first hit in a round after a round nothing hit it
        const F = _equipFight(), r = typeof _cb !== "undefined" ? _cb.round : 0; if (f._eqBat !== F) { f._eqBat = F; f._eqShellR = -1e9; f._eqHurtR = -1e9; }
        if (sh && sh.turns > 0 && r >= f._eqShellR) { f._eqShellR = r + sh.turns; f._eqHurtR = r; _equipSay(f, "BLOCKED", "#8fe3ff"); return 0; }
        const ab = equipAbility(f, "absorb"); if (ab && f._eqHurtR < r - 1) { dmg *= 1 - ab.cut; _equipSay(f, "ABSORBED", "#c77dff"); }
        f._eqHurtR = r; f._hurtAt = now; return dmg;
    }
    if (sh && now >= (f._shellAt || 0)) { f._shellAt = now + Math.round(sh.every * EQUIP_FPS); f._hurtAt = now; _equipSay(f, "BLOCKED", "#8fe3ff"); return 0; }
    const ab = equipAbility(f, "absorb");
    if (ab && now - (Number.isFinite(f._hurtAt) ? f._hurtAt : -1e9) >= ab.after * EQUIP_FPS) { dmg *= 1 - ab.cut; _equipSay(f, "ABSORBED", "#c77dff"); }
    f._hurtAt = now;
    return dmg;
}
// each card tick (equipTick): Regrowth's healing, Overclock's clock, Double charge's spare refilled
function _equipAbilityTick(f) {
    const now = _equipNow(), secs = EQUIP.every / EQUIP_FPS;
    const rg = equipAbility(f, "regrowth");   // (REGROWTH by the real clock only for a card of `perSecond`: REGROWTH SAC's is a battle's turns since 2026-12-21, js/cardbattle.js _cbEquipRound; never in a battle)
    if (rg && rg.perSecond > 0 && !_equipInBattle(f) && f.health > 0 && f.health < f.maxHealth) f.health = Math.min(f.maxHealth, f.health + f.maxHealth * rg.perSecond * secs);
    const oc = equipAbility(f, "overclock");
    if (oc) { if (!(f._ocNext > 0)) f._ocNext = now + Math.round(oc.every * EQUIP_FPS); if (now >= f._ocNext) { f._ocUntil = now + Math.round(oc.lasts * EQUIP_FPS); f._ocNext = now + Math.round(oc.every * EQUIP_FPS); _equipSay(f, "OVERCLOCK", "#ffe733"); } }
    else { f._ocNext = 0; f._ocUntil = 0; }
    if (equipAbility(f, "doubleCharge")) { if (f._abSpare !== 1 && now >= (f._abSpareAt || 0)) f._abSpare = 1; } else { f._abSpare = 0; f._abSpareAt = 0; }
}
// a technician has just used its ability (js/techabilities.js techCooldown, `cd` the wait it would have): with DOUBLE CHARGE and the second charge held, the charge is spent instead; true when it was
function equipChargeSpend(f, cd) {
    if (!f || f._abSpare !== 1 || !equipAbility(f, "doubleCharge")) return false;
    f._abSpare = 0; f._abSpareAt = _equipNow() + cd; return true;
}
function _equipSay(t, text, col) { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text, color: col, size: 11, life: 40, vy: -0.03 }); }
// ATTUNED CORE (Series 2): its wearer's own element's status, the one Pack 1's Precision card of that element sets (its numbers: _EQUIP_ATTUNED, above), at the Attuned Core's own chance
function _equipProc(src, t, p, dealt) {
    if (p.kind === "attuned") { const tp = _equipAttunedProc(equipElementOf(src)); if (tp) _equipProc(src, t, tp, dealt); return; }   // (GROUND's and WATER's own since 2026-12-21: _EQUIP_ATTUNED_OWN)
    if (p.kind === "siphon") { if (typeof healUnit === "function") healUnit(src, dealt * p.share, src); return; }   // (to the follower, whatever the hit killed or not)
    if (p.kind === "dewburst") { if (typeof elementMend === "function") elementMend(src, { any: true, mult: p.mult }); return; }   // (BLOOM's status, set by something else (ATTUNED CORE): a MEND `mult` times as big)
    if (!t || t.dead || !(t.health > 0) || t.team === "green") return;   // (every other effect is for an enemy still standing)
    const frames = _equipStatusFrames(p), tick = typeof DOT_TICK === "number" ? DOT_TICK : 20, dps = p.perTurn > 0 ? p.perTurn / _equipTurnSec() : p.dps || 0;   // (IN TURNS since 2026-12-21: its turns' frames, its damage a turn spread over the turn's ticks)
    if (p.kind === "soak" && typeof applySoak === "function") { if (applySoak(t, frames)) _equipSay(t, "SOAKED", "#5cb8ff"); return; }   // (WATER's, through ATTUNED CORE)
    if (p.kind === "burn" && typeof applyBurn === "function") { if (applyBurn(t, dps * tick / EQUIP_FPS, frames)) _equipSay(t, "BURN", "#ff8844"); }
    else if (p.kind === "poison" && typeof applyWeaken === "function") { if (applyWeaken(t, frames, 1 - p.cut)) _equipSay(t, "POISON", "#88ff44"); }
    else if (p.kind === "glitch" && typeof applyGlitch === "function") { if (applyGlitch(t, frames)) _equipSay(t, "GLITCH", "#ffee55"); }
    else if (p.kind === "slow" && typeof applySlow === "function") {
        const k = 1 - p.cut; if (t.slowed > 0 && t.slowFactor < k) return;   // (a stronger slow it has, a web, is kept: js/techabilities.js does the same)
        if (!(t.slowed > 0)) _equipSay(t, "SLOWED", "#aaeeff"); applySlow(t, frames, k);
    }
    else if (p.kind === "knockback" && typeof applyKnockback === "function") applyKnockback(t, src, p.push);
}

// ── THE PLAYER'S SLOTS: Player cards only (the owner, 2026-11-02: the Universal kind is retired; the player cannot wear auras) ──
// A Player card is a ROLE for one class (its `match`: EQUIP_PLAYER_CARDS, above; the two test cards have none, and fit whatever you are). The rules (approved 2026-11-02, docs/UNIVERSAL-AND-PLAYER-CARDS.md):
//   ITS CLASS      a role goes into a slot only while you are its class ("it needs the matching class"): FOR THE GUNSLINGER
//   ONE AT A TIME  the two slots never hold two roles of one class ("one at a time"), so one role at most is awake: ONE GUNSLINGER ROLE AT A TIME. (Two slots and three classes: a role for each of two classes can be worn, one
//                  awake, the other asleep.)
//   ASLEEP         after a switch of class, a role for the other class stays in its slot, greyed out, and does nothing until you switch back (the owner, 2026-11-02). Asleep is not saved: it is what the class is now
//                  (equipPlayerAwake). So the tick and a load KEEP a role whatever the class (_equipPlayerWhy with `keep`), and only putting one in asks for its class.
function _equipPlayerClass() { return typeof playerClassKey !== "undefined" ? playerClassKey : null; }
// why `id` cannot be in `slot` beside the other slot of `slots`, or null: `keep` asks only what a slot may keep (the tick, a load), not the class you are now
function _equipPlayerWhy(id, slot, slots, keep, take) {   // (take: as equipWhyNot's)
    const c = equipCard(id);
    if (!c) return "NO SUCH CARD";
    if (!equipUsable(id) && !(take && equipNowTakes(id))) return "NOT IN YOUR HAND";
    if (c.kind !== "player") return "PLAYER CARDS ONLY";
    if (slots.some((x, i) => i !== slot && x === id)) return "ALREADY IN THE OTHER SLOT";
    if (!keep && c.match && c.match !== _equipPlayerClass()) return "FOR THE " + _equipClassLabel(c.match);
    if (c.match && slots.some((x, i) => { const o = i !== slot && x ? equipCard(x) : null; return !!o && o.match === c.match; })) return "ONE " + _equipClassLabel(c.match) + " ROLE AT A TIME";
    return null;
}
function equipPlayerWhyNot(id, slot, take) { const c = equipCard(id); if (c && c.kind === "player" && !c.test && !equipPlayerLive()) return "INACTIVE FOR NOW"; return _equipPlayerWhy(id, slot, equipPlayer, false, take); }   // (THE PLAYER CARDS REMOVED FOR NOW: one worn stays in its slot, doing nothing)
function equipPlayerPut(slot, id) {
    if (slot !== 0 && slot !== 1) return false;
    if (id == null) { if (!equipPlayer[slot]) return false; equipPlayer[slot] = null; return true; }
    if (equipPlayerWhyNot(id, slot) || equipPlayer[slot] === id) return false;
    equipPlayer[slot] = id; return true;
}
// is the card in a slot awake (a role of the class you are, or a test card), or asleep (a role of another class)?
function equipPlayerAwake(id) { const c = equipCard(id); return !!c && c.kind === "player" && (!c.match || c.match === _equipPlayerClass()); }
// THE ROLE AWAKE NOW: the Player card in your slots for the class you are (one at most), or null. js/playercards.js asks it at each attack. (Not whether it is still in the hand: a card out of the hand is off the slot by the next tick.)
function equipPlayerRole() {
    const k = _equipPlayerClass(); if (!k || !equipPlayerLive()) return null;   // (REMOVED FOR NOW, 2026-12-21: no role awake)
    for (let i = 0; i < EQUIP.playerSlots; i++) { const c = equipCard(equipPlayer[i]); if (c && c.kind === "player" && c.kit && c.match === k) return c; }
    return null;
}
// a hit's element's own status, with Pack 1's Precision numbers (_EQUIP_ATTUNED): what a role's kit sets on every hit (js/playercards.js)
function equipElementStatus(src, t, el, dealt) { const tp = _equipAttunedProc(el); if (tp) _equipProc(src, t, tp, dealt || 0); }
// how many units wear a card right now (the player's slots count)
function equipWearers(id) {
    let n = equipPlayer.filter(x => x === id).length;
    if (typeof followers !== "undefined") for (const f of followers) if (f && !f.dead && ((f.cards && (f.cards[0] === id || f.cards[1] === id)) || f.special === id)) n++;
    return n;
}

// ── THE MAGE AURAS: who stands in which (each card tick) ──
// A SOURCE is a Mage of yours that is up (not falling, not walking back to be re-rolled) wearing aura cards that fit it. A UNIT in reach is any follower of yours that is up, or the Mutator's clone, within EQUIP_AURA.reach tiles of a
// source (the source too) AND IN THE SAME ROOM (js/facility.js facilityRoomAt: a wall stops an aura; two units outside every room count as one space; with no facility, as in a test's bare sandbox, the distance alone). A unit's auras are `_aura` ({ attack: the ATK share, extras: the Prototype auras, cols: their colours } or null) and `_auraSig` (the card ids, sorted): never saved, worked out again a tick after a load or
// a respawn. When a follower's auras change its stats are made again (equipRefresh; equipBonus adds the ATK), so the bonus comes on as it walks in and goes as it walks out, within a tick (half a second). Enemies never get one.
let _equipAuraHeld = [];    // the units in an aura now (so an aura that ends is taken off them without looking at everyone)
let _equipAuraRings = [];   // the sources and their colours, for the drawing: [{ f, cols }]
function equipAurasOf(f) {   // the aura cards a follower gives off: worn, fitting, each once (none for anyone not up and yours)
    const out = [], c = f && f.cards; if (!Array.isArray(c) || f.dead || f.isFollower !== true || f.team !== "green" || f.returningToCrystal || !(f.health > 0)) return out;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id); if (card && card.aura && !equipFit(f, card)) out.push(card); }
    return out;
}
function _equipAuraColour(el) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === el) : null; return e ? e.color : "#8fe3ff"; }
// the room a unit stands in (null: outside every room), or undefined where there is no facility (a test's bare sandbox): an aura stays in its Mage's room
function _equipRoomAt(x, y) { return typeof facilityRoomAt === "function" && typeof _fp !== "undefined" && _fp && _fp.F ? facilityRoomAt(x, y, _fp.F) : undefined; }
function _equipRoomOf(u) { return _equipRoomAt(u.x, u.y); }
function _equipAuraTick() {
    const src = [], rings = [];
    if (typeof followers !== "undefined") for (const f of followers) {
        const cards = equipAurasOf(f); if (!cards.length) continue;
        const cols = [], room = _equipRoomOf(f); for (const card of cards) { src.push({ f, card, room }); const col = _equipAuraColour(card.aura.el); if (cols.indexOf(col) < 0) cols.push(col); }
        rings.push({ f, cols });
    }
    _equipAuraRings = rings;
    const held = new Set();
    if (src.length) {
        const R2 = EQUIP_AURA.reach * EQUIP_AURA.reach, units = [];
        for (const f of followers) if (f && !f.dead && f.isFollower === true && f.team === "green" && !f.returningToCrystal && f.health > 0) units.push(f);
        for (const u of units) {
            let ids = null; const room = _equipRoomOf(u);
            for (const s of src) { const dx = u.x - s.f.x, dy = u.y - s.f.y; if (dx * dx + dy * dy <= R2 && room === s.room && !(ids && ids.indexOf(s.card.id) >= 0)) (ids || (ids = [])).push(s.card.id); }   // (in reach and in its room; the same aura from two Mages: once)
            if (ids) { _equipAuraSet(u, ids); held.add(u); }
        }
    }
    for (const u of _equipAuraHeld) if (!held.has(u)) _equipAuraSet(u, null);
    _equipAuraHeld = [...held];
}
function _equipAuraSet(u, ids) {
    const sig = ids ? ids.slice().sort().join(",") : "";
    if ((u._auraSig || "") === sig) return false;
    u._auraSig = sig;
    if (!ids) u._aura = null;
    else {
        const au = { attack: 0, extras: [], cols: [] };
        for (const id of ids) { const a = equipCard(id).aura; au.attack += a.attack; if (a.status > 0) au.extras.push(a); const col = _equipAuraColour(a.el); if (au.cols.indexOf(col) < 0) au.cols.push(col); }
        u._aura = au;
    }
    if (u.isFollower === true) equipRefresh(u);   // (its ATK made again; the clone's is read at each hit: js/helpers.js)
    return true;
}
// THE LOOK (the owner: "some minimal way to show a aura ... It should be really subtle as well and reflect the different elements"; docs/UNIVERSAL-AND-PLAYER-CARDS.md): a faint, thin dashed ring on the ground round each Mage giving off
// an aura, at its reach (EQUIP_AURA.reach tiles: an ellipse, the floor being drawn on the slant), in the element's colour, slowly turning; and a tiny glint of that colour beside each unit in it. Several colours: a ring and a glint
// each. THE RING IS ON THE FLOOR OF THE MAGE'S ROOM ONLY (the owner, 2026-11-02: "It shouldn't be displayed or affected in other rooms", then "It shouldn't show up on the walls either"): equipAuraOnTile draws it tile by tile in the
// floor's own pass (js/game.js, beside the Frost Patch's), each floor tile of the Mage's room that the ring crosses drawing its piece, cut to the tile; the walls, the props and the units, drawn after the floor in front of them, cover
// it. The glints are drawn with the world's overlays (equipAuraDraw), beside their units.
const EQUIP_AURA_LOOK = { alpha: 0.22, width: 1.5, dash: [14, 10], turn: 0.3, glint: 3.5 };
const _EQUIP_AURA_BAND = [EQUIP_AURA.reach - 0.71 - 0.4, EQUIP_AURA.reach + 0.71 + 0.1];   // the tiles the ring can cross: a tile's centre within these tiles of the Mage (a tile reaches 0.71 from its centre; the inner colours sit a little inside)
function equipAuraOnTile(tx, ty, px, py) {
    if (!_equipAuraRings.length || typeof ctx === "undefined" || !ctx) return;
    const L = EQUIP_AURA_LOOK, t = _equipNow(), lo = _EQUIP_AURA_BAND[0] * _EQUIP_AURA_BAND[0], hi = _EQUIP_AURA_BAND[1] * _EQUIP_AURA_BAND[1], R = EQUIP_AURA.reach * Math.SQRT2, rx = R * TILE_W, ry = R * TILE_H;
    let room = null, roomKnown = false;
    for (const r of _equipAuraRings) {
        const f = r.f; if (!f || f.dead) continue;
        const dx = tx - f.x, dy = ty - f.y, d2 = dx * dx + dy * dy; if (d2 < lo || d2 > hi) continue;
        if (r.rf !== t) { r.rf = t; r.room = _equipRoomAt(f.x, f.y); }   // (the Mage's room, once a frame)
        if (!roomKnown) { room = _equipRoomAt(tx, ty); roomKnown = true; }
        if (room !== r.room) continue;   // (a tile of another room shows none of it)
        const cx = px + isoDX(f.x - tx, f.y - ty), cy = py + TILE_H + isoDY(f.x - tx, f.y - ty);   // the Mage's ground point, from this tile
        ctx.save(); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + TILE_W, py + TILE_H); ctx.lineTo(px, py + 2 * TILE_H); ctx.lineTo(px - TILE_W, py + TILE_H); ctx.closePath(); ctx.clip();
        ctx.lineWidth = L.width; ctx.setLineDash(L.dash); ctx.globalAlpha = L.alpha;
        for (let i = 0; i < r.cols.length; i++) { ctx.strokeStyle = r.cols[i]; ctx.lineDashOffset = -(t * L.turn + i * 12); ctx.beginPath(); ctx.ellipse(cx, cy, rx - i * 5, ry - i * 2.5, 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
    }
}
function equipAuraDraw() {   // the glints, over the world
    if (!_equipAuraHeld.length || typeof ctx === "undefined" || !ctx || typeof player === "undefined" || typeof canvas === "undefined") return;
    const L = EQUIP_AURA_LOOK, W = canvas.width / 2, H = canvas.height / 2, t = _equipNow();
    const scr = (x, y, o) => { o.x = isoSX(x, y) + W; o.y = isoSY(x, y) + H + TILE_H - (typeof facilityLiftRel === "function" ? facilityLiftRel(x, y) : 0); return o; };
    const p = _equipAuraPt;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const u of _equipAuraHeld) {
        const au = u && u._aura; if (!au || u.dead) continue;
        scr(u.x, u.y, p); if (p.x < -40 || p.x > canvas.width + 40 || p.y < -40 || p.y > canvas.height + 40) continue;
        for (let i = 0; i < au.cols.length; i++) {
            const a = t * 0.04 + i * 2.1 + u.x + u.y, gx = p.x + Math.cos(a) * 16, gy = p.y - 6 + Math.sin(a) * 6, g = L.glint;
            ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 0.15 + i + u.x); ctx.fillStyle = au.cols[i];
            ctx.beginPath(); ctx.moveTo(gx, gy - g); ctx.lineTo(gx + 1, gy - 1); ctx.lineTo(gx + g, gy); ctx.lineTo(gx + 1, gy + 1); ctx.lineTo(gx, gy + g); ctx.lineTo(gx - 1, gy + 1); ctx.lineTo(gx - g, gy); ctx.lineTo(gx - 1, gy - 1); ctx.closePath(); ctx.fill();   // a four-pointed glint
        }
    }
    ctx.restore();
}
const _equipAuraPt = { x: 0, y: 0 };

// ── EACH FRAME (js/game.js, beside partyTick): every EQUIP.every frames, whatever no longer fits comes off; who stands in an aura is worked out; a refund owed is paid ──
function equipTick(force) {
    if (!force && typeof frame === "number" && frame % EQUIP.every) return;
    if (typeof followers !== "undefined") for (const f of followers) if (f && (f.cards || f.special)) { equipValid(f); if (!f.dead && f.cards) _equipAbilityTick(f); }
    equipOneEachSettle();   // (a game saved when several could wear one card: after the cards that no longer fit came off)
    { const kept = [null, null]; for (let i = 0; i < EQUIP.playerSlots; i++) { const id = equipPlayer[i]; if (id && !_equipPlayerWhy(id, i, kept, true)) kept[i] = id; } for (let i = 0; i < EQUIP.playerSlots; i++) if (equipPlayer[i] !== kept[i]) equipPlayer[i] = kept[i]; }   // (each slot against those before it: of two that clash the first stays; a role asleep stays)
    _equipAuraTick();   // (after the cards that no longer fit came off)
    equipRefundTick();
    equipCreditsTick();   // (a save's old ◇ credits, paid as shards once: the card shop, stage 2)
    if (typeof playerRolesTick === "function") playerRolesTick();   // (the Player cards' roles that act on a beat: the relays' areas, ARC WARDEN: js/playercards.js)
}

// ── THE RECORD: what a follower's save entry, and a respawn entry, carry ──
function equipRecord(f) { const c = equipSlots(f); return c[0] || c[1] ? c : undefined; }
function equipSpecialRecord(f) { return f && typeof f.special === "string" ? f.special : undefined; }   // (the record's `special`)
function equipSpecialRestore(f, id) { f.special = typeof id === "string" && id ? id : undefined; return !!f.special; }   // (checked by the tick a moment later, as the slots are)
function equipRestore(f, cards) {   // (not checked against the hand here: the hand is put back after the followers, and the tick checks them a moment later)
    f.cards = undefined; if (!Array.isArray(cards)) return false;
    const c = [typeof cards[0] === "string" ? cards[0] : null, typeof cards[1] === "string" ? cards[1] : null];
    if (c[0] && c[0] === c[1]) c[1] = null;
    if (c[0] || c[1]) f.cards = c;
    return !!f.cards;
}
// the run's save (js/facilitysave.js): the hand, the cards found and the player's slots. The collection is its own key.
// (no credits and no market shelf since the card shop's stage 2: a save's old credits not yet paid out are kept in it as they were, so a reload before the tick loses none)
function equipSaveCollect() { const o = { hand: equipHand.slice(), found: equipFound.slice(), player: equipPlayer.slice() }; if (shopShelfAt) o.shelf = shopShelfAt; if (_equipCreditsOwed > 0) o.credits = _equipCreditsOwed; return o; }
function equipSaveApply(d) {
    if (!d || typeof d !== "object") return false;
    const ids = a => (Array.isArray(a) ? a : []).filter((x, i, all) => typeof x === "string" && equipOwns(x) && all.indexOf(x) === i);
    shopShelfAt = Number.isInteger(d.shelf) && d.shelf >= 0 ? d.shelf % SHOP_MAKERS.length : 0;   // (the card shop's shelf where it was)
    equipOwnedSet(); _equipRetiredOwed = null;   // (A RETIRED CARD in the run's hand or found, not paid already: paid back by equipRetiredRefund once the shards are back; one the collection held is its refund's)
    for (const x of [].concat(Array.isArray(d.hand) ? d.hand : [], Array.isArray(d.found) ? d.found : [])) if (typeof x === "string" && Object.prototype.hasOwnProperty.call(EQUIP_RETIRED, x) && !_equipRetiredPaid.has(x)) { if (!_equipRetiredOwed) _equipRetiredOwed = {}; _equipRetiredOwed[x] = equipRetiredValue(x); }
    equipHand = equipDev === "all" ? Object.keys(equipCards()) : ids(d.hand).slice(0, equipHandCap());
    equipFound = (Array.isArray(d.found) ? d.found : []).filter((x, i, all) => typeof x === "string" && !!equipCard(x) && all.indexOf(x) === i);   // (a card the registry has; found needs no ownership)
    if (equipAllForGood()) {   // (the new game: a game saved with a hand and cards found for its run has them all kept for good, and no hand)
        const own = equipOwnedSet(); let more = false; for (const id of equipFound.concat(equipHand)) if (!own.has(id)) { own.add(id); more = true; }
        if (more) equipWriteOwned(); equipHand = [];
    }
    _equipCreditsOwed = Number.isFinite(d.credits) && d.credits > 0 ? Math.min(EQUIP_CREDITS_CAP, Math.ceil(d.credits)) : 0;   // OLD ◇ CREDITS: paid as shards one for one on the next tick (equipCreditsTick); anything else is read past. A save's old market shelf is read past.
    equipPlayer = [null, null];
    (Array.isArray(d.player) ? d.player : []).slice(0, EQUIP.playerSlots).forEach((id, i) => { if (typeof id === "string" && !_equipPlayerWhy(id, i, equipPlayer, true)) equipPlayer[i] = id; });   // (a role asleep is kept: the class may be put back after the cards)
    return true;
}
// THE RUN'S RETIRED CARDS PAID BACK (js/facilitysave.js, after the save's shards are back), at their sale value, with a line saying so (as js/decks.js deckCutRefund); the shards paid
function equipRetiredRefund() {
    const o = _equipRetiredOwed; _equipRetiredOwed = null; if (!o || typeof shardCount !== "number" || equipDev === "all") return 0; let owed = 0;
    for (const id in o) { if (_equipRetiredPaid.has(id)) continue; owed += o[id]; _equipRetiredPaid.add(id); } if (!(owed > 0)) return 0;
    shardCount += owed; equipWriteOwned(); if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "CARDS CUT OR RETIRED · PAID BACK +\u25c6" + owed, color: "#ffe733", life: 300, vy: -0.12, size: 14 });
    return owed;
}

// ── PACK 1: THE BOOSTER PACK ──
// ASKED (the "Pack 1" brief, 2026-10-30): "Price: 100 coins [the game's currency is shards]. Exactly 4 cards per pack. Eligible rarities: Unrefined, Refined, Precision only. Initial per-slot rarity weights: Unrefined 60%, Refined 30%,
// Precision 10%. Guarantee at least one Precision card in every pack: reserve one of the four slots for the guarantee, then roll the remaining slots using the configured weights. Prevent the same card from appearing twice in a single pack."
// All of it is in EQUIP_PACK, to tune. A pack takes its cards from the cards that name it (c.pack) and are of its kinds and rarities, so no other card can come out of it; a rarity that has run out of cards in this pack is left out of the roll
// (the weights of the others are used as they are), and a pack that cannot be made (too few cards, none of the reserved rarity) is not sold. A card you already have (in the hand, or found this run) is a DUPLICATE: it pays its sale value in shards (the card shop's rules, below) and is not found again.
const EQUIP_PACK = {
    id: "pack1", name: "PACK 1", price: 100, size: 4, energy: 4, tactics: true,   // THE OWNER (2026-11-09, with the energy cards): "Make the pack 50% less, but make 2 of the cards guaranteed energy cards, and 1 card guaranteed 3 rarity": ◆100 → ◆50; its 4 cards were
                                                               // 2 ENERGY CARDS (js/energy.js) and 2 of its own, one of them the guaranteed PRECISION (the third rarity, as before), the other rolled by weight. (It was 4 of its own.)
                                                               // STEP 5 OF THE INSTINCT BATTLES (build 2026-11-17fw; the owner, 2026-12-04, docs/INSTINCT-BATTLES.md §2.1 rule 4: "Booster packs hold 8 cards: 4 energy cards and 4 others, at double today's
                                                               // price; the 4 others mix tactic cards and the older equip cards by the pack's odds"): ◆100, 4 ENERGY CARDS and 4 others, one of them the guaranteed PRECISION, each rolled by weight over
                                                               // its equip cards AND the TACTIC CARDS of the deck (js/decks.js tacticRarity: by cost, up to Precision here; `tactics`), as one pool
    kinds: ["element", "ward"],                                // (its element cards and, since build 2026-11-17ju, the WARDS: EQUIP_WARDS)
    rarities: { unrefined: 60, refined: 30, precision: 10 },   // the weight of each eligible rarity for a slot that is rolled
    guaranteed: { rarity: "precision", count: 1 },             // the slots reserved for a rarity, filled first
    keep: "run",                                               // what a dealt card becomes: "run" (FOUND: worn at once, this run only) or "forever" (owned for good at once)
    unlockNeedsFind: true,                                     // a card a pack deals has to be found before EQUIP.unlockCost shards can keep it for good
};
// THE SERIES 2 PACK, which is BOOSTER PACK 2 (the user, 2026-10-31): the pack that deals the Series 2 cards (EQUIP_SERIES2: species cards and class cards), in the same shape as Pack 1, with the archive's approved rules for Pack 2
// (the Game Design Archive, 2026-10-30): it UNLOCKS AFTER THE PURIFICATION (the owner, 2026-11-01, settling the sources that disagreed; it was "after the first boss", calm or defeated), all SIX rarities are eligible, and every pack holds
// at least one PRECISION-OR-HIGHER card (`guaranteed.orHigher`: the reserved slot is filled from Precision and up, by the pack's own odds among them). ON SALE since build 2026-11-01j (the owner: "Series 2. Pick a price and set the
// odds for the pack and make it to where another rarity is unlocked"): ◆150, odds 50/30/15/5, Unrefined to PROTOTYPE (the rarity it unlocks). Its cards: 63 since the following update's Part 1d (the 20 species cards, the
// Technician's 4, the 18 Mage auras and the 3 Brawler opportunity cards since Build B, 45; and the 18 Player cards, at Prototype: "All 18 together", the owner, 2026-11-02; its eight Brawler and Mage class cards were cut,
// EQUIP_CUT); the price and the odds stay (the owner, 2026-11-02), so its Prototype row is 31 cards and each comes up less often than when it was 13. Before the purification it is on the sheet with its button off
// ("UNLOCKS AFTER THE PURIFICATION"), not rolled, and its cards are not sold as singles yet (shopBuyWhyNot). Its cards are worn, found, unlocked and saved like any card; once it is open the card shop sells any of
// them, a Player card too (a Prototype card's value). Every pack is in EQUIP_PACKS: the roll, the sale, the box and the sheets take a pack and ask nothing of which one it is.
const EQUIP_PACK2 = {
    id: "series2", name: "SERIES 2", price: 150, size: 4, energy: 4, tactics: true,   // PICKED by us at the owner's word ("Pick a price and set the odds", 2026-11-01): half again Pack 1's price, for stronger cards that come later. Halved with Pack 1 (the owner,
                                                               // 2026-11-09: "Make the pack 50% less, but make 2 of the cards guaranteed energy cards, and 1 card guaranteed 3 rarity"): ◆150 → ◆75; 2 ENERGY CARDS and 2 of its own, one the Precision-or-better.
                                                               // DOUBLED AGAIN with Pack 1 at step 5 of the Instinct battles (the owner, 2026-12-04, INSTINCT-BATTLES.md §2.1 rule 4): ◆150, 4 ENERGY CARDS and 4 others, tactic cards among them (up to Prototype:
                                                               // ADRENALINE and DOUBLE TIME, the rare ones), one the Precision-or-better
    kinds: ["subclass", "class", "player", "form", "tactic"],            // species cards (the subclass kind), class cards (the class families), Player cards and, since build 2026-11-06q, the card attacks (the form kind: "Series 2, Prototype") (the player's roles, all Prototype; since Part 1d, once all eighteen were
                                                               // built); never an element card
    eligible: ["unrefined", "refined", "precision", "prototype"],   // THE OWNER (2026-11-01): "Prototype unlocks": Series 2 deals up to PROTOTYPE, the rarity it unlocks beyond Pack 1's Precision; Lustrous joins in a
                                                               // later update (the archive's rule was all six rarities: it is where this is going)
    rarities: { unrefined: 50, refined: 30, precision: 15, prototype: 5 },   // PICKED (as the price): a slot rolled over the four; with the reserved Precision-or-better slot (Prototype 5 in 20) a pack holds a Prototype about 1 time in 3 (1 − 0.75 × 0.95³ ≈ 36%)
    guaranteed: { rarity: "precision", count: 1, orHigher: true },   // APPROVED: at least one Precision-or-higher card in every pack
    unlock: "purified",                                        // DECIDED by the owner (2026-11-01, asked to choose between the sources): on sale once the Sewers are PURIFIED (it was "first_boss": the
                                                               // first boss encounter resolved, calm or defeated, so killing the queen before the water was clean unlocked it)
    keep: "run", unlockNeedsFind: true,
};
// DOUBLE EIGHT'S PACK (the owner, 2026-12-26, asked where players get the budget cards: "A cheap pack in the card shop"; docs/CARD-MAKERS.md 2b): the bargain bin, always on sale. Two different
// cards of DOUBLE EIGHT's eleven (the starter pack's three among them), TWO OF EACH (its 2-PACK: `copies`), no energy. Its cards are in no other pack and are not sold one by one (js/decks.js
// tacticD8). ITS PRICE, ITS TWO-OF-EACH AND THE STARTER THREE BEING IN IT: THE AGENT'S, PROVISIONAL (the owner said cheap; ◆40 is two fifths of Pack 1)
const EQUIP_PACK3 = {
    id: "double8", name: "DOUBLE EIGHT", price: 40, size: 2, energy: 0, tactics: true, pool: "d8", copies: 2,
    kinds: [], rarities: { unrefined: 100 }, guaranteed: { rarity: "unrefined", count: 1 }, keep: "run", unlockNeedsFind: true,
};
const EQUIP_PACKS = [EQUIP_PACK, EQUIP_PACK2, EQUIP_PACK3];
// THE COMPANIES' PACKS (the owner, 2026-12-26: "the shop has a rotating supply of different manufacturers' cards packs, and when you get the cards from the pack, they all have the same border and stuff,
// same look, and you get energy cards from there that match that supplier"; docs/CARD-MAKERS.md §4b): one for each of the seven (js/cardmakers.js), its id the company's: 4 of that company's own cards and
// 4 energy cards it printed, of the two or three elements it works in and no other (the owner, 2026-12-28: "we need to hyper fix all the other companies to focus on 2 to 3 elements"; docs/CARD-REDESIGN.md §6.14). IN PLACE OF PACK 1 AND SERIES 2 on the shelf and as a prize (a chest's, Side Quest's, a robot's first): the two above are kept for the equipment cards that name them and
// for what shares their rules. Between them the seven deal every card those two did. THE AGENT'S, PROVISIONAL: Pack 1's price, size and odds; SERIES 2's Prototype chance where a company has one. ONE
// PRECISION OR BETTER always, as in the two before (the owner, 2026-11-09: "1 card guaranteed 3 rarity"): GRUDGE HEAVY, KELVIN+CROSS and HONEYBANE
// have one Precision card each, so it is in every pack of theirs till they have more; NEWPEAK has none yet, so its sure card is a REFINED one till the owner has seen its PRECISION card (docs/OPEN-QUESTIONS.md).
const EQUIP_PACKS_MAKER = [["grudge", "GRUDGE HEAVY"], ["motherwall", "MOTHERWALL"], ["morewatt", "MOREWATT!"], ["kelvin", "KELVIN+CROSS"], ["honeybane", "HONEYBANE"], ["elsewhere", "ELSEWHERE"], ["newpeak", "NEWPEAK"]].map(([m, name]) => ({
    id: m, maker: m, name, price: 100, size: 4, energy: 4, tactics: true, kinds: [], rarities: { unrefined: 60, refined: 30, precision: 10, prototype: 5 }, guaranteed: { rarity: "precision", count: 1, orHigher: true }, keep: "run", unlockNeedsFind: true,
}));
// GLYPH'S PACK (the owner's own company; the owner, 2026-12-28, by question box: "Two in one", "Energy only", "Any two, by chance"; docs/CARD-MAKERS.md §4f): 4 TWO IN ONE energy cards, each any two of the
// elements found, and nothing else (js/energy.js energyPairRoll). It takes its turn on the shelf with the seven. Not a prize of a chest's, Side Quest's or a robot's: those give a pack with cards for a deck
// in it. ITS PRICE AND THAT: THE AGENT'S, PROVISIONAL (◆60 for 4 energies that each do the work of two; a company's ◆100 is 4 energies and 4 cards).
const EQUIP_PACK_GLYPH = { id: "glyph", maker: "glyph", name: "GLYPH", price: 60, size: 0, energy: 4, energyOnly: true, tactics: false, kinds: [], rarities: {}, guaranteed: { rarity: "unrefined", count: 0 }, keep: "run", unlockNeedsFind: true };
const SHOP_MAKERS = EQUIP_PACKS_MAKER.concat(EQUIP_PACK_GLYPH);   // the packs that take turns on the shelf
// THE SHELF (the same words: "a rotating supply"): three of the eight (the seven companies' and GLYPH's) and DOUBLE EIGHT's, which never leaves. After every battle, won, lost or run from, the first leaves and the next comes in at the end, so
// each company is back within five battles. The run's (its save: equipSaveCollect); a new game begins at the first. The agent's, provisional: three, and a battle a turn
const SHOP_SHELF = { makers: 3 };
let shopShelfAt = 0;   // the first of the three, in SHOP_MAKERS' order
function shopShelfMakers() { const n = SHOP_MAKERS.length; return Array.from({ length: SHOP_SHELF.makers }, (_, i) => SHOP_MAKERS[(shopShelfAt + i) % n]); }
function shopShelf() { return shopShelfMakers().concat(EQUIP_PACK3); }
function shopShelfNext() { return SHOP_MAKERS[(shopShelfAt + SHOP_SHELF.makers) % SHOP_MAKERS.length]; }   // (the one that comes in next)
function shopShelfTurn() { shopShelfAt = (shopShelfAt + 1) % SHOP_MAKERS.length; return shopShelfAt; }   // (a battle over: js/cardbattle.js _cbMarketEnd)
function equipPackPrize(rnd) { return EQUIP_PACKS_MAKER[Math.floor((rnd || Math.random)() * EQUIP_PACKS_MAKER.length) % EQUIP_PACKS_MAKER.length]; }   // a pack given, not bought: any of the seven, an even chance
function equipPackById(id) { return EQUIP_PACKS.find(p => p.id === id) || SHOP_MAKERS.find(p => p.id === id) || null; }
function equipPackOf(c) { return c && c.pack ? equipPackById(c.pack) : null; }   // the pack a card is dealt by, or null (the Crystalline six)
function equipPackOnSale(pack) { return !!pack && Number.isFinite(pack.price) && pack.price >= 0 && !!pack.rarities && !!pack.guaranteed && (pack.size > 0 || (!!pack.energyOnly && pack.energy > 0)); }
function equipPacksOnSale() { return EQUIP_PACKS.filter(equipPackOnSale); }
// the packs on sale whose cards can be had now: not one still locked (Series 2 before the purification is on the sheet, its button saying when it opens, but its cards are not sold as singles yet)
function equipPacksOpen() { return equipPacksOnSale().concat(EQUIP_PACKS_MAKER).filter(p => !equipPackLocked(p)); }
// is the pack still locked (its `unlock` not met)? "purified": the Sewers' water not yet clean (js/quests.js questDone)
function equipPackLocked(pack) {
    if (!pack || !pack.unlock) return false;
    if (pack.unlock === "purified") return !(typeof purifyOpen === "function" && purifyOpen());   /* (open from the start since THE UNDERGROUND: js/quests.js purifyOpen) */
    return false;
}
// the rarities a guarantee may be filled from: the one named, or that one and every rarer one (`orHigher`), rarest last
function equipGuaranteeRarities(pack) { const g = pack && pack.guaranteed; if (!g) return []; const order = EQUIP_RARITIES.map(r => r.id), i = order.indexOf(g.rarity); if (i < 0) return []; return g.orHigher ? order.slice(i) : [g.rarity]; }
// a small seeded generator (mulberry32), so a pack can be rolled the same twice: the tests give a seed; the game gives none and uses Math.random
function equipRng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// BLOOM'S CARDS (build 2026-11-09a; docs/CONVERSION.md §2) are dealt by no pack and sold by no shop until the purification module is installed and has run (js/conversion.js convertReady)
function equipIsBloom(c) { return !!c && (c.match === "blossom" || !!(c.aura && c.aura.el === "blossom") || !!(c.kit && c.kit.el === "blossom")); }
function equipBloomReady(c) { return (!equipIsBloom(c) || (typeof convertReady === "function" && convertReady())) && equipWardReady(c); }   // (and a WARD of an element not in the game yet: not dealt, not sold, equipWardReady)
// DEWBURST (BLOOM's Pack 1 Precision card), worn and fitting: the multiplier its chance gives one of its wearer's MENDs (js/elements.js elementMend): `mult` on a roll under its chance, else 1
function equipDewburst(f) {
    const c = f && f.cards; if (!Array.isArray(c)) return 1;
    for (let i = 0; i < EQUIP.followerSlots; i++) { const id = c[i]; if (!id || c.indexOf(id) !== i) continue; const card = equipCard(id), p = card && card.proc; if (p && p.kind === "dewburst" && !equipFit(f, card) && Math.random() < p.chance) return p.mult; }
    return 1;
}
// BLOOM'S MEND MADE BIGGER (build 2026-11-09a; js/elements.js elementMend asks): its wearer's SAP VEIN or NECTAR HEART (+ their share) and, at its chance, DEWBURST (× its mult). { k: the multiple, dew: DEWBURST rolled }
function bloomMendMult(src) { const dew = equipDewburst(src); return { k: (1 + Math.max(0, equipBonus(src, "mend") || 0)) * dew, dew: dew > 1 }; }
// EQUIPMENT CARDS ARE IN NO PACK (the owner, 2026-12-23: "remove equipment cards from the packs", with SUDS's insect quest paying a first-tier one): a pack deals its energy
// cards and its tactic cards for your decks (equipPackTactics) and nothing else. Owned equipment cards are kept, the shop's singles still sell them, and quest and robot
// prizes still give them; only the packs' pool is empty. (It was: every equip card naming the pack, of its kinds and rarities.)
function equipPackPool(pack) { return []; }
// THE TACTIC CARDS A PACK DEALS (step 5 of the Instinct battles, build 2026-11-17fw; js/decks.js): every tactic card whose rarity (by its cost) the pack's odds allow, as cards of the deck's keys ("tactic:<id>"), rolled
// with the equip cards as one pool (the owner: "the 4 others mix tactic cards and the older equip cards by the pack's odds"); sold as singles by the card shop (shopSinglesKeys)
// dice-effect cards (TEMPER, dice:true) are the second pack's only (owner 2026-12-24); the dice pack proper is not built yet
function equipPackTactics(pack) { pack = pack || EQUIP_PACK; if (!pack.tactics || typeof tacticIds !== "function" || typeof tacticCardOf !== "function") return []; return tacticIds().filter(id => tacticFound(id) && (typeof tacticBanned !== "function" || !tacticBanned(id)) && (typeof tacticD8 === "function" && tacticD8(id)) === (pack.pool === "d8") && !(tacticDef(id) && tacticDef(id).dice && pack.id !== "series2" && !pack.maker) && (!pack.maker || (typeof cardMakerOf === "function" && cardMakerOf(id) === pack.maker)))   /* (DOUBLE EIGHT's cards in its own pack alone, and nothing else in it) */.map(tacticCardOf).filter(c => c && (!pack.eligible || pack.eligible.indexOf(c.rarity) >= 0) && !!pack.rarities && pack.rarities[c.rarity] > 0); }
function equipPackDeals(pack) { return equipPackPool(pack).concat(equipPackTactics(pack)); }   // (everything a pack can deal: its tactic cards for your decks; no equipment cards since 2026-12-23, equipPackPool)
function equipPackCard(id) { return equipCard(id) || (typeof deckKeyKind === "function" && deckKeyKind(id) === "tactic" && typeof tacticCardOf === "function" ? tacticCardOf(deckKeyId(id)) : null); }   // (a dealt id as a card: an equip card, or a tactic card by its deck key)
function equipPackIsTactic(id) { return typeof deckKeyKind === "function" && deckKeyKind(id) === "tactic"; }
// the ids a pack deals (in no set order), or null when it cannot be made (nor from a pack that is not on sale)
function equipPackRoll(seed, pack) {
    pack = pack || EQUIP_PACK; if (!equipPackOnSale(pack) || equipPackLocked(pack)) return null; const rnd = Number.isFinite(seed) ? equipRng(seed) : Math.random;
    if (pack.energyOnly) return [];   // (GLYPH's: its energy is dealt by js/energy.js energyPackDeal)
    const pool = equipPackDeals(pack); if (pool.length < pack.size) return null;
    const left = {}; for (const c of pool) (left[c.rarity] = left[c.rarity] || []).push(c);
    const out = [], take = r => { const l = left[r]; if (!l || !l.length) return false; out.push(l.splice(Math.min(l.length - 1, Math.floor(rnd() * l.length)), 1)[0]); return true; };   // (a card leaves the pool once it is taken: never twice)
    const pickOf = rs => { const total = rs.reduce((n, r) => n + pack.rarities[r], 0); let x = rnd() * total, pick = rs[rs.length - 1]; for (const r of rs) { if (x < pack.rarities[r]) { pick = r; break; } x -= pack.rarities[r]; } return pick; };   // (a rarity by the pack's weights, among those given)
    for (let i = 0; i < pack.guaranteed.count; i++) { const rs = equipGuaranteeRarities(pack).filter(r => left[r] && left[r].length); if (!rs.length || !take(pickOf(rs))) return null; }   // (the reserved slot: the guaranteed rarity, or any rarer one when the guarantee is "or higher")
    while (out.length < pack.size) {
        const rs = Object.keys(pack.rarities).filter(r => left[r] && left[r].length); if (!rs.length) return null;
        take(pickOf(rs));
    }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = out[i]; out[i] = out[j]; out[j] = t; }   // (the reserved card is not always first)
    return out.map(c => c.id);
}
// why a pack cannot be bought now, or null when it can
function equipPackWhyNot(pack, free) {
    pack = pack || EQUIP_PACK;
    if (!equipPackOnSale(pack)) return "NOT ON SALE YET";   // (a pack without its price, odds or reserved slot)
    if (equipPackLocked(pack)) return pack.unlock === "purified" ? "UNLOCKS AFTER THE PURIFICATION" : "UNLOCKS AFTER THE FIRST BOSS";   // (Series 2: once the Sewers are purified, the owner's rule)
    const have = typeof shardCount === "number" ? shardCount : 0, pool = equipPackDeals(pack), gr = equipGuaranteeRarities(pack);
    if (!free && have < packPrice(pack)) return "NEED ◆" + (packPrice(pack) - have) + " MORE";   // (free: a chest's pack, js/chests.js)
    if (pool.length < pack.size || pool.filter(c => gr.indexOf(c.rarity) >= 0).length < pack.guaranteed.count) return "NO CARDS TO FIND";
    return null;
}
// buy and open a pack: the price is paid from the run's shards, the cards are dealt; returns their ids, or null (nothing is paid). free: a chest's pack, or one of a booster box (paid as a box: shopBoxOpen); quiet: no line of its own
function equipPackOpen(seed, pack, free, quiet) {
    pack = pack || EQUIP_PACK; if (equipPackWhyNot(pack, free)) return null;
    const ids = equipPackRoll(seed, pack); if (!ids || ids.length !== pack.size) return null;
    if (!free) shardCount -= packPrice(pack);   // (free: a pack found in a chest, js/chests.js, costs nothing)
    const fresh = [], dupes = [], tactics = []; let paid = 0, forGood = pack.keep === "forever" || equipAllForGood();   // (the new game: every card dealt is yours for good)
    for (const id of ids) {
        if (equipPackIsTactic(id)) { if (typeof tacticAdd === "function") tacticAdd(deckKeyId(id), pack.copies > 1 ? pack.copies : 1);   /* (DOUBLE EIGHT's pack: two of each) */ tactics.push(id); fresh.push(id); continue; }   // (a TACTIC CARD, step 5: one more owned for the run, never a duplicate: js/decks.js)
        if (equipDuplicate(id)) { dupes.push(id); paid += equipSellPrice(equipCard(id)); continue; }   // a card you already have (the collection holds one of each) pays its sale value in shards instead of being found again (docs/CARD-SHOP.md, stage 2; it paid ◇ credits before)
        if (forGood) equipOwnedSet().add(id); else equipFound.push(id);
        fresh.push(id);
    }
    if (forGood) equipWriteOwned();
    if (typeof shardCount === "number") shardCount += paid;
    const energy = typeof energyPackDeal === "function" ? energyPackDeal(Number.isFinite(seed) ? equipRng(seed + 7919) : null, pack.energy || 0, pack.maker) : [];   // its ENERGY CARDS (js/energy.js): 2, guaranteed (the owner: "make 2 of the cards guaranteed energy cards")
    equipPackLast = { pack: pack.id, ids: ids.slice(), fresh, dupes, paid, energy, tactics };
    if (!quiet && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "PACK OPENED · " + (pack.energyOnly ? energy.length + " TWO IN ONE ENERGY" : ids.length + " CARDS"), color: "#ffe733", life: 140, vy: -0.25, size: 14 });
    return ids;
}

// ── THE CARD SHOP'S RULES: what a card is worth, buying any single, selling, the booster box (docs/CARD-SHOP.md, stage 2) ──
// HISTORY (the owner's answers, 2026-10-30): a pack's duplicate paid ◇ CREDITS, 25% of its value, spent on a rotating shelf of six cards that changed every 5 minutes, or the same number of shards. SUPERSEDED (the owner,
// 2026-12-06, docs/CARD-SHOP.md §2a and "Stage 2 answered": "Draft it, no credits just shards"; "Sell for less"; "Build it"): there are no credits and no shelf. Now:
//   SHARDS ONLY  everything is paid in ◆ shards (shardCount) and every sale pays shards. A save that still holds credits (its `credits`) pays them out as shards ONE FOR ONE (a half rounded up), once (equipCreditsTick).
//   VALUES       a card's value is EQUIP_MARKET.values by its rarity (90 to 650, as the market's); an ENERGY CARD has no rarity: EQUIP_MARKET.energy (90, the agent's); a TACTIC CARD by its rarity (js/decks.js tacticRarity).
//   BUYING       ANY card at all is on sale as a single at its value (the owner, §1.4): an equip card new to you is kept for good and found (equipGrant); an energy card or a tactic card is one more in the run's stock.
//                An equip card you hold this run (in the hand or found) cannot be bought again: the collection holds one of each. A card of a pack still locked (Series 2 before the purification) waits for it.
//   SELLING      a card sells for EQUIP_MARKET.sell of its value (6% since 2026-12-29, the owner's yes; it was 10%, the agent's: a Pack 1's cards are worth about ◆982 to buy, so a bigger share would make opening and selling a pack pay more than its ◆100).
//                An equip card sold leaves the collection, the hand and the cards found (and comes off whoever wore it); an energy or tactic card is one fewer. A card in one of your decks (js/decks.js) must be taken
//                out first: only the copies no deck holds can be sold.
//   DUPLICATES   a pack's card you already hold this run (equipDuplicate) cannot be held twice (the collection is a set): it pays its sale value in shards instead. Energy and tactic cards are counted, so a pack's are always kept.
//   THE BOX      EQUIP_MARKET.box.packs packs of one set for the price of EQUIP_MARKET.box.pays (six for five: Pack 1 ◆500, Series 2 ◆750), opened one after another.
// The robots of the Circuit (js/circuit.js) do not shop: nothing of theirs changes.
const EQUIP_MARKET = {
    values: { unrefined: 90, refined: 150, precision: 250, prototype: 350, lustrous: 500, crystalline: 650 },   // a card's value by rarity, in shards (the market's, kept: "Stage 2 answered")
    energy: 90,        // an ENERGY CARD's value (it has no rarity): an Unrefined card's (the agent's, provisional, docs/CARD-SHOP.md §2)
    sell: 0.06,        // the share of its value a card sells for (0.1 until 2026-12-29: a box sold card by card brought more than it cost; the owner's yes to 6%, docs/CARD-SHOP.md)
    box: { packs: 6, pays: 5 },   // a booster box: six packs of one set for the price of five (the agent's draft, approved: "Build it")
};
const EQUIP_CREDITS_CAP = 999999;          // (a save's old credits above this are not believed)
let _equipCreditsOwed = 0;                 // old credits from a save, to be paid as shards on the next tick (equipCreditsTick)
function _equipNow() { return typeof frame === "number" ? frame : 0; }
function equipMarketValue(c) { return c && EQUIP_MARKET.values[c.rarity] || 0; }
function equipDuplicate(id) { const pk = equipPackOf(equipCard(id)); return equipInHand(id) || equipIsFound(id) || (((!!pk && pk.keep === "forever") || equipAllForGood()) && equipOwns(id)); }   // a card you already have this run
function equipSellPrice(c) { return Math.round(equipMarketValue(c) * EQUIP_MARKET.sell); }   // (a pack's duplicate pays this)
// OLD CREDITS PAID OUT (as the cut cards' refund, equipRefundTick): on the first card tick of play, into the run's shards, and the run saved at once; a line says so. Not on the website's background, not before the run has
// begun, never with ?cards=all.
function equipCreditsTick() {
    if (equipDev === "all" || !(_equipCreditsOwed > 0) || typeof shardCount !== "number") return 0;
    if ((typeof attractOn === "function" && attractOn()) || typeof _fp === "undefined" || !_fp || !_fp.saveReady || (typeof gameState !== "undefined" && gameState && gameState.running === false)) return 0;
    const n = _equipCreditsOwed; shardCount += n; _equipCreditsOwed = 0;
    if (typeof facilitySaveWrite === "function") facilitySaveWrite();
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "+◆" + n + " · YOUR ◇ CREDITS ARE SHARDS NOW, ONE FOR ONE", color: "#ffe733", life: 220, vy: -0.2, size: 14 });
    return n;
}
function equipCreditsOwed() { return _equipCreditsOwed; }

// A SHOP KEY names any card the shop sells: an equip card's id, "energy:<element>" or "tactic:<id>" (js/decks.js deckKeyEnergy, deckKeyTactic)
function shopKind(key) { return typeof deckKeyKind === "function" && deckKeyKind(key) ? deckKeyKind(key) : equipCard(key) ? "equip" : null; }
function shopCard(key) {   // the card to draw (its face: js/cardsui.js _cdSlab)
    const k = shopKind(key), id = k && k !== "equip" ? deckKeyId(key) : key;
    return k === "equip" ? equipCard(key) : k === "energy" ? (typeof energyCardOf === "function" ? energyCardOf(id) : null) : k === "tactic" ? (typeof tacticCardOf === "function" ? tacticCardOf(id) : null) : null;
}
// THE PRICE OF THE DAY (THE CARD MARKET, docs/CARD-MARKET.md; js/cardmarket.js marketPrice): a card that is used in the card battles (a tactic card) trades at its base value × its rating / 1000,
// held between half and double; equip and energy cards are never used, so their price is their base value. Buying pays it; a sale pays EQUIP_MARKET.sell of it.
function shopValue(key) {
    const b = shopBaseValue(key);
    return b > 0 && shopKind(key) === "tactic" && typeof marketPrice === "function" ? marketPrice(key, b) : b;
}
// A CARD'S USUAL PRICE: the one it starts at, before your battles move it (js/cardmarket.js marketStart, the tested ratings of 2026-12-29); what TODAY'S MOVERS and "USUALLY" are measured from
function shopUsualValue(key) {
    const b = shopBaseValue(key);
    return b > 0 && shopKind(key) === "tactic" && typeof marketPriceAt === "function" ? marketPriceAt(marketStart(key), b) : b;
}
function shopBaseValue(key) {   // a card's value before the market: EQUIP_MARKET's by its rarity (an energy card EQUIP_MARKET.energy)
    const k = shopKind(key);
    if (k === "equip") return equipMarketValue(equipCard(key));
    if (k === "energy") return typeof energyIdElements === "function" && energyIdElements(deckKeyId(key)).length ? EQUIP_MARKET.energy : 0;   /* (a TWO IN ONE's the same: the agent's, PROVISIONAL) */
    if (k === "tactic") { const id = deckKeyId(key); return typeof tacticIs === "function" && tacticIs(id) ? EQUIP_MARKET.values[tacticRarity(id)] || 0 : typeof TACTIC_CUT !== "undefined" && Object.prototype.hasOwnProperty.call(TACTIC_CUT, id) ? EQUIP_MARKET.values[TACTIC_CUT[id]] || 0 : 0; }   // (a CUT card, js/decks.js TACTIC_CUT: its value by the rarity it had, for paying back an old save's copies alone; it is neither sold nor bought: shopCard has none)
    return 0;
}
// WHAT YOU PAY (THE COMPANIES' REPUTATION, js/reputation.js; the owner, 2026-12-26: "Lower prices"): the price of the day less what your standing with the company that makes it takes off; a pack or a box of
// one company's (its `maker`) the same. What a card is worth, and what a sale or a duplicate pays, is shopValue still
function shopMaker(key) { const k = shopKind(key), id = k === "tactic" ? deckKeyId(key) : k === "equip" ? key : null; return id && typeof cardMakerOf === "function" ? cardMakerOf(id) : null; }
function shopPrice(key) { const v = shopValue(key), m = shopMaker(key); return m && typeof repPrice === "function" ? repPrice(m, v) : v; }
function packPrice(pack) { pack = pack || EQUIP_PACK; return pack.maker && typeof repPrice === "function" ? repPrice(pack.maker, pack.price) : pack.price; }
function shopOff(m) { return m && typeof repOff === "function" ? Math.round(repOff(m) * 100) : 0; }   // (in percent, for a price tag)
function shopSellPrice(key) { return Math.round(shopValue(key) * EQUIP_MARKET.sell); }
// how many of it you hold: an equip card 1 (kept for good, in the hand or found) or 0; an energy card the stock's count; a tactic card the run's
function shopOwned(key) {
    const k = shopKind(key);
    if (k === "equip") return equipOwns(key) || equipUsable(key) ? 1 : 0;
    if (k === "energy") return typeof energyCount === "function" ? energyCount(deckKeyId(key)) : 0;
    if (k === "tactic") return typeof tacticOwned === "function" ? tacticOwned(deckKeyId(key)) : 0;
    return 0;
}
function shopInDecks(key) { let n = 0; if (shopKind(key) !== "equip" && typeof deckList === "function") for (const d of deckList()) n = Math.max(n, deckHas(d, key)); return n; }   // (the most any one deck holds: those copies must stay)
function shopSellable(key) { return Math.max(0, shopOwned(key) - shopInDecks(key)); }
// every card on sale as a single, in order: the gear on sale (OFFBRAND's five: js/gear.js gearSold; not the test cards; BLOOM's once its module has run), the tactic cards, the energy cards of the elements found
function _shopByRarity(cards) { const r = c => EQUIP_RARITIES.findIndex(x => x.id === c.rarity); return cards.slice().sort((a, b) => r(a) - r(b)); }   // (the cheapest first; the registry's order within a rarity)
function shopSinglesKeys() {
    const eq = _shopByRarity(Object.values(equipCards()).filter(c => !c.test && equipBloomReady(c) && equipMarketValue(c) > 0 && (c.kind !== "player" || equipPlayerLive()) && gearSold(c.id))).map(c => c.id);   // (no Player card while they are out for now, 2026-12-21; no gear the sponsors give, js/gear.js)
    const tc = typeof tacticIds === "function" ? tacticIds().filter(id => tacticIs(id) && tacticFound(id) && !!tacticCardOf(id) && !(typeof tacticBanned === "function" && tacticBanned(id)) && !(typeof tacticD8 === "function" && tacticD8(id))).map(deckKeyTactic) : [];
    const en = typeof energyPackPool === "function" ? energyPackPool().map(deckKeyEnergy) : [];
    return eq.concat(tc, en);
}
function shopSellKeys() {   // the cards you hold, in the same order (an energy card held but not dealt, WATER's, too)
    const en = typeof ELEMENTS !== "undefined" && typeof energyCount === "function" ? energyHeld().filter(el => el !== "none").map(deckKeyEnergy) : [];   // (not NEUTRAL: never sold, §9.31)
    return _shopByRarity(Object.values(equipCards()).filter(c => !c.test && shopOwned(c.id) > 0)).map(c => c.id).concat(typeof tacticIds === "function" ? tacticIds().map(deckKeyTactic).filter(k => shopOwned(k) > 0) : [], en);
}
function _shopHave() { return typeof shardCount === "number" ? shardCount : 0; }
// why a single cannot be bought now, or null when it can
function shopBuyWhyNot(key) {
    const k = shopKind(key), v = shopPrice(key); if (!k || !(v > 0) || !shopCard(key)) return "NO SUCH CARD";
    if (k === "energy" && energyParts(deckKeyId(key))) return "ONLY IN GLYPH'S PACK";   // (a TWO IN ONE is no single)
    if (k === "equip") {
        const c = equipCard(key), pk = equipPackOf(c); if (c.test) return "NOT FOR SALE";
        if (c.kind === "player" && !equipPlayerLive()) return "INACTIVE FOR NOW";   // (THE PLAYER CARDS REMOVED FOR NOW, 2026-12-21)
        if (!equipBloomReady(c)) return "AFTER THE PURIFICATION MODULE RUNS";
        if (pk && !equipPackOnSale(pk)) return "NOT ON SALE YET";   // (a pack without its price or odds: its cards wait with it)
        if (pk && equipPackLocked(pk)) return pk.unlock === "purified" ? "UNLOCKS AFTER THE PURIFICATION" : "UNLOCKS AFTER THE FIRST BOSS";
        if (equipUsable(key)) return "YOU HAVE IT";
        if (!gearSold(key)) return gearFrom(key);   // (the sponsors give it, or a robot: js/gear.js)
    }
    return _shopHave() < v ? "NEED ◆" + (v - _shopHave()) + " MORE" : null;
}
function _shopSay(text) { if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text, color: "#ffe733", life: 140, vy: -0.25, size: 14 }); }
function shopBuy(key) {
    if (shopBuyWhyNot(key)) return false;
    const k = shopKind(key), v = shopPrice(key), c = shopCard(key); shardCount -= v;
    let fresh = false;
    if (k === "equip") fresh = equipGrant(key); else if (k === "energy") energyAdd(deckKeyId(key), 1); else tacticAdd(deckKeyId(key), 1);
    _shopSay((fresh ? "BOUGHT, KEPT FOR GOOD · " : "BOUGHT · ") + c.name);
    return true;
}
// why a card cannot be sold now, or null when it can
function shopSellWhyNot(key) {
    if (shopKind(key) === "energy" && deckKeyId(key) === "none") return "KEPT FOR GOOD · YOU NEVER GET ANOTHER";   // (NEUTRAL, the owner, 2026-12-07: "You never get another one"; §9.31)
    const k = shopKind(key); if (!k || !shopCard(key) || !(shopSellPrice(key) > 0)) return "NO SUCH CARD";
    if (k === "tactic" && typeof tacticVault === "function" && tacticVault(deckKeyId(key))) return "YOURS FOR GOOD · THERE IS NO OTHER";   // (the banned cave's: js/vaultcards.js)
    if (equipDev === "all") return "NOT WITH ?cards=all";   // (every card is owned for the look of it: that is not the player's)
    if (k === "equip" && equipCard(key).test) return "NOT FOR SALE";
    if (shopOwned(key) < 1) return "YOU HAVE NONE";
    if (shopSellable(key) < 1) return "IN A DECK · TAKE IT OUT FIRST";
    return null;
}
function shopSell(key) {
    if (shopSellWhyNot(key)) return false;
    const k = shopKind(key), p = shopSellPrice(key), c = shopCard(key);
    if (k === "equip") {   // out of the collection, the hand and the cards found: it comes off whoever wore it (the tick)
        if (equipOwnedSet().delete(key)) equipWriteOwned();
        const h = equipHand.indexOf(key); if (h >= 0) equipHand.splice(h, 1);
        const f = equipFound.indexOf(key); if (f >= 0) equipFound.splice(f, 1);
        equipTick(true);
    } else if (k === "energy") energyAdd(deckKeyId(key), -1); else tacticAdd(deckKeyId(key), -1);
    shardCount += p; _shopSay("SOLD · " + c.name + " · +◆" + p);
    return true;
}
// THE BOOSTER BOX: its price, why it cannot be bought now, and the deed (its packs opened one after another, each as a pack is, free once the box is paid: equipPackOpen)
function shopBoxPrice(pack) { pack = pack || EQUIP_PACK; return packPrice(pack) * EQUIP_MARKET.box.pays; }
function shopBoxWhyNot(pack) {
    pack = pack || EQUIP_PACK; const why = equipPackWhyNot(pack, true); if (why) return why;
    return _shopHave() < shopBoxPrice(pack) ? "NEED ◆" + (shopBoxPrice(pack) - _shopHave()) + " MORE" : null;
}
// returns each pack's deal, { pack, ids, fresh, dupes, paid, energy, tactics } (equipPackLast's, in order), or null (nothing paid); a seed makes the six the same twice (the tests)
function shopBoxOpen(pack, seed) {
    pack = pack || EQUIP_PACK; if (shopBoxWhyNot(pack)) return null;
    const out = [];
    for (let i = 0; i < EQUIP_MARKET.box.packs; i++) { if (!equipPackOpen(Number.isFinite(seed) ? seed + i * 101 : undefined, pack, true, true) || !equipPackLast) break; out.push(equipPackLast); }
    if (!out.length) return null;
    shardCount -= out.length === EQUIP_MARKET.box.packs ? shopBoxPrice(pack) : out.length * packPrice(pack);   // (a box that could not open all six is paid for the packs it opened, at a pack's price)
    _shopSay("BOOSTER BOX OPENED · " + out.length + " PACKS");
    return out;
}
// a card bought (the card shop's singles, shopBuy; Side Quest's shop, js/sidequest.js): new to you, it is kept for good (the collection's record is written at once); and it is found, so it can be worn at once. True when it was new to you.
function equipGrant(id) {
    if (!equipCard(id)) return false;
    const fresh = !equipOwns(id); if (fresh) { equipOwnedSet().add(id); equipWriteOwned(); }
    if (!equipIsFound(id)) equipFound.push(id);
    return fresh;
}
