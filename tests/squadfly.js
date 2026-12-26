// A SQUAD MEMBER'S CARD, ON THE FLY, and the orders' ALL button (js/squadfly.js, js/mixtool.js; game.html "THE CORNERS": the facility on a tablet or a desktop).
// ASKED: "the on screen squad roster should shuffle into the nook above the attack menu to the left, remove the element picker and replace with 'all' button the player can select each squad member and pull their card roster information
// up on the fly and may choose to dismiss from squad from this little side menu and index."
// The logic runs in the sandbox, the cards, the buttons and the taps in the real browser (no Chromium: it says so and passes).
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner, asked whether to move the suites still set up on the old ground floor: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): from the
// switch until then this suite ran on the old floor, the way back; it runs on the tests' own game now, the hexagon floor ('?tutorial=skip'), its set-ups on the floor's rooms and areas. What
// only the old floor had is retired where it was checked, each with a dated note; a check that changed for the floor says so where it is.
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

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}

// The real page, in the facility: the squad of three, a tap on a card, the card beside the stack, INDEX, DISMISS, ALL.
const SCRIPT = `<script>${FOE}</script><script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var st = document.createElement('style'); st.textContent = '#mixTool, #mixTool *, #squadBar, #squadBar *, #squadFly, #squadFly * { transition: none !important; animation: none !important }'; document.head.appendChild(st);
  var click = function(el){ el.dispatchEvent(new MouseEvent('click', { bubbles: true })); if (el.closest && el.closest('#squadBar') && document.querySelector('#squadBar .sb-slot.peek')) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };   // (a card on the strip: the first tap lights it, the second opens it since build 2026-11-13j; this taps through to the open card, as the checks below were written for: tests/party.js has the two taps' own check)
  var rect = function(e){ if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  var flyOn = function(){ var f = $('#squadFly'); return !!f && f.classList.contains('on') && getComputedStyle(f).display !== 'none'; };
  var press0 = function(el){ if (el) el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); };
  var slots = function(){ return $$('#squadBar .sb-slot'); }, txt = function(sel){ var e = $(sel); return e ? e.textContent : null; };
  var vis = function(s){ var e = $(s); return e ? getComputedStyle(e).visibility : null; }, corner = function(){ return [vis('#squadBar'), vis('#mixTool .mt-main'), document.body.classList.contains('flyOpen')].join(); };   // (the squad's corner: the stack and the tool's orders, hidden while a member's card is open, build 2026-11-10c)
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart(); await wait(300);
    gameState.running = true; crystalMenuOpen = false; var wide = innerWidth > 700; out.wide = wide; out.corners = hudCorners(); if (!wide) crystalMenuOpen = true; selectedUnits.clear(); partyTick(); mixToolRender(true); await wait(60);   // (a phone: the tool is open, to see its WHO row)
    out.start = { fly: flyOn(), all: !!$('#mixTool :is(.mt-all, .mt-cmd .mt-fa.all).on'), to: $('#mixTool .mt-to b') ? $('#mixTool .mt-to b').textContent : null, who: $$('#mixTool [data-scope]').map(function(c){ return c.getAttribute('data-scope'); }).join(), chips: $$('#mixTool .mt-chip').length, body: document.body.classList.contains('corners') };
    // a tap on the first card: the card opens beside the stack
    var s0 = slots()[0], m0 = s0._unit; click(s0); await wait(60);
    var f = $('#squadFly'), card = f ? f.querySelector('.sf-card') : null;
    out.pick = { fly: flyOn(), sel: selectedUnits.size, all: !!$('#mixTool :is(.mt-all, .mt-cmd .mt-fa.all).on'), to: $('#mixTool .mt-to b') ? $('#mixTool .mt-to b').textContent : null, name: f && f.querySelector('.sf-name') ? f.querySelector('.sf-name').textContent : null, label: unitTypeLabel(m0), sub: f && f.querySelector('.sf-sub') ? f.querySelector('.sf-sub').textContent : null,
      tags: f ? $$('#squadFly .sf-tag, #squadFly .sf-rt').map(function(t){ return t.textContent; }).join() : '', plv: txt('#squadFly .sf-plv'), pkind: txt('#squadFly .sf-pkind'), elLabel: ((ELEMENTS.find(function(e){ return e.id === m0.element; }) || {}).label || '').toUpperCase(), hpn: f && f.querySelector('.sf-hpn') ? f.querySelector('.sf-hpn').textContent : null, btns: f ? $$('#squadFly .sf-btn').filter(function(b){ return b.getClientRects().length > 0; }).map(function(b){ return b.textContent; }) : [], thumb: !!(f && f.querySelector('canvas.sf-thumb')),
      fr: rect(f), sr: rect(s0), br: rect($('#squadBar')), tr: rect($('#mixTool .mt-panel')), col: card ? card.style.getPropertyValue('--c') : '', go: $('#mixTool .mt-foe-go') ? $('#mixTool .mt-foe-go').textContent : null };
    out.corner = { now: corner(), foe: vis('#mixTool .mt-foe-slot'), roster: vis('#mixTool .mt-cmd-roster'), tab: rect($('#squadFly .sf-x')), tabText: txt('#squadFly .sf-x'), dock: getComputedStyle($('#topToggles')).visibility === 'hidden' ? null : rect($('#topToggles')) };   // (the vertical bar gives way to the card: build 2026-11-11w)
    // ITS TWO EQUIP CARD SLOTS on the card (js/cards.js; the owner, 2026-11-01: "equip different equipment cards from the on-screen roster open tab"): with nothing in the hand the two rows say so and take no tap; with the test cards to hand
    // (?cards=all, in-page) CARD 1 lists EMPTY and the cards that fit this follower, each with its short text (since build 2026-11-07pp the rest are not shown); a tap wears one (the row names it, with its rarity chip, the list shuts, the card stays open); EMPTY takes it off
    if (card) {
      var slotRows = function(){ return $$('#squadFly .sf-slot:not([data-slot=alt])').map(function(b){ return [b.querySelector('.sf-sk').firstChild.textContent, b.querySelector('.sf-sv').textContent, b.disabled, !!b.querySelector('.cd-chip.mini')]; }); };
      var slotTab = function(i){ var b = $$('#squadFly .sf-slot:not([data-slot=alt])')[i]; return b ? { pic: !!b.querySelector('.sf-spic svg') || (b.querySelector('.sf-spic') || {}).textContent, kind: (b.querySelector('.sf-skk') || {}).textContent || '', fx: (b.querySelector('.sf-sfx') || {}).textContent || '', empty: b.classList.contains('empty') } : null; };   // (a tab: its picture, its kind, its words; the owner, 2026-12-21)
      var slot = function(i){ return $$('#squadFly .sf-slot:not([data-slot=alt])')[i]; }, picker = function(){ return !!$('#cardPick.open'); }, tiles = function(){ return $$('#cardPick.open .cp-tile'); }, tileOf = function(id){ return document.querySelector('#cardPick .cp-tile[data-card="' + id + '"]'); };
      // THE LIBRARY (the owner, 2026-12-21: "it needs to open up a new screen that has a library of possible choices"): a slot opens the card picker, the roster's, over the game; the card stays open under it
      out.cards = { off: slotRows() }; click(slot(0)); await wait(40); out.cards.offTap = picker();
      equipDevSet('all'); partyTick(); partyFlyRender(true); await wait(60); out.cards.rows = slotRows(); out.cards.hand = equipUsableCards().filter(function(c){ return !c.attack; }).length; out.cards.fits = equipUsableCards().filter(function(c){ return !c.attack && !equipWhyNot(m0, c.id, 0); }).length;
      click(slot(0)); await wait(60); out.cards.open = picker(); out.cards.title = txt('#cardPick .cp-title'); out.cards.flyUnder = flyOn(); out.cards.list = tiles().map(function(t){ return [(t.querySelector('.cp-nm') || {}).textContent, t.disabled, t.getAttribute('data-card') || '', !!t.querySelector('.cd-chip.mini')]; });
      out.cards.fx = tiles().filter(function(t){ return t.getAttribute('data-card'); }).map(function(t){ var c = equipCard(t.getAttribute('data-card')); return !!c && (t.querySelector('.cd-card .fc-fx') || {}).textContent === cardFacePlain(equipFaceText(c)) && !equipWhyNot(m0, c.id, 0); });
      var fitOpt = out.cards.list.filter(function(o){ return o[2] && !o[1]; })[0]; out.cards.pick = fitOpt ? fitOpt[0] : null; out.cards.pickId = fitOpt ? fitOpt[2] : null;
      press0(tileOf(out.cards.pickId)); click(tileOf(out.cards.pickId)); await wait(60);   // (the press first, as a finger's: the card under the library stays open)
      out.cards.worn = [m0.cards ? m0.cards.slice() : null, picker(), slotRows()[0], flyOn(), selectedUnits.has(m0)]; out.cards.tab = slotTab(0); out.cards.tab2 = slotTab(1); out.cards.tabWant = { fx: equipShortText(equipCard(m0.cards && m0.cards[0])), kind: ' · ' + equipKindLabel(equipCard(m0.cards && m0.cards[0])) };
      ccOpen(); if (typeof ccShowUnit === 'function') ccShowUnit(m0); ccRender(); await wait(60); click($$('#ccSide .cc-dd').filter(function(d){ return /^CARD 1/.test(d.querySelector('.cc-dd-k').textContent); })[0]); await wait(80);
      out.cards.roster = { opts: $$('#cardPick .cp-tile').filter(function(t){ return t.getAttribute('data-card'); }).map(function(t){ var c = equipCard(t.getAttribute('data-card')); return !!c && (t.querySelector('.cd-card .fc-fx') || {}).textContent === cardFacePlain(equipFaceText(c)) && t.querySelector('.cp-nm').textContent === c.name && !equipWhyNot(m0, c.id, 0); }), title: ($('#cardPick.open .cp-title') || {}).textContent || '', worn: (function(){ var b = $$('#ccRoot .cc-dd').filter(function(x){ var k = x.querySelector('.cc-dd-k'); return k && k.textContent === 'CARD 1'; })[0], n = b && b.nextElementSibling; return n && n.classList.contains('cc-dd-fx') ? n.textContent : ''; })(), wornText: equipShortText(equipCard(m0.cards && m0.cards[0])) };
      cardPickClose(); ccClose(); partyFlyRender(true); await wait(40);
      click(slot(1)); await wait(60); out.cards.second = [picker(), tiles().filter(function(t){ return t.getAttribute('data-card') === out.cards.pickId; }).length]; cardPickClose(); partyFlyRender(true); await wait(40);
      click(slot(0)); await wait(60); press0(tileOf('')); click(tileOf('')); await wait(60);
      out.cards.off2 = [m0.cards || null, slotRows()[0][1], picker(), flyOn()];
      equipDevSet(''); partyTick(); partyFlyRender(true); await wait(40); out.cards.back = slotRows()[0];
    }
    // ITS XP: how far through its level, and how far it is from evolving (js/levels.js xpProgress)
    if (card) { var xs = function(){ var b = $('#squadFly .sf-xp .sb-xp u'), e = $('#squadFly .sf-evo'); return { n: txt('#squadFly .sf-xpn'), evo: e ? e.textContent : null, w: b ? b.style.width : null, soon: !!(e && e.classList.contains('soon')), hidden: !!(e && getComputedStyle(e).display === 'none') }; };
      m0.evolved = undefined; m0.level = 6; m0.xp = xpForLevel(6) + 85; partyTick(); await wait(60); out.xp = { l6: xs() };
      m0.level = 7; m0.xp = xpForLevel(7) + 100; partyTick(); await wait(60); out.xp.l7 = xs();
      m0.evolved = 'seeper'; partyTick(); await wait(60); out.xp.evolved = xs(); m0.evolved = undefined; m0.level = 5; m0.xp = xpForLevel(5); partyTick(); await wait(60); out.xp.l5 = xs(); }
    // IN GLASS (the owner, 2026-12-21): the attack choice is off the card; POWER and SPEED bars full at partyFlyStatTop; its map utility, information only; its stance four icon buttons with a word
    if (card) { partyFlyRender(true); await wait(40); var top = partyFlyStatTop(), ab = techAbilityOf(m0);
      out.gl = { moves: $$('#squadFly .sf-mv, #squadFly .sf-moves').length, moveto: $$('#squadFly [data-act=moveto]').length, top: [top.power, top.speed], pw: ($('#squadFly .sf-pwr u') || { style: {} }).style.width, pwWant: Math.round(Math.min(1, Math.round(m0.power || 0) / top.power) * 100) + '%', pwn: txt('#squadFly .sf-pw'),
        sp: ($('#squadFly .sf-spd u') || { style: {} }).style.width, spWant: Math.round(Math.min(1, Math.round((m0.moveSpeed || 0) * 1000) / top.speed) * 100) + '%', ut: txt('#squadFly .sf-utils'), ab: ab ? ab.name : null,
        st: $$('#squadFly .sf-st').map(function(b){ return b.textContent + (b.querySelector('svg.sf-sti') ? '*' : '') + (b.classList.contains('on') ? ' ON' : ''); }).join('|'), x: !!$('#squadFly .sf-x[data-act=back]'), evb: !!$('#squadFly .sf-evbtn') }; }
    // ITS ENERGY (build 2026-11-10e: the owner picked draft B, "B looks great and explains progression"; 10d's row before): the panel under its name, three hex tokens (an egg's one and two locked), a token's tray, a card in, TAKE OUT
    if (card) { var en0 = m0.energy ? m0.energy.slice() : null, el0 = m0.element, st0 = Object.assign({}, energyStock);
      var enState = function(){ return { toks: $$('#squadFly .sf-hexw').map(function(b){ return [b.querySelector('.sf-hex').className.replace('sf-hex ', ''), b.querySelector('.sf-hex-cap').textContent, b.disabled]; }), hd: txt('#squadFly .sf-en-hd small'),
        tray: $$('#squadFly .sf-entok').map(function(t){ return t.getAttribute('aria-label'); }), title: txt('#squadFly .sf-en-tt'), pills: $$('#squadFly .sf-en-unl span').map(function(p){ return p.textContent + (p.classList.contains('on') ? ' ON' : ''); }),
        under: !!($('#squadFly .sf-energy') && $('#squadFly .sf-pic') && $('#squadFly .sf-energy').nextElementSibling === $('#squadFly .sf-pic')), pic: (function(){ var p = $('#squadFly .sf-pic'); return p ? { cls: p.className, e0: p.style.getPropertyValue('--e0'), l0: p.style.getPropertyValue('--l0'), l1: p.style.getPropertyValue('--l1') } : null; })(), slots: energySlots(m0).join(), el: m0.element, stock: energyCount('ice') }; };
      if (starterPending()) starterGive(STARTER.byDefault);   /* (a new game's starter deck brings six energy at the first need of a deck: given now, so it cannot come while the cards are counted; it did once, on a busy machine, 2026-12-26) */
      energyStock = {}; energyAdd('ice', 2); m0.energy = [null]; energySetElement(m0, null); partyFlyRender(true); await wait(40); out.en = { empty: enState() };
      click($$('#squadFly .sf-hexw')[0]); await wait(40); out.en.tray = enState();
      click($('#squadFly .sf-entok[data-card="energy:ice"]')); await wait(60); out.en.put = enState();
      click($$('#squadFly .sf-hexw')[0]); await wait(40); out.en.tray2 = enState(); click($$('#squadFly .sf-entok.out')[0]); await wait(60); out.en.out = enState();
      click($$('#squadFly .sf-hexw')[1]); await wait(40); out.en.locked = enState().tray.length;
      m0.evolved = 'seeper'; energyEvolved(m0); partyFlyRender(true); await wait(40); out.en.evolved = enState();
      m0.evolved = undefined; m0.energy = en0; energySetElement(m0, el0); energyStock = st0; partyFlyRender(true); await wait(40);
      // EVOLVING BY SACRIFICE (INSTINCT's step 6, build 2026-11-17fx; js/energy.js energyEvolve). EVOLVE NOW (build 2026-11-17hi; the owner: "a highlighted creature picture, and it says evolution or evolve now"):
      // no band of tokens over the picture; the picture glows and says EVOLVE NOW once it can evolve, a tap opens CHOOSE ITS EVOLUTION (a card per form), a tap on a form gives its card up and it evolves
      var evS = function(){ var p = $('#squadFly .sf-pic'), band = $('#squadFly .sf-energy'), eb = $('#squadFly .sf-evbtn'); return { btn: !!eb && eb.classList.contains('on') && getComputedStyle(eb).display !== 'none', now: p.classList.contains('evo-now'), wait: p.classList.contains('evo-wait'), lab: txt('#squadFly .sf-evnow'), band: band ? getComputedStyle(band).display : null, solo: p.parentNode.classList.contains('solo'), toks: $$('#squadFly .sf-hexw').length,
        opts: $$('#squadFly .sf-evc-opt').map(function(o){ return o.getAttribute('data-evo') + ':' + o.querySelector('.sf-evc-nm').textContent + ':' + o.querySelector('.sf-evc-el').textContent; }), pills: $$('#squadFly .sf-en-unl span').map(function(q){ return q.textContent + (q.classList.contains('on') ? ' ON' : ''); }) }; };
      var lv0 = m0.level, xp0 = m0.xp; ENERGY.sacrifice = true; energyStock = {}; energyAdd('ice', 2); energyAdd('fire', 1); m0.energy = []; energySetElement(m0, null); m0.level = 5; m0.xp = xpForLevel(5); partyFlyRender(true); await wait(40); out.sac = { low: evS() };
      energyStock = {}; partyFlyRender(true); await wait(40); out.sac.none = evS();   // (still level 5: AT ANY LEVEL, the owner, 2026-12-20)
      energyAdd('ice', 2); energyAdd('fire', 1); partyFlyRender(true); await wait(40); out.sac.ready = evS(); out.sac.ready.evo = ($('#squadFly .sf-evo') || {}).textContent; out.sac.names = ['fire', 'ice'].map(function(e){ var d = evolutionForElement(m0, e); return d ? d.name : null; });
      click($('#squadFly .sf-evbtn')); await wait(40); out.sac.open = evS(); click($('#squadFly .sf-pic')); await wait(40); out.sac.shut = evS().opts.length;   // (EVOLVE under the picture opens it, since 2026-12-21; the picture still does)
      click($('#squadFly .sf-pic')); await wait(40); click($('#squadFly .sf-evc-x')); await wait(40); out.sac.x = evS().opts.length;
      click($('#squadFly .sf-pic')); await wait(40); click($('#squadFly .sf-evc-opt[data-evo="ice"]')); await wait(80); out.sac.done = evS(); out.sac.done.form = m0.evolved || null; out.sac.done.el = m0.element; out.sac.done.stock = [energyCount('ice'), energyCount('fire')]; out.sac.done.evo = ($('#squadFly .sf-evo') || {}).textContent; out.sac.done.pulse = $('#squadFly .sf-pic').classList.contains('pulse'); out.sac.done.lv = m0.level;
      ENERGY.sacrifice = false; m0.evolved = undefined; m0.energy = en0; energySetElement(m0, el0); energyStock = st0; m0.level = lv0; m0.xp = xp0; partyFlyRender(true); await wait(40); }
    // INDEX opens the unit's info (its attacks, jobs and stats)
    var ix = $('#squadFly [data-act=index]'); if (ix) click(ix); await wait(40); out.index = { open: !!$('#unitInfo'), title: $('#unitInfo .ui-title') ? $('#unitInfo .ui-title').textContent : null };
    var press = function(el){ el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); };
    if ($('#unitInfo')) press($('#unitInfo')); unitInfoClose(); await wait(40); out.index.back = flyOn();   // (a press on the unit info is not one away from the card: closing it brings the card back)
    // REPORTED: "when I click away, it should still have that character selected, but the card should go away"
    if ($('#squadFly .sf-name')) press($('#squadFly .sf-name')); await wait(40); out.away = { onCard: flyOn() };   // (a phone has no card)
    press(document.body); await wait(60); out.away.fly = flyOn(); out.away.sel = selectedUnits.size; out.away.lit = s0.classList.contains('sel'); out.away.corner = corner();
    for (var w = 0; w < 40 && txt('#mixTool .mt-to b') !== unitTypeLabel(m0); w++) { if (typeof mixToolRender === 'function') mixToolRender(false); await wait(25); }   // (the tool's caption is redrawn by the loop every six frames, js/game.js render, when its signature moves: in this page the loop's cadence is not reliable, and the XP step's SEEPER could stay on the caption; the loop's own call is made here until it catches up, up to a second)
    out.away.to = txt('#mixTool .mt-to b'); out.away.label = unitTypeLabel(m0);
    partyTick(); await wait(40); out.away.tick = flyOn();
    click(s0); await wait(60); out.away.letGo = [selectedUnits.size, flyOn()]; click(s0); await wait(60); out.away.again = [selectedUnits.size, flyOn(), txt('#squadFly .sf-name')];
    // ITS ✕ (◂ SQUAD & ORDERS until 2026-12-21; the owner, 2026-11-10: "a little tab ... where the player can return to the mini roster battle tactics menu without having to interact with the world or click a button they don't want to")
    var back = $('#squadFly .sf-x'); if (back) { press(back); click(back); } await wait(60);
    out.tab = { found: !!back, fly: flyOn(), sel: selectedUnits.size, lit: s0.classList.contains('sel'), corner: corner(), to: txt('#mixTool .mt-to b') };
    // a second card picked: the card is the last one tapped; two picked says so
    var s1 = slots()[1], m1 = s1._unit; click(s1); await wait(60);
    out.two = { fly: flyOn(), sel: selectedUnits.size, name: txt('#squadFly .sf-name'), label1: unitTypeLabel(m1), to: txt('#mixTool .mt-to b') };
    // letting the last tapped one go: the card goes to the other one that is picked
    click(s1); await wait(60); out.back = { fly: flyOn(), sel: selectedUnits.size, name: txt('#squadFly .sf-name'), label0: unitTypeLabel(m0) };
    // ALL lets them all go, and the card goes
    if ($('#mixTool :is(.mt-all, .mt-cmd .mt-fa.all)')) click($('#mixTool :is(.mt-all, .mt-cmd .mt-fa.all)')); await wait(60); out.all = { fly: flyOn(), sel: selectedUnits.size, on: !!$('#mixTool :is(.mt-all, .mt-cmd .mt-fa.all).on'), to: txt('#mixTool .mt-to b'), mode: squadMode };
    // DISMISS FROM SQUAD: the member holds the room it is in, the card goes, the slot is open and says CALL
    click(s0); await wait(60); var before = partyMembers().length, room = partyRoomOf(m0); if ($('#squadFly [data-act=dismiss]')) click($('#squadFly [data-act=dismiss]')); await wait(80);
    var op = slots()[0].querySelector('.sb-open');
    out.dismiss = { before: before, after: partyMembers().length, post: m0.post || null, room: room, member: partyIsMember(m0), fly: flyOn(), sel: selectedUnits.size, to: txt('#mixTool .mt-to b'), slotEmpty: slots()[0].classList.contains('empty'), open: op ? op.textContent : null, said: floatingTexts.slice(-2).map(function(t){ return t.text; }) };
    // a card that is picked and then taken out some other way (HOLD) closes the card too
    click(slots()[1]); await wait(60); out.hold = { fly0: flyOn() }; mixToolOrder('hold'); await wait(60); out.hold.fly1 = flyOn();
    // the tool is one slab: ORDERS TO, ALL, RETREAT, HOLD, COME (the tool's height is what game.html reserves for the stack above it)
    var p = $('#mixTool .mt-panel'); out.tool = { h: p ? Math.round(p.getBoundingClientRect().height) : 0, css: getComputedStyle(document.documentElement).getPropertyValue('--cn-tool').trim(), kids: p ? p.children.length : 0 };
    // a creature locked on: the picked member names who goes on the card's strip
    actors = actors.filter(function(a){ return !(!!a && !!a.isRival); }); var e = __foe(crystal.x, crystal.y, { exact: true }); e.x = player.x + 3; e.y = player.y + 1; e.state = 'wander'; e.provoked = false; e.moveSpeed = 0; e.baseMoveSpeed = 0; targetSet(e, true);
    var atkText = function(){ var e = $('#mixTool .mt-foe-atk'); return e ? e.textContent + (($('#mixTool .mt-fa.all.on')) ? '|ALL' : '') : null; };   // (the enemy card at the left, build 2026-11-11m: its ATTACK button counts who goes, ALL lit for everyone)
    selectedUnits.clear(); partyTick(); mixToolRender(true); await wait(60); out.foe0 = atkText();
    selectedUnits.add(partyOrdered()[0]); mixToolRender(true); await wait(60); out.foe1 = atkText();
    // THE EQUIP LIBRARY IN GLASS (the owner, 2026-12-21, draft B; "one of the cards, it looks like it's cut off a little bit. Just fix that"): the column (the slot, the follower, the card worn now), the card worn out of the row, a line under each card, the row three slots wide and no card in view cut by its edges, the centre card lit
    if (typeof equipDevSet === 'function') equipDevSet('all');   /* (the last check: every card to hand) */
    var gm = partyOrdered().find(function(f){ return f && !f.dead && f.isFollower; }) || followers.find(function(f){ return f && f.isFollower; }), gh = equipUsableCards().filter(function(c){ return !c.attack && !equipWhyNot(gm, c.id, 0); });
    if (gm && gh.length > 1) { equipPut(gm, 0, gh[0].id); var gpick = gh[0].id;
      var ng = document.body.classList.contains('noglass'); document.body.classList.remove('noglass');   /* (the glass look is the 3D game's: on for this check) */
      equipFollowerPick(gm, 0); await wait(120); (out.cards = out.cards || {}).gl = (function(){ var S = $('#cardPick .cp-side'), r = $('#cardPick .cp-rail'), rr = r.getBoundingClientRect(), sw = parseFloat(getComputedStyle($('#cardPick')).getPropertyValue('--sw'));
        var shown = $$('#cardPick .cp-tile').filter(function(t){ return getComputedStyle(t).display !== 'none'; }), inView = shown.filter(function(t){ var b = t.getBoundingClientRect(); return b.right > rr.left + 1 && b.left < rr.right - 1; }), c = shown.filter(function(t){ return t.classList.contains('ctr'); })[0];
        return { side: S && getComputedStyle(S).display !== 'none' ? [txt('#cardPick .cp-sslot'), txt('#cardPick .cp-snm'), txt('#cardPick .cp-schip b')].join('|') : 'none', want: ['CARD 1', _cpWho(gm), equipCard(gpick).name].join('|'), wornOut: !shown.some(function(t){ return t.classList.contains('worn'); }),
          rail: Math.round(rr.width) === Math.round(3 * sw), n: inView.length, cut: inView.filter(function(t){ var b = t.getBoundingClientRect(); return b.left < rr.left - 1 || b.right > rr.right + 1; }).map(function(t){ return t.getAttribute('data-card'); }),
          ctr: c ? c.getAttribute('data-card') : null, reps: shown.filter(function(t){ return t.getAttribute('data-card'); }).map(function(t){ return (t.querySelector('.cp-rep') || {}).textContent === 'REPLACES ' + equipCard(gpick).name; }) }; })(); document.body.classList.toggle('noglass', ng); cardPickClose(); await wait(40); }
    var flyWas = !!gm && partyFlyTapUnit(gm) && !!$('#squadFly .sf-card');   /* (a phone's size has no such card) */
    /* ITS SPECIAL ATTACK UNDER MAP UTILITIES (the owner, 2026-12-26, the empty place there circled: "Special attacks go here"): in glass the slot is in the middle column, under its map utility, CARD 1 and CARD 2 alone at the right; a tap opens its library; a card on, its name once */
    if (gm && flyWas) { var g0 = GLASS.on, n0 = document.body.classList.contains('noglass'); GLASS.on = true; document.body.classList.remove('noglass'); gm.special = null; gm.evolved = null; partyFlyTapUnit(gm); await wait(80);
      /* EVOLVE INSIDE THE PICTURE'S BOX, its border lit (the owner, 2026-12-26: "Fit this button inside of the box here and light up the box border"): only while it can */
      /* and THE PANEL ON THE SLANT (the owner, 2026-12-26, a slanted shape drawn over the picture: "These cards and make them look better"): the box is drawn by .sf-pic::before, leaning as the card does; so a point is inside it when it is between its two sides at that point's height */
      var evSee = function(st){ _sfEls.pic.parentNode.classList.add('solo'); _sfPicEvolve(_sfEls, st); var p = $('#squadFly .sf-pic'), b = $('#squadFly .sf-evbtn'), t = $('#squadFly .sf-thumb'), P = p.getBoundingClientRect(), B = b.getBoundingClientRect(), T = t.getBoundingClientRect(), C = $('#squadFly .sf-card').getBoundingClientRect(), pb = getComputedStyle(p, '::before');
        var lean = function(m){ return m === 'none' ? 0 : new DOMMatrixReadOnly(m).c; }, k = lean(pb.transform), sx = function(x, y, R){ return x + k * (y - (R.top + R.height / 2)); };   /* (where a side at x runs to at height y) */
        var bw = b.offsetWidth, bm = (B.left + B.right) / 2, side = function(y){ var q = k * (y - (B.top + B.height / 2)); return [bm - bw / 2 + q - sx(P.left, y, P), sx(P.right, y, P) - (bm + bw / 2 + q)]; }, gaps = side(B.top).concat(side(B.bottom)).map(function(v){ return Math.round(v); });
        var g = t.getContext('2d').getImageData(0, 0, t.width, t.height).data, low = 0, hi = t.height, any = 0; for (var y = 0; y < t.height; y++) for (var x = 0; x < t.width; x++) if (g[(y * t.width + x) * 4 + 3] > 200) { any++; if (y > low) low = y; if (y < hi) hi = y; }   /* (the creature itself: what is drawn solid) */
        return { shown: B.width > 0, inBox: gaps.every(function(v){ return v >= 0; }) && B.top >= P.top && B.bottom <= P.bottom, gaps: gaps, half: B.top > P.top + P.height / 2, over: any ? Math.round(T.top + low / t.height * T.height - B.top) : 0, creature: Math.round(T.height), lit: pb.boxShadow.indexOf('rgb(255, 231, 51) 0px 0px 0px 2.5px') >= 0, h: Math.round(B.height), box: Math.round(P.height),
          lean: k, cardLean: lean(getComputedStyle($('#squadFly .sf-card'), '::before').transform), edge: [P.top - C.top, (innerWidth >= 1020 ? C.bottom : $('#squadFly .sf-body').getBoundingClientRect().top + 8) - P.bottom].map(Math.round),   /* (upright: down to its stance, which is under it there) */
          left: Math.round(sx(P.left, P.top, P) - sx(C.left, P.top, C)), lv: txt('#squadFly .sf-plv'), gem: !!$('#squadFly .sf-pgem svg'),
          name: (function(){ var n = $('#squadFly .sf-name'); return { cut: n.scrollWidth > n.clientWidth + 1, says: n.textContent, long: (function(){ var t0 = n.textContent; n.textContent = 'ELECTRIC TECHNICIAN'; _sfNameFit(_sfEls); var o = [n.scrollWidth - n.clientWidth, parseFloat(getComputedStyle(n).fontSize)]; n.textContent = t0; _sfNameFit(_sfEls); return o; })(), clear: Math.round(n.getBoundingClientRect().left + parseFloat(getComputedStyle(n).paddingLeft) - sx(P.right, n.getBoundingClientRect().top, P)) }; })() }; };
      out.ev = { now: evSee('now'), not: evSee(null) }; gm.element = 'fire'; gm.role = 'sniper'; gm.evolved = 'embercowl'; partyFlyTapUnit(gm); await wait(80);
      var spSee = function(){ var b = $('#squadFly .sf-slot.sp'), u = $('#squadFly .sf-ut'), c = $('#squadFly .sf-cards .sf-slot'), k = $('#squadFly .sf-card'); if (!b || !u || !c || !k) return { none: [!!b, !!u, !!c, !!k, flyOn()].join() }; var R = [b, u, c, k].map(function(e){ return e.getBoundingClientRect(); });
        return { under: R[0].top >= R[1].bottom, room: Math.round(R[0].top - R[1].bottom), sameCol: Math.abs(b.offsetWidth - u.offsetWidth) <= 3, step: Math.round((R[1].left + R[1].right - R[0].left - R[0].right) / 2), inCard: R[0].bottom <= R[3].bottom && R[0].right <= R[3].right, h: Math.round(R[0].height), right: $$('#squadFly .sf-cards .sf-slot').map(function(e){ return e.getAttribute('data-slot'); }).join(), n: $$('#squadFly .sf-slot.sp').length, says: [b.querySelector('.sf-sk').textContent, b.querySelector('.sf-sv').textContent].join('|') }; };
      out.sp = { empty: spSee() }; click($('#squadFly .sf-slot.sp')); await wait(80); out.sp.open = !!$('#cardPick.open'); var st1 = $$('#cardPick .cp-tile').find(function(t){ return t.getAttribute('data-card'); }); out.sp.id = st1 && st1.getAttribute('data-card'); if (st1) { press0(st1); click(st1); } await wait(80); out.sp.on = gm.special; out.sp.name = out.sp.id && equipCard(out.sp.id).name; out.sp.worn = spSee();
      GLASS.on = false; partyFlyRender(true); await wait(40); out.sp.old = $$('#squadFly .sf-cards .sf-slot').map(function(e){ return e.getAttribute('data-slot'); }).join(); GLASS.on = g0; document.body.classList.toggle('noglass', n0); }
  } catch (e) { out.err = String(e && e.stack || e); }
  var pre = document.createElement('pre'); pre.id = '__sf'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2000); });</script></body>`;
