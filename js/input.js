// ─────────────────────────────────────────────────────────
//  INPUT
// ─────────────────────────────────────────────────────────
// A tap on the floor walks the player there (js/facilityplay.js facilityWalkTo); a tap on a creature while armed fires at it (js/gunfire.js takes a press on an enemy first); a press and hold opens the
// LONG-PRESS RING (js/draw.js drawRadialMenu, js/commands.js executeCommand): on a follower its ROSTER CARD and RE-ROLL, on a creature ATTACK / STOW and INFO, on the ground POSITION and INFO. The
// panels drawn on the canvas (the pack, the class picker, the Armory's terminal, the INFO panel, SETTINGS: js/settings.js handleOverlayPanelTap; the Clone Bay: js/clone.js) take their taps first.

// Convert a pointer event's clientX/clientY to canvas pixel coordinates.
// This accounts for any CSS scaling between the canvas's displayed size
// (e.g. 100vw×100vh) and its internal pixel resolution (window.innerWidth×innerHeight).
// Cache getBoundingClientRect — it forces a layout reflow and is called on every pointermove.
let _cachedRect = null;
window.addEventListener('resize', () => { _cachedRect = null; }, { passive: true });
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { _cachedRect = null; }, { passive: true });

function toCanvas(cx, cy) {
    if (!_cachedRect) _cachedRect = canvas.getBoundingClientRect();
    const r = _cachedRect;
    return [
        (cx - r.left) * canvas.width  / r.width,
        (cy - r.top)  * canvas.height / r.height
    ];
}


// The enemy under a screen point, if any. Shared by the tap handler and the
// long press so what you can shoot is exactly what you can target.
const PICK_RADIUS = 45;

// Where a unit is TAPPED. Most stand about 55px above their projected point,
// which is where a follower's body is drawn; a clone is a creature's body: low and long.
function followerPickPoint(f) {
    const px = isoSX(f.x, f.y) + canvas.width/2;
    const py = isoSY(f.x, f.y) + canvas.height/2 - facilityLiftRel(f.x, f.y) + (typeof view3dFeet === "function" ? view3dFeet() : 0);   // (THE 3D VIEW stands it half a tile lower: js/view3d.js)
    const _lp = typeof view3dPick === "function" ? view3dPick(f.x, f.y, f.isClone ? 22 : 55) : null; if (_lp) return { x: _lp[0], y: _lp[1] };   // (THE LOW CAMERA: through its projection, js/view3d.js)
    const q = typeof bvZoomPt === "function" ? bvZoomPt(px, py - (f.isClone ? 22 : 55)) : [px, py - (f.isClone ? 22 : 55)];   // (where it is on the screen, the battle view's zoom too: js/battleview.js)
    return { x: q[0], y: q[1] };
}

// Each finder returns the CLOSEST match rather than the first one it walks
// past, so the two can be compared fairly — see handleLongHold.
function findEnemyAtScreen(ex, ey) {
    let best = null, bestD = PICK_RADIUS;
    for (const a of actors) {
        if (!(a instanceof Predator || (typeof isRivalFollower === "function" && isRivalFollower(a))) || a.dead || a.team === "green" || a.isClone || (typeof facilityShowsActor === "function" && !facilityShowsActor(a))) continue;   // (a robot's form too: js/circuit.js)   // (one in another room is not shown: js/facilityplay.js facilityShowsActor)
        const apx = isoSX(a.x, a.y) + canvas.width/2;
        const apy = isoSY(a.x, a.y) + canvas.height/2 + TILE_H - facilityLiftRel(a.x, a.y);
        const _q = (typeof view3dPick === "function" && view3dPick(a.x, a.y, 55)) || (typeof bvZoomPt === "function" ? bvZoomPt(apx, apy - 55) : [apx, apy - 55]), d = Math.max(0, Math.hypot(ex - _q[0], ey - _q[1]) - (a.bodyR || 0) * TILE_W);   // (the battle view's zoom: js/battleview.js; a huge body, a boss's bodyR, is tapped anywhere on it: js/bosses.js)
        if (d < bestD) { bestD = d; best = a; }
    }
    return best;
}
function enemyPickDistance(ex, ey) {
    let bestD = Infinity;
    for (const a of actors) {
        if (!(a instanceof Predator || (typeof isRivalFollower === "function" && isRivalFollower(a))) || a.dead || a.team === "green" || a.isClone) continue;
        const apx = isoSX(a.x, a.y) + canvas.width/2;
        const apy = isoSY(a.x, a.y) + canvas.height/2 + TILE_H - facilityLiftRel(a.x, a.y);
        const _q = (typeof view3dPick === "function" && view3dPick(a.x, a.y, 55)) || (typeof bvZoomPt === "function" ? bvZoomPt(apx, apy - 55) : [apx, apy - 55]), d = Math.max(0, Math.hypot(ex - _q[0], ey - _q[1]) - (a.bodyR || 0) * TILE_W);   // (the battle view's zoom: js/battleview.js; a huge body, a boss's bodyR, is tapped anywhere on it: js/bosses.js)
        if (d < bestD) bestD = d;
    }
    return bestD;
}

