// THE CARD SHOP, STAGE 2: SHARDS ONLY, SINGLES, SELLING, THE BOX, THE COUNTER (js/cards.js EQUIP_MARKET and shop*, equipPackOpen's duplicates, equipCreditsTick; js/cardsui.js _cdShopBody, cardShopOpen;
// js/stations.js STATION_KINDS.card_shop; js/facilitygrow.js hexFloorApply; docs/CARD-SHOP.md §2a and "Stage 2 answered").
// The owner, 2026-12-06: "Draft it, no credits just shards"; "Sell for less" (buying keeps the market's values, now in shards, and a sale pays a share: 6% since 2026-12-29, the owner's yes; it was 10%); "Build it" (the box six for
// five, duplicates kept as cards, the rotating shelf gone, the counter's PACKS, SINGLES and SELL); old credits paid out as shards one for one; the shop on the hexagon floor only, the CARDS sheet keeping its SHOP
// tab without it. Until this stage this file held THE MARKET (◇ credits from a pack's duplicates, a rotating shelf of six): superseded, kept in git's history.
//   THE NUMBERS   90 / 150 / 250 / 350 / 500 / 650 by rarity, an energy card 90, a tactic card by its rarity, a sale 6%, a box six packs for five
//   DUPLICATES    an equip card you hold this run cannot be held twice: it pays its sale value in shards; energy and tactic cards are counted, so kept
//   SINGLES       every card on sale; one bought costs its value in shards and is yours (an equip card kept for good and found; one more energy or tactic card); what cannot be bought
//   SELLING       6% of its value; the card leaves you (an equip card off the collection, the hand, the found, whoever wore it); a card in a deck must be taken out first
//   THE BOX       six packs of one set for five's price, opened one after another
//   OLD CREDITS   a save holding credits pays them out as shards one for one, once, with a line; anything odd is read past
//   THE SCREENS   (real browser) on ?hexfloor the counter is a station that opens THE CARD SHOP (PACKS, SINGLES, SELL), buying and selling in two taps, the box's six reveals, and the CARDS sheet without a
//                 SHOP tab (REDEEM A CODE on its collection); without it the CARDS sheet still sells packs under its SHOP tab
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
async function boot(search, store) {
    const errs = [], sb = makeBrowserSandbox(store || {}); sb.location.search = (search || '') + ((search || '') ? '&' : '?') + 'oldsewers';   /* (THE OLD SEWERS' purification gates checks here: since 2026-12-07 what it opened is open from the start, tests/underground.js; the gate is held here with the suites' switch, js/facilitymap.js OLD_SEWERS_ON) */
    sb.console = Object.assign({}, console, { error: (...a) => { if (!/the cards screen could not open/.test(String(a[0]))) errs.push(a.map(String).join(' ')); } });
    const ctx = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) { /* the page's own boot check says */ } } try { vm.runInContext(FOE, ctx); } catch (e) {} try { vm.runInContext('for (const k in CARD_RATING_START) delete CARD_RATING_START[k]', context); } catch (e) {}   // (every card from 1000 here: the tested starts are tests/cardranks.js)
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    vm.runInContext(`gameState.running = true; facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;
        globalThis.__fresh = n => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; respawnQueue.length = 0; selectedUnits.clear(); floatingTexts.length = 0; shardCount = 5000;
            for (let i = 0; i < n; i++) recruitFollower(); for (const f of followers) { f.returningToCrystal = false; f.spawnProtection = 1e9; } partyTick(); return followers.slice(); };
        globalThis.__mk = (el, role) => { spawnFollowerAtCrystal(el, role); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; f.role = role; return f; };
        globalThis.__lv = (f, L) => { f.level = L; f.xp = xpForLevel(L); _applyFollowerLevel(f, true); return f; };
        globalThis.__prep = (el, role, L) => { const f = __mk(el, role || 'brawler'); delete f.evolved; f.perk = null; f.combatTrait = null; f.naturalTrait = null; return __lv(f, L || 12); };
        // a pack that deals the cards given (the roll is staged; the opening, the price and the duplicates are the game's)
        globalThis.__deal = ids => { const orig = equipPackRoll, size = EQUIP_PACK.size; equipPackRoll = () => ids.slice(); EQUIP_PACK.size = ids.length; try { return equipPackOpen(); } finally { equipPackRoll = orig; EQUIP_PACK.size = size; } };
        globalThis.__clean = () => { __fresh(0); equipReset(); equipOwnedSet().clear(); equipWriteOwned(); shardCount = 5000; };`, ctx);
    return { ctx, errs, run: s => vm.runInContext(s, ctx), J: s => JSON.parse(vm.runInContext('JSON.stringify(' + s + ')', ctx)) };
}

