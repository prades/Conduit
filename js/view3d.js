// ─────────────────────────────────────────────────────────
//  THE 3D VIEW: the same game, drawn in 3D (docs/VIEW-3D.md)
// ─────────────────────────────────────────────────────────
// The owner, 2026-11-16, having picked the look (round 2's CRYSTAL LAB 3D, docs/STYLE-EVOLUTION.md) and tried it on a test page, asked "Can we build the full game up to this point?" and
// chose "The real game in 3D": the actual game drawn in that look, built area by area; its rules, squad, creatures, cards and saves as they are; behind a switch while it grows, the 2D game what
// players get until the owner says otherwise.
//
// THE OWNER SAID OTHERWISE, 2026-11-23: "I'd like to make the cards and the 3D the actual game now." So the view is on at the plain address over the web (js/config.js enginePlan); ?engine=2d
// is the 2D game as it was, and off the web (the tests, a file on disk) the address decides, as before.
// THE SWITCH is js/config.js VIEW3D_ON (enginePlan: the plain address over the web, or ?engine=3d; never with ?engine=2d). Off: nothing here runs, and nothing of the 3D view is fetched. On:
//   - three.js (vendor/three.min.js) and the view (dist/view3d.js, made by tools/view3d.js from view3d/ and the models) are fetched in the start screen's last wait, and the view builds its rooms
//     there (js/init.js _suAssets -> view3dPrepare). A failure never stops the game: it is drawn in 2D as ever, and VIEW3D.error says why.
//   - Every drawn frame, as the frame is cleared (js/game.js clearFrame -> view3dBegin), the game asks whether the room you are in is one the view has built (view.covers). If it is, that frame's
//     world is the view's: the game's canvas is cleared to nothing (the view's own canvas lies under it), no floor tile, wall or prop is laid out in 2D, and the view draws them, with the bodies it
//     has models for (view3dBody: the cube, the eggs and the evolved forms, the ants), from the game's own state, after the step's logic (render -> view3dDraw).
//   - Everything else is the game's own drawing, over it: the bars and plates over everyone, the effects, the panels, and the facility's items it does not build (a pickup, a station's
//     ring: view3dKeeps). The view's camera is the game's own (the same angle, the same scale, on the player), so all of it lies where it always did. One thing moves: the view
//     stands a body where the game has the unit, which is half a tile down the screen from where the 2D drawing put its feet, so what is drawn over a unit goes down with it (view3dFeet).
//   - The floor's marks that are play (pools, fire, acid, auras, the long-press ring: js/game.js drawFloorTileMarks) are drawn by the game into a layer of the view's, which lays it on
//     its floor under all that stands there (view3dDraw).
//   - The attacks it draws in 3D (view3d/attacks.js: the Frost Maw's first, then the fire line's): each effect and shot it drew this frame is the view's, and the game leaves out its 2D drawing of it (view3dOwnsFx).
//   - In a room the view has not built, the frame is drawn in 2D exactly as with the switch off.
// The view itself, and what it does and does not draw yet, is view3d/gameview.js.

const VIEW3D = { on: typeof VIEW3D_ON !== "undefined" && VIEW3D_ON === true, state: "off", error: null, view: null, showing: false, shown: 0, turn: 0, zoom: 1, twist: 0, cam: typeof ENGINE_PLAN !== "undefined" && ENGINE_PLAN && ENGINE_PLAN.cam === "low" && VIEW3D_ON === true ? "low" : null };   // (cam: "low", THE LOW CAMERA's switch, ?cam=low: js/config.js enginePlan, view3d/lowcam.js; null, the game's own)
const VIEW3D_FILES = ["vendor/three.min.js", "dist/view3d.js"];

