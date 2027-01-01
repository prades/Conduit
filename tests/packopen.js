// A PACK OPENED BY HAND: TEAR AND FLIP, AND THE FOIL PACKS IN THE SHOP (js/packopen.js; docs/UI-STYLE.md "A pack opened", docs/CARD-SHOP.md §5a; the owner, 2026-12-27: "Tear and flip, and put the foil packs in
// the shop"): in the players' game, in a real browser, a pack bought at the shop's shelf is torn by a finger, its cards flipped one at a time with the rarest last, its energy counted, and what was dealt and paid is the
// shop's own; SKIP, another, a box, a chest's pack, two of each, the way out at any moment; and where it does not open a pack, the row of cards still does.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFile } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); }

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser; its result a hidden block (a page that leaves none is run once more)
function page(query, body) {
    const bin = findChromium(); if (!bin) return Promise.resolve(null);
    const one = () => new Promise(done => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'po-')), file = path.join(dir, 'game.html');
        fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + PROBE(body) + '</script></body>'));
        execFile(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + path.join(dir, 'p'), '--window-size=1180,820', '--virtual-time-budget=240000', '--dump-dom', 'file://' + file + query], { encoding: 'utf8', timeout: 240000, maxBuffer: 64 * 1024 * 1024 }, (err, dom) => {
            try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
            const m = String(dom || '').match(/<pre id="__po"[^>]*>([\s\S]*?)<\/pre>/); done(m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true }); }); });
    return one().then(r => r.none ? one() : r);
}
// the game started and still (nothing of the world is stepped or drawn: only the page is looked at), then `body`, which may wait
const PROBE = body => `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); }); window.addEventListener('unhandledrejection', function (e) { window.__errs.push('rejected: ' + String(e.reason && e.reason.stack || e.reason).slice(0, 300)); });
{ const ce = console.error; console.error = function () { window.__errs.push(Array.prototype.slice.call(arguments).join(' ').slice(0, 300)); ce.apply(console, arguments); }; }
(function start(n) {
  const ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (/engine=3d/.test(location.search) ? VIEW3D.state === 'ready' || VIEW3D.state === 'failed' : true);
  if (!ready && n < 1200) return setTimeout(function () { start(n + 1); }, 100);
  (async function () {
    const out = {}, Q = s => document.querySelector(s), QA = s => Array.from(document.querySelectorAll(s)), T = e => e ? e.textContent : '', wait = ms => new Promise(r => setTimeout(r, ms));
    const until = async (f, what) => { for (let i = 0; i < 600; i++) { if (f()) return true; await wait(20); } throw new Error('waited for ' + what + ' at ' + (_po && _po.at)); };
    const ptr = (type, x, y, el) => (el || Q('.cr-overlay')).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: x, clientY: y }));
    const tap = (x, y) => { ptr('pointerdown', x, y); ptr('pointerup', x, y); }, mid = () => tap(innerWidth / 2, innerHeight / 2 - 60);
    const btn = t => QA('.po-acts .po-act').filter(b => T(b).indexOf(t) === 0)[0], acts = () => QA('.po-acts:not(.off):not(.nc-lift) .po-act').map(T).map(t => t.replace(/^EDIT DECK .*/, 'EDIT DECK'));   /* (EDIT DECK and the buttons under the cards: tests/newcards.js) */
    const strip = () => { const r = _po.pack.p.getBoundingClientRect(); return { l: r.left, w: r.width, y: r.top + r.height * PACK_OPEN.cut }; };
    const tear = async (from, to, n) => { const s = strip(); ptr('pointerdown', s.l + s.w * from, s.y); for (let i = 1; i <= (n || 8); i++) ptr('pointermove', s.l + s.w * (from + (to - from) * i / (n || 8)), s.y); await wait(20); };
    const buy = async id => { const q = '#cardsRoot .gs-pack[data-pack="' + id + '"] .cd-btn:not(.cd-boxbtn)'; Q(q).click(); await wait(30); const s = shardCount; Q(q).click(); return s; };
    const flipAll = async () => { const seen = []; while (true) { await until(() => _po.done || _po.tap, 'the next step'); if (_po.done) return seen; seen.push({ at: _po.at, up: _po.cards.map(c => c._up ? 1 : 0).join(''), hint: T(_po.hint), tense: _po.ov.classList.contains('tense') }); mid(); await wait(10); } };
    const end = () => ({ cards: _po.cards.map(c => ({ id: c._it.id, bars: c._it.bars, n: c._it.n, have: c._it.have, tag: T(c._tag), up: !!c._up, box: (r => [r.left, r.top, r.right, r.bottom].map(Math.round))(c._flip.getBoundingClientRect()) })), chips: _po.chips.map(c => T(c.querySelector(':scope > b')) + ' ' + T(c.querySelector(':scope > span'))), printed: _po.chips.map(c => (c.querySelector(':scope > i .mk') || { className: '' }).className.replace(/^.*mk-(\\w+) ly-(\\w+).*$/, '$1 $2')), acts: acts(), skip: !_po.skip.classList.contains('off'), left: T(Q('.po-left')) });
    try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); _simStep = function () {};
      /* (this browser draws hardly a frame while the page's script runs, so the clock of what moves is turned here, 25 ms a turn: what is moving, the frames asked for, a size that changed) */
      window.ResizeObserver = class { constructor(f) { this.f = f; } observe(e) { let w = e.offsetWidth; this.t = setInterval(() => { if (e.offsetWidth !== w) { w = e.offsetWidth; this.f(); } }, 30); } disconnect() { clearInterval(this.t); } };
      window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 20); setInterval(() => { if (_po) for (const a of Array.from(_po.live)) { const e = a.effect.getComputedTiming().endTime, t = (+a.__t || 0) + 25; a.__t = t; a.pause(); if (t >= e) a.finish(); else a.currentTime = t; } }, 25);
      tacticStock = {}; shardCount = 2000; ${body} } catch (e) { out.threw = String(e && e.stack || e).slice(0, 700); }
    out.errs = window.__errs.slice(0, 6); const pre = document.createElement('pre'); pre.id = '__po'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); document.body.classList.add('done');
  })(); })(0);`;
