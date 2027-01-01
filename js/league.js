// ─────────────────────────────────────────────────────────
//  SIDE QUEST'S OFFER AND THE THREE DRAINS: the underground league begins (docs/FACILITY-CIRCUIT.md §0.L)
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2026-12-29): "after you finish it, this is where side quest comes in, and he asks you basically if you'll help him clean the sewers up and make a underground league for the circuit
// fighting, or circuit battles. [...] And if you agree, once you've finished the quest with him, you'll get the gambler outfit, or the gambler class. And if you decline, and only if you leave the
// underground, then you'll have to [...] complete the Lucky 88 sponsorship". Picked in question boxes the same day: "Side Quest: takes the credit", "Drains: by class", "Drains: spread out", "Offer: yes,
// like that", "Warning: keep it", "League: after a few fights", "NO REFUNDS: all at once".
//   HE COMES IN    as the big MUD PUP is beaten (js/mudpup.js): up on the rail of Round Junction, BRAK and GRAVEL come to watch ("Both of them"). He takes the credit, then asks. HELP SIDE QUEST or NO THANKS.
//   A NO           stands till you walk out of The Underground: tap him and he asks again. At either way out, LAST CALL: STAY or LEAVE. Left, the offer is over for good (the Gambler is then DOUBLE EIGHT's to
//                  give, not built), and the league opens without you once you have won three more battles anywhere, the next time you come down.
//   A YES          three drains, one in each far corner, one a class: a Brawler smashes the rust in the West Hall, a Mage blasts the grease in the High Ledge Room (each with its own everyday attack, on a
//                  stand-in as a flask's: js/hazards.js), a Technician sets the pump going in the Drain Hall. Each gives back a piece of the ring, carried to Round Junction one at a time.
//   THE PLACE      stays a sewer until the third drain is cleared; then NO REFUNDS has done it up all at once (leagueBuilt: the 3D view draws the grotto, view3d/leaguering.js).
//   SAVED          questState("league") (js/quests.js QUEST_FRESH: numbers and strings).
//   NOT BUILT      opening night with SNARE, the Gambler's outfit and class, the ladder, DOUBLE EIGHT's part in it.
// His words are the draft the owner passed ("Side Quest: just right"); the ones marked (the agent's) and every number here are PROVISIONAL.
const LEAGUE = {
    rail: [-208.5, 306.35, 27],               // where he stands, on the rail over the water, and how high over the walkway (px)
    seats: { brak: [-205.4, 307.4], gravel: [-211.6, 307.1] },   // the crowd of two
    near: 8, leave: 12,                       // tiles: how near he speaks to you by himself, and how far you walk off to leave his words
    tap: 10, drainTap: 11, drainNear: 6.5,    // tiles: how near a tap on him, on a drain, counts; how near a drain its line is said
    handIn: 6,                                // tiles: how near him a piece is brought
    giveUp: 1500,                             // frames a follower sent at a drain has to get there and do it
    lazy: 170,                                // frames a Brawler or a Mage in reach may go without a blow of its own before one is counted
    rig: { near: 1.2, frames: 260, spark: 18 },   // a Technician at the pump: how near it works, how long, a spark every so often
    wins: 3,                                  // "League: after a few fights": battles won after a no before the league opens
    col: "#b06cff",
    order: ["smash", "blast", "rig"],
    drains: {
        smash: { prop: "sd_league_rust", role: "brawler", hits: 3, side: [1, 0], place: "THE WEST HALL", what: "SOLID RUST", part: "lights", got: "THE LIGHTS", col: "#ffb36a",
            found: "Solid rust. Somebody big, please.", clear: "HEAR that? That's water going where water goes! {N} down!", brought: "Lights! Now they can see me." },
        blast: { prop: "sd_league_grease", role: "sniper", hits: 2, side: [0, 1], place: "THE HIGH LEDGE ROOM", what: "OLD GREASE", part: "seats", got: "THE SEATS", col: "#ffd27a",
            found: "That's grease. Old grease. Don't touch it. Blow it up.", clear: "BOOM! They felt that upstairs. Good. {N} down!", brought: "Seats! For everyone who pays." },
        rig:   { prop: "sd_league_pump", role: "camper", hits: 1, side: [0, 1], place: "THE DRAIN HALL", what: "A JAMMED PUMP", part: "gate", got: "THE GATE", col: "#8fe3ff",
            found: "The pump's jammed. Hitting it doesn't help. I've tried.", clear: "It's humming! It has never hummed!", brought: "A gate! For everyone who doesn't." },
    },
    lines: {
        scene: ["The belly! The burp! The BIG WAVE! And who set that fight up? Go on. Who?", "ME! Thank you. Thank you both. Tell your friends.",
            "And you. You were fine. I had you at five to one, and the house did very well.", "Look at this place. A round room, water on all sides, an echo like a stadium. And it stinks, because it's a drain."],
        deal: ["So here's the deal. You help me clean it up, and I open a league. Circuit battles, underground rules. None of the Crystal's polite clapping.", "You do the dirty work, I do the talking. And there's an outfit in it for you."],
        yes: ["DEAL! No take-backs, the crowd heard you. Both of them.", "Three drains are blocked. One wants a smash, one wants a blast, one wants somebody clever."],
        no: ["No? A NO, everybody! I had that at twenty to one.", "Offer stands till you walk out of these sewers. Then it's gone, and so is the outfit."],
        again: "Back already? The odds said you would be.",
        last: "LAST CALL! Walk out now and you can buy your sunglasses like everybody else!",
        crew: "Wrong crew for this one. Bring me a {C}.",
        full: "One piece at a time! Bring me {P} first.",                                                 // (the agent's)
        going: { smash: "One still wants a smash.", blast: "One still wants a blast.", rig: "One still wants somebody clever." },   // (the agent's, from his own)
        carry: "Don't stand there holding it! Bring it here!",                                            // (the agent's)
        suds: "The filters are breathing! Oh, the little ones will love this.",
        done: "Look at it. LOOK at it. This was a drain this morning.",
        soon: "Opening night's coming. I'm selling tickets to people who already have tickets.",          // (the agent's: till opening night is built)
        left: "Oh, it's the no. We're doing it without you. It's going great. It's going FINE.",
        open: "The league's open. No hard feelings. Some feelings.",
    },
    count: ["", "One", "Two", "Three"],
};
const _lg = { F: null, view: null, scene: null, spoke: false, asked: null, leave: false, work: null, crowd: 0, sudsSay: false, said: 0, down: null, flask: null, tg: {} };   // (this moment's: nothing of it is saved)
function leagueState() { return questState("league"); }
function leagueOn() { return typeof circuitOn === "function" && circuitOn() && typeof _fp !== "undefined" && !!_fp && !!_fp.F && typeof undergroundOn === "function" && undergroundOn() && typeof player !== "undefined" && !!player; }
function leagueReset() { Object.assign(_lg, { F: null, view: null, scene: null, spoke: false, asked: null, leave: false, work: null, crowd: 0, sudsSay: false, said: 0, down: null, flask: null, tg: {} }); }
function _lgF() { return typeof frame !== "undefined" ? frame : 0; }
function _lgNow() { return Math.max(1, typeof techClock === "number" ? techClock : _lgF()); }
function _lgList(s) { return String(s || "").split(",").filter(k => LEAGUE.drains[k]); }
function _lgPut(Q, key, id) { const L = _lgList(Q[key]); if (L.indexOf(id) >= 0) return false; L.push(id); Q[key] = L.join(","); return true; }
function _lgSave() { if (typeof facilitySaveWrite === "function") facilitySaveWrite(); }
// he is there: the big MUD PUP beaten (a game saved since then too)
function leagueHere() { const P = questState("suds"); return leagueOn() && !!(P && P.pupAt > 0); }
function leagueYes() { return leagueState().yesAt > 0; }
function leagueRefused() { const Q = leagueState(); return Q.noAt > 0 && !Q.yesAt && !Q.leftAt; }   // (a no you can still take back)
function leagueCleared(id) { return _lgList(leagueState().cleared).indexOf(id) >= 0; }
function leagueBrought(id) { return _lgList(leagueState().brought).indexOf(id) >= 0; }
function leagueBuilt() { const Q = leagueState(); return Q.builtAt > 0 || Q.openAt > 0; }   // (Round Junction is the league's grotto)
// THE FLASK that floated in the old pool (js/hazards.js, sd_pup_flask) is gone for good once the place is done up: the grotto's seats and ring stand where it was
function _lgFlask() { if (!leagueBuilt()) return false; const s = _lg.flask || (_lg.flask = _fp.F.solids.find(q => q.id === "sd_pup_flask") || null); if (!s) return false; if (typeof hazardState === "function") { const st = hazardState(s.id); st.fuse = st.back = null; } return s.open ? false : facilitySolidSet(s.id, true); }
function _lgRoom() { const r = typeof facilityRoomAt === "function" ? facilityRoomAt(player.x, player.y, _fp.F) : null; return r && r.id ? String(r.id) : ""; }
function _lgDown() { return _lgRoom().slice(0, 3) === "sd_"; }
function _lgBusy() { return !!(_ci && _ci.active) || (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof battleStageOn === "function" && battleStageOn()) || (typeof facilityPortalBusy === "function" && facilityPortalBusy()); }
function _lgAway(x, y) { return Math.hypot(player.x - x, player.y - y); }
function _lgSolid(id) { return _fp.F.solids.find(s => s.id === LEAGUE.drains[id].prop) || null; }
// where a drain is worked from: the middle of its front, just off it ([x, y]); out: that many tiles further from it
function leagueDrainAt(id, out) { const s = _lgSolid(id), d = LEAGUE.drains[id].side; if (!s) return null; const b = s.bb, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, k = 0.45 + (out || 0); return [cx + d[0] * ((b[2] - b[0]) / 2 + k), cy + d[1] * ((b[3] - b[1]) / 2 + k)]; }
function _lgDoors() { for (const id of LEAGUE.order) if (_lgSolid(id) && typeof facilityPropStateSet === "function") facilityPropStateSet(LEAGUE.drains[id].prop, leagueCleared(id) ? "clear" : "blocked"); }

