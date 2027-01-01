// ─────────────────────────────────────────────────────────
//  HIT AND STAND'S CLINIC, in The Underground's Northeast Offices (docs/FACILITY-CIRCUIT.md §0, "HIT AND STAND"; its map pieces: design/sewer-dungeon/trace.js; its scenery and its door:
//  design/props/models/clinic.js; the pair's bodies: view3d/clinicbots.js)
// ─────────────────────────────────────────────────────────
// THE OWNER'S RULES (2026-12-19 and 26, question boxes): HIT, a loud garage boss built from a red toolbox, and STAND, a tired night doctor whose face is a heart monitor. Their door opens the first
// time you lose a battle in The Underground and stays open; every fight you lose down there, you wake in the clinic (the owner, 2026-12-27; till then the Crystal, and you followed their shouting down the hall: it is
// still heard when you walk out before they have told you about your loss); no hint of it in the quest box, no one tells you. You find them arguing over
// your fight ("the replay", its words the owner's pick). HIT tells you how to hit harder, STAND how to survive: one tip each read from the fight you just lost, one each about the rival who beat you;
// the tips are true; every loss down there brings something new; with no new loss they bicker and gossip (SNARE, SURGE and GRAFT, never how to beat them). They speak only of a rival who has already
// beaten you. Nothing is written down for you: come back to hear it again. After you beat that rival, both take the credit. Each tells you in private that the other is a fraud. A visit ends in a fight
// for the last word, still heard down the hall. They take no pay: a vow. They heal nobody (every battle ends with a full heal).
// NOT BUILT: JACKPOT's rigged fight (it would count as the loss that opens the door), WIRETAP's job (a listener in HIT's drawers), the truth that they are best friends.
// THE LINES: the first scene's are the owner's pick, the rest the agent's, approved as they are (the owner, 2026-12-27). THE AGENT'S, PROVISIONAL (docs/OPEN-QUESTIONS.md, "HIT and STAND's advice"): where each stands, the distances and the times; a forfeit is not a loss; the way in from the
// High Ledge Room is shut with the door and opens with it.
const CLINIC = {
    room: "sd_ne_offices", table: "sd_clinic_table", door: "sd_clinic_door", crack: "sd_clinic_crack",
    hitAt: [-2.3, 0.6], standAt: [2.3, 0.2],   // where each stands, from the table's middle (tiles): HIT in its garage, STAND in its ward
    near: 4.4, leave: 6.4,                     // how near the table they talk to you, and how far you walk off to end it (tiles)
    wake: [[0, 2], [0, 2.5], [0, 1.5], [1, 2], [-1, 2]],   // where you wake after a loss, from the table's middle: before it, between the two of them (the first of these that is free floor)
    tap: 3,                                    // how near one of them a tap has a word with it alone (tiles)
    shout: { every: 260, ahead: 5, first: Infinity, later: 10, life: 150 },   // THE SHOUTING: frames between shouts, how far along your way to the door each is heard (tiles), how many a loss brings (the first: until you come)
    last: { every: 75, life: 120 },            // THE LAST WORD: frames between one and the next
    stomp: { far: 0.7, rate: 0.011 },          // HIT stomps about while it argues: how far (tiles), how fast
    foot: "TAP \u00b7 NEXT",
};
const CLINIC_WHO = {
    hit:   { isRobot: true, id: "clinic_hit", name: "HIT", col: "#ff6a52", sub: "THE MECHANIC" },
    stand: { isRobot: true, id: "clinic_stand", name: "STAND", col: "#6fe39a", sub: "THE MEDIC" },
};
// ── EVERY WORD THEY SAY ── {A} the rival; {F} one of its creatures; {M} one of yours; {E} {R} an element's name, yours and the rival's; {N} a number in words; {T} {t} the rounds the fight went
const CLINIC_LINES = {
    replay: [["hit", "One more swing! ONE!"], ["stand", "There was no one left to swing."], ["hit", "Details!"], ["stand", "...We have a visitor."], ["hit", "Good! YOU tell him!"]],   // (THE OWNER'S PICK, 2026-12-26)
    vow: [["stand", "Sit. Who's your patient? No charge. We took a vow: anybody who walks in."]],
    argue: {   // (a later loss: a new argument over it)
        brak:   [["hit", "You let the FLOOR beat you! The FLOOR!"], ["stand", "It was a very good floor."]],
        suds:   [["hit", "You lost to BATHWATER!"], ["stand", "Very clean bathwater."]],
        gravel: [["hit", "You got CHEWED! By ROCKS!"], ["stand", "I noticed. I am still sweeping up."]],
        salvage: [["hit", "You lost to a pile of SPARE PARTS!"], ["stand", "Very polite spare parts."]],
        snare: [["hit", "You tripped on a STRING! A piece of STRING!"], ["stand", "Three pieces."]],
        outofoffice: [["hit", "You lost to a VACATION MESSAGE!"], ["stand", "A very restful one."]],
        again:  [["hit", "{A}? {A} AGAIN?!"], ["stand", "Let our visitor sit down first. Then shout."]],
    },
    close: [["stand", "That is all of it. Forget any, and you can come back and hear it again."]],   // (after the first tips only)
    // THE TIP READ FROM THE FIGHT YOU LOST: the first that fits, one it did not say last time before one it did (clinicFightTip)
    fightHit: {
        energy: "MORE! You had {N} energy left and you SAT on it!",   // (the owner heard this one with the options, 2026-12-26)
        close:  "{F} was nearly DOWN! One more hit on {F}! ONE!",
        spread: "You hit {N} of them and dropped NOBODY! Pick ONE! Stay on it till it's DOWN!",
        best:   "{M} did the most damage out there! Give {M} more energy! MORE!",
        any:    "{T} rounds! Hit hard in the FIRST one, not the last one!",
    },
    fightStand: {
        weak:  "{M} is {E}. {R} hits {E} harder than most. Give {M} the night off.",
        foe:   "Most of what hurt you came from {F}. Stay out of its reach, or put it down first.",
        first: "{M} fell first, in round {N}. You were one short from then on. Keep it behind the others.",
        block: "You never blocked. Breathe. Nobody dies of blocking once in a while.",
        any:   "You lasted {t} rounds. That is not nothing. Sit down. Then go again.",
    },
    // THE TIPS ABOUT THE RIVAL WHO BEAT YOU, one each a loss, in this order and round again. Each is true of the game's rules (tests/clinic.js holds the elements to the chart)
    rival: {
        brak: {
            hit: ["{A} is all GROUND! Hit it with WATER, ICE, TOXIC or BLOOM! They go in HARDER!",
                  "DUSTJAW gets the spare GROUND energy! It's saving up for SINKHOLE! Knock DUSTJAW down FIRST!",
                  "ELECTRIC and FIRE hit {A} SOFT! Leave them HOME!"],
            stand: ["SINKHOLE takes one of yours and everyone touching it. So don't stand touching.",
                    "First you are slowed, then the floor goes. A slowed follower walks fewer hexes. Spread out early.",
                    "You can't block an earthquake. Don't spend a block on the floor. Move."] },
        suds: {
            hit: ["{A} is all WATER! ELECTRIC! ICE! BLOOM! Those go in HARD!",
                  "FIRE, ROCK and GROUND hit {A} SOFT! Pack something ELSE!",
                  "HYDRA STONE pulls you right up to it! GOOD! Now you're in reach! HIT it!"],
            stand: ["A SOAKED follower loses its turn one time in four. Don't hang the whole plan on a wet one.",
                    "TIDAL WAVE goes wide, but only forward. Stand behind HYDRA STONE, not in front.",
                    "BUBBLE FLOOD soaks and slows whoever is round DIVEPOD. So don't be round DIVEPOD."] },
        gravel: {
            hit: ["{A} is all ROCK! WATER, FLUX, BLOOM or METAL! Those go in HARD!",
                  "GRINDSTONE heals every time it chews! So everybody on GRINDSTONE! Finish it FAST!",
                  "ICE and FIRE hit {A} SOFT! Leave them HOME!"],
            stand: ["FEEDING FRENZY and GREAT BEAM both go in a straight line. So don't stand in one.",
                    "When CAPSTONE skips an attack, it is storing power. Its next beam hits harder. Be somewhere else.",
                    "That rock that hasn't moved is AMBERLASH. You can't pick it, but an attack that covers an area still hits it."] },
        salvage: {   // (SIR SALVAGE, 2026-12-28: the agent's lines, PROVISIONAL)
            hit: ["{A} is all METAL! FIRE, ELECTRIC or GROUND! Those go in HARD!",
                  "DEADWEIGHT hits HARDER the farther it ROLLS! So get right UP to it! No run-up! HIT it!",
                  "ICE, ROCK and BLOOM hit {A} SOFT! Leave them HOME!"],
            stand: ["SILVERHOOD's knives go deeper into anyone who is bleeding. Keep the bleeding one far from SILVERHOOD.",
                    "ONE FOR EVERYONE is one knife each, wherever you stand. You can't hide from it. Have some health left.",
                    "Whoever starts next to ACCELERATOR BUG walks farther. They reach you sooner than you think. Stand farther back."] },
        snare: {   // (SNARE, 2027-01-01: the agent's lines, PROVISIONAL. Three elements, so no "is all")
            hit: ["{A} brings THREE kinds! ELECTRIC for DEADWEIGHT! WATER for AMBERLASH! CORE for VOIDSTAR! Those go in HARD!",
                  "His three won't STEP on his wires! So PUSH them on! Onto HIS OWN WIRES! HA!",
                  "BLOOM hits AMBERLASH HARD and DEADWEIGHT SOFT! So LOOK who you're hitting!"],
            stand: ["Three wires under the sand, somewhere new each time. Each one works once. After the third, walk where you like.",
                    "One of yours on the hook can't walk, but it can still hit and it can still block. Don't waste its turn waiting.",
                    "DUST FEELER feels a wire from two hexes away and points at it. Bring DUST FEELER."] },
        outofoffice: {   // (OUT OF OFFICE, 2026-12-29: the agent's lines, PROVISIONAL)
            hit: ["{A} is all BLOOM! FIRE, ICE, TOXIC or METAL! Those go in HARD!",
                  "They HEAL each other! So don't hit all THREE a little! Hit ONE! Till it's DOWN!",
                  "WATER, ROCK and GROUND hit {A} SOFT! Leave them HOME!"],
            stand: ["MEND costs them energy, not a turn. They can heal and strike in the same round. Don't count on a rest.",
                    "PINK THICKET holds you in place, and it heals them with what it takes from you. Don't stand together for it.",
                    "SUNDEW can swallow one of yours whole. Hit SUNDEW until it lets go."] },
    },
    credit: [   // (you beat a rival they had advised you on)
        [["hit", "You beat {A}! That was MY tip! MINE!"], ["stand", "You beat {A} because you were still standing. That was mine."], ["hit", "Nobody wins by STANDING!"], ["stand", "Everybody who won was standing."]],
        [["hit", "{A} is DOWN! I said HARDER! And LOOK!"], ["stand", "I said longer. And look."], ["hit", "Who said it FIRST?!"], ["stand", "You did. Over the top of me."]],
    ],
    gossip: [   // (the holders: small things, never how to beat them)
        [["stand", "SNARE was in. Never looked up once. Said thank you to my wheels."], ["hit", "I got NOTHING! Not a WORD!"]],
        [["stand", "SURGE asked if anybody clapped. Every visit, the same question."], ["hit", "So I CLAP! What?! It's not HARD!"]],
        [["hit", "GRAFT brought us a PLANT! It's on MY side!"], ["stand", "It leans toward mine."]],
        [["hit", "SNARE keeps a second place ribbon under that tarp!"], ["stand", "We were asked not to say that."]],
        [["hit", "SURGE fixed my LAMP! Nobody ASKED! Just couldn't walk PAST it!"], ["stand", "It was the arena's electrician, once. It still counts the lights."]],
        [["hit", "GRAFT offered to IMPROVE me! ME!"], ["stand", "I said to start with the volume."]],
    ],
    bicker: [
        [["hit", "You put TAPE on my WRENCH!"], ["stand", "It was on my side of the line."]],
        [["stand", "Your oil has crossed the line again."], ["hit", "The LINE crossed my OIL!"]],
        [["hit", "What that patient needs is a BIGGER MOTOR!"], ["stand", "What that patient needs is a nap."]],
        [["hit", "I could fix that beeping!"], ["stand", "That beeping is me."]],
    ],
    again: ["stand", "Which one do you want to hear again?"], againNone: "NOTHING",   // (no new loss: the tips again, a rival at a tap)
    fraud: {   // (in private: a tap on one of them)
        hit:   ["PSST! STAND? Couldn't fix a squeaky WHEEL! Total FRAUD! Keep it QUIET!", "STAND reads that chart UPSIDE DOWN! I've SEEN it! FRAUD!"],
        stand: ["Between us: HIT has never fixed a thing. A fraud. A loud one.", "That is not a mechanic. That is a lunchbox with opinions."],
    },
    shout: [["hit", "ONE MORE SWING!"], ["stand", "No."], ["hit", "HARDER!"], ["stand", "Sit down."], ["hit", "I AM SITTING DOWN!"]],   // (down the hall, until you come)
    last: [[["hit", "HIT HARDER!"], ["stand", "Live longer."], ["hit", "HARDER!"], ["stand", "Longer."], ["hit", "HARDER!!"]],
           [["stand", "Rest."], ["hit", "SWING!"], ["stand", "Rest first."], ["hit", "SWING FIRST!"], ["stand", "...Good night."]]],
};
const _CL_NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
function _clNum(n) { return _CL_NUM[n] || String(n); }