const GAME = '?dev&engine=3d&battles=cards&instinct&uniform&tutorial=skip';

// one pack bought, torn and flipped; another; the way out
const ONE = `
    cardShopOpen(); await wait(300);
    out.shelf = QA('#cardsRoot .gs-pack').map(t => { const im = Array.from(t.querySelectorAll('.gs-packart img')); return [t.dataset.pack, im.length, im.every(i => i.getAttribute('src').indexOf('img/packs/' + t.dataset.pack + '.webp?v=' + IMG_PACKS[t.dataset.pack]) === 0 && i.naturalWidth === 564)]; });
    const s0 = await buy('grudge'); out.spent = s0 - shardCount; const L = equipPackLast, sold = shardCount, stock = JSON.stringify(tacticStock); await wait(500);
    out.up = [cardsRevealOpen(), packOpenUp(), QA('.cr-overlay').length, Q('#cardsRoot').classList.contains('po-up')];
    await until(() => _po.drag, 'the pack to be torn'); out.hint = T(_po.hint); for (const a of document.getAnimations()) if (/^po(Under|Clear)$/.test(a.animationName)) a.finish();   /* (the room's fade, 0.4 s of a clock this browser may not have turned yet) */
    out.under = getComputedStyle(Q('#cardsRoot .cd-body')).visibility; const ov = Q('.cr-overlay'); cardsRender(); cardsRender();
    out.rests = (() => { const was = VIEW3D.showing; VIEW3D.showing = true; let d = 0; for (let i = 0; i < 24; i++) if (!menuRests()) d++; VIEW3D.showing = was; return d; })();
    const heard = []; sfxPack = id => { heard.push(id); }; await tear(1.02, 0.9, 3); const s1 = strip(); ptr('pointerup', s1.l + s1.w * 0.9, s1.y); await wait(60); out.bit = [_po.pack.dir, _po.pack.t > 0.05 && _po.pack.t < 0.2, !!_po.drag, _po.pack.open];
    await tear(0.88, 0.1, 10); const s2 = strip(); ptr('pointerup', s2.l + s2.w * 0.1, s2.y); await until(() => _po.pack.open, 'the strip off'); out.torn = [_po.pack.dir, QA('.po-strip .po-seg').length]; out.kept = Q('.cr-overlay') === ov;
    out.steps = await flipAll(); await until(() => !_po.live.size, 'rest'); out.heard = heard.splice(0); out.hot = _po.cards.map(c => c._it.bars >= PACK_OPEN.hot); out.chipN = _po.chips.length; out.end = end(); out.deal = { ids: L.ids, energy: L.energy, own: L.ids.map(id => tacticOwned(deckKeyId(id))), bars: L.ids.map(id => equipRarityBars(equipPackCard(id))) }; out.same = [sold === shardCount, stock === JSON.stringify(tacticStock)];
    const c = _po.cards[1], cx = _po.ox + c._p.x, cy = _po.oy + c._p.y, small = c._p.s; tap(cx, cy); await wait(500); out.zoom = [_po.up === c, c._p.s > small, acts().length]; tap(5, 5); await wait(500); out.back = [!_po.up, c._p.s === small, acts().length];
    btn('OPEN ANOTHER').click(); await wait(30); out.arm = [shardCount === sold, acts()[0]]; btn('TAP AGAIN').click(); await wait(200); out.second = [sold - shardCount, _po.at, equipPackLast !== L]; Q('.po-skip').click(); await until(() => _po.done, 'the skip'); out.skipHeard = heard.splice(0).filter(q => q === 'flip' || q === 'rare'); out.skipped = end(); out.skipDeal = equipPackLast.ids.length;
    shardCount = 10; tacticStock = {}; const keep = equipPackLast; _cdReveal = _cdRv(keep); cardsRender(true); await wait(50); Q('.po-skip').click(); await until(() => _po.done, 'a poor man\\'s pack'); out.poor = acts();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(60); out.esc = [cardsRevealOpen(), packOpenUp(), QA('.cr-overlay').length, Q('#cardsRoot').classList.contains('open'), Q('#cardsRoot').classList.contains('po-up')]; await wait(500); out.seen = getComputedStyle(Q('#cardsRoot .cd-body')).visibility;
    // shut in the middle of anything
    shardCount = 2000; out.mid = []; for (const ms of [40, 500, 900, 1500, 2300]) { _cdReveal = _cdRv(keep); cardsRender(true); await wait(ms); if (_po.drag) mid(); if (ms > 1000) await wait(ms); out.mid.push(_po.at); cardsClose(); await wait(30); if (_po || document.querySelector('.cr-overlay')) out.mid.push('LEFT'); cardShopOpen(); }
    cardsClose(); await wait(300); out.shut = [cardsPanelOpen, packOpenUp()];`;
