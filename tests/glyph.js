// GLYPH, TWO IN ONE (the owner's own company and logo, 2026-12-28; asked by question box: "Two in one", its pack "Energy only", its pairs "Any two, by chance"; docs/CARD-MAKERS.md §4f): an energy card of two
// elements that pays as either: what it is, the pack that deals it, the stock, the save and the deck that hold it, a battle that asks it for either of its two, a robot's hand, and its card's face.
const vm = require('vm'), fs = require('fs'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const { FOE } = require('./testfoe.js');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${m}: expected ${y}, got ${x}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const f of scriptOrder()) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), context, { filename: f }); } catch (e) {} } vm.runInContext(FOE, context);
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));

    group('WHAT IT IS');
    check('its id is its two elements in the elements\' order; the same two, or one that is no element\'s, make none; written the wrong way round it is no card', () => {
        same(J('[energyPairId("fire", "ice"), energyPairId("ice", "fire"), energyPairId("ice", "ice"), energyPairId("ice", "none"), energyPairId("ice", "x")]'), ['fire+ice', 'fire+ice', null, null, null], 'the id');
        same(J('["fire+ice", "ice+fire", "fire+fire", "fire+none", "fire+ice+core", "fire", "none", "", null, 3].map(x => energyCardOk(x))'), [true, false, false, false, false, true, true, false, false, false], 'a card');
        same(J('[energyParts("fire+ice"), energyParts("fire"), energyIdElements("fire+ice"), energyIdElements("fire"), energyIdElements("none")]'), [['fire', 'ice'], null, ['fire', 'ice'], ['fire'], []], 'its two');
    });
    check('it is either of its two and no other; for a follower of one of them it is that one, else its first', () => {
        same(J('["fire", "ice", "core", "none", null].map(e => energyIs("fire+ice", e))'), [true, true, false, false, false], 'either'); same(J('[energyIs("fire", "fire"), energyIs("fire", "ice"), energyIs("none", "none")]'), [true, false, true], 'a plain one');
        same(J('[energyAs("fire+ice", "ice"), energyAs("fire+ice", "core"), energyAs("core", "ice")]'), ['ice', 'fire', 'core'], 'as');
    });
    check('named FIRE/ICE, GLYPH\'s whoever is asked for, its words say what it pays as; it is no element: it evolves no follower and is not a creature\'s', () => {
        const c = J('energyCardOf("fire+ice", "grudge")'); same([c.maker, c.name, c.kind], ['glyph', 'FIRE/ICE ENERGY', 'energy'], 'the card'); ok(/PAYS AS FIRE OR AS ICE/.test(c.text), c.text);
        same(J('[energyElementOk("fire+ice"), energyHeldElements().indexOf("fire+ice") < 0]'), [false, true], 'not an element');
        same(run('(() => { equipReset(); energyAdd("fire+ice", 2); const f = followers.find(x => !x.evolved) || followers[0]; return energyEvolveWhyNot(f, "fire+ice"); })()'), 'NO SUCH CARD', 'evolving');
    });

    group('ITS PACK');
    check('four of them and nothing else, for ◆60, any two of the elements found by chance; a box six for five', () => {
        same(J('[EQUIP_PACK_GLYPH.price, EQUIP_PACK_GLYPH.size, EQUIP_PACK_GLYPH.energy, equipPackOnSale(EQUIP_PACK_GLYPH), equipPackById("glyph") === EQUIP_PACK_GLYPH, equipPackDeals(EQUIP_PACK_GLYPH).length, shopBoxPrice(EQUIP_PACK_GLYPH)]'), [60, 0, 4, true, true, 0, 300], 'the pack');
        const r = J(`(() => { equipReset(); shardCount = 100; const had = JSON.stringify(energyStock), ids = equipPackOpen(5, EQUIP_PACK_GLYPH), L = equipPackLast, n = L.energy.length, all = L.energy.every(e => energyParts(e)); const held = L.energy.every(e => energyCount(e) === L.energy.filter(x => x === e).length); return [ids, 100 - shardCount, L.pack, n, all, held, Object.keys(energyMakers).length, equipPackWhyNot(EQUIP_PACK_GLYPH)]; })()`);
        same(r, [[], 60, 'glyph', 4, true, true, 0, 'NEED ◆20 MORE'], 'opened');
    });
    check('every pair of the elements found turns up, each about as often, and never one of an element not found', () => {
        const r = J(`(() => { const P = energyPackPool(), got = {}; let x = 7; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280; const N = 400 * P.length * (P.length - 1) / 2 / 4; for (let i = 0; i < N; i++) for (const e of energyPairRoll(rnd, 4)) got[e] = (got[e] || 0) + 1; return [P, got]; })()`), P = r[0], got = r[1], want = P.length * (P.length - 1) / 2;
        ok(P.length > 3, 'found ' + P); same(Object.keys(got).length, want, 'the pairs'); ok(Object.keys(got).every(k => k.split('+').every(e => P.indexOf(e) >= 0)), 'one not found'); const v = Object.values(got); ok(Math.min(...v) > 250 && Math.max(...v) < 600, 'uneven ' + Math.min(...v) + ' ' + Math.max(...v));
    });
    check('it takes its turn on the shelf with the seven; it is no chest\'s, robot\'s or Side Quest\'s prize (those give a pack with cards for a deck in it)', () => {
        same(J('SHOP_MAKERS.map(p => p.id)').slice(-2), ['newpeak', 'glyph'], 'the shelf'); same(J('[CHESTS.packs.indexOf("glyph"), EQUIP_PACKS_MAKER.some(p => p.id === "glyph"), equipPacksOpen().some(p => p.id === "glyph")]'), [-1, false, false], 'a prize');
    });
    check('one can be sold as an energy card is; it is no single: only its pack has it', () => {
        same(J(`(() => { equipReset(); decks.length = 0; energyAdd("fire+ice", 2); shardCount = 0; const k = "energy:fire+ice", a = [shopSellKeys().indexOf(k) >= 0, shopSellPrice(k), shopSellWhyNot(k), shopSinglesKeys().indexOf(k) >= 0]; shopSell(k); shardCount = 999; return a.concat(energyCount("fire+ice"), shopBuyWhyNot(k), shopBuy(k)); })()`), [true, 9, null, false, 1, 'ONLY IN GLYPH\'S PACK', false], 'the shop');
    });

    group('HELD, SAVED, IN A DECK');
    check('the stock keeps it after a save, and drops nonsense; listed after the elements, in their order', () => {
        same(J(`(() => { equipReset(); energyAdd("ice+toxic", 1); energyAdd("fire+ice", 3); const s = JSON.parse(JSON.stringify(energySaveCollect())); equipReset(); const gone = energyCount("fire+ice"); energySaveApply(Object.assign(s, { "ice+fire": 4, "fire+x": 2, "a+b": 1 })); return [gone, energyCount("fire+ice"), energyCount("ice+toxic"), Object.keys(energyStock).filter(k => /[+]/.test(k)).length, energyHeld().slice(-2)]; })()`), [0, 3, 1, 2, ['fire+ice', 'ice+toxic']], 'the stock');
    });
    check('a deck holds it as one energy card, counts it for both its elements, and it pays a card that asks either', () => {
        const id = J('tacticIds().filter(i => tacticNeedsOwn(i) === "ice" && !tacticBanned(i))[0]'); ok(id, 'no ICE card asks its own');
        const r = J(`(() => { equipReset(); decks.length = 0; const i = deckNew("T"), d = deckAt(i); energyAdd("fire+ice", 3); energyAdd("core", 3); tacticAdd(${JSON.stringify(id)}, 1); for (let k = 0; k < 3; k++) deckAdd(i, "energy:core"); const no = deckCanPay(d, "tactic:${id}"); deckAdd(i, "energy:fire+ice"); const yes = deckCanPay(d, "tactic:${id}"); deckAdd(i, "energy:fire+ice"); deckAdd(i, "energy:fire+ice"); deckAdd(i, "tactic:${id}");
            const s = JSON.parse(JSON.stringify(decksSaveCollect ? decksSaveCollect() : null)); return [no, yes, deckCount(d, "energy"), deckEnergyOf(d, "ice"), deckEnergyOf(d, "fire"), deckElements(d).sort(), deckFitReasons(d, "energy:fire+ice").some(x => /^PAYS FOR/.test(x)), JSON.stringify(s).indexOf("energy:fire+ice") >= 0]; })()`.replace('decksSaveCollect ? decksSaveCollect() : null', 'decks'));
        same(r, [false, true, 6, 3, 3, ['core', 'fire', 'ice'], true, true], 'the deck');
    });

    group('IN A BATTLE');
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); }; globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
        globalThis.__up = (() => { for (let k = 0; k < 4; k++) { if ((circuitHallPut('carrier_fire'), circuitChallenge('carrier_fire', true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; })();`);
    check('the battle is up, with THE DECK', () => { ok(run('__up') && run('cardBattleDeckOn()') && run('cardBattleStoreOn()'), 'no battle'); });
    check('on a follower of either of its two it matches (+10%); with the bank nothing lapses, so nothing is said of that, and with that rule off it says KEPT there and THIS ROUND ONLY on any other', () => {
        const r = J(`(() => { const [q, r, g] = _cbSquad(); _cb.en.on.set(q, ["fire+ice", "fire", "toxic+core"]); _cb.en.on.set(g, ["fire+ice"]); _cb.en.on.set(r, ["fire+ice"]); const m = [q, r, g].map(_cbEnMatching), k = [q, r, g].map(f => cardSpareSplit(f, _cb.en.on.get(f))), say = () => [q, r].map(f => (/KEPT$|THIS ROUND ONLY$/.exec(cardBattlePreview(q, "energy", "fire+ice", f).text) || [""])[0]), w = say(), was = CARD_BATTLE.enStick; CARD_BATTLE.enStick = false; const old = say(); CARD_BATTLE.enStick = was; return [m, k, w, old]; })()`);
        same(r, [[2, 0, 1], [[['fire+ice', 'fire'], ['toxic+core']], [[], ['fire+ice']], [['fire+ice'], []]], ['', ''], ['KEPT', 'THIS ROUND ONLY']], 'on them');
    });
    check('as the round ends it goes to the bank while there is room, as itself; with none it is STUCK on its creature, a padlock on it, and only that creature spends it (the owner, 2026-12-28: "it either goes to the bank if there\'s space, or it becomes locked onto the creature itself")', () => {
        const r = J(`(() => { const [q] = _cbSquad(), B = _cbStoreOf(_cb), cap = _cbStoreCap(_cb); _cb.en.on.clear(); for (const u of _cbSquad()) { u._cbStuck = null; u._cbTank = null; } B.length = 0; for (let i = 0; i < cap - 1; i++) B.push("core"); _cb.en.on.set(q, ["fire+ice", "fire+ice"]); const a = _cbEnSettle(_cb, _cbSquad()); const out = [cardBattleStickOn(), a, B.filter(x => x === "fire+ice").length, _cb.en.on.get(q), cardBattleStuckAt(q)]; B.length = 0; q._cbStuck = null; _cb.en.on.clear(); return out; })()`);
        same(r, [true, [1, 1], 1, ['fire+ice'], [0]], 'the round\'s end');
    });
    check('an element asked is paid by a plain card of it first, from the hand first, and by a pair when there is none; and only once', () => {
        const card = J('tacticIds().filter(i => tacticNeedsOwn(i) === "ice" && !tacticBanned(i) && tacticOwnCount(i) === 1 && CARD_CHANCE[i] && !CARD_CHANCE[i].team)[0]'), P = (hand, on) => J(`(() => { const f = _cbSquad()[1]; _cb.en.hand = ${JSON.stringify(hand)}; _cb.en.bank = []; _cb.en.on.set(f, ${JSON.stringify(on)}); const n = cardBattleCost(f, "chance", ${JSON.stringify(card)}), p = _cbEnPlan(f, "chance", ${JSON.stringify(card)}); return [n, p && p.hand, p && p.on]; })()`);
        ok(card, 'no such card'); const a = P(['fire+ice', 'ice', 'core', 'core'], []), n = a[0]; ok(n >= 3, card + ' costs ' + n); same(a[1][0], 1, 'the plain ICE first'); same(P(['core', 'fire+ice', 'core', 'core'], ['ice'])[1][0], 1, 'the hand\'s pair before the one on it');
        ok(P(['core', 'core', 'core', 'fire+core'], [])[1] === null, 'paid without ICE'); same(P(['core', 'core'], ['core', 'fire+ice'].concat(n > 4 ? ['core'] : []))[2].indexOf(1) >= 0, true, 'the pair on it');
    });
    check('a pair is spent as one energy, goes to the used pile as itself, and comes back as itself', () => {
        const r = J(`(() => { const f = _cbSquad()[0]; _cb.en.hand = []; _cb.en.bank = []; _cb.en.used = []; _cb.en.on.set(f, ["fire+ice", "fire+ice", "fire+ice"]); const paid = _cbEnPay(f, "move", null), n = paid.length, u = _cb.en.used.slice(); _cbEnRefund(f, paid); return [n, u, (_cb.en.on.get(f) || []).length, _cb.en.used.length]; })()`);
        ok(r[0] >= 1, 'nothing paid'); same(r[1], Array(r[0]).fill('fire+ice'), 'the used pile'); same([r[2], r[3]], [3, 0], 'given back');
    });
    check('the TEAM card that asks ELECTRIC takes a pair with it; ICE behind a card on ice counts it; FIRE to burn is one with FIRE', () => {
        const id = J('Object.keys(CARD_CHANCE).filter(i => CARD_CHANCE[i].team && CARD_CHANCE[i].teamEl === "electric")[0]');
        same(J(`(() => { _cb.en.bank = []; const n = cardTeamCost(_cb, ${JSON.stringify(id)}); _cb.en.hand = Array(n).fill("core"); const a = /NEEDS 1/.test(_cbTeamWhy(${JSON.stringify(id)})); _cb.en.hand[n - 1] = "fire+electric"; const b = /NEEDS/.test(_cbTeamWhy(${JSON.stringify(id)})); const paid = _cbTeamPay(1, "electric"); return [a, b, paid]; })()`), [true, false, ['fire+electric']], id);
        same(J('(() => { _cb.en.bank = ["fire+ice", "ice", "core"]; const n = cardIceBank(_cb); _cb.en.bank = []; return [n, cardIsFire("energy", "fire+ice"), cardIsFire("energy", "ice+core")]; })()'), [2, true, false], 'ice and fire');
    });
    check('a robot holding one (it can dig one up) pays with it for either, a plain card first', () => {
        same(J(`(() => { const R = _cb.rob, a = _ccForms()[0]; R.en.bank = []; R.en.hand = ["fire+ice", "ice", "core"]; R.en.on.delete(a); const can = _ccCan(a, 1, "fire"), no = _ccCan(a, 1, "toxic"), p = _ccPay(a, 1, "ice").slice(), q = _ccPay(a, 1, "ice").slice(); return [can, no, p, q, R.en.hand]; })()`), [true, false, ['ice'], ['fire+ice'], ['core']], 'a robot');
    });
    check('CONVERTER leaves one that is its own element\'s; SHED drops another element\'s first', () => {
        same(J('(() => { const f = _cbSquad()[2]; _cb.en.on.set(f, ["ice+core", "fire"]); const on = _cb.en.on.get(f), own = f.element; return on.filter(el => !energyIs(el, own)); })()'), ['fire'], 'its own');
        for (const [f, re] of [['js/cubeoptions.js', /if \(energyIs\(el, own\)\) continue/], ['js/habits.js', /a\.findIndex\(el => !energyIs\(el, f\.element\)\)/]]) ok(re.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f);
    });

    group('ITS LOOK');
    check('its card is THE SPLIT GEM, not the logo (the owner: "I don\'t like how glyph is just the whole card is the logo"): a baked picture for each of the 55 pairs, its tab and its two elements\' names live in their colours; the pack\'s foil is there', () => {
        const h = run('cardMakerFaceHTML({ el: "fire+ice", name: "FIRE/ICE" }, "glyph", { vars: "", col: "#fff" })'), els = J('ELEMENTS.map(e => e.id).filter(energyElementOk)'), pairs = els.flatMap((a, i) => els.slice(i + 1).map(b => a + '+' + b)); same(pairs.length, 55, 'the pairs');
        for (const p of pairs) { const f = run('cardEnergyFrame("glyph", ' + JSON.stringify(p) + ')'); ok(f === 'frame-glyph-energy-' + p.replace('+', '-') && fs.existsSync(path.join(ROOT, 'img/goods', f + '.webp')) && run('!!IMG_GOODS[' + JSON.stringify(f) + ']'), p + '\'s picture: ' + f); ok(run('energyPairId(...' + JSON.stringify(p.split('+')) + ')') === p, p + ' is written the other way round'); }
        ok(/frame-glyph-energy-fire-ice\.webp/.test(h) && h.indexOf(run('GLYPH_LOGO')) < 0 && /fc-band attach/.test(h) && />ENERGY</.test(h), 'its picture and its tab, no logo drawn over it');
        ok(/>FIRE</.test(h) && />ICE</.test(h), 'its names'); const ink = J('[cardElInk("fire"), cardElInk("ice")]'); ok(h.indexOf(ink[0]) >= 0 && h.indexOf(ink[1]) >= 0, 'its colours'); ok(run('packHasArt("glyph")') && fs.existsSync(path.join(ROOT, 'img/packs/glyph.webp')), 'its foil');
    });
    check('dragged, it is half of one gem and half of the other', () => { const o = J('cardOrbOf(null, "energy", "fire+ice", null)'); ok(/energy_fire/.test(o.icon) && /energy_ice/.test(o.icon) && (o.icon.match(/clip-path=/g) || []).length === 2, 'its two halves'); same(o.name, 'FIRE/ICE', 'its name'); });
    check('as a gem it shows both icons on both colours', () => { const s = run('energyIcon("fire+ice", 13)'); ok(/viewBox="0 0 44 24"/.test(s) && (s.match(/<g/g) || []).length >= 2, 'the gem'); same(J('[energyDuo("fire+ice"), energyDuo("fire")]'), [{ cls: ' duo', css: ';--e2:#99ddff' }, { cls: '', css: '' }], 'its ground'); });

    console.log(failures ? '\nglyph.js: ' + failures + ' FAILED' : '\nglyph.js: all checks pass'); failLoudExit(failures);
})().catch(failLoudCatch);
