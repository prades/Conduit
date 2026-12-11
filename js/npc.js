// ─────────────────────────────────────────────────────────
//  NPC UPDATE
// ─────────────────────────────────────────────────────────
// A Mage's everyday shot (the sniper branch below): SP.ATK × MAGE_SHOT_MULT, a shot every MAGE_SHOT_REST frames (an attack-speed bonus shortens the rest: js/combat.js followerRest). Named here so the INFO tab reads them (js/unitinfo.js SHOT_INFO).
const MAGE_SHOT_MULT = 0.5, MAGE_SHOT_REST = 55;
// The owner, 2026-11-07: "mages have to wind up their normal attack as well, but it's a really fast wind up and they can't move while they're doing it": a Mage's shot
// winds up MAGE_SHOT_WINDUP frames, rooted, at the enemy it picked, then goes off (the rest after it is as before). A retreat cancels it; a target that died in the
// wind-up is let go. The number is the agent's (provisional).
const MAGE_SHOT_WINDUP = 12;
// THE WAY A FOLLOWER FACES (updateNPC, build 2026-11-14s): a step under `step` of its own pace does not turn it (a jostle); within `foe` tiles of the edge of what it fights it faces that (the agent's, provisional)
const NPC_FACE = { step: 0.35, foe: 2.5 };
function _mageShotFire(actor) {
    const t = actor._shotTarget; actor._shotTarget = null;
    if (!t || t.dead) return;
    actor._shotFiredAt = typeof frame !== "undefined" ? frame : 0;   // (when it went off: the Ember Hood's flare settles from here, js/evolution.js flareCol)   // (it died in the wind-up: the next step picks another)
    const elDef = ELEMENTS.find(e => e.id === actor.element), col = elDef ? elDef.color : "#fff", dmg = (actor.stats?.specialAttack || 10) * MAGE_SHOT_MULT;
    spawnFollowerProjectile(actor, t, col, dmg, 5, typeof evoShotOnHit === "function" ? evoShotOnHit(actor, dmg) : null, DMG_HIT_SHOT, actor.evolved === "embercowl" ? { kind: "fireball" } : actor.evolved === "rimestar" ? { kind: "iceball" } : actor.evolved === "hornshell" ? { kind: "gooring" } : actor.evolved === "thunderhead" ? { kind: "bolt" } : actor.evolved === "rotshard" ? { kind: "soulblob" } : actor.evolved === "voidstar" ? { kind: "tendril" } : actor.evolved === "tidestrider" ? { kind: "waterbolt" } : undefined);   // (the Ember Hood's FIREBALL and the Rimestar's frost shot are drawn as glowy blobs: js/game.js _drawFireBlob)   // (a Mage's shot reads SP.ATK: js/damage.js; the Thunderhead's is CHAIN LIGHTNING)
    actor.attackCooldown = followerRest(actor, MAGE_SHOT_REST);   // (EQUIP CARDS: +attack speed shortens the rest, js/combat.js followerRest)
    if (actor.currentWill !== undefined) actor.currentWill = Math.max(0, actor.currentWill - WILL_COST_SPECIAL);
}
// One step toward (dx, dy) at the unit's speed, WALKING: the legs are drawn
// from walkCycle and it faces the way it goes. These moves (home to the
// Crystal, out to a POSITION, a room's round) return before the shared
// walk-cycle block below, and changed x and y and nothing else — the unit
// glided on still legs.
function _walkStep(actor, dx, dy, dist, pace) {   // pace: a share of its speed (a posted follower's round is a stroll), 1 when not given
    { const w = facilitySteer(actor, actor.x + dx, actor.y + dy), sx = w[0] - actor.x, sy = w[1] - actor.y, sd = Math.hypot(sx, sy); if (sd > 1e-6) { dx = sx; dy = sy; dist = sd; } }   // round the facility's walls
    const k = pace || 1;
    actor.x += (dx / dist) * actor.moveSpeed * k; actor.y += (dy / dist) * actor.moveSpeed * k;
    actor.walkCycle = (actor.walkCycle || 0) + actor.moveSpeed * 40 * k;
    actor.dirX = dx / dist; actor.dirY = dy / dist;
    actor.lastX = actor.x; actor.lastY = actor.y;
}

// A step toward (tx, ty) at the unit's speed (times speedMult), round the facility's walls; returns how far away it still was.
function _moveToward(actor, tx, ty, speedMult) {
    { const w = facilitySteer(actor, tx, ty); tx = w[0]; ty = w[1]; }   // round the facility's walls (js/facilityplay.js)
    const dx = tx - actor.x, dy = ty - actor.y;
    const d  = Math.hypot(dx, dy);
    if (d < 1e-6) return 0;
    const sp = (actor.moveSpeed || 0.02) * (speedMult || 1);
    actor.x += (dx / d) * sp;
    actor.y += (dy / d) * sp;
    actor.walkCycle = (actor.walkCycle || 0) + sp * 40;
    return d;
}

