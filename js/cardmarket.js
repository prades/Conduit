// ─────────────────────────────────────────────────────────
//  THE CARD MARKET: prices moved by how well cards do in the card battles (docs/CARD-MARKET.md)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-06: "every time a battle takes place, if a certain card is used and the battle is won, then that card gets a bump. And the same way, other way around"; "an open stock market in
// the game, where the cards trade for more if they are effective". The agent's draft, approved ("Build as drafted"), with RUN counting for nothing ("Doesn't count"). Built here:
//   RATINGS    as in chess (Elo): everyone starts at 1000. Rated: each card USED in a battle (a tactic card by its deck key, "tactic:<id>"; a follower's attack card, "atk:<form>:basic",
//              "atk:<form>:move:<move id>", "atk:<form>:ult"), each follower FORM ("form:<evolved id>"; one not evolved, "form:base:<element>:<role>"), each CUBE CLASS ("class:<id>") and each
//              Circuit ROBOT ("robot:<id>"). BY FORM (the owner, 2026-12-11: "The card market rates by form"): a robot's forms are rated as yours are, by the same keys, so a battle against a robot's
//              QUILLSTONE counts against "form:quillstone". (The WILD CREATURE KINDS, "wild:<species>:<class>", went with the creatures; a save's are read past: marketSaveApply.)
//   USED       the tactic cards played and the attack cards played (basic, second, Ultimate) by your side; not energy cards, not worn equip cards; a card used several times in a battle counts once
//              (js/cardbattle.js tells marketUse; a tactic card taken back is taken off again).
//   A BATTLE   ends WON (every enemy down: S 1), LOST (your squad down: S 0) or RUN (nothing moves; logged). Your side = the mean of the squad's forms' ratings and the cube's class's; theirs =
//              the mean of the forms it sent out and its robot's (a battle with no robot: its forms alone), as yours is your forms and your class (the agent's, provisional).
//              E = 1 / (1 + 10^((theirs - yours) / 400)). Every rating on your side (each form, the class) and every card used moves by K × (S − E); theirs (each of its forms, the robot) by the
//              opposite. A form on both sides (your QUILLSTONE against theirs) moves as yours only.
//   THE PRICE  a card's price of the day = its base value (js/cards.js shopBaseValue) × rating / 1000, rounded, held between half and double the base. Only a card that is used moves: the tactic
//              cards (equip and energy cards are never used, so stay at base). A sale pays EQUIP_MARKET.sell of the day's price.
//   KEPT       in the save (js/facilitysave.js, its `market` block): the ratings, the records (wins and losses), the prices you last saw in the shop, and a log of the last LOG battles (who, the
//              cards used, the result, the ratings before and after), for a shared market one day. NEW GAME starts it again. Anything odd in a save reads as 1000.
//   THE START  (the owner, 2026-12-29: "a mathematical-based simulation of the battles [...] rank them and update the pricing on them"; docs/CARD-MARKET.md §2e) a tactic card starts where thousands of
//              battles played by the computer put it (js/cardratings.js, made by tools/cardranks.js), not at 1000; everything else, and a card not in the table, at 1000. The battles really played move it from there.
// Only the card battles move it (js/cardbattle.js cardBattleEnd): the real-time fights never do. Not in the test chamber nor on the website's background (nothing kept there).
// The robots play no cards yet (docs/FACILITY-CIRCUIT.md §4, stage C): when they do, their cards are rated too.
const CARD_MARKET = {
    start: 1000,      // every rating's start
    k: 10,            // K: how far one battle moves a rating (THE AGENT'S, PROVISIONAL, docs/CARD-MARKET.md §2: an even battle moves 5 points, "slower")
    scale: 400,       // the chess scale: 400 points apart, the stronger side is expected to win ten to one
    low: 0.5, high: 2,  // a price is held between half and double its base value (the agent's, provisional)
    log: 200,         // the battles kept in the log (the last ones)
    most: 100000,     // a rating from a save outside 0 to this is not believed (read as the start)
};
let _mk = { r: {}, rec: {}, log: [], seen: null, used: null, n: 0 };
function marketReset() { _mk = { r: {}, rec: {}, log: [], seen: null, used: null, n: 0 }; }
function _mkOk(v) { return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= CARD_MARKET.most; }
function marketStart(key) { const v = typeof CARD_RATING_START === "object" && typeof key === "string" && key.indexOf("tactic:") === 0 && Object.prototype.hasOwnProperty.call(CARD_RATING_START, key.slice(7)) ? CARD_RATING_START[key.slice(7)] : null; return _mkOk(v) ? v : CARD_MARKET.start; }
function marketRating(key) { const v = _mk.r[key]; return _mkOk(v) ? v : marketStart(key); }
function marketRecord(key) { const o = _mk.rec[key]; return { w: o && o.w > 0 ? o.w | 0 : 0, l: o && o.l > 0 ? o.l | 0 : 0 }; }
function marketRated(key) { return _mkOk(_mk.r[key]); }
// the sums (pure): the expected result, and how far a rating moves
function marketExpected(yours, theirs) { return 1 / (1 + Math.pow(10, (theirs - yours) / CARD_MARKET.scale)); }
function marketDelta(S, E) { return CARD_MARKET.k * (S - E); }
function _mkRound(v) { return Math.round(v * 100) / 100; }
function _mkMean(keys) { if (!keys.length) return CARD_MARKET.start; let s = 0; for (const k of keys) s += marketRating(k); return s / keys.length; }

