// THE TECHNICIANS' UTILITY SECONDARIES (docs/TECHNICIAN-SECONDARIES.md; the owner, 2026-12-11, an interview over the Notion page "Conduit — Technician Secondaries (Dec 9, 2026)": "Write up,
// then build"). "The Technician is the support class, not a tank": in a CARD BATTLE each of the eight Technicians plays a support or utility move in place of its damage Secondary; its basic hit
// keeps its damage ("Keeps its damage"); where a new one hurts, it does half a basic hit ("Half a basic hit"), so the eight leave the spread rule (js/cardshapes.js CARD_SPREAD).
//   TOXIC THREAD  (Blight Spider)    a gooey blob along a line, up to 4 hexes: the first enemy on it POISONED, no damage; a trail behind it 2 turns that poisons an enemy on it ("Poisons it")
//   THERMAL VENT  (Thermite Burrower) a vent on a hex within 2, 2 turns ("Within 2 hexes, 2 turns"): one of yours on it gains 1 fire energy a turn; an enemy on it takes half a basic hit a turn,
//                                    none as it is placed ("Only while on it")
//   ION ORB       (Manta Ray)        an orb on a hex within 2, 2 turns ("ION ORB", "1 energy"): yours within 1 of it +1 hex a MOVE and 1 electric energy as your turn begins; an enemy that steps on
//                                    it takes half a basic hit and it fizzles; one of yours that steps on it pops it, no damage. The Manta Ray's basic hit also gives it 1 electric energy on a hit
//   GLACIER WALL  (Igloo Skater)     a wall on 2 hexes side by side within 2, you aim ("Within 2 hexes, you aim"; "GLACIER WALL"): nothing walks or attacks through it, 3 turns, 12 health a hex
//   BLADE ROLL    (Hammer Slug)      it rolls 3 hexes, half a basic hit to each enemy in its path, and ends past them shielded; shield goo 2 hexes wide behind it: one of yours that picks it up
//                                    is shielded ("BLADE ROLL only", "Keep BLADE ROLL", "Bigger, fixed"). Its SHELL GUARD stays as it is
//   PHASE FIELD   (Goo Proxy)        a hex and the 6 round it within 2, 2 turns: everyone in it, the Proxy too, moves 1 hex a MOVE ("Approved as written")
//   TAPROOT       (Stonepetal)       one enemy within 2 ROOTED: it cannot move through its next turn, but it can still attack ("Approved as written")
//   MURK          (Divepod)          a hex and the 6 round it within 2, 2 turns: no ranged attack passes through it, your side's too; walking still works ("Approved as written")
// THE AGENT'S, PROVISIONAL (the doc's §5): every number the owner did not give (the poison's turns, the shields' 30 and 10, the goo's 2 turns, the vent's cost read as 1 energy); the trail along
// the blob's path; "+1 speed" read as a hex more a MOVE this round; the orb's energy to the ally by it, its basic hit's to the Manta Ray; walking onto the orb pops it as a bump does; a wall's health
// lost to an enemy that cannot walk anywhere and stands beside it; a rooted enemy not pushed either; murk and a wall cut a line through their hexes, not a line that only starts or ends on one;
// the goo's shields gone with the battle. Card battles only: the real-time fights keep today's Secondaries. The look: hexes lit on the floor in the element's colour, and in the 3D view each its
// own animation (the owner, 2026-12-11: "The secondary have animations", "Reuse + new": THE LOOK IN 3D below); the card's picture is today's Secondary's until its own is made.
const TECH_SECOND = {
    on: true,
    half: 0.5,   // where one hurts: half a basic hit (the basic hit as it was last struck, js/cardbattle.js cardBattleSpreadAmt)
    of: { blightspider: ["venom_bite", "toxic_thread"], thermite: ["magma_vent", "thermal_vent"], hovershell: ["shock_zap", "ion_orb"], igloo: ["skate_charge", "glacier_wall"],
          hammerslug: ["blade_roll", "goo_roll"], gooproxy: ["phase_swap", "phase_field"], coralcrab: ["stake_ring", "taproot"], divepod: ["pressure_jet", "murk"] },   // form: [today's, the new]
    name: { toxic_thread: "TOXIC THREAD", thermal_vent: "THERMAL VENT", ion_orb: "ION ORB", glacier_wall: "GLACIER WALL", goo_roll: "BLADE ROLL", phase_field: "PHASE FIELD", taproot: "TAPROOT", murk: "MURK" },
    cost: { toxic_thread: 2, thermal_vent: 1, ion_orb: 1, glacier_wall: 2, goo_roll: 2, phase_field: 2, taproot: 2, murk: 2 },   // energy (the Notion page's; ION ORB the owner's "1 energy")
    reach: { toxic_thread: 4, thermal_vent: 2, ion_orb: 2, glacier_wall: 2, goo_roll: 3, phase_field: 2, taproot: 2, murk: 2 },   // hexes from its own
    thread: { poison: 2, trail: 2 },                 // turns
    vent: { turns: 2, energy: 1 },
    orb: { turns: 2, near: 1, pace: 1, energy: 1, basic: 1 },
    wall: { turns: 3, hp: 12 },
    roll: { ally: 30, self: 10, goo: 2 },            // shields; the goo's turns
    field: { turns: 2, r: 1 },
    murk: { turns: 2, r: 1 },
    col: { trail: "#8dff4a", vent: "#ff7a2a", orb: "#ffe733", wall: "#9fe8ff", goo: "#ffcf73", field: "#c98bff", murk: "#3a8fb0", root: "#ff8fc8", ember: "#ff7a2a", webthread: "#8dff4a" },
};
const _ts = { zones: [], rooted: new Set(), shielded: new Set(), fx: [] };   // the battle's: each zone { k, hexes, keys, by, left, amt, hit, hp, fx }; fx: the looks held (THE LOOK IN 3D)
function techSecondOn() { return !!TECH_SECOND.on; }
// the move a form plays in a card battle in place of `id` (its own id when it has none)
function techSecondId(f, id) { const p = f && f.evolved && TECH_SECOND.of[f.evolved]; return TECH_SECOND.on && p && p[0] === id ? p[1] : id; }
function techSecondIs(id) { return !!id && !!TECH_SECOND.name[id]; }
function techSecondOld(id) { for (const k in TECH_SECOND.of) if (TECH_SECOND.of[k][1] === id) return TECH_SECOND.of[k][0]; return null; }
// a new move as a card reads it (its name; the wind-up and recharge of the move it replaces)
function techSecondMove(id) {
    if (!techSecondIs(id)) return null; const o = typeof MOVES !== "undefined" ? MOVES[techSecondOld(id)] : null;
    return { id, name: TECH_SECOND.name[id], windup: o ? o.windup : 1, tech: true };
}
function techSecondCost(id) { return techSecondIs(id) ? TECH_SECOND.cost[id] : undefined; }
function techSecondReach(id) { return techSecondIs(id) ? TECH_SECOND.reach[id] : undefined; }
// half a basic hit of `f`'s: { amount, hit }
function _tsHalf(f) { const s = cardBattleSpreadAmt(f), share = typeof CARD_SPREAD !== "undefined" && CARD_SPREAD.share > 0 ? CARD_SPREAD.share : 1; return { amount: s.amount / share * TECH_SECOND.half, hit: s.hit }; }
function _tsHurt(a, by, amt, hit) {
    if (!a || a.dead || !(amt > 0) || typeof applyDamage !== "function") return;
    _cb.spreadBlow = true; try { applyDamage(a, amt, by, (by && by.element) || null, false, false, hit); } finally { _cb.spreadBlow = false; }
}
function _tsWord(a, text, col) { if (a && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text, color: col, size: 13, life: 50, vy: -0.04 }); }
function _tsMine(a) { return !!a && a.isFollower === true && a.team === "green" && !a.dead && _cbAlive(a); }
function _tsFoeRaw(a) { return typeof _cbFoeOk === "function" && _cbFoeOk(a) && _cb.foes.indexOf(a) >= 0; }   // (a robot's form of the battle)
function _tsFoe(a) { return typeof _cbRedNow === "function" && _cbRedNow() ? _tsMine(a) : _tsFoeRaw(a); }   // (an enemy of the side acting: one of yours while a robot's form casts, R4)
// A ZONE'S SIDE (R4, 2026-12-20): a zone a robot's form left (Z.red) works the other way round: it hurts or poisons yours on it, and its gifts (energy, a hex more, the goo's shield) go to the robot's forms
function _tsEnemyOf(Z, u) { return Z.red ? _tsMine(u) : _tsFoeRaw(u); }
function _tsAllyOf(Z, u) { return Z.red ? _tsFoeRaw(u) : _tsMine(u); }
function _tsGive(g, el, n) { let k = 0; for (let i = 0; i < n; i++) if (g && g.isRival ? typeof circuitEnergyGive === "function" && circuitEnergyGive(g, el, 1) : _cbEnMake(g, el)) k++; return k; }   // (a robot's form: its own energy, js/circuitcards.js)
function _tsKey(c) { return cardHexKey(c[0], c[1]); }
function _tsAt(a) { const s = _cbSq(a); return cardHexKey(s[0], s[1]); }
function _tsZone(k, hexes, by, left, extra) { const Z = Object.assign({ k, hexes, keys: new Set(hexes.map(_tsKey)), by, left, red: !!(by && by.isRival) }, extra || {}); _ts.zones.push(Z); return Z; }
function _tsOn(k) { return _ts.zones.filter(Z => Z.k === k && Z.left > 0); }