// BLOCK AND STEP BACK (the owner, 2026-11-27: "the block option would put them in a withdrawal state, and they [...] wouldn't move, but they would take half damage until next turn. And then this
// sort of tactic would also apply to real battles"; asked: "Merge into TANK", "Some escape some block", "2 s, then a gap", "CAUTIOUS steps back"). In a turn-based battle every follower may play BLOCK
// (js/cardbattle.js §2.83: `_cbBlock`, till its next turn). In real time, by play style:
//   TANK      an enemy next to it (followerNextTo: on a hex touching its own), it BLOCKS: FOLLOWER_BLOCK.frames (2 s, a battle's turn) rooted, doing nothing else, every blow on it half; then at
//             least FOLLOWER_BLOCK.gap (2 s) before it blocks again, so it fights in between.
//   CAUTIOUS  (id "defensive") an enemy next to it, it STEPS BACK: up to FOLLOWER_BLOCK.back tiles straight away from it, round the walls, for at most backFrames; then backGap before it steps back again.
//   the rest  as before.
// Not for a clone, nor for one of yours in the card battle that is on (the battle plays its turns). The numbers are the agent's, provisional, except the half and the 2 s.
const FOLLOWER_BLOCK = { cut: 0.5, frames: 120, gap: 120, near: 1.6, back: 3, backFrames: 90, backGap: 180, col: "#8fe3ff" };
// NEXT TO IT (the owner, 2026-11-27: "tile range should be right next to them", on hexes, "6 around"): the enemy on its own hex or one of the 6 touching it (the battles' hexes, fixed to
// the world: js/cardbattle.js cardHexKey, cardHexNb); a huge body (bodyR) within a hex of its edge. Without the hexes, within FOLLOWER_BLOCK.near.
function followerNextTo(a, e, d) {
    if (e.bodyR > 0) return d <= 1 + e.bodyR;
    if (typeof cardHexKey !== "function" || typeof cardHexNb !== "function") return d <= FOLLOWER_BLOCK.near;
    const k = cardHexKey(e.x, e.y); if (cardHexKey(a.x, a.y) === k) return true;
    for (const c of cardHexNb(a.x, a.y)) if (cardHexKey(c[0], c[1]) === k) return true;
    return false;
}
function followerBlocking(a) { return !!a && (!!a._cbBlock || a._blockUntil > (typeof frame !== "undefined" ? frame : 0)); }
function followerBlockCut(t, amount) { return followerBlocking(t) ? amount * (1 - FOLLOWER_BLOCK.cut) : amount; }
function _tacticOk(a) { return !!a && a.isFollower === true && !a.isClone && a.team === "green" && !a.dead && !(typeof cardBattleSquadHeld === "function" && cardBattleSquadHeld(a)); }
// THE CHOICE, each frame its enemy is known (updateRTSNPC's follow branch): true when this frame is taken (a block begun, a step back under way)
function followerTactic(actor, foe, d) {
    if (!_tacticOk(actor)) return false;
    const f0 = typeof frame !== "undefined" ? frame : 0, B = FOLLOWER_BLOCK, s = actor.playStyle;
    if (actor._backUntil > f0) return _stepBackTick(actor, f0);
    const close = !!foe && !foe.dead && followerNextTo(actor, foe, d);
    if (s === "tank" && close && f0 >= (actor._blockReadyAt || 0)) {
        actor._blockUntil = f0 + B.frames; actor._blockReadyAt = f0 + B.frames + B.gap; actor._blockFoe = foe;
        actor._shotWind = 0; actor._shotTarget = null; actor.state = "idle"; actor.attackAnim = 0;
        if (typeof _evoSay === "function") _evoSay(actor, "BLOCK", B.col);
        if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: actor.x, y: actor.y, radius: 0.8, color: B.col, life: 30 });
        return true;
    }
    if (s === "defensive" && close && f0 >= (actor._backReadyAt || 0)) {
        const dx = actor.x - foe.x, dy = actor.y - foe.y, L = Math.hypot(dx, dy) || 1;
        actor._backUntil = f0 + B.backFrames; actor._backReadyAt = f0 + B.backFrames + B.backGap; actor._backDir = [dx / L, dy / L]; actor._backFrom = [actor.x, actor.y];
        actor._shotWind = 0; actor._shotTarget = null;
        if (typeof _evoSay === "function") _evoSay(actor, "STEP BACK", B.col);
        return _stepBackTick(actor, f0);
    }
    return false;
}
function _stepBackTick(actor, f0) {
    const B = FOLLOWER_BLOCK, o = actor._backFrom || [actor.x, actor.y], u = actor._backDir || [0, 0];
    if (Math.hypot(actor.x - o[0], actor.y - o[1]) >= B.back) { actor._backUntil = f0; return false; }
    const x0 = actor.x, y0 = actor.y; _walkStep(actor, u[0], u[1], 1);
    if (Math.hypot(actor.x - x0, actor.y - y0) < 1e-4) { actor._backUntil = f0; return false; }   // (against a wall: it stops there and fights)
    return true;
}
// WHILE IT BLOCKS (real time): rooted, turned to the enemy, nothing else; true while it does
function _blockTick(actor) {
    const f0 = typeof frame !== "undefined" ? frame : 0;
    if (!(actor._blockUntil > f0)) return false;
    if (!_tacticOk(actor)) { actor._blockUntil = 0; return false; }
    const e = actor._blockFoe; if (e && !e.dead) { const dx = e.x - actor.x, dy = e.y - actor.y, L = Math.hypot(dx, dy); if (L > 1e-6) { actor.dirX = dx / L; actor.dirY = dy / L; } }
    return true;
}

// SEEKING HEALING (the owner, 2026-11-27: "the followers, if they have anything but reckless behavior, they will seek healing from nearby sources"; asked: "Below half", "Mostly healed"). In real time
// a follower whose play style is not RECKLESS (CAUTIOUS, BALANCED or TANK), under FOLLOWER_HEAL.start of its health, goes to the nearest healing spot in its room (within FOLLOWER_HEAL.reach tiles) and
// stays in it, holding still and turned to its enemy, until it is back to FOLLOWER_HEAL.stop or the spot is gone; then it fights as before. Not a clone, not one of yours in the card battle that is on, not
// against an attack order. The spots are those the game already has (followerHealSpots): the Mutator's serum pools, SEEDFALL and its buds, the thicket's aura, REEF's outcrops, the relays when GROVE
// ENGINEER is worn, and a BLOOM follower (it mends the most hurt within its reach). Half and 80% the owner's; the reach, the look-again time and "in it" (FOLLOWER_HEAL.inside of its radius) the agent's.
const FOLLOWER_HEAL = { start: 0.5, stop: 0.8, reach: 12, every: 15, inside: 0.6, col: "#7dffb0" };
function followerHealSpots() {   // { x, y, r, by } each (by: the follower a BLOOM mender is, so it does not go to itself); asked only by a hurt follower, every FOLLOWER_HEAL.every frames
    const f0 = typeof frame !== "undefined" ? frame : 0;
    const out = [];
    if (typeof serumZones !== "undefined" && typeof SERUM !== "undefined") for (const z of serumZones) if (f0 < z.until) out.push({ x: z.x, y: z.y, r: SERUM.splash.radius });
    if (typeof elementEffects !== "undefined") for (const e of elementEffects) if (e && e.life > 0 && (e.type === "seedfall" || e.type === "buds" || e.type === "thicket") && e.radius > 0) out.push({ x: e.x, y: e.y, r: e.radius });
    if (typeof techReefs !== "undefined") for (const O of techReefs) if (f0 >= O.t0 && f0 < O.until) for (const c of O.parts) out.push({ x: c.x, y: c.y, r: c.r + (O.mendReach || 0) });
    if (typeof _fp !== "undefined" && _fp && _fp.F && typeof playerTechRole === "function" && typeof relayOnline === "function" && typeof facilityRelayAt === "function") {
        const role = playerTechRole(), k = role && role.kit && role.kit.grove;
        if (k) for (const R of (_fp.F.relays || [])) { if (!relayOnline(R.id)) continue; const s = facilityRelayAt(R.id); if (s) out.push({ x: s.x, y: s.y, r: k.radius }); }
    }
    for (const b of healBays()) out.push({ x: b.x, y: b.y, r: HEAL_BAY.spot });   // (THE HEALING BAY, below)
    if (typeof followers !== "undefined" && typeof ELEMENT_MEND !== "undefined") for (const m of followers) if (m && !m.dead && m.team === "green" && m.element === "blossom" && !m.returningToCrystal) out.push({ x: m.x, y: m.y, r: ELEMENT_MEND.radius, by: m });
    return out;
}
// the nearest spot for `a`: in its room (its place, for the Nest or a domain), within FOLLOWER_HEAL.reach; null when none
function _healSpotFor(a) {
    const roomOf = (x, y) => { const r = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(x, y) : null; return r && typeof partyPlaceOf === "function" ? partyPlaceOf(r) : r; };
    const here = roomOf(a.x, a.y); let best = null, bd = FOLLOWER_HEAL.reach;
    for (const s of followerHealSpots()) { if (s.by === a) continue; const d = Math.hypot(s.x - a.x, s.y - a.y); if (d > bd) continue; if (here && roomOf(s.x, s.y) !== here) continue; bd = d; best = s; }
    return best;
}
// each frame its enemy is known (updateRTSNPC's follow branch): true when this frame is taken (walking to a spot, or healing in one)
function followerSeekHeal(actor, foe) {
    if (!_tacticOk(actor) || actor.playStyle === "aggressive" || !(actor.maxHealth > 0)) { actor._healSeek = null; return false; }
    const f0 = typeof frame !== "undefined" ? frame : 0, H = FOLLOWER_HEAL, k = actor.health / actor.maxHealth;
    if (!actor._healSeek) { if (k >= H.start) return false; actor._healSeek = { at: -1e9, spot: null }; }
    const S = actor._healSeek;
    if (k >= H.stop) { actor._healSeek = null; return false; }   // (mostly healed: back to the fight)
    if (f0 - S.at >= H.every) { S.at = f0; const was = !!S.spot; S.spot = _healSpotFor(actor); if (S.spot && !was && typeof _evoSay === "function") _evoSay(actor, "TO HEAL", H.col); }
    const sp = S.spot;
    if (!sp) { if (k >= H.start) actor._healSeek = null; return false; }   // (no spot near: it fights on; it looks again while it is still hurt)
    const at = sp.by ? [sp.by.x, sp.by.y] : [sp.x, sp.y], dx = at[0] - actor.x, dy = at[1] - actor.y, d = Math.hypot(dx, dy);
    actor._shotWind = 0; actor._shotTarget = null;
    if (d > sp.r * H.inside) {   // (on its way: round the walls)
        const x0 = actor.x, y0 = actor.y; _walkStep(actor, dx, dy, d);
        if (Math.hypot(actor.x - x0, actor.y - y0) < 1e-4 && d <= sp.r) return false;   // (held at a rock's edge, already in its reach: it fights from there)
        return true;
    }
    if (foe && !foe.dead) { const ex = foe.x - actor.x, ey = foe.y - actor.y, L = Math.hypot(ex, ey); if (L > 1e-6) { actor.dirX = ex / L; actor.dirY = ey / L; } }
    return true;   // (in it: it holds still while it mends)
}

