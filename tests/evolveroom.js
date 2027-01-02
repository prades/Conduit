// THE EVOLVE ROOM (docs/UI-STYLE.md "The evolve room"; the owner, 2026-12-20: a room where "you can rotate a dial, a revolving 3D dial or wheel that's laid flat horizontally, and it starts on
// the neutral unevolved follower [...] lists the stats and the different attacks somewhere on the screen and asks you if you want to accept"; "A, dark room plz"; the wheel's forms "need to face
// slightly sideways"; "You also need to be able to switch the different class types within this", "Evolve into any class", "Top, by EVOLVE"): js/evolveroom.js (the screen), view3d/evolveroom.js
// (the room in 3D), js/energy.js energyEvolve's `role` (the class it evolves into).
// In a sandbox: the rule (a class given: that class's form, its class the form's; none: as before), the wheel's places, ACCEPT (an energy card, the Crystal's gift, another class), the hooks.
// In a real browser (no Chromium: it says so and passes): the room opened from the glass roster (a follower's picture, its INFO pop-out, EVOLVE there), filled, turned, its class switched, a lock, the keys, a swipe, BACK, ACCEPT.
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
function realPage(query, post, size) { const r = onePage(query, post, size); return r && r.none ? onePage(query, post, size) : r; }
function onePage(query, post, size) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'er-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=' + (size || '1180,820'), '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 300000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__er"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

