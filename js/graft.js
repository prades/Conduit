// ─────────────────────────────────────────────────────────
//  GRAFT, AND HIS GARDEN beside the Casino (docs/FACILITY-CIRCUIT.md §0, "GRAFT AS BUILT"; the garden's place: design/sewer-dungeon/trace.js nw_wing; its pieces: design/props/models/graftlab.js; his body, the
//  mist and the light: view3d/graftlab.js)
// ─────────────────────────────────────────────────────────
// THE OWNER'S RULES (2027-01-01, question boxes and messages): he is a walking greenhouse, a snail whose shell is one, always misting; he has always lived down here, never upstairs, banned from nothing; he collected
// burned-out cards and made followers from them, with no egg: bare crystals in the soil; one of them just kept growing, and he found it out by accident; open about all of it, cool, an extrovert, free with what he has.
// His garden is "like a mall corner", open floor anybody can step right into.
// NOT BUILT: the five burned-out cards of the channel and a Mutator card for each, the vial, his fight, his Mutator class (docs/OPEN-QUESTIONS.md).
// THE AGENT'S, PROVISIONAL: every word he says, the way he goes round and how fast, the distances and the times.
const GRAFT = {
    room: "sd_nw_wing", console: "sd_graft_console",
    // his way round his garden, from the console's middle (tiles): each stop he waters [x, y, where he looks], or a point he only passes [x, y]
    way: [[0, 1.7, -1.57], [-1.8, 2.7], [-3.4, 3.6, -1.57], [-8.2, 5.4], [-10.2, 6.0, 3.14], [-7.6, 7.5], [-5.0, 7.6, -1.57], [-2, 6.6], [-1.8, 5.0, 0], [-1.8, 2.9]],
    speed: 0.012, rest: 300,                 // tiles a frame; how long he waters each (frames)
    near: 3.0, leave: 5.5, tap: 4,           // how near him he talks to you, how far you walk off to end it, how near a tap reaches him (tiles)
    foot: "TAP \u00b7 NEXT",
};
const GRAFT_WHO = { isRobot: true, id: "graft", name: "GRAFT", col: "#8fe06a", sub: "THE GARDENER" };
const GRAFT_LINES = {
    hello: ["Hey! Come in, come in! No door, no charge. Mind the mist.",
            "I'm GRAFT. I've always lived down here. It's damp. Plants love it.",
            "See the crystals in the soil? They're from burned-out cards. The channel washes them up, and I plant them.",
            "No egg. They just sprout! Warm light, good company, and up comes a follower.",
            "Have a look around. Stay as long as you like."],
    chat: ["You came back! Good. The garden likes company.",
           "Sorry about the mist. No, I'm not. It's great for the leaves.",
           "One of mine never stopped growing. I didn't do a thing! I just kept watering.",
           "That old console used to clean the water. I rewired it. Now it shows me what's inside a crystal.",
           "Look at your followers! They have so much more in them. Do they know? Somebody should tell them."],
};
let _gf = { met: false, n: 0 };   // (what the save keeps: whether he has said hello, and which of his small talk comes next)
const _gfv = { F: null, at: null, r: null, i: 0, until: 0, visit: false, talk: null };

function graftHere() { return typeof circuitOn === "function" && circuitOn() && !!_fp && !!_fp.F && _gfPlace() !== null; }
function _gfPlace() {   // (the console's middle, read off the map once a building)
    if (_gfv.F === _fp.F) return _gfv.at; _gfv.F = _fp.F; const s = _fp.F.solids.find(q => q.id === GRAFT.console); _gfv.r = null; _gfv.i = 0; _gfv.until = 0; _gfv.talk = null; _gfv.visit = false;
    _gfv.at = s ? [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2] : null; return _gfv.at;
}
function graftView() {   // him for the 3D view (view3d/gameview.js), or null: { id, x, y, dir, talk }
    if (!graftHere()) return null; if (!_gfv.r) { const w = GRAFT.way[0]; _gfv.r = { id: "graft", x: _gfv.at[0] + w[0], y: _gfv.at[1] + w[1], dir: w[2], talk: 0 }; }
    return _gfv.r;
}
function graftRoomNear() { return graftHere() && typeof player !== "undefined" && !!player && Math.hypot(player.x - _gfv.at[0], player.y - _gfv.at[1]) < 40; }

