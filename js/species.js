// ─────────────────────────────────────────────────────────
//  PERSONALITIES
// ─────────────────────────────────────────────────────────
// THE RANGE (the owner, 2026-11-13: "make it to where the user's stats don't vary or stray too far from the original base stats"; asked how far, chosen: within +-25%): every factor below
// is kept within PERSONALITY_MIN to PERSONALITY_MAX of the base (it was 0.5 to 2.0). The lean of each personality is as it was; only its reach is shorter. assignRole's thresholds below follow
// (a brawler's ATK 12.5 where it was 20). A follower already saved keeps the base it was made with (nothing is migrated).
const PERSONALITY_MIN = 0.75, PERSONALITY_MAX = 1.25;
const PERSONALITIES = {
    aggressive: { attack:1.25, defense:0.75, speed:1.2,  specialAttack:1.0,  accuracy:0.8,  will:1.0,  hp:1.0,  resonance:1.0 },
    cautious:   { attack:0.8,  defense:1.25, speed:0.75, specialAttack:0.8,  accuracy:1.2,  will:1.2,  hp:1.25, resonance:0.8 },
    cunning:    { attack:1.0,  defense:0.8,  speed:1.25, specialAttack:1.25, accuracy:1.25, will:0.8,  hp:0.8,  resonance:1.2 },
    stoic:      { attack:1.0,  defense:1.25, speed:0.8,  specialAttack:0.8,  accuracy:1.0,  will:1.25, hp:1.25, resonance:0.75 },
    wild:       { attack:1.25, defense:0.75, speed:1.25, specialAttack:0.75, accuracy:0.75, will:0.75, hp:0.8,  resonance:1.25 }
};

const PERSONALITY_KEYS = Object.keys(PERSONALITIES);

// Base stat block — all followers start from this
const BASE_STATS = {
    hp:            20,
    defense:       10,
    attack:        10,
    speed:         10,
    specialAttack: 10,
    accuracy:      10,
    will:          20,
    resonance:     0    // always starts at 0, builds in play
};

function applyPersonality(personalityKey) {
    const p = PERSONALITIES[personalityKey];
    if (!p) return { ...BASE_STATS };
    return {
        hp:            Math.round(BASE_STATS.hp            * p.hp),
        defense:       Math.round(BASE_STATS.defense       * p.defense),
        attack:        Math.round(BASE_STATS.attack        * p.attack),
        speed:         Math.round(BASE_STATS.speed         * p.speed),
        specialAttack: Math.round(BASE_STATS.specialAttack * p.specialAttack),
        accuracy:      Math.round(BASE_STATS.accuracy      * p.accuracy),
        will:          Math.round(BASE_STATS.will          * p.will),
        resonance:     0
    };
}

// THE FOLLOWER TYPES. What a follower IS (its role) comes from its personality's stat block (assignRole below): aggressive and wild are BRAWLERS, cautious and cunning are MAGES (the code's
// "sniper"), stoic is the TECHNICIAN (the code's "camper"). A follower has its type and its element when it is found (or recruited at the Crystal, js/clone.js: a draw), and keeps them: the player can neither
// choose nor change them, and makes a follower better by evolving it (js/evolution.js). The ids are the roles', which saves and tests know them by; the label is roleLabel (js/config.js).
const FOLLOWER_TYPES = {
    brawler: { id: "brawler", colour: "#ff6a3d", personalities: ["aggressive", "wild"] },
    sniper:  { id: "sniper",  colour: "#b46bff", personalities: ["cautious", "cunning"] },
    camper:  { id: "camper",  colour: "#19e6c1", personalities: ["stoic"] },
};
const FOLLOWER_TYPE_ORDER = ["brawler", "sniper", "camper"];
// A personality of the type (random among its few), or any personality when the type is none of the three.
function personalityForType(type) {
    const t = FOLLOWER_TYPES[type]; if (!t) return PERSONALITY_KEYS[Math.floor(Math.random() * PERSONALITY_KEYS.length)];
    return t.personalities[Math.floor(Math.random() * t.personalities.length)];
}

// Role is derived automatically from stat branch dominance
// Physical branch: hp + defense + attack + speed
// Magic branch:    specialAttack + accuracy + will
// Hybrid: high attack AND high will — uses both branches
function assignRole(stats) {
    // Hybrid: high in both attack AND specialAttack
    if (stats.attack >= 12 && stats.specialAttack >= 12) return "hybrid";
    // Brawler: attack-dominant — lax threshold (12 since the range was cut to +-25%: an aggressive or wild follower's ATK is 12.5)
    if (stats.attack >= 12) return "brawler";
    // Sniper: accuracy or specialAttack dominant
    if (stats.specialAttack >= 12 || stats.accuracy >= 12) return "sniper";
    // Camper: defensive/will dominant
    if (stats.defense >= 12 || stats.will >= 24) return "camper";
    // Fallback — split between brawler and sniper randomly
    return Math.random() < 0.45 ? "brawler" : "sniper";
}

// (THE SPECIES SYSTEM, the creatures' species and classes (ant, beetle, scorpion, spider, mantis, moth), their legacy class table and the clone cost table stood here till 2026-12-11:
//  removed with every creature and the clone system, the owner: "Bugs and clones are gone in this new game. No predators"; docs/HEXAGON-SWITCH-PLAN.md. Kept in git history.)
