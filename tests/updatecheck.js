// AN UPDATE IS READY (js/updatecheck.js, docs/WEBSITE.md "An update is ready"). The owner, 2027-01-02, of the game kept on an iPad's home screen: "I already have a PWA it would be great if it had
// the ability to show when an update is available to download".
// Held here: the bundler's tiny file names the build; the game asks for it only over the web and never from a kept copy; another build's name brings the plate and the same build's none; a
// bad answer or no answer brings nothing and no error; the plate is hidden in a card battle; a tap saves, remembers the build it went for and loads the page again once; that build does not
// bring the plate back in the same sitting, a later one does.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
async function check(name, fn) { try { await fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // (the test's own stand-ins: what the file answers, a sitting's memory, the page's reload, a button)
    run(`globalThis.__ans = null; globalThis.__asked = []; globalThis.__reloads = 0; globalThis.__mem = {};
        globalThis.fetch = (u, o) => { __asked.push([String(u), o && o.cache]); const a = __ans; if (a === 'throw') return Promise.reject(new Error('offline')); return Promise.resolve({ ok: a !== 'bad', text: () => Promise.resolve(a === 'bad' ? '<html>404</html>' : String(a)) }); };
        globalThis.sessionStorage = { getItem: k => (k in __mem ? __mem[k] : null), setItem: (k, v) => { __mem[k] = String(v); }, removeItem: k => { delete __mem[k]; } };
        try { location.reload = () => { __reloads++; }; } catch (e) {}
        globalThis.__el = () => _upd.el ? { on: _upd.el.className === 'on', words: String(_upd.el.innerHTML) } : null;`);
    const B = run('BUILD_VERSION'), ask = async a => { run('__ans = ' + JSON.stringify(a)); const r = await run('updateCheckNow()'); return r; };

    group('THE CODE');
    await check('the bundler writes the build\'s name into dist/build.json; the game\'s file is loaded with the game and in its boot check; the plate has its style', () => {
        const b = rd('tools/bundle.js'), g = rd('game.html');
        ok(/note: JSON\.stringify\(\{ build \}\)/.test(b) && /writeFileSync\(path\.join\(ROOT, 'dist\/build\.json'\), b\.note\)/.test(b), 'the bundler');
        same(JSON.parse(rd('dist/build.json')).build, B, 'dist/build.json names the build');
        ok(/<script src="js\/updatecheck\.js\?v=/.test(g) && /"js\/updatecheck\.js": "UPDATE_CHECK"/.test(g), 'in game.html, and in its boot check'); ok(/#updateNote \{ position: fixed;/.test(g) && /#updateNote\.on \{ display: block;/.test(g), 'its style');
        ok(/^conduit_fp_/.test(run('UPDATE_CHECK.triedKey')), 'its key is the game\'s');
    });
    await check('only for players: over the web and not the website\'s background; in a test nothing is asked for and nothing is started', () => {
        same(run('updateCheckOn()'), false, 'on, in a test'); same(run('_upd.started'), false, 'started'); same(run('__asked.length'), 0, 'asked');
        const on = (proto, q) => run(`(function(){ const was = globalThis.location; try { const L = { protocol: ${JSON.stringify(proto)}, search: ${JSON.stringify(q)} }; return (new Function('location', 'fetch', 'return ' + updateCheckOn.toString().replace(/^function updateCheckOn\\(\\) /, '(function () ') + ')()'))(L, function(){}); } catch (e) { return String(e); } })()`);
        same(on('https:', ''), true, 'https, the plain address'); same(on('https:', '?dev'), true, 'https ?dev'); same(on('https:', '?attract'), false, 'the website\'s background'); same(on('http:', ''), false, 'http'); same(on('file:', ''), false, 'a file');
    });
    await check('what a fetched file names: a build\'s name, or nothing (an error\'s page, a half file, another thing)', () => {
        same(J(`[updateBuildOf('{"build":"2027-01-09z"}'), updateBuildOf('{"build":"2027-01-09zz"}\\n'), updateBuildOf('<html>404</html>'), updateBuildOf('{"build":'), updateBuildOf('{"build":"latest"}'), updateBuildOf(null), updateBuildOf('{"other":1}')]`), ['2027-01-09z', '2027-01-09zz', null, null, null, null, null], 'read');
    });

    group('ASKING');
    await check('the same build: no plate; the file is asked for with no kept copy (no-store, and an address of its own each time)', async () => {
        same(await ask(JSON.stringify({ build: B })), false, 'found'); same(run('_upd.found'), null, 'found kept'); same(run('__el()'), null, 'a plate');
        const a = J('__asked[__asked.length - 1]'); ok(/^dist\/build\.json\?t=\d+$/.test(a[0]), 'asked for ' + a[0]); same(a[1], 'no-store', 'its cache');
    });
    await check('a bad answer, a page of an error, no connection: nothing, and no error', async () => {
        same(await ask('bad'), false, 'a 404'); same(await ask('{"build":'), false, 'a half file'); same(await ask('throw'), false, 'offline'); same(run('__el()'), null, 'a plate');
    });
    await check('another build\'s name: the plate, with its two lines', async () => {
        same(await ask('{"build":"2027-01-09z"}'), true, 'found'); same(run('_upd.found'), '2027-01-09z', 'the build found');
        const e = J('__el()'); ok(e && e.on, 'the plate is shown: ' + JSON.stringify(e)); ok(/UPDATE AVAILABLE/.test(e.words) && /TAP TO UPDATE/.test(e.words), 'its words: ' + e.words);
    });
    await check('hidden while a card battle is on, back when it is over', () => {
        same(J(`(function(){ const was = cardBattleActive; cardBattleActive = () => true; updateShow(); const a = __el().on; cardBattleActive = was; updateShow(); return [a, __el().on]; })()`), [false, true], 'in a battle, after');
    });
    await check('the build is the running one again (the new one was taken back): the plate goes', async () => { same(await ask(JSON.stringify({ build: B })), false, 'found'); same(J('__el()').on, false, 'shown'); });

    group('THE TAP');
    await check('a tap saves the game, remembers the build it went for, fetches the page afresh and loads it again, once; a second tap does nothing', async () => {
        await ask('{"build":"2027-01-09z"}');
        const r = J(`(function(){ let saves = 0; const was = facilitySaveWrite; facilitySaveWrite = () => { saves++; return true; }; const n0 = __asked.length, a = updateNow(), b = updateNow(); facilitySaveWrite = was; return { a, b, saves, busy: _upd.busy, words: __el().words, tried: sessionStorage.getItem(UPDATE_CHECK.triedKey), page: __asked.slice(n0) }; })()`);
        same([r.a, r.b, r.saves, r.busy, r.tried], [true, false, 1, true, '2027-01-09z'], 'the tap, the second, saved, busy, remembered'); ok(/UPDATING/.test(r.words), 'its word: ' + r.words);
        same(r.page.length, 1, 'fetched once'); same(r.page[0][1], 'reload', 'the page fetched afresh');
        for (let i = 0; i < 10; i++) await new Promise(q => setImmediate(q)); same(run('__reloads'), 1, 'loaded again');
    });
    await check('no circle: after the page is loaded again and the build is still the old one, that name brings no plate in this sitting; a later build does', async () => {
        run('_upd.busy = false; _upd.found = null; updateShow();');
        same(await ask('{"build":"2027-01-09z"}'), false, 'the build a tap went for'); same(J('__el()').on, false, 'shown');
        same(await ask('{"build":"2027-01-10a"}'), true, 'a later build'); same(J('__el()').on, true, 'shown');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures ? 1 : 0);
})().catch(failLoudCatch);
