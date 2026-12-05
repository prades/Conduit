// ─────────────────────────────────────────────────────────
//  THE SHOWCASE (?testchamber&showcase): the catalog's stage (docs/CATALOG.md)
// ─────────────────────────────────────────────────────────
// The owner, 2026-11-30: "I would like to have a page off my homepage that would be a catalog of all the creatures in the game, all the followers, and it would have all of their attacks
// and their stats, their types, their class, and obviously a picture. And you should be able to move or rotate the creature around and tap it to for it to use the attack that is
// selected." Asked: every creature you can meet ("What you can meet"), a finger turns the camera round it and a pinch zooms ("Turn and zoom"), and its attack lands on "an attack dummy,
// like a dummy on a stick".
// catalog.html (made by tools/catalog.js) holds the game in a frame at play.html?testchamber&showcase&engine=3d&battles=cards. This file is the mode the frame runs:
//   THE ROOM       the test chamber's (js/testchamber.js: nothing read from or written to storage, no tutorial); in it only the subject and the dummy: no squad of three, no creature
//                  of the facility's, no spawns, no raids, the player hidden behind them (nobody's camera but the stage's)
//   THE SUBJECT    one at a time, made by the game's own makers as the test chamber makes them: an evolved form (the balance page's level and base, js/showcase.js SHOWCASE), an unevolved
//                  follower, a creature of a class (its level the highest it is met at, SPAWN_TABLES), or a boss (its encounter's numbers, standing only: below)
//   THE DUMMY      the practice dummy on a stick (drawn by the 3D view, view3d/dummy.js): for a follower's attack a worker ant of the subject's level in the battle's place of an
//                  enemy, for a creature's a plain follower in the squad's; it never dies (topped up, js/helpers.js applyDamage), never takes a turn (js/cardbattle.js _cbNextFoe)
//   AN ATTACK      a CARD BATTLE of the two (js/cardbattle.js, the game's fights since 2026-11-17ct): the attack chosen is played as a card is, by the game's own play (cardBattlePlay:
//                  its charge skipped, its cooldown cleared, its Ultimate's meter full; no dealt hand, CARD_BATTLE.dealt off here), so its damage, statuses, shapes and 3D look are
//                  the game's own; the dummy stands where that attack reaches it from (the farthest of SHOWCASE.far it can be hit from). A creature's bite and special: its own turn
//                  in the battle, its special made ready and let go (js/abilities.js _abShouldFire), or held back for a plain bite
//   THE CAMERA     the battle's (cardBattleCam), turned all the way round by a finger dragged sideways and zoomed by a pinch or the wheel; on the middle of the two
//   A TAP          on the subject plays the attack chosen; the page chooses it (postMessage). Nothing the game's own input does reaches the game here.
// THE BOSSES (THE TOXIC ANT QUEEN, THE ANT QUEEN, VOLTWYRM) fight in their own encounters in real time (js/bosses.js), not in card battles: here a boss stands on the stage, its numbers its
// encounter's; its encounter's moves are listed on the page, not played (docs/CATALOG.md §6). A plain bite and special of its own (THE TOXIC ANT QUEEN's) play as any creature's.
// NOTHING HERE IS A RULE OF THE GAME. Its own numbers (where the two stand, the camera's) are the agent's, provisional.

const SHOWCASE = {
    flag: /[?&]showcase\b/,
    level: 10,                                   // an evolved form's level: the cap (LEVEL_CAP: its base numbers exactly), the balance page's (tools/balance.js), so the forms compare (20 until build 2026-11-17gj)
    base: { hp: 20, defense: 10, attack: 14, speed: 12, specialAttack: 14, accuracy: 10, will: 24, resonance: 0 },   // every follower's base: tools/balance.js's, the same for every form
    spot: [8, 6],                                // the subject's tile, from the test chamber's top-left floor tile (js/testchamber.js testChamberTile)
    far: [3, 2, 1],                              // the dummy's distances tried, in hexes, the farthest first: where the attack reaches it from
    dummyHp: 1e6,                                // the dummy's health (topped up as it is hit: it never falls)
    cam: { zoom: 1.7, min: 0.9, max: 3.2, deg: 0.35, wheel: 1.12, yaw: 0 },   // the camera: how near at first, nearest and farthest, degrees a px dragged, a wheel step, the first turn (radians)
    tap: { move: 10, near: 70 },                 // a press that moves less than this (px) is a tap; a tap this near the subject's body (px on the screen) is on it
    roles: ["brawler", "sniper", "camper"],
};
let _scSearch = null, _scFlag = false;
function showcaseRefresh() { const s = typeof window !== "undefined" && window.location ? window.location.search || "" : ""; _scSearch = s; _scFlag = SHOWCASE.flag.test(s) && /[?&]testchamber\b/.test(s) && !/[?&]fluxlab\b/.test(s); return _scFlag; }
function showcaseOn() { return _scSearch === null ? showcaseRefresh() : _scFlag; }
// the page's rules apply from the first paint (game.html: the picture and nothing else)
try { if (showcaseOn() && typeof document !== "undefined" && document.documentElement) document.documentElement.classList.add("showcase"); } catch (e) {}
// no squad of three: the stage makes its own (js/testchamber.js testChamberSquad)
try { if (showcaseOn() && typeof TEST_CHAMBER !== "undefined") TEST_CHAMBER.squad = []; } catch (e) {}

