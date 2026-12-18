// ─────────────────────────────────────────────────────────
//  THE CLASS GEAR, SEEN ON THE PLAYER (docs/TUTORIAL.md, "Class gear")
// ─────────────────────────────────────────────────────────
// Each class has one signature perk (CLASS_SIGNATURE, js/classes.js) and owning it changes how the player looks. The gear is modelled onto the same cube (design/evolutions/forms30.js, Nos. 840-843) and baked
// to a sheet of its own like the cube's (img/hd/player_gun.png, player_gun_aim.png, player_mech.png, player_coat.png: 8 facings x 8 idle + 8 action frames; the laser rifle's two, player_laser.png and player_laser_aim.png, are kept in the folder but nothing draws them since the rifle went, build 2026-11-17at): the player is drawn from that sheet in place of
// the plain one (js/hdsprites.js drawHdPlayer asks playerGearSheet). The sheets are wider than the cube's (186 px cells over 4.4 units: the same pixels per unit), so each has its own box and anchor in HD_BOX.
//   THE GUN IN HAND  (js/weapons.js) the machine gun (the Gunslinger's, from the Armory locker): the only weapon there is. With none in hand the plain cube is drawn.
//   GUNSLINGER   the armory's machine gun. The cube still floats; two of its tentacles carry the gun low at its left side, and when the weapon is ARMED (js/input.js setPlayerAttackMode) they pull it up level beside
//                the screen, looking down the sights; the action frames are firing (recoil, muzzle flash), shown for a few frames after each shot. It turns to the enemy that is locked (js/gunfire.js).
//   TECHNOMANCER the four-legged spider mech built in the show room: an armoured walker with the cube seated in it, walking when the player moves.
//   MUTATOR      a lab coat and safety goggles, put on in the experiment lab on the way down from the teleport room (a trail of rooms: Teleport Room 1, then its staircase down into the lab, since build 2026-11-13a;
//                it was Teleport Room 1, the passage, then the lab, when the lab was at the passage's end), and kept for good.
const GEAR = { trail: ["teleport_room_1", "experiment_lab"], fireFrames: 14, sheets: { machinegun: "player_gun", mech: "player_mech", labcoat: "player_coat" }, aimed: { machinegun: "player_gun_aim" } };

// what the player is seen with: the class's body gear (the mech, the coat) if it owns it, else the gun in hand (the machine gun: js/weapons.js), else nothing
function playerGear() {
    const id = typeof playerClassKey !== "undefined" && playerClassKey ? CLASS_SIGNATURE[playerClassKey] : null;
    if (id && (id === "mech" || id === "labcoat") && classHas(id)) return id;
    if (typeof playerWeapon !== "undefined" && GEAR.aimed[playerWeapon] && weaponHas(playerWeapon)) return playerWeapon;
    return null;
}
// the sheet to draw the player from, and whether its action frames play (walking, or for the armed gun firing); null with no gear
function playerGearSheet(walking) {
    const g = playerGear(); if (!g) return null;
    if (GEAR.aimed[g]) {
        const armed = typeof playerAttackMode !== "undefined" && playerAttackMode, f0 = typeof frame !== "undefined" ? frame : 0, firing = armed && f0 - (player.gunShotAt === undefined ? -999 : player.gunShotAt) < GEAR.fireFrames;
        return { key: armed ? GEAR.aimed[g] : GEAR.sheets[g], action: armed ? firing : walking };
    }
    return { key: GEAR.sheets[g], action: walking };
}

// the Gunslinger turns the gun on the enemy it has locked
function playerGearFacing(row) {
    if (!GEAR.aimed[playerGear()] || typeof playerLockTarget === "undefined" || !playerLockTarget || playerLockTarget.dead) return row;
    return hdRow(playerLockTarget.x - player.x, playerLockTarget.y - player.y);
}

// ── the Mutator puts the coat on ──
// Walking the trail (Teleport Room 1, then down its staircase into the experiment lab) in that order, the Mutator is given the coat and goggles: the teleport room starts it, the lab finishes it. Kept for good.
// ON THE HEXAGON FLOOR (every address's since 2026-12-12) Teleport Room 1 and the Experiment Lab's room are gone: the Experiment Lab is a bay of the one floor (its area hx_lab), and walking into it
// puts the coat on (the agent's, PROVISIONAL: the trail's end kept, its start gone with the room).
function facilityGearTick() {
    if (typeof playerClassKey === "undefined" || playerClassKey !== "mutator" || classHas("labcoat")) return;
    if (typeof HEX_FLOOR_ON !== "undefined" && HEX_FLOOR_ON && typeof _ciZone === "function" && typeof _ciIn === "function") { const Z = _fp.gearLab || (_fp.gearLab = _ciZone("hx_lab")); if (Z) { if (_ciIn(Z, player.visualX, player.visualY)) { classGrant("labcoat"); facilityGearSay(); } return; } }
    const T = _fp.gearTrail = _fp.gearTrail || { i: 0 };
    const here = typeof facilityRoomAt === "function" && _fp && _fp.F ? facilityRoomAt(player.visualX, player.visualY, _fp.F) : null; if (!here) return;
    const id = here.id === "teleport_stair_room" ? "teleport_room_1" : here.id;
    if (id === GEAR.trail[T.i]) {
        T.i++;
        if (T.i >= GEAR.trail.length) { classGrant("labcoat"); T.i = 0; facilityGearSay(); }
    } else if (T.i > 0 && id !== GEAR.trail[T.i - 1]) {
        // off the trail: the walk starts again (the room the walk began in counts for the first)
        T.i = id === GEAR.trail[0] ? 1 : 0;
    }
}
function facilityGearSay() {
    if (typeof floatingTexts === "undefined" || typeof canvas === "undefined") return;
    floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 130, text: "LAB COAT AND GOGGLES ON — YOURS FOR GOOD", color: CLASSES.mutator.colour, life: 260, vy: -0.05, size: 15 });
}