// The follower under a screen point. Same radius as the enemy test, so the two
// feel identical to aim.
// Your followers and your clones: a long press on either opens its ring.
function _pickableAllies() {
    const out = followers.slice();
    for (const a of actors) if (a && a.isClone && a.team === "green" && !a.dead) out.push(a);
    return out;
}
function findFollowerAtScreen(ex, ey) {
    let best = null, bestD = PICK_RADIUS;
    for (const f of _pickableAllies()) {
        if (!f || f.dead) continue;
        const p = followerPickPoint(f);
        const d = Math.hypot(ex - p.x, ey - p.y);
        if (d < bestD) { bestD = d; best = f; }
    }
    return best;
}
function followerPickDistance(ex, ey) {
    let bestD = Infinity;
    for (const f of _pickableAllies()) {
        if (!f || f.dead) continue;
        const p = followerPickPoint(f);
        const d = Math.hypot(ex - p.x, ey - p.y);
        if (d < bestD) bestD = d;
    }
    return bestD;
}

let playerShotsFired = 0;   // shots the player has fired (saved; the tutorial's gun lesson counted them until it went, build 2026-11-17at)
function firePlayerShot(foe) {
    if (typeof cardBattleTurn === "function" && cardBattleTurn() && !(typeof cardBattleShooting === "function" && cardBattleShooting())) return;   // CARD BATTLES' turns: the gun holds its fire (js/cardbattle.js, docs/CARD-BATTLES.md §2.10) but for the Gunslinger's own burst, its SHOOT card (§2.66)
    if (typeof cardBattleNoFight === "function" && cardBattleNoFight()) return;   // and out of a battle it fires at nothing (§2.35: either a battle or none)
    if (!foe || foe.dead) return false;
    if (typeof weaponInHand === "function" && !weaponInHand()) return false;   // NO WEAPON IN HAND (every class but a Gunslinger with the locker's machine gun: js/weapons.js): nothing is fired
    if (playerAmmo <= 0) {
        floatingTexts.push({x:canvas.width/2, y:canvas.height/2-60,
            text:"OUT OF AMMO", color:"#ff5555", life:90, vy:-0.25, size:13});
        return false;
    }
    // A GUNSLINGER ROLE awake (a Player card, js/playercards.js): the round is the role's element (for the triangle only), and its kit acts on what it hits. With none, the element selector's, as before.
    const role = typeof playerGunRole === "function" ? playerGunRole() : null, el = role ? role.kit.el : player.selectedElement;
    const elDef = ELEMENTS.find(e => e.id === el), dmg = typeof weaponDamage === "function" ? weaponDamage() : 10;
    const src = { x: player.x, y: player.y, element: el, isPlayer: true };   // (isPlayer: the creature it hits turns on the player, js/predator.js predatorSource)
    spawnFollowerProjectile(
        src, foe,
        elDef ? elDef.color : "#ffffff",
        dmg, 5,
        role ? a => { playerRoundHit(role, a, src); playerRoundJump(role, a, src, dmg); } : null, DMG_HIT_GUN   // (Projectile: js/damage.js)
    );
    playerAmmo = Math.max(0, playerAmmo - 1); playerShotsFired++; player.gunShotAt = typeof frame !== "undefined" ? frame : 0;   // (the gunslinger's machine gun fires: js/playergear.js)
    player.attackCooldown = typeof weaponCooldown === "function" ? weaponCooldown() : 45;
    return true;
}

function setPlayerAttackMode(on, quiet) {
    if (on && typeof weaponInHand === "function" && !weaponInHand()) return;   // NO WEAPON IN HAND (js/weapons.js): nothing is armed. The lock itself stays (js/targeting.js): the squad's orders, the potion and the creature's slab go by it
    playerAttackMode = !!on; if (!on && typeof gunStow === "function") gunStow();   // (putting the gun away ends the lock: js/gunfire.js)
    if (quiet) return;
    floatingTexts.push({x:canvas.width/2, y:canvas.height/2-80,
        text: playerAttackMode ? "ARMED — tap or hold on an enemy to fire" : "WEAPON STOWED",
        color: playerAttackMode ? "#ff8844" : "#889", life:110, vy:-0.25, size:13});
}

