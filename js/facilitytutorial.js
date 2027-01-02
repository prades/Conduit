// ─────────────────────────────────────────────────────────
//  THE TUTORIAL BLACKOUT — the facility starts with its power down (docs/TUTORIAL.md, phase 2)
// ─────────────────────────────────────────────────────────
// The tutorial opens in the dark: the whole facility is a blackout, with every room unlit, doors open or shut, the Crystal Chamber included. The player's own light is a lamp in the monitor
// that is their head: a pool of light that goes with them. The only other lights are the facility's own EMERGENCY lights: the floodlights, the exit signs, the crystal's glow and the Security Room's
// monitor wall. Enemies are never dimmed (units are not part of the room lighting), and in a blackout each one also shows a faint hostile glow on the floor under it, so it is recognisable at a distance.
//
// This sits on top of the room lighting in js/facilitystyle.js and changes none of its rules: a room is lit while the player is in it and dark when they leave, an open door throws a pool of light
// on the ground beyond it. A blackout only adds one condition: a room can be lit (and a pool thrown) only once it has POWER. Restoring power (facilityPower) is what the later phases hang their
// relays, charging stations and defences on; until then nothing is powered and the lamp and the emergency lights are all the light there is.
//
//   _fp.tut = { blackout, powered: Set of light keys, sources: [...] }     facilityTutorialStart(F) makes it; ?facilityplay&power=on starts the facility lit instead
//   facilityBlackout()                   is the blackout on?
//   facilityPower(roomId, on)            power one room (the stair room is part of the hallway), or facilityPower("all", true) for the whole facility
//   _fpExtraLight(x, y, keys)            the lamp's and the emergency lights' level at a spot, for the room(s) it belongs to (0 to 1)
//   _fpDarkAmt()                         how dark an unlit thing is: FP_DARK, or FP_TUT.dark in a blackout

const FP_TUT = {
    dark: 0.95,                  // an unlit thing in a blackout loses this much of its light (FP_DARK is 0.82 in an ordinary dark room)
    lampR: 4.8, lampCore: 0.8, lampK: 0.55,   // the monitor lamp: its brightest (lampK, a dim light) within lampCore tiles, fading to nothing at lampR
    boost: 2, boostReach: 1.45, boostK: 1.55,   // an overcharged lamp (a power cell): wider and brighter
    flareR: 6.5, flareK: 0.9, flareFrames: 1800, flareRgb: "255,106,74",   // a flare: its light, how long it burns, its colour
    lampRgb: "0,255,136", lampAngryRgb: "255,34,34", lampGlow: 0.13,   // its colour is the visor's (the green eye-lines of the monitor face, red when the player is angry), and how strongly it tints what it lights
    floodR: 7, floodK: 0.8,    // a floodlight
    exitR: 2.4, exitK: 0.4,      // an exit sign's green emergency glow
    lights: { light_1: 0.32, light_9: 0.5, light_9b: 0.45 },   // (a light's own radius is its reach, capped at lightMax)
    lightMax: 4.5,   // floor-light decor that stays on: the crystal's glow and the Security Room's monitor wall (decor id -> strength)
    glow: "255,92,60",           // the hostile glow under an enemy in the dark (r,g,b)
    message: ["◈ BLACKOUT — FACILITY POWER IS DOWN", "YOUR MONITOR LAMP IS YOUR LIGHT"],
};

function facilityBlackout() { return !!(typeof _fp !== "undefined" && _fp && _fp.tut && _fp.tut.blackout); }
function _fpPowered(key) { return !facilityBlackout() || _fp.tut.powered.has(key); }
function _fpDarkAmt() { return facilityBlackout() ? FP_TUT.dark : (typeof attractOn === "function" && attractOn() ? ATTRACT.dark : FP_DARK); }