// ── THE CATALOG'S ENTRIES (tools/catalog.js lists the page from these, so the page and the stage name the same things) ──
// { id, kind: "form" | "young" | "creature" | "boss", name, element (null: none), elements (the variants a creature is met in), role, form, species, cls, level, levels: [lo, hi] }
function _scElements() { return typeof ELEMENTS === "undefined" ? [] : ELEMENTS.filter(e => !e.unfound && (typeof energyElementOk !== "function" || energyElementOk(e.id))).map(e => e.id); }   // (not an element not found yet: the water line's, docs/WATER-LINE.md, as the title screen's crowd)
function _scRoleName(r) { return typeof roleLabel === "function" ? roleLabel(r) : String(r).toUpperCase(); }
function _scMet() {   // every species and class a spawn table makes, its elements and its levels (js/population.js SPAWN_TABLES), and the boss encounters' (js/bosses.js)
    const out = new Map(), T = typeof SPAWN_TABLES !== "undefined" ? SPAWN_TABLES : {};
    for (const k of Object.keys(T)) for (const st of T[k] || []) for (const sp of st.races || []) for (const cls of Object.keys(st.classes || {})) {
        const key = sp + ":" + cls; let e = out.get(key); if (!e) out.set(key, e = { species: sp, cls, elements: [], levels: [Infinity, -Infinity] });
        const el = st.element || null; if (e.elements.indexOf(el) < 0) e.elements.push(el);
        if (st.levels) { e.levels[0] = Math.min(e.levels[0], st.levels[0]); e.levels[1] = Math.max(e.levels[1], st.levels[1]); }
    }
    return out;
}
function showcaseSubjects() {
    const out = [], els = _scElements(), CLS = ["nymph", "worker", "scout", "striker", "tank"];
    for (const el of els) for (const role of SHOWCASE.roles) { const d = typeof testChamberForm === "function" ? testChamberForm(el, role) : null; if (!d) continue;
        out.push({ id: "form:" + d.id, kind: "form", name: String(d.name || d.id).toUpperCase(), element: el, role, form: d.id, level: SHOWCASE.level }); }
    const young = typeof testChamberFollowerLevel === "function" ? testChamberFollowerLevel() : 5;
    for (const role of SHOWCASE.roles) out.push({ id: "young:" + role, kind: "young", name: "UNEVOLVED " + _scRoleName(role), element: els[0] || null, elements: els, role, level: young });
    const met = _scMet(), sp = [...new Set([...met.values()].map(m => m.species))];
    for (const s of sp) for (const cls of CLS) { const m = met.get(s + ":" + cls); if (!m) continue;
        const lv = Number.isFinite(m.levels[1]) ? m.levels[1] : 1, els2 = m.elements.slice().sort((a, b) => (a === null ? -1 : b === null ? 1 : 0));
        out.push({ id: "creature:" + s + ":" + cls, kind: "creature", name: _scCreatureName(s, cls, null), species: s, cls, element: els2[0], elements: els2, level: lv, levels: [Number.isFinite(m.levels[0]) ? m.levels[0] : lv, lv] }); }
    const B = typeof BOSS_ENCOUNTERS !== "undefined" ? BOSS_ENCOUNTERS : {};
    for (const id of Object.keys(B)) { const E = B[id]; if (!E || !E.species) continue; out.push({ id: "boss:" + id, kind: "boss", name: E.name || id.toUpperCase(), species: E.species, cls: E.cls || "boss", element: E.element || null, level: E.level || 1, boss: id }); }
    return out;
}
function _scCreatureName(sp, cls, el) {
    const S = typeof SPECIES !== "undefined" ? SPECIES[sp] : null, n = (S && S.label) || String(sp).toUpperCase();
    return ((el ? String(el).toUpperCase() + " " : "") + n + " " + String(cls).toUpperCase()).trim();
}

