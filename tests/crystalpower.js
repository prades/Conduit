// THE CRYSTAL'S POWER (js/crystalpower.js; js/game.js the revivals and the idle refill; js/facilitynet.js the network meter; js/input.js its tap). ASKED (the owner, 2026-11-01, playtesting):
// "make it to where the crystal powers the turrets, and also powers the revival of you and the followers, and it's tied to the network meter at the top now. And crystal can be charged up 75% by a 50
// shard cost, or it'll heal up over time if it's idle." THE ANT RAIDS this suite also held went with the creatures on 2026-12-11 (the owner: "Bugs and clones are gone in this new game. No predators");
// THE TURRETS AND THE ALARMS went the same day (the owner: "Remove the turrets and the alarms entirely"): their checks here are that they are gone, from the page, the maps and an old save.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
process.on('unhandledRejection', () => {});
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?oldsewers')   /* (THE OLD SEWERS, gone from the game since 2026-12-07: THE UNDERGROUND in their place, tests/underground.js; their code is held here with the suites' switch, js/facilitymap.js OLD_SEWERS_ON) */);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    vm.runInContext(FOE, context);
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; canvas.width = 1280; canvas.height = 860; health = PLAYER_HITS;
        _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false; playerClassKey = 'gunslinger';
        globalThis.__put = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__crystal = (h, max) => { crystal.maxHealth = max || 300; crystal.health = h; _crystalDrawnAt = -1e9; };
        globalThis.__wild = () => { __clearFoes(); actors = actors.filter(a => !a._stub); };`);

    group('THE CRYSTAL\'S POWER (js/crystalpower.js): one pool, its health');
    check('the numbers are the owner\'s answers: a reserve of 10%; a follower\'s revival 3%, yours 5% ("Light"; a turret\'s shot, 0.1%, went with the turrets, 2026-12-11); ◆50 for +75%; idle, whole in five minutes; a fallen follower\'s return 5% to 10% by its energy cards (build 2026-11-12o: "5 to 10 ... depending on how much energy the follower had")', () => {
        const r = J(`[CRYSTAL_POWER.reserve, 'shot' in CRYSTAL_POWER.cost, CRYSTAL_POWER.cost.follower, CRYSTAL_POWER.cost.player, CRYSTAL_POWER.charge.price, CRYSTAL_POWER.charge.amount, CRYSTAL_POWER.refill.fullFrames / 60]`);
        same(r.join(), '0.1,false,0.03,0.05,50,0.75,300', 'the numbers');
        same(J('CRYSTAL_POWER.fallen.join()'), '0.05,0.1', 'a fallen follower\'s, from none to three cards');
        same(J('[[], [null], ["fire"], ["fire", null, null], ["fire", "fire", null], ["fire", "ice", "fire"], undefined].map(e => Math.round(crystalFallenCost(e === undefined ? {} : { energy: e }) * 300)).join()'), '15,15,20,20,25,30,15', 'its cost in the Crystal\'s 300: no card 15, one 20, two 25, three 30');
    });
    check('after the tutorial each use is paid from it (a follower 9, you 15 of its 300); while the tutorial runs nothing is', () => {
        const r = J(`(function(){ __crystal(300); const o = {}; let h = crystal.health; crystalDraw('follower'); o.fol = Math.round(h - crystal.health); h = crystal.health; crystalDraw('player'); o.you = Math.round(h - crystal.health);
            _fp.tut.script.doneAt = 0; h = crystal.health; o.free = crystalDraw('player'); o.tut = h - crystal.health; _fp.tut.script.doneAt = 3; return o; })()`);
        same([r.fol, r.you].join(), '9,15', 'what each costs'); same(r.free, true, 'the tutorial refused'); same(r.tut, 0, 'the tutorial paid');
    });
    check('at or below the reserve it pays for nothing: a draw is refused and takes nothing', () => {
        const r = J(`(function(){ __crystal(30); const o = { can: crystalCanDraw(), drew: crystalDraw('follower'), h: crystal.health }; __crystal(31); o.above = crystalCanDraw(); __crystal(300); return o; })()`);
        same([r.can, r.drew, r.h].join(), 'false,false,30', 'at the reserve'); same(r.above, true, 'just above it');
    });
    check('a follower whose revival cannot be paid WAITS at the Crystal (the ticker says NEEDS POWER) and comes back, paid, once there is power; its HP stat is the same', () => {
        const r = J(`(function(){ __wild(); __crystal(20); respawnQueue.length = 0; spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; const uid = f.uid, hp = f.base.hp;
            f.dead = true; f.health = 0; for (let i = 0; i < 260; i++) render(); const o = { back: followers.some(x => x.uid === uid && !x.dead), q: respawnQueue.length, wait: !!(respawnQueue[0] && respawnQueue[0].waitPower), crys: Math.round(crystal.health * 10) / 10 };
            crystal.health = 150; const h0 = crystal.health; for (let i = 0; i < 3; i++) render(); const g = followers.find(x => x.uid === uid && !x.dead); o.after = [!!g, respawnQueue.length, Math.round(h0 - crystal.health), g && g.base.hp === hp]; __crystal(300); return o; })()`);
        same([r.back, r.q, r.wait].join(), 'false,1,true', 'with the Crystal at its reserve'); ok(r.crys <= 30, 'the Crystal paid anyway, or refilled past the reserve: ' + r.crys); same(r.after.join(), 'true,0,20,true', 'with power again (back, paid 20: 5% and a third of 5% more for its one energy card, build 2026-11-12o; the same HP stat)');
    });
    check('your third hit with the Crystal at its reserve is the END of the run ("THE CRYSTAL HAS NO POWER LEFT TO BRING YOU BACK"); above it, you are knocked back and it pays 5%', () => {
        const r = J(`(function(){ __wild(); const keep = showGameOver; let why = null; showGameOver = w => { why = w; gameState.running = false; }; const o = {};
            __crystal(20); health = 0; render(); o.end = [why, gameState.running]; gameState.running = true; why = null;
            __crystal(200); health = 0; const h0 = crystal.health; render(); o.back = [why, health === PLAYER_HITS, Math.round(h0 - crystal.health)]; showGameOver = keep; health = PLAYER_HITS; __crystal(300); return o; })()`);
        same(String(r.end[0]), 'THE CRYSTAL HAS NO POWER LEFT TO BRING YOU BACK', 'why'); same(r.end[1], false, 'the run went on'); same(JSON.stringify(r.back), JSON.stringify([null, true, 15]), 'knocked back and paid');
    });
    check('IDLE it refills whole in five minutes; not in the moments after it paid for something (nor while an alarm was up or an ant raid on, till they went, 2026-12-11)', () => {
        const r = J(`(function(){ __wild(); __crystal(150); for (let i = 0; i < CRYSTAL_POWER.refill.fullFrames / 2; i++) crystalRefillTick(); const o = { half: Math.round(crystal.health) };
            __crystal(150); crystalDraw('follower'); const h = crystal.health; for (let i = 0; i < CRYSTAL_POWER.refill.idleAfter - 5; i++) crystalRefillTick(); o.justPaid = crystal.health === h;
            __crystal(300); return o; })()`);
        same(r.half, 300, 'whole in five minutes from half'); same(r.justPaid, true, 'it refilled right after paying');
    });
    check('THE NETWORK METER: its outer ring is the Crystal\'s charge; a tap on the panel charges it, ◆50 for +75% up to the full; full, or short of ◆50, nothing happens and nothing is paid; a tap off the panel is not its', () => {
        const r = J(`(function(){ __crystal(60); drawFacilityNetworkHUD(); const R = _fnRect, cx = R.x + R.w / 2, cy = R.y + R.h / 2, o = { charge: facilityNetState().charge };
            shardCount = 60; o.tap = facilityNetTap(cx, cy); o.paid = [shardCount, Math.round(crystal.health)]; o.poor = facilityNetTap(cx, cy); o.poorPaid = [shardCount, Math.round(crystal.health)];
            __crystal(250); shardCount = 100; facilityNetTap(cx, cy); o.capped = [shardCount, crystal.health]; facilityNetTap(cx, cy); o.full = [shardCount, crystal.health]; o.off = facilityNetTap(R.x - 20, cy); __crystal(300); shardCount = 0; return o; })()`);
        same(r.charge, 0.2, 'the meter\'s charge'); same(r.tap, true, 'the tap was not the panel\'s'); same(r.paid.join(), '10,285', 'charged (◆50, +225 of 300)'); same(r.poor, true, 'the panel let a short tap through');
        same(r.poorPaid.join(), '10,285', 'charged without the shards'); same(r.capped.join(), '50,300', 'not up to the full only'); same(r.full.join(), '50,300', 'charged when full'); same(r.off, false, 'a tap off the panel');
        ok(/THE CRYSTAL'S CHARGE/.test(rd('js/facilitynet.js')) && /facilityNetTap\(upX, upY\)/.test(rd('js/input.js')), 'the dial or the input does not say so');
    });

    group('THE TURRETS AND THE ALARMS ARE GONE (the owner, 2026-12-11: "Remove the turrets and the alarms entirely")');
    check('their scripts are gone from the page and the repository, and nothing of theirs is defined; the end of a 2D run (showGameOver) is js/crystalpower.js\'s now', () => {
        const html = rd('game.html');
        for (const f of ['js/sentries.js', 'js/alarm.js', 'img/props/sentry.png', 'design/props/models/sentry.js']) ok(!fs.existsSync(path.join(ROOT, f)), f + ' is still there');
        ok(!/js\/(sentries|alarm)\.js/.test(html) && !/img\/props\/sentry\./.test(html) && !/alarmIcon|alarm-on/.test(html), 'the page still loads or styles them');
        const gone = ['SENTRY', 'SENTRY_RANGE', 'sentryItems', 'sentriesStart', 'sentryOn', 'sentryDamage', 'sentryApply', 'sentrySnapshot', 'facilitySentryTick', 'playerSentryHit', 'playerRepairShare',
            'triggerAlarm', 'clearAlarm', 'alarmLabel', 'alertActive', 'alertTimer', 'alertType', 'alertSource', 'ALERT_DURATION', 'crystalFightNear'];
        same(J(`${JSON.stringify(gone)}.filter(n => { try { return typeof (0, eval)(n) !== 'undefined'; } catch (e) { return false; } }).join()`), '', 'defined still');
        same(J('[typeof showGameOver, typeof PROP_ATLAS.sentry, "sentry_repair" in STATION_KINDS].join()'), 'function,undefined,false', 'the end, the sheet, the repair station');
        ok(/function showGameOver/.test(rd('js/crystalpower.js')), 'showGameOver is not in js/crystalpower.js');
    });
    check('no turret on either floor: the old ground floor and the hexagon floor (?hexfloor) have no prop of the kind, and nothing fires on its own over a while of play', () => {
        const r = J(`(function(){ const o = { props: _fp.items.filter(i => i.fp === 'prop' && i.kind === 'sentry').length, solids: _fp.F.solids.filter(s => s.kind === 'sentry').length }; followerProjectiles = [];
            for (let i = 0; i < 300; i++) { frame++; facilityRelayTick(); } o.shots = followerProjectiles.length; return o; })()`);
        same(JSON.stringify(r), '{"props":0,"solids":0,"shots":0}', 'the old floor');
        ok(!/kind:\s*"sentry"/.test(rd('js/facilitymap.js')) && !/"sentry"/.test(rd('js/hexfloormap.js')), 'a turret in a map');
    });
    check('an old save with the turrets\' wear (a hurt one, a wrecked one) loads: no turret, no repair station; the next save writes none', () => {
        const r = J(`(function(){ const sv = JSON.parse(JSON.stringify(facilitySaveCollect())); sv.sentries = { sentry_hall: 120, sentry_chamber_1: 0 }; let err = '';
            try { facilitySaveApply(facilitySaveRetired(sv)); } catch (e) { err = String(e && e.message || e); } const after = facilitySaveCollect();
            return { err, keys: 'sentries' in after, stations: _fp.stations.filter(s => /repair/.test(s.kind || '')).length, props: _fp.items.filter(i => i.kind === 'sentry').length }; })()`);
        same(r.err, '', 'it threw'); same(r.keys, false, 'the next save writes them'); same(r.stations, 0, 'a repair station'); same(r.props, 0, 'a turret');
    });
    check('a squad member that falls outside a card battle comes back once none is on (a fight near you held it too, an alarm up, till the alarms went)', () => {
        ok(/else if \(entry\.rtHold\) \{ if \(typeof cardBattleActive === "function" && cardBattleActive\(\)\) continue;/.test(rd('js/game.js')), 'the wait is not the card battle\'s alone');
    });

    // THE ANT RAIDS (js/antraids.js): removed with the creatures, 2026-12-11

    group('THE PAGE');
    check('js/crystalpower.js is on the page with its probe (js/antraids.js and the spawner went with the creatures, js/sentries.js and js/alarm.js with the turrets and the alarms, 2026-12-11)', () => {
        const html = rd('game.html'), i = f => html.indexOf('js/' + f + '.js?v=');
        ok(i('crystalpower') > 0 && i('sentries') < 0 && i('alarm') < 0 && i('antraids') < 0 && i('facilityspawn') < 0, 'the scripts'); ok(/"js\/crystalpower\.js": "CRYSTAL_POWER"/.test(html), 'the probe');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
