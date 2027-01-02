// THE FAN (js/cardfan.js; docs/INSTINCT-BATTLES.md §9.8; the owner, 2026-12-05: "I like number one fan", the level indicator moved to the left): with the deck, in your round,
// the hand as giant cards fanned along the bottom, the squad's chips stacked at the left; a tap raises a card, a drag plays it as the pop-up's cards are played; ?fan=off the pop-up as it was.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { FOE } = require('./testfoe.js');
const ROOT = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
const CARD_BATTLE_FLOOR_SLACK = 8;   // (a hex 60 of the floor's units across, a tile; the bar's words at most this much narrower, so a little floor shows round them)
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser at an old iPad's size (software WebGL), as tests/testchamber.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post, size) { const r = onePage(query, post, size); return r && r.none ? onePage(query, post, size) : r; }
function onePage(query, post, size) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>if (typeof CARD_BATTLE !== "undefined") CARD_BATTLE.diceShow = false;' + FOE + '</script><script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=' + (size || '1024,768'), '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__tc"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
// a battle in the test chamber with the deck, opened on your round with a hand of FIRE and ICE, HEAVY BLOW, FOCUS, SEEP and BLOCK; then `body` (it fills `out`)
const BATTLE = body => `window.__errs = []; if (typeof CARD_BATTLE !== 'undefined') CARD_BATTLE.oneHand = false;   /* (ONE HAND has a suite of its own, tests/onehand.js; these are the bank's) */ if (typeof CARD_BATTLE !== 'undefined') CARD_BATTLE.speedFast = Infinity;   /* (SPEED, 2026-12-05: these checks run with one action point each, as tests/cardbattle.js's older ones) */ window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state };
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true;
    var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), tcm = tcc[Math.floor(tcc.length * 0.8)], es = [__foe(tcm[0], tcm[1], { level: 1 }), __foe(tcm[0] + 1, tcm[1] + 1, { level: 1 })], a = es[0];   /* (two enemies, robots' forms, tests/testfoe.js: the chamber's two worker ants till the creatures went, 2026-12-11) */ player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y;
    out.chose = cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);   /* (where a card stands, not where it is easing to or rising from) */
    _cb.en.hand = ['fire', 'ice']; _cb.tc.hand = ['heavy_blow', 'focus', 'seep', 'perfect_block']; _cb.popPick = player;   /* (PERFECT BLOCK in BLOCK's place: no BLOCK card in the hand since 2026-12-11) */ step(2); cardBattleScreen();
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    var mid = function (el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(60, r.height / 2)]; };
    var ptr = function (type, at, el) { (el || document.elementFromPoint(at[0], at[1]) || document.body).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: at[0], clientY: at[1] })); };
    var card = function (id) { return QA('#cbFan .cf-card').filter(function (c) { return c.dataset.id === id || (id === 'block' && c.dataset.kind === 'block'); })[0]; };
    ${body}
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`;

