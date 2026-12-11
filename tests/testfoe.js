// THE TESTS' ENEMY (2026-12-11): the wild creatures are gone from the game (the owner: "Bugs and clones are gone in this new game. No predators"; docs/HEXAGON-SWITCH-PLAN.md), and the only
// fights left are the Circuit's robots: a robot's form is a follower of the red side (js/circuit.js circuitRival; js/helpers.js spawnFollowerAtCrystal with `rival`). The suites that put an
// ant in front of a squad put one of those now. Nothing here is in the game: it is a string a suite runs in its own sandbox once the game's scripts are loaded.
//   __foe(x, y, o)   a robot's form on the open floor nearest (x, y), standing (no walk of its own), in the world's units and none of your lists. o (all optional):
//                      form      an evolved form's id (circuitRival: that form at o.level, its energy cards of its element); none: an unevolved follower made on the red side
//                      element   the unevolved one's element ("none" by default: NO ELEMENT, so the type chart plays no part, as the ants' had no element)
//                      role      the unevolved one's role ("brawler" by default)
//                      level     its level (LEVEL_START by default)
//                      hp        its health and max health
//                      walk      true: it keeps its pace (else it stands: moveSpeed 0)
//                      exact     true: (x, y) as given, not moved onto the nearest open floor
//                      armour    true: the unevolved one keeps its DEF (else none: the ant scout every suite fought had none, so a hit lands as its number)
//   __foes()         every live robot's form in the world
//   __clearFoes()    every one of them out of the world (not felled: nothing is paid)
const FOE = `
globalThis.__foe = function (x, y, o) {
    o = o || {};
    const lv = Number.isFinite(o.level) ? o.level : LEVEL_START;
    let f = null;
    if (o.form) f = circuitRival(o.form, lv, [x, y]);
    else {
        f = spawnFollowerAtCrystal(o.element || (typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : "none"), o.role || "brawler", true);
        if (f) { f.level = lv; f.xp = xpForLevel(lv); _applyFollowerLevel(f, true); f.health = f.maxHealth; }
    }
    if (!f) return null;
    f.team = "red"; f.isRival = true; f.post = null; f.stance = "hold"; f.returningToCrystal = false; f._fpPath = null; f.ultimateCharge = 0; f._moltAt = -1e9;
    const c = !o.exact && typeof _fpNearestCellOpen === "function" ? (_fpNearestCellOpen(x, y) || [x, y]) : [x, y];
    f.x = f.targetX = c[0]; f.y = f.targetY = c[1];
    f.perk = null; f.combatTrait = null; f.naturalTrait = null; f.reflectDamage = false;   // (no perk or trait drawn at random: a plain enemy, as the ant was)
    if (!o.form && !o.armour && f.stats) f.stats = Object.assign({}, f.stats, { defense: 0 });
    if (Number.isFinite(o.hp)) f.health = f.maxHealth = o.hp;
    if (!o.walk) { f.moveSpeed = 0; f.baseMoveSpeed = 0; }
    return f;
};
globalThis.__foes = function () { return actors.filter(a => a && !a.dead && a.isRival && a.team === "red"); };
globalThis.__clearFoes = function () { const gone = actors.filter(a => a && !a.dead && a.isRival && a.team === "red"); for (const a of gone) { a.dead = true; a.deathProcessed = true; a._xpGiven = true; a.progressCounted = true; } actors = actors.filter(a => gone.indexOf(a) < 0); return gone.length; };
`;
module.exports = { FOE };