// ── THE SHAPES (js/cardshapes.js cardShapeFor: a card's hexes as it is dragged) ──
const _TS_SHAPES = {
    toxic_thread: { tech: true, kind: "thread", aim: "foe", target: "1 enemy in a line of 4" },
    thermal_vent: { tech: true, kind: "spot", aim: "tile", target: "A hex within 2" },
    ion_orb:      { tech: true, kind: "spot", aim: "tile", free: true, target: "A free hex within 2" },
    glacier_wall: { tech: true, kind: "wall", aim: "tile", target: "2 free hexes within 2" },
    goo_roll:     { tech: true, kind: "roll", aim: "foe", target: "Line of 3 hexes" },
    phase_field:  { tech: true, kind: "area", aim: "tile", r: () => TECH_SECOND.field.r, target: "7 hexes within 2" },
    taproot:      { tech: true, kind: "root", aim: "foe", target: "1 enemy within 2" },
    murk:         { tech: true, kind: "area", aim: "tile", r: () => TECH_SECOND.murk.r, target: "7 hexes within 2" },
};
for (const id in _TS_SHAPES) { _TS_SHAPES[id].id = id; CARD_SHAPES[id] = _TS_SHAPES[id]; }
Object.assign(_CS_FACE_ICON, { thread: "line", spot: "one", wall: "area", roll: "line", area: "area", root: "one" });
function _tsTaken(skip) { const s = new Set(); for (const [a, q] of _cb.slots) if (a && a !== skip && !a.dead && !_cb.out.has(a)) s.add(cardHexKey(q.x, q.y)); for (const c of techSecondWalls()) s.add(_tsKey(c)); return s; }
function techSecondShape(def, S, c) {
    const { f, A, foes, E, T, q, bad } = c, id = def.id, R = TECH_SECOND.reach[id], far = P => Math.hypot(P[0] - A[0], P[1] - A[1]) > R + 0.05;
    const P = E ? q : T; if (!P) return bad(E ? "NO HEX" : "NO TARGET");
    const pass = !!E && typeof cardBattlePassCast === "function" && cardBattlePassCast(f, E);   // (PASSING BY, 2026-12-20: struck where it now stands, from afar; its reach and sight were judged on its way, js/cardbattle.js _cbPassing)
    if (!pass && far(P)) return bad("OUT OF ITS REACH");
    if (!pass && !_csSees(A[0], A[1], P[0], P[1])) return bad("IT CANNOT SEE THERE");
    switch (def.kind) {
    case "thread": {   // (the blob along the line to its target: the first enemy on it struck; the hexes before it, its trail; PASSING BY: its target, the trail the line's hexes before it)
        const ang = Math.atan2(q[1] - A[1], q[0] - A[0]), tiles = _csRay(A[0], A[1], ang, Math.hypot(q[0] - A[0], q[1] - A[1]), (x, y) => _csFloor(x, y) && _csWalks(A[0], A[1], x, y));
        let hit = null, trail = []; if (!pass) for (const t of tiles) { const on = _csOn(foes, [t]); if (on.length) { hit = on[0]; break; } trail.push(t); } else trail = tiles.slice(0, R);
        if (!hit) { hit = E; trail = trail.filter(t => _tsKey(t) !== _tsKey(q)); }
        const h = _csSq(hit); S.hit = [h]; S.eff = trail; S.main = hit; S.mask = [hit]; S.aim = [hit]; break; }
    case "spot": {
        if (def.free && _tsTaken(f).has(_tsKey(T))) return bad("THAT HEX IS TAKEN");
        S.tile = T; S.hit = [T]; S.mask = _csOn(foes, [T]); S.aim = [{ x: T[0], y: T[1], _csTile: true }]; break; }
    case "wall": {   // (the hex aimed at and the one beside it across the Skater's line to it: left, else right)
        const taken = _tsTaken(f); if (taken.has(_tsKey(T)) || _tsKey(T) === _tsKey(A)) return bad("THAT HEX IS TAKEN");
        const L = Math.hypot(T[0] - A[0], T[1] - A[1]) || 1, ux = (T[0] - A[0]) / L, uy = (T[1] - A[1]) / L;
        const side = [[-uy, ux], [uy, -ux]].map(([px, py]) => cardHex(T[0] + px, T[1] + py)).find(h => _csFloor(h[0], h[1]) && !taken.has(_tsKey(h)) && _tsKey(h) !== _tsKey(A) && _tsKey(h) !== _tsKey(T));
        S.tile = T; S.hit = side ? [T, side] : [T]; S.mask = []; S.aim = [{ x: T[0], y: T[1], _csTile: true }]; break; }
    case "roll": {   // (3 hexes along its line to its target, through the enemies on them; the goo on them and the row beside)
        const ang = Math.atan2(q[1] - A[1], q[0] - A[0]); S.hit = _csRay(A[0], A[1], ang, R, (x, y) => _csFloor(x, y) && _csWalks(A[0], A[1], x, y));
        if (!S.hit.some(t => _tsKey(t) === _tsKey(q))) S.hit.push(q);
        S.main = E; S.mask = _csOn(foes, S.hit); if (S.mask.indexOf(E) < 0) S.mask.push(E); S.aim = [E];
        const ux = Math.cos(ang), uy = Math.sin(ang), keys = new Set(S.hit.map(_tsKey)), side = [];
        for (const t of S.hit) { const h = cardHex(t[0] - uy, t[1] + ux), k = _tsKey(h); if (!keys.has(k) && k !== _tsKey(A) && _csFloor(h[0], h[1])) { keys.add(k); side.push(h); } }
        S.eff = side; break; }
    case "area": {
        S.tile = T; S.eff = _csDisc(T[0], T[1], c.V(def.r), false).filter(h => _csFloor(h[0], h[1]) && _csSees(T[0], T[1], h[0], h[1])); S.mask = []; S.aim = [{ x: T[0], y: T[1], _csTile: true }]; break; }
    case "root": {
        S.hit = [q]; S.main = E; S.mask = [E]; S.aim = [E]; break; }
    default: return null;
    }
    S.maskSet = new Set(S.mask);
    return S;
}

