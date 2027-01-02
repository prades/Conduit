// NO REFUNDS, THE VENDING MACHINE THAT BUYS YOUR CARDS (js/norefunds.js, view3d/norefundsbody.js, design/props/models/norefunds.js; docs/FACILITY-CIRCUIT.md §0). ASKED (the owner, interviewed in question
// boxes, 2026-12-28; then "NO REFUNDS: build him now"): he stands in Southwest Storage; buys tactic cards only, any of them, for shards, at the card market's price exaggerated; a card sold is gone for good; RE-FRESH
// cans at ◆70, four cards and two energy, a flavour an element, no sure good card, SOLD OUT till the element is found; his own cans' cards back at a loss; shaken as long as you dare, then the tab; dead and
// dark till you walk past; cheers, drinks, thirsty.
// Checked: the machine on the map, drawn, in reach; the price against the market, hot, cold and level; a sale, and the decks it comes out of; that no pack or can can be bought to be sold to him; the cans' odds, lean
// and stock; the save, and a spoilt one; his light and moods as you come and go; the sheet itself, played by its buttons in a real browser at both ways up of an iPad; his light's body made with three.js itself.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext('for (const k in CARD_RATING_START) delete CARD_RATING_START[k]', ctx); } catch (e) {}   // (every card from 1000 here: the tested starts are tests/cardranks.js)
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;
        globalThis.__at = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__tick = n => { for (let i = 0; i < n; i++) { frame++; norefundsTick(); } };
        globalThis.__fresh = () => { norefundsApply(null); marketReset(); for (const id of tacticIds()) tacticAdd(id, -999); decks.length = 0; decks.push({ name: 'ONE', cards: {} }, { name: 'TWO', cards: {} }); shardCount = 0; };
        globalThis.__R = (id, v) => { _mk.r['tactic:' + id] = v; };
        globalThis.__of = r => tacticIds().filter(id => tacticFound(id) && !tacticBanned(id) && !tacticD8(id) && tacticRarity(id) === r);`);
    if (!J(`typeof norefundsSell === 'function' && !!_fp && !!_fp.F`)) { console.log('  FAIL the harness'); process.exit(1); }

    group('THE MACHINE');
    check('it stands in Southwest Storage against the north wall, a crate beside it, drawn from its own model; you can walk up to it, past Brak, and it is a station for anyone', () => {
        const r = J(`(function(){ const F = _fp.F, s = F.solids.find(q => q.id === 'sd_norefunds'), c = F.solids.find(q => q.id === 'sd_norefunds_crate'), st = _fp.stations.find(q => q.kind === 'no_refunds'), b = circuitRobots().find(q => q.id === 'brak');
            const p = facilityPath(b.x + 1.5, b.y, (s.bb[0] + s.bb[2]) / 2, s.bb[3] + 1), e = p && p[p.length - 1]; return { room: s && s.room, kind: s && s.kind, fam: PS_FAMILY[s.kind], cell: !!PROP_ATLAS.norefunds.cells.refresh_machine, crate: !!c, st: st && st.room, cls: STATION_KINDS.no_refunds.classes, name: STATION_KINDS.no_refunds.name, way: !!e && Math.hypot(e[0] - (s.bb[0] + s.bb[2]) / 2, e[1] - s.bb[3] - 1) < 1.2 }; })()`);
        same(r, { room: 'sd_sw_storage', kind: 'refresh_machine', fam: 'norefunds', cell: true, crate: true, st: 'sd_sw_storage', cls: null, name: 'NO REFUNDS', way: true }, 'the machine');
    });
    check('GROUND\'s buried spot in that room is still free floor', () => {
        const r = J(`(function(){ const t = [-232, 293]; return !_fp.F.solids.some(s => /^sd_norefunds/.test(s.id) && t[0] > s.bb[0] - 0.4 && t[0] < s.bb[2] + 0.4 && t[1] > s.bb[1] - 0.4 && t[1] < s.bb[3] + 0.4); })()`); ok(r, 'the spot is under him');
    });
    check('dead and dark till you walk past; his light flickers on, he cheers and toasts you; he is thirsty as you leave, then dark; walked past again, lit again', () => {
        const r = J(`(function(){ const V = norefundsView(), o = {}; floatingTexts.length = 0; __at(V.x + 1, V.y + 8); __tick(30); o.dark = V.lit; __at(V.x + 0.5, V.y + 3); const f = []; for (let i = 0; i < 44; i++) { __tick(1); f.push(V.lit); } o.flick = new Set(f).size > 3 && f.includes(0) && f.some(v => v > 0.8); __tick(20); o.lit = V.lit; o.mood = V.mood; o.said = floatingTexts.map(t => t.text).join();
            __tick(300); o.later = V.mood; floatingTexts.length = 0; __at(V.x + 1, V.y + 8); __tick(5); o.leave = V.mood; o.glow = V.lit > 0.5; o.bye = floatingTexts.map(t => t.text).join(); __tick(200); o.off = V.lit; __at(V.x + 0.5, V.y + 3); __tick(60); o.again = V.lit; __at(V.x, V.y + 40); __tick(300); return o; })()`);
        same(r, { dark: 0, flick: true, lit: 1, mood: 'cheers', said: 'CHEERS!', later: 'hello', leave: 'thirsty', glow: true, bye: "LEAVING? BUT I'M THIRSTY!", off: 0, again: 1 }, 'his light');
    });

    group('HIS COMMERCIAL (js/norefundsfilm.js)');
    check('a part for every company that sponsors decks, no other; each with its mark, its letters loaded by the page, and three of its own real GEAR cards', () => {
        const r = J(`(function(){ const ks = NR_FILM.map(F => F.k); return { order: ks[0] === 'open' && ks[ks.length - 1] === 'end', all: ks.slice(1, -1).slice().sort().join() === REP_MAKERS.slice().sort().join(), gear: REP_MAKERS.every(m => { const g = nrFilmGear(m); return g.length === 3 && new Set(g.map(c => c.id)).size === 3 && g.every(c => cardMakerOf(c.id) === m); }), fonts: REP_MAKERS.map(m => REP_LADDER[m].font), need: REP.need }; })()`);
        ok(r.order && r.all && r.gear, JSON.stringify(r)); for (const f of r.fonts) ok(rd('game.html').includes('font-family: "' + f + '"'), 'the page has no ' + f); ok(rd('js/norefundsfilm.js').includes('PUT ' + r.need + ' OF ITS CARDS'), 'how many cards a sponsor needs');
        { const n = J(`NR_FILM.map(F => ({ k: F.k, ms: F.ms, at: F.at, say: F.say }))`), h = require('crypto').createHash('md5'); for (const F of n) { const f = path.join(ROOT, 'voice/norefunds-' + F.k + '.mp3'); ok(fs.existsSync(f), 'he has no words for ' + F.k); h.update(fs.readFileSync(f)); ok(F.at.every((t, i) => !i || t > F.at[i - 1]) && (!F.ms || F.ms > F.at[F.at.length - 1] + 1000), F.k + ' cuts him off'); } same(run('NR_VOICE.v'), h.digest('hex').slice(0, 8), 'NR_VOICE.v, the clips\' fingerprint'); }
        for (const F of ['cash', 'easy', 'easy2', 'hyped', 'rain', 'wink']) ok(fs.existsSync(path.join(ROOT, 'img/norefunds/sales_' + F + '.webp')), 'no picture ' + F);
    });
    group('HIS PRICE');
    check('a card that has done nothing: what the card shop pays; a hot one much more, a cold one nearly nothing, always at least ◆1 and never as much as the shop sells it for', () => {
        const bad = J(`(function(){ __fresh(); const out = []; for (const id of tacticIds()) { const key = 'tactic:' + id; if (!(shopBaseValue(key) > 0)) continue; tacticAdd(id, 1); __R(id, 1000); const lv = norefundsPrice(id), sh = shopSellPrice(key); if (Math.abs(lv - sh) > 0.51) out.push([id, 'level', lv, sh]);
            __R(id, 850); const c = norefundsPrice(id); if (!(c >= 1 && c <= sh * 0.25 + 1)) out.push([id, 'cold', c, sh]); for (const v of [1050, 1100, 1300, 3000]) { __R(id, v); const h = norefundsPrice(id); if (tacticD8(id) ? h > sh + 0.51 && h > Math.round(shopBaseValue(key) * EQUIP_MARKET.sell) : !(h > lv * 1.6)) out.push([id, v, h, lv]); if (!(h < shopValue(key))) out.push([id, 'over the single', v, h]); } } return out; })()`);
        same(bad, [], 'prices');
    });
    check('the card shop paying less, he does too: his price is the shop\'s own share of a card\'s value, not a number of his', () => {
        const bad = J(`(function(){ __fresh(); const was = EQUIP_MARKET.sell, out = []; EQUIP_MARKET.sell = 0.06; try { for (const id of tacticIds()) { const key = 'tactic:' + id; if (!(shopBaseValue(key) > 0)) continue; tacticAdd(id, 1); __R(id, 1000); if (Math.abs(norefundsPrice(id) - shopSellPrice(key)) > 0.51) out.push([id, norefundsPrice(id), shopSellPrice(key)]); if (norefundsMood(id) !== 'hello') out.push([id, norefundsMood(id)]); } } finally { EQUIP_MARKET.sell = was; } return out; })()`);
        same(bad, [], 'at 6%');
    });
    check('what he thinks of it: he drinks at a high price, is thirsty at a low one; the arrow with it; today\'s prices name real cards, the ones that moved first', () => {
        const r = J(`(function(){ __fresh(); const id = __of('refined')[0]; tacticAdd(id, 1); const o = []; for (const v of [1080, 1000, 940]) { __R(id, v); o.push(norefundsMood(id), norefundsArrow(id)); } const T = norefundsTicker(8); return { o, first: T[0][0] === tacticCardOf(id).name, n: T.length, ok: T.every(q => typeof q[0] === 'string' && q[2] >= 1 && [-1, 0, 1].includes(q[1])), dup: new Set(T.map(q => q[0])).size }; })()`);
        same(r, { o: ['drinking', 1, 'hello', 0, 'thirsty', -1], first: true, n: 8, ok: true, dup: 8 }, 'moods');
    });
    check('each copy he has swallowed halves the next; a battle finished, he forgets one', () => {
        const r = J(`(function(){ __fresh(); const id = __of('precision')[0]; tacticAdd(id, 4); const o = [norefundsPrice(id)]; norefundsSell(id); o.push(norefundsPrice(id)); norefundsSell(id); o.push(norefundsPrice(id)); norefundsBattleDone(); o.push(norefundsPrice(id)); norefundsBattleDone(); norefundsBattleDone(); o.push(norefundsPrice(id)); const full = shopBaseValue('tactic:' + id) * EQUIP_MARKET.sell; return { o, want: [1, 0.5, 0.25, 0.5, 1].map(q => Math.max(1, Math.round(full * q))), ate: Object.keys(_nr.ate).length }; })()`);
        same(r.o, r.want, 'halved'); same(r.ate, 0, 'forgotten'); ok(/_cbMarketEnd\(\)[\s\S]{0,1200}norefundsBattleDone\(\)/.test(rd('js/cardbattle.js')), 'a battle\'s end does not tell him');
    });

    group('SELLING HIM A CARD');
    check('tactic cards only: TEAM cards and banned ones too; not one you do not have, not an energy card, not an equip card', () => {
        const r = J(`(function(){ __fresh(); const team = tacticIds().find(id => tacticDef(id).team), ban = tacticIds().find(tacticBanned); tacticAdd(team, 1); tacticAdd(ban, 1); energyAdd('fire', 5, ''); return { list: norefundsCards().sort().join() === [team, ban].sort().join(), t: norefundsSell(team).ok, b: norefundsSell(ban).ok, none: norefundsSell(team).why, en: norefundsSell('fire').why, eq: norefundsSell(Object.keys(equipCards())[0]).why, left: norefundsCards().length, paid: shardCount > 0 }; })()`);
        same(r, { list: true, t: true, b: true, none: 'YOU HAVE NONE', en: 'NO SUCH CARD', eq: 'NO SUCH CARD', left: 0, paid: true }, 'what he buys');
    });
    check('the card gone, the shards yours, exactly the price shown; a spare touches no deck; the last one comes out of every deck that held it, and one left too small is said, not refused', () => {
        const r = J(`(function(){ __fresh(); const ids = __of('unrefined'), id = ids[0], key = 'tactic:' + id, o = {}; tacticAdd(id, 2); for (const k of ids.slice(1, 8)) { tacticAdd(k, 1); deckList()[0].cards['tactic:' + k] = 1; } deckList()[0].cards[key] = 1; deckList()[1].cards[key] = 2;
            o.d1 = norefundsDecks(id).map(d => [d.name, d.n]); let p = norefundsPrice(id), s = norefundsSell(id); o.one = s.paid === p && shardCount === p; o.a = [tacticOwned(id), deckHas(deckList()[0], key), deckHas(deckList()[1], key)]; o.d2 = norefundsDecks(id).map(d => [d.name, d.left, d.short]); p = shardCount + norefundsPrice(id); norefundsSell(id); o.two = shardCount === p; o.b = [tacticOwned(id), deckHas(deckList()[0], key), key in deckList()[1].cards, deckCount(deckList()[0])]; return o; })()`);
        same(r, { d1: [['TWO', 1]], one: true, a: [1, 1, 1], d2: [['ONE', 7, true], ['TWO', 0, true]], two: true, b: [0, 0, false, 7] }, 'the sale');
    });
    check('no pack is worth buying to sell to him: every pack\'s cards, sold to him the moment they are opened, bring less than the pack cost, in a level market and with the priciest cards red hot', () => {
        const r = J(`(function(){ const o = {}; for (const pack of EQUIP_PACKS_MAKER.concat(EQUIP_PACK3)) { for (const hot of [0, 1]) { __fresh(); if (hot) __of('precision').slice(0, 4).forEach(id => __R(id, 1060)); let sum = 0, n = 0; for (let i = 0; i < 260; i++) { const ids = equipPackRoll(i + 1, pack); if (!ids) continue; n++; for (const k of ids) { const id = deckKeyId(k), c = pack.copies || 1; tacticAdd(id, c); for (let q = 0; q < c; q++) sum += norefundsSell(id).paid; } } const e = sum / n; if (!(e < pack.price)) o[pack.id + (hot ? ' hot' : '')] = [Math.round(e), pack.price]; } } return o; })()`);
        same(r, {}, 'packs that pay');
    });

    group('THE CANS');
    check('eleven flavours, one for each element, by the names picked; ◆70; a flavour whose element is not dealt yet is SOLD OUT, and is not once it is', () => {
        const r = J(`(function(){ __fresh(); shardCount = 700; const o = { els: NR_CANS.map(c => c[0]).slice().sort().join() === ELEMENTS.map(e => e.id).filter(e => e !== 'none').sort().join(), names: NR_CANS.map(c => c[1]).join() }; o.out = NR_CANS.filter(c => norefundsCanOut(c[0])).map(c => c[0]).join(); o.why = norefundsCanBuy('rock').why; o.kept = shardCount; const was = energyPackPool; energyPackPool = () => was().concat('rock'); o.now = norefundsCanBuy('rock').ok; energyPackPool = was; shardCount = 69; o.poor = norefundsCanBuy('fire').why; o.none = norefundsCanBuy('none').why; return o; })()`);
        same(r, { els: true, names: 'BURNT ORANGE,BATTERY LICK,BRAIN FREEZE,GRAPE, MAYBE,APPLE CORE,SOUR BELLY,HAY FEVER,JUST WATER,DIRT BEER,ROCK BOTTOM,RUSTY CHERRY', out: 'water,ground,rock,metal', why: 'SOLD OUT', kept: 700, now: true, poor: 'NEED ◆1 MORE', none: 'NO SUCH FLAVOUR' }, 'the stock');
    });
    check('each: ◆70 paid, four different cards and two energy of the flavour, yours at once; none banned, none DOUBLE EIGHT\'s, none not found; 60, 30 and 10 in a hundred by rarity; half or more of the flavour, other companies too', () => {
        const r = J(`(function(){ const bad = [], rar = {}, comp = new Set(); let own = 0, n = 0; for (const el of energyPackPool()) { let mine = 0; for (let i = 0; i < 260; i++) { __fresh(); shardCount = 100; const e0 = energyCount(el), b = norefundsCanBuy(el, i * 7 + 3); if (!b.ok || shardCount !== 30 || new Set(b.ids).size !== 4 || energyCount(el) - e0 !== 2) bad.push([el, i]); for (const id of b.ids) { n++; if (tacticOwned(id) !== 1 || tacticBanned(id) || tacticD8(id) || !tacticFound(id)) bad.push(id); rar[tacticRarity(id)] = (rar[tacticRarity(id)] || 0) + 1; if (tacticDef(id).el === el) mine++; comp.add(cardMakerOf('tactic:' + id) || cardMakerOf(id)); } } const m = mine / 1040; if (m < 0.42 || m > 0.85) bad.push([el, 'leans', m]); } const p = r => Math.round(100 * (rar[r] || 0) / n); return { bad: bad.slice(0, 5), rar: [p('unrefined'), p('refined'), p('precision')], more: Object.keys(rar).length, comp: comp.size >= 5 }; })()`);
        same(r.bad, [], 'the cans'); same(r.more, 3, 'rarities'); ok(Math.abs(r.rar[0] - 60) < 5 && Math.abs(r.rar[1] - 30) < 5 && Math.abs(r.rar[2] - 10) < 4, 'the odds: ' + r.rar); ok(r.comp, 'the companies');
    });
    check('no sure good card: a can can be four UNREFINED', () => { ok(J(`(function(){ __fresh(); for (let i = 0; i < 80; i++) if (norefundsCanRoll('fire', equipRng(i)).every(id => tacticRarity(id) === 'unrefined')) return true; return false; })()`), 'never'); });
    check('a can\'s cards back to him: half the card shop\'s price at most, hot or not, and those copies go first; a can never earns shards, sold to him or to the card shop', () => {
        const r = J(`(function(){ __fresh(); shardCount = 70; const b = norefundsCanBuy('fire', 5), id = b.ids[0]; const half = Math.max(1, Math.round(shopBaseValue('tactic:' + id) * EQUIP_MARKET.sell * 0.5)), o = {}; __R(id, 1100); o.p = norefundsPrice(id) === half; tacticAdd(id, 1); o.first = norefundsPrice(id) === half; norefundsSell(id); o.then = norefundsPrice(id) > half; o.left = norefundsCanCopies(id);
            let him = 0, shop = 0; const N = 400; for (let i = 0; i < N; i++) { __fresh(); shardCount = 70; const c = norefundsCanBuy(['fire', 'ice', 'toxic', 'electric'][i % 4], i); shop += c.ids.reduce((n, k) => n + shopSellPrice('tactic:' + k), 0) + 2 * shopSellPrice('energy:fire'); for (const k of c.ids) him += norefundsSell(k).paid; } o.him = him / N < 40; o.shop = shop / N < 70; o.s = Math.round(shop / N * 10) / 10; return o; })()`);
        const s = r.s; delete r.s; same(r, { p: true, first: true, then: true, left: 0, him: true, shop: true }, 'at a loss (the card shop would pay ◆' + s + ')');
    });

    group('KEPT');
    check('what he has swallowed and which cards came from his cans go with the save; a new game: nothing; a spoilt one: read past', () => {
        const r = J(`(function(){ __fresh(); shardCount = 200; const b = norefundsCanBuy('ice', 9), id = __of('refined')[3]; tacticAdd(id, 2); norefundsSell(id); const was = JSON.stringify(norefundsSave()), got = JSON.parse(JSON.stringify(facilitySaveCollect())).norefunds, p = norefundsPrice(id), q = norefundsPrice(b.ids[0]); norefundsApply(null); const o = { gone: norefundsPrice(id) !== p }; norefundsApply(got); o.back = JSON.stringify(norefundsSave()) === was && norefundsPrice(id) === p && norefundsPrice(b.ids[0]) === q;
            for (const bad of [7, 'x', [], { ate: 5, can: null }, { ate: { nope: 3, [id]: -2 }, can: { [id]: 'a', constructor: 4 }, sold: NaN }]) { norefundsApply(bad); if (JSON.stringify(norefundsSave()) !== '{"ate":{},"can":{},"sold":0,"drunk":0,"film":false}') o.bad = JSON.stringify([bad, norefundsSave()]); } return o; })()`);
        same(r, { gone: true, back: true }, 'the save'); ok(/norefundsApply\(saved \? saved\.norefunds : null\)/.test(rd('js/facilityplay.js')), 'not put back at the start');
    });

    group('HIS LIGHT, IN 3D');
    check('its body made with three.js itself: nothing drawn while dark; lit, the sign, the buttons, his face and the prices\' strip; no pipes behind him', () => {
        const c = vm.createContext(makeBrowserSandbox({}, '')); vm.runInContext(rd('vendor/three.min.js'), c); vm.runInContext(`globalThis.PROPS = { norefunds: { at: { lean: -0.034, up: 0.085, screen: { w: 0.7, h: 0.875, y: 0.915, z: 0.358, roll: 0.03 }, sign: { w: 0.78, h: 0.155, y: 1.485, z: 0.3565 }, keys: { w: 0.78, h: 0.165, y: 0.3085, z: 0.3425 } } } };` + rd('view3d/norefundsbody.js') + ';globalThis.__make = view3dNoRefunds;', c);
        const r = JSON.parse(vm.runInContext(`(function(){ const C = __make(THREE, n => n, { hello: [['A', 'B'], 'C'] }, () => [['X', 1, 3], ['Y', -1, 1]], [['fire', 'F', '#ff0000', false]]), V = { lit: 0, mood: 'hello', at: 1 }; C.tick(V, 1); const o = { dark: C.holder.visible }; V.lit = 1; C.tick(V, 2); o.lit = C.holder.visible; let n = 0, ink = 0; C.holder.traverse(m => { if (m.isMesh) { n++; if (!m.userData.noInk) ink++; } }); o.n = n >= 4; o.ink = ink; V.lit = 0; C.tick(V, 3); o.off = C.holder.visible; return JSON.stringify(o); })()`, c));
        same(r, { dark: false, lit: true, n: true, ink: 0, off: false }, 'his light'); ok(rd('design/props/models/norefunds.js').includes('PROPS.norefunds = { at: N,'), 'the model gives no places'); ok(/fam === 'norefunds'/.test(rd('view3d/sewerdress.js')), 'pipes behind him'); ok(rd('dist/view3d.js').includes('view3dNoRefunds'), 'not in the view\'s bundle');
    });

    await page();
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passed'); process.exit(failures ? 1 : 0);
})().catch(failLoudCatch);

// THE SHEET, played by its own buttons in a real browser, the iPad both ways up
async function page() {
    group('THE SHEET, IN A REAL BROWSER'); let chromium; try { chromium = require('playwright').chromium; } catch (e) { console.log('  skip no browser here'); return; }
    const b = await chromium.launch(); try {
        for (const [w, h] of [[1180, 820], [768, 1024]]) {
            const pg = await b.newPage({ viewport: { width: w, height: h } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto('file://' + ROOT + '/game.html?dev&battles=cards&instinct&tutorial=skip'); await pg.waitForFunction(() => typeof STARTUP !== 'undefined' && STARTUP.state === 'done', null, { timeout: 90000 });
            const r = await pg.evaluate(async () => {
                gameState.running = false; const o = {}, Q = s => document.querySelector('#nrRoot ' + s), A = s => Array.from(document.querySelectorAll('#nrRoot ' + s)), tap = e => { e.click(); }, shown = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.left >= -1 && b.top >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1; };
                for (const id of tacticIds()) tacticAdd(id, -999); const ids = tacticIds().filter(id => tacticFound(id) && !tacticBanned(id) && !tacticD8(id)).slice(0, 14); ids.forEach((id, i) => { tacticAdd(id, 1 + i % 2); _mk.r['tactic:' + id] = 1000 + (i - 6) * 25; }); shardCount = 300; norefundsApply({ film: true });   /* (his commercial seen: it has its own check, below) */
                o.open = STATION_KINDS.no_refunds.use().ok && nrOpen; { const first = Q('.nr-machine'); norefundsOpen(); o.open = o.open && Q('.nr-machine') === first; }   /* (used again while it is open: the same sheet) */ await document.fonts.ready; o.cards = A('.nr-card').length === ids.length; const ps = A('.nr-p').map(e => +e.textContent.replace(/\D/g, '')); o.best = ps.every((p, i) => !i || p <= ps[i - 1]); o.keys = A('.nr-key').length; o.fits = [Q('.nr-machine'), Q('.nr-side'), Q('.nr-x'), Q('.nr-bar'), Q('.nr-lcd')].concat(A('.nr-key')).every(shown);
                o.touch = A('.nr-key').concat([Q('.nr-x')]).every(e => { const b = e.getBoundingClientRect(); return b.height >= 44 && b.width >= 44; }); o.words = A('.nr-key b').filter(e => e.scrollWidth > e.parentNode.clientWidth + 1).length; o.tick = Q('.nr-tick').textContent.length > 60;
                /* DETAILS (the owner, 2026-12-29: "Should be able to see extra details of the cards that are in the grid"): a picked card brought up large, what it does beside it; nothing sold by it */
                { const bad = [], c0 = A('.nr-card')[0], id0 = c0.getAttribute('data-id'), n0 = tacticOwned(id0), s0 = shardCount, name = tacticCardOf(id0).name; tap(c0); const d = Q('.nr-more'); if (!d || d.getBoundingClientRect().height < 44 || !shown(d)) bad.push('no DETAILS button to tap'); else { tap(d);
                    const L = Q('.nr-look'), face = Q('.nr-lookface'), pane = Q('.nr-look .ci-pane'); if (!L || L.getAttribute('aria-label') !== name) bad.push('not up'); if (!face || !face.firstElementChild || face.getBoundingClientRect().width < 300) bad.push('no large card'); if (!pane || pane.textContent.length < 40) bad.push('no words of the pop-out'); if (!/HE PAYS ◆\d+ · THE CARD SHOP PAYS ◆\d+/.test((Q('.nr-lookhave') || {}).textContent || '')) bad.push('no prices: ' + ((Q('.nr-lookhave') || {}).textContent || ''));
                    if (!shown(Q('.nr-lookin'))) bad.push('off the screen'); if (A('.nr-looktop button').some(e => e.getBoundingClientRect().height < 44)) bad.push('small buttons'); const nx = A('.nr-looknav').find(e => !e.disabled); if (!nx) bad.push('no next card'); else { tap(nx); const id1 = A('.nr-card')[1].getAttribute('data-id'); if (Q('.nr-look').getAttribute('aria-label') !== tacticCardOf(id1).name) bad.push('the next card is not the grid\'s next'); }
                    tap(Q('.nr-lookx')); if (Q('.nr-look')) bad.push('not put down'); tap(d.isConnected ? d : Q('.nr-more')); tap(Q('.nr-look')); if (Q('.nr-look')) bad.push('a tap away did not put it down'); }
                    if (tacticOwned(id0) !== n0 || shardCount !== s0) bad.push('something was sold'); tap(A('.nr-card')[0]); if (Q('.nr-more')) bad.push('DETAILS with no card picked'); o.look = bad.join(' / ') || 'ok'; }
                const id = A('.nr-card')[0].getAttribute('data-id'), p = norefundsPrice(id), n = tacticOwned(id); tap(A('.nr-card')[0]); o.drinks = Q('.nr-ad').getAttribute('data-mood'); tap(Q('.nr-go')); o.once = shardCount === 300 && tacticOwned(id) === n; o.ask = /GONE FOR GOOD/.test(Q('.nr-go').textContent); tap(Q('.nr-go')); o.sold = shardCount === 300 + p && tacticOwned(id) === n - 1; o.cheers = Q('.nr-ad').getAttribute('data-mood');
                const L = A('.nr-card'); tap(L[L.length - 1]); o.thirsty = Q('.nr-ad').getAttribute('data-mood'); tap(Q('.nr-key[data-el=rock]')); o.out = Q('.nr-go').disabled && /SOLD OUT/.test(Q('.nr-canpic').textContent);
                tap(Q('.nr-key[data-el=fire]')); const had = shardCount; tap(Q('.nr-go')); o.arm = shardCount === had; tap(Q('.nr-go')); o.paid = shardCount === had - 70; const P = _nrs.P; o.can = !!P && !!Q('.nr-bigcan') && shown(Q('.nr-tab')); o.level0 = P.level;
                const c = Q('.nr-bigcan'), r = c.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, ev = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true })); ev('pointerdown', X, Y); for (let i = 0; i < 12; i++) ev('pointermove', X + (i % 2 ? 120 : -120), Y); const some = P.level; for (let i = 0; i < 40; i++) ev('pointermove', X + (i % 2 ? 120 : -120), Y); ev('pointerup', X, Y); o.shaken = some > 0.2 && some < 0.9 && P.level === 1;
                window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); o.shut = nrOpen && _nrs.P === P; tap(Q('.nr-tab')); for (let i = 0; i < 160 && !P.done; i++) await new Promise(k => setTimeout(k, 50)); o.done = P.done; o.four = A('.nr-open .po-card').length; o.up = A('.nr-open .po-card').every(e => shown(e)); o.toast = Q('.nr-toast .nr-ad').getAttribute('data-mood'); o.acts = A('.nr-open .po-act').map(e => e.textContent.replace(/^EDIT DECK .*/, 'EDIT DECK')).join(); o.actsIn = A('.nr-open .po-act').every(shown);
                tap(A('.nr-open .po-act').pop()); o.back = !_nrs.P && !Q('.nr-open') && nrOpen; tap(Q('.nr-x')); o.bye = Q('.nr-ad').getAttribute('data-mood'); await new Promise(k => setTimeout(k, 600)); o.closed = !nrOpen && !document.querySelector('#nrRoot').classList.contains('open'); return o;
            });
            const f = await pg.evaluate(async () => { const o = {}, Q = s => document.querySelector('#nrRoot ' + s), shown = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.left >= -1 && b.top >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1; }, bad = []; norefundsApply(null); STATION_KINDS.no_refunds.use(); o.first = !!Q('.nr-film'); await document.fonts.ready;
                for (let i = 0; i < NR_FILM.length; i++) { clearTimeout(_nrf.timer); if (_nrf.at !== i) bad.push('at ' + _nrf.at); await new Promise(r => setTimeout(r, 30)); for (const a of _nrf.el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = 6000; } const P = _nrf.part; for (const e of P.querySelectorAll('.nf-top, .nf-card .cd-card, .nf-does, .nf-els, .nf-say, .nf-step, .nf-big span')) if (!shown(e)) bad.push(NR_FILM[i].k + ': ' + e.className + ' off the screen');
                    if (NR_FILM[i].bg && P.querySelectorAll('.cd-card').length !== 3) bad.push(NR_FILM[i].k + ' cards'); const b = _nrf.skip.getBoundingClientRect(); if (b.height < 44 || !shown(_nrf.skip)) bad.push('SKIP'); if (i < NR_FILM.length - 1) _nrf.el.click(); }
                o.bad = bad; _nrf.el.click(); o.waits = !!_nrf; _nrf.skip.click(); o.gone = !Q('.nr-film') && nrOpen && norefundsSave().film; norefundsClose(); norefundsOpen(); o.once = !Q('.nr-film'); const g = Q('.nr-film-go'); o.again = !!g && shown(g) && g.getBoundingClientRect().height >= 44; g.click(); o.replay = !!Q('.nr-film'); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); o.esc = !Q('.nr-film') && nrOpen;
                norefundsFilm(); norefundsApply(null); o.load = !nrOpen && !_nrf && !norefundsSave().film; return o; });
            check(w + ' x ' + h + ': his commercial the first time only, every part on the screen, a tap goes on, the last waits; again from SPONSORS; a save loaded under it is not marked seen', () => { same(f, { first: true, bad: [], waits: true, gone: true, once: true, again: true, replay: true, esc: true, load: true }, 'his commercial'); });
            check(w + ' x ' + h + ': your cards best price first, all of it on the screen and big enough to tap; sold at the second tap, he cheers; drinks and thirsts by the price; a can bought, shaken, its tab pulled, four cards; he is thirsty as you go', () => {
                same(errs, [], 'page errors'); same(r, { open: true, cards: true, best: true, keys: 11, fits: true, touch: true, words: 0, tick: true, look: 'ok', drinks: 'drinking', once: true, ask: true, sold: true, cheers: 'cheers', thirsty: 'thirsty', out: true, arm: true, paid: true, can: true, level0: 0, shaken: true, shut: true, done: true, four: 4, up: true, toast: 'cheers', acts: 'ANOTHER ◆70,EDIT DECK,DONE', actsIn: true, back: true, bye: 'thirsty', closed: true }, 'the sheet');
            }); await pg.close();
        }
    } finally { await b.close(); }
}