(async () => {
    group('THE CODE');
    check('EVERY ATTACK A DRAGGED CARD CAN GO ON IS LIT (the owner, 2027-01-01: "It should show all the [attacks] that can be modified"): the hand marks each card a dragged card can be let go on (a MODIFY card: the basic attack, the SECONDARY and the ULTIMATE; a block card: BLOCK), ready or not, and rings it; where a picked follower\'s own attacks stand in the row no second set is raised over them', () => {
        const c = rd('js/cardfan.js'), g = rd('game.html');
        if (!/return C\.guard \? k === "block" : !!C\.attack && \(k === "basic" \|\| k === "move" \|\| k === "ult"\);/.test(c)) throw new Error('what a dragged card can go on');
        if (!/c\.classList\.toggle\("cf-takes", !!D && D\.card !== c && !c\.classList\.contains\("lifted"\) && _cfKeep\(c, D\)\)/.test(c) || /cf-takes[^;]*\.ready/.test(c)) throw new Error('each is marked, ready or not');
        if (!/if \(_cfOwnRow\(f\)\) return;/.test(c)) throw new Error('no second set over the row'); if (!/#cbScreen #cbFan \.cf-card\.cf-takes \{ outline: \d+px solid #[0-9a-f]{6};/.test(g)) throw new Error('the ring in the page');
    });
    check('js/cardfan.js is loaded after the battle\'s code; cardBattleScreen hands it the column it made and whether it is away; a card of the fan is the one shown\'s when it is lifted', () => {
        const h = rd('game.html'), c = rd('js/cardbattle.js'), f = rd('js/cardfan.js');
        ok(h.indexOf('src="js/cardfan.js') > h.indexOf('src="js/cardbattle.js') && h.indexOf('src="js/cardfan.js') > h.indexOf('src="js/cardsui.js'), 'the load order');
        ok(/if \(typeof cardFanSync === "function"\) cardFanSync\(E, cols\.length \? cols\[0\]\.html : "", !\(T0 && T0\.who === "you" && \(cur \|\| held\)\)\);/.test(c), 'the fan made from the pop-up\'s column, up while END TURN is waited for');
        ok(/f = \(col && col\._f\) \|\| \(typeof cardFanUnit === "function" \? cardFanUnit\(card\) : null\)/.test(c), 'a card of the fan lifted as the pop-up\'s');
        ok(/function cardFanOn\(\) \{ return typeof cardBattleDeckOn === "function" && cardBattleDeckOn\(\) && !\(typeof location !== "undefined" && \/\[\?&\]fan=off/.test(f), 'on with the deck, ?fan=off off');
        ok(/if \(typeof cardAuraDraw === "function"\) cardAuraDraw\(V\);[^\n]*\n    if \(typeof cardUltDraw === "function"\) cardUltDraw\(V\);[^\n]*\n(    if \(typeof techSecondDraw[^\n]*\n)?    if \(typeof cardShapeDraw === "function"\) cardShapeDraw\(V\);/.test(c), 'the auras drawn first: under a field\'s squares and the dragged card\'s (js/cardbattle.js cardBattleFloorDraw, since 2026-12-19)');
        ok(/function cardAuraOn\(\) \{ return typeof cardBattleDeckOn === "function" && cardBattleDeckOn\(\) && !\(typeof location !== "undefined" && \/\[\?&\]aura=off/.test(f), 'the auras with the deck, ?aura=off off');
        ok(/card\.classList\.contains\("placed"\)\) \{ ev\.preventDefault\(\); ev\.stopPropagation\(\); if \(cardBattleTcRefund\(f, card\.dataset\.id \|\| null\) && typeof sfx === "function"\) sfx\("undo"\); return; \}/.test(c) && /typeof _cbHasBack === "function" && _cbHasBack\(f\)/.test(f), 'a placed card tapped is taken back; a chip opens one with something to take back');
        ok(/_cdCard\(o, ""\)/.test(f) && /energyCardOf\(id, maker\)/.test(f) && /tacticCardOf\(t\)/.test(f), 'the hand drawn as the CARDS screen\'s cards');
    });
    check('its look: the pop-up hidden under it, its place kept; every card the one card face, flat (docs/CARD-READABILITY.md §9 step 4, build 2026-11-17ja); a follower\'s own cards too, the pop-up card\'s parts hidden under the face; the cube\'s options their own look', () => {
        const h = rd('game.html'), f = rd('js/cardfan.js');
        ok(/#cbScreen\.cf-on \.cb-band \{ visibility: hidden; \}/.test(h), 'the pop-up hidden, its place kept');
        ok(/:is\(#cardsRoot, #cardPick, #cbFan(, #cbPile)?(, #nrRoot)?(, #cardEquip)?\) \.cd-art \{/.test(h) && /:is\(#cardsRoot, #cardPick, #cbFan(, #cbPile)?(, #nrRoot)?(, #cardEquip)?\) \.cd-fcard \.cd-art \{ perspective: none;/.test(h), 'the card\'s face, flat');
        ok(/#cbScreen #cbFan \.cf-card\.cf-faced > :not\(\.cf-face\):not\(\.cb-liquid\):not\(\.cf-st\)(:not\(\.cf-tfwho\))? \{ display: none !important; \}/.test(h), 'an own card\'s old parts hidden, the liquid border and the tab kept');
        ok(/if \(_cfFace\(d, who\)\) \{ _cfDmg\([^;]*\); rise\(d\); el\.appendChild\(d\); continue; \}/.test(f) && /d\.dataset\.kind === "option"\) return false;/.test(f), 'an own card on the face; the cube\'s options not');
        ok(/!\/\^\(FREE\|READY\|\\d\+ ENERGY\)\$\/\.test\(String\(st\.textContent\)\.trim\(\)\)/.test(f), 'no tab that only says what the gem says');
    });

    group('IN A REAL BROWSER (an old iPad\'s 1024 x 768)');
    const R = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var F = Q('#cbFan'); out.fan = !!F; out.on = Q('#cbScreen').classList.contains('cf-on'); out.band = getComputedStyle(Q('#cbScreen .cb-band')).visibility;
    out.cards = QA('#cbFan .cf-card').map(function (c) { return c.dataset.kind + ':' + (c.dataset.id || '') + (c.classList.contains('ready') ? '+' : '-'); }).join(' ');
    out.faces = QA('#cbFan .cf-hand').filter(function (c) { return c.querySelector('.cd-fcard .fc-card .fc-band'); }).length;
    out.bands = QA('#cbFan .cf-hand').map(function (c) { var b = c.querySelector('.fc-band'); return b ? b.textContent.replace(/\\s+/g, ' ').trim().split(' ')[0] : '-'; }).join();
    out.gems = QA('#cbFan .cf-hand').map(function (c) { var g = c.querySelector('.fc-cost'); return g ? g.textContent.replace(/\\s+/g, ' ').trim() : '-'; }).join();
    out.chips = QA('#cbFan .cf-chip').map(function (c) { return c.textContent.replace(/\\s+/g, ' ').trim(); });
    out.chipNow = (Q('#cbFan .cf-chip.now') || {}).textContent || '';
    var cs = QA('#cbFan .cf-card'), r = cs.map(function (c) { return c.getBoundingClientRect(); });
    out.big = Math.round(Math.min.apply(null, r.map(function (b) { return b.height; }))); out.inScreen = r.every(function (b) { return b.bottom > 700 && b.top > 400; });
    out.order = r.every(function (b, i) { return i === 0 || b.left > r[i - 1].left; }); out.middleHigher = r[1].top < r[0].top && r[2].top < r[3].top;   /* (four cards: the energy is the bank's since 2026-12-20, not the hand's) */
    out.st = QA('#cbFan .cf-st').map(function (e) { return e.getAttribute('aria-label') || e.textContent; }).join(' / '); out.stSeen = QA('#cbFan .cf-st').map(function (e) { return e.textContent + '|' + e.querySelectorAll('svg').length; }).join(' / '); out.stCut = QA('#cbFan .cf-st').filter(function (e) { return e.scrollWidth > e.clientWidth + 1; }).map(function (e) { return e.textContent; }).join(' / ');
    // THE AURAS: every follower lit (an energy card goes on any); drawn as a light on each one's hex
    var anm = function (L) { return L.map(function (u) { return _cbSquad().indexOf(u) >= 0 ? u.role : _cb.foes.indexOf(u) >= 0 ? 'foe' : '?'; }).sort().join(); };
    out.aura0 = anm(cardAuraUpdate(true));   /* (nothing held: no light, the owner, 2026-12-28) */ _cbDrag = { kind: 'energy', id: _cb.en.hand[0] }; out.auraHeld = anm(cardAuraUpdate(true)); var ng = 0, og = ctx.createRadialGradient; ctx.createRadialGradient = function () { ng++; return og.apply(ctx, arguments); }; try { cardBattleReticles(); } finally { ctx.createRadialGradient = og; _cbDrag = null; } out.auraDrawn = ng; out.auraLetGo = anm(cardAuraUpdate(true));
    // a tap on FOCUS: it rises, straight, and nothing is played
    var fc = card('focus'), at = mid(fc), h0 = _cb.tc.hand.join(); ptr('pointerdown', at, fc); ptr('pointerup', at); step(1);
    out.tapUp = card('focus').classList.contains('cf-up'); out.tapStraight = /rotate\\(0(\\.0+)?deg\\)/.test(card('focus').style.transform); out.tapKept = _cb.tc.hand.join() === h0; out.tapNoDrag = _cbDrag === null;
    out.tapHigher = card('focus').getBoundingClientRect().top < card('seep').getBoundingClientRect().top - 60;
    out.auraFocus = anm(cardAuraUpdate(true));   // (FOCUS risen: a Mage's class card, free on the Mage and 1 from the hand on any other since 2026-12-06: every one of yours)
    // ICE dragged onto the Mage's chip: the Mage has it, the hand has it no more
    var mage = (_cb.squad || []).findIndex(function (f) { return f.role === 'sniper'; }), ice = Q('#cbBank .cbk-orb[data-id="ice"]'), from = mid(ice),   /* (ICE: an orb of THE ENERGY BANK at the top left, 2026-12-20; it was a card of the hand) */ chip = QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(mage); })[0], to = mid(chip);
    ptr('pointerdown', from, ice); for (var k = 1; k <= 6; k++) ptr('pointermove', [from[0] + (to[0] - from[0]) * k / 6, from[1] + (to[1] - from[1]) * k / 6]); ptr('pointerup', to);
    out.mageEnergy = cardBattleEnergyOf(_cb.squad[mage]).join(); out.handAfter = _cb.en.hand.join(); step(2); cardBattleScreen();
    out.mageChip = (QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(mage); })[0] || {}).textContent || '';
    // the Brawler's chip tapped: it is shown, its ATTACK MOVES in the hand's place, the switch (TACTIC CARDS) at the end, each rising in
    var bf = _cbSquad().filter(function (f) { return f.role === 'brawler'; })[0], bq = _cbSq(bf), tk = {}; _cb.slots.forEach(function (v) { tk[cardHexKey(v.x, v.y)] = 1; });
    out.auraNear = cardHexNb(bq[0], bq[1]).some(function (h) { if (tk[cardHexKey(h[0], h[1])]) return false; _cb.slots.set(a, { x: h[0], y: h[1] }); a.x = a.targetX = h[0]; a.y = a.targetY = h[1]; return _cbCanHit(bf, a, 'basic', null); });
    var bi = (_cb.squad || []).findIndex(function (f) { return f.role === 'brawler'; }); var bch = QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); })[0]; bch.click(); step(2); cardBattleScreen();
    out.auraShown = anm(cardAuraUpdate(true)); _cbDrag = { kind: 'basic', id: null }; out.auraBrawler = anm(cardAuraUpdate(true)); _cbDrag = null; out.shown = _cbEls.popF === _cb.squad[bi]; out.own = QA('#cbFan .cf-own').map(function (c) { return c.dataset.kind; }).join();
    var kinds = function () { return QA('#cbFan .cf-card').map(function (c) { return c.classList.contains('cf-flip') ? 'FLIP:' + c.textContent.replace('TAP TO SWITCH', '').replace(/[^A-Z ]/g, '').trim() : c.classList.contains('cf-own') ? 'own' : c.classList.contains('cf-hand') ? 'hand' : '?'; }).join(); };
    out.ownFace = QA('#cbFan .cf-own').map(function (c) { var n = c.querySelector('.cf-face .fc-name'), b = c.querySelector('.cf-face .fc-band'), k = c.querySelector('.cf-face .fc-kind'), old = c.querySelector('.cb-nm'); return c.dataset.kind + ':' + (c.classList.contains('cf-faced') ? 'faced' : 'not') + ':' + (b ? b.textContent.replace(/\\s+/g, ' ').trim() : '-') + ':' + (n ? n.textContent : '-') + ':' + (k ? k.textContent.replace(/\\s+/g, ' ').trim() : '-') + ':' + (old && getComputedStyle(old).display); }).join(' | ');
    out.ownView = kinds(); out.ownPop = QA('#cbFan .cf-own.cf-pop').length; out.ownArt = QA('#cbFan .cf-own').map(function (c) { var a = c.querySelector('.cb-art'); return c.dataset.kind + ':' + (a ? (/url[(]/.test(a.style.backgroundImage) ? 'pic' : 'cls:' + a.className + ':' + a.getAttribute('style')) : 'none') + (c.classList.contains('cf-lent') ? '+lent' : ''); }).join(); out.brawlerForm = (_cb.squad[bi].evolved || 'unevolved') + ' lv ' + _cb.squad[bi].level;
    // THE SWITCH tapped: the hand comes back (ATTACK MOVES at its end), its energy lights the squad again; tapped again, the attacks
    var fl = Q('#cbFan .cf-flip'), fat = mid(fl); out.shade = !!Q('#cbFan .cf-shade') && getComputedStyle(Q('#cbFan .cf-shade')).pointerEvents; ptr('pointerdown', fat, fl); ptr('pointerup', fat); step(1); out.handView = kinds(); out.auraFlip = anm(cardAuraUpdate(true)); out.flipShown = _cbEls.popF === _cb.squad[bi];
    var bF = _cb.squad[bi], liveF = (_cb.foes || []).filter(_cbFoeOk); out.itsCards = QA('#cbFan .cf-hand').map(function (c) { return c.dataset.kind + ':' + (c.dataset.id || ''); }).join();
    out.itsCan = (_cb.tc.hand || []).filter(function (id) { var k = id === 'block' ? 'block' : 'chance'; return _cfMayPlay(bF, k, k === 'block' ? null : id, liveF); }).map(function (id) { return (id === 'block' ? 'block:' : 'chance:' + id); }).join();
    fl = Q('#cbFan .cf-flip'); fat = mid(fl); ptr('pointerdown', fat, fl); ptr('pointerup', fat); step(1); out.backOwn = kinds();
    // YOU tapped: back to your hand, no own cards (the null class has none)
    Q('#cbFan .cf-chip[data-you]').click(); step(2); cardBattleScreen(); out.back = _cbEls.popF === player; out.youView = kinds();
    // END TURN: the round plays out, the fan goes away
    out.ordered = cardBattlePlay(_cb.squad[bi], 'basic', null, a); out.ended = cardBattleEndTurn(); out.endWho = []; for (var j = 0; j < 400 && !(_cb.turn && _cb.turn.who !== 'you'); j++) step(1); out.endWho = _cb.turn && _cb.turn.who; cardBattleScreen(); out.away = Q('#cbFan').classList.contains('away'); out.auraAway = cardAuraUpdate(true).length; out.bandAway = Q('#cbScreen .cb-band').classList.contains('away');`));
    if (!R) console.log('  (no Chromium here: the real-browser checks are skipped)');
    else {
        check('the page started, the battle opened on your round, nothing threw', () => { same(R.threw, undefined, 'threw'); same(R.chose, true, 'the battle'); same((R.errs || []).length, 0, 'page errors: ' + (R.errs || []).join(' | ')); });
        check('the fan is on and the pop-up hidden; the hand is four big cards (the energy in the bank), each a CARDS-screen face, in order, fanned (the middle higher), in the bottom of the screen', () => {
            same(R.fan && R.on, true, 'the fan'); same(R.band, 'hidden', 'the pop-up');
            same(R.cards, 'chance:heavy_blow+ chance:focus+ chance:seep+ chance:perfect_block+', 'the cards (+ ready, - not now: HEAVY BLOW, FOCUS and PERFECT BLOCK free on their class, SEEP paid by the bank, THE HAND PAYS TOO); no energy card (the bank\'s since 2026-12-20)'); same(R.faces, 4, 'faces');
            ok(R.big >= 200, 'giant: ' + R.big + ' points high'); same(R.inScreen, true, 'in the bottom of the screen'); same(R.order, true, 'left to right'); same(R.middleHigher, true, 'fanned');
            ok(/1 ENERGY · 1 FROM BANK/.test(R.st) && !/(^| \/ )(FREE|READY|\d+ ENERGY)( \/ |$)/.test(R.st), 'what each asks, over its top, only what the gem does not say (FREE is the gem\'s since step 4; SEEP 1 from the hand): ' + R.st); same(R.stCut, '', 'no tab cut off'); ok(/(^| \/ )1 FROM BANK\|1( \/ |$)/.test(R.stSeen), 'in the glass look the tab shows the bank\'s part alone, with its icon (2026-12-25): ' + R.stSeen);
        });
        check('THE ONE CARD FACE (CARD-READABILITY §9 step 4): each hand card\'s type in its band, its cost in its gem; a follower\'s attacks ACTION, with their names and kinds, the old parts hidden', () => {
            same(R.bands, 'MODIFY,ACTION,MODIFY,MODIFY', 'the bands (PERFECT BLOCK a MODIFY card, on the block, 2026-12-11; no ATTACH: no energy card in the hand since 2026-12-20)'); ok(/^-?,?/.test(R.gems) && /FREE/.test(R.gems) && /1/.test(R.gems), 'the gems: ' + R.gems);
            ok(/^basic:faced:ACTION:[^:]+:BASIC ATTACK[^:]*:none \| move:faced:ACTION:[^:]+:SECONDARY[^:]*:none \| block:faced:ACTION:BLOCK:BLOCK:none$/.test(R.ownFace), 'the Brawler\'s own cards, its BLOCK last (every follower\'s own since 2026-12-11): ' + R.ownFace);
        });
        check('the squad\'s chips stacked at the left with their words; YOU first and shown', () => {
            same(R.chips.length, 4, 'chips'); ok(/^YOU.*YOUR HAND/.test(R.chips[0]), 'YOU: ' + R.chips[0]); ok(R.chips.slice(1).every(c => /LV \d+ · \d+\/\d+ · NO ENERGY/.test(c)), 'the followers: ' + R.chips.join(' | ')); ok(/^YOU/.test(R.chipNow), 'shown: ' + R.chipNow);
        });
        check('a tap on a card raises it straight above the others, and nothing is played', () => { same(R.tapUp, true, 'risen'); same(R.tapStraight, true, 'straight'); same(R.tapHigher, true, 'above'); same(R.tapKept, true, 'the hand kept'); same(R.tapNoDrag, true, 'no drag left'); });
        check('an orb of the bank dragged onto a follower\'s chip goes on that follower (it was an energy card of the hand); its chip says so', () => { same(R.mageEnergy, 'ice', 'the Mage\'s energy'); same(R.handAfter, 'fire', 'the bank'); ok(/1 ENERGY/.test(R.mageChip), 'the chip: ' + R.mageChip); });
        check('a follower\'s chip tapped shows its ATTACK MOVES in the hand\'s place, rising in, the switch at the end (the owner, 2026-12-05: "Toggle only"); YOU tapped comes back to your hand; out of your round the fan goes away', () => {
            same(R.shown, true, 'shown'); same(R.own, 'basic,move,block', 'its own cards (no MOVE card since build 2026-11-17gq: the plate is dragged to move, the owner: "Remove the card"; its own BLOCK since 2026-12-11)'); same(R.ownView, 'own,own,own,FLIP:TACTIC CARDS', 'the fan: its attacks and its block, then the switch'); same(R.ownPop, 3, 'rising in'); same(R.ownArt, 'basic:none,move:none,block:none', 'an unevolved form (' + R.brawlerForm + ') has no attack pictures (the 22 evolved forms have: ATTACK-CARD-ART.md), so none is lent');
            same(R.back, true, 'YOU'); same(R.youView, 'hand,hand,hand,hand', 'YOU: your hand of four cards (the cube has no own cards, so no switch)'); same(R.away, true, 'away (ordered ' + R.ordered + ', ended ' + R.ended + ', ' + R.endWho + ', the pop-up ' + R.bandAway + ')'); same(R.bandAway, true, 'the pop-up away too');
        });
        check('THE SWITCH, a shadowy card in a greyed-out corner, shows the Brawler\'s TACTIC CARDS: no energy card (the owner: "they don\'t have energy cards in their hand"), only the hand\'s tactic cards it can play now ("Ones it can play now"); ATTACK MOVES at the end; tapped again, its attacks', () => {
            same(R.shade, 'none', 'the corner shaded, letting taps through'); ok(/^(hand,)*FLIP:ATTACK MOVES$/.test(R.handView), 'its tactic side: ' + R.handView); ok(!/energy/.test(R.itsCards), 'no energy card: ' + R.itsCards);
            same(R.itsCards, R.itsCan, 'the hand\'s cards it can play now'); same(R.flipShown, true, 'the Brawler still shown'); same(R.backOwn, 'own,own,own,FLIP:TACTIC CARDS', 'its attacks and its block again');
            ok(!/camper|sniper/.test(R.auraFlip), 'the light only for what is in sight (no energy card lighting the others): ' + R.auraFlip);
        });
        check('THE AURAS (the owner, 2026-12-05: "that tile for the creature should light up with an aura"): each one a card in sight can go on lit on its hex; a card picked up narrows it; an enemy the shown one\'s attack would land on; none out of your round', () => {
            same(R.aura0, '', 'ONLY WHILE A CARD IS HELD (the owner, 2026-12-28: "Only show the cyan tiles while I\'m holding a card"): your round opens with nothing held, no light'); same(R.auraHeld, 'brawler,camper,sniper', 'an energy card held: it goes on any of yours'); ok(R.auraDrawn >= 3, 'drawn on their hexes (' + R.auraDrawn + ')'); same(R.auraLetGo, '', 'let go: out again');
            same(R.auraFocus, 'brawler,camper,sniper', 'FOCUS risen: a Mage\'s class card, which any of yours can play now (free on the Mage, 1 from the hand on the others: 2026-12-06; it was the Mage alone)'); same(R.auraNear, true, 'an ant moved next to the Brawler');
            same(R.auraShown, '', 'the Brawler shown, none of its cards held: no light'); ok(/foe/.test(R.auraBrawler), 'the Brawler shown, its basic attack card held: the ant its basic hit lands on: ' + R.auraBrawler); same(R.auraAway, 0, 'out of your round');
        });
    }
    const OFF = realPage('dev&testchamber&engine=3d&battles=cards&instinct&fan=off', BATTLE(`out.aura0 = cardAuraUpdate(true).length; _cbDrag = { kind: 'energy', id: _cb.en.hand[0] }; out.aura = cardAuraUpdate(true).length; _cbDrag = null; out.fan = !!Q('#cbFan'); out.on = Q('#cbScreen').classList.contains('cf-on'); out.band = getComputedStyle(Q('#cbScreen .cb-band')).visibility; out.strip = QA('#cbScreen .cb-band .cb-enh .cb-card').length;`));
    if (OFF) check('?fan=off: the pop-up as it was (its strip of small cards), no fan', () => { same(OFF.aura0, 0, 'nothing held: no light'); same(OFF.aura, 3, 'the auras without the fan, an energy card held'); same(OFF.threw, undefined, 'threw'); same(OFF.fan, false, 'a fan'); same(OFF.on, false, 'cf-on'); same(OFF.band, 'visible', 'the pop-up'); same(OFF.strip, 6, 'the strip\'s cards'); });

    // THE HAND PAYS TOO and TAKING A TACTIC CARD BACK (the owner, 2026-12-05): one energy on a follower and one in the hand pay a card of 2; a card placed on a follower is among its cards, tapped to take back
    const TB = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var by = function (r) { return _cbSquad().filter(function (f) { return f.role === r; })[0]; }, br = by('brawler'), cp = by('camper'), bi = _cb.squad.indexOf(br);
    var bq = _cbSq(br), tk = {}; _cb.slots.forEach(function (v) { tk[cardHexKey(v.x, v.y)] = 1; });
    out.near = cardHexNb(bq[0], bq[1]).some(function (h) { if (tk[cardHexKey(h[0], h[1])]) return false; _cb.slots.set(a, { x: h[0], y: h[1] }); a.x = a.targetX = h[0]; a.y = a.targetY = h[1]; return _cbCanHit(br, a, 'basic', null); });
    _cb.tc.hand.push('corrode'); _cb.en.hand = ['fire', 'ice']; cardBattleAttach('fire', br); step(2); cardBattleScreen();   /* (CORRODE, 2 for any follower: HEAVY BLOW is free on a Brawler since 2026-12-06) */
    var hb = cardBattleCards(br).filter(function (c) { return c.id === 'corrode' && c.hand; })[0]; out.hbReady = hb.ready; out.hbSt = hb.st;
    out.placed = cardBattlePlay(br, 'chance', 'corrode', a); out.paidHand = _cb.en.hand.join(); out.paidOn = cardBattleEnergyOf(br).join(); out.orders = _cb.orders.length; out.mod = (br._cbMod && br._cbMod.name) || (br._cbMods && br._cbMods[0] && br._cbMods[0].C.name);   /* (CARD TYPES: a MODIFY card on the attack it was dropped on, its basic hit here) */ out.acted = _cb.acted.has(br); out.inst = cardBattleInstinct().arc;
    var ch = QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); })[0]; ch.click(); step(2); cardBattleScreen(); out.shown = _cbEls.popF === br;
    out.own = QA('#cbFan .cf-own').map(function (c) { return (c.dataset.id || c.dataset.kind) + (c.classList.contains('placed') ? '[placed]' : '') + (c.classList.contains('queued') ? '[queued]' : ''); }).join();
    var pc = Q('#cbFan .cf-own.placed'); out.placedSt = pc ? pc.querySelector('.cb-st').innerText.replace(/\\s+/g, ' ').trim() : ''; if (pc) { ptr('pointerdown', mid(pc), pc); ptr('pointerup', mid(pc), pc); } step(2); cardBattleScreen();
    out.backHand = _cb.en.hand.slice().sort().join(); out.backOn = cardBattleEnergyOf(br).length; out.backTc = _cb.tc.hand.indexOf('corrode') >= 0; out.backOrders = _cb.orders.length; out.backMod = !!br._cbMod || !!(br._cbMods && br._cbMods.length); out.backActed = _cb.acted.has(br); out.backInst = cardBattleInstinct().arc; out.backOwn = QA('#cbFan .cf-own.placed').length;
    _cb.en.hand = ['ice']; _cb.tc.hand.push('perfect_block'); out.guard = cardBattlePlay(cp, 'chance', 'perfect_block', null); out.guardOn = [_cb.acted.has(cp), !!cp._cbBlock, !!_cb.guarded].join();
    out.guardBack = cardBattleTcRefund(cp, 'perfect_block'); out.guardOff = [_cb.acted.has(cp), !!cp._cbBlock, !!_cb.guarded, _cb.en.hand.join()].join();
    _cb.en.hand = ['ice', 'ice']; _cb.tc.hand.push('rally'); out.rally = cardBattlePlay(cp, 'chance', 'rally', null); out.rallyList = cardBattleTcPlaced(cp).join(); out.rallyBack = cardBattleTcRefund(cp, 'rally');
    _cb.en.hand = ['fire', 'fire', 'fire']; _cb.tc.hand.push('quick_step'); out.adr = cardBattlePlay(br, 'chance', 'quick_step', null); out.adrExtra = br._cbExtra;
    var tiles = function () { step(2); cardBattleScreen(); return QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); }).map(function (c) { var t = c.querySelector('.cf-tag'), rs = c.querySelector('.cf-reset'); return (c.getAttribute('data-n') || '-') + ':' + (c.classList.contains('now') ? 'now' : c.classList.contains('held') ? 'held' : 'next') + ':' + (t ? t.textContent : '') + (rs ? ':R' + (rs.getAttribute('data-n') || '') : ''); }).join(' | '); };   /* (TWO ROSTER TILES, 2026-12-19: the plates of one follower) */
    _cb.popPick = br; out.tiles0 = tiles(); out.deckLine = (Q('#cbFan .cf-deck') || {}).textContent || '';
    cardBattlePlay(br, 'basic', null, a); _cb.popPick = br; out.tiles1 = tiles(); cardBattlePlay(br, 'basic', null, a); out.tiles2 = tiles();
    var r2 = QA('#cbFan .cf-reset').filter(function (b) { return b.getAttribute('data-i') === String(bi) && b.getAttribute('data-n') === '2'; })[0]; if (r2) r2.click(); out.tilesR = tiles() + ' / ' + _cb.orders.filter(function (o) { return o.f === br; }).length; cardBattlePlay(br, 'basic', null, a);
    out.adrOrders = _cb.orders.filter(function (o) { return o.f === br; }).length;
    out.adrNo = cardBattleTcRefund(br, 'quick_step'); out.adrSay = _cb.say && _cb.say.text; cardBattleUnorder(br); out.adrYes = cardBattleTcRefund(br, 'quick_step'); out.adrAfter = [br._cbExtra, _cb.acted.has(br), _cb.orders.length, _cb.en.hand.length].join();
    out.ended = cardBattleEndTurn(); out.afterEnd = cardBattleTcPlaced(br).length;`));
    if (TB) {
        check('THE HAND PAYS TOO (the owner, 2026-12-05: "one energy on a follower and one energy in your hand, the [...] tactic card, should light up and use your energy"): CORRODE (2) with one on the Brawler and one in the hand is ready, and paid from both', () => {
            same(TB.threw, undefined, 'threw'); same((TB.errs || []).length, 0, 'page errors: ' + (TB.errs || []).join(' | ')); same(TB.near, true, 'an ant beside the Brawler');
            same(TB.hbReady, true, 'ready'); ok(/^2 ENERGY · 1 FROM BANK/.test(TB.hbSt), 'what it says: ' + TB.hbSt);
            same(TB.placed, true, 'placed'); same(TB.paidHand, '', 'the hand\'s card spent'); same(TB.paidOn, '', 'the Brawler\'s spent'); same(TB.mod, 'CORRODE', 'on its next basic hit'); same(TB.orders, 1, 'its basic order at the ant'); ok(/^cards:[a-z_]+@0$/.test(TB.inst), 'counted for Instinct: an ATTACK card on it, its attack to come (ARCHETYPES, 2026-12-28; its element\'s count till then): ' + TB.inst);
        });
        check('TAKING A TACTIC CARD BACK (the owner, 2026-12-05: "you then see it in the followers little action menu, and you can [...] refund it there, and the energy spent on it this turn will be returned to the hand"): the chip of one with its order opens its cards; the placed card is there; a tap takes it back', () => {
            same(TB.shown, true, 'its chip opened it, though it has its order'); ok(/corrode\[placed\]/.test(TB.own) && /basic\[queued\]/.test(TB.own), 'its cards: ' + TB.own); same(TB.placedSt, 'PLACED · TAP TO REFUND', 'what it says');
            same(TB.backHand, 'fire,ice', 'both energy cards to the hand'); same(TB.backOn, 0, 'none left on it'); same(TB.backTc, true, 'the card back in the hand'); same(TB.backOrders, 0, 'its basic order gone with it'); same(TB.backMod, false, 'no twist on it'); same(TB.backActed, false, 'its action point its own'); same(TB.backInst, '', 'Instinct\'s count back'); same(TB.backOwn, 0, 'no longer among its cards');
        });
        check('a guard taken back gives its action point back; a card that did its work at once (RALLY) cannot be; QUICK STEP whose second order is given: that order first; after END TURN nothing can be', () => {
            same(TB.guard, true, 'PERFECT BLOCK placed'); same(TB.guardOn, 'true,true,true', 'its action, its block, a guard on'); same(TB.guardBack, true, 'taken back'); same(TB.guardOff, 'false,false,false,ice', 'its action point back, no block, the energy in the hand');
            same(TB.rally, true, 'RALLY placed'); same(TB.rallyList, '', 'not among its cards'); same(TB.rallyBack, false, 'not taken back');
            same(TB.adr, true, 'QUICK STEP placed'); same(TB.adrExtra, 1, 'a second action point'); same(TB.adrOrders, 2, 'two orders'); same(TB.adrNo, false, 'refused'); ok(/SECOND ORDER FIRST/.test(TB.adrSay || ''), 'why: ' + TB.adrSay);
            same(TB.tiles0, '1:now:1ST \u00b7 WAITING:R1 | 2:next:2ND \u00b7 WAITING', 'TWO ROSTER TILES (2026-12-19; the owner: "a second roster tile for that follower"): placed, its two plates, 1ST and 2ND, each saying what it holds (RESET on the 1ST: the card can be taken back)'); same(TB.tiles1, '1:held:1ST \u00b7 BASIC ATTACK:R1 | 2:now:2ND \u00b7 WAITING', 'its first order on the 1ST, the 2ND lit');
            same(TB.tiles2, '1:held:1ST \u00b7 BASIC ATTACK:R1 | 2:held:2ND \u00b7 BASIC ATTACK:R2', 'its second on the 2ND, a RESET on each'); same(TB.tilesR, '1:held:1ST \u00b7 BASIC ATTACK:R1 | 2:now:2ND \u00b7 WAITING / 1', 'RESET tapped on the 2ND plate: its second order alone back');
            ok(/^IN THE DECK \u00b7 \d+ CARDS? \u00b7 DRAW \d A ROUND/.test(TB.deckLine), 'the deck\'s line: one count and the draw (ONE DECK, 2026-12-19): ' + TB.deckLine);
            same(TB.adrYes, true, 'one order taken back: then it can be'); same(TB.adrAfter, '0,true,1,3', 'one action point, its one order, the three energy cards in the hand'); same(TB.ended, true, 'END TURN'); same(TB.afterEnd, 0, 'nothing to take back');
        });
    }

    // THE ATTACKS TOO (the owner, 2026-12-05: "The attacks also need to draw from the energy from the hand and be applicable or selectable [...] in the turn view"; the Ultimate as well: "Both attacks")
    const AT = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var by = function (r) { return _cbSquad().filter(function (f) { return f.role === r; })[0]; }, br = by('brawler'), sn = by('sniper'), bi = _cb.squad.indexOf(br), E = _cb.en;
    var bq = _cbSq(br), tk = {}; _cb.slots.forEach(function (v) { tk[cardHexKey(v.x, v.y)] = 1; });
    out.near = cardHexNb(bq[0], bq[1]).some(function (h) { if (tk[cardHexKey(h[0], h[1])]) return false; _cb.slots.set(a, { x: h[0], y: h[1] }); a.x = a.targetX = h[0]; a.y = a.targetY = h[1]; return _cbCanHit(br, a, 'basic', null); });
    var evolve = function (f) { var k = Object.keys(EVOLUTIONS).filter(function (k) { var e = EVOLUTIONS[k]; return !e.legacy && e.role === f.role && e.element !== 'water'; })[0]; f.evolved = k; f.element = EVOLUTIONS[k].element; f._moltAt = -9999; energyFill(f); return k; };   /* (evolved: its attacks cost energy and it has an Ultimate) */
    out.forms = evolve(br) + ',' + evolve(sn); step(1);
    var mv = cardBattleCards(br).filter(function (c) { return c.kind === 'move'; })[0]; out.mvId = mv && mv.id; var n = cardBattleCost(br, 'move', mv.id); out.n = n;
    var own = function (f, k) { var r = []; for (var i = 0; i < k; i++) r.push(f.element); return r; };
    E.on.clear(); if (n > 1) E.on.set(br, own(br, n - 1)); E.hand = ['ice']; step(1);
    var c = cardBattleCards(br).filter(function (x) { return x.kind === 'move'; })[0]; out.mvReady = c.ready; out.mvSt = c.st;
    E.hand = []; c = cardBattleCards(br).filter(function (x) { return x.kind === 'move'; })[0]; out.mvNo = [c.ready, c.st].join('|'); out.mvWhy = cardBattlePlay(br, 'move', mv.id, a); out.mvWhySay = _cb.say && _cb.say.text;
    E.hand = ['ice']; cardBattleScreen(); var ch = QA('#cbFan .cf-chip').filter(function (x) { return x.getAttribute('data-i') === String(bi); })[0]; if (ch) ch.click(); step(2); cardBattleScreen();
    var fc = QA('#cbFan .cf-own').filter(function (x) { return x.dataset.kind === 'move'; })[0]; out.fanReady = !!fc && fc.classList.contains('ready'); var fs = fc && (fc.querySelector('.cf-st') || fc.querySelector('.cb-st')); out.fanSt = fs ? (fs.getAttribute('aria-label') || fs.innerText).replace(/\\s+/g, ' ').trim() : ''; out.fanCut = !!fs && (fs.scrollWidth > fs.clientWidth + 1 || fs.scrollHeight > fs.clientHeight + 1); out.fanOver = !!fs && fs.getBoundingClientRect().top < fc.getBoundingClientRect().top + 4 && getComputedStyle(fs).position === 'absolute';
    out.ordered = cardBattlePlay(br, 'move', mv.id, a); out.oHand = E.hand.join(); out.oOn = cardBattleEnergyOf(br).length; out.oOrders = _cb.orders.length;
    cardBattleUnorder(br); out.uHand = E.hand.join(); out.uOn = cardBattleEnergyOf(br).length; out.uOrders = _cb.orders.length;
    var u = cardBattleCost(sn, 'ult'); out.u = u; E.on.clear(); E.on.set(sn, own(sn, u - 2)); E.hand = ['fire', 'ice']; step(1);
    var uc = cardBattleCards(sn).filter(function (x) { return x.kind === 'ult'; })[0]; out.ulReady = uc.ready; out.ulSt = uc.st;
    E.hand = ['fire']; uc = cardBattleCards(sn).filter(function (x) { return x.kind === 'ult'; })[0]; out.ulNo = [uc.ready, uc.st].join('|');
    E.hand = ['fire', 'ice']; out.ulOrdered = cardBattlePlay(sn, 'ult', null, a); out.ulHand = E.hand.join(); out.ulOn = cardBattleEnergyOf(sn).length;
    cardBattleUnorder(sn); out.ulBack = [E.hand.slice().sort().join(), cardBattleEnergyOf(sn).length].join('|');`));
    if (AT) check('THE ATTACKS TOO (the owner, 2026-12-05: "The attacks also need to draw from the energy from the hand and be applicable or selectable"; "Both attacks"): the Secondary and the Ultimate count the hand\'s energy, light up in the fan, pay from both and give the hand\'s back when taken back', () => {
        same(AT.threw, undefined, 'threw'); same((AT.errs || []).length, 0, 'page errors: ' + (AT.errs || []).join(' | ')); same(AT.near, true, 'an ant beside the Brawler'); ok(!!AT.mvId && AT.n >= 1, 'the Brawler (' + AT.forms + ') Secondary ' + AT.mvId + ' costs ' + AT.n);
        same(AT.mvReady, true, 'its Secondary ready with ' + (AT.n - 1) + ' on it and 1 in the hand'); same(AT.mvSt, AT.n + ' ENERGY · 1 FROM BANK', 'what it says');
        same(AT.mvNo, 'false|' + (AT.n - 1) + '/' + AT.n + ' ENERGY', 'the hand empty: not ready'); same(AT.mvWhy, false, 'not ordered'); ok(/NEEDS \d+ ENERGY · HAS \d+/.test(AT.mvWhySay || ''), 'why: ' + AT.mvWhySay);
        same(AT.fanReady, true, 'lit up in the fan (the turn view)'); same(AT.fanSt, AT.n + ' ENERGY · 1 FROM BANK', 'the fan\'s band'); same(AT.fanCut, false, 'the band not cut'); same(AT.fanOver, true, 'its tab over the card\'s top (a picture card\'s old rule had put it at the foot: fixed in step 5)');
        same(AT.ordered, true, 'ordered'); same(AT.oHand, '', 'the hand\'s card spent'); same(AT.oOn, 0, 'the Brawler\'s spent'); same(AT.oOrders, 1, 'its order');
        same(AT.uHand, 'ice', 'taken back: the hand\'s card back in the hand'); same(AT.uOn, AT.n - 1, 'its own back on it'); same(AT.uOrders, 0, 'no order');
        same(AT.ulReady, true, 'the Mage\'s Ultimate (' + AT.u + ') ready with ' + (AT.u - 2) + ' on it and 2 in the hand'); same(AT.ulSt, AT.u + ' ENERGY · 2 FROM BANK', 'what it says'); same(AT.ulNo, 'false|' + (AT.u - 1) + '/' + AT.u + ' ENERGY', 'one in the hand: not ready');
        same(AT.ulOrdered, true, 'ordered'); same(AT.ulHand, '', 'both hand cards spent'); same(AT.ulOn, 0, 'its own spent'); same(AT.ulBack, 'fire,ice|' + (AT.u - 2), 'taken back: the hand\'s two to the hand, its own to it');
    });

    // THE NEXT ONE AND RESET (the owner, 2026-12-06: "it should automatically go to the next creature who's waiting for an order"; "a reset button [...] allowing you to redo what they do";
    // then "they need to be on the side. And it just needs to be a little refresh icon")
    const RS = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var sq = _cb.squad, n = sq.length, i1 = 1 % n, f1 = sq[i1], ic = function () { return QA('#cbFan .cf-reset').map(function (b) { return b.getAttribute('data-i'); }).join(); };
    out.n = n; step(1); cardBattleScreen(); out.none = ic();
    var ch = QA('#cbFan .cf-chip').filter(function (x) { return x.getAttribute('data-i') === String(i1); })[0]; if (ch) ch.click(); step(1); cardBattleScreen(); out.picked = _cb.popPick === f1;
    out.ordered = cardBattlePlay(f1, 'basic', null, a); step(1); cardBattleScreen(); out.next = sq.indexOf(_cb.popPick); out.icons = ic();
    var b = Q('#cbFan .cf-reset'), pl = b && b.closest('.cf-chip');
    if (b && pl) { var br = b.getBoundingClientRect(), pr = pl.getBoundingClientRect(), mid = (br.top + br.bottom) / 2; out.side = br.left >= pr.right - 2 && mid > pr.top && mid < pr.bottom; out.size = Math.round(br.width) + 'x' + Math.round(br.height);
      out.icon = !!b.querySelector('svg') && b.textContent.trim() === ''; out.bright = getComputedStyle(b).opacity === '1' && (!pl.matches('.held, .done') || getComputedStyle(pl.querySelector('.cf-w')).opacity === '0.6');
      _cb.en.hand = ['fire', 'ice', 'fire', 'ice', 'fire']; _cb.tc.hand = ['heavy_blow', 'focus', 'seep', 'perfect_block', 'rally', 'cover']; _cb.popPick = player; step(1); cardBattleScreen();
      var c0 = QA('#cbFan .cf-card')[0], b2 = Q('#cbFan .cf-reset'); out.clear = !!c0 && !!b2 && c0.getBoundingClientRect().left >= b2.getBoundingClientRect().left - 8;
      ptr('pointerdown', [0, 0], b2); b2.click(); step(1); cardBattleScreen(); out.after = [_cb.orders.length, sq.indexOf(_cb.popPick), ic(), (typeof _cbDrag !== 'undefined' && !!_cbDrag)].join('|'); }
    cardBattlePlay(f1, 'basic', null, a); out.end = cardBattleEndTurn(); step(1); cardBattleScreen(); out.playing = ic();`));
    if (RS) check('THE NEXT ONE AND RESET in the fan (the owner, 2026-12-06): a plate tapped, its follower ordered, the fan shows the next; a round refresh icon, no word, at the right side of the plate of each follower with something to take back, bright on a dimmed plate, clear of the hand\'s first card; tapped (not lifted to move), all of its is taken back and it is shown; none while the orders play out', () => {
        same(RS.threw, undefined, 'threw'); same((RS.errs || []).length, 0, 'page errors: ' + (RS.errs || []).join(' | ')); ok(RS.n >= 2, 'a squad of ' + RS.n);
        same(RS.none, '', 'no icon before an order'); same(RS.picked, true, 'the plate tapped: it is shown'); same(RS.ordered, true, 'ordered');
        same(RS.next, 2 % RS.n, 'the next one shown'); same(RS.icons, String(1 % RS.n), 'an icon on the ordered one\'s plate only');
        same(RS.side, true, 'at the plate\'s right side, within its height'); same(RS.icon, true, 'a drawn icon, no word'); same(RS.bright, true, 'not dimmed with its plate'); same(RS.size, '34x34', 'its size');
        same(RS.clear, true, 'the hand\'s first card starts right of the icon');
        same(RS.after, '0|' + (1 % RS.n) + '||false', 'tapped: its order taken back, it shown, no icon left, nothing lifted');
        same(RS.end, true, 'END TURN'); same(RS.playing, '', 'no icon while the orders play out');
    });

    // THE ORDERS RUN THROUGH THE CAPTIONS (2026-12-25): the round waits for its captions between slots; from build 2026-11-17ni to tu that wait was taken for a round with nobody left to act, and every order was
    // thrown away for an enemies' turn of the old kind. Only a real page has captions that gate (js/cardbattle.js _cbReadReal), so it is looked at here
    const RO = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var ran = 0, old = 0, ks = window._cbSpeedOrder, kf = window._cbFoesTurn; window._cbSpeedOrder = function () { ran++; return ks.apply(this, arguments); }; window._cbFoesTurn = function () { if (_cb.playing) old++; return kf.apply(this, arguments); };
    out.real = _cbReadReal(); out.held = 0; out.rounds = []; es.concat(_cb.squad).forEach(function (u) { u.health = u.maxHealth = 1e6; });
    for (var R = 0; R < 3; R++) { for (var g = 0; g < 2500 && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing && _cbCurrent()); g++) step(1);
        var n = 0, r0 = ran, rd = _cb.round; _cb.squad.forEach(function (f) { f.stunned = 0; f.frozen = false; if (cardBattlePlay(f, 'basic', null, a)) n++; }); if (!_cb.playing) cardBattleEndTurn();
        for (g = 0; g < 2500 && _cb.round === rd; g++) { step(1); if (_cbReadWaits()) out.held++; } out.rounds.push([n, ran - r0, _cb.round - rd].join('/')); }
    out.old = old;`));
    if (RO) check('THE ORDERS RUN THROUGH THE CAPTIONS (2026-12-25): with the captions read out, each of your three followers\' orders is played at its slot, round after round; no enemies\' turn of the old kind cuts in while the round waits', () => {
        ok(!RO.none && !RO.threw, 'the page: ' + (RO.threw || 'nothing')); same(RO.real, true, 'the captions gate here'); ok(RO.held > 20, 'the round waited for them: ' + RO.held + ' frames'); same(RO.old, 0, 'enemy turns of the old kind mid-round');
        same(RO.rounds.join(' '), '3/3/1 3/3/1 3/3/1', 'orders given/played/rounds on');
    });

    // THE DISCARD (the owner, 2026-12-19: "Have a discard option that dulls out the card, you may refresh it, but next turn it will be put in the discard and replaced, the option is available during the turn not after")
    const DC = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    _cb.en.hand = ['fire', 'ice']; _cb.tc.hand = ['heavy_blow', 'focus', 'rally']; _cb.en.dull = []; _cb.tc.dull = []; _cb.popPick = player; step(1); cardBattleScreen();
    var chips = function () { return QA('#cbFan .cf-dull').map(function (b) { return b.getAttribute('data-dk') + ':' + b.getAttribute('data-did') + (b.classList.contains('undo') ? '!' : ''); }).sort().join(); };
    out.chips = chips(); var hb = QA('#cbFan .cf-dull').filter(function (b) { return b.getAttribute('data-did') === 'heavy_blow'; })[0];
    if (hb) { var hr = hb.getBoundingClientRect(), at = [(hr.left + hr.right) / 2, (hr.top + hr.bottom) / 2]; out.chipSeen = hr.width > 40 && hr.top > 0 && document.elementFromPoint(at[0], at[1]) === hb; ptr('pointerdown', at, hb); ptr('pointerup', at); hb.click(); step(1); cardBattleScreen(); }
    out.after = _cb.tc.hand.join() + '|' + _cb.tc.dull.join() + '|' + QA('#cbFan .cf-dulled').length + '|' + ((Q('#cbFan .cf-dulled .cf-dullmark') || {}).textContent || '') + '|' + chips() + '|' + (typeof _cbDrag !== 'undefined' && !!_cbDrag);
    var dim = Q('#cbFan .cf-dulled .cd-card'); out.dim = dim ? getComputedStyle(dim).filter : '';
    var un = Q('#cbFan .cf-dull.undo'); if (un) { un.click(); step(1); cardBattleScreen(); } out.undo = _cb.tc.hand.slice().sort().join() + '|' + _cb.tc.dull.length + '|' + QA('#cbFan .cf-dulled').length;
    cardBattlePlay(_cb.squad[0], 'basic', null, a); out.end = cardBattleEndTurn(); cardBattleScreen(); out.during = _cb.playing; out.playing = QA('#cbFan .cf-dull').length;`));
    if (DC) check('THE DISCARD in the fan (the owner, 2026-12-19): a ✕ DISCARD chip on each card of the hand while you plan, in sight and on top; tapped (nothing lifted), the card is dulled: dimmed, DISCARD across it, its chip ↺ KEEP; tapped again, it is back; no chip while the round plays out', () => {
        same(DC.threw, undefined, 'threw'); same((DC.errs || []).length, 0, 'page errors: ' + (DC.errs || []).join(' | '));
        same(DC.chips, 'tactic:focus,tactic:heavy_blow,tactic:rally', 'a chip on each card of the hand (no energy in it since 2026-12-20: the bank\'s)'); same(DC.chipSeen, true, 'the chip in sight, nothing over it');
        same(DC.after, 'focus,rally|heavy_blow|1|DISCARD|tactic:focus,tactic:heavy_blow!,tactic:rally|false', 'dulled: out of the playable hand, shown dimmed with DISCARD, its chip KEEP; nothing lifted');
        ok(/grayscale/.test(DC.dim), 'dimmed: ' + DC.dim); same(DC.undo, 'focus,heavy_blow,rally|0|0', 'KEEP: back in the hand'); same(DC.end, true, 'END TURN'); same(DC.during, true, 'read while it plays out');   // (read as END TURN is given, 2026-12-25: a step later the round had now and then played out already, by the fight's dice)
        same(DC.playing, 0, 'no chip while the round plays out');
    });

    // TEAM CARDS (docs/TEAM-CARDS.md; the owner, 2026-12-07): in your hand as cards with a TEAM band; picked up, every follower lit; let go over the fight, the cube plays it
    const TM = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    _cb.en.hand = ['ice', 'water', 'fire']; _cb.tc.hand = ['hold_the_line', 'power_share']; _cb.popPick = player; step(2); cardBattleScreen();
    var sq = _cbSquad().filter(_cbAlive), nm = function (L) { return L.filter(function (u) { return sq.indexOf(u) >= 0; }).length; };
    out.n = sq.length; out.ps = (card('power_share') && card('power_share').querySelector('.cf-st') || {}).textContent || ''; out.cards = QA('#cbFan .cf-card').map(function (c) { return c.dataset.kind + ':' + (c.dataset.id || '') + (c.classList.contains('ready') ? '+' : '-'); }).join(' ');
    var t = card('hold_the_line'), band = t && t.querySelector('.fc-band'); out.band = band ? band.textContent.trim() + '|' + getComputedStyle(band).backgroundColor : 'none'; out.st = (t && t.querySelector('.cf-st') || {}).textContent || '';
    var at = mid(t); ptr('pointerdown', at, t); for (var k = 1; k <= 6; k++) ptr('pointermove', [at[0], at[1] - 50 * k]); out.lit = nm(cardAuraUpdate(true)); out.tell = (document.querySelector('.cb-tell') || {}).textContent || '';
    ptr('pointerup', [at[0], at[1] - 300]); step(1); cardBattleScreen();
    out.played = sq.map(function (u) { return !!u._cbTeamShield; }).join() + '|' + _cb.en.hand.join() + '|' + _cb.tc.hand.join() + '|' + (_cb.say ? _cb.say.text : '');
    out.marks = cardBattleStateMarks().filter(function (m) { return m.kind === 'shield' && m.mine; }).length;
    out.after = QA('#cbFan .cf-card').map(function (c) { return c.dataset.kind + ':' + (c.dataset.id || '') + (c.classList.contains('ready') ? '+' : '-'); }).join(' ');`));
    if (TM) check('TEAM CARDS in the fan (docs/TEAM-CARDS.md): in your hand with a TEAM band in its colour; HOLD THE LINE picked up lights every follower and says so; let go over the fight, the cube plays it: every follower shielded, three energy cards of your hand spent, the card gone; POWER SHARE ready for a squad of no element (NEUTRAL); then waits for energy', () => {
        same(TM.threw, undefined, 'threw'); same((TM.errs || []).length, 0, 'page errors: ' + (TM.errs || []).join(' | ')); ok(TM.n >= 2, 'a squad of ' + TM.n);
        same(TM.cards, 'team:hold_the_line+ team:power_share+', 'the hand: the two TEAM cards, ready (the three energy in the bank, 2026-12-20)');
        same(TM.band, 'TEAM|rgb(92, 242, 166)', 'its band'); same(TM.ps, '2 FROM BANK', 'the test chamber\'s squad has no element: its own is NEUTRAL, so POWER SHARE gives each a NEUTRAL card (INSTINCT-BATTLES §9.31)'); same(TM.st, '3 FROM BANK', 'what it costs');
        same(TM.lit, TM.n, 'picked up: every follower lit'); same(TM.tell, 'HOLD THE LINE · EVERY FOLLOWER SHIELDED', 'what letting it go does');
        same(TM.played, Array(TM.n).fill('true').join() + '||power_share|YOU · HOLD THE LINE · ' + TM.n + ' FOLLOWERS SHIELDED', 'played by the cube: each shielded, the hand\'s energy spent, the card gone');
        same(TM.marks, TM.n, 'a shield on each body'); same(TM.after, 'team:power_share-', 'POWER SHARE waits for energy in the hand');
    });

    // A CARD DRAGGED (the owner, 2026-12-13, of a picture where an enemy stood under the risen card while one was dragged: "Cards drop while dragging"): the hand slides down, its tops in sight;
    // let go over where it was, that is the fight now; its tops and the squad's plates are still the hand's place; let go (or cancelled), it comes back. And an attack card's words read
    // (the old fade over the one card face's words, seen in the same picture, gone)
    const DR = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var H = innerHeight, tops = function () { return QA('#cbFan .cf-card').map(function (c) { return Math.round(c.getBoundingClientRect().top); }); };
    out.before = tops().join(); out.n = QA('#cbFan .cf-card').length;
    var calm2 = document.createElement('style'); calm2.textContent = '#cbScreen #cbFan::before, #cbScreen #cbFan .cf-shade { transition: none !important; }'; document.head.appendChild(calm2);   /* (the shade where it stands, not easing) */
    var fc = card('focus'), at = mid(fc); ptr('pointerdown', at, fc); ptr('pointerup', at); step(1); fc = card('focus'); at = mid(fc); out.risen = fc.classList.contains('cf-up');
    ptr('pointerdown', at, fc); ptr('pointermove', [at[0], at[1] - 40]); ptr('pointermove', [at[0], at[1] - 90]);
    out.drag = !!_cbDrag && Q('#cbFan').classList.contains('cf-dragging'); out.low = tops().every(function (t) { return t >= H - CARD_FAN.peek - 3; }); out.gone = getComputedStyle(card('focus')).opacity;
    out.shadow = getComputedStyle(Q('#cbFan'), '::before').opacity;
    out.mid = _cbOverBand({ clientX: innerWidth / 2, clientY: H - 160 }); out.peek = _cbOverBand({ clientX: innerWidth / 2, clientY: H - 12 });
    var ch = Q('#cbFan .cf-chip[data-i]'), cm = mid(ch); out.chip = _cbOverBand({ clientX: cm[0], clientY: cm[1] }); out.above = _cbOverBand({ clientX: innerWidth / 2, clientY: 200 });
    var h0 = _cb.tc.hand.join(); ptr('pointercancel', [at[0], at[1] - 90]); step(1);
    out.back = !_cbDrag && !Q('#cbFan').classList.contains('cf-dragging') && tops().join() === out.before; out.kept = _cb.tc.hand.join() === h0; out.bandAgain = _cbOverBand({ clientX: innerWidth / 2, clientY: H - 160 });
    out.keep = (function () { var d = document.createElement('div'); d.dataset.kind = 'basic'; var b = document.createElement('div'); b.dataset.kind = 'energy'; return [_cfKeep(d, { kind: 'chance', id: 'heavy_blow' }), _cfKeep(b, { kind: 'chance', id: 'heavy_blow' }), _cfKeep(d, { kind: 'energy', id: 'fire' })].join(); })();
    var bi = (_cb.squad || []).findIndex(function (f) { return f.role === 'brawler'; }), bf = _cb.squad[bi]; bf.evolved = 'jellyram'; bf.element = 'core';   /* (an evolved one: the chamber's squad is not, and only an evolved form's attack cards have pictures) */ var bch = QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); })[0]; bch.click(); step(2); cardBattleScreen();
    var arts = QA('#cbFan .cf-own.art.cf-faced'); out.arts = arts.length; out.fade = arts.map(function (c) { return getComputedStyle(c, '::after').content; }).join();`));
    if (DR) check('A CARD DRAGGED (the owner, 2026-12-13: "Cards drop while dragging"): the hand slides down, its tops in sight, the one dragged gone from it and the shadow at the bottom too; the middle of where it stood is the fight, its tops and the squad\'s plates still the hand\'s place; cancelled, it comes back as it was, nothing played. A follower\'s attack card with a picture has no fade over its face\'s words (the owner\'s picture of 2026-12-13)', () => {
        same(DR.threw, undefined, 'threw'); same((DR.errs || []).length, 0, 'page errors: ' + (DR.errs || []).join(' | ')); ok(DR.n >= 4, DR.n + ' cards (the energy in the bank since 2026-12-20)');
        same(DR.risen, true, 'risen first, as in the picture'); same(DR.drag, true, 'dragged'); same(DR.low, true, 'every card down, its top within ' + 'CARD_FAN.peek of the bottom'); same(DR.gone, '0', 'the one dragged not in the hand'); same(DR.shadow, '0', 'no shadow over the fight\'s foot');
        same([DR.mid, DR.peek, DR.chip, DR.above].join(), 'false,true,true,false', 'where it stood: the fight; its tops and a plate: the hand\'s place; above: the fight');
        same(DR.back, true, 'cancelled: back as it was'); same(DR.kept, true, 'nothing played'); same(DR.bandAgain, true, 'and its place the hand\'s again');
        same(DR.keep, 'true,false,false', 'a MODIFY card keeps a follower\'s attack card up (to be let go on: js/cardbattle.js _cbModAt), nothing else');
        ok(DR.arts > 0, 'the Brawler\'s attack cards with a picture: ' + DR.arts); same(DR.fade, Array(DR.arts).fill('none').join(), 'no fade over their words');
    });

    // A MODIFY CARD'S ATTACKS (the owner, 2026-12-20: "I can't play the card Affinity on my Manta Ray creature. I don't know why."): no view of the hand had an attack card in it, so a MODIFY card
    // went only on the basic hit and AFFINITY (cut 2026-12-26; MISWIRE here since, the same) nowhere. Dragged, a MODIFY card raises the attack cards of the follower it is held over (from a follower's TACTIC CARDS, that follower's at once)
    const MA = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var H = innerHeight, br = _cbSquad().filter(function (f) { return f.role === 'brawler'; })[0], bi = _cb.squad.indexOf(br); br.evolved = 'jellyram'; br.element = 'core';
    var chip = function () { return QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); })[0]; }, raised = function () { return QA('#cbFan .cf-mt').map(function (c) { return c.dataset.kind; }).join(); };
    var lift = function (id) { var fc = card(id), at = mid(fc); ptr('pointerdown', at, fc); ptr('pointermove', [at[0], at[1] - 40]); step(1); out.lifted = raised(); return at; };   /* (still over the hand: a follower's body passed over would raise its cards) */
    _cb.tc.hand = ['miswire', 'miswire']; _cb.en.hand = ['electric', 'electric', 'core']; _cb.popPick = player; if (_cf) _cf.key = ''; _cbRefresh(); cardBattleScreen(); step(1);
    var at = lift('miswire'); out.cubeStart = out.lifted; ptr('pointermove', mid(chip())); step(1); out.overPlate = raised(); out.unit = cardFanTargetUnit() === br;
    var mv = QA('#cbFan .cf-mt').filter(function (c) { return c.dataset.kind === 'move'; })[0], r = mv.getBoundingClientRect(), to = [r.left + r.width / 2, r.top + 50]; out.top = Math.round(r.top); out.H = H;
    ptr('pointermove', to); step(1); out.tell = (Q('.cb-tell') || {}).textContent || ''; out.lit = !!cardBattleOnto() && cardBattleOnto().f === br;
    _cb.say = null; ptr('pointerup', to); step(1); out.say = _cb.say ? _cb.say.text : ''; out.left = _cb.tc.hand.join(); out.after = raised();
    at = lift('miswire'); var pm = mid(chip()); ptr('pointermove', pm); step(1); _cb.say = null; ptr('pointerup', pm); step(1); out.onPlate = _cb.say ? _cb.say.text : ''; out.left2 = _cb.tc.hand.join();
    chip().click(); step(2); cardBattleScreen(); cardFanFlip('hand'); step(1); out.its = QA('#cbFan .cf-hand').map(function (c) { return c.dataset.id; }).join();
    at = lift('miswire'); out.itsStart = out.lifted; out.itsUnit = cardFanTargetUnit() === br; ptr('pointercancel', at); step(1); out.cancelled = raised();`));
    if (MA) check('A MODIFY CARD\'S ATTACKS (the owner, 2026-12-20: "I can\'t play the card Affinity on my Manta Ray creature"): dragged from the cube\'s hand, a MODIFY card raises the attack cards of the follower it is held over; let go on its Secondary, it goes on that attack; on the follower itself, AFFINITY says where it goes; from a follower\'s TACTIC CARDS, that follower\'s attack cards rise at once', () => {
        same(MA.threw, undefined, 'threw'); same((MA.errs || []).length, 0, 'page errors: ' + (MA.errs || []).join(' | '));
        same(MA.cubeStart, '', 'from the cube\'s hand: none until it is over a follower'); same(MA.overPlate, 'basic,move,ult', 'over the Brawler\'s plate: its three attack cards up'); same(MA.unit, true, 'the Brawler\'s');
        ok(MA.top < MA.H - 150, 'up where the hand stood, in sight: top ' + MA.top + ' of ' + MA.H);
        ok(/MISWIRE.*ON ITS SECONDARY/.test(MA.tell), 'over its Secondary: ' + MA.tell); same(MA.lit, true, 'its plate lit');
        ok(/MISWIRE · ON ITS SECONDARY/.test(MA.say), 'let go: on its Secondary: ' + MA.say); same(MA.left, 'miswire', 'one MISWIRE spent'); same(MA.after, '', 'the raised cards gone with the drag');
        ok(/LET GO ON ITS SECONDARY OR ULTIMATE CARD/.test(MA.onPlate), 'on the follower itself: where it goes: ' + MA.onPlate); same(MA.left2, 'miswire', 'and nothing spent');
        ok(/miswire/.test(MA.its), 'in the Brawler\'s TACTIC CARDS: ' + MA.its); same(MA.itsStart, 'basic,move,ult', 'lifted there: its attack cards up at once'); same(MA.itsUnit, true, 'the Brawler\'s'); same(MA.cancelled, '', 'cancelled: gone');
    });

    // LAYING CARDS DOWN, drafts 3 to 5 (the owner, 2026-12-19: "Yes, build them"; docs/INSTINCT-BATTLES.md §9.36): this round's energy ringed, dashed; the cost lit while a card is dragged onto a
    // follower; RESET's energy flying back to the hand; an orb slid along its plate
    const LY = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var br = _cbSquad().filter(function (f) { return f.role === 'brawler'; })[0], bi = _cb.squad.indexOf(br), chip = function () { return QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); })[0]; };
    var orbs = function () { return Array.prototype.slice.call(chip().querySelectorAll('.cf-orb')); }, read = function () { return orbs().map(function (o) { return o.dataset.el + (o.classList.contains('cf-new') ? '*' : '') + (o.querySelector('.cf-dash') ? 'd' : ''); }).join(); };
    _cb.en.on.set(br, ['fire', 'ice']); _cb.en.hand = ['ice', 'fire']; _cb.tc.hand = ['corrode', 'focus']; out.att = cardBattleAttach('fire', br); step(2); cardBattleScreen();
    out.dash = read(); out.resetBtn = !!chip().querySelector('.cf-reset');
    var cc = card('corrode'), at = mid(cc); ptr('pointerdown', at, cc); ptr('pointermove', [at[0], at[1] - 40]); var cm = mid(chip()); ptr('pointermove', cm); step(1); cardBattleScreen();
    out.onto = _cbDrag && _cbDrag.onto === br; out.payHand = QA('#cbBank .cbk-orb.cf-pay').map(function (d) { var b = d.querySelector('.cf-payno'); return d.dataset.id + ':' + (b ? b.textContent : ''); }).join();
    out.dimHand = QA('#cbBank .cbk-orb.cf-dim').length; out.payOrbs = orbs().map(function (o) { return o.classList.contains('cf-pay') ? 'pay' + o.querySelector('.cf-no').textContent : o.classList.contains('cf-dim') ? 'dim' : '-'; }).join();
    var ce = Q('#cbScreen .cb-cost'); out.words = ce && ce.style.display !== 'none' ? ce.textContent : ''; out.noShow = getComputedStyle(orbs()[1].querySelector('.cf-no')).display;
    ptr('pointercancel', cm); step(1); cardBattleScreen(); out.cleared = QA('#cbFan .cf-pay, #cbFan .cf-dim, #cbFan .cf-payno, #cbBank .cf-pay, #cbBank .cf-dim, #cbBank .cf-payno').length + ':' + !Q('#cbScreen .cb-cost');
    var rs = chip().querySelector('.cf-reset'); if (rs) rs.click(); out.fly = QA('#cbScreen .cf-fly').length; out.reset = _cb.en.hand.slice().sort().join() + '|' + cardBattleEnergyOf(br).join() + '|' + cardBattleEnergyFresh(br).length;
    _cb.en.hand = ['fire']; cardBattleAttach('fire', br); step(2); cardBattleScreen(); out.before = read();
    var o2 = orbs()[2], o0 = orbs()[0], p2 = mid(o2), p0 = mid(o0); ptr('pointerdown', p2, o2); ptr('pointermove', [p2[0] + 12, p2[1]]); ptr('pointermove', [p0[0], p2[1]]);
    out.held = chip().classList.contains('cf-arranging') + ':' + o2.classList.contains('cf-held') + ':' + orbs().map(function (o) { return o.querySelector('.cf-no').textContent; }).join() + ':' + getComputedStyle(o0.querySelector('.cf-no')).display;
    ptr('pointerup', [p0[0], p2[1]]); out.slid = cardBattleEnergyOf(br).join() + '|' + cardBattleEnergyFresh(br).join(); step(2); cardBattleScreen(); out.after = read() + ':' + chip().classList.contains('cf-arranging');
    out.tap = (function () { var o = orbs()[1], p = mid(o); ptr('pointerdown', p, o); ptr('pointerup', p); return cardBattleEnergyOf(br).join(); })();`));
    if (LY) check('LAYING CARDS DOWN (the owner, 2026-12-19, the drafts approved: "Yes, build them"): energy attached this round wears a dashed ring and RESET shows for it; a tactic card dragged onto a follower lights what it would pay, the hand\'s first, then the orbs from the right edge, numbered, the rest dimmed, its words under the line; RESET sends this round\'s energy flying back to the hand; an orb held and slid along its plate drops where it is let go, numbered while held, its ring with it', () => {
        same(LY.threw, undefined, 'threw'); same((LY.errs || []).length, 0, 'page errors: ' + (LY.errs || []).join(' | '));
        same(LY.att, true, 'fire attached'); same(LY.dash, 'fire,ice,fire*d', 'the new fire at the left end, ringed dashed'); same(LY.resetBtn, true, 'RESET for it alone');
        same(LY.onto, true, 'CORRODE over the Brawler\'s plate'); same(LY.payHand, 'ice:1', 'the bank\'s ice lit, 1 (the bank since 2026-12-20; it was the hand\'s energy card)'); same(LY.dimHand, 0, 'no other energy in the bank');
        same(LY.payOrbs, 'pay2,dim,dim', 'its first orb (the right edge) lit, 2; the rest dimmed'); same(LY.noShow, 'none', 'no number on a dimmed orb');
        ok(/^COSTS 2 · 1 FROM YOUR (BANK|HAND) · 1 OFF .+$/.test(LY.words), 'its words: ' + LY.words); same(LY.cleared, '0:true', 'let go of: nothing lit, no words');
        same(LY.fly, 1, 'RESET: one flies back to the bank'); same(LY.reset, 'fire,ice|fire,ice|0', 'this round\'s fire back in the bank; the two from before stay');
        same(LY.before, 'fire,ice,fire*d', 'a fire attached again'); same(LY.held, 'true:true:2,3,1:block', 'held over the right edge: the others make room (each a place left), its number 1, theirs 2 and 3, shown');
        same(LY.slid, 'fire,fire,ice|0', 'let go at the right edge: it pays first, its mark with it'); same(LY.after, 'fire*d,fire,ice:false', 'the plate drawn anew, the ring on it at the right edge');
        same(LY.tap, 'fire,fire,ice', 'a tap on an orb moves nothing');
    });

    // THE BATTLE'S CAMERA ON THE STAGE (the owner, 2026-12-13, of a picture where the enemies stood under the cards and the squad's plates: "Always fit everyone"; of the idle camera: "if idle zoom
    // in on the creatures and pairings", "6 seconds is fine but I want real close up and near ground lvl cams"; the bars: "Fit in its own hex"; the frame rate: "Off on the stage"); and every
    // follower's body drawn (two of three were missing in a battle: a follower with no facing yet was turned to face across from NaN, js/abilities.js _turnBody)
    const FT = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var inside = function () { _cb.openAt = null; var o = _cbIdleOpen(), bad = []; cardBattleFighters().forEach(function (u) { var L = cardBattleLift(u.x, u.y), p = V.screenNow(u.x, u.y, L), q = V.screenNow(u.x, u.y, L + V.top(u));
      [p, q].forEach(function (c) { if (!(c[0] >= o[0] && c[0] <= o[2] && c[1] >= o[1] && c[1] <= o[3])) bad.push((u.evolved || u.name || 'cube') + '@' + c.map(Math.round).join(',')); }); }); return bad.join(' ') || 'all'; };
    var stepV = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(true); } };   /* (frames the 3D view places its camera in, with no picture: a step with none, step(), draws no view, so the camera would not move) */
    out.stage = typeof battleStageOn === 'function' && battleStageOn(); var C = CARD_BATTLE.idleCam, wait0 = C.wait; C.wait = 1e9;
    /* (THE PINS, §2.96: one for each enemy, its foot behind its body, leaning to its label's side; no label over another's body more than a sliver, turned three ways) */
    var pins = function () { var P = cardBattlePins() || [], X = _cbPinCands(V), worst = 0, lean = true; P.forEach(function (q) { var S = _cbPin.get(q.u), G = _cbPinGeo(V, q.u, S.side, S.h, S.l), A = (G.rect[2] - G.rect[0]) * (G.rect[3] - G.rect[1]);
      X.bodies.forEach(function (B) { if (B.u !== q.u) worst = Math.max(worst, _cbArea(G.rect, B.r) / A); }); var L = cardBattleLift(q.u.x, q.u.y), f = V.screenNow(q.x, q.y, L + q.h * _cbUpx()), t = V.screenNow(q.tx, q.ty, L + q.h * _cbUpx()); if (Math.sign(t[0] - f[0]) !== S.side) lean = false; });
      return { n: [V.stats.pins, P.length, _cb.foes.filter(_cbFoeOk).length].join(), behind: P.every(function (q) { var L = cardBattleLift(q.u.x, q.u.y); return V.screenNow(q.x, q.y, L)[1] < V.screenNow(q.u.x, q.u.y, L)[1]; }), worst: +worst.toFixed(3), lean: lean }; };
    stepV(90); out.fit = !!_cb.fit; var rests = function () { return !!_cb.fit && !!_cb.fitNow && _cb.fit.every(function (v, i) { return v === _cb.fitNow[i]; }); }; out.rest = 0; while (out.rest < 60 && !rests()) { stepV(1); out.rest++; } out.restAfter = 0; for (var q9 = 0; q9 < 30; q9++) { stepV(1); if (!rests()) out.restAfter++; } out.in0 = inside(); out.pins0 = pins();
     _cb.openAt = null; out.open0 = _cbIdleOpen().map(Math.round).join();
    /* (THE BOTTOM RIGHT CORNER, build 2026-11-17ku: no enemies' panel; BATTLE LOG, RUN, END TURN down the corner; the hand stops short of them; the open part runs to the screen's right edge) */
    out.corner = (function () { var r = function (s) { var e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }, A = r('#cbScreen .cb-acts'), Lg = r('#cbScreen .cb-logtab'), Rn = r('#cbRun'), En = r('#cbEnd'), W = innerWidth, H = innerHeight, o = _cbIdleOpen(), cv = canvas.getBoundingClientRect(), k = canvas.width / cv.width;
      return { panel: !!document.querySelector('#cbScreen .cb-foes'), at: !!A && W - A.right <= 20 && H - A.bottom <= 20 && A.top > H * 0.66, order: !!(Lg && Rn && En) && Lg.bottom <= Rn.top && Rn.bottom <= En.top && En.bottom <= A.bottom + 0.5, clear: !!A && W - CARD_FAN.right <= A.left - 8, right: Math.round(canvas.width - o[2]) <= 20 * k, end: getComputedStyle(document.querySelector('#cbEnd')).visibility }; })();
    view3dTurnBy(2); stepV(50); out.in2 = inside(); out.pins2 = pins(); view3dTurnBy(1); stepV(50); out.in3 = inside(); out.pins3 = pins(); view3dTurnBy(1); stepV(5);
    out.bodies = _cbSquad().map(function (f) { var b = V.bodyOf(f); return !!b && V.has(f) && Number.isFinite(b.rotation.y) && Number.isFinite(f.dirX) && Number.isFinite(f.dirY); }).join();
    var nb = 0, cv = _bvCv; _bvCv = function (k) { if (k === 'cbS1') nb++; return cv.apply(this, arguments); }; V.dry(false); _simStep(true); _bvCv = cv; out.blur = nb;
    ctx.save(); ctx.font = '12px ' + BV_FLOOR_FACE; out.label = Math.round(ctx.measureText('LV10').width + 20); ctx.restore();
    C.wait = 60; _cbTouchAt = _cbF(); stepV(C.wait - 10); out.early = _cb.idle.a;   /* (its wait cut short here: steps are dear in a browser with no graphics card; the wait itself is tests/cardbattle.js's) */
    stepV(130); var cam = cardBattleCam(); out.on = +_cb.idle.a.toFixed(2); out.nearer = +(cam.zoom / _cb.idle.base).toFixed(2); out.pitch = +(cam.pitch * 180 / Math.PI).toFixed(1); out.shots = cardBattleIdleShots().length;
    ptr('pointerdown', [5, 5]); ptr('pointerup', [5, 5]); stepV(40); out.back = _cb.idle.a; out.pitchBack = +(cardBattleCam().pitch * 180 / Math.PI).toFixed(1); C.wait = wait0;`));
    if (FT) check('THE BATTLE\'S CAMERA ON THE STAGE: the enemies\' pins, off the others\' bodies (§2.96); every fighter, feet and top, in the open part of the screen (right of the plates, to the screen\'s right edge, under the banner, above the cards) at every turn; no enemies\' panel, BATTLE LOG, RUN and END TURN down the bottom right corner, the hand short of them ("Always fit everyone"); every follower\'s body drawn, its facing a number; no blurred edges on the stage ("Off on the stage"); the bar\'s level and element as narrow as a hex; idle, the camera close and down near the ground ("real close up and near ground lvl cams"), back on a touch', () => {
        same(FT.threw, undefined, 'threw'); same((FT.errs || []).length, 0, 'page errors: ' + (FT.errs || []).join(' | ')); same(FT.stage, true, 'on the stage');
        same(FT.fit, true, 'the fit worked out'); ok(FT.rest < 60, 'the camera at rest on it, exactly, within a second (the 3D view then casts no see-through lines again: main\'s build kt): ' + FT.rest + ' frames more'); same(FT.restAfter, 0, 'and it stays at rest'); [FT.pins0, FT.pins2, FT.pins3].forEach(function (P, i) { var w = ['', ', turned half round', ', turned again'][i];
            ok(/^(\d+),\1,\1$/.test(P.n) && P.n !== '0,0,0', 'a pin for each enemy, drawn by the 3D view (drawn, listed, enemies)' + w + ': ' + P.n); same(P.behind, true, 'each pin\'s foot behind its enemy' + w); same(P.lean, true, 'each leaning to its label\'s side' + w);
            ok(P.worst <= 0.15, 'no label over another\'s body more than a sliver ("not to interfere with the other creatures in the formation")' + w + ': ' + P.worst); }); same([FT.in0, FT.in2, FT.in3].join(' | '), 'all | all | all', 'everyone in the open part, turned three ways');
        { const K = FT.corner || {}; same(K.panel, false, 'no enemies\' panel at the top right ("remove that feature on the right side")'); same(K.at, true, 'the buttons\' column in the bottom right corner ("the very bottom right")');
          same(K.order, true, 'BATTLE LOG, RUN, END TURN down it, END TURN at the foot'); same(K.end, 'visible', 'END TURN shown in your round'); same(K.clear, true, 'the hand stops short of the column'); same(K.right, true, 'the open part runs to the screen\'s right edge ("frees up the top right")'); }
        ok(/^(true,?)+$/.test(FT.bodies), 'every follower\'s body drawn, facing a number: ' + FT.bodies); same(FT.blur, 0, 'no blur copied on the stage');
        ok(FT.label <= 60 - CARD_BATTLE_FLOOR_SLACK, 'the level and the element over the bar, ' + FT.label + ' wide (a hex is 60 across)');
        same(FT.early, 0, 'not before the wait'); ok(FT.on > 0.95, 'in close after it: ' + FT.on); ok(FT.nearer >= 1.8, 'close: ' + FT.nearer + ' times the battle camera'); ok(FT.pitch < 11, 'down near the ground: ' + FT.pitch + ' degrees');
        ok(FT.shots >= 5, 'its shots: ' + FT.shots); ok(FT.back < 0.05, 'a touch brings it back: ' + FT.back); same(FT.pitchBack, 36, 'the battle camera\'s angle again');
    });

    group('THE ENERGY BANK AND THE LINK (the owner, 2026-12-20, docs/TACTIC-VETTING.md "Energy from Instinct, an energy bank, the deck helper removed"; docs/INSTINCT-BATTLES.md §9.44): THE ENERGY CONDUIT on the roster\'s shelf since 2026-12-21 (it was a round meter at the top left), at an old iPad\'s 1024 x 768 and 820 x 1180; the deck helper\'s drone gone');
    const BANK = (`
    var up = function () { step(1); cardBattleScreen(); }; _cb.inst.level = 6; _cb.inst.ticks = 0;   /* (Instinct 6: the bank's cap is the level since 2026-12-20, 6 here as it was at level 3 under level x 2) */ _cb.en.hand = ['fire', 'none', 'flux', 'ice']; up();
    var B = Q('#cbBank'), rect = function (e) { var b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, hit = function (p, q) { return p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]; };
    out.drone = !!Q('#cbBot'); out.shown = !!B && !B.hidden && getComputedStyle(B).display !== 'none'; out.n = (Q('#cbBank .cbk-n') || {}).textContent || ''; out.orbs = QA('#cbBank .cbk-orb').map(function (o) { return o.dataset.id + (o.classList.contains('ready') ? '+' : '-'); }).join();
    out.spin = getComputedStyle(Q('#cbBank .cbk-orbit')).animationName; out.cols = QA('#cbBank .cbk-orb').map(function (o) { return o.style.getPropertyValue('--k'); }).join();
    var tube = rect(Q('#cbBank .cbk-tube')), os = QA('#cbBank .cbk-orb').map(rect); out.row = os.every(function (r, i) { return Math.abs(r[1] - os[0][1]) < 2 && (!i || r[0] > os[i - 1][2]) && r[0] >= tube[0] && r[2] <= tube[2] && r[1] >= tube[1] && r[3] <= tube[3]; }) && getComputedStyle(Q('#cbBank .cbk-orb')).transform !== 'none';   /* (THE ENERGY CONDUIT, 2026-12-21: slanted chips in a row in the tube) */
    out.slots = QA('#cbBank .cbk-slot').length; var gz = Q('#cbBank .cbk-inst'); out.gauge = [(gz.querySelector('b') || {}).textContent, (gz.querySelector('i') || {}).textContent, QA('#cbBank .cbk-inst path.on').length, rect(gz)[2] <= os[0][0]].join(); var hn = Q('#cbBank .cbk-hint'); out.hint = getComputedStyle(hn).display !== 'none' && hn.getBoundingClientRect().width > 0 ? hn.textContent : 'hidden';
    out.instGone = getComputedStyle(Q('#cbScreen .cb-inst')).display;
    var SQ = Q('#cbFan .cf-squad'), SR = SQ.getBoundingClientRect(), tk = Math.tan(-9 * Math.PI / 180), sm = (SR.top + SR.bottom) / 2, gaps = QA('#cbFan .cf-squad .cf-chip').map(function (c) { var p = c.querySelector('.cf-pl').getBoundingClientRect(); return [Math.round(SR.right + (p.top - sm) * tk - p.right), Math.round(p.left - (SR.left + (p.bottom - sm) * tk)), c.hasAttribute('data-you') || c.classList.contains('now')]; });
    var fg = gaps.filter(function (g) { return !g[2]; }); out.lean = fg.length >= 2 && fg.every(function (g) { return Math.abs(g[0] - fg[0][0]) <= 1 && Math.abs(g[1] - fg[0][1]) <= 1; }) && gaps.every(function (g) { return g[0] >= 0 && g[1] >= 0; }); out.gaps = gaps.map(function (g) { return g.join('/'); }).join(' ');   /* (THE PLATES FOLLOW THE SHELF'S SLANT, 2026-12-21: each the same in from both slanted edges; the picked one inside too) */
    var eggF = (_cb.squad || []).filter(function (f) { return !f.evolved; })[0], ec = eggF ? QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(_cb.squad.indexOf(eggF)); })[0] : null, ecv = ec ? ec.querySelector('.cf-pic canvas') : null;
    out.eggPic = !!eggF && !!ecv && ecv.width === 144 && Object.keys(_hdImgs).some(function (k) { return /^eggpic_/.test(k); });   /* (AN UNEVOLVED FOLLOWER'S PICTURE IS ITS EGG, 2026-12-21: its portrait asked for, the plate's picture 144 px) */
    var bc = mid(B); out.ringYours = B.classList.contains('yours'); ptr('pointerdown', bc); out.ringLift = !!_cbDrag && _cbDrag.kind === 'energy' && !!_cbDrag.id && !!Q('#cbScreen .cbk-ghost'); ptr('pointercancel', bc); up(); out.ringBack = !_cbDrag && _cb.en.hand.length === 4;   /* (A PRESS ANYWHERE ON THE RING, 2026-12-21: its middle, the count, lifts the orb nearest the finger) */
    var bb = rect(B), peek = Q('#cbScreen .cb-peek'), others = [rect(Q('#cbScreen .cb-turn')), rect(Q('#cbScreen .cb-inst')), rect(Q('#cbFan .cf-squad'))].concat(peek && getComputedStyle(peek).display !== 'none' ? [rect(peek)] : []).concat(QA('#cbFan .cf-card').map(rect));
    var pk = peek && getComputedStyle(peek).display !== 'none' ? rect(peek) : null;
    var fy = new DOMMatrix(getComputedStyle(Q('#cbFan')).transform).m42 || 0, sq = rect(Q('#cbFan .cf-squad')).map(function (v, i) { return i % 2 ? v - fy : v; });   /* (the shelf where it comes to rest: the fan may still be sliding in, 60 px, 0.25 s, while the conduit stays put) */
    out.clear = others.filter(function (o) { return hit(bb, o); }).length; out.where = bb.map(Math.round).join() + ' over the shelf ' + sq.map(Math.round).join(); out.docked = Math.abs(bb[3] - (sq[1] - 4)) < 3 && bb[0] >= sq[0] && bb[2] <= sq[2];   /* (THE ENERGY CONDUIT, 2026-12-21: docked on top of the roster's shelf, its column) */
    out.peekTL = !!pk && pk[0] < 30 && pk[1] >= 0 && pk[1] < 30;   /* (the log in the top left corner the bank left) */
    view3dDrawButtons(); var cam = Q('#cbScreen .cb-cam'), cr = cam && !cam.hidden && getComputedStyle(cam).display !== 'none' ? rect(cam) : null, bs = QA('#cbScreen .cb-cam button');   /* (THE CAMERA'S BAR: shown by the drawn frame's view3dDrawButtons, called here, a drawn frame being dear) */
    out.cam = cr ? [innerWidth - cr[2] <= 24, cr[1] >= 0 && cr[1] < 30, bs.length, [rect(Q('#cbScreen .cb-turn')), rect(Q('#cbScreen .cb-inst')), bb].concat(pk ? [pk] : []).filter(function (o) { return hit(cr, o); }).length, _V3BTN.shown].join() : 'none';
    var t0 = VIEW3D.turn, z0 = VIEW3D.zoom; bs[1].click(); var t1 = VIEW3D.turn; bs[0].click(); var t2 = VIEW3D.turn; bs[2].click(); var z1 = VIEW3D.zoom; bs[3].click(); var z2 = VIEW3D.zoom;
    out.camTaps = [(t1 - t0 + 4) % 4, t2 === t0, z1 < z0, Math.abs(z2 - z0) < 1e-9].join();
    document.body.classList.add('noglass'); try { view3dDrawButtons(); out.noglass = getComputedStyle(cam).display + ',' + _V3BTN.shown; } finally { document.body.classList.remove('noglass'); } view3dDrawButtons();
    var bi = (_cb.squad || []).findIndex(function (f) { return f.role === 'brawler'; }), orb = Q('#cbBank .cbk-orb[data-id="flux"]'), from = mid(orb), chip = QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(bi); })[0], to = mid(chip);
    ptr('pointerdown', from, orb); out.lifted = !!_cbDrag && _cbDrag.kind === 'energy' && _cbDrag.id === 'flux' && !!Q('#cbScreen .cbk-ghost');
    for (var k = 1; k <= 6; k++) ptr('pointermove', [from[0] + (to[0] - from[0]) * k / 6, from[1] + (to[1] - from[1]) * k / 6]); ptr('pointerup', to); up();
    out.dragged = cardBattleEnergyOf(_cb.squad[bi]).join() + '|' + _cb.en.hand.join() + '|' + (Q('#cbBank .cbk-n') || {}).textContent + '|' + QA('#cbBank .cbk-slot').length;
    var st = window.setTimeout; window.setTimeout = function (fn, d) { return d > 300 ? 0 : st(fn, d); };   /* (the link's pieces kept to be read: a frame here costs a second) */
    try { cardBattlePlay(_cb.squad[bi], 'block', null, null); out.ended = cardBattleEndTurn(); cardBattleScreen(); } finally { window.setTimeout = st; }
    out.link = [QA('#cbScreen .cbk-fly').length, !!Q('#cbScreen .cbk-beam'), Q('#cbBank .cbk-inst').classList.contains('cb-feed'), ((Q('#cbBank .cbk-float') || {}).textContent || ''), QA('#cbBank .cbk-orb.cbk-new').length, getComputedStyle(Q('#cbScreen .cbk-fly-o')).animationName, (Q('#cbBank .cbk-n') || {}).textContent].join('|');
    var f0 = rect(Q('#cbScreen .cbk-fly')), ri = rect(Q('#cbBank .cbk-inst')); out.from = Math.abs(f0[0] - (ri[0] + ri[2]) / 2) < 4 && Math.abs(f0[1] - (ri[1] + ri[3]) / 2) < 4;   /* (from THE ENERGY CONDUIT's gauge, 2026-12-21; it was the Instinct strip under the banner) */
    out.slots2 = QA('#cbBank .cbk-slot').length; _cb.inst.level = 3; _cb.inst.ticks = 1.5; up(); out.gauge2 = [(gz.querySelector('b') || {}).textContent, (gz.querySelector('i') || {}).textContent, QA('#cbBank .cbk-inst path.on').length, QA('#cbBank .cbk-inst path.half').length].join();
    `);
    for (const [size, nm] of [['1024,768', 'an old iPad\'s 1024 x 768'], ['820,1180', '820 x 1180, upright']]) {
        const BK = realPage('dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(BANK), size);
        if (BK) check('THE BANK at ' + nm + ': no drone; THE ENERGY CONDUIT (2026-12-21) docked on top of the roster\'s shelf, Instinct a gold gauge at its left end, the strip under the banner away, the log slab in the top left corner, the camera\'s buttons a glass bar in the top right corner, clear of the banner, the roster and the hand; its energy as slanted chips in a row in its tube, each its element\'s colour, an empty slot for each the cap has room for, n/CAP at its right, DRAG ENERGY ONTO A FOLLOWER over it in your planning; a chip dragged onto a follower\'s plate goes on it; END TURN: the link, from the gauge (it flares) a beam and a chip for each energy gained, flying by CSS into the tube, +n ENERGY floating, the new chips popping in', () => {
            same(BK.threw, undefined, 'threw'); same((BK.errs || []).length, 0, 'page errors: ' + (BK.errs || []).join(' | '));
            same(BK.drone, false, 'the drone gone'); same(BK.shown, true, 'shown'); same(BK.n, '4/6', 'its count: 4 of 6 at Instinct 6 (its cap the level, 2026-12-20)'); same(BK.orbs, 'fire+,none+,flux+,ice+', 'its orbs, ready to drag'); same(BK.spin, 'none', 'not orbiting: in a row'); same(BK.row, true, 'slanted chips in a row inside the tube'); same(BK.slots, 2, 'an empty slot each for the room left: 2 (4 of 6)');
            same(BK.gauge, '6,TOP,3,true', 'the gauge: Instinct 6, TOP, its three arcs lit, left of the chips'); same(BK.gauge2, '3,INSTINCT,1,1', 'at Instinct 3 with 1.5 ticks: 3, INSTINCT, one arc lit and one half'); ok(/^DRAG ONTO A FOLLOWER · \d+ LEFT IN DECK$/.test(BK.hint), 'its words over it in your planning ("it says like take energies or taking energy to your follower"), and what the deck has left (2026-12-25): ' + BK.hint); same(BK.instGone, 'none', 'the Instinct strip under the banner away (in the gauge)');
            same(BK.lean, true, 'THE PLATES FOLLOW THE SHELF\'S SLANT (the owner, 2026-12-21, the lower plates circled past the slanted edge): every follower\'s plate the same in from both edges, none past them, the picked one too (right/left/picked): ' + BK.gaps); same(BK.eggPic, true, 'an unevolved follower\'s plate shows its egg (the owner, 2026-12-21: "a nice, cool, mechanical little creature that I designed"): its portrait asked for, its picture 144 px'); ok(BK.cols.split(',').length === 4 && BK.cols.split(',').every(Boolean), 'each its element\'s colour: ' + BK.cols);
            same(BK.docked, true, 'docked on top of the roster\'s shelf, in its column: ' + BK.where); same(BK.clear, 0, 'covering nothing: ' + BK.where); same(BK.peekTL, true, 'the log in the top left corner');
            same([BK.ringYours, BK.ringLift, BK.ringBack].join(), 'true,true,true', 'a press anywhere on the ring (its middle, the count) lifts the orb nearest the finger ("move the energy from their bank to their followers on the side roster", 2026-12-21); let go of, it is back');
            same(BK.cam, 'true,true,4,0,false', 'THE CAMERA\'S BAR (the owner, 2026-12-21: "B: each corner a job"): one glass bar in the top right corner, its four buttons, clear of the banner, the bank and the log; the round buttons not drawn');
            same(BK.camTaps, '1,true,true,true', 'its buttons: turn right a quarter, turn left back, zoom out, zoom in back'); same(BK.noglass, 'none,true', 'without the glass look (?glass=off): no bar, the round buttons drawn as ever');
            same(BK.lifted, true, 'a chip pressed: lifted as energy, a glowing orb under the finger'); same(BK.dragged, 'flux|fire,none,ice|3/6|3', 'let go on the Brawler\'s plate: on it, out of the bank, a third empty slot');
            same(BK.ended, true, 'END TURN'); same(BK.link, '3|true|true|+3 ENERGY3 LOST \u00b7 THE BANK HOLDS 6|3|cbkFlyY|6/6', 'the link: three chips flying, the beam, the gauge flaring, +3 ENERGY (three of the level\'s six fitting, three lost and said under it), three new chips popping in, the bank 6 of 6'); same(BK.from, true, 'flying from the gauge'); same(BK.slots2, 0, 'full: no empty slot');
        });
    }

    console.log('\n' + (failures ? failures + ' FAILED' : 'all passed'));
    process.exit(failures ? 1 : 0);
})();
