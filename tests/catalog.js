// THE CATALOG (catalog.html, made by tools/catalog.js; its stage, js/showcase.js at ?testchamber&showcase; the practice dummy, view3d/dummy.js); docs/CATALOG.md
// ASKED (the owner, 2026-11-30): "a page off my homepage that would be a catalog of all the creatures in the game, all the followers, and it would have all of their attacks and their stats,
// their types, their class, and obviously a picture. And you should be able to move or rotate the creature around and tap it to for it to use the attack that is selected"; then "What you
// can meet", "Turn and zoom", and "an attack dummy, like a dummy on a stick".
// Checked: the page is what the code makes now, lists exactly what the game has (every form, the unevolved followers, every class of every species a spawn table makes, the bosses) with a
// picture each, and the home page links it; without the stage's flag nothing of the game changes; with it the stage keeps nothing and starts empty; the dummy never falls and takes every type
// plainly. In a real browser (no Chromium: it says so and passes): a form's and an ant's attacks played on the dummy, a tap on the subject plays the one chosen, a drag turns the
// camera and plays nothing, a boss stands and plays nothing; the 3D view draws the dummy; and the page itself lists, shows and chooses.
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
    run(`globalThis.__writes = [];`);
    for (const rel of scriptOrder()) { if (rel === 'js/init.js') run(`{ const L = localStorage, set = L.setItem, rm = L.removeItem; L.setItem = function (k, v) { __writes.push('set ' + k); return set.call(L, k, v); }; L.removeItem = function (k) { __writes.push('remove ' + k); return rm.call(L, k); }; }`); try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;');
    return { run, J, sb };
}
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// a page of the repository in a real browser (software WebGL): `page` with `query`, `post` run after its scripts; its result is a hidden block (a page that leaves none is run once more)
function realPage(page, query, post) { const r = onePage(page, query, post); return r && r.none ? onePage(page, query, post) : r; }
function onePage(page, query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cat-')), file = path.join(dir, page), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd(page).replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=90000', '--dump-dom', 'file://' + file + (query ? '?' + query : '')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__cat"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

(async () => {
    const CAT = require('../tools/catalog.js');
    const made = await CAT.make(), D = made.D;
    group('THE PAGE: WHAT THE CODE MAKES, WHAT THE GAME HAS');
    check('catalog.html is what tools/catalog.js makes from the code now (run node tools/catalog.js, or the stamp)', () => { same(rd(CAT.OUT) === made.html, true, 'catalog.html is stale'); });
    const PLAIN = await boot('?testchamber', {}), ON = await boot('?testchamber&showcase', {});
    check('it lists exactly what the game has: the 33 evolved forms (each element\'s form of each class, WATER, GROUND, ROCK and, since SIR SALVAGE gives it, METAL among them since 2026-12-28) and the 3 unevolved followers; no creature and no boss (gone with the creatures, 2026-12-11); no id twice', () => {
        const want = ON.J(`(function(){ const forms = []; for (const e of ELEMENTS.filter(x => (!x.unfound || x.hadFound) && energyElementOk(x.id))) for (const r of ['brawler', 'sniper', 'camper']) { const d = testChamberForm(e.id, r); if (d) forms.push('form:' + d.id); }
            return { forms, young: ['young:brawler', 'young:sniper', 'young:camper'] }; })()`);
        const ids = D.entries.map(e => e.id);
        same(ids.length, new Set(ids).size, 'an id twice');
        same(JSON.stringify(D.entries.filter(e => e.kind === 'form').map(e => e.id)), JSON.stringify(want.forms), 'the forms'); same(want.forms.length, 33, 'the number of forms'); same(D.entries.filter(e => e.element === 'metal').length, 3, 'METAL\'s three');
        same(JSON.stringify(D.entries.filter(e => e.kind === 'young').map(e => e.id)), JSON.stringify(want.young), 'the unevolved');
        same(D.entries.filter(e => e.kind !== 'form' && e.kind !== 'young').map(e => e.id).join(), '', 'a creature or a boss'); same(D.entries.length, 36, 'how many (31 till the creatures and the bosses went, 2026-12-11)');
    });
    check('each has its stats, its types (its class among them), and its attacks; a form\'s are its battle cards: its basic attack, every move of its form (a Technician\'s Secondary the one it plays in a card battle, js/techsecond.js), its Ultimate', () => {
        const forms = ON.J(`(function(){ const o = {}; for (const id of Object.keys(EVOLUTIONS)) { const d = EVOLUTIONS[id]; if (d.legacy || !d.role) continue; o[id] = { moves: evoMoveIds(d).map(m => typeof techSecondId === 'function' ? techSecondId({ evolved: id }, m) : m), ult: FORM_ULTIMATES[id] ? String(FORM_ULTIMATES[id].name).toUpperCase() : null }; } return o; })()`);
        for (const e of D.entries) {
            ok(e.stats.length >= 4 && e.stats.every(s => s[1] !== null && s[1] !== '' && !/NaN|undefined/.test(String(s[1]))), e.id + ': its stats ' + JSON.stringify(e.stats));
            ok(e.types.some(t => t[0] === 'CLASS'), e.id + ': no class'); ok(e.plays.length > 0, e.id + ': no attack');
            if (e.kind === 'form') { const F = forms[e.form]; same(e.plays.filter(p => p.play).map(p => p.id).join(), ['basic'].concat(F.moves.map(m => 'move:' + m)).concat(F.ult ? ['ult'] : []).join(), e.id + ': its attacks'); ok(!F.ult || e.plays.some(p => p.tag === 'ULTIMATE' && p.name === F.ult), e.id + ': its Ultimate named'); }
        }
    });
    check('each form\'s always-on ability is on the page, once, in the game\'s own words (js/passives.js), and no form\'s is left out (2026-12-28; the page had none of them till then)', () => {
        const want = ON.J(`(function(){ const o = {}; for (const id of Object.keys(EVOLUTIONS)) o[id] = (passiveOf(id) || []).map(p => [p.name, p.rule]); return o; })()`); let n = 0;
        for (const e of D.entries) { if (e.kind !== 'form') continue; const has = e.plays.filter(p => !p.play && /^Always on/.test(p.why)); same(JSON.stringify(has.map(p => [p.name, p.note])), JSON.stringify(want[e.form]), e.id + ': its ability'); n += has.length;
            const names = e.plays.filter(p => !p.play).reduce((l, p) => l.concat(p.name.split(' \u00b7 ')), []); same(names.length, new Set(names).size, e.id + ': an ability twice: ' + names.join()); for (const p of e.plays) if (!p.play && !/^Always on/.test(p.why)) ok(!has.some(h => h.name.indexOf(p.name) === 0), e.id + ': ' + p.name + ' twice'); }
        ok(n >= 25, 'only ' + n + ' abilities on the page');
    });
    check('INTELLIGENCE is among each follower\'s stats, read from the code (the owner, 2026-12-19; js/evolution.js INTELLIGENCE): a form its own percent, an unevolved follower the egg\'s', () => {
        const want = ON.J(`(function(){ const o = { egg: Math.round(INTELLIGENCE.tiers[INTELLIGENCE.egg] * 100) + '%' }; for (const id of Object.keys(EVOLUTIONS)) o[id] = Math.round(EVOLUTIONS[id].intelligence * 100) + '%'; return o; })()`);
        for (const e of D.entries) { const row = (e.stats || []).find(r => r[0] === 'INTELLIGENCE'); ok(row, e.id + ' has no INTELLIGENCE'); same(row[1], e.form ? want[e.form] : want.egg, e.id + ' INTELLIGENCE'); }
        const maw = D.entries.find(e => e.form === 'maw'); ok(maw, 'no FROST MAW'); same(maw.stats.find(r => r[0] === 'INTELLIGENCE')[1], '65%', 'FROST MAW');
    });
    check('ACCURACY is among each follower\'s stats, before INTELLIGENCE, read from the code (the owner, 2026-12-19; js/evolution.js ACCURACY): a form its own tier\'s percent, an unevolved follower the egg\'s; the old accuracy stat, AIM, and WILL, the real time\'s, not shown since the card audit of 2026-12-21, and SPEED its card battle\'s tier and hexes', () => {
        const want = ON.J(`(function(){ const o = { egg: Math.round(ACCURACY.tiers[ACCURACY.egg] * 100) + '%' }; for (const id of Object.keys(EVOLUTIONS)) o[id] = Math.round(EVOLUTIONS[id].accuracy * 100) + '%'; return o; })()`);
        for (const e of D.entries) { const k = (e.stats || []).map(r => r[0]), row = (e.stats || []).find(r => r[0] === 'ACCURACY'); ok(row, e.id + ' has no ACCURACY'); same(row[1], e.form ? want[e.form] : want.egg, e.id + ' ACCURACY'); ok(k.indexOf('ACCURACY') === k.indexOf('INTELLIGENCE') - 1, e.id + ': ACCURACY just before INTELLIGENCE'); ok(k.indexOf('AIM (REAL-TIME)') < 0 && k.indexOf('WILL') < 0, e.id + ': the real time\'s AIM or WILL shown'); const sp = (e.stats || []).find(r => r[0] === 'SPEED'); ok(sp && /^(FAST|NORMAL|SLOW) \u00b7 \d HEX(ES)? A MOVE$/.test(sp[1]), e.id + ': its SPEED ' + (sp && sp[1])); }
        const at = id => { const e = D.entries.find(x => x.form === id); return e ? e.stats.find(r => r[0] === 'ACCURACY')[1] : 'none'; };
        same([at('quillstone'), at('maw'), at('jellyram'), at('rimestar')].join(), '90%,93%,96%,100%', 'QUILLSTONE Wild, FROST MAW Loose, JELLY RAM Steady, RIMESTAR Never misses');
    });
    check('every entry has its picture (img/catalog, taken from the stage by tools/catalogshots.js) and the page shows it', () => {
        for (const e of D.entries) { ok(fs.existsSync(path.join(ROOT, CAT.picOf(e.id))), e.id + ': no picture at ' + CAT.picOf(e.id)); ok(made.html.indexOf('src="' + CAT.picOf(e.id) + '"') > 0, e.id + ': the page does not show its picture'); }
    });
    check('the home page links it (its index and a row of its own); the page links back home; its frame is the stage (the game itself, play.html?testchamber&showcase in 3D with card battles)', () => {
        const h = rd('index.html'); ok(/<nav class="index[\s\S]*?<a href="catalog\.html">[\s\S]*?Catalog[\s\S]*?<\/nav>/.test(h), 'not in the index'); ok(/<h2>Catalog<\/h2>[\s\S]*?href="catalog\.html"/.test(h), 'no row');
        ok(/<a class="back" href="index\.html">/.test(made.html), 'no way home'); same(CAT.STAGE, 'play.html?testchamber&showcase&engine=3d&battles=cards', 'the stage'); ok(made.html.indexOf(JSON.stringify(CAT.STAGE)) > 0, 'the page does not load the stage');
    });

    group('WITHOUT THE FLAG: THE GAME AS IT WAS');
    check('the test chamber without ?showcase: the mode off, its squad of three, the battles\' own deal, a dummy-less game; nothing of the stage made', () => {
        const r = PLAIN.J(`(function(){ return { on: showcaseOn(), squad: partyMembers().length, dealt: CARD_BATTLE.dealt, stage: !!_fp.showcase, cls: document.documentElement.classList ? document.documentElement.classList.contains('showcase') : false, hidden: showcaseDummyHidden() }; })()`);
        same(JSON.stringify(r), JSON.stringify({ on: false, squad: 3, dealt: true, stage: false, cls: false, hidden: false }), 'the game without the flag');
    });

    group('WITH THE FLAG: THE STAGE (THE CODE)');
    check('?testchamber&showcase: the mode on; it starts empty (no follower, no creature, the player alone), the battles dealt no hand, no enemy blocks its turn away; nothing written to storage', () => {
        const r = ON.J(`(function(){ return { on: showcaseOn(), fol: followers.length, foes: actors.filter(a => (!!a && !!a.isRival) && !a.dead).length, dealt: CARD_BATTLE.dealt, block: CARD_BATTLE.foeBlock.on, stage: !!_fp.showcase, writes: __writes.filter(w => !/conduit_ring_used/.test(w)).length }; })()`);
        same(JSON.stringify(r), JSON.stringify({ on: true, fol: 0, foes: 0, dealt: false, block: false, stage: true, writes: 0 }), 'the stage at its start');
    });
    check('the practice dummy never falls (a blow past its health tops it up, and marks the hit for its wobble), takes every damage type plainly (no weakness, no resistance), and pays nothing; it is a plain follower of the robots\' side at the level (a worker ant till the creatures went, 2026-12-11)', () => {
        const r = ON.J(`(function(){ const at = testChamberTile(_fp.F, SHOWCASE.spot), a = _scDummyMake(at, 10), b = _scDummyMake([at[0] + 2, at[1]], 5);
            const h0 = a.health; applyDamage(a, 5e7, player); const out = { kinds: [a, b].map(u => (u.isFollower && !u.evolved && u.team === 'red' && u.isRival ? 'rival:' : '?:') + u.level).join(), dead: a.dead, full: a.health === a.maxHealth && a.health === h0, hit: Number.isFinite(a._scHitAt), row: dmgRow(a), plainRow: !!dmgRow(Object.assign({}, a, { showcaseDummy: false, evolved: 'maw' })), pays: a.noReward && b.noReward, still: a.moveSpeed === 0 && b.moveSpeed === 0 };
            for (const u of [a, b]) { actors = actors.filter(x => x !== u); const i = followers.indexOf(u); if (i >= 0) followers.splice(i, 1); } return out; })()`);
        same(JSON.stringify(r), JSON.stringify({ kinds: 'rival:10,rival:5', dead: false, full: true, hit: true, row: null, plainRow: true, pays: true, still: true }), 'the dummy');
    });
    check('a stage follower is the game\'s own: made by the test chamber\'s maker into its element\'s form of its class, at level 10 (the cap) with the balance page\'s base and three cards of its element; its pace from that base, not a personality drawn at random', () => {
        const r = ON.J(`(function(){ const out = []; for (let i = 0; i < 4; i++) { const f = _scFollower({ element: 'ice', role: 'brawler', evolved: true, level: 10, cards: 3 }, null); out.push([f.evolved, f.level, f.energy.join('|'), JSON.stringify(f.base) === JSON.stringify(SHOWCASE.base), f.moveSpeed.toFixed(4)].join(':')); actors = actors.filter(x => x !== f); followers.splice(followers.indexOf(f), 1); } return out; })()`);
        same(new Set(r).size, 1, 'four made alike: ' + r.join(' ')); ok(/^maw:10:ice\|ice\|ice:true:0\.0270$/.test(r[0]), 'the Frost Maw: ' + r[0]);
    });

    const bin = findChromium();
    const R = bin ? realPage('game.html', 'dev&testchamber&showcase&engine=3d&battles=cards', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error, plays: {} };
  try { gameState.running = true;
    var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(i < k - 1); render(); } };
    var until = function (fn, most) { var i = 0; V.dry(true); while (i++ < (most || 900) && !fn()) render(); V.dry(false); render(); return i; };
    until(function () { return showcaseState().ready; }); out.ready = showcaseState().ready; out.html = document.documentElement.classList.contains('showcase');
    var play = function (id) { var h0 = _sc.dummy._scHitAt, sw = false, ok = showcasePlay(id); step(2); var busy = showcaseState().busy; var n = until(function () { if (_sc.dummy._swallowedBy) sw = true; return showcaseState().idle && !showcaseState().busy; }, 1500);
      return [ok, busy, _sc.dummy._scHitAt !== h0 || sw, !_sc.dummy.dead && _sc.dummy.health === _sc.dummy.maxHealth, !_sc.subj.dead, n < 1500].join(); };
    showcasePick('form:maw'); until(function () { return showcaseState().id === 'form:maw' && showcaseState().idle; });
    out.maw = [_sc.subj.evolved, _sc.subj.level, cardBattlePhase(), _cb.turn && _cb.turn.who, partyMembers().length, cardBattleFoes().length, V.bodyKey(_sc.subj), V.bodyKey(_sc.dummy), V.bodyKey(player)].join();
    out.mawPlays = showcasePlays().map(function (p) { return p.id; }).join();
    showcasePlays().forEach(function (p) { out.plays['maw ' + p.id] = play(p.id); });
    // A TAP on the Frost Maw plays the attack chosen; one beside it plays nothing; a drag turns the camera and plays nothing
    var c = document.getElementById('cavernCanvas'), r = c.getBoundingClientRect(), u = _sc.subj, L = facilityLiftPx(u.x, u.y), p = V.screenNow(u.x, u.y, L + 20), at = [r.left + p[0] * r.width / c.width, r.top + p[1] * r.height / c.height];
    var ev = function (k, x, y, id) { c.dispatchEvent(new PointerEvent(k, { clientX: x, clientY: y, pointerId: id || 1, isPrimary: (id || 1) === 1, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    showcaseSelect('move:chomp'); ev('pointerdown', at[0], at[1]); ev('pointerup', at[0], at[1]); step(2); out.tap = [showcaseState().busy, showcaseState().playing].join(); until(function () { return showcaseState().idle && !showcaseState().busy; }, 1500);
    ev('pointerdown', 6, 6); ev('pointerup', 6, 6); step(2); out.tapOff = showcaseState().busy;
    var y0 = showcaseState().yaw; ev('pointerdown', at[0], at[1]); for (var i = 1; i <= 10; i++) ev('pointermove', at[0] + i * 20, at[1]); ev('pointerup', at[0] + 200, at[1]); step(2); out.drag = [Math.abs(showcaseState().yaw - y0) > 0.3, showcaseState().busy].join();
    var z0 = showcaseState().zoom; showcaseZoom(1.3); out.zoom = showcaseState().zoom > z0;
    showcasePick('young:sniper', 'toxic'); until(function () { return showcaseState().id === 'young:sniper' && showcaseState().idle; });
    out.young = [_sc.subj.evolved || 'unevolved', _sc.subj.element, _sc.subj.role].join(); out.plays['young basic'] = play('basic');
    showcasePortrait(true, 3, -0.7); step(2); out.portrait = [V.has(_sc.dummy), V.bodyKey(_sc.dummy)].join(); showcasePortrait(false); step(2);
    out.store = Object.keys(localStorage).filter(function (k) { return k !== 'conduit_ring_used'; }).length;
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__cat'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`) : null;

    group('IN A REAL BROWSER: THE STAGE (THE GAME AT ?testchamber&showcase, IN 3D WITH CARD BATTLES)');
    check('it starts with no error, the 3D view up, the page the picture alone, and tells it is ready', () => {
        if (R === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!R.none, 'the page left no result'); same(R.threw || '', '', 'it threw'); same((R.errs || []).join(), '', 'page errors'); same(R.start + ',' + R.view, 'done,ready', 'the start and the view (' + R.error + ')');
        same(R.ready + ',' + R.html, 'true,true', 'ready, the picture alone');
    });
    check('the Frost Maw on the stage: the game\'s form at level 10 (the cap), in a card battle with the dummy (its turn yours), the 3D view drawing the Maw and the dummy, the cube not drawn; its BASIC ATTACK, CHOMP and ABSOLUTE ZERO each played on the dummy (hit, or swallowed and let go), which never falls', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.maw, 'maw,10,on,you,1,1,maw,dummy,', 'the stage'); same(R.mawPlays, 'basic,move:chomp,ult', 'its attacks');
        for (const k of ['maw basic', 'maw move:chomp', 'maw ult']) same(R.plays[k], 'true,true,true,true,true,true', k + ' (played, playing, the dummy hit, whole, the Maw up, idle again)');
    });
    check('a tap on the Frost Maw plays the attack chosen; a tap beside it plays nothing; a finger dragged sideways turns the camera round and plays nothing; it zooms', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.tap, 'true,move:chomp', 'the tap on it'); same(R.tapOff, false, 'a tap beside it played'); same(R.drag, 'true,false', 'the drag (turned, played nothing)'); same(R.zoom, true, 'the zoom');
    });

    check('an unevolved toxic Mage\'s shot on the dummy (a creature\'s and a boss\'s turns went with them, 2026-12-11); the picture\'s mode draws the subject alone; nothing written to storage', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.plays['young basic'], 'true,true,true,true,true,true', 'young basic'); same(R.young, 'unevolved,toxic,sniper', 'the unevolved Mage');
        same(R.portrait, 'true,', 'the dummy left out of the picture'); same(R.store, 0, 'storage written');
    });

    const P = bin ? realPage('catalog.html', '', `(function wait(n) {
  if (n < 40) return setTimeout(function () { wait(n + 1); }, 100);
  var out = {}; try {
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    out.entries = QA('.entry').length; out.first = Q('.head h1').textContent; out.frame = Q('#frame').getAttribute('src');
    Q('.entry[data-id="form:maw"]').click(); out.picked = [Q('.head h1').textContent, location.hash, Q('.entry[aria-current="true"]').getAttribute('data-id')].join();
    out.atks = QA('.atk').map(function (li) { return li.getAttribute('data-play') + ':' + li.getAttribute('aria-current'); }).join();
    Q('.atk[data-play="move:chomp"] > button').click(); out.chosen = QA('.atk[aria-current="true"]').map(function (li) { return li.getAttribute('data-play'); }).join();
    Q('.entry[data-id="young:camper"]').click(); out.vars = QA('.vars button').length; Q('.vars button[data-el="ice"]').click(); out.var = [Q('.vars button[aria-pressed="true"]').getAttribute('data-el'), location.hash].join();
    Q('.filter button[data-f="young"]').click(); out.shown = QA('.grp').filter(function (s) { return !s.hidden; }).map(function (s) { return s.getAttribute('data-group'); }).join();
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 400); }
  var pre = document.createElement('pre'); pre.id = '__cat'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`) : null;
    group('IN A REAL BROWSER: THE PAGE');
    check('it lists all 36 with the first shown, its frame the stage; a tap on an entry shows it and names it in the address; its first attack chosen, another chosen by a tap; a variant chosen; a filter shows one group', () => {
        if (P === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!P.none, 'the page left no result'); same(P.threw || '', '', 'it threw');
        same([P.entries, P.first, P.frame].join(), '36,QUILLSTONE,' + CAT.STAGE, 'the list, the first, the frame');
        same(P.picked, 'FROST MAW,#form%3Amaw,form:maw', 'the tap on the Frost Maw'); same(P.atks, 'basic:true,move:chomp:false,ult:false,ability:false', 'its attacks, and its COLD SNAP'); same(P.chosen, 'move:chomp', 'the attack chosen');
        same(P.vars, 7, 'the unevolved Technician\'s elements'); same(P.var, 'ice,#young%3Acamper~ice', 'the variant'); same(P.shown, 'young', 'the filter');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
