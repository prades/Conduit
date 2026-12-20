// THE GLASS LOOK (docs/UI-STYLE.md "The glass look"; the owner, 2026-12-20: "a more glass/glossy high tech look", "Clear glossy glass", "clear glass with coloured edges"; the drafts design/ui-glass/
// approved, the build "Yes! Looks great"): js/config.js GLASS (the 3D game only; ?glass=off the look before it), game.html "THE GLASS LOOK" and "THE GLASS LOOK OFF A BATTLE", js/facilitynet.js
// _fnGlassDeck (the deck's lens), js/party.js (the bays: E.glass), js/mixtool.js (ROSTER's SQUAD n/3), js/techabilities.js (a utility's name and colour for its chip).
// In a real browser (no Chromium: it says so and passes): the HUD off a battle in the 3D game as the draft laid it out (the strip, the lens, the bays and ROSTER, THE CORE's pane), measured on the
// page; and the same address with ?glass=off as it was. The battle screen's glass is checked where its pieces are: tests/cardbattle.js (the pins), tests/cardfan.js (the shelf).
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const near = (a, b, d) => Math.abs(a - b) <= (d || 1);

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser (software WebGL) at a window's size, as tests/testchamber.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post, size) { const r = onePage(query, post, size); return r && r.none ? onePage(query, post, size) : r; }
function onePage(query, post, size) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=' + (size || '1366,886'), '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__gl"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