// a box; two of each; a chest's pack; the iPad turned; less motion; a card to equip
const MORE = `
    cardShopOpen(); await wait(200); const boxb = '#cardsRoot .gs-pack[data-pack="grudge"] .cd-boxbtn'; const b0 = shardCount; Q(boxb).click(); await wait(30); Q(boxb).click(); await wait(200); out.boxPaid = b0 - shardCount; const all = _cdReveal.box.all; out.left = T(Q('.po-left'));
    Q('.po-skip').click(); await until(() => _po.done, 'the first of the box'); out.first = end(); out.firstOwn = all[0].ids.map(id => [id, all.filter(r => r.ids.indexOf(id) >= 0).length, tacticOwned(deckKeyId(id))]);
    btn('NEXT PACK').click(); await wait(100); out.next = [T(Q('.po-left')), _po.at, _cdRevealQueue.length]; Q('.po-skip').click(); await until(() => _po.done, 'the second'); btn('OPEN THE REST').click(); await wait(100); await until(() => _po.done, 'the whole box'); out.whole = end(); out.wholeDeal = [].concat.apply([], all.map(r => r.ids)); out.wholeN = all.reduce((n, r) => n + r.energy.length, 0); out.lite = _po.cards.every(c => !c.querySelector('.po-b, .po-holo'));
    btn('DONE').click(); await wait(60); out.after = [cardsRevealOpen(), cardsPanelOpen, b0 - shardCount];
    // DOUBLE EIGHT: two of each, one tap a pair
    await buy('double8'); await until(() => _po.drag, 'the 88 pack'); mid(); out.pair = { steps: (await flipAll()).length }; await until(() => !_po.live.size, 'rest'); Object.assign(out.pair, end(), { x2: QA('.po-x').map(T), faces: _po.cards.map(c => c.querySelectorAll('.po-face').length) });
    // turned while the pack is shut, and once it is open
    _cdReveal = _cdRv(equipPackLast); cardsRender(true); await until(() => _po.drag, 'a pack to turn round'); Q('#cardsRoot').style.right = '420px'; await wait(200); await until(() => _po.drag, 'the pack again'); out.turn1 = [_po.w, _po.at]; mid(); await until(() => _po.tap, 'its first card'); Q('#cardsRoot').style.right = ''; await wait(200); await until(() => _po.done, 'its cards at once'); out.turn2 = [_po.w, end().cards.every(c => c.up && c.box[0] >= 0 && c.box[2] <= innerWidth)]; _cdRevealClose(); cardsClose();
    // a chest's
    equipPackOpen(7, EQUIP_PACK, true); out.found = cardsRevealFound(); await wait(100); Q('.po-skip').click(); await until(() => _po.done, 'a chest\\'s pack'); out.foundActs = acts(); btn('DONE').click(); await wait(60); out.foundShut = [cardsPanelOpen, packOpenUp()];
    // less motion asked for
    const mm = window.matchMedia; window.matchMedia = q => /reduced-motion/.test(q) ? { matches: true, addEventListener() {}, addListener() {} } : mm.call(window, q); cardShopOpen(); _cdReveal = _cdRv(equipPackLast); cardsRender(true); await until(() => _po.drag, 'the calm pack'); mid(); let most = 0; const n = (await flipAll()).length; most = _po.sparks.length; out.calm = [n, most, _po.done]; window.matchMedia = mm; _cdRevealClose();
    // a pack with a card to put on a follower, and one with no foil of its own: the row of cards
    const eq = Object.values(EQUIP_CARDS).filter(c => c.kind !== 'tactic' && c.kind !== 'energy')[0].id; out.row = [];
    for (const rv of [{ pack: 'pack1', ids: [eq], fresh: [eq], energy: [] }, { pack: 'none', ids: equipPackLast.ids, fresh: [], energy: [] }]) { _cdReveal = rv; cardsRender(true); await wait(60); out.row.push([!!Q('.cr-overlay .cr-slot'), !!Q('.cr-go'), packOpenUp()]); _cdRevealClose(); }`;

