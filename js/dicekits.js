// THE SPECIES' DICE KITS (docs/DICE-SPECIES-KITS.md; the owner, 2026-12-25, face by face in interviews: "I want them to be specific to the species that's conducting it"): what each species' own faces do in a
// card battle, yours and a robot's alike. js/dicecore.js holds the die (its faces, rolls, links, builds); this file, the faces' effects; js/cardbattle.js and js/helpers.js call it by the hooks at the
// foot. Two rules hold for all: A LINKED face shares what is good and never its price (`own`: the one that rolled it); numbers do not multiply over a link, the best counts (js/dicecore.js).
// Every number is the agent's, PROVISIONAL, from the options the owner picked from.
const DICE_KIT = { looseOpen: 1.25, course: 0.15, legLow: 0.5, calm: 2, room: 0.2, dock: 5, reroute: 0.10 };   // LOOSE BRICK's harder hits; NEW COURSE a layer; under this health 2 hexes farther; the Ultimate's energy off; the most a hit takes; hexes; an energy's cut
// DICE LEVELS (the owner, 2026-12-25: "You can upgrade the followers' dice outside of the battle by modifying its effects, or adding a multiplier to its effects. That way it's quick and easy, and it's
// like, I don't know, 50 to 100 shards each upgrade"; "Level up one effect", "3 levels, rising price", "A few per follower", "A small bonus of its own"; the list approved, "Approve the list and both
// suggestions"): each face's number as born and at levels 1, 2 and 3, and the words of it ({}: the number, in %). A face with no number of its own has a bonus, 0 as born. A follower keeps
// its levels for good (a.diceLv, saved); one whose face has left its die with a change of behaviour waits for it, and still counts among the six.
const DICE_LEVELS = { price: [50, 75, 100], most: 6, robots: [0, 2, 4, 6] };   // (robots: the arena's, each form's levels by stage)
const DICE_LEVEL = {
    loosebrick: [[0.4, 0.5, 0.6, 0.7], "+{} damage"], halfburied: [[0.2, 0.25, 0.3, 0.35], "{} harder to hit"], groundswell: [[0, 0.1, 0.2, 0.3], "the pushed take {} of its basic hit"], newcourse: [[0.45, 0.5, 0.55, 0.6], "up to {} weaker"],
    standing: [[0, 0.05, 0.1, 0.15], "takes {} less while it holds"], carvedin: [[0, 0.04, 0.07, 0.1], "heals {} when it plays one"],
    bitestep: [[0, 0.05, 0.1, 0.15], "that attack +{} damage"], kickleg: [[0.08, 0.06, 0.04, 0.02], "costs {} health"], threeleg: [[0, 0.02, 0.04, 0.06], "heals {} after a MOVE"], spinecage: [[0.25, 0.3, 0.35, 0.4], "{} less from beside"],
    clawcarapace: [[0, 0.05, 0.1, 0.15], "that attack +{} damage"], regrow: [[0.1, 0.13, 0.16, 0.2], "heals {}"],
    jumpsgap: [[0.3, 0.4, 0.5, 0.6], "{} to the second enemy"], thinsout: [[0.25, 0.2, 0.15, 0.1], "its own attack {} weaker"], landsahead: [[0, 0.1, 0.2, 0.3], "enemies beside its landing take {} of its basic hit"], banksfire: [[0, 0.03, 0.06, 0.09], "heals {} if nothing hit it"],
    visitor: [[0, 0.05, 0.1, 0.15], "+{} damage with a borrowed element"], calm: [[0, 0.05, 0.1, 0.15], "that Ultimate +{} damage"],
    shutson: [[0, 0.05, 0.1, 0.15], "the caught one takes {} more"], roomdeeper: [[0.5, 0.4, 0.3, 0.2], "its own attacks {} weaker"], draghouse: [[0, 0.03, 0.06, 0.09], "heals {} as it blocks"], shutlid: [[0.4, 0.45, 0.5, 0.55], "takes {} less"],
    roomfortwo: [[0.4, 0.45, 0.5, 0.55], "those hits {} weaker"], closedearly: [[0, 0.05, 0.1, 0.15], "takes {} less while blocking"],
    dentback: [[0.25, 0.35, 0.45, 0.55], "adds {} of the damage it took"], dentslide: [[0.25, 0.3, 0.35, 0.4], "the first hit {} weaker"], pours: [[0, 0.05, 0.1, 0.15], "takes {} less in a round it moved"], ripples: [[1 / 3, 0.4, 0.45, 0.5], "passes {} on"],
    ondisplay: [[0, 0.05, 0.1, 0.15], "+{} damage with a borrowed element"], passeson: [[0, 0.03, 0.06, 0.09], "whoever plays one heals {}"],
    onetrack: [[0.3, 0.4, 0.5, 0.6], "+{} on the same enemy"], altitude: [[0, 0.05, 0.1, 0.15], "hits from afar {} weaker"], docks: [[0, 0.05, 0.1, 0.15], "it and that ally take {} less that round"], reroute: [[0.3, 0.35, 0.4, 0.45], "up to {} less"],
    seenbefore: [[0.5, 0.55, 0.6, 0.65], "the repeat {} weaker"], nothingwasted: [[0, 0.05, 0.1, 0.15], "its next attack +{} damage"],
    double: [[2, 2.15, 2.3, 2.45], "x{} damage"], fumble: [[0.1, 0.08, 0.06, 0.04], "costs it {} health"], coil: [[0, 0.03, 0.06, 0.09], ""],   // (COIL's words by class: diceLevelWords; its number here the Technician's heal)
};
const DICE_COIL_STEP = { brawler: 0.1, sniper: 0.05, camper: 0 };   // (COIL's damage a level, by class; a Technician heals)
function diceLevelNum(face, lv) { const D = DICE_LEVEL[face]; return D ? D[0][Math.max(0, Math.min(3, lv | 0))] : 0; }
function diceLevelOf(u, face) { const n = u && u.diceLv && Number(u.diceLv[face]); return DICE_LEVEL[face] && n > 0 ? Math.min(DICE_LEVELS.price.length, Math.floor(n)) : 0; }
function diceLevelCount(u) { let n = 0; for (const f in DICE_LEVEL) n += diceLevelOf(u, f); return n; }
function diceLevelWords(u, face, lv) {
    if (face === "coil" && u.role !== "camper") return "x" + ((DICE_BATTLE.coilMult[u.role] || DICE_BATTLE.coilMult.brawler) + lv * (DICE_COIL_STEP[u.role] !== undefined ? DICE_COIL_STEP[u.role] : DICE_COIL_STEP.brawler)).toFixed(2).replace(/0$/, "") + " damage";
    const v = diceLevelNum(face, lv); return (face === "coil" ? "heals {}" : DICE_LEVEL[face][1]).replace("{}", face === "double" ? v.toFixed(2).replace(/0$/, "") : Math.round(v * 100) + "%");
}
function diceLevelWhyNot(u, face) {   // why the next level cannot be bought now ("": it can)
    if (!u || !DICE_LEVEL[face]) return "NOT AN EFFECT"; if (typeof _diceB !== "undefined" && _diceB) return "OUTSIDE BATTLE"; if (diceCoreOf(u).unformed) return "EVOLVE IT FIRST"; if (diceCoreOf(u).faces.indexOf(face) < 0) return "NOT ON ITS DIE";
    const lv = diceLevelOf(u, face); if (lv >= DICE_LEVELS.price.length) return "AT ITS TOP"; if (diceLevelCount(u) >= DICE_LEVELS.most) return "ALL " + DICE_LEVELS.most + " USED";
    return typeof shardCount === "number" && shardCount >= DICE_LEVELS.price[lv] ? "" : "NEEDS \u25c6" + DICE_LEVELS.price[lv];
}
function diceLevelUp(u, face) {   // the next level bought, the shards paid, the run saved
    if (diceLevelWhyNot(u, face)) return false; const lv = diceLevelOf(u, face); shardCount -= DICE_LEVELS.price[lv]; if (!u.diceLv) u.diceLv = {}; u.diceLv[face] = lv + 1;
    if (typeof facilitySaveWrite === "function") { try { facilitySaveWrite(); } catch (e) {} } return true;
}
function diceLevelsRead(o) {   // a save's levels, cleaned: only real effects, whole levels, six at most; none: undefined
    if (!o || typeof o !== "object") return undefined; const out = {}; let n = 0; for (const f in DICE_LEVEL) { const k = Math.min(DICE_LEVELS.price.length, Math.floor(Number(o[f]) || 0), DICE_LEVELS.most - n); if (k > 0) { out[f] = k; n += k; } } return n ? out : undefined;
}
function diceRobotLevels(u, stage) {   // THE ARENA'S ROBOTS: a form's levels by stage, on its first colour's face and its unique one, by turns
    const n = DICE_LEVELS.robots[Math.max(1, Math.min(DICE_LEVELS.robots.length, stage | 0)) - 1], F = diceCoreOf(u).family, S = DICE_SURVIVAL[F], L = [S.flavor[S.primary][0], DICE_FAMILIES[F].signature], o = {};
    for (let i = 0; i < n; i++) o[L[i % 2]] = (o[L[i % 2]] || 0) + 1; u.diceLv = n ? o : undefined; return u.diceLv;
}
const DICE_KIT_NUM = ["loosebrick", "newcourse", "halfburied", "spinecage", "shutlid", "dentback", "dentslide", "onetrack", "reroute"];   // (the faces with a number of their own: TEMPER, and a link of the same face, make it stronger)
function _dkOn() { return typeof _diceB !== "undefined" && !!_diceB && typeof _cb !== "undefined" && _cb.phase === "on"; }
function _dkSt(u) {   // what a creature carries through the battle: whom it struck, who struck it, what it took, its orders' kinds
    if (!_dkOn() || !u) return null; if (!_diceB.kit) _diceB.kit = new Map(); let s = _diceB.kit.get(u);
    if (!s) { s = { track: { turn: null, cur: null, prev: null }, seen: null, took: {}, courseR: 0, course: new Set(), hitEl: null, lastEl: null, now: null, was: null, act: null, land: null, held: 0, calm: 0, hitR: 0 }; _diceB.kit.set(u, s); } return s;
}
function _dkFace(u, face, own) { if (!_dkOn() || !u || u.dead) return null; return diceLiveFaces(u).find(f => f.face === face && !(own && f.link)) || null; }
function _dkBy(s) { return s && s.by && !s.isFollower ? s.by : s; }
function _dkSide(u) { return typeof _psAllies === "function" ? _psAllies(u) : []; }
function _dkFoes(u) { return typeof _psEnemies === "function" ? _psEnemies(u) : []; }
function _dkBeside(a, b) { return !!a && !!b && a !== b && _cbHexDist(a, b) <= 1; }
function _dkSay(u, words, col) { if (typeof _psLog === "function") _psLog(u, words); if (typeof _psWord === "function") _psWord(u, words.split(" \u00b7 ")[0], col || diceLiveColor(u)); }
function _dkTurn() { return _cb.turn || {}; }
function _dkV(f) { return diceLevelNum(f.face, f.lv); }   // a live face's number, at its level
function _dkUp(u, face, own) { const f = _dkFace(u, face, own); return f ? _dkV(f) : 0; }
function _dkHeal(u, k, words) { const n = u && !u.dead && u.health > 0 ? Math.min(u.maxHealth - u.health, u.maxHealth * k) : 0; if (!(n > 0)) return; u.health += n; if (_dkOn()) _dkSay(u, words + " \u00b7 +" + Math.max(1, Math.round(n)) + " HEALTH", "#7dff9a"); }
function _dkEnergyOn(u) { return (typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(u) : []).concat(typeof circuitEnergyOf === "function" ? circuitEnergyOf(u) : []); }
function _dkAttacks(s) { return !!s && s.now === "attack"; }