// ── THE KEYS ──
function marketFormKey(f) { if (!f) return null; if (f.evolved) return "form:" + f.evolved; return "form:base:" + (f.element || "none") + ":" + (f.role === "hybrid" ? "brawler" : f.role || "brawler"); }
function marketAttackKey(f, kind, id) { const fk = marketFormKey(f); if (!fk || (kind !== "basic" && kind !== "move" && kind !== "ult")) return null; return "atk:" + fk.slice(5) + ":" + (kind === "move" ? "move:" + id : kind); }
function marketTacticKey(id) { return id && id !== "shuffle" ? (typeof deckKeyTactic === "function" ? deckKeyTactic(id) : "tactic:" + id) : null; }
function marketClassKey(cls) { return cls ? "class:" + cls : null; }
function marketRobotKey(id) { return id ? "robot:" + id : null; }

// ── A BATTLE: what was used ──
function marketBattleBegin() { _mk.used = new Map(); }
function marketUse(key, n) {   // a card used (n 1), or taken back (n −1)
    if (!key || !_mk.used) return; const c = (_mk.used.get(key) || 0) + (n === undefined ? 1 : n);
    if (c > 0) _mk.used.set(key, c); else _mk.used.delete(key);
}
function marketUsed() { return _mk.used ? [..._mk.used.keys()] : []; }
function _mkMove(key, d, S) {
    _mk.r[key] = _mkRound(marketRating(key) + d);
    const o = marketRecord(key); if (S === 1) o.w++; else if (S === 0) o.l++; _mk.rec[key] = o;
}
// THE BATTLE'S END. b: { result: "win" | "loss" | "run", forms: [keys], cls: key or null, robot: key or null, foes: [their forms' keys], cards: [keys] }. Returns the log's entry (null: nothing to rate).
function marketBattleEnd(b) {
    _mk.used = null; if (!b || ["win", "loss", "run"].indexOf(b.result) < 0) return null;
    const uniq = a => [...new Set((a || []).filter(k => typeof k === "string" && k))];
    const mine = uniq((b.forms || []).concat(b.cls ? [b.cls] : [])), foes = uniq(b.foes), theirs = uniq(foes.concat(b.robot ? [b.robot] : [])), cards = uniq(b.cards);
    if (!mine.length && !cards.length) return null;
    const yours = _mkMean(mine), them = _mkMean(theirs), all = uniq(mine.concat(cards, theirs)), before = {};
    for (const k of all) before[k] = marketRating(k);
    const e = { n: ++_mk.n, t: Date.now ? Date.now() : 0, result: b.result, forms: mine.filter(k => k !== b.cls), cls: b.cls || null, robot: b.robot || null, foes, cards, yours: _mkRound(yours), theirs: _mkRound(them), before, after: before };
    if (b.result !== "run") {
        const S = b.result === "win" ? 1 : 0, E = marketExpected(yours, them), d = marketDelta(S, E);
        for (const k of uniq(mine.concat(cards))) _mkMove(k, d, S);
        for (const k of theirs) if (mine.indexOf(k) < 0 && cards.indexOf(k) < 0) _mkMove(k, -d, 1 - S);
        e.e = _mkRound(E); e.d = _mkRound(d); e.after = {}; for (const k of all) e.after[k] = marketRating(k);
    }
    _mk.log.push(e); if (_mk.log.length > CARD_MARKET.log) _mk.log.splice(0, _mk.log.length - CARD_MARKET.log);
    return e;
}
function marketLog() { return _mk.log.slice(); }