// ── THE STAGE ──
const _sc = { want: null, subj: null, dummy: null, entry: null, sel: null, yaw: SHOWCASE.cam.yaw, zoom: SHOWCASE.cam.zoom, busy: false, playing: null, said: "", extra: [], ready: false, ptr: new Map(), drag: null, pinch: null };
function _scF() { return typeof frame !== "undefined" ? frame : 0; }
function _scTile(p) { const F = typeof _fp !== "undefined" && _fp ? _fp.F : null; return F && typeof testChamberTile === "function" ? testChamberTile(F, p) : null; }
function _scPost(msg) { try { if (typeof window !== "undefined" && window.parent && window.parent !== window) window.parent.postMessage(Object.assign({ conduit: "showcase" }, msg), window.location.origin === "null" ? "*" : window.location.origin); } catch (e) {} }
// everything of the stage's out of the game: the battle ended, every follower and creature gone (not felled: nothing falls, nothing is paid)
function _scClear() {
    if (typeof cardBattleReset === "function") { try { cardBattleReset(); } catch (e) {} }
    if (typeof followers === "undefined" || typeof actors === "undefined") return;
    const gone = actors.filter(a => a && a !== player);
    for (const a of followers.slice()) if (gone.indexOf(a) < 0) gone.push(a);
    for (const a of gone) { a.dead = true; a.health = 0; a.deathProcessed = true; a._xpGiven = true; }
    followers.splice(0, followers.length); actors = actors.filter(a => gone.indexOf(a) < 0);
    if (typeof bossShots !== "undefined") bossShots = [];
    if (typeof elementEffects !== "undefined") elementEffects.length = 0;
    if (typeof floatingTexts !== "undefined") floatingTexts.length = 0;
    _sc.subj = _sc.dummy = null; _sc.extra = []; _sc.busy = false; _sc.playing = null;
}
// A FOLLOWER of the stage: the test chamber's maker, then the stage's base and level (as the balance page's), whole, its Ultimate's meter full
function _scFollower(spec, at) {
    const f = typeof testChamberMember === "function" ? testChamberMember(spec, at) : null; if (!f) return null;
    f.base = Object.assign({}, SHOWCASE.base); if (Number.isFinite(spec.level)) f.level = spec.level; if (typeof xpForLevel === "function") f.xp = xpForLevel(f.level);
    if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(f, true); f.health = f.maxHealth; f.ultimateCharge = 100;
    const def = typeof NPC_TYPES !== "undefined" && NPC_TYPES.virus ? NPC_TYPES.virus : null; if (def && Number.isFinite(def.moveSpeed)) f.moveSpeed = def.moveSpeed + (SHOWCASE.base.speed - 10) * 0.001;   // (its pace from the base too, as js/helpers.js spawnFollowerAtCrystal sets it from its stats: not its personality's, which is drawn at random)
    f.showcase = true; return f;
}
// A CREATURE of the stage: the facility's own spawner, as the test chamber's maker has it (a boss: its encounter's measures, as js/bosses.js _bossSpawn gives them, and not the encounter)
function _scCreature(e, at, el) {
    if (e.kind === "boss") {
        const E = typeof bossEnc === "function" ? bossEnc(e.boss) : null; if (!E || typeof spawnCreature !== "function") return null;
        let b = null; try { b = spawnCreature({ species: E.species, className: E.cls || "boss", x: at[0], y: at[1], level: E.level || 1, state: "wander" }); } catch (x) { b = null; } if (!b) return null;
        if (E.sheet && typeof _psImg === "function") _psImg(E.sheet);
        if (E.size && b.dimensions) { b.dimensions.width *= E.size; b.dimensions.height *= E.size; }
        if (E.bodyR) { b.bodyR = E.bodyR; b.biteReach = ((typeof COMBAT !== "undefined" && COMBAT.bite && COMBAT.bite.reach) || 1) + E.bodyR; }
        if (E.hpMul && E.hpMul !== 1) { b.maxHealth = Math.round(b.maxHealth * E.hpMul); b.health = b.maxHealth; }
        if (E.moves) { b.noBite = true; b.abilityDef = null; }
        b.fpCreature = true; b.homeRoom = TEST_CHAMBER.room; b.bossName = E.name || null; b.element = E.element || null; b.noReward = true; b.showcase = true; b.testChamberFoe = true;
        return b;
    }
    if (typeof facilitySpawnCreature !== "function") return null;
    const c = facilitySpawnCreature(e.species, at, { room: TEST_CHAMBER.room, species: [e.species], classes: { [e.cls]: 1 }, levels: [e.level, e.level], element: el || null });
    if (c) { c.noReward = true; c.showcase = true; c.testChamberFoe = true; c.x = at[0]; c.y = at[1]; } return c;
}
// THE DUMMY: never falls, never takes a turn, and pays nothing
function _scDummyMake(foe, at, level) {
    const d = foe ? _scCreature({ kind: "creature", species: "ant", cls: "worker", level }, at, null) : _scFollower({ element: "none", role: "brawler", evolved: false, level, cards: 0 }, at);
    if (!d) return null;
    d.showcaseDummy = true; d.noReward = true; d.maxHealth = d.health = SHOWCASE.dummyHp; d.moveSpeed = d.baseMoveSpeed = 0; d.x = at[0]; d.y = at[1]; if (Number.isFinite(d.visualX)) { d.visualX = d.x; d.visualY = d.y; }
    return d;
}
function showcaseDummy(a) { return !!a && !!a.showcaseDummy; }
// THE CHOSEN ONE ON THE STAGE: { id, element } (an entry's id; element: the variant asked of a young follower or a creature). Made at once when the stage is ready, else when it is.
function showcasePick(id, element) { _sc.want = { id: String(id || ""), element: element === undefined ? undefined : element }; if (_sc.ready) _scMake(); return true; }
function _scMake() {
    const w = _sc.want; _sc.want = null; if (!w) return false;
    const e = showcaseSubjects().find(x => x.id === w.id); if (!e) { _scPost({ ev: "missing", id: w.id }); return false; }
    _scClear();
    const s = _scTile(SHOWCASE.spot); if (!s) return false;
    const S = typeof cardHex === "function" ? cardHex(s[0], s[1]) : s, D = typeof cardHex === "function" ? cardHex(S[0] + SHOWCASE.far[0], S[1]) : [S[0] + SHOWCASE.far[0], S[1]];
    const el = w.element !== undefined && (e.elements || [e.element]).indexOf(w.element) >= 0 ? w.element : e.element;
    let subj = null, dummy = null;
    if (e.kind === "form" || e.kind === "young") {
        subj = _scFollower({ element: el || "none", role: e.role, evolved: e.kind === "form", level: e.level, cards: 3 }, S);
        if (subj && e.kind === "form" && subj.evolved !== e.form) { _scClear(); return false; }
        dummy = _scDummyMake(true, D, e.level);
    } else {
        subj = _scCreature(e, S, el);
        dummy = _scDummyMake(false, D, e.level);
    }
    if (!subj || !dummy) { _scClear(); return false; }
    _sc.subj = subj; _sc.dummy = dummy; _sc.entry = Object.assign({}, e, { element: el });
    if (typeof player !== "undefined") { player.x = player.targetX = player.visualX = S[0] - 2; player.y = player.targetY = player.visualY = S[1]; player.fpPath = null; }
    const plays = showcasePlays(); _sc.sel = plays.length ? plays[0].id : null;
    _scBattle(); _sc.said = "";
    _scPost({ ev: "picked", id: e.id, element: el, plays, sel: _sc.sel });
    return true;
}
// the battle of the two, laid out by the stage: the subject on its square, the dummy facing it, the hidden player behind (the battle's own lay-out is not run: js/cardbattle.js _cbTurnTick)
function _scBattle() {
    const subj = _sc.subj, dummy = _sc.dummy; if (!subj || !dummy || typeof cardBattleChoose !== "function") return false;
    const mine = !(subj instanceof Predator), foe = mine ? dummy : subj;
    if (!cardBattleChoose(foe)) return false;
    _scLay(SHOWCASE.far[0]);
    return true;
}
// THE SQUARES: the subject on its own, the dummy `d` hexes from it along the row (its foe's side), the player two behind; both face each other
function _scLay(d) {
    const subj = _sc.subj, dummy = _sc.dummy; if (!subj || !dummy || typeof _cb === "undefined") return;
    const s = _scTile(SHOWCASE.spot); if (!s) return;
    const S = cardHex(s[0], s[1]), D = cardHex(S[0] + d, S[1]), P = cardHex(S[0] - 2, S[1]);
    const mine = !(subj instanceof Predator), ours = mine ? subj : dummy, theirs = mine ? dummy : subj, oq = mine ? S : D, tq = mine ? D : S;
    _cb.slots = new Map(); _cb.slots.set(ours, { x: oq[0], y: oq[1] }); _cb.slots.set(theirs, { x: tq[0], y: tq[1] }); _cb.slots.set(player, { x: P[0], y: P[1] });
    const room = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(S[0], S[1]) : TEST_CHAMBER.room, mx = (S[0] + D[0]) / 2, my = (S[1] + D[1]) / 2;
    _cb.lay = { room, ux: 1, uy: 0, mx, my, sx: oq[0], sy: oq[1], ex: tq[0], ey: tq[1], dir: undefined, zoom: _sc.zoom }; _cb.cx = mx; _cb.cy = my;
    for (const [a, q] of _cb.slots) { a.x = q.x; a.y = q.y; if (Number.isFinite(a.visualX)) { a.visualX = q.x; a.visualY = q.y; } if (a === player) { player.targetX = q.x; player.targetY = q.y; player.fpPath = null; } else a._fpPath = null; }
    const face = (a, x, y) => { const dx = x - a.x, dy = y - a.y, L = Math.hypot(dx, dy); if (L > 1e-6) { a.dirX = dx / L; a.dirY = dy / L; a.headAngle = Math.atan2(dy, dx); } };   // (set, not turned: a follower just made has no heading to turn from)
    face(ours, tq[0], tq[1]); face(theirs, oq[0], oq[1]);
}