// ── WHAT THE SAVE KEEPS ── open: the door; met: the first scene heard; n: losses down there; heard: the last of them they have talked over; rec: a rival that beat you { n, r: the last fight's report,
// h, s: the fight tips' kinds last said, k: how many of its tips each has given }; last: the rival of the last loss; credit: rivals beaten since their tips; g, b, f, w: which gossip, bickering, fraud and last word come next
function clinicFresh() { return { open: false, met: false, n: 0, heard: 0, last: null, rec: {}, credit: [], c: 0, g: 0, b: 0, f: 0, w: 0 }; }
let _cl = clinicFresh();
const _clv = { talk: null, visit: false, spoke: false, said: null, saidAt: -1e9, view: null, F: null, at: null, shoutAt: -1e9, shouts: 0, shoutN: 0, lastWord: null, fight: null, look: false };   // (this moment's: nothing of it is saved)
function clinicState() { return _cl; }
function clinicRivals() { return Object.keys(CLINIC_LINES.rival); }

// ── THE FIGHT YOU LOST ──
// As a battle closes, before anything of it is let go (js/cardbattle.js cardBattleEnd): a robot's battle down there with every one of yours down is read into a report
function clinicFightEnd() {
    _clv.fight = null; if (typeof _cb === "undefined" || !_cb.rob || !_cb.foes.some(f => f && !f.dead && f.health > 0) || _cbSquad().length) return null;
    return (_clv.fight = clinicReport(_cb.rob.id));
}
// { id, t: rounds; n: energy not used; f: its creature nearest to going down { name, k: its health's share }; hurt, downed: how many of its creatures you hurt and dropped; best: yours that did the most
// damage; foe: its creature that did the most { name, k: its share of it }; first: yours that fell first { name, at: the round }; weak: yours that was hit hardest by its element { name, el, by }; blocked }
function clinicReport(id) {
    const L = _cb.log || [], nm = u => String(_cbLogName(u)).slice(0, 24), top = m => { let b = null; for (const [u, v] of m) if (!b || v > b[1]) b = [u, v]; return b; }, add = (m, u, v) => { if (u) m.set(u, (m.get(u) || 0) + v); };
    const did = new Map(), took = new Map(), hurt = new Set(), weak = new Map(); let all = 0, first = null, blocked = false;
    for (const e of L) {
        if (e.kind === "you" && /BLOCK/.test(e.text)) blocked = true;
        if (e.kind !== "hit" || !(e.dmg > 0)) continue;
        if (!e.bad) { add(did, e.src, e.dmg); hurt.add(e.tgt); continue; }
        add(took, e.src, e.dmg); all += e.dmg; if (!first && e.tgt && /DOWN$/.test(e.text)) first = { name: nm(e.tgt), at: Math.max(1, e.round | 0) };
        const by = e.src && e.src.element, el = e.tgt && e.tgt.element; if (by && el && typeof getElementMultiplier === "function" && getElementMultiplier(by, el) > 1) add(weak, e.tgt, e.dmg);
    }
    if (L.length && L[0].round > 1) first = null;   // (a fight so long its first rounds have left the log)
    const up = _cb.foes.filter(f => f && !f.dead && f.health > 0 && f.maxHealth > 0).sort((a, b) => a.health / a.maxHealth - b.health / b.maxHealth), foe = top(took), best = top(did), w = top(weak), E = _cb.en;
    return { id, t: Math.max(1, _cb.round | 0), n: E ? (E.hand || []).length + (typeof _cbStoreOf === "function" ? _cbStoreOf(_cb).length : 0) : 0,
        f: up.length ? { name: nm(up[0]), k: Math.round(up[0].health / up[0].maxHealth * 100) / 100 } : null, hurt: hurt.size, downed: _cb.foes.filter(f => f && (f.dead || !(f.health > 0))).length,
        best: best ? nm(best[0]) : null, foe: foe && all > 0 ? { name: nm(foe[0]), k: Math.round(foe[1] / all * 100) / 100 } : null, first, weak: w ? { name: nm(w[0]), el: w[0].element, by: foe && foe[0].element } : null, blocked };
}
// YOU WAKE IN THE CLINIC (the owner, 2026-12-27: "whenever you lose your followers, lose a fight in Underground, you teleport to the clinic"; it was the Crystal, upstairs): your whole squad down to a robot
// of The Underground, you are set down by the clinic's table (js/cardbattle.js cardBattleSquadDownHome) and your followers come back beside you there (js/game.js, the respawn queue's cbBack). Where, or null:
// a battle lost upstairs, or no clinic. The door is opened with it, whoever beat you, so nobody is ever shut in.
function clinicWake() {
    const R = _clv.fight, r = R && typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === R.id) : null; if (!r || !r.def || !/^sd_/.test(r.def.room || "") || !clinicHere()) return null;
    if (!_cl.open) { _cl.open = true; _clDoors(); }
    for (const [dx, dy] of CLINIC.wake) { const x = Math.round(_clv.at[0] + dx), y = Math.round(_clv.at[1] + dy); if (facilityStandOk(x, y)) return [x, y]; }   // (on the tile itself: the spot asked about is the spot you stand on)
    return null;
}
// (js/circuit.js circuitTick) a robot has beaten you, or you a robot
function clinicLost(r) {
    const R = _clv.fight; _clv.fight = null; if (!r || !r.def || !/^sd_/.test(r.def.room || "") || !CLINIC_LINES.rival[r.id] || !clinicHere()) return false;
    const q = _cl.rec[r.id] || (_cl.rec[r.id] = { n: 0, k: 0, h: null, s: null, won: false, r: null }); q.n++; q.r = R && R.id === r.id ? R : { id: r.id, t: 1, blocked: true };
    _clv.talk = null; _clv.visit = false;   /* (what they had not finished saying about the fight before goes: this one is new) */ _cl.n++; _cl.last = r.id; _cl.credit = _cl.credit.filter(id => id !== r.id); _clv.shouts = 0; _clv.shoutN = 0; if (!_cl.open) { _cl.open = true; _clDoors(); }
    return true;
}
function clinicWon(r) { const q = r && _cl.rec[r.id]; if (!q || !q.k || _cl.credit.indexOf(r.id) >= 0) return false; if (q.won) return false; q.won = true; _cl.credit.push(r.id); return true; }   // (once for the advice given: they take it again only after another loss and more of it)
// which of its fight tips fit, in the order it would rather say them
function clinicFits(who, R) {
    const out = [];
    if (who === "hit") { if (R.n >= 2) out.push("energy"); if (R.f && R.f.k <= 0.4) out.push("close"); if (!R.downed && R.hurt >= 2) out.push("spread"); if (R.best) out.push("best"); }
    else { if (R.weak && R.weak.by) out.push("weak"); if (R.foe && R.foe.k >= 0.45) out.push("foe"); if (R.first) out.push("first"); if (!R.blocked) out.push("block"); }
    if (R.t > 1) out.push("any"); if (!out.length) out.push(who === "hit" ? "short" : "any1"); return out;
}
function clinicFightTip(who, R, was) { const F = clinicFits(who, R); return F.find(k => k !== was) || F[0]; }
function _clEl(e) { const d = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === e) : null; return d ? d.label : String(e || "").toUpperCase(); }
function _clName(id) { const d = typeof CIRCUIT !== "undefined" ? CIRCUIT.robots.find(q => q.id === id) : null; return d ? d.name : String(id).toUpperCase(); }
function _clFill(t, id, kind, R) {
    R = R || {}; const W = R.weak || {}, F = kind === "foe" ? R.foe : R.f, v = { A: _clName(id), F: F && F.name, M: kind === "weak" ? W.name : kind === "first" ? R.first && R.first.name : R.best, E: _clEl(W.el), R: _clEl(W.by),
        N: _clNum(kind === "energy" ? R.n : kind === "spread" ? R.hurt : R.first ? R.first.at : 0), t: _clNum(R.t | 0), T: _clNum(R.t | 0).replace(/^./, c => c.toUpperCase()) };
    return t.replace(/\{([A-Za-z])\}/g, (m, k) => v[k] == null ? "" : v[k]);
}
// their tips for a rival: the fight's (h, s: the kinds) and the rival's (k: which), as lines
function clinicTips(id, R, h, s, k) {
    const T = CLINIC_LINES.rival[id], f = CLINIC_LINES.fightHit[h], g = CLINIC_LINES.fightStand[s], out = [];
    if (f) out.push(["hit", _clFill(f, id, h, R)]); if (g) out.push(["stand", _clFill(g, id, s, R)]);
    out.push(["hit", _clFill(T.hit[k % T.hit.length], id, "", R)], ["stand", _clFill(T.stand[k % T.stand.length], id, "", R)]); return out;
}