const handleInput=(ex,ey)=>{
    // Short tap near the Crystal → the battle tool (a phone's; it is always open on a tablet or desktop, js/mixtool.js)
    if (isTapNearCrystal(ex,ey)) { crystalMenuOpen=true; return; }

    // The Resurrection Zone's plate, with a specimen capsule in the pack (js/specimen.js).
    if (typeof specimenTap === "function" && specimenTap(ex, ey)) return;
    // Side Quest's choice buttons, while they are up (js/sidequest.js).
    if (typeof sqTap === "function" && sqTap(ex, ey)) return;
    // A tap on a class station (or its plate) uses it (js/stations.js).
    if (typeof facilityStationTap === "function" && facilityStationTap(ex, ey)) return;
    // A tap on a launcher site you are near (or its label): set a Kinetic Launcher up there, or send a follower up from the one there (js/techabilities.js).
    if (typeof techSiteTap === "function" && techSiteTap(ex, ey)) return;

    // ── STUN DIVE, armed (js/playercombat.js): a tap on a creature dives at it; anywhere else puts the dive away (and the tap does what it would) ──
    if (typeof playerDiveArmed !== "undefined" && playerDiveArmed) { const foe = findEnemyAtScreen(ex, ey); if (foe) { playerDiveAt(foe); return; } playerDiveCancel(); }

    // ── PLAYER ATTACK ──
    // Only while armed. This used to fire on any tap that happened to land near
    // a predator, so brushing one while moving spent a shot at it.
    if (playerAttackMode && player.attackCooldown <= 0) {
        const foe = findEnemyAtScreen(ex, ey);
        if (foe) { firePlayerShot(foe); return; }
    }

    // THE FOLLOWER'S CLOSE-UP (js/squadfly.js partyFlyTapUnit, js/view3d.js view3dFocusCam): with card battles off, in the 3D view, a tap on one of your squad opens its card and the camera holds on it
    if (typeof view3dShowing === "function" && view3dShowing() && !(typeof cardBattleOn === "function" && cardBattleOn()) && typeof partyFlyTapUnit === "function") { const _ff = findFollowerAtScreen(ex, ey); if (_ff && partyFlyTapUnit(_ff)) return; }
    // Movement is never locked — there is no stun any more. A path through the facility's doors (js/facilityplay.js).
    const [_ux, _uy] = typeof bvUnzoom === "function" ? bvUnzoom(ex, ey) : [ex, ey];   // (the tile under the tap, back through the battle view's zoom: js/battleview.js)
    const dx=_ux-canvas.width/2, dy=_uy+facilityPickLift(_ux, _uy)-canvas.height/2-TILE_H;
    const _bk=isoBack(dx/TILE_W,dy/TILE_H);   // (the screen back to the world, through the view's turn: js/config.js)
    const _lw = typeof view3dTapWorld === "function" ? view3dTapWorld(_ux, _uy) : null;   // (THE LOW CAMERA: the floor under the tap, through its projection: js/view3d.js)
    const _wx = _lw ? _lw.x : _bk[0]+player.visualX, _wy = _lw ? _lw.y : _bk[1]+player.visualY;   // (the point under the finger)
    const gx=Math.round(_wx);
    const gy=Math.round(_wy);
    // Only the room you are in and the rooms next door, sharing a doorway with it (js/facilityplay.js facilityTapAllowed, facilityNextDoor: 2026-11-27): a tap anywhere else is ignored, so a stray tap never sends you running across the map.
    if (typeof partyFlyMoveArmed === "function" && partyFlyMoveArmed()) { const _mt = getTile(gx, gy); if (_mt && !_mt.type.includes("wall") && partyFlyMoveTap(_mt)) return; }   /* (THE FOLLOWER'S CLOSE-UP: MOVE TO's spot, js/squadfly.js) */
    if (typeof facilityTapAllowed === "function" && !facilityTapAllowed(gx, gy)) { if (typeof facilityTapRefused === "function") facilityTapRefused(ex, ey); return; }
    if (typeof mutatorCancel === "function") mutatorCancel();   // (a walk order calls off a walk to a fallen clone's body: js/mutator.js)
    // THE HEXES OUT OF A BATTLE (js/cardbattle.js hexWalkOn, cardHexStand; docs/CARD-BATTLES.md §2.85): in the 3D game the walk ends on the middle of the battle's hex under the finger (the
    // nearest of its room's, when that one is not floor a body can stand on); else, or none near, on the middle of the floor's square as before
    const _hx = typeof hexWalkOn === "function" && hexWalkOn() && typeof cardHexStand === "function" ? cardHexStand(_wx, _wy, 1.2) : null;
    if (_hx) facilityWalkTo(_hx[0], _hx[1], true); else facilityWalkTo(gx, gy);
    if (typeof facilityTapCap === "function") facilityTapCap();   // (in a fight, five tiles at a time: the prototype, js/facilityplay.js FP_MOVE)
    player.selectedFollower=null;
};