(async () => {
    group('THE RULE (where a pack is opened by hand) AND ITS PICTURES');
    const boot = q => { const c = vm.createContext(makeBrowserSandbox({}, q)); for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), c, { filename: rel }); } catch (e) {} } return s => vm.runInContext(s, c); };
    const run = boot('?engine=3d&battles=cards&instinct&uniform&tutorial=skip');
    check('every pack the game sells has its foil picture and its light, and there is a card\'s back; no picture of a pack that is not', () => {
        const ids = JSON.parse(run('JSON.stringify(EQUIP_PACKS.concat(EQUIP_PACKS_MAKER, EQUIP_PACK_GLYPH).map(p => p.id))')), pics = JSON.parse(run('JSON.stringify(Object.keys(IMG_PACKS))'));
        same(ids.filter(id => pics.indexOf(id) < 0), [], 'packs with no foil'); same(pics.filter(p => p !== 'back' && ids.indexOf(p) < 0), [], 'foils with no pack'); ok(pics.indexOf('back') >= 0, 'no back'); same(ids.filter(id => !run('PACK_OPEN.light.' + id)), [], 'packs with no light');
        same(run('PACK_OPEN.rarity.length'), 7, 'a light a rarity');
    });
    check('its cards are kept in order of rarity, the rarest last, a pair as one; what the box\'s later packs hold is not counted yet', () => {
        const r = JSON.parse(run(`(() => { tacticStock = {}; const p = EQUIP_PACK, byBars = tacticIds().map(id => 'tactic:' + id).filter(id => equipPackCard(id)).sort((a, b) => equipRarityBars(equipPackCard(b)) - equipRarityBars(equipPackCard(a))), a = byBars[0], b = byBars[byBars.length - 1];
            tacticStock[deckKeyId(a)] = 3; tacticStock[deckKeyId(b)] = 1; const rv = { pack: 'pack1', ids: [a, b], energy: [] }; const f = L => L.map(i => [i.id === a ? 'a' : 'b', i.n, i.have]);
            return JSON.stringify([f(_poCards(rv, [])), f(_poCards(rv, [{ ids: [a] }])), f(_poCards({ pack: 'double8', ids: [b], energy: [] }, []))]); })()`));
        same(r, [[['b', 1, 1], ['a', 1, 3]], [['b', 1, 1], ['a', 1, 2]], [['b', 2, 2]]], 'the order and the counts');
    });
    check('styles: nothing of it draws a shadow or a blur anew as it moves, and the tick is asked for only while sparks fly', () => {
        const css = rd('game.html').split('\n').filter(l => /^\s*(#cardsRoot )?\.po-|@keyframes po/.test(l)).join('\n'), js = rd('js/packopen.js'); ok(css.length > 2000, 'its styles are not found');
        ok(!/filter:\s*(blur|drop-shadow)/.test(css) && !/shadowBlur/.test(js), 'a blur'); ok(!/@keyframes po[^}]*shadow/.test(css), 'a shadow animated'); ok(!/setInterval/.test(js) && !/window\.addEventListener|document\.addEventListener/.test(js), 'something left running, or listening on the page');
    });
    const [a, b, g] = await Promise.all([page(GAME, ONE), page(GAME, MORE), page(GAME + '&glass=off', `equipPackOpen(7, EQUIP_PACK, true); cardShopOpen(); _cdReveal = _cdRv(equipPackLast); cardsRender(true); await wait(80); out.row = [QA('.cr-overlay .cr-slot').length, T(Q('.cr-go')), packOpenUp()]; _cdRevealClose(); await wait(40); out.shut = !Q('.cr-overlay');`)]);
    if (!a) console.log('  (no Chromium: the opening itself is not checked)');
    else {
        const clean = r => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same(r.errs, [], 'errors'); }, bars = l => l.map(c => c.bars), asc = l => l.every((x, i) => !i || x >= l[i - 1]);
        group('A PACK FROM THE SHOP (real browser)');
        check('nothing goes wrong in the page, through all of it', () => { clean(a); clean(b); clean(g); });
        check('the shelf shows each pack\'s own foil, two of it, at the map\'s address', () => { same(a.shelf, [['grudge', 2, true], ['motherwall', 2, true], ['morewatt', 2, true], ['double8', 2, true]], 'the shelf'); });
        check('bought, ◆100 is paid once and it opens over the sheet, which is hidden under it and not drawn; the world\'s picture rests; the sheet\'s timer never starts it over', () => {
            same(a.spent, 100, 'paid'); same(a.up, [true, true, 1, true], 'up'); same(a.under, 'hidden', 'the sheet under it'); same(a.rests, 4, 'of 24 steps drawn'); ok(a.kept, 'drawn again'); ok(/SWIPE ACROSS THE TOP/.test(a.hint), a.hint);
        });
        check('torn by the finger, from the right as well as the left: a little of a swipe leaves it a little torn, the rest takes the strip off', () => { same(a.bit, [-1, true, true, false], 'a little'); same(a.torn, [-1, 14], 'the rest'); });
        check('the cards come one tap at a time, face down until then, the rarest last; a PRECISION one or better waits as LAST CARD in the dark', () => {
            const S = a.steps, n = a.deal.ids.length, flips = S.filter(s => /FLIP/.test(s.hint)); ok(S.length >= n + 1, 'taps ' + S.length); same(S[0].up, '0'.repeat(n), 'before the first tap'); ok(asc(bars(a.end.cards)), 'the order ' + bars(a.end.cards)); same(bars(a.end.cards), a.deal.bars.slice().sort((x, y) => x - y), 'their rarities');
            const last = flips[flips.length - 1]; ok(Math.max.apply(null, a.deal.bars) >= 3, 'no PRECISION in a pack that promises one'); ok(/^LAST CARD/.test(last.hint) && last.tense, last.hint); same(last.up, '1'.repeat(n - 1) + '0', 'the last one still down');
        });
        check('at the end they are the very cards dealt, all face up and on the screen, NEW or how many you have, the energy counted by element; the opening itself pays, takes and gives nothing', () => {
            const E = a.end, D = a.deal; same(E.cards.map(c => c.id).sort(), D.ids.slice().sort(), 'the cards'); for (const c of E.cards) { const own = D.own[D.ids.indexOf(c.id)]; same(c.have, own, c.id + ' held'); ok(own > 1 ? c.tag.indexOf('YOU HAVE ' + own) > 0 : /NEW$/.test(c.tag), c.tag); ok(c.up && c.box[0] >= 0 && c.box[1] >= 0 && c.box[2] <= 1180 && c.box[3] <= 820, 'off the screen ' + c.box); }
            const n = {}; for (const e of D.energy) n[e] = (n[e] || 0) + 1; same(E.chips.map(t => +t.match(/^×(\d+)/)[1]).reduce((x, y) => x + y, 0), D.energy.length, 'the energy'); same(E.chips.length, Object.keys(n).length, 'a chip an element'); same(a.same, [true, true], 'the shards and the stock'); same(E.skip, false, 'SKIP is gone');
        });
        check('its sounds: the foil once however it is torn, a coin for each of its energy landing, a turn a card, the last its own when it is PRECISION or better; SKIP turns none', () => {
            const h = a.heard, n = a.hot.length, last = a.hot[n - 1]; same(h[0], 'tear', 'first'); same(h.filter(q => q === 'tear').length, 1, 'the foil'); same(h.filter(q => q === 'energy').length, a.chipN, 'coins'); same(h.filter(q => q === 'flip').length, n - (last ? 1 : 0), 'turns'); same(h.filter(q => q === 'rare').length, last ? 1 : 0, 'the last'); if (last) same(h.filter(q => q !== 'energy').pop(), 'rare', 'at the end'); same(a.skipHeard, [], 'skipped');
        });
        check('a tap on a card lifts it up to read, the next puts it back; OPEN ANOTHER is two taps like every price, and pays once; SKIP goes straight to the end; with too few shards it is not offered', () => {
            same(a.zoom, [true, true, 0], 'lifted'); same(a.back, [true, true, 3], 'back'); same(a.end.acts, ['OPEN ANOTHER · ◆100', 'EDIT DECK', 'DONE'], 'the buttons'); same(a.arm, [true, 'TAP AGAIN · ◆100'], 'the first tap'); same([a.second[0], a.second[2]], [100, true], 'the second'); ok(a.skipped.cards.length >= 1 && a.skipped.cards.every(c => c.up), 'skipped'); same(a.poor, ['EDIT DECK', 'DONE'], 'poor');
        });
        check('Escape shuts it and leaves the sheet; shut in the middle of anything, nothing is left behind', () => { same(a.esc, [false, false, 0, true, false], 'Escape'); same(a.seen, 'visible', 'the sheet again'); ok(a.mid.indexOf('LEFT') < 0 && a.mid.length === 5, a.mid.join()); same(a.shut, [false, false], 'shut'); });
        group('A BOX, TWO OF EACH, A CHEST\'S PACK (real browser)');
        check('a box: which pack of six, each card\'s count as of that pack, NEXT PACK, and OPEN THE REST shows all six packs\' cards and energy in one view; ◆500 paid once', () => {
            same(b.boxPaid, 500, 'paid'); same(b.left, 'GRUDGE HEAVY · 1 OF 6', 'which'); same(b.first.acts, ['NEXT PACK · 2 OF 6', 'OPEN THE REST'], 'the buttons'); for (const [id, packs, own] of b.firstOwn) same(b.first.cards.find(c => c.id === id).have, own - packs + 1, id + ' as of the first pack');
            same(b.next[0], 'GRUDGE HEAVY · 2 OF 6', 'the next'); same(b.next[2], 4, 'left in it'); same(b.whole.cards.reduce((n, c) => n + c.n, 0), 24, 'all its cards'); same(b.whole.cards.map(c => c.id).sort(), Array.from(new Set(b.wholeDeal)).sort(), 'which'); same(b.whole.chips.map(t => +t.match(/^×(\d+)/)[1]).reduce((x, y) => x + y, 0), b.wholeN, 'its energy'); ok(b.lite, 'too much drawn for so many'); ok(b.whole.printed.length && b.whole.printed.every(m => m === 'grudge energy'), 'its energy cards not in its company\'s print: ' + b.whole.printed);
            ok(b.whole.cards.every(c => c.box[0] >= 0 && c.box[1] >= -12 && c.box[2] <= 1180 && c.box[3] <= 740), 'off the screen, or under the buttons'); same(b.whole.acts, ['OPEN ANOTHER BOX · ◆500', 'EDIT DECK', 'DONE'], 'its end'); same(b.after, [false, true, 500], 'DONE');
        });
        check('DOUBLE EIGHT: each pair is one card with ×2 on it and one behind it', () => { same(b.pair.cards.map(c => c.n), [2, 2], 'pairs'); same(b.pair.x2, ['×2', '×2'], 'the mark'); same(b.pair.faces, [2, 2], 'two of it'); same(b.pair.chips, [], 'no energy'); ok(b.pair.steps >= 3, 'taps ' + b.pair.steps); });
        check('the iPad turned: a pack still shut is there to tear again; one opened shows its cards, on the screen', () => { same(b.turn1, [760, 'pack'], 'shut'); same(b.turn2, [1180, true], 'open'); });
        check('a chest\'s pack opens the same way, offers nothing to buy, and goes back to the world', () => { same([b.found, b.foundActs], [true, ['EDIT DECK', 'DONE']], 'the chest\'s'); same(b.foundShut, [false, false], 'back'); });
        check('with less motion asked for it is the same steps with no sparks', () => { ok(b.calm[0] >= 3 && b.calm[1] === 0 && b.calm[2], b.calm.join()); });
        check('a pack with a card to EQUIP NOW, one with no foil, and ?glass=off keep the row of cards', () => { same(b.row, [[true, true, false], [true, true, false]], 'the row'); same(g.row, [8, 'CONTINUE ▸', false], '?glass=off'); ok(g.shut, 'not shut'); });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
