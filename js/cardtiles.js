// ── A CARD SET ON A CREATURE: THE TILE UNDER IT (docs/INSTINCT-BATTLES.md §9.54; the owner, 2027-01-01) ──
// "I want it to be where you play your cards on the creatures and then [...] you can see the cards were played on those creatures and then whenever they attack those cards are revealed."
// Of the sign: "maybe like a digital tile under them". Of what it is for: "Anything that way you can see which opponents to look out for."
// BY INTERVIEW THE SAME DAY (each the owner's pick):
//   WHICH CARDS     "Only cards that go on an attack or a block": a MODIFY card on an attack, a block card on a block. An ACTION card is played in the open, as before.
//   WHAT IT TELLS   "Only that it has cards": no count, no kind, no name.
//   ITS LOOK        "A glowing circuit hex under it, in its side's colour".
//   THE ROBOT'S     seen "While I plan": it picks its cards before you plan (js/cardbattle.js _cbFoePlan: "the enemies pick now, unseen, before you plan"; its cards for each form, js/circuitcards.js R.plays).
//   REVEALED        "As that creature starts its attack"; a block's card "When the first hit lands on it"; a card on a creature that never acts is "spent and revealed".
// WHAT IS BUILT HERE: the tile, on both sides. It is lit from the moment a card is set on a creature's attack or block, and goes dark when the cards are told: a robot's as its form strikes or its
// block's cards are told (its plan's own lists empty then); yours as your follower's turn comes in the play-out, or, for a block's card, as its block comes down. Nothing of the rules changes.
// NOT BUILT, SAID PLAINLY: a block's card of yours is not yet held back till the first hit lands (its block is up from the moment it is laid, as before), and a robot's block cards are told when its
// block is, as before. The colours, the pattern and every number are the agent's, PROVISIONAL.
const CARD_TILE = { you: "#3ff5ff", foe: "#ff5a6a", dark: "#06283a", fill: 0.26, glow: 0.36, rim: 0.95, run: 90 };   // (run: frames for the light to run once along its traces)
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
// drawn with the floor's lit hexes (js/cardbattle.js cardBattleFloorDraw), so in the 3D view it lies on the floor under the bodies
function cardTileDraw(V) {
    const L = cardTiles(); if (!L.length || !V || typeof V.screenNow !== "function" || typeof ctx === "undefined") return;
    const f0 = _cbF(), K = CARD_TILE; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const t of L) {
        const q = _cbSq(t.u), h = cardHex(q[0], q[1]); if (!h || !Number.isFinite(h[0]) || !Number.isFinite(h[1])) continue;
        const lift = cardBattleLift(h[0], h[1]), P = cardHexCorners(h[0], h[1], 0.05).map(c => V.screenNow(c[0], c[1], lift)), C = V.screenNow(h[0], h[1], lift); if (!C || !P.every(c => c && Number.isFinite(c[0]) && Number.isFinite(c[1]))) continue;
        let R = 0; for (const c of P) R = Math.max(R, Math.hypot(c[0] - C[0], c[1] - C[1])); if (!(R > 2)) continue;
        const col = t.side === "foe" ? K.foe : K.you, seed = Math.round(h[0] * 13 + h[1] * 7), pul = 0.72 + 0.28 * Math.sin(f0 * 0.09 + seed), at = (a, i) => [C[0] + (P[i % 6][0] - C[0]) * a, C[1] + (P[i % 6][1] - C[1]) * a];
        const hex = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 6; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); };
        hex(); ctx.globalAlpha = K.fill * pul; ctx.fillStyle = col; ctx.fill();   // (the hex washed in its side's colour)
        ctx.globalAlpha = K.glow * pul; ctx.strokeStyle = col; ctx.lineWidth = Math.max(5, R * 0.2); ctx.stroke();   // (a wide faint stroke for its glow: no blurred shadow, too dear on an old iPad)
        ctx.globalAlpha = 0.55; ctx.strokeStyle = K.dark; ctx.lineWidth = Math.max(2.5, R * 0.07); ctx.stroke(); ctx.globalAlpha = K.rim * pul; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, R * 0.04); ctx.stroke();   // (its rim, dark under bright: it reads on a pale floor)
        // THE CIRCUIT: a trace in from each corner, a square turn, a node at its end; a light runs along each in turn
        const w = Math.max(1.6, R * 0.05), nd = Math.max(2.4, R * 0.085), run = (f0 % K.run) / K.run;
        for (let i = 0; i < 6; i++) {
            const a = at(0.9, i), b = at(i % 2 ? 0.62 : 0.5, i), m = at(i % 2 ? 0.62 : 0.5, i + 1), c = [(b[0] + m[0]) / 2, (b[1] + m[1]) / 2];
            ctx.globalAlpha = 0.5; ctx.strokeStyle = K.dark; ctx.lineWidth = w * 2.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
            ctx.globalAlpha = 0.8 * pul; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
            ctx.globalAlpha = 0.95; ctx.fillStyle = col; ctx.fillRect(c[0] - nd / 2, c[1] - nd / 2, nd, nd);
            const k = (run * 6 - i + 6) % 6; if (k < 1) { const x = k < 0.5 ? a[0] + (b[0] - a[0]) * k * 2 : b[0] + (c[0] - b[0]) * (k - 0.5) * 2, y = k < 0.5 ? a[1] + (b[1] - a[1]) * k * 2 : b[1] + (c[1] - b[1]) * (k - 0.5) * 2; ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"; ctx.fillRect(x - nd * 0.7, y - nd * 0.7, nd * 1.4, nd * 1.4); }
        }
    }
    ctx.restore();
}
