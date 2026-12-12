// THE TECHNICIANS' ABILITIES and the electric technician's KINETIC LAUNCHER (js/techabilities.js; docs/TECHNICIANS.md).
// ASKED: "Implement the complete Level 1 update [...] The HUD must use the same underlying ability logic as world interactions", then, for the electric technician: "the kinetic launcher should do a set amount of damage to the follower, but
// a more proportionate damage to the enemy. It should also have the map exploration mode as a secondary feature that is permanent, and you need to have some sort of check for a spot where it can be deployed [...] have a little
// notification or highlighted area near the catwalk [...] and have it be clickable, and the player can engage with the electric technician, and he can set up the kinetic launcher."
// The logic runs in the sandbox (stepping the frames the game would); the chip, the prompt and the taps in the real browser (no Chromium: it says so and passes).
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

// The real page: an electric technician in the squad, its chip, the prompt, a throw by taps on the canvas, a launcher site's label and a tap on it.
const SCRIPT = `<script>${FOE}</script><script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, $ = function(s){ return document.querySelector(s); }, step = function(n){ for (var i = 0; i < n; i++) render(); };
  canvas.setPointerCapture = function(){};   // (a synthetic pointer is not a real one: capturing it throws)
  var tapAt = function(x, y){ var r = canvas.getBoundingClientRect(), cx = r.left + x * r.width / canvas.width, cy = r.top + y * r.height / canvas.height, o = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 7, isPrimary: true };
      canvas.dispatchEvent(new PointerEvent('pointerdown', o)); canvas.dispatchEvent(new PointerEvent('pointerup', o)); };
  var rect = function(e){ if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  try {
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart(); await wait(300);
    gameState.running = true; crystalMenuOpen = false; selectedUnits.clear();
    var t = followers[0]; t.element = 'electric'; t.role = 'camper'; t.evolved = undefined; followers.slice(1).forEach(function(f){ f.role = 'brawler'; }); step(12); partyTick();   // (the squad the page starts with has random roles: one could be a technician with a chip of its own)
    var chip = $('#squadBar .sb-slot.has-ab .sb-ab');
    out.chip0 = chip ? [chip.textContent, chip.className, $$cards()] : null;
    function $$cards(){ return Array.prototype.slice.call(document.querySelectorAll('#squadBar .sb-slot.has-ab')).length; }
    t._abReadyAt = frame; step(7); partyTick();
    out.chip1 = chip ? chip.textContent : null;
    // the chip away from any site: no aim, and it says why (the throw at an enemy is removed: build 2026-11-17et)
    floatingTexts.length = 0; chip.dispatchEvent(new MouseEvent('click', { bubbles: true })); step(2);
    out.aim = { on: document.body.classList.contains('tech-aiming'), said: floatingTexts.map(function(q){ return q.text; }).join(' | '), chip: chip.textContent };
    // THE SITE: near it, its label; a tap on the label and the technician sets a launcher up
    actors = actors.filter(function(a){ return !(!!a && !!a.isRival); }); var s = _fp.F.launchSites.find(q => q.id === 'site_arena_catwalk'); player.x = player.targetX = player.visualX = s.at[0] - 2; player.y = player.targetY = player.visualY = s.at[1] + 1; player.fpPath = null;
    for (var k = 0; k < followers.length; k++) { followers[k].x = player.x + 0.4 * k; followers[k].y = player.y + 1; followers[k].attackOrder = null; }
    step(3);
    var L = _techLabels[s.id]; out.label = !!L;
    if (L) tapAt(L.x + L.w / 2, L.y + L.h / 2); step(1);
    out.setup0 = !!t._siteWork;
    for (var j = 0; j < 1600 && !techLauncherAt(s.id); j++) step(1);
    out.installed = techLauncherAt(s.id); out.saved = facilitySaveCollect().launchers;
    step(2); L = _techLabels[s.id]; if (L) tapAt(L.x + L.w / 2, L.y + L.h / 2); step(1);
    out.preview = { mode: techAim && techAim.mode, riding: !!(player._launchLoad || player._flight) };   // (A LIFT: the tag again and you ride it)
    for (var u = 0; u < 900 && !(partyRoomAt(player.x, player.y) === 'catwalks' && !player._flight); u++) step(1);
    out.up = partyRoomAt(player.x, player.y); techAimCancel(true);
  } catch (err) { out.err = String(err && err.stack || err); }
  var pre = document.createElement('pre'); pre.id = '__ta'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2000); });</script></body>`;