function isTapNearCrystal(ex, ey) {
    const px = isoSX(crystal.x, crystal.y) + canvas.width/2;
    const py = isoSY(crystal.x, crystal.y) + canvas.height/2 + TILE_H;
    const q = (typeof view3dPick === "function" && view3dPick(crystal.x, crystal.y, 0)) || (typeof bvZoomPt === "function" ? bvZoomPt(px, py) : [px, py]);   // (where it shows: the battle view's zoom, js/battleview.js; THE LOW CAMERA's projection, js/view3d.js)
    return Math.hypot(ex - q[0], ey - q[1]) < 60;
}

// ── THE LONG-PRESS HINT ──────────────────────────────────
// The ring is where a follower's card and a creature's INFO are, and nothing on
// screen says so: until the ring has been opened once, ever, a tip floats up
// every RING_HINT_FRAMES.
const RING_HINT_FRAMES = 2400;   // 40 seconds
let _ringUsed = (function () { try { return localStorage.getItem("conduit_ring_used") === "1"; } catch (e) { return false; } })();
function noteRingUsed() {
    if (_ringUsed) return;
    _ringUsed = true;
    try { localStorage.setItem("conduit_ring_used", "1"); } catch (e) {}
}
function ringHintTick() {
    if (_ringUsed || frame <= 0 || frame % RING_HINT_FRAMES !== 0) return;
    if (typeof showcaseOn === "function" && showcaseOn()) return;   // (not on the catalog's stage: there is no ring there, js/showcase.js)
    floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 60,
        text: "TIP: PRESS AND HOLD A FOLLOWER OR A CREATURE FOR ITS CARD", color: "#0df", life: 220, vy: -0.05, size: 12 });
}

function handleLongHold(ex,ey) {
    commandMode=true; commandX=ex; commandY=ey;
    // KEEP THE RING ON SCREEN. A creature by an edge, or under the top HUD, had the ring's buttons off the screen. The ring is drawn
    // clear of the HUD and the edges; a drag is still measured from the press point, so releasing in place can never pick a button.
    const _R = typeof RADIAL_RADIUS === "number" ? RADIAL_RADIUS : 60, _M = typeof radialMargins === "function" ? radialMargins() : { x: _R + 40, top: _R + 40, bottom: _R + 40 };
    commandX = Math.max(_M.x, Math.min(canvas.width - _M.x, ex));
    commandY = Math.max(140 + _M.top, Math.min(canvas.height - _M.bottom, ey));
    commandShiftX = commandX - ex; commandShiftY = commandY - ey;
    noteRingUsed();
    const [_ux, _uy] = typeof bvUnzoom === "function" ? bvUnzoom(ex, ey) : [ex, ey];   // (the tile under the tap, back through the battle view's zoom: js/battleview.js)
    const dx=_ux-canvas.width/2, dy=_uy+facilityPickLift(_ux, _uy)-canvas.height/2-TILE_H;
    const _bk=isoBack(dx/TILE_W,dy/TILE_H);   // (the screen back to the world, through the view's turn: js/config.js)
    const _lw = typeof view3dTapWorld === "function" ? view3dTapWorld(_ux, _uy) : null;   // (THE LOW CAMERA: the floor under the tap, through its projection: js/view3d.js)
    const gx=Math.round(_lw ? _lw.x : _bk[0]+player.visualX);
    const gy=Math.round(_lw ? _lw.y : _bk[1]+player.visualY);
    const t=getTile(gx,gy);
    commandTarget=(t&&!t.type.includes("wall"))?t:null;
    // Whichever is CLOSER to the finger wins, rather than the enemy always
    // taking it: a creature pressed right up against a follower would otherwise
    // take every press meant for the follower.
    const _eD = enemyPickDistance(ex, ey);
    const _fD = followerPickDistance(ex, ey);
    // A FALLEN CLONE'S BODY (js/mutator.js), when it is nearer the finger than any unit: its own ring (SALVAGE DNA)
    const _bp = typeof cloneBodyAtScreen === "function" ? cloneBodyAtScreen(ex, ey) : null;
    commandBodyTarget = _bp && _bp.d < _eD && _bp.d < _fD ? _bp.body : null;
    // RUBBLE a fire technician can drill (js/techabilities.js), when it is nearer the finger than any unit: its own ring (THERMITE DRILL)
    const _rp = !commandBodyTarget && typeof techRubbleAtScreen === "function" ? techRubbleAtScreen(ex, ey) : null;
    commandTechTarget = _rp && _rp.d < _eD && _rp.d < _fD ? _rp.r : null;
    if (commandBodyTarget || commandTechTarget) { commandFollowerTarget = null; commandEnemyTarget = null; }
    else if (_fD <= _eD) {
        commandFollowerTarget = findFollowerAtScreen(ex, ey);
        commandEnemyTarget    = null;
    } else {
        commandEnemyTarget    = findEnemyAtScreen(ex, ey);
        commandFollowerTarget = null;
    }
    dragDX=0; dragDY=0;
}

