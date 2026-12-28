// ENERGY CARDS (docs/ENERGY-CARDS.md; js/energy.js; the owner, 2026-11-09: "a resource system that's been at the heart of most of the games I've ever played"). A follower's element comes from an energy card it holds;
// at level 8 with one it evolves (the card used up; by sacrifice, the Instinct game's, at any level since 2026-12-20); an evolved follower's three slots: its own element's cards unlock its second attack, then its Ultimate; another element's, a hybrid (not designed yet).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?oldsewers'));   /* (THE OLD SEWERS' purification gates these checks: since 2026-12-07 what it opened is open from the start, tests/underground.js; the gate is held here with the suites' switch, js/facilitymap.js OLD_SEWERS_ON) */
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false;
        globalThis.__mk = (role, el) => { spawnFollowerAtCrystal(el || 'fire', role || 'brawler'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; return f; };
        globalThis.__clear = () => { actors = actors.filter(a => !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; energyReset(); };`);

    group('THE RULES (js/energy.js)');
    check('the owner\'s numbers: 1 slot unevolved, 3 evolved, level 8 with the slots (any level by sacrifice since 2026-12-20: ENERGY.evolveLevel 1), 2 a pack; the second attack with 1 card of its element, an extra attack with 2, the Ultimate with 3 (since build 2026-11-13u); "none" is no element a card can be', () => {
        same(J('[ENERGY.unevolvedSlots, ENERGY.evolvedSlots, ENERGY.evolveLevel, ENERGY.altNeeds, ENERGY.alt2Needs, ENERGY.ultNeeds].join()'), '1,3,1,1,2,3', 'the numbers (evolveLevel 1: AT ANY LEVEL, the owner, 2026-12-20)');
        same(J('EVOLVE_LEVEL'), 8, 'the evolution level'); same(J('energyElementOk(ENERGY_NONE)'), false, '"none" as a card'); same(J('energyElementOk("fire") && energyElementOk("blossom")'), true, 'fire and BLOOM as cards');
    });

    group('OWNING THEM: counted copies; put in a slot it leaves you, taken out it comes back');
    check('an unevolved follower has 1 slot; a card put in it gives it the card\'s element and leaves your stock; taken out, it comes back and the follower has no element', () => {
        const r = J(`(function(){ __clear(); const f = __mk('brawler'); energyStart(f, null); energyAdd('ice', 2); const o = { slots0: energySlots(f).length, el0: f.element };
            o.put = energyPut(f, 0, 'ice'); o.el1 = f.element; o.stock1 = energyCount('ice'); o.swap = energyPut(f, 0, 'fire'); o.whyFire = energyWhyNot(f, 0, 'fire');
            o.out = energyPut(f, 0, null); o.el2 = f.element; o.stock2 = energyCount('ice'); o.bucket = (followerByElement[ENERGY_NONE] || []).includes(f); return o; })()`);
        same(r.slots0, 1, 'slots'); same(r.el0, 'none', 'its element with no card'); same(r.put, true, 'put'); same(r.el1, 'ice', 'its element with an ICE card'); same(r.stock1, 1, 'your ICE cards after');
        same(r.swap, false, 'a card you hold none of went in'); same(r.whyFire, 'NO FIRE ENERGY CARD', 'why not'); same(r.out, true, 'taken out'); same(r.el2, 'none', 'its element after'); same(r.stock2, 2, 'your ICE cards back');
    });

    group('EVOLVING: at level 8 with an energy card, on its own; the card used up; the element its own for good');
    check('at level 8 without a card it does not evolve; with one it does, the card is used up (not back in your stock), it has 3 empty slots and keeps its element', () => {
        const r = J(`(function(){ __clear(); const f = __mk('brawler'); energyStart(f, null); f.level = 8; const o = { none: evoCheck(f) };
            energyAdd('fire', 1); energyPut(f, 0, 'fire'); o.at7 = (f.level = 7, evoCheck(f)); f.level = 8; o.at8 = evoCheck(f); o.evolved = f.evolved || null; o.el = f.element; o.slots = energySlots(f); o.stock = energyCount('fire'); return o; })()`);
        same(r.none, false, 'evolved with no card'); same(r.at7, false, 'evolved at level 7'); same(r.at8, true, 'did not evolve at 8 with a card'); ok(r.evolved, 'no form'); same(r.el, 'fire', 'its element');
        same(r.slots.join(), ',,', 'its three slots (empty: the card used up)'); same(r.stock, 0, 'the card came back');
    });

    group('UNLOCKS: its own element\'s cards, its second attack then its Ultimate; another element\'s, a hybrid (not designed yet)');
    check('an evolved follower with no card: second attack and Ultimate locked; 1 of its element: its second attack; 2: its extra attack where its form has one (the Static Orb); 3: its Ultimate; another element\'s card: a hybrid, unlocking nothing yet', () => {
        const r = J(`(function(){ __clear(); const f = __mk('sniper', 'fire'); f.evolved = 'embercowl'; energyEvolved(f);   /* (the Ember Hood: a form with no extra attack; the Quillstone has EMBER SLASH since build 2026-11-13v) */ const d = evolvedDef(f), mv = evoMoveIds(d)[0], o = {};
            const st = () => [evoMoveAllowed(f, d, mv), !!followerUltimate(f), !!followerUltLocked(f), energyHybrids(f).join('+')].join('/');
            o.none = st(); energyAdd('fire', 3); energyAdd('ice', 1);
            energyPut(f, 0, 'ice'); o.hybrid = st(); energyPut(f, 1, 'fire'); o.one = st(); energyPut(f, 2, 'fire'); o.two = st(); energyPut(f, 0, 'fire'); o.three = st(); o.roles3 = [0, 1, 2].map(i => energySlotRole(f, i)).join('|'); energyPut(f, 0, 'ice');
            const so = __mk('brawler', 'electric'); so.evolved = 'staticorb'; energyEvolved(so); const sd = evolvedDef(so), sm = evoMoveIds(sd); energyAdd('electric', 3); const sx = () => sm.map(id => evoMoveAllowed(so, sd, id)).join(); o.extra = [sx()]; energyPut(so, 0, 'electric'); o.extra.push(sx()); o.extraRole1 = energySlotRole(so, 0); energyPut(so, 1, 'electric'); o.extra.push(sx()); o.extraRole2 = energySlotRole(so, 1); o.extraMoves = sm.length;
            o.altSet = followerAltSet(f, mv); o.pw = [energyPower(f)]; energyPut(f, 1, null); o.altOne = f.alt || null; o.pw.push(energyPower(f)); energyPut(f, 2, null); o.altIce = f.alt || null; o.pw.push(energyPower(f)); energyPut(f, 0, null); o.altAfter = f.alt || null; o.pwEgg = energyPower({ isFollower: true, element: 'fire', energy: ['fire'] }); o.roles = [0, 1, 2].map(i => energySlotRole(f, i)); return o; })()`);
        same(r.none, 'false/false/' + 'true/', 'no card (second attack / Ultimate / Ultimate locked / hybrids)');
        same(r.hybrid, 'true/false/true/ice', 'an ICE card on a FIRE form: its second attack (any card counts since build 2026-11-13y)'); same(r.one, 'true/false/true/ice', 'an ICE and a FIRE card: two cards, no Ultimate yet'); same(r.two, 'true/true/false/ice', 'an ICE and two FIRE cards: three cards, its Ultimate'); same(r.three, 'true/true/false/', 'three FIRE cards: its Ultimate'); same(r.roles3, 'UNLOCKS ITS SECOND ATTACK · MORE FIRE POWER|ONE MORE FOR ITS ULTIMATE · MORE FIRE POWER|UNLOCKS ITS ULTIMATE · MORE FIRE POWER', 'what each card is for (a form with no extra attack)');
        same(r.pw.join(), '1.25,1,0.25', 'its FIRE power with an ICE card and two, one and no FIRE cards (ENERGY.power: 0.25, 1, 1.25, 1.5)'); same(J('ENERGY.power.join()'), '0.25,1,1.25,1.5', 'the steps'); same(r.pwEgg, 1, 'an unevolved follower\'s power');; ok(r.altIce, 'its ICE card alone did not keep its second attack open');
        same(r.extraMoves, 2, 'the Static Orb\'s moves'); same(r.extra.join(' / '), 'false,false / true,false / true,true', 'a form with an extra attack: none, its second attack with 1 card, its extra attack with 2'); same(r.extraRole1, 'UNLOCKS ITS SECOND ATTACK · MORE ELECTRIC POWER', 'its first card'); same(r.extraRole2, 'UNLOCKS ITS EXTRA ATTACK · MORE ELECTRIC POWER', 'its second card');
        same(r.altSet, true, 'its second attack could not be chosen'); same(r.altOne, r.altOne && String(r.altOne), 'one FIRE card left: its second attack kept'); ok(r.altOne, 'one FIRE card left, yet it left its second attack'); same(r.altAfter, null, 'its last card taken out left it on a locked second attack');
    });

    group('PACKS (the owner, 2026-11-09: "Make the pack 50% less, but make 2 of the cards guaranteed energy cards, and 1 card guaranteed 3 rarity")');
    check('Pack 1 ◆100 and Series 2 ◆150 (step 5 of the Instinct battles, build 2026-11-17fw; ◆50 and ◆75 for 2 + 2 from build 2026-11-09s): 8 cards each, 4 of them energy cards and 4 their own, one of those the guaranteed Precision (the third rarity; Series 2\'s or better)', () => {
        const r = J(`EQUIP_PACKS.map(p => [p.id, p.price, p.size, p.energy, p.guaranteed.rarity, p.guaranteed.count, EQUIP_RARITIES.findIndex(x => x.id === p.guaranteed.rarity) + 1].join(':'))`);
        same(r.join(' '), 'pack1:100:4:4:precision:1:3 series2:150:4:4:precision:1:3 double8:40:2:0:unrefined:1:1', 'the packs');
    });
    check('opening a pack deals its 2 energy cards into your stock, of elements found, and its 2 own cards; over many rolls every element found comes up; BLOOM\'s only once the purification module is installed and has run (build 2026-11-09vv; the owner, 2026-11-10: "Need to add Bloom energy cards ASAP"), then as likely as any other, and a real pack deals them into your stock', () => {
        const r = J(`(function(){ __clear(); const Q = questState('purify'), q0 = [Q.installedAt, Q.purifiedAt]; Q.installedAt = 0; Q.purifiedAt = 0;
            shardCount = 1000; const ids = equipPackOpen(11, EQUIP_PACK), o = { ids: ids && ids.length, energy: equipPackLast.energy.length, stock: energyTotal(), paid: 1000 - shardCount };
            let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, el = {}; for (let i = 0; i < 2000; i++) for (const e of energyPackRoll(rnd, 2)) el[e] = 1; o.el = Object.keys(el).sort(); o.found = elementsFound().sort();
            Q.installedAt = 1; o.installedOnly = energyPackPool().indexOf('blossom') >= 0; Q.purifiedAt = 2;
            const n = {}; let all = 0; for (let i = 0; i < 6000; i++) for (const e of energyPackRoll(rnd, 2)) { n[e] = (n[e] || 0) + 1; all++; } o.after = Object.keys(n).sort(); o.share = n.blossom / all; o.kinds = o.after.length;
            __clear(); let packs = 0; for (let k = 0; k < 60 && !energyCount('blossom'); k++) { shardCount = 1000; equipPackOpen(101 + k, EQUIP_PACK); packs++; } o.real = [energyCount('blossom') > 0, packs, (equipPackLast.energy || []).indexOf('blossom') >= 0];
            Q.installedAt = q0[0]; Q.purifiedAt = q0[1]; return o; })()`);
        same(r.ids, 4, 'its own cards'); same(r.energy, 4, 'its energy cards'); same(r.stock, 4, 'your energy cards after'); same(r.paid, 100, 'what it cost');
        same(r.el.join(), r.found.join(), 'the elements dealt before the purification'); ok(r.el.indexOf('blossom') < 0, 'BLOOM dealt before the purification'); same(r.installedOnly, false, 'BLOOM dealt with the module installed but its cycle not run');
        same(r.after.join(), r.found.concat(['blossom']).sort().join(), 'the elements dealt after it'); ok(Math.abs(r.share - 1 / r.kinds) < 0.02, 'BLOOM not as likely as the rest after it: ' + r.share.toFixed(3) + ' of the cards, against ' + (1 / r.kinds).toFixed(3));
        same(r.real[0] && r.real[2], true, 'no BLOOM energy card into your stock from a real pack after it (' + r.real[1] + ' packs)');
    });

    group('THE RUN\'S, AND SAVED');
    check('the stock is saved and read back; NEW GAME clears it (equipReset); a follower\'s slots are in its record and come back with it', () => {
        const r = J(`(function(){ __clear(); energyAdd('toxic', 3); energyAdd('core', 1); const saved = energySaveCollect(); energyReset(); const after = energyTotal(); energySaveApply(saved);
            const o = { saved, after, back: energySaveCollect() }; energyAdd('flux', 1); equipReset(); o.newGame = energyTotal();
            const f = __mk('mage'); energyStart(f, null); energyAdd('flux', 1); energyPut(f, 0, 'flux'); const rec = followerRecord(f), g = followerBuild(rec); o.rec = rec.energy; o.g = [g.element, energySlots(g).join()]; return o; })()`);
        same(JSON.stringify(r.saved), '{"toxic":3,"core":1}', 'saved'); same(r.after, 0, 'cleared'); same(JSON.stringify(r.back), '{"toxic":3,"core":1}', 'read back'); same(r.newGame, 0, 'NEW GAME left the stock');
        same(JSON.stringify(r.rec), '["flux"]', 'its record'); same(r.g.join('|'), 'flux|flux', 'rebuilt from its record');
    });
    check('a follower saved before energy cards (no `energy` in its record): an unevolved one loses its element ("Start elementless"); an evolved one keeps it, its slots empty ("Lock them too")', () => {
        const r = J(`(function(){ const u = followerBuild({ element: 'ice', role: 'brawler', level: 5 }), e = followerBuild({ element: 'fire', role: 'brawler', level: 12, evolved: 'quillstone' });
            return { u: [u.element, energySlots(u).join()], e: [e.element, energySlots(e).join(), !!followerUltimate(e)] }; })()`);
        same(r.u.join('|'), 'none|', 'an unevolved follower from an old save'); same(r.e.join('|'), 'fire|,,|false', 'an evolved one');
    });

    group('WHERE ITS CARD COMES FROM: made of an element, with that element\'s card, free; a recruit with none (rule 12)');
    check('made of an element (a bred egg, the starting squad, a test squad), it holds that element\'s card and your stock is untouched; made as NO ELEMENT, its slot is empty, it is in the NO ELEMENT bucket, named by its role, a clear unlit egg', () => {
        const r = J(`(function(){ __clear(); spawnFollowerAtCrystal('ice', 'brawler'); const a = followers[followers.length - 1]; spawnFollowerAtCrystal(ENERGY_NONE, 'sniper'); const b = followers[followers.length - 1];
            return { a: [a.element, energySlots(a).join(), (followerByElement.ice || []).includes(a)], stock: energyTotal(), b: [b.element, energySlots(b).join(), (followerByElement.none || []).includes(b), unitTypeLabel(b), hdEggSheet(b)] }; })()`);
        same(r.a.join('|'), 'ice|ice|true', 'made of ICE'); same(r.stock, 0, 'your stock'); same(r.b.join('|'), 'none||true|MAGE|egg_neutral', 'made of NO ELEMENT');
    });
    check('the roster\'s RECRUIT gives a follower of NO ELEMENT; a scripted recruit that asks for an element gets it with its card (a recruitment post gave one of its own element with that element\'s card until the posts were removed, 2026-11-24)', () => {
        const r = J(`(function(){ __clear(); shardCount = 5000; recruitFollower(); const a = followers[followers.length - 1]; recruitFollower('sniper', 'fire'); const b = followers[followers.length - 1];
            return { a: [a.element, energySlots(a).join()], b: [b.element, energySlots(b).join()], stock: energyTotal() }; })()`);
        same(r.a.join('|'), 'none|', 'a RECRUIT'); same(r.b.join('|'), 'fire|fire', 'a scripted FIRE recruit'); same(r.stock, 0, 'your stock');
    });
    check('breeding: a parent of NO ELEMENT gives none (the other\'s element; two of none, none); its egg holds the card of the element picked', () => {
        const r = J(`[breedElement({ element: 'none' }, { element: 'fire' }, () => 0.1), breedElement({ element: 'none' }, { element: 'fire' }, () => 0.9), breedElement({ element: 'none' }, { element: 'none' }, () => 0.3)]`);
        same(r.join('|'), 'fire|fire|', 'the offspring\'s element');
    });

    group('NO ELEMENT: never found or drawn, filtered by once it is yours, kept right in the table, its hits plain');
    check('not in the found pool, never a random pick (even with every element online), in the roster\'s filter only once one of yours has it; one table entry each, however often it is rebuilt', () => {
        const r = J(`(function(){ __clear(); const o = { found: elementsFound().includes('none'), owned0: elementsOwned().includes('none') }; unlockedElements = new Set(ELEMENTS.map(e => e.id)); let drew = 0;
            for (let i = 0; i < 300; i++) { if (modulationPick() === 'none') drew++; } for (let i = 0; i < 30; i++) { spawnFollowerAtCrystal(null, 'brawler'); if (followers[followers.length - 1].element === 'none') drew++; }
            unlockedElements = new Set(elementsFound()); __clear(); const f = __mk('brawler', ENERGY_NONE); rebuildFollowerTable(); rebuildFollowerTable(); o.drew = drew; o.owned1 = elementsOwned().includes('none'); o.bucket = followerByElement.none.filter(x => x === f).length; return o; })()`);
        same(r.found, false, 'NO ELEMENT found'); same(r.owned0, false, 'in the filter with none of yours'); same(r.drew, 0, 'NO ELEMENT drawn'); same(r.owned1, true, 'in the filter with one of yours'); same(r.bucket, 1, 'its entries in the table');
    });
    check('its hit is plain, ×1 against everything: its elemental part meets no row\'s Elemental (a robot\'s STATIC ORB\'s, a drone weak to it; a race\'s till the creatures went, 2026-12-11), no triangle and puts up no word (a FIRE follower\'s does)', () => {
        const r = J(`(function(){ __clear(); const n = __mk('brawler', ENERGY_NONE), f = __mk('brawler', 'fire'); f.stats = n.stats; f.personality = n.personality; f.role = n.role;
            const row = DMG_SUBCLASS[EQUIP_FORM_SUBCLASS.staticorb], keep = row.weak.slice(), tg = { isFollower: true, team: 'red', evolved: 'staticorb', element: 'flux', x: 0, y: 0 }, hit = (s, el) => dmgApply(tg, 10, s, el, DMG_HIT_MAIN);
            floatingTexts.length = 0; const n1 = hit(n, 'none'), f1 = hit(f, 'fire'); tg._dmgWordAt = undefined; const words = floatingTexts.map(t => t.text);
            row.weak = row.weak.filter(x => x !== 'elemental'); const n2 = hit(n, 'none'), f2 = hit(f, 'fire'); row.weak = keep;
            return { same: Math.abs(n1 - n2) < 1e-9, fireMoved: Math.abs(f1 - f2) > 1e-9, words: words.join(','), noneWord: words.some(w => /NO ELEMENT|NONE/.test(w)) }; })()`);
        same(r.same, true, 'the row\'s Elemental changed its hit'); same(r.fireMoved, true, 'a FIRE hit\'s elemental part met the row'); same(r.noneWord, false, 'a word for no element (' + r.words + ')');
    });

    group('WHAT THE ROSTER SAYS (js/cardsui.js energyRow: one row of chips and a line)');
    check('its line: an egg with a card, ITS ELEMENT; without, NO ELEMENT (and where cards come from when you hold none); an evolved one, what is open, and its hybrids; the row is drawn again when its slots or your stock change', () => {
        const r = J(`(function(){ __clear(); const u = __mk('brawler', 'fire'), n = __mk('brawler', ENERGY_NONE), e = __mk('brawler', 'fire'); e.evolved = 'quillstone'; energyEvolved(e); const o = {};
            o.egg = energyRowNote(u, false); o.none = energyRowNote(n, false); energyAdd('fire', 2); energyAdd('ice', 1); o.noneHeld = energyRowNote(n, true);
            const s0 = energySig(e); energyPut(e, 0, 'fire'); o.one = energyRowNote(e, true); energyPut(e, 1, 'ice'); o.hy = energyRowNote(e, true); o.sigMoved = s0 !== energySig(e); o.card = energyCardOf('ice').text; return o; })()`);
        same(r.egg, 'ITS ELEMENT · USED UP WHEN IT EVOLVES', 'an egg with a card'); same(r.none, 'NEUTRAL · NO ENERGY CARDS: THEY COME IN PACKS', 'one without, none held'); same(r.noneHeld, 'NEUTRAL · PUT AN ENERGY CARD IN', 'one without, some held');
        same(r.one, 'SECOND ATTACK OPEN · ULTIMATE LOCKED · FIRE POWER 100%', 'evolved, one of its own'); same(r.hy, 'SECOND ATTACK OPEN · ULTIMATE LOCKED · FIRE POWER 100% · 1 OF ANOTHER ELEMENT: NO POWER', 'and an ICE card'); same(r.sigMoved, true, 'the row\'s signature');
        same(r.card, 'ICE FOR AN EGG: IT EVOLVES WITH IT AT LV 8 (USED UP) · ICE FORMS: THEIR NEXT ATTACK', 'an energy card\'s words');
    });

    group('WHERE ELSE YOU PUT THEM (build 2026-11-10d; the owner: "You also need to be able to equip energy cards from the packs after you pull them, and from the pop-out menus as well. Fly-out menu for the roster")');
    check('a pack\'s reveal: EQUIP NOW under an energy card, on while you hold one of its element ("NONE LEFT · ALL IN SLOTS" once none is left); its pop-out takes the card by its id and lists every follower (not a clone); the squad member\'s fly-out card has an ENERGY row whose lists put a card in and take it out by the roster\'s rules', () => {
        const r = J(`(function(){ __clear(); const a = __mk('brawler', 'fire'), b = __mk('sniper', ENERGY_NONE), o = {}; energyAdd('ice', 1);
            o.card = (_ceCard('energy:ice') || {}).kind; o.bad = (_ceCard('energy:none') || {}).name || null; o.on = _cdEquipNowWhy(energyCardOf('ice')); o.off = _cdEquipNowWhy(energyCardOf('fire'));
            o.who = _ceWho(energyCardOf('ice')).length === followers.filter(f => !f.dead && f.isFollower === true && !f.isClone).length && _ceWho(energyCardOf('ice')).indexOf(b) >= 0; return o; })()`);
        same(r.card, 'energy', 'the pop-out does not take an energy card'); same(r.bad, 'NEUTRAL ENERGY', 'NEUTRAL has a card of its own (the owner, 2026-12-07; INSTINCT-BATTLES §9.31)'); same(r.on, null, 'EQUIP NOW is off while you hold one'); same(r.off, 'NONE LEFT · ALL IN SLOTS', 'EQUIP NOW with none left'); same(r.who, true, 'every follower, an elementless one too');
        const ui = rd('js/cardsui.js'), sf = rd('js/squadfly.js');
        ok(/if \(c\.kind === "energy"\) _cdClick\(eq, \(\) => \{ if \(!_cdEquipNowWhy\(c\)\) equipNowOpen\(c\.id\); \}\)/.test(ui), 'the reveal\'s button for an energy card'); ok(/const ok = energyPut\(who, slot, c\.el\);/.test(ui) && /energyWhyNot\(who, slot, c\.el\)/.test(ui), 'the pop-out does not use js/energy.js\'s rules');
        ok(/_sfEnergyDraw\(E, f\);/.test(sf) && /energyPut\(f, slot, id \? energyCardEl\(id\) : null\)/.test(sf), 'the fly-out card\'s ENERGY panel (build 2026-11-10e) and its tray');
    });

    group('A FALL AND THE CONVERSION');
    check('a follower that falls comes back with its energy cards', () => {
        const r = J(`(function(){ __clear(); respawnQueue.length = 0; if (typeof playerReviveFree !== 'undefined') globalThis.__rf = playerReviveFree; playerReviveFree = () => true; const f = __mk('brawler', 'core'); f.spawnProtection = 0; const uid = followerUid(f);
            const foe = { x: f.x + 1, y: f.y, team: 'red' }; for (let i = 0; i < 20 && !f.dead; i++) applyDamage(f, f.maxHealth, foe); render(); render(); const q = respawnQueue.filter(e => !e.isClone)[0], queued = q ? JSON.stringify(q.energy) : null;
            for (let i = 0; i < 260; i++) render(); const g = followers.find(x => x.uid === uid && !x.dead); playerReviveFree = globalThis.__rf; return { queued, back: g ? [g.element, energySlots(g).join()] : null }; })()`);
        same(r.queued, '["core"]', 'what its queue entry carries'); ok(r.back, 'it did not come back'); same(r.back.join('|'), 'core|core', 'it came back as');
    });
    check('the conversion (rule 13): an unevolved toxic follower\'s TOXIC card becomes a BLOOM one (so it is BLOOM, and saved so); an evolved one\'s toxic cards stay toxic, so its attacks lock until it holds BLOOM cards (the owner, 2026-11-09: "Only an egg\'s card"); its preview says so', () => {
        const r = J(`(function(){ __clear(); const Q = questState('purify'); Q.installedAt = 1; Q.purifiedAt = 2; const u = __mk('brawler', 'toxic'); const a = convertApply(u); const rec = followerRecord(u), g = followerBuild(rec);
            const e = __mk('brawler', 'toxic'); e.evolved = 'seeper'; energyEvolved(e); energyAdd('toxic', 2); energyPut(e, 0, 'toxic'); energyPut(e, 1, 'toxic'); const before = [energyAltOpen(e), energyUltOpen(e)].join(), preview = _cvMoves(convertPreview(e)); const b = convertApply(e);
            return { a: a.ok, u: [u.element, energySlots(u).join()], g: [g.element, energySlots(g).join()], b: b.ok, msg: b.msg, preview, e: [e.element, e.evolved, energySlots(e).join(), before, [energyAltOpen(e), energyUltOpen(e)].join(), energyHybrids(e).join('+')] }; })()`);
        same(r.a, true, 'the unevolved one converted'); same(r.u.join('|'), 'blossom|blossom', 'unevolved, after'); same(r.g.join('|'), 'blossom|blossom', 'unevolved, saved and read back');
        same(r.b, true, 'the evolved one converted'); same(r.e.join('|'), 'blossom|sundew|toxic,toxic,|true,false|true,false|toxic+toxic', 'evolved, after (its toxic cards are another element\'s on a BLOOM form)');
        ok(/ITS BLOOM POWER WAITS FOR BLOOM ENERGY CARDS/.test(r.msg), 'what it says after (its attacks stay open with its toxic cards, with no BLOOM power: build 2026-11-13y): ' + r.msg);
    });
    check('EXILE: the energy cards in its slots come back to your stock (the owner, 2026-11-09: "They come back to you")', () => {
        const r = J(`(function(){ __clear(); const u = __mk('brawler', 'ice'), e = __mk('brawler', 'fire'); e.evolved = 'quillstone'; energyEvolved(e); energyAdd('fire', 2); energyPut(e, 0, 'fire'); energyPut(e, 1, 'fire');
            const before = energyTotal(); const ok = [partyExile(u, true), partyExile(e, true)]; return { before, ok, after: energySaveCollect(), slots: [energySlots(u).join(), energySlots(e).join()] }; })()`);
        same(r.before, 0, 'your stock before'); same(r.ok.join(), 'true,true', 'exiled'); same(JSON.stringify(r.after), '{"fire":2,"ice":1}', 'your stock after'); same(r.slots.join('|'), '|,,', 'their slots');
    });

    group('EVOLVING BY SACRIFICE (INSTINCT\'s step 6, build 2026-11-17fx; docs/INSTINCT-BATTLES.md §2.3 rule 12, §9.7; js/energy.js energyEvolve): no slots, a stock; you evolve a follower at any level (since 2026-12-20; level 8 or above before) for a card given up for good');
    check('the rule reads the address once (ENERGY.sacrifice, from ENGINE_PLAN.instinct as CARD_BATTLE\'s); under it no follower has a slot, the card a maker brings goes to your stock and the follower has no element; a rival keeps its element', () => {
        ok(/ENERGY\.sacrifice = typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN\.instinct === true;/.test(rd('js/energy.js')), 'the rule is not read from the engine plan');
        const r = J(`(function(){ ENERGY.sacrifice = true; __clear(); const f = __mk('brawler', 'fire'), o = { el: f.element, slots: energySlots(f).length, stock: energyCount('fire'), rec: energyRecord(f).length, sig: energySig(f) };
            const rv = spawnFollowerAtCrystal('ice', 'sniper', true); o.rival = [rv.element, rv.team, energyCount('ice')]; actors = actors.filter(a => a !== rv); ENERGY.sacrifice = false; return o; })()`);
        same(r.el, 'none', 'its element'); same(r.slots, 0, 'its slots'); same(r.stock, 1, 'the FIRE card it came with, in your stock'); same(r.rec, 0, 'its record\'s slots'); same(r.rival.join(), 'ice,red,0', 'a rival of THE CIRCUIT');
    });
    check('why not, and the deed: AT ANY LEVEL (the owner, 2026-12-20: "Any level, still an energy chip", "Keeps its level"): at level 1 with a card of an element its class has a form in, it evolves into that form, the card gone from the stock for good, its element its own; a card you hold none of, NO ... ENERGY CARD; evolved, EVOLVED ALREADY; nothing evolves on its own (evoCheck); with the slots, NOT THIS GAME', () => {
        const r = J(`(function(){ ENERGY.sacrifice = true; __clear(); const f = __mk('brawler', ENERGY_NONE), o = {}; energyAdd('fire', 2); energyAdd('ice', 1);
            f.level = 1; f.xp = xpForLevel(1); o.auto = evoCheck(f); o.at8 = [energyEvolveWhyNot(f, null), energyEvolveWhyNot(f, 'fire'), energyEvolveWhyNot(f, 'electric'), energyEvolveWhyNot(f, 'none'), energyEvolveReady(f)].join('|');
            o.xp = xpEvoText(xpProgress(f)); o.ok = energyEvolve(f, 'fire'); o.lv = [f.level, f.xp === xpForLevel(1)].join(); o.after = [f.evolved, f.element, energyCount('fire'), energyCount('ice'), energySlots(f).length, energyEvolveWhyNot(f, 'fire'), energyAltOpen(f), energyUltOpen(f), energyPower(f), xpEvoText(xpProgress(f))].join();
            const g = __mk('sniper', ENERGY_NONE); g.level = 9; g.xp = xpForLevel(9); o.g = [energyEvolve(g, 'ice'), g.evolved, g.element, energyCount('ice')].join(); o.bucket = (followerByElement.ice || []).includes(g) && !(followerByElement[ENERGY_NONE] || []).includes(g);
            const h = __mk('camper', ENERGY_NONE); h.level = 3; h.xp = xpForLevel(3); o.h = xpEvoText(xpProgress(h)); o.hNote = energyRowNote(h, true, energyEvolveReady(h));
            const ph = _cb.phase; CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; o.ruleOn = energyEvolveWhyNot(h, null); _cb.phase = 'on'; o.inBattle = energyEvolveWhyNot(h, null); _cb.phase = ph; CARD_BATTLE.on = false; CARD_BATTLE.force3d = false;   // (the game's rule is not a battle: only one under way refuses)
            ENERGY.sacrifice = false; o.off = energyEvolveWhyNot(h, 'fire'); return o; })()`);
        same(r.auto, false, 'it evolved on its own'); same(r.at8, '||NO ELECTRIC ENERGY CARD|NO SUCH CARD|true', 'at level 1: ready, FIRE can be asked, ELECTRIC (no card held) cannot, none is no card');
        same(r.xp, 'READY TO EVOLVE · GIVE UP AN ENERGY CHIP', 'its XP line at 1'); same(r.ok, true, 'it did not evolve'); same(r.lv, '1,true', 'it keeps its level (1) and its XP'); same(r.after, 'quillstone,fire,1,1,0,EVOLVED ALREADY,true,true,1,', 'after: the Quillstone, FIRE, one FIRE card gone, no slots, attacks open, power 1, no XP line');
        same(r.g, 'true,rimestar,ice,0', 'a Mage of NO ELEMENT given an ICE card: the Rimestar'); same(r.bucket, true, 'the table of followers by element'); same(r.h, 'READY TO EVOLVE · GIVE UP AN ENERGY CHIP', 'a level 3 follower\'s XP line');
        same(r.hNote, 'NEUTRAL · READY: TAP A CARD TO GIVE IT UP · IT TAKES THAT ELEMENT\'S FORM FOR GOOD', 'its roster line'); same(r.ruleOn, null, 'card battles as the game\'s rule, no battle under way: not refused as a battle'); same(r.inBattle, 'NOT IN A BATTLE', 'a battle under way'); same(r.off, 'NOT THIS GAME', 'with the slots');
    });
    check('AT ANY LEVEL (the owner, 2026-12-20: "Any level, still an energy chip", "Anywhere out of battle", "Keeps its level", "Yes, eggs too"): an egg evolves the moment you have it, with the chip it came with (a GROUND egg, a Mage: the ADOBE), at its level; never in a battle under way; without a chip of the element it cannot', () => {
        const r = J(`(function(){ ENERGY.sacrifice = true; __clear(); const o = {}; const e = __mk('sniper', 'ground'), lv = e.level;
            o.egg = [e.element, e.evolved || null, energyCount('ground'), energyEvolveReady(e)].join();
            const ph = _cb.phase; _cb.phase = 'on'; o.mid = [energyEvolveWhyNot(e, 'ground'), energyEvolve(e, 'ground'), e.evolved || null, energyCount('ground')].join(); _cb.phase = ph;
            o.none = [energyEvolveWhyNot(e, 'fire'), energyEvolve(e, 'fire'), e.evolved || null].join();
            o.done = [energyEvolve(e, 'ground'), e.evolved, e.element, e.role, energyCount('ground'), e.level === lv].join();
            const t = __mk('brawler', ENERGY_NONE); t.level = 1; t.xp = xpForLevel(1); energyStock = {}; o.empty = [energyEvolveReady(t), energyEvolveWhyNot(t, 'fire'), energyEvolve(t, 'fire'), t.evolved || null].join();
            energyAdd('fire', 1); o.fire = [energyEvolve(t, 'fire'), t.evolved, t.element, t.level, energyCount('fire')].join();
            ENERGY.sacrifice = false; return o; })()`);
        same(r.egg, 'none,,1,true', 'the egg as you get it: no element, its GROUND chip in your stock, ready at once');
        same(r.mid, 'NOT IN A BATTLE,false,,1', 'in a battle under way: refused, the chip kept'); same(r.none, 'NO FIRE ENERGY CARD,false,', 'without a FIRE chip: not into FIRE');
        same(r.done, 'true,adobe,ground,sniper,0,true', 'out of the battle: the ADOBE, GROUND, its class, the chip given up, its level kept');
        same(r.empty, 'true,NO FIRE ENERGY CARD,false,', 'a level 1 follower with no chip: ready, but it cannot'); same(r.fire, 'true,quillstone,fire,1,0', 'given a FIRE chip: the Quillstone (its class\'s FIRE form) at level 1');
    });
    check('the screens: the roster\'s row is EVOLVE (a chip for each element you hold, lit when it is ready, each opening the picker; NO ENERGY CARDS when you hold none; an evolved one\'s ENERGY line); an energy card gets no EQUIP NOW and says what it is for; the INFO page, the recruit\'s words and the Infodex say the new rule', () => {
        const r = J(`(function(){ ENERGY.sacrifice = true; __clear(); const f = __mk('brawler', ENERGY_NONE), o = {}; f.level = 8; f.xp = xpForLevel(8);
            const ce = document.createElement, rec = tag => ({ tag, className: '', textContent: '', kids: [], style: { setProperty() {} }, setAttribute() {}, addEventListener() {}, appendChild(c) { this.kids.push(c); } });   // (the stub keeps no children: a recording element for the row)
            const chips = () => { document.createElement = rec; try { return energyRow(f, 'cc-en').kids.map(n => n.className + ':' + n.textContent + (n.disabled ? ' OFF' : '')); } finally { document.createElement = ce; } };
            o.none = chips(); energyAdd('fire', 2); energyAdd('ice', 1); o.held = chips(); f.level = 1; o.low = chips(); f.level = 8;
            const cp = cardPickOpen; let got = null; cardPickOpen = x => { got = x; return true; }; try { o.pick = energyEvolvePick(f, 'fire'); } finally { cardPickOpen = cp; }   // (the picker itself draws in a real browser: what it is asked to show)
            o.pickCards = got ? got.cards.map(c => c.name + ' / ' + c.text) : null; o.pickNote = got ? [got.title, got.sub, got.noEmpty, got.note].join('|') : null; o.pickWhy = got ? got.why(got.cards[0]) : null;
            o.equip = [_cdEquipNowWhy(energyCardOf('fire')), _cdEnergyNoSlots(energyCardOf('fire')), equipNowOpen('energy:fire')]; o.card = energyCardOf('ice').text;
            o.info = unitInfo(f).attacks.filter(a => a.h === 'NO ELEMENT').map(a => a.note.slice(0, 60) + (a.note.indexOf('It is ready now.') >= 0 ? ' READY' : ''));
            energyEvolve(f, 'fire'); o.evolved = chips(); o.power = unitInfo(f).attacks.some(a => / POWER · /.test(a.h));
            const dex = typeof infoEntries === "function" ? infoEntries().filter(e => e.id === 'energy' || e.id === 'evolution').map(e => e.id + ': ' + e.sub) : null; o.dex = dex;
            ENERGY.sacrifice = false; return o; })()`);
        same(r.none.join('|'), 'cc-en-k:EVOLVE|cc-en-s:NO ENERGY CARDS OFF|cc-en-n:NEUTRAL · READY TO EVOLVE: IT NEEDS AN ENERGY CARD TO GIVE UP · THEY COME IN PACKS', 'the row with no cards held');
        same(r.held.join('|'), 'cc-en-k:EVOLVE|cc-en-s on:FIRE ×2|cc-en-s on:ICE ×1|cc-en-n:NEUTRAL · READY: TAP A CARD TO GIVE IT UP · IT TAKES THAT ELEMENT\'S FORM FOR GOOD', 'the row with cards held, ready');
        same(r.low.join('|'), r.held.join('|'), 'the row at level 1, as at 8 (no level asked since 2026-12-20)');
        same(r.pick, true, 'the picker did not open'); same(r.pickCards.join('|'), 'FIRE ENERGY ×2 / GIVE ONE UP FOR GOOD · BRAWLER EVOLVES INTO THE QUILLSTONE · HOT TEMPER: The less health it has left, the harder it hits: up to 50% harder when it is nearly down.|ICE ENERGY ×1 / GIVE ONE UP FOR GOOD · BRAWLER EVOLVES INTO THE FROST MAW · COLD SNAP: Enemies next to it when the round begins MOVE 1 hex fewer that round (never under 1). With SLOWED, only the worse of the two counts.', 'the picker\'s cards');
        same(r.pickNote, 'EVOLVE · BRAWLER|GIVE UP ONE ENERGY CARD FOR GOOD · IT TAKES THAT ELEMENT AND ITS FORM|true|TAP A CARD TO GIVE IT UP · IT CANNOT BE UNDONE', 'the picker\'s words'); same(r.pickWhy, null, 'the FIRE card cannot be picked');
        same(r.equip.join(), 'IN YOUR STOCK,true,false', 'EQUIP NOW on an energy card'); ok(/const now = _cdEnergyNoSlots\(c\) \? \[\] :/.test(rd('js/cardsui.js')) && /if \(_cdEnergyNoSlots\(c\)\) \{ slot\.appendChild\(_cdEl\("div", "cd-worn cr-tag new", "ENERGY CHIP · YOU HOLD "/.test(rd('js/cardsui.js')), 'the collection\'s stage and the reveal leave EQUIP NOW off an energy card'); same(r.card, 'IN YOUR DECK FOR A BATTLE: ICE FOR AN ATTACK · GIVEN UP FOR GOOD: A FOLLOWER AT ANY LEVEL EVOLVES INTO ITS ICE FORM', 'an energy card\'s words');
        same(r.info.join('|'), 'At any level, out of a battle, EVOLVE it from the roster or  READY', 'the INFO page (its first 60 letters, and that it is ready)');
        same(r.evolved.join('|'), 'cc-en-k:ENERGY|cc-en-n:ITS ATTACKS COST ENERGY FROM YOUR HAND · YOU HOLD 12', 'an evolved one\'s row (2 and the 10 NEUTRAL a game starts with, §9.31)'); same(r.power, false, 'ELEMENTAL POWER on the INFO page');
        ok(r.dex && /^energy: Your stock/.test(r.dex.find(x => /^energy/.test(x)) || '') && /At any level, for an energy chip you give up/.test(r.dex.find(x => /^evolution/.test(x)) || ''), 'the Infodex: ' + JSON.stringify(r.dex));
        ok(/"AT ANY LEVEL, GIVE UP AN ENERGY CHIP TO EVOLVE IT"/.test(rd('js/recruit.js')), 'the recruit\'s words');
    });
    check('OLD SAVES (docs/DEALT-CARDS.md §6.4.49): a follower rebuilt from a record with cards in its slots gives them back to the stock (after the stock itself is put back: the followers come first, js/facilityplay.js); an evolved one keeps its element, an unevolved one has none; a save written under the rule has no slots', () => {
        const r = J(`(function(){ ENERGY.sacrifice = true; __clear(); const o = {};
            const a = followerBuild({ element: 'ice', energy: ['ice'], level: 5, role: 'brawler' }), b = followerBuild({ element: 'fire', evolved: 'quillstone', energy: ['fire', null, 'ice'], level: 10, role: 'brawler' }), c = followerBuild({ element: 'fire', level: 5, role: 'brawler' });
            o.a = [a.element, String(a.evolved || null), energySlots(a).length].join(); o.b = [b.element, b.evolved].join(); o.c = c.element; o.back = _energyBack.slice().join();
            energySaveApply({ fire: 1 }); o.stock = [energyCount('ice'), energyCount('fire'), _energyBack.length].join(); o.rec = JSON.stringify(energyRecord(b)); o.saved = JSON.stringify(energySaveCollect());
            ENERGY.sacrifice = false; return o; })()`);
        same(r.a, 'none,null,0', 'an unevolved follower with an ICE card in its slot'); same(r.b, 'fire,quillstone', 'an evolved one'); same(r.c, 'none', 'one from before energy cards'); same(r.back, 'ice,fire,ice', 'the cards waiting for the stock');
        same(r.stock, '2,2,0', 'the stock after: the save\'s FIRE card and the three back'); same(r.rec, '[]', 'its record under the rule'); same(r.saved, '{"fire":2,"ice":2,"none":10,"_neutral":1}', 'the stock saved (a saved game from before NEUTRAL gets its 10 once: §9.31)');
    });

    group('WATER (docs/WATER-LINE.md stage 4)');
    check('a WATER card exists: held, slotted, saved and drawn with its glyph, gem and world; never dealt in a pack (water stays unfound till stage 5)', () => {
        const r = J(`(function(){ __clear(); const e = __mk('brawler', 'water'); e.evolved = 'hydrastone'; energyEvolved(e); const add = energyAdd('water', 2), put = energyPut(e, 0, 'water');
            const card = energyCardOf('water'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, dealt = {}; for (let i = 0; i < 3000; i++) for (const x of energyPackRoll(rnd, 2)) dealt[x] = 1;
            return { add, put, slot: energySlots(e)[0], saved: energySaveCollect(), name: card && card.name, glyph: !!ENERGY_GLYPHS.water, world: !!ENERGY_WORLD.water, dealt: !!dealt.water, found: elementsFound().includes('water') }; })()`);
        same(JSON.stringify([r.add, r.put, r.slot, r.saved, r.name]), '[true,true,"water",{"water":1},"WATER ENERGY"]', 'held, slotted, saved, named');
        same(JSON.stringify([r.glyph, r.world, r.dealt, r.found]), '[true,true,false,false]', 'its glyph and world; not dealt, not found');
        ok(fs.existsSync(path.join(ROOT, 'img/cards/energy_water.png')), 'its gem (design/cards/energy/bake.js)');
    });

    group('GROUND (docs/GROUND-LINE.md §5.8, its stage 4; the owner, 2026-12-12: "GROUND: clod of cracked dirt", "GROUND: quick drafts")');
    check('a GROUND card exists: held, slotted, saved and drawn with its glyph, gem and world; never dealt in a pack (GROUND stays unfound till its stage 5)', () => {
        const r = J(`(function(){ __clear(); const e = __mk('brawler', 'ground'); e.evolved = 'dustjaw'; energyEvolved(e); const add = energyAdd('ground', 2), put = energyPut(e, 0, 'ground');
            const card = energyCardOf('ground'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, dealt = {}; for (let i = 0; i < 3000; i++) for (const x of energyPackRoll(rnd, 2)) dealt[x] = 1;
            return { add, put, slot: energySlots(e)[0], saved: energySaveCollect(), name: card && card.name, glyph: !!ENERGY_GLYPHS.ground, world: !!ENERGY_WORLD.ground, dealt: !!dealt.ground, found: elementsFound().includes('ground') }; })()`);
        same(JSON.stringify([r.add, r.put, r.slot, r.saved, r.name]), '[true,true,"ground",{"ground":1},"GROUND ENERGY"]', 'held, slotted, saved, named');
        same(JSON.stringify([r.glyph, r.world, r.dealt, r.found]), '[true,true,false,false]', 'its glyph and world; not dealt, not found');
        ok(fs.existsSync(path.join(ROOT, 'img/cards/energy_ground.png')), 'its gem, the clod (design/cards/energy/bake.js)');
    });

    group('NEUTRAL ENERGY (the owner, 2026-12-07: "a neutral energy card", "10 at the start", "super hyper rare. You never get another one", "a 3-D hexagon"; docs/INSTINCT-BATTLES.md §9.31)');
    check('its card: NO ELEMENT is called NEUTRAL and has a card of its own, held, decked and saved, never an element (no slot, no evolving); its gem and world', () => {
        const r = J(`(function(){ const o = {}; const sac = ENERGY.sacrifice; ENERGY.sacrifice = true; __clear();
            o.card = [energyCardOk(ENERGY_NONE), energyElementOk(ENERGY_NONE), energyLabel(ENERGY_NONE), (energyCardOf(ENERGY_NONE) || {}).name, !!ENERGY_GLYPHS.none, !!ENERGY_WORLD.none, deckKeyOk('energy:none')].join();
            o.held = energyHeld().join() + '|' + energyHeldElements().join(); energyAdd('fire', 1); o.held2 = energyHeld().join() + '|' + energyHeldElements().join();
            const f = __mk('brawler', ENERGY_NONE); f.level = 8; f.xp = xpForLevel(8); o.evolve = energyEvolveWhyNot(f, ENERGY_NONE) + '|' + energyEvolve(f, ENERGY_NONE) + '|' + (f.evolved || '') + '|' + energyCount(ENERGY_NONE);
            ENERGY.sacrifice = sac; return o; })()`);
        same(r.card, 'true,false,NEUTRAL,NEUTRAL ENERGY,true,true,true', 'a card (not an element), its words, its symbol, its world, in a deck');
        same(r.held, 'none|', 'a new game holds NEUTRAL cards, none to evolve with'); same(r.held2, 'fire,none|fire', 'with a FIRE card: only FIRE evolves');
        same(r.evolve, 'NO SUCH CARD|false||10', 'a NEUTRAL card never evolves a follower ("No, needs an element"), and is kept');
    });
    check('the start: 10 in a new game of the Instinct game, a saved game from before given them once, never again (a save remembers), none in the 2D game; none in packs or the shop, never sold', () => {
        const r = J(`(function(){ const o = {}; const sac = ENERGY.sacrifice; ENERGY.sacrifice = true;
            energyReset(); o.fresh = energyCount(ENERGY_NONE) + ':' + JSON.stringify(energySaveCollect());
            energySaveApply({ fire: 1 }); o.old = energyCount(ENERGY_NONE) + ':' + energyCount('fire');
            energySaveApply({ none: 3, fire: 1, _neutral: 1 }); o.kept = energyCount(ENERGY_NONE); energySaveApply({ fire: 1, _neutral: 1 }); o.spent = energyCount(ENERGY_NONE); energySaveApply(null); o.none = energyCount(ENERGY_NONE);
            o.pool = energyPackPool().indexOf(ENERGY_NONE) + ':' + shopSinglesKeys().indexOf('energy:none');
            energySaveApply({ none: 2, fire: 1, _neutral: 1 }); o.sell = shopSellWhyNot('energy:none') + ':' + shopSellKeys().indexOf('energy:none') + ':' + (shopSellKeys().indexOf('energy:fire') >= 0);
            ENERGY.sacrifice = false; energyReset(); o.twoD = energyCount(ENERGY_NONE) + ':' + energyAdd(ENERGY_NONE, 1);
            ENERGY.sacrifice = sac; energyReset(); return o; })()`);
        same(r.fresh, '10:{"none":10,"_neutral":1}', 'a new game: 10, and the save remembers they were given');
        same(r.old, '10:1', 'a saved game from before: its cards, and the 10 once'); same(r.kept, 3, 'a save that has had them: its own count, no more');
        same(r.spent, 0, 'none left: none given again ("You never get another one")'); same(r.none, 10, 'no save at all: a fresh start');
        same(r.pool, '-1:-1', 'never in a pack, never a single in the shop'); same(r.sell, 'KEPT FOR GOOD · YOU NEVER GET ANOTHER:-1:true', 'never sold');
        same(r.twoD, '0:true', 'the 2D game starts with none (a card still holds there, unused)');
    });

    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