function measure(w, h) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=20000', '--dump-dom', require('./domstub.js').testPage('file://' + file)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 100000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e && e.stdout) || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__sf">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(elementsFound()); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;');   // (the page boots the facility: the start returns early; only the tutorial's blackout is lifted)
    run(`globalThis.__cell = (room, k) => { const cs = partyRoomCells(room); return cs[Math.floor(cs.length * (k === undefined ? 0.5 : k))]; };
        globalThis.__fresh = (n) => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); squadMode = 'all'; floatingTexts.length = 0; _sfLast = null; _sfAway = false; player.x = player.targetX = player.visualX = __cell('lab_hallway')[0]; player.y = player.targetY = player.visualY = __cell('lab_hallway')[1];
            for (let i = 0; i < n; i++) { spawnFollowerAtCrystal(['electric', 'core', 'fire', 'ice', 'toxic', 'flux'][i % 6]); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; f.health = f.maxHealth = 1e7; f.currentWill = 1e5; f.x = player.x + 0.5 + i * 0.2; f.y = player.y + 0.5; } partyTick(); return followers.slice(); };`);

    group('THE CORNERS LAYOUT (js/party.js hudCorners)');
    check('a tablet or a desktop in the facility has it (701 px and wider); a phone and the website\'s background have not', () => {
        const r = J(`(function(){ const o = {}; innerWidth = 1100; o.wide = hudCorners(); innerWidth = 701; o.edge = hudCorners(); innerWidth = 700; o.phone = hudCorners(); innerWidth = 1100; const keep = attractOn; attractOn = () => true; o.away = hudCorners(); attractOn = keep; return o; })()`);
        same(r.wide, true, 'a wide screen'); same(r.edge, true, '701 px'); same(r.phone, false, '700 px'); same(r.away, false, 'the website\'s background');
        ok(/document\.body\.classList\.toggle\("corners", hudCorners\(\)\)/.test(rd('js/party.js')), 'the body class is not set by the bar\'s render'); ok(/body\.corners #squadBar/.test(rd('game.html')) && /body\.corners #mixTool/.test(rd('game.html')), 'game.html has no corners rules');
    });

    group('THE ORDERS: ALL, or the member picked (js/mixtool.js)');
    check('the corners layout\'s tool has ORDERS TO and one ALL button (lit while nobody is picked), RETREAT, HOLD and COME, and no WHO row or element chips; a phone keeps the WHO row', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; innerWidth = 1100; o.html = mixToolHTML(); o.who0 = mixToolWho(); selectedUnits.add(fs[1]); o.one = [mixToolWho(), /mt-fa all on/.test(mixToolHTML()), mixToolTarget()]; selectedUnits.add(fs[2]); o.two = mixToolWho(); selectedUnits.clear();
            innerWidth = 500; crystalMenuOpen = true; o.phone = mixToolHTML(); crystalMenuOpen = false; innerWidth = 1100; return o; })()`);
        ok(/class="mt-to"><span>ORDERS TO<\/span><b>3 FOLLOWING<\/b>/.test(r.html), 'the caption: ' + r.html.slice(0, 200)); same((r.html.match(/data-scope="/g) || []).length, 1, 'scope buttons'); ok(/class="mt-fa all on" data-scope="all"/.test(r.html), 'ALL is lit (the command card\'s ALL card, build 2026-11-12l)'); ok(!/mt-who|mt-chip/.test(r.html), 'the WHO row is still there');
        ok(!/data-act="retreat"/.test(r.html) && /data-order="hold"/.test(r.html) && /data-order="follow"/.test(r.html) && /data-act="roster"/.test(r.html), 'the controls: HOLD, COME and the ROSTER face, no RETREAT with no creature near (build 2026-11-12l: "Retreat can go away in calm mode")'); same(r.who0, '3 FOLLOWING', 'the caption with nobody picked');
        same(r.one[0], r.one[0].toUpperCase(), 'the member\'s name'); ok(/ICE|CORE|ELECTRIC|FIRE|TOXIC|FLUX/.test(r.one[0]) && !/FOLLOWING/.test(r.one[0]), 'a picked member is named: ' + r.one[0]); same(r.one[1], false, 'ALL is lit with a member picked'); same(r.one[2], 'SELECTED 1', 'the enemy card\'s strip'); same(r.two, '2 SELECTED', 'two picked');
        same((r.phone.match(/data-scope="/g) || []).length, 7, 'a phone keeps ALL and the six elements'); ok(/mt-who/.test(r.phone) && !/mt-all/.test(r.phone), 'a phone\'s WHO row');
    });
    check('ALL lets go of whoever is picked and puts the orders back on the whole squad (an element left set by a phone is not heard); the orders of a picked member reach that member alone', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; innerWidth = 1100; squadMode = 'selected'; player.selectedElement = fs[0].element; o.pool0 = getCommandPool().length; selectedUnits.add(fs[1]); o.pool1 = getCommandPool().map(f => f === fs[1]).join(); mixToolScope('all'); o.after = [selectedUnits.size, squadMode, getCommandPool().length];
            selectedUnits.add(fs[2]); mixToolOrder('hold'); o.hold = [!!fs[2].post, !!fs[0].post, !!fs[1].post]; return o; })()`);
        same(r.pool0, 3, 'an element left set narrowed the orders in the corners layout'); same(r.pool1, 'true', 'the picked member alone'); same(r.after.join(), '0,all,3', 'ALL'); same(r.hold.join(), 'true,false,false', 'HOLD reached the picked member only');
    });

    group('THE MEMBER\'S CARD (js/squadfly.js)');
    check('the card is for the last member tapped that is still picked, else the first that is picked; nobody picked, a follower holding a room, and a phone have none', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; innerWidth = 1100; o.none = partyFlySubject() === null; selectedUnits.add(fs[0]); o.one = partyFlySubject() === fs[0]; selectedUnits.add(fs[2]); _sfLast = fs[2]; o.last = partyFlySubject() === fs[2]; selectedUnits.delete(fs[2]); o.fallback = partyFlySubject() === fs[0];
            selectedUnits.clear(); fs[1].post = 'arena'; selectedUnits.add(fs[1]); o.held = partyFlySubject() === null; fs[1].post = null; selectedUnits.clear(); selectedUnits.add(fs[0]); innerWidth = 500; o.phone = partyFlySubject() === null; innerWidth = 1100; return o; })()`);
        for (const k of ['none', 'one', 'last', 'fallback', 'held', 'phone']) same(r[k], true, k);
    });
    check('a press away puts the card away and the member stays picked; the next member tapped on the stack opens theirs, a tap on a picked one lets it go and leaves the card away, and with nobody picked the next pick opens it', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}, tap = f => { const ev = { target: { closest: s => s === '.sb-slot' ? { _unit: f, _call: null } : null } }; partyBarClick(ev); if (_sbPeek === f) partyBarClick(ev); };   /* (the first tap lights, the second opens: build 2026-11-13j) */ innerWidth = 1100;
            tap(fs[0]); o.open = [partyFlySubject() === fs[0], _sfAway]; _sfAway = true; o.away = [partyFlySubject() === null, selectedUnits.has(fs[0])]; partyTick(); o.kept = _sfAway;
            tap(fs[1]); o.next = [partyFlySubject() === fs[1], _sfAway, selectedUnits.size]; _sfAway = true; tap(fs[1]); o.letGo = [selectedUnits.has(fs[1]), _sfAway, partyFlySubject() === null];
            selectedUnits.clear(); partyTick(); o.reset = _sfAway; return o; })()`);
        same(r.open.join(), 'true,false', 'the card of the member tapped'); same(r.away.join(), 'true,true', 'put away: no card, the member still picked'); same(r.kept, true, 'the next tick brought the card back');
        same(r.next.join(), 'true,false,2', 'the next member tapped opens theirs'); same(r.letGo.join(), 'false,true,true', 'a tap on a picked member lets it go and the card stays away'); same(r.reset, false, 'nobody picked: the next pick opens it');
        const t = rd('js/squadfly.js'); ok(/addEventListener\("pointerdown", partyFlyPressAway, true\)/.test(t), 'the press away is not heard'); ok(/closest\("\.sf-card"\)/.test(t) && /closest\("#squadBar"\)/.test(t) && /closest\("#unitInfo"\)/.test(t), 'a press on the card, the stack or the unit info counts as away');
    });
    check('THE FOLLOWER\'S CLOSE-UP (the owner, 2026-11-23): a tap on one of the squad in the world picks it alone and opens its card; MOVE TO arms the next tap on the floor, which sends it there to hold; a press away while MOVE TO waits keeps the card', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; innerWidth = 1100; selectedUnits.add(fs[1]);
            o.tap = [partyFlyTapUnit(fs[0]), partyFlySubject() === fs[0], selectedUnits.size, _sfAway];
            o.stranger = partyFlyTapUnit({ dead: false });
            _sfMoveTo = fs[0]; o.armed = partyFlyMoveArmed(); partyFlyPressAway({ target: { closest: () => null } }); o.kept = _sfAway === false;
            const tile = { x: 3, y: 4, type: 'floor' }; o.moved = partyFlyMoveTap(tile); o.job = fs[0].job && fs[0].job.type === 'move' && fs[0].job.target === tile; o.stance = fs[0].stance; o.after = partyFlyMoveArmed();
            selectedUnits.clear(); return o; })()`);
        same(r.tap.join(), 'true,true,1,false', 'the tap: taken, its card, it alone picked, the card open'); same(r.stranger, false, 'one not of the squad');
        same(r.armed, true, 'MOVE TO armed'); same(r.kept, true, 'a press away while it waits keeps the card'); same(r.moved, true, 'the floor tapped'); same(r.job, true, 'it walks to that tile'); same(r.stance, 'hold', 'and holds it'); same(r.after, false, 'MOVE TO done');
        const t = rd('js/input.js'), v = rd('js/view3d.js'); ok(/partyFlyTapUnit\(_ff\)/.test(t) && /cardBattleOn\(\)\) && typeof partyFlyTapUnit/.test(t), 'the world tap: only with card battles off'); ok(/partyFlyMoveTap\(_mt\)/.test(t), 'MOVE TO\'s spot');
        ok(/function view3dFocusCam/.test(v) && /partyFlySubject\(\)/.test(v), 'the camera holds on the card\'s member (js/view3d.js)'); ok(/right: 0\.\d+, up: 0\.\d+/.test(v) && /function focusAim/.test(rd('view3d/gameview.js')), 'it stands the member up and to the right of the middle, clear of the card');
        const sq = rd('js/squadfly.js'); ok(/class=\"sf-stance\"/.test(sq) && /data-act", "stance"/.test(sq) && /ccApplyPlayStyle\(\[f\]/.test(sq), 'its STANCE row: the roster\'s play styles, set on the member'); ok(/get focusCam\(\)/.test(rd('view3d/gamemap.js')) && /GM\.focusCam/.test(rd('view3d/gameview.js')), 'the view reads it');
    });
    check('THE CLOSE-UP SEEN (the owner, 2026-11-27): its card\'s ground half see-through while the camera holds (body.sf-focus); what stands between the member and the camera see-through, as in a battle, found again in each room; a mesh whose points were let go is tested by its box, never a throw', () => {
        const v = rd('view3d/gameview.js'), m = rd('view3d/gamemap.js'), w = rd('js/view3d.js'), h = rd('game.html');
        ok(/document\.body\.classList\.toggle\("sf-focus", on\)/.test(w), 'js/view3d.js marks the close-up'); ok(/body\.sf-focus #squadFly \.sf-card::before \{ background: linear-gradient\(180deg, rgba\(10,16,34,0\.18\)/.test(h), 'the card\'s ground half see-through');
        ok(/get focusSeen\(\) \{ const f = typeof view3dFocusCam === "function"/.test(m) && /roomOf\(x, y\)/.test(m), 'the member reaches the view');
        ok(/const list = battling\(\) \? GM\.battleFighters : holding\(\) \? \[\] : GM\.focusSeen;/.test(v) && /if \(r !== seeRoom\) \{ seeRoom = r; seeList = null; \}/.test(v), 'kept in sight, found again by room');
        ok(/if \(!seeList\) seeFind\(\); seeKeep\(\);/.test(v) && /function seeKeep\(\)/.test(v), 'freed points by their box');
    });
    check('the card\'s code: INDEX opens the unit info, DISMISS is the roster\'s REMOVE (the member holds the room it is in); it follows the card it is for and is hidden with the bar', () => {
        const t = rd('js/squadfly.js'); ok(/unitInfoOpen\(f\)/.test(t) && /partyRemove\(\[f\]\)/.test(t), 'the buttons'); ok(/data-act="index"/.test(t) && /data-act="dismiss"/.test(t), 'the markup'); ok(/getBoundingClientRect\(\)/.test(t) && /_sfCorner\(true\)/.test(t) && /_sfCorner\(false\)/.test(t), 'it is not placed in the squad\'s corner, or the corner does not give way to it and come back');
        ok(/body\.corners\.flyOpen #squadBar, body\.corners\.flyOpen #mixTool \.mt-main, body\.corners\.flyOpen #topToggles \{ visibility: hidden; \}/.test(rd('game.html')), 'game.html does not hide the stack and the orders while the card is open (visibility, so they keep their places)');
        ok(/body\.placing #squadFly, body\.ccOpen #squadFly, body\.panel-open #squadFly/.test(rd('game.html')), 'it stays up over the Command Center'); ok(/<div id="squadFly"/.test(rd('game.html')) && /js\/squadfly\.js/.test(rd('game.html')), 'game.html');
        ok(/typeof partyFlyRender === "function"\) partyFlyRender\(\)/.test(rd('js/party.js')), 'the bar does not render it');
    });

    group('THE CARD (real browser)');
    for (const [w, h] of [[1180, 820], [820, 1180], [500, 800]]) {
        const r = measure(w, h);
        if (r === null) { console.log('  (no Chromium here: skipped)'); break; }
        check(w + 'x' + h + ': the instrument ran', () => { ok(r, 'the probe produced nothing'); same(r.err, undefined, 'the probe threw'); });
        if (!r || r.err) continue;
        const wide = w > 700;
        if (!wide) {
            check(w + ': a phone has no corners and no card: the bar and the tool are as they were (the WHO row, no ALL button), a tap on a card picks it and nothing opens beside it', () => {
                same(r.corners, false, 'hudCorners'); same(r.start.body, false, 'the corners class'); same(r.start.chips > 0, true, 'the WHO row'); same(r.start.all, false, 'an ALL button on a phone'); same(r.pick.fly, false, 'a card on a phone'); same(r.pick.sel, 1, 'the tap did not pick the member');
            });
            continue;
        }
        check(w + ': at the start nobody is picked: ALL is lit, the tool says how many follow, there is one scope button, no card; the body has the corners class', () => {
            same(r.corners, true, 'hudCorners'); same(r.start.body, true, 'the corners class'); same(r.start.fly, false, 'a card with nobody picked'); same(r.start.all, true, 'ALL is not lit'); same(r.start.to, '3 FOLLOWING', 'the caption'); same(r.start.who, 'all', 'the scope buttons'); same(r.start.chips, 0, 'element chips');
        });
        check(w + ': a tap on a card picks that member (the tool names them, ALL goes dark, the enemy strip says SELECTED) and their card opens in the squad\'s corner: picture, name, element · level · role, state / role / style / SQUAD, health, INDEX and DISMISS FROM SQUAD; the stack and the tool\'s orders give way to it (the enemy card does not), it stands where they stood (its left at the stack\'s, its foot on the tool\'s), clear of the dock, its tab ◂ SQUAD & ORDERS on top of it', () => {
            same(r.pick.fly, true, 'no card'); same(r.pick.sel, 1, 'picked'); same(r.pick.all, false, 'ALL is lit'); same(r.pick.to, r.pick.label, 'the tool names the member'); same(r.pick.name, r.pick.label, 'the card\'s name'); ok(/LV 7/.test(r.pick.sub) && / · /.test(r.pick.sub), 'sub ' + r.pick.sub);
            same(r.pick.tags, '', 'tags (off the card in glass: the owner, 2026-12-21)'); same(r.pick.plv, 'LV 7', 'its level at the picture\'s top'); ok(r.pick.pkind && r.pick.pkind.split('\n').pop() === r.pick.elLabel, 'its kind and element at the picture\'s top: ' + JSON.stringify(r.pick.pkind)); ok(/^\d+ \/ \d+$/.test(r.pick.hpn), 'health ' + r.pick.hpn); same(r.pick.thumb, true, 'a picture'); ok(/^#/.test(r.pick.col) || /rgb/.test(r.pick.col), 'colour ' + r.pick.col);
            same(r.pick.btns.join('|'), 'DISMISS|INDEX \u25b8', 'buttons (MOVE TO off and DISMISS one small button by INDEX since 2026-12-21)');
            // IN THE SQUAD'S CORNER (build 2026-11-10c; the owner: "hides the mini roster and the battle tactics menu, and puts the creature information over that, so it doesn't invade on the world view"; it stood beside the stack before)
            same(r.corner.now, 'hidden,hidden,true', 'the stack and the tool\'s orders (visibility, and the body\'s flyOpen) while the card is open'); if (r.corner.roster !== null) same(r.corner.roster, 'hidden', 'the command card\'s ROSTER shows over the member\'s card (build 2026-11-12l)'); same(r.corner.foe, 'hidden', 'the enemy card\'s place did not give way too (build 2026-11-12g, the owner: "Keep it down low at the bottom of the screen")');
            ok(Math.abs(r.pick.fr[0] - r.pick.tr[0]) <= 2, 'the card ' + r.pick.fr + ' is not at the orders\' left ' + r.pick.tr + ' (the squad a strip right of them since build 2026-11-12g)'); ok(r.pick.fr[3] <= r.pick.tr[3] + 1 && r.pick.fr[3] >= r.pick.tr[3] - 12, 'the card\'s foot ' + r.pick.fr[3] + ' is not on the tool\'s ' + r.pick.tr[3] + ' (8 px clear of the dock at most)');
            const over = (a, b) => !!a && !!b && a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
            ok(r.pick.fr[0] >= 0 && r.pick.fr[2] <= w && r.pick.fr[3] <= h && !over(r.pick.fr, r.corner.dock), 'the card is off the screen or over the dock: ' + r.pick.fr + ' / ' + r.corner.dock);
            ok(r.corner.tab && r.corner.tab[1] >= 0 && r.corner.tab[1] < r.pick.fr[1] && r.corner.tab[3] > r.pick.fr[1] && r.corner.tab[2] >= r.pick.fr[2] - 40 && r.corner.tab[2] <= w, 'its \u2715 ' + r.corner.tab + ' is not at the card\'s top right corner ' + r.pick.fr); same(r.corner.tabText, '\u2715', 'its \u2715 (the owner, 2026-12-21: "An \u2715 in the corner")');
        });
        check(w + ': the card has an XP row (a bar as long as the level is done, and the numbers) and says how far the member is from evolving: the levels and the XP to go, in the last level before it evolves lit; an evolved member says EVOLVED', () => {
            if (!wide) return; ok(r.xp, 'no xp probe');
            same(r.xp.l6.n, '85 / 127', 'level 6'); same(r.xp.l6.w, Math.round(85 / 127 * 100) + '%', 'the bar'); same(r.xp.l6.evo, 'EVOLVES AT LV 8 · 2 LEVELS · 211 XP TO GO', 'the evolution line'); same(r.xp.l6.soon, false, 'not yet in the last level');
            same(r.xp.l7.n, '100 / 169', 'level 7'); same(r.xp.l7.evo, 'EVOLVES AT LV 8 · 1 LEVEL · 69 XP TO GO', 'one level'); same(r.xp.l7.soon, true, 'lit in the last level before it evolves');
            same(r.xp.evolved.evo, 'EVOLVED', 'an evolved member'); same(r.xp.l5.n, '0 / 91', 'a recruit'); same(r.xp.l5.w, '0%', 'an empty bar'); same(r.xp.l5.evo, 'EVOLVES AT LV 8 · 3 LEVELS · 387 XP TO GO', 'three levels');
        });
        check(w + ': the card has the member\'s two equip card slots, CARD 1 and CARD 2: with no cards in the hand they say so and take no tap; with cards to hand a tap opens THE LIBRARY (since 2026-12-21, the owner: "a new screen that has a library of possible choices"), the card picker, over the game: EMPTY and every card that fits, each in full; a tap wears one (the row names it with its rarity chip, the library shuts, the card stays open, the member stays picked); the other slot leaves out the same card; EMPTY takes it off', () => {
            if (!wide) return; ok(r.cards, 'no cards probe'); if (!r.cards) return;
            same(JSON.stringify(r.cards.off), JSON.stringify([['CARD 1', 'NO CARDS IN YOUR HAND', true, false], ['CARD 2', 'NO CARDS IN YOUR HAND', true, false]]), 'the rows with nothing in the hand'); same(r.cards.offTap, false, 'a tap on the empty-hand row opened the library');
            ok(r.cards.hand > 1, 'the test cards are not to hand: ' + r.cards.hand); same(JSON.stringify(r.cards.rows), JSON.stringify([['CARD 1', 'EMPTY', false, false], ['CARD 2', 'EMPTY', false, false]]), 'the rows with the cards to hand');
            same(r.cards.open, true, 'the library did not open'); ok(/^CARD 1 · /.test(r.cards.title), 'its title: ' + r.cards.title); same(r.cards.flyUnder, true, 'the card under it went away'); ok(r.cards.fits > 0 && r.cards.fits < r.cards.hand, 'the test needs a hand with cards that fit and cards that do not: ' + r.cards.fits + ' / ' + r.cards.hand); same(r.cards.list.length, r.cards.fits + 1, 'EMPTY and the cards in the hand that fit (since build 2026-11-07pp no other is shown)'); same(JSON.stringify(r.cards.list[0].slice(0, 2)), JSON.stringify(['EMPTY', true]), 'EMPTY first, and off while nothing is worn');
            ok(r.cards.fx.length > 1 && r.cards.fx.every(Boolean), 'a card in the list without its short text under its name: ' + JSON.stringify(r.cards.fx));   // (the owner, 2026-11-07: "see information about the cards when I'm equipping them", then "use shortened text")
            ok(r.cards.roster.opts.length > 1 && r.cards.roster.opts.every(Boolean), 'a card in the roster\'s card picker that does not fit, or without its card (art, name, its short text): ' + JSON.stringify(r.cards.roster.opts)); ok(/^CARD 1 · /.test(r.cards.roster.title), 'CARD 1 did not open the card picker: ' + r.cards.roster.title); ok(r.cards.roster.worn && r.cards.roster.worn === r.cards.roster.wornText, 'the card worn: its short text is not under its slot in the roster: ' + JSON.stringify(r.cards.roster));
            const fit = r.cards.list.find(o => o[0] === r.cards.pick), unfit = r.cards.list.filter(o => o[1] && o[0] !== 'EMPTY');
            ok(r.cards.pick && fit && !fit[1] && fit[3], 'no card that fits the member is offered with its chip (the first that fits: ' + r.cards.pick + '): ' + JSON.stringify(fit)); same(unfit.length, 0, 'a card in the list is off (a card that does not fit is shown): ' + JSON.stringify(unfit.slice(0, 3)));
            ok(r.cards.worn[0] && r.cards.pickId && r.cards.worn[0][0] === r.cards.pickId, 'the tap did not wear it: ' + JSON.stringify(r.cards.worn[0]) + ' / ' + r.cards.pickId); same(r.cards.worn[1], false, 'the library stayed open'); same(JSON.stringify(r.cards.worn[2]), JSON.stringify(['CARD 1', r.cards.pick, false, true]), 'the row does not name the worn card with its chip'); same(r.cards.worn[3], true, 'the card closed'); same(r.cards.worn[4], true, 'the member was let go');
            { const g = r.cards.gl; ok(g, 'the glass library was not opened: ' + (r.err || '')); same(g.side, g.want, 'the glass library\'s column (the slot, the follower, the card worn now)'); same(g.wornOut, true, 'the card worn is still in the row'); same(g.rail, true, 'the row is not three slots wide');
              if (w >= 820) { ok(g.n >= 2, 'cards in view: ' + g.n); same(g.cut.join(), '', 'a card cut by the row\'s edge'); } ok(g.ctr, 'the centre card lit is not the first card: ' + JSON.stringify(g.ctr)); ok(g.reps.length && g.reps.every(Boolean), 'a card without its REPLACES line: ' + JSON.stringify(g.reps)); }
            same(r.cards.second[0], true, 'CARD 2 did not open the library'); same(r.cards.second[1], 0, 'CARD 2 offers the card CARD 1 wears');
            ok(!(r.cards.off2[0] && r.cards.off2[0][0]), 'EMPTY did not take the card off: ' + JSON.stringify(r.cards.off2[0])); same(r.cards.off2[1], 'EMPTY', 'the row after EMPTY'); same(r.cards.off2[2], false, 'the library after EMPTY'); same(r.cards.off2[3], true, 'the card after EMPTY');
            same(JSON.stringify(r.cards.back), JSON.stringify(['CARD 1', 'NO CARDS IN YOUR HAND', true, false]), 'the row with the hand empty again');
            same(JSON.stringify(r.cards.tab), JSON.stringify({ pic: r.cards.tab.pic, kind: r.cards.tabWant.kind, fx: r.cards.tabWant.fx, empty: false }), 'the worn card\'s tab: its kind and its words (the owner, 2026-12-21: "Picture + name + text")'); ok(r.cards.tab.pic === true || r.cards.tab.pic === '\u25c6', 'its picture: ' + r.cards.tab.pic);
            same(JSON.stringify(r.cards.tab2), JSON.stringify({ pic: '+', kind: '', fx: 'TAP TO PUT A CARD ON', empty: true }), 'an empty slot: a blank tab of the same size');
        });
        check(w + ': IN GLASS (the owner, 2026-12-21): no attack choice and no MOVE TO on the card; POWER and SPEED bars, full at the best in the game at the level cap; its map utility (information only) or NO MAP UTILITY YET; its stance four buttons, an icon over each word, the one it has lit; its \u2715 closes it', () => {
            ok(r.gl, 'no glass probe'); if (!r.gl) return;
            same(r.gl.moves, 0, 'the attack choice'); same(r.gl.moveto, 0, 'MOVE TO'); same(r.gl.pw, r.gl.pwWant, 'the POWER bar (top ' + r.gl.top + ')'); same(r.gl.sp, r.gl.spWant, 'the SPEED bar'); ok(/^\d+$/.test(r.gl.pwn), 'its POWER: ' + r.gl.pwn);
            ok(r.gl.ab ? r.gl.ut.indexOf(r.gl.ab) >= 0 : /NO MAP UTILITY YET/.test(r.gl.ut), 'its map utility: ' + r.gl.ut + ' / ' + r.gl.ab); ok(!/FAULTLINE/.test(r.gl.ut), 'FAULTLINE is no map utility');
            same(r.gl.st, 'CAUTIOUS*|BALANCED* ON|RECKLESS*|TANK*', 'the stance buttons, an icon each'); same(r.gl.x, true, 'its \u2715'); same(r.gl.evb, true, 'EVOLVE under the picture');
        });
        check(w + ': EVOLVE inside the picture\'s box, along its foot, the creature above it, and the box\'s border lit gold (the owner, 2026-12-26: "Fit this button inside of the box here and light up the box border"); neither while it cannot evolve', () => {
            if (!wide) return; ok(r.ev, 'no probe of it'); const n = r.ev.now; same(n.shown, true, 'the button'); ok(n.inBox, 'the button is not inside the box: ' + n.gaps.join()); same(n.half, true, 'in its lower half'); ok(n.over <= 4, 'the creature runs ' + n.over + ' px under the button'); ok(n.creature >= 160, 'the creature is ' + n.creature + ' px'); ok(n.h >= 38, 'the button is ' + n.h + ' px tall'); same(n.lit, true, 'the border');
            same(r.ev.not.shown, false, 'the button while it cannot'); same(r.ev.not.lit, false, 'the border while it cannot'); same(r.ev.not.box, n.box, 'the box\'s height');
        });
        check(w + ': ITS PICTURE A SLANTED PANEL in glass (the owner, 2026-12-26, a slanted shape drawn over it: "These cards and make them look better"): on the card\'s own slant, by its left edge, the height of the card; its level and its element\'s gem on it; its name whole and clear of it', () => {
            if (!wide) return; const n = r.ev.now; ok(Math.abs(n.lean) > 0.1, 'the panel stands straight: ' + n.lean); ok(Math.abs(n.lean - n.cardLean) < 0.001, 'the panel leans ' + n.lean + ', the card ' + n.cardLean); ok(n.edge.every(v => v >= 0 && v <= 12), 'above and under it: ' + n.edge.join()); ok(n.left >= 0 && n.left <= 16, 'its side is ' + n.left + ' px from the card\'s'); ok(/^LV \d+$/.test(n.lv), 'its level: ' + n.lv); same(n.gem, true, 'its element\'s gem');
            same(n.name.cut, false, 'its name cut (' + n.name.says + ')'); ok(n.name.long[0] <= 1 && n.name.long[1] >= 13, 'the longest name (over by, its size): ' + n.name.long.join()); ok(n.name.clear >= 4, 'its name is ' + n.name.clear + ' px from the panel');
        });
        check(w + ': ITS SPECIAL ATTACK under MAP UTILITIES in glass (the owner, 2026-12-26: "Special attacks go here"): as wide as its map utility, inside the card, CARD 1 and CARD 2 alone at the right; a tap opens its library, a card tapped goes on, named once; the old look keeps it under CARD 2', () => {
            if (!wide) return; ok(r.sp, 'no probe of it'); const at = (s, k) => { ok(!s.none, k + ': not all there: ' + s.none); same(s.n, 1, k + ': slots'); same(s.under, true, k + ': under its map utility'); ok(s.room <= 16, k + ': ' + s.room + ' px under it'); same(s.sameCol, true, k + ': as wide'); ok(s.step >= 0 && s.step <= 16, k + ': a step of ' + s.step + ' px along the slant'); same(s.inCard, true, k + ': inside the card'); same(s.right, '0,1', k + ': the right column'); ok(s.h >= 44, k + ': ' + s.h + ' px tall'); };
            at(r.sp.empty, 'empty'); same(r.sp.empty.says, 'SPECIAL ATTACK|EMPTY', 'the empty slot'); same(r.sp.open, true, 'its library'); ok(r.sp.id && r.sp.on === r.sp.id, 'the card did not go on: ' + r.sp.id + ' / ' + r.sp.on); at(r.sp.worn, 'worn'); same(r.sp.worn.says, 'SPECIAL ATTACK|' + r.sp.name, 'the slot with a card on'); same(r.sp.old, '0,1,sp', 'the old look');
        });
        check(w + ': ITS ENERGY (build 2026-11-10e, the owner\'s draft B): a bright panel over its picture (build 2026-11-12g: the owner, "the energy slots should be above the followers picture"); an egg\'s three hex tokens, its one slot (ELEMENT) and two locked (AT LV 8); a tap opens the token\'s tray (the cards you hold, with how many); a card in from your stock (the egg is that element), TAKE OUT back; an evolved one\'s three, its 2ND ATTACK and ULTIMATE locked', () => {
            same(r.en.empty.under, true, 'the panel is not over its picture'); same(r.en.empty.pic && String(r.en.empty.pic.l1).replace(/ /g, ''), 'rgba(42,51,80,0.9)', 'an egg\'s second line (a locked slot) is not dark'); same(r.en.empty.pic && r.en.empty.pic.e0, 'transparent', 'an empty slot\'s glow'); same(JSON.stringify(r.en.empty.toks), JSON.stringify([['empty', 'ELEMENT', false], ['locked', 'AT LV 8', true], ['locked', 'AT LV 8', true]]), 'an egg\'s tokens'); same(r.en.empty.hd, '1 SLOT · 2 MORE AT LV 8', 'its count');
            same(r.en.empty.pills.join('|'), 'NEUTRAL · PUT ONE IN', 'what its cards do'); same(r.en.tray.title, 'ENERGY 1 · TAP ONE TO SLOT IT · YOU HOLD 2', 'the tray\'s line'); same(r.en.tray.tray.join('|'), 'ICE ENERGY ×2 · ELEMENT', 'the tray');
            same([r.en.put.slots, r.en.put.el, r.en.put.stock].join(), 'ice,ice,1', 'a card in: its slot, its element, the stock'); same(JSON.stringify(r.en.put.toks[0]), JSON.stringify(['full', 'ELEMENT', false]), 'its token after'); same(r.en.put.tray.length, 0, 'the tray stays open'); ok(r.en.put.pic && /\bpulse\b/.test(r.en.put.pic.cls) && /\bn1\b/.test(r.en.put.pic.cls) && r.en.put.pic.e0 === r.en.put.pic.l0 && r.en.put.pic.e0 !== 'transparent', 'the picture does not react to the energy put in (its glow and line in its colour, the flash: build 2026-11-12g): ' + JSON.stringify(r.en.put.pic)); same(r.en.put.pills.join('|'), 'ICE · USED UP AS IT EVOLVES ON', 'what its card does');
            same(r.en.tray2.tray.join('|'), 'TAKE OUT', 'the tray with its card in (the same element again would change nothing)'); same([r.en.out.slots, r.en.out.el, r.en.out.stock].join(), ',none,2', 'TAKE OUT: out of its slot, no element, back in the stock'); same(r.en.locked, 0, 'a locked token opened a tray');
            same(JSON.stringify(r.en.evolved.toks), JSON.stringify([1, 2, 3].map(i => ['empty', 'ENERGY ' + i, false])), 'an evolved one\'s three'); same(r.en.evolved.hd, '0 / 3 FILLED', 'its count'); same(r.en.evolved.pills.slice(0, 2).join('|'), '2ND ATTACK|ULTIMATE', 'its attacks, locked'); ok(/ POWER 25%$/.test(r.en.evolved.pills[2] || ''), 'its elemental power with no card of its element (build 2026-11-13y): ' + r.en.evolved.pills[2]);
        });
        check(w + ': EVOLVING BY SACRIFICE (INSTINCT\'s step 6, build 2026-11-17fx), EVOLVE NOW (build 2026-11-17hi): under the rule no band of tokens over the picture; at any level (since 2026-12-20: at level 5 here) with cards it is lit and says EVOLVE NOW, with no card READY TO EVOLVE · NEEDS AN ENERGY CARD; a tap opens CHOOSE ITS EVOLUTION, a card per form with the card it costs (a second tap, or the close button, shuts it); the Frost Maw\'s card evolves it, the card gone for good, the picture flashing', () => {
            ok(r.sac, 'no probe'); if (!r.sac) return;
            same([r.sac.low.btn, r.sac.none.btn, r.sac.ready.btn, r.sac.open.btn, r.sac.done.btn].join(), 'true,false,true,true,false', 'EVOLVE under the picture: only while it can evolve, nothing once evolved (the owner, 2026-12-21)');
            same([r.sac.low.now, r.sac.low.wait, r.sac.low.lab, r.sac.low.band, r.sac.low.solo, r.sac.low.toks].join(), 'true,false,EVOLVE NOW,none,true,0', 'at level 5 with cards (no level asked since 2026-12-20): EVOLVE NOW, no band, no tokens'); same(r.sac.low.pills.join('|'), 'READY · TAP ITS PICTURE TO EVOLVE ON', 'its line at level 5');
            same([r.sac.none.now, r.sac.none.wait, r.sac.none.lab].join(), 'false,true,READY TO EVOLVE · NEEDS AN ENERGY CARD', 'at level 5 with no energy card: the picture says so, not lit'); same(r.sac.none.pills.join('|'), 'READY · NO ENERGY CARDS: THEY COME IN PACKS ON', 'its line with no card');
            same([r.sac.ready.now, r.sac.ready.lab, r.sac.ready.toks, r.sac.ready.opts.length].join(), 'true,EVOLVE NOW,0,0', 'at level 5 with cards: EVOLVE NOW on the picture, the choice shut'); same(r.sac.ready.pills.join('|'), 'READY · TAP ITS PICTURE TO EVOLVE ON', 'its line at level 5'); same(r.sac.ready.evo, 'READY TO EVOLVE · GIVE UP AN ENERGY CHIP', 'its XP line');
            same(r.sac.open.opts.join('|'), 'fire:' + r.sac.names[0] + ':1 FIRE CARDYOU HOLD 1|ice:' + r.sac.names[1] + ':1 ICE CARDYOU HOLD 2', 'CHOOSE ITS EVOLUTION: a card per form, its name, the card it costs, how many you hold'); same(r.sac.shut, 0, 'a second tap on the picture did not shut it'); same(r.sac.x, 0, 'the close button did not shut it');
            same([r.sac.done.form, r.sac.done.el, r.sac.done.stock.join('+')].join(), 'maw,ice,1+1', 'after the Frost Maw card: its form (id maw), its element, the stock'); same([r.sac.done.now, r.sac.done.wait, r.sac.done.opts.length, r.sac.done.pulse].join(), 'false,false,0,true', 'after: no EVOLVE NOW, the choice gone, the picture flashed'); same(r.sac.done.pills.join('|'), 'ITS ATTACKS ARE PAID IN ENERGY FROM YOUR HAND IN A BATTLE ON', 'its line after'); same(r.sac.done.evo, 'EVOLVED', 'its XP line after'); same(r.sac.done.lv, 5, 'it keeps its level (5)');
        });
        check(w + ': a press on the card keeps it; a press anywhere else puts it away and the member stays picked (its card on the stack lit, the tool still names it), also after a tick; a tap on it then lets it go, and the next tap picks it and opens its card; a press on the unit info is not one away', () => {
            same(r.index.back, true, 'closing the unit info did not bring the card back'); same(r.away.onCard, true, 'a press on the card put it away');
            same(r.away.fly, false, 'the card stayed after a press away'); same(r.away.sel, 1, 'the press away let the member go'); same(r.away.lit, true, 'its card on the stack is not lit'); same(r.away.to, r.away.label, 'the tool does not name it'); same(r.away.tick, false, 'a tick brought the card back');
            same(r.away.letGo.join(), '0,false', 'a tap on the picked member'); same(r.away.again[0], 1, 'the next tap did not pick it'); same(r.away.again[1], true, 'the next tap did not open its card'); same(r.away.again[2], r.away.label, 'the card is not its');
            same(r.away.corner, 'visible,visible,false', 'after a press away the corner is not the stack and the orders again (the owner, 2026-11-10: "the menu refreshes to the normal look")');
        });
        check(w + ': the card\'s \u2715 (its tab, ◂ SQUAD & ORDERS, until 2026-12-21) puts it away as a press elsewhere does, with nothing else touched: the stack and the tool\'s orders are back, the member still picked (its card on the stack lit, the tool names it)', () => {
            same(r.tab.found, true, 'no tab on the card'); same(r.tab.fly, false, 'the card stayed after its tab'); same(r.tab.corner, 'visible,visible,false', 'the stack and the orders did not come back');
            same(r.tab.sel, 1, 'the tab let the member go'); same(r.tab.lit, true, 'its card on the stack is not lit'); same(r.tab.to, r.away.label, 'the tool does not name it');
        });
        check(w + ': INDEX opens the unit\'s info; a second member picked makes THEIR card the open one and the tool says 2 SELECTED; letting that one go gives the card back to the first; ALL lets everyone go and the card closes', () => {
            same(r.index.open, true, 'INDEX opened nothing'); ok(/./.test(r.index.title || ''), 'its title'); same(r.two.fly, true, 'card'); same(r.two.sel, 2, 'two picked'); same(r.two.name, r.two.label1, 'the last tapped'); same(r.two.to, '2 SELECTED', 'the caption');
            same(r.back.fly, true, 'the card closed with one still picked'); same(r.back.sel, 1, 'one picked'); same(r.back.name, r.back.label0, 'the card went back to the first');
            same(r.all.fly, false, 'the card stays after ALL'); same(r.all.sel, 0, 'ALL left a selection'); same(r.all.on, true, 'ALL is not lit'); same(r.all.to, '3 FOLLOWING', 'the caption'); same(r.all.mode, 'all', 'the scope');
        });
        check(w + ': DISMISS FROM SQUAD takes the member out of the squad (it holds the room it is in), closes the card, leaves the selection empty, and its slot on the stack is open and says + CALL <it>; HOLD on a picked member closes its card too', () => {
            same(r.dismiss.before, 3, 'the squad'); same(r.dismiss.after, 2, 'DISMISS left them in the squad'); same(r.dismiss.member, false, 'still a member'); same(r.dismiss.post, r.dismiss.room, 'the room it holds'); same(r.dismiss.fly, false, 'the card stays'); same(r.dismiss.sel, 0, 'selection'); same(r.dismiss.to, '2 FOLLOWING', 'the caption');
            same(r.dismiss.slotEmpty, true, 'its slot is not open'); ok(/^\+ CALL /.test(r.dismiss.open || ''), 'the open slot says ' + r.dismiss.open); ok(r.dismiss.said.some(t => /REMOVED FROM THE SQUAD/.test(t)), 'said ' + r.dismiss.said);
            same(r.hold.fly0, true, 'the card opened for the next pick'); same(r.hold.fly1, false, 'HOLD left the card open for a member that has left the squad');
        });
        check(w + ': the tool is one slab of the height game.html reserves for the stack above it (--cn-tool), and with a creature locked the enemy card (at the left, over the orders: build 2026-11-11m) says who goes: ATTACK · all of them with ALL lit, or ATTACK · 1 for a picked member, ALL unlit', () => {
            same(r.tool.h, parseInt(r.tool.css, 10), 'the tool is ' + r.tool.h + ' px high, the css says ' + r.tool.css); ok(/^ATTACK · \d\|ALL$/.test(r.foe0 || ''), 'no one picked: ' + r.foe0); same(r.foe1, 'ATTACK · 1', 'one picked');
        });
    }
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
