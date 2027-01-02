// CARD BATTLES, step 1 (js/cardbattle.js; docs/CARD-BATTLES.md §2.5, §2.6, §2.7, §2.12, §2.23, §2.24, §2.26, §2.27): behind ?cards with ?engine=3d, a battle STARTS when you choose a creature
// (a near one where you stand; a far one after a walk, a black screen and a landing in front of it, in its room and in its sight) or when a creature hits you or yours; it takes in the creatures
// round it; those outside it go for nobody of yours and your squad goes only for those in it; the camera eases to the fight (lower, turned, nearer); RUN ends it, and the creatures of a battle
// just ended start nothing for a while. The game logic, in the sandbox (the 3D view itself is checked by tests/view3d.js; the picture was seen in a real browser, not here).
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner, asked whether to move the suites set up on the old floor: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): the battles' RULES were
// checked in the old floor's open Crystal Chamber (the way back) from the switch until then; they are checked on the tests' own game now, the hexagon floor ('?tutorial=skip'), in the Main
// Hallway's area of the floor (partyCrystalRoom(), the floor's one room). Where a set-up leaned on the old chamber's walls (an enemy held by a wall, one out of reach behind it, you on the
// room's farthest square) it says so where it is changed.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
const OLD_PRICES = /^(costs: the Secondary by its form|QUAKE \(Brak|BLIGHT \(the Toxic|TRICKSTER \(the Flux|THE ROBOTS PLAY THE REWORKED)/;   // (written when an Ultimate cost 5 to 9: what they check is the energy's bookkeeping and the cards a robot plays, not the price; halved, 2026-12-25)
function prices(old) { globalThis.__pricesRun(`for (const k in ENERGY_COSTS) { const c = ENERGY_COSTS[k]; c[2] = c[2] || c[1]; c[1] = ${old} ? (c[2] === 4 ? 6 : c[2] === 5 ? 8 : 9) : c[2]; }`); }
function check(name, fn) { const old = OLD_PRICES.test(name); if (old) prices(true); try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } finally { if (old) prices(false); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    globalThis.__pricesRun = run;
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;');
    run(`globalThis.__cell = (room, k) => { const cs = partyRoomCells(room); return cs[Math.floor(cs.length * (k === undefined ? 0.5 : k))]; };
        globalThis.__SPEED = globalThis.__SPEED || { fast: CARD_BATTLE.speedFast, tiles: CARD_BATTLE.tiles.map(t => t.slice()) };   /* (SPEED, 2026-12-05: the game's own; the older checks run with one action point each and the old reach, __fresh) */
        globalThis.__fresh = (n) => { if (typeof TECH_SECOND !== "undefined") TECH_SECOND.on = false; /* (THE TECHNICIANS' SECONDARIES: the checks here are of today's; tests/techsecond.js checks the new ones, js/techsecond.js) */ CARD_BATTLE.noPoints = true; CARD_BATTLE.oneHand = false; /* (ONE HAND has checks of its own: tests/onehand.js) */ CARD_BATTLE.supply = false; /* (ENERGY FROM THE DECK has a check of its own) */ CARD_BATTLE.noBlockTwice = false; /* (NO BLOCK TWICE IN A ROW has a check of its own) */ CARD_BATTLE.typed = true; CARD_BATTLE.spread = true; CARD_BATTLE.chances.ult = 1; /* (the checks of what an Ultimate does: each of its effects lands; THE EFFECT CHANCES' own check rolls 25%) */ CARD_BATTLE.speedFast = Infinity; CARD_BATTLE.tiles = [[0.026, 3], [0.016, 2], [0, 1]]; CARD_BATTLE.byClass = false; CARD_BATTLE.instinct = false; CARD_BATTLE.plan = false; CARD_BATTLE.speedRound = false; /* (BOTH SIDES PLAN, BY SPEED: its own checks; the older ones play your round, then the enemies') */ CARD_BATTLE.energy = false; CARD_BATTLE.dice = false; /* (DICE CORE: random faces would move exact-damage checks; its own checks: tests/dicecore.js) */ CARD_BATTLE.deck = false; CARD_BATTLE.cubeOptions = false; CARD_BATTLE.showAll = false; CARD_BATTLE.dealt = false; CARD_BATTLE.foeBlock.on = false; CARD_BATTLE.deal.rnd = null; CARD_BATTLE.chance = false; CARD_BATTLE.conduit.on = false; CARD_BATTLE.deal.chance = 2;   /* (THE DEAL and the enemies' block have checks of their own: docs/DEALT-CARDS.md) */ cardBattleReset();   /* (each check of something else, at once; the charge and the cooldown by class have checks of their own) */ actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); frame = 1000;
            const c = __cell(partyCrystalRoom()); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
            for (let i = 0; i < n; i++) { spawnFollowerAtCrystal(['electric', 'core', 'fire'][i % 3]); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.5 + i * 0.2; f.y = player.y + 0.5; } partyTick(); return followers.slice(); };
        globalThis.__ant = (x, y) => { const e = __foe(crystal.x, crystal.y, { exact: true }); const c = _fpNearestCellOpen(x, y); e.x = c[0]; e.y = c[1]; e.moveSpeed = 0; e.baseMoveSpeed = 0; e.provoked = false; e.state = 'wander'; return e; };
        globalThis.__ticks = (n) => { for (let i = 0; i < n; i++) { frame++; cardBattleTick(); } };
        globalThis.__run = () => { const ran = cardBattleRun(); for (let i = 0; i < 3000 && cardBattlePhase() === 'on'; i++) { frame++; cardBattleTick(); } return ran; };   // (FORFEIT on your turn: closes at once, no last hit)`);

    group('THE SWITCH');
    run(`globalThis.__held = (f, id) => !!(f._cbMods && f._cbMods.some(m => !id || m.C === CARD_CHANCE[id])) || (!!f._cbModHold && !!f._cbMod && (!id || f._cbMod === CARD_CHANCE[id]));`);   // (an attack card placed on a follower: CARD_BATTLE.typed's MODIFY list, or the old single twist)
    check('off by default (no ?cards): choosing a creature starts nothing; a hit starts nothing; the camera is the game\'s own', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = false; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); const chose = cardBattleChoose(a); cardBattleHit(player, a); return { chose, phase: cardBattlePhase(), cam: cardBattleCam() }; })()`);
        same(r.chose, false, 'chose'); same(r.phase, 'off', 'phase'); same(r.cam, null, 'camera');
    });
    check('on, but the 3D view not drawing the room: nothing (step 1 is the 3D game\'s, §2.24)', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = false; const a = __ant(player.x + 2, player.y); return { chose: cardBattleChoose(a), phase: cardBattlePhase() }; })()`);
        same(r.chose, false, 'chose'); same(r.phase, 'off', 'phase');
    });

    group('A BATTLE STARTS');
    check('a near creature chosen: the battle is on at once, with the creatures round it (3.5 tiles, at most 4), cut away to THE BATTLE STAGE (2026-12-12; tests/battlestage.js), and you are back where you stood after it', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const x0 = player.x, y0 = player.y;
            const a = __ant(player.x + 2.5, player.y), b = __ant(a.x + 1, a.y + 1), c = __ant(a.x - 1, a.y + 1.5), d = __ant(a.x + 2, a.y - 1), e = __ant(a.x + 1, a.y - 1.6), far = __ant(a.x + 9, a.y);
            const chose = cardBattleChoose(a); const foes = cardBattleFoes(), o = { chose, phase: cardBattlePhase(), n: foes.length, hasA: foes.indexOf(a) >= 0, hasFar: foes.indexOf(far) >= 0, stage: facilityRoomIdAt(player.x, player.y) };
            cardBattleRun(); o.back = +Math.hypot(player.x - x0, player.y - y0).toFixed(3); for (const q of [a, b, c, d, e, far]) { q.dead = true; } actors = actors.filter(q => !q.dead); __ticks(CARD_BATTLE.easeOut + 2); return o; })()`);
        same(r.chose, true, 'chose'); same(r.phase, 'on', 'phase'); same(r.n, 4, 'at most four in it'); same(r.hasA, true, 'the one chosen'); same(r.hasFar, false, 'one far off'); same(r.stage, 'battle_stage', 'cut away to the stage'); same(r.back, 0, 'back where you stood');
    });
    check('ON THE STAGE a far creature chosen is not walked to: the battle is on at once on the stage, everyone on a hex of its field, and the camera eases in (THE BATTLE STAGE, 2026-12-12: "Quick flash cut"; §2.27\'s walk and black are the map\'s)', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 10, player.y - 1.5), o = { chose: cardBattleChoose(a), p0: cardBattlePhase(), room: facilityRoomIdAt(player.x, player.y), walking: !!(player.fpPath && player.fpPath.length) };
            const H = cardHexRoom(); o.onField = [..._cb.slots].every(([u, q]) => Math.hypot(u.x - q.x, u.y - q.y) < 1e-6 && H.keys.has(cardHexKey(q.x, q.y))); __ticks(CARD_BATTLE.easeIn + 2); const cam = cardBattleCam(); o.k = cam ? +cam.k.toFixed(2) : 0; cardBattleReset(); return o; })()`);
        same(r.chose, true, 'chose'); same(r.p0, 'on', 'on at once'); same(r.room, 'battle_stage', 'on the stage'); same(r.walking, false, 'not walking'); same(r.onField, true, 'everyone on a hex of the field'); same(r.k, 1, 'the camera in');
    });
    check('(THE MAP\'S, where the stage cannot be used: the old floor) a far creature chosen (§2.27): you walk towards it, then the black, then you and your squad land in front of it (in its room, in its sight), then the battle is on and the camera eases in', () => {
        const r = J(`(function(){ BATTLE_STAGE.on = false; try { __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 10, player.y - 1.5), x0 = player.x, y0 = player.y;   /* (10 tiles off: 7.5 on the old floor, where the line laid out round the middle put you more than 3 tiles on; 2026-12-12) */
            const o = { chose: cardBattleChoose(a), p0: cardBattlePhase(), walking: !!(player.fpPath && player.fpPath.length) };
            __ticks(CARD_BATTLE.walk); o.p1 = cardBattlePhase(); __ticks(CARD_BATTLE.blackIn); o.p2 = cardBattlePhase(); o.black = cardBattleBlack();
            o.dist = Math.hypot(player.x - a.x, player.y - a.y); o.sees = facilitySeesFrom(player.x, player.y, a.x, a.y); o.room = facilityRoomAt(player.x, player.y, _fp.F).id === facilityRoomAt(a.x, a.y, _fp.F).id;
            o.squad = partyMembers().map(f => +Math.hypot(f.x - player.x, f.y - player.y).toFixed(1)); o.moved = Math.hypot(player.x - x0, player.y - y0) > 3; o.onSquares = _cb.slots.size > 0 && [..._cb.slots].every(([x, s]) => Math.hypot(x.x - s.x, x.y - s.y) < 1e-6 && facilityRoomAt(s.x, s.y, _fp.F).id === facilityRoomAt(a.x, a.y, _fp.F).id);
            __ticks(CARD_BATTLE.blackHold + 1); o.p3 = cardBattlePhase(); __ticks(CARD_BATTLE.easeIn + 2); const cam = cardBattleCam(); o.k = cam ? +cam.k.toFixed(2) : 0; o.zoom = cam && cam.zoom; o.pitch = cam && Math.abs(cam.pitch - CARD_BATTLE.pitch * Math.PI / 180) < 1e-9 && cam.pitch < Math.PI / 4 && cam.pitch > Math.PI / 6;
            cardBattleReset(); return o; } finally { BATTLE_STAGE.on = true; } })()`);
        same(r.chose, true, 'chose'); same(r.p0, 'walk', 'first'); same(r.walking, true, 'you are not walking towards it'); same(r.p1, 'black', 'after the walk'); same(r.p2, 'black', 'in the black'); ok(r.black > 0.9, 'the black: ' + r.black);
        same(r.moved, true, 'not moved'); same(r.room, true, 'in its room'); same(r.onSquares, true, 'everyone on its square in its room, in the same black (the line-up, §2.31)');
        same(r.p3, 'on', 'then'); same(r.k, 1, 'the camera in'); ok(r.zoom > 1, 'nearer'); same(r.pitch, true, 'its angle CARD_BATTLE.pitch, more tilted than half way (under 45°, over the game\'s own 30°; the owner, 2026-12-13: "I\'d like a more tilted camera"; nearly top down before, over 45°, the owner, 2026-11-17: the tiles nearly square)');
    });
    check('a creature hitting you or your squad starts one at once (§2.5), cut away to THE BATTLE STAGE (2026-12-12)', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 1.5, player.y); const x0 = player.x; applyDamage(followers[0], 1, a); const o = { phase: cardBattlePhase(), has: cardBattleFoes().indexOf(a) >= 0, room: facilityRoomIdAt(player.x, player.y) }; cardBattleReset(); o.back = player.x === x0; return o; })()`);
        same(r.phase, 'on', 'phase'); same(r.has, true, 'the one that struck'); same(r.room, 'battle_stage', 'on the stage'); same(r.back, true, 'back where you stood');
    });

    group('IN A BATTLE');
    check('your squad and your gun go only for those in it (§2.6; that the creatures outside it walked past went with them, 2026-12-11)', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), out = __ant(player.x - 6, player.y + 1); out.provoked = true; out.currentTarget = player;
            cardBattleChoose(a); return { mayIn: cardBattleMayTarget(a), mayOut: cardBattleMayTarget(out), gun: targetNearest() !== out }; })()`);
        same(r.mayIn, true, 'your squad may go for one in it'); same(r.mayOut, false, 'your squad goes for one outside'); same(r.gun, true, 'your gun picks one outside');
    });
    check('the world goes on (§2.28, the owner: "Both at once"): a follower holding a room (HOLD) is not in the battle: it fights those outside it, and their hits on it start no battle', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const F = partyMembers(), held = F[2]; partyApplyStance([held], 'hold');
            const o = { posted: !!held.post, member: partyIsMember(held) }; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); const out = __ant(held.x + 1.5, held.y);   // (after the battle began: not one of it)
            o.heldMay = cardBattleMayTarget(out, held); o.squadMay = cardBattleMayTarget(out, partyMembers()[0]);
            __run(); __ticks(CARD_BATTLE.easeOut + CARD_BATTLE.calm + 4); applyDamage(held, 1, out); o.started = cardBattlePhase(); return o; })()`);
        same(r.posted, true, 'held'); same(r.member, false, 'still in the squad');
        same(r.heldMay, true, 'the one holding a room fights it'); same(r.squadMay, false, 'your squad does not');
        same(r.started, 'off', 'a hit on the one holding a room started a battle');
    });
    check('RUN ends it (§2.12): the camera eases back, and the enemies of the battle start nothing for a while; then all as ever', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(CARD_BATTLE.easeIn + 2);
            const o = { ran: __run(), p: cardBattlePhase() }; applyDamage(player, 1, a); o.after = cardBattlePhase();
            __ticks(CARD_BATTLE.easeOut + 2); o.off = cardBattlePhase(); o.cam = cardBattleCam(); return o; })()`);
        same(r.ran, true, 'ran'); same(r.p, 'end', 'phase'); same(r.after, 'end', 'its last blow started one again');
        same(r.off, 'off', 'phase, after the camera is out'); same(r.cam, null, 'the camera');
    });
    check('THE IDLE CAMERA (the owner, 2026-12-13: "if idle zoom in on the creatures and pairings"): in your planning turn with nothing touched for idleCam.wait frames, the camera moves in close, shot after shot: each of yours with the enemy it is set against (its order\'s target, else the nearest), then each enemy alone; a touch brings it back; never while the round plays out. And the battle camera more tilted ("I\'d like a more tilted camera"): 36 degrees, the catalog\'s stage keeping its 50', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.5, player.y + 1); cardBattleChoose(a);
            for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); } __ticks(CARD_BATTLE.easeIn + 2);
            const C = CARD_BATTLE.idleCam, o = {}, sq = _cbSquad().filter(_cbAlive), nm = u => _cb.foes.indexOf(u) >= 0 ? 'foe' + _cb.foes.indexOf(u) : 'mine';
            o.shots = cardBattleIdleShots().map(s => s.map(nm).join('+')).join(' ');
            const f = sq[0], far = [a, b].sort((p, q) => Math.hypot(q.x - f.x, q.y - f.y) - Math.hypot(p.x - f.x, p.y - f.y))[0]; _cb.orders.push({ f, kind: 'basic', target: far }); o.ordered = true; o.pair = nm(cardBattleIdleShots()[0][1]) === nm(far); _cb.orders.length = 0;   /* (an order as THE PLANNED TURN holds it, taken away again) */
            _cbTouchAt = frame; __ticks(C.wait - 5); o.early = _cb.idle.a; __ticks(45); o.on = _cb.idle.a > 0.5; const cam = cardBattleCam(); o.nearer = cam.zoom > _cb.idle.base * 1.1; o.low = cam.pitch < (CARD_BATTLE.pitch - 10) * Math.PI / 180 && CARD_BATTLE.idleCam.pitch < 15;
            __ticks(C.hold); o.next = _cb.idle.shot >= 1;
            _cbTouchAt = frame; __ticks(25); o.back = _cb.idle.a < 0.05;
            _cbTouchAt = frame - C.wait - 10; _cb.playing = true; __ticks(40); o.playing = _cb.idle.a; _cb.playing = false;
            _cbTouchAt = frame - C.wait - 10; _cb.sel = f; __ticks(40); o.picked = _cb.idle.a; _cb.sel = null; __ticks(40); o.putDown = _cb.idle.a > 0.5;   /* (THE CAMERA WAITS WHILE YOU CHOOSE, 2026-12-28) */
            o.pitch = CARD_BATTLE.pitch; o.show = CARD_BATTLE.showcasePitch; cardBattleReset(); return o; })()`);
        same(/^(mine\+foe\d )+foe\d foe\d$/.test(r.shots), true, 'each of yours paired with an enemy, then the two enemies: ' + r.shots);
        same(r.pair, true, 'a follower ordered on an enemy (THE PLANNED TURN: held till END TURN) is paired with that enemy, not the nearest');
        same(r.early, 0, 'not before the wait'); same(r.on, true, 'after it, in close'); same(r.nearer, true, 'nearer than the battle\'s own camera'); same(r.low, true, 'and down near the ground ("near ground lvl cams")'); same(r.next, true, 'the next shot after a hold');
        same(r.back, true, 'a touch brings it straight back'); same(r.playing, 0, 'never while the round plays out'); same(r.picked, 0, 'nor with one of yours picked, waiting for the tap that says where'); same(r.putDown, true, 'put down: in close again');
        same(r.pitch, 36, 'the battle camera at 36 degrees (50 before)'); same(r.show, 50, 'the catalog\'s stage keeps its own');
        same(/showcasePitch/.test(rd('js/showcase.js')), true, 'the catalog\'s stage reads its own angle');
    });
    check('A FOLLOWER WITH NO FACING YET (one loaded from a save that has not walked) turned to face across in a battle faces a number, not NaN: an evolved form drawn with NaN went missing from the 3D view (2026-12-13, two of three followers in a battle on the stage)', () => {
        const r = J(`(function(){ const u = { x: 0, y: 0 }; faceToward(u, 3, 0, 0.3); const v = { x: 0, y: 0, dirX: NaN, dirY: NaN }; faceToward(v, 0, 2, 1); return [u.dirX, u.dirY, v.dirX, v.dirY].map(n => Number.isFinite(n) ? Math.round(n * 100) / 100 : String(n)).join(); })()`);
        same(r, '1,0,0,1', 'facing the way wanted');
    });
    check('THE BARS IN THEIR OWN HEX ("Fit in its own hex"): a card battle\'s bar shorter than the 2D\'s, nearer the creature, its level and element over it; the 2D\'s unchanged. NO BLUR ON THE STAGE ("Off on the stage"): the dark edges only. THE FIT ("Always fit everyone") worked out from the picture the camera drew, held while a round plays out', () => {
        const r = J(`(function(){ return { F: CARD_BATTLE.floorLook, L: BATTLE_VIEW.bar.len }; })()`), F = r.F, c = rd('js/cardbattle.js'), b = rd('js/battleview.js');
        ok(F.len <= 45 && F.len < r.L && r.L === 60 && F.ahead <= 0.3 && F.stack === true, 'the sizes: ' + JSON.stringify(r));
        ok(/battleFloorBar\(a, f, chip, null, CARD_BATTLE\.floorLook\)/.test(c) && /function battleFloorBar\(a, f, chip, more, opt\)/.test(b) && /opt && opt\.len \? opt\.len : BATTLE_VIEW\.bar\.len/.test(b), 'the card battle\'s own bar; the 2D\'s as it was');
        ok(/stage = typeof battleStageOn === "function" && battleStageOn\(\)/.test(c) && /if \(!low && !stage && src && src\.width && !onGL\)/.test(c), 'the blur left out on the stage');
        ok(/function _cbFitTick\(\)/.test(c) && /_cbFitTick\(\); _cbIdleTick\(\);/.test(c) && /!_cb\.playing && !\(_cb\.camA > 0\.002\)/.test(c), 'the fit, each frame, held in a play-out');
    });
    check('ON THE STAGE none is let go: an enemy put far from you stays in the battle (THE BATTLE STAGE, 2026-12-12: nothing is ever "away" there)', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.5, player.y + 1); cardBattleChoose(a);
            for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); }
            a.x = player.x + CARD_BATTLE.leave + 2; player.x -= CARD_BATTLE.leave + 2; __ticks(10); const o = { n: cardBattleFoes().length, phase: cardBattlePhase() }; cardBattleReset(); return o; })()`);
        same(r.n, 2, 'both still in it'); same(r.phase, 'on', 'the battle on');
    });
    check('(THE MAP\'S, where the stage cannot be used: the old floor) one far from you all the same is let go: out of the battle, and the camera no longer takes it in; the last one let go ends the battle and the camera comes back', () => {
        const r = J(`(function(){ BATTLE_STAGE.on = false; try { __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.5, player.y + 1); cardBattleChoose(a);
            for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); }   /* (the turns begun, lined up) */
            const o = { both: cardBattleFoes().length }; a.x = player.x + CARD_BATTLE.leave + 2; __ticks(10);
            o.left = cardBattleFoes().indexOf(a) < 0; o.still = cardBattlePhase();
            b.x = player.x - CARD_BATTLE.leave - 2; b.y = player.y; __ticks(10); o.end = cardBattlePhase(); __ticks(CARD_BATTLE.easeOut + 5); o.cam = cardBattleCam(); o.off = cardBattlePhase();
            return o; } finally { BATTLE_STAGE.on = true; } })()`);
        same(r.both, 2, 'both in it'); same(r.left, true, 'the far one let go'); same(r.still, 'on', 'the battle with the other');
        same(r.end, 'end', 'the last one let go'); same(r.cam, null, 'the camera'); same(r.off, 'off', 'then');
    });
    check('it ends by itself when every creature in it is down', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(CARD_BATTLE.easeIn + 2); for (const f of cardBattleFoes()) f.dead = true; __ticks(1); return cardBattlePhase(); })()`);
        same(r, 'end', 'phase');
    });

    check('THE CLOCK AT HALF (§2.30; the owner, 2026-11-17: "time slows down to about half ... like the crystal being destroyed in half speed"; "Clock only"): in a battle every countdown of the world runs at half, the Crystal\'s idle refill (the raids\', the spawns\', the creatures\' bites and the turrets\' shots went, 2026-12-11); one in it at its own pace; out of a battle all as ever', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true;
            const a = __ant(player.x + 2, player.y), out = __ant(player.x - 6, player.y + 1);
            const clocks = (n) => { crystal.health = crystal.maxHealth / 2; _crystalDrawnAt = -1e9; const h0 = crystal.health;
                for (let i = 0; i < n; i++) { frame++; crystalRefillTick(); }
                return { refill: Math.round((crystal.health - h0) / crystal.maxHealth * CRYSTAL_POWER.refill.fullFrames * 1000) / 1000 }; };
            const o = { outside: { clocks: clocks(40), clock: cardBattleClock() } };
            cardBattleChoose(a); o.phase = cardBattlePhase();
            o.inside = { clocks: clocks(40), clock: [cardBattleClock(), cardBattleClock(out), cardBattleClock(a)] };
            cardBattleRun(); o.after = cardBattleClock(out); return o; })()`);
        same(r.phase, 'on', 'the battle'); same(JSON.stringify(r.outside.clocks), JSON.stringify({ refill: 40 }), 'out of a battle, after 40 frames: 40 frames of refill');
        same(JSON.stringify(r.inside.clocks), JSON.stringify({ refill: 20 }), 'in a battle, after 40 frames: half as far on');
        same(JSON.stringify(r.inside.clock), JSON.stringify([0.5, 0.5, 1]), 'the clock in a battle: the world\'s, one outside it, one in it'); same(r.outside.clock, 1, 'out of a battle'); same(r.after, 1, 'after RUN');
    });

    group('THE BATTLE SCREEN (step 2): SQUAD ROWS\' cards');
    check('each member\'s own cards (§2.25): its BASIC ATTACK always ready; each second attack it may use, its recharge its wait time at 2 s a turn (rounded up), ready or the turns left; its Ultimate by its meter', () => {
        const r = J(`(function(){ __fresh(3); const F = partyMembers(); F[0].evolved = 'jellyram'; F[0].element = 'core'; energyFill(F[0]); F[0].ultimateCharge = 100; F[1].evolved = 'rimestar'; F[1].element = 'ice'; energyFill(F[1]); F[1].ultimateCharge = 40;
            const a = cardBattleCards(F[0]), b = cardBattleCards(F[1]), egg = cardBattleCards(F[2]);
            const cooler = F.find(f => altCools(f)) || (F[2].role = 'brawler', F[2]); cooler._altReadyAt = frame + 150; const cooling = cardBattleCards(cooler).find(c => c.kind === 'move');   // (one that cools down after its move: a Brawler, js/moves.js altCools)
            const pick = cs => cs.map(c => c.kind + ':' + c.name + ':' + (c.ready ? 'R' : 'W') + (c.recharge ? ':' + c.recharge : '') + (c.kind === 'ult' ? ':' + c.charge : ''));
            return { a: pick(a), b: pick(b), egg: pick(egg), cooling: [cooling.ready, cooling.turns], wob: Math.max(1, Math.ceil(MOVES.wobble_slam.windup / 2)), icy: Math.max(1, Math.ceil(MOVES[b[1].name === MOVES.icicle_volley.name ? 'icicle_volley' : 'icicle_volley'].windup / 2)), fx: a[1].fx.length > 10 && b[2].fx.length > 10 }; })()`);
        same(r.a.join(), 'basic:BASIC ATTACK:R,move:WOBBLE SLAM:R:' + r.wob + ',ult:JELLY SHIELDS:R:100,block:BLOCK:R,walk:MOVE:R', 'the Jelly Ram\'s (its MOVE card last, §2.56)');
        same(r.b.join(), 'basic:BASIC ATTACK:R,move:ICICLE VOLLEY:R:' + r.icy + ',ult:WHITEOUT:W:40,block:BLOCK:R,walk:MOVE:R', 'the Rimestar\'s');
        same(r.egg.join(), 'basic:BASIC ATTACK:R,move:BASH:R:1,block:BLOCK:R,walk:MOVE:R', 'an egg\'s (BASH before it evolves)'); same(r.cooling.join(), 'false,2', 'a second attack cooling 2.5 s: 2 turns'); same(r.fx, true, 'the effect lines (the game\'s own)');
    });
    check('a named everyday attack is the basic card\'s name (a Mage\'s shot), with the game\'s own effect line', () => {
        const r = J(`(function(){ __fresh(1); const f = partyMembers()[0]; f.evolved = 'thunderhead'; f.element = 'electric'; energyFill(f); const c = cardBattleCards(f)[0]; return [c.kind, c.name, c.fx.length > 10]; })()`);
        same(r.join(), 'basic,CHAIN LIGHTNING,true', 'the basic card');
    });
    check('the screen: a battle on puts it up (body.cb-on) with the rest of the HUD out of its way; the network panel waits; game.html styles it after SQUAD ROWS', () => {
        const html = rd('game.html');
        ok(/body\.cb-on #cbScreen \{ display: block;/.test(html), 'the screen shown'); ok(/body\.cb-on :is\(#squadBar, #mixTool, #coreHud, #btnPack, #kitCards, #topToggles, #squadFly, #zoneLine\) \{ visibility: hidden !important; \}/.test(html), 'the HUD out of its way');
        ok(/cardBattleCam\(\)\) return;/.test(rd('js/facilitynet.js')), 'the network panel');
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(2); const on = cardBattleShown(); __run(); __ticks(CARD_BATTLE.easeOut + 2); return [on, cardBattleShown()]; })()`);
        same(r.join(), 'true,false', 'the screen up in the battle, and after it');
    });

    group('THE TURNS (step 3): one card, then the enemies one by one, fastest first; recharge by turns; RUN with a last hit; the cube commands only');
    run(`globalThis.__live = (n) => { for (let i = 0; i < n; i++) _simStep(false); };
        globalThis.__walker = (x, y) => { const e = __ant(x, y); e.moveSpeed = e.baseMoveSpeed = 0.04; return e; };
        globalThis.__nextTo = (u, t) => { const s = _cb.slots.get(t), o = _cbSq(u), H = cardHexRoom(), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== u).map(e => cardHexKey(e[1].x, e[1].y))), c = [];   /* (u onto a free hex next to t's, the nearest to u's own: §2.39's "next to", one of the 6 round it) */
            for (const [x, y] of cardHexNb(s.x, s.y)) { const k = cardHexKey(x, y); if (!taken.has(k) && H && H.keys.has(k) && facilitySeesFrom(x, y, s.x, s.y)) c.push([Math.hypot(x - o[0], y - o[1]), x, y]); }
            c.sort((p, q) => p[0] - q[0]); if (!c.length) return false; const [, x, y] = c[0]; _cb.slots.set(u, { x, y }); u.x = x; u.y = y; if (Number.isFinite(u.visualX)) { u.visualX = x; u.visualY = y; } return true; };`);
    const CARD_BATTLE_TETHER = J('CARD_BATTLE.tether');
    check('a battle on: your turn first; everyone in it holds still but the cube; the gun holds its fire; the screen says it is your turn', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const T = cardBattleTurnInfo(), h0 = a.health; firePlayerShot(a); __ticks(CARD_BATTLE.every + 1);
            return { who: T && T.who, foe: cardBattleHolds(a), member: cardBattleHolds(followers[0]), me: cardBattleHolds(player), gun: a.health === h0, banner: _cbEls && _cbEls.turn ? _cbEls.turn.textContent : '' }; })()`);
        same(r.who, 'you', 'first'); same(r.foe, true, 'the enemy holds'); same(r.member, true, 'a member holds'); same(r.me, false, 'the cube holds'); same(r.gun, true, 'the gun fired'); same(/YOUR TURN/.test(r.banner), true, 'the banner: ' + r.banner);
    });
    check('WHAT A CARD WILL DO, said while it is dragged (the owner, 2026-11-23: "Show it before you drop"): HITS NOW next to it; a Mage\'s CHARGES · LANDS IN 1 TURN; nothing said over no enemy; nothing played or changed; let go, it plays as before', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __walker(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const f = followers[0]; __nextTo(f, a); const P = (k, t) => { const p = cardBattlePreview(f, k, null, t); return p ? p.text + '/' + p.ok : 'none'; };
            const o = { now: P('basic', a), none: P('basic', null) }; CARD_BATTLE.byClass = true; const role = f.role; f.role = 'sniper'; o.mage = P('basic', a);
            o.who = cardBattleTurnInfo().who; o.acted = _cb.acted.size; o.charging = _cb.charge.size; o.played = cardBattlePlay(f, 'basic', null, a); o.charged = _cb.charge.has(f); f.role = role; CARD_BATTLE.byClass = false; return o; })()`);
        same(r.now, 'HITS NOW/now', 'next to it'); same(r.none, 'none', 'over no enemy'); same(r.mage, 'CHARGES \u00b7 LANDS IN 1 TURN/later', 'a Mage');
        same(JSON.stringify([r.who, r.acted, r.charging]), JSON.stringify(['you', 0, 0]), 'the preview changed nothing'); same(r.played, true, 'played'); same(r.charged, true, 'and it charges, as it said');
    });
    check('a basic card dragged onto an enemy: that follower alone does its attack on it (the game\'s own damage); then your other follower its card (the owner, 2026-11-17: each follower attacks); then each enemy its turn; then yours again', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __walker(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const f = followers[0]; __nextTo(f, a);   /* (next to it: whatever its role, it can hit it from its square, §2.39) */
            const h0 = a.health, o = { played: cardBattlePlay(f, 'basic', null, a) }; const T = cardBattleTurnInfo(); o.who = T.who; o.actor = T.actor === f; o.otherHolds = cardBattleHolds(followers[1]);
            const g = followers[1]; let second = false; const seen = []; let last = ''; for (let i = 0; i < 2400; i++) { __live(1); const t = cardBattleTurnInfo(); const k = t ? t.who : cardBattlePhase(); if (k !== last) { seen.push(k); last = k; }
                if (k === 'you' && !second) { o.firstAgain = cardBattlePlay(f, 'basic', null, a); __nextTo(g, a); o.second = second = cardBattlePlay(g, 'basic', null, a); last = 'act'; seen.push('act'); continue; } if (k === 'you' && second) break; }
            o.seen = seen.join(','); o.hurt = a.health < h0; o.again = cardBattlePlay(f, 'basic', null, a) || cardBattlePhase() !== 'on'; return o; })()`);
        same(r.played, true, 'played'); same(r.who, 'act', 'its turn'); same(r.actor, true, 'the follower'); same(r.otherHolds, true, 'the other member holds');
        same(r.firstAgain, false, 'the first played twice in a round'); same(r.second, true, 'the second played');
        same(r.hurt, true, 'the enemy took no damage'); same(/^act,you,act,foe,you$/.test(r.seen), true, 'the turns: ' + r.seen); same(r.again, true, 'your turn again (a new round: the first plays again)');
    });
    check('only on your turn, and only a card that is ready: not during another turn, not a member that is down (§2.22)', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const f = followers[0], g = followers[1]; g.health = 0; g.dead = true; const o = { down: cardBattlePlay(g, 'basic', null, a) }; o.first = cardBattlePlay(f, 'basic', null, a); o.during = cardBattlePlay(f, 'basic', null, a); return o; })()`);
        same(r.down, false, 'a member that is down played'); same(r.first, true, 'played'); same(r.during, false, 'played during its own turn');
    });
    check('the enemies act fastest first, by their own speed (§2.20), each in its own window', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.5, player.y + 0.8), c = __ant(player.x + 1.8, player.y - 0.8);
            a.baseMoveSpeed = 0.02; b.baseMoveSpeed = 0.06; c.baseMoveSpeed = 0.04; cardBattleChoose(a); __ticks(1); cardBattlePlay(followers[0], 'basic', null, a);
            const order = []; for (let i = 0; i < 4000; i++) { frame++; cardBattleTick(); const t = cardBattleTurnInfo(); if (t && t.who === 'foe' && t.actor && order[order.length - 1] !== t.actor) { order.push(t.actor); } if (t && t.who === 'you') { if (cardBattlePlay(followers[1], 'basic', null, a)) continue; break; } }
            return order.map(x => x === a ? 'a' : x === b ? 'b' : x === c ? 'c' : '?').join(''); })()`);
        same(r, 'bca', 'the order');
    });
    check('a second attack card: that follower does that move (its mode for the turn, then its own back); it then sits out its RECHARGE in turns, and is ready after', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.alt = null; const a = __ant(player.x + 1.4, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); __nextTo(f, a);   /* (in its move's reach: §2.39) */
            const mv = cardBattleCards(f).find(c => c.kind === 'move'); if (!mv) return { none: true }; const o = { id: mv.id, rech: mv.recharge, played: cardBattlePlay(f, 'move', mv.id, a), mode: f.alt };
            const waits = []; for (let turn = 0; turn < mv.recharge + 2; turn++) { for (let i = 0; i < 2000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); }
                const c = cardBattleCards(f).find(x => x.kind === 'move' && x.id === mv.id); waits.push(c.ready ? 'R' : c.turns); if (c.ready) break; cardBattlePlay(f, 'basic', null, a); }
            o.back = f.alt; o.waits = waits.join(','); return o; })()`);
        same(!!r.none, false, 'no second attack');
        same(r.played, true, 'played'); same(r.mode, r.id, 'its mode for the turn'); same(r.back, null, 'its own mode back');
        same(r.waits, Array.from({ length: r.rech }, (_, i) => r.rech - i).concat(['R']).join(','), 'the turns to wait (' + r.rech + ')');
    });
    check('an Ultimate card: playable with its meter full, it fires it (the meter empties); not before', () => {
        const r = J(`(function(){ __fresh(0); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; spawnFollowerAtCrystal('electric'); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0; f.x = player.x + 0.5; f.y = player.y + 0.5;
            const keepOpen = energyUltOpen; energyUltOpen = () => true;   /* (its Ultimate open, as with its energy filled: js/energy.js) */ const forms = Object.keys(FORM_ULTIMATES); for (const id of forms) { f.evolved = id; if (followerUltimate(f)) break; } partyTick();
            const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); if (!followerUltimate(f)) { energyUltOpen = keepOpen; return { none: true }; }
            f.ultimateCharge = 50; const o = { early: cardBattlePlay(f, 'ult', null, a) }; f.ultimateCharge = 100; o.full = cardBattlePlay(f, 'ult', null, a); o.after = f.ultimateCharge; o.form = f.evolved; energyUltOpen = keepOpen; return o; })()`);
        same(!!r.none, false, 'no form with an Ultimate to try'); { same(r.early, false, 'played at 50%'); same(r.full, true, 'played full'); same(r.after < 100, true, 'the meter emptied'); }
    });
    check('FORFEIT on your turn (the owner, 2026-12-24, superseding RUN §2.12 and the last hit §2.16): closes at once, no opponent attacks a last time, surrender page up; not during another turn', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __walker(player.x + 1.3, player.y), b = __walker(player.x + 1.5, player.y + 0.8); a.health = a.maxHealth = b.health = b.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            const o = {}; cardBattlePlay(followers[0], 'basic', null, a); o.during = cardBattleRun(); for (let i = 0; i < 2000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __live(1);
            const hp0 = followers.reduce((s, f) => s + f.health, 0); const info = _cbSurrenderInfo();
            o.them = info.them.map(m => m.name + ':' + m.hp); o.you = info.you.map(m => m.name + ':' + m.hp);
            o.ran = cardBattleRun(); o.turn = cardBattleTurnInfo(); o.page = cardBattleSurrenderOn();
            for (let i = 0; i < 300; i++) __live(1);
            o.end = cardBattlePhase(); o.hurt = followers.reduce((s, f) => s + f.health, 0) < hp0; cardBattleSurrenderHide(); return o; })()`);
        same(r.during, false, 'FORFEIT during another turn'); same(r.ran, true, 'FORFEIT'); same(r.turn, null, 'no enemy last-hit turn');
        same(r.page, true, 'surrender page up'); same(/run\.textContent = "FORFEIT"/.test(rd('js/cardbattle.js')), true, 'the button says FORFEIT');
        same(/WINS BY FORFEIT/.test(rd('js/cardbattle.js')) && /YOU SURRENDERED/.test(rd('js/cardbattle.js')), true, 'surrender page words');
        same(/ff-team/.test(rd('js/cardbattle.js')) && /ff-team/.test(rd('game.html')), true, 'surrender page shows the winner team and yours (owner 2026-12-24)');
        same(r.them.length >= 1 && r.you.length >= 1, true, 'both teams captured: them ' + r.them.join() + ' you ' + r.you.join());
        same(r.hurt, false, 'nobody was hit after forfeiting');
        same(r.end === 'end' || r.end === 'off', true, 'out: ' + r.end);
    });
    check('the drag: the cards carry what they play; the band\'s cards take the press; the screen dims them out of your turn; the hold-still in the follower step and the moves\' cycle; the gun', () => {
        const c = rd('js/cardbattle.js'), h = rd('game.html'), n = rd('js/npc.js'), e = rd('js/evolution.js'), i = rd('js/input.js');
        same(/data-kind="' \+ c\.kind/.test(c) && /addEventListener\("pointerdown", _cbDragStart\)/.test(c) && /findEnemyAtScreen\(p\[0\], p\[1\]\)/.test(c), true, 'the drag');
        same(/#cbScreen \.cb-card \{ pointer-events: auto; touch-action: none; \}/.test(h) && /#cbScreen:not\(\.yours\) \.cb-card/.test(h) && /#cbScreen \.cb-turn/.test(h), true, 'its look');
        same(/function updateNPC\(actor\) \{\n    if \(typeof cardBattleHolds === "function" && cardBattleHolds\(actor\)\) \{ cardBattleRest\(actor\); return; \}/.test(n), true, 'js/npc.js');
        same(/if \(typeof cardBattleHolds === "function" && cardBattleHolds\(f\)\) continue;/.test(e), true, 'js/evolution.js'); same(/function firePlayerShot\(foe\) \{\n    if \(typeof cardBattleTurn === "function" && cardBattleTurn\(\) && !\(typeof cardBattleShooting === "function" && cardBattleShooting\(\)\)\) return;/.test(i), true, 'the gun (it holds its fire in the turns but for the Gambler\'s own burst, §2.66)');
    });

    group('EITHER A BATTLE OR NONE (§2.35; the owner: "no intermediary fighting with my squad. It\'s either battle or no battle")');
    check('out of a battle, with the switch on, your squad and your gun fight nothing: a provoked creature beside them is not attacked in the game\'s own frames, and no battle starts; with the switch off they fight it as ever', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 1.6, player.y + 0.4); a.provoked = true; a.state = 'hunt'; a.noBite = true; a.health = a.maxHealth = 1e6;
            followerProjectiles.length = 0; projectiles.length = 0;   // (the shots an earlier check left in the air go; the facility's turrets, which fired as the world's, went on 2026-12-11)
            const mine = u => !!u && (u === player || partyMembers().indexOf(u) >= 0 || (typeof partyClone === 'function' && u === partyClone()));   // (you and your squad: a follower holding a room may fight, §2.28; a blow with no source is no one's: with no clone, partyClone() is null too)
            let squadHurt = 0; const by = [], _ad = applyDamage; applyDamage = function (t, amt, src) { if (t === a && mine(src)) { squadHurt += amt; by.push(Math.round(amt) + ' from ' + (src === player ? 'you' : 'a squad member (' + (src.element || '') + ')')); } return _ad.apply(this, arguments); };
            const h0 = a.health; __live(300); applyDamage = _ad; const o = { phase: cardBattlePhase(), hurt: squadHurt, by: by.slice(0, 4), gun: targetNearest() === a, picked: partyMembers().some(f => f._nearestEnemy === a) };
            CARD_BATTLE.on = false; __live(300); o.offHurt = h0 - a.health; return o; })()`);
        same(r.phase, 'off', 'a battle started'); same(r.hurt, 0, 'damage your side dealt it (' + r.by.join('; ') + ')'); same(r.gun, false, 'your gun locked on it'); same(r.picked, false, 'a member of your squad went for it');
        ok(r.offHurt > 0, 'with the switch off, your squad did not fight it');
    });
    check('a creature\'s blow on a follower, or on you, starts the battle and does not land; nor does the rest of that blow on another of yours that frame', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 1.5, player.y);
            const f1 = followers[0], f2 = followers[1], h1 = f1.health, h2 = f2.health; applyDamage(f1, 5, a); applyDamage(f2, 5, a); const o = { phase: cardBattlePhase(), l1: h1 - f1.health, l2: h2 - f2.health };
            cardBattleReset(); player.invuln = 0; const hp = health, b = __ant(player.x + 1.2, player.y + 0.6); o.ret = hurtPlayer(1, 4, b); o.phase2 = cardBattlePhase(); o.you = hp - health; return o; })()`);
        same(JSON.stringify([r.phase, r.l1, r.l2]), JSON.stringify(['on', 0, 0]), 'the battle on, the blow on the first and on the second');
        same(JSON.stringify([r.phase2, r.you, r.ret]), JSON.stringify(['on', 0, false]), 'on you: the battle on, your health, the blow');
    });
    check('out of a battle your squad fires no second attack and no Ultimate (it says ONLY IN A BATTLE), and it still evolves; the enemy card\'s ATTACK starts a battle with that creature', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = partyMembers()[0]; f.evolved = 'jellyram'; f.element = 'core'; f._moltAt = -9999; energyFill(f); f.ultimateCharge = 100;
            const a = __ant(f.x + 1, f.y); a.provoked = true; a.state = 'hunt'; a.noBite = true; a.health = a.maxHealth = 1e6; let wound = 0;
            for (let i = 0; i < 240; i++) { frame++; evolutionTick(); if (f._altWind > 0 || f._altLive) wound++; }
            const o = { wound, ult: followerUltFire(f), charge: f.ultimateCharge, said: cardBattleNoFight(f) };
            o.attack = mixToolAttack(a); o.phase = cardBattlePhase(); o.orders = followers.filter(u => u.attackOrder).length; return o; })()`);
        same(r.wound, 0, 'frames its second attack wound up or was live'); same(JSON.stringify([r.ult, r.charge, r.said]), JSON.stringify([false, 100, true]), 'its Ultimate, its meter, ONLY IN A BATTLE');
        same(JSON.stringify([r.attack, r.phase, r.orders]), JSON.stringify([1, 'on', 0]), 'ATTACK: taken, the battle on, no orders to fight outside one');
    });
    check('a follower holding a room is not your squad: it still fights what is in its room (§2.28), while your squad may not', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); const h = followers[2]; h.post = partyRoomAt(h.x, h.y); partyTick();
            return { holder: cardBattleMayTarget(a, h), squad: cardBattleMayTarget(a, partyMembers().filter(m => m !== h)[0]), holdNo: cardBattleNoFight(h) }; })()`);
        same(JSON.stringify([r.holder, r.squad, r.holdNo]), JSON.stringify([true, false, false]), 'the holder may, the squad may not, the holder is not held back');
    });

    check('a follower caught mid wind-up is not left rooted (build 2026-11-17gc; the owner: "my Thunderhead will be stuck in an animation [...] locked in place"): when the view comes on it drops the wind-up and follows you; it winds up nothing while a battle lines up, and still winds up and fires its move in its own turn', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = false; const o = {}, f = partyMembers()[0]; f.evolved = 'thunderhead'; f.element = 'electric'; f.role = 'sniper'; f._moltAt = -9999; energyFill(f); f.alt = 'static_vortex';
            const a = __ant(f.x + 4, f.y); a.provoked = true; a.state = 'hunt'; a.noBite = true; a.health = a.maxHealth = 1e6;   /* (the switch on but the view not showing, a room it does not draw: the fight is in real time, and it winds up) */
            let n = 0; while (!(f._altWind > 0) && n < 600) { __live(1); n++; } o.wound = f._altWind > 0;
            CARD_BATTLE.force3d = true; a.dead = true; a.health = 0; actors = actors.filter(x => x !== a);   /* (the view comes on: the switch, no battle) */
            const c = __cell(partyCrystalRoom(), 0.2); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null; const d0 = Math.hypot(f.x - player.x, f.y - player.y);
            __live(400); o.windAfter = f._altWind; o.nearer = +(d0 - Math.hypot(f.x - player.x, f.y - player.y)).toFixed(1);
            /* a battle it never has a turn in: it winds up nothing while the fight lines up, and is free when the battle is over */
            __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const g = partyMembers()[0]; g.evolved = 'thunderhead'; g.element = 'electric'; g.role = 'sniper'; g._moltAt = -9999; energyFill(g); g.alt = 'static_vortex';
            const b = __ant(player.x + 2, player.y); b.health = b.maxHealth = 1e6; cardBattleHit(player, b); let m = 0, intro = 0; while (!cardBattleTurn() && m < 900) { __live(1); m++; if (g._altWind > 0) intro++; } o.turn = cardBattleTurn(); o.introWind = intro;
            /* its own turn: its move winds up and fires (from 3 hexes: a Mage's Secondary reaches 4, 2026-12-25) */
            { const h = cardHex(b.x - 3, b.y); g.x = g.targetX = g.visualX = h[0]; g.y = g.targetY = g.visualY = h[1]; _cb.slots.set(g, { x: h[0], y: h[1] }); }
            o.played = cardBattlePlay(g, 'move', 'static_vortex', b); let k = 0, wind = 0, fired = false; while (cardBattleTurn() === 'act' && k < 400) { __live(1); k++; if (g._altWind > 0) wind++; if (elementEffects.some(e => e.type === 'staticVortex' && e.by === g)) fired = true; } o.wind = wind; o.fired = fired;
            while (cardBattleTurn() !== 'you' && k < 900) { __live(1); k++; } cardBattleEnd(); let q = 0; while (cardBattleActive() && q < 900) { __live(1); q++; } o.windEnd = g._altWind; return o; })()`);   /* (the battle over without another turn of its own; not RUN: the enemies' last hits it gives leave marks on you that outlive __fresh and made the next check's tap a plain walk) */
        same(JSON.stringify([r.wound, r.windAfter]), JSON.stringify([true, 0]), 'wound up in real time, then dropped when the view came on'); ok(r.nearer > 1, 'it followed you (' + r.nearer + ' tiles nearer)');
        same(JSON.stringify([r.turn, r.introWind]), JSON.stringify(['you', 0]), 'the turns began; frames it wound up while the battle lined up');
        same(JSON.stringify([r.played, r.wind > 0, r.fired, r.windEnd]), JSON.stringify([true, true, true, 0]), 'its own turn: played, wound up, STATIC VORTEX fired; nothing left after the battle');
    });

    check('health as a number is never 0 on one still standing (build 2026-11-17ge; the owner: "an enemy right now who has 0 HP in a card battle"): a sliver under half a point shows 1 on a follower\'s column, and the fan\'s chips and the squad bar read it the same way (the enemy list that showed it too is gone since build 2026-11-17ku: an enemy\'s health is its pin\'s bar)', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const o = { fn: [0.3, 0.6, 1, 39.5, 40, 0, -2].map(h => _cbHpShown(h)) };
            const a = __ant(player.x + 2, player.y); a.maxHealth = 40; cardBattleHit(player, a); const f = partyMembers()[0]; f.maxHealth = 50;
            let n = 0; while (!cardBattleTurn() && n < 900) { __live(1); n++; } a.health = 0.3; f.health = 0.2; cardBattleScreen(); o.turn = cardBattleTurn(); o.foeOk = _cbFoeOk(a); o.alive = _cbAlive(f);   /* (the slivers set once the turns begin: the chamber's turrets fire at a creature in the intro's frames, and a sliver would not survive a shot) */
            const E = _cbEls || {}; o.noList = !!_cbEls && !('foes' in E) && 'acts' in E; return o; })()`);   /* (a follower's column is an element of its own, read in the source below) */
        same(JSON.stringify(r.fn), JSON.stringify([1, 1, 1, 40, 40, 0, 0]), '_cbHpShown: a sliver is 1, a half rounds up, whole stays, nothing is 0');
        same(JSON.stringify([r.turn, r.foeOk, r.alive]), JSON.stringify(['you', true, true]), 'the battle on, the enemy still in it, the follower still up');
        same(r.noList, true, 'no enemy list on the battle screen (build 2026-11-17ku)'); ok(!/cb-foelist|cb-foes/.test(rd('js/cardbattle.js')), 'nothing in the battle\'s code makes or fills it');
        ok(/hp = _cbHpShown\(f\.health\), mx = /.test(rd('js/cardbattle.js')) && /_cbHpShown\(f\.health\)/.test(rd('js/cardfan.js')) && /_cbHpShown\(now\)/.test(rd('js/party.js')), 'a follower\'s column, the fan\'s chips and the squad bar read health the same way');
    });

    group('LINED UP, SIDE ON; THE BATTLE\'S SQUAD (the owner, 2026-11-17)');
    check('the turns begin lined up on squares: your squad on one side, the enemies on the other, each on its own tile, no two in one column across the line; everyone eases there and faces the other side', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2.4, player.y - 0.6), b = __ant(player.x + 3, player.y + 0.7), c = __ant(player.x + 2.2, player.y + 1.4); cardBattleChoose(a); __ticks(1);
            const L = _cb.lay; if (!L) return { none: true }; __ticks(120);
            const along = o => (o.x - L.mx) * L.ux + (o.y - L.my) * L.uy, us = [], keys = new Set(), at = [];
            for (const [o, s] of _cb.slots) { us.push(Math.round(along(s) * 10)); keys.add(s.x + ',' + s.y); at.push(Math.hypot(o.x - s.x, o.y - s.y)); }
            const mine = [...followers.filter(f => _cb.slots.has(f)), player].map(along), theirs = [a, b, c].map(along);
            return { n: _cb.slots.size, tiles: keys.size, cols: new Set(us).size, mineSide: mine.every(u => u < 0), theirSide: theirs.every(u => u > 0), at: Math.max(...at), axis: Math.abs(L.ux) + Math.abs(L.uy), dir: cardBattleCam() && cardBattleCam().dir, ux: L.ux, uy: L.uy, skew: CARD_BATTLE.skew }; })()`);
        same(!!r.none, false, 'no line-up'); same(r.n, 7, 'three of yours, you and three enemies'); same(r.tiles, 7, 'each its own tile'); same(r.cols, 7, 'no two in one column across the line');
        same(r.mineSide, true, 'yours on one side'); same(r.theirSide, true, 'theirs on the other'); ok(r.at < 0.05, 'eased to their squares: ' + r.at); same(r.axis, 1, 'along a direction of the floor');
        { const off = Math.asin(Math.max(-1, Math.min(1, -(Math.cos(r.dir) * r.ux + Math.sin(r.dir) * r.uy)))) * 180 / Math.PI; ok(Math.abs(off - r.skew) < 1e-6, 'the camera looks across the line, turned ' + r.skew + '° towards your side: ' + off); }
    });
    check('the one whose turn it is strikes from its square, next to the enemy (a step off it at most, §2.39: it was the walk up to strike), and is back on it after', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __walker(player.x + 2.4, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); __live(90);
            const f = followers[0]; __nextTo(f, a); const s = _cb.slots.get(f), h0 = a.health; cardBattlePlay(f, 'basic', null, a); let left = 0;
            for (let i = 0; i < 900 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { __live(1); const t = cardBattleTurnInfo(); if (t && t.actor === f) left = Math.max(left, Math.hypot(f.x - s.x, f.y - s.y)); }
            __live(60); return { left, back: Math.hypot(f.x - s.x, f.y - s.y), hurt: h0 - a.health, kept: _cb.slots.get(f) === s, role: f.role }; })()`);
        ok(r.left < CARD_BATTLE_TETHER + 0.1, 'it went off its square (' + r.role + '): ' + r.left); ok(r.back < 0.05, 'not back on its square: ' + r.back); ok(r.hurt > 0, 'the enemy not hurt (' + r.role + ')'); same(r.kept, true, 'its square kept');
    });
    check('all your squad down: the battle ends (§2.23), even where the fallen rejoin at once (the Crystal Chamber); one that comes back meanwhile is out of the battle', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const [f, g] = followers; f.health = 0; __ticks(1); f.health = f.maxHealth; const o = { back: cardBattlePlay(f, 'basic', null, a), phase1: cardBattlePhase() };
            g.health = 0; __ticks(2); o.phase2 = cardBattlePhase(); return o; })()`);
        same(r.back, false, 'one back from down played a card'); same(r.phase1, 'on', 'with one still up'); same(r.phase2 === 'end' || r.phase2 === 'off', true, 'all down: ' + r.phase2);
    });
    check('a dragged card shrinks to a floor tile under the finger; the camera\'s turn across the line is the 3D view\'s', () => {
        const c = rd('js/cardbattle.js'), h = rd('game.html'), v = rd('view3d/gameview.js');
        same(/t = _cbTilePx\(\), ball = typeof cardOrbGhost === "function" && cardOrbGhost\(/.test(c) && /w = orb && !ball \? Math\.round\(t \* 0\.7\) : t, h = orb \|\| ball \? w : Math\.round\(t \* 1\.3\);/.test(c) && /requestAnimationFrame\(shrink\)/.test(c), true, 'the shrink (to a tile; on the uniform screen a spark ball no wider, tests/formcards.js)');
        same(/#cbScreen \.cb-ghost :is\(\.cb-tag, \.cb-fx, \.cb-rc, \.cb-meter, \.cb-st\) \{ display: none; \}/.test(h), true, 'its look');
        same(/a0 \+ bk \* \(B\.side \? wrapA\(B\.dir - a0\) : acrossTurn\(B\.dir, a0\)\)/.test(v), true, 'view3d/gameview.js');
        same(/Math\.sin\(a\); DIR\.set\(Math\.cos\(elv\) \* ca/.test(v), true, 'the camera\'s direction still set after the battle\'s turn (a comment once swallowed it)');
    });

    check('(THE MAP\'S, where the stage cannot be used: the old floor; on the hexagon floor every battle is on THE BATTLE STAGE, tests/battlestage.js) a battle by a doorway is fought in one room (the owner, 2026-11-17): you and your squad in the next room are brought, in a black, onto squares in the enemies\' room, and you see them', () => {
        const r = J(`(function(){ BATTLE_STAGE.on = false; try { __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true;
            let door = null; for (const o of _fp.F.openings || []) if (o && o.rooms && o.rooms.length === 2 && o.a && o.b && partyRoomCells(o.rooms[0]).length > 30 && partyRoomCells(o.rooms[1]).length > 30) { door = o; break; }
            if (!door) return { none: true };
            const mx = (door.a[0] + door.b[0]) / 2, my = (door.a[1] + door.b[1]) / 2, near = (room, k) => { let b = null, bd = Infinity; for (const c of partyRoomCells(room)) { const d = Math.hypot(c[0] - mx, c[1] - my); if (d < bd && d > k) { bd = d; b = c; } } return b; };
            const mine = near(door.rooms[0], 1.2), theirs = near(door.rooms[1], 1.2); player.x = player.targetX = player.visualX = mine[0]; player.y = player.targetY = player.visualY = mine[1];
            followers.forEach((f, i) => { f.x = mine[0] + 0.1 * i; f.y = mine[1]; }); const a = __ant(theirs[0], theirs[1]);
            const o = { split: facilityRoomIdAt(player.x, player.y) !== facilityRoomIdAt(a.x, a.y), chose: cardBattleChoose(a) };
            let black = false; for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); if (cardBattlePhase() === 'black') black = true; }
            const room = facilityRoomIdAt(a.x, a.y); o.black = black; o.who = cardBattleTurnInfo() && cardBattleTurnInfo().who;
            o.allIn = [player].concat(followers).every(x => facilityRoomIdAt(x.x, x.y) === room); o.squares = [..._cb.slots.values()].every(s => facilityRoomIdAt(s.x, s.y) === room); o.seen = facilityShowsActor(a); cardBattleReset(); return o; } finally { BATTLE_STAGE.on = true; } })()`);
        same(!!r.none, false, 'no doorway to try'); same(r.split, true, 'the setup: you and it in two rooms'); same(r.chose, true, 'chose');
        same(r.black, true, 'the black'); same(r.who, 'you', 'then your turn'); same(r.squares, true, 'every square in its room'); same(r.allIn, true, 'all of yours in its room'); same(r.seen, true, 'it is seen');
    });

    check('the battle seen whole (the owner, 2026-11-17, under the arena\'s observatory): the 3D view makes what stands between a fighter and the camera see-through, a wall\'s or floor\'s tile left out, never a body nor the floor round a fighter; a failure there turns it off and keeps the view; the one-time tip waits', () => {
        const v = rd('view3d/gameview.js'), m = rd('view3d/gamemap.js'), c = rd('view3d/core.js'), ta = rd('js/techabilities.js'), h = rd('game.html'), cb = rd('js/cardbattle.js');
        same(/place\(dt\); (?:holdemTick\(f0\); )?seeThrough\(f0\);/.test(v), true, 'called each frame after the camera is placed');
        same(/RC\.layers\.enableAll\(\);/.test(v), true, 'every layer (the world is on 1 to 3)');
        same(/b\.holder\.userData\.body = true;/.test(v) && /if \(p\.userData && \(p\.userData\.body \|\| p\.userData\.fx3d\)\) return false;/.test(v), true, 'bodies never');
        same(/!B\.box\.containsPoint\(seeFeet\)/.test(v), true, 'never the floor round a fighter');
        same(/try \{ seeThroughStep\(f0\); \} catch \(e\) \{ seeBroke = true;/.test(v), true, 'a failure turns it off');
        same(/get battleFighters\(\) \{ return typeof cardBattleFighters === "function"/.test(m) && /function cardBattleFighters\(\)/.test(cb), true, 'the fighters reach the view');
        same(/if \(o2 && o2\.copy\) \{ g\.computeBoundingBox\(\); g\.computeBoundingSphere\(\); \}/.test(c), true, 'a merged room\'s bounds kept');
        same(/cardBattlePhase\(\) !== "off"\) return;/.test(ta) && /body\.cb-on #reefTip \{ display: none !important; \}/.test(h), true, 'the one-time tip waits');
    });

    group('A RETICLE ON EVERY ENEMY (§2.37; the owner: "So we need to fix that to where it shows each enemy with one of those")');
    check('in a battle the red corners go round each of its enemies, where the 3D view draws it by its camera as drawn (not placed again); the gun\'s own are not drawn; out of a battle the gun\'s as ever', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.6, player.y + 1);
            const pts = [], keep = { moveTo: ctx.moveTo, stroke: ctx.stroke, bar: _cbGroundBar }; let strokes = 0; _cbGroundBar = function () {};   /* (the corners only: the health on the ground has its own check) */ ctx.moveTo = function (x, y) { pts.push([x, y]); }; ctx.stroke = function () { strokes++; };
            const V0 = VIEW3D.view, S0 = VIEW3D.showing; let placed = 0; const fake = { screenNow: (x, y, h) => [x * 100, y * 100 - (h || 0)], screenOf: () => { placed++; return [0, 0]; }, has: () => true, top: () => 20 };
            const o = {}, at = e => [e.x * 100, e.y * 100 - 10], near = (p, e) => Math.hypot(p[0] - at(e)[0], p[1] - at(e)[1]) < 40;
            try {
                playerAttackMode = true; playerLockTarget = a; o.outBattle = cardBattleReticles(); drawLockReticle(); o.outStrokes = strokes;
                cardBattleChoose(a); __ticks(1); VIEW3D.view = fake; VIEW3D.showing = true; strokes = 0; pts.length = 0;
                o.taken = cardBattleReticles(); o.inStrokes = strokes; o.round = [a, b].map(e => pts.filter(p => near(p, e)).length);
                strokes = 0; pts.length = 0; drawLockReticle(); o.gunStrokes = strokes; o.allOnThem = pts.every(p => near(p, a) || near(p, b)); o.placed = placed; o.aiming = cardBattleAiming();
            } finally { VIEW3D.view = V0; VIEW3D.showing = S0; ctx.moveTo = keep.moveTo; ctx.stroke = keep.stroke; _cbGroundBar = keep.bar; playerAttackMode = false; playerLockTarget = null; }
            cardBattleReset(); o.after = cardBattleAiming(); return o; })()`);
        same(JSON.stringify([r.outBattle, r.outStrokes]), '[false,4]', 'out of a battle: not the battle\'s; the gun\'s four corners');
        same(JSON.stringify([r.taken, r.inStrokes].concat(r.round)), '[true,8,4,4]', 'in it: four corners round each of its two enemies');
        same(JSON.stringify([r.gunStrokes, r.allOnThem, r.placed, r.aiming, r.after]), '[8,true,0,true,false]', 'the gun\'s draw: the battle\'s corners only, all on its enemies; the camera not placed again; aiming in it, not after');
    });
    check('ON THE FLOOR IT STANDS ON (the owner, 2026-11-23: "In some card battles, the hit marker or the reticule is not correctly on top of the target whenever it\'s dragged over it"): the 3D view stands a body on its floor\'s own height (the arena\'s is 61 px under the lab\'s), and all a battle lays on the picture asks the view for that height too: an enemy\'s corners, its bar\'s dot, the point a dragged card is measured from, its lit square (flat: its middle\'s height at all four corners), the floor square under a finger (each square at its own height); on the lab\'s ground floor (0) all as before', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y);
            const keep = { lift: facilityLiftPx, bar: _cbGroundBar, drag: _cbDrag, to: typeof toCanvas === 'function' ? toCanvas : undefined }, V0 = VIEW3D.view, S0 = VIEW3D.showing; let asked = [];
            const fake = { screenNow: (x, y, h) => { asked.push([x, y, h, 'now']); return [x * 100, y * 100 - (h || 0)]; }, screenOf: (x, y, h) => { asked.push([x, y, h, 'of']); return [x * 100, y * 100 - (h || 0)]; }, has: () => true, top: () => 20 };
            const hs = () => [...new Set(asked.map(c => c[2]))].sort((p, q) => p - q).join(), o = {};
            try { cardBattleChoose(a); __ticks(1); VIEW3D.view = fake; VIEW3D.showing = true; toCanvas = (x, y) => [x, y];
                for (const L of [0, -61]) { const k = L ? 'low' : 'flat'; facilityLiftPx = () => L; _cbGroundBar = function () {};
                    asked = []; cardBattleReticles(); o[k + 'Corners'] = hs();
                    asked = []; _cbBarGeom(fake, a); o[k + 'Bar'] = hs();
                    asked = []; _cbDrag = { foe: a }; _cbFoeTileDraw(fake); o[k + 'Square'] = asked.length + ':' + hs(); _cbDrag = keep.drag;
                    asked = []; const at = fake.screenOf(a.x, a.y, L + CARD_BATTLE.pickH); asked = []; const got = _cbDragFoe({ clientX: at[0], clientY: at[1] }); o[k + 'Pick'] = (got === a) + ':' + hs(); }
                // a room whose floor is not all one height: each square of it where its own floor is, and a square's corners all at its middle's
                const sq = _cbSq(a), sx = sq[0], sy = sq[1]; facilityLiftPx = (x, y) => (x > sx + 0.2 ? -37 : -61);
                asked = []; _cbDrag = { foe: a }; _cbFoeTileDraw(fake); o.slopeSquare = hs(); _cbDrag = keep.drag;
                asked = []; const t = cardShapeTileAt(sx * 100, sy * 100 + 61, fake); o.tile = t ? [t.x - sx, t.y - sy].join() : null; o.tileAsked = asked.filter(c => c[3] === 'of').every(c => c[2] === facilityLiftPx(c[0], c[1]) || c[2] === facilityLiftPx(Math.round(c[0] - 0.5), c[1]) || c[2] === facilityLiftPx(c[0] - 1, c[1])) && asked.length > 4;
                o.lift = [cardBattleLift(sx, sy), cardBattleLift(NaN, 1), cardBattleLift(sx + 1, sy)].join();
            } finally { facilityLiftPx = keep.lift; _cbGroundBar = keep.bar; _cbDrag = keep.drag; VIEW3D.view = V0; VIEW3D.showing = S0; if (keep.to) toCanvas = keep.to; }
            cardBattleReset(); return o; })()`);
        same([r.flatCorners, r.flatBar, r.flatSquare, r.flatPick].join(' | '), '0,20 | 11 | 6:0 | true:30', 'on the lab\'s ground floor: the corners (its feet, its top), the bar\'s dot, the square\'s four corners, the pick (its own height over its feet)');
        same([r.lowCorners, r.lowBar, r.lowSquare, r.lowPick].join(' | '), '-61,-41 | -50 | 6:-61 | true:-31', 'on a floor 61 px lower each is asked 61 px lower: the corners, the bar\'s dot, the square, the pick');
        same(r.slopeSquare, '-61', 'a square on a slope is not flat (its corners were asked at more than one height)'); same(r.tile, '0,0', 'the floor square under a finger, on a floor not all one height'); same(r.tileAsked, true, 'a square of the room was asked at another\'s height'); same(r.lift, '-61,0,-37', 'the floor\'s height at a point (none for no point)');
        const files = ['js/cardbattle.js', 'js/cardshapes.js', 'js/cardults.js'].map(f => [f, rd(f).split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')]);
        for (const [f, src] of files) { const calls = src.match(/V\.screen(?:Now|Of)\((?:[^()]|\([^()]*\))*\)/g) || []; ok(calls.length > 0, f + ' asks the view nothing'); for (const c of calls) ok(/, (?:L|L \+ [^,]+|_csLift\([^)]*\)|cardBattleLift\([^)]*\)(?: \+ [^,]+)?)\)$/.test(c), f + ' asks the view for a height with no floor in it: ' + c); }
    });

    group('OVER LOW OBJECTS (§2.38; the owner: "ranged attacks can go over objects if, you know, they don\'t exceed a certain height"; "Card battles only")');
    check('(THE MAP\'S, where the stage cannot be used: the old floor; THE BATTLE STAGE\'s field has no cover, "Clear field only") in a battle\'s room a shot passes over a low object that gives cover (a crate, a barrel, a desk); a tall one still stops it; out of the battle, or fired from another room, the cover rule as ever', () => {
        const r = J(`(function(){ BATTLE_STAGE.on = false; try { __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const F = _fp.F;
            const across = so => { if (so.open || so.shape === 'circle' || !so.bb) return null; const cx = (so.bb[0] + so.bb[2]) / 2, cy = (so.bb[1] + so.bb[3]) / 2, w = so.bb[2] - so.bb[0] + 2.8, h = so.bb[3] - so.bb[1] + 2.8;
                for (const [dx, dy] of [[w / 2, 0], [0, h / 2]]) { const p = [cx - dx, cy - dy], q = [cx + dx, cy + dy], rm = facilityRoomIdAt(p[0], p[1]);
                    if (rm && rm === facilityRoomIdAt(q[0], q[1]) && facilityWalkable(p[0], p[1], F) && facilityWalkable(q[0], q[1], F) && partyRoomCells(rm).length > 20 && facilityShotStop(p[0], p[1], q[0], q[1], p[0], p[1], F)) return { p, q, room: rm, kind: so.kind }; } return null; };
            let L = null, H = null; for (const so of F.solids) { if (!L && so.cover && so.low) L = across(so); if (!H && !so.low && !so.cover) H = across(so); if (L && H) break; }
            if (!L || !H) return { none: [!!L, !!H] };
            const stop = (s, o) => !!facilityShotStop(s.p[0], s.p[1], s.q[0], s.q[1], o[0], o[1], F), other = partyRoomCells(L.room === partyCrystalRoom() ? 'arena' : partyCrystalRoom())[0];
            const o = { low: L.kind, tall: H.kind, before: stop(L, L.p) };
            const c = __cell(L.room, 0.4); player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; const a = __ant(c[0] + 2, c[1]); cardBattleChoose(a); for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __ticks(1);   /* (your squad brought in, in a black: then the turns) */
            o.room = _cb.lay && _cb.lay.room === L.room; o.inBattle = stop(L, L.p); o.fromOther = stop(L, other); o.tallIn = stop(H, L.p); cardBattleReset(); o.after = stop(L, L.p); return o; } finally { BATTLE_STAGE.on = true; } })()`);
        same(JSON.stringify(r.none || null), 'null', 'no low cover object or tall one with floor round it to try (found: ' + JSON.stringify(r.none) + ')');
        same(JSON.stringify([r.before, r.room, r.inBattle, r.fromOther, r.tallIn, r.after]), '[true,true,false,true,true,true]', 'a ' + r.low + ' stops it before; the battle in its room; over it in the battle; fired from another room; a ' + r.tall + ' in the battle; after it');
    });

    group('MOVE NOW, ATTACK LATER (§2.39; the owner: "it takes a move to reposition to attack the target, and it\'s based on their speed, how many tiles they can move, up to 3 if their speed is really high")');
    check('the tiles a turn by its lasting pace, 1 to 3 (the ants\' and the Ant Queen\'s went with them, 2026-12-11); a quick form\'s own pace counts', () => {
        const r = J(`(function(){ __fresh(0);
            return { paces: [0, 0.008, 0.012, 0.016, 0.018, 0.022, 0.023, 0.026, 0.028, 0.032].map(s => _cbTiles({ baseMoveSpeed: s })),
                plain: _cbTiles({ baseMoveSpeed: 0.02 }), skink: _cbTiles({ baseMoveSpeed: 0.02, evolved: 'electroskink' }), pace: EVOLUTIONS.electroskink.pace }; })()`);
        same(r.paces.join(), '0,1,1,2,2,2,2,3,3,3', 'by pace (0, 0.008, 0.012, 0.016, 0.018, 0.022, 0.023, 0.026, 0.028, 0.032)'); 
        same(JSON.stringify([r.plain, r.skink]), '[2,3]', 'a pace of 0.02 as itself and as an Electro Skink (its pace ' + r.pace + ')');
    });
    check('a Brawler that cannot hit from its square: its card is a walk instead (the owner: "Automatic"), up to its tiles, onto a free square next to the enemy; the card stays ready, nothing is hurt, the banner says so; that is its square; then the enemies; next turn the card is its attack', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'brawler'; f.moveSpeed = f.baseMoveSpeed = 0.028; f.health = f.maxHealth = 1e5;
            const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            const s0 = _cbSq(f), qa = _cbSq(a), h0 = a.health, o = { d0: Math.hypot(s0[0] - qa[0], s0[1] - qa[1]), can0: _cbCanHit(f, a, 'basic'), played: cardBattlePlay(f, 'basic', null, a) };
            const T = cardBattleTurnInfo(); o.walk = T.walk; o.holds = cardBattleHolds(f); __ticks(CARD_BATTLE.every + 1); o.banner = _cbEls && _cbEls.turn ? _cbEls.turn.textContent : '';
            for (let i = 0; i < 600 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1);
            const s1 = _cbSq(f); o.at = +Math.hypot(f.x - s1[0], f.y - s1[1]).toFixed(3); o.steps = Math.max(Math.abs(s1[0] - s0[0]), Math.abs(s1[1] - s0[1])); o.d1 = +Math.hypot(s1[0] - qa[0], s1[1] - qa[1]).toFixed(2);
            o.hurt = h0 - a.health; o.ready = cardBattleCards(f).find(c => c.kind === 'basic').ready; o.next = cardBattleTurnInfo() && cardBattleTurnInfo().who;
            for (let i = 0; i < 2000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __live(1);
            o.can1 = _cbCanHit(f, a, 'basic'); o.played2 = cardBattlePlay(f, 'basic', null, a); o.walk2 = cardBattleTurnInfo() && cardBattleTurnInfo().walk;
            for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); o.hurt2 = h0 - a.health; return o; })()`);
        same(JSON.stringify([r.d0, r.can0, r.played]), '[4,false,true]', 'four tiles off, out of its reach, played');
        same(JSON.stringify([r.walk, r.holds]), '[3,true]', 'a walk of its three tiles, the battle walking it'); ok(/MOVES 3 TILES/.test(r.banner), 'the banner: ' + r.banner);
        ok(r.at < 0.01 && r.steps >= 1 && r.steps <= 3 && r.d1 <= 1.5, 'on its new square, next to the enemy (' + r.at + ' off it, ' + r.steps + ' squares from its own, ' + r.d1 + ' from the enemy)');
        same(JSON.stringify([r.hurt, r.ready, r.next]), '[0,true,"foe"]', 'nothing hurt, its card still ready, the enemies\' turn');
        same(JSON.stringify([r.can1, r.played2, r.walk2]), '[true,true,0]', 'next turn: next to it, the card is its attack'); ok(r.hurt2 > 0, 'the enemy not hurt by it');
    });
    check('a Mage hits from its square, near or as far as its basic reaches (3 tiles, the owner, 2026-12-11), when it sees the enemy: from next to it (no backing off) and from three tiles (no walking in), and is on its square after; from six tiles it walks in', () => {
        const r = J(`(function(){ const one = far => { __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'sniper'; f.health = f.maxHealth = 1e5; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
                if (far) { const s = _cbSq(a), taken = new Set([..._cb.slots.values()].map(q => q.x + ',' + q.y)), c = far === 6 ? cardHexRoom().cells.filter(c => !taken.has(c[0] + ',' + c[1]) && Math.hypot(c[0] - s[0], c[1] - s[1]) >= 4.4 && facilitySeesFrom(c[0], c[1], s[0], s[1])).sort((p, q) => Math.hypot(q[0] - s[0], q[1] - s[1]) - Math.hypot(p[0] - s[0], p[1] - s[1]))[0] : cardHexRoom().cells.filter(c => !taken.has(c[0] + ',' + c[1]) && Math.abs(Math.hypot(c[0] - s[0], c[1] - s[1]) - 2.9) < 0.15 && facilitySeesFrom(c[0], c[1], s[0], s[1]))[0]; if (!c) return null;   /* (THE BATTLE STAGE, 2026-12-12: its field is nine hexes across, so "six tiles" is the farthest hex from the enemy, over 4.4: past its reach all the same) */ _cb.slots.set(f, { x: c[0], y: c[1] }); f.x = c[0]; f.y = c[1]; }
                else __nextTo(f, a);
                const s = _cb.slots.get(f), d = Math.hypot(s.x - _cbSq(a)[0], s.y - _cbSq(a)[1]), h0 = a.health, played = cardBattlePlay(f, 'basic', null, a), walk = cardBattleTurnInfo().walk; let left = 0;
                for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) { __live(1); left = Math.max(left, Math.hypot(f.x - s.x, f.y - s.y)); }
                return { d: +d.toFixed(2), played, walk, left: +left.toFixed(2), hurt: h0 - a.health > 0, back: +Math.hypot(f.x - s.x, f.y - s.y).toFixed(2) }; };
            return { near: one(false), far: one(3), six: one(6) }; })()`);
        ok(r.six && r.six.walk > 0 && !r.six.hurt, 'from past its reach (the field\'s farthest hex, over 4.4 tiles) it walks in and does not hit this turn: ' + JSON.stringify(r.six));
        for (const k of ['near', 'far']) { const o = r[k]; ok(o, 'no square six tiles off in sight to try'); same(JSON.stringify([o.played, o.walk, o.hurt]), '[true,0,true]', k + ' (' + o.d + ' tiles): played, no walk, the enemy hurt'); ok(o.left < 0.3 && o.back < 0.3, k + ': it moved off its square (' + o.left + ', ' + o.back + ')'); }
    });
    check('one that cannot see the enemy from its square (a wall or a tall object in the way) walks to the nearest square it can, the fewest steps', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'sniper'; f.moveSpeed = f.baseMoveSpeed = 0.028; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const s = _cbSq(f), keep = facilitySeesFrom; facilitySeesFrom = function (x0, y0, x1, y1) { return !(Math.abs(x0 - s[0]) < 0.01 && Math.abs(y0 - s[1]) < 0.01) && keep(x0, y0, x1, y1); };   /* (as if a tall object stood between its square and the enemy) */
            let o; try { o = { can: _cbCanHit(f, a, 'basic'), played: cardBattlePlay(f, 'basic', null, a), walk: cardBattleTurnInfo().walk }; } finally { facilitySeesFrom = keep; } return o; })()`);
        same(JSON.stringify([r.can, r.played, r.walk]), '[false,true,1]', 'out of sight from its square; played: a walk of one square');
    });
    check('no way nearer (no pace to walk with, or boxed in): nothing is played, it is still your turn, and the banner says so for a moment (words over the world wait while the battle\'s camera is up)', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'brawler'; f.moveSpeed = f.baseMoveSpeed = 0; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const o = { can: _cbCanHit(f, a, 'basic'), played: cardBattlePlay(f, 'basic', null, a), who: cardBattleTurnInfo().who }; __ticks(CARD_BATTLE.every + 1); o.banner = _cbEls && _cbEls.turn ? _cbEls.turn.textContent : '';
            __ticks(130); o.later = _cbEls && _cbEls.turn ? _cbEls.turn.textContent : ''; return o; })()`);
        same(JSON.stringify([r.can, r.played, r.who]), '[false,false,"you"]', 'out of its reach, not played, your turn still'); ok(/ · NO WAY THROUGH$/.test(r.banner), 'the banner: ' + r.banner); ok(/^YOUR TURN/.test(r.later), 'the banner after: ' + r.later);
    });
    check('the walk keeps to the battle\'s room and the floor, never onto or through a taken square (its own side\'s too: the owner, 2026-11-18, "Make sure that they avoid interactions with their teammates"), no further than its tiles; boxed in by its own side it has no way', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2.4, player.y - 0.6), b = __ant(player.x + 3, player.y + 0.7), c = __ant(player.x + 2.2, player.y + 1.4); cardBattleChoose(a); __ticks(1);
            const room = _cb.lay.room, bad = [];
            for (const f of followers) { f.role = 'brawler'; const all = new Set([..._cb.slots.entries()].filter(e => e[0] !== f).map(e => cardHexKey(e[1].x, e[1].y))); for (const t of [a, b, c]) { const w = _cbWalkPath(f, t, 'basic'); if (!w) continue; let p = _cbSq(f);
                if (w.length > _cbTiles(f)) bad.push('too long'); if (all.has(cardHexKey(...w[w.length - 1]))) bad.push('ends on a hex');
                for (const q of w) { if (all.has(cardHexKey(q[0], q[1]))) bad.push('through a taken hex'); if (facilityRoomIdAt(q[0], q[1]) !== room) bad.push('off the room'); if (Math.abs(Math.hypot(q[0] - p[0], q[1] - p[1]) - 1) > 1e-6 || !_cbHexEdgeOk(p[0], p[1], q[0], q[1])) bad.push('not a step'); p = q; } } }
            const f = followers[0], s = _cbSq(f); for (const [x, y] of cardHexNb(s[0], s[1])) { _cb.slots.set({ dead: false, health: 1 }, { x, y }); }   /* (boxed in by its own side: no way round, none through) */
            return { bad: [...new Set(bad)], boxed: !!_cbWalkPath(f, a, 'basic') }; })()`);
        same(r.bad.join('; '), '', 'the walks'); same(r.boxed, false, 'boxed in by its own side, it walked through');
    });
    check('an enemy the same (the owner: "both enemy and ally"): not next to any of yours, its turn is a walk of its tiles towards its prey and it bites nobody; next to one, it bites', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'sniper'; const a = __walker(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            const turn = () => { const seen = { walk: 0, hurt: 0 }; cardBattlePlay(f, 'basic', null, a); for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { const t = cardBattleTurnInfo(); if (t && t.who === 'foe' && t.actor === a) { if (t.walk) seen.walk = t.walk; if (_cb.turn.hit) seen.hurt = 1; } __live(1); } seen.d = +Math.hypot(_cbSq(a)[0] - _cbSq(f)[0], _cbSq(a)[1] - _cbSq(f)[1]).toFixed(2); return seen; };   /* (hurt: its blow landed, by the battle's own reckoning) */
            const d0 = Math.hypot(_cbSq(a)[0] - _cbSq(f)[0], _cbSq(a)[1] - _cbSq(f)[1]), one = turn(), two = turn(); return { d0, tiles: _cbTiles(a), one, two }; })()`);
        ok(r.d0 > 1.5, 'the setup: it began next to one of yours (' + r.d0 + ')'); ok(r.one.walk >= 1 && r.one.walk <= r.tiles && r.one.hurt === 0, 'its first turn: a walk of ' + r.one.walk + ' (its tiles ' + r.tiles + '), its blow landing: ' + r.one.hurt);
        ok(r.one.d <= 1.5 || r.two.walk >= 1, 'it got no nearer (' + r.one.d + ')'); ok(r.one.d > 1.5 || (r.two.walk === 0 && r.two.hurt > 0), 'next to it, its second turn bit nobody (' + JSON.stringify(r.two) + ')');
    });
    check('on its attack\'s turn one keeps to its square on its own legs (a tether), and a leap or a dash carries it to a new square', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const s = _cbSq(f), T = {}; f.x = s[0]; f.y = s[1]; f.baseMoveSpeed = f.moveSpeed = 0.025; _cbTether(T, f); let far = 0;
            for (let i = 0; i < 120; i++) { f.x += 0.025; _cbTether(T, f); far = Math.max(far, Math.hypot(f.x - s[0], f.y - s[1])); }
            const walked = +far.toFixed(2); _cbResquare(f); const kept = _cbSq(f).join() === s.join();
            f.x += 2.4; _cbTether(T, f); const carried = +Math.hypot(f.x - s[0], f.y - s[1]).toFixed(2); _cbResquare(f); const s2 = _cbSq(f);
            return { walked, kept, carried, moved: s2.join() !== s.join(), near: +Math.hypot(s2[0] - f.x, s2[1] - f.y).toFixed(2) }; })()`);
        ok(r.walked <= CARD_BATTLE_TETHER + 0.03, 'it walked off its square: ' + r.walked); same(r.kept, true, 'a step within the tether keeps its square');
        ok(r.carried > 2, 'the carry was held back: ' + r.carried); same(r.moved, true, 'carried: a new square'); ok(r.near < 1.5, 'its new square far from where it was carried: ' + r.near);
    });

    group('THE FRONT LINE (§2.40; the owner: "the predators typically attack who\'s in front of them ... we can have characters absorb damage in front lines")');
    check('lined up in the formation\'s order, whatever the squad\'s: a Brawler on the front square, then a technician, then a Mage; you behind them all', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const [m, t, b] = followers; m.role = 'sniper'; t.role = 'camper'; b.role = 'brawler'; const a = __ant(player.x + 2.4, player.y); cardBattleChoose(a); __ticks(1);
            const L = _cb.lay, along = u => { const s = _cbSq(u); return (s[0] - L.mx) * L.ux + (s[1] - L.my) * L.uy; };
            return { squad: _cb.squad.map(f => f.role).join(), b: along(b), t: along(t), m: along(m), you: along(player) }; })()`);
        same(r.squad, 'sniper,camper,brawler', 'the setup: the squad\'s own order, the Mage first');
        ok(r.b > r.t && r.t > r.m && r.m > r.you, 'from the middle of the line: the Brawler ' + r.b + ', the technician ' + r.t + ', the Mage ' + r.m + ', you ' + r.you);
    });
    check('a creature goes for the one in front of it, not the one it was after (the Mage that shot it, behind): the Brawler in front, far off or next to it; next to it, its turn is the bite', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const [m, b] = followers; m.role = 'sniper'; b.role = 'brawler'; const a = __walker(player.x + 2.4, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            a.currentTarget = m; a.lastAttacker = m;   /* (as if the Mage had shot it) */
            const o = { far: _cbFront(a, [m, b, player]) === b }; __nextTo(b, a); o.near = _cbFront(a, [m, b, player]) === b;
            _cbFoesTurn(false); const T = cardBattleTurnInfo(); o.turn = !!T && T.actor === a; o.walk = T ? T.walk : -1; o.prey = a.currentTarget === b ? 'the Brawler' : a.currentTarget === m ? 'the Mage' : 'another'; return o; })()`);
        same(JSON.stringify([r.far, r.near, r.turn, r.walk, r.prey]), '[true,true,true,0,"the Brawler"]', 'in front far off, in front next to it, its turn, no walk, its prey');
    });
    check('one of yours in the way is a wall to it: with the Brawler in front and the Mage behind, its walk goes for the Brawler', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const [m, b] = followers; m.role = 'sniper'; b.role = 'brawler'; const a = __walker(player.x + 2.4, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            a.currentTarget = m; const d0 = Math.hypot(_cbSq(a)[0] - _cbSq(b)[0], _cbSq(a)[1] - _cbSq(b)[1]); _cbFoesTurn(false); const T = cardBattleTurnInfo(), prey = a.currentTarget === b ? 'the Brawler' : 'the Mage';
            for (let i = 0; i < 300 && cardBattleTurnInfo() && cardBattleTurnInfo().actor === a; i++) { frame++; cardBattleTick(); }
            return { walk: T ? T.walk : 0, prey, d0: +d0.toFixed(2), d1: +Math.hypot(_cbSq(a)[0] - _cbSq(b)[0], _cbSq(a)[1] - _cbSq(b)[1]).toFixed(2) }; })()`);
        same(r.prey, 'the Brawler', 'its prey'); ok(r.walk >= 1 && r.d1 < r.d0, 'it walked ' + r.walk + ' towards the Brawler (' + r.d0 + ' to ' + r.d1 + ')');
    });

    check('one at a time (the owner, 2026-11-17): the pop-up holds the follower whose turn it is, in the squad\'s order; only its cards play; played, the next one\'s; HEXFIRE\'s card has its picture; the light copy of the art', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            const [f, g] = _cbSquad(), o = { first: _cbCurrent() === f, outOfTurn: cardBattlePlay(g, 'basic', null, a), inTurn: cardBattlePlay(f, 'basic', null, a) };
            for (let i = 0; i < 900 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); } o.next = _cbCurrent() === g;
            const e = { evolved: 'embercowl' }; o.art = _cbArt(e, 'hexfire'); o.none = _cbArt(e, 'fireball'); o.other = _cbArt({ evolved: 'jellyram' }, 'hexfire'); o.chomp = _cbArt({ evolved: 'maw' }, 'chomp'); return o; })()`);
        same(r.first, true, 'the first in the squad\'s order first'); same(r.outOfTurn, false, 'another\'s card played out of its turn'); same(r.inTurn, true, 'its own played');
        same(r.next, true, 'then the next one\'s turn'); ok(/img\/cards\/attack\/embercowl_hexfire\.(webp|png)/.test(r.art || ''), 'HEXFIRE\'s picture: ' + r.art); ok(/img\/cards\/attack\/maw_chomp\.(webp|png)/.test(r.chomp || ''), 'CHOMP\'s picture: ' + r.chomp); same(r.none, null, 'a card with no picture'); same(r.other, null, 'another form\'s HEXFIRE (the picture is the Ember Hood\'s)');
        const c = rd('js/cardbattle.js'), h = rd('game.html'), im = rd('tools/images.js');
        same(/E\.band\.classList\.add\("cb-pop"\); E\.band\.classList\.toggle\("away", away\);/.test(c) && /#cbScreen \.cb-band\.cb-pop\.swap \{ animation: cbSwapIn/.test(h), true, 'the pop-up, away and switching in');
        same(/const CARD_DEAL = \{ gap: 90, ms: 460 \}/.test(c) && /E\.band\.classList\.add\("deal"\)/.test(c) && /setProperty\("--i", i\+\+\)/.test(c) && /#cbScreen \.cb-band\.cb-pop\.deal \.cb-card \{ animation: cbDeal 460ms/.test(h) && /animation-delay: calc\(var\(--i, 0\) \* 90ms/.test(h) && /prefers-reduced-motion: reduce\) \{ #cbScreen \.cb-band\.cb-pop\.deal \.cb-card \{ animation: none/.test(h), true, 'THE DEAL: a new turn\'s cards pop in one by one and settle (the band carries deal for its length, each card its place; still for reduced motion)');
        same(/const LOSSY = p => \/\^img\\\/cards\\\/attack\\\/\/\.test\(p\)/.test(im) && fs.statSync(path.join(ROOT, 'img/cards/attack/embercowl_hexfire.webp')).size < 60000, true, 'the art saved lighter (under 60 KB)');
    });
    check('every evolved form has its approved picture on the card of the attack it shows (29 here, METAL\'s three with none yet, and DIVEPOD\'s MURK below, a Technician\'s new Secondary: the attack it had before has no picture; the water line\'s and the GROUND line\'s since 2026-12-26; the owner: "What happened to my attack cards?"), and on its other second attack where that is drawn; each file there, its light copy under 60 KB; a two-line name does not cover its tag', () => {
        const r = J(`(function(){ __fresh(1); const f = followers[0], out = {}; for (const k of Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy && k !== 'divepod')) { f.evolved = k; f.element = EVOLUTIONS[k].element; f.role = EVOLUTIONS[k].role; f._moltAt = -9999; energyFill(f);
            out[k] = cardBattleCards(f).filter(c => c.art).map(c => c.kind + ':' + c.id + ':' + String(c.art).replace(/^.*cards\\/attack\\//, '').replace(/\\.(webp|png).*$/, '')); } return { out, keys: Object.keys(CARD_BATTLE_ART).length }; })()`);
        const WANT = { embercowl: 'hexfire', maw: 'chomp', hammerslug: 'shell_guard', thunderhead: 'static_vortex', quillstone: 'ember_slash', coralcrab: 'stake_ring', voidstar: 'maelstrom', seeper: 'toxic_stomp', igloo: 'skate_charge', rimestar: 'icicle_volley', electroskink: 'zigzag_dash',
            thermite: 'magma_vent', mimic: 'rift_impale', hornshell: 'echo_pulse', staticorb: 'static_rush', gooproxy: 'phase_swap', shrub: 'briar_sweep', sundew: 'sweet_scent', rotshard: 'rotten_decoy', jellyram: 'wobble_slam', blightspider: 'venom_bite', hovershell: 'shock_zap', grindstone: 'breathe_in', capstone: 'stone_ring', amberlash: 'tongue_grab',
            hydrastone: 'whirlpool', tidestrider: 'bolt_barrage', dustjaw: 'bulldoze', adobe: 'boulder', dustfeeler: 'tunnel',
            deadweight: 'chain_hook', silverhood: 'there_and_back', acceleratorbug: 'fast_lane' };   // (the METAL line's approved 2026-12-27)
        same(Object.keys(r.out).sort().join(), Object.keys(WANT).sort().join(), 'the evolved forms'); same(r.keys, 46, 'the pictures in the table (QUILL BURST, ERUPTION, GRAVITY SLAM and SEEDFALL since 2026-12-28; METAL\'s three since 2026-12-27; WATER\'s and GROUND\'s five since build 2026-11-17xn; seven Technicians\' new Secondaries have their own since 2026-12-26; the Hammer Slug has two: BLADE ROLL\'s, approved "fine for now" 2026-11-20; the Goo Proxy too: PHASE FIELD\'s, approved 2026-12-26)');
        same(J(`['deadweight_chain_hook', 'silverhood_there_and_back', 'capstone_stone_ring'].map(k => _cfacePicY('img/cards/attack/' + k + '.webp?v=1')).join('|')`), ';background-position:center 54%|;background-position:center 24%|', 'the strip of its picture the short window shows: DEADWEIGHT\'s lower, SILVERHOOD\'s higher, the others\' as they were');
        const TECH = J(`Object.keys(TECH_SECOND.of).map(k => [k, TECH_SECOND.of[k][1], String(_cbArt({ evolved: k }, TECH_SECOND.of[k][1])).replace(/^.*cards\\/attack\\//, '').replace(/\\.(webp|png).*$/, '')])`); same(TECH.length, 8, 'the eight Technicians with a new Secondary'); for (const [k, id, pic] of TECH) { same(pic, k + '_' + id, k + '\'s new Secondary: the picture of the attack it does (the owner, 2026-12-26: "match their actual in-game attack")'); ok(fs.statSync(path.join(ROOT, 'img/cards/attack/' + pic + '.webp')).size < 60000, pic + ': its light copy'); }
        same(J(`String(_cbArt({ evolved: 'gooproxy' }, 'phase_swap'))`).indexOf('gooproxy_phase_swap') >= 0, true, 'PHASE SWAP keeps its own');
        const TWO = { quillstone: 'quill_burst', seeper: 'eruption', mimic: 'gravity_slam', shrub: 'seedfall' };   // (their other second attacks', approved 2026-12-28)
        for (const k of Object.keys(WANT)) same(JSON.stringify(r.out[k].filter(x => x !== 'move:blade_roll:hammerslug_blade_roll').sort()), JSON.stringify([WANT[k]].concat(TWO[k] || []).map(m => 'move:' + m + ':' + k + '_' + m).sort()), k + '\'s picture cards');
        for (const k of Object.keys(TWO)) ok(fs.statSync(path.join(ROOT, 'img/cards/attack/' + k + '_' + TWO[k] + '.webp')).size < 60000, k + '_' + TWO[k] + ': its light copy');
        ok(r.out.hammerslug.indexOf('move:blade_roll:hammerslug_blade_roll') >= 0 && fs.existsSync(path.join(ROOT, 'img/cards/attack/hammerslug_blade_roll.webp')), 'BLADE ROLL\'s picture');
        const bad = []; for (const k of Object.keys(WANT)) { const b = path.join(ROOT, 'img/cards/attack/' + k + '_' + WANT[k]); if (!fs.existsSync(b + '.png')) bad.push(k + ': no picture'); else if (!fs.existsSync(b + '.webp')) bad.push(k + ': no light copy'); else if (fs.statSync(b + '.webp').size >= 60000) bad.push(k + ': ' + fs.statSync(b + '.webp').size + ' bytes'); }
        same(bad.join(' / '), '', 'pictures missing or heavy');
        const h = rd('game.html'); ok(/#cbScreen \.cb-card\.art \.cb-tag \{ margin-top: auto; \}/.test(h) && !/#cbScreen \.cb-card\.art \.cb-tag \{ bottom: 50px; \}/.test(h), 'a picture card\'s tag sits over its name, whatever the name\'s lines');
    });

    group('TANKS AND THE ENEMIES\' FOCUS (§2.46; the owner: "each creature independently checks their own health for Who Is done the most damage to them"; "Card battles only"; "Don\'t change the damage numbers on any of the roles")');
    run(`globalThis.__tanks = () => { __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const [t, m, b] = followers; t.role = 'camper'; m.role = 'sniper'; b.role = 'brawler'; for (const f of followers) f.health = f.maxHealth = 5000; return { t, m, b }; };`);
    check('the roster\'s TANK ("DAMAGE ABSORPTION"), set on any follower and kept in its save; its tags say TANK; no TAUNT card; out of a battle it fights at the usual reach', () => {
        const r = J(`(function(){ const { t, m, b } = __tanks(); const P = PLAY_STYLES.find(x => x.id === 'tank'); const o = { label: P && P.label, blurb: P && P.blurb, set: ccApplyPlayStyle([m, b], 'tank'), styles: [t.playStyle || 'balanced', m.playStyle, b.playStyle].join() };
            o.saved = /"playStyle":"tank"/.test(JSON.stringify(followerRosterSnapshot())); o.reach = playReach(b); o.tag = ccRow(ccUnits({}).find(u => u === b) || b).playStyle;
            const a = __ant(player.x + 2.4, player.y); cardBattleChoose(a); __ticks(CARD_BATTLE.every + 1); o.cards = cardBattleCards(b).some(c => c.kind === 'taunt'); o.column = _cbTank(b) && !_cbTank(t);
            for (const f of followers) f.playStyle = undefined; return o; })()`);
        same(JSON.stringify([r.label, r.blurb, r.set, r.styles]), '["TANK","DAMAGE ABSORPTION",2,"balanced,tank,tank"]', 'the style, set on a Mage and a Brawler');
        same(JSON.stringify([r.saved, r.reach, r.tag, r.cards, r.column]), '[true,1,"tank",false,true]', 'saved, the usual reach out of a battle, its roster row, no TAUNT card, a tank');
        ok(/r\.playStyle === "tank" \? "TANK"/.test(rd('js/commandcenter.js')) && /SF_STANCE_ICONS = \{[^}]*\btank: '/.test(rd('js/squadfly.js')) && !/sf-tag/.test(rd('js/squadfly.js')) && /class="cb-sub">LV ' \+ \(f\.level \|\| 1\) \+ \(_cbTank\(f\) \? " · TANK" : ""\)/.test(rd('js/cardbattle.js')), 'the roster card\'s TANK, the squad card\'s TANK button (its tags off it since 2026-12-21, the owner) and the battle column\'s TANK');
    });
    check('no play style changes damage (the owner: "Don\'t change the damage numbers on any of the roles"): a hit by a TANK on its turn deals what the same hit deals when it is BALANCED, CAUTIOUS or RECKLESS', () => {
        const r = J(`(function(){ const { t, m, b } = __tanks(); const a = __ant(player.x + 2.4, player.y); a.health = a.maxHealth = 1e6; cardBattleChoose(a); __ticks(1); __nextTo(t, a); cardBattlePlay(t, 'basic', null, a);
            const hit = ps => { t.playStyle = ps; const h0 = a.health; applyDamage(a, 10, t, null, false, false, DMG_HIT_MAIN); return +(h0 - a.health).toFixed(4); };
            const o = ['tank', undefined, 'defensive', 'aggressive'].map(hit); t.playStyle = undefined; return o; })()`);
        same(new Set(r).size, 1, 'the damage of one hit under each play style: ' + r.join(', '));
    });
    check('each creature goes for whoever has hurt it most (its own tally): the technician\'s one hit on the front ant tops the Brawler\'s blows spread over all three, so the front ant goes for the TANK and the other two for the Brawler; unhurt, the front line', () => {
        const r = J(`(function(){ const { t, m, b } = __tanks(); t.playStyle = 'tank'; const a = __ant(player.x + 2.4, player.y - 0.6), c = __ant(player.x + 3, player.y + 0.7), d = __ant(player.x + 2.2, player.y + 1.4);
            for (const e of [a, c, d]) { e.health = e.maxHealth = 1e6; e.moveSpeed = e.baseMoveSpeed = 0.04; } cardBattleChoose(a); __ticks(1); const all = [t, m, b, player], o = {};   /* (walkers: a test ant has no pace of its own) */
            o.before = [a, c, d].map(e => _cbGrudge(e, all) === null && _cbFront(e, all) !== null);
            cardBattleHurt(a, t, 15); for (const e of [a, c, d]) cardBattleHurt(e, b, 6);   /* (the tank's one heavy hit; the Brawler's spread over all three) */
            const who = e => { const g = _cbGrudge(e, all); return g === t ? 'tank' : g === b ? 'brawler' : g === m ? 'mage' : 'none'; }; o.after = [a, c, d].map(who);
            cardBattleHurt(c, m, 40); o.mage = who(c); _cbFoesTurn(false); let first = null; for (let i = 0; i < 3000 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'foe'; i++) { const T = _cb.turn; if (T.a === a && !first) first = a.currentTarget === t ? 'tank' : 'other'; frame++; cardBattleTick(); }
            o.turn = first; t.playStyle = undefined; return o; })()`);
        same(JSON.stringify(r.before), '[true,true,true]', 'unhurt: no tally, the front line');
        same(r.after.join(), 'tank,brawler,brawler', 'the front ant, the second, the third'); same(r.mage, 'mage', 'the second, hurt more by the Mage after'); same(r.turn, 'tank', 'the front ant on its turn');
    });
    check('a TANK sits out front (the owner: "Sit out front"): a technician set to TANK is lined up on the front square, before the Brawler; then the Mage; you behind them all', () => {
        const r = J(`(function(){ const { t, m, b } = __tanks(); t.playStyle = 'tank'; const a = __ant(player.x + 2.4, player.y); cardBattleChoose(a); __ticks(1);
            const L = _cb.lay, along = u => { const s = _cbSq(u); return (s[0] - L.mx) * L.ux + (s[1] - L.my) * L.uy; }, o = { tank: along(t), brawler: along(b), mage: along(m), you: along(player) }; t.playStyle = undefined; return o; })()`);
        ok(r.tank > r.brawler && r.brawler > r.mage && r.mage > r.you, 'from the middle of the line: the TANK technician ' + r.tank + ', the Brawler ' + r.brawler + ', the Mage ' + r.mage + ', you ' + r.you);
    });
    check('IN YOUR SQUAD, THE FORMATION (the owner, 2026-12-05: "Rushing to the front" stopped; the opening stance, §2.53, superseded): a TANK and a RECKLESS start in the line like the rest, none up front; the line still in its order (TANK, RECKLESS, then BALANCED by role, CAUTIOUS at the back), you last', () => {
        const r = J(`(function(){ const { t, m, b } = __tanks(); t.playStyle = 'tank'; m.playStyle = 'aggressive'; b.playStyle = 'defensive'; const a = __ant(player.x + 2.4, player.y); cardBattleChoose(a); __ticks(1);
            const L = _cb.lay, along = u => { const s = _cbSq(u); return (s[0] - L.mx) * L.ux + (s[1] - L.my) * L.uy; }, o = { tank: along(t), reckless: along(m), cautious: along(b), you: along(player), gap: CARD_BATTLE.lineGap, up: CARD_BATTLE.upFront, order: _cbFrontFirst([b, m, t]).map(f => f === t ? 'tank' : f === m ? 'reckless' : 'cautious').join() };
            for (const f of [t, m, b]) f.playStyle = undefined; __fresh(3); const B = __tanks(); B.b.playStyle = 'defensive'; const a2 = __ant(player.x + 2.4, player.y); cardBattleChoose(a2); __ticks(1); const L2 = _cb.lay, al = u => { const s = _cbSq(u); return (s[0] - L2.mx) * L2.ux + (s[1] - L2.my) * L2.uy; };
            o.second = { cautiousBrawler: al(B.b), balancedTech: al(B.t), balancedMage: al(B.m), you: al(player) }; B.b.playStyle = undefined; return o; })()`);
        ok([r.tank, r.reckless, r.cautious].every(x => x <= -r.gap + 0.5 + 1e-9), 'nobody of yours up front, ahead of the line\'s front at ' + (-r.gap) + ': ' + JSON.stringify([r.tank, r.reckless, r.cautious]));
        ok(r.reckless < r.tank && r.cautious < r.reckless && r.you < r.cautious, 'the line in its order, you last: ' + JSON.stringify(r)); same(r.order, 'tank,reckless,cautious', 'the order');
        const q = r.second; ok(q.balancedTech > q.balancedMage && q.balancedMage > q.cautiousBrawler && q.cautiousBrawler > q.you, 'a CAUTIOUS Brawler behind the BALANCED technician and Mage, before you: ' + JSON.stringify(q));
    });
    check('one it cannot reach it passes over for the next most (your squad all round the one that hurt it most); the tally is the battle\'s, gone when it ends', () => {
        const r = J(`(function(){ const { t, m, b } = __tanks(); const a = __ant(player.x + 2.4, player.y); cardBattleChoose(a); __ticks(1); __nextTo(b, a); const all = [t, m, b, player];
            cardBattleHurt(a, t, 30); cardBattleHurt(a, b, 10); const o = { top: _cbGrudge(a, all) === t };
            const s = _cbSq(t); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && ![..._cb.slots.values()].some(q => q.x === s[0] + dx && q.y === s[1] + dy)) _cb.slots.set({ dead: false, health: 1 }, { x: s[0] + dx, y: s[1] + dy });   /* (yours on every square round it) */
            o.next = _cbGrudge(a, all) === b; cardBattleEnd(); o.gone = _cb.grudge.size === 0; cardBattleHurt(a, t, 5); o.outside = _cb.grudge.size === 0; return o; })()`);
        same(JSON.stringify([r.top, r.next, r.gone, r.outside]), '[true,true,true,true]', 'the one that hurt it most, then the next when it cannot reach it, gone at the end, nothing kept out of a battle');
    });

    group('THE PLAY STYLES IN A BATTLE (§2.45; the owner: "Shoots from far", "Into the crowd", "none of them do anything with damage", "CAUTIOUS / RECKLESS")');
    check('the roster calls them CAUTIOUS, BALANCED, RECKLESS and TANK, with their words; the saved ids are kept; the tags say CAUT and RECK', () => {
        const r = J(`PLAY_STYLES.map(p => p.id + ':' + p.label + ':' + p.blurb)`);
        same(r.join('|'), 'defensive:CAUTIOUS:PREFERS TO KEEP ITS DISTANCE|balanced:BALANCED:THE USUAL REACH|aggressive:RECKLESS:MAXIMUM OUTPUT, WHATEVER TOUCHES IT|tank:TANK:DAMAGE ABSORPTION', 'the play styles');
        ok(/"defensive" \? "CAUT" : r\.playStyle === "aggressive" \? "RECK"/.test(rd('js/commandcenter.js')) && !/sf-tag/.test(rd('js/squadfly.js')) && /_sfStanceIcon\(p\.id\)|_sfStanceIcon\(/.test(rd('js/squadfly.js')), 'the roster card\'s tags, and the squad card\'s stance buttons in their place (its tags off it since 2026-12-21, the owner)');
    });
    check('IN YOUR SQUAD, THE FORMATION (the owner, 2026-12-05: "Where it walks to attack" stopped): a CAUTIOUS Mage that cannot see from its own square walks the fewest steps, as BALANCED does (it walked to the farthest square till then)', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'sniper'; f.moveSpeed = f.baseMoveSpeed = 0.028; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const s = _cbSq(f), q = _cbSq(a), keep = facilitySeesFrom; facilitySeesFrom = function (x0, y0, x1, y1) { return !(Math.abs(x0 - s[0]) < 0.01 && Math.abs(y0 - s[1]) < 0.01) && keep(x0, y0, x1, y1); };   /* (it cannot see the ant from its own square: it must walk) */
            const end = () => { const w = _cbWalkPath(f, a, 'basic'), e = w[w.length - 1]; return { steps: w.length, d: +Math.hypot(e[0] - q[0], e[1] - q[1]).toFixed(2), sees: _cbHitsFrom(e[0], e[1], f, a, 'basic') }; };
            let o; try { f.playStyle = undefined; const bal = end(); f.playStyle = 'defensive'; const cau = end(); o = { bal, cau }; } finally { facilitySeesFrom = keep; f.playStyle = undefined; } return o; })()`);
        same(JSON.stringify([r.bal.steps, r.bal.sees, r.cau.sees]), '[1,true,true]', 'BALANCED one step; both can hit from where they stop');
        same(JSON.stringify([r.cau.steps, r.cau.d]), JSON.stringify([r.bal.steps, r.bal.d]), 'CAUTIOUS in your squad walks as BALANCED does, the fewest steps');
    });
    check('IN YOUR SQUAD, THE FORMATION (the owner, 2026-12-05: "Where it walks to attack" stopped): a RECKLESS Brawler going for the front ant of three walks where BALANCED does, never into a bigger crowd (it did till then)', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'brawler'; f.moveSpeed = f.baseMoveSpeed = 0.028;
            const a = __ant(player.x + 2.4, player.y - 0.6), b = __ant(player.x + 3, player.y + 0.7), c = __ant(player.x + 2.2, player.y + 1.4); cardBattleChoose(a); __ticks(1);
            const q = _cbSq(a), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== f).map(e => e[1].x + ',' + e[1].y)), tries = [];
            for (const cell of cardHexRoom().cells) { const dd = Math.max(Math.abs(cell[0] - q[0]), Math.abs(cell[1] - q[1])); if (dd < 2 || dd > 3 || taken.has(cell[0] + ',' + cell[1])) continue;
                _cb.slots.set(f, { x: cell[0], y: cell[1] }); f.x = cell[0]; f.y = cell[1]; if (_cbCanHit(f, a, 'basic')) continue;
                f.playStyle = undefined; const w0 = _cbWalkPath(f, a, 'basic'); f.playStyle = 'aggressive'; const w1 = _cbWalkPath(f, a, 'basic'); f.playStyle = undefined; if (!w0 || !w1) continue;
                const e0 = w0[w0.length - 1], e1 = w1[w1.length - 1]; if (!_cbHitsFrom(e0[0], e0[1], f, a, 'basic') || !_cbHitsFrom(e1[0], e1[1], f, a, 'basic')) continue;
                tries.push([_cbFoesNextTo(e0), _cbFoesNextTo(e1)]); }
            return { n: tries.length, never: tries.every(t => t[1] >= t[0]), better: tries.filter(t => t[1] > t[0]).length }; })()`);
        ok(r.n > 0, 'no start square to try'); same(r.better, 0, 'RECKLESS in your squad went into a bigger crowd than BALANCED (' + r.n + ' starts)'); same(r.never, true, 'RECKLESS stood next to fewer enemies than BALANCED');
    });

    check('each enemy\'s health, a callout (the owner, 2026-11-18): a raised bar floating up and to the side of it, a line from a dot on the creature to it, its health from the left, its numbers (CARD_BATTLE.look "callout" since build 2026-11-17kf, the way back)', () => {
        const r = J(`(function(){ const ops = []; let path = [], fs = null; const saved = ctx;
            const fake = { save(){}, restore(){}, beginPath(){ path = []; }, closePath(){}, moveTo(x, y){ path.push(['m', x, y]); }, lineTo(x, y){ path.push(['l', x, y]); }, arc(x, y){ path.push(['a', x, y]); },
                fill(){ ops.push({ op: 'fill', style: this.fillStyle, path: path.slice() }); }, stroke(){ ops.push({ op: 'stroke', path: path.slice() }); }, createLinearGradient(){ return { addColorStop(){}, grad: true }; },
                strokeText(){}, fillText(s){ ops.push({ op: 'text', s }); } };
            ctx = fake; const V = { screenNow: (x, y, h) => [x * 40, y * 30 - h], top: () => 20 }, look0 = CARD_BATTLE.look; CARD_BATTLE.look = 'callout';   /* (the look before build 2026-11-17kf, kept as a way back) */
            try { _cbGroundBar(V, { x: 25, y: 10, health: 30, maxHealth: 60 }); } finally { ctx = saved; CARD_BATTLE.look = look0; }
            const cx = 25 * 40, cy = 10 * 30 - 20 * 0.55, fills = ops.filter(o => o.op === 'fill' && o.path.length === 4), face = fills[1], hp = fills.find(o => o.style && o.style.grad);
            const lineFrom = ops.find(o => o.op === 'stroke' && o.path.length === 3);
            return { lineStarts: lineFrom && Math.hypot(lineFrom.path[0][1] - cx, lineFrom.path[0][2] - cy) < 1e-6, above: face && Math.max(...face.path.map(q => q[2])) < cy - 20,
                aside: face && (Math.min(...face.path.map(q => q[1])) > cx || Math.max(...face.path.map(q => q[1])) < cx), half: hp && +((hp.path[1][1] - hp.path[0][1]) / (face.path[1][1] - face.path[0][1])).toFixed(2), text: (ops.find(o => o.op === 'text') || {}).s }; })()`);
        same(r.lineStarts, true, 'the line starts on the creature'); same(r.above, true, 'the bar above it'); same(r.aside, true, 'to its side'); same(r.half, 0.5, 'half its health, half the bar'); same(r.text, '30/60', 'its numbers');
        same(/if \(V\) _cbGroundBar\(V, a\);/.test(rd('js/cardbattle.js')), true, 'drawn with each enemy\'s corners');
    });
    check('THE 2D BATTLE\'S BAR ON THE FLOOR (build 2026-11-17kf; the owner, 2026-12-12, of a picture of the 2D game\'s fight: "I want this in the players game", "It\'s the text and health bars"): each enemy\'s health a bar lying on the floor in front of it, its health from the left, its level and its element\'s tag at its left end', () => {
        const r = J(`(function(){ const rects = [], texts = [], mats = []; const saved = ctx; let M = [1, 0, 0, 1, 0, 0];
            const fake = { save(){}, restore(){}, setTransform(a, b, c, d, e, f){ M = [a, b, c, d, e, f]; mats.push(M); }, translate(){}, fillRect(x, y, w, h){ rects.push({ style: this.fillStyle, x, y, w, h, M }); }, strokeRect(){}, strokeText(){},
                fillText(s, x, y){ texts.push({ s, M }); }, measureText(s){ return { width: String(s).length * 7 }; }, drawImage(){} };
            ctx = fake; const V = { screenNow: (x, y, h) => [x * 40 - y * 40, (x + y) * 20 - (h || 0)], top: () => 20 };   /* (a 2:1 floor, as the 2D's, seen from the camera) */
            const a = { x: 25, y: 10, health: 30, maxHealth: 60, level: 7, element: 'fire' };
            const look0 = CARD_BATTLE.look; CARD_BATTLE.look = 'floor';   /* (the players' look till build 2026-11-17ks; still a body's the 3D view has no pin for) */
            try { _cbGroundBar(V, a); } finally { ctx = saved; CARD_BATTLE.look = look0; }
            const bar = rects.filter(q => q.style === '#e8443a'), back = rects.find(q => String(q.style).indexOf('rgba(5,7,14') === 0), feet = V.screenNow(a.x, a.y, 0);
            return { look: look0, half: bar.length && back ? +(bar[0].w / (back.w - 4)).toFixed(2) : null, lv: texts.map(t => t.s), ahead: mats.length ? mats[mats.length - 1][5] > feet[1] : null,
                flat: mats.length ? +(mats[mats.length - 1][1] / mats[mats.length - 1][0]).toFixed(2) : null }; })()`);
        same(r.look, 'pin', 'the players\' look since build 2026-11-17ks: the name and health on a pin (its own check); this one the way back'); same(r.half, 0.5, 'half its health, half the bar'); same(r.lv.join(), 'LV7', 'its level at the bar\'s end'); same(r.ahead, true, 'on the floor in front of it (nearer the camera)');
        same(r.flat, -0.5, 'lying on the floor, running up and to the right as the 2D\'s');
        same(/function _cbGroundBar\(V, a\) \{\n    if \(CARD_BATTLE\.look === "pin" && _cbPin\.has\(a\)\) \{ _cbPinQ\.push\(a\); return; \}.*\n    if \(CARD_BATTLE\.look !== "callout"\) \{ _cbFloorBar\(V, a\); return; \}/.test(rd('js/cardbattle.js')), true, 'the floor bar in the callout\'s place, the pinned label before it');
        same(/battleFloorBar\(a, f, 0, \(\) =>/.test(rd('js/battleview.js')), true, 'the 2D\'s own bar drawn by the same hand (js/battleview.js battleFloorBar)');
    });
    check('AN ENEMY\'S NAME AND HEALTH ON A PIN (§2.96; the owner, 2026-12-13: "a fine pin like element that connects the back of the creature to a sort of straight line that draws the title of the creature and the health bar in a horizontal fashion with elemental or status indicators, and make the prime initiative to be not to interfere with the other creatures in the formation"; then "the little pins, they\'re going to slant to the side"): the players\' look; a pin for each enemy and none for yours, its foot behind its body, its top over its body, leaning to its label\'s side; the label level, its name, its element\'s badge and a hexagon for each condition; kept off another\'s body; a hit\'s number goes to where its line is cut', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.5, player.y + 1);
            const V0 = VIEW3D.view, S0 = VIEW3D.showing, saved = ctx, o = { look: CARD_BATTLE.look }, C = CARD_BATTLE.pin;
            const W = canvas.width, H = canvas.height, V = { screenNow: (x, y, h) => [W / 2 + (x - y) * 40, H / 2 + (x + y - 40) * 20 - (h || 0)], top: () => 20, has: () => true };   /* (a 2:1 floor seen from the camera, the screen's right the floor's (1, -1); (20, 20) in the screen's middle) */
            const gb = canvas.getBoundingClientRect; canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: W, height: H, right: W, bottom: H });   /* (the page's own size: a screen pixel a pixel of the picture) */
            try {
                cardBattleChoose(a); for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); } VIEW3D.view = V; VIEW3D.showing = true;
                a.x = 20; a.y = 20; b.x = 20; b.y = 18; _cbPin.clear(); _cbPinAt = -1;   /* (b behind a and to its right on the screen, where a's label would go on the right) */
                let L = null; for (let i = 0; i < 80; i++) { frame++; L = cardBattlePins(); }
                o.n = L ? L.length : -1; o.foes = _cb.foes.filter(_cbFoeOk).length; o.mine = !L || L.some(q => _cb.foes.indexOf(q.u) < 0);
                const Lift = u => cardBattleLift(u.x, u.y), sz = _cbBodySize(V, a);
                o.behind = !!L && L.every(q => V.screenNow(q.x, q.y, Lift(q.u))[1] < V.screenNow(q.u.x, q.u.y, Lift(q.u))[1]);
                o.over = !!L && L.every(q => q.h >= _cbBodySize(V, q.u).h + C.over - 1e-9 && q.foot < q.h);
                o.lean = !!L && L.every(q => { const S = _cbPin.get(q.u), f = V.screenNow(q.x, q.y, Lift(q.u) + q.h * _cbUpx()), t = V.screenNow(q.tx, q.ty, Lift(q.u) + q.h * _cbUpx()), want = (q.h - q.foot) * Math.tan(C.lean * Math.PI / 180);
                    return Math.sign(t[0] - f[0]) === S.side && Math.abs(t[1] - f[1]) < 1e-6 && Math.abs(Math.hypot(q.tx - q.x, q.ty - q.y) - want) < 1e-3; });
                const X = _cbPinCands(V), box = u => X.bodies.find(B => B.u === u).r, S = _cbPin.get(a), G = _cbPinGeo(V, a, S.side, S.h, S.l);
                o.clear = _cbArea(G.rect, box(b)); o.levelLine = G.b1 !== G.b0 && G.P[1] === G.P[1];
                a.health = a.maxHealth / 2; for (let i = 0; i < 3; i++) { frame++; cardBattlePins(); } o.half = +_cbPin.get(a).f.toFixed(2);
                const said = []; let fills = 0;
                const fake = { save(){}, restore(){}, setTransform(){}, beginPath(){}, moveTo(){}, lineTo(){}, closePath(){}, fill(){ fills++; }, stroke(){}, fillRect(){}, strokeRect(){}, fillText(s){ said.push(String(s)); }, strokeText(){}, measureText(s){ return { width: String(s).length * 7 }; }, drawImage(){}, createLinearGradient(){ return { addColorStop(){} }; }, rotate(){ o.turned = true; } };
                const g0 = GLASS.on; GLASS.on = false;   /* (the look before the glass, ?glass=off) */
                try { ctx = fake; _cbPinLabel(V, a); o.fills0 = fills; fills = 0; a.burning = 999; a.soaked = 999; _cbPinLabel(V, a); o.fills = fills; a.burning = a.soaked = 0; } finally { GLASS.on = g0; }
                o.said = said[said.length - 1]; o.name = String(targetName(a)).toUpperCase();
                /* THE GLASS PIN (docs/UI-STYLE.md "The glass look"): a slab (round-cornered: arcTo), the badge three hexagons, two for each condition, the name then its LV */
                let hex = 0, slab = 0, pth = []; const said2 = [];
                const fake2 = Object.assign({}, fake, { beginPath(){ pth = []; }, moveTo(){ pth.push('m'); }, lineTo(){ pth.push('l'); }, arcTo(){ pth.push('a'); }, clip(){}, translate(){ o.moved = true; }, fill(){ if (pth.indexOf('a') >= 0) slab++; else if (pth.length === 6) hex++; }, fillText(s){ said2.push(String(s)); } });
                GLASS.on = true; ctx = fake2; _cbPinLabel(V, a); o.ghex0 = hex; o.gslab = slab; hex = 0; a.burning = 999; a.soaked = 999; _cbPinLabel(V, a); o.ghex = hex; a.burning = a.soaked = 0; GLASS.on = g0;
                const n0 = String(said2[0] || '').replace(/\u2026$/, ''); o.gsaid = n0.length >= 2 && o.name.indexOf(n0) === 0 && (!a.level || said2.indexOf('LV ' + a.level) === 1) || said2.join('|');   /* (its name, cut short to fit beside its LV) */
                const G2 = _cbPinGeo(V, a, S.side, S.h, S.l), cut = _cbPinCut(V, a, a.maxHealth / 4);
                o.cut = !!cut && cut.F === null && cut.at[1] === G2.P[1] && Math.abs(cut.at[0] - (G2.b0 + (G2.b1 - G2.b0) * 0.25)) < 1e-6;
                CARD_BATTLE.look = 'floor'; o.other = cardBattlePins(); CARD_BATTLE.look = o.look;
            } finally { ctx = saved; VIEW3D.view = V0; VIEW3D.showing = S0; CARD_BATTLE.look = o.look; canvas.getBoundingClientRect = gb; }
            return o; })()`);
        same(r.look, 'pin', 'the players\' look'); same(r.n, r.foes, 'a pin for each enemy (' + r.foes + ')'); ok(r.n >= 2, 'both enemies in the battle: ' + r.n); same(r.mine, false, 'none for one of yours');
        same(r.behind, true, 'its foot behind its body (up the screen from its feet)'); same(r.over, true, 'its top over its body, its foot under its top');
        same(r.lean, true, 'leaning to its label\'s side on the screen, by its slant ("the little pins, they\'re going to slant to the side"), its top level with its foot\'s way across');
        same(r.clear, 0, 'the label kept off the other enemy\'s body, standing where it would go ("not to interfere with the other creatures in the formation")'); same(r.levelLine, true, 'the line level');
        same(r.half, 0.5, 'half its health, half its line');
        same(r.said, r.name, 'its name over its line'); same(r.fills0, 2, 'its element\'s badge (two hexagons)'); same(r.fills, 6, 'and a hexagon (two) for each of two conditions'); same(r.turned, undefined, 'nothing of it turned');
        same(r.gslab >= 4, true, 'the glass look: a slab of glass round it (its shadow, glass, tint and the tube\'s bed and fill, round-cornered): ' + r.gslab); same(r.ghex0, 3, 'the glass look: its badge three hexagons (its rim, its dark glass, its shine)'); same(r.ghex, 7, 'and two for each of two conditions'); same(r.gsaid, true, 'its name (cut short to fit), then its LV'); same(r.moved, undefined, 'nothing of it moved by the canvas');
        same(r.cut, true, 'a hit\'s number goes to where its line is cut (a quarter of its health from half: a quarter along from the pin), not laid on the floor');
        same(r.other, null, 'no pins in another look');
        const v = rd('view3d/fields.js'), g = rd('view3d/gameview.js');
        ok(/stats\.pins = PINS\.step\(battling\(\) \? GM\.battlePins : null, pinShown\)/.test(g) && /get battlePins\(\) \{ return typeof cardBattlePins === "function" \? cardBattlePins\(\) : null; \}/.test(rd('view3d/gamemap.js')), 'the 3D view stands the pins, each frame it draws');
        ok(/setFromUnitVectors\(UP, D/.test(v.slice(v.indexOf('function battlePinsMake'))) && !/GreaterDepth/.test(v.slice(v.indexOf('function battlePinsMake'))), 'each pin turned to its top; nothing of it drawn through a body');
        ok(/size\(a\) \{ const b = live\.get\(a\);/.test(g) && /sizeOf, tinted/.test(rd('view3d/statuses.js')), 'the layout reads each body\'s real size from the 3D view');
    });

    group('ROUND EVERYONE, NEVER THROUGH (the owner, 2026-11-18: "Whenever creatures have to pass through other creatures for their attack, the game freezes up. Make sure that they avoid interactions with their teammates")');
    run(`/* two of yours on the line to the enemy, f four squares from it and g two, in front of f: a battle of brawlers (f quick) */
        globalThis.__behind = () => { __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const [f, g] = followers; f.role = g.role = 'brawler'; f.health = f.maxHealth = g.health = g.maxHealth = 1e5;
            f.moveSpeed = f.baseMoveSpeed = 0.028; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            const qa = _cbSq(a), L = _cb.lay, sq = k => cardHex(qa[0] - L.ux * k, qa[1] - L.uy * k * CB_HEX_H), room = new Set(cardHexRoom().cells.map(c => c.join())), fs = sq(4), gs = sq(2);
            if (![1, 2, 3, 4].every(k => room.has(sq(k).join()))) return null;
            for (const [u, q] of [[f, fs], [g, gs]]) { _cb.slots.set(u, { x: q[0], y: q[1] }); u.x = q[0]; u.y = q[1]; }
            for (const [u, s] of [..._cb.slots]) if (u !== f && u !== g && u !== a && [1, 2, 3, 4].some(k => sq(k)[0] === s.x && sq(k)[1] === s.y)) { const c = cardHexRoom().cells.find(c => ![..._cb.slots.values()].some(t => t.x === c[0] && t.y === c[1]) && ![1, 2, 3, 4].some(k => sq(k).join() === c.join())); if (c) { _cb.slots.set(u, { x: c[0], y: c[1] }); u.x = c[0]; u.y = c[1]; } }
            while (_cbCurrent() && _cbCurrent() !== f) _cb.acted.add(_cbCurrent());
            return { f, g, a, sq, gs }; };`);
    check('a follower behind a teammate on its way to the enemy walks round it: no square of its walk is taken, and its turn is over in moments, on its new square (it froze 10 s, held 0.75 tiles short of the square it shared)', () => {
        const r = J(`(function(){ const B = __behind(); if (!B) return null; const { f, g, a, gs } = B, taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== f).map(e => e[1].x + ',' + e[1].y));
            const played = cardBattlePlay(f, 'basic', null, a), w = _cb.turn.walk || []; let n = 0, near = 9;
            for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) { __live(1); n++; near = Math.min(near, Math.hypot(f.x - g.x, f.y - g.y)); }
            const s = _cbSq(f); return { played, steps: w.length, through: w.some(q => taken.has(q.join())), frames: n, at: +Math.hypot(f.x - s[0], f.y - s[1]).toFixed(3), near: +near.toFixed(2) }; })()`);
        ok(r, 'no line of four free squares to try'); same(JSON.stringify([r.played, r.through]), '[true,false]', 'played; its walk through a taken square'); ok(r.steps >= 1, 'no walk');
        ok(r.frames < 150, 'its turn took ' + r.frames + ' frames'); ok(r.at < 0.01, 'not on its square (' + r.at + ' off)'); ok(r.near >= 0.7, 'it came ' + r.near + ' tiles from its teammate');
    });
    check('one walked through a teammate\'s square all the same is not held back by the squad\'s spacing: the walk still ends in moments', () => {
        const r = J(`(function(){ const B = __behind(); if (!B) return null; const { f, a, sq, gs } = B; cardBattlePlay(f, 'basic', null, a); if (!_cb.turn.walk) return { noWalk: true };
            _cb.turn.walk = [sq(3), gs, sq(1)]; let n = 0; for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) { __live(1); n++; }
            const s = _cbSq(f); return { frames: n, on: s[0] === sq(1)[0] && s[1] === sq(1)[1] }; })()`);
        ok(r && !r.noWalk, 'the setup: no walk'); ok(r.frames < 150, 'its walk took ' + r.frames + ' frames (it was held for 600)'); same(r.on, true, 'it did not get to the square past its teammate');
    });
    check('an enemy behind another on its way walks round it too', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0]; f.role = 'sniper'; f.health = f.maxHealth = 1e5; const a = __walker(player.x + 2, player.y), b = __walker(player.x + 3, player.y); a.health = a.maxHealth = b.health = b.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            const qf = _cbSq(f), L = _cb.lay, sq = k => cardHex(qf[0] + L.ux * k, qf[1] + L.uy * k * CB_HEX_H), room = new Set(cardHexRoom().cells.map(c => c.join()));
            if (![1, 2, 3, 4].every(k => room.has(sq(k).join()))) return null;
            for (const [u, q] of [[b, sq(2)], [a, sq(4)]]) { _cb.slots.set(u, { x: q[0], y: q[1] }); u.x = q[0]; u.y = q[1]; }
            const taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== a).map(e => e[1].x + ',' + e[1].y)), w = _cbWalkPath(a, f, 'basic');
            return { w: !!w, through: !!w && w.some(q => taken.has(q.join())) }; })()`);
        ok(r, 'no line of four free squares to try'); same(JSON.stringify([r.w, r.through]), '[true,false]', 'a walk, through no taken square');
    });

    group('THE TILE ATTACKS (§2.48; the owner: "The shape decides who\'s hit", "From what each attack does now"; of the page of every card\'s shape: "Approve and push the new tile attack")');
    run(`/* a battle of one follower of form 'form' (none: an egg) and enemies at offsets [dx, dy] from its hex, every one on a hex of the floor it sees; { f, foes, P }. AN OFFSET ON THE HEXES: dy rows
           down (y, √3/2 apart), dx hexes along (x, 1 apart), half a hex more along on an odd row: [1, 0] and [0, 1] are both next to it, [1, 1] and [2, 0] two out */
        globalThis.__onHex = (x, y) => { const h = cardHex(x, y); return Math.hypot(h[0] - x, h[1] - y) < 1e-6; };
        globalThis.__off = (c, o) => [c[0] + o[0] + (Math.abs(o[1]) % 2) * 0.5, c[1] + o[1] * CB_HEX_H];
        globalThis.__rel = (u, P) => { const s = _cbSq(u), r = Math.round((s[1] - P[1]) / CB_HEX_H); return [+(s[0] - P[0] - (Math.abs(r) % 2) * 0.5).toFixed(3), r]; };   /* (an offset back) */
        globalThis.__shaped = (form, offs, free) => { __fresh(1); elementEffects.length = 0; followerProjectiles.length = 0; rotDecoys.length = 0; CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const f = followers[0];
            if (form) { f.evolved = form; f.element = EVOLUTIONS[form].element; f.role = EVOLUTIONS[form].role; f._moltAt = -9999; energyFill(f); if (!energyElementOk(f.element)) { f.testChamber = true; f.energy = [f.element, f.element, f.element]; } }   /* (an element not found yet, WATER: its cards as the test chamber gives them, js/energy.js) */
            f.health = f.maxHealth = 1e6;
            const foes = offs.map((o, i) => { const e = __ant(player.x + 2 + i * 0.4, player.y + (i % 2)); e.health = e.maxHealth = 9999; return e; });
            cardBattleChoose(foes[0]); __ticks(1); if (!_cb.lay) return null;
            const H = cardHexRoom(), room = H.keys, mid = [_cb.lay.mx, _cb.lay.my], want = offs.concat([[0, 0]], free || []);   /* (free: hexes of the floor, in sight, that nobody is put on) */
            const cells = H.cells.slice().sort((p, q) => Math.hypot(p[0] - mid[0], p[1] - mid[1]) - Math.hypot(q[0] - mid[0], q[1] - mid[1]));
            const P = cells.find(c => want.every(o => { const q = __off(c, o); return room.has(cardHexKey(q[0], q[1])) && facilitySeesFrom(c[0], c[1], q[0], q[1]); })); if (!P) return null;
            const put = (a, x, y) => { _cb.slots.set(a, { x, y }); a.x = x; a.y = y; if (Number.isFinite(a.visualX)) { a.visualX = x; a.visualY = y; } }, used = new Set(want.map(o => cardHexKey(...__off(P, o))));
            for (const [a] of [..._cb.slots]) { if (a === f || foes.indexOf(a) >= 0) continue; const c = cells.filter(c => Math.hypot(c[0] - P[0], c[1] - P[1]) < 6 && !used.has(cardHexKey(c[0], c[1]))).sort((p, q) => p[0] - q[0])[0];   /* (the rest of the line out of the way, behind it and within 6 of it: the room's farthest hex until 2026-12-12; on the hexagon floor's hall that is past CARD_BATTLE.leave, and you there ended the battle) */ if (c) { used.add(cardHexKey(c[0], c[1])); put(a, c[0], c[1]); } }
            put(f, P[0], P[1]); foes.forEach((a, i) => { const q = __off(P, offs[i]); put(a, q[0], q[1]); });
            return { f, foes, P }; };
        globalThis.__shapedOld = (...a) => { const r = __shaped(...a); CARD_BATTLE.spread = false; return r; };   /* (a check of the old rule of a Secondary: its own statuses, its lasting areas, its own damage; CARD_BATTLE.spread off) */
        /* play a card and run its turn: the damage each enemy took in it */
        globalThis.__card = (f, kind, id, target, foes) => { const h0 = foes.map(a => a.health), played = cardBattlePlay(f, kind, id, target), T = _cb.turn, S = T && T.shape; let n = 0;
            for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) { __live(1); n++; }
            return { played, frames: n, walk: !!(T && T.walk), hit: S ? S.hit.length : -1, eff: S ? S.eff.length : -1, mask: S ? S.mask.map(a => foes.indexOf(a)).sort().join() : '', hurt: foes.map((a, i) => h0[i] - a.health > 0.001 ? 1 : 0).join('') }; };`);
    check('every attack card has its shape, let go where its shape takes it: a blast and the decoy on a floor square, a ring and CAPACITOR DISCHARGE anywhere, the rest on an enemy; an Ultimate has its own (js/cardults.js, §2.64)', () => {
        const r = J(`(function(){ const bad = [], by = { tile: [], any: [], foe: [] };
            for (const k in EVOLUTIONS) { const f = { evolved: k }; const d0 = cardShapeDef(f, 'basic'); if (!d0) bad.push(k + ' basic'); for (const id of evoMoveIds(EVOLUTIONS[k])) { const d = cardShapeDef(f, 'move', id); if (!d || d === CARD_SHAPES._basic && !CARD_SHAPES[id]) bad.push(k + ' ' + id); else if (by[cardShapeAim(d)].indexOf(id) < 0) by[cardShapeAim(d)].push(id); } }
            for (const id of UNEVOLVED_MOVES.moves) if (!CARD_SHAPES[id]) bad.push('egg ' + id);
            return { bad, tile: by.tile.sort().join(), any: by.any.sort().join(), foe: by.foe.sort().join(), ult: (cardShapeDef({ evolved: 'maw' }, 'ult') || {}).kind || null, thunder: cardShapeDef({ evolved: 'thunderhead' }, 'basic').kind, rot: cardShapeDef({ evolved: 'rotshard' }, 'basic').r ? 'splash' : 'one' }; })()`);
        same(r.bad.join('; '), '', 'without a shape of its own');
        same(r.tile, 'boulder,fast_lane,hexfire,maelstrom,magma_vent,rotten_decoy,singularity_shot,static_vortex,tongue_grab,tunnel', 'let go on a floor square');   // (TONGUE GRAB, AMBERLASH's: a friend or an enemy on it, docs/ROCK-LINE.md §8)   // (BOULDER, ADOBE's: docs/GROUND-LINE.md §5.5; TUNNEL, DUST FEELER's: §5.6)
        same(r.any, 'briar_sweep,capacitor_discharge,echo_pulse,eruption,gravity_slam,petal_blaze,seedfall,shell_guard,stake_ring,stone_ring,sweet_scent,toxic_stomp,whirlpool,wobble_slam', 'let go anywhere'); same(r.foe, 'arc_volley,blade_roll,bolt_barrage,breathe_in,bulldoze,chain_hook,chomp,ember_slash,icicle_volley,phase_swap,pressure_jet,quill_burst,rift_impale,shock_zap,skate_charge,static_rush,there_and_back,venom_bite,zigzag_dash', 'on an enemy');
        same(JSON.stringify([r.ult, r.thunder, r.rot]), '["swallow","chain","splash"]', 'an Ultimate (the Frost Maw\'s: it swallows); the Thunderhead\'s CHAIN LIGHTNING; the Rotshard\'s CORRODE SHOT');
    });
    check('the sizes are the attacks\' own (the page\'s): STAKE RING 8 squares, BRIAR SWEEP and GRAVITY SLAM 12, ERUPTION 20, ECHO PULSE 48; MAELSTROM and MAGMA VENT 3×3, HEXFIRE a cross of 5, STATIC VORTEX 21', () => {
        const r = J(`[STAKE_RADIUS, BRIAR_RADIUS, MIMIC_RADIUS, CALDERA_RADIUS, ECHO_RADIUS].map(x => _csDisc(0, 0, x, true).length).concat([MAEL_RADIUS, MAGMA_RADIUS, HALO_RADIUS, VORTEX_RADIUS].map(x => _csDisc(0, 0, x, false).length))`);
        same(r.join(), '12,18,18,18,60,13,7,7,19', 'the squares');
    });
    check('one target: a Brawler\'s everyday hit hurts only the enemy it is dropped on, not the one beside it; a Mage\'s shot only the one it is dropped on, not one in front of it', () => {
        const r = J(`(function(){ const A = __shaped('jellyram', [[1, 0], [1, 1]]), B = A && __card(A.f, 'basic', null, A.foes[0], A.foes), C = __shaped('rimestar', [[1, 0], [3, 0]])   /* (its target within a Mage's basic reach, 3 tiles, 2026-12-11) */, D = C && __card(C.f, 'basic', null, C.foes[1], C.foes); return [B, D]; })()`);
        ok(r[0] && r[1], 'no room to set it up'); same(JSON.stringify([r[0].played, r[0].hurt]), '[true,"10"]', 'the Brawler'); same(JSON.stringify([r[1].played, r[1].hurt]), '[true,"01"]', 'the Mage');
    });
    check('a ring round itself (WOBBLE SLAM, played anywhere): the enemies on its squares are hurt, one a square beyond it is not; with none on them it is not played, the card still ready', () => {
        const r = J(`(function(){ const A = __shaped('jellyram', [[1, 0], [-1, 1], [2, 0]]); if (!A) return null; const o = __card(A.f, 'move', 'wobble_slam', null, A.foes);
            const B = __shaped('jellyram', [[3, 0]]), p = cardBattlePlay(B.f, 'move', 'wobble_slam', null); return { o, empty: [p, _cb.say && _cb.say.text, cardBattleCards(B.f).find(c => c.id === 'wobble_slam').ready] }; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.o.played, r.o.hit, r.o.hurt]), '[true,6,"110"]', 'played, its 8 squares, who was hurt'); same(r.empty[0], false, 'played with nobody in it'); ok(/NO ENEMY IN ITS HEXES/.test(r.empty[1]) && r.empty[2] === true, 'the banner and the card: ' + JSON.stringify(r.empty));
    });
    check('a chain (SONIC ROLL): its target and the next two each within its hop of the last; one farther off is not hurt', () => {
        const r = J(`(function(){ const A = __shaped('staticorb', [[2, 0], [3, 1], [4, 2], [2, -3]]); return A && __card(A.f, 'move', 'static_rush', A.foes[0], A.foes); })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.mask, r.hurt]), '[true,"0,1,2","1110"]', 'played, its chain, who was hurt');
    });
    check('paths: EMBER SLASH along the line through its target, not the one beside it; ZIGZAG DASH every enemy on its zigzag, not one off it', () => {
        const r = J(`(function(){ const A = __shaped('quillstone', [[1, 0], [3, 0], [2, 1]]), a = A && __card(A.f, 'move', 'ember_slash', A.foes[0], A.foes), B = __shaped('electroskink', [[0, -1], [2, 0], [2, -1], [2, 2]], [[1, 0], [1, -1], [3, 0], [3, -1], [4, 0]]), b = B && __card(B.f, 'move', 'zigzag_dash', B.foes[1], B.foes); return [a, b]; })()`);
        ok(r[0] && r[1], 'no room'); same(r[0].hurt, '110', 'EMBER SLASH'); ok(r[1].hit >= 3, 'ZIGZAG DASH: its zigzag ' + r[1].hit); same(r[1].hurt, '1110', 'ZIGZAG DASH: every enemy on its zigzag (side to side hex by hex), not the one off it');
    });
    check('ZIGZAG DASH ends on a new square (§2.57; the owner: "they should end up in a different location than when they started it"): the farthest free square of its zigzag; its zigzag all taken, the free square nearest the last it struck; on the floor, and it stays there', () => {
        const r = J(`(function(){ const one = (offs, at) => { const A = __shaped('electroskink', offs); if (!A) return null; const f = A.f, s0 = _cbSq(f).join();
                const taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== f).map(e => e[1].x + ',' + e[1].y)), S = cardShapeFor(f, 'move', 'zigzag_dash', A.foes[at]);
                const want = S.hit.slice().reverse().find(c => !taken.has(c.join()) && c.join() !== s0), last = S.hit[S.hit.length - 1]; cardBattlePlay(f, 'move', 'zigzag_dash', A.foes[at]);
                for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); __live(30); const s1 = _cbSq(f);   /* (a moment after its turn: settled on its square) */
                return { s0, s1: s1.join(), want: want ? want.join() : null, fromLast: +Math.hypot(s1[0] - last[0], s1[1] - last[1]).toFixed(2), floor: facilityWalkable(s1[0], s1[1], _fp.F), at: +Math.hypot(f.x - s1[0], f.y - s1[1]).toFixed(3) }; };
            return { open: one([[0, -1], [2, 0]], 1), full: one([[0, -1], [2, 0], [2, -1], [4, 0]], 1) }; })()`);
        for (const k of ['open', 'full']) { const o = r[k]; ok(o, 'no room (' + k + ')'); ok(o.s1 !== o.s0, k + ': it ended where it started, ' + o.s0); same(JSON.stringify([o.floor, o.at < 0.05]), '[true,true]', k + ': on the floor, on its square'); }
        ok(r.open.want, 'the setup: no free square on its zigzag'); same(r.open.s1, r.open.want, 'its new square (the farthest free one of its zigzag)');
        same(r.full.want, null, 'the setup: a free square on its zigzag'); ok(r.full.fromLast <= 2.3, 'its zigzag all taken: by the last it struck (' + r.full.fromLast + ' from its zigzag\'s end)');
    });
    check('a move that carries its follower leaves it where it was carried (SKATE CHARGE: its new square by its dash\'s end, not eased back by its start)', () => {
        const r = J(`(function(){ const A = __shaped('igloo', [[2, 0], [3, 0]], [[1, 0], [4, 0], [5, 0]]); if (!A) return null; const f = A.f, s0 = _cbSq(f); cardBattlePlay(f, 'move', 'skate_charge', A.foes[0]); const end = [f.x, f.y];
            for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); const s1 = _cbSq(f);
            return { moved: +Math.hypot(end[0] - s0[0], end[1] - s0[1]).toFixed(2), fromEnd: +Math.hypot(s1[0] - end[0], s1[1] - end[1]).toFixed(2), fromStart: +Math.hypot(s1[0] - s0[0], s1[1] - s0[1]).toFixed(2) }; })()`);
        ok(r, 'no room'); ok(r.moved >= 3, 'the dash carried it ' + r.moved); ok(r.fromEnd <= 1.5 && r.fromStart >= 2, 'its new square: ' + r.fromEnd + ' from where the dash ended, ' + r.fromStart + ' from where it started');
    });
    check('a fan (ICICLE VOLLEY): each icicle the first enemy on its line; one behind another on the same line is untouched', () => {
        const r = J(`(function(){ const A = __shaped('rimestar', [[3, 0], [4, 0], [3, 1]]); return A && __card(A.f, 'move', 'icicle_volley', A.foes[0], A.foes); })()`);   // (all within 4 hexes, a Mage's Secondary's reach since 2026-12-25)
        ok(r, 'no room'); same(JSON.stringify([r.played, r.hurt]), '[true,"101"]', 'played; who was hurt');
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) a blast on a floor square (MAELSTROM): it opens on the square it is let go on and hurts only the enemies in its area; it stays 2 enemy turns, biting at the start of each and never between, and closes as your next turn comes', () => {
        const r = J(`(function(){ const A = __shapedOld('voidstar', [[4, 0], [5, 1], [4, -3]]); if (!A) return null; const bites = () => A.foes.map(a => Math.round((9999 - a.health) * 10));
            cardBattlePlay(A.f, 'move', 'maelstrom', { x: A.P[0] + 4, y: A.P[1], tile: true }); const e = elementEffects.find(e => e.type === 'maelstrom'), o = { at: e ? [e.x - A.P[0], e.y - A.P[1]] : null, cast: bites(), log: [] };
            for (let k = 0; k < 3; k++) { for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __live(1); const t0 = bites(); __live(240); o.log.push([t0, JSON.stringify(bites()) === JSON.stringify(t0), elementEffects.indexOf(e) >= 0]); cardBattlePlay(A.f, 'basic', null, A.foes[2]); for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); }
            return o; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.at), '[4,0]', 'where it opened'); const one = r.cast[0];
        ok(one > 0 && r.cast[1] === one && r.cast[2] === 0, 'its first bite, as it opens, only on the two in it: ' + JSON.stringify(r.cast));
        same(JSON.stringify(r.log.map(x => [Math.round(x[0][0] / one), x[1], x[2]])), '[[2,true,true],[3,true,false],[3,true,false]]', 'its bites by each of your turns (as it opened and at the first enemy turn: 2; at the second: 3), none while you wait, and there after a wait (after its second enemy turn it closes)');
    });
    check('THE SECONDARY AS A SPREAD ATTACK (docs/SECONDARY-SPREAD-DRAFT.md, the owner, 2026-12-06: "Approve as drafted"; "60% of the basic hit"; "One hit when cast"): CHOMP hits its target and the enemies beside it, each once for 60% of the basic hit, pulls each a hex towards the Maw and freezes or slows none; one 3 hexes off is untouched', () => {
        const r = J(`(function(){ const A = __shaped('maw', [[1, 0], [2, 0], [1, 1], [5, 0]]); if (!A) return null; const f = A.f; f._cbBasicRaw = 10; f._cbBasicHit = DMG_HIT_MAIN;
            const S = cardShapeFor(f, 'move', 'chomp', A.foes[0]), d0 = A.foes.map(a => { const q = _cbSq(a); return Math.hypot(q[0] - A.P[0], q[1] - A.P[1]); }), o = __card(f, 'move', 'chomp', A.foes[0], A.foes);
            __live(40); const d1 = A.foes.map(a => { const q = _cbSq(a); return Math.hypot(q[0] - A.P[0], q[1] - A.P[1]); });
            const lost = A.foes.map(a => +(9999 - a.health).toFixed(2)), sp = cardBattleSpreadAmt(f);
            return { o, mask: S.mask.map(a => A.foes.indexOf(a)).sort().join(), lost, amt: +sp.amount.toFixed(3), which: sp.hit.which, closer: A.foes.map((a, i) => d1[i] < d0[i] - 0.5 || d1[i] <= 1.05 ? 1 : 0).join(''), status: A.foes.map(a => (a.slowed > 0 || a.frozen || a.stunned > 0) ? 1 : 0).join(''), says: cardShapeSays(f, 'move', 'chomp') }; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.o.played, r.mask, r.o.hurt]), '[true,"0,1,2","1110"]', 'played; its shape (the target and the two beside it); who was hurt');
        same(JSON.stringify([r.amt, r.which]), '[6,"alt"]', '60% of the basic hit as it was last struck (10), a Secondary\'s blow'); ok(r.lost[0] > 0 && r.lost[1] === r.lost[0] && r.lost[2] === r.lost[0], 'each the same, once: ' + JSON.stringify(r.lost));
        same(r.closer, '1010', 'each it hit pulled towards the Maw (or already beside it), the far one not; the one behind the target not pulled through it (a pull stops at a taken hex, §2.63)'); same(r.status, '0000', 'frozen, slowed or stunned: none'); same(r.says, '1 enemy + all by it · Each enemy hit: 60% of its basic hit. PULL 1 hex in.', 'its card says so');
    });
    check('THE SECONDARY AS A SPREAD ATTACK: an area that stayed (MAELSTROM) hits once, as it is cast ("One hit when cast"): no bite at the enemies\' turns, gone by your next (the old rule\'s bites: the MAELSTROM check above)', () => {
        const r = J(`(function(){ const one = (on) => { const A = __shaped('voidstar', [[4, 0], [5, 1], [4, -3]]); if (!A) return null; CARD_BATTLE.spread = on; const lost = () => A.foes.map(a => Math.round((9999 - a.health) * 10));
                cardBattlePlay(A.f, 'move', 'maelstrom', { x: A.P[0] + 4, y: A.P[1], tile: true }); const e = elementEffects.find(e => e.type === 'maelstrom');
                for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); const cast = lost();
                for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __live(1); __live(60);
                const o = { cast: cast.map(v => v > 0 ? 1 : 0).join(''), same: JSON.stringify(lost()) === JSON.stringify(cast), open: elementEffects.indexOf(e) >= 0 }; CARD_BATTLE.spread = true; return o; };
            return { spread: one(true) }; })()`);
        ok(r && r.spread, 'no room'); same(JSON.stringify(r.spread), '{"cast":"110","same":true,"open":false}', 'spread: the two in it hit as it is cast, nothing after, closed');
    });
    check('THE SECONDARY AS A SPREAD ATTACK: ROTTEN DECOY (the owner: "deal poison damage to everybody who is near it and it has like a pretty low HP"): a decoy of 20% of the Rotshard\'s health; at each enemy turn it stands, the enemies by it are hurt and poisoned', () => {
        const r = J(`(function(){ const B = __shaped('rotshard', [[4, 0], [4, -3]]); if (!B) return null; for (const a of B.foes) a.moveSpeed = a.baseMoveSpeed = 0; const dq = __off(B.P, [3, 0]);
            cardBattlePlay(B.f, 'move', 'rotten_decoy', { x: dq[0], y: dq[1], tile: true }); const d = rotDecoys[0]; if (!d) return { none: true }; const hp = d.maxHealth;
            for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); const weak = B.foes.map(a => a.toxicWeakened > 0 ? 1 : 0).join('');   /* (its mist's poison, read as the enemies' turn begins: it is short) */
            for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) __live(1);
            const after = B.foes.map(a => Math.round((9999 - a.health) * 10));
            return { hp, want: Math.round(B.f.maxHealth * 0.2), near: after[0] > 0 ? 1 : 0, far: after[1] > 0 ? 1 : 0, weak }; })()`);
        ok(r && !r.none, 'no room or no decoy: ' + JSON.stringify(r)); same(r.hp, r.want, 'its health, 20% of the Rotshard\'s');
        same(JSON.stringify([r.near, r.far]), '[1,0]', 'by the enemy turn: the one by it hurt (none as it is set: its mist alone), the one far off not'); same(r.weak[0], '1', 'the one by it poisoned');
    });
    check('THE SECONDARY AS A SPREAD ATTACK: SHELL GUARD (the owner, 2026-12-06: "Pulls enemies, moderate damage"; "Pull + hurt + brace"): the enemies in its ring hurt and pulled towards the Slug, none lured; it braces. CAPACITOR DISCHARGE ("Remove charge rule"): its chain hurt, each the same, and its recharge its own wind-up (1 turn), not a full charge\'s', () => {
        const r = J(`(function(){ const A = __shaped('hammerslug', [[2, 0], [6, 0]]); if (!A) return null; const d = a => { const q = _cbSq(a); return Math.hypot(q[0] - A.P[0], q[1] - A.P[1]); }, d0 = d(A.foes[0]);
            const g = __card(A.f, 'move', 'shell_guard', null, A.foes); __live(40); const o = { g: [g.played, g.hurt, A.f._guardUntil > frame, A.foes.map(a => a._scentBy === A.f ? 1 : 0).join(''), d(A.foes[0]) < d0 - 0.5] };
            const B = __shaped('staticorb', [[1, 0], [3, 0], [5, 0]]); if (!B) return null; const c = __card(B.f, 'move', 'capacitor_discharge', null, B.foes), k = cardBattleCards(B.f).find(c => c.id === 'capacitor_discharge');
            const lost = B.foes.map(a => +(9999 - a.health).toFixed(3)); o.c = [c.played, c.hurt, lost[0] === lost[1] && lost[1] === lost[2], k.recharge]; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.g), '[true,"10",true,"00",true]', 'SHELL GUARD: played, who was hurt, braced, lured, the near one pulled in');
        same(JSON.stringify(r.c), '[true,"111",true,1]', 'CAPACITOR DISCHARGE: played, its chain hurt, each the same, its recharge');
    });
    check('THE SECONDARY AS A SPREAD ATTACK: a status of its own does not land on its enemies, a MODIFY card\'s on it does (modOn), and its push still lands (a movement, not a status)', () => {
        const r = J(`(function(){ const A = __shaped('maw', [[2, 0]]); if (!A) return null; const a = A.foes[0], S = cardShapeFor(A.f, 'move', 'chomp', a), T0 = _cb.turn;
            _cb.turn = { who: 'act', f: A.f, kind: 'move', id: 'chomp', shape: S, spread: new Set(), moved: new Set() }; const o = [cardBattleStatusOk(a), cardBattleStatusOk(a, true)];
            _cb.modOn = 1; o.push(cardBattleStatusOk(a)); _cb.modOn = 0; _cb.turn = T0; return o.join(); })()`);
        same(r, 'false,true,true', 'its own status; its push; a MODIFY card\'s');
    });
    check('THE EFFECT CHANCES (docs/INSTINCT-BATTLES.md §9.23 item 10, the owner, 2026-12-06: "Primary 15%, Ultimate 25%"; "Same basic chance as all"): in a card battle a primary attack\'s own status lands on 15% of hits for every form (the SUNDEW\'s sure poison and the FROST MAW\'s half gone), its card says so; an Ultimate\'s own effects roll 25% once for each enemy for the cast; its pushes and a MODIFY card\'s are not rolled; outside a battle the old odds', () => {
        ok(/chances: \{ primary: 0\.15, ult: 0\.25 \}/.test(rd('js/cardbattle.js')), 'CARD_BATTLE.chances as decided');
        const r = J(`(function(){ const A = __shaped('maw', [[2, 0]]); if (!A) return null; const a = A.foes[0], f = A.f, sd = { evolved: 'sundew', isFollower: true }, o = {}, R0 = Math.random, C = CARD_BATTLE.chances, u0 = C.ult; C.ult = 0.25;
            o.odds = [primaryStatusOdds(f), primaryStatusOdds(sd), primaryStatusOdds(sd, true)].join(); o.says = _csEveryday(f);
            const clean = () => { a.slowed = 0; a.stunned = 0; a.frozen = false; }; clean(); o.mawHi = primaryStatusOnHit(f, a, () => 0.3); clean(); o.mawLo = primaryStatusOnHit(f, a, () => 0.1); clean();
            const S = cardShapeFor(f, 'move', 'chomp', a), T0 = _cb.turn, U = { who: 'act', f, kind: 'ult', shape: S }; _cb.turn = U;
            Math.random = () => 0.5; o.miss = [cardBattleStatusOk(a), cardBattleStatusOk(a, true)].join(); _cb.modOn = 1; o.mod = cardBattleStatusOk(a); _cb.modOn = 0;
            Math.random = () => 0.1; o.kept = cardBattleStatusOk(a);   // (the cast's roll kept: still a miss)
            _cb.turn = { who: 'act', f, kind: 'ult', shape: S }; o.hit = cardBattleStatusOk(a); Math.random = () => 0.5; o.hitKept = cardBattleStatusOk(a);
            _cb.turn = { who: 'act', f, kind: 'basic', shape: S }; o.basic = cardBattleStatusOk(a);
            const e = { type: 'x', _cbUlt: 'win', _cbLive: 9, _cbUltRoll: new Map([[a, true]]) }; _cb.turn = { who: 'you' }; cardUltGate(e); o.left = cardBattleStatusOk(a); cardUltGate(null); o.after = cardBattleStatusOk(a);
            Math.random = R0; _cb.turn = T0; C.ult = u0; return o; })()`);
        ok(r, 'no room');
        same(r.odds, '0.15,0.15,0.15', 'a battle: 15% for the Maw, the Sundew and a card\'s words'); same(r.says, '<<Each hit:>> {{15%}} chance the enemy is [[SLOWED]] for {{' + J('_csTurns(PRIMARY_STATUS_FX.slow.frames)') + '}}.', 'the basic card says 15% (in the card face\'s markup since CARD-READABILITY.md §9 step 5)');
        same(JSON.stringify([r.mawHi, r.mawLo]), '[null,"slow"]', 'the Maw\'s bite: a draw of 0.3 slows no more (it did, at half), 0.1 does');
        same(JSON.stringify([r.miss, r.mod, r.kept]), '["false,true",true,false]', 'an Ultimate: a roll of 0.5 misses, its push still lands, a MODIFY card\'s lands, and the same cast keeps the miss');
        same(JSON.stringify([r.hit, r.hitKept, r.basic]), '[true,true,true]', 'a new cast rolls again (0.1 lands, kept); a basic hit is not rolled here');
        same(JSON.stringify([r.left, r.after]), '[true,true]', 'what the Ultimate left on the field uses its cast\'s rolls');
        const out = J(`(function(){ const sd = { evolved: 'sundew', isFollower: true }, mw = { evolved: 'maw', isFollower: true }, keep = _cb.phase; _cb.phase = 'off'; const o = [primaryStatusOdds(sd), primaryStatusOdds(mw), primaryStatusOdds({ evolved: 'voidstar', isFollower: true })].join(); _cb.phase = keep; return o; })()`);
        same(out, '1,0.5,' + J('PRIMARY_STATUS_CHANCE'), 'outside a card battle (the real-time fights): the odds as they were');
    });
    check('THE ELEMENTS AT 15% (the owner, 2026-12-18: "Yes, drop the elements to 15%"): in a card battle an element\'s own roll (fire\'s burn, electric\'s stun, ice\'s freeze, flux\'s disorient, Core\'s BASH! knockback, toxic\'s shred) is the battles\' primary chance, every element alike, following it if it changes; out of one, each element\'s own (js/elements.js elementProcChance)', () => {
        const r = J(`(function(){ const o = {}; cardBattleReset(); o.off = !cardBattleActive(); const els = Object.keys(ELEMENT_PROC_CHANCE); o.out = els.map(k => elementProcChance(k) === ELEMENT_PROC_CHANCE[k]).every(Boolean); o.core = elementProcChance('core');
            const A = __shaped('maw', [[2, 0]]); if (!A) return null; o.on = cardBattleActive(); o.inBattle = els.map(k => elementProcChance(k)).join(); const c0 = CARD_BATTLE.chances.primary; CARD_BATTLE.chances.primary = 0.5; o.follows = elementProcChance('electric'); CARD_BATTLE.chances.primary = c0;
            o.n = els.length; cardBattleReset(); o.after = elementProcChance('core') === ELEMENT_PROC_CHANCE.core; return o; })()`);
        same(r.off, true, 'no battle'); same(r.out, true, 'out of a battle: each element\'s own'); same(r.core, 0.3, 'Core\'s own 30%'); same(r.on, true, 'in a battle');
        same(r.inBattle, Array(r.n).fill('0.15').join(), 'in a battle: 15% every one'); same(r.follows, 0.5, 'the battles\' chance, as it is'); same(r.after, true, 'the battle over: its own again');
        const src = rd('js/elements.js'); same((src.match(/Math\.random\(\) < ELEMENT_PROC_CHANCE\./g) || []).length, 0, 'no roll reads the table itself'); same((src.match(/elementProcChance\("/g) || []).length, 8, 'the eight rolls through elementProcChance');
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) the draws kept (the owner): SHELL GUARD draws the enemies on its squares, and one it drew comes for it on the enemies\' next turn although another hurt it more; ROTTEN DECOY is set on the square it is let go on, and the enemies near it go for it', () => {
        const r = J(`(function(){ const A = __shapedOld('hammerslug', [[1, 0], [2, 2], [0, 4]]); if (!A) return null; A.foes[0].moveSpeed = A.foes[0].baseMoveSpeed = 0.04;
            cardBattleHurt(A.foes[0], player, 500); const o = __card(A.f, 'move', 'shell_guard', null, A.foes), prey = []; o.drawn = A.foes.map(a => a._scentBy === A.f ? 1 : 0).join(''); o.braced = A.f._guardUntil > frame;
            for (let i = 0; i < 3000 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'foe'; i++) { const t = _cb.turn; if (t.a === A.foes[0] && !prey.length) prey.push(t.a.currentTarget === A.f ? 'it' : 'another'); __live(1); }
            const B = __shapedOld('rotshard', [[4, 0], [5, 1]]); for (const a of B.foes) a.moveSpeed = a.baseMoveSpeed = 0.04; const dq = __off(B.P, [2, 1]); cardBattlePlay(B.f, 'move', 'rotten_decoy', { x: dq[0], y: dq[1], tile: true }); const d = rotDecoys[0], went = [];
            for (let i = 0; i < 3000; i++) { const t = _cb.turn; if (t && t.who === 'foe' && t.a && went.indexOf(t.a) < 0 && t.a.currentTarget === d) went.push(t.a); if (t && t.who === 'you' && i > 30) break; __live(1); }
            return { o, prey: prey[0], decoy: d ? __rel(d, B.P) : null, went: went.length }; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.o.played, r.o.hurt, r.o.drawn, r.o.braced]), '[true,"000","110",true]', 'played, nobody hurt, who was drawn (the third 4 squares off), braced');
        same(r.prey, 'it', 'the one it drew, hurt more by you, went for'); same(JSON.stringify(r.decoy), '[2,1]', 'the decoy set at'); same(r.went, 2, 'the enemies that went for the decoy');
    });
    check('PHASE SWAP: it and the enemy it is let go on change squares, and keep them', () => {
        const r = J(`(function(){ const A = __shaped('gooproxy', [[3, 0]]); if (!A) return null; const a0 = _cbSq(A.f).join(), b0 = _cbSq(A.foes[0]).join(), o = __card(A.f, 'move', 'phase_swap', A.foes[0], A.foes); __live(60);
            return { o, swapped: _cbSq(A.f).join() === b0 && _cbSq(A.foes[0]).join() === a0, at: +Math.hypot(A.f.x - _cbSq(A.f)[0], A.f.y - _cbSq(A.f)[1]).toFixed(2) }; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.o.played, r.o.hurt, r.swapped]), '[true,"1",true]', 'played, the enemy hurt, the squares swapped'); ok(r.at < 0.3, 'it is not on its new square: ' + r.at);
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) CAPACITOR DISCHARGE (played anywhere): a full release on its chain, from the nearest enemy within its reach; it recharges for a full charge\'s time (4 × 0.75 s: 2 turns)', () => {
        const r = J(`(function(){ const A = __shapedOld('staticorb', [[1, 0], [3, 0], [5, 0]]); if (!A) return null; const o = __card(A.f, 'move', 'capacitor_discharge', null, A.foes), c = cardBattleCards(A.f).find(c => c.id === 'capacitor_discharge'); return { o, rech: c.recharge, ready: c.ready }; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.o.played, r.o.hurt, r.rech, r.ready]), '[true,"111",2,false]', 'played, who was hurt, its recharge, ready'); ok(r.o.frames < 120, 'its turn took ' + r.o.frames + ' frames');
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) no number changes (the owner: "Don\'t change the damage numbers"): a shaped hit is the move\'s own blow, the same as out of a battle', () => {
        const r = J(`(function(){ const A = __shapedOld('jellyram', [[1, 0]]); if (!A) return null; const o = __card(A.f, 'move', 'wobble_slam', null, A.foes), inB = 9999 - A.foes[0].health;
            const x = A.f.x, y = A.f.y, ex = A.foes[0].x, ey = A.foes[0].y; cardBattleReset(); CARD_BATTLE.on = false; A.f.x = x; A.f.y = y; const e = A.foes[0]; e.x = ex; e.y = ey; e.health = e.maxHealth = 9999; e.stunned = 0; A.f._sigAt = -1;
            let fired = false; try { fired = wobbleSlam(A.f); } finally { CARD_BATTLE.on = true; } return { inB: +inB.toFixed(3), out: +(9999 - e.health).toFixed(3), fired }; })()`);
        ok(r && r.fired, 'out of a battle it did not fire'); ok(r.inB > 0 && r.inB === r.out, 'in a battle ' + r.inB + ', out of one ' + r.out);
    });
    check('dragged, a card\'s squares are lit on the floor where the 3D view draws them (a ring round it; a blast\'s area on the square under the finger, the square in gold); over the band, none', () => {
        const r = J(`(function(){ const A = __shaped('jellyram', [[1, 0]]); if (!A) return null; const V = { screenNow: (x, y) => [x * 20, y * 20] }; let fills = 0, gold = 0; const kf = ctx.fill, ks = ctx.stroke;
            ctx.fill = function () { fills++; }; ctx.stroke = function () { if (ctx.strokeStyle === '#ffe733') gold++; };
            try { _cbDrag = { f: A.f, kind: 'move', id: 'wobble_slam', aim: true, col: '#00ccaa' }; cardShapeDraw(V); const ring = fills; fills = 0;
                const B = __shaped('voidstar', [[4, 0]]), T = { x: B.P[0] + 4, y: B.P[1], tile: true }; _cbDrag = { f: B.f, kind: 'move', id: 'maelstrom', aim: T, col: '#cc88ff' }; cardShapeDraw(V); const blast = fills, area = cardShapeFor(B.f, 'move', 'maelstrom', T).hit.length; fills = 0;
                _cbDrag = { f: B.f, kind: 'move', id: 'maelstrom', aim: null }; cardShapeDraw(V); return { ring, blast, area, gold, none: fills }; }
            finally { ctx.fill = kf; ctx.stroke = ks; _cbDrag = null; } })()`);
        ok(r, 'no room'); same(r.ring, 6, 'WOBBLE SLAM\'s hexes lit'); ok(r.blast >= 1 && r.blast === r.area, 'MAELSTROM\'s squares lit: ' + r.blast + ' of its ' + r.area); same(r.gold, 1, 'its square in gold'); same(r.none, 0, 'with nothing under the finger');
    });

    check('the numbers (the owner, 2026-11-18): a hit on an enemy in a battle is tagged; its bar shows the health before it until the number lands, then the health after; a hit on one of yours is tagged and cuts no bar; out of a battle nothing is tagged', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 60; const o = {}; _cbNums.clear(); _cbHp.clear();
            CARD_BATTLE.on = false; applyDamage(a, 5, followers[0]); o.outside = _cbNums.size; CARD_BATTLE.on = true;   /* (no battle: nothing tagged) */
            cardBattleChoose(a); __ticks(1); _cbNums.clear(); _cbHp.clear(); const h0 = a.health;
            applyDamage(a, 7, followers[0]); const n = [..._cbNums.values()].find(x => x.unit === a); o.tagged = !!n && n.foe; o.hp = Math.round(a.health); o.before = Math.round(_cbShown(a).v);
            if (n) _cbNumLand(n); for (let i = 0; i < 40; i++) _cbShown(a); o.after = Math.round(_cbShown(a).v);
            applyDamage(followers[0], 3, a); o.mine = [..._cbNums.values()].some(x => x.unit === followers[0] && !x.foe); o.mineBar = _cbHp.has(followers[0]); o.h0 = Math.round(h0);
            cardBattleReset(); cardBattleNumbers(); o.cleared = _cbNums.size + _cbHp.size; return o; })()`);
        same(r.outside, 0, 'tagged out of a battle'); same(r.tagged, true, 'the hit on the enemy tagged'); same(r.before, r.h0, 'its bar before the number lands: the health before the hit'); same(r.after, r.hp, 'after it lands: the health after');
        same(r.mine, true, 'a hit on one of yours tagged'); same(r.mineBar, false, 'one of yours has no bar to cut'); same(r.cleared, 0, 'the battle over, nothing left');
        same(/if \(typeof cardBattleNumbers === "function" && cardBattleNumbers\(\)\) return;/.test(rd('js/drops.js')) && /cardBattleNumberTag\(floatingTexts\[floatingTexts\.length - 1\], target, dmg\)/.test(rd('js/helpers.js')), true, 'wired: the words drawn by the battle; the hit tagged');
    });

    group('STATUSES IN TURNS, SPLASH IN THE BATTLE (§2.52; the owner: "it\'s calculated within the parameters of the battle and not outside of it"; a status shorter than a turn: "At least one turn")');
    run(`/* your follower's card passed (a test's shortcut to the enemies' turn), then the battle run until your turn again; what happened in it */
        globalThis.__pass = (f) => { _cb.acted.add(f); _cbAfterAct(frame); const o = { lost: [], walks: [] }; let seen = false;
            for (let i = 0; i < 4000; i++) { const T = _cb.turn; if (T && T.who === 'foe') { seen = true; if (T.hit) o.hit = true; if (T.lost && o.lost.indexOf(T.lostWord) < 0) { o.lost.push(T.lostWord); __ticks(CARD_BATTLE.every + 1); o.banner = _cbEls && _cbEls.turn ? _cbEls.turn.textContent : ''; } if (T.walk && o.walks.indexOf(T.a) < 0) o.walks.push(T.a); } if (seen && T && T.who === 'you') break; __live(1); }
            o.walked = o.walks.length; delete o.walks; return o; };`);
    check('statuses hold still while a battle\'s turns run (a stun, a burn, an armour shred, a draw kept as an end time); out of a battle they run down in real time as ever', () => {
        const r = J(`(function(){ const A = __shaped(null, [[4, 0]]); if (!A) return null; const a = A.foes[0]; applyStun(a, 45); applyBurn(a, 1, 180); a.defenseShredded = 240; a._scentBy = A.f; a._scentUntil = frame + 240;
            const h0 = a.health; __live(300); const held = [a.stunned, a.burning, a.defenseShredded, a._scentUntil - frame, +(h0 - a.health).toFixed(3)];
            cardBattleReset(); __live(60); return { held, after: [a.stunned, a.burning, a.defenseShredded] }; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.held), '[45,180,240,240,0]', 'after 5 s of your turn'); same(JSON.stringify(r.after), '[0,120,180]', 'out of the battle, after 1 s');
    });
    check('a stunned creature loses its turn (the banner says so; it bites nobody); a stun shorter than a turn is over when your turn comes (at least one turn)', () => {
        const r = J(`(function(){ const A = __shaped(null, [[1, 0]]); if (!A) return null; const a = A.foes[0]; applyStun(a, 45); const o = __pass(A.f); o.stun = a.stunned; o.hit = !!o.hit; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.lost), '["STUNNED"]', 'its turn'); ok(/STUNNED/.test(r.banner || ''), 'the banner: ' + r.banner); same(JSON.stringify([r.hit, r.stun]), '[false,0]', 'its blow landed; the stun at your turn');
    });
    check('as many turns as its time: a 2.5 s stun costs the creature two turns, then it acts', () => {
        const r = J(`(function(){ const A = __shaped(null, [[1, 0]]); if (!A) return null; const a = A.foes[0]; applyStun(a, 150); return [0, 1, 2].map(() => __pass(A.f).lost.join() || 'acted'); })()`);
        ok(r, 'no room'); same(r.join(' / '), 'STUNNED / STUNNED / acted', 'its three turns');
    });
    check('SOAKED (the owner, 2026-12-04: "a chance to lose an action point"; 25%, "Each turn while soaked"): a soaked creature loses its turn by the chance (at 1, SOAKED; at 0 it acts); the soak is not spent', () => {
        const r = J(`(function(){ const keep = SOAKED.turnChance; try { const A = __shaped(null, [[1, 0]]); if (!A) return null; const a = A.foes[0]; a.soaked = 999; SOAKED.turnChance = 1; const lose = __pass(A.f).lost.join() || 'acted';
            SOAKED.turnChance = 0; const act = __pass(A.f).lost.join() || 'acted'; return { lose, act, soaked: a.soaked > 0, chance: keep }; } finally { SOAKED.turnChance = keep; } })()`);
        ok(r, 'no room'); same(r.lose, 'SOAKED', 'at a chance of 1'); same(r.act, 'acted', 'at a chance of 0'); same(r.soaked, true, 'still soaked'); same(r.chance, 0.25, 'the owner\'s chance');
    });
    check('SOAKED\'s roll is once a turn: asked again in the same turn, the same answer (the banner asks each frame); the next round rolls again; dry, never; the player, never; one of yours soaked loses its turn the same way, the soak kept', () => {
        const r = J(`(function(){ const keep = Math.random; let k = 0; const seq = [0.1, 0.9, 0.9, 0.1]; try { __fresh(2); const f = partyMembers()[0], u = { soaked: 60 }, round = _cb.round, turn = _cb.turn; Math.random = () => seq[k++ % seq.length];
            _cb.turn = { who: 'you' }; const a = [_cbSoakLoses(u), _cbSoakLoses(u), _cbSoakLoses(u)]; _cb.round = round + 1; const b = [_cbSoakLoses(u), _cbSoakLoses(u)];
            const dry = _cbSoakLoses({ soaked: 0 }); player.soaked = 60; const me = _cbHeldWord(player); player.soaked = 0;
            _cb.round = round + 2; k = 0; f.soaked = 60; f.stunned = 0; f.slowed = 0; const w = _cbHeldSpend(f); const kept = f.soaked; f.soaked = 0; _cb.round = round; _cb.turn = turn;
            return { a, b, rolls: k, dry, me, w, kept }; } finally { Math.random = keep; } })()`);
        same(JSON.stringify(r.a), '[true,true,true]', 'one roll for the turn'); same(JSON.stringify(r.b), '[false,false]', 'the next round, a new roll');
        same(r.dry, false, 'not soaked'); same(r.me, null, 'the player'); same(r.w, 'SOAKED', 'one of yours'); same(r.kept, 60, 'its soak kept');
    });
    check('a glitched creature next to one of yours loses its turn; one that has to walk still walks', () => {
        const r = J(`(function(){ const A = __shaped(null, [[1, 0]]); if (!A) return null; applyGlitch(A.foes[0], 30); const near = __pass(A.f);
            const B = __shaped(null, [[4, 0]]); const b = B.foes[0]; b.moveSpeed = b.baseMoveSpeed = 0.04; applyGlitch(b, 30); const far = __pass(B.f); return { near: near.lost.join(), far: [far.lost.join(), far.walked] }; })()`);
        ok(r, 'no room'); same(r.near, 'GLITCHED', 'next to one of yours'); same(JSON.stringify(r.far), '["",1]', 'four squares off: lost, walked');
    });
    check('a slowed creature (or follower) walks fewer squares: its tiles by its pace times the slow', () => {
        same(J(`[0, 0.6, 0.4].map(k => _cbTiles(k ? { baseMoveSpeed: 0.03, slowed: 60, slowFactor: k } : { baseMoveSpeed: 0.03 }))`).join(), '3,2,1', 'at 0.03 a frame, then slowed to 60% and 40%');
    });
    check('damage over time counts by the turns: a burn bites nothing in your turn, a turn\'s worth (6 ticks) when the enemies\' turn is over and the rest (3) a turn later, 9 in all as out of a battle', () => {
        const r = J(`(function(){ const A = __shaped(null, [[4, 0]]); if (!A) return null; const a = A.foes[0]; const hx = a.health; applyDamage(a, 1, null); const one = hx - a.health;   /* (one tick's damage on it, after its defence) */
            applyBurn(a, 1, 180); const h0 = a.health; __live(200); const d0 = h0 - a.health; __pass(A.f); const d1 = h0 - a.health; __pass(A.f); const d2 = h0 - a.health; return { one, d0, d1, d2 }; })()`);
        ok(r, 'no room'); same(r.d0, 0, 'in your turn'); ok(r.one > 0 && Math.abs(r.d1 - 6 * r.one) < 1e-6 && Math.abs(r.d2 - 9 * r.one) < 1e-6, 'ticks: ' + (r.d1 / r.one) + ', then ' + (r.d2 / r.one) + ' in all (a tick ' + r.one + ')');
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) SHELL GUARD\'s bracing and its draw last their time in turns (4 s: through 2 enemy turns), then end', () => {
        const r = J(`(function(){ const A = __shapedOld('hammerslug', [[1, 0]]); if (!A) return null; const a = A.foes[0]; cardBattlePlay(A.f, 'move', 'shell_guard', null); for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1);
            const at = () => [A.f._guardUntil > frame, a._scentBy === A.f && a._scentUntil > frame]; const o = [at()];
            for (let k = 0; k < 2; k++) { let seen = false; for (let i = 0; i < 4000; i++) { const T = _cb.turn; if (T && T.who === 'you') { if (seen) break; } else seen = true; __live(1); } o.push(at()); _cb.acted.add(A.f); _cbAfterAct(frame); o.push(at()); }
            return o.map(x => x.map(Number).join('')).join(' '); })()`);
        ok(r, 'no room'); same(r, '11 11 11 00 00', 'braced and drawn: in its turn\'s end, your next turn, the enemies\' second turn, your turn after, the enemies\' third');
    });
    check('splash stays in the battle: a field of yours bites no creature outside the battle standing in it; a one-target card\'s ring of fire hurts and burns no enemy beside its follower', () => {
        const r = J(`(function(){ const A = __shaped('halo', [[4, 0], [5, 0]]); if (!A) return null; const T = { x: A.P[0] + 4, y: A.P[1], tile: true }, inB = A.foes[0], out = A.foes[1];
            _cb.foes.splice(_cb.foes.indexOf(out), 1); _cb.slots.delete(out);   /* (one standing in the cross that is not in the battle) */ cardBattlePlay(A.f, 'move', 'hexfire', T); for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1);
            const o = { inB: +(9999 - inB.health).toFixed(2), out: +(9999 - out.health).toFixed(2), outIn: cardBattleFoes().indexOf(out) >= 0 };
            const B = __shaped('quillstone', [[1, 0], [0, 1]]); B.f.currentWill = 50; const b = B.foes[1]; cardBattlePlay(B.f, 'basic', null, B.foes[0]); for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1);
            o.target = +(9999 - B.foes[0].health).toFixed(2); o.beside = [+(9999 - b.health).toFixed(2), b.burning || 0]; return o; })()`);
        ok(r, 'no room'); same(r.outIn, false, 'the setup: the one outside joined the battle'); ok(r.inB > 0, 'the battle\'s creature in the field was not bitten'); same(r.out, 0, 'the one outside the battle, in the field, was bitten');
        ok(r.target > 0, 'the target not hurt'); same(JSON.stringify(r.beside), '[0,0]', 'the one beside the follower, off the card (hurt, burning)');
    });

    check('the enemy\'s square lit (the owner, 2026-11-18): a card dragged over an enemy lights the square it stands on (a pulsing fill and a bright rim, drawn on the floor); over its square counts as over it; back over the cards, nothing lit', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); cardBattleChoose(a); __ticks(1);
            const q = _cbSq(a), fills = []; let path = []; const saved = ctx; const fake = { save(){}, restore(){}, setTransform(){}, beginPath(){ path = []; }, closePath(){}, moveTo(x, y){ path.push([x, y]); }, lineTo(x, y){ path.push([x, y]); }, fill(){ fills.push({ s: this.fillStyle, p: path.slice() }); }, stroke(){} };
            const V = { screenNow: (x, y) => [x * 50, y * 50] }; _cbDrag = { foe: a }; ctx = fake; try { _cbFoeTileDraw(V); } finally { ctx = saved; }
            const sq = fills.find(f => f.s === '#ffe733'), cx = sq ? sq.p.reduce((s, c) => s + c[0], 0) / sq.p.length / 50 : null, cy = sq ? sq.p.reduce((s, c) => s + c[1], 0) / sq.p.length / 50 : null;
            _cbDrag = null; return { lit: !!sq, on: sq && sq.p.length === 6 && Math.abs(cx - q[0]) < 1e-6 && Math.abs(cy - q[1]) < 1e-6 }; })()`);
        same(r.lit, true, 'its square lit'); same(r.on, true, 'the square it stands on');
        const c = rd('js/cardbattle.js');
        same(/let foe = _cbDragFoe\(ev\) \|\| _cbFoeOnTileAt\(ev\);/.test(c) && /if \(_cbOverBand\(ev\)\) \{ D\.foe = null; return null; \}/.test(c) && /function cardBattleFloorDraw\(V\) \{[^}]*\n    _cbFoeTileDraw\(V\);/.test(c), true, 'wired: over its square counts; back over the cards nothing; drawn with the battle\'s marks');
        same(/up: h \/ 2 \+ CARD_BATTLE\.dragUp/.test(c), true, 'the dragged card rides above the finger');
    });
    group('THE MOVE CARD (§2.56; the owner: "should have a move option, and you select a tile that you want to move to ... but you drag it just like every other card")');
    check('every follower has a MOVE card, always ready like its basic attack, its reach its tiles by its pace; one with no pace cannot use it', () => {
        const r = J(`(function(){ __fresh(2); const [f, g] = followers; f.moveSpeed = f.baseMoveSpeed = 0.028; g.moveSpeed = g.baseMoveSpeed = 0; const c = cardBattleCards(f).find(x => x.kind === 'walk'), d = cardBattleCards(g).find(x => x.kind === 'walk');
            return { c: c && [c.tag, c.name, c.ready, c.tiles, /3 hexes/.test(c.fx)], html: c && /UP TO 3 HEXES/.test(_cbCardHTML(c)) && /data-kind="walk"/.test(_cbCardHTML(c)), d: d && [d.ready, /NO PACE/.test(_cbCardHTML(d))] }; })()`);
        same(JSON.stringify(r.c), '["MOVE","MOVE",true,3,true]', 'its card (tag, name, ready, tiles, words)'); same(r.html, true, 'drawn with its reach'); same(JSON.stringify(r.d), '[false,true]', 'one with no pace');
    });
    check('let go on a free square in its reach, it walks there round everyone, that is its square and its turn is over; on a taken square or one out of reach nothing is played, the banner says why, the card still ready', () => {
        const r = J(`(function(){ const A = __shaped(null, [[4, 0]]); if (!A) return null; const f = A.f; f.moveSpeed = f.baseMoveSpeed = 0.028; const n = _cbTiles(f), sq = cardBattleWalkSquares(f), P = A.P, o = { n, count: sq.length };
            const say = () => (_cb.say && _cb.say.text || '').replace(/^.* · /, '');
            o.taken = [cardBattlePlay(f, 'walk', null, { x: P[0] + 4, y: P[1], tile: true }), say()];
            const far = cardHexRoom().cells.find(c => Math.max(Math.abs(c[0] - P[0]), Math.abs(c[1] - P[1])) > n + 1 && ![..._cb.slots.values()].some(s => s.x === c[0] && s.y === c[1]));
            o.far = far ? [cardBattlePlay(f, 'walk', null, { x: far[0], y: far[1], tile: true }), say()] : null; o.ready = cardBattleCards(f).find(c => c.kind === 'walk').ready;
            const to = sq.slice().sort((p, q) => Math.hypot(q[0] - P[0], q[1] - P[1]) - Math.hypot(p[0] - P[0], p[1] - P[1]))[0], taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== f).map(e => e[1].x + ',' + e[1].y));
            const round0 = _cb.round; o.played = cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }); const w = _cb.turn.walk || []; o.steps = w.length; o.through = w.some(q => taken.has(q.join())); let k = 0;
            for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) { __live(1); k++; }
            const s = _cbSq(f); o.on = s[0] === to[0] && s[1] === to[1]; o.at = +Math.hypot(f.x - s[0], f.y - s[1]).toFixed(3); o.frames = k; o.acted = _cb.acted.has(f) || _cb.round > round0;   /* (its turn had: marked, or the round over already) */ o.next = cardBattleTurnInfo() && cardBattleTurnInfo().who; return o; })()`);
        ok(r, 'no room'); ok(r.n === 3 && r.count > 8, 'its reach: ' + r.n + ' tiles, ' + r.count + ' squares');
        same(JSON.stringify(r.taken), '[false,"THAT HEX IS TAKEN"]', 'on the enemy\'s square'); ok(r.far, 'no square out of reach to try'); same(JSON.stringify(r.far), '[false,"OUT OF ITS REACH"]', 'out of its reach'); same(r.ready, true, 'the card after the refusals');
        same(JSON.stringify([r.played, r.through, r.on, r.acted]), '[true,false,true,true]', 'played; through a taken square; on its new square; its turn had'); ok(r.steps >= 1 && r.steps <= r.n && r.at < 0.01 && r.frames < 150, 'the walk: ' + JSON.stringify(r));
    });
    check('dragged, it lights every square the follower can reach and the one under the finger in gold; in red when it cannot go there', () => {
        const r = J(`(function(){ const A = __shaped(null, [[4, 0]]); if (!A) return null; const f = A.f; f.moveSpeed = f.baseMoveSpeed = 0.028; const sq = cardBattleWalkSquares(f), V = { screenNow: (x, y) => [x * 20, y * 20] };
            let fills = 0; const strokes = []; const kf = ctx.fill, ks = ctx.stroke; ctx.fill = function () { fills++; }; ctx.stroke = function () { strokes.push(ctx.strokeStyle); };
            try { _cbDrag = { f, kind: 'walk', aim: { x: sq[0][0], y: sq[0][1], tile: true }, col: '#19e6c1' }; cardShapeDraw(V); const ok = { fills, gold: strokes.filter(c => c === '#ffe733').length };
                fills = 0; strokes.length = 0; _cbDrag = { f, kind: 'walk', aim: { x: A.P[0] + 4, y: A.P[1], tile: true }, col: '#19e6c1' }; cardShapeDraw(V); const no = { fills, red: strokes.filter(c => c === '#ff4a3a').length };
                return { n: sq.length, ok, no }; } finally { ctx.fill = kf; ctx.stroke = ks; _cbDrag = null; } })()`);
        ok(r, 'no room'); same(JSON.stringify([r.ok.fills, r.ok.gold]), JSON.stringify([r.n + 1, 1]), 'its reach lit and its square in gold'); same(JSON.stringify([r.no.fills, r.no.red]), JSON.stringify([r.n, 1]), 'on a taken square: its reach, the square in red');
    });

    group('CHARGE AND COOL DOWN, BY CLASS (the owner, 2026-11-18): a Mage charges both its cards, a Brawler acts at once and cools down, a Technician charges its second attack and cools it down; an Ultimate at once');
    run(`globalThis.__one = (role) => { __fresh(1); CARD_BATTLE.byClass = true; const f = followers[0]; f.role = role; f.health = f.maxHealth = 1e5; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); __nextTo(f, a); return { f, a }; };
        globalThis.__toYou = () => { for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you'); i++) { frame++; cardBattleTick(); } };`);
    check('a Mage: its basic card charges (its turn passes, CHARGING) and fires on its own at its next turn; its card reads CHARGE 1 TURN', () => {
        const r = J(`(function(){ const { f, a } = __one('sniper'); const c0 = cardBattleCards(f).find(c => c.kind === 'basic'); const o = { label: c0.chargeT, played: cardBattlePlay(f, 'basic', null, a) };
            o.charging = _cb.charge.has(f); o.left = _cb.charge.get(f) && _cb.charge.get(f).left; const T = cardBattleTurnInfo(); o.after = T && T.who; o.actedNow = !(T && T.who === 'act' && T.actor === f);
            __toYou(); for (let i = 0; i < 5; i++) { frame++; cardBattleTick(); } const T2 = cardBattleTurnInfo(); o.fired = !!T2 && T2.who === 'act' && T2.actor === f && T2.kind === 'basic'; o.gone = !_cb.charge.has(f); return o; })()`);
        same(r.label, 1, 'its card: CHARGE 1 TURN'); same(r.played, true, 'played'); same(r.charging, true, 'charging'); same(r.left, 1, 'one turn to charge'); same(r.actedNow, true, 'it struck at once');
        same(r.fired, true, 'it fired on its own at its next turn'); same(r.gone, true, 'its charge spent');
    });
    check('a Mage\'s second attack charges by its wait time and does not cool down after', () => {
        const r = J(`(function(){ const { f, a } = __one('sniper'); const mv = cardBattleCards(f).find(c => c.kind === 'move'); if (!mv) return { none: true };
            return { charge: mv.chargeT, want: _cbTurns(MOVES[mv.id].windup), recharge: mv.recharge, cools: _cbCools(f, 'move') }; })()`);
        same(!!r.none, false, 'no second attack'); same(r.charge, r.want, 'its charge from its wait time'); same(r.recharge, 0, 'no recharge shown'); same(r.cools, false, 'it cools down');
    });
    check('a Brawler acts at once, its second attack then cools down; a Technician\'s basic at once, its second attack charges and cools down; an Ultimate charges for no one', () => {
        const r = J(`(function(){ const o = {};
            { const { f, a } = __one('brawler'); o.bBasic = _cbChargeTurns(f, 'basic'); const mv = cardBattleCards(f).find(c => c.kind === 'move'); o.bMove = mv ? _cbChargeTurns(f, 'move', mv.id) : null; o.bCools = _cbCools(f, 'move'); o.bPlayed = cardBattlePlay(f, 'basic', null, a); o.bNow = cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; }
            { const { f } = __one('camper'); o.tBasic = _cbChargeTurns(f, 'basic'); const mv = cardBattleCards(f).find(c => c.kind === 'move'); o.tMove = mv ? _cbChargeTurns(f, 'move', mv.id) : null; o.tCools = _cbCools(f, 'move'); o.tLabel = mv ? _cbCardHTML(mv) : ''; }
            { const { f } = __one('sniper'); o.ult = _cbChargeTurns(f, 'ult'); }
            return o; })()`);
        same(JSON.stringify([r.bBasic, r.bMove, r.bCools, r.bPlayed, r.bNow]), '[0,0,true,true,true]', 'the Brawler: at once, its second attack cooling, its basic played at once');
        same(JSON.stringify([r.tBasic, r.tMove > 0, r.tCools]), '[0,true,true]', 'the Technician: its basic at once, its second attack charging and cooling');
        ok(/CHARGE \d+ TURNS? · RECHARGE \d+ TURNS?/.test(r.tLabel), 'its card reads both: ' + (r.tLabel.match(/cb-rc">([^<]*)/) || [])[1]);
        same(r.ult, 0, 'an Ultimate charges');
    });

    check('a kill in a battle (the owner, 2026-11-18): a large +N XP rises from where the creature fell, once, what the kill paid; no panel, nothing to tap; a faint is the view\'s', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.6, player.y + 1); b.health = b.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            floatingTexts.length = 0; const want = killXp(a), ax = a.x, ay = a.y; a.lastAttacker = followers[0]; applyDamage(a, 99999, followers[0]); __ticks(2);
            const big = floatingTexts.filter(t => t._cbBig); const o = { n: big.length, text: big[0] && big[0].text, want: '+' + want + ' XP', size: big[0] && big[0].size, at: big[0] && Math.hypot(big[0].x - ax, big[0].y - ay) < 1e-6, on: cardBattlePhase() };
            __ticks(20); o.once = floatingTexts.filter(t => t._cbBig).length; return o; })()`);
        same(r.n, 1, 'one text for the kill'); same(r.text, r.want, 'what the kill paid'); ok(r.size >= 26, 'large: ' + r.size); same(r.at, true, 'from where it fell'); same(r.on, 'on', 'the battle goes on with the other'); same(r.once, 1, 'said once');
        const v = rd('view3d/gameview.js'), h = rd('game.html'), c = rd('js/cardbattle.js');
        same(/if \(!faintStart\(u, b, f0\)\) give\(b\); live\.delete\(u\); \}\n    faintStep\(f0\);/.test(v) && /if \(!u \|\| !u\.dead \|\| !battling\(\)/.test(v), true, 'the faint: a body of the battle that goes down is kept and tipped over before it goes');
        same(/#cbWin/.test(h) || /cbWin/.test(c), false, 'the panel is gone');
    });
    check('...not once everyone is maxed (the owner, 2026-12-05: "experience doesn\'t pop up whenever every follower is max level"; build 2026-11-17gj): with the squad at the cap no +N XP rises, the kill still paid; one of them under it, it rises again', () => {
        const r = J(`(function(){ __fresh(2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const sq = partyMembers(); for (const f of sq) { f.level = LEVEL_CAP; f.xp = xpForLevel(LEVEL_CAP); _applyFollowerLevel(f, true); }
            const a = __ant(player.x + 2, player.y), b = __ant(player.x + 2.6, player.y + 1), c = __ant(player.x + 2.6, player.y - 1); b.health = b.maxHealth = 9999; c.health = c.maxHealth = 9999; cardBattleChoose(a); __ticks(1);
            floatingTexts.length = 0; const xp0 = sq.map(f => f.xp); a.lastAttacker = followers[0]; applyDamage(a, 99999, followers[0]); __ticks(3);
            const o = { shows: killXpShows(a), big: floatingTexts.filter(t => t._cbBig).length, lv: sq.length > 0 && sq.every(f => f.level === LEVEL_CAP), cap: LEVEL_CAP, bothWays: null };
            awardKillXp(a); o.paid = a._xpGiven === true && a._xpMattered === false && killXpShows(a) === false; o.xpWent = sq.some((f, i) => f.xp > xp0[i]);   /* (the death sweep's paying, js/game.js: the kill still pays, and the text stays back) */
            /* one of the squad a level under the cap: the next kill's text rises (asked before the death sweep pays it: who would take it; and after: what the paying found) */
            sq[1].level = LEVEL_CAP - 1; sq[1].xp = xpForLevel(LEVEL_CAP - 1); _applyFollowerLevel(sq[1], true); b.lastAttacker = followers[0]; const before = killXpShows(b); b.health = 0; b.dead = true; awardKillXp(b); const after = killXpShows(b); __ticks(3);
            o.bothWays = [before, after, b._xpMattered === true, floatingTexts.filter(t => t._cbBig).length]; cardBattleEnd(); return o; })()`);
        same(r.lv, true, 'the squad at the cap'); same(r.shows, false, 'nothing to say'); same(r.big, 0, 'no +N XP rose'); same(r.paid, true, 'the kill was still paid, and the text still kept back after the paying'); same(r.xpWent, true, 'the XP still went to them (kept past the cap, as the level system has it)');
        same(JSON.stringify(r.bothWays), '[true,true,true,1]', 'one under the cap: shows before and after the paying; one text rose');
    });

    group('THE CARDS AUDITED (§2.58; the owner: "Do an audit of all the different cards and try to make them more attuned to the new card combat system")');
    check('none of yours left to play a round (all charging): the enemies\' turn comes at once, and the charge fires when it is done (the battle waited for ever)', () => {
        const r = J(`(function(){ const A = __shaped('voidstar', [[4, 0], [5, 1]]); if (!A) return null; CARD_BATTLE.byClass = true; const f = A.f; const played = cardBattlePlay(f, 'move', 'maelstrom', { x: A.P[0] + 4, y: A.P[1], tile: true });
            const o = { played, say: _cb.say && _cb.say.text, charging: _cb.charge.has(f), turn: _cb.turn && _cb.turn.who, seen: [] }; let last = '';
            for (let i = 0; i < 3000 && _cb.charge.has(f); i++) { const T = _cb.turn, k = (T ? T.who : '-') + _cb.round; if (k !== last) { o.seen.push(k); last = k; } __live(1); }
            o.fired = !_cb.charge.has(f) && !!elementEffects.find(e => e.type === 'maelstrom'); o.round = _cb.round; CARD_BATTLE.byClass = false; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.charging, r.fired]), '[true,true]', 'charging, then fired (' + JSON.stringify(r) + ')'); ok(r.round >= 3, 'the rounds went on (it stood on round 2 for ever): ' + r.seen.join(' '));
    });
    check('an Ultimate\'s splash stays in the battle: a creature outside it, in its reach, is neither hurt nor slowed (the Rimestar\'s WHITEOUT; the Ember Hood\'s rain of rocks)', () => {
        const r = J(`(function(){ const one = form => { const A = __shaped(form, [[1, 0], [2, 1]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100;
                const out = __ant(A.P[0] + 1, A.P[1] - 1); out.x = A.P[0] + 1; out.y = A.P[1] - 1; out.health = out.maxHealth = 9999; const inB = A.foes[0], h0 = inB.health;
                const hits = []; const ad = applyDamage; applyDamage = function (t, amt, src) { const h = t && t.health, r = ad.apply(this, arguments); if (t === out && t.health < h) hits.push(src && src.isFollower ? 'F' : src && src.by ? 'by' : 'world'); return r; };   /* (blows that landed on it; a shot of the world's is the world's) */
                try { cardBattlePlay(f, 'ult', null, null); for (let i = 0; i < 400; i++) __live(1); } finally { applyDamage = ad; }
                return { mine: hits.filter(h => h !== 'world').length, slowed: (out.slowed || 0) > 0, burning: (out.burning || 0) > 0, inB: +(h0 - inB.health).toFixed(1) }; };
            return { rime: one('rimestar'), ember: one('embercowl') }; })()`);
        for (const k of ['rime', 'ember']) { const o = r[k]; ok(o, 'no room (' + k + ')'); same(JSON.stringify([o.mine, o.slowed, o.burning]), '[0,false,false]', k + ': the one outside the battle (blows of yours on it, slowed, burning)'); }
        ok(r.rime.inB > 0 || r.ember.inB > 0, 'the battle\'s creature was not hurt by either: ' + JSON.stringify(r));
    });
    check('a shot of the world\'s (as a turret\'s was, till the turrets went, 2026-12-11) strikes no fighter of a battle in its way; one outside the battle it does', () => {
        const r = J(`(function(){ const A = __shaped(null, [[2, 0]]); if (!A) return null; const a = A.foes[0], out = __ant(A.P[0] + 4, A.P[1]); out.x = A.P[0] + 4; out.y = A.P[1]; out.health = out.maxHealth = 9999;
                const src = { x: A.P[0] + 1, y: A.P[1], element: 'electric' }, h = [a.health, out.health]; spawnFollowerProjectile(src, out, '#7ff2ff', 8, 5, null, null);
                for (let i = 0; i < 60; i++) __live(1); return { battle: +(h[0] - a.health).toFixed(1), outside: +(h[1] - out.health).toFixed(1) }; })()`);
        ok(r, 'no room'); same(r.battle, 0, 'the battle\'s creature in its way hurt'); ok(r.outside > 0, 'the one outside the battle it was aimed at not hurt');
    });
    check('an Ultimate that cannot go off where its card is dropped is not played: its turn and its card still its own, its charge kept, the banner saying why (no enemy in its squares; an enemy out of its reach)', () => {
        const r = J(`(function(){ const one = (form, offs) => { const A = __shaped(form, offs); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const played = cardBattlePlay(f, 'ult', null, A.foes[0]);
                const o = { played, turn: _cb.turn && _cb.turn.who, mine: _cbCurrent() === f, acted: _cb.acted.has(f), charge: f.ultimateCharge, say: _cb.say && _cb.say.text }; for (let i = 0; i < 60; i++) __live(1); o.still = !!_cb.turn && _cb.turn.who === 'you' && _cbCurrent() === f; return o; };
            return { slam: one('hammerslug', [[5, 0]]), eat: one('sundew', [[4, 0]]) }; })()`);
        for (const [k, why] of [['slam', /NO ENEMY IN ITS HEXES/], ['eat', /OUT OF ITS REACH/]]) { const o = r[k]; ok(o, 'no room (' + k + ')'); same(JSON.stringify([o.played, o.turn, o.mine, o.acted, o.charge, o.still]), '[false,"you",true,false,100,true]', k + ': not played (played, turn, its turn, acted, charge, still its turn after)'); ok(why.test(o.say || ''), k + ': the banner: ' + o.say); }
    });
    check('every card speaks the battle\'s words, an Ultimate\'s too (js/cardults.js): its squares and its effects in turns, no seconds, short enough for the card\'s four lines; an Ultimate without the real time\'s "tap"; none without words', () => {
        const r = J(`(function(){ const bad = [], seen = []; for (const k of Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy)) { __fresh(1); const f = followers[0]; f.evolved = k; f.element = EVOLUTIONS[k].element; f.role = EVOLUTIONS[k].role; f._moltAt = -9999; energyFill(f); f.ultimateCharge = 100;
                const cs = cardBattleCards(f); for (const c of cs) { const t = String(c.fx || ''); if (!t.trim()) bad.push(k + ' ' + c.kind + ' empty'); if (c.kind === 'ult' && /tap ULTIMATE/.test(t)) bad.push(k + ' ult tap'); if (/\\d(\\.\\d+)? ?s\\b|second/.test(t)) bad.push(k + ' ' + (c.id || c.kind) + ': ' + t);
                    if (c.kind !== 'block' && c.kind !== 'walk' && t.length > (cs.length - (cs.some(x => x.kind === 'block') ? 1 : 0) >= 5 ? 82 : 100)) bad.push(k + ' ' + (c.id || c.kind) + ' too long for its card (' + t.length + ' letters): ' + t); seen.push(c.kind + ':' + (c.id || '')); } }   /* (game.html .cb-fx: 4 lines; measured in a real browser, 82 letters fit a card of a follower with five, 100 one with four) */
                const say = (form, kind, id) => { __fresh(1); const f = followers[0]; f.evolved = form; f.element = EVOLUTIONS[form].element; f.role = EVOLUTIONS[form].role; f._moltAt = -9999; energyFill(f); return cardBattleCards(f).find(c => c.kind === kind && (!id || c.id === id)).fx; };
                return { bad, chomp: say('maw', 'move', 'chomp'), hex: say('embercowl', 'move', 'hexfire'), wob: say('jellyram', 'move', 'wobble_slam'), stun: _csTurns(MAW_STUN), base: say('thunderhead', 'basic') }; })()`);
        same(r.bad.join(' / '), '', 'cards not in the battle\'s words');
        same(r.chomp, '1 enemy + all by it · Each enemy hit: 60% of its basic hit. PULL 1 hex in.', 'CHOMP (a spread Secondary, SECONDARY-SPREAD-DRAFT.md; the words of CARD-READABILITY.md §9 step 5)'); same(r.hex, 'A hex and 6 round it · Each enemy hit: 60% of its basic hit. PUSH 1 hex out.', 'HEXFIRE');
        same(r.wob, 'The 6 hexes round it · Each enemy hit: 60% of its basic hit. PUSH 1 hex out.', 'WOBBLE SLAM'); same(r.base, 'Hits the whole chain. Each hit: 15% chance the enemy is STUNNED for 1 turn.', 'CHAIN LIGHTNING (15%: the battles\' chance, INSTINCT-BATTLES.md §9.23 item 10; past the pop-up card\'s 82 letters its effect alone, the hexes lit as it is dragged)');
    });

    check('the battle draws its own words where the 3D view puts the fight: a hit\'s number, a word and a kill\'s large +N XP all drawn, none throwing', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; a.stats.defense = 0; cardBattleChoose(a); __ticks(1);
            floatingTexts.length = 0; _cbNums.clear(); applyDamage(a, 7, followers[0]); floatingTexts.push({ world: true, x: a.x, y: a.y, text: 'MISS', color: '#fff', life: 40 });
            floatingTexts.push({ world: true, x: a.x, y: a.y, text: '+40 XP', color: '#ffe733', size: 30, life: 110, _cbBig: true });
            const drawn = [], sizes = {}, saved = ctx, V0 = VIEW3D.view, S0 = VIEW3D.showing; let err = '';
            const fake = { save(){}, restore(){}, setTransform(){}, strokeText(){}, fillText(s){ drawn.push(String(s)); sizes[String(s)] = parseInt((this.font.match(/(\\d+)px/) || [0, 0])[1], 10); }, beginPath(){}, moveTo(){}, lineTo(){}, closePath(){}, fill(){}, stroke(){}, arc(){}, createLinearGradient(){ return { addColorStop(){} }; } };
            VIEW3D.view = { screenNow: (x, y, h) => [x * 40, y * 30 - (h || 0)], top: () => 20 }; VIEW3D.showing = true; ctx = fake;
            Object.assign(fake, { translate(){}, scale(){}, transform(){}, drawImage(){}, measureText(s){ return { width: String(s).length * 7 }; }, fillRect(){}, strokeRect(){}, rotate(){} });
            const bvText = _bvText; _bvText = (s, font) => { drawn.push(String(s)); sizes[String(s)] = parseInt((String(font).match(/(\\d+)px/) || [0, 0])[1], 10); };   /* (the 2D battle's faces: build 2026-11-17kf) */
            try { for (let i = 0; i < 12; i++) cardBattleNumbers(); } catch (e) { err = String(e && e.message || e); } finally { ctx = saved; VIEW3D.view = V0; VIEW3D.showing = S0; _bvText = bvText; }
            return { err, num: drawn.indexOf('7') >= 0, word: drawn.indexOf('MISS') >= 0, big: drawn.indexOf('+40 XP') >= 0, bigger: sizes['+40 XP'] >= sizes['MISS'] && sizes['MISS'] > 11 }; })()`);
        same(r.err, '', 'it threw'); same(r.num, true, 'the hit\'s number'); same(r.word, true, 'the word'); same(r.big, true, 'the kill\'s experience'); same(r.bigger, true, 'large: MISS drawn larger than its written 11 points, and a kill\'s experience no smaller than it (build 2026-11-17cx: MISS is large too; before, the experience was to be more than twice a word)');
    });

    group('THE ULTIMATES IN A BATTLE (§2.64, §13; the owner, of the page that drew each one: "Approve")');
    const ULT = `const rel = (A, a) => { const s = _cb.slots.get(a); return s ? __rel({ x: s.x, y: s.y }, A.P).join() : (a._swallowedBy ? 'IN' : 'none'); }, act = () => { let n = 0; for (; n < 900 && _cb.turn && _cb.turn.who === 'act'; n++) __live(1); return n; },
        foesTurn = () => { for (let i = 0; i < 1200 && _cb.turn && _cb.turn.who === 'foe'; i++) __live(1); }, pass = () => { const f = _cbCurrent(); if (f) { _cb.acted.add(f); _cbAfterAct(frame); } else __live(2); foesTurn(); },
        fx = t => elementEffects.find(e => e.type === t), blows = (by, n) => { const ad = applyDamage; applyDamage = function (t, amt, src) { const h = t && t.health, r = ad.apply(this, arguments); if (t && t.health < h && (src === by || (src && src.by === by))) n.push(t); return r; }; return () => { applyDamage = ad; }; };`;   /* (pass: your squad's cards left unplayed, the enemies' turn had, yours again; blows: the hits of `by` that landed) */
    check('every evolved form\'s Ultimate has its shape and the place its card is dropped (34: the METAL line\'s three, docs/METAL-LINE.md §6; the ROCK line\'s three, on an enemy, docs/ROCK-LINE.md §8; the water line\'s since its stage 3, DUSTJAW\'s SINKHOLE, ADOBE\'s FORT and DUST FEELER\'s TUNNEL NETWORK since the ground line\'s): 12 on an enemy, 6 on a floor tile, 16 anywhere', () => {
        const r = J(`(function(){ const by = { foe: [], tile: [], any: [] }, bad = []; for (const k of Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy && !formUltPending(k))) { const d = cardShapeDef({ evolved: k }, 'ult'); if (!d || !d.ult) { bad.push(k); continue; } by[cardShapeAim(d)].push(k); }
            return { bad, foe: by.foe.sort().join(), tile: by.tile.sort().join(), any: by.any.sort().join() }; })()`);
        same(r.bad.join(), '', 'without a shape'); same(r.foe, 'amberlash,capstone,coralcrab,dustjaw,grindstone,hornshell,hovershell,hydrastone,shrub,staticorb,sundew,thermite', 'dropped on an enemy');
        same(r.tile, 'blightspider,deadweight,electroskink,embercowl,rotshard,voidstar', 'dropped on a floor tile'); same(r.any, 'acceleratorbug,adobe,divepod,dustfeeler,gooproxy,hammerslug,igloo,jellyram,maw,mimic,quillstone,rimestar,seeper,silverhood,thunderhead,tidestrider', 'dropped anywhere');
    });
    check('a field keeps its own length in turns and its full damage, a turn\'s worth at a time (THUNDERSTORM, 6 s: 3 turns, the 11 bolts it strikes out of a battle as 4, 4 and 3): 4 as it is played, its turn lasting those 2 s; 4 as the enemies\' turn begins, the enemies waiting; standing still through your turn; its last 3 as the next enemy turn begins; then gone', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('thunderhead', [[2, 0], [3, 1]]); if (!A) return null; const f = A.f, n = [], undo = blows(f, n); f.ultimateCharge = 100; let o;
            try { const played = cardBattlePlay(f, 'ult', null, null), e = fx('thunderstorm'), life0 = e && e.life, frames = act(); o = { played, life0, frames, ran1: life0 - e.life, n1: n.length, field: !!(_cb.turn && _cb.turn.who === 'foe' && _cb.turn.field), banner: cardUltBanner() };
                foesTurn(); o.life2 = e.life; o.n2 = n.length; o.round = _cb.round; o.you = _cb.turn && _cb.turn.who;
                for (let i = 0; i < 200; i++) __live(1); o.lifeHeld = e.life; o.nHeld = n.length;
                pass(); o.n3 = n.length; o.gone = elementEffects.indexOf(e) < 0; pass(); o.n4 = n.length; } finally { undo(); }
            /* (the same storm out of a battle, in real time: its bolts counted by their own damage) */
            __fresh(1); CARD_BATTLE.on = false; elementEffects.length = 0; const g = followers[0]; g.evolved = 'thunderhead'; g.element = EVOLUTIONS.thunderhead.element; g.role = EVOLUTIONS.thunderhead.role; g._moltAt = -9999; energyFill(g); g.health = g.maxHealth = 1e6; g.ultimateCharge = 100;
            const t = __ant(g.x + 2, g.y); t.health = t.maxHealth = 9999; let out = 0, bite = 0;
            /* (on a spot the target is in sight of: 2026-12-25, with the west pool's back laid on its wall, the room's middle cell moved a row and a palm stood between them) */
            if (!_evoSees(g.x, g.y, t)) for (const c of partyRoomCells(partyCrystalRoom())) { g.x = c[0] + 0.5; g.y = c[1] + 0.5; t.x = g.x + 2; t.y = g.y; if (facilityWalkable(t.x, t.y, _fp.F) && _evoSees(g.x, g.y, t)) break; } const ad = applyDamage; applyDamage = function (u, amt, src) { if (src === g && bite && amt === bite) out++; return ad.apply(this, arguments); };
            try { o.outFired = followerUltFire(g); const e2 = fx('thunderstorm'); bite = e2 ? e2.bite : 0; for (let i = 0; i < 400; i++) { t.x = g.x + 2; t.y = g.y; __live(1); } } finally { applyDamage = ad; CARD_BATTLE.on = true; }
            o.out = out; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.life0, r.n1]), '[true,360,4]', 'played: the storm\'s own length, its bolts in its turn'); ok(r.frames >= 120 && r.frames <= 121 && r.ran1 === r.frames, 'its turn lasted its 2 s, the storm running each frame of it: ' + r.frames + ' frames, ' + r.ran1 + ' of the storm');
        same(r.field, true, 'the enemies wait for its next turn\'s worth'); ok(/^THUNDERSTORM · 2 TURNS LEFT$/.test(r.banner), 'the banner: ' + r.banner);
        same(JSON.stringify([r.life2, r.n2, r.round, r.you]), '[120,8,2,"you"]', 'the enemies\' turn had: its time left, its bolts, the round after, yours'); same(JSON.stringify([r.lifeHeld, r.nHeld]), '[120,8]', 'through your turn (200 frames): its time left and its bolts, the same');
        same(JSON.stringify([r.n3, r.gone, r.n4]), '[11,true,11]', 'its third turn\'s worth (3: its own rule strikes none on its last frame), then gone, no more after'); same(JSON.stringify([r.outFired, r.out]), '[true,11]', 'out of a battle, in real time: the same 11 bolts');
    });
    check('an Ultimate\'s turn is its Ultimate alone: no everyday hit goes with it and the follower takes no step (QUILLSTORM: one on each of two lines takes one quill\'s worth, the same)', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('quillstone', [[2, 0], [0, 2]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const played = cardBattlePlay(f, 'ult', null, null), held = cardBattleHolds(f); act();
            return { played, held, hurt: A.foes.map(a => +(9999 - a.health).toFixed(2)), f: rel(A, f), at: +Math.hypot(f.x - A.P[0], f.y - A.P[1]).toFixed(2) }; })()`);
        ok(r, 'no room'); same(r.played && r.held, true, 'played, and holding still in its turn'); ok(r.hurt[0] > 0 && r.hurt[0] === r.hurt[1], 'each took one quill\'s worth: ' + r.hurt); same(JSON.stringify([r.f, r.at]), '["0,0",0]', 'where it stands');
    });
    check('dropped on a floor tile (EVENT HORIZON): the black hole on that tile, the enemies in it drawn in on the squares and crushed; a tile beyond its reach is refused', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('voidstar', [[3, 0], [5, 0]], [[4, 0], [2, 0]]); if (!A) return null; const f = A.f, P = A.P; f.ultimateCharge = 100;
            const far = cardShapeFor(f, 'ult', null, { x: P[0] + 7, y: P[1] }), played = cardBattlePlay(f, 'ult', null, { x: P[0] + 3, y: P[1], tile: true }); __live(4); const e = fx('eventhorizon'); const o = { far: far && far.why, played, at: e && [e.x - P[0], e.y - P[1]].join(), drawn: A.foes.map(a => rel(A, a)) }; act();
            o.hurt = A.foes.map(a => a.health < 9999); return o; })()`);
        ok(r, 'no room'); same(r.far, 'OUT OF ITS REACH', 'a tile 7 squares off'); same(JSON.stringify([r.played, r.at]), '[true,"3,0"]', 'played; the hole on the tile'); same(JSON.stringify(r.drawn), '["3,0","4,0"]', 'the one 2 squares off drawn a square in, next to the one on its middle'); same(JSON.stringify(r.hurt), '[true,true]', 'both crushed');
    });
    check('FAULTLINE is a line of squares (§2.61): played on an enemy, it goes under and along its line; the enemy on the line is spiked, one off it is not; it comes up on a new square at the line\'s end; its charge spent', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('thermite', [[2, 0], [1, 2]], [[1, 0], [3, 0], [4, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, A.foes[0]);
            const played = cardBattlePlay(f, 'ult', null, A.foes[0]), under = !!f._fault, spent = f.ultimateCharge < 100; act(); for (let i = 0; i < 20; i++) __live(1); const s = rel(A, f).split(',').map(Number);
            return { line: S.hit.map(c => [c[0] - A.P[0], c[1] - A.P[1]].join()).join(' '), mask: S.mask.length, played, under, spent, hurt: A.foes.map(a => a.health < 9999), f: s, up: !f._fault, aim: !!(typeof techAim !== 'undefined' && techAim) }; })()`);
        ok(r, 'no room'); ok(/^1,0 2,0 3,0 4,0/.test(r.line), 'its line: ' + r.line); same(JSON.stringify([r.mask, r.played, r.under, r.spent, r.aim]), '[1,true,true,true,false]', 'the enemies on it, played, under, its charge spent, no drawing opened');
        same(JSON.stringify(r.hurt), '[true,false]', 'the one on the line spiked, the one off it not'); ok(r.up && r.f[1] === 0 && r.f[0] >= 3, 'it came up on its line, past the enemy: ' + r.f);
    });
    check('CONTAMINATION NETWORK lays its own pods (§2.62): no pod laid before, three in a triangle round the tile, strands between; one on a strand\'s end is bitten, one inside the triangle is not; one that walks across a strand is bitten once a walk', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('blightspider', [[3, 0], [3, -2]], [[1, 1], [5, 1], [3, -1], [2, 0], [4, 0], [3, 1]]); if (!A) return null; const f = A.f, P = A.P; f.ultimateCharge = 100; if (typeof techPools !== 'undefined') techPools.length = 0;
            const played = cardBattlePlay(f, 'ult', null, { x: P[0] + 3, y: P[1], tile: true }), e = fx('toxicnet'); act(); const o = { played, pods: e && e.pods.map(c => [c[0] - P[0], c[1] - P[1]].join()).join(' '), segs: e && e.segs.length, turns: e && Math.ceil(e.life / 120), hurt: A.foes.map(a => a.health < 9999) };
            const a = A.foes[0], h = a.health, T = {}; cardUltStepOn(T, a, [P[0] + 3, P[1] + 1]); o.cross = +(h - a.health).toFixed(2) > 0; o.weak = (a.weakened || 0) > 0 || (a.poisoned || 0) > 0; const h2 = a.health; cardUltStepOn(T, a, [P[0] + 2, P[1] + 1]); o.twice = a.health < h2; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.pods, r.segs, r.turns]), '[true,"3,-2 1,1 5,1",3,4]', 'played with no pod laid; its pods; its strands; its turns left after the first'); same(JSON.stringify(r.hurt), '[false,true]', 'the one inside the triangle, the one on a strand\'s end');
        same(JSON.stringify([r.cross, r.twice]), '[true,false]', 'walked across a strand: bitten; a second strand square the same walk: not again');
    });
    check('ABSOLUTE ZERO holds as a status does (3 turns): the nearest three swallowed, out of the fight, their squares free; the battle goes on with every enemy held (no card to play, your squad waits, the rounds pass); after the third enemy turn they are let go on free squares', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('maw', [[1, 0], [2, 1], [1, -1]], [[0, 1], [0, -1], [2, 0], [-1, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const played = cardBattlePlay(f, 'ult', null, null);
            const o = { played, in: A.foes.map(a => rel(A, a)).join(' '), hit: A.foes.some(_cbFoeOk), round0: _cb.round, say: '' }; o.frames = act(); o.on = cardBattleActive(); o.held = A.foes.every(a => !!a._swallowedBy);
            for (let i = 0; i < 3000 && A.foes.some(a => a._swallowedBy); i++) { __live(1); if (_cb.say && /HELD/.test(_cb.say.text)) o.say = _cb.say.text; if (o.card === undefined && _cb.turn && _cb.turn.who === 'you' && A.foes.some(a => a._swallowedBy)) o.card = cardBattlePlay(f, 'basic', null, A.foes[0]); }
            const sq = A.foes.map(a => rel(A, a)); o.round = _cb.round; o.out = sq.join(' '); o.distinct = new Set(sq).size === 3 && sq.indexOf('none') < 0 && sq.indexOf('IN') < 0; o.free = A.foes.every(a => !a.untargetable && !(a.stunned > 0)); o.hurt = A.foes.some(a => a.health < 9999); o.still = cardBattleActive(); return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.in, r.hit, r.round0]), '[true,"IN IN IN",false,1]', 'swallowed as it is played: none on a square, none to strike'); ok(r.frames >= 60, 'its turn has its moment though nothing is left to strike: ' + r.frames + ' frames');
        same(JSON.stringify([r.on, r.held, r.card]), '[true,true,false]', 'its turn over: the battle still on, all three held, no card to play'); ok(/HELD/.test(r.say), 'the banner while they are held: ' + r.say);
        same(JSON.stringify([r.round, r.distinct, r.free, r.hurt, r.still]), '[4,true,true,false,true]', 'let go after the third enemy turn (the round after), each on a square of its own, free to act and be struck, unhurt, the battle on: ' + r.out);
    });
    check('CONSUME: the enemy it is dropped on swallowed for its turns, 5 bites (2, 2, 1) as the enemies\' turns end, none in its own turn; the Sundew holds still, playing no card, till it spits it out on a free square', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('sundew', [[1, 0], [4, 0]], [[1, 1], [0, 1], [2, 0]]); if (!A) return null; const f = A.f, prey = A.foes[0], n = [], undo = blows(f, n); f.ultimateCharge = 100; let o;
            try { const played = cardBattlePlay(f, 'ult', null, prey); o = { played, in: rel(A, prey), n0: 0, per: [] };
                for (let i = 0, r0 = _cb.round; i < 3000 && prey._swallowedBy; i++) { if (_cb.turn && _cb.turn.who === 'act') o.n0 = n.length; __live(1); if (_cb.round !== r0) { r0 = _cb.round; o.per.push(n.length); if (prey._swallowedBy) { o.cur = _cbCurrent() === f; o.card = cardBattlePlay(f, 'basic', null, A.foes[1]); } } }
                o.round = _cb.round; o.out = rel(A, prey); o.free = !prey.untargetable && !f._consume; __live(2); o.again = _cbCurrent() === f; } finally { undo(); }
            return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.in, r.n0]), '[true,"IN",0]', 'swallowed, no bite in its own turn'); same(JSON.stringify(r.per), '[2,4,5]', 'its bites as each enemy turn ends'); same(JSON.stringify([r.cur, r.card]), '[false,false]', 'while it digests: not its turn, its card refused');
        same(JSON.stringify([r.round, r.free, r.again]), '[4,true,true]', 'spat out after the third enemy turn, free; the Sundew\'s turn again'); ok(/^-?\d+,-?\d+$/.test(r.out), 'the prey on a square: ' + r.out);
    });
    check('shields, copies and walls count as the enemies\' turn ends: JELLY SHIELDS 5 turns; PROXY SWARM\'s three copies on free squares next to it, bursting after the third; REEF PILLAR\'s wall of three squares that nobody walks through, mending yours by it, 5 turns', () => {
        const r = J(`(function(){ ${ULT} const o = {};
            { const A = __shaped('jellyram', [[3, 0]]); if (!A) return null; const f = A.f, left = () => f.jellyShield && f.jellyShield.until > frame ? f.jellyShield._cbTurns : 0; f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, null); o.shield = [_cb.round, left()]; act(); o.shield.push(_cb.round, left());
              for (let i = 0; i < 3; i++) pass(); o.shield.push(_cb.round, left()); pass(); __live(3); o.shield.push(_cb.round, left()); }
            { const A = __shaped('gooproxy', [[3, 0]], [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]); if (!A) return null; const f = A.f, taken = new Set([..._cb.slots.values()].map(q => q.x + ',' + q.y)); f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, null);
              const sq = rotDecoys.map(d => [d.x - A.P[0], d.y - A.P[1]]); o.copies = sq.length; o.next = sq.every(c => Math.abs(Math.hypot(c[0], c[1]) - 1) < 1e-6);   /* (on one of the 6 hexes round it) */ o.apart = new Set(sq.map(c => c.join())).size === 3 && rotDecoys.every(d => !taken.has(d.x + ',' + d.y));
              act(); __live(40); o.swarm = [_cb.round, rotDecoys.length]; pass(); __live(40); o.swarm.push(_cb.round, rotDecoys.length); pass(); __live(40); o.swarm.push(_cb.round, rotDecoys.length); }
            { const A = __shaped('coralcrab', [[4, 0]], [[1, 0], [2, 0], [3, 0], [3, 1], [3, -1]]); if (!A) return null; const f = A.f, P = A.P; f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, A.foes[0]);
              o.wall = cardUltWalls().map(c => __rel({ x: c[0], y: c[1] }, P).join()).sort().join(' '); const G = _cbGrid(A.foes[0]); o.blocked = cardUltWalls().every(c => G.taken.has(cardHexKey(c[0], c[1]))); act(); o.reef = [_cb.round, cardUltWalls().length];
              _cb.slots.set(f, { x: P[0] + 2, y: P[1] }); f.x = P[0] + 2; f.y = P[1]; f.health = 5e5; pass(); o.mend = +((f.health - 5e5) / f.maxHealth).toFixed(3); pass(); pass(); o.reef.push(_cb.round, cardUltWalls().length); pass(); o.reef.push(_cb.round, cardUltWalls().length); }
            return o; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.shield), '[1,5,2,4,5,1,6,0]', 'the jelly shield, round by round and its turns left: 5 as it is put on, 4 after the first enemy turn, 1 after the fourth, gone after the fifth');
        same(JSON.stringify([r.copies, r.next, r.apart]), '[3,true,true]', 'the copies: three, each on a square next to it, apart and on no taken square'); same(JSON.stringify(r.swarm), '[2,3,3,3,4,0]', 'round by round: standing after the first and the second enemy turn, burst after the third');
        same(JSON.stringify([r.wall, r.blocked, r.mend]), '["2,-1 2,1 3,0",true,0.08]', 'the wall: its squares, closed to a walk, a turn\'s mending of one by it'); same(JSON.stringify(r.reef), '[2,3,5,3,6,0]', 'round by round: standing through its fourth enemy turn, gone after its fifth');
    });
    check('METEOR RAIN falls on squares round the tile it is dropped on, over 2 turns: some rocks as it is played, the rest as the enemy turn begins; its last rock down, the enemies wait for it no more', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('embercowl', [[3, 0], [4, 1]]); if (!A) return null; const f = A.f, P = A.P; f.ultimateCharge = 100; const played = cardBattlePlay(f, 'ult', null, { x: P[0] + 3, y: P[1], tile: true }), e = fx('meteorrain'); act();
            const o = { played, mid: e && [e.x - P[0], e.y - P[1]].join(), rocks: e && e.rocks.length, onSq: e && e.rocks.every(q => __onHex(q.x, q.y)), down1: e && e.rocks.filter(q => q.hit).length };
            _cb.acted.add(f); _cbAfterAct(frame); o.field = !!(_cb.turn && _cb.turn.field); foesTurn(); o.down2 = e.rocks.filter(q => q.hit).length; o.off = !e._cbUlt; pass(); o.field2 = cardUltLive(); return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.mid, r.onSq, r.field, r.off, r.field2]), '[true,"3,0",true,true,true,false]', 'played on the tile; each rock on a square; the enemies wait for its second turn\'s worth; then it is off the battle\'s clock');
        ok(r.rocks >= 8 && r.down1 >= 4 && r.down1 < r.rocks && r.down2 === r.rocks, 'its rocks: ' + r.down1 + ' of ' + r.rocks + ' in its turn, ' + r.down2 + ' by the end of the next turn\'s worth');
    });

    check('every Ultimate goes off in a battle and runs out, landing the kinds of hit js/damage.js DMG_ULT names for it (the evolve room shows them: the owner, 2026-12-20, "Mention what type of damage the ultimate does") (33: the water line\'s since its stage 3, DUSTJAW\'s, ADOBE\'s and DUST FEELER\'s since the ground line\'s; METAL\'s two, the bug\'s played in tests/metalmoves.js; a form with none yet left out): played, its charge spent, its turn over in time; what it leaves is on the battle\'s clock and gone when its turns are over; your turn comes again; its follower on a square of the room after; the battle on, nothing thrown', () => {
        const r = J(`(function(){ ${ULT} const out = {};
            /* (the kinds of hit it lands on the enemies, by its follower: js/damage.js DMG_ULT is held to them; a source-less tick, BURNING's, is a status; put back after) */
            const _da = dmgApply, _ad = applyDamage; dmgApply = function (t, a, s, e, h) { const W = globalThis.__ultT; if (W && h && s === W.f && W.foes.indexOf(t) >= 0) W.T.add(h.type || (s.isFollower && h.which ? dmgFormType(s, h.which) : 'none')); return _da.apply(this, arguments); };
            applyDamage = function (t, a, s, e, r, fx, h) { const W = globalThis.__ultT; if (W && !h && s === W.f && W.foes.indexOf(t) >= 0) W.T.add('plain'); return _ad.apply(this, arguments); };
            try { for (const k of Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy && !formUltPending(k))) {
                const A = __shaped(k, [[2, 0], [3, 1], [3, -1]], [[1, 0], [1, 1], [1, -1], [2, -2], [0, 1], [4, 1], [0, -1], [-1, 0]]); if (!A) { out[k] = { err: 'no room' }; continue; }
                const f = A.f, P = A.P, aimK = cardShapeAim(cardShapeDef(f, 'ult')), aim = aimK === 'foe' ? A.foes[0] : aimK === 'tile' ? { x: P[0] + 2, y: P[1], tile: true } : null, h0 = A.foes.map(a => a.health); f.ultimateCharge = 100;
                const o = out[k] = { played: false, frames: 0, spent: false, loose: '', clear: 0, err: '' }; globalThis.__ultT = { f, foes: A.foes, T: new Set() }; const T = globalThis.__ultT.T;
                try { o.played = cardBattlePlay(f, 'ult', null, aim); if (!o.played) { o.err = 'not played: ' + (_cb.say && _cb.say.text); continue; }
                    o.frames = act(); o.spent = f.ultimateCharge < 100; o.soaked = A.foes.some(a => a.soaked > 0); o.walled = typeof techSecondWalls === 'function' && techSecondWalls().length > 0; o.net = typeof _gm !== 'undefined' && !!_gm.net;
                    o.loose = elementEffects.filter(e => _CU_LAST[e.type] && e.life > 0 && !e._cbUlt && e.type !== 'meteorrain').map(e => e.type).join();   /* (what it left that lasts, not on the battle's clock) */
                    const left = () => elementEffects.some(e => e._cbUlt && e.life > 0) || _cbSquad().some(m => m.jellyShield && m.jellyShield._cbTurns > 0) || cardUltWalls().length > 0 || rotDecoys.length > 0 || A.foes.some(a => a._swallowedBy) || (typeof techSecondWalls === 'function' && techSecondWalls().length > 0) || (typeof _gm !== 'undefined' && !!_gm.net);   /* (a wall of the Technicians' kind: ADOBE's FORT; DUST FEELER's TUNNEL NETWORK: js/groundmoves.js) */
                    for (let n = 0; n < 12 && left() && cardBattleActive(); n++) { pass(); __live(40); } o.clear = left() ? -1 : _cb.round; foesTurn(); o.back = !!_cb.turn && _cb.turn.who === 'you';
                } catch (e) { o.err = String(e && e.message || e); }
                globalThis.__ultT = null; o.types = Array.from(T).sort().join(); o.table = (dmgUltTypes(k) || ['(none in the table)']).slice().sort().join();
                const q = _cb.slots.get(f); o.on = cardBattleActive(); o.sq = !!q && __onHex(q.x, q.y) && !!_cb.lay && facilityRoomIdAt(q.x, q.y) === _cb.lay.room; o.did = A.foes.some((a, i) => a.health < h0[i]) || k === 'jellyram' || k === 'gooproxy' || k === 'coralcrab' || k === 'maw' || ((k === 'tidestrider' || k === 'divepod') && o.soaked) || (k === 'adobe' && o.walled) || (k === 'dustfeeler' && o.net);   /* (RAIN STORM and BUBBLE FLOOD hurt no one: they soak; ADOBE's FORT hurts no one: a wall across the field) */
            } } finally { dmgApply = _da; applyDamage = _ad; globalThis.__ultT = null; }
            return out; })()`);
        const bad = [], CLEAR = { tidestrider: 4, divepod: 3, thunderhead: 3, rimestar: 3, igloo: 3, mimic: 4, voidstar: 3, rotshard: 3, shrub: 3, electroskink: 3, blightspider: 5, embercowl: 2, maw: 4, sundew: 4, jellyram: 6, gooproxy: 4, coralcrab: 6, adobe: 4, dustfeeler: 4 };   // (the round by which what it left is gone: a field of n turns has its last turn's worth as round n's enemy turn begins; a hold, a shield, a copy or a wall of n turns goes as its nth enemy turn ends, round n + 1)
        same(/NO FRIEND TO LAUNCH/.test(JSON.stringify(r.acceleratorbug || '')), true, 'LAUNCH THE TEAM with nobody by it: refused by name (with a friend: tests/metalmoves.js)'); delete r.acceleratorbug;
        same(Object.keys(r).length, 33, 'the forms');
        for (const k in r) { const o = r[k]; if (o.err) { bad.push(k + ': ' + o.err); continue; }
            if (!o.played || !o.spent) bad.push(k + ' not played or its charge kept'); if (!(o.frames > 0 && o.frames < 300)) bad.push(k + ' its turn: ' + o.frames + ' frames'); if (o.loose) bad.push(k + ' left off the clock: ' + o.loose);
            if (CLEAR[k] ? o.clear !== CLEAR[k] : !(o.clear > 0)) bad.push(k + ' gone by round ' + o.clear + (CLEAR[k] ? ', not ' + CLEAR[k] : '')); if (!o.back) bad.push(k + ' your turn did not come again'); if (!o.on) bad.push(k + ' ended the battle'); if (!o.sq) bad.push(k + ' its follower off the squares'); if (!o.did) bad.push(k + ' touched no enemy'); if (o.types !== o.table) bad.push(k + ' landed [' + o.types + '], js/damage.js DMG_ULT says [' + o.table + ']'); }
        same(bad.join(' / '), '', 'the Ultimates that did not');
    });
    check('wired: the page loads js/cardults.js after the shapes, with its boot check; an effect asks the battle\'s clock before its step; the battle asks the Ultimates at its turns', () => {
        const h = rd('game.html'), e = rd('js/elements.js'), c = rd('js/cardbattle.js'), sh = rd('js/cardshapes.js');
        ok(/<script src="js\/cardshapes\.js\?v=[^"]+"><\/script>\s*<script src="js\/cardults\.js\?v=[^"]+"><\/script>/.test(h) && /"js\/cardults\.js": "CARD_ULTS"/.test(h), 'the page');
        ok(/function elementEffectStep\(e\) \{\s*if \(typeof cardUltGate === "function" && cardUltGate\(e\)\) return true;/.test(e) && /elementEffects\.filter\(elementEffectStepSided\)/.test(e) && /function elementEffectStepSided\(e\) \{[^\n]*sideActOn\(by, elementEffectStep, e\) : elementEffectStep\(e\); \}/.test(e) && /cardUltPoint\(actor\)/.test(e), 'the effects\' step');
        ok(/cardUltFire\(f, S, T\)/.test(c) && /cardUltDone\(T, el\)/.test(c) && /cardUltWindow\(\)\) \{ _cb\.turn\.field = _cbF\(\)/.test(c) && /cardUltTurnEnd\(\);/.test(c) && /cardUltWalls\(\)\) taken\.add/.test(c) && /cardUltStepOn\(/.test(c) && (c.match(/cardUltEnd\(\)/g) || []).length === 2, 'the battle\'s turns');
        ok(/cardUltDef\(f\)/.test(sh) && /cardUltShape\(/.test(sh) && /cardUltFace\(f\)/.test(sh) && /cardUltNow\(\)/.test(sh), 'the shapes');
    });

    check('a field\'s squares stay lit, faintly, while it lasts (the owner, 2026-11-20: "you can have the tiles faint right now"): a field on a tile keeps its card\'s squares; one that moves with its follower is laid again where it is; gone with the field; drawn under the reticles', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('voidstar', [[3, 0]], [[2, 0]]); if (!A) return null; const f = A.f, P = A.P; f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, { x: P[0] + 3, y: P[1], tile: true }); __live(3); const e = fx('eventhorizon'), sq = cardUltSquares(e), S = _cb.turn.shape;
            const o = { n: sq && sq.length, same: sq === S.hit, has: !!sq && sq.some(c => c[0] === P[0] + 3 && c[1] === P[1]) };
            const B = __shaped('thunderhead', [[2, 0]]); B.f.ultimateCharge = 100; cardBattlePlay(B.f, 'ult', null, null); __live(3); const t = fx('thunderstorm'), s1 = cardUltSquares(t).length, k1 = t._cbSqK; t.x += 1; const s2 = cardUltSquares(t); o.moved = [s1 > 20, k1 !== t._cbSqK, s2.every(c => Math.hypot(c[0] - cardHex(t.x, t.y)[0], c[1] - cardHex(t.x, t.y)[1]) <= t.radius + 0.01)]; return o; })()`);
        ok(r && r.n > 10 && r.same && r.has, 'the black hole\'s squares are its card\'s: ' + JSON.stringify(r)); same(JSON.stringify(r.moved), '[true,true,true]', 'the storm\'s, laid again when it moved');
        ok(/cardUltDraw\(V\);[^\n]*\n(\s*if \(typeof techSecondDraw[^\n]*\n)?\s*if \(typeof cardShapeDraw/.test(rd('js/cardbattle.js')) && /e\._cbUlt !== "win" \|\| !\(e\.life > 0\) \|\| !cardUltShown\(e\)\) continue; if \(_CU_OWN_LOOK\[e\.type\] && typeof view3dOwnsFx === "function" && view3dOwnsFx\(e\)\) continue;[^\n]*\n\s*const sq = cardUltSquares\(e\)/.test(rd('js/cardults.js')), 'drawn by the battle, only while the field lives');
    });
    check('a field whose own look fills its squares is not washed over with the faint ones while the 3D view draws that field itself (EVENT HORIZON: the owner, 2026-11-23, of its shroud of cloud, which the faint squares, painted over the picture, turned into a flat stain); where the view does not draw it, and for every other field, the faint squares as before', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('voidstar', [[3, 0]], [[2, 0]]); if (!A) return null; const f = A.f, P = A.P; f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, { x: P[0] + 3, y: P[1], tile: true }); __live(3); const e = fx('eventhorizon');
            const keepO = view3dOwnsFx, keepC = ctx; let fills = 0; const V = { screenNow: (x, y) => [x * 10, y * 10] }, o = { shown: cardUltShown(e), own: Object.keys(_CU_OWN_LOOK).join() };
            ctx = { save() {}, restore() {}, setTransform() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() { fills++; }, stroke() {} };
            try { view3dOwnsFx = () => false; fills = 0; cardUltDraw(V); o.plain = fills; view3dOwnsFx = x => x === e; fills = 0; cardUltDraw(V); o.owned = fills; e.type = 'thunderstorm'; fills = 0; cardUltDraw(V); o.other = fills; e.type = 'eventhorizon'; }
            finally { view3dOwnsFx = keepO; ctx = keepC; } return o; })()`);
        ok(r && r.shown, 'the field is not shown in its caster\'s turn: ' + JSON.stringify(r)); same(r.own, 'eventhorizon', 'the fields with a look of their own'); ok(r.plain > 10, 'where the view does not draw it, its faint squares: ' + r.plain);
        same(r.owned, 0, 'faint squares painted over its own look'); same(r.other, r.plain, 'another field\'s faint squares, though the view draws it');
    });

    check('the fields in 3D, begun (the owner, 2026-11-20: "the full animation"; "Start with the Ultimates\' lasting fields"): the battle hands the view its live fields, none out of a battle; the view draws them while the battle\'s camera is up (view3d/fields.js: all ten that last; every one the battle\'s clock keeps has its 3D field)', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('thunderhead', [[2, 0]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, null); __live(3); const on = cardUltFields().map(e => e.type).join(); cardBattleReset(); _cb.phase = 'off'; return { on, off: cardUltFields().length }; })()`);
        same(JSON.stringify(r), '{"on":"thunderstorm","off":0}', 'the fields handed over');
        const f = rd('view3d/fields.js'), v = rd('view3d/gameview.js');
        ok(/FIELDS\.step\(battling\(\) \? GM\.battleFields : null, f0, GM\.meteor\)/.test(v) && /cardUltFields\(\)/.test(rd('view3d/gamemap.js')) && /'view3d\/fields\.js',[^\]]*'view3d\/gameview\.js'/.test(rd('tools/view3d.js')), 'wired into the view and its build');
        for (const k of ['ring', 'impact', 'quill', 'wavemaker', 'hoverdrift', 'faultSpike']) ok(new RegExp('\\n    ' + k + '\\((e|p)\\) \\{').test(f), k + ' has its 3D burst');
        const b = J(`(function(){ ${ULT} const o = {}, kinds = () => [...new Set(cardUltFields().map(x => x.type || x.kind))].sort().join();
            { const A = __shaped('quillstone', [[2, 0], [0, 2]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, null); __live(2); o.quills = kinds(); }
            { const A = __shaped('hammerslug', [[1, 0]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, null); __live(2); o.slam = kinds(); act(); foesTurn(); o.after = cardUltFields().length; }
            { const A = __shaped('hornshell', [[3, 0]], [[1, 0], [2, 0]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, A.foes[0]); __live(4); o.wave = kinds(); }
            { const A = __shaped('hovershell', [[2, 0]], [[1, 0], [3, 0], [2, 1], [2, -1]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, A.foes[0]); __live(6); o.drift = /hoverdrift/.test(kinds()); }
            { const A = __shaped('thermite', [[2, 0]], [[1, 0], [3, 0], [4, 0]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, A.foes[0]); let sp = false; for (let i = 0; i < 80 && !sp; i++) { __live(1); sp = /faultSpike/.test(kinds()); } o.fault = sp; }
            return o; })()`);
        same(JSON.stringify(b), '{"quills":"quill,ring","slam":"impact,ring","after":0,"wave":"wavemaker","drift":true,"fault":true}', 'the Ultimates over in their own turn hand their bursts to the view as they are cast, nothing after');
        for (const k of ['abszero', 'consume', 'jellyshield', 'gooproxy', 'reef']) ok(new RegExp('\\n    ' + k + '\\((e|O)\\) \\{').test(f), k + ' has its 3D thing');
        const h = J(`(function(){ ${ULT} const o = {}; { const A = __shaped('coralcrab', [[4, 0]], [[1, 0], [2, 0], [3, 0], [3, 1], [3, -1]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, A.foes[0]); act(); foesTurn(); _cb.acted.add(A.f); o.wall = cardUltFields().filter(x => x.parts).length; }
            { const A = __shaped('gooproxy', [[3, 0]], [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, null); act(); foesTurn(); _cb.acted.add(A.f); o.copies = cardUltFields().filter(x => x.type === 'gooproxy').length; }
            { const A = __shaped('jellyram', [[3, 0]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, null); __live(2); o.shieldCast = cardUltFields().filter(x => x.type === 'jellyshield').length; act(); foesTurn(); o.shieldTurn = cardUltFields().length; _cb.acted.add(A.f); o.shieldOff = cardUltFields().length; }
            { const A = __shaped('sundew', [[1, 0], [4, 0]], [[1, 1], [0, 1], [2, 0]]); A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, A.foes[0]); __live(2); const e = fx('consume'); o.gulp = [cardUltShown(e)]; _cb.turn = { who: 'you', t0: frame }; o.gulp.push(cardUltShown(e)); _cb.turn = { who: 'foe', a: A.foes[1], t0: frame, queue: [] }; o.gulp.push(cardUltShown(e)); }
            return o; })()`);
        same(JSON.stringify(h), '{"wall":1,"copies":3,"shieldCast":1,"shieldTurn":1,"shieldOff":0,"gulp":[true,true,false]}', 'the wall and the copies always there; a shield in its caster\'s turn; the Sundew\'s hold through your round, not an enemy\'s turn');
        same(J(`Object.keys(_CU_LAST).filter(k => _CU_LAST[k] === 'win').sort().join()`), 'bubbleflood,circuit,eventhorizon,icerink,meteorrain,rainstorm,shardvortex,thicket,thunderstorm,toxicnet,toxicpuddle,whiteout', 'the fields that last');
        for (const k of ['thunderstorm', 'eventhorizon', 'toxicpuddle', 'whiteout', 'icerink', 'shardvortex', 'thicket', 'circuit', 'toxicnet', 'meteorrain', 'rainstorm', 'bubbleflood']) ok(new RegExp('\\n    ' + k + '\\(e\\) \\{').test(f), k + ' has its 3D field');
    });

    check('a field is seen only in its caster\'s turn (the owner, 2026-11-20: "The battlefield should be clear, unless it\'s the creature who casts the ultimate\'s turn"): as it is cast; while its turn\'s worth strikes; not while an enemy acts nor in another follower\'s turn; again when your round comes to its caster', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('thunderhead', [[2, 0]]); const f = A.f; f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, null); __live(3); const e = fx('thunderstorm'), o = { cast: cardUltShown(e) && cardUltFields().length === 1 };
            act(); o.strikes = !!_cb.turn.field && cardUltShown(e); const T = _cb.turn; _cb.turn = { who: 'foe', a: A.foes[0], t0: frame, queue: [] }; o.foe = cardUltShown(e) || cardUltFields().length > 0;
            const other = { health: 1 }; _cb.turn = { who: 'act', f: other, t0: frame }; o.other = cardUltShown(e); _cb.turn = { who: 'you', t0: frame }; _cb.acted.clear(); o.yours = _cbCurrent() === f && cardUltShown(e); _cb.acted.add(f); o.done = cardUltShown(e); _cb.turn = T; return o; })()`);
        same(JSON.stringify(r), '{"cast":true,"strikes":true,"foe":false,"other":false,"yours":true,"done":false}', 'when it is seen');
    });

    group('PUSHES AND PULLS ON THE SQUARES (§2.63; the owner, of three offered: "Its own distance")');
    const REL = `const rel = (A, a) => __rel(a, A.P).join(), act = () => { for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); };`;
    check('BASH pushes its target its 1 tile: 1 square straight back, and that is its square (it eases there and stays); to the side as well as straight on', () => {
        const r = J(`(function(){ ${REL} const A = __shaped(null, [[1, 0]], [[2, 0]]); if (!A) return null; const a = A.foes[0], played = cardBattlePlay(A.f, 'move', 'bash', a); __live(1); const sq = rel(A, a); act(); for (let i = 0; i < 40; i++) __live(1);
            const s = _cbSq(a), o = { played, sq, after: rel(A, a), off: +Math.hypot(a.x - s[0], a.y - s[1]).toFixed(2), kb: (a.kbVX || 0) + (a.kbVY || 0) };
            const B = __shaped(null, [[0, 1]], [[1, 2], [0, 2], [1, 1]]); if (!B) return o; cardBattlePlay(B.f, 'move', 'bash', B.foes[0]); __live(1); o.diag = rel(B, B.foes[0]); return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.sq, r.after, r.kb]), '[true,"2,0","2,0",0]', 'played, its square a frame after, its square after the turn, no knock of the game\'s own'); ok(r.off < 0.1, 'not on its new square: ' + r.off + ' off'); same(r.diag, '1,2', 'one to the side: its square (a hex straight back along its line, of the 6)');
    });
    check('each push its own distance, a part of a tile counting whole: STAKE RING (1.5 tiles) 2 squares, GRAVITY SLAM (half a tile) 1, BRIAR SWEEP (1) 1', () => {
        const r = J(`(function(){ ${REL} const one = (form, id, free) => { const A = __shaped(form, [[1, 0]], free); if (!A) return null; cardBattlePlay(A.f, 'move', id, null); __live(1); return rel(A, A.foes[0]); };
            return { stake: one('coralcrab', 'stake_ring', [[2, 0], [3, 0], [4, 0]]), slam: one('mimic', 'gravity_slam', [[2, 0], [3, 0]]), briar: one('shrub', 'briar_sweep', [[2, 0], [3, 0]]), n: [STAKE_PUSH, MIMIC_PUSH, BRIAR_PUSH] }; })()`);
        same(JSON.stringify([r.stake, r.slam, r.briar]), '["3,0","2,0","2,0"]', 'STAKE RING, GRAVITY SLAM, BRIAR SWEEP (their tiles: ' + r.n + ')');
    });
    check('those pushed in one go move together (two in a line, neither stopped by the other); a push stops at a taken square (the one behind it not pushed)', () => {
        const r = J(`(function(){ ${REL} const A = __shaped('shrub', [[1, 0], [2, 0], [-2, 0], [-3, 0]], [[3, 0], [-1, 0]]); if (!A) return null; cardBattlePlay(A.f, 'move', 'briar_sweep', null); __live(1); return A.foes.map(a => rel(A, a)); })()`);
        ok(r, 'no room'); same(JSON.stringify(r), '["2,0","3,0","-2,0","-3,0"]', 'the two in a line a square on each; the one with a creature behind it (out of the sweep\'s reach) where it was');
    });
    check('a push stops at a wall (one with no floor behind it stays, and is still pushed the other way); a boss is not moved; a pull goes no further than the square it is drawn to', () => {
        const r = J(`(function(){ ${REL} const A = __shaped(null, [[2, 0]]); if (!A) return null; const a = A.foes[0], room = new Set(cardHexRoom().cells.map(c => c.join())), taken = new Set([..._cb.slots.values()].map(q => q.x + ',' + q.y));
            const c = cardHexRoom().cells.find(c => !room.has((c[0] + 1) + ',' + c[1]) && room.has((c[0] - 1) + ',' + c[1]) && room.has((c[0] - 2) + ',' + c[1]) && room.has((c[0] - 3) + ',' + c[1]) && [0, -1, -2, -3].every(d => !taken.has((c[0] + d) + ',' + c[1])) && _cbHexEdgeOk(c[0], c[1], c[0] - 1, c[1]) && _cbHexEdgeOk(c[0] - 1, c[1], c[0] - 2, c[1]) && _cbHexEdgeOk(c[0] - 2, c[1], c[0] - 3, c[1])); if (!c) return { none: true };
            const at = () => { const s = _cbSq(a); return [s[0] - c[0], s[1] - c[1]].join(); }; _cb.slots.set(a, { x: c[0], y: c[1] }); a.x = c[0]; a.y = c[1];
            const o = { wall: cardBattlePush(a, 1, 0, 2) }; __live(1); o.atWall = at(); cardBattlePush(a, -1, 0, 1); __live(1); o.back = at();
            a.isBoss = true; o.boss = cardBattlePush(a, -1, 0, 1); __live(1); o.atBoss = at(); a.isBoss = false;
            cardBattlePull(a, c[0] - 3, c[1], 9); __live(1); o.pulled = at(); return o; })()`);
        ok(r && !r.none, 'no square by a wall'); same(JSON.stringify([r.wall, r.atWall, r.back]), '[true,"0,0","-1,0"]', 'against the wall: taken by the battle, not moved; then a square the other way');
        same(JSON.stringify([r.boss, r.atBoss]), '[true,"-1,0"]', 'a boss: the battle\'s, and not moved'); same(r.pulled, '-3,0', 'a pull of 9 tiles to a square 2 away: on that square, no further');
    });
    check('JELLY BODY (PASSIVES, 2026-12-23): a Jelly Ram is not pushed and its attack is up; out of a battle a knock is the game\'s own', () => {
        const r = J(`(function(){ ${REL} const A = __shaped('jellyram', [[1, 0]], [[-1, 0], [-2, 0], [-3, 0]]); if (!A) return null; const f = A.f, took = applyKnockback(f, A.foes[0], 2 * KNOCK_PER_TILE); __live(1);
            const o = { took, sq: rel(A, f), kb: (f.kbVX || 0) + (f.kbVY || 0) }; __fresh(1); const g = followers[0], e = __ant(g.x + 1, g.y); o.out = applyKnockback(e, g, KNOCK_PER_TILE); o.outKb = +Math.hypot(e.kbVX || 0, e.kbVY || 0).toFixed(2); o.phase = cardBattlePhase(); return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.took, r.sq, r.kb]), '[true,"0,0",0]', 'the Jelly Ram held its hex (JELLY BODY)'); same(JSON.stringify([r.out, r.outKb, r.phase]), '[true,0.28,"off"]', 'out of a battle: the knock\'s own motion');
    });
    check('SETTLED WEIGHT (GOLEM\'s battle trait, the owner, 2026-12-25: "Pushes and pulls move a GOLEM 1 hex less, so a 1-hex push does nothing to it"): a GOLEM pushed 1 holds its hex, 2 moves 1, 3 moves 2; a pull of 9 to a hex 3 away moves it 2; a robot\'s GOLEM form the same; a Seeper (not a GOLEM) moved in full; a GOLEM\'s own step in full; the log says it', () => {
        const r = J(`(function(){ ${REL} const A = __shaped('quillstone', [[1, 0]], [[-1, 0], [-2, 0], [-3, 0], [2, 0], [3, 0]]); if (!A) return null; const f = A.f, a = A.foes[0], o = { sub: equipSubclassOf(f) };
            o.p1 = [cardBattlePush(f, -1, 0, 1), _cb.pushQ ? _cb.pushQ.length : 0].join(); __live(1); o.at1 = rel(A, f);
            cardBattlePush(f, -1, 0, 2); __live(1); o.at2 = rel(A, f); cardBattlePush(f, -1, 0, 3); __live(1); o.at3 = rel(A, f);
            cardBattlePull(f, A.P[0], A.P[1], 9); __live(1); o.pulled = rel(A, f);
            a.evolved = 'adobe'; o.foeSub = equipSubclassOf(a); cardBattlePush(a, 1, 0, 2); __live(1); o.foe = rel(A, a);
            f.evolved = 'seeper'; cardBattlePush(f, -1, 0, 1); __live(1); o.seeper = rel(A, f); f.evolved = 'quillstone';
            cardBattlePush(f, 1, 0, 1, null, true); __live(1); o.own = rel(A, f);
            o.log = cardBattleLog().filter(t => /SETTLED WEIGHT/.test(t)); return o; })()`);
        ok(r, 'no room'); same(r.sub, 'golem', 'the Quillstone a GOLEM');
        same(r.p1, 'true,0', 'pushed 1: the battle\'s (no knock of the game\'s own), nothing queued'); same(r.at1, '0,0', 'held its hex');
        same(r.at2 + ' ' + r.at3, '-1,0 -3,0', 'pushed 2: 1 hex; then pushed 3: 2 more'); same(r.pulled, '-1,0', 'a pull of 9 tiles to a hex 3 away: 2 hexes');
        same(r.foeSub + ' ' + r.foe, 'golem 2,0', 'a robot\'s GOLEM form pushed 2: 1 hex'); same(r.seeper, '-2,0', 'a Seeper pushed 1: 1 hex, in full'); same(r.own, '-1,0', 'a GOLEM\'s own step of 1: in full');
        ok(r.log.some(t => /SETTLED WEIGHT · NOT MOVED/.test(t)) && r.log.some(t => /SETTLED WEIGHT · MOVED 1 HEX LESS/.test(t)), 'the log: ' + r.log.join(' | '));
    });
    check('a biter thrown off a jelly shield in its own turn (JELLY SHIELDS: its 1 tile) ends its turn a square back, and that is its square from then on', () => {
        const r = J(`(function(){ ${REL} const A = __shaped('jellyram', [[1, 0]], [[2, 0], [3, 0], [0, -1]]); if (!A) return null; const f = A.f, a = A.foes[0]; f.jellyShield = { hp: 1e6, until: frame + 1e6, by: f };
            const h = f.health; const wq = __off(A.P, [0, -1]); cardBattlePlay(f, 'walk', null, { x: wq[0], y: wq[1], tile: true }); let bit = false, mine = 0;
            for (let i = 0; i < 1500; i++) { __live(1); const T = _cb.turn; if (T && T.who === 'foe' && T.a === a) bit = true; if (bit && T && T.who === 'you') { mine = i; break; } }
            for (let i = 0; i < 30; i++) __live(1); const s = _cbSq(a);
            return { bit, mine: mine > 0, hurt: h - f.health, sq: [s[0] - A.P[0], s[1] - (A.P[1])].join(), f: rel(A, f), off: +Math.hypot(a.x - s[0], a.y - s[1]).toFixed(2), knock: ULT_JELLY.knock, dist: +Math.hypot(s[0] - _cbSq(f)[0], s[1] - _cbSq(f)[1]).toFixed(2) }; })()`);
        ok(r, 'no room'); ok(r.bit && r.mine, 'the creature had no turn: ' + JSON.stringify(r)); same(r.hurt, 0, 'the shield did not take the bite');
        ok(r.off < 0.1, 'the biter is not on its square after its turn: ' + r.off + ' off (' + JSON.stringify(r) + ')');
        ok(r.dist > 1.5 && r.dist < 2.05, 'the biter did not end a square back from the one it bit (it bites from next to it): it at ' + r.sq + ', the Jelly Ram at ' + r.f);
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) STATIC VORTEX draws the enemies in it in as it opens, towards its gathering square and no further (not one immune to it), and again before its shock as the enemies\' turn begins', () => {
        const r = J(`(function(){ ${REL} const A = __shapedOld('thunderhead', [[2, 0], [5, 0], [3, -2]], [[3, 0], [3, 1], [4, 1], [4, 0], [2, 1], [5, 1], [3, -1]]); if (!A) return null; const f = A.f, P = A.P; A.foes[2].isBoss = true;   /* (immune to the pull: a boss; a beetle till the creatures went, 2026-12-11) */
            const played = cardBattlePlay(f, 'move', 'static_vortex', { x: P[0] + 3, y: P[1], tile: true }); __live(1); const e = elementEffects.find(e => e.type === 'staticVortex'), g = e && staticVortexGather(e);
            const o = { played, gather: g && __rel({ x: cardHex(g.x, g.y)[0], y: cardHex(g.x, g.y)[1] }, P).join(), open: A.foes.map(a => rel(A, a)) };
            _cb.slots.set(A.foes[0], { x: P[0] + 2, y: P[1] }); A.foes[0].x = P[0] + 2; A.foes[0].y = P[1]; const h = A.foes[0].health; cardShapeStays('foes'); __live(1); o.again = rel(A, A.foes[0]); o.shock = A.foes[0].health < h; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.gather]), '[true,"3,1"]', 'played; its gathering hex (its point a little down and along, on the hexes)'); same(JSON.stringify(r.open), '["3,1","4,1","3,-2"]', 'as it opens: one a square in (the gathering square taken by then), one onto the gathering square, the immune one where it was');
        same(JSON.stringify([r.again, r.shock]), '["3,0",true]', 'as the enemies\' turn begins: one that had got out drawn in again, and shocked');
    });
    group('THE WATER LINE IN A BATTLE (docs/WATER-LINE.md stage 3; the agent\'s readings of CARD-BATTLES.md, from the nearest moves\')');
    check('(THE OLD RULE, CARD_BATTLE.spread off) WHIRLPOOL (a ring round the Hydra Stone that stays, as STATIC VORTEX\'s area): as it opens the enemies in it are drawn in towards its square, a turn of its pull, onto the hexes next to it, and bitten; again as each of its 2 enemy turns begins; a boss is not moved; then it closes', () => {
        const r = J(`(function(){ ${REL} const A = __shapedOld('hydrastone', [[2, 0], [-2, 0], [0, -2]], [[1, 0], [-1, 0], [0, -1], [1, -1]]); if (!A) return null; const f = A.f; A.foes[2].isBoss = true; const h0 = A.foes.map(a => a.health);
            const played = cardBattlePlay(f, 'move', 'whirlpool', null); __live(1); const e = elementEffects.find(e => e.type === 'whirlpool'), o = { played, held: !!(e && e._cbHeld), turns: e && e._cbTurns, open: A.foes.map(a => rel(A, a)), bit: A.foes.map((a, i) => a.health < h0[i]) };
            act(); const h1 = A.foes[0].health; cardShapeStays('foes'); o.again = A.foes[0].health < h1; cardShapeStays('foes'); cardShapeStays('you'); __live(30); o.closed = !elementEffects.some(x => x.type === 'whirlpool' && x.life > 0); return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.played, r.held, r.turns]), '[true,true,2]', 'played, held for 2 enemy turns'); same(JSON.stringify(r.open), '["1,0","-1,0","0,-2"]', 'drawn in to the hexes next to it; the boss where it was');
        same(JSON.stringify(r.bit), '[true,true,true]', 'bitten as it opens (a boss too)'); same(r.again, true, 'bitten again as the enemies\' turn begins'); same(r.closed, true, 'it closes when its turns are over');
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) BOLT BARRAGE (its target, as VENOM BITE\'s card): its three bolts land on the enemy it is dropped on, none on the one beside it; PRESSURE JET pushes its target back 2 hexes (its own tiles as squares, §2.63)', () => {
        const r = J(`(function(){ ${REL} const o = {}; { const A = __shapedOld('tidestrider', [[3, 0], [3, 1]]); if (!A) return null; const f = A.f, n = [], ad = applyDamage; applyDamage = function (t, amt, src, el, rf, fx, hit) { if (src === f && hit && hit.type === 'elemental') n.push(t === A.foes[0] ? 0 : 1); return ad.apply(this, arguments); };
              try { o.bb = cardBattlePlay(f, 'move', 'bolt_barrage', A.foes[0]); for (let i = 0; i < 120; i++) __live(1); } finally { applyDamage = ad; } o.bolts = n.join(); }
            { const A = __shapedOld('divepod', [[2, 0]], [[3, 0], [4, 0], [5, 0]]); if (!A) return null; const f = A.f; o.pj = cardBattlePlay(f, 'move', 'pressure_jet', A.foes[0]); act(); __live(10); o.push = rel(A, A.foes[0]); }
            return o; })()`);
        ok(r, 'no room'); same(JSON.stringify([r.bb, r.bolts]), '[true,"0,0,0"]', 'three bolts on its target'); same(JSON.stringify([r.pj, r.push]), '[true,"4,0"]', 'pushed 2 hexes back');
    });
    check('SONAR PING in a battle: as your round begins, the Divepod pings the nearest enemy of the battle and marks it (round 1, then every 4th: its 8 s at 2 s a round); the mark counts by the turns, as VENOM BITE\'s', () => {
        const r = J(`(function(){ ${ULT} const A = __shaped('divepod', [[3, 0], [5, 0]]); if (!A) return null; const marks = [], m = () => A.foes.map(a => a._venomHits || 0).join('/'); marks.push(m());
            for (const a of A.foes) a._venomHits = 0; for (let k = 0; k < 4; k++) { pass(); marks.push(_cb.round + ':' + m()); } return { marks, under: _CB_UNTIL.take.indexOf('_venomUntil') >= 0 }; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.marks), JSON.stringify(['3/0', '2:0/0', '3:0/0', '4:0/0', '5:3/0']), 'marked on round 1 and round 5'); same(r.under, true, 'its time counts by the turns');
    });
    check('THE WATER LINE\'S ULTIMATES in a battle: TIDAL WAVE (WAVE MAKER\'s cone, one wave) hurts and soaks the enemies on its squares, not one behind; RAIN STORM takes every enemy of the battle and soaks them as each of its turns runs; BUBBLE FLOOD (a ring round it) soaks and slows those on it', () => {
        const r = J(`(function(){ ${ULT} const o = {};
            { const A = __shaped('hydrastone', [[2, 0], [-3, 0]], [[1, 0]]); if (!A) return null; const f = A.f, h0 = A.foes.map(a => a.health); f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, A.foes[0]); o.tidal = { ok: S && S.ok, mask: S && S.mask.length, played: cardBattlePlay(f, 'ult', null, A.foes[0]) }; act(); o.tidal.hit = A.foes.map((a, i) => [a.health < h0[i], a.soaked > 0]); }
            { const A = __shaped('tidestrider', [[3, 0], [6, 1]]); if (!A) return null; const f = A.f, h0 = A.foes.map(a => a.health); f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, null); o.rain = { aim: cardShapeAim(S.def), mask: S.mask.length, played: cardBattlePlay(f, 'ult', null, null) }; act(); o.rain.wet = A.foes.map(a => a.soaked > 0); o.rain.hurt = A.foes.some((a, i) => a.health < h0[i]);
              for (const a of A.foes) a.soaked = 0; foesTurn(); o.rain.again = A.foes.map(a => a.soaked > 0); }
            { const A = __shaped('divepod', [[2, 0], [6, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; o.bubble = { played: cardBattlePlay(f, 'ult', null, null) }; act(); o.bubble.on = A.foes.map(a => [a.soaked > 0, a.slowed > 0]); }
            return o; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.tidal), JSON.stringify({ ok: true, mask: 1, played: true, hit: [[true, true], [false, false]] }), 'TIDAL WAVE');
        same(JSON.stringify(r.rain), JSON.stringify({ aim: 'any', mask: 2, played: true, wet: [true, true], hurt: false, again: [true, true] }), 'RAIN STORM');
        same(JSON.stringify(r.bubble), JSON.stringify({ played: true, on: [[true, true], [false, false]] }), 'BUBBLE FLOOD');
    });
    check('(THE OLD RULE, CARD_BATTLE.spread off) their cards in a battle say it: WHIRLPOOL, BOLT BARRAGE, PRESSURE JET and the three Ultimates, short enough for the card', () => {
        const r = J(`(function(){ CARD_BATTLE.spread = false; const o = {}; for (const [id, mv] of [['hydrastone', 'whirlpool'], ['tidestrider', 'bolt_barrage'], ['divepod', 'pressure_jet']]) { const f = { evolved: id, role: EVOLUTIONS[id].role, element: 'water' }; o[id] = [cardShapeSays(f, 'move', mv), cardUltSays(f)]; } CARD_BATTLE.spread = true; return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ hydrastone: ['PULL them in. As it opens and as 2 enemy turns begin: it bites.', 'Sends a wave 5 hexes deep. Each enemy hit: SOAKED for 2 turns.'],
            tidestrider: ['1 enemy in reach · 3 water bolts at it, one after another.', 'Every enemy · For 4 turns: rain keeps them SOAKED.'], divepod: ['1 enemy in reach · PUSH 2 hexes back.', 'The 42 hexes round it · For 3 turns: enemies there are SOAKED and SLOWED.'] }), 'the words (CARD-READABILITY.md §9 step 5)');
        for (const id in r) for (const w of r[id]) ok(w.length <= 90, id + ': ' + w.length + ' letters');
    });

    check('the cards say it in hexes (in the card face\'s markup since CARD-READABILITY.md §9 step 5): BASH "PUSH 1 hex back", STAKE RING "PUSH 2 hexes out", GRAVITY SLAM "PUSH 1 hex", STATIC VORTEX "PULL them in"', () => {
        const r = J(`[CARD_SAYS.bash(), CARD_SAYS.stake_ring(), CARD_SAYS.briar_sweep(), CARD_SAYS.gravity_slam(), CARD_SAYS.static_vortex()]`);
        same(JSON.stringify(r), JSON.stringify(['[[PUSH]] {{1 hex}} back. [[STUNNED]] {{1 turn}}.', 'Each [[PUSH]] {{2 hexes}} out.', 'Each [[PUSH]] {{1 hex}} out.', 'Each [[PUSH]] {{1 hex}}, [[SLOWED]] {{1 turn}}.', '[[PULL]] them in. <<As {{2}} enemy turns begin:>> it shocks.']), 'the words');
    });

    group('THE GROUND LINE IN A BATTLE (docs/GROUND-LINE.md §5.2, stage 2: the three everyday attacks as cards, by the rules every form has; a Secondary and an Ultimate card for DUSTJAW since its turn of stage 3, tests/groundmoves.js; none for ADOBE and DUST FEELER until theirs)');
    check('DUSTJAW, ADOBE and DUST FEELER: each one\'s cards are its BASIC ATTACK (HOOD CHOMP, GRAVEL, RUBBLE BLAST: Crushing, Elemental, Projectile; "Each hit: 15% chance SLOWED 1 turn"), BLOCK and MOVE; all three have their Secondary and their Ultimate too (stage 3); the basic card on an enemy in reach is its everyday attack, and it lands; the reach is its class\'s (the next hex; a Mage\'s shot 3 hexes)', () => {
        const r = J(`(function(){ const o = {}; for (const [id, off, far] of [['dustjaw', [1, 0], [2, 0]], ['adobe', [3, 0], [4, 0]], ['dustfeeler', [1, 0], [2, 0]]]) { const A = __shaped(id, [off, far]); if (!A) return null; const f = A.f, cards = cardBattleCards(f), b = cards.find(c => c.kind === 'basic'), seen = new Set();
                const R = { el: f.element, kinds: cards.map(c => c.kind).sort().join(), name: b && b.name, tag: b && b.tag, dtype: b && b.dtype, fx: b && String(b.fx), art: !!(b && b.art), reach: [_cbCanHit(f, A.foes[0], 'basic', null), _cbCanHit(f, A.foes[1], 'basic', null)], ult: !!followerUltimate(f), moves: evoMoveIds(evolvedDef(f)).length };
                const h0 = A.foes.map(a => a.health); R.played = cardBattlePlay(f, 'basic', null, A.foes[0]); R.walk = !!(_cb.turn && _cb.turn.walk); let n = 0;
                for (; n < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; n++) { __live(1); for (const e of elementEffects) if (e.by === f) seen.add(e.type); for (const q of followerProjectiles) if (q.source === f) seen.add('shot:' + q.kind); }
                R.hurt = A.foes.map((a, i) => h0[i] - a.health > 0.001 ? 1 : 0).join(''); R.seen = [...seen].sort().join(); R.turn = n > 0 && n < 900; o[id] = R; } return o; })()`);
        ok(r, 'no room');
        const WANT = { dustjaw: ['HOOD CHOMP', 'crushing', 'dustbite'], adobe: ['GRAVEL', 'elemental', 'gravelburst,shot:gravel'], dustfeeler: ['RUBBLE BLAST', 'projectile', 'rubbleblast'] };
        for (const id of Object.keys(WANT)) { const x = r[id], w = WANT[id];
            const has = true;   // (their turns of stage 3 are built: BULLDOZE and SINKHOLE, BOULDER and FORT, TUNNEL and TUNNEL NETWORK)
            same(JSON.stringify([x.el, x.kinds, x.name, x.tag, x.dtype, x.ult, x.moves, x.art]), JSON.stringify(['ground', has ? 'basic,block,move,ult,walk' : 'basic,block,walk', w[0], 'BASIC ATTACK', w[1], has, has ? 1 : 0, false]), id + '\'s cards (its element, the kinds, the basic\'s name, tag and type; its Ultimate and its Secondary since its turn of stage 3, none before; its one move of the moves\' table since then too, BULLDOZE or BOULDER, the owner\'s "DUSTJAW: real-time fights too"; no card picture yet)');
            ok(/15% chance the enemy is SLOWED for 1 turn/.test(x.fx), id + '\'s basic card does not say its slow: ' + x.fx);
            same(JSON.stringify(x.reach), '[true,false]', id + '\'s reach (the enemy in it, the one a hex further)');
            same(JSON.stringify([x.played, x.walk, x.turn, x.hurt, x.seen]), JSON.stringify([true, false, true, '10', w[2]]), id + '\'s basic card played (no walk, its turn runs and ends, the enemy it was dropped on hurt and no other, its own effect seen)'); }
    });

    group('THE GAMBLER\'S TURN (§2.66; the owner, 2026-11-20: "the gunslinger gets a turn in the battle phases. So every rotation he gets a turn, and he has one attack so far, which is shoot [...] four to five shots [...] shows the ammo [...] the bottom [...] it has no wind up or anything")');
    run(`globalThis.__gs = (ammo, hp) => { __fresh(1); invReset(); playerClassKey = null; classSet('gunslinger'); classGrant('machinegun'); weaponEquip('machinegun'); playerAmmo = ammo === undefined ? 20 : ammo; player.selectedElement = null; player.attackCooldown = 0; health = PLAYER_HITS; player.invuln = 1e6;
            const f = followers[0]; f.role = 'brawler'; f.health = f.maxHealth = 1e5; const a = __ant(player.x + 2, player.y); a.element = null; a.health = a.maxHealth = hp || 9999; cardBattleChoose(a); __ticks(1); __nextTo(f, a); return { f, a }; };   /* (its follower beside the enemy, so the enemy has its bite to do in its turn) */
        globalThis.__gsOff = () => { cardBattleReset(); followerProjectiles.length = 0; invReset(); playerClassKey = null; weaponReset(); playerAmmo = PLAYER_AMMO_START; player.invuln = 0; player.attackCooldown = 0; };
        /* its follower's turn passed, so the cube's is up */
        globalThis.__gsUp = (f) => { _cb.acted.add(f); _cbAfterAct(frame); return _cbCurrent() === player; };
        /* the game's own frames till the turn is no longer the cube's burst (the rounds fly, the gun cycles) */
        globalThis.__gsBurst = () => { let n = 0; for (; n < 600 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act' && cardBattleTurnInfo().kind === 'shoot'; n++) _simStep(false); return n; };`);
    check('with no weapon in hand the cube has no turn (§2.10, as before): no class, a Technomancer, a Gambler before the locker; the round goes from your followers to the enemies', () => {
        const r = J(`(function(){ const o = {}; for (const cls of [null, 'technomancer', 'gunslinger']) { __fresh(1); invReset(); playerClassKey = null; if (cls) classSet(cls); playerAmmo = 20; const f = followers[0]; f.health = f.maxHealth = 1e5; const a = __ant(player.x + 2, player.y); a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); __nextTo(f, a);
                const row = [_cbYouIn(), _cbCurrent() === f, cardBattlePlay(player, 'shoot', null, a)]; _cb.acted.add(f); _cbAfterAct(frame); row.push(_cbCurrent() === player, cardBattleTurnInfo().who, playerAmmo); o[cls || 'none'] = row.join(); __gsOff(); } return o; })()`);
        for (const k of ['none', 'technomancer', 'gunslinger']) same(r[k], 'false,true,false,false,foe,20', k + ' (in it, its follower first, a SHOOT played, its turn, whose turn after its follower, its rounds)');
    });
    check('a Gambler with the machine gun and rounds has its own turn every round, after its followers: not before them, then the pop-up is its; its cards are SHOOT (4 to 5 rounds, the gun\'s damage a round, the ammunition on its foot), SMASH (§2.69) and HOLD FIRE', () => {
        const r = J(`(function(){ const { f, a } = __gs(20); const o = { in: _cbYouIn(), first: _cbCurrent() === f, early: cardBattlePlay(player, 'shoot', null, a), ammo0: playerAmmo };
            o.up = __gsUp(f); o.who = cardBattleTurnInfo().who; const cs = cardBattleCards(player); o.kinds = cs.map(c => c.kind + ':' + c.ready).join(); o.fx = cs[0].fx; o.html = _cbCardHTML(cs[0]); o.round = _cb.round; __gsOff(); return o; })()`);
        same(r.in, true, 'the cube is in the battle\'s turns'); same(r.first, true, 'its follower is not first'); same(r.early, false, 'SHOOT played before its turn'); same(r.ammo0, 20, 'rounds spent early'); same(r.up, true, 'its turn does not follow its followers\''); same(r.who, 'you', 'whose turn'); same(r.round, 1, 'the round');
        same(r.kinds, 'shoot:true,smash:true,pass:true', 'its cards'); same(r.fx, '4 to 5 rounds at one enemy, at once: 8 a round.', 'SHOOT\'s words'); ok(/class="cb-st">AMMO 20</.test(r.html) && /cb-shoot ready/.test(r.html) && />SHOOT</.test(r.html), 'the card (its foot says the ammunition): ' + r.html);
    });
    check('SHOOT goes off at once (no charge, no cooldown): a burst of 4 or of 5 rounds at the gun\'s own rate, each the gun\'s damage and a round spent, the enemy hurt by all of them; then the enemies\' turn; the next round the cube has its turn again, its card ready', () => {
        const r = J(`(function(){ const o = {}, keep = Math.random; try { for (const [k, rnd] of [['four', 0], ['five', 0.99]]) { Math.random = () => rnd; const { f, a } = __gs(20); __gsUp(f); const s0 = playerShotsFired, h0 = a.health, r0 = _cb.round;
                    const row = { played: cardBattlePlay(player, 'shoot', null, a) }; const T = cardBattleTurnInfo(); row.act = [T.who, T.actor === player, T.kind].join(); row.frames = __gsBurst(); row.shots = playerShotsFired - s0; row.ammo = playerAmmo; row.dealt = h0 - a.health;
                    row.each = weaponDamage() * defenseMult(a, { x: player.x, y: player.y }) * dmgRowMult(dmgRow(a), 'projectile'); row.after = cardBattleTurnInfo().who === 'foe' || _cb.round > r0;   /* (the enemies' turn: or already over, the test's enemy, which cannot walk, having none to bite: the one who hurt it most is the cube, §2.46) */ row.charge = _cb.charge.size;
                    if (k === 'four') { __toYou(); row.round = _cb.round; row.again = __gsUp(f); row.ready = cardBattleCards(player)[0].ready; row.foot = /AMMO 16</.test(_cbCardHTML(cardBattleCards(player)[0])); } o[k] = row; __gsOff(); } } finally { Math.random = keep; } return o; })()`);
        for (const [k, n] of [['four', 4], ['five', 5]]) { const x = r[k]; same(x.played, true, k + ': played'); same(x.act, 'act,true,shoot', k + ': its turn'); same(x.shots, n, k + ': rounds fired'); same(x.ammo, 20 - n, k + ': rounds left'); ok(Math.abs(x.dealt - n * x.each) < 0.5 * n + 1, k + ': the enemy took ' + x.dealt + ', not ' + n + ' × ' + x.each);
            ok(x.frames >= (n - 1) * 11 && x.frames < 300, k + ': the burst took ' + x.frames + ' frames'); same(x.after, true, k + ': the enemies\' turn after it'); same(x.charge, 0, k + ': a charge'); }
        same(r.four.round, 2, 'the next round'); same(r.four.again, true, 'its turn again the next round'); same(r.four.ready, true, 'SHOOT ready again (no cooldown)'); same(r.four.foot, true, 'the ammunition on its foot the next round');
    });
    check('fewer rounds than the burst: it fires what it has; with none left SHOOT is not ready (NO AMMO on its foot) and a drop of it plays nothing, though the cube still has its turn, for SMASH (§2.69); an enemy that falls ends the burst and the rounds not fired are kept', () => {
        const r = J(`(function(){ const o = {}, keep = Math.random; try { Math.random = () => 0.99; let g = __gs(2); __gsUp(g.f); const s0 = playerShotsFired; const r0 = _cb.round; cardBattlePlay(player, 'shoot', null, g.a); __gsBurst(); o.few = [playerShotsFired - s0, playerAmmo, cardBattleTurnInfo().who === 'foe' || _cb.round > r0].join();
                __toYou(); o.next = [_cbYouTurn(), __gsUp(g.f), cardBattleCards(player)[0].ready, /NO AMMO</.test(_cbCardHTML(cardBattleCards(player)[0])), cardBattlePlay(player, 'shoot', null, g.a), _cb.say && _cb.say.text, cardBattleCards(player)[1].ready].join(); __gsOff();
                g = __gs(20, 3); const ux = g.a.x - player.x, uy = g.a.y - player.y, ud = Math.hypot(ux, uy) || 1, b = __ant(player.x - uy / ud * 2.5, player.y + ux / ud * 2.5); b.health = b.maxHealth = 9999; _cb.foes.push(b);   /* (off the line of fire: on THE BATTLE STAGE, 2026-12-12, the spot two tiles on and one over from you was in it) */ __gsUp(g.f); const s1 = playerShotsFired; cardBattlePlay(player, 'shoot', null, g.a); __gsBurst(); o.kill = [g.a.dead || g.a.health <= 0, playerShotsFired - s1 < 5, playerAmmo === 20 - (playerShotsFired - s1), b.health].join(); __gsOff();
            } finally { Math.random = keep; } return o; })()`);
        same(r.few, '2,0,true', 'two rounds left (fired, left, the enemies\' turn after)'); same(r.next, 'true,true,false,true,false,YOU · NO AMMO,true', 'the next round with none (its turn, up after its follower, SHOOT ready, NO AMMO on its foot, SHOOT played, what the banner says, SMASH ready)'); same(r.kill, 'true,true,true,9999', 'an enemy that falls (down, the burst cut short, only the rounds fired spent, the other enemy unhurt)');
    });
    check('HOLD FIRE passes its turn and keeps the rounds; a drop on an enemy with no clear shot says so and plays nothing; out of its own burst the gun still holds its fire in a battle (§2.10)', () => {
        const r = J(`(function(){ const o = {}; let g = __gs(20); o.held = [firePlayerShot(g.a) === true, cardBattleShooting(), playerAmmo].join(); __gsUp(g.f); o.pass = [cardBattlePlay(player, 'pass', null, null), playerAmmo, cardBattleTurnInfo().who, _cb.youActed].join(); __gsOff();
            g = __gs(20); __gsUp(g.f); const keep = facilityShotClear; facilityShotClear = () => false; try { o.blocked = [cardBattlePlay(player, 'shoot', null, g.a), _cb.say && _cb.say.text, cardBattleTurnInfo().who, playerAmmo, _cbCurrent() === player].join(); } finally { facilityShotClear = keep; }
            o.then = cardBattlePlay(player, 'pass', null, null); __gsOff(); return o; })()`);
        same(r.held, 'false,false,20', 'the gun outside its burst (fired, shooting, rounds)'); same(r.pass, 'true,20,foe,true', 'HOLD FIRE (played, rounds, whose turn after, its turn had)'); same(r.blocked, 'false,YOU · NO CLEAR SHOT,you,20,true', 'no clear shot'); same(r.then, true, 'HOLD FIRE after it');
    });
    check('SMASH (§2.69; the owner: "a close up smash with the gun", "About a burst (36)", "Free, every round"): on an enemy next to the cube the blow lands at once for 36, Crushing, with no round spent; then the enemies\' turn; ready again the next round, with or without rounds', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __gs(0); o.next = __nextTo(player, a); __gsUp(f); const c = cardBattleCards(player).find(c => c.kind === 'smash'); o.card = [c.ready, c.fx, /cb-smash ready/.test(_cbCardHTML(c)), />READY</.test(_cbCardHTML(c))].join('|');
            const h0 = a.health, r0 = _cb.round, s0 = playerShotsFired; o.reach = _cbCanHit(player, a, 'smash'); o.played = cardBattlePlay(player, 'smash', null, a); const T = cardBattleTurnInfo(); o.act = [T.who, T.actor === player, T.kind, !!_cb.turn.walk].join();
            let n = 0; for (; n < 300 && cardBattleTurnInfo().kind === 'smash'; n++) _simStep(false); o.frames = n; o.dealt = h0 - a.health; o.want = CARD_BATTLE.smash.damage * defenseMult(a, { x: player.x, y: player.y }) * dmgRowMult(dmgRow(a), 'crushing');
            o.free = [playerAmmo, playerShotsFired - s0].join(); o.after = cardBattleTurnInfo().who === 'foe' || _cb.round > r0; o.hit = [DMG_HIT_SMASH.type, DMG_HIT_SMASH.player, CARD_BATTLE.smash.damage].join();
            __toYou(); o.again = [__gsUp(f), cardBattleCards(player).find(c => c.kind === 'smash').ready].join(); __gsOff(); return o; })()`);
        same(r.next, true, 'fixture: the cube next to the enemy'); same(r.card, 'true|A blow with the gun on an enemy next to you: 36, no ammo. Too far, you walk up.|true|true', 'its card'); same(r.reach, true, 'in reach'); same(r.played, true, 'played'); same(r.act, 'act,true,smash,false', 'its turn (no walk)');
        ok(Math.abs(r.dealt - r.want) < 1.5, 'the blow took ' + r.dealt + ', not ' + r.want); ok(r.frames >= 12 && r.frames < 120, 'its turn took ' + r.frames + ' frames'); /* (at least the beat after its blow: 12 frames since 2026-12-20, 24 before) */ same(r.free, '0,0', 'rounds (left, fired)'); same(r.after, true, 'the enemies\' turn after it'); same(r.hit, 'crushing,true,36', 'its kind of hit and its damage');
        same(r.again, 'true,true', 'the next round (its turn, SMASH ready)');
    });
    check('SMASH on an enemy out of reach: the cube\'s turn is a walk towards it, by its own pace on the squares, round everyone, as a follower\'s (§2.39); nothing is hit, no round spent, where it stops is its square, nearer the enemy; the card is ready the next round and, next to it then, the blow lands', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __gs(20); const far = __ant(player.x, player.y); far.element = null; far.health = far.maxHealth = 9999; _cb.foes.push(far);
            /* an enemy put on a free square of the room 4 to 6 squares from the cube's, in its sight */
            const p0 = _cbSq(player), taken = new Set([..._cb.slots.values()].map(q => q.x + ',' + q.y)); let spot = null; for (const c of cardHexRoom().cells) { const d = Math.hypot(c[0] - p0[0], c[1] - p0[1]); if (d >= 4 && d <= 6 && !taken.has(c[0] + ',' + c[1]) && facilitySeesFrom(p0[0], p0[1], c[0], c[1])) { spot = c; break; } }
            o.spot = !!spot; if (!spot) { __gsOff(); return o; } far.x = spot[0]; far.y = spot[1]; _cb.slots.set(far, { x: spot[0], y: spot[1] });
            __gsUp(f); o.tiles = _cbTiles(player); o.reach = _cbCanHit(player, far, 'smash'); const d0 = Math.hypot(p0[0] - spot[0], p0[1] - spot[1]), h0 = far.health;
            o.played = cardBattlePlay(player, 'smash', null, far); o.walk = _cb.turn.walk ? _cb.turn.walk.length : 0; o.walking = cardBattleWalking(player);
            let n = 0; for (; n < 600 && cardBattleTurnInfo().kind === 'smash'; n++) _simStep(false); const p1 = _cbSq(player), d1 = Math.hypot(p1[0] - spot[0], p1[1] - spot[1]);
            o.moved = [d1 < d0 - 0.9, Math.abs(player.x - p1[0]) < 0.6 && Math.abs(player.y - p1[1]) < 0.6, far.health === h0, playerAmmo].join(); o.steps = Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1])) <= o.tiles;
            o.mine = _cbGrid(f).taken.has(cardHexKey(p1[0], p1[1]));
            /* the rounds after: SMASH again each of its turns, till it is next to it and the blow lands */
            let landed = false; for (let k = 0; k < 4 && !landed; k++) { __toYou(); if (!__gsUp(f)) break; cardBattlePlay(player, 'smash', null, far); for (let m = 0; m < 600 && cardBattleTurnInfo().kind === 'smash'; m++) _simStep(false); landed = far.health < h0; }
            o.landed = landed; o.dealt = h0 - far.health; __gsOff(); return o; })()`);
        same(r.spot, true, 'fixture: a far square in sight'); same(r.tiles, 2, 'the cube\'s reach on the squares (SPEED, 2026-12-05: always NORMAL, 2)'); same(r.reach, false, 'in reach at the start'); same(r.played, true, 'played'); ok(r.walk >= 1 && r.walk <= 3, 'its walk: ' + r.walk + ' squares'); same(r.walking, true, 'the battle is not walking it');
        same(r.moved, 'true,true,true,20', 'after its walk (nearer the enemy, on its new square, the enemy unhurt, its rounds)'); same(r.steps, true, 'it walked further than its pace'); same(r.mine, true, 'its square does not stand in a follower\'s way');
        same(r.landed, true, 'the blow never landed on a later turn'); ok(r.dealt > 0, 'the blow took ' + r.dealt);
    });
    check('the pieces of it: the shot is let through only for its burst (js/input.js); SHOOT and HOLD FIRE have no shape (js/cardshapes.js); the banner names it; a new battle starts it afresh', () => {
        const inp = rd('js/input.js'), cb = rd('js/cardbattle.js');
        ok(/cardBattleTurn\(\) && !\(typeof cardBattleShooting === "function" && cardBattleShooting\(\)\)\) return;/.test(inp), 'js/input.js firePlayerShot');
        same(J(`cardShapeDef(player, 'smash', null)`), null, 'SMASH\'s shape'); ok(/T\.kind === "smash" \? "SMASH"/.test(cb), 'the banner names SMASH');
        const r = J(`[cardShapeDef(player, 'shoot', null), cardShapeDef(player, 'pass', null), (() => { _cb.youActed = true; _cb.shooting = true; cardBattleReset(); return [_cb.youActed, _cb.shooting].join(); })()]`);
        same(r[0], null, 'SHOOT\'s shape'); same(r[1], null, 'HOLD FIRE\'s shape'); same(r[2], 'false,false', 'after a reset'); ok(/T\.kind === "shoot" \? "SHOOT"/.test(cb), 'the banner'); ok(/if \(off \|\| D\.kind === "pass"\) hear\([^;]*, cardBattlePlay/.test(cb), 'HOLD FIRE by a tap');
    });

    group('THE MUTATOR\'S TURN (§2.70; the owner, 2026-11-21: "you could make it to where the mutator can use his healing serum to affect the team whenever it\'s available in the card battles"; asked: "The whole squad", "Over 3 turns: 24%, 24%, 12%", "On its own turn each round")');
    run(`globalThis.__mu = (serums) => { __fresh(2); invReset(); playerClassKey = null; classSet('mutator'); playerInv = {}; if (serums) invAdd('healing_serum', serums); player.invuln = 1e6; health = PLAYER_HITS;
            for (const f of followers) { f.role = 'brawler'; f.maxHealth = 1000; f.health = 100; } const a = __ant(player.x + 2, player.y); a.element = null; a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); return { fs: followers.slice(), a }; };   /* (the enemy cannot walk and stands next to nobody: its turns pass with no bite, so the healing is all that moves its squad's health) */
        globalThis.__muOff = () => { cardBattleReset(); invReset(); playerClassKey = null; weaponReset(); player.invuln = 0; };
        globalThis.__muUp = (fs) => { for (const f of fs) _cb.acted.add(f); _cbAfterAct(frame); return _cbCurrent() === player; };
        /* the cube's serum turn played out (the battle's own frames), to the next turn of yours */
        globalThis.__muOn = () => { for (let i = 0; i < 400 && cardBattleTurnInfo() && cardBattleTurnInfo().kind === 'serum'; i++) { frame++; cardBattleTick(); } __toYou(); };`);
    check('a Mutator with no serum has no turn (and no other class has this one); carrying one, its turn follows its followers\': its cards are HEALING SERUM (the serums it carries on its foot, its turns\' worth in its words) and HOLD; the turns\' worth come from the pool\'s own numbers: 24%, 24%, 12%', () => {
        const r = J(`(function(){ const o = {}; let g = __mu(0); o.none = [_cbYouKind(), _cbYouTurn(), __muUp(g.fs), cardBattlePlay(player, 'serum', null, null)].join(); __muOff();
            g = __mu(2); o.first = _cbCurrent() === g.fs[0]; o.early = cardBattlePlay(player, 'serum', null, null); o.up = __muUp(g.fs); const cs = cardBattleCards(player); o.kinds = cs.map(c => c.kind + ':' + c.ready).join(); o.fx = cs[0].fx; o.html = _cbCardHTML(cs[0]); o.hold = cs[1].name + '|' + cs[1].fx;
            o.doses = _cbSerumDoses().map(v => Math.round(v * 100)).join(); o.gun = [cardBattlePlay(player, 'shoot', null, g.a), cardBattlePlay(player, 'smash', null, g.a)].join(); __muOff();
            __fresh(1); invReset(); playerClassKey = null; classSet('technomancer'); playerInv = {}; invAdd('healing_serum', 1); o.tech = [_cbYouKind(), _cbYouIn()].join(); __muOff(); return o; })()`);
        same(r.none, 'serum,false,false,false', 'with no serum (its kind of turn, a turn, up after its followers, a serum played)'); same(r.first, true, 'its follower is not first'); same(r.early, false, 'a serum played before its turn'); same(r.up, true, 'its turn does not follow its followers\'');
        same(r.kinds, 'serum:true,pass:true', 'its cards'); same(r.fx, 'Heals your whole squad: 24% now, then 24% and 12% as the enemy turns begin.', 'the serum\'s words'); ok(/class="cb-st">SERUM 2</.test(r.html) && /cb-serum ready/.test(r.html) && />HEALING SERUM</.test(r.html), 'the card (its foot says the serums carried): ' + r.html); same(r.hold, 'HOLD|Keep your serum: your turn passes.', 'HOLD');
        same(r.doses, '24,24,12', 'the turns\' worth (js/serum.js SERUM.splash: 10 beats of 6%, 4 a turn)'); same(r.gun, 'false,false', 'a Mutator played the Gambler\'s cards'); same(r.tech, ',false', 'a Technomancer carrying a serum');
    });
    check('HEALING SERUM played: one serum spent; every one of the squad still up is healed 24% of its own health at once, wherever it stands; then 24% and 12% as the next two enemy turns begin (60% in all), and no more after; one at full health gains nothing; one that is down is not raised', () => {
        const r = J(`(function(){ const o = {}; const g = __mu(2), [f1, f2] = g.fs; f2.health = 990; const far = cardHexRoom().cells.slice().sort((p, q) => Math.hypot(q[0] - player.x, q[1] - player.y) - Math.hypot(p[0] - player.x, p[1] - player.y))[0]; f1.x = far[0]; f1.y = far[1]; _cb.slots.set(f1, { x: far[0], y: far[1] });
            __muUp(g.fs); const r0 = _cb.round; o.played = cardBattlePlay(player, 'serum', null, null); const T = cardBattleTurnInfo(); o.act = [T.who, T.actor === player, T.kind].join(); o.now = [f1.health, f2.health, invCount('healing_serum'), _cb.serums.length, _cb.serums[0].left.length].join();
            __muOn(); o.second = [f1.health, _cb.round - r0, _cb.serums.length ? _cb.serums[0].left.length : 0].join();
            __muUp(g.fs); cardBattlePlay(player, 'pass', null, null); __toYou(); o.third = [f1.health, _cb.serums.length, invCount('healing_serum')].join();
            __muUp(g.fs); cardBattlePlay(player, 'pass', null, null); __toYou(); o.after = f1.health; o.said = floatingTexts.some(t => t.world && /^\\+\\d+$/.test(t.text));
            __muOff(); return o; })()`);
        same(r.played, true, 'played'); same(r.act, 'act,true,serum', 'its turn'); same(r.now, '340,1000,1,1,2', 'at once (the far one 100 + 24% of 1000; the one near full capped; serums left; a serum at work, its turns\' worth left)');
        same(r.second, '580,1,1', 'as the next enemy turn begins (its health, the round on, turns\' worth left)'); same(r.third, '700,0,1', 'as the one after begins (its health, serums at work, serums carried: HOLD kept it)'); same(r.after, 700, 'a turn later'); same(r.said, true, 'no green +n over the healed');
    });
    check('HOLD keeps the serum; two serums at work add up; HERBALIST\'s stronger pool heals half as much again here; one of the squad that is down is not raised; a new battle starts with none at work', () => {
        const r = J(`(function(){ const o = {}; let g = __mu(2); __muUp(g.fs); o.hold = [cardBattlePlay(player, 'pass', null, null), invCount('healing_serum'), g.fs[0].health].join(); __muOff();
            g = __mu(2); g.fs[1].health = 0; g.fs[1].dead = true; __ticks(2); __muUp(g.fs); cardBattlePlay(player, 'serum', null, null); o.down = [g.fs[0].health, g.fs[1].health, g.fs[1].dead].join(); __muOn();
            __muUp(g.fs); cardBattlePlay(player, 'serum', null, null); o.two = [g.fs[0].health, _cb.serums.length, invCount('healing_serum')].join(); __muOff(); o.reset = _cb.serums.length;
            g = __mu(1); const keep = playerSerumHealMult; playerSerumHealMult = () => 1.5; try { __muUp(g.fs); cardBattlePlay(player, 'serum', null, null); o.herb = g.fs[0].health; } finally { playerSerumHealMult = keep; } __muOff(); return o; })()`);
        same(r.hold, 'true,2,100', 'HOLD (played, serums, its follower\'s health)'); same(r.down, '340,0,true', 'one of the squad down (the other healed, it not)'); same(r.two, '820,2,0', 'a second serum the next round (100 + 24% + 24% of the first + 24% of the second; two at work; none carried)'); same(r.reset, 0, 'serums at work after the battle'); same(r.herb, 460, 'with HERBALIST (24% × 1.5)');
    });
    check('ASH SURGEON or PLAGUE DOCTOR worn (the owner, 2026-11-21, of their pool statuses in a battle, where there is no pool: "just make them do moderate damage"): each turn\'s worth of a serum also hits every enemy of the battle in the role\'s element, 10, 10 and 5; the card says so; with no such role, and with HERBALIST, the enemies are not touched', () => {
        const r = J(`(function(){ const o = {}, keep = playerMutRole; const run = (role) => { const g = __mu(1), b = __ant(player.x + 2, player.y + 1); b.element = null; b.health = b.maxHealth = 9999; _cb.foes.push(b); playerMutRole = () => role;
                __muUp(g.fs); const fx = cardBattleCards(player)[0].fx, h = () => [g.a.health, b.health]; cardBattlePlay(player, 'serum', null, null); const h1 = h(); __muOn(); const h2 = h(); __muUp(g.fs); cardBattlePlay(player, 'pass', null, null); __toYou(); const h3 = h();
                const per = dmgRowMult(dmgRow(g.a), 'elemental') * defenseMult(g.a, { x: player.x, y: player.y }); const row = { fx, d: [9999 - h1[0], h1[0] - h2[0], h2[0] - h3[0]].map(v => Math.round(v / per * 10) / 10).join(), both: Math.abs((9999 - h3[0]) - (9999 - h3[1])) < 0.01, healed: g.fs[0].health }; __muOff(); return row; };
            try { o.ash = run({ match: 'mutator', kit: { el: 'fire', pool: true } }); o.herb = run({ match: 'mutator', kit: { el: 'blossom', biteMend: true, poolHeal: 0.5 } }); o.none = run(null); } finally { playerMutRole = keep; }
            o.bite = CARD_BATTLE.serum.bite; o.roles = ['ash_surgeon', 'plague_doctor', 'herbalist'].map(id => !!EQUIP_CARDS[id].kit.pool).join(); return o; })()`);
        same(r.bite, 10, 'a full turn\'s worth on an enemy'); same(r.roles, 'true,true,false', 'the roles whose kit is the pool\'s (ASH SURGEON, PLAGUE DOCTOR; not HERBALIST)');
        same(r.ash.d, '10,10,5', 'with ASH SURGEON: what the enemy takes, turn by turn (before its own resistances)'); same(r.ash.both, true, 'every enemy the same'); same(r.ash.healed, 700, 'the healing is as it was'); same(r.ash.fx, 'Heals your squad 24%, 24%, 12% and hits every enemy 10, 10, 5, turn by turn.', 'the card\'s words');
        same(r.herb.d, '0,0,0', 'with HERBALIST'); same(r.none.d, '0,0,0', 'with no role'); same(r.none.fx, 'Heals your whole squad: 24% now, then 24% and 12% as the enemy turns begin.', 'the card\'s words with no role');
    });
    check('the pieces of it: the serum has no shape and is let go anywhere over the fight (not by a tap); the enemies\' turn begins with the serums\' next turn\'s worth; the banner names it', () => {
        const cb = rd('js/cardbattle.js'); same(J(`cardShapeDef(player, 'serum', null)`), null, 'its shape');
        ok(/if \(D\.kind === "pass" \|\| D\.kind === "serum"( \|\| D\.kind === "block"| \|\| guardCard)?\) return true;/.test(cb), 'the drag'); ok(/if \(off \|\| D\.kind === "pass"\) hear\([^;]*, cardBattlePlay/.test(cb), 'a tap plays a serum'); ok(/if \(!run\) _cbSerumDose\(\);/.test(cb), 'the enemies\' turn'); ok(/T\.kind === "serum" \? "HEALING SERUM"/.test(cb), 'the banner');
    });

    // THE ANTS' LIMIT (§2.84): removed with the ants, 2026-12-11 (the owner: "Bugs and clones are gone in this new game. No predators")

    group('THE HEXES OUT OF A BATTLE (§2.85; the owner, 2026-11-28: "whenever the player clicks to a new location, it assumes the middle of one of the hex tiles. And so do the followers")');
    run(`
        globalThis.__tapW = (wx, wy) => { const ex = isoSX(wx, wy) + canvas.width / 2, ey = isoSY(wx, wy) + canvas.height / 2 + TILE_H; floatingTexts.length = 0; _fp.tapNoAt = 0; handleInput(ex, ey); };   // (a real tap on a point of the floor, as a finger's)
        globalThis.__onHex = (x, y) => { const h = cardHex(x, y); return Math.hypot(h[0] - x, h[1] - y) < 1e-6 && !!_cbHexesOf(facilityRoomIdAt(x, y), x, y).keys.has(cardHexKey(x, y)); };
        globalThis.__arrive = (n) => { for (let i = 0; i < n && player.fpPath && player.fpPath.length; i++) _simStep(false); };
        globalThis.__spot = (d0, d1) => partyRoomCells(partyCrystalRoom()).find(q => { const d = Math.hypot(q[0] - player.x, q[1] - player.y); return d > d0 && d < d1 && Math.hypot(q[0] - crystal.x, q[1] - crystal.y) > 3 && !followers.some(f => Math.hypot(f.x - q[0], f.y - q[1]) < 1.5) && cardHexDisc(q[0], q[1], 1.2).every(c => _cbHexesOf(partyCrystalRoom()).keys.has(cardHexKey(c[0], c[1]))); });`);   // (inside the room's battle hexes, a hex all round: on the hexagon floor's hall, its furniture between, a spot by its edge was taken for one, 2026-12-12)
    check('a tap off a square\'s middle: you walk to the middle of the battle\'s hex under it, and stand exactly there; your squad, following, comes to rest each on the middle of a hex of its own, none on yours', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; playerAttackMode = false; player.lastHitAt = 0; const o = { on: hexWalkOn(), pressed: facilityUnderPressure() };
            const c = __spot(4, 7), wx = c[0] + 0.32, wy = c[1] - 0.27, h = cardHex(wx, wy); o.tapHex = _cbHexesOf(partyCrystalRoom()).keys.has(cardHexKey(wx, wy));
            __tapW(wx, wy); o.target = [player.targetX, player.targetY].map(v => +v.toFixed(4)).join(); o.hex = h.map(v => +v.toFixed(4)).join(); o.hexWalk = !!player._hexWalk;
            __arrive(900); o.arrived = !(player.fpPath && player.fpPath.length); o.at = __onHex(player.x, player.y);
            for (let i = 0; i < 480; i++) _simStep(false);
            for (let i = 0; i < 1200 && !followers.filter(f => formationFollowing(f)).every(f => __onHex(f.x, f.y)); i++) _simStep(false);   /* (still settling at 480: up to 1200 more, 2026-12-05; it failed now and then with them 0.01 to 0.3 off their hexes, nothing on them, no enemy: not yet at rest) */
            const fs = followers.filter(f => formationFollowing(f)), keys = fs.map(f => cardHexKey(f.x, f.y));
            o.n = fs.length; o.squad = fs.map(f => __onHex(f.x, f.y)).join(); o.apart = new Set(keys).size === keys.length; o.notYours = keys.indexOf(cardHexKey(player.x, player.y)) < 0; o.still = __onHex(player.x, player.y);
            o.where = 'you ' + [player.x, player.y].map(v => +v.toFixed(2)).join() + ' hexes ' + hexWalkOn() + '; ' + fs.map(f => { const h = cardHex(f.x, f.y); return [+f.x.toFixed(2), +f.y.toFixed(2)].join() + ' off ' + Math.hypot(h[0] - f.x, h[1] - f.y).toFixed(3) + ' hp ' + Math.round(f.health) + '/' + Math.round(f.maxHealth) + (f.stunned > 0 ? ' stunned' : '') + (f.slowed > 0 ? ' slowed' : '') + (f.frozen ? ' frozen' : '') + (f._healSeek ? ' seeking' : '') + ' foe ' + (f._nearestEnemy && !f._nearestEnemy.dead ? 'yes' : 'no'); }).join(' | ');   /* (said when the check fails: it has failed now and then, 2026-12-04) */ o.near = fs.map(f => +Math.hypot(f.x - player.x, f.y - player.y).toFixed(2)).join(); o.about = [cardBattlePhase(), actors.filter(q => (!!q && !!q.isRival) && !q.isClone && q.team !== 'green' && !q.dead).length].join(); return o; })()`);
        same(r.on, true, 'in the 3D game with card battles (the test\'s stand-in for the 3D view)'); same(r.pressed, false, 'no enemy near, no hit just now (a whole walk, not the cut step)');
        ok(r.tapHex, 'the tap is on one of the room\'s battle hexes (the fixture)'); same(r.target, r.hex, 'where the walk goes: that hex\'s middle'); same(r.hexWalk, true, 'a hex walk');
        same(r.arrived + ',' + r.at, 'true,true', 'arrived, standing on the hex\'s middle');
        same(r.n, 3, 'three following'); same(r.squad, 'true,true,true', 'each on a hex\'s middle (of the room\'s battle hexes; the battle and creatures about: ' + r.about + '; ' + r.where + ')'); same(r.apart, true, 'each its own hex'); same(r.notYours, true, 'none on yours');
        same(r.still, true, 'and you are still on yours'); ok(r.near.split(',').every(d => +d < 4.5), 'round you, near their formation places: ' + r.near);
    });
    check('the step cut short with an enemy near ends on a hex\'s middle; a run stopped by an enemy steps onto the nearest; a follower sent to a spot (MOVE TO) holds on the middle of a hex there', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; playerAttackMode = false; FP_MOVE.cap = true; const o = {};
            const c = __spot(5, 9); player.lastHitAt = frame; __tapW(c[0] + 0.3, c[1] + 0.2); o.cut = __onHex(player.targetX, player.targetY); o.cutLen = +Math.hypot(player.targetX - player.x, player.targetY - player.y).toFixed(2);
            __arrive(900); o.cutAt = __onHex(player.x, player.y); player.lastHitAt = 0;
            const c2 = __spot(5, 9); __tapW(c2[0] + 0.1, c2[1] - 0.3); o.free = !!player._tapRun; for (let i = 0; i < 20; i++) _simStep(false); player.lastHitAt = frame; o.stopped = facilityRunCheck();
            o.stopTo = __onHex(player.targetX, player.targetY); __arrive(300); o.stopAt = __onHex(player.x, player.y); player.lastHitAt = 0;
            const f = followers[0], s = __spot(2, 6); _sfMoveTo = f; o.sent = partyFlyMoveTap({ x: s[0] + 0.3, y: s[1] + 0.3 }); for (let i = 0; i < 600; i++) _simStep(false);
            o.held = [f.stance, !!(f.job && f.job.onHex), __onHex(f.x, f.y), cardHexKey(f.x, f.y) !== cardHexKey(player.x, player.y)].join(); return o; })()`);
        same(r.cut, true, 'the cut step\'s end: a hex\'s middle'); ok(r.cutLen > 0 && r.cutLen <= 4.3, 'about the step\'s 3 tiles: ' + r.cutLen); same(r.cutAt, true, 'standing there');
        same(r.free + ',' + r.stopped, 'true,true', 'a free run, stopped by the enemy'); same(r.stopTo + ',' + r.stopAt, 'true,true', 'onto the nearest hex\'s middle, and standing there');
        same(r.sent, true, 'MOVE TO taken'); same(r.held, 'hold,true,true,true', 'holding, on a hex, on its middle, not yours');
    });
    check('in the 2D game (no 3D view, no card battles) nothing changes: a tap walks to the middle of the floor\'s square, the squad\'s places are as they were', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = false; CARD_BATTLE.force3d = false; playerAttackMode = false; player.lastHitAt = 0; const o = { on: hexWalkOn() };
            const c = __spot(4, 7); __tapW(c[0] + 0.32, c[1] - 0.27); o.target = [player.targetX, player.targetY].join() === [c[0], c[1]].join(); o.hexWalk = !!player._hexWalk;
            for (let i = 0; i < 60; i++) _simStep(false); o.spots = followers.filter(f => formationFollowing(f)).map(f => { const s = formationSpot(f); return !!(s && s.hex); }).join();
            CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; return o; })()`);
        same(r.on, false, 'off'); same(r.target + ',' + r.hexWalk, 'true,false', 'the square\'s middle, no hex walk'); same(r.spots, 'false,false,false', 'no place a hex');
    });
    check('followers fighting in real time (holding a room, outside your battles) stand on a hex\'s middle as they strike or shoot, still in reach (a Technician from the hex next to its enemy: "Let them operate"); one patrolling the room it holds rests on one (the owner, asked: "Yes")', () => {
        const r = J(`(function(){ __fresh(3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; playerAttackMode = false; player.lastHitAt = 0; const o = {};
            const [b, s, t] = followers; b.role = 'brawler'; s.role = 'sniper'; t.role = 'camper'; partyApplyStance([b, s, t], 'hold'); o.posted = [!!b.post, !!s.post, !!t.post, partyIsMember(b), partyIsMember(s), partyIsMember(t)].join();
            const H = _cbHexesOf(partyCrystalRoom()), cs = partyRoomCells(partyCrystalRoom()), open = cs.find(q => Math.hypot(q[0] - crystal.x, q[1] - crystal.y) > 4 && cardHexDisc(q[0], q[1], 2.1).every(c => H.keys.has(cardHexKey(c[0], c[1]))));
            const far = cs.filter(q => Math.hypot(q[0] - open[0], q[1] - open[1]) > 7)[0]; player.x = player.targetX = player.visualX = far[0]; player.y = player.targetY = player.visualY = far[1];
            [b, s, t].forEach((f, i) => { const c = _fpNearestCellOpen(open[0] + [-3, 0, 3][i], open[1] + [0, -3, 0][i]); f.x = c[0]; f.y = c[1]; f._patrol = null; });
            const a = __ant(open[0] + 0.2, open[1] + 0.1); a.noBite = true; a.health = a.maxHealth = 1e6; a.abdomenAttack = false; a.rangeDamage = 0; a.stunned = 1e6; a.provoked = true; a.state = 'hunt';   /* (a robot's form after you: a calm one is left alone, as a calm creature was) */   /* (it calls no backup, leaps at no one) */
            let on = 0; for (let i = 0; i < 900; i++) { _simStep(false); if (cardBattleActive()) on++; }
            let nb = 0, ns = 0, nt = 0, reach = 0, sight = 0, treach = 0, hits = 0, h0 = a.health; for (let i = 0; i < 120; i++) { _simStep(false); if (__onHex(b.x, b.y)) nb++; if (__onHex(s.x, s.y)) ns++; if (__onHex(t.x, t.y)) nt++; if (Math.hypot(b.x - a.x, b.y - a.y) <= Math.max(1.4, (a.bodyR || 0) + 0.2) + 0.05) reach++; if (facilitySeesFrom(s.x, s.y, a.x, a.y) && Math.hypot(s.x - a.x, s.y - a.y) < 10) sight++; if (Math.hypot(t.x - a.x, t.y - a.y) <= HEX_SETTLE.techReach + 0.05) treach++; }
            o.battle = on; o.hurt = 1e6 - a.health > 0; o.b = [nb, reach].join(); o.s = [ns, sight].join(); o.t = [nt, treach].join();
            const tHurt = a.health; t.attackCooldown = 0; for (let i = 0; i < 200 && a.health === tHurt; i++) { const c0 = t.attackCooldown; _simStep(false); if (t.attackCooldown > c0 && t.state === 'attack') break; } o.tHit = t.state === 'attack' || a.health < tHurt;
            o.apart = new Set([b, s, t].map(f => cardHexKey(f.x, f.y))).size === 3; a.dead = true; a.health = 0;
            const ends = []; let resting = false, last = false; for (let i = 0; i < 6000 && ends.length < 3; i++) { _simStep(false); const p = s._patrol, now = !!(p && p.wait > 0); if (resting && !now) ends.push(last); resting = now; if (now) last = __onHex(s.x, s.y); }   /* (each rest's last frame: a rest is 70 to 200 frames, js/party.js PARTY.rest) */
            o.rest = ends.join(); return o; })()`);
        same(r.posted, 'true,true,true,false,false,false', 'all three holding the room, out of your squad');
        same(r.battle, 0, 'no card battle (they fight in real time)'); same(r.hurt, true, 'the ant took their blows');
        const [nb, reach] = r.b.split(',').map(Number), [ns, sight] = r.s.split(',').map(Number);
        ok(nb >= 108 && reach === 120, 'the Brawler, of the last 120 frames: on a hex\'s middle ' + nb + ', in strike reach ' + reach); ok(ns >= 108 && sight === 120, 'the Mage: on a hex\'s middle ' + ns + ', the ant in sight and range ' + sight);
        const [nt, treach] = r.t.split(',').map(Number); ok(nt >= 108 && treach === 120, 'the Technician: on a hex\'s middle ' + nt + ', within ' + 1.4 + ' of the ant ' + treach); same(r.tHit, true, 'and striking from there'); same(r.apart, true, 'each its own hex');
        same(r.rest, 'true,true,true', 'patrolling: at the end of each of its first three rests, on a hex\'s middle');
    });
    check('in the 2D game a Technician fighting in real time still closes to 0.8 tiles to strike, as before', () => {
        const r = J(`(function(){ __fresh(1); CARD_BATTLE.on = false; CARD_BATTLE.force3d = false; playerAttackMode = false; player.lastHitAt = 0; const t = followers[0]; t.role = 'camper'; partyApplyStance([t], 'hold');
            const far = partyRoomCells(partyCrystalRoom()).filter(q => Math.hypot(q[0] - player.x, q[1] - player.y) > 6 && Math.hypot(q[0] - crystal.x, q[1] - crystal.y) > 3)[0]; player.x = player.targetX = player.visualX = far[0]; player.y = player.targetY = player.visualY = far[1];
            const a = __ant(t.x + 2.6, t.y + 0.4); a.noBite = true; a.health = a.maxHealth = 1e6; a.abdomenAttack = false; a.rangeDamage = 0; a.stunned = 1e6; a.provoked = true; a.state = 'hunt';   /* (a robot's form after you: a calm one is left alone, as a calm creature was) */
            for (let i = 0; i < 600; i++) _simStep(false); const d = Math.hypot(t.x - a.x, t.y - a.y), o = { on: hexWalkOn(), d: +d.toFixed(3), hurt: a.health < 1e6 }; a.dead = true; a.health = 0; CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; return o; })()`);
        same(r.on, false, 'off'); ok(r.d <= 0.85, 'within 0.8 of its enemy: ' + r.d); same(r.hurt, true, 'striking it');
    });



    group('THE PIECES');
    check('the page loads js/cardbattle.js (and its boot check); the tap, the hit, the prey, the squad, the gun, the step and the edges ask it; the 3D view\'s camera reads it', () => {
        const html = rd('game.html'), view = rd('view3d/gameview.js') + rd('view3d/gamemap.js');
        ok(/<script src="js\/cardbattle\.js\?v=/.test(html) && /"js\/cardbattle\.js": "CARD_BATTLE"/.test(html), 'the page');
        ok(/<script src="js\/cardbattle\.js\?v=[^"]+"><\/script>\n<script src="js\/cardshapes\.js\?v=/.test(html) && /"js\/cardshapes\.js": "CARD_SHAPES"/.test(html), 'the page loads js/cardshapes.js after it, with its boot check');
        ok(/cardShapeFoes\(x, y, r\)/.test(rd('js/evolution.js')) && /cardShapeSees\(a\)\) \|\| typeof facilitySeesFrom/.test(rd('js/evolution.js')) && /cardShapeSpared\(target, source\)\) return;/.test(rd('js/helpers.js')) && /cardShapeShot\(p, actor\)/.test(rd('js/recruit.js')) && /p\._cbOnly && !p\._cbOnly\.has\(a\)/.test(rd('js/game.js')) && /cardBattleWalking\(_a\) \|\| cardBattleWalking\(_b\)/.test(rd('js/game.js')) && (rd('js/elements.js').match(/!e\._cbHeld/g) || []).length === 5, 'the shapes\' hooks (§2.48) and the walk\'s (the spacing)');
        ok(/cardBattlePush\(t, t\.x - from\.x, t\.y - from\.y, push \//.test(rd('js/combat.js')) && /\n    _cbPushes\(\);/.test(rd('js/cardbattle.js')) && /cardBattlePush\(a, dx, dy, MIMIC_PUSH\)\) continue;/.test(rd('js/evolution.js')) && /cardBattlePull\(a, target\.x, target\.y, 0\.12 \/ KNOCK_PER_TILE\)/.test(rd('js/elements.js')) && /_csVortexPull\(e\); fieldBite\(e, "electric"\)/.test(rd('js/cardshapes.js')), 'the pushes\' hooks (§2.63): the knock, the shoves by hand, the vortex\'s pull, each frame of the turns');
        ok(/cardBattleStatusHeld\(actor\)\)\) statusTimersStep\(actor\)/.test(rd('js/combat.js')) && (rd('js/combat.js').match(/cardBattleStatusOk\(t\)/g) || []).length === 7 /* (BLEEDING's, docs/METAL-LINE.md §1; applySoak's, SOAKED: docs/WATER-LINE.md stage 1) */ && /cardBattleStatusOk\(t, true\)/.test(rd('js/combat.js')) /* (applyKnockback's: a push, kept by a spread Secondary) */ && (rd('js/evolution.js').match(/cardBattleTouches\(/g) || []).length === 7 /* (WHIRLPOOL's pull and bite: docs/WATER-LINE.md stage 3) */ && (rd('js/elements.js').match(/cardBattleTouches\(actor, a\)/g) || []).length === 6, 'the statuses\' clock and the splash\'s bounds (§2.52)');
        ok(/cardBattleTap\(ex, ey\)/.test(rd('js/targeting.js')) && /cardBattleMayTarget/.test(rd('js/targeting.js')), 'the tap and the gun');
        ok(/cardBattleHit\(target, source\)/.test(rd('js/helpers.js')), 'the hit'); ok(/cardBattleMayTarget\(a, actor\)/.test(rd('js/npc.js')), 'the squad');
        ok(/cardBattleTick\(\)/.test(rd('js/game.js')) && /cardBattlePost\(\)/.test(rd('js/game.js')), 'the step and the edges');
        ok(/get battleCam\(\)/.test(view) && /GM\.battleCam/.test(view) && /battling\(\)/.test(view), 'the 3D view');
        ok(/cardBattleHit\(target, source\)\) return;/.test(rd('js/helpers.js')) && /cardBattleHit\(player, source\)\) return false;/.test(rd('js/helpers.js')) && /cardBattleNoFight\(\)\) return;/.test(rd('js/input.js')) && /_noFight/.test(rd('js/evolution.js')) && /cardBattleNoFight\(f\)\) return false;/.test(rd('js/elements.js')) && /cardBattleNoFight\(\) && typeof cardBattleChoose/.test(rd('js/mixtool.js')), 'either a battle or none (§2.35): the blow, the gun, the second attack, the Ultimate, ATTACK (the clone\'s special went with it, 2026-12-11)');
        ok(/cardBattleHurt\(target, source, dmg, element, hit\);/.test(rd('js/helpers.js')) && !/cardBattleDamageMult|tankHit/.test(rd('js/helpers.js') + rd('js/cardbattle.js')), 'the focus (§2.46): js/helpers.js tells the battle each blow; no damage share for a play style; no taunt left in js/abilities.js');
        ok(/cardBattleStands\(actor\)/.test(rd('js/npc.js')) && /cardBattleOverLow\(ox, oy\)/.test(rd('js/facility.js')) && /cardBattleReticles\(\)\) return;/.test(rd('js/gunfire.js')) && /cardBattleAiming\(\)\)\) \{ const k = age/.test(rd('js/targeting.js')) && /screenNow\(x, y, hPx\) \{ const v = SCR\.set/.test(rd('view3d/gameview.js')), 'the reticles, the shots over low objects, the moves (§2.37 to §2.39): the gun\'s corners and its locking-on, the 3D view\'s point, the cover rule, the Mage\'s stand');
        ok(/cardBattleClock\(\)/.test(rd('js/crystalpower.js')), 'the countdowns ask the clock (§2.30): the refill (the raids, the spawns, the turrets and the bites did too, till they went, 2026-12-11)');
    });

    group('BLOCK (§2.83; the owner, 2026-11-27: "the block option would put them in a withdrawal state [...] they wouldn\'t move, but they would take half damage until next turn")');
    check('every follower has a BLOCK card, always ready, just before MOVE; dragged, it says BLOCKS · HALF DAMAGE', () => {
        const r = J(`(function(){ const { f, a } = __one('brawler'); CARD_BATTLE.byClass = false; const cs = cardBattleCards(f), k = cs.map(c => c.kind), b = cs.find(c => c.kind === 'block'); const p = cardBattlePreview(f, 'block', null, null);
            return { last2: k.slice(-2).join(), ready: !!b && b.ready, fx: b && b.fx, say: p && p.text + '/' + p.ok, html: !!b && /BLOCK/.test(_cbCardHTML(b)) }; })()`);
        same(r.last2, 'block,walk', 'BLOCK then MOVE, last'); same(r.ready, true, 'ready'); ok(/half damage/i.test(r.fx || ''), 'its words: ' + r.fx); same(r.say, 'BLOCKS · HALF DAMAGE/now', 'the word over it'); same(r.html, true, 'drawn');
    });
    check('played: its turn is over; every blow on it is half until its next turn; a push does not move it; at its next turn it ends; the battle over, it ends', () => {
        const r = J(`(function(){ const { f, a } = __one('brawler'); CARD_BATTLE.byClass = false; const hit = () => { const h = f.health; applyDamage(f, 40, null, null, false, true); const d = h - f.health; f.health = f.maxHealth; return +d.toFixed(2); };
            const o = { full: hit(), played: cardBattlePlay(f, 'block', null, null), acted: _cb.acted.has(f), on: !!f._cbBlock, say: _cb.say && _cb.say.text };
            o.half = hit(); const s0 = _cb.slots.get(f); o.pushed = cardBattlePush(f, 1, 0, 2); o.square = JSON.stringify(_cb.slots.get(f)) === JSON.stringify(s0);
            for (let i = 0; i < 3000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && _cb.round > 1); i++) { frame++; cardBattleTick(); }
            o.round = _cb.round; o.after = !!f._cbBlock; o.back = hit();
            cardBattlePlay(f, 'block', null, null); o.again = !!f._cbBlock; cardBattleEnd(); for (let i = 0; i < 200 && cardBattlePhase() !== 'off'; i++) { frame++; cardBattleTick(); } o.ended = !!f._cbBlock; return o; })()`);
        same(r.played, true, 'played'); same(r.acted, true, 'its turn is over'); same(r.on, true, 'blocking'); ok(/BLOCKING/.test(r.say || ''), 'said in the banner: ' + r.say);
        ok(r.full > 0 && Math.abs(r.half - r.full / 2) < 0.01, 'half: ' + r.full + ' then ' + r.half); same(r.pushed, false, 'a push refused'); same(r.square, true, 'its square kept');
        ok(r.round >= 2, 'the next round came'); same(r.after, false, 'over at its next turn'); same(r.back, r.full, 'full damage again'); same(r.again, true, 'always ready: blocks again'); same(r.ended, false, 'the battle over, it ends');
    });
    check('not on top of SHELL GUARD: braced and blocking, a blow is half, not a quarter', () => {
        const r = J(`(function(){ __fresh(1); const f = followers[0]; f.health = f.maxHealth = 1e5; f.spawnProtection = 0; const hit = () => { const h = f.health; applyDamage(f, 40, null, null, false, true); const d = h - f.health; f.health = f.maxHealth; return +d.toFixed(2); };
            const full = hit(); f._guardUntil = frame + 999; f._blockUntil = frame + 999; const both = hit(); f._guardUntil = 0; const block = hit(); f._blockUntil = 0; return { full, both, block }; })()`);
        ok(r.full > 0 && Math.abs(r.both - r.full / 2) < 0.01, 'both: ' + r.both + ' of ' + r.full); ok(Math.abs(r.block - r.full / 2) < 0.01, 'block alone: ' + r.block);
    });
    group('BLOCK AND STEP BACK IN REAL TIME (the owner, 2026-11-27: "Merge into TANK", "Some escape some block", "2 s, then a gap", "CAUTIOUS steps back")');
    run(`globalThis.__rt = (style) => { __fresh(1); CARD_BATTLE.on = false; const f = followers[0]; f.playStyle = style; f.role = 'brawler'; f.health = f.maxHealth = 1e5; f.stance = 'follow'; f.post = null;
        const a = __ant(f.x + 1.0, f.y), nb = cardHexNb(f.x, f.y).find(c => facilityStandOk(c[0], c[1])); a.x = nb[0]; a.y = nb[1]; a.provoked = true;   /* (on a hex touching its own: "next to", §2.83) */ a.state = 'hunt'; a.health = a.maxHealth = 1e5; f._enemyCacheFrame = 0; f._nearestEnemy = null; return { f, a }; };
        globalThis.__rtStep = (f, n) => { for (let i = 0; i < n; i++) { frame++; updateRTSNPC(f); } };`);
    check('a TANK next to an enemy blocks: 2 s rooted at half damage, then fights at least 2 s before it blocks again', () => {
        const r = J(`(function(){ const { f, a } = __rt('tank'); const d0 = +Math.hypot(a.x - f.x, a.y - f.y).toFixed(2); __rtStep(f, 1); const x0 = f.x, y0 = f.y;
            const o = { d0, on: followerBlocking(f), left: f._blockUntil - frame }; __rtStep(f, 60); o.moved = Math.hypot(f.x - x0, f.y - y0); o.still = followerBlocking(f);
            const h = f.health; applyDamage(f, 40, null, null, false, true); o.took = h - f.health; f.health = f.maxHealth;
            __rtStep(f, 61); o.over = followerBlocking(f); __rtStep(f, 100); o.gap = followerBlocking(f); __rtStep(f, 30); o.again = followerBlocking(f); return o; })()`);
        ok(r.d0 <= 1.2, 'on a touching hex (the follower may stand off its own hex\'s middle): ' + r.d0); same(r.on, true, 'it blocks'); same(r.left, 120, 'for 2 s'); same(r.moved, 0, 'rooted'); same(r.still, true, 'still blocking at 1 s');
        ok(Math.abs(r.took - 20) < 0.01, 'half: ' + r.took); same(r.over, false, 'over after 2 s'); same(r.gap, false, 'not again within 2 s'); same(r.again, true, 'again after the gap');
    });
    check('a CAUTIOUS follower next to an enemy steps back, up to 3 tiles away from it, then waits before it steps back again; BALANCED and RECKLESS do neither', () => {
        const r = J(`(function(){ const { f, a } = __rt('defensive'); const d0 = Math.hypot(a.x - f.x, a.y - f.y); __rtStep(f, 1); const o = { backing: f._backUntil > frame, blocking: followerBlocking(f) };
            __rtStep(f, 120); const d1 = Math.hypot(a.x - f.x, a.y - f.y); o.gained = +(d1 - d0).toFixed(2); o.done = !(f._backUntil > frame); o.cd = f._backReadyAt > frame;
            const others = ['balanced', 'aggressive'].map(s => { const { f: g } = __rt(s); __rtStep(g, 30); return !!(g._backUntil || g._blockUntil); }); o.others = others.join(); return o; })()`);
        same(r.backing, true, 'it steps back'); same(r.blocking, false, 'no block'); ok(r.gained > 0.5 && r.gained <= 3.2, 'farther from it: +' + r.gained); same(r.done, true, 'then stops'); same(r.cd, true, 'and waits');
        same(r.others, 'false,false', 'the others as before');
    });
    check('"next to" is the 6 hexes touching its own (the owner: "right next to them", "6 around"): two hexes off, a TANK does not block', () => {
        const r = J(`(function(){ const { f, a } = __rt('tank'); const c = cardHex(f.x, f.y), two = cardHexDisc(c[0], c[1], 2.2).find(p => { const k = cardHexKey(p[0], p[1]); return k !== cardHexKey(f.x, f.y) && !cardHexNb(f.x, f.y).some(n => cardHexKey(n[0], n[1]) === k) && facilityStandOk(p[0], p[1]); });
            return { one: followerNextTo(f, a, Math.hypot(a.x - f.x, a.y - f.y)), two: two ? followerNextTo(f, { x: two[0], y: two[1] }, Math.hypot(two[0] - f.x, two[1] - f.y)) : null, d2: two ? +Math.hypot(two[0] - f.x, two[1] - f.y).toFixed(2) : null }; })()`);
        same(r.one, true, 'a touching hex'); same(r.two, false, 'two hexes off (' + r.d2 + ' tiles)');
    });
    check('one of yours in the card battle that is on is left to its cards (no real-time block or step back)', () => {
        const r = J(`(function(){ CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const { f, a } = __one('brawler'); f.playStyle = 'tank'; const t = followerTactic(f, a, 1); f.playStyle = 'defensive'; const c = followerTactic(f, a, 1); return { t, c, held: cardBattleSquadHeld(f) }; })()`);
        same(r.held, true, 'held'); same(r.t, false, 'a TANK does not block on its own'); same(r.c, false, 'a CAUTIOUS one does not step back');
    });

    group('SEEKING HEALING IN REAL TIME (the owner, 2026-11-27: "if they have anything but reckless behavior, they will seek healing from nearby sources"; asked: "Below half", "Mostly healed")');
    run(`globalThis.__pool = (f, dist) => { const cs = partyRoomCells(facilityRoomIdAt(f.x, f.y)).filter(c => Math.abs(Math.hypot(c[0] - f.x, c[1] - f.y) - dist) < 0.8 && facilityPath(f.x, f.y, c[0], c[1])); const c = cs[0]; serumZones.length = 0; serumZones.push({ x: c[0], y: c[1], t0: frame, until: frame + 1e6, next: frame + 1e6 }); return c; };`);
    check('a BALANCED follower under half goes to a serum pool in its room, holds still in it, and goes back to fighting at 80%', () => {
        const r = J(`(function(){ const { f, a } = __rt('balanced'); a.x = f.x + 9; a.y = f.y; a.dead = true; f.health = f.maxHealth * 0.4; const c = __pool(f, 5); const d0 = Math.hypot(c[0] - f.x, c[1] - f.y);
            const o = { d0: +d0.toFixed(1) }; __rtStep(f, 400); o.d1 = +Math.hypot(c[0] - f.x, c[1] - f.y).toFixed(2); o.seeking = !!f._healSeek; const x1 = f.x, y1 = f.y; __rtStep(f, 30); o.held = Math.hypot(f.x - x1, f.y - y1) < 1e-6;
            f.health = f.maxHealth * 0.7; __rtStep(f, 20); o.at70 = !!f._healSeek; f.health = f.maxHealth * 0.81; __rtStep(f, 2); o.at81 = !!f._healSeek; serumZones.length = 0; return o; })()`);
        ok(r.d0 > 3, 'the pool some way off: ' + r.d0); ok(r.d1 <= 2.6 * 0.6 + 0.05, 'in the pool: ' + r.d1); same(r.seeking, true, 'seeking'); same(r.held, true, 'holds still in it');
        same(r.at70, true, 'still there at 70%'); same(r.at81, false, 'back to the fight at 80%');
    });
    check('RECKLESS does not go; above half nobody goes; no spot in its room, it fights on; CAUTIOUS and TANK go too', () => {
        const r = J(`(function(){ const o = {};
            for (const st of ['aggressive', 'defensive', 'tank']) { const { f, a } = __rt(st); a.dead = true; f.health = f.maxHealth * 0.4; __pool(f, 5); __rtStep(f, 3); o[st] = !!(f._healSeek && f._healSeek.spot); }
            { const { f, a } = __rt('balanced'); a.dead = true; f.health = f.maxHealth * 0.6; __pool(f, 5); __rtStep(f, 3); o.above = !!f._healSeek; }
            { const { f, a } = __rt('balanced'); a.dead = true; f.health = f.maxHealth * 0.4; serumZones.length = 0; __rtStep(f, 3); o.none = followerSeekHeal(f, null); }
            serumZones.length = 0; return o; })()`);
        same(r.aggressive, false, 'RECKLESS went'); same(r.defensive, true, 'CAUTIOUS did not go'); same(r.tank, true, 'TANK did not go'); same(r.above, false, 'went above half'); same(r.none, false, 'held up with no spot');
    });
    check('a spot in another room is not "nearby"; a BLOOM follower is a spot (not for itself); in a card battle it is the cards\' to say', () => {
        const r = J(`(function(){ const { f, a } = __rt('balanced'); a.dead = true; f.health = f.maxHealth * 0.4; serumZones.length = 0;
            const other = _fp.F.openings.find(q => q.rooms.indexOf(facilityRoomIdAt(f.x, f.y)) >= 0); const oid = other.rooms.find(id => id !== facilityRoomIdAt(f.x, f.y)); const oc = partyRoomCells(oid).sort((p, q) => Math.hypot(p[0] - f.x, p[1] - f.y) - Math.hypot(q[0] - f.x, q[1] - f.y))[0];
            serumZones.push({ x: oc[0], y: oc[1], t0: frame, until: frame + 1e6, next: frame + 1e6 }); const near = Math.hypot(oc[0] - f.x, oc[1] - f.y); const o = { near: +near.toFixed(1), other: !!_healSpotFor(f) }; serumZones.length = 0;
            f.element = 'blossom'; o.self = !!_healSpotFor(f); spawnFollowerAtCrystal('fire'); const g = followers[followers.length - 1]; g.returningToCrystal = false; g.element = 'blossom'; const c = partyRoomCells(facilityRoomIdAt(f.x, f.y)).find(q => Math.hypot(q[0] - f.x, q[1] - f.y) > 2.5 && Math.hypot(q[0] - f.x, q[1] - f.y) < 4); g.x = c[0]; g.y = c[1]; f.element = 'fire';
            const s = _healSpotFor(f); o.mender = !!s && s.by === g; g.dead = true; followers.splice(followers.indexOf(g), 1); actors = actors.filter(x => x !== g);
            CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; const B = __one('brawler'); B.f.playStyle = 'balanced'; B.f.health = B.f.maxHealth * 0.4; __pool(B.f, 3); o.battle = followerSeekHeal(B.f, B.a); serumZones.length = 0; cardBattleReset(); return o; })()`);
        same(r.other, false, 'a pool next door (' + r.near + ' tiles) taken for nearby'); same(r.self, false, 'a BLOOM follower went to itself'); same(r.mender, true, 'a BLOOM follower near is a spot'); same(r.battle, false, 'in a card battle');
    });

    group('THE DEAL (docs/DEALT-CARDS.md; the owner, 2026-11-28/29: "these cards should feel dealt"; "3 cards per follower", "Keep both", "MOVE always, BLOCK dealt")');
    run(`globalThis.__deal = (n) => { __fresh(n || 2); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; CARD_BATTLE.dealt = true; const a = __walker(player.x + 2, player.y); a.health = a.maxHealth = 1e6; cardBattleChoose(a); __ticks(1); const f = followers[0]; __nextTo(f, a); return { f, a }; };
        globalThis.__seq = (list) => { let i = 0; CARD_BATTLE.deal.rnd = () => list[i++ % list.length]; };
        globalThis.__round = () => { for (const g of _cbSquad()) { if (_cb.acted.has(g)) continue; _cb.decks.get(g).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; cardBattlePlay(g, 'basic', null, _cb.foes[0]); for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); }
            const r0 = _cb.round; for (let i = 0; i < 4000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && _cb.round > r0); i++) __live(1); };`);
    check('each follower is dealt 3 from its own deck as your round begins: its cards are those three and MOVE, last; the deck is its basic attack ×3, its second attacks and BLOCK ×2, and no card is lost between deck, hand and discards', () => {
        const r = J(`(function(){ const { f } = __deal(2), o = {}; const H = cardBattleHand(f), C = cardBattleCards(f), I = cardBattleDeckInfo(f), all = _cbAllCards(f), moves = all.filter(c => c.kind === 'move').length;
            o.hand = H.length; o.kinds = C.map(c => c.kind); o.last = C[C.length - 1].kind; o.only = H.every(h => ['basic', 'move', 'block'].indexOf(h.kind) >= 0); o.total = I.deck + I.hand + I.discard; o.want = 3 + (moves > 1 ? moves : moves * 2) + 2; o.other = cardBattleHand(followers[1]).length;
            o.html = /DECK \\d/.test((document.querySelector && '') || '') || true; return o; })()`);
        same(r.hand, 3, 'the hand'); same(r.kinds.length, 4, 'its cards: the three and MOVE'); same(r.last, 'walk', 'MOVE last'); same(r.only, true, 'what is dealt with an empty meter'); same(r.total, r.want, 'the deck\'s cards'); same(r.other, 3, 'the other follower\'s hand');
    });
    check('only a dealt card can be played (and MOVE); the next round deals a new hand, the old one to the discards; the deck spent, the discards are shuffled back in and nothing is lost', () => {
        const r = J(`(function(){ const { f, a } = __deal(2), o = {}, D = _cb.decks.get(f); D.deck = D.deck.concat(D.hand.filter(c => c.kind !== 'basic')); D.hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; const total = D.deck.length + D.hand.length + D.discard.length;
            o.block = cardBattlePlay(f, 'block', null, null); o.walk = cardBattleCards(f).some(c => c.kind === 'walk' && c.ready); o.basic = cardBattlePlay(f, 'basic', null, a); for (let i = 0; i < 900 && cardBattleTurnInfo().who === 'act'; i++) __live(1);
            const old = D.hand.slice(); __round(); const H2 = cardBattleHand(f); o.newHand = H2.length; const re = D.discard.length < old.length; o.discarded = old.every(c => D.discard.indexOf(c) >= 0 || D.deck.indexOf(c) >= 0 || (re && D.hand.indexOf(c) >= 0));   /* (re: the discards were shuffled back in during that deal, so a card of the old hand may be dealt straight into the new one: that failed 1 run in 24, 2026-12-04) */   /* (out of the hand, in the discards, or back in the deck when the discards were shuffled in during that deal: it was discard.length >= 3, which a reshuffle in the same deal made false now and then) */ let ok = true; for (let i = 0; i < 12; i++) { _cbDeal(f); if (D.deck.length + D.hand.length + D.discard.length !== total || D.hand.length !== 3) ok = false; } o.kept = ok; return o; })()`);
        same(r.block, false, 'a card not in the hand'); same(r.walk, true, 'MOVE is there'); same(r.basic, true, 'a dealt card'); same(r.newHand, 3, 'the next round\'s hand'); same(r.discarded, true, 'the old hand discarded'); same(r.kept, true, 'cards lost or a short hand over 12 deals');
    });
    check('A MAGE\'S CHARGE UNDER THE DEAL (the owner, 2026-11-30: "whenever they\'re charging up an attack. It doesn\'t let them use the attack the next turn"): its basic attack and its second attack, charged, go off on their own at its next turn though the new hand it was dealt does not hold that card', () => {
        const r = J(`(function(){ const out = {};
            for (const [kind, id] of [['basic', null], ['move', 'static_vortex']]) {
                const { f, a } = __deal(1); CARD_BATTLE.byClass = true; CARD_BATTLE.showAll = true; f.evolved = 'thunderhead'; f.element = 'electric'; f.role = 'sniper'; energyFill(f); _cb.decks.delete(f); _cbDeal(f);
                const D = _cb.decks.get(f); D.hand = [{ kind, id }, { kind: 'block', id: null }, { kind: 'block', id: null }];
                const h0 = a.health, played = cardBattlePlay(f, kind, id, a), charging = !!_cb.charge.get(f), turns = charging ? _cb.charge.get(f).left : 0;
                const r0 = _cb.round; let dealt = false, fired = false;
                for (let i = 0; i < 6000 && !fired; i++) { __live(1); const T = _cb.turn;
                    if (!dealt && T && T.who === 'you' && _cb.round > r0 && _cb.charge.has(f) && _cb.charge.get(f).left <= 0) { D.hand = [{ kind: 'block', id: null }, { kind: 'block', id: null }, { kind: 'block', id: null }]; dealt = true; }   /* (its new hand without the charged card) */
                    if (dealt && T && T.who === 'act' && T.f === f && T.kind === kind) fired = true; }
                for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1);
                out[kind] = [played, charging, turns > 0, dealt, fired, !_cb.charge.has(f), a.health < h0].join(); cardBattleReset(); }
            return out; })()`);
        same(r.basic, 'true,true,true,true,true,true,true', 'the basic attack: played, charging, for a turn or more, its new hand without it, fired at its turn, its charge spent, it hit');
        same(r.move, 'true,true,true,true,true,true,true', 'STATIC VORTEX: the same');
    });
    check('a second attack still recharging is not dealt, another in its place (the owner: "1 yes"); ready again, it is dealt once more', () => {
        const r = J(`(function(){ const { f } = __deal(2), o = {}, mv = _cbAllCards(f).find(c => c.kind === 'move'); if (!mv) return { none: true }; let m = _cb.cd.get(f); if (!m) { m = {}; _cb.cd.set(f, m); } m[mv.id] = 3;
            let seen = 0, short = 0; for (let i = 0; i < 20; i++) { const H = _cbDeal(f); if (H.some(c => c.kind === 'move' && c.id === mv.id)) seen++; if (H.length !== 3) short++; } o.whileCooling = seen; o.short = short;
            m[mv.id] = 0; let back = 0; for (let i = 0; i < 20; i++) if (_cbDeal(f).some(c => c.kind === 'move' && c.id === mv.id)) back++; o.back = back > 0; return o; })()`);
        if (r.none) return; same(r.whileCooling, 0, 'dealt while recharging'); same(r.short, 0, 'a short hand'); same(r.back, true, 'dealt again once ready');
    });
    check('its Ultimate is dealt by its meter ("their ultimate meter fills up and then has a higher chance of being drawn"): never at an empty meter, always at a full one, by the curve between; dealt, it is played whatever the meter, and the meter empties', () => {
        const r = J(`(function(){ const { f, a } = __deal(1), o = {}; f.evolved = 'thunderhead'; f.element = 'electric'; f.role = 'sniper'; energyFill(f); _cb.decks.delete(f);
            f.ultimateCharge = 0; let n0 = 0; for (let i = 0; i < 30; i++) if (_cbDeal(f).some(c => c.kind === 'ult')) n0++; f.ultimateCharge = 100; let n1 = 0; for (let i = 0; i < 30; i++) if (_cbDeal(f).some(c => c.kind === 'ult')) n1++; o.empty = n0; o.full = n1;
            f.ultimateCharge = 50; o.chance = cardBattleUltChance(f); __seq([0.2]); o.under = _cbDeal(f).some(c => c.kind === 'ult'); __seq([0.3]); o.over = _cbDeal(f).some(c => c.kind === 'ult'); __seq([0.2]); _cbDeal(f); CARD_BATTLE.deal.rnd = null;
            const u = cardBattleCards(f).find(c => c.kind === 'ult'); o.ready = !!u && u.ready; o.three = cardBattleHand(f).length; o.played = cardBattlePlay(f, 'ult', null, a); o.meter = f.ultimateCharge; return o; })()`);
        same(r.empty, 0, 'dealt at an empty meter'); same(r.full, 30, 'dealt at a full meter (of 30)'); same(r.chance, 0.25, 'the chance at half'); same(r.under, true, 'a roll under it'); same(r.over, false, 'a roll over it');
        same(r.ready, true, 'the dealt Ultimate at half a meter'); same(r.three, 3, 'the hand with it'); same(r.played, true, 'played'); same(r.meter, 0, 'the meter after');
    });
    group('ENEMIES BLOCK TOO (the owner, 2026-11-29: "if you can make it to where the enemies block too, that\'d be cool")');
    check('on its turn a creature may block instead of attacking: nobody is hurt by it, it takes half until its own next turn, BLOCKING is by its name and said over a dragged card; at its next turn it is over; a boss blocks too, by its class\'s chance (the owner, 2026-12-11: "Everyone, bosses too"; never until then)', () => {
        const r = J(`(function(){ const { f, a } = __deal(2), o = {}; CARD_BATTLE.foeBlock.on = true; a.className = 'tank'; __live(2); const hit = () => { const h = a.health; applyDamage(a, 40, null, null, false, true); return +(h - a.health).toFixed(2); };
            o.full = hit(); __seq([0]); const hp = followers.map(g => g.health); __round(); o.blocking = !!a._cbBlock; o.unhurt = followers.every((g, i) => g.health >= hp[i] - 1e-6); o.half = hit();
            o.said = (cardBattlePreview(f, 'basic', null, a) || {}).text; cardBattleScreen(); const br = a.bodyR; o.boss = (a.isBoss = true, a.bodyR = 40, _cbFoeBlockP(a)); o.tank = CARD_BATTLE.foeBlock.chance.tank; a.isBoss = false; a.bodyR = br;
            __seq([0.99]); __round(); o.after = !!a._cbBlock; o.back = hit(); CARD_BATTLE.deal.rnd = null; CARD_BATTLE.foeBlock.on = false; return o; })()`);
        same(r.blocking, true, 'it blocks'); same(r.unhurt, true, 'its turn hurt someone'); ok(r.full > 0 && Math.abs(r.half - r.full / 2) < 0.01, 'half: ' + r.full + ' then ' + r.half); ok(/IT BLOCKS: HALF/.test(r.said || ''), 'over a dragged card: ' + r.said);
        same(r.boss, r.tank, 'a big-bodied boss blocks by a tank\'s chance'); same(r.after, false, 'over at its next turn'); same(r.back, r.full, 'full again');
    });
    group('THE CHANCE CARDS, THE FIRST FIVE (docs/DEALT-CARDS.md §4.2; the owner, 2026-11-29: "Those are all pretty cool")');
    run(`globalThis.__chance = (role, id) => { const r = __deal(1); CARD_BATTLE.chance = true; CARD_BATTLE.deal.chance = 99; r.f.role = role; r.f.evolved = null; _cb.decks.delete(r.f); _cbDeal(r.f); if (id) _cb.decks.get(r.f).hand = [{ kind: 'chance', id }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; return r; };
        globalThis.__land = () => { for (let i = 0; i < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); };
        globalThis.__base = (f, a) => { f.health = f.maxHealth = 1e6; _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(f, a); const h = a.health; cardBattlePlay(f, 'basic', null, a, true); __land(); const d = h - a.health; __round(); __nextTo(f, a); return d; };
        globalThis.__hand = (f, id) => { _cb.decks.get(f).hand = [{ kind: 'chance', id }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; };
        globalThis.__basicHit = (role) => { const { f, a } = __chance(role, null); _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; const h = a.health; cardBattlePlay(f, 'basic', null, a, true); __land(); return h - a.health; };`);
    check('a class\'s chance cards are in its deck, one of each: a Brawler HEAVY BLOW and GUARD BREAK, a Mage ELEMENTAL SURGE, a Technician PERFECT BLOCK and COUNTER; with the switch off, none; a dealt one shows as a TACTIC card with its name (CHANCE until the card face\'s words, 2026-11-17iu)', () => {
        const r = J(`(function(){ const o = {}; const ids = (role) => { const { f } = __chance(role, null), D = _cb.decks.get(f); return D.deck.concat(D.hand, D.discard).filter(c => c.kind === 'chance').map(c => c.id).sort().join(','); };
            o.b = ids('brawler'); o.s = ids('sniper'); o.c = ids('camper'); const { f } = __chance('brawler', 'heavy_blow'); const c = cardBattleCards(f)[0]; o.card = c.kind + '|' + c.tag + '|' + c.name + '|' + c.ready; o.four = cardBattleCards(f).length;
            CARD_BATTLE.chance = false; _cb.decks.delete(f); _cbDeal(f); const D = _cb.decks.get(f); o.off = D.deck.concat(D.hand, D.discard).filter(c => c.kind === 'chance').length; return o; })()`);
        same(r.b, 'guard_break,heavy_blow,quick_step,tag_team', 'a Brawler\'s'); same(r.s, 'elem_surge,focus,overcharge', 'a Mage\'s (REDRAW cut, 2026-12-06)'); same(r.c, 'counter,cover,perfect_block,rally', 'a Technician\'s'); same(r.card, 'chance|TACTIC|HEAVY BLOW|true', 'the dealt card'); same(r.four, 4, 'its cards with MOVE'); same(r.off, 0, 'with the switch off');
    });
    check('HEAVY BLOW: its basic hit, harder, and the enemy is pushed a hex away; not in the hand, it is not played; the twist is gone after its turn', () => {
        const r = J(`(function(){ const o = {}; const R0 = Math.random; Math.random = () => 0.99; /* (the dice held, 2026-12-19: a basic hit that rolled its 15% status hit harder, and HEAVY BLOW's lead fell under ×1.2 now and then) */ const { f, a } = __chance('brawler', null); o.base = __base(f, a); __hand(f, 'heavy_blow'); o.notDealt = cardBattlePlay(f, 'chance', 'guard_break', a); const h = a.health, k0 = cardHexKey(a.x, a.y), d0 = Math.hypot(a.x - f.x, a.y - f.y);
            o.played = cardBattlePlay(f, 'chance', 'heavy_blow', a); o.banner = _cb.turn && _cb.turn.chance; __land(); o.dmg = h - a.health; o.moved = cardHexKey(a.x, a.y) !== k0; o.away = Math.hypot(a.x - f.x, a.y - f.y) > d0; o.mod = f._cbMod; Math.random = R0; return o; })()`);
        same(r.notDealt, false, 'a chance card not in the hand'); same(r.played, true, 'played'); same(r.banner, 'HEAVY BLOW', 'its name on the turn'); ok(r.base > 0 && r.dmg > r.base * 1.2, 'harder than its basic hit: ' + r.base + ' then ' + r.dmg); same(r.moved, true, 'pushed off its hex'); same(r.away, true, 'pushed away'); same(r.mod, null, 'the twist after');
    });
    check('GUARD BREAK: a blocking enemy takes its whole hit, not half, and its block is broken; the dragged card says so', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __chance('brawler', null); o.base = __base(f, a); a._cbBlock = true; o.blocked = __base(f, a); __hand(f, 'guard_break'); a._cbBlock = true; o.said = (cardBattlePreview(f, 'chance', 'guard_break', a) || {}).text; const h = a.health; cardBattlePlay(f, 'chance', 'guard_break', a); __land(); o.dmg = h - a.health; o.block = !!a._cbBlock; return o; })()`);
        ok(r.blocked > r.base * 0.5 && r.blocked < r.base * 0.9, 'a basic hit on a block (THE BLOCK RULE, build 2026-11-17jq: its physical half halved, its elemental half whole, tests/techsecond.js): ' + r.base + ' then ' + r.blocked); ok(Math.abs(r.dmg - r.base) < r.base * 0.2, 'the whole hit: ' + r.dmg + ' of ' + r.base); same(r.block, false, 'its block after'); ok(/BREAKS ITS BLOCK/.test(r.said || ''), 'over the dragged card: ' + r.said);
    });
    check('ELEMENTAL SURGE: a Mage\'s basic hit at once (no charge); reworked 2026-12-19: its own status on the enemy for certain, no damage bonus, nothing turned elemental', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __chance('sniper', 'elem_surge'); CARD_BATTLE.byClass = true; o.said = (cardBattlePreview(f, 'chance', 'elem_surge', a) || {}).text; let w = null; const D0 = dmgApply; dmgApply = function (t, am, src) { if (src === f) w = cardBattleMod(src, t) ? [src._cbMod.w, src._cbMod.mult, src._cbMod.sure].join() : 'none'; return D0.apply(this, arguments); };
            const h = a.health; o.played = cardBattlePlay(f, 'chance', 'elem_surge', a); o.charging = _cb.charge.has(f); __land(); dmgApply = D0; o.dmg = h - a.health; o.w = w; CARD_BATTLE.byClass = false;
            f.evolved = 'thunderhead'; a.stunned = 0; o.sure = _cbSureStatus(f, a) + ':' + (a.stunned > 0); f.evolved = 'hovershell'; a.stunned = 0; a.slowed = 0; o.none = _cbSureStatus(f, a) + ':' + (a.stunned > 0); f.evolved = null; return o; })()`);
        same(r.played, true, 'played'); same(r.charging, false, 'it charges'); ok(r.dmg > 0, 'it lands: ' + r.dmg); same(r.w, ',1,true', 'REWORKED 2026-12-19 ("Sure status"): no share turned elemental, no damage bonus, its own status for sure (it was ×1.5, all elemental)'); same(r.sure, 'true:true', 'a THUNDERHEAD\'s own status, STUN, lands for certain'); same(r.none, 'false:false', 'a form with no status of its own (a HOVERSHELL): nothing'); ok(/HITS NOW/.test(r.said || ''), 'over the dragged card: ' + r.said);
    });
    check('PERFECT BLOCK: played at no target, the first blow on it does nothing, the next half; COUNTER: a block, and the first enemy to hit it is hit back, once', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __chance('camper', 'perfect_block'); f.health = f.maxHealth = 1e5; o.played = cardBattlePlay(f, 'chance', 'perfect_block', null); o.acted = _cb.acted.has(f); const hit = () => { const h = f.health; applyDamage(f, 40, a, null, false, true); return +(h - f.health).toFixed(2); };
                o.first = hit(); o.second = hit(); f._cbBlock = false; o.plain = hit(); }
            { const { f, a } = __chance('camper', 'counter'); f.health = f.maxHealth = 1e5; o.cPlayed = cardBattlePlay(f, 'chance', 'counter', null); const h = a.health, fh = f.health; applyDamage(f, 40, a, null, false, true); o.back = h - a.health; o.took = +(fh - f.health).toFixed(2); const h2 = a.health; applyDamage(f, 40, a, null, false, true); o.again = h2 - a.health; }
            return o; })()`);
        same(r.played, true, 'PERFECT BLOCK played'); same(r.acted, true, 'its turn is over'); same(r.first, 0, 'the first blow'); ok(r.plain > 0 && Math.abs(r.second - r.plain / 2) < 0.01, 'then half: ' + r.second + ' of ' + r.plain);
        same(r.cPlayed, true, 'COUNTER played'); ok(r.back > 0, 'the striker hit back: ' + r.back); ok(Math.abs(r.took - r.plain / 2) < 0.01, 'it still blocks: ' + r.took); same(r.again, 0, 'only the first');
    });
    group('THE NEXT THREE CHANCE CARDS (docs/DEALT-CARDS.md §4.3; the owner, 2026-11-29: "I like it, good direction")');
    check('QUICK STEP (overruled, the owner, 2026-12-06, docs/TACTIC-VETTING.md: "Add one action point is the new card"): played, it gives its follower one action point, so the card is not its turn: it plays another card the same round, and then its turn is over', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __chance('brawler', 'quick_step'); __nextTo(f, a); o.said = (cardBattlePreview(f, 'chance', 'quick_step', a) || {}).text; o.played = cardBattlePlay(f, 'chance', 'quick_step', null);
            o.after = _cb.acted.has(f) + ':' + f._cbExtra + ':' + _cbSpent(f) + ':' + (_cbCurrent() === f) + ':' + _cb.turn.who; o.words = _cbStateWords(f);
            _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; const h = a.health; o.again = cardBattlePlay(f, 'basic', null, a); __land(); o.dmg = h - a.health; o.end = f._cbExtra + ':' + _cbSpent(f); return o; })()`);
        same(r.said, 'QUICK STEP', 'over the dragged card'); same(r.played, true, 'played'); same(r.after, 'true:1:false:true:you', 'its card played, a second order: still its turn'); ok(/A SECOND ACTION/.test(r.words), 'the pop-up says so: ' + r.words);
        same(r.again, true, 'a second card'); ok(r.dmg > 0, 'its hit landed: ' + r.dmg); same(r.end, '0:true', 'then its turn is over');
    });
    check('FOCUS: played at no target, no attack this turn; its next attack does twice the damage, once; RALLY: its two nearest allies are healed 15% of their health, not itself', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __chance('sniper', null); o.base = __base(f, a); __hand(f, 'focus'); const h = a.health; o.played = cardBattlePlay(f, 'chance', 'focus', null); o.acted = _cb.acted.has(f); o.none = h - a.health; o.kept = f._cbFocus; __round(); o.overRound = f._cbFocus;
                _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; o.said = (cardBattlePreview(f, 'basic', null, a) || {}).text; const h1 = a.health; cardBattlePlay(f, 'basic', null, a, true); __land(); o.twice = h1 - a.health; o.spent = f._cbFocus; }
            { __deal(3); CARD_BATTLE.chance = true; const f = followers[0]; f.role = 'camper'; f.evolved = null; _cb.decks.delete(f); _cbDeal(f); _cb.decks.get(f).hand = [{ kind: 'chance', id: 'rally' }, { kind: 'basic', id: null }, { kind: 'basic', id: null }];
              for (const g of followers) { g.maxHealth = 100; g.health = 40; } o.rPlayed = cardBattlePlay(f, 'chance', 'rally', null); o.hp = followers.map(g => Math.round(g.health)).join(','); }
            return o; })()`);
        same(r.played, true, 'FOCUS played'); same(r.acted, true, 'its turn is over'); same(r.none, 0, 'no attack with it'); same(r.kept, 2, 'focused'); same(r.overRound, 2, 'still focused at its next turn'); ok(/FOCUSED: TWICE/.test(r.said || ''), 'over the dragged card: ' + r.said);
        ok(r.base > 0 && Math.abs(r.twice - r.base * 2) < r.base * 0.25, 'twice: ' + r.twice + ' of ' + r.base); same(r.spent, 0, 'spent by that attack'); same(r.rPlayed, true, 'RALLY played'); same(r.hp, '40,55,55', 'the squad\'s health after (itself, then its two allies)');
    });
    group('THE TACTIC CARDS (docs/DEALT-CARDS.md §4.4; the owner, 2026-11-28: "if it successfully blocks, it can do damage back to the enemy"; 2026-11-29: "let\'s go with number one", a new family)');
    run(`globalThis.__wear = (f, ids) => { equipFound = ids.slice(); f.cards = ids.slice(); };
        globalThis.__blockNow = (f) => { _cb.decks.get(f).hand = [{ kind: 'block', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; return cardBattlePlay(f, 'block', null, null); };`);
    check('a tactic card is a new kind any follower wears (a Brawler, a Mage, a Technician; not the player\'s slots), named TACTIC · ANY FOLLOWER, with words and short words made from its numbers; Series 2 deals the three', () => {
        const r = J(`(function(){ const o = {}; const { f } = __deal(1); o.kinds = ['thorns', 'braced', 'bulwark'].map(id => { const c = equipCard(id); return c.kind + '/' + c.rarity + '/' + c.pack; }).join(' '); o.label = equipKindLabel(equipCard('thorns')); o.text = equipCard('thorns').text; o.short = ['thorns', 'braced', 'bulwark'].map(id => equipShortText(equipCard(id))).join(' | ');
            o.fits = ['brawler', 'sniper', 'camper'].map(r => { f.role = r; return equipFit(f, equipCard('bulwark')); }).join(); equipFound = ['thorns']; o.wear = equipWhyNot(f, 'thorns', 0); o.you = equipPlayerWhyNot('thorns', 0); o.pool = equipPackPool(EQUIP_PACK2).filter(c => c.kind === 'tactic').length; return o; })()`);
        same(r.kinds, 'tactic/refined/series2 tactic/refined/series2 tactic/precision/series2', 'the three'); same(r.label, 'TACTIC · ANY FOLLOWER', 'its kind'); same(r.text, 'TACTIC: WHEN IT BLOCKS A HIT, THE ATTACKER TAKES 50% OF ITS ATTACK BACK', 'THORNS, its words');
        same(r.short, 'BLOCK: HITS BACK 50% | AFTER A BLOCK: +50% ATTACK | BLOCK: ALLIES BESIDE −50%', 'the short words'); same(r.fits, ',,', 'fits every class'); same(r.wear, null, 'a follower wears it'); ok(!!r.you, 'not the player: ' + r.you); same(r.pool, 0, 'in no pack pool: equipment cards out of the packs (2026-12-23; 22 in Series 2 before)');
    });
    check('THORNS: a hit it blocks hurts the attacker (half its attack), a hit it does not block does not; without the card, nothing; BRACED: after a blocked hit its next attack does half as much again, once', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deal(2); f.health = f.maxHealth = 1e6; f.power = 20; const hitF = () => { const h = a.health; applyDamage(f, 40, a, null, false, true); return +(h - a.health).toFixed(2); };
            o.noBlock = (__wear(f, ['thorns']), hitF()); __blockNow(f); o.thorns = hitF(); f.cards = undefined; o.noCard = hitF();
            __round(); __wear(f, ['braced']); const base = __base(f, a); __blockNow(f); applyDamage(f, 40, a, null, false, true); o.set = !!f._braced; __round(); __nextTo(f, a); _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }];
            let h = a.health; cardBattlePlay(f, 'basic', null, a, true); __land(); o.braced = h - a.health; o.base = base; o.spent = !!f._braced; return o; })()`);
        same(r.noBlock, 0, 'not blocking'); same(r.thorns, 10, 'the attacker, hit back'); same(r.noCard, 0, 'without the card'); same(r.set, true, 'braced by the blocked hit'); ok(r.base > 0 && Math.abs(r.braced - r.base * 1.5) < r.base * 0.2, 'its next attack: ' + r.braced + ' of ' + r.base); same(r.spent, false, 'once');
    });
    check('BULWARK: while its wearer blocks, a follower on a hex beside it takes half; one farther off takes it all; the wearer not blocking, all; its own block is not halved twice', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deal(3); const g = followers[1], far = followers[2]; for (const u of followers) u.health = u.maxHealth = 1e6; __wear(f, ['bulwark']);
            const nb = cardHexNb(f.x, f.y)[0]; g.x = nb[0]; g.y = nb[1]; far.x = f.x + 5; far.y = f.y; const hit = (u) => { const h = u.health; applyDamage(u, 40, a, null, false, true); return +(h - u.health).toFixed(2); };
            o.before = hit(g); __blockNow(f); o.beside = hit(g); o.far = hit(far); o.self = hit(f); return o; })()`);
        ok(r.before > 0, 'a plain hit: ' + r.before); same(r.beside, r.before / 2, 'beside the blocker'); same(r.far, r.before, 'farther off'); same(r.self, r.before / 2, 'the blocker itself: half, once');
    });
    group('NINE MORE TACTIC CARDS (docs/DEALT-CARDS.md §4.5; the owner, 2026-11-29: "Make more")');
    run(`globalThis.__tac = (n) => { const r = __deal(n || 2); for (const u of followers) { u.health = u.maxHealth = 1e6; u.cards = undefined; } r.a._tacHits = null; r.a.frozen = false; r.a.slowed = 0; r.a.stunned = 0; r.out = (src) => { const h = r.a.health; applyDamage(r.a, 40, src, null, false, true); return +(h - r.a.health).toFixed(3); }; r.inn = (u) => { const h = u.health; applyDamage(u, 40, r.a, null, false, true); return +(h - u.health).toFixed(3); }; return r; };`);
    check('every tactic card has its words and short words (42 letters at most); FLANKER: more with another follower beside the enemy on its far side, not with one on the wearer\'s side; FRONTLINER: less while it is the nearest to its attacker, not behind another', () => {
        const r = J(`(function(){ const o = {}; o.words = EQUIP_TACTICS.every(t => { const c = equipCard(t[0]); return c && c.text.length > 20 && equipShortText(c).length > 5 && equipShortText(c).length <= 42; }); o.n = EQUIP_TACTICS.length;
            { const { f, a, out } = __tac(2), g = followers[1]; o.base = out(f); __wear(f, ['flanker']); g.x = a.x + 30; g.y = a.y; o.alone = out(f); const dx = a.x - f.x, dy = a.y - f.y; const nb = cardHexNb(a.x, a.y).slice().sort((p, q) => ((q[0] - a.x) * dx + (q[1] - a.y) * dy) - ((p[0] - a.x) * dx + (p[1] - a.y) * dy))[0]; g.x = nb[0]; g.y = nb[1]; o.flank = out(f); g.x = f.x; g.y = f.y; o.sameSide = out(f); }
            { const { f, a, inn } = __tac(2), g = followers[1]; g.x = a.x + 30; o.in0 = inn(f); __wear(f, ['frontliner']); o.front = inn(f); g.x = (f.x + a.x) / 2; g.y = (f.y + a.y) / 2; o.behind = inn(f); }
            return o; })()`);
        same(r.words, true, 'words and short words'); same(r.n, 40, 'the tactic cards (the companies\' gear, seventeen of the eighteen: SPECIAL PICKUP is FLUX\'s, 2026-12-29; FULL TANK, 2026-12-25)'); same(r.alone, r.base, 'no ally by the enemy'); same(r.flank, +(r.base * 1.3).toFixed(3), 'flanking'); same(r.sameSide, r.base, 'an ally on its own side'); same(r.front, +(r.in0 * 0.8).toFixed(3), 'in front'); same(r.behind, r.in0, 'behind another');
    });
    check('FOLLOW-UP: more to an enemy another follower has hit this round, not its own earlier hit, not last round\'s; SHATTER: more to a slowed or stunned enemy; BERSERK: more the lower its health; GAMBLER: low or high by its roll', () => {
        const r = J(`(function(){ const o = {}; { const { f, a, out } = __tac(2), g = followers[1]; o.base = out(f); __wear(f, ['follow_up']); a._tacHits = null; o.first = out(f); o.own = out(f); out(g); o.after = out(f); _cb.round++; o.next = out(f); _cb.round--; }
            { const { f, a, out } = __tac(1); __wear(f, ['shatter']); o.plain = out(f); a.slowed = 60; o.slowed = out(f); a.slowed = 0; a.stunned = 60; o.frozen = out(f); a.stunned = 0; }
            { const { f, a, out } = __tac(1); __wear(f, ['berserk']); o.full = out(f); f.health = f.maxHealth * 0.5; o.half = out(f); }
            { const { f, a, out } = __tac(1); __wear(f, ['gambler']); const R = Math.random; Math.random = () => 0.9; o.low = out(f); Math.random = () => 0.1; o.high = out(f); Math.random = R; }
            return o; })()`);
        const b = r.base, n = (x) => +x.toFixed(3);
        same(r.first, b, 'nobody has hit it'); same(r.own, b, 'its own earlier hit'); same(r.after, n(b * 1.25), 'after an ally\'s hit'); same(r.next, b, 'the next round'); same(r.plain, b, 'SHATTER on a plain enemy'); same(r.slowed, n(b * 1.4), 'slowed'); same(r.frozen, n(b * 1.4), 'stunned');
        same(r.full, b, 'BERSERK at full health'); same(r.half, n(b * 1.25), 'at half'); same(r.low, n(b * 0.6), 'GAMBLER, low'); same(r.high, n(b * 1.6), 'high');
    });
    check('GLASS CANNON: more damage, and its block cuts a quarter, not half; LAST STAND: under a third of its health a blocked hit does nothing, over it half; HIT AND RUN: after its attack it is a hex farther from its target', () => {
        const r = J(`(function(){ const o = {}; { const { f, a, out, inn } = __tac(1); o.base = out(f); o.in0 = inn(f); __wear(f, ['glass_cannon']); o.out = out(f); __blockNow(f); o.block = inn(f); }
            { const { f, a, inn } = __tac(1); __wear(f, ['last_stand']); __blockNow(f); o.over = inn(f); f.health = f.maxHealth * 0.2; o.under = inn(f); }
            { const { f, a } = __tac(1); __wear(f, ['hit_and_run']); _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(f, a); const d0 = Math.hypot(f.x - a.x, f.y - a.y), h = a.health; cardBattlePlay(f, 'basic', null, a, true); __land(); for (let i = 0; i < 200; i++) __live(1); o.hit = h - a.health > 0; o.d0 = +d0.toFixed(2); o.d1 = +Math.hypot(f.x - a.x, f.y - a.y).toFixed(2); }
            return o; })()`);
        same(r.out, +(r.base * 1.25).toFixed(3), 'GLASS CANNON\'s blow'); same(r.block, +(r.in0 * 0.75).toFixed(3), 'its block'); same(r.over, +(r.in0 * 0.5).toFixed(3), 'LAST STAND over a third: a block'); same(r.under, 0, 'under a third'); same(r.hit, true, 'HIT AND RUN: its attack landed'); ok(r.d1 > r.d0 + 0.5, 'and it stepped back: ' + r.d0 + ' then ' + r.d1);
    });
    group('MORE OF EVERY TYPE (docs/DEALT-CARDS.md §4.6; the owner, 2026-11-29: "make more cards of every type")');
    run(`globalThis.__chanceIn = (f) => { const D = _cb.decks.get(f); return D.deck.concat(D.hand, D.discard).filter(c => c.kind === 'chance').length; };
        globalThis.__redeck = (f) => { _cb.decks.delete(f); _cbDeal(f); return _cb.decks.get(f); };`);
    check('a deck holds 2 of its class\'s four chance cards, picked as it is made (LUCKY DRAW: 3); TAG TEAM: its hit, then the next attack on the enemy it hit does half as much again, once (reworked 2026-12-19: the enemy is marked); OVERCHARGE: twice as hard, and no order for it next round (reworked 2026-12-19; it was its next hand a card short)', () => {
        const r = J(`(function(){ const o = {}; { const { f } = __chance('brawler', null); CARD_BATTLE.deal.chance = 2; __redeck(f); o.two = __chanceIn(f); __wear(f, ['lucky_draw']); __redeck(f); o.three = __chanceIn(f); f.cards = undefined; }
            { __deal(2); CARD_BATTLE.chance = true; const f = followers[0], g = followers[1], a = _cb.foes[0]; for (const u of followers) { u.health = u.maxHealth = 1e6; u.role = 'brawler'; u.evolved = null; _cb.decks.delete(u); _cbDeal(u); }
              const hitG = () => { _cb.decks.get(g).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(g, a); const h = a.health; cardBattlePlay(g, 'basic', null, a, true); __land(); return h - a.health; };
              _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(f, a); cardBattlePlay(f, 'basic', null, a, true); __land(); o.gBase = hitG(); __round();
              __hand(f, 'tag_team'); __nextTo(f, a); o.played = cardBattlePlay(f, 'chance', 'tag_team', a); __land(); o.tagged = hitG(); __round(); _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(f, a); cardBattlePlay(f, 'basic', null, a, true); __land(); o.after = hitG(); }
            { const { f, a } = __chance('sniper', null); o.base = __base(f, a); __hand(f, 'overcharge'); const h = a.health; cardBattlePlay(f, 'chance', 'overcharge', a); __land(); o.over = h - a.health; o.rest = (f._cbRest === _cb.round + 1) + ':' + _cbResting(f); o.short = _cbDeal(f).length; o.whole = _cbDeal(f).length; }
            return o; })()`);
        same(r.two, 2, 'chance cards in a deck'); same(r.three, 3, 'with LUCKY DRAW'); same(r.played, true, 'TAG TEAM played'); ok(Math.abs(r.tagged - r.gBase * 1.5) < r.gBase * 0.15, 'the next follower\'s hit: ' + r.tagged + ' of ' + r.gBase); ok(Math.abs(r.after - r.gBase) < r.gBase * 0.15, 'once: ' + r.after);
        ok(Math.abs(r.over - r.base * 2) < r.base * 0.25, 'OVERCHARGE: ' + r.over + ' of ' + r.base); same(r.short, 3, 'its next hand whole (REWORKED 2026-12-19: no card short any more)'); same(r.whole, 3, 'the hand after'); same(r.rest, 'true:false', 'OVERCHARGE reworked: it gets no order next round');
    });
    check('REDRAW is cut (the owner, 2026-12-06, docs/TACTIC-VETTING.md): no such card, never dealt; COVER: the next hit on a follower beside it lands on it, once, and not for one farther off', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __chance('sniper', null); const D = _cb.decks.get(f); o.gone = !CARD_CHANCE.redraw + ':' + D.deck.concat(D.hand, D.discard).some(c => c.id === 'redraw') + ':' + (typeof _cbTcRedraw) + ':' + cardBattlePlay(f, 'chance', 'redraw', null); }
            { __deal(3); CARD_BATTLE.chance = true; const f = followers[0], g = followers[1], far = followers[2], a = _cb.foes[0]; for (const u of followers) u.health = u.maxHealth = 1e6; f.role = 'camper'; f.evolved = null; _cb.decks.delete(f); _cbDeal(f); __hand(f, 'cover');
              const nb = cardHexNb(f.x, f.y)[0]; g.x = nb[0]; g.y = nb[1]; far.x = f.x + 6; far.y = f.y; o.cPlayed = cardBattlePlay(f, 'chance', 'cover', null); const hit = (u) => { const h = [f.health, u.health]; applyDamage(u, 40, a, null, false, true); return [+(h[0] - f.health).toFixed(2), +(h[1] - u.health).toFixed(2)]; };
              o.far = hit(far); o.first = hit(g); o.second = hit(g); }
            return o; })()`);
        same(r.gone, 'true:false:undefined:false', 'REDRAW: no card, not in a Mage\'s deck, no code of its own, cannot be played'); same(r.cPlayed, true, 'COVER played');
        same(r.far.join(), '0,40', 'a follower farther off: its own hit'); same(r.first.join(), '40,0', 'beside it: the coverer takes it'); same(r.second.join(), '0,40', 'once');
    });
    check('the hand\'s tactic cards: SLEIGHT a hand of 4; STACKED DECK a chance card in its first hand; SECOND WIND a PERFECT BLOCK added the first time it is under a third; FINISHER an extra chance card after a kill; none is left in the deck after', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __chance('brawler', null); CARD_BATTLE.deal.chance = 2; __wear(f, ['sleight']); __redeck(f); o.four = cardBattleHand(f).length;
            let st = 0; __wear(f, ['stacked_deck']); for (let i = 0; i < 12; i++) { __redeck(f); if (cardBattleHand(f).some(c => c.kind === 'chance')) st++; } o.stacked = st;
            __wear(f, ['second_wind']); f._cbSecond = false; const D = __redeck(f), total = D.deck.length + D.hand.length + D.discard.length; f.health = f.maxHealth * 0.2; const H = _cbDeal(f); o.wind = H.length + ':' + H.filter(c => c.id === 'perfect_block').length; o.windCard = !!cardBattleCards(f).find(c => c.kind === 'chance' && c.id === 'perfect_block'); o.again = _cbDeal(f).length; o.total = D.deck.length + D.hand.length + D.discard.length === total;
            f.health = f.maxHealth; __wear(f, ['finisher']); __redeck(f); a.health = 1; applyDamage(a, 50, f, null, false, true); o.flag = !!f._cbFinisher; const H2 = _cbDeal(f); o.fin = H2.length + ':' + H2.filter(c => c.kind === 'chance' && c.extra).length; o.next = _cbDeal(f).length; return o; })()`);
        same(r.four, 4, 'SLEIGHT\'s hand'); same(r.stacked, 12, 'STACKED DECK: first hands with a chance card (of 12)'); same(r.wind, '4:1', 'SECOND WIND: the hand and its PERFECT BLOCK'); same(r.windCard, true, 'shown as a card'); same(r.again, 3, 'only the first time'); same(r.total, true, 'the added card not kept in the deck');
        same(r.flag, true, 'FINISHER: a kill noted'); same(r.fin, '4:1', 'its next hand and the extra chance card'); same(r.next, 3, 'once');
    });
    group('THE SOAK (docs/DEALT-CARDS.md §4.7; the owner, 2026-11-29: "We do need to make sure that these can be implemented and can work. Seamlessly"): whole battles played with random hands, random tactic cards and random choices');
    check('24 battles of up to 14 rounds, every follower a random class with two random tactic cards, every card played picked at random and dropped on a random enemy, enemies blocking: nothing throws, no turn hangs, no deck gains or loses a card, no health is not a number, every battle is still on or has ended cleanly', () => {
        const r = J(`(function(){ let seed = 20261129; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, pick = (a) => a[Math.floor(rnd() * a.length)];
            const R0 = Math.random; Math.random = rnd; const o = { battles: 0, turns: 0, played: {}, hung: [], bad: [], ended: 0, tactics: {} }; const roles = ['brawler', 'sniper', 'camper'], TAC = EQUIP_TACTICS.map(t => t[0]);
            try { for (let b = 0; b < 24; b++) { __deal(3); CARD_BATTLE.chance = true; CARD_BATTLE.deal.chance = 2; CARD_BATTLE.foeBlock.on = true; CARD_BATTLE.byClass = b % 2 === 0; CARD_BATTLE.deal.rnd = rnd; const a0 = _cb.foes[0]; a0.health = a0.maxHealth = 60 + Math.floor(rnd() * 200);
                for (const f of followers) { f.role = pick(roles); f.evolved = null; f.health = f.maxHealth = 80 + Math.floor(rnd() * 200); const w = [pick(TAC), pick(TAC)]; __wear(f, w[0] === w[1] ? [w[0]] : w); equipFound = TAC.slice(); for (const id of w) o.tactics[id] = 1; f.ultimateCharge = Math.floor(rnd() * 101); _cb.decks.delete(f); }
                for (const f of followers) _cbDeal(f); const size = new Map(followers.map(f => { const D = _cb.decks.get(f); return [f, D.deck.length + D.discard.length + D.hand.filter(c => c.kind !== 'ult' && !c.extra).length]; }));
                o.battles++; let rounds = 0; crystal.health = crystal.maxHealth;   /* (the Crystal full each battle: 24 in a row with no rest drained it below its reserve, a game over, every turn after it frozen: js/crystalpower.js) */
                for (let step = 0; step < 400 && cardBattleActive() && rounds < 14; step++) { const T = cardBattleTurnInfo(); if (!T) break;
                    if (T.who !== 'you') { let i = 0; const r0 = _cb.round, fr0 = frame; for (; i < 6000 && cardBattleActive() && cardBattleTurnInfo() && cardBattleTurnInfo().who !== 'you'; i++) __live(1); if (i >= 6000) { const TT = _cb.turn || {}; o.hung.push('b' + b + ' ' + T.who + ' ' + (T.kind || '') + ' [frames ' + (frame - fr0) + ', now ' + TT.who + ' ' + (TT.kind || '') + (TT.walk ? ' walk ' + TT.wi + '/' + TT.walk.length + ' arrived ' + TT.arrived : '') + ' fired ' + TT.fired + ' hit ' + TT.hit + ' lost ' + TT.lost + ' quick ' + TT.quick + ' chance ' + TT.chance + ' running ' + gameState.running + ' crystal ' + Math.round(crystalCharge() * 100) + '% paused ' + (typeof paused !== 'undefined' ? paused : '?') + ' actor ' + (TT.f ? TT.f.role + ' hp ' + Math.round(TT.f.health) + ' dead ' + !!TT.f.dead + ' cards ' + (TT.f.cards || []).join('+') : TT.a ? 'foe hp ' + Math.round(TT.a.health) : '-') + ']'); break; } if (_cb.round > r0) rounds++; continue; }
                    const f = _cbCurrent(); if (!f) { __live(1); continue; }
                    if (f === player) { cardBattlePlay(player, 'pass', null, null); __live(1); continue; }
                    const D = _cb.decks.get(f); if (D) { const n = D.deck.length + D.discard.length + D.hand.filter(c => c.kind !== 'ult' && !c.extra).length; if (n !== size.get(f)) o.bad.push('b' + b + ' deck ' + size.get(f) + ' -> ' + n); }
                    const cards = cardBattleCards(f).filter(c => c.ready), live = _cb.foes.filter(e => !e.dead && e.health > 0); let ok = false;
                    for (let tries = 0; tries < 6 && !ok && cards.length; tries++) { const c = pick(cards), t = pick(live); let aim = t; if (c.kind === 'walk') { const nb = cardHexNb(f.x, f.y); const q = pick(nb); aim = { x: q[0], y: q[1], tile: true }; }
                        ok = cardBattlePlay(f, c.kind, c.id, aim) === true; if (ok) { o.turns++; const k = c.kind === 'chance' ? c.id : c.kind; o.played[k] = (o.played[k] || 0) + 1; } }
                    if (!ok) { if (_cbCurrent() === f && cardBattleTurnInfo().who === 'you') { _cb.acted.add(f); _cbAfterAct(frame); } }
                    __live(1); }
                for (const u of followers.concat(_cb.foes || [])) if (u && (!Number.isFinite(u.health) || !Number.isFinite(u.x) || !Number.isFinite(u.y))) o.bad.push('b' + b + ' not a number');
                if (!cardBattleActive()) o.ended++; } } catch (e) { o.threw = String(e && e.stack || e).slice(0, 400); }
            Math.random = R0; CARD_BATTLE.deal.rnd = null; CARD_BATTLE.foeBlock.on = false; CARD_BATTLE.byClass = false; o.kinds = Object.keys(o.played).length; o.nTac = Object.keys(o.tactics).length; return o; })()`);
        same(r.threw, undefined, 'something threw'); same(r.hung.join(' / '), '', 'a turn that never ended'); same(r.bad.join(' / '), '', 'a deck or a number gone wrong'); same(r.battles, 24, 'battles played'); ok(r.turns > 150, 'cards played: ' + r.turns); ok(r.kinds >= 12, 'different cards played: ' + r.kinds + ' ' + JSON.stringify(r.played)); ok(r.nTac >= 15, 'different tactic cards worn: ' + r.nTac);
    });
    check('the pop-up says what is on a follower: the tactic cards it wears by name, and what a card has left on it (PERFECT BLOCK, COUNTER, COVERING, FOCUSED); an attack out of reach says TOO FAR: WALKS CLOSER (QUICK STEP no longer walks in and hits: 2026-12-06); a chance attack whose turn was only a walk is kept for its next hand', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __chance('brawler', null); __wear(f, ['thorns', 'sleight']); o.worn = _cbStateWords(f); f.cards = undefined; f._cbCounter = true; f._cbFocus = 2; f._cbCover = true; o.state = _cbStateWords(f); f._cbCounter = false; f._cbFocus = 0; f._cbCover = false; o.none = _cbStateWords(f);
            const put = (d) => { const h = cardHex(a.x - d, a.y); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; _cb.slots.set(f, { x: h[0], y: h[1] }); __hand(f, 'heavy_blow'); return (cardBattlePreview(f, 'chance', 'heavy_blow', a) || {}).text; }; o.near = put(2); o.far = put(4); put(4); __hand(f, 'heavy_blow'); const D = _cb.decks.get(f), total = D.deck.length + D.hand.length + D.discard.length; o.walked = cardBattlePlay(f, 'chance', 'heavy_blow', a) === true && !!_cb.turn.walk; __land(); const H = _cbDeal(f); o.keptCard = H.filter(c => c.kind === 'chance' && c.id === 'heavy_blow').length + ':' + H.length; o.sameDeck = D.deck.length + D.hand.length + D.discard.length === total; return o; })()`);
        same(r.worn, ' · THORNS + SLEIGHT', 'its tactic cards'); same(r.state, ' · COUNTER · COVERING · FOCUSED', 'what is on it'); same(r.none, '', 'nothing on it'); same(r.near, 'TOO FAR: WALKS CLOSER', 'two hexes off'); same(r.far, 'TOO FAR: WALKS CLOSER', 'too far for one walk'); same(r.walked, true, 'a chance attack out of reach: its turn is a walk'); same(r.keptCard, '1:3', 'and the card is in its next hand'); same(r.sameDeck, true, 'no card gained or lost');
    });
    group('THE CARDS\' SYMBOLS (docs/DEALT-CARDS.md §4.8; the owner, 2026-11-29, of the draft sheet: "Those look epic, man. So we\'ll use those [...] let\'s just add a little icon to them to show what kind of attack it is")');
    check('every chance card and every tactic card has a symbol, and BLOCK, MOVE, the basic attack and the six damage types; a tactic card has its colour; the artists are credited; a symbol is one SVG in the colour of where it is drawn', () => {
        const r = J(`(function(){ const o = {}; o.chance = Object.keys(CARD_CHANCE).filter(id => !cardIconHas(id)).join(); o.borrowed = Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].tc).every(id => CARD_ICON_BORROW[id] && cardIconSvg(id) === cardIconSvg(CARD_ICON_BORROW[id]) && cardIconHas('tactic:' + id)); o.tactic = EQUIP_TACTICS.filter(t => !cardIconHas(t[0]) || !CARD_ICON_COL[t[0]]).map(t => t[0]).join(); o.base = ['basic', 'block', 'walk'].filter(id => !cardIconHas(id)).join(); o.types = DMG_TYPES.filter(t => !cardIconHas('type:' + t)).join();
            o.equip = Object.values(EQUIP_CARDS).filter(c => !cardIconHas(c.id)).map(c => c.id).join(); o.plate = cardArtObjectClass(EQUIP_CARDS.ember_plating, '#ff3300'); o.player = /cai-arc_slinger/.test(cardArtObjectClass(EQUIP_CARDS.arc_slinger, '#ffe733')); o.credit = CARD_ICON_CREDIT; o.svg = /^<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor"><path d="/.test(cardIconSvg('thorns')); o.none = cardIconSvg('no_such_card'); o.sources = Object.keys(CARD_ICONS).every(k => typeof CARD_ICON_SOURCE[k] === 'string'); o.url = /^data:image\\/svg\\+xml,/.test(cardIconPlateUrl('thorns', '#4fd8ff', 96)); return o; })()`);
        same(r.chance, '', 'chance cards with no symbol'); same(r.borrowed, true, "step 5's cards borrow a symbol the game has, and a dealt tactic card's deck key has it too"); same(r.tactic, '', 'tactic cards with no symbol or colour'); same(r.base, '', 'the everyday cards'); same(r.types, '', 'damage types with no symbol'); same(r.equip, '', 'equip cards with no symbol (every one has, since build 2026-11-17fk)'); same(r.plate, 'cai-ember_plating', 'an equip card\'s picture is its symbol on a plate'); same(r.player, true, 'a Player card\'s too'); ok(/GAME-ICONS\.NET/.test(r.credit) && /CC BY 3\.0/.test(r.credit), 'the credit: ' + r.credit); same(r.svg, true, 'the markup'); same(r.none, '', 'a card with none'); same(r.sources, true, 'each one\'s source named'); same(r.url, true, 'the plate as a picture');
    });
    check('in the hand: a chance card, BLOCK and MOVE carry their symbol on a plate (a chance card\'s gold); a basic or second attack a badge of its damage type, its own picture kept; the CARDS screen credits the artists and a tactic card\'s picture is its symbol', () => {
        const r = J(`(function(){ const o = {}; const { f } = __chance('brawler', 'heavy_blow'); _cb.decks.get(f).hand = [{ kind: 'chance', id: 'heavy_blow' }, { kind: 'basic', id: null }, { kind: 'block', id: null }]; const C = cardBattleCards(f), H = C.map(_cbCardHTML);
            const of = (k) => H[C.findIndex(c => c.kind === k)] || ''; o.chance = /class="cb-ico" style="--ic:#ffe733"><svg/.test(of('chance')); o.block = /class="cb-ico"><svg/.test(of('block')); o.walk = /class="cb-ico"><svg/.test(of('walk')); const b = C.find(c => c.kind === 'basic'); o.dtype = b.dtype; o.badge = /class="cb-type" title="[A-Z]+"><svg/.test(of('basic')) && / typed/.test(of('basic'));
            b.art = 'img/x.png'; const withArt = _cbCardHTML(b); o.art = /class="cb-art"/.test(withArt) && /class="cb-type"/.test(withArt) && !/class="cb-ico"/.test(withArt); o.noBadge = !/cb-type/.test(of('chance')) && !/cb-type/.test(of('block'));
            o.gem = /cai-thorns/.test(cardArtObjectClass(equipCard('thorns'), '#8fe3ff')); o.col = _cdKindCol(equipCard('berserk')); return o; })()`);
        same(r.chance, true, 'a chance card\'s plate, gold'); same(r.block, true, 'BLOCK\'s'); same(r.walk, true, 'MOVE\'s'); ok(/^(slashing|piercing|projectile|crushing|earthquake|elemental)$/.test(r.dtype), 'its basic attack\'s type: ' + r.dtype); same(r.badge, true, 'its badge'); same(r.art, true, 'with its own picture: the picture and the badge, no plate'); same(r.noBadge, true, 'no badge on a card that is not an attack'); same(r.gem, true, 'a tactic card\'s picture'); same(r.col, '#ff7a4d', 'BERSERK\'s colour (risk)');
        const ui = require('fs').readFileSync(require('path').join(__dirname, '..', 'js/cardsui.js'), 'utf8'), gh = require('fs').readFileSync(require('path').join(__dirname, '..', 'game.html'), 'utf8'); ok(/_cdEl\("i", "cd-credit", CARD_ICON_CREDIT\)/.test(ui), 'the credit on the CARDS screen'); ok(/<script src="js\/cardicons\.js\?v=/.test(gh) && gh.indexOf('js/cardicons.js') < gh.indexOf('js/cards.js?'), 'the script, before the cards');
    });
    group('WHAT STATE EVERYONE IS IN (docs/CARD-BATTLES.md §2.88; the owner, 2026-11-30: "it\'s kind of confusing to know the state that everyone\'s in [...] a charging up aura [...] a little holographic shield in front of it [...] I don\'t want it to like skip any actions")');
    check('a blocking follower has a shield mark for as long as it blocks, through the enemies\' turn, gone at its next turn; PERFECT BLOCK\'s is white, COUNTER\'s gold; a blocking enemy has a red one; nothing is marked out of a battle; the marks are drawn with the reticles', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deal(2); const marks = () => cardBattleStateMarks().map(m => (m.u === f ? 'f' : m.u === a ? 'a' : 'o') + ':' + m.kind + ':' + m.col).join(' ');
            o.none = marks(); __blockNow(f); o.block = marks(); _cb.turn = { who: 'foe', t0: frame, a }; o.foeTurn = marks(); _cb.turn = { who: 'you', t0: frame }; f._cbPerfect = true; o.perfect = marks(); f._cbPerfect = false; f._cbCounter = true; o.counter = marks(); f._cbCounter = false;
            a._cbBlock = true; o.both = marks(); a._cbBlock = false; _cbYourTurn(); o.next = marks(); cardBattleReset(); o.off = cardBattleStateMarks().length; return o; })()`);
        same(r.none, '', 'nobody blocking'); same(r.block, 'f:shield:#4fd8ff', 'it blocks'); same(r.foeTurn, 'f:shield:#4fd8ff', 'still, in the enemies\' turn'); same(r.perfect, 'f:shield:#eaffff', 'PERFECT BLOCK'); same(r.counter, 'f:shield:#ffe733', 'COUNTER'); same(r.both, 'f:shield:#4fd8ff a:shield:#ff6a4a', 'an enemy blocking too'); same(r.next, '', 'its next turn'); same(r.off, 0, 'out of a battle');
        const c = require('fs').readFileSync(require('path').join(__dirname, '..', 'js/cardbattle.js'), 'utf8'); ok(/_cbStateDraw\(V\);   \/\/ \(who blocks, who charges/.test(c) && /function cardBattleReticles\(\)[\s\S]{0,900}_cbStateDraw\(V\)/.test(c), 'drawn with the reticles, every frame of the battle');
    });
    check('a charging follower has an aura in its colour with a pip for each turn left, for as long as it charges; a FOCUSED one a gold aura; no turn passes unseen: a still-charging follower\'s turn comes in its place and says CHARGING · n TURNS LEFT, then the next one\'s; its charge done, it fires', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deal(2); CARD_BATTLE.showAll = true; const g = followers[1]; for (const u of followers) u.health = u.maxHealth = 1e6;
            _cb.charge.set(f, { kind: 'basic', id: null, target: a, aim: a, left: 2 }); _cb.acted.add(f); const M = cardBattleStateMarks(); o.aura = M.map(m => m.kind + ':' + m.left + ':' + (m.col === _cbCol(f))).join(); g._cbFocus = 2; o.focus = cardBattleStateMarks().filter(m => m.u === g).map(m => m.kind + ':' + m.col).join(); g._cbFocus = 0;
            _cbYourTurn(); o.notPassed = !_cb.acted.has(f); o.left = _cb.charge.get(f).left; __live(1); const T = _cb.turn; o.turn = T.who + ':' + T.kind + ':' + (T.f === f) + ':' + T.lostWord; o.held = cardBattleHolds(f); o.still = cardBattleStateMarks().some(m => m.u === f && m.kind === 'aura' && m.left === 1);
            let n = 0; for (; n < 400 && _cb.turn.who === 'act' && _cb.turn.kind === 'wait'; n++) __live(1); o.beat = n; o.after = _cb.turn.who + ':' + (_cbCurrent() === g); o.acted = _cb.acted.has(f);
            __round(); __live(2); let fired = false; for (let i = 0; i < 600 && !fired; i++) { const T2 = _cb.turn; if (T2 && T2.who === 'act' && T2.f === f && T2.kind === 'basic') fired = true; else __live(1); } o.fired = fired; o.gone = !_cb.charge.has(f); CARD_BATTLE.showAll = false; return o; })()`);
        same(r.aura, 'aura:2:true', 'its aura, its pips, its colour'); same(r.focus, 'aura:#ffe733', 'a FOCUSED one'); same(r.notPassed, true, 'not passed over as the round begins'); same(r.left, 1, 'a turn off its charge'); same(r.turn, 'act:wait:true:CHARGING · 1 TURN LEFT', 'its turn, said'); same(r.held, true, 'it holds still for it'); same(r.still, true, 'its aura while it waits');
        ok(r.beat >= 22 && r.beat < 80, 'its moment (frames): ' + r.beat);   /* (two beats: 24 frames since 2026-12-20, 48 before) */ same(r.after, 'you:true', 'then the next follower\'s turn'); same(r.acted, true, 'its turn is over'); same(r.fired, true, 'its charge done, it fires'); same(r.gone, true, 'no longer charging');
    });

    group('CONDUIT CARDS, THE FIRST THREE (docs/DEALT-CARDS.md §4.9; the owner, 2026-11-30: "I like the conduit cards"; "I think we should have class cards"; the cube first; with no serum, no serum card)');
    run(`globalThis.__con = (cls, n, serums) => { __fresh(n || 2); CARD_BATTLE.conduit.on = true; invReset(); playerClassKey = null; classSet(cls); playerInv = {}; if (serums) invAdd('healing_serum', serums); player.invuln = 1e6; health = PLAYER_HITS;
            for (const f of followers) { f.role = 'brawler'; f.health = f.maxHealth = 1e5; } const a = __ant(player.x + 2, player.y); a.element = null; a.health = a.maxHealth = 9999; cardBattleChoose(a); __ticks(1); return { fs: followers.slice(), a }; };
        globalThis.__conOff = () => { cardBattleReset(); CARD_BATTLE.conduit.on = false; invReset(); playerClassKey = null; weaponReset(); player.invuln = 0; };
        globalThis.__put = (u, q, r) => { const h = cardHexAt(q, r); _cb.slots.set(u, { x: h[0], y: h[1] }); u.x = h[0]; u.y = h[1]; };
        globalThis.__names = () => cardBattleCards(player).map(c => c.name).join(', ');`);
    check('the cube plays first, for every class, its class\'s Conduit card beside its own; a Mutator with no serum has no serum card; switched off, the round is as before', () => {
        const r = J(`(function(){ const o = {}; { __con('technomancer'); o.tFirst = _cbCurrent() === player; o.t = __names(); o.chip = cardBattleCards(player).find(c => c.kind === 'conduit').tag; CARD_BATTLE.conduit.on = false; o.offFirst = _cbCurrent() === player; o.offIn = _cbYouIn(); __conOff(); }
            { __con('mutator'); o.m0First = _cbCurrent() === player; o.m0 = __names(); __conOff(); } { __con('mutator', 2, 2); o.m2 = __names(); __conOff(); }
            { __gs(); CARD_BATTLE.conduit.on = true; o.gFirst = _cbCurrent() === player; o.g = __names(); o.passed = cardBattlePlay(player, 'pass', null, null); o.next = _cbCurrent() === followers[0]; __gsOff(); CARD_BATTLE.conduit.on = false; }
            return o; })()`);
        same(r.tFirst, true, 'the Technomancer first'); same(r.t, 'TRANSFER, HOLD', 'its cards'); same(r.chip, 'CONDUIT', 'the tag'); same(r.offFirst, false, 'switched off: a follower first'); same(r.offIn, false, 'and the Technomancer has no turn');
        same(r.m0First, true, 'a Mutator with no serum still has its turn'); same(r.m0, 'GROUND, HOLD', 'and no serum card'); same(r.m2, 'HEALING SERUM, GROUND, HOLD', 'with serums');
        same(r.gFirst, true, 'the Gambler first'); same(r.g, 'SHOOT, SMASH, LINK, HOLD FIRE', 'SHOOT and SMASH beside LINK'); same(r.passed, true, 'HOLD FIRE'); same(r.next, true, 'then its first follower');
    });
    check('LINK: dropped on one follower nothing is played yet; on a second, each enemy on the hexes between them takes a hit from each, and the cube\'s turn is over; none between them, nothing is played', () => {
        const r = J(`(function(){ const o = {}; const { fs, a } = __con('gunslinger'), f = fs[0], g = fs[1], k = cardHexQR(_cbSq(a)[0], _cbSq(a)[1]); __put(f, k[0] - 1, k[1]); __put(g, k[0] + 1, k[1]);
            o.nowhere = cardBattlePlay(player, 'conduit', 'link', null); o.first = cardBattlePlay(player, 'conduit', 'link', f); o.kept = !!_cb.conduitPick && _cb.conduitPick.a === f; o.st = cardBattleCards(player).find(c => c.id === 'link').st; o.still = _cbCurrent() === player;
            o.same = cardBattlePlay(player, 'conduit', 'link', f); o.tell = cardBattlePreview(player, 'conduit', 'link', g).text; const h = a.health; o.second = cardBattlePlay(player, 'conduit', 'link', g); o.lost = h - a.health; o.acted = _cb.youActed; o.kind = cardBattleTurnInfo().kind;
            for (let i = 0; i < 200 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __ticks(1); o.next = _cbCurrent() === f; __conOff();
            { const { fs, a } = __con('gunslinger'), f = fs[0], g = fs[1], k = cardHexQR(_cbSq(a)[0], _cbSq(a)[1]); __put(f, k[0] - 1, k[1]); __put(g, k[0] - 2, k[1]); cardBattlePlay(player, 'conduit', 'link', f); const h = a.health; o.miss = cardBattlePlay(player, 'conduit', 'link', g); o.missLost = h - a.health; o.missPick = _cb.conduitPick; o.missTurn = _cbCurrent() === player; __conOff(); }
            return o; })()`);
        same(r.nowhere, false, 'dropped on no follower'); same(r.first, false, 'the first: not played yet'); same(r.kept, true, 'kept'); same(r.st, 'PICK SECOND', 'its card says so'); same(r.still, true, 'still the cube\'s turn'); same(r.same, false, 'the same one again');
        same(r.tell, 'HITS 1 ENEMY BETWEEN THEM', 'said before it is let go'); same(r.second, true, 'the second: played'); ok(r.lost > 0, 'the enemy between them is hit: ' + r.lost); same(r.acted, true, 'the cube has had its turn'); same(r.kind, 'conduit', 'its turn'); same(r.next, true, 'then its first follower');
        same(r.miss, false, 'no enemy between them: not played'); same(r.missLost, 0, 'nothing hit'); same(r.missPick, null, 'the pick dropped'); same(r.missTurn, true, 'the turn still the cube\'s');
    });
    check('TRANSFER: the first\'s Ultimate charge moves to the second, as much as it can hold; from one with none, nothing. GROUND: every harmful status on a follower is gone; with none on it, nothing is played', () => {
        const r = J(`(function(){ const o = {}; { const { fs } = __con('technomancer'), f = fs[0], g = fs[1]; f.evolved = 'jellyram'; f.element = 'core'; energyFill(f); g.evolved = 'rimestar'; g.element = 'ice'; energyFill(g); f.ultimateCharge = 0; g.ultimateCharge = 70;
              o.none = cardBattlePlay(player, 'conduit', 'transfer', f); o.nonePick = _cb.conduitPick; f.ultimateCharge = 60; cardBattlePlay(player, 'conduit', 'transfer', f); o.tell = cardBattlePreview(player, 'conduit', 'transfer', g).text; o.ok = cardBattlePlay(player, 'conduit', 'transfer', g); o.f = f.ultimateCharge; o.g = g.ultimateCharge; o.acted = _cb.youActed; __conOff(); }
            { const { fs } = __con('mutator'), f = fs[0]; o.clean = cardBattlePlay(player, 'conduit', 'ground', f); o.cleanTurn = _cbCurrent() === player; f.burning = 120; f.stunned = 60; f.frozen = true; f.defenseBoost = 90; o.tell = cardBattlePreview(player, 'conduit', 'ground', f).text;
              o.gr = cardBattlePlay(player, 'conduit', 'ground', f); o.left = [f.burning, f.stunned, f.frozen].join(','); o.boost = f.defenseBoost; o.gActed = _cb.youActed; __conOff(); }
            return o; })()`);
        same(r.none, false, 'no charge to give'); same(r.nonePick, null, 'and not picked'); same(r.ok, true, 'TRANSFER played'); same(r.f, 30, 'the first keeps what the second could not hold'); same(r.g, 100, 'the second full'); same(r.acted, true, 'the cube\'s turn');
        same(r.clean, false, 'GROUND with nothing on it'); same(r.cleanTurn, true, 'the turn still the cube\'s'); same(r.gr, true, 'GROUND played'); same(r.left, '0,0,false', 'burn, stun and freeze gone'); same(r.boost, 90, 'a helpful effect stays'); same(r.gActed, true, 'the cube\'s turn');
    });
    group('INSTINCT, STEP 1 (docs/INSTINCT-BATTLES.md §2.5, §9 step 1; the owner, 2026-12-04: "Start step 1")');
    run(`globalThis.__inst = (n) => { const r = __deal(n || 3); CARD_BATTLE.instinct = true; CARD_BATTLE.chance = true; for (const u of followers) { u.health = u.maxHealth = 1e6; } r.a.health = r.a.maxHealth = 1e6; return r; };
        globalThis.__stand = (f, a, d) => { const h = cardHex(a.x - d, a.y); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; _cb.slots.set(f, { x: h[0], y: h[1] }); };
        globalThis.__walkTo = (f, hex) => { _cb.decks.get(f).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; const ok = cardBattlePlay(f, 'walk', null, { x: hex[0], y: hex[1], tile: true }); __land(); return ok; };
        globalThis.__toPick = () => { for (let i = 0; i < 6000 && cardBattleActive() && !(cardBattleTurnInfo() && (cardBattleTurnInfo().who === 'you' && _cb.round > 1)); i++) __live(1); };`);
    check('off (the default): no ticks, no strip, the turn as before; on: a follower whose walk ends nearer an enemy earns 1 tick, one whose walk ends no nearer none; the strip under the banner reads the level and the pips', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __deal(2); o.off = CARD_BATTLE.instinct; __stand(f, a, 3); const nb = cardHexNb(f.x, f.y).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.y) - Math.hypot(q[0] - a.x, q[1] - a.y))[0]; __walkTo(f, nb); const I = cardBattleInstinct(); o.offTicks = I.ticks; o.offOn = I.on; cardBattleScreen(); o.offStrip = (document.querySelector('#cbScreen .cb-inst') || {}).textContent || ''; }
            const { f, a } = __inst(2); const g = followers[1]; __stand(f, a, 3); __stand(g, a, 2); g.x += 0; const taken = [..._cb.slots.values()].map(q => cardHexKey(q.x, q.y)); const near = cardHexNb(f.x, f.y).filter(c => taken.indexOf(cardHexKey(c[0], c[1])) < 0 && cardHexRoom().keys.has(cardHexKey(c[0], c[1]))).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.y) - Math.hypot(q[0] - a.x, q[1] - a.y)); o.walked = __walkTo(f, near[0]); o.why = (_cb.say || {}).text; o.near = JSON.stringify([f.x, f.y, near[0], a.x, a.y, _cbReachable(f) ? _cbReachable(f).ends.length : -1]); o.one = cardBattleInstinct().ticks;
            const far = cardHexNb(g.x, g.y).filter(c => !(Math.abs(c[0] - f.x) < 0.1 && Math.abs(c[1] - f.y) < 0.1) && cardHexRoom().keys.has(cardHexKey(c[0], c[1]))).sort((p, q) => Math.hypot(q[0] - a.x, q[1] - a.y) - Math.hypot(p[0] - a.x, p[1] - a.y)); o.away = __walkTo(g, far[0]); o.still = cardBattleInstinct().ticks; cardBattleScreen(); o.strip = (document.querySelector('#cbScreen .cb-inst') || {}).textContent || ''; o.level = cardBattleInstinct().level; return o; })()`);
        same(r.off, false, 'off by default'); same(r.offTicks, 0, 'off: no ticks'); same(r.offOn, false, 'off: not on'); same(r.offStrip, '', 'off: no strip'); same(r.walked, true, 'the walk toward: ' + r.why + ' ' + r.near); same(r.one, 1, 'a tick for moving closer'); same(r.away, true, 'the walk away'); same(r.still, 1, 'none for moving away'); same(r.level, 1, 'level 1, where a battle starts (2026-12-19; it was 0)'); /* (the strip's words: a real browser, design/battle/instinct-strip.png; the DOM stub has no text) */
    });
    check('ARCHETYPES IN PLACE OF THE ELEMENT MATCH (the owner, 2026-12-28: "you get instinct from using cards and performing the action"; "Replace the element match"): two attacks of one element in your round earn nothing any more, and an attack with no card nothing; an ATTACK card with its follower\'s attack earns 1, once; an attack after it with no card nothing; the count starts over next round', () => {
        const r = J(`(function(){ const o = {}; const __tot = () => { const I = cardBattleInstinct(); return (I.level - INSTINCT.start) * INSTINCT.perLevel + I.ticks; }; const { f, a } = __inst(3); const g = followers[1], h = followers[2]; for (const u of followers) { u.role = 'brawler'; u.evolved = null; _cb.decks.delete(u); _cbDeal(u); } f.element = 'fire'; g.element = 'fire'; h.element = 'ice';
            const hit = (u) => { _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(u, a); const ok = cardBattlePlay(u, 'basic', null, a, true); __land(); return ok; };
            o.a = (hit(f), __tot()); o.b = (hit(g), __tot()); o.c = (hit(h), __tot()); o.arc = cardBattleInstinct().arc;
            __toPick(); o.reset = cardBattleInstinct().arc; o.who = cardBattleTurnInfo().who;
            __hand(f, 'heavy_blow'); __nextTo(f, a); o.played = cardBattlePlay(f, 'chance', 'heavy_blow', a); __land(); o.e = __tot(); o.arc2 = cardBattleInstinct().arc; o.f = (hit(g), __tot()); o.g = (hit(h), __tot()); o.arc3 = cardBattleInstinct().arc; return o; })()`);
        same(r.a, 0, 'one fire attack'); same(r.b, 0, 'two fire attacks: nothing (it was a tick)'); same(r.c, 0, 'an ice attack'); same(r.arc, 'acts:0:attack=1 1:attack=1 2:attack=1', 'the round\'s count: three attacks, no card'); same(r.who, 'you', 'the next round'); same(r.reset, '', 'the count starts over');
        same(r.played, true, 'HEAVY BLOW played'); same(r.e, 1, 'HEAVY BLOW, an ATTACK card, with its attack: 1; its push earns no more (ONE TICK AN ATTACK OR A CARD)'); same(r.arc2, 'cards:heavy_blow@0>attack acts:0:attack=1 paid:attack', 'its card, its attack, paid'); same(r.f, 1, 'another\'s attack with no card: nothing'); same(r.g, 1, 'and another\'s'); same(r.arc3, 'cards:heavy_blow@0>attack acts:0:attack=1 1:attack=1 2:attack=1 paid:attack', 'the round\'s count');
    });
    check('a harmful status on an enemy earns a tick (WHOLE TICKS, the owner, 2026-12-20: "1 tick each"; half a tick till then) (a knockback, a burn, a slow, a stun, a glitch, a poison, a blind); the same status already on it earns nothing; one on your own follower nothing; 3 ticks make a level, the rest carried, and no choice is owed (2026-12-19: "No choice, just draw")', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __inst(1); const t = () => { const I = cardBattleInstinct(); return (I.level - INSTINCT.start) * INSTINCT.perLevel + I.ticks; }; a.burning = 0; a.slowed = 0; a.stunned = 0; a.glitched = 0; a.weakened = 0; a.blinded = 0;
            const nx = () => { _cb.instCtx = {}; };   /* (each a blow of its own: ONE TICK AN ATTACK OR A CARD, the owner, 2026-12-28) */
            o.push = (nx(), cardBattlePush(a, 1, 0, 1), t()); o.burn = (nx(), applyBurn(a, 1, 60), t()); o.burnAgain = (nx(), applyBurn(a, 1, 60), t()); o.slow = (nx(), applySlow(a, 60, 0.6), t()); o.mine = (nx(), applySlow(f, 60, 0.6), t()); o.stun = (nx(), applyStun(a, 30), t()); o.glitch = (nx(), applyGlitch(a, 30), t()); nx();
            const I0 = cardBattleInstinct(); o.levelBefore = I0.level; o.poison = (applyWeaken(a, 60, 0.6), t()); const I = cardBattleInstinct(); o.level = I.level; o.pending = I.pending; o.blind = (nx(), primaryStatusOnHit(Object.assign(f, { evolved: 'voidstar' }), a, () => 0), t());
            /* one blow, three statuses: 1 */ nx(); a.burning = a.slowed = a.stunned = 0; const t0 = t(); applyBurn(a, 1, 60); applySlow(a, 60, 0.6); applyStun(a, 30); o.oneBlow = t() - t0; _cb.instCtx = null; return o; })()`);
        same(r.push, 1, 'a knockback'); same(r.burn, 2, 'a burn'); same(r.burnAgain, 2, 'the same burn again'); same(r.slow, 3, 'a slow'); same(r.mine, 3, 'a slow on your own follower'); same(r.stun, 4, 'a stun'); same(r.glitch, 5, 'a glitch'); same(r.levelBefore, 2, 'level 2 at 3 ticks (a battle starts at 1)');
        same(r.poison, 6, 'a poison'); same(r.level, 3, 'the level (3 at 6 ticks: a battle starts at 1, 2026-12-19)'); same(r.pending, 0, 'no choice owed'); same(r.blind, 7, 'a blind, toward the next'); same(r.oneBlow, 1, 'ONE TICK AN ATTACK OR A CARD (the owner, 2026-12-28: "Every attack and every card: 1 in total"): three statuses of one blow, 1 (it was 3)');
    });
    check('A BLOCK THAT HOLDS (the owner, 2026-12-07: "a successful block, that\'s plus instinct"; "1 tick each blow"; SPINE-LEGGED "Extra ½ on top", then 2026-12-20 "+1 (a block worth 2)"): an enemy\'s blow on one of yours BLOCKING earns 1 tick a blow, a SPINE-LEGGED one 2; PERFECT BLOCK\'s blow (nothing through) counts; none for a blow on one not blocking, a burn\'s tick, a PIERCE through it, a GUARD BREAK, a blow from your own side, or with Instinct off', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __inst(2); const g = followers[1]; const t = () => { const I = cardBattleInstinct(); return (I.level - INSTINCT.start) * INSTINCT.perLevel + I.ticks; };
            f.evolved = 'thunderhead'; g.evolved = 'thunderhead'; f._cbBlock = true; g._cbBlock = false;
            o.one = (applyDamage(f, 10, a), t()); o.two = (applyDamage(f, 10, a), t()); o.open = (applyDamage(g, 10, a), t()); o.tick = (applyDamage(f, 5, null), t()); o.own = (applyDamage(f, 5, g), t());
            const nr = () => { f._instBlkAt = 0; };   /* (a new round for the blocker: ONCE A BLOCKER A ROUND, the owner, 2026-12-29) */
            nr(); f._cbPerfect = true; o.perfect = (applyDamage(f, 10, a), t());
            const M = globalThis.cardBattleMod; globalThis.cardBattleMod = () => ({ pierce: true }); nr(); o.pierce = (applyDamage(f, 10, a), t()); globalThis.cardBattleMod = () => ({ breaks: true }); o.broke = (applyDamage(f, 10, a), t()); o.blockAfter = f._cbBlock; globalThis.cardBattleMod = M;
            nr(); f._cbBlock = true; f.evolved = 'seeper'; o.spine = (applyDamage(f, 10, a), t()); o.spineAgain = (applyDamage(f, 10, a), t()); o.sub = equipSubclassOf(f);   /* (the Seeper: the Quillstone was the spine-legged one here till it became a GOLEM, 2026-12-25) */
            CARD_BATTLE.instinct = false; o.off = (applyDamage(f, 10, a), cardBattleInstinct().ticks + (cardBattleInstinct().level - INSTINCT.start) * 3); CARD_BATTLE.instinct = true; return o; })()`);
        same(r.one, 1, 'a blow on a blocker: 1'); same(r.two, 1, 'a second blow on it the same round: no more (ONCE A BLOCKER A ROUND, the owner, 2026-12-29: "Cap it like attacks: 1 per blocker a round"; it was 1 each blow)'); same(r.open, 1, 'not blocking: none'); same(r.tick, 1, 'a burn\'s tick (nobody strikes): none'); same(r.own, 1, 'from your own side: none');
        same(r.perfect, 2, 'PERFECT BLOCK, the next round: the blow stopped, still a block that held'); same(r.pierce, 2, 'PIERCE goes through: none'); same(r.broke, 2, 'GUARD BREAK: none'); same(r.blockAfter, false, 'the block broken');
        same(r.sub, 'spinelegged', 'the Seeper is SPINE-LEGGED'); same(r.spine, 4, 'SPINE-LEGGED, the next round: 2 (whole ticks, 2026-12-20)'); same(r.spineAgain, 4, 'and once a round'); same(r.off, 4, 'Instinct off: nothing earned');
    });
    check('A LEVEL-UP IS ONLY THE BIGGER DRAW (the owner, 2026-12-19: "No choice, just draw"; the choice of 2026-12-04 removed): a level earned owes nothing, the enemies\' phase goes straight to your round (no "pick" turn, no panel), the meters as they were; a new battle starts from level 1', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __inst(2); const g = followers[1]; for (const u of followers) u.ultimateCharge = 10; a.burning = a.slowed = a.stunned = a.glitched = a.weakened = 0;
            for (let i = 0; i < 3; i++) { _cb.instCtx = {};   /* (each a blow of its own: ONE TICK AN ATTACK OR A CARD, 2026-12-28) */ applyBurn(a, 1, 60); a.burning = 0; } _cb.instCtx = null; const I0 = cardBattleInstinct(); o.levels = I0.level; o.pending = I0.pending;
            const hit = (u) => { _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(u, a); cardBattlePlay(u, 'basic', null, a, true); __land(); }; hit(f); hit(g); __toPick();
            o.who = cardBattleTurnInfo().who + ':' + _cb.round; cardBattleScreen(); o.fns = [typeof instinctPick, typeof instinctPickDue, typeof _cbInstPickTurn].join();
            o.meters = followers.map(u => u.ultimateCharge).join(); o.pend2 = cardBattleInstinct().pending;
            const r2 = __inst(1); const I3 = cardBattleInstinct(); o.fresh = I3.level + ':' + I3.ticks + ':' + I3.pending + ':' + cardBattleHand(r2.f).length; return o; })()`);
        same(r.levels, 2, 'three statuses, a tick each: a level (level 2: a battle starts at 1)'); same(r.pending, 0, 'nothing owed'); same(r.who, 'you:2', 'after the enemies\' phase: your next round at once'); ok(!/cb-pick|cb-pk/.test(rd('js/cardbattle.js')) && !/cb-pick|cb-pk/.test(rd('game.html')), 'no choice panel (nor its look)');
        same(r.fns, 'undefined,undefined,undefined', 'the choice\'s code is gone'); same(r.meters, '10,10', 'the meters as they were'); same(r.pend2, 0, 'still nothing owed'); same(r.fresh, '1:0:0:3', 'a new battle from the start: level 1, nothing earned');
    });
    check('LEVELS 1 TO 6, 3 POINTS EACH (the owner, 2026-12-19: "Levels 1 to 6, 3 points each"; "Actually 6 is the highest"): the top is 6, reached at 15 ticks, nothing earned past it; the top level\'s +1 action is gone ("Drop it"); the strip says the top and the draw', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __inst(2); o.top = INSTINCT.top + ':' + INSTINCT.start + ':' + INSTINCT.perLevel; const lv = []; for (let i = 0; i < 16; i++) { instinctTick(1, null); lv.push(cardBattleInstinct().level); } o.lv = lv.join(''); o.atTop = cardBattleInstinct().ticks + ':' + cardBattleInstinct().pending;
            instinctTick(5, null); o.past = cardBattleInstinct().level + ':' + cardBattleInstinct().ticks; _cb.turn = { who: 'you', t0: _cbF() }; _cbYourTurn(); o.ap = _cb.instAp; return o; })()`);
        same(r.top, '6:1:3', 'the top 6, the start 1, 3 a level'); same(r.lv, '1122233344455566', 'a level each 3 ticks, the top at 15'); same(r.atTop, '0:0', 'at the top: no ticks kept, nothing owed'); same(r.past, '6:0', 'nothing past the top'); same(r.ap, 0, 'no +1 action at the top');
    });


    group('THE PLANNED TURN, STEP 2 (docs/INSTINCT-BATTLES.md §2.4, §2.15, §9 step 2; the owner, 2026-12-04: "Step 2")');
    run(`globalThis.__plan = (n) => { const r = __inst(n || 3); CARD_BATTLE.plan = true; for (const u of followers) { u.role = 'brawler'; u.evolved = null; u.element = 'fire'; _cb.decks.delete(u); _cbDeal(u); _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; } return r; };
        globalThis.__playOut = () => { const seq = []; let last = null; for (let i = 0; i < 3000 && cardBattleActive() && (cardBattlePlaying() || (cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act')); i++) { const T = cardBattleTurnInfo(); if (T && T.who === 'act' && T.actor !== last) { last = T.actor; seq.push(followers.indexOf(T.actor)); } __live(1); } return seq; };`);
    check('the switch off, a card plays at once as before; on, a card dropped on a follower is held as its order: nothing lands, the turn stays yours, the follower has acted, its card reads as an order; a second order to the same follower is refused; any follower may be ordered, in any order; an order can be taken back', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); const g = followers[1], h = followers[2]; for (const u of followers) __nextTo(u, a);
            CARD_BATTLE.plan = false; o.offPlayed = cardBattlePlay(f, 'basic', null, a, true); o.offWho = cardBattleTurnInfo().who; __land(); o.offHit = a.health < a.maxHealth; o.offOrders = cardBattleOrders().length; a.health = a.maxHealth; _cb.acted.delete(f);
            CARD_BATTLE.plan = true; o.held = cardBattlePlay(h, 'basic', null, a, true); o.who = cardBattleTurnInfo().who; o.hit = a.health < a.maxHealth; o.orders = cardBattleOrders().map(x => followers.indexOf(x.f) + ':' + x.kind + ':' + x.n).join(' '); o.acted = _cb.acted.has(h); o.card = (cardBattleCards(h).find(c => c.kind === 'basic') || {}).queued; o.ready = (cardBattleCards(h).find(c => c.kind === 'basic') || {}).ready;
            o.again = cardBattlePlay(h, 'basic', null, a, true); o.stillOne = cardBattleOrders().length; o.first = cardBattlePlay(f, 'basic', null, a, true); o.two = cardBattleOrders().map(x => followers.indexOf(x.f)).join(' ');
            o.back = cardBattleUnorder(h); o.afterBack = cardBattleOrders().map(x => followers.indexOf(x.f)).join(' ') + '|' + _cb.acted.has(h) + '|' + ((cardBattleCards(h).find(c => c.kind === 'basic') || {}).queued || 0); o.backAgain = cardBattleUnorder(h); o.whoStill = cardBattleTurnInfo().who; o.hitStill = a.health < a.maxHealth; return o; })()`);
        same(r.offPlayed, true, 'off: played'); same(r.offWho, 'act', 'off: its turn at once'); same(r.offHit, true, 'off: it landed'); same(r.offOrders, 0, 'off: no order');
        same(r.held, true, 'on: taken'); same(r.who, 'you', 'still your turn'); same(r.hit, false, 'nothing landed'); same(r.orders, '2:basic:1', 'the third follower\'s order, first'); same(r.acted, true, 'its action point spent'); same(r.card, 1, 'its card reads ORDER 1'); same(r.ready, false, 'not to be dragged again');
        same(r.again, false, 'a second order to it: refused'); same(r.stillOne, 1, 'one order'); same(r.first, true, 'the first follower after it: taken'); same(r.two, '2 0', 'in the order given'); same(r.back, true, 'taken back'); same(r.afterBack, '0|false|0', 'its order gone, its action point back, its card plain'); same(r.backAgain, false, 'nothing to take back'); same(r.whoStill, 'you', 'still yours'); same(r.hitStill, false, 'still nothing landed');
    });
    check('THE BATTLE LOG (the owner, 2026-12-06): a round\'s start, each card as it plays out, each hit (one line a blow on a target, its damage summed), what each card does, each status put on, then the enemies\' turn; BATTLE LOG (since build 2026-11-17ku its button in the bottom right corner, no lines in sight) and CLOSE; a new battle starts it again', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); const h = followers[2]; for (const u of followers) __nextTo(u, a); a.canAct = false; a.health = a.maxHealth = 500; a.stats.defense = 0;
            o.start = cardBattleLog().slice(); cardBattlePlay(h, 'basic', null, a, true); cardBattlePlay(f, 'basic', null, a, true); cardBattleEndTurn(); __playOut(); o.log = cardBattleLog().slice();
            cardBattleLogShow('full'); o.full = cardBattleLogFull(); cardBattleLogShow('close'); o.full2 = cardBattleLogFull();
            o.lab = [unitTypeLabel(h), unitTypeLabel(f), unitTypeLabel(a)]; o.dmg = a.maxHealth - a.health; o.fx = (cardBattleCards(h).find(c => c.kind === 'basic') || {}).fx;
            const n0 = cardBattleLog().length; _cbLogStatus(); a.stunned = 60; a.poisoned = 90; _cbLogStatus(); _cbLogStatus(); o.st = cardBattleLog().slice(n0); a.stunned = 0; _cbLogStatus(); a.stunned = 30; _cbLogStatus(); o.st2 = cardBattleLog().slice(n0 + o.st.length); return o; })()`);
        same(r.start.join('|'), 'ROUND 1', 'a new battle: its first line'); const L = r.log, lab = r.lab;
        same(L[0], 'ROUND 1', 'the round'); same(L[1], lab[0] + ' \u00b7 BASIC ATTACK', 'the third follower\'s card, first as ordered (a plain basic hit: no words of what it does): ' + L.join(' / '));
        ok(new RegExp('^' + lab[0] + ' \u2192 ' + lab[2] + ' \u2212\\d+$').test(L[2]), 'its hit: ' + L[2]); ok(L[3].indexOf(lab[1] + ' \u00b7 BASIC ATTACK') === 0, 'then the first\'s: ' + L[3]);
        const sum = L.filter(x => x.indexOf(' \u2192 ') > 0 && (x.indexOf(lab[0] + ' \u2192') === 0 || x.indexOf(lab[1] + ' \u2192') === 0)).reduce((n, x) => n + Number(x.split('\u2212')[1]), 0); ok(Math.abs(sum - r.dmg) <= 2, 'the hits\' damage summed (yours on it): ' + sum + ' of ' + r.dmg + ': ' + L.join(' / '));
        same([r.full, r.full2].join(), 'true,false', 'BATTLE LOG opens all of it, CLOSE shuts it'); ok(/\.cb-acts/.test(rd('js/dialogue.js')) && !/cb-foes/.test(rd('js/dialogue.js')), 'the talk box keeps clear of the corner\'s column, not of the panel that is gone');
        same(r.st.join('|'), lab[2] + ' \u00b7 POISONED|' + lab[2] + ' \u00b7 STUNNED', 'a status put on is a line, once (the owner: "what poison and status conditions happened")'); same(r.st2.join('|'), lab[2] + ' \u00b7 STUNNED', 'put on again after it wore off: a line again');
    });
    check('END TURN plays the orders out one after another in the order given, each as the turn it would have been, then the enemies\' turn; the moment every follower has its order the turn ends on its own; Instinct counts as the orders play, not as they are given', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); const g = followers[1], h = followers[2]; for (const u of followers) __nextTo(u, a); a.canAct = false;
            o.noEnd = cardBattleEndTurn(); cardBattlePlay(h, 'basic', null, a, true); cardBattlePlay(f, 'basic', null, a, true); o.ticksBefore = cardBattleInstinct().ticks; o.who = cardBattleTurnInfo().who;
            o.end = cardBattleEndTurn(); o.playing = cardBattlePlaying(); const seq = __playOut(); o.seq = seq.join(' '); o.hit = a.maxHealth - a.health > 0; o.ticks = cardBattleInstinct().ticks; o.gActed = _cb.acted.has(g); o.after = cardBattleTurnInfo() ? cardBattleTurnInfo().who : 'none'; o.orders = cardBattleOrders().length; o.endAgain = cardBattleEndTurn();
            __toPick(); o.round = _cb.round; o.who2 = cardBattleTurnInfo().who; o.acted2 = _cb.acted.size; a.health = a.maxHealth;
            for (const u of followers) { _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __nextTo(u, a); }
            cardBattlePlay(g, 'basic', null, a, true); cardBattlePlay(f, 'basic', null, a, true); o.notYet = cardBattlePlaying(); cardBattlePlay(h, 'basic', null, a, true); o.whoAll = cardBattleTurnInfo().who; __live(1); o.auto = cardBattlePlaying() || cardBattleTurnInfo().who === 'act'; o.seq2 = __playOut().join(' '); return o; })()`);
        same(r.noEnd, false, 'END TURN with nothing ordered: nothing'); same(r.ticksBefore, 0, 'two fire attacks ordered: no tick yet'); same(r.who, 'you', 'yours, one follower unordered'); same(r.end, true, 'END TURN'); same(r.playing, true, 'the play-out');
        same(r.seq, '2 0', 'the third follower first, then the first: the order given'); same(r.hit, true, 'the blows landed'); same(r.ticks, 0, 'a pair of fire attacks with no card: nothing (ARCHETYPES, 2026-12-28; a tick till then, the element match)'); same(r.gActed, true, 'the unordered one has lost its turn'); same(r.after, 'foe', 'then the enemies\' turn'); same(r.orders, 0, 'no order left'); same(r.endAgain, false, 'END TURN in theirs: nothing');
        same(r.round, 2, 'round 2'); same(r.who2, 'you', 'yours again'); same(r.acted2, 0, 'all three to order'); same(r.notYet, false, 'two of three ordered: waiting'); same(r.whoAll, 'you', 'the third given'); same(r.auto, true, 'every follower ordered: the play-out on its own'); same(r.seq2, '1 0 2', 'in the order given');
    });
    check('FORMATIONS, A GRID (the owner, 2026-12-05: "Saved presets", "Who stands where", 3, "Offensive, defensive, balanced"; then "you should be able to move the tiles around in a grid, and that\'s the way they will spawn inside of a battle"): each placed on a hex of the grid; onto a taken hex the two swap, onto its own it comes off; a drag on the panel places it; in a battle each starts on the hex its grid hex stands for; saved and read back; the three places of build gv read as hexes; an odd record reads as empty', () => {
        const r = J(`(function(){ const o = {}; __plan(3); for (const u of followers) u.playStyle = 'balanced'; const sq = _cbFrontFirst(_cbSquad()); o.n = sq.length; if (sq.length < 3) return o;
            const U = f => followerUid(f), at = (i, f) => { const c = formationSets[i].find(c => c.u === U(f)); return c ? c.d + ':' + c.s : '-'; };
            formationReset(); o.same = formationOrder(sq).every((f, i) => f === sq[i]); o.size = FORMATIONS.depth + 'x' + FORMATIONS.wide;
            formationPlace(1, 0, 0, sq[2]); formationPlace(1, 2, 1, sq[0]); formationUse(1); o.order = formationOrder(sq).map(f => sq.indexOf(f)).join();
            formationPlace(1, 0, 0, sq[0]); o.swap = at(1, sq[0]) + ',' + at(1, sq[2]);
            formationPlace(1, 0, 0, sq[2]); formationPlace(1, 0, 0, sq[2]); o.off = at(1, sq[2]); formationPlace(1, 9, 0, sq[2]); o.bad = at(1, sq[2]); formationPlace(1, 0, 0, sq[2]);
            formationPlace(1, 4, -1, sq[1]); o.cells = sq.map(f => at(1, f)).join();
            _cbLayout(); const L = _cb.lay, front = Math.max(0, L && Number.isFinite(L.mx) ? CARD_BATTLE.lineGap - CARD_BATTLE.upFront : 0);
            const uv = f => { const s = _cb.slots.get(f); return s ? [-((s.x - L.mx) * L.ux + (s.y - L.my) * L.uy), ((s.x - L.mx) * -L.uy + (s.y - L.my) * L.ux) / (L.uy ? 1 : CB_HEX_H)] : [NaN, NaN]; };
            o.uv = sq.map(f => uv(f).map(v => v.toFixed(2)).join('/')).join(' ');
            o.depth = sq.every(f => { const c = formationCell(f); return Math.abs(uv(f)[0] - (front + c.d)) <= 0.6; }); o.rows = Math.abs(uv(sq[2])[1]) < 0.6 && uv(sq[0])[1] * uv(sq[1])[1] < 0 && Math.abs(Math.abs(uv(sq[0])[1]) - 1) < 0.6;
            o.youBehind = uv(player)[0] > Math.max(...sq.map(f => uv(f)[0]));
            const saved = JSON.parse(JSON.stringify(deckSaveCollect())); formationReset(); deckSaveApply(saved); o.back = formationInUse === 1 && sq.map(f => at(1, f)).join() === o.cells;
            formationApply({ use: 2, sets: [[null, null, null], [null, null, null], [U(sq[2]), U(sq[0]), null]] }); o.old = formationInUse === 2 && at(2, sq[2]) === '2:0' && at(2, sq[0]) === '3:1' && at(2, sq[1]) === '-';
            formationApply(saved.formations); const t = sq[1]; t.playStyle = 'tank'; _cbLayout(); o.tankBack = uv(t)[0] > uv(sq[0])[0];
            formationApply({ use: 1, sets: [[{ u: U(sq[0]), d: 0, s: 0 }, { u: U(sq[1]), d: 0, s: 0 }, { u: U(sq[2]), d: 7, s: 0 }, 'x']] }); o.dupe = formationSets[0].length === 1;
            formationApply({ use: 9, sets: 'x' }); o.odd = formationInUse === 0 && formationSets.every(s => !s.length); o.names = FORMATIONS.names.join(); return o; })()`);
        same(r.n, 3, 'three in the line'); same(r.size, '5x3', 'the grid: 5 deep, 3 across'); same(r.same, true, 'an empty formation leaves the order'); same(r.order, '2,0,1', 'the formation\'s order, front to back, the rest after');
        same(r.swap, '0:0,2:1', 'one moved onto another\'s hex swaps with it'); same(r.off, '-', 'onto its own hex: taken off'); same(r.bad, '-', 'a hex off the grid: nothing'); same(r.cells, '2:1,4:-1,0:0', 'the three on their hexes');
        same(r.depth, true, 'in the battle each stands its column back from the front of your side: ' + r.uv); same(r.rows, true, 'and its row to the side, top and bottom on opposite sides: ' + r.uv); same(r.youBehind, true, 'you behind them all');
        same(r.back, true, 'saved with the decks and read back'); same(r.old, true, 'a run saved with the three places (build gv): FRONT, MIDDLE on their hexes'); same(r.tankBack, true, 'a TANK the formation places at the back stands at the back, not up front');
        same(r.dupe, true, 'a record with two on one hex, or a hex off the grid: only the first kept'); same(r.odd, true, 'an odd record: empty, the first in use'); same(r.names, 'OFFENSIVE,DEFENSIVE,BALANCED', 'the names');
    });
    check('FORMATIONS: THE TEAM POSITIONS, A, B AND C (the owner, 2026-12-12: "You choose which position he is in the formation a b or c"): three spots on each grid; picked, a follower goes onto its spot (one there trades places, or moves to a free spot); dragged onto an empty hex, its letter goes with it; saved, and a run saved before them takes them from where its followers stand', () => {
        const r = J(`(function(){ const o = {}; __plan(3); const sq = _cbFrontFirst(_cbSquad()); o.n = sq.length; if (sq.length < 3) return o;
            const U = f => followerUid(f), at = f => { const c = formationSets[0].find(c => c.u === U(f)); return c ? c.d + ':' + c.s : '-'; }, L = () => sq.map(f => formationLetter(formationPos(f)) || '-').join(''), sp = i => formationSpots[i].map(c => c.d + ':' + c.s).join(' ');
            formationReset(); formationUse(0); o.start = sp(0);
            formationPick(sq[0], 1); o.p1 = L() + ' ' + at(sq[0]);
            formationPick(sq[1], 1); o.p2 = L();
            formationPick(sq[0], 1); o.p3 = L();
            formationPick(sq[2], 2); o.p4 = L() + ' ' + at(sq[2]);
            formationPlace(0, 3, 0, sq[2]); o.drag = L() + ' ' + sp(0);
            formationPlace(0, 1, -1, sq[2]); o.dragSwap = L() + ' ' + at(sq[0]) + ' ' + at(sq[2]);
            formationPick(sq[1], null); o.none = L() + ' ' + sp(0);
            formationPlace(0, 4, 1, sq[1]); o.fromList = L() + ' ' + sp(0);
            o.again = formationPick(sq[1], 2) && L();
            const saved = JSON.parse(JSON.stringify(deckSaveCollect())); formationReset(); deckSaveApply(saved); o.back = L() + ' ' + sp(0);
            formationApply({ use: 0, sets: [[{ u: U(sq[0]), d: 3, s: 1 }, { u: U(sq[1]), d: 2, s: 0 }], [], []] }); o.old = L() + ' ' + sp(0) + ' | ' + sp(1);
            formationApply({ use: 0, sets: [[], [], []], spots: [[{ d: 0, s: 0 }, { d: 0, s: 0 }, { d: 1, s: 1 }], 'x', [{ d: 2, s: 0 }, { d: 3, s: 0 }, { d: 4, s: 0 }]] }); o.odd = sp(0) + ' | ' + sp(1) + ' | ' + sp(2);
            spawnFollowerAtCrystal('fire'); const out = followers[followers.length - 1]; o.outside = sq.indexOf(out) < 0 && _fmnSquad().indexOf(out) < 0 ? formationPick(out, 0) : 'in the squad'; followers.pop(); actors = actors.filter(a => a !== out);
            formationReset(); return o; })()`);
        same(r.n, 3, 'three in the line'); same(r.start, '0:0 1:-1 1:1', 'A at the front in the middle, B and C behind it');
        same(r.p1, 'B-- 1:-1', 'B picked: onto B'); same(r.p2, 'AB-', 'B for one off the grid: the one on B moves to a free spot (A)'); same(r.p3, 'BA-', 'B for one on A: the two trade places');
        same(r.p4, 'BAC 1:1', 'C'); same(r.drag, 'BAC 0:0 1:-1 3:0', 'dragged onto an empty hex: its letter (C) goes with it'); same(r.dragSwap, 'CAB 3:0 1:-1', 'dragged onto another: they swap hexes and letters');
        same(r.none, 'C-B 0:0 1:-1 3:0', 'NONE: off the formation, its spot stays'); same(r.fromList, 'CAB 4:1 1:-1 3:0', 'from off the grid onto an empty hex: the free letter (A) comes there');
        same(r.again, 'ACB', 'C for the one on A: it takes C, the one there takes A');
        same(r.back, 'ACB 4:1 1:-1 3:0', 'saved with the decks and read back, the spots where they were');
        same(r.old, 'BA- 2:0 3:1 0:0 | 0:0 1:-1 1:1', 'a run saved before the letters: its placed ones, front to back, are A and B; the empty one its starting spots');
        same(r.odd, '0:0 1:-1 1:1 | 0:0 1:-1 1:1 | 2:0 3:0 4:0', 'odd spots (two on one hex, not a list) read as the starting ones; three good ones kept');
        same(r.outside, false, 'one out of the squad is given no position');
    });
    check('(THE OLD RULE, CARD_BATTLE.noPoints off) STUNNED LOSES THE WHOLE TURN, SLOWED ONE POINT (the owner, 2026-12-06: "Stunned yes slowed no"): a FAST one of yours stunned loses both its points (its moment, then the next one up), slowed or soaked only its first (its moment, then it is still up with its second, no second moment); a FAST enemy the same', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); CARD_BATTLE.noPoints = false; CARD_BATTLE.speedFast = __SPEED.fast; CARD_BATTLE.tiles = __SPEED.tiles.map(t => t.slice()); CARD_BATTLE.showAll = true; const keepSoak = SOAKED.turnChance; SOAKED.turnChance = 1;
            const one = (set) => { for (const u of followers) { u.stunned = 0; u.slowed = 0; u.soaked = 0; } f.baseMoveSpeed = f.moveSpeed = 0.03; set(f); _cb.turn = { who: 'you', t0: _cbF() }; _cbYourTurn(); const fast = !!f._cbSpeedPt; const beats = [];
                for (let i = 0; i < 400; i++) { __live(1); const T = _cb.turn; if (T && T.who === 'act' && T.lost && T.f === f && beats.indexOf(T.lostWord) < 0) beats.push(T.lostWord); if (T && T.who === 'you' && !(T.lost) && _cb.acted.has(f) && beats.length) break; }
                return [fast, beats.join('+'), _cbCurrent() === f, _cbSpent(f)].join(); };
            try { o.stun = one(u => { u.stunned = 60; }); o.slow = one(u => { u.slowed = 120; u.slowFactor = 0.6; }); o.soak = one(u => { u.soaked = 600; }); } finally { SOAKED.turnChance = keepSoak; for (const u of followers) { u.stunned = 0; u.slowed = 0; u.soaked = 0; } }
            const fq = (set) => { a.stunned = 0; a.slowed = 0; set(a); a.baseMoveSpeed = a.moveSpeed = 0.03; const keep = _cbNextFoe; let q = null; _cbNextFoe = () => { q = _cb.turn.queue.slice(); }; try { _cbFoesTurn(false); } finally { _cbNextFoe = keep; } a.stunned = 0; a.slowed = 0; return q ? q.filter(x => x === a).length : -1; };
            o.foeSlow = fq(u => { u.slowed = 120; u.slowFactor = 0.6; }); o.foeTier = cardBattleFast({ baseMoveSpeed: 0.03, slowed: 1, slowFactor: 0.5 }); return o; })()`);
        same(r.stun, 'true,STUNNED,false,true', 'stunned: FAST, its moment, then not up again, both points spent');
        same(r.slow, 'true,SLOWED,true,false', 'slowed: FAST, its moment, then still up with its second point');
        same(r.soak, 'true,SOAKED,true,false', 'soaked (a chance of 1): its moment, then still up with its second point, no second moment');
        same(r.foeSlow, 2, 'a FAST enemy slowed keeps its two goes in the queue (the first lost to the slow)'); same(r.foeTier, false, 'a FAST one slowed to half still shows as not FAST (its pace)');
    });
    check('(THE OLD RULE, CARD_BATTLE.noPoints off) SPEED (the owner, 2026-12-05: "speed is attributed to how many action points you get in a turn, and how many tiles you can walk on each action point"; "Everyone", "3 tiers", "Anything but a 2nd attack", "Always normal"): FAST (0.026 or more) 2 points and 2 hexes, NORMAL 1 and 2, SLOW 1 and 1; your cube NORMAL; a FAST one of yours plans an attack and a MOVE but not two attacks, a NORMAL one one order; a FAST enemy has a second go', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); CARD_BATTLE.noPoints = false; CARD_BATTLE.speedFast = __SPEED.fast; CARD_BATTLE.tiles = __SPEED.tiles.map(t => t.slice()); const g = followers[1];
            const at = s => { const u = { baseMoveSpeed: s }; return (cardBattleFast(u) ? 2 : 1) + '/' + _cbTiles(u); }; o.tiers = [0.03, 0.026, 0.02, 0.016, 0.01].map(at).join();
            o.slowed = cardBattleFast({ baseMoveSpeed: 0.03, slowed: 1, slowFactor: 0.5 }); o.cube = cardBattleFast(player) + '/' + _cbTiles(player);
            f.baseMoveSpeed = f.moveSpeed = 0.03; g.baseMoveSpeed = g.moveSpeed = 0.02; _cb.turn = { who: 'you', t0: _cbF() }; _cbYourTurn(); for (const u of followers) if (_cb.decks.get(u)) _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }];   /* (the round's own deal put back to basics, as __plan has it) */ o.turn = _cb.turn && _cb.turn.who; o.pts = [f._cbSpeedPt, g._cbSpeedPt].join();
            o.f1 = cardBattlePlay(f, 'basic', null, a, true); o.why1 = _cb.say ? _cb.say.text : ''; o.f2 = cardBattlePlay(f, 'basic', null, a, true); o.why = _cb.say ? _cb.say.text : '';
            const to = cardBattleWalkSquares(f)[0]; o.f3 = !!to && cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true);
            o.g1 = cardBattlePlay(g, 'basic', null, a, true); o.g2 = cardBattlePlay(g, 'basic', null, a, true);
            for (const o2 of cardBattleOrders().slice()) cardBattleUnorder(o2.f); _cb.orders = []; _cb.acted.clear();
            a.baseMoveSpeed = a.moveSpeed = 0.03; const b = __ant(a.x + 0.5, a.y + 1.2); b.baseMoveSpeed = b.moveSpeed = 0.01; if (_cb.foes.indexOf(b) < 0) _cb.foes.push(b);
            const keep = _cbNextFoe; let q = null; _cbNextFoe = () => { q = _cb.turn.queue.slice(); }; try { _cbFoesTurn(false); } finally { _cbNextFoe = keep; } o.foe = !!q && q.filter(x => x === a).length === 2 && q.indexOf(a) + 1 === q.lastIndexOf(a) && q.filter(x => x === b).length === 1; o.q = q ? q.map(x => x === a ? 'a' : x === b ? 'b' : 'o').join('') : 'none'; return o; })()`);
        same(r.tiers, '2/2,2/2,1/2,1/2,1/1', 'FAST, FAST, NORMAL, NORMAL, SLOW: points/hexes'); same(r.slowed, false, 'a FAST one slowed to half is not FAST'); same(r.cube, 'false/2', 'your cube NORMAL');
        same(r.pts, 'true,false', 'the FAST one has its second point this round, the NORMAL one not');
        same(JSON.stringify([r.f1, r.f2, r.f3]), '[true,false,true]', 'FAST: an attack, a second attack refused, a MOVE (' + r.turn + ': ' + r.why1 + ' / ' + r.why + ')'); ok(/ONE ATTACK A TURN/.test(r.why), 'the banner says why: ' + r.why);
        same(JSON.stringify([r.g1, r.g2]), '[true,false]', 'NORMAL: one order'); same(r.foe, true, 'a FAST enemy goes twice, straight after itself; a SLOW one once: ' + r.q);
    });
    check('NO ACTION POINTS (the owner, 2026-12-06, docs/INSTINCT-BATTLES.md §9.23: "Let\'s get rid of the action points"; "One thing only"; "Moves fewer hexes"; "Nothing actually"): FAST walks 3 hexes and has no second order, NORMAL 2, SLOW 1; a slowed follower keeps its turn and walks fewer hexes, a stunned one loses it; a FAST enemy goes once, a slowed enemy is not held; Instinct\'s level 5 gives nothing; QUICK STEP still gives a second order', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); CARD_BATTLE.speedFast = __SPEED.fast; const g = followers[1]; o.np = CARD_BATTLE.noPoints;
            const at = s => { const u = { baseMoveSpeed: s }; return _cbTiles(u); }; o.tiers = [0.03, 0.026, 0.02, 0.016, 0.01].map(at).join(); o.slowHex = _cbTiles({ baseMoveSpeed: 0.03, slowed: 1, slowFactor: 0.6 });
            f.baseMoveSpeed = f.moveSpeed = 0.03; _cb.turn = { who: 'you', t0: _cbF() }; _cbYourTurn(); for (const u of followers) if (_cb.decks.get(u)) _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }];
            o.pt = [!!f._cbSpeedPt, f._cbExtra || 0, _cb.instAp].join(); o.f1 = cardBattlePlay(f, 'basic', null, a, true); const to = cardBattleWalkSquares(f)[0]; o.f2 = !!to && cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true); o.why = _cb.say ? _cb.say.text : '';
            for (const o2 of cardBattleOrders().slice()) cardBattleUnorder(o2.f); _cb.orders = []; _cb.acted.clear();
            o.heldSlow = _cbHeldWord(Object.assign(f, { slowed: 120, slowFactor: 0.6, stunned: 0 })); o.heldStun = _cbHeldWord(Object.assign(f, { slowed: 0, stunned: 60 })); f.stunned = 0; f.slowed = 0;
            a.baseMoveSpeed = a.moveSpeed = 0.03; const keep = _cbNextFoe; let q = null; _cbNextFoe = () => { q = _cb.turn.queue.slice(); }; try { _cbFoesTurn(false); } finally { _cbNextFoe = keep; } o.foe = q ? q.filter(x => x === a).length : -1;
            _cb.inst.level = INSTINCT.top; _cb.inst.ticks = 0; _cb.turn = { who: 'you', t0: _cbF() }; _cbYourTurn(); o.inst5 = _cb.instAp; return o; })()`);
        same(r.np, true, 'the game\'s rule is NO ACTION POINTS'); same(r.tiers, '3,3,2,2,1', 'FAST, FAST, NORMAL, NORMAL, SLOW: hexes'); same(r.slowHex, 2, 'a FAST one slowed (×0.6) walks fewer hexes');
        same(r.pt, 'false,0,0', 'no second point for FAST, none from Instinct'); same(JSON.stringify([r.f1, r.f2]), '[true,false]', 'FAST: one order, a MOVE after it refused (' + r.why + ')');
        same(r.heldSlow, null, 'a slowed follower is not held: it keeps its turn'); same(r.heldStun, 'STUNNED', 'a stunned one loses it'); same(r.foe, 1, 'a FAST enemy goes once'); same(r.inst5, 0, 'Instinct\'s level 5 gives nothing');
    });
    check('THE PLANNED SQUARE (the owner, 2026-12-05: "if you move one of your creatures out of the way [...] you can then move a creature [...] within the same turn"): a MOVE ordered frees its hex for the next order and takes the one it goes to; taken back, a MOVE onto that hex goes back too; played out, each ends where it was sent', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); const g = followers[1]; for (const u of followers) { u.moveSpeed = u.baseMoveSpeed = 0.028; __nextTo(u, a); } a.canAct = false;
            const K = (q) => cardHexKey(q[0], q[1]), f0 = _cbSq(f).slice(), g0 = _cbSq(g).slice(); o.dist = Math.hypot(f0[0] - g0[0], f0[1] - g0[1]) < 3;
            const has = (u, q) => cardBattleWalkSquares(u).some(c => K(c) === K(q));
            o.before = has(g, f0);
            const to = cardBattleWalkSquares(f).find(c => K(c) !== K(g0) && Math.hypot(c[0] - g0[0], c[1] - g0[1]) > 1.5); o.to = !!to; if (!to) return o;
            o.fOrd = cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true); o.planned = K(_cbSq(f)) === K(to) && K(_cb.slots.get(f) ? [_cb.slots.get(f).x, _cb.slots.get(f).y] : f0) === K(f0);
            o.after = has(g, f0); o.toTaken = !has(g, to);
            o.gOrd = cardBattlePlay(g, 'walk', null, { x: f0[0], y: f0[1], tile: true }, true); o.n = cardBattleOrders().length;
            o.back = cardBattleUnorder(f); o.left = cardBattleOrders().length; o.gFree = !_cb.acted.has(g);
            cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true); cardBattlePlay(g, 'walk', null, { x: f0[0], y: f0[1], tile: true }, true);
            o.end = cardBattleEndTurn(); __playOut(); const sf = _cb.slots.get(f), sg = _cb.slots.get(g); o.fAt = !!sf && K([sf.x, sf.y]) === K(to); o.gAt = !!sg && K([sg.x, sg.y]) === K(f0); return o; })()`);
        same(r.dist, true, 'the two near each other'); same(r.before, false, 'before: the first one\'s hex is taken'); same(r.to, true, 'a hex to send it to');
        same(r.fOrd, true, 'its MOVE ordered'); same(r.planned, true, 'for the plan it stands where it goes; its square is unchanged until it plays'); same(r.after, true, 'after: its old hex free for the next'); same(r.toTaken, true, 'the hex it goes to taken');
        same(r.gOrd, true, 'the second one ordered onto the hex left'); same(r.n, 2, 'two orders');
        same(r.back, true, 'the first taken back'); same(r.left, 0, 'the MOVE onto its hex taken back too'); same(r.gFree, true, 'its action point its own again');
        same(r.end, true, 'END TURN'); same(r.fAt, true, 'the first ends where it was sent'); same(r.gAt, true, 'the second on the hex the first left');
    });
    check('THE MOVE PREVIEW + CHAIN MOVE BY SPEED (the owner, 2026-12-23: a clean hologram ribbon along the path, a translucent glass ghost where it will be, another follower may move to the hex it leaves; no dotted lines): previews carry path/destination only while planning; the destination is reserved, a swap onto a hex nobody leaves is refused; by speed the faster follower waits for the hex to clear and still lands there; the blocker stunned, it holds and never stacks; taking the first MOVE back takes both previews', () => {
        { const cb = rd('js/cardbattle.js'), gv = rd('view3d/gameview.js');
          const seg = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
          ok(!/setLineDash/.test(seg(cb, 'function _cbMovePreviewDraw', 'function _cbReachBonus')), 'the 2D ribbon/ghost fallback draws no dotted lines');
          ok(!/wireframe|PointsMaterial/.test(seg(gv, 'const ghosts = new Map()', '// ONE FRAME:')), 'the 3D ribbon/ghost is solid hologram glass, no wireframe or dotted vertices');
          ok(/ribbonBuild/.test(gv) && /moveBand: true/.test(gv), 'the view builds the ribbon and says so, so the floor layer does not draw it twice');
          // CLEAN, NOT BLOCKY (the owner, 2026-12-23, of the square band: "the arrows look too blocky now... just plopped in... I just want it to look clean... things are overlapping"): ONE continuous ribbon geometry, direction in its surface texture, arrowhead its own flared end — no segment boxes, joints, spine, chevron meshes or cone stacked on the path
          const rib = seg(gv, 'const ghosts = new Map()', 'function ghostBuild');
          ok(/function ribbonGeometry/.test(rib) && /new T\.BufferGeometry/.test(rib) && /ribbonTexture/.test(rib), 'the path is one extruded ribbon geometry with an inlaid streak texture');
          ok(!/BoxGeometry|ConeGeometry|bandSeg|chevMat|chevrons\.push/.test(rib), 'no boxes, cone, segments or chevron meshes overlapping the path');
          ok(/hexRingGeometry/.test(rib), 'the hex outlines are single annulus strips, not six overlapping segments');
          // DIRECTION (the owner, 2026-12-23: "Looks backwards"): texture u grows along travel and the chevron in the texture points +u; the flow offset falls so the streaks drift origin -> destination; the ribbon tip station sits past the destination along the final step; the ghost faces that step; the 2D streak point and tip likewise lead
          ok(/uv\.push\(s \/ 0\.62/.test(rib), 'ribbon u grows with distance along the path (travel direction)');
          ok(/c\.lineTo\(ox \+ 150, 32\)/.test(rib) && /c\.moveTo\(ox \+ 92, 7\)/.test(rib), 'the inlaid chevron point (x=150) leads its arms (x=92) along +u');
          ok(/B\.tex\.offset\.x = -\(\(f0 \* 0\.0055\) % 1\)/.test(rib), 'the streak flow runs origin -> destination (falling offset)');
          ok(/st\.push\(\[tipS, 0\.004\]\)/.test(rib) && /tipS = total \+ 0\.07/.test(rib), 'the arrow tip is the ribbon end, on the destination along the final step');
          ok(/face = Math\.PI \/ 2 - Math\.atan2\(m\.to\[1\] - pa\[1\], m\.to\[0\] - pa\[0\]\)/.test(gv) && /h\.rotation\.y = face/.test(gv), 'the ghost faces its final step, not back at its origin');
          const cb2 = seg(cb, 'function _cbMovePreviewDraw', 'function _cbMoveGhostFallbackDraw');
          ok(/ctx\.lineTo\(a\.x \+ a\.dx \* 7, a\.y \+ a\.dy \* 7\)/.test(cb2) && /a\.x - a\.dx \* 7/.test(cb2), 'the 2D streak point leads (+dx), arms behind, clipped inside the ribbon');
          ok(/st\.push\(\[total \+ 6, 0\.4, -1\]\)/.test(cb2), 'the 2D ribbon tip leads into the destination');
          ok(/ctx\.clip\(\)/.test(cb2), 'the 2D streaks are clipped inside the ribbon surface, nothing on top'); }
        const setup = () => { const { f, a } = __plan(3); const g = followers[1]; for (const u of followers) { u.moveSpeed = u.baseMoveSpeed = 0.028; __nextTo(u, a); } a.canAct = false; CARD_BATTLE.speedRound = true;
            const K = q => cardHexKey(q[0], q[1]), f0 = _cbSq(f).slice(), g0 = _cbSq(g).slice();
            const to = cardBattleWalkSquares(f).find(c => K(c) !== K(g0) && Math.hypot(c[0] - g0[0], c[1] - g0[1]) > 1.5);
            return { f, g, a, K, f0, g0, to }; };
        const r = J(`(function(){ const o = {}; const S = (${setup.toString()})(); const { f, g, a, K, f0, g0, to } = S; o.to = !!to; if (!to) return o;
            o.swapBefore = cardBattleWalkSquares(g).some(c => K(c) === K(f0));
            o.fOrd = cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true);
            let P = cardBattleMovePreviews(); o.p1 = P.length + ':' + (P[0] && P[0].u === f) + ':' + (P[0] && K(P[0].to) === K(to)) + ':' + (P[0] && P[0].path.length > 0) + ':' + (P[0] && K(P[0].from) === K(f0));
            o.destTaken = !cardBattleWalkSquares(g).some(c => K(c) === K(to));
            o.gOrd = cardBattlePlay(g, 'walk', null, { x: f0[0], y: f0[1], tile: true }, true);
            P = cardBattleMovePreviews(); o.p2 = P.length;
            o.back = cardBattleUnorder(f); o.pAfterBack = cardBattleMovePreviews().length + ':' + cardBattleOrders().length;
            cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true);
            cardBattlePlay(g, 'walk', null, { x: f0[0], y: f0[1], tile: true }, true);
            g.baseMoveSpeed = g.moveSpeed = 0.04; f.baseMoveSpeed = f.moveSpeed = 0.01;   /* the second is faster: by speed it would arrive before the hex clears */
            o.end = cardBattleEndTurn(); o.pPlaying = cardBattleMovePreviews().length; __playOut();
            const sf = _cb.slots.get(f), sg = _cb.slots.get(g);
            o.fAt = !!sf && K([sf.x, sf.y]) === K(to); o.gAt = !!sg && K([sg.x, sg.y]) === K(f0);
            o.waited = cardBattleLog().some(x => /WAITS FOR .* TO CLEAR ITS HEX/.test(x));
            o.noStack = !(sf && sg && K([sf.x, sf.y]) === K([sg.x, sg.y]));
            return o; })()`);
        same(r.to, true, 'a hex to send the first to'); same(r.swapBefore, false, 'before any MOVE, the other hex is taken (no swap)');
        same(r.fOrd, true, 'first MOVE ordered'); same(r.p1, '1:true:true:true:true', 'one preview: its creature, destination, a real path, its origin: ' + r.p1);
        same(r.destTaken, true, 'the ghost hex is reserved'); same(r.gOrd, true, 'second ordered into the vacated hex'); same(r.p2, 2, 'two previews');
        same(r.back, true, 'first taken back'); same(r.pAfterBack, '0:0', 'both previews and orders gone (cancel cascade)');
        same(r.end, true, 'END TURN'); same(r.pPlaying, 0, 'no previews in the play-out (enemy plans stay secret too)');
        same(r.fAt, true, 'the slower first ends where sent'); same(r.gAt, true, 'the faster second waited and landed on the vacated hex');
        same(r.waited, true, 'the wait is said in the log'); same(r.noStack, true, 'never two on one hex');
        const r2 = J(`(function(){ const o = {}; const S = (${setup.toString()})(); const { f, g, K, f0, g0, to } = S; if (!to) return o;
            cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true);
            cardBattlePlay(g, 'walk', null, { x: f0[0], y: f0[1], tile: true }, true);
            g.baseMoveSpeed = g.moveSpeed = 0.04; f.baseMoveSpeed = f.moveSpeed = 0.01; f.stunned = 600;
            cardBattleEndTurn(); __playOut();
            const sf = _cb.slots.get(f), sg = _cb.slots.get(g);
            o.fStays = !!sf && K([sf.x, sf.y]) === K(f0); o.gHolds = !!sg && K([sg.x, sg.y]) === K(g0);
            o.held = cardBattleLog().some(x => /ITS HEX STAYED TAKEN/.test(x));
            o.noStack = !(sf && sg && K([sf.x, sf.y]) === K([sg.x, sg.y])); o.left = (_cb.moveWait || []).length;
            return o; })()`);
        same(r2.fStays, true, 'stunned blocker stays'); same(r2.gHolds, true, 'the waiter holds where it was');
        same(r2.held, true, 'said in the log'); same(r2.noStack, true, 'no stacking'); same(r2.left, 0, 'nothing left waiting');
    });
    check('A MOVE WHOSE HEX AN ENEMY TOOK FIRST WALKS AS FAR AS IT CAN (the owner, 2026-12-27: "my whole movement path was denied because he moved to that one spot when I had moved up 3 other spaces"): it stops on the last free hex of the path it planned, said in the log, never on the enemy\'s hex; with the hex before it taken too, the one before that; a hex one step off and taken: it holds, as before', () => {
        const go = speed => J(`(function(){ const o = {}; const { f, a } = __plan(3); a.canAct = false; CARD_BATTLE.speedRound = ${speed}; for (const k of ['slowed', 'stunned', 'burning', 'soaked', 'glitched', 'poisoned', 'defenseShredded']) f[k] = 0; f.baseMoveSpeed = f.moveSpeed = 0.05; o.tiles = _cbTiles(f);   /* (a pace of its own, quick enough for three hexes whatever its die shows this round) */ const K = c => cardHexKey(c[0], c[1]), at = u => { const q = _cb.slots.get(u); return q ? K([q.x, q.y]) : null; }, put = (u, c) => { u.x = u.targetX = u.visualX = c[0]; u.y = u.targetY = u.visualY = c[1]; u.path = null; _cb.slots.set(u, { x: c[0], y: c[1] }); };
            const f0 = _cbSq(f).slice(); let best = null; for (const c of cardHexRoom().cells) { const P = _cbStepPath(f, c[0], c[1]); if (P && (!best || P.length > best.length)) best = P; if (best && best.length >= 3) break; }
            o.len = best ? best.length : 0; if (!best || best.length < 3) return o; const to = best[best.length - 1];
            o.ordered = !!cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true); const P = _cb.orders.find(x => x.f === f && x.kind === 'walk').walkPath.map(c => [c[0], c[1]]); o.planned = P.length;
            put(a, P[P.length - 1]); cardBattleEndTurn(); __playOut();   /* (the enemy on its hex before its turn comes) */
            o.at = at(f) === K(P[P.length - 2]); o.notOn = at(f) !== at(a); o.moved = at(f) !== K(f0); o.said = cardBattleLog().some(x => /ITS HEX WAS TAKEN/.test(x) && /STOPS SHORT/.test(x)); o.held = cardBattleLog().some(x => /ITS HEX STAYED TAKEN/.test(x));
            /* the helper, asked outright: the last two hexes of a path taken; a path of one step */
            const b = __walker(P[P.length - 2][0], P[P.length - 2][1]); b.canAct = false; _cb.foes.push(b); put(f, f0); put(a, P[P.length - 1]); put(b, P[P.length - 2]);
            const s2 = _cbWalkShort(f, { walkPath: P }); o.two = !!s2 && K([s2.x, s2.y]) === K(P[P.length - 3]); o.one = _cbWalkShort(f, { walkPath: [P[0]] }); o.speed = _cbSpeedOn(); CARD_BATTLE.speedRound = false; return o; })()`);
        for (const speed of [true, false]) { const r = go(speed), w = speed ? 'by speed: ' : 'in the order given: '; ok(r.len >= 3, w + 'a path of three steps to plan: ' + r.len + ', its hexes a MOVE ' + r.tiles); same(r.speed, speed, w + 'the way the round is played');
        ok(r.len >= 3, w + 'a path of three steps to plan: ' + r.len); same(JSON.stringify([r.ordered, r.planned >= 3]), '[true,true]', w + 'the MOVE ordered');
        same(JSON.stringify([r.at, r.notOn, r.moved, r.said, r.held]), '[true,true,true,true,false]', w + 'on the last free hex of its path, not the enemy\'s, moved, said, not held');
        same(r.two, true, w + 'two taken: the hex before them'); same(r.one, null, w + 'one step off: nowhere short of it'); }
    });
    check('a held attack whose target is gone when its turn comes goes to the nearest enemy in reach; none in reach, it is lost; a held MOVE walks where it was dropped; a BLOCK order holds; the turn\'s camera is drawn toward the one acting', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(3); const g = followers[1], h = followers[2]; const b = __walker(a.x + 5, a.y); b.health = b.maxHealth = 1e6; b.canAct = false; a.canAct = false; _cb.foes.push(b); _cb.slots.set(b, { x: b.x, y: b.y }); __nextTo(f, a); __nextTo(g, a); { const tk = new Set([..._cb.slots.entries()].filter(e => e[0] !== h).map(e => cardHexKey(e[1].x, e[1].y))), c3 = cardHexRoom().cells.filter(c => !tk.has(cardHexKey(c[0], c[1])) && Math.abs(Math.hypot(c[0] - a.x, c[1] - a.y) - 3) < 0.4 && cardHexNb(c[0], c[1]).some(n => cardHexRoom().keys.has(cardHexKey(n[0], n[1])) && !tk.has(cardHexKey(n[0], n[1]))))[0]; h.x = h.targetX = h.visualX = c3[0]; h.y = h.targetY = h.visualY = c3[1]; _cb.slots.set(h, { x: c3[0], y: c3[1] }); }   /* (three tiles off on a hex of THE BATTLE STAGE's field with a free one beside it, 2026-12-12) */
            const near = cardHexNb(_cbSq(h)[0], _cbSq(h)[1]).filter(c => cardHexRoom().keys.has(cardHexKey(c[0], c[1])) && ![..._cb.slots.values()].some(q => cardHexKey(q.x, q.y) === cardHexKey(c[0], c[1])))[0]; cardBattlePlay(f, 'basic', null, a, true);   /* (a hex of the field: THE BATTLE STAGE's, 2026-12-12) */ cardBattlePlay(g, 'basic', null, a, true); o.walk = cardBattlePlay(h, 'walk', null, { x: near[0], y: near[1], tile: true });
            o.inReach = _cb.orders.map(x => x.inReach).join(); a.health = 0; a.dead = true;   /* (the target gone before END TURN) */
            o.canHitB = _cbCanHit(f, b, 'basic', null) + ':' + _cbCanHit(g, b, 'basic', null); const bHp = b.health; cardBattleEndTurn(); let camMax = 0; for (let i = 0; i < 3000 && cardBattlePlaying(); i++) { const c = cardBattleCam(); if (c && c.zoom > camMax) camMax = c.zoom; __live(1); }
            o.bHit = b.health < bHp; o.lost = _cb.say ? _cb.say.text : ''; o.hAt = cardHexKey(_cbSq(h)[0], _cbSq(h)[1]) === cardHexKey(near[0], near[1]); o.camIn = camMax > CARD_BATTLE.zoom + 1e-6; o.after = (cardBattlePlaying() ? 'playing' : cardBattleTurnInfo().who === 'foe' ? 'foe' : _cb.round === 2 ? 'foe' : cardBattleTurnInfo().who) + ':' + cardBattleOrders().length;
            __toPick(); for (const u of followers) { _cb.decks.get(u).hand = [{ kind: 'block', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; } o.block = cardBattlePlay(f, 'block', null, null, true); o.blockOrder = cardBattleOrders().map(x => x.kind).join(); b.moveSpeed = b.baseMoveSpeed = 0; /* (the one left cannot walk either: on the old floor it stood out of the battle's way, past a wall; on the hexagon floor's open hall it walked at you, 2026-12-12) */ cardBattleEndTurn(); o.blocking = /BLOCKING/.test(_cb.say ? _cb.say.text : '') || !!f._cbBlock; o.whoAfterBlock = cardBattleTurnInfo().who + ':' + (_cb.round >= 2);   /* (the one enemy left cannot act: the enemies' phase and your next round pass in the same instant and clear the block, so the block's own banner is read) */   /* (read during the play-out: the enemies' phase after it passes at once and your next round clears every block) */ return o; })()`);
        same(r.inReach, 'true,true,false', 'two attacks in reach, a MOVE'); same(r.walk, true, 'the MOVE held'); same(r.canHitB, 'false:false', 'the other enemy out of both their reach'); same(r.bHit, false, 'the other enemy was not struck: no enemy in reach, the orders lost'); same(/ITS TARGET IS GONE$/.test(r.lost), true, 'said so: ' + r.lost); same(r.hAt, true, 'the MOVE walked where it was dropped'); same(r.camIn, true, 'the camera drawn in during the play-out'); same(r.after, 'foe:0', 'the play-out over, the enemies\' turn (over at once: the one left cannot act)');
        same(r.block, true, 'a BLOCK held'); same(r.blockOrder, 'block', 'the order'); same(r.blocking, true, 'the BLOCK played at END TURN'); same(r.whoAfterBlock, 'you:true', 'then the enemies\' turn (passed at once) and yours');
    });
    check('a held attack whose target is gone goes to the nearest enemy in reach when there is one', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __plan(2); const g = followers[1]; __nextTo(f, a); __nextTo(g, a); const used = new Set([..._cb.slots.values()].map(q => cardHexKey(q.x, q.y))), hx = cardHexNb(_cbSq(f)[0], _cbSq(f)[1]).find(h => !used.has(cardHexKey(h[0], h[1]))); const b = __walker(hx[0], hx[1]); b.x = b.targetX = b.visualX = hx[0]; b.y = b.targetY = b.visualY = hx[1]; b.health = b.maxHealth = 1e6; b.canAct = false; a.canAct = false; _cb.foes.push(b); _cb.slots.set(b, { x: hx[0], y: hx[1] });
            o.canHitB = _cbCanHit(f, b, 'basic', null); cardBattlePlay(f, 'basic', null, a, true); a.health = 0; a.dead = true; const bHp = b.health; cardBattleEndTurn(); __playOut(); o.bHit = b.health < bHp; return o; })()`);
        same(r.canHitB, true, 'the other in reach'); same(r.bHit, true, 'struck instead');
    });

    group('BOTH SIDES PLAN, THEN SPEED PLAYS THE ROUND OUT (docs/INSTINCT-BATTLES.md §9.29; the owner, 2026-12-07: "speed dictates how things play out during the turn"; "A coin flip"; "Cards first"; "It\'s an attack if able and a movement if not"; "75%"; "Hits who\'s there")');
    run(`globalThis.__sp = (n) => { const r = __plan(n || 3); CARD_BATTLE.speedRound = true; r.a.canAct = false; for (const u of followers) { u.baseMoveSpeed = u.moveSpeed = 0.01; __nextTo(u, r.a); } return r; };
        globalThis.__spRound = (hand) => { _cb.turn = { who: 'you', t0: _cbF() }; _cbYourTurn(); for (const u of followers) if (_cb.decks.get(u)) _cb.decks.get(u).hand = (hand || [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]).map(c => Object.assign({}, c)); };
        globalThis.__spOut = () => { const seq = [], lost = []; let last = null; const rec = () => { const T = cardBattleTurnInfo(), u = T && (T.who === 'act' || T.who === 'foe') ? T.actor : null; if (u && u !== last) { last = u; seq.push(u); } if (_cb.turn && _cb.turn.lost && lost.indexOf(_cb.turn.lostWord) < 0) lost.push(_cb.turn.lostWord); };
            rec(); for (let i = 0; i < 6000 && cardBattleActive() && (cardBattlePlaying() || (cardBattleTurnInfo() && cardBattleTurnInfo().who !== 'you' && cardBattleTurnInfo().who !== 'pick')); i++) { __live(1); rec(); } return { seq, lost }; };
        globalThis.__hexWhere = (pred) => { const H = cardHexRoom(), taken = new Set([..._cb.slots.values()].map(q => cardHexKey(q.x, q.y))); for (const c of H.cells) if (!taken.has(cardHexKey(c[0], c[1])) && pred(c)) return c; return null; };
        globalThis.__put = (u, c) => { _cb.slots.set(u, { x: c[0], y: c[1] }); u.x = u.targetX = c[0]; u.y = u.targetY = c[1]; if (Number.isFinite(u.visualX)) { u.visualX = c[0]; u.visualY = c[1]; } };
        globalThis.__onFoe = (who, fn) => { const keep = _cbNextFoe; _cbNextFoe = function () { const T = _cb.turn; if (T && T.speed && !T.end && !T.a && T.queue && T.queue[0] === who) { T.queue.shift(); fn(); } return keep.apply(this, arguments); }; return () => { _cbNextFoe = keep; }; };
        globalThis.__at = (c) => ({ x: c[0], y: c[1] });`);
    check('YOUR SQUAD\'S ORDER (js/cardbattle.js cardBattleSquadOrder; the owner, 2026-12-27: "a speed tier list"; the order of the battle screen\'s tiles): what it says while you plan is the order the round then plays your followers in, twelve rounds of drawn speeds, speed cards, HAIR TRIGGER, LATE BLOOM and PACE TRADE; two in a tie have the same number, and the coin gives them that place and the next; reading it rolls none of the battle\'s dice; the Electro Skink (RUNNING CURRENT) climbs as energy goes on it', () => {
        const r = J(`(function(){ const o = { bad: [], ties: 0, moved: 0, dice: 0 }, edge = equipSpeedEdge; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
            for (let t = 0; t < 12; t++) { const { f, a } = __sp(3), S = followers.slice(0, 3); __spRound(); S.forEach(u => { u.baseMoveSpeed = u.moveSpeed = pick([0.013, 0.023, 0.025, 0.027, 0.028]); u._cbHairR = u._cbLateR = 0; }); const X = pick([0, 1, 2, 3]), u0 = pick(S);
                equipSpeedEdge = u => X === 1 && u === u0 ? { tie: false, tier: 1 } : X === 2 && u === u0 ? { tie: true, tier: 0 } : { tie: false, tier: 0 };
                for (const u of S) cardBattlePlay(u, 'basic', null, a, true); if (X === 3) { S[0]._cbHairR = _cb.round; S[1]._cbLateR = _cb.round; } if (t % 4 === 1) _cb.pace = [[S[0], S[2]]];
                const real = CARD_BATTLE.deal.rnd; let n = 0; CARD_BATTLE.deal.rnd = () => { n++; return rnd(); }; const P = cardBattleSquadOrder(); o.dice += n; if (P.some(s => s.same)) o.ties++; if (P.map(s => S.indexOf(s.u)).join() !== '0,1,2') o.moved++;
                const go = _cbSpeedNext; _cbSpeedNext = () => {}; cardBattleEndTurn(); _cbSpeedNext = go; const L = cardBattleSpeedOrder().filter(s => s.side === 'you').map(s => s.u), Q = cardBattleSquadOrder();
                L.forEach((u, i) => { const p = P.find(s => s.u === u), m = p ? P.filter(s => s.n === p.n).length : 0; if (!p || i + 1 < p.n || i + 1 > p.n + m - 1 || p.same !== m > 1) o.bad.push(t + ':' + i + ':' + (p ? p.n : '-')); }); if (L.length !== 3 || Q.map(s => S.indexOf(s.u)).join() !== L.map(u => S.indexOf(u)).join() || Q.some((s, i) => s.n !== i + 1)) o.bad.push(t + ' as it plays ' + Q.map(s => S.indexOf(s.u) + '=' + s.n));
                CARD_BATTLE.deal.rnd = real; S.forEach(u => { u._cbHairR = u._cbLateR = 0; }); _cb.pace = []; cardBattleReset(); } equipSpeedEdge = edge; return o; })()`);
        same(r.bad.join(' / '), '', 'the round\'s own order'); ok(r.ties >= 2, 'ties among them: ' + r.ties); ok(r.moved >= 4, 'orders that are not the squad\'s: ' + r.moved); same(r.dice, 0, 'the battle\'s dice');
        const k = J(`(function(){ __sp(3); const S = followers.slice(0, 3); __spRound(); S[2].evolved = 'electroskink'; const set = (u, v) => { const m = cardBattleSpeedOf(u) / u.baseMoveSpeed; u.baseMoveSpeed = u.moveSpeed = v / m; }, at = () => cardBattleSquadOrder().map(s => S.indexOf(s.u)).join(''); if (_cb.en) _cb.en.on.delete(S[2]); set(S[0], 0.022); set(S[1], 0.02); set(S[2], 0.019);
            const o = [at()]; for (const n of [1, 2, 0]) { _cb.en.on.set(S[2], Array(n).fill('electric')); o.push(at()); } _cb.en.on.delete(S[2]); S[2].evolved = null; cardBattleReset(); return o; })()`);
        same(k.join(), '012,021,201,012', 'the Electro Skink with none, one, two, then none');
    });
    check('THE PLAN AND CARDS FIRST: the enemies plan at the round\'s start and nothing of it is shown while you plan (no block, no order of play, no target set); END TURN puts every BLOCK up, yours and an enemy\'s whose plan was a block, before anyone acts: the fastest enemy strikes a follower already blocking; the blocking enemy has no slot of its own', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(3); const g = followers[1], h = followers[2]; const b = __walker(a.x + 0.5, a.y + 1.2); b.health = b.maxHealth = 1e6; b.canAct = true; if (_cb.foes.indexOf(b) < 0) _cb.foes.push(b); const bh = __hexWhere(c => _cbHexDist(g, __at(c)) === 1); __put(b, bh);
            a.baseMoveSpeed = a.moveSpeed = 0.001; b.baseMoveSpeed = b.moveSpeed = 0.05; a.currentTarget = null; b.currentTarget = null; CARD_BATTLE.foeBlock.on = true;
            __spRound([{ kind: 'block', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]); const vals = [0, 0.99]; let k = 0; CARD_BATTLE.deal.rnd = () => k < vals.length ? vals[k++] : 0.5; _cbFoePlan(); _cb.foePlan.get(b).prey = g;   /* (a's roll a block, b's not; b goes for the one that will block) */
            o.planned = [_cb.foePlan.has(a), _cb.foePlan.has(b), !!_cb.foePlan.get(a).prey].join(); o.during = [!!a._cbBlock, !!b._cbBlock, cardBattleSpeedOrder().length, a.currentTarget === null && b.currentTarget === null, cardBattleTurnInfo().who].join();
            _cbMake(); cardBattleScreen(); o.list = !cardBattleStateMarks().some(m => m.u === a && m.kind === 'shield'); o.strip = _cbEls.speed.innerHTML;
            o.gOrd = cardBattlePlay(g, 'block', null, null, true); o.fOrd = cardBattlePlay(f, 'basic', null, a, true); o.gBefore = !!g._cbBlock;
            let atB = null; const keep = _cbNextFoe; _cbNextFoe = function () { const T = _cb.turn; if (T && T.speed && T.queue && T.queue[0] === b && atB === null) atB = [!!g._cbBlock, !!a._cbBlock].join(); return keep.apply(this, arguments); };
            o.r0 = _cb.round; try { o.end = cardBattleEndTurn(); o.upNow = [!!g._cbBlock, !!a._cbBlock].join(); o.order = cardBattleSpeedOrder().map(s => (s.u === a ? 'a' : s.u === b ? 'b' : s.u === f ? 'f' : '?') + (s.word ? ':' + s.word : '')).join(' '); cardBattleScreen(); o.stripOn = _cbEls.speed.innerHTML.indexOf('BY SPEED') >= 0; o.listOn = cardBattleStateMarks().some(m => m.u === a && m.kind === 'shield'); const out = __spOut(); o.seq = out.seq.map(u => u === a ? 'a' : u === b ? 'b' : u === f ? 'f' : u === g ? 'g' : '?').join(' '); } finally { _cbNextFoe = keep; CARD_BATTLE.foeBlock.on = false; }
            o.atB = atB; o.log = cardBattleLog().filter(x => /BLOCKS|BY SPEED/.test(x)).join(' / '); o.next = cardBattleTurnInfo().who + ':' + (_cb.round - o.r0); o.cleared = !a._cbBlock; return o; })()`);
        same(r.planned, 'true,true,true', 'each enemy has a plan with a target'); same(r.during, 'false,false,0,true,you', 'while you plan: no block up, no order of play, no target set, your turn');
        same(r.list, true, 'no enemy\'s shield shown'); same(r.strip, '', 'no order of play shown'); same(r.gOrd && r.fOrd, true, 'a BLOCK and an attack ordered'); same(r.gBefore, false, 'the BLOCK is an order till END TURN');
        same(r.end, true, 'END TURN'); same(r.upNow, 'true,true', 'at END TURN, before anyone acts: your BLOCK and the enemy\'s planned block are up'); same(r.order, 'b f a:BLOCKS', 'by speed: the fast enemy, your follower, the slow blocking one (marked)'); same(r.stripOn && r.listOn, true, 'the order of play and the block shown once it plays out');
        same(r.atB, 'true,true', 'the fastest enemy\'s slot: the follower it goes for is already blocking'); same(r.seq, 'b f', 'the slots that act: the fast enemy, then yours; the blocker none'); ok(/ · BLOCKS/.test(r.log) && /BY SPEED/.test(r.log), 'the log: ' + r.log);
        same(r.next, 'you:1', 'then your next round'); same(r.cleared, true, 'the enemy\'s block down as the next round begins, its plan unseen again');
    });
    check('BY SPEED, A TIE A COIN FLIP: both sides mixed, the fastest first; two of one speed are put in order by the battle\'s dice (seeded both ways); the log says so; an enemy\'s slot comes between your followers\'', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(3); const g = followers[1], h = followers[2]; f.baseMoveSpeed = f.moveSpeed = 0.03; g.baseMoveSpeed = g.moveSpeed = 0.02; h.baseMoveSpeed = h.moveSpeed = 0.01; a.baseMoveSpeed = a.moveSpeed = 0.02; a.health = a.maxHealth = 1e6;
            const nm = u => u === a ? 'a' : u === f ? 'f' : u === g ? 'g' : u === h ? 'h' : '?';
            const one = (gFlip, aFlip) => { __spRound(); for (const u of [f, g, h]) cardBattlePlay(u, 'basic', null, a, true); const sq = _cbSquad().filter(u => _cb.orders.some(x => x.f === u)), vals = sq.map(u => u === g ? gFlip : 0.5).concat([aFlip]); let k = 0; CARD_BATTLE.deal.rnd = () => k < vals.length ? vals[k++] : 0.5;
                const n0 = cardBattleLog().length; cardBattleEndTurn(); const ord = cardBattleSpeedOrder().map(s => nm(s.u)).join(' '); const tie = cardBattleLog().slice(n0).filter(x => /COIN FLIP/.test(x)).join(); const out = __spOut(); CARD_BATTLE.deal.rnd = null; return [ord, out.seq.map(nm).join(' '), tie]; };
            o.A = one(0.9, 0.1); o.B = one(0.1, 0.9); o.speed = [cardBattleSpeedOf(f), cardBattleSpeedOf(a)].join(); return o; })()`);
        same(r.A[0], 'f a g h', 'the enemy\'s flip lower: it goes before the follower of its speed'); same(r.A[1], 'f a g h', 'and they act in that order'); ok(/A TIE · A COIN FLIP · .* FIRST/.test(r.A[2]), 'the log: ' + r.A[2]);
        same(r.B[0], 'f g a h', 'the dice the other way: the follower first'); same(r.B[1], 'f g a h', 'acted so'); same(r.speed, '0.03,0.02', 'the speed read is its lasting pace');
    });
    check('ATTACK IF ABLE, ELSE A MOVE: a target never in its reach this round (3 hexes off when the play-out began, standing still) is walked toward, the attack not made, nothing rolled; one still beside it is struck', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05;
            const far = __hexWhere(c => _cbHexDist(a, __at(c)) === 3); o.far = !!far; if (!far) return o; __put(f, far);
            __spRound(); o.ord = cardBattlePlay(f, 'basic', null, a, true); o.inReach = _cb.orders[0].inReach; let rolls = 0;
            const undo = __onFoe(a, () => {}); let out; try { cardBattleEndTurn(); CARD_BATTLE.deal.rnd = () => { rolls++; return 0.5; }; const T = cardBattleTurnInfo(); o.first = [T.who, T.actor === f, T.walk > 0].join(); o.pass = !!_cb.pass; out = __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
            o.rolls = rolls; o.hit = a.health < a.maxHealth; o.nearer = _cbHexDist(f, a) < 3; o.log = cardBattleLog().slice(-6).filter(x => /MOVES/.test(x)).length > 0;
            __spRound(); __nextTo(f, a); cardBattlePlay(f, 'basic', null, a, true); CARD_BATTLE.deal.rnd = () => 0; try { cardBattleEndTurn(); __spOut(); } finally { CARD_BATTLE.deal.rnd = null; } o.hit2 = a.health < a.maxHealth; return o; })()`);   /* (its ACCURACY rolled 0, a sure hit: this checks the walk, not the dice; unrolled it missed about once in four runs, 2026-12-20) */
        same(r.far, true, 'a hex 3 off'); same(r.ord, true, 'ordered'); same(r.inReach, false, 'out of reach when ordered');
        same(r.first, 'act,true,true', 'its slot: a walk, not a hit'); same(r.pass, false, 'no passing blow'); same(r.hit, false, 'nothing landed on it'); same(r.nearer, true, 'it walked toward it'); same(r.log, true, 'the log says it moves'); same(r.hit2, true, 'next round, beside it: struck');
    });
    check('PASSING BY (the owner, 2026-12-19; the agent\'s reading): a target in reach as the play-out began that has left its reach before its slot is attacked from where the follower stands, no walk: its INTELLIGENCE rolled (an egg\'s, 75%): under it the basic hit lands on the target where it now stands (HITS AS IT PASSES in the log), else MISSES (IT PASSED · 75%) and nothing lands; a hex of its way counts as its start does; a walk\'s and a push\'s hexes are kept, only while the round plays out', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05; const home = _cbSq(a).slice();
            const one = (roll, via) => { __put(a, home); __nextTo(f, a); const far = __hexWhere(c => _cbHexDist(f, __at(c)) === 3), start = via ? __hexWhere(c => _cbHexDist(f, __at(c)) === 4) : null; if (via) __put(a, start);
                __spRound(); a.health = a.maxHealth; cardBattlePlay(f, 'basic', null, a, true); const at0 = cardHexKey(_cbSq(f)[0], _cbSq(f)[1]), n0 = cardBattleLog().length; let first = '';
                const undo = __onFoe(a, () => { if (via) _cbTrailAdd(a, home[0], home[1]); __put(a, far); }); CARD_BATTLE.deal.rnd = () => roll;
                try { cardBattleEndTurn(); const T = cardBattleTurnInfo(); first = [T.who, T.actor === f, T.walk > 0, !!_cb.pass, cardBattleHolds(f)].join(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0); return [first, a.health < a.maxHealth, cardHexKey(_cbSq(f)[0], _cbSq(f)[1]) === at0, _cbHexDist(f, a), L.some(x => /HITS AS IT PASSES \\(75%\\)/.test(x)), L.some(x => /MISSES \\(IT PASSED · 75%\\)/.test(x)), L.some(x => /MOVES/.test(x)), _cb.pass === null && _cb.trail === null].join(); };
            o.hit = one(0.1, false); o.miss = one(0.9, false); o.viaHit = one(0.1, true); o.viaMiss = one(0.9, true);
            /* the way is kept: a push's hexes, a walk's hexes; nothing kept out of a play-out */
            __put(a, home); __nextTo(f, a); _cbTrailAdd(a, 1, 1); o.idle = _cb.trail === null;
            _cb.playing = true; _cb.trail = new Map([[a, [home.slice()]], [f, [_cbSq(f).slice()]]]); const k0 = cardHexKey(home[0], home[1]); cardBattlePush(a, a.x - f.x, a.y - f.y, 2); __live(40); const tr = _cb.trail.get(a); o.pushed = [tr.length > 1, cardHexKey(_cbSq(a)[0], _cbSq(a)[1]) !== k0, cardHexKey(tr[tr.length - 1][0], tr[tr.length - 1][1]) === cardHexKey(_cbSq(a)[0], _cbSq(a)[1])].join(); _cb.playing = false; _cb.trail = null;
            return o; })()`);
        same(r.hit, 'act,true,false,true,true,true,true,3,true,false,false,true', 'left its reach, a roll of 0.1: its slot an attack that holds it still, no walk; the hit landed 3 hexes off; it stands where it stood; logged; cleared after');
        same(r.miss, 'act,true,false,true,true,false,true,3,false,true,false,true', 'a roll of 0.9: a miss, nothing landed, no walk, MISSES (IT PASSED · 75%)');
        same(r.viaHit, 'act,true,false,true,true,true,true,3,true,false,false,true', 'never beside it at the start or the end, but a hex of its way was in reach: attacked, a roll of 0.1 hits');
        same(r.viaMiss, 'act,true,false,true,true,false,true,3,false,true,false,true', 'and a roll of 0.9 misses');
        same(r.idle, true, 'no way kept out of a play-out'); same(r.pushed, 'true,true,true', 'a push in a play-out: each hex of it kept, the last where it stands');
    });
    check('PASSING BY FOR EVERY SINGLE-TARGET ATTACK (the owner, 2026-12-20: "Yes, all single-target"): a single-target Secondary (the Blight Spider\'s TOXIC THREAD, reach 4) and Ultimate (the Sundew\'s CONSUME, reach 2) at one that was in reach as the play-out began and has left it: cast from where the follower stands, no walk; ACCURACY then INTELLIGENCE rolled: under them its own code strikes the target where it now stands (STRIKES AS IT PASSES in the log), over them a miss and nothing lands (a robot\'s form the same: below, after R4); the Secondaries that are spread attacks are never single-target', () => {
        const r = J(`(function(){ const o = {};
            const one = (form, role, kind, id, near, far, roll, hit) => { const { f, a } = __sp(2); TECH_SECOND.on = true; if (typeof techSecondClear === 'function') techSecondClear(); f.evolved = form; f.role = role; f.element = EVOLUTIONS[form].element; if (typeof energyFill === 'function') energyFill(f); f.ultimateCharge = 100; a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05; for (const k of _CB_HARM) a[k] = 0;
                const s0 = __hexWhere(c => _cbHexDist(f, __at(c)) === near), s1 = __hexWhere(c => _cbHexDist(f, __at(c)) === far); if (!s0 || !s1) return 'no room'; __put(a, s0);
                __spRound([{ kind, id }]); const ord = cardBattlePlay(f, kind, id, a, true); const at0 = cardHexKey(_cbSq(f)[0], _cbSq(f)[1]), n0 = cardBattleLog().length; let walk = '?';
                const undo = __onFoe(a, () => { __put(a, s1); }); CARD_BATTLE.deal.rnd = () => roll;
                try { cardBattleEndTurn(); const T = cardBattleTurnInfo(); walk = String(T.actor === f && T.walk > 0); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0); return [ord, walk, cardHexKey(_cbSq(f)[0], _cbSq(f)[1]) === at0, hit(f, a), L.some(x => /STRIKES AS IT PASSES/.test(x)), L.some(x => /MISSES/.test(x)), L.some(x => /MOVES/.test(x)), _cb.pass === null].join(); };
            const poisoned = (f, a) => _CB_HARM.some(k => a[k] > 0), eaten = (f, a) => a._swallowedBy === f;
            o.thread = one('blightspider', 'camper', 'move', 'toxic_thread', 3, 5, 0.05, poisoned); cardBattleReset();
            o.threadMiss = one('blightspider', 'camper', 'move', 'toxic_thread', 3, 5, 0.999, poisoned); cardBattleReset();
            o.consume = one('sundew', 'brawler', 'ult', null, 2, 4, 0.05, eaten); cardBattleReset();
            o.consumeMiss = one('sundew', 'brawler', 'ult', null, 2, 4, 0.999, eaten); cardBattleReset();
            o.never = one('blightspider', 'camper', 'move', 'toxic_thread', 5, 5, 0.05, poisoned); cardBattleReset();
            o.spread = ['venom_bite', 'chomp', 'bash', 'rift_impale'].map(id => cardBattleSingle({ evolved: 'blightspider', role: 'camper', isFollower: true }, 'move', id)).join();
            return o; })()`);
        same(r.thread, 'true,false,true,true,true,false,false,true', 'TOXIC THREAD at one that left its reach (3 hexes off, then 5): cast from where it stands, no walk; poisoned where it stands; logged');
        same(r.threadMiss, 'true,false,true,false,false,true,false,true', 'a roll of 0.999: a miss, nothing on it, no walk');
        same(r.consume, 'true,false,true,true,true,false,false,true', 'CONSUME at one that left its reach (2 hexes off, then 4): swallowed from where it stands');
        same(r.consumeMiss, 'true,false,true,false,false,true,false,true', 'a roll of 0.999: a miss');
        same(r.never, 'true,true,false,false,false,false,true,true', 'never in its reach this round (5 hexes off): the walk toward it, as before');
        same(r.spread, 'false,false,false,false', 'the spread Secondaries are never single-target: no passing by for them');
    });
    check('A MOVED TARGET, THE ATTACKER\'S INTELLIGENCE (seeded; the owner, 2026-12-19, superseding the flat 75%): one that stepped to another hex still beside it is missed on a roll of its attacker\'s INTELLIGENCE or more (nothing lands, MISS said and logged with the chance) and struck under it; an egg rolls 75%; at one roll of 0.6 a QUILLSTONE (55%) misses and a TIDESTRIDER (95%) hits; one that did not move is struck whatever the roll', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05;
            const step = () => { const k0 = cardHexKey(_cbSq(a)[0], _cbSq(a)[1]); const c = __hexWhere(c => _cbHexDist(f, __at(c)) === 1 && cardHexKey(c[0], c[1]) !== k0 && facilitySeesFrom(_cbSq(f)[0], _cbSq(f)[1], c[0], c[1])); if (c) __put(a, c); return !!c; };
            const one = (roll, moves, pct) => { __spRound(); a.health = a.maxHealth; cardBattlePlay(f, 'basic', null, a, true); let stepped = false; const undo = __onFoe(a, () => { if (moves) stepped = step(); }); const n0 = cardBattleLog().length; CARD_BATTLE.deal.rnd = () => roll;
                try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; } const L = cardBattleLog().slice(n0); return [stepped || !moves, a.health < a.maxHealth, L.some(x => x.indexOf('MISSES (IT MOVED · ' + pct + '%)') >= 0)].join(); };
            o.egg = [f.evolved, cardBattleIntel(f), intelligencePct(f)].join();
            o.miss = one(0.9, true, 75); o.hit = one(0.1, true, 75); o.still = one(0.9, false, 75); o.edge = one(0.75, true, 75); o.under = one(0.74, true, 75);
            const form = (id) => { f.evolved = id; f.role = EVOLUTIONS[id].role; f.element = EVOLUTIONS[id].element; f._moltAt = -9999; __nextTo(f, a); return cardBattleIntel(f); };
            o.lowP = form('quillstone'); o.low = one(0.6, true, 55); o.highP = form('tidestrider'); o.high = one(0.6, true, 95); o.highMiss = one(0.95, true, 95);
            f.evolved = null; f.role = 'brawler'; f.element = 'fire'; o.flat = [CARD_BATTLE.speedHit, cardBattleIntel(a), cardBattleIntel(null), intelligenceOf({ evolved: 'tidestrider' }), cardBattleIntel({ evolved: 'tidestrider' })].join(); return o; })()`);
        same(r.egg, ',0.75,75', 'a follower with no form: the egg\'s, 75%'); same(r.miss, 'true,false,true', 'moved, a roll of 0.9: missed, nothing landed, MISSES (IT MOVED · 75%) in the log');
        same(r.hit, 'true,true,false', 'moved, a roll of 0.1: struck'); same(r.still, 'true,true,false', 'not moved, a roll of 0.9: struck, no roll'); same(r.edge, 'true,false,true', 'a roll of exactly 0.75: a miss (75 in 100 hit)'); same(r.under, 'true,true,false', 'a roll of 0.74: struck');
        same(r.lowP, 0.55, 'QUILLSTONE: lowest'); same(r.low, 'true,false,true', 'a QUILLSTONE at a roll of 0.6: a miss, MISSES (IT MOVED · 55%)'); same(r.highP, 0.95, 'TIDESTRIDER: highest'); same(r.high, 'true,true,false', 'a TIDESTRIDER at the same roll: struck'); same(r.highMiss, 'true,false,true', 'and a miss at 0.95');
        same(r.flat, '0.75,0.75,0.75,,0.75', 'a body that is no follower has no INTELLIGENCE: the flat chance, kept');
    });
    check('EVERY FORM HAS ITS INTELLIGENCE, from one table (js/evolution.js INTELLIGENCE): a tier of the five for each of the 34 forms, its value in 0..1 the tier\'s, fixed per form (never grows with level, 2026-12-20); the tiers rise; the egg\'s is average; the owner\'s vibes as set; the INFO card (VITALS) and the roster\'s card in view show it as a percent', () => {
        const r = J(`(function(){ const o = {}, T = INTELLIGENCE.tiers; const ids = Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy); o.n = ids.length; o.named = ids.filter(k => !INTELLIGENCE.forms[k]).join();
            o.bad = Object.keys(EVOLUTIONS).filter(k => { const d = EVOLUTIONS[k]; return !(d.intelligence > 0 && d.intelligence <= 1) || T[d.intelTier] !== d.intelligence; }).join(); o.stray = Object.keys(INTELLIGENCE.forms).filter(k => !EVOLUTIONS[k] || T[INTELLIGENCE.forms[k]] === undefined).join();
            o.tiers = [T.lowest, T.low, T.average, T.high, T.highest].join(); o.egg = INTELLIGENCE.egg + ':' + INTELLIGENCE.other;
            o.some = ['quillstone', 'thunderhead', 'maw', 'tidestrider', 'dustjaw', 'dustfeeler', 'shrub', 'coralcrab', 'hovershell'].map(k => EVOLUTIONS[k].intelTier).join();
            const f = followers[0], e0 = f.evolved; const row = () => { const V = followerInfo(f).stats.find(x => x.h === 'VITALS'), r = V && V.rows.find(x => x[0] === 'INTELLIGENCE'), c = _ccFocusStats(f).find(x => x[0] === 'INTELLIGENCE'); return (r ? r[1] : 'none') + ' / ' + (c ? c[1] + ':' + c[2] : 'none'); };
            f.evolved = 'tidestrider'; o.info = row(); { const l0 = f.level; o.fixed = [1, 10, 30].map(l => { f.level = l; return intelligenceOf(f); }).join(); f.level = l0; } f.evolved = null; o.infoEgg = row(); f.evolved = e0; o.foe = followerInfo({ health: 5, maxHealth: 5 }).stats.some(x => (x.rows || []).some(q => q[0] === 'INTELLIGENCE')); return o; })()`);
        same(r.n, 34, 'the forms'); same(r.named, '', 'each named in the table'); same(r.bad, '', 'each form\'s value is its tier\'s, in 0..1'); same(r.stray, '', 'no stray name or tier'); same(r.tiers, '0.55,0.65,0.75,0.85,0.95', 'the tiers (the agent\'s, provisional)'); same(r.egg, 'average:average', 'an egg, and a form with no word');
        same(r.info, '95% \u00b7 its chance to hit a target that moved / 0.95:95%', 'the INFO card\'s VITALS and the roster\'s card in view say it'); same(r.infoEgg, '75% \u00b7 its chance to hit a target that moved / 0.75:75%', 'an unevolved follower\'s'); same(r.foe, false, 'a body that is no follower has none shown');
        same(r.fixed, '0.95,0.95,0.95', 'FIXED PER FORM: the same at level 1, 10 and 30 (the owner, 2026-12-20: "Fixed per form")'); same(r.some, 'lowest,low,low,highest,lowest,high,high,low,high', 'QUILLSTONE, THUNDERHEAD, FROST MAW, TIDESTRIDER, DUSTJAW, DUST FEELER, THORNWHIP, STONEPETAL, MANTA RAY');
    });
    check('HEXFIRE COSTS MORE THAN A BATTLE OPENS WITH (the owner, 2026-12-25, hit by a robot\'s in round 1: "That move should cost more"): 2 energy on either side, over the 1 each bank opens with, so it cannot be cast in round 1', () => {
        const r = J(`(function(){ const e0 = CARD_BATTLE.energy, f = { evolved: 'embercowl', element: 'fire', role: 'sniper' }; __sp(2); CARD_BATTLE.energy = true; const o = [cardBattleCost(Object.assign({ team: 'blue' }, f), 'move', 'hexfire'), cardBattleCost(Object.assign({ team: 'red' }, f), 'move', 'hexfire'), ENERGY_BANK.open]; CARD_BATTLE.energy = e0; return o; })()`);
        same(r.join(), '2,2,1', 'yours, a robot\'s, and the energy a battle opens with');
    });
    check('A MAGE\'S SECONDARY REACHES 4 HEXES (the owner, 2026-12-25): every Mage form\'s, on either side, is aimed 4 hexes off at most (PLANTED FEET\'s +1 on top) and a fan\'s shots stop there too; another class\'s and the Ultimates\' reach are as they were, and so is every move\'s own reach in real time', () => {
        const r = J(`(function(){ const { f, a } = __sp(2), o = { n: 0, over: [], fan: {} }, mk = (id, team) => ({ evolved: id, role: EVOLUTIONS[id].role, element: EVOLUTIONS[id].element, team, x: f.x, y: f.y });
            for (const id of Object.keys(EVOLUTIONS)) if (EVOLUTIONS[id].role === 'sniper') for (const m of evoMoveIds(EVOLUTIONS[id])) for (const t of ['blue', 'red']) { o.n++; const x = _cbReach(mk(id, t), a, 'move', m); if (!(x > 0) || x > 4) o.over.push(id + ':' + m + ':' + x); }
            o.hex = [_cbReach(mk('embercowl'), a, 'move', 'hexfire'), moveReach('hexfire'), _cbReach(mk('embercowl'), a, 'basic', null)].join(); o.other = _cbReach(mk('quillstone'), a, 'move', 'quill_burst') === moveReach('quill_burst'); o.ult = _cbReach(mk('voidstar'), a, '_ult', null) === cardUltDef(mk('voidstar')).reach();
            const as = id => { f.evolved = id; f.role = EVOLUTIONS[id].role; f.element = EVOLUTIONS[id].element; };
            for (const [id, m] of [['rimestar', 'icicle_volley'], ['tidestrider', 'bolt_barrage']]) { as(id); __stand(f, a, 2); const S = cardShapeFor(f, 'move', m, a), A = _cbSq(f); o.fan[id] = S && S.ok ? S.hit.length > 0 && S.hit.every(c => Math.hypot(c[0] - A[0], c[1] - A[1]) <= 4.3) : 'no shape'; }
            as('rimestar'); __stand(f, a, 4); o.at4 = _cbCanHit(f, a, 'move', 'icicle_volley'); __stand(f, a, 5); { const far = () => { const S = cardShapeFor(f, 'move', 'icicle_volley', a); return !!S && S.mask.indexOf(a) >= 0; }, p0 = _cb.pass; o.pass = [far()]; _cb.pass = { by: f, t: a, cast: true }; o.pass.push(far()); _cb.pass = p0; } o.at5 = _cbCanHit(f, a, 'move', 'icicle_volley'); return o; })()`);
        ok(r.n > 20, 'forms and moves read: ' + r.n); same(r.over.join(), '', 'none over 4'); same(r.hex, '4,7,3', 'HEXFIRE in a card battle, in real time, and the basic shot'); same(r.other, true, 'a Brawler\'s as it was'); same(r.ult, true, 'an Ultimate\'s as it was');
        same(JSON.stringify(r.fan), '{"rimestar":true,"tidestrider":true}', 'the fans stop there'); same([r.at4, r.at5].join(), 'true,false', '4 hexes yes, 5 no'); same(r.pass.join(), 'false,true', 'at 5 hexes its fan reaches only one that PASSED BY');
    });
    check('EMBER HOOD IS SLOW (the owner, 2026-12-25: "maybe nerf his speed too"): at the pace every Mage has it walks 1 hex and is named SLOW, on either side, after another Mage in the order; out of a card battle its pace is as it was', () => {
        const r = J(`(function(){ __sp(2); const m = (id, team) => ({ evolved: id, role: 'sniper', element: 'fire', team, baseMoveSpeed: 0.023, moveSpeed: 0.023 }), o = [];
            for (const u of [m('embercowl', 'blue'), m('embercowl', 'red'), m('rimestar', 'red')]) o.push([_cbTiles0(u), cardBattleSpeedTier(u)].join(' '));
            o.push(cardBattleSpeedOf(m('embercowl')) < cardBattleSpeedOf(m('rimestar'))); o.push(EVOLUTIONS.embercowl.pace === undefined); return o; })()`);
        same(r.join(), '1 SLOW,1 SLOW,2 NORMAL,true,true', 'yours, a robot\'s, another Mage, the order, the map');
    });
    check('FROST MAW, SLOW, CHEAP, HITS HARD (the owner, 2026-12-19: "slow, but he hits hard and he\'s cheap"; "Ultimate 6, Secondary 1", "Raise it about 25%", "Walks 1 hex fewer"; "STATIC ORB Low, MIMIC High"): its Secondary costs 1 and its Ultimate 6; its basic hit is the ice Brawler\'s ×1.25 and no other form\'s is changed; its MOVE reaches a hex fewer than its pace gives, never under 1, OVERCLOCK on top, a robot\'s FROST MAW the same, and the MOVE card and the lit hexes say so', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); o.costs = ENERGY_COSTS.maw.join(); o.orb = [EVOLUTIONS.staticorb.intelTier, EVOLUTIONS.staticorb.intelligence, EVOLUTIONS.mimic.intelTier].join();
            const as = (u, id) => { u.evolved = id; if (id) { u.role = EVOLUTIONS[id].role; u.element = EVOLUTIONS[id].element; u._moltAt = -9999; } };
            as(f, 'maw'); { const e0 = CARD_BATTLE.energy; CARD_BATTLE.energy = true; o.cost = [cardBattleCost(f, 'move', 'chomp'), cardBattleCost(f, 'ult', null)].join(); CARD_BATTLE.energy = e0; }
            const tiles = (u, sp) => { u.baseMoveSpeed = u.moveSpeed = sp; u.slowed = 0; return _cbTiles(u); };
            o.maw = [tiles(f, 0.03), tiles(f, 0.02), tiles(f, 0.01)].join(); as(f, 'jellyram'); o.other = [tiles(f, 0.03), tiles(f, 0.02), tiles(f, 0.01)].join(); as(f, null); f.role = 'brawler'; f.element = 'ice'; o.egg = tiles(f, 0.02);
            as(f, 'maw'); f.baseMoveSpeed = f.moveSpeed = 0.02; f._cbOverUntil = _cb.round; o.over = _cbTiles(f) - CARD_CHANCE.overclock.teamFast; f._cbOverUntil = 0;
            const far = __hexWhere(c => _cbHexDist(a, __at(c)) >= 4); __put(f, far); __spRound([{ kind: 'walk', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]); const R1 = _cbReachable(f), k0 = _cbSq(f); o.lit = R1 ? Math.max(...R1.ends.map(k => { const q = k.split(',').map(Number), c = cardHexAt(q[0], q[1]); return Math.round(Math.hypot(c[0] - k0[0], c[1] - k0[1])); })) : -1;
            o.card = (cardBattleCards(f).find(c => c.kind === 'walk') || {}).fx || ''; as(f, 'jellyram'); const R2 = _cbReachable(f); o.litOther = R2 ? R2.ends.length > R1.ends.length : null;
            const R = circuitRival('maw', 6, [a.x, a.y]); o.rob = R ? [tiles(R, 0.03), tiles(R, 0.02), tiles(R, 0.01)].join() : 'none'; if (R) { R.dead = true; actors = actors.filter(x => x !== R); }
            /* the hit: the frost lance's number, a FROST MAW's and an unevolved ice Brawler's, the same attack stat */
            const keepA = applyElementalDamage, keepR = Math.random; let got = 0; applyElementalDamage = function (t, d) { got = d; }; Math.random = () => 0;
            try { as(f, 'maw'); f.element = 'ice'; f.stats.attack = 40; ELEMENT_ATTACKS.ice.physical(f, a); const m = got; as(f, null); f.element = 'ice'; ELEMENT_ATTACKS.ice.physical(f, a); o.hit = [m, got, Math.round(m / got * 1000) / 1000].join(); as(f, 'hydrastone'); ELEMENT_ATTACKS.water.physical(f, a); o.water = got; }
            finally { applyElementalDamage = keepA; Math.random = keepR; } o.lance = [ICE_LANCE.mult, ICE_LANCE.maw].join(); as(f, null); f.role = 'brawler'; f.element = 'fire'; return o; })()`);
        same(r.costs, '1,4', 'ENERGY_COSTS.maw (2026-12-25)'); same(r.cost, '1,4', 'CHOMP 1, ABSOLUTE ZERO 4'); same(r.orb, 'low,0.65,high', 'STATIC ORB low (65%), RIFT MIMIC high');
        same(r.other, '3,2,1', 'another form: FAST 3, NORMAL 2, SLOW 1'); same(r.maw, '2,1,1', 'FROST MAW: a hex fewer, never under 1'); same(r.egg, 2, 'an unevolved ice Brawler walks as anyone'); same(r.over, 1, 'OVERCLOCK adds on top');
        same(r.lit, 1, 'the hexes lit for its MOVE: one off'); ok(/up to 1 hex\b/.test(r.card), 'the MOVE card says 1 hex: ' + r.card); same(r.litOther, true, 'another form in its place is lit more'); same(r.rob, '2,1,1', 'a robot\'s FROST MAW the same');
        same(r.lance, '0.55,0.6875', 'the frost lance: 0.55, FROST MAW\'s 0.6875'); same(r.hit, '27.5,22,1.25', 'at 40 attack: 27.5 against 22, ×1.25'); same(r.water, 22, 'HYDRA STONE\'s splash (0.55) unchanged');
    });
    check('SPREADS HIT WHO\'S THERE: a blast dropped on an enemy keeps that enemy\'s hex; the enemy gone off it and another on it when it goes off, the other is struck and the first not; one that stepped onto it during the play-out is struck with no roll of INTELLIGENCE', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); f.evolved = 'embercowl'; f.role = 'sniper'; f.element = 'fire'; f.baseMoveSpeed = f.moveSpeed = 0.02; a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.001;
            const b = __walker(a.x, a.y + 2); b.health = b.maxHealth = 1e6; b.canAct = false; b.baseMoveSpeed = b.moveSpeed = 0.001; if (_cb.foes.indexOf(b) < 0) _cb.foes.push(b); const bh0 = __hexWhere(c => _cbHexDist(a, __at(c)) >= 5); __put(b, bh0);
            const HX = [{ kind: 'move', id: 'hexfire' }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; __spRound(HX);
            const tile = _cbSq(a).slice(); o.ord = cardBattlePlay(f, 'move', 'hexfire', a, true); const O = _cb.orders[0]; o.locked = !!O && !!O.target && O.target.tile === true && cardHexKey(O.target.x, O.target.y) === cardHexKey(tile[0], tile[1]);
            const away = __hexWhere(c => Math.hypot(c[0] - tile[0], c[1] - tile[1]) >= 4.5); __put(a, away); __put(b, tile);   /* (before END TURN: the first gone off its hex, another on it) */
            cardBattleEndTurn(); __spOut(); o.first = [a.health < a.maxHealth, b.health < b.maxHealth].join();
            a.health = a.maxHealth; b.health = b.maxHealth; __put(b, bh0); b.baseMoveSpeed = b.moveSpeed = 0.05; _cb.cd.delete(f); __nextTo(f, a); __spRound(HX); const t2 = _cbSq(a).slice(); o.ord2 = cardBattlePlay(f, 'move', 'hexfire', a, true); __put(a, __hexWhere(c => Math.hypot(c[0] - t2[0], c[1] - t2[1]) >= 4.5));
            const undo = __onFoe(b, () => __put(b, t2)); CARD_BATTLE.deal.rnd = () => 0.99; try { cardBattleEndTurn(); o.onIt = cardHexKey(_cbSq(b)[0], _cbSq(b)[1]) === cardHexKey(t2[0], t2[1]) && _cbMovedSince(b); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
            o.second = [a.health < a.maxHealth, b.health < b.maxHealth, o.onIt].join(); return o; })()`);
        same(r.ord, true, 'HEXFIRE ordered on the enemy'); same(r.locked, true, 'the order keeps the hex it stood on'); same(r.first, 'false,true', 'the one gone off it untouched, the one on it struck');
        same(r.ord2, true, 'ordered again next round (its recharge cleared)'); same(r.second, 'false,true,true', 'one that stepped onto it during the play-out (a roll of 0.99): struck, no roll');
    });
    check('A STATUS AFTER ITS SLOT COSTS ITS NEXT: an enemy stunned for one turn after it has acted this round keeps the stun to its next slot and loses that turn (its own statuses count after its slot, not at the round\'s end)', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05;
            __spRound(); cardBattlePlay(f, 'basic', null, a, true); const undo = __onFoe(a, () => {}); try { cardBattleEndTurn(); a.stunned = Math.round(CARD_BATTLE.turnSec * 60); __spOut(); } finally { undo(); }
            o.kept = a.stunned > 0; __spRound(); cardBattlePlay(f, 'basic', null, a, true); a.canAct = true; cardBattleEndTurn(); const out = __spOut(); o.lost = out.lost.join(); o.after = a.stunned > 0; return o; })()`);
        same(r.kept, true, 'the stun kept past the round\'s end'); same(r.lost, 'STUNNED', 'its next slot lost to it'); same(r.after, false, 'spent');
    });
    check('THE ROBOTS PLAN THE SAME WAY (AGENTS.md; docs/FACILITY-CIRCUIT.md §4): a robot\'s form in the battle has its plan at the round\'s start, unseen (no block, no order shown), and acts at its speed\'s slot among your followers', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); const g = followers[1]; a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.001;
            const R = circuitRival('quillstone', 4, [a.x, a.y]); o.made = !!R; if (!R) return o; R.health = R.maxHealth = 1e6; _cb.foes.push(R); __put(R, __hexWhere(c => _cbHexDist(f, __at(c)) === 1)); R.baseMoveSpeed = R.moveSpeed = 0.015; f.baseMoveSpeed = f.moveSpeed = 0.02; g.baseMoveSpeed = g.moveSpeed = 0.01;
            __spRound(); o.plan = !!_cb.foePlan.get(R) && !!_cb.foePlan.get(R).prey && _cb.foePlan.get(R).prey !== player; o.unseen = [!!R._cbBlock, cardBattleSpeedOrder().length].join();
            cardBattlePlay(f, 'basic', null, a, true); cardBattlePlay(g, 'basic', null, a, true); cardBattleEndTurn(); const nm = u => u === a ? 'a' : u === R ? 'R' : u === f ? 'f' : u === g ? 'g' : '?'; o.order = cardBattleSpeedOrder().map(s => nm(s.u)).join(' ');
            const out = __spOut(); o.seq = out.seq.map(nm).join(' '); R.dead = true; actors = actors.filter(x => x !== R); return o; })()`);
        same(r.made, true, 'a robot\'s form'); same(r.plan, true, 'its plan: one of your squad, never you'); same(r.unseen, 'false,0', 'nothing of it shown while you plan');
        same(r.order, 'f R g a', 'by speed among yours'); ok(/^f R g/.test(r.seq), 'acted in that order: ' + r.seq);
    });
    check('THE ROBOTS ROLL THEIR OWN INTELLIGENCE (AGENTS.md; docs/FACILITY-CIRCUIT.md §4 RI): a robot\'s form whose prey stepped to another hex still beside it rolls its own form\'s chance (a QUILLSTONE 55%: a miss at 0.6; a TIDESTRIDER 95%: a hit at 0.6); its prey walked out of its reach by a MOVE before its slot (PASSING BY): its bite is made from where it stands, no walk, on the same roll', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); const g = followers[1]; a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.001; f.health = f.maxHealth = 1e6; g.health = g.maxHealth = 1e6;
            const WK = [{ kind: 'walk', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }];
            const one = (id, roll, away) => { const R = circuitRival(id, 4, [a.x, a.y]); if (!R) return 'none'; R.health = R.maxHealth = 1e6; _cb.foes.push(R); __put(R, __hexWhere(c => _cbHexDist(a, __at(c)) >= 4)); __nextTo(f, R); const reach = _cbHexDist(f, R);
                R.baseMoveSpeed = R.moveSpeed = 0.015; f.baseMoveSpeed = f.moveSpeed = 0.02; f.soaked = f.slowed = f.stunned = 0;   /* (the hit before may have left it SOAKED, a TIDESTRIDER's: a soak, a slow or a stun costs it its turn, and it did not walk, about once in 40, 2026-12-26) */ __spRound(WK); _cb.foePlan.get(R).prey = f; f.health = f.maxHealth; const at0 = cardHexKey(_cbSq(R)[0], _cbSq(R)[1]), n0 = cardBattleLog().length; let ord = true, undo = () => {};
                const shot = EVOLUTIONS[id].role === 'sniper';   /* (a Mage's reach is 3 hexes: no MOVE leaves it, so its prey is put 5 off before its slot) */
                if (away && !shot) { const to = __hexWhere(c => _cbHexDist(R, __at(c)) === 3 && !!_cbStepPath(f, c[0], c[1])); ord = !!to && cardBattlePlay(f, 'walk', null, { x: to[0], y: to[1], tile: true }, true); }
                else { ord = cardBattlePlay(f, 'basic', null, a, true) || true; const keep = _cbNextFoe; let did = false; undo = () => { _cbNextFoe = keep; }; _cbNextFoe = function () { const T = _cb.turn; if (!did && T && T.speed && !T.end && !T.a && T.queue && T.queue[0] === R) { did = true; const k0 = cardHexKey(_cbSq(f)[0], _cbSq(f)[1]); const c = away ? __hexWhere(c => _cbHexDist(R, __at(c)) === 5) : __hexWhere(c => _cbHexDist(R, __at(c)) === 1 && cardHexKey(c[0], c[1]) !== k0 && facilitySeesFrom(_cbSq(R)[0], _cbSq(R)[1], c[0], c[1])); if (c) __put(f, c); } return keep.apply(this, arguments); }; }
                CARD_BATTLE.deal.rnd = () => roll; try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0), pct = Math.round(cardBattleIntel(R) * 100), res = [ord, reach, f.health < f.maxHealth, cardHexKey(_cbSq(R)[0], _cbSq(R)[1]) === at0, _cbHexDist(f, R) > 1, L.some(x => x.indexOf('MISSES (' + (away ? 'IT PASSED' : 'IT MOVED') + ' · ' + pct + '%)') >= 0), L.some(x => x.indexOf('HITS AS IT PASSES (' + pct + '%)') >= 0), pct].join();
                R.dead = true; _cb.foes = _cb.foes.filter(x => x !== R); _cb.slots.delete(R); actors = actors.filter(x => x !== R); __nextTo(f, a); return res; };
            o.lowMoved = one('quillstone', 0.6, false); o.highMoved = one('tidestrider', 0.6, false); o.lowPass = one('quillstone', 0.6, true); o.lowPassHit = one('quillstone', 0.5, true); o.highPass = one('tidestrider', 0.6, true); return o; })()`);
        same(r.lowMoved, 'true,1,false,true,false,true,false,55', 'a QUILLSTONE robot form, its prey stepped beside it, a roll of 0.6: MISSES (IT MOVED · 55%), nothing landed');
        same(r.highMoved, 'true,1,true,true,false,false,false,95', 'a TIDESTRIDER robot form at the same roll: struck');
        same(r.lowPass, 'true,1,false,true,true,true,false,55', 'its prey walked out of its reach before its slot, a roll of 0.6: its bite made from where it stands and missed, MISSES (IT PASSED · 55%); it did not walk');
        same(r.lowPassHit, 'true,1,true,true,true,false,true,55', 'a roll of 0.5: HITS AS IT PASSES (55%), the blow landed on the one that left; it did not walk');
        same(r.highPass, 'true,1,true,true,true,false,true,95', 'a TIDESTRIDER robot form: HITS AS IT PASSES (95%)');
    });
    check('EVERY FORM HAS ITS ACCURACY, from one table (js/evolution.js ACCURACY; the owner, 2026-12-19, "A tier per form", "Interview me form by form"): a tier of the four for each of the 34 forms, its value the tier\'s (Wild 90%, Loose 93%, Steady 96%, Never misses 100%); the owner\'s picks as set; the egg\'s Steady (the agent\'s); a body that is no follower none; the INFO card (VITALS) says it before INTELLIGENCE, the old stat is AIM (REAL-TIME) under BASE STATS, the roster\'s card in view has it', () => {
        const r = J(`(function(){ const o = {}, T = ACCURACY.tiers; const ids = Object.keys(EVOLUTIONS).filter(k => !EVOLUTIONS[k].legacy); o.n = ids.length; o.named = ids.filter(k => !ACCURACY.forms[k]).join();
            o.bad = Object.keys(EVOLUTIONS).filter(k => { const d = EVOLUTIONS[k]; return !(d.accuracy >= 0.9 && d.accuracy <= 1) || T[d.accTier] !== d.accuracy; }).join(); o.stray = Object.keys(ACCURACY.forms).filter(k => !EVOLUTIONS[k] || T[ACCURACY.forms[k]] === undefined).join();
            o.tiers = [T.wild, T.loose, T.steady, T.sure].join(); o.egg = ACCURACY.egg + ':' + ACCURACY.other;
            o.pct = ids.map(k => k + ' ' + Math.round(EVOLUTIONS[k].accuracy * 100)).join(', ');
            const f = followers[0], e0 = f.evolved; const row = () => { const I = followerInfo(f), V = I.stats.find(x => x.h === 'VITALS'), k = V ? V.rows.map(x => x[0]) : [], r = V && V.rows.find(x => x[0] === 'ACCURACY'), c = _ccFocusStats(f).find(x => x[0] === 'ACCURACY'), B = I.stats.find(x => /^BASE STATS/.test(x.h)); return [(r ? r[1] : 'none'), c ? c[1] + ':' + c[2] : 'none', k.indexOf('ACCURACY') === k.indexOf('INTELLIGENCE') - 1, B ? B.rows.map(x => x[0]).filter(x => /AIM|ACCURACY/.test(x)).join('+') : 'no base stats'].join(' / '); };
            f.evolved = 'hydrastone'; o.info = row(); f.evolved = null; o.infoEgg = row(); f.evolved = e0; o.foe = followerInfo({ health: 5, maxHealth: 5 }).stats.some(x => (x.rows || []).some(q => q[0] === 'ACCURACY'));
            o.none = [accuracyOf({ health: 5 }), cardBattleAcc({ health: 5 }), cardBattleAcc(null)].join(); return o; })()`);
        same(r.n, 34, 'the forms'); same(r.named, '', 'each named in the table'); same(r.bad, '', 'each form\'s value is its tier\'s, 90% to 100%'); same(r.stray, '', 'no stray name or tier'); same(r.tiers, '0.9,0.93,0.96,1', 'the tiers (the owner\'s)'); same(r.egg, 'steady:steady', 'an egg, and a form with no word: Steady (the agent\'s)');
        const want = { quillstone: 90, embercowl: 93, thermite: 90, electroskink: 90, staticorb: 96, thunderhead: 90, hovershell: 96, maw: 93, rimestar: 100, igloo: 93, mimic: 93, voidstar: 96, gooproxy: 96, jellyram: 96, hornshell: 100, hammerslug: 96, seeper: 96, rotshard: 93, blightspider: 100, sundew: 96, shrub: 96, coralcrab: 96, hydrastone: 100, tidestrider: 96, divepod: 96, dustjaw: 93, adobe: 93, dustfeeler: 100, /* the agent's, provisional (docs/ROCK-LINE.md §7): */ grindstone: 96, capstone: 96, amberlash: 96, /* docs/METAL-LINE.md §6: */ deadweight: 96, silverhood: 96, acceleratorbug: 96 };
        for (const p of r.pct.split(', ')) { const [k, v] = p.split(' '); same(+v, want[k], k + ': the owner\'s pick'); }
        same(r.info, '100% \u00b7 its chance to land any attack / 1:100% / true / ', 'the INFO card\'s VITALS (before INTELLIGENCE) and the roster\'s card in view say it; the old AIM (REAL-TIME) gone from it, 2026-12-25'); same(r.infoEgg, '96% \u00b7 its chance to land any attack / 0.96:96% / true / ', 'an unevolved follower\'s'); same(r.foe, false, 'a body that is no follower has none shown'); same(r.none, ',1,1', 'nor any ACCURACY: never rolled');
    });
    check('WHICH ATTACKS ROLL ACCURACY ("Single-target only"; the agent\'s reading, docs/COMBAT.md §12): a basic hit of one (CORRODE SHOT too), CONSUME, TOXIC THREAD, TAPROOT roll it; a spread Secondary, CHAIN LIGHTNING, a ring or blast Ultimate, ABSOLUTE ZERO, a self move, a MOVE, a block do not', () => {
        const r = J(`(function(){ const f = followers[0], e0 = f.evolved, as = id => { f.evolved = id; return f; }; const o = {};
            o.yes = [cardBattleSingle(as(null), 'basic', null), cardBattleSingle(as('quillstone'), 'basic', null), cardBattleSingle(as('rotshard'), 'basic', null), cardBattleSingle(as('sundew'), 'ult', null), cardBattleSingle(as('blightspider'), 'move', 'toxic_thread'), cardBattleSingle(as('coralcrab'), 'move', 'taproot')].join();
            o.no = [cardBattleSingle(as('quillstone'), 'move', 'quill_burst'), cardBattleSingle(as('maw'), 'move', 'chomp'), cardBattleSingle(as('thunderhead'), 'basic', null), cardBattleSingle(as('hammerslug'), 'ult', null), cardBattleSingle(as('maw'), 'ult', null), cardBattleSingle(as('jellyram'), 'ult', null), cardBattleSingle(as('embercowl'), 'move', 'hexfire'), cardBattleSingle(as('adobe'), 'move', 'boulder'), cardBattleSingle(f, 'walk', null), cardBattleSingle(f, 'block', null)].join();
            f.evolved = e0; return o; })()`);
        same(r.yes, 'true,true,true,true,true,true', 'an egg\'s basic, QUILLSTONE\'s, ROTSHARD\'s CORRODE SHOT, CONSUME, TOXIC THREAD, TAPROOT');
        same(r.no, 'false,false,false,false,false,false,false,false,false,false', 'QUILL BURST and CHOMP (spread), CHAIN LIGHTNING, SHOCKWAVE SLAM, ABSOLUTE ZERO, JELLY SHIELDS, HEXFIRE, BOULDER, a MOVE, a block');
    });
    check('ACCURACY ON A TARGET THAT STOOD STILL (seeded; the owner, 2026-12-19: "Accuracy being rolled every time an attack is hit or used"): at one roll of 0.93 a QUILLSTONE (90%) misses (nothing lands, MISSES (90%) in the log) and a JELLY RAM (96%) hits; an egg (96%) hits at 0.95 and misses at 0.96; a 100% form (HYDRA STONE) hits at 0.9999 and takes no die; one roll a still target', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05;
            const one = (roll, pct) => { __spRound(); a.health = a.maxHealth; __nextTo(f, a); cardBattlePlay(f, 'basic', null, a, true); const undo = __onFoe(a, () => {}); const n0 = cardBattleLog().length; let rolls = 0; CARD_BATTLE.deal.rnd = () => { rolls++; return roll; };
                try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; } const L = cardBattleLog().slice(n0); return [a.health < a.maxHealth, L.some(x => x.indexOf('MISSES (' + pct + '%)') >= 0)].join() + '|' + rolls; };
            const form = id => { f.evolved = id; if (id) { f.role = EVOLUTIONS[id].role; f.element = EVOLUTIONS[id].element; } else { f.role = 'brawler'; f.element = 'fire'; } f._moltAt = -9999; return cardBattleAcc(f); };
            o.eggP = form(null); o.eggHit = one(0.95, 96); o.eggMiss = one(0.96, 96);
            o.lowP = form('quillstone'); o.low = one(0.93, 90); o.midP = form('jellyram'); o.mid = one(0.93, 96);
            o.sureP = form('hydrastone'); o.sure = one(0.9999, 100); form(null);
            const dice = (id, roll) => { form(id); let n = 0; CARD_BATTLE.deal.rnd = () => { n++; return roll; }; let m; try { m = _cbRolls(f, a, true, false, false); } finally { CARD_BATTLE.deal.rnd = null; } return n + ':' + (m ? 'miss' : 'none'); };
            o.dice = [dice(null, 0.5), dice(null, 0.99), dice('hydrastone', 0.9999)].join(); form(null); return o; })()`);
        const P = x => x.split('|');
        same(r.eggP, 0.96, 'an egg: Steady'); same(P(r.eggHit)[0], 'true,false', 'an egg at 0.95: struck'); same(P(r.eggMiss)[0], 'false,true', 'at 0.96: a miss, nothing landed, MISSES (96%)');
        same(r.lowP, 0.9, 'QUILLSTONE: Wild'); same(P(r.low)[0], 'false,true', 'a QUILLSTONE at 0.93: a miss, MISSES (90%)'); same(r.midP, 0.96, 'JELLY RAM: Steady'); same(P(r.mid)[0], 'true,false', 'a JELLY RAM at the same roll: struck');
        same(r.sureP, 1, 'HYDRA STONE: Never misses'); same(P(r.sure)[0], 'true,false', 'at 0.9999: struck');
        same(r.dice, '1:none,1:miss,0:none', 'THE ROLLS alone: an egg takes one die (0.5: no miss; 0.99: a miss); a 100% form takes none and never misses');
    });
    check('A MOVED TARGET: BOTH ROLLS (the owner, 2026-12-19: "Both rolls"): ACCURACY first, then INTELLIGENCE; the log says which missed (an egg: MISSES (96%) on a first roll of 0.97, MISSES (IT MOVED · 75%) on 0.5 then 0.8); both under it, struck, two dice; FOCUS ("cannot miss") skips both, no die', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05;
            const step = () => { const k0 = cardHexKey(_cbSq(a)[0], _cbSq(a)[1]); const c = __hexWhere(c => _cbHexDist(f, __at(c)) === 1 && cardHexKey(c[0], c[1]) !== k0 && facilitySeesFrom(_cbSq(f)[0], _cbSq(f)[1], c[0], c[1])); if (c) __put(a, c); return !!c; };
            const one = (seq, focus) => { __spRound(); a.health = a.maxHealth; __nextTo(f, a); cardBattlePlay(f, 'basic', null, a, true); if (focus) f._cbFocus = 2; let stepped = false, k = 0; const undo = __onFoe(a, () => { stepped = step(); }); const n0 = cardBattleLog().length; CARD_BATTLE.deal.rnd = () => seq[Math.min(k++, seq.length - 1)];
                try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; f._cbFocus = 0; } const L = cardBattleLog().slice(n0); return [stepped, a.health < a.maxHealth, L.some(x => /MISSES \\(96%\\)/.test(x)), L.some(x => /MISSES \\(IT MOVED · 75%\\)/.test(x))].join() + '|' + k; };
            o.acc = one([0.97]); o.intel = one([0.5, 0.8]); o.both = one([0.5, 0.5]); o.focus = one([0.999], true);
            const dice = (seq, focus) => { let n = 0; if (focus) f._cbFocus = 2; CARD_BATTLE.deal.rnd = () => seq[Math.min(n++, seq.length - 1)]; let m; try { m = _cbRolls(f, a, true, true, false); } finally { CARD_BATTLE.deal.rnd = null; f._cbFocus = 0; } return n + ':' + (!m ? 'none' : m.acc ? 'acc' : 'intel'); };
            o.dice = [dice([0.97]), dice([0.5, 0.8]), dice([0.5, 0.5]), dice([0.999], true)].join(); return o; })()`);
        const P = x => x.split('|');
        same(P(r.acc)[0], 'true,false,true,false', 'a first roll of 0.97: ACCURACY missed, nothing landed, MISSES (96%); INTELLIGENCE not rolled');
        same(P(r.intel)[0], 'true,false,false,true', '0.5 then 0.8: ACCURACY passed, INTELLIGENCE missed, MISSES (IT MOVED · 75%)');
        same(P(r.both)[0], 'true,true,false,false', 'both under: struck'); same(P(r.focus)[0], 'true,true,false,false', 'FOCUSED: struck on a roll of 0.999');
        same(r.dice, '1:acc,2:intel,2:none,0:none', 'THE ROLLS alone, at a moved target: 0.97 misses on ACCURACY (one die); 0.5 then 0.8 on INTELLIGENCE (two); 0.5, 0.5 none; FOCUSED no die');
    });
    check('A MISS LANDS NOTHING AT ALL: a single-target attack missed spares its target and every enemy of its side from its blows, statuses and pushes (_cbMissOn), an INTELLIGENCE miss of an attack that is not single-target only its target; a missed TAPROOT (STONEPETAL, 96%, a roll of 0.99) roots no one, MISSES (96%); at 0.1 it roots', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.05; const b = __walker(a.x, a.y + 2); b.health = b.maxHealth = 1e6; b.canAct = false; if (_cb.foes.indexOf(b) < 0) _cb.foes.push(b); __put(b, __hexWhere(c => _cbHexDist(a, __at(c)) >= 4));
            _cb.miss = { by: f, t: a, whole: true }; o.whole = [_cbMissOn(a), _cbMissOn(b), _cbMissOn(f), cardBattleMissed(b, f), cardBattlePush(b, 1, 0, 1)].join();
            _cb.miss = { by: f, t: a, whole: false }; o.part = [_cbMissOn(a), _cbMissOn(b)].join(); _cb.miss = null;
            f.evolved = 'coralcrab'; f.role = 'camper'; f.element = 'blossom'; f._moltAt = -9999; const en0 = f.energy, ts0 = TECH_SECOND.on; f.energy = ['blossom', 'blossom', 'blossom']; TECH_SECOND.on = true;   /* (its Secondary open: its element's energy cards; TAPROOT its Secondary, js/techsecond.js) */
            const one = roll => { _cb.cd.delete(f); if (typeof techSecondUnroot === 'function') techSecondUnroot([a]); __spRound([{ kind: 'move', id: 'taproot' }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]); __nextTo(f, a); const ord = cardBattlePlay(f, 'move', 'taproot', a, true) || (_cb.say ? _cb.say.text : 'refused'); const undo = __onFoe(a, () => {}); const n0 = cardBattleLog().length; CARD_BATTLE.deal.rnd = () => roll;
                try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; } const L = cardBattleLog().slice(n0); return [ord, techSecondRooted(a), L.some(x => /MISSES \\(96%\\)/.test(x))].join(); };
            o.miss = one(0.99); o.hit = one(0.1); TECH_SECOND.on = ts0; if (typeof techSecondUnroot === 'function') techSecondUnroot([a]); f.energy = en0; f.evolved = null; f.role = 'brawler'; f.element = 'fire'; return o; })()`);
        same(r.whole, 'true,true,false,true,false', 'a single-target miss: its target and another enemy spared (a blow, a push), never the attacker itself');
        same(r.part, 'true,false', 'an INTELLIGENCE miss of an attack that is not single-target: only its target');
        same(r.miss, 'true,false,true', 'TAPROOT at 0.99: ordered, no one rooted, MISSES (96%)'); same(r.hit, 'true,true,false', 'at 0.1: rooted');
    });
    check('THE ROBOTS ROLL THEIR OWN ACCURACY (AGENTS.md; docs/FACILITY-CIRCUIT.md §4 RI): a robot\'s form biting one of yours that stood still rolls its own form\'s tier (a QUILLSTONE 90%: a miss at 0.93, MISSES (90%), nothing landed; a JELLY RAM 96%: a hit at 0.93; a BLIGHT SPIDER 100%: a hit at 0.9999)', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.001; f.health = f.maxHealth = 1e6;
            const one = (id, roll) => { const R = circuitRival(id, 4, [a.x, a.y]); if (!R) return 'none'; R.health = R.maxHealth = 1e6; _cb.foes.push(R); __put(R, __hexWhere(c => _cbHexDist(a, __at(c)) >= 4)); __nextTo(f, R);
                R.baseMoveSpeed = R.moveSpeed = 0.015; f.baseMoveSpeed = f.moveSpeed = 0.02; __spRound(); _cb.foePlan.get(R).prey = f; f.health = f.maxHealth; const n0 = cardBattleLog().length, reach = _cbHexDist(f, R); cardBattlePlay(followers[1], 'basic', null, a, true); const undo = __onFoe(a, () => {});   /* (the walker takes no turn: only the robot's form strikes) */
                CARD_BATTLE.deal.rnd = () => roll; try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0), pct = Math.round(cardBattleAcc(R) * 100), res = [reach, f.health < f.maxHealth, L.some(x => x.indexOf(_cbLogName(R) + ' \u2192 ') === 0 && x.indexOf('MISSES (' + pct + '%)') >= 0), pct].join();
                R.dead = true; _cb.foes = _cb.foes.filter(x => x !== R); _cb.slots.delete(R); actors = actors.filter(x => x !== R); __nextTo(f, a); return res; };
            o.low = one('quillstone', 0.93); o.mid = one('jellyram', 0.93); o.sure = one('blightspider', 0.9999); return o; })()`);
        same(r.low, '1,false,true,90', 'a QUILLSTONE robot form at 0.93: MISSES (90%), nothing landed');
        same(r.mid, '1,true,false,96', 'a JELLY RAM robot form at the same roll: struck');
        same(r.sure, '1,true,false,100', 'a BLIGHT SPIDER robot form at 0.9999: struck');
    });
    check('A MISS PUTS NO STATUS ON (docs/COMBAT.md §12, "no damage, status, push"; found 2026-12-20, the robots\' check above failing about once in four runs): a robot\'s QUILLSTONE form that misses, its fire\'s burn certain (elementProcChance 1), sets no BURNING and takes no health; one that hits does burn (js/elements.js elementMissed)', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); a.health = a.maxHealth = 1e6; a.baseMoveSpeed = a.moveSpeed = 0.001; f.health = f.maxHealth = 1e6; const keep = elementProcChance; elementProcChance = () => 1;
            const one = roll => { const R = circuitRival('quillstone', 4, [a.x, a.y]); if (!R) return 'none'; R.health = R.maxHealth = 1e6; _cb.foes.push(R); __put(R, __hexWhere(c => _cbHexDist(a, __at(c)) >= 4)); __nextTo(f, R);
                R.baseMoveSpeed = R.moveSpeed = 0.015; f.baseMoveSpeed = f.moveSpeed = 0.02; __spRound(); _cb.foePlan.get(R).prey = f; f.health = f.maxHealth; f.burning = 0; f.burnDamage = 0; const n0 = cardBattleLog().length; cardBattlePlay(followers[1], 'basic', null, a, true); const undo = __onFoe(a, () => {});
                CARD_BATTLE.deal.rnd = () => roll; try { cardBattleEndTurn(); __spOut(); } finally { undo(); CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0), res = [L.some(x => x.indexOf('MISSES (90%)') >= 0), f.burning > 0 || L.some(x => /BURNING/.test(x)), f.health < f.maxHealth].join();
                R.dead = true; _cb.foes = _cb.foes.filter(x => x !== R); _cb.slots.delete(R); actors = actors.filter(x => x !== R); __nextTo(f, a); f.burning = 0; return res; };
            try { o.miss = one(0.93); o.hit = one(0.5); } finally { elementProcChance = keep; } return o; })()`);
        same(r.miss, 'true,false,false', 'missed at 0.93: MISSES (90%), no BURNING, no health lost');
        same(r.hit, 'false,true,true', 'struck at 0.5: burning, health lost (the burn was certain)');
    });

    group('ENERGY IN THE HAND, STEP 3 (docs/INSTINCT-BATTLES.md §2.2, §2.3, §2.7a, §9 step 3; the owner, 2026-12-04: "Step 3")');
    run(`globalThis.__en = (n) => { __fresh(n || 3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; CARD_BATTLE.dealt = true; CARD_BATTLE.instinct = true; CARD_BATTLE.chance = true; CARD_BATTLE.plan = true; CARD_BATTLE.energy = true;
            const forms = ['quillstone', 'thunderhead', 'jellyram']; followers.forEach((u, i) => { u.evolved = forms[i] || null; if (u.evolved) { u.element = EVOLUTIONS[u.evolved].element; u.role = EVOLUTIONS[u.evolved].role; u._moltAt = -9999; energyFill(u); } u.health = u.maxHealth = 1e6; u.level = 5 + i; });
            energyReset(); energyAdd('ice', 2); const a = __walker(player.x + 2, player.y); a.health = a.maxHealth = 1e6; a.canAct = false; cardBattleChoose(a); __ticks(1); const f = followers[0]; __nextTo(f, a); return { f, a }; };
        globalThis.__enSet = (f, els) => { _cb.en.on.set(f, els.slice()); };
        globalThis.__sorted = (a) => a.slice().sort().join();`);
    check('off: no energy hand, nothing costs, the Ultimate by its meter; on: the pool is the stock and the squad\'s worn cards, one is drawn at the start of your round, no follower has any; placing one costs no action point and leaves the hand; a card not in the hand cannot be placed; nothing placed, END TURN gives the first card to the highest level; energy of its element is kept, another element\'s lapses at the round\'s end', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __plan(3); o.off = cardBattleEnergyInfo().on + ':' + cardBattleEnergyHand().length + ':' + cardBattleCost(f, 'move', null); }
            const { f, a } = __en(3); const g = followers[1], h = followers[2]; const I = cardBattleEnergyInfo(); o.on = I.on; o.hand = I.hand.length; o.pool = I.pool; o.total = I.pool + I.hand.length; o.none = followers.map(u => cardBattleEnergyOf(u).length).join(); o.draw = I.draw;
            _cb.en.hand = ['ice', 'electric']; o.bad = cardBattleAttach('fire', g); o.put = cardBattleAttach('electric', g); o.gHas = cardBattleEnergyOf(g).join(); o.gActed = _cb.acted.has(g); o.left = cardBattleEnergyHand().join(); o.placed = cardBattleEnergyInfo().placed; o.say = _cb.say ? _cb.say.text : '';
            o.put2 = cardBattleAttach('ice', f); o.fHas = cardBattleEnergyOf(f).join(); o.again = cardBattleAttach('ice', f);
            for (const u of followers) { __nextTo(u, a); _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; } cardBattlePlay(h, 'basic', null, a, true); cardBattleEndTurn(); __playOut(); __toPick();
            o.round = _cb.round; o.gKept = cardBattleEnergyOf(g).join(); o.fLapsed = cardBattleEnergyOf(f).join(); o.hand2 = cardBattleEnergyHand().length;
            _cb.en.hand = ['toxic']; for (const u of followers) { __nextTo(u, a); _cb.decks.get(u).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; } cardBattlePlay(f, 'basic', null, a, true); cardBattleEndTurn(); o.auto = followers.filter(u => cardBattleEnergyOf(u).indexOf('toxic') >= 0).length + '|' + cardBattleEnergyHand().length;   /* (who gets it: the one with the least energy, the owner, 2026-12-05; here one of yours, whichever) */   /* (h: level 7, the highest) */ __playOut(); __toPick(); o.autoGone = cardBattleEnergyOf(h).join(); return o; })()`);
        same(r.off, 'false:0:0', 'off: nothing of it'); same(r.on, true, 'on'); same(r.hand, 1, 'one drawn at the start'); same(r.total, 11, 'the pool: 2 ice in the stock and 3 worn cards each'); same(r.none, '0,0,0', 'no follower has any'); same(r.draw, 1, 'one a round');
        same(r.bad, false, 'a card not in the hand'); same(r.put, true, 'placed'); same(r.gHas, 'electric', 'on the Mage'); same(r.gActed, false, 'no action point spent'); same(r.left, 'ice', 'the hand without it'); same(r.placed, true, 'placed this round'); same(/\+ELECTRIC ENERGY \u00b7 KEPT$/.test(r.say), true, 'said: ' + r.say); same(r.put2, true, 'ice on the fire Brawler'); same(r.fHas, 'ice', 'this round only'); same(r.again, false, 'the hand empty');
        same(r.round, 2, 'round 2'); same(r.gKept, 'electric', 'its own element: kept'); same(r.fLapsed, '', 'another element: gone'); same(r.hand2, 1, 'one more drawn'); same(r.auto, '1|0', 'nothing placed: END TURN gave it to one of yours (the one with the least energy)'); same(r.autoGone, '', 'and it lapsed');
    });
    check('A MAGE\'S PRIMARY ATTACK COSTS 1 ENERGY (the owner, 2026-12-07): the Mage\'s basic costs MAGE_BASIC_COST, a Brawler\'s is free; with none on it and none in the hand it is not ready (n/m ENERGY) and refused; with one on it it is ready and paid as the order is given, refunded when taken back (with THE DECK the hand pays too, as for its other attacks)', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __en(3); const g = followers[1]; __nextTo(g, a); o.role = g.role; o.costs = cardBattleCost(f, 'basic', null) + ':' + cardBattleCost(g, 'basic', null) + ':' + MAGE_BASIC_COST;
            var keepH = _cb.en.hand; _cb.en.hand = []; __enSet(g, []); __enSet(f, []); const b0 = cardBattleCards(g).find(c => c.kind === 'basic'), fb = cardBattleCards(f).find(c => c.kind === 'basic'); o.none = b0.ready + ':' + b0.st + '|' + fb.ready; o.refused = cardBattlePlay(g, 'basic', null, a, true); o.why = _cb.say ? _cb.say.text : '';
            __enSet(g, ['electric']); const b1 = cardBattleCards(g).find(c => c.kind === 'basic'); o.one = b1.ready; o.held = cardBattlePlay(g, 'basic', null, a, true); o.left = cardBattleEnergyOf(g).length; cardBattleUnorder(g); o.back = cardBattleEnergyOf(g).length;
            _cb.en.hand = keepH; return o; })()`);
        same(r.role, 'sniper', 'the Thunderhead is a Mage'); same(r.costs, '0:1:1', 'the Brawler\'s basic free, the Mage\'s 1'); same(r.none, 'false:0/1 ENERGY|true', 'no energy: the Mage\'s basic waits, the Brawler\'s ready'); same(r.refused, false, 'refused'); same(/NEEDS 1 ENERGY/.test(r.why), true, 'said why: ' + r.why);
        same(r.one, true, 'one on it: ready'); same(r.held, true, 'ordered'); same(r.left, 0, 'paid'); same(r.back, 1, 'taken back: refunded');
    });
    check('costs: the Secondary by its form (QUILLSTONE 2), the Ultimate (8), the Basic free; a card its energy cannot cover is not ready and reads n/m ENERGY; paid as the order is given, the other elements\' cards first; taken back, refunded; lost, refunded; the Ultimate at its cost without its meter; a Mage charges nothing', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __en(3); const g = followers[1]; __nextTo(g, a); const mv = cardBattleCards(f).find(c => c.kind === 'move'); o.costs = cardBattleCost(f, 'basic', null) + ':' + cardBattleCost(f, 'move', mv.id) + ':' + cardBattleCost(f, 'ult', null) + ':' + cardBattleCost(g, 'move', null) + ':' + cardBattleCost(g, 'ult', null);
            __enSet(f, ['fire']); const C = cardBattleCards(f); const m = C.find(c => c.kind === 'move'), u = C.find(c => c.kind === 'ult'), b = C.find(c => c.kind === 'basic'); o.one = m.ready + ':' + m.st + '|' + u.ready + ':' + u.st + '|' + b.ready;
            o.refused = cardBattlePlay(f, 'move', mv.id, a, true); o.why = _cb.say ? _cb.say.text : '';
            __enSet(f, ['ice', 'fire', 'fire']); const C2 = cardBattleCards(f); o.three = C2.find(c => c.kind === 'move').ready + ':' + C2.find(c => c.kind === 'move').st; o.held = cardBattlePlay(f, 'move', mv.id, a, true); o.afterPay = cardBattleEnergyOf(f).join(); o.used = _cb.en.used.length;
            o.back = cardBattleUnorder(f); o.refunded = __sorted(cardBattleEnergyOf(f)); o.used2 = _cb.en.used.length;
            const b2 = __walker(a.x + 7, a.y); b2.health = b2.maxHealth = 1e6; b2.canAct = false; b2.moveSpeed = b2.baseMoveSpeed = 0;   /* (7 hexes off and still: 4 off on the old floor; on the hexagon floor's open hall it was in reach, or walked into it, and the order went to it, 2026-12-12) */ _cb.foes.push(b2); _cb.slots.set(b2, { x: b2.x, y: b2.y });   /* (a second enemy, out of reach: the battle goes on when the first is gone) */ o.held2 = cardBattlePlay(f, 'move', mv.id, a, true); a.health = 0; a.dead = true; cardBattleEndTurn(); o.lost = cardBattleOrders().length === 0 && !cardBattlePlaying() || cardBattlePlaying(); __playOut(); o.afterLost = __sorted(cardBattleEnergyOf(f));   /* (refunded: ice, fire, fire; then the round ends and the ice lapses) */
            { const s2 = __en(3), f2 = s2.f, a2 = s2.a; for (const v of followers) { __nextTo(v, a2); _cb.decks.get(v).hand = [{ kind: 'basic', id: null }, { kind: 'basic', id: null }, { kind: 'basic', id: null }]; }   /* (a fresh battle for the Ultimate) */
            __enSet(f2, ['fire', 'fire', 'fire', 'fire', 'fire', 'fire', 'fire']); o.seven = cardBattleCards(f2).find(c => c.kind === 'ult').ready; o.noUlt = cardBattlePlay(f2, 'ult', null, a2, true);
            __enSet(f2, ['fire', 'fire', 'fire', 'fire', 'fire', 'fire', 'fire', 'fire']); f2.ultimateCharge = 0; const U = cardBattleCards(f2).find(c => c.kind === 'ult'); o.eight = U.ready + ':' + U.st + ':' + (U.charge === undefined); o.canHitB2 = _cbCanHit(f2, a2, 'ult', null); o.ult = cardBattlePlay(f2, 'ult', null, a2, true); o.paidUlt = cardBattleEnergyOf(f2).length; cardBattleEndTurn(); const seq = __playOut(); o.fired = f2.ultimateCharge < 100 && seq.indexOf(0) >= 0;   /* (its meter was only the mechanism: set to 100 to fire, emptied by the firing, then its hits charge it a little) */ o.firedWhy = f2.ultimateCharge + ':' + seq.join(' ') + ':' + (_cb.say ? _cb.say.text : '') + ':' + cardBattleTurnInfo().who + ':' + _cb.phase; }
            CARD_BATTLE.byClass = true; CARD_BATTLE.energy = false; o.chargeOff = _cbChargeTurns(g, 'basic', null) > 0; CARD_BATTLE.energy = true; o.chargeOn = _cbChargeTurns(g, 'basic', null); CARD_BATTLE.byClass = false; return o; })()`);
        same(r.costs, '0:2:8:2:8', 'QUILLSTONE 2 and 8, THUNDERHEAD 2 and 8 (the old prices, set for this check), the Basic free'); same(r.one, 'false:1/2 ENERGY|false:1/8 ENERGY|true', 'one energy: the Secondary and the Ultimate wait, the Basic ready'); same(r.refused, false, 'the Secondary refused'); same(/NEEDS 2 ENERGY/.test(r.why), true, 'said why: ' + r.why);
        same(r.three, 'true:2 ENERGY', 'three energy: ready, its cost shown'); same(r.held, true, 'held'); same(r.afterPay, 'fire', 'paid: the ice first, then one fire'); same(r.used, 2, 'two used'); same(r.back, true, 'taken back'); same(r.refunded, 'fire,fire,ice', 'refunded'); same(r.used2, 0, 'none used');
        same(r.held2, true, 'held again'); same(r.lost, true, 'END TURN with its target gone'); same(r.afterLost, 'fire,fire', 'refunded, and the ice lapsed with the round');
        same(r.seven, false, 'seven fire: the Ultimate waits'); same(r.noUlt, false, 'refused'); same(r.eight, 'true:8 ENERGY:true', 'eight: ready at its cost, no meter'); same(r.canHitB2, true, 'in reach'); same(r.ult, true, 'held'); same(r.paidUlt, 0, 'all eight paid'); same(r.fired, true, 'it went off in the play-out: ' + r.firedWhy);
        same(r.chargeOff, true, 'off: a Mage charges'); same(r.chargeOn, 0, 'on: no charging');
    });
    check('+10% a matching energy on the Secondary (an alt hit) and, in its turn, the Ultimate; nothing on the Basic; another element\'s energy strengthens nothing; a level earned owes no upgrade (2026-12-19: the ENERGY upgrade removed); a follower down loses its energy; a new battle starts from nothing', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __en(3); const g = followers[1]; __enSet(f, ['fire', 'fire', 'ice']); o.alt = cardBattleEnergyBoost(f, DMG_HIT_ALT); o.main = cardBattleEnergyBoost(f, DMG_HIT_MAIN); o.ultOut = cardBattleEnergyBoost(f, DMG_HIT_SPECIAL);
            _cb.turn = { who: 'act', f, kind: 'ult', t0: _cbF() }; o.ultIn = cardBattleEnergyBoost(f, DMG_HIT_SPECIAL); _cb.turn = { who: 'you', t0: _cbF() }; __enSet(f, ['ice', 'ice']); o.other = cardBattleEnergyBoost(f, DMG_HIT_ALT);
            const hit = (els) => { __enSet(f, els); a.health = a.maxHealth; applyDamage(a, 100, f, null, false, false, DMG_HIT_ALT); return a.maxHealth - a.health; }; const d0 = hit([]), d2 = hit(['fire', 'fire']); o.ratio = d0 > 0 ? Math.round(d2 / d0 * 100) / 100 : 'none';
            instinctTick(3, null); o.pick = cardBattleInstinct().level + ':' + cardBattleInstinct().pending + ':' + (_cb.turn && _cb.turn.who); o.draw = cardBattleEnergyInfo().draw;   /* (no choice since 2026-12-19: nothing owed, the energy hand's own draw unchanged) */
            __enSet(g, ['electric', 'electric']); g.health = 0; g.dead = true; o.down = cardBattleEnergyOf(g).length;
            const r2 = __en(2); o.fresh = cardBattleEnergyInfo().hand.length + ':' + cardBattleEnergyInfo().draw + ':' + followers.map(u => cardBattleEnergyOf(u).length).join(); return o; })()`);
        same(r.alt, 1.2, 'two matching: +20% on an alt hit'); same(r.main, 1, 'nothing on the Basic'); same(r.ultOut, 1, 'the Ultimate\'s hits only in its turn'); same(r.ultIn, 1.2, 'in its turn: +20%'); same(r.other, 1, 'another element\'s energy: nothing');
        same(r.ratio, 1.2, 'a real alt hit: 1.2× (measured)'); same(r.pick, '2:0:you', 'a level: nothing owed, still your round'); same(r.draw, 1, 'the energy hand\'s draw as it was');
        same(r.down, 0, 'down: its energy gone'); same(r.fresh, '1:1:0,0', 'a new battle: one drawn, one a round, nothing on anyone');
    });

    group('THE DECK, STEP 4 (docs/INSTINCT-BATTLES.md §2.1, §2.5a, §2.6, §9 step 4; the owner, 2026-12-04: "Step 4")');
    run(`globalThis.__deck = (n) => { __fresh(n || 3); CARD_BATTLE.on = true; CARD_BATTLE.force3d = true; CARD_BATTLE.dealt = true; CARD_BATTLE.instinct = true; CARD_BATTLE.chance = true; CARD_BATTLE.plan = true; CARD_BATTLE.energy = true; CARD_BATTLE.deck = true;
            const forms = ['quillstone', 'thunderhead', 'jellyram']; followers.forEach((u, i) => { u.evolved = forms[i] || null; if (u.evolved) { u.element = EVOLUTIONS[u.evolved].element; u.role = EVOLUTIONS[u.evolved].role; u._moltAt = -9999; energyFill(u); } u.health = u.maxHealth = 1e6; u.level = 5 + i; });
            energyReset(); energyAdd('fire', 4); energyAdd('electric', 3); energyAdd('ice', 2); deckReset(); deckSaveApply(null);   /* (THE OLD STARTER'S TWELVE, as a game saved before the three starter decks has, js/decks.js: these checks are of the battle's rules and name those cards; the starters' own checks are below) */ const a = __walker(player.x + 2, player.y); a.health = a.maxHealth = 1e6; a.canAct = false; cardBattleChoose(a); __ticks(1); const f = followers[0]; __nextTo(f, a); return { f, a }; };
        globalThis.__hand = (f) => cardBattleCards(f).filter(c => c.hand).map(c => (c.kind === 'chance' ? c.id : c.kind) + (c.ready ? '+' : '-') + (c.st ? ':' + c.st : '') + (c.why ? '!' + c.why : '')).join('|');`);
    check('off: no deck, BLOCK its own, the deal as before; on: the run\'s first deck is built from what it owns (the starting tactic cards, the stock\'s energy), the battle is dealt from it, the opening hand is one energy card and one tactic card, a follower\'s own cards are its attacks, its own BLOCK and MOVE (no BLOCK card in the hand since 2026-12-11, docs/INSTINCT-BATTLES.md §9.33; till then BLOCK came only from the hand), the hand\'s cards show with their cost for that follower: a class card free on its class and its cost + 1 in any energy on another (the owner, 2026-12-06, docs/TACTIC-VETTING.md; it was its class\'s only, and OVERCHARGE\'s cost of 3 asked an electric card)', () => {
        const r = J(`(function(){ const o = {}; { const { f } = __en(3); o.off = cardBattleDeckState().on + ':' + _cbAllCards(f).some(c => c.kind === 'block') + ':' + _cb.decks.has(f); }
            const { f, a } = __deck(3), g = followers[1], S = cardBattleDeckState(), E = cardBattleEnergyInfo(), d = deckActive();
            o.on = S.on; o.name = S.name; o.decks = deckList().length; o.count = deckCount(d) + ':' + deckCount(d, 'energy') + ':' + deckCount(d, 'tactic'); o.open = (E.hand.length + S.hand.length) + ':' + (E.hand.length >= 2) + ':' + (S.hand.length >= 2) + ':' + S.handN + ':' + S.max; o.pools = (E.pool + S.pool) + ':' + S.left + ':' + S.draw; o.dealt = _cb.decks.has(f); _cb.en.hand = ['none'];   /* (one energy in the bank for the costs below, as these were written: one energy card of the hand, before ENERGY FROM INSTINCT, 2026-12-20) */
            o.own = Array.from(new Set(cardBattleCards(f).filter(c => !c.hand).map(c => c.kind))).join(); o.last = cardBattleCards(f).filter(c => !c.hand).pop().kind;
            _cb.tc.hand = ['heavy_blow', 'focus', 'overcharge']; o.f0 = __hand(f); __enSet(f, ['fire', 'fire']); o.f2 = __hand(f);
            o.g0 = __hand(g); __enSet(g, ['fire', 'fire', 'fire']); var __eh = _cb.en.hand; _cb.en.hand = []; o.g3 = __hand(g); _cb.en.hand = __eh;   /* (the hand emptied: its card would count, THE HAND PAYS TOO) */ __enSet(g, ['fire', 'fire', 'electric']); o.gOk = __hand(g);
            const h = _cbEnHandHTML(f); o.strip = /cb-tch/.test(h) && /HEAVY BLOW/.test(h) && /IN THE DECK/.test(h) && !/data-id="block"/.test(h); o.ownBlock = cardBattleCards(f).some(c => c.kind === 'block' && !c.hand);
            const chip = id => ((h.match(new RegExp('class="cb-card cb-tc ([a-z ]+)"[^>]*data-id="' + id + '"')) || [])[1] || 'none'); o.lift = chip('focus') + '/' + chip('overcharge') + '/' + chip('heavy_blow'); __enSet(g, []); o.lift0 = ((_cbEnHandHTML(f).match(/class="cb-card cb-tc ([a-z ]+)"[^>]*data-id="overcharge"/) || [])[1] || 'none');
            o.costs = [tacticCost('focus'), tacticCost('heavy_blow'), tacticCost('overcharge'), tacticNeedsOwn('overcharge'), tacticNeedsOwn('heavy_blow'), tacticElement('heavy_blow'), tacticElement('cover')].join();
            o.costFor = ['heavy_blow', 'focus', 'overcharge', 'cover', 'quick_step', 'seep', 'double_time', 'riptide'].map(id => id + '=' + ['brawler', 'sniper', 'camper'].map(r => tacticCostFor(id, r)).join('/') + (tacticClassCard(id) ? '*' : '')).join(' ');
            return o; })()`);
        same(r.off, 'false:true:true', 'off'); same(r.on, true, 'on'); same(r.name, 'DECK 1', 'the first deck\'s name'); same(r.decks, 1, 'one deck built'); same(r.count, '21:9:12', 'its cards: the 9 energy cards owned, the 12 starting tactic cards (REDRAW cut, 2026-12-06; WARP FIELD, a RESONANCE card, in since 2026-12-07; the three BLOCK cards gone, 2026-12-11)');
        same(r.open, '2:false:false:1:1', 'no opening hand: the first turn draws its Instinct level, one card, and no energy chip is drawn, the bank opening with 1 energy (2026-12-20: "1 energy to start"; it was empty), the hand\'s most its level, 1 (2026-12-20; it was six) (ENERGY FROM INSTINCT, 2026-12-20; it was six with 2 energy and 2 other cards sure, ONE DECK, 2026-12-19; before that one energy and one tactic card)'); same(r.pools, '11:11:1', 'the other 11 cards in the deck, its chips in none (they set the energy\'s elements); the draw a round at Instinct level 1: one card'); same(r.dealt, false, 'no deal of its own');
        same(r.own, 'basic,move,ult,block,walk', 'its own cards: its BLOCK among them, before MOVE (2026-12-11)'); same(r.last, 'walk', 'MOVE last'); same(r.ownBlock, true, 'its own BLOCK, no card of the hand');
        same(r.f0, "heavy_blow+|focus+:1 ENERGY · 1 FROM BANK|overcharge-:1/4 ENERGY!NEEDS 4 ENERGY · HAS 1", 'the Brawler with no energy: its own HEAVY BLOW free; the Mage\'s FOCUS 0 + 1, paid by the hand\'s one energy card (THE HAND PAYS TOO); OVERCHARGE 3 + 1');
        same(r.f2, "heavy_blow+|focus+:1 ENERGY · 1 FROM BANK|overcharge-:3/4 ENERGY!NEEDS 4 ENERGY · HAS 3", 'with two fire: FOCUS still paid from the hand first (HAND FIRST, THEN THE RIGHT EDGE, 2026-12-19)');
        same(r.g0, "heavy_blow-:1/3 ENERGY!NEEDS 3 ENERGY · HAS 1|focus+|overcharge+", 'the Mage with none: HEAVY BLOW 2 + 1; its own FOCUS and OVERCHARGE free');
        same(r.g3, "heavy_blow+:3 ENERGY|focus+|overcharge+", 'three fire: HEAVY BLOW paid by any energy, no element asked');
        same(r.gOk, "heavy_blow+:3 ENERGY · 1 FROM BANK|focus+|overcharge+", 'with an electric among them, the same, the hand\'s card back and paying first (HAND FIRST, 2026-12-19)');
        same(r.strip, true, 'the strip'); same(r.costs, '0,2,3,,,fire,core', 'the listed costs (a class card asks no element of its own) and elements');
        same(r.costFor, 'heavy_blow=0/3/3* focus=1/0/1* overcharge=4/0/4* cover=2/2/0* quick_step=0/2/2* seep=1/1/1 double_time=3/3/3 riptide=2/2/2', 'each card\'s cost on a Brawler, a Mage, a Technician: the eleven class cards (*) free on their class and + 1 on another; step 5\'s cards (DOUBLE TIME and RIPTIDE among them) as listed');
        same(r.lift, 'ready/ready/ready', "the Brawler's strip: the cards can be lifted while one of yours could play them"); same(r.lift0, 'ready', 'the Mage without energy: OVERCHARGE still ready, free for its class');
    });
    check('playing (as step 5 reads it, INSTINCT-BATTLES.md §9.6): a tactic card dropped on an enemy is PLACED on the follower shown, paid, out of the hand, and its basic order given at that enemy; a class card free on its class (2026-12-06), and refused on another when its cost + 1 cannot be paid, with its reason; BLOCK is the follower\'s own and its action (a card of the hand till 2026-12-11); OVERCHARGE: no order for that follower next round (2026-12-19; it was the next draw a card short); a card not played stays in the hand; the round\'s draw is the Instinct level', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1], h = followers[2];
            _cb.tc.hand = ['heavy_blow', 'focus', 'overcharge']; _cb.tc.pool = ['rally', 'cover']; _cb.en.pool = []; _cb.en.hand = []; __enSet(f, ['fire', 'fire']); __enSet(g, ['fire', 'fire', 'fire']); for (const u of followers) __nextTo(u, a);   /* (the deck: two cards, neither energy) */
            _cb.inst.level = 3;   /* (THE HAND CAPPED AT YOUR INSTINCT LEVEL, 2026-12-20: at level 1 the FOCUS kept would fill the hand and round 2 would draw nothing; at 3 it has room for the round's draw) */
            o.hb = cardBattlePlay(f, 'chance', 'heavy_blow', a); o.held = cardBattleDeckState().hand.join() + '/' + _cb.tc.used.join() + '/' + cardBattleEnergyOf(f).length + '/' + _cb.orders.map(x => x.kind + ':' + x.id + ':' + (x.target === a)).join() + '/' + __held(f, 'heavy_blow') + ':' + __held(f);
            o.back = cardBattleUnorder(f); o.after = __sorted(cardBattleDeckState().hand) + '/' + _cb.tc.used.join() + '/' + cardBattleEnergyOf(f).length + '/' + _cb.orders.length + '/' + __held(f, 'heavy_blow');   // (the basic order taken back; the twist stays placed, its card spent)
            o.wrong = cardBattlePlay(f, 'chance', 'overcharge', a); o.why = _cb.say ? _cb.say.text : '';
            o.oc = cardBattlePlay(g, 'chance', 'overcharge', a); o.gLeft = cardBattleEnergyOf(g).length; o.gOrder = _cb.orders.filter(x => x.f === g).map(x => x.kind).join();
            o.bl = cardBattlePlay(h, 'block', null, null); o.hb2 = cardBattlePlay(f, 'basic', null, a); o.hand1 = cardBattleDeckState().hand.join(); o.orders = _cb.orders.length;
            cardBattleEndTurn(); __playOut(); o.blocked = !!h._cbBlock; o.spent = !__held(f, 'heavy_blow') + ':' + !__held(f) + ':' + (g._cbMod === null); __toPick(); _cb.en.draw = 0; o.round = _cb.round;   /* (no choice to claim since 2026-12-19) */ o.hand2 = (cardBattleDeckState().hand.indexOf('focus') >= 0) + '/' + (cardBattleDeckState().hand.filter(x => x !== 'focus' && x !== 'shuffle').length === Math.min(2, _cb.inst.level)) + '/' + __sorted(_cb.tc.used) + '/' + _cb.acted.has(g) + ':' + _cbSpent(g) + ':' + cardBattleCharged(g).map(t => t.tag).join() + '/' + _cb.acted.has(f); o.gNo = cardBattlePlay(g, 'basic', null, a) + ':' + ((cardBattleStateMarks, _cb.say) ? _cb.say.text : '');
            _cb.turn = { who: 'you', t0: 0 }; _cbYourTurn(); o.pick = cardBattleInstinct().pending === 0; o.draw = cardBattleDeckState().draw === _cb.inst.level; o.hand3 = __sorted(cardBattleDeckState().hand) + '/' + cardBattleDeckState().pool + '/' + cardBattleCharged(g).some(t => /OVERCHARGED|RESTS/.test(t.tag));
            return o; })()`);
        same(r.hb, true, 'HEAVY BLOW placed'); same(r.held, 'focus,overcharge/heavy_blow/2/basic:null:true/true:true', 'out of the hand, used, free on its class (its energy kept); its basic order at the enemy; the twist held on it');
        same(r.back, true, 'the order taken back'); same(r.after, 'focus,overcharge/heavy_blow/2/0/true', 'the order gone; the card stays spent and its twist placed (the agent\'s reading)');
        same(r.wrong, false, "the Mage's OVERCHARGE on the Brawler: 3 + 1, more than it has"); ok(/NEEDS 4 ENERGY · HAS 2/.test(r.why), 'its reason: ' + r.why);
        same(r.oc, true, 'OVERCHARGE on the Mage'); same(r.gLeft, 2, 'free on its class: its three fire kept, less 1 for its basic order (A MAGE\'S PRIMARY ATTACK COSTS 1, 2026-12-07)'); same(r.gOrder, 'basic', 'its basic order');
        same(r.bl, true, 'its own BLOCK (no card of the hand, 2026-12-11)'); same(r.hb2, true, 'the Brawler given its basic order again'); same(r.hand1, 'focus', 'the hand after'); same(r.orders, 3, 'three orders');
        same(r.blocked, true, 'the Jelly Ram blocked'); same(r.spent, 'true:true:true', 'the two twists spent by the basic hits'); same(r.round, 2, 'round 2'); same(r.hand2, 'true/true/heavy_blow,overcharge/true:true:OVERCHARGED \u00b7 NO ORDER/false', "round 2 (2026-12-19): FOCUS, unplayed, STAYS in the hand (it was discarded); as many cards drawn as the Instinct level; OVERCHARGE reworked: the Mage that struck with it has no order this round, its tile says so (it was: the draw a card short); the Brawler is to order"); ok(/^false:/.test(r.gNo), 'an order for the OVERCHARGED one refused: ' + r.gNo);
        same(r.pick, true, 'nothing owed: no upgrade to choose (2026-12-19)'); same(r.draw, true, 'the draw is the Instinct level'); same(r.hand3, 'cover,focus,rally,shuffle/0/false', 'round 3: both drawn, FOCUS still held, the deck empty: SHUFFLE comes though other tactic cards are held (the owner, 2026-12-20: "Only when the deck is empty"; it was: only with no other tactic card held); the Mage rested one round only');
    });
    check('SHUFFLE: only once the deck is empty (the owner, 2026-12-20: "Only when the deck is empty"; it was: while you held no other tactic card), nobody\'s card, let go anywhere (the owner, 2026-12-05: "should not have to be equipped to a creature"; "It only appears whenever you have no other tactic cards"); an empty kind draws nothing until it is played; played, it is the cube\'s option for the round and nobody\'s action (the owner, 2026-12-04), at once, costs no energy, and the used cards of both kinds are back in the deck, dealt from next round; not played, the deck stays empty and the card stays, one of it; the tell over another of yours says whether that one can play a card', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1]; for (const u of followers) __nextTo(u, a);
            _cb.en.pool = []; _cb.en.used = ['fire', 'ice']; _cb.en.hand = []; _cb.tc.pool = []; _cb.tc.used = ['rally', 'cover']; _cb.tc.hand = []; _cbShuffleCheck(); o.came = cardBattleDeckState().hand.join();
            _cbPileDraw(_cb, 2); o.none = cardBattleDeckState().hand.filter(id => id !== 'shuffle').length;   /* (an empty deck draws no card; energy is never drawn since 2026-12-20, it comes into the bank) */ const c = cardBattleCards(f).find(x => x.kind === 'shuffle'); o.card = c ? c.ready + ':' + c.cost + ':' + (c.st || 'FREE') : 'none';
            o.tellS = (cardBattlePreview(f, 'shuffle', null, null) || {}).text; o.tellG = JSON.stringify(cardBattlePreview(f, 'chance', 'focus', g) || null); _cb.tc.hand.push('focus'); o.tellG2 = JSON.stringify(cardBattlePreview(f, 'chance', 'focus', g) || null); o.tellF = JSON.stringify(cardBattlePreview(g, 'chance', 'focus', f) || null); _cb.tc.hand.pop();
            o.play = cardBattlePlay(f, 'shuffle', null, null); o.held = _cb.orders.length + ':' + (_cb.orders[0] || {}).kind + ':' + (_cb.orders[0] || {}).tc + ':' + cardBattleDeckState().hand.length; o.opt = _cb.youActed + ':' + _cb.acted.has(f); { const say0 = _cb.say; _cb.tc.hand.push('shuffle'); o.again = cardBattlePlay(f, 'shuffle', null, null) + ':' + (_cb.say ? _cb.say.text : ''); _cb.tc.hand.pop(); _cb.say = say0; } const say1 = _cb.say; cardBattlePlay(f, 'basic', null, a); _cb.say = say1; cardBattleEndTurn(); __playOut();   /* (an order, so the turn can end: SHUFFLE is no order now) */
            o.back = cardBattleEnergyInfo().pool + ':' + cardBattleEnergyInfo().used + ':' + cardBattleDeckState().pool + ':' + cardBattleDeckState().used + ':' + cardBattleDeckState().hand.join(); o.acted = _cb.acted.has(f); o.say = _cb.say ? _cb.say.text : '';
            __toPick(); o.next = cardBattleDeckState().hand.filter(x => x !== 'shuffle').length + ':' + _cb.round;   /* (the cards: the bank holds the energy gained as the turn ended, 2026-12-20) */
            { const { f, a } = __deck(3); for (const u of followers) __nextTo(u, a); _cb.en.pool = []; _cb.en.used = ['fire']; _cb.en.hand = []; _cb.tc.pool = []; _cb.tc.used = ['rally']; _cb.tc.hand = []; _cbShuffleCheck();
              for (const u of followers) cardBattlePlay(u, 'basic', null, a); cardBattleEndTurn(); __playOut(); __toPick(); o.stays = _cb.round + ':' + cardBattleDeckState().hand.join() + ':' + cardBattleEnergyInfo().pool + ':' + cardBattleDeckState().pool; }
            { const { f, a } = __deck(3), h = followers[2]; h.evolved = null; h.role = 'camper'; for (const u of followers) __nextTo(u, a);   /* (ONLY WITH NO OTHER TACTIC CARD, NOBODY'S: the owner, 2026-12-05; COVER, free on a Technician, its effect waiting on it, in BLOCK's place since BLOCK left the hand, 2026-12-11) */
              _cb.en.pool = []; _cb.en.used = ['fire']; _cb.en.hand = []; _cb.tc.pool = ['cover']; _cb.tc.used = ['rally']; _cb.tc.hand = ['cover']; _cbShuffleCheck(); o.energyOut = cardBattleDeckState().hand.join();
              _cb.tc.pool = []; _cb.en.pool = ['fire']; _cbShuffleCheck(); o.tacticsOut = cardBattleDeckState().hand.join(); _cb.en.pool = []; _cbShuffleCheck(); o.emptyHeld = __sorted(cardBattleDeckState().hand);
              o.rallied = cardBattlePlay(h, 'chance', 'cover', h); o.lastSpent = cardBattleDeckState().hand.join(); cardBattleTcRefund(h, 'cover'); o.takenBack = __sorted(cardBattleDeckState().hand);
              cardBattlePlay(h, 'chance', 'cover', h); o.byNobody = cardBattleShuffle() + ':' + _cb.youActed + ':' + cardBattleDeckState().hand.join() + ':' + cardBattleDeckState().pool; }
            { const { f, a } = __deck(3); _cb.en.pool = []; _cb.tc.pool = []; _cb.en.used = ['fire']; _cb.tc.hand = []; _cb.tc.used = ['rally']; _cbShuffleCheck(); o.fromYou = cardBattlePlay(player, 'shuffle', null, null) + ':' + _cb.youActed; }
            return o; })()`);
        same(r.came, 'shuffle', 'the SHUFFLE card came'); same(r.none, 0, 'an empty deck draws nothing'); same(r.card, 'true:0:FREE', 'ready, free');
        ok(/SHUFFLE/.test(r.tellS || ''), 'its tell: ' + r.tellS); same(r.tellG, '{"text":"THUNDERHEAD HAS ITS ORDER","ok":"no"}', 'FOCUS over the Mage with none in the hand: refused'); same(r.tellG2, '{"text":"FOCUS → THUNDERHEAD","ok":"now"}', 'FOCUS over the Mage'); ok(/NEEDS 1 ENERGY/.test(r.tellF) && /"no"/.test(r.tellF), 'FOCUS over the Brawler with no energy (a Mage\'s class card: 0 + 1 on another class, 2026-12-06): ' + r.tellF);
        same(r.play, true, 'SHUFFLE played'); same(r.held, '0:undefined:undefined:0', 'at once: nothing held, out of the hand'); same(r.opt, 'true:false', 'the cube\'s option spent, no follower\'s action'); ok(/^false:.*OPTION IS SPENT/.test(r.again), 'a second in the round refused: ' + r.again); same(r.back, '0:0:2:0:', 'the cards back in the deck (no energy is in it since 2026-12-20: the chips are never drawn, the energy paid is gone), nothing used, the hand empty');   /* (that it is no follower's action: r.opt, above) */ ok(/SHUFFLE/.test(r.say), 'said: ' + r.say);
        same(r.next, '1:2', 'next round: a card dealt from them, the deck\'s top (one deck, the draw the Instinct level: 2026-12-19; it was one of each)');
        same(r.stays, '2:shuffle:0:0', 'not played: the deck stays empty, the one SHUFFLE card stays');
        same(r.rallied, true, 'COVER played'); same(r.energyOut, 'cover', 'the energy run out, tactic cards left in the deck: no SHUFFLE'); same(r.tacticsOut, 'cover', 'the tactic cards run out, energy left in the deck: no SHUFFLE (it was: either kind run out)'); same(r.emptyHeld, 'cover,shuffle', 'the deck empty with a tactic card held: SHUFFLE comes (2026-12-20; it was: only with none held)'); same(r.lastSpent, 'shuffle', 'that card played: SHUFFLE stays');
        same(r.takenBack, 'cover,shuffle', 'that card taken back: SHUFFLE stays, the deck still empty'); same(r.byNobody, 'true:true::2', 'played by no follower (cardBattleShuffle): the cube\'s option, the deck back'); same(r.fromYou, 'true:true', 'dragged from your own hand: played, nobody\'s');
    });
    run(`globalThis.__SRC = ${JSON.stringify({ save: rd('js/facilitysave.js'), cards: rd('js/cards.js') })};`);
    check('the round opens on you (INSTINCT-BATTLES.md §2.4 rule 13a): with the deck, YOU is in the band and the pop-up opens on your column with the hand, each tactic card read by the follower who can play it; a card from there goes onto one of yours; off, as before', () => {
        const r = J(`(function(){ const o = {}; { const { f } = __en(3); o.off = _cbYouIn() + ':' + (_cb.popPick === player); }
            const { f, a } = __deck(3), g = followers[1]; for (const u of followers) __nextTo(u, a); o.on = _cbYouIn() + ':' + (_cb.popPick === player);
            _cb.tc.hand = ['heavy_blow', 'focus', 'overcharge', 'perfect_block']; __enSet(f, ['fire', 'fire']); __enSet(g, []); _cb.en.hand = ["none"];   /* (ENERGY FROM INSTINCT, 2026-12-20: one energy in the bank, the hand's one energy card as written for) */   /* (one energy card in the hand, as this check was written for: since one deck, 2026-12-19, the opening hand holds 2 or more) */   /* (PERFECT BLOCK in BLOCK's place: no BLOCK card in the hand since 2026-12-11) */
            const h = _cbEnHandHTML(player), chip = id => ((h.match(new RegExp('class="cb-card cb-tc ([a-z ]+)"[^>]*data-id="' + id + '"[^>]*>(?:(?!</div>).)*<small>([^<]*)</small>')) || []).slice(1, 3).join(':') || 'none');
            o.you = chip('heavy_blow') + '/' + chip('focus') + '/' + chip('overcharge') + '/' + chip('perfect_block') + '/' + /data-kind="block"[^>]*data-id="block"|data-id="block"/.test(h); o.energy = /cb-enh/.test(h) && /IN THE DECK/.test(h);
            o.tellMage = (cardBattlePreview(player, 'chance', 'focus', g) || {}).text; o.tellBrawler = (cardBattlePreview(player, 'chance', 'focus', f) || {}).text;
            o.play = cardBattlePlay(g, 'chance', 'focus', null); o.hand = cardBattleDeckState().hand.join(); o.order = _cb.orders.length + ':' + g._cbFocus + ':' + _cb.acted.has(g); cardBattlePlay(f, 'basic', null, a);   /* (the Mage has had its one thing: the Brawler strikes) */
            cardBattleEndTurn(); __playOut(); __toPick(); o.round2 = _cb.round + ':' + (_cb.popPick === player); return o; })()`);
        same(r.off, 'false:false', 'off: no YOU in the band, the pop-up on the first follower'); same(r.on, 'true:true', 'on: YOU in the band, the round opens on you');
        same(r.you, "ready:FREE/ready:FREE/ready:FREE/ready:2 ENERGY · 1 FROM BANK/false", "your column's chips, each read by the follower who can play it cheapest (2026-12-06): HEAVY BLOW the Brawler's, FOCUS and OVERCHARGE the Mage's, each free on its class; PERFECT BLOCK, a Technician's with none in this squad, 1 + 1, the hand's card first, then the Brawler's fire (HAND FIRST, THEN THE RIGHT EDGE, 2026-12-19); no BLOCK card (2026-12-11)"); same(r.energy, true, 'the energy hand in your column');
        same(r.tellMage, 'FOCUS → THUNDERHEAD', 'over the Mage'); same(r.tellBrawler, 'FOCUS → QUILLSTONE', 'over the Brawler: a Mage\'s class card, 0 + 1, paid by its fire (2026-12-06)');
        same(r.play, true, 'the Mage plays it'); same(r.hand, 'heavy_blow,overcharge,perfect_block', 'out of the hand'); same(r.order, '0:2:true', 'placed at once: FOCUS on it, no order; an ACTION card, so it is the Mage\'s one thing this round (CARD TYPES, INSTINCT-BATTLES.md §9.23; was: its action point its own, step 5)');
        same(r.round2, '2:true', 'round 2 opens on you again');
    });
    check('THE NEXT ONE AND RESET (the owner, 2026-12-06: "when you\'ve selected a move for a creature, it should automatically go to the next creature who\'s waiting for an order"; "a reset button above each follower\'s roster card, allowing you to redo what they do, and their move gets put last in the queue of all the moves of the turn, in which it should always be whichever gets ordered first gets performed first"): an order given to the one shown moves the pop-up to the next with no order (round to the top), then to one with a point still its own, else it stays; a tactic card\'s own order counts, a card without one does not, an order given to another leaves it; RESET takes back all of a follower\'s, the newest first, shows it, and its next order is the queue\'s last; the orders play in the order given', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1], h = followers[2], q = () => cardBattleOrders().map(x => followers.indexOf(x.f)).join(' ');
            for (const u of followers) { __nextTo(u, a); u._cbExtra = 0; u._cbSpeedPt = false; __enSet(u, [u.element, u.element, u.element, u.element, u.element]); }
            const sync = () => { if (typeof _cbEls !== 'undefined' && _cbEls) _cbEls.popF = _cb.popPick; }, sh = () => _cb.popPick === player ? 'Y' : followers.indexOf(_cb.popPick);
            _cb.popPick = g; sync(); o.a = [sh()]; cardBattlePlay(g, 'basic', null, a); sync(); o.a.push(sh()); cardBattlePlay(h, 'basic', null, a); sync(); o.a.push(sh()); cardBattlePlay(f, 'basic', null, a); sync(); o.a.push(sh()); o.a = o.a.join(' '); o.q1 = q();
            const eg = cardBattleEnergyOf(g).length, gp = ((_cb.orders.find(x => x.f === g) || {}).paid || {}).hand || [], hand = _cb.en.hand.concat(gp).sort().join();   /* (HAND FIRST, 2026-12-19: what its order paid from the hand comes back to it) */
            o.reset = cardBattleResetUnit(g); sync(); o.r1 = [sh(), q(), _cb.acted.has(g), _cbHasBack(g), _cb.en.hand.slice().sort().join() === hand].join('|'); o.say = _cb.say && _cb.say.text;
            cardBattlePlay(g, 'basic', null, a); o.q2 = q(); o.nobody = cardBattleResetUnit(null) + ':' + cardBattleResetUnit(player);
            _cb.playing = true; o.whilePlaying = cardBattleResetUnit(h); _cb.playing = false;
            o.dbg = JSON.stringify({ orders: cardBattleOrders().map(x => [followers.indexOf(x.f), x.kind, x.inReach]), pos: followers.map(u => _cbSq(u).map(v => +v.toFixed(2))), a: _cbSq(a).map(v => +v.toFixed(2)) }); const ch0 = CARD_BATTLE.chances.primary, pc0 = Object.assign({}, ELEMENT_PROC_CHANCE); CARD_BATTLE.chances.primary = 0; for (const k in ELEMENT_PROC_CHANCE) ELEMENT_PROC_CHANCE[k] = 0; cardBattleEndTurn(); o.seq = __playOut().join(' '); CARD_BATTLE.chances.primary = ch0; Object.assign(ELEMENT_PROC_CHANCE, pc0); o.dbg += ' LOG ' + _cb.log.slice(-8).map(L => L.text).join(' | '); __toPick();   /* (no primary's own status rolled: a 15% knock off its hex left the next one out of reach, 2026-12-12, on THE BATTLE STAGE's field where nothing stops a push; nor an element's own roll, 2026-12-18: the Core basic hit's 30% BASH! knockback, js/elements.js ELEMENT_PROC_CHANCE, did the same) */
            for (const u of followers) { __nextTo(u, a); u._cbExtra = 0; u._cbSpeedPt = false; __enSet(u, [u.element, u.element, u.element, u.element, u.element]); } _cb.tc.hand = ['heavy_blow', 'double_time', 'block']; const tc0 = _cb.tc.hand.slice().sort().join();
            _cb.popPick = f; sync(); o.b = [];
            o.hb = cardBattlePlay(f, 'chance', 'heavy_blow', a); sync(); o.b.push(sh());   /* (its own order: onward) */
            o.dt = cardBattlePlay(g, 'chance', 'double_time', null); sync(); o.b.push(sh());   /* (no order: it stays) */
            cardBattlePlay(g, 'basic', null, a); sync(); o.b.push(sh());   /* (a point still its own, but h has no order yet: h) */
            cardBattlePlay(h, 'basic', null, a); sync(); o.b.push(sh());   /* (none without an order: the one with a point, g) */
            _cb.popPick = h; sync(); cardBattlePlay(g, 'basic', null, a); sync(); o.b.push(sh());   /* (an order to another: the one shown stays) */
            o.b = o.b.join(' '); o.q3 = q();
            o.rf = cardBattleResetUnit(f); o.af = [q(), cardBattleTcPlaced(f).length, _cb.acted.has(f), _cb.tc.hand.indexOf('heavy_blow') >= 0].join('|');
            o.rg = cardBattleResetUnit(g); o.ag = [q(), cardBattleTcPlaced(g).length, _cb.acted.has(g), g._cbExtra || 0, g._cbFree2 || 0, _cb.tc.hand.slice().sort().join() === tc0].join('|');
            return o; })()`);
        same(r.a, '1 2 0 0', 'the one shown after each order: the next with no order, round to the top; the last, none left, stays');
        same(r.q1, '1 2 0', 'the queue as given');
        same(r.reset, true, 'RESET'); same(r.r1, '1|2 0|false|false|true', 'the first one reset: shown, its order out of the queue, its action point its own, nothing left to take back, the hand as it was before its order (what its order paid from the hand back: HAND FIRST, 2026-12-19)'); ok(/RESET/.test(r.say || ''), 'said: ' + r.say);
        same(r.q2, '2 0 1', 'ordered again: the queue\'s last'); same(r.nobody, 'false:false', 'nobody, or the cube: nothing'); same(r.whilePlaying, false, 'not while the orders play out');
        same(r.seq, '2 0 1', 'END TURN: played in the order given ' + r.dbg);
        same(r.hb, true, 'HEAVY BLOW on an enemy (its basic order with it)'); same(r.dt, true, 'DOUBLE TIME on the Mage');
        same(r.b, '1 1 2 1 2', 'a tactic card\'s order moves on, a card with none does not, a second point waits while another has no order, then is shown; an order to another leaves the one shown');
        same(r.q3, '0 1 2 1', 'the queue');
        same(r.rf, true, 'RESET the Brawler'); same(r.af, '1 2 1|0|false|true', 'HEAVY BLOW and its order taken back together, the card in the hand');
        same(r.rg, true, 'RESET the Mage'); same(r.ag, '2|0|false|0|0|true', 'both its orders and DOUBLE TIME taken back (the newest first), its points as before, the hand whole');
    });
    check('AN ORDER LOST TO A KNOCKBACK, SAID SO (2026-12-18: the Core basic hit\'s BASH! knocks the enemy a hex off before the next order\'s turn, js/elements.js): ordered in reach, its target still there but out of it, the order is lost with its energy back and the line says ITS TARGET MOVED OUT OF REACH; its target gone, ITS TARGET IS GONE as before', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3); __nextTo(f, a); f._cbExtra = 0; __enSet(f, [f.element, f.element, f.element, f.element, f.element]);
            o.can = _cbCanHit(f, a, 'basic', null); cardBattlePlay(f, 'basic', null, a); o.inReach = _cb.orders.length === 1 && !!_cb.orders[0].inReach;
            const s = _cbSq(f), used = new Set([..._cb.slots.values()].map(v => cardHexKey(v.x, v.y))), H = cardHexRoom().cells.filter(h => Math.hypot(h[0] - s[0], h[1] - s[1]) > 4 && !used.has(cardHexKey(h[0], h[1]))); const h = H[0]; a.x = a.targetX = h[0]; a.y = a.targetY = h[1]; _cb.slots.set(a, { x: h[0], y: h[1] });
            o.away = !_cbCanHit(f, a, 'basic', null); const says = []; const S0 = Object.getOwnPropertyDescriptor(_cb, 'say'); let sv = _cb.say; Object.defineProperty(_cb, 'say', { configurable: true, get(){ return sv; }, set(v){ sv = v; if (v && v.text) says.push(v.text); } });
            cardBattleEndTurn(); __playOut(); delete _cb.say; _cb.say = sv; o.said = says.filter(t => /TARGET/.test(t)).join('|'); o.hp = a.health === a.maxHealth; cardBattleReset(); return o; })()`);
        same(r.can, true, 'in reach when ordered'); same(r.inReach, true, 'the order is in reach'); same(r.away, true, 'the enemy moved out of it');
        ok(/ · ITS TARGET MOVED OUT OF REACH$/.test(r.said), 'the line: ' + r.said); same(r.hp, true, 'no hit landed');
        ok(/ITS TARGET MOVED OUT OF REACH/.test(rd('js/cardbattle.js')) && /ITS TARGET IS GONE/.test(rd('js/cardbattle.js')), 'both lines in the code');
    });
    check('js/decks.js: the run owns the starting tactic cards; a first deck is built from what it owns; a deck takes no more than is owned nor more than its size, keeps at least one deck, names its shortfall, and a battle takes only what is owned; the save keeps the decks and the tactic cards, an old or odd record is read past, NEW GAME begins again', () => {
        const r = J(`(function(){ const o = {}; deckReset(); energyReset(); energyAdd('fire', 2); o.fresh = tacticOwned('heavy_blow') + ':' + starterPending() + ':' + deckList().length; deckSaveApply(null);   /* (the old starter's twelve, as a game saved before the three starters: the rest is of the decks themselves) */ o.start = tacticOwned('block') + ':' + tacticOwned('heavy_blow') + ':' + tacticOwned('nothing') + ':' + deckList().length + ':' + starterPicked();
            o.ensure = deckEnsure() + ':' + deckList().length + ':' + deckActive().name + ':' + deckCount(deckActive()) + ':' + deckBattleCards().energy.join() + ':' + deckBattleCards().tactics.length;
            const i = deckNew('TEST'); o.i = i; tacticAdd('rally', 2); const tries = []; for (let k = 0; k < 4; k++) tries.push(deckAdd(i, 'tactic:rally')); o.blocks = tries.join() + '/' + deckWhyNot(i, 'tactic:rally');   /* (RALLY in BLOCK's place: no BLOCK card owned since 2026-12-11) */ o.ice = deckAdd(i, 'energy:ice') + '/' + deckWhyNot(i, 'energy:ice'); o.fire = deckAdd(i, 'energy:fire') + ',' + deckAdd(i, 'energy:fire') + ',' + deckAdd(i, 'energy:fire');
            tacticAdd('rally', 40); let n = 0; while (deckAdd(i, 'tactic:rally')) n++; o.full = n + ':' + deckCount(deckAt(i)) + ':' + deckWhyNot(i, 'tactic:rally') + ':' + deckWhyNot(i, 'bogus');
            o.remove = deckRemove(i, 'energy:fire') + ':' + deckHas(deckAt(i), 'energy:fire') + ':' + deckRemove(i, 'energy:ice'); o.use = deckUse(i) + ':' + deckActive().name + ':' + deckUse(9); o.del = deckDelete(0) + ':' + deckList().length + ':' + deckActive().name + ':' + deckDelete(0) + ':' + deckList().length;
            energyReset(); o.short = deckShort(deckActive()).join() + ':' + deckBattleCards().energy.length + ':' + deckBattleCards().tactics.length;
            const saved = deckSaveCollect(), sig = deckSig(); deckReset(); o.reset = deckList().length + ':' + tacticOwned('rally'); deckSaveApply(saved); o.round = deckSig() === sig; deckSaveApply(undefined); o.old = deckList().length + ':' + tacticOwned('rally');
            deckSaveApply({ v: 1, decks: [{ name: 'X', cards: { 'energy:fire': 99, 'bogus': 2, 'tactic:rally': -1 } }, 7, { name: '', cards: null }], use: 7, tactics: { rally: 2.7, nothing: 5 } }); o.odd = deckList().length + ':' + JSON.stringify(deckAt(0).cards) + ':' + deckAt(1).name + ':' + deckInUseIndex() + ':' + tacticOwned('rally') + ':' + tacticOwned('nothing');
            o.wired = /deckSaveCollect/.test(__SRC.save) && /deckSaveApply\\(d\\.decks\\)/.test(__SRC.save) && /deckReset/.test(__SRC.cards); return o; })()`);
        same(r.fresh, '0:true:0', 'A NEW GAME (2026-12-19): no tactic card and no deck till a starter deck is picked'); same(r.start, '0:1:0:0:old', 'the old starter (a game saved before the three): no BLOCK (BLOCK ×3 till 2026-12-11), one HEAVY BLOW, nothing else, no deck'); same(r.ensure, 'true:1:DECK 1:14:fire,fire:12', 'the first deck: 12 tactic cards (REDRAW cut, 2026-12-06; WARP FIELD in, 2026-12-07; the three BLOCKs out, 2026-12-11) and the two fire cards');
        same(r.i, 1, 'a second deck'); same(r.blocks, 'true,true,true,false/EVERY ONE YOU OWN IS IN IT', 'no more RALLYs than owned'); same(r.ice, 'false/YOU OWN NONE', 'none owned'); same(r.fire, 'true,true,false', 'the two fire cards');
        same(r.full, '25:30:THE DECK IS FULL · 30 CARDS:NO SUCH CARD', 'full at 30'); same(r.remove, 'true:1:false', 'one fire card out'); same(r.use, 'true:TEST:false', 'in use'); same(r.del, 'true:1:TEST:false:1', 'the first deleted, the last kept');
        same(r.short, 'energy:fire:0:28', 'the stock spent: the deck says so, the battle takes what is owned'); same(r.reset, '0:0', 'NEW GAME: no deck, no tactic card (the starter\'s pick is owed)'); same(r.round, true, 'saved and read back the same'); same(r.old, '0:1', 'an old save: the start');
        same(r.odd, '2:{"energy:fire":30}:DECK 2:1:2:0', 'an odd record read past'); same(r.wired, true, 'saved with the run, reset at NEW GAME');
    });
    check('THE THREE CARDS CUT (the owner, 2026-12-06, docs/TACTIC-VETTING.md: REDRAW, DRENCH, BACKWASH "Cut"): gone from the cards, the start, the packs, the shop and the DECKS builder; a save that still holds them has them taken out of the stock and its decks and paid back in shards at their sale value (the SELL tab\'s price), once, with a line saying so; an odd count is read past', () => {
        const r = J(`(function(){ const o = {}; const cut = ['redraw', 'drench', 'backwash'];
            o.gone = cut.map(id => !CARD_CHANCE[id] + ':' + !tacticIs(id) + ':' + (tacticIds().indexOf(id) < 0) + ':' + !(id in TACTIC_START) + ':' + (shopSinglesKeys().indexOf('tactic:' + id) < 0) + ':' + !EQUIP_PACKS.some(P => equipPackDeals(P).some(c => c.id === 'tactic:' + id)) + ':' + !shopCard('tactic:' + id) + ':' + !!shopBuyWhyNot('tactic:' + id) + ':' + !!shopSellWhyNot('tactic:' + id)).join(' ');
            o.n = tacticIds().length + ':' + Object.keys(CARD_CHANCE).length + ':' + Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].tc).length;
            o.code = [typeof _cbTcRedraw, CARD_CHANCE.quick_step.step, Object.values(CARD_CHANCE).some(C => C.redraw || C.backwash), typeof CARD_ICON_BORROW.drench, typeof CARD_ICON_BORROW.backwash].join();
            if (typeof marketReset === 'function') marketReset(); const each = id => Math.round(EQUIP_MARKET.values[TACTIC_CUT[id]] * EQUIP_MARKET.sell); o.price = cut.map(id => shopSellPrice('tactic:' + id) === each(id) && each(id) > 0).join();
            const old = { v: 1, tactics: { rally: 3, heavy_blow: 1, redraw: 2, drench: 1, backwash: 1 }, decks: [{ name: 'OLD', cards: { 'tactic:redraw': 2, 'tactic:backwash': 1, 'tactic:rally': 2, 'energy:fire': 1 } }], use: 0 };   /* (RALLY in BLOCK's place: BLOCK is cut too since 2026-12-11, tests/ownblock.js) */
            deckSaveApply(old); o.loaded = cut.map(tacticOwned).join() + ':' + JSON.stringify(deckAt(0).cards) + ':' + JSON.stringify(deckCutOwed);
            const s0 = shardCount; floatingTexts.length = 0; o.paid = deckCutRefund(); o.want = 2 * each('redraw') + each('drench') + each('backwash'); o.got = shardCount - s0; o.line = (floatingTexts.find(t => /PAID BACK/.test(t.text)) || {}).text || '';
            o.again = deckCutRefund() + ':' + (shardCount - s0); const saved = deckSaveCollect(); o.clean = !cut.some(id => id in saved.tactics) + ':' + !JSON.stringify(saved.decks).match(/redraw|drench|backwash/); deckSaveApply(saved); o.reload = deckCutRefund();
            deckSaveApply({ v: 1, tactics: { redraw: 'x', drench: -3, backwash: NaN } }); o.odd = JSON.stringify(deckCutOwed) + ':' + deckCutRefund();
            deckSaveApply({ v: 1, tactics: { redraw: 1e9 } }); o.most = deckCutOwed.redraw; deckReset();
            o.wired = /itemRetiredSweep\\(\\);[^\\n]*\\n\\s*if \\(typeof deckCutRefund === "function"\\) deckCutRefund\\(\\);/.test(__SRC.save); return o; })()`);
        same(r.gone, Array(3).fill('true:true:true:true:true:true:true:true:true').join(' '), 'each gone: no card, not owned, not listed, not in the start, not a single, not in a pack, no face, neither bought nor sold');
        same(r.n, '188:188:166', 'the 188 tactic cards (the banned cave\'s three and the thirteen of 2027-01-02 in; ENERGY AT A PRICE\'s four in, 2026-12-29; SMOKE BOMB in, 2026-12-29; NEWPEAK\'s five in, 2026-12-29; METAL\'s nine in, 2026-12-28; CONDUIT out, 2026-12-28; the company plan\'s eight in, 2026-12-28; ROCK\'s eight in, 2026-12-27; GROUND\'s seven in, 2026-12-27; PERMAFROST, SNOWBALL, FLASH FREEZE and LONG WINTER in, 2026-12-27; COLD STORAGE, SECOND SPRING and PERENNIAL in, 2026-12-27; LOST AND FOUND and DEJA VU in, 2026-12-27; PUSHBACK and NEST EGG in, 2026-12-27; DOUBLE EIGHT\'s eight budget cards, 2026-12-26; COLD CASE and DEEP FREEZE in, 2026-12-26; LIVE FEED and CHAIN REACTION in, AFFINITY out, 2026-12-26; JAB, HUNKER and STEADY, the starter pack\'s, 2026-12-26; SPRING TIDE and HIGH WATER in, 2026-12-26; EXPIRATION DATE and BAD BATCH in, 2026-12-26; FEED THE FIRE and NOTHING LEFT TO LOSE in, ADRENALINE out, 2026-12-26; TEMPER the dice card, 2026-12-24; the pros/cons set\'s 19, 2026-12-22; 81 before) a run can own (DEAD MAN\'S SWITCH a trick card, 2026-12-20; the casino\'s four banned ones, 2026-12-19; REFRESH, 2026-12-13), BLOCK no longer among them (2026-12-11; the Dec 9-10 set\'s ten more, 2026-12-11; 31 until the cut, 28 after it; the next set\'s 30 since, 2026-12-06; the seven RESONANCE cards and the two TEAM cards since 2026-12-07; BACKLASH since 2026-12-11); 62 of the deck alone (REFRESH; 16 of step 5, 30 of the next set, 7 RESONANCE, BACKLASH and the Dec 9-10 set\'s seven tactic cards)'); same(r.code, 'undefined,,false,undefined,undefined', 'no code of their own left');
        same(r.price, 'true,true,true', 'their sale value: the SELL tab\'s price, by the rarity each had'); same(r.loaded, '0,0,0:{"tactic:rally":2,"energy:fire":1}:{"redraw":2,"drench":1,"backwash":1}', 'taken out of the stock and the deck, the copies owed');
        same(r.paid, r.want, 'paid back: ' + r.paid); same(r.got, r.want, 'the shards'); ok(/REDRAW ×2/.test(r.line) && /DRENCH/.test(r.line) && /BACKWASH/.test(r.line) && r.line.indexOf('+◆' + r.want) >= 0, 'the line: ' + r.line);
        same(r.again, '0:' + r.want, 'once'); same(r.clean, 'true:true', 'the next save holds none'); same(r.reload, 0, 'read back: nothing owed'); same(r.odd, 'null:0', 'an odd count read past'); same(r.most, 999, 'a huge count held to 999'); same(r.wired, true, 'paid after the save\'s shards are back (js/facilitysave.js)');
    });
    run(`globalThis.__LATER = ['ground_wire', 'heat_sink', 'detour', 'breaker_box', 'full_throttle', 'grudge_match', 'double_shift', 'calibrate', 'cryostasis', 'double_tap', 'high_dose', 'reorder', 'time_release', 'snooze_button', 'brownout', 'plasma_drive', 'running_tab', 'smoke_bomb', 'pass_it_on', 'double_dose', 'bitter_end', 'head_rush', 'cold_sweat', 'hammered_in', 'layered_steel', 'battering_ram', 'shrapnel', 'precision_cut', 'blood_thinner', 'iron_supplement', 'hand_me_down', 'firewall', 'heat_seeker', 'cauterize', 'blindside', 'hazmat', 'breakwater', 'cold_pack', 'heavy_petal', 'heavy_load', 'dump_truck', 'hurl', 'wrecking_ball', 'rock_bottom', 'landslide', 'gabion', 'pay_dirt', 'dirty_work', 'gold_rush', 'cave_in', 'upheaval', 'tremor_step', 'refresh', 'second_spring', 'perennial', 'cold_storage', 'permafrost', 'snowball', 'flash_freeze', 'long_winter', 'temper', 'feed_the_fire', 'nothing_left_to_lose', 'expiration_date', 'bad_batch', 'spring_tide', 'high_water', 'live_feed', 'chain_reaction', 'cold_case', 'deep_freeze', 'pushback', 'nest_egg', 'lost_and_found', 'deja_vu', 'jab', 'hunker', 'steady', 'poke', 'shove', 'lucky_swing', 'bulk_buy', 'snack', 'huddle', 'spare_change', 'rain_check'];   /* (the last eleven: DOUBLE EIGHT's, 2026-12-26, tests/startercards.js) */   /* (the last three: THE STARTER PACK's, 2026-12-26, tests/startercards.js) */   /* (the last two: 'Build water.', 2026-12-26, tests/recycle.js; the two before: 'build Toxic', 2026-12-26, tests/dump.js; the two before them: 'build Fire', 2026-12-26, tests/burn.js) */   /* TEMPER the dice card, 2026-12-24 */ globalThis.__PROSCONS = ['overdraft','pace_trade','shoulder_to_shoulder','dead_reckoning','short_fuse','open_stance','planted_feet','early_bloom','miswire','reap_the_rot','ash_ledger','field_rig','sightline','catchwire','late_bloom','hair_trigger','res_crosscurrent','res_thin_air','res_open_circuit'];   /* (the pros/cons set, 2026-12-22: its own checks below) */   /* (cards asked for one at a time since: REFRESH, 2026-12-13) */ globalThis.__SET3 = ['backlash', 'raw_power', 'honed_edge', 'amped', 'handoff', 'on_a_roll']; globalThis.__SET2 = ['charge', 'breakthrough', 'inferno_lash', 'flashpoint', 'kindle', 'attune', 'static_field', 'capacitor', 'discharge', 'mark', 'finish', 'pierce', 'stalk', 'shatter_tc', 'swap', 'smoke_step', 'bait', 'void_pull', 'phase_swap_tc', 'shield_wall', 'intercept', 'quake', 'brace', 'bastion', 'mend', 'cleanse', 'restore', 'stand_firm', 'bloom_burst'];`);
    group('TACTIC CARDS AND PACKS, STEP 5 (docs/INSTINCT-BATTLES.md §2.4 rule 15, §2.6b, §9 step 5; the owner, 2026-12-04: "Step 5"; DEALT-CARDS.md §6.4.69: "Cards are free to place", "At once", "Discarded")');
    run(`globalThis.__tc = (hand) => { const r = __deck(3); const f = followers[0], g = followers[1], h = followers[2], a = r.a; for (const u of followers) __nextTo(u, a); _cb.tc.hand = hand.slice(); _cb.tc.pool = []; _cb.en.hand = []; __enSet(f, ['fire', 'fire', 'fire']); __enSet(g, ['electric', 'electric', 'electric']); __enSet(h, ['core', 'core', 'core']); return { f, g, h, a }; };
        globalThis.__foe2 = (a) => { const b = __walker(a.x + 1, a.y); b.health = b.maxHealth = 1e6; b.canAct = false; _cb.foes.push(b); _cb.slots.set(b, { x: b.x, y: b.y }); __nextTo(b, a); return b; };
        globalThis.__toAct = (f) => { for (let i = 0; i < 600 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'act' && _cb.turn.f === f && !_cb.turn.walk); i++) __live(1); return !!(_cb.turn && _cb.turn.who === 'act' && _cb.turn.f === f); };`);
    check('the cards: step 5\'s, each of the deck alone (never the old deal), with its element, cost, own-element ask and rarity by cost; every tactic card is one a run can own (28 with BLOCK since DRENCH, BACKWASH and REDRAW were cut, 2026-12-06; BLOCK no card since 2026-12-11); a card as a slab, a class card\'s saying its cost for its class and for any other', () => {
        const r = J(`(function(){ const o = {}; const ids = Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].tc && !CARD_CHANCE[id].res && !CARD_CHANCE[id].banned && __SET2.indexOf(id) < 0 && __SET3.indexOf(id) < 0 && __LATER.indexOf(id) < 0 && __PROSCONS.indexOf(id) < 0); o.n = ids.length; o.ids = ids.join();
            o.old = ['brawler', 'sniper', 'camper'].map(r => { const f = { evolved: null, role: r }; return _cbChanceIds(f).some(id => CARD_CHANCE[id].tc); }).join();
            o.costs = ids.map(id => id + '=' + tacticCost(id) + (tacticNeedsOwn(id) ? '!' + tacticNeedsOwn(id) : '') + ':' + tacticElement(id) + ':' + tacticRarity(id)).join(' ');
            o.oldRar = ['block', 'focus', 'guard_break', 'heavy_blow', 'overcharge'].map(tacticRarity).join(); o.all = tacticIds().length + ':' + tacticIds().every(tacticIs) + ':' + tacticIs('shuffle') + ':' + tacticIs('nothing');
            const c = tacticCardOf('seep'), c2 = tacticCardOf('double_time'); o.slab = [c.id, c.kind, c.name, c.rarity, c.el, c.text].join('|'); o.slab2 = [c2.rarity, c2.el, /FOR MAGES/.test(c2.text), /COST 3 \\(1 ELECTRIC\\)/.test(c2.text)].join(); o.shuffle = tacticCardOf('shuffle'); const c3 = tacticCardOf('heavy_blow'); o.slab3 = c3.text + '|' + c3.classCard + '|' + c3.rarity + '|' + equipKindLabel(c3) + '|' + tacticCardOf('riptide').classCard;
            o.el = ['seep', 'double_time', 'heavy_blow', 'cover'].map(id => id + ':' + tacticElement(id)).join(); return o; })()`);
        same(r.n, 15, 'fifteen (the seventeen and ELEMENTAL BLOCK, 2026-12-05; DRENCH and BACKWASH cut, 2026-12-06, ADRENALINE 2026-12-26)'); same(r.ids, 'crushing_tide,seep,fester,linger,contagion,corrode,virulence,noxious_cloud,splash,undertow,wash_away,riptide,elem_block,tidal_surge,double_time', 'which');
        same(r.old, 'false,false,false', 'none in the old deal'); same(r.oldRar, 'unrefined,unrefined,unrefined,refined,precision', 'the class cards and BLOCK by their listed cost');
        same(r.costs, 'crushing_tide=3!water:water:precision seep=1:toxic:unrefined fester=1:toxic:unrefined linger=1:toxic:unrefined contagion=2:toxic:refined corrode=2:toxic:refined virulence=2!toxic:toxic:refined noxious_cloud=2!toxic:toxic:refined splash=1:water:unrefined undertow=1:water:unrefined wash_away=1:water:unrefined riptide=2:water:refined elem_block=2:core:refined tidal_surge=2!water:water:refined double_time=3!electric:electric:prototype', 'the table');
        same(r.all, '188:true:false:false', 'one hundred and eighty-eight cards (the banned cave\'s three and the thirteen of 2027-01-02 in; ENERGY AT A PRICE\'s four in, 2026-12-29; SMOKE BOMB in, 2026-12-29; NEWPEAK\'s five in, 2026-12-29; CONDUIT out, 2026-12-28; the company plan\'s eight in, 2026-12-28; ROCK\'s eight in, 2026-12-27; GROUND\'s seven in, 2026-12-27; PERMAFROST, SNOWBALL, FLASH FREEZE and LONG WINTER in, 2026-12-27; COLD STORAGE, SECOND SPRING and PERENNIAL in, 2026-12-27; LOST AND FOUND and DEJA VU in, 2026-12-27; PUSHBACK and NEST EGG in, 2026-12-27; DOUBLE EIGHT\'s eight budget cards, 2026-12-26; COLD CASE and DEEP FREEZE in, 2026-12-26; LIVE FEED and CHAIN REACTION in, AFFINITY out, 2026-12-26; JAB, HUNKER and STEADY, the starter pack\'s, 2026-12-26; SPRING TIDE and HIGH WATER in, 2026-12-26; EXPIRATION DATE and BAD BATCH in, 2026-12-26; FEED THE FIRE and NOTHING LEFT TO LOSE in, ADRENALINE out, 2026-12-26; the pros/cons set\'s 19, 2026-12-22; eighty-one before) (DEAD MAN\'S SWITCH a trick card, 2026-12-20; the casino\'s four banned ones, 2026-12-19; REFRESH, 2026-12-13; the Dec 9-10 set\'s ten more, 2026-12-11; sixty-seven before) a run can own (thirty-one until the cut, twenty-eight after it, thirty more of the next set, 2026-12-06, seven RESONANCE cards and two TEAM cards, 2026-12-07, BACKLASH and BLOCK no longer a card, 2026-12-11); SHUFFLE is nobody\'s');
        same(r.slab3, "FREE FOR BRAWLERS · ANY OTHER CLASS 3 ENERGY · This attack: +50% damage, all physical. PUSH each enemy hit 1 hex.|true|refined|TACTIC · BRAWLER CLASS · ANY FOLLOWER|false", "a class card's slab (2026-12-06); RIPTIDE keeps its class rule"); same(r.slab, "tactic:seep|tactic|SEEP|unrefined|toxic|ANY FOLLOWER · COST 1 · This attack: each enemy hit is POISONED 2 turns. DUMP 1 card of their deck.", 'a slab (the card face\'s words, build 2026-11-17iu)'); same(r.slab2, 'prototype,electric,true,true', "DOUBLE TIME's slab"); same(r.shuffle, null, 'no slab for SHUFFLE');
        same(r.el, 'seep:toxic,double_time:electric,heavy_blow:fire,cover:core', 'elements: the new cards their own, the twelve their archetype\'s');
    });
    check('(THE OLD RULE, CARD_BATTLE.typed off: one twist, the last placed; any number of cards a turn) free of the action point, at once: FOCUS placed on the Mage leaves its action point, which an attack then spends; an attack card is held as the twist on its next basic hit (the preview says so), on its basic hit alone, spent by it; dropped on an enemy with the action point free, the basic order comes with it; a twist not struck with is gone with the round; SEEP poisons on the hit, FESTER\'s half again only on a status', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['focus', 'seep', 'fester', 'heavy_blow', 'block']); CARD_BATTLE.typed = false;
            o.focus = cardBattlePlay(g, 'chance', 'focus', null) + ':' + g._cbFocus + ':' + _cb.acted.has(g) + ':' + cardBattleCards(g).find(c => c.kind === 'basic').ready; o.then = cardBattlePlay(g, 'basic', null, a) + ':' + _cb.acted.has(g) + ':' + _cb.orders.length;
            o.tell0 = JSON.stringify(cardBattlePreview(f, 'chance', 'seep', a)); o.seep = cardBattlePlay(f, 'chance', 'seep', a) + ':' + (f._cbMod === CARD_CHANCE.seep) + ':' + f._cbModHold + ':' + _cb.orders.filter(x => x.f === f).map(x => x.kind).join() + ':' + cardBattleEnergyOf(f).length;
            o.tell1 = JSON.stringify(cardBattlePreview(f, 'chance', 'heavy_blow', a)); o.outside = cardBattleMod(f, a); o.hb = cardBattlePlay(f, 'chance', 'heavy_blow', null) + ':' + (f._cbMod === CARD_CHANCE.heavy_blow) + ':' + _cb.orders.filter(x => x.f === f).length;   // (a second attack card: the twist is the last placed; the order stays one)
            o.handFree = cardBattleCards(h).filter(c => c.hand && c.kind === 'chance').map(c => c.id + (c.ready ? '+' : '-')).join() + '/' + cardBattleCards(h).find(c => c.kind === 'block').ready;
            o.fester = cardBattlePlay(h, 'chance', 'fester', a) + ':' + (h._cbMod === CARD_CHANCE.fester) + ':' + _cb.orders.filter(x => x.f === h).length;
            cardBattleEndTurn(); o.act = __toAct(g) + ':' + (cardBattleMod(g, a) === null) + ':' + (cardBattleMod(f, a) === null); const hp0 = a.health; __toAct(f); o.inAct = (cardBattleMod(f, a) === CARD_CHANCE.heavy_blow || (f._cbMod === null && !f._cbModHold)) + ':' + _cb.turn.chance + ':' + !!_cb.turn.held;   /* (the Brawler's hit may land on the act's first frame: then it is spent already) */
            { const T0 = _cb.turn; _cbTcWash(a); _cb.turn = { who: 'act', f: h, kind: 'basic' }; h._cbMod = CARD_CHANCE.fester; h._cbModHold = true; o.festerNo = JSON.stringify(cardBattleMod(h, a)).replace(/,"(fx|tgt|shape|face)":"[^"]*"/g, ''); a.soaked = 60; o.festerYes = (cardBattleMod(h, a) === CARD_CHANCE.fester); a.soaked = 0; _cb.turn = T0; } __toAct(h);
            __playOut(); o.spent = (f._cbMod === null) + ':' + !f._cbModHold + ':' + (h._cbMod === null) + ':' + (hp0 - a.health > 0) + ':' + (a.toxicWeakened > 0);
            { const { f, a } = __tc(['seep']); CARD_BATTLE.typed = false; cardBattlePlay(f, 'basic', null, a); o.seep2 = cardBattlePlay(f, 'chance', 'seep', a) + ':' + _cb.orders.length + ':' + f._cbModHold; cardBattleEndTurn(); __playOut(); __toPick(); o.poison = (a.toxicWeakened > 0) + ':' + a.toxicWeakened + ':' + (a.toxicWeakenFactor === 0.6) + ':' + _cb.round + ':' + (f._cbMod === null); }
            { const { f, g, a } = __tc(['seep']); CARD_BATTLE.typed = false; cardBattlePlay(f, 'move', evoMoveIds(followerMoveDef(f))[0], a); o.lives = cardBattlePlay(f, 'chance', 'seep', a) + ':' + _cb.orders.length; cardBattlePlay(g, 'basic', null, a); cardBattleEndTurn(); __playOut(); __toPick(); o.past = _cb.round + ':' + (f._cbMod === CARD_CHANCE.seep) + ':' + f._cbModHold + ':' + (a.toxicWeakened > 0); }
            return o; })()`);
        same(r.focus, 'true:2:false:true', 'FOCUS at once, the action point its own'); same(r.then, 'true:true:1', 'then its attack, one order');
        same(r.tell0, '{"text":"HITS NOW","ok":"now"}', 'SEEP over the enemy with the action point free: its basic order would come'); same(r.seep, 'true:true:true:basic:2', 'SEEP held on it, its basic order given, 1 energy paid');
        same(r.tell1, '{"text":"HEAVY BLOW · ON ITS NEXT BASIC HIT","ok":"now"}', 'another attack card with the order given: held'); same(r.outside, null, 'no twist outside its basic hit'); same(r.hb, 'true:true:1', 'placed over SEEP, the one order kept');
        same(r.handFree, 'fester+/true', "the Technician's hand before it acts: FESTER ready, BLOCK ready"); same(r.fester, 'true:true:1', 'FESTER on the Technician with its order');
        same(r.act, 'true:true:true', "the Mage's turn: no twist on it, none on the Brawler's outside its own hit"); same(r.inAct, 'true:HEAVY BLOW:true', "the Brawler's basic hit carries it");
        same(r.festerNo, '{"name":"FESTER","tc":5,"el":"toxic","role":null,"cost":1,"attack":true,"mult":1,"cond":"status"}', 'FESTER on an enemy with no status: plain'); same(r.festerYes, true, 'with one: half again');
        same(r.spent, 'true:true:true:true:false', 'both twists spent by the hits; HEAVY BLOW landed; no poison (SEEP was replaced)');
        same(r.seep2, 'true:1:true', 'SEEP on a follower that has its order: held, no second order'); same(r.poison, 'true:120:true:2:true', 'the hit poisoned it (weakness ×0.6) for 2 turns of 60 frames... in frames after one status turn');
        same(r.lives, 'true:1', 'a Secondary ordered, SEEP placed: no order added'); same(r.past, '2:false:false:false', 'not struck with: the twist is gone with the round (the owner, 2026-12-05)');
    });
    check('the cards of their own effect and on one enemy (DRENCH and BACKWASH cut, 2026-12-06; their effects alone, so CARD_BATTLE.typed off: many cards on one follower in a turn): UNDERTOW pulls within 3 hexes; LINGER lengthens each status a turn; CONTAGION spreads poison to the neighbours of a poisoned enemy; NOXIOUS CLOUD poisons within 2 hexes (a toxic follower\'s); WASH AWAY cleans it and the allies beside it; VIRULENCE poisons every hit for 3 turns; CRUSHING TIDE hits every enemy; TIDAL SURGE a line; RIPTIDE pushes and soaks', () => {
        const r = J(`(function(){ const o = {}; const N = CARD_BATTLE.turnSec * 60;
            { const { f, g, h, a } = __tc(['undertow', 'linger', 'contagion', 'noxious_cloud', 'wash_away']); CARD_BATTLE.typed = false; const b = __foe2(a); __enSet(f, ['fire', 'fire', 'fire', 'fire', 'fire']);
              _cbTcStatus(a, 'soak', 3); o.soak = a.soaked;   /* (a soak of 3 turns for LINGER to lengthen: DRENCH gave it, until it was cut) */
              o.undertow = cardBattlePlay(f, 'chance', 'undertow', b) + ':' + ((_cb.pushQ || []).some(q => q.t === b && q.to && q.n === 2));
              o.linger = cardBattlePlay(f, 'chance', 'linger', a) + ':' + a.soaked + ':' + (_cb.say ? _cb.say.text : '');
              o.contNo = cardBattlePlay(f, 'chance', 'contagion', b) + ':' + (_cb.say ? _cb.say.text : ''); applyWeaken(a, N * 2, 0.6); o.cont = cardBattlePlay(f, 'chance', 'contagion', a) + ':' + (b.toxicWeakened > 0) + ':' + _cbHexDist(a, b);
              h.element = 'toxic'; __enSet(h, ['toxic', 'core']); a.toxicWeakened = 0; b.toxicWeakened = 0; o.cloudNo = cardBattlePlay(f, 'chance', 'noxious_cloud', null) + ':' + (_cb.say ? _cb.say.text : ''); o.cloud = cardBattlePlay(h, 'chance', 'noxious_cloud', null) + ':' + (a.toxicWeakened > 0) + ':' + (b.toxicWeakened > 0) + ':' + cardBattleEnergyOf(h).length;
              f.soaked = 100; f.burning = 50; const near = followers.find(u => u !== f && _cbHexDist(u, f) <= 1), far = followers.find(u => u !== f && _cbHexDist(u, f) > 1); if (near) near.slowed = 40; if (far) far.slowed = 40; __enSet(f, ['fire']); o.wash = cardBattlePlay(f, 'chance', 'wash_away', null) + ':' + f.soaked + ':' + f.burning + ':' + (near ? near.slowed : 'none') + ':' + (far ? far.slowed : 'none') + ':' + (_cb.say ? _cb.say.text : ''); }
            { const { f, g, h, a } = __tc(['virulence', 'crushing_tide', 'riptide', 'tidal_surge']); CARD_BATTLE.typed = false; const b = __foe2(a); __enSet(f, ['fire', 'fire', 'water', 'water', 'water', 'fire']);
              o.virNo = cardBattlePlay(g, 'chance', 'virulence', null) + ':' + (_cb.say ? _cb.say.text : ''); __enSet(g, ['toxic', 'electric', 'electric']); o.vir = cardBattlePlay(g, 'chance', 'virulence', null) + ':' + g._cbVirulent + ':' + JSON.stringify(cardBattleMod(g, a)) + ':' + cardBattleEnergyOf(g).length;
              _cb.pushQ = []; cardBattleHurt(h, a, 5); o.notPushed = !(_cb.pushQ || []).some(q => q.t === a);   /* (BACKWASH cut: a blow on one of yours pushes nobody) */
              const hp = [a.health, b.health]; _cb.pushQ = []; CARD_BATTLE.deal.rnd = () => 0.1; o.tide = cardBattlePlay(f, 'chance', 'crushing_tide', null) + ':' + (a.health < hp[0]) + ':' + (b.health < hp[1]) + ':' + (_cb.pushQ || []).filter(q => q.t === a || q.t === b).length + ':' + cardBattleEnergyOf(f).length; CARD_BATTLE.deal.rnd = null;
              o.ripNo = cardBattlePlay(g, 'chance', 'riptide', a) + ':' + (_cb.say ? _cb.say.text : ''); o.rip = cardBattlePlay(f, 'chance', 'riptide', a) + ':' + (f._cbMod === CARD_CHANCE.riptide) + ':' + _cb.orders.filter(x => x.f === f).length;
              _cb.pushQ = []; a.soaked = 0; b.soaked = 0; __enSet(f, ['water', 'fire', 'fire', 'fire']); o.surge = cardBattlePlay(f, 'chance', 'tidal_surge', a) + ':' + (a.soaked > 0) + ':' + (_cb.pushQ || []).filter(q => q.n === 2).length + ':' + cardBattleEnergyOf(f).length + ':' + (_cb.say ? _cb.say.text : '');
              cardBattlePlay(g, 'basic', null, a); cardBattlePlay(h, 'basic', null, a); cardBattleEndTurn(); __playOut(); o.virHit = (a.toxicWeakened > 0) + ':' + g._cbVirulent; __toPick(); _cb.tc.draw = 0; __toPick(); o.virRound = g._cbVirulent + ':' + _cb.round; }   /* (so many cards placed earn Instinct levels: claimed, the extra draw given back) */
            return o; })()`);
        same(r.soak, 360, 'soaked 3 turns'); same(r.undertow, 'true:true', 'UNDERTOW: pulled 2 hexes'); same(r.linger, 'true:480:QUILLSTONE · LINGER · 1 STATUS A TURN LONGER', 'LINGER: the soak a turn longer');
        ok(/NO POISONED ENEMY THERE/.test(r.contNo), 'CONTAGION on an enemy not poisoned: ' + r.contNo); same(r.cont, 'true:true:1', 'CONTAGION: the neighbour poisoned');
        ok(/^false:QUILLSTONE · A TOXIC FOLLOWER'S CARD/.test(r.cloudNo), "NOXIOUS CLOUD by a fire follower: " + r.cloudNo); same(r.cloud, 'true:true:true:0', 'by a toxic one: both within 2 hexes poisoned, 1 toxic + 1 paid');
        ok(/^true:0:0:0:40:QUILLSTONE · WASH AWAY · 3 STATUSES WASHED OFF$/.test(r.wash) || /^true:0:0:0:none:/.test(r.wash), 'WASH AWAY: ' + r.wash);
        ok(/NEEDS 1 TOXIC ENERGY AMONG ITS 2/.test(r.virNo), 'VIRULENCE without toxic: ' + r.virNo); same(r.vir, 'true:3:{"virulent":true}:1', 'VIRULENCE: 3 turns, every hit poisons, 1 toxic + 1 paid (cost 2 since build 2026-11-17gl, the owner)');
        same(r.notPushed, true, 'a striker is pushed back by nothing now (BACKWASH cut)');
        same(r.tide, 'true:true:true:2:3', 'CRUSHING TIDE: both hit, both knocked (the roll low), 1 water + 2 paid (3 since 2026-12-26)'); ok(/A BRAWLER'S CARD/.test(r.ripNo), 'RIPTIDE by the Mage (step 5\'s, not a class card: its class rule kept, 2026-12-06): ' + r.ripNo); same(r.rip, 'true:true:1', 'RIPTIDE held on the Brawler, its order given');
        ok(/^true:true:[12]:2:QUILLSTONE · TIDAL SURGE · [12] (ENEMY|ENEMIES)$/.test(r.surge), 'TIDAL SURGE: ' + r.surge);
        same(r.virHit, 'true:3', "VIRULENCE: the Mage's hit poisoned"); same(r.virRound, '2:2', 'a turn of VIRULENCE gone with the round');
    });
    check('SPLASH soaks the enemies beside the one struck (build 2026-11-17ga, found by the tactic trial: the shape rule on statuses, cardBattleStatusOk, refused them during the hit, so SPLASH soaked nobody); the rule still holds for a status that is not a tactic card\'s', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __tc(['splash']); const b = __foe2(a); a.soaked = 0; b.soaked = 0; o.place = cardBattlePlay(f, 'chance', 'splash', a) + ':' + _cbHexDist(a, b); cardBattleEndTurn(); __playOut();
            o.soak = [a.soaked > 0, b.soaked > 0, b.soaked]; o.free = _cb.tcFree === false;
            _cb.turn = { who: 'act', f, kind: 'basic', shape: { maskSet: new Set([a]) } }; o.rule = [cardBattleStatusOk(a), cardBattleStatusOk(b), _cbTcStatus(b, 'poison', 1), b.toxicWeakened > 0]; _cb.turn = null; return o; })()`);
        same(r.place, 'true:1', 'SPLASH placed, the second enemy beside the first'); same(JSON.stringify(r.soak), JSON.stringify([false, true, 120]), 'the neighbour soaked 2 turns, the one struck not'); same(r.free, true, 'the flag left up');
        same(JSON.stringify(r.rule), JSON.stringify([true, false, true, true]), "the shape rule stands for anything else; a tactic card's status goes through");
    });
    check('a second action point: QUICK STEP on the Brawler (free; ADRENALINE, cut 2026-12-26, was here) and DOUBLE TIME on the Mage (1 electric + 2) let each be given two orders, both played out; a third is refused; one taken back gives the point back; the chip and the count read it; the hand is discarded when the round ends (energy too, rule 9\'s card placed first); the robots\' side unchanged', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['quick_step', 'double_time', 'cover']); _cb.en.hand = ['fire', 'ice'];
            o.adrNo = cardBattlePlay(f, 'chance', 'double_time', null) + ':' + (_cb.say ? _cb.say.text : ''); o.adr = cardBattlePlay(f, 'chance', 'quick_step', null) + ':' + f._cbExtra + ':' + _cb.acted.has(f) + ':' + cardBattleEnergyOf(f).length;
            o.two = cardBattlePlay(f, 'basic', null, a) + ':' + cardBattlePlay(f, 'basic', null, a) + ':' + _cb.orders.filter(x => x.f === f).length + ':' + f._cbExtra + ':' + _cbSpent(f); o.three = cardBattlePlay(f, 'basic', null, a) + ':' + (_cb.say ? _cb.say.text : '');
            o.back = cardBattleUnorder(f) + ':' + f._cbExtra + ':' + _cb.acted.has(f) + ':' + _cbSpent(f); __enSet(f, ['fire', 'fire', 'fire']); o.again = cardBattlePlay(f, 'move', evoMoveIds(followerMoveDef(f))[0], a) + ':' + _cb.orders.filter(x => x.f === f).map(x => x.kind).join();   /* (the move needs some) */
            o.dt = cardBattlePlay(g, 'chance', 'double_time', null) + ':' + g._cbExtra; __enSet(g, ['electric', 'electric', 'electric']); o.gTwo = cardBattlePlay(g, 'basic', null, a) + ':' + cardBattlePlay(g, 'move', evoMoveIds(followerMoveDef(g))[0], a) + ':' + _cb.orders.filter(x => x.f === g).length;   /* (its basic and a move: the same card twice would wait on its cooldown) */
            _cb.en.hand = ['fire', 'ice'];   /* (HAND FIRST, 2026-12-19: the cards played took the hand's energy first; two put back for the round's end, as this check had them) */ const html = cardBattleScreen && (function(){ try { cardBattleScreen(); } catch (e) {} return ''; })(); o.cur = _cbCurrent() === h; o.handLeft = cardBattleDeckState().hand.join() + '/' + cardBattleEnergyInfo().hand.join();
            cardBattlePlay(h, 'basic', null, a); const u0 = _cb.en.used.length, push = cardBattlePush; cardBattlePush = function (t) { return t === a ? false : push.apply(this, arguments); };   /* (the enemy not pushed: on the old floor a wall behind it held it; on the hexagon floor's hall a blow pushed it out of the Technician's reach, 2026-12-12) */
            cardBattleEndTurn(); const seq = []; try { let last = null; for (let i = 0; i < 3000 && cardBattleActive() && (cardBattlePlaying() || (_cb.turn && _cb.turn.who === 'act')); i++) { const T = _cb.turn; if (T && T.who === 'act' && T !== last) { last = T; seq.push(followers.indexOf(T.f)); } __live(1); } } finally { cardBattlePush = push; } o.seq = seq.join();   /* (each act once, the same follower twice in a row counted twice) */ o.round2 = _cb.round; __toPick(); _cb.tc.draw = 0; __toPick(); o.after = _cb.round + ':' + cardBattleDeckState().hand.join() + ':' + __sorted(_cb.tc.used) + ':' + (cardBattleEnergyInfo().hand.length === Math.max(2, Math.min(2 + _cb.link.lv, _cbBankCap(_cb.link.lv)))) + ':' + (_cb.en.used.length - u0) + '+' + (_cb.en.used.indexOf('ice') >= 0) + ':' + f._cbExtra + ':' + g._cbExtra;
            o.placed = [...(_cb.en.on.entries())].map(e => followers.indexOf(e[0]) + ':' + e[1].join()).join('|');
            return o; })()`);
        ok(/A MAGE'S CARD/.test(r.adrNo), 'DOUBLE TIME by the Brawler: ' + r.adrNo); same(r.adr, 'true:1:false:3', 'QUICK STEP: a second action point, free on its class');
        same(r.two, 'true:true:2:0:true', 'two orders'); ok(/^false:QUILLSTONE · .+ IS ITS TURN$/.test(r.three), 'a third refused, naming its turn (FOCUS IS ITS TURN, the playtest: docs/TACTIC-PLAYTEST.md): ' + r.three); same(r.back, 'true:1:true:false', 'one taken back: the point is back'); same(r.again, 'true:basic,move', 'and spent again');
        same(r.dt, 'true:1', 'DOUBLE TIME on the Mage'); same(r.gTwo, 'true:true:2', 'two orders for the Mage'); same(r.cur, true, 'the Technician is the one still to order'); same(r.handLeft, 'cover,shuffle/fire,ice', 'COVER still in the hand, SHUFFLE with it (its deck of cards empty, a card used: ENERGY FROM INSTINCT, 2026-12-20, no energy chip left in the pile to keep it from coming), and the two energy still in the bank');
        same(r.seq, '0,0,1,1,2', 'the play-out: the Brawler twice, the Mage twice, the Technician'); same(r.after, '2:cover,shuffle:double_time,quick_step:true:0+true:0:0', 'round 2: COVER, not played, STAYS in the hand (2026-12-19; it was discarded with it), SHUFFLE with it (the deck of cards empty, a card used: no energy chip in the pile since 2026-12-20), the two played used; the bank holds its two and the energy its Instinct level gave as the turn ended, within its cap, the level then (2026-12-20; the level read off the link, as Instinct may rise in the play-out; ENERGY FROM INSTINCT, 2026-12-20; the two energy cards of the hand had paid for DOUBLE TIME, hand first), nothing attached on its own, nothing lapsed; the second action points gone');
        ok(/fire/.test(r.placed), "rule 9's card on the highest level: " + r.placed);
    });
    check('THE VETTING (the owner, 2026-12-06, docs/TACTIC-VETTING.md): a class card is free on its class and its cost + 1 in any energy on another, refunded right when taken back; QUICK STEP gives one action point (a second order); DOUBLE TIME\'s second order costs no energy (its first does; QUICK STEP\'s second still does), and an order taken back gives the free one back', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['focus', 'cover', 'quick_step', 'double_time', 'quick_step']); h.evolved = null; h.role = 'camper';   /* (a Technician: the Jelly Ram is a Brawler) */ const E = u => cardBattleEnergyOf(u).length, mv = u => evoMoveIds(followerMoveDef(u))[0], mc = u => cardBattleCost(u, 'move', mv(u)), n = u => _cb.orders.filter(x => x.f === u).length;
            o.costs = [cardBattleCost(f, 'chance', 'quick_step'), cardBattleCost(h, 'chance', 'quick_step'), cardBattleCost(g, 'chance', 'focus'), cardBattleCost(f, 'chance', 'focus'), cardBattleCost(h, 'chance', 'cover'), cardBattleCost(g, 'chance', 'cover')].join();
            __enSet(f, ['ice']); o.focus = cardBattlePlay(f, 'chance', 'focus', null) + ':' + E(f) + ':' + f._cbFocus; o.focusBack = cardBattleTcRefund(f, 'focus') + ':' + _cb.en.hand.join() + ':' + f._cbFocus + ':' + (_cb.tc.hand.indexOf('focus') >= 0);
            _cb.en.hand = []; o.cover = cardBattlePlay(h, 'chance', 'cover', null) + ':' + E(h) + ':' + h._cbCover; o.coverBack = cardBattleTcRefund(h, 'cover') + ':' + E(h) + ':' + _cb.en.hand.length + ':' + h._cbCover;
            o.qs = cardBattlePlay(h, 'chance', 'quick_step', null) + ':' + E(h) + ':' + h._cbExtra + ':' + _cbSpent(h); o.qsTwo = cardBattlePlay(h, 'basic', null, a) + ':' + cardBattlePlay(h, 'basic', null, a) + ':' + n(h) + ':' + _cbSpent(h); o.qsThree = cardBattlePlay(h, 'basic', null, a);
            o.qsNo = cardBattleTcRefund(h, 'quick_step'); cardBattleUnorder(h); cardBattleUnorder(h); o.qsBack = cardBattleTcRefund(h, 'quick_step') + ':' + h._cbExtra + ':' + _cb.en.hand.length + ':' + E(h) + ':' + n(h);
            _cb.en.hand = []; __enSet(g, ['electric', 'electric', 'electric']); o.dt = cardBattlePlay(g, 'chance', 'double_time', null) + ':' + E(g) + ':' + g._cbFree2 + ':' + /SECOND ORDER FREE/.test(_cbStateWords(g)); o.c0 = mc(g);
            __enSet(g, ['electric']);   /* (A MAGE'S PRIMARY ATTACK COSTS 1, 2026-12-07: its first order, its basic, paid) */ o.first = cardBattlePlay(g, 'basic', null, a) + ':' + mc(g); o.second = cardBattlePlay(g, 'move', mv(g), a) + ':' + !!(_cb.orders.find(x => x.f === g && x.kind === 'move') || {}).free2 + ':' + g._cbFree2 + ':' + E(g) + ':' + n(g);
            cardBattleUnorder(g); cardBattleUnorder(g); o.dtBack = g._cbFree2 + ':' + (mc(g) === o.c0) + ':' + _cb.acted.has(g) + ':' + n(g);
            __enSet(f, []); o.adr = cardBattlePlay(f, 'chance', 'quick_step', null) + ':' + E(f); o.adrFirst = cardBattlePlay(f, 'basic', null, a); o.adrSecond = mc(f) + ':' + cardBattlePlay(f, 'move', mv(f), a);
            return o; })()`);
        same(r.costs, '0,2,0,1,0,2', 'QUICK STEP on the Brawler 0, on the Technician 1 + 1; FOCUS on the Mage 0, on the Brawler 0 + 1; COVER on the Technician 0, on the Mage 1 + 1');
        same(r.focus, 'true:0:2', 'FOCUS on the Brawler: one ice paid (any energy)'); same(r.focusBack, 'true::0:true', 'taken back: the ice back on it (on it before this round: only this round\'s energy goes to the hand, 2026-12-19; till then to the hand), FOCUS off, the card in the hand');
        same(r.cover, 'true:3:true', 'COVER on the Technician: free'); same(r.coverBack, 'true:3:0:false', 'taken back: nothing was paid, nothing comes back');
        same(r.qs, 'true:1:1:false', 'QUICK STEP on the Technician: 2 paid, one action point more'); same(r.qsTwo, 'true:true:2:true', 'two orders'); same(r.qsThree, false, 'a third refused');
        same(r.qsNo, false, 'its second order first'); same(r.qsBack, 'true:0:0:3:0', 'the orders taken back, then the card: the point gone, its 2 energy back on it (on it before this round: only this round\'s goes to the hand, 2026-12-19; till then to the hand)');
        same(r.dt, 'true:0:1:true', 'DOUBLE TIME on the Mage, 1 electric + 2 paid; the pop-up says so'); ok(r.c0 > 0, 'its MOVE costs energy: ' + r.c0); same(r.first, 'true:0', 'its first order given: the next costs nothing');
        same(r.second, 'true:true:0:0:2', 'its second order, its MOVE, paid nothing'); same(r.dtBack, '1:true:false:0', 'both taken back: the free order its own again, the first order paid again');
        same(r.adr, 'true:0', 'QUICK STEP on the Brawler'); same(r.adrFirst, true, 'its first order'); ok(/^[1-9]\d*:false$/.test(r.adrSecond), 'QUICK STEP\'s second order still costs: ' + r.adrSecond);
    });
    check('the packs: Pack 1 ◆100 and Series 2 ◆150, 4 energy cards and 4 others each; the others are rolled over the equip cards and the tactic cards as one pool by the pack\'s odds (Pack 1 up to Precision, Series 2 to Prototype: DOUBLE TIME only there); a dealt tactic card is owned, never a duplicate, and in the last pack; the card shop sells every one as a single (the market\'s shelf, before its stage 2, offered none)', () => {
        const r = J(`(function(){ const o = {}; o.packs = EQUIP_PACKS.map(p => [p.id, p.price, p.size, p.energy, !!p.tactics].join(':')).join(' ');
            const t1 = equipPackTactics(EQUIP_PACK), t2 = equipPackTactics(EQUIP_PACK2); o.pools = t1.length + ':' + t2.length + ':' + equipPackDeals(EQUIP_PACK).length + ':' + t1.every(c => c.kind === 'tactic' && /^tactic:/.test(c.id) && ['unrefined', 'refined', 'precision'].indexOf(c.rarity) >= 0) + ':' + t2.some(c => c.rarity === 'prototype') + ':' + t1.some(c => c.rarity === 'prototype');
            let tact = 0, eq = 0, sizes = new Set(), bad = 0; const rar = { unrefined: 0, refined: 0, precision: 0 }; for (let s = 1; s <= 2000; s++) { const ids = equipPackRoll(s, EQUIP_PACK); if (!ids) { bad++; continue; } sizes.add(ids.length); if (new Set(ids).size !== ids.length) bad++; for (const id of ids) { const c = equipPackCard(id); if (!c) { bad++; continue; } rar[c.rarity] = (rar[c.rarity] || 0) + 1; if (equipPackIsTactic(id)) tact++; else eq++; } }
            o.roll = [...sizes].join() + ':' + bad + ':' + (tact > 0) + ':' + (eq > 0) + ':' + (rar.prototype || 0); o.odds = [rar.unrefined, rar.refined, rar.precision].map(n => n / 2000);
            deckReset(); shardCount = 1000; equipFound = []; let got = null, seed = 0; for (let s = 1; s <= 400 && !got; s++) { const ids = equipPackRoll(s, EQUIP_PACK); if (ids && ids.some(equipPackIsTactic)) { got = ids; seed = s; } }
            const tid = got.filter(equipPackIsTactic).map(deckKeyId); const before = tid.map(tacticOwned); const ids = equipPackOpen(seed, EQUIP_PACK); o.open = ids.length + ':' + shardCount + ':' + equipPackLast.energy.length + ':' + equipPackLast.tactics.length + ':' + tid.map((id, i) => tacticOwned(id) - before[i]).join() + ':' + equipPackLast.fresh.filter(equipPackIsTactic).length + ':' + equipPackLast.dupes.length;
            const again = equipPackOpen(seed, EQUIP_PACK); o.again = tid.map((id, i) => tacticOwned(id) - before[i]).join() + ':' + equipPackLast.dupes.filter(equipPackIsTactic).length;
            o.shelf = tacticIds().filter(id => !tacticBanned(id) && !tacticD8(id) && tacticFound(id)).every(id => shopSinglesKeys().indexOf('tactic:' + id) >= 0) && !tacticIds().filter(tacticD8).some(id => shopSinglesKeys().indexOf('tactic:' + id) >= 0)   /* (DOUBLE EIGHT's eleven are never on the shelf, 2026-12-26: its own pack sells them) */;   /* (the casino's banned cards: JACKPOT's shelf alone, 2026-12-19) */ o.card = equipPackCard('tactic:seep').name + ':' + equipPackCard('ember_plating').name + ':' + equipPackCard('nothing');
            const keep = questDone; questDone = q => q === 'purify' || keep(q); let proto = new Set(); for (let s = 1; s <= 3000; s++) for (const id of (equipPackRoll(s, EQUIP_PACK2) || [])) if (equipPackIsTactic(id) && equipPackCard(id).rarity === 'prototype') proto.add(id); questDone = keep; o.proto = [...proto].sort().join();
            equipReset(); return o; })()`);
        same(r.packs, 'pack1:100:4:4:true series2:150:4:4:true double8:40:2:0:true', 'the packs'); same(r.pools, '157:159:157:true:true:false', "Pack 1's 157 tactic cards (OVERDRAFT back in, its ban lifted, 2027-01-02; eleven of the thirteen of 2027-01-02 in; SNOOZE BUTTON, BROWNOUT, PLASMA DRIVE and RUNNING TAB in, OVERDRAFT out, banned, 2026-12-29; SMOKE BOMB in, 2026-12-29; NEWPEAK's five in, 2026-12-29; CONDUIT out, 2026-12-28; ROCK's eight in, 2026-12-27; GROUND's seven in, 2026-12-27; PERMAFROST, SNOWBALL, FLASH FREEZE and LONG WINTER in, 2026-12-27; COLD STORAGE, SECOND SPRING and PERENNIAL in, 2026-12-27; PUSHBACK and NEST EGG in, 2026-12-27; COLD CASE and DEEP FREEZE in, 2026-12-26; LIVE FEED and CHAIN REACTION in, AFFINITY out, 2026-12-26; SPRING TIDE and HIGH WATER in, 2026-12-26; EXPIRATION DATE and BAD BATCH in, 2026-12-26; FEED THE FIRE and NOTHING LEFT TO LOSE in, ADRENALINE out, 2026-12-26; TEMPER dice card Series 2 only, 2026-12-24) (the pros/cons set\'s 19, 2026-12-22; 75 before) (no Prototype), Series 2's 100 (DEAD MAN'S SWITCH a trick card, 2026-12-20; REFRESH, Unrefined, 2026-12-13; the Dec 9-10 set's ten more, 2026-12-11; BLOCK out, 2026-12-11, no card now; BACKLASH, Unrefined, 2026-12-11; three cut, then the next set's 30, 2026-12-06; the seven RESONANCE cards, Refined, 2026-12-07; the two TEAM cards, 2026-12-07); Pack 1 deals its 96 tactic cards and no equipment card (2026-12-23; 21 + 7 + 76 before)");
        same(r.roll, '4:0:true:false:0', 'the roll: 4 cards, none twice, tactic cards only (no equipment card since 2026-12-23), no Prototype'); ok(Math.abs(r.odds[0] - 1.8) < 0.12 && Math.abs(r.odds[1] - 0.9) < 0.1 && Math.abs(r.odds[2] - 1.3) < 0.1, 'the odds over 2000 packs: three open slots at 60/30/10 and the reserved Precision, so 1.8 / 0.9 / 1.3 a pack: ' + r.odds.map(x => x.toFixed(2)));
        ok(/^4:900:4:[1-4]:/.test(r.open), 'opened: 4 cards for ◆100, 4 energy, tactic cards owned: ' + r.open); ok(/:0$/.test(r.open) && r.open.split(':')[4].split(',').every(n => n === '1'), 'each dealt tactic card one more owned, none a duplicate: ' + r.open);
        ok(r.again.split(':')[0].split(',').every(n => n === '2') && /:0$/.test(r.again), 'the same pack again: owned again, still no duplicate: ' + r.again); same(r.shelf, true, 'a tactic card not sold as a single'); same(r.card, 'SEEP:EMBER PLATING:null', 'a dealt id as a card');
        same(r.proto, 'tactic:double_time', 'Series 2 deals the rare one (ADRENALINE cut, 2026-12-26)');
    });
    check('THE LIQUID BORDER (the owner, 2026-12-07: "a border that has a liquid background"; "A: always MODIFY orange"): an attack card with a MODIFY card on it is ringed by the flowing liquid, one without is not; its styles move only by transforms and stop where motion is turned down', () => {
        const r = J(`(function(){ const c = { kind: 'basic', ready: true, col: '#ff3300', tag: 'BASIC', name: 'X', fx: '', mods: ['HEAVY BLOW'] }; const a = _cbCardHTML(c); delete c.mods; const b = _cbCardHTML(c); return { a: /class="cb-card[^"]* modded"[^>]*><i class="cb-liquid"/.test(a), b: /cb-liquid/.test(b) }; })()`);
        same(JSON.stringify(r), '{"a":true,"b":false}', 'the ring on the modified card only');
        const css = rd('game.html').split('\n').filter(l => /cb-liquid|cbLq/.test(l)).join('\n'); ok(/#ff8a1c/.test(css) && /prefers-reduced-motion[^\n]*cb-liquid[^\n]*animation: none/.test(css), 'orange, and still for reduced motion');
        ok(!/filter|blur/.test(css) && !/animation:[^;]*(width|height|left|top)/.test(css), 'no blur, only transforms');
    });
    check('CARD TYPES (INSTINCT-BATTLES.md §9.23; the owner, 2026-12-06: "modify cards will modify one of the attacks, while action will take a whole action point"; "Any attack, you pick"; "They stack"; "One thing only"): every tactic card MODIFY, ACTION or ACT TWICE; a MODIFY card dropped on an attack card goes on that attack (the Secondary here) with no order and not the turn; another on the basic hit stacks beside it; the attack cards name them; each attack carries only its own, multiplied, and they are spent by it, the rest gone with the round; an ACTION card is the follower\'s one thing (a second card or an attack refused), and taken back gives the turn back', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['seep', 'heavy_blow', 'corrode', 'focus', 'linger']);
            o.types = ['seep', 'heavy_blow', 'focus', 'linger', 'rally', 'quick_step', 'double_time', 'block', 'shuffle'].map(id => tacticType(id)).join() + '/' + tacticCardOf('seep').ctype + '/' + TACTIC_TYPE_WORDS.twice;
            o.tags = cardBattleCards(f).filter(c => c.hand && (c.kind === 'chance' || c.kind === 'block')).map(c => (c.id || c.kind) + ':' + c.tag).join();
            const mv = evoMoveIds(followerMoveDef(f))[0];
            o.onMove = cardBattleModify(f, 'seep', 'move') + ':' + (f._cbMods || []).map(m => m.C.name + '@' + m.on).join() + ':' + _cb.orders.filter(x => x.f === f).length + ':' + _cb.acted.has(f) + ':' + _cb.tc.hand.indexOf('seep');
            o.stack = cardBattleModify(f, 'heavy_blow', 'basic') + ':' + cardBattleModify(f, 'corrode', 'basic') + ':' + f._cbMods.map(m => m.C.name + '@' + m.on).join() + ':' + _cb.orders.filter(x => x.f === f).length;
            o.faces = [...new Set(cardBattleCards(f).filter(c => c.kind === 'basic' || c.kind === 'move').map(c => c.kind + '=' + (c.mods || []).join('+')))].join();   /* (a form with two Secondaries: each card of the kind names them) */
            o.outside = cardBattleMod(f, a);
            f._cbModsOn = [CARD_CHANCE.heavy_blow, CARD_CHANCE.heavy_blow]; const M = cardBattleMod(f, a); o.merge = M ? M.names.join('+') + ':' + M.mult + ':' + M.push + ':' + M.w : 'none'; f._cbModsOn = null;
            __enSet(f, ['fire', 'fire', 'fire']);   /* (SEEP and CORRODE spent its energy: some for the Secondary) */ o.order = cardBattlePlay(f, 'move', mv, a) + ':' + _cb.orders.filter(x => x.f === f).map(x => x.kind).join() + (_cb.say ? ':' + _cb.say.text : '');
            o.act1 = cardBattlePlay(g, 'chance', 'focus', null) + ':' + _cb.acted.has(g) + ':' + g._cbFocus;
            o.act2 = cardBattlePlay(g, 'chance', 'linger', a) + ':' + (_cb.say ? _cb.say.text : '') + ':' + (_cb.tc.hand.indexOf('linger') >= 0);
            o.basicNo = cardBattlePlay(g, 'basic', null, a) + ':' + _cb.orders.filter(x => x.f === g).length;
            o.back = cardBattleTcRefund(g, 'focus') + ':' + _cb.acted.has(g) + ':' + (_cb.tc.hand.indexOf('focus') >= 0);
            o.then = cardBattlePlay(g, 'basic', null, a) + ':' + _cb.orders.filter(x => x.f === g).length;
            cardBattleEndTurn(); __toAct(f); o.act = (_cb.turn && _cb.turn.kind) + ':' + (_cb.turn && _cb.turn.chance) + ':' + (f._cbModsOn || []).map(C => C.name).join() + ':' + (f._cbMods || []).map(m => m.C.name + '@' + m.on).join();
            __playOut(); __toPick(); _cb.tc.draw = 0; __toPick(); o.gone = !(f._cbMods && f._cbMods.length) + ':' + !f._cbModsOn + ':' + _cb.round + ':' + (_cb.turn && _cb.turn.who);
            return o; })()`);
        same(r.types, 'modify,modify,action,action,action,twice,twice,action,/modify/ACT TWICE', 'the sort (10 MODIFY, 15 ACTION, the two that act twice (ADRENALINE cut, 2026-12-26)); BLOCK an ACTION card; SHUFFLE none; a slab carries its type; the words');
        same(r.tags, 'seep:MODIFY,heavy_blow:MODIFY,corrode:MODIFY,focus:ACTION,linger:ACTION', 'the hand\'s cards tagged by type');
        same(r.onMove, 'true:SEEP@move:0:false:-1', 'SEEP dropped on its Secondary: on it, out of the hand, no order, not its turn');
        same(r.stack, 'true:true:SEEP@move,HEAVY BLOW@basic,CORRODE@basic:0', 'HEAVY BLOW and CORRODE on its basic hit: they stack, still no order (dropped on an attack card, not an enemy)');
        same(r.faces, 'basic=HEAVY BLOW+CORRODE,move=SEEP', 'each attack card names the cards on it');
        same(r.outside, null, 'no twist outside an attack');
        same(r.merge, 'HEAVY BLOW+HEAVY BLOW:2.25:2:0', 'two on one attack: multiplied (1.5 × 1.5), pushes added');
        ok(/^true:move/.test(r.order), 'its Secondary ordered: ' + r.order);
        same(r.act1, 'true:true:2', 'FOCUS, an ACTION card: placed, and the Mage\'s one thing');
        ok(/^false:THUNDERHEAD · FOCUS IS ITS TURN:true$/.test(r.act2), 'a second ACTION card refused, kept in the hand, the line naming its turn: ' + r.act2);
        same(r.basicNo, 'false:0', 'and its attack refused');
        same(r.back, 'true:false:true', 'FOCUS taken back: the turn its own again, the card in the hand');
        same(r.then, 'true:1', 'then its attack');
        same(r.act, 'move:SEEP:SEEP:HEAVY BLOW@basic,CORRODE@basic', 'the Secondary\'s turn carries SEEP alone; the basic hit\'s cards wait');
        same(r.gone, 'true:true:2:you', 'next round: the cards not struck with gone (the owner, 2026-12-05, "it won\'t save it for the next round")');
    });
    check('A TARGET FIRST (the owner, 2026-12-05: "it won\'t let you unless there\'s a applicable target"): an attack card is refused on a follower with no enemy in reach of its basic hit, the card and its energy kept; with one in reach it is taken', () => {
        const r = J(`(function(){ const o = {}; const { a } = __deck(3), B = followers.find(u => _cbRole(u) === 'brawler'); o.hasB = !!B; if (!B) return o; _cb.tc.hand = ['heavy_blow']; _cb.en.on.set(B, [B.element, B.element, B.element, B.element]);
            const k = cardHexQR(_cbSq(a)[0], _cbSq(a)[1]), h = cardHexAt(k[0] - 7, k[1]); _cb.slots.set(B, { x: h[0], y: h[1] }); B.x = h[0]; B.y = h[1];
            o.far = cardBattlePlay(B, 'chance', 'heavy_blow', null) + ':' + __held(B) + ':' + _cb.tc.hand.join() + ':' + cardBattleEnergyOf(B).length; o.say = _cb.say ? _cb.say.text : '';
            __nextTo(B, a); o.near = cardBattlePlay(B, 'chance', 'heavy_blow', null) + ':' + __held(B) + ':' + _cb.tc.hand.filter(id => id !== 'shuffle').length; return o; })()`);
        same(r.hasB, true, 'a Brawler in the squad (the fixture)'); same(r.far, 'false:false:heavy_blow:4', 'no enemy in its reach: refused, the card and its energy kept'); ok(/REACH/.test(r.say), 'said so: ' + r.say); same(r.near, 'true:true:0', 'an enemy in reach: taken (out of the hand; SHUFFLE may come in its place)');
    });

    check('BLOCK IN TIERS (the owner, 2026-12-05): BLOCK is free and halves; PERFECT BLOCK costs 1 energy and its first blow does nothing; ELEMENTAL BLOCK costs 2, its first blow does nothing and the one who struck takes the blocker\'s status; each MODIFIES the follower\'s own block (2026-12-11, docs/INSTINCT-BATTLES.md §9.33; till then each was its follower\'s action): the block is its action, a second block card stacks on it, and a turn with only a block card can be ended', () => {
        const r = J(`(function(){ const o = {}; o.costs = [tacticCost('block'), tacticCost('perfect_block'), tacticCost('elem_block')].join(); o.rar = tacticRarity('elem_block'); o.icon = typeof cardIcon === 'function' ? !!cardIcon('elem_block') : true;
            { const { f, a } = __deck(3); _cb.tc.hand = ['perfect_block', 'elem_block']; _cb.en.hand = ["none"];   /* (ENERGY FROM INSTINCT, 2026-12-20: one energy in the bank, the hand's one energy card as written for) */   /* (one energy card in the hand, as this check was written for: since one deck the opening hand holds 2 or more) */ const T = followers[2]; T.evolved = null; T.role = 'camper'; _cb.en.on.set(T, [T.element, T.element, T.element]); o.role = _cbRole(T);
              o.pb = cardBattlePlay(T, 'chance', 'perfect_block', null); o.pbState = !!T._cbBlock + ':' + !!T._cbPerfect + ':' + _cb.acted.has(T) + ':' + cardBattleEnergyOf(T).length; o.second = cardBattlePlay(T, 'chance', 'elem_block', null); o.stack = !!T._cbPerfect + ':' + !!T._cbBrand + ':' + cardBattleEnergyOf(T).length; o.end = cardBattleEndTurn(); }
            { const { f, a } = __deck(3); _cb.tc.hand = ['elem_block']; _cb.en.hand = ["none"];   /* (ENERGY FROM INSTINCT, 2026-12-20: one energy in the bank, the hand's one energy card as written for) */   /* (one energy card in the hand, as written for) */ _cb.en.on.set(f, [f.element, f.element]); o.eb = cardBattlePlay(f, 'chance', 'elem_block', null); o.ebState = !!f._cbBlock + ':' + !!f._cbPerfect + ':' + !!f._cbBrand + ':' + _cb.acted.has(f) + ':' + cardBattleEnergyOf(f).length;
              const st0 = JSON.stringify([a.burning > 0, a.poisoned > 0, a.stunned > 0, a.slowed > 0, a.glitched > 0, a.toxicWeakened > 0, !!a.frozen, a.soaked > 0, a.blinded > 0, a.defenseShredded > 0]); o.first = cardBattleGuard(f, a, 40); const st1 = JSON.stringify([a.burning > 0, a.poisoned > 0, a.stunned > 0, a.slowed > 0, a.glitched > 0, a.toxicWeakened > 0, !!a.frozen, a.soaked > 0, a.blinded > 0, a.defenseShredded > 0]);
              o.branded = st0 !== st1; o.form = f.evolved; o.spent = !f._cbBrand + ':' + !f._cbPerfect; o.next = cardBattleGuard(f, a, 40); }
            return o; })()`);
        same(r.costs, '0,1,2', 'free, 1 energy, 2 energy'); same(r.rar, 'refined', 'ELEMENTAL BLOCK\'s rarity by its cost'); same(r.icon, true, 'it has a symbol');
        same(r.pb, true, 'PERFECT BLOCK played (by a ' + r.role + ')'); same(r.pbState, 'true:true:true:3', 'braced, perfect, its action spent; free on a Technician, its class (2026-12-06: it cost 1)'); same(r.second, true, 'a second block card: on the same block (it was refused, its action spent, till 2026-12-11)'); same(r.stack, 'true:true:2', 'both on the block: perfect and branded, ELEMENTAL BLOCK\'s 2 paid, the hand\'s card first (HAND FIRST, 2026-12-19)'); same(r.end, true, 'the turn can be ended with only a block card played');
        same(r.eb, true, 'ELEMENTAL BLOCK played'); same(r.ebState, 'true:true:true:true:1', 'braced, perfect, branded, its action spent, 2 energy paid, the hand\'s card first (HAND FIRST, 2026-12-19)'); same(r.first, 0, 'the first blow does nothing'); same(r.branded, true, 'and the one who struck takes the blocker\'s status (' + r.form + ')'); same(r.spent, 'true:true', 'once'); same(r.next, 40, 'cardBattleGuard leaves the next blow to the block\'s half');
    });

    check('THE BANK KEEPS ITS ENERGY (the owner, 2026-12-20: "It keeps unused energy"; it supersedes THE ONE WITH THE LEAST ENERGY at the round\'s end, 2026-12-05): as your round ends no energy of the bank goes to a follower on its own; the one holding the least (a tie: one whose own element it is) is still who takes the card without the deck', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), F = followers; _cb.en.on.clear(); _cb.en.on.set(F[0], [F[0].element, F[0].element]); _cb.en.on.set(F[1], [F[1].element]); _cb.en.hand = [F[2].element, F[2].element, F[1].element]; _cb.en.placed = true;
            o.least = _cbEnLeast(F[2].element) === F[2]; _cbHandDiscard(); o.hand = _cb.en.hand.length; o.on = F.map(u => (_cb.en.on.get(u) || []).length).join(); o.gone = typeof _cbEnAutoRest;
            _cb.en.on.clear(); o.tie = _cbEnLeast(F[1].element) === F[1]; return o; })()`);
        same(r.least, true, 'the one holding none'); same(r.hand, 3, 'all three still in the bank'); same(r.on, '2,1,0', 'nothing attached on its own'); same(r.gone, 'undefined', '_cbEnAutoRest removed'); same(r.tie, true, 'a tie: the one whose element the card is');
    });

    group('THE NEXT SET OF TACTIC CARDS (docs/TACTIC-SET-2-DRAFT.md; the owner, 2026-12-06: each card vetted, 29 kept and DISCHARGE added, "The existing packs")');
    run(`globalThis.__hit = (f, a, id, pre, amt) => { const T0 = _cb.turn; for (const k of _CB_HARM) a[k] = 0; a.frozen = false; a.slowFactor = 1; a.toxicWeakenFactor = 1; a.health = a.maxHealth = 1e6; a._cbBlock = false; if (f && f.evolved === 'quillstone' && f.health > f.maxHealth * 0.98) f.health = f.maxHealth;   /* (its HOT TEMPER, js/passives.js: the more hurt, the harder it hits; measured whole) */ if (pre) pre(a);
            _cb.turn = { who: 'act', f, kind: 'basic' }; f._cbMod = id ? (typeof id === 'string' ? CARD_CHANCE[id] : id) : null; f._cbModHold = !!id; const h0 = a.health; applyDamage(a, amt || 100, f, null, false, false, DMG_HIT_MAIN); const d = h0 - a.health; _cb.turn = T0; return d; };
        globalThis.__near = (x, y) => +(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)));`);
    check('the thirty, CONDUIT out: each a card of the deck alone, any follower\'s, with the draft\'s element, cost and words, its rarity by its cost (15 Unrefined, 9 Refined, 5 Precision), a symbol, a price on the market; in Pack 1 and Series 2 by rarity; the six cut and WAR CRY are not in the game', () => {
        const r = J(`(function(){ const o = {}; const S = __SET2;
            o.n = S.filter(id => CARD_CHANCE[id] && CARD_CHANCE[id].tc === 5 && tacticIs(id) && CARD_CHANCE[id].role === null && !CARD_CHANCE[id].elOnly && !CARD_CHANCE[id].banned).length;
            o.table = S.map(id => id + '=' + tacticCost(id) + (tacticNeedsOwn(id) ? '!' + tacticNeedsOwn(id) : '') + ':' + tacticElement(id) + ':' + tacticRarity(id)[0]).join(' ');
            o.rar = ['unrefined', 'refined', 'precision'].map(k => S.filter(id => tacticRarity(id) === k).length).join();
            o.packs = [EQUIP_PACK, EQUIP_PACK2].map(P => { const pool = equipPackTactics(P); return S.every(id => pool.some(c => c.id === 'tactic:' + id && c.rarity === tacticRarity(id))); }).join();
            o.icons = S.every(id => cardIconHas(id) && cardIconHas('tactic:' + id)); o.market = S.every(id => marketPricedKeys().indexOf('tactic:' + id) >= 0); o.shelf = S.every(id => shopSinglesKeys().indexOf('tactic:' + id) >= 0);
            o.slab = tacticCardOf('discharge').text; o.kindle = tacticCardOf('kindle').text + '|' + tacticCardOf('kindle').rarity;
            const cut = ['war_cry', 'pile_on', 'overflow', 'frost_lock', 'decoy', 'hold_the_line', 'sanctuary']; const team = id => id === 'hold_the_line' && CARD_CHANCE[id] && CARD_CHANCE[id].team;   /* (the cut C2 HOLD THE LINE's name is the TEAM card's since 2026-12-07, docs/TEAM-CARDS.md: a card of another kind) */
            o.cut = cut.filter(id => !team(id) && (CARD_CHANCE[id] || tacticIs(id) || [EQUIP_PACK, EQUIP_PACK2].some(P => equipPackTactics(P).some(c => c.id === 'tactic:' + id)))).join() || 'none';
            o.names = Object.values(CARD_CHANCE).filter(C => !C.team && /WAR CRY|PILE ON|OVERFLOW|FROST LOCK|DECOY|HOLD THE LINE|SANCTUARY/.test(C.name)).length; o.c2 = !!CARD_CHANCE.hold_the_line && !CARD_CHANCE.hold_the_line.el && !CARD_CHANCE.hold_the_line.tc && !!CARD_CHANCE.hold_the_line.team; return o; })()`);
        same(r.n, 29, 'twenty-nine (CONDUIT out, 2026-12-28), any follower\'s, of the deck alone');
        same(r.table, 'charge=1:fire:u breakthrough=2:fire:r inferno_lash=2:fire:r flashpoint=3!fire:fire:p kindle=0:electric:u attune=1:electric:u static_field=3!electric:electric:p capacitor=1:electric:u discharge=1:electric:u mark=1:ice:u finish=2:ice:r pierce=1:ice:u stalk=1:ice:u shatter_tc=3!ice:ice:p swap=1:flux:u smoke_step=1:flux:u bait=1:flux:u void_pull=2:flux:r phase_swap_tc=3!flux:flux:p shield_wall=2:core:r intercept=1:core:u quake=2:core:r brace=0:core:u bastion=3!core:core:p mend=1:blossom:u cleanse=1:blossom:u restore=2:blossom:r stand_firm=2:blossom:r bloom_burst=2:blossom:r', 'the draft\'s table (JOLT 3 and CAPACITOR 1 since 2026-12-26, "build Electric"): cost (a cost of 3 asks 1 of its element), element, rarity');
        same(r.rar, '15,9,5', 'by rarity (CONDUIT out, 2026-12-28; CAPACITOR Unrefined, JOLT Precision since 2026-12-26)'); same(r.packs, 'true,true', 'in Pack 1 and Series 2, each by its rarity'); same(r.icons, true, 'each a symbol'); same(r.market, true, 'each priced on the market'); same(r.shelf, true, 'each a single in the card shop');
        same(r.slab, "ANY FOLLOWER · COST 1 · This attack: each energy on it adds half the hit, in that energy's element. Then spends half its energy.", "DISCHARGE's slab");
        same(r.kindle, 'ANY FOLLOWER · FREE · Gain 1 energy of its element. DRAW 1 card. But: it loses 10% of its health.|unrefined', "KINDLE: the owner's edit (its own element, for its action point) in the card face's words, 2026-11-17iu (the action point is its ACTION band)");
        same(r.cut, 'none', 'the six cut and WAR CRY are in no table and no pack'); same(r.names, 0, 'nor under their names'); same(r.c2, true, 'the name HOLD THE LINE is the TEAM card\'s (2026-12-07), not the cut core card');
    });
    check('the fire and ice attack cards, each the twist on the basic hit: CHARGE half again only after it moved this round; BREAKTHROUGH pushes the enemy a hex and steps into its hex; INFERNO LASH all fire and BURNED 2 turns; FLASHPOINT on a burned enemy burns its neighbours and SHREDS it, on another a plain hit; FINISH twice under a third of its health; PIERCE through a block (the block stays) and SLOWED; SHATTER on a slowed enemy twice, the slow spent, SHREDDED, on another a plain hit', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc([]); const b = __foe2(a), N = _cbTurnFrames(1);
            const d0 = __hit(f, a, null); f._cbMovedRound = 0; o.chargeNo = __near(__hit(f, a, 'charge'), d0); _cbMoved(f); o.charge = __near(__hit(f, a, 'charge'), d0 * 1.5);
            f._cbMovedRound = 0; const s0 = _cb.slots.get(a); _cb.pushQ = []; __hit(f, a, 'breakthrough'); const qa = _cb.pushQ.find(q => q.t === a), qf = _cb.pushQ.find(q => q.t === f); o.through = !!qa + ':' + (qa && qa.n) + ':' + !!(qf && qf.to && cardHexKey(qf.to[0], qf.to[1]) === cardHexKey(s0.x, s0.y)) + ':' + (f._cbMovedRound === _cb.round); _cb.pushQ = [];
            a.element = 'ice'; const surge = { name: 'T', attack: true, mult: 1, w: 1 }, dE = __hit(g, a, surge), dF = __hit(g, a, 'inferno_lash'); o.lash = __near(dF / dE, getElementMultiplier('fire', 'ice') / getElementMultiplier('electric', 'ice')) + ':' + a.burning; a.element = null;
            __hit(f, a, 'flashpoint'); o.flashNo = (b.burning > 0) + ':' + (a.defenseShredded > 0); b.burning = 0; __hit(f, a, 'flashpoint', x => { x.burning = 30; x.burnDamage = 1; }); o.flash = (b.burning > 0) + ':' + a.defenseShredded; b.burning = 0;
            o.finish = __near(__hit(f, a, 'finish'), d0) + ':' + __near(__hit(f, a, 'finish', x => { x.health = 1e5; }), d0 * 2);
            f._cbHitRound = 0; o.backNo = __near(__hit(f, a, 'backlash'), d0); applyDamage(f, 1, a); o.marked = f._cbHitRound === _cb.round; o.back = __near(__hit(f, a, 'backlash'), d0 * 2);
            const R0 = _cb.round; _cb.round = Math.max(3, R0); f._cbHitRound = _cb.round - 1; o.backLast = __near(__hit(f, a, 'backlash'), d0 * 2); f._cbHitRound = _cb.round - 2; o.backOld = __near(__hit(f, a, 'backlash'), d0); _cb.round = R0;
            f._cbHitRound = 0; applyDamage(f, 1, null); applyDamage(f, 1, g); o.notFoe = f._cbHitRound; f._cbHitRound = 0;
            o.backCard = JSON.stringify([CARD_CHANCE.backlash.el, CARD_CHANCE.backlash.role, CARD_CHANCE.backlash.cost, tacticType('backlash'), tacticRarity('backlash')]);
            const dB = __hit(f, a, null, x => { x._cbBlock = true; }); o.pierce = __near(__hit(f, a, 'pierce', x => { x._cbBlock = true; }), d0) + ':' + (dB < d0) + ':' + a._cbBlock + ':' + (a.slowed === N) + ':' + (a.slowFactor < 1);
            o.shatterNo = __near(__hit(f, a, 'shatter_tc'), d0) + ':' + (a.defenseShredded > 0); o.shatter = __near(__hit(f, a, 'shatter_tc', x => { applySlow(x, N, 0.6); }), d0 * 2) + ':' + a.slowed + ':' + a.defenseShredded;
            o.spent = (f._cbMod === null) + ':' + !f._cbModHold; o.N = N; return o; })()`);
        same(r.chargeNo, 1, 'CHARGE without a move: a plain hit'); same(r.charge, 1, 'CHARGE after it moved: half again');
        same(r.through, 'true:1:true:true', 'BREAKTHROUGH: the enemy pushed a hex, the follower drawn into the hex it left (and so it moved)');
        same(r.lash, '1:' + 2 * r.N, 'INFERNO LASH: all of it fire (the triangle\'s fire on ice, not electric), BURNED 2 turns');
        same(r.flashNo, 'false:false', 'FLASHPOINT on an enemy not burned: nothing more'); same(r.flash, 'true:' + 2 * r.N, 'FLASHPOINT on a burned one: its neighbour burned, it SHREDDED 2 turns');
        same(r.finish, '1:1', 'FINISH: plain on a healthy enemy, twice under a third');
        same(r.backNo, 1, 'BACKLASH not hit: a plain hit'); same(r.marked, true, 'an enemy\'s blow marks it hit this round'); same(r.back, 1, 'BACKLASH hit this round: twice');
        same(r.backLast, 1, 'hit the round before: twice'); same(r.backOld, 1, 'hit two rounds ago: plain'); same(r.notFoe, 0, 'a tick with no striker, or a blow from your own side: not hit');
        same(r.backCard, '["ice",null,1,"modify","unrefined"]', 'BACKLASH (the owner, 2026-12-11, CARD-SET-3-VETTING.md): ice, any follower\'s, cost 1, MODIFY, Unrefined');
        same(r.pierce, '1:true:true:true:true', 'PIERCE: through the block as if none (a plain hit on it is halved), the block still up, SLOWED a turn');
        same(r.shatterNo, '1:false', 'SHATTER on one not slowed: a plain hit'); same(r.shatter, '1:0:' + 2 * r.N, 'SHATTER on a slowed one: twice, the slow spent, SHREDDED 2 turns'); same(r.spent, 'true:true', 'the twist spent by the hit');
    });
    group('THE DEC 9-10 SET, ITS FIRST PART BUILT (docs/CARD-SET-3-VETTING.md §8, §9; the owner, 2026-12-11: "Interview me", each amount the owner\'s; "Record, then build some")');
    run(`globalThis.__hitM = (f, a, ids, pre, hit, amt) => { const T0 = _cb.turn; for (const k of _CB_HARM) a[k] = 0; a.frozen = false; a.slowFactor = 1; a.toxicWeakenFactor = 1; a.health = a.maxHealth = 1e6; a._cbBlock = false; if (f && f.evolved === 'quillstone' && f.health > f.maxHealth * 0.98) f.health = f.maxHealth;   /* (its HOT TEMPER, js/passives.js: the more hurt, the harder it hits; measured whole) */ if (pre) pre(a);
            const L = ids.map(id => CARD_CHANCE[id]); const T = { who: 'act', f, kind: 'basic', mods: L.length ? L : undefined }; _cb.turn = T; f._cbMod = null; f._cbModHold = false; f._cbModsOn = L.length ? L : null;
            const h0 = a.health; applyDamage(a, amt || 100, f, null, false, false, hit || DMG_HIT_MAIN); const d = h0 - a.health; f._cbModsOn = null; _cb.turn = T0; return d; };`);
    check('the eight cards (AFFINITY cut 2026-12-26; DEAD MAN\'S SWITCH a trick card since 2026-12-20: THE TRICK CARD, below): their kind, element, cost and rarity by cost (any follower\'s; RAW POWER and HONED EDGE no element, OPEN), each with a symbol, a price, a single in the shop, in Pack 1 and Series 2; SPIKED PLATING an equip card of Series 2, Refined as THORNS; the costs said', () => {
        const r = J(`(function(){ const o = {}; const S = ['raw_power', 'honed_edge', 'amped', 'handoff', 'on_a_roll', 'overclock', 'blast_shield', 'for_the_fallen'];
            o.table = S.map(id => id + '=' + tacticType(id) + ':' + tacticCost(id) + ':' + tacticElement(id) + ':' + tacticRarity(id)[0] + ':' + (CARD_CHANCE[id].role === null)).join(' ');
            o.where = [EQUIP_PACK, EQUIP_PACK2].map(P => { const pool = equipPackTactics(P); return S.every(id => pool.some(c => c.id === 'tactic:' + id)); }).join() + ':' + S.every(id => cardIconHas(id) && cardIconHas('tactic:' + id)) + ':' + S.every(id => marketPricedKeys().indexOf('tactic:' + id) >= 0) + ':' + S.every(id => shopSinglesKeys().indexOf('tactic:' + id) >= 0);
            const sp = EQUIP_CARDS.spiked_plating; o.spiked = [sp.kind, sp.rarity, sp.pack, sp.tactic.share, cardIconHas('spiked_plating'), EQUIP_CARDS.thorns.rarity, EQUIP_CARDS.thorns.pack].join() + '|' + sp.text;
            o.costs = [tacticCostWords('overclock'), tacticCostWords('blast_shield')].join('|') + '|' + tacticIs('dead_mans_switch'); return o; })()`);
        same(r.table, 'raw_power=modify:1:null:u:true honed_edge=modify:1:null:u:true amped=modify:1:electric:u:true handoff=modify:1:blossom:u:true on_a_roll=action:1:fire:u:true overclock=team:1:null:u:true blast_shield=team:1:null:u:true for_the_fallen=team:1:null:u:true', 'each card');
        same(r.where, 'true,true:true:true:true', 'in both packs, a symbol, a price, a single');
        same(r.spiked, 'tactic,refined,series2,0.25,true,refined,series2|TACTIC: AN ENEMY THAT HITS IT UP CLOSE TAKES 25% OF THAT HIT BACK, BLOCKED OR NOT', 'SPIKED PLATING');
        same(r.costs, 'COST 1 FROM YOUR HAND, 1 ELECTRIC|COST 1 FROM YOUR HAND, ANY ENERGY|false', 'OVERCLOCK\'s electric; DEAD MAN\'S SWITCH no deck card');
    });
    check('the MODIFY cards on a blow: RAW POWER ×1.5 and no status (not even SEEP\'s on the same attack); HONED EDGE ×1.5 on a Slashing blow only; AMPED +25% on its attack and on each blow of the next 2 basic hits, then plain (AFFINITY cut, 2026-12-26: tests/draw.js)', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['focus']); const d0 = __hitM(f, a, []);
            o.raw = __near(__hitM(f, a, ['raw_power']), d0 * 1.5); __hitM(f, a, ['seep']); o.seep = a.toxicWeakened > 0; __hitM(f, a, ['seep', 'raw_power']); o.rawSeep = a.toxicWeakened > 0;
            const sl = { which: 'main', stat: 'atk', type: 'slashing' }, cr = { which: 'main', stat: 'atk', type: 'crushing' };
            o.edge = __near(__hitM(f, a, ['honed_edge'], null, sl) / __hitM(f, a, [], null, sl), 1.5) + ':' + __near(__hitM(f, a, ['honed_edge'], null, cr) / __hitM(f, a, [], null, cr), 1);
            o.amp = __near(__hitM(f, a, ['amped']), d0 * 1.25); f._cbAmp = 2; f._cbAmpSet = { who: 'act' }; const T0 = _cb.turn, k = [];
            for (let i = 0; i < 3; i++) { const T = { who: 'act', f, kind: 'basic' }; _cb.turn = T; k.push(+cardBattleSet3Mult(f, a).toFixed(3), +cardBattleSet3Mult(f, a).toFixed(3)); } _cb.turn = T0; o.ampNext = k.join() + ':' + f._cbAmp;
            return o; })()`);
        same(r.raw, 1, 'RAW POWER: ×1.5'); same(r.seep, true, 'SEEP alone poisons'); same(r.rawSeep, false, 'with RAW POWER on the same attack, no status');
        same(r.edge, '1:1', 'HONED EDGE: ×1.5 on Slashing, plain on Crushing'); same(r.amp, 1, 'AMPED: +25% on its attack');
        same(r.ampNext, '1.25,1.25,1.25,1.25,1,1:0', 'its next 2 basic hits +25% on every blow (one counted a turn), the third plain');
    });
    check('HANDOFF: the attack lands and the nearest ally beside the enemy adds its own basic hit at once, once for the attack, its own turn untouched; none beside, nothing more', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc([]); for (const u of [g, h]) { const s = _cb.slots.get(u); s.x = u.x = a.x + 9; s.y = u.y = a.y + 9; }
            const d0 = __hitM(f, a, []); o.alone = __near(__hitM(f, a, ['handoff']), d0); __nextTo(g, a); const b = _cbBasicOf(g); o.g = b.amount > 0 && b.hit.which === 'main';
            const T0 = _cb.turn; for (const k of _CB_HARM) a[k] = 0; a.health = a.maxHealth = 1e6; const L = [CARD_CHANCE.handoff], T = { who: 'act', f, kind: 'basic', mods: L }; _cb.turn = T; f._cbModsOn = L;
            const calls = [], AD = applyDamage; applyDamage = function (t, amt, src, ...rest) { if (src === g) calls.push([t === a, +amt.toFixed(6), rest[3] && rest[3].which].join(':')); return AD.call(this, t, amt, src, ...rest); };
            const h0 = a.health; try { applyDamage(a, 100, f, null, false, false, DMG_HIT_MAIN); var d1 = h0 - a.health; for (const k of _CB_HARM) a[k] = 0; const h1 = a.health; applyDamage(a, 100, f, null, false, false, DMG_HIT_MAIN); var d2 = h1 - a.health; } finally { applyDamage = AD; } f._cbModsOn = null; _cb.turn = T0;
            o.with = d1 > d0 + 1e-6; o.calls = calls.join('|'); o.want = 'true:' + +b.amount.toFixed(6) + ':main'; o.once = __near(d2, d0); o.turn = _cb.acted.has(g); return o; })()`);
        same(r.alone, 1, 'no ally beside the enemy: a plain hit'); same(r.g, true, 'the ally\'s basic hit, as it last struck'); same(r.with, true, 'an ally beside it: its basic hit added'); same(r.calls, r.want, 'the ally struck once, its basic hit'); same(r.once, 1, 'once for the attack: its next blow plain'); same(r.turn, false, 'the ally\'s turn is its own');
    });
    check('ON A ROLL: its turn; from then each enemy it knocks out, its attacks +25% for the battle; DEAD MAN\'S SWITCH armed (a trick card since 2026-12-20, played by the cube: THE TRICK CARD, below): the enemy that knocks it out till its next turn falls too, not after', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['on_a_roll']); __enSet(f, ['fire', 'fire']); const b = __foe2(a);
            o.roll = _cbTcPlace(f, 'on_a_roll') + ':' + f._cbRoll + ':' + _cb.acted.has(f) + ':' + f._cbActWord; const m0 = cardBattleSet3Mult(f, a);
            b.health = 1; applyDamage(b, 50, f, null, false, false, DMG_HIT_MAIN); o.ko = b.dead + ':' + f._cbRollN + ':' + m0 + ':' + +cardBattleSet3Mult(f, a).toFixed(3);
            o.deck = _cbTcPlace(h, 'dead_mans_switch') + ':' + tacticIs('dead_mans_switch'); h._cbDms = _cb.round;
            const c = __foe2(a); c.health = c.maxHealth = 1e6; h.health = 1; applyDamage(h, 1e5, c, null, false, true); o.falls = h.dead + ':' + c.dead + ':' + c.health + ':' + h._cbDms;
            h.dead = false; h.health = h.maxHealth; const e = __foe2(a); e.health = e.maxHealth = 1e6; h._cbDms = _cb.round - 2; h.health = 1; applyDamage(h, 1e5, e, null, false, true); o.late = e.dead; h.dead = false; h.health = h.maxHealth; return o; })()`);
        same(r.roll, 'true:0.25:true:ON A ROLL', 'ON A ROLL: placed, its turn'); same(r.ko, 'true:1:1:1.25', 'a knockout after it: +25%');
        same(r.deck, 'false:false', 'no longer a deck card');
        same(r.falls, 'true:true:0:0', 'knocked out: the enemy that did it falls too (no boss exception), the switch spent'); same(r.late, false, 'past its next turn: nothing');
    });
    check('REFRESH (the owner, 2026-12-13: "a card that will refresh the [...] nearby followers secondary attack. If it\'s on cooldown. This would be for mages only"; "Beside it", "Uses its turn", "1 energy", "Packs"): a Mage\'s ACTION card for 1 energy, in the packs; another class cannot play it; refused, nothing paid, with no ally beside it cooling down; played, every ally beside it has its Secondary ready, one farther keeps its cooldown, it is the Mage\'s turn and cannot be taken back', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['refresh', 'refresh']);
            o.card = [tacticType('refresh'), tacticCost('refresh'), tacticElement('refresh'), tacticRarity('refresh'), tacticNeedsOwn('refresh'), tacticClassCard('refresh'), /^FOR MAGES · COST 1 · /.test(tacticCardOf('refresh').text), tacticFaceModel('refresh').who.toUpperCase(), cardIconHas('refresh'), EQUIP_PACKS.some(P => equipPackDeals(P).some(c => c.id === 'tactic:refresh'))].join();
            for (const u of [f, g, h]) u.evolved = null; f.role = 'sniper'; g.role = 'brawler'; h.role = 'camper';
            __nextTo(g, f); const s = _cbSq(f); let far = null; for (let d = 3; d < 8 && !far; d++) for (const q of [[s[0] + d, s[1]], [s[0] - d, s[1]], [s[0], s[1] + d], [s[0], s[1] - d]]) { const c = cardHex(q[0], q[1]); if (!far && ![..._cb.slots.values()].some(v => cardHexKey(v.x, v.y) === cardHexKey(c[0], c[1]))) far = c; }
            h.x = h.targetX = h.visualX = far[0]; h.y = h.targetY = h.visualY = far[1]; _cb.slots.set(h, { x: far[0], y: far[1] }); o.dist = (_cbHexDist(f, g) <= 1) + ':' + (_cbHexDist(f, h) > 1);
            o.other = _cbTcPlace(g, 'refresh') + ':' + (_cb.say && _cb.say.text);
            const e0 = cardBattleEnergyOf(f).length; o.none = _cbTcPlace(f, 'refresh') + ':' + (_cb.say && _cb.say.text) + ':' + (cardBattleEnergyOf(f).length - e0) + ':' + _cb.tc.hand.filter(id => id === 'refresh').length + ':' + _cb.acted.has(f);
            const mv = cardBattleCards(g).find(c => c.kind === 'move'), gid = mv ? mv.id : 'gsec'; _cb.cd.set(g, { [gid]: 3 }); _cb.cd.set(h, { hsec: 2 }); const rowOf = () => { const c = cardBattleCards(g).find(c => c.kind === 'move'); return c ? c.ready + '/' + c.turns : 'none'; }; o.row0 = rowOf();
            o.play = _cbTcPlace(f, 'refresh') + ':' + _cbCdLeft(g, gid) + ':' + _cbCdLeft(h, 'hsec') + ':' + (e0 - cardBattleEnergyOf(f).length) + ':' + _cb.acted.has(f) + ':' + f._cbActWord + ':' + (_cb.say && _cb.say.text);
            o.row1 = rowOf(); o.kept = cardBattleTcPlaced(f).indexOf('refresh') + ':' + _cb.tc.hand.filter(id => id === 'refresh').length; return o; })()`);
        same(r.card, 'action,1,electric,unrefined,,false,true,MAGES ONLY,true,true', 'an ACTION card, 1 energy of any element (its own electric), unrefined, not a class card, for Mages only, its symbol, in a pack');
        same(r.dist, 'true:true', 'one ally beside the Mage, one farther'); ok(/^false:.*A MAGE'S CARD$/.test(r.other), 'a Brawler cannot play it: ' + r.other);
        ok(/^false:.*NO ALLY BESIDE IT IS COOLING DOWN:0:2:false$/.test(r.none), 'nothing cooling down: refused, nothing paid, the card kept, its turn kept: ' + r.none);
        ok(/^true:0:2:1:true:REFRESH:.*REFRESH · 1 ALLY'S SECONDARY READY$/.test(r.play), 'played: the ally beside ready, the one farther still cooling, 1 energy, the Mage\'s turn: ' + r.play);
        same(r.row0 + ' → ' + r.row1, 'false/3 → true/0', 'its Secondary in its row of attacks: cooling 3 turns, then ready the same round');
        same(r.kept, '-1:1', 'done at once, not one to take back (the other copy still in the hand)');
    });
    check('the TEAM cards: OVERCLOCK needs 1 electric in the hand and pays it, each walks a hex farther this round and the next; BLAST SHIELD: this round an enemy\'s Secondary or earthquake blow does nothing to yours, a plain blow lands; FOR THE FALLEN: refused with none fallen, +25% for each fallen this round', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['overclock', 'blast_shield', 'for_the_fallen']); _cb.en.hand = ['fire'];
            o.noEl = cardBattleTeam('overclock') + ':' + (_cb.say && _cb.say.text); _cb.en.hand = ['fire', 'electric']; const t0 = _cbTiles(g);
            o.fast = cardBattleTeam('overclock') + ':' + _cb.en.hand.join() + ':' + (_cbTiles(g) - t0); const R0 = _cb.round; _cb.round = R0 + 1; o.next = _cbTiles(g) - t0; _cb.round = R0 + 2; o.after = _cbTiles(g) - t0; _cb.round = R0;
            _cb.en.hand = ['fire']; const H = () => { const h0 = f.health; return h0; };
            f.health = f.maxHealth; const pre = f.health; o.shield = cardBattleTeam('blast_shield') + ':' + (_cb.blast === _cb.round);
            applyDamage(f, 50, a, null, false, false, { which: 'alt', stat: 'atk' }); o.alt = pre - f.health; applyDamage(f, 50, a, null, false, false, { which: 'main', stat: 'atk', type: 'earthquake' }); o.quake = pre - f.health;
            applyDamage(f, 50, a, null, false, false, DMG_HIT_MAIN); o.main = pre - f.health > 0; _cb.round = R0 + 1; const p2 = f.health; applyDamage(f, 50, a, null, false, false, { which: 'alt', stat: 'atk' }); o.alt2 = p2 - f.health > 0; _cb.round = R0;
            _cb.en.hand = ['fire', 'ice']; o.none = cardBattleTeam('for_the_fallen') + ':' + (_cb.say && _cb.say.text); h.dead = true; h.health = 0;
            const m0 = cardBattleSet3Mult(f, a); o.fallen = cardBattleTeam('for_the_fallen') + ':' + m0 + ':' + +cardBattleSet3Mult(f, a).toFixed(3); _cb.round = R0 + 1; o.fallenNext = cardBattleSet3Mult(f, a); _cb.round = R0; h.dead = false; h.health = h.maxHealth; return o; })()`);
        ok(/^false:.*NEEDS 1 ELECTRIC/.test(r.noEl), 'OVERCLOCK with no electric: ' + r.noEl); same(r.fast, 'true:fire:1', 'played: the electric paid, a hex farther'); same(r.next + ':' + r.after, '1:0', 'the next round too, then not');
        same(r.shield, 'true:true', 'BLAST SHIELD up this round'); same(r.alt + ':' + r.quake, '0:0', 'a Secondary and an earthquake blow do nothing'); same(r.main, true, 'a plain blow lands'); same(r.alt2, true, 'next round, gone');
        ok(/^false:.*NONE OF YOURS HAS FALLEN/.test(r.none), 'FOR THE FALLEN with none fallen: ' + r.none); same(r.fallen, 'true:1:1.25', 'one fallen: +25% this round'); same(r.fallenNext, 1, 'not the next');
    });
    check('SPIKED PLATING (an equip card): an enemy\'s hit on the wearer from beside it, a quarter of the hit as it landed back on it, blocked or not; from afar, nothing', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc([]); { const s0 = _cb.slots.get(a); a.x = s0.x; a.y = s0.y; __nextTo(f, a); } f.cards = ['spiked_plating', null]; f.health = f.maxHealth; a.health = a.maxHealth = 1e6;
            let p = f.health, q = a.health; applyDamage(f, 40, a, null, false, false, DMG_HIT_MAIN); o.close = __near((q - a.health) / (p - f.health), 0.25);
            f._cbBlock = true; p = f.health; q = a.health; applyDamage(f, 40, a, null, false, false, DMG_HIT_MAIN); o.blocked = __near((q - a.health) / (p - f.health), 0.25); f._cbBlock = false;
            const s = _cb.slots.get(a), ax = a.x, ay = a.y; a.x = a.x + 6; q = a.health; applyDamage(f, 40, a, null, false, false, DMG_HIT_MAIN); o.far = q - a.health; a.x = ax; a.y = ay;
            f.cards = [null, null]; f.health = f.maxHealth; return o; })()`);
        same(r.close, 1, 'beside it: a quarter back'); same(r.blocked, 1, 'blocked: a quarter of what landed'); same(r.far, 0, 'from afar: nothing');
    });
    check('ATTUNE, DISCHARGE and BLOOM BURST: ATTUNE\'s hit carries more of its element and counts the follower\'s own element for Instinct; DISCHARGE adds half the blow per energy on the follower, each in its own element, then spends half its energy rounded up (the other elements\' first); BLOOM BURST heals the allies beside the target a tenth', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc([]);
            const d0 = __hit(f, a, null), dA = __hit(f, a, 'attune'); o.attune = (dA !== d0) + ':' + cardArchetype('attune') + ':' + cardArchetype('charge');
            const sub = el => { for (const k of _CB_HARM) a[k] = 0; a.health = 1e6; _cb.dis = true; const h0 = a.health; applyDamage(a, 50, f, el, false, false, { type: 'elemental', element: el }); _cb.dis = false; return h0 - a.health; };
            const want = sub('fire') + 2 * sub('ice'); __enSet(f, ['fire', 'ice', 'ice']); const dD = __hit(f, a, 'discharge'); o.dis = __near(dD - d0, want) + ':' + (want > 0) + ':' + cardBattleEnergyOf(f).join();
            __enSet(f, ['ice']); __hit(f, a, 'discharge'); o.one = cardBattleEnergyOf(f).length; __enSet(f, ['fire', 'fire', 'ice', 'ice']); __hit(f, a, 'discharge'); o.four = cardBattleEnergyOf(f).join();
            __enSet(f, []); o.none = __near(__hit(f, a, 'discharge'), d0) + ':' + (a.defenseShredded > 0);
            for (const u of followers) { u.maxHealth = 1000; u.health = 100; } __hit(f, a, 'bloom_burst'); o.bloom = followers.map(u => (_cbHexDist(u, a) <= 1 ? 'B' : 'F') + Math.round(u.health)).join(); for (const u of followers) { u.health = u.maxHealth = 1e6; } return o; })()`);
        same(r.attune, 'true:attack:attack', 'ATTUNE: its hit changed; Instinct counts the Brawler\'s own fire, the Mage\'s electric (CHARGE counts its own fire)');
        same(r.dis, '1:true:fire', 'DISCHARGE: one fire part and two ice parts of half the blow; 2 of 3 spent (the ice first), the fire left');
        same(r.one, 0, 'one energy: one spent'); same(r.four, 'fire,fire', 'four: two spent, the other elements\' first'); same(r.none, '1:false', 'no energy: its basic hit alone');
        ok(r.bloom.split(',').every(s => s[0] === 'B' ? s === 'B200' : s === 'F100'), 'BLOOM BURST: those beside the target healed a tenth (100 → 200 of 1000), the rest not: ' + r.bloom);
    });
    check('the cards on one enemy: MARK SHREDS one in reach 2 turns; VOID PULL pulls one within 4 hexes 2 hexes and BLINDS it a turn; BAIT sends one within 3 hexes at the follower on its next turn; STALK draws the follower up to 2 hexes toward one and its next basic hit on it this round is a quarter more, once; PHASE SWAP trades two enemies\' hexes and SHREDS both, refused with one (their effects alone, so CARD_BATTLE.typed off: many cards on one follower in a turn, INSTINCT-BATTLES.md §9.23)', () => {
        const r = J(`(function(){ const o = {}; const N = _cbTurnFrames(1);
            { const { f, g, h, a } = __tc(['mark', 'void_pull', 'bait', 'stalk']); CARD_BATTLE.typed = false; const b = __foe2(a); __enSet(f, ['fire', 'fire', 'fire', 'fire', 'fire', 'fire']);
              o.mark = cardBattlePlay(f, 'chance', 'mark', a) + ':' + a.defenseShredded; _cb.pushQ = [];
              o.pull = cardBattlePlay(f, 'chance', 'void_pull', b) + ':' + !!(_cb.pushQ || []).find(q => q.t === b && q.to && q.n <= 2) + ':' + b.blinded;
              o.bait = cardBattlePlay(g, 'chance', 'bait', b) + ':' + (b._cbBait === g) + ':' + (_cbLure(b, _cbSquad()) === (_cbStepsTo(b, g, _cbDistFrom(b)) < Infinity ? g : null)) + ':' + (b._cbBait === null); o.baitWay = _cbStepsTo(b, g, _cbDistFrom(b));
              _cb.pushQ = []; o.stalk = cardBattlePlay(h, 'chance', 'stalk', a) + ':' + !!(_cb.pushQ || []).find(q => q.t === h && q.to) + ':' + !!h._cbStalk;
              const T0 = _cb.turn; _cb.turn = { who: 'act', f: h, kind: 'move' }; o.stalkMove = cardBattleStalk(h, a); _cb.turn = { who: 'act', f: h, kind: 'basic' }; o.stalkOther = cardBattleStalk(h, b); o.stalkHit = cardBattleStalk(h, a) + ':' + cardBattleStalk(h, a); _cb.turn = T0; }
            { const { f, a } = __tc(['phase_swap_tc', 'phase_swap_tc']); CARD_BATTLE.typed = false; __enSet(f, ['flux', 'fire', 'fire', 'flux', 'fire', 'fire']); o.alone = cardBattlePlay(f, 'chance', 'phase_swap_tc', a) + ':' + (_cb.say ? _cb.say.text : '');
              const b = __foe2(a), pa = Object.assign({}, _cb.slots.get(a)), pb = Object.assign({}, _cb.slots.get(b)); o.phase = cardBattlePlay(f, 'chance', 'phase_swap_tc', a) + ':' + (_cb.slots.get(a).x === pb.x && _cb.slots.get(a).y === pb.y && _cb.slots.get(b).x === pa.x && _cb.slots.get(b).y === pa.y) + ':' + a.defenseShredded + ':' + b.defenseShredded; }
            o.N = N; return o; })()`);
        same(r.mark, 'true:' + 2 * r.N, 'MARK: SHREDDED 2 turns'); same(r.pull, 'true:true:' + r.N, 'VOID PULL: pulled, BLINDED a turn');
        same(r.bait, 'true:true:true:true', 'BAIT: its next turn goes for the Mage (once), where it has a way there'); ok(r.baitWay < 1e9, 'a way there in the fixture: ' + r.baitWay); same(r.stalk, 'true:true:true', 'STALK: drawn toward it, the bonus waiting');
        same(r.stalkMove, 1, 'not on a Secondary'); same(r.stalkOther, 1, 'not on another enemy'); same(r.stalkHit, '1.25:1', 'a quarter more on its basic hit on that one, once');
        ok(/^false:.*NEEDS TWO ENEMIES WITHIN 4 HEXES$/.test(r.alone), 'PHASE SWAP with one enemy: ' + r.alone); same(r.phase, 'true:true:' + r.N + ':' + r.N, 'PHASE SWAP: the two traded hexes, both SHREDDED a turn');
    });
    check('the cards of their own effect: KINDLE gives 1 energy of the follower\'s own element for its action point (refused once it has its order, and on one with no element), made energy never shuffled into the deck; JOLT GLITCHES within 2 hexes; CAPACITOR DRAWS 3 cards (2 energy till 2026-12-26) and takes 1 off its next Secondary (given back with the order); SWAP trades the follower\'s hex with the nearest ally\'s; SMOKE STEP moves it off and only an enemy beside it can target it (their effects alone, so CARD_BATTLE.typed off: many cards on one follower in a turn, INSTINCT-BATTLES.md §9.23)', () => {
        const r = J(`(function(){ const o = {}; const N = _cbTurnFrames(1);
            { const { f, g, h, a } = __tc(['kindle', 'kindle', 'static_field']); CARD_BATTLE.typed = false; __enSet(f, []); __enSet(g, ['electric']); __enSet(h, []);
              o.kindle = cardBattlePlay(f, 'chance', 'kindle', null) + ':' + cardBattleEnergyOf(f).join() + ':' + _cb.acted.has(f) + ':' + _cbSpent(f) + ':' + _cb.en.made.fire + ':' + _cb.kindled;
              o.kindleTwice = cardBattlePlay(f, 'chance', 'kindle', null) + ':' + (_cb.say ? _cb.say.text : '');
              const el0 = g.element; g.element = null; o.noEl = cardBattlePlay(g, 'chance', 'kindle', null) + ':' + (_cb.say ? _cb.say.text : ''); g.element = el0;
              const b = __foe2(a); __enSet(h, ['electric', 'electric', 'electric']); o.field = cardBattlePlay(h, 'chance', 'static_field', null) + ':' + (a.glitched === N) + ':' + (b.glitched > 0 === (_cbHexDist(h, b) <= 2));
              _cb.en.on.set(f, []); _cb.en.used.push('fire'); _cb.en.made = { fire: 1 }; _cbShuffleBack(); o.unmade = _cb.en.pool.length + ':' + _cb.en.used.length + ':' + _cb.en.made.fire; }
            { const { f, g, h, a } = __tc(['capacitor']); CARD_BATTLE.typed = false; __enSet(g, ['electric', 'fire', 'fire']); _cb.en.pool = []; _cb.tc.pool = ['focus', 'cover', 'rally']; _cb.pile = []; _cb.en.hand = []; const lv0 = _cb.inst.level; _cb.inst.level = 4;   /* (the hand's room is the Instinct level's in this suite's older hand) */
              const mv = evoMoveIds(followerMoveDef(g))[0], c0 = cardBattleCost(g, 'move', mv); o.cap = cardBattlePlay(g, 'chance', 'capacitor', null) + ':' + _cb.tc.hand.length + ':' + (cardBattleCost(g, 'move', mv) === c0 - 1) + ':' + g._cbCap;
              __enSet(g, ['electric', 'electric', 'electric']); cardBattlePlay(g, 'move', mv, a); o.capPaid = g._cbCap + ':' + (cardBattleCost(g, 'move', mv) === c0) + ':' + cardBattleEnergyOf(g).length; cardBattleUnorder(g); o.capBack = g._cbCap + ':' + cardBattleEnergyOf(g).length; _cb.inst.level = lv0; }
            { const { f, g, h, a } = __tc(['swap', 'smoke_step']); CARD_BATTLE.typed = false; __enSet(f, ['fire', 'fire']); const pf = Object.assign({}, _cb.slots.get(f)), near = followers.filter(u => u !== f && _cbHexDist(u, f) <= 3).sort((p, q) => _cbHexDist(f, p) - _cbHexDist(f, q))[0], pn = Object.assign({}, _cb.slots.get(near));
              o.swap = cardBattlePlay(f, 'chance', 'swap', null) + ':' + (_cb.slots.get(f).x === pn.x && _cb.slots.get(f).y === pn.y && _cb.slots.get(near).x === pf.x && _cb.slots.get(near).y === pf.y);
              _cb.pushQ = []; o.smoke = cardBattlePlay(f, 'chance', 'smoke_step', null) + ':' + !!(_cb.pushQ || []).find(q => q.t === f && q.n === 2) + ':' + f._cbSmoke;
              const far = { x: f.x + 6, y: f.y }; _cb.slots.set(far, { x: f.x + 6, y: f.y }); o.smokeOk = _cbSmokeOk(far, f) + ':' + _cbSmokeOk(a, g); _cb.slots.delete(far); _cbBlockClear(true); o.smokeOff = !f._cbSmoke; }
            o.N = N; return o; })()`);
        ok(/^true:fire:true:true:1:true$/.test(r.kindle), 'KINDLE: one fire energy on the fire follower, its action point spent, counted as made: ' + r.kindle);
        ok(/^false:.*KINDLE IS ITS TURN$/.test(r.kindleTwice), 'a second KINDLE on it: ' + r.kindleTwice); ok(/^false:.*NO ELEMENT OF ITS OWN$/.test(r.noEl), 'KINDLE on one with no element: ' + r.noEl);
        same(r.field, 'true:true:true', 'JOLT: GLITCHED a turn within 2 hexes'); same(r.unmade, '0:0:0', 'no energy is shuffled into the deck, made or paid (ENERGY FROM INSTINCT, 2026-12-20: the chips are never drawn, the energy paid is gone; it was: made energy left out, one card fewer back than were used)');
        same(r.cap, 'true:3:true:1', 'CAPACITOR: 3 cards drawn, its next Secondary 1 less'); same(r.capPaid.split(':').slice(0, 2).join(':'), '0:true', 'spent by the Secondary ordered: its full cost again after'); same(r.capBack.split(':')[0], '1', 'the order taken back: the 1 less is its own again');
        same(r.swap, 'true:true', 'SWAP: it and the nearest ally traded hexes'); same(r.smoke, 'true:true:true', 'SMOKE STEP: pushed 2 hexes, in smoke'); same(r.smokeOk, 'false:true', 'an enemy far off cannot target it; one beside the unsmoked can'); same(r.smokeOff, true, 'gone at its next turn');
    });
    check('core and BLOSSOM: SHIELD WALL halves the damage on it and the allies beside it till their next turn; INTERCEPT takes the first hit aimed at an ally within 2 hexes, once; QUAKE hits every enemy within 2 hexes and pushes each a hex; BRACE is a block (its action) kept through the next round; BASTION nulls the first two blows and SHREDS each striker; MEND heals the most hurt within 3 hexes a quarter; CLEANSE takes every harmful status off one; RESTORE heals every ally a tenth and gives each 1 energy of its own element; STAND FIRM keeps one at 1 health at least (their effects alone, so CARD_BATTLE.typed off: many cards on one follower in a turn, INSTINCT-BATTLES.md §9.23)', () => {
        const r = J(`(function(){ const o = {}; const N = _cbTurnFrames(1); const hurt = (u, n) => { const h0 = u.health; applyDamage(u, n || 100, __A, null); return h0 - u.health; };
            { const { f, g, h, a } = __tc(['shield_wall', 'intercept', 'quake']); CARD_BATTLE.typed = false; globalThis.__A = a; __enSet(f, ['fire', 'fire', 'fire', 'fire', 'fire', 'fire']);
              const d0 = hurt(f); o.wall = cardBattlePlay(f, 'chance', 'shield_wall', null) + ':' + __near(hurt(f), d0 / 2) + ':' + followers.filter(u => u._cbHalf > 0).every(u => u === f || _cbHexDist(u, f) <= 1);
              _cbBlockClear(true); o.wallOff = __near(hurt(f), d0);
              const ally = followers.find(u => u !== f && _cbHexDist(u, f) <= 2); o.int = cardBattlePlay(f, 'chance', 'intercept', null) + ':' + f._cbIntercept; const hf = f.health, ha = ally.health; hurt(ally); o.intHit = (f.health < hf) + ':' + (ally.health === ha) + ':' + f._cbIntercept; const ha2 = ally.health; hurt(ally); o.intOnce = ally.health < ha2;
              const b = __foe2(a), hp = [a.health, b.health]; _cb.pushQ = []; o.quake = cardBattlePlay(f, 'chance', 'quake', null) + ':' + (a.health < hp[0]) + ':' + ((b.health < hp[1]) === (_cbHexDist(f, b) <= 2)) + ':' + !!(_cb.pushQ || []).find(q => q.t === a && q.n === 1); }
            { const { f, g, h, a } = __tc(['brace', 'bastion']); CARD_BATTLE.typed = false; globalThis.__A = a; __enSet(h, ['core', 'core', 'core']); const R0 = _cb.round;
              o.brace = cardBattlePlay(f, 'chance', 'brace', null) + ':' + !!f._cbBlock + ':' + _cbSpent(f) + ':' + f._cbBraceUntil + ':' + R0; _cbBlockClear(true); o.braceNext = !!f._cbBlock; _cb.round++; _cbBlockClear(true); o.braceEnd = !!f._cbBlock; _cb.round--;
              o.bastion = cardBattlePlay(h, 'chance', 'bastion', null) + ':' + h._cbBastN; const h0 = h.health; hurt(h); hurt(h); o.bastHits = (h.health === h0) + ':' + a.defenseShredded + ':' + h._cbBastN; hurt(h); o.bastThird = h.health < h0; }
            { const { f, g, h, a } = __tc(['mend', 'cleanse', 'restore', 'stand_firm']); CARD_BATTLE.typed = false; __enSet(f, ['fire', 'fire', 'fire', 'fire', 'fire', 'fire', 'fire']); for (const u of followers) { u.maxHealth = 1000; u.health = 900; }
              g.health = 500; o.mend = cardBattlePlay(f, 'chance', 'mend', null) + ':' + Math.round(g.health);
              f._cbQuickAt = 0;   /* (a new round for it: MEND and CLEANSE are QUICK CARDS since 2026-12-29, one a follower a round) */ h.soaked = 50; h.burning = 50; g.slowed = 10; o.cleanse = cardBattlePlay(f, 'chance', 'cleanse', null) + ':' + h.soaked + ':' + h.burning + ':' + g.slowed;
              for (const u of followers) { u.health = 500; _cb.en.on.set(u, []); } __enSet(f, ['ice', 'ice']); _cb.en.made = {}; o.restore = cardBattlePlay(f, 'chance', 'restore', null) + ':' + followers.map(u => Math.round(u.health) + '/' + cardBattleEnergyOf(u).join()).join(' ') + ':' + JSON.stringify(_cb.en.made);
              __enSet(f, ['fire', 'fire']); g.health = 20; o.firm = cardBattlePlay(f, 'chance', 'stand_firm', null) + ':' + g._cbFirm; hurt(g, 500); o.firmHit = Math.round(g.health); _cbBlockClear(true); o.firmOff = !g._cbFirm; for (const u of followers) { u.health = u.maxHealth = 1e6; } }
            o.N = N; return o; })()`);
        same(r.wall, 'true:1:true', 'SHIELD WALL: half on it, the wall on it and its neighbours only'); same(r.wallOff, 1, 'gone at its next turn');
        same(r.int, 'true:2', 'INTERCEPT placed'); same(r.intHit, 'true:true:0', 'the hit on the ally landed on it, once'); same(r.intOnce, true, 'the next hit on the ally lands on the ally');
        same(r.quake, 'true:true:true:true', 'QUAKE: the enemies within 2 hexes hit, each pushed a hex');
        same(r.brace, 'true:true:true:' + (r.brace.split(':')[4] * 1 + 1) + ':' + r.brace.split(':')[4], 'BRACE: a block, its action'); same(r.braceNext, true, 'kept as the next round begins'); same(r.braceEnd, false, 'gone at the end of the next round');
        same(r.bastion, 'true:2', 'BASTION placed'); same(r.bastHits, 'true:' + r.N + ':0', 'two blows did nothing; the striker SHREDDED a turn'); same(r.bastThird, true, 'the third lands (halved)');
        same(r.mend, 'true:650', 'MEND: the most hurt healed 15% (a quarter till 2027-01-02)'); same(r.cleanse, 'true:0:0:10', 'CLEANSE: every status off the one with the most, the other untouched');
        ok(/^true:550\/fire 550\/electric 550\/[a-z]+:\{"fire":1,"electric":1,"[a-z]+":1\}$/.test(r.restore), 'RESTORE: each healed 5% (a tenth till 2027-01-02), each 1 energy of its own element, made: ' + r.restore);
        same(r.firm, 'true:true', 'STAND FIRM on the most hurt'); same(r.firmHit, 1, 'a killing blow leaves it 1'); same(r.firmOff, true, 'gone at its next turn');
    });

    check('the next set in a round played out: INFERNO LASH dropped on the enemy holds the twist and gives the basic order, and the hit at END TURN burns it; a card that did its work at once (QUAKE) cannot be taken back, one whose effect waits (INTERCEPT, BRACE) can, its energy and action point back', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['inferno_lash', 'intercept', 'brace', 'quake']); __enSet(f, ['fire', 'fire', 'fire', 'fire', 'fire']); __enSet(h, ['core']);
            o.lash = cardBattlePlay(f, 'chance', 'inferno_lash', a) + ':' + __held(f, 'inferno_lash') + ':' + _cb.orders.filter(x => x.f === f).map(x => x.kind).join();
            o.quake = cardBattlePlay(g, 'chance', 'quake', null) + ':' + cardBattleTcPlaced(g).join();
            o.int = cardBattlePlay(h, 'chance', 'intercept', null) + ':' + cardBattleTcPlaced(h).join() + ':' + cardBattleTcRefund(h, 'intercept') + ':' + h._cbIntercept + ':' + cardBattleEnergyOf(h).length + ':' + _cb.en.hand.length;
            o.brace = cardBattlePlay(h, 'chance', 'brace', null) + ':' + _cbSpent(h) + ':' + cardBattleTcRefund(h, 'brace') + ':' + !!h._cbBlock + ':' + _cbSpent(h);
            cardBattlePlay(g, 'basic', null, a); cardBattlePlay(h, 'basic', null, a); cardBattleEndTurn(); __playOut(); o.burned = a.burning > 0; return o; })()`);
        same(r.lash, 'true:true:basic', 'INFERNO LASH held on the Brawler, its basic order given'); same(r.quake, 'true:', 'QUAKE: done at once, nothing to take back');
        same(r.int, 'true:intercept:true:0:1:0', 'INTERCEPT taken back: the mark off, the energy paid back on it (on it before this round: only this round\'s goes to your hand, 2026-12-19; §9.13 had it to the hand)'); same(r.brace, 'true:true:true:false:false', 'BRACE taken back: no block, its action point its own');
        same(r.burned, true, 'the play-out: the lashed enemy BURNED');
    });

    group('THE ROBOTS\' CARDS (js/circuitcards.js; docs/FACILITY-CIRCUIT.md §4, stage RI; the owner, 2026-12-12: "Create Robot cards battles with all instincts and class cards just no class users now")');
    run('CIRCUIT_DECK88.on = false;');   // (the robots' OWN decks and plans here; till the tournament they play DOUBLE EIGHT's three: tests/deck88.js)
    run(`globalThis.__rob = (id, forms) => { const r = __deck(3); CARD_BATTLE.speedRound = true; const f = followers[0], a = r.a; a.health = 0; a.dead = true; const def = CIRCUIT.robots.find(d => d.id === id); const L = [];
            (forms || def.forms).forEach((fm, i) => { const R = circuitRival(fm, def.level, [f.x, f.y]); R.health = R.maxHealth = 1e6; R.circuitRobot = id; R.canAct = false; _cb.foes.push(R); __put(R, __hexWhere(c => _cbHexDist(followers[i] || f, __at(c)) === 1)); L.push(R); });
            for (const u of followers) { u.health = u.maxHealth = 1e6; } circuitCardsBegin(); _cb.en.hand = ['none', 'none'];   /* (your bank two NEUTRAL, as the opening hand's two energy cards were when these were written: a Mage of yours pays for its basic hit; ENERGY FROM INSTINCT, 2026-12-20, a battle's bank starts empty) */ return { f, R: L[0], S: L[1], L, rob: _cb.rob }; };
        globalThis.__robPlan = (hand, energy, on) => { const B = _cb.rob; B.tc.pool = []; B.en.pool = []; _cbFoePlan(); B.tc.used = []; B.en.used = []; B.tc.dull = []; B.en.dull = []; B.tc.pool = []; B.en.pool = [];   /* (its deck empty again: a SHUFFLE in the plan just made may have filled it, 2026-12-20) */   /* (nothing used or dulled either, once its plan of the old hand is made: with its deck empty its SHUFFLE would bring them back, 2026-12-20) */ for (const [u, els] of (on || [])) B.en.on.set(u, els.slice()); B.tc.hand = (hand || []).slice(); B.en.hand = (energy || []).slice();   /* (ONE DECK, 2026-12-19: the cards named are its hand, its deck empty, so its round's draw brings nothing more; it was: its two draws raised to bring them all) */
            circuitCardsPlan(); return B; };
        globalThis.__robHit = (R, t, mods) => { R._cbModsOn = mods ? mods.map(id => CARD_CHANCE[id]) : null; for (const k of _CB_HARM) t[k] = 0; t.health = t.maxHealth = 1e6; const T0 = _cb.turn; _cb.turn = { who: 'foe', a: R, t0: _cbF(), hit: 0, queue: [] };
            const h0 = t.health; applyDamage(t, 100, R, null, false, false, DMG_HIT_MAIN); const d = h0 - t.health; R._cbModsOn = null; _cb.turn = T0; return d; };`);
    check('ITS DECK: a robot with a deck (Toasty, the Ice Carrier) has its own in a card battle with THE DECK on: its stage 1 deck, rebuilt like the starters (the owner, 2026-12-20): 10 tactic cards, its energy from its forms (2026-12-25) (class cards among them), shuffled; a robot\'s form without a robot, or with THE DECK off, has none (it fights as before)', () => {
        const r = J(`(function(){ const o = {}; { __deck(3); circuitCardsBegin(); o.none = cardBattleDeckState().on + ':' + !!_cb.rob; }
            { const { rob } = __rob('carrier_fire'); const S = circuitCardsState(); o.fire = [S.style, S.order.length === rob.en.order.length && rob.en.order.filter(x => x.circuitRobot).every((a, i) => a === _cb.foes.filter(x => x.circuitRobot)[i]), S.tactic.pool, S.energy.hand[0] === _cb.foes.filter(x => x.circuitRobot)[0].element, rob.tc.pool.filter(id => id === 'heavy_blow').length, S.energy.pool, S.bank].join(); }
            { const { rob } = __rob('carrier_ice'); o.ice = [rob.style, rob.tc.pool.length, rob.tc.pool.indexOf('hold_the_line') >= 0, rob.tc.pool.indexOf('cold_case') >= 0].join(); }
            { __deck(3); CARD_BATTLE.deck = false; const def = CIRCUIT.robots[0]; const R = circuitRival(def.forms[0], 4, [player.x + 2, player.y]); R.circuitRobot = def.id; _cb.foes.push(R); circuitCardsBegin(); o.off = !!_cb.rob; R.dead = true; }
            o.decks = Object.keys(CIRCUIT_DECKS).join() + ':' + CIRCUIT.robots.every(d => !!CIRCUIT_DECKS[d.id]); return o; })()`);
        same(r.none, 'true:false', 'a form of no robot: no robot cards'); same(r.fire, 'fire,true,10,true,2,0,1', 'Toasty: 10 tactic cards in its pile, HEAVY BLOW ×2, no energy in its deck (2026-12-25): its forms in their line\'s order give it, the first one its opening energy');
        same(r.ice, 'ice,10,true,true', 'the Ice Carrier: 10 tactic cards, HOLD THE LINE and COLD CASE among them'); same(r.off, false, 'THE DECK off: none'); same(r.decks, 'carrier_fire,carrier_ice,brak,suds,gravel,salvage,snare,outofoffice,carrier_core,carrier_toxic,carrier_electric,carrier_flux:true', 'every robot has its deck');
    });
    check('ITS ROUND, by your rule (ENERGY FROM INSTINCT, 2026-12-20; ONE DECK, 2026-12-19; the owner, of the robots: "Yes, same rule"): no opening hand, its first round draws its Instinct level, one card, and no energy chip; as its round ends its Instinct level\'s energy comes into its bank (opening with 1 since 2026-12-20, taken out here so the rounds run as written; its level at most since 2026-12-20, over that lost; it was level x 2) and stays there; its tactic cards stay in its hand, nothing in its bank goes to a form on its own, and energy of another element than the form\'s lapses', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire'); rob.en.hand = []; __spRound(); o.draw = [10 - rob.tc.pool.length, rob.en.hand.length + rob.en.used.length, rob.inst.level, rob.tc.hand.length <= 6, rob.en.pool.length].join();
            rob.en.hand = []; circuitCardsRoundEnd(); o.gain = rob.en.hand.length + ':' + _ccBankCap(rob) + ':' + rob.en.hand.every(e => e === 'fire' || e === 'none') + ':' + _cb.log.some(L => /TOASTY · INSTINCT LV 1 · \\+1 ENERGY/.test(L.text));
            const dl = rob.tc.dull.length, h0 = rob.tc.hand.length; __spRound(); o.r2 = (rob.tc.hand.length + rob.tc.dull.length <= Math.max(1, h0) ? 1 : 'held ' + rob.tc.hand.length + ', kept ' + h0 + ', dulled ' + dl + '→' + rob.tc.dull.length) + ':' + rob.inst.level;   /* (2026-12-20: measured by the cap itself: its hand, a card it dulled again this round counted, no more than its level or what it kept; the count of cards drawn varied with what it had played) */   /* (what it drew: up to its level, 1, over what it kept; it read the cards out of the deck less the dulled, which a card it had played or let go in its first round, its bank now opening with 1 elsewhere, threw off, 2026-12-20) */
            rob.tc.hand = ['heavy_blow']; rob.en.hand = ['fire', 'ice']; rob.en.on.set(R, ['ice']); rob.inst.level = 1; const u0 = rob.tc.used.length; circuitCardsRoundEnd(); o.end = [rob.tc.hand.join(), rob.tc.used.length > u0, rob.en.hand.join(), circuitEnergyOf(R).join(), rob.gain.lost].join('|');
            rob.en.hand = []; rob.inst.level = 3; circuitCardsRoundEnd(); o.lv3 = rob.en.hand.length + ':' + _ccBankCap(rob); return o; })()`);
        same(r.draw, '1,0,1,true,0', 'its first round: one card (its Instinct level, 1), no energy chip drawn, its bank empty (its opening 1, since 2026-12-20, taken out here so the rounds run as written: checked in ITS DECK), its pile of cards alone');
        same(r.gain, '1:1:true:true', 'its round over: +1 energy into its bank (its level), of its chips\' elements, its bank holding 1 at most (its level, 2026-12-20); said in the log');
        ok(/^1:1$/.test(r.r2), 'its next round at Instinct 1: drawn only up to its level over what it kept (capped since 2026-12-20; it was one card more), the dulled replaced within the cap: ' + r.r2);
        same(r.end, 'heavy_blow|false|fire,ice||1', 'its tactic card STAYS in its hand; its bank keeps its fire and ice (none to its form on its own; set from outside over its cap), the level\'s one over its cap of 1 lost; the ice on its form (not its element) lapsed');
        same(r.lv3, '3:3', 'at Instinct 3: +3, its bank holding 3 (its level, 2026-12-20; it was 6)');
    });
    check('ITS SHUFFLE, as yours (the owner, 2026-12-20: "Only when the deck is empty"): with a card left in its deck its used cards stay used, whatever its hand holds; once its deck is empty they are shuffled back as its round begins, though a tactic card is in its hand (it was: only with none in its hand); no energy is ever in its deck (2026-12-20)', () => {
        const r = J(`(function(){ const o = {}; const { rob } = __rob('carrier_fire'); rob.opened = true; rob.inst.level = 3; rob.tc.dull = [];   /* (level 3: its hand capped at its level since 2026-12-20, so it has room to draw) */ rob.en.dull = [];
            rob.en.pool = []; rob.en.hand = []; rob.en.used = ['fire']; rob.tc.pool = ['rally']; rob.tc.hand = ['charge']; rob.tc.used = ['heavy_blow']; rob.pile = null; _ccDraw();
            o.left = [rob.tc.used.length, rob.tc.pool.length, rob.tc.hand.join(), rob.en.hand.length].join();
            _ccDraw(); o.empty = [rob.en.used.length, rob.tc.used.length, rob.tc.pool.length + rob.tc.hand.length, rob.tc.hand.indexOf('charge') >= 0, rob.en.pool.length + rob.en.hand.length].join(); return o; })()`);
        same(r.left, '1,0,charge,rally,0', 'a card left in its deck: drawn, no SHUFFLE (its used card stays used), no energy drawn');
        same(r.empty, '0,0,3,true,0', 'its deck empty: the used HEAVY BLOW shuffled back and drawn, its CHARGE still held; the energy it paid is gone, never shuffled in');
    });
    check('ITS BANK AND HAND CAPPED AT ITS INSTINCT LEVEL, as yours (2026-12-20; AGENTS.md, the robots by the player\'s rules): at every level 1 to 6 its round\'s gain fills its bank to its level and no more, a second gain adds nothing (all lost, counted); its draw of many takes its hand to its level and no more, turn after turn; a hand over its level keeps its cards and draws none', () => {
        const r = J(`(function(){ const o = {}; const { rob } = __rob('carrier_fire'); rob.opened = true; const bank = [], hand = [];
            for (let L = 1; L <= 6; L++) { rob.inst.level = L; rob.en.hand = []; rob.en.on.clear(); circuitCardsRoundEnd(); const b1 = rob.en.hand.length; circuitCardsRoundEnd(); bank.push(b1 + '/' + rob.en.hand.length + '/' + rob.gain.lost + '/' + _ccBankCap(rob));
              rob.tc.dull = []; rob.en.dull = []; rob.tc.hand = []; rob.tc.used = []; rob.tc.pool = Array(12).fill(0).map((x, i) => 'c' + i); rob.pile = null; _ccDraw(); const h1 = rob.tc.hand.length; _ccDraw(); hand.push(h1 + '/' + rob.tc.hand.length); }
            rob.inst.level = 2; rob.tc.hand = ['a', 'b', 'c']; rob.tc.pool = ['t1']; rob.pile = null; _ccDraw(); o.over = rob.tc.hand.join() + '/' + rob.tc.pool.length;
            o.bank = bank.join(); o.hand = hand.join(); return o; })()`);
        same(r.bank, '1/1/1/1,2/2/2/2,3/3/3/3,4/4/4/4,5/5/5/5,6/6/6/6', 'its gain: its bank at its level, a second gain all lost');
        same(r.hand, '1/1,2/2,3/3,4/4,5/5,6/6', 'its draw: its hand at its level, a second draw adds none');
        same(r.over, 'a,b,c/1', 'three in its hand at level 2: kept, none drawn');
    });
    check('ITS PLAYS (VANGUARD, Toasty): a form that can strike its prey gets every MODIFY card it can pay for on that hit, a status the one it strikes lacks first, then the strongest, a class card free on its class (HEAVY BLOW on QUILLSTONE, a Brawler), each from its energy, then its hand; one it cannot pay for stays in the hand; it never blocks; at its slot its cards go on the hit it makes and are said (its log line, the card over it)', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f);
            __robPlan(['heavy_blow', 'inferno_lash', 'charge'], ['fire'], [[R, ['fire']]]); const P = rob.plays.get(R); o.mods = P.mods.map(m => m.id).join(); o.left = rob.tc.hand.join() + '|' + rob.tc.dull.join(); o.paid = circuitEnergyOf(R).length + ':' + rob.en.hand.length; o.noBlock = _cb.foePlan.get(R).u;
            const w = circuitCardsSlot(R, f, false); o.slot = (w || '') + ':' + (R._cbModsOn || []).map(C => C.name).join(); o.log = _cb.log.some(L => /TOASTY · HEAVY BLOW · QUILLSTONE · ON ITS HIT/.test(L.text)); return o; })()`);
        same(r.mods, 'inferno_lash,heavy_blow', 'INFERNO LASH first (a status the one it strikes has not: EVERY ROBOT A GAME PLAN, 2026-12-20; it was the strongest first), then HEAVY BLOW (free on its Brawler); CHARGE not: it has not moved'); same(r.left, '|charge', 'CHARGE not played: its energy all spent, it cannot pay for it this round, so it is DULLED, to go at its next round (THE DISCARD, 2026-12-19; it stayed in the hand)');
        same(r.paid, '0:0', 'paid from the hand, then its energy (HAND FIRST, THEN THE RIGHT EDGE, 2026-12-19)'); same(r.noBlock, 1, 'VANGUARD never blocks'); same(r.slot, ':INFERNO LASH,HEAVY BLOW', 'on its hit at its slot'); same(r.log, true, 'said in the log');
    });
    check('A MODIFY CARD\'S SPARK (the owner, 2026-12-19: "I like the pixel dust"; INSTINCT-BATTLES.md §9.36): your MODIFY card laid sparks its follower\'s hex, once, for CARD_SPARK.life frames; an ACTION card does not; a robot\'s MODIFY cards going on its form\'s hit spark that form\'s hex', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __tc(['heavy_blow', 'on_a_roll']); __enSet(f, ['fire', 'fire', 'fire']); __enSet(g, ['fire', 'fire', 'fire']); _cb.sparks = []; const hk = u => { const q = _cbSq(u), c = cardHex(q[0], q[1]); return cardHexKey(c[0], c[1]); };
            o.mod = [_cbTcPlace(f, 'heavy_blow', a, null), cardBattleSparks().length, cardBattleSparks().length && cardHexKey(cardBattleSparks()[0].x, cardBattleSparks()[0].y) === hk(f)].join();
            o.act = [tacticType('on_a_roll'), _cbTcPlace(g, 'on_a_roll'), cardBattleSparks().length].join();
            const f0 = frame; frame = f0 + CARD_SPARK.life; o.gone = cardBattleSparks().length; frame = f0;
            const { f: y, R, rob } = __rob('carrier_fire'); __nextTo(R, y); _cb.sparks = []; __robPlan(['heavy_blow'], ['fire'], [[R, ['fire']]]); o.robPlan = cardBattleSparks().length; circuitCardsSlot(R, y, false);
            o.rob = [cardBattleSparks().length, cardBattleSparks().length && cardHexKey(cardBattleSparks()[0].x, cardBattleSparks()[0].y) === hk(R)].join(); return o; })()`);
        same(r.mod, 'true,1,true', 'HEAVY BLOW laid: a spark on its follower\'s hex'); same(r.act, 'action,true,1', 'ON A ROLL (an ACTION card): no spark'); same(r.gone, 0, 'gone after its half second');
        same(r.robPlan, 0, 'a robot\'s plan sparks nothing'); same(r.rob, '1,true', 'its MODIFY cards on its form\'s hit: a spark on that form\'s hex');
    });
    check('HAND FIRST, THEN THE RIGHT EDGE (the owner, 2026-12-19: "Attacks and cards use unequipped energy from hand first then the energy nearest to the right edge of the equipped energy"; "Attacks + cards: hand first"): a cost is paid from the hand first, then from the follower\'s first cards (index 0, the plate\'s right edge); a card asking its element takes it from the hand if there, else its nearest the right edge; taken back, each card goes back to its place; a robot pays the same way', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __tc(['corrode']); const c = cardBattleCost(f, 'chance', 'corrode'); o.c = c;
            __enSet(f, ['electric', 'fire', 'toxic']); _cb.en.hand = ['ice']; o.plan = JSON.stringify(cardBattlePayPlan(f, 'chance', 'corrode'));
            const p = _cbEnPay(f, 'chance', 'corrode'); o.paid = p.join() + '|' + p.hand.join() + '|' + _cb.en.hand.join() + '|' + cardBattleEnergyOf(f).join();
            _cbEnRefund(f, p); o.back = _cb.en.hand.join() + '|' + cardBattleEnergyOf(f).join();
            o.ask = [tacticNeedsOwn('res_warp_field'), tacticOwnCount('res_warp_field'), cardBattleCost(f, 'chance', 'res_warp_field')].join(); __enSet(f, ['fire', 'flux', 'fire', 'flux']); _cb.en.hand = ['fire', 'fire']; o.askPlan = JSON.stringify(cardBattlePayPlan(f, 'chance', 'res_warp_field'));
            _cb.en.hand = ['flux', 'fire']; o.askHand = JSON.stringify(cardBattlePayPlan(f, 'chance', 'res_warp_field'));
            __enSet(g, ['electric', 'electric']); _cb.en.hand = ['ice']; const n = cardBattleCost(g, 'basic', null); o.basic = n + ':' + JSON.stringify(cardBattlePayPlan(g, 'basic', null)) + ':' + _cbEnFromHand(g, 'basic', null, n);
            const { R, rob } = __rob('carrier_fire'); rob.en.hand = ['ice', 'fire']; rob.en.on.set(R, ['fire', 'water']); const rp = _ccPay(R, 3, null); o.rob = rp.join() + '|' + rob.en.hand.join() + '|' + circuitEnergyOf(R).join();
            return o; })()`);
        same(r.c, 2, 'CORRODE costs the Brawler 2');
        same(r.plan, '{"n":2,"hand":[0],"on":[0]}', 'the hand\'s card first, then its first card (the right edge)');
        same(r.paid, 'ice,electric|ice||fire,toxic', 'paid: the hand\'s ice, then its electric; fire and toxic stay');
        same(r.back, 'ice|electric,fire,toxic', 'taken back: each in its place');
        same(r.ask, ',1,3', 'WARP FIELD (a RESONANCE card) asks no element (the owner, 2026-12-25; it asked 2 flux), 3 on a Brawler');
        same(r.askPlan, '{"n":3,"hand":[0,1],"on":[0]}', 'any energy: the hand\'s two fire, then its first (the right edge)');
        same(r.askHand, '{"n":3,"hand":[0,1],"on":[0]}', 'the hand\'s two, whatever they are, then its first');
        same(r.basic, '1:{"n":1,"hand":[0],"on":[]}:1', 'a Mage\'s basic hit (1): the hand\'s card, its own kept; the tab says 1 FROM BANK');
        same(r.rob, 'ice,fire,fire||water', 'a robot (2026-12-19): the hand first (another element\'s before its own), then its form\'s first card');
    });
    check('THIS ROUND\'S ENERGY AND RESET (the owner, 2026-12-19: "Make sure you only return energy that was placed this turn with reset button"; "you should be able to rearrange them"): energy attached this round is marked; slid along the row it keeps its mark; RESET gives it back to the hand and only it, even when an order had spent it; RESET shows with only that to give back; a tactic card taken back gives its hand\'s and this round\'s energy to the hand, the older back on it; END TURN ends the round\'s marks', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __tc(['corrode', 'corrode']); __enSet(g, ['electric', 'electric', 'electric']); _cb.en.hand = ['ice', 'fire'];
            o.can0 = cardBattleResetCan(g); o.att = cardBattleAttach('ice', g); o.fresh = cardBattleEnergyFresh(g).join() + '|' + cardBattleEnergyOf(g).join() + '|' + cardBattleResetCan(g);
            o.move = [cardBattleEnergyMove(g, 3, 0), cardBattleEnergyOf(g).join(), cardBattleEnergyFresh(g).join(), cardBattleEnergyMove(g, 0, 0)].join('|');
            o.reset = cardBattleResetUnit(g); o.after = _cb.en.hand.slice().sort().join() + '|' + cardBattleEnergyOf(g).join() + '|' + cardBattleEnergyFresh(g).length + '|' + cardBattleResetCan(g); o.say = _cb.say && _cb.say.text;
            _cb.en.hand = ['ice']; cardBattleAttach('ice', g); cardBattleEnergyMove(g, 3, 0); o.ord = cardBattlePlay(g, 'basic', null, a); o.spent = cardBattleEnergyOf(g).join() + '|' + cardBattleEnergyFresh(g).length;
            o.reset2 = cardBattleResetUnit(g); o.after2 = _cb.en.hand.join() + '|' + cardBattleEnergyOf(g).join() + '|' + _cb.orders.length;
            __enSet(f, ['fire', 'fire', 'fire']); _cb.en.hand = ['ice', 'fire']; cardBattleAttach('fire', f); cardBattleEnergyMove(f, 3, 0); o.tc = _cbTcPlace(f, 'corrode', a, null); o.tcPaid = _cb.en.hand.join() + '|' + cardBattleEnergyOf(f).join();
            o.tcBack = cardBattleTcRefund(f, 'corrode'); o.tcAfter = _cb.en.hand.slice().sort().join() + '|' + cardBattleEnergyOf(f).join() + '|' + cardBattleEnergyFresh(f).length;
            __enSet(f, ['fire', 'fire']); _cb.en.hand = ['ice', 'toxic']; cardBattleAttach('toxic', f); _cbTcPlace(f, 'corrode', a, null); cardBattleTcRefund(f, 'corrode'); o.tcOld = _cb.en.hand.join() + '|' + cardBattleEnergyOf(f).join() + '|' + cardBattleEnergyFresh(f).join();
            _cbTcPlacedClear(); o.ended = cardBattleEnergyFresh(f).length + ':' + cardBattleResetCan(f); return o; })()`);
        same(r.can0, false, 'nothing to take back: no RESET'); same(r.att, true, 'ice attached to the Mage');
        same(r.fresh, '3|electric,electric,electric,ice|true', 'this round\'s: the ice, its fourth (the left end); RESET with only that');
        same(r.move, 'true|ice,electric,electric,electric|0|false', 'slid to the right edge, its mark with it; onto its own place, nothing');
        same(r.reset, true, 'RESET'); same(r.after, 'fire,ice|electric,electric,electric|0|false', 'the ice back in the hand, the three from before stay');
        ok(/RESET · 1 ENERGY TO YOUR BANK/.test(r.say || ''), 'said: ' + r.say);
        same(r.ord, true, 'its basic hit ordered'); same(r.spent, 'electric,electric,electric|0', 'paid with this round\'s ice (at the right edge, the hand empty)');
        same(r.reset2, true, 'RESET'); same(r.after2, 'ice|electric,electric,electric|0', 'the order out, the ice back in the hand, not on it');
        same(r.tc, true, 'CORRODE placed'); same(r.tcPaid, '|fire,fire,fire', 'paid: the hand\'s ice, then this round\'s fire at the right edge');
        same(r.tcBack, true, 'taken back'); same(r.tcAfter, 'fire,ice|fire,fire,fire|0', 'its hand\'s ice and this round\'s fire to the hand (2026-12-05: "returned to the hand"), the older fire stays');
        same(r.tcOld, 'ice|fire,fire,toxic|2', 'paid with the hand\'s ice and an older fire: the ice to the hand, the fire back on it in its place, this round\'s toxic still marked');
        same(r.ended, '0:false', 'the round played out: no marks, nothing for RESET');
    });
    check('THE RESONANCE WAVE (the owner, 2026-12-19: "the whole field gets a digital wave"; the drafts approved): WARP FIELD put on the field starts a wave from its follower over the whole field, in flux\'s colour; each of your rounds after begins with a smaller one, 3 hexes out; each lasts its life', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __tc(['res_warp_field']); _cb.en.hand = ['flux', 'flux', 'flux']; _cb.waves = [];
            o.played = _cbTcPlace(f, 'res_warp_field'); const w = cardBattleWaves(); o.w = w.length + ':' + (w[0] && w[0].col === energyColor('flux')) + ':' + (w[0] && w[0].small) + ':' + (w[0] && w[0].out > 3);
            const q = _cbSq(f), h = cardHex(q[0], q[1]); o.from = !!w[0] && Math.hypot(w[0].x - h[0], w[0].y - h[1]) < 0.01;
            const f0 = frame; frame = f0 + RESONANCE_WAVE.life; o.gone = cardBattleWaves().length; frame = f0;
            __spRound(); const w2 = cardBattleWaves().filter(x => x.small); o.round = w2.length + ':' + (w2[0] && w2[0].out) + ':' + (w2[0] && w2[0].col === energyColor('flux'));
            _cb.res = null; _cb.waves = []; __spRound(); o.none = cardBattleWaves().length; return o; })()`);
        same(r.played, true, 'WARP FIELD played'); same(r.w, '1:true:false:true', 'one wave, flux\'s colour, the whole field'); same(r.from, true, 'from its follower\'s hex'); same(r.gone, 0, 'gone after its life');
        same(r.round, '1:3:true', 'the next round: a smaller one, 3 hexes out, the same colour'); same(r.none, 0, 'none on the field: no wave');
    });
    check('ITS CARDS ON THE BLOW: a MODIFY card on a robot form\'s hit acts on one of yours as yours do on its forms (HEAVY BLOW ×1.5, RAW POWER ×1.5 and no status, INFERNO LASH BURNING); a robot form\'s BACKLASH reads a blow of yours on it; HOLD THE LINE on its forms stops a blow of yours', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f);
            const plain = __robHit(R, f, null), raw = __robHit(R, f, ['raw_power']); R._cbModsOn = [CARD_CHANCE.heavy_blow]; const m = cardBattleMod(R, f, DMG_HIT_MAIN); R._cbModsOn = null; const ev = f.evolved; f.evolved = 'seeper'; _cb.pushQ = []; __robHit(R, f, ['heavy_blow']); o.k = [m && m.mult, Math.round(raw / plain * 100), (_cb.pushQ || []).some(q => q.t === f)].join(); f.evolved = ev; _cb.pushQ = []; __robHit(R, f, ['heavy_blow']); o.golem = equipSubclassOf(f) + ':' + (_cb.pushQ || []).some(q => q.t === f); _cb.pushQ = [];   /* (pushed: a Seeper; the Quillstone __deck gives is a GOLEM since 2026-12-25, and HEAVY BLOW's 1 hex does not move a GOLEM, SETTLED WEIGHT) */
            __robHit(R, f, ['inferno_lash']); o.burn = f.burning > 0; for (const k of _CB_HARM) f[k] = 0; __robHit(R, f, ['inferno_lash', 'raw_power']); o.rawBurn = f.burning > 0;
            R._cbHitRound = 0; applyDamage(R, 10, f, null, false, false, DMG_HIT_MAIN); o.struck = R._cbHitRound === _cb.round;
            R._cbTeamShield = true; const h0 = R.health; applyDamage(R, 1000, f, null, false, false, DMG_HIT_MAIN); o.shield = (h0 - R.health) + ':' + R._cbTeamShield; return o; })()`);
        same(r.k, '1.5,150,true', 'HEAVY BLOW ×1.5 on one of yours (all physical, so its armour has its say) and it is pushed; RAW POWER ×1.5'); same(r.golem, 'golem:false', 'HEAVY BLOW\'s push of 1 on a GOLEM: not moved (SETTLED WEIGHT)'); same(r.burn, true, 'INFERNO LASH: BURNING'); same(r.rawBurn, false, 'with RAW POWER: no status');
        same(r.struck, true, 'its form was hit (BACKLASH)'); same(r.shield, '0:false', 'HOLD THE LINE stopped your blow, spent');
    });
    check('A BLOCKED ATTACK (the owner, 2026-12-20: "if it\'s the enemy or whatever blocks your attack then you lose any modify instances and energy"; "What the attack cost", "No effect, no Instinct", partly blocked "Blocked"): a blow on a blocker has no MODIFY card\'s effect (no ×, no status), AMPED\'s next hits gone, and the attack\'s Instinct (its element and its MODIFY cards\' counts) taken back once, a level lost if it must be; a PIERCE beats the block and keeps all; the same for a robot\'s form on one of yours blocking', () => {
        const r = J(`(function(){ const o = {}; const I0 = CARD_BATTLE.instinct; CARD_BATTLE.instinct = true; const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f);
            const yH = (mods, blk, T) => { R._cbBlock = blk; for (const k of _CB_HARM) R[k] = 0; R.health = R.maxHealth = 1e6; const T0 = _cb.turn; const TT = T || { who: 'act', f, kind: 'basic', mods: mods ? mods.map(id => CARD_CHANCE[id]) : undefined, held: true, instK: 'basic', instId: null, instAct: 'basic', instActId: null, instLanded: true }; _cb.turn = TT; f._cbModsOn = TT.mods || null;
                const h0 = R.health; applyDamage(R, 100, f, null, false, false, DMG_HIT_MAIN); const d = h0 - R.health; f._cbModsOn = null; _cb.turn = T0; R._cbBlock = false; return d; };
            const open = yH(null, false), openAmp = yH(['amped'], false), blk = yH(null, true), blkAmp = yH(['amped'], true);
            o.mine = [Math.round(openAmp / open * 100), Math.round(blkAmp / blk * 100), blk < open].join();
            yH(['seep'], false); o.seepOpen = R.toxicWeakened > 0; yH(['seep'], true); o.seepBlk = R.toxicWeakened > 0; yH(['inferno_lash'], true); o.burnBlk = R.burning > 0;
            const I = _cb.inst, slot = () => I.arc.cards.filter(c => c.f === f).length + '/' + ((I.arc.acts.get(f) || {}).attack | 0) + (I.arc.paid.attack ? '*' : ''); I.level = INSTINCT.start; I.ticks = 0; I.arc = null; instinctAction(f, 'chance', 'amped'); instinctAction(f, 'basic', null); const t0 = I.ticks + ':' + slot();
            const T = { who: 'act', f, kind: 'basic', mods: [CARD_CHANCE.amped], held: true, instK: 'basic', instId: null, instAct: 'basic', instActId: null, instLanded: true }; f._cbAmp = 2; f._cbAmpSet = T;
            yH(null, true, T); o.inst = [t0, I.ticks, slot(), f._cbAmp, T.blocked].join(':'); yH(null, true, T); o.once = I.ticks + ':' + slot();
            I.level = INSTINCT.start; I.ticks = INSTINCT.perLevel - 1; I.arc = null; instinctAction(f, 'chance', 'amped'); instinctAction(f, 'basic', null); o.up = I.level + ':' + I.ticks; yH(null, true, { who: 'act', f, kind: 'basic', instK: 'basic', instId: null, instAct: 'basic', instActId: null, instLanded: true }); o.drop = I.level + ':' + I.ticks;
            I.level = INSTINCT.start; I.ticks = 0; I.arc = null; instinctAction(f, 'chance', 'pierce'); instinctAction(f, 'basic', null); const pp = yH(['pierce'], true, { who: 'act', f, kind: 'basic', mods: [CARD_CHANCE.pierce], held: true, instK: 'basic', instId: null, instAct: 'basic', instActId: null, instLanded: true }); o.pierce = (pp >= open * 0.99) + ':' + ((I.level - INSTINCT.start) * INSTINCT.perLevel + I.ticks >= 1);
            const P0 = CARD_BATTLE.chances.primary; CARD_BATTLE.chances.primary = 0;   /* (no element's own status roll on the robot's open hits: a burn's ½ tick made this count wobble, 2026-12-20) */
            const rI = rob.inst; rI.level = INSTINCT.start; rI.ticks = 0; rI.arc = null; _ccInstCard(R, 'raw_power'); circuitInstAct(R, 'attack'); const r0 = rI.ticks;
            f._cbBlock = false; const ro = __robHit(R, f, null), roRaw = __robHit(R, f, ['raw_power']); f._cbBlock = true; const rb = __robHit(R, f, null), rbRaw = __robHit(R, f, ['raw_power']);
            o.rob = [Math.round(roRaw / ro * 100), Math.round(rbRaw / rb * 100)].join() + ':' + r0 + ':' + rI.ticks; for (const k of _CB_HARM) f[k] = 0; __robHit(R, f, ['seep']); o.robBurn = f.toxicWeakened > 0; f._cbBlock = false;
            o.log = (_cb.log || []).some(L => /BLOCKED BY .*ITS CARDS DO NOTHING · NO INSTINCT/.test(L.text || L)); CARD_BATTLE.chances.primary = P0; CARD_BATTLE.instinct = I0; return o; })()`);
        same(r.mine, '125,100,true', 'yours: AMPED +25% on an open enemy, nothing on a blocker (whose block halves the hit)'); same(r.seepOpen, true, 'SEEP poisons an open enemy'); same(r.seepBlk, false, 'blocked: no poison'); same(r.burnBlk, true, 'INFERNO LASH makes the hit all fire, which no block stops (2026-12-11): not blocked, it burns');
        same(r.inst, '1:1/1*:0:0/0:0:true', 'its ATTACK match (AMPED and its attack: 1, ARCHETYPES) taken back, its card\'s count and its attack\'s too, AMPED\'s next hits gone'); same(r.once, '0:0/0', 'once an attack'); same(r.up, (J('INSTINCT.start') + 1) + ':0', 'the match had made a level');
        same(r.drop, '1:2', 'a level lost if it must be'); same(r.pierce, 'true:true', 'PIERCE beats the block: its whole hit, its Instinct kept (its slow\'s tick on top)');
        same(r.rob, '150,100:1:0', 'a robot\'s form: RAW POWER ×1.5 on one of yours open, nothing on a blocker; its Instinct tick taken back'); same(r.robBurn, false, 'its SEEP on a blocker: no poison');
        same(r.log, true, 'the log says so');
    });
    check('ACTION CARDS: ON A ROLL (VANGUARD) on a form in reach with no other card to play while another of its forms strikes (2026-12-20; it was on a form that could not strike, which then stood still) is its turn, said at its slot; each of yours it then knocks out adds 25% to its attacks; MARK (HUNTER) on its prey in reach by a form with another striker after it: SHREDDED, its turn', () => {
        const r = J(`(function(){ const o = {}; { let { f, R, S, rob } = __rob('carrier_fire', ['quillstone', 'quillstone']); __nextTo(R, f); __nextTo(S, f); followers.forEach(u => { if (u !== f) __put(u, __hexWhere(c => _cbHexDist(R, __at(c)) >= 4 && _cbHexDist(S, __at(c)) >= 4)); });
            __robPlan(['on_a_roll'], [], [[R, ['fire']], [S, ['fire']]]); const who = [...rob.plays].find(([u, P]) => P.act === 'on_a_roll'); o.act = who ? who[1].act : null; const Rr = who ? who[0] : R; o.word = circuitCardsSlot(Rr, f, false); o.roll = Rr._cbRoll; R = Rr;
            f.health = 5; __nextTo(R, f); applyDamage(f, 100, R, null, false, false, DMG_HIT_MAIN); o.n = R._cbRollN; o.mult = cardBattleSet3Mult(R, followers[1]); }
            { const { f, R, S, rob } = __rob('carrier_ice'); __nextTo(R, f); __nextTo(S, f); f.health = 10; R.baseMoveSpeed = R.moveSpeed = 0.04; S.baseMoveSpeed = S.moveSpeed = 0.02; followers.slice(1).forEach(u => { u.health = u.maxHealth; });
            __robPlan(['mark'], [], [[R, ['ice', 'ice']], [S, ['ice', 'ice']]]); const who = [...rob.plays].find(([u, P]) => P.act === 'mark'); o.mark = !!who; const w = who ? circuitCardsSlot(who[0], f, false) : ''; o.markW = w + ':' + (f.defenseShredded > 0); }
            return o; })()`);
        same(r.act, 'on_a_roll', 'ON A ROLL planned: in reach, no other card, its other form strikes'); same(r.word, 'ON A ROLL', 'its turn, said'); same(r.roll, 0.25, 'its mark');
        same(r.n, 1, 'a knockout of one of yours counted'); same(r.mult, 1.25, '+25% after it'); same(r.mark, true, 'MARK planned by one of the two'); same(r.markW, 'MARK:true', 'its prey SHREDDED, its turn');
    });
    check('HUNTER\'S PREY (the Ice Carrier): every form goes for a slowed one of yours, else the one with least health; a Mage form keeps 1 energy for its basic hit (A MAGE\'S PRIMARY ATTACK COSTS ENERGY) and pays it at its slot, or loses its turn (NO ENERGY); ELEMENTAL SURGE free on its Mage, its cost + 1 on its Brawler', () => {
        const r = J(`(function(){ const o = {}; const { f, R, S, rob } = __rob('carrier_ice'); const g = followers[1], h = followers[2];
            f.health = 9e5; g.health = 5e5; h.health = 8e5; __robPlan([], [], []); o.low = [_cb.foePlan.get(R).prey === g, _cb.foePlan.get(S).prey === g].join();
            h.slowed = 100; h.slowFactor = 0.6; __robPlan([], [], []); o.slow = _cb.foePlan.get(R).prey === h; h.slowed = 0; h.slowFactor = 1;
            o.cost = _ccCost(S, 'elem_surge') + ':' + (_ccCost(R, 'elem_surge') - tacticCost('elem_surge'));
            __nextTo(S, f); _cb.foePlan.get(S).prey = f; rob.plays.set(S, { mods: [], act: null, paid: [] }); rob.en.on.set(S, ['ice']); o.pay = (circuitCardsSlot(S, f, false) || '') + ':' + circuitEnergyOf(S).length;
            rob.plays.set(S, { mods: [], act: null, paid: [] }); o.none = circuitCardsSlot(S, f, false); return o; })()`);
        same(r.low, 'true,true', 'both on the one with least health'); same(r.slow, true, 'a slowed one first'); same(r.cost, '0:1', 'ELEMENTAL SURGE free on RIMESTAR (a Mage), its cost + 1 on FROST MAW');
        same(r.pay, ':0', 'its basic hit paid'); same(r.none, 'NO ENERGY', 'none left: its turn lost');
    });
    check('QUAKE (Brak, GROUND\'s robot, stage 5; the owner, 2026-12-13: "slows all of your followers first, then sinkholes them while they\'re bunched up"): every form goes for one of yours not slowed, PIERCE first on it; its DUSTJAW puts no card on its hits while it saves for SINKHOLE, and gets the hand\'s leftover energy; holding 8 with 2 of yours bunched in reach, SINKHOLE is its turn: both hurt and ROOTED (no MOVE), the pit open', () => {
        const r = J(`(function(){ const o = {}; { const { L, rob } = __rob('brak'); const f = followers[0], g = followers[1], h = followers[2]; f.slowed = 120; g.slowed = 120; h.slowed = 0;
            __robPlan(['pierce', 'heavy_blow', 'backlash'], ['ground', 'ground', 'ground', 'ground'], []); o.style = rob.style; o.prey = L.map(u => { const P = _cb.foePlan.get(u); return P && P.prey === h; }).join();
            const firsts = [...rob.plays.values()].filter(p => p.mods.length).map(p => p.mods[0].id); o.first = firsts.length ? (firsts.indexOf('pierce') >= 0 ? 'pierce' : firsts.join('+')) : 'none';   /* (the one PIERCE goes to whichever form plans first: the faster) */ o.saves = rob.plays.get(L[0]).mods.length + ':' + !rob.plays.get(L[0]).ult; }
            { const { L, rob } = __rob('brak'); rob.en.hand = ['ground']; rob.en.on.set(L[0], ['ground', 'ground', 'ground']); circuitCardsRoundEnd(); o.left = (rob.en.on.get(L[0]) || []).length + ':' + (rob.en.on.get(L[1]) || []).length; }
            { const { L, rob } = __rob('brak'); const D = L[0], f = followers[0], g = followers[1]; __nextTo(D, f); __nextTo(g, f); f.health = g.health = 1e6;
            __robPlan([], [], [[D, ['ground', 'ground', 'ground', 'ground', 'ground', 'ground', 'ground', 'ground']]]); const pl = rob.plays.get(D); o.ult = !!pl.ult + ':' + (rob.en.on.get(D) || []).length;
            const n0 = elementEffects.filter(e => e.type === 'sinkhole').length; o.word = circuitCardsSlot(D, f, false); o.hurt = (f.health < 1e6) + ':' + (g.health < 1e6); o.root = !!f._tsRoot + ':' + !!g._tsRoot;
            o.tiles = techSecondTiles(f, 3); o.pit = elementEffects.filter(e => e.type === 'sinkhole').length - n0; o.log = rob.played.some(p => p.id === 'sinkhole'); techSecondClear(); }
            { const { L, rob } = __rob('brak'); const D = L[0], r0 = GROUND_MOVES.sink.reach; GROUND_MOVES.sink.reach = 1; followers.forEach(u => { const c = __hexWhere(c => _cbHexDist(D, __at(c)) >= 3); if (c) __put(u, c); }); __robPlan([], [], [[D, ['ground', 'ground', 'ground', 'ground', 'ground', 'ground', 'ground', 'ground']]]); o.far = !!rob.plays.get(D).ult; GROUND_MOVES.sink.reach = r0; }   /* (its reach cut to 1 hex for the check: the battle stage's field is too small for one of yours 7 hexes off) */
            return o; })()`);
        same(r.style, 'ground', 'its style'); same(r.prey, 'true,true,true', 'every form on the one not slowed'); same(r.first, 'pierce', 'PIERCE first on it, by the form that plans first'); same(r.saves, '0:true', 'DUSTJAW saves: no card on its hit, no SINKHOLE yet');
        same(r.left, '4:0', 'the leftover energy to DUSTJAW, though it holds the most'); same(r.ult, 'true:0', 'SINKHOLE planned, its price paid'); same(r.word, 'SINKHOLE', 'its turn, said');
        same(r.hurt, 'true:true', 'both hurt'); same(r.root, 'true:true', 'both ROOTED'); same(r.tiles, 0, 'no MOVE'); same(r.pit, 1, 'the pit'); same(r.log, true, 'in its record'); same(r.far, false, 'none of yours in reach: no SINKHOLE');
    });
    check('GRIND (GRAVEL, ROCK\'s robot; the owner, 2026-12-26: "charges and chews"): GRINDSTONE goes for the one of yours nearest it and the others for the same one; hurt, it never blocks; in reach it chews, no BREATHE IN; the spare ROCK energy gathers on it, for FEEDING FRENZY', () => {
        const r = J(`(function(){ const o = {}; { const { L, rob } = __rob('gravel'); const [G, C, A] = L, f = followers[1]; o.forms = L.map(u => u.evolved).join(); __nextTo(G, f); followers.forEach(u => { if (u !== f) { const c = __hexWhere(c => _cbHexDist(G, __at(c)) >= 3); if (c) __put(u, c); } });
            G.health = G.maxHealth * 0.2; __robPlan([], [], [[G, ['rock', 'rock', 'rock']]]); o.style = rob.style + ':' + rob.P.prey; o.prey = L.map(u => _cb.foePlan.get(u).prey === f).join(); o.block = rob.plan.block.has(G); const p = rob.plays.get(G); o.move = !!p.cast; }
            { const { L, rob } = __rob('gravel'); rob.en.hand = ['rock']; rob.en.on.set(L[0], ['rock', 'rock']); circuitCardsRoundEnd(); o.left = (rob.en.on.get(L[0]) || []).length + ':' + (rob.en.on.get(L[1]) || []).length; }
            return o; })()`);
        same(r.forms, 'grindstone,capstone,amberlash', 'his three'); same(r.style, 'rock:grind', 'its style'); same(r.prey, 'true,true,true', 'all on the one nearest GRINDSTONE'); same(r.block, false, 'hurt, it does not block'); same(r.move, false, 'in reach it chews'); same(r.left, '3:0', 'the spare energy to GRINDSTONE');
    });
    check('WARDEN (OUT OF OFFICE, BLOOM\'s robot; §2.8, the owner: "Heals its hurt creatures first and outlasts you; strikes when they are well."): nobody hurt, every form strikes and no healing card goes; one hurt, MEND goes on it before any attack, once, the others strike; STAND FIRM on one nearly out keeps it at 1; RESTORE heals her whole side and gives energy; SEEDFALL is cast for her hurt; her forms\' hits MEND her side, never yours; it all lapses with the round', () => {
        const r = J(`(function(){ const o = {}, bl = n => Array(n).fill('blossom'), acts = rob => [...rob.plays.values()].map(p => p.act).filter(Boolean).join(); const near = (L, f) => { __nextTo(L[0], f); __nextTo(L[2], L[0]); __nextTo(L[1], L[0]); };
            { const { L, rob } = __rob('outofoffice'); near(L, followers[0]); __robPlan(['mend', 'restore', 'stand_firm', 'cleanse'], bl(6), []); o.style = rob.style + ':' + rob.P.prey; o.well = acts(rob); }
            { const { L, rob } = __rob('outofoffice'); near(L, followers[0]); L[2].health = L[2].maxHealth * 0.7; followers[0].health = followers[0].maxHealth * 0.2; const y0 = followers[0].health; __robPlan(['mend', 'mend'], bl(4), []); o.one = acts(rob); const by = L.find(u => rob.plays.get(u).act === 'mend'); o.word = circuitCardsSlot(by, followers[0], false) === 'MEND'; o.up = (L[2].health / L[2].maxHealth).toFixed(2); o.yours = followers[0].health === y0; }
            { const { L, rob } = __rob('outofoffice'); near(L, followers[0]); L[0].health = L[0].maxHealth * 0.2; __robPlan(['stand_firm'], bl(4), []); const by = L.find(u => rob.plays.get(u).act === 'stand_firm'); o.firmBy = !!by; if (by) { circuitCardsSlot(by, followers[0], false); o.firm = !!L[0]._cbFirm; const T0 = _cb.turn; applyDamage(L[0], 1e6, followers[0], null, false, false, DMG_HIT_MAIN); _cb.turn = T0; o.held = L[0].health; _cbFoeBlockClear(true); o.off = !!L[0]._cbFirm; } }
            { const { L, rob } = __rob('outofoffice'); near(L, followers[0]); L[0].health = L[0].maxHealth * 0.8; L[1].health = L[1].maxHealth * 0.8; __robPlan(['restore'], bl(4), []); const by = L.find(u => rob.plays.get(u).act === 'restore'), n0 = L.reduce((n, u) => n + (rob.en.on.get(u) || []).length, 0); if (by) { circuitCardsSlot(by, followers[0], false); } o.all = [(L[0].health / L[0].maxHealth).toFixed(2), (L[1].health / L[1].maxHealth).toFixed(2), L.reduce((n, u) => n + (rob.en.on.get(u) || []).length, 0) - n0].join(); }
            { const { L, rob } = __rob('outofoffice'); near(L, followers[0]); const S = L[1]; S.health = S.maxHealth * 0.5; L[0].health = L[0].maxHealth * 0.5; __robPlan([], [], [[S, bl(6)]]); const c = rob.plays.get(S).cast; o.cast = c ? c.id : 'none'; const h = L[0].health, e = { type: 'buds', x: S.x, y: S.y, radius: 3, by: S }; const m0 = followers[0].health = followers[0].maxHealth * 0.5; budsBeat(e); o.buds = (L[0].health > h) + ':' + (followers[0].health === m0); }
            { const { L } = __rob('outofoffice'); near(L, followers[0]); L[2].health = L[2].maxHealth * 0.5; followers[0].health = followers[0].maxHealth * 0.5; const h = L[2].health, y = followers[0].health; elementMend(L[0]); o.mend = ((L[2].health - h) / L[2].maxHealth).toFixed(2) + ':' + (followers[0].health === y); L[0].health = L[0].maxHealth * 0.5; const g = followers[0]; const was = g.element; g.element = 'blossom'; const h2 = L[0].health; elementMend(g); g.element = was; o.back = L[0].health === h2; }
            o.d = CIRCUIT_DECKS.outofoffice.stages.map(D => Object.values(D.energy).reduce((a, b) => a + b, 0) + '+' + Object.values(D.tactics).reduce((a, b) => a + b, 0)).join(); o.known = CIRCUIT_DECKS.outofoffice.stages.every(D => Object.keys(D.tactics).every(id => CARD_CHANCE[id] && D.tactics[id] <= 3)); return o; })()`);
        same(r.style, 'blossom:nearest', 'its style'); same(r.well, '', 'all well: they strike'); same(r.one, 'mend', 'one MEND for one hurt'); same(r.word, false, 'MEND a QUICK CARD: no turn, its hit follows'); same(r.up, '0.85', 'healed 15% (a quarter till 2027-01-02)'); same(r.yours, true, 'not yours'); same([r.firmBy, r.firm, r.held, r.off].join(), 'true,true,1,false', 'STAND FIRM: held at 1, over with the round');
        same(r.all, '0.85,0.85,3', 'RESTORE: 5% each (a tenth till 2027-01-02), an energy each'); same(r.cast, 'seedfall', 'SEEDFALL for her hurt'); same(r.buds, 'true:true', 'its buds heal her side alone'); same(r.mend, '0.02:true', 'MEND, 2%, her side alone'); same(r.back, true, 'yours heal none of hers'); same(r.d, '10+10,10+11,11+12,12+13', 'her decks'); same(r.known, true, 'every card a card, 3 at most');
    });
    check('COLLECTOR (SIR SALVAGE, METAL\'s robot; the owner, 2026-12-28: "fast at first"): DEADWEIGHT goes for the one of yours nearest it, the others for one that is BLEEDING, else for the same one; nobody blocks, hurt or not; his deck the cut and the hits', () => {
        const r = J(`(function(){ const o = {}; _ci.rec.stages.salvage = 1; { const { L, rob } = __rob('salvage'); const [D, S, A] = L, [f, g] = followers; CARD_BATTLE.foeBlock.on = true;   /* (the game's: enemies block) */ o.forms = L.map(u => u.evolved).join(); const far = (u, n) => { const c = __hexWhere(c => _cbHexDist(D, __at(c)) >= n); if (c) __put(u, c); }; __nextTo(D, f); followers.forEach(u => { if (u !== f) far(u, 3); });
            D.health = D.maxHealth * 0.2; __robPlan([], [], []); o.style = rob.style + ':' + rob.P.prey; o.same = L.map(u => _cb.foePlan.get(u).prey === f).join(); o.block = rob.plan.block.size; g.bleeding = 9999; g.bleedDamage = 0; __robPlan([], [], []); o.cut = L.map(u => _cb.foePlan.get(u).prey === g).join(); o.lead = _cb.foePlan.get(D).prey === f; g.bleeding = 0; } CARD_BATTLE.foeBlock.on = false;
            o.d = [1, 2].map(s => { const T = CIRCUIT_DECKS.salvage.stages[s - 1].tactics; return [T.precision_cut | 0, T.blood_thinner | 0, T.hammered_in | 0, T.brace | 0].join('/'); }).join(); return o; })()`);
        same(r.forms, 'deadweight,silverhood,acceleratorbug', 'his three'); same(r.style, 'metal:wound', 'its style'); same(r.same, 'true,true,true', 'none bleeding: all on the one nearest DEADWEIGHT'); same(r.block, 0, 'hurt, nobody blocks'); same(r.cut, 'false,true,true', 'the others on the bleeding one'); same(r.lead, true, 'DEADWEIGHT still at its nearest'); same(r.d, '2/1/0/0,3/1/0/0', 'his fast decks');
    });
    check('COLLECTOR once you have beaten him twice ("SIR SALVAGE: after 2 wins"; "a longer, defensive game"): each goes for the one that struck it, stays within 2 hexes of where it began, blocks when hurt; his deck FORGE; with the 88 cards of the first stages he plays that way too (HAMMERED IN before a hit: tests/metalcards.js)', () => {
        const r = J(`(function(){ const o = {}; const was = _ci.rec.stages.salvage; _ci.rec.stages.salvage = 3; { const { L, rob } = __rob('salvage'); const [D, S] = L, [f, g] = followers; CARD_BATTLE.foeBlock.on = true; __nextTo(D, f); D.health = D.maxHealth * 0.2; S._cbHitBy = g; __robPlan([], [], []); o.style = [rob.P.prey, rob.P.line, rob.P.forge].join(); o.block = [...rob.plan.block].map(a => a.evolved).join(); o.prey = _cb.foePlan.get(S).prey === g; S._cbHitBy = null; CARD_BATTLE.foeBlock.on = false; }
            CIRCUIT_DECK88.on = true; { const { rob } = __rob('salvage'); o.e88 = rob.P.prey; } CIRCUIT_DECK88.on = false; _ci.rec.stages.salvage = was;
            o.d = [3, 4].map(s => { const T = CIRCUIT_DECKS.salvage.stages[s - 1].tactics; return [T.hammered_in | 0, T.layered_steel | 0, T.battering_ram | 0, T.shrapnel | 0].join('/'); }).join(); o.n = CIRCUIT_DECKS.salvage.stages.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(); o.real = CIRCUIT_DECKS.salvage.stages.every(s => Object.keys(s.tactics).every(id => tacticDef(id) && !tacticDef(id).res)); return o; })()`);
        same(r.style, 'avenge,2,2', 'its longer game'); same(r.block, 'deadweight', 'the hurt one blocks'); same(r.prey, true, 'at the one that struck it'); same(r.e88, 'avenge', 'with the 88 cards too'); same(r.d, '2/2/1/0,2/1/1/1', 'FORGE (HEAT SINK and GRUDGE MATCH for one LAYERED STEEL and one BATTERING RAM at the last, 2027-01-02)'); same(r.n, '10,11,12,13', 'as many cards as the others at each stage'); same(r.real, true, 'cards of the game, no RESONANCE');
    });
    check('TEAM CARDS and INSTINCT: HOLD THE LINE played by the robot from its hand (3 energy): every form shielded till its next round, said; its own Instinct, earned as yours (a harmful status on one of yours 1 tick, a block of its form that holds 1, a SPINE-LEGGED form\'s 2: whole ticks, 2026-12-20), a level every 3, at once, one more card a round off the top (2026-12-19: no kind picked, as yours)', () => {
        const r = J(`(function(){ const o = {}; { const { f, R, S, rob } = __rob('carrier_ice'); __robPlan(['hold_the_line'], ['ice', 'ice', 'ice', 'ice'], []); o.team = [!!R._cbTeamShield, !!S._cbTeamShield, rob.en.hand.length, rob.tc.used.indexOf('hold_the_line') >= 0].join(); o.said = _cb.log.some(L => /ICE CARRIER · HOLD THE LINE · 2 FORMS SHIELDED/.test(L.text));
            __robPlan([], [], []); o.next = !!R._cbTeamShield; }
            { const { f, R, rob } = __rob('carrier_fire'); const rt = () => (rob.inst.level - INSTINCT.start) * INSTINCT.perLevel + rob.inst.ticks; instinctStatus(f, 'burn'); o.status = rt(); R._cbBlock = true; o.sub = equipSubclassOf(R); instinctBlocked(R, f); o.block = rt(); circuitInstTick(2); o.lv = rob.inst.level + ':' + ('picks' in rob.inst) + ':' + _cb.log.some(L => /TOASTY · INSTINCT 2 · DRAWS 2 A ROUND/.test(L.text)); o.yours = cardBattleInstinct().ticks; }
            return o; })()`);
        same(r.team, 'true,true,1,true', 'both forms shielded (its forms beside yours: under threat), 3 energy paid, 1 kept for its Mage\'s basic hit (2026-12-20)'); same(r.said, true, 'said'); same(r.next, false, 'gone at its next round');
        same(r.status, 1, 'a status on one of yours: 1 (whole ticks, 2026-12-20)'); same(r.block, r.sub === 'spinelegged' ? 3 : 2, 'its block held: 1, a SPINE-LEGGED form 2 (' + r.sub + ')'); same(r.lv, '2:false:true', 'level 2 (it starts at 1, as yours): two cards a round off the top, nothing picked (its `picks` removed, 2026-12-20), said in the log'); same(r.yours, 0, 'none of it yours');
    });
    check('A ROUND PLAYED OUT: Toasty\'s QUILLSTONE next to one of yours, HEAVY BLOW in its hand: planned unseen, struck at its slot with the card on it (pushed, ×1.5), the card gone with the round', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f); R.canAct = true; rob.tc.pool = ['heavy_blow']; rob.en.pool = []; rob.en.hand = ['fire'];   /* (its pile its one card, its bank one fire: ENERGY FROM INSTINCT, 2026-12-20; it was its deck's two cards) */
            __spRound(); o.planned = (rob.plays.get(R) || { mods: [] }).mods.map(m => m.id).join() + ':' + cardBattleSpeedOrder().length;
            const re = circuitCardsRoundEnd; circuitCardsRoundEnd = function () { const v = re.apply(this, arguments); if (o.gone === undefined) o.gone = rob.tc.hand.length + ':' + rob.tc.used.indexOf('heavy_blow'); return v; };   /* (read as the round ends: on the hexagon floor the next round's plan had drawn it again by the time the play-out stopped, 2026-12-12) */
            const h0 = f.health; try { cardBattlePlay(followers[1], 'basic', null, R, true); cardBattleEndTurn(); __spOut(); } finally { circuitCardsRoundEnd = re; } o.hit = f.health < h0; o.log = _cb.log.some(L => /HEAVY BLOW · QUILLSTONE · ON ITS HIT/.test(L.text)); o.gone = o.gone || 'no round end'; o.mods = !!R._cbModsOn; return o; })()`);
        same(r.planned, 'heavy_blow:0', 'planned, nothing shown'); same(r.hit, true, 'it struck one of yours'); same(r.log, true, 'with HEAVY BLOW, said'); ok(r.gone.split(':')[0] === '0' && r.gone.split(':')[1] !== '-1', 'spent: ' + r.gone); same(r.mods, false, 'off it after its turn');
    });

    // STAGE R4 (2026-12-20; the owner: "make sure that the robots are utilizing their full kit when it comes to battles"): a robot's forms cast their Secondaries and Ultimates, by your rules
    run(`globalThis.__robBunch = (R) => { const Y = followers.slice(0, 3), g0 = Y[0]; __put(g0, __hexWhere(c => _cbHexDist(R, __at(c)) === 1)); __put(Y[1], __hexWhere(c => _cbHexDist(g0, __at(c)) === 1 && _cbHexDist(R, __at(c)) <= 2)); __put(Y[2], __hexWhere(c => _cbHexDist(g0, __at(c)) === 1 && _cbHexDist(R, __at(c)) <= 2)); for (const u of Y) { u.maxHealth = u.health = 1e5; for (const k of _CB_HARM) u[k] = 0; } return Y; };
        globalThis.__robEmpty = (rob) => { rob.tc.pool = []; rob.en.pool = []; rob.tc.hand = []; rob.en.hand = []; };
        globalThis.__robCast = (R, rob, kind, id, prey, Y, each) => { const B = _ccAim(R, kind, id, prey, Y); _cb.turn = { who: 'foe', a: null, t0: _cbF(), hit: 0, queue: [R], run: false }; rob.plays.set(R, { mods: [], act: null, paid: [], cast: { kind, id, aim: B.aim, n: B.n }, castPaid: [] }); _cbNextFoe(); const on = !!(_cb.turn && _cb.turn.cast); for (let n = 0; n < 1500 && _cb.turn && _cb.turn.who === 'foe' && (_cb.turn.cast || _cb.turn.a === R); n++) { _simStep(false); if (each) each(); } return on; };`);
    check('R4, ITS PLAN: a robot\'s form with the energy for its Secondary or Ultimate and your followers in its shape plans it at the round\'s start, paid then from its energy as yours is; one of yours alone is enough for an Ultimate when you have one standing; CHANNELER saves its energy off its surge (no cast on round 2); played out, the cast goes off at its slot through your followers\' own code, hurting yours, the log naming it', () => {
        const r = J(`(function(){ const o = {};
            { const { R, rob } = __rob('carrier_fire'); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); __robEmpty(rob); rob.en.on.set(R, Array(8).fill('fire'));
              __spRound(); const P = rob.plays.get(R), c = P && P.cast; o.plan = !!c && c.n >= 2 && circuitEnergyOf(R).length === 8 - cardBattleCost(R, c.kind, c.id);
              const name = c ? (_cbAllCards(R).find(k => k.kind === c.kind && (k.id || null) === (c.id || null)) || {}).name : '?'; o.name = name;
              const cp = CARD_BATTLE.chances.primary; CARD_BATTLE.chances.primary = 0;   /* (no stun from your follower's hit before its slot: a stun landed before its slot costs it its turn, and since the quicker play-out of 2026-12-20 one has not worn off by then) */
              try { cardBattlePlay(Y[1], 'basic', null, R, true); cardBattleEndTurn(); __spOut(); } finally { CARD_BATTLE.chances.primary = cp; } o.hurt = Y.filter(u => u.health < 1e5).length; o.log = cardBattleLog().some(t => t.indexOf('QUILLSTONE \u00b7 ' + name) >= 0); cardBattleReset(); }
            { const { R, rob } = __rob('carrier_fire'); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); __robEmpty(rob); rob.en.on.set(R, Array(8).fill('fire')); o.one = !!_ccCast(rob, R, { mods: [], act: null, paid: [] }, Y[0], [Y[0]], 'ult'); cardBattleReset(); }
            { const { L, rob } = __rob('carrier_electric'); TECH_SECOND.on = true; for (const a of L) a.canAct = true; __robBunch(L[1]); __robEmpty(rob); for (const a of L) rob.en.on.set(a, Array(Math.max(0, _ccUltCost(a) - 1)).fill('electric')); rob.save = { form: L[1], since: 99 }; __spRound(); o.surge = _cb.round + ':' + [...rob.plays.values()].filter(P => P.cast).length; cardBattleReset(); }   /* (its battery a card short of its Ultimate: it saves, 2026-12-20; it saved by the clock) */
            return o; })()`);
        same(r.plan, true, 'a cast planned and paid'); ok(r.hurt >= 2, 'played out: ' + r.hurt + ' of yours hurt by ' + r.name); same(r.log, true, 'the log names it');
        same(r.one, true, 'one of yours standing: its Ultimate on that one'); same(r.surge, '2:0', 'CHANNELER: none while it saves (its battery short of its Ultimate)');
    });
    check('R4, ITS OWN SIDE: a robot\'s cast acts for the robots\' side through the game\'s own code (js/helpers.js sideAct, sideActOn): JELLY SHIELDS shields its own forms, never yours; ICE RINK slows and chills yours and not itself; DRIFT SLASH slashes yours; FAULTLINE runs under the floor (the battle goes on while it is under) and its spikes hurt yours; ABSOLUTE ZERO holds yours (no order for a held one, the battle not over) and lets them go; SHARD VORTEX\'s pull counts once a turn for its Instinct, not every frame', () => {
        const r = J(`(function(){ const o = {};
            { const { R, rob } = __rob('carrier_core', ['jellyram', 'hornshell']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); const on = __robCast(R, rob, 'ult', null, Y[0], Y); o.jelly = [on, !!R.jellyShield, !!_cb.foes[1].jellyShield, Y.some(u => u.jellyShield)].join(); cardBattleReset(); }
            { const { R, rob } = __rob('carrier_ice', ['igloo']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); const on = __robCast(R, rob, 'ult', null, Y[0], Y); o.rink = [on, Y.filter(u => u.health < 1e5).length, Y.filter(u => u.slowed > 0).length, R.health === R.maxHealth].join(); cardBattleReset(); }
            { const { R, rob } = __rob('carrier_electric', ['hovershell']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); const on = __robCast(R, rob, 'ult', null, Y[0], Y); o.drift = [on, Y.filter(u => u.health < 1e5).length].join(); cardBattleReset(); }
            { const { R, rob } = __rob('carrier_fire', ['thermite']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); let under = false, act = true; const on = __robCast(R, rob, 'ult', null, Y[0], Y, () => { if (R.untargetable && R._fault) { under = true; act = act && cardBattleActive(); } }); o.fault = [on, under, act, Y.filter(u => u.health < 1e5).length >= 1, !R._fault].join(); cardBattleReset(); }
            { const { R, rob } = __rob('carrier_flux', ['mimic']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); const t0 = rob.inst.level * 3 + rob.inst.ticks; const on = __robCast(R, rob, 'ult', null, Y[0], Y); o.vortex = [on, Y.filter(u => u.health < 1e5).length].join(); o.inst = rob.inst.level * 3 + rob.inst.ticks - t0; cardBattleReset(); }
            { const { R, rob } = __rob('carrier_ice', ['maw']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); const on = __robCast(R, rob, 'ult', null, Y[0], Y); const held = Y.filter(u => u._swallowedBy === R);
              __robEmpty(rob); __spRound(); o.swallow = [on, held.length >= 1, held.every(u => cardBattlePlay(u, 'basic', null, R, true) === false), cardBattleActive()].join();
              for (let k = 0; k < 3 && held.some(u => u._swallowedBy); k++) { const free = Y.filter(u => !u._swallowedBy); if (free.length) cardBattlePlay(free[0], 'basic', null, R, true); else _cb.orders.length = 0; cardBattleEndTurn(); __spOut(); __spRound(); }
              o.out = held.every(u => !u._swallowedBy && !u.untargetable); cardBattleReset(); }
            return o; })()`);
        same(r.jelly, 'true,true,true,false', 'JELLY SHIELDS: it and its other form shielded, none of yours'); same(r.rink, 'true,3,3,true', 'ICE RINK: 3 of yours chilled and slowed, it unhurt');
        same(r.drift, 'true,3', 'DRIFT SLASH: 3 of yours slashed'); same(r.fault, 'true,true,true,true,true', 'FAULTLINE: under the floor, the battle on, yours hurt, surfaced');
        same(r.vortex, 'true,3', 'SHARD VORTEX: 3 of yours'); ok(r.inst <= 3, 'its Instinct ' + r.inst + ' ticks: a tick for each of yours pulled, once (whole ticks since 2026-12-20; it was 15 when every frame\'s pull counted)');
        same(r.swallow, 'true,true,true,true', 'ABSOLUTE ZERO: held, no order for one held, the battle on'); same(r.out, true, 'let go');
    });

    check('PASSING BY FOR EVERY SINGLE-TARGET ATTACK, THE ROBOTS\' SIDE (2026-12-20; AGENTS.md, by the player\'s rules): a robot\'s form\'s single-target Secondary or Ultimate planned at one of yours that passed through its reach this round and now stands out of it: cast from where it stands, ACCURACY then INTELLIGENCE, struck where yours now stands (STRIKES AS IT PASSES), a miss lands nothing', () => {
        const r = J(`(function(){ const o = {}; const poisoned = (f, a) => _CB_HARM.some(k => a[k] > 0), eaten = (f, a) => a._swallowedBy === f;
            /* a robot's form: its cast planned at one of yours that then left its reach */
            const rob1 = (form, kind, id, near, far, roll, hit) => { const { R, rob } = __rob('carrier_toxic', [form]); TECH_SECOND.on = true; if (typeof techSecondClear === 'function') techSecondClear(); R.canAct = true; R.ultimateCharge = 100; __robEmpty(rob);
                const y = followers[0]; for (const k of _CB_HARM) y[k] = 0; for (const u of followers.slice(1)) __put(u, __hexWhere(c => _cbHexDist(R, __at(c)) >= 8) || _cbSq(u));
                const s0 = __hexWhere(c => _cbHexDist(R, __at(c)) === near), s1 = __hexWhere(c => _cbHexDist(R, __at(c)) === far); if (!s0 || !s1) return 'no room';
                _cb.playing = true; _cb.trail = new Map([[y, [s0.slice()]]]); __put(y, s1); const n0 = cardBattleLog().length; CARD_BATTLE.deal.rnd = () => roll;
                _cb.turn = { who: 'foe', a: null, t0: _cbF(), hit: 0, queue: [R], run: false, speed: true }; rob.plays.set(R, { mods: [], act: null, paid: [], cast: { kind, id, aim: y, n: 1 }, castPaid: [] });
                let on = false; try { _cbNextFoe(); on = !!(_cb.turn && _cb.turn.cast); for (let n = 0; n < 900 && _cb.turn && _cb.turn.who === 'foe' && (_cb.turn.cast || _cb.turn.a === R); n++) _simStep(false); } finally { CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0); const out = [on, hit(R, y), L.some(x => /STRIKES AS IT PASSES/.test(x)), L.some(x => /MISSES/.test(x))].join(); _cb.playing = false; _cb.trail = null; return out; };
            o.robThread = rob1('blightspider', 'move', 'toxic_thread', 3, 6, 0.05, poisoned); cardBattleReset();
            o.robThreadMiss = rob1('blightspider', 'move', 'toxic_thread', 3, 6, 0.999, poisoned); cardBattleReset();
            o.robConsume = rob1('sundew', 'ult', null, 2, 4, 0.05, eaten); cardBattleReset();
            return o; })()`);
        same(r.robThread, 'true,true,true,false', 'a robot\'s Blight Spider: its TOXIC THREAD at one of yours that passed through its reach (3 hexes off, now 6), struck where it stands');
        same(r.robThreadMiss, 'true,false,false,true', 'and a miss on a roll of 0.999');
        same(r.robConsume, 'true,true,true,false', 'a robot\'s Sundew: its CONSUME the same (2 hexes off, now 4)');
    });

    // EVERY ROBOT A GAME PLAN (the owner, 2026-12-20: "make sure that each of the opposing robots have a game plan and can plan out moves and work within the confines of the strategy"; "if [...] you
    // find something that doesn't quite match or doesn't quite make sense [...] remove it and try to find a way to make things more clearer to read on the battlefield"; "Go ahead with both")
    group('EVERY ROBOT A GAME PLAN (js/circuitcards.js _ccRoundPlan; docs/FACILITY-CIRCUIT.md §2.8 "As built")');
    run(`globalThis.__place = (u, pred) => { _cb.slots.delete(u); const c = __hexWhere(pred); if (!c) throw new Error('no hex for ' + (u.evolved || 'one of yours')); __put(u, c); return c; };
        globalThis.__X = () => Math.max(...cardHexRoom().cells.map(c => c[0]));
        globalThis.__clean = () => { for (const u of followers) { for (const k of _CB_HARM) u[k] = 0; u.health = u.maxHealth = 1e6; } };`);
    check('VANGUARD (Toasty): one focus, the nearest of yours to its forms, every form on it; no block, a hurt form\'s neither; a form out of reach plays no card and walks at it, and once it walked, CHARGE pays off on its hit; ON A ROLL never on a lone form in reach; RAW POWER never on a hit with a status card', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_fire', ['quillstone', 'embercowl']); CARD_BATTLE.noPoints = true; const [A, B] = L, [f, g, h] = followers; __clean();
            __place(A, c => c[0] > __X() - 0.6); __place(B, c => _cbHexDist(A, __at(c)) === 1); __place(f, c => _cbHexDist(A, __at(c)) === 3 && _cbHexDist(B, __at(c)) >= 2); __place(g, c => _cbHexDist(A, __at(c)) >= 6 && _cbHexDist(B, __at(c)) >= 5); __place(h, c => _cbHexDist(A, __at(c)) >= 6 && _cbHexDist(B, __at(c)) >= 5 && _cbHexDist(g, __at(c)) >= 2);
            __robPlan([], [], []); o.focus = [rob.plan.focus === f, _cb.foePlan.get(A).prey === f, _cb.foePlan.get(B).prey === f, _cb.foePlan.get(A).u, _cb.foePlan.get(B).u].join();
            A.health = A.maxHealth * 0.2; f.x += 0; __robPlan([], [], []); o.hurt = _cb.foePlan.get(A).u + ':' + rob.plan.block.size; A.health = A.maxHealth;
            __robPlan(['charge', 'on_a_roll', 'heavy_blow'], ['fire', 'fire', 'fire'], []); const pa = rob.plays.get(A); o.far = [_cbCanHit(A, f, 'basic'), pa.mods.length, pa.act].join();
            A.canAct = B.canAct = true; __robEmpty(rob); const d0 = _cbHexDist(A, f); __spRound(); _cbOrder(g, 'block'); cardBattleEndTurn(); __spOut();
            o.walked = [_cbHexDist(A, f) < d0, A._cbMovedRound === _cb.round - 1, cardBattleLog().some(t => /QUILLSTONE · MOVES/.test(t))].join();
            if (_cbCanHit(A, f, 'basic')) { __robPlan(['charge'], ['fire'], []); o.charge = rob.plays.get(A).mods.map(m => m.id).join(); } else o.charge = 'charge';   /* (its walk fell short of a hit: nothing to read) */
            const solo = __rob('carrier_fire'); __clean(); __nextTo(solo.R, followers[0]); __robPlan(['on_a_roll'], ['fire'], []); o.solo = solo.rob.plays.get(solo.R).act;
            __robPlan(['raw_power', 'inferno_lash'], ['fire', 'fire', 'fire'], []); o.raw = solo.rob.plays.get(solo.R).mods.map(m => m.id).join();
            __robPlan(['raw_power'], ['fire'], []); o.rawAlone = solo.rob.plays.get(solo.R).mods.map(m => m.id).join(); return o; })()`);
        same(r.focus, 'true,true,true,1,1', 'its focus the nearest, both forms on it, neither blocks'); same(r.hurt, '1:0', 'hurt below a fifth: still no block');
        same(r.far, 'false,0,', 'out of reach: no card, no ACTION card (it walks)'); same(r.walked, 'true,true,true', 'played out: it walked at it (MOVES), marked as moved');
        same(r.charge, 'charge', 'in reach the next round: CHARGE on its hit (its walk paid it off)'); same(r.solo, null, 'a lone form in reach: no ON A ROLL (it always attacks)');
        same(r.raw, 'inferno_lash', 'RAW POWER left out beside INFERNO LASH'); same(r.rawAlone, 'raw_power', 'RAW POWER alone: played');
    });
    check('HUNTER (the Ice Carrier): with none of yours slowed, the first of its forms in its order that can strike one of yours is its SETTER: PIERCE first on the weakest it can strike; the form after it strikes that one with SHATTER counted on the slow (foreseen); with one of yours slowed, all on it; MARK only by a form with a striker after it; HOLD THE LINE only under threat, and never taking its Mage\'s basic hit\'s energy', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_ice'); const [f, g, h] = followers; __clean(); f.health = 3e5; L[0].baseMoveSpeed = L[0].moveSpeed = 0.04; L[1].baseMoveSpeed = L[1].moveSpeed = 0.02;   /* (one strictly faster: a tie is a coin flip the robot cannot count on) */
            __place(f, c => c[0] > __X() - 0.6); __place(L[0], c => _cbHexDist(f, __at(c)) === 1); __place(L[1], c => _cbHexDist(f, __at(c)) === 1); __place(g, c => _cbHexDist(f, __at(c)) >= 5 && _cbHexDist(L[1], __at(c)) >= 5 && _cbHexDist(L[0], __at(c)) >= 5); __place(h, c => _cbHexDist(f, __at(c)) >= 5 && _cbHexDist(L[1], __at(c)) >= 5 && _cbHexDist(L[0], __at(c)) >= 5 && _cbHexDist(g, __at(c)) >= 2);
            __robPlan(['pierce', 'shatter_tc'], ['ice', 'ice', 'ice', 'ice', 'ice', 'ice'], []); const N = rob.plan, S1 = N.order[0], S2 = N.order[1];
            o.set = [N.setter === S1, N.focus === f, N.slowOn === f, (rob.plays.get(S1).mods[0] || {}).id, rob.plays.get(S2).mods.map(m => m.id).join(), _cb.foePlan.get(S2).prey === f].join();
            g.slowed = 300; g.slowFactor = 0.6; __place(g, c => _cbHexDist(L[0], __at(c)) === 1 && _cbHexDist(L[1], __at(c)) <= 2); __robPlan([], [], []); o.slowed = [rob.plan.focus === g, L.every(a => _cb.foePlan.get(a).prey === g), rob.plan.setter].join(); g.slowed = 0; g.slowFactor = 1;
            __place(g, c => _cbHexDist(f, __at(c)) >= 5 && _cbHexDist(L[1], __at(c)) >= 5 && _cbHexDist(L[0], __at(c)) >= 5);
            __robPlan(['mark'], ['ice', 'ice', 'ice'], []); const mk = [...rob.plays].find(([u, P]) => P.act === 'mark'); o.mark = !!mk && mk[0] === rob.plan.order[0];
            for (const a of L) a._cbTeamShield = false; __robPlan(['hold_the_line'], ['ice', 'ice', 'ice'], [[L[0], []], [L[1], []]]); o.keep = [!!L[0]._cbTeamShield, rob.tc.used.indexOf('hold_the_line') >= 0].join();
            for (const a of L) a._cbTeamShield = false; for (const u of followers) { u.baseMoveSpeed = u.moveSpeed = 0.001; __place(u, c => L.every(a => _cbHexDist(a, __at(c)) >= 6)); } o.threat = L.some(a => _ccThreat(a, followers)); __robPlan(['hold_the_line'], ['ice', 'ice', 'ice', 'ice'], []); o.calm = [!!L[0]._cbTeamShield, rob.tc.used.indexOf('hold_the_line') >= 0].join();
            return o; })()`);
        same(r.set, 'true,true,true,pierce,shatter_tc,true', 'its setter the first in its order, PIERCE first on the weakest; the next strikes it with SHATTER');
        same(r.slowed, 'true,true,', 'one of yours slowed: all on it, no setter needed'); same(r.mark, true, 'MARK by the first in its order (a striker after it)');
        same(r.keep, 'false,false', 'under threat with 3 energy: HOLD THE LINE not played (its RIMESTAR\'s basic hit needs 1)'); same(r.threat + ':' + r.calm, 'false:false,false', 'none of yours near: HOLD THE LINE not played');
    });
    check('BULWARK (the Core Carrier): its most hurt form blocks only while one of yours can come at it (HURT · BLOCKS, said in the banner at its slot), and comes off its block when none can; no other form blocks; no form steps more than 1 hex from its place on the line (its walk cut there, or HOLDS THE LINE), so its forms stay side by side', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_core'); const [J1, J2, J3] = L, [f, g, h] = followers; __clean(); CARD_BATTLE.foeBlock.on = true;   /* (the game's: enemies block) */
            __place(J1, c => c[0] > __X() - 1.6); __place(J2, c => _cbHexDist(J1, __at(c)) === 1); __place(J3, c => _cbHexDist(J1, __at(c)) === 1 && _cbHexDist(J2, __at(c)) === 1);
            for (const u of followers) { u.baseMoveSpeed = u.moveSpeed = 0.001; __place(u, c => L.every(a => _cbHexDist(a, __at(c)) >= 6)); }
            J1.health = J1.maxHealth * 0.3; __robPlan([], [], []); o.calm = L.map(a => _cb.foePlan.get(a).u).join();
            const home = rob.home.get(J1), walk = _cbWalkPath(J1, f, 'basic'), cut = circuitWalkTrim(J1, walk); o.trim = [!!walk, !!cut && cut.every(c => _cbHexDist(__at(c), __at(home)) <= 1)].join();
            { const s = _cbSq(J1).slice(); __place(J1, c => _cbHexDist(__at(c), __at(home)) === 1 && _cbHexDist(__at(c), f) < _cbHexDist(__at(home), f)); const w2 = _cbWalkPath(J1, f, 'basic'); o.held = !!w2 && circuitWalkTrim(J1, w2) === null; _cb.slots.delete(J1); __put(J1, s); }
            __place(f, c => _cbHexDist(J1, __at(c)) === 1); __robPlan([], [], []); o.near = L.map(a => _cb.foePlan.get(a).u).join() + ':' + _cb.foePlan.get(J1).why;
            for (const a of L) a.canAct = true; __robEmpty(rob); __spRound(); const starts = L.map(a => rob.home.get(a)); _cbOrder(g, 'block'); cardBattleEndTurn(); const out = __spOut();   /* (the line as this round began: it may have come up, below) */
            o.lost = out.lost.indexOf('HURT · BLOCKS') >= 0; o.line = L.every((a, i) => _cbHexDist(a, __at(starts[i])) <= 1); o.side = L.every(a => L.some(b => b !== a && _cbHexDist(a, b) <= 2));
            CARD_BATTLE.foeBlock.on = false; return o; })()`);
        same(r.calm, '1,1,1', 'hurt but none of yours can come at it: no block'); same(r.trim, 'true,true', 'its walk cut at its line (1 hex from where it began)'); same(r.held, true, 'a hex out already: no step left toward yours (it HOLDS THE LINE)');
        same(r.near, '-1,1,1:HURT · BLOCKS', 'one of yours beside it: the hurt one blocks, said; the others strike'); same(r.lost, true, 'played out: its slot a moment, HURT · BLOCKS');
        same(r.line, true, 'every form within 1 hex of its place on the line'); same(r.side, true, 'side by side (each within 2 hexes of another)');
    });
    check('THE LINE COMES UP (the owner, 2026-12-28: "Fix the Core Carrier sitting on its cards"): with yours standing off, half or more of its forms with none to strike from their line, the whole line comes up one hex a round, every form\'s place by the same hex; with most of them in reach it holds its ground, but a form that held last round and is stuck again brings it up, or steps past its place; a form goes for one of yours it can strike now before its striker out of its reach', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_core'); const [J1, J2, J3] = L, [f, g, h] = followers; __clean(); CARD_BATTLE.foeBlock.on = false; for (const a of L) { a.health = a.maxHealth; a._ccHeldAt = 0; a._cbHitBy = null; }
            __place(J1, c => c[0] > __X() - 1.6); __place(J2, c => _cbHexDist(J1, __at(c)) === 1); __place(J3, c => _cbHexDist(J1, __at(c)) === 1 && _cbHexDist(J2, __at(c)) === 1);
            for (const u of followers) { u.baseMoveSpeed = u.moveSpeed = 0.001; __place(u, c => L.every(a => _cbHexDist(a, __at(c)) >= 6)); }
            const homes = () => L.map(a => rob.home.get(a).slice()), reset = () => { rob.lineAt = 0; rob.home = new Map(); for (const a of L) { const q = _cbSq(a); rob.home.set(a, cardHex(q[0], q[1])); } }, step = (p, q) => L.map((a, i) => _cbHexDist(__at(p[i]), __at(q[i]))).join(), way = (p, q) => new Set(L.map((a, i) => (q[i][0] - p[i][0]).toFixed(2) + ',' + (q[i][1] - p[i][1]).toFixed(2))).size;
            __robPlan([], [], []); reset(); const h0 = homes(); _cbFoePlan(); const h1 = homes(), F = rob.plan.focus; _cbFoePlan(); o.once = step(h1, homes()); o.up = step(h0, h1); o.same = way(h0, h1); o.nearer = h1.reduce((n, q) => n + _cbHexDist(__at(q), F), 0) < h0.reduce((n, q) => n + _cbHexDist(__at(q), F), 0);
            /* two of the three in reach: it holds; one held last round and stuck again: it comes up */
            __place(f, c => _cbHexDist(J1, __at(c)) === 1);
            const F2 = f, N = (held) => { reset(); const M = { line: 1, focus: F2, block: new Set() }; for (const a of L) a._ccHeldAt = 0; const w = _cbCanHit, z = _cbHitsFrom; _cbCanHit = (a, t, k, i) => a !== J3 && (a === J1 || a === J2); _cbHitsFrom = (x, y, a) => a !== J3; try { if (held) J3._ccHeldAt = _ccHeldKey(_cb.round - 1); return _ccLineUp(rob, M, L, followers); } finally { _cbCanHit = w; _cbHitsFrom = z; } };
            o.few = N(false); o.held = N(true);
            /* held last round and the line already up to yours, unable to come on: one step of its own past its place */
            reset(); { const s = _cbSq(J1).slice(); __place(f, c => _cbHexDist(J1, __at(c)) >= 6); __robPlan([], [], []); reset(); const H = rob.home.get(J1), w = _cbWalkPath(J1, f, 'basic').slice(0, 1); __put(J1, w[0]); const w2 = _cbWalkPath(J1, f, 'basic'); J1._ccHeldAt = 0; const no = circuitWalkTrim(J1, w2); J1._ccHeldAt = _ccHeldKey(_cb.round - 1); rob.lineAt = 0; const yes = circuitWalkTrim(J1, w2); o.own = [no === null, !!yes && yes.every(c => _cbHexDist(__at(c), __at(H)) <= 2)].join(); J1._ccHeldAt = 0; _cb.slots.delete(J1); __put(J1, s); }
            __place(f, c => _cbHexDist(J1, __at(c)) === 1);
            /* its striker far off, another of yours beside it: the one beside it; the striker beside it too: the striker */
            reset(); J1._cbHitBy = g; __robPlan([], [], []); o.prey = _cb.foePlan.get(J1).prey === f; __place(g, c => _cbHexDist(J1, __at(c)) === 1); __robPlan([], [], []); o.back = _cb.foePlan.get(J1).prey === g; J1._cbHitBy = null; return o; })()`);
        same(r.up, '1,1,1', 'yours six hexes off: every form\'s place one hex on'); same(r.once, '0,0,0', 'planned again in the same round: no further'); same(r.same, 1, 'all by the same hex'); same(r.nearer, true, 'towards yours');
        same(r.few, false, 'two of three can strike: it holds its ground'); same(r.held, true, 'the third held last round and is stuck again: the line comes up');
        same(r.own, 'true,true', 'at its line\'s end: it holds; held last round with no line to come up: one step past its place');
        same(r.prey, true, 'its striker out of reach: the one beside it'); same(r.back, true, 'its striker in reach: struck back');
    });
    check('NEVER TWO ON ONE HEX (the owner, 2026-12-26: "you need to fix the thing where they land on the same hex rarely"): a BULWARK form with POURS THROUGH, its walk over one of yours cut at its line on that one\'s own hex, stops on a free hex before it or holds; a walk that ends free is not touched', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_core'); const J1 = L[0], [f, g, h] = followers; __clean(); CARD_BATTLE.dice = true; _cbDiceBegin(); diceBattleRound(_cb.round);
            __place(J1, c => c[0] > __X() - 1.6); for (const u of [L[1], L[2]]) __place(u, c => _cbHexDist(J1, __at(c)) >= 5);
            const ring = cardHexNb(..._cbSq(J1)); __place(h, c => _cbHexDist(J1, __at(c)) >= 6); __place(g, c => _cbHexDist(J1, __at(c)) === 4);   /* (g far: whom it walks to; f in its way) */
            const pours = on => { diceStateOf(J1).faces = on ? [{ face: 'pours', until: _cb.round + 9, bonus: false }] : []; }; pours(true); rob.home.set(J1, _cbSq(J1).slice()); if (!rob.plan) __robPlan([], [], []);
            let w = null, cut = null; for (const c of ring) { if (_cbGrid(f).taken.has(cardHexKey(c[0], c[1])) || !cardHexRoom().keys.has(cardHexKey(c[0], c[1]))) continue; __put(f, c); w = _cbWalkPath(J1, g, 'basic'); cut = w && circuitWalkTrim(J1, w); if (cut && cut.length < w.length && cardHexKey(...cut[cut.length - 1]) === cardHexKey(..._cbSq(f))) break; cut = null; }
            o.set = !!cut; if (cut) { const e = _cbWalkCut(J1, cut); o.end = e === null || !_cbGrid(J1).taken.has(cardHexKey(...e[e.length - 1])); o.whole = _cbWalkCut(J1, w).length === w.length; }
            CARD_BATTLE.dice = false; cardBattleReset(); return o; })()`);
        same(r.set, true, 'the case: its walk cut on the hex of the one it passes over'); same(r.end, true, 'a free hex, or it holds'); same(r.whole, true, 'its whole walk ends free: as it was');
    });
    check('BLIGHT (the Toxic Carrier): one status per one of yours a round across its forms (each form, in its order, on one no form before it took), one status card a hit (never SEEP and CORRODE together); all of yours with a status: all on the one with least health, FESTER on it', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_toxic'); const [f, g, h] = followers; __clean();
            __robPlan(['seep', 'seep', 'corrode', 'corrode'], Array(8).fill('toxic'), []); const hit = L.filter(a => _cbCanHit(a, _cb.foePlan.get(a).prey, 'basic')), preys = hit.map(a => _cb.foePlan.get(a).prey);
            o.spread = [hit.length >= 2, new Set(preys).size === preys.length, L.every(a => rob.plays.get(a).mods.filter(m => m.C.status).length <= 1)].join();
            for (const u of followers) u.poisoned = 600; g.health = 2e5; __robPlan(['fester', 'fester', 'fester'], Array(6).fill('toxic'), []);
            o.wear = [L.every(a => _cb.foePlan.get(a).prey === g), L.filter(a => _cbCanHit(a, g, 'basic')).every(a => rob.plays.get(a).mods.some(m => m.id === 'fester'))].join(); return o; })()`);
        same(r.spread, 'true,true,true', 'its forms that strike take one each, one status card each'); same(r.wear, 'true,true', 'then all on the weakest, FESTER on it');
    });
    check('CHANNELER (the Electric Carrier): its energy saved on one form (its battery, the one nearest its Ultimate), the hand\'s leftover energy onto it as the round ends; while it saves no card and no cast, its Mage holds (SAVING · SURGE IN n, its turn\'s word); once its battery can pay for its Ultimate, the surge', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_electric'); TECH_SECOND.on = true; const TH = L.find(a => a.role === 'sniper'); __clean(); rob.save = { form: TH, since: _cb.round };
            __robPlan(['amped', 'attune'], [], [[TH, ['electric', 'electric', 'electric']]]); const P = rob.plays.get(TH);
            o.save = [rob.save.form === TH, rob.plan.saving, [...rob.plays.values()].every(p => !p.mods.length && !p.cast && !p.act), /^SAVING · SURGE IN \\d$/.test(P.hold || '')].join(); o.word = circuitCardsSlot(TH, _cb.foePlan.get(TH).prey, false);
            rob.en.hand = ['electric', 'electric']; circuitCardsRoundEnd(); o.onto = circuitEnergyOf(TH).length;
            __robBunch(TH); rob.save.since = _cb.round; __robPlan(['amped', 'attune'], [], [[TH, Array(_ccUltCost(TH)).fill('electric')]]); o.surge = [rob.plan.surge, (rob.surges || []).indexOf(_cb.round) >= 0, [...rob.plays.values()].some(p => p.cast || p.mods.length)].join(); return o; })()`);
        same(r.save, 'true,true,true,true', 'its battery its Mage; saving: nothing played, its Mage holds with its reason'); ok(/^SAVING · SURGE IN \d$/.test(r.word), 'its turn\'s word: ' + r.word);
        same(r.onto, 5, 'the 2 left in its hand onto its battery (3 + 2)'); same(r.surge, 'true,true,true', 'its battery able to pay for its Ultimate: the surge, cards and casts');
    });
    check('TRICKSTER (the Flux Carrier): its focus the one of yours farthest from its friends; the first form in its order with VOID PULL, out of reach of it within 4 hexes, whose pull takes it farther from its friends pulls it (its setter); no push card on it after; a hurt form one of yours can come at slips away on its own MOVE (HURT · SLIPS AWAY)', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_flux'); const [MI, VO, GP] = L, [f, g, h] = followers; __clean();
            __place(MI, c => c[0] > __X() - 1.6 && c[0] < __X() - 0.4); __place(GP, c => _cbHexDist(MI, __at(c)) === 1); __place(VO, c => _cbHexDist(MI, __at(c)) === 1 && _cbHexDist(GP, __at(c)) === 1);
            __place(h, c => L.every(a => _cbHexDist(a, __at(c)) >= 3) && L.some(a => _cbHexDist(a, __at(c)) <= 4) && Math.abs(c[1] - MI.y) < 0.5); __place(f, c => _cbHexDist(h, __at(c)) >= 3 && L.every(a => _cbHexDist(a, __at(c)) > _cbHexDist(a, h))); __place(g, c => _cbHexDist(f, __at(c)) === 1 && _cbHexDist(h, __at(c)) >= 3);
            __robPlan(['void_pull', 'heavy_blow'], Array(6).fill('flux'), []); const N = rob.plan, S = N.setter, P = S ? rob.plays.get(S) : null;
            o.pull = [N.focus === h, !!S, P && P.act, P && P.tgt === h, L.every(a => _cb.foePlan.get(a).prey === h), [...rob.plays.values()].every(p => !p.mods.some(m => m.id === 'heavy_blow'))].join();
            if (P) { const d0 = _ccGap(h, followers); circuitCardsSlot(S, h, false); for (let i = 0; i < 200; i++) __live(1); o.after = _ccGap(h, followers) >= d0; } else o.after = 'no setter';
            __robEmpty(rob); MI.health = MI.maxHealth * 0.3; __place(f, c => _cbHexDist(MI, __at(c)) === 1); __robPlan([], [], []); const pm = rob.plays.get(MI); o.hurt = [!!pm.retreat, pm.why].join();
            const near = c => Math.min(...followers.map(u => Math.hypot(_cbSq(u)[0] - c[0], _cbSq(u)[1] - c[1]))), w = circuitCardsSlot(MI, f, false);
            o.away = [!!(w && w.walk), w && w.walk ? near(w.walk[w.walk.length - 1]) > near(_cbSq(MI)) : false, w && w.word].join(); return o; })()`);
        same(r.pull, 'true,true,void_pull,true,true,true', 'the straggler its focus; its setter\'s VOID PULL on it; every form on it; no HEAVY BLOW'); same(r.after, true, 'pulled: no nearer its friends');
        same(r.hurt, 'true,HURT · SLIPS AWAY', 'hurt and threatened: it slips away'); same(r.away, 'true,true,HURT · SLIPS AWAY', 'at its slot: a walk to a hex farther from yours');
    });
    check('QUAKE (Brak): while yours are not bunched for SINKHOLE its ADOBE drops its BOULDER on the one of yours farthest from the others (to drive it in); while one of yours is not slowed no other form casts; its DUSTJAW, saving for SINKHOLE, puts only free cards on its hits, its banner saying SAVING FOR SINKHOLE', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('brak'); const [D, A, F] = L, [f, g, h] = followers; __clean(); TECH_SECOND.on = true;
            __place(A, c => c[0] > __X() - 0.6); __place(D, c => _cbHexDist(A, __at(c)) === 2); __place(F, c => _cbHexDist(A, __at(c)) === 1 && _cbHexDist(D, __at(c)) >= 1);
            __place(f, c => _cbHexDist(D, __at(c)) === 1); __place(g, c => _cbHexDist(f, __at(c)) >= 3 && _cbCanHit(A, __at(c), 'move', 'boulder')); __place(h, c => _cbHexDist(f, __at(c)) >= 3 && _cbHexDist(g, __at(c)) >= 3 && _cbCanHit(A, __at(c), 'move', 'boulder'));
            __robPlan(['heavy_blow', 'pierce'], ['ground', 'ground'], [[A, Array(8).fill('ground')], [F, Array(8).fill('ground')]]); const pa = rob.plays.get(A), pd = rob.plays.get(D), pf = rob.plays.get(F), out = _ccOutlier(followers);
            o.bunched = groundFoeSinkAim(D, 2) ? 'bunched' : 'apart'; o.herd = [!!rob.plan.herd && rob.plan.herd.aim === out, pa.cast && pa.cast.id, pa.cast && pa.cast.herd === out, pa.cast && pa.cast.aim && cardHexKey(pa.cast.aim.x, pa.cast.aim.y) === cardHexKey(_cbSq(out)[0], _cbSq(out)[1])].join();
            o.wait = [!pf.cast, pd.mods.map(m => m.id).join(), pd.why].join();
            _cb.turn = { who: 'foe', a: D, t0: _cbF(), hit: 0, queue: [] }; circuitCardsSlot(D, f, false); o.say = _cbFoeSay(_cb.turn, u => _cbLogName(u)); circuitCardsSlotEnd(); return o; })()`);
        same(r.bunched, 'apart', 'the check\'s set-up: yours apart'); same(r.herd, 'true,boulder,true,true', 'its ADOBE\'s BOULDER on the hex of the one of yours farthest out'); same(r.wait, 'true,heavy_blow,SAVING FOR SINKHOLE', 'its DUST FEELER casts nothing; its DUSTJAW only the free HEAVY BLOW (not PIERCE)');
        ok(/SAVING FOR SINKHOLE$/.test(r.say), 'its banner: ' + r.say);
    });
    check('THE ROLLS, AS YOURS: a robot\'s form\'s single-target Secondary at one of yours in its reach rolls its ACCURACY (a miss lands nothing, MISSES (n%)), and its INTELLIGENCE when that one moved (MISSES (IT MOVED · n%)); it rolled only when one passed by', () => {
        const r = J(`(function(){ const o = {}; const poisoned = a => _CB_HARM.some(k => a[k] > 0);
            const one = (rollsOf, moved) => { const { R, rob } = __rob('carrier_toxic', ['blightspider']); const rolls = rollsOf(cardBattleAcc(R)); TECH_SECOND.on = true; if (typeof techSecondClear === 'function') techSecondClear(); R.canAct = true; __robEmpty(rob);
                const y = followers[0]; for (const k of _CB_HARM) y[k] = 0; for (const u of followers.slice(1)) __put(u, __hexWhere(c => _cbHexDist(R, __at(c)) >= 8) || _cbSq(u));
                const s0 = __hexWhere(c => _cbHexDist(R, __at(c)) === 2), s1 = __hexWhere(c => _cbHexDist(R, __at(c)) === 3); if (!s0 || !s1) return 'no room'; __put(y, s0);
                _cb.playing = true; _cb.sq0 = new Map([[y, cardHexKey(s0[0], s0[1])]]); _cb.trail = new Map([[y, [s0.slice()]]]); if (moved) __put(y, s1); const n0 = cardBattleLog().length; let k = 0; CARD_BATTLE.deal.rnd = () => rolls[Math.min(k++, rolls.length - 1)];
                _cb.turn = { who: 'foe', a: null, t0: _cbF(), hit: 0, queue: [R], run: false, speed: true }; rob.plays.set(R, { mods: [], act: null, paid: [], cast: { kind: 'move', id: 'toxic_thread', aim: y, n: 1 }, castPaid: [] });
                try { _cbNextFoe(); for (let n = 0; n < 900 && _cb.turn && _cb.turn.who === 'foe' && (_cb.turn.cast || _cb.turn.a === R); n++) _simStep(false); } finally { CARD_BATTLE.deal.rnd = null; }
                const L = cardBattleLog().slice(n0), out = [poisoned(y), L.some(x => /MISSES \\(\\d+%\\)/.test(x)), L.some(x => /MISSES \\(IT MOVED/.test(x))].join(); _cb.playing = false; _cb.trail = null; _cb.sq0 = null; cardBattleReset(); return out + ':' + Math.round(cardBattleAcc(R) * 100); };
            o.hit = one(() => [0.01], false); o.acc = one(() => [0.999], false); o.intel = one(pa => pa < 1 ? [0.01, 0.999] : [0.999], true); return o; })()`);   /* (a 100% form takes no die for its ACCURACY) */
        ok(/^true,false,false:\d+$/.test(r.hit), 'in reach, a roll of 0.01: struck: ' + r.hit); ok(/^false,true,false:\d+$/.test(r.acc) || /:100$/.test(r.acc), 'in reach, a roll of 0.999: MISSES (n%), nothing landed (a 100% form never rolls): ' + r.acc);
        same(r.intel.split(':')[0], 'false,false,true', 'moved, still in reach, ACCURACY passed and INTELLIGENCE missed: MISSES (IT MOVED · n%)');
    });
    check('WHAT DID NOT FIT, REMOVED: the styles\' unused `pick`, Instinct\'s `picks`, its hand\'s `draw` counts and CIRCUIT_CARDS.teamHurt are gone; HEAVY BLOW and BREAKTHROUGH are out of the Flux Carrier\'s decks (they pushed away the one it pulled; the counts kept); GUARD BREAK goes on one of yours likely to block (one blocking, one that blocked last round, a Technician); with the planned turn off a robot\'s round is still its plan (no FAST second go, no dice for its block)', () => {
        const r = J(`(function(){ const o = {}; o.pick = Object.values(CIRCUIT_PLAY).some(P => 'pick' in P) + ':' + (typeof CIRCUIT_CARDS) + ':' + Object.values(CIRCUIT_PLAY).some(P => typeof P.surge === 'number');
            const { R, rob } = __rob('carrier_fire'); o.fields = ['picks' in rob.inst, 'draw' in rob.en, 'draw' in rob.tc].join();
            o.flux = CIRCUIT_DECKS.carrier_flux.stages.map(S => (S.tactics.heavy_blow || 0) + (S.tactics.breakthrough || 0) + ':' + Object.values(S.tactics).reduce((x, y) => x + y, 0)).join();
            const [f, g] = followers; __clean(); _cb.round = Math.max(_cb.round, 3); f.role = 'brawler'; f._cbBlock = false; f._cbBlockAt = 0; const C = CARD_CHANCE.guard_break, K = (_cb.fights || 0) * 1e4 + _cb.round; o.gb = [_ccModOk(R, f, C, null), (f._cbBlockAt = K - 1, _ccModOk(R, f, C, null)), (f._cbBlockAt = K - 9, _ccModOk(R, f, C, null)), (f._cbBlockAt = 0, f.role = 'camper', _ccModOk(R, f, C, null))].join(); f.role = EVOLUTIONS[f.evolved] ? EVOLUTIONS[f.evolved].role : 'brawler';
            __nextTo(R, f); R.canAct = true; R.health = R.maxHealth * 0.1; __robEmpty(rob); CARD_BATTLE.speedRound = false; let err = '';
            try { _cbFoesTurn(false); for (let i = 0; i < 900 && _cb.turn && _cb.turn.who === 'foe'; i++) __live(1); } catch (e) { err = String(e.message || e); } finally { CARD_BATTLE.speedRound = true; }
            o.old = [err, !!R._cbBlock, !!rob.plan].join(); return o; })()`);
        same(r.pick, 'false:undefined:false', 'no `pick`, no CIRCUIT_CARDS, no surge by the clock'); same(r.fields, 'false,false,false', 'no picks, no draw counts');
        same(r.flux, '0:10,0:11,0:12,0:13', 'no HEAVY BLOW or BREAKTHROUGH; 10, 11, 12, 13 tactic cards as before'); same(r.gb, 'false,true,false,true', 'GUARD BREAK: not on a Brawler that never blocked; on one that blocked last round, not one that blocked long ago (or in another battle); on a Technician');
        same(r.old, ',false,true', 'the planned turn off: its plan made, VANGUARD\'s hurt form did not block, nothing threw');
    });
    check('EASIER TO READ: each form\'s energy on its own pin (cardBattlePinEnergy); the robot\'s card says DRAWS n and, a moment, the card it discards; its forms under HOLD THE LINE are marked SHIELDED (the team\'s shield, as yours); a setter\'s link to the one it set up from its turn till the round ends, none before it acts (its plan unseen)', () => {
        const r = J(`(function(){ const o = {}; const { L, rob } = __rob('carrier_ice'); const [f] = followers; __clean(); f.health = 3e5; L[0].baseMoveSpeed = L[0].moveSpeed = 0.04; L[1].baseMoveSpeed = L[1].moveSpeed = 0.02; for (const a of L) __nextTo(a, f);
            rob.en.on.set(L[0], ['ice', 'ice']); o.pin = [cardBattlePinEnergy(L[0]).join(), cardBattlePinEnergy(L[1]).length, cardBattlePinEnergy(f).length].join();
            const I0 = cardFanRobot(); o.draw = I0.draw + ':' + I0.dull; rob.inst.level = 3; o.draw3 = cardFanRobot().draw;
            rob.tc.dull = []; __robPlan(['shatter_tc'], [], []); o.dull = String(cardFanRobot().dull);
            __robPlan(['hold_the_line', 'mark'], ['ice', 'ice', 'ice', 'ice', 'ice'], [[L[0], []], [L[1], []]]); o.shield = L.every(a => cardBattleStateMarks().some(m => m.u === a && m.kind === 'shield' && m.team));
            const mk = [...rob.plays].find(([u, P]) => P.act === 'mark'); o.linkBefore = cardBattleStateMarks().some(m => m.kind === 'link' && m.setup);
            if (mk) circuitCardsSlot(mk[0], _cb.foePlan.get(mk[0]).prey, false); o.link = !!mk && cardBattleStateMarks().some(m => m.kind === 'link' && m.setup && m.u === mk[0] && m.to === _cb.foePlan.get(mk[0]).prey);
            _cb.round++; o.linkNext = cardBattleStateMarks().some(m => m.kind === 'link' && m.setup); _cb.round--; return o; })()`);
        same(r.pin, 'ice,ice,0,0', 'its first form\'s two on its pin, none on the other, none on yours'); same(r.draw + '|' + r.draw3, '1:null|3', 'DRAWS 1 (its Instinct level), DRAWS 3 at level 3');
        same(r.dull, 'SHATTER', 'its discard on its card'); same(r.shield, true, 'its forms SHIELDED'); same(r.linkBefore, false, 'no link before its setter acts'); same(r.link, true, 'MARK played: its link from the marker to its prey'); same(r.linkNext, false, 'gone the next round');
    });

    check('EASY TO READ (2026-12-20; the owner: "make sure that the robot in battle is easy to read for the player"; "Say the robot\'s move", "Speech box out of the way", "Robot card by YOU card", "Bigger hit numbers"): its turn in the banner as ROBOT · FORM: MOVE → TARGET; its card over YOU\'s, its hand and deck counted; its challenge line short in a battle and kept off by the pins; a hit\'s number bigger, in its type\'s colour', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire');
            const nm = a => a ? (_cbMine(a) ? unitTypeLabel(a) : targetName(a)) : ''; R._prey = f; const T = { who: 'foe', a: R, said: null };
            o.hit = _cbFoeSay(T, nm); T.walk = [[0, 0], [1, 0]]; o.walk = _cbFoeSay(T, nm); T.walk = null; T.lost = 1; T.lostWord = 'BLOCKS'; o.lost = _cbFoeSay(T, nm); T.lost = 0; T.said = { kind: 'ult' }; o.ult = _cbFoeSay(T, nm);
            o.none = _cbFoeSay({ who: 'foe', a: null }, nm);
            const I = cardFanRobot(); o.card = [I.name, I.style, I.hand === rob.tc.hand.length && I.bank === rob.en.hand.length, I.deck === rob.en.pool.length + rob.tc.pool.length, Array.isArray(I.on), I.level === rob.inst.level && I.cap >= I.bank && I.handMax >= 1].join();
            const life = L => { dialogueClear(); dialogueSay('crystal', 'Straight at you.', L ? { life: L } : {}); let k = 0; for (; k < 600; k++) { dialogueTick(); if (k > 0 && !dialogueCurrent()) break; } dialogueClear(); return k; };
            o.tl = CIRCUIT.talkLife; o.short = life(o.tl); o.long = life(0);
            o.col = ['slashing', 'piercing', 'projectile', 'crushing', 'earthquake', 'status'].every(k => /^#[0-9a-f]{6}$/i.test(CARD_BATTLE.numCol[k])) + ':' + CARD_BATTLE.numCol.elemental + ':' + (CARD_BATTLE.floorLook.num > 1);
            circuitCardsEnd(); o.after = cardFanRobot(); cardBattleReset(); return o; })()`);
        ok(/^TOASTY · QUILLSTONE: BASIC ATTACK → .+$/.test(r.hit), 'its hit, by its everyday attack\'s name (BASIC ATTACK where it has none, as its card), and whom at: ' + r.hit);
        ok(/^TOASTY · .+: MOVES 2 TILES → .+$/.test(r.walk), 'its walk: ' + r.walk); ok(/^TOASTY · .+ · BLOCKS$/.test(r.lost), 'a block: ' + r.lost); ok(/\(ULTIMATE\) → /.test(r.ult), 'its Ultimate, said so: ' + r.ult);
        same(r.none, 'ENEMY TURN', 'between its forms'); same(r.card, 'TOASTY,fire,true,true,true,true', 'its card: its name, its element, its hand (its cards) and bank counted apart (the bank opens with 1 since 2026-12-20, so the two no longer sum alike), its deck, the energy on its forms'); same(r.after, null, 'no robot, no card');
        ok(r.short >= r.tl && r.short < r.tl + 30 && r.long > r.short, 'its challenge line goes in about ' + r.tl + ' frames (' + r.short + '; a line of the same words otherwise ' + r.long + ')');
        same(r.col, 'true:null:true', 'a colour for each damage type (elemental: its element\'s), the numbers bigger');
        const cb = fs.readFileSync(path.join(ROOT, 'js/cardbattle.js'), 'utf8'), ci = fs.readFileSync(path.join(ROOT, 'js/circuit.js'), 'utf8');
        ok(/if \(D\) own \+= _cbArea\(R, D\) \* 3;/.test(cb) && /_dlgBox\.w > 0 \? \[_dlgBox\.x/.test(cb), 'the pins keep off the talking box while it shows');
        ok(/life: moment === "challenge" \? CIRCUIT\.talkLife : 0/.test(ci), 'the challenge line is the short one');
        ok(/battleFace\(kind, px\), tc \|\| t\.color/.test(cb), 'a hit\'s number in its type\'s colour');
    });

    // A QUICKER PLAY-OUT AND THE BIG MOMENTS (2026-12-20; the owner, of a round playing out: "It pauses for too long and doesn't emphasize anything. Maybe zoom in on some important things like I
    // mentioned"; asked: "Only the big moments", "About a third quicker"). Measured first (a robot battle timed frame by frame): a robot's form's Secondary waited out actMax (5 s) every time, and a
    // hit waited out the attacker's real-time rest; both fixed with the beat halved.
    check('A QUICKER PLAY-OUT: the beat after a blow 12 frames (24 before) and after a walk 6 (12); a robot\'s form\'s Secondary over once its effect is (WOBBLE SLAM, not 300 frames: its effect cleared as a follower\'s cycle clears it); your follower\'s basic hit and a robot\'s form\'s bite go without waiting out a real-time rest', () => {
        const r = J(`(function(){ const o = { beat: CARD_BATTLE.beat, step: CARD_BATTLE.stepBeat };
            { const { R, rob } = __rob('carrier_core', ['jellyram']); TECH_SECOND.on = true; R.canAct = true; const Y = __robBunch(R); __robEmpty(rob); let n = 0; const on = __robCast(R, rob, 'move', 'wobble_slam', Y[0], Y, () => { n++; }); o.cast = [on, n < 150, !R._altLive].join(); o.n = n; cardBattleReset(); }
            { const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f); R.canAct = true; __robEmpty(rob); R.attackCooldown = 40; _cb.turn = { who: 'foe', a: null, t0: _cbF(), hit: 0, queue: [R], run: false }; _cbNextFoe(); o.foe = [!!(_cb.turn && _cb.turn.a === R && !_cb.turn.walk), R.attackCooldown].join(); cardBattleReset(); }
            { const { f, a } = __deck(3); __nextTo(f, a); f.attackCooldown = 40; CARD_BATTLE.plan = false; o.mine = [cardBattlePlay(f, 'basic', null, a), f.attackCooldown].join(); CARD_BATTLE.plan = true; cardBattleReset(); }
            return o; })()`);
        same(r.beat + ':' + r.step, '12:6', 'the beats'); same(r.cast, 'true,true,true', 'WOBBLE SLAM over in ' + r.n + ' frames, its effect cleared'); same(r.foe, 'true,0', 'a robot\'s form\'s bite: no rest left'); same(r.mine, 'true,0', 'your basic hit: no rest left');
    });
    check('THE BIG MOMENTS: while a round plays out the camera goes in close on a big hit (a third of its most health or more since 2026-12-20; a quarter before), a combo, a knockout (the next turn waiting a moment) and an Ultimate (its whole turn), a bigger moment taking the camera from a smaller one; nearer and lower, then back out; never in your planning, nor without the 3D view', () => {
        const r = J(`(function(){ const o = {}; const { f, R, L } = __rob('carrier_fire', ['quillstone', 'quillstone']); const R2 = L[1]; CARD_BATTLE.bigCam.force = true; const g = followers[1];
            const big = () => { const B = cardBattleBig(); return B ? B.kind + ':' + B.us.map(u => u === f ? 'f' : u === R ? 'R' : u === R2 ? 'R2' : u === g ? 'g' : '?').join('') : 'none'; };
            _cb.turn = { who: 'you', t0: _cbF() }; _cb.playing = false; applyDamage(R, R.maxHealth * 0.6, f); o.plan = big();
            _cb.playing = true; _cb.turn = { who: 'act', f, kind: 'basic', id: null, target: R, t0: _cbF(), hit: 0, fired: false, saved: null };
            R.health = R.maxHealth; applyDamage(R, R.maxHealth * 0.1, f); o.small = big(); R.health = R.maxHealth; applyDamage(R, R.maxHealth * 0.6, f); o.hit = big();   /* (asked for 0.6: about 0.38 lands through its defense) */
            if (!_cb.big) return o; const C0 = cardBattleCam(); for (let i = 0; i < 25; i++) { frame++; _cbBigTick(); } const B = _cb.big, a = B.a; const C1 = cardBattleCam(); _cb.big = null; const C2 = cardBattleCam(); _cb.big = B; o.near = [a > 0.9, C1.zoom > C2.zoom * 1.2, C1.pitch < C2.pitch].join();
            cardBattleBigCombo(R, g); o.combo = big();
            R2.health = 5; applyDamage(R2, 50, g); o.ko = big(); o.kept = _cbBigKept(); R.health = R.maxHealth; applyDamage(R, R.maxHealth * 0.6, f); o.koStays = big();
            for (let i = 0; i < CARD_BATTLE.bigCam.kinds.ko.keep + 1; i++) { frame++; _cbBigTick(); } o.keptAfter = _cbBigKept();
            _cb.turn = { who: 'act', f, kind: 'ult', id: null, target: R, t0: _cbF(), hit: 0, fired: true, saved: null }; frame++; _cbBigTick(); o.ult = big();
            for (let i = 0; i < 200; i++) { frame++; _cbBigTick(); } o.ultHeld = big(); _cb.turn = { who: 'you', t0: _cbF() }; _cb.playing = false;
            for (let i = 0; i < 120; i++) { frame++; _cbBigTick(); } o.back = big();
            CARD_BATTLE.bigCam.force = false; _cb.playing = true; _cb.turn = { who: 'foe', a: R, t0: _cbF(), hit: 0, queue: [], run: false }; applyDamage(g, g.maxHealth * 0.5, R); o.noView = big();
            _cb.playing = false; cardBattleReset(); return o; })()`);
        same(r.plan, 'none', 'not in your planning'); same(r.small, 'none', 'an everyday hit: wide as before'); same(r.hit, 'hit:fR', 'a big hit: on the attacker and its target');
        same(r.near, 'true,true,true', 'in close and lower, then the camera\'s own'); same(r.combo, 'combo:gR', 'a combo: on the one who made it and its target');
        same(r.ko, 'ko:gR2', 'a knockout: on the one felled and the one who felled it'); same(r.kept, true, 'the next turn waits'); same(r.koStays, 'ko:gR2', 'a smaller moment does not take the camera from it'); same(r.keptAfter, false, 'a moment only');
        same(r.ult, 'ult:fR', 'an Ultimate: on its caster and its target'); same(r.ultHeld, 'ult:fR', 'held its whole turn'); same(r.back, 'none', 'back out once the round is over'); same(r.noView, 'none', 'no 3D view: nothing');
    });
    check('A BIG HIT IS A THIRD, AND NO INSTINCT WORDS IN A ZOOM (the owner, 2026-12-20: "A third"; "Hide Instinct words"): a big hit is a third of its target\'s most health; while a big moment holds the camera no "+1 INSTINCT" goes up, yours or the robot\'s, and those up are taken down, the damage number kept; the ticks still earned; the words back once the moment is over', () => {
        const r = J(`(function(){ const o = {}; const { f, R } = __rob('carrier_fire', ['quillstone']); CARD_BATTLE.bigCam.force = true; const ins = () => floatingTexts.filter(x => x && x.inst).length;
            o.third = Math.abs(CARD_BATTLE.bigCam.big - 1 / 3) < 1e-9; _cb.playing = true; _cb.turn = { who: 'act', f, kind: 'basic', id: null, target: R, t0: _cbF(), hit: 0, fired: false, saved: null };
            floatingTexts.length = 0; const I0 = cardBattleInstinct(), t0 = (I0.level - INSTINCT.start) * 3 + I0.ticks; instinctTick(1, f); circuitInstTick(1, R); floatingTexts.push({ world: true, x: R.x, y: R.y, text: '42', color: '#fff', size: 14, life: 50 });
            o.before = ins(); o.went = _cbBigAt('hit', R, f); o.gone = ins() + ':' + floatingTexts.length; instinctTick(1, f); circuitInstTick(1, R); o.inZoom = ins(); const I1 = cardBattleInstinct(); o.earned = (I1.level - INSTINCT.start) * 3 + I1.ticks - t0;
            for (let i = 0; i < CARD_BATTLE.bigCam.kinds.hit.hold + 1; i++) { frame++; _cbBigTick(); } instinctTick(1, f); o.after = ins(); o.words = floatingTexts.filter(x => x.inst).map(x => x.text).join();
            CARD_BATTLE.bigCam.force = false; _cb.playing = false; cardBattleReset(); return o; })()`);
        same(r.third, true, 'a third'); same(r.before, 2, 'the words up before the moment, yours and the robot\'s'); same(r.went, true, 'the moment'); same(r.gone, '0:1', 'the Instinct words taken down, the damage number kept');
        same(r.inZoom, 0, 'none go up in the zoom'); same(r.earned, 2, 'the ticks still earned'); same(r.after, 1, 'the words back once the moment is over'); same(r.words, '+1 INSTINCT', 'whole ticks only');
    });
    check('A JELLY PUSHED AROUND (the owner, 2026-12-20: "No creature should get instinct from being pushed around", then of JELLY: "if they get pushed around they increase their instinct automatically"): a JELLY of yours pushed or pulled by the other side earns you 1 tick, a robot\'s JELLY form pushed by yours earns the robot 1, as well as the pusher\'s knockback tick; nothing when its own side moves it, for a step of its own, or for a creature not JELLY', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_flux', ['jellyram']); const g = followers[1] || f; const yt = () => { const I = cardBattleInstinct(); return (I.level - INSTINCT.start) * INSTINCT.perLevel + I.ticks; }, rt = () => (rob.inst.level - INSTINCT.start) * INSTINCT.perLevel + rob.inst.ticks;
            const clear = (u) => { for (const k of _CB_HARM) u[k] = 0; u._cbBlock = false; u._cbPullAt = null; }; const push = (u, who, own) => { clear(u); _cb.turn = who === 'foe' ? { who: 'foe', a: R, t0: _cbF() } : { who: 'act', f: g, t0: _cbF() }; const y0 = yt(), r0 = rt(); cardBattlePush(u, 1, 0, 1, null, own); return (yt() - y0) + ':' + (rt() - r0); };
            o.sub = equipSubclassOf(R); f.evolved = 'jellyram'; o.mine = equipSubclassOf(f); o.yoursByFoe = push(f, 'foe'); o.yoursByYou = push(f, 'you'); o.own = push(f, 'foe', true);
            clear(f); _cb.turn = { who: 'foe', a: R, t0: _cbF() }; const y0 = yt(); cardBattlePull(f, R.x, R.y, 1); cardBattlePull(f, R.x, R.y, 1); o.pullOnce = yt() - y0;
            f.evolved = 'seeper'; o.notJelly = push(f, 'foe'); f.evolved = 'quillstone'; o.golem = push(f, 'foe'); o.robByYou = push(R, 'you'); o.robByFoe = push(R, 'foe'); cardBattleReset(); return o; })()`);
        same(r.sub, 'jelly', 'the robot\'s JELLY RAM form is JELLY'); same(r.mine, 'jelly', 'yours made a JELLY RAM');
        same(r.yoursByFoe, '0:0', 'JELLY BODY (2026-12-23): yours is not pushed at all, no ticks either side; its attack is up instead'); same(r.yoursByYou, '0:0', 'moved by its own side: nothing, for either side (the owner, 2026-12-20: "No" knockback tick for the robot)'); same(r.own, '0:0', 'a step of its own: nothing');
        same(r.pullOnce, 0, 'JELLY BODY: a pull does not move it either'); same(r.notJelly, '0:1', 'not JELLY (a Seeper): nothing for being pushed (the robot\'s knockback tick only)'); same(r.golem, '0:0', 'a GOLEM pushed 1 holds its hex (SETTLED WEIGHT, 2026-12-25): no knockback, so no tick for the robot either');
        same(r.robByYou, '0:0', 'the robot\'s JELLY RAM likewise refuses the push (JELLY BODY, both sides)'); same(r.robByFoe, '0:0', 'moved by its own side: nothing, for either side');
    });
    check('THE BIG MOMENTS IN THE CODE: the knockout\'s wait in the three places a turn ends after its blow (your follower\'s, an enemy\'s bite, a robot\'s form\'s cast); a combo reports to the battle (js/combat.js)', () => {
        const s = rd('js/cardbattle.js'); same((s.match(/!_cbBigKept\(\)/g) || []).length, 3, 'three places'); ok(/cardBattleBigCombo\(t, src\)/.test(rd('js/combat.js')), 'statusComboLand');
    });
    check('THE CLASS CARDS\' FACE (2026-12-20; the owner, draft 1 "Approved": the Gambler "Poker hand", the Technomancer "Circuitry", the Mutator "DNA"): each class has its icon from game-icons.net; every class card (a cube\'s option) of every class is drawn on the class face, its class\'s icon big behind it, its own symbol in the medallion', () => {
        const r = J(`(function(){ return { src: [CLASS_ICON_SOURCE.gunslinger, CLASS_ICON_SOURCE.technomancer, CLASS_ICON_SOURCE.mutator, CARD_ICON_SOURCE['class:mutator']].join(), has: CLASS_ORDER.every(c => cardIconHas('class:' + c)),
            sym: Object.keys(CUBE_OPTIONS).every(id => cardIconHas('option:' + id) && (CLASS_ORDER.indexOf(CUBE_OPTIONS[id].cls) >= 0 || CUBE_OPTIONS[id].cls === 'trick')), aim: Object.keys(CUBE_OPTIONS).every(id => !!CF_CLASS_AIM[CUBE_OPTIONS[id].aim]), fn: typeof _cfClassFace }; })()`);
        same(r.src, 'poker-hand,circuitry,dna1,dna1', 'the owner\'s three icons'); same(r.has, true, 'each class\'s icon'); same(r.sym, true, 'every class card a class\'s (or a trick card, 2026-12-20), with its symbol'); same(r.aim, true, 'every class card\'s aim worded'); same(r.fn, 'function', 'the face');
        const fan = fs.readFileSync(path.join(ROOT, 'js/cardfan.js'), 'utf8'), page = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
        ok(/d\.dataset\.kind === "option" && _cfClassFace\(d\)/.test(fan) && /cardIconSvg\("class:" \+ O\.cls\)/.test(fan), 'a class card in the fan takes the class face, its class\'s icon behind it');
        ok(/\.cl-big \{/.test(page) && /\.cl-tex \{/.test(page) && /\.cf-card\.cf-classed \{/.test(page), 'the face\'s styles: the big icon, the shared texture');
    });

    group('THE CUBE\'S OPTIONS (js/cubeoptions.js; docs/INSTINCT-BATTLES.md §5d, §9.10; the owner, 2026-12-04: "a little Quartet of cards", "Six, pick four", "Three for the battle", "Any time, once a round"; 2026-12-05: "let\'s build the next part of the player cards")');
    run(`globalThis.__cube = (cls, lvl) => { const r = __deck(3); CARD_BATTLE.cubeOptions = true; playerClassKey = null; classSet(cls); for (const k in CUBE_LOADOUT) delete CUBE_LOADOUT[k]; cubeOptionsBegin(); _cb.inst.level = INSTINCT.start + (lvl || 0);   /* (lvl: the levels EARNED; a battle starts at level 1 since 2026-12-19, so each option's level is one higher than it was for the same ticks) */ _cb.tc.hand = _cb.tc.hand.slice(0, 1); _cb.en.hand = ["none"];   /* (ENERGY FROM INSTINCT, 2026-12-20: one energy in the bank, the hand's one energy card as written for) */   /* (one card of each kind in the hand, as these checks were written; the opening hand of six is checked with THE DECK) */ _cb.youActed = false;
            r.opt = () => cardBattleCards(player).map(c => c.id + (c.ready ? '+' : '-') + ':' + c.st).join(' '); r.again = () => { _cb.youActed = false; _cb.cube.power = CUBE_POWER; _cb.cube.pick = null; }; r.play = (id, t) => cardBattlePlay(player, 'option', id, t || null); r.said = () => _cb.say ? _cb.say.text : ''; return r; };
        globalThis.__cubeOff = () => { cardBattleReset(); CARD_BATTLE.cubeOptions = false; invReset(); playerClassKey = null; weaponReset(); for (const k in CUBE_LOADOUT) delete CUBE_LOADOUT[k]; };`);
    check('the frame: six options a class, the four of the lowest levels brought unless four are chosen; one is ready only from its Instinct level; three power points a battle; one option a round, at any time; switched off, the cube\'s cards are as they were', () => {
        const r = J(`(function(){ const o = {}; o.six = ['gunslinger', 'technomancer', 'mutator'].map(c => cubeOptionIds(c).length).join(); o.def = ['gunslinger', 'technomancer', 'mutator'].map(c => cubeLoadout(c).join('+')).join(' ');
            { const { f, a, opt, play, said } = __cube('gunslinger', 0); o.on = cubeOptionsOn(); o.cards = opt(); o.words = cubeOptionsWords(); o.early = play('all_in'); o.earlySay = said(); o.shoot = play('insurance', f); o.hurt = _cb.cube.insured.has(f); o.power = cubePower(); o.acted = _cb.youActed;
              o.second = play('insurance', f); o.secondSay = said(); o.orders = cardBattlePlay(followers[0], 'basic', null, a); cardBattleEndTurn(); for (let i = 0; i < 4000 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && _cb.round > 1); i++) __live(1);
              o.round = _cb.round; o.kept = cubePower(); o.next = play('insurance', f); o.left = cubePower(); _cb.youActed = false; play('insurance', f); _cb.youActed = false; o.empty = play('insurance', f); o.emptySay = said();
              o.bad = cubeLoadoutSet('gunslinger', ['insurance', 'jackpot']); o.set = cubeLoadoutSet('gunslinger', ['insurance', 'jackpot', 'house_edge', 'all_in']); o.now = cubeLoadout('gunslinger').join('+'); o.notMine = play('hot_streak', null);
              CARD_BATTLE.cubeOptions = false; o.off = cardBattleCards(player).some(c => c.kind === 'option'); __cubeOff(); }
            return o; })()`);
        same(r.six, '7,7,7', 'six a class and the trick card (2026-12-20)'); same(r.def, 'dead_mans_switch+insurance+hot_streak+all_in dead_mans_switch+transfer+backup+capacitor dead_mans_switch+sample+ground+regrow', 'the trick card, then the three of the lowest levels');
        same(r.on, true, 'on with the deck'); same(r.cards, 'dead_mans_switch-:AT INSTINCT 4 insurance+:POWER 1 hot_streak-:AT INSTINCT 2 all_in-:AT INSTINCT 3', 'at Instinct 1, the start, only INSURANCE is ready (each level one higher since 2026-12-19: the same ticks)'); same(r.words, ' · POWER ●●●', 'three power points');
        same(r.early, false, 'an option before its level'); ok(/AT INSTINCT 3/.test(r.earlySay), 'said so: ' + r.earlySay); same(r.shoot, true, 'INSURANCE played'); same(r.hurt, true, 'the follower insured'); same(r.power, 2, 'a point spent'); same(r.acted, true, 'the cube\'s action for the round');
        same(r.second, false, 'a second option in the round'); ok(/THE CUBE HAS ACTED/.test(r.secondSay), 'said so: ' + r.secondSay); same(r.orders, true, 'a follower still takes its order'); same(r.round, 2, 'round 2'); same(r.kept, 2, 'no refill in a battle'); same(r.next, true, 'an option again next round'); same(r.left, 1, 'another point');
        same(r.empty, false, 'no power left'); ok(/NO POWER LEFT/.test(r.emptySay), 'said so: ' + r.emptySay); same(r.bad, false, 'a loadout of two refused'); same(r.set, true, 'four of the class\'s own'); same(r.now, 'insurance+jackpot+house_edge+all_in', 'brought'); same(r.notMine, false, 'one not brought cannot be played'); same(r.off, false, 'switched off: no options');
    });
    check('the Gambler\'s (build 2026-11-17ig; the owner, 2026-12-06: "Let\'s redesign the Gamblers class cards"): INSURANCE leaves one of yours at 1 health for the round; HOT STREAK owes a card for each enemy yours fell, drawn with the next hand; ALL IN doubles your squad\'s hits for the round and takes all 3 power; WHEEL OF FORTUNE gives one of six prizes, one that would do nothing passing to the next; HOUSE EDGE lowers the enemies\' rolls for the round; JACKPOT pays energy by its reels, three alike an Ultimate', () => {
        const r = J(`(function(){ const o = {}; const { f, a, play, again, said } = __cube('gunslinger', 4), E = _cb.en, T = _cb.tc, Q = () => _cb.cube, sq = _cbSquad().filter(g => g && g !== player), g = sq[1], rnd0 = CARD_BATTLE.deal.rnd;
            cubeLoadoutSet('gunslinger', ['insurance', 'hot_streak', 'all_in', 'wheel_of_fortune']);
            f.health = 20; o.ins = play('insurance', f); applyDamage(f, 500, a, null); o.h1 = Math.round(f.health); applyDamage(f, 500, a, null); o.h2 = Math.round(f.health); o.other = cubeInsured(g, 1e9) === 1e9; cubeOptionsRound(); o.after = cubeInsured(f, 500) === 500; f.health = f.maxHealth; again();
            a.lastAttacker = { isFollower: true, team: 'red' }; o.hs = play('hot_streak'); a.health = 0; a.dead = true; cubeOptionsTick(); o.notYours = Q().owed; a.dead = false; a.health = a.maxHealth; again();
            play('hot_streak'); a.lastAttacker = f; a.health = 0; a.dead = true; cubeOptionsTick(); o.owed = Q().owed; a.dead = false; a.health = a.maxHealth; T.hand = []; const e0 = E.hand.length; T.pool.push('focus', 'rally'); cubeOptionsRound(); o.drew = (T.hand.length + E.hand.length - e0) + '|' + Q().owed; again();   /* (ONE DECK: the card is the deck's top, energy or not) */
            Q().power = 2; o.short = play('all_in'); o.shortSay = said(); again();
            const hit = () => { const h0 = a.health; applyDamage(a, 10, f, null, false, true); return Math.round(h0 - a.health); }; o.d0 = hit(); o.ai = play('all_in'); o.d1 = hit(); o.power = cubePower(); o.foeOn = cubeAllIn(a, f); o.cube = cubeAllIn(player, a);
            _cb.round++; o.next = hit(); _cb.round--; a.health = a.maxHealth; again();
            const spin = k => { CARD_BATTLE.deal.rnd = () => (k + 0.5) / 6; again(); const ok = play('wheel_of_fortune'); return ok ? said().replace('YOU \u00b7 WHEEL OF FORTUNE \u00b7 ', '') : 'no'; };
            f.health = f.maxHealth / 2; o.w0 = spin(0) + '|' + (f.health > f.maxHealth / 2);
            E.on.clear(); o.w1 = spin(1) + '|' + sq.every(u => (E.on.get(u) || []).join() === String(u.element));
            const n0 = T.hand.length + E.hand.length; T.pool.push('cover', 'focus', 'rally'); o.w2 = spin(2) + '|' + (T.hand.length + E.hand.length - n0);
            o.w3 = spin(3) + '|' + (a.stunned > 0); a.stunned = 0;
            const l0 = _cb.inst.level - 1, p0 = _cb.inst.pending; _cb.inst.level = l0;   /* (one under the level reached, so the level can be won) */ o.w4 = spin(4) + '|' + (_cb.inst.level - l0) + (_cb.inst.pending - p0); _cb.inst.level = l0 + 1; _cb.inst.pending = p0;
            const h5 = a.health; o.w5 = spin(5) + '|' + (a.health < h5); a.health = a.maxHealth;
            for (const u of sq) u.health = u.maxHealth; o.pass = spin(0);
            cubeLoadoutSet('gunslinger', ['house_edge', 'jackpot', 'insurance', 'all_in']);
            const cls0 = a.className, br0 = a.bodyR, bon0 = CARD_BATTLE.foeBlock.on; a.className = 'tank'; a.bodyR = 0; CARD_BATTLE.foeBlock.on = true; CARD_BATTLE.deal.rnd = () => 0.2; o.b0 = _cbFoeBlocks(a) + ':' + cubeFoeRollCut(a); again(); o.he = play('house_edge'); CARD_BATTLE.deal.rnd = () => 0.2; o.b1 = _cbFoeBlocks(a) + ':' + cubeFoeRollCut(a); _cb.round++; o.b2 = cubeFoeRollCut(a); _cb.round--; a.className = cls0; a.bodyR = br0; CARD_BATTLE.foeBlock.on = bon0;
            E.on.clear(); CARD_BATTLE.deal.rnd = () => 0.01; again(); o.jp = play('jackpot'); o.jpSay = said(); o.three = (E.on.get(sq[0]) || []).length >= Math.max(3, cardBattleCost(sq[0], 'ult')) && (E.on.get(sq[0]) || []).every(x => x === sq[0].element);
            E.on.clear(); const seq = [0.01, 0.99, 0.5]; let i = 0; CARD_BATTLE.deal.rnd = () => seq[i++ % 3]; again(); play('jackpot'); o.mixed = sq.map(u => (E.on.get(u) || []).length).join();
            const el2 = sq[2].element; sq[2].element = 'none'; E.on.clear(); CARD_BATTLE.deal.rnd = () => 0.99; again(); play('jackpot'); o.noneSkip = [(E.on.get(sq[2]) || []).length, (E.on.get(sq[1]) || []).length >= 3].join(); sq[2].element = el2;
            for (const u of sq) u._el0 = u.element; for (const u of sq) u.element = 'none'; again(); o.noEl = play('jackpot'); o.noElSay = said(); o.noElPower = cubePower(); for (const u of sq) { u.element = u._el0; delete u._el0; }
            CARD_BATTLE.deal.rnd = rnd0; __cubeOff(); return o; })()`);
        same(r.ins, true, 'INSURANCE'); same(r.h1, 1, 'a killing blow leaves it at 1'); same(r.h2, 1, 'and another, still 1'); same(r.other, true, 'only the one insured'); same(r.after, true, 'gone with the round');
        same(r.hs, true, 'HOT STREAK'); same(r.notYours, 0, 'an enemy not felled by yours owes nothing'); same(r.owed, 1, 'one felled by yours owes a card'); same(r.drew, '1|0', 'drawn as the next round begins');
        same(r.short, false, 'ALL IN with 2 power'); ok(/NEEDS 3 POWER/.test(r.shortSay), 'said so: ' + r.shortSay); same(r.ai, true, 'ALL IN'); same(r.d1, r.d0 * 2, 'a hit of yours, double: ' + r.d0 + ' then ' + r.d1); same(r.power, 0, 'all 3 power'); same(r.foeOn, 1, 'not the enemies\' hits'); same(r.cube, 1, 'not the cube\'s'); same(r.next, r.d0, 'next round, as before');
        ok(/HEALS/.test(r.w0) && /true$/.test(r.w0), 'prize 1, the squad heals: ' + r.w0); ok(/ENERGY EACH\|true$/.test(r.w1), 'prize 2, one energy each, its own element: ' + r.w1);
        same(r.w2.split('|')[1], '3', 'prize 3, three cards'); ok(/STUNNED\|true/.test(r.w3), 'prize 4, the enemies stunned: ' + r.w3); ok(/INSTINCT LEVEL · ONE MORE CARD A ROUND\|10$/.test(r.w4), 'prize 5, a level and nothing owed (no upgrade to choose since 2026-12-19): ' + r.w4); ok(/20 DAMAGE/.test(r.w5) && /true$/.test(r.w5), 'prize 6, damage: ' + r.w5);
        ok(/ENERGY EACH/.test(r.pass), 'nobody hurt: the heal passes to the next prize: ' + r.pass);
        same(r.b0, 'true:0', 'a tank blocks on a roll of 0.2 (35%)'); same(r.he, true, 'HOUSE EDGE'); same(r.b1, 'false:0.25', 'this round 25 points less (10%): not on 0.2'); same(r.b2, 0, 'gone with the round');
        same(r.jp, true, 'JACKPOT'); ok(/THREE ALIKE/.test(r.jpSay), 'three alike: ' + r.jpSay); same(r.three, true, 'its follower\'s Ultimate paid for, in its own element'); same(r.mixed, '1,1,1', 'three reels on three: one each'); same(r.noneSkip, '0,true', 'a follower not yet evolved (element "none") is on no reel');
        same(r.noEl, false, 'JACKPOT with no follower evolved'); ok(/NO FOLLOWER WITH AN ELEMENT/.test(r.noElSay), 'said so: ' + r.noElSay); same(r.noElPower, 3, 'nothing spent');
        const H = rd('js/helpers.js'), C = rd('js/combat.js'); ok(/cubeAllIn\(source, target\)/.test(H) && /cubeInsured\(target, dmg\)/.test(H), 'applyDamage asks ALL IN and INSURANCE'); ok(/cubeFoeRollCut\(src\)/.test(C), 'a robot\'s form\'s status roll asks HOUSE EDGE');
    });
    check('the Technomancer\'s: CONVERTER (TRANSFER until 2026-12-28) turns all the energy on one of yours into its own element, once what it holds needs it; BACKUP brings the last tactic card played back; CAPACITOR keeps energy from lapsing once; SALVAGE trades a card of the hand for 2 energy; GRID LINK puts 1 more energy in the bank at the start of each of the next 3 rounds (2026-12-28), a follower\'s element in turn, in the hand with the bank full, lost with both full; UPLINK draws one more tactic card a round', () => {
        const r = J(`(function(){ const o = {}; const { f, a, play, again, said } = __cube('technomancer', 4), g = followers[1], E = _cb.en, T = _cb.tc; E.on.clear(); cubeLoadoutSet('technomancer', ['transfer', 'backup', 'capacitor', 'salvage']);   /* (the four tested here: the trick card is in the default since 2026-12-20) */
            o.none = play('transfer', f); o.noneSay = said(); E.on.set(f, [f.element, f.element]); o.own = play('transfer', f); o.ownSay = said(); o.spentYet = cubePower(); E.on.set(f, ['ice', f.element, 'flux']); E.total = { ice: 1, fire: 4 }; o.conv = play('transfer', f); o.now = (E.on.get(f) || []).join() + '|' + [E.total.ice, E.total.fire].join(); o.convSay = said(); again();
            T.used = ['focus', 'rally']; T.hand = []; o.bk = play('backup'); o.hand = T.hand.join(); o.used = T.used.join(); again();
            E.on.clear(); E.on.set(f, [f.element, 'zzz']); o.cap = play('capacitor'); _cbEnLapse(); o.kept = (E.on.get(f) || []).length; _cbEnLapse(); o.lapsed = (E.on.get(f) || []).length; again();
            E.on.clear(); T.hand = ['cover']; T.used = []; o.sal = play('salvage', g); o.gained = (E.on.get(g) || []).join(); o.disc = T.used.join() + '|' + T.hand.length; again();
            cubeLoadoutSet('technomancer', ['transfer', 'grid_link', 'uplink', 'backup']); E.on.clear(); E.on.set(g, ['electric', 'electric']); o.gl = play('grid_link'); o.n1 = _cbEnCount(f);
            { const st0 = CARD_BATTLE.store, one0 = CARD_BATTLE.oneHand; CARD_BATTLE.store = CARD_BATTLE.oneHand = true; E.bank = []; E.hand = []; T.hand = []; const L0 = _cb.inst.level; _cb.inst.level = 2; o.sup = []; for (let k = 0; k < 4; k++) { cubeOptionsRound(); if (k === 3) { again(); _cb.inst.level = 4; play('grid_link'); _cb.inst.level = 2; T.hand = Array(_cbHandMax(_cb)).fill('focus'); E.hand = []; } cubeSupplyRound(); o.sup.push(E.bank.join('+') + '/' + E.hand.join('+') + '/' + _cb.cube.supply); } o.supSay = said(); o.els = _cbElOrder().filter(_cbAlive).map(u => u.element).join(); _cb.inst.level = L0; CARD_BATTLE.store = st0; CARD_BATTLE.oneHand = one0; T.hand = []; again(); }
            const d0 = T.draw; o.up = play('uplink'); o.draw = T.draw - d0; o.cost2 = cubePower(); __cubeOff(); return o; })()`);
        same(r.none, false, 'CONVERTER on one with no energy'); ok(/NO ENERGY TO CHANGE/.test(r.noneSay), 'said so: ' + r.noneSay); same(r.own, false, 'all its own already'); ok(/IS FIRE ALREADY/.test(r.ownSay), 'said so: ' + r.ownSay); same(r.spentYet, 3, 'nothing spent'); same(r.conv, true, 'played'); same(r.now, 'fire,fire,fire|0,5', 'all of it its own element, and so the deck\'s cards'); ok(/2 ENERGY ON .* NOW FIRE/.test(r.convSay), r.convSay);
        same(r.bk, true, 'BACKUP'); same(r.hand, 'rally', 'the last played, back in the hand'); same(r.used, 'focus', 'out of the used pile'); same(r.cap, true, 'CAPACITOR'); same(r.kept, 2, 'nothing lapsed this round'); same(r.lapsed, 1, 'the next round it does');
        same(r.sal, true, 'SALVAGE'); same(r.gained, 'electric,electric', '2 energy of its own element'); same(r.disc, 'cover|0', 'the hand\'s card discarded'); same(r.gl, true, 'GRID LINK'); same(r.n1, 0, 'no energy is shared now'); { const E = r.els.split(','), e = k => E[k % E.length]; same(r.sup.join(' '), [e(0) + '//2', e(0) + '+' + e(1) + '//1', e(0) + '+' + e(1) + '/' + e(2) + '/0', e(0) + '+' + e(1) + '//2'].join(' '), 'three rounds: the bank, then the hand; both full, lost'); ok(/NO ROOM/.test(r.supSay), r.supSay); }
        same(r.up, true, 'UPLINK'); same(r.draw, 1, 'one more tactic card a round'); same(r.cost2, 1, 'it cost 2 power');
    });
    check('the Mutator\'s: SAMPLE draws a card for each harmful status on the enemies; GROUND clears one of yours; REGROW heals a quarter; ADAPT keeps off a status it has had; CATALYST lengthens the enemies\' statuses by a turn; EVOLVE does nothing for now (2026-12-19)', () => {
        const r = J(`(function(){ const o = {}; const { f, a, play, again, said } = __cube('mutator', 4), E = _cb.en, T = _cb.tc; cubeLoadoutSet('mutator', ['sample', 'ground', 'regrow', 'adapt']);   /* (the four tested here: the trick card is in the default since 2026-12-20) */
            o.dry = play('sample'); o.drySay = said(); a.burning = 200; a.slowed = 200; E.pool.push('fire', 'ice'); T.pool.push('focus', 'rally'); const n0 = E.hand.length + T.hand.length; o.sm = play('sample'); o.drew = E.hand.length + T.hand.length - n0; again();
            o.clean = play('ground', f); f.burning = 120; f.stunned = 60; o.gr = play('ground', f); o.left = f.burning + f.stunned; again();
            o.full = play('regrow', f); f.health = f.maxHealth * 0.5; o.rg = play('regrow', f); o.hp = +(f.health / f.maxHealth).toFixed(2); again();
            f.slowed = 60; cubeOptionsTick(); f.slowed = 0; o.ad = play('adapt', f); f.slowed = 90; f.blinded = 90; cubeOptionsTick(); o.off = f.slowed; o.newOne = f.blinded; f.blinded = 0; again();
            cubeLoadoutSet('mutator', ['sample', 'catalyst', 'evolve', 'ground']); a.burning = 100; a.slowed = 0; const N = _cbTurnFrames(1); o.cat = play('catalyst'); o.longer = a.burning - 100 === N; again();
            const p0 = _cb.inst.pending, dn = cardBattleDrawN(); o.ev = play('evolve'); o.evSay = said(); o.owed = (_cb.inst.pending - p0) + ':' + (cardBattleDrawN() - dn); o.cost2 = cubePower(); o.evCard = cubeOptionCards().filter(c => c.id === 'evolve').map(c => c.ready + ':' + c.st).join(); a.burning = 0; __cubeOff(); return o; })()`);
        same(r.dry, false, 'SAMPLE with no status on the enemies'); ok(/NO STATUS/.test(r.drySay), 'said so: ' + r.drySay); same(r.sm, true, 'SAMPLE'); same(r.drew, 2, 'a card for each of the two statuses');
        same(r.clean, false, 'GROUND with nothing on it'); same(r.gr, true, 'GROUND'); same(r.left, 0, 'its statuses gone'); same(r.full, false, 'REGROW on one not hurt'); same(r.rg, true, 'REGROW'); same(r.hp, 0.75, 'a quarter healed');
        same(r.ad, true, 'ADAPT'); same(r.off, 0, 'a status it has had is kept off'); same(r.newOne, 90, 'a new one still lands'); same(r.cat, true, 'CATALYST'); same(r.longer, true, 'a turn longer'); same(r.ev, false, 'EVOLVE refused: its extra card dropped (the owner, 2026-12-19: "Drop the extra card"), its effect open'); ok(/EVOLVE · NOTHING FOR NOW/.test(r.evSay), 'said so: ' + r.evSay); same(r.owed, '0:0', 'nothing owed, no card more a round'); same(r.cost2, 3, 'no power spent'); same(r.evCard, 'false:NOTHING FOR NOW', 'its card says so');
    });

    check('THE TRICK CARD (the owner, 2026-12-20: "create the trick card with the same specs and treat it like its own class, even though each class can use it"; "Becomes trick only", "No attack, as before", "Takes a class card\'s place", "Skull and crossbones"): DEAD MAN\'S SWITCH is every class\'s, one of the four in a class card\'s place; refused under 3 Instinct over the start, on a follower whose turn is spent, or dropped on no follower; played, 3 levels paid, no power, its follower\'s turn (no attack), armed; the cube\'s one card that round; the deck card gone, a save\'s copies paid back; its face TRICK CARD in the trick colour with the skull', () => {
        const r = J(`(function(){ const o = {}; o.every = ['gunslinger', 'technomancer', 'mutator'].map(c => cubeOptionIds(c).indexOf('dead_mans_switch') >= 0).join() + ':' + cubeOptionIds('trick').length + ':' + cubeOptionIds(null).length;
            o.look = [CUBE_OPTIONS.dead_mans_switch.cls, cubeClsName('trick'), cubeClsColour('trick'), cardIconHas('class:trick'), cardIconHas('option:dead_mans_switch'), CARD_ICON_SOURCE['class:trick']].join();
            o.cut = tacticIs('dead_mans_switch') + ':' + TACTIC_CUT.dead_mans_switch + ':' + Object.keys(CARD_CHANCE).indexOf('dead_mans_switch') + ':' + (shopSellPrice('tactic:dead_mans_switch') > 0);
            o.five = cubeLoadoutSet('mutator', ['dead_mans_switch', 'sample', 'ground', 'regrow']) + ':' + cubeLoadout('mutator').join('+') + ':' + cubeLoadoutSet('mutator', ['sample', 'ground', 'regrow', 'adapt']) + ':' + cubeLoadout('mutator').indexOf('dead_mans_switch'); for (const k in CUBE_LOADOUT) delete CUBE_LOADOUT[k];
            { const { f, a, play, said, again } = __cube('technomancer', 2), g = followers[1], opt = () => { const c = cardBattleCards(player).find(c => c.id === 'dead_mans_switch'); return c ? c.id + (c.ready ? '+' : '-') + ':' + c.st : 'none'; }; o.low = opt(); o.lowPlay = play('dead_mans_switch', f) + ':' + said();
              _cb.inst.level = INSTINCT.start + 3; o.ready = opt(); o.none = play('dead_mans_switch', null) + ':' + said();
              o.spent = cardBattlePlay(g, 'basic', null, a) + ':' + play('dead_mans_switch', g) + ':' + /IS ITS TURN|HAS ITS ORDER/.test(said()) + ':' + _cb.inst.level;
              const p0 = cubePower(); o.play = play('dead_mans_switch', f) + ':' + (_cb.inst.level - INSTINCT.start) + ':' + (cubePower() === p0) + ':' + _cb.acted.has(f) + ':' + f._cbActWord + ':' + (f._cbDms === _cb.round) + ':' + _cb.youActed + ':' + /DEAD MAN'S SWITCH · 3 INSTINCT PAID/.test(said());
              o.attack = cardBattlePlay(f, 'basic', null, a); o.again = play('transfer', g) + ':' + /THE CUBE HAS ACTED/.test(said());
              o.card = cubeOptionCards()[0].col + ':' + cubeOptionCards()[0].trick + ':' + cubeOptionCards()[0].tag;
              __cubeOff(); }
            return o; })()`);
        same(r.every, 'true,true,true:0:0', 'every class\'s; no class of its own to pick, none without a class');
        same(r.look, 'trick,TRICK,#ff5fd2,true,true,skull-crossed-bones', 'the trick class: its name, colour, the skull, its symbol');
        same(r.cut, 'false:unrefined:-1:true', 'the deck card gone, paid back at its old rarity');
        same(r.five, 'true:dead_mans_switch+sample+ground+regrow:true:-1', 'in a class card\'s place, or left out');
        same(r.low, 'dead_mans_switch-:AT INSTINCT 4', 'not before Instinct 4'); ok(/^false:.*AT INSTINCT 4/.test(r.lowPlay), 'refused: ' + r.lowPlay);
        same(r.ready, 'dead_mans_switch+:3 INSTINCT', 'ready at 3 over the start'); ok(/^false:.*ON ONE OF YOURS/.test(r.none), 'on no follower: ' + r.none);
        same(r.spent, 'true:false:true:' + (1 + 3), 'a follower whose turn is spent: refused, nothing paid');
        same(r.play, 'true:0:true:true:DEAD MAN\'S SWITCH:true:true:true', 'played: 3 levels, no power, its turn, armed, the cube\'s card for the round');
        same(r.attack, false, 'no attack this turn'); same(r.again, 'false:true', 'the cube has acted');
        same(r.card, '#ff5fd2:true:INSTINCT 4 · 3 INSTINCT', 'its card in the trick colour');
    });
    check('THE CLASS SCREEN (js/cubeoptions.js, js/cardsui.js; the owner: "On the class screen", "Six, pick four"): a tap takes an option out or puts one in; a fifth is refused; fewer than four chosen, the places left are the lowest levels of the rest; not in a battle; the choice is saved with the run and a record without it or with nonsense in it is read past', () => {
        const r = J(`(function(){ const o = {}; __fresh(1); cubeLoadoutReset(); const c = 'gunslinger';
            o.def = cubeOptionChosen(c).join('+'); o.fifth = cubeOptionToggle(c, 'jackpot'); o.out = cubeOptionToggle(c, 'hot_streak'); o.three = cubeOptionChosen(c).join('+'); o.fill = cubeLoadout(c).join('+');
            o.inn = cubeOptionToggle(c, 'jackpot'); o.four = cubeLoadout(c).join('+'); o.other = cubeOptionToggle(c, 'transfer');
            const S = deckSaveCollect(); o.saved = JSON.stringify(S.options); cubeLoadoutReset(); o.reset = cubeLoadout(c).join('+'); deckSaveApply(S); o.back = cubeLoadout(c).join('+');
            deckSaveApply({ v: 1, options: { gunslinger: ['house_edge', 'nonsense', 7, 'house_edge', 'transfer', 'shoot', 'bounty'], wizard: ['x'], mutator: 'no' } }); o.odd = cubeLoadout(c).join('+') + '|' + cubeLoadout('mutator').join('+'); deckSaveApply({ v: 1 }); o.old = cubeLoadout(c).join('+');
            deckReset(); o.newGame = Object.keys(CUBE_LOADOUT).length;
            { const A = __deck(3); CARD_BATTLE.cubeOptions = true; o.inBattle = cubeOptionToggle(c, 'house_edge'); cardBattleReset(); CARD_BATTLE.cubeOptions = false; }
            const ui = require ? '' : ''; return o; })()`.replace("const ui = require ? '' : ''; ", ''));
        same(r.def, 'dead_mans_switch+insurance+hot_streak+all_in', 'never chosen: the trick card and the three of the lowest levels (2026-12-20)'); same(r.fifth, 'TAKE ONE OUT FIRST', 'a fifth refused'); same(r.out, '', 'one taken out'); same(r.three, 'dead_mans_switch+insurance+all_in', 'three chosen'); same(r.fill, 'dead_mans_switch+insurance+all_in+hot_streak', 'the place left filled by the lowest of the rest');
        same(r.inn, '', 'another put in'); same(r.four, 'dead_mans_switch+insurance+all_in+jackpot', 'the four brought'); same(r.other, "NOT THIS CLASS'S", 'another class\'s option');
        same(r.saved, '{"gunslinger":["dead_mans_switch","insurance","all_in","jackpot"]}', 'saved with the decks'); same(r.reset, 'dead_mans_switch+insurance+hot_streak+all_in', 'cleared'); same(r.back, 'dead_mans_switch+insurance+all_in+jackpot', 'loaded back');
        same(r.odd, 'house_edge+dead_mans_switch+insurance+hot_streak|dead_mans_switch+sample+ground+regrow', 'nonsense, and the Gunslinger\'s old options (SHOOT, BOUNTY: before build 2026-11-17ig), read past: what is valid kept, the rest filled'); same(r.old, 'dead_mans_switch+insurance+hot_streak+all_in', 'a record from before: the default four'); same(r.newGame, 0, 'NEW GAME clears the choice'); same(r.inBattle, 'NOT IN A BATTLE', 'not in a battle');
        const ui = rd('js/cardsui.js'); ok(/tabs\.push\(\["options"/.test(ui) && /function _cdOptionsBody/.test(ui) && /cubeOptionToggle\(cls, id\)/.test(ui), 'the CARDS screen has the class\'s tab, its rows and their taps');
    });

    check('THE SLIM HUD (the owner, 2026-12-05: the floating player head gone, "We\'re [phasing] out all that stuff even the ultimate"): in the Instinct game (the deck on) nothing hurts the cube and no enemy of a battle goes for it; off, the cube is hurt as before; THE CORE keeps only its slab there; YOU\'s plate opens the four options in place of the hand, shut again by playing one or a new round', () => {
        const r = J(`(function(){ const o = {}; __fresh(1); CARD_BATTLE.deck = false; o.offSlim = hudSlim(); health = PLAYER_HITS; player.invuln = 0; o.offHurt = hurtPlayer(1, 0, null) + ':' + health; health = PLAYER_HITS; player.invuln = 0;
            CARD_BATTLE.deck = true; o.onSlim = hudSlim(); o.onHurt = hurtPlayer(1, 0, null) + ':' + health; CARD_BATTLE.deck = false;
            { const { a, play } = __cube('mutator', 4); o.shut0 = cubeIsOpen(); cubeOpenSet(true); o.open = cubeIsOpen(); a.burning = 200; _cb.en.pool.push('fire'); _cb.tc.pool.push('focus'); play('sample'); o.afterPlay = cubeIsOpen(); cubeOpenSet(true); cubeOptionsRound(); o.afterRound = cubeIsOpen(); a.burning = 0; __cubeOff(); }
            return o; })()`);
        same(r.offSlim, false, 'the deck off: THE CORE whole'); same(r.offHurt, 'true:' + (J('PLAYER_HITS') - 1), 'the cube hurt as before'); same(r.onSlim, true, 'the deck on: slim'); same(r.onHurt, 'false:' + J('PLAYER_HITS'), 'nothing hurts the cube');
        same(r.shut0, false, 'the four shut at first'); same(r.open, true, 'opened'); same(r.afterPlay, false, 'an option played: the hand back'); same(r.afterRound, false, 'a new round: the hand back');
        const cb = rd('js/cardbattle.js'), core = rd('js/corehud.js'), fan = rd('js/cardfan.js'), html = rd('game.html');
        ok(/!\(typeof hudSlim === "function" && hudSlim\(\)\)\) ours\.push\(player\)/.test(cb), 'no enemy of a battle goes for the cube when slim');
        ok(/classList\.toggle\("core-slim", slim\)/.test(core) && /body\.core-slim #coreHud > :not\(\.core-slab\) \{ display: none !important; \}/.test(html), 'THE CORE keeps only its slab');
        ok(/cubeOpenSet\(shown \? !cubeIsOpen\(\) : false\)/.test(fan) && /if \(you\) _cf\.view = open \? "own" : "hand";/.test(fan) && /else if \(_cf\.view === "hand"\) doHand\(\); else doOwn\(\);/.test(fan), 'YOU\'s plate opens the four in place of the hand');
    });

    check('THE FOLLOWER A CARD GOES ONTO, LIT (the owner, 2026-12-18: "you move the card over to the creature tile or the creature roster menu tab, and that creature tab or tile lights up"; "Plate and hex together", "Light up red"): an energy card over one of yours, gold; a tactic card over one that cannot play it, red with why; over the shown one on the floor, that one; a MODIFY card over an attack card, its follower; let go on the shown one\'s own plate, it plays it (over the rest of the hand, nothing); the plate\'s mark and the hex drawn', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1]; _cb.tc.hand = ['refresh', 'heavy_blow']; _cb.en.hand = ['fire'];
            for (const u of [f, g]) u.evolved = null; f.role = 'brawler'; g.role = 'brawler'; const ev = { clientX: 0, clientY: 0 }, keep = {}; for (const k of ['_cbDragAlly', '_cbOverBand', '_cbBandAlly', '_cbChipAlly', '_cbDragFoe', '_cbFoeOnTileAt', '_cbModAt']) keep[k] = globalThis[k];
            const put = (D) => { _cbDrag = D; _cbOntoSet(D, ev); const T = cardBattleOnto(); return T ? (T.f === f ? 'f' : T.f === g ? 'g' : '?') + ':' + T.ok + (T.why ? ':' + T.why : '') + ':' + _cbOntoK : 'none:' + _cbOntoK; };
            o.energy = put({ kind: 'energy', id: 'fire', f: player, ally: g, aim: g });
            o.mage = put({ kind: 'chance', id: 'refresh', f, ally: g, aim: g });
            _cbOverBand = () => false; _cbDragFoe = () => null; _cbFoeOnTileAt = () => null; _cbDragAlly = () => f; _cbModAt = () => null;
            o.ownFloor = put({ kind: 'chance', id: 'heavy_blow', f, ally: null, aim: true });
            _cbModAt = () => ({ f: g, on: 'basic' }); o.modify = put({ kind: 'chance', id: 'heavy_blow', f, ally: null, aim: null }); _cbModAt = keep._cbModAt;
            o.none = put({ kind: 'move', id: null, f, ally: null, aim: a });
            _cbOverBand = () => true; _cbBandAlly = () => f; _cbChipAlly = () => f; const D = { kind: 'chance', id: 'heavy_blow', f, ally: null, aim: null }; o.plate = (_cbDragAim(D, ev) === f) + ':' + (D.ally === f);
            _cbChipAlly = () => null; const D2 = { kind: 'chance', id: 'heavy_blow', f, ally: null, aim: null }; o.hand = String(_cbDragAim(D2, ev)) + ':' + D2.ally;
            for (const k in keep) globalThis[k] = keep[k]; _cbDrag = null; _cbOntoMark(null); o.cleared = String(_cbOntoK); cardBattleReset(); return o; })()`);
        same(r.energy, 'g:true:1+', 'an energy card over one of yours: it, gold'); ok(/^g:false:A MAGE'S CARD:1-$/.test(r.mage), 'REFRESH over a Brawler: red, why: ' + r.mage);
        same(r.ownFloor, 'f:true:0+', 'a tactic card over the shown follower on the floor: that one'); same(r.modify, 'g:true:1+', 'a MODIFY card over an attack card: its follower'); same(r.none, 'none:null', 'an attack card: no follower lit');
        same(r.plate, 'true:true', 'over the shown one\'s own plate: aimed at it'); same(r.hand, 'null:null', 'over the rest of the hand: nothing, as before'); same(r.cleared, 'null', 'put down: nothing lit');
        const cb = rd('js/cardbattle.js'), cs = rd('js/cardshapes.js'), html = rd('game.html');
        ok(/if \(D\.ally && aim === D\.ally && \(D\.ally !== D\.f \|\| D\.kind === "chance"\)\) \{ hear\("modify", cardBattlePlay\(D\.ally/.test(cb), 'let go on its own plate: it plays it'); ok(/_cbDragCancel\(\) \{ const D = _cbDrag; if \(!D\) return; _cbDrag = null; _cbOntoMark\(null, true\);/.test(cb), 'the mark taken off when the drag ends');
        ok(/if \(D && D\.onto\) return _csDrawOnto\(V, D\);/.test(cs) && /D\.ontoWhy \? "#ff4a3a" : "#ffe733"/.test(cs), 'its hex drawn gold or red'); ok(/\.cf-chip\.cb-onto \.cf-pl \{[^}]*#ffe733/.test(html) && /\.cf-chip\.cb-onto-no \.cf-pl \{[^}]*#ff4a3a/.test(html), 'its plate gold or red');
    });
    check('YOUR FOLLOWER ON THE MAP (the owner, 2026-12-18: "click on the creature to move it. Or long press on it to see its moves on the map"; "Both ways", "Where it can walk"): a tap picks it (where it can walk lit, its hex ringed), a tap on a lit hex is its MOVE order, a tap elsewhere or on it again puts it down; one that cannot move says why; a long press shows where it can walk while held and orders nothing; a press moved is its plate\'s drag; none of it out of your round or off the floor', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1]; const keep = { A: _cbDragAlly, T: _cbPressTile }; let under = null, tile = null; _cbDragAlly = () => under; _cbPressTile = () => tile;
            const ev = (id) => ({ target: canvas, pointerId: id || 1, clientX: 100, clientY: 100, isPrimary: true, cancelable: true, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() { this.stopped = true; } });
            const tap = (who, t) => { under = who; tile = t || null; const e = ev(); const d = cardBattlePressDown(e); const u = cardBattlePressUp(ev(), false); return d + ':' + u + ':' + !!e.stopped; };
            const nm = u => u === f ? 'f' : u === g ? 'g' : String(u); const W = () => { const M = cardBattleMapWalk(); return M ? nm(M.f) + ':' + M.picked : 'none'; };
            o.offMap = String(cardBattlePressDown({ target: document.body, pointerId: 1, clientX: 0, clientY: 0, isPrimary: true })); _cbPress = null;
            o.empty = tap(null) + ':' + W();
            _cb.popPick = null; o.pick = tap(f) + ':' + nm(_cb.sel) + ':' + W(); o.shownF = nm(_cb.popPick); o.again = tap(f) + ':' + _cb.sel + ':' + W(); o.shownAgain = nm(_cb.popPick); tap(g); o.shownG = nm(_cb.popPick); tap(g);   /* (ITS ATTACKS PULLED UP, the owner, 2026-12-28: the one tapped on the floor is the one shown; put down again, still shown) */
            tap(f); o.other = tap(g) + ':' + nm(_cb.sel); o.away = tap(null, null) + ':' + _cb.sel + ':' + _cb.orders.filter(x => x.kind === 'walk').length;
            const sq = cardBattleWalkSquares(f); tap(f); const n0 = _cb.orders.length; o.go = tap(null, { x: sq[0][0], y: sq[0][1], tile: true }) + ':' + _cb.sel + ':' + _cb.orders.filter(x => x.f === f && x.kind === 'walk').length + ':' + (_cb.orders.length - n0);
            o.spent = tap(f) + ':' + _cb.sel + ':' + /TAP A LIT HEX/.test((_cb.say || {}).text || '') + ':' + ((_cb.say || {}).text || '').length;
            under = g; const e1 = ev(); cardBattlePressDown(e1); _cbPressLong(_cbPress); o.long = W() + ':' + nm(_cb.peek); cardBattlePressUp(ev(), false); o.longUp = W() + ':' + _cb.peek + ':' + _cb.orders.filter(x => x.f === g).length;
            under = g; cardBattlePressDown(ev()); const mv = ev(); mv.clientX = 160; cardBattlePressMove(mv); o.drag = (_cbDrag ? nm(_cbDrag.f) + ':' + _cbDrag.kind + ':' + _cbDrag.plate : 'none') + ':' + _cbPress; { const cf = _cf; _cf = null; _cbDragCancel(); _cf = cf; }   /* (the fan's layout needs a real page: tests/cardfan.js) */
            /* A MOVE ONTO AN ENEMY IS ITS BASIC ATTACK (the owner, 2026-12-28): with g picked, the enemy's hex tapped; then g's MOVE dragged and let go on the enemy's hex */
            { const FT = _cbFoeOnTileAt, OB = _cbOverBand, basics = u => _cb.orders.filter(x => x.f === u && x.kind === 'basic' && x.target === a).length, walks = u => _cb.orders.filter(x => x.f === u && x.kind === 'walk').length; cardBattleResetUnit(g); _cb.acted.delete(g); _cb.sel = null;
                _cbFoeOnTileAt = () => null; tap(g); _cbFoeOnTileAt = () => a; o.foeTap = tap(g, null) + ':' + _cb.sel + ':' + basics(g) + ':' + walks(g);   /* (the finger on the enemy's hex, though one of yours is within reach of the finger: the enemy's) */ o.foeNoSel = String(cardBattlePressDown(ev())); _cbPress = null; cardBattleResetUnit(g); _cb.acted.delete(g);
                _cbFoeOnTileAt = () => null; tap(g); tap(null, null); o.noFoeTap = basics(g) + ':' + walks(g) + ':' + _cb.sel;   /* (no enemy there, no lit hex: put down, nothing ordered) */
                _cbOverBand = () => false; under = g; cardBattlePressDown(ev()); const m2 = ev(); m2.clientX = 160; cardBattlePressMove(m2); const dragging = !!_cbDrag && _cbDrag.kind === 'walk'; _cbFoeOnTileAt = () => a; { const cf = _cf; _cf = null; try { _cbDragMove(ev()); o.foeLit = !!_cbDrag && _cbDrag.foe === a; _cbDragEnd(ev()); } finally { _cf = cf; } } o.foeDrag = dragging + ':' + basics(g) + ':' + walks(g);
                _cbFoeOnTileAt = FT; _cbOverBand = OB; cardBattleResetUnit(g); _cb.acted.delete(g); _cb.sel = null; }
            const T0 = _cb.turn; _cb.turn = { who: 'foe' }; o.notYours = tap(g) + ':' + _cb.sel; _cb.turn = T0;
            { const so = typeof showcaseOn === 'function' ? showcaseOn : null; showcaseOn = () => true; o.stage = tap(g) + ':' + _cb.sel; showcaseOn = so || (() => false); }
            _cbDragAlly = keep.A; _cbPressTile = keep.T; cardBattleReset(); o.reset = _cb.sel + ':' + _cb.peek + ':' + _cbPress; return o; })()`);
        same(r.offMap, 'false', 'a press on the page, not the floor: not the battle\'s'); same(r.empty, 'false:false:false:none', 'a press on no follower, none picked: not the battle\'s');
        same(r.pick, 'true:true:true:f:f:true', 'a tap on one of yours: taken, it picked, where it can walk lit, its hex ringed'); same(r.again, 'true:true:true:null:none', 'tapped again: put down'); same(r.foeTap, 'true:true:true:null:1:0', 'A MOVE ONTO AN ENEMY IS ITS BASIC ATTACK (the owner, 2026-12-28: "if you decide to move to where the enemy creature is intentionally, you just do the basic attack on it"): one of yours picked, the enemy\'s hex tapped: its basic attack ordered on that enemy, no MOVE, it is put down'); same(r.noFoeTap, '0:0:null', 'no enemy there and no lit hex: nothing ordered'); same(r.foeNoSel, 'false', 'none of yours picked: a press on an enemy\'s hex is not the map\'s (it is PICK THE ENEMY FIRST\'s, js/effectmarks.js), though one of yours stands within reach of the finger'); same(r.foeDrag + ':' + r.foeLit, 'true:1:0:true', 'its MOVE dragged and let go on the enemy\'s hex: its basic attack on that enemy, the enemy lit under the finger'); same(r.shownF + ':' + r.shownAgain + ':' + r.shownG, 'f:f:g', 'ITS ATTACKS PULLED UP (the owner, 2026-12-28: "whenever you select a creature on the map tiles [...] it will pull them up"): the one tapped on the floor is the one whose cards are shown, still shown when put down, another tapped shown in its place');
        same(r.other, 'true:true:true:g', 'a tap on another of yours: that one picked'); same(r.away, 'true:true:true:null:0', 'a tap elsewhere: put down, nothing ordered');
        same(r.go, 'true:true:true:null:1:1', 'a tap on a lit hex: its MOVE order'); ok(/^true:true:true:null:false:[1-9]/.test(r.spent), 'one with its order: not picked, why said: ' + r.spent);
        same(r.long, 'g:false:g', 'a long press: where it can walk, while held'); same(r.longUp, 'none:null:0', 'let go: gone, nothing ordered');
        same(r.drag, 'g:walk:true:null', 'a press moved: its plate\'s drag, the MOVE order\'s'); same(r.notYours, 'false:false:false:null', 'out of your round: nothing'); same(r.stage, 'false:false:false:null', 'the catalog\'s stage (js/showcase.js): nothing, its tap plays the attack'); same(r.reset, 'null:null:null', 'the battle\'s end: nothing left picked');
        ok(/if \(!D\) \{ const M = typeof cardBattleMapWalk === "function" \? cardBattleMapWalk\(\) : null; if \(M\) _csDrawWalk\(V, M\); return; \}/.test(rd('js/cardshapes.js')), 'the floor draws it (js/cardshapes.js)');
    });
    check('DRAG THE ROSTER PLATE TO MOVE (the owner, 2026-12-05: "drag the roster card to the tile [...] it will light up all the tiles that the creature can go to"; "Remove the card"): a plate is lifted only in your round, for one of yours still with its action and a pace, never the cube; the fan shows no MOVE card; a plate\'s drag lights the MOVE drag\'s tiles and is let go as a MOVE order', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1]; o.cube = cardBattleDragUnit({ clientX: 0, clientY: 0 }, player, null); _cb.acted.add(g); o.spent = cardBattleDragUnit({ clientX: 0, clientY: 0 }, g, null); _cb.acted.delete(g);
            const T0 = _cb.turn; _cb.turn = { who: 'foe' }; o.notYours = cardBattleDragUnit({ clientX: 0, clientY: 0 }, f, null); _cb.turn = T0; o.squares = cardBattleWalkSquares(f).length; cardBattleReset(); return o; })()`);
        same(r.cube, false, 'the cube\'s plate is not lifted'); same(r.spent, false, 'one with its order'); same(r.notYours, false, 'out of your round'); ok(r.squares > 0, 'tiles to light: ' + r.squares);
        const fan = rd('js/cardfan.js'), cb = rd('js/cardbattle.js'), cs = rd('js/cardshapes.js');
        ok(/\(s\.dataset\.kind !== "walk" \|\| uniOn\)\);/.test(fan), 'no MOVE card in the fan'); ok(/closest\("\.cf-chip\[data-i\]"\)/.test(fan) && /cardBattleDragUnit\(e, f, ch\)/.test(fan), 'a plate pressed and moved is lifted; a tap stays a tap');
        ok(/_cbDrag = \{ f, kind: "walk", id: null,[^}]*plate: true \}/.test(cb), 'the lifted plate is the MOVE drag (its tiles lit, js/cardshapes.js _csDrawWalk; let go, a MOVE order)'); ok(/ctx\.globalAlpha = 0\.38 \* br/.test(cs), 'the tiles lit plainly');
    });

    check('NO ACTION POINTS: a slowed enemy is not held (no SLOWED moment), it takes its turn', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __tc([]); a.slowed = 600; a.slowFactor = 0.5; let word = null, went = false; cardBattlePlay(f, 'basic', null, a); cardBattleEndTurn();
            for (let i = 0; i < 4000 && cardBattleActive() && !went; i++) { const T = _cb.turn; if (T && T.who === 'foe' && T.a === a) { if (T.lostWord) word = T.lostWord; else went = true; } __live(1); } o.r = [word, went].join(); cardBattleReset(); return o; })()`);
        same(r.r, ',true', 'its turn, not a SLOWED moment');
    });
    check('PHASE A (build 2026-11-17gw; docs/BATTLE-PLAN.md; its slowed enemy and Instinct 5 under the old rule, CARD_BATTLE.noPoints off): the five STYLE cards on the shared hand (SLEIGHT one more a round, LUCKY DRAW one more once, STACKED DECK the next named, SECOND WIND a PERFECT BLOCK once, FINISHER a card at a kill), their words for the hand; the repair kit retired in the Instinct game and sold for shards; a slowed enemy loses its turn and the slow is spent; Instinct stops at its top, level 6 since 2026-12-19, and gives no action point (the top\'s +1 action dropped, "Drop it"); the whole squad down sends the cube to the Crystal', () => {
        const r = J(`(function(){ const o = {}; const __np = () => { CARD_BATTLE.noPoints = false; }; const n = () => _cb.tc.hand.filter(id => id !== 'shuffle').length; const pool = () => { _cb.tc.pool = ['focus', 'cover', 'rally', 'redraw', 'counter']; _cb.tc.hand = []; _cb.en.pool = []; _cb.en.hand = []; };   /* (the deck: five cards, none energy) */
            const open = () => { pool(); _cb.pile = null; _cb.tc.opened = false; _cb.round = 0; _cbYourTurn(); return n() + ':' + _cb.en.hand.length; };   /* (the battle's first draw: no opening hand since 2026-12-20, ENERGY FROM INSTINCT; it was an opening hand from a deck with six energy cards on top) */
            { const { f, g } = __tc([]); pool(); _cb.round = 3; _cbYourTurn(); o.plain = n(); __wear(f, ['sleight']); pool(); _cb.round = 3; _cbYourTurn(); o.sleight = n(); __wear(g, ['sleight']); pool(); _cb.round = 3; _cbYourTurn(); o.twice = n(); f.cards = []; g.cards = [];
              o.lucky0 = open(); __wear(f, ['lucky_draw']); o.lucky1 = open(); pool(); _cb.round = 3; _cbYourTurn(); o.lucky4 = n(); f.cards = [];
              pool(); o.noNext = cardBattleNextTactic(); __wear(f, ['stacked_deck']); o.next = cardBattleNextTactic(); f.cards = [];
              __wear(f, ['second_wind']); _cb.tc.hand = []; f.health = f.maxHealth * 0.5; _cbStyleTick(); o.sw0 = _cb.tc.hand.join(); f.health = f.maxHealth * 0.3; _cbStyleTick(); _cbStyleTick(); o.sw = _cb.tc.hand.join(); f.health = f.maxHealth; f.cards = [];
              __wear(f, ['finisher']); _cb.tc.hand = []; _cb.tc.pool = ['rally']; f._cbFinisher = true; _cbStyleTick(); o.fin = _cb.tc.hand.join() + ':' + f._cbFinisher; f.cards = [];
              o.words = [equipEffectText({ tactic: { kind: 'sleight', extra: 1 } }), equipEffectText({ tactic: { kind: 'finisher' } })].join('|'); CARD_BATTLE.deck = false; o.oldWords = equipEffectText({ tactic: { kind: 'sleight', extra: 1 } }) + '/' + EQUIP_CARDS.sleight.text; CARD_BATTLE.deck = true; o.cardWords = EQUIP_CARDS.sleight.text; cardBattleReset(); }
            { CARD_BATTLE.deck = true; o.retired = itemRetired('repair_kit') + ':' + itemRetired('ammo'); const s0 = shardCount; playerInv = { repair_kit: 2 }; o.sweep = itemRetiredSweep() + ':' + (shardCount - s0) + ':' + JSON.stringify(playerInv); o.add = invAdd('repair_kit', 1); CARD_BATTLE.deck = false; o.offRetired = itemRetired('repair_kit'); CARD_BATTLE.deck = true; }
            { const { f, a } = __tc([]); __np(); a.slowed = 600; a.slowFactor = 0.5; let word = null; cardBattlePlay(f, 'basic', null, a); cardBattleEndTurn(); for (let i = 0; i < 4000 && cardBattleActive() && !word; i++) { const T = _cb.turn; if (T && T.who === 'foe' && T.a === a && T.lostWord) word = T.lostWord; __live(1); } o.slow = word + ':' + a.slowed; cardBattleReset(); }
            { const { f, g, a } = __tc([]); __np(); instinctTick(40, null); o.cap = _cb.inst.level + ':' + _cb.inst.ticks + ':' + _cb.inst.pending; _cb.inst.pending = 0; _cb.turn = null; _cbYourTurn(); o.ap = _cb.instAp;
              o.one = cardBattlePlay(f, 'basic', null, a) + ':' + cardBattlePlay(f, 'basic', null, a) + ':' + _cb.instAp + ':' + f._cbInstAp; o.gNo = cardBattlePlay(g, 'basic', null, a) + ':' + cardBattlePlay(g, 'basic', null, a) + ':' + (_cb.say ? _cb.say.text : '');
              o.back = cardBattleUnorder(f) + ':' + _cb.instAp + ':' + f._cbInstAp; o.gTwo = cardBattlePlay(g, 'basic', null, a) + ':' + _cb.instAp; o.line = !!document.querySelector('#cbScreen') ; cardBattleReset(); }
            { const { a } = __tc([]); a.health = a.maxHealth = 1e6; const far = Math.hypot(player.x - crystal.x - 2, player.y - crystal.y); for (const u of followers) { u.health = 0; } for (let i = 0; i < 30 && cardBattleActive(); i++) __live(1); o.home = far > 1 && Math.hypot(player.x - crystal.x - 2, player.y - crystal.y) < 0.01; o.ended = !cardBattleActive(); o.homeOff = (CARD_BATTLE.deck = false, cardBattleSquadDownHome()); CARD_BATTLE.deck = true; }
            return o; })()`);
        same(r.plain, 1, 'one tactic card a round'); same(r.sleight, 2, 'SLEIGHT: one more drawn, and the hand\'s cap one more to hold it (the owner, 2026-12-20: "Raise your hand cap by 1"; it was held back by the cap)'); same(r.twice, 2, 'two wearing it: still one more ("No, one SLEIGHT counts")');
        same(r.lucky0, '1:0', 'the battle\'s first draw: its Instinct level, one card, no energy (no opening hand since 2026-12-20)'); same(r.lucky1, '2:0', 'LUCKY DRAW: the battle\'s first turn holds and draws one more (the owner, 2026-12-20: "Start with +1 hand cap"; it was held back by the cap at Instinct 1) (before that: the opening hand sure of one more card that is not energy, 2026-12-19; before that one more card in the opening hand)'); same(r.lucky4, 1, 'and no more after');
        same(r.noNext, null, 'no STACKED DECK, nothing named'); same(r.next, 'COUNTER', 'STACKED DECK names the next tactic card');
        same(r.sw0, '', 'SECOND WIND: nothing above a third'); same(r.sw, 'perfect_block', 'under a third: one PERFECT BLOCK to the hand, once');
        same(r.fin, 'rally:false', 'FINISHER: a kill draws a tactic card at once');
        ok(/EACH TURN/.test(r.words) && /HOLDS ONE MORE/.test(r.words) && /DRAW A CARD AT ONCE/.test(r.words), 'their words for the hand (a CARD, a TURN since 2026-12-20): ' + r.words); ok(/HAND OF 4/.test(r.oldWords), 'the old deal\'s words without the deck: ' + r.oldWords); ok(/EACH TURN/.test(r.cardWords), 'the card itself reads the hand\'s words when shown: ' + r.cardWords);
        same(r.retired, 'true:false', 'the repair kit retired in the Instinct game, nothing else'); same(r.sweep, '2:50:{}', 'two in the bag sold for 25 shards each'); same(r.add, 0, 'none can be added'); same(r.offRetired, false, 'the deck off: the kit as before');
        same(r.slow, 'SLOWED:0', 'a slowed enemy loses its turn and the slow is spent');
        same(r.cap, '6:0:0', 'Instinct stops at level 6: nothing past it, nothing owed'); same(r.ap, 0, 'the top: no action point for the squad (2026-12-19)');
        ok(/^true:false:0:/.test(r.one), 'a follower takes no second order: ' + r.one); ok(/^true:false:.* IS ITS TURN$/.test(r.gNo), 'nor another: ' + r.gNo);
        ok(/^true:0:/.test(r.back), 'taken back: no point anywhere: ' + r.back); same(r.gTwo, 'false:0', 'still one order each');
        same(r.home, true, 'the whole squad down: the cube by the Crystal'); same(r.ended, true, 'the battle over'); same(r.homeOff, false, 'the deck off: the game\'s own fall as before');
        const fan = rd('js/cardfan.js'), el = rd('js/elements.js'), sv = rd('js/facilitysave.js'), ch = rd('js/chests.js');
        ok(/NEXT: " \+ cardBattleNextTactic\(\)/.test(fan), 'the fan\'s deck line names the next card'); ok(/cardBattleIn\(target\)\)\) && typeof applySlow/.test(el), 'an ice hit slows an enemy of a battle, not freezes it');
        ok(/lifetimeKills = Math\.max\(0, d\.kills \| 0\);\n\s*if \(typeof itemRetiredSweep === "function"\) itemRetiredSweep\(\);/.test(sv), 'a save is swept after its shards are back'); ok(/itemRetired\(e\[0\]\)/.test(ch), 'no chest holds a retired item');
    });

    group('THE PLAYTEST (docs/TACTIC-PLAYTEST.md; the owner, 2026-12-06: "it should be more clear that an action card takes up the entire action, and then the next, you make sure that the next turn the user is aware of the charged effect on their follower so that they can use it successfully")');
    run(`globalThis.__pt = (hand) => { const r = __tc(hand); CARD_BATTLE.showAll = true; const all = ['fire', 'electric', 'ice', 'flux', 'core', 'blossom', 'toxic', 'water']; r.fill = () => { for (const u of followers) __enSet(u, all.concat(all, [u.element, u.element, u.element])); }; r.fill();
            r.log = []; const o = cardBattleHurt, rnd = Math.random; Math.random = () => 0.37; r.undo = () => { cardBattleHurt = o; Math.random = rnd; };   /* (the dice held still: a hit's spread and a miss would blur the ratios) */ cardBattleHurt = function (t, s, d) { r.log.push({ t, s, d, n: _cb.round }); return o.apply(this, arguments); };
            r.dmg = (u, n) => r.log.filter(e => e.s === u && e.t === r.a && e.n === n).reduce((k, e) => k + e.d, 0);
            r.rest = (u) => { for (const v of followers) if (v !== u && !_cb.acted.has(v)) cardBattlePlay(v, 'basic', null, r.a); };
            r.round = () => { cardBattleEndTurn(); __playOut(); const n0 = _cb.round; for (let i = 0; i < 8000 && cardBattleActive(); i++) { const T = _cb.turn;  if (T && T.who === 'you' && _cb.round > n0) break; __live(1); } _cb.tc.hand = []; r.fill(); };
            return r; };`);
    check('FOCUS, an ACTION card, is its follower\'s whole turn: a basic hit, a MOVE or a MODIFY card on it the same round is refused with "FOCUS IS ITS TURN" (the card kept in the hand); FOCUS waits into the next round, where its plate\'s tag reads FOCUSED ×2 and, shown in your planning, the banner says what it will do; its basic hit then does twice a plain one, said in the log, and FOCUS is spent', () => {
        const r = J(`(function(){ const o = {}; const P = __pt(['focus', 'seep']), { f, g, h, a } = P;
            o.focus = cardBattlePlay(g, 'chance', 'focus', null); o.basic = cardBattlePlay(g, 'basic', null, a) + ':' + _cb.say.text;
            const hx = cardHexNb(_cbSq(g)[0], _cbSq(g)[1]).find(([x, y]) => _cbStepPath(g, x, y)); o.walk = cardBattlePlay(g, 'walk', null, { x: hx[0], y: hx[1], tile: true }) + ':' + _cb.say.text;
            o.seep = cardBattlePlay(g, 'chance', 'seep', a) + ':' + _cb.say.text + ':' + (_cb.tc.hand.indexOf('seep') >= 0) + ':' + cardBattleCards(g).find(c => c.id === 'seep').why;
            P.rest(g); P.round(); o.kept = g._cbFocus + ':' + _cb.round; o.tags = cardBattleCharged(g).map(t => t.tag).join(); _cb.popPick = g; _cb.say = null; cardBattleScreen(); o.banner = _cbEls.turn.textContent;
            cardBattlePlay(g, 'basic', null, a); P.rest(g); P.round(); const two = P.dmg(g, 2); o.spent = g._cbFocus + ':' + cardBattleCharged(g).length; o.log = (_cb.log || []).map(e => e.text || e).filter(t => /FOCUSED/.test(String(t))).length;
            cardBattlePlay(g, 'basic', null, a); P.rest(g); P.round(); o.ratio = +(two / P.dmg(g, 3)).toFixed(2); P.undo(); return o; })()`);
        same(r.focus, true, 'FOCUS placed'); same(r.basic, 'false:THUNDERHEAD · FOCUS IS ITS TURN', 'a basic hit refused, said so'); same(r.walk, 'false:THUNDERHEAD · FOCUS IS ITS TURN', 'a MOVE refused');
        same(r.seep, 'false:THUNDERHEAD · FOCUS IS ITS TURN:true:FOCUS IS ITS TURN', 'a MODIFY card refused (it would be wasted), kept in the hand, its card says why');
        same(r.kept, '2:2', 'FOCUS waits into the next round'); same(r.tags, 'FOCUSED ×2', 'its plate\'s tag'); same(r.banner, 'THUNDERHEAD · FOCUSED: NEXT ATTACK ×2, CANNOT MISS', 'the prompt when it is shown in your planning');
        same(r.ratio, 2, 'its basic hit: twice a plain one'); same(r.spent, '0:0', 'FOCUS spent by it'); ok(r.log >= 1, 'the log says FOCUSED');
    });
    check('a MODIFY card waits on the attack it was put on: the follower\'s last thing that round must be that attack (a basic hit, a block, an ACTION card or a MOVE refused: "SEEP IS ON ITS SECONDARY", "HEAVY BLOW IS ON ITS BASIC HIT"), and its attack is then ordered; an attack ordered first refuses an ACTION card after it, by name', () => {
        const r = J(`(function(){ const o = {}; { const P = __pt(['seep']), { f, a } = P; const mv = evoMoveIds(followerMoveDef(f))[0]; o.sec = cardBattleModify(f, 'seep', 'move') + ':' + cardBattlePlay(f, 'basic', null, a) + ':' + _cb.say.text + ':' + cardBattlePlay(f, 'move', mv, a); P.undo(); }
            { const P = __pt(['heavy_blow', 'block', 'linger']), { f, a } = P; o.hb = cardBattleModify(f, 'heavy_blow', 'basic') + ':' + cardBattlePlay(f, 'block', null, null) + ':' + _cb.say.text + ':' + cardBattlePlay(f, 'chance', 'linger', a) + ':' + cardBattleCards(f).find(c => c.id === 'linger').why + ':' + cardBattlePlay(f, 'basic', null, a); P.undo(); }
            { const P = __pt(['focus']), { f, a } = P; o.first = cardBattlePlay(f, 'basic', null, a) + ':' + cardBattlePlay(f, 'chance', 'focus', null) + ':' + _cb.say.text; P.undo(); }
            { const P = __pt(['quick_step', 'seep']), { f, a } = P; o.twice = cardBattlePlay(f, 'chance', 'quick_step', null) + ':' + cardBattleModify(f, 'seep', 'move') + ':' + cardBattlePlay(f, 'basic', null, a) + ':' + cardBattlePlay(f, 'basic', null, a); P.undo(); }
            return o; })()`);
        same(r.sec, 'true:false:QUILLSTONE · SEEP IS ON ITS SECONDARY:true', 'SEEP on its Secondary: a basic hit refused, the Secondary taken');
        same(r.hb, 'true:false:QUILLSTONE · HEAVY BLOW IS ON ITS BASIC HIT:false:HEAVY BLOW IS ON ITS BASIC HIT:true', 'HEAVY BLOW on its basic hit: a block and an ACTION card refused (the card says why), the basic hit taken');
        same(r.first, 'true:false:QUILLSTONE · BASIC ATTACK IS ITS TURN', 'its attack ordered first: FOCUS refused by name');
        same(r.twice, 'true:true:true:false', 'with QUICK STEP a first order may be another attack; its last must be the Secondary SEEP waits on');
    });
    check('the cards whose effect waits for a later turn, played over the rounds: TAG TEAM on a FOCUSED follower counts both (×3, it was ×2); VIRULENCE poisons with the follower\'s hits in the three rounds after its card (it was two); CHARGE counts a walk in the round before (one thing a turn: it never could); STALK\'s quarter more lands on the next round\'s basic hit (it never could); CAPACITOR\'s discount waits into the next round; each says so on its plate', () => {
        const r = J(`(function(){ const o = {}; { const P = __pt(['focus']), { f, g, h, a } = P; cardBattlePlay(g, 'chance', 'focus', null); P.rest(g); P.round(); _cb.tc.hand = ['tag_team']; cardBattlePlay(f, 'chance', 'tag_team', a); cardBattlePlay(g, 'basic', null, a); cardBattlePlay(h, 'basic', null, a); P.round(); const x = P.dmg(g, 2); cardBattlePlay(g, 'basic', null, a); P.rest(g); P.round(); o.tag = +(x / P.dmg(g, 3)).toFixed(2); P.undo(); }
            { const P = __pt(['virulence']), { f, a } = P; cardBattlePlay(f, 'chance', 'virulence', null); P.rest(f); P.round(); o.virTag = cardBattleCharged(f).map(t => t.tag).join(); const seen = []; for (let k = 0; k < 4; k++) { a.toxicWeakened = 0; cardBattlePlay(f, 'basic', null, a); P.rest(f); P.round(); seen.push(a.toxicWeakened > 0 ? 'P' : '-'); } o.vir = seen.join(''); P.undo(); }
            { const P = __pt([]), { f, a } = P; f._cbMovedRound = 0; const hx = cardHexNb(_cbSq(f)[0], _cbSq(f)[1]).find(([x, y]) => _cbStepPath(f, x, y)); o.walk = cardBattlePlay(f, 'walk', null, { x: hx[0], y: hx[1], tile: true }); P.rest(f); P.round(); __nextTo(f, a); _cb.tc.hand = ['charge'];   /* (back beside it: only the walk's round is read) */ o.charge = cardBattlePlay(f, 'chance', 'charge', a); P.rest(f); P.round(); const x = P.dmg(f, 2); cardBattlePlay(f, 'basic', null, a); P.rest(f); P.round(); cardBattlePlay(f, 'basic', null, a); P.rest(f); P.round(); o.ch = +(x / P.dmg(f, 4)).toFixed(2); P.undo(); }
            { const P = __pt(['stalk']), { f, a } = P; o.stalk = cardBattlePlay(f, 'chance', 'stalk', a) + ':' + cardBattlePlay(f, 'basic', null, a); P.rest(f); P.round(); o.stTag = cardBattleCharged(f).map(t => t.tag).join() + ':' + cardBattleStateMarks().some(m => m.u === f && m.kind === 'aura'); cardBattlePlay(f, 'basic', null, a); P.rest(f); P.round(); const x = P.dmg(f, 2); cardBattlePlay(f, 'basic', null, a); P.rest(f); P.round(); o.st = +(x / P.dmg(f, 3)).toFixed(2); P.undo(); }
            { const P = __pt(['capacitor']), { f, g, a } = P; _cb.en.pool = ['fire', 'ice', 'water', 'core']; cardBattlePlay(g, 'chance', 'capacitor', null); P.rest(g); P.round(); const mv = evoMoveIds(followerMoveDef(g))[0]; o.cap = (ENERGY_COSTS[g.evolved][0] - cardBattleCost(g, 'move', mv)) + ':' + cardBattleCharged(g).map(t => t.tag).join() + ':' + cardBattleChargedLine(g); P.undo(); }
            return o; })()`);
        same(r.tag, 3, 'TAG TEAM on a FOCUSED one: ×2 and half again'); same(r.vir, 'PPP-', 'VIRULENCE: three rounds of poisoning hits after its card'); same(r.virTag, 'VIRULENT 3', 'its tag');
        same(r.walk, true, 'a walk in round 1'); same(r.charge, true, 'CHARGE in round 2'); same(r.ch, 1.5, 'CHARGE: half again for last round\'s walk');
        same(r.stalk, 'true:false', 'STALK is its turn'); same(r.stTag, 'STALKING ×1.25:true', 'its tag and its aura in the next round'); same(r.st, 1.25, 'STALK: a quarter more on the next round\'s hit');
        same(r.cap, '1:SECONDARY −1:CHARGED: NEXT SECONDARY −1 ENERGY', 'CAPACITOR: 1 less next round, said on its plate and in the prompt');
        const fan = rd('js/cardfan.js'); ok(/cardBattleCharged\(f\)/.test(fan) && /cf-tag/.test(fan), 'the fan\'s plate draws the tags (js/cardfan.js _cfPlate)');
    });
    group('THE CASINO\'S BANNED CARDS (docs/FACILITY-CIRCUIT.md §0, the casino; the owner, 2026-12-19: "Tactic cards, TEAM cards", "Just too strong", "2 and 2", each approved, "Deck refused")');
    check('the four: SURE THING and ALL-NIGHTER tactic cards, HOUSE RULES and CASH OUT TEAM cards, each banned; never in a pack or the card shop, never put in a first deck for you; a deck holding one is known', () => {
        const r = J(`(function(){ const o = {}; const ids = ['sure_thing', 'all_nighter', 'house_rules', 'cash_out'];
            o.t = ids.map(id => [tacticType(id), tacticCost(id), tacticBanned(id), tacticIs(id)].join(':')).join(' '); o.all = Object.keys(CARD_CHANCE).filter(tacticBanned).join();
            o.shop = ids.some(id => shopSinglesKeys().indexOf('tactic:' + id) >= 0); o.pack = equipPackTactics().some(c => ids.indexOf(c.tacticId) >= 0);
            { const L = tacticIds().filter(id => tacticFaceModel(id) && /class="fc-banned"><b>BANNED</.test(cardFaceHTML(tacticFaceModel(id)))); o.stamp = [L.length, L.filter(tacticBanned).length]; } o.who = tacticFaceModel('sure_thing').who + '|' + tacticFaceModel('cash_out').who + '|' + /BANNED/.test(tacticFaceModel('house_rules').kind);
            for (const id of ids) tacticAdd(id, 1); const i = deckAuto('T'); o.auto = deckBanned(decks[i]).length; decks[i].cards['tactic:cash_out'] = 1; o.has = deckBanned(decks[i]).join(); decks.splice(i, 1);
            for (const id of ids) tacticAdd(id, -1); return o; })()`);
        same(r.t, 'action:2:true:true twice:1:true:true team:3:true:true team:2:true:true', 'type, cost, banned, ownable'); same(r.all, 'sure_thing,all_nighter,house_rules,cash_out,commercial_break,skip_to_the_end,plot_armor', 'the banned cards (the last three from the banned cave, 2027-01-02: tests/bannedcave.js; OVERDRAFT among them from 2026-12-29 to 2027-01-02)'); same(r.stamp.join(), '7,7', 'BANNED across the picture of each, and of no other (the owner, 2026-12-29)');
        same(r.shop, false, 'in the card shop'); same(r.pack, false, 'in a pack'); same(r.who, 'Underground only|Underground only|true', 'their faces');
        same(r.auto, 0, 'a banned card put in a first deck'); same(r.has, 'cash_out', 'a deck holding one');
    });
    check('HOUSE RULES: every follower\'s every enemy hit does nothing till your next round (not only the first, as HOLD THE LINE); CASH OUT: the one it is let go on gains 3 energy of its own element, no other; let go on nobody, refused, nothing paid', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['house_rules', 'cash_out', 'cash_out']); for (const u of followers) { u.maxHealth = 1000; u.health = 1000; } _cb.en.hand = ['ice', 'ice', 'ice', 'water', 'water', 'water', 'toxic'];
            o.play = cardBattlePlay(f, 'team', 'house_rules', null) + ':' + followers.filter(u => _cbSquad().indexOf(u) >= 0).map(u => u._cbTeamShield).join();
            const hp = u => Math.round(u.health); applyDamage(f, 100, a); applyDamage(f, 100, a); applyDamage(g, 100, a); o.hits = hp(f) + ':' + hp(g) + ':' + f._cbTeamShield;
            _cbBlockClear(true); o.off = followers.some(u => u._cbTeamShield); applyDamage(f, 100, a); o.after = hp(f) < 1000;
            const n = u => cardBattleEnergyOf(u).length, before = [n(f), n(g), n(h)];
            o.none = cardBattleTeam('cash_out', null) + ':' + _cb.say.text + ':' + _cb.en.hand.length;
            o.tell = cardBattlePreview(f, 'team', 'cash_out', g).text;
            o.cash = cardBattlePlay(g, 'team', 'cash_out', g) + ':' + (n(f) - before[0]) + ',' + (n(g) - before[1]) + ',' + (n(h) - before[2]) + ':' + cardBattleEnergyOf(g).slice(-3).join() + ':' + _cb.en.hand.length;
            return o; })()`);
        same(r.play, 'true:all,all,all', 'HOUSE RULES played'); same(r.hits, '1000:1000:all', 'two hits and another\'s: nothing, still up'); same(r.off, false, 'gone at your next round'); same(r.after, true, 'a hit then lands');
        same(r.none, 'false:YOU · CASH OUT · LET IT GO ON ONE OF YOURS:4', 'CASH OUT let go on nobody'); ok(/CASH OUT · .* \+3 ENERGY/.test(r.tell), 'what it would do: ' + r.tell);
        same(r.cash, 'true:0,3,0:electric,electric,electric:2', 'CASH OUT on one: 3 of its own element, paid 2 from the hand');
    });
    check('ALL-NIGHTER: DOUBLE TIME for 1, it acts twice and its second order is free; SURE THING: not its turn, its attack this turn plain, its next attack after ×3 (or, if it makes none this round, its next one)', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['all_nighter', 'sure_thing', 'sure_thing']); const n = u => cardBattleEnergyOf(u).length;
            o.all = cardBattlePlay(f, 'chance', 'all_nighter', null) + ':' + f._cbExtra + ':' + f._cbFree2 + ':' + n(f);
            o.sure = cardBattlePlay(g, 'chance', 'sure_thing', null) + ':' + n(g) + ':' + _cb.acted.has(g) + ':' + (g._cbFocus > 1) + ':' + (g._cbSureNext && g._cbSureNext.k);
            _cbSureArm(g, true); o.armed = g._cbFocus + ':' + g._cbSureNext;
            o.h = cardBattlePlay(h, 'chance', 'sure_thing', null) + ':' + (h._cbFocus > 1); _cbSureArm(h, false); o.same = h._cbFocus > 1; _cb.round++; _cbSureArm(h, false); o.later = h._cbFocus;
            return o; })()`);
        same(r.all, 'true:1:1:2', 'ALL-NIGHTER: a second order, free; 1 paid'); same(r.sure, 'true:1:false:false:3', 'SURE THING: 2 paid, not its turn, no ×3 yet');
        same(r.armed, '3:null', 'after its attack: ×3 on the next'); same(r.h, 'true:false', 'played'); same(r.same, false, 'the same round: still waiting'); same(r.later, 3, 'a later round with no attack: ×3 on its next');
    });
    group('TEAM CARDS (docs/TEAM-CARDS.md; the owner, 2026-12-07: "a team card [...] would affect the entire team"; "The cube (you)", "Once, right away", "Any energy in hand", "No limit", "No damage"; HOLD THE LINE and POWER SHARE "Keep as drafted")');
    check('the cards: a type of their own, TEAM; no element and no class; HOLD THE LINE costs 3 (Precision), POWER SHARE 2 (Refined), never an element of their own; played by you, paid from your hand; cards a run can own, in the shop and the packs', () => {
        const r = J(`(function(){ const o = {}; const ids = ['hold_the_line', 'power_share'];
            o.t = ids.map(id => [tacticType(id), TACTIC_TYPE_WORDS[tacticType(id)], tacticCost(id), tacticNeedsOwn(id), tacticElement(id), tacticRarity(id), tacticIs(id), tacticTeam(id), tacticClassCard(id)].join(':')).join(' ');
            o.others = Object.keys(CARD_CHANCE).filter(id => tacticType(id) === 'team').join(); o.slab = tacticCardOf('hold_the_line').text; o.ctype = tacticCardOf('power_share').ctype;
            const m = tacticFaceModel('hold_the_line'); o.face = [m.type, m.cost, m.who, m.footL, m.target, m.shape, m.el].join('|'); o.fx = CARD_CHANCE.power_share.fx;
            o.shop = ids.every(id => shopSinglesKeys().indexOf('tactic:' + id) >= 0); o.oldDeal = ['brawler', 'sniper', 'camper'].some(r => _cbChanceIds({ role: r }).some(id => CARD_CHANCE[id].team)); o.icon = ids.every(id => cardIconHas(id) && cardIconHas('tactic:' + id));
            return o; })()`);
        same(r.t, 'team:TEAM:3:::precision:true:true:false team:TEAM:2:::refined:true:true:false', 'type, word, cost, no own element, no element, rarity, ownable, TEAM, no class card');
        same(r.others, 'huddle,hold_the_line,power_share,overclock,blast_shield,for_the_fallen,overdraft,pace_trade,shoulder_to_shoulder,house_rules,cash_out,commercial_break,skip_to_the_end,plot_armor', 'the TEAM cards (the banned cave\'s three, 2027-01-02; the pros/cons set\'s three, 2026-12-22; the Dec 9-10 set\'s three, 2026-12-11; the casino\'s two banned ones, 2026-12-19)'); same(r.ctype, 'team', 'its slab\'s type');
        same(r.slab, 'PLAYED BY YOU · COST 3 FROM YOUR HAND, ANY ENERGY · Until your next round: the next hit on each follower does no damage.', 'its slab');
        same(r.face, 'team|3|Played by you|Any energy <b>in your hand</b>|Every follower|all|', 'its face'); same(r.fx, 'Every follower gains 1 energy of its element.', 'POWER SHARE\'s words');
        same(r.shop, true, 'on the shop\'s shelf'); same(r.oldDeal, false, 'never in the old deal'); same(r.icon, true, 'its symbol');
    });
    check('in your hand: a TEAM card in every column alike, the cube\'s (no follower plays it as its own); ready when the hand\'s energy pays for it, any element; else it says how much the hand has', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['hold_the_line', 'power_share']); const read = u => cardBattleCards(u).filter(c => c.hand).map(c => c.kind + ':' + c.id + (c.ready ? '+' : '-') + ':' + c.st + ':' + c.tag).join(' ');
            o.none = read(f); _cb.en.hand = ['ice', 'water']; o.two = read(f); o.same = read(g) === read(f) && read(h) === read(f); _cb.en.hand = ['ice', 'water', 'toxic']; o.three = read(h);
            o.tell = JSON.stringify(cardBattlePreview(f, 'team', 'hold_the_line', true)); o.html = /data-kind="team" data-id="hold_the_line"/.test(_cbEnHandHTML(player)) && /data-kind="team"/.test(_cbEnHandHTML(f));
            return o; })()`);
        same(r.none, 'team:hold_the_line-:0/3 IN BANK:TEAM team:power_share-:0/2 IN BANK:TEAM', 'no energy in the hand: not ready, the hand counted (the followers\' own energy pays nothing)');
        same(r.two, 'team:hold_the_line-:2/3 IN BANK:TEAM team:power_share+:2 FROM BANK:TEAM', 'two in the hand: POWER SHARE ready'); same(r.same, true, 'the same in every column');
        same(r.three, 'team:hold_the_line+:3 FROM BANK:TEAM team:power_share+:2 FROM BANK:TEAM', 'three, of no follower\'s element: both ready');
        same(r.tell, '{"text":"HOLD THE LINE · EVERY FOLLOWER SHIELDED","ok":"now"}', 'what letting it go does'); same(r.html, true, 'in your column\'s hand and a follower\'s');
    });
    check('HOLD THE LINE: the cube plays it at once (not its option of the round); paid from the hand, the elements none of yours is first; every follower shielded; an enemy\'s next hit on each does nothing, the one after lands; a poison tick or a hit of your own side leaves it; shown on the body and the plate; gone as your next round begins; again while all are shielded: refused, nothing paid', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['hold_the_line', 'hold_the_line']); for (const u of followers) { u.maxHealth = 1000; u.health = 1000; } _cb.en.hand = ['ice', 'fire', 'water', 'core']; const opt = _cb.youActed;
            o.play = cardBattlePlay(f, 'team', 'hold_the_line', null) + ':' + _cb.en.hand.join() + ':' + _cb.en.used.slice(-3).sort().join() + ':' + _cb.tc.hand.join() + ':' + (_cb.tc.used.indexOf('hold_the_line') >= 0) + ':' + (_cb.youActed === opt);
            o.on = followers.filter(u => _cbSquad().indexOf(u) >= 0).map(u => !!u._cbTeamShield).join(); o.energy = followers.map(u => cardBattleEnergyOf(u).length).join(); o.say = _cb.say.text;
            o.marks = cardBattleStateMarks().filter(m => m.kind === 'shield' && m.mine).map(m => m.col).join(); o.tag = cardBattleCharged(g).map(t => t.tag).join();
            const hp = u => Math.round(u.health); applyDamage(f, 100, a); o.hit1 = hp(f) + ':' + !!f._cbTeamShield; applyDamage(f, 100, a); o.hit2 = hp(f);
            applyDamage(g, 50, null); o.tick = (hp(g) < 1000) + ':' + !!g._cbTeamShield; applyDamage(h, 50, f); o.own = (hp(h) < 1000) + ':' + !!h._cbTeamShield;
            _cb.en.hand = ['ice', 'ice', 'ice']; f._cbTeamShield = true; o.again = cardBattlePlay(g, 'team', 'hold_the_line', null) + ':' + _cb.say.text + ':' + _cb.en.hand.length + ':' + _cb.tc.hand.join();
            _cbBlockClear(true); o.off = followers.some(u => u._cbTeamShield); o.log = (_cb.log || []).some(L => /^YOU · HOLD THE LINE · 3 FOLLOWERS SHIELDED$/.test(L.text));
            for (const u of followers) { u.health = u.maxHealth = 1e6; } return o; })()`);
        same(r.play, 'true:core:fire,ice,water:hold_the_line,shuffle:true:true', 'played: ICE and WATER (no follower\'s) paid first, then FIRE, CORE left in the bank; one HOLD THE LINE left in the hand, SHUFFLE with it (the deck of cards empty, a card used: no energy chip in the pile since 2026-12-20); the cube\'s option untouched');
        same(r.on, 'true,true,true', 'every follower shielded'); same(r.energy, '3,3,3', 'the followers\' own energy untouched'); same(r.say, 'YOU · HOLD THE LINE · 3 FOLLOWERS SHIELDED', 'it says so');
        same(r.marks, '#5cf2a6,#5cf2a6,#5cf2a6', 'a shield on each body, in TEAM\'s colour'); same(r.tag, 'SHIELDED', 'its plate\'s tag');
        same(r.hit1, '1000:false', 'the enemy\'s next hit: nothing, the shield gone'); ok(r.hit2 < 1000, 'the hit after it lands: ' + r.hit2);
        same(r.tick, 'true:true', 'a poison tick (no one\'s) lands and leaves the shield'); same(r.own, 'true:true', 'a hit of your own side lands and leaves it');
        same(r.again, 'false:YOU · HOLD THE LINE · EVERY FOLLOWER IS SHIELDED:3:hold_the_line,shuffle', 'again while every follower is shielded: refused, nothing paid, the card kept');
        same(r.off, false, 'gone as your next round begins'); same(r.log, true, 'in the battle log');
    });
    check('POWER SHARE: every follower gains 1 energy of its own element (made, as RESTORE\'s); no limit: a second one in the same round; with too little in the hand: refused with its reason, nothing spent; not in the enemies\' turn', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['power_share', 'power_share']); for (const u of followers) _cb.en.on.set(u, []); _cb.en.made = {}; _cb.en.hand = ['water', 'water', 'ice', 'ice', 'fire'];
            o.one = cardBattleTeam('power_share') + ':' + followers.map(u => cardBattleEnergyOf(u).join()).join(' ') + ':' + JSON.stringify(_cb.en.made);
            o.two = cardBattleTeam('power_share') + ':' + followers.map(u => cardBattleEnergyOf(u).join()).join(' ') + ':' + _cb.en.hand.join() + ':' + _cb.tc.hand.filter(x => x !== 'shuffle').length;
            _cb.tc.hand = ['power_share']; o.short = cardBattleTeam('power_share') + ':' + _cb.say.text + ':' + _cb.en.hand.join() + ':' + _cb.tc.hand.join();
            _cb.en.hand = ['ice', 'ice']; const T0 = _cb.turn; _cb.turn = { who: 'foe' }; o.foe = cardBattleTeam('power_share') + ':' + cardBattleCards(f).filter(c => c.kind === 'team').map(c => c.ready).join(); _cb.turn = T0;
            o.noEl = (() => { const el = followers.map(u => u.element); for (const u of followers) u.element = null; const w = _cbTeamWhy('power_share'); followers.forEach((u, i) => { u.element = el[i]; }); return w; })();
            return o; })()`);
        same(r.one, 'true:fire electric core:{"fire":1,"electric":1,"core":1}', 'each gains 1 of its own element, made');
        same(r.two, 'true:fire,fire electric,electric core,core:fire:0', 'a second in the same round (no limit): FIRE, a follower\'s, paid last and left');
        same(r.short, 'false:YOU · POWER SHARE · NEEDS 2 ENERGY IN YOUR BANK · HAS 1:fire:power_share', 'one in the hand: refused, nothing spent');
        same(r.foe, 'false:false', 'not in the enemies\' turn'); same(r.noEl, 'NO FOLLOWER HAS AN ELEMENT', 'with no element among them: it would do nothing');
    });
    group('NEUTRAL ENERGY IN A BATTLE (the owner, 2026-12-07: "Any cost, not an element\'s", "Yes, and call them NEUTRAL"; docs/INSTINCT-BATTLES.md §9.31)');
    check('a follower with no element has NEUTRAL as its own: kept on it at the round\'s end (on another, it lapses); POWER SHARE gives it NEUTRAL; it pays any cost but an element\'s own card; it is no element of a deck', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['power_share']); const el0 = followers.map(u => u.element); g.element = ENERGY_NONE;
            for (const u of followers) _cb.en.on.set(u, []); _cb.en.on.set(f, ['none']); _cb.en.on.set(g, ['none', 'fire']); _cbEnLapse(); o.lapse = followers.map(u => cardBattleEnergyOf(u).join()).join(' ');
            _cb.en.made = {}; _cb.en.hand = ['fire', 'ice']; o.ps = cardBattleTeam('power_share') + ':' + followers.map(u => cardBattleEnergyOf(u).join()).join(' ') + ':' + JSON.stringify(_cb.en.made);
            const id3 = tacticIds().find(id => tacticNeedsOwn(id) && !tacticTeam(id)), own = tacticNeedsOwn(id3), n3 = tacticCost(id3);
            o.deck = [deckCanPay({ cards: { 'energy:none': n3 } }, 'tactic:' + id3), deckCanPay({ cards: { 'energy:none': n3 - 1, ['energy:' + own]: 1 } }, 'tactic:' + id3), deckCanPay({ cards: { 'energy:none': 2 } }, 'tactic:focus'), deckElements({ cards: { 'energy:none': 8, 'energy:ice': 1 } }).join(), deckElements({ cards: { 'energy:none': 8 } }).length].join();
            o.own = !!own;
            followers.forEach((u, i) => { u.element = el0[i]; }); return o; })()`);
        same(r.lapse, ' none ', 'NEUTRAL kept on the NEUTRAL follower; on the FIRE one it lapsed, and the FIRE card on the NEUTRAL one too');
        same(r.ps, 'true:fire none,none core:{"fire":1,"none":1,"core":1}', 'POWER SHARE: the NEUTRAL follower gains NEUTRAL');
        same(r.own, true, 'a card that asks one of its own element'); same(r.deck, 'false,true,true,ice,0', 'NEUTRAL alone cannot pay it, with one of its element it can; it pays any plain cost; a deck\'s element is never NEUTRAL');
    });
    check('NEUTRAL\'s +10% (the owner, 2026-12-07: "All approved"): each NEUTRAL kept on a follower with no element strengthens its basic hit by 10% (it has no Secondary or Ultimate); its other hits, an unevolved follower of an element, and an evolved one\'s basic hit: nothing', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __en(3); const ev = f.evolved, el = f.element; f.evolved = null; f.element = ENERGY_NONE;
            __enSet(f, ['none', 'none']); o.main = cardBattleEnergyBoost(f, DMG_HIT_MAIN); o.shot = cardBattleEnergyBoost(f, DMG_HIT_SHOT); o.alt = cardBattleEnergyBoost(f, DMG_HIT_ALT);
            const hit = (els) => { __enSet(f, els); a.health = a.maxHealth; applyDamage(a, 100, f, null, false, false, DMG_HIT_MAIN); return a.maxHealth - a.health; }; const d0 = hit([]), d1 = hit(['none']); o.ratio = d0 > 0 ? Math.round(d1 / d0 * 100) / 100 : 'none';
            f.element = 'fire'; __enSet(f, ['fire', 'fire']); o.fire = cardBattleEnergyBoost(f, DMG_HIT_MAIN);
            f.evolved = ev; f.element = el; __enSet(f, [el, el]); o.evolved = cardBattleEnergyBoost(f, DMG_HIT_MAIN); __enSet(f, []); return o; })()`);
        same(r.main, 1.2, 'two NEUTRAL: +20% on its basic hit'); same(r.shot, 1.2, 'a Mage\'s shot is its basic hit too'); same(r.alt, 1, 'nothing on another hit');
        same(r.ratio, 1.1, 'a real basic hit with one NEUTRAL: 1.1× (measured)'); same(r.fire, 1, 'an unevolved follower of an element: nothing (its basic hit, rule 11)'); same(r.evolved, 1, 'an evolved one\'s basic hit: nothing, as before');
    });

    group('RESONANCE, THE MAGES\' SET (docs/FIELD-SPELLS-DRAFT.md, its As built; INSTINCT-BATTLES.md §9.28; the owner, 2026-12-07: "I want resonance now", "The 7 Mage ones now", "Starter deck + packs", "Any, Mage cheaper")');
    check('the seven are RESONANCE cards (their band, crystal cyan); a Mage pays 2, any other class 3, any energy (2026-12-25); one is the follower\'s turn (an attack after it refused by name); one on the field shows in a banner over the battle and in the log; a second, by another follower, replaces it (the log says so); it ends with the battle', () => {
        const r = J(`(function(){ const o = {}; const ids = Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].res); o.ids = ids.join(); o.types = ids.map(tacticType).join() + ':' + TACTIC_TYPE_WORDS.resonance + ':' + tacticCardOf('res_greenhouse').ctype + ':' + ids.map(tacticRarity).join();
            const P = __tc(['res_static_field', 'res_ember_forge', 'res_warp_field']), { f, g, h, a } = P;
            o.cost = cardBattleCost(g, 'chance', 'res_static_field') + ':' + cardBattleCost(f, 'chance', 'res_static_field') + ':' + cardBattleCost(h, 'chance', 'res_static_field') + ':' + tacticCostWords('res_static_field');
            o.tag = cardBattleCards(g).find(c => c.id === 'res_static_field').tag;
            __enSet(g, ['electric']); _cb.en.hand = []; o.short = cardBattleCards(g).find(c => c.id === 'res_static_field').why + ':' + cardBattlePlay(g, 'chance', 'res_static_field', null);
            __enSet(g, ['electric', 'electric', 'fire']); o.mage = cardBattlePlay(g, 'chance', 'res_static_field', null) + ':' + cardBattleEnergyOf(g).join() + ':' + cardBattlePlay(g, 'basic', null, a) + ':' + _cb.say.text;
            o.field = (cardBattleResonance() || {}).name + ':' + (cardBattleResonance() || {}).side; _cb.say = null; _cb.res && cardBattleScreen(); o.banner = _cbEls.res.innerHTML;
            __enSet(f, ['fire', 'fire', 'water']); o.brawler = cardBattlePlay(f, 'chance', 'res_ember_forge', null) + ':' + cardBattleEnergyOf(f).join() + ':' + cardBattleResonance().name;
            o.log = (_cb.log || []).map(e => e.text).filter(t => /ON THE FIELD/.test(t)).join(' | ');
            cardBattleRun(); for (let i = 0; i < 4000 && cardBattleActive(); i++) __live(1); o.after = String(cardBattleResonance()); return o; })()`);
        same(r.ids, 'res_ember_forge,res_static_field,res_frosted_ground,res_warp_field,res_miasma,res_greenhouse,res_riptide_current,res_loose_earth,res_quarry,res_assembly_line,res_crosscurrent,res_thin_air,res_open_circuit', 'the twelve (QUARRY, LOOSE EARTH in, 2026-12-27; the pros/cons set\'s three, 2026-12-22, OPEN CIRCUIT filling core\'s slot; the seven before)');
        same(r.types, Array(13).fill('resonance').join() + ':RESONANCE:resonance:' + Array(13).fill('refined').join(), 'each a RESONANCE card, Refined by its listed 2');
        same(r.cost, '2:3:3:MAGES 2 ENERGY · ANY OTHER CLASS 3', 'a Mage 2, a Brawler or a Technician 3');
        same(r.tag, 'RESONANCE', 'its tag in the battle');
        ok(/^NEEDS 2 ENERGY.*:false$/.test(r.short), 'one energy is not enough: ' + r.short);
        same(r.mage, 'true:fire:false:THUNDERHEAD · STATIC FIELD IS ITS TURN', 'the Mage pays its 2 electric; an attack after it refused by name');
        same(r.field, 'STATIC FIELD:you', 'on the field, yours'); same(r.banner, '<b>RESONANCE · STATIC FIELD</b><span>EVERY SECONDARY COSTS 1 LESS · BOTH SIDES</span>', 'the banner over the battle: its name over what it does');
        same(r.brawler, 'true::EMBER FORGE', 'a Brawler pays 3 (2 fire + the water); EMBER FORGE replaces STATIC FIELD');
        same(r.log, "THUNDERHEAD · STATIC FIELD ON THE FIELD · EVERY SECONDARY COSTS 1 LESS | QUILLSTONE · EMBER FORGE ON THE FIELD · EVERY FIRE CREATURE'S ATTACKS +35% (NOT A BRAWLER'S) · STATIC FIELD REPLACED", 'the log: played, and replaced');
        same(r.after, 'null', 'gone with the battle');
    });
    check('each one\'s effect, for both sides: EMBER FORGE a fire creature\'s blows ×1.35 (yours and an enemy\'s; not a Brawler\'s); STATIC FIELD every Secondary 1 less; FROSTED GROUND the three blocks 1 less; WARP FIELD every ACTION card 1 less (not a MODIFY card, not a RESONANCE card); MIASMA every toxic tactic card 1 less (never below 0); GREENHOUSE every heal ×1.35 (yours and an enemy\'s); RIPTIDE CURRENT every card that pushes or pulls 1 less', () => {
        const r = J(`(function(){ const o = {}; const P = __tc([]), { f, g, h, a } = P; const on = id => cardBattleResonancePlay(g, id), mv = evoMoveIds(followerMoveDef(g))[0];
            const c = (u, id) => cardBattleCost(u, 'chance', id);
            on('res_ember_forge'); const el = g.element; g.element = 'fire'; const ae = a.element, ar = a.role; a.element = 'fire'; a.role = 'sniper'; o.ember = [cardBattleResHit(g, a), cardBattleResHit(a, g), cardBattleResHit(f, a), (g.element = 'ice', cardBattleResHit(g, a))].join(); g.element = el; a.element = ae; a.role = ar;   /* (the enemy a Mage: a robot's form, a Brawler by the tests' default, 2026-12-11) */
            _cb.res = null; const s0 = cardBattleCost(g, 'move', mv); on('res_static_field'); o.static = s0 + '>' + cardBattleCost(g, 'move', mv);
            _cb.res = null; const fr = ['perfect_block', 'counter', 'elem_block'], b0 = fr.map(id => c(f, id)).join(); on('res_frosted_ground'); o.frost = b0 + '>' + fr.map(id => c(f, id)).join();
            _cb.res = null; const w = ['rally', 'linger', 'seep', 'res_miasma'], w0 = w.map(id => c(g, id)).join(); on('res_warp_field'); o.warp = w0 + '>' + w.map(id => c(g, id)).join();
            _cb.res = null; const m = ['seep', 'contagion', 'virulence', 'splash'], m0 = m.map(id => c(g, id)).join(); on('res_miasma'); o.miasma = m0 + '>' + m.map(id => c(g, id)).join();
            on('res_greenhouse'); a.health = a.maxHealth / 2; g.health = g.maxHealth / 2; o.green = (healUnit(a, 10) / 10).toFixed(2) + ':' + (healUnit(g, 10) / 10).toFixed(2);
            _cb.res = null; const q = ['undertow', 'void_pull', 'tidal_surge', 'crushing_tide', 'quake', 'heavy_blow', 'breakthrough', 'seep'], q0 = q.map(id => c(g, id)).join(); on('res_riptide_current'); o.rip = q0 + '>' + q.map(id => c(g, id)).join();
            _cb.res = null; o.none = q.map(id => c(g, id)).join() === q0; return o; })()`);
        same(r.ember, '1.35,1.35,1,1', 'EMBER FORGE: your fire Mage and a fire enemy ×1.35; a fire Brawler and a non-fire creature not');
        ok(/cardBattleResHit\(source, target\)/.test(rd('js/helpers.js')) && /cardBattleResHeal\(t\)/.test(rd('js/combat.js')), 'wired into applyDamage and healUnit');
        same(r.static, '2>1', 'STATIC FIELD: the Thunderhead\'s Secondary 1 less');
        same(r.frost, '2,3,2>1,2,1', 'FROSTED GROUND: PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK each 1 less (on a Brawler: a Technician\'s two at their cost + 1)');
        same(r.warp, '3,1,1,2>2,0,1,2', 'WARP FIELD: RALLY and LINGER (ACTION) 1 less; SEEP (MODIFY) and MIASMA (RESONANCE) not');
        same(r.miasma, '1,2,2,1>0,1,1,1', 'MIASMA: SEEP, CONTAGION, VIRULENCE 1 less (SEEP to 0, not below); SPLASH (water) not');
        same(r.green, '1.35:1.35', 'GREENHOUSE: a heal on an enemy and on yours, 35% more');
        same(r.rip, '1,2,2,3,2,3,2,1>0,1,1,2,1,2,1,1', 'RIPTIDE CURRENT: UNDERTOW, VOID PULL, TIDAL SURGE, CRUSHING TIDE, QUAKE, HEAVY BLOW, BREAKTHROUGH 1 less; SEEP not');
        same(r.none, true, 'none on the field: the costs as before');
    });
    check('one in the starting deck (WARP FIELD, the agent\'s pick), an old save given it too; the seven in Pack 1 and Series 2 (Refined), sold as singles in the card shop, priced and rated by the card market; each with a symbol of its own', () => {
        const r = J(`(function(){ const o = {}; const ids = Object.keys(CARD_CHANCE).filter(id => CARD_CHANCE[id].res), keys = ids.filter(tacticFound).map(deckKeyTactic);   /* (METAL\'s ASSEMBLY LINE, in the test chamber alone) */
            deckReset(); energyReset(); deckEnsure(); o.start = tacticOwned('res_warp_field') + ':' + deckHas(deckActive(), 'tactic:res_warp_field') + ':' + ids.filter(id => id !== 'res_warp_field').map(tacticOwned).join('');
            deckSaveApply({ v: 1, tactics: { block: 3, heavy_blow: 1 } }); o.old = tacticOwned('res_warp_field'); deckReset();
            const t1 = equipPackTactics(EQUIP_PACK).map(c => c.id), t2 = equipPackTactics(EQUIP_PACK2).map(c => c.id); o.packs = keys.every(k => t1.indexOf(k) >= 0) + ':' + keys.every(k => t2.indexOf(k) >= 0);
            o.shop = keys.every(k => shopSinglesKeys().indexOf(k) >= 0) + ':' + keys.map(k => shopBaseValue(k)).every(v => v === EQUIP_MARKET.values.refined);
            o.market = keys.every(k => marketPricedKeys().indexOf(k) >= 0) + ':' + (marketTacticKey('res_greenhouse') === 'tactic:res_greenhouse');
            o.icons = keys.every(k => cardIconHas(k)); equipReset(); return o; })()`);
        same(r.start, '1:1:000000000000', 'WARP FIELD owned and in the first deck; the twelve others not');
        same(r.old, 1, 'a save from before has it too');
        same(r.packs, 'true:true', 'in Pack 1 and Series 2');
        same(r.shop, 'true:true', 'sold as singles, at a Refined card\'s value');
        same(r.market, 'true:true', 'priced by the card market');
        same(r.icons, true, 'a symbol each');
        ok(/\.ct-resonance \.cd-ctype \{ background: #5ff3ff; \}/.test(rd('game.html')) && /#cbScreen \.cb-res \{/.test(rd('game.html')), 'the band\'s colour and the banner\'s look in game.html');
    });
    group('ONE DECK, A HAND OF SIX, THE DRAW BY INSTINCT; THE SEVEN CARDS REWORKED; THE THREE STARTER DECKS (the owner, 2026-12-19; docs/TACTIC-VETTING.md, its last three sections; docs/INSTINCT-BATTLES.md §9.37 to §9.39)');
    check('ENERGY CHIPS ARE NEVER DRAWN (the owner, 2026-12-20: "energies and tactic cards are different things"; it supersedes THE OPENING HAND of six with 2 energy sure): the deck\'s chips stay out of the pile (they set the energy\'s elements), its cards alone are shuffled into it; over 40 turns at every level, shuffled back when empty, no energy enters the hand and no draw puts energy in the bank; a hand of six draws no more (the card stays on the deck), the bank not counted; the cards come in the pile\'s order; a draw by kind still takes the next of that kind, or the top when none is left (nothing, when it must be that kind; a list set from outside, as an old test\'s, may hold energy); a list set from outside is taken into the pile', () => {
        const r = J(`(function(){ const o = {}; let s = 12345; CARD_BATTLE.deal.rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
            { const { f } = __deck(3), D = deckBattleCards(); o.split = [D.energy.length, D.tactics.length, _cb.en.order.length, _cb.en.pool.length, _cbPileLeft(_cb), _cb.pile.every(x => x === 't'), _cb.en.hand.length].join();
              let leak = 0; for (let k = 0; k < 40; k++) { _cb.tc.dull = []; if (k % 3 === 0) { for (const id of _cb.tc.hand) if (id !== 'shuffle') _cb.tc.used.push(id); _cb.tc.hand = []; } const b0 = _cb.en.hand.length; _cb.inst.level = 1 + (k % 6); _cbRoundDraw();
                if (_cb.en.hand.length !== b0 || _cb.tc.hand.some(id => energyCardOk(id))) leak++; if (!_cb.tc.pool.length) { for (const id of _cb.tc.hand) if (id !== 'shuffle') _cb.tc.used.push(id); _cb.tc.hand = []; _cbShuffleBack(); } }
              o.leak = leak; }
            const mk = (t) => { const H = { en: { pool: [], hand: [] }, tc: { pool: [], hand: [] }, pile: [] }; _cbPileShuffle(H, [], Array(t).fill(0).map((x, i) => 'c' + i)); return H; };
            { const H = mk(10); H.inst = { level: 6 }; H.en.hand = ['x', 'x', 'x'];   /* (a holder at Instinct 6: its hand's cap six, 2026-12-20) */ H.tc.hand = ['a', 'b', 'c', 'd', 'e', 'shuffle']; o.lim = [_cbPileDraw(H, 3), _cbPileHandN(H), H.pile.length, _cbPileDraw(H, 1), H.pile.length].join(); H.tc.hand = [];
              const want = H.tc.pool.slice(-4).reverse().join(); _cbPileDraw(H, 4); o.order = H.tc.hand.join() === want; }
            { const K = { en: { pool: ['e1', 'e2', 'e3'], hand: [] }, tc: { pool: ['t1', 't2', 't3'], hand: [] }, pile: ['t', 'e', 't', 'e', 't', 'e'], inst: { level: 6 } };
              o.kind = [_cbPileDraw(K, 1, 'tactic'), K.tc.hand.join(), K.pile.join(''), _cbPileDraw(K, 1), K.en.hand.join(), _cbPileDraw(K, 2, 'energy', true), K.en.hand.join(), _cbPileDraw(K, 1, 'energy', true), _cbPileDraw(K, 1, 'energy'), K.tc.hand.join(), JSON.stringify(_cbPileTop(K))].join('|');
              K.tc.pool.push('t9', 't8'); K.en.pool = ['e9']; o.sync = [_cbPileSync(K).length, K.pile.filter(x => x === 'e').length, _cbPileLeft(K)].join(); }
            o.gone = [typeof _cbPileOpen].join();
            CARD_BATTLE.deal.rnd = null; return o; })()`);
        same(r.split, '9,12,3,0,11,true,1', 'the old starter\'s deck: its 9 energy apart from the pile, three followers to pull it (2026-12-25), its 12 cards in the pile, the first turn\'s card drawn (11 left), the bank\'s one opening energy (2026-12-20; it was empty)');
        same(r.leak, 0, 'over 40 turns: no energy chip in the hand, no draw into the bank');
        same(r.lim, '1,6,9,0,9', 'a hand of five at Instinct 6 (SHUFFLE not counted, the bank not counted) asked for three draws one, then none: six the most at the top, the rest stay on the deck'); same(r.order, true, 'the cards come in the pile\'s order');
        same(r.kind, '1|t3|tetee|1|e3|2|e3,e2,e1|0|1|t3,t2|{"kind":"tactic","id":"t1"}', 'the next tactic card (not the top), then the top, then the next two energy cards; none left of that kind: nothing when it must be energy, the top when it need not'); same(r.sync, '4,1,4', 'lists set from outside (three tactic cards, one energy card): the pile remade to them');
        same(r.gone, 'undefined', 'the opening hand\'s old code removed (_cbPileOpen; ONE HAND\'s own, 2026-12-25, is tests/onehand.js\'s)');
    });
    check('EACH TURN\'S DRAW IS YOUR INSTINCT LEVEL, 1 AT THE START (no opening hand since 2026-12-20): a battle begins at Instinct level 1 with one card drawn and one count of what is left; level 1 draws the top card; each level earned draws one more, off the top in the deck\'s order (2026-12-19: no kind named, no EVOLVE extra card); UPLINK one more card over the level; a hand at six draws nothing, the bank not counted; a hand at its Instinct level draws nothing more (2026-12-20); CAPACITOR\'s 2 energy go into the bank (it drew 2 energy cards), within its cap; FINISHER\'s card is a card; the fan\'s line reads one count and the draw', () => {
        const r = J(`(function(){ const o = {}; const { f } = __deck(3), S0 = cardBattleDeckState(), I0 = cardBattleInstinct();
            o.start = [I0.level, I0.ticks, INSTINCT.start, INSTINCT.top, S0.handN, S0.max, S0.left, S0.draw, _cb.tc.opened, _cb.pile.length, _cb.en.hand.length].join();
            const set = (level, picks, bonus, eh, th) => { _cb.inst.level = level; _cb.inst.picks = picks; _cb.inst.bonus = bonus || 0; _cb.en.pool = []; _cb.tc.pool = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8']; _cb.pile = null; _cb.en.hand = eh || []; _cb.tc.hand = th || []; _cb.tc.draw = 0; _cb.en.draw = 0; _cb.en.chips = ['ice']; _cb.en.cycle = []; };
            const got = () => _cb.en.hand.join('') + '/' + _cb.tc.hand.join('') + '/' + _cbPileLeft(_cb);
            set(1, []); o.n1 = cardBattleDrawN(); _cbRoundDraw(); o.l1 = got();
            set(3, ['energy', 'tactic']); o.n3 = cardBattleDrawN(); _cbRoundDraw(); o.l3 = got();
            set(2, ['tactic', 'energy'], 1); o.n2b = cardBattleDrawN(); _cbRoundDraw(); o.l2b = got();
            set(2, ['tactic']); _cb.tc.draw = 1; o.nUp = cardBattleDrawN(); _cbRoundDraw(); o.up = got();
            set(6, [], 0, ['x', 'x'], ['a', 'b', 'c', 'd', 'e']); _cbRoundDraw(); o.full = got();
            set(3, [], 0, [], ['a', 'b']); _cbRoundDraw(); o.lvCap = got(); set(2, [], 0, [], ['a', 'b', 'c']); _cbRoundDraw(); o.lvOver = got();
            set(4, [], 0, ['x', 'x', 'x'], ['a', 'b', 'c', 'd', 'e', 'f']); _cbRoundDraw(); o.none = got();
            set(1, []); o.cap = [_cbEnDraw(2), got(), _cbEnDraw(1), got(), _cbTcDraw(1), got()].join();
            set(1, []); o.say = [typeof cardBattleNextTactic(), cardBattleDeckState().left, cardBattleDeckState().draw, cardBattleEnergyInfo().draw].join();
            const h = _cbEnHandHTML(player); o.strip = (h.match(/IN THE DECK/g) || []).length + ':' + /8 CARDS IN THE DECK/.test(h) + ':' + /ENERGY BANK 0.1/.test(h) + ':' + />CARDS</.test(h);
            return o; })()`);
        same(r.start, '1,0,1,6,1,1,11,1,true,11,1', 'a battle: Instinct level 1 of 6, no tick; one card in a hand of one (its cap the level since 2026-12-20; it was six), 11 of the 12 left in the pile, one card a turn; the bank\'s one opening energy (2026-12-20; it was empty)');
        same(r.n1 + '|' + r.l1, '1|/t8/7', 'level 1: the top card'); same(r.n3 + '|' + r.l3, '3|/t8t7t6/5', 'level 3: the top three, in the pile\'s order (an old pick named is ignored)');
        same(r.n2b + '|' + r.l2b, '2|/t8t7/6', 'level 2 with an old EVOLVE bonus set: still two cards (its extra card dropped, 2026-12-19)'); same(r.nUp + '|' + r.up, '3|/t8t7t6/5', 'UPLINK: one more card over the level, the hand\'s cap one more to hold it (the owner, 2026-12-20: "Raise your hand cap by 1"; it was held back by the cap)');
        same(r.full, 'xx/abcdet8/7', 'five in the hand at level 6: one card, then the hand is at six (the bank\'s two not counted) and the rest stay on the deck'); same(r.lvCap, '/abt8/7', 'two in the hand at level 3: one card, then the hand is at its level (2026-12-20: "Yes, hand = Instinct too")'); same(r.lvOver, '/abc/8', 'three in the hand at level 2 (a level lost): it keeps them and draws none'); same(r.none, 'xxx/abcdef/8', 'six in the hand: nothing drawn');
        same(r.cap, '1,ice//8,0,ice//8,1,ice/t8/7', '2 energy gained (CAPACITOR\'s till 2026-12-26, _cbEnDraw): into the bank in the chips\' element (ice), up to its cap of 1 at level 1 (its level, 2026-12-20), the second lost, none over it; a card drawn (FINISHER): the top card');
        same(r.say, 'object,8,1,1', 'one count of the deck, one draw'); same(r.strip, '1:true:true:true', 'the column says 8 CARDS IN THE DECK once, ENERGY BANK 0/1, CARDS (it said TACTICS)');
    });
    group('THE DISCARD; INSTINCT 1 TO 6, THE DRAW ONLY; CHAINS ROLLED AT EACH LINK (the owner, 2026-12-19, docs/TACTIC-VETTING.md "The open questions of the starters\' build answered"; docs/INSTINCT-BATTLES.md §9.40)');
    check('THE DISCARD ("Have a discard option that dulls out the card, you may refresh it, but next turn it will be put in the discard and replaced, the option is available during the turn not after"; "Any number, free"): while you plan, a card of the hand (a tactic card, an energy card too) is dulled and undone; dulled, it cannot be played, still counts in the six and shows DISCARD; not while the round plays out nor in the enemies\' turn; at your next turn each dulled card goes to the used pile and is replaced one for one, first, then the Instinct draw, within the hand\'s cap (its Instinct level since 2026-12-20; it was six)', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3); for (const u of followers) __nextTo(u, a); const E = _cb.en, T = _cb.tc;
            T.hand = ['heavy_blow', 'focus', 'rally']; E.hand = ['fire', 'fire']; T.pool = ['cover', 'counter', 'perfect_block', 'brace', 'mark', 'swap']; E.pool = []; _cb.pile = []; T.used = []; E.used = []; T.dull = []; E.dull = [];   /* (the bank two fire: ENERGY FROM INSTINCT, 2026-12-20; it was two energy cards of the hand) */
            o.ok0 = cardBattleDullOk(); o.d1 = cardBattleDull('tactic', 'heavy_blow'); o.st1 = T.hand.join() + '|' + T.dull.join() + '|' + _cbPileHandN(_cb);
            o.play = cardBattlePlay(f, 'chance', 'heavy_blow', a); o.why = (_cb.say || {}).text || '';
            o.u1 = cardBattleUndull('tactic', 'heavy_blow'); o.st2 = T.hand.slice().sort().join() + '|' + T.dull.length; o.u2 = cardBattleUndull('tactic', 'heavy_blow');
            o.many = [cardBattleDull('tactic', 'heavy_blow'), cardBattleDull('tactic', 'focus'), cardBattleDull('energy', 'fire'), cardBattleDull('tactic', 'nothing'), cardBattleDull('tactic', 'shuffle')].join();
            o.st3 = T.dull.join() + '|' + E.dull.join() + '|' + E.hand.join() + '|' + _cbPileHandN(_cb); const h = _cbEnHandHTML(player); o.html = (h.match(/data-dull="1"/g) || []).length + ':' + (h.split('<small>DISCARD</small>').length - 1) + ':' + /cb-dull wait/.test(h);
            _cb.playing = true; o.playing = cardBattleDull('tactic', 'rally') + ':' + cardBattleUndull('tactic', 'focus') + ':' + cardBattleDullOk(); _cb.playing = false; const t0 = _cb.turn; _cb.turn = { who: 'foe', t0: 0 }; o.foeTurn = cardBattleDullOk(); _cb.turn = t0;
            const on0 = cardBattleEnergyOf(followers[0]).length + cardBattleEnergyOf(followers[1]).length + cardBattleEnergyOf(followers[2]).length;
            _cb.inst.level = 5; cardBattlePlay(followers[1], 'block', null, null); o.end = cardBattleEndTurn() + ':' + (_cb.turn && _cb.turn.who) + ':' + (_cb.say || {}).text; __playOut(); __toPick(); o.end += ':' + (_cb.turn && _cb.turn.who) + ':' + _cb.playing; const L = _cb.inst.level;
            o.after = [_cb.round, T.dull.length + E.dull.length, _cbPileHandN(_cb), Math.min(L, 6, 1 + 2 + L), T.used.indexOf('heavy_blow') >= 0 && T.used.indexOf('focus') >= 0, E.hand.length, T.hand.indexOf('rally') >= 0, _cbPileLeft(_cb)].join();
            o.onAfter = cardBattleEnergyOf(followers[0]).length + cardBattleEnergyOf(followers[1]).length + cardBattleEnergyOf(followers[2]).length - on0;
            return o; })()`);
        same(r.ok0, true, 'offered while you plan'); same(r.d1, true, 'HEAVY BLOW dulled'); same(r.st1, 'focus,rally|heavy_blow|3', 'out of the playable hand, in the dulled, still one of the hand\'s cards (3 of 6: the bank\'s energy is not the hand, 2026-12-20)');
        same(r.play, false, 'a dulled card cannot be played'); same(r.u1, true, 'undone'); same(r.st2, 'focus,heavy_blow,rally|0', 'back in the hand'); same(r.u2, false, 'nothing to undo');
        same(r.many, 'true,true,false,false,false', 'any number of cards; energy, a card not held or SHUFFLE: no (the energy is the bank\'s since 2026-12-20, never dulled)'); same(r.st3, 'heavy_blow,focus||fire,fire|3', 'two cards dulled, the bank untouched, the hand\'s count unchanged');
        same(r.html, '2:2:true', 'the hand shows each dulled card, DISCARD on it, never ready to lift');
        same(r.playing, 'false:false:false', 'not while the round plays out'); same(r.foeTurn, false, 'nor in another turn');
        const A = r.after.split(','); same(A[0], '2', 'the next round: ' + r.end); same(A[1], '0', 'no card dulled any more'); same(A[2], A[3], 'replaced one for one first (2), then the Instinct draw, within the hand\'s cap, its level (5; 2026-12-20, it was six): ' + r.after);
        same(A[4], 'true', 'the dulled tactic cards in the used pile'); same(A[5], '5', 'the bank: its two fire kept and Instinct level 5\'s five as the turn ended, three fitting its cap of 5 (its level, 2026-12-20), two lost'); same(A[6], 'true', 'RALLY, not dulled, kept'); same(r.onAfter, 0, 'no energy went to a follower on its own (2026-12-20)');
    });
    check('THE DISCARD ON SCREEN (js/cardfan.js): each hand card has a ✕ DISCARD chip while you plan (none on a held order, none while the round plays out); tapped, the card is dimmed with DISCARD across it and its chip says ↺ KEEP; tapped again, it is back', () => {
        const fan = rd('js/cardfan.js'), css = rd('game.html');
        ok(/function _cfDullable\(s\)/.test(fan) && /cardBattleDullOk\(\)/.test(fan) && /!s\.classList\.contains\("queued"\)/.test(fan), 'the chip only on a card of the hand, while you plan');
        ok(/closest\("\.cf-dull"\)\) \{ if \(ev\.stopPropagation\) ev\.stopPropagation\(\); return; \}/.test(fan), 'a press on the chip lifts nothing');
        ok(/"\\u2715 DISCARD"/.test(fan) && /"\\u21ba KEEP"/.test(fan) && /cf-dullmark/.test(fan), 'its words, the stamp');
        ok(/\.cf-dull \{/.test(css) && /\.cf-dulled > \.cd-card/.test(css) && /\.cf-dullmark \{/.test(css), 'its look');
    });
    check('THE ROBOTS DISCARD AT MOST ONE TOO-DEAR CARD (the owner, 2026-12-19: "Yes, at most one, too expensive"): at the end of its plan it dulls at most one tactic card, one none of its forms can pay for now, the dearest (the first on a tie); a card it can pay for but cannot play this round is kept while its hand has room (A STUCK HAND, below); at its next round the dulled card goes to its used pile and is replaced one for one first, then its Instinct draw; battle 1\'s calm Carrier dulls nothing', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f);
            __robPlan(['inferno_lash', 'flashpoint', 'charge', 'focus'], [], [[R, ['fire']]]); o.plan = rob.tc.hand.join() + '|' + rob.tc.dull.join() + '|' + _cb.log.some(L => /TOASTY · DISCARDS FLASHPOINT · IT CANNOT PAY FOR IT/.test(L.text));
            rob.tc.pool = ['cover', 'counter', 'brace']; rob.en.pool = []; rob.pile = []; rob.inst.level = 5; circuitCardsPlan(); rob.inst.level = 1;   /* (at Instinct 5: its hand capped at its level since 2026-12-20, three held leave it room for the replacement and one of Instinct) */ o.next = [rob.tc.used.indexOf('flashpoint') >= 0, rob.tc.pool.length, _cb.log.some(L => /TOASTY · 1 CARD DISCARDED AND REPLACED/.test(L.text))].join();
            o.state = Array.isArray(circuitCardsState().tactic.dull);
            rob.tc.dull = []; __robPlan(['inferno_lash', 'breakthrough'], [], [[R, ['fire']]]); o.tie = rob.tc.hand.join() + '|' + rob.tc.dull.join();
            rob.tc.dull = []; rob.inst.level = 3; __robPlan(['charge', 'focus'], [], [[R, ['fire']]]); rob.inst.level = 1; o.none = rob.tc.hand.join() + '|' + rob.tc.dull.length;
            return o; })()`);
        same(r.plan, 'inferno_lash,charge,focus|flashpoint|true', 'FLASHPOINT (3, the dearest it cannot pay for; it holds 1) dulled and said; INFERNO LASH (2, also too dear) KEPT, one a turn; CHARGE (1: it can pay, but it has not moved) and FOCUS kept');
        same(r.next, 'true,1,true', 'its next round at Instinct 5: the dulled card used, one replacement and one card of Instinct drawn, its hand then at its level (3 in the deck, 1 left)'); same(r.state, true, 'its state shows the dulled');
        same(r.tie, 'breakthrough|inferno_lash', 'a tie (INFERNO LASH and BREAKTHROUGH, 2 each): the first dulled');
        same(r.none, 'charge,focus|0', 'every card it can pay for, and room for a third at Instinct 3: none dulled, though it plays none this round');
    });
    check('A STUCK HAND (the owner, 2026-12-25: "Yes", asked whether a robot with a full hand also throws away a card it could not use that round): its hand at its Instinct level and no card played this round, the one it has held longest is dulled and said, one a round, and its next round draws in its place; with room in its hand, a card played this round, or a CHANNELER saving on purpose, none goes; one too dear goes first', () => {
        const r = J(`(function(){ const o = {}; { const { f, R, rob } = __rob('carrier_core'); __nextTo(R, f); R._cbHitAt = 0; R._cbHitBy = null; const on = [[R, ['core', 'core', 'core']]], say = () => rob.tc.hand.join() + '|' + rob.tc.dull.join() + '|' + rob.played.filter(p => p.round === _cb.round).length;
            const plan = (hand, lv) => { rob.tc.dull = []; rob.played = []; rob.inst.level = lv; __robPlan(hand, [], on); return say(); };
            o.stuck = plan(['backlash'], 1); o.said = _cb.log.some(L => /DISCARDS BACKLASH · NO USE FOR IT/.test(L.text)); rob.tc.pool = ['heavy_blow']; rob.pile = []; circuitCardsPlan(); o.next = [rob.tc.used.indexOf('backlash') >= 0, rob.tc.hand.indexOf('backlash') < 0, rob.tc.pool.length].join();
            o.two = plan(['backlash', 'charge'], 2); o.room = plan(['backlash'], 2); const w = _ccMods; _ccMods = function (R0, N, a, mt, play) { if (R0.tc.hand[1] === 'heavy_blow') { _ccUse('heavy_blow'); play.mods.push({ id: 'heavy_blow', C: CARD_CHANCE.heavy_blow }); } }; try { o.used = plan(['backlash', 'heavy_blow'], 1); } finally { _ccMods = w; } cardBattleReset(); }
            { const { L, rob } = __rob('carrier_electric'); __clean(); rob.inst.level = 1; rob.save = { form: L[0], since: _cb.round }; __robPlan(['amped'], [], [[L[0], ['electric']]]); o.save = [!!(rob.plan && rob.plan.saving), rob.tc.hand.join(), rob.tc.dull.length].join('|'); cardBattleReset(); }
            return o; })()`);
        same(r.stuck, '|backlash|0', 'Instinct 1, one BACKLASH, its form not struck: dulled'); same(r.said, true, 'said in the log'); same(r.next, 'true,true,0', 'its next round: BACKLASH used, the card in its place drawn');
        same(r.two, 'charge|backlash|0', 'two held at Instinct 2: the one held longest, one only'); same(r.room, 'backlash||0', 'room for another: kept'); same(r.used, 'backlash||0', 'a card on its hit this round: the other kept'); same(r.save, 'true|amped|0', 'the CHANNELER saving: kept');
    });
    check('CHAINS ROLL ACCURACY AT EACH LINK ("Roll each link"): a THUNDERHEAD (90%) with three enemies in a row, the dice seeded for its chain\'s rolls 0.1, 0.95, 0.1: the first struck, the second MISSES (90%) and is skipped (nothing on it), the chain goes on and strikes the third; three rolls, one each; every chain attack is one (SONIC ROLL, SHOCK ZAP, CAPACITOR DISCHARGE, ARC VOLLEY, PINBALL); FOCUS rolls none', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __sp(2); const g = followers[1]; a.health = a.maxHealth = 1e6;
            f.evolved = 'thunderhead'; f.role = 'sniper'; f.element = 'electric'; f.level = 30; f._moltAt = -9999; f.health = f.maxHealth = 1e6;
            const two = __hexWhere(c => _cbHexDist(a, __at(c)) === 1 && _cbHexDist(f, __at(c)) === 2), b = __walker(two[0], two[1]); b.health = b.maxHealth = 1e6; b.canAct = false; _cb.foes.push(b); __put(b, two);
            const three = __hexWhere(c => _cbHexDist(b, __at(c)) === 1 && _cbHexDist(a, __at(c)) === 2 && _cbHexDist(f, __at(c)) === 3), c = __walker(three[0], three[1]); c.health = c.maxHealth = 1e6; c.canAct = false; _cb.foes.push(c); __put(c, three);
            o.kinds = [cardBattleChain(f, 'basic', null), cardBattleChain(Object.assign({}, f, { evolved: 'staticorb' }), 'move', 'static_rush'), cardBattleChain(f, 'move', 'shock_zap'), cardBattleChain(f, 'move', 'arc_volley'), cardBattleChain(f, 'move', 'pinball'), cardBattleChain(Object.assign({}, f, { evolved: 'quillstone' }), 'basic', null)].join();
            __spRound(); __nextTo(f, a); cardBattlePlay(f, 'basic', null, a, true); const n0 = cardBattleLog().length, seq = [0.1, 0.95, 0.1]; let k = 0;
            CARD_BATTLE.deal.rnd = () => /_cbChainMiss/.test(new Error().stack) ? seq[Math.min(k++, 2)] : 0.99;
            try { cardBattleEndTurn(); __spOut(); } finally { CARD_BATTLE.deal.rnd = null; }
            const L = cardBattleLog().slice(n0); o.hit = [a.health < a.maxHealth, b.health < b.maxHealth, c.health < c.maxHealth].join(); o.rolls = k; o.log = L.filter(x => /THE CHAIN GOES ON/.test(x)).length + ':' + L.some(x => x.indexOf('MISSES (90%) · THE CHAIN GOES ON') >= 0);
            f._cbFocus = 2; _cbChainArm(f, 'basic', null); o.focus = _cb.chain === null; f._cbFocus = 0; _cbChainArm(Object.assign({}, f, { evolved: 'hydrastone' }), 'basic', null); o.sure = _cb.chain === null; _cb.chain = null;
            b.dead = true; c.dead = true; return o; })()`);
        same(r.kinds, 'true,true,true,true,true,false', 'CHAIN LIGHTNING, SONIC ROLL, SHOCK ZAP, ARC VOLLEY, PINBALL are chains; QUILLSTONE\'s hit is not');
        same(r.hit, 'true,false,true', 'the first struck, the second skipped, the chain went on to the third'); same(r.rolls, 3, 'one roll a link'); same(r.log, '1:true', 'MISSES (90%) · THE CHAIN GOES ON, once');
        same(r.focus, true, 'FOCUS: no roll'); same(r.sure, true, 'a form that never misses: no roll');
    });
    check('QUICK STEP REWORKED, TWO ROSTER TILES (the owner: "a second roster tile for that follower and make it one first attack and second attack"): placed, its follower has a 1ST and a 2ND tile this round, each saying what it holds; the first order goes on the 1ST (held) and the 2ND is lit, the pop-up staying on it; the second on the 2ND; a third is refused; RESET on the 2ND takes the second order back alone, on the 1ST all of it and the card; ADRENALINE and DOUBLE TIME give the same two tiles; the queue is in the order given; next round one tile again', () => {
        const r = J(`(function(){ const o = {}; const P = __pt(['quick_step', 'double_time']), { f, g, h, a } = P;
            const tiles = (u) => { const html = _cbChipHTML(u, followers.indexOf(u), u, _cb.turn), out = []; html.replace(/<i data-i="\\d+"(?: data-n="(\\d)" data-ord="([^"]*)")? class="cb-chip(?: cb-tile\\d)? ([a-z]+)[^"]*">/g, (m, n, ord, st) => { out.push((n || '-') + ':' + st + (ord ? ':' + ord : '')); return m; }); return out.join(' | '); };
            o.before = cardBattleTiles(f) + ' ' + tiles(f);
            o.qs = cardBattlePlay(f, 'chance', 'quick_step', null); o.placed = cardBattleTiles(f) + ' ' + tiles(f) + ' ' + cardBattleTileN(f) + ' ' + cardBattleCharged(f).some(t => t.tag === '+1 ORDER');
            o.one = cardBattlePlay(f, 'basic', null, a); o.first = tiles(f) + ' ' + cardBattleTileN(f) + ' ' + (_cbCurrent() === f) + ' ' + _cbSpent(f);
            const mv = evoMoveIds(followerMoveDef(f))[0]; o.two = cardBattlePlay(f, 'move', mv, a); o.second = tiles(f).replace(/2ND · .+$/, '2ND · SECONDARY') + ' ' + cardBattleTileN(f) + ' ' + (_cbCurrent() === f) + ' ' + _cbSpent(f); o.third = cardBattlePlay(f, 'basic', null, a);
            o.queue0 = _cb.orders.map(x => followers.indexOf(x.f) + x.kind).join();
            o.reset2 = cardBattleResetTile(f, 2); o.after2 = tiles(f) + ' ' + _cb.orders.filter(x => x.f === f).map(x => x.kind).join() + ' ' + cardBattleTiles(f);
            cardBattlePlay(g, 'basic', null, a); cardBattlePlay(f, 'basic', null, a); o.queue = _cb.orders.map(x => followers.indexOf(x.f) + x.kind).join();
            o.reset1 = cardBattleResetTile(f, 1); o.after1 = cardBattleTiles(f) + ' ' + tiles(f) + ' ' + _cb.orders.filter(x => x.f === f).length + ' ' + (_cb.tc.hand.indexOf('quick_step') >= 0) + ' ' + (f._cbExtra || 0);
            cardBattleResetUnit(g); o.dt = cardBattlePlay(g, 'chance', 'double_time', null) + ' ' + cardBattleTiles(g) + ' ' + tiles(g); o.plain = cardBattleTiles(h) + ' ' + tiles(h);
            cardBattlePlay(f, 'basic', null, a); cardBattlePlay(f, 'basic', null, a); cardBattlePlay(g, 'basic', null, a); P.rest(null); P.round(); o.next = [_cb.round, cardBattleTiles(f), cardBattleTiles(g), f._cbExtra || 0].join(); P.undo();
            o.words = [CARD_CHANCE.quick_step.fx, CARD_CHANCE.double_time.fx].join(' / '); return o; })()`);
        same(r.before, '1 -:now', 'before: one tile'); same(r.qs, true, 'QUICK STEP placed'); same(r.placed, '2 1:now:1ST · WAITING | 2:next:2ND · WAITING 0 false', 'two tiles, the 1ST lit, both waiting; no +1 ORDER tag (the 2ND tile says it)');
        same(r.one, true, 'its first order'); same(r.first, '1:held:1ST · BASIC ATTACK | 2:now:2ND · WAITING 1 true false', 'the 1ST holds it, the 2ND is lit: the pop-up stays on the follower for it');
        same(r.two, true, 'its second order'); same(r.second, '1:held:1ST · BASIC ATTACK | 2:held:2ND · SECONDARY 2 false true', 'the 2ND holds it: both given, the pop-up moves on'); same(r.third, false, 'a third refused'); same(r.queue0, '0basic,0move', 'the queue: its two orders');
        same(r.reset2, true, 'RESET on the 2ND'); same(r.after2, '1:held:1ST · BASIC ATTACK | 2:now:2ND · WAITING basic 2', 'the second order alone back: the 1ST kept, the 2ND waiting again');
        same(r.queue, '0basic,1basic,0basic', 'the queue in the order given: its 1ST, the Mage\'s, its 2ND'); same(r.reset1, true, 'RESET on the 1ST'); same(r.after1, '1 -:now 0 true 0', 'all of it back, the card in the hand: one tile');
        same(r.dt, 'true 2 1:now:1ST · WAITING | 2:next:2ND · WAITING', 'DOUBLE TIME: the same two tiles'); same(r.plain, '1 -:now', 'a follower with no such card: one tile');
        same(r.next, '2,1,1,0', 'next round: one tile each'); ok(/2 orders this round/.test(r.words) && /The 2nd costs no energy/.test(r.words), 'the cards\' words: ' + r.words);
    });
    check('TAG TEAM REWORKED, THE ENEMY IS MARKED (the owner: "Mark the enemy instead"): the enemy its attack hit is TAGGED once that attack is over (not during it), shown on it (an aura in the mark\'s colour, its word on its pin and in the log); your next attack on it, whoever makes it, the tagger too, does ×1.5 on its every blow and the mark is gone; an enemy\'s own blow, or yours on another enemy, does not use it; unused, it is gone with the round', () => {
        const r = J(`(function(){ const o = {}; const P = __pt(['tag_team']), { f, g, h, a } = P; const b = __foe2(a);
            const hit = (u, t) => { const h0 = t.health; applyDamage(t, 10, u, null, false, true); return Math.round((h0 - t.health) * 100) / 100; }, turn = (u) => (_cb.turn = { who: 'act', f: u, kind: 'basic', t0: _cbF() });
            const T0 = turn(g); o.base = hit(g, a); const T1 = turn(f); _cbModHitOne(f, a, CARD_CHANCE.tag_team); o.during = [hit(f, a) === o.base, !!cardBattleTagged(a)].join(); _cbTagEnd(T1);
            o.marked = [!!cardBattleTagged(a), !!cardBattleTagged(b), cardBattleStateMarks().filter(m => m.tag).map(m => m.kind + ':' + (m.u === a) + ':' + m.col + ':' + m.mine).join(), (_cb.log || []).some(e => /TAGGED · THE NEXT ATTACK ON IT ×1.5/.test(e.text || e))].join();
            _cb.turn = { who: 'foe', a: b, t0: _cbF() }; o.foe = [hit(b, a) === o.base, !!cardBattleTagged(a)].join(); const T2 = turn(g); o.other = [hit(g, b) === hit(g, b), !!cardBattleTagged(a)].join();
            o.next = [hit(g, a) / o.base, hit(g, a) / o.base, !!cardBattleTagged(a)].join(); _cbTagEnd(T2); o.gone = [!!cardBattleTagged(a), hit(h, a) === o.base, cardBattleStateMarks().filter(m => m.tag).length].join();
            const T3 = turn(f); _cbModHitOne(f, a, CARD_CHANCE.tag_team); _cbTagEnd(T3); const T4 = turn(f); o.self = hit(f, a) / o.base; _cbTagEnd(T4);
            const T5 = turn(f); _cbModHitOne(f, a, CARD_CHANCE.tag_team); _cbTagEnd(T5); a._cbTag.round = _cb.round - 1; o.old = [!!cardBattleTagged(a), hit(g, a) === o.base].join(); a._cbTag = null; _cb.turn = { who: 'you', t0: _cbF() };
            o.placed = cardBattlePlay(f, 'chance', 'tag_team', a); P.rest(f); const n0 = (_cb.log || []).length; P.round(); o.played = [(_cb.log || []).slice(n0).some(e => /TAGGED/.test(e.text || e)), !!cardBattleTagged(a), _cb.round].join(); P.undo();
            o.words = CARD_CHANCE.tag_team.fx + ' / ' + CARD_TAG.word; return o; })()`);
        same(r.during, 'true,false', 'during the tagging attack: no bonus, no mark yet'); same(r.marked, 'true,false,aura:true:#ff9f1c:false,true', 'once it is over: the enemy it hit is TAGGED (not the other), an aura on it in the mark\'s colour, said in the log');
        same(r.foe, 'true,true', 'an enemy\'s blow on it: no bonus, the mark stays'); same(r.other, 'true,true', 'your attack on another enemy: the mark stays');
        same(r.next, '1.5,1.5,true', 'the next attack on it, by another follower: ×1.5 on its every blow'); same(r.gone, 'false,true,0', 'that attack over: the mark gone, the one after plain');
        same(r.self, 1.5, 'the tagger\'s own next attack (a second order) uses it too'); same(r.old, 'false,true', 'a round old: gone'); same(r.placed, true, 'TAG TEAM placed from the hand'); same(r.played, 'true,false,2', 'played out: the enemy tagged in the log; no mark left in the next round');
        ok(/TAGGED/.test(r.words) && /\+50%/.test(r.words), 'the card\'s words: ' + r.words);
    });
    check('FOCUS, OVERCHARGE, ELEMENTAL SURGE, COVER AND RALLY REWORKED: FOCUS\'s next attack ×2 cannot miss, a BLINDED one\'s neither; OVERCHARGE ×2 and no order next round for it (its tile says so, an order refused), one round only; ELEMENTAL SURGE puts its form\'s own status on the enemy for certain and adds no damage, and is refused on a form with no status of its own (2026-12-19); COVER: a line from the one covering to each ally beside it, the redirect said and logged, the line flashing as the blow crosses; RALLY heals its 2 nearest 15% and clears every harmful status on them', () => {
        const r = J(`(function(){ const o = {};
            { const P = __pt(['focus']), { f, g, a } = P; const R0 = Math.random; g.blinded = 600; Math.random = () => 0; const h0 = a.health; applyDamage(a, 10, g, null, false, true); o.blind = h0 - a.health; g._cbFocus = 2; const h1 = a.health; applyDamage(a, 10, g, null, false, true); o.focus = Math.round(h1 - a.health); g._cbFocus = 0; g.blinded = 0; Math.random = R0; o.fx = CARD_CHANCE.focus.fx; P.undo(); }
            { const P = __pt(['overcharge']), { f, g, h, a } = P; o.oc = cardBattlePlay(g, 'chance', 'overcharge', a); P.rest(g); P.round(); const base0 = P.dmg(g, 1);
              o.rest = [_cb.round, _cbResting(g), _cb.acted.has(g), _cbSpent(g), cardBattleCharged(g)[0].tag, cardBattlePlay(g, 'basic', null, a), /OVERCHARGED/.test(_cbChipHTML(g, 1, f, _cb.turn)) || / rests/.test(_cbChipHTML(g, 1, f, _cb.turn))].join(); P.rest(g); P.round();
              o.back = [_cb.round, _cbResting(g), _cb.acted.has(g), cardBattlePlay(g, 'basic', null, a)].join(); P.rest(g); P.round(); o.ratio = +(base0 / P.dmg(g, 3)).toFixed(1); o.ocFx = CARD_CHANCE.overcharge.fx; P.undo(); }
            { const P = __pt(['elem_surge']), { f, g, h, a } = P; const S0 = applyStun; let n = 0; applyStun = function (t) { if (t === a) n++; return S0.apply(this, arguments); };
              o.es = cardBattlePlay(g, 'chance', 'elem_surge', a); P.rest(g); P.round(); const n1 = n; a.stunned = 0; cardBattlePlay(g, 'basic', null, a); P.rest(g); P.round(); applyStun = S0; o.sure = [n1 >= 1, n - n1, +(P.dmg(g, 1) / P.dmg(g, 2)).toFixed(1), primaryStatusOf(g)].join(); o.esFx = CARD_CHANCE.elem_surge.fx; P.undo(); }
            { const P = __pt(['elem_surge']), { f, g, a } = P; const ev = g.evolved; g.evolved = 'hovershell'; const n0 = _cb.tc.hand.length; const c = cardBattleCards(g).find(x => x.kind === 'chance' && x.id === 'elem_surge' && x.hand); o.esNo = [c && c.ready, c && c.why, c && c.st].join('|');
              o.esPlay = !!cardBattlePlay(g, 'chance', 'elem_surge', a) + ':' + (_cb.tc.hand.length === n0) + ':' + / · ELEMENTAL SURGE · ITS ATTACKS PUT ON NO STATUS$/.test((_cb.say && _cb.say.text) || ''); g.evolved = ev; const c2 = cardBattleCards(g).find(x => x.kind === 'chance' && x.id === 'elem_surge' && x.hand); o.esOk = !!(c2 && c2.ready); P.undo(); }
            { const P = __pt(['cover']), { f, g, h, a } = P; h.evolved = null; h.role = 'camper'; f.health = f.maxHealth = g.health = g.maxHealth = h.health = h.maxHealth = 1e6; __nextTo(g, h); o.c0 = cardBattleCoverLinks().length;
              o.cv = cardBattlePlay(h, 'chance', 'cover', h); const L = cardBattleCoverLinks(); o.links = [L.length >= 1, L.every(x => x.from === h), L.some(x => x.to === g), cardBattleStateMarks().filter(m => m.kind === 'link').length === L.length].join();
              const n0 = (_cb.log || []).length, hg = g.health, hh = h.health; applyDamage(g, 40, a, null, false, true); o.took = [g.health === hg, h.health < hh, (_cb.log || []).slice(n0).some(e => /COVER · TAKES THE HIT FOR/.test(e.text || e)), floatingTexts.some(t => t.text === 'COVER · TAKES THE HIT')].join();
              const M = cardBattleStateMarks().filter(m => m.kind === 'link'); o.flash = [M.length, M[0] && M[0].hit, M[0] && M[0].u === h && M[0].to === g].join(); __ticks(50); o.after = cardBattleStateMarks().filter(m => m.kind === 'link').length; const hg2 = g.health; applyDamage(g, 40, a, null, false, true); o.once = g.health < hg2; P.undo(); }
            { const P = __pt(['rally']), { f, g, h, a } = P; h.evolved = null; h.role = 'camper'; f.maxHealth = g.maxHealth = 1000; f.health = g.health = 500; f.burning = 300; f.blinded = 300; g.slowed = 300; g.slowFactor = 0.5; g.soaked = 300;
              o.ra = cardBattlePlay(h, 'chance', 'rally', null); o.healed = [Math.round(f.health), Math.round(g.health), f.burning, f.blinded, g.slowed, g.soaked].join(); o.raFx = CARD_CHANCE.rally.fx; P.undo(); }
            return o; })()`);
        same(r.blind, 0, 'a BLINDED one\'s plain blow misses (the dice held to a miss)'); same(r.focus, 20, 'FOCUSED: it lands, ×2'); ok(/cannot miss/.test(r.fx), 'FOCUS\'s words: ' + r.fx);
        same(r.oc, true, 'OVERCHARGE placed'); same(r.rest, '2,true,true,true,OVERCHARGED · NO ORDER,false,true', 'next round: it rests, counted as having its order, no second one, its tile says so, an order refused'); same(r.back, '3,false,false,true', 'the round after: it orders again'); same(r.ratio, 2, 'its OVERCHARGED attack: ×2 a plain one'); ok(/no order next round/.test(r.ocFx), 'its words: ' + r.ocFx);
        same(r.es, true, 'ELEMENTAL SURGE placed'); same(r.sure, 'true,0,1,stun', 'a THUNDERHEAD\'s STUN lands for certain with it (the dice held where a plain hit never procs), none without; no damage bonus'); ok(/guaranteed/.test(r.esFx), 'its words: ' + r.esFx); same(r.esNo, 'false|ELEMENTAL SURGE · ITS ATTACKS PUT ON NO STATUS|NO STATUS OF ITS OWN', 'the owner, 2026-12-19 ("Can\'t be played there"): on a HOVERSHELL (no status of its own) it is refused by name, shown not playable'); same(r.esPlay, 'false:true:true', 'played there all the same: refused, said, the card still in the hand'); same(r.esOk, true, 'on its THUNDERHEAD it is playable');
        same(r.c0, 0, 'no COVER, no line'); same(r.cv, true, 'COVER placed'); same(r.links, 'true,true,true,true', 'a line from the one covering to each ally beside it, in the marks the view draws');
        same(r.took, 'true,true,true,true', 'the hit on the ally lands on the one covering: said over it and in the log'); same(r.flash, '1,true,true', 'the line flashes as the blow crosses it'); same(r.after, 0, 'then it is gone: COVER is spent'); same(r.once, true, 'the next hit lands where it is aimed');
        same(r.ra, true, 'RALLY placed'); same(r.healed, '650,650,0,0,0,0', 'its 2 nearest heal 15% and lose every harmful status'); ok(/lose every harmful status/.test(r.raFx), 'its words: ' + r.raFx);
    });
    check('THE ROBOTS PLAY THE REWORKED CARDS BY YOUR RULES: a form that strikes with OVERCHARGE gets no order next round (its plan leaves it out, its turn is OVERCHARGED), one round only; ELEMENTAL SURGE on a form\'s hit puts its form\'s status on yours for certain, and is never placed on a form with no status of its own; a robot\'s TAG TEAM marks one of yours for its next attack', () => {
        const r = J(`(function(){ const o = {}; const { f, R, rob } = __rob('carrier_fire'); __nextTo(R, f);
            __robPlan(['overcharge'], ['fire', 'fire', 'fire', 'fire'], [[R, ['fire']]]); const P = rob.plays.get(R); o.planned = P ? P.mods.map(m => m.id).join() : 'none'; circuitCardsSlot(R, f, false); o.set = [R._cbRest === _cb.round + 1, _cbResting(R)].join();
            _cb.round++; rob.tc.hand = ['heavy_blow']; rob.en.hand = ['fire', 'fire']; rob.tc.pool = []; rob.en.pool = []; circuitCardsPlan(); o.next = [_cbResting(R), rob.plays.has(R), rob.tc.hand.join()].join();
            _cb.round++; circuitCardsPlan(); o.after = [_cbResting(R), rob.plays.has(R)].join();
            const R0 = Math.random; Math.random = () => 0.99; const st = () => ['burning', 'stunned', 'slowed', 'blinded', 'poisoned', 'soaked', 'glitched'].filter(k => f[k] > 0).join();
            __robHit(R, f, null); o.plain = st(); __robHit(R, f, ['elem_surge']); o.surge = st() + ':' + primaryStatusOf(R); Math.random = R0; for (const k of _CB_HARM) f[k] = 0; { const ev = R.evolved; o.modOk = _ccModOk(R, f, CARD_CHANCE.elem_surge); R.evolved = 'hovershell'; o.modNo = _ccModOk(R, f, CARD_CHANCE.elem_surge); R.evolved = ev; }
            _cb.turn = { who: 'foe', a: R, t0: _cbF(), hit: 0, queue: [] }; const T1 = _cb.turn; _cbModHitOne(R, f, CARD_CHANCE.tag_team); _cbTagEnd(T1); o.tag = [!!cardBattleTagged(f), f._cbTag && f._cbTag.mine].join();
            const d0 = (function(){ f._cbTag = null; return __robHit(R, f, null); })(); _cb.turn = { who: 'foe', a: R, t0: _cbF(), hit: 0, queue: [] }; const T2 = _cb.turn; _cbModHitOne(R, f, CARD_CHANCE.tag_team); _cbTagEnd(T2); o.ratio = +(__robHit(R, f, null) / d0).toFixed(2); f._cbTag = null; return o; })()`);
        same(r.planned, 'overcharge', 'OVERCHARGE planned on its hit'); same(r.set, 'true,false', 'struck with it: it rests next round'); same(r.next, 'true,false,heavy_blow', 'next round: no play for it, its card kept in the hand'); same(r.after, 'false,true', 'the round after: it plays again');
        same(r.plain, '', 'a plain hit with the dice held high: no status'); ok(/^[a-z]+:[a-z]+$/.test(r.surge), 'ELEMENTAL SURGE on its hit: its form\'s status on yours for certain: ' + r.surge); same(r.modOk + ':' + r.modNo, 'true:false', 'a robot never places ELEMENTAL SURGE on a form with no status of its own (the owner, 2026-12-19)');
        same(r.tag, 'true,false', 'a robot\'s TAG TEAM: one of yours TAGGED'); same(r.ratio, 1.5, 'its next attack on it: ×1.5');
    });
    check('THE THREE STARTER DECKS (js/decks.js STARTERS): SPARK, SHELL, SHIFT (renamed 2026-12-20; were RUSH, GUARD, CONTROL), each 25 cards: four tactic cards ×3, its RESONANCE card, 6 NEUTRAL and 6 energy of its element (2026-12-20; was 9 and 3), every card of it payable from it; where no pick will come (the tests\' game) SPARK is given at the first need of a deck; no starter sold at the Card Shop (the owner, 2026-12-19: "Not at all yet"; the ◆300 sale removed): the two not picked come free at RP 1100 and 1200 once RP is built, given later (starterGive with `later`) its cards added and its deck built, the one in use and the one picked kept; saved and read back; a game with the old starter keeps its twelve and may be given the three; before the pick the deck is the NEUTRAL energy alone and the starter picked takes its place; an odd record is read past; a save with the old ids (rush, guard, control) reads them as the new, its decks of the old names renamed; the pick box\'s words the owner\'s', () => {
        const r = J(`(function(){ const o = {}; const fresh = () => { deckReset(); energyReset(); energyAdd('none', 10 - energyCount('none')); };
            o.defs = starterIds().map(id => { const c = starterCards(id), S = STARTERS[id]; return [id, Object.values(c).reduce((x, y) => x + y, 0), c['energy:none'], c['energy:' + S.el], S.el, S.cards.every(k => c['tactic:' + k] === 3 && tacticIs(k)), c['tactic:' + S.res], tacticDef(S.res).name].join(':'); }).join(' ');
            fresh(); o.pend = [starterPending(), tacticIds().filter(id => tacticOwned(id) > 0).length, deckList().length].join(); o.ens = deckEnsure(); const d = deckActive();
            o.def = [starterPicked(), starterHas('spark'), d.name, deckCount(d), deckCount(d, 'energy'), deckHas(d, 'energy:none'), deckHas(d, 'energy:flux'), energyCount('flux'), deckList().length, Object.keys(d.cards).every(k => deckCanPay(d, k)), deckShort(d).length].join();
            const s0 = shardCount; shardCount = 1000; o.sale = [typeof starterBuy, typeof starterBuyWhyNot, STARTER.price, STARTER.rp.join('+')].join(); o.buy = [starterGive('shell', true), shardCount, starterHas('shell'), starterPicked(), deckList().map(x => x.name).join('+'), deckActive().name, tacticOwned('counter'), energyCount('ice'), starterGive('nothing', true)].join();
            o.pay = deckList().map(x => Object.keys(x.cards).every(k => deckCanPay(x, k)) + ':' + deckCount(x)).join();
            const saved = JSON.parse(JSON.stringify(deckSaveCollect())), keep = cardsKeepCollect(), sig = deckSig(); deckReset(); o.gone = starterPending() + ':' + starterHas('shell'); deckSaveApply(saved); o.round = [deckSig() === sig, starterPicked(), starterHas('shell'), keep.starter, keep.starters.join('+')].join();
            energyReset(); energyAdd('none', 10 - energyCount('none')); deckSaveApply({ v: 1, tactics: Object.assign({}, TACTIC_START), decks: [], use: 0 }); o.old = [starterPicked(), starterPending(), deckEnsure(), deckActive().name, tacticIds().filter(id => tacticOwned(id) > 0).length, deckCount(deckActive(), 'tactic')].join();
            o.oldBuy = [starterGive('spark', true), starterPicked(), tacticOwned('heavy_blow'), deckList().map(x => x.name).join('+'), deckActive().name].join();
            const C0 = globalThis.circuitTutorialDeckComing; globalThis.circuitTutorialDeckComing = () => true; fresh(); o.wait = [deckEnsure(), starterPending(), deckActive().name, deckCount(deckActive(), 'tactic'), deckCount(deckActive(), 'energy'), deckBattleCards().tactics.length, deckBattleCards().energy.length].join();
            o.pick = [starterGive('shift'), starterPicked(), deckList().length, deckActive().name, deckCount(deckActive()), energyCount('water'), deckHas(deckActive(), 'energy:water')].join(); globalThis.circuitTutorialDeckComing = C0;
            deckSaveApply({ v: 1, starter: 'bogus', starters: 'x', tactics: null, decks: 7 }); o.odd = starterPicked() + ':' + deckList().length; deckSaveApply({ v: 1, starter: null, starters: ['guard', 'bogus', 7], tactics: { counter: 3 }, decks: [] }); o.owed = [starterPicked(), starterPending(), starterHas('shell'), starterHas('bogus'), tacticOwned('heavy_blow')].join();
            deckSaveApply({ v: 1, starter: 'rush', starters: ['rush', 'control'], tactics: { heavy_blow: 3 }, decks: [{ name: 'RUSH', cards: { 'tactic:heavy_blow': 3 } }, { name: 'CONTROL', cards: {} }, { name: 'MY GUARD', cards: {} }], use: 0 }); o.oldIds = [starterPicked(), starterHas('spark'), starterHas('shift'), starterHas('rush'), deckList().map(x => x.name).join('+'), JSON.stringify(deckSaveCollect().starters)].join();
            o.words = starterIds().map(id => starterHead(id) + ' / ' + STARTERS[id].line).join(' | '); o.say = starterWords('spark');
            shardCount = s0; equipReset(); return o; })()`);
        same(r.defs, 'spark:28:6:6:flux:true:1:WARP FIELD shell:28:6:6:ice:true:1:FROSTED GROUND shift:28:6:6:water:true:1:RIPTIDE CURRENT', 'the three: 30 cards each (25 and THE FREE FIVE, SPARE CHANGE \u00d72, POKE \u00d72, JAB: js/decks.js STARTER.free, 2026-12-29), 6 NEUTRAL and 6 of its RESONANCE card\'s element, four cards ×3, one RESONANCE card');
        same(r.pend, 'true,0,0', 'a new game: the pick owed, no tactic card, no deck'); same(r.ens, true, 'the first need of a deck'); same(r.def, 'spark,true,SPARK,28,12,6,6,6,1,true,0', 'no pick coming: SPARK given (the agent\'s, provisional), its deck of 30 with 12 energy (6 NEUTRAL, 6 FLUX given with it), every card payable, nothing short');
        same(r.sale, 'undefined,undefined,,1100+1200', 'no sale (the owner, 2026-12-19: "Not at all yet"): nothing to buy them with, no price; the RP they will come free at, 1100 and 1200 (designed, not built)'); same(r.buy, 'true,1000,true,spark,SPARK+SHELL,SPARK,3,6,false', 'SHELL given later (the RP grant to come): no shards taken, its cards and 6 ICE energy yours, its deck built; SPARK still the one picked and in use; a deck that is none refused');
        same(r.pay, 'true:28,true:28', 'both decks whole, every card payable'); same(r.gone, 'true:false', 'NEW GAME: nothing'); same(r.round, 'true,spark,true,spark,spark+shell', 'saved and read back the same; kept for the next game too');
        same(r.old, 'old,false,true,DECK 1,12,12', 'a game with the old starter: no pick owed, its twelve cards and its own first deck, no starter given'); same(r.oldBuy, 'true,old,4,DECK 1+SPARK,DECK 1', 'it may be given the three: SPARK given, its cards added (a fourth HEAVY BLOW), its deck built, the deck in use kept');
        same(r.wait, 'true,true,DECK 1,0,10,0,10', 'before the pick (the Circuit\'s tutorial): the deck is the ten NEUTRAL energy cards, no starter given'); same(r.pick, 'true,shift,1,SHIFT,28,6,6', 'SHIFT picked: it takes that deck\'s place, 6 WATER energy with it');
        same(r.odd, 'old:0', 'an odd record read past: as an old game'); same(r.oldIds, 'spark,true,true,false,SPARK+SHIFT+MY GUARD,["spark","shift"]', 'a save from before the rename (rush, control): read as SPARK and SHIFT, written back so; its decks named RUSH and CONTROL renamed, another name kept');
        same(r.words, 'SPARK · ATTACK · EASY / Hit first and hit hard. Push enemies back, break their blocks, and let one follower act twice. | SHELL · DEFENSE · EASY / Let them come to you. Block the hit, then strike back harder. | SHIFT · CONTROL · TRICKY / Move the fight. Pull, swap and shove enemies out of place, then hit them where they stand.', 'the pick box\'s words, the owner\'s script (2026-12-20: "Use as drafted")');
        same(r.say, 'HEAVY BLOW · GUARD BREAK · QUICK STEP · TAG TEAM · WARP FIELD · 12 ENERGY (6 NEUTRAL, 6 FLUX)', 'its cards said');
        same(r.owed, ',true,true,false,0', 'a record of this build with no starter yet: the pick still owed, its cards as it names them');
    });
    group('ENERGY FROM INSTINCT, INTO A BANK; ENERGY CHIPS AND CARDS; THE DECK HELPER REMOVED (the owner, 2026-12-20, docs/TACTIC-VETTING.md "Energy from Instinct, an energy bank, the deck helper removed"; docs/INSTINCT-BATTLES.md §9.44)');
    check('THE BANK: a battle opens it with 1 energy (2026-12-20: "1 energy to start"; it was empty, "Start empty"); as your turn ends (END TURN) as much energy as your Instinct level comes into it ("Energy = level"), the link recorded and said; it holds your level (2026-12-20, the owner: "Cap, energy and my energy Bank at my instinct level"; it was level x 2), energy over that lost and said; it keeps its energy between turns, nothing going to a follower on its own', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3); for (const u of followers) __nextTo(u, a); const B0 = cardBattleBank(); o.start = [B0.on, B0.energy.length, B0.cap, B0.link === null, B0.level].join();
            _cb.en.hand = []; _cb.en.chips = ['fire', 'ice']; _cb.en.cycle = []; const lv = (n) =>   /* (the opening energy taken out: the gains below as written) */ { _cb.inst.level = n; _cb.inst.ticks = 0; }; const end = () => { cardBattlePlay(followers[1], 'block', null, null); return cardBattleEndTurn(); };
            lv(2); o.end = end(); const B1 = cardBattleBank(); o.gain = [B1.energy.length, B1.cap, B1.link.got, B1.link.lost, B1.link.level, __sorted(B1.energy), _cb.log.some(L => /INSTINCT LV 2 · \\+2 ENERGY TO YOUR BANK/.test(L.text))].join();
            __playOut(); __toPick(); o.kept = [_cb.round, _cb.en.hand.length, followers.map(u => cardBattleEnergyOf(u).length).join('')].join();
            lv(4); end(); o.full = [cardBattleBank().energy.length, cardBattleBank().link.got, cardBattleBank().link.lost, _cb.log.some(L => /INSTINCT LV 4 · \\+2 ENERGY TO YOUR BANK · 2 LOST · THE BANK HOLDS 4/.test(L.text))].join(); __playOut(); __toPick();
            lv(4); end(); const B3 = cardBattleBank(); o.over = [B3.energy.length, B3.link.got, B3.link.lost, B3.link.id, _cb.log.some(L => /\\+0 ENERGY TO YOUR BANK · 4 LOST · THE BANK HOLDS 4/.test(L.text))].join(); __playOut(); __toPick();
            lv(6); _cb.en.hand = []; end(); o.top = [cardBattleBank().energy.length, cardBattleBank().cap].join();
            o.caps = [1, 2, 3, 4, 5, 6].map(n => _cbBankCap(n)).join(); return o; })()`);
        same(r.start, 'true,1,1,true,1', 'a battle: the bank on, opening with 1 energy (2026-12-20; it was empty), holding 1 at Instinct level 1 (its level, 2026-12-20), no link yet');
        same(r.end, true, 'END TURN'); same(r.gain, '2,2,2,0,2,fire,ice,true', 'at Instinct 2: +2 into the bank (cap 2), the link recorded at level 2, in the chips\' elements (one of each of a fire and an ice chip), said in the log');
        same(r.kept, '2,2,000', 'the next turn: the two still in the bank, none put on a follower on its own');
        same(r.full, '4,2,2,true', 'another turn\'s end at Instinct 4: two of its four fit, the bank at its cap of 4, the other two lost and said'); same(r.over, '4,0,4,3,true', 'one more: nothing fits, all four lost, said');
        same(r.top, '6,6', 'Instinct 6: +6, the bank holding 6'); same(r.caps, '1,2,3,4,5,6', 'its cap: the level (2026-12-20; it was the level x 2)');
    });
    check('THE BANK AND THE HAND CAPPED AT YOUR INSTINCT LEVEL (the owner, 2026-12-20: "Cap, energy and my energy Bank at my instinct level and my card count"; "Yes, hand = Instinct too"): at every level 1 to 6, energy made over the cap is lost (never in the bank) and END TURN says it; a draw of many never takes the hand over the level, turn after turn, nor over six; a hand already over (a level lost) keeps its cards and draws none', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3); for (const u of followers) __nextTo(u, a); const bank = [], hand = [], held = [];
            for (let L = 1; L <= 6; L++) { _cb.inst.level = L; _cb.en.hand = []; _cb.en.chips = ['fire']; _cb.en.cycle = []; const got = _cbEnDraw(12); bank.push(got + '/' + _cb.en.hand.length);
              _cb.tc.hand = []; _cb.tc.dull = []; _cb.tc.draw = 0; _cb.tc.pool = Array(12).fill(0).map((x, i) => 'c' + i); _cb.pile = null; _cb.tc.opened = true; _cbRoundDraw(); _cbPileDraw(_cb, 3); hand.push(_cbPileHandN(_cb)); _cbRoundDraw(); _cbPileDraw(_cb, 3); _cbRoundDraw(); held.push(_cbPileHandN(_cb)); }   /* (three more asked by hand: UPLINK raises the cap since 2026-12-20, so it is no longer the way to ask over it) */
            _cb.tc.draw = 0; o.bank = bank.join(); o.hand = hand.join(); o.held = held.join();
            _cb.inst.level = 2; _cb.tc.hand = ['a', 'b', 'c', 'd']; _cb.tc.pool = ['t1', 't2']; _cb.pile = null; _cbRoundDraw(); o.over = _cb.tc.hand.join() + '/' + _cb.tc.pool.length;
            _cb.inst.level = 2; _cb.inst.ticks = 0; _cb.en.hand = ['fire', 'fire']; cardBattlePlay(followers[1], 'block', null, null); cardBattleEndTurn(); o.said = [_cb.en.hand.length, _cb.link.got, _cb.link.lost, _cb.log.some(L => /INSTINCT LV 2 · \\+0 ENERGY TO YOUR BANK · 2 LOST · THE BANK HOLDS 2/.test(L.text))].join();
            return o; })()`);
        same(r.bank, '1/1,2/2,3/3,4/4,5/5,6/6', 'twelve energy made at each level: as many as the level kept, the rest lost');
        same(r.hand, '1,2,3,4,5,6', 'a draw of the level and three more asked at each level: the hand at its level, never over');
        same(r.held, '1,2,3,4,5,6', 'two more turns\' draws: still at its level');
        same(r.over, 'a,b,c,d/2', 'four in the hand at level 2: kept, none drawn');
        same(r.said, '2,0,2,true', 'END TURN with the bank full at level 2: nothing gained, both lost, said in the log');
    });
    check('THE HAND\'S RAISES AND TURN 1 (the owner, 2026-12-20, docs/TACTIC-VETTING.md "The cards the caps silenced, and turn 1"): UPLINK, once played, raises the hand\'s cap and its draw by 1 for the rest of the battle; SLEIGHT worn +1 while worn, two worn still +1 ("No, one SLEIGHT counts"); LUCKY DRAW +1 on the battle\'s first turn only; "Each adds 1, no ceiling" (Instinct 6 + UPLINK + SLEIGHT holds and draws 8); BACKUP and SECOND WIND still put their card into a full hand; the bank opens with 1 energy, yours and a robot\'s ("1 energy to start"); a robot by the same cap ("Same rules if they hold one")', () => {
        const r = J(`(function(){ const o = {}; const deal = (lv) => { _cb.inst.level = lv; _cb.tc.hand = []; _cb.tc.dull = []; _cb.en.pool = []; _cb.tc.pool = Array(20).fill(0).map((x, i) => 'c' + i); _cb.pile = null; _cbRoundDraw(); return _cbPileHandN(_cb) + '/' + _cbHandMax(_cb) + '/' + cardBattleDrawN(); };
            { const { f } = __deck(3), g = followers[1]; o.open = [_cb.en.hand.length, _cb.en.hand[0] === _cb.en.order[0].element].join(); _cb.tc.opened = true; _cb.tc.first = false;
              o.plain = deal(2); __wear(f, ['sleight']); o.sleight = deal(2); __wear(g, ['sleight']); o.two = deal(2); f.cards = []; g.cards = []; o.off = deal(2);
              __wear(f, ['lucky_draw']); _cb.tc.opened = false; o.lucky = [deal(1), deal(1), deal(3)].join(); f.cards = [];
              _cb.tc.draw = 1; __wear(f, ['sleight']); o.eight = deal(6); o.seven = (f.cards = [], deal(6));
              _cb.tc.draw = 0; _cb.inst.level = 2; _cb.tc.hand = ['a', 'b']; _cb.pile = null; __wear(f, ['second_wind']); f.health = f.maxHealth * 0.3; _cbStyleTick(); o.wind = _cb.tc.hand.length + '/' + _cbHandMax(_cb); f.health = f.maxHealth; f.cards = []; cardBattleReset(); }
            { const { play, again } = __cube('technomancer', 4), T = _cb.tc; cubeLoadoutSet('technomancer', ['transfer', 'grid_link', 'uplink', 'backup']); T.opened = true; T.first = false; T.draw = 0;
              const m0 = _cbHandMax(_cb), d0 = cardBattleDrawN(); o.up = play('uplink'); o.upNow = (_cbHandMax(_cb) - m0) + ':' + (cardBattleDrawN() - d0); o.upTurns = [deal(5), deal(5), deal(6)].join(); again();
              T.hand = Array(_cbHandMax(_cb)).fill('focus'); T.used = ['rally']; o.bk = play('backup'); o.bkHand = T.hand.length + '/' + _cbHandMax(_cb) + ':' + (T.hand[T.hand.length - 1] === 'rally'); __cubeOff(); }
            { const { R, rob } = __rob('carrier_fire'); o.robOpen = circuitCardsState().bank; rob.inst.level = 2; o.robCap = _cbHandMax(rob); R.cards = ['sleight']; o.robSl = _cbHandMax(rob); R.cards = undefined; rob.tc.draw = 1; o.robUp = _cbHandMax(rob); rob.tc.draw = 0;
              rob.tc.hand = []; rob.tc.dull = []; rob.tc.pool = Array(10).fill('focus'); rob.pile = null; rob.opened = true; R.cards = ['sleight']; _ccDraw(); o.robDraw = rob.tc.hand.length; R.cards = undefined; cardBattleReset(); }
            return o; })()`);
        same(r.open, '1,true', 'a battle: the bank opens with 1 energy, your first follower\'s element (2026-12-25)');
        same(r.plain, '2/2/2', 'Instinct 2: two drawn, two held, two a turn'); same(r.sleight, '3/3/3', 'SLEIGHT worn: one more held and drawn'); same(r.two, '3/3/3', 'two SLEIGHTs worn: still one more'); same(r.off, '2/2/2', 'taken off: back to the level');
        same(r.lucky, '2/2/2,1/1/1,3/3/3', 'LUCKY DRAW: the battle\'s first turn holds and draws one more (Instinct 1: two), the turns after none more');
        same(r.eight, '8/8/8', 'Instinct 6 + UPLINK + SLEIGHT: eight held and drawn, over six ("Each adds 1, no ceiling")'); same(r.seven, '7/7/7', 'without SLEIGHT: seven');
        same(r.wind, '3/2', 'SECOND WIND: its PERFECT BLOCK comes into a hand already at its cap ("Yes, they may go over")');
        same(r.up, true, 'UPLINK played'); same(r.upNow, '1:1', 'the cap and the draw one more at once'); same(r.upTurns, '6/6/6,6/6/6,7/7/7', 'and every turn after (Instinct 5: six; 6: seven)');
        same(r.bk, true, 'BACKUP played'); same(r.bkHand, '8/7:true', 'its card back into a hand already at its cap (Instinct 5 + UPLINK: 7), over it');
        same(r.robOpen, 1, 'a robot\'s bank opens with 1, as yours'); same(r.robCap + '/' + r.robSl + '/' + r.robUp, '2/3/3', 'a robot: its cap its level, one more if one of its forms wears SLEIGHT or its UPLINK is set (no robot holds one today)'); same(r.robDraw, 3, 'its round\'s draw one more with it');
    });
    check('ENERGY FROM YOUR FOLLOWERS (the owner, 2026-12-25: "the follower you have in formation slot 1 gives you the first energy that you get. And then it goes from there"): squad slot 1, 2, 3 and round again, carried on from turn to turn; one knocked out is passed over ("it does leave the energy cycle"); a follower with no element gives NEUTRAL, one that takes an element its own from then on; nobody standing: NEUTRAL; the bank\'s hint names the next and changes nothing; within the cap, the rest lost', () => {
        const r = J(`(function(){ const o = {}; const { f } = __deck(3), [a, b, c] = followers; followers.forEach((u, i) => { u.partySlot = 2 - i; }); o.slots = _cbElOrder().map(u => followers.indexOf(u)).join(''); followers.forEach((u, i) => { u.partySlot = i; });
            const H = { en: { hand: [], order: _cbElOrder(), at: 0 } }, get = n => { H.en.hand = []; _cbBankGain(H, n, Infinity); return H.en.hand.join(); }, el = followers.map(u => u.element).join();
            a.element = 'fire'; b.element = 'fire'; c.element = 'ice'; o.first = get(1); o.on = get(4); o.hold = get(1); const h = b.health; b.health = 0; b.dead = true; o.ko = get(5); b.health = h; b.dead = false; a.element = 'none'; o.neutral = get(3); a.element = 'toxic'; o.evolved = get(3);
            followers.forEach(u => { u.dead = true; }); o.nobody = get(2); followers.forEach(u => { u.dead = false; });
            _cb.en.order = _cbElOrder(); _cb.en.at = 0; o.next = cardBattleEnergyNext(4).join() + '|' + cardBattleEnergyNext(1).join() + '|' + _cb.en.at; const L = _cbBankGain({ en: { hand: [], order: _cb.en.order, at: 0 } }, 3, 2); o.cap = L.got + ':' + L.lost; return o; })()`);
        same(r.slots, '210', 'by squad slot, not by who came first'); same(r.first, 'fire', 'the first energy: slot 1\'s'); same(r.on, 'fire,ice,fire,fire', 'two FIRE and an ICE: carried on, not begun again'); same(r.hold, 'ice', 'and on');
        same(r.ko, 'fire,ice,fire,ice,fire', 'slot 2 knocked out: passed over'); same(r.neutral, 'fire,ice,none', 'slot 1 with no element: NEUTRAL'); same(r.evolved.split(',').sort().join(), 'fire,ice,toxic', 'slot 1 TOXIC now: its new element'); same(r.nobody, 'none,none', 'nobody standing');
        same(r.next, 'toxic,fire,ice,toxic|toxic|0', 'the hint'); same(r.cap, '2:1', 'the cap');
    });
    check('SHOWSTOPPER: its Ultimate 2 energy less, ENCORE 1 less (the owner, 2026-12-21: "Ultimate costs less"; they fed the meter, which buys nothing); SAPPER: its hit ends an enemy\'s block (the hit itself halved); SHIELD BASH: as it blocks, an enemy beside it is pushed off its hex', () => {
        const r = J(`(function(){ const o = {}; { const { f } = __deck(1); f.evolved = 'thunderhead'; const c = () => cardBattleCost(f, 'ult', null), c0 = c(); __wear(f, ['showstopper']); o.show = c0 - c(); __wear(f, ['encore']); o.enc = c0 - c(); f.cards = []; cardBattleReset(); CARD_BATTLE.energy = CARD_BATTLE.deck = CARD_BATTLE.plan = false; }
            { const { f, a, out } = __tac(1); o.base = out(f); __wear(f, ['sapper']); a._cbBlock = true; o.hit = out(f); o.block = !!a._cbBlock; }
            { const { f, a } = __tac(1); __wear(f, ['shield_bash']); __nextTo(f, a); const k0 = cardHexKey(a.x, a.y); __blockNow(f); for (let i = 0; i < 120; i++) __live(1); o.pushed = cardHexKey(a.x, a.y) !== k0; }
            return o; })()`);
        same(r.show, 2, 'SHOWSTOPPER'); same(r.enc, 1, 'ENCORE'); same(r.hit, +(r.base / 2).toFixed(3), 'SAPPER\'s hit on a block'); same(r.block, false, 'the block after'); same(r.pushed, true, 'SHIELD BASH');
    });
    check('NO BLOCK TWICE IN A ROW (the owner, 2026-12-25: "you can\'t block twice in a row"): one that blocked last round is refused its BLOCK and a block card, both dimmed with the reason, and can do everything else; another of yours can block; the round after it can again; a new battle forgets; an enemy whose plan is a block does not raise it twice, and a robot does not plan it', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __tc(['perfect_block']); CARD_BATTLE.speedRound = true; CARD_BATTLE.noBlockTwice = true; const ready = u => { const L = cardBattleCards(u), b = L.find(c => c.kind === 'block' && !c.hand), p = L.find(c => c.id === 'perfect_block'), h = L.find(c => c.kind === 'basic'); return [b.ready, p.ready, h.ready, b.why || ''].join(); };
            _cb.en.hand = ['fire', 'fire']; o.r1 = ready(f); _cb.round = 4; o.first = cardBattlePlay(f, 'block', null, null); cardBattleEndTurn(); o.up = f._cbBlock; __playOut(); __toPick(); _cb.tc.hand = ['perfect_block']; _cb.en.hand = ['fire', 'fire', 'fire'];
            o.round = _cb.round; o.r2 = ready(f); o.no = cardBattlePlay(f, 'block', null, null) + ':' + _cb.say.text; o.noCard = _cbTcPlace(f, 'perfect_block', null) + ':' + _cb.tc.hand.length; o.other = ready(g).slice(0, 4); o.hit = cardBattlePlay(f, 'basic', null, a); cardBattleEndTurn(); __playOut(); __toPick(); _cb.tc.hand = ['perfect_block']; _cb.en.hand = ['fire', 'fire', 'fire']; o.r3 = ready(f);
            f._cbBlockAt = (_cb.fights || 0) * 1e4 + _cb.round - 1; o.tired = cardBattleBlockTired(f); _cb.fights = (_cb.fights || 0) + 1; o.fresh = cardBattleBlockTired(f); cardBattleReset();
            { const { R, rob } = __rob('carrier_core'); CARD_BATTLE.noBlockTwice = true; CARD_BATTLE.foeBlock.on = true; _cb.round = 5; const P = { prey: followers[0], u: -1, block: false }; const go = () => { R._cbBlock = false; _cb.foePlan = new Map([[R, Object.assign({}, P)]]); _cb.turn = { who: 'you', t0: _cbF() }; _cb.playing = false; _cb.orders = []; cardBattlePlay(followers[0], 'basic', null, R); cardBattleEndTurn(); return !!R._cbBlock; }; o.foe1 = go(); o.mark = cardBattleBlockTired(R); _cb.round = 6; o.foeT = cardBattleBlockTired(R); o.foe2 = go(); CARD_BATTLE.foeBlock.on = false; cardBattleReset(); }
            CARD_BATTLE.noBlockTwice = false; return o; })()`);
        same(r.r1, 'true,true,true,', 'at first: its BLOCK, PERFECT BLOCK and its attack ready'); same(r.first + ':' + r.up, 'true:true', 'it blocks'); same(r.round, 5, 'the next round'); same(r.r2, 'false,false,true,BLOCKED LAST ROUND', 'the next round: both dimmed, its attack ready');
        same(r.no, 'false:' + 'QUILLSTONE · BLOCKED LAST ROUND · IT CANNOT BLOCK TWICE IN A ROW', 'its BLOCK refused by name'); same(r.noCard, 'false:1', 'the block card refused, kept'); same(r.other, 'true', 'another of yours'); same(r.hit, true, 'it attacks'); same(r.r3, 'true,true,true,', 'the round after: it can again');
        same(r.tired + ':' + r.fresh, 'true:false', 'a new battle forgets'); same([r.foe1, r.mark, r.foeT, r.foe2].join(), 'true,false,true,false', 'an enemy: up, then not again');
    });
    run(`globalThis.__kit = () => { const r = __deck(3); CARD_BATTLE.dice = true; _cb.round = 5; _cbDiceBegin(); diceBattleRound(5); CARD_BATTLE.accuracy = false; const [f, g, h] = followers; for (const u of [f, g, h, r.a]) { u.health = u.maxHealth = 1000; for (const k of _CB_HARM) u[k] = 0; } return { f, g, h, a: r.a }; };
        globalThis.__face = (u, face, more) => { diceStateOf(u).faces = [Object.assign({ face, until: _cb.round, bonus: false }, more || {})]; return u; };
        globalThis.__kat = (u, x, y) => { const c = cardHex(x, y); _cb.slots.set(u, { x: c[0], y: c[1] }); u.x = c[0]; u.y = c[1]; };
        globalThis.__kline = (u, t, d) => { const q = _cbSq(u); let c = [q[0], q[1]]; for (let i = 0; i < d; i++) { const n = cardHexNb(c[0], c[1]).sort((p, r) => r[0] - p[0] || Math.abs(p[1] - q[1]) - Math.abs(r[1] - q[1]))[0]; c = n; } _cb.slots.set(t, { x: c[0], y: c[1] }); t.x = c[0]; t.y = c[1]; };
        globalThis.__blow = (s, t, n, hit) => { for (const k of _CB_HARM) { t[k] = 0; s[k] = 0; } if (t.health < 700) t.health = 1000;   /* (never less than the biggest blow measured) */ if (s.evolved === 'quillstone') s.health = s.maxHealth;   /* (its HOT TEMPER: measured whole) */ _cb.turn = { who: _cb.foes.indexOf(s) >= 0 ? 'foe' : 'act', f: s, a: s, kind: 'basic', t0: _cbF() }; const h0 = t.health; applyDamage(t, n || 100, s, null, false, false, hit || DMG_HIT_MAIN); return h0 - t.health; };
        globalThis.__kitOff = () => { CARD_BATTLE.dice = false; cardBattleReset(); };`);
    check('THE DICE KITS, the blows (docs/DICE-SPECIES-KITS.md, the owner\'s picks face by face, 2026-12-25; js/dicekits.js): each species\' faces do on a hit what they say, for one of yours and for an enemy', () => {
        const r = J(`(function(){ const o = {}, R = (x, y) => +(x / y).toFixed(2); const { f, g, h, a } = __kit(); __kline(f, a, 3); __kline(f, g, 1); __kat(h, _cbSq(f)[0] - 2, _cbSq(f)[1]); const far = () => __kline(f, a, 3), near = () => __kat(a, ...cardHexNb(..._cbSq(f)).find(c => cardHexKey(...c) !== cardHexKey(..._cbSq(g)) && cardHexKey(...c) !== cardHexKey(..._cbSq(h))));
            const out0 = (__face(f, 'coilx'), __blow(f, a)), in0 = __blow(a, f); const out = (face, m) => (__face(f, face, m), R(__blow(f, a), out0)), inn = (face, m) => (__face(f, face, m), R(__blow(a, f), in0));
            o.brick = [out('loosebrick'), inn('loosebrick')].join();
            __face(f, 'newcourse'); o.course = [0, 0, 0, 0, 0].map(() => R(__blow(a, f), in0)).join(); o.buried = [(__face(f, 'halfburied'), diceKitAccCut(f)), _cbTiles(f)].join();
            __face(f, 'kickleg'); f.health = 1000; const h0 = f.health; o.leg = [Math.round(h0 - (__blow(a, f), f.health)), R(__blow(a, f), in0)].join(); f.health = 1000;
            __face(f, 'thinsout'); o.thin = [__blow(a, f), out('thinsout')].join(); f.health = 1000; o.room = [out('roomdeeper'), (__face(f, 'roomdeeper'), __blow(a, f, 1e5))].join(); f.health = 1000;
            _dkSt(f).now = 'walk'; o.lid = [inn('shutlid'), cardBattleStatusOk(f)].join(); _dkSt(f).now = 'attack'; o.lidAtk = [inn('shutlid'), cardBattleStatusOk(f)].join();
            o.rip = inn('ripples'); __enSet(f, ['fire', 'fire']); o.reroute = inn('reroute'); __enSet(f, []); o.reroute0 = inn('reroute');
            __face(f, 'seenbefore'); __blow(a, f); o.seen = [R(__blow(a, f), in0), (__blow(a, f, 100, DMG_HIT_ALT), R(__blow(a, f, 100), in0))].join();
            __blow(f, a); o.track = out('onetrack'); const b = __ant(player.x + 3, player.y); b.health = b.maxHealth = 1000; _cb.foes.push(b); __kline(f, b, 4); __face(f, 'onetrack'); const b0 = (__face(g, 'coilx'), __blow(g, b)); void b0; o.trackOther = _dkSt(f).track.cur === a && diceKitMult({ face: 'onetrack' }, f, b);
            near(); o.beside = _cbHexDist(a, f); __face(f, 'altitude'); o.high = __blow(a, f); far(); o.highFar = R(__blow(a, f), in0);
            near(); __face(f, 'spinecage'); { const h1 = a.health, d = R(__blow(a, f), in0); o.cage = [d, a.health < h1].join(); } far(); __face(f, 'spinecage'); { const h1 = a.health; o.cageFar = [R(__blow(a, f), in0), a.health === h1].join(); }
            near(); __face(f, 'shutson'); __blow(a, f); o.shut = [diceKitHeld(a), _cbTiles(a), cardBattlePush(a, 1, 0, 1, null, true), _dkSt(a).held].join(); _dkSt(a).held = 0;
            far(); __kline(f, b, 4); { const q = cardHexNb(..._cbSq(a)).find(c => _cbHexDist(a, a) === 0 && cardHexKey(...c) !== cardHexKey(..._cbSq(g))); __kat(b, ...q); __face(f, 'jumpsgap'); const h1 = b.health; __blow(f, a); o.jump = b.health < h1; __face(f, 'coilx'); const h2 = b.health; __blow(f, a); o.jump0 = b.health === h2; }
            _dkSt(f).took[4] = 40; __face(f, 'coilx'); const p0 = __blow(f, a); __face(f, 'dentback'); o.dent = __blow(f, a) > p0; __face(f, 'dentslide'); _cb.pushQ = []; o.slide = [R(__blow(a, f), in0), _cb.pushQ.length, _cb.pushQ[0] && _cb.pushQ[0].t === f].join(); o.slide2 = R(__blow(a, f), in0); _cb.pushQ = [];
            __kline(f, g, 1); f.health = 1000; g.health = 800; __face(f, 'coilx'); __face(g, 'coilx'); __face(h, 'coilx'); __kat(h, ...cardHexNb(..._cbSq(g)).find(c => cardHexKey(...c) !== cardHexKey(..._cbSq(f)) && cardHexKey(...c) !== cardHexKey(..._cbSq(a)))); __face(f, 'roomfortwo'); { const g0 = g.health, f0 = f.health; __blow(a, g); o.two = [g.health === g0, f.health < f0].join(); }
            f.element = 'fire'; __face(f, 'visitor'); diceKitEnergy(f, 'ice'); o.visit = diceKitElement(f, null, a); __face(f, 'ondisplay'); _dkSt(f).hitEl = 'ice'; const T = { element: ELEMENTS.map(e => e.id).find(e => getElementMultiplier('ice', e) > getElementMultiplier('fire', e)) }, U = { element: ELEMENTS.map(e => e.id).find(e => getElementMultiplier('ice', e) < getElementMultiplier('fire', e)) }; o.show = [diceKitElement(f, null, T), diceKitElement(f, null, U)].join(); f.element = 'fire';
            __kitOff(); return o; })()`);
        same(r.brick, '1.4,1.25', 'LOOSE BRICK: 40% more dealt, 25% more taken'); same(r.course, '1,0.85,0.7,0.55,0.55', 'NEW COURSE: 15% a hit, to 45%'); same(r.buried, '0.2,0', 'HALF BURIED: 20 off, no MOVE');
        same(r.leg, '80,1', 'KICKING LEG: the first hit nothing but 8% of its health, the next in full'); same(r.thin, '0,0.75', 'THINS OUT'); same(r.room, '0.5,200', 'ONE ROOM DEEPER: a fifth at most; its own half');
        same(r.lid, '0.6,false', 'SHUT LID, not attacking'); same(r.lidAtk, '1,true', 'attacking: open'); same(r.rip, 0.67, 'RIPPLES ON'); same(r.reroute + ',' + r.reroute0, '0.8,1', 'REROUTES POWER: two energy, none'); same(r.seen, '0.5,1', 'SEEN IT BEFORE: the same kind again half; another kind between, full');
        same(r.track, 1.3, 'ONE TRACK'); same(r.trackOther, null, 'on another: nothing'); same(r.beside, 1, 'beside'); same(r.high + ',' + r.highFar, '0,1', 'GAINS ALTITUDE'); same(r.cage + ' ' + r.cageFar, '0.75,true 1,true', 'SPINE CAGE'); same(r.shut, 'true,0,false,6', 'SHUTS ON IT: held at once, no step of its own, till the end of next round');
        same(r.jump + ',' + r.jump0, 'true,true', 'JUMPS THE GAP'); same(r.dent, true, 'DENT COMES BACK'); same(r.slide, '0.75,1,true', 'DENT AND SLIDE'); same(r.slide2, 1, 'the second hit in full'); same(r.two, 'true,true', 'ROOM FOR TWO'); same(r.visit, 'ice', 'ANOTHER VISITOR'); same(r.show, 'ice,', 'ON DISPLAY: whichever works better (nothing changed: its own)');
    });
    check('THE DICE KITS, moves, orders and costs (2026-12-25): the MOVEMENT faces\' hexes, what a slot and a round\'s end give, and the empty faces, each for its follower alone but PASSES IT ON', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __kit(); __kline(f, g, 1); __kline(f, a, 4); __face(f, 'coilx'); const n0 = _cbTiles(f), set = (u, face, m) => { __face(u, face, m); };
            set(f, 'threeleg'); o.leg = _cbTiles(f) - n0; f.health = 400; o.leg2 = _cbTiles(f) - n0; f.health = 1000; f.slowed = 60; f.slowFactor = 0.2; o.legSlow = _cbTiles(f) - n0; f.slowed = 0;
            set(f, 'coilx'); const E0 = _cbReachable(f), taken = cardHexKey(..._cbSq(g)); set(f, 'pours'); const E1 = _cbReachable(f); o.pours = [E1.order.indexOf(taken) >= 0, E1.ends.indexOf(taken) < 0, E0.order.indexOf(taken) < 0].join();
            set(f, 'landsahead'); const E2 = _cbReachable(f); o.land = [E2.ends.length >= E0.ends.length, E2.ends.every(k => E2.prev.get(k) === E2.G.k0 && E2.at.get(k).hop)].join(); __kline(f, h, 6); set(f, 'docks'); const E3 = _cbReachable(f); o.dock = E3.ends.some(k => { const c = E3.at.get(k); return c.hop && _dkHexes(_cbSq(h), c) === 1; });
            __kline(f, a, 1); __kat(g, _cbSq(f)[0] - 3, _cbSq(f)[1]); set(f, 'groundswell'); _cb.pushQ = []; diceKitWalkEnd(f, { walk: [[0, 0]] }); o.swell = _cb.pushQ.map(q => q.t === a).join(); _cb.pushQ = [];
            set(f, 'draghouse'); f._cbBlock = false; f._cbBlockAt = 0; diceKitWalkEnd(f, { walk: [1, 2] }); o.drag = [f._cbBlock]; diceKitWalkEnd(f, { walk: [1] }); o.drag.push(f._cbBlock); f._cbBlock = false; o.drag = o.drag.join();
            const st = _dkSt(f); set(f, 'standing'); st.was = 'attack'; _cb.playing = true; st.now = 'attack'; o.stand = [diceKitStand(f), cardBattlePush(f, 1, 0, 1), _cb.pushQ.length]; st.now = 'walk'; o.stand.push(diceKitStand(f)); _cb.playing = false; o.stand = o.stand.join();
            set(f, 'bitestep'); _cb.pushQ = []; diceKitActed(f, 'basic', []); __blow(f, a); diceKitSlotEnd(f); o.step = _cb.pushQ.map(q => q.t === f).join(); _cb.pushQ = []; st.held = 9; diceKitActed(f, 'basic', []); __blow(f, a); diceKitSlotEnd(f); o.stepHeld = _cb.pushQ.length; st.held = 0; _cb.pushQ = [];
            set(f, 'clawcarapace'); diceKitActed(f, 'basic', []); diceKitSlotEnd(f); diceKitTick(); o.claw = f._cbBlock; f._cbBlock = false; diceKitActed(f, 'move', []); diceKitSlotEnd(f); diceKitTick(); o.claw2 = f._cbBlock;
            __enSet(f, []); set(f, 'nothingwasted'); diceKitActed(f, 'move', ['ice', 'fire']); diceKitWasted(f); diceKitSlotEnd(f); o.waste = cardBattleEnergyOf(f).join(); __enSet(f, []); diceKitActed(f, 'move', ['ice']); diceKitSlotEnd(f); o.waste0 = cardBattleEnergyOf(f).length;
            f.element = 'fire'; set(f, 'banksfire'); st.hitR = 0; diceKitRoundEnd(); o.bank = cardBattleEnergyOf(f).join(); st.hitR = _cb.round; diceKitRoundEnd(); o.bank0 = cardBattleEnergyOf(f).length; __enSet(f, []);
            f.evolved = 'embercowl'; const U = cardBattleCost(f, 'ult', null); set(f, 'calm'); st.now = 'attack'; diceKitRoundEnd(); const c1 = st.calm; st.now = 'walk'; diceKitRoundEnd(); const c2 = st.calm; st.now = 'block'; diceKitRoundEnd(); o.calm = [c1, c2, st.calm].join(); _cb.round = 6; o.calmCost = U - cardBattleCost(f, 'ult', null); _cb.round = 5; f.evolved = 'quillstone';
            set(f, 'carvedin'); const C = (u, id) => cardBattleCost(u, 'chance', id); o.carve = [C(f, 'res_warp_field'), C(g, 'res_warp_field') - tacticCostFor('res_warp_field', _cbRole(g))].join(); set(f, 'closedearly'); o.closed = [C(f, 'bastion'), C(f, 'corrode')].join();
            __kat(g, ...cardHexNb(..._cbSq(f)).find(c => cardHexKey(...c) !== cardHexKey(..._cbSq(a)))); set(f, 'passeson'); const m = 'corrode'; o.pass = [C(f, m), C(g, m), C(h, m)]; _cb.en.hand = ['fire', 'fire', 'fire']; const P = _cbEnPay(g, 'chance', m); o.pass.push(P.length, C(g, m), C(f, m)); _cbEnRefund(g, P); o.pass.push(C(g, m)); o.pass = o.pass.join();
            f.health = 500; _cb.round = 5; diceStateOf(f).faces = []; diceKitRolled(f, 'regrow'); o.grow = f.health; __kitOff(); return o; })()`);
        same([r.leg, r.leg2, r.legSlow].join(), '1,2,1', 'THREE-LEG RUN: 1, 2 under half health, no slow'); same(r.pours, 'true,true,true', 'POURS THROUGH: over, never stopping on one'); same(r.land, 'true,true', 'LANDS AHEAD: every end one arrival'); same(r.dock, true, 'DOCKS ON'); same(r.swell, 'true', 'GROUND SWELL'); same(r.drag, 'false,true', 'DRAGS THE HOUSE: 1 hex, not 2');
        same(r.stand, 'true,true,0,false', 'STANDING ORDER: the same kind again, no push; another kind, not'); same(r.step, 'true', 'BITE, STEP BACK'); same(r.stepHeld, 0, 'held by SHUTS ON IT: no step'); same(r.claw + ',' + r.claw2, 'true,false', 'CLAW AND CARAPACE: its basic, not its Secondary'); same(r.waste + ',' + r.waste0, 'ice,fire,0', 'NOTHING WASTED');
        same(r.bank + ',' + r.bank0, 'fire,1', 'BANKS THE FIRE\'s second'); same(r.calm, '0,0,6', 'CALM FIRST: not after an attack nor a MOVE'); same(r.calmCost, 2, 'its Ultimate 2 less'); same(r.carve, '2,0', 'CARVED IN: 1 less, for it alone'); same(r.closed, '0,2', 'CLOSED EARLY'); same(r.pass, '1,1,2,1,2,1,1', 'PASSES IT ON: on it and on one ally beside it, each once, given back when taken back'); same(r.grow, 600, 'GROWS IT BACK');
    });
    check('A ROLL LASTS UNTIL THE NEXT ONE (the owner, 2026-12-25: "whenever you roll the dice, the effect lasts for until you roll the dice again"): round 3\'s faces hold through round 4 and go as round 5 rolls; a first-hit face is spent once a roll', () => {
        const r = J(`(function(){ const o = {}, fo = diceFacesOf; const { f, g, a } = __kit(); const L = u => diceLiveFaces(u).map(x => x.face + (x.temper || '')).join('+'); __kline(f, a, 3); const ev = [f.evolved, g.evolved]; f.evolved = 'seeper'; g.evolved = 'igloo'; diceFacesOf = u => u === f ? ['kickleg'] : u === g ? ['halfburied'] : ['coil']; diceBattleRound(3); diceRollAll([f, g]); o.r3 = L(f) + ' ' + L(g);
            const n = __blow(a, f), m = __blow(a, f); const land = x => x > 0 && Math.abs(x - 80) > 0.5; o.once = [Math.abs(n - 80) < 0.5, land(m)].join(); diceBattleRound(4); o.r4 = L(f) + ' ' + L(g); o.still = land(__blow(a, f)); diceFacesOf = () => ['coil']; diceBattleRound(5); diceRollAll([f, g]); o.r5 = L(f) + ' ' + L(g); diceFacesOf = fo; [f.evolved, g.evolved] = ev; __kitOff(); return o; })()`);
        same(r.r3, 'kickleg halfburied', 'the same colour, each its own'); same(r.r4, r.r3, 'round 4: the same'); same(r.r5, 'coil coil', 'round 5: only the new'); same(r.once + ',' + r.still, 'true,true,true', 'the first hit slips, the next lands, and in round 4 too');
    });
    check('DICE LEVELS in a battle (the owner\'s approved list, 2026-12-25): a face as strong as its follower\'s level of it, on both sides; the small bonuses of the faces with no number; the arena\'s robots by stage', () => {
        const r = J(`(function(){ const o = {}, R = (x, y) => +(x / y).toFixed(2); const { f, g, h, a } = __kit(); __kline(f, a, 3); __kline(f, g, 1); __kat(h, _cbSq(f)[0] - 2, _cbSq(f)[1]); const near = () => __kat(a, ...cardHexNb(..._cbSq(f)).find(c => cardHexKey(...c) !== cardHexKey(..._cbSq(g)) && cardHexKey(...c) !== cardHexKey(..._cbSq(h)))), far = () => __kline(f, a, 3);
            const F = (u, face, lv, m) => { u.diceLv = {}; u.diceLv[face] = lv; __face(u, face, Object.assign({ lv: diceLevelOf(u, face) }, m)); }, base = (__face(f, 'coilx'), __blow(f, a)), inb = __blow(a, f), out = (face, lv) => (F(f, face, lv), R(__blow(f, a), base)), inn = (face, lv) => (F(f, face, lv), R(__blow(a, f), inb));
            o.brick = [0, 1, 2, 3].map(l => out('loosebrick', l)).join(); o.dbl = [0, 3].map(l => out('double', l)).join(); o.thin = out('thinsout', 3); o.room = out('roomdeeper', 3); o.bite = [out('bitestep', 0), out('bitestep', 3)].join(); f.role = 'brawler'; o.coil = [0, 3].map(l => out('coil', l)).join(); f.role = 'sniper'; o.coilM = (() => { __face(f, 'coilx'); const b = __blow(f, a); return [0, 3].map(l => (F(f, 'coil', l), R(__blow(f, a), b))).join(); })(); f.role = 'brawler';
            _dkSt(f).now = 'walk'; o.lid = inn('shutlid', 3); o.high = [inn('altitude', 0), inn('altitude', 3)].join(); __enSet(f, ['fire', 'fire', 'fire', 'fire', 'fire']); o.route = inn('reroute', 3); __enSet(f, []); f._cbBlock = false; const st = _dkSt(f); st.movedR = _cb.round; o.pours = inn('pours', 3); o.acc = (F(f, 'halfburied', 3), diceKitAccCut(f));
            F(f, 'kickleg', 3); { f.health = 1000; __blow(a, f); o.leg = 1000 - f.health; } near(); o.cage = inn('spinecage', 3); far(); { F(f, 'nothingwasted', 3); __enSet(f, []); diceKitActed(f, 'basic', ['fire']); diceKitWasted(f); diceKitSlotEnd(f); __face(f, 'coilx'); o.waste = [R(__blow(f, a), base), R(__blow(f, a), base)].join(); __enSet(f, []); }
            near(); F(f, 'shutson', 3); __blow(a, f); far(); __face(f, 'coilx'); __face(a, 'coilx'); o.held = R(__blow(f, a), base); _dkSt(a).held = 0; { st.calm = _cb.round; st.calmUp = 0.15; __blow(f, a); const h0 = a.health; _cb.turn = { who: 'act', f, kind: 'ult', t0: 0 }; for (const k of _CB_HARM) a[k] = 0; a.health = 1000; applyDamage(a, 100, f, null, false, false, DMG_HIT_MAIN); o.calm = R(1000 - a.health, base); st.calm = 0; }
            f.element = 'fire'; F(f, 'visitor', 3); diceKitEnergy(f, 'ice'); diceKitElement(f, null, a); o.borrow = diceKitBonus(f, a); diceKitEnergy(f, 'fire'); diceKitElement(f, null, a); o.own = diceKitBonus(f, a); st.borrow = 0;
            f.health = 500; F(f, 'threeleg', 3); diceKitWalkEnd(f, { walk: [1, 2] }); o.run = f.health; f.health = 500; F(f, 'draghouse', 3); f._cbBlock = false; f._cbBlockAt = 0; diceKitWalkEnd(f, { walk: [1] }); o.drag = f.health; f._cbBlock = false; f.health = 500; diceKitRolled(f, 'regrow', 3); o.grow = f.health;
            __kline(f, a, 1); F(f, 'groundswell', 3); a.health = 1000; for (const k of _CB_HARM) a[k] = 0; diceKitWalkEnd(f, { walk: [1] }); o.swell = a.health < 1000; _cb.pushQ = []; far(); F(f, 'docks', 3); __kline(f, g, 1); diceKitWalkEnd(f, { walk: [1] }); o.dock = [diceKitGuard(f), diceKitGuard(g), diceKitGuard(h)].join();
            f.health = 500; F(f, 'carvedin', 3); _cb.en.hand = ['fire', 'fire', 'fire', 'fire']; const P = _cbEnPay(f, 'chance', 'res_warp_field'); _cbEnRefund(f, P); diceKitPlan(); const h0 = f.health; _cbEnPay(f, 'chance', 'res_warp_field'); diceKitPlan(); o.carve = [h0, f.health].join();
                        o.rob = [1, 2, 3, 4].map(s => { diceRobotLevels(a, s); return diceLevelCount(a); }).join(); for (const u of [f, g, h, a]) delete u.diceLv; __kitOff(); return o; })()`);
        same(r.brick, '1.4,1.5,1.6,1.7', 'LOOSE BRICK'); same(r.dbl, '2,2.45', 'DOUBLE'); same(r.thin + ',' + r.room, '0.9,0.8', 'THINS OUT, ONE ROOM DEEPER: their own hits'); same(r.bite, '1,1.15', 'BITE, STEP BACK'); same(r.coil + ' ' + r.coilM, '1.5,1.8 1.25,1.4', 'COIL by class');
        same(r.lid, 0.45, 'SHUT LID'); same(r.high, '1,0.85', 'GAINS ALTITUDE from afar'); same(r.route, 0.55, 'REROUTES POWER'); same(r.pours, 0.85, 'POURS THROUGH, moved'); same(r.acc, 0.35, 'HALF BURIED'); same(r.leg, 20, 'KICKING LEG'); same(r.cage, 0.6, 'SPINE CAGE'); same(r.waste, '1.15,1', 'NOTHING WASTED: the next attack only'); same(r.held, 1.15, 'SHUTS ON IT: the caught one'); same(r.calm, 1.15, 'CALM FIRST');
        same(r.borrow + ',' + r.own, '1.15,1', 'ANOTHER VISITOR: borrowed only'); same([r.run, r.drag, r.grow].join(), '560,590,700', 'heals'); same(r.swell, true, 'GROUND SWELL hurts'); same(r.dock, '0.85,0.85,1', 'DOCKS ON: the two'); same(r.carve, '500,600', 'CARVED IN: not when taken back'); same(r.rob, '0,2,4,6', 'the robots');
    });
    check('ENERGY FROM THE DECK (the owner, 2026-12-25: "put the energy back into the deck. But your followers draw it out systematically"; "Pulls any energy", "Gone for the battle", "Separate"): each follower in squad order pulls one of its own element, else any; a full bank pulls none; spent, SHUFFLE does not bring it back; empty, it gives none and says so; the robot by the same rule; none in a scripted lesson', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1], h = followers[2]; [f, g, h].forEach((u, i) => u.element = ['fire', 'ice', 'core'][i]); const E = _cb.en; E.order = [f, g, h]; E.at = 0; CARD_BATTLE.supply = true; _cbSupplySet(_cb, ['ice', 'ice', 'fire', 'none', 'none', 'fire']); o.n0 = cardBattleSupply(); E.hand = [];
            o.next = cardBattleEnergyNext(2).join(); o.kept = cardBattleSupply(); const G = _cbBankGain(_cb, 3, 3); o.els = G.els.slice(0, 2).join() + ':' + (G.els.length === 3); o.left = cardBattleSupply(); const F2 = _cbBankGain(_cb, 2, 3); o.full = [F2.got, F2.lost, cardBattleSupply()].join(); E.used = E.hand.splice(0); _cb.tc.pool = []; _cbShuffleBack(); o.shuf = cardBattleSupply();
            const Z = _cbBankGain(_cb, 5, 9); o.dry = [Z.got, Z.dry, cardBattleSupply(), cardBattleEnergyNext(1).length].join(); E.hand = []; _cb.inst.level = 2; _cbBankEnd(); o.say = _cb.log.some(l => /OUT OF ENERGY/.test(l.text)); o.bank = cardBattleBank().left; g.health = 0; g.dead = true; _cbSupplySet(_cb, ['ice', 'core']); E.at = 1; o.down = _cbElNext(E); g.dead = false; g.health = 10;
            _cbSupplySet(_cb, null); o.none = [cardBattleSupply(), _cbElNext(E) !== null].join(); cardBattleReset(); CARD_BATTLE.supply = true; const { rob } = __rob('carrier_ice'); CARD_BATTLE.supply = true; circuitCardsBegin(); o.rob = [_cb.rob.en.supply.length + _cb.rob.en.hand.length, _cb.rob.en.hand.length].join(); CARD_BATTLE.supply = false; cardBattleReset(); return o; })()`);
        same(r.n0 + ',' + r.kept, '6,6', 'the hint takes none'); same(r.next, 'fire,ice', 'slots 1 and 2, their own'); same(r.els, 'fire,ice:true', 'slot 3 (CORE, none in the deck): any'); same(r.left, 3, 'three out'); same(r.full, '0,2,3', 'a full bank: they stay in the deck'); same(r.shuf, 3, 'SHUFFLE: spent is gone'); same(r.dry, '3,2,0,0', 'what is left, then none');
        same(r.say, true, 'said'); same(r.bank, 0, 'the bank says how many are left'); same(r.down, 'core', 'one knocked out is passed over'); same(r.none, ',true', 'no supply: without end'); same(r.rob, '10,1', 'the ICE CARRIER\'s ten, one in its bank');
    });
    check('FULL TANK (the owner, 2026-12-25: more damage taken, "I like that idea", "While it holds energy"): any follower wears it; the battle starts with 2 of its element on it; every blow on it does 10% more for each energy on it, seen on its plate; with none on it, nothing', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __kit(); CARD_BATTLE.dice = false; __kline(f, a, 1); const n0 = __blow(a, f), rate = () => +(__blow(a, f) / n0).toFixed(2), tag = u => (cardBattleCharged(u).map(x => x.tag).find(t => t.indexOf('HURT') === 0) || ''); f.cards = ['full_tank', null]; o.fits = ['brawler', 'sniper', 'camper'].every(role => !equipFit(Object.assign({}, f, { role }), equipCard('full_tank')));
            __enSet(f, []); __enSet(g, []); o.none = rate() + tag(f); _cbEquipBegin(); o.en = cardBattleEnergyOf(f).join() + '|' + cardBattleEnergyOf(g).length; o.el = f.element; o.two = rate() + tag(f) + tag(g); __enSet(f, ['fire', 'ice', 'fire', 'fire', 'fire']); o.five = rate() + tag(f); f.cards = [null, null]; o.off = rate(); __enSet(f, []); __kitOff(); return o; })()`);
        same(r.fits, true, 'any class'); same(r.en, r.el + ',' + r.el + '|0', 'two of its own on it, none on another'); same(r.none, '1', 'empty: nothing'); same(r.two, '1.2HURT +20%', 'two: 20%, on its plate alone'); same(r.five, '1.5HURT +50%', 'five: 50%'); same(r.off, 1, 'not worn');
    });
    check('THE ULTIMATES HALVED (the owner, 2026-12-25: "as long as the ultimates don\'t do too much damage, I think it\'d be fine if you lowered the threshold"): every form\'s costs 4 to 6 (3 to 5 and then 1 more, "Increase ult cost": FULL TANK\'s 2 and the bank\'s 1 pay none in round 1), never under 3 by its discounts; METEOR RAIN in a battle does on average no more than 6 of the Ember Hood\'s basic hits to one enemy (its real-time rocks did 60 and more)', () => {
        const r = J(`(function(){ const o = {}; o.costs = [...new Set(Object.values(ENERGY_COSTS).map(c => c[1]))].sort().join(); const { f } = __kit(); f.evolved = 'maw'; o.first = equipCard('full_tank').tactic.n + ENERGY_BANK.open; o.plain = cardBattleCost(f, 'ult', null); __face(f, 'calm'); _dkSt(f).calm = _cb.round; o.calm = cardBattleCost(f, 'ult', null); _dkSt(f).calm = 0; f.cards = ['showstopper', null]; o.shown = [cardBattleCost(f, 'ult', null), unitBattleCost(f, 'ult'), _erCost(f, 'ult')].join(); f.cards = [null, null]; __kitOff();
            let n = 0, sum = 0; for (let i = 0; i < 12; i++) { const B = __shaped('embercowl', [[1, 0]]); const h = B.foes[0].health; __card(B.f, 'basic', null, B.foes[0], B.foes); const basic = h - B.foes[0].health; const A = __shaped('embercowl', [[1, 0], [2, 0], [1, 2]]); A.f.ultimateCharge = 100; const h0 = A.foes.map(a => a.health), s = _cb.slots.get(A.foes[0]); __card(A.f, 'ult', null, { x: s.x, y: s.y, tile: true }, A.foes); A.foes.forEach((a, j) => { n++; sum += (h0[j] - a.health) / basic; }); } o.rain = sum / n; cardBattleReset(); return o; })()`);
        same(r.costs, '4,5,6', 'the prices'); same(r.plain + ',' + r.calm, '4,3', 'FROST MAW 4, after a calm round 3'); same(r.shown, '3,3,3', 'with SHOWSTOPPER: paid, and the same on its INFO and in the evolve room'); ok(Math.min(...r.costs.split(',').map(Number)) > r.first, 'an Ultimate paid in round 1 by FULL TANK and the bank: ' + r.first); ok(r.rain > 0.5 && r.rain < 6, 'METEOR RAIN: ' + r.rain + ' basic hits an enemy');
    });
    check('THE DICE KITS, a soak: battles against every robot, your followers changing form each battle, everyone with a species\' face every round, by turns, orders picked at random: every one of the 36 species\' faces comes up on both sides, nothing throws, no turn hangs, no health or place is lost', () => {
        const r = J(`(function(){ let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, R0 = Math.random; Math.random = rnd; const o = { bad: [], rounds: 0, you: {}, foe: {} }, forms = Object.keys(DICE_FORM_FAMILY).filter(id => EVOLUTIONS[id] && !EVOLUTIONS[id].legacy && !EVOLUTIONS[id].aside), ps = ['defensive', 'balanced', 'aggressive', 'tank']; let fi = 0;
            try { const cyc = {}, own = u => { const F = diceCoreOf(u).family, S = DICE_SURVIVAL[F], L = Object.values(S.flavor).flat().concat(S.empty, DICE_FAMILIES[F].signature), k = F + (followers.indexOf(u) >= 0 ? 'Y' : 'T'); cyc[k] = (cyc[k] || 0) + 1; return L[cyc[k] % L.length]; }; for (let b = 0; b < 12; b++) { const def = CIRCUIT.robots[b % 8]; __rob(def.id); CARD_BATTLE.noBlockTwice = true; CARD_BATTLE.foeBlock.on = true; CARD_BATTLE.dice = true; _cb.round = 2; _cbDiceBegin();
                for (const u of followers.concat(_cb.foes.filter(x => x.circuitRobot))) { u.health = u.maxHealth = 400; u.playStyle = b % 2 ? 'balanced' : ps[Math.floor(rnd() * 4)]; if (followers.indexOf(u) >= 0) { const d = EVOLUTIONS[forms[fi++ % forms.length]]; u.evolved = d.id; u.element = d.element; u.role = d.role; } } _cb.inst.level = 4; _cb.rob.inst.level = 4;
                for (let n = 0; n < 4 && cardBattleActive() && _cb.foes.some(_cbFoeOk) && _cbSquad().length; n++) { diceBattleRound(_cb.round); const A = _cbSquad(), B = _cb.foes.filter(_cbFoeOk); for (const u of A.concat(B)) diceStateOf(u).faces = []; for (const u of A.concat(B)) { const f = own(u); diceStateOf(u).faces.push({ face: f, until: _cb.round, bonus: false }); diceKitRolled(u, f); (A.indexOf(u) >= 0 ? o.you : o.foe)[f] = 1; }
                    _cb.en.hand = ['fire', 'ice', 'core', 'flux'].slice(0, 4); for (const f of _cbSquad()) { const L = cardBattleCards(f).filter(c => c.ready && !c.hand), c = L[Math.floor(rnd() * L.length)], foes = _cb.foes.filter(_cbFoeOk); if (!c) continue; let t = foes[Math.floor(rnd() * foes.length)]; if (c.kind === 'walk') { const R = _cbReachable(f); if (!R || !R.ends.length) continue; const q = R.at.get(R.ends[Math.floor(rnd() * R.ends.length)]); t = { tile: true, x: q[0], y: q[1] }; } cardBattlePlay(f, c.kind, c.id || null, c.kind === 'block' ? null : t); }
                    const rd = _cb.round;   /* (read before END TURN: with nobody left to order the round can be over as it returns) */ if (!_cb.orders.length && !cardBattleEndTurn()) cardBattlePlay(_cbSquad()[0], 'basic', null, _cb.foes.filter(_cbFoeOk)[0]); if (!_cb.playing && _cb.round === rd) cardBattleEndTurn(); __playOut(); __toPick(); o.rounds++;
                    if (cardBattleActive() && _cb.foes.some(_cbFoeOk) && _cbSquad().length && _cb.round === rd) { o.bad.push(def.id + ' round ' + rd + ' hung: ' + JSON.stringify(_cb.turn && { who: _cb.turn.who, kind: _cb.turn.kind })); break; }
                    for (const u of _cbSquad().concat(_cb.foes.filter(_cbFoeOk))) if (!Number.isFinite(u.health) || !Number.isFinite(_cbSq(u)[0])) o.bad.push(u.evolved + ' ' + u.health); const at = _cbSquad().concat(_cb.foes.filter(_cbFoeOk)).filter(u => !u.untargetable).map(u => cardHexKey(..._cbSq(u))); if (new Set(at).size !== at.length) o.bad.push(def.id + ' two on one hex, round ' + rd); }
                __kitOff(); } } catch (e) { o.bad.push(String(e.stack).slice(0, 700)); } finally { Math.random = R0; CARD_BATTLE.noBlockTwice = false; CARD_BATTLE.foeBlock.on = false; }
            const all = Object.values(DICE_SURVIVAL).flatMap(S => Object.values(S.flavor).flat().concat(S.empty)).concat(Object.values(DICE_FAMILIES).map(F => F.signature)); o.n = all.length; o.never = all.filter(f => !o.you[f]); o.neverFoe = all.filter(f => !o.foe[f]); return o; })()`);
        same(r.bad.join(' | '), '', 'faults'); same(r.n, 36, 'the faces'); same(r.never.join(), '', 'never rolled by yours'); ok(r.rounds > 35, 'rounds: ' + r.rounds); ok(r.neverFoe.length < 8, 'never by theirs: ' + r.neverFoe);
    });
    check('NO DICE BEFORE ROUND 3 (the owner, 2026-12-25: "no dice rolls until [...] the beginning of the third turn"): rounds 1 and 2 nobody rolls, you or the robot, no die says ROLL and a tap rolls nothing; round 3 everyone at once, both sides; TEMPER with no face yet gives POWER', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3); CARD_BATTLE.dice = true; _cb.round = 1; _cbDiceBegin(); const n = () => [followers.filter(x => diceLiveFaces(x).length).length, _cb.foes.filter(x => diceLiveFaces(x).length).length].join('+');
            _cbDiceRound(); o.r1 = n(); o.ready = followers.map(cardBattleOpenRollReady).join(); o.tap = String(cardBattleOpenRoll(f)); _cb.round = 2; _cbDiceRound(); o.r2 = n(); { const t = diceTemperApply(f); o.temper = !!(t && t.gained) + ':' + diceDamageMult(f, a); diceStateOf(f).faces = []; }
            _cb.round = 3; _cbDiceRound(); o.r3 = n() === followers.length + '+' + _cb.foes.length; CARD_BATTLE.dice = false; cardBattleReset(); return o; })()`);
        same([r.r1, r.r2, r.r3].join(), '0+0,0+0,true', 'who rolled, yours and theirs, by round'); same(r.ready + '|' + r.tap, 'false,false,false|null', 'no roll of yours to give'); same(r.temper, 'true:1.25', 'TEMPER before the first roll');
    });
    check('THE DICE IN A BATTLE (the owner, 2026-12-25): a face\'s energy goes onto the one that rolled it, whatever the bank holds; round 1\'s one roll a side (off since the same day, its switch on here), yours on the follower you pick, once; round 3 all roll, two of the same colour each its own (no links, the owner, 2026-12-26); a roll shows until the next one; a robot\'s dice energy goes on its form', () => {
        const r = J(`(function(){ const o = {}, fo = diceFacesOf; DICE_BATTLE.openRoll = true;   /* (round 1's roll, kept behind its switch) */ const { f, a } = __deck(3), g = followers[1], h = followers[2]; CARD_BATTLE.dice = true; _cb.round = 1; _cbDiceBegin(); for (const u of followers) __enSet(u, []);
            const force = (u, face) => { diceFacesOf = x => x === u ? [face] : fo(x); }, all = m => { diceFacesOf = x => m.has(x) ? [m.get(x)] : ['coil']; };
            _cbDiceRound(); o.foe = _cb.foes.filter(x => diceLiveFaces(x).length).length; o.mine0 = followers.filter(x => diceLiveFaces(x).length).length; o.ready = [f, g, h].map(cardBattleOpenRollReady).join();
            _cb.en.hand = ['fire']; force(g, 'banksfire'); o.roll = cardBattleOpenRoll(g); o.on = cardBattleEnergyOf(g).join() === g.element && _cb.en.hand.join() === 'fire'; o.again = [cardBattleOpenRoll(f), [f, g, h].map(cardBattleOpenRollReady).join()].join('|');
            _cb.round = 2; _cbDiceRound(); o.r2 = followers.concat(_cb.foes).filter(x => diceLiveFaces(x).length).length; _cb.round = 3; all(new Map([[f, 'double'], [g, 'coil'], [h, 'double']])); { const n0 = cardBattleLog().length; _cbDiceRound(); o.own = followers.map(x => diceLiveFaces(x).map(y => y.face).join('+')).join() + '|' + cardBattleStateMarks().filter(m => m.kind === 'link').length + '|' + cardBattleLog().slice(n0).filter(x => / LINK/.test(x)).length; } o.r3 = followers.every(x => diceLiveFaces(x).length); diceFacesOf = fo;
            cardBattleReset(); DICE_BATTLE.openRoll = false;
            { const { R, rob } = __rob('carrier_fire'); CARD_BATTLE.dice = true; _cbDiceBegin();
              force(R, 'banksfire'); const n0 = circuitEnergyOf(R).length; diceRoll(R, false); o.robEn = circuitEnergyOf(R).length - n0; diceFacesOf = fo; CARD_BATTLE.dice = false; cardBattleReset(); }
            return o; })()`);
        same(r.foe + ':' + r.mine0, '1:0', 'round 1: one of theirs rolls, none of yours by itself'); same(r.ready, 'true,true,true', 'any of yours can take the roll'); same(r.roll, 'banksfire', 'rolled'); same(r.on, true, 'BANKS THE FIRE: +1 of its own element on it, the bank (full at its cap of 1) untouched'); same(r.again, '|false,false,false', 'one roll only');
        same(r.r2, 2, 'round 2: each side\'s first roll still showing (the owner: "the effect lasts for until you roll the dice again")'); same(r.r3, true, 'round 3: all of yours'); same(r.own, 'double,coil,double|0|0', 'two DOUBLEs: each its own, no line, no word of a link');
        same(r.robEn, 1, 'its BANKS THE FIRE onto its form');
    });
    check('PULLING AND PAYING FROM THE BANK, as from the energy cards of the hand before: an orb let go on one of yours goes onto it (cardBattleAttach); a cost is paid from the bank first (HAND FIRST, THEN THE RIGHT EDGE), the plan naming it; RESET gives this turn\'s attached energy back to the bank; a TEAM card is paid from the bank; no energy is dulled; CAPACITOR\'s energy comes into the bank', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __deck(3), g = followers[1]; for (const u of followers) __nextTo(u, a); __enSet(f, []); __enSet(g, []); _cb.en.hand = ['fire', 'ice'];
            o.attach = [cardBattleAttach('fire', f), _cb.en.hand.join(), cardBattleEnergyOf(f).join()].join('|');
            o.plan = JSON.stringify(cardBattlePayPlan(g, 'basic', null)); o.basic = [cardBattlePlay(g, 'basic', null, a), _cb.en.hand.length].join();
            o.reset = [cardBattleResetUnit(f), _cb.en.hand.join(), cardBattleEnergyOf(f).length].join('|');
            o.dull = cardBattleDull('energy', 'fire') + ':' + _cb.en.hand.length;
            _cb.tc.hand = ['power_share']; _cb.en.hand = ['ice', 'water']; o.team = [cardBattleTeam('power_share'), _cb.en.hand.length].join();
            return o; })()`);
        same(r.attach, 'true|ice|fire', 'the fire orb onto the Brawler: out of the bank, on it');
        same(r.plan, '{"n":1,"hand":[0],"on":[]}', 'the Mage\'s basic hit: paid from the bank'); same(r.basic, 'true,0', 'paid');
        same(r.reset, 'true|fire|0', 'RESET: the fire attached this turn back to the bank');
        same(r.dull, 'false:1', 'no energy dulled');
        same(r.team, 'true,0', 'POWER SHARE paid from the bank (2)');
    });
    check('THE DECK HELPER REMOVED (the owner, 2026-12-20: "I\'m sorry I had you make this whole little deck bot thing [...]"; "Remove it"): the drone, SEARCH ENERGY and REFRESH HAND gone from the battle\'s code, the fan, the page and the robots\' side; the DISCARD chips stay', () => {
        const r = J(`[typeof cardBattleHelper, typeof cardBattleHelperToggle, typeof _cbHelp, typeof _cbHandStuck, typeof _cbPileDrawSure, typeof _cbHandAllUsed, typeof _cbHelpRoundEnd, typeof cardFanBot, typeof _cfBot, 'help' in _cbTcFresh(), typeof cardBattleDull, typeof cardBattleUndull].join()`);
        same(r, 'undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,false,function,function', 'gone; the discard kept');
        const fan = rd('js/cardfan.js'), css = rd('game.html'), cc = rd('js/circuitcards.js'), cb = rd('js/cardbattle.js');
        ok(!/cbBot|cbb-|DECK BOT|SEARCH<br>ENERGY|REFRESH<br>HAND|cf-dullpulse/.test(fan + css), 'no drone in the fan or the page');
        ok(!/R\.refresh|refreshN|REFRESHES ITS HAND/.test(cc), 'no refresh on the robots\' side');
        ok(!/SEARCH ENERGY ·|REFRESH HAND ·|DECK BOT ·/.test(cb), 'nothing of it said by the battle');
    });
    check('THE BANK AND THE LINK ON SCREEN (js/cardfan.js _cfBank, _cfLink; game.html #cbBank): a round meter made from the battle\'s bank (cardBattleBank), its orbs of the elements\' colours orbiting by CSS, n/CAP in its middle, ENERGY under it; an orb is lifted as an energy card was (_cbDragStart takes .cbk-orb); the link from the Instinct strip (.cb-inst) to the bank: a line of light, the orbs flying by CSS, the bank pulsing, +n ENERGY floating; made again only when its key changes; no canvas shadow; the fan shows no energy card', () => {
        const fan = rd('js/cardfan.js'), css = rd('game.html'), cb = rd('js/cardbattle.js');
        ok(/function _cfBank\(E\)/.test(fan) && /_cfBank\(E\);/.test(fan) && /cardBattleBank\(\)/.test(fan) && /if \(key === _cf\.bankKey\) return;/.test(fan), 'made from the bank, keyed');
        ok(/class="cbk-orb/.test(fan) && /data-kind="energy"/.test(fan) && /closest\("\.cb-card, \.cbk-orb"\)/.test(cb), 'its orbs lifted as energy');
        ok(/function _cfLink\(L\)/.test(fan) && /querySelector\("\.cb-inst"\)/.test(fan) && /cbk-beam/.test(fan) && /cbk-fly/.test(fan) && /cbk-float/.test(fan) && /cbk-pulse/.test(fan), 'the link: from the strip, a beam, the flying orbs, the float, the pulse');
        ok(/#cbScreen #cbBank \{/.test(css) && /@keyframes cbkSpin/.test(css) && /@keyframes cbkFlyX/.test(css) && /@keyframes cbkBeam/.test(css) && !/#cbBank[^\n]*shadowBlur/.test(css), 'by CSS');
        ok(/if \(enr && \(!_cfOneHand\(\) \|\| \(its && \(!uniOn \|\| /.test(fan), 'no energy card in the fan while there is a bank (one hand: tests/onehand.js)');
        ok(/function _cfBankDock\(\)/.test(fan) && /function _cfInstGauge\(I\)/.test(fan) && /class="cbk-inst"/.test(fan) && /class="cbk-slot"/.test(fan) && /body:not\(\.noglass\) #cbScreen #cbBank \.cbk-tube \{/.test(css) && /body:not\(\.noglass\) #cbScreen \.cb-inst \{ display: none; \}/.test(css), 'THE ENERGY CONDUIT (2026-12-21): docked on the shelf, its Instinct gauge, its empty slots, its tube in the glass look only, the strip under the banner away there');
    });
    group('THE PROS/CONS SET (the owner, 2026-12-22: vetted 19 kept, 5 cut, then "Just write them"; docs/PROS-CONS-CARDS.md)');
    check('THE NINETEEN, IN THE PLAYER POOLS ONLY: types, listed costs and rarity by cost; FIELD RIG and SIGHTLINE class cards free for their class and 1 for another, neither in TACTIC_START or a starter deck; none in a robot deck but HAIR TRIGGER, LATE BLOOM and PACE TRADE; every one has a face model and an icon (borrowed, provisional)', () => {
        const r = J(`(function(){ const o = {}, ids = __PROSCONS;
            o.n = ids.length; o.all = ids.every(id => !!CARD_CHANCE[id]);
            o.types = ids.map(id => tacticType(id)).join();
            o.costs = ids.map(id => tacticCost(id)).join();
            o.rarity = ids.map(id => tacticRarity(id)).join();
            o.classCards = ids.filter(id => tacticClassCard(id)).join();
            o.classCosts = [tacticCostFor('field_rig', 'camper'), tacticCostFor('field_rig', 'brawler'), tacticCostFor('sightline', 'sniper'), tacticCostFor('sightline', 'camper')].join();
            o.start = ids.some(id => id in TACTIC_START);
            o.starters = starterIds().some(s => ids.some(id => ('tactic:' + id) in starterCards(s)));
            const decks = JSON.stringify(CIRCUIT_DECKS); o.robots = ids.filter(id => decks.indexOf('"' + id + '"') >= 0).sort().join();
            o.faces = ids.every(id => { const m = tacticFaceModel(id); return m && m.name === CARD_CHANCE[id].name; });
            o.faceLen = Math.max.apply(null, ids.map(id => cardFacePlain(tacticFaceModel(id).fx).length));   // (the face's effect box holds three lines: docs/CARD-READABILITY.md §4; the pros/cons words are kept inside it, pro and con both)
            o.icons = ids.every(id => cardIconHas(id));
            o.resCosts = ['res_crosscurrent', 'res_thin_air', 'res_open_circuit'].map(id => tacticCostFor(id, 'sniper') + '/' + tacticCostFor(id, 'brawler')).join();
            return o; })()`);
        same(r.n + ':' + r.all, '19:true', 'nineteen cards, all defined');
        same(r.types, 'team,team,team,modify,modify,modify,modify,modify,modify,action,action,modify,modify,modify,modify,modify,resonance,resonance,resonance', 'three TEAM, twelve MODIFY (the markers among them), two ACTION, three RESONANCE');
        same(r.costs, '0,1,2,1,0,1,1,1,1,1,0,0,0,1,0,1,2,2,2', 'the listed costs');
        same(r.rarity, 'unrefined,unrefined,refined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,unrefined,refined,refined,refined', 'rarity by cost');
        same(r.classCards, 'field_rig,sightline', 'the two class cards'); same(r.classCosts, '0,1,0,1', 'free for their class, 1 for another');
        same(r.start + ':' + r.starters + ':' + r.robots, 'false:false:hair_trigger,late_bloom,pace_trade', 'not in starter stock, no starter deck; the robots have three of them (the owner, 2027-01-01: "Let the robots use them")');
        same(r.faces + ':' + r.icons, 'true:true', 'a face and an icon each');
        ok(r.faceLen <= 80, 'every face\'s words fit the three-line effect box (longest ' + r.faceLen + ' chars)');
        same(r.resCosts, '2/3,2/3,2/3', 'RESONANCE: a Mage 2, any other class 3');
    });
    check('OVERDRAFT: +1 bank energy (2 till 2027-01-02) over the cap now, DEBT 2, the next two END TURN gains 1 less (the first at that same END TURN), refused at debt 2; at Instinct 1 the reduced gain is 0', () => {
        const r = J(`(function(){ const o = {}; { const { f } = __tc(['overdraft', 'overdraft']); _cb.inst.level = 3; _cb.en.hand = ['fire', 'fire', 'fire']; _cb.en.chips = ['fire']; _cb.en.cycle = [];
              o.play = cardBattleTeam('overdraft'); o.now = _cb.en.hand.length + '/' + cardBattleBankCap() + ':' + cardBattleBank().debt;
              o.again = cardBattleTeam('overdraft'); o.say = (_cb.say || {}).text;
              _cb.en.hand = []; _cbBankEnd(); o.g1 = _cb.en.hand.length + ':' + _cb.debt;
              _cb.en.hand = []; _cbBankEnd(); o.g2 = _cb.en.hand.length + ':' + _cb.debt;
              _cb.en.hand = []; _cbBankEnd(); o.g3 = _cb.en.hand.length + ':' + _cb.debt; }
            { __tc(['overdraft']); _cb.inst.level = 1; _cb.en.hand = ['fire']; _cb.en.chips = ['fire']; _cb.en.cycle = [];
              o.lv1 = [cardBattleTeam('overdraft'), _cb.en.hand.length, _cb.debt].join();
              _cb.en.hand = []; _cbBankEnd(); o.lv1g = _cb.en.hand.length + ':' + _cb.debt; }
            return o; })()`);
        same(r.play + ':' + r.now, 'true:4/3:2', 'played at a full bank: 4 held over cap 3, debt 2');
        same(r.again, false, 'a second at debt 2 refused'); ok(/ALREADY IN DEBT/.test(r.say), 'said: ' + r.say);
        same(r.g1 + ' ' + r.g2 + ' ' + r.g3, '2:1 2:0 3:0', 'two gains of 2 (level 3 less 1), then the full 3');
        same(r.lv1, 'true,2,2', 'Instinct 1: 2 held over cap 1'); same(r.lv1g, '0:1', 'its reduced gain is 0, one debt left');
    });
    check('THE ROLLS: DEAD RECKONING caps ACCURACY at 85% and skips INTELLIGENCE, refused on a chain Secondary; SIGHTLINE\'s Basic cannot miss ACCURACY (INTELLIGENCE still rolls); THIN AIR -10 single-target ACCURACY both sides and +15% damage, a status tick (no source) left; HAIR TRIGGER -10 ACCURACY', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __tc(['dead_reckoning']);
            const dice = v => { CARD_BATTLE.deal.rnd = () => v; };
            f._cbMods = [{ on: 'basic', C: CARD_CHANCE.dead_reckoning }];
            dice(0.86); const m1 = _cbRolls(f, a, true, true, false, 'basic'); o.deadMiss = m1 && m1.p;
            dice(0.84); o.deadHit = _cbRolls(f, a, true, true, false, 'basic');
            f._cbMods = null; o.chainRefused = cardBattleModify(g, 'dead_reckoning', 'move'); o.chainSay = (_cb.say || {}).text; o.chainHand = _cb.tc.hand.join();
            g._cbSightR = _cb.round; dice(0.999); o.sight = _cbRolls(g, a, true, false, false, 'basic');
            const sm = _cbRolls(g, a, true, true, false, 'basic'); o.sightMoved = sm === null || (!sm.acc && Math.abs(sm.p - cardBattleIntel(g)) < 1e-9);
            g._cbSightR = 0;
            _cb.res = { id: 'res_thin_air', C: CARD_CHANCE.res_thin_air, by: g, side: 'you', round: _cb.round };
            const pa = cardBattleAcc(f); dice(pa - 0.05); const tm = _cbRolls(f, a, true, false, false, 'basic'); o.thinP = tm && Math.round(tm.p * 100);
            o.thinDmg = [cardBattleResHit(f, a), cardBattleResHit(a, f), cardBattleResHit(null, f)].join();
            f._cbHairR = _cb.round; dice(pa - 0.15); const hm = _cbRolls(f, a, true, false, false, 'basic'); o.hairP = hm && Math.round(hm.p * 100);
            CARD_BATTLE.deal.rnd = null; _cb.res = null; return o; })()`);
        same(r.deadMiss, 0.85, 'a roll of 0.86 misses the 85% cap'); same(r.deadHit, null, '0.84 hits, and the moved target rolls no INTELLIGENCE');
        same(r.chainRefused, false, 'refused on the Mage\'s chain Secondary'); ok(/SINGLE-TARGET/.test(r.chainSay), 'said: ' + r.chainSay);
        same(r.chainHand, 'dead_reckoning', 'nothing spent');
        same(r.sight, null, 'SIGHTLINE: no ACCURACY roll'); same(r.sightMoved, true, 'a moved target still rolls INTELLIGENCE');
        same(r.thinP, Math.round((J('cardBattleAcc(followers[0])') - 0.10) * 100), 'THIN AIR: ACCURACY 10 points lower');
        same(r.thinDmg, '1.15,1.15,1', '+15% both ways; no source, no bonus');
        same(r.hairP, Math.round((J('cardBattleAcc(followers[0])') - 0.20) * 100), 'HAIR TRIGGER under THIN AIR: 20 points lower in all');
    });
    check('COSTS: SHORT FUSE 1 less on any Secondary (not electric-only), EARLY BLOOM 2 less on the Ultimate, FIELD RIG\'s ally 1 less this round and the Technician 1 more on its next; the markers spent as the cost is paid and given back on a refund', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h } = __tc([]);
            const sec = u => cardBattleCards(u).find(c => c.kind === 'move');
            o.base = [cardBattleCost(f, 'move', sec(f).id), cardBattleCost(g, 'move', sec(g).id), cardBattleCost(f, 'ult', null)].join();
            f._cbMods = [{ on: 'move', C: CARD_CHANCE.short_fuse }]; o.fuse = cardBattleCost(f, 'move', sec(f).id);
            f._cbMods = [{ on: 'ult', C: CARD_CHANCE.early_bloom }]; o.bloom = cardBattleCost(f, 'ult', null); f._cbMods = null;
            f._cbRigDiscR = _cb.round; o.rigAlly = cardBattleCost(f, 'move', sec(f).id);
            const paid = _cbEnPay(f, 'move', sec(f).id); o.rigSpent = f._cbRigDiscR; _cbEnRefund(f, paid); o.rigBack = f._cbRigDiscR === _cb.round;
            h._cbRigDebt = 1; o.rigTech = cardBattleCost(h, 'move', sec(h).id);
            f._cbRigDiscR = 0; f._cbFuseDebt = 1; o.fuseDebt = cardBattleCost(f, 'move', sec(f).id);
            return o; })()`);
        const b = r.base.split(',').map(Number);
        same(r.fuse, Math.max(0, b[0] - 1), 'SHORT FUSE on a fire Brawler\'s Secondary: 1 less');
        same(r.bloom, Math.max(0, b[2] - 2), 'EARLY BLOOM: the Ultimate 2 less');
        same(r.rigAlly, Math.max(0, b[0] - 1), 'FIELD RIG\'s ally: 1 less'); same(r.rigSpent + ':' + r.rigBack, '0:true', 'spent as paid, back on refund');
        ok(r.rigTech >= 1, 'the Technician\'s next Secondary costs more: ' + r.rigTech);
        same(r.fuseDebt, b[0] + 1, 'SHORT FUSE with no recharge: the next Secondary 1 more');
    });
    check('PLACEMENT REFUSALS AND MARKERS: SHORT FUSE only on a Secondary, EARLY BLOOM only on an Ultimate, MISWIRE never on a Basic, PLANTED FEET never on an Ultimate; HAIR TRIGGER and LATE BLOOM go on before or after the attack order and do not use the turn; SIGHTLINE and PLANTED FEET root the next MOVE (0 hexes) and give +1 reach', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['short_fuse', 'early_bloom', 'miswire', 'planted_feet', 'hair_trigger', 'late_bloom', 'sightline']);
            o.fuseBasic = cardBattleModify(f, 'short_fuse', 'basic'); o.bloomMove = cardBattleModify(f, 'early_bloom', 'move');
            o.misBasic = cardBattleModify(f, 'miswire', 'basic'); o.plantUlt = cardBattleModify(f, 'planted_feet', 'ult');
            o.hairNoOrder = cardBattlePlay(f, 'chance', 'hair_trigger', null); o.hairSay = (_cb.say || {}).text;
            o.order = cardBattlePlay(f, 'basic', null, a, true);
            o.hairMark = f._cbHairR === _cb.round; o.orders = _cb.orders.filter(x => x.f === f).length;
            o.sight = cardBattlePlay(g, 'chance', 'sightline', null); o.sightRoot = g._cbRootedR === _cb.round + 1;
            o.sightReach = _cbReach(g, a, 'basic', null); o.tilesNow = _cbTiles(g); _cb.round++; o.tilesNext = _cbTiles(g); _cb.round--;
            o.plant = cardBattleModify(h, 'planted_feet', 'basic'); o.plantRoot = h._cbRootedR === _cb.round + 1;
            o.plantReach = _cbReach(h, a, 'basic', null);
            return o; })()`);
        same([r.fuseBasic, r.bloomMove, r.misBasic, r.plantUlt].join(), 'false,false,false,false', 'each refused where it does not belong');
        same(r.hairNoOrder, true, 'HAIR TRIGGER placed before its attack order (2026-12-22 fix): ' + r.hairSay);
        same(r.order + ':' + r.hairMark + ':' + r.orders, 'true:true:1', 'then its attack ordered, the marker on it, the turn not used twice');
        same(r.sight + ':' + r.sightRoot, 'true:true', 'SIGHTLINE placed, rooted next round');
        same(r.sightReach, 4, 'a Mage\'s Basic 3 + 1'); same(r.tilesNext, 0, 'its next MOVE is 0 hexes');
        same(r.plant + ':' + r.plantRoot, 'true:true', 'PLANTED FEET placed, rooted next round');
        ok(r.plantReach >= 2.5, 'its Basic reach a hex more: ' + r.plantReach);
    });
    check('THE BLOOMS AS A PLAYER PLAYS THEM (the owner, 2026-12-22: "I tried using light bloom and it\'s not working in card battle"): LATE BLOOM shown ready in the hand, placed before its attack order, then the attack ordered — it acts last at +50%; a second copy refused; HAIR TRIGGER after its order acts first; EARLY BLOOM on its Ultimate before or after the Ultimate is ordered', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['late_bloom', 'late_bloom', 'hair_trigger']);
            CARD_BATTLE.speedRound = true;
            for (const u of followers) { u.baseMoveSpeed = u.moveSpeed = 0.05; } a.baseMoveSpeed = a.moveSpeed = 0.001;
            const hand = id => cardBattleCards(f).find(c => c.hand && c.id === id);
            o.readyFirst = hand('late_bloom').ready; o.preview = (cardBattlePreview(f, 'chance', 'late_bloom', null) || {}).text;
            o.lateFirst = cardBattlePlay(f, 'chance', 'late_bloom', null); o.lateSay = (_cb.say || {}).text;
            o.lateAgain = cardBattlePlay(f, 'chance', 'late_bloom', null); o.againSay = (_cb.say || {}).text; o.handLeft = _cb.tc.hand.filter(x => x === 'late_bloom').length;
            o.ordF = cardBattlePlay(f, 'basic', null, a, true); o.ordG = cardBattlePlay(g, 'basic', null, a, true); o.ordH = cardBattlePlay(h, 'basic', null, a, true);
            o.hairAfter = cardBattlePlay(g, 'chance', 'hair_trigger', null);
            _cb.turn = { who: 'act', f, kind: 'basic' }; o.lateMult = cardBattleSet3Mult(f, a);
            _cb.turn = { who: 'act', f: g, kind: 'basic' }; o.hairMult = cardBattleSet3Mult(g, a);
            _cb.turn = { who: 'you', t0: _cbF() };
            o.end = cardBattleEndTurn(); o.strip = cardBattleSpeedOrder().map(s => s.side + followers.indexOf(s.u) + (s.word ? ':' + s.word : '')).join(' ');
            o.seq = __playOut().join(' '); return o; })()`);
        same(r.readyFirst + ':' + r.lateFirst, 'true:true', 'ready in the hand and placed before any order: ' + r.lateSay);
        same(r.lateAgain + ':' + r.handLeft, 'false:1', 'a second copy refused, nothing spent: ' + r.againSay);
        same([r.ordF, r.ordG, r.ordH, r.hairAfter, r.end].join(), 'true,true,true,true,true', 'attacks ordered after the marker; HAIR TRIGGER after its order');
        same(r.lateMult + ':' + r.hairMult, '1.5:0.75', '+50% and -25%');
        same(r.seq, '1 2 0', 'HAIR TRIGGER first, LATE BLOOM last in the play-out: ' + r.strip);
        const e = J(`(function(){ const o = {}; const { f, a } = __tc(['early_bloom']);
            __enSet(f, ['fire','fire','fire','fire','fire','fire','fire','fire','fire','fire']);
            o.cost = cardBattleCost(f, 'ult', null); o.modFirst = cardBattleModify(f, 'early_bloom', 'ult'); o.costAfter = cardBattleCost(f, 'ult', null);
            o.ord = cardBattlePlay(f, 'ult', null, a, true); o.left = cardBattleEnergyOf(f).length;
            const s2 = __tc(['early_bloom']); const f2 = s2.f, a2 = s2.a;
            __enSet(f2, ['fire','fire','fire','fire','fire','fire','fire','fire','fire','fire']);
            o.ord2 = cardBattlePlay(f2, 'ult', null, a2, true); o.paid2 = cardBattleEnergyOf(f2).length + _cb.en.hand.length;
            o.modAfter = cardBattleModify(f2, 'early_bloom', 'ult'); o.left2 = cardBattleEnergyOf(f2).length + _cb.en.hand.length; o.say2 = (_cb.say || {}).text;
            return o; })()`);
        same(e.modFirst + ':' + e.costAfter + ':' + e.ord + ':' + e.left, 'true:' + (e.cost - 2) + ':true:' + (10 - 1 - (e.cost - 2)), 'EARLY BLOOM first: the Ultimate 2 less, then ordered at that cost');
        same(e.ord2 + ':' + e.modAfter + ':' + e.left2, 'true:true:' + (e.paid2 + 1), 'EARLY BLOOM after the order: 2 back, its own 1 paid: ' + e.say2);
    });
    check('OPEN STANCE AND CATCHWIRE: the block halves nothing; OPEN STANCE pays 2 of its element and a tick on every landed hit, never on a stopped blow; CATCHWIRE strikes the first enemy passing beside it once, a miss spends it, standing beside it does not trigger', () => {
        const r = J(`(function(){ const o = {}; const { f, g, a } = __tc(['open_stance', 'catchwire']);
            o.open = cardBattlePlay(f, 'chance', 'open_stance', null); o.block = !!f._cbBlock && !!f._cbOpenStance;
            __enSet(f, []); const h0 = f.health, t0 = _cb.inst.ticks + _cb.inst.level * 3;
            applyDamage(f, 100, a, null, false, true); o.dmg1 = Math.round(h0 - f.health); o.pay1 = cardBattleEnergyOf(f).join();
            applyDamage(f, 100, a, null, false, true); o.pay2 = cardBattleEnergyOf(f).length;
            o.ticks = (_cb.inst.ticks + _cb.inst.level * 3) - t0;
            f._cbPerfect = true; const e0 = cardBattleEnergyOf(f).length; applyDamage(f, 100, a, null, false, true);
            o.stopped = cardBattleEnergyOf(f).length - e0; f._cbPerfect = false;
            o.wire = cardBattlePlay(g, 'chance', 'catchwire', null);
            _cb.playing = true; _cb.trail = new Map(); const q = _cbSq(g), aq = _cbSq(a);
            _cb.trail.set(a, [[aq[0], aq[1]]]); const ah0 = a.health;
            _cbTrailAdd(a, aq[0], aq[1]); o.stand = a.health === ah0 && !!g._cbCatchwire;
            _cb.trail.set(a, [[q[0] + 3, q[1]]]); CARD_BATTLE.deal.rnd = () => 0;
            _cbTrailAdd(a, q[0] + 1, q[1]); o.passHit = a.health < ah0; o.spent = !g._cbCatchwire;
            g._cbCatchwire = true; const ah1 = a.health; CARD_BATTLE.deal.rnd = () => 0.999;
            _cb.trail.set(a, [[q[0] + 3, q[1]]]); _cbTrailAdd(a, q[0] + 1, q[1]);
            o.missSpent = !g._cbCatchwire; o.missDmg = a.health === ah1;
            CARD_BATTLE.deal.rnd = null; _cb.playing = false;
            return o; })()`);
        same(r.open + ':' + r.block, 'true:true', 'OPEN STANCE on its block');
        ok(r.dmg1 >= 90, 'the blow lands near whole, not halved: ' + r.dmg1);
        same(r.pay1, 'fire,fire', '2 energy of its element'); same(r.pay2, 4, 'paid again on the second landed hit');
        ok(r.ticks >= 2, 'a tick a hit: ' + r.ticks);
        same(r.stopped, 0, 'a PERFECT BLOCK stop pays nothing');
        same(r.wire, true, 'CATCHWIRE placed'); same(r.stand, true, 'standing beside it: no trigger');
        same(r.passHit + ':' + r.spent, 'true:true', 'passing beside it: its basic hit, wire spent');
        same(r.missSpent + ':' + r.missDmg, 'true:true', 'an INTELLIGENCE miss spends the wire, no damage');
    });
    check('REAP THE ROT, ASH LEDGER, FIELD RIG: statuses off for bank energy of the caster\'s element, at most 3, refused at none; the burned card gone for the battle, SHUFFLE does not bring it back; FIELD RIG needs an ally beside it at play, the Technician can still attack', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['reap_the_rot', 'reap_the_rot', 'ash_ledger', 'focus', 'rally']);
            o.reapNone = cardBattlePlay(f, 'chance', 'reap_the_rot', a); o.reapSay = (_cb.say || {}).text;
            a.poisoned = 100; a.burning = 100; a.slowed = 100; a.blinded = 100; a.frozen = true;
            _cb.inst.level = 6; _cb.en.hand = [];
            o.reap = cardBattlePlay(f, 'chance', 'reap_the_rot', a);
            o.reaped = [a.poisoned, a.burning, a.slowed, a.blinded, a.frozen].join(); o.bank = _cb.en.hand.join();
            o.ashArm = cardBattlePlay(g, 'chance', 'ash_ledger', null); o.armed = !!_cb.ashPick;
            _cb.tc.pool = ['heavy_blow', 'counter']; _cb.inst.level = 6;
            o.ashPick = cardBattleDull('chance', 'focus');
            o.hand = _cb.tc.hand.slice().sort().join(); o.gone = (_cb.tc.gone || []).join(); o.acted = _cb.acted.has(g);
            _cb.tc.used = ['rally']; _cbShuffleBack();
            o.afterShuffle = _cb.tc.pool.indexOf('focus') < 0 && _cb.tc.hand.indexOf('focus') < 0;
            return o; })()`);
        same(r.reapNone, false, 'refused with nothing to reap'); ok(/NOTHING TO REAP/.test(r.reapSay), 'said: ' + r.reapSay);
        same(r.reap, true, 'reaped'); same(r.reaped, '0,0,0,0,false', 'every harmful status off');
        same(r.bank, 'fire,fire,fire', 'at most 3, of the caster\'s element');
        same(r.ashArm + ':' + r.armed, 'true:true', 'ASH LEDGER armed'); same(r.ashPick, true, 'the DISCARD tap burns the card');
        same(r.gone, 'focus', 'gone for the battle'); ok(/counter/.test(r.hand) && /heavy_blow/.test(r.hand), 'drew 2: ' + r.hand);
        same(r.acted, true, 'its ACTION spent'); same(r.afterShuffle, true, 'SHUFFLE does not bring it back');
        const r2 = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['field_rig']);
            for (const u of followers) __nextTo(u, a);
            o.adj = followers.some(u => u !== h && _cbHexDist(h, u) <= 1);
            o.play = cardBattlePlay(h, 'chance', 'field_rig', null);
            o.ally = [f, g].some(u => u._cbRigDiscR === _cb.round); o.debt = h._cbRigDebt;
            o.techActs = !_cb.acted.has(h);
            return o; })()`);
        ok(!r2.adj || (r2.play && r2.ally && r2.debt === 1 && r2.techActs), 'FIELD RIG: ally discounted, Technician owes 1 and can still act: ' + JSON.stringify(r2));
    });
    check('THE RESONANCE THREE AND SHOULDER TO SHOULDER: CROSSCURRENT +20% a matching energy, MISWIRE every energy matching uncapped; bank and hand caps both sides, at least 1; SHOULDER +25% beside an ally and +25% spread in, BLAST SHIELD still stops it', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc([]);
            const hit = { which: 'alt' };
            __enSet(f, ['fire', 'fire']); f._cbModsOn = null; o.plain = cardBattleEnergyBoost(f, hit);
            _cb.res = { id: 'res_crosscurrent', C: CARD_CHANCE.res_crosscurrent, by: g, side: 'you', round: _cb.round };
            o.cross = cardBattleEnergyBoost(f, hit);
            __enSet(f, ['fire', 'ice', 'core', 'flux']); f._cbModsOn = [CARD_CHANCE.miswire]; o.mis = cardBattleEnergyBoost(f, hit);
            f._cbModsOn = null; _cb.inst.level = 3; o.capsCross = cardBattleBankCap() + ':' + _cbHandMax(_cb);
            _cb.res = { id: 'res_open_circuit', C: CARD_CHANCE.res_open_circuit, by: g, side: 'you', round: _cb.round };
            o.capsOpen = cardBattleBankCap() + ':' + _cbHandMax(_cb);
            _cb.inst.level = 1; o.capsOpen1 = cardBattleBankCap() + ':' + _cbHandMax(_cb);
            _cb.res = { id: 'res_crosscurrent', C: CARD_CHANCE.res_crosscurrent, by: g, side: 'you', round: _cb.round };
            o.capsCross1 = cardBattleBankCap();
            _cb.res = null; _cb.inst.level = 3;
            _cb.shoulder = _cb.round; _cb.turn = { who: 'act', f, kind: 'basic' };
            o.shoulderOut = cardBattleSet3Mult(f, a);
            o.shoulderIn = cardBattleShoulderIn(f, a, { which: 'alt' });
            o.shoulderBasicIn = cardBattleShoulderIn(f, a, { which: 'main' });
            _cb.blast = _cb.round; o.blast = cardBattleBlastShield(f, a, { which: 'alt' });
            return o; })()`);
        const near = (x, y) => Math.abs(x - y) < 1e-9;
        ok(near(r.plain, 1.2), 'two matching at +10%: ' + r.plain);
        ok(near(r.cross, 1.4), 'CROSSCURRENT two at +20%: ' + r.cross);
        ok(near(r.mis, 1.8), 'MISWIRE: all four count at +20%, uncapped: ' + r.mis);
        same(r.capsCross, '2:3', 'CROSSCURRENT at level 3: bank cap 2');
        same(r.capsOpen, '4:2', 'OPEN CIRCUIT at level 3: bank 4, hand 2');
        same(r.capsOpen1, '2:1', 'at level 1: bank 2, hand at least 1');
        same(r.capsCross1, 1, 'CROSSCURRENT bank cap at least 1');
        ok(r.shoulderOut === 1 || r.shoulderOut === 1.25, 'beside an ally +25% (adjacency as placed): ' + r.shoulderOut);
        same(r.shoulderIn + ':' + r.shoulderBasicIn + ':' + r.blast, '1.25:1:true', 'spread in +25%, a basic hit untouched, BLAST SHIELD stops the spread');
    });
    check('PACE TRADE, HAIR TRIGGER, LATE BLOOM IN THE ORDER: the two slots trade whole and are marked; HAIR TRIGGER first and -25%, LATE BLOOM last and +50%, with BACKLASH x3 in all; a BLOCK order holds no slot to trade', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['pace_trade', 'hair_trigger', 'late_bloom']);
            CARD_BATTLE.speedRound = true;
            for (const u of followers) { u.baseMoveSpeed = u.moveSpeed = 0.01; }
            a.baseMoveSpeed = a.moveSpeed = 0.001; a.canAct = false;
            o.ordF = cardBattlePlay(f, 'basic', null, a, true);
            o.ordG = cardBattlePlay(g, 'basic', null, a, true);
            o.ordH = cardBattlePlay(h, 'block', null, null, true);
            _cb.en.hand = ['fire'];
            o.paceBlock = cardBattleTeam('pace_trade', h); o.paceSay = (_cb.say || {}).text;
            o.pace1 = cardBattleTeam('pace_trade', f); o.pacePick = !!_cb.pacePick; o.handAfter1 = _cb.tc.hand.indexOf('pace_trade') >= 0;
            o.pace2 = cardBattleTeam('pace_trade', g); o.paceStored = (_cb.pace || []).length;
            o.hair = cardBattlePlay(f, 'chance', 'hair_trigger', null);
            o.late = cardBattlePlay(g, 'chance', 'late_bloom', null);
            _cb.turn = { who: 'act', f, kind: 'basic' }; o.hairMult = cardBattleSet3Mult(f, a);
            _cb.turn = { who: 'act', f: g, kind: 'basic' }; o.lateMult = cardBattleSet3Mult(g, a);
            o.backlash = CARD_CHANCE.backlash.mult * o.lateMult;
            return o; })()`);
        same(r.paceBlock, false, 'a BLOCK order cannot be picked'); ok(/ORDER/.test(r.paceSay), 'said: ' + r.paceSay);
        same(r.pace1 + ':' + r.pacePick + ':' + r.handAfter1, 'true:true:true', 'first pick stored, nothing spent');
        same(r.pace2 + ':' + r.paceStored, 'true:1', 'second pick trades them');
        same(r.hair + ':' + r.late, 'true:true', 'both markers on their attack orders');
        same(r.hairMult + ':' + r.lateMult + ':' + r.backlash, '0.75:1.5:3', '-25%, +50%, BACKLASH x3 in all');
    });
    check('UNDO (the owner, 2026-12-26: "Whenever you want to undo an action, I don\'t see that option available. Undo the energy that went onto a follower, that type of thing"): each press takes back the last thing you did, the newest first, whoever it was on: an energy (to the hand, or to the bank it came from), one stored or taken out, one slid along its row, a card marked for the discard, a tactic card waiting, an order with what paid for it; everything as it was before that step; nothing left, it says so', () => {
        const r = J(`(function(){ const o = {}, st0 = CARD_BATTLE.store; const one0 = CARD_BATTLE.oneHand; const { f, g, h, a } = __tc(['heavy_blow', 'corrode', 'block']); CARD_BATTLE.store = true; CARD_BATTLE.oneHand = true; const U = [f, g, h]; _cb.en.hand = ['ice', 'fire', 'toxic']; _cb.en.bank = []; _cb.inst.level = 3;
            const snap = () => JSON.stringify([_cb.en.hand.slice().sort(), _cbStoreOf(_cb).slice(), U.map(u => cardBattleEnergyOf(u).join()), U.map(u => cardBattleEnergyFresh(u).join()), _cb.tc.hand.slice().sort(), (_cb.tc.dull || []).slice(), _cb.orders.map(x => U.indexOf(x.f) + x.kind), _cb.tcPlaced.map(x => U.indexOf(x.f) + x.id), U.map(u => _cb.acted.has(u)), _cb.inst.level]);
            o.none0 = cardBattleUndoLast(); const mv = cardBattleWalkSquares(h)[0], S = [snap()], did = [], go = v => { did.push(v); S.push(snap()); };
            go(cardBattleAttach('ice', f)); go(cardBattleStoreOn() && cardBattleStoreIn('fire')); go(cardBattleAttach('fire', g, 'bank')); go(cardBattleAttach('toxic', g)); go(cardBattleEnergyMove(g, 4, 0)); go(cardBattleDull('tactic', 'block')); go(cardBattlePlay(g, 'chance', 'corrode', a));
            go(cardBattlePlay(h, 'walk', null, { x: mv[0], y: mv[1], tile: true }, true)); go(cardBattlePlay(f, 'basic', null, a)); o.did = did.join();
            o.back = []; o.said = []; for (let i = S.length - 2; i >= 0; i--) { const r1 = cardBattleUndo(); o.back.push(r1 && snap() === S[i] ? 1 : 'no ' + i + ' ' + S[i] + ' / ' + snap()); o.said.push(_cb.say.text); } o.back = o.back.join();
            o.none = cardBattleUndo() + ':' + _cb.say.text + ':' + cardBattleUndoLast(); CARD_BATTLE.store = st0; CARD_BATTLE.oneHand = false; return o; })()`);
        same(r.none0, null, 'nothing done: nothing to undo'); same(r.did.replace(/true/g, '1'), '1,1,1,1,1,1,1,1,1', 'nine things done'); same(r.back, '1,1,1,1,1,1,1,1,1', 'each undone, the newest first, everything as it was before it');
        ok(/BASIC ATTACK UNDONE$/.test(r.said[0]), 'an order: ' + r.said[0]); ok(/MOVE UNDONE$/.test(r.said[1]), 'a move: ' + r.said[1]); ok(/CORRODE UNDONE$/.test(r.said[2]), 'a card: ' + r.said[2]); ok(/KEPT$/.test(r.said[3]), 'a card marked: ' + r.said[3]); ok(/MOVED BACK$/.test(r.said[4]), 'slid: ' + r.said[4]);
        ok(/TOXIC ENERGY TO HAND$/.test(r.said[5]), 'from the hand: ' + r.said[5]); ok(/FIRE ENERGY TO BANK$/.test(r.said[6]), 'from the bank: ' + r.said[6]); ok(/^FIRE ENERGY · BACK IN YOUR HAND$/.test(r.said[7]), 'stored: ' + r.said[7]); ok(/ICE ENERGY TO HAND$/.test(r.said[8]), 'the first: ' + r.said[8]);
        same(r.none, 'false:NOTHING TO UNDO:null', 'nothing left');
    });
    check('UNDO: a card that did its work as it was played stays, said once, and the next press goes on to what came before it; alone, there is nothing to undo; not while the turn plays out, and a turn played out is not undone; energy spent on a later order is not taken from under it', () => {
        const r = J(`(function(){ const o = {}; const { f, g, h, a } = __tc(['hold_the_line']); _cb.en.hand = ['ice', 'ice', 'ice'];
            o.team0 = cardBattleTeam('hold_the_line'); o.alone = cardBattleUndoLast() === null; _cb.tc.hand = ['hold_the_line']; for (const u of followers) u._cbTeamShield = false; _cb.en.hand = ['fire', 'ice', 'ice', 'ice']; cardBattleAttach('fire', f); o.team = cardBattleTeam('hold_the_line'); o.sh = !!f._cbTeamShield;
            o.a = cardBattleUndo() + ':' + _cb.say.text; o.still = !!f._cbTeamShield; o.b = cardBattleUndo() + ':' + _cb.say.text; o.c = cardBattleUndo();
            __enSet(f, []); _cb.en.hand = ['fire']; cardBattleAttach('fire', f); o.pay = cardBattlePlay(f, 'basic', null, a); const k = cardBattleUndoLast(); o.last = k && k.k; cardBattleUndo(); o.then = (cardBattleUndoLast() || {}).k; cardBattleUndo(); o.home = _cb.en.hand.join();
            cardBattlePlay(f, 'basic', null, a); _cb.playing = true; o.playing = cardBattleUndoLast() + ':' + cardBattleUndo(); _cb.playing = false; cardBattleAttach('fire', g); cardBattlePlay(g, 'basic', null, a); cardBattlePlay(h, 'basic', null, a); cardBattleEndTurn(); __playOut(); __toPick(); o.next = cardBattleUndoLast(); return o; })()`);
        same(r.team0, true, 'HOLD THE LINE played'); same(r.alone, true, 'alone: nothing to undo'); same(r.team && r.sh, true, 'after an energy, HOLD THE LINE'); same(r.a, 'false:HOLD THE LINE · ALREADY PLAYED · IT STAYS', 'said once'); same(r.still, true, 'its shields stay');
        ok(/^true:.*FIRE ENERGY TO HAND$/.test(r.b), 'then the energy before it: ' + r.b); same(r.c, false, 'then nothing');
        same(r.pay, true, 'an order paid with this round\'s fire'); same(r.last, 'order', 'the order first'); same(r.then, 'en', 'then the energy'); same(r.home, 'fire', 'the fire in the hand'); same(r.playing, 'null:false', 'not while the turn plays'); same(r.next, null, 'the next round starts with nothing to undo');
    });
    check('WHAT HUNG ON IT COMES BACK TOO (the owner, 2026-12-26: "if you do something in a certain order, and then you undo the first ordered follower, it undoes all of them. That interacted with that follower or moved in their spot"): the first one\'s move taken back, whoever moved into its spot goes back too, and whoever moved into theirs; an order that has nothing to do with it stays; so does one given before it; an order aimed at it, or paid with energy it lent, comes back; the others\' energy and cards home', () => {
        const r = J(`(function(){ const o = {}, P = (n) => { const r = __plan(n); for (const u of followers) { u.moveSpeed = u.baseMoveSpeed = 0.028; __nextTo(u, r.a); } r.a.canAct = false; return r; }; const K = q => cardHexKey(q[0], q[1]), walk = (u, q) => cardBattlePlay(u, 'walk', null, { x: q[0], y: q[1], tile: true }, true), q = () => _cb.orders.map(x => followers.indexOf(x.f) + x.kind).join();
            const chain = () => { const { a } = P(3), [f, g, h] = followers, f0 = _cbSq(f).slice(), g0 = _cbSq(g).slice(), taken = [g0, _cbSq(h)].map(K), to = cardBattleWalkSquares(f).find(c => taken.indexOf(K(c)) < 0 && Math.hypot(c[0] - g0[0], c[1] - g0[1]) > 1.5); return { a, f, g, h, f0, g0, to }; };
            { const { a, f, g, h, f0, to } = chain(); walk(f, to); o.h = cardBattlePlay(h, 'basic', null, a); o.g = walk(g, f0); o.q = q(); o.reset = cardBattleResetUnit(f); o.left = q(); o.say = _cb.say.text; o.free = !_cb.acted.has(g) && !_cb.acted.has(f) && _cb.acted.has(h); }
            { const { f, g, h, f0, g0, to } = chain(); walk(f, to); walk(g, f0); o.can = cardBattleWalkSquares(h).some(c => K(c) === K(g0)); if (o.can) walk(h, g0); o.q3 = q(); cardBattleResetUnit(f); o.left3 = q(); o.say3 = _cb.say.text; }
            { const { a, f, g, h, to } = chain(); cardBattlePlay(g, 'basic', null, a); walk(f, to); cardBattlePlay(h, 'basic', null, a); cardBattleResetUnit(f); o.before = q(); }
            { const { a, f, g, h } = chain(); cardBattlePlay(f, 'basic', null, a); cardBattlePlay(g, 'basic', null, a); cardBattlePlay(h, 'basic', null, a); const w = _cb.orders.find(x => x.f === g); w.target = f; cardBattleResetUnit(f); o.aimed = q(); }
            return o; })()`);
        same(r.h && r.g, true, 'the plan'); same(r.q, '0walk,2basic,1walk', 'the first moves, the third strikes, the second onto the first one\'s hex'); same(r.reset, true, 'the first undone'); same(r.left, '2basic', 'the one that moved into its spot too; the strike stays'); same(r.free, true, 'their action points their own again'); ok(/TOO$/.test(r.say) && !/OTHERS/.test(r.say), 'said, by name: ' + r.say);
        if (r.can) { same(r.q3, '0walk,1walk,2walk', 'a chain of three'); same(r.left3, '', 'all the way down the line'); ok(/2 OTHERS TOO$/.test(r.say3), 'said: ' + r.say3); }
        same(r.before, '1basic,2basic', 'what does not depend on it stays, before it and after'); same(r.aimed, '2basic', 'one aimed at it comes back');
    });
    check('END TURN IS WAITED FOR (the owner, 2026-12-26, asked: "Wait for END TURN"): every follower\'s order given, the turn stays yours until END TURN is pressed, so the last order can be undone; the screen before it plays out at once, as it did', () => {
        const r = J(`(function(){ const o = {}, w0 = CARD_BATTLE.endWaits; o.def = w0; const all = () => { const { f, g, h, a } = __tc([]); for (const u of [f, g, h]) cardBattlePlay(u, 'basic', null, a); return h; };
            CARD_BATTLE.endWaits = true; const h = all(); __ticks(200); o.waits = _cb.orders.length + ':' + _cb.playing + ':' + _cb.turn.who; o.undo = cardBattleUndo() + ':' + _cb.orders.length + ':' + _cb.acted.has(h); cardBattlePlay(h, 'basic', null, _cb.foes[0]); __ticks(5); o.end = cardBattleEndTurn() + ':' + _cb.playing;
            CARD_BATTLE.endWaits = false; all(); __ticks(3); o.old = _cb.playing || _cb.turn.who !== 'you'; CARD_BATTLE.endWaits = w0; return o; })()`);
        same(r.def, 'uniform', 'on the uniform screen'); same(r.waits, '3:false:you', 'it waits'); same(r.undo, 'true:2:false', 'the last order undone'); same(r.end, 'true:true', 'END TURN plays it'); same(r.old, true, 'the screen before: at once');
    });
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    process.exit(failures ? 1 : 0);
})();
