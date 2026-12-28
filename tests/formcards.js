// A FOLLOWER'S OWN CARDS BY ITS SPECIES AND ELEMENT (js/formcards.js; docs/CARD-MAKERS.md §4c; the owner, 2026-12-26: "Base the follower cards on their element and species", "I want a card cards that hit
// with an elemental effect to have like an effect that's representative of their element. But not when a creature's attack has no element", "also want the same effect on cards that get stronger if you meet
// the conditions", "Build them into the game once water and ground are done") and THE SPARK BALL a dragged card is (js/cardorb.js; docs/UI-STYLE.md §8; the owner, the same day: "a kind of translucent
// digital ball", "I like D here though wrapped around style"). The pictures of every form; then in a real browser (no Chromium: it says so and passes) every card of the thirty: its border, its picture,
// its words inside it, its price the card's own, an effect on an Elemental attack and on no other; a card with a condition lit only while it is met; the ball for each kind of card; nothing of it off the uniform screen.
const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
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
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fk-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=400000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__fk"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
const HEAD = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'); if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var o = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } }, show = function () { _cf.key = ''; _cbRefresh(); step(2); cardBattleScreen(); };   /* (a step with no picture, tests/view3ddry.js) */
  var ptr = function (type, at, el) { (el || window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: at[0], clientY: at[1] })); };
  var done = function () { o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__fk'; p.textContent = JSON.stringify(o); document.body.appendChild(p); };
  try { `;
const TAIL = ` } catch (e) { o.threw = String(e && e.stack || e); done(); }
})(0);`;
const BATTLE = els => `if (typeof dialogueClear === 'function') dialogueClear(); gameState.running = true; ${JSON.stringify(els)}.forEach(function (e) { energyAdd(e, 3); }); followers.slice(0, 3).forEach(function (f, i) { energyEvolve(f, ${JSON.stringify(els)}[i]); });
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan, #cbScreen #cbBank, #cbScreen #cbFan .cf-chip, #cbScreen #cbFan .cf-card { transition: none !important; }'; document.head.appendChild(calm);
    CARD_BATTLE.diceShow = false; CARD_BATTLE.speedFast = Infinity; circuitChallenge(circuitRobots()[3].id, true); for (var i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) step(1);
    for (var j = 0; j < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); j++) { dialogueClear(); step(1); } o.started = cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you'; dialogueClear(); show();
    `;

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    const FORMS = J('Object.keys(EVOLUTIONS).filter(k => EVOLUTIONS[k].element && DMG_ULT[k] && k !== "staticorb").map(k => [k, EVOLUTIONS[k].element, DICE_FORM_FAMILY[k]])'), CONDS = J('Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].cond).map(k => [k, CARD_CHANCE[k].cond, CARD_CHANCE[k].el || "plain"])'), have = fs.readdirSync(path.join(ROOT, 'img/formcards')).filter(f => f[0] !== '.').sort(), map = J('IMG_FORMCARDS');

    group('THE PICTURES (design/cards/species/src/bake.js; js/imgmap.js IMG_FORMCARDS)');
    check('the thirty-three forms: a border of its species in its element, its MOVE and its BLOCK; an ELEMENTAL\'s border without its glow too; an effect for each element with an Elemental attack (METAL has none); no picture of anything else', () => {
        same(FORMS.length, 33, 'the forms'); const ELEM = J('Object.keys(EVOLUTIONS).filter(k => EVOLUTIONS[k].element && DMG_ULT[k] && k !== "staticorb" && (["main", "alt"].some(m => dmgFormType({ evolved: k, element: EVOLUTIONS[k].element }, m) === "elemental") || dmgUltTypes(k).indexOf("elemental") >= 0)).map(k => EVOLUTIONS[k].element)'); same(ELEM.indexOf('metal'), -1, 'METAL hits with no Elemental attack'); const want = {}; for (const [f, el, fam] of FORMS) { want['frame-' + fam + '-' + el] = 1; if (fam === 'elemental') want['frame-' + fam + '-' + el + '-plain'] = 1; want[f + '-move'] = want[f + '-block'] = 1; if (ELEM.indexOf(el) >= 0) want['fx-' + el] = 1; }
        for (const [id] of CONDS) want[run(`_fcCondFx(${JSON.stringify(id)})`)] = 1; const W = Object.keys(want).map(n => n + '.webp').sort();
        same(W.filter(f => have.indexOf(f) < 0).join(), '', 'missing'); same(have.filter(f => W.indexOf(f) < 0).join(), '', 'left over');
    });
    check('each a WebP with its own fingerprint in the map, small (200 KB at most, 5 MB in all: they come when a card asks, or as a battle starts)', () => {
        let sum = 0; same(Object.keys(map).length, have.length, 'the map'); for (const f of have) { const b = fs.readFileSync(path.join(ROOT, 'img/formcards', f)); sum += b.length; same(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', f); same(map[f.slice(0, -5)], crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), f); ok(b.length < 200 * 1024, f + ' is ' + b.length); }
        ok(sum < 5 * 1024 * 1024, 'all: ' + sum); same(new Set(Object.values(map)).size, have.length, 'two of one picture');
    });
    check('the pictures can be baked again: the drawings and their baker are in design/cards/species/src', () => { for (const f of ['bake.js', 'frames.js', 'sheets.js', 'elfx.js', 'card.css', 'poses.js']) ok(fs.existsSync(path.join(ROOT, 'design/cards/species/src', f)), f); });
    check('METAL\'s three (approved 2026-12-27): FAST LANE, whose words say no damage, says so in place of a damage type; CHAIN HOOK its type; DEADWEIGHT\'s picture sits higher, its hook in the window', () => { const k = (f, fx) => run(`_fcKind({ fx: ${JSON.stringify(fx)} }, { kind: 'move', el: 'metal', types: [dmgFormType({ evolved: '${f}', element: 'metal' }, 'alt')] })`); same(k('acceleratorbug', 'For {{2 turns}}: friends in its lane move +2 hexes. No damage.'), 'SECONDARY \u00b7 NO DAMAGE', 'FAST LANE'); same(run(`_fcKind({ fx: 'POISONED for 2 turns, no damage.' }, { kind: 'move', el: 'toxic', types: ['elemental'] })`), 'SECONDARY \u00b7 TOXIC', 'TOXIC THREAD, as it was'); same(k('deadweight', 'PULL an enemy to its side'), 'SECONDARY \u00b7 PIERCING', 'CHAIN HOOK'); same(run(`_fcKind({ fx: '' }, { kind: 'ult', form: 'acceleratorbug', el: 'metal', types: dmgUltTypes('acceleratorbug') })`), 'EACH FRIEND\'S OWN HIT', 'LAUNCH THE TEAM'); same(run('FORM_CARDS.pic.deadweight'), -98, 'its picture'); });
    check('off the uniform screen nothing of it: no card is its species\', no card is a ball', () => { same(run(`String(uniformOn()) + formCardOf({ evolved: 'embercowl', element: 'fire' }, 'basic') + cardOrbGhost({}, {}, 'walk', null, null, 70)`), 'falsenullfalse', 'off'); });
    check('a look only: a rule, a price or a robot reads neither', () => { const use = scriptOrder().filter(f => fs.existsSync(path.join(ROOT, f)) && /formCard|cardCondSync|cardOrb/.test(rd(f))).sort().join(); same(use, 'js/cardbattle.js,js/cardface.js,js/cardfan.js,js/cardorb.js,js/formcards.js,js/imgmap.js', 'who reads them'); same((rd('js/cardbattle.js').match(/formCard|cardCond|cardOrb\w+\(/g) || []).join(), 'cardOrbGhost(', 'in the battle\'s rules: the dragged card\'s picture alone'); });

    if (!findChromium()) { console.log('\nno Chromium on this machine: the page checks are skipped'); if (failures) { console.log('\n' + failures + ' FAILING'); failLoudExit(1); } console.log('\nALL FORM CARD CHECKS PASS'); return failLoudExit(0); }

    group('IN A REAL BROWSER: every card of the thirty-three');
    const A = realPage('dev&engine=3d&battles=cards&instinct&tutorial=skip&uniform', HEAD + BATTLE(['fire', 'toxic', 'core']) + `
      var box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:1180px;height:820px;z-index:99999;display:flex;flex-wrap:wrap;gap:50px;padding:50px;overflow:hidden'; document.body.appendChild(box); o.bad = []; o.n = 0; o.plainLook = []; o.fx = []; o.price = []; o.small = 99; var ALL = ${JSON.stringify(FORMS.map(f => f[0]))};
      document.fonts.load('italic 900 20px "GL Saira"').then(function () { return document.fonts.load('600 14px "MK Archivo"'); }).then(function () { try {
      ALL.forEach(function (id) { var E = EVOLUTIONS[id], f = testChamberMember({ element: E.element, role: E.role, evolved: true, level: 12 }, [player.x, player.y]); if (f.evolved !== id) { o.bad.push(id + ' made ' + f.evolved); return; } var cs = cardBattleCards(f).filter(function (c) { return !c.hand; }), t = document.createElement('div'); t.innerHTML = cs.map(_cbCardHTML).join('');
        Array.prototype.slice.call(t.children).forEach(function (d) { var kd = d.dataset.kind, k = id + ' ' + kd + ' ' + (d.dataset.id || ''), m = _cfOwnModel(d, f); if (!m.form) { o.bad.push(k + ': the plain face'); return; } o.n++; box.innerHTML = cardFaceHTML(m); var c = box.firstChild, q = function (s) { return c.querySelector(s); }, R = function (e) { var g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }, cr = c.getBoundingClientRect();
          ['fc-art', 'fc-face', 'fc-kind', 'fc-band', 'fc-cost', 'fc-name', 'fc-fx', 'fc-foot'].forEach(function (p) { if (c.querySelectorAll('.' + p).length !== 1) o.bad.push(k + ': ' + p); }); if (/undefined|NaN/.test(c.outerHTML)) o.bad.push(k + ': undefined');
          if (R(q('.fc-fx')).bottom > q('.fc-foot').getBoundingClientRect().top) o.bad.push(k + ': its words run into its foot'); ['.fc-name', '.fc-kind', '.fc-who'].forEach(function (s) { if (R(q(s)).right > cr.right - 18) o.bad.push(k + ': ' + s + ' too long'); }); o.small = Math.min(o.small, parseFloat(q('.fc-fx').style.fontSize));
          var w = kd === 'ult' ? dmgUltTypes(id) : kd === 'basic' ? [dmgFormType(f, 'main')] : kd === 'move' ? [dmgFormType(f, 'alt')] : [], el = w.indexOf('elemental') >= 0, fx = q('.fk-fx'); if (!!fx !== el || (fx && fx.getAttribute('src') !== formCardSrc('fx-' + E.element))) o.fx.push(k + ' ' + w + ' ' + (fx ? 'lit' : 'dark')); var icon = !!q('.fc-kind svg'); if (icon !== (el || kd === 'walk' || kd === 'block')) o.fx.push(k + ' its element\\'s icon');
          if (q('.fc-face').style.backgroundImage.indexOf('frame-' + DICE_FORM_FAMILY[id] + '-' + E.element + (DICE_FORM_FAMILY[id] === 'elemental' && !el && kd !== 'walk' && kd !== 'block' ? '-plain' : '') + '.webp') < 0) o.plainLook.push(k); var n = cardBattleCost(f, kd, d.dataset.id || null) || 0, g = q('.fc-cost').textContent; if (g !== (n ? String(n) : kd === 'walk' || kd === 'block' ? '' : 'FREE')) o.price.push(k + ' ' + g + ' for ' + n);
          if (kd === 'walk' || kd === 'block') { if (q('.fk-pic').style.backgroundImage.indexOf('img/formcards/' + id + '-' + (kd === 'walk' ? 'move' : 'block') + '.webp') < 0) o.bad.push(k + ': its picture'); } }); }); done(); } catch (e) { o.threw = String(e && e.stack || e); done(); } });
    ` + TAIL);
    check('the page started and nothing threw', () => { same(A.threw, undefined, 'threw'); same(A.started, true, 'the battle'); same((A.errs || []).join(' | '), '', 'errors'); });
    check('all of them (170: the thirty-three\'s attacks, Ultimates, MOVE and BLOCK) are on their species\' border with every part once, their words clear of the foot, their names whole, no letter under 11 px of 225', () => { same(A.n, 170, 'the cards'); same(A.bad.join(' / '), '', 'wrong'); same(A.plainLook.join(' / '), '', 'the wrong border'); ok(A.small >= 11, 'smallest ' + A.small); });
    check('its element\'s effect on an attack the game types Elemental, and on no other; a physical attack without its element\'s icon', () => same(A.fx.join(' / '), '', 'wrong'));
    check('the price in the gem is the card\'s own (cardBattleCost): a number, FREE, or for MOVE and BLOCK their picture', () => same(A.price.join(' / '), '', 'wrong'));

    group('IN A BATTLE: the hand, the cards with a condition, the spark ball');
    const B = realPage('dev&engine=3d&battles=cards&instinct&tutorial=skip&uniform', HEAD + BATTLE(['fire', 'toxic', 'core']) + `
      var pick = function (f) { _cb.popPick = f; show(); }, S = _cbSquad(), reach = function (t) { return S.some(function (f) { return _cbCanHit(f, t, 'basic', null); }); }, foes = _cb.foes.filter(_cbFoeOk), foe = foes.filter(reach)[0] || foes[0], ids = ${JSON.stringify(CONDS.map(c => c[0]))}; _cb.tc.hand = ids.slice(0, 7); _cb.en.hand = []; _cb.en.bank = []; _cb.pile = []; _cbPileSync(_cb); if (!reach(foe)) { var nb = cardHexNb.apply(null, _cbSq(S[0])).filter(function (c) { return _cbSquad().concat(foes, player).every(function (u) { return cardHexKey(_cbSq(u)[0], _cbSq(u)[1]) !== cardHexKey(c[0], c[1]); }); })[0], sl = _cb.slots.get(foe); foe.x = sl.x = nb[0]; foe.y = sl.y = nb[1]; } o.near = reach(foe); S.forEach(function (f) { _cb.en.on.set(f, ['fire', 'fire', 'toxic', 'ice']); }); pick(S[0]);
      o.own = QA('#cbFan .cf-own .fc-card').map(function (c) { return c.className.split(' ').slice(0, 3).join(' '); }).join(); o.warm = Object.keys(_fcWarm).length;
      var lit = function () { cardCondSync(true); return QA('#cbFan .cf-hand.cf-met').map(function (c) { return c.dataset.id; }).sort().join() + '|' + QA('#cbFan .cf-hand .fk-fx').length; }; pick(player); o.c0 = lit(); var can = ids.filter(function (id) { return cardCondLit(id); }); o.first = can.join();
      foe.burning = 300; o.c1 = [cardCondLit('flashpoint'), cardCondLit('fester')].join(); foe.burning = 0; foe.health = foe.maxHealth * 0.1; o.c2 = [cardCondLit('finish'), cardCondLit('flashpoint')].join(); o.c2s = lit(); foe.health = foe.maxHealth; o.c3 = cardCondLit('finish'); o.c3s = lit(); var c = Q('#cbFan .cf-hand[data-id="finish"]'); o.same = !!c && !c.classList.contains('cf-met');
      var P = Object.keys(_cb).length; _cb.playing = true; o.c4 = cardCondLit('honed_edge'); _cb.playing = false;
      o.balls = []; var grab = function (sel, f) { pick(f); var c = Q(sel); if (!c) { o.balls.push(sel + ' none'); return; } var r = c.getBoundingClientRect(), at = [r.left + 26, r.top + 60]; ptr('pointerdown', at, c); ptr('pointermove', [at[0] + 10, at[1] - 60]); ptr('pointermove', [600, 330]); step(1); var g = Q('#cbScreen .co-ghost'), b = g && g.querySelector('.co-ball'), t = g && g.querySelector('textPath');
        o.balls.push(g ? [t.textContent, g.querySelectorAll('.co-z').length, Math.round(b.getBoundingClientRect().width / 2 / _cbTilePx() * 100) / 100 <= 0.8, g.querySelectorAll('.fc-card').length, QA('#cbScreen .cb-ghost, #cbScreen .cbk-ghost').length].join(':') : 'no ball'); var tl = Q('#cbScreen .cb-tell'); if (g && tl && tl.style.display !== 'none') { var cb = b.querySelector('circle').getBoundingClientRect(); o.over = (o.over || 0) + (tl.getBoundingClientRect().bottom > cb.top + 22 ? 1 : 0); } ptr('pointercancel', [600, 330]); step(1); o.left = QA('#cbScreen .co-ghost').length; };
      grab('#cbFan .cf-own[data-kind="basic"]', S[0]); grab('#cbFan .cf-own[data-kind="walk"]', S[0]); grab('#cbFan .cf-own[data-kind="block"]', S[0]); grab('#cbFan .cf-hand[data-id="fester"]', S[1]); _cb.en.hand = ['ice']; _cb.tc.hand = []; _cb.pile = []; _cbPileSync(_cb); grab('#cbFan .cf-hand[data-kind="energy"]', S[0]);
      // THE TILE UNDER THE FINGER (the owner, 2026-12-26: "the tiles have been feeling off"): points all over the field's hexes, as they are drawn, each asked of the pick and of a MOVE card
      pick(player); var V = VIEW3D.view, W = { kind: 'walk', id: null, f: S[0] }, cr = canvas.getBoundingClientRect(), kx = cr.width / canvas.width, ky = cr.height / canvas.height, rn = 7, rnd = function () { rn = rn * 16807 % 2147483647; return rn / 2147483647; }, cells = _csRoom().cells; V.screenOf(cells[0][0], cells[0][1], 0); o.tile = { n: 0, bad: [], mv: 0, mbad: [], near: 0 };
      for (var ci = 0; ci < cells.length; ci++) for (var j = 0; j < 12; j++) { var c = cells[ci], x = c[0] + rnd() - 0.5, y = c[1] + (rnd() - 0.5) * 1.15, key = cardHexKey(c[0], c[1]); if (cardHexKey(x, y) !== key) continue; var s = V.screenNow(x, y, _csLift(c[0], c[1])), t = cardShapeTileAt(s[0], s[1], V); o.tile.n++; if (!t || cardHexKey(t.x, t.y) !== key) o.tile.bad.push(key);
        var ev = { clientX: cr.left + s[0] * kx, clientY: cr.top + s[1] * ky }; if (_cbOverBand(ev) || (typeof uniFoeHeld === 'function' && uniFoeHeld(ev))) continue; o.tile.mv++; if (!_cbFoeOnTileAt(ev) && _cbDragFoe(ev)) o.tile.near++; var m = _cbDragAim(W, ev); if (!m || !m.tile || cardHexKey(m.x, m.y) !== key || W.foe) o.tile.mbad.push(key); }
      // the floor's picture lies on the battle's hexes: its hexes' middles are at the whole numbers of its uv and halfway between (design/style-evolution/live/floor.js hexFloorTexture, hexFloorUV)
      o.tile.floor = cells.filter(function (c) { var u = c[0], v = c[1] / Math.sqrt(3), f = function (q) { return Math.abs(q - Math.round(q)) < 1e-6; }; return !((f(u) && f(v)) || (f(u - 0.5) && f(v - 0.5))); }).length;
      // THE CREATURE PICKED UP (the owner, 2026-12-26: "you actually pick up the character model"): from its MOVE card, by itself on the floor; the hand redrawn under the drag; let go; put back
      pick(S[0]); S.forEach(function (f) { _cb.orders = _cb.orders.filter(function (x) { return x.f !== f; }); }); step(40); var f0 = S[0], draw = function (k) { for (var q = 0; q < k; q++) { V.dry(true); _simStep(true); } }, onPage = function (x, y, up) { V.screenOf(x, y, 0); var s = V.screenNow(x, y, (up || 0) + _csLift(x, y)); return [cr.left + s[0] * kx, cr.top + s[1] * ky]; }, info = function () { var i = V.heldInfo(f0); return i ? [i.held, Math.round((i.y - o.rest.y) * 100) / 100 > 2, i.shadows > 0].join() : 'none'; };
      draw(4); o.rest = V.heldInfo(f0); o.hold = { rest: info() }; var sq = cardBattleWalkSquares(f0), T = sq[0], Tp, away = [f0.x, f0.y - 1.2], card = Q('#cbFan .cf-own[data-kind="walk"]'), r0 = card.getBoundingClientRect(), a0 = [r0.left + 26, r0.top + 60];
      ptr('pointerdown', a0, card); ptr('pointermove', [a0[0] + 10, a0[1] - 60]); Tp = onPage(T[0], T[1]); ptr('pointermove', Tp); draw(30); Tp = onPage(T[0], T[1]); ptr('pointermove', Tp); draw(40);
      var H = cardBattleHeld(), i1 = V.heldInfo(f0); o.hold.card = info() + ' ' + (_cbDrag && _cbDrag.g.style.visibility) + ' ' + (!!H && Math.hypot(H.x - T[0], H.y - T[1]) < 0.05) + ' ' + (cardHexKey(_cbDrag.aim.x, _cbDrag.aim.y) === cardHexKey(T[0], T[1]));
      _cf.key = ''; _cbRefresh(); step(2); cardBattleScreen(); o.hold.redrawn = [_cbDrag && _cbDrag.card.isConnected, Q('#cbFan').classList.contains('cf-dragging'), !!cardFanLow(), QA('#cbFan .cf-card.cf-up:not(.lifted)').length].join();
      ptr('pointerup', Tp); o.hold.order = _cb.orders.filter(function (x) { return x.f === f0 && x.kind === 'walk'; }).length; draw(150); o.hold.home = info(); var i2 = V.heldInfo(f0); o.hold.back = Math.hypot(i2.x - f0.x, i2.z - f0.y) < 0.03 && i2.tilt === 0;
      cardBattleResetUnit(f0); draw(4); var bp = onPage(f0.x, f0.y, CARD_BATTLE.pickH), cv = Q('#view3dCanvas'); cv = document.elementFromPoint(bp[0], bp[1]) || cv; o.hold.under = cv.id; ptr('pointerdown', bp, cv); ptr('pointermove', [bp[0] + 16, bp[1]], cv); Tp = onPage(T[0], T[1]); ptr('pointermove', Tp); draw(30); o.hold.self = info() + ' ' + (_cbDrag && _cbDrag.kind) + ' ' + (_cbDrag && _cbDrag.f === f0); _cbDragCancel(); draw(150); o.hold.none = info() + ' ' + _cb.orders.filter(function (x) { return x.f === f0; }).length;
      o.names = S.map(function (f) { return f.evolved; }).join(); o.long = Math.max.apply(null, Object.keys(EVOLUTIONS).map(function (id) { var U = String(cardOrbSVG({ name: 'CONTAMINATION NETWORK', col: '#66ff66', icon: '', s: 50 })); return parseFloat(/font-size="([0-9.]+)"/.exec(U)[1]); })); done();
    ` + TAIL);
    check('the page started and nothing threw', () => { same(B.threw, undefined, 'threw'); same(B.started, true, 'the battle'); same((B.errs || []).join(' | '), '', 'errors'); });
    check('a picked follower\'s cards in the hand are its species\' and its pictures were fetched as the battle started', () => { ok(/^(fc-card fk fk-[a-z]+,?){5,6}$/.test(B.own), B.own); ok(B.warm >= 9, B.warm + ' fetched'); });
    check('a card with a condition lit only while one of yours meets it on an enemy it can hit: FLASHPOINT on a burning one (FESTER too: a harmful status), FINISH on one nearly down; let go dark where it stands; dark while a round plays out', () => { same(B.c1, 'true,true', 'burning'); same(B.c2, 'true,false', 'low'); ok(/finish/.test(B.c2s), 'FINISH lit on screen: ' + B.c2s); same(B.c3, false, 'healed'); same(B.same, true, 'let go on screen'); same(B.c4, false, 'a round playing'); ok(!/finish|flashpoint|fester|shatter/.test(B.first), 'nothing met at first: ' + B.first); });
    check('a card dragged is a ball with its name wrapped round it, three sets of sparks, under a tile wide, no card in it, gone when let go', () => { const L = B.balls; same(L.length, 5, 'the five'); same(L.map(x => x.split(':').slice(1).join(':')).join(), Array(5).fill('3:true:0:0').join(), 'the balls: ' + L.join(' / ')); same(L.slice(1).map(x => x.split(':')[0]).join(), 'MOVE,BLOCK,FESTER,ICE ENERGY', 'their names'); same(B.left, 0, 'left behind'); same(B.over || 0, 0, 'a line over the ball'); });
    check('a long name is made smaller, never cut (CONTAMINATION NETWORK)', () => ok(B.long >= 12 && B.long < 28, 'its letters ' + B.long));

    check('THE TILE UNDER THE FINGER: at every point of every hex of the field the hex picked is the one it is drawn in (the nearest middle was the next hex\'s one time in eight)', () => { const t = B.tile; ok(t.n > 400, t.n + ' points'); same(t.bad.length, 0, 'wrong of ' + t.n + ': ' + t.bad.slice(0, 4)); });
    check('a MOVE card held near an enemy keeps the hex under the finger and lights no enemy (it jumped to the enemy\'s)', () => { const t = B.tile; ok(t.mv > 200 && t.near > 10, t.mv + ' points, ' + t.near + ' of them near an enemy'); same(t.mbad.length, 0, 'wrong of ' + t.mv + ': ' + t.mbad.slice(0, 4)); });
    check('THE CREATURE PICKED UP: its MOVE card dragged into the fight lifts its own 3D body to the finger (no ball), its shadow off, over the hex that is lit; the hand made anew meanwhile stays down with the card still held; let go, its MOVE is ordered and it is back on its hex, upright, its shadow on', () => { const h = B.hold; same(h.rest, 'false,false,true', 'standing'); same(h.card, 'true,true,false hidden true true', 'in hand'); same(h.redrawn, 'true,true,true,0', 'the hand redrawn'); same(h.order, 1, 'its order'); same(h.home, 'false,false,true', 'let go'); same(h.back, true, 'on its hex'); });
    check('grabbed on the floor and dragged, the creature is the one lifted; put back, nothing is ordered', () => { const h = B.hold; same(h.self, 'true,true,false walk true', 'in hand (' + h.under + ')'); same(h.none, 'false,false,true 0', 'put back'); });
    check('the floor\'s own hexes lie on the battle\'s, every one', () => same(B.tile.floor, 0, 'off the picture\'s'));

    if (failures) { console.log('\n' + failures + ' FAILING'); failLoudExit(1); }
    console.log('\nALL FORM CARD CHECKS PASS'); failLoudExit(0);
})().catch(failLoudCatch);