// THE PAGE'S SCRIPT: the 3D game, an unevolved Brawler at level 9 with an ICE and two FIRE cards, the glass roster on it, its EVOLVE tapped; the room stepped by hand (EVOROOM.manual), frame by frame
const POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  try { gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    var T = 1000, step = function (n, dt) { for (var i = 0; i < n; i++) { T += dt || 16; evolveRoomStep(T); } };
    var fill = function () { for (var i = 0; i < 90 && evolveRoomInfo().room && evolveRoomInfo().room.waiting > 0; i++) step(1); step(2); };
    var settle = function () { for (var i = 0; i < 80 && EVOROOM.at !== EVOROOM.aim; i++) step(1, 50); step(1); };
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    var R = function (e) { if (typeof e === 'string') e = Q(e); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    var info = function () { var i = evolveRoomInfo(); return { on: i.on, role: i.role, shown: i.shown, sel: i.sel, acc: i.acc, accOn: i.accOn, tabs: i.tabs, pane: (i.pane || '').slice(0, 1600), atkL: (i.atkL || '').slice(0, 600), atkR: (i.atkR || '').slice(0, 800), wk: (i.wk || '').slice(0, 300), ult: (i.ult || '').slice(0, 600), ultPic: i.ultPic || null, ultSlots: i.ultSlots, places: (i.places || []).map(function (q) { return (q.el || 'start') + ':' + (q.id || '') + (q.lit ? '+' : '-'); }).join(' '), room: i.room }; };
    followers.filter(function (f) { return f && f.isFollower; }).forEach(function (f) { followers.splice(followers.indexOf(f), 1); });
    var f = testChamberMember({ element: 'none', role: 'brawler', evolved: false, level: 9 }, [player.x - 1, player.y + 1]); f.testChamber = false;
    energyReset(); energyAdd('ice', 1); energyAdd('fire', 2); partySync(false);
    EVOROOM.manual = true; out.can = evolveRoomCan();
    ccOpen(); ccRender(); var tap = function () { var t = Q('#ccGrid .cc-card:not(.cc-rtile) .cc-thumb'); if (t) t.click(); return Q('#unitInfo .ui-evolve'); };   // (as a player: the roster's picture, its INFO pop-out, EVOLVE under the picture there)
    energyReset(); out.btnNoCards = !!tap(); out.infoNoCards = !!Q('#unitInfo'); unitInfoClose(); energyAdd('ice', 1); energyAdd('fire', 2);
    var eb = tap(); out.btn = eb ? !eb.disabled : null; if (eb) eb.click(); out.infoGone = !Q('#unitInfo');
    out.opened = evolveRoomShown(); out.root = !!Q('#evoRoom'); out.cv = R('#evoRoom .er-cv'); out.z = getComputedStyle(Q('#evoRoom')).zIndex; out.bodyCls = document.body.classList.contains('evoRoom');
    var sh0 = VIEW3D.shown; render(); render(); out.worldDrawn = VIEW3D.shown - sh0;
    out.dlg = dialoguePaused();
    fill(); out.s0 = info(); out.tags0 = QA('#evoRoom .er-tag').length; out.bar = !!Q('#evoRoom .er-hint') || QA('#evoRoom .er-dot, #evoRoom .er-arw').length;
    out.lay = { back: R('#evoRoom .er-back'), title: R('#evoRoom .er-title'), tabs: QA('#evoRoom .er-tab').map(R), pane: R('#evoRoom .er-pane'), acc: R('#evoRoom .er-acc') };
    var ice = EVOROOM.places.findIndex(function (q) { return q.el === 'ice'; }); evolveRoomGo(ice); settle(); fill();
    out.s1 = info(); var st = Q('#evoRoom .er-tag.sel'); out.selTag = st ? { t: st.textContent, r: R(st), shown: st.style.display !== 'none' } : null;
    out.stats = QA('#evoRoom .er-st span').map(function (e) { return e.textContent; }); out.cards = QA('#evoRoom .er-card b').map(function (e) { return e.textContent; });
    var cs = function (s, k) { var e = Q(s); return e ? getComputedStyle(e)[k] : null; };
    out.atk = { l: R('#evoRoom .er-atk.l'), r: R('#evoRoom .er-atk.r'), lt: R('#evoRoom .er-atk.l .er-ak'), rt: R('#evoRoom .er-atk.r .er-ak'), wk: R('#evoRoom .er-wkr'), pane: R('#evoRoom .er-col'), acc: R('#evoRoom .er-acc'), ult: R('#evoRoom .er-ult'), pic: R('#evoRoom .er-ult-pic'), paneOnly: R('#evoRoom .er-pane'), ped: EVOROOM.room.ped(), ultFrame: [getComputedStyle(Q('#evoRoom .er-ult'), '::before').content, getComputedStyle(Q('#evoRoom .er-ult')).boxShadow, getComputedStyle(Q('#evoRoom .er-ult')).borderTopWidth], picMask: (function () { var c = getComputedStyle(Q('#evoRoom .er-ult-pic')); return c.maskImage || c.webkitMaskImage || ''; })(), ultBig: parseFloat(getComputedStyle(Q('#evoRoom .er-ult-hd small')).fontSize), line: { lab: R('#evoRoom .er-st span'), val: R('#evoRoom .er-st em'), U: (function () { var g = document.createRange(); g.selectNodeContents(Q('#evoRoom .er-ult-hd small')); return Math.round(g.getBoundingClientRect().left); })(), nm: R('#evoRoom .er-ult-hd b'), slots: R('#evoRoom .er-us'), pic: R('#evoRoom .er-ult-pic'), fx: R('#evoRoom .er-ult .er-fx') },
      lShape: Q('#evoRoom .er-atk.l .er-fl').style.shapeOutside, rShape: Q('#evoRoom .er-atk.r .er-fl').style.shapeOutside, lFloat: cs('#evoRoom .er-atk.l .er-fl', 'float'), rFloat: cs('#evoRoom .er-atk.r .er-fl', 'float'),
      border: [cs('#evoRoom .er-atk.l', 'borderTopWidth'), cs('#evoRoom .er-atk.r .er-ak', 'borderTopWidth'), cs('#evoRoom .er-atk.r', 'backgroundImage'), cs('#evoRoom .er-atk.r .er-ak', 'backgroundColor')],
      icons: QA('#evoRoom .er-atk .er-ty svg').length, wkIcons: QA('#evoRoom .er-wkr .er-wc svg').length, wkN: QA('#evoRoom .er-wkr .er-wc').length,
      lines: (function () { var t = Q('#evoRoom .er-atk.r .er-ak'); if (!t) return null; var rg = document.createRange(); rg.selectNodeContents(t); return Array.prototype.slice.call(rg.getClientRects()).map(function (r) { return [Math.round(r.left), Math.round(r.top)]; }); })() };
    var tx = EVOROOM.places.findIndex(function (q) { return q.el === 'toxic'; }); evolveRoomGo(tx); settle(); out.s2 = info();
    evolveRoomGo(ice); settle();
    Q('#evoRoom .er-tab[data-role="sniper"]').click(); out.s3 = info(); fill(); out.s3b = info();
    Q('#evoRoom .er-tab[data-role="brawler"]').click(); step(1); out.backQuick = evolveRoomInfo().room.waiting; out.s4 = info();
    var a0 = EVOROOM.aim; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); out.keyRight = EVOROOM.aim - a0;
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); settle();
    var root = Q('#evoRoom'), pe = function (type, x) { root.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: 400, bubbles: true })); };
    var at0 = EVOROOM.at; pe('pointerdown', 500); pe('pointermove', 420); pe('pointermove', 350); out.dragAt = +(EVOROOM.at - at0).toFixed(3); T += 600; pe('pointerup', 350); out.dragAim = EVOROOM.aim - Math.round(at0); settle();
    var P0 = EVOROOM.room.ped(), inPed = function (x, y) { return Math.pow((x - P0.x) / P0.rx, 2) + Math.pow((y - P0.y) / P0.ry, 2) < 1; };
    var tg = EVOROOM.room.tags().filter(function (q) { return q.k !== EVOROOM.sel && q.front && !inPed(q.x, q.y + 40) && q.x > 0 && q.x < innerWidth; }).sort(function (a, b) { return b.y - a.y; })[0], fireK = tg ? tg.k : -1;
    var tap = function (x, y) { root.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, clientX: x, clientY: y, bubbles: true })); root.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9, clientX: x, clientY: y, bubbles: true })); };
    var aimP = EVOROOM.aim; tap(P0.x, P0.y); out.tapPed = EVOROOM.aim - aimP;
    out.tapAt = tg ? [Math.round(tg.x), Math.round(tg.y + 40), tg.front] : null; if (tg) tap(tg.x, tg.y + 40); settle(); out.tapGo = { sel: evolveRoomInfo().sel, k: fireK, shown: evolveRoomInfo().shown };
    var nt = QA('#evoRoom .er-tag[data-k]').filter(function (e) { return +e.getAttribute('data-k') !== EVOROOM.sel && e.style.display !== 'none'; })[0], ntK = nt ? +nt.getAttribute('data-k') : -1;
    if (nt) { nt.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, clientX: 30, clientY: 30, bubbles: true })); root.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, clientX: 30, clientY: 30, bubbles: true })); settle(); }
    out.tagGo = { sel: evolveRoomInfo().sel, k: ntK };
    out.pickNone = evolveRoomPickAt(6, 300);
    evolveRoomGo(ice); settle();
    Q('#evoRoom .er-back').click(); out.backShut = { on: evolveRoomShown(), root: !!Q('#evoRoom'), ice: energyCount('ice'), evolved: f.evolved || null, cls: document.body.classList.contains('evoRoom') };
    var sh1 = VIEW3D.shown; render(); out.worldAgain = VIEW3D.shown - sh1;
    out.reopen = evolveRoomOpen(f); fill(); evolveRoomGo(ice); settle(); evolveRoomClass('sniper'); fill();
    out.esc = (function () { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return evolveRoomShown(); })();
    evolveRoomOpen(f); fill(); evolveRoomGo(ice); settle(); evolveRoomClass('sniper'); fill(); out.preAcc = info();
    Q('#evoRoom .er-acc').click(); out.ask = [evolveRoomShown(), f.evolved || null, Q('#evoRoom .er-acc b').textContent].join(); Q('#evoRoom .er-acc').click(); out.acc = { on: evolveRoomShown(), root: !!Q('#evoRoom'), evolved: f.evolved || null, role: f.role, el: f.element, ice: energyCount('ice'), fire: energyCount('fire') };
    out.after = evolveRoomOpen(f);
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 900); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__er'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`;

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?hexfloor'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; ENERGY.sacrifice = true;
        globalThis.__mk = (role, el) => { spawnFollowerAtCrystal(el || ENERGY_NONE, role || 'brawler'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; f.level = 9; f.xp = xpForLevel(9); return f; };
        globalThis.__clear = () => { actors = actors.filter(a => !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; energyReset(); };`);

    group('THE CLASS IT EVOLVES INTO (js/energy.js energyEvolve\'s role; the owner, 2026-12-20: "Evolve into any class")');
    check('EVERY EVOLVE OPENS THE ROOM (the owner, 2026-12-21: "Evolve should bring up the new evolution room"): the old picker (js/cardsui.js energyEvolvePick, the roster\'s EVOLVE chips) tries the room first; the room\'s own failure opens the picker without trying it again', () => {
        const cu = rd('js/cardsui.js'), er = rd('js/evolveroom.js');
        ok(/function energyEvolvePick\(f, el, noRoom\) \{\n    if \(!noRoom && typeof evolveRoomOpen === "function" && evolveRoomOpen\(f\)\) return true;/.test(cu), 'the picker does not try the room first');
        ok(/energyEvolvePick\(f, null, true\)/.test(er), 'the room\'s failure would try the room again');
    });
    check('without a class, as before: its own class\'s form; a class given: that class\'s form, the card given up, its class the form\'s for good; the same class given is as none', () => {
        const r = J(`(function(){ __clear(); energyAdd('ice', 3); const a = __mk('brawler'), b = __mk('brawler'), c = __mk('camper');
            const o = { a: [energyEvolve(a, 'ice'), a.evolved, a.role].join(), why: energyEvolveWhyNot(b, 'ice', 'sniper'), b: [energyEvolve(b, 'ice', 'sniper'), b.evolved, b.role, b.element].join(), c: [energyEvolve(c, 'ice', 'camper'), c.evolved, c.role].join(), ice: energyCount('ice') };
            const d = __mk('brawler'); o.none = [energyEvolveWhyNot(d, 'ice', 'sniper'), energyEvolve(d, 'ice', 'sniper'), d.evolved || null, d.role].join('|');
            const e = __mk('brawler'); energyAdd('fire', 1); o.bad = [energyEvolve(e, 'fire', 'pilot'), e.evolved, e.role].join(); return o; })()`);
        same(r.a, 'true,maw,brawler', 'its own class (FROST MAW)'); same(r.why, null, 'a Mage form of ICE can be taken'); same(r.b, 'true,rimestar,sniper,ice', 'as a MAGE: the RIMESTAR, a Mage now');
        ok(/^true,\w+,camper$/.test(r.c), 'its own class given: ' + r.c); same(r.ice, 0, 'three cards given up'); same(r.none, 'NO ICE ENERGY CARD|false||brawler', 'no card: nothing changes, not even its class');
        ok(/^true,\w+,brawler$/.test(r.bad), 'a class that is not one: as none (its own class\'s form): ' + r.bad);
    });
    check('an evolved form\'s class stays the form\'s (the game\'s rule, js/evolution.js): a Brawler evolved as a Mage is a Mage a step later', () => {
        const r = J(`(function(){ __clear(); energyAdd('fire', 1); const f = __mk('brawler'); energyEvolve(f, 'fire', 'sniper'); evolutionTick(); return [f.evolved, f.role, EVOLUTIONS[f.evolved].role].join(); })()`);
        ok(/^\w+,sniper,sniper$/.test(r), r);
    });

    group('THE WHEEL\'S PLACES (js/evolveroom.js evolveRoomPlaces)');
    check('the empty place first, then each element with a form for the class in the drafts\' order (FIRE, ELECTRIC, ICE, FLUX, CORE, TOXIC, BLOOM, WATER, GROUND, ROCK, and METAL since SIR SALVAGE, 2026-12-28); lit where it can be taken, else the reason', () => {
        const r = J(`(function(){ __clear(); energyAdd('ice', 1); const f = __mk('brawler'); const P = evolveRoomPlaces(f, 'brawler'), M = evolveRoomPlaces(f, 'sniper');
            return { els: P.map(p => p.el || 'start').join(), lit: P.filter(p => p.lit).map(p => p.el || 'start').join(), why: (P.find(p => p.el === 'fire') || {}).why, ids: P.map(p => p.id || '').join(), mage: M.map(p => p.id || '').join(), mageLit: M.filter(p => p.lit).map(p => p.el || 'start').join() }; })()`);
        same(r.els, 'start,fire,electric,ice,flux,core,toxic,blossom,water,ground,rock,metal', 'its places'); same(r.lit, 'start,ice', 'lit: the empty place and ICE (its one card)'); same(r.why, 'NO FIRE ENERGY CARD', 'a locked one says why');
        ok(r.ids.indexOf(',maw,') > 0 && r.mage.indexOf(',rimestar,') > 0 && r.ids !== r.mage, 'each class its own forms: ' + r.ids + ' / ' + r.mage); same(r.mageLit, 'start,ice', 'the same cards light the same elements as a Mage');
    });
    check('no level asked (AT ANY LEVEL, the owner, 2026-12-20): at level 5 the form of the element it holds a chip of is lit, the others locked by their chip; the Circuit\'s tutorial gift lights each element the Crystal gives, as any class', () => {
        const r = J(`(function(){ __clear(); energyAdd('ice', 1); const f = __mk('brawler'); f.level = 5; const low = evolveRoomPlaces(f, 'brawler').filter(p => p.id).filter(p => p.lit).map(p => p.el); f.level = 9;
            const keep = { beat: _ct.beat, picked: _ct.picked, away: _ct.away }; _ct.beat = 'choose'; _ct.picked = f; _ct.away = false;
            const g = evolveRoomPlaces(f, 'camper').filter(p => p.gift).map(p => p.el + (p.lit ? '+' : '-')), found = elementsFound().filter(el => energyElementOk(el) && evolutionForElement(Object.assign({}, f, { role: 'camper' }), el));
            Object.assign(_ct, keep); return { low: Array.from(new Set(low)).join('|'), gift: g.join(), found: found.map(el => el + '+').join() }; })()`);
        same(r.low, 'ice', 'at level 5: ICE lit (its one chip)'); ok(r.gift.length > 0, 'the gift lights its elements'); same(r.gift, r.found, 'each element found with a Technician form');
    });

    group('ACCEPT (js/evolveroom.js evolveRoomAccept: the room\'s state as the page has it, without the page)');
    check('a lit form taken as another class: its card given up, it is that class\'s form; a locked or the empty place does nothing; the Crystal\'s gift spent as that class', () => {
        const r = J(`(function(){ __clear(); energyAdd('fire', 1); const f = __mk('brawler'); const fake = (role, el) => { Object.assign(EVOROOM, { on: true, f, role, places: evolveRoomPlaces(f, role), room: { close() {}, set() {}, info() { return {}; } }, E: null, manual: true }); const k = EVOROOM.places.findIndex(p => p.el === el); EVOROOM.at = EVOROOM.aim = k < 0 ? 0 : k; };
            const o = {}; fake('camper', 'toxic'); o.locked = [evolveRoomAccept(), evolveRoomShown(), f.evolved || null].join(); fake('camper', null); o.start = [evolveRoomAccept(), f.evolved || null].join(); evolveRoomClose();
            fake('camper', 'fire'); o.fire = [evolveRoomAccept(), evolveRoomShown(), f.evolved, f.role, energyCount('fire')].join();
            const g = __mk('brawler'); const keep = { beat: _ct.beat, picked: _ct.picked, away: _ct.away }; _ct.beat = 'choose'; _ct.picked = g; _ct.away = false;
            Object.assign(EVOROOM, { on: true, f: g, role: 'sniper', places: evolveRoomPlaces(g, 'sniper'), room: { close() {}, set() {}, info() { return {}; } }, E: null }); const k = EVOROOM.places.findIndex(p => p.gift); EVOROOM.at = EVOROOM.aim = k; const el = EVOROOM.places[k].el;
            o.gift = [evolveRoomAccept(), g.evolved, g.role, g.element === el, energyCount(el)].join(); Object.assign(_ct, keep); return o; })()`);
        same(r.locked, 'false,true,', 'a locked form: nothing, the room stays'); same(r.start, 'false,', 'the empty place: nothing');
        ok(/^true,false,\w+,camper,0$/.test(r.fire), 'FIRE as a Technician, the room shut, the card gone: ' + r.fire); ok(/^true,\w+,sniper,true,0$/.test(r.gift), 'the Crystal\'s card, as a Mage: ' + r.gift);
    });

    group('THE HOOKS: the room where it can open, the pickers as before where it cannot');
    check('the glass roster\'s EVOLVE and the squad card\'s EVOLVE NOW try the room first; the world under it is not drawn; a line waits; the room is a 3D source before the view; the page loads and checks its script', () => {
        const cc = rd('js/commandcenter.js'), sf = rd('js/squadfly.js'), v3 = rd('js/view3d.js'), dl = rd('js/dialogue.js'), tool = rd('tools/view3d.js'), gv = rd('view3d/gameview.js'), page = rd('game.html');
        ok(/if \(typeof evolveRoomOpen === "function" && evolveRoomOpen\(f\)\) return; if \(typeof energyEvolvePick === "function"\) energyEvolvePick\(f, null\);/.test(cc), 'the roster: the room, else the picker');
        ok(/if \(ep\) \{ if \(_sfDD !== "evo" && typeof evolveRoomOpen === "function" && evolveRoomOpen\(f\)\) return; _sfDD = _sfDD === "evo" \? null : "evo";/.test(sf), 'the squad card: the room, else CHOOSE ITS EVOLUTION');
        ok(/if \(!VIEW3D\.showing \|\| !VIEW3D\.view\) return;\n\s+if \(typeof evolveRoomShown === "function" && evolveRoomShown\(\)\) return;/.test(v3), 'the world not drawn under it'); ok(/function dialoguePaused\(\) \{[\s\S]*?evolveRoomShown\(\)[\s\S]*?\n\}/.test(dl), 'a line waits');
        ok(/'view3d\/evolveroom\.js',(?: 'view3d\/\w+\.js',)* 'view3d\/gameview\.js'\]/.test(tool), 'built before the view'); ok(/evolveRoom\(cv\) \{ return view3dEvolveRoom\(\{ canvas: cv, JOBS, sharp: state\.sharp \}\); \}/.test(gv), 'the view gives it');
        ok(/<script src="js\/view3d\.js\?v=[^"]+"><\/script>\n<script src="js\/evolveroom\.js\?v=[^"]+"><\/script>/.test(page) && /"js\/evolveroom\.js": "EVOROOM"/.test(page), 'the page loads it and the boot check asks for it');
        const css = page.split('\n').filter(l => /\.er-[a-z]/.test(l) && /\{/.test(l)); ok(css.length > 20 && css.every(l => /#evoRoom/.test(l)), 'its rules all under #evoRoom: ' + css.filter(l => !/#evoRoom/.test(l)).slice(0, 2).join(' / '));
    });
    check('it opens only in the glass look with the 3D view ready (here neither: false, nothing made)', () => {
        const r = J(`(function(){ __clear(); const f = __mk('brawler'); energyAdd('ice', 1); return [evolveRoomCan(), evolveRoomOpen(f), evolveRoomShown(), EVOROOM.root === null].join(); })()`);
        same(r, 'false,false,false,true', 'no room, no page made');
    });
    check('the 3D room: every wheel form faces the same way (the owner: "need to face slightly sideways"), its tiles\' seams lit, the room let go when it shuts', () => {
        const s = rd('view3d/evolveroom.js');
        ok(/face: 0\.5,/.test(s) && /s\.mini\.wrap\.rotation\.y = ROOM\.face - wheel\.rotation\.y;/.test(s), 'one facing for all, against the wheel\'s turn');
        ok(/C\.renderer\.forceContextLoss\(\)/.test(s), 'its context given back');
    });

    group('IN A REAL BROWSER: the room in the 3D game, opened from the glass roster');
    const P = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct', POST, '1180,820');
    if (!P) { console.log('  (no Chromium here: the real-browser checks are skipped)'); }
    else {
        check('the page ran (the 3D view ready, no error)', () => { ok(!P.none, 'no result'); ok(!P.threw, P.threw); same(P.view, 'ready', 'the view'); same((P.errs || []).length, 0, 'errors: ' + (P.errs || []).join(' | ')); });
        check('EVOLVE on the roster opens the room over everything: its canvas the whole window, over the roster; the world under it not drawn; a line waits', () => {
            same(P.can, true, 'it can open'); same(P.btn, true, 'EVOLVE lit'); same(P.infoNoCards, true, 'its INFO opens with no energy cards held'); same(P.btnNoCards, false, 'EVOLVE shown with no energy cards held'); same(P.infoGone, true, 'its INFO, which lies over the room, shut'); same(P.opened, true, 'open'); same(P.root, true, 'its page'); same(P.bodyCls, true, 'the body\'s class');
            ok(P.cv && P.cv[0] === 0 && P.cv[1] === 0 && P.cv[2] === 1180 && P.cv[3] === 820, 'the canvas: ' + P.cv); ok(+P.z > 60, 'over the roster (z ' + P.z + ')'); same(P.worldDrawn, 0, 'the world drawn under it'); same(P.dlg, true, 'a line waits');
        });
        check('it fills: the empty place first with the follower as it is on the pedestal, a form for each place, none failed; BRAWLER the class lit and marked NOW; the panel says how it works; ACCEPT dim', () => {
            const s = P.s0; ok(/^start:\+ fire:\w+\+ electric:\w+- ice:maw\+ flux:\w+- core:\w+- toxic:\w+- blossom:\w+- water:\w+- ground:\w+- rock:\w+- metal:\w+-$/.test(s.places), 'its places, lit by the cards held: ' + s.places);
            same(s.room.waiting, 0, 'every body made'); same(s.room.failed.length, 0, 'failed: ' + s.room.failed.join()); same(s.room.mini, 11, 'eleven forms on the wheel'); same(s.room.start, true, 'the follower as it is'); ok(/^egg_/.test(s.room.shown || ''), 'on the pedestal: ' + s.room.shown);
            same(s.tabs.join(), 'BRAWLERNOW*,MAGE,TECHNICIAN', 'the class tabs'); ok(/TURN THE WHEEL/i.test(s.pane) && /YOUR ENERGY CARDS/.test(s.pane), 'the panel: ' + s.pane.slice(0, 120)); ok(/BASIC ATTACK/.test(s.atkL), 'its attack now beside it: ' + s.atkL); same(s.accOn, false, 'ACCEPT off'); same(s.acc, 'TURN THE WHEEL TO CHOOSE', 'its words');
            same(P.tags0, 11, 'a tag for each form'); ok(!P.bar, 'no swipe bar, no arrows or dots (the owner: "The swipe info bar is unnecessary")'); ok(s.room.draws > 50, 'drawn: ' + s.room.draws + ' calls');
        });
        check('laid out as draft A: BACK and EVOLVE top left with the class tabs beside them, the panel on the right, ACCEPT under it', () => {
            const L = P.lay; ok(L.back[0] < 30 && L.back[1] < 30, 'BACK: ' + L.back); ok(L.title[0] > L.back[2] && L.title[1] < 30, 'EVOLVE: ' + L.title);
            ok(L.tabs.length === 3 && L.tabs.every(t => t[0] >= L.title[2] && t[3] < 80), 'the tabs by EVOLVE: ' + JSON.stringify(L.tabs)); ok(L.pane[2] > 1150 && L.pane[0] > 760, 'the panel: ' + L.pane);
            ok(L.acc[1] > L.pane[3] && L.acc[3] > 780 && L.acc[0] > 760, 'ACCEPT under it: ' + L.acc);
        });
        check('turned to ICE: the FROST MAW on the pedestal, its name over its form, its numbers in the panel; ACCEPT lit and says what it costs', () => {
            const s = P.s1; same(s.shown, 'maw', 'on the pedestal'); same(s.room.shown, 'maw', 'the room'); ok(P.selTag && P.selTag.t === 'FROST MAW' && P.selTag.shown, 'its tag: ' + JSON.stringify(P.selTag));
            same(P.stats.join(), 'HEALTH,STRENGTH,SPEED,DEFENSE,SP. ATTACK,ACCURACY,INTELLIGENCE', 'its numbers'); same(P.cards.length, 0, 'no cards in the panel: ' + P.cards);
            ok(/^FROST MAWICE · /.test(s.pane) && !/WEAK|RESISTS|CHOMP|BASIC ATTACK|ABSOLUTE ZERO/.test(s.pane), 'the panel: ' + s.pane.slice(0, 200)); same(s.accOn, true, 'ACCEPT lit'); same(s.acc, "ACCEPT · EVOLVEGIVES UP 1 ICE ENERGY CARD · CAN'T BE UNDONE", 'its words');
        });
        check('its attacks round the pedestal, no box (the owner: "drop the border and make it kind of wrap around"): the basic attack left of it, the Secondary right of it, each wrapped round an ellipse about the pedestal; WEAK and RESISTS under it; a kind\'s icon by each', () => {
            const A = P.atk, s = P.s1, pd = A.ped; ok(pd && pd.rx > 60 && pd.ry > 60, 'the pedestal on the screen: ' + JSON.stringify(pd));
            ok(/^BASIC ATTACK/.test(s.atkL) && /SLASHING/.test(s.atkL) && /Hits 1 enemy in reach\./.test(s.atkL) && /SLOWED/.test(s.atkL), 'left: ' + s.atkL);
            ok(/^SECONDARYCHOMP/.test(s.atkR) && /PIERCING/.test(s.atkR) && /Hits 1 enemy and every enemy beside it\./.test(s.atkR) && /60% of its basic hit/.test(s.atkR) && /PULL 1 hex in/.test(s.atkR) && /1 ENERGY · RECHARGE \d TURNS?/.test(s.atkR), 'right: ' + s.atkR);
            ok(/^WEAK/.test(s.wk) && /EARTHQUAKE/.test(s.wk) && /RESISTS/.test(s.wk), 'under: ' + s.wk); same(A.icons, 2, 'a kind\'s icon by each attack'); same(A.wkIcons, A.wkN, 'by each weak and resist');
            ok(A.lt[2] <= pd.x + 1 && A.lt[0] >= 10, 'the basic attack left of the pedestal: ' + A.lt + ' (its middle ' + Math.round(pd.x) + ')'); ok(A.rt[0] >= pd.x - 1 && A.rt[2] <= A.pane[0], 'the Secondary right of it, short of the panel: ' + A.rt + ' / ' + A.pane);
            ok(Math.abs((A.lt[1] + A.lt[3]) / 2 - pd.y) < 4 && Math.abs((A.rt[1] + A.rt[3]) / 2 - pd.y) < 4, 'both beside it, their middles at its own: ' + A.lt + ' ' + A.rt + ' / ' + Math.round(pd.y));
            ok(/^ellipse\(/.test(A.lShape) && / at 100% /.test(A.lShape) && /^ellipse\(/.test(A.rShape) && / at 0(px|%)? /.test(A.rShape) && A.lFloat === 'right' && A.rFloat === 'left', 'wrapped round an ellipse: ' + A.lShape + ' / ' + A.rShape);
            const xs = (A.lines || []).map(l => l[0]); ok(xs.length >= 2 && Math.max(...xs) - Math.min(...xs) >= 2, 'its lines pushed out by the curve: ' + JSON.stringify(A.lines));
            ok(A.border.every((b, i) => i < 2 ? b === '0px' : i === 2 ? b === 'none' : /rgba\(0, 0, 0, 0\)|transparent/.test(b)), 'no border, no box: ' + A.border);
            ok(A.wk[1] >= pd.bot - 2 && A.wk[3] <= 812 && Math.abs((A.wk[0] + A.wk[2]) / 2 - pd.x) < 3, 'WEAK and RESISTS under the pedestal: ' + A.wk + ' / foot ' + Math.round(pd.bot));
        });
        check('THE ULTIMATE\'S BOX (the owner: "a large ultimate bracket thats shows a picture of its use in battle"): under the panel down to ACCEPT, no frame, ULTIMATE large, its cost as empty slots, its name, its picture fading out, who it hits, what it does', () => {
            const A = P.atk, s = P.s1; ok(/^ULTIMATEABSOLUTE ZERO/.test(s.ult) && /3 nearest in 3 hexes/.test(s.ult) && /Swallows them whole/.test(s.ult), 'its words: ' + s.ult); same(s.ultSlots, 4, 'its cost as empty slots, one an energy (the owner, when it cost 6: "the energy should be 6 empty slots"; 4 since 2026-12-25)'); ok(/ABSOLUTE ZERONO DAMAGE/.test(s.ult), 'the kind of damage it does (the owner: "Mention what type of damage the ultimate does"): FROST MAW\'s swallows, NO DAMAGE: ' + s.ult.slice(0, 40)); ok(/^ULTIMATEWHITEOUTELEMENTAL/.test(P.s3b.ult || ''), 'the RIMESTAR\'s WHITEOUT: ELEMENTAL: ' + String(P.s3b.ult).slice(0, 40));
            ok((A.ultFrame[0] === 'none' || A.ultFrame[0] === 'normal') && A.ultFrame[1] === 'none' && A.ultFrame[2] === '0px', 'no frame (the owner: "It shouldn\'t have a border"): ' + A.ultFrame); ok(/radial-gradient/.test(A.picMask), 'the picture fades out at its edges: ' + A.picMask); ok(A.ultBig >= 28, 'the word ULTIMATE large: ' + A.ultBig + ' px');
            const L = A.line, near = (a, b, d) => Math.abs(a - b) <= (d || 2); ok(near(L.U, L.lab[0]) && near(L.nm[0], L.lab[0]) && near(L.pic[0], L.lab[0]) && near(L.fx[0], L.lab[0]) && near(L.slots[2], L.val[2]) && near(L.pic[2], L.val[2]) && near(L.fx[2], L.val[2]), 'lined up with the panel above (the owner: "It\'s not properly aligned fully"): its left edges on the panel\'s labels (' + L.lab[0] + ': ' + [L.U, L.nm[0], L.pic[0], L.fx[0]] + '), its slots, picture and words ending where its numbers do (' + L.val[2] + ': ' + [L.slots[2], L.pic[2], L.fx[2]] + ')');
            ok(/^img\/ult\/maw\.jpg\?v=/.test(s.ultPic || ''), 'its picture: ' + s.ultPic); ok(A.ult && A.ult[1] >= A.paneOnly[3] + 8 && A.ult[3] <= A.acc[1] - 8 && A.ult[0] >= A.paneOnly[0] - 1 && A.ult[2] <= A.paneOnly[2] + 1, 'under the panel, over ACCEPT: ' + A.ult + ' / ' + A.paneOnly + ' / ' + A.acc);
            ok(A.ult[3] - A.ult[1] > 240, 'large: ' + (A.ult[3] - A.ult[1]) + ' px tall'); ok(A.pic && A.pic[2] - A.pic[0] > 250 && Math.abs((A.pic[2] - A.pic[0]) / (A.pic[3] - A.pic[1]) - 16 / 9) < 0.15, 'the picture wide, 16:9: ' + A.pic);
        });
        check('a form it cannot take (TOXIC: no card): dim on the wheel, ACCEPT off with the reason', () => { const s = P.s2; same(s.accOn, false, 'off'); ok(/^\s*LOCKEDNO TOXIC ENERGY CARD$/.test(s.acc), 'the reason: ' + s.acc); });
        check('MAGE: the wheel holds the Mage forms, ICE kept under the pointer (the RIMESTAR), its bodies made one a frame; ACCEPT says it becomes a Mage; BRAWLER again shows its forms at once (kept)', () => {
            same(P.s3.role, 'sniper', 'the class'); same(P.s3.tabs.join(), 'BRAWLERNOW,MAGE*,TECHNICIAN', 'the tabs'); same(P.s3.shown, 'rimestar', 'ICE kept'); ok(P.s3.room.waiting > 0, 'its bodies waiting at first: ' + P.s3.room.waiting);
            same(P.s3b.room.waiting, 0, 'then made'); same(P.s3b.room.failed.length, 0, 'none failed'); same(P.s3b.acc, "ACCEPT · EVOLVEBECOMES A MAGE · GIVES UP 1 ICE ENERGY CARD · CAN'T BE UNDONE", 'ACCEPT');
            same(P.backQuick, 0, 'BRAWLER\'s forms the next frame, all at once'); same(P.s4.shown, 'maw', 'the FROST MAW again'); same(P.s4.room.kept, 44, 'every body kept (11 on the wheel and 11 for the pedestal, each class)');
        });
        check('the arrow keys turn it a place; a swipe to the left turns it on (a place each 150 px) and it settles on a place', () => {
            same(P.keyRight, 1, '→'); ok(P.dragAt > 0.9 && P.dragAt < 1.1, 'a 150 px swipe: ' + P.dragAt); ok(P.dragAim >= 1, 'settled on: ' + P.dragAim);
        });
        check('a tap on a form on the wheel turns the wheel to it (the owner: "click on what ever follower"); a tap on the pedestal or the bare floor does nothing', () => {
            same(P.tapPed, 0, 'on the pedestal'); ok(P.tapAt && P.tapAt[2], 'a form beside the pedestal on the screen: ' + JSON.stringify(P.tapAt)); same(P.tapGo.sel, P.tapGo.k, 'turned to it (' + P.tapGo.shown + ')'); ok(P.tagGo.k >= 0, 'a name tag to tap'); same(P.tagGo.sel, P.tagGo.k, 'a tap on its name tag turns to it too'); same(P.pickNone, -1, 'the bare floor at the edge');
        });
        check('BACK shuts it, nothing given up, the world drawn again; Escape shuts it too', () => {
            const b = P.backShut; same(b.on, false, 'shut'); same(b.root, false, 'its page gone'); same(b.ice, 1, 'the ICE card kept'); same(b.evolved, null, 'not evolved'); same(b.cls, false, 'the body\'s class');
            same(P.worldAgain, 1, 'the world drawn'); same(P.reopen, true, 'it opens again'); same(P.esc, false, 'Escape');
        });
        check('ACCEPT as a MAGE on ICE: the room shut, the Brawler a RIMESTAR, a Mage, ICE, its card given up; an evolved one opens no room', () => {
            same(P.preAcc.shown, 'rimestar', 'the form'); ok(/^true,,TAP AGAIN/.test(P.ask), 'the first tap asks: ' + P.ask); const a = P.acc; same(a.on, false, 'shut'); same(a.root, false, 'its page gone'); same(a.evolved, 'rimestar', 'evolved'); same(a.role, 'sniper', 'a Mage'); same(a.el, 'ice', 'ICE'); same(a.ice, 0, 'the card gone'); same(a.fire, 2, 'the others kept');
            same(P.after, false, 'no room for an evolved one');
        });
    }

    console.log('\n' + (failures ? failures + ' FAILING' : 'all passing'));
    failLoudExit(failures);
})().catch(failLoudCatch);