// ── ITS ATTACKS ──
// [{ id, name, tag, fx }]: a follower's are its battle cards that attack (its basic, its second and extra attacks, its Ultimate: js/cardbattle.js _cbAllCards); a creature's its bite and
// its special (js/abilities.js), a roly-poly's CURL (js/rolypoly.js); a boss's its encounter's moves, listed and not played (`list`)
function showcasePlays() {
    const u = _sc.subj; if (!u) return [];
    if (!(u instanceof Predator)) {
        const cards = typeof _cbAllCards === "function" ? _cbAllCards(u) : [];
        return cards.filter(c => c.kind === "basic" || c.kind === "move" || c.kind === "ult").map(c => ({ id: c.kind + (c.kind === "move" ? ":" + c.id : ""), name: c.name, tag: c.tag, fx: c.fx || "" }));
    }
    const out = [];
    const boss = _sc.entry && _sc.entry.kind === "boss" ? showcaseBossMoves(_sc.entry.boss).map(m => Object.assign({ list: true }, m)) : [];
    if (boss.length && u.noBite) return boss;   // (THE ANT QUEEN, VOLTWYRM: their moves are all they have)
    if (!u.noBite) out.push({ id: "bite", name: "BITE", tag: "ATTACK", fx: "Its bite on the one in front of it." });
    const k = u.abilityKey, D = k && typeof ABILITY_DEFS !== "undefined" ? ABILITY_DEFS[k] : null;
    if (D && k !== "LEAP") out.push({ id: "special", name: D.name, tag: "SPECIAL", fx: "" });
    if (D && k === "LEAP") out.push({ id: "special", name: D.name, tag: "ESCAPE", fx: "" });
    if (typeof isRolyPoly === "function" && isRolyPoly(u)) out.push({ id: "curl", name: "CURL", tag: "DEFENCE", fx: "" });
    return out.concat(boss);   // (THE TOXIC ANT QUEEN: her bite and her special play; her bombs, spit and nymphs are her encounter's)
}
// a boss's moves, from its encounter's own row (js/bosses.js BOSS_ENCOUNTERS): its name, and a line of what it does
function showcaseBossMoves(id) {
    const E = typeof bossEnc === "function" ? bossEnc(id) : null; if (!E) return [];
    const out = [];
    if (E.moves) for (const k of Object.keys(E.moves)) { const M = E.moves[k]; out.push({ id: "boss:" + k, name: M.name || (k === "crush" ? "MANDIBLE CRUSH" : k === "stomp" ? "TREMOR STOMP" : k === "brood" ? "BROOD CALL" : k.toUpperCase()), tag: k === "brood" ? "CALL" : "ATTACK", move: k }); }
    if (E.attacks) for (const k of Object.keys(E.attacks)) out.push({ id: "boss:" + k, name: k === "bomb" ? "TOXIC BOMB" : k === "spit" ? "SPIT" : k.toUpperCase(), tag: "ATTACK", move: k });
    if (E.waves) out.push({ id: "boss:waves", name: "TOXIC NYMPHS", tag: "CALL", move: "waves" });
    return out;
}
function showcaseSelect(id) { const p = showcasePlays().find(x => x.id === id); if (!p) return false; _sc.sel = id; _scPost({ ev: "selected", sel: id }); return true; }
// is the stage waiting for a tap? (the battle on, its turn yours, nothing still playing out)
function showcaseIdle() {
    if (!_sc.subj || !_sc.dummy || typeof _cb === "undefined" || _cb.phase !== "on" || !_cb.turn || _cb.turn.who !== "you" || !_cb.lay) return false;
    const live = _cb.foes.some(a => a && !a.dead && !a._swallowedBy); if (!live) return false;
    return true;
}
// PLAY the chosen attack (or `id`): true when it was let go
function showcasePlay(id) {
    const p = showcasePlays().find(x => x.id === (id || _sc.sel)); if (!p || p.list || !showcaseIdle()) return false;
    const u = _sc.subj, f0 = _scF();
    _cb.acted.clear(); _cb.cd.clear(); if (_cb.charge) _cb.charge.clear();
    if (!(u instanceof Predator)) {   // A FOLLOWER: the card, fired at once, the dummy where it reaches it from
        const kind = p.id.split(":")[0], mid = kind === "move" ? p.id.split(":")[1] : null;
        u.health = u.maxHealth; u.ultimateCharge = 100;
        let d = null; for (const n of SHOWCASE.far) { _scLay(n); if (typeof _cbCanHit !== "function" || _cbCanHit(u, _sc.dummy, kind, mid)) { const S = typeof cardShapeFor === "function" && typeof cardShapeDef === "function" && cardShapeDef(u, kind, mid) ? cardShapeFor(u, kind, mid, _sc.dummy) : null; if (!S || S.ok) { d = n; break; } } }
        if (d === null) _scLay(1);
        const ok = typeof cardBattlePlay === "function" && cardBattlePlay(u, kind, mid, _sc.dummy, true);
        if (ok) { _sc.busy = true; _sc.playing = p.id; _sc.t0 = f0; _scPost({ ev: "playing", play: p.id }); }
        return !!ok;
    }
    // A CREATURE: its own turn in the battle, on the dummy in front of it
    u.health = u.maxHealth; u._scUse = p.id; u.attackCooldown = 0; u.attackWindup = 0;
    let d = 1; if (p.id === "special" && u.abilityKey === "LEAP_STRIKE") { const D = ABILITY_DEFS.LEAP_STRIKE; d = Math.max(2, Math.min(3, Math.ceil(D.min))); }
    _scLay(d);
    if (p.id === "special") { u.abilityCharge = 100; u.abilityPhase = "ready"; u.calledBackup = false; if (u.abilityKey === "LEAP") u.health = u.maxHealth * 0.3; if (u.abilityKey === "BACKUP_CALL") u.health = u.maxHealth * 0.45; }
    if (p.id === "curl") { u.curled = 0; u.curlRest = 0; u.health = u.maxHealth * 0.45; const ok = typeof rolyAfterHit === "function" && rolyAfterHit(u); u.health = u.maxHealth; if (!ok) return false; }
    _cb.acted.add(_sc.dummy);
    if (typeof _cbAfterAct === "function") _cbAfterAct(f0);   // (the squad's round over: its own turn, js/cardbattle.js _cbFoesTurn)
    _sc.busy = true; _sc.playing = p.id; _sc.t0 = f0; _scPost({ ev: "playing", play: p.id });
    return true;
}
// what a creature of the stage may let go in its turn (js/abilities.js _abShouldFire asks): null when the stage has nothing to say; true: its special now; false: not
function showcaseAbility(pred) {
    if (!showcaseOn() || !pred || !pred.showcase) return null;
    if (pred._scUse !== "special") return false;
    return true;
}