// THE PAGE'S SCRIPT: the game started on the hexagon floor in the 3D view, a squad of three put in (a GOO PROXY with FLUX MOVE, a THERMITE BURROWER whose drill waits, a RIFT MIMIC with no map
// utility), a few frames drawn, then the HUD measured where the page put it
const POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  var V, step, Q, QA, R, CS;
  try { gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    V = VIEW3D.view; var _v = 0, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(i < k - 1); render(); } };
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    var R = function (e) { if (typeof e === 'string') e = Q(e); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    var CS = function (e, p, k) { if (typeof e === 'string') e = Q(e); return e ? getComputedStyle(e, p || null)[k] : null; };
    unlockedElements.add('flux'); unlockedElements.add('fire');   // (the squad's elements found: the maker makes no form of an element not found yet)
    followers.filter(function (f) { return f && f.isFollower; }).forEach(function (f) { followers.splice(followers.indexOf(f), 1); });
    [{ element: 'flux', role: 'camper', evolved: true, level: 12 }, { element: 'fire', role: 'camper', evolved: true, level: 12, wait: 42 }, { element: 'flux', role: 'brawler', evolved: true, level: 12 }].forEach(function (s) {
      var f = testChamberMember(s, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; if (s.wait) f._abReadyAt = frame + s.wait * 60; } });
    partySync(false); step(4);
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  setTimeout(function () { try {   // (a few seconds for the squad's bar and the orders' panel to catch up, as a player's eye would)
    followers.filter(function (f) { return f && f.isFollower && partyMembers().indexOf(f) < 0; }).forEach(function (f) { followers.splice(followers.indexOf(f), 1); }); step(4);
    out.W = innerWidth; out.H = innerHeight; out.glass = glassOn(); out.body = document.body.className;
    out.strip = R('#zoneLine'); out.quests = R('#btnQuests'); out.map = R('#zoneMap'); out.room = R('#zoneInfo'); out.cog = R('#btnSettings'); out.cogTag = CS('#btnSettings .top-tag', null, 'display');
    var D = deckGaugeState(), G = Q('#glDeck'); out.deck = { name: D.name, count: D.count, energy: D.energy, els: D.els.length };
    out.gd = G ? { inStrip: G.parentNode === Q('#zoneLine'), shown: CS(G, null, 'display'), lens: R('#glDeck .gd-lens'), txt: R('#glDeck .gd-txt'), n: Q('#glDeck .gd-lens b').textContent, nm: Q('#glDeck .gd-nm').textContent, ln: Q('#glDeck .gd-ln').textContent, els: QA('#glDeck .gd-els b').length } : null;
    out.fnRect = _fnRect ? [_fnRect.x, _fnRect.y, _fnRect.x + _fnRect.w, _fnRect.y + _fnRect.h] : null;
    out.pane = R('#squadBar'); out.slots = QA('#squadBar .sb-slot').filter(function (e) { return CS(e, null, 'display') !== 'none'; }).map(function (e) {
      return { r: R(e), name: e.querySelector('.sb-name').textContent, sub: e.querySelector('.sb-sub').textContent, ab: e.classList.contains('has-ab') ? e.querySelector('.sb-ab').textContent : '', uc: e.querySelector('.sb-ab').style.getPropertyValue('--uc'), after: CS(e, '::after', 'content'), pic: CS(e.querySelector('.sb-no'), null, 'display') }; });
    out.roster = R('#mixTool .mt-cmd-roster'); out.sq = Q('#mixTool .mt-cmd-sq') ? Q('#mixTool .mt-cmd-sq').textContent : null; out.tabs = CS('#mixTool .mt-cmd-tabs', null, 'display'); out.tuck = CS('#squadBar .sb-tuck', null, 'display');
    out.core = R('#coreHud .core-slab'); out.pack = R('#btnPack'); out.cards = R('#kitCards');
    // a tap on the lens opens the deck (the CARDS sheet); a bay tapped once waits as EQUIPMENT / STRATEGY, its words given way
    if (G) { Q('#glDeck .gd-lens').click(); out.opened = document.body.classList.contains('cardsOpen'); if (typeof cardsClose === 'function') cardsClose(); step(2); }
    var s0 = QA('#squadBar .sb-slot')[0]; if (s0) { s0.click(); step(2); out.peek = s0.classList.contains('peek'); out.peekTxt = CS(s0.querySelector('.sb-txt'), null, 'visibility'); }
  } catch (e) { out.threw = out.threw || String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__gl'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
  }, 6000);
})(0);`;

(async () => {
    group('THE SWITCH');
    check('the look is the 3D game\'s only (js/config.js GLASS: the view on, and not ?glass=off); ?glassblur=off keeps it without the blur; game.html puts every rule of it under body:not(.noglass), its blur under :not(.noblur) too', () => {
        const cfg = rd('js/config.js'), html = rd('game.html');
        ok(/const GLASS = \{ on: ENGINE_PLAN\.view3d && !\(.*glass=off/.test(cfg), 'GLASS is not tied to the 3D view and ?glass=off');
        ok(/blur: !\(.*glassblur=off/.test(cfg) && /classList\.toggle\("noglass", !GLASS\.on\)/.test(cfg) && /classList\.toggle\("noblur", !GLASS\.blur\)/.test(cfg), 'the body\'s switches');
        const blurs = html.split('\n').filter(l => /backdrop-filter: blur\(7px\)/.test(l) && /noglass/.test(l));
        ok(blurs.length >= 3 && blurs.every(l => /:not\(\.noblur\)/.test(l)), 'a glass blur not under :not(.noblur)');
    });

    const ON = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct', POST, '1366,886');
    group('IN A REAL BROWSER: THE HUD OFF A BATTLE IN GLASS (1366 × 886, the draft\'s size)');
    const run = ON && !ON.none && !ON.threw;
    check('the game starts in the 3D view with no error, the glass look on', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!ON.none, 'the page left no result'); same(ON.threw || '', '', 'it threw'); same((ON.errs || []).join(), '', 'page errors'); same(ON.start + ',' + ON.view, 'done,ready', 'the start and the view (' + ON.error + ')');
        same(ON.glass, true, 'glassOn()'); ok(!/\bnoglass\b/.test(ON.body) && /\bcorners\b/.test(ON.body) && /\bdeckgauge\b/.test(ON.body), 'the body\'s classes: ' + ON.body);
    });
    check('THE STRIP along the top, from the left edge to under the lens: QUESTS, MAP, the room\'s name, the cog (no word) and the deck\'s words in a row inside it, none over another', () => {
        if (!run) { console.log('       (not run)'); return; }
        const s = ON.strip; ok(s && near(s[0], 12) && near(s[1], 10) && near(s[3], 56) && near(s[2], ON.W - 104), 'the strip: ' + s);
        for (const [k, r] of [['QUESTS', ON.quests], ['MAP', ON.map], ['the cog', ON.cog]]) ok(r && r[1] >= s[1] && r[3] <= s[3], k + ' out of the strip: ' + r);
        const row = [ON.quests, ON.map, ON.room, ON.cog, ON.gd && ON.gd.txt]; for (let i = 1; i < row.length; i++) ok(row[i] && row[i - 1][2] <= row[i][0], 'in a row, one over another at ' + i + ': ' + JSON.stringify(row));
        same(ON.cogTag, 'none', 'the cog\'s word');
    });
    check('THE DECK: its lens off the strip\'s right end, in the window, its count, name and ENERGY · TACTIC · WIN CHANCE the gauge\'s, a label for each of its elements; the dial\'s tap is the lens, and the lens opens the deck', () => {
        if (!run) { console.log('       (not run)'); return; }
        const g = ON.gd; ok(g && g.inStrip && g.shown === 'block', 'the deck\'s elements in the strip, shown: ' + JSON.stringify(g));
        ok(g.lens[2] <= ON.W && g.lens[2] >= ON.W - 14 && g.lens[1] >= 0 && near(g.lens[2] - g.lens[0], 104), 'the lens: ' + g.lens);
        same(g.n, String(ON.deck.count), 'the count'); same(g.nm, ON.deck.name, 'the name'); ok(new RegExp('^' + ON.deck.energy + ' ENERGY \u00b7 \\d+ TACTIC \u00b7 WIN CHANCE').test(g.ln), 'the line: ' + g.ln); same(g.els, Math.max(1, ON.deck.els), 'the labels');
        ok(ON.fnRect && ON.fnRect.every((v, i) => near(v, g.lens[i], 2)), 'the tap\'s rectangle is not the lens: ' + ON.fnRect + ' / ' + g.lens); same(ON.opened, true, 'the lens tapped did not open the deck');
    });
    check('THE BOTTOM LEFT: one pane, ROSTER standing in its left end (SQUAD 3/3, no ALL, HOLD or COME, no tab to slide them in), the squad\'s three bays in a row, 276 px wide, each its picture', () => {
        if (!run) { console.log('       (not run)'); return; }
        const p = ON.pane; ok(p && near(p[0], 12) && near(p[3], ON.H - 12) && near(p[3] - p[1], 98), 'the pane: ' + p);
        ok(ON.roster && ON.roster[0] >= p[0] && ON.roster[2] <= p[0] + 128 && ON.roster[1] >= p[1] && ON.roster[3] <= p[3], 'ROSTER not in the pane\'s left end: ' + ON.roster);
        same(ON.sq, 'SQUAD 3/3', 'ROSTER\'s words'); same(ON.tabs, 'none', 'ALL, HOLD and COME'); same(ON.tuck, 'none', 'the tab');
        same(ON.slots.length, 3, 'the bays'); for (const b of ON.slots) { ok(near(b.r[2] - b.r[0], 276) && b.r[0] >= p[0] + 128 && b.r[2] <= p[2] && b.r[1] >= p[1] && b.r[3] <= p[3], b.name + '\'s bay: ' + b.r); same(b.pic, 'block', b.name + '\'s picture'); }
    });
    check('A BAY\'s words: its name, its level alone (FOLLOWING goes without saying); its map utility a chip with the utility\'s name and colour (FLUX MOVE), a drill that waits its seconds, NO MAP UTILITY YET where it has none', () => {
        if (!run) { console.log('       (not run)'); return; }
        const by = n => ON.slots.find(b => b.name === n) || {};
        ok(ON.slots.every(b => /^LV \d+$/.test(b.sub)), 'the levels: ' + ON.slots.map(b => b.sub));
        same(by('GOO PROXY').ab, '\u2726 FLUX MOVE', 'GOO PROXY\'s chip (' + JSON.stringify(ON.slots.map(b => [b.name, b.ab])) + ')'); same(by('GOO PROXY').uc, '#c77dff', 'its colour');
        ok(/^\u2739 DRILL \d+S$/.test(by('THERMITE BURROWER').ab || ''), 'THERMITE BURROWER\'s chip: ' + by('THERMITE BURROWER').ab);
        same(by('RIFT MIMIC').ab, '', 'RIFT MIMIC has a chip'); same(by('RIFT MIMIC').after, '"NO MAP UTILITY YET"', 'RIFT MIMIC\'s bay');
    });
    check('a bay tapped once waits as EQUIPMENT / STRATEGY over its bay, its own words given way', () => {
        if (!run) { console.log('       (not run)'); return; }
        same(ON.peek + ',' + ON.peekTxt, 'true,hidden', 'the bay picked, its words');
    });
    check('THE CORE\'s pane at the bottom right: 330 by 78, PACK and CARDS inside it, the squad\'s pane clear of it', () => {
        if (!run) { console.log('       (not run)'); return; }
        const c = ON.core; ok(c && near(c[2], ON.W - 12) && near(c[3], ON.H - 12) && near(c[2] - c[0], 330) && near(c[3] - c[1], 78), 'THE CORE\'s pane: ' + c);
        for (const [k, r] of [['PACK', ON.pack], ['CARDS', ON.cards]]) ok(r && r[0] >= c[0] && r[2] <= c[2] && r[1] >= c[1] && r[3] <= c[3], k + ' out of it: ' + r);
        ok(ON.pane[2] + 12 <= c[0], 'the squad\'s pane runs into it: ' + ON.pane + ' / ' + c);
    });

    const OFF = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct&glass=off', POST, '1366,886');
    group('IN A REAL BROWSER: ?glass=off, THE LOOK BEFORE IT');
    check('the same address with ?glass=off: no glass, the deck\'s dial on the canvas, ALL, HOLD and COME shown, ROSTER without SQUAD n/3, the room\'s tag and the squad\'s strip where they were', () => {
        if (OFF === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!OFF.none, 'the page left no result'); same(OFF.threw || '', '', 'it threw'); same((OFF.errs || []).join(), '', 'page errors');
        same(OFF.glass, false, 'glassOn()'); ok(/\bnoglass\b/.test(OFF.body), 'the body\'s classes: ' + OFF.body);
        ok(!OFF.gd || OFF.gd.shown === 'none', 'the glass deck shown'); ok(OFF.fnRect && near(OFF.fnRect[2] - OFF.fnRect[0], 172), 'the canvas dial: ' + OFF.fnRect);
        same(OFF.sq, null, 'ROSTER\'s SQUAD n/3'); ok(OFF.tabs !== 'none', 'ALL, HOLD and COME hidden');
        ok(OFF.strip && near(OFF.strip[2] - OFF.strip[0], 470), 'the room\'s tag: ' + OFF.strip); ok(OFF.pane && !near(OFF.pane[0], 12), 'the squad\'s strip: ' + OFF.pane);
        ok(OFF.slots.length === 3 && OFF.slots.every(b => /^LV \d+ \u00b7 FOLLOWING$/.test(b.sub)), 'the old cards\' words: ' + OFF.slots.map(b => b.sub)); same((OFF.slots[0] || {}).ab, '\u2726 MOVE', 'the old chip\'s words');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
