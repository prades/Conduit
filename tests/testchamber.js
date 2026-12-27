// THE TEST CHAMBER (?testchamber): js/facilitymap.js TEST_CHAMBER_MAP (the room), js/facilitygrow.js (put in the map only with the flag), js/testchamber.js (the mode and its panel),
// view3d/gamemap.js (the 3D view builds the room); docs/TEST-CHAMBER.md
// ASKED (the owner, 2026-11-23): "Can we create a test chamber where I can create any type of squad and create any type of enemy and level, and a room that has 3D and card battles, and
// maybe all sorts of energy cards unlocked".
// Without the flag nothing of the game changes. With it: the room is in the map and the game starts in it, the tutorial over; nothing is read from or written to storage; any squad is made
// by the game's own maker, levelling, forms and energy slots; any enemy by the facility's own spawner from its species' own class, at the level asked; every element's energy cards are in
// stock. In a real browser (no Chromium: it says so and passes): the 3D view shows the room, the panel makes a squad and enemies, and choosing one starts a card battle.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

async function boot(search, store) {
    const sb = makeBrowserSandbox(store || {}); sb.location.search = search || '';
    const context = vm.createContext(sb); vm.runInContext(FOE, context);
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // (a spy on the start's cards screen and on every write to storage, put up before the page's start-up runs: js/init.js starts the facility)
    const SPY = `globalThis.__opened = []; { const e = equipRunStart; equipRunStart = function () { __opened.push('run start'); return e.apply(this, arguments); }; }
         globalThis.__writes = []; { const L = localStorage, set = L.setItem, rm = L.removeItem; L.setItem = function (k, v) { __writes.push('set ' + k); return set.call(L, k, v); }; L.removeItem = function (k) { __writes.push('remove ' + k); return rm.call(L, k); }; }`;
    for (const rel of scriptOrder()) { if (rel === 'js/init.js') run(SPY); try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;');
    run(`globalThis.__room = (x, y) => { const r = facilityRoomAt(x, y, _fp.F); return r ? r.id : null; };
         globalThis.__sq = () => partyMembers().map(f => [f.evolved || 'unevolved', f.element, f.role, f.level, (f.energy || []).map(x => x || '').join('|')].join(':')).join(' ');`);
    return { run, J, store: sb.localStorage };
}
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser (software WebGL), as tests/engineplan.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tc-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__tc"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

(async () => {
    const OFF = await boot('', {}), BOTH = await boot('?fluxlab&testchamber', {});
    group('WITHOUT THE FLAG: THE GAME AS IT WAS');
    check('no test chamber in the map, no stairwell to it, its room without a name or a look; a new game starts as ever (on the hexagon floor since 2026-12-12: the old tutorial passed, the Circuit\'s opening with nobody yet, the game saved as it goes, no energy card in stock); the mode\'s makers make nothing', () => {
        const r = OFF.J(`(function(){ const F = _fp.F; return { on: testChamberOn(), room: F.byId.has('test_chamber'), well: F.decor.some(d => d.id === 'crystal_chamber_stairwell'), portal: (F.portals || []).some(p => /chamber_crystal|crystal_chamber$/.test(p.id) && p.id !== 'portal_crystal_lab'),
            tag: FP_ROOM_TAG.test_chamber || null, style: FP_STYLE_ROOMS.has('test_chamber'), start: __room(player.x, player.y), step: _fp.tut.script.step === TUT_STEPS.length, save: _fp.saveReady, stock: energyTotal(), cham: !!_fp.testChamber,
            made: [testChamberSquadSet([{ element: 'ice', role: 'brawler', evolved: true, level: 10 }]).length, testChamberEnergy(), testChamberClass('mutator'), testChamberChip(), testChamberPanel(true)].join(),
            squad: partyMembers().length, cls: playerClassKey || null }; })()`);
        same(JSON.stringify([r.on, r.room, r.well, r.portal, r.tag, r.style]), '[false,false,false,false,null,false]', 'the mode, its room, its stairwell, its doorway, its name, its look');
        same(JSON.stringify([r.start, r.step, r.save, r.stock, r.cham]), '["lab_hallway",true,true,0,false]', 'a new game: where it starts, the old tutorial passed, the saving, the energy stock');
        same(r.made, '0,0,false,false,false', 'without the flag the makers made something'); same(r.squad + ',' + r.cls, '0,null', 'the squad and the class were changed (a new game: nobody until the Circuit\'s tutorial picks you)');
    });
    check('with the Flux test room\'s flag too, the Flux test room is the one in the map (the two are drawn in the same place): one test room at a time', () => {
        const r = BOTH.J(`(function(){ const F = _fp.F; return [testChamberOn(), fluxLabOn(), F.byId.has('test_chamber'), F.byId.has('flux_lab'), __room(player.x, player.y)]; })()`);
        same(JSON.stringify(r), '[false,true,false,true,"flux_lab"]', 'the modes, the rooms, the start');
    });

    const SAVED = { conduit_fp_save: JSON.stringify({ v: 1, followers: [], script: { step: 3 }, pos: [1, 1] }) };
    const ON = await boot('?testchamber', Object.assign({}, SAVED));
    group('WITH THE FLAG: THE ROOM, THE START, NOTHING KEPT');
    check('the room is in the map: an open floor eighteen tiles by thirteen with a two-tile alcove, nothing standing on it, 61 px under the lab\'s ground floor as the arena is; joined to the Crystal Chamber by a stairwell in its floor and the alcove\'s stairs; named and styled', () => {
        const r = ON.J(`(function(){ const F = _fp.F; let n = 0, lo = 1e9, hi = -1e9; for (const kv of _fp.cellsP) { const c = kv[1]; if (__room(c[0], c[1]) === 'test_chamber') { n++; const h = facilityLiftPx(c[0], c[1]); lo = Math.min(lo, h); hi = Math.max(hi, h); } }
            const P = (F.portals || []).filter(p => p.id === 'portal_chamber_crystal' || p.id === 'portal_crystal_chamber');
            return { on: testChamberOn(), room: F.byId.has('test_chamber'), cells: n, lift: [Math.round(lo), Math.round(hi)].join(), arena: Math.round(facilityLiftPx(crystal.x, crystal.y)), solids: F.solids.filter(s => s.room === 'test_chamber').length, well: F.decor.some(d => d.id === 'crystal_chamber_stairwell'),
                portals: P.map(p => p.room).sort().join(), tag: FP_ROOM_TAG.test_chamber, style: FP_STYLE_ROOMS.has('test_chamber') && FP_ROOM_STYLE.test_chamber === FP_ROOM_STYLE.crystal_chamber, lab: F.byId.has('flux_lab') }; })()`);
        same(JSON.stringify([r.on, r.room, r.lab, r.cells, r.solids]), '[true,true,false,236,0]', 'the mode, the room, no Flux test room, its floor tiles, what stands on it');
        same(r.lift, '-61,-61', 'its floor\'s height'); same(r.portals, 'crystal_chamber,test_chamber', 'the two ends of the way in'); same(JSON.stringify([r.well, r.tag, r.style]), '[true,"Test Chamber",true]', 'the stairwell, the name, the look');
    });
    check('the game starts in it with the tutorial over and the power on, a squad of three (a new game\'s kind, at the tutorial\'s follower level, each with its card), every element\'s energy cards in stock, no enemy of its own, no cards screen', () => {
        const r = ON.J(`(function(){ return { start: __room(player.x, player.y), step: _fp.tut.script.step === TUT_STEPS.length && !!_fp.tut.script.doneAt, dark: typeof facilityBlackoutOn === 'function' ? facilityBlackoutOn() : false, sq: __sq(), lv: TUT.followerLevel, near: partyMembers().every(f => __room(f.x, f.y) === 'test_chamber'),
            stock: ELEMENTS.filter(e => energyElementOk(e.id)).map(e => energyCount(e.id)).join(), els: ELEMENTS.filter(e => energyElementOk(e.id)).length, foes: __foes().length, inRoom: actors.filter(a => a.fpCreature && !a.dead && __room(a.x, a.y) === 'test_chamber').length, opened: __opened.join(), cls: playerClassKey || null, zone: _fp.zoneRoom }; })()`);
        same(JSON.stringify([r.start, r.step, r.dark, r.zone]), '["test_chamber",true,false,"test_chamber"]', 'the start, the tutorial, the power, the room it is in');
        same(r.sq, ['unevolved:electric:brawler:' + r.lv + ':electric', 'unevolved:core:sniper:' + r.lv + ':core', 'unevolved:fire:camper:' + r.lv + ':fire'].join(' '), 'the squad'); same(r.near, true, 'the squad is not in the room');
        same(r.stock, Array(r.els).fill(9).join(), 'the energy cards in stock'); ok(r.els >= 7, 'the elements: ' + r.els); same(JSON.stringify([r.foes, r.inRoom, r.opened, r.cls]), '[0,0,"",null]', 'enemies, creatures in the room, the cards screen, a class');
    });
    check('nothing is kept: a saved game in storage is not read (its tutorial step is not this game\'s), nothing is written to storage as the game runs or when it would save, and the stored save is exactly as it was', () => {
        const r = ON.J(`(function(){ for (let i = 0; i < 400; i++) { frame++; if (typeof facilitySaveTick === 'function') facilitySaveTick(); } if (typeof facilitySaveWrite === 'function') { try { facilitySaveWrite(); } catch (e) {} }
            return { ready: _fp.saveReady, load: facilitySaveLoad(), writes: __writes.join(' | ') }; })()`);
        same(JSON.stringify([r.ready, r.load, r.writes]), '[false,null,""]', 'the saving, a load, the writes'); same(ON.store.getItem('conduit_fp_save'), SAVED.conduit_fp_save, 'the stored save was changed');
    });

    group('ANY SQUAD');
    check('every element and role, evolved: the form the game gives that element and role, at the level asked, its energy slots holding as many of its own cards as asked (none: its second attack shut; three: its Ultimate open); 33 forms (METAL\'s three since 2026-12-27, docs/METAL-LINE.md §6; ROCK\'s three since 2026-12-26, docs/ROCK-LINE.md §7; the water line\'s three since stage 4, GROUND\'s three since its stage 4: their cards are in the stock)', () => {
        const r = ON.J(`(function(){ const out = [], els = ELEMENTS.filter(e => energyElementOk(e.id)).map(e => e.id); let n = 0;
            for (const el of els) for (const role of TEST_CHAMBER.roles) { const k = n % 4, lv = 3 + (n * 7) % 8; n++; const made = testChamberSquadSet([{ element: el, role, evolved: true, level: lv, cards: k }]), f = made[0], d = evolutionFor({ isFollower: true, element: el, role });
                out.push([!!f && made.length === 1 && partyMembers().length === 1 && partyMembers()[0] === f, f && d && f.evolved === d.id && EVOLUTIONS[f.evolved] === d && d.element === el && d.role === role, f && f.level === lv && f.xp === xpForLevel(lv), f && energyFilled(f) === k && energyOwn(f) === k && energySlots(f).length === ENERGY.evolvedSlots,
                    f && energyAltOpen(f) === (k >= ENERGY.altNeeds) && energyUltOpen(f) === (k >= ENERGY.ultNeeds), f && f.health === f.maxHealth && f.maxHealth > 0 && f.element === el && f.role === role].map(Boolean).join()); }
            return { n, bad: out.filter(x => x !== 'true,true,true,true,true,true'), forms: Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy && !EVOLUTIONS[k].aside).length }; })()`);
        same(r.n, 33, 'the elements times the roles'); same(r.bad.join(' ; '), '', 'a follower not as asked (made alone, its form, its level, its cards, what they open, its health and kind)'); ok(r.forms >= 21, 'the game\'s forms: ' + r.forms);
    });
    check('its numbers are the game\'s own: a Frost Maw made at level 10 has the health, attack and special attack the game\'s levelling gives that form at that level (js/levels.js), not the chamber\'s', () => {
        const r = ON.J(`(function(){ const f = testChamberSquadSet([{ element: 'ice', role: 'brawler', evolved: true, level: 10, cards: 3 }])[0], was = [f.maxHealth, f.stats.attack, f.stats.specialAttack, f.stats.defense].join();
            _applyFollowerLevel(f, true); return { was, now: [f.maxHealth, f.stats.attack, f.stats.specialAttack, f.stats.defense].join(), name: EVOLUTIONS[f.evolved].name, base: levelledStats(f.base, 10).hp, hp: f.stats.hp }; })()`);
        same(r.name, 'FROST MAW', 'the form'); same(r.was, r.now, 'the game\'s own levelling gives it other numbers'); ok(r.hp > r.base, 'an evolved form is not tougher than its base at that level: ' + r.hp + ' / ' + r.base);
    });
    check('three places, each as asked, in place of whoever was there (taken out of the game, not felled; no more than the squad holds): an evolved one, an unevolved one with its card (its element is the card\'s), one with no element; a place left at NOBODY is nobody; the tutorial\'s director lifts no level', () => {
        const r = ON.J(`(function(){ const before = followers.slice(), made = testChamberSquadSet([{ element: 'ice', role: 'brawler', evolved: true, level: 10, cards: 3 }, { element: 'fire', role: 'camper', evolved: false, level: 3 }, { element: 'none', role: 'sniper', evolved: true, level: 4 }, { element: 'toxic', role: 'sniper', evolved: true, level: 9 }]);
            for (let i = 0; i < 5; i++) { frame++; facilityDirectorTick(); }
            const o = { sq: __sq(), n: made.length, gone: before.every(f => followers.indexOf(f) < 0 && actors.indexOf(f) < 0 && f.dead), noFell: followers.every(f => !f.fell), max: PARTY.max, asked: TEST_CHAMBER.squad.length };
            o.two = testChamberSquadSet([{ element: '', role: 'brawler' }, { element: 'core', role: 'brawler', evolved: true, level: 12, cards: 2 }, { element: '', role: 'brawler' }]).length + ':' + __sq(); return o; })()`);
        same(r.sq, 'maw:ice:brawler:10:ice|ice|ice unevolved:fire:camper:3:fire unevolved:none:sniper:4:', 'the three (a fourth place is not the squad\'s; no element cannot be evolved; level 3 stays 3)'); same(JSON.stringify([r.n, r.gone, r.noFell, r.max, r.asked]), '[3,true,true,3,3]', 'how many, the old ones gone, nobody felled');
        same(r.two, '1:jellyram:core:brawler:10:core|core|', 'two places at NOBODY (a level asked above the cap is the cap)');
    });
    check('GROUND, an element not found yet whose forms are built (docs/GROUND-LINE.md §5.2, stage 2): the squad\'s list has it, marked TEST ONLY, EVOLVED; the cards\' list has it too since its stage 4 (docs/GROUND-LINE.md §5.8); each role is its form (DUSTJAW, ADOBE, DUST FEELER), evolved whether asked or not, its own element in the slots asked, the chamber\'s own; the stock is given its cards, as every element\'s', () => {
        const r = ON.J(`(function(){ const made = testChamberSquadSet([{ element: 'ground', role: 'brawler', evolved: true, level: 10, cards: 3 }, { element: 'ground', role: 'sniper', evolved: false, level: 6, cards: 1 }, { element: 'ground', role: 'camper', evolved: true, level: 4, cards: 0 }]);
            const o = { sq: __sq(), n: made.length, names: made.map(f => EVOLUTIONS[f.evolved] && EVOLUTIONS[f.evolved].name).join(), own: made.every(f => f.testChamber === true && f.element === 'ground' && f.health === f.maxHealth && f.maxHealth > 0),
                forms: TEST_CHAMBER.roles.map(q => (testChamberForm('ground', q) || {}).id).join(), squadList: _tcSquadElements().some(e => e.id === 'ground'), cardList: _tcElements().some(e => e.id === 'ground'), unfound: _tcUnfound('ground'), found: _tcUnfound('fire'),
                row: _tcSquadRow(0, { element: 'ground', role: 'brawler', evolved: true, level: 10, cards: 3 }).indexOf('>GROUND (TEST ONLY, EVOLVED)</option>') >= 0, fire: _tcSquadRow(0, { element: 'fire', role: 'brawler', evolved: true, level: 10, cards: 3 }).indexOf('>FIRE</option>') >= 0,
                filled: testChamberEnergy(), els: ELEMENTS.filter(e => energyElementOk(e.id)).length, stock: energyCount('ground') };
            testChamberSquadSet(TEST_CHAMBER.squad.slice()); return o; })()`);
        same(r.sq, 'dustjaw:ground:brawler:10:ground|ground|ground adobe:ground:sniper:6:ground|| dustfeeler:ground:camper:4:||', 'the three (the one asked for unevolved is its form all the same: the element has no unevolved follower)'); same(r.names, 'DUSTJAW,ADOBE,DUST FEELER', 'their names');
        same(JSON.stringify([r.n, r.own, r.forms]), '[3,true,"dustjaw,adobe,dustfeeler"]', 'how many, the chamber\'s own at full health, the form of each role');
        same(JSON.stringify([r.squadList, r.cardList, r.unfound, r.found, r.row, r.fire]), '[true,true,true,false,true,true]', 'the lists and the mark (an element that is found has no mark)');
        same(JSON.stringify([r.filled === r.els, r.stock > 0]), '[true,true]', 'the stock: every element filled, GROUND\'s too since its stage 4');
    });
    check('ROCK (docs/ROCK-LINE.md §7; the owner, 2026-12-26: "Yes, put all three in the test chamber"): GRINDSTONE, CAPSTONE and AMBERLASH made here, marked TEST ONLY, EVOLVED, its energy in the stock; an enemy robot can send them too', () => {
        const r = ON.J(`(function(){ const made = testChamberSquadSet(['brawler', 'sniper', 'camper'].map(q => ({ element: 'rock', role: q, evolved: true, level: 6, cards: 1 }))); const o = { sq: __sq(), names: made.map(f => EVOLUTIONS[f.evolved] && EVOLUTIONS[f.evolved].name).join(), stock: energyCount('rock') > 0, row: _tcSquadRow(0, { element: 'rock', role: 'brawler', evolved: true, level: 6, cards: 1 }).indexOf('>ROCK (TEST ONLY, EVOLVED)</option>') >= 0 }; testChamberSquadSet(TEST_CHAMBER.squad.slice()); return o; })()`);
        same(r.sq, 'grindstone:rock:brawler:6:rock|| capstone:rock:sniper:6:rock|| amberlash:rock:camper:6:rock||', 'the three'); same(r.names, 'GRINDSTONE,CAPSTONE,AMBERLASH', 'their names'); same(JSON.stringify([r.stock, r.row]), '[true,true]', 'its energy, its mark');
    });
    check('METAL (docs/METAL-LINE.md §6; the owner, 2026-12-27: "METAL: build everything"): DEADWEIGHT, SILVERHOOD and the ACCELERATOR BUG made here, marked TEST ONLY, EVOLVED, its energy in the stock; an enemy robot can send them too', () => {
        const r = ON.J(`(function(){ const made = testChamberSquadSet(['brawler', 'sniper', 'camper'].map(q => ({ element: 'metal', role: q, evolved: true, level: 6, cards: 1 }))); const o = { sq: __sq(), names: made.map(f => EVOLUTIONS[f.evolved] && EVOLUTIONS[f.evolved].name).join(), stock: energyCount('metal') > 0, row: _tcSquadRow(0, { element: 'metal', role: 'brawler', evolved: true, level: 6, cards: 1 }).indexOf('>ROCK (TEST ONLY, EVOLVED)</option>') >= 0 }; testChamberSquadSet(TEST_CHAMBER.squad.slice()); return o; })()`);
        same(r.sq, 'deadweight:metal:brawler:6:metal|| silverhood:metal:sniper:6:metal|| acceleratorbug:metal:camper:6:metal||', 'the three'); same(r.names, 'DEADWEIGHT,SILVERHOOD,ACCELERATOR BUG', 'their names'); same(JSON.stringify([r.stock, r.row]), '[true,true]', 'its energy, its mark');
    });
    check('EVERY CARD IN THE GAME (the owner, 2026-12-26: "Just put all the cards in there"): three of every tactic card, the banned ones too, and every equip card to wear, ROCK\'s ward among them; FILL THE STOCK AGAIN brings back what was used; nothing of it saved; without the flag it gives nothing', () => {
        const r = ON.J(`(function(){ const ids = tacticIds(), eq = Object.keys(equipCards()), o = { few: ids.filter(id => tacticOwned(id) < TEST_CHAMBER.tactics).join(), n: ids.length, off: eq.filter(id => !equipOwns(id) || !equipUsable(id)).join(), ward: eq.indexOf('ward_rock') >= 0 }; const c = testChamberCards(); o.again = [c.tactics === ids.length, c.equips === eq.length, tacticOwned(ids[0])].join(); return o; })()`);
        same(r.few, '', 'tactic cards short of three'); ok(r.n > 50, 'the tactic cards: ' + r.n); same(r.off, '', 'equip cards that cannot be worn'); same(r.ward, true, 'ROCKFALL NET'); same(r.again, 'true,true,3', 'asked again: no more than three');
        same(JSON.stringify(OFF.J('testChamberCards()')), '{"tactics":0,"equips":0}', 'without the flag');
    });
    check('an unevolved follower with a card at the evolving level evolves by the game\'s own rule (js/evolution.js evoCheck), as the panel says; one with no card does not', () => {
        const r = ON.J(`(function(){ const m = testChamberSquadSet([{ element: 'electric', role: 'sniper', evolved: false, level: EVOLVE_LEVEL }, { element: 'none', role: 'sniper', evolved: false, level: EVOLVE_LEVEL + 5 }]);
            const o = { was: [m[0].evolved || null, m[1].evolved || null], did: [evoCheck(m[0]), evoCheck(m[1])], now: [m[0].evolved || null, m[1].evolved || null] }; testChamberSquadSet(TEST_CHAMBER.squad.slice()); return o; })()`);
        same(JSON.stringify([r.was, r.did, r.now]), '[[null,null],[true,false],["thunderhead",null]]', 'before, the rule, after');
    });

    // ANY ENEMY AND LEVEL: removed with the creatures, 2026-12-11 (the owner: "Bugs and clones are gone in this new game. No predators"); what the chamber's enemies are now is open (docs/OPEN-QUESTIONS.md).

    group('ENEMIES: A ROBOT\'S FORMS (the owner, 2026-12-11: "The test chamber\'s enemy picker offers robots\' creatures")');
    check('the picker offers every follower form the Circuit\'s form-maker makes; SEND THEM OUT makes each place\'s form at its level by that maker (js/circuit.js circuitRival): a follower of the red side, in none of your lists, its energy cards in its slots, at the far end of the room facing you; up to three; NOBODY and a form the game has not are left out', () => {
        const r = ON.J(`(function(){ const forms = testChamberForms(), o = { n: forms.length, all: forms.every(id => EVOLUTIONS[id] && !EVOLUTIONS[id].legacy && EVOLUTIONS[id].role), maw: forms.indexOf('maw') >= 0 };
            const made = testChamberEnemySet([{ form: 'maw', level: 9 }, { form: 'rimestar', level: 4 }, { form: '', level: 5 }, { form: 'quillstone', level: 3 }]);
            o.made = made.map(f => [f.evolved, f.level, f.team, f.isRival, followers.indexOf(f) < 0, partyMembers().indexOf(f) < 0, energySlots(f).filter(Boolean).length, __room(f.x, f.y), f.testChamberFoe].join(':'));
            o.facing = made.every(f => (player.x - f.x) * f.dirX + (player.y - f.y) * f.dirY > 0); o.far = made.every(f => Math.hypot(f.x - player.x, f.y - player.y) > 3); o.enemies = testChamberEnemies().length;
            o.foeOk = made.every(f => _cbFoeOk(f)); const lv = [made[0].maxHealth, made[0].stats.attack].join(); _applyFollowerLevel(made[0], true); o.lv = lv === [made[0].maxHealth, made[0].stats.attack].join();
            o.asked = JSON.stringify(TEST_CHAMBER.enemies); o.bad = testChamberEnemySet([{ form: 'nothing_at_all', level: 5 }]).length; o.after = testChamberEnemies().length; return o; })()`);
        ok(r.n >= 21 && r.all && r.maw, 'the forms offered: ' + r.n); same(r.made.join(' '), 'maw:9:red:true:true:true:3:test_chamber:true rimestar:4:red:true:true:true:3:test_chamber:true', 'the two made (the third place NOBODY, the fourth past the three)');
        same(JSON.stringify([r.facing, r.far, r.enemies, r.foeOk, r.lv]), '[true,true,2,true,true]', 'facing you, at the far end, alive, a fight\'s enemy, the game\'s own levelling'); same(r.asked, JSON.stringify([{ form: 'maw', level: 9 }, { form: 'rimestar', level: 4 }, { form: '', level: 5 }]), 'what is asked, kept for the panel');
        same(r.bad + ',' + r.after, '0,0', 'a form the game has not, and the last ones taken out first');
    });
    check('the chamber\'s enemies start a card battle as a robot\'s do; CLEAR takes them out (the battle ended first, nothing paid); sending out again replaces them', () => {
        const r = ON.J(`(function(){ CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const made = testChamberEnemySet([{ form: 'quillstone', level: 5 }, { form: 'maw', level: 5 }]); const o = { chose: cardBattleChoose(made[0]) }; for (let i = 0; i < 5; i++) { frame++; cardBattleTick(); }
            o.active = cardBattleActive(); o.foes = cardBattleFoes().length; const xp = partyMembers().map(f => f.xp).join(), sh = shardCount; o.cleared = testChamberClear(); o.after = [cardBattleActive(), testChamberEnemies().length, actors.some(a => made.indexOf(a) >= 0), partyMembers().map(f => f.xp).join() === xp, shardCount === sh];
            o.again = testChamberEnemySet([{ form: 'thunderhead', level: 2 }]).map(f => f.evolved).join(); o.left = testChamberEnemies().map(f => f.evolved).join(); testChamberClear(); cardBattleReset(); CARD_BATTLE.on = false; CARD_BATTLE.force3d = false; return o; })()`);
        same(JSON.stringify([r.chose, r.active, r.foes]), '[true,true,2]', 'a battle with both'); same(r.cleared, 2, 'cleared'); same(r.after.join(), 'false,0,false,true,true', 'the battle over, none left, none in the world, no XP, no shards'); same(r.again + '|' + r.left, 'thunderhead|thunderhead', 'sent out again');
    });

    group('ENERGY CARDS, AND YOUR CLASS');
    check('every element\'s cards are filled back up to nine (spent ones come back; more than nine are left alone); a card goes in a follower\'s slot from the stock by the game\'s own rule', () => {
        const r = ON.J(`(function(){ const els = ELEMENTS.filter(e => energyElementOk(e.id)).map(e => e.id); energyAdd('fire', -5); energyAdd('ice', 4); const mid = [energyCount('fire'), energyCount('ice')].join(), n = testChamberEnergy();
            const f = testChamberSquadSet([{ element: 'ice', role: 'brawler', evolved: true, level: 10, cards: 0 }])[0], put = energyPut(f, 0, 'toxic');
            const o = { mid, n, els: els.length, now: [energyCount('fire'), energyCount('ice')].join(), put, slot: energySlots(f)[0], toxic: energyCount('toxic'), alt: energyAltOpen(f) }; testChamberSquadSet(TEST_CHAMBER.squad.slice()); return o; })()`);
        same(r.mid, '4,13', 'spent and added'); same(r.n, r.els, 'the elements filled'); same(r.now, '9,13', 'filled to nine; more left alone'); same(JSON.stringify([r.put, r.slot, r.toxic, r.alt]), '[true,"toxic",8,true]', 'a card of another element put in a slot: taken from the stock, its second attack open');
    });
    check('your class is chosen by the game\'s own choosing (its kit with it), and the Crystal does not recite the class\'s tutorial lines here', () => {
        const r = ON.J(`(function(){ const said = () => Object.keys(_fp.tut.script.said).filter(k => /^cstep:mutator:/.test(k)).length; const ok = testChamberClass('mutator'), n = said(); let spoke = 0; const d = dialogueSay; dialogueSay = function () { spoke++; return d.apply(this, arguments); };
            for (let i = 0; i < 30; i++) { frame++; facilityDirectorTick(); } dialogueSay = d; return { ok, cls: playerClassKey, said: n, steps: TUT_CLASS_STAGES.mutator.length, spoke, bad: testChamberClass('wizard') }; })()`);
        same(JSON.stringify([r.ok, r.cls, r.bad]), '[true,"mutator",false]', 'the class'); same(r.said, r.steps, 'its stage\'s lines marked said'); same(r.spoke, 0, 'the Crystal spoke its class lines');
    });

    group('THE CODE');
    check('the hooks: the map only with the flag and not with the Flux test room\'s; no save read and nothing written to storage; the start; the 3D view builds the room; the page loads the script; nothing of it is in the players\' way without the flag', () => {
        const grow = rd('js/facilitygrow.js'), play = rd('js/facilityplay.js'), save = rd('js/facilitysave.js'), map = rd('view3d/gamemap.js'), page = rd('game.html'), tc = rd('js/testchamber.js');
        ok(/typeof TEST_CHAMBER_MAP !== "undefined" && !M\._fluxLab && [^\n]*\/\[\?&\]testchamber\\b\/\.test\(window\.location\.search \|\| ""\)/.test(grow), 'js/facilitygrow.js does not put the room in with the flag alone');
        ok(/if \(typeof testChamberOn === "function" && testChamberOn\(\)\) return null;/.test(save), 'js/facilitysave.js reads a save in the chamber'); ok(/!\(typeof testChamberOn === "function" && testChamberOn\(\)\); Storage\.prototype\.setItem/.test(play), 'js/facilityplay.js lets the chamber write to storage');
        ok(/const chamber = !away && !lab && typeof testChamberOn === "function" && testChamberOn\(\);/.test(play) && /_fp\.saveReady = !away && !lab && !chamber;/.test(play) && /if \(chamber && typeof testChamberStart === "function"\) testChamberStart\(F\);/.test(play), 'js/facilityplay.js: the start');
        ok(/\.filter\(r => r\.id === 'test_chamber'\)\.map\(r => r\.id\)\)/.test(map), 'view3d/gamemap.js does not build the room'); ok(/<script src="js\/testchamber\.js\?v=[0-9a-z-]+"><\/script>/.test(page) && /"js\/testchamber\.js": "TEST_CHAMBER"/.test(page), 'game.html does not load the script, or does not check it');
        ok(/function testChamberChip\(\) \{\n\s*if \(!testChamberOn\(\) \|\| _tcEls/.test(tc) && /function testChamberEnergy\(\) \{\n\s*if \(!testChamberOn\(\)/.test(tc) && /function testChamberSquadSet\(list\) \{\n\s*if \(!testChamberOn\(\)/.test(tc), 'a maker that works without the flag');
        ok(!/Math\.random|localStorage|sessionStorage/.test(tc.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')), 'js/testchamber.js rolls dice or touches storage');
    });

    // THE REAL PAGE: the chamber in the 3D view with card battles, its panel worked as a finger would (its own controls set and pressed). The frames no check looks at are not drawn.
    const R = realPage('dev&testchamber&engine=3d&battles=cards', FOE + `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear();
    var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(i < k - 1); render(); } }, room = function (u) { var r = facilityRoomAt(u.x, u.y, _fp.F); return r ? r.id : null; };
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, set = function (el, v) { if (el.type === 'checkbox') { if (el.checked !== v) el.click(); } else { el.value = String(v); el.dispatchEvent(new Event('change', { bubbles: true })); } };
    step(3); out.room = room(player); out.covers = V.covers('test_chamber'); out.showing = view3dShowing(); out.cards = cardBattleOn(); out.chip = !!Q('#testChamberChip'); out.chipShown = Q('#testChamberChip') ? getComputedStyle(Q('#testChamberChip')).display : null;
    Q('#testChamberChip').click(); out.open = Q('#testChamberPanel').classList.contains('open'); var rows = QA('#testChamberPanel [data-squad]'); out.rows = rows.length;
    var fill = function (row, o) { Object.keys(o).forEach(function (k) { set(row.querySelector('[data-k="' + k + '"]'), o[k]); }); };
    fill(rows[0], { element: 'ice', role: 'brawler', evolved: true, level: 10, cards: 3 }); fill(rows[1], { element: 'toxic', role: 'sniper', evolved: true, level: 9, cards: 1 }); fill(rows[2], { element: 'fire', role: 'camper', evolved: false, level: 5 });
    out.names = rows.map(function (r) { return r.querySelector('.tc-form').textContent; }).join(); Q('#testChamberPanel [data-act="squad"]').click();
    out.squad = partyMembers().map(function (f) { return [f.evolved || 'unevolved', f.element, f.role, f.level, (f.energy || []).map(function (x) { return x || ''; }).join('|')].join(':'); }).join(' ');
    Q('#testChamberPanel [data-class="gunslinger"]').click(); out.cls = playerClassKey; out.lit = QA('#testChamberPanel [data-class].on').map(function (b) { return b.dataset.class; }).join();
    var erows = QA('#testChamberPanel [data-enemy]'); out.enemyRows = erows.length; fill(erows[0], { form: 'maw', level: 6 }); fill(erows[1], { form: '' }); fill(erows[2], { form: '' }); Q('#testChamberPanel [data-act="enemies"]').click();   // (ENEMIES: a robot's forms, the owner, 2026-12-11)
    out.sent = testChamberEnemies().map(function (f) { return f.evolved + ':' + f.level; }).join(); out.sentSay = (Q('#testChamberPanel [data-say="enemies"]') || {}).textContent || '';
    Q('#testChamberPanel [data-act="energy"]').click(); out.stock = ELEMENTS.filter(function (e) { return energyElementOk(e.id); }).map(function (e) { return energyCount(e.id); }).join();
    Q('#testChamberPanel [data-act="close"]').click(); out.closed = !Q('#testChamberPanel').classList.contains('open'); step(3);
    var foe = testChamberEnemies()[0] || __foe(player.x + 3, player.y + 1); step(3);   // (the one the panel sent out: a Frost Maw)
    out.bodies = V.has(foe) && partyMembers().every(function (f) { return V.has(f); });
    out.chose = cardBattleChoose(foe); step(3); out.battle = cardBattleActive(); out.inBattle = cardBattleFoes().length;
    var n = 0; V.dry(true); while (n++ < 900 && !document.body.classList.contains('cb-on')) render(); V.dry(false); step(1); out.screen = document.body.classList.contains('cb-on'); out.hidden = getComputedStyle(Q('#testChamberChip')).display;   // (the battle's own screen up: the walk to it and its black are over)
    out.store = Object.keys(localStorage).length;
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);
    group('IN A REAL BROWSER: THE CHAMBER IN THE 3D VIEW WITH CARD BATTLES, ITS PANEL WORKED');
    check('it starts in the chamber with no error, the 3D view showing the room it built, card battles on, the TEST CHAMBER chip on the screen', () => {
        if (R === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!R.none, 'the page left no result'); same(R.threw || '', '', 'it threw'); same((R.errs || []).join(), '', 'page errors'); same(R.start + ',' + R.view, 'done,ready', 'the start and the view (' + R.error + ')');
        same(JSON.stringify([R.room, R.covers, R.showing, R.cards, R.chip, R.chipShown]), '["test_chamber",true,true,true,true,"block"]', 'the room, built, showing, card battles, the chip');
    });
    check('the panel: three places set to a Frost Maw 10, a Rotshard 9 with one card and an unevolved fire technician 5 name their forms, and MAKE THIS SQUAD makes them; a class is chosen and lit; ENEMIES sends out a Frost Maw 6 (a robot\'s form, the owner, 2026-12-11); the stock is nine of each; it closes', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(JSON.stringify([R.open, R.rows, R.names]), '[true,3,"FROST MAW,ROTSHARD,UNEVOLVED"]', 'open, its places, the forms named');
        same(R.squad, 'maw:ice:brawler:10:ice|ice|ice rotshard:toxic:sniper:9:toxic|| unevolved:fire:camper:5:fire', 'the squad made'); same(R.cls + ',' + R.lit, 'gunslinger,gunslinger', 'the class');
        same(R.enemyRows + '|' + R.sent, '3|maw:6', 'the enemy places, and what was sent out'); ok(/1 SENT OUT: FROST MAW 6/.test(R.sentSay), 'its words: ' + R.sentSay);
        ok(/^9(,9){6,}$/.test(R.stock), 'the stock: ' + R.stock); same(R.closed, true, 'it did not close');
    });
    check('the 3D view draws the squad and the enemy the panel sent out (a robot\'s form); the enemy chosen starts a card battle with it in it, the chip out of its banner\'s way; nothing was written to storage', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(JSON.stringify([R.bodies, R.chose, R.battle, R.inBattle, R.screen, R.hidden]), '[true,true,true,1,true,"none"]', 'the bodies, the choosing, the battle, who is in it, its screen up, the chip'); same(R.store, 0, 'keys in storage');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
