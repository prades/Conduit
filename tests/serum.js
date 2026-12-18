// THE MUTATOR'S HEALING SERUM AND ITS LABORATORY (docs/MUTATOR.md 2.6; js/serum.js, js/stations.js, js/inventory.js, js/game.js, js/facilitysave.js).
// ASKED (the brief): "The Mutator can craft healing serums that are splashed onto the ground. Each serum creates an area-of-effect healing zone. Eligible allies within the splash zone receive healing.
// Healing should be visually readable and clearly communicate which units are being affected." "The Mutator has a laboratory where serum becomes available over time. Serum replenishes at configurable
// 60-second intervals. Higher Mutator levels increase the amount of serum generated automatically. DNA can also be spent whenever the player crafts a serum. The automatic supply and DNA crafting systems
// should work together." Test: "serum healing in an area". THE LEVEL AND THE CRAFT went on 2026-12-11 (the owner: "Remove all of these", the Mutator's level, which ran on DNA, and the hood's
// crafting): the hood makes SERUM.lab.base a round.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`raidsOn = () => false; /* (no raid in the way: the raids, open from the start since THE UNDERGROUND, are not what this suite checks) */ facilityBlackoutSet(false); gameState.running = true; _fp.items = _fp.items.filter(i => !(i.fp === 'prop' && i.kind === 'sentry'));
        globalThis.__clear = (cls) => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; respawnQueue.length = 0; floatingTexts.length = 0;
            serumReset(); invReset(); playerClassKey = null; classPerks = new Set(); weaponReset(); if (cls) classSet(cls); player.x = player.targetX = player.visualX = crystal.x - 2; player.y = player.targetY = player.visualY = crystal.y + 5; player.fpPath = null; };
        globalThis.__fol = (el, type, dx, dy) => { spawnFollowerAtCrystal(el, type); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + (dx || 0); f.y = player.y + (dy || 0); f.stance = 'hold'; f.job = { type: 'move', target: { x: f.x, y: f.y } }; f.attackCooldown = 1e6; return f; };
        globalThis.__frames = n => { for (let i = 0; i < n; i++) render(); };
        // a long wait on the game's clock alone (the laboratory's rounds: 3600 frames each): steps with no picture (js/game.js _simStep(false), which tests/ghost.js holds to the same state as a drawn step), a fifth of a drawn step's cost
        globalThis.__wait = n => { for (let i = 0; i < n; i++) _simStep(false); };`);

    group('THE SERUM: SPLASHED ON THE GROUND, A POOL THAT HEALS THE ALLIES IN IT');
    check('it is an item of the pack (the Mutator\'s to use; anyone may carry it); another class cannot use it', () => {
        const r = J(`(function(){ __clear('gunslinger'); const d = ITEMS.healing_serum; const put = invAdd('healing_serum', 2); const use = invUse('healing_serum'); return { item: !!d, classes: d.classes, put, used: use.ok, left: invCount('healing_serum'), zones: serumZones.length }; })()`);
        same(r.item, true, 'no item'); same(JSON.stringify(r.classes), '["mutator"]', 'its class'); same(r.put, 2, 'another class cannot carry it'); same(r.used, false, 'a Gambler used it'); same(r.left, 2, 'it was used up anyway'); same(r.zones, 0, 'a pool was made');
    });
    check('SERUM HEALING IN AN AREA (the brief\'s test): used, it makes a pool where the Mutator stands; every ally in it (a follower; a clone too till the clones went, 2026-12-11) is healed SERUM.splash.pct of its health every SERUM.splash.every frames, with a green "+n"; one outside it and a creature in it are not; the pool goes after SERUM.splash.frames', () => {
        const r = J(`(function(){ __clear('mutator');
            const inF = __fol('fire', 'brawler', -1, 0.5), outF = __fol('core', 'brawler', 6, 0); inF.moveSpeed = outF.moveSpeed = 0; const e = __foe(player.x + 0.5, player.y - 1, { level: 4, exact: true }); e.update = () => {};
            __frames(3); for (const u of [inF, outF]) u.health = u.maxHealth * 0.3; e.health = e.maxHealth * 0.3; const h0 = [inF.health, outF.health, e.health]; invAdd('healing_serum', 1); floatingTexts.length = 0; const used = invUse('healing_serum');
            const z = serumZones[0]; __frames(SERUM.splash.every * 3 + 2); const h1 = [inF.health, outF.health, e.health]; const plus = floatingTexts.filter(t => t.world && /^\\+\\d+/.test(t.text)).length; const zone = !!z && Math.hypot(z.x - player.x, z.y - player.y) < 0.01;
            __frames(SERUM.splash.frames); return { used: used.ok, zone, healed: [h1[0] - h0[0]], max: [inF.maxHealth], outside: h1[1] - h0[1], creature: h1[2] - h0[2], plus, gone: serumZones.length, pct: SERUM.splash.pct, every: SERUM.splash.every }; })()`);
        same(r.used, true, 'the serum was not used'); same(r.zone, true, 'the pool is not where the Mutator stands');
        for (let k = 0; k < 1; k++) { const ticks = r.healed[k] / (r.max[k] * r.pct); ok(ticks > 2.5 && ticks < 4.6, 'the follower was healed ' + ticks.toFixed(2) + ' ticks\' worth'); }
        same(r.outside, 0, 'a follower outside the pool was healed'); ok(r.creature <= 0, 'a creature in the pool was healed: ' + r.creature); ok(r.plus >= 2, 'green numbers: ' + r.plus); same(r.gone, 0, 'the pool did not go');
    });
    check('it can be read: the pool is painted on the floor tiles it covers, and every ally it is healing wears a green ring', () => {
        const r = J(`(function(){ __clear('mutator'); const f = __fol('fire', 'brawler', 0.5, 0); f.health = f.maxHealth * 0.5; serumSplash(player.x, player.y); __frames(2); let painted = 0, err = null; const keep = ctx.arc; ctx.arc = function () { painted++; return keep.apply(this, arguments); };
            try { drawSerumOnTile(Math.round(player.x), Math.round(player.y), 400, 300); const p0 = painted; drawSerumOnTile(Math.round(player.x) + 9, Math.round(player.y), 400, 300); const far = painted - p0; painted = p0; drawSerumOverlay(); return { tile: p0 > 0, far, ring: painted > p0, marked: f._serumAt === frame || frame - f._serumAt <= SERUM.splash.every + 2 }; } catch (e) { return { err: e.message }; } finally { ctx.arc = keep; } })()`);
        ok(!r.err, 'drawing threw: ' + r.err); same(r.tile, true, 'the pool was not painted on its tile'); same(r.far, 0, 'it was painted on a tile it does not cover'); same(r.ring, true, 'no ring under the ally'); same(r.marked, true, 'the ally was not marked as healed');
        ok(/drawSerumOnTile\(obj\.x, obj\.y, px, py\)/.test(rd('js/game.js')) && /drawSerumOverlay\(\)/.test(rd('js/game.js')), 'game.js does not draw the pool or the rings');
    });
    check('IN THE 3D VIEW the pool is centred where those standing in it are drawn: half a tile down the screen from the 2D drawing\'s point (js/view3d.js view3dFeet), as a form\'s own pool is (tests/evolution.js); in the 2D game it is where it was', () => {
        const r = J(`(function(){ __clear('mutator'); serumSplash(player.x, player.y); __frames(2); const keep = ctx.translate, showing = VIEW3D.showing, at = []; ctx.translate = function (x, y) { at.push([x, y]); return keep.apply(this, arguments); };
            try { const tx = Math.round(player.x), ty = Math.round(player.y), px = isoSX(tx, ty) + canvas.width / 2, py = isoSY(tx, ty) + canvas.height / 2, z = serumZones[serumZones.length - 1];
                VIEW3D.showing = false; drawSerumOnTile(tx, ty, px, py); VIEW3D.showing = true; drawSerumOnTile(tx, ty, px, py);
                return { zones: serumZones.length, n: at.length, flat: [at[0][0] - (isoSX(z.x, z.y) + canvas.width / 2), at[0][1] - (isoSY(z.x, z.y) + canvas.height / 2 - facilityLiftRel(z.x, z.y))], dx: at[1][0] - at[0][0], dy: at[1][1] - at[0][1], tileH: TILE_H }; } catch (e) { return { err: e.message }; } finally { ctx.translate = keep; VIEW3D.showing = showing; } })()`);
        ok(!r.err, 'drawing threw: ' + r.err); same(r.zones + ',' + r.n, '1,2', 'one pool, drawn twice'); same(r.flat.map(v => Math.round(v * 100) / 100).join(), '0,0', 'in the 2D game the pool moved'); same(Math.round(r.dx * 100) / 100, 0, 'in the 3D view it moved across'); same(Math.round(r.dy * 100) / 100, r.tileH, 'in the 3D view the pool is not half a tile down the screen, with those in it');
    });

    group('THE LABORATORY: SERUM OVER TIME (more at a higher Mutator level, and crafting for DNA, till they went, 2026-12-11)');
    check('as a Mutator, every SERUM.lab.every frames (60 s) the laboratory makes SERUM.lab.base serum, up to SERUM.lab.cap waiting; for any other class it makes none', () => {
        const r = J(`(function(){ __clear('gunslinger'); __wait(SERUM.lab.every + 5); const other = serumLab.stock; __clear('mutator'); serumLab.nextAt = frame + SERUM.lab.every; const s = []; for (let k = 0; k < 7; k++) { __wait(SERUM.lab.every); s.push(serumLab.stock); }
            return { other, s, every: SERUM.lab.every, cap: SERUM.lab.cap, base: SERUM.lab.base }; })()`);
        same(r.every, 3600, 'the round is 60 seconds'); same(r.other, 0, 'another class\'s lab made serum'); same(r.s[0], r.base, 'after one round'); same(r.s[1], 2 * r.base, 'after two'); same(r.s[r.s.length - 1], r.cap, 'it does not stop at the cap');
    });
    check('NO MUTATOR LEVEL (the owner, 2026-12-11: "Remove all of these"; it ran on DNA): every round makes SERUM.lab.base, whatever a save\'s old points said; nothing of the level is left', () => {
        const r = J(`(function(){ __clear('mutator'); const o = { y: serumLabYield(), y9: serumLabYield(9), base: SERUM.lab.base, per: 'perLevel' in SERUM.lab, craft: 'craft' in SERUM,
            gone: ['mutatorXp', 'mutatorLevel', 'mutatorGainXp', 'mutatorNextAt', 'MUTATOR'].filter(n => { try { return typeof (0, eval)(n) !== 'undefined'; } catch (e) { return false; } }).join() }; return o; })()`);
        same(r.y, r.base, 'a round'); same(r.y9, r.base, 'a round, asked at level 9'); same(r.per + ',' + r.craft, 'false,false', 'perLevel, craft'); same(r.gone, '', 'the level\'s code');
    });
    check('the SERUM HOOD (the Experiment Lab\'s fume hood, the Mutator\'s station): COLLECT takes what is waiting into the pack; with none waiting it says so and when the next is ready (its CRAFT for DNA went with the DNA, 2026-12-11)', () => {
        const r = J(`(function(){ __clear('mutator'); const s = _fp.stations.find(x => x.kind === 'serum_hood'); const o = { st: !!s, room: s && s.room, prop: s && s.prop, classes: STATION_KINDS.serum_hood.classes };
            player.x = player.visualX = s.bb[0] - 1; player.y = player.visualY = (s.bb[1] + s.bb[3]) / 2; const near = stationDist(s);
            serumLab.stock = 3; serumLab.nextAt = frame + 600; o.verb1 = STATION_KINDS.serum_hood.verbFn(); stationUse(s); o.collect = [invCount('healing_serum'), serumLab.stock];
            o.verb2 = STATION_KINDS.serum_hood.verbFn(); stationUse(s); o.after = invCount('healing_serum'); o.why = stationCan(s).why; o.near = near; return o; })()`);
        same(r.st, true, 'no serum hood'); same(r.room, 'lab_hallway', 'its room (the Experiment Lab is a bay of the hexagon floor since the switch, 2026-12-12)'); same(r.prop, 'lab_hood', 'its prop'); same(JSON.stringify(r.classes), '["mutator"]', 'its class');
        ok(/COLLECT 3 SERUMS/.test(r.verb1), 'the verb with serum waiting: ' + r.verb1); same(r.collect.join(), '3,0', 'COLLECT left serum'); same(r.verb2, 'NO SERUM READY', 'the verb with none waiting');
        same(r.after, 3, 'a second use made one'); ok(/NONE READY \(NEXT IN \d+ S\)/.test(r.why), 'with none waiting: ' + r.why);
    });

    // THE MUTATOR'S LEVEL: its experiments were the DNA it spent; the DNA went with the clones and the level after it, 2026-12-11 (the owner: "Remove all of these")

    group('USING IT IN A FIGHT, AND THE SAVE');
    check('the SERUM pill beside the weapon\'s: the Mutator\'s, with how many it has; a tap splashes one; another class has none', () => {
        const r = J(`(function(){ __clear('mutator'); invAdd('healing_serum', 2); drawSerumChip(100, 100, 1); const c = Object.assign({}, _SERUMCHIP); const tap = serumChipTap(c.x + 5, c.y + 5); const o = { w: c.w > 30, tap, left: invCount('healing_serum'), zones: serumZones.length };
            __clear('gunslinger'); drawSerumChip(100, 100, 1); o.other = _SERUMCHIP.w; return o; })()`);
        same(r.w, true, 'no pill'); same(r.tap, true, 'the tap was not the pill\'s'); same(r.left, 1, 'no serum was used'); same(r.zones, 1, 'no pool'); same(r.other, 0, 'a Gambler has the pill');
        ok(/serumChipTap\(upX, upY\)/.test(rd('js/input.js')) && /drawSerumChip\(/.test(rd('js/targeting.js')), 'the pill is not wired');
    });
    check('the save keeps the lab (what it holds, how far through its round) and the serums in the pack; the Mutator\'s points no more (an old save\'s, mxp, read past)', () => {
        const r = J(`(function(){ __clear('mutator'); invAdd('healing_serum', 3); serumLab.stock = 2; serumLab.frac = 0.5; serumLab.nextAt = frame + 1000; const d = JSON.parse(JSON.stringify(facilitySaveCollect()));
            serumReset(); invReset(); playerInv = d.inv; serumApply(d.serum); return { stock: serumLab.stock, frac: serumLab.frac, left: serumLab.nextAt - frame, mxp: 'mxp' in d, old: 'mxp' in facilitySaveRetired({ v: 1, mxp: 33 }), pack: invCount('healing_serum') }; })()`);
        same(r.stock, 2, 'the lab\'s serum'); same(r.frac, 0.5, 'the carried fraction'); ok(Math.abs(r.left - 1000) <= 2, 'the round: ' + r.left); same(r.mxp + ',' + r.old, 'false,false', 'the points written, or kept from an old save'); same(r.pack, 3, 'the serums in the pack');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
