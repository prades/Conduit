// ─────────────────────────────────────────────────────────
//  THE FACILITY'S ROOM TAG AND NETWORK PANEL (docs/TUTORIAL.md, "The network and the room tag")
// ─────────────────────────────────────────────────────────
// In the facility the two readouts at the top right of the screen mean the facility:
//   THE ROOM TAG (the plate at the top right; its element is still #zoneInfo) names the room the player is in, at each moment (a doorway keeps the room just left).
//   THE NETWORK PANEL (the dial and the lines under it) is the power grid: each RELAY feeds a few rooms, and is online once it is repaired. The dial's OUTER RING is THE CRYSTAL'S CHARGE (the owner, 2026-11-01:
//   "it's tied to the network meter at the top now"; js/crystalpower.js: 24 segments lit by its share, a tick at the reserve, the middle its percent); its inner ring the ROOMS that have power again. The state is
//   OFFLINE (no relay), PARTIAL (some) or ONLINE (all, and the blackout is over), and the relays and rooms are lines under it; below them one line for the room the player stands in (it has power or it has none).
//   A TAP on the panel charges the Crystal: ◆50 for +75% (crystalBuyCharge). (The outer ring was the relays online, and the panel was not tapped.)
// Both read the same data as the rest of the facility: F.relays (js/facilitymap.js), relayOnline (js/stations.js) and the powered rooms (_fp.tut.powered, js/facilitytutorial.js).
const FP_ROOM_TAG = {
    crystal_chamber: "Crystal Chamber", teleport_room_1: "Teleport Room 1", front_lobby: "Server Room", security_room: "Security Room", show_room: "Warehouse", lab_hallway: "Main Hallway",
    experiment_lab: "Experiment Lab", lounge: "The Lounge", lab_passage: "Lab Passage", teleport_stair_room: "Stair Room", teleport_room_2: "Teleport Room 2", observation_deck: "Observation Deck", armory: "Armory",
    catwalks: "Catwalks", catwalk_spur: "Catwalk Spur", arena: "Arena", cold_storage: "Cold Storage", cold_tunnel: "Ice Tunnel", cold_annex: "Cold Storage", sewers: "Sewers",
    subway_platform: "Subway Platform", subway_tracks: "Subway Tracks",   // (the subway off the Sewers, build 2026-11-15c: docs/FACILITY.md; the names provisional)
    battle_stage: "Battle Stage",   // (THE BATTLE STAGE, js/battlestage.js: its tag is hidden in a battle with the rest of the HUD; the name the agent's, provisional)
};

