// A NEW CARD, USED RIGHT AWAY: EQUIP NOW, INSERT NOW, EDIT DECK (js/newcards.js; docs/UI-STYLE.md "A new card"; the owner, 2027-01-01: "I need every single time you get a new card or a piece of equipment [...]
// equipped now or edit deck and or insert now if the deck is empty"): what each button says and does, by the deck in use; no place that gives a card without them; then in the players' game, in a real browser:
// the shop, a pack's end, a whole box, what a battle won, the casino's shelf, NO REFUNDS's can; and the iPad turned with a pack open brings no crash page.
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
    const one = () => new Promise(done => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-')), file = path.join(dir, 'game.html');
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
    const click = s => { const e = Q(s); if (!e) throw new Error('nothing at ' + s); e.click(); };
    const btn = t => QA('.po-acts .po-act').filter(b => T(b).indexOf(t) === 0)[0], acts = () => QA('.po-acts:not(.off) .po-act').map(T);
    const strip = () => { const r = _po.pack.p.getBoundingClientRect(); return { l: r.left, w: r.width, y: r.top + r.height * PACK_OPEN.cut }; };
    const tear = async (from, to, n) => { const s = strip(); ptr('pointerdown', s.l + s.w * from, s.y); for (let i = 1; i <= (n || 8); i++) ptr('pointermove', s.l + s.w * (from + (to - from) * i / (n || 8)), s.y); await wait(20); };
    const buy = async id => { const q = '#cardsRoot .gs-pack[data-pack="' + id + '"] .cd-btn:not(.cd-boxbtn)'; Q(q).click(); await wait(30); const s = shardCount; Q(q).click(); return s; };
    const flipAll = async () => { const seen = []; while (true) { await until(() => _po.done || _po.tap, 'the next step'); if (_po.done) return seen; seen.push({ at: _po.at, up: _po.cards.map(c => c._up ? 1 : 0).join(''), hint: T(_po.hint), tense: _po.ov.classList.contains('tense') }); mid(); await wait(10); } };
    const end = () => ({ cards: _po.cards.map(c => ({ id: c._it.id, bars: c._it.bars, n: c._it.n, have: c._it.have, tag: T(c._tag), up: !!c._up, box: (r => [r.left, r.top, r.right, r.bottom].map(Math.round))(c._flip.getBoundingClientRect()) })), chips: _po.chips.map(c => T(c.querySelector(':scope > b')) + ' ' + T(c.querySelector(':scope > span'))), printed: _po.chips.map(c => (c.querySelector(':scope > i .mk') || { className: '' }).className.replace(/^.*mk-(\\w+) ly-(\\w+).*$/, '$1 $2')), acts: acts(), skip: !_po.skip.classList.contains('off'), left: T(Q('.po-left')) });
    try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); _simStep = function () {};
      /* (this browser draws hardly a frame while the page's script runs, so the clock of what moves is turned here, 25 ms a turn: what is moving, the frames asked for, a size that changed) */
      window.ResizeObserver = class { constructor(f) { this.f = f; } observe(e) { let w = e.offsetWidth; this.t = setInterval(() => { if (e.offsetWidth !== w) { w = e.offsetWidth; this.f(); } }, 30); } disconnect() { clearInterval(this.t); } };
      window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 20); setInterval(() => { for (const P of [_po, _nrs && _nrs.P]) if (P) for (const a of Array.from(P.live)) { const e = a.effect.getComputedTiming().endTime, t = (+a.__t || 0) + 25; a.__t = t; a.pause(); if (t >= e) a.finish(); else a.currentTime = t; } }, 25);
      tacticStock = {}; shardCount = 2000; ${body} } catch (e) { out.threw = String(e && e.stack || e).slice(0, 700); }
    out.errs = window.__errs.slice(0, 6); const pre = document.createElement('pre'); pre.id = '__po'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); document.body.classList.add('done');
  })(); })(0);`;
const GAME = '?dev&engine=3d&battles=cards&instinct&uniform&tutorial=skip';
// the shop: bought, put in the deck, taken out, EDIT DECK and back to the shop
const SHOP = `
    starterGive('spark'); const D = () => deckAt(deckInUseIndex()), G = 'tactic:guard_break', saves = []; const fw = facilitySaveWrite; facilitySaveWrite = function () { saves.push(deckCount(D())); return fw.apply(this, arguments); };
    cardShopOpen(); await wait(200); click('#cardsRoot .cd-tab:nth-child(2)'); await wait(50); out.tab = _cdShopTab; click('#cardsRoot .gs-slab[data-key="' + G + '"]'); await wait(50); const see = s => { const r = Q(s).getBoundingClientRect(); return r.height > 20 && r.top >= 0 && r.bottom <= innerHeight; };
    out.buySeen = see('.gs-detail .gs-buy'); out.before = QA('.nc-bought').length; const n0 = deckCount(D()), k0 = deckHas(D(), G); click('.gs-detail .gs-buy'); await wait(50); click('.gs-detail .gs-buy'); await wait(50);
    out.bought = [T(Q('.nc-t')), T(Q('.nc-bought .nc-b')), T(Q('.nc-bought .nc-edit')), see('.nc-bought .nc-b'), see('.gs-detail .gs-buy')]; out.n0 = n0; saves.length = 0;
    click('.nc-bought .nc-b'); out.put = [deckCount(D()) - n0, deckHas(D(), G) - k0, T(Q('.nc-bought .nc-b')), T(Q('.nc-bought .nc-edit')), saves.slice()]; click('.nc-bought .nc-b'); out.out = [deckCount(D()) - n0, T(Q('.nc-bought .nc-b'))]; click('.nc-bought .nc-b');
    click('.nc-bought .nc-edit'); await wait(50); out.edit = [_cdTab, _cdDeckEdit === deckInUseIndex(), !!_cdOpts.shop, T(Q('.cd-close')), QA('.gd-cell.nc-new').map(c => c.getAttribute('data-key')), T(Q('.nc-flag'))];
    click('.cd-close'); await wait(50); out.back = [cardShopIsOpen(), _cdShopTab, _cdBig && _cdBig.keys[_cdBig.i], QA('.nc-bought').length]; click('.cd-close'); await wait(50); out.shut = cardsPanelOpen;
    cardsOpen(); _cdTab = 'decks'; _cdDeckEdit = deckInUseIndex(); cardsRender(true); out.later = [QA('.nc-new').length, T(Q('.cd-close'))]; cardsClose();
    // gear: who wears it
    shardCount = 2000; cardShopOpen(); _cdShopTab = 'singles'; _cdBig = { keys: ['gambler'], i: 0, mode: 'buy' }; cardsRender(true); click('.gs-detail .gs-buy'); await wait(50); click('.gs-detail .gs-buy'); await wait(50); out.gear = [T(Q('.nc-bought .nc-b')), QA('.nc-bought .nc-edit').length];
    click('.nc-bought .nc-b'); await wait(50); out.pop = [Q('#cardEquip').classList.contains('open'), !!Q('#cardEquip .ce-big .cd-art'), getComputedStyle(Q('#cardEquip .cp-box')).borderTopWidth]; click('#cardEquip .ce-slot.open'); await wait(50); click('#cardEquip .cp-x'); await wait(50); out.worn = [!!equipWearer('gambler'), T(Q('.nc-bought .nc-b')), Q('.nc-bought .nc-b').classList.contains('in')]; cardsClose();`;
// a pack's end, a card lifted, the deck filled, a box, the iPad turned; what a battle won, the casino's, the can
const PACKS = `
    starterGive('spark'); const D = () => deckAt(deckInUseIndex()), box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, hit = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
    const under = () => QA('.nc-b.under').filter(b => !b.hidden), clash = () => { const B = under().map(box), C = _po.cards.map(c => box(c._flip)).concat(_po.chips.map(box), QA('.po-acts .po-act').map(box)), bad = []; B.forEach((b, i) => { if (b[0] < 0 || b[2] > innerWidth || b[3] > innerHeight) bad.push('off ' + i); C.forEach((c, j) => { if (hit(b, c)) bad.push(i + ' on ' + j); }); B.forEach((c, j) => { if (j > i && hit(b, c)) bad.push(i + ' by ' + j); }); }); return bad; };
    const open = async id => { _cdBuyPack(equipPackById(id) || EQUIP_PACK); cardsRender(true); await wait(80); Q('.po-skip').click(); await until(() => _po && _po.done && !_po.live.size, id + "'s end"); };
    cardShopOpen(); await wait(100); await open('grudge'); out.pack = { cards: _po.cards.length, chips: _po.chips.length, says: under().map(T), clash: clash(), acts: acts() }; const n0 = deckCount(D()); out.n0 = n0;
    under()[0].click(); out.one = [deckCount(D()) - n0, T(under()[0]), T(Q('.po-acts .nc-edit'))];
    Q('#cardsRoot').style.right = '420px'; await wait(200); await until(() => _po && _po.done && !_po.live.size, 'the pack turned'); out.turned = [_po.w, T(under()[0]), under().length, clash()]; Q('#cardsRoot').style.right = ''; await wait(200); await until(() => _po && _po.done && !_po.live.size, 'turned back');
    const c = _po.cards[1]; _poZoom(_po, c); await wait(400); out.lift = [T(Q('.nc-lift .nc-b')), T(Q('.nc-lift .nc-edit')), getComputedStyle(Q('.nc-b.under')).visibility, hit(box(c._tag), box(Q('.nc-lift .nc-b')))]; Q('.nc-lift .nc-b').click(); out.liftIn = [T(Q('.nc-lift .nc-b')), deckCount(D()) - n0]; _poZoom(_po, null); await wait(400); out.down = [QA('.nc-lift').length, T(QA('.nc-b.under')[1])];
    let i = 0; while (under().some(b => /^INSERT/.test(T(b))) && i++ < 20) under().filter(b => /^INSERT/.test(T(b)))[0].click(); out.full = [deckCount(D()) <= DECKS.size, deckCount(D()), under().map(T), Q('.po-acts .nc-edit').classList.contains('full')];
    while (deckCount(D()) < DECKS.size) { const k = deckKeyEnergy('fire'); if (deckHas(D(), k) >= energyCount('fire')) energyAdd('fire', 1); if (!deckAdd(deckInUseIndex(), k)) break; } newCardsFresh(); out.at30 = [deckCount(D()), under().filter(b => /^INSERT/.test(T(b))).length, Q('.po-acts .nc-edit').classList.contains('full')];
    Q('.po-acts .nc-edit').click(); await wait(100); out.edit = [_cdTab, packOpenUp(), cardsRevealOpen(), T(Q('.cd-close'))]; cardsClose(); cardsClose(); await wait(50);
    while (deckCount(D()) > 20) { const k = Object.keys(D().cards).filter(k => D().cards[k] > 0)[0]; deckRemove(deckInUseIndex(), k); } shardCount = 2000; cardShopOpen(); await wait(50);
    const bb = '#cardsRoot .gs-pack[data-pack="grudge"] .cd-boxbtn'; Q(bb).click(); await wait(30); Q(bb).click(); await wait(150); Q('.po-skip').click(); await until(() => _po.done, 'a box'); out.boxFirst = QA('.po-acts .nc-edit').length; btn('OPEN THE REST').click(); await wait(100); await until(() => _po.done && !_po.live.size, 'the whole box'); out.box = [_po.cards.length > PACK_OPEN.many, QA('.nc-b.under').length, QA('.po-acts .nc-edit').length]; _poZoom(_po, _po.cards[0]); await wait(400); out.boxLift = T(Q('.nc-lift .nc-b')); cardsClose(); await wait(50);`;
const WON = `
    starterGive('spark'); const D = () => deckAt(deckInUseIndex()), says = () => QA('.nc-b.under').filter(b => !b.hidden).map(T), up = async t => { await wait(60); await until(() => _po && _po.done && !_po.live.size, t); }; while (deckCount(D()) > 20) deckRemove(deckInUseIndex(), Object.keys(D().cards).filter(k => D().cards[k] > 0)[0]);
    const ward = Object.keys(EQUIP_CARDS).filter(k => EQUIP_CARDS[k].kind === 'ward')[0] || 'ward_fire'; energyAdd('fire', 2); tacticAdd('guard_break', 1); equipGrant(ward); out.kept = [newCardWon('energy:fire', 1, 'YOU WON'), newCardWon('energy:fire', 1, 'YOU WON'), newCardWon('tactic:guard_break', 1, 'YOU WON'), newCardWon(ward, 1, 'YOU WON')];
    const tick = n => { let up = 0; for (let i = 0; i < n; i++) if (newCardsTick()) up++; return up; }; const dp = dialoguePaused; dialoguePaused = () => true; out.talking = [tick(200), newCardsWaiting()]; dialoguePaused = dp; const cb = cardBattleActive; cardBattleActive = () => true; out.fighting = tick(200); cardBattleActive = cb; if (typeof dialogueClear === 'function') dialogueClear();
    out.soon = tick(NEW_CARDS.settle - 1); _repNews = { lines: [] }; try { repNewsTick(); } catch (e) { out.newsThrew = String(e); } out.news = !!document.getElementById('repNews') && document.getElementById('repNews').classList.contains('open'); _repNews = null; out.shown = tick(1); await up('what a battle won'); out.won = { title: T(_po.hint), says: says().sort(), acts: acts(), waiting: newCardsWaiting(), again: tick(300), line: new Set(QA('.nc-b.under').map(b => Math.round(b.getBoundingClientRect().top))).size }; const n0 = deckCount(D());
    QA('.nc-b.under').filter(b => T(b) === 'INSERT ALL 2')[0].click(); out.two = [deckCount(D()) - n0, says().sort()]; QA('.nc-b.under').filter(b => T(b) === 'EQUIP NOW')[0].click(); await wait(50); click('#cardEquip .ce-slot.open'); await wait(30); equipNowClose(); out.worn = [!!equipWearer(ward), says().filter(t => t.indexOf('ON ') === 0).length]; btn('DONE').click(); await wait(50); out.shut = [cardsPanelOpen, packOpenUp()];
    // the casino's shelf, over the casino
    const bad = casinoShelf()[0]; casinoCredits = 9999; bjOpenTable(); _bjShelf = true; bjRender(); const r = casinoBuy(bad); newCardsShow([{ key: deckKeyTactic(bad) }], 'YOURS'); await up('the casino'); out.cas = [r.ok, says(), QA('.nc-b.note').every(b => b.disabled), acts(), +getComputedStyle(Q('#cardsRoot')).zIndex > +getComputedStyle(Q('#bjRoot')).zIndex]; btn('EDIT DECK').click(); await wait(50); out.casEdit = [_cdTab, T(Q('.cd-close')), bjOpen]; click('.cd-close'); await wait(50); out.casBack = [cardsPanelOpen, bjOpen]; bjClose();
    // NO REFUNDS's can
    shardCount = 2000; norefundsOpen(); await wait(50); _nrBuy('toxic'); await wait(50); _nrPull(_nrs.P); await until(() => _nrs.P && _nrs.P.done, 'the can'); await wait(50); out.can = [QA('#nrRoot .nc-b.under').map(T), QA('#nrRoot .po-act').map(T)]; const n1 = deckCount(D()); QA('#nrRoot .nc-b.under')[0].click(); out.canIn = [deckCount(D()) - n1, T(QA('#nrRoot .nc-b.under')[0])];
    Q('#nrRoot .nc-edit').click(); await wait(50); out.canEdit = [_cdTab, +getComputedStyle(Q('#cardsRoot')).zIndex > +getComputedStyle(Q('#nrRoot')).zIndex]; click('.cd-close'); await wait(50); out.canBack = [nrOpen, cardsPanelOpen, QA('#nrRoot .nc-b.under').length]; norefundsClose();`;

(async () => {
    group('THE RULES: what each button says and does, by the deck in use');
    const c = vm.createContext(makeBrowserSandbox({}, GAME)); for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), c, { filename: rel }); } catch (e) {} } const run = s => vm.runInContext(s, c), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // (one deck of n cards: ENERGY of fire fills it; `own` of guard_break, `has` of it in the deck)
    const set = (n, own, has) => run(`CARD_BATTLE.deck = true; decks.length = 0; tacticStock = {}; energyStock = {}; tacticAdd('guard_break', ${own}); energyAdd('fire', 40); { const i = deckNew('T'); deckUse(i); for (let k = 0; k < ${has}; k++) deckAdd(i, 'tactic:guard_break'); while (deckCount(deckAt(i)) < ${n}) if (!deckAdd(i, 'energy:fire')) break; }`);
    check('INSERT NOW while the deck has an empty place, as many as fit and are yours; none with it full', () => {
        const S = (n, k) => J(`[newCardRoom('tactic:guard_break', ${n}), (newCardSays({ key: 'tactic:guard_break', n: ${n}, in: 0 }) || { t: '' }).t]`);
        set(0, 4, 0); same(S(1), [1, 'INSERT NOW'], 'an empty deck'); same(S(2), [2, 'INSERT ALL 2'], 'two got'); set(29, 4, 1); same(S(2), [1, 'INSERT 1 OF 2'], 'one place'); set(30, 4, 1); same(S(1), [0, ''], 'full'); ok(run('newCardFull()'), 'full'); set(10, 1, 1); same(S(1), [0, ''], 'every one you own is in it');
    });
    check('put in, it says so, and a tap takes out just what it put in; each is saved', () => {
        set(28, 5, 2); run('var it = { key: "tactic:guard_break", n: 3, in: 0 }, kept = 0, _k = _ncKeep; _ncKeep = () => { kept++; }'); ok(run('newCardDo(it)'), 'in'); same(J('[it.in, deckCount(deckActive()), newCardSays(it).t, newCardSays(it).cls, kept]'), [2, 30, 'IN YOUR DECK · 2 OF 3', 'in', 1], 'two of three'); run('newCardDo(it)'); same(J('[it.in, deckCount(deckActive()), deckHas(deckActive(), it.key), newCardSays(it).t, kept]'), [0, 28, 2, 'INSERT 2 OF 3', 2], 'out again'); run('_ncKeep = _k');
    });
    check('energy the same way; no deck yet: neither deck button, and a win is told in words', () => {
        set(5, 0, 0); run("energyAdd('toxic', 2)"); same(J("newCardSays({ key: 'energy:toxic', n: 2, in: 0 })"), { t: 'INSERT ALL 2', cls: '', do: 'in' }, 'energy'); run('decks.length = 0'); same(J("[newCardDeck(), newCardSays({ key: 'energy:toxic', n: 2, in: 0 }), newCardEditBtn('x', () => []), newCardWon('energy:toxic', 1)]"), [-1, null, null, false], 'no deck');
    });
    check('a banned card: why it is not put in for you; a deck that holds one already takes it', () => {
        set(5, 1, 0); run("var bad = tacticIds().find(tacticBanned); tacticAdd(bad, 2)"); same(J("newCardSays({ key: 'tactic:' + bad, n: 1, in: 0 })"), { t: 'A DECK WITH IT IS REFUSED UPSTAIRS', cls: 'note', do: '' }, 'the note'); ok(!run("newCardDo({ key: 'tactic:' + bad, n: 1, in: 0 })"), 'done'); run("deckAdd(deckInUseIndex(), 'tactic:' + bad)"); same(J("newCardSays({ key: 'tactic:' + bad, n: 1, in: 0 }).t"), 'INSERT NOW', 'one is in');
    });
    check('gear says EQUIP NOW, then who wears it', () => { same(J("[newCardGear('gambler'), newCardGear('tactic:guard_break'), newCardGear('nothing')]"), [true, false, false], 'gear'); run("var _w = equipWearer; equipWearer = () => null"); same(run("newCardSays({ key: 'gambler', n: 1, in: 0 }).t"), 'EQUIP NOW', 'bare'); run("equipWearer = () => ({ name: 'KYLE' })"); ok(/^ON /.test(run("newCardSays({ key: 'gambler', n: 1, in: 0 }).t")), 'worn'); run('equipWearer = _w'); });

    group('EVERY PLACE THAT GIVES A CARD HAS THEM (a new one: add its buttons, or its words of a win through newCardWon, then its file here)');
    check('the files that give cards are the ones known', () => {
        const known = { 'snare.js': 'the cards bet with SNARE, a win through newCardWon', 'cards.js': 'the shop, a pack', 'cardsui.js': 'the shop\'s shelf of packs', 'casino.js': 'the shelf', 'chests.js': 'a pack', 'circuit.js': 'a win', 'circuittutorial.js': 'the tutorial, which leads you itself', 'decks.js': 'the starter decks and DOUBLE EIGHT\'s, put in a deck by themselves', 'energy.js': 'the stock, the save, a pack\'s', 'gear.js': 'the sponsor\'s pick', 'groundmoves.js': 'dug up', 'norefunds.js': 'the can', 'redeem.js': 'the PLAYTEST code\'s deck, put together and in use by itself', 'sidequest.js': 'a pack, his cards', 'testchamber.js': 'a tool', 'tournament.js': 'PEDAL DOWN from BLAZE, through newCardWon', 'newcards.js': '' };
        const gives = fs.readdirSync(path.join(ROOT, 'js')).filter(f => /\.js$/.test(f) && /(?<!function )\b(tacticAdd|equipGrant|energyAdd|equipPackOpen)\((?!\))/.test(rd('js/' + f).replace(/\/\/.*$/gm, ''))); same(gives.filter(f => !(f in known)), [], 'files that give cards and are not known');
        const has = { 'cardsui.js': 'newCardBoughtBox(', 'packopen.js': 'newCardsUnder(', 'norefunds.js': 'newCardsUnder(', 'casino.js': 'newCardsShow(', 'circuit.js': 'newCardWon(', 'groundmoves.js': 'newCardWon(', 'sidequest.js': 'newCardWon(', 'tournament.js': 'newCardWon(', 'gear.js': '"EQUIP NOW"' }; same(Object.keys(has).filter(f => rd('js/' + f).indexOf(has[f]) < 0), [], 'places without their buttons'); same((rd('js/circuit.js').match(/newCardWon\(/g) || []).length, 3, 'a win\'s energy card, prize card and ward');
    });
    check('the iPad turned with a pack open is laid out again after the browser\'s own look at sizes, never inside it; and that notice is no crash', () => {
        ok(/new ResizeObserver\(\(\) => setTimeout\(/.test(rd('js/packopen.js')), 'laid out inside the observer'); const h = rd('game.html'), a = h.indexOf('window.onerror = function'), f = h.slice(a, h.indexOf('\n};', a)); let said = []; const w = {}; new Function('window', '_showError', f + '\n};')(w, m => said.push(m)); w.onerror('ResizeObserver loop completed with undelivered notifications.', '', 0, 0, null); same(said.length, 0, 'a crash page'); w.onerror('TypeError: x', '', 0, 0, null); same(said.length, 1, 'a real one');
    });

    group('IN THE PLAYERS\' GAME, in a real browser');
    const [a, b, w] = await Promise.all([page(GAME, SHOP), page(GAME, PACKS), page(GAME, WON)]);
    if (!a || !b || !w) { console.log('  skip (no Chromium)'); } else {
        check('no error on the pages', () => { same([a.threw || '', b.threw || '', w.threw || '', w.newsThrew || ''], ['', '', '', ''], 'threw'); same([a.errs, b.errs, w.errs], [[], [], []], 'errors'); });
        check('the shop: BUY is always in sight; bought, INSERT NOW and EDIT DECK over it; put in, out and in again, the deck saved', () => {
            same([a.tab, a.before, a.buySeen], ['singles', 0, true], 'before'); same(a.bought, ['YOU BOUGHT IT', 'INSERT NOW', 'EDIT DECK' + a.n0 + ' OF 30', true, true], 'bought'); same(a.put.slice(0, 4), [1, 1, 'IN YOUR DECK', 'EDIT DECK' + (a.n0 + 1) + ' OF 30'], 'put in'); ok(a.put[4].indexOf(a.n0 + 1) >= 0, 'not saved'); same(a.out, [0, 'INSERT NOW'], 'out');
        });
        check('EDIT DECK: the deck in use, the card marked NEW; its way out is the shop where you were; opened later, no mark', () => { same(a.edit, ['decks', true, false, '◂ BACK TO THE SHOP', ['tactic:guard_break'], 'NEW'], 'the builder'); same(a.back, [true, 'singles', 'tactic:guard_break', 0], 'back'); same(a.shut, false, 'shut'); same(a.later, [0, '✕ CLOSE'], 'later'); });
        check('gear bought: EQUIP NOW brings up who can wear it, in glass with its real face; worn, it says who', () => { same(a.gear, ['EQUIP NOW', 0], 'gear'); same(a.pop, [true, true, '0px'], 'the pop-up'); same([a.worn[0], /^ON /.test(a.worn[1]), a.worn[2]], [true, true, true], 'worn'); });
        check('a pack\'s end: a button under every card and every energy, none on another thing or off the screen; EDIT DECK before DONE', () => { same(b.pack.says.length, b.pack.cards + b.pack.chips, 'buttons'); ok(b.pack.says.every(t => /^INSERT (NOW|ALL \d|\d OF \d)$/.test(t)), b.pack.says.join()); same(b.pack.clash, [], 'in the way'); same(b.pack.acts.slice(-2), ['EDIT DECK · ' + b.n0 + ' OF 30', 'DONE'], 'the row'); same(b.one, [1, 'IN YOUR DECK', 'EDIT DECK · ' + (b.n0 + 1) + ' OF 30'], 'one put in'); });
        check('the iPad turned: the same buttons, what was put in still in', () => { same([b.turned[0], b.turned[1], b.turned[2], b.turned[3]], [760, 'IN YOUR DECK', b.pack.says.length, []], 'turned'); });
        check('a card lifted up has its button and EDIT DECK under it, clear of its words; put back, the one under it says the same', () => { same([b.lift[0], b.lift[2], b.lift[3]], ['INSERT NOW', 'hidden', false], 'lifted'); ok(/^EDIT DECK · /.test(b.lift[1]), 'edit'); same(b.liftIn, ['IN YOUR DECK', 2], 'in'); same(b.down, [0, 'IN YOUR DECK'], 'down'); });
        check('never past thirty; with the deck full no INSERT is left and EDIT DECK is the gold one', () => { ok(b.full[0] && b.full[2].every(t => /^IN YOUR DECK/.test(t)), b.full.join()); same(b.at30, [30, 0, true], 'full'); });
        check('EDIT DECK from a pack stops the pack behind it', () => same(b.edit, ['decks', false, false, '◂ BACK TO THE SHOP'], 'edit'));
        check('a box: no EDIT DECK while packs of it are shut; the whole of it, small, has each card\'s button when it is lifted', () => { same(b.boxFirst, 0, 'the first'); same(b.box, [true, 0, 1], 'the whole'); ok(/^INSERT /.test(b.boxLift), b.boxLift); });
        check('a battle won: what it gave waits for the talk, the fight and a moment, then one screen of it, once; the sponsor\'s news waits for it', () => { same(w.kept, [true, true, true, true], 'kept'); same([w.talking, w.fighting, w.soon, w.news, w.shown], [[0, true], 0, 0, false, 1], 'when'); same([w.won.title, w.won.says, w.won.waiting, w.won.again], ['YOU WON', ['EQUIP NOW', 'INSERT ALL 2', 'INSERT NOW'], false, 0], 'the screen'); same(w.won.line, 1, 'the buttons on one line'); same(w.won.acts.slice(-1), ['DONE'], 'done'); same(w.two[0], 2, 'both in'); same(w.worn, [true, 1], 'the ward worn'); same(w.shut, [false, false], 'shut'); });
        check('the casino\'s: over the casino, why it is not put in for you; EDIT DECK, and back to the casino', () => { same(w.cas.slice(0, 3), [true, ['A DECK WITH IT IS REFUSED UPSTAIRS'], true], 'the note'); ok(/^EDIT DECK/.test(w.cas[3][0]) && w.cas[3][1] === 'DONE' && w.cas[4], w.cas.join()); same([w.casEdit, w.casBack], [['decks', '✕ CLOSE', true], [false, true]], 'edit and back'); });
        check('NO REFUNDS\'s can: the same under its four cards and its energy, and EDIT DECK over the machine', () => { same([w.can[0].length, w.can[0].every(t => /^INSERT /.test(t))], [5, true], 'the buttons'); ok(/^EDIT DECK/.test(w.can[1][w.can[1].length - 2]), w.can[1].join()); same(w.canIn, [1, 'IN YOUR DECK'], 'in'); same([w.canEdit, w.canBack], [['decks', true], [true, false, 5]], 'edit and back'); });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
