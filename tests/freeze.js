// FREEZE (js/freeze.js; docs/CARD-REDESIGN.md §6.5a; the owner, 2027-01-01: "ice followers in general could just be able to freeze a card and they don't have that energy creation ability"; by question box "Lose the energy only",
// "Once a turn, free", "Yes, build it", "Only ICE"): each ICE creature standing puts one card of the hand on ice a turn, free; an ICE energy in the bank holds each; undone by UNDO or a tap; a card that cannot be played now may go too;
// the robots by the same rule; on the real screen a card dragged into the slot over the bank, at both iPad sizes.
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function findChromium() {
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = []; try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    return null;
}
function onePage(post, size) {
    const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fz-')), file = path.join(dir, 'game.html'); let dom = '';
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>CARD_BATTLE.diceShow = false;' + FOE + '</script><script>' + post + '</script></body>'));
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + path.join(dir, 'p'), '--window-size=' + size, '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?dev&testchamber&engine=3d&battles=cards&instinct&uniform'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__tc"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : { none: true };
}
const realPage = (post, size) => { const r = onePage(post, size); return r && r.none ? onePage(post, size) : r; };

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CIRCUIT_DECK88.on = false; /* (the robots on their own decks, whose cards this suite checks; what they play until the tournament: tests/deck88.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the TOXIC CARRIER (or the robot __who names), yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); } __fight(globalThis.__who || 'carrier_ice'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };   /* (a robot just fought is not ready at once) */
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
        globalThis.__on = H => [...H.en.on.values()].reduce((n, L) => n + L.length, 0);
        globalThis.__all = H => { const D = _cbDiscardOf(H); return _cbPileLeft(H) + _cbPileHandN(H) + D.energy.length + D.tactic.length; };
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) { const f = _cbSquad().find(u => u.role === 'brawler' && !_cb.acted.has(u)) || _cbSquad()[0]; cardBattlePlay(f, 'basic', null, _cb.foes.filter(_cbFoeOk)[0]); } if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };`);
    const had = run('typeof followers !== "undefined" && followers.length');


    run(`globalThis.__set = (tc, en) => { _cb.tc.hand = tc.slice(); _cb.en.hand = en.slice(); _cb.en.on.clear(); if (_cbStoreOf) try { _cbStoreOf(_cb).length = 0; } catch (e) {} _cb.pile = []; _cbPileSync(_cb); _cbRefresh(); };
        globalThis.__near = (f, a) => { const q = _cbSq(a), taken = _cbSquad().concat(_cb.foes).filter(u => u !== f).map(u => _cbSq(u)), h = cardHexNb(q[0], q[1]).find(c => !taken.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4)); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; f.path = null; _cb.slots.set(f, { x: h[0], y: h[1] }); };
        globalThis.__one = (tc, en) => { __go(); const f = _cbSquad().find(u => u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; __near(f, a); __set(tc, en); return { f, a }; };
        globalThis.__sum = () => [_cb.tc.used.join(), (_cb.tc.gone || []).join(), _cb.en.used.length, _cb.tc.hand.join()].join(':');`);
    ok(had >= 3, 'followers');

    run(`globalThis.__ice = (els, bank, hand) => { __go(); __set(hand || ['shatter_tc', 'pierce', 'mark'], ['fire']); _cbSquad().forEach((u, i) => { u.element = els[i]; u._cbFrz = null; }); _cb.tc.ice = null; _cb.tc.iceMore = []; _cb.undo = []; _cb.ashPick = null; const S = _cbStoreOf(_cb); S.length = 0; for (const e of bank) S.push(e); _cb.pile = []; _cbPileSync(_cb); };
        globalThis.__st = () => [cardIceList(_cb).map(c => c.id).join(), _cb.tc.hand.join(), freezeWhy()].join('|');`);
    group('THE RULE');
    check('one a turn for each ICE creature, free: not its action, no energy spent; the card leaves the hand for the ice', () => {
        const r = J(`(function(){ __ice(['ice', 'fire', 'toxic'], ['ice', 'ice']); const o = {}, u = freezeWho(_cb); o.who = u && u.element; o.why = freezeWhy(); o.did = freezeDo('shatter_tc'); o.st = __st(); o.bank = _cbStoreOf(_cb).join(); o.acted = _cb.acted.has(u) || _cbSpent(u); o.again = [!!freezeWho(_cb), freezeDo('pierce'), __st()]; return o; })()`);
        same(r.who, 'ice', 'who'); same(r.why, '', 'why'); same(r.did, true, 'did'); same(r.st, 'shatter_tc|pierce,mark|NO ICE CREATURE CAN FREEZE A CARD NOW', 'after'); same(r.bank, 'ice,ice', 'the bank'); same(r.acted, false, 'its action'); same(r.again.join(), 'false,false,shatter_tc|pierce,mark|NO ICE CREATURE CAN FREEZE A CARD NOW', 'a second');
    });
    check('an ICE energy in the bank holds each card: with none it says so; two ICE creatures freeze two with two energies, one with one', () => {
        same(run(`__ice(['ice', 'fire', 'toxic'], ['fire']); freezeWhy() + '|' + freezeDo('pierce') + '|' + cardIceList(_cb).length`), 'NEEDS ICE ENERGY IN YOUR BANK|false|0', 'none');
        same(run(`__ice(['ice', 'ice', 'toxic'], ['ice', 'ice']); [freezeDo('pierce'), freezeDo('mark'), cardIceList(_cb).length, freezeWhy()].join()`), 'true,true,2,NO ICE CREATURE CAN FREEZE A CARD NOW', 'two');
        same(run(`__ice(['ice', 'ice', 'toxic'], ['ice']); [freezeDo('pierce'), freezeDo('mark'), cardIceList(_cb).length, freezeWhy()].join()`), 'true,false,1,NEEDS ANOTHER ICE ENERGY IN YOUR BANK', 'one');
        same(run(`__ice(['fire', 'water', 'toxic'], ['ice']); [!!freezeWho(_cb), freezeMay(), freezeDo('pierce')].join()`), 'false,false,false', 'no ICE creature');
    });
    check('taken back: UNDO, or a tap the same turn, puts the card in the hand and lets its creature freeze again; from the next round a tap takes it, 1 less once', () => {
        const r = J(`(function(){ const o = {}; __ice(['ice', 'fire', 'toxic'], ['ice']); freezeDo('shatter_tc'); o.undo = [cardBattleUndo(), __st()]; __ice(['ice', 'fire', 'toxic'], ['ice']); const full = tacticCost('shatter_tc'); freezeDo('shatter_tc'); o.tap = [freezeTap(0), __st(), _cb.undo.length]; freezeDo('shatter_tc'); cardIceList(_cb)[0].r--; _cbRefresh(); o.say = _fzSay(cardIceList(_cb)[0]); o.take = [freezeTap(0), _cb.tc.hand.indexOf('shatter_tc') >= 0, cardIceList(_cb).length]; o.full = full; return o; })()`);
        ok(r.undo[0], 'UNDO'); same(r.undo[1].split('|')[0], '', 'UNDO: the ice'); same(r.undo[1].split('|')[2], '', 'UNDO: may again'); ok(/shatter_tc/.test(r.undo[1].split('|')[1]), 'UNDO: the hand'); same(r.tap[0], true, 'tap'); ok(/shatter_tc/.test(r.tap[1].split('|')[1]) && r.tap[1].split('|')[2] === '', 'tap ' + r.tap[1]); same(r.tap[2], 0, 'nothing left to undo'); same(r.say, 'COSTS 1 LESS', 'ready'); same(r.take.join(), 'true,true,0', 'taken');
    });
    check('the next round the same creature may freeze another; a fallen one freezes none; off by its switch', () => {
        const r = J(`(function(){ const o = {}; __ice(['ice', 'fire', 'toxic'], ['ice']); freezeDo('pierce'); freezeTap(0); const u = _cbSquad()[0]; freezeDo('pierce'); o.now = !!freezeWho(_cb); _cb.round++; o.next = !!freezeWho(_cb); _cb.round--; u._cbFrz = null; const h = u.health; u.health = 0; u.dead = true; o.fallen = !!freezeWho(_cb); u.health = h; u.dead = false; CARD_BATTLE.freeze = false; o.off = !!freezeWho(_cb); CARD_BATTLE.freeze = true; return o; })()`);
        same(JSON.stringify(r), '{"now":false,"next":true,"fallen":false,"off":false}', 'who');
    });
    check('only a tactic card of the hand: not an energy card, an attack, or a card that is not there', () => same(run(`__ice(['ice', 'fire', 'toxic'], ['ice']); [freezeCard('chance', 'pierce'), freezeCard('energy', 'fire'), freezeCard('basic', null), freezeCard('chance', 'finish')].join()`), 'true,false,false,false', 'what'));
    check('THE ROBOTS, by the same rule: once its round is planned each ICE form keeps one card left in its hand, an ICE energy in its bank for each', () => {
        const r = J(`(function(){ const o = {}; __go(); const R = _cb.rob, F = _ccForms(); F.forEach((a, i) => { a.element = i ? 'fire' : 'ice'; a._cbFrz = null; }); R.tc.ice = null; R.tc.iceMore = []; R.tc.hand = ['shatter_tc', 'pierce', 'mark']; const S = _cbStoreOf(R); S.length = 0; S.push('ice', 'ice'); R.pile = null; _cbPileSync(R); o.n = freezeRob(); o.ice = cardIceList(R).length; o.hand = R.tc.hand.length; o.again = freezeRob(); F[0]._cbFrz = null; cardIceBack(R, cardIceList(R)[0]); S.length = 0; for (const L of R.en.on.values()) for (let i = L.length; i--;) if (L[i] === 'ice') L.splice(i, 1); o.none = freezeRob(); return o; })()`);
        same(JSON.stringify(r), '{"n":1,"ice":1,"hand":2,"again":0,"none":0}', 'its ice');
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); }); localStorage.setItem('conduit_fp_battletips', JSON.stringify(['speed', 'bank', 'energy', 'attack']));
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; _bgNews = function () { return null; }; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1); for (i = 0; i < 300 && typeof cardSetupYours === 'function' && cardSetupYours(); i++) { cardSetupDone(); step(1); }
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan, #cbScreen #cbFan *, #cbScreen #cbBank * { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, mid = function (e) { var b = box(e); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
    var whole = function (e) { var b = box(e); return b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight && b[2] - b[0] > 20; }, over = function (e) { var b = box(e); return QA('#cbFan .cf-hand, #cbFan .un-store, #cbFan .un-chipx, #cbFan .cf-squad > *, #cbBank').filter(function (x) { var c = box(x); return !x.contains(e) && c[2] - c[0] > 2 && c[0] < b[2] - 3 && c[2] > b[0] + 3 && c[1] < b[3] - 3 && c[3] > b[1] + 3; }).map(function (x) { return x.className || x.id; }).join(); };
    var see = function () { step(1); _cbRefresh(); if (_cf) _cf.key = ''; cardBattleScreen(); }, sq = _cbSquad(); sq.forEach(function (u) { if (u !== player) u.element = 'fire'; }); var ice = sq.filter(function (u) { return u.isFollower; })[0]; ice.element = 'ice'; ice._cbFrz = null;
    var set = function (bank) { _cb.inst.level = Math.max(_cb.inst.level | 0, 3); _cb.tc.hand = ['shatter_tc', 'deep_freeze', 'finish']; _cb.en.hand = ['ice']; var S = _cbStoreOf(_cb); S.length = 0; bank.forEach(function (e) { S.push(e); }); _cb.pile = []; _cbPileSync(_cb); see(); }, card = function (id) { return Q('#cbFan .cf-card[data-id="' + id + '"]'); };
    _cb.popPick = player; step(60); set(['fire', 'ice']); var s = Q('#cbFan .un-frs'); out.slot = [!!s, s && s.textContent, s && whole(s), s && over(s), QA('#cbFan .cf-squad .un-elt').filter(function (b) { return b.textContent === 'FREEZE'; }).length, QA('#cbBank .cbk-orb.fz-by').map(function (o) { return o.dataset.id; }).join(), QA('#cbFan .fz-tie path').length].join('|');
    var P = function (t, e, x, y) { e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, clientX: x, clientY: y, button: 0, buttons: t === 'pointerup' ? 0 : 1 })); };
    var carry = function (c, to) { var b = box(c), x = (b[0] + b[2]) / 2, y = b[1] + 40; P('pointerdown', c, x, y); P('pointermove', document, x - 10, y - 40); var q = [(x + to[0]) / 2, (y + to[1]) / 2]; P('pointermove', document, q[0], q[1]); P('pointermove', document, to[0], to[1]); };
    var c = card('shatter_tc'); carry(c, mid(s)); out.held = [!!_cbDrag, _cbDrag && _cbDrag.frz, !!Q('.co-ghost .fz-held'), (Q('.cb-tell') || {}).textContent].join('|'); P('pointerup', document, mid(s)[0], mid(s)[1]); see();
    var f = Q('#cbFan .un-frc'); out.ice = [cardIceList(_cb).map(function (x) { return x.id; }).join(), !!card('shatter_tc'), f && f.querySelector('.fz-nm').textContent, f && whole(f), f && over(f), !!Q('#cbFan .un-frs'), QA('#cbFan .cf-squad .un-elt').filter(function (b) { return b.textContent === 'FREEZE'; }).length, QA('#cbFan .fz-tie path').length, !!(f && f.querySelector('.fc-card'))].join('|');
    f.click(); see(); out.undone = [cardIceList(_cb).length, !!card('shatter_tc'), !!Q('#cbFan .un-frs')].join('|');
    set(['fire']); out.need = [!!Q('#cbFan .un-frs')]; carry(card('deep_freeze'), [innerWidth * 0.4, innerHeight * 0.4]); see(); s = Q('#cbFan .un-frs'); out.need.push(s && s.textContent, s && s.classList.contains('no'), cardIceList(_cb).length); P('pointerup', document, 2, 2); see(); out.need = out.need.join('|');
    _cb.tc.ice = null; set(['ice']); ice._cbFrz = null; see(); _cb.popPick = ice; _cf.key = ''; cardBattleScreen(); step(2); see(); s = Q('#cbFan .un-frs'); out.open = [document.body.classList.contains('uni-port'), !!s, s ? whole(s) : '', s ? over(s) : ''].join('|');
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '1024,768']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('the slot over the bank, whole, clear of everything, joined to the ICE energy; FREEZE on the one ICE creature\'s tile' + S, () => same(r.slot, 'true|FREEZE HERE|true||1|ice|1', 'slot'));
        check('a card carried there frosts over and says so; let go, it stands in its ice, whole, joined to its energy, the slot and the tag gone' + S, () => { same(r.held, 'true|true|true|LET GO TO FREEZE IT', 'held'); same(r.ice, 'shatter_tc|false|SHATTERTAP TO UNDO|true||false|0|1|true', 'in the ice'); same(r.undone, '0|true|true', 'a tap the same turn'); });
        check('with no ICE energy in the bank: no slot, and while a card is held the slot says what it needs' + S, () => same(r.need, 'false|NEEDS ICE ENERGY|true|0', 'needs'));
        check('with a creature\'s card open the slot is still whole and clear' + S, () => same(r.open.replace(/^true\|true\|true\|$/, 'ok'), 'ok', 'open'));
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
