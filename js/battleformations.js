// ─────────────────────────────────────────────────────────
//  FORMATIONS — who stands where when a card battle begins
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-05: "a new dynamic called formations which allows you to change how your creatures are aligned at the beginning of a fight"; of the questions: "Saved presets",
// "Who stands where", 3 presets; the draft (design/battle/formation-draft-a-panel.png): "Yes, build it", on the Cards sheet, named "Offensive, defensive, balanced"; and "Not as a fight starts.
// You must pick a formation before that": no picker when a fight begins, the one in use is the one every fight takes (docs/FACILITY-CIRCUIT.md §0, FORMATIONS).
// A formation is three places, FRONT (nearest the enemy), MIDDLE and BACK, each holding a follower's uid or nothing. When a battle lays out its line (js/cardbattle.js _cbLayout) the squad
// is put in the order of the formation in use: the followers it places first, front to back, then any it does not place in the order the battle would have given them. A formation that
// places none of the squad (EMPTY) leaves the order as it was. Your cube always stands behind. Not the 2D game's following places (js/formation.js), which are another thing.
const FORMATIONS = { names: ["OFFENSIVE", "DEFENSIVE", "BALANCED"], places: ["FRONT", "MIDDLE", "BACK"] };
let formationSets = [[null, null, null], [null, null, null], [null, null, null]], formationInUse = 0, _fmnPick = null;

function formationsInGame() { return typeof decksInGame === "function" && decksInGame(); }
function formationReset() { formationSets = [[null, null, null], [null, null, null], [null, null, null]]; formationInUse = 0; _fmnPick = null; }
function formationSave() { return { use: formationInUse, sets: formationSets.map(s => s.slice()) }; }   // (saved with the run's decks: js/decks.js deckSaveCollect)
function formationApply(o) {   // a run saved before formations, or an odd record: all three empty, the first in use
    formationReset(); if (!o || typeof o !== "object") return;
    if (Array.isArray(o.sets)) o.sets.slice(0, 3).forEach((s, i) => { if (Array.isArray(s)) formationSets[i] = [0, 1, 2].map(k => Number.isFinite(s[k]) && s[k] > 0 ? s[k] : null); });
    if (Number.isInteger(o.use) && o.use >= 0 && o.use < 3) formationInUse = o.use;
}
function _fmnUid(f) { return typeof followerUid === "function" ? followerUid(f) : f && f.uid; }
function _fmnSquad() { return typeof _cbSquadNow === "function" ? _cbSquadNow().filter(f => f && !f.isClone) : []; }
function formationAt(i, k) { const u = formationSets[i] && formationSets[i][k]; if (!u) return null; return _fmnSquad().find(f => _fmnUid(f) === u) || null; }   // (one that has left the squad: nobody there)
// a follower to a place: it leaves any other place of that formation; one already there takes its old place (a swap)
function formationPlace(i, k, f) {
    const s = formationSets[i]; if (!s || k < 0 || k > 2 || !f) return; const u = _fmnUid(f), was = s.indexOf(u), there = s[k];
    if (was === k) { s[k] = null; return; }   // (tapped onto its own place: taken off it)
    s[k] = u; if (was >= 0) s[was] = there || null;
}
function formationPlaces(f) { const s = formationSets[formationInUse]; return !!(s && f && s.indexOf(_fmnUid(f)) >= 0); }   // (one it places stands there, not up front for its opening stance: js/cardbattle.js _cbLayout)
function formationUse(i) { if (i >= 0 && i < 3) formationInUse = i; }
// the battle's squad in the formation's order (js/cardbattle.js _cbLayout); a list it places none of comes back as it was
function formationOrder(list) {
    const s = formationSets[formationInUse]; if (!s || !list || !list.length) return list;
    const placed = s.map(u => u && list.find(f => f && _fmnUid(f) === u)).filter(Boolean); if (!placed.length) return list;
    return placed.concat(list.filter(f => placed.indexOf(f) < 0));
}
function formationSig() { return formationInUse + ":" + formationSets.map(s => s.join(",")).join("/") + ":" + (_fmnPick ? _fmnUid(_fmnPick) : "") + ":" + _fmnSquad().map(_fmnUid).join(","); }

