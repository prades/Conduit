// THE GLASS LOOK (docs/UI-STYLE.md "The glass look"; the owner, 2026-12-20: "a more glass/glossy high tech look", "Clear glossy glass", "clear glass with coloured edges"; the drafts design/ui-glass/
// approved, the build "Yes! Looks great"): js/config.js GLASS (the 3D game only; ?glass=off the look before it), game.html "THE GLASS LOOK" and "THE GLASS LOOK OFF A BATTLE", js/facilitynet.js
// _fnGlassDeck (the deck's lens), js/party.js (the bays: E.glass), js/mixtool.js (ROSTER's SQUAD n/3), js/techabilities.js (a utility's name and colour for its chip); the roster, game.html "THE GLASS ROSTER" and js/commandcenter.js (its slots tapped or
// dragged onto, js/party.js partyPutInSlot; its equip cards as tabs on the picture, _ccEqTabs); the card shop's sheet; the deck's sheet (the owner, 2026-12-21: "A: tiles", "Yes, build it"), game.html "THE DECK'S
// SHEET IN GLASS" and js/cardsui.js (the deck boxes, the builder, a card dragged in and out, the energy chips, the switch IN FULL).
// In a real browser (no Chromium: it says so and passes): the HUD off a battle in the 3D game as the draft laid it out (the strip, the lens, the bays and ROSTER, THE CORE's pane), measured on the
// page; and the same address with ?glass=off as it was. The battle screen's glass is checked where its pieces are: tests/cardbattle.js (the pins), tests/cardfan.js (the shelf).
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function sameJ(a, b, m) { same(JSON.stringify(a), JSON.stringify(b), m); }
const near = (a, b, d) => Math.abs(a - b) <= (d || 1);

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser (software WebGL) at a window's size, as tests/testchamber.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post, size) { const r = onePage(query, post, size); return r && r.none ? onePage(query, post, size) : r; }
function onePage(query, post, size) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>if (typeof CARD_BATTLE !== "undefined") CARD_BATTLE.diceShow = false;' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=' + (size || '1366,886'), '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__gl"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

