// ─────────────────────────────────────────────────────────
//  THE BATTLE STAGE (docs/BATTLE-STAGE.md; docs/CARD-BATTLES.md §2.94)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-12: "Every single instance of a battle will take place in a predefined space that has elements including the tiles of the floor that the battle started, and some cosmetic
// items and furniture of the suiting environment"; asked how: "Cut away to it", "One size for all", "Edges only, looks". Then, the same day, asked about a battle that laid out in the Main Hallway
// from near the Crystal and ended at once: "I wanted to make little instance rooms or battlefields that are created within a room that use hex tiles and furnishings from the room it happens in";
// asked again: "Same size everywhere", "Hexagon, 9 across", "Quick flash cut", the crowd "Empty for now", the room's features "Clear field only".
//
// WHAT IT IS: a room of its own off the map (js/facilitymap.js BATTLE_STAGE_MAP, put in the map with the hexagon floor by js/facilitygrow.js), and in its middle THE FIELD: a regular hexagon of
// hexes nine across, 61 of them (BATTLE_STAGE.rings rings round the middle one). Every card battle that starts on the hexagon floor (a creature chosen, a hit, a Carrier's challenge, the Circuit's
// tutorial's matches, the test chamber, any other) cuts away to it:
//   - THE CUT (the owner: "Quick flash cut"): the screen flashes (BATTLE_STAGE.flash, a plain DOM layer's opacity: js/cardbattle.js _cbDom) and the field is there with everyone on their starting
//     hexes (your formation's, as the battle's line-up has them: js/cardbattle.js _cbLayout, which now lays the line out on the field). Back the same way: a flash and you stand where you stood.
//   - THE FIELD is the battle's only floor: every rule runs on its hexes (js/cardbattle.js _cbHexesOf gives them for the room) and its edge is the battle's edge. It is clear (the owner: "Clear
//     field only"): no wall, cover, water or prop on it, so a move that reads the room acts on open floor; what a move places itself (GLACIER WALL, a vent, an orb, murk) goes on the field's hexes.
//   - THE LOOK: its floor in the look of the place the battle started (battleStageLook: the room's floor as the 3D view draws it there; the area's name kept for the furniture), and round the
//     field's edge, never on it, pieces of that area's own furniture, for looks only (battleStageFurniture). The 3D view draws both (view3d/gameview.js stage); the 2D frame keeps the stage's
//     plain floor (it is the view's fallback, and a card battle needs the view).
//   - "AWAY" CANNOT HAPPEN: everyone of the battle is on the field, far from nothing; RUN still works (js/cardbattle.js cardBattleRun).
//   - AFTER IT you are put back exactly where you stood, your squad round you where each stood, and the enemies (fallen or not) where they stood; then the battle's own end runs as before (the
//     fallen of your squad back beside you, a robot's forms back into it...). The battle's camera eases back to the game's where you stand, under the flash.
//   - A SAVE made while on the stage is a save where you stood (battleStageSaveAt, js/facilitysave.js); a battle is not saved mid-fight, as before.
// THE CROWD (BATTLE-STAGE.md §2: a ring of robots that reacts) waits on the owner's designs ("Empty for now"): nothing is drawn for it.
// Every number here is the agent's, PROVISIONAL.
const BATTLE_STAGE = {
    on: true,
    room: "battle_stage",
    rings: 4,                    // rings of hexes round the middle one: 4 is a hexagon nine across, 61 hexes (the owner: "Hexagon, 9 across")
    flashOut: 18,                // frames the flash takes to fade (0.3 s)
    flashCol: "#eaf9ff",         // the flash's colour: a cold white
    pieces: 8,                   // pieces of furniture round the field at most
    gap: 0.7,                    // tiles of floor kept clear between the field's hexes and a piece's outline
    fieldR: 4.6,                 // tiles from the field's middle to its outermost edge (the corner hexes' middles at 4, and half a hex past them)
    big: 3.4,                    // tiles: a piece longer than this is not brought (the grand stair, a wall of shelving)
    skip: /^(grandstair|cascadewall|river|pool|gate|boss_gate|hazard_|crystal|test_chamber|mech_bay)/,   // kinds never brought: the floor's set pieces and water, a flask that goes off, the machines with a station
    // THE ROUND COURT (the owner, 2026-12-18, of the arena: "it steps down into the circular court during the battle"; docs/BATTLE-STAGE.md §4b): a battle started in the arena is fought on a round
    // court sunk under a round rim. `court`: tiles from the field's middle to the court's edge, the foot of the first ring step (the field's hexes end at fieldR, inside it); `steps` ring steps up from
    // it, `step` tiles apart and `rise` tiles of height each (as a level's height is, js/facilitymap.js), the last one's top the rim, where the arena's lamps and boulders stand round the circle.
    // Whoever stands off the field there (a robot behind its forms) stands on the step under it: battleStageLift. The agent's, provisional.
    bowl: { court: 4.9, step: 0.55, steps: 3, rise: 0.65 },
    sand: "#e3b98a",             // the field's sand on SNARE's beach, as the sunset lights it (js/snare.js)
    under: "#7d8884",            // the field's concrete in THE UNDERGROUND'S BATTLE AREA (docs/BATTLE-STAGE.md §4c)
    // THE FURNITURE STANDS ON THE FAR SIDE (the owner, 2026-12-29, of the Main Hallway's palms standing in front of the creatures in a battle: "Put those those trees on the opposite side away
    // from viewing the arena"; "Not just tutorial"): every piece stands beyond the field as the camera looks when the battle opens, none between the camera and the field. `far`: the angles a
    // piece may stand at, in degrees off the way the camera looks, in the order filled; one within `ends` degrees of the battle's line's two ends is left out (the sides stand there, a robot
    // behind its forms). Every battle on the stage, the arena's round court too. Where the camera's way is not known, `slots` as before. The agent's numbers, PROVISIONAL.
    far: [0, -38, 38, -19, 19, -57, 57, -74, 74], ends: 20,
    // A FEW LOW THINGS ON THE NEAR SIDE (the owner, 2026-12-29, of the floor left bare in front once the rest stood beyond the field: "I just need a few things on the south side of the arena that
    // will not cover up the arena like machines sofas anything that fits"): up to `near.pieces` more pieces on the camera's side, only of the kinds in `near.kinds`, the ones that stand no higher
    // than a creature's middle (sofas and seats, boxes and crates, low machines and desks), at `near.at` (degrees off the way the camera looks: 180 is straight toward it), `near.gap` tiles of
    // floor between the field and them. The place's own (its area's; if that has none so low, its room's). Which kinds count as low, and the numbers, are the agent's, PROVISIONAL.
    near: { pieces: 3, at: [146, 214, 180, 120, 240], gap: 1.0, clear: 26, first: ["hexsofaart", "couch", "beanbag", "generator", "console", "computer_desk", "desk", "garage_bench", "cart"],   // (first: the kinds taken before the rest, a sofa then a machine: "machines sofas")
        kinds: /^(couch|hexsofaart|beanbag|chair|crate|box_sealed|box_case|box_counter|chest|toolbox|bin|barrel|spool|generator|cart|computer_desk|desk|garage_bench|clinic_table|ward_bed|console|barrier|garage_drums|boulder)$/ },
    slots: [38, 90, 142, 218, 270, 322, 62, 118, 242, 298].map(d => d * Math.PI / 180),   // the angles round the field a piece may stand at, from the battle's line, in the order filled: none at the line's two ends (0 and 180), where the sides stand and a robot behind its forms
    // WHERE A CIRCUIT ROBOT STANDS (2026-12-29; the owner: a Carrier's little one looks out "curiously at the battle", and behind its forms on the screen's right the robot stood under the enemies' names):
    // behind its forms, `at` tiles from the field's middle (by the side of the screen it is on); where the camera has its side on the right, `down` degrees round the field toward the camera, under those names. No furniture at `clear`
    // (degrees round from the line, toward the camera) then, so nothing stands on it or in front of it. The agent's, provisional.
    robot: { at: { right: 5.4, left: 5.1 }, down: 34, clear: { right: [38, 62], left: [38] } },
};
const _bs = { hex: null, back: null, look: null, furn: [], flash: 0, stamp: 0, fights: 0 };

