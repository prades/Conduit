// ─────────────────────────────────────────────────────────
//  THE MUTATOR'S LEVEL, AND THE BODIES OF THE FALLEN (docs/MUTATOR.md)
// ─────────────────────────────────────────────────────────
// THE MUTATOR KEEPS ITS CLASS WITHOUT ITS CLONE (the owner, 2026-12-11: "Bugs and clones are gone in this new game"; of the Mutator, "Keep, no clone"; docs/HEXAGON-SWITCH-PLAN.md): its serum, its
// laboratory and its class cards stay (js/serum.js, js/playercards.js). THE CLONE went, and with it what was its (kept in git history): the one primary clone grown at the Clone Bay, its UPGRADES bought
// with DNA (ARMOR PLATING, SERRATED ARMS, POUNCE, LONG REACH), its POUNCE, RELEASE and SALVAGE DNA, its waiting while you were another class, and the DNA splices themselves.
//   THE LEVEL      the Mutator's EXPERIMENTS raise it: every DNA it spent on biology was a point (`thresholds` are the points for levels 1, 2, 3...). With the DNA gone nothing raises it now: a game keeps
//                  the level it had (OPEN, docs/OPEN-QUESTIONS.md: what raises it, and the serum hood's craft that took DNA).
//   THE BODIES     a body on the floor, the Ice Mage's to preserve (js/specimen.js): a FOLLOWER THAT FALLS FOR GOOD leaves one (specimenFollowerFell). (The Mutator's fallen clone left one too.)
// Every number here is a knob, not a decision (docs/MUTATOR.md, "Tentative").
const MUTATOR = {
    body: { life: 0, near: 2.4, reach: 2.2 },              // a fallen follower's body: how long it lies (frames; 0 = until it is dealt with); how near (tiles) the player must be for its plate to say more than its name; how near to work on it (preserve)
    // THE MUTATOR'S LEVEL (the brief: "Higher Mutator levels increase the amount of serum generated automatically"; the Mutator "has a dedicated progression system built around biological experimentation").
    level: { thresholds: [0, 10, 25, 45, 70, 100, 140, 190, 250, 320] },
};
let mutatorXp = 0;   // the Mutator's experiment points (saved)
function mutatorLevel() { const T = MUTATOR.level.thresholds; let L = 1; for (let i = 1; i < T.length; i++) if (mutatorXp >= T[i]) L = i + 1; return L; }
function mutatorNextAt() { const T = MUTATOR.level.thresholds, L = mutatorLevel(); return L < T.length ? T[L] : null; }
function mutatorGainXp(n) {
    if (!(n > 0) || typeof playerClassKey === "undefined" || playerClassKey !== "mutator") return 0;
    const was = mutatorLevel(); mutatorXp += n; const now = mutatorLevel();
    if (now > was && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 150, text: "MUTATOR ▲ LEVEL " + now + " — THE LAB MAKES MORE SERUM", color: "#c06bff", life: 220, vy: -0.05, size: 16 });
    return now - was;
}
function _mxSay(text, col) { if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text, color: col || "#c06bff", life: 110, vy: -0.22, size: 13 }); }

function _mxFrame() { return typeof frame !== "undefined" ? frame : 0; }
// a tap on the floor (js/input.js), the gun put away (js/gunfire.js gunStow), a switch of class (js/classes.js): a walk to a fallen follower's body is called off (below)
function mutatorCancel() { if (typeof _bodyGoal !== "undefined") _bodyGoal = null; }
// a point of the floor, on the screen (a body, below; the Player cards' bolts: js/technomancer.js)
function _mxScr(x, y) { return [isoSX(x, y) + canvas.width / 2, isoSY(x, y) + canvas.height / 2 - (typeof facilityLiftRel === "function" ? facilityLiftRel(x, y) : 0)]; }

