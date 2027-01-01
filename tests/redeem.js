// CODE CARDS AND THE NAMING SYSTEM (js/redeem.js; build 2026-11-12e; the owner, 2026-11-12: "Go ahead and make a code card feature for my game." On the pack/card screen; a code typed in; the gift "a lvl 20
// mantis clone that's integrated with the mutator clones", the Tank; the codes "Kylie" or "frommatt"; its name "Emotional Support 💚": "add a naming system"; then "It shouldn't mention anything upon save, and it
// shouldn't be only once": a code can be typed as often as the player likes, and nothing on the screen speaks of saving).
//   a code gives its gift every time, however it is typed; an unknown code gives nothing and says so
//   the gift was a level 10 (the cap since build 2026-11-17gj; 20 before) mantis tank clone with the name, at the Crystal, till the clones went (2026-12-11): the codes give nothing now and say so
//   the name is what a unit is called (unitTypeLabel); it is cleaned (24 characters at most, no control characters); a follower's is saved with it and comes back from a fall (since 2026-12-11)
//   the Cards sheet's shop tab has the REDEEM A CODE box, and nothing in it speaks of saving or of once (not a look test: the page is the owner's to judge)
// Every number read here is the code's own, PROVISIONAL (the agent's reading of the answers, said in js/redeem.js).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; _fp.items = _fp.items.filter(i => !(i.fp === 'prop' && i.kind === 'sentry'));   // (no sentries: the chamber's would shoot the creatures)
        // (the fights are staged in the lower half of the Crystal Chamber, five tiles from the Crystal: a creature beside the Crystal chews on it and pays no heed to what bites it, js/predator.js)
        globalThis.__home = () => { player.x = player.targetX = player.visualX = crystal.x - 2; player.y = player.targetY = player.visualY = crystal.y + 5; player.fpPath = null; player.attackCooldown = 0; health = PLAYER_HITS; player.invuln = 0; };
        // a hit is a DROP of more than a point (a creature loses nothing on its own: js/game.js)
        globalThis.__hits = (u, n, each) => { const at = []; let h = u.health; for (let i = 0; i < n; i++) { render(); if (h - u.health > 1) { at.push(i); if (each) each(i); } h = u.health; } return at; };
        globalThis.__clear = () => { actors = actors.filter(a => !(!!a && !!a.isRival)); for (const f of followers) { f.x = crystal.x - 30; f.y = crystal.y; f.stance = 'hold'; f.job = { type: 'move', target: { x: f.x, y: f.y } }; }
            respawnQueue.length = 0; floatingTexts.length = 0; followerProjectiles.length = 0; playerAttackMode = false; gunHold = null; playerLockTarget = null; __home(); };
        globalThis.__class = id => { invReset(); playerClassKey = null; classPerks = new Set(); weaponReset(); if (id) classSet(id); };
        globalThis.__creature = (sp, cl, lv, dx, dy, still) => { const p = __foe(player.x + (dx === undefined ? 3 : dx), player.y + (dy || 0), { level: lv || 3, exact: true }); p.provoked = true; if (still) p.update = () => {}; return p; };
        globalThis.__frames = n => { for (let i = 0; i < n; i++) render(); };`);

    group('A CODE AND WHAT IT GIVES');
    check('"Kylie" and "frommatt" are still codes, in any case and with spaces round them, as often as typed, and give nothing now, saying so: their gift, a clone, went with the clones (2026-12-11; what they give instead is the owner\'s: docs/OPEN-QUESTIONS.md)', () => {
        const r = J(`(function(){ __clear(); __class('mutator'); const n0 = actors.length, f0 = followers.length, out = ['Kylie', 'kylie', '  FromMatt ', 'KYLIE'].map(c => redeemTry(c));
            return { ok: out.map(t => t.ok).join(), why: out.map(t => t.why).join('|'), made: actors.length - n0, fol: followers.length - f0, ids: [REDEEM_CODES.kylie, REDEEM_CODES.frommatt].join() }; })()`);
        same(r.ok, 'false,false,false,false', 'a try worked'); ok(/^(THIS CODE GIVES NOTHING FOR NOW\|?){4}$/.test(r.why), 'what it says: ' + r.why); same(r.made + ',' + r.fol, '0,0', 'something was made'); same(r.ids, 'emotional_support,emotional_support', 'the codes');
    });
    check('an unknown or empty code gives nothing and says so', () => {
        const r = J(`(function(){ __clear(); __class('mutator'); const a = redeemTry('hello'), b = redeemTry('   '), c = redeemTry(null); return { a: a.ok, aw: a.why, b: b.ok, c: c.ok }; })()`);
        ok(!r.a && !r.b && !r.c, 'it worked'); ok(/NOT A CODE/.test(r.aw), r.aw);
    });

    group('THE NAME');
    check('a name is cleaned: control characters out, 24 characters at most, trimmed; an empty or non-string name takes it away; the label is the name, in capitals', () => {
        const r = J(`(function(){ const u = { isFollower: true, element: 'fire', role: 'brawler' }, o = {}; o.a = unitSetNick(u, '  Mr\\u0007 Pinch ' + 'x'.repeat(40)); o.n = u.nick; o.len = u.nick.length; o.lab = unitTypeLabel(u); o.b = unitSetNick(u, '   '); o.gone = u.nick === undefined; o.c = unitSetNick(u, 12); o.kind = unitTypeLabel(u);
            const f = { isFollower: true, element: 'ice', role: 'sniper' }; unitSetNick(f, 'Ember'); o.f = unitTypeLabel(f); return o; })()`);
        ok(r.a, 'set'); ok(r.len <= 24 && !/[\u0000-\u001f]/.test(r.n), 'cleaned: ' + JSON.stringify(r.n)); ok(/^MR PINCH/.test(r.lab), 'the label: ' + r.lab); ok(!r.b && r.gone, 'empty name'); ok(!r.c, 'a non-string'); same(r.kind, 'FIRE BRAWLER', 'its kind again'); same(r.f, 'EMBER', 'a follower\'s name');
    });

    check('a follower\'s name is saved with it and comes back with it (2026-12-11: only a clone\'s was saved), from a save and from a fall; a save\'s odd name is cleaned or read past', () => {
        const r = J(`(function(){ spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1]; unitSetNick(f, 'Ember'); const rec = followerRecord(f), back = followerBuild(JSON.parse(JSON.stringify(rec)));
            const odd = followerBuild(Object.assign({}, rec, { nick: '  Fi\\u0007zz ' + 'y'.repeat(40) })), num = followerBuild(Object.assign({}, rec, { nick: 7 })), none = followerBuild(Object.assign({}, rec, { nick: undefined }));
            const o = { rec: rec.nick, back: back.nick, odd: odd.nick, oddLen: (odd.nick || '').length, num: num.nick === undefined, none: none.nick === undefined };
            f.health = 0; f.dead = true; render(); const q = respawnQueue.find(e => e.uid === f.uid); o.queued = q ? q.nick : null; if (q) { q.timer = 0; q.cbHold = false; q.rtHold = false; q.cbBack = true; } render(); render();
            const again = followers.find(x => x !== f && x.uid === f.uid && !x.dead); o.again = again ? again.nick : null; return o; })()`);
        same(r.rec, 'Ember', 'in its record'); same(r.back, 'Ember', 'back from the save'); ok(r.oddLen <= 24 && !/[\u0000-\u001f]/.test(r.odd || ''), 'an odd name cleaned: ' + JSON.stringify(r.odd)); ok(r.num && r.none, 'a name that is not a string, or none: none');
        same(r.queued, 'Ember', 'carried while it waits'); same(r.again, 'Ember', 'back from the fall');
    });

    group('THE WATER CODE (docs/WATER-LINE.md stage 5)');
    check('"WATER" gives a water egg at the Crystal, every time, in any case, for any class: an unevolved follower with a water energy card in its slot, its egg the tinted grey-crystal one', () => {
        const r = J(`(function(){ __clear(); __class('mutator'); const n0 = followers.length, a = redeemTry(' Water '), e = a.unit; __class('technomancer'); const b = redeemTry('WATER');
            return { ok: a.ok && b.ok, say: a.say, n: followers.length - n0, el: e && e.element, fol: !!(e && e.isFollower && followers.includes(e)), evo: !!(e && e.evolved), clone: !!(e && e.isClone), slot: e && energySlots(e).join(),
                near: e && Math.hypot(e.x - crystal.x, e.y - crystal.y) < 1, sheet: e && hdEggSheet(e), tint: HD_EGG_TINT.water, clones: actors.filter(x => x.isClone && !x.dead).length }; })()`);
        ok(r.ok, 'it did not work'); ok(/WATER EGG/.test(r.say), r.say); same(r.n, 2, 'eggs made by two tries'); same(r.el, 'water', 'its element'); ok(r.fol && !r.evo && !r.clone, 'not an unevolved follower: ' + JSON.stringify(r));
        same(r.slot, 'water', 'its energy slot'); ok(r.near, 'at the Crystal'); same(r.sheet, 'egg_neutral', 'its egg sheet'); same(r.tint, '#2f8cff', 'its tint'); same(r.clones, 0, 'clones made');
    });
    check('the egg grows by the normal rules: at the evolve level it becomes its role\'s water form (HYDRA STONE, TIDESTRIDER or DIVEPOD); before a run the code makes none', () => {
        const r = J(`(function(){ __clear(); __class('mutator'); const out = {}; for (const role of ['brawler', 'sniper', 'camper']) { const e = redeemTry('water').unit; e.role = role; const early = evoCheck(e); e.level = EVOLVE_LEVEL; out[role] = [early, evoCheck(e), e.evolved]; }
            gameState.running = false; const n = followers.length, t = redeemTry('water'); out.before = [t.ok, t.why, followers.length - n]; gameState.running = true; return out; })()`);
        same(r.brawler.join('|'), 'false|true|hydrastone', 'the Brawler'); same(r.sniper.join('|'), 'false|true|tidestrider', 'the Mage'); same(r.camper.join('|'), 'false|true|divepod', 'the Technician');
        ok(!r.before[0] && /START A RUN/.test(r.before[1]) && r.before[2] === 0, 'before a run: ' + JSON.stringify(r.before));
    });
    check('water stays unfound otherwise: not in elementsFound, the recruits\' pool or the packs\' energy', () => {
        const r = J(`({ found: elementsFound().includes('water'), pool: recruitElementPool().includes('water'), pack: energyPackPool().includes('water'), unfound: !!ELEMENTS.find(e => e.id === 'water').unfound })`);
        ok(!r.found && !r.pool && !r.pack && r.unfound, JSON.stringify(r));
    });

    group('THE PLAYTEST CODE (the owner, 2027-01-01: "a code that I can redeem that gives me a deck"), in the players\' game');
    const c2 = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), c2, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, c2); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const J2 = s => JSON.parse(vm.runInContext('JSON.stringify(' + s + ')', c2)), sameJ = (a, b, m) => same(JSON.stringify(a), JSON.stringify(b), m);
    vm.runInContext(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__forms = L => L.forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__td = () => { const d = deckActive(); return { name: d.name, n: deckCount(d), energy: deckCount(d, 'energy'), els: Object.keys(d.cards).filter(k => deckKeyKind(k) === 'energy').map(k => deckKeyId(k) + d.cards[k]).sort(), short: deckShort(d), banned: deckBanned(d) }; };`, c2);
    check('"TEST DECK" makes a full deck, TEST DECK, puts it in use and leaves the others; its energy is the squad\'s elements; typed again for another squad it is the same deck anew, and the cards it still holds are not given again', () => {
        const r = J2(`(function(){ const o = {}; starterGive('spark'); __forms([['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']]); const was = JSON.stringify(deckList()), n0 = deckList().length; const a = redeemTry(' TestDeck '); o.a = [a.ok, a.say]; o.d = __td(); o.others = JSON.stringify(deckList().slice(0, n0)) === was; o.more = deckList().length - n0;
            const held = JSON.stringify([tacticStock, energyStock]); o.again = redeemTry('test deck').say; o.same = JSON.stringify([tacticStock, energyStock]) === held; __forms([['thunderhead', 'electric', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'toxic', 'camper']]); redeemTry('testdeck'); o.e = __td(); o.count = deckList().length - n0;
            deckUse(0); while (deckNew('X') >= 0); deckDelete(deckList().findIndex(d => d.name === 'TEST DECK')); deckNew('Y'); const sq = partyMembers().map(f => f.uid).join(), f = redeemTry('playtest'); o.kept = partyMembers().map(f => f.uid).join() === sq; o.full = [f.ok, f.why, deckList().length]; const own = redeemTry('constructor'); o.odd = own.ok; return o; })()`);
        same(r.a[0], true, 'it did not work'); ok(/TEST DECK ADDED AND IN USE/.test(r.a[1]) && /FIRE, TOXIC, ICE/.test(r.a[1]), r.a[1]); sameJ(r.d, { name: 'TEST DECK', n: 30, energy: 12, els: ['fire4', 'ice4', 'toxic4'], short: [], banned: [] }, 'the deck'); same(r.others && r.more === 1, true, 'the other decks');
        ok(/MADE AGAIN/.test(r.again) && r.same, 'typed again: ' + r.again); sameJ([r.e.els, r.e.short, r.e.n, r.count], [['electric6', 'toxic6'], [], 30, 1], 'another squad'); ok(!r.full[0] && /DELETE ONE/.test(r.full[1]) && r.full[2] === 5, 'five decks already: ' + JSON.stringify(r.full)); same(r.odd, false, 'an odd word'); ok(r.kept, 'the squad was changed by a refused code');
    });
    check('"PLAYTEST" and "PLAYTEST 2" to "4" each put their three evolved followers in the squad, at your best level and healed, with the deck made for them; who was there stays on the roster; typed again nobody is made twice; no element is found by it', () => {
        const r = J2(`(function(){ const o = { s: [] }; if (cardBattleActive()) cardBattleReset(); deckReset(); energyReset(); starterGive('spark'); for (const f of followers) { f.evolved = null; f.element = 'none'; f.level = 3; } partyMembers()[0].level = 9; const was = followers.map(f => f.uid), n0 = was.length, had = [...elementsHad].join();
            for (const c of ['PlayTest', 'play test 2', 'PLAYTEST3', 'playtest 4']) { const t = redeemTry(c), P = partyOrdered(); for (let i = 0; i < 30; i++) _simStep(false); o.s.push([t.ok, P.map(f => f.evolved).join(), P.map(f => f.role).join(), P.every(f => f.level === 9 && f.health === f.maxHealth && f.element === EVOLUTIONS[f.evolved].element), partyMembers().length, __td().energy, __td().els.length, __td().short.length, t.say || t.why]); }
            o.made = followers.length - n0; o.kept = was.every(u => followers.some(f => f.uid === u && !f.dead)); o.els = new Set(TEST_SQUADS.flat().map(id => EVOLUTIONS[id].element)).size; const n1 = followers.length; followers.find(f => f.evolved === 'igloo').health = 1; followers.find(f => f.evolved === 'igloo').fell = 'held'; const a = redeemTry('playtest1'); o.again = [a.ok, followers.length - n1, partyOrdered().map(f => f.evolved).join(), partyOrdered()[2].health === partyOrdered()[2].maxHealth]; o.had = [...elementsHad].join() === had;
            const back = followers.filter(f => f.evolved).map(f => followerBuild(JSON.parse(JSON.stringify(followerRecord(f))))); o.saved = back.every((b, i) => b.evolved && b.element === EVOLUTIONS[b.evolved].element && b.level === 9);
            let on = false; for (let k = 0; k < 4 && !on; k++) { circuitHallPut('carrier_ice'); on = circuitChallenge('carrier_ice', true) && __steps(3000, () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing); } o.fight = on && _cbSquad().map(f => f.evolved).join(); const m = redeemTry('playtest 2'); o.mid = [m.ok, m.why, partyOrdered()[0].evolved]; cardBattleReset(); const T = circuitTutorialOn; circuitTutorialOn = () => true; const q = redeemTry('playtest 2'); o.tut = [q.ok, q.why]; circuitTutorialOn = T; return o; })()`);
        const want = ['electroskink,silverhood,igloo', 'quillstone,rotshard,amberlash', 'dustjaw,voidstar,hammerslug', 'hydrastone,shrub,hovershell']; r.s.forEach((x, i) => sameJ(x.slice(0, 8), [true, want[i], 'brawler,sniper,camper', true, 3, 12, 3, 0], 'squad ' + (i + 1) + ': ' + x[8]));
        ok(/ELECTRO SKINK, SILVERHOOD, IGLOO SKATER/.test(r.s[0][8]), r.s[0][8]); sameJ([r.made, r.kept, r.els], [12, true, 11], 'made, the old ones kept, the elements'); sameJ(r.again, [true, 0, want[0], true], 'typed again'); same(r.had, true, 'an element found'); same(r.saved, true, 'saved and back'); same(r.fight, want[0], 'in a battle'); ok(!r.mid[0] && /BATTLE/.test(r.mid[1]) && r.mid[2] === 'electroskink', 'in a battle: ' + r.mid); ok(!r.tut[0] && /TUTORIAL/.test(r.tut[1]), 'in the tutorial: ' + r.tut);
    });
    check('every card of it is in the battle\'s deck and can be played in real battles, by a squad of any elements', () => {
        const r = J2(`(function(){ deckReset(); energyReset(); starterGive('spark'); __forms([['thunderhead', 'electric', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']]); redeemTry('testdeck'); const want = Object.keys(TEST_DECK.cards), did = {}, why = {}, turn = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing; let fights = 0, rounds = 0, noSetup = 0;
            for (let g = 0; g < 8 && want.some(k => !did[k]); g++) { if (cardBattleActive()) cardBattleReset(); let on = false; for (let k = 0; k < 4 && !on; k++) { circuitHallPut('carrier_fire'); on = circuitChallenge('carrier_fire', true) && __steps(3000, turn); if (!on) { /* (a fight cut off needs a moment to close) */ __steps(400, () => false); } } if (!on) continue; fights++; for (const u of _cbSquad().concat(_cb.foes)) if (u) u.health = u.maxHealth = 1e6;
                for (let q = 0; q < 14 && cardBattleActive() && want.some(k => !did[k]); q++) { rounds++; __steps(600, () => turn() && (!_cb.setup || cardSetupYours())); _cb.inst.level = 7; if (cardSetupOn() && !cardSetupYours()) noSetup++; /* the deck's own cards not yet played come to the hand from its pool and pile, four at a time: no luck in it */ const T = _cb.tc; let k4 = 0; for (const L of [T.pool, T.used]) for (const id of want) { const i = L.indexOf(id); if (did[id] || i < 0 || k4 >= 4 || T.hand.includes(id)) continue; L.splice(i, 1); T.hand.push(id); k4++; } _cb.pile = null; _cbPileSync(_cb); for (const f of _cbSquad()) for (let i = 0; i < 3; i++) _cbEnMake(f, f.element); const S = _cbSquad(), F = _cb.foes.filter(_cbFoeOk); S[0].health = 5e5;
                    for (const phase of [0, 1]) { for (const id of _cb.tc.hand.slice()) { if (did[id]) continue; const C = CARD_CHANCE[id]; for (const f of S) { if (did[id]) break; for (const t of C.target || C.attack ? F : [null]) if (cardBattlePlay(f, 'chance', id, t)) { did[id] = 1; break; } else why[id] = _cb.say && _cb.say.text; } if (cardPicking()) cardPickFlush(); } if (!phase) { if (cardSetupYours()) cardSetupDone(); __steps(600, () => turn() && !_cb.setup); } }
                    const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(S[2], 'block'); cardBattleEndTurn(); __steps(6000, () => !cardBattleActive() || (turn() && _cb.round > n)); } }
            return { no: want.filter(k => !did[k]).map(k => k + ': ' + why[k]), fights, rounds, noSetup, kinds: want.length }; })()`);
        sameJ(r.no, [], 'never played in ' + r.rounds + ' rounds of ' + r.fights + ' battles, ' + r.noSetup + ' with no SETUP of yours'); same(r.kinds, 17, 'kinds of card');
    });

    group('THE CARDS SHEET');
    check('the shop tab has a REDEEM A CODE box with an input and a button, wired to the code module', () => {
        const src = rd('js/cardsui.js');
        ok(/function _cdRedeemBox\(/.test(src) && /sec\("REDEEM A CODE"/.test(src), 'the box is not on the shop tab'); ok(/redeemTry\(_cdCode\)/.test(src), 'it does not call the module'); ok(/ev\.key === "Escape"\) return; ev\.stopPropagation\(\)/.test(src), 'the game\'s keys are not kept out of the box');
        ok(/js\/redeem\.js/.test(rd('game.html')), 'the page does not load js/redeem.js');
        const box = src.slice(src.indexOf('function _cdRedeemBox('), src.indexOf('// ── THE CARD SHOP\'S PANELS')), line = src.slice(src.indexOf('sec("REDEEM A CODE"'), src.indexOf('sec("REDEEM A CODE"') + 140);
        ok(!/save|once/i.test(box + line), 'the box speaks of saving or of once: ' + (box + line).match(/.{0,30}(save|once).{0,30}/i));
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
