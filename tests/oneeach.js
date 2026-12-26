// A CARD IS ON ONE CREATURE AT A TIME (the owner, 2026-12-25). ASKED: "Make it to where when you're equipping a card, make sure that it shows you items that are equipped to other creatures that you can equip
// to the creature that you're adjusting." Asked what a tap on one of those does: "Move it over": it comes off the other creature and goes on this one.
//   THE RULE    js/cards.js equipOneEach: the players' game only (the decks); a card put on comes off whoever wore it, one on its way back from a fall too; a game saved when several could wear one card keeps it on one
//   THE SCREEN  js/cardsui.js _cpRender, in a real browser: under a card another creature wears, its picture and TAKE IT FROM (its name); ALL, FREE and ON OTHERS over the row; the type word WORN not on these cards;
//               a tap moves it, and the other creature's tab on the roster is empty at once; EQUIP NOW says who it came off
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox, testPage } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

// three followers, any role: FOLLOW-UP, FLANKER, FINISHER and THORNS fit all of them, EMBER PLATING the fire ones
const MK = `globalThis.__mk = (el, form) => { spawnFollowerAtCrystal(el, 'brawler'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; if (form) { f.evolved = form; f.element = EVOLUTIONS[form].element; f.role = EVOLUTIONS[form].role; } f.cards = undefined; f.special = undefined; return f; };
    globalThis.__three = () => { followers.length = 0; respawnQueue = []; equipFound = ['follow_up', 'flanker', 'finisher', 'thorns', 'ember_plating']; const q = __mk('fire', 'quillstone'), e = __mk('fire', 'embercowl'), r = __mk('flux', 'mimic'); partySync(false); return [q, e, r]; };
    globalThis.__on = F => F.map(f => equipSlots(f).map(x => x || '-').join('+')).join(' ');`;
async function boot(search) {
    const sb = makeBrowserSandbox({}); sb.location.search = search || ''; const ctx = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) { /* the page's own boot check says */ } }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    vm.runInContext('gameState.running = true; facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;' + MK, ctx);
    return s => JSON.parse(vm.runInContext('JSON.stringify((function(){' + s + '})())', ctx));
}