// ── PLAYED (js/cardshapes.js cardShapeFire): what each does at once; true when it went off ──
function techSecondFire(f, id, S) {
    if (!f || !S || !S.ok || typeof _cb === "undefined") return false;
    const C = TECH_SECOND, col = C.col;
    switch (id) {
    case "toxic_thread": {
        const t = S.main; if (!_tsFoe(t)) return false;
        _cbTcStatus(t, "poison", C.thread.poison, f); _tsWord(t, "POISONED", col.trail);
        const Z = S.eff.length ? _tsZone("trail", S.eff.slice(), f, C.thread.trail) : null, fly = _tsFly(f, t);
        _tsFx({ type: "tsthread", by: f, on: t, x: t.x, y: t.y, x0: f.x, y0: f.y, fly, hexes: Z ? Z.hexes.slice() : [], life: fly + 30, maxLife: fly + 30, element: "toxic" }, Z);
        return true; }
    case "thermal_vent": { const h = _tsHalf(f), Z = _tsZone("vent", [S.tile], f, C.vent.turns, { amt: h.amount, hit: h.hit });
        _tsFx({ type: "magmavent", by: f, x: S.tile[0], y: S.tile[1], radius: TS_FX.ventR, bite: 0, burstAt: -1e9, element: "fire", _cbHeld: true }, Z);   // (_cbHeld: none of MAGMA VENT's own bites, js/elements.js; burstAt: no burst as it opens, "Only while on it")
        _tsWord({ x: S.tile[0], y: S.tile[1] }, "THERMAL VENT", col.vent); if (typeof passivesBurrowSync === "function") passivesBurrowSync(); return true; }
    case "ion_orb": { const h = _tsHalf(f), Z = _tsZone("orb", [S.tile], f, C.orb.turns, { amt: h.amount, hit: h.hit });
        _tsFx({ type: "tsorb", by: f, x: S.tile[0], y: S.tile[1], near: C.orb.near, element: "electric" }, Z); _tsWord({ x: S.tile[0], y: S.tile[1] }, "ION ORB", col.orb); return true; }
    case "glacier_wall": { const hp = new Map(S.hit.map(c => [_tsKey(c), C.wall.hp])), Z = _tsZone("wall", S.hit.slice(), f, C.wall.turns, { hp });
        _tsFx({ type: "tswall", by: f, x: S.tile[0], y: S.tile[1], hexes: Z.hexes.slice(), keys: Z.hexes.map(_tsKey), hp0: C.wall.hp, element: "ice" }, Z); _tsWord({ x: S.tile[0], y: S.tile[1] }, "GLACIER WALL", col.wall); return true; }
    case "goo_roll": {
        const h = _tsHalf(f), cut = S.mask.filter(_tsFoe), x0 = f.x, y0 = f.y; for (const a of cut) _tsHurt(a, f, h.amount, h.hit);
        _csDashEnd(f, S);   // (it ends past them: on the farthest free hex of its line)
        _tsRoll(f, x0, y0, cut);   // (the Hammer Slug's roll, from where it stood to there: only its look)
        const goo = S.hit.concat(S.eff).filter(c => _tsKey(c) !== _tsAt(f)); if (goo.length) _tsZone("goo", goo, f, C.roll.goo);
        _tsShield(f, C.roll.self); return true; }
    case "phase_field": { const Z = _tsZone("field", S.eff.slice(), f, C.field.turns); _tsFx({ type: "tsfield", by: f, x: S.tile[0], y: S.tile[1], hexes: Z.hexes.slice(), element: "flux" }, Z);
        _tsWord({ x: S.tile[0], y: S.tile[1] }, "PHASE FIELD", col.field); return true; }
    case "murk": { const Z = _tsZone("murk", S.eff.slice(), f, C.murk.turns); _tsFx({ type: "tsmurk", by: f, x: S.tile[0], y: S.tile[1], hexes: Z.hexes.slice(), element: "water" }, Z);
        _tsWord({ x: S.tile[0], y: S.tile[1] }, "MURK", col.murk); return true; }
    case "taproot": { const t = S.main; if (!_tsFoe(t)) return false; t._tsRoot = true; _ts.rooted.add(t); _tsFx({ type: "tsroot", by: f, on: t, x: t.x, y: t.y, element: "blossom" }, null, t);
        _tsWord(t, "ROOTED", col.root); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(t) + " · ROOTED", "you"); return true; }
    }
    return false;
}
function _tsShield(a, n) { if (!a || !(n > 0)) return; a.shielded = true; a.shieldAmount = Math.max(a.shieldAmount || 0, n); a._shieldMax = Math.max(a._shieldMax || 0, a.shieldAmount); _ts.shielded.add(a); _tsWord(a, "SHIELDED", TECH_SECOND.col.goo); }

