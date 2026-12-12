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