// ── AS A FACE IS ROLLED OR SHARED (js/dicecore.js diceRoll, diceLinkAll) ──
function diceKitRolled(u, face, lv) {
    if (face === "banksfire" && _diceHooks.energy) _diceHooks.energy(u, 1);
    if (face === "regrow") _dkHeal(u, diceLevelNum(face, lv), "GROWS IT BACK");
    if (face === "coil" && u.role === "camper") _dkHeal(u, diceLevelNum(face, lv), "COIL");
}

// ── THE DAMAGE (js/helpers.js applyDamage, in its order) ──
// the element its attack is of: ANOTHER VISITOR the last energy put on it, ON DISPLAY its own or the last that hit it, whichever is stronger there
function diceKitElement(source, element, target) {
    const s = _dkBy(source), st = _dkOn() ? _dkSt(s) : null; if (!st) return element;
    st.borrow = 0; if (_dkFace(s, "visitor") && st.lastEl && st.lastEl !== "none") { if (st.lastEl !== s.element) st.borrow = _dkUp(s, "visitor"); return st.lastEl; }
    if (_dkFace(s, "ondisplay") && st.hitEl && st.hitEl !== "none" && target && target.element && getElementMultiplier(st.hitEl, target.element) > getElementMultiplier(element || s.element, target.element)) { st.borrow = _dkUp(s, "ondisplay"); return st.hitEl; }
    return element;
}
function diceKitStrike(source, target) {   // every blow on another, before it can be dodged: whom this attack is on (ONE TRACK), and the kind the enemy will remember
    const s = _dkBy(source), st = _dkOn() ? _dkSt(s) : null; if (!st) return; const T = _dkTurn(), k = st.track; if (k.turn === T) return; k.turn = T; k.prev = k.cur; k.cur = target;
}
// does this blow do nothing? GAINS ALTITUDE (from beside), KICKING LEG and THINS OUT (the first)
function diceKitEvade(source, target) {
    if (!_dkOn() || !target) return false; const s = _dkBy(source); if (!s || _dkSide(target).indexOf(s) >= 0) return false;
    if (_dkFace(target, "altitude") && _dkBeside(s, target)) { _dkSay(target, "TOO HIGH \u00b7 A HIT FROM BESIDE MISSES"); return true; }
    const f = diceLiveFaces(target).find(x => (x.face === "kickleg" || x.face === "thinsout") && !x.used); if (!f) return false; f.used = true;
    if (f.face === "thinsout") { _dkSay(target, "THINS OUT \u00b7 IT PASSES THROUGH"); return true; }
    if (!f.link) target.health = Math.max(1, target.health - (target.maxHealth || target.health) * _dkV(f));
    _dkSay(target, "KICKS OFF A LEG" + (f.link ? "" : " \u00b7 \u2212" + Math.round((target.maxHealth || 0) * _dkV(f)) + " HEALTH")); return true;
}
// ROOM FOR TWO: the most hurt ally beside it shelters inside; who takes the blow, or null
let _dkIn = false;
function diceKitShelter(target, source) {
    if (_dkIn || !_dkOn() || !target) return null; const s = _dkBy(source), L = _dkSide(target); if (!s || L.indexOf(s) >= 0) return null;
    for (const m of L) { if (m === target || !_dkFace(m, "roomfortwo", true) || !_dkBeside(m, target)) continue;
        const hurt = L.filter(a => a !== m && _dkBeside(a, m) && a.health < a.maxHealth).sort((a, b) => a.health / a.maxHealth - b.health / b.maxHealth)[0]; if (hurt === target) return m; }
    return null;
}
function diceKitSheltered(m, target, amount, source, element, hit) { _dkIn = true; try { _dkSay(m, "ROOM FOR TWO \u00b7 IT TAKES " + _cbLogName(target) + "'S HIT"); applyDamage(m, amount * (1 - _dkUp(m, "roomfortwo", true)), source, element, false, false, hit); } finally { _dkIn = false; } }
// a face's part of a blow it deals (js/dicecore.js diceDamageMult) and of one it takes (diceIncomingCut); null: none now
function diceKitMult(f, u, target) {
    const t = DICE_TEMPER_STEP * (f.temper || 0), v = _dkV(f), T = _dkTurn();
    if (f.face === "loosebrick") return 1 + v + t;
    if (f.face === "onetrack") { const st = _dkSt(u); return st && target && st.track.prev === target ? 1 + v + t : null; }
    if (f.face === "bitestep" || (f.face === "clawcarapace" && T.kind !== "move" && T.kind !== "ult")) return v ? 1 + v : null;
    if (f.link) return null;
    return f.face === "thinsout" || f.face === "roomdeeper" ? 1 - v : null;
}
// what is not a live face's: a borrowed element's (ANOTHER VISITOR, ON DISPLAY), a calm round's Ultimate, the attack after a wasted one, the one a mollusk holds
function diceKitBonus(source, target) {
    if (!_dkOn()) return 1; const s = _dkBy(source), st = _dkSt(s), t = _dkSt(target), T = _dkTurn(); if (!st || !t) return 1; let k = 1 + (st.borrow || 0);
    if (T.kind === "ult" && st.calm === _cb.round) k += st.calmUp || 0;
    if (st.wasteUp) { if (!st.wasteT) st.wasteT = T; if (st.wasteT === T) k += st.wasteUp; else st.wasteUp = st.wasteT = 0; }
    if (diceKitHeld(target)) k += t.heldUp || 0; return k;
}
function diceKitGuard(target) { const st = _dkOn() ? _dkSt(target) : null; return st && st.dockR === _cb.round ? 1 - st.dockUp : 1; }   // (DOCKS ON's round beside its ally: the two of them)
function diceKitCut(f, u, source) {
    if (!_dkOn()) return null; const K = DICE_KIT, st = _dkSt(u), s = _dkBy(source), T = _dkTurn(), up = 0.1 * (f.temper || 0); if (!st) return null;
    switch (f.face) {
    case "loosebrick": return f.link ? null : K.looseOpen;
    case "newcourse": { if (st.courseR !== _cb.round) { st.courseR = _cb.round; st.course = new Set(); } const n = [...st.course].filter(x => x !== T).length; st.course.add(T); return n ? 1 - Math.min(_dkV(f), n * (K.course + up / 2)) : null; }
    case "spinecage": return s && _dkBeside(s, u) ? 1 - _dkV(f) - up : null;
    case "shutlid": return _dkAttacks(st) ? null : 1 - _dkV(f) - up;
    case "dentslide": if (!f.at) f.at = T; return f.at === T ? 1 - _dkV(f) - up : null;
    case "ripples": return 1 - _dkV(f);
    case "standing": return _dkV(f) && diceKitStand(u) ? 1 - _dkV(f) : null;
    case "pours": return _dkV(f) && st.movedR === _cb.round ? 1 - _dkV(f) : null;
    case "closedearly": return _dkV(f) && u._cbBlock ? 1 - _dkV(f) : null;
    case "altitude": return _dkV(f) && s && !_dkBeside(s, u) ? 1 - _dkV(f) : null;
    case "reroute": { const n = Math.min(_dkV(f) + up, _dkEnergyOn(u).length * (K.reroute + up / 3)); return n > 0 ? 1 - n : null; }
    case "seenbefore": return st.seen && s && st.seen.by === s && st.seen.turn !== T && st.seen.kind === st.kindIn ? 1 - _dkV(f) : null;
    }
    return null;
}
function diceKitIn(target, hit) { const st = _dkOn() ? _dkSt(target) : null; if (st) st.kindIn = (hit && hit.which) || "other"; }   // (the kind of attack coming in: SEEN IT BEFORE)
function diceKitAdd(source) {   // DENT COMES BACK: a quarter of what it took last round, once an attack
    const s = _dkBy(source), f = _dkFace(s, "dentback"); if (!f) return 0; const st = _dkSt(s), T = _dkTurn(); if (st.dentT === T) return 0; st.dentT = T; return (st.took[_cb.round - 1] || 0) * (_dkV(f) + 0.1 * (f.temper || 0));
}
function diceKitCap(target, amount) { return _dkFace(target, "roomdeeper") ? Math.min(amount, (target.maxHealth || amount) * DICE_KIT.room) : amount; }   // ONE ROOM DEEPER
// a blow that landed: remembered, and what answers it
function diceKitHurt(target, source, dmg, raw, element, hit) {
    if (!_dkOn() || !target || !(dmg > 0)) return; const s = _dkBy(source), t = _dkSt(target), a = _dkSt(s), T = _dkTurn(); if (!s || !t || !a || s === target) return; const foe = _dkFoes(target).indexOf(s) >= 0; if (!foe) return;
    t.took[_cb.round] = (t.took[_cb.round] || 0) + dmg; t.hitR = _cb.round; t.hitEl = element || s.element || t.hitEl; t.seen = { by: s, turn: T, kind: (hit && hit.which) || "other" };
    a.land = { round: _cb.round, turn: T, t: target, x: _cbSq(target)[0], y: _cbSq(target)[1] };
    const beside = _dkBeside(s, target);
    // JUMPS THE GAP: one more enemy beside the one struck, in its element
    if (_dkFace(s, "jumpsgap") && a.jumpT !== T) { const to = _dkFoes(s).filter(e => e !== target && _dkBeside(e, target)).sort((p, q) => p.health - q.health)[0]; a.jumpT = T; if (to) { _dkSay(s, "JUMPS THE GAP \u00b7 " + _cbLogName(to)); applyDamage(to, raw * _dkUp(s, "jumpsgap"), s, element || s.element, true); } }
    // SPINE CAGE: the one that struck it from beside is pricked
    if (beside && _dkFace(target, "spinecage") && t.cageT !== T && s.health > 0) { t.cageT = T; _dkSay(target, "SPINE CAGE \u00b7 PRICKS " + _cbLogName(s)); applyDamage(s, _cbBasicOf(target).amount * 0.25, target, null, true); }
    // SHUTS ON IT: the first to hit it from beside is caught at once, till the end of the next round (the owner: "that way you can trap those pesky spine legs from tapping and getting away")
    if (beside) { const f = diceLiveFaces(target).find(x => x.face === "shutson" && !x.used); if (f) { f.used = true; a.held = _cb.round + 1; a.heldUp = _dkV(f); _dkSay(target, "SHUTS ON IT \u00b7 " + _cbLogName(s) + " CANNOT MOVE TILL THE END OF NEXT ROUND"); } }
    // DENT AND SLIDE: the first hit slides it straight away
    { const f = diceLiveFaces(target).find(x => x.face === "dentslide" && !x.slid); if (f && target.health > 0) { f.slid = true; const p = _cbSq(target), q = _cbSq(s); if (!diceKitHeld(target)) cardBattlePush(target, p[0] - q[0], p[1] - q[1], 1, null, true); } }
    // RIPPLES ON: a third goes on to whoever stands right behind it
    if (_dkFace(target, "ripples")) { const p = _cbSq(target), q = _cbSq(s), L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; let b = null, bv = 0.5;
        for (const c of cardHexNb(p[0], p[1])) { const v = ((c[0] - p[0]) * (p[0] - q[0]) + (c[1] - p[1]) * (p[1] - q[1])) / L; if (v > bv) { bv = v; b = c; } }
        const at = b ? _dkSide(target).concat(_dkFoes(target)).find(x => x !== target && x !== s && cardHexKey(_cbSq(x)[0], _cbSq(x)[1]) === cardHexKey(b[0], b[1])) : null;
        if (at) { _dkSay(target, "RIPPLES ON \u00b7 " + _cbLogName(at)); { const v = _dkUp(target, "ripples"); applyDamage(at, dmg * v / (1 - v), s, null, true, true); } } }   // (what got through is the rest of it)
}
function diceKitNoStatus(t) { return !!_dkFace(t, "shutlid") && !_dkAttacks(_dkSt(t)); }   // SHUT LID: no bad status gets in
function diceKitAccCut(t) { const f = _dkFace(t, "halfburied"); return f ? _dkV(f) + 0.1 * (f.temper || 0) : 0; }   // HALF BURIED: harder to hit