// ── THE LOOK IN 3D (docs/EFFECTS.md §3c; the owner, 2026-12-11: "The secondary have animations", and of how, "Reuse + new"): each move leaves an effect of the game's own (elementEffects) that
// its Technician's entry in the 3D view draws: BLADE ROLL the Hammer Slug's roll ("bladeroll": only its look, its blows struck as it is played; the Slug out of sight while it rolls), THERMAL VENT the
// Thermite Burrower's vent ("magmavent", none of its own bites: _cbHeld; a burst each time it bites an enemy), and six new looks (view3d/attacks_tech.js: tsthread, tsorb, tswall, tsfield, tsroot,
// tsmurk). A look of a zone is held while the zone lasts (its life out of reach, its age kept) and fades out over TS_FX.fade frames as the zone ends: its turns spent, its hexes gone (an orb popped, a
// wall's hexes broken), ROOTED over, the battle over. Nothing in them hurts, moves or holds anyone: the rules are the zones'. The hexes lit on the floor stay (techSecondDraw).
const TS_FX = { hold: 1e5, fade: 24, ventR: 0.5, fly: [8, 20], flyStep: 0.22 };   // (the vent's reach drawn on its one hex; the blob's flight: frames, the fewest and most, and tiles a frame)
function _tsFly(a, b) { const d = Math.hypot(b.x - a.x, b.y - a.y); return Math.max(TS_FX.fly[0], Math.min(TS_FX.fly[1], Math.round(d / TS_FX.flyStep))); }
// a look made: held while zone Z (or ROOTED on `on`) lasts; else for its own life
function _tsFx(e, Z, on) {
    if (typeof elementEffects === "undefined") return null;
    e._ts = true; e.currentRadius = 0;
    if (Z || on) { e.life = e.maxLife = TS_FX.hold; e._tsHeld = true; e._tsZ = Z || null; e._tsOn = on || null; if (Z) Z.fx = e; _ts.fx.push(e); }
    elementEffects.push(e); return e;
}
// the looks whose zone is over fade out (`all`: every one, the battle over)
function _tsFxSync(all) {
    if (!_ts.fx.length) return;
    _ts.fx = _ts.fx.filter(e => {
        const Z = e._tsZ, t = e._tsOn, over = !!all || !(e.life > TS_FX.fade) || (Z ? !(Z.left > 0) || !Z.hexes.length || _ts.zones.indexOf(Z) < 0 : !t || !t._tsRoot || !!t.dead);
        if (over) { e._tsHeld = false; e.life = Math.min(e.life, TS_FX.fade); }
        return !over; });
}
// BLADE ROLL's ball, from where the Slug stood (x0, y0) to where it ends, at the roll's own pace (js/evolution.js ROLL_STEP); `cut`: the enemies its blows struck, sliced in the look as it reaches them
function _tsRoll(f, x0, y0, cut) {
    const dx = f.x - x0, dy = f.y - y0, L = Math.hypot(dx, dy); if (!(L > 0.05)) return null;
    const step = typeof ROLL_STEP !== "undefined" ? ROLL_STEP : 0.08, life = Math.ceil(L / step) + 1, f0 = typeof frame !== "undefined" ? frame : 0;
    f._fxHideUntil = f0 + life;   // (rolled up: its body out of sight while the ball rolls, as in real time; it is at its end already)
    return _tsFx({ type: "bladeroll", by: f, x0, y0, ux: dx / L, uy: dy / L, len: L, hit: [], x: x0, y: y0, life, maxLife: life, element: "core", _tsRoll: cut.slice() });
}