// ── WHAT A VISIT SAYS ── the lines, each [who, words, what hearing it settles]
function clinicVisit() {
    const out = [], put = (L, id) => { for (const [w, t] of L) out.push([w, _clFill(t, id)]); }, S = _cl, fresh = S.n > S.heard && S.last && S.rec[S.last];
    if (!S.met && fresh) put(CLINIC_LINES.replay.concat(CLINIC_LINES.vow));
    if (S.credit.length) { const id = S.credit[0]; put(CLINIC_LINES.credit[S.c % CLINIC_LINES.credit.length], id); out[out.length - 1][2] = () => { S.credit = S.credit.filter(x => x !== id); S.c++; }; }
    if (fresh) {
        const id = S.last, q = S.rec[id], R = q.r, h = clinicFightTip("hit", R, q.h), s = clinicFightTip("stand", R, q.s), k = q.k;
        if (S.met) put(q.n > 1 && q.k > 0 ? CLINIC_LINES.argue.again : CLINIC_LINES.argue[id], id);
        out.push(...clinicTips(id, R, h, s, k)); if (!S.met) put(CLINIC_LINES.close);
        const n = S.n; out[out.length - 1][2] = () => { q.h = h; q.s = s; q.k = k + 1; q.won = false; S.heard = n; S.met = true; };
    } else if (!S.credit.length) {
        const G = CLINIC_LINES.gossip, B = CLINIC_LINES.bicker, turn = S.g <= S.b && S.g < G.length;   // (gossip and bickering by turns; the gossip once told, bickering)
        if (turn) { put(G[S.g]); out[out.length - 1][2] = () => { S.g++; }; } else { put(B[S.b % B.length]); out[out.length - 1][2] = () => { S.b++; }; }
        out.push([CLINIC_LINES.again[0], CLINIC_LINES.again[1], null, true]);   // (true: with the rivals to choose from)
    }
    return out;
}

