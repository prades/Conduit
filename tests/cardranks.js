// THE CARD RANKINGS (the owner, 2026-12-29: "a mathematical-based simulation of the battles and a readout stat list of all the cards, playable cards, and we should rank them and update the pricing on them"; docs/CARD-MARKET.md
// §2e): the starting ratings (js/cardratings.js) and the page (cardranks.html) are what tools/cardranks.js makes of design/card-ranking.json today; the market starts each tactic card there; an older save keeps what it earned.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const M = require('../tools/cardranks.js'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const J = s => JSON.parse(vm.runInContext('JSON.stringify(' + s + ')', context)), G = await M.game(), R = JSON.parse(rd('design/card-ranking.json'));
    console.log('\nTHE CARD RANKINGS');
    check('js/cardratings.js and cardranks.html are up to date (else: node tools/cardranks.js)', () => { ok(rd('js/cardratings.js') === M.ratings(G), 'js/cardratings.js is stale'); ok(rd('cardranks.html') === M.page(G), 'cardranks.html is stale'); });
    check('every tactic card but the class cards is in it, once, and nothing else is; a class card starts at 1000, its price its own (the owner, 2026-12-29: "Class cards don\'t get the treatment")', () => { const ids = J('tacticIds().filter(id => tacticIs(id) && !tacticClassCard(id))').sort(), L = J('Object.keys(CARD_RATING_START)').sort(); same(J('tacticIds().filter(id => tacticIs(id) && tacticClassCard(id) && (marketRating("tactic:" + id) !== 1000 || shopValue("tactic:" + id) !== shopBaseValue("tactic:" + id)))'), [], 'a class card repriced'); ok(!/FOCUS<|HEAVY BLOW</.test(rd('cardranks.html')), 'a class card on the page'); same(ids.filter(id => L.indexOf(id) < 0), [], 'not ranked: measure it (tools/card-sim.js, SIM_ONLY)'); same(L.filter(id => ids.indexOf(id) < 0), [], 'ranked, not in the game'); same(L.length, new Set(L).size, 'twice'); });
    check('a rating is within its floor and its top, the average card at 1000', () => { const v = J('Object.values(CARD_RATING_START)'); ok(v.every(x => x >= 500 && x <= 1600), 'in bounds'); const m = v.reduce((a, b) => a + b, 0) / v.length; ok(Math.abs(m - 1000) < 40, 'the average is ' + Math.round(m)); });
    check('the market starts a card there and prices it from it, half to double; a form, a wiped rating and a card not in the table start at 1000', () => {
        const r = J(`(function(){ marketReset(); const L = Object.keys(CARD_RATING_START).sort((a, b) => CARD_RATING_START[b] - CARD_RATING_START[a]), t = L[0], b = L[L.length - 1], k = x => 'tactic:' + x; const o = { at: [t, b].map(x => marketRating(k(x)) - CARD_RATING_START[x]), rated: marketRated(k(t)), other: [marketRating('form:x'), marketRating('tactic:no_such'), marketRating('atk:x:basic')] };
            o.price = L.filter(id => shopBaseValue(k(id)) > 0).filter(id => shopValue(k(id)) !== Math.max(Math.round(shopBaseValue(k(id)) * 0.5), Math.min(shopBaseValue(k(id)) * 2, Math.round(shopBaseValue(k(id)) * CARD_RATING_START[id] / 1000)))); return o; })()`);
        same(r.at, [0, 0], 'the start'); same(r.other, [1000, 1000, 1000], 'the others'); same(r.price, [], 'a price that is not its rating\'s');
    });
    check("TODAY'S MOVERS measures from the price a card starts at: nothing is on the board until a battle moves a price, then that card is", () => { const r = J(`(function(){ const o = {}; _mk.r = {}; o.none = cardShopMovers(5).length; const k = shopSinglesKeys().find(x => x.indexOf('tactic:') === 0 && marketStart(x) !== 1000 && marketStart(x) < 1300); o.usual = shopUsualValue(k) === shopValue(k); _mk.r[k] = marketStart(k) + 200; const M = cardShopMovers(5); o.one = M.length === 1 && M[0].key === k && M[0].d > 0; _mk.r = {}; return o; })()`); same(r, { none: 0, usual: true, one: true }, 'the movers'); });
    check('a save from before (v 1) keeps what your battles moved a card by, from the new start; one from now on comes back as it was', () => {
        const r = J(`(function(){ const id = Object.keys(CARD_RATING_START).sort((a, b) => CARD_RATING_START[b] - CARD_RATING_START[a])[0], k = 'tactic:' + id, s = CARD_RATING_START[id]; marketSaveApply({ v: 1, r: { [k]: 1020, 'form:a': 990 }, rec: {}, log: [], n: 1 }); const o = [marketRating(k) - s, marketRating('form:a')]; const d = JSON.parse(JSON.stringify(marketSaveCollect())); marketReset(); marketSaveApply(d); o.push(marketRating(k) - s, d.v); marketReset(); return o; })()`);
        same(r, [20, 990, 20, 2], 'an old save');
    });
    check('the page says what the simulation cannot see', () => { const p = rd('cardranks.html'); ok(/No combos/.test(p) && /PRELIMINARY/.test(p), 'no combos'); });
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
