// ─────────────────────────────────────────────────────────
//  THE FACILITY'S 3D PROPS (docs/TUTORIAL.md, "3D props")
// ─────────────────────────────────────────────────────────
// The potted plants, the lab's tank and the catwalk bridges (and the arena's missile truck and liquid tanks, gone from the map since 2026-12-13: their cells are kept on the sheets, unused) are modelled in 3D (design/props/models/*.js) and baked to sprite sheets
// (design/props/bake_props.js -> img/props/<family>.png, with where everything is in js/propatlas.js) in the game's own iso projection and scale: one world unit of the model is one tile, so a sprite is simply
// placed with the model's origin (the middle of its footprint, on the floor) at the prop's centre. This file draws them; a prop whose sheet has not arrived is drawn the old, flat way (nothing is ever missing).
//   (every other kind of prop is a sprite too: see PS_FAMILY for the sheets and the variant names.)
//   plant        one tile. Healthy (p0..p3, by the prop's seed) or dead and brown (d0, d1: the old rule, a third of them).
//   truck, tank  big. The prop is a set of one-tile CELLS (the items the game sorts by depth); each cell draws the whole sprite clipped to its own tile's column, so a unit walking round them goes in front of the
//                parts that are behind it and behind the parts in front. The round tanks add the cells round the rim that the circle only grazes, so its edge is not cut square.
//   crystalpad   THE CRYSTAL'S PAD (not a prop of the map: js/facilitystyle.js _fpStyleRigPad draws it): `pad` on the floor under the crystal (the sheet's `rig`, the crown in the ceiling with its posts, is not
//                drawn since build 2026-11-09xx); the light that moves (the chasers on the inlaid rings, the well, the lamps) is painted live on the marks the baker records. The flat drawing is kept for a sheet that has not arrived.
//   crystaltank  THE CRYSTAL'S TANK (build 2026-11-09xx): `back`, the glass's far wall and the collar it sits in, drawn with the pad; `front`, its near wall, drawn after the crystal (js/facilitystyle.js FP_TANK:
//                the liquid, its surface and the bubbles are painted live between them).
//   hazard       THE HAZARD CONTAINERS (build 2026-11-09yy; js/hazards.js): one tile, `hazard_explosive` and `hazard_corrosive` (a flask in hex armour, glowing orange or acid green); not drawn while one
//                that went off is away (js/hazards.js hazardDrawProp).
//   pickups      THE ITEMS ON THE GROUND (build 2026-11-09zz; not a prop of the map: js/facilitytutorial.js _fpDrawPickup draws them): each item that lies on the floor as itself, named by its id (scrap_metal,
//                ammo_pack, power_cell, power_module, fuel_cell, flare, mech_leg, mech_core, mutagen_sample, toxic_sample, sewer_sample); an item with no model is still the supply case.
//   bridge       a footbridge from each tank's top to the catwalks' deck: `bridges` in js/facilitymap.js, drawn as a row of one-tile pieces (mid, with a tank-end and a deck-end) at the deck's height.
// The light: a prop in the dark is dimmed by drawing its silhouette in the dark navy the flat drawing fades to, and the lit sprite over it at the room's light level (as the dimmed pen does for colours).
const PS = { dark: "#060b16" };
const _psImgs = {};
function _psImg(fam) {
    if (_psImgs[fam] !== undefined) { const e = _psImgs[fam]; if (e && e.complete && e.naturalWidth) return e; if (e && typeof startupWant === "function") startupWant(e); return null; }   // (a sheet that has not arrived: the start screen is told, while it is still finding out which sheets the first picture wants: js/init.js)
    _psImgs[fam] = null;
    if (typeof document === "undefined" || !document.createElement || typeof PROP_ATLAS === "undefined" || !PROP_ATLAS[fam]) return null;
    const im = document.createElement("img"); im.onload = () => { _psImgs[fam] = im; };   // (decoded off the main thread, so the first frame that draws it does not stall)
    im.decoding = "async";
    const p = "img/props/" + fam + ".png"; im.src = typeof imgSrc === "function" ? imgSrc(p) : p;   // (game.html preloads these same addresses: tools/images.js)
    _psImgs[fam] = im; if (typeof startupAsset === "function") startupAsset(im, "props/" + fam); return null;
}
// A SLOW DEVICE: if the game keeps running under 28 frames a second (three readings in a row, a second and a half apart, once it has settled), the graphics go to LOW for the session (no contact shadows,
// no soft glows: the settings window's GRAPHICS switch does the same by hand). It never goes back by itself, so it cannot flicker between the two.
// The answer is REMEMBERED ("conduit_fp_gfx": "low", js/facilityplay.js reads it when the facility opens), so a slow device is not slow for its first twelve seconds after every refresh; choosing HIGH in Settings is remembered too, and then
// the game never switches it by itself.
// (Read ONCE, when the facility opens, and kept in _fp.gfxSaved: a storage read in a step that runs sixty times a second, and three times that on a slow device, is a cost of its own.)
function facilityGfxSaved() { try { return localStorage.getItem("conduit_fp_gfx"); } catch (e) { return null; } }
function facilityPerfTick() {
    if (typeof gfxLow === "undefined" || gfxLow || typeof _perf === "undefined" || !_fp || _fp.gfxSaved === "high") return;
    const f = typeof frame !== "undefined" ? frame : 0; if (f < 420 || f % 90 !== 0) return;
    _fp.slow = (_fp.slow || 0) + (_perf.fps > 0 && _perf.fps < 28 ? 1 : -(_fp.slow || 0));
    if (_fp.slow >= 3) { gfxLow = true; try { localStorage.setItem("conduit_fp_gfx", "low"); } catch (e) {} if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined") floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 150, text: "SLOW DEVICE \u2014 GRAPHICS SET TO LOW", color: "#ffb347", life: 240, vy: -0.04, size: 14 }); }
}
// start loading every sheet (the facility opens: so a prop is never seen in its flat drawing for a moment before its sprite arrives)
// THE SHEETS FETCHED AS THE FACILITY OPENS. In the 2D game, all of them (game.html preloads them there). IN THE 3D GAME (`view3d`; the owner, 2027-01-01: "Do the picture sheets next") only the two its
// own screens draw from wherever you are, the pack's item icons and the pickups on the floor (PS_3D_FIRST): its props are models, and walking every room of the map it asked for 7 of the 29 sheets
// (measured, design/view3d/lighter/sheets.js); each of the others is fetched when something is first drawn from it (_psImg), a room its view has not built or the view failed.
const PS_3D_FIRST = ["itemicons", "pickups"];
function facilityPropsPreload(view3d) { if (typeof PROP_ATLAS !== "undefined") for (const fam of (view3d ? PS_3D_FIRST.filter(f => PROP_ATLAS[f]) : Object.keys(PROP_ATLAS))) _psImg(fam); }
function _psCell(fam, name) { const A = typeof PROP_ATLAS !== "undefined" ? PROP_ATLAS[fam] : null; return A && A.cells[name] ? A.cells[name] : null; }
// ONE CELL'S SLICE of a big sprite: the pixels of the sprite that lie in the column of one tile (the diamond on the floor and the same lifted as high as the sprite goes), cut once and kept, so a multi-cell prop is drawn
// with plain drawImage of small canvases and no clip per cell per frame (a clip and its restore were a fifth of the frame). ox, oy: where the cell is from the prop's centre, in tiles. Returns { cv, dx, dy } (the
// canvas, and where its top-left is from the cell's ground point; its dimmed copies in `dim`: _psDimmed) or null when nothing of the sprite is in that column.
const _psSlices = new Map();
// THE PROPS' PICTURES, BOUNDED (the owner, 2026-11-15: "every single time I be playing my game, it starts lagging, or so the frame rate dips to about half after like 5 minutes of play"): the slices, their
// silhouettes and the dimmed copies of the sprites (one for each light level a prop was ever seen at) were kept for good: after exploring the whole facility the diagnostics counted about 2,200 of them,
// 185 MB of canvases, and the more a browser holds the slower an iPad draws (and past its limit iPadOS makes no more canvases: pictures that do not come). Now each holder (a slice, or a whole sprite's
// cell with its dimmed copies) counts its pixels and the frame it was last drawn; past the budget the least recently drawn are let go, their memory released at once (as the floor tiles' and the rock
// walls' are: js/facilitydecor.js), down to three quarters of it, never one drawn this frame. One let go is cut again the next time it is drawn (the same picture). Build 2026-11-15a.
// The budget is PS_MEM.budget pixels, or `screens` times the screen's own pixels on a big screen: it must hold the busiest room's props with room to spare, or the same pictures would be cut again as the
// view moves (measured on a screen of 1180 by 820, 0.97 M px: the arena's props hold 4.7 M once its light has settled, about 7 M while it changes; most rooms under 3 M).
const PS_MEM = { budget: 12e6, screens: 12, dimHold: 60 };   // pixels (about 48 MB); frames (a second): the agent's, provisional
const _psHeld = { px: 0, all: new Set(), at: -1 };   // (the pixels held, who holds them, the frame of the last trim: one a frame at most)
function _psBudget() { const a = typeof canvas !== "undefined" && canvas && canvas.width ? canvas.width * canvas.height : 0; return Math.max(PS_MEM.budget, PS_MEM.screens * a); }
function _psHold(h, cv, f) {
    const n = cv.width * cv.height; h._px = (h._px || 0) + n; _psHeld.px += n; _psHeld.all.add(h);
    if (_psHeld.px > _psBudget() && _psHeld.at !== f) _psTrim(f);
}
function _psTrim(f) {
    _psHeld.at = f; const B = _psBudget() * 0.75, age = h => h._u <= f ? f - h._u : 1e15;   // (a stamp ahead of the clock is from before a new game set the clock back: the oldest)
    const old = []; for (const h of _psHeld.all) if (h._u !== f) old.push(h);
    old.sort((p, q) => age(q) - age(p));
    for (const h of old) { if (_psHeld.px <= B) break; _psLetGo(h); }
}
function _psLetGo(h) {
    const cs = [h.cv]; if (h.dim) for (const b in h.dim) cs.push(h.dim[b]);
    for (const c of cs) if (c) c.width = c.height = 0;
    _psHeld.px = Math.max(0, _psHeld.px - (h._px || 0)); h._px = 0; h.dim = h.dimU = null; h.dimSweep = undefined; _psHeld.all.delete(h);
    if (h._key !== undefined) { _psSlices.delete(h._key); h.cv = null; }   // (a slice: cut again when it is next drawn)
}
function _psSlice(fam, name, ox, oy, img, c, f) {
    const key = fam + "|" + name + "|" + ox + "|" + oy; let sl = _psSlices.get(key); if (sl !== undefined) return sl;
    if (_psSlices.size > 900) { for (const s of _psSlices.values()) if (s) _psLetGo(s); _psSlices.clear(); }   // (a bound on how many: they are cut again when needed)
    sl = null;
    try {
        const cx = c.ax + (ox - oy) * TILE_W, cy = c.ay + (ox + oy) * TILE_H, H = c.ay + 6;   // the cell's ground point in the sprite's own pixels, and how high the column goes
        const x0 = Math.max(0, Math.floor(cx - TILE_W)), x1 = Math.min(c.w, Math.ceil(cx + TILE_W)), y0 = Math.max(0, Math.floor(cy - TILE_H - H)), y1 = Math.min(c.h, Math.ceil(cy + TILE_H));
        if (x1 > x0 && y1 > y0) {
            const cv = document.createElement("canvas"); cv.width = x1 - x0; cv.height = y1 - y0; const g = cv.getContext("2d");
            g.beginPath(); g.moveTo(cx - TILE_W - x0, cy - y0); g.lineTo(cx - TILE_W - x0, cy - H - y0); g.lineTo(cx - x0, cy - TILE_H - H - y0); g.lineTo(cx + TILE_W - x0, cy - H - y0); g.lineTo(cx + TILE_W - x0, cy - y0); g.lineTo(cx - x0, cy + TILE_H - y0); g.closePath(); g.clip();
            g.drawImage(img, c.x + x0, c.y + y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
            // cut to what is in it
            const d = g.getImageData(0, 0, cv.width, cv.height).data; let a0 = cv.width, b0 = cv.height, a1 = -1, b1 = -1;
            for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 6) { if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
            if (a1 >= 0) { const w = a1 - a0 + 1, h = b1 - b0 + 1, o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d").drawImage(cv, a0, b0, w, h, 0, 0, w, h); sl = { cv: o, dx: x0 + a0 - cx, dy: y0 + b0 - cy, _key: key, _u: f }; }
            cv.width = cv.height = 0;   // (the uncut column, done with: its memory back now, not whenever it is collected)
        }
    } catch (e) { sl = null; }
    _psSlices.set(key, sl); if (sl) _psHold(sl, sl.cv, f); return sl;
}
// THE LIGHT: a prop in a dim room is its dark silhouette with the lit sprite over it at the room's light level k (the dimmed pen's factor, ctx._k). Drawing both every frame doubles the work of every prop in the dark
// (which is most of them), so: nearly dark (k < 0.1) is the silhouette alone, and between it is composed once per light level (k rounded to a twelfth) into a small canvas that is then drawn as one image.
// Since build 2026-11-15a the silhouette is made in that canvas (the picture, filled with the dark navy in its own alpha, then the picture over it at the light level: the same pixels as a silhouette
// kept beside it, which doubled the memory of every prop in the dark), and the copies of the levels a holder has not been drawn at for PS_MEM.dimHold frames are let go, looked at once in that time
// (a light that changed or came on leaves them behind; a whole sprite's cell is shared by every prop of that look, so the levels they are all drawn at this frame are all kept).
const PS_DIM_STEPS = 12;
function _psDimmed(h, src, sx, sy, sw, sh, bucket, f) {   // h: what keeps this picture's dimmed versions (h.dim, by bucket): a slice, or a whole sprite's cell
    const store = h.dim || (h.dim = {}); (h.dimU || (h.dimU = {}))[bucket] = f; _psDimSweep(h, f);
    let d = store[bucket]; if (d) return d;
    try {
        const c = document.createElement("canvas"); c.width = sw; c.height = sh; const g = c.getContext("2d");
        g.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); g.globalCompositeOperation = "source-in"; g.fillStyle = PS.dark; g.fillRect(0, 0, sw, sh);
        if (bucket > 0) { g.globalCompositeOperation = "source-over"; g.globalAlpha = bucket / PS_DIM_STEPS; g.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); }
        d = store[bucket] = c; _psHold(h, c, f);
    } catch (e) { d = store[bucket] = null; }
    return d;
}
function _psDimSweep(h, f) {
    const hold = PS_MEM.dimHold, fresh = u => u <= f && f - u <= hold;   // (a stamp ahead of the clock is from before a new game set it back: not fresh)
    if (!h.dim || fresh(h.dimSweep)) return; h.dimSweep = f;
    for (const b in h.dim) if (!fresh(h.dimU && h.dimU[b])) _psDimDrop(h, b);
}
function _psDimDrop(h, b) { const c = h.dim[b]; if (c) { const n = c.width * c.height; h._px -= n; _psHeld.px = Math.max(0, _psHeld.px - n); c.width = c.height = 0; } delete h.dim[b]; if (h.dimU) delete h.dimU[b]; }
// draw one sprite with the model's origin at world (x, y) on the current item's floor; `clip` (a cell's x, y) draws only that tile's column of it. Returns the sprite's top-left on screen, or null (not drawn).
function _psBlit(fam, name, x, y, clip) {
    const img = _psImg(fam), c = _psCell(fam, name); if (!img || !c) return null;
    const k = ctx._k === undefined ? 1 : ctx._k, bucket = k < 0.1 ? 0 : Math.min(PS_DIM_STEPS, Math.round(k * PS_DIM_STEPS)), f = typeof frame !== "undefined" ? frame : 0;
    if (clip) {
        const sl = _psSlice(fam, name, Math.round((clip[0] - x) * 100) / 100, Math.round((clip[1] - y) * 100) / 100, img, c, f), g = _fpP(clip[0], clip[1], 0);
        if (sl) {
            sl._u = f; const px = g[0] + sl.dx, py = g[1] + sl.dy;
            if (bucket >= PS_DIM_STEPS) { if (sl.dim) _psDimSweep(sl, f); ctx.drawImage(sl.cv, px, py); }
            else { const d = _psDimmed(sl, sl.cv, 0, 0, sl.cv.width, sl.cv.height, bucket, f); ctx.drawImage(d || sl.cv, px, py); }
        }
        if (typeof _bvNoteRect === "function") { if (sl) _bvNoteRect(g[0] + sl.dx, g[1] + sl.dy, sl.cv.width, sl.cv.height); else _bvNoteRect(g[0], g[1], 0, 0); }   // (the battle view: does this tile's column of it hide a fighter: js/battleview.js)
        const p = _fpP(x, y, 0);
        return [p[0] - c.ax, p[1] - c.ay, c];
    }
    const p = _fpP(x, y, 0), dx = p[0] - c.ax, dy = p[1] - c.ay;
    if (typeof _bvNoteRect === "function") _bvNoteRect(dx, dy, c.w, c.h);   // (the battle view: does it hide a fighter: js/battleview.js)
    if (bucket >= PS_DIM_STEPS) { if (c.dim) { c._u = f; _psDimSweep(c, f); } ctx.drawImage(img, c.x, c.y, c.w, c.h, dx, dy, c.w, c.h); }
    else { c._u = f; const d = _psDimmed(c, img, c.x, c.y, c.w, c.h, bucket, f); if (d) ctx.drawImage(d, dx, dy); else ctx.drawImage(img, c.x, c.y, c.w, c.h, dx, dy, c.w, c.h); }
    return [dx, dy, c];
}
// where a prop is: its centre (a circle's middle, else the middle of its box)
function _psCentre(id) {
    if (!_fp._psc) { _fp._psc = new Map(); for (const s of _fp.F.solids) _fp._psc.set(s.id, s.shape === "circle" ? [s.at[0], s.at[1]] : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2]); }
    return _fp._psc.get(id) || null;
}