// THE HEALING BAY (build 2026-11-17jo; the owner, 2026-12-11: "the charging station in the middle of the map, the hexagon map, should be redesigned a little bit, and it should be a healing bay";
// asked: "Stand it to heal, remove the gun or recharge aspect", "Your squad", "Healing only"; its look, of three drafts: "Mend halo", design/props/models/healbay.js). The hexagon ground floor's
// (?hexfloor): seven hexes of the floor in the charging station's place (design/maps/hex-ground-floor/furnishing.py), walked on but for its pylon (js/facility.js FAC_WALK_ON). No station, no tap.
//  - STANDING ON IT: every HEAL_BAY.every frames, a follower of yours (your squad; a clone of yours too) standing on any of its seven hexes heals HEAL_BAY.share of its max health (healUnit:
//    a green "+n" over it). You, the cube, do not. Not while a card battle is on (the battle has its own healing).
//  - IT WALKS THERE ON ITS OWN: out of a fight (no enemy it has seen), a follower of yours that is hurt, while it and you are both within HEAL_BAY.reach tiles of the bay, walks onto a hex of the
//    bay's ring (its own, by its place among yours: HEAL_BAY.ring) and stands there until it is whole; then it follows you as before. One that is posted to a room keeps to its round.
//  - IN A FIGHT in real time the bay is one of the healing spots (followerHealSpots above: a follower that is not RECKLESS goes under half and leaves at 80%, COMBAT.md §10).
// The share, the beat, the reach and the spot's size: the agent's (provisional; docs/OPEN-QUESTIONS.md).
const HEAL_BAY = { share: 0.1, every: 60, reach: 10, spot: 1.5, ring: [[0.5, 0.866], [-0.5, 0.866], [1, 0], [-1, 0], [0.5, -0.866], [-0.5, -0.866]] };   // (ring: the hexes round the middle, the camera's side first)
function healBays() {   // the bays in the map: [{ s: its solid, x, y: its middle hex }], kept for the map they were read from
    const F = typeof _fp !== "undefined" && _fp ? _fp.F : null; if (!F || !F.solids) return [];
    if (F._healBays) return F._healBays;
    const out = F.solids.filter(s => s.kind === "healbay" && s.bb && s.poly).map(s => ({ s, x: (s.bb[0] + s.bb[2]) / 2, y: (s.bb[1] + s.bb[3]) / 2 }));
    Object.defineProperty(F, "_healBays", { value: out, enumerable: false, writable: true }); return out;
}
function healBayAt(x, y) { for (const b of healBays()) if (!b.s.open && x >= b.s.bb[0] && x <= b.s.bb[2] && y >= b.s.bb[1] && y <= b.s.bb[3] && facilityPointInPoly(x, y, b.s.poly)) return b; return null; }   // the bay whose seven hexes (x, y) is on
// the 2D game's draw depth of a body standing on a bay: after the bay (drawn whole, js/facilityplay.js FP_WALK_DEPTH), in the order of x + y among those on it; null for one that is not on one
function healBayDepth(o) { if (!o || !Number.isFinite(o.x)) return null; const b = healBayAt(o.x, o.y); return b && typeof FP_WALK_DEPTH !== "undefined" ? b.x + b.y + FP_WALK_DEPTH + 0.01 + (o.x + o.y - b.x - b.y + 3) * 1e-3 : null; }
function _healBayMine(a) { return !!a && !a.dead && a.team === "green" && a.maxHealth > 0 && a !== (typeof player !== "undefined" ? player : null); }
function healBayTick() {
    const f0 = typeof frame !== "undefined" ? frame : 0; if (f0 % HEAL_BAY.every || typeof followers === "undefined" || !healBays().length) return;
    if (typeof cardBattleActive === "function" && cardBattleActive()) return;
    for (const a of followers) if (_healBayMine(a) && a.health < a.maxHealth && healBayAt(a.x, a.y) && typeof healUnit === "function") healUnit(a, a.maxHealth * HEAL_BAY.share, "healbay");
}
// where a hurt follower of yours goes, out of a fight (followPlayer below): its hex of the nearest bay's ring, or null to follow you as before
function healBaySpot(a) {
    if (!_healBayMine(a) || !(a.health < a.maxHealth) || a.post || (a._nearestEnemy && !a._nearestEnemy.dead) || typeof player === "undefined" || !player) return null;
    if (typeof cardBattleActive === "function" && cardBattleActive()) return null;
    let best = null, bd = HEAL_BAY.reach;
    for (const b of healBays()) { const d = Math.hypot(b.x - a.x, b.y - a.y); if (d <= bd && Math.hypot(b.x - player.x, b.y - player.y) <= HEAL_BAY.reach) { bd = d; best = b; } }
    if (!best) return null;
    const mine = followers.filter(_healBayMine), k = Math.max(0, mine.indexOf(a)) % HEAL_BAY.ring.length, o = HEAL_BAY.ring[k];
    return [best.x + o[0], best.y + o[1]];
}