// ── WHERE THEY ARE ──
function clinicHere() { return typeof circuitOn === "function" && circuitOn() && !!_fp && !!_fp.F && _clPlace() !== null; }
function _clPlace() {   // (the table's middle, read off the map once a building)
    if (_clv.F === _fp.F) return _clv.at; _clv.F = _fp.F; const s = _fp.F.solids.find(q => q.id === CLINIC.table); _clv.view = null;
    _clv.at = s ? [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2] : null; return _clv.at;
}
function clinicView() {   // the pair for the 3D view (view3d/gameview.js), or null: each { id, clinic, x, y, dir, talk }
    if (!clinicHere() || !_cl.open) return null; const at = _clv.at;
    if (!_clv.view) _clv.view = [["hit", CLINIC.hitAt, 0], ["stand", CLINIC.standAt, Math.PI]].map(([w, o, d]) => ({ id: "clinic_" + w, clinic: w, x: at[0] + o[0], y: at[1] + o[1], homeX: at[0] + o[0], homeY: at[1] + o[1], dir: d, base: d, talk: 0 }));
    return _clv.view;
}
function _clDoors() {   // both ways in, open for good once you have lost down there
    if (!_cl.open || !clinicHere()) return;
    for (const id of [CLINIC.door, CLINIC.crack]) { if (typeof facilitySolidOpen === "function") facilitySolidOpen(id); if (typeof facilityPropStateSet === "function") facilityPropStateSet(id, "open"); }
}
function _clRoom() { const r = typeof facilityRoomAt === "function" && typeof player !== "undefined" && player ? facilityRoomAt(player.x, player.y, _fp.F) : null; return r ? r.id : ""; }
function _clBusy() { return circuitActive() || (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof battleStageOn === "function" && battleStageOn()); }