function facilityTutorialStart(F, loaded) {   // loaded: a saved game's followers are already here (they are not levelled by the tutorial)
    const key = (id) => (typeof _fpLightKey === "function" ? _fpLightKey(id) : id), src = [];
    for (const p of (F.solids || [])) if (p.kind === "floodlight" && p.bb) src.push({ x: (p.bb[0] + p.bb[2]) / 2, y: (p.bb[1] + p.bb[3]) / 2, r: FP_TUT.floodR, k: FP_TUT.floodK, room: key(p.room), what: "floodlight" });
    for (const d of (F.decor || [])) {
        if (d.kind === "exit_sign" && d.a && d.b) src.push({ x: (d.a[0] + d.b[0]) / 2, y: (d.a[1] + d.b[1]) / 2, r: FP_TUT.exitR, k: FP_TUT.exitK, room: key(d.room), what: "exit_sign" });
        else if (d.kind === "light" && FP_TUT.lights[d.id] && d.at) src.push({ x: d.at[0], y: d.at[1], r: Math.min(d.radius, FP_TUT.lightMax), k: FP_TUT.lights[d.id], room: key(d.room), what: d.id });
    }
    const off = /[?&]power=on\b/.test((typeof window !== "undefined" && window.location && window.location.search) || "");
    _fp.tut = { blackout: !off, powered: new Set(), sources: src, said: false, boostUntil: 0 };
    facilityPickupsStart(F);
    if (typeof facilityStationsStart === "function") facilityStationsStart(F);
    if (typeof facilityDirectorStart === "function") facilityDirectorStart(loaded);
    return _fp.tut;
}
// the player's side of the tutorial: an empty pack and NO CLASS. Classes are given when the tutorial is finished, and only then (js/tutorial.js opens the class picker); until a class is chosen the cases for a class
// are not in the facility. (For development, ?class=technomancer names a class from the start, and its cases are in the facility from the start.)
function facilityTutorialClass() {
    if (typeof invReset !== "function") return;
    invReset(); playerClassKey = null; classPickerOpen = false; if (typeof invButtonShow === "function") invButtonShow(true);
    const m = /[?&]class=(\w+)/.exec((typeof window !== "undefined" && window.location && window.location.search) || "");
    if (m && CLASSES[m[1]]) classChoose(m[1], true);
}

// power a room on or off (the stair room is the hallway's); "all" is every room. A blackout ends by itself when every room has power.
function facilityPower(roomId, on) {
    if (!facilityBlackout()) return false;
    const T = _fp.tut, rooms = roomId === "all" ? _fp.F.rooms.map(r => r.id) : [roomId];
    for (const id of rooms) { const k = _fpLightKey(id); if (on === false) T.powered.delete(k); else T.powered.add(k); }
    if (_fp.F.rooms.every(r => T.powered.has(_fpLightKey(r.id)))) T.blackout = false;
    return true;
}
function facilityBlackoutSet(on) { if (_fp && _fp.tut) _fp.tut.blackout = !!on; }

// the lamp's light on a spot (0 to 1): full near the player, a smooth fall to nothing at lampR
function _fpLampBoost() { const T = _fp && _fp.tut; return T && T.boostUntil > (typeof frame !== "undefined" ? frame : 0) ? FP_TUT.boost : 1; }   // a power cell overcharges the lamp (facilityLampBoost)
// how far the lamp's light reaches now (tiles): wider while it is overcharged, and with the class's perks (ARC WARDEN's zap reaches as far: js/playercards.js)
function facilityLampReach() { return FP_TUT.lampR * (_fpLampBoost() > 1 ? FP_TUT.boostReach : 1) * (typeof classStat === "function" ? classStat("lampReach", 1) : 1); }
function _fpLampAt(x, y) {
    const b = _fpLampBoost(), R = facilityLampReach(), d = Math.hypot(x - player.visualX, y - player.visualY); if (d >= R) return 0;
    const t = d <= FP_TUT.lampCore ? 1 : 1 - (d - FP_TUT.lampCore) / (R - FP_TUT.lampCore);
    return Math.min(1, FP_TUT.lampK * (b > 1 ? FP_TUT.boostK : 1) * Math.pow(t * t * (3 - 2 * t), 1.3));
}
// the extra light a thing at (x, y) gets in a blackout: the lamp, when it belongs to the room the player is in (or stands at its edge); the emergency lights, when it belongs to their room. `keys` are
// the light keys of the room(s) the thing shows to.
function _fpExtraLight(x, y, keys) {
    if (!facilityBlackout()) return 0;
    let v = 0;
    if (keys && _fp.here && (keys.includes(_fp.here) || Math.hypot(x - player.visualX, y - player.visualY) < 1.2)) v = _fpLampAt(x, y);
    const now = typeof frame !== "undefined" ? frame : 0;
    for (const s of _fp.tut.sources) {
        if (s.until && s.until < now) continue;
        if (keys && !keys.includes(s.room)) continue;
        const d = Math.hypot(x - s.x, y - s.y); if (d >= s.r) continue;
        const t = 1 - d / s.r; v = Math.max(v, s.k * t * (2 - t));
    }
    return v;
}