// ── WHAT THE 3D VIEW DRAWS (view3d/gamemap.js `league`): him on the rail, the piece you carry, the pieces brought, the place done up ──
function leagueView() {
    if (!leagueHere()) return null; const Q = leagueState(), R = LEAGUE.rail;
    const V = _lg.view || (_lg.view = { sq: { id: "league_sq", x: R[0], y: R[1], up: R[2], dir: Math.PI / 2, talk: 0, hop: 0 }, carry: "", pieces: [], built: false, mood: "drinking", deal: false });
    V.deal = !!Q.yesAt || !!Q.builtAt; V.carry = Q.carry; V.pieces = _lgList(Q.brought); V.built = leagueBuilt(); return V;
}
// THE CROWD OF TWO (js/circuit.js _ciGlide): BRAK and GRAVEL by the rail while he talks; true while one of them is his
function leagueWatching(r) { return _lg.crowd > 0 && !!LEAGUE.seats[r.id] && r._lgSeat === true; }
function _lgCrowd(on) {
    if (typeof circuitRobots !== "function") return; for (const r of circuitRobots()) { const s = LEAGUE.seats[r.id]; if (!s) continue;
        if (on && !r._lgSeat) { if (_ci.active && _ci.active.r === r) continue; r._lgSeat = true; r.goal = null; r.walk = null; r.hush = true; r.x = s[0]; r.y = s[1]; r.dir = Math.atan2(LEAGUE.rail[1] - s[1], LEAGUE.rail[0] - s[0]); }
        else if (!on && r._lgSeat) { r._lgSeat = false; const way = typeof facilityPath === "function" ? facilityPath(r.x, r.y, r.homeX, r.homeY) : null; r.walk = way && way.length ? { pts: way.concat([[r.homeX, r.homeY]]), i: 0 } : null; if (!r.walk) { r.x = r.homeX; r.y = r.homeY; } } }   // (home the way it would walk)
    _lg.crowd = on ? 1 : 0;
}
function leaguePupBeaten() { if (leagueHere() && !leagueState().metAt) _lgCrowd(true); }   // (js/mudpup.js, as the battle's stage is left: they are there when you look up)