// ── MOVING ──
function diceKitHeld(u) { const s = _dkOn() ? _dkSt(u) : null; return !!s && s.held >= _cb.round; }   // (SHUTS ON IT holds it)
function _dkFree(u, n) { if (!(u.slowed > 0)) return n; const s0 = u.slowed; u.slowed = 0; try { return Math.max(n, _cbTiles0(u)); } finally { u.slowed = s0; } }   // (its hexes as if nothing slowed it)
function diceKitTiles(u, n) {
    if (!_dkOn() || !u) return n; if (diceKitHeld(u) || _dkFace(u, "halfburied", true)) return 0;
    if (diceKitStand(u, "walk")) n = _dkFree(u, n);
    if (_dkFace(u, "threeleg")) n = _dkFree(u, n) + (u.health < u.maxHealth * DICE_KIT.legLow ? 2 : 1);
    const L = diceLiveFaces(u), own = L.find(f => f.linked === "movement"); return n > 0 && own ? n + L.filter(f => f.link && f.face === own.face).length : n;   // (two of the same MOVEMENT face linked: a hex more)
}
function diceKitPass(u) { return !!_dkFace(u, "pours"); }   // POURS THROUGH: over the others' hexes, never stopping on one
function diceKitReach(u, R) {   // LANDS AHEAD: every free hex in its MOVE's distance, walls or not, by one arrival; DOCKS ON: every free hex beside an ally within DICE_KIT.dock
    const lands = !!_dkFace(u, "landsahead"), docks = !!_dkFace(u, "docks"); if (!R || (!lands && !docks)) return; const G = R.G, H = typeof cardHexRoom === "function" ? cardHexRoom() : null, cells = (H && H.cells) || G.cells; if (!cells) return;
    const add = c => { const k = G.K(c[0], c[1]); if (k === G.k0 || G.taken.has(k)) return; const cc = [c[0], c[1]]; cc.hop = true; if (!R.steps.has(k)) R.order.push(k); R.at.set(k, cc); R.steps.set(k, R.n); R.prev.set(k, G.k0); if (R.ends.indexOf(k) < 0) R.ends.push(k); };
    const far = c => _dkHexes(G.c0, c), mates = docks ? _dkSide(u).filter(a => a !== u).map(a => _cbSq(a)) : [];
    for (const c of cells) { const d = far(c); if (lands && d <= R.n) add(c); else if (docks && d <= DICE_KIT.dock && !R.steps.has(G.K(c[0], c[1])) && mates.some(m => _dkHexes(m, c) === 1)) add(c); }
}
function _dkHexes(a, b) { const c = q => { const k = cardHexQR(q[0], q[1]), x = k[0] - (k[1] - _cbHexOdd(k[1])) / 2, z = k[1]; return [x, -x - z, z]; }, u = c(a), v = c(b); return Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1]), Math.abs(u[2] - v[2])); }
function diceKitWalkEnd(u, T) {   // its MOVE is over
    if (!_dkOn() || !u) return;
    { const st = _dkSt(u); st.movedR = _cb.round; }
    if (_dkUp(u, "threeleg")) _dkHeal(u, _dkUp(u, "threeleg"), "THREE-LEG RUN");
    if (_dkUp(u, "landsahead")) { const L = _dkFoes(u).filter(e => _dkBeside(e, u)); if (L.length) _dkSay(u, "LANDS AHEAD"); for (const e of L) applyDamage(e, _cbBasicOf(u).amount * _dkUp(u, "landsahead"), u, null, true); }
    if (_dkUp(u, "docks")) { const m = _dkSide(u).find(x => x !== u && _dkBeside(x, u)); if (m) for (const x of [u, m]) { const q = _dkSt(x); q.dockR = _cb.round; q.dockUp = _dkUp(u, "docks"); } }
    if (_dkFace(u, "groundswell")) { const p = _cbSq(u), L = _dkFoes(u).filter(e => _dkBeside(e, u)); if (L.length) _dkSay(u, "GROUND SWELL"); for (const e of L) { const q = _cbSq(e); cardBattlePush(e, q[0] - p[0], q[1] - p[1], 1); if (_dkUp(u, "groundswell")) applyDamage(e, _cbBasicOf(u).amount * _dkUp(u, "groundswell"), u, null, true); } }
    if (_dkFace(u, "draghouse") && T && T.walk && T.walk.length === 1 && !u._cbBlock && !cardBattleBlockTired(u)) { u._cbBlock = true; u._cbBlockAt = (_cb.fights || 0) * 1e4 + _cb.round; _dkSay(u, "DRAGS THE HOUSE \u00b7 BLOCKS"); if (_dkUp(u, "draghouse")) _dkHeal(u, _dkUp(u, "draghouse"), "DRAGS THE HOUSE"); }
}

