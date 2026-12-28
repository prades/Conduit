// THE TECHNICIANS' ABILITIES (js/techabilities.js; docs/TECHNICIANS.md). The electric technician's KINETIC LAUNCHER is REMOVED outright (2026-12-18; the owner: "the kinetic launcher is just removed"):
// it has no map ability, no chip, no INFO section; the ASKED below is history.
// ASKED: "Implement the complete Level 1 update [...] The HUD must use the same underlying ability logic as world interactions", then, for the electric technician: "the kinetic launcher should do a set amount of damage to the follower, but
// a more proportionate damage to the enemy. It should also have the map exploration mode as a secondary feature that is permanent, and you need to have some sort of check for a spot where it can be deployed [...] have a little
// notification or highlighted area near the catwalk [...] and have it be clickable, and the player can engage with the electric technician, and he can set up the kinetic launcher."
// LAUNCHER SITES ARE REMOVED (2026-12-18; the owner: "Remove that launcher site on the arena floor, launcher sites don't exist"): the map has none, nothing offers one, the launcher's chip is not shown,
// and a save that names one loads without it. The catwalks' LEDGE stays (its checks below).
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

// The real page: an electric technician in the squad has no chip; where the arena's launcher site was there is no label, and a tap there sets nothing up.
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
    out.chips = document.querySelectorAll('#squadBar .sb-slot.has-ab').length; out.state = techChipState(t); out.ability = (techAbilityOf(t) || {}).id;
    t._abReadyAt = frame; step(7); partyTick();
    out.chips1 = document.querySelectorAll('#squadBar .sb-slot.has-ab').length;
    // WHERE THE SITE WAS (the arena's rim under the catwalks' railing, tile 50, 51): no label, and a tap there sets nothing up
    actors = actors.filter(function(a){ return !(!!a && !!a.isRival); }); var at = [50, 51]; player.x = player.targetX = player.visualX = at[0] - 2; player.y = player.targetY = player.visualY = at[1] + 1; player.fpPath = null;
    for (var k = 0; k < followers.length; k++) { followers[k].x = player.x + 0.4 * k; followers[k].y = player.y + 1; followers[k].attackOrder = null; }
    step(3);
    out.sites = _fp.F.launchSites.length; out.labels = Object.keys(_techLabels).filter(function(k){ return !/^(ledge|climb):/.test(k); });
    var p = _techScr(at[0], at[1]); floatingTexts.length = 0; tapAt(p.x, p.y - 34); step(2);   // (where its tag stood, over the spot)
    out.setup = followers.some(function(f){ return !!f._siteWork; }); out.riding = !!(player._launchLoad || player._flight); out.said = floatingTexts.map(function(q){ return q.text; }).filter(function(x){ return /LAUNCH|SITE/.test(x); }).join(' | ');
    out.saved = facilitySaveCollect().launchers; out.aim = document.body.classList.contains('tech-aiming');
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
    check('a technician (any element\'s, egg or evolved) has its element\'s ability (the six: tests/techlevel1.js); THE ELECTRIC TECHNICIAN HAS NONE (the KINETIC LAUNCHER is removed outright, 2026-12-18; the owner: "the kinetic launcher is just removed"), as an egg and as the Manta Ray; a follower that is not a technician has none', () => {
        const r = J(`(function(){ const fs = __fresh(['electric', 'fire', 'core']); const o = {}; fs[2].role = 'camper';
            o.built = Object.keys(TECH_ABILITIES).join(); o.tech = techAbilityOf(fs[0]); o.brawler = techAbilityOf(fs[1]); o.core = (techAbilityOf(fs[2]) || {}).id;
            fs[0].evolved = 'hovershell'; o.evolved = techAbilityOf(fs[0]); fs[0].evolved = undefined;
            o.names = Object.keys(TECH_ABILITIES).map(k => TECH_ABILITIES[k].id + ' ' + TECH_ABILITIES[k].name + ' ' + TECH_ABILITIES[k].short).join(); o.fns = [typeof globalThis.techLaunchAt, typeof globalThis.techLauncherChip].join(); return o; })()`);
        ok(!/electric/.test(r.built), 'the abilities built: ' + r.built); same(r.tech, null, 'the electric technician'); same(r.evolved, null, 'as the Manta Ray'); same(r.brawler, null, 'a brawler'); same(r.core, 'photonic_shield', 'a core technician');
        ok(!/launch/i.test(r.names), 'an ability still named for a launcher: ' + r.names); same(r.fns, 'undefined,undefined', 'the launcher\'s calls');
    });
    check('the first wait: a technician that joins the squad waits 60 s ("the 60-second initial squad wait"), and again after leaving and coming back; one not in the squad cannot use it', () => {
        const r = J(`(function(){ const fs = __fresh(['core']), t = fs[0], o = {}; t.role = 'camper'; partyTick(); techAbilityTick(); o.wait = techReadyIn(t); o.can = techAbilityCan(t).why;
            t._abReadyAt = frame; o.ready = techAbilityCan(t).ok;
            partyPost(t, partyRoomOf(t), true); techAbilityTick(); o.posted = techAbilityCan(t).why;
            partyCall(t, true); techAbilityTick(); o.back = Math.round(techReadyIn(t) / 60); return o; })()`);
        same(r.wait, 3600, 'the first wait (frames)'); ok(/READY IN 60 S/.test(r.can), 'it can be used at once: ' + r.can); same(r.ready, true, 'after the wait'); same(r.posted, 'NOT IN THE SQUAD', 'a posted technician'); same(r.back, 60, 'back in the squad: the wait again');
    });

    group('THE KINETIC LAUNCHER IS REMOVED (2026-12-18; the owner: "the kinetic launcher is just removed")');
    check('the electric technician has NO map ability: nothing to use (it refuses, nobody flies, an enemy is not hurt, no wait is set), no chip, no aim from its card, no INFO section, no prompt; nothing it says names a launcher; the game\'s own steps run with it in the squad', () => {
        const r = J(`(function(){ const fs = __fresh(['electric', 'core']), t = fs[0], g = fs[1]; t.evolved = 'hovershell'; t._abReadyAt = frame; const e = __foe(t.x + 3, t.y + 0.4), o = {}, h0 = e.health;
            o.can = techAbilityCan(t); o.use = techAbilityUse(t, { follower: g, enemy: e }); __step(40);
            o.fly = !!(g._launchLoad || g._flight); o.hurt = h0 - e.health; o.cool = techReadyIn(t); floatingTexts.length = 0; o.chip = techChipTap(t); o.aimUp = techAimActive(); o.said = floatingTexts.map(q => q.text).join(' | ');
            o.state = techChipState(t); o.info = techAbilityInfo(t); o.card = (function(){ try { const u = typeof unitInfo === 'function' ? unitInfo(t) : null; return JSON.stringify(u || {}); } catch (x) { return 'threw ' + x.message; } })();
            o.threw = ''; try { partyTick(); techAbilityTick(); techAbilityLoaded(); for (let i = 0; i < 30; i++) _simStep(false); } catch (x) { o.threw = String(x && x.message || x); } t.evolved = undefined; return o; })()`);
        same(r.can.ok, false, 'it can be used'); same(r.can.why, 'NO ABILITY', 'why not'); same(r.use.ok, false, 'used'); same(r.fly, false, 'someone flew'); same(r.hurt, 0, 'the enemy'); same(r.cool, 0, 'a wait');
        same(r.chip, false, 'the chip'); same(r.aimUp, false, 'an aim'); same(r.state, null, 'its chip\'s state'); same(r.info, null, 'its INFO section'); same(r.threw, '', 'the game\'s steps threw');
        ok(!/LAUNCH/i.test(r.said + r.card), 'a launcher is still named: ' + r.said + ' ' + (r.card.match(/.{0,60}LAUNCH.{0,60}/i) || [''])[0]); ok(!/^threw/.test(r.card), r.card);
        const T = rd('js/techabilities.js'), page = rd('game.html') + rd('js/unitinfo.js') + rd('js/party.js') + rd('js/infodex.js');
        ok(!/^\s*electric:\s*\{/m.test(T), 'TECH_ABILITIES still has an electric row'); ok(!/KINETIC LAUNCHER|Kinetic Launcher/.test(page.replace(/\/\/[^\n]*/g, '')), 'the page, the INFO card, the squad bar or the index names the launcher');
    });

    group('LAUNCHER SITES ARE REMOVED (2026-12-18; the owner: "Remove that launcher site on the arena floor, launcher sites don\'t exist"); the catwalks\' LEDGE stays');
    check('the map has NO launcher site (the data, and the map the game plays); the validator has nothing to say of sites or ledges; the catwalks\' LEDGE is still there (stepped off on the catwalks, landed on in the arena, in sight below the deck, on tiles a body can stand on); nobody walks from one floor to the other', () => {
        const r = J(`(function(){ const L = (_fp.F.ledges || []).find(q => q.id === 'ledge_catwalks'), at = (p) => partyRoomAt(p[0], p[1]); return { data: FACILITY_MAP.launchSites.length, n: _fp.F.launchSites.length, rooms: [at(L.at), at(L.to)], stand: [L.at, L.to].every(p => facilityStandOk(p[0], p[1])),
            ledges: _fp.F.ledges.length, out: L.at[0] - L.to[0], up: facilityPath(L.to[0], L.to[1], L.at[0], L.at[1]) === null, down: facilityPath(L.at[0], L.at[1], L.to[0], L.to[1]) === null, errs: facilityValidate(_fp.F).errors.filter(x => /launcher site|ledge/.test(x)) }; })()`);
        same(r.data, 0, 'sites in the data'); same(r.n, 0, 'sites in the map'); same(r.rooms.join(), 'catwalks,arena', 'where the ledge\'s points are (the ledge, under it)'); same(r.stand, true, 'a point a body cannot stand on');
        same(r.ledges, 1, 'ledges');   // (and the Nest's shelf's from build 2026-11-12a till the Nest went, 2026-12-11)
        ok(r.out >= 3.5, 'the ledge lands too close under the deck, where the camera cannot see: ' + r.out); same(r.up, true, 'a walk up'); same(r.down, true, 'a walk down'); same(r.errs.length, 0, 'the validator: ' + r.errs);
    });
    check('NOTHING OFFERS A SITE: where the arena\'s site was (the rim under the catwalks\' railing) there is no tag, no launcher drawn and no tap taken, with an electric technician in the squad; coming near says nothing; nobody is set to work, to ride or to fly; the launcher\'s chip is not shown (the electric technician has no ability, chip or INFO section: the launcher is removed)', () => {
        const r = J(`(function(){ const o = {}, at = [50, 51], fs = __fresh(['electric', 'core']), t = fs[0]; t._abReadyAt = frame; techAimCancel(true);
            player.x = player.targetX = player.visualX = at[0] - 9; player.y = player.targetY = player.visualY = at[1]; __step(2); floatingTexts.length = 0;
            player.x = player.targetX = player.visualX = at[0] - 2; player.y = player.targetY = player.visualY = at[1] + 1; player.fpPath = null; fs.forEach((f, i) => { f.x = player.x + 0.5 * i; f.y = player.y + 0.5; }); __step(3);
            o.room = partyRoomAt(at[0], at[1]); o.said = floatingTexts.map(q => q.text).filter(x => /LAUNCHER|SITE|TAP/.test(x)).join(' | ');
            canvas.width = 1280; canvas.height = 860; techDrawOverlay(); o.labels = Object.keys(_techLabels).filter(k => !/^(ledge|climb):/.test(k));
            const p = _techScr(at[0], at[1]); o.taps = [techSiteTap(p.x, p.y), techSiteTap(p.x, p.y - 34), techSiteTap(p.x, p.y - 10)]; __step(3);
            const list = []; techDrawItems(list); o.drawn = list.filter(q => q.kind === 'launcher').length;
            o.work = fs.some(f => !!f._siteWork || !!f._abBusy || !!f._launchLoad || !!f._flight); o.you = !!(player._launchLoad || player._flight); o.aim = techAimActive();
            o.ability = techAbilityOf(t); o.chip = techChipState(t); o.core = !!techChipState(fs[1]) === !!techAbilityOf(fs[1]); o.info = techAbilityInfo(t);
            o.direct = [techSiteSetup(null).ok, techSiteRide(null).ok, techSiteLaunch(null, fs[1]).ok]; return o; })()`);
        same(r.room, 'arena', 'where the site was'); same(r.said, '', 'something was said coming near'); same(r.labels.join(), '', 'a tag'); same(r.taps.join(), 'false,false,false', 'a tap was taken'); same(r.drawn, 0, 'a launcher is drawn');
        same(r.work, false, 'a follower was set to work or sent'); same(r.you, false, 'you were sent'); same(r.aim, false, 'an aim');
        same(r.ability, null, 'the electric technician\'s ability'); same(r.chip, null, 'its chip'); same(r.core, true, 'another follower\'s chip changed');
        same(r.info, null, 'its INFO section'); same(r.direct.join(), 'false,false,false', 'a site that is not there was used');
    });
    check('AN OLD SAVE that names a removed site (its `launchers` list: site_arena_catwalk, site_sewer_tunnel) loads without error and without effect: no launcher anywhere, none saved again, none drawn; a list that is not a list is the same', () => {
        const r = J(`(function(){ const o = {}; __fresh(['electric', 'core']); const d = JSON.parse(JSON.stringify(facilitySaveCollect())); o.clean = d.launchers.join();
            d.launchers = ['site_arena_catwalk', 'site_sewer_tunnel', 'nowhere']; try { facilitySaveApply(JSON.parse(JSON.stringify(d))); o.threw = ''; } catch (e) { o.threw = String(e && e.message || e); }
            o.at = [techLauncherAt('site_arena_catwalk'), techLauncherAt('site_sewer_tunnel')]; o.snap = techLaunchersSnapshot().join(); o.saved = facilitySaveCollect().launchers.join();
            const list = []; techDrawItems(list); o.drawn = list.filter(q => q.kind === 'launcher').length; canvas.width = 1280; canvas.height = 860; techDrawOverlay(); o.labels = Object.keys(_techLabels).filter(k => !/^(ledge|climb):/.test(k)).join();
            o.odd = []; for (const v of [undefined, null, 'site_arena_catwalk', 7, {}]) { try { techLaunchersApply(v); o.odd.push(techLaunchersSnapshot().length); } catch (e) { o.odd.push('threw'); } }
            o.puzzle = (function(){ try { const ps = puzzleState('sewer_sample'); return [ps.launcherUp, ps.up, ps.inside, PUZZLES.sewer_sample.solutions.map(q => q.id).join()]; } catch (e) { return 'threw ' + e.message; } })(); return o; })()`);
        same(r.clean, '', 'a fresh game\'s list'); same(r.threw, '', 'the load threw'); same(r.at.join(), 'false,false', 'a launcher is up'); same(r.snap, '', 'the launchers kept'); same(r.saved, '', 'saved again'); same(r.drawn, 0, 'drawn'); same(r.labels, '', 'a tag');
        same(r.odd.join(), '0,0,0,0,0', 'a list that is not a list'); same(JSON.stringify(r.puzzle), JSON.stringify([false, false, false, 'drill,ice']), 'the old Sewers\' sample puzzle (its launcher route is out)');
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
    check('THE LEDGE for your squad: up on the catwalks with you, they are your squad still (nobody posted); you jump down by the ledge and they come down after you', () => {
        const r = J(`(function(){ const o = {}, L = _fp.F.ledges.find(q => q.id === 'ledge_catwalks'), fs = __fresh(['electric', 'core', 'fire']); let t = 0;
            player.x = player.targetX = player.visualX = L.at[0]; player.y = player.targetY = player.visualY = L.at[1] - 3; player.fpPath = null; player._flight = null; fs.forEach((f, i) => { f.x = L.at[0] + 0.3 * i; f.y = L.at[1] - 4; f.health = f.maxHealth = 1e5; });
            for (t = 0; t < 5; t++) _simStep(false); o.up = partyMembers().map(f => partyRoomAt(f.x, f.y) + (f.post ? ':posted' : '')).join(); o.n = partyMembers().length;
            o.jump = techLedgeJump(L).ok; for (t = 0; t < 2400 && !(partyRoomAt(player.x, player.y) === 'arena' && !player._flight); t++) _simStep(false); o.you = partyRoomAt(player.x, player.y);
            for (t = 0; t < 6000 && !partyMembers().every(f => partyRoomAt(f.x, f.y) === 'arena' && !f._flight); t++) _simStep(false); o.down = partyMembers().map(f => partyRoomAt(f.x, f.y)).join(); player._flight = null; player._dropSite = null; return o; })()`);
        same(r.n, 3, 'the squad'); same(r.up, 'catwalks,catwalks,catwalks', 'the squad up, nobody posted'); same(r.jump, true, 'the ledge'); same(r.you, 'arena', 'where you came down'); same(r.down, 'arena,arena,arena', 'the squad down after you');
    });
    check('the stray tap of an aim is an ordinary tap afterwards, and the old approach notice is not in the code', () => {
        ok(/techAimTap\(_ax, _ay\) === false\) handleInput\(_ax, _ay\)/.test(rd('js/input.js')), 'the stray tap is not an ordinary tap afterwards');
        ok(!/TAP THE MARKED SPOT/.test(rd('js/techabilities.js')), 'the approach notice is still in the code');
    });
    group('THE AIM AND THE CODE THAT CARRIES IT');
    check('the launcher\'s own chip puts no aim up (build 2026-11-17et; not shown at all since the sites went, 2026-12-18); an aim (another technician\'s) is called off; a tap on a squad card goes to the aim; Escape calls it off', () => {
        const r = J(`(function(){ const fs = __fresh(['electric', 'core']), t = fs[0], g = fs[1], o = {}; t._abReadyAt = frame; g.role = 'camper'; g._abReadyAt = frame;
            o.chip = techChipTap(t); o.chipAim = techAimActive(); o.text = techChipState(t);
            o.core = techChipTap(g); o.coreAim = techAimActive(); o.need0 = techAimNeed(); techAimCancel(true); o.off = techAimActive(); return o; })()`);
        same(r.chip, false, 'the chip'); same(r.chipAim, false, 'the chip put an aim up'); same(r.text, null, 'the launcher\'s chip is shown'); same(r.coreAim, true, 'the Photonic Shield\'s aim'); same(r.need0, 'enemy', 'what it asks for'); same(r.off, false, 'called off');
        const P = rd('js/party.js'), T = rd('js/techabilities.js');
        ok(/if \(f && hit\.ab\) \{[^\n]*\n[^\n]*else if \(typeof techChipTap === "function"\) techChipTap\(f\)/.test(P) && /techAimActive\(\) && typeof techAimPickFollower === "function" && techAimPickFollower\(f\)/.test(P), 'the squad card does not route to the aim');
        ok(/e\.key === "Escape" && techAim\) techAimCancel\(\)/.test(T), 'Escape');
    });
    check('the code carries it the same way everywhere: the canvas press goes to the aim first; a site takes a tap; a flyer is moved by its flight alone, never jostled, never firing a move; the routing knows its walks; the ring\'s far taps do nothing; a slow tap on an open ring is still its tap; a held key does not repeat', () => {
        const I = rd('js/input.js'), G = rd('js/game.js'), N = rd('js/npc.js'), E = rd('js/evolution.js'), FP = rd('js/facilityplay.js');
        ok(/_techAimPressed = false; if \(typeof techAimActive === "function" && techAimActive\(\)\) \{ _techAimPressed = true; isPressing = false; (if \(typeof techAimPathStart === "function"\) techAimPathStart\(pressX, pressY\); )?return; \}/.test(I), 'the press');   // (FAULTLINE's aim: the press, still the aim's first, also starts its path)
        ok(/if \(_techAimPressed\) \{ _techAimPressed = false;[^\n]*techAimTap\(_ax, _ay\)/.test(I), 'the release'); ok(/techSiteTap\(ex, ey\)\) return;/.test(I), 'a site\'s tap');
        ok(I.indexOf('_techAimPressed = false; if (typeof techAimActive') < I.indexOf('if (commandPendingTap) return;'), 'the aim is not before the ring');
        ok(/if \(relDist > 18 && relDist <= _ringReach\)/.test(I), 'far taps on the ring'); ok(/&&\(!_targetPressed\|\|\(typeof cardBattleActive==="function"&&cardBattleActive\(\)\)\)&&!commandPendingTap\)/.test(G), 'a slow tap on an open ring');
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
            check('the electric technician\'s card has NO chip, waiting or ready, and no ability (the Kinetic Launcher is removed, 2026-12-18)', () => {
                same(r.ability, undefined, 'the ability'); same(r.state, null, 'its chip\'s state'); same(r.chips, 0, 'cards with a chip at first'); same(r.chips1, 0, 'cards with a chip after the wait');
            });
            check('where the arena\'s launcher site was: no site in the map, no label, and a tap where its tag stood sets nothing up, sends nobody and says nothing of a launcher; nothing is saved', () => {
                same(r.sites, 0, 'sites'); same(r.labels.join(), '', 'a label'); same(r.setup, false, 'a set-up'); same(r.riding, false, 'a ride'); same(r.said, '', 'what was said'); same((r.saved || []).join(), '', 'the save'); same(r.aim, false, 'aiming');
            });
        }
    }
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