// ── HE TALKS ──
function _lgSay(text, opts) { _lg.said = _lgF(); return typeof dialogueSay === "function" ? dialogueSay("sidequest", text, Object.assign({ key: "league:" + _lgF() + ":" + String([].concat(text)[0]).slice(0, 12), group: "league", now: true }, opts || {})) : null; }
function _lgAsk(pages) {
    return _lgSay(pages.concat(LEAGUE.lines.deal), { key: "league:deal", hold: true, choices: [{ label: "HELP SIDE QUEST", sub: "CLEAN UP, BUILD THE LEAGUE", col: LEAGUE.col, fn: leagueHelp }, { label: "NO THANKS", sub: "YOU CAN CHANGE YOUR MIND UNTIL YOU LEAVE", col: "#8aa0c8", fn: leagueNo }] });
}
function leagueMeet() { const Q = leagueState(); if (Q.metAt || Q.yesAt) return false; Q.metAt = _lgNow(); if (!_lg.crowd) _lgCrowd(true); _lgAsk(LEAGUE.lines.scene); _lg.spoke = true; _lgSave(); return true; }
function leagueHelp() {
    const Q = leagueState(); if (Q.yesAt || Q.leftAt || Q.openAt) return false; Q.yesAt = _lgNow(); if (!Q.metAt) Q.metAt = Q.yesAt; dialogueDismiss("league"); dialogueDismiss("league:last"); _lg.asked = null;
    _lgSay(LEAGUE.lines.yes); _lgSave(); return true;
}
function leagueNo() { const Q = leagueState(); if (Q.yesAt || Q.leftAt) return false; if (!Q.noAt) Q.noAt = _lgNow(); dialogueDismiss("league"); _lgSay(LEAGUE.lines.no); _lgSave(); return true; }
function _lgLeft() { return LEAGUE.order.filter(id => !leagueCleared(id)); }
// a word with him, by where things stand
function leagueTalk() {
    const Q = leagueState(), L = LEAGUE.lines; _lg.spoke = true; if (typeof snareLeague === "function" && snareLeague()) return snareOffer();   // (the ring is there: opening night, and the rematches, js/snare.js)
    if (Q.openAt) return _lgSay(L.open); if (Q.leftAt) return _lgSay(L.left);
    if (!Q.yesAt) { if (!Q.metAt) return leagueMeet(); return _lgAsk(Q.noAt ? [L.again] : []); }
    if (Q.doneAt) return _lgSay(_lg.told ? L.soon : L.done) && (_lg.told = !_lg.told, true);
    if (Q.carry) return _lgSay(L.carry); return _lgSay(_lgLeft().length === 3 ? L.yes[1] : _lgLeft().map(id => L.going[id]).join(" "));
}
// ── THE WAYS OUT (js/facilityportals.js facilityPortalTick): on a no, he calls after you. True: you are kept at the door till you answer ──
function leagueLastCall(p) {
    if (!p || String(p.room).slice(0, 3) !== "sd_" || !leagueHere() || !leagueRefused()) return false;
    if (_lg.leave) { const Q = leagueState(); Q.leftAt = _lgNow(); Q.wins = 0; _lg.leave = false; _lg.asked = null; dialogueDismiss("league"); dialogueDismiss("league:last"); _lgSave(); return false; }
    if (_lg.asked === p.id) return true; _lg.asked = p.id; player.fpPath = null; player.targetX = player.x; player.targetY = player.y; dialogueDismiss("league");
    _lgSay(LEAGUE.lines.last, { key: "league:last", group: "league:last", hold: true, choices: [{ label: "STAY", sub: "THE OFFER STANDS", col: LEAGUE.col, fn: () => { dialogueDismiss("league:last"); _lgStepBack(p); } }, { label: "LEAVE", sub: "SIDE QUEST'S OFFER ENDS", col: "#8aa0c8", fn: () => { _lg.leave = true; dialogueDismiss("league:last"); } }] });
    return true;
}
function _lgStepBack(p) { const way = facilityPath(player.x, player.y, p.ax, p.ay); player.fpPath = way && way.length ? way : null; player.targetX = p.ax; player.targetY = p.ay; }
// THE BATTLES YOU WIN after a no (js/cardbattle.js cardBattleEnd): the third opens the league, the next time you come down
function leagueFightEnd(won) { if (!won || typeof _fp === "undefined" || !_fp) return 0; const Q = leagueState(); if (!Q || !Q.leftAt || Q.openAt) return 0; return ++Q.wins; }

