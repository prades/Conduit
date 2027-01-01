// ─────────────────────────────────────────────────────────
//  SLOWS, AND FACING
// ─────────────────────────────────────────────────────────
// (THE INSECT ABILITIES, the creatures' charge-up specials (LEAP, MANDIBLE FRENZY, CARAPACE SLAM, VENOM LANCE, BLADE FLURRY, the wild ants' CALL FOR BACKUP, LEAP STRIKE and GROUND SLAM),
//  stood here till 2026-12-11: removed with every creature, the owner: "Bugs and clones are gone in this new game. No predators"; docs/HEXAGON-SWITCH-PLAN.md. Kept in git history.)

// ── Slow plumbing ────────────────────────────────────────
// slowFactor was written in eight places across the codebase and read in none:
// nothing ever scaled movement by it, so every slow in the game — web shots,
// blinding dust, the ice moves — was purely cosmetic. Rather than edit ~35
// movement sites, the factor is applied to moveSpeed once per frame in
// updateStatusEffects (the pattern the electric EMP's speed boost used; that Ultimate is gone since build 2026-11-09b).
// Last writer wins on the factor, longest duration wins on the timer. Keeping
// "strongest wins" instead would be worse: a slow that is refreshed every few
// frames would latch a one-off 0% freeze for as long as it kept topping the
// timer up.
function applySlow(actor, frames, factor) {
    if (!actor || actor.dead) return;
    if (typeof cardBattleStatusOk === "function" && !cardBattleStatusOk(actor)) return;   // (a card's turn in a battle: none on an enemy of it off the card's shape, js/cardbattle.js)
    if (typeof gearReturn === "function" && gearReturn(actor, "slow", frames)) return;   // (RETURN TO SENDER, gear: js/gearpieces.js)
    const fresh = !(actor.slowed > 0);
    actor.slowFactor = Math.max(0, factor);
    actor.slowed     = Math.max(actor.slowed || 0, frames);
    if (fresh && typeof instinctStatus === "function") instinctStatus(actor, "slow");   // (INSTINCT: a harmful status on an enemy of a battle, js/cardbattle.js)
}

// Called for every actor from updateStatusEffects.
function tickSlowSpeed(actor) {
    // Capture a clean base the first time we see this actor moving. Guarded
    // against attack state, which parks moveSpeed at 0. A slow or haste already on it does not block the capture: moveSpeed is
    // only ever scaled HERE, from the base, so before there is a base it is
    // still the unscaled speed. Requiring "not slowed" meant a follower that
    // first moved while hasted never got a base, and so never went any faster.
    if (actor.baseMoveSpeed === undefined) {
        if (actor.state !== 'attack' && actor.moveSpeed > 0) actor.baseMoveSpeed = actor.moveSpeed;
        else return;
    }
    if (actor.state === 'attack') return;   // deliberately parked at 0
    const fd = actor.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[actor.evolved] : null;   // (a form's own pace: the ELECTRO SKINK is quick, js/evolution.js)
    const pace = (actor.paceMult > 0 ? actor.paceMult : 1) * (fd && fd.pace > 0 ? fd.pace : 1);   // a lasting pace of its own; 1 for everyone else
    if (actor.slowed > 0) {
        actor.moveSpeed = actor.baseMoveSpeed * Math.max(0, actor.slowFactor ?? 1) * pace;
    } else if (actor.slowFactor !== 1 || actor.moveSpeed !== actor.baseMoveSpeed * pace) {
        actor.slowFactor = 1;
        actor.moveSpeed  = actor.baseMoveSpeed * pace;
    }
}

// ── FACING ───────────────────────────────────────────────
// A unit must look at what it is hitting (a card battle's push, js/cardbattle.js).
//
// The body turns smoothly so it reads as the creature rotating in place; the
// head tracks at double that rate so the face locks on first.
function _faceHead(pred, angle, rate) {
    let diff = angle - (pred.headAngle || 0);
    while (diff >  Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    pred.headAngle = (pred.headAngle || 0) + diff * rate;
}

// Turning happens in ANGLE space, not by lerping the direction vector.
// Lerping cannot complete an exact 180° turn: the vector passes through (0,0)
// and renormalises straight back to where it started, so a predator with a
// follower directly behind it would spin its wheels forever without turning.
function _turnBody(pred, want, rate) {
    const c0 = Math.atan2(pred.dirY, pred.dirX), cur = Number.isFinite(c0) ? c0 : want;   // (one with no facing yet, a follower loaded from a save that has not walked: it starts facing the way wanted. Its facing was NaN, and an evolved form drawn with it went missing from the 3D view: 2026-12-13, a card battle on the stage)
    let diff = want - cur;
    while (diff >  Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const na = cur + diff * rate;
    pred.dirX = Math.cos(na);
    pred.dirY = Math.sin(na);
}

// rate 1 snaps instantly; the default eases round over a few frames.
function faceToward(pred, tx, ty, rate) {
    const dx = tx - pred.x, dy = ty - pred.y;
    if (!(Math.hypot(dx, dy) > 1e-6)) return;
    const r = rate === undefined ? 0.25 : rate;
    const want = Math.atan2(dy, dx);
    _turnBody(pred, want, r);
    _faceHead(pred, want, Math.min(1, r * 2));
}
