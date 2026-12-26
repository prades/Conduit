// THE HEALING BAY (build 2026-11-17jo; js/npc.js HEAL_BAY, js/facility.js FAC_WALK_ON, design/props/models/healbay.js; docs/FACILITY.md, "The hexagon ground floor"). ASKED (the owner,
// 2026-12-11): "the charging station in the middle of the map, the hexagon map, should be redesigned a little bit, and it should be a healing bay"; "Stand it to heal, remove the gun or recharge
// aspect", "Your squad", "Healing only"; "Make them occupy a 7 tile space cleanly"; of the three drafts: "Mend halo".
// MOVED (the owner, 2026-12-12): "Move the healing pad to the experiment lab. Made room for it, remove stairs to cold storage": in the Experiment Lab's bay where the stairwell was.
// Checked: without ?hexfloor the old charging station as it was (retired with the capsule). On the hexagon floor: the bay in the Experiment Lab's bay (in the charging station's place before), on seven floor hexes (its outline, its middle on a floor hex), no charging station
// and no station of it; its seven hexes walked on, its pylon not; a step across it, sight and a shot over it. A follower of yours on it heals a tenth of its max a second, to its max and no
// further; one off it, the cube, an enemy, and anyone in a card battle do not. A hurt follower near it, the cube near too, walks to its hex of the ring, heals and comes back; a whole one does not
// go, nor one with you far off, one with an enemy, one posted to a room. Its model and its sheet are in (the 2D drawing: whole, under what stands on it). In a real browser, in the 3D view with card
// battles (no Chromium: it says so and passes): the view draws it, with no error.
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

async function boot(search) {
    const sb = makeBrowserSandbox({}); sb.location.search = search || '';
    const context = vm.createContext(sb);
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run(`gameState.running = true; facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;
        globalThis.__tick = function (n, npc) { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); if (npc) actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); } };
        globalThis.__put = function (a, x, y) { a.x = a.targetX = x; a.y = a.targetY = y; if ('visualX' in a) { a.visualX = x; a.visualY = y; } a.fpPath = null; a._fpPath = null; };
        globalThis.__B = healBays()[0] || null;`);
    return { run, J };
}
const C7 = [[0, 0], [1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]];

