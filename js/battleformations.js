// ─────────────────────────────────────────────────────────
//  FORMATIONS — who stands where when a card battle begins
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-05: "a new dynamic called formations which allows you to change how your creatures are aligned at the beginning of a fight"; of the questions: "Saved presets",
// "Who stands where", 3 presets; the draft (design/battle/formation-draft-a-panel.png): "Yes, build it", on the Cards sheet, named "Offensive, defensive, balanced"; and "Not as a fight starts.
// You must pick a formation before that": no picker when a fight begins, the one in use is the one every fight takes (docs/FACILITY-CIRCUIT.md §0, FORMATIONS).
// A formation is a GRID OF HEXES (the owner, 2026-12-05: "in the formations, you should be able to move the tiles around in a grid, and that's the way they will spawn inside of a battle"): `depth`
// columns from FRONT (nearest the enemy) to BACK, `wide` rows across; each follower of the squad on one hex of it, or on none. Moved there by a drag (or a tap on it, then a tap on a hex). When a
// battle lays out its line (js/cardbattle.js _cbLayout) each follower the formation in use places starts on the battle's hex that its grid hex stands for: its column that many hexes back
// from the front of your side, its row that many to the side (the top row the one away from the battle's camera), so the battle shows the grid as it was set. A hex the room has not got (a wall,
// a narrow room) gives the nearest free one, as the line always has. Anyone not placed stands after, as the battle would have put them. Your cube always stands behind. Not the 2D game's
// following places (js/formation.js), which are another thing. Grid size the agent's, provisional.
const FORMATIONS = { names: ["OFFENSIVE", "DEFENSIVE", "BALANCED"], depth: 5, wide: 3, cols: ["FRONT", "", "", "", "BACK"], drag: 8 };
let formationSets = [[], [], []], formationInUse = 0, _fmnPick = null;   // (each set: [{ u: a follower's uid, d: its column (0 the front), s: its row (-1 the top .. 1) }])
// THE TEAM POSITIONS, A, B AND C (the owner, 2026-12-12: "the play style right under that needs to be the team position. And you can select A, B, or C for that follower within your formations";
// then "You choose which position he is in the formation a b or c"): each formation has three SPOTS, A, B and C, each a hex of its grid. A follower placed on a spot's hex is in that position;
// picked in the Command Center (formationPick) it goes onto that spot (whoever stood there takes its old spot, or another free one). On the FORMATIONS tab the spots are lettered; a follower
// dragged onto an empty hex takes its letter with it (its spot moves there), or the first free letter if it had none; dragged onto another, the two swap hexes and so swap letters. Where the
// three start on a new grid (A at the front in the middle, B and C behind it, above and below) is the agent's, provisional.
const FORMATION_SPOTS = { letters: ["A", "B", "C"], start: [[0, 0], [1, -1], [1, 1]] };
let formationSpots = [0, 1, 2].map(() => _fmnSpotsStart());
function _fmnSpotsStart() { return FORMATION_SPOTS.start.map(([d, s]) => ({ d, s })); }

