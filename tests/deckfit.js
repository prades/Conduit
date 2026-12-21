// FIND AND FIT: searching the cards for key terms, and FITS MY DECK (js/decks.js deckFits and its helpers; js/cardsui.js cardSearchMatch, _cdFindBar, _cdFindApply; docs/INSTINCT-BATTLES.md §9.27).
// The owner, 2026-12-07: "in the deck builder or the buying all the singles, whatever. I want to make it to where you can search for key terms and find deck compatibility, make deck compatibility
// easier"; asked: a card fits when "My deck can pay for it", "It works with my cards", "Same element as my deck"; "Search box only"; "Filter only" (no badge).
//   THE RULES     the deck's element (most of its energy, else most of its tactic cards; a tie: each); paying (the listed cost in energy cards, one of the card's own element when it asks one); the
//                 pairs (a status put on and its payoff, SOAKED with POISONED, a move with CHARGE; never a card with itself); an energy card that pays for a card's ask; an equip card by its element;
//                 a card fits when it can be paid for and has a reason; an empty deck fits everything
//   THE SEARCH    every word typed, anywhere in a card's name, words, kind, rarity, element, class and type, in any case
//   THE SCREENS   (real browser, an iPad's 1024 × 768) the shop's SINGLES and the DECKS builder: the box hides what does not match as you type without redrawing the sheet (the same box stays, so the
//                 keyboard stays up), the count, ✕, FITS MY DECK against the deck in use, FITS THIS DECK against the deck open (a card in it always shown), the big view stepping through the matches
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): on the hexagon floor the CARDS sheet has no SHOP tab (the shop opens from the
// Card Shop's counter: tests/market.js), so this suite's real page opens it there (cardShopOpen) and finds REDEEM A CODE on the CARDS sheet; until then it ran on the old floor, the way back,
// for the tab. The panels are the same code.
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
async function check(name, fn) { try { await fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const sameJ = (a, b, m) => same(JSON.stringify(a), JSON.stringify(b), m);

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
async function boot(search) {
    const sb = makeBrowserSandbox({}); sb.location.search = search || ''; sb.console = Object.assign({}, console, { error: () => {} });
    const ctx = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) { /* the page's own boot check says */ } }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    // a deck made of the cards given ({ "energy:fire": 3, "tactic:fester": 1 }), owned, in use
    vm.runInContext(`globalThis.__deck = cards => { deckReset(); energyReset(); const i = deckNew('T'); for (const k in cards) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), cards[k]); else tacticAdd(deckKeyId(k), cards[k]); for (let n = 0; n < cards[k]; n++) deckAdd(i, k); } deckUse(i); return deckAt(i); };`, ctx);
    return { run: s => vm.runInContext(s, ctx), J: s => JSON.parse(vm.runInContext('JSON.stringify(' + s + ')', ctx)) };
}

// The real page, a tablet, with the decks (?instinct): the shop's SINGLES, then the DECKS builder.
const SCRIPT = `<script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = { errors: [] }, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var click = function(el){ if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  var type = function(t){ var i = $('#cardsRoot .cd-find-in'); i.value = t; i.dispatchEvent(new Event('input', { bubbles: true })); return i; };
  var shown = function(){ return $$('#cardsRoot .cd-findable').filter(function(e){ return e.style.display !== 'none'; }).map(function(e){ return e.getAttribute('data-key'); }); };
  window.addEventListener('error', function(e){ out.errors.push(String(e.message)); }); var ce = console.error; console.error = function(){ out.errors.push(Array.prototype.slice.call(arguments).join(' ')); ce.apply(console, arguments); };
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay) && typeof facilityPlayStart === 'function') facilityPlayStart(); await wait(200);
    gameState.running = true; facilityBlackoutSet(false); if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false; await wait(100); gameState.running = false;
    out.decks = decksInGame();
    shardCount = 5000; deckReset(); energyReset(); energyAdd('toxic', 3); energyAdd('fire', 1); tacticAdd('fester', 1); tacticAdd('seep', 1); tacticAdd('heavy_blow', 1);
    var i = deckNew('POISON'); deckAdd(i, 'energy:toxic'); deckAdd(i, 'energy:toxic'); deckAdd(i, 'energy:toxic'); deckAdd(i, 'tactic:fester'); deckUse(i);
    // THE SHOP's SINGLES, the tactic cards
    _cdShopTab = 'singles'; _cdShopKind = 'tactic'; _cdShopRar = 'all'; if (cardShopHere()) { cardsClose(); cardShopOpen(); } else { _cdTab = 'shop'; cardsOpen(); } await wait(150);   // (on the hexagon floor the shop is the Card Shop's counter's sheet: the CARDS sheet has no SHOP there, 2026-12-12)
    var all = shown(), inp0 = type('poison'); await wait(60);
    out.singles = { bar: !!$('#cardsRoot .cd-findbar'), all: all.length, tactics: shopSinglesKeys().filter(function(k){ return shopKind(k) === 'tactic'; }).length, poison: shown(), want: all.filter(function(k){ return cardSearchMatch(k, 'poison'); }),
      sameBox: document.contains(inp0) && $('#cardsRoot .cd-find-in') === inp0, count: $('#cardsRoot .cd-findn').textContent, fits: $('#cardsRoot .cd-fits').textContent, fitsOn: $('#cardsRoot .cd-fits').classList.contains('on') };
    type('zzzz'); await wait(30); out.none = { shown: shown().length, count: $('#cardsRoot .cd-findn').textContent };
    type('poison'); await wait(30);
    click($('#cardsRoot .cd-shop .cd-card[data-key="tactic:seep"] .cd-art')); await wait(120);
    out.big = { open: !!$('#cardsRoot .cd-bigview'), keys: _cdBig ? _cdBig.keys.slice() : null, n: ($('#cardsRoot .cd-bign') || {}).textContent };
    click($('#cardsRoot .cd-bigx')); await wait(100);
    out.kept = { q: $('#cardsRoot .cd-find-in').value, shown: shown().length };
    click($('#cardsRoot .cd-findx')); await wait(40); out.cleared = { q: $('#cardsRoot .cd-find-in').value, shown: shown().length, count: $('#cardsRoot .cd-findn').textContent };
    click($('#cardsRoot .cd-fits')); await wait(120);
    out.fit = { on: $('#cardsRoot .cd-fits').classList.contains('on'), shown: shown(), want: shopSinglesKeys().filter(function(k){ return shopKind(k) === 'tactic' && deckFits(deckAt(deckInUseIndex()), k); }), line: ($('#cardsRoot .cd-fitline') || {}).textContent };
    _cdShopKind = 'energy'; cardsRender(true); await wait(80); out.fitEnergy = shown();
    click($('#cardsRoot .cd-fits')); await wait(80); _cdShopKind = 'tactic'; cardsRender(true); await wait(80); out.fitOff = shown().length;
    // THE DECKS BUILDER, the deck open
    cardsClose(); await wait(40); _cdTab = 'decks'; _cdDeckEdit = i; cardsOpen(); await wait(150);
    var rows = shown(); type('fester'); await wait(40); out.builder = { bar: !!$('#cardsRoot .cd-findbar'), label: $('#cardsRoot .cd-fits').textContent, rows: rows, fester: shown() };
    type(''); await wait(20); click($('#cardsRoot .cd-fits')); await wait(120);
    out.builderFit = { rows: shown(), line: ($('#cardsRoot .cd-fitline') || {}).textContent };
    cardsClose(); await wait(40); cardsOpen(); await wait(100); out.reopen = { q: $('#cardsRoot .cd-find-in').value, fitsOn: $('#cardsRoot .cd-fits').classList.contains('on') };
    cardsClose();
  } catch (err) { out.err = String(err && err.stack || err); }
  var pre = document.createElement('pre'); pre.id = '__cd'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2500); });</script></body>`;
function measure(w, h, query) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=60000', '--dump-dom', require('./domstub.js').testPage('file://' + file + (query || ''))], { encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = e.stdout || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__cd">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const G = await boot('?instinct'), J = G.J;

    group('1. THE DECK\'S ELEMENT and PAYING');
    await check('the deck\'s element is that of most of its energy cards (a tie: each); with no energy, most of its tactic cards; an empty deck has none', () => {
        sameJ(J('deckElements(__deck({ "energy:fire": 3, "energy:toxic": 1, "tactic:seep": 1 }))'), ['fire'], 'three fire, one toxic');
        sameJ(J('deckElements(__deck({ "energy:fire": 2, "energy:ice": 2 })).sort()'), ['fire', 'ice'], 'a tie');
        sameJ(J('deckElements(__deck({ "tactic:seep": 1, "tactic:fester": 1, "tactic:splash": 1 }))'), ['toxic'], 'no energy: its tactic cards (two toxic, one water)');
        sameJ(J('deckElements(__deck({}))'), [], 'empty');
    });
    await check('paying: a tactic card\'s listed cost in energy cards in the deck, and one of its own element when it asks one (VIRULENCE: 2, one toxic); an energy or equip card always', () => {
        sameJ(J('(function(){ const d = __deck({ "energy:fire": 3 }); return [deckCanPay(d, "tactic:virulence"), deckCanPay(d, "tactic:seep"), deckCanPay(d, "energy:ice"), deckCanPay(d, "ember_plating")]; })()'), [false, true, true, true], 'three fire');
        sameJ(J('(function(){ const d = __deck({ "energy:fire": 1, "energy:toxic": 1 }); return [deckCanPay(d, "tactic:virulence"), deckCanPay(d, "tactic:adrenaline")]; })()'), [true, false], 'a fire and a toxic: VIRULENCE (2), not ADRENALINE (3)');
        sameJ(J('(function(){ const d = __deck({ "tactic:fester": 1 }); return [deckCanPay(d, "tactic:seep"), deckCanPay(d, "tactic:block")]; })()'), [false, true], 'no energy: a card of cost 1 cannot be paid for, BLOCK (0) can');
    });

    group('2. WORKS WITH: the game\'s own pairs');
    await check('a status put on goes with its payoff: SEEP (poison) with FESTER, LINGER and CONTAGION; INFERNO LASH (burning) with FLASHPOINT; PIERCE (slow) with SHATTER; CORRODE (shred) with FESTER; either way round', () => {
        sameJ(J('[["seep","fester"],["fester","seep"],["seep","linger"],["seep","contagion"],["inferno_lash","flashpoint"],["pierce","shatter_tc"],["corrode","fester"],["noxious_cloud","contagion"],["virulence","fester"]].map(p => deckFitPair(p[0], p[1]))'),
            [true, true, true, true, true, true, true, true, true], 'the pairs');
    });
    await check('SOAKED with POISONED (the SEEPS combo): SPLASH, RIPTIDE and TIDAL SURGE with SEEP; a move with CHARGE: STALK, SWAP, SMOKE STEP, BREAKTHROUGH', () => {
        sameJ(J('[["splash","seep"],["riptide","seep"],["tidal_surge","virulence"],["charge","stalk"],["swap","charge"],["smoke_step","charge"],["breakthrough","charge"]].map(p => deckFitPair(p[0], p[1]))'), [true, true, true, true, true, true, true], 'the pairs');
    });
    await check('what does not pair: two payoffs (FESTER and LINGER), a card with itself, cards with nothing between them (HEAVY BLOW and FOCUS, SEEP and CHARGE, MARK and FLASHPOINT: a shred is not burning)', () => {
        sameJ(J('[["fester","linger"],["fester","fester"],["seep","seep"],["heavy_blow","focus"],["seep","charge"],["mark","flashpoint"],["nope","seep"]].map(p => deckFitPair(p[0], p[1]))'), [false, false, false, false, false, false, false], 'no pair');
    });

    group('3. THE REASONS and FITS');
    await check('a card\'s reasons: SAME ELEMENT, WORKS WITH (each card of the deck it pairs with), PAYS FOR (an energy card a card of the deck asks); an equip card by its element', () => {
        const o = J(`(function(){ const d = __deck({ "energy:toxic": 3, "tactic:fester": 1, "tactic:virulence": 1, "tactic:stalk": 1 });
            return { seep: deckFitReasons(d, "tactic:seep"), charge: deckFitReasons(d, "tactic:charge"), fester: deckFitReasons(d, "tactic:fester"), toxic: deckFitReasons(d, "energy:toxic"), fire: deckFitReasons(d, "energy:fire"),
                venom: deckFitReasons(d, "venom_gland"), ember: deckFitReasons(d, "ember_plating"), aura: deckFitReasons(__deck({ "energy:fire": 2 }), "cinderbrand") }; })()`);
        sameJ(o.seep, ['SAME ELEMENT', 'WORKS WITH FESTER'], 'SEEP (toxic; FESTER pays off its poison; two cards that both poison do not pair)');
        sameJ(o.charge, ['WORKS WITH STALK'], 'CHARGE (fire, a toxic deck)'); sameJ(o.fester, ['SAME ELEMENT', 'WORKS WITH VIRULENCE'], 'FESTER, already in the deck: not with itself');
        sameJ(o.toxic, ['SAME ELEMENT', 'PAYS FOR VIRULENCE'], 'a toxic energy card'); sameJ(o.fire, [], 'a fire energy card');
        sameJ(o.venom, ['SAME ELEMENT'], 'VENOM GLAND (a toxic equip card)'); sameJ(o.ember, [], 'EMBER PLATING (fire) in a toxic deck'); sameJ(o.aura, ['SAME ELEMENT'], 'CINDERBRAND (fire) in a fire deck (KINDLING BAND, a fire Mage\'s aura, till the auras were cut, 2026-12-21)');
    });
    await check('FITS: it can be paid for and has a reason; an empty deck fits everything', () => {
        const o = J(`(function(){ const d = __deck({ "energy:fire": 2, "tactic:fester": 1 }), e = __deck({});
            return [deckFits(d, "tactic:seep"), deckFits(d, "tactic:virulence"), deckFits(d, "tactic:heavy_blow"), deckFits(d, "tactic:focus"), deckFits(d, "energy:fire"), deckFits(d, "energy:ice"), deckFits(e, "tactic:focus"), deckFits(null, "energy:ice")]; })()`);
        sameJ(o, [true, false, true, false, true, false, true, true], 'SEEP (works with FESTER), VIRULENCE (no toxic to pay), HEAVY BLOW (fire, the Brawlers\'), FOCUS (electric, nothing), fire energy, ice energy, the empty deck, no deck');
    });

    group('4. THE SEARCH');
    await check('every word typed, anywhere in a card\'s name, words, kind, rarity, element, class and type, in any case; nothing typed matches all', () => {
        sameJ(J('["tactic:seep", "tactic:heavy_blow", "tactic:contagion", "energy:toxic"].map(k => cardSearchMatch(k, "poison"))'), [true, false, true, false], 'POISON (in the words; the toxic energy card\'s words do not say it)');
        sameJ(J('["tactic:heavy_blow", "tactic:focus", "tactic:riptide"].map(k => cardSearchMatch(k, "brawler"))'), [true, false, true], 'BRAWLER (the class)');
        sameJ(J('["tactic:focus", "tactic:heavy_blow"].map(k => cardSearchMatch(k, "MAGE"))'), [true, false], 'MAGE, in capitals');
        sameJ(J('["tactic:seep", "tactic:heavy_blow"].map(k => cardSearchMatch(k, "pois"))'), [true, false], 'a word begun (the start of a word: "mage" is not in "damage", since the card face\'s words, 2026-11-17iu)');
        sameJ(J('["energy:fire", "energy:ice", "tactic:charge", "ember_plating"].map(k => cardSearchMatch(k, "fire energy"))'), [true, false, false, false], 'two words: both');
        sameJ(J('["tactic:fester", "tactic:seep"].map(k => cardSearchMatch(k, "modify"))'), [true, true], 'the type (MODIFY)');
        sameJ(J('["tactic:seep", "ember_plating", "energy:ice"].map(k => cardSearchMatch(k, "  "))'), [true, true, true], 'nothing typed');
        sameJ(J('["tactic:seep", "nope"].map(k => cardSearchMatch(k, "seep"))'), [true, false], 'no such card');
    });

    group('5. THE SCREENS (real browser)');
    const S = measure(1024, 768, '?instinct');
    if (S === null) console.log('  (no Chromium here: skipped)');
    else {
        await check('the probe ran (an iPad\'s 1024 × 768, ?instinct): no page error, the decks on', () => { ok(S, 'the probe produced nothing'); same(S.err, undefined, 'the probe threw'); sameJ(S.errors, [], 'page errors'); same(S.decks, true, 'the decks'); });
        if (S && !S.err) {
            await check('SINGLES: the box and FITS MY DECK over every tactic card; typing hides what does not match without redrawing (the same box stays: the keyboard stays up), and says how many', () => {
                same(S.singles.bar, true, 'the bar'); same(S.singles.all, S.singles.tactics, 'every tactic card shown'); sameJ(S.singles.poison, S.singles.want, 'what POISON shows'); ok(S.singles.poison.length >= 3 && S.singles.poison.length < S.singles.all, 'some, not all: ' + S.singles.poison.length);
                same(S.singles.sameBox, true, 'the box redrawn as typed'); same(S.singles.count, S.singles.poison.length + ' OF ' + S.singles.all + ' MATCH', 'the count'); same(S.singles.fits, 'FITS MY DECK', 'the button'); same(S.singles.fitsOn, false, 'off at first');
                sameJ(S.none, { shown: 0, count: 'NONE MATCH' }, 'nothing matches');
            });
            await check('the big view steps through the matches alone; back, the search is still there; ✕ empties it and every card shows', () => {
                same(S.big.open, true, 'the big view'); sameJ(S.big.keys, S.singles.want, 'its cards'); same(S.big.n, (S.singles.want.indexOf('tactic:seep') + 1) + ' / ' + S.singles.want.length, 'where it is');
                sameJ(S.kept, { q: 'poison', shown: S.singles.want.length }, 'back from the big view'); sameJ(S.cleared, { q: '', shown: S.singles.all, count: S.singles.all + ' CARDS' }, 'emptied');
            });
            await check('FITS MY DECK (the deck in use: three toxic energy and FESTER) shows only the cards that fit it, and says what it compared with; the energy cards too; off, all again', () => {
                same(S.fit.on, true, 'on'); sameJ(S.fit.shown, S.fit.want, 'the cards shown'); ok(S.fit.shown.indexOf('tactic:seep') >= 0 && S.fit.shown.indexOf('tactic:focus') < 0 && S.fit.shown.length < S.singles.all, 'SEEP in, FOCUS out: ' + S.fit.shown);
                same(S.fit.line, 'YOUR DECK IN USE, POISON · ITS ELEMENT TOXIC · SHOWN: CARDS IT CAN PAY FOR THAT SHARE ITS ELEMENT OR WORK WITH ITS CARDS', 'the line');
                sameJ(S.fitEnergy, ['energy:toxic'], 'the energy cards that fit'); same(S.fitOff, S.singles.all, 'off');
            });
            await check('THE DECKS BUILDER: the box (FESTER finds FESTER alone) and FITS THIS DECK, which keeps the cards in the deck and shows the others that fit', () => {
                same(S.builder.bar, true, 'the bar'); same(S.builder.label, 'FITS THIS DECK', 'the button'); sameJ(S.builder.fester, ['tactic:fester'], 'FESTER');
                ok(S.builder.rows.indexOf('tactic:heavy_blow') >= 0, 'HEAVY BLOW listed at first: ' + S.builder.rows);
                sameJ(S.builderFit.rows.slice().sort(), ['energy:toxic', 'tactic:fester', 'tactic:seep'], 'with FITS THIS DECK (toxic and FESTER in it; SEEP fits; fire energy and HEAVY BLOW do not)');
                same(S.builderFit.line, 'THIS DECK · ITS ELEMENT TOXIC · SHOWN: CARDS IT CAN PAY FOR THAT SHARE ITS ELEMENT OR WORK WITH ITS CARDS', 'the line');
            });
            await check('opened again: the search is empty, the button kept', () => { sameJ(S.reopen, { q: '', fitsOn: true }, 'opened again'); });
        }
    }

    console.log(failures ? `\n${failures} failing` : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
