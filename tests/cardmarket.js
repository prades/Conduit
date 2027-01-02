// THE CARD MARKET (js/cardmarket.js; docs/CARD-MARKET.md, "Build as drafted", 2026-12-06): ratings as in chess, moved by the card battles, and the tactic cards' price of the day.
//   THE SUMS      an even win moves a card used +5, a loss −5 (K 10); an underdog's (E 0.25) win +7.5, its loss −2.5; a card used twice in a battle counts once; RUN moves nothing (logged)
//   THE PRICE     base × rating / 1000, rounded, held between half and double; a sale pays 6% of the day's price; equip and energy cards stay at base
//   THE SAVE      the ratings, the records and the log (the last 200) round-trip through the facility's save; anything odd reads as 1000
//   THE BATTLES   a real card battle won moves the played tactic card, the attack card, the squad's forms and the cube's class up and the enemy's forms down (by form: the owner, 2026-12-11); a Circuit battle
//                 moves the robot and its forms
//   THE SHOP      (real browser) a price that moved since your last visit has its arrow
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): on the hexagon floor the CARDS sheet has no SHOP tab (the shop opens from the
// Card Shop's counter: tests/market.js), so this suite's real page opens it there (cardShopOpen) and finds REDEEM A CODE on the CARDS sheet; until then it ran on the old floor, the way back,
// for the tab. The panels are the same code.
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
const sameJ = (a, b, m) => same(JSON.stringify(a), JSON.stringify(b), m);
const near = (a, b, m) => { if (!(Math.abs(a - b) < 1e-6)) throw new Error(`${m}: expected ${b}, got ${a}`); };

async function boot(search) {
    const sb = makeBrowserSandbox({}); sb.location.search = search || '';
    const ctx = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) { /* the page's own boot check says */ } } try { vm.runInContext(FOE, ctx); } catch (e) {} try { vm.runInContext('for (const k in CARD_RATING_START) delete CARD_RATING_START[k]', ctx); } catch (e) {}   // (every card from 1000 here: the tested starts are tests/cardranks.js)
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, ctx), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;');
    return { run, J };
}
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the real page, a tablet: the shop visited and closed, prices moved by battles, the shop again
const SCRIPT = `<script>for (var __k in CARD_RATING_START) delete CARD_RATING_START[__k];${FOE}</script><script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); };
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay) && typeof facilityPlayStart === 'function') facilityPlayStart(); await wait(200);
    gameState.running = true; facilityBlackoutSet(false); if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false; await wait(100); gameState.running = false;
    marketReset(); shardCount = 3000; var openShop = function(){ return cardShopHere() ? cardShopOpen() : openShop(); };   // (on the hexagon floor the shop is the Card Shop's counter's sheet, its shard counts open the collection: 2026-12-12)
    var mk = function(){ return $('#cardsRoot .cd-shop .cd-card[data-key="tactic:heavy_blow"] .cd-mkt'); }, mk2 = function(){ return $('#cardsRoot .cd-shop .cd-card[data-key="tactic:guard_break"] .cd-mkt'); };   /* (GUARD BREAK, Unrefined as BLOCK was: no BLOCK card since 2026-12-11) */
    _cdShopTab = 'singles'; _cdShopKind = 'tactic'; _cdShopRar = 'all'; openShop(); await wait(150);
    out.first = { open: cardsPanelOpen, cards: document.querySelectorAll('#cardsRoot .cd-shop .cd-card').length, arrow: !!mk(), price: shopValue('tactic:heavy_blow') };
    cardsClose(); out.seen = marketSeenPrice('tactic:heavy_blow');
    for (var i = 0; i < 20; i++) marketBattleEnd({ result: 'win', forms: ['form:quillstone'], foes: ['form:x1'], cards: ['tactic:heavy_blow'] });
    for (var j = 0; j < 20; j++) marketBattleEnd({ result: 'loss', forms: ['form:quillstone'], foes: ['form:x1'], cards: ['tactic:guard_break'] });
    _cdShopTab = 'singles'; _cdShopKind = 'tactic'; openShop(); await wait(150);
    var a = mk(), b = mk2(); out.after = { price: shopValue('tactic:heavy_blow'), up: a ? a.className + '|' + a.textContent : null, down: b ? b.className + '|' + b.textContent : null, btn: ($('#cardsRoot .cd-shop .cd-card[data-key="tactic:heavy_blow"] .cd-btn .cd-bl') || {}).textContent,
      eq: !!document.querySelector('#cardsRoot .cd-shop .cd-card:not([data-key^="tactic:"]) .cd-mkt'), w: a ? Math.round(a.getBoundingClientRect().width) : 0, cardW: Math.round($('#cardsRoot .cd-shop .cd-card[data-key="tactic:heavy_blow"]').getBoundingClientRect().width) };
    cardsClose(); _cdShopTab = 'singles'; openShop(); await wait(150); out.again = !!mk(); cardsClose();
  } catch (err) { out.err = String(err && err.stack || err); }
  var pre = document.createElement('pre'); pre.id = '__mk'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2500); });</script></body>`;