// each frame (from facilityDrawItems): say what is going on, once
function facilityTutorialTick() {
    if (typeof showcaseOn === "function" && showcaseOn()) { showcaseTick(); return; }   // the catalog's stage: no pickups, stations, portals, relays, director, bosses, raids, save or spawns (js/showcase.js)
    if (typeof attractOn === "function" && attractOn()) { attractTick(); return; }   // the website's background: no pickups, stations, portals, relays, director, save or creatures (js/attract.js)
    facilityPickupTick();
    if (typeof playerCombatTick === "function") playerCombatTick();   // the bars come back out of danger (js/playercombat.js)
    if (typeof facilityStationTick === "function") facilityStationTick();
    if (typeof facilityPortalTick === "function") facilityPortalTick();
    if (typeof facilityRelayTick === "function") facilityRelayTick();
    if (typeof facilityDirectorTick === "function") facilityDirectorTick();
    if (typeof puzzleTick === "function") puzzleTick();   // the puzzles' records: a solve, and how (js/puzzles.js)
    if (typeof questTick === "function") questTick();   // the Sewer purification: the reading, the samples, the module's cycle (js/quests.js)
    if (typeof convertTick === "function") convertTick();   // the conversion panel closes when you leave the Sewers (js/conversion.js)
    if (typeof potionTick === "function") potionTick(); // the Sleeping Potions in the air land (js/potion.js)
    if (typeof sqTick === "function") sqTick();         // Side Quest appears when he may, and calls you over (js/sidequest.js)
    if (typeof dialogueTick === "function") dialogueTick();   // the dialogue box: the next line comes up, the words type, a typed page turns (js/dialogue.js)
    if (typeof facilityGearTick === "function") facilityGearTick();
    if (typeof facilitySaveTick === "function") facilitySaveTick();
    if (typeof circuitTick === "function") circuitTick();   // THE CIRCUIT: a robot's challenge, its forms, a win's pack (js/circuit.js; only on the hexagon floor)
    if (typeof norefundsTick === "function") norefundsTick();   // NO REFUNDS, the vending machine: his light (js/norefunds.js)
    if (typeof leagueTick === "function") leagueTick();   // SIDE QUEST'S OFFER and the three drains (js/league.js)
    if (typeof graftTick === "function") graftTick();   // GRAFT, going round his garden in The Underground (js/graft.js)
    if (typeof bannedCaveTick === "function") bannedCaveTick();   // THE BANNED CAVE behind his garden's wall: the way in, the crystal, all going dark (js/bannedcave.js)
    if (typeof clinicTick === "function") clinicTick();   // HIT AND STAND'S CLINIC in The Underground (js/clinic.js)
    if (typeof storyTick === "function") storyTick();   // THE QUEST LINE after the tutorial (js/story.js)
    if (typeof blazeTick === "function") blazeTick();   // BLAZE, your rival: his laps in the arena, his two scenes (js/blaze.js)
    if (typeof circuitTutorialTick === "function") circuitTutorialTick();   // THE CIRCUIT'S TUTORIAL: the Crystal's hall, the first follower, its evolving (js/circuittutorial.js; a new game on the hexagon floor)
    if (typeof facilityPerfTick === "function") facilityPerfTick();
    const T = _fp && _fp.tut; if (!T || T.said || !T.blackout || (typeof frame !== "undefined" ? frame : 0) < 60) return;
    T.said = true;   // the Crystal's first words, in the dialogue box (js/dialogue.js): the blackout, then the lamp; the first objective follows them (js/tutorial.js facilityDirectorTick)
    if (typeof dialogueSay === "function") dialogueSay("crystal", [FP_TUT.message[0], FP_TUT.message[1]], { key: "blackout" });
}