// The real page, a tablet. On ?hexfloor: the counter's station, the shop opened from it (E), each panel, a single bought and a card sold in two taps, a card in a deck refused, the box's six reveals, the CARDS
// sheet without SHOP. Without ?hexfloor: the CARDS sheet's SHOP with its three panels. (The game is held still before the prices are paid, so no shard is earned between a tap and its reading.)
const SCRIPT = `<script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = { errors: [] }, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var click = function(el){ if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  window.addEventListener('error', function(e){ out.errors.push(String(e.message)); }); var ce = console.error; console.error = function(){ out.errors.push(Array.prototype.slice.call(arguments).join(' ')); ce.apply(console, arguments); };
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay) && typeof facilityPlayStart === 'function') facilityPlayStart(); await wait(200);
    gameState.running = true; facilityBlackoutSet(false); if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false; await wait(100);
    gameState.running = false;
    var tabs = function(){ return $$('#cardsRoot .cd-tab .cd-tl').map(function(e){ return e.textContent; }).join('|'); }, secs = function(){ return $$('#cardsRoot .cd-sec').map(function(e){ return e.childNodes[0].textContent; }); };
    var slab = function(key){ return $('#cardsRoot .cd-shop .cd-card[data-key="' + key + '"]'); }, btn = function(key){ var s = slab(key); return s && s.querySelector('.cd-btn'); };
    var read = function(key){ var b = btn(key); return b ? { label: b.querySelector('.cd-bl').textContent, sub: (b.querySelector('.cd-bs') || {}).textContent, off: b.disabled, line: (slab(key).querySelector('.cd-shopline') || {}).textContent } : null; };
    out.hex = typeof HEX_FLOOR_ON !== 'undefined' && !!HEX_FLOOR_ON;
    shardCount = 3000; equipHand = []; equipFound = []; equipOwnedSet().clear(); equipWriteOwned(); energyReset(); energyAdd('fire', 2); deckReset(); deckEnsure();
    if (out.hex) {
      var st = (_fp.stations || []).find(function(s){ return s.id === 'st_card_shop'; }); out.station = st ? { kind: st.kind, prop: st.prop } : null;
      var g = facilityApproachTile(st.bb, STATION_RANGE - 0.3); player.x = player.targetX = player.visualX = g[0]; player.y = player.targetY = player.visualY = g[1]; player.fpPath = null; facilityStationTick();
      out.near = _fp.stationNear && _fp.stationNear.id; out.can = stationCan(st);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' })); await wait(200);
      out.opened = { shop: cardShopIsOpen(), title: ($('#cardsRoot .cd-title') || {}).textContent, tabs: tabs(), secs: secs(), packBtns: $$('#cardsRoot .cd-pack > .cd-btn .cd-bl').map(function(e){ return e.textContent; }), redeem: !!$('#cardsRoot .cd-redeem') };
      // SINGLES: every card on sale, the filters, a single bought in two taps
      click($('#cardsRoot .cd-tab[data-shop="singles"]')); await wait(120); out.first = ($('#cardsRoot .cd-shopbar .cd-view.on') || {}).textContent; click($('#cardsRoot .cd-shopbar [data-kind="equip"]')); await wait(80);
      out.singles = { kinds: $$('#cardsRoot .cd-shopbar .cd-view').map(function(b){ return b.textContent; }), cards: $$('#cardsRoot .cd-shop .cd-card').length, keys: shopSinglesKeys().filter(function(k){ return shopKind(k) === 'equip'; }).length, ember: read('ember_plating') };
      var s0 = shardCount; click(btn('ember_plating')); await wait(80); out.armed = { spent: s0 - shardCount, label: read('ember_plating').label };
      click(btn('ember_plating')); await wait(120); out.bought = { spent: s0 - shardCount, owns: equipOwns('ember_plating'), found: equipIsFound('ember_plating'), after: read('ember_plating') };
      click($('#cardsRoot .cd-shopbar [data-kind="energy"]')); await wait(100); var e0 = energyCount('ice'), s1 = shardCount; click(btn('energy:ice')); await wait(60); click(btn('energy:ice')); await wait(100);
      out.energyBought = { spent: s1 - shardCount, more: energyCount('ice') - e0, cards: $$('#cardsRoot .cd-shop .cd-card').length };
      // SELL: the card just bought sells for 9 in two taps; a tactic card all in a deck says to take it out first
      click($('#cardsRoot .cd-tab[data-shop="sell"]')); await wait(120); click($('#cardsRoot .cd-shopbar [data-kind="equip"]')); await wait(80);
      out.sellRead = read('ember_plating'); var s2 = shardCount; click(btn('ember_plating')); await wait(60); click(btn('ember_plating')); await wait(120);
      out.sold = { got: shardCount - s2, owns: equipOwns('ember_plating'), found: equipIsFound('ember_plating'), shown: !!slab('ember_plating') };
      click($('#cardsRoot .cd-shopbar [data-kind="tactic"]')); await wait(100); out.blockRead = read('tactic:heavy_blow'); var b0 = tacticOwned('heavy_blow'); click(btn('tactic:heavy_blow')); await wait(60); click(btn('tactic:heavy_blow')); await wait(60); out.blockKept = tacticOwned('heavy_blow') === b0;   /* (HEAVY BLOW, all three of the RUSH starter's in its deck: the tests' game has RUSH since 2026-12-19; it was RALLY, and BLOCK before 2026-12-11) */
      // THE BIG VIEW (CARD-SHOP.md §4, 2b; the owner, 2026-12-06: "a big view where you can look at the cards one by one"; BROWSE merged into SINGLES, 2026-12-21: "Merge into SINGLES"): a tap on a
      // card in SINGLES opens it big, ◀ ▶ step (and wrap round), ✕ BACK shuts it; its BUY takes the same two taps
      var big = function(){ var v = $('#cardsRoot .cd-bigview'); if (!v) return null; var bb = v.querySelector('.cd-bigbtn'); return { n: v.querySelector('.cd-bign').textContent, mode: v.querySelector('.cd-bigmode').textContent, name: v.querySelector('.cd-bigname').textContent, kind: v.querySelector('.cd-bigkind').textContent, text: (v.querySelector('.cd-bigcard') || {}).textContent || '', pane: (v.querySelector('.ci-pane') || {}).textContent || '',
        hold: v.querySelector('.cd-bighold').textContent, btn: bb ? bb.querySelector('.cd-bl').textContent + (bb.disabled ? ' OFF' : '') : null, price: (v.querySelector('.cd-bigprice') || {}).textContent || null }; };
      click($('#cardsRoot .cd-tab[data-shop="singles"]')); await wait(120); click($('#cardsRoot .cd-shopbar [data-kind="equip"]')); await wait(80);
      var bk = shopSinglesKeys().filter(function(k){ return shopKind(k) === 'equip'; }); out.browse = { tabs: tabs(), secs: secs(), cards: $$('#cardsRoot .cd-shop .cd-card').length, keys: bk.length, prices: $$('#cardsRoot .cd-shop .cd-btn').length, first: bk[0], firstName: shopCard(bk[0]).name, firstText: shopCard(bk[0]).text, firstValue: shopValue(bk[0]), lastName: shopCard(bk[bk.length - 1]).name };
      click($('#cardsRoot .cd-shop .cd-card .cd-art')); await wait(100); out.browse.open = big();
      click($('#cardsRoot .cd-bigarrow.next')); await wait(80); out.browse.next = big().n; click($('#cardsRoot .cd-bigarrow.prev')); await wait(60); click($('#cardsRoot .cd-bigarrow.prev')); await wait(80); out.browse.wrap = [big().n, big().name];
      click($('#cardsRoot .cd-bigx')); await wait(80); out.browse.shut = big();
      click($('#cardsRoot .cd-tab[data-shop="singles"]')); await wait(120); click($('#cardsRoot .cd-shopbar [data-kind="equip"]')); await wait(80); click(slab('frost_lining').querySelector('.cd-art')); await wait(100); out.bigBuy = { open: big() };
      var s3 = shardCount; click($('#cardsRoot .cd-bigbtn')); await wait(80); out.bigBuy.armed = big().btn; click($('#cardsRoot .cd-bigbtn')); await wait(120); out.bigBuy.after = big(); out.bigBuy.spent = s3 - shardCount; out.bigBuy.owns = equipOwns('frost_lining'); click($('#cardsRoot .cd-bigx')); await wait(60);
      // THE BOX: six reveals one after another, ◆500 in all (less what its duplicates paid back)
      click($('#cardsRoot .cd-tab[data-shop="packs"]')); await wait(100); shardCount = 2000; cardsRender(true); await wait(60);
      var _box0 = shopBoxOpen; shopBoxOpen = function(p, sd){ var r = _box0(p, sd); out.boxPaid = r ? r.reduce(function(n, d){ return n + (d.paid || 0); }, 0) : null; return r; };   /* (what the six packs' duplicates paid back, to check the spend exactly) */ var bb = function(){ return $('#cardsRoot .cd-boxbtn'); }; out.boxBtn = bb().querySelector('.cd-bl').textContent; click(bb()); await wait(60); click(bb()); await wait(150);
      out.box = { titles: [], gos: [] };
      for (var i = 0; i < 8 && $('#cardsRoot .cr-overlay'); i++) { out.box.titles.push($('#cardsRoot .cr-title').textContent); out.box.gos.push($('#cardsRoot .cr-go').textContent); click($('#cardsRoot .cr-go')); await wait(80); }
      out.box.after = { overlay: !!$('#cardsRoot .cr-overlay'), open: cardShopIsOpen(), spent: 2000 - shardCount };
      // THE CARDS SHEET on the hexagon floor: no SHOP; REDEEM A CODE on its collection
      cardsClose(); await wait(40); cardsOpen(); await wait(150); out.sheet = { tabs: tabs(), secs: secs(), redeem: !!$('#cardsRoot .cd-redeem') };
      cardsClose(); await wait(40); cardsOpenShop(); await wait(100); out.shardTap = { open: cardsPanelOpen, shop: cardShopIsOpen(), tab: _cdTab }; cardsClose();
    } else {
      cardsOpen(); await wait(150); out.sheet = { tabs: tabs() }; click($$('#cardsRoot .cd-tab').filter(function(b){ return b.textContent.indexOf('SHOP') === 0; })[0]); await wait(120);
      out.shopTab = { secs: secs(), sub: $$('#cardsRoot .cd-shoptabs .cd-view').map(function(b){ return b.textContent; }).join('|'), packBtns: $$('#cardsRoot .cd-pack > .cd-btn .cd-bl').map(function(e){ return e.textContent; }), header: $$('#cardsRoot .cd-cr').length };
      var s3 = shardCount; click($('#cardsRoot .cd-pack > .cd-btn')); await wait(60); click($('#cardsRoot .cd-pack > .cd-btn')); await wait(150); out.packSpent = s3 - shardCount; out.reveal = !!$('#cardsRoot .cr-overlay');
      click($('#cardsRoot .cr-go')); await wait(80); click($('#cardsRoot .cd-shoptabs [data-shop="singles"]')); await wait(150); out.singlesHere = $$('#cardsRoot .cd-shop .cd-card').length;
      out.station = (_fp && _fp.stations || []).some(function(s){ return s.kind === 'card_shop'; });
    }
  } catch (err) { out.err = String(err && err.stack || err); }
  var pre = document.createElement('pre'); pre.id = '__cd'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2500); });</script></body>`;
