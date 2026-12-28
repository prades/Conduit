// ─────────────────────────────────────────────────────────
//  LEVELS AND STATS  —  one system for every unit
// ─────────────────────────────────────────────────────────
// REPORTED: "There needs to be a level and stats system like in Pokémon for all
// entities. All followers have a base stat modified by their personalities,
// then the predators and clones should have a similar system, and they should
// have the level and type of npc visible next to their health bars." (The
// creatures and the clones went on 2026-12-11: the owner, "Bugs and clones are
// gone in this new game. No predators"; a robot's form is a follower.)
//
// Followers gain XP from KILLS; THE CAP IS
// 10 (the owner, 2026-12-05: "make it to where the max level for a follower is
// level 10"; it was 100); a unit that dies keeps its XP.
//
// THE MODEL. Every unit has a LEVEL and a set of BASE stats — what it is at
// level LEVEL_BASE (10, the cap: the owner, 2026-12-05, "Just make level 10
// equal to the base stats of the creature"). Its real stats are the base scaled
// by its level:
//
//     stat(L) = base × levelFactor(L),   levelFactor(L) = (L + 10) / 20
//
// so ×0.6 at level 2, ×0.75 at 5 (a recruit), ×1 at 10 (a maxed follower is
// exactly its base numbers: the catalog's and the balance page's). Until build
// 2026-11-17gj it was (L + 10) / 15, ×1 at 5 and ×2 at 20: the same slope per
// level, so two units of one level stand to each other as they did, every number
// three quarters of what it was (a set damage, the gun's or a burn's, weighs a
// third more). The bases are what the game had:
//   FOLLOWERS  BASE_STATS × their PERSONALITY (species.js applyPersonality) —
//              hp, attack, defense, specialAttack, accuracy, will are levelled;
//              speed is not (it is how fast it walks: the map's pace).
//
// DEFENSE works for everyone: applyDamage takes a hit down by
// ref / (ref + DEF × 0.6), where ref = 10 × levelFactor of the ATTACKER (or of
// the target, for something with no level). So a level-10 follower's defense 10
// against a level-10 bite is ×0.625 (and a level-5's 7.5 against a level-5 bite
// the same), and a high-level attacker punches through.
//
// XP. Total XP to reach level L is L³ (Pokémon's "medium" curve: 125 at 5,
// 512 at 8, 1000 at 10, the cap). An enemy killed (a robot's form) is worth
// XP_YIELD[its class] × its level / 5. The unit that landed the kill gets
// XP_KILLER_SHARE of it and your units within XP_SHARE_RANGE share the rest; a
// kill by your gun or an effect goes to the units nearby (XP_ASSIST_ONLY of
// it). THE SQUAD SHARES (asked: "make it to where the technicians level up
// faster, or the experience is shared throughout the squad"; chosen: shared):
// a kill by you or by a member of your squad of three feeds the rest of the
// squad wherever they stand, as if they were near it. A unit that dies keeps all
// of its XP (the owner, 2026-11-01; it lost a quarter of its progress toward
// its next level). AT THE CAP a kill still pays the others; when nobody who
// would take it can level, the card battle's +N XP does not rise (killXpShows;
// the owner, 2026-12-05: "experience doesn't pop up whenever every follower is
// max level").

const LEVEL_CAP        = 10;     // followers (100 until build 2026-11-17gj)
const LEVEL_BASE       = 10;     // the level a unit's base stats are its stats at (the cap)
const LEVEL_START      = 5;
const XP_KILLER_SHARE  = 0.6;
const XP_SHARE_RANGE   = 4;      // tiles
const XP_ASSIST_ONLY   = 0.5;    // a kill with no unit's last blow: this share to those near
// (Doubled after a first playtest: the squad has to be able to keep up with what it fights. Doubled again when followers seemed never to evolve: a recruit needs 875 XP and a kill was worth 64 on average, about 41 kills by
// the squad; ASKED, chosen from a pop-up: "Double the XP from every kill". The launcher's set-up XP (js/techabilities.js) and the tutorial's reward are not kills and stay as they were.)
const XP_YIELD = { nymph: 40, worker: 120, scout: 200, striker: 280, tank: 400, boss: 1200 };
// Followers' stats that grow with level (speed is how fast it walks — not these).
const LEVELLED_STATS = ["hp", "attack", "defense", "specialAttack", "accuracy", "will"];