// a hostile glow under an enemy that is standing in the dark: a soft ember-red pool and a pulse, fainter the more light there is where it stands. Drawn under the unit, never over it.
function facilityEnemyGlow(a, px, py) {
    if (!facilityBlackout() || !a || a.dead || a.team !== "red" || a.isNeutralRecruit || typeof ctx === "undefined") return;   // (a neutral recruit is nobody's enemy)
    const lit = _fpTileLight(Math.round(a.x), Math.round(a.y), _fpRoomKeyAt(a.x, a.y));   // how lit the floor under it is (the lamp, an emergency light, a lit room)
    const k = 1 - Math.min(1, lit * 2); if (k < 0.05) return;   // (gone where there is half light or more)
    const f = typeof frame !== "undefined" ? frame : 0, pul = 0.75 + 0.25 * Math.sin(f * 0.09 + (a.x * 3 + a.y * 5)), cy = py + TILE_H;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(px, cy, 2, px, cy, 44); g.addColorStop(0, "rgba(" + FP_TUT.glow + "," + (0.55 * k * pul).toFixed(3) + ")"); g.addColorStop(0.5, "rgba(" + FP_TUT.glow + "," + (0.2 * k * pul).toFixed(3) + ")"); g.addColorStop(1, "rgba(" + FP_TUT.glow + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, cy, 44, 22, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
}
function _fpRoomKeyAt(x, y) { const r = typeof facilityRoomAt === "function" && _fp && _fp.F ? facilityRoomAt(x, y, _fp.F) : null; return r ? _fpLightKey(r.id) : null; }

// the lamp's colour: a soft pool of the visor's green over everything near the player, drawn after the scene in screen space (the player is the centre of the screen, the iso ground is an ellipse)
function facilityDrawLampGlow() {
    if (!facilityBlackout() || typeof ctx === "undefined" || !ctx.createRadialGradient) return;
    const rgb = (typeof player !== "undefined" && player.angryTimer > 0) ? FP_TUT.lampAngryRgb : FP_TUT.lampRgb, R = FP_TUT.lampR, rx = R * TILE_W * 1.4142, cx = canvas.width / 2, cy = canvas.height / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "lighter"; ctx.translate(cx, cy); ctx.scale(1, TILE_H / TILE_W);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx), a = FP_TUT.lampGlow; g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(0.45, "rgba(" + rgb + "," + (a * 0.5).toFixed(3) + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.2832); ctx.fill(); ctx.restore();
}