// ── ORDERS ──
// STANDING ORDER: given the same kind of order as last round, no stun, slow or push stops it. (kind: while you plan, the one asked about)
function diceKitStand(u, kind) { const s = _dkFace(u, "standing", true) ? _dkSt(u) : null; if (!s || !s.was || s.was === "none") return false; return (_cb.playing ? s.now : kind) === s.was; }
function _dkHeals() { const L = _diceB.heals || []; _diceB.heals = []; for (const h of L) _dkHeal(h.u, h.v, h.w); }   // (CARVED IN, PASSES IT ON: once their card can no longer be taken back)
function diceKitPlan() {   // END TURN: each one's kind of order, both sides
    if (!_dkOn()) return; _dkHeals(); const kind = k => k === "basic" || k === "move" || k === "ult" ? "attack" : k;
    for (const f of _psSquad()) { const o = _cb.orders.find(x => x.f === f), s = _dkSt(f); s.now = o ? (o.kind === "chance" ? (CARD_CHANCE[o.id] && !CARD_CHANCE[o.id].self ? "attack" : "card") : kind(o.kind)) : f._cbBlock ? "block" : f._cbActWord ? "card" : "none"; s.act = null; }
    for (const a of _psFoes()) { const P = _cb.foePlan && _cb.foePlan.get(a), s = _dkSt(a); s.act = null; s.now = P && P.u < _cbFoeBlockP(a) && !cardBattleBlockTired(a) ? "block" : P && P.prey && _cbCanHit(a, P.prey, "basic") ? "attack" : "walk"; }
}
function diceKitActed(u, kind, paid) { const s = _dkOn() ? _dkSt(u) : null; if (s) s.act = { round: _cb.round, kind, paid: paid || [], bad: false }; }   // (its attack begun: what it paid)
function diceKitWasted(u) { const s = _dkOn() ? _dkSt(_dkBy(u)) : null; if (s && s.act && s.act.round === _cb.round) s.act.bad = true; }   // (it missed, or a block held; an order lost gives its energy back by itself: `_back`)
function diceKitSlotEnd(u) {   // its slot is over
    const s = _dkOn() && u && !u.dead ? _dkSt(u) : null; if (!s) return; const A = s.act && s.act.round === _cb.round ? s.act : null; s.act = null;
    if (A && s.land && s.land.round === _cb.round && _dkFace(u, "bitestep") && !diceKitHeld(u)) { const p = _cbSq(u); if (cardBattlePush(u, p[0] - s.land.x, p[1] - s.land.y, 1, null, true)) _dkSay(u, "BITE, STEP BACK"); }
    if (A && A.bad && A.paid.length && !A.paid._back && _dkFace(u, "nothingwasted")) { let n = 0; if (_dkUp(u, "nothingwasted")) { s.wasteUp = _dkUp(u, "nothingwasted"); s.wasteT = 0; } for (const el of A.paid) if (_cb.foes.indexOf(u) >= 0 ? typeof circuitEnergyGive === "function" && circuitEnergyGive(u, el, 1) : _cbEnMake(u, el)) n++; if (n) _dkSay(u, "NOTHING WASTED \u00b7 +" + n + " ENERGY BACK"); }
    if (A && A.kind === "basic" && _dkFace(u, "clawcarapace") && !u._cbBlock) s.brace = true;   // (its step first, js: the pushes are worked off before the block goes up)
}
function diceKitTick() { if (!_dkOn() || !_diceB.kit || (_cb.pushQ && _cb.pushQ.length)) return; for (const [u, s] of _diceB.kit) if (s.brace) { s.brace = false; if (u && !u.dead && u.health > 0) { u._cbBlock = true; _dkSay(u, "CLAW AND CARAPACE \u00b7 BLOCKS"); } } }
function diceKitRoundEnd() {
    if (!_dkOn()) return; _dkHeals();
    for (const u of _psSquad().concat(_psFoes())) { const s = _dkSt(u);
        if (_dkFace(u, "banksfire") && s.hitR !== _cb.round && _diceHooks.energy) { _diceHooks.energy(u, 1); _dkSay(u, "BANKS THE FIRE \u00b7 NOTHING HIT IT \u00b7 +1 ENERGY"); if (_dkUp(u, "banksfire")) _dkHeal(u, _dkUp(u, "banksfire"), "BANKS THE FIRE"); }
        if (_dkFace(u, "calm") && s.now !== "attack" && s.now !== "walk") { s.calm = _cb.round + 1; s.calmUp = _dkUp(u, "calm"); _dkSay(u, "CALM FIRST \u00b7 ITS ULTIMATE COSTS " + DICE_KIT.calm + " LESS NEXT ROUND"); }   // (the owner: "make it where it doesn't move or attack")
        s.was = s.now; s.now = null; }
}