const FP_NET_STATES = {
    offline: { label: "OFFLINE", col: "#6a7aa0" },
    partial: { label: "PARTIAL", col: "#ffe733" },
    online:  { label: "ONLINE",  col: "#19e6c1" },
};
// text with a dark outline, so it reads over the floor (there is no box behind the panel); and the same shrunk until it fits maxW
function _netText(text, x, y, size, col, align, mono) {
    ctx.save(); ctx.font = mono ? uiMono(size) : uiFont(size); ctx.textAlign = align || "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, size * 0.3); ctx.strokeStyle = "rgba(4,6,14,0.92)"; ctx.strokeText(text, x, y);
    ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore();
}
function _netTextFit(text, x, y, size, col, align, maxW, mono) {
    ctx.save(); ctx.font = mono ? uiMono(size) : uiFont(size); const w = ctx.measureText(text).width; ctx.restore();
    _netText(text, x, y, w > maxW ? Math.max(9, Math.floor(size * maxW / w)) : size, col, align, mono);
}
// The room tag's box on the page (the HUD is page elements over the canvas), or null.
function _netZoneRect() {
    try { const e = document.getElementById("zoneInfo"); if (!e) return null; const r = e.getBoundingClientRect(); return r.height > 0 && isFinite(r.bottom) && r.bottom < canvas.height * 0.5 ? r : null; } catch (err) { return null; }
}
// (a room of THE SEWER DUNGEON, id sd_: the name its map gives it, not one made from its id, "Sd West Walk N": js/facilityplay.js sewerDungeonRoomName, docs/SEWER-DUNGEON.md)
function facilityRoomName(id) { if (typeof id === "string" && (id.slice(0, 3) === "sd_" || id.slice(0, 3) === "hx_" || (typeof _fp !== "undefined" && _fp && _fp.F && _fp.F.byId && _fp.F.byId.get(id) && _fp.F.byId.get(id).raw && _fp.F.byId.get(id).raw.hex_floor)) && typeof sewerDungeonRoomName === "function") return sewerDungeonRoomName(id);   /* (and THE HEXAGON GROUND FLOOR's, id hx_: its map's name too) */
    return FP_ROOM_TAG[id] || String(id || "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()); }
// the room the player is in now (a doorway keeps the last), as the tag says it
function facilityZoneName() {
    if (typeof facilityPlay === "undefined" || !facilityPlay || !_fp || !_fp.F) return null;
    const r = facilityRoomAt(player.visualX, player.visualY, _fp.F); if (r) _fp.zoneRoom = r.id;
    const area = _fp.zoneRoom ? facilityAreaAt(player.visualX, player.visualY, _fp.zoneRoom) : null;   // (a named part of a room: the Sewers' Nest)
    const hx = !area && _fp.zoneRoom ? facilityHexAreaAt(player.visualX, player.visualY, _fp.zoneRoom) : null;   // (THE HEXAGON GROUND FLOOR, one room: the name of its area you stand in)
    return area ? area.label : hx ? hx : _fp.zoneRoom ? facilityRoomName(_fp.zoneRoom) : null;
}
// THE HEXAGON GROUND FLOOR's areas (js/hexfloormap.js, the room's `areas`: tools/hexfloor.js): the name of the one (x, y) is in, or null (the floor's own label then, "Facility"). Their outlines in tiles, made once.
function facilityHexAreaAt(x, y, room) {
    const r = _fp && _fp.F && _fp.F.byId ? _fp.F.byId.get(room) : null, A = r && r.raw && r.raw.hex_floor && Array.isArray(r.raw.areas) ? r.raw.areas : null; if (!A || typeof facilityScale !== "function") return null;
    for (const a of facilityHexParts(r)) if (facilityPointInPoly(x, y, a.poly)) return a.label;
    return null;
}
// its named parts, [{ label, poly }] in the world's tiles (js/facility.js draws them on the map too); null for a room without
function facilityHexParts(r) {
    const A = r && r.raw && r.raw.hex_floor && Array.isArray(r.raw.areas) ? r.raw.areas : null; if (!A || typeof facilityScale !== "function") return null;
    if (!r._hexAreas) Object.defineProperty(r, "_hexAreas", { value: A.map(a => ({ label: a.label, poly: a.poly.map(q => [q[0] / facilityScale() + 0.5, q[1] / facilityScale() + 0.5]) })), enumerable: false });
    return r._hexAreas;
}
// a named AREA of a room the point is in (decor of kind `area`: a rectangle with a label; the Sewers' east end is THE NEST, js/population.js), or null
function facilityAreaAt(x, y, room) {
    if (!_fp || !_fp.F) return null;
    for (const d of _fp.F.decor || []) if (d.kind === "area" && d.rect && (!room || d.room === room) && x >= d.rect[0] && x <= d.rect[2] && y >= d.rect[1] && y <= d.rect[3]) return d;
    return null;
}
// the grid as numbers: the relays with their state, and the rooms that have power
function facilityNetState() {
    const F = _fp.F, zones = (F.relays || []).map(r => ({ id: r.id, name: String(r.name || r.id).replace(/ RELAY$/, ""), on: relayOnline(r.id) })), rooms = F.rooms.filter(r => r.id.slice(0, 8) !== "sd_stage" && r.id !== "sd_banned_cave").map(r => r.id);   // (not THE UNDERGROUND's battle area, js/facilitymap.js UNDER_STAGE_MAP: nobody visits it)
    const key = id => (typeof _fpLightKey === "function" ? _fpLightKey(id) : id), lit = id => !facilityBlackout() || _fp.tut.powered.has(key(id));
    const here = _fp.zoneRoom || null, on = zones.filter(z => z.on).length, powered = rooms.filter(lit).length;
    const state = !zones.length || on === 0 ? "offline" : on < zones.length ? "partial" : "online";
    return { zones, on, rooms: rooms.length, powered, state, here, herePowered: here ? lit(here) : false, charge: typeof crystalCharge === "function" ? crystalCharge() : 1 };
}

function _fnDial(cx, cy, N, S) {
    const TAU = Math.PI * 2, top = -Math.PI / 2, R1 = 40, R2 = 28, SEGS = 24, seg = TAU * R1 / SEGS;
    const g = ctx.createRadialGradient(cx, cy, R2 * 0.4, cx, cy, R1 + 18); g.addColorStop(0, "rgba(4,6,14,0.62)"); g.addColorStop(0.75, "rgba(4,6,14,0.38)"); g.addColorStop(1, "rgba(4,6,14,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R1 + 18, 0, TAU); ctx.fill();
    ctx.save(); ctx.lineCap = "butt"; ctx.lineWidth = 9; ctx.setLineDash([seg * 0.78, seg * 0.22]);
    ctx.strokeStyle = "rgba(14,22,46,0.85)"; ctx.beginPath(); ctx.arc(cx, cy, R1, top, top + TAU); ctx.stroke();
    const ch = Math.max(0, Math.min(1, N.charge)), lit = Math.ceil(SEGS * ch - 1e-6), rv = typeof CRYSTAL_POWER !== "undefined" ? CRYSTAL_POWER.reserve : 0.1;   // THE CRYSTAL'S CHARGE (js/crystalpower.js)
    const cc = ch > 0.5 ? "#5fe0c8" : ch > 0.25 ? "#ffd34d" : ch > rv ? "#ff9a4a" : "#ff4a3a";
    if (lit > 0) { ctx.strokeStyle = cc; ctx.beginPath(); ctx.arc(cx, cy, R1, top, top + lit * TAU / SEGS); ctx.stroke(); }
    ctx.setLineDash([]); ctx.lineWidth = 2; ctx.strokeStyle = "#ff4a3a"; const ra = top + rv * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ra) * (R1 - 7), cy + Math.sin(ra) * (R1 - 7)); ctx.lineTo(cx + Math.cos(ra) * (R1 + 7), cy + Math.sin(ra) * (R1 + 7)); ctx.stroke();   // (the reserve)
    ctx.setLineDash([]); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(14,22,46,0.85)"; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, TAU); ctx.stroke();
    const rf = N.rooms ? N.powered / N.rooms : 0; if (rf > 0) { ctx.strokeStyle = "#ffd34d"; ctx.beginPath(); ctx.arc(cx, cy, R2, top, top + rf * TAU); ctx.stroke(); }
    ctx.lineWidth = 1.5; ctx.strokeStyle = S.col; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(cx, cy, R1 + 6.5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(cx, cy, R2 - 5, 0, TAU); ctx.stroke();
    ctx.restore();
    _netText(Math.round(ch * 100) + "%", cx, cy - 3, 17, ch > rv ? "#fff" : "#ff6a4a", "center"); _netText("CRYSTAL", cx, cy + 12, 8, "#9fb4d8", "center", true);
}
// THE DECK GAUGE (the owner, 2026-12-12: "Make the crystal gauge at the top right [...] show deck details in the same sort of radial format"; asked: "Energy by element, Energy vs tactics, Card count,
// Win chance", the Crystal's charge "Replace it" (nothing in the new game drains it: js/crystalpower.js crystalSafe), a tap "Open current equipped deck"). On the hexagon floor, the deck in use (js/decks.js):
//   THE OUTER RING   its energy cards by element, a segment of each element's colour for its share (neutral in grey)
//   THE INNER RING   energy chips (teal) against cards (gold), by count (ENERGY CHIPS AND CARDS on screen since 2026-12-20)
//   THE MIDDLE       how many cards it holds; under the dial its name and its win chance
//   THE WIN CHANCE   (the agent's, PROVISIONAL: the formula is open, docs/CARD-MARKET.md §2d) the mean market rating of its tactic cards (js/cardmarket.js marketRating; an energy card is not rated)
//                    against an even field (CARD_MARKET.start), as chess reads two ratings: 1 / (1 + 10^((start - mean) / 400)). Levels are not counted yet. No tactic card: no chance shown ("—").
function deckGaugeState() {
    const d = typeof deckActive === "function" ? deckActive() : null, els = [], start = typeof CARD_MARKET !== "undefined" ? CARD_MARKET.start : 1000;
    let energy = 0, tactic = 0, rSum = 0;
    if (d && d.cards) for (const key in d.cards) {
        const n = Math.max(0, d.cards[key] | 0), k = deckKeyKind(key); if (!n) continue;
        if (k === "energy") { energy += n; const el = deckKeyId(key), e = els.find(q => q.el === el); if (e) e.n += n; else els.push({ el, n }); }
        else if (k === "tactic") { tactic += n; rSum += n * (typeof marketRating === "function" ? marketRating(key) : start); }
    }
    els.sort((a, b) => b.n - a.n || (a.el < b.el ? -1 : 1));
    const win = tactic ? 1 / (1 + Math.pow(10, (start - rSum / tactic) / 400)) : null;
    return { name: d ? d.name : "NO DECK", count: energy + tactic, energy, tactic, els, win };
}
function _fnDeckDial(cx, cy, W) {
    const D = deckGaugeState(), TAU = Math.PI * 2, top = -Math.PI / 2, R1 = 40, R2 = 28;
    const g = ctx.createRadialGradient(cx, cy, R2 * 0.4, cx, cy, R1 + 18); g.addColorStop(0, "rgba(4,6,14,0.62)"); g.addColorStop(0.75, "rgba(4,6,14,0.38)"); g.addColorStop(1, "rgba(4,6,14,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R1 + 18, 0, TAU); ctx.fill();
    ctx.lineCap = "butt"; ctx.lineWidth = 9; ctx.strokeStyle = "rgba(14,22,46,0.85)"; ctx.beginPath(); ctx.arc(cx, cy, R1, 0, TAU); ctx.stroke();
    if (D.energy) { let a = top; const gap = D.els.length > 1 ? 0.04 : 0; for (const e of D.els) { const sw = TAU * e.n / D.energy; ctx.strokeStyle = e.el === ENERGY_NONE ? "#cfd8e3" : energyColor(e.el); ctx.beginPath(); ctx.arc(cx, cy, R1, a + gap / 2, a + sw - gap / 2); ctx.stroke(); a += sw; } }
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(14,22,46,0.85)"; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, TAU); ctx.stroke();
    if (D.count) { const ef = D.energy / D.count; if (ef > 0) { ctx.strokeStyle = "#5fe0c8"; ctx.beginPath(); ctx.arc(cx, cy, R2, top, top + ef * TAU); ctx.stroke(); } if (ef < 1) { ctx.strokeStyle = "#ffd34d"; ctx.beginPath(); ctx.arc(cx, cy, R2, top + ef * TAU, top + TAU); ctx.stroke(); } }
    ctx.lineWidth = 1.5; ctx.strokeStyle = "#5fe0c8"; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(cx, cy, R1 + 6.5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(cx, cy, R2 - 5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    _netText(String(D.count), cx, cy - 3, 17, "#fff", "center"); _netText("IN DECK", cx, cy + 12, 8, "#9fb4d8", "center", true);
    // THE LABELS (the owner, 2026-12-12: "Identify the different parts", "Labels on the gauge"): each element's segment named with its count beside it, outside the ring; the inner ring's two
    // colours read under the name in their own colours; an empty outer ring says NO ENERGY
    if (D.energy) { let a = top; for (const e of D.els) { const sw = TAU * e.n / D.energy, m = a + sw / 2, lx = cx + Math.cos(m) * (R1 + 12), ly = cy + Math.sin(m) * (R1 + 12), right = Math.cos(m) >= 0;
        _netText((e.el === ENERGY_NONE ? "NEUTRAL" : typeof energyParts === "function" && energyParts(e.el) ? energyLabel(e.el) : String(e.el).toUpperCase()) + " " + e.n, lx + (right ? 2 : -2), ly, 9, e.el === ENERGY_NONE ? "#cfd8e3" : energyColor(e.el), Math.abs(Math.cos(m)) < 0.2 ? "center" : right ? "left" : "right", true); a += sw; } }
    else _netText("NO ENERGY", cx, cy - R1 - 12, 9, "#8a93a8", "center", true);
    const by = cy + R1 + 20;
    _netTextFit(D.name, cx, by, 12, "#cfe0ff", "center", W - 4, true);
    const eT = D.energy + " ENERGY CHIPS", tT = D.tactic + (D.tactic === 1 ? " CARD" : " CARDS"), sep = " \u00b7 ";   /* (ENERGY CHIPS AND CARDS, 2026-12-20: they read ENERGY and TACTIC) */ ctx.save(); ctx.font = uiMono(10); const we = ctx.measureText(eT).width, ws = ctx.measureText(sep).width, wt = ctx.measureText(tT).width; ctx.restore();
    const lx0 = cx - (we + ws + wt) / 2; _netText(eT, lx0, by + 14, 10, "#5fe0c8", "left", true); _netText(sep, lx0 + we, by + 14, 10, "#8a93a8", "left", true); _netText(tT, lx0 + we + ws, by + 14, 10, "#ffd34d", "left", true);
    _netText(D.win === null ? "WIN CHANCE \u2014" : "WIN CHANCE " + Math.round(D.win * 100) + "%", cx, by + 28, 10, D.win === null ? "#8a93a8" : D.win >= 0.5 ? "#9dffb6" : "#ff9a4a", "center", true);
}
// THE GLASS LOOK'S DECK (the owner, 2026-12-20, the draft approved: docs/UI-STYLE.md "The glass look"): in the 3D game the dial is a round glass lens hanging off the right end of the top strip (#zoneLine), its
// element labels in a row under it, the deck's name and its ENERGY · TACTIC · WIN CHANCE line in the strip beside it. Page elements (glass blurs what is behind it; a canvas cannot), rebuilt only when what they
// say changes; inside #zoneLine, so they hide with it. A tap opens the deck, as the dial's did. The sizes are the agent's, from the draft.
const FN_GLASS = { r1: 34, r2: 24, lens: 104 };
let _fnGlassEl = null, _fnGlassSig = "";
function _fnGlassArc(r, a0, a1, c, w) {
    if (a1 - a0 >= Math.PI * 2 - 1e-3) return '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
    const p = t => (50 + r * Math.cos(t)).toFixed(2) + " " + (50 + r * Math.sin(t)).toFixed(2);
    return '<path d="M' + p(a0) + " A" + r + " " + r + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + p(a1) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
}
function _fnGlassDeck() {
    const z = document.getElementById("zoneLine"); if (!z) return false;
    if (!_fnGlassEl || !_fnGlassEl.isConnected) {
        _fnGlassEl = document.createElement("div"); _fnGlassEl.id = "glDeck"; _fnGlassEl.setAttribute("role", "button"); _fnGlassEl.setAttribute("aria-label", "Your deck: open it"); _fnGlassSig = "";
        _fnGlassEl.addEventListener("click", ev => { ev.stopPropagation(); deckGaugeOpen(); });
        z.appendChild(_fnGlassEl);
    }
    const D = deckGaugeState(), sig = [D.name, D.count, D.energy, D.tactic, D.win === null ? "-" : Math.round(D.win * 100), D.els.map(e => e.el + e.n).join(",")].join("|");
    if (sig === _fnGlassSig) return true;
    _fnGlassSig = sig;
    const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), TAU = Math.PI * 2, top = -Math.PI / 2, G = FN_GLASS, col = e => e.el === ENERGY_NONE ? "#cfd8e3" : energyColor(e.el);
    let ring = '<circle cx="50" cy="50" r="' + G.r1 + '" fill="none" stroke="rgba(4,10,24,.55)" stroke-width="8"/><circle cx="50" cy="50" r="' + G.r2 + '" fill="none" stroke="rgba(4,10,24,.55)" stroke-width="5"/>';
    if (D.energy) { let a = top; const gap = D.els.length > 1 ? 0.05 : 0; for (const e of D.els) { const sw = TAU * e.n / D.energy; ring += _fnGlassArc(G.r1, a + gap / 2, a + sw - gap / 2, col(e), 8); a += sw; } }
    if (D.count) { const ef = D.energy / D.count; if (ef > 0) ring += _fnGlassArc(G.r2, top, top + ef * TAU, "#5fe0c8", 5); if (ef < 1) ring += _fnGlassArc(G.r2, top + ef * TAU, top + TAU, "#ffd34d", 5); }
    const win = D.win === null ? "WIN CHANCE \u2014" : "WIN CHANCE " + Math.round(D.win * 100) + "%", winC = D.win === null ? "#c0c8d8" : D.win >= 0.5 ? "#9dffb6" : "#ff9a4a";
    _fnGlassEl.innerHTML = '<span class="gd-txt"><b class="gd-nm">' + esc(D.name) + '</b><i class="gd-ln"><span style="color:#7ff0dc">' + D.energy + ' ENERGY CHIPS</span> \u00b7 <span style="color:#ffd34d">' + D.tactic + (D.tactic === 1 ? ' CARD' : ' CARDS') + '</span> \u00b7 <span style="color:' + winC + '">' + win + '</span></i></span>'
        + '<span class="gd-lens"><svg viewBox="0 0 100 100" aria-hidden="true">' + ring + '</svg><b>' + D.count + '</b><i>IN DECK</i></span>'
        + '<span class="gd-els">' + (D.energy ? D.els.map(e => '<b style="color:' + col(e) + '">' + (e.el === ENERGY_NONE ? "NEUTRAL" : String(e.el).toUpperCase()) + " " + e.n + '</b>').join("") : '<b style="color:#8a93a8">NO ENERGY</b>') + '</span>';
    return true;
}
// a tap on the deck gauge: the CARDS sheet open on the deck in use, in its builder (the owner: "Open current equipped deck")
function deckGaugeOpen() {
    if (typeof cardsOpen !== "function" || typeof deckActive !== "function" || !deckActive()) return false;
    if (typeof decksInGame === "function" && decksInGame()) { _cdTab = "decks"; _cdDeckEdit = deckInUseIndex(); }   // (no DECKS tab without the decks: the sheet as it opens)
    return cardsOpen();
}
function _fnGaugeTop() { return 10; }   // (at the top, level with the HUD's top row)
let _fnGaugeBody = false;   // (the page told the gauge is up: game.html's room tag makes room for it)
let _fnBottom = 0;   // where the panel ends on screen (0: not drawn): on a phone the round button (js/targeting.js) goes under it
let _fnRect = null;   // the panel on screen, for a tap (facilityNetTap)
function drawFacilityNetworkHUD() {
    if (typeof cardBattleCam === "function" && cardBattleCam()) return;   // (a card battle: its enemy list is there, js/cardbattle.js)
    if ((typeof attractOn === "function" && attractOn()) || (typeof showcaseOn === "function" && showcaseOn())) return;   // (and the catalog's stage, js/showcase.js) (the website's background, js/attract.js: no HUD over the picture; it showed through the home page, build 2026-11-15d)
    _fnBottom = 0;
    const N = facilityNetState(), S = FP_NET_STATES[N.state], narrow = canvas.width < 600;
    if (typeof HEX_FLOOR_ON !== "undefined" && HEX_FLOOR_ON) {   // THE HEXAGON FLOOR: always powered, so no ROOMS, RELAYS or NETWORK (the owner, 2026-12-12: "Remove it"); the dial is THE DECK's (below)
        const W = 172, H = 176, wide = canvas.width >= 700, zr = wide ? null : _netZoneRect(), X = zr ? Math.max(8, Math.round(zr.right - W)) : canvas.width - W - 10, Y = zr ? Math.round(zr.bottom - 2) : _fnGaugeTop();   // (at the top right, the map and the room tag moved to the left of the screen: the owner, 2026-12-12: "Move it up to the top and move the map and location title box to the left neatly", "Left side of the screen"; game.html body.deckgauge; under 700 px wide, the room tag keeps the top right and the gauge stands under it)
        if (!_fnGaugeBody && document.body) { document.body.classList.add("deckgauge"); _fnGaugeBody = true; }
        if (wide && typeof glassOn === "function" && glassOn() && _fnGlassDeck()) { const L = FN_GLASS.lens; _fnBottom = 2 + L; _fnRect = { x: canvas.width - 12 - L, y: 2, w: L, h: L }; return; }   // (the glass look: the lens, a page element, above)
        _fnBottom = Y + H; _fnRect = { x: X, y: Y, w: W, h: H };
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); _fnDeckDial(X + W / 2, Y + 70, W - 20); ctx.restore();
        return;
    }
    const W = narrow ? Math.min(canvas.width - 16, 230) : 236, IW = W - 8, DIAL = 104, H = DIAL + 24;
    const zr = narrow ? null : _netZoneRect(), X = zr ? Math.max(8, Math.round(zr.right - W)) : canvas.width - W - 10, Y = zr ? Math.round(zr.bottom - 2) : uiTopSafe(), mx = X + 4, right = X + W - 4;
    _fnBottom = Y + H; _fnRect = { x: X, y: Y, w: W, h: H };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const dcx = right - 52, dcy = Y + DIAL / 2, lw = dcx - 52 - mx;
    _fnDial(dcx, dcy, N, S);
    _netText("NETWORK", mx, Y + 16, 15, "#cfe0ff", "left");
    ctx.save(); ctx.fillStyle = S.col; ctx.beginPath(); ctx.moveTo(mx + 6, Y + 28); ctx.lineTo(mx + Math.min(lw, 118), Y + 28); ctx.lineTo(mx + Math.min(lw, 118) - 5, Y + 31); ctx.lineTo(mx + 1, Y + 31); ctx.closePath(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.restore();
    _netTextFit(S.label, mx, Y + 51, 26, S.col, "left", lw);
    _netTextFit("\u26a1 ROOMS " + N.powered + " / " + N.rooms, mx, Y + 76, 13, "#ffd34d", "left", lw, true);
    _netText("RELAYS " + N.on + " / " + N.zones.length, mx, Y + 92, 12, N.on ? "#9fe8c0" : "#8a93a8", "left", true);
    // the room you are in, and whether it has power: one line (the tag above names the room, this says its state)
    const col = N.here ? (N.herePowered ? "#5fe0c8" : "#ff7755") : "#8a93a8";
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx + 5, Y + DIAL + 10, 4, 0, 6.2832); ctx.fill();
    _netTextFit(N.here ? (N.herePowered ? "THIS ROOM HAS POWER" : "THIS ROOM HAS NO POWER") : "NO POWER ANYWHERE", mx + 15, Y + DIAL + 10, 12, col, "left", IW - 16, true);
    ctx.restore();
}
// A TAP ON THE NETWORK PANEL (js/input.js): it charges the Crystal (js/crystalpower.js crystalBuyCharge: ◆50 for +75%); true when the tap was the panel's
function facilityNetTap(tx, ty) {
    const r = _fnRect; if (!r || !_fnBottom || typeof crystalBuyCharge !== "function") return false;
    if (tx < r.x || tx > r.x + r.w || ty < r.y || ty > r.y + r.h) return false;
    if (typeof HEX_FLOOR_ON !== "undefined" && HEX_FLOOR_ON) { deckGaugeOpen(); return true; }   // (the hexagon floor: THE DECK GAUGE)
    crystalBuyCharge(); return true;
}