function updateRTSNPC(actor) {
    if (actor.spawnProtection===undefined) actor.spawnProtection=0;
    if (actor.dead) return;
    if (actor.spawnProtection>0) { actor.spawnProtection--; }
    if (actor.hitFlash>0) actor.hitFlash--;
    if (actor.isFollower && (actor._altWind > 0 || (typeof capacitorRooted === "function" && capacitorRooted(actor)))) return;   // WINDING UP its chosen alternate (js/evolution.js altTick): it stands still and does nothing else until the move goes off; a Static Orb storing CAPACITOR DISCHARGE's charges stands still too (capacitorRooted)
    if (actor.isFollower && actor._shotWind > 0) {   // a MAGE WINDING UP its shot (MAGE_SHOT_WINDUP above): rooted, then the shot goes off
        if (actor.retreatUntil > (typeof frame !== "undefined" ? frame : 0)) { actor._shotWind = 0; actor._shotTarget = null; }   // (a retreat cancels it)
        else { if (--actor._shotWind <= 0) _mageShotFire(actor); return; }
    }
    if (actor.curled > 0) return;   // CURLED UP (a roly-poly clone, js/rolypoly.js): in its wheel it does nothing until its timer is out
    if (actor.isFollower && actor._blockUntil > 0 && _blockTick(actor)) return;   // BLOCKING (followerTactic above): rooted, half damage, nothing else till its time is out
    if (actor.asleep > 0) return;   // ASLEEP (the Sleeping Potion's original takes your followers and clones too: js/combat.js applySleep): it does nothing until the sleep's timer, which updateStatusEffects runs down, is out
    if (actor.isClone && typeof cloneTick === "function" && cloneTick(actor)) return;   // a clone's special and its abdomen shot (js/clone.js): a special that is winding up or under way has the step
    if (actor.isFollower && actor.state === "attack") {
        actor.attackAnim = (actor.attackAnim||0) + 0.18;
        if (actor.attackAnim >= Math.PI) { actor.attackAnim = 0; actor.state = "idle"; }
    }

    if (actor.combatTrait) { const t=COMBAT_TRAITS[actor.combatTrait]; if(t&&t.onUpdate) t.onUpdate(actor); }
    if (actor.naturalTrait){ const t=NATURAL_TRAITS[actor.naturalTrait]; if(t&&t.onUpdate) t.onUpdate(actor); }
    if (!COMBAT_TRAITS[actor.combatTrait] && actor.damageMultiplier) actor.damageMultiplier = 1;   // (what a trait that is gone had set: js/traits.js, build 2026-11-14f)
    if (!NATURAL_TRAITS[actor.naturalTrait] && (actor.preferGroup || actor.wanderRadius)) { actor.preferGroup = false; actor.wanderRadius = 0; }


    // A HOLD is a standing move order (stance "hold" + job "move"). When the job is dropped (it was hurt below half and went to heal, its target tile went, a new order
    // replaced it) the stance used to stay "hold" with nothing to hold: the unit stood there for good, ignoring COME and the player. No post, no hold.
    if (actor.team==="green" && actor.stance==="hold" && !actor.job && !actor.post) actor.stance="follow";   // (a post, js/party.js, is a hold with no job: it holds a room)

    // return to crystal
    if (!actor.dead&&actor.team==="green"&&actor.returningToCrystal) {
        const dx=crystal.x-actor.x, dy=crystal.y-actor.y, dist=Math.sqrt(dx*dx+dy*dy);
        // REPORTED: "the recruits walk back to the crystal, not float back.
        // Their legs need to move." (_walkStep)
        if (dist>0.6) _walkStep(actor, dx, dy, dist);
        else {
            actor.returningToCrystal = false;
            actor.isFollower = true;
            // Assign identity at crystal if not yet assigned
            if (!actor.personality) {
                actor.personality = personalityForType(actor.wantType);   // (a re-roll asks for a type: js/helpers.js startFollowerReroll; a find is a draw)
                actor.wantType    = null;
                actor.stats       = applyPersonality(actor.personality);
                actor.role        = assignRole(actor.stats);
                actor.currentWill = actor.stats.will;
                actor.health      = actor.stats.hp;
                actor.maxHealth   = actor.stats.hp;
                actor.power       = actor.stats.attack;
                actor.moveSpeed   = NPC_TYPES["virus"].moveSpeed + (actor.stats.speed-10)*0.001;
                // The speed stat is the BASE: tickSlowSpeed pins moveSpeed to
                // baseMoveSpeed, which was captured while this was still a plain
                // virus, so the personality's speed did nothing.
                actor.baseMoveSpeed = actor.moveSpeed; actor.slowed = 0; actor.slowFactor = 1;
            }
            // Its LEVEL (js/levels.js recruitLevel): a little behind the arena's creatures.
            if (!Number.isFinite(actor.level) && typeof initFollowerLevel === "function") initFollowerLevel(actor, { level: recruitLevel() });
            // A follower that is made again keeps its element (js/helpers.js startFollowerReroll); one that is found or recruited takes an even draw of the six (its element in the world is stale and irrelevant).
            if (actor.keepElement) { actor.element = actor.keepElement; actor.keepElement = null; }
            else { const pool = [...unlockedElements].filter(e => e !== "none"); actor.element = pool[Math.floor(Math.random()*pool.length)] || "fire"; }
            actor.combatTrait = null; actor.naturalTrait = null;   // (the traits are gone: js/traits.js, build 2026-11-14f)
            actor.perk = null;   // (the perks are gone: js/traits.js, build 2026-11-14e)
            // Flash element color on arrival
            actor.convertFlash = 30;
            actor.isNeutralRecruit = false;
            followers.push(actor);
            if (!followerByElement[actor.element]) followerByElement[actor.element]=[];
            followerByElement[actor.element].push(actor);
            if (typeof partyAdmit === "function") partyAdmit(actor);   // (js/party.js)
        }
        return;
    }

    // A TECHNICIAN'S ABILITY directs this walk (js/techabilities.js): to the Kinetic Launcher (or the technician) that throws it, to a site its launcher is being set up at, to a broken section it drops through, to its spot behind its Photonic
    // Shield, to the rubble or the enemy its Thermite Drill is at, to where its Blight Spider leaves a pool
    if (typeof techStepWants === "function" && techStepWants(actor) && techStepOverride(actor)) return;

    // move / hold — guard position, attack nearby enemies
    if (actor.job&&actor.job.type==="move") {
        if (actor.health<actor.maxHealth*0.5) { actor.job=null; }
        else {
            let t=actor.job.target;
            if (!t) { actor.job=null; return; }
            // THE HEXES OUT OF A BATTLE (§2.85 of docs/CARD-BATTLES.md): a spot you sent it to or told it to hold (job.hex) is, in the 3D game, the middle of the nearest of the battle's hexes there
            // that is neither yours nor another of your squad's (js/formation.js hexTaken), worked out once; it walks onto that middle
            if (actor.job.hex && !actor.job.hexDone && typeof hexWalkOn === "function" && hexWalkOn() && typeof cardHexStand === "function") {
                actor.job.hexDone = true; const h = cardHexStand(t.x, t.y, 1.8, k => typeof hexTaken === "function" && hexTaken(actor, k));
                if (h) { t = actor.job.target = { x: h[0], y: h[1] }; actor.job.onHex = true; if (typeof hexClaim === "function") hexClaim(actor, h); }
            }
            actor._hexOwn = frame;   // (going to, or holding, a place of its own: js/formation.js hexSettle leaves it be)
            // Refresh nearby-enemy cache every 10 frames
            if (!actor._guardCacheFrame || frame-actor._guardCacheFrame>=10 || actor._guardEnemy?.dead) {
                // Only real enemies (isHostileTarget): a neutral recruit wandering
                // by is "not green" too, and a follower on a move order locked
                // onto one it could never hurt and stood there for good.
                actor._guardEnemy=null; let bd2=20.25; // 4.5²
                actors.forEach(a=>{ if(isHostileTarget(a)&&!(typeof bossPassive==="function"&&bossPassive(a))){const dx=a.x-actor.x,dy=a.y-actor.y,d2=dx*dx+dy*dy;if(d2<bd2){bd2=d2;actor._guardEnemy=a;}} });   // (nor a boss asleep or calm in its lair: js/bosses.js)
                actor._guardCacheFrame=frame;
            }
            const enemy=actor._guardEnemy&&!actor._guardEnemy.dead?actor._guardEnemy:null;
            if (enemy && actor.isClone && typeof cloneFight === "function") { cloneFight(actor, enemy); return; }   // a clone bites as its species does (js/clone.js)
            if (actor.isClone && typeof cloneCalm === "function") cloneCalm(actor);
            if (enemy) {
                // Engage enemy — move toward it and attack
                const ed=Math.hypot(enemy.x-actor.x,enemy.y-actor.y);
                if (ed>0.8) { actor.x+=(enemy.x-actor.x)/ed*actor.moveSpeed; actor.y+=(enemy.y-actor.y)/ed*actor.moveSpeed; }
                followerAttack(actor,enemy);
            } else {
                // No threat — hold position
                const dx=t.x-actor.x, dy=t.y-actor.y, dist=Math.sqrt(dx*dx+dy*dy);
                if (actor.job.onHex) { if (dist <= actor.moveSpeed) { actor.x = t.x; actor.y = t.y; } else _walkStep(actor, dx, dy, dist); }   // (onto the hex's middle)
                else if (dist>0.6) _walkStep(actor, dx, dy, dist);
            }
            return;
        }
    }

    // attack job
    if (actor.job&&actor.job.type==="attack") {
        const enemy=actor.job.target;
        if (!enemy||enemy.dead) { actor.job=null; actor.firstStrikeUsed=false; return; }
        const dx=enemy.x-actor.x, dy=enemy.y-actor.y, dist=Math.sqrt(dx*dx+dy*dy);
        // At its ordinary speed. This moved dx*moveSpeed — a share of the
        // DISTANCE every frame, so a follower circled onto a bug across the map
        // started out at twenty times its pace and slowed as it closed in.
        // REPORTED: "they should not sprint from across the map ... they
        // should follow the regular rules of speed."
        if (dist>0.8) { actor.x+=dx/dist*actor.moveSpeed; actor.y+=dy/dist*actor.moveSpeed; }
        else {
            let dmg=actor.power*0.3;
            if (actor.damageMultiplier) dmg*=actor.damageMultiplier;
            applyDamage(enemy,dmg,actor,null,false,false,DMG_HIT_MAIN);   // (its main attack: js/damage.js)
            if (actor.perk) { const pk=PERKS[actor.perk]; if(pk&&pk.onDealDamage) pk.onDealDamage(actor,dmg); }
            if (enemy.health<=0) { enemy.dead=true; actor.job=null; actor.firstStrikeUsed=false; }
        }
        return;
    }

    // healing (the state the roster shows; it mends as it follows)
    if (!actor.isHealing&&actor.health<actor.maxHealth*0.5) actor.isHealing=true;
    if ( actor.isHealing&&actor.health>=actor.maxHealth*0.95) actor.isHealing=false;

    // ── WALK CYCLE + DIRECTION (before role returns) ──
    // THE WAY IT FACES (the owner, 2026-11-14: "the movement of the followers looks glitched when they flip back and forth with their direction"): the way it went since its last step, as before,
    // but not while it is thrown (a knock-back: it flies back still facing what threw it, where it turned to face the throw and back), nor for a jostle smaller than NPC_FACE.step of its own step
    // (the squad's spacing pushing two apart); and a follower within NPC_FACE.foe tiles of the edge of what it fights faces it, standing or stepping, so it does not swing away and back as it
    // is nudged, steps round it or backs off. (The diagnostics: a brawler thrown by SHOCK RING turned to the throw, then back as it walked in.)
    const dxM=actor.x-(actor.lastX??actor.x), dyM=actor.y-(actor.lastY??actor.y);
    if (Math.abs(dxM)>0.001||Math.abs(dyM)>0.001) actor.walkCycle+=0.25;
    if (!(Math.abs(actor.kbVX || 0) + Math.abs(actor.kbVY || 0) > 0.002)) {
        const T = actor.isFollower && !actor.isClone ? actor._nearestEnemy : null, tD = T && !T.dead && Number.isFinite(T.x) ? Math.hypot(T.x - actor.x, T.y - actor.y) : Infinity, dlen = Math.hypot(dxM, dyM);
        if (T && tD > 1e-6 && tD - (T.bodyR || 0) < NPC_FACE.foe) { actor.dirX = (T.x - actor.x) / tD; actor.dirY = (T.y - actor.y) / tD; }
        else if (dlen > 0.001 && dlen >= (actor.moveSpeed || 0.02) * NPC_FACE.step) { actor.dirX = dxM / dlen; actor.dirY = dyM / dlen; }
    }
    actor.lastX=actor.x; actor.lastY=actor.y;

    // ── ROLE-DRIVEN MOVEMENT ──────────────────────────────
    if (actor.team==="green" && ((actor.stance||"follow")==="follow" || actor.post)) {

        // A HYBRID moves like a brawler (it had no branch at all, so the strongest
        // recruits fell through to a passive follow); followerAttack still reads
        // actor.role, which is what lets it reach for specials more freely.
        const role = (actor.role === "hybrid" ? "brawler" : actor.role) || "brawler";

        // Find nearest enemy — cache result for 8 frames to avoid per-frame full scan.
        // Followers ignore wandering (un-provoked) predators; only engage hostile ones.
        // AN ATTACK ORDER (the enemy card, js/mixtool.js): a unit sent at one creature goes for THAT one, whatever is nearer and whether it is calm or not, and chases it however far it is (up to the leash).
        const _ord = attackOrderTarget(actor);
        if (_ord) { actor._nearestEnemy = _ord; actor._enemyCacheFrame = frame; }
        else if (!actor._enemyCacheFrame || frame - actor._enemyCacheFrame >= 8 ||
            actor._nearestEnemy?.dead) {
            actor._nearestEnemy = null;
            let nearestEnemyDist = Infinity;
            const _inReach = [];
            // THE BATTLE CONTROLS (js/mixtool.js): a unit told to RETREAT sees no enemy until its time is up, and with a FOCUS set it goes for that class of enemy first.
            const _retreating = actor.retreatUntil > frame, _focus = typeof battleFocus !== "undefined" ? battleFocus : null;
            let _focusBest = null, _focusD = Infinity;
            const _room = actor.post || null;   // a POSTED follower (js/party.js) fights what is in its room, and nothing outside it
            if (!_retreating) actors.forEach(a => {
                if (((a instanceof Predator && a.team !== "green" && !a.isClone) || (typeof isRivalFollower === "function" && isRivalFollower(a))) && !a.dead && !a.untargetable) {   // (and a robot's form: js/circuit.js)
                    // Skip predators that are wandering and haven't been provoked
                    if (a.state === "wander" && !a.provoked) return;
                    if (typeof cardBattleMayTarget === "function" && !cardBattleMayTarget(a, actor)) return;   // CARD BATTLES: in a battle, only the creatures in it (js/cardbattle.js)
                    if (_room && (typeof partyPlaceOf === "function" ? partyPlaceOf(partyRoomAt(a.x, a.y)) : partyRoomAt(a.x, a.y)) !== _room) return;   // (its place: the Nest or a domain is all one, build 2026-11-12o)
                    const dx=a.x-actor.x, dy=a.y-actor.y, d=Math.sqrt(dx*dx+dy*dy);
                    if (d < nearestEnemyDist) { nearestEnemyDist=d; actor._nearestEnemy=a; }
                    if (d < 6) _inReach.push(a);
                    if (_focus && a.className === _focus && d < _focusD) { _focusD = d; _focusBest = a; }
                }
            });
            // OPPORTUNISTIC picks the weakest enemy in reach instead of the nearest.
            const _ct = actor.combatTrait && COMBAT_TRAITS[actor.combatTrait];
            if (_ct && _ct.onTargetSelect && _inReach.length) {
                actor._nearestEnemy = _ct.onTargetSelect(actor, _inReach) || actor._nearestEnemy;
            }
            // the FOCUS wins over a trait's pick (OPPORTUNISTIC chose the weakest in reach, which was whichever class it happened to be)
            if (_focusBest && _focusD < BATTLE_FOCUS_REACH) actor._nearestEnemy = _focusBest;
            actor._enemyCacheFrame = frame;
        }
        const nearestEnemy = actor._nearestEnemy;
        const nearestEnemyDist = nearestEnemy
            ? Math.hypot(nearestEnemy.x - actor.x, nearestEnemy.y - actor.y) : Infinity;
        if (actor.isFollower && !_ord && followerSeekHeal(actor, nearestEnemy)) { actor._hexOwn = frame; return; }   // SEEKING HEALING (above): hurt and not RECKLESS, to the nearest healing spot in its room
        if (actor.isFollower && !_ord && followerTactic(actor, nearestEnemy, nearestEnemyDist)) { actor._hexOwn = frame; return; }   // BLOCK AND STEP BACK by play style (above): a TANK blocks, a CAUTIOUS one steps back (an attack order wins)
        const _reach = _ord ? 1e3 : (typeof playReach === "function" ? playReach(actor) : 1);   // PLAY STYLE scales how far a unit goes after an enemy (js/commandcenter.js); one sent at a creature goes the whole way

        // ── BRAWLER: chase nearest enemy aggressively, stand and strike when in range ──
        if (role === "brawler") {
            if (actor.isClone && typeof cloneFight === "function") {   // a clone: its species' bite, in two beats (js/clone.js), else it walks with you
                if (nearestEnemy && nearestEnemyDist < 6 * _reach) cloneFight(actor, nearestEnemy);
                else { if (typeof cloneCalm === "function") cloneCalm(actor); followPlayer(actor); }
                return;
            }
            if (nearestEnemy && nearestEnemyDist < 6 * _reach) {
                const dx=nearestEnemy.x-actor.x, dy=nearestEnemy.y-actor.y;
                // Floored: standing exactly on the target makes dist 0, and a
                // step that divides by it is NaN, and a NaN position never
                // recovers — see the net in updateNPC.
                const dist=Math.max(NPC_MIN_DIST, Math.sqrt(dx*dx+dy*dy));
                if (typeof cardAttackTry === "function" && cardAttackTry(actor, nearestEnemy)) return;   // its card attack, when set and ready (cardAttackTry; SEARED CHARGE reaches 3 tiles)
                if (dist > Math.max(1.4, (nearestEnemy.bodyR || 0) + 0.2)) {   // (a huge body, bodyR: it strikes at its edge, as js/bosses.js means and the technician already does: THE ANT QUEEN's 1.2 makes 1.4 as before; VOLTWYRM's 1.8 makes 2.0, where 1.4 stood it in the middle of its body, the squad packed at its centre and jostling: build 2026-11-14s)
                    // Approach
                    actor.x+=(dx/dist)*actor.moveSpeed;
                    actor.y+=(dy/dist)*actor.moveSpeed;
                } else {
                    // In strike range: it stands where it is and strikes (the owner, 2026-11-11: going round the enemy is "very hectic for reading a battlefield"; until build
                    // 2026-11-11k it circled the target at 0.8 × its speed). Several on one enemy are kept apart by the separation pass (js/game.js, FOLLOWER_SEP).
                    followerAttack(actor, nearestEnemy);
                }
            } else {
                // No nearby enemy — follow player (a posted follower walks its room's round instead: js/party.js)
                if (actor.post) partyPatrol(actor); else followPlayer(actor);
            }
            return;
        }

        // ── SNIPER: maintain preferred distance, fire ranged projectiles ──
        if (role === "sniper") {
            const SNIPER_PREFERRED = 4.0;
            const SNIPER_MIN       = 2.5;
            const _cbStand = typeof cardBattleStands === "function" && cardBattleStands(actor);   // CARD BATTLES: its card's turn, from its square: it shoots from there, near or far, never backing off or walking in (js/cardbattle.js)

            if (nearestEnemy && (nearestEnemyDist < 10 * _reach || _cbStand)) {
                const dx=nearestEnemy.x-actor.x, dy=nearestEnemy.y-actor.y;
                // Floored for the same reason as the brawler's distance: the
                // back-off below runs for every dist under SNIPER_MIN, zero
                // included.
                const dist=Math.max(NPC_MIN_DIST, Math.sqrt(dx*dx+dy*dy));
                // SIGHT (Milestone Two: a wall or a tall object stops its shot, docs/COMBAT.md): an enemy it cannot see it walks toward, as one too far off, until it can; the navigation layer
                // takes that step round the wall (js/facilityplay.js facilityReroute). It fires only at one it sees (cover it sees over may still stop the shot).
                const seen = typeof facilitySeesFrom !== "function" || facilitySeesFrom(actor.x, actor.y, nearestEnemy.x, nearestEnemy.y);
                if (typeof cardAttackTry === "function" && cardAttackTry(actor, nearestEnemy)) return;   // its card attack, when set and ready (cardAttackTry)
                const _close = typeof followerAltCloseReach === "function" ? followerAltCloseReach(actor) : 0;   // locked on a close move (BASH, build 2026-11-07ss): it walks in to use it, as a Brawler does (js/moves.js)
                if (_close > 0) { if (!seen || dist > _close - 0.3) { actor.x += (dx/dist)*actor.moveSpeed*0.8; actor.y += (dy/dist)*actor.moveSpeed*0.8; } return; }

                // THE FORMATION (js/formation.js, build 2026-11-10b; the owner: "Fight from their places"): a Mage with its place behind you shoots from there, at an enemy it can see within
                // FORMATION.mageRange; it moves only to see one (as before), keeps its place when one is farther, and goes back to it between shots. One sent at a creature fights as before.
                const _fmSpot = !_ord && !_cbStand && typeof formationSpot === "function" ? formationSpot(actor) : null, _range = _fmSpot ? FORMATION.mageRange : SNIPER_PREFERRED;
                if (seen && dist < SNIPER_MIN && !_cbStand) {
                    actor.x-=(dx/dist)*actor.moveSpeed*1.2;
                    actor.y-=(dy/dist)*actor.moveSpeed*1.2;
                } else if (_fmSpot && seen && dist > _range) {
                    followPlayer(actor);   // (beyond its reach: it keeps its place, and the Brawlers meet it)
                } else if ((!seen || dist > _range) && !_cbStand) {
                    const _sp = _ord && dist > SNIPER_PREFERRED + 2 ? 1 : 0.6;   // (a creature it was sent at, far off: at its full pace)
                    actor.x+=(dx/dist)*actor.moveSpeed*_sp;
                    actor.y+=(dy/dist)*actor.moveSpeed*_sp;
                } else if (seen) {
                    // In sweet spot — fire ranged projectile
                    if (!actor.attackCooldown) actor.attackCooldown = 0;
                    if ((typeof cardAttackHolds === "function" && cardAttackHolds(actor)) || (typeof followerAltLocked === "function" && followerAltLocked(actor))) { /* a card attack set, or locked on its chosen alternate (js/moves.js): no shot */ }
                    else if (actor.attackCooldown <= 0) {
                        actor._shotTarget = nearestEnemy; actor._shotWind = actor._shotWind0 = Math.max(1, followerRest(actor, MAGE_SHOT_WINDUP));   // (the shot winds up first, rooted, then _mageShotFire sends it and sets the rest; attack speed shortens the wind-up as it does the rest)
                    } else {
                        actor.attackCooldown--;
                        if (_fmSpot) followPlayer(actor);   // (between shots, back to its place behind you)
                    }
                }
            } else {
                if (actor.post) partyPatrol(actor);   // (posted: its room's round, js/party.js)
                else followPlayer(actor);   // the route round the walls, not a straight line (js/facilityplay.js)
            }
            return;
        }

        // ── CAMPER (the technician): follows the squad like the others and engages at short range only ──
        if (role === "camper") {
            const CAMPER_ENGAGE_RADIUS = 4;
            if (nearestEnemy && nearestEnemyDist < CAMPER_ENGAGE_RADIUS * _reach) {
                if (typeof burrowStrikeTry === "function" && burrowStrikeTry(actor, nearestEnemy)) return;
                if (typeof cardAttackTry === "function" && cardAttackTry(actor, nearestEnemy)) return;   // its card attack, when set and ready (cardAttackTry)   // the THERMITE BURROWER's hit is BURROW STRIKE, from under the floor (js/combat.js); every other technician's is the plain hit below
                // Enemy close enough — engage
                const dx=nearestEnemy.x-actor.x, dy=nearestEnemy.y-actor.y;
                const dist=Math.sqrt(dx*dx+dy*dy);
                // ON THE HEXES (docs/CARD-BATTLES.md §2.85; the owner, 2026-11-28, of Technicians fighting up close off the hexes: "Let them operate"): in the 3D game, out of your card battles, it
                // strikes from the hex next to its enemy, HEX_SETTLE.techReach (1.4, a Brawler's reach), and steps onto that hex's middle (js/formation.js hexSettle); else from 0.8 as before
                const _hexed = typeof hexWalkOn === "function" && hexWalkOn() && typeof HEX_SETTLE !== "undefined" && !(typeof cardBattleActive === "function" && cardBattleActive() && typeof partyIsMember === "function" && partyIsMember(actor));
                if (dist > Math.max(_hexed ? HEX_SETTLE.techReach : 0.8, (nearestEnemy.bodyR || 0) + 0.2)) {   // (a huge body, THE ANT QUEEN's, bodyR: it stops at her edge, not in her middle: js/bosses.js; a brawler's 1.4 is her edge already)
                    actor.x+=(dx/dist)*actor.moveSpeed*0.8;
                    actor.y+=(dy/dist)*actor.moveSpeed*0.8;
                } else {
                    followerAttack(actor, nearestEnemy);
                }
            } else {
                if (actor.post) partyPatrol(actor); else followPlayer(actor);
            }
            return;
        }

        // Fallback — plain follow
        followPlayer(actor);
        return;
    }

    if (actor.isRival && typeof circuitRivalAct === "function" && circuitRivalAct(actor)) return;   // A ROBOT'S FORM (js/circuit.js): its everyday attack in its turn of a card battle, else it stands

    // idle wander
    if (actor.moveCooldown>0) { actor.moveCooldown--; return; }
    const dirs=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
    const d=dirs[Math.floor(Math.random()*dirs.length)];
    actor.x+=(actor.x+d.x-actor.x)*actor.moveSpeed;
    actor.y+=(actor.y+d.y-actor.y)*actor.moveSpeed;
    actor.moveCooldown=60;
}