function _view3dLoad(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = () => ok(); s.onerror = () => no(new Error("did not load: " + src)); document.head.appendChild(s); });
}
// three.js, for what draws a solid of its own (the die, js/dicecore.js): the same fetch as the view's
function view3dThree() { return _view3dLoad(VIEW3D_FILES[0]); }
function _view3dFail(e) {
    VIEW3D.state = "failed"; VIEW3D.error = String((e && e.message) || e); VIEW3D.stack = e && e.stack ? String(e.stack).slice(0, 900) : null; VIEW_TURN = 0; VIEW3D.twist = 0;   /* (stack: where, for whoever looks into it) */
    if (VIEW3D.showing) { VIEW3D.showing = false; try { VIEW3D.view.show(false); } catch (x) { /* it is going anyway */ } }
    if (typeof console !== "undefined" && console.warn) console.warn("the 3D view is off: " + VIEW3D.error);
}
// ── THE GRAPHICS TAKEN AWAY, AND THE VIEW BUILT AGAIN (the owner, 2026-12-25: "it crashed the game and it went back to the 2D") ──
// A browser short of graphics memory (an iPad above all; in the background too) takes it back from the page: the view's canvas is told ("webglcontextlost") and can draw no more. The view cannot go on
// even when it is given back: its rooms' shapes are not kept once they are on the graphics card (view3d/core.js dropArray). Until build 2026-11-17uz the world went black, then, given back, the next frame
// threw and the game was the 2D one until the page was loaded again. Now THE GAME HOLDS where it is (js/game.js gameLoop: no step, no picture; so a card battle is the same battle after), a cover over the
// world says so (#view3dBack), and the view is let go and built anew on a new canvas: after VIEW3D_BACK.waits ms, tried once each, not while the page is hidden. If none can be made it is the 2D game as
// before, and a line says to load the page again. VIEW3D.lost counts them. The waits are the agent's, PROVISIONAL.
const VIEW3D_BACK = { waits: [300, 1200, 3000, 6000] };
VIEW3D.lost = 0;
let _v3try = 0;
function view3dAway() { return VIEW3D.state === "lost"; }
function _view3dLost() {
    if (VIEW3D.state !== "ready") return false;
    VIEW3D.state = "lost"; VIEW3D.lost++; _v3try = 0; _view3dCover(true);
    const V = VIEW3D.view; VIEW3D.view = null; try { V.dispose(); } catch (e) { /* it is gone anyway */ }   // (let go first: the new one needs its room)
    _view3dBackSoon(); return true;
}
function _view3dBackSoon() { setTimeout(_view3dBack, VIEW3D_BACK.waits[Math.min(_v3try, VIEW3D_BACK.waits.length - 1)]); }
function _view3dBack() {
    if (VIEW3D.state !== "lost") return;
    if (document.hidden) { document.addEventListener("visibilitychange", () => _view3dBackSoon(), { once: true }); return; }
    try { VIEW3D.view = _view3dMake(); VIEW3D.state = "ready"; if (VIEW3D.showing) VIEW3D.view.show(true); _view3dCover(false); }
    catch (e) {
        if (++_v3try < VIEW3D_BACK.waits.length) { _view3dBackSoon(); return; }
        _view3dCover(false); _view3dFail(e);
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "THE 3D PICTURE COULD NOT COME BACK · RELOAD THE PAGE", color: "#ffe733", life: 600, vy: -0.05, size: 14 });
    }
}
function _view3dCover(on) {
    let c = document.getElementById("view3dBack"); if (!on) { if (c) c.remove(); return; } if (c || !document.body) return;
    c = document.createElement("div"); c.id = "view3dBack"; c.setAttribute("role", "status"); const b = document.createElement("b"); b.textContent = "BRINGING THE PICTURE BACK"; c.appendChild(b); document.body.appendChild(c);
}
// The view made, on a canvas of its own; if it cannot be, its canvas goes with it
function _view3dMake() {
    const cv = _view3dCanvas(); cv.addEventListener("webglcontextlost", ev => { ev.preventDefault(); if (VIEW3D.view && cv.isConnected) _view3dLost(); });
    try { return window.__view3d({ canvas: cv, game: canvas }); } catch (e) { cv.remove(); throw e; }
}
// Its own canvas, under the game's. (The game's canvas is an ordinary block of the page; one fixed in place with a layer below zero is painted under it and over the page's black.)
function _view3dCanvas() {
    const c = document.createElement("canvas"); c.id = "view3dCanvas";
    c.style.cssText = "position:fixed;left:0;top:0;z-index:-1;display:none;pointer-events:none;";
    canvas.parentNode.insertBefore(c, canvas); return c;
}
// The view's scripts fetched and its rooms built. A promise (the start screen waits for it), or null with the switch off. It always resolves.
function view3dPrepare() {
    if (!VIEW3D.on || VIEW3D.state !== "off" || typeof document === "undefined" || !document.createElement) return null;
    VIEW3D.state = "loading";
    const v = typeof BUILD_VERSION !== "undefined" ? "?v=" + BUILD_VERSION : "";
    return _view3dLoad(VIEW3D_FILES[0]).then(() => _view3dLoad(VIEW3D_FILES[1] + v)).then(() => {
        if (typeof window.__view3d !== "function") throw new Error("dist/view3d.js did not bring the view");
        if (!_fp || !_fp.F) throw new Error("the facility is not built");
        VIEW3D.state = "building";
        // (no graphics to be had just now, as after a crash that left the browser short of them: asked for again, twice)
        const make = n => { try { VIEW3D.view = _view3dMake(); VIEW3D.state = "ready"; return null; } catch (e) { if (n >= 2 || !/webgl/i.test(String((e && e.message) || e))) throw e; return new Promise(ok => setTimeout(ok, VIEW3D_BACK.waits[n])).then(() => make(n + 1)); } };
        return make(0);
    }).catch(_view3dFail);
}
// Is this frame's world the 3D view's? Decided once a drawn frame (a step with no picture keeps the last answer).
function view3dBegin() {
    _v3flat = 0; _v3iso.x = NaN;   // (THE LOW CAMERA: a frame begins with the camera's maths the path, whatever the last one left)
    if (!VIEW3D.on || VIEW3D.state !== "ready") return false;
    if (typeof _simGhost !== "undefined" && _simGhost) return VIEW3D.showing;
    let want = false;
    if (facilityPlay && _fp && _fp.F && !(typeof attractOn === "function" && attractOn())) {   // (the website's background keeps the 2D picture)
        const r = facilityRoomAt(player.x, player.y, _fp.F); want = !!r && VIEW3D.view.covers(r.id);
    }
    if (want !== VIEW3D.showing) { VIEW3D.showing = want; try { VIEW3D.view.show(want); } catch (e) { _view3dFail(e); return false; } }
    VIEW_TURN = want ? VIEW3D.turn : 0;   // (the turn only while the view shows: the 2D game has one angle, js/config.js)
    return want;
}

