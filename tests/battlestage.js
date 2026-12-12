// THE BATTLE STAGE (js/battlestage.js; docs/BATTLE-STAGE.md; docs/CARD-BATTLES.md §2.94). The owner, 2026-12-12: "Every single instance of a battle will take place in a predefined space"; "Cut
// away to it"; "One size for all"; "Edges only, looks"; then, of a battle that laid out in the Main Hallway from near the Crystal and ended at once: "I wanted to make little instance rooms or
// battlefields that are created within a room that use hex tiles and furnishings from the room it happens in"; "Same size everywhere", "Hexagon, 9 across", "Quick flash cut", "Empty for now",
// "Clear field only".
// Checked, in the sandbox (the game's rules; the stage's 3D look is checked in a real browser at the end, where Chromium is found):
//   THE STAGE      on the hexagon floor a room of its own off the map, with no doorway; its field a regular hexagon nine across, 61 hexes, each open floor; the old floor (the capsule's) has none
//   EACH AREA      a battle started in the Main Hallway, the Server Room, the Experiment Lab, the Card Shop, the Lounge and the Crystal Chamber is fought on the stage: everyone on a hex of its
//                  61, the battle's hexes the field's; its floor that place's look (the room's floor as the 3D view draws it there); its furniture that area's own, every piece off the field
//                  and inside the room; nothing ends it as "away"; RUN works; after it you, your squad and the enemies are back where you stood
//   THE CUT        a flash each way, fading in BATTLE_STAGE.flashOut frames; the battle's camera eases back where you stand, never over the gap
//   THE BUG        (OPEN-QUESTIONS.md, "The capsule", item 6) the new game's spot by the Crystal: a battle there is on the stage and does not end on the next step; out of a battle every area
//                  of the floor has its hexes to stand on (js/cardbattle.js cardHexStand: they were only the Main Hallway's)
//   SAVES          a save made on the stage is a save where you stood; a save that names the stage comes back at the floor's start
//   THE ROBOTS     a Carrier's match is on the stage, the robot behind its forms off the field; a win sends it back where it stood. The Circuit's tutorial: the Fire Carrier's
//                  match on the stage, its lesson's first step (MOVE onto a lit hex) taken on the field
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

async function boot(search, pre) {
    const sb = makeBrowserSandbox({}); sb.location.search = search || '';
    const context = vm.createContext(sb);
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    run(`${pre || ''} gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; innerWidth = 1100;
        CARD_BATTLE.on = true; CARD_BATTLE.force3d = true;
        globalThis.__at = function (s) { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        globalThis.__ticks = function (n) { for (let i = 0; i < n; i++) { frame++; cardBattleTick(); } };
        globalThis.__tick = function (n) { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } };
        /* a named area of the floor: its outline in tiles, and the hex of it to stand on nearest its middle, clear of the furniture */
        globalThis.__area = function (id) { const r = _fp.F.byId.get('lab_hallway'), A = r.raw.areas.find(a => a.id === id); if (!A) return null; const P = A.poly.map(q => [q[0] / facilityScale() + 0.5, q[1] / facilityScale() + 0.5]);
            let mx = 0, my = 0; for (const q of P) { mx += q[0]; my += q[1]; } mx /= P.length; my /= P.length;
            const H = _cbHexesOf('lab_hallway', mx, my).cells.filter(c => facilityPointInPoly(c[0], c[1], P) && facilityStandOk(c[0], c[1]) && cardHexNb(c[0], c[1]).filter(n => facilityStandOk(n[0], n[1]) && facilityPointInPoly(n[0], n[1], P)).length >= 5);
            H.sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my)); return { id, label: A.label, poly: P, at: H[0] || null }; };
        /* a battle there: you on the area's hex, your squad by you, an enemy two tiles off on the area's floor */
        globalThis.__fight = function (id) { cardBattleReset(); __clearFoes(); const A = __area(id); if (!A || !A.at) return null; __at(A.at);
            partyMembers().forEach((f, i) => { f.x = A.at[0] + 0.4 + 0.2 * i; f.y = A.at[1] + 0.4; f.returningToCrystal = false; });
            let e = null; for (const d of [[2, 0], [-2, 0], [0, 2], [0, -2], [1.5, 1.5], [-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5]]) { const c = cardHexStand(A.at[0] + d[0], A.at[1] + d[1], 1.2); if (c && facilityPointInPoly(c[0], c[1], A.poly)) { e = __foe(c[0], c[1], { exact: true }); break; } }
            if (!e) return null; e.health = e.maxHealth = 1e6; return { A, e, squad: partyMembers().map(f => [f, f.x, f.y]), ex: e.x, ey: e.y }; };`);
    return { run, J };
}