// The creature a unit was sent at (the enemy card, js/mixtool.js), or null; the order ends here when it is dead, its time is up, it is too far from the player or the unit was told to RETREAT.
function attackOrderTarget(actor) {
    const o = actor.attackOrder; if (!o) return null;
    const t = o.target;
    if (!t || t.dead || t.team === "green" || t.untargetable || frame > o.until || actor.retreatUntil > frame || Math.hypot(t.x - player.x, t.y - player.y) > BATTLE_ATTACK_LEASH) { actor.attackOrder = null; return null; }
    return t;
}

// Following the player with the NATURAL traits applied:
//   LONE WOLF  keeps its distance (onIdle sets wanderRadius, read as the stop range)
//   EMPATHETIC leans toward its nearest allies — the point it walks to is half
//              60% of the way from the player to the centre of the allies around it
// Both used to be defined and never read, so the traits did nothing.
const EMPATHETIC_RANGE = 5;
function followPlayer(actor) {
    actor._hexOwn = typeof frame !== "undefined" ? frame : 0;   // (following you: its place is its own, js/formation.js; hexSettle leaves it be)
    const nt = actor.naturalTrait && NATURAL_TRAITS[actor.naturalTrait];
    if (nt && nt.onIdle) nt.onIdle(actor);
    let tx = player.x, ty = player.y, stop = actor.wanderRadius || FOLLOW_STOP;
    // THE HEALING BAY (healBaySpot above): hurt, with the bay near, it goes to its hex of the bay's ring and stands there till it is whole
    const bay = healBaySpot(actor); if (bay) { tx = bay[0]; ty = bay[1]; stop = 0.04; }
    // THE FORMATION (js/formation.js, build 2026-11-10b): its place round you, not just near you. Its trait nudges the place: a LONE WOLF's is FORMATION.loneWolf tiles farther out (where that is
    // floor you can see), an EMPATHETIC one's FORMATION.empathetic of the way nearer you, the squad's middle.
    const spot = !bay && typeof formationSpot === "function" ? formationSpot(actor) : null;
    if (spot) {
        tx = spot[0]; ty = spot[1]; stop = spot.hex ? 1e-6 : FORMATION.stop;   // (a hex's middle, its nudge in it already, is walked onto: js/formation.js _fmHex, §2.85)
        const ox = tx - player.x, oy = ty - player.y, L = Math.hypot(ox, oy);
        if (!spot.hex && actor.wanderRadius && L > 1e-6) { const wx = tx + ox / L * FORMATION.loneWolf, wy = ty + oy / L * FORMATION.loneWolf; if (facilityFloorAt(wx, wy) && facilityLosFrom(player.x, player.y, wx, wy)) { tx = wx; ty = wy; } }
        else if (!spot.hex && actor.preferGroup) { tx = player.x + ox * (1 - FORMATION.empathetic); ty = player.y + oy * (1 - FORMATION.empathetic); }
    }
    const baseX = tx, baseY = ty;
    if (actor.preferGroup && !spot && !bay) {
        let sx = 0, sy = 0, n = 0;
        for (const o of followers) {
            if (o === actor || o.dead || !o.isFollower) continue;
            if (Math.hypot(o.x - actor.x, o.y - actor.y) <= EMPATHETIC_RANGE) { sx += o.x; sy += o.y; n++; }
        }
        if (n > 0) { tx = tx * 0.4 + (sx / n) * 0.6; ty = ty * 0.4 + (sy / n) * 0.6; }
        // Leaning toward the group must not pick a spot behind a wall (inside the lab, say), so a lean only counts where you can see it from where you stand, and only once it is near you.
        if (!facilityLosFrom(player.x, player.y, tx, ty) || Math.hypot(player.x - actor.x, player.y - actor.y) > 8) { tx = baseX; ty = baseY; }   // (and a lean only counts when it is already close: a far group otherwise sits together and never comes to you)
    }
    // A follower on another stretch of floor than you (you are in an interior) walks to the doorway that comes out beside you and goes through it (js/facilityportals.js)
    if (actor._fpPortalGoal && typeof facilityPortalGoal === "function") { const g = facilityPortalGoal(actor); if (g) { tx = g.x; ty = g.y; stop = 0.04; } }
    // A wall between you and a follower means it is NOT near you however close it measures, so it keeps walking the route until it can see you.
    { const w = facilitySteer(actor, tx, ty), d0 = Math.hypot(tx - actor.x, ty - actor.y), seen = !actor._fpPath; if (!seen) { tx = w[0]; ty = w[1]; stop = 0.04; } else if (d0 > stop) { tx = w[0]; ty = w[1]; } }
    const dx = tx - actor.x, dy = ty - actor.y, dist = Math.hypot(dx, dy);
    if (dist > stop) { const s = Math.min(actor.moveSpeed, dist); actor.x += (dx / dist) * s; actor.y += (dy / dist) * s; }   // (no step past where it is going: onto a hex's middle, not round it)
}