function _bsF() { return typeof frame !== "undefined" ? frame : 0; }
// is the stage in the map, and may a battle use it now? (the hexagon floor: every address since 2026-12-12; not where the 3D view is drawing the frame but has not built the stage)
function battleStageReady() {
    if (typeof showcaseOn === "function" && showcaseOn()) return false;   // (THE CATALOG'S STAGE, js/showcase.js, lays its own two out in the test chamber: no cut there)
    if (!BATTLE_STAGE.on || typeof _fp === "undefined" || !_fp || !_fp.F || !_fp.F.byId || !_fp.F.byId.has(BATTLE_STAGE.room) || !_fp.cellsP) return false;
    if (typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.covers === "function" && !VIEW3D.view.covers(BATTLE_STAGE.room)) return false;
    return true;
}
// is a battle on the stage now?
function battleStageOn() { return !!_bs.back; }
function battleStageIn(x, y) { return typeof facilityRoomIdAt === "function" && facilityRoomIdAt(x, y) === BATTLE_STAGE.room; }

// THE FIELD: its 61 hexes ({ cp, cells, keys, centre }), made once a map (the hexes in BATTLE_STAGE.rings steps of the hex nearest the room's middle; every one open floor of the room)
function _bsOdd(r) { return ((r % 2) + 2) % 2; }
function _bsCube(q, r) { const x = q - (r - _bsOdd(r)) / 2; return [x, -x - r, r]; }   // (the hexes are rows, every odd row half a hex over: js/cardbattle.js cardHexAt)
function battleStageHexes() {
    if (typeof _fp === "undefined" || !_fp || !_fp.cellsP || !_fp.F || !_fp.F.byId) return null;
    if (_bs.hex && _bs.hex.cp === _fp.cellsP) return _bs.hex;
    const R = _fp.F.byId.get(BATTLE_STAGE.room); if (!R || !R.bb || typeof cardHexQR !== "function") return null;
    const mx = (R.bb[0] + R.bb[2]) / 2, my = (R.bb[1] + R.bb[3]) / 2, c0 = cardHexQR(mx, my), k0 = _bsCube(c0[0], c0[1]), N = BATTLE_STAGE.rings, cells = [], keys = new Set();
    for (let dr = -N; dr <= N; dr++) for (let dq = -N - 1; dq <= N + 1; dq++) {
        const q = c0[0] + dq, r = c0[1] + dr, k = _bsCube(q, r), d = Math.max(Math.abs(k[0] - k0[0]), Math.abs(k[1] - k0[1]), Math.abs(k[2] - k0[2])); if (d > N) continue;
        const c = cardHexAt(q, r); if (!_fp.cellsP.has(Math.round(c[0]) + "," + Math.round(c[1]))) continue;   // (open floor of the room: the room is drawn with room to spare, so none is missed)
        cells.push(c); keys.add(q + "," + r);
    }
    _bs.hex = { cp: _fp.cellsP, cells, keys, centre: cardHexAt(c0[0], c0[1]), room: BATTLE_STAGE.room };
    return _bs.hex;
}

