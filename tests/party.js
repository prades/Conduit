// THE SQUAD OF THREE AND THE ROOMS THE REST HOLD (js/party.js, js/npc.js, js/commandcenter.js, js/targeting.js), and the ammunition as a small icon.
// ASKED: "move the information where it says ammo or armed up where the old little index UI shows up for the predators [...] make it subtle, like an icon with ammo and have a number on it, and now make it to where you can only
// have three followers in your squad, and those three followers will show up their little roster little clip out [...] where we had the ammo or the armed information. That'll layout across the top of the little slider that has
// the different tools [...] whenever they're in a room, they can have the follower hold that position and the followers will patrol that room until they are called upon again. each follower in your roster will show what room it's holding
// and a new follower will not follow you unless you have room in your squad."
// The logic runs in the sandbox, the bar and the roster in the real browser (no Chromium: it says so and passes).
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

// The real page, in the facility: the three cards over the dock, HOLD, the open slots, a recruit, a tap on a card, the roster saying the room.
const SCRIPT = `<script>${FOE}</script><script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var st = document.createElement('style'); st.textContent = '#mixTool, #mixTool *, #squadBar, #squadBar * { transition: none !important; animation: none !important }'; document.head.appendChild(st);
  var click = function(el){ el.dispatchEvent(new MouseEvent('click', { bubbles: true })); if (el.closest && el.closest('#squadBar') && document.querySelector('#squadBar .sb-slot.peek')) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };   // (a card on the strip: the first tap lights it, the second opens it since build 2026-11-13j; this taps through to the open card, as the checks below were written for: tests/party.js has the two taps' own check)
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart(); await wait(300);
    gameState.running = true; crystalMenuOpen = false; partyTick(); await wait(30);
    var wide = innerWidth > 700; out.wide = wide;
    var bar = $('#squadBar'), dock = document.getElementById('topToggles'), tool = $('#mixTool .mt-panel');
    var names = function(){ return $$('#squadBar .sb-slot').map(function(e){ return e.classList.contains('empty') ? '-' : e.querySelector('.sb-name').textContent; }); };
    out.start = { on: bar.classList.contains('on'), slots: $$('#squadBar .sb-slot').length, names: names(), subs: $$('#squadBar .sb-slot .sb-sub').map(function(e){ return e.textContent; }), hp: $$('#squadBar .sb-hp u').map(function(e){ return e.style.width; }), hpn: $$('#squadBar .sb-slot').map(function(e){ var n = e.querySelector('.sb-hpn'), l = e.querySelector('.sb-hpl'), f = e._unit; return [n ? n.textContent : null, f ? Math.round(f.health) + '/' + Math.round(f.maxHealth) : null, l ? l.textContent : null, n ? n.getBoundingClientRect().right <= e.querySelector('.sb-hp').getBoundingClientRect().right + 0.5 : null]; }), thumbs: $$('#squadBar .sb-thumb').length, info: $$('#squadBar .sb-info').length };
    // THE XP BAR on each card: a recruit with nothing in its level, one part-way through level 6, one in level 7 (the last before it evolves at 8, since build 2026-11-09s); then XP comes in
    (function(){ var m = partyOrdered(); m[0].level = 5; m[0].xp = xpForLevel(5); m[1].level = 6; m[1].xp = xpForLevel(6) + 85; m[2].level = 7; m[2].xp = xpForLevel(7) + 100; m.forEach(function(f){ f.evolved = undefined; }); })();
    partyTick(); await wait(1000); partyTick(); await wait(40);   // (the fixture itself put XP in: that card flashes, and the flash is over a moment later)
    out.xp = { widths: $$('#squadBar .sb-slot .sb-xp u').map(function(e){ return e.style.width; }), titles: $$('#squadBar .sb-slot').map(function(e){ return e.title; }), soon: $$('#squadBar .sb-slot').map(function(e){ return e.classList.contains('evo-soon'); }), shown: $$('#squadBar .sb-slot .sb-xp').map(function(e){ var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }), hpBelow: $$('#squadBar .sb-slot').map(function(e){ return e.querySelector('.sb-xp').getBoundingClientRect().top >= e.querySelector('.sb-hp').getBoundingClientRect().bottom - 0.5; }), inside: $$('#squadBar .sb-slot').map(function(e){ var c = e.getBoundingClientRect(), x = e.querySelector('.sb-xp').getBoundingClientRect(); return x.bottom <= c.bottom + 0.5 && x.top >= c.top; }), gain0: $$('#squadBar .sb-slot').map(function(e){ return e.classList.contains('xp-gain'); }) };
    gainXp(partyOrdered()[1], 20); partyTick(); await wait(40); out.xp.gain = $$('#squadBar .sb-slot').map(function(e){ return e.classList.contains('xp-gain'); }); out.xp.wAfter = $$('#squadBar .sb-slot .sb-xp u')[1].style.width;
    var br = bar.getBoundingClientRect(), dr = dock.getBoundingClientRect(), tr = tool ? tool.getBoundingClientRect() : null;
    var pod = $('#mixTool .mt-pod'), pr = pod ? pod.getBoundingClientRect() : null;
    out.place = { aboveDock: dr.width > 0 ? br.bottom <= dr.top + 1 : true, underDock: dr.width > 0 ? br.top >= dr.bottom - 1 : true, overPod: !!pr && pr.width > 0 && br.left < pr.right && br.right > pr.left && br.top < pr.bottom && br.bottom > pr.top, dockShown: dr.width > 0, onScreen: br.left >= 0 && br.right <= innerWidth && br.top >= 0, centred: Math.abs((br.left + br.right) / 2 - innerWidth / 2) < 3, stacked: wide && !!tr && br.left >= tr.right - 1 && br.width > br.height && (dr.width <= 0 || br.left >= dr.right - 1) /* (a strip right of the orders and the dock since build 2026-11-12g: it stood stacked over the orders) */, overTool: !!tr && wide && br.left < tr.right && br.right > tr.left && br.top < tr.bottom && br.bottom > tr.top, w: Math.round(br.width), h: Math.round(br.height), noChip: !document.querySelector('#squadBar canvas') ? 'none' : 'canvas' };
    // PICK, THEN OPEN (build 2026-11-13j; the owner: "whenever I select a follower from my mini roster it highlights that the box and grays out the screen and it says equipment/strategy and then that way it
    // doesn't automatically pull up that rollout card"; then "the card tile should grey out and become the button with the text"): one tap, raw (no tap through); a second; a press elsewhere
    if (wide) {
      var raw = function(el){ el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, pk = function(){ var p = $('#squadBar .sb-slot.peek'), t = p && p.querySelector('.sb-peek'); var tr = p && t ? [p.getBoundingClientRect(), t.getBoundingClientRect()] : null; return [selectedUnits.size, !!$('#squadFly.on'), !!p, t ? getComputedStyle(t).display + ':' + t.textContent : '', tr ? Math.abs(tr[0].top - tr[1].top) <= 1 && Math.abs(tr[0].height - tr[1].height) <= 1 : ''].join('|'); };
      var reset = function(){ selectedUnits.clear(); partyBarRender(true); mixToolRender(true); partyFlyRender(true); };
      reset(); var p0 = $$('#squadBar .sb-slot')[0]; out.peek = {}; raw(p0); await wait(40); out.peek.first = pk();
      raw(p0); await wait(40); out.peek.second = pk();
      raw(p0); await wait(40); out.peek.third = pk();
      reset(); raw(p0); await wait(30); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await wait(40); out.peek.away = pk();
      reset();
    }
    // a tap on a card selects that follower
    selectedUnits.clear(); var s0 = $$('#squadBar .sb-slot')[0]; click(s0); await wait(30);
    out.tap = { sel: selectedUnits.size, cls: s0.classList.contains('sel'), who: $('#mixTool .mt-lab') ? $('#mixTool .mt-lab').textContent : null, to: $('#mixTool .mt-to b') ? $('#mixTool .mt-to b').textContent : null, name: s0.querySelector('.sb-name').textContent, fly: !!$('#squadFly.on') }; click(s0); await wait(30); out.tap.after = [selectedUnits.size, s0.classList.contains('sel'), $('#mixTool .mt-to b') ? $('#mixTool .mt-to b').textContent : null, !!$('#squadFly.on')];
    // HOLD: all three posted where the player is; the bar's cards are open slots
    squadMode = 'all'; if (!wide) { crystalMenuOpen = true; } mixToolRender(true); await wait(30);
    var hc = partyRoomCells('arena'), H = hc[Math.floor(hc.length / 2)]; player.x = player.targetX = player.visualX = H[0]; player.y = player.targetY = player.visualY = H[1]; player.fpPath = null; partyMembers().forEach(function(f, i){ f.x = H[0] + 0.3 * i; f.y = H[1]; });   // (where three can hold: the Crystal Chamber holds two)
    var room = partyRoomAt(player.x, player.y); click($('#mixTool [data-order=hold]')); await wait(60);
    out.hold = { names: names(), posted: partyPosted().length, rooms: partyPosted().map(function(f){ return f.post; }).join(), room: room, open: $$('#squadBar .sb-slot.empty .sb-open').map(function(e){ return getComputedStyle(e).display; }).join(), text: floatingTexts.slice(-2).map(function(t){ return t.text; }) };
    // an open slot opens the roster
    click($$('#squadBar .sb-slot')[1]); await wait(60); out.openSlot = { roster: ccOpenTab }; ccClose(); await wait(30);
    // a recruit fills a slot, the fourth is posted
    shardCount = 1000; recruitFollower(); recruitFollower(); recruitFollower(); recruitFollower(); partyTick(); await wait(60);
    out.recruit = { names: names(), members: partyMembers().length, posted: partyPosted().length, fourth: followers[followers.length - 1].post || null };
    // the roster says which room each follower holds
    ccOpen('roster'); await wait(600);
    var cards = $$('#ccGrid .cc-card').map(function(c){ return { st: c.querySelector('.cc-status') ? c.querySelector('.cc-status').textContent : '', tags: Array.prototype.slice.call(c.querySelectorAll('.cc-tag')).map(function(t){ return t.textContent; }).join(',') }; });
    out.roster = { cards: cards, summary: $('#ccSummary') ? $('#ccSummary').textContent : '', stance: null };
    ccClose(); await wait(30);
  } catch (e) { out.err = String(e && e.stack || e); }
  var pre = document.createElement('pre'); pre.id = '__pt'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2000); });</script></body>`;