// ── which sheet a kind of prop is on, and which variant of it a given prop is ──
// The sheets (design/props/models/<family>.js): office (the desks, consoles, server racks), lounge (the sofas, tables, vending machines...), lab (benches, the fume hood, test chambers, the generator...), tech (teleporters,
// relays, the charger, the mech bay, lockers, cabinets, display cases, the telescope, the main power junction), cargo (crates, barrels, floodlights, barriers, the warehouse's pallet racks, the supply case), cold (the Cold
// Storage's freezers and toppled racks), plant, truck, tank, bridge, holdtank (the Experiment Lab's giant holding tanks), whiteboard (the Lounge's, on its stand).
// A variant is named  kind[.WxH|.rNN][.on|.off][.sN]  : the size of the prop in tiles (WxH along x and y; rNN a round prop's radius in hundredths), its state (a relay or the charger: online or not), and a look (s0, s1...:
// a prop picks one by its id, so a row of crates is not a row of the same crate). The most specific variant that exists is used: a kind with one model for every size is just `kind`.
const PS_FAMILY = {
    reception_desk: "office", computer_desk: "office", desk: "office", console: "office", server_rack: "office",
    couch: "lounge", table: "lounge", beanbag: "lounge", pingpong: "lounge", vending: "lounge", cooler: "lounge", bin: "lounge", chair: "lounge",
    lab_bench: "lab", fume_hood: "lab", test_chamber: "lab", cart: "lab", generator: "lab", toolbox: "lab", speaker: "lab", spool: "lab",
    teleporter: "tech", charger: "tech", relay: "tech", mech_bay: "tech", locker: "tech", cabinet: "tech", display_case: "tech", telescope: "tech", junction: "tech",
    crate: "cargo", crate_stack: "cargo", barrel: "cargo", floodlight: "cargo", barrier: "cargo", pallet_rack: "cargo",
    hexcrate: "hexcargo", hexcrate_stack: "hexcargo", hexbarrel: "hexcargo", hexbarrier: "hexcargo",   // (the cargo FLUX MOVE can move, six-sided: psKind below)
    freezer_bank: "cold", toppled_rack: "cold", plant: "plant", tank: "tank", bridge: "bridge",
    hazard_explosive: "hazard", hazard_corrosive: "hazard", chest: "chest",
    holding_tank: "holdtank", whiteboard_stand: "whiteboard",   // THE NEW EXPERIMENT LAB's giant holding tanks and THE LOUNGE's whiteboard on its stand (build 2026-11-13a)
    // THE SEWER DUNGEON'S KIT (build 2026-11-17bp; docs/SEWER-PROPS.md §10; design/props/models/_sewer.js, sewer.js): kinds of its own, none of them in the map until the dungeon's builder puts
    // them there (today's Sewers keep their flat rubble, valves and gates: their kinds are rubble, valve, gate). A one-tile kind that faces a way has a _turned kind, a quarter round; a two-tile
    // kind is turned by its own size (2x1, 1x2). Each has its states (facilityPropState, below).
    drain_valve: "sewer", drain_valve_turned: "sewer", sluice_gate: "sewer", sluice_switch: "sewer", sluice_switch_turned: "sewer", floor_drain: "sewer", subway_door: "sewer", shortcut_door: "sewer",
    rubble_heap: "sewer", secret_door: "sewer", loose_slab: "sewer",
};
// THE HEXAGON GROUND FLOOR'S NEW EQUIPMENT (design/props/models/hexequip.js; docs/FACILITY.md, "The hexagon ground floor"): every kind on its sheet, the corner pieces among them (each baked turned to its corner)
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.hexequip) for (const n of Object.keys(PROP_ATLAS.hexequip.cells)) PS_FAMILY[n.split(".")[0]] = "hexequip";
// THE CARD SHOP, was THE GIFT SHOP (design/props/models/giftshop.js; docs/FACILITY.md, "The hexagon ground floor"; docs/CARD-SHOP.md): its wall displays and display islands full of packs, the counter,
// the centrepiece, and since 2026-12-05 its boxes (box_sealed, box_counter, box_case), cut-outs (cutout) and its keeper standing behind the counter (stocker)
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.giftshop) for (const n of Object.keys(PROP_ATLAS.giftshop.cells)) PS_FAMILY[n.split(".")[0]] = "giftshop";
// THE UNDERGROUND'S CASINO (design/props/models/casino.js; docs/FACILITY-CIRCUIT.md §0, The Underground, THE CASINO and JACKPOT; build after 2026-11-17kx): its slot machines on the wall,
// the roulette table, JACKPOT bolted behind his counter, and the counter: scenery for now
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.casino) for (const n of Object.keys(PROP_ATLAS.casino.cells)) PS_FAMILY[n.split(".")[0]] = "casino";
// HIT AND STAND'S CLINIC (design/props/models/clinic.js; js/clinic.js): its door, the one table on the taped line, the garage and the ward
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.clinic) for (const n of Object.keys(PROP_ATLAS.clinic.cells)) PS_FAMILY[n.split(".")[0]] = "clinic";
// SIDE QUEST'S THREE BLOCKED DRAINS (design/props/models/league.js; js/league.js)
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.league) for (const n of Object.keys(PROP_ATLAS.league.cells)) PS_FAMILY[n.split(".")[0]] = "league";
// NO REFUNDS' MACHINE (design/props/models/norefunds.js; js/norefunds.js): the old vending machine in Southwest Storage
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.norefunds) for (const n of Object.keys(PROP_ATLAS.norefunds.cells)) PS_FAMILY[n.split(".")[0]] = "norefunds";
// THE BOARD (design/props/models/flipboard.js; js/flipboard.js): the Circuit's flip board on the Main Hallway's wall
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.flipboard) for (const n of Object.keys(PROP_ATLAS.flipboard.cells)) PS_FAMILY[n.split(".")[0]] = "flipboard";
// GRAFT'S GARDEN (design/props/models/graftlab.js; js/graft.js): its tree, its pond, its beds, the old console and the humidifier
if (typeof PROP_ATLAS !== "undefined" && PROP_ATLAS.graftlab) for (const n of Object.keys(PROP_ATLAS.graftlab.cells)) PS_FAMILY[n.split(".")[0]] = "graftlab";
const _psIndex = {};
function _psNames(fam) {   // the variants of a sheet, parsed: { kind: [{ name, dims, state, style }] }
    if (_psIndex[fam]) return _psIndex[fam];
    const out = {}, A = typeof PROP_ATLAS !== "undefined" ? PROP_ATLAS[fam] : null;
    if (A) for (const name of Object.keys(A.cells)) {
        const t = name.split("."), e = { name, dims: null, state: null, style: null }; for (const x of t.slice(1)) { if (/^(\d+x\d+|r\d+)$/.test(x)) e.dims = x; else if (/^s\d+$/.test(x)) e.style = +x.slice(1); else if (/^[a-z]+$/.test(x)) e.state = x; }   // (a state is any plain word: on, off, open, empty; the sewer kit's shut, thrown, locked, cleared ...: build 2026-11-17bp)
        (out[t[0]] = out[t[0]] || []).push(e);
    }
    return (_psIndex[fam] = out);
}
// THE SIX-SIDED CARGO (build 2026-11-17ec; the owner, 2026-11-27: "when the player wants to move an object, it's an object that has that hexagonal look already to it"; draft 3 approved 2026-11-28,
// docs/FOLLOWER-UTILITIES.md §4.1): a crate, a crate stack, a barrel or a barrier that FLUX MOVE can move (a prop with a `flux` field, js/fluxmove.js) is drawn from its six-sided model
// (design/props/models/hexcargo.js), in the 2D game and the 3D view alike; every other one as before. The kind a prop is DRAWN as: its own, or "hex" + its own.
const PS_HEX_KINDS = { crate: 1, crate_stack: 1, barrel: 1, barrier: 1 };
function psKind(s) { return s && s.flux && PS_HEX_KINDS[s.kind] && PS_FAMILY["hex" + s.kind] ? "hex" + s.kind : s ? s.kind : null; }
function _psResolve(fam, kind, dims, state, seed) {
    let c = _psNames(fam)[kind]; if (!c || !c.length) return null;
    const pick = (list, key, want) => { const exact = list.filter(e => e[key] === want); return exact.length ? exact : list.filter(e => e[key] === null).length ? list.filter(e => e[key] === null) : list; };
    c = pick(c, "dims", dims); c = pick(c, "state", state);
    const styled = c.filter(e => e.style !== null).sort((a, b) => a.style - b.style); return styled.length ? styled[seed % styled.length].name : c[0].name;
}
// is a cell of a multi-cell prop on its outline (where a shadow is seen)
function _psEdgeCell(S, it) { if (S.round) return Math.hypot(it.x - S.c[0], it.y - S.c[1]) > S.round - 1.1; const b = S.bb; return it.x - 0.5 <= b[0] + 0.01 || it.x + 0.5 >= b[2] - 0.01 || it.y - 0.5 <= b[1] + 0.01 || it.y + 0.5 >= b[3] - 0.01; }
function _psHash(str) { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
// ── A PROP'S STATE, SET BY THE GAME (build 2026-11-17bp; docs/SEWER-PROPS.md §10: the sewer dungeon's kit, the owner, 2026-11-21: "create the framework so that my sewer AI can build this in 3D") ──
// A prop of a kind that has states on its sheet (a drain valve: shut, open; a sluice gate: open, shut ...) is drawn in the one it was last given, in the 2D game and in the 3D view alike;
// given none, in its kind's FIRST state on the sheet, which is how it is found. This is the LOOK only: what a state does (water, a way opened: facilitySolidOpen, js/facilityplay.js) is the
// caller's. Kept with the facility's play state (_fp.propState) and not saved: a game loaded, or begun again, has every prop as it is found (the dungeon resets on every return).
//   facilityPropStates(id)        the states a prop can be given, in its sheet's order ([] for a prop with none, or not of the sewer kit)
//   facilityPropState(id)         the one it was given, or null (as it is found)
//   facilityPropStateSet(id, st)  give it one (null: as it is found again); false, and nothing changed, for a prop that is not there or a state its kind has not
function _psStates(fam, kind, dims) { const out = []; for (const e of _psNames(fam)[kind] || []) if (e.state !== null && (e.dims === null || !dims || e.dims === dims) && out.indexOf(e.state) < 0) out.push(e.state); return out; }
const PS_STATED = { sewer: 1, clinic: 1, league: 1 };   // (the sheets whose props have states: the sewer kit's, and THE CLINIC's door)
function _psStateSolid(id) { const s = typeof _fp !== "undefined" && _fp && _fp.F ? _fp.F.solids.find(q => q.id === id) : null; return s && PS_STATED[PS_FAMILY[s.kind]] ? s : null; }
function facilityPropStates(id) { const s = _psStateSolid(id), S = s ? _psSolid(id) : null; return s ? _psStates(PS_FAMILY[s.kind], s.kind, S ? S.dims : null) : []; }
function facilityPropState(id) { const m = typeof _fp !== "undefined" && _fp ? _fp.propState : null; return (m && m[id]) || null; }
function facilityPropStateSet(id, state) {
    const all = facilityPropStates(id); if (!_psStateSolid(id) || (state != null && all.indexOf(state) < 0)) return false;
    (_fp.propState = _fp.propState || {})[id] = state || null;
    if (typeof view3dPropState === "function") view3dPropState(id, state || all[0] || null);   // (the 3D view shows that state's model: js/view3d.js)
    return true;
}
function _psSolid(id) {
    if (!_fp._pss) { _fp._pss = new Map(); for (const s of _fp.F.solids) { const w = s.shape === "circle" ? 0 : Math.round(s.bb[2] - s.bb[0]), l = s.shape === "circle" ? 0 : Math.round(s.bb[3] - s.bb[1]); _fp._pss.set(s.id, { c: s.shape === "circle" ? [s.at[0], s.at[1]] : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2], dims: s.shape === "circle" ? "r" + Math.round(s.r * 100) : w + "x" + l, multi: s.shape === "circle" || w > 1 || l > 1, bb: s.bb, round: s.shape === "circle" ? s.r : 0, dk: psKind(s) });
            if (s.flux && s.shape !== "circle" && w === 1 && l === 1 && typeof fluxPlace === "function") { const fp = fluxPlace(s); if (fp) _fp._pss.get(s.id).c = [fp.x, fp.y]; } } }   // (a one-hex prop FLUX MOVE can move: drawn on its hex's middle, js/fluxmove.js)
    return _fp._pss.get(id) || null;
}