function findChromium() {
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    return null;
}
const SCRIPT = `<script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var click = function(el){ if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, vis = function(el){ return !!el && el.getClientRects().length > 0; }, words = function(el){ return el ? el.textContent.replace(/\\s+/g, ' ').trim() : ''; };
  var still = document.createElement('style'); still.textContent = '* { animation: none !important; transition: none !important; scroll-behavior: auto !important; }'; document.head.appendChild(still);
  var tile = function(id){ return $('#cardPick .cp-tile[data-card="' + id + '"]'); }, seen = function(){ return $$('#cardPick .cp-tile').filter(function(t){ return t.getAttribute('data-card') && vis(t); }).map(function(t){ return t.getAttribute('data-card'); }); };
  var read = function(id){ var t = tile(id), on = t && t.querySelector('.cp-on'), cv = on && on.querySelector('canvas'), px = 0; if (cv) { var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (var i = 3; i < d.length; i += 4) if (d[i] > 20) px++; } return { on: on ? words(on) : '', rep: words(t && t.querySelector('.cp-rep')), other: !!t && t.classList.contains('other'), pic: px, band: vis(t && t.querySelector('.fc-band.worn')) }; };
  try {
    gameState.running = true; facilityBlackoutSet(false); if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false; if (typeof dialogueClear === 'function') dialogueClear(); if (cardsPanelOpen) cardsClose();
    GLASS.on = true; document.body.classList.remove('noglass');   // (the players' glass, on only with the 3D view: tests/glass.js runs that page)
    ${MK}
    var F = __three(), q = F[0], e = F[1], r = F[2]; out.put = [equipPut(q, 0, 'ember_plating'), equipPut(q, 1, 'flanker'), equipPut(r, 0, 'follow_up'), equipPut(e, 0, 'thorns')];
    ccOpen(); if (typeof ccShowUnit === 'function') ccShowUnit(q); ccRender(); await wait(120); var tabs = function(){ return $$('#ccRoot .cf-eqtab .cf-eqn').map(words).join('|'); }; out.qTabs0 = tabs();
    equipFollowerPick(e, 0); await wait(150); out.start = __on(F); out.order = seen(); out.tabs = $$('#cardPick .cp-tab').map(words); out.all = { ember: read('ember_plating'), follow: read('follow_up'), free: read('finisher') };
    var press = function(k){ click($('#cardPick .cp-tab[data-show=' + k + ']')); }; press('others'); await wait(80); out.others = seen(); out.sel = $$('#cardPick .cp-tab.on').map(words).join(); out.ctr = $$('#cardPick .cp-tile.ctr').map(function(t){ return t.getAttribute('data-card'); }).join(); press('free'); await wait(80); out.free = seen(); press('all'); await wait(80); out.back = seen().length;
    var bx = $('#cardPick .cp-box').getBoundingClientRect(), pill = tile('ember_plating').querySelector('.cp-on'); tile('ember_plating').scrollIntoView({ inline: 'center', block: 'nearest' }); await wait(80); var pr = pill.getBoundingClientRect(), cr = tile('ember_plating').querySelector('.cd-card').getBoundingClientRect(); out.fit = { inBox: pr.bottom <= bx.bottom + 1 && pr.top >= bx.top - 1, underCard: pr.top >= cr.bottom - 2, tabH: Math.round($('#cardPick .cp-tab').getBoundingClientRect().height), box: bx.top >= 0 && bx.bottom <= innerHeight };
    /* THE PANEL KEEPS ITS SIZE (the owner, 2026-12-25: "it keeps changing the height"): along the whole row and under each tab, the panel, the column, the close button and the cards' tiles as they were */
    { var rail = $('#cardPick .cp-rail'), sizes = {}, near = 0, shown = function(){ return $$('#cardPick .cp-tile').filter(vis); }, at = function(s){ var b = $('#cardPick ' + s).getBoundingClientRect(); return [b.top, b.height].map(Math.round).join('+'); }, note = function(){ var k = ['.cp-box', '.cp-side', '.cp-x', '.cp-rail', '.cp-note'].map(at).join(' ') + ' ' + shown().map(function(t){ return Math.round(t.getBoundingClientRect().height); }).filter(function(v, i, l){ return l.indexOf(v) === i; }).join(); sizes[k] = (sizes[k] || 0) + 1; near = Math.max(near, shown().filter(function(t){ return !!t.querySelector('.cd-card') && t.querySelector('.cd-card').offsetWidth > 0; }).length); };
      rail.style.scrollBehavior = 'auto'; rail.style.scrollSnapType = 'none'; press('all'); await wait(60); for (var sx = 0; sx <= rail.scrollWidth - rail.clientWidth + 60; sx += 30) { rail.scrollLeft = sx; _cpCentre(rail); note(); } await wait(260); note(); press('free'); await wait(60); note(); press('others'); await wait(60); note(); press('all'); rail.style.scrollSnapType = ''; await wait(60); out.sizes = sizes; out.near = near; }
    out.qTabsUnder = tabs(); click(tile('ember_plating')); await wait(150); out.moved = __on(F); out.open = cardPickIsOpen(); out.qTabs1 = tabs(); out.atk = [q, e].map(function(f){ return equipBonus ? !!equipBonus(f) : null; });
    ccClose(); cardsOpen(); equipNowOpen('follow_up'); await wait(120); out.enNote = words($('#cardEquip .cp-note')); var et = $$('#cardEquip .ce-tile').filter(function(t){ return words(t.querySelector('.ce-nm')) === unitTypeLabel(q); })[0]; click(et.querySelector('.ce-slot[data-slot="0"]')); await wait(120); out.enSaid = words($('#cardEquip .cp-note')); out.enOn = __on(F); equipNowClose(); cardsClose();
  } catch (err) { out.err = String(err && err.stack || err); }
  var pre = document.createElement('pre'); pre.id = '__one'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2500); });</script></body>`;
