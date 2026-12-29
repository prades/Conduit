// THE BALANCE PAGE (build 2026-11-13q; tools/balance.js; the owner, 2026-11-13: "simplify that for me ... we're trying to make it to where we can balance everything"):
//   FRESH       balance.html is what tools/balance.js makes from the code now (node tools/stamp.js makes it for every build; node tools/balance.js makes it alone)
//   WHAT IT HAS every evolved form once, with its stats, everyday type and status, each move and its Ultimate as its INFO card says them (so none says "not designed yet" or "locked"),
//               the measured table when design/balance-trial.json is there (the trial itself, tools/balance-trial.js, takes minutes and is not run here); no build history on the page
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' \u2014 ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
(async () => {
    const B = require(path.join(ROOT, 'tools/balance.js')), html = await B.make();
    group('THE BALANCE PAGE');
    check('balance.html is what the code makes now (node tools/balance.js)', () => ok(rd('balance.html') === html, 'stale: run node tools/balance.js'));
    check('every evolved form is on it once, none says "locked", none says "not designed yet" (ROCK\'s three have their own since docs/ROCK-LINE.md §8) (the GROUND line\'s three have their own since their turns of stage 3: docs/GROUND-LINE.md §5.4 to §5.6; the water line\'s three theirs since their stage 3), and no build history is on it', () => {
        const forms = html.split('<tr><td><b>').length - 1;
        ok(forms >= 21 * 2, 'forms listed: ' + forms);
        const pending = html.split('<tr><td><b>').slice(1).filter(r => /NOT DESIGNED YET/i.test(r)).map(r => r.slice(0, r.indexOf('</b>'))).sort().join();
        ok(pending === '', 'the forms with no Ultimate yet: ' + pending); ok(!/LOCKED/.test(html), 'an Ultimate showed locked');
        ok(!/\bsince build\b|\bthe owner\b/i.test(html), 'history on the page');
    });
    check('INTELLIGENCE is a column of the forms\' table: each form its percent, its tier in the cell\'s title (the owner, 2026-12-19; js/evolution.js INTELLIGENCE): TIDESTRIDER 95%, QUILLSTONE 55%, FROST MAW 65%, STATIC ORB 65%', () => {
        ok(/<th class="n" title="INTELLIGENCE:[^"]*">INTELLIGENCE<\/th>/.test(html), 'no column'); const cell = n => { const m = html.match(new RegExp('<tr><td><b>' + n + '</b></td>.*?<td class="n" title="([a-z]+)">(\\d+%)</td>')); return m ? m[1] + ' ' + m[2] : null; };
        for (const [n, w] of [['TIDESTRIDER', 'highest 95%'], ['QUILLSTONE', 'lowest 55%'], ['FROST MAW', 'low 65%'], ['STATIC ORB', 'low 65%'], ['RIFT MIMIC', 'high 85%']]) ok(cell(n) === w, n + ': expected ' + w + ', got ' + cell(n));
        const cells = (html.match(/<td class="n" title="(lowest|low|average|high|highest)">\d+%<\/td>/g) || []).length; ok(cells === 34, 'a cell for each of the 34 forms: ' + cells); });
    check('ACCURACY is a column of the forms\' table, before INTELLIGENCE: each form its percent, its tier\'s name in the cell\'s title (the owner, 2026-12-19; js/evolution.js ACCURACY): QUILLSTONE 90% WILD, FROST MAW 93% LOOSE, TIDESTRIDER 96% STEADY, HYDRA STONE 100% NEVER MISSES', () => {
        ok(/<th class="n" title="ACCURACY:[^"]*">ACCURACY<\/th><th class="n" title="INTELLIGENCE:/.test(html), 'no column before INTELLIGENCE'); const cell = n => { const m = html.match(new RegExp('<tr><td><b>' + n + '</b></td>.*?<td class="n" title="([A-Z ]+)">(\\d+%)</td>')); return m ? m[1] + ' ' + m[2] : null; };
        for (const [n, w] of [['QUILLSTONE', 'WILD 90%'], ['FROST MAW', 'LOOSE 93%'], ['TIDESTRIDER', 'STEADY 96%'], ['HYDRA STONE', 'NEVER MISSES 100%']]) ok(cell(n) === w, n + ': expected ' + w + ', got ' + cell(n));
        const cells = (html.match(/<td class="n" title="(WILD|LOOSE|STEADY|NEVER MISSES)">\d+%<\/td>/g) || []).length; ok(cells === 34, 'a cell for each of the 34 forms: ' + cells); });
    check('the measured table is there and says which build it was run on', () => { ok(/Measured: what each mode did/.test(html), 'no measured table'); ok(/was run on build <b>20\d\d-\d\d-\d\d[a-z]+<\/b>/.test(html), 'no build named'); });
    check('the balance system is on it: the score and the role bands, the flagged list, and the coverage grid with its empty cells named', () => { ok(/points a second, and the role bands/.test(html), 'no score'); ok(/<th>Verdict<\/th>/.test(html), 'no verdict'); ok(/<h3>Flagged<\/h3>/.test(html), 'no flagged list'); ok(/The coverage grid/.test(html), 'no grid'); const n = (html.match(/<b class="flag">EMPTY<\/b>/g) || []).length, none = (html.match(/none, on purpose/g) || []).length;
        // (nine elements since the GROUND line's stage 2; two of its 36 cells are left out on purpose, the owner's choice of 2026-12-11: GROUND has no Slashing attack, and no Piercing one since DUSTJAW's bite became a Crushing hood chomp, 2026-12-29, js/damage.js DMG_NO_TYPE)
        ok(/<b>\d+ of 42<\/b> are filled/.test(html), 'the count (eleven elements, ROCK since 2026-12-26, METAL since 2026-12-27; GROUND\'s two cells left out)'); ok(html.indexOf('<b>' + (42 - n) + ' of 42</b>') >= 0, 'the count and the empty cells disagree: ' + n);
        ok(none === 2 && /2 more are left out on purpose \(ground slashing, ground piercing\)/.test(html), 'the cells left out on purpose: ' + none); });
    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); process.exit(failures ? 1 : 0);
})();