// THE CAMERA, turned a quarter at a time and zoomed (the owner, 2026-11-17, of the demo: "I could rotate the camera and zoom in zoom out"; asked how: "90° steps"). Only while the view shows:
// the 2D game has one angle and one scale. VIEW3D.turn 0 to 3 (js/config.js VIEW_TURN is it while the view shows: everything the game lays out on the screen goes through it, so the 2D over the
// picture lines up in each of the four views); VIEW3D.zoom how near (1 the game's own), its camera and the world's 2D drawing scaled about the screen's middle together; VIEW3D.twist (radians)
// how far a swiping finger has the camera round from its quarter turn (0 the rest of the time: the controls below).
const VIEW3D_CAM = { zoomMin: 0.6, zoomMax: 1.8, zoomStep: 1.2, swipeStart: 22, swipeDeg: 0.25, settle: 20, flick: 0.5 };   // (the agent's, provisional: px, degrees a px, degrees, px a ms)
function view3dZoom() { return VIEW3D.showing && VIEW3D.cam !== "low" ? VIEW3D.zoom : 1; }   // (THE LOW CAMERA zooms by its distance: the 2D over it is laid out through its projection, below, not scaled)
// n quarter turns (to the right, the world clockwise; less than 0, to the left)
function view3dTurnBy(n) { const q = Math.round(n); if (!VIEW3D.showing || !q) return false; VIEW3D.turn = ((VIEW3D.turn + q) % 4 + 4) % 4; VIEW_TURN = VIEW3D.turn; return true; }
function view3dZoomTo(z) { if (!VIEW3D.showing || !Number.isFinite(z)) return false; VIEW3D.zoom = Math.max(VIEW3D_CAM.zoomMin, Math.min(VIEW3D_CAM.zoomMax, z)); return true; }
function view3dZoomBy(steps) { return view3dZoomTo(VIEW3D.zoom * Math.pow(VIEW3D_CAM.zoomStep, steps)); }
// is the camera swinging round to a new quarter turn? The 2D over the picture lines up only at a quarter turn, so meanwhile it is not drawn
function view3dSwinging() { return VIEW3D.showing && !!VIEW3D.view && typeof VIEW3D.view.swinging === "function" && VIEW3D.view.swinging(); }
// THE ZOOM ON THE WORLD'S DRAWING: a context's transforms taken as within the zoom (a part that sets its own, setTransform(1, 0, 0, 1, 0, 0), as many do, is drawn zoomed too), and back
function _view3dZoomOn(g, k) { _view3dScaleOn(g, k, canvas.width / 2, canvas.height / 2); }
// the same, scaled by k about the point (cx, cy) of the screen (a unit the battle's camera has there, drawn in 2D: _view3dBattle2D)
function _view3dScaleOn(g, k, cx, cy) {
    const own = n => Object.prototype.hasOwnProperty.call(g, n) ? g[n] : undefined, set = g.setTransform, ox = cx * (1 - k), oy = cy * (1 - k);
    g.__v3z = { set: own("setTransform"), reset: own("resetTransform") };
    g.setTransform = function (a, b, c, d, e, f) { if (a && typeof a === "object") { b = a.b; c = a.c; d = a.d; e = a.e; f = a.f; a = a.a; } return set.call(this, a * k, b * k, c * k, d * k, e * k + ox, f * k + oy); };
    g.resetTransform = function () { return set.call(this, k, 0, 0, k, ox, oy); };
    g.setTransform(1, 0, 0, 1, 0, 0);
}
function _view3dZoomOff(g) {
    const o = g.__v3z; if (!o) return; delete g.__v3z;
    if (o.set) g.setTransform = o.set; else delete g.setTransform;
    if (o.reset) g.resetTransform = o.reset; else delete g.resetTransform;
    g.setTransform(1, 0, 0, 1, 0, 0);
}
let _view3dZoomed = null;
// the world's drawing begins (js/game.js render, after the frame is cleared): zoomed, if the camera is
// THE FOLLOWER'S CLOSE-UP (js/squadfly.js partyFlyTapUnit; the owner, 2026-11-23): while a squad member's card is open at the bottom, with card battles off and no battle on, the camera eases to that
// member, nearer, and holds on it as it moves and fights; when the card is put away it eases back to you. With the game's own camera the 2D over the picture is wiped meanwhile (it is laid out
// round you, not round the camera); with the low camera (?cam=low) it is laid out through the camera and stays. How near and how fast are the agent's, PROVISIONAL.
const VIEW3D_FOCUS = { zoom: 1.9, ease: 22, right: 0.16, up: 0.13 };   // (how much nearer at the full ease; frames to ease in or out; right, up: where on the screen the member stands, from the middle, of the screen's width and height: up and to the right, clear of its card at the bottom left. The owner, 2026-11-23: "make it to where the camera shifts where the middle is to somewhere more towards the top right middle ... so that you can see the creature selected")
let _v3fk = 0, _v3fx = 0, _v3fy = 0, _v3fOn = false;
function view3dFocusUnit() {
    if (!VIEW3D.showing || (typeof heOpen !== "undefined" && (heOpen || _heCam.table)) || (typeof cardBattleOn === "function" && cardBattleOn()) || (typeof cardBattleActive === "function" && cardBattleActive())) return null;   // (at the hold'em table the camera is the table's: js/holdem.js heCam)
    const f = typeof partyFlySubject === "function" ? partyFlySubject() : null; return f && !f.dead ? f : null;
}
function _view3dFocusStep() {
    const f = view3dFocusUnit(); if (f) { _v3fx = Number.isFinite(f.visualX) ? f.visualX : f.x; _v3fy = Number.isFinite(f.visualY) ? f.visualY : f.y; }
    _v3fk = f ? Math.min(1, _v3fk + 1 / VIEW3D_FOCUS.ease) : Math.max(0, _v3fk - 1 / VIEW3D_FOCUS.ease);
    { const on = _v3fk > 1e-4; if (on !== _v3fOn && typeof document !== "undefined" && document.body && document.body.classList) { _v3fOn = on; document.body.classList.toggle("sf-focus", on); } }   // (its card see-through meanwhile: game.html, 2026-11-27)
}
function view3dFocusCam() { if (!(_v3fk > 1e-4) || !VIEW3D.showing) return null; const k = _v3fk * _v3fk * (3 - 2 * _v3fk); return { k, x: _v3fx, y: _v3fy, zoom: VIEW3D_FOCUS.zoom, right: VIEW3D_FOCUS.right, up: VIEW3D_FOCUS.up }; }
function view3dWorldBegin() { _view3dFocusStep(); const k = view3dZoom(); if (k === 1 || _view3dZoomed) return; _view3dZoomed = ctx; _view3dZoomOn(ctx, k); }
// the world's drawing done (before the panels): the zoom off, the 2D over the picture wiped while the camera swings round; true while the view shows (then the network panel, which the
// world's drawing held back so that it is neither zoomed nor wiped, is drawn now)
function view3dWorldEnd() {
    if (_view3dZoomed) { _view3dZoomOff(_view3dZoomed); _view3dZoomed = null; }
    if (!VIEW3D.showing) return false;
    _v3b2d.clear();
    if (view3dSwinging()) { ctx.clearRect(0, 0, canvas.width, canvas.height); _view3dBattle2D(); if (typeof drawHazardBlasts === "function") drawHazardBlasts(); }   // (and a flask's blast, where the battle's camera has it: js/hazards.js _hzAt; build 2026-11-17hq)
    return true;
}
// IN A CARD BATTLE the 2D over the picture is wiped (above: the battle's camera is not the game's), so a fighter whose body the view does not draw (one it has no model for: a nymph, THE ANT
// QUEEN, a mantis clone, a species with no 3D body; a form whose body failed) would be drawn by no one (the owner, 2026-11-23: "I don't see the ants in the card battle viewer").
// Each such one is drawn here by the game's own 2D drawing (js/draw.js drawNPC: its body and its bars), where the battle's camera has it and at the size a tile is there; the view's bodies are
// untouched. Its look is the 2D's: a 3D body for it is a look the owner approves (docs/VIEW-3D.md "Still the game's 2D drawing").
const _v3b2d = new Set();   // (the ones drawn so this frame: view3dDrawn2D)
function _view3dBattle2D() {
    const V = VIEW3D.view; if (typeof cardBattleFighters !== "function" || !V || typeof V.screenNow !== "function" || typeof drawNPC !== "function") return;
    for (const u of cardBattleFighters()) {
        if (!u || u === player || u.dead || u._swallowedBy || V.has(u) || _v3b2d.has(u)) continue;
        const p = V.screenNow(u.x, u.y, 0), e = V.screenNow(u.x + 1, u.y, 0), f = V.screenNow(u.x, u.y + 1, 0);
        const l3 = (Math.hypot(e[0] - p[0], e[1] - p[1]) + Math.hypot(f[0] - p[0], f[1] - p[1])) / 2;
        view3dFlat(true);   // (THE LOW CAMERA: the 2D's own size is the old maths', and the fighter is laid out flat, then scaled to the camera's size there)
        try {
        const l2 = (Math.hypot(isoSX(u.x + 1, u.y) - isoSX(u.x, u.y), isoSY(u.x + 1, u.y) - isoSY(u.x, u.y)) + Math.hypot(isoSX(u.x, u.y + 1) - isoSX(u.x, u.y), isoSY(u.x, u.y + 1) - isoSY(u.x, u.y))) / 2;
        const k = l2 > 0 ? l3 / l2 : 1; if (![p[0], p[1], k].every(Number.isFinite) || !(k > 0)) continue;
        const turn = VIEW_TURN && typeof u.dirX === "number" && typeof u.dirY === "number", dx = u.dirX, dy = u.dirY;   // (faced as the turned view sees it, as js/game.js has it)
        if (turn) { u.dirX = viewTU(dx, dy); u.dirY = viewTV(dx, dy); }
        ctx.save(); _view3dScaleOn(ctx, k, p[0], p[1]);
        try { drawNPC(u, p[0], u._flight && typeof techFlightLift === "function" ? p[1] - techFlightLift(u) : p[1]); _v3b2d.add(u); }
        catch (x) { /* one unit's drawing never stops the frame */ }
        finally { _view3dZoomOff(ctx); ctx.restore(); if (turn) { u.dirX = dx; u.dirY = dy; } }
        } finally { view3dFlat(false); }
    }
}
// Was this one drawn in 2D over the battle's picture this frame (above)? (js/cardbattle.js: its reticle and its health go round it as round a body the view draws)
function view3dDrawn2D(a) { return _v3b2d.has(a); }
function view3dShowing() { return VIEW3D.showing; }
// A PROP'S STATE has been set (js/propsprites.js facilityPropStateSet; the sewer kit: docs/SEWER-PROPS.md §10): the view shows that state's model. Before the view is made there is nothing to tell: it reads each prop's state as it builds
function view3dPropState(id, state) { return !!VIEW3D.view && typeof VIEW3D.view.propState === "function" && VIEW3D.view.propState(id, state); }
// The frame's 3D picture, from the game as this step left it. tiles: the floor's tiles on the screen (js/game.js visibleTilesForDraw), whose marks go on the view's floor.
function view3dDraw(tiles) {
    _v3bf = false;
    if (!VIEW3D.showing || !VIEW3D.view) return;
    if (typeof evolveRoomShown === "function" && evolveRoomShown()) return;   // (THE EVOLVE ROOM over everything, js/evolveroom.js: the world under it is not drawn, its last picture kept)
    try { if (typeof VIEW3D.view.gfxLow === "function") VIEW3D.view.gfxLow(typeof gfxLow !== "undefined" && !!gfxLow);   // (GRAPHICS: LOW draws no shadows, switched the frame it is chosen: view3d/gameview.js; the owner, 2026-12-13: "Shadows off")
        if (typeof VIEW3D.view.edge === "function") VIEW3D.view.edge(typeof cardBattleEdgeGL === "function" ? cardBattleEdgeGL() : 0);   // (a card battle's edges on the graphics card, ?edge=gl: js/cardbattle.js)
        VIEW3D.view.draw((g, battle) => battle ? _view3dBattleFloor(g) : _view3dFloorMarks(g, tiles || visibleTilesForDraw())); VIEW3D.shown++; } catch (e) { let lost = false; try { lost = VIEW3D.view.lost(); } catch (x) { /* a view that cannot say */ } if (!lost || !_view3dLost()) _view3dFail(e); }   // (its graphics taken away in the middle of a frame: built again)
    { const t = VIEW3D.view && VIEW3D.view.stats && VIEW3D.view.stats.t; if (t && typeof perfPartAdd === "function") { perfPartAdd("v3prep", t.prep); perfPartAdd("v3shadow", t.shadow); perfPartAdd("v3scene", t.scene); perfPartAdd("v3ink", t.ink); perfPartAdd("v3comp", t.comp); } }   // (the readout's 3D, in its parts: view3d/gameview.js, view3d/core.js; js/game.js perfParts)
    _v3iso.x = NaN;   // (THE LOW CAMERA has moved: the last point asked of it is asked again)
}
// A CARD BATTLE'S LIT HEXES UNDER THE BODIES (the owner, 2026-12-19: "the tile highlight is going above the creature drawings, and it makes it to where it's really crummy looking. Fix it"):
// what the battle lights on its floor (js/cardbattle.js cardBattleFloorDraw: the auras, a dragged card's hexes, where a follower can walk, the Technicians' zones, an Ultimate's squares, a
// MODIFY card's spark) drawn into the view's layer g, which it lays on the floor alone (view3d/core.js), so a body stands over them. The game's drawing context is g meanwhile. Each frame the
// view draws the battle's floor so, view3dBattleFloorDrawn says so, and js/cardbattle.js cardBattleReticles does not draw them again over the picture (where it cannot: the ink line off)
let _v3bf = false;
function _view3dBattleFloor(g) {
    if (typeof cardBattleFloorDraw !== "function" || typeof cardBattleActive !== "function" || !cardBattleActive()) return;
    const keep = ctx; ctx = g;
    try { cardBattleFloorDraw(VIEW3D.view); _v3bf = true; } catch (e) { /* the old way draws them this frame: never the view's failure */ } finally { ctx = keep; }
}
function view3dBattleFloorDrawn() { return _v3bf; }
// THE LIT FLOOR ROUND WHAT YOU CAN USE, UNDER WHAT STANDS ON IT (the owner, 2026-12-29: js/stations.js stationFloorMarks). view3dFloorMarked: does the picture lay the floor's marks itself, so that nothing of them is drawn over it?
function _view3dRings(flat) { if (typeof stationFloorMarks === "function") stationFloorMarks(flat); if (typeof techFloorMarks === "function") techFloorMarks(flat); }
function view3dFloorMarked() { return !!(VIEW3D.showing && VIEW3D.view && VIEW3D.view.core && VIEW3D.view.core.floorOK && VIEW3D.view.core.floorOK()); }
// The floor's marks on those tiles, as js/game.js draws them on its own floor (drawFloorTileMarks), drawn into the view's layer g: the game's drawing context is g meanwhile.
function _view3dFloorMarks(g, tiles) {
    if (view3dLow()) return _view3dFloorMarksLow(g);
    const keep = ctx; ctx = g;
    try {
        tiles = tiles.slice().sort((a, b) => isoDepth(a.x, a.y) - isoDepth(b.x, b.y));   // (back to front, as the game's own list draws them, in the view's turn)
        const k = view3dZoom(); if (k !== 1) _view3dZoomOn(g, k);   // (the layer zoomed as the camera is)
        for (const t of tiles) {
            if (t.deck) continue;   // (a bridge's grating over water: none in the rooms the view has built)
            const px = isoSX(t.x, t.y) + canvas.width / 2, py = isoSY(t.x, t.y) + canvas.height / 2 - facilityLiftRel(t.x, t.y);
            drawFloorTileMarks(t, px, py, true);
        }
        _view3dRings(false);
    } finally { ctx = keep; _view3dZoomOff(g); }
}
// THE LOW CAMERA's floor marks: drawn as at the game's own angle unturned, no floor's lift, at the view's scale (VIEW3D.view.marksK) about the screen's middle: a flat picture of the floor
// round the player, which the view lays on its floor where each pixel is (view3d/gameview.js lowMarks). The tiles: every one within reach of the player that the game would draw
function _view3dFloorMarksLow(g) {
    const keep = ctx, turn = VIEW_TURN, K = VIEW3D.view.marksK || 0.5, W = canvas.width / 2, H = canvas.height / 2, R = Math.ceil(Math.min(W / TILE_W, H / TILE_H) / K) + 1, cols = tileColumns(), tiles = [];
    for (let x = Math.floor(player.visualX - R); x <= Math.ceil(player.visualX + R); x++) { const col = cols.get(x); if (col) for (const t of col) if (Math.abs(t.y - player.visualY) <= R) tiles.push(t); }
    ctx = g; VIEW_TURN = 0; view3dFlat(true);
    try {
        tiles.sort((a, b) => isoDepth(a.x, a.y) - isoDepth(b.x, b.y));
        g.setTransform(K, 0, 0, K, W * (1 - K), H * (1 - K));
        for (const t of tiles) { if (t.deck) continue; const px = isoSX(t.x, t.y), py = isoSY(t.x, t.y); if (Math.abs(px) > W / K + DRAW_CULL_SIDE || Math.abs(py) > H / K + DRAW_CULL_BOTTOM) continue;   // (the layer's own edges)
            drawFloorTileMarks(t, px + W, py + H, true); }
        _view3dRings(true);
    } finally { ctx = keep; VIEW_TURN = turn; view3dFlat(false); g.setTransform(1, 0, 0, 1, 0, 0); }
}
// How far down the screen a unit's body is in the 3D view from where the 2D drawing puts its feet (px): the view stands it where the game has it, the middle of its tile; the 2D drawing put
// its feet at the tile's top corner. What the game draws over a unit (its bars, its plate, the marks round it) goes down with it.
function view3dFeet() { return VIEW3D.showing ? TILE_H : 0; }
// ── THE LOW CAMERA (?cam=low: view3d/lowcam.js; docs/VIEW-3D.md §8): the 2D over the picture laid out through the camera. Each function answers null without it (or while the view does not
// show), and the caller then does what it always did, the game's own 2:1 maths, unchanged.
//   view3dLow()               is the low camera the frame's camera?
//   view3dToScreen(x, y, h)   WORLD TO SCREEN: where the camera, as this frame placed it, draws the point (x, y) of the world h px of height up (the game's px of height: FP_ELEV_PX a floor's
//                             step, a unit's body measured as the 2D measures it), on the game's canvas: [sx, sy]
//   view3dToWorld(sx, sy)     SCREEN TO WORLD: the floor under a point of the game's canvas (the camera's ray met with the bent floor at its own height): { x, y } of the world, or null
//   view3dScaleAt(x, y, h)    how big the 2D's px are there: the camera's px for one of the 2D's px of height at that point (1 at today's camera)
//   view3dPick(x, y, up)      the screen point a unit is tapped at: up px of height over its floor
function view3dLow() { return VIEW3D.showing && VIEW3D.cam === "low" && !!VIEW3D.view && !!VIEW3D.view.low; }
// THE GAME'S OWN PROJECTION THROUGH THE CAMERA (js/config.js isoSX, isoSY, ISO_CAM): everything 2D the game lays over the picture starts from those two (a point's place from the player, to
// which each drawing adds the screen's middle, half a tile down and the floor's lift). With the low camera the frame's, they answer so that the sum is where the camera draws that point's
// floor: the 2D is then on the picture, at the size it always had (only what is drawn through view3dItemBegin is also scaled). The camera is the last frame's (a frame's 2D list is made
// before its picture). A point behind the camera is put far off the screen.
//   view3dFlat(true) ... view3dFlat(false)   between the two the old 2:1 maths answers: a drawing laid out flat about one place and then moved there whole (view3dItemBegin, the floor's marks)
let _v3flat = 0; const _v3iso = { x: NaN, y: NaN, sx: 0, sy: 0, lift: 0 }, _v3isoP = [0, 0, 0];
function view3dFlat(on) { _v3flat = Math.max(0, _v3flat + (on ? 1 : -1)); }
function _view3dIso(x, y) { const c = _v3iso; if (c.x === x && c.y === y) return c;
    c.x = x; c.y = y; c.lift = facilityLiftPx(x, y); const p = VIEW3D.view.screenLow(x, y, c.lift, _v3isoP);
    if (p[2] > 0 && Number.isFinite(p[0]) && Number.isFinite(p[1])) { c.sx = p[0]; c.sy = p[1]; } else { c.sx = -1e6; c.sy = -1e6; }
    return c; }
