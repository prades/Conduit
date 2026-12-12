// THE GAME BIBLE (bible.html): Conduit's design reference on one page, and its card on the home page (index.html).
// ASKED: "we make some sort of game Bible that can be maybe all one document, and maybe we can put it on the website somewhere." Chosen with the user: a design reference (every system, its
// numbers, where it lives in the code, the decisions made and what is still open), a card on the home page, story sections left to be written, and pictures from the game.
//   THE NUMBERS   every number on the page that is read from the code (class "n", data-k = the expression that gives it) is what the code says now: the game is loaded here and each
//                 expression evaluated, so a change in the code that the page does not follow fails (data-f: "pct" a fraction shown as %, "s" ms shown as seconds, "f" frames at 60 fps
//                 shown as seconds, "min" ms shown as minutes; any other data-f is wrong)
//   THE PAGE      the home page has its card; every picture is in the repo and the pictures stay small; every link inside it goes somewhere; the contents list every part; the story's parts
//                 say they are to be written; it loads nothing from elsewhere
//   THE SCREEN    in the real browser (no Chromium: it says so and passes): every picture loads, the script runs, and on a phone nothing is wider than the screen
//   --fix         (the owner, 2026-11-10: "make edits smoother") first writes the code's value into every number the page has wrong, and nothing else: the words stay a person's job.
//                 `node tests/bible.js --fix`; the checks then run on the page as written.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const FORMATS = ['pct', 's', 'f', 'min'];   // (data-f: an unknown one used to be read as no scaling, so "600 s" passed for 600 frames)
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// --fix: each number the page shows wrong, rewritten from the code (the same reading as the check below: data-f scales it, the page's own decimals unless the value needs more, its
// thousands commas and minus sign kept); a word read from the code (a name, the build) replaced whole. Returns the page and what changed.
// THE OLD SEWERS (gone from the game since 2026-12-07, THE UNDERGROUND in their place: docs/SEWER-DUNGEON.md §7): the page's numbers about them are read from the game with the old Sewers put back
// (?oldsewers, the suites' switch); every other number from the game as players have it
const OLD_SEWERS_KEY = /'sewers'|SewerMeasures|portal_sewers_|sewer_|_sewers'/;
// THE OLD GROUND FLOOR (every address's floor is the hexagon floor since 2026-12-12: docs/HEXAGON-SWITCH-PLAN.md): the page's numbers about the old floor's rooms (its rooms table, the main
// building's size) are read from the game on the old floor (?hexfloor=off, the way back), with the old Sewers put back as above; every other number from the game as players have it
// (and the old opening's: the relays, the supply cases and power cells, the blackout's lights, where it starts you, the Technomancer's grid; and the old floor's doors)
const OLD_FLOOR_KEY = /'(crystal_chamber|teleport_room_1|teleport_room_2|teleport_stair_room|front_lobby|security_room|show_room|experiment_lab|lounge|lab_passage|lab_hallway)'|relay|pickups|'pk_|_fp\.tut|floodlight|exit_sign|technoArc|TECHNO\.arc|facilityNetState|player\.[xy] - crystal|facilityZoneName|door_showroom|open_stair_mouth|stations\.length|'door'|s\.cover/;
function ctxFor(k, context, old) { return old && OLD_SEWERS_KEY.test(k) ? old : old && old.floor && OLD_FLOOR_KEY.test(k) ? old.floor : context; }
function fixNumbers(page, context, old) {
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), changed = [];
    const out = page.replace(/<span class="n" data-k="([^"]+)"( data-f="([^"]+)")?>([^<]*)<\/span>/g, (all, kRaw, fAttr, f, t) => {
        let v; try { v = vm.runInContext('(' + unesc(kRaw) + ')', ctxFor(unesc(kRaw), context, old)); } catch (e) { return all; }
        const text = unesc(t).trim(), head = '<span class="n" data-k="' + kRaw + '"' + (fAttr || '') + '>';
        if (typeof v === 'string') { if (v === text) return all; changed.push(unesc(kRaw) + ': "' + text + '" → "' + v + '"'); return head + esc(v) + '</span>'; }
        if (typeof v !== 'number' || !isFinite(v) || (f && !FORMATS.includes(f))) return all;
        const shown = f === 'pct' ? v * 100 : f === 's' ? v / 1000 : f === 'f' ? v / 60 : f === 'min' ? v / 60000 : v;
        const txt = text.replace(/−/g, '-').replace(/,/g, ''), m = txt.match(/-?\d+(\.\d+)?/); if (!m) return all;
        const dec = ((txt.match(/\.(\d+)/) || [])[1] || '').length, r = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
        if (Math.abs(r(shown, dec) - parseFloat(m[0])) <= 1e-9) return all;
        let d = dec; if (Math.abs(r(shown, d) - r(shown, 4)) > 1e-9) { d = 0; while (d < 4 && Math.abs(r(shown, d) - r(shown, 4)) > 1e-9) d++; }
        let num = r(shown, d).toFixed(d);
        if (/\d,\d/.test(t)) num = num.replace(/^(-?)(\d+)/, (a, sg, ip) => sg + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
        if (t.indexOf('−') >= 0) num = num.replace(/^-/, '−');
        const nt = t.replace(/[-−]?\d[\d,]*(\.\d+)?/, num); changed.push(unesc(kRaw) + (f ? ' (' + f + ')' : '') + ': "' + text + '" → "' + unesc(nt).trim() + '"');
        return head + nt + '</span>';
    });
    return { page: out, changed };
}
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the page in the real browser: its pictures, its script, and how wide it is
const PROBE = `<script>window.addEventListener('load', function(){ setTimeout(function(){
  var out = {}; try {
    var im = Array.prototype.slice.call(document.images); out.imgs = im.length; out.broken = im.filter(function(i){ return !(i.complete && i.naturalWidth > 0); }).map(function(i){ return i.getAttribute('src'); });
    out.titled = Array.prototype.slice.call(document.querySelectorAll('.n[data-k]')).every(function(e){ return /^From the code: /.test(e.title); });
    out.sw = document.documentElement.scrollWidth; out.w = window.innerWidth;
    out.wide = Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function(e){ var r = e.getBoundingClientRect(); return r.width > 0 && r.right > window.innerWidth + 1 && !e.closest('.tw'); }).slice(0, 5).map(function(e){ return e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right); });
  } catch (e) { out.err = String(e && e.stack || e); }
  var pre = document.createElement('pre'); pre.id = '__bb'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 300); });</script></body>`;