// ── THE BODIES ──
// A body lies where it fell, with what it was (a follower's record), until it is dealt with (the Ice Mage's preservation, js/specimen.js) or MUTATOR.body.life runs out.
let fallenBodies = [];
let _bodyN = 0;
// a body's order is done near it (MUTATOR.body.reach): from further off the player walks to it and it is done when they arrive (fallenBodyAct, js/specimen.js)
let _bodyGoal = null;   // { id, act }: a body being walked to, and what to do there
function fallenBodyNear(b) { return !!b && Math.hypot(b.x - player.x, b.y - player.y) <= MUTATOR.body.reach; }
function fallenBodyWalk(b, act) {
    mutatorCancel();
    _bodyGoal = { id: b.id, act };
    if (typeof facilityWalkTo === "function" && !facilityWalkTo(Math.round(b.x), Math.round(b.y))) { const c = typeof _fpNearestCell === "function" ? _fpNearestCell(b.x, b.y) : null; if (c) facilityWalkTo(c[0], c[1]); }
    return null;
}
// each step: a body whose time is up goes (with life 0 it stays); a body the player was walking to is worked on when they get there (the walk is let go if they are sent somewhere else)
function mutatorBodiesTick() {
    if (_bodyGoal) {
        const b = fallenBodies.find(x => x.id === _bodyGoal.id);
        if (!b) _bodyGoal = null;
        else if (fallenBodyNear(b)) { const act = _bodyGoal.act; _bodyGoal = null; if (typeof fallenBodyAct === "function") fallenBodyAct(b, act); }
        else if (!player.fpPath || !player.fpPath.length) _bodyGoal = null;
    }
    const L = MUTATOR.body.life; if (!(L > 0) || !fallenBodies.length) return;
    const f = _mxFrame(); fallenBodies = fallenBodies.filter(b => f - b.t0 < L);
}
// THE BODY'S RING (js/draw.js drawRadialMenu, js/input.js, js/commands.js): RIGHT is its order when there is one ({ label, act }, act ending in "_body": fallenBodyAct does it); UP is none now (SALVAGE DNA was a clone's)
function mutatorBodyRing(b) {
    const ring = { up: null, right: null, caption: (typeof specimenName === "function" ? specimenName(b) : "FALLEN") + " · FALLEN · LV " + (b.level || "?") };
    if (typeof fallenBodyRingMore === "function") fallenBodyRingMore(b, ring);   // (its orders: js/specimen.js)
    return ring;
}
// the body under a point on the screen (the long press, js/input.js), and how far from it the point is
function _bodyPickPoint(b) { const [x, y] = _mxScr(b.x, b.y); return { x, y: y - 16 }; }
function fallenBodyAtScreen(ex, ey) {
    if (typeof bvUnzoom === "function") [ex, ey] = bvUnzoom(ex, ey);   // (the battle view's zoom: js/battleview.js)
    let best = null, bd = typeof PICK_RADIUS === "number" ? PICK_RADIUS : 45;
    for (const b of fallenBodies) { const p = _bodyPickPoint(b), d = Math.hypot(ex - p.x, ey - p.y); if (d < bd) { bd = d; best = b; } }
    return best ? { body: best, d: bd } : null;
}
// ── drawing a body: the follower drawn from what it was, dimmed and still, on a ring, with its name ──
function fallenBodiesDrawItems(drawList) {
    if (!fallenBodies.length || typeof visibleForDraw !== "function") return;
    for (const b of fallenBodies) if (visibleForDraw(b.x, b.y)) drawList.push({ type: "body", x: b.x, y: b.y, body: b });
}
function drawFallenBody(b, px, py) {
    if (!b || typeof ctx === "undefined") return;
    const f = _mxFrame(), col = "#aeeaff", pul = 0.55 + 0.45 * Math.sin(f * 0.06 + b.id);
    ctx.save();
    ctx.translate(px, py + TILE_H); ctx.scale(1, TILE_H / TILE_W);   // the ring on the floor
    ctx.globalAlpha = 0.18 + 0.12 * pul; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.55 + 0.35 * pul; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    const a = b.actor || (b._stand = b._stand || (typeof followerBuild === "function" ? followerBuild(b.rec || {}) : null));   // (the follower, drawn from what it was: js/specimen.js)
    if (a && typeof drawNPC === "function") {
        a.dirX = b.dirX; a.dirY = b.dirY; a.walkCycle = 0; a.state = "idle"; a.attackAnim = 0; a.hitFlash = 0; a.convertFlash = 0;   // (still: it is not walking)
        const keep = [drawHealthBar, typeof drawUnitTag === "function" ? drawUnitTag : null];
        drawHealthBar = () => {}; if (keep[1]) drawUnitTag = () => {};   // (no bar or plate over a body)
        ctx.save(); ctx.globalAlpha = b.frozen ? 0.75 : 0.5;
        try { drawNPC(a, px, py, ctx); } catch (e) { /* a picture must never take the frame down */ }
        finally { ctx.restore(); drawHealthBar = keep[0]; if (keep[1]) drawUnitTag = keep[1]; }
    }
    if (b.frozen && typeof drawSpecimenCapsule === "function") drawSpecimenCapsule(b, px, py);   // preserved: in its containment capsule (js/specimen.js)
    const near = typeof player !== "undefined" && Math.hypot(b.x - player.x, b.y - player.y) <= MUTATOR.body.near, who = typeof specimenName === "function" ? specimenName(b) : "FALLEN";
    ctx.save(); ctx.font = "bold 11px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const name = b.frozen ? "SPECIMEN CAPSULE · " + who : who + " · FALLEN FOR GOOD", w = ctx.measureText(name).width + 14, y = py - (b.frozen ? 74 : 54);
    ctx.globalAlpha = 0.9; ctx.fillStyle = "rgba(10,6,20,0.82)"; ctx.fillRect(px - w / 2, y - 9, w, 18); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.strokeRect(px - w / 2 + 0.5, y - 8.5, w - 1, 17);
    ctx.fillStyle = "#ead9ff"; ctx.fillText(name, px, y + 0.5);
    if (near) { ctx.font = "10px monospace"; ctx.fillStyle = "#c8b6e6"; ctx.fillText("LV " + (b.level || "?") + " · " + (b.frozen ? "WALK OVER IT TO TAKE IT" : "HOLD ON IT: PRESERVE (AN ICE MAGE)"), px, y + 17); }
    ctx.restore();
}
// ── saving (js/facilitysave.js) ──
// (a follower's body keeps its record, `rec`; a preserved one is `frozen`: a capsule on the floor, js/specimen.js. A clone's body, in a game saved before 2026-12-11, is dropped: js/facilitysave.js facilitySaveRetired)
function fallenBodiesSnapshot() { return fallenBodies.map(b => ({ k: "f", rec: b.rec, fz: b.frozen ? 1 : undefined, level: b.level, x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, dx: Math.round((b.dirX || 1) * 100) / 100, dy: Math.round((b.dirY || 0) * 100) / 100 })); }
function fallenBodiesApply(list) {
    fallenBodies = []; if (!Array.isArray(list)) return 0;
    for (const s of list) {
        if (!s || s.k !== "f" || !s.rec || typeof s.rec !== "object" || !Number.isFinite(s.x) || !Number.isFinite(s.y)) continue;
        fallenBodies.push({ id: ++_bodyN, kind: "follower", rec: s.rec, level: s.level, x: s.x, y: s.y, dirX: Number.isFinite(s.dx) ? s.dx : 1, dirY: Number.isFinite(s.dy) ? s.dy : 0, t0: _mxFrame(), frozen: !!s.fz });
    }
    return fallenBodies.length;
}
// a fresh game (js/facilityplay.js facilityResetState)
function mutatorReset() { fallenBodies = []; _bodyGoal = null; mutatorXp = 0; }