// ── ON THE BATTLE'S CLOCK (js/cardshapes.js cardShapeStays): "foes" as the enemies' turn begins (BY SPEED, the round played out), "you" as your round begins, "end" with the battle ──
function techSecondTurn(at) {
    if (typeof _cb === "undefined") return;
    if (at === "end") { techSecondClear(); return; }
    const C = TECH_SECOND, foes = _cb.foes.filter(_tsFoeRaw), mine = typeof _cbSquad === "function" ? _cbSquad().filter(_tsMine) : [];
    // the bites as the side they bite begins its turn, the gifts as the side they help begins its: "foes" yours bite the robots' forms and a robot's help its own; "you" the other way round (R4)
    const bite = (L, red) => { for (const Z of _tsOn("vent")) if (Z.red === red) for (const a of L) if (Z.keys.has(_tsAt(a))) { _tsHurt(a, Z.by, Z.amt, Z.hit); _tsWord(a, "VENT", C.col.vent); if (Z.fx) Z.fx.burstAt = Z.fx.maxLife - Z.fx.life; }   // (an enemy standing on it: half a basic hit; its look bursts)
        for (const Z of _tsOn("trail")) if (Z.red === red) for (const a of L) if (Z.keys.has(_tsAt(a))) { _cbTcStatus(a, "poison", C.thread.poison, Z.by); } };
    const help = (L, red) => { const en = typeof cardBattleEnergyOn === "function" && cardBattleEnergyOn();
        for (const Z of _tsOn("vent")) if (Z.red === red) for (const g of L) if (Z.keys.has(_tsAt(g)) && en) { _tsGive(g, "fire", C.vent.energy); _tsWord(g, "+" + C.vent.energy + " FIRE", C.col.vent); }
        for (const Z of _tsOn("orb")) { if (Z.red !== red) continue; const o = Z.hexes[0]; for (const g of L) { const s = _csSq(g); if (Math.hypot(s[0] - o[0], s[1] - o[1]) > C.orb.near + 0.05) continue; g._tsPaceR = _cb.round; if (en) _tsGive(g, "electric", C.orb.energy); _tsWord(g, "+1 HEX · +" + C.orb.energy + " ELECTRIC", C.col.orb); } }
        for (const g of L) _tsStep(g, cardHex(..._cbSq(g)), true); };   // (goo under one of its side as its turn begins: picked up)
    if (at === "foes") { bite(foes, false); help(foes, true); return; }
    if (at === "you") {
        bite(mine, true); help(mine, false);
        for (const Z of _ts.zones) Z.left--;
        _ts.zones = _ts.zones.filter(Z => Z.left > 0 && Z.hexes.length);
        _tsFxSync();
    }
}
function techSecondClear() {
    _tsFxSync(true); _ts.zones = []; for (const a of _ts.rooted) if (a) a._tsRoot = false; _ts.rooted.clear();
    for (const a of _ts.shielded) if (a && a.shielded) { a.shieldAmount = 0; a.shielded = false; a._shieldMax = 0; } _ts.shielded.clear();   // (the goo's shields: the battle's only)
}
// ROOTED (TAPROOT): it holds its hex through its next turn (js/cardbattle.js _cbStatusTick, "act": its turn is over)
function techSecondRooted(a) { return !!a && !!a._tsRoot; }
// ROOTED put on an enemy of the battle by another line's move (js/groundmoves.js: DUSTJAW's SINKHOLE): the state alone, none of TAPROOT's own look; true when it is rooted now
function techSecondRoot(t) { if (!_tsFoe(t)) return false; t._tsRoot = true; _ts.rooted.add(t); return true; }
// ROOTED put on one of YOUR followers by a robot's form (js/groundmoves.js groundFoeSinkhole: Brak's DUSTJAW, GROUND's stage 5): the same state, let go of through its next turn as any (js/cardbattle.js _cbStatusTick)
function techSecondRootMine(g) { if (!_tsMine(g)) return false; g._tsRoot = true; _ts.rooted.add(g); return true; }
function techSecondUnroot(list) { let n = 0; for (const a of list) if (a && a._tsRoot) { if (typeof snareKeeps === "function" && snareKeeps(a)) continue;   /* (hooked by SNARE's wire in this very turn: held through its next, js/snare.js) */ a._tsRoot = false; _ts.rooted.delete(a); n++; } if (n) _tsFxSync(); }
// ITS PACE (js/cardbattle.js _cbTiles): rooted, none; in a PHASE FIELD, 1; by an ION ORB this round, a hex more
function techSecondTiles(u, n) {
    if (!u || !(n > 0) || typeof _cb === "undefined" || _cb.phase !== "on") return n;
    if (u._tsRoot) return 0;
    if (u._tsPaceR === _cb.round && u.isFollower) n += TECH_SECOND.orb.pace;
    if (techSecondSlowAt(_tsAt(u))) n = Math.min(n, 1);
    return n;
}
function techSecondSlowAt(k) { for (const Z of _ts.zones) if (Z.k === "field" && Z.left > 0 && Z.keys.has(k)) return true; return false; }
// GLACIER WALL's hexes (js/cardbattle.js _cbGrid: none walks onto them, nor is pushed)
function techSecondWalls() { const out = []; for (const Z of _ts.zones) if (Z.k === "wall" && Z.left > 0) for (const c of Z.hexes) out.push(c); return out; }
// a line from (x0, y0) to (x1, y1) cut by a wall's hex, or (longer than a step) by murk: a hex it crosses, not the ones it starts or ends on (js/cardbattle.js _cbHitsFrom, js/cardshapes.js _csSees)
function techSecondBlocks(x0, y0, x1, y1, tactic) {   // (PRESSURE SEAL: MURK also blocks enemy tactic-card targeting lines, js/passives.js)
    if (!_ts.zones.length) return false;
    const walls = [], murk = []; for (const Z of _ts.zones) { if (!(Z.left > 0)) continue; if (Z.k === "wall") walls.push(Z.keys); else if (Z.k === "murk" && (!tactic || Z.by && Z.by.evolved === "divepod")) murk.push(Z.keys); }
    if (!walls.length && !murk.length) return false;
    const L = Math.hypot(x1 - x0, y1 - y0), k0 = cardHexKey(x0, y0), k1 = cardHexKey(x1, y1), ranged = L > 1.05;
    for (let s = 0.25; s < L; s += 0.25) { const k = cardHexKey(x0 + (x1 - x0) * s / L, y0 + (y1 - y0) * s / L); if (k === k0 || k === k1) continue; if (walls.some(w => w.has(k)) || (ranged && murk.some(m => m.has(k)))) return true; }
    return false;
}
// STEPPED ON (a step of a walk, js/cardbattle.js _cbWalkTick; a hex of a push, _cbPushes): the trail poisons an enemy; an orb fizzles on an enemy (half a basic hit) or pops under one of yours;
// goo shields one of yours (not the Slug that left it)
function techSecondStep(u, c) { if (_ts.zones.length && u && c) _tsStep(u, c, false); }
function _tsStep(u, c, standing) {
    const k = _tsKey(c); if (!_tsFoeRaw(u) && !_tsMine(u)) return;
    for (const Z of _ts.zones) {
        if (!(Z.left > 0) || !Z.keys.has(k)) continue;
        const foe = _tsEnemyOf(Z, u), mine = _tsAllyOf(Z, u);   // (whose zone it is: a robot's form's, the other way round, R4)
        if (Z.k === "trail" && foe && !standing) _cbTcStatus(u, "poison", TECH_SECOND.thread.poison, Z.by);
        else if (Z.k === "orb" && !standing) { Z.left = 0; Z.hexes = []; Z.keys = new Set(); if (Z.fx) Z.fx._pop = foe ? 2 : 1; if (foe) { _tsHurt(u, Z.by, Z.amt, Z.hit); _tsWord(u, "ION ORB", TECH_SECOND.col.orb); } else _tsWord(u, "POP", TECH_SECOND.col.orb); _tsFxSync(); }   // (_pop: its look bursts, an enemy's fizzle the bigger)
        else if (Z.k === "goo" && mine && u !== Z.by) { _tsShield(u, TECH_SECOND.roll.ally); Z.hexes = Z.hexes.filter(h => _tsKey(h) !== k); Z.keys.delete(k); }
    }
}
// THE WALL STRUCK (js/cardbattle.js _cbNextFoe): an enemy with no way towards its prey, beside a wall's hex, strikes it with its bite; at 0 the hex is gone
function techSecondWallBite(a) {
    if (!a) return false; const s = _csSq(a);
    for (const Z of _ts.zones) { if (Z.k !== "wall" || !(Z.left > 0) || Z.solid) continue;   // (solid: SNARE's palms and rocks do not break, js/snare.js)
        const h = Z.hexes.find(c => Math.hypot(c[0] - s[0], c[1] - s[1]) <= 1.05); if (!h) continue;
        const k = _tsKey(h), left = (Z.hp.get(k) || 0) - Math.max(1, (a.power || 1) * (a.toxicWeakened > 0 ? (a.toxicWeakenFactor || 0.6) : 1));
        if (left > 0) Z.hp.set(k, left); else { Z.hp.delete(k); Z.hexes = Z.hexes.filter(c => _tsKey(c) !== k); Z.keys.delete(k); if (!Z.hexes.length) Z.left = 0; }
        _tsWord({ x: h[0], y: h[1] }, left > 0 ? "WALL " + Math.ceil(left) : "WALL BROKEN", Z.col || TECH_SECOND.col.wall); _tsFxSync(); return true; }   // (Z.col: a wall in another line's colours, ADOBE's FORT: js/groundmoves.js)
    return false;
}
// THE MANTA RAY'S BASIC HIT (js/cardbattle.js cardBattleSpread): on an enemy of the battle, 1 electric energy to it, once a turn
function techSecondBasic(f, t) {
    if (!TECH_SECOND.on || !f || f.evolved !== "hovershell" || !(f.isRival ? _tsMine(t) : _tsFoeRaw(t)) || !(typeof cardBattleEnergyOn === "function" && cardBattleEnergyOn())) return;   // (a robot's Manta Ray on one of yours too: its own energy, R4)
    const T = _cb.turn; if (!T || f._tsBasicT === T) return; f._tsBasicT = T;
    const n = _tsGive(f, "electric", TECH_SECOND.orb.basic); if (n) _tsWord(f, "+" + n + " ELECTRIC", TECH_SECOND.col.orb);
}