let _gunPressed = false;   // the press began on an enemy while armed: it is the gun's (js/gunfire.js)
let _dlgPressed = false;   // the press began on the dialogue box (its words, or a choice button): it is the box's (js/dialogue.js)
let _techAimPressed = false;   // the press began while a technician's ability was being aimed: it is the aim's (js/techabilities.js)
const _aimIgnored = new Set(); // fingers (pointer ids) that came down while an aim's press was held: each is ignored, its moves and its lift, until it lifts
let _cloneDrag = null;     // a press that began on the clone card strip: { x0, s0, moved } (it slides the strip; a drag never presses a card)
canvas.addEventListener('pointerdown', e=>{
    if (!gameState.running) return;
    // ANOTHER FINGER while an aim's press is held (FAULTLINE's stroke being drawn, js/techabilities.js): ignored until it lifts. The canvas keeps one press, so this finger would
    // restart the stroke from where it touched, and its lift, falling through to an ordinary tap, would walk you. (The aim called off meanwhile lets the next finger in.)
    if (_techAimPressed && typeof techAimActive === "function" && techAimActive()) { e.preventDefault(); _aimIgnored.add(e.pointerId); return; }
    _aimIgnored.delete(e.pointerId);   // a press with an id still set aside is a new one: the old finger's lift never reached the canvas (a mouse let go off it), so the id is let go here
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    isPressing=true; longHoldFired=false; touchMoved=false;
    [pressX,pressY]=toCanvas(e.clientX,e.clientY); pressStartTime=performance.now();

    // The clone card strip (js/clone.js): a press on it can become a slide.
    _cloneDrag = null;
    if (cloneMenuOpen && window._cloneTabBounds && window._cloneTabBounds.listW) {
        const cb = window._cloneTabBounds;
        if (pressX >= cb.listX && pressX <= cb.listX + cb.listW && pressY >= cb.listY && pressY <= cb.listY + cb.listH) { _cloneDrag = { x0: pressX, s0: _crystalScrollX, moved: false }; return; }
    }
    // Canvas overlay panels — absorb pointerdown so no game action triggers
    if (infoPanelOpen || settingsPanelOpen || (typeof questBoxOpen !== "undefined" && questBoxOpen)
        || (typeof classPickerOpen !== "undefined" && classPickerOpen) || (typeof invPanelOpen !== "undefined" && invPanelOpen) || (typeof armoryPanelOpen !== "undefined" && armoryPanelOpen)) return;

    // AIMING A TECHNICIAN'S ABILITY (js/techabilities.js): the press is the aim's, whatever is under it: no ring, no shot, no walk
    _techAimPressed = false; if (typeof techAimActive === "function" && techAimActive()) { _techAimPressed = true; isPressing = false; if (typeof techAimPathStart === "function") techAimPathStart(pressX, pressY); return; }   // (FAULTLINE's aim: the press starts its path)

    // If the radial menu is waiting for a tap, preserve commandTarget from long-press
    if (commandPendingTap) return;

    // THE DIALOGUE BOX (js/dialogue.js): a press on it (its words, or one of its choice buttons) is its own: no ring, no move order, no long press
    _dlgPressed = false; if (typeof dialoguePress === "function" && dialoguePress(pressX, pressY)) { _dlgPressed = true; isPressing = false; return; }
    // TARGETING (js/targeting.js): a press on the round fire/info buttons, or on a creature that is not the locked one (it takes the lock): no ring, no move order
    _targetPressed = false; _tgBtnDown = null; if (typeof targetPress === "function" && targetPress(pressX, pressY)) return;
    // THE GUN (js/gunfire.js): armed, a press that lands on an enemy is a shot (and holding it keeps firing): no ring, no move order
    _gunPressed = false; if (typeof gunPress === "function" && gunPress(pressX, pressY)) { _gunPressed = true; return; }

    commandTarget=null;

    // The battle tool (js/mixtool.js) is open on a phone: a press on the world is not a game action (its release puts the tool away)
    if (crystalMenuOpen && !(typeof mixToolWide === "function" && mixToolWide())) return;

    const [_ux, _uy] = typeof bvUnzoom === "function" ? bvUnzoom(pressX, pressY) : [pressX, pressY];   // (the battle view's zoom: js/battleview.js)
    const dx=_ux-canvas.width/2, dy=_uy+facilityPickLift(_ux, _uy)-canvas.height/2-TILE_H;
    const _bk=isoBack(dx/TILE_W,dy/TILE_H);   // (the screen back to the world, through the view's turn: js/config.js)
    const _lw = typeof view3dTapWorld === "function" ? view3dTapWorld(_ux, _uy) : null;   // (THE LOW CAMERA: the floor under the tap, through its projection: js/view3d.js)
    const gx=Math.round(_lw ? _lw.x : _bk[0]+player.visualX);
    const gy=Math.round(_lw ? _lw.y : _bk[1]+player.visualY);
    const t=getTile(gx,gy);
    if (t&&!t.type.includes("wall")) commandTarget=t;
});