// ── items that act on the light ──
// a flare: a lit source on the spot where the player stands, in the room they are in, for flareFrames
function facilityFlare() {
    if (!_fp || !_fp.tut || !_fp.here) return false;
    const now = typeof frame !== "undefined" ? frame : 0, T = _fp.tut;
    T.sources = T.sources.filter(s => !s.until || s.until >= now);
    T.sources.push({ x: player.visualX, y: player.visualY, r: FP_TUT.flareR, k: FP_TUT.flareK, room: _fp.here, what: "flare", until: now + FP_TUT.flareFrames, born: now });
    if (typeof tutTally === "function") tutTally("flare");   // (the class's stage counts it: js/tutorial.js)
    return true;
}
function facilityLampBoost(frames) { if (!_fp || !_fp.tut) return false; _fp.tut.boostUntil = (typeof frame !== "undefined" ? frame : 0) + Math.round(frames * (typeof classStat === "function" ? classStat("boostFrames", 1) : 1)); return true; }
// the flares' glow on the ground, after the scene like the lamp's
function facilityDrawFlares() {
    const T = _fp && _fp.tut; if (!T || typeof ctx === "undefined") return; const now = typeof frame !== "undefined" ? frame : 0;
    for (const s of T.sources) {
        if (s.what !== "flare" || s.until < now) continue;
        if (typeof view3dHides === "function" && view3dHides(s.x, s.y, 0.05)) continue;   // (THE LOW CAMERA: not through a wall, js/view3d.js)
        const fade = Math.min(1, (s.until - now) / 120, (now - s.born) / 12 + 0.2), fl = 0.8 + 0.2 * Math.sin(now * 0.31 + s.x), px = isoSX(s.x, s.y) + canvas.width / 2, py = isoSY(s.x, s.y) + canvas.height / 2 + TILE_H;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "lighter"; ctx.translate(px, py); ctx.scale(1, TILE_H / TILE_W);
        const R = s.r * TILE_W * 1.4142 * 0.8, g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, "rgba(" + FP_TUT.flareRgb + "," + (0.3 * fade * fl).toFixed(3) + ")"); g.addColorStop(0.35, "rgba(" + FP_TUT.flareRgb + "," + (0.12 * fade).toFixed(3) + ")"); g.addColorStop(1, "rgba(" + FP_TUT.flareRgb + ",0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.fill(); ctx.restore();
        ctx.save(); ctx.fillStyle = "#fff2c8"; ctx.beginPath(); ctx.arc(px, py - 6, 3.2 * fl, 0, 6.2832); ctx.fill(); ctx.fillStyle = "rgba(255,150,80,0.9)"; ctx.beginPath(); ctx.moveTo(px - 3, py - 4); ctx.lineTo(px, py - 14 - 3 * fl); ctx.lineTo(px + 3, py - 4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
}

// ── pickups: the supply cases (F.pickups, js/facilitymap.js) ──
// Each is a low case with a beacon and the first item's icon floating over it, so it can be found in the dark. Walk over one to take what it holds; a case whose items will not all fit stays where it is.
const FP_PICK_R = 1.25;
function facilityPickupsStart(F) {
    if (!_fp || !_fp.items) return;
    _fp.items = _fp.items.filter(i => i.fp !== "pickup");
    if (typeof itemRetiredSweep === "function") itemRetiredSweep();   // (a retired item carried, the repair kit in the Instinct game: sold off, js/inventory.js)
    const live = p => !(typeof itemRetired === "function" && (p.items || []).length && p.items.every(i => itemRetired(i[0])));   // (a pickup holding only retired items is not set out)
    for (const p of (F.pickups || [])) if (!p.class && !p.needs && live(p)) _fp.items.push(_fpPickupItem(p));   // (the cases for a class are not here until that class is chosen: facilityClassItemsEnter; a case that `needs` a relay not until it is online: facilityNeedsEnter)
}
function _fpPickupItem(p) { return { type: "fp", fp: "pickup", id: p.id, room: p.room, x: p.at[0], y: p.at[1], depth: p.at[0] + p.at[1], base: facilityRoomHeight(p.room, _fp.F) * FP_ELEV_PX, items: p.items.map(i => i.slice()), cls: p.class || null, fetch: p.fetch || null, respawn: p.respawn || 0, taken: false, seed: _fpHash(Math.round(p.at[0] * 3), Math.round(p.at[1] * 5)) }; }
// a relay has come online: the cases that were waiting for it (a pickup with `needs`) arrive, each in a column of light (quiet: no message, no light: a saved game putting things back).
// (No case waits for a relay since build 2026-11-17at: the only ones were the laser rifle's fuel cells in the server room, which went with the rifle. The rule is kept for the next case that needs one.)
function facilityNeedsEnter(relayId, quiet) {
    if (!_fp || !_fp.items) return 0;
    let n = 0; for (const p of (_fp.F.pickups || [])) { if (p.needs !== relayId || _fp.items.some(i => i.fp === "pickup" && i.id === p.id)) continue; const it = _fpPickupItem(p); if (!quiet) it.arrive = _fpFrame(); _fp.items.push(it); n++; }
    if (n && !quiet && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 105, text: "\u25c8 SUPPLIES HAVE ARRIVED", color: "#5dffb0", life: 300, vy: -0.04, size: 15 });
    return n;
}
// a class has been chosen: the cases for that class (and only that class) enter the facility, each arriving in a column of light
function facilityClassItemsEnter(classId) {
    if (!_fp || !_fp.items) return 0;
    let n = 0; for (const p of (_fp.F.pickups || [])) { if (p.class !== classId || _fp.items.some(i => i.fp === "pickup" && i.id === p.id)) continue; const it = _fpPickupItem(p); it.arrive = _fpFrame(); _fp.items.push(it); n++; }
    if (n && typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 105, text: "\u25c8 SUPPLIES FOR YOUR CLASS HAVE ARRIVED: " + n + " CASES", color: classColour(classId), life: 300, vy: -0.04, size: 14 });
    return n;
}
function _fpDrawPickup(it) {
    if (it.taken || it.carried) return;   // (carried: the power module in Side Quest's grip, js/sidequest.js)
    const f = _fpFrame(), first = it.items[0][0], d = typeof itemDef === "function" ? itemDef(first) : null, col = d ? d.col : "#ffe9a0", bob = Math.sin(f * 0.06 + it.seed) * 3, A = FP_PAL;
    if (it.rock && !_fpPickupOwn(first)) {   // a rock from the drilled rubble (js/techabilities.js): a rough lump on the floor, not a case (its model since build 2026-11-13x, below, once the sheet has arrived)
        const c = _fpP(it.x, it.y, 0), s = 9; ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(c[0], c[1], s * 1.3, s * 0.55, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = "#7a6650"; ctx.strokeStyle = "#1e2a2f"; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(c[0] - s, c[1] - 1); ctx.lineTo(c[0] - s * 0.6, c[1] - s); ctx.lineTo(c[0] + s * 0.3, c[1] - s * 1.2); ctx.lineTo(c[0] + s, c[1] - s * 0.4); ctx.lineTo(c[0] + s * 0.7, c[1] + 2); ctx.lineTo(c[0] - s * 0.3, c[1] + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#a99076"; ctx.beginPath(); ctx.moveTo(c[0] - s * 0.6, c[1] - s); ctx.lineTo(c[0] + s * 0.3, c[1] - s * 1.2); ctx.lineTo(c[0] + s * 0.5, c[1] - s * 0.6); ctx.lineTo(c[0] - s * 0.3, c[1] - s * 0.5); ctx.closePath(); ctx.fill();
    } else
    if (_fpPickupOwn(first)) {   // THE ITEM ITSELF on the floor (build 2026-11-09zz; the owner: "redesign the items, like the scrap metal design on the ground"): its model (design/props/models/pickups.js) in a soft glow of its colour
        const g0 = _fpP(it.x, it.y, 0); ctx.save(); ctx.translate(g0[0], g0[1]); ctx.scale(1, 0.5); _fpGlow(0, 0, 30 + Math.sin(f * 0.08 + it.seed) * 4, col, 0.42); ctx.restore();
        _psBlit("pickups", first, it.x, it.y);
    } else
    if (!(typeof facilityCaseSprite === "function" && facilityCaseSprite(it))) {   // (the 3D case, js/propsprites.js, else the flat box)
    _fpSBox(it.x - 0.3, it.y - 0.3, it.x + 0.3, it.y + 0.3, 0, 13, A.caseLit, A.case, A.cap, 3);   // the case
    _fpSBox(it.x - 0.31, it.y - 0.31, it.x + 0.31, it.y + 0.31, 8, 11, col, _fpShade(col, 0.7), _fpShade(col, 0.88), 2);   // a coloured band round it
    }
    if (it.arrive !== undefined && f - it.arrive < 90) { const k = (f - it.arrive) / 90, top = _fpP(it.x, it.y, 260), bot = _fpP(it.x, it.y, 0); ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(0, top[1], 0, bot[1]); g.addColorStop(0, _fpRgba(col, 0)); g.addColorStop(1, _fpRgba(col, 0.7 * (1 - k))); ctx.fillStyle = g; const w = 16 * (1 - k * 0.6); ctx.fillRect(bot[0] - w, top[1], w * 2, bot[1] - top[1]); ctx.restore(); }   // (the column of light it arrives in)
    if (_fpPickupOwn(first)) { if (it.items.length > 1) { const c = _fpP(it.x, it.y, 30); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c[0] + 12, c[1], 3, 0, 6.2832); ctx.fill(); } return; }   // (the item shows itself: no icon over it; a dot when there is more than one kind)
    const c = _fpP(it.x, it.y, 40 + bob); if (typeof invDrawIcon === "function") invDrawIcon(first, c[0], c[1], 30, f);
    const g = _fpP(it.x, it.y, 18); _fpGlow(g[0], g[1], 34 + Math.sin(f * 0.08 + it.seed) * 4, col, 0.34);
    if (it.items.length > 1) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c[0] + 14, c[1] - 11, 3, 0, 6.2832); ctx.fill(); }
}
// whether an item is drawn on the floor as itself (it has a model on the pickups sheet, and the sheet has arrived)
function _fpPickupOwn(id) { return typeof PROP_ATLAS !== "undefined" && !!PROP_ATLAS.pickups && !!PROP_ATLAS.pickups.cells[id] && typeof _psImg === "function" && typeof _psBlit === "function" && !!_psImg("pickups"); }
// each frame: take what the player walks over
function facilityPickupTick() {
    if (!_fp || !_fp.items || typeof invAdd !== "function") return;
    const f = _fpFrame();
    for (const it of _fp.items) {
        if (it.fp === "pickup" && it.taken && it.respawn && f - (it.takenAt || 0) >= it.respawn) { it.taken = false; it.said = false; it.arrive = f; }   // a spot that fills again (a repair kit's: js/facilitymap.js `respawn`)
        if (it.fp !== "pickup" || it.taken || it.fetch) continue;   // (a case someone else fetches, the power module on the catwalks: js/sidequest.js)
        if (Math.hypot(it.x - player.visualX, it.y - player.visualY) > FP_PICK_R) continue;
        if (!it.items.every(([id, n]) => invRoom(id) >= n)) { if (!it.said) { it.said = true; invSay("YOUR PACK IS FULL OF THAT", false); } continue; }
        for (const [id, n] of it.items) { invAdd(id, n); const d = itemDef(id); if (typeof floatingTexts !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 100 - 20 * it.items.indexOf(it.items.find(q => q[0] === id)), text: "+" + n + " " + d.name + (classAllows(d.classes) ? "" : "  (" + d.classes.map(className).join(" / ") + " ONLY)"), color: d.col, life: 110, vy: -0.1, size: 13 }); }
        it.taken = true; if (it.respawn) it.takenAt = f;
    }
}

// everything the tutorial paints over the scene, in screen space: the lamp's colour, the flares, a CCTV sweep's markers, the plate of the station in range
function facilityDrawOverlay() {
    if (typeof attractOn === "function" && attractOn()) return;   // (nothing is written over the picture)
    facilityDrawLampGlow(); facilityDrawFlares();
    if (typeof facilityDrawCctv === "function") facilityDrawCctv();
    if (typeof facilityDrawRelays === "function") facilityDrawRelays();
    if (typeof facilityDrawStationPrompt === "function") facilityDrawStationPrompt();
    if (typeof sqDrawOverlay === "function") sqDrawOverlay();   // what Side Quest is saying, over his plate (js/sidequest.js)
    if (typeof facilityDrawObjective === "function") facilityDrawObjective();
    if (typeof bannedCaveDraw === "function") bannedCaveDraw();   // THE BANNED CAVE gone dark (js/bannedcave.js)
    if (typeof facilityDrawPortals === "function") facilityDrawPortals();   // last: the name over a doorway, and the fade through one covers all
}
