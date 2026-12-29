// THE HOLD'EM TABLE (docs/FACILITY-CIRCUIT.md §0, The Casino; the owner, 2026-12-24: "make a Texas Hold'em table in there too", then, of how it should work:
// "we would have a table on the field or on the map somewhere, obviously it'd be in the casino, and then whenever the game starts it just zooms in on the table
// and then a few robots show up — I haven't designed the robots so just make them little grey shadow balls or something — and then you'll need to make the table,
// the actual table that they use for the game"; and of the bots "personality bots tight/loose/bluffer with tells").
// The table stands on the casino map east of JACKPOT's counter (its own oval poker-table model, design/props/models/casino.js holdem_table.4x3, placed by
// js/facilitygrow.js) and is a station: its use starts the game by zooming THE GAME'S OWN 3D MAP CAMERA (view3d/gameview.js place(), the card battles'
// camera pattern: heCam() below, through view3d/gamemap.js holdemCam) into that same table in the same scene/renderer/world — no separate scene, renderer
// or table copy (the owner's correction, 2026-12-24: blackjack and Hold'em use the actual game's engine and graphics, a literal camera zoom into the map
// table, and play there). Five of the game's robots (shadow balls till 2026-12-29) show up in-world at its seats, you sit in-world
// at the south seat as yourself, and the cards are dealt on the map table's felt (view3d/gameview.js holdemTick, from heViewState() below); only the glass
// nameplates/controls are a page overlay. Leaving zooms the same camera back out and restores your place and control. It shares no code with js/casino.js
// beyond the shard purse (shardCount) and the station table (STATION_KINDS).
//   THE OWNER'S RULES  real Texas Hold'em at the table on the map: the zoom-in, the robots' personalities (tight / loose / bluffer, and two
//                      more) and visible tells; betting is in shards (◆).
//   THE AGENT'S, PROVISIONAL (docs/FACILITY-CIRCUIT.md §0, OPEN-QUESTIONS.md §2-casino): blinds ◆5/◆10, buy-in ◆500 from shardCount (a shorter purse buys in
//                      for what it holds, down to the big blind), cash out between hands returns the stack to shards, leaving mid-hand folds and cashes out
//                      what is left; bots sit with ◆500 and rebuy between hands when broke; the deck is the classic ranks A,K,Q,J,10..2 in four element suits
//                      (fire / ice / electric / flux — four suits, so the element list is cut to four); the five bots, their names, bodies, thresholds, bet
//                      sizes and tell rates are the agent's. A bot judges its hand by Monte Carlo equity against random hands from the cards it cannot see —
//                      it never reads another seat's hole cards — bent by its personality; its tell fires on a bet/raise with a rate that depends on
//                      whether the bet is a bluff or for value, so reading tells helps but is not a cheat code. Side pots are proper (all-ins included);
//                      no chip is created or destroyed inside a hand (tests/holdem.js). The camera's numbers (zoom, pitch, the swing to the table's south
//                      side, the ease times) and the seat spots are the agent's, provisional. ?glass=off keeps the glass panels plain (the in-world table
//                      is the game's either way; without the 3D view the glass still plays over the 2D map); ?holdem=map|zoom|table|flop|showdown stages
//                      a seeded demo at the real casino table for screenshots (demo chips, no shards touched).
const HE = { sb: 5, bb: 10, buyIn: 500, seats: 6, suits: ["fire", "ice", "electric", "flux"] };
// WHO SITS AT IT (the owner, 2026-12-29: "Now fix the tables with board out faces of the table and real random bots even carriers that joined the table"; read as the blurred-out faces): the grey shadow balls are gone; five of the
// game's own robots, picked at random each time you come to the table, stand at its seats in their own bodies. Each always plays the same way, so you can learn one; the table always has one of each of the
// five ways. One that goes broke leaves and another takes its seat. OUT OF OFFICE is dancing in the room and ACE is on its wall: neither plays. Which robot plays which way: THE AGENT'S, PROVISIONAL.
const HE_WAYS = {
    "TIGHT":           { tell: "pulls itself in", tellBluff: 0.18, tellValue: 0.72 },
    "LOOSE":           { tell: "bobs twice", tellBluff: 0.45, tellValue: 0.55 },
    "BLUFFER":         { tell: "starts to shiver", tellBluff: 0.78, tellValue: 0.24 },
    "CALLING STATION": { tell: "rocks side to side", tellBluff: 0.30, tellValue: 0.40 },
    "AGGRESSIVE":      { tell: "leans over the table", tellBluff: 0.58, tellValue: 0.62 },
};
const HE_BOTS = [   // (id: its id in js/circuit.js CIRCUIT.robots; clinic: HIT and STAND's, js/clinic.js; top: how high over the floor its plate stands, px)
    { id: "salvage", name: "SIR SALVAGE", pers: "TIGHT", css: "#9fc4ff", top: 92 },
    { id: "clinic_stand", clinic: "stand", name: "STAND", pers: "TIGHT", css: "#8fe0ff", top: 96 },
    { id: "carrier_ice", name: "ICE CARRIER", pers: "TIGHT", css: "#99ddff", top: 78 },
    { id: "carrier_fire", name: "TOASTY", pers: "LOOSE", css: "#ff8a4a", top: 90 },
    { id: "suds", name: "SUDS", pers: "LOOSE", css: "#ffd84a", top: 78 },
    { id: "carrier_core", name: "CORE CARRIER", pers: "LOOSE", css: "#ff9ad0", top: 78 },
    { id: "carrier_flux", name: "FLUX CARRIER", pers: "BLUFFER", css: "#b78aff", top: 78 },
    { id: "carrier_toxic", name: "TOXIC CARRIER", pers: "BLUFFER", css: "#8aff6a", top: 78 },
    { id: "gravel", name: "GRAVEL", pers: "CALLING STATION", css: "#d8b98a", top: 88 },
    { id: "brak", name: "BRAK", pers: "CALLING STATION", css: "#e0a060", top: 78 },
    { id: "clinic_hit", clinic: "hit", name: "HIT", pers: "AGGRESSIVE", css: "#ff6a5a", top: 92 },
    { id: "carrier_electric", name: "ELECTRIC CARRIER", pers: "AGGRESSIVE", css: "#ffee33", top: 78 },
];
for (const b of HE_BOTS) Object.assign(b, HE_WAYS[b.pers]);
// the robot at a seat: a random one of a way of playing that is not at the table already (with no rnd, the first: the tests and the staged pictures)
function _heRobotFor(pers, seats, rnd) { const L = HE_BOTS.filter(b => b.pers === pers && !seats.some(s => s.bot === b)); return L.length ? L[rnd ? Math.floor(rnd() * L.length) : 0] : null; }
function _heSeat(b) { return { name: b.name, kind: "robot", pers: b.pers, bot: b, stack: HE.buyIn, hole: [], folded: true, bet: 0, committed: 0, acted: false, last: "", tell: "", body: null }; }
// its body for the 3D view, in the shape the view draws a robot of the map from (js/circuit.js circuitPlace, js/clinic.js clinicView): the seat's own, never one of the map's
function _heBody(s) {
    if (s.body && s.body.id === s.bot.id) return s.body;
    const R = typeof CIRCUIT !== "undefined" ? CIRCUIT.robots.find(r => r.id === s.bot.id) : null, style = R ? R.style : "core";
    return s.body = { id: s.bot.id, clinic: s.bot.clinic || null, def: R || { style, forms: [] }, x: 0, y: 0, dir: 0, base: 0, talk: 0, full: 3, col: typeof circuitColour === "function" ? circuitColour(style) : s.bot.css, table: true };
}
let heOpen = false, _he = null;   // _he: the table (seats, hand, purse bookkeeping); the page and the tests both play through the he* functions below

