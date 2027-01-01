// ── A CARD SET ON A CREATURE: THE TILE UNDER IT (docs/INSTINCT-BATTLES.md §9.54; the owner, 2027-01-01) ──
// "I want it to be where you play your cards on the creatures and then [...] you can see the cards were played on those creatures and then whenever they attack those cards are revealed."
// Of the sign: "maybe like a digital tile under them". Of what it is for: "Anything that way you can see which opponents to look out for."
// BY INTERVIEW THE SAME DAY (each the owner's pick):
//   WHICH CARDS     "Only cards that go on an attack or a block": a MODIFY card on an attack, a block card on a block. An ACTION card is played in the open, as before.
//   WHAT IT TELLS   "Only that it has cards": no count, no kind, no name.
//   ITS LOOK        "A glowing circuit hex under it, in its side's colour"; then, shown one: a tile of digital static (below).
//   THE ROBOT'S     seen "While I plan": it picks its cards before you plan (js/cardbattle.js _cbFoePlan: "the enemies pick now, unseen, before you plan"; its cards for each form, js/circuitcards.js R.plays).
//   REVEALED        "As that creature starts its attack"; a block's card "When the first hit lands on it"; a card on a creature that never acts is "spent and revealed".
// WHAT IS BUILT HERE: the tile, on both sides. It is lit from the moment a card is set on a creature's attack or block, and goes dark when the cards are told: a robot's as its form strikes or its
// block's cards are told (its plan's own lists empty then); yours as your follower's turn comes in the play-out, or, for a block's card, as its block comes down. Nothing of the rules changes.
// NOT BUILT, SAID PLAINLY: a block's card of yours is not yet held back till the first hit lands (its block is up from the moment it is laid, as before), and a robot's block cards are told when its
// block is, as before. The colours, the pattern and every number are the agent's, PROVISIONAL.
const CARD_TILE = { you: "#3ff5ff", foe: "#ff5a6a", dark: "#071a24", wash: 0.5, tint: 0.2, rim: 0.95, cols: 15, flick: 3, empty: 0.5, tearEvery: 14, tearOdds: 0.3 };   // (cols: squares across a hex; flick: frames a square holds; empty: the share unlit; tearEvery, tearOdds: every so many frames, how often a band tears)
_cb.tileSeen = null;   // { round, set: the followers of yours whose turn has come in this round's play-out }
// the side whose tile is lit under u now: "you", "foe", or null
function cardTileOn(u) {
    if (!u || typeof _cb === "undefined" || _cb.phase !== "on" || u.dead) return null;
    const R = _cb.rob, play = R && R.plays && typeof R.plays.get === "function" ? R.plays.get(u) : null;
    if (play) return (play.mods && play.mods.length) || (play.guards && play.guards.length) || play.guard ? "foe" : null;   // (a robot's form: what its plan still holds for its hit or its block)
    const L = _cb.tcPlaced || []; let atk = false, blk = false;
    for (const r of L) { if (!r || r.f !== u || !r.C) continue; if (r.C.guard) blk = true; else if (typeof tacticType !== "function" || tacticType(r.id) === "modify") atk = true; }
    if (!atk && !blk) return null;
    const seen = !!(_cb.tileSeen && _cb.tileSeen.round === _cb.round && _cb.tileSeen.set.has(u));
    return (atk && !seen) || (blk && !!u._cbBlock && !seen) ? "you" : null;
}
// every tile lit now: [{ u, side }] (for the drawing, and for the tests)
function cardTiles() {
    if (typeof _cb === "undefined" || _cb.phase !== "on") return [];
    // (YOURS ARE TOLD AS THEIR TURN COMES: the follower whose turn it is in the play-out is marked, here, where every frame of a battle passes)
    if (!_cb.tileSeen || _cb.tileSeen.round !== _cb.round) _cb.tileSeen = { round: _cb.round, set: new Set() };
    const T = _cb.turn; if (_cb.playing && T && T.who === "act" && T.f) _cb.tileSeen.set.add(T.f);
    const out = [], all = (typeof _cbSquad === "function" ? _cbSquad() : []).concat(_cb.foes || []);
    for (const u of all) { const side = cardTileOn(u); if (side) out.push({ u, side }); }
    return out;
}
// ITS LOOK: A TILE OF DIGITAL STATIC (the owner, 2027-01-01, shown the first one, a glowing hex with circuit traces: "That's not the type of tile I was talking about. I need a real digital tile like you
// know sort of static he maybe glitchy but not to be confused with the glitch status"). The hex is a screen of static: a grid of small squares that flicker every few frames, most in its side's
// colour, some white, some dark, over a dim wash; fine scan lines across it; and now and then a band of it tears sideways for a moment. It lies on the floor and stays inside its hex.
// NOT THE GLITCHED STATUS (view3d/statuses.js: "yellow bars and specks jumping round it in steps; its body flashing magenta and cyan"): nothing of the tile is on the body, nothing jumps round
// it, there is no yellow and no magenta, and the body's own colours are untouched. The squares' size, how fast they flicker and how often it tears: the agent's, PROVISIONAL.
// Drawn with the floor's lit hexes (js/cardbattle.js cardBattleFloorDraw), so in the 3D view it lies on the floor under the bodies.
function _ctHash(a, b, c) { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); }   // (the same static for the same square and moment: no Math.random in the drawing)
function cardTileDraw(V) {
    const L = cardTiles(); if (!L.length || !V || typeof V.screenNow !== "function" || typeof ctx === "undefined") return;
    const f0 = _cbF(), K = CARD_TILE, tick = Math.floor(f0 / K.flick); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round";
    for (const t of L) {
        const q = _cbSq(t.u), h = cardHex(q[0], q[1]); if (!h || !Number.isFinite(h[0]) || !Number.isFinite(h[1])) continue;
        const lift = cardBattleLift(h[0], h[1]), P = cardHexCorners(h[0], h[1], 0.04).map(c => V.screenNow(c[0], c[1], lift)), C = V.screenNow(h[0], h[1], lift); if (!C || !P.every(c => c && Number.isFinite(c[0]) && Number.isFinite(c[1]))) continue;
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const c of P) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); } const W = x1 - x0, H = y1 - y0; if (!(W > 6 && H > 4)) continue;
        const col = t.side === "foe" ? K.foe : K.you, seed = Math.round(h[0] * 13 + h[1] * 7), hex = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 6; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };
        ctx.save(); hex(); ctx.clip();
        ctx.globalAlpha = K.wash; ctx.fillStyle = K.dark; ctx.fillRect(x0, y0, W, H); ctx.globalAlpha = K.tint; ctx.fillStyle = col; ctx.fillRect(x0, y0, W, H);   // (the screen: dark, with its side's colour over it)
        // THE STATIC: squares on a grid, each lit or not by the moment; a torn band is drawn a little to one side
        const g = Math.max(3, W / K.cols), rows = Math.ceil(H / g), cols = Math.ceil(W / g), tear = _ctHash(seed, Math.floor(f0 / K.tearEvery), 7) < K.tearOdds ? Math.floor(_ctHash(seed, Math.floor(f0 / K.tearEvery), 3) * rows) : -9, shift = g * (1.5 + 2 * _ctHash(seed, tick, 11)) * (_ctHash(seed, tick, 5) < 0.5 ? -1 : 1);
        for (let r = 0; r < rows; r++) { const dx = r === tear || r === tear + 1 ? shift : 0, y = y0 + r * g;
            for (let c = 0; c < cols; c++) { const n = _ctHash(c + seed, r, tick); if (n < K.empty) continue; const k = _ctHash(c, r + seed, tick + 17);
                ctx.globalAlpha = 0.35 + 0.6 * n; ctx.fillStyle = k < 0.16 ? "#ffffff" : k < 0.3 ? K.dark : col; ctx.fillRect(x0 + c * g + dx, y, g * 0.86, g * 0.86); } }
        ctx.globalAlpha = 0.22; ctx.fillStyle = K.dark; for (let y = y0 + ((f0 * 0.25) % (g * 0.9)); y < y1; y += g * 0.9) ctx.fillRect(x0, y, W, Math.max(1, g * 0.18));   // (scan lines, drifting down)
        ctx.restore();
        hex(); ctx.globalAlpha = 0.6; ctx.strokeStyle = K.dark; ctx.lineWidth = Math.max(2.5, W * 0.035); ctx.stroke(); ctx.globalAlpha = K.rim; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, W * 0.02); ctx.stroke();   // (its edge, dark under bright: a tile, and it reads on a pale floor)
    }
    ctx.restore();
}