canvas.addEventListener('pointermove', e=>{
    if (_aimIgnored.has(e.pointerId)) return;   // a finger ignored while an aim's press was held (above)
    if (_techAimPressed) { if (typeof techAimPathMove === "function") { const [_mx, _my] = toCanvas(e.clientX, e.clientY); techAimPathMove(_mx, _my); } return; }   // FAULTLINE's path, drawn while the press is down (js/techabilities.js); any other aim ignores a move
    if (!isPressing) { if (typeof techAimHover === "function" && typeof techAimActive === "function" && techAimActive()) { const [_hx, _hy] = toCanvas(e.clientX, e.clientY); techAimHover(_hx, _hy); } return; }   // (a mouse over the floor while REEF is aimed: its ghost follows, js/techabilities.js)
    [pointerX,pointerY]=toCanvas(e.clientX,e.clientY);
    if (_cloneDrag) { const dx = pointerX - _cloneDrag.x0; if (Math.abs(dx) > 8) _cloneDrag.moved = true; if (_cloneDrag.moved) _crystalScrollX = Math.max(0, _cloneDrag.s0 - dx); return; }

    // From the press point while the first hold is down; from the drawn ring
    // once it is open and being tapped.
    const _ox = commandPendingTap ? 0 : commandShiftX, _oy = commandPendingTap ? 0 : commandShiftY;
    dragDX=pointerX-(commandX-_ox); dragDY=pointerY-(commandY-_oy);
    if (_gunPressed && typeof gunMove === "function") { gunMove(pointerX, pointerY); return; }
    if (_targetPressed && typeof targetMove === "function") { targetMove(pointerX, pointerY); return; }
    if (Math.sqrt((pointerX-pressX)**2+(pointerY-pressY)**2)>22) touchMoved=true;
});

