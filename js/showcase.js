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
//   THE SUBJECT    one at a time, made by the game's own makers as the test chamber makes them: an evolved form (the balance page's level and base, js/showcase.js SHOWCASE) or an unevolved
//                  follower. (A creature of a class and a boss were subjects too, till the creatures went on 2026-12-11: the owner, "Bugs and clones are gone in this new game".)
//   THE DUMMY      the practice dummy on a stick (drawn by the 3D view, view3d/dummy.js): a plain follower of the robots' side (js/helpers.js spawnFollowerAtCrystal, as a robot's form is made:
//                  js/circuit.js), of the subject's level, in the battle's place of an enemy (it was a worker ant till 2026-12-11); it never dies (topped up, js/helpers.js applyDamage), never takes
//                  a turn (js/cardbattle.js _cbNextFoe)
//   AN ATTACK      a CARD BATTLE of the two (js/cardbattle.js, the game's fights since 2026-11-17ct): the attack chosen is played as a card is, by the game's own play (cardBattlePlay:
//                  its charge skipped, its cooldown cleared, its Ultimate's meter full; no dealt hand, CARD_BATTLE.dealt off here), so its damage, statuses, shapes and 3D look are
//                  the game's own; the dummy stands where that attack reaches it from (the farthest of SHOWCASE.far it can be hit from)
//   THE CAMERA     the battle's (cardBattleCam), turned all the way round by a finger dragged sideways and zoomed by a pinch or the wheel; on the middle of the two
//   A TAP          on the subject plays the attack chosen; the page chooses it (postMessage). Nothing the game's own input does reaches the game here.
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
// { id, kind: "form" | "young", name, element (null: none), elements (the variants a young follower is shown in), role, form, level }
// an element whose forms are shown: one a player can have, from the start or by a win (WATER, GROUND and ROCK: `unfound` till then and `hadFound` once had, js/config.js; the owner, 2026-12-28); METAL,
// `unfound` alone, only the test chamber's yet, is not
function _scElements() { return typeof ELEMENTS === "undefined" ? [] : ELEMENTS.filter(e => (!e.unfound || e.hadFound) && (typeof energyElementOk !== "function" || energyElementOk(e.id))).map(e => e.id); }
// the elements an unevolved follower is shown in: the seven every player has (the stage's maker makes the others only evolved, js/testchamber.js testChamberMember)
function _scYoungElements() { return _scElements().filter(id => !ELEMENTS.some(e => e.id === id && e.unfound)); }
function _scRoleName(r) { return typeof roleLabel === "function" ? roleLabel(r) : String(r).toUpperCase(); }
function showcaseSubjects() {
    const out = [], els = _scYoungElements();
    for (const el of _scElements()) for (const role of SHOWCASE.roles) { const d = typeof testChamberForm === "function" ? testChamberForm(el, role) : null; if (!d) continue;
        out.push({ id: "form:" + d.id, kind: "form", name: String(d.name || d.id).toUpperCase(), element: el, role, form: d.id, level: SHOWCASE.level }); }
    const young = typeof testChamberFollowerLevel === "function" ? testChamberFollowerLevel() : 5;
    for (const role of SHOWCASE.roles) out.push({ id: "young:" + role, kind: "young", name: "UNEVOLVED " + _scRoleName(role), element: els[0] || null, elements: els, role, level: young });
    return out;
}
// ── THE STAGE ──
const _sc = { want: null, subj: null, dummy: null, entry: null, sel: null, yaw: SHOWCASE.cam.yaw, zoom: SHOWCASE.cam.zoom, busy: false, playing: null, said: "", extra: [], ready: false, ptr: new Map(), drag: null, pinch: null };
function _scF() { return typeof frame !== "undefined" ? frame : 0; }
function _scTile(p) { const F = typeof _fp !== "undefined" && _fp ? _fp.F : null; return F && typeof testChamberTile === "function" ? testChamberTile(F, p) : null; }
function _scPost(msg) { try { if (typeof window !== "undefined" && window.parent && window.parent !== window) window.parent.postMessage(Object.assign({ conduit: "showcase" }, msg), window.location.origin === "null" ? "*" : window.location.origin); } catch (e) {} }
// everything of the stage's out of the game: the battle ended, every follower gone (not felled: nothing falls, nothing is paid)
function _scClear() {
    if (typeof cardBattleReset === "function") { try { cardBattleReset(); } catch (e) {} }
    if (typeof followers === "undefined" || typeof actors === "undefined") return;
    const gone = actors.filter(a => a && a !== player);
    for (const a of followers.slice()) if (gone.indexOf(a) < 0) gone.push(a);
    for (const a of gone) { a.dead = true; a.health = 0; a.deathProcessed = true; a._xpGiven = true; }
    followers.splice(0, followers.length); actors = actors.filter(a => gone.indexOf(a) < 0);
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
// THE DUMMY: never falls, never takes a turn, and pays nothing
function _scDummyMake(at, level) {
    const d = typeof spawnFollowerAtCrystal === "function" ? spawnFollowerAtCrystal(typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : "none", "brawler", true) : null;   // (the robots' side, in none of your lists: js/helpers.js)
    if (!d) return null;
    d.team = "red"; d.isRival = true; d.level = level; if (typeof xpForLevel === "function") d.xp = xpForLevel(level); if (typeof _applyFollowerLevel === "function") _applyFollowerLevel(d, true);
    d.post = null; d.stance = "hold"; d.returningToCrystal = false; d._fpPath = null; d.showcase = true;
    d.showcaseDummy = true; d.noReward = true; d.maxHealth = d.health = SHOWCASE.dummyHp; d.moveSpeed = d.baseMoveSpeed = 0; d.x = at[0]; d.y = at[1]; if (Number.isFinite(d.visualX)) { d.visualX = d.x; d.visualY = d.y; }
    return d;
}
function showcaseDummy(a) { return !!a && !!a.showcaseDummy; }
// THE CHOSEN ONE ON THE STAGE: { id, element } (an entry's id; element: the variant asked of a young follower). Made at once when the stage is ready, else when it is.
function showcasePick(id, element) { _sc.want = { id: String(id || ""), element: element === undefined ? undefined : element }; if (_sc.ready) _scMake(); return true; }
function _scMake() {
    const w = _sc.want; _sc.want = null; if (!w) return false;
    const e = showcaseSubjects().find(x => x.id === w.id); if (!e) { _scPost({ ev: "missing", id: w.id }); return false; }
    _scClear();
    const s = _scTile(SHOWCASE.spot); if (!s) return false;
    const S = typeof cardHex === "function" ? cardHex(s[0], s[1]) : s, D = typeof cardHex === "function" ? cardHex(S[0] + SHOWCASE.far[0], S[1]) : [S[0] + SHOWCASE.far[0], S[1]];
    const el = w.element !== undefined && (e.elements || [e.element]).indexOf(w.element) >= 0 ? w.element : e.element;
    let subj = null, dummy = null;
    subj = _scFollower({ element: el || "none", role: e.role, evolved: e.kind === "form", level: e.level, cards: 3 }, S);
    if (subj && e.kind === "form" && subj.evolved !== e.form) { _scClear(); return false; }
    dummy = _scDummyMake(D, e.level);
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
    if (!cardBattleChoose(dummy)) return false;
    _scLay(SHOWCASE.far[0]);
    return true;
}
// THE SQUARES: the subject on its own, the dummy `d` hexes from it along the row (its foe's side), the player two behind; both face each other
function _scLay(d) {
    const subj = _sc.subj, dummy = _sc.dummy; if (!subj || !dummy || typeof _cb === "undefined") return;
    const s = _scTile(SHOWCASE.spot); if (!s) return;
    const S = cardHex(s[0], s[1]), D = cardHex(S[0] + d, S[1]), P = cardHex(S[0] - 2, S[1]);
    const ours = subj, theirs = dummy, oq = S, tq = D;
    _cb.slots = new Map(); _cb.slots.set(ours, { x: oq[0], y: oq[1] }); _cb.slots.set(theirs, { x: tq[0], y: tq[1] }); _cb.slots.set(player, { x: P[0], y: P[1] });
    const room = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(S[0], S[1]) : TEST_CHAMBER.room, mx = (S[0] + D[0]) / 2, my = (S[1] + D[1]) / 2;
    _cb.lay = { room, ux: 1, uy: 0, mx, my, sx: oq[0], sy: oq[1], ex: tq[0], ey: tq[1], dir: undefined, zoom: _sc.zoom }; _cb.cx = mx; _cb.cy = my;
    for (const [a, q] of _cb.slots) { a.x = q.x; a.y = q.y; if (Number.isFinite(a.visualX)) { a.visualX = q.x; a.visualY = q.y; } if (a === player) { player.targetX = q.x; player.targetY = q.y; player.fpPath = null; } else a._fpPath = null; }
    const face = (a, x, y) => { const dx = x - a.x, dy = y - a.y, L = Math.hypot(dx, dy); if (L > 1e-6) { a.dirX = dx / L; a.dirY = dy / L; a.headAngle = Math.atan2(dy, dx); } };   // (set, not turned: a follower just made has no heading to turn from)
    face(ours, tq[0], tq[1]); face(theirs, oq[0], oq[1]);
}

// ── ITS ATTACKS ──
// [{ id, name, tag, fx }]: a follower's battle cards that attack (its basic, its second and extra attacks, its Ultimate: js/cardbattle.js _cbAllCards)
function showcasePlays() {
    const u = _sc.subj; if (!u) return [];
    const cards = typeof _cbAllCards === "function" ? _cbAllCards(u) : [];
    return cards.filter(c => c.kind === "basic" || c.kind === "move" || c.kind === "ult").map(c => ({ id: c.kind + (c.kind === "move" ? ":" + c.id : ""), name: c.name, tag: c.tag, fx: c.fx || "" }));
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
    {   // the card, fired at once, the dummy where it reaches it from
        const kind = p.id.split(":")[0], mid = kind === "move" ? p.id.split(":")[1] : null;
        u.health = u.maxHealth; u.ultimateCharge = 100;
        let d = null; for (const n of SHOWCASE.far) { _scLay(n); if (typeof _cbCanHit !== "function" || _cbCanHit(u, _sc.dummy, kind, mid)) { const S = typeof cardShapeFor === "function" && typeof cardShapeDef === "function" && cardShapeDef(u, kind, mid) ? cardShapeFor(u, kind, mid, _sc.dummy) : null; if (!S || S.ok) { d = n; break; } } }
        if (d === null) _scLay(1);
        const ok = typeof cardBattlePlay === "function" && cardBattlePlay(u, kind, mid, _sc.dummy, true);
        if (ok) { _sc.busy = true; _sc.playing = p.id; _sc.t0 = f0; _scPost({ ev: "playing", play: p.id }); }
        return !!ok;
    }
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
        actors = actors.filter(a => !a.dead || a === player); if (typeof _cb !== "undefined") _cb.foes = _cb.foes.filter(a => a === u || a === d);
        _scLay(SHOWCASE.far[0]); _scPost({ ev: "idle" });
    }
}
// THE CAMERA, for the battle's (js/cardbattle.js cardBattleCam): on the middle of the two, turned and zoomed as the finger has it; null when the stage has nothing
function showcaseCam() {
    if (!showcaseOn() || !_sc.subj || typeof _cb === "undefined" || !_cb.lay) return null;
    const L = _cb.lay, base = Math.atan2(L.ux, -L.uy), s = _sc.portrait && _cb.slots ? _cb.slots.get(_sc.subj) : null;
    return { x: s ? s.x : (L.sx + L.ex) / 2, y: s ? s.y : (L.sy + L.ey) / 2, dir: base + _sc.yaw, zoom: _sc.zoom, pitch: (typeof CARD_BATTLE !== "undefined" && CARD_BATTLE.showcasePitch ? CARD_BATTLE.showcasePitch : 50) * Math.PI / 180 };   // (its own angle: the battles' was tilted on 2026-12-13, js/cardbattle.js)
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
    if (typeof CARD_BATTLE !== "undefined") { CARD_BATTLE.dealt = false; if (CARD_BATTLE.foeBlock) CARD_BATTLE.foeBlock.on = false; }   // (every card in hand; no enemy blocks its turn away)
    _scClear(); _sc.ready = false; _scWire();
    const s = _scTile(SHOWCASE.spot); if (s && typeof player !== "undefined") { player.x = player.targetX = player.visualX = s[0] - 2; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; }
    _fp.showcase = true;
    return true;
}
