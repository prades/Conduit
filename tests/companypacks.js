// THE COMPANIES' PACKS AND THE ENERGY CARDS THEY PRINT (docs/CARD-MAKERS.md §4b, docs/CARD-SHOP.md §5b; the owner, 2026-12-26: "the shop has a rotating supply of different manufacturers' cards packs [...] you
// get energy cards from there that match that supplier"; 2026-12-28: "Can't tell in a fight": every company's energy pays the same): what each pack deals, the shelf that turns, who printed an energy card
// and the save that keeps it, the hand's look. Their foils and the opening are tests/packopen.js's.
const vm = require('vm');
const { scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const fs = require('fs'), path = require('path'), { ROOT } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${m}: expected ${y}, got ${x}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const f of scriptOrder()) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), context, { filename: f });
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    const SIX = ['grudge', 'motherwall', 'morewatt', 'kelvin', 'honeybane', 'elsewhere', 'newpeak'], G = m => m === 'newpeak' ? 'refined' : 'precision';   // (the seven since 2026-12-28, docs/CARD-REDESIGN.md §6.14; NEWPEAK has no PRECISION card yet)

    group('WHAT A PACK DEALS');
    check('seven packs, one a company (NEWPEAK, 2026-12-28), each found by its id; four cards and four energy cards for 100, one PRECISION or better always (the owner, 2026-11-09: "1 card guaranteed 3 rarity"), one REFINED or better in NEWPEAK\'s till it has a PRECISION card', () => {
        same(J('EQUIP_PACKS_MAKER.map(p => [p.id, p.maker, p.price, p.size, p.energy, p.guaranteed.rarity, p.guaranteed.orHigher, equipPackById(p.id) === p])'), SIX.map(m => [m, m, 100, 4, 4, G(m), true, true]), 'the packs');
        same(J('EQUIP_PACKS_MAKER.map(p => p.name)'), SIX.map(m => run(`CARD_MAKERS.${m}.name.toUpperCase()`)), 'their names, the companies\'');
    });
    check('every card in a company\'s pack is that company\'s; the seven together deal every card PACK 1 and SERIES 2 did, each in one pack, and none that is banned or DOUBLE EIGHT\'s', () => {
        const by = J('EQUIP_PACKS_MAKER.map(p => equipPackTactics(p).map(c => c.tacticId || String(c.id || c).replace("tactic:", "")))'), all = [].concat(...by);
        by.forEach((L, i) => { ok(L.length >= (SIX[i] === 'newpeak' ? 8 : 12), SIX[i] + ' has ' + L.length); same(L.filter(id => run(`cardMakerOf(${JSON.stringify(id)})`) !== SIX[i]), [], SIX[i] + '\'s with another\'s card'); });
        const old = J('[...new Set(equipPackTactics(EQUIP_PACK).concat(equipPackTactics(EQUIP_PACK2)).map(c => c.tacticId || String(c.id || c).replace("tactic:", "")))]');
        same(all.slice().sort(), old.slice().sort(), 'the cards the two dealt'); same(new Set(all).size, all.length, 'a card in two packs'); same(all.filter(id => run(`tacticBanned(${JSON.stringify(id)})`)), [], 'banned');
    });
    check('three hundred of each: always four different cards, always one PRECISION or better (NEWPEAK\'s: REFINED), all of the company\'s own', () => {
        const bad = J(`(() => { const bad = []; for (const p of EQUIP_PACKS_MAKER) for (let s = 1; s <= 300; s++) { const ids = equipPackRoll(s, p) || [], cs = ids.map(equipPackCard); if (ids.length !== 4 || new Set(ids).size !== 4 || !cs.some(c => ['precision', 'prototype'].concat(p.maker === 'newpeak' ? 'refined' : []).indexOf(c.rarity) >= 0) || cs.some(c => cardMakerOf(c.tacticId) !== p.maker)) bad.push([p.id, s, ids]); } return bad.slice(0, 3); })()`);
        same(bad, [], 'a bad pack');
    });
    check('a pack bought is paid for once, and its energy cards are printed by its company', () => {
        const r = J(`(() => { equipReset(); energyMakers = {}; shardCount = 500; const ids = equipPackOpen(5, equipPackById('kelvin')); const L = equipPackLast, held = L.energy.reduce((o, e) => (o[e] = (o[e] || 0) + 1, o), {}); return [!!ids, 500 - shardCount, L.pack, L.energy.length, Object.keys(held).every(e => energyMakers[e] && energyMakers[e].kelvin === held[e]), Object.values(energyMakers).every(M => Object.keys(M).join() === 'kelvin')]; })()`);
        same(r, [true, 100, 'kelvin', 4, true, true], 'the pack');
    });

    check('a company\'s pack gives energy of its own elements only (the owner, 2026-12-28: "we need to hyper fix all the other companies to focus on 2 to 3 elements"), of those you have found; none of them found: of any found; PACK 1 and SERIES 2 as they were', () => {
        same(J('Object.keys(CARD_MAKERS).filter(m => cardMakerEls(m).length).map(m => [m, cardMakerEls(m)])').filter(x => SIX.indexOf(x[0]) >= 0), [['grudge', ['fire', 'rock', 'metal']], ['motherwall', ['core', 'metal', 'rock']], ['morewatt', ['electric', 'core', 'ground']], ['kelvin', ['ice', 'fire', 'electric']], ['honeybane', ['toxic', 'blossom', 'water']], ['elsewhere', ['flux', 'water', 'ground']], ['newpeak', ['toxic', 'flux', 'ice']]], 'their elements');
        const r = J(`(() => { const P = energyPackPool(), out = []; for (const m of ${JSON.stringify(SIX)}) { const its = cardMakerEls(m), can = its.filter(e => P.indexOf(e) >= 0), got = {}; let x = 0; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 200; i++) for (const e of energyPackRoll(rnd, 4, m)) got[e] = 1; const want = can.length ? can : P; out.push([m, Object.keys(got).sort().join() === want.slice().sort().join()]); } return out; })()`); same(r.filter(x => !x[1]), [], 'another element, or one never dealt');
    });

    group('THE SHELF');
    check('three companies and DOUBLE EIGHT; after each battle the first leaves and the next comes in at the end; eight battles bring it round (GLYPH the eighth, tests/glyph.js), each company on it for three of them', () => {
        const r = J(`(() => { shopShelfAt = 0; const out = []; for (let i = 0; i < 9; i++) { out.push([shopShelf().map(p => p.id).join(' '), shopShelfNext().id]); shopShelfTurn(); } return out; })()`);
        same(r.slice(0, 2), [['grudge motherwall morewatt double8', 'kelvin'], ['motherwall morewatt kelvin double8', 'honeybane']], 'the first two'); same(r[8], r[0], 'round again');
        for (const m of SIX.concat('glyph')) same(r.slice(0, 8).filter(x => x[0].split(' ').indexOf(m) >= 0).length, 3, m + ' on the shelf'); ok(r.every(x => / double8$/.test(x[0])), 'DOUBLE EIGHT left');
        for (let i = 0; i < 8; i++) same(r[i + 1][0].split(' ')[2], r[i][1], 'the one said to come in');
    });
    check('the shelf turns when a battle is over, won, lost or run from, not in the test chamber', () => {
        const src = run('_cbMarketEnd.toString()'); ok(/shopShelfTurn\(\)/.test(src), 'not turned at a battle\'s end'); ok(src.indexOf('shopShelfTurn') > src.indexOf('if (!result)'), 'turned with no battle over');
    });
    check('the shelf is the run\'s: saved, loaded, a new game at the first; a save without it, or with nonsense, at the first', () => {
        same(J(`(() => { equipReset(); shopShelfAt = 4; const s = JSON.parse(JSON.stringify(equipSaveCollect())); shopShelfAt = 0; equipSaveApply(s); const a = shopShelfAt; equipReset(); const b = [shopShelfAt, 'shelf' in equipSaveCollect()]; const c = [undefined, null, -1, 1.5, 'x', NaN, {}, 10].map(v => { shopShelfAt = 3; equipSaveApply({ hand: [], found: [], shelf: v }); return shopShelfAt; }); equipReset(); return [a, b, c]; })()`),
            [4, [0, false], [0, 0, 0, 0, 0, 0, 0, 2]], 'the shelf');
    });
    check('a pack given (a chest\'s, a robot\'s first win) is one of the seven, any of them', () => {
        same(J('[0, 0.15, 0.29, 0.43, 0.58, 0.72, 0.86, 0.9999].map(v => equipPackPrize(() => v).id)'), SIX.concat('newpeak'), 'the prize'); same(run('CIRCUIT.reward.pack'), 'company', 'a robot\'s'); same(J('CHESTS.packs'), SIX, 'a chest\'s');
        same(J('CHESTS.packs.map(id => equipPacksOpen().some(p => p.id === id))'), SIX.map(() => true), 'open to be found');
    });

    group('WHO PRINTED AN ENERGY CARD');
    const E = body => J(`(() => { energyStock = {}; energyMakers = {}; ${body} })()`);
    check('kept with the stock, and never more than are held: a plain one goes first, then one of the company most are from', () => {
        same(E(`energyAdd('fire', 2, 'grudge'); energyAdd('fire', 1, 'kelvin'); energyAdd('fire', 1); const a = [energyCount('fire'), energyMakersOf('fire'), energyMakerTop('fire'), energyMakerEach('fire')]; energyAdd('fire', -1); const b = energyMakersOf('fire'); energyAdd('fire', -1); const c = energyMakersOf('fire'); energyAdd('fire', -2); return [a, b, c, energyMakers];`),
            [[4, [['grudge', 2], ['kelvin', 1]], 'grudge', ['grudge', 'grudge', 'kelvin', '']], [['grudge', 2], ['kelvin', 1]], [['grudge', 1], ['kelvin', 1]], {}], 'the companies');
        same(E(`energyAdd('fire', 1, 'nobody'); energyAdd('fire', 1, 'constructor'); energyAdd('fire', 1, 'honeybane'); energyAdd('none', 2, 'grudge'); return [energyMakers, energyCount('fire'), energyCount('none')];`), [{}, 3, 2], 'no such company, one that prints no FIRE, and NEUTRAL');
        same(E(`energySaveApply({ fire: 2, water: 1, _makers: { fire: { grudge: 1, motherwall: 1 }, water: { grudge: 1 } } }); return [energyMakers, energyCount('fire'), energyCount('water')];`), [{ fire: { grudge: 1 } }, 2, 1], 'a save from before 2026-12-28, its companies printing every element: the cards kept, the ones it prints no more plain');
    });
    check('THE SAVE: there and back; a save from before it loads as it did; one with nonsense, or more than are held, loads with what is right; an old build\'s reader passes over it', () => {
        same(E(`energyAdd('fire', 3, 'grudge'); energyAdd('ice', 1); const s = JSON.parse(JSON.stringify(energySaveCollect())); energyStock = {}; energyMakers = {}; energySaveApply(s); return [energyCount('fire'), energyCount('ice'), energyMakers, energySaveCollect()];`), [3, 1, { fire: { grudge: 3 } }, { fire: 3, ice: 1, _makers: { fire: { grudge: 3 } } }], 'there and back');
        same(E(`energySaveApply({ fire: 2, ice: 1 }); return [energyCount('fire'), energyCount('ice'), energyMakers, energySaveCollect()];`), [2, 1, {}, { fire: 2, ice: 1 }], 'an old save');
        for (const bad of ['null', '7', '"x"', '[]', '{ fire: null }', '{ fire: { grudge: "2" } }', '{ fire: { grudge: -4, nobody: 2 } }', '{ nothing: { grudge: 1 } }', '{ fire: { grudge: NaN } }', '{ __proto__: { grudge: 1 } }']) { const r = E(`energySaveApply({ fire: 2, _makers: ${bad} }); return [energyCount('fire'), energyMakerEach('fire').length];`); same(r, [2, 2], 'with ' + bad); }
        same(E(`energySaveApply({ fire: 2, _makers: { fire: { grudge: 9 } } }); return [energyCount('fire'), energyMakersOf('fire')];`), [2, [['grudge', 2]]], 'more than are held');
    });
    check('it pays the same: a company changes no count, no name, no words, no rule; only the face says it', () => {
        const r = J(`(() => { const a = energyCardOf('fire', 'grudge'), b = energyCardOf('fire', 'kelvin'), c = energyCardOf('fire', ''); const bare = x => { const y = Object.assign({}, x); delete y.maker; return y; }; return [JSON.stringify(bare(a)) === JSON.stringify(bare(b)) && JSON.stringify(bare(b)) === JSON.stringify(bare(c)), [a, b, c, energyCardOf('none')].map(x => { const m = _cdFaceModel(x); return [m.maker, m.type, m.name]; })]; })()`);
        same(r, [true, [['grudge', 'energy', 'FIRE'], ['kelvin', 'energy', 'FIRE'], ['double8', 'energy', 'FIRE'], ['double8', 'energy', 'NEUTRAL']]], 'the faces');
        const src = ['js/cardbattle.js', 'js/decks.js', 'js/circuit.js', 'js/circuitcards.js'].filter(f => /energyMaker/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))); same(src, [], 'a rule reads who printed it');
    });
    check('THE HAND: each energy card keeps its company while it is held, the one you took goes and comes back as it was, a new round deals afresh, the draw of chance untouched', () => {
        const r = J(`(() => { energyStock = {}; energyMakers = {}; energyAdd('fire', 2, 'grudge'); energyAdd('fire', 2, 'kelvin'); energyAdd('core', 1, 'morewatt'); const keep = [_cb.fights, _cb.round, Math.random]; let rolls = 0; Math.random = () => { rolls++; return 0.5; }; _cb.fights = 9; _cb.round = 1;
            const H = ['fire', 'core', 'fire', 'fire', 'fire'], a = cardFanEnergyMakers(H), again = cardFanEnergyMakers(H), i = a.indexOf('kelvin'); _cfEn.held = { el: 'fire', mk: 'kelvin' }; const less = cardFanEnergyMakers(['core', 'fire', 'fire', 'fire']); const back = cardFanEnergyMakers(H); _cb.round = 2; const next = cardFanEnergyMakers(['fire']), none = cardFanEnergyMakers([]);
            const o = [a.slice().sort(), a.join() === again.join(), less.filter(m => m === 'kelvin').length, less[0], back.slice().sort().join() === a.slice().sort().join(), next.length, none.length, rolls, energyCount('fire')]; Math.random = keep[2]; _cb.fights = keep[0]; _cb.round = keep[1]; return o; })()`);
        same(r, [['grudge', 'grudge', 'kelvin', 'kelvin', 'morewatt'], true, 1, 'morewatt', true, 1, 0, 0, 4], 'the hand');
    });
    console.log(failures ? '\n' + failures + ' FAILED' : '\nAll company pack checks passed.');
    failLoudExit(failures ? 1 : 0);
})().catch(failLoudCatch);