function realShop() {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cm-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=1024,768', '--virtual-time-budget=60000', '--dump-dom', require('./domstub.js').testPage('file://' + file)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 180000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__mk">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const G = await boot('?tutorial=skip'), J = G.J, run = G.run;

    group('1. THE SUMS (K 10, the chess scale 400)');
    check('the expected result and the move: an even battle E 0.5, a win +5 and a loss −5; an underdog (E 0.25) +7.5 and −2.5; a favourite (E 0.75) +2.5 and −7.5', () => {
        const r = J(`[marketExpected(1000, 1000), marketDelta(1, 0.5), marketDelta(0, 0.5), marketDelta(1, 0.25), marketDelta(0, 0.25), marketDelta(1, 0.75), marketDelta(0, 0.75), marketExpected(1000, 1000 + 400 * Math.log10(3)), CARD_MARKET.k, CARD_MARKET.start]`);
        near(r[0], 0.5, 'E even'); near(r[1], 5, 'even win'); near(r[2], -5, 'even loss'); near(r[3], 7.5, 'underdog win'); near(r[4], -2.5, 'underdog loss'); near(r[5], 2.5, 'favourite win'); near(r[6], -7.5, 'favourite loss');
        near(r[7], 0.25, 'E 0.25 at 191 points down'); same(r[8], 10, 'K'); same(r[9], 1000, 'the start');
    });
    check('a battle: everything on your side and every card used moves by K × (S − E), the other side the opposite; the records count; an underdog\'s card moves +7.5 or −2.5', () => {
        const r = J(`(function(){ marketReset(); const o = {};
            marketBattleEnd({ result: 'win', forms: ['form:a', 'form:b'], cls: 'class:gunslinger', foes: ['form:x1', 'form:x2'], cards: ['tactic:focus', 'atk:a:basic'] });
            o.win = ['form:a', 'form:b', 'class:gunslinger', 'tactic:focus', 'atk:a:basic', 'form:x1', 'form:x2'].map(marketRating); o.rec = [marketRecord('tactic:focus'), marketRecord('form:x1')];
            marketReset(); marketBattleEnd({ result: 'loss', forms: ['form:a'], foes: ['form:x'], cards: ['tactic:focus'] }); o.loss = ['form:a', 'tactic:focus', 'form:x'].map(marketRating);
            const U = 1000 + 400 * Math.log10(3); marketReset(); _mk.r['form:big'] = U; marketBattleEnd({ result: 'win', forms: ['form:a'], foes: ['form:big'], cards: ['tactic:focus'] }); o.under = [marketRating('tactic:focus'), marketRating('form:big') - U];
            marketReset(); _mk.r['form:big'] = U; marketBattleEnd({ result: 'loss', forms: ['form:a'], foes: ['form:big'], cards: ['tactic:focus'] }); o.underL = marketRating('tactic:focus');
            marketReset(); return o; })()`);
        sameJ(r.win, [1005, 1005, 1005, 1005, 1005, 995, 995], 'an even win'); sameJ(r.rec, [{ w: 1, l: 0 }, { w: 0, l: 1 }], 'the records'); sameJ(r.loss, [995, 995, 1005], 'an even loss');
        near(r.under[0], 1007.5, "the underdog's card, won"); ok(Math.abs(r.under[1] + 7.5) < 0.01, 'the favourite, beaten (kept to the hundredth): ' + r.under[1]); near(r.underL, 997.5, "the underdog's card, lost");
    });
    check('a card used several times in a battle counts once (and one taken back is not used)', () => {
        const r = J(`(function(){ marketReset(); marketBattleBegin(); marketUse('tactic:focus'); marketUse('tactic:focus'); marketUse('tactic:focus'); marketUse('tactic:rally'); marketUse('tactic:rally', -1);
            const used = marketUsed(); marketBattleEnd({ result: 'win', forms: ['form:a'], foes: ['form:x'], cards: used.concat(['tactic:focus']) }); const o = { used, r: marketRating('tactic:focus'), rally: marketRated('tactic:rally'), rec: marketRecord('tactic:focus') }; marketReset(); return o; })()`);
        sameJ(r.used, ['tactic:focus'], 'used'); same(r.r, 1005, 'moved once'); same(r.rally, false, 'taken back'); sameJ(r.rec, { w: 1, l: 0 }, 'one win');
    });
    check('RUN moves nothing (it is logged, before and after the same)', () => {
        const r = J(`(function(){ marketReset(); const e = marketBattleEnd({ result: 'run', forms: ['form:a'], cls: 'class:mutator', foes: ['form:x'], cards: ['tactic:focus'] }); const o = { e: [e.result, JSON.stringify(e.before) === JSON.stringify(e.after)], r: ['form:a', 'class:mutator', 'form:x', 'tactic:focus'].map(marketRated), rec: marketRecord('tactic:focus'), log: marketLog().length, none: marketBattleEnd(null) }; marketReset(); return o; })()`);
        sameJ(r.e, ['run', true], 'its log entry'); sameJ(r.r, [false, false, false, false], 'nothing rated'); sameJ(r.rec, { w: 0, l: 0 }, 'no record'); same(r.log, 1, 'logged'); same(r.none, null, 'no battle, no entry');
    });

    group('2. THE PRICE OF THE DAY');
    check('a tactic card: its base × rating / 1000, rounded, held between half and double; a sale pays 6% of the day\'s price', () => {
        const r = J(`(function(){ marketReset(); const k = 'tactic:heavy_blow', o = { base: shopBaseValue(k), at: shopValue(k) }; const at = v => { _mk.r[k] = v; return [shopValue(k), shopSellPrice(k)]; };
            o.up = at(1100); o.down = at(900); o.odd = at(1003); o.low = at(300); o.high = at(3000); marketReset(); return o; })()`);
        same(r.base, 150, 'HEAVY BLOW, Refined'); same(r.at, 150, 'at 1000'); sameJ(r.up, [165, 10], 'at 1100 (a sale 9.9, rounded)'); sameJ(r.down, [135, 8], 'at 900'); sameJ(r.odd, [150, 9], 'at 1003 (150.45)');
        sameJ(r.low, [75, 5], 'held at half'); sameJ(r.high, [300, 18], 'held at double');
    });
    check('equip and energy cards are never used: their price stays at base, whatever a rating under their key says', () => {
        const r = J(`(function(){ marketReset(); _mk.r['ember_plating'] = 2000; _mk.r['energy:fire'] = 2000; _mk.r['furnace_heart'] = 300; const o = ['ember_plating', 'energy:fire', 'furnace_heart'].map(shopValue).concat(['ember_plating', 'energy:fire'].map(shopSellPrice)); marketReset(); return o; })()`);
        sameJ(r, [90, 90, 150, 5, 5], 'base values');
    });
    check('buying a single pays the price of the day; selling pays 6% of it', () => {
        const r = J(`(function(){ marketReset(); _mk.r['tactic:heavy_blow'] = 1200; shardCount = 1000; const t0 = tacticOwned('heavy_blow'); const b = shopBuy('tactic:heavy_blow'), paid = 1000 - shardCount; const s0 = shardCount;
            const sold = shopSellable('tactic:heavy_blow') > 0 ? shopSell('tactic:heavy_blow') : null; const got = shardCount - s0; marketReset(); return { b, paid, sold, got, t: tacticOwned('heavy_blow') - t0 }; })()`);
        same(r.b, true, 'bought'); same(r.paid, 180, 'paid 150 × 1.2'); same(r.sold, true, 'sold'); same(r.got, 11, 'a sale: 6% of 180'); same(r.t, 0, 'one in, one out');
    });

    group('3. THE SAVE');
    check('the ratings, records, prices seen and the log round-trip through the facility\'s save; the log keeps the last 200', () => {
        const r = J(`(function(){ marketReset(); for (let i = 0; i < 230; i++) marketBattleEnd({ result: i % 3 ? 'win' : 'loss', forms: ['form:quillstone'], cls: 'class:technomancer', foes: ['form:x1'], cards: ['tactic:focus'] });
            _mk.seen = { 'tactic:focus': 90 }; const before = { r: marketRating('tactic:focus'), rec: marketRecord('tactic:focus'), log: marketLog().length, last: marketLog()[199].n };
            const d = JSON.parse(JSON.stringify(facilitySaveCollect())); const has = !!d.market; marketReset(); const cleared = marketRating('tactic:focus');
            marketSaveApply(d.market); const after = { r: marketRating('tactic:focus'), rec: marketRecord('tactic:focus'), log: marketLog().length, last: marketLog()[199].n, first: marketLog()[0].n, seen: marketSeenPrice('tactic:focus') };
            marketReset(); return { before, after, has, cleared }; })()`);
        same(r.has, true, 'a market block in the save'); same(r.before.log, 200, 'the log capped'); same(r.cleared, 1000, 'cleared');
        same(r.after.r, r.before.r, 'the rating'); sameJ(r.after.rec, r.before.rec, 'the record'); same(r.after.log, 200, 'the log'); same(r.after.last, 230, 'the last entry'); same(r.after.first, 31, 'the first kept'); same(r.after.seen, 90, 'the price seen');
    });
    check('a save with no market, or a malformed one, reads as everyone at 1000 (and anything odd in one is read past)', () => {
        const r = J(`(function(){ const o = []; const probe = () => ['tactic:focus', 'form:a', 'form:x'].map(marketRating).join();
            for (const bad of [undefined, null, 'junk', 7, [], { v: 3, r: { 'tactic:focus': 1200 } }, { v: 1, r: 'x', rec: 5, log: 'x', seen: 3 }, { v: 1, r: { 'tactic:focus': 'x', 'form:a': -5, 'form:x': 1e9 }, rec: { 'tactic:focus': { w: 'x', l: -1 }, 'form:a': 3 }, log: [1, null, 'x'] }]) { _mk.r['tactic:focus'] = 1300; marketSaveApply(bad); o.push(probe() + '|' + JSON.stringify(marketRecord('tactic:focus')) + '|' + marketLog().length); }
            marketSaveApply({ v: 1, r: { 'tactic:focus': 1100, 'form:a': NaN }, rec: { 'tactic:focus': { w: 2, l: 1 } } }); o.push(probe() + '|' + JSON.stringify(marketRecord('tactic:focus')));
            marketSaveApply({ v: 1, r: { 'wild:ant:scout': 1200, 'form:x': 1050 }, rec: { 'wild:ant:scout': { w: 3, l: 0 } } }); o.push(Object.keys(_mk.r).join() + '|' + Object.keys(_mk.rec).join());
            marketReset(); return o; })()`);
        for (let i = 0; i < 8; i++) same(r[i], '1000,1000,1000|{"w":0,"l":0}|0', 'save ' + i);
        same(r[8], '1100,1000,1000|{"w":2,"l":1}', 'a good rating kept, a bad one read past');
        same(r[9], 'form:x|', 'an old save\'s wild creatures\' kinds read past (the creatures went, 2026-12-11)');
    });

    group('4. A REAL CARD BATTLE (THE DECK, the Instinct game)');
    run(`globalThis.__cell = (room, k) => { const cs = partyRoomCells(room); return cs[Math.floor(cs.length * (k === undefined ? 0.5 : k))]; };
        globalThis.__fresh = (n) => { CARD_BATTLE.oneHand = false; CARD_BATTLE.supply = false; CARD_BATTLE.speedFast = Infinity; CARD_BATTLE.tiles = [[0.026, 3], [0.016, 2], [0, 1]]; CARD_BATTLE.byClass = false; CARD_BATTLE.instinct = false; CARD_BATTLE.plan = false; CARD_BATTLE.energy = false; CARD_BATTLE.deck = false; CARD_BATTLE.cubeOptions = false; CARD_BATTLE.showAll = false; CARD_BATTLE.dealt = false; CARD_BATTLE.foeBlock.on = false; CARD_BATTLE.deal.rnd = null; CARD_BATTLE.chance = false; CARD_BATTLE.conduit.on = false; CARD_BATTLE.deal.chance = 2; cardBattleReset(); actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); frame = 1000;
            const c = __cell(partyCrystalRoom()); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
            for (let i = 0; i < n; i++) { spawnFollowerAtCrystal(['electric', 'core', 'fire'][i % 3]); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.5 + i * 0.2; f.y = player.y + 0.5; } partyTick(); return followers.slice(); };
        globalThis.__ant = (x, y) => { const e = __foe(crystal.x, crystal.y, { exact: true }); const c = _fpNearestCellOpen(x, y); e.x = c[0]; e.y = c[1]; e.moveSpeed = 0; e.baseMoveSpeed = 0; e.provoked = false; e.state = 'wander'; return e; };
        globalThis.__ticks = (n) => { for (let i = 0; i < n; i++) { frame++; cardBattleTick(); } };
        globalThis.__live = (n) => { for (let i = 0; i < n; i++) _simStep(false); };
        globalThis.__walker = (x, y) => { const e = __ant(x, y); e.moveSpeed = e.baseMoveSpeed = 0.04; return e; };
        globalThis.__nextTo = (u, t) => { const s = _cb.slots.get(t), o = _cbSq(u), H = cardHexRoom(), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== u).map(e => cardHexKey(e[1].x, e[1].y))), c = [];
            for (const [x, y] of cardHexNb(s.x, s.y)) { const k = cardHexKey(x, y); if (!taken.has(k) && H && H.keys.has(k) && facilitySeesFrom(x, y, s.x, s.y)) c.push([Math.hypot(x - o[0], y - o[1]), x, y]); }
            c.sort((p, q) => p[0] - q[0]); if (!c.length) return false; const [, x, y] = c[0]; _cb.slots.set(u, { x, y }); u.x = x; u.y = y; if (Number.isFinite(u.visualX)) { u.visualX = x; u.visualY = y; } return true; };
        globalThis.__deck = (n) => { __fresh(n || 3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; CARD_BATTLE.dealt = true; CARD_BATTLE.instinct = true; CARD_BATTLE.chance = true; CARD_BATTLE.plan = true; CARD_BATTLE.energy = true; CARD_BATTLE.deck = true;
            const forms = ['quillstone', 'thunderhead', 'jellyram']; followers.forEach((u, i) => { u.evolved = forms[i] || null; if (u.evolved) { u.element = EVOLUTIONS[u.evolved].element; u.role = EVOLUTIONS[u.evolved].role; u._moltAt = -9999; energyFill(u); } u.health = u.maxHealth = 1e6; u.level = 5 + i; });
            energyReset(); energyAdd('fire', 4); energyAdd('electric', 3); energyAdd('ice', 2); deckReset(); const a = __walker(player.x + 2, player.y); a.health = a.maxHealth = 1e6; a.canAct = false; cardBattleChoose(a); __ticks(1); for (const u of followers) __nextTo(u, a); return a; };
        globalThis.__playOut = () => { for (let i = 0; i < 3000 && cardBattleActive() && (cardBattlePlaying() || (cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act')); i++) __live(1); for (let i = 0; i < 60 && cardBattleActive(); i++) __live(1); };`);
    check('won: the tactic card played (HEAVY BLOW) and the attack card it rode on move up, as do the squad\'s three forms and the cube\'s class; the enemy\'s form moves down (by form, the owner, 2026-12-11: a robot\'s form with no robot behind it; the wild ant\'s kind till the creatures went); logged', () => {
        /* (the dice put away for this one: a face of the QUILLSTONE's, a GOLEM's stone d6 since 2026-12-25, now and then kept its HEAVY BLOW from landing; the dice have checks of their own, tests/dicecore.js) */
        const r = J(`(function(){ marketReset(); playerClassKey = 'technomancer'; const dz = CARD_BATTLE.dice; CARD_BATTLE.dice = false; try { const a = __deck(3), B = followers.find(u => _cbRole(u) === 'brawler'); if (!B) return { err: 'no brawler' };
            _cb.tc.hand = ['heavy_blow']; _cb.tc.pool = []; _cb.en.on.set(B, [B.element, B.element, B.element, B.element]); a.health = 1;
            const o = { placed: cardBattlePlay(B, 'chance', 'heavy_blow', a), used0: marketUsed() }; cardBattleEndTurn(); __playOut();
            o.phase = cardBattlePhase(); o.dead = !!a.dead || !(a.health > 0); const L = marketLog(), e = L[L.length - 1]; o.e = e ? { result: e.result, forms: e.forms, cls: e.cls, foes: e.foes, cards: e.cards.slice().sort() } : null; o.fkey = marketFormKey(a);
            o.r = { tactic: marketRating('tactic:heavy_blow'), forms: followers.map(f => marketRating(marketFormKey(f))), cls: marketRating('class:technomancer'), foe: marketRating(marketFormKey(a)), basic: marketRating(marketAttackKey(B, 'basic', null)), bkey: marketAttackKey(B, 'basic', null) };
            o.rec = marketRecord('tactic:heavy_blow'); playerClassKey = null; return o; } finally { CARD_BATTLE.dice = dz; } })()`);
        ok(!r.err, r.err); same(r.placed, true, 'HEAVY BLOW placed'); sameJ(r.used0, ['tactic:heavy_blow'], 'used as it was placed'); same(r.dead, true, 'the ant down'); ok(r.phase === 'end' || r.phase === 'off', 'the battle over: ' + r.phase);
        ok(r.e, 'no log entry'); same(r.e.result, 'win', 'a win'); sameJ(r.e.forms, ['form:quillstone', 'form:thunderhead', 'form:jellyram'], 'the squad\'s forms'); same(r.e.cls, 'class:technomancer', 'the class'); sameJ(r.e.foes, [r.fkey], 'the enemy\'s form');
        ok(r.e.cards.indexOf('tactic:heavy_blow') >= 0 && r.e.cards.indexOf(r.r.bkey) >= 0, 'the cards used: ' + r.e.cards.join());
        same(r.r.tactic, 1005, 'HEAVY BLOW'); sameJ(r.r.forms, [1005, 1005, 1005], 'the forms'); same(r.r.cls, 1005, 'the class'); same(r.r.foe, 995, 'the enemy\'s form'); same(r.r.basic, 1005, 'the basic attack card'); sameJ(r.rec, { w: 1, l: 0 }, 'its record');
    });
    check('a tactic card placed and taken back is not used; RUN moves nothing; a real-time fight (no card battle) never rates', () => {
        const r = J(`(function(){ marketReset(); const a = __deck(3), B = followers.find(u => _cbRole(u) === 'brawler'); _cb.tc.hand = ['heavy_blow']; _cb.en.on.set(B, [B.element, B.element, B.element, B.element]);
            const o = {}; cardBattlePlay(B, 'chance', 'heavy_blow', a); o.placed = marketUsed().join(); o.back = typeof cardBattleTcRefund === 'function' ? cardBattleTcRefund(B, 'heavy_blow') : 'none'; o.after = marketUsed().join();
            o.ran = cardBattleRun(); for (let i = 0; i < 3000 && cardBattlePhase() === 'on'; i++) { frame++; cardBattleTick(); } const L = marketLog(); o.result = L.length ? L[L.length - 1].result : null; o.rated = ['tactic:heavy_blow', 'form:quillstone', marketFormKey(a)].map(marketRated);
            marketReset(); __fresh(1); CARD_BATTLE.on = false; const b = __ant(player.x + 2, player.y); b.health = 1; applyDamage(b, 10, followers[0]); for (let i = 0; i < 30; i++) __live(1); o.realTime = marketLog().length; return o; })()`);
        same(r.placed, 'tactic:heavy_blow', 'placed: used'); if (r.back !== 'none') same(r.after, '', 'taken back: not used');
        same(r.result, 'run', 'RUN logged'); sameJ(r.rated, [false, false, false], 'nothing moved'); same(r.realTime, 0, 'a real-time fight');
    });

    group('5. A CIRCUIT BATTLE (?hexfloor)');
    const HEX = await boot('?hexfloor&tutorial=skip');
    check('a Circuit battle won: the other side is its forms, by form, and the robot (the owner, 2026-12-11: "The card market rates by form"): their ratings down, the squad up; its line, the robot\'s rating and record (not on its challenge since 2026-12-18, the owner: "don\'t need all that extra jazz")', () => {
        const r = HEX.J(`(function(){ marketReset(); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; CARD_BATTLE.foeBlock.on = false; circuitTick(); const R = circuitRobots()[0]; if (!R) return { err: 'no robot' };
            player.x = player.targetX = R.x - 2.5; player.y = player.targetY = R.y; player.fpPath = null; partyMembers().forEach((f, i) => { f.x = player.x - 1; f.y = player.y + 0.6 * (i - 1); f.health = f.maxHealth = 1e6; });
            const o = { squad: partyMembers().length, chose: circuitChallenge(R.id) };
            for (let i = 0; i < 400 && !(cardBattleActive() && cardBattlePhase() === 'on'); i++) { frame++; circuitTick(); cardBattleTick(); } o.on = cardBattlePhase();
            R.forms.slice().forEach(q => applyDamage(q, q.health + 100, null, null, false, true)); for (let i = 0; i < 400 && cardBattleActive(); i++) { frame++; circuitTick(); cardBattleTick(); }
            const L = marketLog(), e = L[L.length - 1]; o.e = e ? { result: e.result, robot: e.robot, foes: e.foes } : null; const mine = partyMembers().map(marketFormKey); o.theirs = circuitLineup(R).forms.map(id => 'form:' + id).filter(k => mine.indexOf(k) < 0).map(marketRating); o.keys = circuitLineup(R).forms.map(id => 'form:' + id); o.robot = marketRating('robot:' + R.id); o.forms = partyMembers().map(f => marketRating(marketFormKey(f)));
            o.wild = Object.keys(_mk.r).filter(k => k.indexOf('wild:') === 0); o.card = marketLine(marketRobotKey(R.id)); return o; })()`);
        ok(!r.err, r.err); same(r.chose, true, 'challenged'); same(r.on, 'on', 'the battle on'); ok(r.e, 'no log entry');
        same(r.e.result, 'win', 'won'); same(r.e.robot, 'robot:carrier_fire', 'the robot'); sameJ(r.e.foes, r.keys, 'its forms, by form'); same(r.robot, 995, 'the robot\'s rating'); ok(r.forms.length && r.forms.every(v => v === 1005), 'the squad\'s forms: ' + r.forms); ok(r.theirs.every(v => v === 995), 'its forms\' ratings down: ' + r.theirs); sameJ(r.wild, [], 'no wild kind');
        same(r.card, 'RATED 995 · 0-1', 'its line'); 
    });

    group('6. SHOWN');
    check('a follower\'s INFO: its form\'s rating under its name, and a CARD MARKET section with its form\'s and its attack cards\' ratings and records', () => {
        const r = J(`(function(){ marketReset(); __fresh(1); const f = followers[0]; f.evolved = 'quillstone'; f.element = 'fire'; f.role = EVOLUTIONS.quillstone.role; _mk.r['form:quillstone'] = 1012.4; _mk.rec['form:quillstone'] = { w: 3, l: 1 }; _mk.r[marketAttackKey(f, 'basic', null)] = 1020;
            const I = followerInfo(f), S = I.attacks.find(s => /^CARD MARKET/.test(s.h)); const o = { sub: I.sub, h: S && S.h, rows: S && S.rows }; marketReset(); return o; })()`);
        ok(/ · RATED 1012$/.test(r.sub), 'its line: ' + r.sub); same(r.h, 'CARD MARKET · RATED 1012', 'the section'); sameJ(r.rows[0], ['FORM', 'RATED 1012 · 3-1'], 'its form'); sameJ(r.rows[1], ['BASIC', 'RATED 1020 · 0-0'], 'its basic attack card');
    });
    check('a tactic card\'s rating and record in the DECKS builder (where its class, cost and effect are read)', () => {
        const src = rd('js/cardsui.js'); ok(/marketLine\(deckKeyTactic\(id\)\)/.test(src), 'the builder\'s line');
        same(J(`(function(){ marketReset(); _mk.r['tactic:focus'] = 1031.6; _mk.rec['tactic:focus'] = { w: 5, l: 2 }; const s = marketLine('tactic:focus'); marketReset(); return s; })()`), 'RATED 1032 · 5-2', 'the line');
    });
    const S = realShop();
    check('(real browser, 1024 × 768) the shop: no arrow on a first visit; the prices seen kept as it closes; after battles the price that rose has a green ▲ and the one that fell a red ▼, the price and what it was; an equip card none; the next visit none', () => {
        if (S === null) { console.log('       (no browser here: not checked)'); return; }
        ok(S && !S.err, 'the page: ' + (S && S.err)); same(S.first.open, true, 'the shop open'); ok(S.first.cards > 0, 'its cards'); same(S.first.arrow, false, 'an arrow on a first visit'); same(S.seen, 150, 'the price seen');
        ok(S.after.price > 150, 'the price rose: ' + S.after.price); same(S.after.up, 'cd-mkt up|▲ ◆' + S.after.price + ' · WAS ◆150', 'its arrow'); ok(/^cd-mkt down\|▼ ◆\d+ · WAS ◆90$/.test(S.after.down || ''), 'GUARD BREAK\'s arrow: ' + S.after.down);
        same(S.after.btn, 'BUY ◆' + S.after.price, 'its button'); same(S.after.eq, false, 'an arrow on another kind'); ok(S.after.w > 0 && S.after.w <= S.after.cardW + 1, 'the arrow\'s line fits its card: ' + S.after.w + ' of ' + S.after.cardW); same(S.again, false, 'an arrow on the next visit');
    });

    check('the robots play no cards yet: their gap is written (docs/FACILITY-CIRCUIT.md §4)', () => {
        ok(/CARD MARKET/.test(rd('docs/FACILITY-CIRCUIT.md')), 'the Circuit\'s doc names the market');
    });

    console.log(failures ? `\n${failures} FAILED` : '\nall passed');
    failLoudExit(failures);
})().catch(failLoudCatch);