// ── THE LOOK (js/cardbattle.js cardBattleReticles, every frame of the battle): the zones' hexes lit on the floor in their element's colour, a rooted enemy ringed ──
function techSecondDraw(V) {
    if (!V || typeof ctx === "undefined" || (!_ts.zones.length && !_ts.rooted.size)) return;
    const C = TECH_SECOND.col, hex = (x, y, k) => { const L = typeof cardBattleLift === "function" ? cardBattleLift(x, y) : 0, P = cardHexCorners(x, y, k); ctx.beginPath(); for (let i = 0; i < P.length; i++) { const q = V.screenNow(P[i][0], P[i][1], L); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.closePath(); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineWidth = 2;
    for (const Z of _ts.zones) { if (!(Z.left > 0) || Z.solid) continue; const col = Z.col || C[Z.k] || "#ffffff", fill = Z.k === "wall" ? 0.55 : Z.k === "murk" ? 0.45 : 0.24, k = Z.k === "orb" ? 0.28 : 0.06;
        ctx.fillStyle = ctx.strokeStyle = col; for (const c of Z.hexes) { hex(c[0], c[1], k); ctx.globalAlpha = fill; ctx.fill(); ctx.globalAlpha = 0.85; ctx.stroke(); } }
    ctx.strokeStyle = C.root; ctx.globalAlpha = 0.9; for (const a of _ts.rooted) if (a && a._tsRoot && !a.dead) { const s = _cbSq(a); hex(s[0], s[1], 0.12); ctx.stroke(); }
    ctx.restore();
}

// ── ITS CARD'S WORDS (js/cardshapes.js CARD_SAYS, in the card face's markup: [[keyword]], {{number}}, <<when>>; the target's words are each shape's own, above) ──
{ const n = v => _csN(v), t = v => _csN(v + (v === 1 ? " turn" : " turns")), pc = () => _csN(Math.round(TECH_SECOND.half * 100) + "%"), C = TECH_SECOND;
  Object.assign(CARD_SAYS, {
    // (THE SCRIPT, docs/CARD-WORDS.md, 2026-12-25: how long first, then what it does)
    toxic_thread: () => _csKw("POISONED") + " for " + t(C.thread.poison) + ", no damage. <<Its trail, " + t(C.thread.trail) + ":>> enemies on it are " + _csKw("POISONED") + ".",
    thermal_vent: () => "<<For " + t(C.vent.turns) + ":>> yours on it gain " + n(C.vent.energy) + " fire energy a turn. Enemies take " + pc() + " of its basic hit.",
    ion_orb:      () => "<<For " + t(C.orb.turns) + ":>> yours by it MOVE " + n("+" + C.orb.pace) + " hex, gain " + n(C.orb.energy) + " energy. An enemy on it takes " + pc() + ".",
    glacier_wall: () => "<<For " + t(C.wall.turns) + ":>> a wall, " + n(C.wall.hp) + " health a hex. No one walks or attacks through it.",
    goo_roll:     () => "<<Each enemy hit:>> " + pc() + " of its basic hit. " + _csKw("SHIELDED") + " " + n(C.roll.self) + ". <<Yours on its goo:>> " + _csKw("SHIELDED") + " " + n(C.roll.ally) + ".",
    phase_field:  () => "<<For " + t(C.field.turns) + ":>> everyone in it, yours too, moves only " + n("1 hex") + " a MOVE.",
    taproot:      () => _csKw("ROOTED") + " through its next turn: it cannot move, but it can still attack.",
    murk:         () => "<<For " + t(C.murk.turns) + ":>> no ranged attack passes through, yours too. Anyone can walk in.",
  }); }