function measure(w, h) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-')), file = path.join(dir, 'bible.html');
    fs.writeFileSync(file, rd('bible.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<img ([^>]*?)loading="lazy"/g, '<img $1').replace(/<\/body>/i, () => PROBE));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=15000', '--dump-dom', 'file://' + file], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 100000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e && e.stdout) || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__bb">([\s\S]*?)<\/pre>/); return m ? JSON.parse(unesc(m[1])) : undefined;
}

(async () => {
    let page = rd('bible.html'); const home = rd('index.html');

    group('THE NUMBERS (each one against the code)');
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    const oldCtx = vm.createContext(makeBrowserSandbox({}, '?oldsewers&hexfloor=off'));   // (the old Sewers, on the old ground floor as they were: the numbers that name them, ctxFor)
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), oldCtx, { filename: rel }); } catch (e) {} }
    const floorCtx = vm.createContext(makeBrowserSandbox({}, '?hexfloor=off'));   // (the old ground floor and its opening: the numbers that name them, ctxFor)
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), floorCtx, { filename: rel }); } catch (e) {} }
    Object.defineProperty(oldCtx, 'floor', { value: floorCtx, enumerable: false });
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    if (process.argv.includes('--fix')) { const r = fixNumbers(page, context, oldCtx); if (r.changed.length) { page = r.page; fs.writeFileSync(path.join(ROOT, 'bible.html'), page); }
        console.log('  --fix: ' + r.changed.length + ' number(s) written' + (r.changed.length ? ':\n        ' + r.changed.join('\n        ') : '')); }
    const tags = [...page.matchAll(/<span class="n" data-k="([^"]+)"(?: data-f="([^"]+)")?>([^<]*)<\/span>/g)].map(m => ({ k: unesc(m[1]), f: m[2] || '', t: unesc(m[3]).trim() }));
    check('the page has numbers read from the code, and each one is written the one way the test reads (no other attributes on a number, no tags inside it)', () => {
        ok(tags.length >= 80, 'only ' + tags.length + ' numbers are tagged');
        same((page.match(/class="n"/g) || []).length, tags.length, 'a number the test cannot read (another attribute, or a tag inside it)');
    });
    const wrong = [];
    for (const g of tags) {
        let v; try { v = vm.runInContext('(' + g.k + ')', ctxFor(g.k, context, oldCtx)); } catch (e) { wrong.push(g.k + ': the code has no such thing (' + e.message + ')'); continue; }
        if (typeof v === 'string') { if (v !== g.t) wrong.push(g.k + ' is "' + v + '", the page says "' + g.t + '"'); continue; }
        if (typeof v !== 'number' || !isFinite(v)) { wrong.push(g.k + ' is not a number (' + v + ')'); continue; }
        if (g.f && !FORMATS.includes(g.f)) { wrong.push(g.k + ': data-f="' + g.f + '" is not a format this test knows (' + FORMATS.join(', ') + ')'); continue; }
        const shown = g.f === 'pct' ? v * 100 : g.f === 's' ? v / 1000 : g.f === 'f' ? v / 60 : g.f === 'min' ? v / 60000 : v;
        const txt = g.t.replace(/−/g, '-').replace(/,/g, ''), num = parseFloat((txt.match(/-?\d+(\.\d+)?/) || [])[0]), dec = ((txt.match(/\.(\d+)/) || [])[1] || '').length;
        if (!isFinite(num)) { wrong.push(g.k + ': the page says "' + g.t + '", not a number'); continue; }
        const want = Math.round(shown * Math.pow(10, dec)) / Math.pow(10, dec);
        if (Math.abs(want - num) > 1e-9) wrong.push(g.k + (g.f ? ' (' + g.f + ')' : '') + ' gives ' + want + ', the page says "' + g.t + '"');
    }
    check('every number on the page is what the code says now (' + tags.length + ' numbers)', () => { ok(!wrong.length, wrong.length + ' wrong:\n        ' + wrong.slice(0, 25).join('\n        ')); });

    group('THE PAGE');
    check('the home page has the bible\'s card (a project card that goes to bible.html), and the bible goes back to the home page', () => {
        ok(/<a[^>]*href="bible\.html"[^>]*>[\s\S]*?Bible[\s\S]*?<\/a>/.test(home), 'no link to the bible on index.html');   // (a row of the home page's index since build 2026-11-15e, CONSOLE)
        ok(/href="index\.html"/.test(page), 'no way back to the home page');
        ok(/<title>Conduit Game Bible<\/title>/.test(page), 'the title');
    });
    const srcs = [...page.matchAll(/\s(?:src|href)="([^"#][^"]*)"/g)].map(m => unesc(m[1]));
    check('every picture and file the page points to is in the repo, and it loads nothing from elsewhere (no outside scripts, styles or fonts)', () => {
        const missing = srcs.filter(s => !/^(https?:|mailto:)/.test(s) && !fs.existsSync(path.join(ROOT, s.split('?')[0])));
        ok(!missing.length, 'missing: ' + missing.join(', '));
        ok(!/<script[^>]+src=/.test(page) && !/<link[^>]+stylesheet/.test(page) && !/@import|url\(["']?https?:/.test(page), 'it loads something from elsewhere');
    });
    check('the pictures stay small (all of img/bible under 3.5 MB, none over 400 KB)', () => {
        const dir = path.join(ROOT, 'img/bible'), files = [];
        const walk = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else files.push(p); } };
        walk(dir); const total = files.reduce((s, f) => s + fs.statSync(f).size, 0), big = files.filter(f => fs.statSync(f).size > 400 * 1024);
        ok(total < 3.5 * 1024 * 1024, 'img/bible is ' + Math.round(total / 1024) + ' KB'); ok(!big.length, 'too big: ' + big.map(f => path.relative(ROOT, f)).join(', '));
        const unused = files.map(f => path.relative(ROOT, f)).filter(f => !srcs.includes(f)); ok(!unused.length, 'pictures the page does not show: ' + unused.join(', '));
    });
    check('every link inside the page goes somewhere, and the contents list every part', () => {
        const ids = new Set([...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
        const dead = [...page.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(id => !ids.has(id)); ok(!dead.length, 'links to nothing: ' + dead.join(', '));
        const toc = (page.match(/<nav class="toc"[\s\S]*?<\/nav>/) || [''])[0], parts = [...page.matchAll(/<section class="part" id="([^"]+)"/g)].map(m => m[1]);
        ok(parts.length >= 10, 'parts: ' + parts.length); const off = parts.filter(id => !toc.includes('href="#' + id + '"')); ok(!off.length, 'not in the contents: ' + off.join(', '));
        same(ids.size, [...page.matchAll(/\sid="([^"]+)"/g)].length, 'an id is used twice');
    });
    check('the story is left to be written: its parts are marked TO BE WRITTEN, beside what the game already says', () => {
        const story = (page.match(/<section class="part" id="story"[\s\S]*?<\/section>/) || [''])[0];
        ok(story, 'no story part'); ok((story.match(/class="tbw"/g) || []).length >= 4, 'fewer than four story parts to be written'); ok((story.match(/TO BE WRITTEN/g) || []).length >= 4, 'not marked TO BE WRITTEN');
    });

    group('THE SCREEN (real browser)');
    for (const [w, h] of [[1280, 900], [390, 844]]) {
        const r = measure(w, h);
        if (r === null) { console.log('  (no Chromium here: skipped)'); break; }
        check(w + 'x' + h + ': every picture loads, every number says where it comes from, and nothing is wider than the screen', () => {
            ok(r && !r.err, 'the probe: ' + JSON.stringify(r)); ok(r.imgs >= 40, 'pictures: ' + r.imgs); ok(!r.broken.length, 'broken: ' + r.broken.join(', '));
            same(r.titled, true, 'a number without its source'); ok(r.sw <= r.w + 1, 'the page is ' + r.sw + ' px wide on a ' + r.w + ' px screen: ' + r.wide.join('; '));
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