// THE LOOK of the place at (x, y): the room the 3D view draws there and its floor ({ key, room, area, label, kind, fa, fb, colour }), as view3d/gamemap.js gives the view a room's look: the
// room's own style (js/facilitystyleall.js FP_ROOM_STYLE), the Underground's pieces the Sewers' with their own floor colour, the floor's kind (plate, wood, grate) from the map's floors.
// THE HEXAGON FLOOR is one room: every area of it has the hallway's tiles today, so its stages share that floor and are told apart by their furniture (BATTLE-STAGE.md §6, open).
function _bsArea(room, x, y) {
    const r = _fp && _fp.F && _fp.F.byId ? _fp.F.byId.get(room) : null, A = r && r.raw && Array.isArray(r.raw.areas) ? r.raw.areas : null; if (!A || typeof facilityScale !== "function" || typeof facilityPointInPoly !== "function") return null;
    if (!r._bsAreas) Object.defineProperty(r, "_bsAreas", { value: A.map(a => ({ id: a.id, label: a.label, poly: a.poly.map(q => [q[0] / facilityScale() + 0.5, q[1] / facilityScale() + 0.5]) })), enumerable: false });
    for (const a of r._bsAreas) if (facilityPointInPoly(x, y, a.poly)) return a;
    return null;
}
function battleStageLook(x, y) {
    const room = typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(x, y) : null, F = _fp && _fp.F, S = typeof FP_ROOM_STYLE !== "undefined" ? FP_ROOM_STYLE : {};
    const st = (room && S[room]) || (room && room.slice(0, 3) === "sd_" ? S.sewers : room && room.slice(0, 3) === "hx_" ? S[room.slice(3)] || S.lab_hallway : null) || S.lab_hallway || { fa: "#d6e0e3", fb: "#b2c2c8" };
    const fl = F && F.floors ? F.floors.find(f => f.room === room) : null, kind = fl && (fl.style === "wood" || fl.style === "grate" || fl.style === "dirt") ? fl.style : "plate", colour = room && room.slice(0, 3) === "sd_" && fl && fl.colour ? fl.colour : null;
    const ar = room ? _bsArea(room, x, y) : null, label = ar ? ar.label : room && typeof facilityRoomName === "function" ? facilityRoomName(room) : room;
    const bowl = !!(F && room && (F.ramps || []).some(r => r.zone && r.zone.bowl && (r.rooms || []).includes(room)));   // (THE ARENA'S BOWL: its look on the stage, a rim of its rock round the field, 2026-12-13)
    const beach = typeof snareBeach === "function" && snareBeach();   // (SNARE's fight: the league's hologram beach, js/snare.js, view3d/beachstage.js; the owner, 2027-01-01: "SNARE's fight: full beach")
    const under = !beach && !!room && room.slice(0, 3) === "sd_";   // (THE UNDERGROUND'S BATTLE AREA, the owner, 2026-12-28: beside a channel, Side Quest at its side; its own rooms in the 3D view, js/facilitymap.js UNDER_STAGE_MAP)
    const place = !under && !beach && typeof circuitTutorialPlace === "function" && circuitTutorialPlace() || (bowl && typeof tourneyScene === "function" ? tourneyScene() : null);   // (THE BEGINNER TOURNAMENT's match: the place the arena has turned into, js/tournament.js, view3d/arenaplaces.js; flat: no ring steps, nothing of the arena's round the field. THE TUTORIAL's two battles: the ruins on the cliff, js/circuittutorial.js; the owner, 2027-01-02)
    return { key: [room, kind, st.fa, st.fb, colour || "", bowl ? "bowl" : ""].join("|") + (under ? "|under" : beach ? "|beach" : "") + (place ? "|" + place : ""), room, place, area: ar ? ar.id : null, label: label || null, kind, fa: st.fa, fb: st.fb, colour: under ? BATTLE_STAGE.under : beach ? BATTLE_STAGE.sand : colour, bowl, under, beach };
}