if (VIEW3D.cam === "low") ISO_CAM = { on: () => _v3flat === 0 && view3dLow(), sx: (x, y) => _view3dIso(x, y).sx - canvas.width / 2, sy: (x, y) => { const c = _view3dIso(x, y); return c.sy - canvas.height / 2 - TILE_H + c.lift - _fpCam; } };
function view3dToScreen(x, y, h) { return view3dLow() ? VIEW3D.view.screenNow(x, y, h || 0) : null; }
function view3dToWorld(sx, sy) { return view3dLow() ? VIEW3D.view.floorAt(sx, sy) : null; }
function view3dScaleAt(x, y, h) { if (!view3dLow()) return 1; const a = VIEW3D.view.screenNow(x, y, h || 0), b = VIEW3D.view.screenNow(x, y, (h || 0) + 60), k = Math.hypot(b[0] - a[0], b[1] - a[1]) / 60; return Number.isFinite(k) && k > 0 ? k : 1; }
function view3dPick(x, y, up) { return view3dLow() ? VIEW3D.view.screenNow(x, y, facilityLiftPx(x, y) + (up || 0)) : null; }
// THE LOW CAMERA's 2D, LEFT OUT WHERE THE PICTURE HIDES IT (the owner, 2026-11-23: "you definitely have to remove the instances of all these highlighted tiles being visible through the walls"; "it needs
// to load less in. It's showing me staircases and spawn pads"): is a thing at (x, y) of the world not to be drawn over the picture? Behind a standing wall from the camera, past the visible distance
// (another room's sooner: LOWCAM.see, seeRoom), or under the horizon. up: tiles over its floor that are looked at (a floor's mark a little, a body its middle); room: its room's id, else found.
// False without the low camera (and in a card battle): the caller draws as ever
function view3dHides(x, y, up, room) { if (!view3dLow() || !Number.isFinite(x) || !Number.isFinite(y)) return false; const V = VIEW3D.view; if (typeof V.hides !== "function") return false;
    let rm = room; if (rm === undefined) { const r = typeof facilityRoomAt === "function" && _fp && _fp.F ? facilityRoomAt(Math.round(x), Math.round(y), _fp.F) : null; rm = r ? r.id : null; }
    return V.hides(x, y, up || 0, rm); }