// ── cards ──
function heRankLabel(r) { return r === 14 ? "A" : r === 13 ? "K" : r === 12 ? "Q" : r === 11 ? "J" : String(r); }
function heCardLabel(c) { return heRankLabel(c.r) + "·" + c.s.toUpperCase(); }
function heDeck(rnd) {
    rnd = rnd || Math.random; const d = [];
    for (const s of HE.suits) for (let r = 2; r <= 14; r++) d.push({ r, s });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = d[i]; d[i] = d[j]; d[j] = t; }
    return d;
}
// a five-card hand's score: [category, ...tiebreak ranks], compared rank by rank. Categories 8 straight flush … 0 high card; the wheel (A-2-3-4-5) is a 5-high straight.
const HE_HAND_NAMES = ["HIGH CARD", "A PAIR", "TWO PAIR", "THREE OF A KIND", "A STRAIGHT", "A FLUSH", "A FULL HOUSE", "FOUR OF A KIND", "A STRAIGHT FLUSH"];
function heEval5(cs) {
    const rs = cs.map(c => c.r).sort((a, b) => b - a), flush = cs.every(c => c.s === cs[0].s);
    const uniq = [...new Set(rs)];
    let straight = 0;
    if (uniq.length === 5) { if (uniq[0] - uniq[4] === 4) straight = uniq[0]; else if (uniq.join() === "14,5,4,3,2") straight = 5; }
    const counts = uniq.map(r => [rs.filter(x => x === r).length, r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const groups = counts.map(c => c[0]).join(), kick = counts.map(c => c[1]);
    if (straight && flush) return [8, straight];
    if (groups === "4,1") return [7].concat(kick);
    if (groups === "3,2") return [6].concat(kick);
    if (flush) return [5].concat(rs);
    if (straight) return [4, straight];
    if (groups === "3,1,1") return [3].concat(kick);
    if (groups === "2,2,1") return [2].concat(kick);
    if (groups === "2,1,1,1") return [1].concat(kick);
    return [0].concat(rs);
}
function heCmpScore(a, b) { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
// the best five of five-to-seven cards: { score, name, cards }
function heEval(cs) {
    let best = null;
    const idx = cs.map((_, i) => i), pick = [];
    (function rec(start) {
        if (pick.length === 5) { const hand = pick.map(i => cs[i]), score = heEval5(hand); if (!best || heCmpScore(score, best.score) > 0) best = { score, name: HE_HAND_NAMES[score[0]], cards: hand }; return; }
        for (let i = start; i < idx.length; i++) { pick.push(idx[i]); rec(i + 1); pick.pop(); }
    })(0);
    return best;
}

// ── the table and the purse ──
function heNewTable(rnd) {
    const seats = [{ name: "YOU", kind: "player", pers: "", stack: 0, hole: [], folded: true, bet: 0, committed: 0, acted: false, last: "", tell: "" }];
    const ways = Object.keys(HE_WAYS); if (rnd) for (let i = ways.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = ways[i]; ways[i] = ways[j]; ways[j] = t; }
    for (const w of ways) seats.push(_heSeat(_heRobotFor(w, seats, rnd)));
    return { seats, rnd: rnd || null, button: HE.seats - 1, hand: null, seated: false, demo: false, caption: "", log: [] };
}
function heState() { return _he; }
function hePot() { if (!_he || !_he.hand) return 0; return _he.hand.pot + _he.seats.reduce((n, s) => n + s.bet, 0); }
function heChips() { return _he ? _he.seats.reduce((n, s) => n + s.stack + s.bet, 0) + (_he.hand ? _he.hand.pot : 0) : 0; }
// buy in (or top up) from shardCount; a short purse buys in for what it holds. Demo chips never touch shards.
function heBuyIn(amount) {
    if (!_he) _he = heNewTable();
    if (_he.hand && !_he.hand.over) return { ok: false, why: "MID-HAND" };
    amount = amount || HE.buyIn;
    if (_he.demo) { _he.seats[0].stack += amount; _he.seated = true; return { ok: true, amount }; }
    const have = typeof shardCount === "number" ? shardCount : 0;
    const take = Math.min(amount, have);
    if (take < HE.bb) return { ok: false, why: "NEED ◆" + HE.bb + " TO SIT" };
    shardCount = have - take; _he.seats[0].stack += take; _he.seated = true;
    return { ok: true, amount: take };
}
function heCashOut() {
    if (!_he || !_he.seated) return { ok: false, why: "NOT SEATED" };
    if (_he.hand && !_he.hand.over) heLeaveMidHand();
    const back = _he.seats[0].stack; _he.seats[0].stack = 0; _he.seated = false;
    if (!_he.demo && typeof shardCount === "number") shardCount += back;
    return { ok: true, amount: back };
}
// leaving mid-hand: fold (the committed chips stay in the pot, as at any table), then the rest of the stack is yours to cash out.
function heLeaveMidHand() {
    if (!_he || !_he.hand || _he.hand.over) return false;
    const h = _he.hand, me = _he.seats[0];
    if (!me.folded) { me.folded = true; me.last = "FOLDS (LEAVES)"; _heLog("YOU fold and leave the hand"); }
    if (h.turn === 0) _heAdvance();
    else if (_he.seats.filter(s => !s.folded).length === 1) _heAwardFold();
    return true;
}
function _heLog(line) { if (_he) { line = line.replace(/^YOU (fold|check|call|bet|raise)s\b/, "YOU $1"); _he.log.push(line); if (_he.log.length > 40) _he.log.shift(); _he.caption = line; } }

// ── a hand ──
function heStartHand(rnd, deck) {
    if (!_he) _he = heNewTable();
    if (!_he.seated) return { ok: false, why: "NOT SEATED" };
    if (_he.hand && !_he.hand.over) return { ok: false, why: "MID-HAND" };
    let came = "";
    for (let i = 1; i < HE.seats; i++) if (_he.seats[i].stack < HE.bb) {   // a broke robot leaves and another of its way of playing sits down (at a table with no dice, the tests', it buys in again)
        const b = _he.rnd ? _heRobotFor(_he.seats[i].pers, _he.seats, _he.rnd) : null;
        if (b) { came += _he.seats[i].name + " is broke and leaves · " + b.name + " sits down · "; _he.seats[i] = _heSeat(b); } else _he.seats[i].stack = HE.buyIn;
    }
    if (_he.seats[0].stack < HE.bb) return { ok: false, why: "REBUY OR LEAVE" };
    _he.button = (_he.button + 1) % HE.seats;
    const d = deck ? deck.slice() : heDeck(rnd);
    const h = _he.hand = { deck: d, board: [], pot: 0, street: 0, currentBet: 0, minRaise: HE.bb, turn: -1, over: false, winners: [], showdown: false, result: "", lastRaiser: -1, slip: -1 };
    for (const s of _he.seats) { s.hole = [d.pop(), d.pop()]; s.folded = false; s.bet = 0; s.committed = 0; s.acted = false; s.last = ""; s.tell = ""; }
    const sb = (_he.button + 1) % HE.seats, bb = (_he.button + 2) % HE.seats;
    _hePost(sb, HE.sb, "SMALL BLIND"); _hePost(bb, HE.bb, "BIG BLIND");
    h.currentBet = Math.max(..._he.seats.map(s => s.bet));
    h.turn = _heNextActor(bb);
    _heLog(came + "Hand dealt · blinds ◆" + HE.sb + "/◆" + HE.bb + " · " + _he.seats[_he.button].name + " on the button");
    if (h.turn < 0) _heAdvance();
    return { ok: true };
}
function _hePost(i, amount, label) {
    const s = _he.seats[i], put = Math.min(amount, s.stack);
    s.stack -= put; s.bet += put; s.committed += put; s.last = label + " ◆" + put;
}
function _heCanAct(s) { return !s.folded && s.stack > 0; }
function _heNextActor(from) {
    const h = _he.hand;
    for (let k = 1; k <= HE.seats; k++) { const i = (from + k) % HE.seats, s = _he.seats[i]; if (_heCanAct(s) && (!s.acted || s.bet < h.currentBet)) return i; }
    return -1;
}
function heLegal(i) {
    const h = _he && _he.hand, s = _he && _he.seats[i];
    if (!h || h.over || h.turn !== i || !_heCanAct(s)) return null;
    const toCall = Math.min(h.currentBet - s.bet, s.stack);
    const maxTo = s.bet + s.stack;
    const minTo = Math.min(h.currentBet + h.minRaise, maxTo);
    return { toCall, canCheck: toCall === 0, callTo: s.bet + toCall, minRaiseTo: minTo, maxRaiseTo: maxTo, canRaise: maxTo > h.currentBet && _he.seats.some((q, j) => j !== i && !q.folded && q.stack > 0) };
}
// action: "fold" | "check" | "call" | "raise" (amount = raise TO this total bet this street; a first bet is a raise from zero)
function heAct(i, action, amount) {
    const L = heLegal(i); if (!L) return { ok: false, why: "NOT YOUR TURN" };
    const h = _he.hand, s = _he.seats[i];
    if (action === "fold") { s.folded = true; s.acted = true; s.last = "FOLDS"; _heLog(s.name + " folds"); }
    else if (action === "check") { if (!L.canCheck) return { ok: false, why: "◆" + L.toCall + " TO CALL" }; s.acted = true; s.last = "CHECKS"; _heLog(s.name + " checks"); }
    else if (action === "call") {
        if (L.canCheck) return heAct(i, "check");
        s.stack -= L.toCall; s.bet += L.toCall; s.committed += L.toCall; s.acted = true;
        s.last = (s.stack === 0 ? "CALLS ALL-IN ◆" : "CALLS ◆") + s.bet; _heLog(s.name + " calls ◆" + s.bet + (s.stack === 0 ? " (all-in)" : ""));
    } else if (action === "raise") {
        if (!L.canRaise) return { ok: false, why: "NO ONE TO RAISE" };
        const to = Math.max(L.minRaiseTo, Math.min(Math.round(amount || L.minRaiseTo), L.maxRaiseTo));
        const put = to - s.bet, raiseBy = to - h.currentBet, wasBet = h.currentBet === 0;
        s.stack -= put; s.bet = to; s.committed += put; s.acted = true;
        if (raiseBy >= h.minRaise) h.minRaise = raiseBy;
        h.currentBet = to; h.lastRaiser = i;
        for (let j = 0; j < HE.seats; j++) if (j !== i && _heCanAct(_he.seats[j])) _he.seats[j].acted = false;
        s.last = (wasBet ? "BETS ◆" : "RAISES TO ◆") + to + (s.stack === 0 ? " ALL-IN" : "");
        _heLog(s.name + " " + (wasBet ? "bets ◆" + to : "raises to ◆" + to) + (s.stack === 0 ? " (all-in)" : ""));
    } else return { ok: false, why: "NO SUCH ACTION" };
    _heAdvance();
    return { ok: true };
}
function _heAdvance() {
    const h = _he.hand; if (!h || h.over) return;
    const live = _he.seats.map((s, i) => i).filter(i => !_he.seats[i].folded);
    if (live.length === 1) { _heAwardFold(); return; }
    const next = _heNextActor(h.turn < 0 ? _he.button : h.turn);
    if (next >= 0) { h.turn = next; return; }
    // the street is settled: bets into the pot, then the next street (or the run-out when nobody can bet any more)
    h.pot += _he.seats.reduce((n, s) => n + s.bet, 0);
    for (const s of _he.seats) { s.bet = 0; s.acted = false; }
    h.currentBet = 0; h.minRaise = HE.bb; h.lastRaiser = -1;
    const canBet = live.filter(i => _he.seats[i].stack > 0).length;
    while (h.street < 3) {
        h.street++;
        const n = h.street === 1 ? 3 : 1;
        for (let k = 0; k < n; k++) h.board.push(h.deck.pop());
        _heLog((h.street === 1 ? "Flop" : h.street === 2 ? "Turn" : "River") + ": " + h.board.map(heCardLabel).join(" "));
        if (canBet >= 2) { h.turn = _heNextActor(_he.button); if (h.turn >= 0) return; }
    }
    _heShowdown();
}
function _heRefundUncalled() {
    const h = _he.hand, ranked = _he.seats.map((s, i) => [s.committed, i]).sort((a, b) => b[0] - a[0]);
    if (ranked.length > 1 && ranked[0][0] > ranked[1][0] && !_he.seats[ranked[0][1]].folded) {
        const back = ranked[0][0] - ranked[1][0], s = _he.seats[ranked[0][1]];
        s.committed -= back; s.stack += back; h.pot -= back;
        _heLog(s.name + " takes back the uncalled ◆" + back);
    }
}
function _heCollectBets() { const h = _he.hand; h.pot += _he.seats.reduce((n, s) => n + s.bet, 0); for (const s of _he.seats) s.bet = 0; }
function _heAwardFold() {
    const h = _he.hand; _heCollectBets(); _heRefundUncalled();
    const w = _he.seats.findIndex(s => !s.folded);
    _he.seats[w].stack += h.pot; h.winners = [{ seat: w, amount: h.pot, hand: "" }];
    h.result = _he.seats[w].name + (w === 0 ? " WIN ◆" : " WINS ◆") + h.pot + " — EVERYONE ELSE FOLDED"; h.pot = 0; h.over = true; h.turn = -1;
    _heLog(h.result);
}
function _heShowdown() {
    const h = _he.hand; _heCollectBets(); _heRefundUncalled(); h.showdown = true;
    const live = _he.seats.map((s, i) => i).filter(i => !_he.seats[i].folded);
    const evals = {}; for (const i of live) evals[i] = heEval(_he.seats[i].hole.concat(h.board));
    // side pots: slice the committed chips by level; each slice is contested by the live seats who reached it
    const levels = [...new Set(_he.seats.map(s => s.committed).filter(v => v > 0))].sort((a, b) => a - b);
    const won = {}; let prev = 0;
    for (const level of levels) {
        const slice = _he.seats.reduce((n, s) => n + Math.max(0, Math.min(s.committed, level) - prev), 0);
        const eligible = live.filter(i => _he.seats[i].committed >= level);
        if (slice > 0 && eligible.length) {
            let best = null; for (const i of eligible) if (!best || heCmpScore(evals[i].score, best) > 0) best = evals[i].score;
            const winners = eligible.filter(i => heCmpScore(evals[i].score, best) === 0);
            const share = Math.floor(slice / winners.length); let odd = slice - share * winners.length;
            for (const i of winners) won[i] = (won[i] || 0) + share;
            for (let k = 1; k <= HE.seats && odd > 0; k++) { const i = (_he.button + k) % HE.seats; if (winners.includes(i)) { won[i]++; odd--; } }
        }
        prev = level;
    }
    h.winners = Object.keys(won).map(k => ({ seat: +k, amount: won[k], hand: evals[k].name })).sort((a, b) => b.amount - a.amount);
    for (const w of h.winners) _he.seats[w.seat].stack += w.amount;
    h.result = h.winners.map(w => _he.seats[w.seat].name + (w.seat === 0 ? " WIN ◆" : " WINS ◆") + w.amount + " WITH " + w.hand).join(" · ");
    h.pot = 0; h.over = true; h.turn = -1;
    _heLog(h.result);
}

// ── the bots: Monte Carlo equity from the cards the bot cannot see (never another seat's hole cards), bent by personality ──
function heEquity(i, rnd, sims, against) {
    rnd = rnd || Math.random;
    const h = _he.hand, me = _he.seats[i];
    const seen = new Set(me.hole.concat(h.board).map(c => c.r + c.s));
    const rest = []; for (const s of HE.suits) for (let r = 2; r <= 14; r++) if (!seen.has(r + s)) rest.push({ r, s });
    const opps = against || Math.max(1, _he.seats.filter((s, j) => j !== i && !s.folded).length);
    const need = 5 - h.board.length, n = sims || (h.board.length ? 48 : 36);
    let score = 0;
    for (let t = 0; t < n; t++) {
        const pool = rest.slice();
        const draw = () => pool.splice(Math.floor(rnd() * pool.length), 1)[0];
        const board = h.board.slice(); for (let k = 0; k < need; k++) board.push(draw());
        const mine = heEval(me.hole.concat(board)).score;
        let beaten = false, tied = 0;
        for (let o = 0; o < opps; o++) {
            const theirs = heEval([draw(), draw()].concat(board)).score, c = heCmpScore(mine, theirs);
            if (c < 0) { beaten = true; break; } if (c === 0) tied++;
        }
        if (!beaten) score += tied ? 1 / (tied + 1) : 1;
    }
    return score / n;
}
const HE_PERS = {
    "TIGHT":           { callMargin: 0.17, raiseAt: 0.78, bluff: 0.02, size: [0.5, 0.8], loosePre: -0.06 },
    "LOOSE":           { callMargin: -0.05, raiseAt: 0.68, bluff: 0.07, size: [0.4, 0.8], loosePre: 0.06 },
    "BLUFFER":         { callMargin: 0.02, raiseAt: 0.70, bluff: 0.22, size: [0.55, 0.95], loosePre: 0.0 },
    "CALLING STATION": { callMargin: -0.22, raiseAt: 0.90, bluff: 0.0, size: [0.4, 0.6], loosePre: 0.12 },
    "AGGRESSIVE":      { callMargin: 0.05, raiseAt: 0.64, bluff: 0.11, size: [0.65, 1.1], loosePre: 0.03 },
};
// one bot's decision: { action, amount, bluff, tell, equity } — the tell is rolled here so the page can show it with the bet
function heBotDecide(i, rnd) {
    rnd = rnd || Math.random;
    const h = _he.hand, s = _he.seats[i], P = HE_PERS[s.pers] || HE_PERS["LOOSE"], L = heLegal(i);
    if (!L) return { action: "fold", bluff: false, tell: false, equity: 0 };
    // equity against random hands, shaded down when the betting says somebody holds better than random
    let eq = heEquity(i, rnd) + (h.street === 0 ? P.loosePre : 0);
    if (h.currentBet > HE.bb) eq -= 0.05;
    if (h.currentBet > HE.bb * 6) eq -= 0.05;
    const pot = hePot(), toCall = L.toCall;
    const required = toCall > 0 ? toCall / (pot + toCall) : 0;
    const sizeTo = frac => {
        const target = h.currentBet + Math.max(h.minRaise, Math.round((pot + toCall) * frac / 5) * 5);
        return Math.max(L.minRaiseTo, Math.min(target, L.maxRaiseTo));
    };
    const raise = bluff => {
        const frac = P.size[0] + rnd() * (P.size[1] - P.size[0]);
        const tellRate = bluff ? s.bot.tellBluff : s.bot.tellValue;
        return { action: "raise", amount: sizeTo(frac), bluff: !!bluff, tell: rnd() < tellRate, equity: eq };
    };
    const weak = eq < 0.42;
    if (L.canRaise && weak && rnd() < P.bluff * (h.street === 0 ? 0.35 : 1) && (toCall === 0 || required < 0.3)) return raise(true);
    if (L.canRaise && eq >= P.raiseAt && rnd() < 0.88) return raise(false);
    if (toCall === 0) {
        if (L.canRaise && eq >= P.raiseAt - 0.14 && rnd() < 0.45) return raise(false);
        return { action: "check", bluff: false, tell: false, equity: eq };
    }
    const fear = toCall > s.stack * 0.5 ? 0.2 : toCall > s.stack * 0.25 ? 0.11 : 0;   // a stack-sized call wants a real hand
    if (eq >= required + P.callMargin + fear || (toCall <= HE.bb && eq >= required + P.callMargin - 0.1)) return { action: "call", bluff: false, tell: false, equity: eq };
    return { action: "fold", bluff: false, tell: false, equity: eq };
}
function heBotAct(i, rnd) {
    const d = heBotDecide(i, rnd), s = _he.seats[i], h = _he.hand;
    s.tell = d.tell && d.action === "raise" ? s.bot.tell : "";
    if (d.action === "fold" && h.slip === h.street && h.lastRaiser === 0 && heMightBeatYou(i, rnd)) { d.action = "call"; d.stayed = true; h.slip = -1; }   // (you missed the bar: one that would have folded stays)
    const r = heAct(i, d.action, d.amount);
    if (d.stayed) _heLog(s.name + " saw you slip and stays in · " + s.last.toLowerCase());
    if (s.tell) _heLog(s.name + " " + s.last.toLowerCase() + " — " + s.tell);
    return Object.assign({ ok: r.ok }, d);
}

// ── THE BAR (the owner, 2026-12-29: "make the poker game where it has a a bar like in sports games where it goes back-and-forth and you have to hit it within a certain margin and the better hand is the
// harder is to hit that mark"; asked: "every raise"; a miss: "Somebody who might have otherwise folded, who might beat you stays in"; "only me", never the robots). Every bet or raise of yours brings it up:
// a marker runs from end to end and back, a tap stops it. In the target, the raise is a raise. Out of it, the raise goes in all the same, but the first robot that would have folded to it and could still beat
// you calls instead: one robot, in that round of betting. Could still beat you: on the river its hand does, before it in at least `chance` of the ways the board can end (the table looks, not the robot: its own
// decision never sees your cards). THE AGENT'S, PROVISIONAL: every number here.
const HE_BAR = { sweep: 1150, wide: 0.36, thin: 0.10, weak: 0.35, strong: 0.92, chance: 0.15, show: 650 };   // sweep: end to end, ms; wide/thin: the target's part of the bar for a weak and a strong hand; weak/strong: the hand's chance against one hand unknown
let _heBar = null;   // { to, at, w, c, pos, hit }: hit null while it runs
function heBarWidth(eq) { return HE_BAR.wide + (HE_BAR.thin - HE_BAR.wide) * Math.max(0, Math.min(1, (eq - HE_BAR.weak) / (HE_BAR.strong - HE_BAR.weak))); }
function heBarPos(B, now) { const t = Math.max(0, now - B.at) / HE_BAR.sweep % 2; return t < 1 ? t : 2 - t; }
function heBarMake(to, rnd, now) { rnd = rnd || Math.random; const w = heBarWidth(heEquity(0, rnd, 160, 1)), lo = w / 2 + 0.1; return { to, at: now, w, c: lo + rnd() * (0.96 - w / 2 - lo), pos: 0, hit: null }; }   // (never at the end it starts from)
function heBarStop(B, now) { if (B.hit !== null) return B.hit; B.pos = heBarPos(B, now); return B.hit = Math.abs(B.pos - B.c) <= B.w / 2; }
// your raise, with how the bar went
function heBarRaise(to, hit) { const h = _he.hand, st = h.street, r = heAct(0, "raise", to); if (r.ok && _he.hand === h && h.street === st && !h.over) h.slip = hit ? -1 : st; return r; }
function heMightBeatYou(i, rnd) {
    rnd = rnd || Math.random; const h = _he.hand, a = _he.seats[0].hole, b = _he.seats[i].hole, need = 5 - h.board.length, beats = B => heCmpScore(heEval(b.concat(B)).score, heEval(a.concat(B)).score) > 0;
    if (!need) return beats(h.board);
    const seen = new Set(a.concat(b, h.board).map(c => c.r + c.s)), rest = []; for (const s of HE.suits) for (let r = 2; r <= 14; r++) if (!seen.has(r + s)) rest.push({ r, s });
    let n = 0; for (let t = 0; t < 60; t++) { const pool = rest.slice(), B = h.board.slice(); for (let k = 0; k < need; k++) B.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); if (beats(B)) n++; }
    return n / 60 >= HE_BAR.chance;
}

// ── the station: the table in The Casino ──
if (typeof STATION_KINDS !== "undefined") STATION_KINDS.holdem = { name: "THE HOLD'EM TABLE", verb: "PLAY HOLD'EM", classes: null,
    use: s => heOpenTable(s) ? { ok: true, msg: "", quiet: true } : { ok: false, why: "THE TABLE IS SHUT" } };

// ── the literal zoom: THE GAME'S OWN MAP CAMERA into the table on the map (view3d/gameview.js place(), as a card battle's camera is eased there:
// cardBattleCam's shape { k, x, y, pitch, yaw, zoom, dir, side }, read through view3d/gamemap.js holdemCam). k eases 0 (the map as you left it: your
// turn and zoom untouched underneath) to 1 (in on the table from its south-east side (the map's own oblique, as blackjack's camera), nearer and steeper so the felt reads); leaving eases it back
// to 0, and only then are your place and control restored. The robots and the cards on the felt are the view's, in its scene
// (view3d/gameview.js holdemTick, from heViewState()); this file makes no renderer, scene or table of its own. Numbers the agent's, provisional.
const HE_CAM = { zoom: 1.38, pitch: 37 * Math.PI / 180, dir: Math.PI / 4, aimX: 0.12, aimY: 0.07, inMs: 1900, outMs: 1500 };   // dir: the camera south-east of the table looking north-west, the map's own oblique side — blackjack's camera language (BJ_CAM, js/casino.js, build qy). 2026-12-24, the owner on build qz (dir pi/2 due south, zoom 1.84; blackjack by then "kind of fixed"): Hold'em "looks really square and it doesn't look like my map. Totally. It looks like kind of like a mock version of it" — due south the hex floor read as a flat square grid, the oval flat, the scenery cropped at the edges. So pi/4 like blackjack and the map itself: the floor runs diagonal/isometric, the table keeps its sides, and JACKPOT's counter and the casino behind it are in frame instead of cropped. Pitch stays 37 (the card battles' tilted oblique); zoom 1.38 (the oval and six seats are wider than blackjack's table) and aim a hair south-east of the middle (the nearest seat is the one that must clear the caption) so the whole oval, all five balls, you and the counter fit between the compact header and the controls with air round them. Numbers the agent's, provisional, tuned on the flop/showdown screenshots
const HE_SEATS = [[0, 2.15], [-2.35, 0.95], [-1.55, -1.85], [0, -2.05], [1.55, -1.85], [2.02, 0.72]];   // each seat's spot from the table's middle, in tiles (you south; the five balls round the oval, clear of its 4x3 footprint; seat 5 pulled in toward the rail: at the symmetric south-east spot the casino's own south-east wall stood between the camera and its ball)
let _heCam = { k: 0, from: 0, target: 0, at: 0, freeze: null, table: null, orig: null, closing: false };
let _heTellSeat = -1, _heTellUntil = 0, _heTellCaption = "";
function _heNow() { return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(); }
function _heSmooth(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
// where the table is on the map: the station that was used (js/stations.js: its x/y is the prop's middle), else the station/prop as the map has them
function _heTableSpot(st) {
    if (st && Number.isFinite(st.x) && Number.isFinite(st.y)) return { x: st.x, y: st.y };
    try {
        const s = typeof _fp !== "undefined" && _fp && _fp.stations && _fp.stations.find(q => q.id === "st_casino_holdem");
        if (s) return { x: s.x, y: s.y };
        const p = typeof _fp !== "undefined" && _fp && _fp.F && _fp.F.solids.find(q => q.id === "sd_casino_holdem");
        if (p) return { x: (p.bb[0] + p.bb[2]) / 2, y: (p.bb[1] + p.bb[3]) / 2 };
    } catch (e) { /* no map yet */ }
    return typeof player !== "undefined" && player ? { x: player.x, y: player.y } : { x: 0, y: 0 };
}
function _heCamK() {
    const C = _heCam;
    if (C.freeze !== null) return C.freeze;
    const dur = C.target > C.from ? HE_CAM.inMs : HE_CAM.outMs;
    const t = dur > 0 ? Math.min(1, (_heNow() - C.at) / dur) : 1;
    return C.from + (C.target - C.from) * _heSmooth(t);
}
function _heCamTo(target, freeze) {
    const C = _heCam;
    C.from = _heCamK(); C.target = target; C.at = _heNow();
    C.freeze = freeze === undefined ? null : freeze;
    if (C.freeze !== null) C.from = C.freeze;
    C.k = _heCamK();
}
// the camera, for the 3D view: null on the map as usual; else how far in, where it looks, how steep, how turned, how near (cardBattleCam's shape)
function heCam() {
    const C = _heCam;
    if (!C.table) return null;
    C.k = _heCamK();
    if (C.closing && C.k <= 0.0001) { _heCamDone(); return null; }
    if (C.k <= 0.0001) return null;
    return { k: C.k, x: C.table.x + HE_CAM.aimX, y: C.table.y + HE_CAM.aimY, pitch: HE_CAM.pitch, yaw: 0, zoom: HE_CAM.zoom, dir: HE_CAM.dir, side: true };
}
// what the 3D view draws in its world (view3d/gameview.js holdemTick): the five robots at their seats and the cards on the map table's felt.
// A bot's hole cards are named here but drawn as backs until showdown; the view never shows a face the glass would not.
function heViewState() {
    const C = _heCam, cam = heCam();
    if (!cam || !_he) return null;
    const h = _he.hand;
    const teller = _he.seats.findIndex((s, i) => i > 0 && s.tell);
    if (teller > 0 && _he.caption !== _heTellCaption) { _heTellCaption = _he.caption; _heTellSeat = teller; _heTellUntil = _heNow() + 1700; }
    const card = c => ({ r: c.r, s: c.s, label: heRankLabel(c.r), col: _heSuitColor(c.s) });
    return { k: cam.k, x: C.table.x, y: C.table.y, seatsAt: HE_SEATS, button: _he.button, pot: hePot(), instant: !!(_he.demo && _hePaused),   // (a staged demo's cards already landed, for the pictures)
        board: h ? h.board.map(card) : [], showdown: !!(h && h.showdown), over: !!(h && h.over),
        turn: h && !h.over ? h.turn : -1, winners: h ? h.winners.map(w => w.seat) : [],
        tellSeat: _heNow() < _heTellUntil ? _heTellSeat : -1,
        seats: _he.seats.map((s, i) => ({ folded: !!s.folded, hole: s.hole.map(card), body: i ? _heBody(s) : null, way: s.pers })) };
}
// you sit at the south seat, in-world as yourself; where you stood is kept and given back when the zoom out lands
function _heSit() {
    const C = _heCam;
    if (typeof player === "undefined" || !player || !C.table) return;
    if (!C.orig) C.orig = { x: player.x, y: player.y };
    player.x = player.targetX = player.visualX = C.table.x + HE_SEATS[0][0];
    player.y = player.targetY = player.visualY = C.table.y + HE_SEATS[0][1];
    player.fpPath = null;
}
function _heCamDone() {
    const C = _heCam;
    C.closing = false; C.k = 0; C.from = 0; C.target = 0; C.freeze = null;
    if (C.orig && typeof player !== "undefined" && player) {
        player.x = player.targetX = player.visualX = C.orig.x;
        player.y = player.targetY = player.visualY = C.orig.y;
        player.fpPath = null;
    }
    C.orig = null; C.table = null;
    if (typeof document !== "undefined" && document.body && document.body.classList) document.body.classList.remove("he-on");
    const root = typeof document !== "undefined" && document.getElementById && document.getElementById("heRoot");
    if (root) { root.classList.remove("open"); root.classList.remove("zooming"); root.textContent = ""; }
}

// ── the glass over the world: nameplates (tracked to the robots), your cards and the controls. No stage, no backdrop: the game shows through ──
let _heTimer = 0, _heRaiseTo = 0, _hePaused = false, _heSay = "", _heZoomFreeze = null, _hePlateRaf = 0;   // _heZoomFreeze: a demo stage holds the zoom part-way
const HE_SEAT_POS = [[50, 86], [13, 46], [27, 17], [50, 12], [73, 17], [87, 46]];   // where a plate sits with no 3D view to track it by (the 2D fallback)
function _heEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function _heSuitColor(s) { const el = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(x => x.id === s) : null; return el ? el.color : { fire: "#ff3300", ice: "#99ddff", electric: "#ffee33", flux: "#9933ff" }[s] || "#ccc"; }
function _heCardEl(c, hidden, big) {
    const e = _heEl("div", "he-card" + (hidden ? " back" : "") + (big ? " big" : ""));
    if (hidden) { e.appendChild(_heEl("b", "", "◆")); return e; }
    e.style.setProperty("--c", _heSuitColor(c.s));
    e.appendChild(_heEl("b", "", heRankLabel(c.r)));
    e.appendChild(_heEl("i", "", c.s.toUpperCase()));
    return e;
}
function _heBtn(text, fn, off, cls) { const b = _heEl("button", "he-btn" + (cls ? " " + cls : ""), text); b.disabled = !!off; if (off && typeof off === "string") b.title = off; b.addEventListener("click", fn); return b; }
// a nameplate over its robot, wherever the map camera has it this frame (the view's own projection: js/view3d.js screenNow)
function _hePlateTick() {
    _hePlateRaf = 0;
    const root = typeof document !== "undefined" && document.getElementById("heRoot");
    if (!root || !root.classList.contains("open")) return;
    const V = typeof VIEW3D !== "undefined" && VIEW3D.showing && VIEW3D.view && typeof VIEW3D.view.screenNow === "function" ? VIEW3D.view : null;
    const C = _heCam;
    if (V && C.table && typeof canvas !== "undefined" && canvas) {
        const r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
        const sx = r && r.width ? r.width / canvas.width : 1, sy = r && r.height ? r.height / canvas.height : 1;
        const lift = typeof facilityLiftPx === "function" ? facilityLiftPx(C.table.x, C.table.y) : 0;
        root.querySelectorAll(".he-plate").forEach(plate => {
            const i = +plate.dataset.seat, at = HE_SEATS[i];
            if (!at) return;
            const p = V.screenNow(C.table.x + at[0], C.table.y + at[1], lift + (_he.seats[i] && _he.seats[i].bot ? _he.seats[i].bot.top : 80));   // over its head
            const dx = [0, -14, -10, 6, 14, 84][i] || 0, dy = [0, 0, 0, 0, 0, -22][i] || 0;   // plates nudged out off the felt, by where the seat falls under the south-east camera (seat 5's clear of its own cards at showdown)
            const x = Math.max(68, Math.min(innerWidth - 68, p[0] * sx + (r ? r.left : 0) + dx));
            const y = Math.max(150, Math.min(innerHeight - 120, p[1] * sy + (r ? r.top : 0)));   // (clear of the compact header, even for the far seats)
            plate.style.left = x + "px"; plate.style.top = (y + dy) + "px";
        });
    }
    if (_heBar && _heBar.hit === null) _heBarDraw(root);
    if (heOpen || _heCam.closing) _hePlateRaf = requestAnimationFrame(_hePlateTick);
}
function heOpenTable(st) {
    if (typeof document === "undefined" || !document.body) return false;
    if (st !== true && (!_he || !_he.seated)) _he = heNewTable(Math.random);   // (new robots at it each time you come)
    if (!_he) _he = heNewTable();
    if (st === true) _he.demo = true;
    let root = document.getElementById("heRoot");
    if (!root) { _heStyle(); root = _heEl("div"); root.id = "heRoot"; document.body.appendChild(root); }
    _heCam.table = _heTableSpot(st === true ? null : st);
    _heCam.closing = false;
    _heSit();
    heOpen = true; root.classList.add("open");
    if (document.body.classList) document.body.classList.add("he-on");   // the map's HUD out of the way, as in a card battle (body.cb-on)
    // the game starts by zooming the map camera into the table; the glass waits until it lands (a demo stage may hold the zoom)
    _heCamTo(1, _heZoomFreeze === null ? undefined : _heZoomFreeze);
    const zooming = _heZoomFreeze === null || _heZoomFreeze < 1;
    root.classList.toggle("zooming", zooming);
    if (zooming && _heZoomFreeze === null) setTimeout(() => { if (heOpen) root.classList.remove("zooming"); }, HE_CAM.inMs + 60);
    heRender(); _heDrive();
    if (!_hePlateRaf && typeof requestAnimationFrame === "function") _hePlateRaf = requestAnimationFrame(_hePlateTick);
    return true;
}
function heClose() {
    clearTimeout(_heTimer); _heBar = null;
    if (_he && _he.seated) heCashOut();
    heOpen = false; _hePaused = false; _heZoomFreeze = null;
    // leaving zooms the same camera back out to the map; the glass goes at once, the overlay (and your place) stay till it lands
    const root = typeof document !== "undefined" && document.getElementById("heRoot");
    if (root) { root.classList.add("zooming"); root.textContent = ""; }
    if (_heCam.table && _heCamK() > 0.0001) {
        _heCam.closing = true; _heCamTo(0);
        if (!_hePlateRaf && typeof requestAnimationFrame === "function") _hePlateRaf = requestAnimationFrame(_hePlateTick);
        setTimeout(() => { if (_heCam.closing) _heCamDone(); }, HE_CAM.outMs + 120);   // (the view asks heCam() each frame and lands it sooner; this is the backstop with no view)
    } else _heCamDone();
}
function _heDrive() {
    clearTimeout(_heTimer);
    if (!heOpen || _hePaused || !_he || !_he.hand || _he.hand.over) return;
    const turn = _he.hand.turn;
    if (turn > 0) _heTimer = setTimeout(() => { if (!heOpen) return; heBotAct(turn); heRender(); _heDrive(); }, 1050);
}
function _heBarDraw(root) { const m = root.querySelector(".he-mark"); if (m) m.style.transform = "translateX(" + (heBarPos(_heBar, _heNow()) * 100).toFixed(2) + "%)"; }
function _heBarTap() {
    const B = _heBar; if (!B || B.hit !== null) return; heBarStop(B, _heNow()); heRender();
    clearTimeout(_heTimer); _heTimer = setTimeout(() => { if (!heOpen || _heBar !== B) return; _heBar = null; const r = heBarRaise(B.to, B.hit); _heSay = r.ok ? "" : r.why; heRender(); _heDrive(); }, HE_BAR.show);
}
function _heBarEl() {
    const B = _heBar, box = _heEl("div", "he-timing glass" + (B.hit === null ? "" : B.hit ? " hit" : " miss")), tr = _heEl("div", "he-track"), z = _heEl("div", "he-zone"), rail = _heEl("div", "he-mark");
    z.style.left = (B.c - B.w / 2) * 100 + "%"; z.style.width = B.w * 100 + "%"; rail.style.transform = "translateX(" + (B.hit === null ? heBarPos(B, _heNow()) : B.pos) * 100 + "%)"; rail.appendChild(_heEl("i"));
    box.appendChild(_heEl("div", "he-timing-head", B.hit === null ? "STOP IT ON THE GREEN" : B.hit ? "STEADY HANDS" : "YOU SLIPPED"));
    tr.appendChild(z); tr.appendChild(rail); box.appendChild(tr);
    box.appendChild(_heEl("div", "he-timing-foot", B.hit === null ? "TAP ANYWHERE · THE BETTER YOUR HAND, THE SMALLER THE GREEN" : B.hit ? "YOUR RAISE TO ◆" + B.to + " GOES IN" : "YOUR RAISE GOES IN, BUT ONE THAT WOULD HAVE FOLDED MAY STAY"));
    return box;
}
function _hePlayerAct(action, amount) {
    if (_heBar) return;
    if (action === "raise") { _heSay = ""; _heBar = heBarMake(amount, null, _heNow()); heRender(); return; }   // (every raise of yours: the bar first)
    const r = heAct(0, action, amount);
    _heSay = r.ok ? "" : r.why;
    heRender(); _heDrive();
}
function heRender() {
    const root = typeof document !== "undefined" && document.getElementById("heRoot");
    if (!root || !heOpen) return;
    const glassOff = typeof location !== "undefined" && /[?&]glass=off(&|$)/.test(location.search || "");
    let over = root.querySelector(".he-over");
    if (!over) { over = _heEl("div", "he-over"); root.appendChild(over); }
    over.textContent = "";
    root.classList.toggle("plain", glassOff);
    const h = _he.hand, me = _he.seats[0];
    // header
    const head = _heEl("div", "he-head glass");
    const tb = _heEl("div", "he-titlebox");
    tb.appendChild(_heEl("div", "he-title", "THE HOLD'EM TABLE"));
    tb.appendChild(_heEl("div", "he-sub", "TEXAS HOLD'EM · BLINDS ◆" + HE.sb + "/◆" + HE.bb + " · FIVE ROBOTS, FIVE TELLS"));
    head.appendChild(tb);
    if (h) head.appendChild(_heEl("div", "he-pot glass", h.over ? "WON ◆" + h.winners.reduce((n, w) => n + w.amount, 0) : "POT ◆" + hePot() + " · " + ["PRE-FLOP", "FLOP", "TURN", "RIVER"][h.street] + (h.currentBet ? " · BET ◆" + h.currentBet : "") + (h.board.length ? " · " + h.board.map(heCardLabel).join(" ") : "")));
    const purse = _heEl("div", "he-purse");
    purse.appendChild(_heEl("div", "", _he.demo ? "DEMO CHIPS" : "◆ " + (typeof shardCount === "number" ? shardCount : 0) + " SHARDS"));
    purse.appendChild(_heEl("div", "he-stack", _he.seated ? "STACK ◆" + me.stack : "NOT SEATED"));
    head.appendChild(purse);
    head.appendChild(_heBtn(_he.seated ? "CASH OUT + LEAVE" : "LEAVE", heClose, false, "ghost"));
    over.appendChild(head);
    // nameplates over the robots (their cards are on the felt in-world; a showdown hand is named on its plate)
    _he.seats.forEach((s, i) => {
        if (i === 0) return;
        const [x, y] = HE_SEAT_POS[i];
        const plate = _heEl("div", "he-plate glass" + (s.folded && h && !h.over ? " folded" : "") + (h && h.turn === i ? " turn" : "") + (h && h.winners.some(w => w.seat === i) ? " winner" : ""));
        plate.dataset.seat = i;
        plate.style.left = x + "%"; plate.style.top = y + "%";   // (tracked to the robot each frame: _hePlateTick; this is the no-view fallback)
        plate.style.setProperty("--c", s.bot.css);
        const nm = _heEl("div", "he-name", s.name + (_he.button === i && h ? "  Ⓓ" : ""));
        plate.appendChild(nm);
        plate.appendChild(_heEl("div", "he-pers", s.pers));
        plate.appendChild(_heEl("div", "he-plate-stack", "◆" + s.stack + (s.bet ? "  ·  BET ◆" + s.bet : "")));
        if (s.last) plate.appendChild(_heEl("div", "he-last", s.last));
        if (h && h.showdown && !s.folded && s.hole.length) plate.appendChild(_heEl("div", "he-made", heEval(s.hole.concat(h.board)).name));
        if (s.tell && h && !h.over) plate.appendChild(_heEl("div", "he-tell", s.tell));   // inside the plate: its cut corners clip anything hung below it
        over.appendChild(plate);
    });
    if (!h) { const centre = _heEl("div", "he-centre"); centre.appendChild(_heEl("div", "he-pot glass", "TAKE A SEAT — THE ROBOTS ARE WAITING")); over.appendChild(centre); }
    // caption
    const cap = _heSay || _he.caption;
    if (cap) over.appendChild(_heEl("div", "he-caption glass", cap));
    // player cards
    if (h && me.hole.length) {
        const mine = _heEl("div", "he-mine" + (_heBar ? " up" : "") + (me.folded && !h.over ? " folded" : ""));
        const cs = _heEl("div", "he-hole big");
        me.hole.forEach(c => cs.appendChild(_heCardEl(c, false, true)));
        mine.appendChild(cs);
        const made = h.board.length >= 3 ? heEval(me.hole.concat(h.board)).name : me.hole.map(heCardLabel).join("  ");
        if (!_heBar) mine.appendChild(_heEl("div", "he-mine-lab glass", "YOU" + (_he.button === 0 ? " Ⓓ" : "") + " · ◆" + me.stack + (me.bet ? " · BET ◆" + me.bet : "") + " · " + made + (me.last ? " · " + me.last : "")));
        over.appendChild(mine);
    }
    // the bar, over everything but the header: a tap anywhere stops it, on the way down (the finger's landing, not its lift)
    if (_heBar) { const c = _heEl("div", "he-catch"); c.addEventListener("pointerdown", e => { if (e.preventDefault) e.preventDefault(); _heBarTap(); }); c.appendChild(_heBarEl()); over.insertBefore(c, over.firstChild); return; }
    // controls / lobby / between hands
    const bar = _heEl("div", "he-bar glass");
    if (!_he.seated) {
        const have = _he.demo ? HE.buyIn : (typeof shardCount === "number" ? shardCount : 0);
        bar.appendChild(_heEl("div", "he-note", "BUY IN FOR ◆" + Math.min(HE.buyIn, have) + " — BLINDS ◆" + HE.sb + "/◆" + HE.bb + ", CASH OUT ANY TIME BETWEEN HANDS"));
        bar.appendChild(_heBtn("SIT DOWN · ◆" + Math.min(HE.buyIn, have), () => { const r = heBuyIn(); _heSay = r.ok ? "" : r.why; heRender(); }, have < HE.bb ? "NEED ◆" + HE.bb + " TO SIT" : false, "gold"));
    } else if (!h || h.over) {
        if (h && h.result) bar.appendChild(_heEl("div", "he-result", h.result));
        if (me.stack < HE.bb) {
            bar.appendChild(_heEl("div", "he-note", "YOUR STACK IS UNDER THE BIG BLIND — REBUY OR LEAVE"));
            const have = _he.demo ? HE.buyIn : (typeof shardCount === "number" ? shardCount : 0);
            bar.appendChild(_heBtn("REBUY ◆" + Math.min(HE.buyIn, have), () => { const r = heBuyIn(); _heSay = r.ok ? "" : r.why; heRender(); }, have < HE.bb ? "NEED ◆" + HE.bb : false, "gold"));
        } else bar.appendChild(_heBtn(h ? "NEXT HAND" : "DEAL ME IN", () => { _hePaused = false; const r = heStartHand(); _heSay = r.ok ? "" : r.why; heRender(); _heDrive(); }, false, "gold"));
        bar.appendChild(_heBtn("CASH OUT ◆" + me.stack, () => { heCashOut(); heRender(); }, false, "ghost"));
    } else if (h.turn === 0) {
        const L = heLegal(0);
        if (_heRaiseTo < L.minRaiseTo || _heRaiseTo > L.maxRaiseTo) _heRaiseTo = L.minRaiseTo;
        bar.appendChild(_heBtn("FOLD", () => _hePlayerAct("fold"), false, "danger"));
        bar.appendChild(_heBtn("CHECK", () => _hePlayerAct("check"), L.canCheck ? false : "◆" + L.toCall + " TO CALL FIRST"));
        bar.appendChild(_heBtn("CALL ◆" + L.toCall, () => _hePlayerAct("call"), L.canCheck ? "NOTHING TO CALL — CHECK IS FREE" : false, "gold"));
        const raiseBox = _heEl("div", "he-raise");
        const presets = [["MIN", L.minRaiseTo], ["2×", Math.min(L.maxRaiseTo, Math.max(L.minRaiseTo, h.currentBet * 2 || HE.bb * 2))],
            ["POT", Math.min(L.maxRaiseTo, Math.max(L.minRaiseTo, h.currentBet + hePot() + L.toCall))], ["ALL-IN", L.maxRaiseTo]];
        for (const [label, v] of presets) raiseBox.appendChild(_heBtn(label, () => { _heRaiseTo = v; heRender(); }, L.canRaise ? false : "NO ONE LEFT TO RAISE", "preset" + (_heRaiseTo === v ? " on" : "")));
        raiseBox.appendChild(_heBtn("−", () => { _heRaiseTo = Math.max(L.minRaiseTo, _heRaiseTo - HE.bb); heRender(); }, !L.canRaise || _heRaiseTo <= L.minRaiseTo ? "AT THE MINIMUM" : false, "step"));
        raiseBox.appendChild(_heEl("div", "he-raise-to", "◆" + _heRaiseTo));
        raiseBox.appendChild(_heBtn("+", () => { _heRaiseTo = Math.min(L.maxRaiseTo, _heRaiseTo + HE.bb); heRender(); }, !L.canRaise || _heRaiseTo >= L.maxRaiseTo ? "ALL-IN IS THE MOST" : false, "step"));
        raiseBox.appendChild(_heBtn((h.currentBet ? "RAISE TO ◆" : "BET ◆") + _heRaiseTo, () => _hePlayerAct("raise", _heRaiseTo), L.canRaise ? false : "NO ONE LEFT TO RAISE", "gold"));
        bar.appendChild(raiseBox);
    } else {
        bar.appendChild(_heEl("div", "he-note", me.folded ? "YOU FOLDED — WATCHING THE ROBOTS PLAY IT OUT" : "WAITING ON " + _he.seats[h.turn].name + "…"));
        if (!me.folded) bar.appendChild(_heBtn("FOLD + LEAVE", heClose, false, "ghost"));
    }
    over.appendChild(bar);
}
function _heStyle() {
    if (document.getElementById("heStyle")) return;
    const st = document.createElement("style"); st.id = "heStyle";
    st.textContent = `
#heRoot { display: none; position: fixed; inset: 0; z-index: 60; overflow: hidden; font-family: var(--neo-font, sans-serif); color: #fff; background: transparent; }
#heRoot.open { display: block; }
body.he-on :is(#squadBar, #mixTool, #coreHud, #btnPack, #kitCards, #topToggles, #squadFly, #zoneLine, #topHud) { visibility: hidden !important; }
#heRoot .he-over { position: absolute; inset: 0; pointer-events: none; transition: opacity 0.7s ease; }
#heRoot.zooming .he-over { opacity: 0; }
#heRoot .he-over button { pointer-events: auto; }
#heRoot .glass { background: linear-gradient(155deg, rgba(190,225,255,0.17), rgba(10,18,38,0.48) 55%, rgba(6,10,24,0.64));
  border: 1px solid rgba(170,220,255,0.45); border-radius: 14px; box-shadow: 0 10px 28px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.4);
  backdrop-filter: blur(11px) saturate(1.35); -webkit-backdrop-filter: blur(11px) saturate(1.35); }
#heRoot.plain .glass { backdrop-filter: none; -webkit-backdrop-filter: none; background: rgba(8,16,34,0.92); }
#heRoot .he-head { position: absolute; top: 10px; left: 12px; right: 12px; display: flex; align-items: center; gap: 14px; padding: 6px 13px; clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px); }   /* compact, blackjack's in-world header (build qy): the casino shows over it, not behind a slab */
#heRoot .he-titlebox { flex: 1 1 auto; min-width: 0; }
#heRoot .he-title { font-size: 21px; font-style: italic; font-weight: 900; letter-spacing: 0.04em; color: #ffcf3a; text-shadow: 0 0 14px rgba(255,154,0,0.8); }
#heRoot .he-titlebox { flex: 0 0 auto; } #heRoot .he-sub { white-space: nowrap; font-size: 10px; font-weight: 800; letter-spacing: 0.09em; color: #b9e6c8; }
#heRoot .he-purse { text-align: right; font-weight: 900; font-size: 15px; } #heRoot .he-stack { font-size: 12px; color: #ffcf3a; letter-spacing: 0.05em; }
#heRoot .he-plate { --c: #fff; position: absolute; transform: translate(-50%,-118%); width: 104px; box-sizing: border-box; padding: 5px 7px 6px; text-align: center;
  border-top: 3px solid var(--c); clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px); transition: box-shadow 0.25s, opacity 0.25s; }   /* smaller, cut corners, glassier: the qz plates read as big square mock cards (the owner, 2026-12-24) */
#heRoot .he-plate.turn { box-shadow: 0 0 0 2px #ffcf3a, 0 0 26px rgba(255,207,58,0.75), 0 10px 28px rgba(0,0,0,0.55); }
#heRoot .he-plate.winner { box-shadow: 0 0 0 2px #2affd5, 0 0 30px rgba(42,255,213,0.8); }
#heRoot .he-plate.folded { opacity: 0.58; } #heRoot .he-mine.folded { opacity: 0.42; }
#heRoot .he-name { font-size: 14px; font-weight: 900; font-style: italic; color: var(--c); letter-spacing: 0.04em; }
#heRoot .he-pers { font-size: 9px; font-weight: 900; letter-spacing: 0.14em; color: #cfe3ff; }
#heRoot .he-plate-stack { font-size: 12px; font-weight: 900; margin-top: 2px; }
#heRoot .he-last { font-size: 10px; font-weight: 900; color: #ffcf3a; letter-spacing: 0.05em; margin-top: 2px; }
#heRoot .he-made { font-size: 11px; font-weight: 900; color: #2affd5; letter-spacing: 0.05em; margin-top: 3px; }
#heRoot .he-tell { margin: 4px -5px 0; white-space: nowrap; background: rgba(255, 233, 168, 0.92); color: #3a2c00; font-size: 9px; font-weight: 800; padding: 2px 5px; border-radius: 999px; }
@keyframes hePop { from { transform: translateX(-50%) scale(0.7); opacity: 0; } }
#heRoot .he-hole { display: flex; gap: 5px; justify-content: center; margin-top: 6px; }
#heRoot .he-card { --c: #ccc; width: 40px; height: 56px; border-radius: 6px; border: 2px solid var(--c); box-sizing: border-box;
  background: linear-gradient(160deg, #16224a, #05070f 70%); box-shadow: 0 0 10px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.25);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; animation: heFlip 0.45s ease-out; }
#heRoot .he-card b { font-size: 21px; font-weight: 900; font-style: italic; line-height: 1; }
#heRoot .he-card i { font-style: normal; font-size: 8px; font-weight: 900; letter-spacing: 0.08em; color: var(--c); }
#heRoot .he-card.big { width: 62px; height: 88px; border-width: 3px; border-radius: 8px; }
#heRoot .he-card.big b { font-size: 34px; } #heRoot .he-card.big i { font-size: 10px; }
#heRoot .he-card.back { border-color: #ffcf3a; background: repeating-linear-gradient(45deg, #4a0d2a 0 7px, #6e1238 7px 14px); }
#heRoot .he-card.back b { color: #ffcf3a; font-size: 18px; }
#heRoot .he-card.slot { border-color: rgba(255,255,255,0.18); background: rgba(255,255,255,0.05); box-shadow: none; animation: none; }
@keyframes heFlip { from { transform: rotateY(90deg) translateY(-14px); opacity: 0; } }
#heRoot .he-centre { position: absolute; left: 50%; top: 15%; transform: translate(-50%,-50%); display: flex; flex-direction: column; align-items: center; gap: 10px; }
#heRoot .he-pot { font-size: 14px; white-space: nowrap; font-weight: 900; font-style: italic; letter-spacing: 0.05em; color: #ffe9a8; padding: 5px 15px; border-radius: 999px; }
#heRoot .he-caption { position: absolute; left: 50%; bottom: 212px; transform: translateX(-50%); max-width: 82%; text-align: center;
  font-size: 16px; font-weight: 900; letter-spacing: 0.03em; padding: 7px 20px; border-radius: 999px; color: #eaf6ff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#heRoot .he-mine { position: absolute; left: 50%; bottom: 86px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 5px; }
#heRoot .he-mine-lab { font-size: 13px; font-weight: 900; letter-spacing: 0.05em; padding: 4px 14px; border-radius: 999px; color: #ffe9a8; white-space: nowrap; }
#heRoot .he-bar { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: max-content; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center;
  max-width: 96%; padding: 8px 14px; }
#heRoot .he-note { font-size: 14px; font-weight: 900; letter-spacing: 0.05em; color: #d8f5e0; }
#heRoot .he-result { font-size: 19px; font-weight: 900; font-style: italic; color: #ffcf3a; text-shadow: 0 0 12px rgba(255,154,0,0.7); }
#heRoot .he-btn { min-height: 45px; padding: 0 15px; font: italic 900 16px var(--neo-font, sans-serif); letter-spacing: 0.03em; color: #eaf6ff;
  background: linear-gradient(160deg, rgba(120,180,255,0.35), rgba(16,28,58,0.85)); border: 1px solid rgba(170,220,255,0.55); border-radius: 10px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.4); cursor: pointer; touch-action: manipulation; }
#heRoot .he-btn.gold { background: linear-gradient(160deg, #ffe27a, #f5a623); color: #231300; border-color: #fff0b8; }
#heRoot .he-btn.danger { background: linear-gradient(160deg, rgba(255,110,90,0.5), rgba(90,16,16,0.9)); border-color: rgba(255,150,130,0.6); }
#heRoot .he-btn.ghost { min-height: 42px; font-size: 14px; }
#heRoot .he-btn:disabled { opacity: 0.34; cursor: default; }
#heRoot .he-mine.up { bottom: 128px; }
#heRoot .he-catch { position: absolute; inset: 0; pointer-events: auto; touch-action: none; }
#heRoot .he-timing { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(720px, 92vw); box-sizing: border-box; padding: 11px 22px 12px; text-align: center; clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px); }
#heRoot .he-timing-head { font-size: 19px; font-style: italic; font-weight: 900; letter-spacing: 0.05em; color: #fff; } #heRoot .he-timing.hit .he-timing-head { color: #2affd5; } #heRoot .he-timing.miss .he-timing-head { color: #ff7a66; }
#heRoot .he-timing-foot { font-size: 11px; font-weight: 800; letter-spacing: 0.07em; color: #cfe2f4; }
#heRoot .he-track { position: relative; height: 34px; margin: 8px 0 9px; background: rgba(4,8,18,0.85); border: 1px solid rgba(170,220,255,0.5); overflow: hidden; }
#heRoot .he-zone { position: absolute; top: 0; bottom: 0; background: linear-gradient(180deg, #5dffb0, #0fa866); box-shadow: 0 0 18px rgba(60,255,170,0.8); } #heRoot .he-timing.miss .he-zone { opacity: 0.45; }
#heRoot .he-mark { position: absolute; inset: 0; will-change: transform; } #heRoot .he-mark i { position: absolute; left: -3px; top: -2px; bottom: -2px; width: 6px; background: #fff; box-shadow: 0 0 10px #fff; } #heRoot .he-timing.miss .he-mark i { background: #ff5a44; }
#heRoot .he-raise { display: flex; align-items: center; gap: 6px; padding-left: 10px; border-left: 1px solid rgba(170,220,255,0.35); }
#heRoot .he-btn.preset, #heRoot .he-btn.step { min-height: 42px; padding: 0 10px; font-size: 13px; }
#heRoot .he-btn.preset.on { background: linear-gradient(160deg, #2affd5, #0e8a74); color: #03231c; }
#heRoot .he-raise-to { min-width: 62px; text-align: center; font-size: 19px; font-weight: 900; color: #ffe9a8; }`;
    document.head.appendChild(st);
}

// ── a seeded demo at the real casino table for screenshots (?holdem=map|zoom|table|flop|showdown): you are put beside the table on the map
// (map: standing there, the PLAY HOLD'EM prompt up; zoom: mid-zoom, robots showing up; the rest: in on the table), demo chips only, no shards
// touched, the bots held still. It waits for the game and its 3D view, as the pictures are of the actual game. ──
function _heDemoPlace(kind) {
    const t = _heTableSpot(null);
    if (typeof facilityBlackoutSet === "function") facilityBlackoutSet(false);
    if (typeof gameState !== "undefined" && gameState) gameState.running = true;
    try { if (_fp && _fp.tut && _fp.tut.script) { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } } catch (e) { /* no tutorial state */ }
    if (typeof classPickerOpen !== "undefined") classPickerOpen = false;
    player.x = player.targetX = player.visualX = t.x - 2.2;
    player.y = player.targetY = player.visualY = t.y + 2.2;
    player.fpPath = null;
    // seated stages: your followers wait behind you, south out of the table's frame; on the map they stand with you
    if (typeof followers !== "undefined" && followers) followers.forEach((f, i) => { f.x = t.x - 3.4 + i * 1.1; f.y = t.y + (kind === "map" ? 3.6 : 7.5); f.returningToCrystal = false; f._fpPath = null; f._fpGoalAt = null; });
    if (typeof _fp !== "undefined" && _fp) _fp.zoneRoom = "sd_nw_gallery";
    return t;
}
function _heDemoDeck(popOrder) {
    const used = new Set(popOrder.map(c => c.r + c.s)), rest = [];
    for (const s of HE.suits) for (let r = 2; r <= 14; r++) if (!used.has(r + s)) rest.push({ r, s });
    return rest.concat(popOrder.slice().reverse());
}
function heDemoStage(kind) {
    _he = heNewTable(); _he.demo = true;
    _heDemoPlace(kind);
    if (kind === "map") return true;   // standing at the table on the map, before the zoom
    _heZoomFreeze = kind === "zoom" ? 0.58 : 1;
    if (!heOpenTable(true)) return false;
    heBuyIn(HE.buyIn);
    const C = (r, s) => ({ r, s });
    if (kind === "showdown") {
        // you: A K of fire; the board completes the straight flush; everyone calls it down
        const pop = [C(14, "fire"), C(13, "fire"), C(9, "ice"), C(4, "flux"), C(8, "electric"), C(3, "ice"),
            C(7, "flux"), C(2, "electric"), C(6, "ice"), C(5, "flux"), C(10, "electric"), C(4, "ice"),
            C(12, "fire"), C(11, "fire"), C(10, "fire"), C(2, "ice"), C(3, "flux")];
        heStartHand(null, _heDemoDeck(pop));
        let guard = 0;
        while (!_he.hand.over && guard++ < 80) { const t = _he.hand.turn; if (t < 0) break; const L = heLegal(t);
            if (t === 5 && _he.hand.street === 0 && _he.hand.currentBet === HE.bb) heAct(t, "raise", 60);
            else heAct(t, L.canCheck ? "check" : "call"); }
        _hePaused = true;
    } else if (kind === "flop") {
        const pop = [C(12, "flux"), C(12, "ice"), C(14, "electric"), C(9, "electric"), C(11, "fire"), C(8, "fire"),
            C(13, "ice"), C(6, "flux"), C(10, "flux"), C(10, "ice"), C(7, "electric"), C(5, "electric"),
            C(12, "fire"), C(7, "ice"), C(2, "flux"), C(3, "electric"), C(9, "flux")];
        heStartHand(null, _heDemoDeck(pop));
        const act = (i, a, amt) => { if (_he.hand.turn === i) heAct(i, a, amt); };
        act(3, "raise", 40); act(4, "call"); act(5, "fold"); act(0, "call"); act(1, "call"); act(2, "fold");
        act(1, "raise", 60); act(3, "call"); act(4, "fold");
        _he.seats[3].tell = _he.seats[3].bot.tell;
        _heLog(_he.seats[3].name + " calls ◆60 — " + _he.seats[3].bot.tell);
        _hePaused = true;
    } else {
        let seed = 424242; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        heStartHand(rnd);
        _hePaused = true;
    }
    heRender();
    return true;
}
try {
    if (typeof window !== "undefined" && window.addEventListener) {
        window.addEventListener("keydown", e => { if (e && e.key === "Escape" && heOpen) heClose(); else if (e && _heBar && heOpen && (e.key === " " || e.key === "Enter")) { e.preventDefault(); _heBarTap(); } });
        const m = typeof location !== "undefined" && /[?&]holdem=(map|zoom|table|flop|showdown)\b/.exec(location.search || "");
        if (m) window.addEventListener("load", () => { let n = 0; const wait = () => {
            const ready = typeof _fp !== "undefined" && _fp && _fp.F && typeof player !== "undefined" && player
                && (typeof VIEW3D === "undefined" || !VIEW3D.on || VIEW3D.state === "ready" || VIEW3D.state === "failed")
                && (typeof STARTUP === "undefined" || STARTUP.state === "done" || STARTUP.state === "failed");
            if (ready || n++ > 300) heDemoStage(m[1]); else setTimeout(wait, 100);
        }; setTimeout(wait, 300); });
    }
} catch (e) { /* no page */ }