// THE FURNITURE: pieces of the place's own furniture (the props standing in its area of the room, else in its room) round the field, for looks only. Each kind in turn (the area's most varied
// first), a piece no longer than BATTLE_STAGE.big; each at one of the slots round the field (BATTLE_STAGE.slots), as near the field as it may be with BATTLE_STAGE.gap of floor between, inside the
// room, its front to the field's middle. [{ id (the piece it copies), kind, x, y, face (radians, as the 3D view turns a piece), r (its outline's radius) }]
function battleStageFurniture(look, turn) {   // (turn: radians the slots are turned by, so none is at the ends of the battle's line: its way, js/cardbattle.js _cbLayout)
    const H = battleStageHexes(), F = _fp && _fp.F, R = F && F.byId ? F.byId.get(BATTLE_STAGE.room) : null; if (!H || !R || !look || !look.room || look.under || look.beach || look.place) return [];
    if (look.area) _bsArea(look.room, NaN, NaN);   // (the room's areas made, if they were not)
    const src = F.byId.get(look.room), polys = look.area && src && src._bsAreas ? src._bsAreas.find(a => a.id === look.area) : null;
    const mid = s => s.shape === "circle" && s.at ? [s.at[0], s.at[1]] : s.bb ? [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2] : null;
    const size = s => s.shape === "circle" ? [2 * (s.r || 0.5), 2 * (s.r || 0.5)] : s.bb ? [s.bb[2] - s.bb[0], s.bb[3] - s.bb[1]] : [1, 1];
    const pool = (F.solids || []).filter(s => { if (!s || s.room !== look.room || !s.kind || BATTLE_STAGE.skip.test(s.kind)) return false; if (look.bowl && !(s.kind === "boulder" || s.mast)) return false;   /* (THE ARENA'S BOWL: only its boulders and its stadium lamps stand round the field, on the rim) */ const m = mid(s), z = size(s); if (!m || Math.max(z[0], z[1]) > BATTLE_STAGE.big) return false; return !polys || facilityPointInPoly(m[0], m[1], polys.poly); });
    const byKind = new Map(); for (const s of pool.slice().sort((a, b) => String(a.id) < String(b.id) ? -1 : 1)) { if (!byKind.has(s.kind)) byKind.set(s.kind, []); byKind.get(s.kind).push(s); }
    const order = [], lists = [...byKind.values()]; for (let i = 0; order.length < BATTLE_STAGE.pieces * 2 && lists.some(l => l.length > i); i++) for (const l of lists) if (l[i]) order.push(l[i]);   // (a kind each in turn)
    const c = H.centre, bx0 = R.bb[0] + 0.1, by0 = R.bb[1] + 0.1, bx1 = R.bb[2] - 0.1, by1 = R.bb[3] - 0.1, out = [];
    const clearOfField = (x, y, r) => H.cells.every(h => Math.hypot(h[0] - x, h[1] - y) >= r + 0.5 + BATTLE_STAGE.gap - 1e-6);
    const clearOfOthers = (x, y, r) => out.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + r + 0.2);
    const RS = typeof _ci !== "undefined" && _ci.active ? _bsRobotSide() : null, open = RS ? BATTLE_STAGE.robot.clear[RS.right ? "right" : "left"].map(d => RS.near * d * Math.PI / 180) : [];   // (a robot's battle: its place, and the floor in front of it, left open)
    const CS = typeof _cbCamDir === "function" && typeof _cb !== "undefined" && _cb.lay ? _bsRobotSide() : null, away = CS ? _cbCamDir(_cb.lay) + (CS.right ? Math.PI : 0) : null;   // (the way the camera looks as the battle opens: it looks across the line from the nearer of the two sides to the turn you had, _bsRobotSide's `right`; found wrong at first, 2026-12-29: with the other side the pieces all stood in front)
    const slots = away !== null ? BATTLE_STAGE.far.map(d => away + d * Math.PI / 180 - (turn || 0)).filter(a => Math.abs(Math.cos(a)) < Math.cos(BATTLE_STAGE.ends * Math.PI / 180))   /* (THE FAR SIDE: as angles from the battle's line, like `slots`) */
        : BATTLE_STAGE.slots.filter(a => !open.some(q => Math.cos(a - q) > 0.999));
    const fill = (order, slots, most, gap, near) => { let slot = 0, n = 0;
        for (const s of order) {
            if (n >= most || slot >= slots.length) break;
            const z = size(s), r = Math.hypot(z[0], z[1]) / 2;
            for (let tries = 0; tries < slots.length - slot; tries++) {
                const a = slots[slot + tries] + (turn || 0), ux = Math.cos(a), uy = Math.sin(a); let put = null;
                const d0 = look.bowl ? BATTLE_STAGE.bowl.court + (BATTLE_STAGE.bowl.steps - 1) * BATTLE_STAGE.bowl.step + 0.1 + r * 0.6 : BATTLE_STAGE.fieldR + gap + r * 0.6;   // (THE ROUND COURT: on the rim, past the last ring step, so the pieces stand round the circle)
                for (let d = d0; d <= 9; d += 0.25) { const x = c[0] + ux * d, y = c[1] + uy * d; if (x - r < bx0 || x + r > bx1 || y - r < by0 || y + r > by1) break; if (clearOfField(x, y, r) && clearOfOthers(x, y, r)) { put = [x, y]; break; } }
                if (!put) continue;
                if (tries) { const t = slots[slot + tries]; slots.splice(slot + tries, 1); slots.splice(slot, 0, t); }   // (the slot used goes first: the next piece tries the rest)
                out.push(Object.assign({ id: s.id, kind: s.kind, x: put[0], y: put[1], face: Math.atan2(c[0] - put[0], c[1] - put[1]), r }, near ? { near: true } : null)); slot++; n++; break;
            }
        } };
    fill(order, slots, BATTLE_STAGE.pieces, BATTLE_STAGE.gap, false);
    if (away !== null && BATTLE_STAGE.near.pieces > 0) {   // A FEW LOW THINGS ON THE NEAR SIDE
        const N = BATTLE_STAGE.near, low = s => N.kinds.test(s.kind) && !s.mast && !out.some(p => p.id === s.id), rad = d => d * Math.PI / 180;
        const byId = (a, b) => String(a.id) < String(b.id) ? -1 : 1, lows = pool.filter(low).sort(byId);
        if (polys) for (const s of (F.solids || []).filter(s => { if (!s || s.room !== look.room || !s.kind || BATTLE_STAGE.skip.test(s.kind)) return false; const m = mid(s), z = size(s); return !!m && Math.max(z[0], z[1]) <= BATTLE_STAGE.big && low(s); }).sort(byId)) if (lows.indexOf(s) < 0) lows.push(s);   // (its area's first, then its room's)
        const kinds = new Map(); for (const s of lows) { if (!kinds.has(s.kind)) kinds.set(s.kind, []); kinds.get(s.kind).push(s); }
        const rank = k => { const i = N.first.indexOf(k); return i < 0 ? N.first.length : i; }, ll = [...kinds.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).map(e => e[1]);   // (a sofa, a machine, then the rest: a kind each)
        const lorder = []; for (let i = 0; lorder.length < N.pieces * 3 && ll.some(l => l.length > i); i++) for (const l of ll) if (l[i]) lorder.push(l[i]);
        const bot = CS && typeof _ci !== "undefined" && _ci.active ? (CS.right ? CS.near * rad(BATTLE_STAGE.robot.down) : 0) : null;   // (a robot's place, from the line: nothing stands on it or by it)
        const nslots = N.at.map(d => away + rad(d) - (turn || 0)).filter(a => Math.abs(Math.cos(a)) < Math.cos(rad(BATTLE_STAGE.ends)) && (bot === null || Math.cos(a - bot) < Math.cos(rad(N.clear))));
        fill(lorder, nslots, N.pieces, N.gap, true);
    }
    return out;
}

