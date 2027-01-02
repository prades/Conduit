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

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = []; try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// the players' game (off the web: ?engine=3d&battles=cards&instinct) in a real browser, the player in the arena's bowl; its result a hidden block (tried twice: under a full run's load the browser's clock can run out)
function arenaPage() { const one = () => { const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bs3-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (!VIEW3D.on || VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { state: VIEW3D.state };
  try { if (typeof dialogueClear === 'function') dialogueClear(); var z = _fp.F.ramps.find(function (q) { return q.id === 'r_arena_bowl'; }).zone.bowl, mx = Math.round((z.x0 + z.x1) / 2), my = Math.round((z.y0 + z.y1) / 2);
    player.x = player.targetX = player.visualX = mx; player.y = player.targetY = player.visualY = my; player.fpPath = null; var W = VIEW3D.view; for (var i = 0; i < 3; i++) { if (W.dry) W.dry(i < 2); render(); }
    out.bowl = W.bowlInfo(); CARD_BATTLE.on = true; var e = __foe(mx + 2, my, {}); e.health = e.maxHealth = 1e6; out.chose = cardBattleChoose(e); for (var k = 0; k < 3; k++) { if (W.dry) W.dry(k < 2); render(); } out.stage = W.stageInfo();
    // THE LIT HEXES UNDER THE BODIES (2026-12-19): the battle's floor drawn into the view's floor layer, once a frame; a MODIFY card's spark lights it
    for (var j = 0; j < 400 && _cb.phase !== 'on'; j++) { if (typeof _simStep === 'function') _simStep(false); else break; }
    var calls = 0, keepF = cardBattleFloorDraw; cardBattleFloorDraw = function (V) { calls++; return keepF(V); };
    try { if (W.dry) W.dry(false); render(); out.bf0 = { phase: _cb.phase, drawn: view3dBattleFloorDrawn(), bfloor: !!W.stats.bfloor, fx: !!W.stats.fx, calls: calls };
      calls = 0; out.bf1 = { lit: cardBattleSpark(e) }; render(); out.bf1.drawn = view3dBattleFloorDrawn(); out.bf1.fx = !!W.stats.fx; out.bf1.calls = calls; out.bf1.sparks = cardBattleSparks().length; } finally { cardBattleFloorDraw = keepF; }
    // THE UNDERGROUND'S BATTLE AREA (2026-12-28): that battle over, one started in The Underground; then over too
    var draw = function (n) { for (var i = 0; i < n; i++) { if (W.dry) W.dry(i < n - 1); render(); } }, over = function () { cardBattleEnd('run'); for (var i = 0; i < 400 && (cardBattleActive() || battleStageOn()); i++) _simStep(false); draw(2); }; over(); out.u0 = { on: battleStageOn(), under: W.stageInfo().under };
    var R = _fp.F.rooms.find(function (q) { return q.id === 'sd_purification'; }), H = cardHexStand((R.bb[0] + R.bb[2]) / 2, (R.bb[1] + R.bb[3]) / 2, 9) || [(R.bb[0] + R.bb[2]) / 2, (R.bb[1] + R.bb[3]) / 2]; player.x = player.targetX = player.visualX = H[0]; player.y = player.targetY = player.visualY = H[1]; for (var q = 0; q < followers.length; q++) { followers[q].x = followers[q].targetX = H[0]; followers[q].y = followers[q].targetY = H[1]; } draw(3);
    var e2 = __foe(H[0] + 1, H[1], {}); e2.health = e2.maxHealth = 1e6; cardBattleChoose(e2); for (var j2 = 0; j2 < 400 && !(_cb.phase === 'on' && _cb.k >= 0.999); j2++) _simStep(false); draw(3); var s2 = W.stageInfo(); out.u1 = { on: battleStageOn(), room: _bs.look && _bs.look.room, furn: _bs.furn.length, under: s2.under, broke: s2.broke, cells: battleStageHexes().cells.map(function (c) { return [c[0] - s2.centre[0], c[1] - s2.centre[1]]; }), away: battleStageView().under.away };
    { var u = s2.under, co = Math.cos(u.angle), si = Math.sin(u.angle), bad = 0, off = 0; battleStageHexes().cells.forEach(function (c) { var dx = c[0] - u.at[0], dz = c[1] - u.at[2], x = dx * co - dz * si, z = dx * si + dz * co, row = z / CB_HEX_H, r = Math.round(row); if (facilityRoomIdAt(x, z) !== 'sd_stage') bad++; off = Math.max(off, Math.abs(row - r), Math.abs(x - (r % 2 ? 0.5 : 0) - Math.round(x - (r % 2 ? 0.5 : 0)))); }); out.u1.bad = bad; out.u1.off = off;
      out.u1.props = _fp.F.solids.filter(function (q) { return q.room === 'sd_stage' && q.bb; }).map(function (q) { var x = (q.bb[0] + q.bb[2]) / 2, z = (q.bb[1] + q.bb[3]) / 2, X = x * co + z * si + u.at[0], Z = -x * si + z * co + u.at[2]; return [q.id, Math.min.apply(null, battleStageHexes().cells.map(function (c) { return Math.hypot(c[0] - X, c[1] - Z); }))]; }); }
    over(); out.u2 = { on: battleStageOn(), under: W.stageInfo().under, y: W.stageInfo().worldY };
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__bs3'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + FOE + '</script><script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1024,768', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?engine=3d&battles=cards&instinct&tutorial=skip'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__bs3"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true }; };
    const r = one(); return r && r.none ? one() : r; }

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

    const NEARS = [];   // (what stands on the near side in each area: printed after)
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
            o.nearRoom = st.furniture.filter(p => p.near).every(p => { const s = src.get(p.id); return !!s && s.room === roomThere; }); o.nearMax = BATTLE_STAGE.near.pieces;
            o.theirs = st.furniture.filter(p => !p.near).every(p => { const s = src.get(p.id); return !!s && s.room === roomThere && facilityPointInPoly(mid(s)[0], mid(s)[1], F.A.poly); });
            o.offField = st.furniture.every(p => H.cells.every(c => Math.hypot(c[0] - p.x, c[1] - p.y) >= p.r + 0.5));
            o.inRoom = st.furniture.every(p => p.x - p.r >= R.bb[0] && p.x + p.r <= R.bb[2] && p.y - p.r >= R.bb[1] && p.y + p.r <= R.bb[3]);
            { const aw = _cbCamDir(_cb.lay) + (_bsRobotSide().right ? Math.PI : 0), c0 = H.centre;   /* (the camera looks across the line from the nearer side: _bsRobotSide) */ const nearSide = p => (p.x - c0[0]) * Math.cos(aw) + (p.y - c0[1]) * Math.sin(aw) <= 0; o.farSide = st.furniture.filter(p => nearSide(p) && !p.near).length; o.nearOnes = st.furniture.filter(p => p.near); o.nearBad = o.nearOnes.filter(p => !nearSide(p) || !BATTLE_STAGE.near.kinds.test(p.kind)).map(p => p.kind).join(); o.nearN = o.nearOnes.length; o.nearKinds = o.nearOnes.map(p => p.kind).join(); }   /* (THE FAR SIDE, the owner, 2026-12-29: none between the camera and the field) */
            player.x -= 30; __ticks(400); o.stillOn = cardBattlePhase(); player.x += 30;   /* (nothing is "away" on the stage) */
            for (let i = 0; i < 200 && !(cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you' && !_cb.playing); i++) __ticks(1);
            o.ran = cardBattleRun(); for (let i = 0; i < 3000 && cardBattlePhase() === 'on'; i++) __ticks(1);
            o.end = cardBattlePhase(); o.back = +Math.hypot(player.x - x0, player.y - y0).toFixed(4); o.squadBack = F.squad.every(([f, x, y]) => f.dead || Math.hypot(f.x - x, f.y - y) < 1e-6); o.foeBack = Math.hypot(F.e.x - F.ex, F.e.y - F.ey) < 1e-6;
            o.mapAgain = facilityRoomIdAt(player.x, player.y); __ticks(CARD_BATTLE.easeOut + 2); o.off = cardBattlePhase(); __clearFoes(); return o; })()`);
        check('a battle in the ' + label + ': on the stage, everyone on a hex of its 61; the floor the place\'s, its furniture the area\'s and off the field; not "away"; RUN; back where you stood', () => {
            ok(!r.none, 'no spot in the area to start one'); same(r.label, label, 'the area'); same(JSON.stringify([r.chose, r.phase, r.room, r.lay, r.field, r.onField]), JSON.stringify([true, 'on', 'battle_stage', 'battle_stage', 61, true]), 'chosen, on, on the stage, its field, everyone on a hex of it');
            same(r.look, r.lookWant, 'the floor\'s look (the room\'s floor there, as the 3D view draws it)');
            ok(r.has === 0 || r.pieces > 0, 'the area has ' + r.has + ' pieces of furniture, none brought'); same(JSON.stringify([r.theirs, r.offField, r.inRoom]), '[true,true,true]', 'its furniture: the area\'s own, off the field, inside the room'); same(r.farSide, 0, 'tall pieces on the camera\'s side of the field (the owner, 2026-12-29: "Put those those trees on the opposite side away from viewing the arena"; "Not just tutorial")'); ok(r.nearN <= r.nearMax, 'on the near side, a few: ' + r.nearN); same(r.nearRoom, true, 'the near ones are the place\'s own (its area\'s, or its room\'s where the area has none so low)'); same(r.nearBad, '', 'on the near side, only the low kinds, and on that side (the owner: "a few things on the south side of the arena that will not cover up the arena like machines sofas anything that fits")'); NEARS.push(label + ': ' + (r.nearKinds || 'none'));
            same(r.stillOn, 'on', 'not ended as "away" (you set 30 tiles off for 400 steps)'); same(JSON.stringify([r.ran, r.end]), '[true,"end"]', 'RUN: ran, the battle over');
            same(JSON.stringify([r.back, r.squadBack, r.foeBack, r.mapAgain, r.off]), '[0,true,true,"lab_hallway","off"]', 'you, your squad and the enemy back where they stood, on the floor; then off');
        });
    }

    // THE ARENA (2026-12-13; the owner, of the arena made a sunken bowl of rock and dirt: "Battles happen there"; docs/BATTLE-STAGE.md §6): a battle started in the arena is fought on the stage in the
    // bowl's look: its floor the arena's packed earth (`dirt`), the bowl's rim round the field, and only the arena's boulders and stadium lamps stand round it
    {
        const r = S.J(`(function(){ cardBattleReset(); __clearFoes(); const F = _fp.F, z = F.ramps.find(q => q.id === 'r_arena_bowl').zone, B = z.bowl, mx = Math.round((B.x0 + B.x1) / 2), my = Math.round((B.y0 + B.y1) / 2); __at([mx, my]);
            partyMembers().forEach((f, i) => { f.x = mx - 1 + 0.3 * i; f.y = my + 1; f.returningToCrystal = false; }); const e = __foe(mx + 2, my, {}); e.health = e.maxHealth = 1e6; const x0 = player.x, y0 = player.y;
            const o = { at: facilityRoomIdAt(x0, y0), chose: cardBattleChoose(e) }, st = battleStageState(), H = cardHexRoom(), src = new Map(F.solids.map(q => [q.id, q]));
            o.room = facilityRoomIdAt(player.x, player.y); o.look = [st.look.room, st.look.kind, st.look.bowl, st.look.label].join('|'); o.pieces = st.furniture.length;
            o.kinds = [...new Set(st.furniture.map(p => { const q = src.get(p.id); return q ? (q.kind === 'floodlight' && q.mast ? 'mast' : q.kind) : '?'; }))].sort().join();
            o.offField = st.furniture.every(p => H.cells.every(c => Math.hypot(c[0] - p.x, c[1] - p.y) >= p.r + 0.5)); o.view = (battleStageView() || {}).look; o.view = o.view ? o.view.bowl : null;
            // THE ROUND COURT (2026-12-18): the court's edge a circle round the whole field, ring steps up from it to a round rim, every piece on the rim, round the circle; whoever stands off the field is lifted by the step under them
            const RB = (battleStageView() || {}).bowl, C = H.centre; o.court = RB ? { court: RB.court, steps: RB.steps, step: RB.step, rise: RB.rise, field: Math.max(...H.cells.map(c => Math.hypot(c[0] - C[0], c[1] - C[1]))) + 1 / Math.sqrt(3), n: H.cells.length } : null;
            o.pieceR = st.furniture.map(p => +Math.hypot(p.x - C[0], p.y - C[1]).toFixed(2)); o.lift = RB ? [0, RB.court - 0.3, RB.court + 0.1, RB.court + RB.step + 0.1, RB.court + 2 * RB.step + 0.1, RB.court + 2 * RB.step + 1.5].map(d => { const hs = new Set(); for (let i = 0; i < 24; i++) hs.add(+battleStageLift(C[0] + Math.cos(i / 24 * 6.2832) * d, C[1] + Math.sin(i / 24 * 6.2832) * d).toFixed(3)); return [...hs]; }) : null;
            o.liftPx = RB ? [facilityLiftPx(C[0], C[1]), facilityLiftPx(C[0] + RB.court + 2 * RB.step + 0.5, C[1])] : null; o.elev = FP_ELEV_PX;
            o.ran = cardBattleRun(); for (let i = 0; i < 3000 && cardBattlePhase() === 'on'; i++) __ticks(1); o.back = +Math.hypot(player.x - x0, player.y - y0).toFixed(4); o.again = facilityRoomIdAt(player.x, player.y); o.liftAfter = RB ? battleStageLift(C[0] + RB.court + 1, C[1]) : null;
            __ticks(CARD_BATTLE.easeOut + 2); __clearFoes(); const hl = F.byId.get('lab_hallway'); let q = null; for (let x = Math.ceil(hl.bb[0]); x < hl.bb[2] && !q; x++) for (let y = Math.ceil(hl.bb[1]); y < hl.bb[3] && !q; y++) if (facilityRoomIdAt(x, y) === 'lab_hallway') q = [x, y]; const L = battleStageLook(q[0], q[1]); o.other = [L.room, L.kind, L.bowl].join(); return o; })()`);
        check('A BATTLE IN THE ARENA is on the stage in the bowl\'s look: the arena\'s packed earth (dirt) with the bowl\'s rim, and round the field only its boulders and stadium lamps, off the field; RUN, back in the bowl where you stood', () => {
            same(JSON.stringify([r.at, r.chose, r.room]), '["arena",true,"battle_stage"]', 'started in the arena, on the stage'); same(r.look, 'arena|dirt|true|Arena', 'the look'); same(r.view, true, 'the look the 3D view reads');
            ok(r.pieces >= 4, 'only ' + r.pieces + ' pieces round the field'); same(r.kinds, 'boulder,mast', 'the pieces\' kinds'); same(r.offField, true, 'a piece on the field');
            same(JSON.stringify([r.ran, r.back, r.again]), '[true,0,"arena"]', 'run, back where you stood'); same(r.other, 'lab_hallway,plate,false', 'the Main Hallway\'s look');
        });
        check('THE ROUND COURT (the owner, 2026-12-18: "it steps down into the circular court during the battle"): the field still its 61 hexes, wholly inside the court\'s circle; ring steps up from the court\'s edge to a round rim, each one height all the way round; every lamp and boulder on the rim, round the circle; the lift gone when the battle is over', () => {
            ok(r.court, 'no round court for the view'); same(r.court.n, 61, 'the field\'s hexes'); ok(r.court.field <= r.court.court, 'the field reaches ' + r.court.field.toFixed(2) + ' tiles out, past the court\'s edge at ' + r.court.court); ok(r.court.steps >= 2 && r.court.rise > 0, 'ring steps: ' + JSON.stringify(r.court));
            for (const hs of r.lift) same(hs.length, 1, 'a ring step is not one height all the way round: ' + hs.join(' '));
            same(JSON.stringify(r.lift.map(hs => +(hs[0] / r.court.rise).toFixed(3))), JSON.stringify([0, 0, 1, 2, 3, 3].map(k => Math.min(k, r.court.steps))), 'the court flat, a step up at each ring, the rim past the last');
            const rim = r.court.court + (r.court.steps - 1) * r.court.step; for (const d of r.pieceR) ok(d >= rim, 'a piece ' + d + ' tiles from the field\'s middle: on a ring step, not on the rim (' + rim.toFixed(2) + ')'); ok(Math.max(...r.pieceR) - Math.min(...r.pieceR) < 1.6, 'the pieces are not round the circle: ' + r.pieceR.join(' '));
            same(JSON.stringify(r.liftPx.map(v => +v.toFixed(3))), JSON.stringify([0, +(r.court.steps * r.court.rise * r.elev).toFixed(3)]), 'whoever stands on the rim is lifted by it (facilityLiftPx)'); same(r.liftAfter, 0, 'the lift after the battle');
        });
    }

    check('THE STAGE\'S PALMS ARE NOT ALL ALIKE (the owner, 2026-12-29: "Those trees look really uniform. Can we give them variance?"): in the 3D view each palm of the stage in turn takes another of the three models, a size and a turn of its own; the view\'s built file has it', () => {
        const V = fs.readFileSync(path.join(ROOT, 'view3d', 'gameview.js'), 'utf8'), D = fs.readFileSync(path.join(ROOT, 'dist', 'view3d.js'), 'utf8'), m = /STAGE_PALM = \{ kinds: \[([^\]]+)\], size: \[([^\]]+)\], turn: ([\d.]+) \}/.exec(V);
        ok(m, 'STAGE_PALM in the view'); const kinds = m[1].split(',').map(x => x.trim()), size = m[2].split(',').map(Number);
        ok(new Set(kinds).size === 3 && kinds.every(k => /^'palm[012]'$/.test(k)), 'the three models, each once: ' + kinds.join()); ok(new Set(size).size >= 5 && Math.min(...size) <= 0.75 && Math.max(...size) >= 1.2 && Math.max(...size) <= 1.3, 'sizes of their own, from under three quarters to a fifth over: ' + size.join()); ok(+m[3] > 0.5, 'a turn for each');
        ok(/STAGE_PALM\.kinds\[pn % STAGE_PALM\.kinds\.length\]/.test(V) && /H\.scale\.setScalar\(STAGE_PALM\.size\[pn % STAGE_PALM\.size\.length\]\)/.test(V) && /p\.face \+ pn \* STAGE_PALM\.turn/.test(V), 'used on each palm in turn'); ok(/STAGE_PALM/.test(D), 'in dist/view3d.js');
    });
    console.log('       on the near side: ' + NEARS.join(' · '));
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
        ok(/<script src="js\/techsecond\.js\?v=[^"]+"><\/script>\s*(<script src="js\/(?:groundmoves|rockmoves|metalmoves|passives)\.js\?v=[^"]+"><\/script>\s*)*<script src="js\/battlestage\.js\?v=[^"]+"><\/script>/.test(h) && /"js\/battlestage\.js": "BATTLE_STAGE"/.test(h), 'the page');
        ok(/r\.id === 'battle_stage'/.test(m) && /get stage\(\) \{ return typeof battleStageView === "function"/.test(m), 'the map reader'); ok(/stageTick\(\); stageUnderTick\(f0\); stageBeachTick\(f0\); arenaPlace\(f0\); stagePlaceTick\(f0\); fit\(f0\);/.test(v) && /stageInfo\(\)/.test(v), 'the view');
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
        const r = T.J(`(function(){ const o = { beat: circuitTutorialBeat() }; if (o.beat !== 'carrier') return o; CARD_BATTLE.force3d = true; dialogueClear(); const R = circuitRobots().find(q => q.id === 'carrier_fire'); __at(_ctStand(R.x + 1.5, R.y)); const x0 = player.x, y0 = player.y; o.next = (battleStageNext() || {}).id; const hall = battleStageLook(x0, y0).place; circuitChallenge(R.id);
            for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) { frame++; facilityTutorialTick(); } const V = battleStageView() || {}, N0 = (() => { const b = _bs.back; _bs.back = null; try { return battleStageNext(); } finally { _bs.back = b; } })(); o.ruins = [hall, _bs.look && _bs.look.place, V.place && V.place.id, _bs.furn.length, !!V.bowl, !!N0 && !!V.place && Math.abs(N0.away - V.place.away) < 1e-9];
            for (let i = 0; i < 6000 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing); i++) _simStep(false);
            const f = circuitTutorialPicked(), H = cardHexRoom(), L = circuitTutorialLesson(); o.room = facilityRoomIdAt(player.x, player.y); o.step = L && L.step;
            const sq = cardBattleWalkSquares(f), e = _cb.foes[0]; o.lit = sq.length > 0 && sq.every(c => H.keys.has(cardHexKey(c[0], c[1]))); sq.sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y));
            o.walk = _cbOrder(f, 'walk', null, { x: sq[0][0], y: sq[0][1], tile: true }); o.done = (circuitTutorialLesson() || { done: [] }).done.join();
            R.forms.forEach(q => { q.health = 0; q.dead = true; }); for (let i = 0; i < 5; i++) { frame++; facilityTutorialTick(); } cardBattleEnd(); for (let i = 0; i < 5; i++) { frame++; facilityTutorialTick(); }
            o.back = Math.hypot(player.x - x0, player.y - y0) < 1e-6; o.beat2 = circuitTutorialBeat(); const was = _ci.active; try { _ci.active = { r: circuitRobots().find(q => q.id === 'carrier_ice') }; o.two = battleStageLook(x0, y0).place; _ci.active = { r: circuitRobots().find(q => q.id === 'carrier_core') }; o.other = battleStageLook(x0, y0).place; } finally { _ci.active = was; } return o; })()`);
        same(r.beat, 'carrier', 'the tutorial at the Fire Carrier'); same(JSON.stringify([r.next].concat(r.ruins)), '["ruins",null,"ruins","ruins",0,false,true]', 'THE RUINS ON THE CLIFF (the owner, 2027-01-02: "Make the tutorial battles happen in this setting"): known ahead, only for its battle, none of the hallway\'s furniture, made ahead the way the battle lies'); same(JSON.stringify([r.room, r.step, r.lit]), '["battle_stage","move",true]', 'on the stage, the lesson\'s MOVE, its lit hexes the field\'s');
        same(JSON.stringify([r.walk, r.done]), '[true,"move"]', 'MOVE taken, the step done'); same(JSON.stringify([r.back, r.beat2]), '[true,"egg1"]', 'back where you stood, on to its egg'); same(JSON.stringify([r.two, r.other]), '["ruins",null]', 'the second battle there too; no other robot\'s');
    });

    // THE ARENA'S BOWL IN 3D, in a real browser (software WebGL; skipped where no Chromium is found): the players' game, the arena built as a sunk bowl (its floor under its rim, its marks on its floor,
    // its packed earth), its eight stadium lamps standing tall on the rim and its boulders on the floor of their tiles; then a battle there, on the stage in the bowl's look (the rim round the field)
    group('THE ARENA\'S BOWL IN 3D (a real browser)');
    const A3 = arenaPage();
    if (A3 === null) console.log('  (no Chromium here: skipped)');
    else check('the arena in the 3D view: a ROUND bowl sunk under its rim (the court a circle, the terraces rings, nothing of the floor drawn inside the lip but them), its marks on its floor, its floor packed earth; the curved south wall in rock on its own line; eight stadium lamps standing on the rim, over 3 tiles tall; the boulders on their floor; a battle there on the stage: a round court, ring steps up to the rim, its earth, and pieces round the circle on the rim', () => {
        ok(!A3.none, 'the page left no result'); same(A3.state, 'ready', 'the view'); ok(!A3.threw, A3.threw); same((A3.errs || []).join(' | '), '', 'errors');
        const b = A3.bowl; ok(b, 'no bowl in the view'); ok(b.rimY - b.floorY > 0.6, 'the floor is only ' + (b.rimY - b.floorY).toFixed(2) + ' under the rim'); ok(Math.abs(b.marksY - b.floorY) < 0.01, 'the marks are not on the floor'); same(b.dirt, true, 'the floor is not packed earth');
        same(b.masts.length, 8, 'stadium lamps'); for (const m of b.masts) { ok(Math.abs(m[1]) < 0.02, m[0] + ' does not stand on its floor: ' + m[1]); ok(m[2] > 3, m[0] + ' is only ' + m[2] + ' tall'); }
        ok(b.boulders.length >= 6, 'boulders: ' + b.boulders.length); for (const q of b.boulders) ok(q[1] <= 0 && q[1] > -0.3 && q[2] > 0.4, q[0] + ' does not sit on its floor: ' + q[1] + ' to ' + q[2]);
        const st = A3.stage; ok(st, 'no stage'); same(JSON.stringify([st.rim, /\|dirt\|/.test(st.look || ''), /bowl$/.test(st.look || ''), st.floorMap]), '[true,true,true,384]', 'the stage in the bowl\'s look'); ok(st.pieces >= 4, 'pieces round the field: ' + st.pieces);
        // THE ROUND ARENA (2026-12-18): the bowl as built
        ok(b.round >= 5, 'the bowl is not round in the view: ' + b.round); const g = b.built; ok(g, 'the bowl\'s rings were not measured');
        ok(Math.abs(g.court[1] - b.round) < 0.02 && g.court[0] < 0.01, 'the court\'s floor reaches from ' + g.court[0] + ' to ' + g.court[1] + ' tiles from the middle, not ' + b.round); same(g.levels.length, b.steps + 1, 'heights inside the lip (the court, the terraces, the rim): ' + g.levels.join(' '));
        for (const [y, r0, r1] of g.rings) ok(r1 - r0 < 1.02 && r1 - r0 > 0.9, 'a terrace at height ' + y + ' is not a ring a tile wide: ' + r0 + ' to ' + r1); same(g.rings.length, b.steps - 1, 'terraces'); same(g.square, 0, 'floor drawn a tile at a time inside the lip');
        ok(g.wall.pieces >= 12 && g.wall.rock > 0, 'the curved wall in rock: ' + JSON.stringify(g.wall)); ok(g.wall.off < 0.02, 'a piece of the curved wall is ' + g.wall.off + ' tiles off the wall\'s own line');
        same(st.rings.length, 3, 'the stage\'s ring steps'); ok(st.rings[0][0] >= 4.6 && st.rings.every((q, i) => !i || (q[0] > st.rings[i - 1][0] && q[1] > st.rings[i - 1][1])), 'the stage\'s rings do not step up outwards: ' + JSON.stringify(st.rings));
        const cx = st.centre; ok(cx, 'no centre'); const rimR = st.rings[st.rings.length - 1][0]; for (const [id, x, z, y] of st.at) { const d = Math.hypot(x - cx[0], z - cx[1]); ok(d >= rimR, id + ' stands ' + d.toFixed(2) + ' from the middle, inside the rim'); ok(Math.abs(y - st.rimY) < 0.02, id + ' does not stand on the rim: ' + y + ' against ' + st.rimY); }
    });

    if (A3 !== null) check('a card battle\'s lit hexes lie on the floor under the bodies (the owner, 2026-12-19: "the tile highlight is going above the creature drawings [...] Fix it"): the 3D view draws the battle\'s floor (js/cardbattle.js cardBattleFloorDraw) into its floor layer, once a frame, and cardBattleReticles does not draw it again over the picture; a MODIFY card\'s spark (the pixel dust, "I like the pixel dust") is drawn there too', () => {
        const a = A3.bf0, b = A3.bf1; ok(a && b, 'no result: ' + JSON.stringify(A3).slice(0, 300)); same(a.phase, 'on', 'the battle');
        same(JSON.stringify([a.drawn, a.bfloor, a.calls]), '[true,true,1]', 'the battle\'s floor in the view\'s floor layer, drawn once');
        same(JSON.stringify([b.lit, b.sparks, b.drawn, b.fx, b.calls]), '[true,1,true,true,1]', 'a spark lit, drawn in the layer, the layer on the floor');
    });

    if (A3 !== null) check('THE UNDERGROUND\'S BATTLE AREA (docs/BATTLE-STAGE.md §4c; the owner, 2026-12-28: "a proper underground battle area, make it near a channel [...] Make sidequest hanging out on the side"): a battle started in The Underground is seen in real rooms of The Underground\'s own kind (js/facilitymap.js UNDER_STAGE_MAP; "Real underground textures please"), a hex of the floor under each hex of the field, its things clear of it; Side Quest stands beside the field, clear of its hexes, on the channel\'s side, which the camera looks at as it opens; nothing broke; the battle over, he is gone and the world is back in its place', () => {
        ok(!A3.threw, A3.threw); const u = A3.u1; ok(u, 'no result'); same(JSON.stringify([A3.u0.on, A3.u0.under]), '[false,null]', 'the arena\'s battle over: no Underground there'); same(JSON.stringify([u.on, u.room, u.furn, u.broke]), '[true,"sd_purification",0,null]', 'the stage, its room, its furniture, broken');
        const n = u.under; ok(n, 'the place is not up'); same(n.moved, true, 'the world lined up under the field'); same(n.edge, undefined, 'a line round the field'); ok(n.meshes < 32, 'pieces of Side Quest and what stirs about to draw: ' + n.meshes); ok(n.sideQuest, 'no Side Quest'); ok(n.wide > 0.9 && n.wide < 1.02, 'Side Quest takes up ' + n.wide + ' of a tile, not one');
        same(u.bad, 0, 'hexes of the field not over the place\'s floor'); ok(u.off < 0.01, 'the field\'s hexes do not lie on the floor\'s: ' + u.off); ok(u.props.length >= 3, 'things about: ' + JSON.stringify(u.props)); for (const [id, d] of u.props) ok(d > 1, id + ' stands ' + d.toFixed(2) + ' from a hex of the field');
        const a = n.angle, [sx, sz] = n.sideQuest, x = sx * Math.cos(a) + sz * Math.sin(a), z = -sx * Math.sin(a) + sz * Math.cos(a), d = Math.min(...u.cells.map(c => Math.hypot(c[0] - x, c[1] - z))); ok(d > 1.5, 'Side Quest is ' + d.toFixed(2) + ' from a hex of the field');
        ok((x * Math.cos(u.away) + z * Math.sin(u.away)) > 3, 'he is not on the far side as the battle opens'); same(JSON.stringify([A3.u2.on, A3.u2.under, A3.u2.y]), '[false,null,0]', 'after the battle');
    });

    console.log('\n' + (failures ? failures + ' FAILING' : 'all passed'));
    failLoudExit(failures);
})();