// THE PANEL, the Cards sheet's FORMATIONS tab (js/cardsui.js): the three as tabs, the line staggered toward the enemy with you behind, the squad at the side; a tap on a follower then on a place
function formationsBody(body, sec, el, btn, click) {
    const i = _cdFmnTab, set = formationSets[i], squad = _fmnSquad(), busy = typeof cardBattleActive === "function" && cardBattleActive();
    sec("FORMATIONS", "WHO STANDS WHERE WHEN A FIGHT BEGINS · THE ONE IN USE IS EVERY FIGHT'S · TAP A FOLLOWER, THEN A PLACE" + (busy ? " · NOT IN A BATTLE" : ""));
    const tabs = el("div", "fm-tabs");
    FORMATIONS.names.forEach((n, j) => { const t = el("button", "fm-tab" + (j === i ? " on" : "") + (j === formationInUse ? " use" : ""), (j + 1) + " · " + n); t.type = "button"; t.setAttribute("data-fm", j); click(t, () => { _cdFmnTab = j; _fmnPick = null; cardsRender(true); }); tabs.appendChild(t); });
    body.appendChild(tabs);
    const wrap = el("div", "fm-wrap"), field = el("div", "fm-field"); field.appendChild(el("div", "fm-foe", "ENEMIES THIS WAY ➜"));
    const spot = (k, cls, f, label, name) => {
        const h = el("button", "fm-hex " + cls + (f ? "" : " empty") + (_fmnPick && f === _fmnPick ? " pick" : "")); h.type = "button"; if (k >= 0) h.setAttribute("data-place", k);
        if (f) { const cv = document.createElement("canvas"); cv.width = cv.height = 96; cv.className = "fm-pic"; h.appendChild(cv); _fmnThumb(cv, f); }
        else if (k < 0) h.appendChild(el("i", "fm-you")); else h.appendChild(el("i", "fm-plus", "+"));
        const lab = el("div", "fm-lab " + cls, label); lab.appendChild(el("b", null, name)); field.appendChild(h); field.appendChild(lab);
        if (k >= 0 && !busy) click(h, () => { if (_fmnPick) { formationPlace(i, k, _fmnPick); _fmnPick = null; } else if (f) _fmnPick = f; cardsRender(true); });
    };
    FORMATIONS.places.forEach((p, k) => { const f = formationAt(i, k); spot(k, "p" + k, f, p, f ? _fmnName(f) : "NOBODY"); });
    spot(-1, "you", null, "BEHIND", "YOU");
    wrap.appendChild(field);
    const side = el("div", "fm-side");
    if (!squad.length) side.appendChild(el("div", "cd-note", "NO FOLLOWERS IN YOUR SQUAD YET"));
    squad.forEach(f => {
        const k = set.indexOf(_fmnUid(f)), row = el("button", "fm-card" + (_fmnPick === f ? " sel" : "")); row.type = "button"; row.setAttribute("data-uid", _fmnUid(f));
        const cv = document.createElement("canvas"); cv.width = cv.height = 96; cv.className = "fm-pic"; row.appendChild(cv); _fmnThumb(cv, f);
        const w = el("div", "fm-cw"); w.appendChild(el("b", null, _fmnName(f))); w.appendChild(el("small", null, _fmnRole(f) + " · " + (k >= 0 ? FORMATIONS.places[k] : "NOT PLACED") + (_fmnPick === f ? " · PICKED" : ""))); row.appendChild(w);
        if (!busy) click(row, () => { _fmnPick = _fmnPick === f ? null : f; cardsRender(true); });
        side.appendChild(row);
    });
    side.appendChild(el("div", "fm-hint", set.some(Boolean) ? "Anyone not placed stands after those placed, as the battle would put them. You always stand behind." : "Nobody placed: the squad lines up as it always has."));
    side.appendChild(btn(i === formationInUse ? "IN USE" : "USE THIS", i === formationInUse ? "EVERY FIGHT BEGINS WITH IT" : null, "#ffe733", () => formationUse(i), i === formationInUse || busy));
    wrap.appendChild(side); body.appendChild(wrap);
}
let _cdFmnTab = 0;
function _fmnName(f) { return typeof unitTypeLabel === "function" ? String(unitTypeLabel(f)).toUpperCase() : "FOLLOWER"; }
function _fmnRole(f) { const r = typeof formationRole === "function" ? formationRole(f) : "brawler"; return r === "sniper" ? "MAGE" : r === "camper" ? "TECHNICIAN" : "BRAWLER"; }
// its picture (the command center's, js/commandcenter.js _ccThumb), again a few times while its sheet loads
function _fmnThumb(cv, f) { const draw = () => { try { if (typeof _ccThumb === "function") _ccThumb(cv, f); } catch (e) {} }; draw(); let n = 0; const again = () => { if (cv.isConnected && ++n < 10) { draw(); setTimeout(again, 300); } }; setTimeout(again, 300); }