(async () => {
    const S = await boot('?tutorial=skip');

    group('THE STAGE: a room of its own off the map, its field a hexagon nine across');
    check('on the hexagon floor the stage is in the map: an interior with no doorway, far from every other room', () => {
        const r = S.J(`(function(){ const R = _fp.F.byId.get(BATTLE_STAGE.room); if (!R) return null; const others = _fp.F.rooms.filter(q => q.id !== R.id && q.bb && !(q.bb[2] < R.bb[0] - 4 || q.bb[0] > R.bb[2] + 4 || q.bb[3] < R.bb[1] - 4 || q.bb[1] > R.bb[3] + 4)).map(q => q.id);
            return { label: R.label, portals: (_fp.portals || []).filter(p => p.room === R.id).length, near: others, errors: (_fp.F.errors || []).filter(e => /battle_stage/.test(e)) }; })()`);
        ok(r, 'no stage in the map'); same(r.label, 'Battle Stage', 'its label'); same(r.portals, 0, 'its doorways'); same(r.near.join(), '', 'rooms within four tiles of it'); same(r.errors.join(), '', 'map errors naming it');
    });
    check('the field: 61 hexes, rows of 5, 6, 7, 8, 9, 8, 7, 6, 5 (a regular hexagon nine across), every one open floor of the stage; its middle the room\'s', () => {
        const r = S.J(`(function(){ const H = battleStageHexes(), rows = new Map(); for (const c of H.cells) { const k = Math.round(c[1] / CB_HEX_H); rows.set(k, (rows.get(k) || 0) + 1); }
            return { n: H.cells.length, rows: [...rows.entries()].sort((p, q) => p[0] - q[0]).map(e => e[1]).join(), open: H.cells.every(c => facilityRoomIdAt(c[0], c[1]) === BATTLE_STAGE.room && facilityStandOk(c[0], c[1])), keys: H.keys.size, viaRoom: _cbHexesOf(BATTLE_STAGE.room, 0, 0) === H }; })()`);
        same(r.n, 61, 'hexes'); same(r.rows, '5,6,7,8,9,8,7,6,5', 'its rows'); same(r.open, true, 'each open floor of the stage'); same(r.keys, 61, 'keys'); same(r.viaRoom, true, 'the battle\'s hexes of the room are the field\'s');
    });

    group('A BATTLE IN EACH AREA: on the stage, in its look and with its furniture; back where you stood');
    const AREAS = [['lab_hallway', 'Main Hallway'], ['front_lobby', 'Server Room'], ['hx_lab', 'Experiment Lab'], ['show_room', 'Card Shop'], ['lounge', 'Lounge'], ['crystal_chamber', 'Crystal Chamber']];
    for (const [id, label] of AREAS) {
        const r = S.J(`(function(){ const F = __fight('${id}'); if (!F) return { none: true }; const x0 = player.x, y0 = player.y, roomThere = facilityRoomIdAt(x0, y0);
            const S0 = FP_ROOM_STYLE[roomThere], fl = _fp.F.floors.find(f => f.room === roomThere), kind = fl && (fl.style === 'wood' || fl.style === 'grate') ? fl.style : 'plate';
            const chose = cardBattleChoose(F.e), st = battleStageState(), H = cardHexRoom(), o = { label: F.A.label, chose, phase: cardBattlePhase(), room: facilityRoomIdAt(player.x, player.y), lay: _cb.lay && _cb.lay.room, field: H ? H.cells.length : 0 };
            o.onField = [..._cb.slots].length > 0 && [..._cb.slots].every(([u, q]) => H.keys.has(cardHexKey(q.x, q.y)) && Math.hypot(u.x - q.x, u.y - q.y) < 1e-6);
            o.look = [st.look.room, st.look.area, st.look.label, st.look.kind, st.look.fa, st.look.fb].join('|'); o.lookWant = [roomThere, '${id}', F.A.label, kind, S0.fa, S0.fb].join('|');
            const R = _fp.F.byId.get(BATTLE_STAGE.room), src = new Map(_fp.F.solids.map(s => [s.id, s])), mid = s => s.shape === 'circle' ? s.at : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2];
            o.pieces = st.furniture.length; o.has = _fp.F.solids.filter(s => s.room === roomThere && !BATTLE_STAGE.skip.test(s.kind) && facilityPointInPoly(mid(s)[0], mid(s)[1], F.A.poly)).length;
            o.theirs = st.furniture.every(p => { const s = src.get(p.id); return !!s && s.room === roomThere && facilityPointInPoly(mid(s)[0], mid(s)[1], F.A.poly); });
            o.offField = st.furniture.every(p => H.cells.every(c => Math.hypot(c[0] - p.x, c[1] - p.y) >= p.r + 0.5));
            o.inRoom = st.furniture.every(p => p.x - p.r >= R.bb[0] && p.x + p.r <= R.bb[2] && p.y - p.r >= R.bb[1] && p.y + p.r <= R.bb[3]);
            player.x -= 30; __ticks(400); o.stillOn = cardBattlePhase(); player.x += 30;   /* (nothing is "away" on the stage) */
            for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing); i++) __ticks(1);
            o.ran = cardBattleRun(); for (let i = 0; i < 3000 && cardBattlePhase() === 'on'; i++) __ticks(1);
            o.end = cardBattlePhase(); o.back = +Math.hypot(player.x - x0, player.y - y0).toFixed(4); o.squadBack = F.squad.every(([f, x, y]) => f.dead || Math.hypot(f.x - x, f.y - y) < 1e-6); o.foeBack = Math.hypot(F.e.x - F.ex, F.e.y - F.ey) < 1e-6;
            o.mapAgain = facilityRoomIdAt(player.x, player.y); __ticks(CARD_BATTLE.easeOut + 2); o.off = cardBattlePhase(); __clearFoes(); return o; })()`);
        check('a battle in the ' + label + ': on the stage, everyone on a hex of its 61; the floor the place\'s, its furniture the area\'s and off the field; not "away"; RUN; back where you stood', () => {
            ok(!r.none, 'no spot in the area to start one'); same(r.label, label, 'the area'); same(JSON.stringify([r.chose, r.phase, r.room, r.lay, r.field, r.onField]), JSON.stringify([true, 'on', 'battle_stage', 'battle_stage', 61, true]), 'chosen, on, on the stage, its field, everyone on a hex of it');
            same(r.look, r.lookWant, 'the floor\'s look (the room\'s floor there, as the 3D view draws it)');
            ok(r.has === 0 || r.pieces > 0, 'the area has ' + r.has + ' pieces of furniture, none brought'); same(JSON.stringify([r.theirs, r.offField, r.inRoom]), '[true,true,true]', 'its furniture: the area\'s own, off the field, inside the room');
            same(r.stillOn, 'on', 'not ended as "away" (you set 30 tiles off for 400 steps)'); same(JSON.stringify([r.ran, r.end]), '[true,"end"]', 'RUN: ran, the battle over');
            same(JSON.stringify([r.back, r.squadBack, r.foeBack, r.mapAgain, r.off]), '[0,true,true,"lab_hallway","off"]', 'you, your squad and the enemy back where they stood, on the floor; then off');
        });
    }

    group('THE CUT: a flash each way; the camera eases back where you stand');
    check('a flash at full as the battle is on the stage, gone in BATTLE_STAGE.flashOut steps; another as you are back; the camera\'s middle where you stand as it eases out, never on the stage', () => {
        const r = S.J(`(function(){ const F = __fight('lab_hallway'), x0 = player.x, y0 = player.y; cardBattleChoose(F.e); const o = { at: battleStageFlash() }; __ticks(BATTLE_STAGE.flashOut); o.gone = battleStageFlash();
            for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __ticks(1); cardBattleRun(); for (let i = 0; i < 3000 && cardBattlePhase() === 'on'; i++) __ticks(1);
            o.back = battleStageFlash() > 0.8; let far = 0; for (let i = 0; i < CARD_BATTLE.easeOut + 2; i++) { const c = cardBattleCam(); if (c) far = Math.max(far, Math.hypot(c.x - x0, c.y - y0)); __ticks(1); } o.far = +far.toFixed(3); o.off = cardBattlePhase(); __clearFoes(); return o; })()`);
        same(r.at, 1, 'the flash at the cut'); same(r.gone, 0, 'faded'); same(r.back, true, 'the flash back'); same(r.far, 0, 'the camera\'s middle off where you stand while it eases out'); same(r.off, 'off', 'then off');
    });

    group('THE BUG (OPEN-QUESTIONS.md, "The capsule", item 6): a battle away from the Main Hallway');
    check('by the Crystal, where a new game starts you (the Stairs Hallway, about (8, 17.3)): an enemy two tiles off; the battle is on the stage and still on after many steps (it ended on the next step, "away", laid out sixteen tiles off in the Main Hallway)', () => {
        const r = S.J(`(function(){ cardBattleReset(); __clearFoes(); const at = cardHexStand(8, 17.3, 1.5); __at(at); const e = __foe(at[0] + 2, at[1], {}); e.health = e.maxHealth = 1e6; const area = battleStageLook(at[0], at[1]).label;
            cardBattleChoose(e); __ticks(300); const o = { area, phase: cardBattlePhase(), room: facilityRoomIdAt(player.x, player.y), mid: _cb.lay ? facilityRoomIdAt(_cb.lay.mx, _cb.lay.my) : null }; cardBattleReset(); __clearFoes(); o.back = Math.hypot(player.x - at[0], player.y - at[1]) < 1e-6; return o; })()`);
        same(r.area, 'Stairs Hallway', 'the spot\'s area'); same(JSON.stringify([r.phase, r.room, r.mid, r.back]), '["on","battle_stage","battle_stage",true]', 'on, on the stage (the line\'s middle too), back where you stood');
    });
    check('out of a battle every named area of the floor has its hexes to stand on (js/cardbattle.js cardHexStand; they were only the Main Hallway\'s, its followers\' area)', () => {
        const r = S.J(`(function(){ const out = {}; for (const a of _fp.F.byId.get('lab_hallway').raw.areas) { const A = __area(a.id); if (!A || !A.at) { out[a.label] = 'no floor'; continue; } const h = cardHexStand(A.at[0] + 0.3, A.at[1] + 0.2, 1.2); out[a.label] = !!h && facilityPointInPoly(h[0], h[1], A.poly); } return out; })()`);
        for (const k of Object.keys(r)) same(r[k], true, k);
        ok(Object.keys(r).length >= 9, 'the areas: ' + Object.keys(r).join(', '));
    });
    check('the 2D frame and the 3D view\'s wiring: the page loads js/battlestage.js after the battle\'s scripts, with its boot check; the view builds the stage room and reads the stage', () => {
        const h = rd('game.html'), m = rd('view3d/gamemap.js'), v = rd('view3d/gameview.js');
        ok(/<script src="js\/techsecond\.js\?v=[^"]+"><\/script>\s*(<script src="js\/groundmoves\.js\?v=[^"]+"><\/script>\s*)?<script src="js\/battlestage\.js\?v=[^"]+"><\/script>/.test(h) && /"js\/battlestage\.js": "BATTLE_STAGE"/.test(h), 'the page');
        ok(/r\.id === 'battle_stage'/.test(m) && /get stage\(\) \{ return typeof battleStageView === "function"/.test(m), 'the map reader'); ok(/stageTick\(\); fit\(f0\);/.test(v) && /stageInfo\(\)/.test(v), 'the view');
    });

    group('SAVES: no battle is saved mid-fight; a save on the stage is a save where you stood');
    check('a save made while on the stage names the spot you stood on; a save naming the stage comes back at the floor\'s start, not on it', () => {
        const r = S.J(`(function(){ const F = __fight('lounge'), x0 = player.x, y0 = player.y; cardBattleChoose(F.e); const d = facilitySaveCollect(); const o = { onStage: facilityRoomIdAt(player.x, player.y), at: d.at, want: [Math.round(x0 * 100) / 100, Math.round(y0 * 100) / 100] };
            cardBattleReset(); __clearFoes(); const H = battleStageHexes().centre; d.at = [H[0], H[1]]; localStorage.setItem(FS.key, JSON.stringify(d)); const s0 = hexFloorHallSpot(); __at(s0); facilitySaveApply(facilitySaveLoad()); o.loaded = facilityRoomIdAt(player.x, player.y); o.start = Math.hypot(player.x - s0[0], player.y - s0[1]) < 1e-6; return o; })()`);
        same(r.onStage, 'battle_stage', 'on the stage'); same(JSON.stringify(r.at), JSON.stringify(r.want), 'the save\'s spot'); same(JSON.stringify([r.loaded, r.start]), '["lab_hallway",true]', 'loaded on the floor, at its start (where facilityPlayStart puts you)');
    });

    group('THE ROBOTS: a Carrier\'s match on the stage, the robot behind its forms');
    const C = await boot('?hexfloor&tutorial=skip');
    check('a Carrier challenged: its forms pop out on the floor, then the battle on the stage with them; the robot stands behind them off the field; won, it is back where it stood', () => {
        const r = C.J(`(function(){ const R = circuitRobots()[0], x0 = R.x, y0 = R.y; __at(cardHexStand(R.x - 1.5, R.y + 0.5, 1.5) || [R.x - 1.5, R.y]);
            const ch = circuitChallenge(R.id, true); const o = { ch, lead: !!R.lead };
            for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) { frame++; facilityTutorialTick(); cardBattleTick(); } for (let i = 0; i < 30; i++) { frame++; facilityTutorialTick(); cardBattleTick(); }
            const H = cardHexRoom(); o.on = cardBattlePhase(); o.room = facilityRoomIdAt(player.x, player.y); o.forms = R.forms.map(f => facilityRoomIdAt(f.x, f.y)).join(); o.robot = facilityRoomIdAt(R.x, R.y); o.robotOff = !!H && !H.keys.has(cardHexKey(R.x, R.y));
            o.clearOfFurniture = battleStageState().furniture.every(p => Math.hypot(p.x - R.x, p.y - R.y) >= p.r + 0.4);
            o.behind = !!_cb.lay && R.forms.every(f => ((R.x - _cb.lay.mx) * _cb.lay.ux + (R.y - _cb.lay.my) * _cb.lay.uy) > ((f.x - _cb.lay.mx) * _cb.lay.ux + (f.y - _cb.lay.my) * _cb.lay.uy));
            R.forms.forEach(f => { f.health = 0; f.dead = true; }); for (let i = 0; i < 10; i++) { frame++; facilityTutorialTick(); cardBattleTick(); }
            o.beaten = R.beaten; o.end = cardBattlePhase(); o.robotBack = Math.hypot(R.x - x0, R.y - y0) < 0.2 || facilityRoomIdAt(R.x, R.y) === 'lab_hallway'; o.robotRoom = facilityRoomIdAt(R.x, R.y); o.youBack = facilityRoomIdAt(player.x, player.y); return o; })()`);
        same(JSON.stringify([r.ch, r.lead]), '[true,false]', 'challenged where it stands'); same(JSON.stringify([r.on, r.room, r.robot, r.robotOff, r.behind]), '["on","battle_stage","battle_stage",true,true]', 'the battle on the stage, the robot there behind its forms, off the field');
        ok(r.forms.split(',').every(x => x === 'battle_stage'), 'its forms on the stage: ' + r.forms); same(r.clearOfFurniture, true, 'the robot clear of the furniture (none at the line\'s ends)'); same(JSON.stringify([r.beaten, r.robotRoom, r.youBack]), '[true,"lab_hallway","lab_hallway"]', 'won: the robot and you back on the floor');
    });
    const T = await boot('?hexfloor&engine=3d&battles=cards&instinct');
    T.run(`CIRCUIT_TUTORIAL.rnd = (function () { const q = [0.3, 0.5, 0.1, 0.9]; let i = 0; return function () { return q[i++ % q.length]; }; })();
        __at(circuitTutorialSpots().stage); __tick(1); dialogueClear(); __tick(1); dialogueClear();
        for (let i = 0; i < 400 && circuitTutorialBeat() === 'three'; i++) { frame++; facilityTutorialTick(); actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); }`);
    check('THE CIRCUIT\'S TUTORIAL: the Fire Carrier\'s match is on the stage with its lesson; round 1\'s MOVE onto a lit hex of the field is taken; won, you are back where you stood and on to its egg', () => {
        const r = T.J(`(function(){ const o = { beat: circuitTutorialBeat() }; if (o.beat !== 'carrier') return o; CARD_BATTLE.force3d = true; dialogueClear(); const R = circuitRobots().find(q => q.id === 'carrier_fire'); __at(_ctStand(R.x + 1.5, R.y)); const x0 = player.x, y0 = player.y; circuitChallenge(R.id);
            for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) { frame++; facilityTutorialTick(); }
            for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing); i++) _simStep(false);
            const f = circuitTutorialPicked(), H = cardHexRoom(), L = circuitTutorialLesson(); o.room = facilityRoomIdAt(player.x, player.y); o.step = L && L.step;
            const sq = cardBattleWalkSquares(f), e = _cb.foes[0]; o.lit = sq.length > 0 && sq.every(c => H.keys.has(cardHexKey(c[0], c[1]))); sq.sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y));
            o.walk = _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); o.done = (circuitTutorialLesson() || { done: [] }).done.join();
            R.forms.forEach(q => { q.health = 0; q.dead = true; }); for (let i = 0; i < 5; i++) { frame++; facilityTutorialTick(); } cardBattleEnd(); for (let i = 0; i < 5; i++) { frame++; facilityTutorialTick(); }
            o.back = Math.hypot(player.x - x0, player.y - y0) < 1e-6; o.beat2 = circuitTutorialBeat(); return o; })()`);
        same(r.beat, 'carrier', 'the tutorial at the Fire Carrier'); same(JSON.stringify([r.room, r.step, r.lit]), '["battle_stage","move",true]', 'on the stage, the lesson\'s MOVE, its lit hexes the field\'s');
        same(JSON.stringify([r.walk, r.done]), '[true,"move"]', 'MOVE taken, the step done'); same(JSON.stringify([r.back, r.beat2]), '[true,"egg1"]', 'back where you stood, on to its egg');
    });

    console.log('\n' + (failures ? failures + ' FAILING' : 'all passed'));
    failLoudExit(failures);
})();