// ── THEY TALK ──
const _CL_GROUP = "clinic";
function _clSay(who, text, opts) { _clv.said = who; _clv.saidAt = _ciF(); return dialogueSay(CLINIC_WHO[who], text, Object.assign({ key: "clinic:" + _ciF() + ":" + text.slice(0, 12), group: _CL_GROUP, hold: true, now: true, foot: CLINIC.foot }, opts || {})); }
function _clNext() {
    const K = _clv.talk; if (!K) return; if (K.i >= K.lines.length) { _clv.talk = null; dialogueDismiss(_CL_GROUP); return; }
    const [who, text, done, ask] = K.lines[K.i]; if (done) { done(); K.lines[K.i][2] = null; }
    _clv.spoke = true;
    if (!ask) { _clSay(who, text, { onTap: () => { if (_clv.talk === K) { K.i++; _clNext(); } } }); return; }
    const ids = clinicRivals().filter(id => _cl.rec[id] && _cl.rec[id].k > 0); if (!ids.length) { K.i++; _clNext(); return; }
    _clSay(who, text, { choices: ids.map(id => ({ label: _clName(id), col: circuitColour((CIRCUIT.robots.find(q => q.id === id) || {}).style), fn: () => { const q = _cl.rec[id]; _clv.talk = { lines: clinicTips(id, q.r, q.h, q.s, q.k - 1), i: 0 }; _clNext(); } }))
        .concat([{ label: CLINIC_LINES.againNone, col: "#8aa0c8", fn: () => { if (_clv.talk === K) { K.i = K.lines.length; _clNext(); } } }]) });
}
// A TAP ON ONE OF THEM (js/targeting.js targetPress): with nothing new to tell you, a word in private about the other one
function clinicTap(ex, ey) {
    const V = clinicView(); if (!V || _clBusy() || typeof _ciScreen !== "function" || (_clv.talk && !_clIdle())) return false;
    for (const r of V) { if (Math.hypot(player.x - r.x, player.y - r.y) > CLINIC.tap) continue; const p = _ciScreen(r, 44); if (!p || Math.hypot(ex - p[0], ey - p[1]) > 60) continue; return clinicPrivate(r.clinic); }
    return false;
}
function _clIdle() { const K = _clv.talk; return !K || K.idle; }
function clinicPrivate(who) { const L = CLINIC_LINES.fraud[who]; if (!L || !_cl.met || _cl.n > _cl.heard) return false; const t = L[(_cl.f >> 1) % L.length]; _cl.f++; _clv.talk = null; _clv.spoke = true; _clSay(who, t, { onTap: () => dialogueDismiss(_CL_GROUP) }); return true; }