// THE ROUND COURT's height at a point, in tiles of height over the court (drawing only, as every height is: js/facilityplay.js facilityLiftPx): 0 on the court and off the stage, a ring step's
// rise more past each step's foot, the rim's from the last
function battleStageLift(x, y) {
    if (!_bs.back || !_bs.look || !_bs.look.bowl || _bs.look.place || !_bs.hex) return 0;
    const c = _bs.hex.centre, B = BATTLE_STAGE.bowl, d = Math.hypot(x - c[0], y - c[1]); if (d < B.court - 0.05 || d > 12) return 0;
    return Math.min(B.steps, 1 + Math.floor((d - B.court + 0.05) / B.step)) * B.rise;
}
// THE ROBOT'S PLACE (js/circuit.js _ciBehind): { x, y, dir (to the field's middle) } on the stage, or null. The camera's side is the view's: the nearer of the two ways it can look across the line,
// unless the battle settled it (view3d/gameview.js acrossTurn); from the way js/cardbattle.js gives, the enemy's side is on the screen's right, from the other on its left
function _bsRobotSide() {   // { u: the line's way to the robot's side, near: +1 or -1, the way round the field toward the camera, right: on the screen's right }
    const L = typeof _cb !== "undefined" ? _cb.lay : null; if (!L || typeof _cbCamDir !== "function") return null;
    const w = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), d = _cbCamDir(L), a0 = Math.PI / 4 - (typeof VIEW_TURN !== "undefined" ? VIEW_TURN : 0) * Math.PI / 2, right = L.dir !== undefined || w(d - a0) <= w(d + Math.PI - a0);
    return { u: Math.atan2(L.uy, L.ux), near: right ? 1 : -1, right };
}
function battleStageRobotAt() {
    if (!_bs.back || !_bs.hex) return null; const S = _bsRobotSide(); if (!S) return null;
    const R = BATTLE_STAGE.robot, c = _bs.hex.centre, a = S.u + (S.right ? S.near * R.down * Math.PI / 180 : 0), x = c[0] + Math.cos(a) * R.at[S.right ? "right" : "left"], y = c[1] + Math.sin(a) * R.at[S.right ? "right" : "left"];
    if (typeof facilityStandOk === "function" && !facilityStandOk(x, y)) return null;
    return { x, y, dir: Math.atan2(c[1] - y, c[0] - x) };
}
// put one where it is to be (the battle's own way: js/cardbattle.js _cbLand)
function _bsPut(a, x, y) {
    if (!a) return; a.x = x; a.y = y; a.targetX = x; a.targetY = y; if ("visualX" in a || (typeof player !== "undefined" && a === player)) { a.visualX = x; a.visualY = y; }
    a.lastX = x; a.lastY = y; a.fpPath = null; a._fpPath = null; a._fpGoalAt = null; a._fpStuck = 0; if (a.job && a.job.type === "move") a.job = null;
}
// THE CUT AWAY (js/cardbattle.js _cbBegin): where everyone stood kept, the look and the furniture of the place, everyone on the field (yours on one side, theirs on the other), then the battle's
// line-up on the field's hexes (_cbLayout, _cbSnap: everyone on its starting hex at once) and the flash. False (nothing moved) when the stage cannot be used: the battle is then laid out on the map.
function battleStageEnter() {
    if (_bs.back || !battleStageReady() || typeof player === "undefined" || !player || typeof _cb === "undefined") return false;
    const H = battleStageHexes(); if (!H || H.cells.length < 1 + 3 * BATTLE_STAGE.rings * (BATTLE_STAGE.rings + 1)) return false;
    const look = battleStageLook(player.x, player.y), units = new Map();
    for (const f of (_cb.squad || [])) if (f) units.set(f, [f.x, f.y]);
    for (const a of (_cb.foes || [])) if (a) units.set(a, [a.x, a.y]);
    _bs.back = { x: player.x, y: player.y, dirX: player.dirX, dirY: player.dirY, units, robots: [] }; _bs.look = look; _bs.furn = []; _bs.stamp++; _bs.fights++;
    const c = H.centre, sq = (_cb.squad || []).filter(f => f && !f.dead), fo = (_cb.foes || []).filter(a => a && !a.dead);
    _bsPut(player, c[0] - 3, c[1]); sq.forEach((f, i) => _bsPut(f, c[0] - 2, c[1] + (i - (sq.length - 1) / 2) * 1.2)); fo.forEach((a, i) => _bsPut(a, c[0] + 2 + (i % 2), c[1] + (i - (fo.length - 1) / 2) * 1.2));   // (the two sides apart along the field: the line-up turns to face across)
    if (typeof _cbLayout === "function") _cbLayout();
    if (!_cb.lay) { battleStageLeave(true); return false; }
    if (typeof _cbSnap === "function") _cbSnap();
    _bs.furn = battleStageFurniture(look, Math.atan2(_cb.lay.uy, _cb.lay.ux));   // (the furniture once the line is laid out: none at its two ends, where a robot stands behind its forms)
    if ((look.under || look.beach || look.place) && _cb.lay.dir === undefined) _cb.lay.dir = Math.atan2(_cb.lay.ux, -_cb.lay.uy);   // (the camera's side settled, not left to the nearer turn of the map as you had it: the channel is ahead in every battle there)
    _bs.away = typeof _cbCamDir === "function" ? _cbCamDir(_cb.lay) + Math.PI : 0;   // (the way the camera looks as it opens: THE UNDERGROUND'S channel is laid on that side)
    _bs.flash = 1;
    return true;
}
// THE CUT BACK (js/cardbattle.js cardBattleEnd, cardBattleReset): everyone where they stood, the robots too (js/circuit.js circuitStageBack), the battle's camera easing back from where you stand
// (not gliding over the gap), the flash. quiet: no flash (a cut that did not happen). True when there was a stage to leave.
function battleStageLeave(quiet) {
    const B = _bs.back; if (!B) return false; _bs.back = null;
    for (const [a, p] of B.units) if (a && Number.isFinite(p[0])) _bsPut(a, p[0], p[1]);
    if (typeof player !== "undefined" && player) { _bsPut(player, B.x, B.y); if (Number.isFinite(B.dirX)) { player.dirX = B.dirX; player.dirY = B.dirY; } player._tapRun = null; }
    if (typeof circuitStageBack === "function") circuitStageBack();
    if (typeof _cb !== "undefined") { _cb.cx = B.x; _cb.cy = B.y; }   // (the battle's camera eases back where you stand, under the flash: not over the gap)
    if (!quiet) _bs.flash = 1;
    return true;
}
// where a save puts you while on the stage: where you stood ([x, y]), else null (js/facilitysave.js)
function battleStageSaveAt() { return _bs.back ? [_bs.back.x, _bs.back.y] : null; }
// the flash's strength, 0 to 1, and its step (js/cardbattle.js cardBattleTick, _cbDom)
function battleStageFlash() { return _bs.flash; }
function battleStageTick() { if (_bs.flash > 0) _bs.flash = Math.max(0, _bs.flash - 1 / BATTLE_STAGE.flashOut); }
// THE WAY A PLACE LIES: the way the camera looks as a battle opens in one, as battleStageEnter settles it with the line-up along the field, yours to the west
function battlePlaceAway() { return (typeof _cbCamDir === "function" ? _cbCamDir({ ux: 1, uy: 0, dir: Math.PI / 2 }) : Math.PI / 2) + Math.PI; }
// THE PLACE THE NEXT BATTLE WILL BE FOUGHT IN, when it is known well ahead (the tutorial's ruins), for the view to make while the game loads, not as the battle starts: { id, away, cells, centre }, or null
function battleStageNext() {
    const id = !_bs.back && typeof circuitTutorialPlaceNext === "function" ? circuitTutorialPlaceNext() : null, H = id ? battleStageHexes() : null;
    return H ? { id, away: battlePlaceAway(), centre: H.centre, cells: H.cells } : null;
}
// FOR THE 3D VIEW (view3d/gamemap.js VIEW3D_GAME.stage; view3d/gameview.js): while a battle is on the stage, its look and its furniture (stamp: new each cut), else null
function battleStageView() {
    if (!_bs.back || !_bs.look) return null; const H = battleStageHexes();
    return { stamp: _bs.stamp, look: _bs.look, furniture: _bs.furn, centre: H ? H.centre : null, cells: H ? H.cells : null, room: BATTLE_STAGE.room, bowl: _bs.look.bowl && !_bs.look.place ? BATTLE_STAGE.bowl : null, place: _bs.look.place ? { id: _bs.look.place, away: _bs.away || 0 } : null, under: _bs.look.under ? { away: _bs.away || 0 } : null, beach: _bs.look.beach ? { away: _bs.away || 0 } : null };   // (bowl: THE ROUND COURT's ring steps, for the view)
}
function battleStageUnder() { return !!(_bs.back && _bs.look && _bs.look.under); }   // a battle in THE UNDERGROUND'S BATTLE AREA
// what Side Quest watches there: whoever acts, else null; hot while the camera is on a big moment (an Ultimate, a combo, a knockout)
function battleStageWatch() { const T = typeof _cb !== "undefined" ? _cb.turn : null, a = T ? (T.who === "act" ? T.f : T.who === "foe" ? T.a : null) : null, G = typeof _cb !== "undefined" ? _cb.big : null; return { actor: a && Number.isFinite(a.x) ? a : null, hot: !!G && G.until > _bsF() }; }
// for the tests: the stage's state
function battleStageState() { return { on: !!_bs.back, look: _bs.look, furniture: _bs.furn.slice(), flash: _bs.flash, back: _bs.back ? [_bs.back.x, _bs.back.y] : null, fights: _bs.fights, field: battleStageHexes() ? battleStageHexes().cells.length : 0 }; }