// ── COSTS (js/cardbattle.js cardBattleCost, js/circuitcards.js _ccCost) ──
function _dkPasser(f) {   // PASSES IT ON: whose discount a MODIFY card on f would use: its own, else a JELLY's beside it
    if (_dkFace(f, "passeson", true) && _dkSt(f).passOwn !== _cb.round) return { j: f, key: "passOwn" };
    const j = _dkSide(f).find(a => a !== f && _dkBeside(a, f) && _dkFace(a, "passeson", true) && _dkSt(a).passAlly !== _cb.round); return j ? { j, key: "passAlly" } : null;
}
function diceKitCost(f, kind, id, n) {
    if (!_dkOn() || !(n > 0)) return n;
    if (kind === "ult") { const s = _dkSt(f); return s.calm === _cb.round ? Math.max(typeof ULT_COST_LEAST === "number" ? ULT_COST_LEAST : 1, n - DICE_KIT.calm) : n; }
    const C = kind === "chance" ? CARD_CHANCE[id] : null; if (!C) return n;
    if (C.guard && _dkFace(f, "closedearly", true)) return 0;
    if (C.res && _dkFace(f, "carvedin", true)) return n - 1;
    return tacticType(id) === "modify" && _dkPasser(f) ? n - 1 : n;
}
function diceKitPaid(f, kind, id, paid) {
    const C = _dkOn() && kind === "chance" ? CARD_CHANCE[id] : null; if (!C || !paid) return; const heal = (v, w) => { if (v > 0) { paid.dkH = { u: f, v, w }; (_diceB.heals = _diceB.heals || []).push(paid.dkH); } };
    if (C.res) heal(_dkUp(f, "carvedin", true), "CARVED IN");
    if (tacticType(id) !== "modify" || (C.guard && _dkFace(f, "closedearly", true)) || !(tacticCostFor(id, _cbRole(f)) > 0)) return;
    const P = _dkPasser(f); if (P) { _dkSt(P.j)[P.key] = _cb.round; paid.dk = P; heal(_dkUp(P.j, "passeson", true), "PASSES IT ON"); }
}
function diceKitRefund(paid) { if (!paid || !_dkOn()) return; if (paid.dk) { _dkSt(paid.dk.j)[paid.dk.key] = 0; paid.dk = null; } if (paid.dkH) { _diceB.heals = (_diceB.heals || []).filter(h => h !== paid.dkH); paid.dkH = null; } }
function diceKitEnergy(u, el) { const s = _dkOn() ? _dkSt(u) : null; if (s) s.lastEl = el; }   // (energy put on it: ANOTHER VISITOR; null: taken back, the last still on it)