function measure(w, h) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ta-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => SCRIPT));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=60000', '--dump-dom', require('./domstub.js').testPage('file://' + file)], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 150000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e && e.stdout) || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ta">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?oldsewers')   /* (THE OLD SEWERS, gone from the game since 2026-12-07: THE UNDERGROUND in their place, tests/underground.js; their code is held here with the suites' switch, js/facilitymap.js OLD_SEWERS_ON) */);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;');
    run(`globalThis.__cell = (room, k) => { const cs = partyRoomCells(room); return cs[Math.floor(cs.length * (k === undefined ? 0.5 : k))]; };
        globalThis.__fresh = (els) => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); floatingTexts.length = 0; techAim = null;
            player.x = player.targetX = player.visualX = __cell('arena')[0]; player.y = player.targetY = player.visualY = __cell('arena')[1];
            els.forEach((el, i) => { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; f.health = f.maxHealth = 400; f.currentWill = 1e5; f.x = player.x + 0.5 + i * 0.3; f.y = player.y + 0.5; f.role = i === 0 ? 'camper' : 'brawler'; });
            partyTick(); techAbilityTick(); return followers.slice(); };
        globalThis.__step = (n) => { for (let i = 0; i < n; i++) { frame++; techAbilityTick(); for (const f of followers.slice()) if (!f.dead) updateNPC(f); } };
        globalThis.__foe = (function (mk) { return (x, y) => { const e = mk(crystal.x, crystal.y, { exact: true }); e.x = x; e.y = y; e.update = () => {}; e.health = e.maxHealth = 5000; e.provoked = true; return e; }; })(globalThis.__foe);`);

    group('ONE TABLE, ONE WAY IN (js/techabilities.js)');
    check('a technician (any element\'s, egg or evolved) has its element\'s ability: the electric one the KINETIC LAUNCHER (the other five: tests/techlevel1.js); a follower that is not a technician has none', () => {
        const r = J(`(function(){ const fs = __fresh(['electric', 'fire']); const o = {};
            o.built = Object.keys(TECH_ABILITIES).join(); o.tech = (techAbilityOf(fs[0]) || {}).id; o.brawler = techAbilityOf(fs[1]);
            fs[0].evolved = 'hovershell'; o.evolved = (techAbilityOf(fs[0]) || {}).id; fs[0].evolved = undefined;
            return o; })()`);
        ok(/^electric(,|$)/.test(r.built), 'the abilities built: ' + r.built); same(r.tech, 'kinetic_launcher', 'the electric technician'); same(r.evolved, 'kinetic_launcher', 'as a Hover Shell'); same(r.brawler, null, 'a brawler');
    });
    check('the first wait: a technician that joins the squad waits 60 s ("the 60-second initial squad wait"), and again after leaving and coming back; one not in the squad cannot use it', () => {
        const r = J(`(function(){ const fs = __fresh(['electric']), t = fs[0], o = {}; o.wait = techReadyIn(t); o.can = techAbilityCan(t).why;
            t._abReadyAt = frame; o.ready = techAbilityCan(t).ok;
            partyPost(t, partyRoomOf(t), true); techAbilityTick(); o.posted = techAbilityCan(t).why;
            partyCall(t, true); techAbilityTick(); o.back = Math.round(techReadyIn(t) / 60); return o; })()`);
        same(r.wait, 3600, 'the first wait (frames)'); ok(/READY IN 60 S/.test(r.can), 'it can be used at once: ' + r.can); same(r.ready, true, 'after the wait'); same(r.posted, 'NOT IN THE SQUAD', 'a posted technician'); same(r.back, 60, 'back in the squad: the wait again');
    });

    group('THE KINETIC LAUNCHER: NO THROW AT ENEMIES');
    check('THE THROW AT AN ENEMY IS REMOVED (build 2026-11-17et; the owner, 2026-11-28: "Remove it"; the note of 2026-11-20: "Combat mode [...] is removed entirely"): the ability has no aim; asked to throw, it refuses, nobody flies, the enemy is not hurt and no wait is set; its chip with no site near says so and puts no aim up', () => {
        const r = J(`(function(){ const fs = __fresh(['electric', 'core']), t = fs[0], g = fs[1]; t._abReadyAt = frame; const e = __foe(t.x + 3, t.y + 0.4), o = {}, h0 = e.health;
            o.aim = TECH_ABILITIES.electric.aim.length; o.old = techLaunchAt(t, g, e); o.use = techAbilityUse(t, { follower: g, enemy: e }); __step(40);
            o.fly = !!(g._launchLoad || g._flight); o.hurt = h0 - e.health; o.cool = techReadyIn(t); floatingTexts.length = 0; o.chip = techChipTap(t); o.aimUp = techAimActive(); o.said = floatingTexts.map(q => q.text).join(' | '); return o; })()`);
        same(r.aim, 0, 'its aim'); same(r.old.ok, false, 'the old call'); ok(/NO LONGER THROWS AT ENEMIES/.test(r.old.why), r.old.why); same(r.use.ok, false, 'used'); same(r.fly, false, 'someone flew'); same(r.hurt, 0, 'the enemy'); same(r.cool, 0, 'a wait');
        same(r.chip, false, 'the chip'); same(r.aimUp, false, 'an aim'); ok(/NO LAUNCHER SITE NEAR/.test(r.said), 'what it says: ' + r.said);
    });

    group('THE KINETIC LAUNCHER: EXPLORATION (a launcher site, the Arena Catwalk, the catwalks\' LEDGE: the one way down since build 2026-11-07qq)');
    check('the map has a launcher site in the arena that reaches the catwalks (the launcher\'s spot on the arena floor, the landing on the catwalks) and the catwalks\' LEDGE down (stepped off on the catwalks, landed on in the arena, in sight below the deck), all on tiles a body can stand on; the site has no broken section any more; nobody walks from one floor to the other', () => {
        const r = J(`(function(){ const s = _fp.F.launchSites.find(q => q.id === 'site_arena_catwalk'), L = (_fp.F.ledges || []).find(q => q.id === 'ledge_catwalks'), at = (p) => partyRoomAt(p[0], p[1]); return { n: _fp.F.launchSites.length, id: s.id, rooms: [at(s.at), at(s.land), at(L.at), at(L.to)], stand: [s.at, s.land, L.at, L.to].every(p => facilityStandOk(p[0], p[1])),
            broken: [s.drop, s.dropTo].join(), ledges: _fp.F.ledges.length, out: L.at[0] - L.to[0],
            up: facilityPath(s.at[0], s.at[1], s.land[0], s.land[1]) === null, down: facilityPath(s.land[0], s.land[1], s.at[0], s.at[1]) === null, errs: facilityValidate(_fp.F).errors.filter(x => /launcher site|ledge/.test(x)) }; })()`);
        same(r.n, 2, 'sites (the arena catwalk, and the Sewers\' collapsed tunnel: tests/sewerquest.js)'); same(r.id, 'site_arena_catwalk', 'the site'); same(r.rooms.join(), 'arena,catwalks,catwalks,arena', 'where its points are (the launcher, its landing, the ledge, under it)'); same(r.stand, true, 'a point a body cannot stand on');
        same(r.broken, ',', 'the site still has its broken section'); same(r.ledges, 1, 'ledges');   // (and the Nest's shelf's from build 2026-11-12a till the Nest went, 2026-12-11) ok(r.out >= 3.5, 'the ledge lands too close under the deck, where the camera cannot see: ' + r.out); same(r.up, true, 'a walk up'); same(r.down, true, 'a walk down'); same(r.errs.length, 0, 'the validator: ' + r.errs);
    });
    check('setting a launcher up: it takes an electric technician in the squad, which walks to the site and works there; then the launcher is there for good (saved, and put back from a save), its XP given once; a second one is refused', () => {
        const r = J(`(function(){ const o = {}, s = _fp.F.launchSites.find(q => q.id === 'site_arena_catwalk'); _fp.launchers = new Set();
            let fs = __fresh(['core', 'fire']); o.none = techSiteSetup(s).why;
            fs = __fresh(['electric', 'core']); const t = fs[0]; t.x = s.at[0] - 4; t.y = s.at[1]; const xp0 = t.xp || 0; o.use = techSiteSetup(s).ok; o.busyChip = techChipState(t).text;
            for (let i = 0; i < 1500 && !techLauncherAt(s.id); i++) __step(1);
            o.installed = techLauncherAt(s.id); o.xp = (t.xp || 0) - xp0; o.saved = facilitySaveCollect().launchers; o.again = techSiteSetup(s).why;
            techLaunchersApply([]); o.cleared = techLauncherAt(s.id); techLaunchersApply(['site_arena_catwalk', 'nowhere']); o.applied = techLaunchersSnapshot(); return o; })()`);
        same(r.none, 'SETTING IT UP NEEDS AN ELECTRIC TECHNICIAN IN YOUR SQUAD', 'no electric technician'); same(r.use, true, 'the set-up'); same(r.busyChip, '⚡ SETTING UP', 'the chip while it works');
        same(r.installed, true, 'not set up'); same(r.xp, 100, 'its XP'); same(r.saved.join(), 'site_arena_catwalk', 'the save'); same(r.again, 'A LAUNCHER IS ALREADY HERE', 'a second one');
        same(r.cleared, false, 'a save without it'); same(r.applied.join(), 'site_arena_catwalk', 'a save with it (and an unknown site left out)');
    });
    check('THE LIFT (build 2026-11-17et; the owner, 2026-11-28: "only propel the player upwards like an elevator, but it will launch them still"; "You and followers"): the arena\'s launcher stands at the foot of the catwalks and lands one cell over, a floor up; you ride it in an arc; your squad follows you up one at a time and is your squad still (nobody posted); up there it will not take you again; you jump down by the LEDGE and they come after you', () => {
        const r = J(`(function(){ const o = {}, s = _fp.F.launchSites.find(q => q.id === 'site_arena_catwalk'); techLaunchersApply(['site_arena_catwalk']); const fs = __fresh(['electric', 'core', 'fire']);
            o.geo = [s.lift, s.rider, s.pocket, Math.hypot(s.land[0] - s.at[0], s.land[1] - s.at[1]), partyRoomAt(s.at[0], s.at[1]), partyRoomAt(s.land[0], s.land[1]), facilityHeightAt(s.land[0], s.land[1], _fp.F) > facilityHeightAt(s.at[0], s.at[1], _fp.F)];
            player.x = player.targetX = player.visualX = s.at[0] - 2; player.y = player.targetY = player.visualY = s.at[1]; player.fpPath = null; fs.forEach((f, i) => { f.x = player.x - 0.5 * i; f.y = player.y + 1; f.health = f.maxHealth = 1e5; });
            const up = _pComp(s.land[0], s.land[1]); o.ride = techSiteRide(s).ok; let peak = 0, t = 0; for (; t < 1200 && !(_pComp(player.x, player.y) === up && !player._flight); t++) { _simStep(false); if (player._flight) peak = Math.max(peak, techFlightLift(player)); }
            o.youUp = partyRoomAt(player.x, player.y); o.peak = Math.round(peak); o.again = techSiteRide(s).why; let one = 0;
            for (t = 0; t < 4000 && !partyMembers().every(f => _pComp(f.x, f.y) === up && !f._flight); t++) { _simStep(false); one = Math.max(one, partyMembers().filter(f => f._flight && f._flight.kind === 'site').length); }
            o.squad = partyMembers().map(f => partyRoomAt(f.x, f.y) + (f.post ? ':posted' : '')).join(); o.n = partyMembers().length; o.oneAtATime = one;
            const L = _fp.F.ledges.find(q => q.id === 'ledge_catwalks'); o.jump = techLedgeJump(L).ok; for (t = 0; t < 2400 && !(partyRoomAt(player.x, player.y) === 'arena' && !player._flight); t++) _simStep(false);
            for (t = 0; t < 6000 && !partyMembers().every(f => partyRoomAt(f.x, f.y) === 'arena' && !f._flight); t++) _simStep(false); o.down = partyMembers().map(f => partyRoomAt(f.x, f.y)).join(); return o; })()`);
        same(JSON.stringify(r.geo), JSON.stringify([true, true, false, 1, 'arena', 'catwalks', true]), 'the site: a lift with a rider, one cell over, from the arena up to the catwalks');
        same(r.ride, true, 'the ride'); same(r.youUp, 'catwalks', 'where you came down'); ok(r.peak > 100, 'the arc: ' + r.peak); same(r.again, 'YOU ARE UP THERE ALREADY', 'again from up there');
        same(r.n, 3, 'the squad'); same(r.squad, 'catwalks,catwalks,catwalks', 'the squad up, nobody posted'); same(r.oneAtATime, 1, 'in the air at once');
        same(r.jump, true, 'the ledge'); same(r.down, 'arena,arena,arena', 'the squad down after you');
    });

    check('THE LEDGE for you (the owner: "a ledge that goes down that the player can only move to jump off of to get down"): up on the catwalks, walking onto it jumps you down to where it lands, one way; its tag (▼ LEDGE) shows only up there, near it, and a tap on it walks you there; down in the arena it does nothing; it is drawn: the deck\'s rail stops for it and arrows point down', () => {
        const r = J(`(function(){ const o = {}, L = _fp.F.ledges.find(q => q.id === 'ledge_catwalks'), __pstep = n => { for (let i = 0; i < n; i++) { frame++; facilityPlayerStep(); techAbilityTick(); } }, put = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; player._flight = null; player._dropSite = null; };
            put(L.at[0], L.at[1] - 3); __pstep(2); o.up = !player._flight && partyRoomAt(player.x, player.y);
            o.walk = facilityWalkTo(L.at[0], L.at[1]); let jumped = false; for (let i = 0; i < 400 && !(jumped && !player._flight); i++) { __pstep(1); if (player._flight && player._flight.kind === 'drop') jumped = true; }
            o.jumped = jumped; o.landed = [partyRoomAt(player.x, player.y), Math.round(Math.hypot(player.x - L.to[0], player.y - L.to[1]) * 10) / 10];
            put(L.to[0], L.to[1]); __pstep(5); o.belowStays = !player._flight && partyRoomAt(player.x, player.y);
            put(L.at[0] - 0.2, L.at[1] - 2.5); canvas.width = 1280; canvas.height = 860; techDrawOverlay(); o.tag = !!_techLabels['ledge:' + L.id]; const lab = _techLabels['ledge:' + L.id];
            o.tap = lab ? techSiteTap(lab.x + lab.w / 2, lab.y + lab.h / 2) : false; o.going = player._dropSite; for (let i = 0; i < 400 && !player._flight; i++) __pstep(1); o.tapJump = !!player._flight && player._flight.kind === 'drop';
            for (let i = 0; i < 120 && player._flight; i++) __pstep(1); put(L.to[0], L.to[1]); techDrawOverlay(); o.noTagBelow = !_techLabels['ledge:' + L.id];
            const list = []; techDrawItems(list); o.item = list.some(q => q.kind === 'ledge'); o.gap = _fp.items.some(i => i.fp === 'wall' && i.scaffold && i.gap); put(crystal.x - 2, crystal.y + 5); return o; })()`);
        same(r.up, 'catwalks', 'not up there'); same(r.walk, true, 'no walk to the ledge'); same(r.jumped, true, 'walking onto the ledge did not jump you'); same(r.landed[0], 'arena', 'where you came down'); ok(r.landed[1] < 0.6, 'not where the ledge lands: ' + r.landed[1]);
        same(r.belowStays, 'arena', 'the ledge did something from below'); same(r.tag, true, 'no tag up there'); same(r.tap, true, 'the tag did not take the tap'); same(r.going, 'ledge_catwalks', 'the tap did not send you to the ledge'); same(r.tapJump, true, 'the tap did not end in the jump'); same(r.noTagBelow, true, 'a tag down in the arena');
        same(r.item, true, 'the ledge is not drawn'); same(r.gap, true, 'the deck\'s rail does not stop for the ledge');
    });
    check('THE LAUNCHER IS SUBTLE (asked: "it shouldn\'t automatically lock me into jumping up to the next level. It should remain subtle and uninterruptive"): coming near a site says nothing; its tag is small and still; only a tap on the tag is the site\'s (a tap on the floor round it walks); the launcher never holds you: its tag sends you to ride it, and a walk anywhere else calls that off', () => {
        const r = J(`(function(){ const o = {}, s = _fp.F.launchSites.find(q => q.id === 'site_arena_catwalk'); techLaunchersApply(['site_arena_catwalk']); const fs = __fresh(['electric', 'core']), g = fs[1]; techAimCancel(true);
            player.x = player.targetX = player.visualX = s.at[0] - 9; player.y = player.targetY = player.visualY = s.at[1]; __step(2); floatingTexts.length = 0;
            player.x = player.targetX = player.visualX = s.at[0] - 2; player.y = player.targetY = player.visualY = s.at[1] + 1; player.fpPath = null; g.x = player.x + 0.5; g.y = player.y + 0.5; __step(3);
            o.said = floatingTexts.map(t => t.text).filter(t => /LAUNCHER|SITE|TAP/.test(t)).join(' | ');
            techDrawOverlay(); const L = _techLabels[s.id], p = _techScr(s.at[0], s.at[1]); o.tag = L ? [L.h, L.w < 200] : null;
            o.floor = techSiteTap(p.x, p.y - 10); o.floorAim = techAimActive();
            o.onTag = techSiteTap(L.x + L.w / 2, L.y + L.h / 2); o.aim = techAim && techAim.mode; o.riding = !!(player._launchLoad && player._launchLoad.site === s.id);   /* (A LIFT, build 2026-11-17et: its tag, one tap, and you ride it: no aim to hold you) */
            o.walkOff = facilityWalkTo(s.at[0] - 4, s.at[1] + 2); o.off = !player._launchLoad; player._launchLoad = null; player.fpPath = null; return o; })()`);
        same(r.said, '', 'something was said coming near the site'); same(JSON.stringify(r.tag), '[20,true]', 'the tag is not small');
        same(r.floor, false, 'a tap on the floor at the site was taken'); same(r.floorAim, false, 'a tap on the floor aimed the launcher');
        same(r.onTag, true, 'a tap on the tag was not taken'); same(r.aim, null, 'the tag put an aim up'); same(r.riding, true, 'the tag did not send you to the lift');
        same(r.walkOff, true, 'a walk elsewhere'); same(r.off, true, 'a walk elsewhere did not call the ride off');
        ok(/techAimTap\(_ax, _ay\) === false\) handleInput\(_ax, _ay\)/.test(rd('js/input.js')), 'the stray tap is not an ordinary tap afterwards');
        ok(!/TAP THE MARKED SPOT/.test(rd('js/techabilities.js')), 'the approach notice is still in the code');
    });

    group('THE AIM AND THE CODE THAT CARRIES IT');
    check('a launcher that sends followers (the Sewers\', not a lift) aims: its aim asks for a follower, a tap on a squad card picks one, the aim again or Escape calls it off; the launcher\'s own chip puts no aim up (build 2026-11-17et)', () => {
        const r = J(`(function(){ const fs = __fresh(['electric', 'core']), t = fs[0], g = fs[1], o = {}; t._abReadyAt = frame; const s = _fp.F.launchSites.find(q => !q.lift);
            o.chip = techChipTap(t); o.chipAim = techAimActive(); o.text = techChipState(t).text;
            techAim = { mode: 'site', f: null, ab: TECH_ABILITIES.electric, site: s.id, step: 0, picks: {} }; o.need0 = techAimNeed(); o.prompt0 = techAimPrompt();
            techAimCancel(true); o.off = techAimActive(); return o; })()`);
        same(r.chip, false, 'the chip'); same(r.chipAim, false, 'the chip put an aim up'); same(r.text, '⚡ LAUNCH', 'the chip reads'); same(r.need0, 'follower', 'the site\'s aim'); ok(/KINETIC LAUNCHER/.test(r.prompt0), r.prompt0); same(r.off, false, 'called off');
        const P = rd('js/party.js'), T = rd('js/techabilities.js');
        ok(/if \(f && hit\.ab\) \{[^\n]*\n[^\n]*else if \(typeof techChipTap === "function"\) techChipTap\(f\)/.test(P) && /techAimActive\(\) && typeof techAimPickFollower === "function" && techAimPickFollower\(f\)/.test(P), 'the squad card does not route to the aim');
        ok(/e\.key === "Escape" && techAim\) techAimCancel\(\)/.test(T), 'Escape');
    });
    check('the code carries it the same way everywhere: the canvas press goes to the aim first; a site takes a tap; a flyer is moved by its flight alone, never jostled, never firing a move; the routing knows its walks; the ring\'s far taps do nothing; a slow tap on an open ring is still its tap; a held key does not repeat', () => {
        const I = rd('js/input.js'), G = rd('js/game.js'), N = rd('js/npc.js'), E = rd('js/evolution.js'), FP = rd('js/facilityplay.js');
        ok(/_techAimPressed = false; if \(typeof techAimActive === "function" && techAimActive\(\)\) \{ _techAimPressed = true; isPressing = false; (if \(typeof techAimPathStart === "function"\) techAimPathStart\(pressX, pressY\); )?return; \}/.test(I), 'the press');   // (FAULTLINE's aim: the press, still the aim's first, also starts its path)
        ok(/if \(_techAimPressed\) \{ _techAimPressed = false;[^\n]*techAimTap\(_ax, _ay\)/.test(I), 'the release'); ok(/techSiteTap\(ex, ey\)\) return;/.test(I), 'a site\'s tap');
        ok(I.indexOf('_techAimPressed = false; if (typeof techAimActive') < I.indexOf('if (commandPendingTap) return;'), 'the aim is not before the ring');
        ok(/if \(relDist > 18 && relDist <= _ringReach\)/.test(I), 'far taps on the ring'); ok(/&&!_targetPressed&&!commandPendingTap\)/.test(G), 'a slow tap on an open ring');
        ok(/if \(actor\._flight && typeof techFlightStep === "function" && techFlightStep\(actor\)\) return;/.test(N), 'the flight in updateNPC'); ok(/techStepOverride\(actor\)\) return;/.test(N), 'the walks');
        ok(/if \(_a\._flight \|\| _b\._flight\) continue;/.test(G), 'the separation'); ok(/if \(!f \|\| f\.dead \|\| f\._flight\) continue;/.test(E), 'a move from the air'); ok(/if \(a\._fpWalkGoal\) gs\.push\(a\._fpWalkGoal\);/.test(FP), 'the routing');
        ok(/techFlightLift\(obj\.actor\)/.test(G) && /techDrawItems\(drawList\)/.test(G) && /techDrawOverlay\(\)/.test(G) && /techAbilityTick\(\)/.test(G), 'the game loop');
        for (const [f, k] of [['js/serum.js', 'q'], ['js/stations.js', 'e']]   /* (and js/specimen.js, till the Specimens went, 2026-12-11) */) ok(new RegExp('e && !e\\.repeat && \\(e\\.key === "' + k + '"').test(rd(f)), f + ' repeats a held key');
        ok(!/shadowBlur/.test(rd('js/techabilities.js')), 'shadowBlur');
    });

    group('THE CHIP, THE PROMPT AND THE TAPS (real browser)');
    const r = measure(1180, 820);
    if (r === null) console.log('  (no Chromium here: skipped)');
    else {
        check('1180x820: the instrument ran', () => { ok(r, 'the probe produced nothing'); same(r.err, undefined, 'the probe threw'); });
        if (r && !r.err) {
            check('the electric technician\'s card has the chip, waiting 60 s at first, then LAUNCH; the other cards have none', () => {
                ok(r.chip0 && /⚡ 60 S/.test(r.chip0[0]) && /wait/.test(r.chip0[1]), 'the chip at first: ' + JSON.stringify(r.chip0)); same(r.chip0[2], 1, 'cards with a chip'); same(r.chip1, '⚡ LAUNCH', 'ready');
            });
            check('a tap on the chip away from any launcher site puts no aim up and says there is none near (the throw at an enemy is removed, build 2026-11-17et)', () => {
                same(r.aim.on, false, 'aiming'); ok(/NO LAUNCHER SITE NEAR/.test(r.aim.said), 'what it says: ' + r.aim.said); same(r.aim.chip, '⚡ LAUNCH', 'the chip');
            });
            check('near the launcher site its label shows; a tap on it sends the technician to set a launcher up, there for good and saved; a tap on it then is the ride: you are launched up onto the Arena Catwalk (a lift, build 2026-11-17et)', () => {
                same(r.label, true, 'no label near the site'); same(r.setup0, true, 'the tap did not start the set-up'); same(r.installed, true, 'not set up'); same((r.saved || []).join(), 'site_arena_catwalk', 'the save');
                same(r.preview.mode, null, 'an aim'); same(r.preview.riding, true, 'the ride'); same(r.up, 'catwalks', 'where you came down');
            });
        }
    }
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