function formationsInGame() { return typeof decksInGame === "function" && decksInGame(); }
function formationReset() { formationSets = [[], [], []]; formationInUse = 0; _fmnPick = null; formationSpots = [0, 1, 2].map(() => _fmnSpotsStart()); }
function formationSave() { return { use: formationInUse, grid: 1, sets: formationSets.map(s => s.map(c => ({ u: c.u, d: c.d, s: c.s }))), spots: formationSpots.map(sp => sp.map(c => ({ d: c.d, s: c.s }))) }; }   // (spots: the A, B and C of each, 2026-12-12; a record without them takes them from where its followers stand)   // (saved with the run's decks: js/decks.js deckSaveCollect)
const _FMN_OLD = [[2, 0], [3, 1], [4, -1]];   // (a run saved with the three places, build gv: FRONT, MIDDLE, BACK on the hexes they stood on)
function _fmnOk(d, s) { return Number.isInteger(d) && Number.isInteger(s) && d >= 0 && d < FORMATIONS.depth && Math.abs(s) <= (FORMATIONS.wide - 1) / 2; }
function formationApply(o) {   // a run saved before formations, or an odd record: all three empty, the first in use
    formationReset(); if (!o || typeof o !== "object") return;
    if (Array.isArray(o.sets)) o.sets.slice(0, 3).forEach((set, i) => { if (!Array.isArray(set)) return; const out = formationSets[i], has = (d, s) => out.some(c => c.d === d && c.s === s);
        set.forEach((c, k) => {
            if (Number.isFinite(c) && c > 0 && k < 3) { if (!out.some(x => x.u === c)) out.push({ u: c, d: _FMN_OLD[k][0], s: _FMN_OLD[k][1] }); return; }   // (the three places of build gv)
            if (!c || typeof c !== "object" || !(Number.isFinite(c.u) && c.u > 0) || !_fmnOk(c.d, c.s) || out.some(x => x.u === c.u) || has(c.d, c.s)) return; out.push({ u: c.u, d: c.d, s: c.s }); }); });
    if (Number.isInteger(o.use) && o.use >= 0 && o.use < 3) formationInUse = o.use;
    formationSpots = formationSets.map((set, i) => {   // the A, B and C saved, when they are three good hexes apart; else (a run saved before them) the hexes its placed followers stand on, front to back, then the starting ones
        const sp = Array.isArray(o.spots) ? o.spots[i] : null;
        if (Array.isArray(sp) && sp.length === 3 && sp.every(c => c && _fmnOk(c.d, c.s)) && new Set(sp.map(c => c.d + "," + c.s)).size === 3) return sp.map(c => ({ d: c.d, s: c.s }));
        const out = set.slice().sort((a, b) => a.d - b.d || a.s - b.s).slice(0, 3).map(c => ({ d: c.d, s: c.s }));
        for (const c of _fmnSpotsStart()) if (out.length < 3 && !out.some(x => x.d === c.d && x.s === c.s)) out.push(c);
        for (let d = 0; out.length < 3 && d < FORMATIONS.depth; d++) for (let r = -1; out.length < 3 && r <= 1; r++) if (!out.some(x => x.d === d && x.s === r)) out.push({ d, s: r });
        return out;
    });
}
function _fmnUid(f) { return typeof followerUid === "function" ? followerUid(f) : f && f.uid; }
function _fmnSquad() { return typeof _cbSquadNow === "function" ? _cbSquadNow().filter(f => f) : []; }
// who is on a hex of a formation (one that has left the squad: nobody there)
function formationAt(i, d, s) { const set = formationSets[i], c = set && set.find(x => x.d === d && x.s === s); return c ? _fmnSquad().find(f => _fmnUid(f) === c.u) || null : null; }
function _fmnCellOf(i, f) { const set = formationSets[i]; return set && f ? set.find(c => c.u === _fmnUid(f)) || null : null; }
// a follower to a hex: it leaves its own; one already there takes the hex it left (a swap), or leaves the grid if it came from off it. Onto its own hex: taken off the grid.
function formationPlace(i, d, s, f) {
    const set = formationSets[i]; if (!set || !f || !_fmnOk(d, s)) return; const u = _fmnUid(f), mine = set.find(c => c.u === u), there = set.find(c => c.d === d && c.s === s && c.u !== u);
    if (mine && mine.d === d && mine.s === s) { set.splice(set.indexOf(mine), 1); return; }
    const k = mine ? _fmnSpotAt(i, mine.d, mine.s) : -1;   // (its letter before the move)
    if (there) { if (mine) { there.d = mine.d; there.s = mine.s; } else set.splice(set.indexOf(there), 1); }
    if (mine) { mine.d = d; mine.s = s; } else set.push({ u, d, s });
    if (!there && _fmnSpotAt(i, d, s) < 0) {   // onto an empty hex that is no spot: its letter goes with it (its spot moves there), or the first free one if it had none
        const kk = k >= 0 ? k : _fmnFreeSpot(i, u); if (kk < 0) return;
        const old = formationSpots[i][kk], stale = set.find(c => c.u !== u && c.d === old.d && c.s === old.s); if (stale) set.splice(set.indexOf(stale), 1);   // (one who has left the squad, on the free spot)
        formationSpots[i][kk] = { d, s };
    }
}
// the spot (0 A, 1 B, 2 C) a hex is, or -1; a spot nobody of the squad stands on (but `u`), or -1
function _fmnSpotAt(i, d, s) { const sp = formationSpots[i]; return sp ? sp.findIndex(c => c.d === d && c.s === s) : -1; }
function _fmnFreeSpot(i, u, not) { const ids = _fmnSquad().map(_fmnUid), set = formationSets[i]; return formationSpots[i].findIndex((c, k) => k !== not && !set.some(e => e.u !== u && ids.indexOf(e.u) >= 0 && e.d === c.d && e.s === c.s)); }
// a follower's TEAM POSITION in a formation (the one in use unless `i` says): 0 A, 1 B, 2 C, or null (not placed, or on a hex that is no spot: a run saved before the letters)
function formationPos(f, i) { const n = i === undefined ? formationInUse : i, c = _fmnCellOf(n, f); if (!c) return null; const k = _fmnSpotAt(n, c.d, c.s); return k < 0 ? null : k; }
function formationLetter(k) { return k === null || k === undefined ? null : FORMATION_SPOTS.letters[k] || null; }
function formationSpotWhere(k, i) { const c = formationSpots[i === undefined ? formationInUse : i][k]; return c ? _fmnWhere(c) : ""; }
function formationAtSpot(k, i) { const n = i === undefined ? formationInUse : i, c = formationSpots[n][k]; return c ? formationAt(n, c.d, c.s) : null; }
// the Command Center's TEAM POSITION: `f` to spot `k` of the formation in use (null: off the formation). One already there takes the spot `f` leaves, or, when `f` had none, another free
// one (only when none is free does it leave the grid). Only for a follower of the squad, the formations' own (js/commandcenter.js).
function formationPick(f, k) {
    const i = formationInUse; if (!f || _fmnSquad().indexOf(f) < 0) return false;
    if (k === null) { formationTakeOff(i, f); return true; }
    const sp = formationSpots[i][k]; if (!sp) return false; const c = _fmnCellOf(i, f); if (c && c.d === sp.d && c.s === sp.s) return true;
    const g = formationAt(i, sp.d, sp.s);
    if (g && !c) { const j = _fmnFreeSpot(i, _fmnUid(g), k); if (j >= 0) { const to = formationSpots[i][j]; formationPlace(i, to.d, to.s, g); } }
    formationPlace(i, sp.d, sp.s, f); return true;
}
function formationTakeOff(i, f) { const set = formationSets[i], c = _fmnCellOf(i, f); if (c) set.splice(set.indexOf(c), 1); }
// the hex of the formation in use a follower starts on ({ d, s }), or null (js/cardbattle.js _cbLayout)
function formationCell(f) { const c = _fmnCellOf(formationInUse, f); return c ? { d: c.d, s: c.s } : null; }
function formationPlaces(f) { return !!formationCell(f); }   // (one it places stands there, not up front for its opening stance: js/cardbattle.js _cbLayout)
function formationUse(i) { if (i >= 0 && i < 3) formationInUse = i; }
// the battle's squad in the formation's order: the ones it places first, front to back (then top to bottom), the rest after as they were; a list it places none of comes back as it was
function formationOrder(list) {
    if (!list || !list.length) return list; const placed = list.filter(f => f && formationCell(f)); if (!placed.length) return list;
    placed.sort((a, b) => { const p = formationCell(a), q = formationCell(b); return p.d - q.d || p.s - q.s; });
    return placed.concat(list.filter(f => placed.indexOf(f) < 0));
}
function formationSig() { return formationInUse + ":" + formationSets.map(s => s.map(c => c.u + "@" + c.d + "," + c.s).join(";")).join("/") + ":" + formationSpots.map(sp => sp.map(c => c.d + "," + c.s).join(";")).join("/") + ":" + (_fmnPick ? _fmnUid(_fmnPick) : "") + ":" + _fmnSquad().map(_fmnUid).join(","); }