// a soft contact shadow on the floor under every cell of a prop (a pre-rendered stamp: the sprites carry no ground shadow), drawn between the floor and the sprite
let _psShadowC = null;
function _psShadowStamp() {
    if (_psShadowC !== null) return _psShadowC || null;
    try { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(64, 32, 4, 64, 32, 64); gr.addColorStop(0, "rgba(4,8,18,0.5)"); gr.addColorStop(0.55, "rgba(4,8,18,0.28)"); gr.addColorStop(1, "rgba(4,8,18,0)");
        g.save(); g.translate(0, 32); g.scale(1, 0.5); g.translate(0, -32); g.fillStyle = gr; g.fillRect(0, -32, 128, 128); g.restore(); _psShadowC = c; } catch (e) { _psShadowC = false; }
    return _psShadowC || null;
}
function _psShadow(it) { if (typeof gfxLow !== "undefined" && gfxLow) return; /* (LOW graphics: no contact shadows) */ const st = _psShadowStamp(); if (!st) return; const p = _fpP(it.x, it.y, 0), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * 0.9; ctx.drawImage(st, p[0] - 66, p[1] - 33, 132, 66); ctx.globalAlpha = a0; }

// draw one cell of a prop from its sprite (the start of the prop drawing, js/facilityplay.js _fpDrawProp): true when it drew it (the floor under it first: a solid tile is not drawn by itself), false to let the flat drawing do it
// `whole`: the battle view draws a fading object of many tiles as its whole picture, once (js/battleview.js battleDrawsWhole): each tile's column of it overlapping the next stacks a ghost back up to nearly solid
function facilitySpriteDraw(it, whole) {
    const S0 = PS_HEX_KINDS[it.kind] && typeof _fp !== "undefined" && _fp && _fp.F ? _psSolid(it.id) : null, k = S0 && S0.dk ? S0.dk : it.kind, fam = PS_FAMILY[k]; if (!fam) return false;   // (a prop FLUX MOVE can move: its six-sided kind, psKind)
    if (k === "bridge") return !!_psBlit("bridge", it.variant, it.x, it.y);
    if (!_psImg(fam)) return false;
    const f = typeof frame !== "undefined" ? frame : 0, S = _psSolid(it.id), seed = _psHash(String(it.id));
    if (!it.spriteOnly && !whole) { _fpFloorUnder(it); if (!S || !S.multi || _psEdgeCell(S, it)) _psShadow(it); }   // (the shadow only on the cells at the prop's edge: the others are under the sprite)   // (a rim cell is ordinary floor, drawn already)
    if (k === "plant") { const dead = seed % 3 === 0; return !!_psBlit("plant", dead ? "d" + (seed % 2) : "p" + (seed % 4), it.x, it.y); }
    if (!S) return false;
    if (k === "tank") return !!_psBlit("tank", "lab", S.c[0], S.c[1], whole ? null : [it.x, it.y]);   // (the lab's tank; the arena's truck and liquid reserves went on 2026-12-13, their sheets' cells kept unused)
    const state = k === "junction" ? (typeof junctionRepaired === "function" && junctionRepaired() ? "on" : "off") : k === "charger" ? (typeof facilityFeedOn === "function" && facilityFeedOn(it.id) ? "on" : "off") : k === "chest" ? (typeof chestSpriteState === "function" ? chestSpriteState(it.id) : null) : fam === "sewer" ? facilityPropState(it.id) : null;   // (the sewer kit's: as the game last set it, facilityPropStateSet)   // (a chest: shut, opening, emptied: js/chests.js)   // (the main power junction: broken or repaired, js/stations.js)
    const name = _psResolve(fam, k, S.dims, state, seed); if (!name) return false;
    const ok = !!_psBlit(fam, name, S.c[0], S.c[1], S.multi && !whole ? [it.x, it.y] : null);
    if (ok && k === "server_rack") facilityRackLeds(it, S, seed);
    return ok;
}
// THE SERVER ROOM'S RACKS (build 2026-11-07qq, the owner: "a dark server room"): little status lights on each cell's faces that the camera sees (its east and south faces, on the prop's edge), blinking out of step,
// drawn at full brightness over the dimmed room (js/facilitystyle.js FP_ROOM_DIM). Dark while the room has no power (the blackout, before the junction is repaired). A few small dots a cell: no gradients.
const RACK_LEDS = { rows: [16, 24, 32, 40], cols: [-0.28, 0, 0.28], cols2: ["#43e0a8", "#31e8ff", "#43e0a8", "#ffb347", "#31e8ff", "#43e0a8", "#ff4a3a"] };
function facilityRackLeds(it, S, seed) {
    if (!S || !S.bb || typeof _fpP !== "function" || (typeof gfxLow !== "undefined" && gfxLow)) return;
    if (typeof facilityBlackout === "function" && facilityBlackout() && typeof _fpPowered === "function" && typeof _fpLightKey === "function" && !_fpPowered(_fpLightKey(it.room))) return;   // (no power, no lights)
    const f = typeof frame !== "undefined" ? frame : 0, faces = [];
    if (it.x + 0.5 >= S.bb[2] - 0.01) faces.push(0);   // the east face
    if (it.y + 0.5 >= S.bb[3] - 0.01) faces.push(1);   // the south face
    if (!faces.length) return;
    const draw = () => {
        const g0 = ctx.globalCompositeOperation; ctx.globalCompositeOperation = "lighter";
        for (const fc of faces) for (let r = 0; r < RACK_LEDS.rows.length; r++) for (let c = 0; c < RACK_LEDS.cols.length; c++) {
            const h = (seed + Math.round(it.x * 13) + Math.round(it.y * 7) + r * 5 + c * 3 + fc * 11) >>> 0, per = 40 + (h % 5) * 23;
            if (((f + h * 17) % per) > per * 0.62) continue;   // (off for part of its beat)
            const u = RACK_LEDS.cols[c], p = fc === 0 ? _fpP(S.bb[2] + 0.02, it.y + u, RACK_LEDS.rows[r]) : _fpP(it.x + u, S.bb[3] + 0.02, RACK_LEDS.rows[r]);
            ctx.fillStyle = RACK_LEDS.cols2[h % RACK_LEDS.cols2.length]; ctx.fillRect(p[0] - 1.2, p[1] - 1, 2.4, 2);
        }
        ctx.globalCompositeOperation = g0;
    };
    if (typeof _fpWithLight === "function") _fpWithLight(1, draw); else draw();
}
// the supply case on the floor (js/facilitytutorial.js _fpDrawPickup): its sprite, if it has arrived; false for the flat box
function facilityCaseSprite(it) { const fam = "cargo"; if (!_psImg(fam)) return false; const name = _psResolve(fam, "case", null, null, _psHash(String(it.id))); return !!(name && _psBlit(fam, name, it.x, it.y)); }
// is this one of the sprite-only cells (a tank's rim) that is nothing without its sprite?
function facilitySpriteOnly(it) { return !!it.spriteOnly; }