function measure(w, h, query) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'one-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=60000', '--dump-dom', testPage('file://' + file + query)], { encoding: 'utf8', timeout: 120000, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = e.stdout || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__one">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const NEW = await boot('?instinct'), OLD = await boot('?cards=all');
    group('1. THE RULE (js/cards.js equipOneEach)');
    check('a card put on a creature comes off the one that wore it, whose other card stays; its stats are made again (the card\'s attack goes with it)', () => {
        const r = NEW(`const F = __three(), [q, e, m] = F, atk = () => [q, e].map(f => f.stats.attack), base = (equipRefresh(q), equipRefresh(e), atk()); equipPut(q, 0, 'ember_plating'); equipPut(q, 1, 'flanker'); const on = atk(), w = equipWearer('ember_plating') === q, a = __on(F);
            const put = equipPut(e, 1, 'ember_plating'); return { rule: equipOneEach(), w, a, put, b: __on(F), now: equipWearer('ember_plating') === e, not: equipWearer('ember_plating', e), base, on, off: atk(), n: equipWearers('ember_plating') };`);
        same(r.rule, true, 'the rule is on in the players\' game'); same(r.w, true, 'who wears it'); same(r.a, 'ember_plating+flanker -+- -+-', 'before'); same(r.put, true, 'it could not be put on');
        same(r.b, '-+flanker -+ember_plating -+-', 'after'); same(r.now, true, 'its wearer now'); same(r.not, null, 'nobody else has it'); ok(r.on[0] > r.base[0] && r.off[0] === r.base[0], 'the first one\'s attack, before, wearing it, after: ' + [r.base[0], r.on[0], r.off[0]]); ok(r.off[1] > r.base[1] && r.on[1] === r.base[1], 'the second one\'s: ' + [r.base[1], r.on[1], r.off[1]]); same(r.n, 1, 'worn by one');
    });
    check('a card it cannot go on moves nothing: the wrong element, its own other slot', () => {
        const r = NEW(`const F = __three(), [q, e, m] = F; equipPut(q, 0, 'ember_plating'); equipPut(e, 0, 'thorns'); return [equipPut(m, 0, 'ember_plating'), equipPut(e, 1, 'thorns'), __on(F)];`);
        same(r.join(' / '), 'false / false / ember_plating+- thorns+- -+-', 'nothing changed');
    });
    check('EQUIP NOW moves it too; and one that has fallen and is on its way back gives its card up, so it comes back without it', () => {
        const r = NEW(`const F = __three(), [q, e, m] = F; equipPut(q, 0, 'follow_up'); const en = equipNowPut(e, 0, 'follow_up'), a = __on(F);
            respawnQueue.push({ element: 'flux', role: 'brawler', evolved: 'mimic', level: 3, cards: ['finisher', 'flanker'] }); const w = equipWearer('finisher'), name = _cpWho(w); equipPut(q, 1, 'finisher'); const left = respawnQueue[0].cards; equipPut(q, 0, 'flanker'); return { en, a, name, left, none: respawnQueue[0].cards === undefined, b: __on(F) };`);
        same(r.en, true, 'EQUIP NOW'); same(r.a, '-+- follow_up+- -+-', 'moved by EQUIP NOW'); same(r.name, 'RIFT MIMIC', 'the one on its way back is named'); same(JSON.stringify(r.left), '[null,"flanker"]', 'its cards after'); same(r.none, true, 'no cards left on it'); same(r.b, 'flanker+finisher follow_up+- -+-', 'on the one dressed');
    });
    check('a game saved when several wore one card: the tick leaves it on one, the first in the roster\'s order (the squad first, by its place), the rest lose it and the screen says how many came off; once, not every tick', () => {
        const r = NEW(`const F = __three(), [q, e, m] = F; floatingTexts.length = 0; equipRestore(q, ['follow_up', 'flanker']); equipRestore(e, ['follow_up', 'thorns']); equipRestore(m, ['flanker', 'follow_up']); m.partySlot = 0; q.partySlot = 1; e.partySlot = 2;
            equipTick(true); const a = __on(F), t = floatingTexts.map(x => x.text); equipTick(true); return { a, t, b: __on(F), n: floatingTexts.length };`);
        same(r.a, '-+- -+thorns flanker+follow_up', 'who keeps them'); same(r.t.join(), 'A CARD IS ON ONE CREATURE AT A TIME NOW · 3 CAME OFF', 'the line'); same(r.b, r.a, 'the next tick'); same(r.n, 1, 'said once');
    });
    check('the 2D game keeps its own rule (it is the capsule\'s and the tests\'): several can wear one card, and none is taken', () => {
        const r = OLD(`const F = __three(); equipPut(F[0], 0, 'follow_up'); equipPut(F[1], 0, 'follow_up'); equipTick(true); return [equipOneEach(), __on(F)];`);
        same(r.join(' / '), 'false / follow_up+- follow_up+- -+-', 'the old game');
    });

    group('2. THE SCREEN (a real browser, 1180 x 820 and 1024 x 690)');
    for (const [w, h] of [[1180, 820], [1024, 690]]) {
        const S = measure(w, h, '?instinct'); if (S === null) { console.log('  --   no browser here: not measured'); break; }
        check(w + ' x ' + h + ': a card another creature wears has that creature\'s picture and TAKE IT FROM (its name) under it, and what it replaces; a free one has neither; the word WORN is on no card', () => {
            ok(S, 'the probe produced nothing'); same(S.err, undefined, 'the probe threw'); same(S.put.join(), 'true,true,true,true', 'the cards went on'); same(S.start, 'ember_plating+flanker thorns+- follow_up+-', 'who wears what');
            same(S.all.ember.on, 'TAKE IT FROMQUILLSTONE', 'EMBER PLATING'); same(S.all.follow.on, 'TAKE IT FROMRIFT MIMIC', 'FOLLOW-UP'); same(S.all.ember.rep, 'REPLACES THORNS', 'what it replaces'); ok(S.all.ember.pic > 300, 'the wearer is not drawn: ' + S.all.ember.pic + ' px');
            same(S.all.free.on + S.all.free.other, 'false', 'a free card'); for (const k in S.all) same(S.all[k].band, false, 'WORN still shows on ' + k);
        });
        check(w + ' x ' + h + ': the free cards first, then those on others; ALL, FREE and ON OTHERS show their own, the first of them in the middle; tabs a finger can hit; the line under the card, inside the box', () => {
            const oth = ['ember_plating', 'flanker', 'follow_up']; same(S.order.slice(-3).sort().join(), oth.join(), 'the last three'); same(S.tabs.join('|'), `ALL${S.order.length}|FREE${S.order.length - 3}|ON OTHERS3`, 'the tabs');
            same(S.others.slice().sort().join(), oth.join(), 'ON OTHERS'); same(S.sel, 'ON OTHERS3', 'the tab lit'); same(S.ctr, S.others[0], 'the card in the middle'); same(S.free.join(), S.order.slice(0, -3).join(), 'FREE'); same(S.back, S.order.length, 'ALL again');
            same(S.fit.inBox, true, 'the line is outside the box'); same(S.fit.underCard, true, 'the line covers the card'); ok(S.fit.tabH >= 40, 'a tab is ' + S.fit.tabH + ' px tall'); same(S.fit.box, true, 'the box runs off the screen');
        });
        check(w + ' x ' + h + ': all along the row, and under each tab, the panel, the column at the left, the close button and every card\'s place keep one size; only the cards near the middle are drawn', () => {
            const k = Object.keys(S.sizes); same(k.length, 1, 'sizes the screen took: ' + k.join('  |  ')); ok(Object.values(S.sizes)[0] > 20, 'too few looks: ' + Object.values(S.sizes)[0]); ok(S.near >= 3 && S.near <= 7, 'cards drawn at once: ' + S.near);
        });
        check(w + ' x ' + h + ': a tap moves it: on this creature, off the other, whose tab on the roster is empty at once; EQUIP NOW says whom it comes off, and came off', () => {
            same(S.moved, '-+flanker ember_plating+- follow_up+-', 'after the tap'); same(S.open, false, 'the library closes'); same(S.qTabs0, 'EMBER PLATING|FLANKER', 'the other\'s tabs before'); same(S.qTabs1, 'EMPTY|FLANKER', 'the other\'s tabs after');
            ok(/IT COMES OFF RIFT MIMIC/.test(S.enNote), 'EQUIP NOW before: ' + S.enNote); same(S.enSaid, 'FOLLOW-UP ON · QUILLSTONE · CARD 1 · OFF RIFT MIMIC', 'EQUIP NOW after'); same(S.enOn, 'follow_up+flanker ember_plating+- -+-', 'who wears what now');
        });
    }
    console.log(failures ? `\n${failures} failing` : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