// THE PAGE'S SCRIPT: the game started on the hexagon floor in the 3D view, a squad of three put in (a GOO PROXY with FLUX MOVE, a THERMITE BURROWER whose drill waits, a RIFT MIMIC with no map
// utility), a few frames drawn, then the HUD measured where the page put it
const POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  var V, step, Q, QA, R, CS;
  try { gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    V = VIEW3D.view; var _v = 0, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(i < k - 1); render(); } };
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    var R = function (e) { if (typeof e === 'string') e = Q(e); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    var CS = function (e, p, k) { if (typeof e === 'string') e = Q(e); return e ? getComputedStyle(e, p || null)[k] : null; };
    unlockedElements.add('flux'); unlockedElements.add('fire');   // (the squad's elements found: the maker makes no form of an element not found yet)
    followers.filter(function (f) { return f && f.isFollower; }).forEach(function (f) { followers.splice(followers.indexOf(f), 1); });
    [{ element: 'flux', role: 'camper', evolved: true, level: 12 }, { element: 'fire', role: 'camper', evolved: true, level: 12, wait: 42 }, { element: 'flux', role: 'brawler', evolved: true, level: 12 }].forEach(function (s) {
      var f = testChamberMember(s, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; if (s.wait) f._abReadyAt = frame + s.wait * 60; } });
    partySync(false); step(4);
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  setTimeout(function () { try {   // (a few seconds for the squad's bar and the orders' panel to catch up, as a player's eye would)
    followers.filter(function (f) { return f && f.isFollower && partyMembers().indexOf(f) < 0; }).forEach(function (f) { followers.splice(followers.indexOf(f), 1); }); step(4);
    out.W = innerWidth; out.H = innerHeight; out.glass = glassOn(); out.body = document.body.className;
    out.strip = R('#zoneLine'); out.quests = R('#btnQuests'); out.map = R('#zoneMap'); out.room = R('#zoneInfo'); out.cog = R('#btnSettings'); out.cogTag = CS('#btnSettings .top-tag', null, 'display');
    out.gems = ['#btnQuests', '#zoneMap', '#btnSettings', '#btnPack', '#kitCards'].map(function (k) { var see = function (c) { return QA(k + ' ' + c).filter(function (e) { return getComputedStyle(e).display !== 'none'; }).length; }; return see('.ix-hud') + '/' + see('svg.ix-old'); });
    out.rosterPic = getComputedStyle(document.documentElement).getPropertyValue('--ix-roster').length; out.rosterBg = Q('.mt-cmd-roster') ? getComputedStyle(Q('.mt-cmd-roster'), '::after').backgroundImage.slice(0, 24) : null;
    if (glassOn()) { facilityInspectSet(true); var F0 = facilityGet(), yr = facilityRoomAt(player.x, player.y, F0); out.you = _facProject(player.x, player.y, yr ? yr.level : 0, innerWidth, innerHeight).map(Math.round); out.mapZ = facilityInspect.cam.z; out.mapRooms = _facHere(F0).map(function (r) { return r.id; }); facilityInspectSet(false); }
    var D = deckGaugeState(), G = Q('#glDeck'); out.deck = { name: D.name, count: D.count, energy: D.energy, els: D.els.length };
    out.gd = G ? { inStrip: G.parentNode === Q('#zoneLine'), shown: CS(G, null, 'display'), lens: R('#glDeck .gd-lens'), txt: R('#glDeck .gd-txt'), n: Q('#glDeck .gd-lens b').textContent, nm: Q('#glDeck .gd-nm').textContent, ln: Q('#glDeck .gd-ln').textContent, els: QA('#glDeck .gd-els b').length } : null;
    out.fnRect = _fnRect ? [_fnRect.x, _fnRect.y, _fnRect.x + _fnRect.w, _fnRect.y + _fnRect.h] : null;
    out.pane = R('#squadBar'); out.slots = QA('#squadBar .sb-slot').filter(function (e) { return CS(e, null, 'display') !== 'none'; }).map(function (e) {
      return { r: R(e), name: e.querySelector('.sb-name').textContent, sub: e.querySelector('.sb-sub').textContent, ab: e.classList.contains('has-ab') ? e.querySelector('.sb-ab').textContent : '', uc: e.querySelector('.sb-ab').style.getPropertyValue('--uc'), after: CS(e, '::after', 'content'), pic: CS(e.querySelector('.sb-no'), null, 'display') }; });
    out.roster = R('#mixTool .mt-cmd-roster'); out.sq = Q('#mixTool .mt-cmd-sq') ? Q('#mixTool .mt-cmd-sq').textContent : null; out.tabs = CS('#mixTool .mt-cmd-tabs', null, 'display'); out.tuck = CS('#squadBar .sb-tuck', null, 'display');
    out.core = R('#coreHud .core-slab'); out.pack = R('#btnPack'); out.cards = R('#kitCards');
    // a tap on the lens opens the deck (the CARDS sheet); a bay tapped once waits as EQUIPMENT / STRATEGY, its words given way
    if (G) { Q('#glDeck .gd-lens').click(); out.opened = document.body.classList.contains('cardsOpen'); if (typeof cardsClose === 'function') cardsClose(); step(2); }
    var s0 = QA('#squadBar .sb-slot')[0]; if (s0) { s0.click(); step(2); out.peek = s0.classList.contains('peek'); out.peekTxt = CS(s0.querySelector('.sb-txt'), null, 'visibility'); }
    // THE ROSTER: two followers more, out of the squad, and the roster opened on the first member (its column, its slots, the hint, its equip tabs on its picture); a card put on, the empty tab tapped;
    // in glass, a slot tapped and then a follower out of the squad; then another dragged up onto the first slot (pointer events, as a finger's)
    [{ element: 'fire', role: 'brawler' }, { element: 'flux', role: 'sniper' }].forEach(function (s) { var f = testChamberMember({ element: s.element, role: s.role, evolved: true, level: 10 }, [player.x - 1, player.y + 1]); if (f) { f.testChamber = false; f.element = s.element; } });
    partySync(false); if (typeof dialogueClear === 'function') dialogueClear(); ccOpen(); var m0 = partyOrdered()[0]; ccFocusSet(m0, true); step(1);
    var NM = function (u) { return u ? unitTypeLabel(u) : null; }, ORD = function () { return partyOrdered().map(function (m) { return m.partySlot + ':' + NM(m); }).join(', '); };
    var TABS = function () { return QA('#ccRoot .cf-eqtab').map(function (t) { var p = t.querySelector('.cf-eqpic'); return { r: R(t), empty: t.classList.contains('empty'), k: t.querySelector('.cf-eqk').textContent, n: t.querySelector('.cf-eqn').textContent, d: t.querySelector('.cf-eqd').textContent, pic: !!p.querySelector('svg') || p.className !== 'cf-eqpic' }; }); };
    var OUTS = function () { return QA('#ccGrid .cc-card').filter(function (c) { return c._unit && c._unit.isFollower && !partyIsMember(c._unit); }); };
    var C = out.cc = { glass: ccGlass(), open: !!ccOpenTab, slots: QA('#ccSquadBox .sb-slot').length, hint: Q('#ccSquadHint') ? Q('#ccSquadHint').textContent : null, art: R('#ccRoot .cf-art'), cv: R('#ccRoot .cf-art .cf-cv'), eqShown: CS('#ccRoot .cf-eqtabs', null, 'display'),
      rows: QA('#ccSide .cc-dd-k').map(function (e) { return e.textContent; }), tabs0: TABS(), side: R('#ccSide'), pane: R('#ccSidePane'), skew: CS('#ccSide', null, 'transform'), outs: OUTS().length };
    equipGrant('ward_fire'); equipGrant('ward_ice'); C.put = equipPut(m0, 0, 'ward_fire'); ccRender(); step(1); C.worn = equipSlots(m0).join(); C.tabs1 = TABS(); C.cv1 = R('#ccRoot .cf-art .cf-cv'); C.badges = ['.cf-lv', '.cf-el', '.cf-sc'].map(function (k) { return R('#ccRoot .cf-art ' + k); }); C.ward = { n: equipCard('ward_fire').name, d: equipShortText(equipCard('ward_fire')) };
    var et = QA('#ccRoot .cf-eqtab')[1]; if (et) { et.click(); C.pick = cardPickIsOpen() ? _cpOpen.key : null; cardPickClose(); ccRender(); }
    if (C.glass) {
      var sl = function (i) { return Q('#ccSquadBox .sb-slot[data-slot="' + i + '"]'); };
      C.ord0 = ORD(); sl(2).click(); C.armed = ccArmed(); C.armGl = sl(2).getAttribute('data-gl'); C.armRoot = Q('#ccRoot').classList.contains('gl-arm'); C.armHint = Q('#ccSquadHint').textContent;
      var o1 = OUTS()[0]; C.tapWho = o1 ? NM(o1._unit) : null; if (o1) o1.click(); C.ord1 = ORD(); C.armed1 = ccArmed(); C.focus1 = NM(ccFocusUnit());
      var o2 = OUTS()[0]; C.dragWho = o2 ? NM(o2._unit) : null;
      if (o2) {
        var PE = function (type, x, y, t) { (t || window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 7, button: 0, isPrimary: true, pointerType: 'mouse' })); };
        var cb = o2.getBoundingClientRect(), sb = sl(0).getBoundingClientRect(), x0 = cb.left + cb.width / 2, y0 = cb.top + cb.height / 2, x1 = sb.left + sb.width * 0.6, y1 = sb.top + sb.height / 2;
        PE('pointerdown', x0, y0, o2); PE('pointermove', x0, y0 - 30); for (var k = 1; k <= 8; k++) PE('pointermove', x0 + (x1 - x0) * k / 8, y0 - 30 + (y1 - y0 + 30) * k / 8);
        C.overGl = sl(0).getAttribute('data-gl'); C.ghost = !!Q('#ccRoot .gl-ghost'); C.tag = Q('#ccRoot .gl-ghost .gl-tag') ? Q('#ccRoot .gl-ghost .gl-tag').textContent : null; C.src = !!Q('#ccRoot .gl-src');
        (function () { var g = Q('#ccRoot .gl-ghost'), q = g && g.getBoundingClientRect(), T = new Event('touchmove', { bubbles: true, cancelable: true }); C.ghostUnder = !!q && x1 >= q.left && x1 <= q.right && y1 >= q.top - 4 && y1 <= q.bottom; C.ghostPos = g ? getComputedStyle(g).position + ' ' + getComputedStyle(g).overflow : null; o2.dispatchEvent(T); C.noScroll = T.defaultPrevented; })();
        PE('pointerup', x1, y1); C.ord2 = ORD(); C.ghost2 = !!Q('#ccRoot .gl-ghost'); C.focus2 = NM(ccFocusUnit()); C.hint2 = Q('#ccSquadHint').textContent;
      }
    }
    // THE STATS SORT: STATS in the filter row, its list, STRENGTH picked (the strip highest first, each card its STRENGTH), then ALL (the strip back in its own order, the squad first)
    var sb = Q('#ccRoot [data-dd="stat"]'); C.statBtn = !!sb;
    if (sb) {
      sb.click(); ccRender(); C.statList = QA('#ccRoot .cc-fdd-list .cc-bl').map(function (e) { return e.textContent; });
      var po = QA('#ccRoot .cc-fdd-list .cc-btn').filter(function (b) { return b.textContent.trim() === 'STRENGTH'; })[0]; if (po) { po.click(); ccRender(); }
      C.statLabel = Q('#ccRoot [data-dd="stat"]').textContent.replace(/[\u25be\u25b4]/g, '').trim();
      C.statStrip = QA('#ccGrid .cc-card').filter(function (c) { return c._unit; }).map(function (c) { return { p: ccStrength(c._unit), t: (c.querySelector('.cc-status') || {}).textContent, g: c.closest('.cc-group') ? c.closest('.cc-group').querySelector('.cc-group-h b').textContent : '' }; });
      var all = QA('#ccRoot .cc-filters > .cc-btn')[0]; if (all) { all.click(); ccRender(); }
      var c0 = QA('#ccGrid .cc-card').filter(function (c) { return c._unit; })[0]; C.statAfter = ccFilter.stat || null; C.firstAfter = c0 ? partyIsMember(c0._unit) && c0._unit.partySlot === 0 : null;
    }
    // THE PICTURE (glass): no border, its look on a layer behind it that reaches under the stats and fades out
    (function () { var A = Q('#ccRoot .cf-art'), cs = A && getComputedStyle(A), bs = A && getComputedStyle(A, '::before'), ab = A && A.getBoundingClientRect(), tx = Q('#ccRoot .cf-txt');
      C.artLook = A ? { border: cs.borderTopWidth, shadow: cs.boxShadow, bg: cs.backgroundImage, before: bs.content, mask: bs.maskImage || bs.webkitMaskImage || '', reach: Math.round(ab.right + parseFloat(bs.right) * -1), txtL: tx ? Math.round(tx.getBoundingClientRect().left) : null, artR: Math.round(ab.right) } : null; })();
    // THE STRIP CARD (glass): its class's icon at the top right in white, no words of what it is doing, no health bar, a tab for each equip card slot (m0's first its ward, put on above)
    C.wardName = equipCard('ward_fire') ? equipCard('ward_fire').name : null;
    C.strip = QA('#ccGrid .cc-card').filter(function (c) { return c._unit; }).map(function (c) {
      var ic = c.querySelector('.cc-cls'), st = c.querySelector('.cc-status'), eq = c.querySelector('.cc-eq'), cr = c.getBoundingClientRect(), ir = ic ? ic.getBoundingClientRect() : null;
      return { role: c._unit.role, m0: c._unit === m0, cls: ic ? getComputedStyle(ic).display : null, svg: !!(ic && ic.querySelector('svg')), lab: ic ? ic.getAttribute('aria-label') : null, col: ic ? getComputedStyle(ic).color : null,
        at: ir && ir.width ? [Math.round(cr.right - ir.right), Math.round(ir.top - cr.top)] : null, st: st ? (getComputedStyle(st).display === 'none' ? '' : st.textContent) : null, bar: getComputedStyle(c.querySelector('.cc-bar')).display,
        eqShown: eq ? getComputedStyle(eq).display : null, eq: eq ? Array.prototype.map.call(eq.querySelectorAll('.cc-eqm'), function (t) { return (t.classList.contains('empty') ? '-' : '') + t.title; }) : null };
    });
    // NO SQUADS BUTTON AND NO BAR AT THE FOOT (glass); THE EVOLVE BUTTON on an egg's picture: dim, NO CARDS, at level 5 with no energy chip held; lit at level 5 with one (AT ANY LEVEL, the owner, 2026-12-20), a tap opening the evolve room (js/evolveroom.js; tests/evolveroom.js); no EVOLVE row
    C.squadsBtn = CS('#ccSquadsBtn', null, 'display'); C.swapBar = CS('#ccSwap', null, 'display');
    var eg = testChamberMember({ element: 'ice', role: 'brawler', evolved: false, level: 5 }, [player.x - 1, player.y + 1]);
    if (eg) {
      eg.testChamber = false; eg.element = 'ice'; ccFocusSet(eg, true); ccRender(); step(1);
      var EB = function () { var b = Q('#ccFocus .cf-evo'); return b ? { shown: CS(b, null, 'display'), t: b.textContent, off: b.disabled, go: b.classList.contains('go'), r: R(b), lab: b.getAttribute('aria-label') } : null; };
      var keepStock = energyStock; energyStock = {}; ccRender(); C.evo5 = EB(); energyStock = keepStock; ccRender(); C.evoChips = QA('#ccFocus .cc-en-s').length + QA('#ccFocus .cc-en-n').length; C.evoArt = R('#ccRoot .cf-art');
      energyAdd('fire', 1); ccRender(); C.evo9 = EB(); C.evoLv = eg.level;
      C.erCan = typeof evolveRoomCan === 'function' && evolveRoomCan(); var eb = Q('#ccFocus .cf-evo'); if (eb) { eb.click(); C.evoRoom = typeof evolveRoomShown === 'function' && evolveRoomShown(); C.evoPick = cardPickIsOpen() ? _cpOpen.key : null; if (C.evoRoom) evolveRoomClose(); cardPickClose(); ccRender(); }   // (THE EVOLVE ROOM, js/evolveroom.js: tests/evolveroom.js)
      ccFocusSet(partyOrdered()[0], true); ccRender(); C.evoOnEvolved = EB() ? EB().shown : null;
    }
    // THE STRIP'S ENDS: narrowed so that it scrolls; at its start a fade at its end only, in the middle at both, at its end at its start only (js/commandcenter.js _ccStripEdges)
    var gr = Q('#ccGrid');
    if (gr) {
      var GE = function (x) { gr.scrollLeft = x; _ccStripEdges(); return ['gl-fl', 'gl-fr'].filter(function (k) { return gr.classList.contains(k); }).join(); };
      ccPopClose(); ccRender(); var gb = gr.getBoundingClientRect();
      var gs = QA('#ccGrid .cc-group'), tile0 = Q('#ccGrid .cc-card'), pane = Q('#ccStripPane');
      var fit = { overH: gr.scrollHeight - gr.clientHeight, overW: gr.scrollWidth - gr.clientWidth, bar: CS(gr, null, 'scrollbarWidth'), layout: gr.getAttribute('data-fit'),
        align: CS(gr, null, 'alignContent'), tileW: tile0 ? Math.round(tile0.getBoundingClientRect().width) : null,
        secGap: gs.length > 1 ? Math.round(gs[1].getBoundingClientRect().top - gs[0].getBoundingClientRect().bottom) : null,
        paneH: pane ? Math.round(pane.getBoundingClientRect().height) : null, gridH: Math.round(gb.height), bottom: Math.round(Q('#ccRoot').getBoundingClientRect().bottom - gb.bottom),
        groupsIn: gs.every(function (e) { var b = e.getBoundingClientRect(); return b.top >= gb.top - 1 && b.bottom <= gb.bottom + 1 && b.left >= gb.left - 1 && b.right <= gb.right + 1; }) };
      gr.style.maxHeight = '220px'; var mx = gr.scrollHeight - gr.clientHeight;
      C.edges = { fit: fit, scrolls: mx > 40, start: GE(0), mid: GE(0), mask: CS(gr, null, 'maskImage') || CS(gr, null, 'webkitMaskImage'), end: GE(0), groups: QA('#ccGrid .cc-group-h b').map(function (e) { return e.textContent; }), groupBtns: QA('#ccFilters .cc-groupbtn').map(function (e) { return e.textContent.trim(); }), you: !!Q('#ccGrid .cc-ytile'), rtile: !!Q('#ccGrid .cc-rtile'), recruitHead: CS(Q('#ccRecruit'), null, 'display'), gridW: gr.getBoundingClientRect().width, rootW: Q('#ccRoot').getBoundingClientRect().width, filt: (function () { var b = Q('#ccRoot .cc-filters').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; })(), gridL: [Math.round(gr.getBoundingClientRect().left), Math.round(gr.getBoundingClientRect().right)], gridBottom: Q('#ccRoot').getBoundingClientRect().bottom - gr.getBoundingClientRect().bottom };
      gr.style.maxHeight = ''; GE(0);
    }
    ccClose();
  } catch (e) { out.threw = out.threw || String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__gl'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
  }, 6000);
})(0);`;

// THE CARD SHOP'S PAGE SCRIPT: the game on the hexagon floor in the 3D view, ◆1200, three cards rated (PIERCE 1300, HEAVY BLOW 1120, BLOCK 940: THE CARD MARKET), the shop opened and worked through
const SHOP_POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var R = function (e) { if (typeof e === 'string') e = Q(e); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  var T = function (e) { return e ? e.textContent : null; }, click = function (e) { if (typeof e === 'string') e = Q(e); if (e) e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  var pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  (async function () { try {
    gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    shardCount = 1200; _mk.r['tactic:pierce'] = 1300; _mk.r['tactic:heavy_blow'] = 1120; _mk.r['tactic:block'] = 940;
    cardShopOpen(); await pause(200);
    out.cls = Q('#cardsRoot').classList.contains('cd-gshop'); out.tabs = QA('#cardsRoot .cd-tab .cd-tl').map(T).join('|');
    out.marks = QA('#cardsRoot .ix-sh').map(function (e) { return e.textContent + '|' + Math.round(e.getBoundingClientRect().width) + '|' + getComputedStyle(e).backgroundImage.slice(0, 24); });
    out.tabGems = QA('#cardsRoot .cd-tab').map(function (e) { return e.querySelectorAll('.cd-tl svg').length; }).join();
    out.packs = QA('#cardsRoot .gs-pack').map(function (t) { return [T(t.querySelector('.gs-packname'))].concat(QA('#cardsRoot .gs-pack[data-pack="' + t.getAttribute('data-pack') + '"] .cd-btn .cd-bl').map(T)); });
    out.yours = QA('#cardsRoot .gs-yours .gs-stat').map(function (r) { return [T(r.querySelector('span')), T(r.querySelector('b'))]; }); out.onSale = shopSinglesKeys().length;
    out.movers = QA('#cardsRoot .gs-mover').map(function (m) { return m.getAttribute('data-key'); }); out.moversWant = cardShopMovers(5).map(function (m) { return m.key; });
    out.line = T(Q('#cardsRoot .gs-keeper .gs-line')); out.stocker = (Q('#cardsRoot .gs-stocker') || { style: {} }).style.backgroundImage;
    click('#cardsRoot .cd-tab[data-shop="singles"]'); await pause(150); click('#cardsRoot .gs-tools [data-kind="equip"]'); await pause(120);
    var eq = shopSinglesKeys().filter(function (k) { return shopKind(k) === 'equip'; }).length;
    out.singles = { equip: eq, slabs: QA('#cardsRoot .gs-grid .gs-slab').length, tags: QA('#cardsRoot .gs-grid .gs-tag').length, btns: QA('#cardsRoot .gs-grid .cd-btn').length, hint: T(Q('#cardsRoot .gs-detail .gs-hint')),
      side: R('#cardsRoot .gs-side'), main: R('#cardsRoot .gs-main'), wide: Q('#cardsRoot .cd-body').scrollWidth > Q('#cardsRoot .cd-body').clientWidth + 2 };
    click('#cardsRoot .gs-filter'); await pause(120); out.singles.drawer = Q('#cardsRoot .gs-drawer') ? { rar: QA('#cardsRoot .gs-drawer .cd-sort').length, fits: !!Q('#cardsRoot .gs-drawer .cd-fits') } : null; click('#cardsRoot .gs-filter'); await pause(100);
    click('#cardsRoot .gs-slab[data-key="gambler"]'); await pause(120); var s0 = shardCount, bb = function () { return T(Q('#cardsRoot .gs-detail .gs-buy .cd-bl')); };
    out.buy = { key: Q('#cardsRoot .gs-detail').getAttribute('data-key'), btn: bb() }; click('#cardsRoot .gs-detail .gs-buy'); await pause(80); out.buy.armed = bb(); click('#cardsRoot .gs-detail .gs-buy'); await pause(120);
    out.buy.spent = s0 - shardCount; out.buy.owns = equipOwns('gambler'); out.buy.after = (Q('#cardsRoot .gs-detail') || { getAttribute: function () { return null; } }).getAttribute('data-key');
    click('#cardsRoot .cd-tab[data-shop="packs"]'); await pause(150); click('#cardsRoot .gs-mover'); await pause(150);
    out.mover = { tab: _cdShopTab, kind: _cdShopKind, key: (Q('#cardsRoot .gs-detail') || { getAttribute: function () { return null; } }).getAttribute('data-key') };
    click('#cardsRoot .cd-tab[data-shop="sell"]'); await pause(150); click('#cardsRoot .gs-tools [data-kind="equip"]'); await pause(120);
    out.sell = { slabs: QA('#cardsRoot .gs-grid .gs-slab').length, tags: QA('#cardsRoot .gs-grid .gs-tag.sell').length };
    click('#cardsRoot .gs-slab[data-key="gambler"]'); await pause(120); var s1 = shardCount; out.sell.btn = bb(); click('#cardsRoot .gs-detail .gs-buy'); await pause(80); click('#cardsRoot .gs-detail .gs-buy'); await pause(120);
    out.sell.got = shardCount - s1; out.sell.owns = equipOwns('gambler'); out.sell.shown = !!Q('#cardsRoot .gs-slab[data-key="gambler"]');
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs; var pre = document.createElement('pre'); pre.id = '__gl'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })();
})(0);`;