// the cells round a round tank's rim that its circle only grazes, so the sprite is not cut off square where the cells stop (not solid: the prop's own cells are); and the same round a prop lying at an angle
// (a toppled rack: its outline crosses tiles it does not fill, and the boxes it spilled lie beside it)
function _psRimItems(F, items) {
    const out = [];
    for (const s of F.solids) {
        const round = s.shape === "circle" && s.kind === "tank"; if (!round && !(s.tilted && PS_FAMILY[s.kind])) continue;
        const have = new Set(items.filter(i => i.fp === "prop" && i.id === s.id).map(i => i.x + "," + i.y)), R = round ? s.r + 0.9 : 1.2;
        const near = round ? (x, y) => Math.hypot(x - s.at[0], y - s.at[1]) <= R : (x, y) => _psPolyDist(x, y, s.poly) <= R;
        const x0 = round ? s.at[0] - R : s.bb[0] - R, x1 = round ? s.at[0] + R : s.bb[2] + R, y0 = round ? s.at[1] - R : s.bb[1] - R, y1 = round ? s.at[1] + R : s.bb[3] + R;
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
            if (have.has(x + "," + y) || !near(x, y)) continue;
            out.push({ type: "fp", fp: "prop", room: s.room, base: facilityLiftPx(x, y), x, y, kind: s.kind, id: s.id, spriteOnly: true, depth: x + y, seed: 0 });
        }
    }
    return out;
}
// how far a point is from a polygon (0 inside it)
function _psPolyDist(x, y, poly) {
    if (facilityPointInPoly(x, y, poly)) return 0;
    let d = Infinity; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); }
    return d;
}
// the bridges: from each named tank's east edge to the catwalks' west edge at the tank's y, a row of pieces at the arena floor's height (the sprite carries the deck's height)
function _psBridgeItems(F) {
    const out = [];
    for (const b of (F.bridges || [])) {
        const t = F.solids.find(s => s.id === b.from), cw = F.byId.get(b.to); if (!t || !cw) continue;
        const y = Math.round(t.at[1] * 2) / 2, x0 = t.at[0] + t.r - 0.35, x1 = cw.bb[0] + 0.5, n = Math.max(2, Math.round(x1 - x0)), base = facilityLiftPx(t.at[0], t.at[1]);   // (every piece on the tank's floor: the deck end's centre is just over the catwalks' edge, and their floor lifted it a deck above the rest, a piece standing off on its own)
        for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; out.push({ type: "fp", fp: "prop", room: "arena", base, x, y, kind: "bridge", variant: i === 0 ? "tank" : i === n - 1 ? "deck" : "mid", id: b.id, depth: x + y + 0.01, seed: i }); }
    }
    return out;
}
