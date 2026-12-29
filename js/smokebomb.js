// ── SMOKE BOMB (docs/CARD-REDESIGN.md §6.16; the owner, 2026-12-29: "it'd be cool to have like a smoke bomb card that lowers accuracy for a few terms") ──
// THE OWNER'S, picked one by one: the smoke lies on the whole battlefield ("The whole battlefield"); it takes ACCURACY off everyone, both sides; it lasts 3 turns, thinning out; 30 less at its thickest. So 30 less
// in the round it is thrown, 20 the next, 10 the last (the card's own `haze`), and then it is gone.
// WHAT IT TOUCHES: every roll of ACCURACY (js/cardbattle.js _cbRolls, and each link of a chain, _cbChainArm). An attack that rolls none is as sure as ever: a spread attack, a blast, FOCUS, STEADY, SIGHTLINE,
// HEAT SEEKER on a burning one.
// THE AGENT'S, PROVISIONAL: an ACTION card (its follower's turn) for 2 energy, flux, ELSEWHERE's; it lies on the field beside a RESONANCE and replaces none; another SMOKE BOMB starts the smoke again at its thickest;
// taken back before END TURN, the field is as it was; a robot's goes up as the round begins to play out (js/circuitcards.js), so its 3 turns are as long as yours; the look of the smoke (view3d/fields.js battleSmokeMake).
const SMOKE_BOMB = { col: "#c9b2ff" };
_cb.haze = null;   // { id, C, by, side: "you" | "foe", round, at }: the smoke on the field; round: the one it was thrown in
function cardHaze() {   // the smoke on the field in this round, or null: `cut`, the points of ACCURACY it takes; `turn`, 1 at its thickest; `left`, the turns it has, this one too
    const H = _cb.haze, L = H && H.C.haze, i = H ? _cb.round - H.round : -1; if (!L || _cb.phase !== "on" || !(i >= 0 && i < L.length)) return null;
    return { id: H.id, name: H.C.name, cut: L[i], turn: i + 1, left: L.length - i, turns: L.length, side: H.side, at: H.at };
}
function cardHazeCut() { const h = cardHaze(); return h ? h.cut / 100 : 0; }
function cardHazeSay() { const h = cardHaze(); return h ? "ACCURACY \u2212" + h.cut + " \u00b7 " + (h.left > 1 ? h.left + " TURNS LEFT" : "LAST TURN") + " \u00b7 BOTH SIDES" : ""; }
function cardHazePlay(by, id, as, keep) {   // thrown by `by`, one of either side; what the banner and the log say (as: the card as it is played; keep: its record, so it can be taken back)
    const C = as || CARD_CHANCE[id]; if (!C || !C.haze || !by) return null; const was = _cb.haze;
    _cb.haze = { id, C, by, side: _cb.foes.indexOf(by) >= 0 ? "foe" : "you", round: _cb.round, at: _cbF() }; if (keep) keep.haze = { was, on: _cb.haze }; _cbRefresh();   // (no wave over the field: the owner, 2026-12-29, "It doesn't need a dramatic battle aesthetic")
    return C.name + " \u00b7 SMOKE OVER THE WHOLE FIELD \u00b7 ACCURACY \u2212" + C.haze[0] + ", BOTH SIDES";
}
function cardHazeBack(r) {
    if (!r || !r.haze) return; const Q = r.haze; if (_cb.haze === Q.on) { _cb.haze = Q.was; return; }
    for (const q of _cb.tcPlaced) if (q.haze && q.haze.was === Q.on) q.haze.was = Q.was;   // (another thrown after it stays: only what that one would go back to changes)
}   // (SMOKE BOMB taken back: the smoke there was before it, or none)
function cardHazeRound() {   // a round begins: thinner, or gone, and the log says so
    if (!_cb.haze) return; const h = cardHaze();
    if (!h) { _cb.haze = null; _cbLogAdd("THE SMOKE HAS CLEARED", "tactic"); } else if (h.turn > 1) _cbLogAdd("THE SMOKE THINS \u00b7 " + cardHazeSay(), "tactic");
}
// FOR THE 3D VIEW (view3d/gamemap.js battleSmoke): the turn it is in, who stands in it, and where a puff may stand: the corners round the field's edge, each once, with a number of its own from 0 to 1, spread evenly
// (a turn shows those under its share, so as the smoke thins puffs only go, none come). Made once for a field; the same object each frame
const _smkView = { cells: null, spots: [], out: { turn: 0, at: 0, spots: null, who: [] } };
function cardHazeView() {
    const h = cardHaze(), H = h && typeof cardHexRoom === "function" ? cardHexRoom() : null, cells = H && H.cells; if (!cells || !cells.length) return null;
    if (_smkView.cells !== cells) {
        _smkView.cells = cells; const M = new Map(); let mx = 0, my = 0; for (const c of cells) { mx += c[0] / cells.length; my += c[1] / cells.length; }
        for (const c of cells) for (const p of cardHexCorners(c[0], c[1], 0)) { const k = Math.round(p[0] * 50) + ":" + Math.round(p[1] * 50), q = M.get(k); if (q) q.n++; else M.set(k, { x: p[0], y: p[1], n: 1 }); }
        _smkView.spots = [...M.values()].filter(q => q.n < 3).sort((a, b) => Math.atan2(a.y - my, a.x - mx) - Math.atan2(b.y - my, b.x - mx)).map((q, i) => [q.x, q.y, (i * 0.61803399 + 0.07) % 1]);   // (a corner of fewer than three hexes is on the edge)
    }
    const o = _smkView.out; o.turn = h.turn; o.at = h.at; o.spots = _smkView.spots;
    o.who.length = 0; for (const u of _cb.foes) if (u && u.health > 0) o.who.push(u); for (const f of followers) if (f && f.health > 0 && _cbInBattle(f)) o.who.push(f); return o;   // (a puff is small beside whoever stands there)
}