// ── THE DRAINS ──
// the stand-in a Brawler or a Mage is sent at (as a flask's, js/hazards.js hazardTarget): it strikes it with its own everyday attack; each blow it strikes counts, whatever that attack hits (_lgBlowTick)
function leagueTarget(id) {
    if (_lg.tg[id]) return _lg.tg[id]; const D = LEAGUE.drains[id];
    return (_lg.tg[id] = { isHazardTarget: true, league: id, farR: 0, get solid() { return _lgSolid(id); }, team: "hazard", speciesName: null, className: "drain", element: null, level: null, health: 1, maxHealth: 1, dirX: 0, dirY: 1, power: 0, color: D.col, dimensions: { width: 18, height: 18 },
        get x() { const p = leagueDrainAt(id); return p ? p[0] : 0; }, get y() { const p = leagueDrainAt(id); return p ? p[1] : 0; }, get visualX() { return this.x; }, get visualY() { return this.y; }, get dead() { return leagueCleared(id) || !_lg.work || _lg.work.id !== id; } });
}
function _lgBlowTick(W) {   // (a blow struck: its rest begins again. One that strikes none from where it stands, a card attack or another move set on it, just hits it, every `lazy` frames)
    const f = W.f, D = LEAGUE.drains[W.id], t = _lgF(), a = leagueDrainAt(W.id), cd = f.attackCooldown || 0, mage = D.role === "sniper", d = Math.hypot(f.x - a[0], f.y - a[1]), there = mage ? d < 7 && facilitySeesFrom(f.x, f.y, a[0], a[1]) : d < 2.1;
    if (!there) { W.cd = cd; W.idle = t; return; } if (W.idle === undefined) W.idle = t;
    if (W.land === undefined && ((W.cd !== undefined && cd > W.cd + 4) || t - W.idle > LEAGUE.lazy)) { W.land = t + (mage ? Math.round(10 + d * 5) : 6); W.idle = t; } W.cd = cd;
    if (W.land !== undefined && t >= W.land) { W.land = undefined; W.n++; const last = W.n >= D.hits; _lgThump(W.id, last); if (last) _lgClear(W.id); }
}
function _lgThump(id, last) {
    const p = leagueDrainAt(id), D = LEAGUE.drains[id]; if (!p) return; if (typeof shake !== "undefined") shake = Math.max(shake || 0, last ? 12 : 5);
    if (typeof elementEffects !== "undefined") { elementEffects.push({ type: "impact", x: p[0], y: p[1], radius: last ? 1.6 : 0.8, color: D.col, life: last ? 34 : 20 }); if (last) elementEffects.push({ type: "ring", x: p[0], y: p[1], radius: 2.4, color: "#8fe3ff", life: 40 }); }
}
// who does it: the nearest of your squad of its class
function leagueCrew(id) { const p = leagueDrainAt(id), D = LEAGUE.drains[id]; return partyMembers().filter(f => (f.role === "hybrid" ? "brawler" : f.role) === D.role).sort((a, b) => Math.hypot(a.x - p[0], a.y - p[1]) - Math.hypot(b.x - p[0], b.y - p[1]))[0] || null; }
function leagueWork(id) {
    const Q = leagueState(), D = LEAGUE.drains[id]; if (!D || !leagueYes() || leagueCleared(id) || _lgBusy() || !_lgSolid(id)) return false; if (_lg.work) return _lg.work.id === id;
    if (Q.carry) { _lgSay(LEAGUE.lines.full.replace("{P}", LEAGUE.drains[Q.carry].got.toLowerCase())); return false; }
    const f = leagueCrew(id); if (!f) { _lgSay(LEAGUE.lines.crew.replace("{C}", roleLabel(D.role))); return false; }
    dialogueDismiss("league"); const W = _lg.work = { id, f, t0: _lgF(), n: 0, at: 0 }; f.retreatUntil = 0; f._fpPath = null;
    if (D.role === "camper") { const p = leagueDrainAt(id, 0.15); f.attackOrder = null; f.job = { type: "move", target: { x: p[0], y: p[1] }, hex: true }; f.stance = "hold"; }
    else { if (f.job && f.job.type === "move") f.job = null; f.stance = "follow"; f.attackOrder = { target: leagueTarget(id), until: _lgF() + LEAGUE.giveUp }; f._nearestEnemy = leagueTarget(id); f._enemyCacheFrame = _lgF(); f.attackCooldown = 0; }
    return true;
}
function _lgWorkEnd() { const W = _lg.work; if (!W) return; const f = W.f; _lg.work = null; if (f && !f.dead) { if (f.attackOrder && f.attackOrder.target && f.attackOrder.target.league) f.attackOrder = null; if (f._nearestEnemy && f._nearestEnemy.league) f._nearestEnemy = null; if (LEAGUE.drains[W.id].role === "camper") f.job = null; f.stance = "follow"; f._fpPath = null; } }
function _lgWorkTick() {
    const W = _lg.work; if (!W) return; const f = W.f, D = LEAGUE.drains[W.id], t = _lgF(); if (t < W.t0) W.t0 = t;
    if (!f || f.dead || !partyIsMember(f) || _lgBusy() || t - W.t0 > LEAGUE.giveUp || !_lgDown()) { _lgWorkEnd(); return; }
    { const p = leagueDrainAt(W.id); if (Math.hypot(f.x - p[0], f.y - p[1]) > 1.6) f._hexStep = t + 1; }   // (this runs after the frame's spacing, so it is the next frame's. On its way it goes past the others: in a tight corner the squad's spacing, js/game.js, would hold it behind them for good)
    if (D.role !== "camper") { if (!f.attackOrder || !f.attackOrder.target || f.attackOrder.target.league !== W.id) _lgWorkEnd(); else _lgBlowTick(W); return; }   // (called back, or sent at something else)
    if (!f.job || f.job.type !== "move") { _lgWorkEnd(); return; }
    const p = leagueDrainAt(W.id, 0.15); if (!W.at) { if (Math.hypot(f.x - p[0], f.y - p[1]) <= LEAGUE.rig.near) W.at = t; return; }
    const e = t - W.at, s = leagueDrainAt(W.id); f.dirX = -D.side[0]; f.dirY = -D.side[1];
    if (e % LEAGUE.rig.spark === 0 && typeof elementEffects !== "undefined") { const a = e * 1.7; elementEffects.push({ type: "impact", x: s[0] + Math.sin(a) * 0.6, y: s[1], radius: 0.35, color: (e / LEAGUE.rig.spark) % 2 ? "#ffe14d" : "#8fe3ff", life: 14 }); }
    if (e >= LEAGUE.rig.frames) { _lgThump(W.id, true); _lgClear(W.id); }
}
function _lgClear(id) {
    const Q = leagueState(), D = LEAGUE.drains[id]; if (!_lgPut(Q, "cleared", id)) return false; const n = _lgList(Q.cleared).length;
    Q.carry = id; _lgWorkEnd(); _lgDoors(); _lgSay(D.clear.replace("{N}", LEAGUE.count[n])); if (n === 1) _lg.sudsSay = true;   // ("SUDS once the water runs")
    if (n >= LEAGUE.order.length && !Q.builtAt) Q.builtAt = _lgNow();   // (NO REFUNDS has the place done by the time you are back)
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: player.x, y: player.y, text: "YOU HAVE " + D.got, color: D.col, life: 130, vy: -0.03, size: 15 });
    _lgSave(); return true;
}
function _lgBring() {
    const Q = leagueState(), id = Q.carry, D = LEAGUE.drains[id]; if (!D) return false; Q.carry = ""; _lgPut(Q, "brought", id); const all = _lgList(Q.brought).length >= LEAGUE.order.length;
    if (all && !Q.doneAt) Q.doneAt = _lgNow(); _lg.told = all; _lg.spoke = true; _lgSay(all ? [D.brought, LEAGUE.lines.done] : D.brought); if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: LEAGUE.rail[0], y: LEAGUE.rail[1] + 1, radius: 1.8, color: D.col, life: 40 }); _lgSave(); return true;
}