// ── DOWN THE HALL ── a voice from the clinic: over the one speaking when you are near, else on your way there, a few tiles ahead of you, bigger the nearer you are
function _clVoice(who, text, life) {
    if (typeof floatingTexts === "undefined") return false; const V = clinicView(), r = V && V.find(q => q.clinic === who); if (!r) return false;
    let x = r.x, y = r.y, d = Math.hypot(player.x - x, player.y - y);
    if (d > CLINIC.shout.ahead + 1.5) {
        const way = typeof facilityPath === "function" ? facilityPath(player.x, player.y, _clv.at[0], _clv.at[1] + 1.5) : null; if (!way || !way.length) return false;
        let left = CLINIC.shout.ahead, a = [player.x, player.y], all = 0; x = null; for (const q of way) { const s = Math.hypot(q[0] - a[0], q[1] - a[1]); all += s; if (x === null) { if (s >= left) { x = a[0] + (q[0] - a[0]) * left / s; y = a[1] + (q[1] - a[1]) * left / s; } else left -= s; } a = q; } if (x === null) { x = a[0]; y = a[1]; } d = all;
    }
    floatingTexts.push({ world: true, x, y, text, color: CLINIC_WHO[who].col, size: Math.round(Math.max(12, 20 - d * 0.14)), life: life || 120, vy: -0.02 }); return true;
}
function _clHall() {   // (a loss they have not talked over with you: their shouting carries, anywhere in The Underground)
    const S = CLINIC.shout, f = _ciF(); if (_clv.shoutAt > f) _clv.shoutAt = f - S.every;   /* (a new game sets the clock back) */ if (f - _clv.shoutAt < S.every || _clv.shouts >= (_cl.met ? S.later : S.first)) return;
    if (dialogueCurrent()) return; _clv.shoutAt = f; const L = CLINIC_LINES.shout, q = L[_clv.shoutN % L.length]; if (_clVoice(q[0], q[1], S.life)) { _clv.shoutN++; _clv.shouts++; }
}
function _clLastTick() { const W = _clv.lastWord; if (!W) return; const f = _ciF(); if (f < W.t0) { _clv.lastWord = null; return; } if (f - W.t0 < W.i * CLINIC.last.every) return; const q = W.lines[W.i++]; _clVoice(q[0], q[1], CLINIC.last.life); if (W.i >= W.lines.length) _clv.lastWord = null; }