function measure(w, h, query) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + (query || '')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 180000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__cd">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const G = await boot('', {}), run = G.run, J = G.J;

    group('1. THE NUMBERS: shards only');
    await check('no credits and no shelf are left in the game; a card is worth 90 / 150 / 250 / 350 / 500 / 650 shards by rarity, an energy card 90, a tactic card its rarity\'s (BLOCK Unrefined 90, HEAVY BLOW Refined 150); a sale pays 6% (5 to 39); a box is six packs for five', () => {
        same(J('[typeof equipCredits, typeof equipShelf, typeof equipShelfDeal, typeof equipMarketBuy, typeof equipCreditsText, typeof EQUIP_MARKET.share, typeof EQUIP_MARKET.shelf]').join(), 'undefined,undefined,undefined,undefined,undefined,undefined,undefined', 'something of the market is left');
        sameJ(J('EQUIP_MARKET.values'), { unrefined: 90, refined: 150, precision: 250, prototype: 350, lustrous: 500, crystalline: 650 }, 'the values'); same(J('EQUIP_MARKET.energy'), 90, 'an energy card'); same(J('EQUIP_MARKET.sell'), 0.06, 'the share a sale pays'); sameJ(J('EQUIP_MARKET.box'), { packs: 6, pays: 5 }, 'the box');
        sameJ(J('["ember_plating", "furnace_heart", "cinderbrand", "speed_trial", "energy:fire", "tactic:block", "tactic:heavy_blow", "nope", "energy:none", "tactic:shuffle"].map(shopValue)'), [90, 150, 250, 650, 90, 90, 150, 0, 0, 0], 'the values of each kind (SPEED TRIAL the Crystalline one: IMPACT TEST was cut, 2026-12-21)');
        sameJ(J('["ember_plating", "furnace_heart", "cinderbrand", "speed_trial", "energy:fire", "tactic:heavy_blow"].map(shopSellPrice)'), [5, 9, 15, 39, 5, 9], 'what a sale pays');
        sameJ(J('[shopBoxPrice(EQUIP_PACK), shopBoxPrice(EQUIP_PACK2)]'), [500, 750], 'the boxes\' prices');
    });

    group('2. DUPLICATES: kept as cards where they can be; an equip card held twice pays its sale value in shards');
    await check('a pack\'s equip card already in the hand or found this run is not found again and pays 6% of its value in shards (5 + 9 + 15); a card new to you pays nothing and is found; the pack still costs ◆100', () => {
        const o = J(`(function(){ __clean(); shardCount = 1000; equipOwnedSet().add('ember_plating'); equipHandAdd('ember_plating'); equipFound = ['furnace_heart', 'cinderbrand'];
            __deal(['ember_plating', 'furnace_heart', 'cinderbrand', 'venom_gland']); return { shards: shardCount, found: equipFound.slice(), last: { dupes: equipPackLast.dupes, fresh: equipPackLast.fresh, paid: equipPackLast.paid } }; })()`);
        same(o.shards, 1000 - 100 + 5 + 9 + 15, 'the shards after'); sameJ(o.found, ['furnace_heart', 'cinderbrand', 'venom_gland'], 'what was found (only the new card)'); sameJ(o.last.dupes, ['ember_plating', 'furnace_heart', 'cinderbrand'], 'the duplicates'); sameJ(o.last.fresh, ['venom_gland'], 'the new card'); same(o.last.paid, 29, "the pack's duplicates' shards");
    });
    await check('energy and tactic cards are counted, so a pack\'s are always kept: the same pack twice owns its tactic cards twice and its energy cards are added each time', () => {
        const o = J(`(function(){ __clean(); deckReset(); let seed = 0; for (let s = 1; s <= 400 && !seed; s++) { const ids = equipPackRoll(s, EQUIP_PACK); if (ids && ids.some(equipPackIsTactic)) seed = s; }
            const t = equipPackRoll(seed, EQUIP_PACK).filter(equipPackIsTactic).map(deckKeyId), b = t.map(tacticOwned), e0 = energyTotal(); equipPackOpen(seed); equipPackOpen(seed);
            return { more: t.map((id, i) => tacticOwned(id) - b[i]), energy: energyTotal() - e0, tacticDupes: equipPackLast.dupes.filter(equipPackIsTactic).length }; })()`);
        ok(o.more.length >= 1 && o.more.every(n => n === 2), 'each tactic card owned twice: ' + o.more); same(o.energy, 8, 'the energy cards of two packs'); same(o.tacticDupes, 0, 'a tactic card counted as a duplicate');
    });

    group('3. SINGLES: every card on sale, at its value in shards');
    await check('on sale: every real equip card (BLOOM\'s once its module has run; never a test card or a cut one, nor a Player card while they are out for now, 2026-12-21), every tactic card (BLOCK and the chance cards, never SHUFFLE) and an energy card of each element found; the cheapest first', () => {
        const o = J(`(function(){ __clean(); const k = shopSinglesKeys(); return { n: k.length, eq: k.filter(x => shopKind(x) === 'equip').length, real: Object.values(EQUIP_CARDS).filter(c => equipBloomReady(c) && c.kind !== 'player').length, t: k.filter(x => shopKind(x) === 'tactic').length, tids: tacticIds().filter(x => !tacticBanned(x) && !tacticD8(x) && tacticFound(x)).length, starters: tacticIds().filter(tacticD8).filter(x => k.indexOf('tactic:' + x) >= 0).length, e: k.filter(x => shopKind(x) === 'energy').map(deckKeyId), found: energyPackPool(),
            cut: EQUIP_CUT.some(id => k.indexOf(id) >= 0), shuffle: k.indexOf('tactic:shuffle') >= 0, first: equipCard(k[0]).rarity, crystal: k.indexOf('speed_trial') >= 0, player: k.filter(x => equipCard(x) && equipCard(x).kind === 'player').length, twice: new Set(k).size === k.length }; })()`);
        same(o.eq, o.real, 'the equip cards on sale'); same(o.t, o.tids, 'the tactic cards on sale (never a banned one: the casino sells those, 2026-12-19; nor one of DOUBLE EIGHT\'s eleven, 2026-12-26: its own pack sells them)'); same(o.starters, 0, 'a DOUBLE EIGHT card on sale'); sameJ(o.e, o.found, 'the energy cards on sale'); same(o.cut, false, 'a cut card'); same(o.shuffle, false, 'SHUFFLE'); same(o.first, 'unrefined', 'the first on sale'); same(o.crystal, true, 'a Crystalline card (no pack deals it, the shop sells it)'); same(o.player, 0, 'a Player card (out for now, 2026-12-21)'); same(o.twice, true, 'a card twice');
        const T = (async () => (await boot('?cards', {})).J('shopSinglesKeys().filter(k => shopKind(k) === "equip" && equipCard(k).test).length'))();
        return T.then(n => same(n, 0, 'a test card on sale (?cards)'));
    });
    await check('a single bought costs its value in shards and adds the card: an equip card new to you is kept for good (written) and found, worn at once; an energy card is one more in the stock; a tactic card one more owned', async () => {
        const store = {}, B = await boot('', store);
        const o = B.J(`(function(){ __clean(); const f = __prep('fire', 'brawler'); const out = {}; let s = shardCount;
            out.equip = [shopBuy('cinderbrand'), s - shardCount, equipOwns('cinderbrand'), equipIsFound('cinderbrand'), JSON.parse(localStorage.getItem(EQUIP.key)).owned.indexOf('cinderbrand') >= 0, equipPut(f, 0, 'cinderbrand'), equipHand.length];
            s = shardCount; const e0 = energyCount('fire'); out.energy = [shopBuy('energy:fire'), s - shardCount, energyCount('fire') - e0];
            s = shardCount; const t0 = tacticOwned('heavy_blow'); out.tactic = [shopBuy('tactic:heavy_blow'), s - shardCount, tacticOwned('heavy_blow') - t0];
            s = shardCount; out.crystal = [shopBuy('speed_trial'), s - shardCount, equipOwns('speed_trial')]; return out; })()`);
        sameJ(o.equip, [true, 250, true, true, true, true, 0], 'an equip card (Precision): bought, ◆250, kept for good, found, written, worn, the hand untouched');
        sameJ(o.energy, [true, 90, 1], 'an energy card: ◆90, one more'); sameJ(o.tactic, [true, 150, 1], 'a tactic card (Refined): ◆150, one more'); sameJ(o.crystal, [true, 650, true], 'a Crystalline card: ◆650');
    });
    await check('what cannot be bought: short of the price (it says how short, nothing is spent), an equip card you hold this run (in the hand or found), one you own for good but did not bring is found for the run, Series 2\'s before the purification, a test card, no card at all', async () => {
        const o = J(`(function(){ __clean(); const out = {}; shardCount = 89; out.short = [shopBuyWhyNot('ember_plating'), shopBuy('ember_plating'), shardCount, shopBuyWhyNot('tactic:block'), shopBuyWhyNot('energy:fire')];
            shardCount = 5000; equipFound = ['frost_lining']; equipOwnedSet().add('venom_gland'); equipHandAdd('venom_gland'); out.have = [shopBuyWhyNot('frost_lining'), shopBuyWhyNot('venom_gland')];
            equipOwnedSet().add('flux_cell'); out.ownedNotBrought = [shopBuyWhyNot('flux_cell'), shopBuy('flux_cell'), equipIsFound('flux_cell'), 5000 - shardCount];
            const s2 = Object.values(EQUIP_CARDS).find(c => c.pack === 'series2' && equipBloomReady(c)).id; out.locked = [shopBuyWhyNot(s2), shopBuy(s2)];
            out.none = [shopBuyWhyNot('nope'), shopBuyWhyNot('energy:none'), shopBuyWhyNot('tactic:shuffle'), shopBuyWhyNot('test_fire')]; return out; })()`);
        sameJ(o.short, ['NEED ◆1 MORE', false, 89, 'NEED ◆1 MORE', 'NEED ◆1 MORE'], 'short of the price'); sameJ(o.have, ['YOU HAVE IT', 'YOU HAVE IT'], 'an equip card held this run');
        sameJ(o.ownedNotBrought, [null, true, true, 90], 'an equip card kept for good but not brought: found for the run, at its price'); sameJ(o.locked, ['UNLOCKS AFTER THE PURIFICATION', false], 'Series 2 before the purification');
        sameJ(o.none, ['NO SUCH CARD', 'NO SUCH CARD', 'NO SUCH CARD', 'NO SUCH CARD'], 'no card (a test card: only with ?cards, and never for sale)');
    });

    group('4. SELLING: 6% of its value; a card in a deck must be taken out first');
    await check('no box pays for itself: every pack of the shop, bought by the box and every card in it sold, brings back less than it cost, with a company\'s highest discount too (the owner, 2026-12-29: 6%, not 10%)', () => {
        const o = J(`(() => { const P = SHOP_MAKERS.concat(EQUIP_PACK, EQUIP_PACK3), out = []; for (const p of P) { let got = 0, cost = 0; for (let r = 0; r < 6; r++) { equipReset(); deckReset(); energyReset(); repReset(); if (p.maker && repIs(p.maker)) _repOf(p.maker).l = REP.levels; shardCount = 5000; for (let k = 0; k < 6; k++) { const c = shopBoxPrice(p); if (!shopBoxOpen(p, 1000 * r + 7 * k + 1)) break; cost += c; for (const key of shopSellKeys()) while (shopSell(key)); } got += shardCount - 5000; } out.push([p.id, cost, Math.round(got / 36)]); } equipReset(); deckReset(); energyReset(); repReset(); return out; })()`);
        ok(o.length >= 9 && o.every(q => q[1] > 0), 'the packs bought: ' + JSON.stringify(o)); if (process.env.SHOW) console.log(JSON.stringify(o)); const bad = o.filter(q => !(q[2] < 0)); ok(!bad.length, 'ahead a box, by pack: ' + JSON.stringify(bad)); });
    await check('an equip card sells for 6% (◆15 for a Precision): it leaves the collection (written), the hand and the cards found, and comes off whoever wore it; nothing to sell says so', () => {
        const o = J(`(function(){ __clean(); const f = __prep('fire', 'brawler'); equipOwnedSet().add('cinderbrand'); equipWriteOwned(); equipHandAdd('cinderbrand'); equipPut(f, 0, 'cinderbrand'); const s = shardCount;
            const out = { why: shopSellWhyNot('cinderbrand'), sold: shopSell('cinderbrand'), got: shardCount - s, owns: equipOwns('cinderbrand'), hand: equipInHand('cinderbrand'), written: JSON.parse(localStorage.getItem(EQUIP.key)).owned.indexOf('cinderbrand') >= 0, worn: equipSlots(f)[0] };
            equipFound = ['frost_lining']; const s2 = shardCount; out.found = [shopSell('frost_lining'), shardCount - s2, equipIsFound('frost_lining')]; out.none = [shopSellWhyNot('frost_lining'), shopSell('frost_lining'), shopSellWhyNot('nope')]; out.keys = shopSellKeys().filter(k => shopKind(k) === 'equip').length; return out; })()`);
        same(o.why, null, 'why not'); same(o.sold, true, 'sold'); same(o.got, 15, 'the shards it paid'); same(o.owns, false, 'still in the collection'); same(o.hand, false, 'still in the hand'); same(o.written, false, 'still written'); same(o.worn, null, 'still worn');
        sameJ(o.found, [true, 5, false], 'a card found this run'); sameJ(o.none, ['YOU HAVE NONE', false, 'NO SUCH CARD'], 'nothing to sell'); same(o.keys, 0, 'equip cards left to sell');
    });
    await check('an energy card sells for ◆5 and a tactic card for its share (one fewer); a card in one of your decks cannot be sold until taken out ("IN A DECK · TAKE IT OUT FIRST"), only the copies no deck holds; taken out, it sells', () => {
        const o = J(`(function(){ __clean(); deckReset(); deckSaveApply(null);   /* (the old starter: one HEAVY BLOW, as this check counts) */ energyAdd('ice', 2); const out = {}; let s = shardCount; out.energy = [shopSell('energy:ice'), shardCount - s, energyCount('ice')];
            const i = deckNew('T'); tacticAdd('focus', 1 - tacticOwned('focus')); deckAdd(i, 'tactic:focus'); out.inDeck = [shopInDecks('tactic:focus'), shopSellable('tactic:focus'), shopSellWhyNot('tactic:focus'), shopSell('tactic:focus'), tacticOwned('focus')];
            deckRemove(i, 'tactic:focus'); s = shardCount; out.out = [shopSellWhyNot('tactic:focus'), shopSell('tactic:focus'), shardCount - s === shopSellPrice('tactic:focus'), tacticOwned('focus')];
            tacticAdd('heavy_blow', 1); const j = deckNew('U'); deckAdd(j, 'tactic:heavy_blow'); out.tactic = [tacticOwned('heavy_blow'), shopSellable('tactic:heavy_blow')]; s = shardCount; out.tsold = [shopSell('tactic:heavy_blow'), shardCount - s, tacticOwned('heavy_blow'), shopSellWhyNot('tactic:heavy_blow')];
            return out; })()`);
        sameJ(o.energy, [true, 5, 1], 'an energy card sold'); sameJ(o.inDeck, [1, 0, 'IN A DECK · TAKE IT OUT FIRST', false, 1], 'its last copy in a deck'); sameJ(o.out, [null, true, true, 0], 'taken out, sold');
        sameJ(o.tactic, [2, 1], 'two owned, one in a deck'); sameJ(o.tsold, [true, 9, 1, 'IN A DECK · TAKE IT OUT FIRST'], 'the copy no deck holds sold, the other kept');
    });
    await check('with ?cards=all (every card owned for the look of it) nothing is sold', async () => {
        const T = await boot('?cards=all', {}); same(T.J('shopSellWhyNot("ember_plating")'), 'NOT WITH ?cards=all', 'why not'); same(T.J('shopSell("ember_plating")'), false, 'sold');
    });

    group('5. THE BOOSTER BOX: six packs for five\'s price');
    await check('a Pack 1 box costs ◆500 and opens six packs one after another (each 8 cards, each its own deal), their duplicates paying back as a pack\'s do; Series 2\'s box waits for the purification; short of it nothing is spent', () => {
        const o = J(`(function(){ __clean(); shardCount = 499; const out = { short: [shopBoxWhyNot(EQUIP_PACK), shopBoxOpen(EQUIP_PACK, 3), shardCount] }; shardCount = 2000; const e0 = energyTotal();
            const got = shopBoxOpen(EQUIP_PACK, 3); out.got = [got.length, got.every(L => L.pack === 'pack1' && L.ids.length === 4 && L.energy.length === 4), got.reduce((n, L) => n + L.paid, 0), 2000 - shardCount, energyTotal() - e0, equipPackLast === got[5]];
            out.s2 = [shopBoxWhyNot(EQUIP_PACK2), shopBoxOpen(EQUIP_PACK2)]; out.texts = floatingTexts.filter(t => /PACK OPENED/.test(t.text)).length; return out; })()`);
        sameJ(o.short, ['NEED ◆1 MORE', null, 499], 'short of the price'); same(o.got[0], 6, 'packs opened'); same(o.got[1], true, 'each a Pack 1 of 4 cards and 4 energy'); same(o.got[3], 500 - o.got[2], 'the box cost ◆500, less its duplicates\' shards');
        same(o.got[4], 24, 'the energy cards'); same(o.got[5], true, 'the last pack is the sixth'); sameJ(o.s2, ['UNLOCKS AFTER THE PURIFICATION', null], "Series 2's box"); same(o.texts, 0, 'a line for each of its packs (the box says it once)');
    });

    group('6. OLD CREDITS: paid out as shards one for one, once');
    await check('a save holding ◇225 credits pays ◆225 on the first tick of play, with a line saying so, and is saved without them: a second load pays nothing; a half is rounded up (22.5: ◆23); before the tick a save keeps them; credits that are not a positive number are read past, and a huge number is not believed', async () => {
        const store = {}, A = await boot('', store); A.run('__fresh(1); facilitySaveWrite();'); const base = JSON.parse(store.conduit_fp_save);
        const load = async (credits, extra) => { const sv = JSON.parse(JSON.stringify(base)); sv.shards = 100; if (credits !== undefined) sv.cards.credits = credits; sv.cards.shelf = { ids: ['ember_plating'], left: 50 }; Object.assign(sv.cards, extra || {}); store.conduit_fp_save = JSON.stringify(sv); return boot('', store); };
        const B = await load(225);   // (the game's own first ticks pay them as it loads)
        const b1 = B.J('(function(){ _fp.saveReady = true; gameState.running = true; equipTick(true); return { shards: shardCount, owed: equipCreditsOwed(), line: (floatingTexts.find(t => /CREDITS/.test(t.text)) || {}).text, saved: JSON.parse(localStorage.getItem("conduit_fp_save")).cards }; })()');
        const b0 = B.J('(function(){ const s = shardCount; equipSaveApply({ hand: [], found: [], player: [], credits: 40 }); const o = { owed: equipCreditsOwed(), shards: shardCount - s, saved: equipSaveCollect().credits }; _equipCreditsOwed = 0; return o; })()');
        sameJ(b0, { owed: 40, shards: 0, saved: 40 }, 'read from a save: owed, not yet paid, kept in a save made before the tick');
        same(b1.shards, 325, 'the shards after the tick'); same(b1.owed, 0, 'still owed'); same(b1.line, '+◆225 · YOUR ◇ CREDITS ARE SHARDS NOW, ONE FOR ONE', 'the line'); same(b1.saved.credits, undefined, 'the credits still in the save'); same(b1.saved.shelf, undefined, 'the old shelf still in the save');
        const C = await boot('', store), c = C.J('(function(){ _fp.saveReady = true; gameState.running = true; const s = shardCount; equipTick(true); return [equipCreditsOwed(), shardCount - s]; })()'); sameJ(c, [0, 0], 'a second load paid again');
        for (const [v, want] of [[22.5, 23], ['lots', 0], [-5, 0], [0, 0], [null, 0], [1e12, 999999]]) { const D = await load(v); same(D.J('(function(){ _fp.saveReady = true; gameState.running = true; equipTick(true); return shardCount - 100; })()'), want, 'the shards paid for credits of ' + JSON.stringify(v)); same(D.errs.length, 0, 'errors: ' + D.errs.join(' | ')); }
        const E = await load(undefined); same(E.J('(function(){ _fp.saveReady = true; gameState.running = true; equipTick(true); return shardCount - 100; })()'), 0, 'a save with no credits'); const F = await boot('?cards=all', {}); same(F.J('(function(){ shardCount = 100; equipSaveApply({ credits: 40 }); _fp.saveReady = true; gameState.running = true; equipTick(true); return shardCount; })()'), 100, 'paid with ?cards=all');
    });
    await check('NEW GAME clears what is owed; the permanent collection (cards bought for good) stays', async () => {
        const store = {}, A = await boot('', store); A.run(`__clean(); shopBuy('cinderbrand'); facilitySaveWrite();`); const kept = JSON.parse(store.conduit_fp_cards).owned.slice(); sameJ(kept, ['cinderbrand'], 'the card bought is kept');
        A.run('facilitySaveClear()'); const B = await boot('', store), r = B.J('({ owed: equipCreditsOwed(), found: equipFound.length, owned: equipOwnedList().map(function(c){ return c.id; }) })'); sameJ(r, { owed: 0, found: 0, owned: kept }, 'after NEW GAME');
    });

    group('7. THE SCREENS (real browser)');
    const H = measure(1024, 768, '?hexfloor&tutorial=skip');   // (the old floor's probe, P, retired 2026-12-12 with the floor: the capsule's)
    if (H === null) console.log('  (no Chromium here: skipped)');
    else {
        await check('the instruments ran (an iPad\'s 1024 × 768, on ?hexfloor): no page error', () => { ok(H, 'a probe produced nothing'); same(H.err, undefined, 'the ?hexfloor probe threw'); sameJ(H.errors, [], 'page errors (?hexfloor)'); });
        if (H && !H.err) {
            await check('on ?hexfloor the counter (the kiosk the Stocker stands behind) is a station; walking up and pressing E opens THE CARD SHOP: PACKS (each pack and its box: three companies\', ◆100 and ◆500, and DOUBLE EIGHT\'s), SINGLES and SELL (BROWSE merged into SINGLES, 2026-12-21)', () => {
                same(H.hex, true, 'the hexagon floor'); sameJ(H.station, { kind: 'card_shop', prop: 'hx_pay_kiosk_1' }, 'the station'); same(H.near, 'st_card_shop', 'the station in reach'); same(H.can.ok, true, 'it can be used: ' + JSON.stringify(H.can));
                same(H.opened.shop, true, 'the shop opened'); same(H.opened.title, 'THE CARD SHOP', 'its title'); same(H.opened.tabs, 'PACKS|SINGLES|SELL', 'its tabs'); sameJ(H.opened.secs, ['BOOSTER PACK · GRUDGE HEAVY', 'BOOSTER PACK · MOTHERWALL', 'BOOSTER PACK · MOREWATT!', 'BOOSTER PACK · DOUBLE EIGHT'], 'PACKS');
                sameJ(H.opened.packBtns, ['OPEN A PACK ◆100', 'OPEN A BOX ◆500', 'OPEN A PACK ◆100', 'OPEN A BOX ◆500', 'OPEN A PACK ◆100', 'OPEN A BOX ◆500', 'OPEN A PACK ◆40', 'OPEN A BOX ◆200'], 'the packs\' and boxes\' buttons'); same(H.opened.redeem, false, 'REDEEM A CODE in the shop');
            });
            await check('SINGLES: filtered by kind (CARDS first, GEAR, ENERGY CHIPS with their counts), every equip card shown with its price; BUY then a second tap pays its value and the card is yours; an energy card the same', () => {
                same(H.singles.kinds.length, 3, 'the kinds: ' + H.singles.kinds); ok(/^CARDS \d+$/.test(H.singles.kinds[0]) && H.first === H.singles.kinds[0], 'CARDS, the one it opens on: ' + H.first); ok(/^GEAR \d+$/.test(H.singles.kinds[1]), 'GEAR: ' + H.singles.kinds[1]); same(H.singles.cards, H.singles.keys, 'the equip cards shown');
                sameJ(H.singles.ember, { label: 'BUY ◆90', sub: 'KEPT FOR GOOD, EVERY RUN', off: false, line: '' }, 'EMBER PLATING on sale (its price tag; nothing held)'); sameJ(H.armed, { spent: 0, label: 'TAP AGAIN TO BUY' }, 'the first tap');
                sameJ([H.bought.spent, H.bought.owns, H.bought.found, H.bought.after.label, H.bought.after.sub, H.bought.after.off], [90, true, true, 'BUY ◆90', 'YOU HAVE IT', true], 'bought: ◆90, kept for good and found, then off'); sameJ([H.energyBought.spent, H.energyBought.more], [90, 1], 'an ICE ENERGY bought');
            });
            await check('SELL: a card\'s sale price on it, SELL then a second tap pays 6% and it is gone; a tactic card in a deck says to take it out first and cannot be sold', () => {
                sameJ(H.sellRead, { label: 'SELL +◆5', sub: 'IT LEAVES YOUR COLLECTION', off: false, line: 'YOURS' }, 'EMBER PLATING for sale'); sameJ(H.sold, { got: 5, owns: false, found: false, shown: false }, 'sold');
                same(H.blockRead.off, true, 'HEAVY BLOW (in the first deck) for sale'); same(H.blockRead.sub, 'IN A DECK · TAKE IT OUT FIRST', 'what it says'); ok(/IN A DECK$/.test(H.blockRead.line), 'its line: ' + H.blockRead.line); same(H.blockKept, true, 'HEAVY BLOW sold');
            });
            await check('THE BIG VIEW (CARD-SHOP.md §4, 2b; BROWSE merged into SINGLES, 2026-12-21): a tap on a card in SINGLES opens it big (its kind, name, words, what you hold and its BUY); ◀ ▶ step through and wrap round; ✕ BACK shuts it; in SINGLES the big view\'s BUY takes two taps as the tag does', () => {
                const B = H.browse; same(B.tabs, 'PACKS|SINGLES|SELL', 'the tabs'); same(B.secs[0], 'SINGLES', 'its section'); same(B.cards, B.keys, 'every equip card shown'); same(B.prices, B.keys, 'a price tag on each');
                sameJ(B.open, { n: '1 / ' + B.keys, mode: 'SINGLES', name: B.firstName, kind: B.open && B.open.kind, text: B.open && B.open.text, pane: B.open && B.open.pane, hold: B.open && B.open.hold, btn: B.open && B.open.btn, price: null }, 'the first card big'); ok(B.firstText && B.open.text.toUpperCase().indexOf(B.firstText.toUpperCase()) >= 0, 'its words on the big card: ' + B.open.text); ok(/GOOD TO KNOW/.test(B.open.pane), 'its explanation beside it (CARD-WORDS.md): ' + B.open.pane); ok(/^BUY ◆/.test(B.open.btn) || /OFF$/.test(B.open.btn), 'its button: ' + B.open.btn); ok(/^GEAR CARD · /.test(B.open.kind), 'its kind: ' + B.open.kind);
                same(B.next, '2 / ' + B.keys, '▶'); sameJ(B.wrap, [B.keys + ' / ' + B.keys, B.lastName], '◀ twice from the second wraps round to the last'); same(B.shut, null, '✕ BACK');
                const S = H.bigBuy; ok(S.open && S.open.name === 'FROST LINING', 'FROST LINING big: ' + JSON.stringify(S.open)); same(S.open.mode, 'SINGLES', 'its mode'); same(S.open.btn, 'BUY ◆90', 'its button'); same(S.open.hold, 'NOT YOURS YET', 'its line');
                same(S.armed, 'TAP AGAIN TO BUY', 'the first tap'); sameJ([S.spent, S.owns, S.after && S.after.btn, S.after && S.after.hold], [90, true, 'BUY ◆90 OFF', 'YOURS FOR GOOD'], 'the second: bought, the view still open on it');
            });
            await check('THE BOX: two taps open six packs, one reveal after another (PACK 1 OF 6 to 6 OF 6, NEXT PACK until the last, then CONTINUE back to the shop); ◆500 in all, less its duplicates\' shards', () => {
                same(H.boxBtn, 'OPEN A BOX ◆500', 'the button'); same(H.box.titles.length, 6, 'the reveals: ' + JSON.stringify(H.box.titles));
                H.box.titles.forEach((t, i) => ok(t.indexOf('BOOSTER BOX · GRUDGE HEAVY · PACK ' + (i + 1) + ' OF 6') === 0, 'reveal ' + (i + 1) + ': ' + t));
                H.box.gos.forEach((g, i) => same(g, i < 5 ? 'NEXT PACK ▸ ' + (5 - i) + ' MORE' : 'CONTINUE ▸', 'its button ' + (i + 1)));
                sameJ([H.box.after.overlay, H.box.after.open], [false, true], 'after the last: the shop'); ok(H.boxPaid !== null && H.boxPaid >= 0, 'the duplicates\' pay-back read: ' + H.boxPaid); same(H.box.after.spent, 500 - H.boxPaid, 'spent ◆500 less what its duplicates paid back (' + H.boxPaid + ')');
            });
            await check('on ?hexfloor the CARDS sheet has no SHOP tab and REDEEM A CODE is on its collection; the shard count opens the CARDS sheet', () => {
                ok(H.sheet.tabs.split('|').indexOf('SHOP') < 0 && H.sheet.tabs.split('|')[0] === 'CARDS', 'the tabs: ' + H.sheet.tabs); sameJ(H.sheet.secs, ['THE COLLECTION', 'REDEEM A CODE'], 'its parts'); same(H.sheet.redeem, true, 'the code box');
                sameJ(H.shardTap, { open: true, shop: false, tab: 'cards' }, 'the shard count');
            });
            // (Retired 2026-12-12: the old ground floor is the capsule's, frozen (capsule/README.md); the check of the CARDS sheet's SHOP tab without ?hexfloor is gone with it.)
        }
    }

    console.log(failures ? `\n${failures} failing` : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