function levelFactor(L) { return ((L || LEVEL_START) + 10) / (LEVEL_BASE + 10); }
function xpForLevel(L) { const n = Math.max(1, Math.min(LEVEL_CAP, L || 1)); return n * n * n; }
function levelFromXp(xp) {
    let L = 1;
    while (L < LEVEL_CAP && xpForLevel(L + 1) <= xp) L++;
    return L;
}
function unitLevel(u) { return (u && u.level) || null; }

// ── FOLLOWERS ─────────────────────────────────────────────
// A recruit's level: LEVEL_START (it came RECRUIT_BEHIND under the arena's creatures, whose top was under LEVEL_START: so it was this. The creatures went on 2026-12-11.)
function recruitLevel() { return LEVEL_START; }
function levelledStats(base, L) {
    const k = levelFactor(L), out = Object.assign({}, base);
    for (const s of LEVELLED_STATS) if (typeof base[s] === "number") out[s] = Math.max(1, Math.round(base[s] * k));
    return out;
}
// ASKED: "give the followers a little bit extra health." Every follower's MAX HEALTH is this much above the hp stat its level and personality give it (applied where the stats are derived, so it holds through
// every level-up, evolution, re-roll and reload). The stat itself and its attack are not touched.
const FOLLOWER_HP_MULT = 1.25;
// Set up a follower's level from its creation stats (taken as its BASE), or
// from a saved/queued entry carrying { base, level, xp }. `fresh`: full health.
function initFollowerLevel(npc, entry) {
    if (!npc || !npc.stats) return npc;
    npc.base  = entry && entry.base ? Object.assign({}, entry.base) : Object.assign({}, npc.stats);
    if (entry && entry.hpStat !== undefined && entry.base) npc.base.hp = entry.hpStat;
    npc.level = Math.max(1, Math.min(LEVEL_CAP, (entry && entry.level) || LEVEL_START));
    npc.xp    = entry && Number.isFinite(entry.xp) ? Math.max(xpForLevel(npc.level), entry.xp) : xpForLevel(npc.level);
    _applyFollowerLevel(npc, true);
    return npc;
}
function _applyFollowerLevel(npc, fresh) {
    const was = npc.maxHealth || 0;
    npc.stats = levelledStats(npc.base, npc.level);
    // An EVOLVED follower (js/evolution.js) is tougher and hits harder, for good.
    // Evolving raises SP.ATK as well (docs/COMBAT.md §7.6: so an evolved creature is no less elemental), and the form leans its stats toward ATK or SP.ATK
    // (§7.7, js/damage.js dmgLean: each step moves 10% from one to the other; a retired form takes its replacement's lean).
    if (npc.evolved && typeof EVOLVE_MULT === "number") { npc.stats.hp = Math.round(npc.stats.hp * EVOLVE_MULT); npc.stats.attack = Math.round(npc.stats.attack * EVOLVE_MULT); npc.stats.specialAttack = Math.round(npc.stats.specialAttack * EVOLVE_MULT); }
    if (npc.evolved && typeof dmgLean === "function") { const L = dmgLean(npc); if (L) { npc.stats.attack = Math.max(1, Math.round(npc.stats.attack * (1 - DMG_LEAN_STEP * L))); npc.stats.specialAttack = Math.max(1, Math.round(npc.stats.specialAttack * (1 + DMG_LEAN_STEP * L))); } }
    // A form whose attack is cut (js/evolution.js EVOLUTIONS `strength`: the QUILLSTONE's, the owner, 2026-12-28): both its attack stats, so every hit of its and every screen that shows them
    { const E = npc.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[npc.evolved] : null; if (E && E.strength > 0) { npc.stats.attack = Math.max(1, Math.round(npc.stats.attack * E.strength)); npc.stats.specialAttack = Math.max(1, Math.round(npc.stats.specialAttack * E.strength)); } }
    // EQUIP CARDS (js/cards.js): what its worn cards add, a share of the numbers above, summed per stat (two +50% are +100%). Made from the base here every time, so a bonus is never added twice and goes with the card.
    const cardK = typeof equipMult === "function" ? s => equipMult(npc, s) : () => 1, kAtk = cardK("attack"), kSp = cardK("specialAttack"), kDef = cardK("defense"), kHp = cardK("maxHealth");
    // (a stat a card moves is kept to three places, not rounded to a whole number: a +5% on a stat of 9 is +5%, not +0%; the screens round it to show it. The maximum health is a whole number as it was.)
    const cardStat = (v, k) => Math.max(1, Math.round(v * k * 1000) / 1000);
    if (kAtk !== 1) npc.stats.attack = cardStat(npc.stats.attack, kAtk);
    if (kSp !== 1) npc.stats.specialAttack = cardStat(npc.stats.specialAttack, kSp);
    if (kDef !== 1) npc.stats.defense = cardStat(npc.stats.defense, kDef);
    npc.maxHealth = Math.round(npc.stats.hp * FOLLOWER_HP_MULT * kHp);
    npc.power = npc.stats.attack;
    // Fresh: full health. Else a gain in maximum health is added to the current health (a level-up, an evolution, a card put on) and a loss comes off it the same (a card taken off), never to under 1: a card put on and off again does not heal.
    if (fresh) { npc.health = npc.maxHealth; npc.currentWill = npc.stats.will; }
    else { const hp = npc.health || 0; npc.health = Math.min(npc.maxHealth, Math.max(Math.min(1, hp), hp + npc.maxHealth - was)); }
}