// the same for a thing of the frame's list (js/game.js): a facility item by its floor (a stairwell, a station's diamond, a pickup), a unit by its body's middle; the player never
const VIEW3D_HIDE_UP = { fp: 0.05, npc: 0.6 };
function view3dHidesItem(o) { if (!o || o.type === "player" || o.type === "crystal") return false; const up = VIEW3D_HIDE_UP[o.type]; return view3dHides(o.x, o.y, up === undefined ? 0.3 : up, o.type === "fp" && o.room ? o.room : undefined); }
// a tap's tile: the floor under it (null: the game's own maths)
function view3dTapWorld(sx, sy) { if (!view3dLow()) return null; const q = VIEW3D.view.floorAt(sx, sy); return q || { x: NaN, y: NaN }; }
// THE LOW CAMERA's drawing of one thing of the frame's list (js/game.js): drawn by its own 2D drawing about its own place (ax, ay: where the 2D's maths has it), moved to where the camera
// has it and scaled as the camera's px are there. Returns the place, [px, py], with the transform on the context till view3dItemEnd
function view3dItemBegin(x, y, ax, ay) { const h = facilityLiftPx(x, y), p = VIEW3D.view.screenNow(x, y, h), k = view3dScaleAt(x, y, h); ctx.save(); ctx.translate(p[0] - ax * k, p[1] - ay * k); ctx.scale(k, k); _v3itemK = k; return k; }
function view3dItemEnd() { ctx.restore(); _v3itemK = 1; }
// THE NAME PLATE UP CLOSE (the owner's close-up, 2026-11-23: with the low camera a follower's name plate grew with the camera's nearness and filled the screen): the plate over a unit
// (js/levels.js drawUnitTag) is drawn no bigger than VIEW3D_TAG_MAX times its size; it stays where it was over the unit. (The agent's number, provisional.)
const VIEW3D_TAG_MAX = 1.3; let _v3itemK = 1;
function view3dTagScale() { return _v3itemK > VIEW3D_TAG_MAX ? VIEW3D_TAG_MAX / _v3itemK : 1; }
// the same about a thing drawn outside the frame's list (a shot, an effect): from here to view3dAtEnd it is laid out flat about (x, y) of the world, and drawn where the camera has that
// place's floor, at the camera's scale there. False without the low camera (nothing done: the caller draws as ever)
function view3dAtBegin(x, y) { if (!view3dLow() || _v3flat) return false; view3dFlat(true); view3dItemBegin(x, y, isoSX(x, y) + canvas.width / 2, isoSY(x, y) + canvas.height / 2 + TILE_H - facilityLiftRel(x, y)); return true; }
function view3dAtEnd() { view3dItemEnd(); view3dFlat(false); }
// Is this facility item (js/facilityplay.js _fp.items) still the game's to draw while the 3D view shows? One the view does not build, in a room it has built.
function view3dKeeps(it) { return VIEW3D.showing && VIEW3D.view.keeps(it); }
// Does the 3D view draw this one's body this frame (the player, a follower, a creature)? Then the 2D drawing leaves the body out and draws only what stands over it.
function view3dBody(a) { return VIEW3D.showing && VIEW3D.view.has(a); }
// How far over its feet its body's top is on the screen (px), for the bars over it.
function view3dTop(a) { return VIEW3D.view.top(a); }
// THE ATTACKS IN 3D (view3d/attacks.js; docs/VIEW-3D.md stage 5, the Frost Maw's three first): does this frame's 3D picture draw this effect of the game's (an elementEffects entry, an actor's
// icicleAttack)? Then the game leaves out its 2D drawing of it (js/elements.js drawElementEffects, js/draw.js). Asked only after the view has drawn the frame; an effect whose 3D drawing failed
// is not the view's, so the game draws it in 2D as ever.
// k: a unit's own thing the view draws for it, by kind ("fireOrbit": the Quillstone's three orbiting fireballs, js/draw.js), the unit given as o. A shot in flight (followerProjectiles) is asked as an effect is.
function view3dOwnsFx(o, k) { return VIEW3D.showing && !!o && !!VIEW3D.view && typeof VIEW3D.view.owns === "function" && VIEW3D.view.owns(o, k); }