// ── EACH FRAME (js/facilitytutorial.js facilityTutorialTick, in place of the facility's own) ──
function showcaseTick() {
    if (!showcaseOn()) return;
    if (!_sc.ready) { if (typeof view3dShowing === "function" && view3dShowing() && typeof cardBattleOn === "function" && cardBattleOn()) { _sc.ready = true; _scPost({ ev: "ready" }); } else return; }
    if (_sc.want) _scMake();
    const d = _sc.dummy; if (d && !d.dead) { if (d.health < d.maxHealth) d.health = d.maxHealth; d.moveSpeed = d.baseMoveSpeed = 0; }
    const u = _sc.subj; if (!u) return;
    if (u.dead || !d || d.dead) { const e = _sc.entry; if (e) { _sc.want = { id: e.id, element: e.element }; _scMake(); } return; }   // (should one have gone after all: the stage made again)
    if (typeof cardBattlePhase === "function" && cardBattlePhase() === "off" && !(typeof cardBattleActive === "function" && cardBattleActive())) _scBattle();   // (a battle the game ended: begun again)
    if (_sc.busy && showcaseIdle() && _scF() - (_sc.t0 || 0) > 10) {
        _sc.busy = false; _sc.playing = null; u._scUse = null;
        for (const a of actors.slice()) if (a && !a.dead && a !== u && a !== d && a !== player && (a instanceof Predator)) { a.dead = true; a.deathProcessed = true; a._xpGiven = true; }   // (what a call for backup brought: gone with its turn)
        actors = actors.filter(a => !a.dead || a === player); if (typeof _cb !== "undefined") _cb.foes = _cb.foes.filter(a => a === u || a === d);
        _scLay(SHOWCASE.far[0]); _scPost({ ev: "idle" });
    }
    if (typeof _bossShotsTick === "function") _bossShotsTick();
}
// THE CAMERA, for the battle's (js/cardbattle.js cardBattleCam): on the middle of the two, turned and zoomed as the finger has it; null when the stage has nothing
function showcaseCam() {
    if (!showcaseOn() || !_sc.subj || typeof _cb === "undefined" || !_cb.lay) return null;
    const L = _cb.lay, base = Math.atan2(L.ux, -L.uy), s = _sc.portrait && _cb.slots ? _cb.slots.get(_sc.subj) : null;
    return { x: s ? s.x : (L.sx + L.ex) / 2, y: s ? s.y : (L.sy + L.ey) / 2, dir: base + _sc.yaw, zoom: _sc.zoom, pitch: (typeof CARD_BATTLE !== "undefined" ? CARD_BATTLE.pitch : 50) * Math.PI / 180 };
}
// A PICTURE (tools/catalogshots.js takes the catalog's): the subject alone (the dummy not drawn), the camera close on it, turned and zoomed as asked; off, the stage as it was
function showcasePortrait(on, zoom, yaw) { _sc.portrait = !!on; if (on) { if (Number.isFinite(zoom)) _sc.zoom = zoom; if (Number.isFinite(yaw)) _sc.yaw = yaw; } else { _sc.zoom = SHOWCASE.cam.zoom; _sc.yaw = SHOWCASE.cam.yaw; } return true; }
function showcaseDummyHidden() { return showcaseOn() && !!_sc.portrait; }
function showcaseTurn(rad) { if (!Number.isFinite(rad)) return false; _sc.yaw = ((_sc.yaw + rad) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return true; }
function showcaseZoom(k) { if (!Number.isFinite(k) || !(k > 0)) return false; _sc.zoom = Math.max(SHOWCASE.cam.min, Math.min(SHOWCASE.cam.max, _sc.zoom * k)); return true; }
function showcaseState() { return { ready: _sc.ready, id: _sc.entry ? _sc.entry.id : null, element: _sc.entry ? _sc.entry.element : null, sel: _sc.sel, busy: _sc.busy, playing: _sc.playing, yaw: _sc.yaw, zoom: _sc.zoom, idle: showcaseIdle() }; }

// ── A TAP ON THE SUBJECT, A DRAG, A PINCH ──
// is the screen point (canvas px) on the subject? Its feet and its head as the 3D view has them, and a margin round the line between
function _scOnSubject(px, py) {
    const u = _sc.subj, V = typeof VIEW3D !== "undefined" && VIEW3D.view; if (!u || !V || typeof V.screenNow !== "function") return false;
    const lift = typeof facilityLiftPx === "function" ? facilityLiftPx(u.x, u.y) : 0, top = typeof view3dBody === "function" && view3dBody(u) && typeof view3dTop === "function" ? view3dTop(u) : 30;
    const a = V.screenNow(u.x, u.y, lift), b = V.screenNow(u.x, u.y, lift + Math.max(24, top) * 1.4); if (!a || !b) return false;
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L2)), qx = a[0] + dx * t, qy = a[1] + dy * t;
    const k = typeof canvas !== "undefined" && canvas.getBoundingClientRect ? canvas.width / (canvas.getBoundingClientRect().width || canvas.width) : 1;
    return Math.hypot(px - qx, py - qy) <= Math.max(SHOWCASE.tap.near * k, Math.sqrt(L2) * 0.6);
}
function _scCanvasAt(e) { const r = canvas.getBoundingClientRect(), k = canvas.width / (r.width || canvas.width); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
function showcaseTap(px, py) {   // (canvas px) true when the tap played the attack
    if (!_scOnSubject(px, py)) { _scPost({ ev: "missed" }); return false; }
    const ok = showcasePlay(); if (!ok) _scPost({ ev: "wait", busy: _sc.busy }); return ok;
}
function _scWire() {
    if (typeof window === "undefined" || !window.addEventListener || _scWire.done) return; _scWire.done = true;
    const stop = e => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
    const onCanvas = e => typeof canvas !== "undefined" && canvas && (e.target === canvas || (e.target && e.target.id === "view3dCanvas") || e.target === document.body || e.target === document.documentElement);
    window.addEventListener("pointerdown", e => { if (!onCanvas(e)) return; stop(e); _sc.ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (_sc.ptr.size === 1) _sc.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, moved: false }; else if (_sc.ptr.size === 2) { const p = [..._sc.ptr.values()]; _sc.pinch = { d0: Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) || 1, z0: _sc.zoom }; if (_sc.drag) _sc.drag.moved = true; } }, { capture: true, passive: false });
    window.addEventListener("pointermove", e => { if (!_sc.ptr.has(e.pointerId)) return; stop(e); _sc.ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (_sc.pinch && _sc.ptr.size >= 2) { const p = [..._sc.ptr.values()]; _sc.zoom = Math.max(SHOWCASE.cam.min, Math.min(SHOWCASE.cam.max, _sc.pinch.z0 * Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) / _sc.pinch.d0)); return; }
        const D = _sc.drag; if (!D || D.id !== e.pointerId) return;
        if (!D.moved && Math.hypot(e.clientX - D.x0, e.clientY - D.y0) > SHOWCASE.tap.move) D.moved = true;
        if (D.moved) { showcaseTurn(-(e.clientX - D.x) * SHOWCASE.cam.deg * Math.PI / 180); } D.x = e.clientX; }, { capture: true, passive: false });
    const lift = e => { if (!_sc.ptr.has(e.pointerId)) return; stop(e); _sc.ptr.delete(e.pointerId); const D = _sc.drag;
        if (_sc.ptr.size < 2) _sc.pinch = null;
        if (D && D.id === e.pointerId) { _sc.drag = null; if (!D.moved && e.type === "pointerup" && !_sc.ptr.size) { const q = _scCanvasAt(e); showcaseTap(q[0], q[1]); } } };
    window.addEventListener("pointerup", lift, { capture: true, passive: false }); window.addEventListener("pointercancel", lift, { capture: true, passive: false });
    for (const k of ["mousedown", "mouseup", "mousemove", "click", "dblclick", "contextmenu", "touchstart", "touchmove", "touchend"]) window.addEventListener(k, e => { if (onCanvas(e)) stop(e); }, { capture: true, passive: false });
    window.addEventListener("wheel", e => { stop(e); showcaseZoom(e.deltaY < 0 ? SHOWCASE.cam.wheel : 1 / SHOWCASE.cam.wheel); }, { capture: true, passive: false });
    window.addEventListener("keydown", e => { const k = e.key; if (k === "ArrowLeft") showcaseTurn(0.2); else if (k === "ArrowRight") showcaseTurn(-0.2); else if (k === "+" || k === "=") showcaseZoom(SHOWCASE.cam.wheel); else if (k === "-") showcaseZoom(1 / SHOWCASE.cam.wheel); else if (k === " " || k === "Enter") showcasePlay(); else return; stop(e); }, { capture: true });
    // THE PAGE'S WORDS (catalog.html): from this page's own origin only
    window.addEventListener("message", e => {
        if (e.origin !== window.location.origin && !(window.location.origin === "null" && e.origin === "null")) return;
        const m = e.data; if (!m || m.conduit !== "showcase" || typeof m.op !== "string") return;
        if (m.op === "pick") showcasePick(m.id, m.element);
        else if (m.op === "select") showcaseSelect(m.play);
        else if (m.op === "play") { if (m.play) showcaseSelect(m.play); showcasePlay(); }
        else if (m.op === "turn") showcaseTurn(Number(m.by));
        else if (m.op === "zoom") showcaseZoom(Number(m.by));
        else if (m.op === "view") { _sc.yaw = SHOWCASE.cam.yaw; _sc.zoom = SHOWCASE.cam.zoom; }
        else if (m.op === "portrait") showcasePortrait(!!m.on, Number(m.zoom), Number(m.yaw));
        else if (m.op === "state") _scPost({ ev: "state", state: showcaseState() });
    });
}
// THE START (js/facilityplay.js facilityPlayStart, after the test chamber's): nothing of the facility's own in the way; the page told once the stage can take a subject (showcaseTick)
function showcaseStart(F) {
    if (!showcaseOn() || typeof _fp === "undefined" || !_fp) return false;
    if (typeof CARD_BATTLE !== "undefined") { CARD_BATTLE.dealt = false; CARD_BATTLE.ants = null; if (CARD_BATTLE.foeBlock) CARD_BATTLE.foeBlock.on = false; }   // (every card in hand; no ants' limit; no enemy blocks its turn away)
    _scClear(); _sc.ready = false; _scWire();
    const s = _scTile(SHOWCASE.spot); if (s && typeof player !== "undefined") { player.x = player.targetX = player.visualX = s[0] - 2; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; }
    _fp.showcase = true;
    return true;
}