// A game saved before the clinic could be saved inside the old office, now shut: whoever stands in there is set down outside its door (once, as a game begins)
function _clOutside() {
    const s = _fp.F.solids.find(q => q.id === CLINIC.door); if (!s) return; const X = Math.round(s.bb[0] - 3), Y = Math.round((s.bb[1] + s.bb[3]) / 2); let n = 0;
    for (const u of [player].concat(typeof followers !== "undefined" ? followers : [])) { if (!u || u.dead) continue; const r = facilityRoomAt(u.x, u.y, _fp.F); if (!r || (r.id !== CLINIC.room && r.id !== "sd_ne_crack")) continue;
        let x = X, y = Y; for (const [dx, dy] of [[0, 0], [0, 1], [0, -1], [-1, 1], [-1, -1], [0, 2], [0, -2]].slice(n)) if (facilityStandOk(X + dx, Y + dy)) { x = X + dx; y = Y + dy; break; }
        n = (n + 1) % 7; u.x = u.targetX = u.visualX = x; u.y = u.targetY = u.visualY = y; u.path = null; u.fpPath = null; }
}

// ── EACH FRAME (js/facilitytutorial.js facilityTutorialTick) ──
function clinicTick() {
    if (_clv.look && typeof player !== "undefined" && player && clinicHere()) { _clv.look = false; if (!_cl.open) _clOutside(); }
    if (!_cl.open || typeof player === "undefined" || !player || !clinicHere() || typeof dialogueSay !== "function") return;
    if (_clBusy()) { if (_clv.visit) { _clv.visit = false; _clv.talk = null; _clv.spoke = false; dialogueDismiss(_CL_GROUP); } return; }
    const room = _clRoom(); if (!/^sd_/.test(room)) { if (_clv.visit) _clLeave(); _clv.lastWord = null; return; }
    const V = clinicView(), d = Math.hypot(player.x - _clv.at[0], player.y - _clv.at[1]), f = _ciF(), S = CLINIC.stomp;
    for (const r of V) {   // (HIT stomps about in its garage, STAND hardly moves; both turn to you while you are at the table, else to each other)
        const sw = r.clinic === "hit" && !_clv.visit ? Math.sin(f * S.rate) : 0, ty = r.homeY + sw * S.far; r.y += (ty - r.y) * 0.08;
        let a = _clv.visit ? Math.atan2(player.y - r.y, player.x - r.x) : r.base, t = a - r.dir; t = Math.atan2(Math.sin(t), Math.cos(t)); r.dir += t * 0.08;
        r.talk = _clv.said === r.clinic && _clTyping() ? 1 : 0;
    }
    if (_clv.visit) {
        if (d > CLINIC.leave) { _clLeave(); return; }
        if (_clv.talk && !dialogueLines().some(l => l.group === _CL_GROUP)) _clNext();   // (another voice took the box, or it was let go: the line again)
        return;
    }
    if (d <= CLINIC.near && room === CLINIC.room && !dialogueLines().length && !(typeof dialoguePaused === "function" && dialoguePaused())) {
        _clv.visit = true; _clv.lastWord = null; const fresh = _cl.n > _cl.heard || _cl.credit.length > 0; if (!_clv.talk) _clv.talk = { lines: clinicVisit(), i: 0, idle: !fresh }; _clNext(); return;
    }
    if (_clv.lastWord) _clLastTick(); else if (_cl.n > _cl.heard && room !== CLINIC.room) _clHall();
}
function _clTyping() { const c = dialogueCurrent(); return !!c && c.group === _CL_GROUP && (c.t || 0) < 6; }
function _clLeave() {   // you walk off: the box goes; tips not all heard are said from where they stopped when you come back; and they fight for the last word
    _clv.visit = false; dialogueDismiss(_CL_GROUP); if (_clv.talk && (_clv.talk.idle || _clv.talk.i >= _clv.talk.lines.length)) _clv.talk = null;
    if (_clv.spoke) { const L = CLINIC_LINES.last; _clv.lastWord = { lines: L[_cl.w % L.length], i: 0, t0: _ciF() }; _cl.w++; } _clv.spoke = false;
}