// ── DEFENSE ───────────────────────────────────────────────
function unitDefense(t) {
    if (!t) return 0;
    if (t.stats && typeof t.stats.defense === "number") return t.stats.defense;   // a follower
    return t.def || 0;                                                         // anything else with a defense of its own
}
// The share of a hit that gets through `target`'s defense, from `source`.
function defenseMult(target, source) {
    const D = unitDefense(target);
    if (!(D > 0)) return 1;
    const ref = 10 * levelFactor(unitLevel(source) || unitLevel(target) || LEVEL_START);
    return ref / (ref + D * 0.6);
}

// ── XP ────────────────────────────────────────────────────
function _xpUnit(a) { return !!a && !a.dead && a.team === "green" && a.isFollower && Number.isFinite(a.level); }
function gainXp(u, n) {
    if (!_xpUnit(u) || !(n > 0)) return 0;
    if (!Number.isFinite(u.xp)) u.xp = xpForLevel(u.level);
    u.xp += n;
    let ups = 0;
    while (u.level < LEVEL_CAP && u.xp >= xpForLevel(u.level + 1)) { u.level++; ups++; }
    if (ups) {
        _applyFollowerLevel(u, false);
        if (typeof floatingTexts !== "undefined")
            floatingTexts.push({ world: true, x: u.x, y: u.y, text: "▲ LEVEL " + u.level, color: "#ffee66", life: 70, vy: -0.07, size: 12 });
        if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: u.x, y: u.y, color: "#ffee66", radius: 0.6, life: 22 });
        if (typeof evoCheck === "function") evoCheck(u);   // reaching EVOLVE_LEVEL (8): it may evolve (js/evolution.js)
    }
    return ups;
}
// What a dead creature is worth.
function killXp(p) {
    const y = XP_YIELD[p.className] !== undefined ? XP_YIELD[p.className] : XP_YIELD.scout;
    return Math.round(y * (p.xpLevel || p.level || LEVEL_START) / LEVEL_START);   // (`xpLevel`: a robot's creature brought lower until the tournament pays what its own level would: js/circuit.js circuitLineup)
}
// Who a dead creature's XP goes to: the unit that landed the kill (`killer`, or null for your gun or an effect) and the `near` that share (the squad of three
// on a squad kill, wherever they stand; anyone of yours within XP_SHARE_RANGE). Read by awardKillXp, and by killXpShows before or after it.
function killXpTakers(p) {
    const killer = _xpUnit(p.lastAttacker) ? p.lastAttacker : null;
    const squad = typeof partyOn === "function" && partyOn() && typeof partyMembers === "function" ? partyMembers() : [];   // the squad of three (js/party.js)
    const squadKill = (typeof player !== "undefined" && p.lastAttacker === player) || (!!killer && squad.includes(killer));   // yours, or a squad member's: the squad shares it wherever they are
    const near = [];
    for (const a of (typeof actors !== "undefined" ? actors : [])) {
        if (a === killer || !_xpUnit(a)) continue;
        if ((squadKill && squad.includes(a)) || Math.hypot(a.x - p.x, a.y - p.y) <= XP_SHARE_RANGE) near.push(a);
    }
    return { killer, near };
}
// Once per dead creature (from the death sweep, game.js).
function awardKillXp(p) {
    if (!p || p._xpGiven || p.team === "green" || p.noReward) return 0;
    p._xpGiven = true;
    const total = killXp(p);
    if (!(total > 0)) return 0;
    const { killer, near } = killXpTakers(p);
    p._xpMattered = (killer ? [killer] : []).concat(near).some(a => a.level < LEVEL_CAP);   // (for killXpShows: whether anyone it went to could still level)
    if (killer) {
        gainXp(killer, near.length ? total * XP_KILLER_SHARE : total);
        if (near.length) for (const a of near) gainXp(a, total * (1 - XP_KILLER_SHARE) / near.length);
    } else if (near.length) {
        for (const a of near) gainXp(a, total * XP_ASSIST_ONLY / near.length);
    }
    return total;
}
// Whether a dead creature's XP is worth saying (the card battle's +N XP, js/cardbattle.js _cbKillText): someone who takes it can still level. False once everyone
// who would get it is at the cap (the owner, 2026-12-05: "experience doesn't pop up whenever every follower is max level"), or when it goes to nobody at all.
// Asked before the death sweep has paid it, it looks at who would take it; after, at what the paying found.
function killXpShows(p) {
    if (!p || p.noReward || !(killXp(p) > 0)) return false;
    if (p._xpGiven) return !!p._xpMattered;
    const { killer, near } = killXpTakers(p);
    return (killer ? [killer] : []).concat(near).some(a => a.level < LEVEL_CAP);
}