function measure(w, h) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=20000', '--dump-dom', require('./domstub.js').testPage('file://' + file)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 100000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e.stdout || '').toString(); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__pt">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;');   // (the page boots the facility: the start returns early; only the tutorial's blackout is lifted)
    // fixtures: a floor cell in a named room, a creature (js/clone.js spawnCreature) that stays where it is put, a clean squad of the given size in the Crystal Chamber
    run(`globalThis.__cell = (room, k) => { const cs = partyRoomCells(room); return cs[Math.floor(cs.length * (k === undefined ? 0.5 : k))]; };
        globalThis.__mk = (x, y, o) => { const a = __foe(crystal.x, crystal.y, { exact: true }); a.x = x; a.y = y; a.team = 'red'; a.dead = false; a.level = 3; a.moveSpeed = 0; a.baseMoveSpeed = 0; a.health = a.maxHealth = 1e7; a.state = (o && o.calm) ? 'wander' : 'hunt'; a.provoked = !(o && o.calm); return a; };
        globalThis.__fresh = (n, el) => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); squadMode = 'all'; floatingTexts.length = 0; player.x = player.targetX = player.visualX = __cell('lab_hallway')[0]; player.y = player.targetY = player.visualY = __cell('lab_hallway')[1];
            for (let i = 0; i < n; i++) { spawnFollowerAtCrystal(['electric', 'core', 'fire', 'ice', 'toxic', 'flux'][i % 6]); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; f.health = f.maxHealth = 1e7; f.currentWill = 1e5; f.x = player.x + 0.5 + i * 0.2; f.y = player.y + 0.5; } return followers.slice(); };
        globalThis.__near = (room, x, y, lo, hi) => { const cs = partyRoomCells(room).filter(c => { const d = Math.hypot(c[0] - x, c[1] - y); return d >= lo && d <= hi; }); return cs[0]; };
        globalThis.__frames = n => { for (let i = 0; i < n; i++) render(); };
        globalThis.__room = f => partyRoomAt(f.x, f.y);`);

    group('THE SQUAD OF THREE');
    check('the facility starts with the squad of three, in slots 0, 1 and 2, and nobody holding a room; the website\'s background has no squad rule', () => {
        const r = J(`(function(){ const o = {}; o.on = partyOn(); o.n = followers.length; o.mem = partyMembers().length; o.slots = partyOrdered().map(f => f.partySlot).join(); o.posted = partyPosted().length; const keep = attractOn; attractOn = () => true; o.away = partyOn(); attractOn = keep; return o; })()`);
        same(r.on, true, 'partyOn in the facility'); same(r.n, 3, 'the start squad'); same(r.mem, 3, 'in the squad'); same(r.slots, '0,1,2', 'slots'); same(r.posted, 0, 'posted'); same(r.away, false, 'partyOn in the website\'s background');
        ok(/attractOn\(\)/.test(rd('js/party.js').split('function partyOn')[1].split('\n')[0]), 'the background is not under the rule');
        same(run('PARTY.max'), 3, 'PARTY.max');
    });
    check('a fourth follower does not follow: it is posted in the room it is in (the Crystal Chamber for a recruit) and says so; the squad is still the first three, and the posted one walks that room\'s round instead of coming to you', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; floatingTexts.length = 0; spawnFollowerAtCrystal('ice'); const f4 = followers[followers.length - 1]; o.n = followers.length; o.mem = partyMembers().length; o.post = f4.post; o.stance = f4.stance; o.slot = f4.partySlot; o.said = floatingTexts.map(t => t.text).join('|');
            o.keep = fs.map(f => f.partySlot).join(); player.x = __cell('arena')[0]; player.y = __cell('arena')[1]; __frames(900); o.away = Math.hypot(f4.x - player.x, f4.y - player.y) > 10; o.room = __room(f4); return o; })()`);
        same(r.n, 4, 'followers'); same(r.mem, 3, 'in the squad'); same(r.post, 'lab_hallway', 'the room it holds'); same(r.stance, 'hold', 'stance'); same(r.slot, undefined, 'it has no slot'); ok(/SQUAD FULL/.test(r.said) && /FACILITY/.test(r.said), 'it said: ' + r.said); same(r.keep, '0,1,2', 'the first three kept their slots');
        same(r.away, true, 'a posted follower came after the player'); same(r.room, 'lab_hallway', 'it left its room');
    });
    check('a slot a member leaves (it dies) is free for the next one, which takes that slot; and a squad made over-full some other way is cut to three at the next tick (the newest are posted)', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; fs[1].dead = true; partySync(false); o.free = partyOrdered().map(f => f.partySlot).join(); spawnFollowerAtCrystal('flux'); const n = followers[followers.length - 1]; o.took = n.partySlot; o.post = n.post || null; o.mem = partyMembers().length;
            const more = __fresh(3); const extra = { type: 'virus', element: 'fire', x: 1, y: 1, team: 'green', isFollower: true, dead: false, health: 5, maxHealth: 5, stance: 'follow', role: 'brawler', level: 1 }; actors.push(extra); followers.push(extra); partyTick(); o.over = [partyMembers().length, extra.post || null, extra.stance];
            return o; })()`);
        same(r.free, '0,2', 'the dead one\'s slot is free'); same(r.took, 1, 'the new follower takes the slot that was free'); same(r.post, null, 'it is not posted'); same(r.mem, 3, 'the squad (the dead one is not in it)');
        same(r.over[0], 3, 'the squad is cut to three'); same(typeof r.over[1], 'string', 'the extra one is posted'); same(r.over[2], 'hold', 'stance');
    });
    check('the battle tool\'s orders and the enemy card reach the SQUAD (ALL means the squad, not the followers holding rooms); select a posted follower in the roster and it is ordered too', () => {
        const r = J(`(function(){ const fs = __fresh(4), o = {}; const posted = fs.find(f => f.post); o.pool = getCommandPool().length; o.has = getCommandPool().includes(posted); selectedUnits.add(posted); o.sel = getCommandPool().length + ':' + getCommandPool().includes(posted); selectedUnits.clear();
            innerWidth = 500; squadMode = 'selected'; player.selectedElement = posted.element; o.el = getCommandPool().includes(posted); o.target = mixToolTarget(); innerWidth = 900; o.corners = [getCommandPool().includes(posted), mixToolTarget()]; squadMode = 'all'; return o; })()`);   // (the WHO row is a phone's: the corners layout has none, and says EVERYONE)
        same(r.pool, 3, 'ALL is the squad'); same(r.has, false, 'ALL includes a follower holding a room'); same(r.sel, '1:true', 'a selected posted follower is the pool'); same(r.el, false, 'an element chip reaches a posted follower'); ok(/^FIRE|^ELECTRIC|^CORE|^ICE|^TOXIC|^FLUX/.test(r.target), 'target ' + r.target); same(r.corners.join(), 'false,EVERYONE 3', 'the corners layout: an element left set reaches no posted follower, and the strip says EVERYONE');
    });

    group('ROOMS (HOLD posts a follower in the room it stands in; COME calls it back)');
    check('HOLD posts each follower in the room IT is in (two rooms, two posts), takes it out of the squad and says where; the stance is hold, with no job; a clone has no post', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; const h = __cell('arena'), c = __cell('lab_hallway'); fs[0].x = h[0]; fs[0].y = h[1]; fs[1].x = c[0]; fs[1].y = c[1]; fs[2].x = h[0] + 1; fs[2].y = h[1]; fs[1].job = { type: 'move', target: { x: 1, y: 1 } }; floatingTexts.length = 0;
            o.n = ccApplyStance(fs, 'hold'); o.posts = fs.map(f => f.post).join(); o.mem = partyMembers().length; o.stances = fs.map(f => f.stance + ':' + !!f.job).join(); o.said = floatingTexts.map(t => t.text).join('|');
            const clone = { isClone: true, isFollower: false, team: 'green', x: 3, y: 3, x0: 0, dead: false, stance: 'follow' }; o.clone = [ccApplyStance([clone], 'hold'), clone.post || null, clone.stance]; return o; })()`);
        same(r.n, 3, 'ordered'); same(r.posts, 'arena,lab_hallway,arena', 'each follower holds the room it stood in'); same(r.mem, 0, 'out of the squad'); same(r.stances, 'hold:false,hold:false,hold:false', 'stance and job'); ok(/HOLD/.test(r.said) && /2 ROOMS/.test(r.said), 'said ' + r.said);
        same(r.clone[0], 1, 'a clone held'); same(r.clone[1], null, 'a clone was posted'); same(r.clone[2], 'hold', 'a clone\'s stance');
    });
    check('COME calls a posted follower back into the squad while it has room; with the squad full it stays posted and the player is told; with room for some, as many as fit come', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; const h = __cell('arena'); fs.forEach((f, i) => { f.x = h[0] + i * 0.3; f.y = h[1]; }); ccApplyStance(fs, 'hold'); o.mem0 = partyMembers().length; floatingTexts.length = 0;   // (where three can hold: the Crystal Chamber holds two)
            o.one = [ccApplyStance([fs[0]], 'follow'), !fs[0].post, fs[0].stance, fs[0].partySlot !== undefined, partyMembers().length];
            o.two = ccApplyStance([fs[1], fs[2]], 'follow') + ':' + partyMembers().length; o.said = floatingTexts.map(t => t.text).join('|');
            const g = __fresh(4); const p4 = g.find(f => f.post); floatingTexts.length = 0; o.full = [ccApplyStance([p4], 'follow'), !!p4.post, partyMembers().length, floatingTexts.map(t => t.text).join('|')];
            g[0].x = g[1].x = h[0]; g[0].y = g[1].y = h[1]; ccApplyStance([g[0], g[1]], 'hold'); o.room = [ccApplyStance([p4, g[0], g[1]], 'follow'), !!p4.post, !!g[0].post, !!g[1].post, partyMembers().length]; return o; })()`);
        same(r.mem0, 0, 'everyone posted'); same(r.one.join(), '1,true,follow,true,1', 'one called'); same(r.two, '2:3', 'two more'); ok(/COME/.test(r.said), 'said ' + r.said);
        same(r.full[0], 0, 'a call with the squad full'); same(r.full[1], true, 'it stayed posted'); same(r.full[2], 3, 'the squad'); ok(/SQUAD FULL/.test(r.full[3]), 'said ' + r.full[3]); same(r.room.join(), '2,false,false,true,3', 'two slots, three called: two come (in order) and the last stays posted; the squad is full again');
    });
    check('a posted follower walks its room\'s round: over a long while it moves about the room (not just stands), never leaves it, and rests at its stops; it does not come after the player, and is not carried through a doorway, caught up or put in the player\'s route', () => {
        const r = J(`(function(){ const fs = __fresh(1), o = {}, f = fs[0]; const h = __cell('arena'); f.x = h[0]; f.y = h[1]; ccApplyStance([f], 'hold'); player.x = __cell('lab_hallway')[0]; player.y = __cell('lab_hallway')[1];
            let out = 0, moved = 0, px = f.x, py = f.y, maxd = 0, rests = 0, last = null; for (let i = 0; i < 3000; i++) { _simStep(false); /* (fifty seconds of its patrol, watched in where it is: steps with no picture, js/game.js, a fifth of a drawn step's cost; tests/ghost.js holds them to drawn steps) */ if (__room(f) !== 'arena') out++; moved += Math.hypot(f.x - px, f.y - py); px = f.x; py = f.y; maxd = Math.max(maxd, Math.hypot(f.x - h[0], f.y - h[1])); if (f._patrol && f._patrol.wait > 0 && last !== f._patrol) { rests++; last = f._patrol; } }
            o.out = out; o.moved = moved > 6; o.maxd = maxd > 3; o.rests = rests > 2; o.dist = Math.hypot(f.x - player.x, f.y - player.y) > 8;
            o.carries = _pCarries(f); const bx = f.x, by = f.y; facilityCatchUp(f, bx, by); o.catchUp = f.x === bx && f.y === by; o.goals = _fpGoals(f).includes(player) || _fpGoals(f).includes(crystal); return o; })()`);
        same(r.out, 0, 'frames spent outside its room'); same(r.moved, true, 'it never moved'); same(r.maxd, true, 'it did not go round the room'); same(r.rests, true, 'it never rested at a stop'); same(r.dist, true, 'it went to the player'); same(r.carries, false, 'carried through a doorway'); same(r.catchUp, true, 'caught up'); same(r.goals, false, 'the player or the Crystal is what it walks to');
    });
    check('a posted follower fights the creatures IN its room (it goes for one that is hunting, and ignores one in the next room) and goes back to its round afterwards; a follower put outside its room walks back to it', () => {
        const r = J(`(function(){ const fs = __fresh(1), o = {}, f = fs[0]; f.role = 'brawler'; const h = __cell('arena', 0.3), c = __cell('lab_hallway'); f.x = h[0]; f.y = h[1]; ccApplyStance([f], 'hold'); player.x = c[0]; player.y = c[1];
            const q = __near('arena', h[0], h[1], 3.5, 5), e = __mk(q[0], q[1]); __frames(400); o.near = Math.hypot(f.x - e.x, f.y - e.y) < 2.5; o.hit = e.health < e.maxHealth; o.targets = f._nearestEnemy === e; e.dead = true; __frames(40); o.after = f._nearestEnemy === null || f._nearestEnemy.dead;
            const far = __mk(c[0], c[1]); __frames(300); o.ignored = f._nearestEnemy !== far && Math.hypot(f.x - far.x, f.y - far.y) > 5; far.dead = true;
            f.x = c[0] + 1; f.y = c[1]; __frames(1200); o.back = __room(f); return o; })()`);
        same(r.near, true, 'it did not go to the creature in its room'); same(r.hit, true, 'it did not fight it'); same(r.targets, true, 'its target'); same(r.after, true, 'it still has a target'); same(r.ignored, true, 'it went after a creature in another room'); same(r.back, 'arena', 'it did not walk back to its room');
    });
    check('a posted follower sent at a creature from the enemy card goes (out of its room if it must) and goes back to its round after; RETREAT leaves it alone (it is not in the fight)', () => {
        const r = J(`(function(){ const fs = __fresh(1), o = {}, f = fs[0]; const c = __cell('lab_hallway'), h = __near('arena', 26, 43, 1, 4); f.x = h[0]; f.y = h[1]; ccApplyStance([f], 'hold'); player.x = h[0]; player.y = h[1];   /* (by the arena's steps up into the floor's hall: on the hexagon floor its far end was too long a walk for the frames, 2026-12-12) */
            f.role = 'brawler';   /* (its class was by chance, and a Mage so sent never goes: 7 of 7, a Brawler and a Technician 8 of 8, 2026-12-25; the old real-time fights' order, docs/OPEN-QUESTIONS.md) */ const e = __mk(c[0], c[1], { calm: true }); selectedUnits.add(f); o.sent = mixToolAttack(e); o.stays = [f.post, f.stance]; __frames(900); o.went = Math.hypot(f.x - e.x, f.y - e.y) < 3 || e.health < e.maxHealth; e.dead = true; __frames(1500); o.back = [__room(f), f.post, f.attackOrder];
            selectedUnits.clear(); o.retreat = mixToolRetreat(); return o; })()`);
        same(r.sent, 1, 'sent'); same(r.stays.join(), 'arena,hold', 'the order took its post'); same(r.went, true, 'it did not go'); same(r.back.join(), 'arena,arena,', 'it did not go back to its room and its round'); same(r.retreat, 0, 'RETREAT took a follower holding a room');
    });
    check('what the roster says: a posted follower\'s status is HOLDING with the room it holds (HOLDING · ARENA on its card), a squad member\'s is FOLLOWING; INFO says the room; the tutorial counts posted followers near the Crystal', () => {
        const r = J(`(function(){ const fs = __fresh(2), o = {}; ccApplyStance([fs[0]], 'hold'); const a = unitStatus(fs[0]), b = unitStatus(fs[1]); o.a = [a.text, a.room]; o.b = [b.text, b.room || null]; o.info = JSON.stringify(unitInfo(fs[0]).jobs).indexOf('HOLDING THE FACILITY') >= 0;
            const c = ccRow(fs[0]); o.row = [c.holding, c.status.room]; fs[0].x = crystal.x; fs[0].y = crystal.y; o.held = tutHeld(); return o; })()`);
        same(r.a.join(), 'HOLDING,FACILITY', 'status'); same(r.b.join(), 'FOLLOWING,', 'a squad member'); same(r.info, true, 'INFO'); same(r.row.join(), 'true,FACILITY', 'the roster row'); same(r.held, 1, 'the tutorial\'s POSITION objective counts a posted follower');
        const cc = rd('js/commandcenter.js'); ok(/r\.status\.room \? " \\u00b7 " \+ r\.status\.room/.test(cc) && /want\.push\("POST"\)/.test(cc), 'the card does not show the room');
    });

    group('NEW FOLLOWERS (a recruit, a follower made again, one back from the dead; an egg on a recruitment post until the posts were removed, 2026-11-24)');
    check('a recruit with room joins the squad; with the squad full it holds the Crystal Chamber', () => {
        const r = J(`(function(){ const fs = __fresh(2), o = {}; shardCount = 500; recruitFollower('brawler', 'fire'); o.join = [partyMembers().length, partyPosted().length]; recruitFollower('brawler', 'ice'); o.full = [partyMembers().length, partyPosted().length, followers[followers.length - 1].post]; return o; })()`);
        same(r.join.join(), '3,0', 'a recruit with room'); same(r.full.join(), '3,1,lab_hallway', 'a recruit with the squad full');
    });
    check('a follower made again (RE-ROLL) leaves the squad and is admitted again when it is back', () => {
        const r = J(`(function(){ const o = {}; const g = __fresh(2); const f = g[0]; startFollowerReroll(f, true); o.gone = [followers.includes(f), partyMembers().length]; f.x = crystal.x + 0.2; f.y = crystal.y; for (let i = 0; i < 200 && !followers.includes(f); i++) render(); o.again = [followers.includes(f), partyMembers().length, f.post || null]; return o; })()`);
        same(r.gone.join(), 'false,1', 'a re-roll leaves the squad'); same(r.again.join(), 'true,2,', 'it is back and in the squad');
    });
    check('a game is saved with the rooms its followers hold and loaded with them (each in its room again); more than three saved followers with no room come back three following and the rest holding the Crystal Chamber; a follower that dies holding a room is made again holding it', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; const h = __cell('arena'); fs[0].x = h[0]; fs[0].y = h[1]; ccApplyStance([fs[0]], 'hold'); const snap = followerRosterSnapshot(); o.snap = snap.map(e => e.post || null).join();
            __fresh(0); for (const e of snap) spawnFollowerFromSave(e); o.load = [partyMembers().length, partyPosted().length, partyPosted().map(f => f.post).join()]; partyPlacePosted(); o.at = partyPosted().map(f => __room(f)).join();
            __fresh(0); const old = snap.concat(snap.map(e => Object.assign({}, e, { post: undefined }))); for (const e of old) spawnFollowerFromSave(Object.assign({}, e, { post: e === snap[0] ? e.post : undefined })); o.many = [followers.length, partyMembers().length, partyPosted().length]; return o; })()`);
        same(r.snap, 'arena,,', 'saved'); same(r.load.join(), '2,1,arena', 'loaded'); same(r.at, 'arena', 'put in its room'); ok(r.many[0] === 6 && r.many[1] === 3 && r.many[2] === 3, 'a crowded save: ' + r.many.join());
    });
    check('THE FALLEN (build 2026-11-12o; the owner: "When a follower is respawned at the crystal, it stays at the crystal. When the player returns to the crystal, they may join the squad automatically"; asked, COME does not reach them): one that falls holding a room lets it go at once; it and one that fell from the squad come back holding the Crystal Chamber, marked; COME and ADD TO SQUAD do not call them from afar (and say so); in the Crystal Chamber the one from the squad rejoins it and the other stays; saved and loaded marked', () => {
        const r = J(`(function(){ const fs = __fresh(3), o = {}; const h = __cell('arena'); player.x = player.targetX = player.visualX = h[0]; player.y = player.targetY = player.visualY = h[1]; player.fpPath = null; fs.forEach(f => { f.x = h[0]; f.y = h[1]; });
            ccApplyStance([fs[0]], 'hold'); o.held = fs[0].post; const a = fs[0], b = fs[1], ua = a.uid, ub = b.uid; a.dead = true; a.health = 0; b.dead = true; b.health = 0; render(); o.free = partyRoomCount('arena');
            for (let i = 0; i < 220; i++) render(); const A = followers.find(x => x.uid === ua && !x.dead), B = followers.find(x => x.uid === ub && !x.dead);
            o.back = [!!A, !!B, A && A.post, B && B.post, A && A.fell, B && B.fell, partyMembers().length, B && unitStatus(B).text];
            floatingTexts.length = 0; ccApplyStance([A, B], 'follow'); o.come = [A.post, B.post, partyMembers().length, floatingTexts.map(t => t.text).join('|')]; partyAdd([B]); o.add = B.post;
            const snap = followerRosterSnapshot().filter(e => e.uid === ub)[0]; o.saved = [snap && snap.fell, snap && snap.post]; const L = followerBuild(Object.assign({}, snap, { post: 'nest_brood' })); o.loaded = [L.fell, L.post, followerBuild(Object.assign({}, snap, { fell: undefined, post: 'nest_brood' })).post];
            const c = __cell('lab_hallway'); player.x = c[0]; player.y = c[1]; partyTick(); o.home = [B.post || null, B.fell || null, A.post, A.fell || null, partyMembers().length];
            return o; })()`);
        same(r.held, 'arena', 'it held the hallway'); same(r.free, 0, 'the hallway still counts the fallen one');
        same(JSON.stringify(r.back), JSON.stringify([true, true, 'lab_hallway', 'lab_hallway', 'held', 'squad', 1, 'WAITING']), 'back at the Crystal, waiting');
        same(r.come.slice(0, 3).join(), 'lab_hallway,lab_hallway,1', 'COME called them from afar'); ok(/WAIT AT THE CRYSTAL · GO BACK FOR THEM/.test(r.come[3]), 'COME did not say why: ' + r.come[3]); same(r.add, 'lab_hallway', 'ADD TO SQUAD called it from afar');
        same(r.saved.join(), 'squad,lab_hallway', 'saved'); same(r.loaded.join(), 'squad,lab_hallway,', 'loaded (and a Nest room saved before is no room: the Nest went, 2026-12-11)');
        same(JSON.stringify(r.home), JSON.stringify([null, null, 'lab_hallway', null, 2]), 'at the Crystal: the squad\'s one rejoins, the other holds the Crystal Chamber');
    });

    group('THE AMMUNITION: a small icon with the count (js/targeting.js)');
    check('there is no chip at the bottom: the ammunition (a Gambler\'s, with the machine gun in hand; none with no weapon) is a faint pill with a cartridge and the round count at the round button\'s place (under its name with a creature locked, in its place with none), amber while armed, red when empty, and a tap on it stows the gun', () => {
        const r = J(`(function(){ const o = {}; __fresh(1); o.chip = typeof drawAmmoChip;
            /* (the ammunition is a gun's: the only one is the Gunslinger's machine gun, from the locker, build 2026-11-17at; with no weapon in hand there is no pill) */
            o.bareHud = weaponHud(); _ATKCHIP.w = 99; playerAttackMode = false; let err0 = null; try { drawTargetUI(); } catch (e) { err0 = e.message; } o.bare = [err0, _ATKCHIP.w]; playerClassKey = null; classSet('gunslinger'); classGrant('machinegun'); weaponEquip('machinegun');
            o.hud = weaponHud(); o.hud2 = typeof weaponHud().kind + ':' + weaponHud().n;
            playerAttackMode = false; _ATKCHIP.w = 0; let err = null; try { drawTargetUI(); } catch (e) { err = e.message; } o.idle = [err, _ATKCHIP.w];
            innerWidth = 500; playerAttackMode = true; err = null; try { drawTargetUI(); } catch (e) { err = e.message; } o.armed = [err, _ATKCHIP.w > 20, _ATKCHIP.h > 20, _ATKCHIP.x < 100, _ATKCHIP.y > 100]; innerWidth = 900; err = null; try { drawTargetUI(); } catch (e) { err = e.message; } o.armedCorner = [err, _ATKCHIP.w > 20, _ATKCHIP.h > 20, _ATKCHIP.x > canvas.width / 2, _ATKCHIP.y > canvas.height / 2]; playerAmmo = 0; err = null; try { drawTargetUI(); } catch (e) { err = e.message; } o.dry = [err, weaponHud().dry]; playerAmmo = 12; playerAttackMode = false; invReset(); playerClassKey = null; weaponReset(); return o; })()`);
        same(r.chip, 'undefined', 'the old bottom chip is back'); same(r.bareHud, null, 'a HUD with no weapon in hand'); same(r.bare.join(), ',0', 'the pill\'s tap area with no weapon in hand'); same(r.hud.kind, 'ammo', 'hud kind'); ok(r.hud.n >= 0, 'hud n');
        same(r.idle.join(), ',0', 'the tap area with the gun away'); same(r.armed.join(), ',true,true,true,true', 'the tap area while armed (a phone: top left, by the round button)'); same(r.armedCorner.join(), ',true,true,true,true', 'the tap area while armed (the corners layout: bottom right, by the dial)'); same(r.dry[0], null, 'drawing it empty');
        const t = rd('js/targeting.js'); ok(/function _tgAmmoIcon/.test(t) && /_tgCartridge/.test(t) && !/_tgFuelCell|_tgLash|_tgBolt/.test(t) && !/CLICK OR HOLD/.test(t), 'the icon is missing, a removed weapon\'s icon is back, or the old caption is'); ok(!fs.readdirSync(path.join(ROOT, 'js')).some(f => /drawAmmoChip/.test(rd('js/' + f))), 'a script still draws the old chip');
    });

    group('THE SQUAD BAR AND THE ROSTER (real browser)');
    for (const [w, h] of [[1180, 820], [500, 800]]) {
        const r = measure(w, h);
        if (r === null) { console.log('  (no Chromium here: skipped)'); break; }
        check(w + 'x' + h + ': the instrument ran', () => { ok(r, 'the probe produced nothing'); same(r.err, undefined, 'the probe threw'); });
        if (!r || r.err) continue;
        const wide = w > 700;
        check(w + ': three small roster cards (name, LV · FOLLOWING, health, picture, INFO): ' + (wide ? 'a strip along the bottom right of the orders (the corners layout, build 2026-11-12g)' : 'across the top of the dock, centred') + ', on the screen' + (wide ? '' : ', clear of the battle tool') + '; the bar is where the ammunition chip was', () => {
            same(r.start.on, true, 'the bar is not on'); same(r.start.slots, 3, 'slots'); ok(r.start.names.every(n => n !== '-' && n.length > 4), 'names ' + r.start.names); ok(r.start.subs.every(s => /^LV 7 · FOLLOWING$/.test(s)), 'subs ' + r.start.subs);   // (the tutorial's level, TUT.followerLevel: 7 since build 2026-11-09s) ok(r.start.hp.every(x => x === '100%'), 'hp ' + r.start.hp); same(r.start.thumbs, 3, 'pictures'); same(r.start.info, 3, 'info buttons');
            ok(r.start.hpn.every(h => h[0] && h[0] === h[1] && /^\d+\/\d+$/.test(h[0]) && h[2] === 'HP' && h[3]), 'the HP numbers in each card\'s health bar (the owner: "a better way to keep track of the followers\' lives"): ' + JSON.stringify(r.start.hpn));
            if (!wide) same(r.place.aboveDock, true, 'over the dock'); same(r.place.overPod, false, 'the bar is over the BATTLE chip'); same(r.place.dockShown, wide, 'the dock'); same(r.place.onScreen, true, 'on the screen'); if (wide) { same(r.place.stacked, true, 'the corners layout: the three cards are a strip side by side right of the orders and the dock (build 2026-11-12g)'); ok(r.place.w >= 280 && r.place.h >= 50 && r.place.h <= 70, 'strip size ' + r.place.w + 'x' + r.place.h); } else { same(r.place.centred, true, 'centred'); ok(r.place.w >= 300 && r.place.h >= 28 && r.place.h <= 80, 'size ' + r.place.w + 'x' + r.place.h); } same(r.place.overTool, false, 'over the battle tool');   // (a phone's cards have no picture: shorter)   // (a phone's cards have no picture: shorter)
        });
        check(w + ': each card has a thin XP bar under its health bar, as long as the level is done (a recruit\'s empty), it says in its title how far the follower is from evolving, it breathes in the level before the evolution, and it flashes when XP comes in, and the bar stays inside its card', () => {
            ok(r.xp, 'no xp probe'); same(r.xp.widths[0], '0%', 'a recruit: nothing in its level'); same(r.xp.widths[1], Math.round(85 / 127 * 100) + '%', 'level 6 with 85 of 127'); same(r.xp.widths[2], Math.round(100 / 169 * 100) + '%', 'level 7 with 100 of 169');
            same(r.xp.shown.join(), 'true,true,true', 'the bars are on the cards'); same(r.xp.hpBelow.join(), 'true,true,true', 'under the health bar'); same(r.xp.inside.join(), 'true,true,true', 'inside the card');
            ok(/LV 6/.test(r.xp.titles[1]) && /85 \/ 127 XP/.test(r.xp.titles[1]) && /EVOLVES AT LV 8 · 2 LEVELS · 211 XP TO GO/.test(r.xp.titles[1]), 'the title: ' + r.xp.titles[1]); ok(/EVOLVES AT LV 8 · 1 LEVEL · 69 XP TO GO/.test(r.xp.titles[2]), 'level 7: ' + r.xp.titles[2]);
            same(r.xp.soon.join(), 'false,false,true', 'only the one in the last level before it evolves breathes'); same(r.xp.gain0.join(), 'false,false,false', 'no flash before XP came in'); same(r.xp.gain.join(), 'false,true,false', 'the card that got XP flashes'); same(r.xp.wAfter, Math.round(105 / 127 * 100) + '%', 'and its bar grew');
        });
        if (wide) check(w + ': PICK, THEN OPEN (build 2026-11-13j): the first tap on a squad card picks the follower and the card itself greys and becomes the button, EQUIPMENT / STRATEGY, the member\'s card shut; a second tap opens the member\'s card; a tap on the open one lets it go; a press elsewhere turns the card back, the member still picked', () => {
            const P = r.peek; ok(P, 'no probe');
            same(P.first, '1|false|true|flex:EQUIPMENT / STRATEGY\u25b2|true', 'the first tap (picked, its card shut, the card the button, covering it)');
            same(P.second, '1|true|false||', 'the second tap: its card open'); same(P.third, '0|false|false||', 'a tap on the open one');
            same(P.away, '1|false|false||', 'a press elsewhere');
        });
        check(w + ': a tap on a card selects that follower (a ring under it, the tool says who: ORDERS TO the member; a phone: SEL 1) and a second tap lets it go; HOLD posts the squad where the player is (the bar shows three open slots, a message says the room); a tap on an open slot opens the roster', () => {
            same(r.tap.sel, 1, 'selected'); same(r.tap.cls, true, 'the card is not marked'); if (wide) { ok(r.tap.to && r.tap.to !== '3 FOLLOWING' && r.tap.name.length > 4, 'the tool names the picked member: ' + r.tap.to); same(r.tap.fly, true, 'the member\'s card does not open beside the stack'); same(r.tap.after.join(), '0,false,3 FOLLOWING,false', 'a second tap: ALL, and the card goes'); } else same(r.tap.after.slice(0, 2).join(), '0,false', 'a second tap');
            same(r.hold.names.join(), '-,-,-', 'the bar after HOLD'); same(r.hold.posted, 3, 'posted'); ok(r.hold.rooms.split(',').every(x => x === r.hold.room), 'rooms ' + r.hold.rooms + ' vs ' + r.hold.room); ok(r.hold.open.split(',').every(x => x === 'block'), 'open slots ' + r.hold.open); ok(r.hold.text.some(t => /^HOLD/.test(t)), 'said ' + r.hold.text);
            same(r.openSlot.roster, 'roster', 'an open slot does not open the roster');
        });
        check(w + ': recruiting fills the open slots (three in the squad, the fourth holds the Crystal Chamber); the roster\'s cards say HOLDING · the room and carry a POST tag, the squad\'s say FOLLOWING; its summary counts the squad', () => {
            same(r.recruit.members, 3, 'the squad'); same(r.recruit.posted, 4, 'posted (the three held, and the fourth recruit)'); same(r.recruit.fourth, 'lab_hallway', 'the fourth recruit'); same(r.recruit.names.filter(n => n !== '-').length, 3, 'the bar');
            const posted = r.roster.cards.filter(c => /^HOLDING · /.test(c.st)); same(posted.length, 4, 'cards that say the room'); ok(posted.every(c => /POST/.test(c.tags)), 'a POST tag'); ok(r.roster.cards.filter(c => /^FOLLOWING/.test(c.st)).length === 3, 'FOLLOWING cards'); ok(/^SQUAD 3\/3 · 4 POSTED/.test(r.roster.summary), 'summary ' + r.roster.summary);
        });
    }
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