// THE DECK'S SHEET'S PAGE SCRIPT: the game on the hexagon floor in the 3D view, more cards (the shell and shift starter cards, ice and water chips) and two more decks (SHELL, SHIFT: their
// starter decks), the cards sheet opened on DECKS and worked through: the boxes, the builder, a drag in by mouse, one refused, one out by a finger's hold, a finger moving up the list, the chips,
// the switch IN FULL, the search, then the boxes' USE, DELETE and NEW DECK
const DECK_POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var R = function (e) { if (typeof e === 'string') e = Q(e); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  var T = function (e) { if (typeof e === 'string') e = Q(e); return e ? e.textContent : null; }, click = function (e) { if (typeof e === 'string') e = Q(e); if (e) e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  var pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, has = function (k) { return deckHas(deckAt(0), k); };
  var mid = function (e) { var b = (typeof e === 'string' ? Q(e) : e).getBoundingClientRect(); return [b.left + b.width / 2, b.top + Math.min(b.height / 2, 60)]; };
  var P = function (type, el, x, y, kind) { (el || document.body).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: kind || 'mouse', isPrimary: true, button: 0, clientX: x, clientY: y })); };
  var drag = async function (sel, to, kind, hold) { var el = Q(sel), a = mid(el); P('pointerdown', el, a[0], a[1], kind); if (hold) await pause(hold); var steps = 10;
    for (var k = 1; k <= steps; k++) { P('pointermove', null, a[0] + (to[0] - a[0]) * k / steps, a[1] + (to[1] - a[1]) * k / steps, kind); }
    var d = Q('#cardsRoot .gd-deck'), seen = { ghost: !!Q('#cardsRoot .gd-ghost'), hot: d.classList.contains('gd-hot'), no: d.classList.contains('gd-no'), out: d.classList.contains('gd-out'), hint: T(d.querySelector('.gd-hint')) };
    P('pointerup', null, to[0], to[1], kind); await pause(80); seen.after = T('#cardsRoot .gd-deck .gd-hint'); seen.ghostAfter = !!Q('#cardsRoot .gd-ghost'); return seen; };
  (async function () { try {
    gameState.running = true; facilityBlackoutSet(false); if (typeof dialogueClear === 'function') dialogueClear();
    ['perfect_block', 'counter', 'brace', 'backlash', 'undertow', 'swap', 'void_pull', 'quake'].forEach(function (id) { tacticAdd(id, 3); }); ['ice', 'water'].forEach(function (el) { energyAdd(el, 6); });
    // (THE FREE FIVE, js/decks.js STARTER.free, 2026-12-29, fill a starter deck to its 30: these checks were written for a deck with room to drag a card into, so here the decks are as they were, 25, and the five are not owned: tests/startercards.js holds the five)
    Object.keys(STARTER.free).forEach(function (c) { deckList().forEach(function (d, i) { while (deckRemove(i, deckKeyTactic(c))) {} }); tacticAdd(c, -999); }); STARTER.free = {};
    ['shell', 'shift'].forEach(function (s) { var i = deckNew(starterDef(s).name); deckAt(i).cards = Object.assign({}, starterCards(s)); });
    cardsOpen(); _cdTab = 'decks'; _cdDeckEdit = -1; cardsRender(true); await pause(150);
    out.boxes = { cls: Q('#cardsRoot').classList.contains('cd-gdeck'), kick: T('#cardsRoot .gd-btop .gd-kick'), names: QA('#cardsRoot .gd-box[data-deck] .gd-binfo > b').map(T), use: QA('#cardsRoot .gd-box.use').map(function (b) { return b.getAttribute('data-deck'); }),
      bars: QA('#cardsRoot .gd-box:not(.new) .gd-sbar').length, syms: QA('#cardsRoot .gd-box:not(.new)').map(function (b) { return b.querySelectorAll('.gd-bsyms svg').length; }), useBtns: QA('#cardsRoot .gd-box .gd-use').map(T), wide: Q('#cardsRoot .cd-body').scrollWidth > Q('#cardsRoot .cd-body').clientWidth + 2 };
    click('#cardsRoot .gd-box[data-deck="0"]'); await pause(150);
    var owned = tacticIds().filter(function (id) { return tacticOwned(id) > 0; }).length, lefts = {};
    QA('#cardsRoot .gd-coll .gd-cell').forEach(function (c) { lefts[Math.round(c.getBoundingClientRect().left)] = 1; });
    out.build = { edit: _cdDeckEdit, mode: Q('#cardsRoot .gd-build').className, on: T('#cardsRoot .gd-seg button.on'), name: T('#cardsRoot .gd-name b'), cells: QA('#cardsRoot .gd-coll .gd-cell.cd-findable').length, owned: owned, cols: Object.keys(lefts).length,
      coll: R('#cardsRoot .gd-coll'), deck: R('#cardsRoot .gd-deck'), count: T('#cardsRoot .gd-cn'), share: T('#cardsRoot .gd-deck .gd-swords'), chips: QA('#cardsRoot .gd-chip').map(function (c) { return c.getAttribute('data-key'); }),
      tiles: QA('#cardsRoot .gd-deck .gd-tile').map(function (t) { return t.getAttribute('data-key') + T(t.querySelector('.gd-x')); }), pips: T('#cardsRoot .gd-cell[data-key="tactic:heavy_blow"] .gd-pips'), wide: Q('#cardsRoot .cd-body').scrollWidth > Q('#cardsRoot .cd-body').clientWidth + 2 };
    var dk = mid('#cardsRoot .gd-deck'), cl = mid('#cardsRoot .gd-coll');
    out.in = { before: has('tactic:perfect_block'), seen: await drag('#cardsRoot .gd-cell[data-key="tactic:perfect_block"]', dk, 'mouse'), after: has('tactic:perfect_block') };
    out.refused = { before: has('tactic:heavy_blow'), seen: await drag('#cardsRoot .gd-cell[data-key="tactic:heavy_blow"]', dk, 'mouse'), after: has('tactic:heavy_blow'), bad: Q('#cardsRoot .gd-deck .gd-hint').classList.contains('bad') };
    out.outHold = { before: has('tactic:guard_break'), seen: await drag('#cardsRoot .gd-deck .gd-tile[data-key="tactic:guard_break"]', cl, 'touch', CD_GD.hold + 120), after: has('tactic:guard_break') };
    var c0 = Q('#cardsRoot .gd-cell[data-key="tactic:counter"]'), a0 = mid(c0); P('pointerdown', c0, a0[0], a0[1], 'touch'); P('pointermove', null, a0[0] + 2, a0[1] - 40, 'touch'); await pause(CD_GD.hold + 120);
    out.upward = { ghost: !!Q('#cardsRoot .gd-ghost'), dragging: !!_cdGdDragging }; P('pointerup', null, a0[0] + 2, a0[1] - 40, 'touch'); await pause(60); out.upward.after = has('tactic:counter');
    click('#cardsRoot .gd-cell[data-key="tactic:counter"]'); await pause(60); out.tap = { hint: T('#cardsRoot .gd-deck .gd-hint'), after: has('tactic:counter') };
    var g = Q('#cardsRoot .gd-coll .gd-grid'); g.scrollTop = 150; var kept0 = g.scrollTop; cardsRender(true); out.kept = [kept0, Q('#cardsRoot .gd-coll .gd-grid').scrollTop];
    var chip = '#cardsRoot .gd-chip[data-key="energy:none"] .gd-pm', n0 = has('energy:none'); click(QA(chip)[1]); await pause(60); var n1 = has('energy:none'); click(QA(chip)[0]); await pause(60);
    var fp = QA('#cardsRoot .gd-chip[data-key="energy:flux"] .gd-pm')[1]; out.chips = { n: [n0, n1, has('energy:none')], fluxPlus: [fp.disabled, fp.title], text: T('#cardsRoot .gd-chip[data-key="energy:flux"] .gd-cm b') + T('#cardsRoot .gd-chip[data-key="energy:flux"] .gd-cm small'), cols: (function () { var L = {}; QA('#cardsRoot .gd-chip').forEach(function (c) { L[Math.round(c.getBoundingClientRect().left)] = 1; }); return Object.keys(L).length; })() };
    click('#cardsRoot .gd-seg button[data-full="deck"]'); await pause(120);
    out.full = { mode: Q('#cardsRoot .gd-build').className, on: T('#cardsRoot .gd-seg button.on'), tiles: QA('#cardsRoot .gd-coll .gd-tile').length, left: T('#cardsRoot .gd-coll .gd-tile[data-key="tactic:counter"] .gd-x'), stacks: QA('#cardsRoot .gd-deck .gd-stack').map(function (t) { return t.getAttribute('data-key') + T(t.querySelector('.gd-x')); }),
      coll: R('#cardsRoot .gd-coll'), deck: R('#cardsRoot .gd-deck') };
    out.full.in = { seen: await drag('#cardsRoot .gd-coll .gd-tile[data-key="tactic:counter"]', mid('#cardsRoot .gd-deck .gd-grid'), 'mouse'), after: has('tactic:counter') };
    click('#cardsRoot .gd-seg button[data-full="coll"]'); await pause(100);
    var f = Q('#cardsRoot .cd-find-in'); f.value = 'counter'; f.dispatchEvent(new Event('input', { bubbles: true })); await pause(120);
    out.search = QA('#cardsRoot .gd-coll .cd-findable').filter(function (e) { return e.offsetParent; }).map(function (e) { return e.getAttribute('data-key'); }); click('#cardsRoot .cd-findx'); await pause(100);
    click('#cardsRoot .gd-back'); await pause(120); out.back = _cdDeckEdit;
    click('#cardsRoot .gd-box[data-deck="1"] .gd-use'); await pause(100); out.use = [deckInUseIndex(), _cdDeckEdit];
    click('#cardsRoot .gd-box[data-deck="2"] .gd-del'); await pause(80); out.del = [T('#cardsRoot .gd-box[data-deck="2"] .gd-del'), deckList().length]; click('#cardsRoot .gd-box[data-deck="2"] .gd-del'); await pause(100); out.del.push(deckList().length);
    click('#cardsRoot .gd-box.new'); await pause(120); out.made = [_cdDeckEdit, deckList().length, deckCount(deckAt(_cdDeckEdit)), T('#cardsRoot .gd-name b')];
    _cdTab = 'formations'; cardsRender(true); { var fs = QA('#cardsRoot .fm-card').map(R), ff = R('#cardsRoot .fm-field'); out.form = { n: fs.length, field: ff, right: Math.max.apply(null, fs.map(function (b) { return b[2]; })), top: Math.min.apply(null, fs.map(function (b) { return b[1]; })), W: innerWidth, gems: QA('#cardsRoot .fm-card .fm-cw small svg').length }; } _cdTab = 'decks'; cardsRender(true);
    GLASS.on = false; cardsRender(true); out.off = { cls: Q('#cardsRoot').classList.contains('cd-gdeck'), build: !!Q('#cardsRoot .gd-build') }; GLASS.on = true;
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs; var pre = document.createElement('pre'); pre.id = '__gl'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })();
})(0);`;

(async () => {
    group('THE SWITCH');
    check('the look is the 3D game\'s only (js/config.js GLASS: the view on, and not ?glass=off); ?glassblur=off keeps it without the blur; game.html puts every rule of it under body:not(.noglass), its blur under :not(.noblur) too', () => {
        const cfg = rd('js/config.js'), html = rd('game.html');
        ok(/const GLASS = \{ on: ENGINE_PLAN\.view3d && !\(.*glass=off/.test(cfg), 'GLASS is not tied to the 3D view and ?glass=off');
        ok(/blur: !\(.*glassblur=off/.test(cfg) && /classList\.toggle\("noglass", !GLASS\.on\)/.test(cfg) && /classList\.toggle\("noblur", !GLASS\.blur\)/.test(cfg), 'the body\'s switches');
        const blurs = html.split('\n').filter(l => /backdrop-filter: blur\(7px\)/.test(l) && /noglass/.test(l));
        ok(blurs.length >= 3 && blurs.every(l => /:not\(\.noblur\)/.test(l)), 'a glass blur not under :not(.noblur)');
    });

    group('THE COLLECTION GRID NEVER PAINTS HOLLOW (the owner, 2026-12-23: "some of the cards are completely invisible and have hollow spaces in the grid where they should be", on an iPad)');
    check('no grid entrance starts invisible, off-screen tiles skip paint, and nothing repaints the whole sheet forever', () => {
        const html = rd('game.html');
        const mini = html.match(/@keyframes cdgMiniIn \{[^}]*\}/), rise = html.match(/@keyframes cdgRise \{[^}]*\}/);
        ok(mini && !/opacity/.test(mini[0]), 'a tile entrance that starts at opacity 0 leaves hollow tiles when frames stall');
        ok(rise && !/opacity/.test(rise[0]), 'the sheet body entrance starts invisible');
        ok(/\.cd-tile \{[^}]*content-visibility: auto/.test(html), 'off-screen tiles are all painted at once');
        ok(/\.cd-tile:nth-child\(-n\+14\) \{ animation: cdgMiniIn/.test(html), 'every tile animates, not just the first screenful');
        ok(!/cdgSheen [^;]*infinite/.test(html) && !/cdgPulse [^;]*infinite/.test(html), 'a full-sheet animation runs forever over the grid');
        ok(/\.cd-tile \.fc-card \{ filter: none; \}/.test(html), 'each tile face carries a drop-shadow filter in the grid');
    });
    check('the DECK EDITOR collection grid paints whole too (the owner, 2026-12-23, correcting the menu: the glitch was in the deck editor browsing the collection)', () => {
        const html = rd('game.html');
        ok(/\.cd-gdeck \.gd-cell \{[^}]*content-visibility: auto/.test(html), 'off-screen deck-editor cells are all painted at once');
        ok(/\.cd-gdeck \.gd-tile \{[^}]*content-visibility: auto/.test(html), 'off-screen deck-editor tiles are all painted at once');
        ok(/\.cd-gdeck \.gd-cell \.cd-card \.cd-art \{[^}]*filter: none;/.test(html), 'each deck-editor face carries a drop-shadow filter');
        ok(!/\.gd-cell\.all \.cd-card \{[^}]*filter:/.test(html), 'all-in cells carry a saturate filter');
        ok(!/\.gd-stack\[data-n="[23]"\] \.cd-art \{[^}]*filter:/.test(html), 'stacked deck cards carry drop-shadow filters');
        ok(/body:not\(\.noblur\) #cardsRoot\.cd-gdeck \{[^}]*backdrop-filter: blur\(4px\)/.test(html), 'the deck editor sheet blurs the live game at 10px');
    });

    const ON = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct', POST, '1366,886');
    group('IN A REAL BROWSER: THE HUD OFF A BATTLE IN GLASS (1366 × 886, the draft\'s size)');
    const run = ON && !ON.none && !ON.threw;
    check('the game starts in the 3D view with no error, the glass look on', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!ON.none, 'the page left no result'); same(ON.threw || '', '', 'it threw'); same((ON.errs || []).join(), '', 'page errors'); same(ON.start + ',' + ON.view, 'done,ready', 'the start and the view (' + ON.error + ')');
        same(ON.glass, true, 'glassOn()'); ok(!/\bnoglass\b/.test(ON.body) && /\bcorners\b/.test(ON.body) && /\bdeckgauge\b/.test(ON.body), 'the body\'s classes: ' + ON.body);
    });
    check('THE GLASS GEMS on the HUD (the owner, 2026-12-25: "Give me some juicier icons"): QUESTS, MAP, the cog, PACK and CARDS each with one gem and the old icon away; ROSTER the creature\'s picture', () => {
        if (!run) throw new Error('the page did not run');
        same(ON.gems.join(' '), '1/0 1/0 1/0 1/0 1/0', 'gem/old icon on each'); ok(ON.rosterPic > 200, 'ROSTER\'s picture made: ' + ON.rosterPic); ok(/^url\("?data:image\/svg/.test(ON.rosterBg || ''), 'and on its button: ' + ON.rosterBg);
    });
    check('THE MAP opens on the place you stand in, YOU on the screen (2026-12-25: it fitted the far Sewers and the subway, the floor you stood on off the screen); never the battle stage', () => {
        if (!run) throw new Error('the page did not run');
        ok(ON.you[0] > 0 && ON.you[0] < ON.W && ON.you[1] > 0 && ON.you[1] < ON.H, 'you at ' + ON.you + ' of ' + ON.W + 'x' + ON.H); ok(ON.mapRooms.length >= 3 && ON.mapRooms.length < 20 && ON.mapRooms.indexOf('battle_stage') < 0, 'the rooms fitted: ' + ON.mapRooms); ok(ON.mapZ > 0.1, 'the zoom: ' + ON.mapZ);
    });
    check('THE STRIP along the top, from the left edge to under the lens: QUESTS, MAP, the room\'s name, the cog (no word) and the deck\'s words in a row inside it, none over another', () => {
        if (!run) { console.log('       (not run)'); return; }
        const s = ON.strip; ok(s && near(s[0], 12) && near(s[1], 10) && near(s[3], 56) && near(s[2], ON.W - 104), 'the strip: ' + s);
        for (const [k, r] of [['QUESTS', ON.quests], ['MAP', ON.map], ['the cog', ON.cog]]) ok(r && r[1] >= s[1] && r[3] <= s[3], k + ' out of the strip: ' + r);
        const row = [ON.quests, ON.map, ON.room, ON.cog, ON.gd && ON.gd.txt]; for (let i = 1; i < row.length; i++) ok(row[i] && row[i - 1][2] <= row[i][0], 'in a row, one over another at ' + i + ': ' + JSON.stringify(row));
        same(ON.cogTag, 'none', 'the cog\'s word');
    });
    check('THE DECK: its lens off the strip\'s right end, in the window, its count, name and ENERGY CHIPS · CARDS · WIN CHANCE the gauge\'s, a label for each of its elements; the dial\'s tap is the lens, and the lens opens the deck', () => {
        if (!run) { console.log('       (not run)'); return; }
        const g = ON.gd; ok(g && g.inStrip && g.shown === 'block', 'the deck\'s elements in the strip, shown: ' + JSON.stringify(g));
        ok(g.lens[2] <= ON.W && g.lens[2] >= ON.W - 14 && g.lens[1] >= 0 && near(g.lens[2] - g.lens[0], 104), 'the lens: ' + g.lens);
        same(g.n, String(ON.deck.count), 'the count'); same(g.nm, ON.deck.name, 'the name'); ok(new RegExp('^' + ON.deck.energy + ' ENERGY CHIPS \u00b7 \\d+ CARDS? \u00b7 WIN CHANCE').test(g.ln), 'the line (ENERGY CHIPS and CARDS, 2026-12-20): ' + g.ln); same(g.els, Math.max(1, ON.deck.els), 'the labels');
        ok(ON.fnRect && ON.fnRect.every((v, i) => near(v, g.lens[i], 2)), 'the tap\'s rectangle is not the lens: ' + ON.fnRect + ' / ' + g.lens); same(ON.opened, true, 'the lens tapped did not open the deck');
    });
    check('THE BOTTOM LEFT: one pane, ROSTER standing in its left end (SQUAD 3/3, no ALL, HOLD or COME, no tab to slide them in), the squad\'s three bays in a row, 276 px wide, each its picture', () => {
        if (!run) { console.log('       (not run)'); return; }
        const p = ON.pane; ok(p && near(p[0], 12) && near(p[3], ON.H - 12) && near(p[3] - p[1], 98), 'the pane: ' + p);
        ok(ON.roster && ON.roster[0] >= p[0] && ON.roster[2] <= p[0] + 128 && ON.roster[1] >= p[1] && ON.roster[3] <= p[3], 'ROSTER not in the pane\'s left end: ' + ON.roster);
        same(ON.sq, 'SQUAD 3/3', 'ROSTER\'s words'); same(ON.tabs, 'none', 'ALL, HOLD and COME'); same(ON.tuck, 'none', 'the tab');
        same(ON.slots.length, 3, 'the bays'); for (const b of ON.slots) { ok(near(b.r[2] - b.r[0], 276) && b.r[0] >= p[0] + 128 && b.r[2] <= p[2] && b.r[1] >= p[1] && b.r[3] <= p[3], b.name + '\'s bay: ' + b.r); same(b.pic, 'block', b.name + '\'s picture'); }
    });
    check('A BAY\'s words: its name, its level alone (FOLLOWING goes without saying); its map utility a chip with the utility\'s name and colour (FLUX MOVE), a drill that waits its seconds, NO MAP UTILITY YET where it has none', () => {
        if (!run) { console.log('       (not run)'); return; }
        const by = n => ON.slots.find(b => b.name === n) || {};
        ok(ON.slots.every(b => /^LV \d+$/.test(b.sub)), 'the levels: ' + ON.slots.map(b => b.sub));
        same(by('GOO PROXY').ab, '\u2726 FLUX MOVE', 'GOO PROXY\'s chip (' + JSON.stringify(ON.slots.map(b => [b.name, b.ab])) + ')'); same(by('GOO PROXY').uc, '#c77dff', 'its colour');
        ok(/^\u2739 DRILL \d+S$/.test(by('THERMITE BURROWER').ab || ''), 'THERMITE BURROWER\'s chip: ' + by('THERMITE BURROWER').ab);
        same(by('RIFT MIMIC').ab, '', 'RIFT MIMIC has a chip'); same(by('RIFT MIMIC').after, '"NO MAP UTILITY YET"', 'RIFT MIMIC\'s bay');
    });
    check('a bay tapped once waits as EQUIPMENT / STRATEGY over its bay, its own words given way', () => {
        if (!run) { console.log('       (not run)'); return; }
        same(ON.peek + ',' + ON.peekTxt, 'true,hidden', 'the bay picked, its words');
    });
    check('THE CORE\'s pane at the bottom right: 330 by 78, PACK and CARDS inside it, the squad\'s pane clear of it', () => {
        if (!run) { console.log('       (not run)'); return; }
        const c = ON.core; ok(c && near(c[2], ON.W - 12) && near(c[3], ON.H - 12) && near(c[2] - c[0], 330) && near(c[3] - c[1], 78), 'THE CORE\'s pane: ' + c);
        for (const [k, r] of [['PACK', ON.pack], ['CARDS', ON.cards]]) ok(r && r[0] >= c[0] && r[2] <= c[2] && r[1] >= c[1] && r[3] <= c[3], k + ' out of it: ' + r);
        ok(ON.pane[2] + 12 <= c[0], 'the squad\'s pane runs into it: ' + ON.pane + ' / ' + c);
    });

    group('IN A REAL BROWSER: THE ROSTER IN GLASS (the owner\'s round 2: "This column needs better alignment", the equip cards "over the picture", "small or rectangle")');
    const slotOf = (ord, i) => (String(ord || '').split(', ').find(s => s.startsWith(i + ':')) || '').slice(String(i).length + 1);
    const outOf = (ord, nm) => !String(ord || '').split(', ').some(s => s.slice(s.indexOf(':') + 1) === nm);
    const HINT = 'GRAB A FOLLOWER FROM THE GRID INTO A SLOT \u00b7 TAP ONE FOR ITS BIG CARD';
    check('the roster opens in glass: the squad\'s three slots, the hint (drag or tap), the column on the slant over its own pane in the window; in the column TEAM POSITION and PLAY STYLE (SPECIAL ATTACK too, on a form some card attack is for) and no CARD 1 or CARD 2', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(run, 'the page did not run'); const C = ON.cc; ok(C, 'no roster measured');
        same(C.glass, true, 'ccGlass()'); same(C.open, true, 'the roster open'); same(C.slots, 3, 'the slots'); same(C.hint, HINT, 'the hint');
        ok(/^matrix\(1, 0, -0\.158/.test(C.skew || ''), 'the column not on the slant: ' + C.skew); ok(C.pane && C.side && C.pane[2] <= ON.W && C.side[2] <= ON.W, 'the column out of the window: ' + C.pane + ' / ' + C.side);
        ok(C.rows.some(k => /^TEAM POSITION/.test(k)) && C.rows.indexOf('PLAY STYLE') >= 0 && !C.rows.some(k => /^CARD \d/.test(k)), 'the column\'s rows: ' + C.rows); ok(C.outs >= 2, 'the followers out of the squad: ' + C.outs);
    });
    check('its two equip cards, small tabs stacked at the top of its picture, above the follower (its picture under them, its LV, element and species at the picture\'s foot); empty, each a blank tab (CARD n, EMPTY, NO CARDS YET); HEAT SHIELD put on (and another card had) shows its picture, name and words, the other still blank and the same size; the blank tab tapped opens the picker for its slot', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const C = ON.cc; ok(C && C.eqShown !== 'none', 'the tabs hidden'); same(C.tabs0.length, 2, 'the tabs');
        C.tabs0.forEach((t, i) => { ok(t.empty && t.k === 'CARD ' + (i + 1) && t.n === 'EMPTY' && t.d === 'NO CARDS YET', 'an empty tab\'s words: ' + JSON.stringify(t)); ok(t.r[0] >= C.art[0] && t.r[2] <= C.art[2] && t.r[1] >= C.art[1] && t.r[3] <= C.art[3], 'a tab off the picture: ' + t.r + ' / ' + C.art); });
        const [a, b] = C.tabs0; ok(b.r[1] >= a.r[3] && near(a.r[1], C.art[1] + 10, 3) && near(a.r[3] - a.r[1], b.r[3] - b.r[1]), 'not stacked at the picture\'s top: ' + a.r + ' / ' + b.r + ' / ' + C.art);
        ok(C.cv && C.cv[1] >= b.r[3] - 2 && near(C.cv[3], C.art[3] - 2, 2), 'the follower not under the tabs: ' + C.cv + ' / ' + b.r);
        ok(C.badges.every(r => r && r[1] >= C.tabs1[1].r[3] && r[3] <= C.art[3]), 'LV, element or species not at the foot, clear of the tabs: ' + JSON.stringify(C.badges) + ' / ' + C.tabs1[1].r);
        same(C.put, true, 'equipPut'); same(C.worn, 'ward_fire,', 'the card worn'); const [w, e] = C.tabs1;
        ok(w && !w.empty && w.n === C.ward.n && w.d === C.ward.d && w.pic && /^CARD 1 \u00b7 /.test(w.k), 'the worn tab: ' + JSON.stringify(w) + ' / ' + JSON.stringify(C.ward));
        ok(e && e.empty && e.d === 'TAP TO PUT A CARD ON' && near(e.r[3] - e.r[1], w.r[3] - w.r[1]), 'the blank tab: ' + JSON.stringify(e)); same(C.pick, 'card1', 'the picker the blank tab opened');
    });
    check('a squad slot tapped waits (PICK A FOLLOWER on it, the hint says what to do); a follower out of the squad tapped goes into that slot, the one there out, the wait over, the follower in view', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const C = ON.cc; same(C.armed, 2, 'the slot waiting'); same(C.armGl, 'PICK A FOLLOWER', 'its label'); same(C.armRoot, true, 'the roster\'s gl-arm'); same(C.armHint, 'SLOT 3: TAP A FOLLOWER BELOW \u00b7 TAP THE SLOT AGAIN TO STOP', 'the hint');
        const was = slotOf(C.ord0, 2); ok(C.tapWho && was, 'nobody to tap: ' + C.ord0); same(slotOf(C.ord1, 2), C.tapWho, 'slot 3 after the tap (' + C.ord1 + ')'); ok(outOf(C.ord1, was), was + ' still in the squad: ' + C.ord1);
        same(C.armed1, -1, 'still waiting'); same(C.focus1, C.tapWho, 'in view');
    });
    check('a follower dragged up onto slot 1: over it the slot says DROP \u00b7 (the one there) OUT, a ghost follows the finger with the same words on a tag above it, the card itself dims; dropped, it is in slot 1, the one there out, the ghost gone, it in view', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const C = ON.cc, was = slotOf(C.ord1, 0); ok(C.dragWho && was, 'nobody to drag: ' + C.ord1);
        same(C.overGl, 'DROP \u00b7 ' + was + ' OUT', 'the slot\'s label'); same(C.ghost, true, 'the ghost'); same(C.tag, C.overGl, 'the words on the ghost\'s tag'); same(C.src, true, 'the card dimmed');
        same(C.ghostPos, 'fixed visible', 'the ghost out of the grid\'s rows (2026-12-25: the grid\'s own position had put it at the foot of the grid, out of sight)'); same(C.ghostUnder, true, 'the ghost under the finger'); same(C.noScroll, true, 'a finger\'s drag never scrolls the grid (which would cancel it)');
        same(slotOf(C.ord2, 0), C.dragWho, 'slot 1 after the drop (' + C.ord2 + ')'); ok(outOf(C.ord2, was), was + ' still in the squad: ' + C.ord2);
        same(C.ghost2, false, 'the ghost left behind'); same(C.focus2, C.dragWho, 'in view'); same(C.hint2, HINT, 'the hint after');
    });

    check('THE STATS SORT (the owner: "it should be stats, and it has a drop down [...] highest to lowest of that certain stat"): STATS in the filter row lists the card\'s stats and ACCURACY and INTELLIGENCE; STRENGTH puts the strip highest first, each card its STRENGTH; ALL puts it back, the squad first', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const C = ON.cc; same(C.statBtn, true, 'the STATS drop-down');
        same((C.statList || []).join(), 'ALL,HEALTH,STRENGTH,SPEED,DEFENSE,SP. ATTACK,ACCURACY,INTELLIGENCE', 'its list'); same(C.statLabel, 'STATS \u00b7 STRENGTH', 'its label');
        const S = C.statStrip || []; ok(S.length >= 5, 'the strip: ' + S.length); ok(S.every((x, i) => !i || S[i - 1].g !== x.g || S[i - 1].p >= x.p), 'not highest first in its group: ' + S.map(x => x.g + ':' + x.p)); ok(S.every(x => x.t === String(x.p)), 'a card\'s number (the number alone in glass: STATS names the stat): ' + S.map(x => x.t));
        same(C.statAfter, null, 'ALL left the sort'); ok(C.firstAfter !== null, 'after ALL the grid has cards');
    });

    check('the follower\'s picture has no border, its colour and texture fading out into the stats (the owner, 2026-12-20: "This whole border let\'s just remove it and make the whole design kind of gradient out of existence into the stats area")', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const L = ON.cc.artLook; ok(L, 'the picture'); same(L.border, '0px', 'its border'); same(L.shadow, 'none', 'its glow round the box'); same(L.bg, 'none', 'its own background');
        ok(L.before !== 'none' && /linear-gradient/.test(L.mask), 'the layer behind it, masked to fade: ' + L.before + ' / ' + L.mask); ok(L.reach > L.txtL + 40, 'the layer does not reach under the stats: ' + L.reach + ' / ' + L.txtL);
    });

    check('the strip\'s cards (the owner, 2026-12-20: "Make a brawler or follower class icon in the top right remove holding information and add equipped cards at the bottom"; then "the new icons for the follower classes does not need to have the color of the element, and these followers don\'t need to have health bars either"): each its class\'s icon at the top right in white, no words of what it is doing, no health bar, a tab for each of its two equip cards', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const S = ON.cc.strip || [], NAME = { brawler: 'BRAWLER', sniper: 'MAGE', camper: 'TECHNICIAN' }; ok(S.length >= 5, 'the strip: ' + S.length);
        ok(S.every(x => x.cls === 'flex' && x.svg && x.lab === NAME[x.role]), 'a class icon: ' + JSON.stringify(S.map(x => [x.role, x.cls, x.svg, x.lab])));
        ok(S.every(x => x.col === 'rgb(238, 244, 255)'), 'not white: ' + S.map(x => x.col)); ok(S.every(x => x.at && x.at[0] >= 0 && x.at[0] <= 16 && x.at[1] >= 0 && x.at[1] <= 12), 'not at the top right: ' + JSON.stringify(S.map(x => x.at)));
        ok(S.every(x => x.st === ''), 'words of what it is doing: ' + S.map(x => x.st)); ok(S.every(x => x.bar === 'none'), 'a health bar: ' + S.map(x => x.bar));
        ok(S.every(x => x.eqShown === 'flex' && x.eq && x.eq.length === 2), 'two equip tabs: ' + JSON.stringify(S.map(x => x.eq)));
        const m = S.find(x => x.m0); ok(m, 'the first squad member\'s card'); same((m || {}).eq && m.eq.join(' | '), 'CARD 1 \u00b7 ' + ON.cc.wardName + ' | -CARD 2 \u00b7 EMPTY', 'its tabs');
    });

    check('the roster has no SQUADS button and no bar at the foot (the owner, 2026-12-20: "Remove these, no purpose": the squad\'s slots on top do what they did); an egg\'s picture has one EVOLVE button in place of its EVOLVE row (the owner: "Make the evolution button sleek, and maybe an icon involved as well [...] just one button"): dim with NO CARDS at level 5 with no energy chip, gold at level 5 with one (no level asked since 2026-12-20), a tap opening the evolve room; none on an evolved follower', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const C = ON.cc; same(C.squadsBtn, 'none', 'SQUADS'); same(C.swapBar, 'none', 'the bar at the foot');
        const a = C.evo5 || {}; same(a.shown, 'flex', 'the button at level 5'); same(a.t, 'EVOLVENO CARDS', 'its words (no level asked since 2026-12-20)'); same(a.off, true, 'it is off'); same(a.go, false, 'lit'); ok(/NO ENERGY CARDS/.test(a.lab || ''), 'its label says why: ' + a.lab);
        ok(a.r && C.evoArt && a.r[0] > C.evoArt[0] && a.r[2] < C.evoArt[2] && a.r[3] < C.evoArt[3] && a.r[1] > (C.evoArt[1] + C.evoArt[3]) / 2, 'on the foot of its picture: ' + a.r + ' in ' + C.evoArt); same(C.evoChips, 0, 'the EVOLVE row\'s chips and note');
        const b = C.evo9 || {}; same(b.go, true, 'lit at level 5 with a card (AT ANY LEVEL)'); same(C.evoLv, 5, 'still level 5'); same(b.off, false, 'it is off'); same(b.t, 'EVOLVE', 'its words'); same(C.evoRoom, true, 'the evolve room it opens (js/evolveroom.js; tests/evolveroom.js)'); same(C.evoPick, null, 'no picker over it');
        same(C.evoOnEvolved, 'none', 'the button on an evolved follower');
    });
    check('the strip\'s ends fade along the pane\'s slant where more followers are hidden, so no card is cut off straight past the glass (the owner, 2026-12-20: "Also this is unclean"): at its start its end fades, in the middle both, at its end its start', () => {
        if (ON === null) { console.log('       (no Chromium here: not run)'); return; }
        const E = ON.cc.edges || {}; same(E.scrolls, true, 'a window capped below its content scrolls invisibly (proportionate window sized to content)'); same(E.start, '', 'no sideways fade'); ok((E.groups || []).length >= 2, 'divided into groups: ' + E.groups); same((E.groupBtns || []).join(), 'CLASS,ELEMENT,SPECIES', 'GROUP BY choices');
        same(E.mask, 'none', 'no sideways fade on the vertical grid: ' + E.mask); same(E.you, false, 'the player icon is gone from the grid'); same(E.rtile, false, 'no recruit tile isolated in the grid'); ok(E.recruitHead && E.recruitHead !== 'none', 'RECRUIT in the header: ' + E.recruitHead); ok(Math.abs(E.gridL[0] - E.filt[0]) <= 2 && Math.abs(E.gridL[1] - E.filt[1]) <= 2 && E.gridW > E.rootW - 60, 'the grid fits the top elements width, not smaller (owner 2026-12-24): ' + E.gridW + '/' + E.rootW + ' ' + JSON.stringify([E.filt, E.gridL]));
        const F = E.fit || {}; ok(F.overH <= 2 && F.overW <= 2, 'the grid fitted within its window, nothing to scroll: over ' + F.overW + 'x' + F.overH + ' layout ' + F.layout); same(F.bar, 'none', 'no scrollbar shown'); same(F.groupsIn, true, 'every group inside the window'); ok(!!F.layout, 'the fit layout chosen: ' + F.layout);
        same(F.align, 'start', 'sections sized to content, little white space (owner 2026-12-24)'); ok(F.tileW >= 218 && F.tileW <= 460, 'proportionate tiles stretched to fill width: ' + F.tileW); ok(Math.abs(F.paneH - F.gridH) <= 2, 'the glass pane the window\'s height: ' + F.paneH + '/' + F.gridH);
    });

    const OFF = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct&glass=off', POST, '1366,886');
    group('IN A REAL BROWSER: ?glass=off, THE LOOK BEFORE IT');
    check('the same address with ?glass=off: no glass, the deck\'s dial on the canvas, ALL, HOLD and COME shown, ROSTER without SQUAD n/3, the room\'s tag and the squad\'s strip where they were', () => {
        if (OFF === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!OFF.none, 'the page left no result'); same(OFF.threw || '', '', 'it threw'); same((OFF.errs || []).join(), '', 'page errors');
        same(OFF.glass, false, 'glassOn()'); ok(/\bnoglass\b/.test(OFF.body), 'the body\'s classes: ' + OFF.body);
        ok(OFF.gems.every(g => /^0\//.test(g)), 'a gem shown without the glass: ' + OFF.gems); ok(!OFF.gd || OFF.gd.shown === 'none', 'the glass deck shown'); ok(OFF.fnRect && near(OFF.fnRect[2] - OFF.fnRect[0], 172), 'the canvas dial: ' + OFF.fnRect);
        same(OFF.sq, null, 'ROSTER\'s SQUAD n/3'); ok(OFF.tabs !== 'none', 'ALL, HOLD and COME hidden');
        ok(OFF.strip && near(OFF.strip[2] - OFF.strip[0], 470), 'the room\'s tag: ' + OFF.strip); ok(OFF.pane && !near(OFF.pane[0], 12), 'the squad\'s strip: ' + OFF.pane);
        ok(OFF.slots.length === 3 && OFF.slots.every(b => /^LV \d+ \u00b7 FOLLOWING$/.test(b.sub)), 'the old cards\' words: ' + OFF.slots.map(b => b.sub)); same((OFF.slots[0] || {}).ab, '\u2726 MOVE', 'the old chip\'s words');
    });
    check('?glass=off, the roster as it was: CARD 1 and CARD 2 in the column, no tabs on the picture, the old hint, the column not slanted, SQUADS and the bar at the foot, the EVOLVE row and no EVOLVE button', () => {
        if (OFF === null) { console.log('       (no Chromium here: not run)'); return; }
        const C = OFF.cc; ok(C, 'no roster measured'); same(C.glass, false, 'ccGlass()'); same(C.open, true, 'the roster open');
        ok(C.rows.indexOf('CARD 1') >= 0 && C.rows.indexOf('CARD 2') >= 0, 'the column\'s rows: ' + C.rows); same(C.eqShown, 'none', 'the tabs'); same(C.tabs0.length, 0, 'tabs made');
        same(C.hint, 'SELECT A FOLLOWER BELOW TO ADD, REMOVE OR SWAP IT', 'the hint'); ok(!/matrix/.test(C.skew || ''), 'the column slanted: ' + C.skew);
        ok(C.artLook && C.artLook.border !== '0px' && C.artLook.before === 'none', 'the picture as it was (its border, no layer behind it): ' + JSON.stringify(C.artLook)); ok((C.strip || []).length && C.strip.every(x => x.cls === 'none' && x.eqShown === 'none' && x.bar !== 'none'), 'the strip\'s cards as they were (no class icon or equip tabs, the health bar): ' + JSON.stringify((C.strip || []).map(x => [x.cls, x.eqShown, x.bar]))); ok(C.squadsBtn && C.squadsBtn !== 'none', 'SQUADS: ' + C.squadsBtn); same(C.swapBar, 'flex', 'the bar at the foot'); same((C.evo5 || {}).shown, 'none', 'the EVOLVE button'); ok(C.evoChips > 0, 'the EVOLVE row: ' + C.evoChips);
        same(C.erCan, false, 'no evolve room with the look before the glass (js/evolveroom.js evolveRoomCan: the picker as before)');
    });

    // THE CARD SHOP IN GLASS (docs/CARD-SHOP.md §5; js/cardsui.js "THE CARD SHOP IN GLASS"; the owner, 2026-12-21: "Storefront", "Merge into SINGLES", "Tap card, then BUY", the keeper "Small, with
    // lines", the drafts design/shop/glass/ "Build it"): the counter's sheet in the 3D game, an old iPad's width; ?glass=off keeps the sheet as it was (tests/market.js reads that look)
    const SH = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct', SHOP_POST, '1180,820');
    group('IN A REAL BROWSER: THE CARD SHOP IN GLASS (1180 × 820)');
    const shopRun = (fn) => () => { if (SH === null) { console.log('       (no Chromium here: not run)'); return; } ok(!SH.none, 'the page left no result'); same(SH.threw || '', '', 'it threw'); same((SH.errs || []).join(), '', 'page errors'); fn(SH); };
    check('PACKS: the sheet in glass (THE CARD SHOP, three tabs PACKS, SINGLES, SELL); each pack a tile with OPEN and its BOX; YOUR CARDS beside them; TODAY\'S MOVERS the cards trading furthest from their usual price; the Stocker with a line and its picture', shopRun(S => {
        same(S.cls, true, 'the sheet\'s glass class'); same(S.tabs, 'PACKS|SINGLES|SELL', 'the tabs');
        sameJ(S.packs, [['GRUDGE HEAVY', 'OPEN ◆100', 'BOX · 6 FOR 5 · ◆500'], ['MOTHERWALL', 'OPEN ◆100', 'BOX · 6 FOR 5 · ◆500'], ['MOREWATT!', 'OPEN ◆100', 'BOX · 6 FOR 5 · ◆500'], ['DOUBLE EIGHT', 'OPEN ◆40', 'BOX · 6 FOR 5 · ◆200']], 'the pack tiles (three companies\' and DOUBLE EIGHT\'s, 2026-12-28)');
        sameJ(S.yours.map(r => r[0]), ['CARDS IN YOUR DECKS', 'CARDS TO SPARE', 'WORTH IF SOLD', 'ON SALE IN SINGLES'], 'YOUR CARDS'); same(S.yours[3][1], String(S.onSale), 'on sale');
        sameJ(S.movers, S.moversWant, 'the movers, the furthest from their price first'); ok(S.movers[0] === 'tactic:pierce', 'PIERCE (rated 1300) first: ' + S.movers);
        ok(S.line && S.line.length > 10, 'the Stocker\'s line: ' + S.line); ok(/giftshop/.test(S.stocker || ''), 'its picture: ' + S.stocker);
    }));
    check('every \u25c6 in the shop is the shard\'s own picture, the sign kept in the words; each tab has its gem (2026-12-25)', shopRun(S => {
        ok(S.marks.length >= 5 && S.marks.every(m => /^\u25c6\|([1-9]\d)\|url\("?data:image\/svg/.test(m)), 'the marks: ' + S.marks); same(S.tabGems, '1,1,1', 'the tabs\' gems');
    }));
    check('SINGLES: a toolbar (the search, the kinds, FILTER), a grid of cards each with a small price tag and no button; the pane beside it says to tap a card; FILTER opens a drawer of the rarities and FITS MY DECK', shopRun(S => {
        const G = S.singles; same(G.slabs, G.equip, 'every equip card in the grid'); same(G.tags, G.equip, 'a price tag on each'); same(G.btns, 0, 'buttons in the grid'); ok(/^TAP A CARD/.test(G.hint), 'the pane: ' + G.hint);
        ok(G.side && G.main && G.side[0] >= G.main[2] - 1, 'the pane to the right of the grid: ' + G.side + ' / ' + G.main); same(G.wide, false, 'the sheet wider than the window');
        ok(G.drawer && G.drawer.rar >= 3 && G.drawer.fits, 'the drawer: ' + JSON.stringify(G.drawer));
    }));
    check('a card tapped opens in the pane (its BUY ◆150); BUY then a second tap pays and it is yours, the pane still on it; a mover tapped opens SINGLES on it', shopRun(S => {
        const B = S.buy; same(B.key, 'gambler', 'the card in the pane'); same(B.btn, 'BUY ◆150', 'its button (OFFBRAND\'s, the gear the shop still sells: js/gear.js, 2026-12-29)'); same(B.armed, 'TAP AGAIN TO BUY', 'the first tap'); sameJ([B.spent, B.owns, B.after], [150, true, 'gambler'], 'the second');
        sameJ(S.mover, { tab: 'singles', kind: 'tactic', key: 'tactic:pierce' }, 'PIERCE from TODAY\'S MOVERS');
    }));
    check('SELL: your cards with green SELL tags; one tapped opens in the pane, SELL then a second tap pays its share (6%) and it leaves the list', shopRun(S => {
        const L = S.sell; ok(L.tags >= 1 && L.tags === L.slabs, 'the SELL tags: ' + L.tags + ' of ' + L.slabs); same(L.btn, 'SELL +◆9', 'GAMBLER\'s button'); sameJ([L.got, L.owns, L.shown], [9, false, false], 'sold');
    }));

    // THE DECK'S SHEET IN GLASS (docs/UI-STYLE.md "The deck's sheet in glass"; the owner, 2026-12-21: "Glass + easier", the builder "kind of like" a collection on the left and the deck a column of
    // tiles on the right with a switch for which is seen in full, "Drag in and out", "Chips + share bar", "Deck boxes"; the drafts design/ui-glass/deck-*.jpg "A: tiles", "Yes, build it"): js/cardsui.js
    // "THE DECK'S SHEET IN GLASS", game.html "THE DECK'S SHEET IN GLASS"; ?glass=off and the 2D game keep the rows (tests/deckfit.js reads them)
    const DK = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct', DECK_POST, '1180,820');
    group('IN A REAL BROWSER: THE DECK\'S SHEET IN GLASS (1180 × 820)');
    const deckRun = (D, fn) => () => { if (D === null) { console.log('       (no Chromium here: not run)'); return; } ok(!D.none, 'the page left no result'); same(D.threw || '', '', 'it threw'); same((D.errs || []).join(), '', 'page errors'); fn(D); };
    check('YOUR DECKS: a deck box each (its name, IN USE on the one in use, its first three card symbols, its share bar, USE or IN USE) and a NEW DECK box; nothing wider than the window', deckRun(DK, D => {
        const B = D.boxes; same(B.cls, true, 'the sheet\'s glass class'); same(B.kick, 'YOUR DECKS · 3 OF 5', 'the head'); sameJ(B.names, ['SPARK', 'SHELL', 'SHIFT', 'NEW DECK'], 'the boxes'); sameJ(B.use, ['0'], 'IN USE');
        same(B.bars, 3, 'a share bar on each deck'); sameJ(B.syms, [3, 3, 3], 'three symbols on each box'); sameJ(B.useBtns, ['IN USE', 'USE', 'USE'], 'the buttons'); same(B.wide, false, 'wider than the window');
    }));
    check('a box tapped opens the builder: YOUR CARDS in full on the left (every card you own, five across), YOUR DECK a column on the right (the count, the share bar, a chip for each element, its cards as tiles), a card\'s pips say how many are in', deckRun(DK, D => {
        const U = D.build; sameJ([U.edit, U.mode, U.on, U.name], [0, 'gd-build full-coll', 'YOUR CARDS', 'SPARK'], 'the builder'); same(U.cells, U.owned, 'a card for each you own'); same(U.cols, 5, 'the grid\'s columns');
        ok(U.deck[0] >= U.coll[2] && near(U.deck[2] - U.deck[0], 310, 2), 'the deck a 310 px column to the right: ' + U.coll + ' / ' + U.deck); same(U.wide, false, 'wider than the window');
        same(U.count, '25/ 30IN YOUR DECK', 'the count'); same(U.share, 'FLUX 50% · NEUTRAL 50%', 'the share'); sameJ(U.chips, ['energy:fire', 'energy:electric', 'energy:ice', 'energy:flux', 'energy:core', 'energy:water', 'energy:none'], 'the chips: the elements you own chips of, then NEUTRAL');
        sameJ(U.tiles, ['tactic:guard_break×3', 'tactic:heavy_blow×3', 'tactic:quick_step×3', 'tactic:tag_team×3', 'tactic:res_warp_field×1'], 'the tiles, cheapest first'); same(U.pips, 'ALL 3 IN', 'HEAVY BLOW\'s pips');
    }));
    check('a card dragged onto the deck goes in (the deck lit while it is over it, +1 said); one with every copy already in is refused, the deck red and the reason said; a finger held still on a tile then moved off the deck takes one out', deckRun(DK, D => {
        const I = D.in; sameJ([I.before, I.after], [0, 1], 'PERFECT BLOCK in'); sameJ([I.seen.ghost, I.seen.hot, I.seen.hint, I.seen.after, I.seen.ghostAfter], [true, true, 'LET GO TO PUT ONE IN', '+1 PERFECT BLOCK', false], 'while and after');
        const F = D.refused; sameJ([F.before, F.after, F.seen.no, F.seen.hot, F.seen.hint, F.bad], [3, 3, true, false, 'EVERY ONE YOU OWN IS IN IT', true], 'HEAVY BLOW refused');
        const O = D.outHold; sameJ([O.before, O.after, O.seen.out, O.seen.hint, O.seen.after], [3, 2, true, 'LET GO TO TAKE ONE OUT', '−1 GUARD BREAK'], 'GUARD BREAK out');
    }));
    check('a finger moving up the list picks nothing up (the list scrolls); a tap says how to drag; the lists keep their place when the sheet is drawn again', deckRun(DK, D => {
        sameJ(D.upward, { ghost: false, dragging: false, after: 0 }, 'a finger moving up'); sameJ(D.tap, { hint: 'DRAG IT ONTO YOUR DECK TO PUT ONE IN', after: 0 }, 'a tap'); ok(D.kept[0] > 60 && D.kept[0] === D.kept[1], 'the grid\'s scroll kept: ' + D.kept);   // (as far as the list goes, up to 150: the grid is taller since 2026-12-25)
    }));
    check('the chips: + puts a chip in, − takes one out; + is off with the reason when every one you own is in; three chips across', deckRun(DK, D => {
        const C = D.chips; sameJ(C.n, [6, 7, 6], 'NEUTRAL in and out'); sameJ(C.fluxPlus, [true, 'EVERY ONE YOU OWN IS IN IT'], 'FLUX\'s +'); same(C.text, '6/6', 'FLUX\'s chip'); same(C.cols, 3, 'the chips\' columns');
    }));
    check('IN FULL: YOUR DECK puts your cards in a column of tiles (n LEFT) and the deck\'s cards in full, a stack for each with ×n; a tile dragged across goes in', deckRun(DK, D => {
        const F = D.full; sameJ([F.mode, F.on, F.left], ['gd-build full-deck', 'YOUR DECK', '3 LEFT'], 'the switch'); same(F.tiles, D.build.owned, 'a tile for each card you own');
        sameJ(F.stacks, ['tactic:guard_break×2', 'tactic:heavy_blow×3', 'tactic:perfect_block×1', 'tactic:quick_step×3', 'tactic:tag_team×3', 'tactic:res_warp_field×1'], 'the stacks');
        ok(F.deck[0] >= F.coll[2] && F.coll[2] - F.coll[0] < 300, 'your cards a narrow column on the left: ' + F.coll + ' / ' + F.deck); sameJ([F.in.after, F.in.seen.hot, F.in.seen.after], [1, true, '+1 COUNTER'], 'COUNTER dragged in');
    }));
    check('the search finds by name; back to the boxes; USE puts a deck in use without opening it; DELETE takes two taps; NEW DECK opens an empty deck; ?glass=off keeps the rows', deckRun(DK, D => {
        sameJ(D.search, ['tactic:counter'], 'the search'); same(D.back, -1, '◂ DECKS'); sameJ(D.use, [1, -1], 'USE'); sameJ(D.del, ['SURE? TAP AGAIN', 3, 2], 'DELETE'); sameJ(D.made, [2, 3, 0, 'DECK 3'], 'NEW DECK');
        sameJ(D.off, { cls: false, build: false }, 'without the glass');
    }));
    const DU = realPage('dev&tutorial=skip&engine=3d&battles=cards&instinct', DECK_POST, '820,1180');
    group('IN A REAL BROWSER: THE DECK\'S SHEET IN GLASS, AN iPAD UPRIGHT (820 × 1180)');
    check('upright: the deck a 262 px column, its chips two across, your cards beside it three across; nothing wider than the window; a drag still goes in', deckRun(DU, D => {
        const U = D.build; ok(U.deck[0] >= U.coll[2] && near(U.deck[2] - U.deck[0], 262, 2), 'the deck column: ' + U.coll + ' / ' + U.deck); same(U.cols, 3, 'the grid\'s columns'); same(D.chips.cols, 2, 'the chips\' columns');
        ok(D.form.n >= 1 && D.form.right <= D.form.W && D.form.top >= D.form.field[3] - 1 && D.form.gems === D.form.n, 'FORMATIONS upright: the followers under the field, none off the right edge, each with its class\'s gem: ' + JSON.stringify(D.form));
        same(U.wide, false, 'wider than the window'); same(D.boxes.wide, false, 'the boxes wider than the window'); sameJ([D.in.after, D.outHold.after], [1, 2], 'in and out');
    }));

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