// ── XP PROGRESS: where a unit stands on the XP curve, for the bars and the cards ──
// ASKED: "they will not evolve. I need to see the progress. Add a progress experience bar or something so I know what's going on." The XP was only ever a line on the INFO page. `into` of `ask` is how far
// the unit is through its level (the bar); for a follower that has not evolved, `evo` says how far it is from evolving: the level that does it, the levels and the XP still to go, and how far along the
// way it is from the recruit level (LEVEL_START) to that level. A follower re-rolled to another element evolves on its next level-up whatever its level (js/evolution.js _evoOnLevelUp): its goal is that.
// Null for something with no level. Read by the world bar (js/draw.js drawXpBar), the squad cards (js/party.js), the member's card (js/squadfly.js), the roster (js/commandcenter.js) and the INFO.
function xpProgress(u) {
    if (!u || !Number.isFinite(u.level)) return null;
    const L = Math.max(1, Math.min(LEVEL_CAP, u.level)), xp = Number.isFinite(u.xp) ? u.xp : xpForLevel(L), lo = xpForLevel(L), maxed = L >= LEVEL_CAP;
    const ask = maxed ? 0 : xpForLevel(L + 1) - lo, into = maxed ? 0 : Math.max(0, Math.min(ask, xp - lo));
    const out = { level: L, xp, into, ask, toNext: maxed ? 0 : Math.max(0, Math.ceil(xpForLevel(L + 1) - xp)), frac: maxed ? 1 : into / ask, max: maxed, evo: null };
    if (u.isFollower && !u.evolved && u.team === "green" && typeof energySacrificeOn === "function" && energySacrificeOn()) {   // EVOLVING BY SACRIFICE (js/energy.js): the goal is level ENERGY.evolveLevel (the first since 2026-12-20: AT ANY LEVEL), whatever its element (none until it is evolved); at it, you choose
        const goal = Math.min(LEVEL_CAP, typeof ENERGY !== "undefined" ? ENERGY.evolveLevel : 1), need = xpForLevel(goal), from = xpForLevel(LEVEL_START);   // (AT ANY LEVEL, 2026-12-20: the first level, so it is ready at once; it was EVOLVE_LEVEL)
        out.evo = { level: goal, levels: Math.max(0, goal - L), toGo: L >= goal ? 0 : Math.max(0, Math.ceil(need - xp)), next: false, sacrifice: true, hold: typeof circuitTutorialEvolveHold === "function" ? circuitTutorialEvolveHold(u) : null, frac: L >= goal ? 1 : need > from ? Math.max(0, Math.min(1, (xp - from) / (need - from))) : 1 };
    }
    else if (u.isFollower && !u.evolved && typeof evolutionFor === "function" && evolutionFor(u)) {
        const next = !!u._evoOnLevelUp && !maxed, goal = next ? L + 1 : Math.min(LEVEL_CAP, typeof EVOLVE_LEVEL === "number" ? EVOLVE_LEVEL : 10), need = xpForLevel(goal), from = xpForLevel(LEVEL_START);
        out.evo = { level: goal, levels: Math.max(0, goal - L), toGo: Math.max(0, Math.ceil(need - xp)), next, frac: next ? out.frac : need > from ? Math.max(0, Math.min(1, (xp - from) / (need - from))) : 1 };
    }
    return out;
}
// the same, in words (the cards say these)
function xpText(p) { return !p ? "" : p.max ? "MAX LEVEL" : Math.round(p.into) + " / " + Math.round(p.ask) + " XP"; }
function xpEvoText(p) {
    if (!p || !p.evo) return "";
    const e = p.evo;
    if (e.sacrifice) return e.toGo <= 0 ? (e.hold ? e.hold : "READY TO EVOLVE · GIVE UP AN ENERGY CHIP") :   /* (THE CIRCUIT'S TUTORIAL holds it till the Crystal's beat: js/circuittutorial.js) */ "EVOLVES AT LV " + e.level + " FOR AN ENERGY CHIP · " + e.toGo + " XP TO GO";   // (EVOLVING BY SACRIFICE: js/energy.js energyEvolve)
    return e.next ? "EVOLVES ON ITS NEXT LEVEL · " + e.toGo + " XP TO GO" : e.toGo <= 0 ? "EVOLVES NOW" : "EVOLVES AT LV " + e.level + " · " + e.levels + (e.levels === 1 ? " LEVEL" : " LEVELS") + " · " + e.toGo + " XP TO GO";
}

