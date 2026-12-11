// THE CATALOG (catalog.html, made by tools/catalog.js; its stage, js/showcase.js at ?testchamber&showcase; the practice dummy, view3d/dummy.js); docs/CATALOG.md
// ASKED (the owner, 2026-11-30): "a page off my homepage that would be a catalog of all the creatures in the game, all the followers, and it would have all of their attacks and their stats,
// their types, their class, and obviously a picture. And you should be able to move or rotate the creature around and tap it to for it to use the attack that is selected"; then "What you
// can meet", "Turn and zoom", and "an attack dummy, like a dummy on a stick".
// Checked: the page is what the code makes now, lists exactly what the game has (every form, the unevolved followers, every class of every species a spawn table makes, the bosses) with a
// picture each, and the home page links it; without the stage's flag nothing of the game changes; with it the stage keeps nothing and starts empty; the dummy never falls and takes every type
// plainly. In a real browser (no Chromium: it says so and passes): a form's, an ant's and a roly-poly's attacks played on the dummy, a tap on the subject plays the one chosen, a drag turns the
// camera and plays nothing, a boss stands and plays nothing; the 3D view draws the dummy; and the page itself lists, shows and chooses.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
process.on('unhandledRejection', () => {});
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

async function boot(search, store) {
    const sb = makeBrowserSandbox(store || {}); sb.location.search = search || '';
    const context = vm.createContext(sb);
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
    check('it lists exactly what the game has: the 21 evolved forms (each element\'s form of each class), the 3 unevolved followers, every class of every species a spawn table makes, and the 3 bosses; no id twice', () => {
        const want = ON.J(`(function(){ const forms = [], met = new Set(); for (const e of ELEMENTS.filter(x => !x.unfound && energyElementOk(x.id))) for (const r of ['brawler', 'sniper', 'camper']) { const d = testChamberForm(e.id, r); if (d) forms.push('form:' + d.id); }
            for (const k of Object.keys(SPAWN_TABLES)) for (const st of SPAWN_TABLES[k]) for (const sp of st.races) for (const c of Object.keys(st.classes)) met.add('creature:' + sp + ':' + c);
            return { forms, young: ['young:brawler', 'young:sniper', 'young:camper'], met: [...met].sort(), bosses: Object.keys(BOSS_ENCOUNTERS).map(k => 'boss:' + k) }; })()`);
        const ids = D.entries.map(e => e.id);
        same(ids.length, new Set(ids).size, 'an id twice');
        same(JSON.stringify(D.entries.filter(e => e.kind === 'form').map(e => e.id)), JSON.stringify(want.forms), 'the forms'); same(want.forms.length, 21, 'the number of forms');
        same(JSON.stringify(D.entries.filter(e => e.kind === 'young').map(e => e.id)), JSON.stringify(want.young), 'the unevolved');
        same(JSON.stringify(D.entries.filter(e => e.kind === 'creature').map(e => e.id).sort()), JSON.stringify(want.met), 'the creatures');
        same(JSON.stringify(D.entries.filter(e => e.kind === 'boss').map(e => e.id)), JSON.stringify(want.bosses), 'the bosses'); same(D.entries.length, 35, 'how many');
    });
    check('each has its stats, its types (its class among them), and its attacks; a form\'s are its battle cards: its basic attack, every move of its form (a Technician\'s Secondary the one it plays in a card battle, js/techsecond.js), its Ultimate; a creature\'s its bite and its special; a boss\'s its encounter\'s moves, listed', () => {
        const forms = ON.J(`(function(){ const o = {}; for (const id of Object.keys(EVOLUTIONS)) { const d = EVOLUTIONS[id]; if (d.legacy || !d.role) continue; o[id] = { moves: evoMoveIds(d).map(m => typeof techSecondId === 'function' ? techSecondId({ evolved: id }, m) : m), ult: FORM_ULTIMATES[id] ? String(FORM_ULTIMATES[id].name).toUpperCase() : null }; } return o; })()`);
        for (const e of D.entries) {
            ok(e.stats.length >= 4 && e.stats.every(s => s[1] !== null && s[1] !== '' && !/NaN|undefined/.test(String(s[1]))), e.id + ': its stats ' + JSON.stringify(e.stats));
            ok(e.types.some(t => t[0] === 'CLASS'), e.id + ': no class'); ok(e.plays.length > 0, e.id + ': no attack');
            if (e.kind === 'form') { const F = forms[e.form]; same(e.plays.filter(p => p.play).map(p => p.id).join(), ['basic'].concat(F.moves.map(m => 'move:' + m)).concat(F.ult ? ['ult'] : []).join(), e.id + ': its attacks'); ok(!F.ult || e.plays.some(p => p.tag === 'ULTIMATE' && p.name === F.ult), e.id + ': its Ultimate named'); }
            if (e.kind === 'creature') ok(e.plays[0].id === 'bite' && e.plays.every(p => p.play), e.id + ': its bite first, all played');
            if (e.kind === 'boss') ok(e.plays.some(p => !p.play && p.why), e.id + ': its encounter\'s moves listed and not played');
        }
        ok(D.entries.find(e => e.id === 'creature:ant:striker').plays.map(p => p.name).join() === 'BITE,LEAP STRIKE', 'the ant striker\'s'); ok(D.entries.find(e => e.id === 'creature:rolypoly:tank').plays.map(p => p.id).join() === 'bite,curl', 'the roly-poly\'s');
        ok(D.entries.find(e => e.id === 'boss:sewer_cistern').plays.filter(p => p.play).map(p => p.id).join() === 'bite,special', 'the Toxic Ant Queen\'s own bite and special play');
    });
    check('every entry has its picture (img/catalog, taken from the stage by tools/catalogshots.js) and the page shows it', () => {
        for (const e of D.entries) { ok(fs.existsSync(path.join(ROOT, CAT.picOf(e.id))), e.id + ': no picture at ' + CAT.picOf(e.id)); ok(made.html.indexOf('src="' + CAT.picOf(e.id) + '"') > 0, e.id + ': the page does not show its picture'); }
    });
    check('the home page links it (its index and a row of its own); the page links back home; its frame is the stage (the game itself, play.html?testchamber&showcase in 3D with card battles)', () => {
        const h = rd('index.html'); ok(/<nav class="index[\s\S]*?<a href="catalog\.html">[\s\S]*?Catalog[\s\S]*?<\/nav>/.test(h), 'not in the index'); ok(/<h2>Catalog<\/h2>[\s\S]*?href="catalog\.html"/.test(h), 'no row');
        ok(/<a class="back" href="index\.html">/.test(made.html), 'no way home'); same(CAT.STAGE, 'play.html?testchamber&showcase&engine=3d&battles=cards', 'the stage'); ok(made.html.indexOf(JSON.stringify(CAT.STAGE)) > 0, 'the page does not load the stage');
    });

    group('WITHOUT THE FLAG: THE GAME AS IT WAS');
    check('the test chamber without ?showcase: the mode off, its squad of three, the battles\' own deal and the ants\' limit, a dummy-less game; nothing of the stage made', () => {
        const r = PLAIN.J(`(function(){ return { on: showcaseOn(), squad: partyMembers().length, dealt: CARD_BATTLE.dealt, ants: !!CARD_BATTLE.ants, stage: !!_fp.showcase, cls: document.documentElement.classList ? document.documentElement.classList.contains('showcase') : false, hidden: showcaseDummyHidden() }; })()`);
        same(JSON.stringify(r), JSON.stringify({ on: false, squad: 3, dealt: true, ants: true, stage: false, cls: false, hidden: false }), 'the game without the flag');
    });

    group('WITH THE FLAG: THE STAGE (THE CODE)');
    check('?testchamber&showcase: the mode on; it starts empty (no follower, no creature, the player alone), the battles dealt no hand, no ants\' limit, no enemy blocks its turn away; nothing written to storage', () => {
        const r = ON.J(`(function(){ return { on: showcaseOn(), fol: followers.length, foes: actors.filter(a => a instanceof Predator && !a.dead).length, dealt: CARD_BATTLE.dealt, ants: CARD_BATTLE.ants, block: CARD_BATTLE.foeBlock.on, stage: !!_fp.showcase, writes: __writes.filter(w => !/conduit_ring_used/.test(w)).length }; })()`);
        same(JSON.stringify(r), JSON.stringify({ on: true, fol: 0, foes: 0, dealt: false, ants: null, block: false, stage: true, writes: 0 }), 'the stage at its start');
    });
    check('the practice dummy never falls (a blow past its health tops it up, and marks the hit for its wobble), takes every damage type plainly (no weakness, no resistance), and pays nothing; it is a worker ant of the level for a follower\'s attacks and a plain follower for a creature\'s', () => {
        const r = ON.J(`(function(){ const at = testChamberTile(_fp.F, SHOWCASE.spot), a = _scDummyMake(true, at, 10), b = _scDummyMake(false, [at[0] + 2, at[1]], 5);
            const h0 = a.health; applyDamage(a, 5e7, player); const out = { kinds: [a.speciesName + ':' + a.className + ':' + a.level, b.isFollower && !b.evolved ? 'follower:' + b.level : '?'].join(), dead: a.dead, full: a.health === a.maxHealth && a.health === h0, hit: Number.isFinite(a._scHitAt), row: dmgRow(a), plainRow: !!dmgRow(Object.assign({}, a, { showcaseDummy: false })), pays: a.noReward && b.noReward, still: a.moveSpeed === 0 && b.moveSpeed === 0 };
            for (const u of [a, b]) { actors = actors.filter(x => x !== u); const i = followers.indexOf(u); if (i >= 0) followers.splice(i, 1); } return out; })()`);
        same(JSON.stringify(r), JSON.stringify({ kinds: 'ant:worker:10,follower:5', dead: false, full: true, hit: true, row: null, plainRow: true, pays: true, still: true }), 'the dummy');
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
    showcasePick('creature:ant:striker'); until(function () { return showcaseState().id === 'creature:ant:striker' && showcaseState().idle; });
    out.ant = [_sc.subj.speciesName, _sc.subj.className, _sc.subj.level, V.bodyKey(_sc.subj) ? V.bodyKey(_sc.subj).split(':')[0] : null, V.bodyKey(_sc.dummy)].join();
    showcasePlays().forEach(function (p) { out.plays['ant ' + p.id] = play(p.id); });
    showcasePick('creature:rolypoly:tank'); until(function () { return showcaseState().id === 'creature:rolypoly:tank' && showcaseState().idle; });
    out.plays['roly bite'] = play('bite'); var okC = showcasePlay('curl'); step(3); out.curl = [okC, _sc.subj.curled > 0].join(); until(function () { return showcaseState().idle && !showcaseState().busy; }, 1500);
    showcasePick('young:sniper', 'toxic'); until(function () { return showcaseState().id === 'young:sniper' && showcaseState().idle; });
    out.young = [_sc.subj.evolved || 'unevolved', _sc.subj.element, _sc.subj.role].join(); out.plays['young basic'] = play('basic');
    showcasePick('boss:nest'); until(function () { return showcaseState().id === 'boss:nest' && showcaseState().idle; });
    out.boss = [_sc.subj.bossName, _sc.subj.level, showcasePlays().every(function (p) { return p.list; }), showcasePlay(showcasePlays()[0].id)].join();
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
    check('a creature\'s attacks are its own turns in the battle: an ant striker\'s BITE and LEAP STRIKE on the dummy (a plain follower); a roly-poly\'s bite, and its CURL; an unevolved toxic Mage\'s shot', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.ant, 'ant,striker,5,ant,dummy', 'the ant on the stage');
        for (const k of ['ant bite', 'ant special', 'roly bite', 'young basic']) same(R.plays[k], 'true,true,true,true,true,true', k);
        same(R.curl, 'true,true', 'the curl'); same(R.young, 'unevolved,toxic,sniper', 'the unevolved Mage');
    });
    check('a boss (THE ANT QUEEN) stands at her encounter\'s level, her moves listed and none played; the picture\'s mode draws the subject alone; nothing written to storage', () => {
        if (!R || R.none || R.threw) { console.log('       (not run)'); return; }
        same(R.boss, 'THE ANT QUEEN,10,true,false', 'the boss'); same(R.portrait, 'true,', 'the dummy left out of the picture'); same(R.store, 0, 'storage written');
    });

    const P = bin ? realPage('catalog.html', '', `(function wait(n) {
  if (n < 40) return setTimeout(function () { wait(n + 1); }, 100);
  var out = {}; try {
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    out.entries = QA('.entry').length; out.first = Q('.head h1').textContent; out.frame = Q('#frame').getAttribute('src');
    Q('.entry[data-id="creature:ant:tank"]').click(); out.picked = [Q('.head h1').textContent, location.hash, Q('.entry[aria-current="true"]').getAttribute('data-id')].join();
    out.atks = QA('.atk').map(function (li) { return li.getAttribute('data-play') + ':' + li.getAttribute('aria-current'); }).join();
    Q('.atk[data-play="special"] > button').click(); out.chosen = QA('.atk[aria-current="true"]').map(function (li) { return li.getAttribute('data-play'); }).join();
    Q('.entry[data-id="young:camper"]').click(); out.vars = QA('.vars button').length; Q('.vars button[data-el="ice"]').click(); out.var = [Q('.vars button[aria-pressed="true"]').getAttribute('data-el'), location.hash].join();
    Q('.filter button[data-f="bosses"]').click(); out.shown = QA('.grp').filter(function (s) { return !s.hidden; }).map(function (s) { return s.getAttribute('data-group'); }).join();
    Q('.entry[data-id="boss:circuitry"]').click(); out.bossAtks = QA('.atk.off').length + '/' + QA('.atk').length;
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 400); }
  var pre = document.createElement('pre'); pre.id = '__cat'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`) : null;
    group('IN A REAL BROWSER: THE PAGE');
    check('it lists all 35 with the first shown, its frame the stage; a tap on an entry shows it and names it in the address; its first attack chosen, another chosen by a tap; a variant chosen; a filter shows one group; a boss\'s moves are listed, not chosen', () => {
        if (P === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!P.none, 'the page left no result'); same(P.threw || '', '', 'it threw');
        same([P.entries, P.first, P.frame].join(), '35,QUILLSTONE,' + CAT.STAGE, 'the list, the first, the frame');
        same(P.picked, 'ANT TANK,#creature%3Aant%3Atank,creature:ant:tank', 'the tap on the ant tank'); same(P.atks, 'bite:true,special:false', 'its attacks'); same(P.chosen, 'special', 'the attack chosen');
        same(P.vars, 7, 'the unevolved Technician\'s elements'); same(P.var, 'ice,#young%3Acamper~ice', 'the variant'); same(P.shown, 'bosses', 'the filter'); same(P.bossAtks, '2/2', 'VOLTWYRM\'s moves');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