(async () => {
    // (Retired 2026-12-12: the old ground floor is the capsule's, frozen (capsule/README.md); the old charging station's check is gone with it.)

    group('THE HEXAGON FLOOR: THE BAY IN THE EXPERIMENT LAB\'S BAY (MOVED 2026-12-12; IN THE CHARGING STATION\'S PLACE BEFORE), ON SEVEN FLOOR HEXES');
    const G = await boot('?hexfloor&tutorial=skip');
    check('one bay, heal_bay, of kind healbay; no charging station, no station of it; its outline the seven hexes\' (18 corners, 3 by 2.89), its middle on a floor hex', () => {
        const r = G.J(`({ n: healBays().length, id: __B && __B.s.id, kind: __B && __B.s.kind, ch: _fp.F.solids.filter(s => s.kind === 'charger').length, st: _fp.F.stations.filter(s => s.id === 'st_charger' || s.prop === 'heal_bay').length,
            corners: __B.s.poly.length, w: +(__B.s.bb[2] - __B.s.bb[0]).toFixed(3), h: +(__B.s.bb[3] - __B.s.bb[1]).toFixed(2), x: __B.x, y: __B.y, room: __B.s.room,
            area: ${JSON.stringify(C7)}.map(d => facilityHexAreaAt(__B.x + d[0], __B.y + d[1], 'lab_hallway')).join(), hall: _fp.F.solids.filter(s => s.kind === 'healbay' && facilityHexAreaAt((s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2, 'lab_hallway') === 'Main Hallway').length })`);
        same([r.n, r.id, r.kind, r.ch, r.st].join(), '1,heal_bay,healbay,0,0', 'the bay, the charger, the stations');
        same(r.corners + ':' + r.w + 'x' + r.h, '18:3x2.89', 'its outline'); same(r.room, 'lab_hallway', 'its room (the floor)');
        same(r.area, Array(7).fill('Experiment Lab').join(), 'every hex of it in the Experiment Lab\'s bay (the owner, 2026-12-12: "Move the healing pad to the experiment lab")'); same(r.hall, 0, 'a bay left in the Main Hallway');
        const row = r.y / (Math.sqrt(3) / 2), k = Math.round(row); ok(Math.abs(row - k) < 1e-3, 'its middle is not on a row of hexes: y ' + r.y);
        ok(Math.abs((r.x - (k % 2) * 0.5) - Math.round(r.x - (k % 2) * 0.5)) < 1e-3, 'its middle is not on a hex of its row: x ' + r.x);
    });
    check('its seven hexes are floor you walk on; its pylon is not; a step across the bay goes, a step through the pylon does not; sight and a shot pass over it', () => {
        const r = G.J(`(() => { const B = __B, F = _fp.F, P = B.s.post.at;
            return { walk: ${JSON.stringify(C7)}.map(d => facilityWalkable(B.x + d[0], B.y + d[1], F) ? 1 : 0).join(''), post: !!facilitySolidAt(P[0], P[1], F), postAt: [+(P[0] - B.x).toFixed(2), +(P[1] - B.y).toFixed(2), B.s.post.r],
                across: facilityCanStep(B.x - 1.3, B.y + 0.5, B.x + 1.3, B.y + 0.5, F), through: facilityCanStep(P[0] - 0.5, P[1], P[0] + 0.5, P[1], F),
                sight: facilitySees(B.x - 2.5, B.y, B.x + 2.5, B.y, F), walkLine: facilityLosFrom(B.x - 2.5, B.y + 0.6, B.x + 2.5, B.y + 0.6), shot: facilityShotStop(B.x - 2.5, B.y + 0.4, B.x + 2.5, B.y + 0.4, -99, -99, F) }; })()`);
        same(r.walk, '1111111', 'the seven hexes walked on'); same(r.post, true, 'the pylon is solid'); same(r.postAt.join(), '-1.36,0.05,0.28', 'the pylon where the model has it');
        same(r.across, true, 'a step across'); same(r.through, false, 'a step through the pylon'); same(r.sight, true, 'sight over it, the pylon too'); same(r.walkLine, true, 'a straight walk across it'); same(r.shot, null, 'a shot over it');
        const m = rd('design/props/models/healbay.js').match(/const PYLON = \[([-\d.]+), ([-\d.]+)\]/); ok(m, 'the model\'s PYLON'); same(m[1] + ',' + m[2], '-1.36,0.05', 'the model\'s pylon and FAC_WALK_ON\'s post');
    });

    group('STANDING ON IT: A FOLLOWER OF YOURS HEALS A TENTH OF ITS MAX A SECOND; THE CUBE, AN ENEMY, ONE OFF IT AND A CARD BATTLE DO NOT');
    check('on a ring hex at 30%: +10% of its max after a second (a green +n), whole after ten, no further; one off the bay and the cube on it: nothing', () => {
        const r = G.J(`(() => { const B = __B, mine = followers.filter(a => a.team === 'green' && !a.dead), a = mine[0], b = mine[1];
            for (const q of mine) q._nearestEnemy = null;
            __put(player, B.x, B.y); __put(a, B.x + 0.5, B.y + 0.866); __put(b, B.x + 4, B.y + 3); for (const q of mine.slice(2)) __put(q, B.x + 5, B.y + 4);
            a.health = a.maxHealth * 0.3; b.health = b.maxHealth * 0.3; const ph = player.health; player.health = (player.maxHealth || 100) * 0.5; const p0 = player.health;
            frame = Math.ceil(frame / 60) * 60 + 1; const t0 = floatingTexts.length; __tick(59); const one = a.health / a.maxHealth, txt = floatingTexts.slice(t0).map(t => t.text).join();
            __tick(60 * 10); const out = { one: +one.toFixed(3), txt, whole: a.health === a.maxHealth, b: +(b.health / b.maxHealth).toFixed(3), cube: player.health === p0, every: HEAL_BAY.every, share: HEAL_BAY.share };
            player.health = ph; a.health = a.maxHealth; b.health = b.maxHealth; return out; })()`);
        same(r.every + ',' + r.share, '60,0.1', 'the beat and the share (the agent\'s)'); same(r.one, 0.4, 'after a second'); ok(/^\+\d+$/.test(r.txt.split(',')[0]), 'no +n: ' + r.txt);
        same(r.whole, true, 'whole after ten seconds'); same(r.b, 0.3, 'one off the bay'); same(r.cube, true, 'the cube');
    });
    check('an enemy on it does not heal; a card battle on: no one heals', () => {
        const r = G.J(`(() => { const B = __B, a = followers.find(q => q.team === 'green' && !q.dead); __put(a, B.x + 0.5, B.y + 0.866); a.health = a.maxHealth * 0.3;
            const e = { team: 'red', x: B.x - 0.5, y: B.y + 0.866, health: 10, maxHealth: 40, dead: false }; followers.push(e);
            const o = cardBattleActive; cardBattleActive = function () { return true; }; __tick(120); const inBattle = +(a.health / a.maxHealth).toFixed(3); cardBattleActive = o;
            __tick(60); followers.splice(followers.indexOf(e), 1); const out = { inBattle, after: +(a.health / a.maxHealth).toFixed(3), enemy: e.health }; a.health = a.maxHealth; return out; })()`);
        same(r.inBattle, 0.3, 'in a card battle'); same(r.after, 0.4, 'after it'); same(r.enemy, 10, 'an enemy');
    });

    group('IT WALKS THERE ON ITS OWN: A HURT FOLLOWER, THE BAY AND YOU NEAR, GOES TO ITS HEX OF THE RING, HEALS, COMES BACK');
    check('the cube 3.5 tiles off (east of it in the Experiment Lab\'s bay since 2026-12-12: the mech bay is south-east of it), a follower at 30% beside you: it walks to its hex, stands there till whole, then comes back to you', () => {
        const r = G.J(`(() => { const B = __B, mine = followers.filter(a => a.team === 'green' && !a.dead), a = mine[0];
            __put(player, B.x + 3.5, B.y - 0.4); mine.forEach((q, i) => { __put(q, B.x + 3.5 + (i + 1) * 0.5, B.y + 0.4); q.health = q.maxHealth; q._nearestEnemy = null; q._enemyCacheFrame = frame; });
            a.health = a.maxHealth * 0.3; const spot = healBaySpot(a), want = [B.x + HEAL_BAY.ring[0][0], B.y + HEAL_BAY.ring[0][1]];
            let arrived = -1, whole = -1; for (let i = 0; i < 1500; i++) { __tick(1, true); if (arrived < 0 && Math.hypot(a.x - want[0], a.y - want[1]) < 0.15) arrived = i; if (whole < 0 && a.health >= a.maxHealth) whole = i; if (whole >= 0 && i > whole + 300) break; }
            return { spot: spot && [+(spot[0] - B.x).toFixed(3), +(spot[1] - B.y).toFixed(3)].join(), arrived, whole, back: +Math.hypot(a.x - player.x, a.y - player.y).toFixed(2), home: (() => { const s = formationSpot(a); return s ? +Math.hypot(a.x - s[0], a.y - s[1]).toFixed(2) : -1; })(), onBay: !!healBayAt(a.x, a.y), most: FORMATION.back + FORMATION.loneWolf + 0.6, others: mine.slice(1).every(q => !healBayAt(q.x, q.y)) }; })()`);
        same(r.spot, '0.5,0.866', 'its hex (the first of the ring)'); ok(r.arrived >= 0 && r.arrived < 400, 'it never got to its hex: ' + r.arrived); ok(r.whole > r.arrived, 'it was not made whole there: ' + r.whole);
        // (back to its own place round you, js/formation.js formationSpot: a Mage's is FORMATION.back behind you, a LONE WOLF's farther, on a hex's middle; "< 3 tiles" failed 1 run in 5 at 3.07)
        same(r.onBay, false, 'it stayed on the bay'); ok(r.home >= 0 && r.home < 0.6, 'it did not come back to its place by you: ' + r.home + ' off it, ' + r.back + ' tiles off you'); ok(r.back < r.most, 'too far from you: ' + r.back); same(r.others, true, 'the whole ones went to the bay');
    });
    check('none goes: a whole one, one with you 12 tiles off the bay, one that has seen an enemy, one posted to a room; your second follower takes the ring\'s second hex', () => {
        const r = G.J(`(() => { const B = __B, mine = followers.filter(a => a.team === 'green' && !a.dead), a = mine[0], b = mine[1];
            __put(player, B.x + 2, B.y + 1); __put(a, B.x + 3, B.y + 1); a._nearestEnemy = null; a.health = a.maxHealth; const whole = healBaySpot(a);
            a.health = a.maxHealth * 0.3; const hurt = !!healBaySpot(a); __put(player, B.x + 12, B.y); const far = healBaySpot(a); __put(player, B.x + 2, B.y + 1);
            a._nearestEnemy = { dead: false, x: 0, y: 0 }; const foe = healBaySpot(a); a._nearestEnemy = null; a.post = 'lab_hallway'; const posted = healBaySpot(a); a.post = null;
            b.health = b.maxHealth * 0.3; b._nearestEnemy = null; const s2 = healBaySpot(b); a.health = a.maxHealth; b.health = b.maxHealth;
            return { whole, hurt, far, foe, posted, second: s2 && [+(s2[0] - B.x).toFixed(3), +(s2[1] - B.y).toFixed(3)].join() }; })()`);
        same(r.whole, null, 'a whole one'); same(r.hurt, true, 'a hurt one goes'); same(r.far, null, 'you far off'); same(r.foe, null, 'with an enemy'); same(r.posted, null, 'posted');
        same(r.second, '-0.5,0.866', 'the second\'s hex');
    });
    check('in a fight in real time it is one of the healing spots (COMBAT.md §10): the bay\'s middle, 1.5 across', () => {
        const r = G.J(`followerHealSpots().filter(s => Math.abs(s.x - __B.x) < 1e-9 && Math.abs(s.y - __B.y) < 1e-9).map(s => s.r)`);
        same(r.join(), '1.5', 'the bay as a spot');
    });

    group('ITS LOOK: THE MODEL, ITS SHEET, AND THE 2D DRAWING');
    check('the family healbay with its one variant, on its sheet and in the 3D view\'s script; drawn whole in 2D, under a body standing on it', () => {
        const r = G.J(`(() => { const B = __B, it = _fpPropItems(B.s); __put(player, B.x, B.y); const on = drawDepthOf({ type: 'player', x: B.x - 0.5, y: B.y - 0.866 }), off = drawDepthOf({ type: 'npc', x: B.x + 4, y: B.y + 4 });
            return { fam: PS_FAMILY.healbay, cells: Object.keys(PROP_ATLAS.healbay.cells).join(), v: _psResolve('healbay', 'healbay', '3x3', null, 0), items: it.length, whole: !!(it[0] && it[0].walk), depth: it[0] && it[0].depth, x: B.x + B.y, on, off }; })()`);
        same(r.fam + ':' + r.cells + ':' + r.v, 'healbay:healbay:healbay', 'the family, its sheet, the variant');
        same(r.items + ',' + r.whole, '1,true', 'one piece, drawn whole'); ok(r.on > r.depth, 'a body on its far hex draws before it'); same(r.off, r.x + 8, 'a body off it: as before');
        ok(fs.existsSync(path.join(ROOT, 'img/props/healbay.png')), 'img/props/healbay.png');
        ok(rd('dist/view3d.js').includes('PROPS.healbay'), 'the model is not in dist/view3d.js (node tools/view3d.js)');
    });

    // THE REAL PAGE: the hexagon floor in the 3D view with card battles; a hurt follower on the bay, healed; the bay drawn by the view
    const R = realPage('dev&hexfloor&engine=3d&battles=cards&instinct&tutorial=skip', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none', view: VIEW3D.state, error: VIEW3D.error };
  try { gameState.running = true; var V = VIEW3D.view, B = healBays()[0], put = function (a, x, y) { a.x = a.targetX = x; a.y = a.targetY = y; if ('visualX' in a) { a.visualX = x; a.visualY = y; } a.fpPath = null; a._fpPath = null; };
    var a = followers.filter(function (q) { return q.team === 'green' && !q.dead; })[0]; put(player, B.x, B.y); put(a, B.x + 0.5, B.y + 0.866); a.health = a.maxHealth * 0.3;
    V.dry(true); for (var i = 0; i < 130; i++) render(); V.dry(false); render();
    out.shown = V.shown ? V.shown('heal_bay') : null; out.healed = +(a.health / a.maxHealth).toFixed(2); out.showing = view3dShowing();
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__ci'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);
    group('NO ROBOT ON IT (the owner, 2026-12-12: keep the Carriers, and any robot, from stopping or standing on the bay\'s seven hexes; js/circuit.js circuitOnBay)');
    const RB = await boot('?hexfloor&tutorial=skip');
    check('its seven hexes are the bay\'s for the robots (circuitOnBay), the hexes round them not; no robot is placed on one (the Ice Carrier strolls the Experiment Lab, where the bay stands)', () => {
        const r = RB.J(`(function(){ const C7 = ${JSON.stringify(C7)}; return { on: C7.map(c => circuitOnBay(__B.x + c[0], __B.y + c[1])), off: [[2, 0], [-2, 0], [0, 1.732 * 1.15]].map(c => circuitOnBay(__B.x + c[0], __B.y + c[1])), homes: circuitRobots().map(q => q.id + ':' + circuitOnBay(q.homeX, q.homeY)), ice: !!circuitRobots().find(q => q.id === 'carrier_ice' && q.zone) }; })()`);
        same(r.on.join(), 'true,true,true,true,true,true,true', 'the seven'); same(r.off.join(), 'false,false,false', 'round them'); same(r.homes.join(), 'carrier_fire:false,carrier_ice:false,brak:false,suds:false,gravel:false,carrier_core:false,carrier_toxic:false,carrier_electric:false,carrier_flux:false', 'the homes'); same(r.ice, true, 'the Ice Carrier strolls its area');
    });
    check('strolling its area for two minutes, with you near it and far off, the Ice Carrier never stops on the bay, and no spot it settles on is the bay\'s', () => {
        const r = RB.J(`(function(){ const q = circuitRobots().find(x => x.id === 'carrier_ice'); let stopped = 0, settled = 0, moves = 0, px = q.x, py = q.y; const far = [q.x + 30, q.y + 30];
            for (let i = 0; i < 7200; i++) { if (i % 1200 === 0) { const near = (i / 1200) % 2 === 1; player.x = player.targetX = player.visualX = near ? q.x + 2.5 : far[0]; player.y = player.targetY = player.visualY = near ? q.y : far[1]; }
                frame++; circuitTick(); const still = q.x === px && q.y === py; if (!still) moves++; if (still && circuitOnBay(q.x, q.y)) stopped++; if (circuitOnBay(q.homeX, q.homeY)) settled++; px = q.x; py = q.y; }
            return { stopped, settled, moves }; })()`);
        same(JSON.stringify([r.stopped, r.settled]), '[0,0]', 'frames stopped on the bay, homes on it'); ok(r.moves > 100, 'it strolled: ' + r.moves + ' frames moving');
    });
    check('crossing the bay with you beside it, a robot walks on (it pauses for you only off the bay); one waiting for you in the tutorial, found on the bay, walks off it (toward its spot) before it waits; in a battle it never steps back onto the bay', () => {
        const r = RB.J(`(function(){ const q = circuitRobots().find(x => x.id === 'carrier_ice'), o = {}; q.x = __B.x - 1.5; q.y = __B.y; q.walk = { pts: [[__B.x, __B.y], [__B.x + 2.5, __B.y]], i: 0 }; q.goal = null; q.lead = false; q.rest = frame + 1e6;
            player.x = player.targetX = player.visualX = __B.x; player.y = player.targetY = player.visualY = __B.y + 2; let still = 0, px = q.x, py = q.y;
            for (let i = 0; i < 400 && q.walk; i++) { frame++; circuitTick(); if (q.x === px && q.y === py && circuitOnBay(q.x, q.y)) still++; px = q.x; py = q.y; } o.cross = [still, circuitOnBay(q.x, q.y), Math.hypot(q.x - __B.x, q.y - __B.y) > 1.5];
            const held = circuitTutorialHoldsRobot; circuitTutorialHoldsRobot = r => r === q; q.x = __B.x; q.y = __B.y; q.walk = null; for (let i = 0; i < 600; i++) { frame++; circuitTick(); } o.held = [circuitOnBay(q.x, q.y), Math.hypot(q.x - __B.x, q.y - __B.y) > 1];
            const hx = q.x, hy = q.y; for (let i = 0; i < 300; i++) { frame++; circuitTick(); } o.stays = q.x === hx && q.y === hy; circuitTutorialHoldsRobot = held;
            const lay0 = _cb.lay, sl0 = _cb.slots, f0 = q.forms; _cb.lay = { mx: __B.x - 1.6, my: __B.y, ux: 1, uy: 0 }; _cb.slots = new Map(); q.forms = []; const b = _ciBehind(q); _cb.lay = lay0; _cb.slots = sl0; q.forms = f0;
            o.behind = b ? circuitOnBay(b.x, b.y) : 'none'; return o; })()`);
        same(JSON.stringify(r.cross), '[0,false,true]', 'crossing: frames paused on it, where it paused for you (off the bay, past it)'); same(JSON.stringify([r.held, r.stays]), '[[false,true],true]', 'held: walked off the bay (toward its spot), then waiting there');
        same(r.behind, false, 'its step back in a battle');
    });

    group('IN A REAL BROWSER: THE HEXAGON FLOOR IN THE 3D VIEW WITH CARD BATTLES');
    check('it starts with no error, the view ready and showing; the view draws the bay; a follower on it heals', () => {
        if (R === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!R.none, 'the page left no result'); same(R.threw || '', '', 'it threw'); same((R.errs || []).join(), '', 'page errors'); same(R.start + ',' + R.view + ',' + R.showing, 'done,ready,true', 'the start and the view (' + R.error + ')');
        same(R.shown, true, 'the bay drawn by the view'); ok(R.healed > 0.3, 'not healed: ' + R.healed);
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the game's page in a real browser (software WebGL), as tests/circuit.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ci"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