// ── THE LABEL ─────────────────────────────────────────────
// "the level and type of npc visible next to their health bars".
function unitTypeLabel(a) {
    if (!a) return "";
    if (a.nick) return String(a.nick).toUpperCase();   // a unit with a NAME carries it (js/redeem.js unitSetNick; the owner, 2026-11-12: "add a naming system")
    if (a.isFollower && a.evolved && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[a.evolved]) return EVOLUTIONS[a.evolved].name;
    if (a.isFollower) { const e = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === a.element) : null; return e && e.none ? roleLabel(a.role) : (e ? e.label : String(a.element || "").toUpperCase()) + " " + roleLabel(a.role); }   // (its element's name: BLOOM's id is "blossom"; NO ELEMENT, its role alone)
    return "";
}
// YOUR FOLLOWER'S NAME ON THE MAP (the owner, 2026-12-21: "maybe just something that says their name"): its own name if it has one (js/redeem.js unitSetNick), else its form's (QUILLSTONE), else,
// unevolved, its class (MAGE, BRAWLER, TECHNICIAN). No level.
function followerMapName(a) {
    if (!a) return "";
    if (a.nick) return String(a.nick).toUpperCase();
    if (a.evolved && typeof EVOLUTIONS !== "undefined" && EVOLUTIONS[a.evolved]) return EVOLUTIONS[a.evolved].name;
    return roleLabel(a.role);
}
// Drawn centred above a health bar whose top edge is at y: the name plate (level and kind; js/draw.js drawPlate), and over it, for your own units, a chip saying what they
// are doing (js/status.js unitStatus). `y` is the bottom edge of the plate.
function drawUnitTag(a, cx, y, drawCtx) {
    if (!a || !Number.isFinite(a.level) || (drawCtx && drawCtx !== ctx)) return;
    if (typeof cachedText !== "function") return;
    const ally = a.team === "green";
    // An enemy's tag is in its element's colour.
    const elDef = !ally && a.element && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === a.element) : null;
    // Your own units are in their ELEMENT's colour, and a follower carries its role's emblem: brawler, mage or technician.
    const myEl = ally && a.element && typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === a.element) : null;
    const col = myEl ? myEl.color : ally ? "#19e6c1" : elDef ? elDef.color : "#ff8a6a";
    const role = ally && a.isFollower ? (a.role === "sniper" || a.role === "camper" ? a.role : "brawler") : null;
    const label = typeof followerShowsNameOnly === "function" && followerShowsNameOnly(a) ? followerMapName(a) : "Lv " + a.level + " " + unitTypeLabel(a);   // (your follower on the map: its name alone, the owner, 2026-12-21; js/draw.js)
    const k = typeof view3dTagScale === "function" ? view3dTagScale() : 1;   /* (up close with the low camera: no bigger than the cap, js/view3d.js) */
    if (k !== 1) { ctx.save(); ctx.translate(cx, y); ctx.scale(k, k); ctx.translate(-cx, -y); }
    try { _drawUnitTagIn(a, ally, col, role, label, cx, y); } finally { if (k !== 1) ctx.restore(); }
}
function _drawUnitTagIn(a, ally, col, role, label, cx, y) {
    if (typeof drawPlate === "function" && drawPlate(label, col, cx, y, false, role)) {
        const st = ally && typeof unitStatus === "function" && !(typeof followerShowsNameOnly === "function" && followerShowsNameOnly(a)) ? unitStatus(a) : null;   // (your follower on the map: no status chip either, its name alone, the owner, 2026-12-21: "Yes")
        if (st && st.text !== "FOLLOWING") drawPlate(st.text, st.col, cx, y - 15, true);   // plain following is the usual state: no chip
    } else cachedText(label, "bold 7px monospace", col, cx, y);
}
