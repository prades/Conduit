// ─────────────────────────────────────────────────────────
//  CARD SHAPES — the squares each attack card takes in a card battle (docs/CARD-BATTLES.md §2.48)
// ─────────────────────────────────────────────────────────
// The owner, 2026-11-17: "We should have some cards that are single target and some cards that are tile target AoE attacks", then "Like some may only strike two, and some might only strike in
// zigzag formations, like our electroskick"; of what was offered, "The shape decides who's hit" (each card a fixed pattern of squares, lit on the floor while it is dragged; exactly the enemies on
// those squares take the attack's own damage and effects, no number changed) and "From what each attack does now"; of the page that drew every card's shape from the code: "Approve and push the
// new tile attack" (2026-11-18; with it the page's suggestions: an area that stays lasts 2 enemy turns, hitting what stands in it at the start of each; the sizes as drawn; ECHO PULSE's 4; the
// draws, SWEET SCENT, SHELL GUARD and ROTTEN DECOY, kept as their cards' own effects).
// HOW: a card's SHAPE (CARD_SHAPES, by its attack; the sizes are the attacks' own reach and radius, read when used) is laid on the battle's squares from where the follower stands and where the card
// is let go (cardShapeFor): on an enemy (one target, a chain, a path, a fan, a swap, a splash), on a floor square (a blast, the decoy) or anywhere (a ring round itself, the moves needing no target).
// Dragged, its squares light up (cardShapeDraw). Played, the attack goes off at once (cardShapeFire, from js/cardbattle.js cardBattlePlay): the move's own code with its own damage and effects, but
// what it can touch is exactly its shape's enemies (cardShapeFoes, asked by js/evolution.js _evoFoes; cardShapeSees, _evoSees; cardShapeSpared, js/helpers.js applyDamage; a shot's own target,
// cardShapeShot, js/clone.js spawnFollowerProjectile). Nothing here changes a number. Out of a battle, and for the Ultimates (their shapes are the next page), nothing of this applies.
const CARD_SHAPE_STAY = 2;   // enemy turns an area that stays lasts in a battle, hitting what stands in it at the start of each (the page's suggestion, approved with it)
const CARD_SHAPES = {   // kind: one | chain | line | zigzag | fan | swap | blast | decoy | ring; r, reach, hop, len, n: the attack's own numbers (functions, so a change there follows)
    _basic:          { kind: "one" },                                                       // every follower's everyday hit (FIREBALL, SEED SHOT, NECTAR STING and BURROW STRIKE too)
    _chainLightning: { kind: "chain", hop: () => CHAIN_HOP, n: Infinity },                   // the Thunderhead's everyday shot: on through every enemy within CHAIN_HOP of the last
    _corrodeShot:    { kind: "one", r: () => ROT_SPLASH_R },                                  // the Rotshard's everyday shot: the target, and its armour eaten less round it
    bash:            { kind: "one" },
    venom_bite:      { kind: "one" },
    rift_impale:     { kind: "one" },
    corrode_shot:    { kind: "one", r: () => ROT_SPLASH_R },
    chomp:           { kind: "one", r: () => MAW_SLOW_R },                                    // the target frozen; the squares round it slowed (effect only)
    static_rush:     { kind: "chain", hop: () => MANTA_HOP, n: () => MANTA_CHAIN },           // SONIC ROLL
    shock_zap:       { kind: "chain", hop: () => ZAP_ARC, n: 1, restEff: true },              // (the second only glitched, not hurt)
    capacitor_discharge: { kind: "chain", self: true, reach: () => CAP_REACH, hop: () => CAP_HOP, n: () => CAP_MAX },   // (a full release in a battle: cardShapeFire)
    zigzag_dash:     { kind: "zigzag", len: 4 },
    ember_slash:     { kind: "line", len: () => EMBER_RANGE },
    skate_charge:    { kind: "line", len: () => SKATE_RANGE },
    blade_roll:      { kind: "line", len: () => ROLL_RANGE },
    icicle_volley:   { kind: "fan", angles: [-15, 0, 15], len: () => ICICLE_RANGE },           // (its icicles ICICLE_FAN, 0.26 rad, apart)
    quill_burst:     { kind: "fan", angles: [-20, -10, 0, 10, 20], len: () => QUILL_RANGE },   // (QUILL_FAN, 40°, edge to edge)
    phase_swap:      { kind: "swap" },
    maelstrom:       { kind: "blast", r: () => MAEL_RADIUS, stays: true },
    hexfire:         { kind: "blast", r: () => HALO_RADIUS, stays: true },
    magma_vent:      { kind: "blast", r: () => MAGMA_RADIUS, stays: true },
    static_vortex:   { kind: "blast", r: () => VORTEX_RADIUS, stays: true },
    rotten_decoy:    { kind: "decoy", r: () => DECOY_MIST, stays: true },
    stake_ring:      { kind: "ring", r: () => STAKE_RADIUS },
    toxic_stomp:     { kind: "ring", r: () => STOMP_RADIUS },
    wobble_slam:     { kind: "ring", r: () => WOBBLE_RADIUS },
    briar_sweep:     { kind: "ring", r: () => BRIAR_RADIUS },
    gravity_slam:    { kind: "ring", r: () => MIMIC_RADIUS },
    eruption:        { kind: "ring", r: () => CALDERA_RADIUS },
    echo_pulse:      { kind: "ring", r: () => ECHO_RADIUS },
    seedfall:        { kind: "ring", r: () => BUD_RADIUS, heal: true },                       // heals your side round it; hurts no enemy
    sweet_scent:     { kind: "ring", r: () => SCENT_RADIUS, eff: true, alt: f => (f._nectar || 0) >= 100 ? { r: SCENT_HEAL_R, heal: true } : null },   // a draw; its stockpile full, a heal
    shell_guard:     { kind: "ring", r: () => GUARD_LURE, eff: true },                        // a draw (it braces: half damage)
    // THE WATER LINE'S (docs/WATER-LINE.md stage 3; the agent's readings, from the nearest cards': WHIRLPOOL a ring round itself that stays, as STATIC VORTEX's area stays; BOLT BARRAGE its target,
    // as VENOM BITE's; PRESSURE JET its target, pushed as BASH's)
    whirlpool:       { kind: "ring", r: () => WHIRL.radius, stays: true },                    // pulls them in and bites as it opens and as each of its 2 enemy turns begins
    bolt_barrage:    { kind: "one" },                                                       // its 3 bolts all at its target
    pressure_jet:    { kind: "one" },
    // the retired forms' (no form has them now: drawn the same way in case one comes back)
    petal_blaze:     { kind: "ring", r: () => BLOOM_RADIUS },
    arc_volley:      { kind: "chain", hop: () => REAVER_HOP, n: () => REAVER_CHAIN },
    singularity_shot: { kind: "blast", r: () => SERPENT_PULL_R },
    pinball:         { kind: "chain", hop: () => PIN_HOP, n: Infinity },
    // THE CARD ATTACKS, a third attack in a battle (the card audit of 2026-12-21; js/cards.js equipCardAtkFire): one enemy in its class's reach (js/cardbattle.js _cbReach); VOLTAGE FIELD a ring round
    // itself; WRAITHFIRE its target and every enemy within its blast of it. The agent's readings, provisional
    crystal_spike_trio: { kind: "one" },
    seared_charge:      { kind: "one" },
    voltage_field:      { kind: "ring", r: () => typeof EQUIP_CARDS !== "undefined" && EQUIP_CARDS.voltage_field ? EQUIP_CARDS.voltage_field.attack.radius : 2 },
    wraithfire:         { kind: "one", r: () => typeof EQUIP_CARDS !== "undefined" && EQUIP_CARDS.wraithfire ? EQUIP_CARDS.wraithfire.attack.blast : 2 },
};
const _CS_STAYS = { maelstrom: e => maelstromBeat(e), hexfire: e => fieldBite(e, "fire"), magmavent: e => fieldBite(e, "fire"), staticVortex: e => { _csVortexPull(e); fieldBite(e, "electric"); }, whirlpool: e => { _csWhirlPull(e); whirlpoolBite(e); }, rotdecoy: e => { if (e.on && !e.on.dead) { if (e._cbSpread) cardShapeDecoyBite(e.on); else rotDecoyMist(e.on); } }, gooproxy: () => {} };   // (each area's own bite)
const _cs = { of: null, keys: null, cells: [] };
const _csK = (x, y) => cardHexKey(x, y);   // (a hex's key: js/cardbattle.js THE HEXES)
function _csV(v, f) { return typeof v === "function" ? v(f) : v; }
// the battle room's hexes (made once a line-up: js/cardbattle.js cardHexRoom)
function _csRoom() {
    const L = typeof _cb !== "undefined" ? _cb.lay : null; if (!L) return null;
    if (_cs.of !== L) { _cs.of = L; const H = L.room && typeof cardHexRoom === "function" ? cardHexRoom() : null; _cs.cells = H ? H.cells : []; _cs.keys = _cs.cells.length ? H.keys : null; }
    return _cs;
}
function _csFloor(x, y) { const R = _csRoom(); return R && R.keys ? R.keys.has(_csK(x, y)) : true; }
function _csSees(x0, y0, x1, y1) { if (typeof techSecondBlocks === "function" && techSecondBlocks(x0, y0, x1, y1)) return false; return typeof facilitySeesFrom !== "function" || facilitySeesFrom(x0, y0, x1, y1); }   // (GLACIER WALL, MURK: js/techsecond.js)
function _csWalks(x0, y0, x1, y1) { return typeof facilityLosFrom !== "function" || facilityLosFrom(x0, y0, x1, y1); }
function _csSq(a) { const s = _cbSq(a); return cardHex(s[0], s[1]); }
function _csDisc(cx, cy, r, skip) { return cardHexDisc(cx, cy, r, skip); }   // (the hexes whose middles are within r of the hex (cx, cy) is in: js/cardbattle.js)
// the squares along a line from a square, `len` tiles, while `ok` holds (its own square left out)
function _csRay(ax, ay, ang, len, ok) {
    const out = [], seen = new Set();
    const k0 = _csK(ax, ay); for (let s = 0.5; s <= len + 0.01; s += 0.25) { const h = cardHex(ax + Math.cos(ang) * s, ay + Math.sin(ang) * s), x = h[0], y = h[1], k = _csK(x, y); if (k === k0 || seen.has(k)) continue; if (ok && !ok(x, y)) break; seen.add(k); out.push([x, y]); }
    return out;
}
// of `list`, the enemies standing on these squares (a huge body: on any square it covers)
function _csOn(list, tiles) {
    const set = new Set(tiles.map(c => _csK(c[0], c[1])));
    return list.filter(a => { const s = _csSq(a); if (set.has(_csK(s[0], s[1]))) return true; const R = a.bodyR || 0; return R > 0.6 && tiles.some(c => Math.hypot(c[0] - s[0], c[1] - s[1]) <= R + 0.2); });
}
function _csNearest(list, q) { let best = null, bd = Infinity; for (const a of list) { const s = _csSq(a), d = Math.hypot(s[0] - q[0], s[1] - q[1]); if (d < bd - 1e-9) { bd = d; best = a; } } return best; }
// a card's shape (null: an Ultimate's, or nothing to lay it on)
function cardShapeDef(f, kind, id) {
    if (!f || kind === "walk" || kind === "shoot" || kind === "smash" || kind === "serum" || kind === "conduit" || kind === "pass") return null;   // (MOVE has none: js/cardbattle.js §2.56; nor have the Gunslinger's SHOOT, SMASH and HOLD FIRE, §2.66, §2.69)
    if (kind === "ult") return typeof cardUltDef === "function" ? cardUltDef(f) : null;   // (an Ultimate's: js/cardults.js §2.64)
    if (kind === "basic") { const d = f.evolved && typeof evolvedDef === "function" ? evolvedDef(f) : null, shot = d && d.shot; return shot === "CHAIN LIGHTNING" ? CARD_SHAPES._chainLightning : shot === "CORRODE SHOT" ? CARD_SHAPES._corrodeShot : CARD_SHAPES._basic; }
    return (typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.spread && CARD_SPREAD_SHAPES[id] && typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(f, id) ? CARD_SPREAD_SHAPES[id] : null) || CARD_SHAPES[id] || CARD_SHAPES._basic;
}
// where it is let go: "foe" (on an enemy), "tile" (on a floor square), "any" (anywhere)
function cardShapeAim(def) { return !def ? "foe" : def.tech || ((def.ground || def.rock || def.metal) && def.aim) ? def.aim : def.kind === "blast" || def.kind === "decoy" ? "tile" : def.kind === "ring" || def.self || def.all ? "any" : def.ult && !_CS_KINDS[def.kind] && typeof cardUltAim === "function" ? cardUltAim(def) : "foe"; }
const _CS_KINDS = { one: 1, chain: 1, line: 1, zigzag: 1, fan: 1, swap: 1, blast: 1, decoy: 1, ring: 1 };   // (the kinds laid here; an Ultimate's own are laid by js/cardults.js)
// THE SHAPE of `f`'s card aimed at `aim` (an enemy of the battle; a floor square { x, y }; nothing): its squares (`hit`, lit; `eff`, effect only), the enemies it takes in (`mask`), the one it is
// aimed at (`main`), what the move's own first look finds (`aim`: its target, the square of a blast as a point, or for a ring the enemies in it), a fan's shots (`rays`), a blast's square (`tile`).
// `ok` false with `why` when it cannot be played so; null when the card has no shape here.
function cardShapeFor(f, kind, id, aim) {
    const def = cardShapeDef(f, kind, id); if (!def || typeof _cb === "undefined" || !_cb.lay) return null;
    const A = _csSq(f), foes = typeof cardBattleStrikeList === "function" ? cardBattleStrikeList() : _cb.foes.filter(_cbFoeOk), V = v => _csV(v, f), aimK = cardShapeAim(def);   // (the enemies of whoever plays it: your squad for a robot's form's cast, R4)
    const S = { def, kind, id, A, hit: [], eff: [], links: [], rays: null, main: null, mask: [], aim: [], tile: null, ok: true, why: "", stage: "area" };
    const bad = why => { S.ok = false; S.why = why; S.maskSet = new Set(S.mask); return S; };
    const E = aimK === "foe" && aim && foes.indexOf(aim) >= 0 ? aim : null;
    const T = aimK === "tile" && aim && Number.isFinite(aim.x) && Number.isFinite(aim.y) ? cardHex(aim.x, aim.y) : null;
    if (aimK === "foe" && !E) return bad("NO TARGET");
    if (aimK === "tile" && !T) return bad("NO HEX");
    const q = E ? _csSq(E) : null;
    if (aimK === "foe" && E && typeof rockHid === "function" && rockHid(E)) return bad(rockHidSay(E) + " \u00b7 NOT A TARGET");   // (AMBERLASH hidden, either side's: js/rockmoves.js)
    if (def.ult && def.reach && (q || T) && !(E && typeof cardBattlePassCast === "function" && cardBattlePassCast(f, E))) { const P = q || T; if (Math.hypot(P[0] - A[0], P[1] - A[1]) > V(def.reach) + 0.05) return bad("OUT OF ITS REACH"); if (!_csSees(A[0], A[1], P[0], P[1])) return bad("IT CANNOT SEE THERE"); }   // (PASSING BY, 2026-12-20: a single-target Ultimate at one that passed it, from afar: no reach here, judged on its way, js/cardbattle.js _cbPassing)   // (an Ultimate goes off from where it stands: no walk first, §11.17)
    if (def.noBoss && E && (E.bossName || E.bossId || E.isBoss)) return bad("NOT A BOSS");
    if (def.kind === "one" && def.lasts === "sta" && E && typeof cardUltHoldOk === "function" && !cardUltHoldOk(E)) return bad("JUST LET GO · SAFE FOR NOW");   // (CONSUME: SAFE AFTER RELEASE, js/cardults.js)
    switch (def.kind) {
    case "one": {
        S.hit = [q]; S.main = E; S.mask = [E]; S.aim = [E];
        if (def.r) { S.eff = _csDisc(q[0], q[1], V(def.r), true).filter(c => !(c[0] === A[0] && c[1] === A[1]) && _csFloor(c[0], c[1]) && _csSees(q[0], q[1], c[0], c[1])); S.mask = [E].concat(_csOn(foes.filter(a => a !== E), S.eff)); }
        if (def.round) {   // (a spread Secondary's: the target and the enemies beside it, the nearest `most`)
            const ring = _csDisc(q[0], q[1], def.round + 0.05, true).filter(c => !(c[0] === A[0] && c[1] === A[1]) && _csFloor(c[0], c[1]) && _csSees(q[0], q[1], c[0], c[1]));
            let near = _csOn(foes.filter(a => a !== E), ring); if (def.most) near = near.sort((a, b) => { const sa = _csSq(a), sb = _csSq(b); return Math.hypot(sa[0] - q[0], sa[1] - q[1]) - Math.hypot(sb[0] - q[0], sb[1] - q[1]); }).slice(0, def.most);
            S.hit = [q].concat(ring); S.mask = [E].concat(near);
        }
        if (def.behind) {   // (BASH's: the target and the hex behind it, away from the follower)
            const L = Math.hypot(q[0] - A[0], q[1] - A[1]) || 1, b = cardHex(q[0] + (q[0] - A[0]) / L, q[1] + (q[1] - A[1]) / L);
            if (_csFloor(b[0], b[1]) && _csK(b[0], b[1]) !== _csK(q[0], q[1])) { S.hit.push(b); S.mask = S.mask.concat(_csOn(foes.filter(a => a !== E), [b])); }
        }
        break; }
    case "chain": {
        let first = E;
        if (def.self) { const R = V(def.reach); first = _csNearest(foes.filter(a => { const s = _csSq(a); return Math.hypot(s[0] - A[0], s[1] - A[1]) <= R + 0.05 && _csSees(A[0], A[1], s[0], s[1]); }), A); if (!first) return bad("NO ENEMY CLOSE"); }
        const chain = [first], hop = V(def.hop), n = V(def.n);
        for (let last = first; chain.length - 1 < n;) { const l = _csSq(last), nx = _csNearest(foes.filter(a => { if (chain.indexOf(a) >= 0) return false; const s = _csSq(a); return Math.hypot(s[0] - l[0], s[1] - l[1]) <= hop + 0.05 && _csSees(l[0], l[1], s[0], s[1]); }), l); if (!nx) break; chain.push(nx); last = nx; }
        const sq = chain.map(_csSq); S.hit = def.restEff ? [sq[0]] : sq; S.eff = def.restEff ? sq.slice(1) : []; S.links = sq.map((c, i) => [i ? sq[i - 1] : A, c]);
        S.main = first; S.mask = chain; S.aim = def.self ? chain.slice() : [first];
        break; }
    case "line": {   // (its full length if it can dash it, else only up to its target: the move's own rule)
        const ang = Math.atan2(q[1] - A[1], q[0] - A[0]), L = Math.hypot(q[0] - A[0], q[1] - A[1]), len = Math.max(L, V(def.len)), far = _csWalks(A[0], A[1], A[0] + Math.cos(ang) * len, A[1] + Math.sin(ang) * len);
        S.hit = _csRay(A[0], A[1], ang, far || def.toWall ? len : L, (x, y) => _csFloor(x, y) && _csWalks(A[0], A[1], x, y));   // (toWall, FAULTLINE: its whole length, cut where a wall is)
        if (!S.hit.some(c => c[0] === q[0] && c[1] === q[1])) S.hit.push(q);   // (its target is always struck: the move's own rule)
        S.main = E; S.mask = _csOn(foes, S.hit); if (S.mask.indexOf(E) < 0) S.mask.push(E); S.aim = [E];
        if (def.front) for (let i = 0; i < S.hit.length; i++) { const on = _csOn(foes, [S.hit[i]]); if (!on.length) continue; S.hit = S.hit.slice(0, i + 1); S.main = on[0]; S.mask = [on[0]]; break; }   // (BULLDOZE: the first enemy on it, and no further)
        break; }
    case "zigzag": {   // (along the way to the target, every other square one to the side, the target's own square on it; up to `len` squares, stopping at a wall)
        const dx = q[0] - A[0], dy = q[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = uy, ny = -ux, p = Math.max(1, Math.round(L)) % 2;
        let prev = A;
        for (let k = 1; k <= def.len; k++) { const o = (k + p) % 2, h = cardHex(A[0] + ux * (k - 0.5 * o) + nx * o * CB_HEX_H, A[1] + uy * (k - 0.5 * o) + ny * o * CB_HEX_H), x = h[0], y = h[1];   /* (on the hexes: every other one the neighbour to the side, half a hex back, so it steps hex to hex) */ if (_csK(x, y) === _csK(prev[0], prev[1])) continue; if (!_csFloor(x, y) || !_csWalks(prev[0], prev[1], x, y)) break; S.hit.push([x, y]); prev = [x, y]; }
        if (!S.hit.some(c => c[0] === q[0] && c[1] === q[1])) S.hit.push(q);
        S.main = E; S.mask = _csOn(foes, S.hit); if (S.mask.indexOf(E) < 0) S.mask.push(E); S.aim = [E];
        break; }
    case "fan": {   // (each shot along its own line, stopping at the first enemy it meets: the squares lit up to it)
        const n = def.all ? V(def.all) : 0, a0 = n ? 0 : Math.atan2(q[1] - A[1], q[0] - A[0]), len = kind === "move" && f.role === "sniper" ? Math.min(V(def.len), Math.max(CARD_BATTLE.mageMoveReach + _cbReachBonus(f, kind), typeof cardBattlePassCast === "function" && cardBattlePassCast(f, E) ? Math.hypot(q[0] - A[0], q[1] - A[1]) : 0)) : V(def.len),   /* (a Mage's shots fly no farther than it may aim, docs/CARD-BATTLES.md §2.92b; at one that PASSED BY, to where it now stands) */ seen = new Set(); S.rays = [];   // (all: so many lines all round it, QUILLSTORM)
        for (const g of (n ? Array.from({ length: n }, (_, i) => i * 360 / n) : def.angles)) {
            const ang = a0 + g * Math.PI / 180, tiles = _csRay(A[0], A[1], ang, len, (x, y) => _csFloor(x, y) && _csSees(A[0], A[1], x, y));
            let foe = null, upto = tiles.length; for (let i = 0; i < tiles.length; i++) { const on = _csOn(foes, [tiles[i]]); if (on.length) { foe = on[0]; upto = i + 1; break; } }
            S.rays.push({ ang, foe }); for (let i = 0; i < upto; i++) { const k = _csK(tiles[i][0], tiles[i][1]); if (!seen.has(k)) { seen.add(k); S.hit.push(tiles[i]); } }
        }
        S.main = E; S.mask = [...new Set(S.rays.map(r => r.foe).filter(Boolean))]; S.aim = n ? S.mask.slice() : [E];
        if (n && !S.mask.length) return bad("NO ENEMY ON ITS LINES");
        break; }
    case "swap": {
        if (typeof _evoBoss === "function" && _evoBoss(E)) return bad("NOT A BOSS");
        S.hit = [q]; S.main = E; S.mask = [E]; S.aim = [E];
        break; }
    case "blast": {
        S.tile = T; S.hit = _csDisc(T[0], T[1], V(def.r), false).filter(c => _csFloor(c[0], c[1]) && _csSees(T[0], T[1], c[0], c[1]));
        S.mask = _csOn(foes, S.hit); S.aim = [{ x: T[0], y: T[1], _csTile: true }];
        break; }
    case "decoy": {
        S.tile = T; S.eff = _csDisc(T[0], T[1], V(def.r), true).filter(c => _csFloor(c[0], c[1])); S.mask = []; S.aim = [{ x: T[0], y: T[1], _csTile: true }];
        break; }
    case "ring": {
        let r = V(def.r), heal = !!def.heal, eff = !!def.eff; const o = def.alt ? def.alt(f) : null; if (o) { r = _csV(o.r, f); heal = !!o.heal; eff = false; }
        const tiles = _csDisc(A[0], A[1], r, true).filter(c => _csFloor(c[0], c[1]) && _csSees(A[0], A[1], c[0], c[1]));
        if (heal || eff) S.eff = tiles; else S.hit = tiles;
        S.mask = heal ? [] : _csOn(foes, tiles); S.aim = heal ? foes.slice() : S.mask.slice();
        if (!heal && !S.mask.length) return bad("NO ENEMY IN ITS HEXES");
        break; }
    default: { const m = def.metal && typeof metalMoveShape === "function" ? metalMoveShape(def, S, { f, A, foes, E, T, q, V, bad }) : null; if (m) return m; } return def.rock && !def.ult && typeof rockMoveShape === "function" ? rockMoveShape(def, S, { f, A, foes, E, T, q, V, bad }) : def.ground && def.aim && typeof groundMoveShape === "function" ? groundMoveShape(def, S, { f, A, foes, E, T, q, V, bad }) : def.tech && typeof techSecondShape === "function" ? techSecondShape(def, S, { f, A, foes, E, T, q, V, bad }) : def.ult && typeof cardUltShape === "function" ? cardUltShape(def, S, { f, A, foes, E, T, q, V, bad }) : null;   // (a Technician's new Secondary: js/techsecond.js)
    }
    S.maskSet = new Set(S.mask);
    return S;
}
// ── A CARD'S WORDS IN A BATTLE (§2.58; the owner, 2026-11-18: "Do an audit of all the different cards and try to make them more attuned to the new card combat system") ──
// The cards spoke in the real time's words (seconds, tiles, "the nearest enemy", "while it lasts"). In a battle each says what it does there: its squares (its shape, above) and what it does to
// the enemies on them in turns (a status's time at 2 s a turn, at least one: §2.52), from the attacks' own numbers. Nothing here changes what a card does.
function _csTurns(frames) { const n = Math.max(1, Math.ceil((frames || 0) / (60 * (typeof CARD_BATTLE !== "undefined" ? CARD_BATTLE.turnSec : 2)) - 1e-9)); return n + (n === 1 ? " turn" : " turns"); }
function _csSquares(r, skip) { return _csDisc(0, 0, r, skip).length; }
function _csPushed(tiles) { const n = Math.max(1, Math.ceil(tiles - 1e-6)); return n + (n === 1 ? " hex" : " hexes"); }   // (a push's own tiles as squares, a part counting whole: js/cardbattle.js §2.63)
// THE ATTACK CARDS' WORDS (docs/CARD-READABILITY.md §9 step 5, build 2026-11-17jd; the owner, 2026-12-07: "Step"): one wording for every shape, in the card face's markup (js/cardface.js
// cardFaceFx: [[KEYWORD]] a status or a move in its colour, {{n}} a number, <<lead>> when it happens). A card's TARGET (its shape, a few plain words beside the shape's icon) and its EFFECT
// (sentences, in the battle's units: turns, hexes, %) are apart; the pop-up's one line (cardShapeSays) is the two run together with the markup taken out. The same facts as the words before
// it, said one way (§4.3): a stun of any kind is STUNNED (a freeze, a stagger), an enemy's hits made weaker POISONED (as the tactic cards say it: open question 2), armour eaten SHREDDED, a
// push or a throw PUSH, a pull or a drag PULL. Fractional hexes are written as the code has them (open question 8). The words are the agent's, provisional.
const _csN = t => "{{" + t + "}}", _csKw = w => "[[" + w + "]]";
const _csT = frames => _csN(_csTurns(frames)), _csH = tiles => _csN(_csPushed(tiles));
const CARD_SAYS = {   // what it does to those its shape takes in (its target words: cardShapeFace)
    bash:            () => _csKw("PUSH") + " " + _csH(BASH_PUSH) + " back. " + _csKw("STUNNED") + " " + _csT(BASH_STUN) + ".",
    venom_bite:      () => _csKw("POISONED") + " " + _csT(VENOM_POISON) + ". Your next " + _csN(VENOM_MARK) + " hits on it land harder.",
    rift_impale:     () => _csKw("GLITCHED") + " " + _csT(RIFT_GLITCH) + ". It pops up beside it.",
    chomp:           () => "Frozen: " + _csKw("STUNNED") + " " + _csT(MAW_STUN) + ". The " + _csN(_csSquares(MAW_SLOW_R, true)) + " hexes round it " + _csKw("SLOWED") + " " + _csT(MAW_SLOW_FRAMES) + ".",
    static_rush:     () => "Each " + _csKw("STUNNED") + " " + _csT(MANTA_STUN) + ".",
    shock_zap:       () => "Both " + _csKw("GLITCHED") + " " + _csT(ZAP_GLITCH) + "; only its target hurt.",
    zigzag_dash:     () => "Each " + _csKw("GLITCHED") + " " + _csT(ZIG_GLITCH) + ". It ends on a new hex.",
    ember_slash:     () => "Each " + _csKw("BURNING") + " " + _csT(EMBER_BURN) + ". It ends past them.",
    skate_charge:    () => "Each " + _csKw("SLOWED") + " " + _csT(SKATE_SLOW) + ". It ends past them.",
    blade_roll:      () => "Each sliced. It ends past them.",
    icicle_volley:   () => "Frozen: each " + _csKw("STUNNED") + " " + _csT(ICICLE_FREEZE) + " (a boss " + _csKw("SLOWED") + ").",
    quill_burst:     () => "Each quill hits the first enemy on its line.",
    phase_swap:      () => "They swap hexes. It is " + _csKw("GLITCHED") + " " + _csT(SWAP_GLITCH) + ", a goo burst on it.",
    maelstrom:       () => "<<As it opens and as " + _csN(CARD_SHAPE_STAY) + " enemy turns begin:>> it bites. " + _csKw("BLINDED") + " " + _csT(MAEL_BLIND) + ".",
    hexfire:         () => "<<As it opens and as " + _csN(CARD_SHAPE_STAY) + " enemy turns begin:>> it burns those on it.",
    magma_vent:      () => "<<As it opens and as " + _csN(CARD_SHAPE_STAY) + " enemy turns begin:>> it bursts.",
    static_vortex:   () => _csKw("PULL") + " them in. <<As " + _csN(CARD_SHAPE_STAY) + " enemy turns begin:>> it shocks.",
    whirlpool:       () => _csKw("PULL") + " them in. <<As it opens and as " + _csN(CARD_SHAPE_STAY) + " enemy turns begin:>> it bites.",
    bolt_barrage:    () => _csN(BARRAGE.count) + " water bolts at it, one after another.",
    pressure_jet:    () => _csKw("PUSH") + " " + _csH(PJET.push) + " back.",
    rotten_decoy:    () => "A decoy there. Enemies within " + _csN(DECOY_DRAW + " hexes") + " go for it; its mist: the " + _csN(_csSquares(DECOY_MIST, true)) + " round it " + _csKw("POISONED") + ".",
    stake_ring:      () => "Each " + _csKw("PUSH") + " " + _csH(STAKE_PUSH) + " out.",
    toxic_stomp:     () => "Each crushed.",
    wobble_slam:     () => "Each " + _csKw("STUNNED") + " " + _csT(WOBBLE_STUN) + " (not a boss).",
    briar_sweep:     () => "Each " + _csKw("PUSH") + " " + _csH(BRIAR_PUSH) + " out.",
    gravity_slam:    () => "Each " + _csKw("PUSH") + " " + _csH(MIMIC_PUSH) + ", " + _csKw("SLOWED") + " " + _csT(MIMIC_SLOW_FRAMES) + ".",
    eruption:        () => "Each " + _csKw("SHREDDED") + " " + _csT(CALDERA_SHRED_FRAMES) + ".",
    echo_pulse:      () => "Each " + _csKw("GLITCHED") + " " + _csT(ECHO_GLITCH) + ".",
    seedfall:        () => { const n = parseInt(_csTurns(BUD_LIFE), 10); return "<<As " + (n === 1 ? "your round ends" : _csN(n) + " of your rounds end") + ":>> heals your squad on those hexes."; },
    sweet_scent:     f => (f && (f._nectar || 0) >= 100) ? "It heals itself and your followers on them." : "Drawn to it " + _csT(SCENT_FRAMES) + ". " + _csKw("POISONED") + " " + _csT(SCENT_POISON_FRAMES) + ", " + _csKw("STUNNED") + " " + _csT(SCENT_STUN) + ".",
    shell_guard:     () => "Drawn to it " + _csT(GUARD_FRAMES) + ". It braces: " + (GUARD_CUT === 0.5 ? "half damage" : _csN(Math.round((1 - GUARD_CUT) * 100) + "%") + " of the damage") + ", " + _csT(GUARD_FRAMES) + ".",
    corrode_shot:    () => _csKw("SHREDDED") + " for " + _csT(ROT_SHRED_FRAMES) + "; less so the " + _csN(_csSquares(ROT_SPLASH_R, true)) + " hexes round it.",
    _corrodeShot:    () => _csKw("SHREDDED") + " for " + _csT(ROT_SHRED_FRAMES) + "; less so the " + _csN(_csSquares(ROT_SPLASH_R, true)) + " hexes round it.",
    // THE CARD ATTACKS (2026-12-21): their numbers the cards' own (js/cards.js EQUIP_SERIES2)
    crystal_spike_trio: () => { const A = EQUIP_CARDS.crystal_spike_trio.attack; return _csN(A.mult + "\u00d7") + " its attack. " + _csKw("STUNNED") + " for " + _csT(A.stun * 60) + ", " + _csKw("POISONED") + " for " + _csT(A.poison * 60) + "."; },
    seared_charge:      () => { const A = EQUIP_CARDS.seared_charge.attack; return _csN(A.mult + "\u00d7") + " its attack, half fire. " + _csKw("PUSH") + " " + _csH(A.knock) + " back."; },
    voltage_field:      () => { const A = EQUIP_CARDS.voltage_field.attack; return "Each " + _csN(Math.round(A.mult * A.lasts / A.every * 100) / 100 + "\u00d7") + " its attack. Yours in it win ties " + _csT(A.lasts * 60) + "."; },
    wraithfire:         () => { const A = EQUIP_CARDS.wraithfire.attack; return "It gives " + _csN(Math.round(A.give * 100) + "%") + " HP: its ghost burns them, the most on its target."; },
};
// a card's face words: { target (plain words beside the shape's icon), shape (js/cardface.js CARD_FACE_SHAPES), fx (the markup) }, or null: none of its own. An Ultimate's: js/cardults.js
// cardUltFace. They must fit the face's three lines (about 75 letters of the effect, the markup out).
const _CS_FACE_ICON = { one: "one", chain: "chain", line: "line", zigzag: "chain", fan: "fan", swap: "one", blast: "area", decoy: "area", ring: "ring" };
function cardShapeFace(f, kind, id) {
    if (kind === "ult") return typeof cardUltFace === "function" ? cardUltFace(f) : null;
    const def = cardShapeDef(f, kind, id); if (!def || !_CS_FACE_ICON[def.kind]) return null;
    const V = v => _csV(v, f);
    let target = "", pre = "";
    switch (def.kind) {
    case "one": target = def.round ? (def.most ? "1 enemy + " + def.most + " by it" : "1 enemy + all by it") : def.behind ? "1 enemy + 1 behind" : "1 enemy in reach"; break;
    case "chain": {
        const n = V(def.n), hop = V(def.hop); target = "Chain, " + hop + " hexes a hop";
        pre = def.self ? "Nearest in " + _csN(V(def.reach) + " hexes") + ", then " + _csN(n) + " more. " : n === Infinity ? "Hits the whole chain. " : "Its target, then " + _csN(n) + " more. ";
        break;
    }
    case "line": target = "Line of " + Math.round(V(def.len)) + " hexes"; break;
    case "zigzag": target = "Zigzag of " + def.len + " hexes"; break;
    case "fan": target = def.angles.length + " shots in a fan"; break;
    case "swap": target = "1 enemy in reach"; break;
    case "blast": { const n = _csSquares(V(def.r), false); target = n === 7 ? "A hex and 6 round it" : n + " hexes round a hex"; break; }
    case "decoy": target = "A hex in reach"; break;
    case "tunnel": target = "A hex in " + (typeof GROUND_MOVES !== "undefined" ? GROUND_MOVES.tunnel.reach : 6) + ", walls too"; break;   // (DUST FEELER's TUNNEL: js/groundmoves.js)
    case "ring": { const o = def.alt ? def.alt(f) : null, r = o ? _csV(o.r, f) : V(def.r), n = _csSquares(r, true); target = n > 24 ? "Within " + r + " hexes of it" : "The " + n + " hexes round it"; break; }
    default: if (def.metal) target = metalMoveTarget(def.kind); if (def.rock) target = rockMoveTarget(def.kind); if (def.tech) target = def.target || "";   // (a Technician's new Secondary: js/techsecond.js)
    }
    const key = kind === "basic" ? (def === CARD_SHAPES._corrodeShot ? "_corrodeShot" : null) : id, sp = kind === "move" && CARD_BATTLE.spread && typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(f, id);
    let fx = sp ? _csSpreadSays(f, id) : key && CARD_SAYS[key] ? CARD_SAYS[key](f) : kind === "basic" ? _csEveryday(f) : "";
    const len = t => cardFacePlainLen(pre + t);
    if (sp && len(fx) > 80) fx = _csSpreadSays(f, id, true);   // (the face's three lines: its own move left to the picture)
    if (sp && len(fx) > 80) fx = _csSpreadSays(f, id, 2);
    return { target, shape: _CS_FACE_ICON[def.kind], fx: pre + fx };
}
function cardFacePlainLen(t) { return (typeof cardFacePlain === "function" ? cardFacePlain(t) : String(t)).length; }
// the words of `f`'s card in a battle as one plain line, the pop-up's (null: none of its own): its target, then its effect; past the pop-up card's four lines (82 letters, game.html .cb-fx)
// the effect alone (the hexes light up as the card is dragged)
function cardShapeSays(f, kind, id) {
    const F = cardShapeFace(f, kind, id); if (!F) return null;
    const fx = F.fx ? (typeof cardFacePlain === "function" ? cardFacePlain(F.fx) : String(F.fx)) : "", full = F.target + (fx ? " · " + fx : "");
    return full.length > 82 && fx ? fx : full;
}
// a spread Secondary's words (js/cardbattle.js CARD_SPREAD): its share of the basic hit to each, how it moves them, and the decoy's own
const _CS_SPREAD_WORDS = { back: ["PUSH", "back"], out: ["PUSH", "out"], pull: ["PULL", "in"], aside: ["PUSH", "aside"], along: ["PUSH", "on"] }, _CS_SPREAD_SELF = { end: "It ends past them.", beside: "It pops up beside its target.", toward: "It glides closer.", brace: "It braces: half damage on it." };
function _csSpreadSays(f, id, short) {   // (short: without the follower's own move; 2, without how it moves them either: for a card whose shape takes many words)
    if (id === "rotten_decoy") return "Places a weak decoy. <<Each enemy turn:>> enemies by it are hurt and " + _csKw("POISONED") + ".";
    const M = CARD_SPREAD_MOVES[id] || {}, W = M.how ? _CS_SPREAD_WORDS[M.how] : null;
    const mv = W && short !== 2 ? " " + _csKw(W[0]) + " " + _csH(M.n || 1) + " " + W[1] + "." : "", self = M.self && !short ? " " + _CS_SPREAD_SELF[M.self] : "";
    return "<<Each enemy hit:>> " + _csN(Math.round(CARD_SPREAD.share * 100) + "%") + " of its basic hit." + mv + self;
}
// an everyday hit's own status (js/combat.js PRIMARY_STATUS: by form, its chance a hit), in turns
function _csEveryday(f) {
    const k = typeof primaryStatusOf === "function" ? primaryStatusOf(f) : null, fx = k && typeof PRIMARY_STATUS_FX !== "undefined" ? PRIMARY_STATUS_FX[k] : null; if (!fx) return "";
    const odds = typeof primaryStatusOdds === "function" ? primaryStatusOdds(f, true) : 0.15;   // (a card battle's chance, the same for every form: js/combat.js)
    const word = { stun: "STUNNED", slow: "SLOWED", poison: "POISONED", blind: "BLINDED", glitch: "GLITCHED", burn: "BURNING", bleed: "BLEEDING", soak: "SOAKED" }[k] || String(k).toUpperCase();
    return "<<Each hit:>> " + (odds >= 1 ? "" : _csN(Math.round(odds * 100) + "%") + " chance the enemy is ") + _csKw(word) + " for " + _csT(fx.frames) + ".";   // (said as a chance, build 2026-11-17fl: "1 hit in 4" read as every fourth hit, which it never was; the owner, 2026-12-04)
}

// ── WHILE IT IS PLAYED (a card's turn in a battle, js/cardbattle.js _cb.turn.shape) ──
function _csTurn() { const T = typeof _cb !== "undefined" && _cb.phase === "on" ? _cb.turn : null; return !T ? null : T.who === "act" && T.shape ? T : T.who === "foe" && T.cast && T.cast.shape ? T.cast : null; }   // (a robot's form's cast too: js/cardbattle.js _cbFoeCast, R4)
function _csOk(a) { return typeof cardBattleStrikeOk === "function" ? cardBattleStrikeOk(a) : _cbFoeOk(a); }   // (one the side acting may strike: js/cardbattle.js THE SIDE THAT STRIKES)
// js/evolution.js _evoFoes: the enemies a move may touch, in the battle's room (the move's first look: its target; after it: the shape's enemies, wherever they stand); null: as ever
function cardShapeFoes(x, y, r) {
    const T0 = typeof _cb !== "undefined" && _cb.phase === "on" ? _cb.turn : null;
    const T = _csTurn();
    if (!T) {   // (no card's shape on: an Ultimate without one in its turn, or a field of an Ultimate running its turn's worth, js/cardults.js: the battle's creatures in its reach, none outside the battle, §2.52)
        if (!(r > 0) || !T0 || !((T0.who === "act" && T0.kind === "ult") || (typeof cardUltNow === "function" && cardUltNow()))) return null;
        const L = _cb.lay; if (L && L.room && typeof facilityRoomIdAt === "function" && facilityRoomIdAt(x, y) !== L.room) return null;
        return (typeof cardBattleStrikeList === "function" ? cardBattleStrikeList() : _cb.foes.filter(_cbFoeOk)).filter(a => Math.hypot(a.x - x, a.y - y) <= r);
    }
    const L = _cb.lay; if (L && L.room && typeof facilityRoomIdAt === "function" && facilityRoomIdAt(x, y) !== L.room) return null;   // (outside the battle's room the world goes on, §2.28)
    const S = T.shape;
    if (S.stage === "aim") { S.stage = "area"; return S.aim.filter(a => a && (a._csTile || _csOk(a))); }
    const m = S.mask.filter(_csOk);
    return S.def.near && r > 0 ? m.filter(a => Math.hypot(a.x - x, a.y - y) <= r + 0.3) : m;   // (near, DRIFT SLASH: its blade reaches those by where it is on its path, not all its shape at once)
}
// js/evolution.js _evoSees and _evoDashOk: the shape's enemies are in sight of the move and in its dash's way (the shape already took sight and walls into account)
function cardShapeSees(a) { const T = _csTurn(); return !!T && !!a && T.shape.maskSet.has(a); }
// js/helpers.js applyDamage: a blow of the card's follower (or of its shot or field) on an enemy of the battle off its shape does not land
function cardShapeSpared(target, source) {
    const T = _csTurn(); if (!T || !target || !source || _cb.guardFor === target) return false;   // (guardFor: BODYGUARD takes the hit, wherever it was aimed: js/gearpieces.js)
    if (T.rob ? !(_cb.squad && _cb.squad.indexOf(target) >= 0) : (target.team === "green" || !(_cb.foes.indexOf(target) >= 0 || (typeof isEnemyUnit === "function" && isEnemyUnit(target))))) return false;   // (a creature of the battle, or one outside it: §2.52; a robot's form's cast: one of your squad, R4)
    const who = hitSource(source.by || source);
    return who === T.f && !T.shape.maskSet.has(target);
}
// js/clone.js spawnFollowerProjectile: a shot of the card's follower hits only its own: a fan's each the first enemy on its line (turned to it), any other its target
function cardShapeShot(p, actor) {
    const T = _csTurn(); if (!T || !p || actor !== T.f) return;
    const S = T.shape;
    if (S.rays && S.rays.length) {
        const ang = Math.atan2(p.vy, p.vx); let best = null, bd = Infinity;
        for (const r of S.rays) { const d = Math.abs(Math.atan2(Math.sin(ang - r.ang), Math.cos(ang - r.ang))); if (d < bd) { bd = d; best = r; } }
        const t = best && best.foe && _csOk(best.foe) ? best.foe : null; p._cbOnly = new Set(t ? [t] : []);
        if (t) { const sp = Math.hypot(p.vx, p.vy) || 0.18, dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx = dx / d * sp; p.vy = dy / d * sp; p.life = Math.max(p.life || 0, Math.ceil(d / sp) + 10); }
        return;
    }
    p._cbOnly = new Set(S.main ? [S.main] : S.mask);
}
// PLAYED (js/cardbattle.js cardBattlePlay, a move's card): it goes off at once on its shape; a decoy is set on its square; a swap's two squares change hands; an area that stays is held for the
// battle's turns. True when it went off.
function cardShapeFire(f, id, S) {
    if (typeof techSecondIs === "function" && techSecondIs(id)) return techSecondFire(f, id, S);   // (a Technician's new Secondary: its own, js/techsecond.js)
    if (typeof groundMoveIs === "function" && groundMoveIs(id)) return groundMoveFire(f, id, S);   // (a GROUND form's second attack: its own, js/groundmoves.js)
    if (typeof metalMoveIs === "function" && metalMoveIs(id)) return metalMoveFire(f, id, S);   // (a METAL form's: js/metalmoves.js)
    if (typeof rockMoveIs === "function" && rockMoveIs(id)) return rockMoveFire(f, id, S);   // (a ROCK form's: js/rockmoves.js)
    if (typeof equipCardAtkIs === "function" && equipCardAtkIs(id)) return equipCardAtkFire(f, id, S);   // (A CARD ATTACK, its third attack: js/cards.js, 2026-12-21)
    const mv = typeof MOVES !== "undefined" ? MOVES[id] : null; if (!mv || typeof _altFire !== "function" || !S) return false;
    const f0 = _cbF(), fx0 = new Set(typeof elementEffects !== "undefined" ? elementEffects : []), dc0 = new Set(typeof rotDecoys !== "undefined" ? rotDecoys : []);
    if (mv.manual && typeof CAP_MAX !== "undefined") f._cap = CAP_MAX;   // (CAPACITOR DISCHARGE in a battle: a full release; its recharge is the time a full charge takes, js/cardbattle.js cardBattleCards)
    f._altLive = null; f._altWind = 0; S.stage = "aim";
    try { _altFire(f, mv, f0); } finally { S.stage = "area"; }
    const fired = !!(f._altLive && f._altLive.t0 === f0); if (!fired) return false;
    if (mv.manual) f._altLive = null;   // (a release is over at once: its cycle, a meter's, never clears it)
    const newFx = typeof elementEffects !== "undefined" ? elementEffects.filter(e => !fx0.has(e)) : [], newDc = typeof rotDecoys !== "undefined" ? rotDecoys.filter(d => !dc0.has(d) && d.by === f) : [];
    if (S.def.kind === "decoy" && S.tile) for (const d of newDc) { d.x = S.tile[0]; d.y = S.tile[1]; for (const e of newFx) if (e.on === d || e.type === "decoylob") { e.x = d.x; e.y = d.y; } }   // (on the square it was dropped on)
    if (S.def.kind === "swap" && S.main) { const a = _cb.slots.get(f), b = _cb.slots.get(S.main); if (a && b) { _cb.slots.set(f, b); _cb.slots.set(S.main, a); if (typeof comboJob === "function") comboJob(f, "move", 1); } }   // (where each now stands is its square)
    if (S.def.kind === "zigzag") _csDashEnd(f, S);   // (ZIGZAG DASH ends on a new square: js/cardbattle.js §2.57)
    const spread = typeof cardBattleSpreadOn === "function" && cardBattleSpreadOn(f, id) && !!CARD_BATTLE.spread, M = spread ? CARD_SPREAD_MOVES[id] : null;
    if (M && M.self) _csSpreadSelf(f, S, M.self);   // (a spread Secondary that moves its follower: the table's "moves")
    if (f._altLive && f._altLive.list) f._altLive.list = f._altLive.list.filter(([k, o]) => !(k === "fx" && o && o.type === "buds"));   // (SEEDFALL's buds heal on round it; the card's turn does not wait for them to wither)
    for (const e of newFx) if (e.type === "buds" && e.by === f) { e._cbHeld = true; e._cbMax = e.maxLife; e._cbLeft = e.life; e.life += 1e5; e.maxLife += 1e5; }   // (their healing counts by the turns, §2.52: cardShapeBuds)
    if (S.def.stays) {   // (held: no bites of its own while the battle is on; its life put out of reach, its age kept for its look)
        const held = newFx.filter(e => e.by === f && _CS_STAYS[e.type] || (e.type === "rotdecoy" && newDc.indexOf(e.on) >= 0));
        for (const e of held) { e._cbHeld = true; e._cbTurns = !spread ? CARD_SHAPE_STAY : e.type === "rotdecoy" ? Infinity : 0; e._cbSpread = spread; e.life += 1e5; e.maxLife += 1e5;   /* (a spread Secondary: "One hit when cast", nothing left to bite; its decoy stands till it is broken) */ if (e.type === "staticVortex") _csVortexPull(e); if (e.type === "whirlpool") _CS_STAYS.whirlpool(e); }   // (STATIC VORTEX draws them in as it opens: §2.63; WHIRLPOOL draws them in and bites them as it opens: "hits them while they are pulled", the agent's reading)
        for (const d of newDc) { if (typeof passivesDecoySet === "function") passivesDecoySet(f, d); d._cbHeld = true; d.until += 1e5; if (spread) { const hp = Math.max(1, Math.round((f.maxHealth || 20) * CARD_SPREAD.decoyHp)); d.health = d.maxHealth = hp; } }   // (the owner: "a pretty low HP so the enemy players can take it out really fast")
        if (f._altLive && f._altLive.list) f._altLive.list = f._altLive.list.filter(([k, o]) => !(k === "fx" && held.indexOf(o) >= 0) && !(k === "dc" && newDc.indexOf(o) >= 0));   // (the card's turn does not wait for them)
    }
    return true;
}
// THE SECONDARY AS A SPREAD ATTACK (js/cardbattle.js CARD_SPREAD; docs/SECONDARY-SPREAD-DRAFT.md, the owner's "Approve as drafted"): the shapes widened where a Secondary hit one enemy,
// and how each moves the enemies it hits, "Each follower its own way". back: 1 hex away from where the follower stood; out: 1 hex out from its middle (the follower; a blast's hex); pull: 1 hex towards
// the follower; aside: 1 hex to the side of its line; along: 1 hex on along its roll. n: hexes (2: PRESSURE JET's). self: the follower moves too (end: the far end of its line; beside: next to its target;
// toward: 1 hex towards its target). An enemy its own code already moved (BASH's push, GRAVITY SLAM's shove, STATIC VORTEX's and WHIRLPOOL's pull...) keeps that move instead. A huge body is not moved.
const CARD_SPREAD_SHAPES = {
    chomp:        { kind: "one", round: 1 },
    rift_impale:  { kind: "one", round: 1 },
    venom_bite:   { kind: "one", round: 1, most: 2 },
    shock_zap:    { kind: "chain", hop: () => ZAP_ARC, n: 2 },
    bolt_barrage: { kind: "fan", angles: [-15, 0, 15], len: () => (typeof moveReach === "function" ? moveReach("bolt_barrage") : 5) },
    pressure_jet: { kind: "line", len: 3 },
    bash:         { kind: "one", behind: true },
    shell_guard:  { kind: "ring", r: () => GUARD_LURE },   // (its ring hit, not a draw: "Pulls enemies, moderate damage")
};
const CARD_SPREAD_MOVES = {
    quill_burst: { how: "back" }, ember_slash: { how: "aside", self: "end" }, chomp: { how: "pull" }, zigzag_dash: {}, static_rush: { how: "along", self: "beside" },
    wobble_slam: { how: "out" }, eruption: { how: "out" }, toxic_stomp: { how: "out" }, gravity_slam: { how: "back" }, rift_impale: { self: "beside" }, sweet_scent: { how: "pull" },
    whirlpool: { how: "pull" }, static_vortex: { how: "pull" }, maelstrom: { how: "out" }, hexfire: { how: "out" }, icicle_volley: { how: "back" }, echo_pulse: { how: "out" },
    rotten_decoy: {}, briar_sweep: { how: "out" }, bolt_barrage: { how: "back" }, blade_roll: { how: "aside", self: "end" }, phase_swap: {}, magma_vent: { how: "out" },
    venom_bite: { how: "pull" }, shock_zap: { self: "toward" }, skate_charge: { how: "aside", self: "end" }, stake_ring: { how: "out" }, pressure_jet: { how: "back", n: 2 }, bash: { how: "back" },
    shell_guard: { how: "pull", self: "brace" }, capacitor_discharge: { how: "along" },   // (SHELL GUARD braces as ever: its own code; CAPACITOR DISCHARGE knocked on along its chain, the agent's reading, as SONIC ROLL)
};
// the follower's own move (at once, as it goes off, as ZIGZAG DASH's end): onto a free hex of the room, never the one it stood on
function _csSpreadSelf(f, S, how) {
    if (how === "brace") return;   // (SHELL GUARD: its own code braces it)
    if (how === "end") { _csDashEnd(f, S); return; }
    const m = S.main && !S.main.dead ? _csSq(S.main) : null; if (!m) return;
    const taken = new Set(); for (const [a, q] of _cb.slots) if (a && a !== f && !a.dead && !_cb.out.has(a)) taken.add(_csK(q.x, q.y));
    const d0 = Math.hypot(m[0] - S.A[0], m[1] - S.A[1]), near = (p, c) => Math.hypot(c[0] - p[0], c[1] - p[1]);
    let cells = how === "beside" ? _csDisc(m[0], m[1], 1.05, true).sort((a, b) => near(S.A, a) - near(S.A, b)) : _csDisc(S.A[0], S.A[1], 1.05, true).filter(c => near(m, c) < d0 - 0.05).sort((a, b) => near(m, a) - near(m, b));
    const end = cells.find(c => _csFloor(c[0], c[1]) && !taken.has(_csK(c[0], c[1])) && _csK(c[0], c[1]) !== _csK(S.A[0], S.A[1]) && _csWalks(S.A[0], S.A[1], c[0], c[1]));
    if (!end) return;
    f.x = end[0]; f.y = end[1]; f._fpPath = null; if (Number.isFinite(f.visualX)) { f.visualX = f.x; f.visualY = f.y; }
    _cb.slots.set(f, { x: end[0], y: end[1] });
}
// its turn over (js/cardbattle.js _cbActEnd): each enemy of its shape its own code did not reach is struck now ("It hits every enemy in its shape"), then each struck is moved its follower's way
function cardShapeSpreadEnd(T) {
    const f = T.f, S = T.shape, M = CARD_SPREAD_MOVES[T.id] || {}; if (!f || !S) return;
    for (const a of S.mask) if (_csOk(a) && !T.spread.has(a)) cardBattleSpreadBlow(a, f, null);
    if (!M.how) return;
    const n = M.n || 1, P = S.def.kind === "blast" && S.tile ? S.tile : S.A, F = _csSq(f), m = S.main ? _csSq(S.main) : null;
    const lx = m ? m[0] - S.A[0] : 0, ly = m ? m[1] - S.A[1] : 0;
    for (const a of T.spread) {
        if (!_csOk(a) || T.moved.has(a) || typeof cardBattlePush !== "function") continue;
        const s = _csSq(a);
        if (M.how === "pull") { if (Math.hypot(s[0] - F[0], s[1] - F[1]) > 1.05) cardBattlePull(a, F[0], F[1], n); continue; }   // (towards it, never onto it)
        if (M.how === "aside") { const c = lx * (s[1] - S.A[1]) - ly * (s[0] - S.A[0]), k = c < 0 ? -1 : 1; if (lx || ly) cardBattlePush(a, -ly * k, lx * k, n); continue; }
        if (M.how === "along") { if (lx || ly) cardBattlePush(a, lx, ly, n); continue; }
        const o = M.how === "out" ? P : S.A, dx = s[0] - o[0], dy = s[1] - o[1];
        if (dx || dy) cardBattlePush(a, dx, dy, n); else if (lx || ly) cardBattlePush(a, lx, ly, n);   // (on its very middle: on along the follower's line)
    }
}
// ROTTEN DECOY's bite, a spread Secondary's (the owner: "deal poison damage to everybody who is near it"): at each enemy turn while it stands, every enemy within its mist takes a spread blow of
// the Rotshard's (toxic) and its poison (the mist's own, js/evolution.js rotDecoyMist)
function cardShapeDecoyBite(d) {
    if (!d || d.dead || typeof _cb === "undefined" || _cb.phase !== "on") return;
    const R = (typeof DECOY_MIST !== "undefined" ? DECOY_MIST : 1.5) + 0.05;
    for (const a of (typeof cardBattleStrikeList === "function" ? cardBattleStrikeList() : _cb.foes.filter(_cbFoeOk))) if (Math.hypot(a.x - d.x, a.y - d.y) <= R) cardBattleSpreadBlow(a, d.by, "toxic");   // (its side's enemies: the caller acts as the decoy's, cardShapeStays)
    if (typeof rotDecoyMist === "function") rotDecoyMist(d);
}
// ZIGZAG DASH'S END (§2.57; the owner, 2026-11-18: "When the electroskink uses zigzag dash, they should end up in a different location than when they started it"): it ends on the farthest free square
// of its zigzag (its own, the floor's, none of the battle's taken), else on the free square of the room nearest the last enemy it struck; never on the square it started from. That square is its own.
// (The move's own end, 0.8 short of the last it struck, could be inside an object, and the game then put it back on open floor wherever that was.)
function _csDashEnd(f, S) {
    const taken = new Set(); for (const [a, q] of _cb.slots) if (a && a !== f && !a.dead && !_cb.out.has(a)) taken.add(_csK(q.x, q.y));
    const start = _csK(S.A[0], S.A[1]), free = c => !taken.has(_csK(c[0], c[1])) && _csK(c[0], c[1]) !== start && _csFloor(c[0], c[1]);
    let end = null; for (let i = S.hit.length - 1; i >= 0 && !end; i--) if (free(S.hit[i])) end = S.hit[i];
    if (!end) { const R = _csRoom(), on = S.mask.length ? _csSq(S.mask[S.mask.length - 1]) : S.A; let bd = Infinity; for (const c of (R ? R.cells : [])) { if (!free(c)) continue; const d = Math.hypot(c[0] - on[0], c[1] - on[1]); if (d < bd) { bd = d; end = c; } } }
    if (!end) return;
    f.x = end[0]; f.y = end[1]; f._fpPath = null; if (Number.isFinite(f.visualX)) { f.visualX = f.x; f.visualY = f.y; }
    _cb.slots.set(f, { x: end[0], y: end[1] });
}
// STATIC VORTEX'S PULL in a battle (§2.63): held, its own pull does not run (js/elements.js). As it opens and as each of its enemy turns begins, before its shock, the enemies in it that it sees
// are drawn towards its gathering point's square (js/evolution.js staticVortexGather), by a turn of its pull (its tiles a frame), never past that square; not a beetle or a boss.
function _csVortexPull(e) {
    if (typeof _cb === "undefined" || _cb.phase !== "on" || typeof staticVortexGather !== "function" || typeof cardBattlePull !== "function") return;
    const G = staticVortexGather(e), tiles = VORTEX_PULL * 60 * CARD_BATTLE.turnSec;
    for (const a of (typeof cardBattleStrikeList === "function" ? cardBattleStrikeList() : _cb.foes.filter(_cbFoeOk))) {
        if (Math.hypot(e.x - a.x, e.y - a.y) > e.radius || !_evoSees(e.x, e.y, a) || (typeof vortexPullImmune === "function" && vortexPullImmune(a))) continue;
        cardBattlePull(a, G.x, G.y, tiles);
    }
}
// WHIRLPOOL'S PULL in a battle (§2.63): as it opens and as each of its enemy turns begins, before its bite, the enemies in it that it sees are drawn towards the Hydra Stone's square, by a turn of its
// pull (its tiles a frame), never onto its square (a pull stops at a taken square); not a beetle or a boss (js/evolution.js whirlpoolPull)
function _csWhirlPull(e) {
    if (typeof _cb === "undefined" || _cb.phase !== "on" || typeof whirlpoolPull !== "function") return;
    if (e.on && !e.on.dead) { const s = _cbSq(e.on); e.x = s[0]; e.y = s[1]; }
    whirlpoolPull(e, WHIRL.pull * 60 * CARD_BATTLE.turnSec);
}
// SEEDFALL's buds in a battle (js/cardbattle.js _cbStatusTurn, your round over): a turn of their healing beats (`n` frames of their time), as the statuses count; their time over, they wither
function cardShapeBuds(n) {
    if (typeof elementEffects === "undefined") return;
    for (const e of elementEffects) {
        if (!e._cbHeld || e.type !== "buds" || !(e._cbLeft > 0)) continue;
        for (let i = 0; i < n && e._cbLeft > 0; i++) { e._cbLeft--; const age = e._cbMax - e._cbLeft; if (e._cbLeft > 0 && age > 0 && age % BUD_TICK === 0 && typeof budsBeat === "function") budsBeat(e); }   // (its beats as in real time: js/elements.js)
        if (!(e._cbLeft > 0)) e.life = Math.min(e.life, 24);
    }
}
// THE AREAS THAT STAY, at the turns (js/cardbattle.js): "foes", the start of the enemies' turn: each bites what stands in it; "you", the start of your round: those whose turns are over close;
// "end", the battle over: all close (SEEDFALL's buds left heal on in real time). (The draws and the bracing count by the battle's turns as every status does: js/cardbattle.js §2.52.)
function _csStayBite(e) { const by = e.by || (e.on && e.on.by) || e._cbBy; return typeof sideActOn === "function" ? sideActOn(by, _CS_STAYS[e.type], e) : _CS_STAYS[e.type](e); }   // (what a robot's form left bites your squad: R4)
function cardShapeStays(at) {
    if (typeof _cb === "undefined") return;
    if (typeof techSecondTurn === "function") techSecondTurn(at);   // (the Technicians' zones on the battle's clock: js/techsecond.js)
    if (typeof metalTurn === "function") metalTurn(at);   // (what the METAL line's battle leaves on a fighter: js/metalmoves.js)
    if (typeof rockTurn === "function") rockTurn(at);   // (CAPSTONE's RING OF STONES: js/rockmoves.js)
    if (typeof groundTurn === "function") groundTurn(at);   // (ADOBE's BOULDER: it lands as the round after next begins: js/groundmoves.js)
    const f0 = _cbF();
    if (typeof elementEffects !== "undefined") for (const e of elementEffects) {
        if (!e._cbHeld || e._ts) continue;   // (_ts: a Technician's Secondary's look, on its zone's clock: js/techsecond.js)
        if (e.type === "rotdecoy" && e.on && e.on.dead) e._cbTurns = 0;   // (its decoy broken: it closes)
        if (at === "foes" && e._cbTurns > 0) { try { _csStayBite(e); } catch (err) {} e._cbTurns--; }
        else if (e.type === "buds") { if (at === "end" && e._cbLeft > 0) { e._cbHeld = false; e.life = e._cbLeft; e.maxLife = e._cbMax; } }   // (the battle over, the buds left heal on in real time)
        else if (at === "end" || (at === "you" && !(e._cbTurns > 0))) { e._cbTurns = 0; e.life = Math.min(e.life, 24); if (e.on && e.on.until > f0) e.on.until = f0; }   // (it fades out still held: no bite of its own on the way)
    }
}
// THE LOOK, while a card is dragged (js/cardbattle.js cardBattleReticles): its squares lit on the floor where the 3D view draws them, in its colour; an effect's dashed; a blast's square in gold
function cardShapeDraw(V) {
    const D = typeof _cbDrag !== "undefined" ? _cbDrag : null; if (!V || typeof V.screenNow !== "function" || typeof ctx === "undefined") return;
    if (D && D.onto) return _csDrawOnto(V, D);   // (a card over one of yours: that follower's hex, gold or red, js/cardbattle.js cardBattleOnto)
    if (!D) { const M = typeof cardBattleMapWalk === "function" ? cardBattleMapWalk() : null; if (M) _csDrawWalk(V, M); return; }   // (YOUR FOLLOWER ON THE MAP: picked by a tap, or a long press held: where it can walk)
    if (!D.aim) return;
    if (D.kind === "walk") return _csDrawWalk(V, D);
    const S = cardShapeFor(D.f, D.kind === "chance" ? "basic" : D.kind, D.kind === "chance" ? null : D.id, D.aim === true ? null : D.aim); if (!S) return;
    const col = D.col || "#19e6c1", quad = _csHexPath(V);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; _csGrid(V, quad);
    ctx.globalAlpha = S.ok ? 0.42 : 0.18; ctx.fillStyle = col; for (const c of S.hit) { quad(c[0], c[1], 0.05); ctx.fill(); }
    ctx.globalAlpha = S.ok ? 0.95 : 0.4; ctx.strokeStyle = col; ctx.lineWidth = 2; for (const c of S.hit) { quad(c[0], c[1], 0.05); ctx.stroke(); }
    if (ctx.setLineDash) ctx.setLineDash([6, 4]); for (const c of S.eff) { quad(c[0], c[1], 0.12); ctx.stroke(); } if (ctx.setLineDash) ctx.setLineDash([]);
    if (S.tile) { ctx.globalAlpha = 1; ctx.strokeStyle = "#ffe733"; ctx.lineWidth = 3; quad(S.tile[0], S.tile[1], 0.02); ctx.stroke(); }
    ctx.restore();
}
// THE MOVE CARD dragged (js/cardbattle.js §2.56): every square the follower can walk to this turn lit faintly, the one under the finger in gold (in red, faint, when it cannot go there)
function _csDrawWalk(V, D) {
    const sq = typeof cardBattleWalkSquares === "function" ? cardBattleWalkSquares(D.f) : [], col = D.col || "#19e6c1", T = D.aim && D.aim.tile ? [D.aim.x, D.aim.y] : null;
    const quad = _csHexPath(V);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; _csGrid(V, quad); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    const br = 0.85 + 0.15 * Math.sin((typeof _cbF === "function" ? _cbF() : 0) * 0.12);   // (DRAG THE ROSTER PLATE TO MOVE, the owner: "it will light up all the tiles that the creature can go to": lit plainly, breathing a little)
    for (const c of sq) { quad(c[0], c[1], 0.08); ctx.globalAlpha = 0.38 * br; ctx.fill(); ctx.globalAlpha = 0.25; ctx.lineWidth = 7; ctx.stroke(); ctx.globalAlpha = 0.95; ctx.lineWidth = 2.5; ctx.stroke(); }   // (a wide faint stroke under the line for its glow: no shadowBlur, too dear on an old iPad, tests/effectsplan.js)
    if (D.picked) { const s = typeof _cbSq === "function" ? _cbSq(D.f) : [D.f.x, D.f.y], h = typeof cardHex === "function" ? cardHex(s[0], s[1]) : s; ctx.globalAlpha = 1; ctx.strokeStyle = "#ffe733"; ctx.lineWidth = 3; quad(h[0], h[1], 0.02); ctx.stroke(); }   // (picked by a tap: its own hex ringed gold)
    if (T) { const ok = !!D.foe || sq.some(c => _csK(c[0], c[1]) === _csK(T[0], T[1]));   /* (D.foe: over an enemy, letting go attacks it) */ ctx.globalAlpha = ok ? 1 : 0.55; ctx.strokeStyle = ok ? "#ffe733" : "#ff4a3a"; ctx.lineWidth = 3; quad(T[0], T[1], 0.02); ctx.stroke(); if (ok) { ctx.globalAlpha = 0.35; ctx.fillStyle = "#ffe733"; ctx.fill(); } }
    ctx.restore();
}
// THE FOLLOWER A CARD GOES ONTO (js/cardbattle.js cardBattleOnto; the owner, 2026-12-18: "that creature tab or tile lights up"): its hex filled and outlined, gold when it can take the card, red
// when it cannot, breathing a little; the hexes round it faint as for any card dragged
function _csDrawOnto(V, D) {
    const s = typeof _cbSq === "function" ? _cbSq(D.onto) : [D.onto.x, D.onto.y], h = typeof cardHex === "function" ? cardHex(s[0], s[1]) : s, col = D.ontoWhy ? "#ff4a3a" : "#ffe733", quad = _csHexPath(V);
    const br = 0.85 + 0.15 * Math.sin((typeof _cbF === "function" ? _cbF() : 0) * 0.15);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; _csGrid(V, quad); quad(h[0], h[1], 0.04);
    ctx.fillStyle = col; ctx.globalAlpha = (D.ontoWhy ? 0.72 : 0.42) * br; ctx.fill();   // (the red the stronger: it can lie on the gold of the one whose turn is next) ctx.strokeStyle = col; ctx.globalAlpha = 0.3; ctx.lineWidth = 9; ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
}
// a hex's outline on the floor, as the 3D view draws it: a path on ctx (k: that much smaller)
function _csHexPath(V) { return (x, y, k) => { const L = _csLift(x, y), P = cardHexCorners(x, y, k).map(c => V.screenNow(c[0], c[1], L)); ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }; }
// THE HEXES' OUTLINE, ONLY WHILE A CARD IS DRAGGED (the owner, 2026-11-27: "outline only while dragging"): the battle room's hexes near the fight, faint, under what the card lights. Out of a drag
// the floor is bare. The look the agent's.
const CARD_HEX_GRID = { reach: 9, alpha: 0.4, col: "#2f6f8c", width: 1.2 };
function _csGrid(V, quad) {
    const R = _csRoom(), L = typeof _cb !== "undefined" ? _cb.lay : null; if (!R || !R.cells.length || !L) return;
    ctx.save(); ctx.globalAlpha = CARD_HEX_GRID.alpha; ctx.strokeStyle = CARD_HEX_GRID.col; ctx.lineWidth = CARD_HEX_GRID.width;
    for (const c of R.cells) { if (Math.hypot(c[0] - L.mx, c[1] - L.my) > CARD_HEX_GRID.reach) continue; quad(c[0], c[1], 0.04); ctx.stroke(); }
    ctx.restore();
}
// a hex's floor height, for where the 3D view draws it (js/cardbattle.js cardBattleLift: the view's screenOf and screenNow take a height from the lab's ground floor)
function _csLift(x, y) { return typeof cardBattleLift === "function" ? cardBattleLift(x, y) : 0; }
// the floor square of the battle's room under a point of the canvas (the 3D view's drawing), or null: each square where its own floor is drawn.
// THE HEX UNDER THE FINGER (the owner, 2026-12-26: "the tiles have been feeling off whenever I'm putting or selecting a follower"): it was the hex whose middle is nearest on the screen, but the
// camera looks across the floor, so a hex is drawn wide and low and near its edge the nearest middle is the next hex's: one touch in eight lit the wrong one. Of the nearest and the six round it, the
// one the point is in is taken; past the field's edge, the nearest as before.
function _csHolds(c, px, py, V) {   // (is the point in the hex c, as drawn: the screen's point brought back to the floor by c's own middle and a step each way at its height)
    try { const w = _csFloorAt(c, px, py, (x, y, L) => V.screenOf(x, y, L)); return !!w && cardHexKey(w[0], w[1]) === cardHexKey(c[0], c[1]); } catch (e) { return false; }
}
function _csFloorAt(c, px, py, S) {   // (the point of the floor, at c's height, under a point of the canvas; S(x, y, lift): where the view draws one; null when it cannot say)
    const L = _csLift(c[0], c[1]), o = S(c[0], c[1], L), a = S(c[0] + 1, c[1], L), b = S(c[0], c[1] + 1, L), ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1], d = ax * by - ay * bx;
    if (!Number.isFinite(d) || Math.abs(d) < 1e-6) return null; const u = px - o[0], v = py - o[1]; return [c[0] + (u * by - v * bx) / d, c[1] + (ax * v - ay * u) / d];
}
function cardShapeTileAt(px, py, V) {
    const R = _csRoom(); if (!R || !R.cells.length || !V || typeof V.screenOf !== "function") return null;
    let best = null, bd = Infinity;
    for (const c of R.cells) { let s; try { s = V.screenOf(c[0], c[1], _csLift(c[0], c[1])); } catch (e) { continue; } const d = Math.hypot(s[0] - px, s[1] - py); if (d < bd) { bd = d; best = c; } }
    if (!best) return null;
    if (!_csHolds(best, px, py, V)) { const nb = cardHexNb(best[0], best[1]).map(q => cardHexKey(q[0], q[1])), h = R.cells.find(c => nb.indexOf(cardHexKey(c[0], c[1])) >= 0 && _csHolds(c, px, py, V)); if (h) return { x: h[0], y: h[1], tile: true }; }
    let w = 40; try { const L = _csLift(best[0], best[1]), a = V.screenOf(best[0], best[1], L), b = V.screenOf(best[0] + 1, best[1], L); w = Math.max(8, Math.hypot(b[0] - a[0], b[1] - a[1])); } catch (e) {}
    return bd <= w * 0.75 ? { x: best[0], y: best[1], tile: true } : null;
}