// A step of a follower's mind, with two card attacks' marks (cardAttackTry): WRAITHFIRE's ghost moves itself (wraithfireTick), and a VOLTAGE FIELD's mark makes it faster for this step
function updateNPC(actor) {
    if (typeof cardBattleHolds === "function" && cardBattleHolds(actor)) return;   // CARD BATTLES' turns: everyone in the battle but the one whose turn it is holds still (js/cardbattle.js)
    if (actor && actor._ctShow && typeof circuitTutorialHolds === "function" && circuitTutorialHolds(actor)) return;   // THE CIRCUIT'S TUTORIAL: a creature on show moves by its hop alone (js/circuittutorial.js)
    if (actor && actor._wraith && typeof wraithfireTick === "function") { wraithfireTick(actor); return; }
    const v = actor && actor._voltUntil > (typeof frame !== "undefined" ? frame : 0) ? actor._voltMove || 1 : 1, x0 = actor ? actor.x : 0, y0 = actor ? actor.y : 0;
    if (v === 1) _updateNPCStep(actor);
    else { const s0 = actor.moveSpeed; actor.moveSpeed = s0 * v; try { _updateNPCStep(actor); } finally { actor.moveSpeed = s0; } }
    if (typeof hexSettle === "function") hexSettle(actor, x0, y0);   // THE HEXES OUT OF A BATTLE: a follower left standing steps onto a hex's middle (js/formation.js)
}
function _updateNPCStep(actor) {
    if (actor._flight && typeof techFlightStep === "function" && techFlightStep(actor)) return;   // thrown by a Kinetic Launcher: in the air, nothing else moves it and no wall stops it (js/techabilities.js)
    if (actor._pinball && typeof pinballStep === "function" && pinballStep(actor)) return;   // a PINBALL rolling (js/evolution.js): the roll moves it, and stops itself at a wall
    if (actor._burrow && typeof burrowStep === "function" && burrowStep(actor)) return;   // the Thermite Burrower's BURROW STRIKE under way (js/combat.js): its dive and its tunnel move it
    if (actor._consume && typeof consumeHoldStep === "function" && consumeHoldStep(actor)) return;   // SUNDEW digesting its CONSUME catch (js/elements.js): it stands still, its petals shut
    if (actor._fault && typeof techFaultStep === "function" && techFaultStep(actor)) return;   // its FAULTLINE under way (js/techabilities.js): it follows the drawn path under the floor
    const _fpx = actor.x, _fpy = actor.y;   // for the facility's walls (js/facilityplay.js)
    if (actor instanceof Predator && actor.team !== "green") {
        actor.update();
    } else {
        const _prevX = actor.x, _prevY = actor.y;
        if (actor.isRival && typeof sideAct === "function") sideAct("red", () => updateRTSNPC(actor));   // (A ROBOT'S FORM, js/circuit.js: everything it does, its shot's wind-up included, as the robots' side)
        else updateRTSNPC(actor);
        // THE NET. Every follower movement above divides by a distance, and
        // the guards are per-branch: a new one that forgets is a NaN that
        // sticks. Put the unit back where it was rather than let it keep a
        // coordinate that poisons every effect it spawns and every draw it is
        // part of (createRadialGradient throws on a non-finite value, which
        // takes the whole frame with it).
        if (!Number.isFinite(actor.x) || !Number.isFinite(actor.y)) {
            actor.x = Number.isFinite(_prevX) ? _prevX : (crystal ? crystal.x : 0);
            actor.y = Number.isFinite(_prevY) ? _prevY : (crystal ? crystal.y : 2);
        }
        // Tick walk cycle for clones based on actual movement
        if (actor.isClone) {
            const _moved = Math.hypot(actor.x - _prevX, actor.y - _prevY);
            if (_moved > 0.001) actor.walkCycle = (actor.walkCycle||0) + actor.moveSpeed * 40;
        }
    }
    { const _ix = actor.x, _iy = actor.y; facilityReroute(actor, _fpx, _fpy); facilityCatchUp(actor, _fpx, _fpy); facilityConstrain(actor, _fpx, _fpy); _fpUnstick(actor, _fpx, _fpy, Math.hypot(_ix - _fpx, _iy - _fpy)); if (actor._fpPortalGoal && typeof facilityPortalActorTick === "function") facilityPortalActorTick(actor); }   // route round the facility's walls (js/facilityplay.js); through a doorway it was walking to (js/facilityportals.js)
    if (typeof techShieldKeep === "function") techShieldKeep(actor, _fpx, _fpy);   // an enemy does not cross a Photonic Shield (js/techabilities.js)
}