// ── THE SAVE (js/facilitysave.js) ──
function clinicSave() { const S = _cl; return S.n || S.open ? { o: 1, m: S.met ? 1 : 0, n: S.n, h: S.heard, l: S.last, rec: S.rec, cr: S.credit.slice(), i: [S.c, S.g, S.b, S.f, S.w] } : undefined; }
function _clNameOk(s) { return typeof s === "string" && s ? s.slice(0, 24) : null; }
function _clReportOk(id, r) {   // (a report as saved, each part of it checked: a part that is not right is left out)
    r = r && typeof r === "object" ? r : {}; const num = (v, m) => Number.isFinite(v) ? Math.max(0, Math.min(m, v)) : 0, el = e => typeof e === "string" && typeof ELEMENTS !== "undefined" && ELEMENTS.some(x => x.id === e) ? e : null;
    const pair = (p, k, m) => p && _clNameOk(p.name) && Number.isFinite(p[k]) ? { name: _clNameOk(p.name), [k]: num(p[k], m) } : null, w = r.weak;
    return { id, t: Math.max(1, num(r.t, 999) | 0), n: num(r.n, 99) | 0, f: pair(r.f, "k", 1), hurt: num(r.hurt, 9) | 0, downed: num(r.downed, 9) | 0, best: _clNameOk(r.best), foe: pair(r.foe, "k", 1), first: pair(r.first, "at", 999),
        weak: w && _clNameOk(w.name) && el(w.el) && el(w.by) ? { name: _clNameOk(w.name), el: w.el, by: w.by } : null, blocked: !!r.blocked };
}
function clinicApply(d) {   // (a new game, or a game saved before the clinic: the door shut, nothing heard)
    _cl = clinicFresh(); Object.assign(_clv, { talk: null, visit: false, spoke: false, said: null, shoutAt: -1e9, shouts: 0, shoutN: 0, lastWord: null, fight: null, F: null, view: null, look: true });
    if (!d || typeof d !== "object" || !(d.n > 0 || d.o)) return;
    const S = _cl, int = v => Number.isFinite(v) ? Math.max(0, Math.min(1e6, v | 0)) : 0, ids = clinicRivals(), I = Array.isArray(d.i) ? d.i : [], rec = d.rec && typeof d.rec === "object" ? d.rec : {};
    S.open = true; S.n = int(d.n); S.heard = Math.min(S.n, int(d.h)); S.met = !!d.m; [S.c, S.g, S.b, S.f, S.w] = [0, 1, 2, 3, 4].map(k => int(I[k]));
    for (const id of ids) { const q = rec[id]; if (!q || typeof q !== "object" || !(q.n > 0)) continue; S.rec[id] = { n: int(q.n), k: int(q.k), h: CLINIC_LINES.fightHit[q.h] ? q.h : null, s: CLINIC_LINES.fightStand[q.s] ? q.s : null, won: !!q.won, r: _clReportOk(id, q.r) }; }
    S.last = S.rec[d.l] ? d.l : null; if (!S.last) S.heard = S.n; S.credit = (Array.isArray(d.cr) ? d.cr : []).filter((id, i, a) => S.rec[id] && a.indexOf(id) === i); _clDoors();
}