// ── THE PRICE OF THE DAY (js/cards.js shopValue asks it) ──
function marketPrice(key, base) { return marketPriceAt(marketRating(key), base); }
function marketPriceAt(rating, base) {
    if (!(base > 0)) return 0;
    const p = Math.round(base * rating / CARD_MARKET.start);
    return Math.max(Math.round(base * CARD_MARKET.low), Math.min(Math.round(base * CARD_MARKET.high), p));
}
// THE ARROW: the price you saw when you last left the shop; 1 (up), −1 (down) or 0
function marketSeenPrice(key) { const v = _mk.seen && _mk.seen[key]; return v > 0 ? v : 0; }
function marketArrow(key, now) { const was = marketSeenPrice(key); return !was || !(now > 0) || now === was ? 0 : now > was ? 1 : -1; }
function marketShopSeen(keys) {   // the shop closed: the prices seen, kept for the next visit
    if (!Array.isArray(keys) || typeof shopValue !== "function") return 0; const o = {}; let n = 0;
    for (const k of keys) { const v = shopValue(k); if (v > 0) { o[k] = v; n++; } }
    _mk.seen = o; return n;
}
// the cards whose price can move (the tactic cards a run can own)
function marketPricedKeys() { return typeof tacticIds === "function" ? tacticIds().filter(id => (typeof tacticIs !== "function" || tacticIs(id)) && tacticFound(id)).map(marketTacticKey).filter(Boolean) : []; }
// a short line for a rating and its record ("RATED 1012 · 3-1")
function marketLine(key) { const r = marketRecord(key); return "RATED " + Math.round(marketRating(key)) + " · " + r.w + "-" + r.l; }

// ── THE SAVE (js/facilitysave.js, its `market` block; NEW GAME throws the save away, so the market starts again) ──
function marketSaveCollect() { return { v: 2, r: Object.assign({}, _mk.r), rec: JSON.parse(JSON.stringify(_mk.rec)), log: _mk.log.slice(-CARD_MARKET.log), seen: _mk.seen ? Object.assign({}, _mk.seen) : null, n: _mk.n }; }
function marketSaveApply(o) {   // anything odd is read past: a rating not a number is the start
    marketReset(); if (!o || typeof o !== "object" || (o.v !== 1 && o.v !== 2)) return false;
    const plain = x => !!x && typeof x === "object" && !Array.isArray(x);
    const gone = k => /^wild:/.test(k);   // (the wild creatures' kinds, rated till the creatures went on 2026-12-11: read past)
    if (plain(o.r)) for (const k in o.r) if (typeof k === "string" && !gone(k) && _mkOk(o.r[k])) _mk.r[k] = o.v === 1 ? Math.max(0, _mkRound(o.r[k] + marketStart(k) - CARD_MARKET.start)) : o.r[k];   // (v 1: from before the tested starts: what your battles moved it by, kept, from the new start)
    if (plain(o.rec)) for (const k in o.rec) { const q = o.rec[k]; if (!plain(q) || gone(k)) continue; const w = Number.isInteger(q.w) && q.w > 0 ? q.w : 0, l = Number.isInteger(q.l) && q.l > 0 ? q.l : 0; if (w || l) _mk.rec[k] = { w, l }; }
    if (Array.isArray(o.log)) _mk.log = o.log.filter(plain).slice(-CARD_MARKET.log);
    if (plain(o.seen)) { _mk.seen = {}; for (const k in o.seen) if (o.seen[k] > 0 && Number.isFinite(o.seen[k])) _mk.seen[k] = o.seen[k]; }
    _mk.n = Number.isInteger(o.n) && o.n > 0 ? o.n : _mk.log.length;
    return true;
}