canvas.addEventListener('pointerup', e=>{
    if (_aimIgnored.delete(e.pointerId)) return;   // its lift is nothing: not the aim's tap, not an ordinary tap (above)
    if (_techAimPressed) { _techAimPressed = false; const [_ax, _ay] = toCanvas(e.clientX, e.clientY); if (typeof techAimTap === "function" && techAimTap(_ax, _ay) === false) handleInput(_ax, _ay); isPressing = false; return; }   // the aim's tap: a follower, an enemy (js/techabilities.js); the launcher's aim lets go of a tap that is not on a follower, and it is an ordinary tap
    if (_gunPressed) { _gunPressed = false; if (typeof gunRelease === "function") gunRelease(); isPressing = false; return; }   // the gun's press ends here (js/gunfire.js)
    if (_targetPressed) { _targetPressed = false; const [_tx, _ty] = toCanvas(e.clientX, e.clientY); if (typeof targetRelease === "function") targetRelease(_tx, _ty); isPressing = false; return; }   // the targeting's press ends here (js/targeting.js)
    if (_dlgPressed) { _dlgPressed = false; const [_dx, _dy] = toCanvas(e.clientX, e.clientY); if (typeof dialogueTap === "function") dialogueTap(_dx, _dy); isPressing = false; return; }   // the dialogue box's press ends here: the typing finishes, the page turns, a choice is made (js/dialogue.js)
    if (!gameState.running) { isPressing=false; return; } // no canvas input on the game-over screen
    const [upX,upY]=toCanvas(e.clientX,e.clientY);
    // A slide on the clone card strip is not a tap on a card.
    if (_cloneDrag) { const moved = _cloneDrag.moved; _cloneDrag = null; if (moved) { isPressing = false; return; } }
    // The battle tool is open on a phone: a tap on the world puts it away (its own buttons are page elements and never reach here)
    if (crystalMenuOpen && !(typeof mixToolWide === "function" && mixToolWide())) {
        crystalMenuOpen=false;
        isPressing=false; return;
    }

    // The Mutator's SERUM pill beside it (js/serum.js): a tap splashes one
    if (!touchMoved && typeof serumChipTap === "function" && serumChipTap(upX, upY)) { isPressing=false; return; }
    // The POTION pill beside those (js/potion.js): a tap throws the Sleeping Potion in hand
    if (!touchMoved && typeof potionChipTap === "function" && potionChipTap(upX, upY)) { isPressing=false; return; }
    // THE 3D VIEW's camera buttons under QUESTS: turn, zoom (js/view3d.js)
    if (!touchMoved && typeof view3dButtonTap === "function" && view3dButtonTap(upX, upY)) { isPressing=false; return; }
    // GUARD and STUN, the two round buttons by the dial (js/playercombat.js)
    if (!touchMoved && typeof playerCombatTap === "function" && playerCombatTap(upX, upY)) { isPressing=false; return; }
    // The KIT pill beside those (js/playercombat.js): a tap uses a repair kit
    if (!touchMoved && typeof kitChipTap === "function" && kitChipTap(upX, upY)) { isPressing=false; return; }
    // The ammunition pill (js/targeting.js draws it): a tap while armed stows the weapon again
    if (!touchMoved && playerAttackMode && _ATKCHIP.w > 0
        && upX >= _ATKCHIP.x && upX <= _ATKCHIP.x + _ATKCHIP.w
        && upY >= _ATKCHIP.y && upY <= _ATKCHIP.y + _ATKCHIP.h) {
        if (typeof targetStand === "function") targetStand();   // (the gun stays put away while creatures are about: js/targeting.js)
        setPlayerAttackMode(false); isPressing=false; return;
    }

    // Blob button — tap opens clone menu (a phone only: the dock has it elsewhere)
    if (!touchMoved && !dockHasMenus()) {
        const b=_BLOB;
        if (b && Math.hypot(upX-b.x, upY-b.y)<b.r+8) {
            cloneMenuOpen=!cloneMenuOpen; crystalMenuOpen=false; isPressing=false; return;
        }
    }

    if (handleOverlayPanelTap(upX, upY)) { isPressing=false; return; }
    if (handleCloneMenuTap(upX, upY)) { isPressing=false; return; }
    // SETTINGS button tap (a phone only: js/settings.js drawSettingsButton)
    if (!touchMoved && !dockHasMenus() && Math.hypot(upX-_SETTINGSBTN.x, upY-_SETTINGSBTN.y) < _SETTINGSBTN.r+8) {
        settingsPanelOpen=!settingsPanelOpen; settingsResetConfirm=false; isPressing=false; return;
    }
    // QUESTS button tap (a phone only: js/questbox.js drawQuestButton)
    if (!touchMoved && !dockHasMenus() && typeof _QUESTBTN !== "undefined" && Math.hypot(upX-_QUESTBTN.x, upY-_QUESTBTN.y) < _QUESTBTN.r+8) { questBoxToggle(); isPressing=false; return; }
    // THE NETWORK PANEL (top right): a tap charges the Crystal, ◆50 for +75% (js/facilitynet.js facilityNetTap, js/crystalpower.js)
    if (!touchMoved && typeof facilityNetTap === "function" && facilityNetTap(upX, upY)) { isPressing=false; return; }

    // ── ULTIMATE DOUBLE-TAP DETECTION ────────────────────
    // Not while the radial menu is up or waiting for its tap. This scan swallows any tap landing within 40px of a follower.
    if (!touchMoved && !commandMode && !commandPendingTap) {
        let _tappedFollower = null;
        for (const f of followers) {
            if (f.dead) continue;
            const _fpx = isoSX(f.x, f.y) + canvas.width/2;
            const _fpy = isoSY(f.x, f.y) + canvas.height/2;
            const _flp = typeof view3dPick === "function" ? view3dPick(f.x, f.y, 55) : null;   // (THE LOW CAMERA: js/view3d.js)
            if (_flp ? Math.hypot(upX - _flp[0], upY - _flp[1]) < 40 : Math.hypot(upX - _fpx, upY - (_fpy - 55)) < 40) {
                _tappedFollower = f;
                break;
            }
        }
        if (_tappedFollower !== null) {
            const _now = performance.now();
            if (_tappedFollower === _ultimateLastTapActor && (_now - _ultimateLastTapTime) < 400) {
                // Double-tap confirmed — fire ultimate if charged
                if (typeof followerUltFire === "function") followerUltFire(_tappedFollower);   // (its form's own; none for an unevolved follower or a flagged form: js/elements.js followerUltFire)
                _ultimateLastTapActor = null;
                _ultimateLastTapTime  = 0;
            } else {
                // First tap — record it, do NOT move player
                _ultimateLastTapActor = _tappedFollower;
                _ultimateLastTapTime  = _now;
            }
            isPressing = false;
            return;
        }
    }
    // ── END ULTIMATE DOUBLE-TAP DETECTION ────────────────

    if (commandMode) {
        // If drag didn't hover a button, try treating release point as a tap on a button
        if (!selectedRadialAction) {
            const _rox = commandPendingTap ? 0 : commandShiftX, _roy = commandPendingTap ? 0 : commandShiftY;
            const relX = upX - (commandX - _rox), relY = upY - (commandY - _roy);
            const relDist = Math.hypot(relX, relY);
            const relAngle = Math.atan2(relY, relX);
            const _ringReach = 250 * (typeof _radialK === "function" ? _radialK() : 1);   // the slabs reach about 220 px from the middle (js/draw.js radialMargins): a tap further out is on none of them, so the ring closes and nothing is done (a tap anywhere left of an open follower ring used to RE-ROLL it)
            if (relDist > 18 && relDist <= _ringReach) {
                // A fallen clone's body (mirrors its branch in drawRadialMenu): UP is SALVAGE DNA, RIGHT is the body's second order (js/mutator.js mutatorBodyRing)
                if (commandBodyTarget) {
                    const _ring = typeof mutatorBodyRing === "function" ? mutatorBodyRing(commandBodyTarget) : { up: true, right: null };
                    if (relAngle < -Math.PI/4 && relAngle > -3*Math.PI/4 && _ring.up) selectedRadialAction = "salvage_body";
                    else if (relAngle > -Math.PI/4 && relAngle < Math.PI/4 && _ring.right) selectedRadialAction = _ring.right.act;
                    commandPendingTap = false; executeCommand(); commandTarget = null; isPressing = false; return;
                }
                // Rubble (mirrors its branch in drawRadialMenu): UP is THERMITE DRILL (js/techabilities.js techRingFor)
                if (commandTechTarget) {
                    const _ring = typeof techRingFor === "function" ? techRingFor(commandTechTarget) : null;
                    if (relAngle < -Math.PI/4 && relAngle > -3*Math.PI/4 && _ring && _ring.up) selectedRadialAction = _ring.up.act + "_tech";
                    commandPendingTap = false; executeCommand(); commandTarget = null; isPressing = false; return;
                }
                // Own follower ring (mirrors its branch in drawRadialMenu).
                if (commandFollowerTarget && !commandFollowerTarget.dead) {
                    const _f = commandFollowerTarget;
                    if (relAngle > -Math.PI/4 && relAngle < Math.PI/4) selectedRadialAction = "roster_card";
                    else if (Math.abs(relAngle) > Math.PI*3/4 && canRerollFollower(_f)) selectedRadialAction = "reroll_follower";
                    commandPendingTap = false;
                    executeCommand(); commandTarget=null;
                    isPressing=false;
                    return;
                }
                // The ground's ring (mirrors drawRadialMenu): POSITION below, INFO on the right; the top and the left draw nothing.
                if      (relAngle >  Math.PI/4 && relAngle <  3*Math.PI/4) selectedRadialAction = "position";
                else if (relAngle > -Math.PI/4 && relAngle <  Math.PI/4) selectedRadialAction = "info";
                else                   selectedRadialAction = null;
            } else if (longHoldFired && !commandPendingTap) {
                // User released right on the long-hold spot — menu just appeared.
                // Keep it open so they can tap a button next.
                commandPendingTap = true;
                isPressing = false;
                return;
            }
        }
        commandPendingTap = false;
        executeCommand(); commandTarget=null;
    }
    else if (!longHoldFired&&!touchMoved) handleInput(pressX,pressY);
    isPressing=false;
});
// A TOUCH THE SYSTEM CANCELS (a call, a system gesture) while a technician's ability is being aimed: FAULTLINE's path being drawn is called off (js/techabilities.js techAimPathCancel). Nothing else listens here.
canvas.addEventListener('pointercancel', e=>{
    if (_aimIgnored.delete(e.pointerId)) return;   // an ignored finger's touch cancelled: the aim's own press goes on
    if (!_techAimPressed) return;
    _techAimPressed = false; isPressing = false;
    if (typeof techAimPathCancel === "function") techAimPathCancel();
});

// The wheel slides the clone card strip sideways (a vertical roll too).
canvas.addEventListener('wheel', e => {
    if (!cloneMenuOpen || !window._cloneTabBounds || !window._cloneTabBounds.listW) return;
    e.preventDefault(); _crystalScrollX = Math.max(0, _crystalScrollX + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY));
}, { passive: false });