// ── THE CAMERA'S CONTROLS (the 3D view only): four round buttons under QUESTS (turn left, turn right, zoom out, zoom in; in a card battle in the glass look, a glass bar at the top right: below); on an iPad one finger swiped sideways turns (the room goes round
// with it, and settles on a quarter turn) and two fingers pinched zoom; on a computer a drag sideways turns as a swipe does, the wheel zooms, [ and ] turn, - and = zoom, and the arrow keys do both (left and right turn, up and down zoom: 2026-12-26).
// The buttons' places and sizes are the agent's.
const _V3BTN = { r: 17, y0: 80, y: 80, xs: [28, 70, 122, 164], acts: [() => view3dTurnBy(-1), () => view3dTurnBy(1), () => view3dZoomBy(-1), () => view3dZoomBy(1)], shown: false };
// a panel up over the world (the clone bay, Settings, the INFO panel, the pack, the armoury, the class picker, the quest box: js/game.js keeps _lastPanelOpen each frame): the buttons are not
// drawn over it (nor take its taps), and two fingers, the wheel and the keys leave the camera alone
function _v3panelUp() { return (typeof _lastPanelOpen !== "undefined" && _lastPanelOpen) || (typeof infoPanelOpen !== "undefined" && infoPanelOpen) || (typeof settingsPanelOpen !== "undefined" && settingsPanelOpen); }
// (with THE DECK GAUGE up, the map and the room tag stand under QUESTS: the buttons go under them, game.html body.deckgauge)
// (asked once a refresh: the room tag's box is a layout read, which in the middle of a frame makes the browser lay the page out again; a step with no picture, before the refresh's drawn
// step, keeps the last drawn frame's answer, which is the one its taps were laid out by. 2026-12-13, measured: docs/VIEW-3D.md §9)
let _v3btnAt = -1, _v3btnV = 0;
function _v3btnTop() { const at = typeof _perf !== "undefined" && _perf ? _perf.t0 : -1; if (at > 0 && at === _v3btnAt) return _v3btnV; _v3btnAt = at; return (_v3btnV = _v3btnTop0()); }
function _v3btnTop0() { try { if (document.body && document.body.classList.contains("deckgauge")) { const z = document.getElementById("zoneLine"), r = z && z.getBoundingClientRect(); if (r && r.height > 0) return Math.round(r.bottom) + 8 + _V3BTN.r; } } catch (e) {} return _V3BTN.y0; }
// IN A CARD BATTLE, IN THE GLASS LOOK (the owner, 2026-12-21: "B: each corner a job"): the four are one glass bar of page buttons in the top right corner (#cbScreen .cb-cam, made with the
// battle screen: js/cardbattle.js _cbMake), not drawn here; shown while the view draws and no panel is up. Its turns are never dimmed: in a battle the view counts as swinging the whole time
// (view3d/gameview.js swinging: the battle's camera is not the game's), and they turn it all the same. ?glass=off keeps the round ones
function view3dCamBar() { const b = typeof document !== "undefined" ? document.body : null; return !!b && b.classList.contains("cb-on") && !b.classList.contains("noglass"); }
let _v3bar = null;
function view3dDrawButtons() {
    _V3BTN.shown = false;
    if (typeof heOpen !== "undefined" && (heOpen || _heCam.table)) return;   // (seated at the hold'em table: its camera is the table's)
    if (view3dCamBar()) { const bar = _v3bar && _v3bar.isConnected ? _v3bar : (_v3bar = document.querySelector("#cbScreen .cb-cam")); if (bar) { const on = VIEW3D.showing && !_v3panelUp(); if (bar.hidden === on) bar.hidden = !on; return; } }
    else if (_v3bar && !_v3bar.hidden) _v3bar.hidden = true;
    if (!VIEW3D.showing || _v3panelUp() || (typeof showcaseOn === "function" && showcaseOn())) return;   // (the catalog's stage turns and zooms by its own touch: js/showcase.js)
    // under QUESTS; while the dialogue's box hangs there (js/dialogue.js, drawn just before: _dlgBox), under the box
    const B = typeof _dlgBox !== "undefined" ? _dlgBox : null, R = _V3BTN.r, Y = _v3btnTop();
    _V3BTN.y = B && B.w > 0 && B.x < _V3BTN.xs[_V3BTN.xs.length - 1] + R && B.y < Y + R && B.y + B.h > Y - R ? Math.round(B.y + B.h) + 8 + R : Y;
    _V3BTN.shown = true; const { r, y, xs } = _V3BTN, sw = view3dSwinging();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round";
    xs.forEach((x, i) => {
        ctx.fillStyle = "rgba(10,16,24,0.82)"; ctx.strokeStyle = "rgba(64,224,208,0.65)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = ctx.fillStyle = sw && i < 2 ? "rgba(64,224,208,0.45)" : "#c8fff4"; ctx.lineWidth = 2.2;
        if (i < 2) {   // a turn: three quarters of a circle and its arrowhead, the way it turns
            const s = i ? 1 : -1, a0 = s > 0 ? -2.4 : -0.74, a1 = s > 0 ? 1.0 : 2.14, rr = 8, ae = s > 0 ? a1 : a0;
            ctx.beginPath(); ctx.arc(x, y, rr, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
            const hx = x + Math.cos(ae) * rr, hy = y + Math.sin(ae) * rr, tx = -Math.sin(ae) * s, ty = Math.cos(ae) * s;   // (the arrowhead along the arc's way)
            ctx.beginPath(); ctx.moveTo(hx + tx * 5, hy + ty * 5); ctx.lineTo(hx - ty * 4 - tx * 1, hy + tx * 4 - ty * 1); ctx.lineTo(hx + ty * 4 - tx * 1, hy - tx * 4 - ty * 1); ctx.closePath(); ctx.fill();
        } else { ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); if (i === 3) { ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); } ctx.stroke(); }   // (- and +)
    });
    ctx.restore();
}
// a tap (js/input.js, on the finger's lift): one of the buttons? Then it acts, and the tap is its own
function view3dButtonTap(x, y) {
    if (!_V3BTN.shown || !VIEW3D.showing) return false;
    for (let i = 0; i < _V3BTN.xs.length; i++) if (Math.hypot(x - _V3BTN.xs[i], y - _V3BTN.y) <= _V3BTN.r + 6) { _V3BTN.acts[i](); return true; }
    return false;
}
function _v3gestureTarget() { return VIEW3D.showing && !(typeof heOpen !== "undefined" && (heOpen || _heCam.table)) && !(typeof techAimActive === "function" && techAimActive()) && !_v3panelUp(); }   // (seated at the hold'em table, fingers and keys leave its camera alone)
// ONE FINGER SWIPED SIDEWAYS TURNS THE ROOM (the owner, 2026-11-17: "let's just do it where it's one finger will allow you to rotate the camera. And you swipe it"; before, two fingers twisted it,
// and before that only past 40 degrees of twist: "It won't allow me to use my fingers to rotate the screen"). On a press the game left plain (not on a creature or its card's buttons, the gun's
// shot, the dialogue's box, an aim, a ring: js/input.js), once the finger has gone VIEW3D_CAM.swipeStart px more sideways than up or down (the game's own drag: a tap stays a tap), the room goes
// round with it (VIEW3D.twist), VIEW3D_CAM.swipeDeg degrees a px, the floor in front the way the finger goes; let go, it settles on a quarter turn: the next one the way it went once
// VIEW3D_CAM.settle degrees past one, or one on if it was flicked (faster than VIEW3D_CAM.flick px a ms at the end), else back.
const _v3swipe = { id: null, x0: 0, y0: 0, on: false, x: 0, t: 0, v: 0 };
function _v3plainPress() {
    return typeof isPressing !== "undefined" && isPressing && !longHoldFired && !commandMode && !commandPendingTap
        && !(typeof _gunPressed !== "undefined" && _gunPressed) && !(typeof _targetPressed !== "undefined" && _targetPressed) && !(typeof _dlgPressed !== "undefined" && _dlgPressed)
        && !(typeof _techAimPressed !== "undefined" && _techAimPressed) && !(typeof _cloneDrag !== "undefined" && _cloneDrag);
}
// the finger down (before the game has it: x, y on the screen, t the event's time in ms), as it moves (true: the move is the swipe's), and off (true: the lift is the swipe's; flick false: a
// cancel, or a second finger, settles it without one)
function _v3swipeDown(id, x, y, t) { const S = _v3swipe; S.id = id; S.x0 = S.x = x; S.y0 = y; S.t = t; S.v = 0; S.on = false; }
function _v3swipeMove(id, x, y, t) {
    const S = _v3swipe; if (id !== S.id) return false;
    const dt = t - S.t; if (dt > 0) S.v = 0.5 * S.v + 0.5 * (x - S.x) / dt; S.x = x; S.t = t;   // (its speed sideways, px a ms, lately)
    if (!S.on) {
        const dx = x - S.x0, dy = y - S.y0;
        if (Math.abs(dx) < VIEW3D_CAM.swipeStart || Math.abs(dx) <= Math.abs(dy) || !_v3gestureTarget() || !_v3plainPress()) return false;
        S.on = true; S.x0 = x; _v3takePress(); return true;   // (the room goes round from here: no jump)
    }
    VIEW3D.twist = -(x - S.x0) * VIEW3D_CAM.swipeDeg * Math.PI / 180;   // (to the right, the floor in front goes right: the world anticlockwise, as a turn to the left)
    return true;
}
function _v3swipeUp(id, t, flick) {
    const S = _v3swipe; if (id !== S.id) return false; S.id = null; if (!S.on) return false; S.on = false;
    const q = VIEW3D.twist / (Math.PI / 2), c = 1 - VIEW3D_CAM.settle / 90; let k = q >= 0 ? Math.floor(q + c) : -Math.floor(c - q);
    if (!k && flick !== false && t - S.t < 80 && Math.abs(S.v) >= VIEW3D_CAM.flick) k = S.v > 0 ? -1 : 1;   // (flicked: one on, its way)
    VIEW3D.twist = 0; if (k) view3dTurnBy(k); return true;
}
// two fingers on the picture pinch to zoom, and only that (a, b: their places on the screen)
const _v3touch = { ptrs: new Map(), on: false, d0: 0, z0: 1, ids: new Set() };
function _v3twoStart(a, b) { const G = _v3touch; G.d0 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; G.z0 = VIEW3D.zoom; }
function _v3twoMove(a, b) { const G = _v3touch; view3dZoomTo(G.z0 * Math.hypot(b[0] - a[0], b[1] - a[1]) / G.d0); }
// the first finger's press is the gesture's now: no hold, no tap, no shot held, no lock, no box tapped (js/input.js; its lift will not reach the game); a ring its hold opened (or one
// waiting for its tap) closes with nothing done, as the game's own reset closes it (js/facilityplay.js)
function _v3takePress() {
    if (typeof isPressing !== "undefined") { isPressing = false; touchMoved = true; }
    if (typeof _gunPressed !== "undefined" && _gunPressed) { _gunPressed = false; if (typeof gunRelease === "function") gunRelease(); }
    if (typeof _targetPressed !== "undefined") _targetPressed = false;
    if (typeof _dlgPressed !== "undefined") _dlgPressed = false;
    if (typeof commandMode !== "undefined" && (commandMode || commandPendingTap)) {
        commandMode = false; commandPendingTap = false; commandTarget = null; selectedRadialAction = null; commandEnemyTarget = null; commandFollowerTarget = null;
        if (typeof commandTechTarget !== "undefined") commandTechTarget = null;
    }
}
if (VIEW3D.on && typeof canvas !== "undefined" && canvas && canvas.addEventListener) {
    const at = e => [e.clientX, e.clientY], G = _v3touch, S = _v3swipe, pair = () => [...G.ptrs.values()].slice(0, 2);
    canvas.addEventListener("pointerdown", e => {
        if (e.isPrimary) { G.ptrs.clear(); G.ids.clear(); G.on = false; }   // (a first finger: none other is down, whatever was kept of one whose lift never came)
        G.ptrs.set(e.pointerId, at(e));
        if (G.ptrs.size === 1) _v3swipeDown(e.pointerId, e.clientX, e.clientY, e.timeStamp);
        if (G.ptrs.size === 2 && !G.on && _v3gestureTarget()) {
            if (S.id !== null) _v3swipeUp(S.id, e.timeStamp, false);   // (a swipe under way settles)
            G.on = true; G.ids = new Set(G.ptrs.keys()); _v3twoStart(...pair()); _v3takePress();
            e.stopImmediatePropagation(); e.preventDefault();
        } else if (G.on) { G.ids.add(e.pointerId); if (G.ptrs.size === 2) _v3twoStart(...pair()); e.stopImmediatePropagation(); e.preventDefault(); }   // (a finger back on: a new pair, from here)
    }, { capture: true });
    canvas.addEventListener("pointermove", e => {
        if (!G.ptrs.has(e.pointerId)) return; G.ptrs.set(e.pointerId, at(e));
        if (!G.on) { if (_v3swipeMove(e.pointerId, e.clientX, e.clientY, e.timeStamp)) e.stopImmediatePropagation(); return; }   // (the swipe's moves are not the game's)
        if (!G.ids.has(e.pointerId)) return; e.stopImmediatePropagation();
        if (G.ptrs.size >= 2) _v3twoMove(...pair());
    }, { capture: true });
    const lift = e => {
        const was = G.ids.has(e.pointerId); G.ptrs.delete(e.pointerId);
        if (_v3swipeUp(e.pointerId, e.timeStamp, e.type === "pointerup")) e.stopImmediatePropagation();   // (the swipe's lift: the room settles, and the game has no tap)
        if (was) {
            G.ids.delete(e.pointerId); e.stopImmediatePropagation(); if (typeof isPressing !== "undefined") isPressing = false;
            if (G.ptrs.size >= 2) _v3twoStart(...pair());   // (a third finger's pair: no jump)
        }
        if (!G.ids.size) G.on = false;
    };
    canvas.addEventListener("pointerup", lift, { capture: true });
    canvas.addEventListener("pointercancel", lift, { capture: true });
    canvas.addEventListener("wheel", e => { if (!_v3gestureTarget()) return; e.preventDefault(); view3dZoomBy(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    window.addEventListener("keydown", e => {
        const tg = e.target && e.target.tagName; if (tg === "INPUT" || tg === "TEXTAREA" || e.metaKey || e.ctrlKey || !_v3gestureTarget()) return;
        // THE ARROW KEYS (the owner, 2026-12-26: "allow players who play on the PC, let them move the camera and zoom in and out with the arrow keys"): left and right turn, up and down zoom in and
        // out; not on the catalog's stage (its own keys, js/showcase.js) nor while the dice's cards are stepped through (js/diceroll.js)
        const arrows = !(typeof showcaseOn === "function" && showcaseOn()) && !(typeof diceShowOn === "function" && diceShowOn());
        if (e.key === "[" || (arrows && e.key === "ArrowLeft")) view3dTurnBy(-1); else if (e.key === "]" || (arrows && e.key === "ArrowRight")) view3dTurnBy(1); else if (e.key === "-" || (arrows && e.key === "ArrowDown")) view3dZoomBy(-1); else if (e.key === "=" || e.key === "+" || (arrows && e.key === "ArrowUp")) view3dZoomBy(1); else return;
        e.preventDefault();
    });
}