// ── A TAP (js/targeting.js targetPress): on him, a word; on a drain, the one for the job is sent ──
function leagueTap(ex, ey) {
    if (!leagueHere() || _lgBusy() || !_lgDown() || typeof _ciScreen !== "function") return false; const R = LEAGUE.rail, Q = leagueState();
    if (_lgAway(R[0], R[1]) <= LEAGUE.tap) { const p = _ciScreen({ x: R[0], y: R[1] }, R[2] + 26); if (p && Math.hypot(ex - p[0], ey - p[1]) <= 58) { const c = dialogueCurrent(); if (!(c && c.group === "league" && c.choices)) leagueTalk(); return true; } }
    if (!Q.yesAt) return false;
    for (const id of LEAGUE.order) { if (leagueCleared(id)) continue; const a = leagueDrainAt(id); if (!a || _lgAway(a[0], a[1]) > LEAGUE.drainTap) continue; const s = LEAGUE.drains[id].side, p = _ciScreen({ x: a[0] - s[0] * 0.8, y: a[1] - s[1] * 0.8 }, 34); if (!p || Math.hypot(ex - p[0], ey - p[1]) > 74) continue; leagueWork(id); return true; }
    return false;
}

// ── EACH FRAME (js/facilitytutorial.js facilityTutorialTick) ──
function leagueTick() {
    if (!leagueHere() || typeof dialogueSay !== "function") { if (_lg.work) _lgWorkEnd(); return; }
    const Q = leagueState(), R = LEAGUE.rail; if (_lg.F !== _fp.F) { _lg.F = _fp.F; _lg.down = null; _lg.flask = null; _lgDoors(); }
    _lgFlask(); if (typeof snareNightTick === "function") snareNightTick();   // (SNARE by the ring, and the night SIDE QUEST announces: js/snare.js)
    if (_lgBusy()) { if (_lg.work) _lgWorkEnd(); return; }
    const down = _lgDown(), was = _lg.down; _lg.down = down;
    if (!down) { if (was) { dialogueDismiss("league"); _lg.spoke = false; if (_lg.crowd) _lgCrowd(false); } _lg.asked = null; _lg.leave = false; if (_lg.work) _lgWorkEnd(); return; }
    if (was === false && Q.leftAt && !Q.openAt && Q.wins >= LEAGUE.wins) { Q.openAt = _lgNow(); _lgSave(); }   // (open without you, as you come down)
    if (_lg.asked) { const p = facilityPortal(_lg.asked); if (!_lg.leave && (!p || !_pIn(player.x, player.y, p.rect))) { _lg.asked = null; dialogueDismiss("league:last"); } }   // (you stepped back from the door)
    const d = _lgAway(R[0], R[1]), cur = dialogueCurrent(), V = leagueView();
    { const S = V.sq, talk = !!cur && cur.id === "sidequest" && (cur.t || 0) < 6; let a = !Q.metAt || (cur && cur.key === "league:deal" && cur.page < 2) ? -Math.PI / 2 : d < 16 ? Math.atan2(player.y - S.y, player.x - S.x) : Math.PI / 2 + 0.5 * Math.sin(_lgF() * 0.004), t = a - S.dir; S.dir += Math.atan2(Math.sin(t), Math.cos(t)) * 0.07; S.talk += ((talk ? 1 : 0) - S.talk) * 0.15; }   // (his back to you, to his crowd, till he turns on you)
    if (_lg.work) _lgWorkTick();
    if (!Q.metAt && !_lg.crowd && d > 14) _lgCrowd(true);   // (a game saved after the fish: they are there before you see the room)
    if (_lg.crowd && Q.metAt && (d > LEAGUE.leave || Q.yesAt || Q.noAt) && !(cur && cur.group === "league")) _lgCrowd(false);
    if (d > LEAGUE.leave) { if (_lg.spoke) { _lg.spoke = false; if (cur && cur.group === "league" && cur.hold) dialogueDismiss("league"); } }
    if (_lg.sudsSay && !cur && _lgF() - _lg.said > 60) { _lg.sudsSay = false; if (typeof _mpPipe === "function") _mpPipe(LEAGUE.lines.suds, { key: "league:suds", group: "league" }); return; }   // (his voice in the pipes, as since his own quest: js/mudpup.js)
    if (cur || (typeof dialoguePaused === "function" && dialoguePaused())) return;
    if (Q.carry && d <= LEAGUE.handIn) { _lgBring(); return; }
    if (d <= LEAGUE.near && !_lg.spoke) { if (!Q.metAt) { leagueMeet(); return; } if (!Q.yesAt || Q.leftAt || Q.openAt || Q.doneAt) { if (!Q.nightAt) { leagueTalk(); return; } } _lg.spoke = true; }   // (by himself: the first time, and on each visit till you have said yes)
    if (Q.yesAt && !Q.carry) for (const id of LEAGUE.order) { if (leagueCleared(id)) continue; const a = leagueDrainAt(id); if (!a || _lgAway(a[0], a[1]) > LEAGUE.drainNear) continue; if (_lgPut(Q, "found", id)) { _lgSay(LEAGUE.drains[id].found); return; } if (!_lg.work && _lgF() % 80 === 0 && typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: a[0], y: a[1], radius: 1.1, color: LEAGUE.drains[id].col, life: 44 }); }
}

