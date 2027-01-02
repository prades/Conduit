// THE CARD POP-OUT (js/cardinfo.js; docs/CARD-WORDS.md; the owner, 2026-12-25: "when you tap the card, it makes it bigger, and then you can tap away to close the card [...] We'll have it all right next
// to it"; "a smaller pop out, that's kind of see-through [...] that can be seen in the card battle"; "things that they might not know that the card provides them"; "like this will increase your
// instinct if played in conjunction with another card"): every card has its words, true to the rules they name; in a real battle a tap opens it beside the card, a tap away closes it.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const { FOE } = require('./testfoe.js');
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
const BATTLE = body => `window.__errs = []; if (typeof CARD_BATTLE !== 'undefined') CARD_BATTLE.speedFast = Infinity;   /* (SPEED, 2026-12-05: these checks run with one action point each, as tests/cardbattle.js's older ones) */ window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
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

// the players' game out of a battle, started and still; then `body`
const MENU = body => `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  try { ${body} } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`;

(async () => {
    group('THE WORDS');
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    const run = s => vm.runInContext(s, context);
    const J = src => JSON.parse(run('JSON.stringify(' + src + ')'));
    // every card there is, as the pop-out reads it
    const ALL = J(`(() => { const out = {}, put = (k, c) => { const I = cardInfo(c); out[k] = I && Object.assign({}, I, { html: cardInfoHTML(I, '') }); };
        for (const id of tacticIds()) put('t-' + id, { k: 'tactic', id }); for (const id in CUBE_OPTIONS) put('o-' + id, { k: 'option', id }); for (const c of Object.values(EQUIP_CARDS)) put('g-' + c.id, { k: 'equip', c });
        for (const e of ELEMENTS) put('e-' + e.id, { k: 'energy', el: e.id });
        for (const id in EVOLUTIONS) { const d = EVOLUTIONS[id]; if (d.legacy) continue; const f = { evolved: id, role: d.role, element: d.element }; for (const kind of ['basic', 'move', 'ult', 'block', 'walk']) put('a-' + id + '-' + kind, { k: 'attack', f, kind, id: '' }); }
        return out; })()`);
    const ks = Object.keys(ALL);
    check('every tactic card, class card, equip card, energy card and every form\'s attacks have something GOOD TO KNOW; short enough for the small pane (150 letters; when and when not 60)', () => {
        ok(ks.length > 280, 'how many: ' + ks.length);
        same(ks.filter(k => !ALL[k] || !ALL[k].know).join(), '', 'cards with nothing to know');
        same(ks.filter(k => ALL[k].know.length > 150 || ALL[k].good.length > 60 || ALL[k].bad.length > 60).map(k => k + ' ' + ALL[k].know.length + '/' + ALL[k].good.length + '/' + ALL[k].bad.length).join(), '', 'too long');
        same(ks.filter(k => /undefined|NaN|null|\[\[|\{\{|<</.test(ALL[k].html)).join(), '', 'a hole or markup left in');
        same(ks.filter(k => /\b[Aa] (ICE|ELECTRIC)\b/.test(ALL[k].html.replace(/<[^>]+>/g, ''))).join(), '', 'a for an');
        same(ks.filter(k => ALL[k].words.filter(w => !/^(MULTIPACK|REFUND|SAVE|WARRANTY|NEVER HERE|STAYS FRESH)$/.test(w[0])).length > 2 || ALL[k].words.length > 3).join(), '', 'more than two words explained, or three with what kind of card it is');
    });
    check('no tip is left over for a card the game has not', () => {
        same(J('Object.keys(CARD_INFO_TACTIC).filter(id => !tacticDef(id))').join(), '', 'tactic cards'); same(J('Object.keys(CARD_INFO_OPTION).filter(id => !CUBE_OPTIONS[id])').join(), '', 'class cards');
        same(J(`[...new Set(tacticIds().flatMap(id => [...(tacticDef(id).face || '').matchAll(/\\[\\[([^\\]]+)\\]\\]/g)].map(m => m[1])))].filter(w => !CARD_WORDS[w] && !ELEMENTS.some(e => e.id.toUpperCase() === w || energyLabel(e.id) === w))`).join(), '', 'a word on a card with no line of its own');
    });
    check('the INSTINCT line is the rule\'s (js/cardbattle.js ARCHETYPES, the owner, 2026-12-28 and 29): a card names each archetype of its and says when it pays; a card of two says it earns 1 at most; a card of none says it earns nothing by itself; TEAM and class cards say they do not count; no line speaks of an element pair, or of +1 for each enemy, any more', () => {
        const bad = J(`tacticIds().filter(id => { const d = tacticDef(id), t = cardInfo({ k: 'tactic', id }).inst, L = cardArchetypes(id); if (/another [A-Z]+ card|pairs with nothing|counts as its follower's element|for each enemy/.test(t)) return true; if (d.team) return !/Does not count/.test(t);
            return !L.length ? !/No archetype/.test(t) : L.some(k => t.indexOf(INSTINCT_ARC.label[k] + ' card: +1') < 0) || !/Each archetype pays once a round/.test(t) || (L.length > 1) !== /The card earns 1 at most/.test(t); })`);
        same(bad.join(), '', 'cards whose line is not the rule'); same(J(`Object.keys(CUBE_OPTIONS).filter(id => !/Does not count/.test(cardInfo({ k: 'option', id }).inst))`).join(), '', 'class cards');
        same(J(`[cardInfo({ k: 'tactic', id: 'heavy_blow' }).inst, cardInfo({ k: 'tactic', id: 'cover' }).inst, cardInfo({ k: 'tactic', id: 'focus' }).inst, cardInfo({ k: 'tactic', id: 'restore' }).inst].join(' | ')`), 'ATTACK card: +1 when the attack it is on lands. A miss or a block earns nothing. Each archetype pays once a round; three in a round is a TRIPLE PLAY: +1 more. | BLOCK card: +1 when its follower blocks a hit this round. Each archetype pays once a round; three in a round is a TRIPLE PLAY: +1 more. | ATTACK card: +1 if its follower also lands an attack this round. Each archetype pays once a round; three in a round is a TRIPLE PLAY: +1 more. | HEAL card: +1 when it really heals one of yours or clears a status. HARVEST card: +1 when it really gives you energy. The card earns 1 at most. Each archetype pays once a round; three in a round is a TRIPLE PLAY: +1 more.', 'four of them, word for word');
    });
    check('ATTUNE says what the owner asked it to: a Brawler hits half with its element, ATTUNE brings the element out, no BLOCK stops that part', () => {
        const I = ALL['t-attune']; ok(/Brawlers hit half physical, half element/.test(I.know) && /three quarters/.test(I.know) && /no BLOCK/.test(I.know), I.know); same(run('DMG_PHYSICAL_W') + '|' + run('DMG_ELEMENTAL_W'), '0.5|0.75', 'the rule it tells');
    });

    group('STACKER, and the cards out of a battle (the owner, 2026-12-27)');
    check('STACKER is on the nineteen cards (BITTER END and RUNNING TAB, 2026-12-29; FULL THROTTLE, TIME RELEASE and PEDAL DOWN, 2027-01-02) whose bonus grows, in the ribbon of their type, and on no other', () => {
        same(J(`tacticIds().filter(tacticStacker).sort()`).join(), 'battering_ram,bitter_end,bulk_buy,chain_reaction,deep_freeze,expiration_date,for_the_fallen,full_throttle,gold_rush,heavy_load,heavy_petal,high_water,nest_egg,nothing_left_to_lose,on_a_roll,pedal_down,perennial,running_tab,time_release', 'which');
        same(J(`tacticIds().filter(id => tacticCardOf(id) && (/fc-band [a-z]+ two">.*fc-tag"><svg.*<\\/svg>STACKER<\\/span><\\/div>/.test(cardFaceHTML(tacticFaceModel(id))) !== tacticStacker(id) || !!cardInfo({ k: 'tactic', id }).stack !== tacticStacker(id)))`).join(), '', 'marked wrong');
        same(J(`tacticIds().filter(id => tacticStacker(id) && !/ (for each|per|each knockout) /.test(tacticDef(id).face))`).join(), '', 'its words count nothing');
    });
    check('why it is one: what it counts, and steps that are the rule\'s own numbers and the face\'s, OVERLOADED too', () => {
        const all = J(`Object.keys(TACTIC_STACKERS).map(id => { const C = CARD_CHANCE[id], S = tacticStack(id, ''), M = TACTIC_STACKERS[id]; return { id, face: C.face, S, by: C[M.by], most: M.most ? C[M.most] : 0, html: cardStackHTML(id, '') }; })`);
        for (const r of all) { const last = r.S.steps[r.S.steps.length - 1];
            const U = r.S.energy || r.S.turns, pl = r.S.heal || r.S.turns ? '' : '+', pc = U ? '' : '%';   /* (TIME RELEASE counts turns, 2027-01-02) */ ok(r.face.indexOf(pl + r.S.add + pc) >= 0 && r.html.indexOf('Each ' + r.S.each) >= 0, r.id + ': ' + r.html); ok(r.S.steps.length >= 2 && r.S.steps.length <= 6, r.id + ' steps ' + JSON.stringify(r.S.steps));
            ok(r.S.steps.every(s => s[1] === (U ? s[0] * r.by : Math.round(s[0] * r.by * 100))), r.id + ': a step is not the rule\'s ' + JSON.stringify(r.S.steps)); if (r.most) { same(last[1], r.S.energy ? r.most : Math.round(r.most * 100), r.id + '\'s last step is its most'); ok(r.face.indexOf(r.S.energy ? '{{' + last[1] + '}}' : pl + last[1] + '%') >= 0, r.face); } }
        same(J(`[tacticStack('on_a_roll', 'over').add, tacticStack('nothing_left_to_lose', 'over').steps.pop().join(), tacticStack('nest_egg', 'over').steps.pop().join()]`).join('|'), '40|6,90|4,100', 'overloaded (NEST EGG is MOREWATT!\'s since 2026-12-28: no OVERLOAD)');
    });
    const c = realPage('?dev&engine=3d&battles=cards&instinct&uniform&tutorial=skip', MENU(`
    var click = function (q) { var e = Q(q); if (!e) throw new Error('no ' + q); e.click(); }, T = function (q) { var e = Q(q); return e ? e.textContent : ''; };
    dialogueClear(); gameState.running = true; ['nothing_left_to_lose', 'chain_reaction', 'seep'].forEach(function (id) { tacticStock[id] = 2; });
    var stock = JSON.stringify(tacticStock), deck = JSON.stringify(deckList()); cardsOpen(); cardsRender(true);
    var tiles = function () { return QA('#cardsRoot .cd-tile').map(function (t) { return t.getAttribute('data-id'); }); };
    out.kinds = QA('#cardsRoot .cd-kindb').map(function (b) { return b.textContent + (b.classList.contains('on') ? '*' : ''); }); out.owned = tiles(); out.have = tacticIds().filter(function (id) { return tacticOwned(id) > 0; }).length; out.look0 = !!Q('.cd-look');
    click('#cardsRoot .cd-tile[data-id="tactic:nothing_left_to_lose"]'); var fx = function () { return T('.cd-look .fc-fx'); }, r = Q('.cd-lookin').getBoundingClientRect();
    out.open = { text: T('.cd-lookpane'), fx: fx(), cost: T('.cd-look .fc-cost b'), ways: QA('.cd-look .cw-b b').map(function (b) { return b.textContent; }), box: [r.left, r.top, r.right, r.bottom], win: [innerWidth, innerHeight] };
    click('.cd-look .cw-b.over'); out.over = [fx(), T('.cd-look .cf-way'), T('.cd-look .fc-cost b')]; click('.cd-look .cw-b.cheap'); out.cheap = [fx(), T('.cd-look .cf-way'), T('.cd-look .fc-cost b')]; click('.cd-look .cw-b.normal'); out.normal = [fx(), T('.cd-look .cf-way'), T('.cd-look .fc-cost b')];
    var n0 = T('.cd-look .fc-name'); click('.cd-look [aria-label="THE NEXT CARD"]'); out.next = [n0 !== T('.cd-look .fc-name'), QA('.cd-look').length]; click('.cd-look'); out.away = !Q('.cd-look');
    click('#cardsRoot .cd-kindb[data-kind="equip"]'); out.equip = tiles().filter(function (id) { return id.indexOf('tactic:') === 0; }).length; click('#cardsRoot .cd-tile'); out.side = !!Q('.cd-sidedetail .ci-pane') && !Q('.cd-look');
    var tk = Object.values(EQUIP_CARDS).filter(function (c) { return c.kind === 'tactic'; }).map(function (c) { return c.id; }); tk.forEach(function (id) { if (equipFound.indexOf(id) < 0) equipFound.push(id); }); cardsRender(true);
    out.eqTac = [tk.length > 0, tk.every(function (id) { return _cdStateOf(equipCard(id)) !== 'locked'; })]; click('#cardsRoot .cd-tile[data-id="' + tk[0] + '"]'); out.eqTac.push(!!Q('.cd-sidedetail .ci-pane') && !Q('.cd-look')); equipFound.length = 0;
    _cdTab = 'decks'; _cdDeckEdit = 0; cardsRender(true); click('#cardsRoot .gd-cell[data-key="tactic:seep"]'); out.builder = [T('.cd-look .fc-name'), QA('.cd-look .cw-b b').map(function (b) { return b.textContent; }).join()]; click('.cd-look .cd-sidex'); out.x = !Q('.cd-look');
    out.same = stock === JSON.stringify(tacticStock) && deck === JSON.stringify(deckList());`), '1180,820');
    if (!c) console.log('  (no Chromium: the collection is not checked)');
    else {
        check('the collection opens on your decks\' cards, each one you own; GEAR has the others, at the side as before', () => {
            ok(!c.none, 'no result'); same(c.threw || '', '', 'threw'); same((c.errs || []).join(' | '), '', 'errors');
            same(c.kinds.join(), 'CARDS*,GEAR', 'the two buttons'); same(c.owned.length, c.have, 'the cards owned'); ok(c.owned.every(id => /^tactic:/.test(id)), c.owned.join()); same([c.look0, c.equip, c.side].join(), 'false,0,true', 'nothing up front, EQUIP\'s own, its side'); same(c.eqTac.join(), 'true,true,true', 'an EQUIP card of the tactic kind that is yours is yours, and opens at the side');
        });
        check('a tap brings a card up with what a battle says beside it, whole on the screen; each way to play it is shown on its face; ◀ ▶ step, a tap away or ✕ closes; the deck builder\'s cards too; nothing owned or built is changed', () => {
            ok(/YOU OWN 2/.test(c.open.text) && /GOOD TO KNOW/.test(c.open.text) && /INSTINCT/.test(c.open.text) && /WHY IT IS A STACKEREach card you have burned/.test(c.open.text), c.open.text); same(c.open.ways.join(), 'NORMAL,CHEAP,OVERLOAD', 'the ways'); ok(c.open.box[0] >= 0 && c.open.box[1] >= 0 && c.open.box[2] <= c.open.win[0] && c.open.box[3] <= c.open.win[1], 'off the screen: ' + c.open.box.join());
            ok(/\+15%.*\+90%/.test(c.over[0]), c.over[0]); same(c.over.slice(1).join(), 'OVERLOADED,2', 'overloaded'); same(c.cheap.join('|'), c.open.fx + '|CHEAP|1', 'cheap'); same(c.normal.join('|'), c.open.fx + '||2', 'normal again');
            same(c.next.join(), 'true,1', 'the next card'); same([c.away, c.x, c.same].join(), 'true,true,true', 'away, the cross, nothing changed'); same(c.builder.join('|').toUpperCase(), 'SEEP|NORMAL,REFILL', 'the builder');
        });
    }
    group('IN A BATTLE (real browser)');
    const r = realPage('?dev&testchamber&engine=3d&battles=cards&instinct', BATTLE(`
    var I = function () { return document.getElementById('cbInfo'); }, tap = function (id) { var c = card(id), at = mid(c); ptr('pointerdown', at, c); ptr('pointerup', at, document.body); };
    var box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    out.shut = !I(); tap('seep'); var el = I(); out.open = !!el; out.up = _cf.up;
    if (el) { out.text = el.textContent; out.w = el.offsetWidth; out.box = box(el); out.card = box(card('seep')); out.win = [innerWidth, innerHeight]; var g = getComputedStyle(el); out.bg = g.backgroundColor + ' ' + g.backgroundImage; out.cut = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1; out.blur = g.backdropFilter || g.webkitBackdropFilter || ''; }
    out.played = _cb.tc.hand.length; ptr('pointerdown', [20, 20], I()); out.onIt = !!I() && !!_cf.up; _cbRefresh(); cardBattleScreen(); out.remade = !!I();
    ptr('pointerdown', [5, 5], document.body); ptr('pointerup', [5, 5], document.body); out.away = !I() && !_cf.up; out.hand = _cb.tc.hand.length;
    tap('focus'); out.second = I() ? I().textContent : ''; tap('perfect_block'); out.other = I() ? I().textContent : ''; tap('perfect_block'); out.again = !I();
    tap('seep'); var c = card('seep'), at = mid(c); ptr('pointerdown', at, c); ptr('pointermove', [at[0], at[1] - 150], document.body); out.drag = !I(); ptr('pointercancel', [at[0], at[1] - 150], document.body);
    _cb.inst.arc = _instArcFresh(); _cb.inst.arc.paid.attack = { id: 'fester' }; _cf.up = null; _cfLayout(); tap('seep'); out.now = I() ? I().textContent : ''; _cb.popPick = _cbSquad()[0]; _cbRefresh(); cardBattleScreen(); step(1); cardBattleScreen();
    var own = QA('#cbFan .cf-card').filter(function (c) { return c.dataset.kind === 'basic'; })[0]; if (own) { var p = mid(own); ptr('pointerdown', p, own); ptr('pointerup', p, document.body); out.own = I() ? I().textContent : ''; }
    cardBattleEnd(); step(2); cardBattleScreen(); out.end = !I();`), '1024,768');
    if (!r) console.log('  (no Chromium: the pop-out is not checked in a battle)');
    else {
        check('the page ran, nothing broke', () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('a tap on a card raises it and opens a small see-through pane beside it, no button to press; whole on the screen, nothing cut, not over the card; the card is not played', () => {
            ok(r.shut, 'open before a tap'); ok(r.open, 'not open'); ok(r.w <= 260, 'its width: ' + r.w); ok(r.box[0] >= 0 && r.box[1] >= 0 && r.box[2] <= r.win[0] && r.box[3] <= r.win[1], 'off the screen: ' + r.box.join()); ok(!r.cut, 'words cut');
            ok(r.box[0] >= r.card[2] - 2 || r.box[2] <= r.card[0] + 2, 'over its card: ' + r.box.join() + ' / ' + r.card.join()); same(r.played, 4, 'the hand'); ok(/rgba\([^)]*0?\.\d+\)/.test(r.bg), 'not see-through: ' + r.bg);
            ok(/GOOD TO KNOW/.test(r.text) && /INSTINCT/.test(r.text) && /POISONED/.test(r.text), r.text);
        });
        check('a tap away closes it and lets the card down, still in the hand; a finger on the pane itself does not; a second tap on the card closes it too; another card\'s tap opens that one\'s; a drag puts it away; the battle\'s end takes it', () => {
            same([r.onIt, r.remade, r.away, r.hand, r.again, r.drag, r.end].join(), 'true,true,true,4,true,true,true', 'on it, kept, away, the hand, second tap, drag, the end'); ok(r.second && r.other && r.second !== r.other, 'one words for two cards');
        });
        check('it says what pairs now (ARCHETYPES, 2026-12-28): with ATTACK earned this round already, SEEP, an ATTACK card, says so; a follower\'s own attack card has a pane too', () => { ok(/ATTACK is earned already this round/.test(r.now), r.now); ok(/ATTACK card: \+1 when the attack it is on lands/.test(r.now), 'its line: ' + r.now); ok(r.own === undefined || /GOOD TO KNOW/.test(r.own), 'own: ' + r.own); });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