// THE PANEL, the Cards sheet's FORMATIONS tab (js/cardsui.js): the three as tabs; the grid, the front toward the enemy, your cube behind; the squad at the side. A follower is dragged onto a
// hex (from the side or from another hex; onto one taken, the two swap; dragged off the grid, it is taken off), or tapped, then a hex tapped.
const FMN_HEX = { w: 112, h: 97, x0: 150, y0: 50 };   // (a hex's step on the page (each drawn a little smaller, a gutter between), and where the grid starts in the field; the look the agent's)
function _fmnHexXY(d, s) { const col = FORMATIONS.depth - 1 - d, r = s + (FORMATIONS.wide - 1) / 2; return [FMN_HEX.x0 + col * FMN_HEX.w * 0.75, FMN_HEX.y0 + r * FMN_HEX.h + (col % 2 ? FMN_HEX.h / 2 : 0)]; }
let _fmnDrag = null, _fmnNoTap = 0;
function formationsBody(body, sec, el, btn, click) {
    const i = _cdFmnTab, squad = _fmnSquad(), busy = typeof cardBattleActive === "function" && cardBattleActive(), tap = fn => () => { if (_cdNowFmn() < _fmnNoTap) return; fn(); };
    const gl = typeof glassOn === "function" && glassOn() && typeof _cdGlassCards === "function" && _cdGlassCards();
    sec("FORMATIONS", gl ? "WHERE EACH FOLLOWER STANDS AS A FIGHT BEGINS · DRAG ONE ONTO A HEX" + (busy ? " · NOT IN A BATTLE" : "") : "WHERE EACH FOLLOWER STANDS WHEN A FIGHT BEGINS · THE ONE IN USE IS EVERY FIGHT'S · DRAG A FOLLOWER ONTO A HEX · A, B AND C ARE ITS TEAM POSITIONS" + (busy ? " · NOT IN A BATTLE" : ""));
    const tabs = el("div", "fm-tabs");
    FORMATIONS.names.forEach((n, j) => { const t = el("button", "fm-tab" + (j === i ? " on" : "") + (j === formationInUse ? " use" : ""), (j + 1) + " · " + n); t.type = "button"; t.setAttribute("data-fm", j); click(t, () => { _cdFmnTab = j; _fmnPick = null; cardsRender(true); }); tabs.appendChild(t); });
    body.appendChild(tabs);
    const wrap = el("div", "fm-wrap"), field = el("div", "fm-field"); field.appendChild(el("div", "fm-foe", "ENEMIES THIS WAY ➜"));
    const W = FORMATIONS.wide, mid = (W - 1) / 2;
    for (let d = 0; d < FORMATIONS.depth; d++) for (let s = -mid; s <= mid; s++) {
        const f = formationAt(i, d, s), xy = _fmnHexXY(d, s), h = el("button", "fm-hex" + (f ? "" : " empty") + (_fmnPick && f === _fmnPick ? " pick" : "")); h.type = "button";
        h.setAttribute("data-d", d); h.setAttribute("data-s", s); h.style.left = xy[0] + "px"; h.style.top = xy[1] + "px";
        if (f) { const cv = document.createElement("canvas"); cv.width = cv.height = 96; cv.className = "fm-pic"; h.appendChild(cv); _fmnThumb(cv, f); h.appendChild(el("i", "fm-nm", _fmnName(f))); h.setAttribute("data-uid", _fmnUid(f)); }
        { const k = _fmnSpotAt(i, d, s); if (k >= 0) { h.classList.add("spot"); h.setAttribute("data-spot", FORMATION_SPOTS.letters[k]); h.appendChild(el("b", "fm-letter", FORMATION_SPOTS.letters[k])); } }   // its TEAM POSITION's letter
        if (!busy) { click(h, tap(() => { if (_fmnPick) { formationPlace(i, d, s, _fmnPick); _fmnPick = null; } else if (f) _fmnPick = f; cardsRender(true); })); if (f) _fmnDragFrom(h, f, i); }
        field.appendChild(h);
    }
    FORMATIONS.cols.forEach((c, d) => { if (!c) return; const xy = _fmnHexXY(d, mid), lab = el("div", "fm-col", c); lab.style.left = xy[0] + "px"; lab.style.top = (FMN_HEX.y0 + W * FMN_HEX.h + FMN_HEX.h / 2 + 4) + "px"; field.appendChild(lab); });
    { const xy = _fmnHexXY(FORMATIONS.depth - 1, 0), you = el("div", "fm-hex you"); if (gl) { const cv = document.createElement("canvas"); cv.width = cv.height = 192; cv.className = "fm-pic cube"; you.appendChild(cv); _fmnCube(cv); } else you.appendChild(el("i", "fm-you"));   // (in glass the cube itself, a yellow square before)
       you.style.left = (xy[0] - FMN_HEX.w * 1.1) + "px"; you.style.top = (FMN_HEX.y0 + mid * FMN_HEX.h + FMN_HEX.h / 4) + "px"; field.appendChild(you);
      const lab = el("div", "fm-col", "YOU"); lab.style.left = you.style.left; lab.style.top = (parseFloat(you.style.top) + FMN_HEX.h + 4) + "px"; field.appendChild(lab); }
    wrap.appendChild(field);
    const side = el("div", "fm-side"); side.setAttribute("data-off", "1");
    if (!squad.length) side.appendChild(el("div", "cd-note", "NO FOLLOWERS IN YOUR SQUAD YET"));
    squad.forEach(f => {
        const c = _fmnCellOf(i, f), row = el("button", "fm-card" + (_fmnPick === f ? " sel" : "")); row.type = "button"; row.setAttribute("data-uid", _fmnUid(f));
        const cv = document.createElement("canvas"); cv.width = cv.height = 96; cv.className = "fm-pic"; row.appendChild(cv); _fmnThumb(cv, f);
        const w = el("div", "fm-cw"); w.appendChild(el("b", null, _fmnName(f))); const L = formationLetter(formationPos(f, i)); w.appendChild(el("small", null, _fmnRole(f) + " · " + (c ? (L ? L + " · " : "") + _fmnWhere(c) : "NOT PLACED") + (_fmnPick === f ? " · PICKED" : ""))); if (gl && typeof iconSVG === "function" && typeof CLASS_ICON !== "undefined") { const r = typeof formationRole === "function" ? formationRole(f) : "brawler"; w.lastChild.insertAdjacentHTML("afterbegin", iconSVG(CLASS_ICON[r] || "brawler", typeof CARD_FACE_ROLE !== "undefined" ? CARD_FACE_ROLE[r] || "#ff7a4a" : "#ff7a4a", 16)); } row.appendChild(w);
        if (!busy) { click(row, tap(() => { _fmnPick = _fmnPick === f ? null : f; cardsRender(true); })); _fmnDragFrom(row, f, i); }
        side.appendChild(row);
    });
    side.appendChild(el("div", "fm-hint", formationSets[i].length ? "Drag one off the grid (onto this list) to take it off. Anyone not placed stands after those placed, as the battle would put them. You always stand behind." : "Nobody placed: the squad lines up as it always has."));
    side.appendChild(btn(i === formationInUse ? "IN USE" : "USE THIS", i === formationInUse ? "EVERY FIGHT BEGINS WITH IT" : null, "#ffe733", () => formationUse(i), i === formationInUse || busy));
    wrap.appendChild(side); body.appendChild(wrap);
}
// the cube you are, on its hex (js/cardfan.js _cfYouModel, its 3D picture; the command center's while that is not there)
function _fmnCube(cv) { let n = 0; const draw = () => { try { if (typeof _cfYouModel === "function" && _cfYouModel(cv)) return; if (typeof _ccYouThumb === "function" && _ccYouThumb(cv)) return; } catch (e) {} if (++n < 12) setTimeout(draw, 300); }; draw(); }
function _cdNowFmn() { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); }
function _fmnWhere(c) { const r = FORMATIONS.wide === 3 ? ["TOP", "MIDDLE", "BOTTOM"][c.s + 1] : "ROW " + (c.s + (FORMATIONS.wide - 1) / 2 + 1); return (c.d === 0 ? "FRONT" : c.d === FORMATIONS.depth - 1 ? "BACK" : "COLUMN " + (c.d + 1)) + " · " + r; }
// THE DRAG: pressed on a follower (on the grid or in the list) and moved, its picture is lifted and follows the finger; the hex under it lit; let go on a hex, placed there; let go off the grid
// (on the list, or outside the field), one that was on the grid is taken off. A press that does not move stays a tap.
function _fmnDragFrom(node, f, i) {
    node.style.touchAction = "none";
    node.addEventListener("pointerdown", ev => {
        if (ev.button !== undefined && ev.button > 0) return; const x0 = ev.clientX, y0 = ev.clientY, pid = ev.pointerId;
        const move = e => { if (e.pointerId !== pid) return; if (!_fmnDrag) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < FORMATIONS.drag) return; _fmnDragStart(node, f, i); } if (_fmnDrag) { e.preventDefault(); _fmnDragMove(e); } };
        const up = e => { if (e.pointerId !== pid) return; off(); if (_fmnDrag) { e.preventDefault(); _fmnDragEnd(e); } };
        const off = () => { window.removeEventListener("pointermove", move, true); window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", cancel, true); };
        const cancel = e => { if (e.pointerId !== pid) return; off(); _fmnDragStop(); };
        window.addEventListener("pointermove", move, true); window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", cancel, true);
    });
}
function _fmnDragStart(node, f, i) {
    const g = document.createElement("div"); g.className = "fm-ghost"; const src = node.querySelector("canvas"), cv = document.createElement("canvas"); cv.width = cv.height = 96;
    try { if (src) cv.getContext("2d").drawImage(src, 0, 0, 96, 96); } catch (e) {} g.appendChild(cv); document.body.appendChild(g); node.classList.add("fm-lifted");
    _fmnDrag = { f, i, g, node, over: null }; _fmnPick = null;
}
function _fmnDragMove(e) {
    const D = _fmnDrag; D.g.style.left = (e.clientX - 48) + "px"; D.g.style.top = (e.clientY - 60) + "px";
    const t = document.elementFromPoint(e.clientX, e.clientY), h = t && t.closest ? t.closest(".fm-hex[data-d]") : null;
    if (D.over !== h) { if (D.over) D.over.classList.remove("over"); D.over = h; if (h) h.classList.add("over"); }
}
function _fmnDragEnd(e) {
    const D = _fmnDrag; _fmnDragMove(e); const h = D.over; _fmnDragStop();
    if (h) formationPlace(D.i, +h.getAttribute("data-d"), +h.getAttribute("data-s"), D.f);
    else { const t = document.elementFromPoint(e.clientX, e.clientY), inField = t && t.closest && t.closest(".fm-field"); if (!inField) formationTakeOff(D.i, D.f); }   // (let go between the hexes of the field: nothing changes)
    _fmnNoTap = _cdNowFmn() + 400; if (typeof cardsRender === "function") cardsRender(true);
}
function _fmnDragStop() { const D = _fmnDrag; if (!D) return; _fmnDrag = null; if (D.over) D.over.classList.remove("over"); if (D.g && D.g.remove) D.g.remove(); if (D.node && D.node.classList) D.node.classList.remove("fm-lifted"); }
let _cdFmnTab = 0;
function _fmnName(f) { return typeof unitTypeLabel === "function" ? String(unitTypeLabel(f)).toUpperCase() : "FOLLOWER"; }
function _fmnRole(f) { const r = typeof formationRole === "function" ? formationRole(f) : "brawler"; return r === "sniper" ? "MAGE" : r === "camper" ? "TECHNICIAN" : "BRAWLER"; }
// its picture (the command center's, js/commandcenter.js _ccThumb), again a few times while its sheet loads
function _fmnThumb(cv, f) { const draw = () => { try { if (typeof _ccThumb === "function") _ccThumb(cv, f); } catch (e) {} }; draw(); let n = 0; const again = () => { if (cv.isConnected && ++n < 10) { draw(); setTimeout(again, 300); } }; setTimeout(again, 300); }