const _GF_GROUP = "graft";
function _gfIn() { const r = typeof facilityRoomAt === "function" ? facilityRoomAt(player.x, player.y, _fp.F) : null; return !!r && r.id === GRAFT.room; }
function _gfNext() {
    const K = _gfv.talk; if (!K) return; if (K.i >= K.lines.length) { _gfv.talk = null; dialogueDismiss(_GF_GROUP); return; }
    const text = K.lines[K.i]; if (K.i === K.lines.length - 1) { if (K.hello) _gf.met = true; else if (!K.seen) { K.seen = true; _gf.n++; } }
    dialogueSay(GRAFT_WHO, text, { key: "graft:" + _ciF() + ":" + K.i, group: _GF_GROUP, hold: true, now: true, foot: GRAFT.foot, onTap: () => { if (_gfv.talk === K) { K.i++; _gfNext(); } } });
}
function _gfTalk() { _gfv.visit = true; _gfv.talk = _gf.met ? { lines: [GRAFT_LINES.chat[_gf.n % GRAFT_LINES.chat.length]], i: 0 } : { lines: GRAFT_LINES.hello, i: 0, hello: true }; _gfNext(); }
function _gfLeave() { _gfv.visit = false; _gfv.talk = null; dialogueDismiss(_GF_GROUP); }
// A TAP ON HIM (js/targeting.js targetPress): something else he has to say
function graftTap(ex, ey) {
    const r = graftView(); if (!r || _clBusy() || _gfv.talk || typeof _ciScreen !== "function" || dialogueCurrent() || Math.hypot(player.x - r.x, player.y - r.y) > GRAFT.tap) return false;
    const p = _ciScreen(r, 30); if (!p || Math.hypot(ex - p[0], ey - p[1]) > 64) return false; _gfTalk(); return true;
}

// ── EACH FRAME (js/facilitytutorial.js facilityTutorialTick) ──
function graftTick() {
    if (typeof player === "undefined" || !player || !graftRoomNear() || typeof dialogueSay !== "function") { if (_gfv.visit) _gfLeave(); return; }
    if (_clBusy()) { if (_gfv.visit) _gfLeave(); return; }
    const r = graftView(), f = _ciF(), d = Math.hypot(player.x - r.x, player.y - r.y), c = dialogueCurrent(); r.talk = c && c.group === _GF_GROUP && (c.t || 0) < 6 ? 1 : 0;
    let to = null;
    if (_gfv.visit) to = Math.atan2(player.y - r.y, player.x - r.x);
    else {   // (on his way round: to the next point, then he waters what stands there)
        if (_gfv.until > f + GRAFT.rest) _gfv.until = f;   /* (a new game sets the clock back) */ const w = GRAFT.way[_gfv.i % GRAFT.way.length], x = _gfv.at[0] + w[0], y = _gfv.at[1] + w[1], dx = x - r.x, dy = y - r.y, L = Math.hypot(dx, dy);
        if (L > 0.03) { to = Math.atan2(dy, dx); const off = Math.abs(Math.atan2(Math.sin(to - r.dir), Math.cos(to - r.dir))), s = Math.min(L, GRAFT.speed * Math.max(0, 1 - off * 1.2)); r.x += dx / L * s; r.y += dy / L * s; _gfv.until = f + (w.length > 2 ? GRAFT.rest : 0); }
        else { if (w.length > 2) to = w[2]; if (f >= _gfv.until) _gfv.i = (_gfv.i + 1) % GRAFT.way.length; }
    }
    if (to !== null) { const t = Math.atan2(Math.sin(to - r.dir), Math.cos(to - r.dir)); r.dir += Math.max(-0.03, Math.min(0.03, t * 0.08)); }
    if (_gfv.visit) { if (d > GRAFT.leave || !_gfIn() && d > GRAFT.near + 0.5) { _gfLeave(); return; } if (_gfv.talk && !dialogueLines().some(l => l.group === _GF_GROUP)) _gfNext(); return; }   // (another voice took the box: the line again)
    if (_gfv.away === undefined) _gfv.away = true; if (d > GRAFT.leave) _gfv.away = true;   // (one word a visit: walk off and come back for the next)
    if (_gfv.away && d <= GRAFT.near && _gfIn() && !c && !(typeof dialoguePaused === "function" && dialoguePaused())) { _gfv.away = false; _gfTalk(); }
}

// ── SAVED ──
function graftSave() { return _gf.met || _gf.n ? { met: !!_gf.met, n: _gf.n | 0 } : undefined; }
function graftApply(s) { _gf = { met: !!(s && s.met), n: s && Number.isFinite(s.n) ? Math.max(0, s.n | 0) : 0 }; _gfv.F = null; _gfv.r = null; _gfv.visit = false; _gfv.talk = null; _gfv.away = true; }