// ── THE QUEST BOX (js/tutorial.js objectiveCurrent; js/questbox.js) ──
function leagueObjective() {
    if (!leagueHere()) return null; const Q = leagueState(), T = "SIDE QUEST \u00b7 THE LEAGUE", col = LEAGUE.col; if (Q.openAt || Q.doneAt) return Q.nightAt || !_lgDown() ? null : { key: "league:night", title: "SIDE QUEST \u00b7 OPENING NIGHT", body: "SNARE IS WAITING AT THE RING. TELL SIDE QUEST YOU ARE READY.", hint: "ROUND JUNCTION.", col }; if (Q.leftAt) return null;
    if (!Q.yesAt) return _lgDown() ? { key: "league:offer", title: "SIDE QUEST'S OFFER", body: !Q.metAt ? "SIDE QUEST IS UP ON THE RAIL, AND HE HAS SOMETHING TO SAY." : "HELP HIM CLEAN UP THE SEWERS AND OPEN AN UNDERGROUND LEAGUE? TAP HIM TO ANSWER. THE OFFER ENDS WHEN YOU SAY NO AND LEAVE.", hint: "ROUND JUNCTION.", col } : null;
    if (Q.carry) { const D = LEAGUE.drains[Q.carry]; return { key: "league:carry:" + Q.carry, title: T, body: "YOU HAVE " + D.got + ". BRING " + (Q.carry === "rig" ? "IT" : "THEM") + " TO SIDE QUEST.", hint: "ROUND JUNCTION.", col }; }
    const L = _lgLeft(); return { key: "league:drains:" + L.length, title: T + "  \u00b7  " + (3 - L.length) + "/3", body: L.map(id => { const D = LEAGUE.drains[id]; return D.what + " IN " + D.place + ": A " + roleLabel(D.role) + "."; }).join(" "), hint: "TAP A BLOCKED DRAIN WITH THE RIGHT FOLLOWER IN YOUR SQUAD.", col };
}
function leagueSection() {   // (its steps, a mark each)
    if (!leagueHere()) return null; if (typeof snareLeague === "function" && snareLeague()) return { id: "league", title: "THE LEAGUE", col: LEAGUE.col, steps: [{ mark: leagueState().nightAt ? "\u2713" : "\u25b6", text: "OPENING NIGHT: BEAT SNARE" }] };
    if (!leagueYes()) return null; const Q = leagueState(), steps = LEAGUE.order.map(id => { const D = LEAGUE.drains[id]; return { mark: leagueBrought(id) ? "\u2713" : Q.carry === id || (!Q.carry && !leagueCleared(id)) ? "\u25b6" : "\u25cb", text: roleLabel(D.role) + ": " + D.what + ", " + D.place }; });
    return { id: "league", title: "THE LEAGUE  \u00b7  " + _lgList(Q.brought).length + "/3", col: LEAGUE.col, steps };
}
